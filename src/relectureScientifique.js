// ════════════════════════════════════════════════════════════════════
//  RELECTURE SCIENTIFIQUE d'un compte rendu (document Texte : { ordre, b })
//  Repère, sans jamais bloquer ni noter, les maladresses que le professeur corrige le plus souvent :
//   • une grandeur écrite « C = 0,012 » sans unité ;
//   • une unité mal écrite (ml, g/l, Kg, °K…) ;
//   • une incertitude écrite avec plus de 2 chiffres significatifs, ou une valeur qui n'est pas arrondie au même rang que son incertitude ;
//   • un nombre écrit avec 6 chiffres significatifs ou plus dans le texte (7 ou plus dans un tableau) : copie de la calculatrice ?
//   • un axe de graphique sans titre ou sans unité ;
//   • des résultats chiffrés sans aucune incertitude dans tout le document.
//  Hypothèses et conventions (à garder en tête, elles sont rappelées à l'élève) :
//   • convention des programmes de lycée : l'incertitude-type s'écrit avec 1 ou 2 chiffres significatifs et la valeur est arrondie
//     au même rang (même nombre de décimales quand les deux sont écrites avec la même puissance de 10) ;
//   • seuils « trop de chiffres » (6 dans le texte, 7 dans un tableau) : choisis pour ne pas gêner une masse pesée au 0,1 mg (5 chiffres) ;
//   • « sans unité » n'est cherché que pour des symboles qui ont presque toujours une unité (C, c, V, m, M, ρ, λ, θ, t, T, E, U, I),
//     écrits « symbole = nombre » ; le pH, l'absorbance A, r², n… ne sont jamais signalés. Un calcul (« C = 0,1 × 12 / 10 = … ») n'est pas signalé.
//  Ce sont des conseils : l'élève (ou le professeur) reste juge, en particulier pour les grandeurs sans unité.
// ════════════════════════════════════════════════════════════════════

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#8239': ' ', '#160': ' ', '#x2212': '−', minus: '−', plusmn: '±', times: '×', middot: '·' };
const decoder = s => s.replace(/&(#?[a-z0-9]+);/gi, (m, k) => ENTITES[k.toLowerCase()] ?? (/^#\d+$/.test(k) ? String.fromCharCode(+k.slice(1)) : ' '));
// Texte d'un bloc : indices et exposants collés au symbole (C<sub>1</sub> → C1, 10<sup>-3</sup> → 10-3), autres balises → espace
export const texteBloc = h => decoder(String(h || '')
  .replace(/<\/?(sub|sup|b|strong|i|em|u|span|font|a|s|mark)\b[^>]*>/gi, '')
  .replace(/<[^>]*>/g, ' ')).replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[ \t\n\r]+/g, ' ');

const NB = '\\d+(?:[.,]\\d+)?';
const EXPOSANTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
// Puissance de 10 écrite après un nombre : « × 10-3 », « x10^-3 », « ·10⁻³ », « e-3 »
const RE_EXP = /^\s*(?:(?:[×xX*·.]|\\times)\s*10\s*\^?\s*[-−⁻+]?\s*[\d⁰¹²³⁴⁵⁶⁷⁸⁹]+|[eE][-−+]?\d+)/;
const sauterExp = r => { const m = RE_EXP.exec(r); return m ? { r: r.slice(m[0].length), exp: true } : { r, exp: false }; };

// Début d'une unité (symbole SI ou courant, éventuellement préfixé), ou unité écrite en toutes lettres
const RE_UNITE = new RegExp('^\\s*(?:'
  + '(?:[kmcdµunpMGh]?(?:mol|L|l|g|m|s|K|J|W|V|A|Ω|Pa|Hz|N|S|C|eV|Wh|cd|lx|Bq|Gy|M))'
  + '|min|h|°C|°F|°|%|‰|ppm|ppb|bar|mbar|atm|mmHg|cal|kcal|u\\.?a\\.?|UA|USI|uma|Da|g/mol'
  + '|heures?|minutes?|secondes?|jours?|degrés?|litres?|millilitres?|grammes?|milligrammes?|kilogrammes?|mètres?|centimètres?|millimètres?|volts?|ohms?|kelvins?|moles?|pascals?|joules?|watts?|ampères?'
  + ')(?![a-zà-ÿ])');
// Symboles qui ont (presque) toujours une unité ; leur indice éventuel : 0 à 4 caractères (Véq, Vtot, Cmax, m1, C0, θf…)
const RE_SYMBOLE = /(^|[\s(;:,'’])((?:[CcVmMρλθtTEUI])[A-Za-z0-9éèêàç]{0,4})\s*=\s*(\(?)\s*([-−]?\d+(?:[.,]\d+)?)/g;
const MOTS_EXCLUS = new Set(['Taux', 'Cas', 'Test', 'Tour', 'Ceci', 'Cela', 'Etat', 'Tube', 'Type', 'Temp', 'Une', 'Total', 'Ton', 'Tel', 'Tous', 'Time']);

const decimales = s => { const m = /[.,](\d+)/.exec(s); return m ? m[1].length : 0; };
// Chiffres significatifs d'un nombre écrit (zéros de tête ignorés ; zéros de fin comptés s'il y a une virgule)
export const chiffresSignificatifs = s => {
  const t = String(s).replace(/^[-−+]/, '');
  const chiffres = t.replace(/[.,]/, '').replace(/^0+/, '');
  if (!/[.,]/.test(t)) return chiffres.replace(/0+$/, '').length || (chiffres.length ? 1 : 0);
  return chiffres.length;
};

// Grandeurs « symbole = nombre » sans unité. Renvoie aussi le nombre de résultats avec unité (pour l'alerte « aucune incertitude »).
export function grandeursSansUnite(texte) {
  const sans = []; let avecUnite = 0;
  for (const m of texte.matchAll(RE_SYMBOLE)) {
    const sym = m[2]; if (MOTS_EXCLUS.has(sym) || /^[-−]?0$/.test(m[4])) continue;   // « à t = 0, on déclenche… » : pas d'unité attendue
    const parenthese = !!m[3];
    let r = texte.slice(m.index + m[0].length);
    if (/^[.,]?\d/.test(r)) continue;   // nombre coupé bizarrement : on ne juge pas
    ({ r } = sauterExp(r));
    const pm = /^\s*(?:±|\+\/-|\+-)\s*\d+(?:[.,]\d+)?/.exec(r);
    if (pm) ({ r } = sauterExp(r.slice(pm[0].length)));
    if (parenthese) { const f = /^\s*\)/.exec(r); if (!f) continue; ({ r } = sauterExp(r.slice(f[0].length))); }
    if (/^\s*(?:[×xX*/÷+·^]|[-−]\s*\d|\\times|\()/.test(r)) continue;   // c'est un calcul : le résultat vient plus loin
    if (/^\s*=/.test(r)) continue;   // « C = 0,1 = … » : écriture intermédiaire
    if (RE_UNITE.test(r)) { avecUnite += 1; continue; }
    const debut = m.index + m[1].length;
    sans.push(texte.slice(debut, m.index + m[0].length).trim());
  }
  return { sans, avecUnite };
}

// Unités mal écrites (casse) : ml, cl, l seul, g/l, mol/l, Kg, °K, Mol
const UNITES_FAUSSES = [
  [/\d\s?([mcdµu]?l)(?![\w’'àâéèêç-])/g, u => u.slice(0, -1) + 'L'],
  [/(?<![A-Za-zµ])((?:m|µ|u|n)?(?:mol|g))\s?([/.·])\s?l(?![\w’'àâéèêç])/g, null],
  [/\d\s?(Kg|KG|Km|KJ|Kmol)\b/g, u => 'k' + u.slice(1).replace('G', 'g')],
  [/(°\s?K)\b/g, () => 'K'],
  [/\d\s?(Mol|MOL)\b/g, () => 'mol'],
];
export function unitesMalEcrites(texte) {
  const out = [];
  for (const [re, corr] of UNITES_FAUSSES) for (const m of texte.matchAll(re)) {
    const ecrit = m[2] ? `${m[1]}${m[2]}l` : m[1];
    const juste = corr ? corr(m[1]) : `${m[1]}${m[2]}L`;
    if (ecrit !== juste) out.push({ ecrit: ecrit.replace(/\s/g, ''), juste });
  }
  return out;
}

// Valeur ± incertitude : incertitude à plus de 2 chiffres significatifs, valeur pas arrondie au même rang
export function incertitudesMalEcrites(texte) {
  const trop = [], rang = [], vus = [];
  const re = new RegExp(`(?<![\\d.,\\-−⁻^×])(\\(?)\\s*(${NB})\\s*(?:±|\\+\\/-|\\+-)\\s*(${NB})`, 'g');
  for (const m of texte.matchAll(re)) {
    const [, par, v, u] = m;
    vus.push([m.index, m.index + m[0].length]);
    const apres = texte.slice(m.index + m[0].length), propreExp = RE_EXP.test(apres) && !par;
    const suite = (/^\s*\)?\s*[A-Za-zµ°%][^\s.;,]*/.exec(apres) || [''])[0];
    const ex = (m[0] + suite).trim();
    if (chiffresSignificatifs(u) > 2) trop.push(ex);
    else if (!propreExp && decimales(v) !== decimales(u)) rang.push(ex);
  }
  return { trop, rang, vus };
}

// Nombres à 6 chiffres significatifs ou plus (avec une virgule), hors puissances de 10 et hors écritures « ± » déjà vues
export function tropDeChiffres(texte, seuil = 6, exclus = []) {
  const out = [];
  for (const m of texte.matchAll(/(?<![\d.,\-−⁻^])\d+[.,]\d+/g)) {
    if (exclus.some(([a, b]) => m.index >= a && m.index < b)) continue;
    if (chiffresSignificatifs(m[0]) >= seuil) out.push(m[0]);
  }
  return out;
}

// Titres des axes d'un graphique (SVG du tableur) : data-axe si présent, sinon repérage par la mise en forme (titres en gras)
export function titresAxes(svg) {
  const s = String(svg || ''), axes = {};
  const texte = x => decoder(x.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
  for (const m of s.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
    const at = m[1], d = /data-axe="(x|y|y2)"/.exec(at);
    if (d) { axes[d[1]] = texte(m[2]); continue; }
    if (!/font-weight="700"/.test(at) || !/text-anchor="middle"/.test(at)) continue;
    if (/rotate\(-90\)/.test(at)) { if (!('y' in axes)) axes.y = texte(m[2]); }
    else if (/rotate\(90\)/.test(at)) { if (!('y2' in axes)) axes.y2 = texte(m[2]); }
    else if (!('x' in axes)) axes.x = texte(m[2]);
  }
  for (const k of Object.keys(axes)) axes[k] = axes[k].replace(/\s+—\s+(?:échelle\s+)?log$/, '');
  return axes;
}
const SANS_DIMENSION = /^(?:p[A-Z]|pH|A\b|Abs|absorbance|transmittance|T\s?%|rendement|r²?\b|R²|z\b|log|ln|lg|indice|nombre|n°|numéro|essai|mesure|écart normalisé|proportion|fréquence relative|facteur|coefficient|taux|densité|d\b|charge relative)/i;
export const axeSansUnite = t => !!t && !/\(.*\S.*\)|\/\s*\S|\ben\s+\S|%|‰/.test(t) && !SANS_DIMENSION.test(t.trim());

// Relecture complète : [{ cle, texte, bloc? }] (bloc : identifiant du paragraphe concerné, pour y aller depuis l'éditeur)
export function relectureScientifique(etat) {
  const out = [];
  if (!etat || !Array.isArray(etat.ordre) || !etat.b) return out;
  let resultats = 0, incertitudeVue = false, numGraph = 0;
  const sansUnite = [], fausses = new Map(), trop = [], rang = [], chiffres = [], axes = [], tabs = [];
  for (const id of etat.ordre) {
    const b = etat.b[id]; if (!b) continue;
    if (b.t === 'fig') {
      const f = b.f || {};
      if (f.k === 'img') {
        numGraph += 1;
        const a = titresAxes(f.svg), nom = f.leg ? `« ${f.leg} »` : `n° ${numGraph}`, manques = [];
        for (const [k, lib] of [['x', 'horizontal'], ['y', 'vertical'], ['y2', 'de droite']]) {
          if (!(k in a)) continue;
          if (!a[k]) manques.push(`l’axe ${lib} n’a pas de titre`);
          else if (axeSansUnite(a[k])) manques.push(`l’axe ${lib} « ${a[k]} » n’indique pas d’unité`);
        }
        if (manques.length) axes.push({ bloc: id, texte: `Graphique ${nom} : ${manques.join(' ; ')}.` });
      } else if (f.k === 'tab' && Array.isArray(f.rows)) {
        const cases = f.rows.flat().map(c => texteBloc(c));
        if (cases.some(c => /±|incertitude|\bu\s?\(|\bU\s?\(/i.test(c))) incertitudeVue = true;
        const longs = cases.filter(c => /^\s*[-−]?\d+[.,]\d+\s*$/.test(c) && chiffresSignificatifs(c.trim()) >= 7);
        if (longs.length) tabs.push({ bloc: id, ex: longs[0].trim(), n: longs.length, leg: f.leg });
      }
      continue;
    }
    const t = texteBloc(b.h); if (!t.trim()) continue;
    if (/±|\+\/-|incertitude|\bu\s?\(|\bU\s?\(/i.test(t)) incertitudeVue = true;
    const g = grandeursSansUnite(t); resultats += g.avecUnite;
    for (const x of g.sans) sansUnite.push({ bloc: id, x });
    for (const u of unitesMalEcrites(t)) if (!fausses.has(u.ecrit)) fausses.set(u.ecrit, { ...u, bloc: id });
    const inc = incertitudesMalEcrites(t);
    for (const x of inc.trop) trop.push({ bloc: id, x });
    for (const x of inc.rang) rang.push({ bloc: id, x });
    for (const x of tropDeChiffres(t, 6, inc.vus)) chiffres.push({ bloc: id, x });
  }
  const exemples = l => l.slice(0, 3).map(e => `« ${e.x} »`).join(', ') + (l.length > 3 ? '…' : '');
  if (sansUnite.length) out.push({ cle: 'sci-unite', bloc: sansUnite[0].bloc, texte: `Valeur${sansUnite.length > 1 ? 's' : ''} sans unité : ${exemples(sansUnite)}. Ajoutez l’unité (sauf si la grandeur n’en a pas).` });
  if (fausses.size) { const l = [...fausses.values()]; out.push({ cle: 'sci-casse', bloc: l[0].bloc, texte: `Unité${l.length > 1 ? 's' : ''} mal écrite${l.length > 1 ? 's' : ''} : ${l.slice(0, 4).map(u => `« ${u.ecrit} » → « ${u.juste} »`).join(', ')}.` }); }
  if (trop.length) out.push({ cle: 'sci-u-cs', bloc: trop[0].bloc, texte: `Incertitude écrite avec trop de chiffres : ${exemples(trop)}. Gardez 1 ou 2 chiffres significatifs pour l’incertitude.` });
  if (rang.length) out.push({ cle: 'sci-rang', bloc: rang[0].bloc, texte: `Valeur et incertitude pas arrondies au même rang : ${exemples(rang)}. La valeur doit avoir le même nombre de décimales que l’incertitude.` });
  if (chiffres.length) out.push({ cle: 'sci-chiffres', bloc: chiffres[0].bloc, texte: `Nombre${chiffres.length > 1 ? 's' : ''} avec beaucoup de chiffres : ${exemples(chiffres)}. Sont-ils tous justifiés par la précision de vos mesures ?` });
  for (const t of tabs.slice(0, 2)) out.push({ cle: 'sci-tab-' + t.bloc, bloc: t.bloc, texte: `Tableau${t.leg ? ` « ${t.leg} »` : ''} : ${t.n} valeur${t.n > 1 ? 's' : ''} avec 7 chiffres significatifs ou plus (ex. ${t.ex}). Arrondissez-les dans le tableur (format des nombres).` });
  axes.forEach((a, i) => i < 3 && out.push({ cle: 'sci-axe-' + i, bloc: a.bloc, texte: a.texte + ' Le titre d’un axe vient de l’en-tête de la colonne du tableur : écrivez par exemple « V (mL) ».' }));
  if (resultats > 0 && !incertitudeVue) out.push({ cle: 'sci-sans-u', texte: 'Aucun résultat n’est accompagné de son incertitude (écriture « valeur ± incertitude »). Est-elle demandée dans ce TP ?' });
  return out;
}
// Rappel affiché avec la relecture (les hypothèses de travail sont dites, pas cachées)
export const CONVENTIONS_RELECTURE = 'Conseils automatiques, sans note : ils peuvent se tromper (grandeur sans unité, par exemple). Conventions utilisées : incertitude écrite avec 1 ou 2 chiffres significatifs, valeur arrondie au même rang ; unités du Système international (mL, mol/L, kg, K).';
