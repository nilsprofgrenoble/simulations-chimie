// Contrôle des QCM de TOUT le site (parcours guidés, fichiers de données, banques d’exercices, Questions en direct), par niveau et par simulation.
// Usage : node scripts/controle-qcm-site.mjs [--sims] [--json] [--exclure=410-428]
//   (sans option : tableau par niveau et dix pires simulations ; --sims : classement de toutes les simulations ; --json : sortie brute)
// Mêmes règles que scripts/controle-qcm.mjs : bonne réponse la plus longue dans au plus 25 % des QCM, la plus courte dans au plus 40 %,
// jamais plus de 30 % plus longue que la suivante ; au plus 40 % en première place (ordre fixe seulement), jamais deux fois de suite à la même place.
import { createServer } from 'vite'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { qcmDuTexte, qcmDesObjets, grapheImports, fermeture } from './qcm-extraction.mjs'

const racine = new URL('..', import.meta.url).pathname
const SIMS_DIR = join(racine, 'src/simulations')
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1]
const exclure = (arg('exclure') || '').split(',').filter(Boolean).flatMap(x => { const [a, b] = x.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i) })

export async function collecte() {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
  try {
    const { CHAPITRES, chapitresDeSim, chapitresDuDomaine } = await vite.ssrLoadModule('/src/chapitres.js')
    const niveauxDeSim = id => [...new Set(chapitresDeSim(id).map(c => c.niveau))]
    const app = readFileSync(join(racine, 'src/App.jsx'), 'utf8')
    const fichierDe = {}
    for (const m of app.matchAll(/const (\w+) = paresseux\(\(\) => import\("\.\/simulations\/([A-Za-z0-9_]+)"\)/g)) fichierDe[m[1]] = m[2]
    const morceaux = app.split(/(?=\{\s*id:\s*\d+,\s*label:)/).slice(1)
    const sims = morceaux.map(t => {
      const id = Number(t.match(/id:\s*(\d+)/)[1]), label = (t.match(/label:\s*"([^"]+)"/) || [])[1], comp = (t.slice(0, 600).match(/component:\s*(\w+)/) || [])[1]
      return { id, label, fichier: fichierDe[comp] ? fichierDe[comp] : null, niveaux: niveauxDeSim(id) }
    }).filter(s => s.label && s.fichier && !exclure.includes(s.id))
    const g = grapheImports(SIMS_DIR)

    // fichier → simulations qui l’utilisent (fermeture des imports locaux)
    const simsDuFichier = {}
    for (const s of sims) { const f0 = [s.fichier + '.jsx', s.fichier + '.js'].find(f => g[f]); if (!f0) continue; for (const f of fermeture(g, f0)) (simsDuFichier[f] ||= new Set()).add(s.id) }

    const unites = []
    const ajoute = (u, fichier) => unites.push({ ...u, fichier })
    for (const f of Object.keys(g).sort()) {
      const chemin = join(SIMS_DIR, f), src = readFileSync(chemin, 'utf8')
      if (f.endsWith('.jsx')) { for (const u of qcmDuTexte(src)) ajoute(u, f) }
      else if (/bonne|V\(|F\(|faux/.test(src)) {
        let mod; try { mod = await vite.ssrLoadModule('/src/simulations/' + f) } catch (e) { console.error('illisible : ' + f + ' : ' + e.message.slice(0, 100)); continue }
        for (const u of qcmDesObjets(mod)) ajoute(u, f)
      }
    }
    // rattachement : niveau(x) et simulation(s)
    for (const u of unites) {
      let niveaux = new Set(), ids = []
      if (u.chapitre) { const cs = CHAPITRES.filter(c => c.id === u.chapitre); cs.forEach(c => niveaux.add(c.niveau)); ids = [...new Set(cs.flatMap(c => c.sims))] }
      else if (u.domaine) { const cs = chapitresDuDomaine(u.domaine); cs.forEach(c => niveaux.add(c.niveau)); ids = [...new Set(cs.flatMap(c => c.sims))] }
      if (!niveaux.size) { ids = [...(simsDuFichier[u.fichier] || [])]; ids.forEach(i => niveauxDeSim(i).forEach(n => niveaux.add(n))) }
      u.ids = ids.filter(i => !exclure.includes(i)); u.niveaux = [...niveaux]
      if (exclure.length && ids.length && !u.ids.length) u.ignore = true
    }
    return { sims, unites: unites.filter(u => !u.ignore), CHAPITRES }
  } finally { await vite.close() }
}

// ── statistiques d’un ensemble d’unités ──
export function stats(us) {
  const n = us.length, lg = u => u.options.map(o => o.length)
  const longue = us.filter(u => { const l = lg(u); return l.every((x, i) => i === u.bonne || x < l[u.bonne]) })
  const courte = us.filter(u => { const l = lg(u); return l.every((x, i) => i === u.bonne || x > l[u.bonne]) })
  const trop = us.filter(u => { const l = lg(u); return l[u.bonne] > 1.3 * Math.max(...l.filter((_, i) => i !== u.bonne)) })
  const fixes = us.filter(u => u.ordreFixe), premiere = fixes.filter(u => u.bonne === 0)
  return { n, longue: longue.length, courte: courte.length, trop: trop.length, fixes: fixes.length, premiere: premiere.length }
}
const pct = (a, n) => (n ? Math.round(100 * a / n) : 0)
export const score = s => (s.n ? s.longue / s.n : 0) * 100 + (s.fixes ? 0.5 * (s.premiere / s.fixes) * 100 : 0) // classement des « pires » : surtout la bonne réponse la plus longue

if (import.meta.url === `file://${process.argv[1]}`) {
  const { sims, unites } = await collecte()
  if (process.argv.includes('--json')) { console.log(JSON.stringify({ sims, unites })); process.exit(0) }
  const NIV = ['2GT', '1G', '1STL', 'TG', 'TSTL', 'BTS']
  const nomNiv = { '1G': '1G spé PC', BTS: 'Post-bac' }
  const sorte = u => u.forme === 'exercice' ? 'ex' : u.forme === 'direct' ? 'dir' : 'sim'
  const cell = us => { const s = stats(us); return s.n ? `${s.n} · ${pct(s.longue, s.n)} %` : '–' }
  console.log('\nTABLEAU PAR NIVEAU : nombre de QCM · % où la bonne réponse est la plus longue (une question rattachée à plusieurs niveaux compte dans chacun)')
  console.log('niveau | simulations (parcours + données) | banques d’exercices | questions en direct | TOTAL | bonne la plus courte | +30 % | affichée en 1re place (QCM à ordre fixe)')
  for (const nv of NIV) {
    const us = unites.filter(u => u.niveaux.includes(nv)), s = stats(us)
    console.log(`${nomNiv[nv] || nv} | ${cell(us.filter(u => sorte(u) === 'sim'))} | ${cell(us.filter(u => sorte(u) === 'ex'))} | ${cell(us.filter(u => sorte(u) === 'dir'))} | ${s.n} · ${pct(s.longue, s.n)} % | ${pct(s.courte, s.n)} % | ${pct(s.trop, s.n)} % | ${s.premiere}/${s.fixes}`)
  }
  const tous = stats(unites); console.log(`TOUT LE SITE | ${cell(unites.filter(u => sorte(u) === 'sim'))} | ${cell(unites.filter(u => sorte(u) === 'ex'))} | ${cell(unites.filter(u => sorte(u) === 'dir'))} | ${tous.n} · ${pct(tous.longue, tous.n)} % | ${pct(tous.courte, tous.n)} % | ${pct(tous.trop, tous.n)} % | ${tous.premiere}/${tous.fixes}`)
  // par simulation : unités rattachées à UNE seule simulation (hors banques d’exercices, qui dépendent des thèmes et non des simulations)
  const parSim = {}; unites.filter(u => u.ids.length === 1 && sorte(u) === 'sim').forEach(u => (parSim[u.ids[0]] ||= []).push(u))
  const classe = sims.filter(s => !(s.id >= 410 && s.id <= 428)).map(s => ({ s, st: stats(parSim[s.id] || []) })).filter(l => l.st.n >= 4)
  classe.sort((a, b) => pct(b.st.longue, b.st.n) - pct(a.st.longue, a.st.n) || b.st.longue - a.st.longue)
  console.log('\nPIRES SIMULATIONS (au moins 4 QCM, hors 410 à 428)')
  for (const l of classe.slice(0, process.argv.includes('--sims') ? 999 : 10)) console.log(`${(l.s.niveaux || []).join('/') || '?'} · ${l.s.label} | ${l.st.n} QCM | bonne la plus longue ${l.st.longue} (${pct(l.st.longue, l.st.n)} %) | +30 % : ${l.st.trop} | 1re place ${l.st.premiere}/${l.st.fixes}`)
}
