// ════════════════════════════════════════════════════════════════════════════
//  ÉQUATIONS DU TRAITEMENT DE TEXTE (page 325) : fractions avec une vraie barre, exposants, indices, racines, imbriqués.
//  Une équation est une liste PLATE de jetons, comme dans la calculatrice (editeurMaths.js, même moteur de saisie) :
//    un caractère = un jeton ; structures FO … FS … FC (fraction), PO … PC (exposant), IO … IC (indice), RO … RC (racine carrée).
//  Dans le paragraphe, elle est rangée sous la forme <span class="tx-eq" data-eq="CODE"></span> (vide) : CODE = jetons codés (encoderEq).
//  Sécurité : le code est entièrement contrôlé à chaque lecture (decoderEq : caractères permis, structures bien formées, longueur) ;
//  le dessin de l'équation est TOUJOURS refait à partir du code (jamais repris d'un document ou d'un collage).
//  Tout ce qui est ici est sans DOM et testé par texteEquation.test.mjs.
// ════════════════════════════════════════════════════════════════════════════
import { OUVRANTS, FERMANTS, OUVERTS, fraction, puissance, indice, insererTexte } from '../editeurMaths.js';

export const EQ_MAX = 300;            // jetons au plus dans une équation
const CODE = { FO: '', FS: '', FC: '', PO: '', PC: '', RO: '', RC: '', IO: '', IC: '' };
const DECODE = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k]));
const estStruct = x => x.length === 2 && (x in CODE);
// caractère permis dans une équation : un seul caractère, ni caractère de contrôle, ni zone privée (réservée aux structures), ni espace de largeur nulle
export function caracterePermis(ch) {
  if (typeof ch !== 'string' || [...ch].length !== 1) return false;
  const k = ch.codePointAt(0);
  return !(k < 32 || (k >= 0x7f && k <= 0x9f) || (k >= 0xe000 && k <= 0xf8ff) || k === 0x200b || k === 0xfeff || k === 0x2028 || k === 0x2029);
}

// ── Code rangé dans le document (data-eq) : seulement des caractères sûrs dans un attribut (encodeURIComponent) ──
export const encoderEq = t => encodeURIComponent(t.map(x => CODE[x] || x).join(''));
const RE_CODE = /^[A-Za-z0-9%._~!*'()-]{1,6000}$/;
export function jetonsValides(t) {
  if (!Array.isArray(t) || !t.length || t.length > EQ_MAX) return false;
  const pile = [];   // ouvrants en cours ; pour une fraction : 'FO' puis 'FS' une fois la barre passée
  for (const x of t) {
    if (typeof x !== 'string') return false;
    if (OUVERTS.includes(x)) { pile.push(x); continue; }
    if (x === 'FS') { if (pile[pile.length - 1] !== 'FO') return false; pile[pile.length - 1] = 'FS'; continue; }
    if (FERMANTS.includes(x)) {
      const o = pile.pop();
      if (x === 'FC' ? o !== 'FS' : OUVRANTS[o] !== x) return false;
      continue;
    }
    if (!caracterePermis(x)) return false;
  }
  return pile.length === 0;
}
export function decoderEq(code) {
  if (typeof code !== 'string' || !RE_CODE.test(code)) return null;
  let s; try { s = decodeURIComponent(code); } catch { return null; }
  const t = [...s].map(c => DECODE[c] || c);
  return jetonsValides(t) ? t : null;
}

// ── Arbre de l'équation (positions gardées : le curseur de l'éditeur est un indice entre deux jetons) ──
// suite = { deb, fin, el: [nœud…] } ; nœud = { k: 'c', v, i } | { k: 'FO', i, n: suite, d: suite } | { k: 'PO' | 'IO' | 'RO', i, a: suite }
export function arbre(t) {
  let i = 0;
  const suite = fins => {
    const deb = i, el = [];
    while (i < t.length && !fins.includes(t[i])) {
      const x = t[i], at = i++;
      if (x === 'FO') { const n = suite(['FS']); i++; const d = suite(['FC']); i++; el.push({ k: 'FO', i: at, n, d }); }
      else if (x === 'PO' || x === 'IO' || x === 'RO') { const a = suite([OUVRANTS[x]]); i++; el.push({ k: x, i: at, a }); }
      else if (!estStruct(x)) el.push({ k: 'c', v: x, i: at });   // jeton de structure égaré : ignoré
    }
    return { deb, fin: i, el };
  };
  return suite([]);
}
// Retire les boîtes vides (exposant, indice, racine vides ; fraction dont les deux parties sont vides) avant de ranger l'équation
export function nettoyerJetons(t) {
  const a = arbre(t), sortie = [];
  const vide = s => !s.el.length;
  const ecrire = s => s.el.forEach(n => {
    if (n.k === 'c') sortie.push(n.v);
    else if (n.k === 'FO') { if (vide(n.n) && vide(n.d)) return; sortie.push('FO'); ecrire(n.n); sortie.push('FS'); ecrire(n.d); sortie.push('FC'); }
    else { if (vide(n.a)) return; sortie.push(n.k); ecrire(n.a); sortie.push(OUVRANTS[n.k]); }
  });
  ecrire(a);
  while (sortie.length && sortie[sortie.length - 1] === ' ') sortie.pop();
  while (sortie.length && sortie[0] === ' ') sortie.shift();
  return sortie.slice(0, EQ_MAX);
}

// ── Dessin HTML (écran, impression, aperçu) ──
const RELATIONS = new Set(['=', '≈', '≠', '≤', '≥', '<', '>', '→', '⇌', '⇄', '∝', '≡', '⟶']);
const OPERATEURS = new Set(['+', '−', '×', '·', '±', '÷', '∓']);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// radical étirable : il prend la hauteur de ce qui est sous la racine (une fraction, par exemple)
const RADICAL = '<svg class="eq-rs" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 14.5 L3 13 L5.6 23 L9.6 0.8" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
// parenthèses qui entourent une fraction : agrandies
function grandesParentheses(t) {
  const hautes = new Set(), pile = []; let prof = 0;
  t.forEach((x, i) => {
    if (OUVERTS.includes(x)) prof++;
    else if (FERMANTS.includes(x)) prof--;
    else if (x === '(') pile.push([i, prof]);
    else if (x === ')') {
      const o = pile.pop();
      if (o && o[1] === prof && t.slice(o[0] + 1, i).includes('FO')) { hautes.add(o[0]); hautes.add(i); }
    }
  });
  return hautes;
}
// options : c = position du curseur (éditeur), edition = boîtes vides et indices de clic visibles
export function eqVersHtml(t, { c = -1, edition = false } = {}) {
  const hautes = grandesParentheses(t);
  const caret = '<span class="eq-caret" aria-hidden="true"></span>';
  const suite = (s, boite) => {
    let h = '';
    s.el.forEach((n, j) => {
      if (edition && n.i === c) h += caret;
      if (n.k === 'c') {
        const prec = s.el[j - 1], v = n.v, di = edition ? ` data-i="${n.i}"` : '';
        const binaire = prec && !(prec.k === 'c' && (RELATIONS.has(prec.v) || OPERATEURS.has(prec.v) || prec.v === '(' || prec.v === ' '));
        if (v === ' ') h += `<span class="eq-sp"${di}> </span>`;
        else if (RELATIONS.has(v)) h += `<span class="eq-o eq-rel"${di}>${esc(v)}</span>`;
        else if (OPERATEURS.has(v) && binaire) h += `<span class="eq-o"${di}>${esc(v)}</span>`;
        else if ((v === '(' || v === ')') && hautes.has(n.i)) h += `<span class="eq-pa"${di}>${v}</span>`;
        else h += edition ? `<span${di}>${esc(v)}</span>` : esc(v);
      } else if (n.k === 'FO') {
        h += `<span class="eq-f"><span class="eq-n">${suite(n.n, true)}</span><span class="eq-d">${suite(n.d, true)}</span></span>`;
      } else if (n.k === 'RO') {
        h += `<span class="eq-r">${RADICAL}<span class="eq-rc">${suite(n.a, true)}</span></span>`;
      } else {
        const actif = edition && c > n.a.deb - 1 && c <= n.a.fin;
        h += `<span class="${n.k === 'PO' ? 'eq-p' : 'eq-i'}${actif ? ' eq-actif' : ''}">${suite(n.a, true)}</span>`;
      }
    });
    if (edition && s.fin === c) h += caret;
    if (edition && boite && !s.el.length) h += `<span class="eq-ph" data-i="${s.deb}"></span>`;
    return h;
  };
  return suite(arbre(t), false);
}

// ── Forme linéaire : texte brut (nombre de mots, plan, .txt, lecture) et export Word ──
const ATOME = /^[\p{L}\p{N},.°%′'µ]+$/u;   // un seul « mot » : pas besoin de parenthèses autour
// suite « atomique » : un mot ou un nombre, éventuellement avec exposant ou indice (c₀, m², 2,5) : pas de parenthèses autour
const atomique = s => (s.el.length > 0 && s.el[0].k === 'c' && s.el.every(n => (n.k === 'c' && ATOME.test(n.v)) || n.k === 'PO' || n.k === 'IO')) || (s.el.length === 1 && s.el[0].k === 'RO');
// (une racine seule, √n, n'en demande pas non plus : s/√n)
function lineaire(t, word) {
  const par = (s, x) => (atomique(s) ? x : `(${x})`);
  const brut = s => s.el.map(n => {
    if (n.k === 'c') return RELATIONS.has(n.v) ? ` ${n.v} ` : n.v;
    if (n.k === 'FO') return `${par(n.n, brut(n.n))}/${par(n.d, brut(n.d))}`;
    if (n.k === 'RO') return `√${par(n.a, brut(n.a))}`;
    const a = brut(n.a);
    return (n.k === 'PO' ? '^' : '_') + (ATOME.test(a) ? a : `(${a})`);
  }).join('');
  const html = s => s.el.map(n => {   // Word : exposants et indices gardés, fractions en ligne
    if (n.k === 'c') return RELATIONS.has(n.v) ? ` ${esc(n.v)} ` : esc(n.v);
    if (n.k === 'FO') return `${par(n.n, html(n.n))}/${par(n.d, html(n.d))}`;
    if (n.k === 'RO') return `√${par(n.a, html(n.a))}`;
    return n.k === 'PO' ? `<sup>${html(n.a)}</sup>` : `<sub>${html(n.a)}</sub>`;
  }).join('');
  const a = arbre(t);
  return (word ? html(a) : brut(a)).replace(/ {2,}/g, ' ').trim();
}
export const eqVersTexte = t => lineaire(t, false);       // (a+b)/c ; m^2 ; c_A ; √(2)
export const eqVersWord = t => lineaire(t, true);         // HTML simple pour Word : exposants et indices gardés, fractions en ligne

// ── Équations rangées dans le HTML d'un paragraphe (texteDoc.js) ──
export const RE_EQ_HTML = /<span\b[^>]*\bdata-eq="([^"]*)"[^>]*>\s*<\/span>/g;
export const spanEqHtml = code => `<span class="tx-eq" data-eq="${code}"></span>`;
// paragraphe stocké → HTML imprimable (word : forme linéaire pour Word, qui ne sait pas afficher les fractions empilées)
export const remplacerEqHtml = (h, word = false) => String(h || '').replace(RE_EQ_HTML, (m, code) => {
  const t = decoderEq(code);
  if (!t) return '';
  return word ? `<span class="tx-eq">${eqVersWord(t)}</span>` : `<span class="tx-eq" role="img" aria-label="${esc(eqVersTexte(t))}">${eqVersHtml(t)}</span>`;
});
// paragraphe stocké → texte (avant de retirer les balises : les signes < > & de l'équation sont protégés)
export const eqEnTexte = h => String(h || '').replace(RE_EQ_HTML, (m, code) => { const t = decoderEq(code); return t ? eqVersTexte(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : ''; });

// ── Style commun (écran et impression) ──
export const CSS_EQ = [
  '.tx-eq{white-space:nowrap;font-style:normal;text-indent:0}',
  '.eq-f{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .1em;line-height:1.15}',
  '.eq-n{border-bottom:.075em solid currentColor;padding:0 .18em .06em}',
  '.eq-d{padding:.06em .18em 0}',
  '.eq-f .eq-f{font-size:.92em}',
  '.eq-p,.eq-i{font-size:.7em;line-height:0}',
  '.eq-p{vertical-align:.62em}',
  '.eq-i{vertical-align:-.32em}',
  '.eq-o{margin:0 .2em}',
  '.eq-rel{margin:0 .3em}',
  '.eq-sp{display:inline-block;width:.3em}',
  '.eq-pa{display:inline-block;transform:scaleY(1.85);transform-origin:50% 62%;margin:0 .06em}',
  '.eq-r{display:inline-flex;align-items:stretch}',
  '.eq-rs{width:.55em;flex:none;overflow:visible}',
  '.eq-rc{align-self:baseline;border-top:.075em solid currentColor;padding:.08em .12em 0 .06em}',
].join('');

// ── Texte linéaire → jetons (« c = n / V », « (a+b)/2 », « m^2 », « c_A », « H₂O », « mol·L⁻¹ ») ──
// Sert à transformer en vraie équation un texte sélectionné dans le document. Règles : / (ou ÷) prend le terme juste avant et juste après
// (un terme : nombre, mot, groupe entre parenthèses — les parenthèses d'un groupe deviennent inutiles et sont retirées) ;
// ^ et _ prennent le terme qui suit (un signe − ou + est permis avant) ; les chiffres en exposant ou en indice Unicode deviennent de vrais exposants ou indices.
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', 'ⁿ': 'n', '⁽': '(', '⁾': ')' };
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '−', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', '₍': '(', '₎': ')' };
const RE_LETTRE = /^[\p{L}\p{N},.°%′'µ]$/u;
const LETTRE = { test: ch => ch !== undefined && RE_LETTRE.test(ch) && !SUP[ch] && !SUB[ch] };   // ² et ₂ sont des « chiffres » Unicode : ils deviennent exposant ou indice
const norm = ch => (ch === '-' ? '−' : ch === '*' ? '×' : ch);
export function depuisLineaire(texte) {
  const s = [...String(texte || '').replace(/\s+/g, ' ')].filter(caracterePermis).slice(0, 400);
  let i = 0;
  // élément : { t: jetons, g: jetons sans parenthèses (groupe sans exposant ni indice), op: signe seul, sp: espace }
  const suite = fin => {
    const el = [];
    while (i < s.length && s[i] !== fin) {
      const ch = s[i];
      if (ch === ' ') { i++; el.push({ sp: true, t: [' '] }); continue; }
      let e = null;
      if (ch === '(') { i++; const x = suite(')'); if (s[i] === ')') i++; const inner = fusion(x); e = { t: ['(', ...inner, ')'], g: inner }; }
      else if (ch === '√') { i++; const a = operande(); e = { t: ['RO', ...a, 'RC'] }; }
      else if (LETTRE.test(ch)) { const deb = i; while (i < s.length && LETTRE.test(s[i])) i++; e = { t: s.slice(deb, i) }; }
      else if (SUP[ch] || SUB[ch]) e = { t: [] };   // exposant ou indice sans base : rattaché à rien, on le garde quand même
      else { i++; el.push({ op: norm(ch), t: [norm(ch)] }); continue; }
      // exposants et indices qui suivent le terme
      for (;;) {
        if (s[i] === '^' || s[i] === '_') { const k = s[i] === '^' ? 'PO' : 'IO'; i++; const a = operande(); e = { t: [...e.t, k, ...a, k === 'PO' ? 'PC' : 'IC'] }; continue; }
        if (SUP[s[i]] || SUB[s[i]]) { const tab = SUP[s[i]] ? SUP : SUB, k = tab === SUP ? 'PO' : 'IO', a = []; while (tab[s[i]]) a.push(tab[s[i++]]); e = { t: [...e.t, k, ...a, k === 'PO' ? 'PC' : 'IC'] }; continue; }
        break;
      }
      el.push(e);
    }
    return el;
  };
  // ce qui suit ^, _ ou √ : un groupe entre parenthèses (sans elles), sinon un signe éventuel puis un terme
  const operande = () => {
    if (s[i] === '(') { i++; const x = fusion(suite(')')); if (s[i] === ')') i++; return x; }
    const a = [];
    if (s[i] === '-' || s[i] === '−' || s[i] === '+') a.push(norm(s[i++]));
    if (i < s.length && LETTRE.test(s[i])) { while (i < s.length && LETTRE.test(s[i])) a.push(s[i++]); }
    return a;
  };
  // fractions (/ et ÷), espaces inutiles retirés autour des signes ; renvoie des jetons
  const fusion = el => {
    const signe = e => e && e.op && e.op !== '/' && e.op !== '÷';
    el = el.filter((e, k) => !e.sp || (k > 0 && k < el.length - 1 && !el[k - 1].sp && !el[k - 1].op && !el[k + 1].op && !el[k + 1].sp));
    for (let k = 0; k < el.length; k++) {
      if (el[k].op !== '/' && el[k].op !== '÷') continue;
      const avant = k > 0 && !signe(el[k - 1]) ? el[k - 1] : null, apres = k + 1 < el.length && !signe(el[k + 1]) && el[k + 1].op !== '/' ? el[k + 1] : null;
      const part = e => (e ? (e.g || e.t) : []);
      const fr = { t: ['FO', ...part(avant), 'FS', ...part(apres), 'FC'] };
      el.splice(avant ? k - 1 : k, (avant ? 1 : 0) + 1 + (apres ? 1 : 0), fr);
      k = avant ? k - 1 : k;
    }
    return el.flatMap(e => e.t);
  };
  const t = fusion(suite(null)).slice(0, EQ_MAX);
  return jetonsValides(t) ? t : [];
}

// ── Frappe dans l'éditeur d'équation (TexteEquationPanneau.jsx) ──
const RELATIONS_SORTIE = new Set(['=', '≈', '≠', '≤', '≥', '<', '>', '→', '⇌']);
const FINS = ['PC', 'IC', 'FC', 'RC'], DEBUTS = ['PO', 'IO', 'FS', 'RO'];
// le curseur est-il à la fin d'une boîte non vide ? (fin = jeton fermant qui suit)
const finDeBoite = (s, quelles) => quelles.includes(s.t[s.c]) && s.c > 0 && !DEBUTS.includes(s.t[s.c - 1]);
// exposant « achevé » : autre chose qu'un signe, parenthèses équilibrées (comme la calculatrice : 10^3 + 1 sort de l'exposant, 10^(n+1 non)
function exposantAcheve(s) {
  if (s.t[s.c] !== 'PC') return false;
  let o = s.c - 1, d = 0; for (; o >= 0; o--) { if (s.t[o] === 'PC') d++; else if (s.t[o] === 'PO') { if (d === 0) break; d--; } }
  const contenu = s.t.slice(o + 1, s.c);
  if (!contenu.some(x => x !== '−' && x !== '+')) return false;
  let p = 0; for (const x of contenu) { if (x === '(') p++; else if (x === ')') p--; } return p === 0;
}
// l'exposant qui contient le curseur commence-t-il par un signe (e^−t/τ) ?
function debutSigne(s) { let o = s.c - 1, d = 0; for (; o >= 0; o--) { if (s.t[o] === 'PC') d++; else if (s.t[o] === 'PO') { if (d === 0) break; d--; } } return o >= 0 && (s.t[o + 1] === '−' || s.t[o + 1] === '+'); }
// Une touche tapée dans l'éditeur
export function saisir(s, ch) {
  if (s.t.length >= EQ_MAX) return s;
  if (ch === '/' || ch === '÷') {   // n_A/V : la fraction prend n avec son indice ; m v^2/2 : v² sur 2 ; e^-t/τ : fraction DANS l'exposant (il commence par un signe)
    const sortirPour = finDeBoite(s, ['IC']) || (exposantAcheve(s) && !debutSigne(s));
    return fraction(sortirPour ? { t: s.t, c: s.c + 1 } : s);
  }
  if (ch === '^') return puissance(s);
  if (ch === '_') return indice(s);
  ch = ch === '-' ? '−' : ch === '*' ? '×' : ch;
  if (!caracterePermis(ch)) return s;
  const sortir = x => ({ t: x.t, c: x.c + 1 });
  if (ch === ' ') return finDeBoite(s, FINS) ? sortir(s) : insererTexte(s, [' ']);   // espace à la fin d'une boîte : on en sort
  if (RELATIONS_SORTIE.has(ch) && finDeBoite(s, FINS)) return insererTexte(sortir(s), [ch]);   // c_A = … : le signe = sort de l'indice, de l'exposant, du dénominateur
  if (['+', '−', '×', '·'].includes(ch) && (finDeBoite(s, ['IC']) || exposantAcheve(s))) return insererTexte(sortir(s), [ch]);   // x² + y² : le + sort de l'exposant
  return insererTexte(s, [ch]);
}

