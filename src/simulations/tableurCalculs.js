// ====================================================
//  TABLEUR — moteur de calcul (sans React), testé par tableurCalculs.test.mjs
//  Une feuille = un objet { "A1": "12,5", "B1": "=A1*2", "C1": "=SOMME(A1:B1)", … } (texte tel que saisi ; « = » au début : formule).
//  Hypothèses de travail (explicites) :
//   • séparateur d'arguments « ; » (la virgule est la virgule décimale : 2,5) ; on accepte aussi « . » comme point décimal ;
//   • priorités des mathématiques : −2^2 = −4 (Excel donne +4) ; ^ se calcule de droite à gauche ; % après un nombre : 5% = 0,05 ;
//   • une cellule vide compte pour 0 dans une opération (=A1+1), mais est IGNORÉE par les fonctions (SOMME, MOYENNE…) ; le texte aussi ;
//   • une erreur dans une cellule se propage aux formules qui l'utilisent (#DIV/0!, #NUM!, #VALEUR!, #NOM?, #REF!, #CYCLE!, #ERREUR!) ;
//   • les angles sont en radians (SIN, COS, TAN…) ; LOG est le logarithme décimal, LN le logarithme népérien ;
//   • ECARTYPE est l'écart-type EXPÉRIMENTAL (diviseur n−1), ECARTYPEP celui d'une population entière (diviseur n) ;
//   • PENTE, ORDONNEE, COEFDETERM : régression linéaire par moindres carrés ordinaires (y en fonction de x), SANS pondération ;
//   • plusieurs onglets : =Feuille2!B3, =SOMME('Mes données'!A1:A9) (voir « Onglets » plus bas) ;
//   • les noms anglais d'Excel (SUM, AVERAGE, STDEV, SLOPE…) sont acceptés ; les accents et la casse sont sans importance.
// ====================================================
import { lireNombre } from './grapheurModele.js';

export const LIGNES_MAX = 200, COLONNES_MAX = 26;

// ── Adresses ────────────────────────────────────────────────────────────────────────────────────
export const nomColonne = c => { let s = '', n = c + 1; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
export const indiceColonne = t => { let n = 0; for (const ch of t.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
export const adresse = (c, l) => nomColonne(c) + (l + 1);   // indices à partir de 0 : (0,0) → « A1 »
const RE_ADR = /^(\$?)([A-Za-z]{1,2})(\$?)(\d{1,3})$/;
export function analyserAdresse(t) {
  const m = RE_ADR.exec(t); if (!m) return null;
  const l = Number(m[4]) - 1; if (l < 0) return null;
  return { c: indiceColonne(m[2]), l, ac: m[1] === '$', al: m[3] === '$' };
}

// ── Erreurs ─────────────────────────────────────────────────────────────────────────────────────
const MESSAGES = {
  '#DIV/0!': 'Division par zéro.', '#NUM!': 'Résultat impossible (racine ou logarithme d’un nombre non admis, résultat trop grand…).',
  '#VALEUR!': 'Une cellule contient du texte, ou l’argument n’a pas le bon type.', '#NOM?': 'Fonction ou nom inconnu.',
  '#REF!': 'Référence à une cellule qui n’existe plus.', '#CYCLE!': 'Cette cellule dépend d’elle-même (référence circulaire).', '#ERREUR!': 'Formule mal écrite.',
};
class ErreurT extends Error { constructor(code, detail) { super(code); this.code = code; this.detail = detail || MESSAGES[code] || code; } }
const err = (code, detail) => { throw new ErreurT(code, detail); };

// ── Lexique ─────────────────────────────────────────────────────────────────────────────────────
const sansAccent = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
function lexer(t) {
  const L = []; let i = 0;
  while (i < t.length) {
    const c = t[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c) || ((c === ',' || c === '.') && /[0-9]/.test(t[i + 1] || ''))) {
      const m = /^(\d+([.,]\d+)?|[.,]\d+)([eE][+-]?\d+)?/.exec(t.slice(i));
      L.push({ k: 'n', v: Number(m[0].replace(',', '.')) }); i += m[0].length; continue;
    }
    if (t.startsWith('#REF!', i)) { L.push({ k: 'ref!' }); i += 5; continue; }
    if (c === "'") {   // nom d'onglet entre apostrophes : 'Mes mesures'!A1 (une apostrophe du nom est doublée)
      let j = i + 1, nom = '';
      for (;;) { if (j >= t.length) err('#ERREUR!', 'Nom d’onglet : apostrophe de fin manquante.'); if (t[j] === "'") { if (t[j + 1] === "'") { nom += "'"; j += 2; continue; } break; } nom += t[j++]; }
      if (t[j + 1] !== '!') err('#ERREUR!', 'Nom d’onglet : « ! » attendu après l’apostrophe.');
      L.push({ k: 'feuille', v: nom }); i = j + 2; continue;
    }
    if (/[A-Za-zÀ-ÿ_$]/.test(c)) {
      let j = i + 1; while (j < t.length && /[A-Za-zÀ-ÿ_0-9$]/.test(t[j])) j++;
      while (t[j] === '.' && /[A-Za-zÀ-ÿ]/.test(t[j + 1] || '')) { j++; while (j < t.length && /[A-Za-zÀ-ÿ_0-9]/.test(t[j])) j++; }   // ECARTYPE.P
      if (t[j] === '!' && t.slice(j, j + 5) !== '!REF!') { L.push({ k: 'feuille', v: t.slice(i, j) }); i = j + 1; continue; }   // Feuille2!A1
      L.push({ k: 'id', v: t.slice(i, j) }); i = j; continue;
    }
    if ('+-*/^()%:'.includes(c)) { L.push({ k: 'op', v: c }); i++; continue; }
    if (c === ';' || c === ',') { L.push({ k: 'sep' }); i++; continue; }
    if (c === '×' || c === '·') { L.push({ k: 'op', v: '*' }); i++; continue; }
    if (c === '÷') { L.push({ k: 'op', v: '/' }); i++; continue; }
    if (c === '−' || c === '–') { L.push({ k: 'op', v: '-' }); i++; continue; }
    err('#ERREUR!', `Caractère « ${c} » non compris.`);
  }
  return L;
}

// ── Fonctions ───────────────────────────────────────────────────────────────────────────────────
// Un argument est un nombre, un texte ou une plage { plage: {c1,l1,c2,l2} } ; « ctx.cellules(plage) » donne les valeurs de la plage.
const fin = x => { if (!Number.isFinite(x)) err('#NUM!'); return x; };
const un = (a, f) => fin(f(num(a[0])));
const num = v => { if (typeof v === 'number') return v; if (v && v.plage) err('#VALEUR!', 'Une plage de cellules est donnée là où un seul nombre est attendu.'); if (v === null || v === undefined || v === '') return 0; const n = lireNombre(v); if (Number.isNaN(n)) err('#VALEUR!'); return n; };
function nombresDe(args, ctx) {
  const out = [];
  for (const a of args) {
    if (a && a.plage) { for (const v of ctx.cellules(a.plage)) if (typeof v === 'number') out.push(v); }
    else if (typeof a === 'number') out.push(a);
    else if (typeof a === 'string' && a !== '') { const n = lireNombre(a); if (Number.isNaN(n)) err('#VALEUR!'); out.push(n); }
  }
  return out;
}
const somme = xs => xs.reduce((s, x) => s + x, 0);
const moyenne = xs => { if (!xs.length) err('#DIV/0!'); return somme(xs) / xs.length; };
const variance = (xs, ddl) => { if (xs.length < 1 + (ddl ? 1 : 0)) err('#DIV/0!'); const m = moyenne(xs); return somme(xs.map(x => (x - m) ** 2)) / (xs.length - ddl); };
function paires(a, ctx) {
  if (a.length !== 2 || !a[0].plage || !a[1].plage) err('#VALEUR!', 'Deux plages de cellules sont attendues : (y ; x).');
  const ys = ctx.cellules(a[0].plage), xs = ctx.cellules(a[1].plage);
  if (ys.length !== xs.length) err('#VALEUR!', 'Les deux plages n’ont pas la même taille.');
  const X = [], Y = [];
  for (let i = 0; i < xs.length; i++) if (typeof xs[i] === 'number' && typeof ys[i] === 'number') { X.push(xs[i]); Y.push(ys[i]); }
  if (X.length < 2) err('#DIV/0!', 'Il faut au moins deux points.');
  return [X, Y];
}
function regression(a, ctx) {
  const [X, Y] = paires(a, ctx), mx = moyenne(X), my = moyenne(Y);
  const sxx = somme(X.map(x => (x - mx) ** 2)), syy = somme(Y.map(y => (y - my) ** 2)), sxy = somme(X.map((x, i) => (x - mx) * (Y[i] - my)));
  if (sxx === 0) err('#DIV/0!', 'Toutes les valeurs de x sont identiques.');
  return { pente: sxy / sxx, origine: my - (sxy / sxx) * mx, r2: syy === 0 ? 1 : (sxy * sxy) / (sxx * syy) };
}
const arrondir = (x, n) => { const f = 10 ** n; return Math.sign(x) * Math.round(Math.abs(x) * f * (1 + Number.EPSILON)) / f; };
const FONCTIONS = {
  SOMME: (a, c) => somme(nombresDe(a, c)), MOYENNE: (a, c) => moyenne(nombresDe(a, c)),
  MEDIANE: (a, c) => { const x = nombresDe(a, c).sort((p, q) => p - q); if (!x.length) err('#NUM!'); const m = x.length >> 1; return x.length % 2 ? x[m] : (x[m - 1] + x[m]) / 2; },
  MIN: (a, c) => { const x = nombresDe(a, c); return x.length ? Math.min(...x) : 0; }, MAX: (a, c) => { const x = nombresDe(a, c); return x.length ? Math.max(...x) : 0; },
  NB: (a, c) => { let n = 0; for (const v of a) { if (v && v.plage) n += c.cellules(v.plage).filter(x => typeof x === 'number').length; else if (typeof v === 'number') n++; } return n; },
  ECARTYPE: (a, c) => Math.sqrt(variance(nombresDe(a, c), 1)), ECARTYPEP: (a, c) => Math.sqrt(variance(nombresDe(a, c), 0)),
  VARIANCE: (a, c) => variance(nombresDe(a, c), 1), VARIANCEP: (a, c) => variance(nombresDe(a, c), 0),
  SOMMEPROD: (a, c) => { if (a.length !== 2 || !a[0].plage || !a[1].plage) err('#VALEUR!', 'Deux plages de même taille sont attendues.'); const p = c.cellules(a[0].plage), q = c.cellules(a[1].plage); if (p.length !== q.length) err('#VALEUR!', 'Les deux plages n’ont pas la même taille.'); let s = 0; for (let i = 0; i < p.length; i++) if (typeof p[i] === 'number' && typeof q[i] === 'number') s += p[i] * q[i]; return s; },
  PENTE: (a, c) => regression(a, c).pente, ORDONNEE: (a, c) => regression(a, c).origine, COEFDETERM: (a, c) => regression(a, c).r2,
  RACINE: a => { const x = num(a[0]); if (x < 0) err('#NUM!'); return Math.sqrt(x); },
  ABS: a => Math.abs(num(a[0])), LN: a => { const x = num(a[0]); if (x <= 0) err('#NUM!'); return Math.log(x); },
  LOG: a => { const x = num(a[0]); if (x <= 0) err('#NUM!'); if (a.length > 1) { const b = num(a[1]); if (b <= 0 || b === 1) err('#NUM!'); return Math.log(x) / Math.log(b); } return Math.log10(x); },
  LOG10: a => { const x = num(a[0]); if (x <= 0) err('#NUM!'); return Math.log10(x); }, EXP: a => un(a, Math.exp),
  PUISSANCE: a => fin(num(a[0]) ** num(a[1])), PI: () => Math.PI,
  SIN: a => un(a, Math.sin), COS: a => un(a, Math.cos), TAN: a => un(a, Math.tan), ASIN: a => un(a, Math.asin), ACOS: a => un(a, Math.acos), ATAN: a => un(a, Math.atan),
  RADIANS: a => num(a[0]) * Math.PI / 180, DEGRES: a => num(a[0]) * 180 / Math.PI,
  ARRONDI: a => arrondir(num(a[0]), a.length > 1 ? Math.trunc(num(a[1])) : 0), ENT: a => Math.floor(num(a[0])),
};
const ALIAS = { SUM: 'SOMME', AVERAGE: 'MOYENNE', MEDIAN: 'MEDIANE', COUNT: 'NB', STDEV: 'ECARTYPE', 'STDEV.S': 'ECARTYPE', 'ECARTYPE.S': 'ECARTYPE', STDEVP: 'ECARTYPEP', 'STDEV.P': 'ECARTYPEP', 'ECARTYPE.P': 'ECARTYPEP',
  VAR: 'VARIANCE', 'VAR.S': 'VARIANCE', 'VAR.P': 'VARIANCEP', SUMPRODUCT: 'SOMMEPROD', SLOPE: 'PENTE', INTERCEPT: 'ORDONNEE', ORIGINE: 'ORDONNEE', RSQ: 'COEFDETERM', SQRT: 'RACINE', POWER: 'PUISSANCE',
  ROUND: 'ARRONDI', INT: 'ENT', DEGREES: 'DEGRES', ASIN_: 'ASIN' };
export const NOMS_FONCTIONS = Object.keys(FONCTIONS);
const nomFonction = t => { const n = sansAccent(t); return FONCTIONS[n] ? n : ALIAS[n]; };

// ── Analyse d'une formule → fonction (ctx) → valeur ────────────────────────────────────────────
const cache = new Map();
function compiler(texte) {
  if (cache.has(texte)) return cache.get(texte);
  const T = lexer(texte.replace(/^=/, '')); let p = 0;
  const pic = () => T[p], pris = () => T[p++];
  const estOp = v => T[p] && T[p].k === 'op' && T[p].v === v;
  const attendre = v => { if (!estOp(v)) err('#ERREUR!', `« ${v} » attendu.`); p++; };
  function expr() { let g = terme(); while (estOp('+') || estOp('-')) { const o = pris().v, d = terme(), a = g; g = o === '+' ? c => num(a(c)) + num(d(c)) : c => num(a(c)) - num(d(c)); } return g; }
  function terme() {
    let g = unaire();
    while (estOp('*') || estOp('/')) {
      const o = pris().v, d = unaire(), a = g;
      g = o === '*' ? c => fin(num(a(c)) * num(d(c))) : c => { const q = num(d(c)); if (q === 0) err('#DIV/0!'); return fin(num(a(c)) / q); };
    }
    return g;
  }
  function unaire() {
    if (estOp('-')) { p++; const x = unaire(); return c => -num(x(c)); }
    if (estOp('+')) { p++; return unaire(); }
    return puissance();
  }
  function puissance() {
    const b = suffixe();
    if (estOp('^')) { p++; const e = unaire(); return c => { const base = num(b(c)), ex = num(e(c)); if (base === 0 && ex < 0) err('#DIV/0!'); return fin(base ** ex); }; }
    return b;
  }
  function suffixe() { let g = primaire(); while (estOp('%')) { p++; const a = g; g = c => num(a(c)) / 100; } return g; }
  function ref(m) { return { c: m.c, l: m.l }; }
  function primaire() {
    const t = pris();
    if (!t) err('#ERREUR!', 'Formule incomplète.');
    if (t.k === 'n') return () => t.v;
    if (t.k === 'ref!') err('#REF!');
    if (t.k === 'op' && t.v === '(') { const e = expr(); attendre(')'); return e; }
    if (t.k === 'feuille') {
      const nomF = t.v, t1 = pris(), a = t1 && t1.k === 'id' && analyserAdresse(t1.v);
      if (!a) err('#REF!', `Après « ${nomF}! », une cellule ou une plage est attendue (exemple : ${nomF}!B2).`);
      if (estOp(':')) {
        p++; const t2 = pris(), b = t2 && t2.k === 'id' && analyserAdresse(t2.v); if (!b) err('#ERREUR!', 'Fin de plage attendue après « : ».');
        const plage = { c1: Math.min(a.c, b.c), l1: Math.min(a.l, b.l), c2: Math.max(a.c, b.c), l2: Math.max(a.l, b.l), feuille: nomF };
        return () => ({ plage });
      }
      return c => c.lireDans(nomF, a.c, a.l);
    }
    if (t.k === 'id') {
      if (pic() && pic().k === 'op' && pic().v === '(') {
        const nom = nomFonction(t.v); if (!nom) err('#NOM?', `Fonction « ${t.v} » inconnue.`);
        p++; const args = [];
        if (!estOp(')')) { for (;;) { args.push(argument()); if (pic() && pic().k === 'sep') { p++; continue; } break; } }
        attendre(')');
        const f = FONCTIONS[nom];
        return c => f(args.map(a => a(c)), c);
      }
      const a = analyserAdresse(t.v);
      if (a) {
        if (estOp(':')) {
          p++; const t2 = pris(), b = t2 && t2.k === 'id' && analyserAdresse(t2.v); if (!b) err('#ERREUR!', 'Fin de plage attendue après « : ».');
          const plage = { c1: Math.min(a.c, b.c), l1: Math.min(a.l, b.l), c2: Math.max(a.c, b.c), l2: Math.max(a.l, b.l) };
          return () => ({ plage });
        }
        const r = ref(a); return c => c.lire(r.c, r.l);
      }
      if (sansAccent(t.v) === 'PI') return () => Math.PI;
      err('#NOM?', `« ${t.v} » n’est ni une cellule ni une fonction.`);
    }
    err('#ERREUR!', `Symbole « ${t.v ?? ''} » inattendu.`);
  }
  function argument() { return expr(); }
  const racine = expr();
  if (p < T.length) err('#ERREUR!', 'Fin de formule inattendue.');
  if (cache.size > 2000) cache.clear();
  cache.set(texte, racine);
  return racine;
}

// ── Onglets ──────────────────────────────────────────────────────────────────
// Un classeur = plusieurs feuilles. Une formule peut citer une cellule ou une plage d'un autre onglet : =Mesures!B2, =SOMME('Mes données'!A1:A9).
// Le nom d'onglet est comparé sans tenir compte des majuscules ni des accents.
export const cleFeuille = nom => sansAccent(String(nom).trim());
export const NOM_ONGLET_MAX = 31;
export const refFeuille = nom => (/^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ_0-9]*$/.test(nom) && !analyserAdresse(nom) ? nom : `'${String(nom).replace(/'/g, "''")}'`);
// Nom d'onglet acceptable ? Renvoie un message d'erreur, ou '' si tout va bien. autres : noms des autres onglets.
export function problemeNomOnglet(nom, autres = []) {
  const t = String(nom).trim();
  if (!t) return 'Le nom de l’onglet ne peut pas être vide.';
  if (t.length > NOM_ONGLET_MAX) return `Le nom de l’onglet est limité à ${NOM_ONGLET_MAX} caractères.`;
  if (/[[\]:*?/\\!]/.test(t)) return 'Le nom de l’onglet ne peut pas contenir  [ ] : * ? / \\ !';
  if (autres.some(x => cleFeuille(x) === cleFeuille(t))) return 'Un autre onglet porte déjà ce nom.';
  return '';
}
// Renommage d'un onglet : les formules des autres onglets qui le citent sont mises à jour
export function renommerRefs(formule, ancien, nouveau) {
  if (typeof formule !== 'string' || formule[0] !== '=') return formule;
  return formule.replace(/'((?:[^']|'')*)'!|(?<![A-Za-zÀ-ÿ0-9_.$])([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ_0-9.]*)!(?!REF)/g, (m, q, nu) => {
    const nom = q !== undefined ? q.replace(/''/g, "'") : nu;
    return cleFeuille(nom) === cleFeuille(ancien) ? refFeuille(nouveau) + '!' : m;
  });
}

// ── Calcul de toute la feuille ────────────────────────────────────────────────────────────────�
// cells : { adresse: texte saisi }. Retourne { adresse: { v, e, d } } pour chaque cellule non vide :
//   v = nombre | texte (valeur calculée), e = code d'erreur éventuel, d = explication de l'erreur.
// classeur (facultatif) : { cleFeuille(nom): cells } de TOUS les onglets (celui qu'on calcule compris) ; courant : cleFeuille(nom) de l'onglet calculé.
export function calculer(cells, classeur = null, courant = '') {
  const memo = new Map(), pile = new Set(), sortie = {}, ctxs = {};
  const sourceDe = cle => (cle === courant ? cells : classeur && classeur[cle]);
  const resoudre = nom => { const k = cleFeuille(nom); if (k === courant || (classeur && Object.prototype.hasOwnProperty.call(classeur, k))) return k; err('#REF!', `Onglet « ${nom} » introuvable.`); };
  const evaluerCellule = (cle, c, l) => {
    const adr = adresse(c, l), id = cle + '|' + adr;
    if (memo.has(id)) { const m = memo.get(id); if (m.e) throw new ErreurT(m.e, m.d); return m.v; }
    const brut = (sourceDe(cle) || {})[adr];
    if (brut === undefined || brut === null || brut === '') return null;
    const texte = String(brut);
    if (texte[0] !== '=') { const n = lireNombre(texte); const v = Number.isNaN(n) ? texte : n; memo.set(id, { v }); return v; }
    if (pile.has(id)) throw new ErreurT('#CYCLE!');
    pile.add(id);
    try {
      const f = compiler(texte);
      let v = f(ctxDe(cle));
      if (v && v.plage) err('#VALEUR!', 'Une plage de cellules ne peut pas être affichée seule : utilisez une fonction (SOMME, MOYENNE…).');
      if (typeof v === 'number' && !Number.isFinite(v)) err('#NUM!');
      memo.set(id, { v });
      return v;
    } catch (e) {
      if (!(e instanceof ErreurT)) throw e;
      memo.set(id, { v: null, e: e.code, d: e.detail });
      throw e;
    } finally { pile.delete(id); }
  };
  const ctxDe = cle => ctxs[cle] || (ctxs[cle] = {
    lire: (c, l) => evaluerCellule(cle, c, l),
    lireDans: (nom, c, l) => evaluerCellule(resoudre(nom), c, l),
    cellules: ({ c1, l1, c2, l2, feuille }) => { const k = feuille ? resoudre(feuille) : cle, out = []; for (let l = l1; l <= l2; l++) for (let c = c1; c <= c2; c++) out.push(evaluerCellule(k, c, l)); return out; },
  });
  for (const adr of Object.keys(cells)) {
    const a = analyserAdresse(adr); if (!a) continue;
    try { const v = evaluerCellule(courant, a.c, a.l); if (v !== null) sortie[adr] = { v }; }
    catch (e) { if (!(e instanceof ErreurT)) throw e; sortie[adr] = { v: null, e: e.code, d: e.detail }; }
  }
  return sortie;
}
// Tous les onglets d'un coup : { cleFeuille: résultats } (pour l'impression, l'export…). onglets : [{ nom, c }]
export function calculerClasseur(onglets) {
  const classeur = {}; onglets.forEach(o => { classeur[cleFeuille(o.nom)] = o.c || {}; });
  const sortie = {}; onglets.forEach(o => { const k = cleFeuille(o.nom); sortie[k] = calculer(o.c || {}, classeur, k); });
  return sortie;
}

// ── Recopie : décale les références relatives d'une formule (dc colonnes, dl lignes) ───────────
export function translaterFormule(f, dc, dl) {
  if (typeof f !== 'string' || f[0] !== '=') return f;
  return f.replace(/(?<![A-Za-zÀ-ÿ0-9_.$])(\$?)([A-Za-z]{1,2})(\$?)(\d{1,3})(?![A-Za-zÀ-ÿ0-9_(!])/g, (m, ac, col, al, lig) => {
    const c = ac ? indiceColonne(col) : indiceColonne(col) + dc, l = al ? Number(lig) - 1 : Number(lig) - 1 + dl;
    if (c < 0 || l < 0 || c >= COLONNES_MAX) return '#REF!';
    return `${ac}${nomColonne(c)}${al}${l + 1}`;
  });
}

// ── Affichage ──────────────────────────────────────────────────────────────────────────────────
// Nombre → texte français. cs = nombre de chiffres significatifs (0 ou « auto » : 6, sans zéros inutiles).
export function formaterNombre(x, cs = 0) {
  if (!Number.isFinite(x)) return '';
  if (x === 0) return '0';
  const n = cs > 0 ? cs : 6, a = Math.abs(x);
  let t;
  if (a >= 1e9 || a < 1e-4 || (cs > 0 && a >= 10 ** n)) {
    const [m, e] = x.toExponential(n - 1).split('e');
    t = (cs > 0 ? m : m.replace(/\.?0+$/, '')) + '×10^' + Number(e);
  } else if (cs > 0) t = x.toFixed(Math.min(20, Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(Number(x.toPrecision(n))))))));   // 3 chiffres significatifs : 2,50 ; 0,0123 ; 123
  else t = Number(x.toPrecision(n)).toString();
  return t.replace('.', ',').replace(/-/g, '−');
}
// Texte affiché pour une cellule calculée
export const affichage = (r, cs = 0) => (!r ? '' : r.e ? r.e : typeof r.v === 'number' ? formaterNombre(r.v, cs) : String(r.v ?? ''));

// ── Plages sous forme de tableau de textes (copie vers le presse-papiers, grapheur) ────────────
export const bornesPlage = (a, b) => ({ c1: Math.min(a.c, b.c), l1: Math.min(a.l, b.l), c2: Math.max(a.c, b.c), l2: Math.max(a.l, b.l) });
export function enTexte(cells, { c1, l1, c2, l2 }) {
  const L = [];
  for (let l = l1; l <= l2; l++) { const r = []; for (let c = c1; c <= c2; c++) r.push(cells[adresse(c, l)] ?? ''); L.push(r.join('\t')); }
  return L.join('\n');
}
// Texte collé (tableur, CSV avec tabulations ou « ; ») → tableau de lignes de cellules. Les formules d'une copie interne sont décalées par l'appelant.
export function decouperColle(t) {
  const lignes = String(t).replace(/\r/g, '').replace(/\n+$/, '').split('\n');
  const sep = lignes.some(x => x.includes('\t')) ? '\t' : lignes.some(x => x.includes(';')) ? ';' : null;
  return lignes.map(x => (sep ? x.split(sep) : [x]).map(s => s.trim()));
}
