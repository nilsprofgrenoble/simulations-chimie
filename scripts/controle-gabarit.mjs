// Contrôle du gabarit des exercices de remédiation (S'APP, ANA, REA, VAL) : node scripts/controle-gabarit.mjs [options]
//   --type VAL|ANA|SAPP|REA      limiter à un type (plusieurs : --type VAL,ANA)
//   --niveau 2GT|1G|TG|1STL|TSTL|BTS   limiter à un niveau (colonne « niveau » de public/catalogue.csv)
//   --codes VAL605,ANA681        limiter à des codes affichés
//   --liste                      écrit les codes en défaut, défaut par défaut
//   --strict                     code de sortie 1 si un défaut GRAVE subsiste dans le périmètre (à utiliser sur un lot réécrit)
// Les défauts sont mesurés par règles automatiques (mots-clés, structure) : ce sont des ordres de grandeur à confirmer à la lecture,
// sauf les défauts « graves » qui sont des contradictions certaines (÷, raison orpheline, aucune bonne réponse unique…).
// Les codes sont ceux AFFICHÉS sur le site (VAL605…), jamais les identifiants internes.
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'

const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : (process.argv[i + 1] || '') }
const flag = n => process.argv.includes(n)
const TYPES = (arg('--type') || '').split(',').filter(Boolean).map(s => s.toUpperCase())
const NIV = arg('--niveau'), CODES_SEL = new Set((arg('--codes') || '').split(',').filter(Boolean))
const STRICT = flag('--strict'), LISTE = flag('--liste')

// ── niveau et chapitre par code, d'après public/catalogue.csv ──
const csv = readFileSync(new URL('../public/catalogue.csv', import.meta.url), 'utf8').replace(/^﻿/, '').split('\n')
const entete = csv[0].split(';'), iCode = entete.indexOf('code'), iNiv = entete.indexOf('niveau'), iCh = entete.indexOf('chapitre')
const meta = {}
const decoupe = l => { const c = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++ } else q = !q } else if (ch === ';' && !q) { c.push(cur); cur = '' } else cur += ch } c.push(cur); return c }
const lignes = []; { let tampon = ''; for (const l of csv.slice(1)) { tampon = tampon ? `${tampon}\n${l}` : l; if ((tampon.match(/"/g) || []).length % 2 === 0) { lignes.push(tampon); tampon = '' } } }
for (const l of lignes) { const c = decoupe(l); if (c[iCode]) meta[c[iCode]] = { niveau: c[iNiv], chapitre: c[iCh] } }

const vite = await createServer({ root: new URL('..', import.meta.url).pathname, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
const defauts = []            // { code, niveau, defaut, grave }
const effectifs = {}          // « TYPE niveau » → nombre d'exercices examinés
const verdicts = {}           // « niveau » → { pas, plausible } pour les VAL
try {
  const { CODES } = await vite.ssrLoadModule('/src/codes.js')
  const V = await vite.ssrLoadModule('/src/simulations/AtelierValiderBanque.js')
  const A = await vite.ssrLoadModule('/src/simulations/AtelierAnalyserBanque.js')
  const D = await vite.ssrLoadModule('/src/simulations/AtelierDonneesBanque.js')
  const S = await vite.ssrLoadModule('/src/simulations/AtelierSituationsBanque.js')
  const R = await vite.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx')

  // ── Outils d'analyse de texte ──
  const txt = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(txt).join(' ') : x && x.props ? txt(x.props.children) : '')
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim()
  const FORMULE_TEXTE = /(\S\s\/\s\S)|÷|\bracine\b|à la puissance|\^\d/i
  const MOTS_VARIATION = /doubl|tripl|quadrupl|divis|multipli|augment|diminu|réduit|reduit|moiti|quart|fois|plus (grand|petit|élevé|faible)|moins|passe de|passe à|remplac|change|varie|double|triple|déplac|rapproch|éloign|allong|raccourc|ajout|retir|dilu|chauff|refroid/i
  const COURS = /quelle affirmation|que peut-on dire|combien de|lequel de ces|laquelle de ces|quelle est la définition|qu’est-ce que|qu'est-ce que/i
  const REGLE_REPERE = /règle|regle|relation|formule|loi |donc|alors|⇒|=>|si .* alors|il faut/i
  const plusLongue = opts => {            // la bonne réponse est-elle nettement la plus longue ?
    if (!opts || opts.length < 3) return false
    const bonnes = opts.filter(o => o[1]); if (bonnes.length !== 1) return false
    const l = txt(bonnes[0][0]).length, autres = opts.filter(o => !o[1]).map(o => txt(o[0]).length)
    return l > Math.max(...autres) && l >= 1.3 * (autres.reduce((a, b) => a + b, 0) / autres.length)
  }
  const optionsOk = (opts, id) => {       // une seule bonne réponse, explications présentes, pas de doublon
    const m = []
    if (!opts || opts.length < 2) { m.push('moins de 2 options'); return m }
    if (opts.filter(o => o[1]).length !== 1) m.push('pas exactement une bonne réponse')
    if (opts.some(o => !o[2] || String(o[2]).length < 12)) m.push('explication absente ou trop courte')
    const t = opts.map(o => norm(txt(o[0]))); if (new Set(t).size !== t.length) m.push('options en double')
    return m
  }

  const index = {}                        // clé interne → code affiché (un exercice peut avoir un code par question)
  for (const [code, [sim, cle]] of Object.entries(CODES)) index[`${sim}:${cle}`] = code
  const dansPerimetre = (code, type) => {
    if (TYPES.length && !TYPES.includes(type)) return false
    if (CODES_SEL.size && !CODES_SEL.has(code)) return false
    if (NIV && (meta[code] || {}).niveau !== NIV) return false
    return true
  }
  const noter = (code, type, defaut, grave = false) => defauts.push({ code, type, niveau: (meta[code] || {}).niveau || '?', defaut, grave })
  const compter = (code, type) => { const k = `${type} ${(meta[code] || {}).niveau || '?'}`; effectifs[k] = (effectifs[k] || 0) + 1 }

  // ── VAL ──
  for (const fam of V.FAMILLES) for (const it of fam.liste) {
    const code = index[`77:${fam.id}.${it.id}`]; if (!code || !dansPerimetre(code, 'VAL')) continue
    compter(code, 'VAL')
    const niv = (meta[code] || {}).niveau || '?'
    if (fam.id === 'plausible') {
      verdicts[niv] = verdicts[niv] || { pas: 0, plausible: 0 }; it.plausible ? verdicts[niv].plausible++ : verdicts[niv].pas++
      const enonce = txt(it.enonce), nEnonce = norm(enonce)
      optionsOk(it.options, it.id).forEach(m => noter(code, 'VAL', `options : ${m}`, true))
      if (it.estimation) optionsOk(it.estimation.options, it.id).forEach(m => noter(code, 'VAL', `estimation : ${m}`, true))
      if (!it.plausible && !/erreur/i.test(it.q2 || '')) noter(code, 'VAL', 'pas plausible sans étape « Quelle erreur ? »')
      if (!/\d/.test(enonce)) noter(code, 'VAL', 'affirmation sans résultat chiffré à valider')
      const reps = it.reperes || []
      if (reps.some(([a, b]) => REGLE_REPERE.test(`${a} ${b}`))) noter(code, 'VAL', 'repère qui donne la règle ou la relation')
      if (reps.some(([a, b]) => { const v = norm(txt(b)); return v.length >= 5 && nEnonce.includes(v) })) noter(code, 'VAL', 'repère qui recopie l’énoncé')
      if (reps.some(([a]) => /résultat annoncé/i.test(a))) noter(code, 'VAL', 'repère « résultat annoncé » (recopie)')
      if (plusLongue(it.options)) noter(code, 'VAL', 'bonne réponse la plus longue')
      if (FORMULE_TEXTE.test(`${enonce} ${txt(it.ver)} ${(it.options || []).map(o => txt(o[0]) + txt(o[2])).join(' ')}`)) noter(code, 'VAL', 'formule écrite en texte (/, ÷, racine…)', /÷/.test(`${enonce} ${txt(it.ver)} ${(it.options || []).map(o => txt(o[0]) + txt(o[2])).join(' ')}`))
      if (enonce.length > 350) noter(code, 'VAL', 'énoncé de plus de 350 caractères')
    } else {
      if (plusLongue(it.options)) noter(code, 'VAL', 'bonne réponse la plus longue')
    }
  }

  // ── ANA ──
  for (const fam of A.FAMILLES) for (const it of fam.liste) {
    const code = index[`37:${fam.id}.${it.id}`]; if (!code || !dansPerimetre(code, 'ANA')) continue
    compter(code, 'ANA')
    const enonce = txt(it.enonce), q = txt(it.q || '')
    if (fam.id === 'prevoir') {
      optionsOk(it.options, it.id).forEach(m => noter(code, 'ANA', `options : ${m}`, true))
      if (!MOTS_VARIATION.test(`${enonce} ${q}`)) noter(code, 'ANA', '« prévoir » sans variation annoncée (question de cours ?)')
      if (COURS.test(q)) noter(code, 'ANA', 'formulation de question de cours')
      if (plusLongue(it.options)) noter(code, 'ANA', 'bonne réponse la plus longue')
      if (FORMULE_TEXTE.test(`${enonce} ${q} ${(it.options || []).map(o => txt(o[0]) + txt(o[2])).join(' ')}`)) noter(code, 'ANA', 'formule écrite en texte (/, ÷, racine…)', /÷/.test(`${enonce} ${q} ${(it.options || []).map(o => txt(o[0]) + txt(o[2])).join(' ')}`))
      if (enonce.length > 350) noter(code, 'ANA', 'énoncé de plus de 350 caractères')
    }
    if (fam.id === 'relation') { optionsOk(it.options, it.id).forEach(m => noter(code, 'ANA', `options : ${m}`, true)); if (plusLongue(it.options)) noter(code, 'ANA', 'bonne réponse la plus longue') }
  }

  // ── S'APP « données » (5 tirages par énoncé) ──
  for (const e of D.ENONCES) for (let q = 0; q < e.noms.length; q++) {
    const code = index[`34:${e.id}.${q}`]; if (!code || !dansPerimetre(code, 'SAPP')) continue
    compter(code, 'SAPP')
    const vus = new Set()
    for (let k = 0; k < 5; k++) {
      const { b } = D.nouvelEnonce(e.id, q)
      const dansTexte = b.texte.filter(x => typeof x !== 'string').map(x => x.t)
      const inutiles = [...new Set(dansTexte)].filter(t => !b.utiles.includes(t))
      const raisons = Object.keys(b.raisons || {})
      const note = (m, g) => { if (!vus.has(m)) { vus.add(m); noter(code, 'SAPP', m, g) } }
      if (inutiles.length < 2) note('moins de 2 données inutiles dans le texte')
      if (inutiles.some(t => !(b.raisons || {})[t])) note('donnée inutile sans raison', true)
      if (raisons.some(t => !dansTexte.includes(t))) note('raison pour une donnée absente du texte (orpheline)')
      if ((b.derivees || []).some(d => d && typeof d === 'object')) note('calcul intermédiaire à saisir (relève de RÉALISER)')
      if (!Number.isFinite(b.solution.val)) note('solution non numérique', true)
      const texte = b.texte.map(x => (typeof x === 'string' ? x : b.tokens[x.t].aff)).join('')
      if (texte.length > 350) note('énoncé de plus de 350 caractères')
      if (FORMULE_TEXTE.test(texte)) note('formule écrite en texte (/, ÷, racine…)', /÷/.test(texte))
      if (/\(aller-retour\)|\(double\)|\(en kg\)/i.test(JSON.stringify(b.tokens))) note('nom de donnée qui désamorce le piège')
    }
  }

  // ── S'APP « situations » : une seule bonne option par étape ──
  for (const def of S.SITUATIONS) {
    const code = index[`34:${def.id}`]; if (!code || !dansPerimetre(code, 'SAPP')) continue
    compter(code, 'SAPP')
    for (let k = 0; k < 5; k++) {
      const c = def.construire()
      for (const e of c.etapes) if (e.type !== 'saisie' && e.o) optionsOk(e.o, def.id).forEach(m => noter(code, 'SAPP', `étape ${e.id} : ${m}`, true))
    }
  }

  // ── REA ──
  for (const fam of R.FAMILLES) {
    const code = index[`36:${fam.id}`]; if (!code || !dansPerimetre(code, 'REA')) continue
    compter(code, 'REA')
    const vus = new Set(), note = (m, g) => { if (!vus.has(m)) { vus.add(m); noter(code, 'REA', m, g) } }
    for (let k = 0; k < 5; k++) {
      const g = fam.gen(), intro = txt(g.intro)
      if (/^\s*[A-ZÉÈÀ][^.:]{3,80} : /.test(intro)) note('introduction en liste de notions (pas de situation)')
      if (!g.figure) note('aucun schéma')
      if (FORMULE_TEXTE.test(intro)) note('formule écrite en texte (/, ÷, racine…)', /÷/.test(intro))
      for (const q of g.questions || []) {
        if (q.type === 'qcm' && q.options && q.bonne == null) note('QCM sans bonne réponse', true)
        if (q.type === 'num' && !Number.isFinite(q.vrai)) note('question numérique sans valeur attendue', true)
        if (/écrivez le nombre qui multiplie/i.test(txt(q.q))) note('saisie qui teste l’interface (nombre qui multiplie 10ⁿ)')
      }
    }
  }
} finally { await vite.close() }

// ── Rapport ──
const filtre = d => true
const par = {}
for (const d of defauts) { const k = `${d.type} | ${d.defaut}`; (par[k] = par[k] || new Set()).add(d.code) }
const total = {}
for (const [k, n] of Object.entries(effectifs)) { const t = k.split(' ')[0]; total[t] = (total[t] || 0) + n }
console.log('Exercices examinés :', Object.entries(total).map(([t, n]) => `${t} ${n}`).join(', ') || 'aucun')
console.log('\nDéfauts (nombre d’exercices concernés, du plus fréquent au moins fréquent) :')
for (const [k, s] of Object.entries(par).sort((a, b) => b[1].size - a[1].size)) {
  const t = k.split(' | ')[0]
  console.log(`  ${String(s.size).padStart(5)}  ${k}  (sur ${total[t]})`)
}
const niveaux = Object.keys(verdicts)
if (niveaux.length) {
  console.log('\nVAL « Ça paraît plausible ? » : part de réponses « plausible » par niveau (cible 35 à 45 %) :')
  for (const n of niveaux) { const v = verdicts[n], t = v.pas + v.plausible; console.log(`  ${n.padEnd(5)} ${String(Math.round(100 * v.plausible / t)).padStart(3)} %  (${v.plausible} sur ${t})`) }
}
const graves = defauts.filter(d => d.grave)
console.log(`\nDéfauts graves (contradictions certaines) : ${new Set(graves.map(d => d.code)).size} exercice(s)`)
for (const d of graves.slice(0, 40)) console.log(`  ${d.code}  ${d.defaut}`)
if (LISTE) {
  console.log('\nListe des exercices en défaut :')
  const parCode = {}
  for (const d of defauts) (parCode[d.code] = parCode[d.code] || []).push(d.defaut)
  for (const [c, l] of Object.entries(parCode)) console.log(`  ${c} : ${l.join(' ; ')}`)
}
if (STRICT && graves.length) process.exit(1)
