// Contrôle : une relation utilisée par un exercice S'APP ou REA doit figurer dans la liste des relations autorisées de SON chapitre.
//   node scripts/controle-relations-chapitre.mjs            → liste des exercices qui utilisent une relation absente de leur chapitre (code échec 1 s'il y en a)
//   node scripts/controle-relations-chapitre.mjs --tout     → ajoute les relations lues et acceptées, par exercice
//   node scripts/controle-relations-chapitre.mjs --stats    → comptes seulement
//
// Pourquoi : SAPP919 (chapitre Régulation, TSTL) faisait calculer la puissance perdue par un bain chauffé, un bilan thermique hors programme,
// parce qu'il avait été écrit d'après le modèle caché de la simulation et non d'après les capacités exigibles du chapitre.
//
// Données :
//  • liste des relations autorisées d'un chapitre = SPECS de src/simulations/isolerChapitres.js (tri du 12 déc. 2026 par capacité exigible)
//    + relations complémentaires de src/relationsChapitre.js (relations au programme qui ne sont pas des produits/quotients : sommes, logarithmes, exponentielles…) ;
//  • chapitre d'un exercice = les fichiers src/sousThemes*.js (refs des sous-thèmes), à défaut chapitres.js (domaines, ajouts, chapitres des REA) ;
//  • formules d'un exercice : solution (S'APP), formulaire (REA), questions et aides.
// Deux relations sont « les mêmes » si elles ont la même forme après réarrangement : v = d/t, d = v·t et t = d/v sont une seule relation. Les symboles comptent
// (K·S·ΔT et h·S·ΔT ne sont pas la même relation) ; Δ devant un symbole, les indices Unicode et les espaces sont ignorés.
// Une relation numérique de conversion d'unités (1 kW·h = 1 000 W·h, T(K) = θ(°C) + 273,15…) n'est pas une relation de physique : elle est ignorée.
import { createServer } from 'vite'
import { candidates, lireRelation, lireRelations, texteDe } from './lib-relations.mjs'

const args = new Set(process.argv.slice(2))
const vite = await createServer({ root: process.cwd(), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const charge = p => vite.ssrLoadModule(p)
  const { tousLesExercices } = await charge('/src/simulations/Entrainement.jsx')
  const { CHAPITRES } = await charge('/src/chapitres.js')
  const { exosDuChapitre, exosReaDuChapitre } = await charge('/src/chapitre.js')
  const { SOUS_THEMES, dansSousTheme } = await charge('/src/sousThemes.js')
  const { SPECS } = await charge('/src/simulations/isolerChapitres.js')
  const { ENONCES, nouvelEnonce } = await charge('/src/simulations/AtelierDonneesBanque.js')
  const { SITUATIONS } = await charge('/src/simulations/AtelierSituationsBanque.js')
  const { FAMILLES } = await charge('/src/simulations/AtelierRealiserBanque.jsx')
  const extras = await charge('/src/relationsChapitre.js')
  const COMPL = extras.RELATIONS_COMPLEMENTAIRES || {}
  const DOUTEUX = extras.CAS_DOUTEUX || {} // chapitre → { relation: raison } : signalés à part, non bloquants
  const GENERIQUES = new Set(extras.FAMILLES_GENERIQUES || []) // familles REA dont les formules viennent de SPECS elle-même
  const codes = JSON.parse((await import('node:fs')).readFileSync(new URL('./codes.json', import.meta.url), 'utf8'))

  // ── relations autorisées par chapitre ──
  const formes = new Map(), autorise = new Map() // chapId → Map(cle → texte)
  const ajoute = (chap, txt, complet = false) => { // SPECS : « relation | unités » ; complément : relation seule (frac(a|b) contient « | »), éventuellement en chaîne a = b = c
    if (!complet) txt = txt.split(' | ')[0]
    const rs = complet ? lireRelations(txt).filter(r => !r.ignore) : [lireRelation(txt)].filter(r => r && !r.ignore)
    if (!rs.length) { console.error(`Relation illisible dans la liste de ${chap} : ${txt}`); if (!complet) process.exitCode = 2; return }
    if (!autorise.has(chap)) autorise.set(chap, new Map())
    if (!formes.has(chap)) formes.set(chap, [])
    for (const r of rs) { autorise.get(chap).set(r.cle, txt.trim()); formes.get(chap).push({ forme: r.forme, symboles: r.symboles }) }
  }
  for (const [chap, liste] of Object.entries(SPECS)) liste.forEach(s => ajoute(chap, s))
  for (const [chap, liste] of Object.entries(COMPL)) liste.forEach(s => ajoute(chap, s, true))

  // ── chapitre(s) d'un exercice ──
  const exos = tousLesExercices().filter(e => (e.comp === "S'APP" || e.comp === 'REA') && !GENERIQUES.has(e.cle))
  const chapitresDe = new Map()
  const lie = (cle, chap) => { if (!chapitresDe.has(cle)) chapitresDe.set(cle, new Set()); chapitresDe.get(cle).add(chap) }
  for (const [chap, sts] of Object.entries(SOUS_THEMES)) for (const st of sts) for (const e of exos) if (dansSousTheme(e.cle, st)) lie(e.cle, chap)
  const tous = tousLesExercices()
  for (const ch of CHAPITRES) {
    for (const e of exosDuChapitre(tous, ch)) if (e.comp === "S'APP" && !chapitresDe.has(e.cle)) lie(e.cle, ch.id)
    for (const e of exosReaDuChapitre(tous, ch)) if (!chapitresDe.has(e.cle)) lie(e.cle, ch.id)
  }

  // ── formules d'un exercice ──
  const textes = {} // cle → [chaînes]
  const ENON = new Map(ENONCES.map(e => [e.id, e]))
  const SIT = new Map(SITUATIONS.map(s => [s.id, s]))
  const FAM = new Map(FAMILLES.map(f => [f.id, f]))
  const nTirages = 12
  const parcourt = (o, f, prof = 0) => { if (o === null || o === undefined || prof > 8) return; if (typeof o === 'string') return f(o); if (typeof o === 'number' || typeof o === 'boolean' || typeof o === 'function') return; if (Array.isArray(o)) return o.forEach(x => parcourt(x, f, prof + 1)); if (o.$$typeof) return f(texteDe(o)); for (const v of Object.values(o)) parcourt(v, f, prof + 1) }
  for (const e of exos) {
    const L = []
    try {
      if (e.cle.startsWith('34:') && /\.\d+$/.test(e.cle)) {
        const id = e.cle.slice(3).replace(/\.\d+$/, ''), q = Number(e.cle.match(/\.(\d+)$/)[1])
        if (ENON.has(id)) for (let k = 0; k < nTirages; k++) { const { b } = nouvelEnonce(id, q); L.push({ src: 'solution', t: b.solution?.txt }); (b.derivees || []).forEach(d => L.push({ src: 'aide', t: typeof d === 'string' ? d : texteDe(d) })); if (k === 0) { parcourt(b.texte, t => L.push({ src: 'énoncé', t }));  } }
      } else if (e.cle.startsWith('34:')) {
        const s = SIT.get(e.cle.slice(3))
        if (s) { const c = s.construire(); parcourt(c, t => L.push({ src: 'énoncé', t })) }
      } else if (e.cle.startsWith('36:')) {
        const f = FAM.get(e.cle.slice(3))
        if (f) for (let k = 0; k < nTirages; k++) {
          const r = f.gen(); if (!r) continue
          ;(r.formulaire || []).forEach(t => L.push({ src: 'formulaire', t }))
          (r.questions || []).forEach(q => { parcourt(q.q, t => L.push({ src: 'question', t })); if (q.bonne !== undefined && q.options) parcourt(q.options[q.bonne], t => L.push({ src: 'solution', t })) })
        }
      }
    } catch (x) { L.push({ src: 'erreur', t: String(x.message || x) }) }
    textes[e.cle] = L
  }

  // ── comparaison ──
  const estConversion = r => {
    // 1 kW·h = 1 000 W·h ; v(m/s) = v(km/h)/3,6 ; T(K) = θ + 273,15 : peu de symboles, constantes d'unités
    return r.nombres.length > 0 && r.symboles.length <= 2 && r.nombres.some(x => [3.6, 273.15, 1000, 3600, 60, 100, 1e6, 1e-3, 1e3, 10].includes(x)) && r.fonctions.length === 0 && r.symboles.length < 2 + (r.additif ? 0 : 0)
  }
  const signales = [], accepte = [], illisibles = [], notation = [], douteux = []
  let nForm = 0
  for (const e of exos) {
    const chaps = [...(chapitresDe.get(e.cle) || [])]
    const vus = new Map() // cle de relation → { texte, src }
    for (const { src, t } of textes[e.cle] || []) {
      if (!t || src === 'erreur') continue
      const cands = src === 'formulaire' ? [t] : candidates(t)
      for (const c of cands) {
        const rs = lireRelations(c); if (!rs.length) { if (src === 'formulaire') illisibles.push({ cle: e.cle, t: c }); continue }
        for (const r of rs) {
          if (r.ignore || r.symboles.length === 0 || estConversion(r)) continue
          if (!vus.has(r.cle)) vus.set(r.cle, { texte: c, src, symboles: r.symboles, forme: r.forme })
        }
      }
    }
    nForm += vus.size
    const fautives = []
    for (const chap of chaps) {
      const ok = autorise.get(chap) || new Map()
      for (const [cle, v] of vus) {
        if (ok.has(cle)) continue
        // même forme qu'une relation du chapitre et au plus un symbole différent (E = m·L pour Q = m·L) : notation différente, même relation
        const n = v.symboles.length
        const voisine = (formes.get(chap) || []).some(f => f.forme === v.forme && n >= 2 && v.symboles.filter(x => f.symboles.includes(x)).length >= n - 1)
        if (voisine) { notation.push({ code: codes[e.cle] || '?', chap, texte: v.texte }); continue }
        fautives.push({ chap, ...v, cle })
      }
    }
    const code = codes[e.cle] || '?'
    const nets = fautives.filter(f => !(DOUTEUX[f.chap] && Object.keys(DOUTEUX[f.chap]).some(d => lireRelation(d)?.cle === f.cle)))
    for (const f of fautives) if (!nets.includes(f)) douteux.push({ code, titre: e.titre, chap: f.chap, texte: f.texte, raison: Object.entries(DOUTEUX[f.chap]).find(([d]) => lireRelation(d)?.cle === f.cle)?.[1] })
    fautives.length = 0; fautives.push(...nets)
    if (fautives.length) signales.push({ code, cle: e.cle, titre: e.titre, chaps, fautives })
    else accepte.push({ code, cle: e.cle, chaps, n: vus.size })
  }
  const sansChap = exos.filter(e => !(chapitresDe.get(e.cle) || new Set()).size)
  console.log(`Exercices contrôlés : ${exos.length} (S'APP + REA) ; ${exos.length - sansChap.length} rattachés à un chapitre ; ${nForm} relations lues ; ${illisibles.length} formules de solution illisibles.`)
  if (args.has('--stats')) { console.log(`Signalés : ${signales.length}`); process.exit(0) }
  const parChap = new Map()
  for (const s of signales) for (const f of s.fautives) { const k = `${f.chap}`; parChap.set(k, (parChap.get(k) || 0) + 1) }
  console.log(`\nExercices utilisant une relation absente de leur chapitre : ${signales.length}`)
  for (const s of signales.sort((a, b) => a.code.localeCompare(b.code, 'fr', { numeric: true }))) {
    console.log(`\n${s.code}  ${s.titre}`)
    for (const f of s.fautives) console.log(`    chapitre ${f.chap} : ${f.texte}  [${f.src}]${f.memeForme ? '' : ''}`)
  }
  if (args.has('--complements')) { // sortie prête à coller dans src/relationsChapitre.js
    const par = new Map(); for (const s of signales) for (const f of s.fautives) { if (!par.has(f.chap)) par.set(f.chap, new Set()); par.get(f.chap).add(f.texte) }
    for (const [c, set] of [...par].sort()) { console.log(`  '${c}': [`); for (const t of set) console.log(`    ${JSON.stringify(t)},`); console.log('  ],') }
  }
  if (douteux.length) { console.log(`\nCas douteux déjà connus (non bloquants) : ${douteux.length}`); for (const d of douteux) console.log(`  ${d.code}  ${d.chap} : ${d.texte}  — ${d.raison}`) }
  if (args.has('--tout')) for (const a of accepte) console.log(`${a.code} ${a.chaps.join(',')} : ${a.n} relation(s) acceptée(s)`)
  if (illisibles.length && args.has('--illisibles')) for (const i of illisibles) console.log(`illisible ${i.cle} : ${i.t}`)
  process.exitCode = process.exitCode || (signales.length ? 1 : 0)
} finally { await vite.close() }
