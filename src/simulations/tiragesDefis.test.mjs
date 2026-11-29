// Contrôle automatique des tirages de défis, valable pour TOUT le site.
//
//   node src/simulations/tiragesDefis.test.mjs                 → mesure (5 000 tirages par fonction) et rapport lisible
//   TIRAGES_N=20000 node src/simulations/tiragesDefis.test.mjs → plus de tirages (jusqu'à 50 000)
//   node src/simulations/tiragesDefis.test.mjs --detail        → toutes les anomalies, pas seulement le résumé
//   node src/simulations/tiragesDefis.test.mjs --json=rapport.json → rapport complet au format JSON
//   node src/simulations/tiragesDefis.test.mjs --strict        → code de sortie 1 s'il reste des anomalies GRAVES (pour la CI)
//   node src/simulations/tiragesDefis.test.mjs --filtre=rampe  → seulement les fichiers dont le nom contient « rampe »
//   (durée : environ 6 minutes à 5 000 tirages ; TIRAGES_N=1000 donne un contrôle rapide d'environ 1 minute 30)
//
// Principe : on ne liste pas les fonctions à la main. Le script parcourt tous les fichiers de src/simulations, repère les fonctions
// exportées dont le nom commence par tirage / tirer / nouveauDefi / gen… ainsi que les entrées « gen: () => … » des banques d'exercices,
// les appelle N fois avec un hasard reproductible (même graine = même rapport), puis vérifie :
//   1. des invariants GÉNÉRIQUES sur toutes les valeurs renvoyées (finies, textes sans « NaN », grandeurs physiques positives,
//      pH entre 0 et 14, fractions et rendements entre 0 et 1, réponse attendue non nulle, tirage qui varie, pas de doublon trop fréquent) ;
//   2. des invariants PHYSIQUES propres à une famille (voir FAMILLES plus bas : rampe L ≥ h, énergie dissipée ≥ 0, corrigé recalculé, etc.).
// Pour ajouter un contrôle à une famille : ajouter une entrée dans FAMILLES ; rien d'autre à brancher.
import { createServer } from 'vite'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const RACINE = fileURLToPath(new URL('../../', import.meta.url))
const argv = process.argv.slice(2)
const option = n => (argv.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1]
const N = Math.min(50000, Math.max(200, Number(process.env.TIRAGES_N) || 5000))
const DETAIL = argv.includes('--detail'), STRICT = argv.includes('--strict')
const FILTRE = option('filtre')
const BUDGET_MS = Number(process.env.TIRAGES_BUDGET_MS) || 4000   // temps maximal par fonction : au-delà, on réduit le nombre de tirages (indiqué dans le rapport)

// ── Hasard reproductible ────────────────────────────────────────────────────────────────────────
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const MATH_RANDOM = Math.random
const avecGraine = (graine, f) => { Math.random = mulberry(graine); try { return f() } finally { Math.random = MATH_RANDOM } }

// ── Environnement minimal pour charger les modules de la même façon que le site ───────────────────
globalThis.window ??= { location: { search: '', href: 'http://x/' }, localStorage: { getItem() { return null }, setItem() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) }
const vite = await createServer({ root: RACINE, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })

// ── Où est quelle simulation ? (App.jsx + graphe des imports) ────────────────────────────────────
const DOSSIERS = ['src/simulations/', 'src/']
const lire = p => readFileSync(RACINE + p, 'utf8')
const sims = {}   // id → titre
const fichierDeComposant = {}
{
  const app = lire('src/App.jsx')
  for (const m of app.matchAll(/const\s+(\w+)\s*=\s*paresseux\(\s*\(\)\s*=>\s*import\(["']\.\/simulations\/(\w+)["']\)/g)) fichierDeComposant[m[1]] = m[2]
  for (const m of app.matchAll(/\{\s*id\s*:\s*(\d+)\s*,\s*label\s*:\s*(["'])(.*?)\2[^\n]*?(?:\n[^\n]*?)?component\s*:\s*(\w+)/g)) sims[m[1]] = { titre: m[3], fichier: fichierDeComposant[m[4]] }
}
const importeurs = {}   // base d'un fichier → fichiers (bases) qui l'importent
for (const d of DOSSIERS) for (const f of readdirSync(RACINE + d).filter(n => /\.(jsx?|mjs)$/.test(n) && !/\.test\./.test(n))) {
  const base = f.replace(/\.(jsx?|mjs)$/, '')
  for (const m of lire(d + f).matchAll(/(?:from|import\()\s*["']\.\/(?:simulations\/)?([\w.]+?)(?:\.jsx?)?["']/g)) (importeurs[m[1]] ??= new Set()).add(base)
}
const simsDeFonction = (base, nom) => base !== 'tiragesAnciens' ? simsDe(base) : [...new Set([...(importeurs[base] || [])].filter(b => ['jsx', 'js'].some(e => { try { return lire('src/simulations/' + b + '.' + e).includes(nom) } catch { return false } })).flatMap(simsDe))]
const simsDe = base => {   // simulations dont la page utilise ce fichier (remontée de 4 niveaux au plus)
  let vus = new Set([base]), front = [base]
  for (let niv = 0; niv < 4; niv++) {
    const trouves = Object.entries(sims).filter(([, s]) => vus.has(s.fichier)).map(([id]) => id)
    if (trouves.length) return trouves
    front = front.flatMap(b => [...(importeurs[b] || [])]).filter(b => !vus.has(b)); front.forEach(b => vus.add(b))
  }
  return []
}

// ── Découverte des fonctions de tirage ───────────────────────────────────────────────────────────
const NOM_TIRAGE = /^(tirage|tirer|nouveauDefi|nouvelEnonce|tire[A-Z]|genere|generer|gen$|gen[A-Z]|defiAleat|nouveau[A-Z])/
const cibles = [], nonTestables = []
const nomsParam = f => { const s = f.toString(); const m = s.match(/^(?:async\s*)?(?:function\s*[\w$]*\s*)?\(([^)]*)\)/) || s.match(/^(?:async\s*)?([\w$]+)\s*=>/); return m ? m[1].split(',').map(x => x.replace(/=.*$/, '').trim()).filter(Boolean) : [] }
const strategie = (f, types) => {   // quels arguments donner ? Les fonctions du site reçoivent : « tire » (choix dans un tableau), « rnd » (réel dans [0,1[),
  // « prec » (le tirage précédent, pour ne pas le répéter) ou « graine » (entier). Tout autre argument (type, scène, molécule…) : non testable ici.
  const p = nomsParam(f)
  const fab = {
    tire: () => t => t[Math.floor(Math.random() * t.length)],
    alea: () => () => Math.random(),
    prec: () => null,   // « prec / sauf / exclu » n'ont pas le même format selon les fonctions (numéro, identifiant, couple…) : on n'exclut rien, on contrôle les tirages eux-mêmes
    graine: () => Math.floor(Math.random() * 1e9),
    type: () => null,
  }
  const cat = x => x === 'type' && types ? 'type' : /^tire$/.test(x) ? 'tire' : /^(rnd|rng|rand|alea|random|r)$/.test(x) ? 'alea' : /^(prec|precedent|precedente|sauf|exclu)$/.test(x) ? 'prec' : /^(graine0?|seed)$/.test(x) ? 'graine' : null
  const cats = p.map(cat)
  if (cats.some(x => !x)) return { raison: `arguments à fournir : (${p.join(', ')})` }
  return { args: t => cats.map(k => k === 'type' ? t : fab[k]()), types: cats.includes('type') ? types : null }
}
const chargeur = new Map()
const charger = async (d, f) => { const k = d + f; if (!chargeur.has(k)) chargeur.set(k, vite.ssrLoadModule('/' + d + f).catch(e => ({ __erreur: String(e.message).split('\n')[0] }))); return chargeur.get(k) }
let nFichiers = 0, nIllisibles = []
const MOTS_TIRAGE = /\b(tirage\w*|tirer\w*|nouveauDefi|nouvelEnonce|genere\w*|generer\w*|gen\w*)\b/
for (const d of DOSSIERS) for (const f of readdirSync(RACINE + d).filter(n => /\.jsx?$/.test(n) && !/\.test\./.test(n) && !/^(main|App)\.jsx$/.test(n)).sort()) {
  if (FILTRE && !f.includes(FILTRE)) continue
  if (!/\bexport\b[^\n]*\b(tirage|tirer|nouveauDefi|nouvelEnonce|genere|generer|gen)\w*|\bgen\s*:|\bgen\s*\(/.test(lire(d + f))) continue
  const base = f.replace(/\.jsx?$/, ''), m = await charger(d, f); nFichiers++
  if (m.__erreur) { nIllisibles.push(`${d}${f} : ${m.__erreur}`); continue }
  for (const [nom, v] of Object.entries(m)) {
    if (typeof v === 'function' && NOM_TIRAGE.test(nom)) {
      // une fonction qui demande un « type » de défi : le module exporte la liste dans TYPES_DEFI_<NOM EN MAJUSCULES> (ex. nouveauDefiDilution → TYPES_DEFI_DILUTION)
      const types = m['TYPES_DEFI_' + nom.replace(/^(tirageDefi|nouveauDefi|tirage|tirer)/, '').toUpperCase()]
      const st = strategie(v, types)
      if (st.raison) nonTestables.push({ fichier: f, nom, raison: st.raison, sims: simsDe(base) })
      else for (const t of st.types || [undefined]) cibles.push({ fichier: f, base, nom: t === undefined ? nom : `${nom}('${t}')`, nomFn: nom, type: t, fn: v, appel: () => v(...st.args(t)), sims: simsDeFonction(base, nom), genre: 'fonction' })
    }
    const liste = Array.isArray(v) ? v : (v && typeof v === 'object' && !(v instanceof Function) ? Object.values(v) : [])
    for (const it of liste) if (it && typeof it === 'object' && typeof it.gen === 'function') {
      const p = nomsParam(it.gen)
      if (p.length) { nonTestables.push({ fichier: f, nom: `${nom}[${it.id}].gen`, raison: `arguments à fournir : (${p.join(', ')})`, sims: simsDe(base) }); continue }
      cibles.push({ fichier: f, base, nom: `${nom}[${it.id ?? '?'}]`, fn: it.gen, entree: it, appel: () => it.gen(), sims: simsDe(base), genre: 'banque' })
    }
  }
}

// ── Invariants génériques ────────────────────────────────────────────────────────────────────────
const strictPositif = new Set(['m', 'M', 'masse', 'L', 'L1', 'L2', 'H', 'h', 'C', 'c0', 'cA', 'cB', 'cS', 'cE', 'V', 'VA', 'VE', 'V1', 'V2', 'tau', 'dt', 'dtMin', 'R', 'S', 'lam', 'duree', 'dureeH', 'dur', 'tVol', 'tmin', 'tmax', 'longueur', 'hauteur', 'concentration', 'volume'])
const borne = [   // [expression du nom, min, max, libellé]
  [/^pH(0|1|2|A|B|eq|Eq|f|i)?$/, 0, 14, 'pH entre 0 et 14'], [/^(pKa|pKa1|pKa2)$/, -2, 16, 'pKa entre -2 et 16'],
  [/^(rendement|rdt)$/, 0, 1, 'rendement entre 0 et 1'], [/^(fraction|taux|xFrac|phiFrac)$/, 0, 1, 'fraction entre 0 et 1'],
  [/^(pct|pctZw|pourcent|pourcentage)$/, 0, 100, 'pourcentage entre 0 et 100']]
const champsReponse = /^(vrai|attendue?|cible|corrige|reponse|solution)$/
const aplatir = (o, chemin = '', prof = 0, sortie = []) => {
  if (prof > 5 || o === null || o === undefined) return sortie
  if (typeof o === 'number') sortie.push([chemin, o]); else if (typeof o === 'string') sortie.push([chemin, o])
  else if (Array.isArray(o)) o.slice(0, 80).forEach((x, i) => aplatir(x, `${chemin}[${i}]`, prof + 1, sortie))
  else if (typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v !== 'function' && k !== 'graine') aplatir(v, chemin ? `${chemin}.${k}` : k, prof + 1, sortie)
  return sortie
}
const nomFeuille = c => c.split('.').pop().replace(/\[\d+\]$/, '')
const court = o => JSON.stringify(o, (k, v) => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v).replace(/"/g, '').slice(0, 160)
// Lettres qui, dans un fichier précis, désignent autre chose qu'une grandeur strictement positive (à compléter si un faux positif apparaît).
// Valeurs infinies voulues (vérifié dans l'interface) : niveauSonore2gt « D » = durée repère infinie sous 85 dB, jamais affichée dans ce cas.
const INFINI_VOULU = { 'niveauSonore2gtModele.js': ['D'] }
const SIGNE_AMBIGU = { 'vecteursVAModele.js': ['C'] }
const controlesGeneriques = (d, fichier) => {
  const pbs = []
  for (const [chemin, v] of aplatir(d)) {
    const nom = nomFeuille(chemin)
    if (typeof v === 'string') { if (/\bNaN\b|undefined|Infinity|\[object/.test(v)) pbs.push(['TEXTE_CASSE', 'grave', `« ${v.slice(0, 60)} » dans ${chemin}`]); continue }
    if (!Number.isFinite(v)) { if (!(v === Infinity && (INFINI_VOULU[fichier] || []).includes(nom))) pbs.push(['NON_FINI', 'grave', `${chemin} = ${v}`]); continue }
    const premierNiveau = !/[.[]/.test(chemin)   // une lettre comme « h » ou « C » veut dire autre chose dans un objet imbriqué (nombre d'H, coefficient…) : on ne juge que le premier niveau
    if (premierNiveau && strictPositif.has(nom) && v <= 0 && !(SIGNE_AMBIGU[fichier] || []).includes(nom)) pbs.push(['SIGNE', 'moyenne', `${chemin} = ${v} (grandeur physique censée être > 0)`])
    for (const [re, lo, hi, lib] of borne) if (re.test(nom) && (v < lo || v > hi)) pbs.push(['PLAGE', 'grave', `${chemin} = ${v} (${lib})`])
    if (champsReponse.test(nom) && v === 0) pbs.push(['REPONSE_NULLE', 'info', `${chemin} = 0 (réponse attendue nulle)`])
  }
  // Données qui doivent être différentes : propositions « rep1, rep2, rep3 », « x1, x2 »… jamais deux valeurs égales dans un même groupe
  if (d && typeof d === 'object' && !Array.isArray(d)) {
    const groupes = {}
    for (const [k, v] of Object.entries(d)) { const m = k.match(/^(rep|choix|prop|opt|x|y|v|f|c|V|L|n|m)(\d)$/); if (m && Number.isFinite(v)) (groupes[m[1]] ??= []).push([k, v]) }
    for (const [g, L] of Object.entries(groupes)) if (L.length > 1) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (L[i][1] === L[j][1]) pbs.push(['DEGENERE', 'info', `${L[i][0]} = ${L[j][0]} = ${L[i][1]} (voulu ?)`])
  }
  // Questions numériques d'une banque : aucune réponse « piège » ne doit être égale à la bonne réponse
  const questions = d && Array.isArray(d.questions) ? d.questions : []
  questions.forEach((q, i) => { if (q && Number.isFinite(q.vrai) && Array.isArray(q.pieges)) for (const p of q.pieges) { const val = Array.isArray(p) ? p[0] : p; if (Number.isFinite(val) && Math.abs(val - q.vrai) <= 1e-9 * Math.max(1, Math.abs(q.vrai))) pbs.push(['PIEGE_INUTILE', 'info', `questions[${i}] : piège ${val} = bonne réponse (le message du piège ne s'affichera jamais)`]) } })
  return pbs
}

// ── Invariants physiques par famille ────────────────────────────────────────────────────────────
// Chaque contrôle reçoit le tirage « d » (et le module « mod » pour recalculer le corrigé) et renvoie une liste de messages (vide = tout va bien).
const proche = (a, b, tolRel = 0.02, tolAbs = 1e-9) => Math.abs(a - b) <= Math.max(tolAbs, tolRel * Math.max(Math.abs(a), Math.abs(b)))
const FAMILLES = [
  { quand: c => /^(rampeModele|flipperModele)\.js$/.test(c.fichier) && /^tirageDefi[AB]$/.test(c.nom), id: 'rampe/flipper',
    verif: (d, mod, c) => {
      const r = []
      if (d.L !== undefined && d.h !== undefined && d.L < d.h) r.push(`rampe plus courte que sa hauteur : L = ${d.L} m < h = ${d.h} m`)
      if (d.L !== undefined && d.h !== undefined && d.deg !== undefined && !proche(d.L, d.h / Math.sin(d.deg * Math.PI / 180), 0.02, 0.006)) r.push(`L (${d.L}) incompatible avec h / sin α = ${(d.h / Math.sin(d.deg * Math.PI / 180)).toFixed(3)}`)
      if (d.f !== undefined && d.f < 0) r.push(`force de frottement négative : f = ${d.f}`)
      if (c.fichier === 'rampeModele.js' && d.h !== undefined && d.vs !== undefined && !proche(d.vs, Math.sqrt(2 * 9.8 * d.h), 0.005)) r.push(`vitesse sans frottement ≠ √(2gh)`)
      if (c.fichier === 'rampeModele.js' && d.vR !== undefined && d.vs !== undefined && d.vR > d.vs) r.push(`vitesse avec frottement (${d.vR}) > vitesse sans frottement (${d.vs.toFixed(2)})`)
      if (c.fichier === 'rampeModele.js' && d.f !== undefined && d.m && d.h && d.L && d.f > d.m * 9.8 * d.h / d.L) r.push(`force de frottement ${d.f} N supérieure à la composante du poids le long de la rampe : la caisse ne glisserait pas`)
      if (c.fichier === 'flipperModele.js' && d.v !== undefined && d.h !== undefined) {
        const attendu = d.f === undefined ? mod.vitesseMinSans(d.h) : mod.vitesseMinFrott({ m: d.m, h: d.h, deg: d.deg, f: d.f })
        if (!proche(d.v, attendu, 0.03)) r.push(`corrigé v = ${d.v.toFixed(3)} ≠ recalcul ${attendu.toFixed(3)} à partir des données affichées (m, h, α, f)`)
      }
      return r
    } },
  { quand: c => c.fichier === 'flipperModele.js' && /^tirageDefi[AB]$/.test(c.nom), id: 'flipper : trajectoire dans la scène',
    // la trajectoire d'un lancer 5 % au-dessus de la vitesse minimale doit rester dans la scène (X_MAX) : c'est ce que voit l'élève dans l'exploration
    verif: async (d, mod, c, aide) => {
      const T = await aide.charger('src/simulations/', 'flipperTrajet.js'); const r = []
      const v0 = d.v * 1.05, tr = T.trajet({ m: d.m, h: d.h, deg: d.deg, f: d.f ?? 0, v0 })
      if (tr.issue !== 'sommet') r.push(`avec v0 = 1,05 × vMin = ${v0.toFixed(2)} m/s la bille n'atteint pas le haut (issue : ${tr.issue})`)
      else if (tr.horsScene) r.push(`trajectoire coupée par le cadre : point de chute à ${tr.xLandReel.toFixed(2)} m > X_MAX = ${T.X_MAX} m (h = ${d.h}, α = ${d.deg}°)`)
      if (v0 > T.V_MAX) r.push(`v0 = ${v0.toFixed(2)} m/s dépasse la vitesse maximale du lanceur (${T.V_MAX} m/s)`)
      return r
    } },
  { quand: c => c.fichier === 'loopingModele.js' && c.nom === 'tirageDefiB', id: 'looping',
    verif: d => { const r = []; if (!proche(d.Hmin, 2.5 * d.R)) r.push(`Hmin ${d.Hmin} ≠ 2,5 R`); if (!proche(d.vMin, Math.sqrt(9.8 * d.R))) r.push(`vMin ${d.vMin} ≠ √(gR)`); return r } },
  { quand: c => c.fichier === 'loopingModele.js' && c.nom === 'tirageDefiA', id: 'looping A',
    verif: d => { const r = []; if (d.H !== undefined && d.R !== undefined && d.H <= 2 * d.R * 1.0) r.push(`hauteur de départ H = ${d.H} ≤ 2R = ${2 * d.R} : la bille ne passe pas le haut de la boucle`); return r } },
  { quand: c => c.fichier === 'changementEtat2gtModele.js' && c.nom === 'tirerDefiEnergie', id: 'changement d\'état',
    verif: d => { const r = []; if (d.vrai !== undefined && d.L !== undefined && d.m !== undefined && !proche(d.vrai, d.L * d.m, 1e-6)) r.push(`corrigé ${d.vrai} ≠ L × m = ${d.L * d.m}`); return r } },
  { quand: c => c.fichier === 'chargeTensioactifsModele.js' && c.nom === 'tirageFraction', id: 'fraction ionisée',
    verif: d => { const r = []; const att = 1 / (1 + Math.pow(10, d.pKa - d.pH)); if (!proche(d.vrai, att, 1e-6) && !proche(d.vrai, 1 - att, 1e-6)) r.push(`fraction ${d.vrai} ≠ 1/(1+10^(pKa−pH)) = ${att.toFixed(4)}`); if (d.vrai < 0 || d.vrai > 1) r.push(`fraction hors [0 ; 1] : ${d.vrai}`); return r } },
  { quand: c => c.fichier === 'tiragesAnciens.js' && /Travail$/.test(c.nomFn), id: 'travail d\'une force',
    verif: d => { const r = []
      if (d.type === 'frott') { const a = 9.8 * Math.sin(d.p.alpha * Math.PI / 180) - d.p.f / d.p.m; if (a < 1 - 1e-9) r.push(`accélération ${a.toFixed(2)} m/s² < 1 : le mobile ne descend pas nettement`); if (!(d.vrai > 0)) r.push(`force de frottement ${d.vrai} N à retrouver non positive`) }
      if (d.type === 'arret') { if (!(d.vrai > 0 && d.vrai <= d.p.AB - 0.5)) r.push(`distance d'arrêt ${d.vrai.toFixed(2)} m pas dans le cadre (AB = ${d.p.AB} m)`) }
      return r } },
  { quand: c => c.fichier === 'tiragesAnciens.js' && c.nomFn === 'nouveauDefiLentille', id: 'lentille',
    verif: async (d, mod, c, aide) => { const M = await aide.charger('src/simulations/', 'lentilleMinceModele.js'), r = []
      const f = d.cible ?? d.p.f, o = d.p.d * f / (d.p.d - f)
      if (!(d.p.d > f)) r.push(`objet à d = ${d.p.d} cm pas au-delà de f′ = ${f} cm : pas d'image réelle`)
      if (!(f >= M.F_MIN && f <= M.F_MAX)) r.push(`f′ = ${f} cm hors des limites du curseur (${M.F_MIN} à ${M.F_MAX} cm)`)
      if (!(o >= 6 && o <= 45)) r.push(`image à ${o.toFixed(1)} cm : hors de l'écran (6 à 45 cm)`)
      return r } },
  { quand: c => c.fichier === 'tiragesAnciens.js' && c.nomFn === 'nouveauDefiChuteLibre', id: 'chute libre',
    verif: async (d, mod, c, aide) => { const M = await aide.charger('src/simulations/', 'chuteModele.js'), r = []
      if (d.type === 'prevoir' && !M.SITUATIONS.some(x => x.id === d.id)) r.push(`situation « ${d.id} » inconnue`)
      if (d.type === 'construire' && !(d.vrai < 0 && Math.abs(d.vrai + 9.8 * d.tau) < 0.11)) r.push(`Δv = ${d.vrai} m/s incohérent avec −g·τ = ${(-9.8 * d.tau).toFixed(2)}`)
      if (d.type === 'vitesse' && d.dist < 0.1) r.push(`distance donnée à 1 seul chiffre significatif (${d.dist} m) alors que l'énoncé demande la vitesse avec 2 chiffres significatifs (v = ${d.vrai.toFixed(2)} m/s, sommet de la trajectoire)`)
      return r } },
  { quand: c => c.fichier === 'tiragesAnciens.js' && c.nomFn === 'nouveauDefiDilution', id: 'dilution',
    // le défi doit être réalisable avec le matériel proposé (fioles, pipettes jaugées, échelle de teintes)
    verif: async (d, mod, c, aide) => {
      const S = await aide.charger('src/simulations/', 'solutionsModele.js'), r = []
      if (c.type === 'volume') {
        if (!(d.Vm > 0 && d.Vm < d.Vf)) r.push(`volume de solution mère ${d.Vm} mL pas compris entre 0 et ${d.Vf} mL`)
        if (!(d.tf > 0 && d.tf < S.TM)) r.push(`concentration fille ${d.tf} g/L pas inférieure à la mère (${S.TM} g/L)`)
      }
      if (c.type === 'regler' && !S.FIOLES.some(F => S.PIPETTES.some(p => Math.abs(S.concFille(S.TM, p, F) - d.tf) < 1e-9))) r.push(`aucune fiole + pipette jaugée du matériel ne donne ${d.tf} g/L : défi impossible`)
      if (c.type === 'encadrer') { const v = S.ECHELLE.map(e => e[1]).sort((a, b) => a - b); if (!(d.mystere > v[0] && d.mystere < v[v.length - 1]) || v.includes(d.mystere)) r.push(`solution inconnue ${d.mystere} g/L hors de l'échelle ou égale à un de ses repères`) }
      return r
    } },
]
const aide = { charger }

// ── Boucle de mesure ────────────────────────────────────────────────────────────────────────────
const rapport = [], CLES = {}
let graineN = 1
for (const c of cibles) {
  const mod = await charger('src/simulations/', c.fichier).then(m => m.__erreur ? charger('src/', c.fichier) : m)
  const fam = FAMILLES.filter(f => f.quand(c))
  const anom = new Map()   // code → { gravite, n, exemples[] }
  const note = (code, gravite, msg, d) => { const a = anom.get(code + '|' + msg.replace(/[-+]?\d+([.,]\d+)?(e[-+]?\d+)?/gi, '#').slice(0, 90)) ?? { code, gravite, n: 0, exemples: [] }; a.n++; if (a.exemples.length < 3) a.exemples.push(`${msg}   ← ${court(d)}`); anom.set(code + '|' + msg.replace(/[-+]?\d+([.,]\d+)?(e[-+]?\d+)?/gi, '#').slice(0, 90), a) }
  const t0 = Date.now()
  let NBUT = N, faits = 0, erreurs = 0, doublons = 0, distincts = new Set(), prec = null, nonObjet = 0, tiragesMauvais = 0
  const rng = mulberry(graineN++ * 104729); Math.random = rng
  try {
    const debut = Date.now()
    for (let i = 0; i < N; i++) {
      if (i === 100 && (Date.now() - debut) / 100 * N > BUDGET_MS) NBUT = Math.max(300, Math.floor(BUDGET_MS / ((Date.now() - debut) / 100)))
      if (i >= NBUT) break
      let d
      try { d = c.appel() } catch (e) { erreurs++; if (erreurs <= 3) note('EXCEPTION', 'grave', `exception : ${String(e.message).slice(0, 80)}`, {}); continue }
      if (d === null || typeof d !== 'object') { nonObjet++; continue }
      faits++
      if (faits === 1 && argv.includes('--cles')) for (const [k, v] of Object.entries(d)) if (typeof v === 'number') CLES[k] = (CLES[k] || 0) + 1
      const cle = JSON.stringify(d, (k, v) => typeof v === 'function' ? undefined : v)
      distincts.add(cle); if (cle === prec) doublons++; prec = cle
      let mauvais = false
      for (const [code, gravite, msg] of controlesGeneriques(d, c.fichier)) { note(code, gravite, msg, d); mauvais = true }
      for (const f of fam) { let r; try { r = await f.verif(d, mod, c, aide) } catch (e) { r = [`contrôle impossible : ${String(e.message).slice(0, 60)}`] } for (const msg of r) { note('PHYSIQUE', 'grave', `[${f.id}] ${msg}`, d); mauvais = true } }
      if (mauvais) tiragesMauvais++
    }
  } finally { Math.random = MATH_RANDOM }
  if (faits > 100 && distincts.size === 1) note('CONSTANT', 'info', 'le tirage ne varie jamais (toujours les mêmes données)', {})
  else if (faits > 100 && distincts.size < 3 && c.genre === 'fonction') note('PEU_VARIE', 'info', `seulement ${distincts.size} tirages différents sur ${faits}`, {})
  if (faits > 100 && distincts.size > 1 && doublons / faits > 3 / distincts.size + 0.05) note('DOUBLONS', 'moyenne', `${Math.round(100 * doublons / faits)} % des « nouveaux » tirages sont identiques au précédent (attendu : ${Math.round(100 / distincts.size)} %)`, {})
  rapport.push({ ...c, appel: undefined, fn: undefined, entree: undefined, ms: Date.now() - t0, tirages: faits, nonObjet, tiragesMauvais, distincts: distincts.size, anomalies: [...anom.values()].sort((a, b) => b.n - a.n) })
}

// ── Rapport ─────────────────────────────────────────────────────────────────────────────────────
const sevRang = { grave: 3, moyenne: 2, info: 1 }
const parSim = {}
for (const r of rapport) for (const id of (r.sims.length ? r.sims : ['—'])) (parSim[id] ??= []).push(r)
const ligne = (...x) => console.log(x.join(''))
ligne(`\n=== CONTRÔLE DES TIRAGES DE DÉFIS — ${N} tirages par fonction, graine fixe ===`)
ligne(`Fichiers analysés : ${nFichiers} | fonctions contrôlées : ${rapport.filter(r => r.genre === 'fonction').length} | entrées de banques (gen) : ${rapport.filter(r => r.genre === 'banque').length} | non testables : ${nonTestables.length} | fichiers illisibles : ${nIllisibles.length}`)
ligne(`Tirages au total : ${rapport.reduce((a, r) => a + r.tirages, 0).toLocaleString('fr-FR')}`)
ligne('\nSim  | fonctions | tirages    | tirages à anomalie | anomalies (grave/moy/info) | titre')
let totG = 0
for (const id of Object.keys(parSim).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))) {
  const L = parSim[id], cnt = { grave: 0, moyenne: 0, info: 0 }; let tir = 0, mauv = 0
  for (const r of L) { tir += r.tirages; mauv += r.tiragesMauvais; for (const a of r.anomalies) cnt[a.gravite]++ }
  totG += cnt.grave
  const flag = cnt.grave ? 'GRAVE' : cnt.moyenne ? 'à voir' : cnt.info ? 'info' : 'ok'
  ligne(String(id).padEnd(5), '| ', String(L.length).padStart(4), '      | ', String(tir).padStart(9), ' | ', String(mauv).padStart(10), '         | ', `${cnt.grave}/${cnt.moyenne}/${cnt.info}`.padEnd(8), ` ${flag.padEnd(6)} | `, (sims[id]?.titre || '(hors simulation / commun)').slice(0, 70))
}
ligne('\n--- DÉTAIL DES ANOMALIES ---')
for (const r of rapport.filter(r => r.anomalies.length).sort((a, b) => Math.max(...b.anomalies.map(x => sevRang[x.gravite])) - Math.max(...a.anomalies.map(x => sevRang[x.gravite])) || a.fichier.localeCompare(b.fichier))) {
  ligne(`\n• ${r.fichier} › ${r.nom}   [sim ${r.sims.join(', ') || '—'}]   ${r.tiragesMauvais} tirages sur ${r.tirages} (${(100 * r.tiragesMauvais / Math.max(1, r.tirages)).toFixed(1)} %)`)
  for (const a of r.anomalies.slice(0, DETAIL ? 99 : 4)) { ligne(`    ${a.gravite.toUpperCase().padEnd(7)} ${a.code} ×${a.n}`); for (const e of a.exemples.slice(0, DETAIL ? 3 : 2)) ligne('       ex. ' + e) }
}
if (nonTestables.length) { ligne('\n--- NON TESTABLES AUTOMATIQUEMENT ---'); for (const n of nonTestables) ligne(`  ${n.fichier} › ${n.nom} — ${n.raison} [sim ${n.sims.join(', ') || '—'}]`) }
if (nIllisibles.length) { ligne('\n--- FICHIERS NON CHARGEABLES ---'); nIllisibles.forEach(x => ligne('  ' + x)) }
ligne(`\nRésultat : ${totG} anomalie(s) grave(s) distincte(s).`)
if (option('json')) writeFileSync(option('json'), JSON.stringify({ N, rapport, nonTestables, nIllisibles }, null, 1))
if (argv.includes('--cles')) ligne('\nNoms de champs numériques (premier niveau) : ' + Object.entries(CLES).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}:${n}`).join(' '))
await vite.close()
if (STRICT && totG > 0) process.exit(1)
