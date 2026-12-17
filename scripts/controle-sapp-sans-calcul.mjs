// Contrôle : un S'APP (s'approprier) ne demande JAMAIS de calcul numérique (décision de Nils, 17 déc. 2026).
//   node scripts/controle-sapp-sans-calcul.mjs          → liste les S'APP encore proposés dont une étape demande un résultat calculé (code d'échec 1 s'il y en a)
//   node scripts/controle-sapp-sans-calcul.mjs --tout   → liste aussi les saisies jugées « lues » (valeur recopiée de l'énoncé) pour contrôle visuel
// S'APP = repérer les données utiles, la grandeur cherchée, la relation à mobiliser, les unités. Deux formes de « calcul » :
//   • énoncés à données (AtelierDonneesBanque) : étape « grandeurs à calculer » = champ `derivees` en objets {id, nom, expr, val, u} (les chaînes sont de simples pistes, sans saisie) ;
//   • situations à étapes (AtelierSituationsBanque) : étape de type 'saisie' dont la valeur n'est pas recopiée de l'énoncé ou du tableau.
// Une saisie est « lue » si sa valeur attendue (en chiffres, virgule ou point) figure telle quelle dans l'énoncé, le tableau ou le texte de l'étape ; sinon elle est « calculée ».
// Les exercices retirés (RETIRES, masquees) ne sont pas contrôlés. À lancer avant CHAQUE publication d'exercices S'APP.
import { createServer } from 'vite'
const tout = process.argv.includes('--tout')
const vite = await createServer({ root: process.cwd(), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
const norm = s => String(s).replace(/\u00a0|\u202f/g, ' ').replace(/,/g, '.')
const nombresDe = v => { const x = Number(v); if (!Number.isFinite(x)) return []; const t = new Set([String(x)]); for (const d of [0, 1, 2, 3, 4]) if (Number(x.toFixed(d)) === x) t.add(x.toFixed(d)); return [...t] } // seulement la valeur exacte, pas ses arrondis (sinon « 4 » est « lu » dans n'importe quel texte)
const dansTexte = (v, texte) => { const T = norm(texte); return nombresDe(v).some(n => new RegExp(`(^|[^0-9.])${n.replace('.', '\\.')}($|[^0-9])`).test(T)) }
let calcules = 0, lus = 0
// Saisies admises après examen (clé « id de la situation/id de l'étape ») : lecture, comptage ou ordre de grandeur, jamais un calcul à effectuer. Toute autre saisie calculée fait échouer le contrôle.
const ADMIS = {
  'meca-profil/ea1': 'lecture : énergie du sommet B, lue sur le profil (réactifs à 0)',
  'sn-meca/pct': 'ordre de grandeur de connaissance, pas un calcul', 'sn-conditions/p': 'ordre de grandeur de connaissance, pas un calcul', 'tr-produits/pct': 'ordre de grandeur de connaissance, pas un calcul',
  'br-stereo/nb': 'comptage', 'se-produit/nb': 'comptage', 'ch-perte/nb': 'comptage', 'cinet-profil/nb': 'comptage',
  'rgb-tor-sapp-lecture/durees': 'lecture des durées sur l’enregistrement',
  'for-hansen-sapp-donnees/ra': 'SAPP513 : Nils a répondu « OK, garder » le 17 déc. (à reconfirmer : l’étape calcule Ra)',
}
try {
  const { ENONCES } = await vite.ssrLoadModule('/src/simulations/AtelierDonneesBanque.js')
  const { SITUATIONS } = await vite.ssrLoadModule('/src/simulations/AtelierSituationsBanque.js')
  const { RETIRES } = await vite.ssrLoadModule('/src/exosRetires.js')
  const codes = JSON.parse((await import('node:fs')).readFileSync(new URL('./codes.json', import.meta.url), 'utf8'))
  const code = cle => codes[cle] || cle
  const signale = []
  for (const e of ENONCES) {
    if (RETIRES.has(`34:${e.id}`)) continue
    e.noms.forEach((nom, q) => {
      if ((e.masquees || []).includes(q)) return
      let r; try { r = e.build(e.gen(), q) } catch { return }
      const objets = (r.derivees || []).filter(d => d && typeof d === 'object')
      if (objets.length) signale.push({ code: code(`34:${e.id}.${q}`), titre: `${e.titre} — ${nom}`, detail: `énoncé à données : ${objets.length} grandeur(s) à calculer (${objets.map(o => o.nom || o.id).join(' ; ')})`, calcule: true })
    })
  }
  // Les nombres des situations sont tirés au hasard : 20 constructions, une saisie est « calculée » si sa valeur n'est lue dans le texte que dans moins de la moitié des cas.
  const NB = 20
  for (const s of SITUATIONS) {
    const stats = new Map() // id d'étape → { titre, n, lues, exemple }
    for (let t = 0; t < NB; t++) {
      let r; try { r = s.construire() } catch { continue }
      const base = norm(JSON.stringify([r.enonce, r.tableau, r.donnees]))
      r.etapes.forEach((et, i) => {
        if (et.type !== 'saisie') return
        const champs = (et.champs || []).map(c => ({ lib: c.lib, vrai: c.vrai, lu: dansTexte(c.vrai, base + ' ' + norm(JSON.stringify([et.q, et.aide, et.titre]))) }))
        const st = stats.get(et.id) || { titre: et.titre || et.id, rang: i + 1, n: 0, lues: 0, exemple: '' }
        st.n++; if (champs.every(c => c.lu)) st.lues++; st.exemple = champs.map(c => `${c.lib} = ${typeof c.vrai === 'number' ? +c.vrai.toPrecision(4) : c.vrai}`).join(' ; ')
        stats.set(et.id, st)
      })
    }
    for (const [id, st] of stats) {
      const calc = st.lues < st.n / 2, cle = `${s.id}/${id}`
      if (calc && ADMIS[cle]) { if (tout) signale.push({ code: code(`34:${s.id}`), titre: s.titre, detail: `étape ${st.rang} « ${st.titre} » [${cle}] admise : ${ADMIS[cle]}`, calcule: false }); continue }
      if (calc) signale.push({ code: code(`34:${s.id}`), titre: s.titre, detail: `étape ${st.rang} « ${st.titre} » [${cle}] : saisie calculée (${st.exemple})`, calcule: true })
      else if (tout) signale.push({ code: code(`34:${s.id}`), titre: s.titre, detail: `étape ${st.rang} « ${st.titre} » [${cle}] : saisie lue (${st.exemple})`, calcule: false })
    }
  }
  for (const x of signale) { x.calcule ? calcules++ : lus++; console.log(`${x.code}  ${x.titre}\n    ${x.detail}`) }
  console.log(`\nS'APP qui demandent un calcul : ${calcules}${tout ? ` ; saisies lues : ${lus}` : ''}`)
} finally { await vite.close() }
process.exit(calcules ? 1 : 0)
