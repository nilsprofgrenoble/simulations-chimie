// Modèle de la simulation 354 « Quel type de réaction, et où ça réagit ? » (1re STL, SPCL, Chimie et développement durable : réactions de synthèse).
// Capacités : déterminer le type d’une réaction (substitution, addition, élimination, acide-base) à partir des structures ; identifier les sites nucléophiles et électrophiles ;
// écrire l’équation d’une hydrogénation. Les molécules sont dessinées en formule topologique (les C et les H liés aux C ne sont pas écrits) ; coordonnées en longueur de liaison.
const R3 = 0.87;
export const fr = (x, d = 1) => x.toFixed(d).replace('.', ',');
export const TYPES = { sub: 'substitution', add: 'addition', eli: 'élimination', ab: 'acide-base' };
export const IDT = ['sub', 'add', 'eli', 'ab'];
export const REGLES = {
  sub: 'Un atome ou un groupe d’atomes est remplacé par un autre : deux réactifs, deux produits.',
  add: 'Deux réactifs s’additionnent : un seul produit, et une liaison double (C=C ou C=O) devient simple.',
  eli: 'Une petite molécule (H₂O, HBr…) est éliminée : un réactif donne un alcène et une petite molécule.',
  ab: 'Un ion H⁺ passe d’un acide à une base : on ne casse que la liaison avec H.',
};
const zig = (n, x0 = 0, y0 = 0) => Array.from({ length: n }, (_, i) => [x0 + R3 * i, y0 + (i % 2 ? 0 : 0.5)]);
const C = ([x, y]) => ['C', x, y];
const hexa = (dx = 0, dy = 0) => Array.from({ length: 6 }, (_, k) => [dx + Math.cos(((90 + 60 * k) * Math.PI) / 180), dy - Math.sin(((90 + 60 * k) * Math.PI) / 180)]);
const chaine = n => Array.from({ length: n - 1 }, (_, i) => [i, i + 1, 1]);
const Z4 = zig(4), Z3 = zig(3), Z5 = zig(5), H6 = hexa(0, 0);
// atom : [symbole, x, y, options] ; options : lab (texte affiché), q (charge), lp (nombre de doublets non liants dessinés)
export const MOLS = {
  brop: { nom: '1-bromopropane', sd: 'CH₃CH₂CH₂Br', f: { C: 3, H: 7, Br: 1 }, q: 0, atoms: [...Z3.map(C), ['Br', Z4[3][0], Z4[3][1], { lp: 3 }]], bonds: [...chaine(4)] },
  ho: { nom: 'ion hydroxyde', sd: 'HO⁻', f: { H: 1, O: 1 }, q: -1, atoms: [['O', 0, 0, { lab: 'HO', q: -1, lp: 3, pos: 'ion' }]], bonds: [] },
  iodure: { nom: 'ion iodure', sd: 'I⁻', f: { I: 1 }, q: -1, atoms: [['I', 0, 0, { q: -1, lp: 4, pos: 'ion' }]], bonds: [] },
  bromure: { nom: 'ion bromure', sd: 'Br⁻', f: { Br: 1 }, q: -1, atoms: [['Br', 0, 0, { q: -1, lp: 4, pos: 'ion' }]], bonds: [] },
  propoh: { nom: 'propan-1-ol', sd: 'CH₃CH₂CH₂OH', f: { C: 3, H: 8, O: 1 }, q: 0, atoms: [...Z3.map(C), ['O', Z4[3][0], Z4[3][1], { lab: 'OH', lp: 2 }]], bonds: [...chaine(4)] },
  iodoprop: { nom: '1-iodopropane', sd: 'CH₃CH₂CH₂I', f: { C: 3, H: 7, I: 1 }, q: 0, atoms: [...Z3.map(C), ['I', Z4[3][0], Z4[3][1], { lp: 3 }]], bonds: [...chaine(4)] },
  propene: { nom: 'propène', sd: 'CH₃CH=CH₂', f: { C: 3, H: 6 }, q: 0, atoms: Z3.map(C), bonds: [[0, 1, 2], [1, 2, 1]] },
  propane: { nom: 'propane', sd: 'CH₃CH₂CH₃', f: { C: 3, H: 8 }, q: 0, atoms: Z3.map(C), bonds: [[0, 1, 1], [1, 2, 1]] },
  h2: { nom: 'dihydrogène', sd: 'H₂', f: { H: 2 }, q: 0, atoms: [['H', 0, 0.25], ['H', 1, 0.25]], bonds: [[0, 1, 1]] },
  ethanal: { nom: 'éthanal', sd: 'CH₃CHO', f: { C: 2, H: 4, O: 1 }, q: 0, atoms: [['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 2 }]], bonds: [[0, 1, 1], [1, 2, 2]] },
  ethanol: { nom: 'éthanol', sd: 'CH₃CH₂OH', f: { C: 2, H: 6, O: 1 }, q: 0, atoms: [['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lab: 'OH', lp: 2 }]], bonds: [[0, 1, 1], [1, 2, 1]] },
  pentanone: { nom: 'pentan-3-one', sd: 'CH₃CH₂COCH₂CH₃', f: { C: 5, H: 10, O: 1 }, q: 0, atoms: [...Z5.map(C), ['O', Z5[2][0], 1.5, { lp: 2 }]], bonds: [...chaine(5), [2, 5, 2]] },
  pentanol: { nom: 'pentan-3-ol', sd: 'CH₃CH₂CH(OH)CH₂CH₃', f: { C: 5, H: 12, O: 1 }, q: 0, atoms: [...Z5.map(C), ['O', Z5[2][0], 1.5, { lab: 'OH', lp: 2 }]], bonds: [...chaine(5), [2, 5, 1]] },
  bromoprop2: { nom: '2-bromopropane', sd: 'CH₃CHBrCH₃', f: { C: 3, H: 7, Br: 1 }, q: 0, atoms: [...Z3.map(C), ['Br', Z3[1][0], -1, { lp: 3 }]], bonds: [[0, 1, 1], [1, 2, 1], [1, 3, 1]] },
  h2o: { nom: 'eau', sd: 'H₂O', f: { H: 2, O: 1 }, q: 0, atoms: [['O', 0, 0, { lab: 'H₂O', lp: 2, pos: 'ion' }]], bonds: [] },
  cyclohexanol: { nom: 'cyclohexanol', sd: 'C₆H₁₁OH', f: { C: 6, H: 12, O: 1 }, q: 0, atoms: [...H6.map(C), ['O', 0, -2, { lab: 'OH', lp: 2 }]], bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1], [0, 6, 1]] },
  cyclohexene: { nom: 'cyclohexène', sd: 'C₆H₁₀', f: { C: 6, H: 10 }, q: 0, atoms: H6.map(C), bonds: [[0, 1, 2], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1]] },
  acide: { nom: 'acide éthanoïque', sd: 'CH₃COOH', f: { C: 2, H: 4, O: 2 }, q: 0, atoms: [['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 2 }], ['O', R3, -1, { lab: 'OH', lp: 2 }]], bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] },
  ethanoate: { nom: 'ion éthanoate', sd: 'CH₃COO⁻', f: { C: 2, H: 3, O: 2 }, q: -1, atoms: [['C', 0, 0.5], ['C', R3, 0], ['O', 2 * R3, 0.5, { lp: 2 }], ['O', R3, -1, { lp: 3, q: -1 }]], bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] },
};
// sites : nuc / elec = [molécule, indice d’atome] ; marq = liaisons cassées (réactifs) ou formées (produits) { molécule : [indices de liaison] }
export const REACTIONS = {
  s1: { type: 'sub', reactifs: ['ho', 'brop'], produits: ['propoh', 'bromure'], nuc: ['ho', 0], elec: ['brop', 2], partant: ['brop', 3], cassees: { brop: [2] }, formees: { propoh: [2] }, cat: '',
    bilan: 'Le groupe OH remplace l’atome de brome.' },
  s2: { type: 'sub', reactifs: ['iodure', 'brop'], produits: ['iodoprop', 'bromure'], nuc: ['iodure', 0], elec: ['brop', 2], partant: ['brop', 3], cassees: { brop: [2] }, formees: { iodoprop: [2] }, cat: '',
    bilan: 'L’atome d’iode remplace l’atome de brome.' },
  a1: { type: 'add', reactifs: ['propene', 'h2'], produits: ['propane'], cassees: { propene: [0], h2: [0] }, formees: {}, cat: 'Pd/C', bilan: 'H₂ s’additionne sur la liaison double C=C : il ne reste que des liaisons simples.' },
  a2: { type: 'add', reactifs: ['ethanal', 'h2'], produits: ['ethanol'], cassees: { ethanal: [1], h2: [0] }, formees: {}, cat: 'Pd/C', bilan: 'H₂ s’additionne sur la liaison double C=O : l’aldéhyde donne un alcool.' },
  a3: { type: 'add', reactifs: ['pentanone', 'h2'], produits: ['pentanol'], cassees: { pentanone: [4], h2: [0] }, formees: {}, cat: 'Pd/C', bilan: 'H₂ s’additionne sur la liaison double C=O : la cétone donne un alcool.' },
  e1: { type: 'eli', reactifs: ['bromoprop2', 'ho'], produits: ['propene', 'h2o', 'bromure'], cassees: { bromoprop2: [2] }, formees: { propene: [0] }, cat: '', bilan: 'H et Br partent de deux carbones voisins : une liaison double C=C apparaît.' },
  e2: { type: 'eli', reactifs: ['cyclohexanol'], produits: ['cyclohexene', 'h2o'], cassees: { cyclohexanol: [6] }, formees: { cyclohexene: [0] }, cat: 'H⁺', bilan: 'H et OH partent de deux carbones voisins : l’eau est éliminée et C=C apparaît.' },
  b1: { type: 'ab', reactifs: ['ho', 'acide'], produits: ['h2o', 'ethanoate'], nuc: ['ho', 0], elec: ['acide', 3], cassees: {}, formees: {}, cat: '', bilan: 'L’ion H⁺ de l’acide est transféré à HO⁻ : on forme l’eau et l’ion éthanoate.' },
};
export const IDR = Object.keys(REACTIONS);
export const M_AT = { C: 12.01, H: 1.01, O: 16.0, Br: 79.9, I: 126.9 };
export const masseM = k => Object.entries(MOLS[k].f).reduce((s, [e, n]) => s + n * M_AT[e], 0);
export const equation = r => `${REACTIONS[r].reactifs.map(k => MOLS[k].sd).join(' + ')} → ${REACTIONS[r].produits.map(k => MOLS[k].sd).join(' + ')}`;
const bilanAtomes = ks => { const t = {}; let q = 0; ks.forEach(k => { for (const [e, n] of Object.entries(MOLS[k].f)) t[e] = (t[e] || 0) + n; q += MOLS[k].q; }); return { t, q }; };
export const equilibre = r => { const a = bilanAtomes(REACTIONS[r].reactifs), b = bilanAtomes(REACTIONS[r].produits); return a.q === b.q && Object.keys({ ...a.t, ...b.t }).every(e => (a.t[e] || 0) === (b.t[e] || 0)); };
export const IDS_DEFI_SITES = ['s1', 's2', 'b1'];
const tire = t => t[Math.floor(Math.random() * t.length)];
export const tirageType = () => { const r = tire(IDR); return { r, type: REACTIONS[r].type }; };
export const AIDE_TYPE = { sub: REGLES.sub, add: REGLES.add, eli: REGLES.eli, ab: REGLES.ab };
export const diagType = (d, rep) => {
  if (rep === d.type) return { ok: true, msg: `Correct : c’est une ${TYPES[d.type]}. ${REGLES[d.type]}` };
  const n = REACTIONS[d.r];
  let msg = `Ce n’est pas une ${TYPES[rep]}. `;
  if (rep === 'add' && n.produits.length > 1) msg += 'Une addition donne un seul produit : ici il y en a plusieurs.';
  else if (rep === 'sub' && n.produits.length === 1) msg += 'Une substitution donne deux produits : ici un seul se forme.';
  else if (rep === 'eli' && n.reactifs.length === 2 && n.type !== 'eli') msg += 'Une élimination part d’un réactif qui libère une petite molécule : ici deux espèces réagissent.';
  else msg += `Relisez la règle : ${REGLES[rep]}`;
  return { ok: false, msg };
};
// défi « sites » : le réactif nucléophile et le site électrophile
export const SITES_TEXTE = { s1: ['l’ion hydroxyde HO⁻', 'le carbone lié au brome'], s2: ['l’ion iodure I⁻', 'le carbone lié au brome'], b1: ['l’ion hydroxyde HO⁻', 'l’hydrogène du groupe OH de l’acide'] };
export const tirageSites = () => { const r = tire(IDS_DEFI_SITES), [nuc, elec] = SITES_TEXTE[r]; const autres = Object.values(SITES_TEXTE).flat().filter(x => x !== elec); return { r, nuc, elec, autres }; };
