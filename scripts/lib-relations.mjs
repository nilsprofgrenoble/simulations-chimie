// Outils du contrôle « relations d'un exercice ↔ relations autorisées de son chapitre » (scripts/controle-relations-chapitre.mjs).
// Pur (sans vite ni React) : lecture d'une formule écrite à la façon du site, forme canonique, comparaison.
//
// Notation du site : « · » ou « × » pour le produit, « / » ou frac(haut|bas) pour le quotient, « ² » ou ^n pour les puissances, sqrt(…), ln, log, e^(…), 10^(…),
// indices avec « _ » ou en Unicode (m_A, c₀), « Δ » collé au symbole, crochets pour une concentration ([H₃O⁺]).

const INDICES = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₑ': 'e', 'ₐ': 'a', 'ₓ': 'x', 'ᵢ': 'i', 'ₙ': 'n', 'ₘ': 'm', 'ₜ': 't' };
const EXPOSANTS = { '²': '2', '³': '3', '⁻¹': '-1', '⁻²': '-2', 'ⁿ': 'n' };
const FONCTIONS = new Set(['ln', 'log', 'exp', 'sqrt', 'sin', 'cos', 'tan', 'arcsin', 'arccos', 'arctan', 'abs']);
const UNITES = new Set(['K', '°C', 'V', 'A', 'W', 'J', 'N', 'Pa', 'm', 's', 'kg', 'g', 'L', 'mL', 'mol', 'Hz', 'kW', 'kJ', 'mV', 'mA', 'min', 'h', 'cm', 'mm', 'km', 'bar', 'hPa', 'kPa', 'MPa', 'eV', 'Ω', 'S', 'T', 'mT', 'µT', 'dB', 'rad', '°']);
const MOTS_FR = new Set(['n’est', "n'est", "l'", 'le', 'la', 'les', 'de', 'du', 'des', 'et', 'ou', 'en', 'au', 'aux', 'un', 'une', 'par', 'sur', 'est', 'que', 'qui', 'pour', 'donc', 'soit', 'avec', 'sans', 'alors', 'puis', 'dans', 'si', 'on', 'il', 'elle', 'ce', 'cet', 'cette', 'se', 'ne', 'pas', 'plus', 'moins', 'car', 'mais', 'où', 'quand', 'comme', 'vaut', 'soit', 'avec', 'donne', 'cherche', 'calcule', 'calculez', 'sachant', 'chez', 'fois']);

// ── Texte brut d'un nœud React (ou d'une chaîne) : fractions en frac(haut|bas), indices en _x, exposants en ^(x) ──
export function texteDe(n) {
  if (n === null || n === undefined || n === false || n === true) return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(texteDe).join('');
  const { type, props = {} } = n;
  const enfants = () => (props.children === undefined ? '' : texteDe(props.children));
  if (typeof type === 'string') {
    if (type === 'mfrac') { const c = [].concat(props.children); return `frac(${texteDe(c[0])}|${texteDe(c[1])})`; }
    if (type === 'msqrt') return `sqrt(${enfants()})`;
    if (type === 'msub') { const c = [].concat(props.children); return `${texteDe(c[0])}_${texteDe(c[1])}`; }
    if (type === 'msup') { const c = [].concat(props.children); return `${texteDe(c[0])}^(${texteDe(c[1])})`; }
    if (type === 'msubsup') { const c = [].concat(props.children); return `${texteDe(c[0])}_${texteDe(c[1])}^(${texteDe(c[2])})`; }
    if (type === 'sub') return `_${enfants()}`;
    if (type === 'sup') return `^(${enfants()})`;
    if (type === 'br') return ' ';
    return enfants();
  }
  if (props.haut !== undefined || props.bas !== undefined) return `frac(${texteDe(props.haut)}|${texteDe(props.bas)})`;
  if (typeof type === 'function') { try { if (!props.children && type.length <= 1) return texteDe(type(props)); } catch { /* composant à hooks : on ignore */ } }
  return enfants();
}

const nettoie = s => s.normalize('NFC').replace(/\u0307/g, '').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[−–—]/g, '-').replace(/[×∙⋅]/g, '·').replace(/\*/g, '·').replace(/÷/g, '/');

// ── Lecture d'un membre en arbre ──
// nœuds : { n: 'num', v } | { n: 'sym', v } | { n: 'mul', a: [..] } | { n: 'div', a, b } | { n: 'pow', a, e } | { n: 'add', a: [{s:+1|-1, x}] } | { n: 'fn', f, a }
function lire(src) {
  const s = nettoie(src).replace(/₋/g, '-').replace(/⁻¹/g, '^(-1)').replace(/[²³ⁿ]/g, c => `^(${EXPOSANTS[c]})`).replace(/[₀-₉ₑₐₓᵢₙₘₜ]/g, c => '_' + INDICES[c]);
  let i = 0;
  const peek = () => s[i], saute = () => { while (s[i] === ' ') i++; };
  const eof = () => { saute(); return i >= s.length; };
  function somme() {
    const termes = []; let signe = 1; saute();
    if (peek() === '-') { signe = -1; i++; } else if (peek() === '+') i++;
    termes.push({ s: signe, x: produit() });
    for (;;) { saute(); const c = peek(); if (c === '+' || c === '-') { i++; termes.push({ s: c === '+' ? 1 : -1, x: produit() }); } else break; }
    return termes.length === 1 && termes[0].s === 1 ? termes[0].x : { n: 'add', a: termes };
  }
  function produit() {
    let cur = puissance();
    for (;;) {
      saute(); const c = peek();
      if (c === '·') { i++; cur = mul(cur, puissance()); }
      else if (c === '/') { i++; cur = { n: 'div', a: cur, b: puissance() }; }
      else if (c !== undefined && !')|=+-,'.includes(c) && (cur.n === 'num' || cur.n === 'sym' || cur.n === 'pow' || cur.n === 'fn' || cur.n === 'mul' || cur.n === 'div') && /[A-Za-zΑ-ωΔ(\[√π]/.test(c)) cur = mul(cur, puissance()); // produit implicite : 2π, 2(a+b), a(b)
      else break;
    }
    return cur;
  }
  const mul = (a, b) => ({ n: 'mul', a: [...(a.n === 'mul' ? a.a : [a]), ...(b.n === 'mul' ? b.a : [b])] });
  function puissance() {
    let base = atome();
    for (;;) {
      saute();
      if (peek() === '^') {
        i++; let e;
        if (peek() === '(') { i++; e = somme(); saute(); if (peek() === ')') i++; } else { const m = /^-?\d+(?:[.,]\d+)?/.exec(s.slice(i)); if (!m) throw new Error('exposant'); i += m[0].length; e = { n: 'num', v: Number(m[0].replace(',', '.')) }; }
        base = { n: 'pow', a: base, e };
      } else break;
    }
    return base;
  }
  function atome() {
    saute(); const c = peek();
    if (c === undefined) throw new Error('fin');
    if (c === '(') { i++; const x = somme(); saute(); if (peek() !== ')') throw new Error('parenthèse'); i++; return x; }
    if (c === '√') { i++; return { n: 'fn', f: 'sqrt', a: atome() }; }
    if (c === '[') { const j = s.indexOf(']', i); if (j < 0) throw new Error('crochet'); const v = s.slice(i, j + 1); i = j + 1; return { n: 'sym', v: symbole(v) }; }
    const nb = /^\d+(?:[.,]\d+)?/.exec(s.slice(i));
    if (nb) { i += nb[0].length; return { n: 'num', v: Number(nb[0].replace(',', '.')) }; }
    if (s.startsWith('frac(', i)) {
      i += 5; const h = somme(); saute(); if (peek() !== '|') throw new Error('frac'); i++; const b = somme(); saute(); if (peek() !== ')') throw new Error('frac)'); i++;
      return { n: 'div', a: h, b };
    }
    const id = /^(?:Δ|δ)?[A-Za-zΑ-ωµ°′'ℓ½]+(?:_(?:\{[^}]*\}|\([^)]*\)|[A-Za-z0-9′'½]+))?(?:[′'])?/.exec(s.slice(i));
    if (id) {
      let mot = id[0];
      const nu = /^(?:Δ|δ)?([a-z]+)$/.exec(mot);
      if (FONCTIONS.has(mot) || (nu && FONCTIONS.has(nu[1]) && !mot.includes('_'))) {
        i += mot.length; saute();
        if (peek() === '(') { i++; const x = somme(); saute(); if (peek() !== ')') throw new Error('fn)'); i++; return { n: 'fn', f: mot, a: x }; }
        return { n: 'fn', f: mot, a: puissance() };
      }
      if (mot === 'ln' && /^\s*2(?![\d.,])/.test(s.slice(i + 2))) { i += 2; i += /^\s*2/.exec(s.slice(i))[0].length; return { n: 'num', v: Math.LN2 }; }
      if (mot === 'ln2') { i += 3; return { n: 'num', v: Math.LN2 }; }
      if (mot === 'e' && s[i + 1] === '^') { i += 1; return { n: 'sym', v: 'e' }; }
      if (mot === 'π' ) { i += 1; return { n: 'num', v: Math.PI }; }
      // symbole qualifié : n(A⁻), λ(cation), m(solide) ; une étiquette d'unité (T(K), v(km/h)) est ignorée
      if (s[i + mot.length] === '(' && !FONCTIONS.has(mot)) {
        const j = s.indexOf(')', i + mot.length);
        const dedans = j > 0 ? s.slice(i + mot.length + 1, j) : '';
        if (j > 0 && /^[A-Za-zΑ-ωÀ-ÿ0-9⁺⁻'°′_ /·²³-]{1,14}$/.test(dedans) && !/[+·]/.test(dedans)) {
          i = j + 1;
          return { n: 'sym', v: UNITES.has(dedans) || /\//.test(dedans) ? symbole(mot) : symbole(`${mot}_${dedans}`) };
        }
      }
      // un identifiant « collé » à plusieurs lettres majuscules/minuscules reste UN symbole (pH, pKa, Kp, Ti), sauf nombre devant (traité plus haut)
      i += mot.length;
      return { n: 'sym', v: symbole(mot) };
    }
    throw new Error(`caractère ${c}`);
  }
  const arbre = somme();
  if (!eof()) throw new Error('reste');
  return arbre;
}

// Symbole normalisé : sans espaces, sans « Δ », sans accents d'indice, sans parenthèses d'unité « T(K) » ; casse conservée
export function symbole(t) {
  return t.replace(/\s+/g, '').replace(/^(?:Δ|δ)/, '').replace(/_/g, '').replace(/_\{([^}]*)\}/g, '_$1').replace(/_\(([^)]*)\)/g, '_$1').replace(/′/g, "'").replace(/ℓ/g, 'L');
}

// ── Forme canonique ──
// Monôme : toute l'équation est un produit de puissances → vecteur d'exposants { symbole: exposant } de (droite / gauche), normalisé (signe et pgcd).
// Sinon : signature = symboles, fonctions et structure additive (triés).
function exposants(n, k, out) {
  switch (n.n) {
    case 'num': { const cle = `#${Number(n.v.toPrecision(6))}`; if (n.v !== 1 && !ECHELLES.has(n.v)) out[cle] = (out[cle] || 0) + k; return true; }
    case 'sym': out[n.v] = (out[n.v] || 0) + k; return true;
    case 'mul': return n.a.every(x => exposants(x, k, out));
    case 'div': return exposants(n.a, k, out) && exposants(n.b, -k, out);
    case 'pow': { if (n.e.n !== 'num') return false; return exposants(n.a, k * n.e.v, out); }
    case 'fn': if (n.f === 'sqrt') return exposants(n.a, k / 2, out); return false;
    default: return false;
  }
}
// facteurs d'unités (pourcentage, milli, kilo, heures…) : sans effet sur la relation
const ECHELLES = new Set([10, 100, 1000, 60, 3600, 3.6, 1e-3, 1e-6, 1e6, 0.001, 1e-2, 0.01, 1e3]);
const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
function normalise(vec) {
  const cles = Object.keys(vec).filter(k => Math.abs(vec[k]) > 1e-9); if (!cles.length) return '';
  const valeurs = cles.map(k => Math.round(vec[k] * 2)); // demi-entiers (racines)
  const g = valeurs.reduce(pgcd, 0) || 1;
  let v = cles.map((k, j) => [k, valeurs[j] / g]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const premier = v.find(([k]) => !k.startsWith('#')) || v[0];
  if (premier[1] < 0) v = v.map(([k, e]) => [k, -e]);
  return v.map(([k, e]) => `${k}^${e}`).join(' ');
}
function signature(n, acc) {
  switch (n.n) {
    case 'num': acc.nums.push(Number(n.v.toPrecision(6))); break;
    case 'sym': acc.syms.push(n.v); break;
    case 'mul': n.a.forEach(x => signature(x, acc)); break;
    case 'div': acc.div++; signature(n.a, acc); signature(n.b, acc); break;
    case 'pow': acc.pow.push(n.e.n === 'num' ? n.e.v : '?'); signature(n.a, acc); break;
    case 'fn': acc.fns.push(n.f); signature(n.a, acc); break;
    case 'add': acc.add += n.a.length - 1; n.a.forEach(t => signature(t.x, acc)); break;
    default: break;
  }
  return acc;
}
const constantesUsuelles = new Set([1, 2, 3.6, 10, 100, 1000, 60, 3600, 0.5]);

// Lit « L = R » ; renvoie { gauche, droite, monome, cle, symboles, fonctions, additif, texte } ou null si illisible
const SYMBOLE_UNITE = /^(?:[kmµMcdhG]?(?:m|g|s|L|W|J|N|Pa|V|A|K|Hz|eV|Ω|S|T|C|F|H|t|bar|mol|min|h|°C|rad|dB|Bq)|kW|eau|an|ans|u)(?:_.*)?$/;
export function lireRelation(txt) {
  const morceaux = nettoie(txt).split('=');
  if (morceaux.length < 2) return null;
  let membres;
  try { membres = morceaux.map(m => lire(m.trim())); } catch { return null; }
  const [g, ...reste] = membres;
  // « 1 L = 10⁻³ m³ », « c(eau) = 4 180 J·kg⁻¹·K⁻¹ » : conversion ou donnée numérique, pas une relation
  const premier = n => (n.n === 'mul' ? premier(n.a[0]) : n.n === 'div' ? premier(n.a) : n);
  const symsDe = n => signature(n, { syms: [], nums: [], fns: [], pow: [], div: 0, add: 0 }).syms;
  if (premier(g).n === 'num') return { ignore: true };
  if (reste.every(d => { const f = premier(d); const sy = symsDe(d); return f.n === 'num' && (d.n === 'mul' || f.v !== 1) && sy.length && sy.every(x => SYMBOLE_UNITE.test(x)) && (sy.length >= 2 || sy[0].length >= 2 || d.n === 'mul'); })) return { ignore: true };
  // application numérique (aucun symbole à droite), égalité entre deux symboles seuls (Em = Ep, n_A = n_B, C = O), définition d'un écart Δx = x₂ − x₁
  if (reste.every(d => symsDe(d).length === 0)) return { ignore: true };
  if (g.n === 'sym' && reste.every(d => d.n === 'sym')) return { ignore: true };
  // application numérique partielle : un seul symbole multiplié par au moins deux nombres (R_global = R_batch · 0,92 · 0,78 · 0,75)
  if (g.n === 'sym' && reste.every(d => d.n === 'mul' && d.a.filter(x => x.n === 'num').length >= 2 && symsDe(d).length === 1)) return { ignore: true };
  if (/^\s*[Δδ]/.test(morceaux[0]) && reste.every(d => d.n === 'add' && d.a.length === 2 && d.a[0].s !== d.a[1].s)) return { ignore: true };
  const vec = {};
  let monome = exposants(g, -1, vec);
  for (const d of reste) monome = monome && exposants(d, 1, vec); // a = b = c : tous égaux (rare)
  const acc = { syms: [], nums: [], fns: [], pow: [], div: 0, add: 0 };
  membres.forEach(m => signature(m, acc));
  const symboles = [...new Set(acc.syms)].sort();
  const cle = monome
    ? `M ${normalise(vec)}`
    : `S ${symboles.join(',')} | ${[...new Set(acc.fns)].sort().join(',')} | +${acc.add}`;
  const forme = monome
    ? `M ${Object.entries(vec).filter(([, e]) => Math.abs(e) > 1e-9).map(([k, e]) => (k.startsWith('#') ? `${k}^${Math.abs(e)}` : `s^${e}`)).sort().join(' ')}`
    : `S ${acc.syms.length}s ${[...new Set(acc.fns)].sort().join(',')} +${acc.add} /${acc.div} ^${acc.pow.sort().join(',')}`;
  return { texte: txt.trim(), monome, cle, forme, symboles, fonctions: [...new Set(acc.fns)], additif: acc.add > 0, nombres: acc.nums, gauche: g, constantesNum: acc.nums.filter(x => !constantesUsuelles.has(x)) };
}

// ── Extraction de candidates « L = R » dans un texte libre ──
const ESPACE_OK = /^[A-Za-zΑ-ωΔ0-9_\[\]()·×/^+\-−.,′'°µ%√|⁺⁻²³₀-₉ₑₐₓᵢₙₘₜ½ℓπ]+$/;
function estProse(mot) {
  const nu = mot.replace(/^[(\[]+|[)\],.;:!?]+$/g, '');
  if (!nu) return false;
  if (MOTS_FR.has(nu.toLowerCase())) return true;
  if (/[_^]/.test(nu) || /[0-9]/.test(nu) || /frac\(|sqrt\(/.test(nu)) return false;
  const lettres = nu.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (FONCTIONS.has(lettres)) return false;
  // mot français probable : ≥ 4 lettres consécutives avec minuscules (« pH », « pKa », « Kp » restent des symboles)
  return /[a-zà-ÿ]{4,}/.test(nu);
}
export function candidates(texte) {
  const t = nettoie(texte).replace(/\s+/g, ' ');
  const out = [];
  const re = /=/g; let m, dernierFin = -1;
  while ((m = re.exec(t))) {
    if (m.index < dernierFin) continue;
    // gauche : jetons précédents jusqu'à un mot de prose ou une ponctuation forte
    const gauche = t.slice(0, m.index).trimEnd().split(' ');
    const g = [];
    for (let k = gauche.length - 1; k >= 0; k--) {
      const j = gauche[k]; if (!j) break;
      if (estProse(j) || !ESPACE_OK.test(j.replace(/^[(]+/, '').replace(/[)]+$/, '') || 'x')) { if (!/^[·×/+\-−]$/.test(j)) break; }
      g.unshift(j);
      if (/[.;:?!]$/.test(j) && g.length > 1) { g.shift(); break; }
      if (g.length >= 12) break;
    }
    // droite
    const droite = t.slice(m.index + 1).trimStart().split(' ');
    const d = [];
    for (const j of droite) {
      if (!j) break;
      const sansFin = j.replace(/[.;:?!,]+$/, '');
      if (estProse(sansFin) && !/^[·×/+\-−]$/.test(sansFin)) break;
      d.push(sansFin);
      if (/[.;:?!,]$/.test(j) && !/\d,$/.test(j)) break;
      if (d.length >= 14) break;
    }
    const brut = `${g.join(' ')} = ${d.join(' ')}`.replace(/^[(\s]+/, '').replace(/[\s]+$/, '');
    dernierFin = m.index + 1 + d.join(' ').length;
    if (g.length && d.length) out.push(brut.replace(/\s+=\s+/g, ' = '));
  }
  return out;
}

// « a = b = c » → relations a = b et b = c (une relation par signe « = »)
export function lireRelations(txt) {
  const morceaux = nettoie(txt).split('=');
  if (morceaux.length <= 2) { const r = lireRelation(txt); return r ? [r] : []; }
  const out = [];
  for (let k = 0; k + 1 < morceaux.length; k++) { const r = lireRelation(`${morceaux[k].trim()} = ${morceaux[k + 1].trim()}`); if (r) out.push(r); }
  return out;
}
