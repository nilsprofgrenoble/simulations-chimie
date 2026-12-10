// Extraction de TOUS les QCM du site (utilisée par scripts/controle-qcm-site.mjs).
// Le site écrit ses QCM sous cinq formes ; chacune est lue ici et ramenée à { options, bonne, ordreFixe, … } :
//   1. parcours guidés écrits dans les .jsx : { type: 'qcm', options: ['…'], bonne: N }          (lecture du texte du fichier ; ordre fixe)
//   2. fichiers de données (*Qcm.js, modèles, ateliers) : { options: ['…'], bonne: N }             (lecture des objets exportés ; ordre fixe sauf mention)
//   3. banques d’exercices : listes d’options [texte, vrai ?, explication] (V(…) / F(…))            (ordre mélangé à l’affichage)
//   4. Questions en direct (directBanque.js) : { choix: ['…'], bonne: N }                           (ordre mélangé à l’ajout)
//   5. { bonne: '…', faux: ['…', …] }                                                                (ordre mélangé à l’affichage)
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const nettoie = s => String(s).replace(/frac\(([^|]*)\|([^)]*)\)/g, '$1/$2').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/[  ]/g, ' ')

// ── 1. parcours écrits dans un .jsx (lecture du texte) ──
function chaines(src, i) {
  const out = []; let k = i
  while (k < src.length) {
    const c = src[k]
    if (c === ']') return out
    if (c === "'" || c === '"' || c === '`') { let j = k + 1, s = ''; while (j < src.length && src[j] !== c) { if (src[j] === '\\') { s += src[j + 1]; j += 2 } else s += src[j++] } out.push(nettoie(s)); k = j + 1; continue }
    k++
  }
  return out
}
export function qcmDuTexte(src) {
  const res = []; const re = /type:\s*'qcm'/g; let m
  while ((m = re.exec(src))) {
    const bloc = src.slice(m.index, m.index + 4000), b = bloc.match(/bonne:\s*(\d+)/), o = bloc.indexOf('options: [')
    if (!b || o < 0) continue
    const opts = chaines(bloc, o + 'options: ['.length)
    const titre = (src.slice(Math.max(0, m.index - 600), m.index).match(/titre:\s*'([^']*)'(?![\s\S]*titre:)/) || [])[1] || '?'
    // affichage : une tâche « tache: { type: 'qcm' … } » passe par CarteParcours (commun.jsx), qui MÉLANGE les options sauf si ordreFixe: true ;
    // toute autre question (écran propre à la simulation) s’affiche dans l’ordre où elle est écrite.
    const devant = src.slice(Math.max(0, m.index - 12), m.index), par = /tache:\s*\{\s*$/.test(devant), lie = bloc.slice(0, b.index + 20)
    const ordreFixe = !par || /ordreFixe:\s*true/.test(src.slice(Math.max(0, m.index - 60), m.index + b.index + 20))
    if (opts.length >= 2) res.push({ options: opts, bonne: Number(b[1]), ordreFixe, titre, forme: 'parcours' })
  }
  return res
}

// ── 2 à 5. objets exportés par les fichiers de données (parcours profond, sans cycle) ──
const estTexte = x => typeof x === 'string'
export function qcmDesObjets(valeur, ctx = {}, sortie = [], vus = new Set(), prof = 0) {
  if (!valeur || typeof valeur !== 'object' || vus.has(valeur) || prof > 12) return sortie
  vus.add(valeur)
  if (Array.isArray(valeur)) {
    // liste d’options V/F : [[texte, vrai, explication], …] avec une seule bonne
    if (valeur.length >= 2 && valeur.every(x => Array.isArray(x) && estTexte(x[0]) && typeof x[1] === 'boolean') && valeur.filter(x => x[1]).length === 1)
      sortie.push({ options: valeur.map(x => nettoie(x[0])), bonne: valeur.findIndex(x => x[1]), ordreFixe: false, domaine: ctx.domaine, titre: ctx.titre, forme: 'exercice' })
    else valeur.forEach(x => qcmDesObjets(x, ctx, sortie, vus, prof + 1))
    return sortie
  }
  const c = { domaine: valeur.domaine ?? ctx.domaine, titre: valeur.titre ?? ctx.titre, chapitre: valeur.chapitre ?? ctx.chapitre }
  const opts = Array.isArray(valeur.options) && valeur.options.every(estTexte) ? valeur.options : null
  const choix = Array.isArray(valeur.choix) && valeur.choix.every(estTexte) ? valeur.choix : null
  if ((opts || choix) && Number.isInteger(valeur.bonne) && (opts || choix).length >= 2)
    sortie.push({ options: (opts || choix).map(nettoie), bonne: valeur.bonne, ordreFixe: choix ? valeur.fixe === true : valeur.ordreFixe === true, domaine: c.domaine, chapitre: c.chapitre, titre: valeur.id ?? c.titre, forme: choix ? 'direct' : 'donnees' })
  else if (estTexte(valeur.bonne) && Array.isArray(valeur.faux) && valeur.faux.every(estTexte) && valeur.faux.length >= 1)
    sortie.push({ options: [valeur.bonne, ...valeur.faux].map(nettoie), bonne: 0, ordreFixe: false, domaine: c.domaine, titre: valeur.id ?? c.titre, forme: 'donnees' })
  for (const k of Object.keys(valeur)) { if (k === 'options' && opts) continue; qcmDesObjets(valeur[k], c, sortie, vus, prof + 1) }
  return sortie
}

// ── graphe des imports locaux de src/simulations (pour rattacher un fichier de données aux simulations qui l’utilisent) ──
export function grapheImports(dossier) {
  const fichiers = readdirSync(dossier).filter(f => /\.(jsx?|mjs)$/.test(f) && !/\.test\./.test(f)), g = {}
  for (const f of fichiers) {
    const src = readFileSync(join(dossier, f), 'utf8'), dep = new Set()
    for (const m of src.matchAll(/(?:from\s+|import\(\s*)['"]\.\/([A-Za-z0-9_.\-]+)['"]/g)) {
      const base = m[1]; const cand = [base, base + '.js', base + '.jsx', base + '.mjs'].find(x => fichiers.includes(x))
      if (cand) dep.add(cand)
    }
    g[f] = [...dep]
  }
  return g
}
export function fermeture(g, depart) {
  const vu = new Set([depart]), pile = [depart]
  while (pile.length) { const f = pile.pop(); for (const d of g[f] || []) if (!vu.has(d)) { vu.add(d); pile.push(d) } }
  return vu
}
