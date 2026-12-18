// Contrôle de l'entrée « Par thème » et des prérequis (conception : claude/suivi_themes_prerequis.md).
//   node scripts/controle-themes.mjs          → liste des erreurs (code d'échec 1 s'il y en a) ; « OK : 0 erreur » sinon
//   node scripts/controle-themes.mjs --stats  → ajoute les nombres par thème et les prérequis qui renvoient vers une simulation sans fiche
//
// Règles contrôlées :
//  • toute simulation visible (chapitres.js, hors SIMS_HORS_MENU) a un thème connu ; un thème ne désigne que des simulations qui existent ;
//  • thème secondaire ≠ thème principal, et connu ;
//  • chaque notion existe, cite une capacité (prog), renvoie à 2 simulations au plus, qui existent, et jamais vers une simulation « pour aller plus loin » ;
//  • 3 prérequis au plus par simulation ; chaque notion demandée a au moins une simulation AFFICHABLE
//    (niveau inférieur ou égal, jamais la simulation elle-même) ;
//  • pas de boucle dans la chaîne des prérequis ;
//  • aucune notion du dictionnaire n'est orpheline (utilisée par aucune simulation) : prévenir plutôt que bloquer.
// À lancer avant toute publication qui ajoute, retire ou déplace une simulation.
import { createServer } from 'vite'
import { lireSimulations } from './lireSimulations.mjs'

const stats = process.argv.includes('--stats')
const vite = await createServer({ root: process.cwd(), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const T = await vite.ssrLoadModule('/src/themes.js')
  const { FICHES, NOTIONS, AU_DELA, THEMES, RANG, SIMS_VISIBLES, idDe, prerequisDe } = T
  const sims = lireSimulations()
  const niveaux = Object.fromEntries(sims.map(s => [s.id, s.niveau]))
  const ids = new Set(sims.map(s => s.id))
  const themes = new Set(THEMES.map(t => t.id))
  const err = [], avert = []

  for (const id of SIMS_VISIBLES) if (!FICHES[id]) err.push(`simulation ${id} (${(sims.find(s => s.id === id) || {}).label || '?'}) : sans thème (à ajouter dans PAR_THEME de src/themes.js)`)
  for (const [id, f] of Object.entries(FICHES)) {
    if (!ids.has(Number(id))) { err.push(`fiche ${id} : simulation inconnue`); continue }
    if (!SIMS_VISIBLES.has(Number(id))) err.push(`fiche ${id} : simulation absente des chapitres (ou hors menu) : retirer sa fiche`)
    if (!(niveaux[id] in RANG)) err.push(`fiche ${id} : niveau « ${niveaux[id]} » sans rang`)
    if (!themes.has(f.theme)) err.push(`${id} : thème « ${f.theme} » inconnu`)
    if (f.second && !themes.has(f.second)) err.push(`${id} : thème secondaire « ${f.second} » inconnu`)
    if (f.second && f.second === f.theme) err.push(`${id} : thème secondaire = thème principal`)
    if (f.pre && f.pre.length > 3) err.push(`${id} : plus de 3 prérequis`)
    for (const k of f.pre || []) {
      if (!NOTIONS[k]) { err.push(`${id} : notion « ${k} » inconnue`); continue }
      if (!prerequisDe(id, niveaux).find(p => p.cle === k)?.liens.length) err.push(`${id} [${niveaux[id]}] : aucune simulation affichable pour la notion « ${k} »`)
    }
    if ((f.pre || []).length !== new Set(f.pre || []).size) err.push(`${id} : notion en double dans les prérequis`)
  }
  for (const [k, n] of Object.entries(NOTIONS)) {
    if (!n.prog) err.push(`notion ${k} : sans capacité citée (prog)`)
    if (!n.label) err.push(`notion ${k} : sans phrase pour l'élève (label)`)
    if (!n.sims.length) err.push(`notion ${k} : aucune simulation`)
    if (n.sims.length > 2) err.push(`notion ${k} : plus de 2 simulations`)
    for (const s of n.sims) {
      const id = idDe(s)
      if (!ids.has(id)) err.push(`notion ${k} : simulation ${id} inconnue`)
      if (AU_DELA.has(id)) err.push(`notion ${k} : renvoie vers ${id}, « pour aller plus loin »`)
      if (typeof s === 'object' && !s.repere) err.push(`notion ${k} : repère vide pour ${id}`)
    }
    if (!Object.values(FICHES).some(f => (f.pre || []).includes(k))) avert.push(`notion ${k} : utilisée par aucune simulation`)
  }
  for (const id of AU_DELA) if (!FICHES[id]) err.push(`« pour aller plus loin » ${id} : sans fiche`)

  // boucles : un arc va d'une simulation vers les simulations qu'elle fait revoir (affichables)
  const etat = {}
  const visite = (v, chemin) => {
    if (etat[v] === 1) { err.push('boucle : ' + [...chemin, v].join(' → ')); return }
    if (etat[v] === 2) return
    etat[v] = 1
    for (const p of prerequisDe(v, niveaux)) for (const l of p.liens) visite(String(l.id), [...chemin, v])
    etat[v] = 2
  }
  Object.keys(FICHES).forEach(v => visite(v, []))

  console.log(err.length ? err.join('\n') : 'OK : 0 erreur')
  if (avert.length) console.log('Avertissements :\n' + avert.join('\n'))
  const avecPre = Object.values(FICHES).filter(f => f.pre).length
  console.log(`simulations : ${Object.keys(FICHES).length} (prérequis remplis : ${avecPre}) ; notions : ${Object.keys(NOTIONS).length}`)
  if (stats) {
    for (const t of THEMES) console.log(`${t.id.padEnd(4)} ${String(Object.values(FICHES).filter(f => f.theme === t.id).length).padStart(3)} principales, ${String(Object.values(FICHES).filter(f => f.second === t.id).length).padStart(2)} secondaires : ${t.nom}`)
    const sansFiche = [...new Set(Object.values(NOTIONS).flatMap(n => n.sims.map(idDe)))].filter(id => !FICHES[id]?.pre)
    console.log('notions qui renvoient vers une simulation sans prérequis remplis (à remplir ensuite) :', sansFiche.join(', '))
  }
  process.exitCode = err.length ? 1 : 0
} finally { await vite.close() }
