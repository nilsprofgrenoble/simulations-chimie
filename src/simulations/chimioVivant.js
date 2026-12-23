// Molécules « vivantes » de la chimiosélectivité (BTS) : la molécule à deux groupes au centre, le réactif en dessous.
// Un hydrure apporte H⁻ (sur le carbone du C=O), le solvant ou l’hydrolyse apporte H⁺ (sur l’oxygène).
import { molecule, ranger } from "./molVivanteModele.js";

const BLEU = '#1d4ed8', ORANGE = '#ea580c', Y_REAC = 2.6;
const O2 = (id, x, y) => [id, 'O', x, y, { lp: 2, lpA: [180, 0] }];
const R = (id, x, lab, v = 1) => [id, 'R', x, 0, { lab, v }];

// ── 4-oxopentanoate d’éthyle et hex-5-én-2-one : CH₃–C(A)(=O)–CH₂CH₂– … ──
function cetone(lourds, liens, reduit) {
  lourds.push(R('Me', 0, 'CH₃'), ['Ca', 'C', 1.2, 0], R('Ch', 2.45, 'C₂H₄', 2), O2('Oa', 1.2, -1.15));
  liens.push(['Me', 'Ca', 1], ['Ca', 'Ch', 1], ['Ca', 'Oa', reduit ? 1 : 2]);
  if (reduit) { lourds.push(['Ha', 'H', 1.2, 0.85], ['Hoa', 'H', 0.45, -1.35]); liens.push(['Ca', 'Ha', 1], ['Oa', 'Hoa', 1]); }
}
function cetoester(nom, { a, b }) {
  const L = [], B = [];
  cetone(L, B, a);
  L.push(['Cb', 'C', 3.75, 0], O2('Ob', 3.75, -1.15)); B.push(['Ch', 'Cb', 1], ['Cb', 'Ob', b ? 1 : 2]);
  if (!b) { L.push(['Oe', 'O', 4.95, 0, { lp: 2, lpA: [-90, 90] }], R('Et', 6.15, 'C₂H₅')); B.push(['Cb', 'Oe', 1], ['Oe', 'Et', 1]); }
  else { L.push(['Hb1', 'H', 3.75, 0.85], ['Hb2', 'H', 4.55, 0], ['Hob', 'H', 4.5, -1.35]); B.push(['Cb', 'Hb1', 1], ['Cb', 'Hb2', 1], ['Ob', 'Hob', 1]); }
  return molecule({ nom, abs: [0, 0], lourds: L, liaisons: B });
}
function alcenone(nom, { a, b }) {
  const L = [], B = [];
  cetone(L, B, a);
  L.push(['C5', 'C', 3.75, 0, { h: b ? ['H5', 'H5p'] : ['H5'], hA: b ? [90, -90] : [90] }], ['C6', 'C', 5.05, 0, { h: b ? ['H6', 'H6p', 'H6q'] : ['H6', 'H6p'], hA: b ? [90, -90, 0] : [-45, 45] }]);
  B.push(['Ch', 'C5', 1], ['C5', 'C6', b ? 1 : 2]);
  return molecule({ nom, abs: [0, 0], lourds: L, liaisons: B });
}
const hydrures = n => molecule({ nom: 'H⁻ (hydrure)', abs: [-1.2, Y_REAC], lourds: Array.from({ length: n }, (_, i) => [`Hm${i}`, 'H', i * 0.85, 0, { q: -1, qA: -90 }]) });
const protons = n => molecule({ nom: 'H⁺', abs: [n === 1 ? 1.4 : 2, Y_REAC], lourds: Array.from({ length: n }, (_, i) => [`Hp${i}`, 'H', i * 0.85, 0, { q: 1, qA: -90 }]) });
const ethanol = () => molecule({ nom: 'éthanol', abs: [2.2, Y_REAC], lourds: [R('Et', 0, 'C₂H₅'), ['Oe', 'O', 1.15, 0, { lp: 2, lpA: [-90, 90], h: ['Hoe'], hA: [0] }]], liaisons: [['Et', 'Oe', 1]] });
const h2 = () => molecule({ nom: 'H₂', abs: [0, Y_REAC], lourds: [['H1', 'H', 0, 0], ['H2', 'H', 0.9, 0]], liaisons: [['H1', 'H2', 1]] });

// ── 4-aminophénol ──
function aminophenol(nom, { n, o }) {
  const L = [['O', 'O', 0, 0, { lp: 2, lpA: [-90, 90] }], R('Ar', 1.25, 'C₆H₄', 2), ['N', 'N', 2.5, 0, { lp: 1, lpA: [-90], h: n ? ['Hn'] : ['Hn', 'Hn2'], hA: n ? [90] : [90, 0] }]];
  const B = [['O', 'Ar', 1], ['Ar', 'N', 1]];
  if (!o) { L.push(['Ho', 'H', -0.85, 0]); B.push(['O', 'Ho', 1]); }
  if (n) { L.push(['C1', 'C', 3.65, 0], O2('O1', 3.65, -1.15), R('M1', 4.85, 'CH₃')); B.push(['N', 'C1', 1], ['C1', 'O1', 2], ['C1', 'M1', 1]); }
  if (o) { L.push(['C2', 'C', -1.15, 0], O2('O2', -1.15, -1.15), R('M2', -2.35, 'CH₃')); B.push(['O', 'C2', 1], ['C2', 'O2', 2], ['C2', 'M2', 1]); }
  return molecule({ nom, abs: [0, 0], lourds: L, liaisons: B });
}
// anhydride éthanoïque CH₃CO–O–COCH₃ ; k = 1 ou 2 (excès)
function anhydride(k, x, y) {
  const s = k === 1 ? '' : 'b';
  return molecule({ nom: 'anhydride éthanoïque', abs: [x, y], lourds: [R(`M${k}`, 0, 'CH₃'), [`C${k}`, 'C', 1.15, 0], O2(`O${k}`, 1.15, -1.1), [`Ox${s}`, 'O', 2.3, 0, { lp: 2, lpA: [-90, 90] }], [`Cx${k}`, 'C', 3.45, 0], O2(`Oy${k}`, 3.45, -1.1), R(`Mx${k}`, 4.6, 'CH₃')],
    liaisons: [[`M${k}`, `C${k}`, 1], [`C${k}`, `O${k}`, 2], [`C${k}`, `Ox${s}`, 1], [`Ox${s}`, `Cx${k}`, 1], [`Cx${k}`, `Oy${k}`, 2], [`Cx${k}`, `Mx${k}`, 1]] });
}
function acide(k, x, y, h) {
  const s = k === 1 ? '' : 'b';
  return molecule({ nom: 'acide éthanoïque', abs: [x, y], lourds: [[`Ox${s}`, 'O', 0, 0, { lp: 2, lpA: [-90, 90], h: [h], hA: [180] }], [`Cx${k}`, 'C', 1.15, 0], O2(`Oy${k}`, 1.15, -1.1), R(`Mx${k}`, 2.3, 'CH₃')],
    liaisons: [[`Ox${s}`, `Cx${k}`, 1], [`Cx${k}`, `Oy${k}`, 2], [`Cx${k}`, `Mx${k}`, 1]] });
}

// Scène d’un couple (molécule, réactif). eff : groupes transformés (bilan) ; renvoie null si rien ne réagit (scène d’attente)
export function sceneChimio(sub, re, touches, pourquoi = '') {
  const a = touches.includes('A'), b = touches.includes('B');
  let reactifs, produits, fleches = [], cat, att;
  const hydr = sub !== 'aminophenol' && (re === 'NaBH4' || re === 'LiAlH4');
  if (sub === 'aminophenol') {
    const depart = aminophenol('4-aminophénol', { n: false, o: false });
    cat = re === 'Ac2O' ? '1 équivalent, eau, 25 °C' : 'excès, pyridine, 80 °C';
    if (re === 'Ac2O') {
      reactifs = [depart, anhydride(1, 0.4, Y_REAC)];
      produits = [aminophenol('paracétamol', { n: true, o: false }), acide(1, 0.4, Y_REAC, 'Hn2')];
      fleches = [{ de: { lp: 'N' }, a: { at: 'C1' }, dc: -0.8 }];
    } else {
      reactifs = [depart, anhydride(1, 0.4, Y_REAC), anhydride(2, 0.4, Y_REAC + 2.1)];
      produits = [aminophenol('produit diacétylé', { n: true, o: true }), acide(1, -2.2, Y_REAC, 'Hn2'), acide(2, 2.2, Y_REAC, 'Ho')];
      fleches = [{ de: { lp: 'N' }, a: { at: 'C1' }, dc: -0.8 }, { de: { lp: 'O' }, a: { at: 'C2' }, dc: -0.8 }];
    }
    att = 'C1';
  } else {
    const fab = sub === 'cetoester' ? cetoester : alcenone, nom = sub === 'cetoester' ? '4-oxopentanoate d’éthyle' : 'hex-5-én-2-one';
    const depart = fab(nom, {}), arrivee = fab('produit', { a, b });
    if (hydr) {
      cat = re === 'NaBH4' ? 'NaBH₄, éthanol, 0 °C' : 'LiAlH₄, puis hydrolyse';
      const n = 1 + (b ? 2 : 0); // cétone : 1 H⁻ ; ester : 2 H⁻
      reactifs = [depart, hydrures(n), protons(b ? 3 : 1)];
      produits = [arrivee];
      if (b) produits.push(ethanol());
      fleches = [{ de: { at: 'Hm0' }, a: { at: 'Ca' }, dc: -0.5 }, { de: { l: ['Ca', 'Oa'] }, a: { at: 'Oa' }, dc: -0.7 }];
      att = 'Hm0';
    } else {
      cat = 'H₂ sur Pd/C, 1 bar, 25 °C';
      reactifs = [depart, h2()];
      produits = b ? [arrivee] : [fab(nom, {}), h2()];
      att = 'H1';
    }
  }
  // renommage des H apportés selon la place qu’ils prennent dans le produit
  const places = sub === 'aminophenol' ? {} : sub === 'cetoester' ? { Hm0: 'Ha', Hp0: 'Hoa', Hm1: 'Hb1', Hm2: 'Hb2', Hp1: 'Hob', Hp2: 'Hoe' } : { Hm0: 'Ha', Hp0: 'Hoa', H1: 'H5p', H2: 'H6q' };
  const renomme = m => {
    const n = id => places[id] || id;
    return { ...m, atomes: Object.fromEntries(Object.values(m.atomes).map(x => [n(x.id), { ...x, id: n(x.id) }])), liens: m.liens.map(([i, j, o]) => [n(i), n(j), o]) };
  };
  const rien = !a && !b;
  if (!rien) reactifs = reactifs.map(renomme);
  const d = { reactifs, produits: rien ? reactifs : produits, fleches: fleches.map(f => ({ ...f, de: ren(f.de, places) })), cat, cadre: sub === 'aminophenol' ? [-1.6, re === 'Ac2O' ? 3.1 : 5.1] : [-2.45, 3], formeTard: true,
    mobile: 1, attaquant: rien ? att : places[att] || att, cible: sub === 'aminophenol' ? 'N' : re === 'H2Pd' ? 'Ch' : 'Ca', approche: sub === 'aminophenol' ? [0.9, 1.9] : re === 'H2Pd' ? [1.3, 1.4] : [0, 1.3],
    sansNoms: true, etapes: ['Molécule à deux groupes et réactif', rien ? 'Rien ne se passe' : 'La réaction', rien ? 'Aucune transformation' : 'Produits'] };
  if (sub === 'aminophenol') d.legendes = [['O', 'phénol', -1.1, BLEU], ['N', 'amine', -1.1, ORANGE]];
  else d.legendes = [['Ca', 'cétone', -2.05, BLEU], sub === 'cetoester' ? ['Cb', 'ester', -2.05, ORANGE] : ['C5', 'alcène', -1.55, ORANGE]];
  // réactif lâché près d’un groupe : il réagit si ce groupe est transformé, sinon on explique pourquoi
  const [xa, xb] = sub === 'aminophenol' ? [-0.0, 2.5] : sub === 'cetoester' ? [1.2, 3.75] : [1.2, 4.4];
  const centre = ranger(d.reactifs).pos[sub === 'aminophenol' ? 'O' : 'Ca'].x - (sub === 'aminophenol' ? 0 : 1.2);
  d.viser = (x, y) => {
    const X = x - centre, g = Math.abs(X - xa) < Math.abs(X - xb) ? 'A' : 'B';
    if (Math.min(Math.abs(X - xa), Math.abs(X - xb)) > 1.3 || Math.abs(y) > 1.9) return { msg: 'Amenez le réactif sur l’un des deux groupes fonctionnels.' };
    return touches.includes(g) ? { id: g } : { msg: `Ce groupe n’est pas transformé. ${pourquoi}` };
  };
  return d;
}
const ren = (e, places) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, Array.isArray(v) ? v.map(i => places[i] || i) : places[v] || v]));

