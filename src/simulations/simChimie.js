// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — CHIMIE DES SOLUTIONS POUR LE SOLVEUR GÉNÉRAL
//  Composants, espèces dissoutes, précipités et réactifs versables, construits à partir :
//   - des couples acide-base de simTitrageCatalogue.js (composant = forme la plus basique) ;
//   - des couples d'oxydoréduction, complexes et précipités ci-dessous.
//  Sources (toutes à 25 °C et force ionique nulle sauf « note ») :
//   E°   : D. Harvey, Analytical Chemistry 2.1, annexe 16.13 (Bard, Parsons et Jordan, 1985 ; Milazzo et al., 1978) ;
//   pKs  : annexe 16.10 (Martell et Smith, Critical Stability Constants, vol. 4) ;
//   log β : annexe 16.12 (Martell et Smith, vol. 1-4) ;
//   électrodes de référence : D. Harvey, Analytical Chemistry 2.1, chapitre 11 (ECS saturée +0,2444 V ; Ag/AgCl KCl saturé +0,197 V).
//  Constantes d'oxydoréduction : pour Ox + n e⁻ + m H⁺ ⇌ Red, log K = n·E°/0,05916.
// ════════════════════════════════════════════════════════════════════════════
import { SYSTEMES, ESPECES as ESPECES_AB, formuleForme, indice, charge, LAMBDA_IONS, LAMBDA_FORMES } from './simTitrageCatalogue.js';
import { K_NERNST } from './simEquilibres.js';

export const SOURCES_CHIMIE = {
  E: 'D. Harvey, Analytical Chemistry 2.1, annexe 16.13 (potentiels standard : Bard, Parsons et Jordan, 1985)',
  KS: 'Martell et Smith, Critical Stability Constants, vol. 4, d’après D. Harvey, annexe 16.10',
  B: 'Martell et Smith, Critical Stability Constants, d’après D. Harvey, annexe 16.12',
  REF: 'D. Harvey, Analytical Chemistry 2.1, chapitre 11 (ECS, Ag/AgCl) ; tables usuelles des électrodes de référence (sulfate mercureux)',
};
export const REFERENCES = [
  { id: 'esh', nom: 'électrode standard à hydrogène (ESH)', E: 0 },
  { id: 'ecs', nom: 'électrode au calomel saturée (ECS)', E: 0.2444 },
  { id: 'agcl', nom: 'électrode Ag/AgCl (KCl saturé)', E: 0.197 },
  { id: 'mss', nom: 'électrode au sulfate mercureux (K₂SO₄ saturé)', E: 0.64, note: 'Valeur usuelle des tables d’électrodes de référence ; +0,68 V si l’électrode est remplie d’acide sulfurique 0,5 mol/L : vérifier la notice de l’électrode.' },
];

// ── composants ──
// { id, f (formule), z, nom }
const COMP = new Map();
const comp = (id, f, z, nom) => COMP.set(id, { id, f, z, nom });
comp('H', 'H₃O⁺', 1, 'ion oxonium'); comp('e', 'e⁻', -1, 'électron');
for (const s of SYSTEMES) comp(s.id, formuleForme(s, s.pKas.length), s.z0 - s.pKas.length, (s.noms && s.noms[s.pKas.length]) || s.nom);
[['Na', 'Na⁺', 1, 'ion sodium'], ['K', 'K⁺', 1, 'ion potassium'], ['Cl', 'Cl⁻', -1, 'ion chlorure'], ['NO3', 'NO₃⁻', -1, 'ion nitrate'], ['ClO4', 'ClO₄⁻', -1, 'ion perchlorate'],
  ['Br', 'Br⁻', -1, 'ion bromure'], ['I', 'I⁻', -1, 'ion iodure'],
  ['Ag', 'Ag⁺', 1, 'ion argent'], ['Ca', 'Ca²⁺', 2, 'ion calcium'], ['Mg', 'Mg²⁺', 2, 'ion magnésium'], ['Ba', 'Ba²⁺', 2, 'ion baryum'], ['Pb', 'Pb²⁺', 2, 'ion plomb(II)'],
  ['Zn', 'Zn²⁺', 2, 'ion zinc'], ['Cu', 'Cu²⁺', 2, 'ion cuivre(II)'], ['Ni', 'Ni²⁺', 2, 'ion nickel(II)'], ['Co', 'Co²⁺', 2, 'ion cobalt(II)'],
  ['Fe3', 'Fe³⁺', 3, 'ion fer(III)'], ['Mn2', 'Mn²⁺', 2, 'ion manganèse(II)'], ['Ce3', 'Ce³⁺', 3, 'ion cérium(III)'], ['Cr3', 'Cr³⁺', 3, 'ion chrome(III)'],
].forEach(c => comp(...c));
export const COMPOSANTS = COMP;

// ── espèces dissoutes : { id, f, z, st, logK, src, famille, note } ──
const ESP = [];
const esp = (id, f, st, logK, src, extra = {}) => ESP.push({ id, f, st, logK, src, z: Object.entries(st).reduce((t, [c, a]) => t + a * COMP.get(c).z, 0), ...extra });
esp('H', 'H₃O⁺', { H: 1 }, 0, 'DEF'); esp('OH', 'HO⁻', { H: -1 }, -14, 'DEF');
for (const s of SYSTEMES) { const n = s.pKas.length; for (let k = 0; k <= n; k++) esp(`${s.id}-${k}`, formuleForme(s, k), { [s.id]: 1, ...(n - k ? { H: n - k } : {}) }, s.pKas.slice(k).reduce((a, b) => a + b, 0), s.src, { couple: s.id }); }
for (const c of COMP.values()) if (!['H', 'e'].includes(c.id) && !SYSTEMES.some(s => s.id === c.id)) esp(c.id, c.f, { [c.id]: 1 }, 0, 'DEF');
// oxydoréduction (log K de Ox + n e⁻ (+ m H⁺) ⇌ Red, écrit pour la forme non composant)
const KR = (n, E0) => n * E0 / K_NERNST;
esp('Fe2', 'Fe²⁺', { Fe3: 1, e: 1 }, KR(1, 0.771), 'E', { redox: 'Fe³⁺/Fe²⁺ : E° = 0,771 V', note: 'En milieu sulfurique 1 mol/L, le potentiel formel du couple Fe³⁺/Fe²⁺ est 0,68 V (0,70 V en milieu chlorhydrique 1 mol/L) : sur un vrai titrage, le palier du fer est plus bas que sur la simulation.' });
esp('MnO4', 'MnO₄⁻', { Mn2: 1, H: -8, e: -5 }, -KR(5, 1.51), 'E', { redox: 'MnO₄⁻/Mn²⁺ : E° = 1,51 V' });
esp('Ce4', 'Ce⁴⁺', { Ce3: 1, e: -1 }, -KR(1, 1.72), 'E', { redox: 'Ce⁴⁺/Ce³⁺ : E° = 1,72 V', note: 'En milieu sulfurique 1 mol/L, le potentiel formel est 1,44 V (1,28 V en milieu chlorhydrique 1 mol/L) : complexation non modélisée.' });
esp('Cr2O7', 'Cr₂O₇²⁻', { Cr3: 2, H: -14, e: -6 }, -KR(6, 1.36), 'E', { redox: 'Cr₂O₇²⁻/Cr³⁺ : E° = 1,36 V', note: 'Le modèle ne relie pas l’ion dichromate à l’ion chromate (pas d’équilibre entre eux) : ne pas employer ensemble dichromate et chromate.' });
esp('I3', 'I₃⁻', { I: 3, e: -2 }, -KR(2, 0.536), 'E', { redox: 'I₃⁻/I⁻ : E° = 0,536 V' });
esp('S4O6', 'S₄O₆²⁻', { thiosulfate: 2, e: -2 }, -KR(2, 0.080), 'E', { redox: 'S₄O₆²⁻/S₂O₃²⁻ : E° = 0,080 V' });
// complexes (log β cumulés à partir des log K successifs)
const cumul = ks => ks.reduce((a, k, i) => [...a, (a[i - 1] || 0) + k], []);
const NOTE_EDTA = 'Constante mesurée à 20 °C et force ionique 0,1 mol/L.';
[['Ca', 'CaY²⁻', 10.69], ['Mg', 'MgY²⁻', 8.79], ['Zn', 'ZnY²⁻', 16.50], ['Cu', 'CuY²⁻', 18.80], ['Fe3', 'FeY⁻', 25.1], ['Ni', 'NiY²⁻', 18.62], ['Pb', 'PbY²⁻', 18.04], ['Ba', 'BaY²⁻', 7.86], ['Co', 'CoY²⁻', 16.31], ['Ag', 'AgY³⁻', 7.32]]
  .forEach(([m, f, lb]) => esp(`${m}Y`, f, { [m]: 1, edta: 1 }, lb, 'B', { note: NOTE_EDTA }));
const amines = (m, fm, ks, note) => cumul(ks).forEach((lb, i) => esp(`${m}NH3_${i + 1}`, `${fm}(NH₃)${i ? indice(i + 1) : ''}${charge(COMP.get(m).z)}`, { [m]: 1, ammonium: i + 1 }, lb, 'B', note ? { note } : {}));
amines('Cu', 'Cu', [4.04, 3.43, 2.80, 1.48]); amines('Ag', 'Ag', [3.31, 3.91]); amines('Zn', 'Zn', [2.21, 2.29, 2.36, 2.03]);
amines('Ni', 'Ni', [2.72, 2.17, 1.66, 1.12, 0.67, -0.03]); amines('Co', 'Co', [1.99, 1.51, 0.93, 0.64, 0.06, -0.73], 'Constantes mesurées à 20 °C.');
// complexes hydroxo : M + i HO⁻ ⇌ M(OH)i (log β de la table, affiché tel quel), écrits avec H⁺ pour le calcul : log K = log β − 14·i
// Fer(III) : la table range 12,1 dans la colonne K₃, mais 11,81 + 10,5 + 12,1 = 34,4 est le log β₄ connu de Fe(OH)₄⁻ (relecture du 17 déc.) :
// dans le doute, Fe(OH)₃ dissous n'est pas modélisé.
[['Fe3', [11.81, 10.5], ['FeOH²⁺', 'Fe(OH)₂⁺']], ['Pb', [6.3, 4.6, 3.0], ['PbOH⁺', 'Pb(OH)₂', 'Pb(OH)₃⁻']], ['Zn', [5.0], ['ZnOH⁺']]]
  .forEach(([m, ks, fs]) => cumul(ks).forEach((lb, i) => esp(`${m}OH_${i + 1}`, fs[i], { [m]: 1, H: -(i + 1) }, lb - 14 * (i + 1), 'B', { constante: `log β = ${String(Number(lb.toFixed(2))).replace('.', ',')} (avec HO⁻)` })));
esp('FeSCN', 'FeSCN²⁺', { Fe3: 1, thiocyanate: 1 }, 3.02, 'B');
cumul([1.48, 0.65]).forEach((lb, i) => esp(`FeCl_${i + 1}`, i ? 'FeCl₂⁺' : 'FeCl²⁺', { Fe3: 1, Cl: i + 1 }, lb, 'B'));
esp('AgCN2', 'Ag(CN)₂⁻', { Ag: 1, hcn: 2 }, 20.48, 'B');
export const ESPECES_SOL = ESP;
export const espSol = id => ESP.find(e => e.id === id);

// ── précipités : produit de solubilité écrit avec les espèces dissoutes, puis converti en composants ──
// ions : [[idEspece, ν]…], oh : nombre d'ions HO⁻ ; condition : log(Π c^ν · [HO⁻]^oh) = −pKs
const SOL = [];
function solide(id, f, ions, oh, pKs, extra = {}) {
  const st = {}; let logKs = -pKs + 14 * oh;
  for (const [ide, nu] of ions) { const e = espSol(ide); logKs -= nu * e.logK; for (const [c, a] of Object.entries(e.st)) st[c] = (st[c] || 0) + nu * a; }
  if (oh) st.H = (st.H || 0) - oh;
  for (const c of Object.keys(st)) if (!st[c]) delete st[c];
  SOL.push({ id, f, st, logKs, pKs, src: 'KS', ...extra });
}
solide('AgCl', 'AgCl(s)', [['Ag', 1], ['Cl', 1]], 0, 9.74);
solide('AgBr', 'AgBr(s)', [['Ag', 1], ['Br', 1]], 0, 12.3);
solide('AgI', 'AgI(s)', [['Ag', 1], ['I', 1]], 0, 16.08);
solide('AgSCN', 'AgSCN(s)', [['Ag', 1], ['thiocyanate-1', 1]], 0, 11.97);
solide('Ag2CrO4', 'Ag₂CrO₄(s)', [['Ag', 2], ['chromate-2', 1]], 0, 11.92, { couleur: 'rouge brique' });
solide('Ag2O', 'Ag₂O(s)', [['Ag', 2]], 2, 15.42);
solide('BaSO4', 'BaSO₄(s)', [['Ba', 1], ['sulfate-1', 1]], 0, 9.96);
solide('PbSO4', 'PbSO₄(s)', [['Pb', 1], ['sulfate-1', 1]], 0, 7.79);
solide('CaC2O4', 'CaC₂O₄(s)', [['Ca', 1], ['oxalique-2', 1]], 0, 7.9, { note: 'pKs mesuré à 20 °C et force ionique 0,1 mol/L.' });
solide('CaF2', 'CaF₂(s)', [['Ca', 1], ['hf-1', 2]], 0, 10.41);
solide('CaCO3', 'CaCO₃(s) (calcite)', [['Ca', 1], ['carbonique-2', 1]], 0, 8.35);
solide('BaCO3', 'BaCO₃(s)', [['Ba', 1], ['carbonique-2', 1]], 0, 8.3);
solide('PbI2', 'PbI₂(s)', [['Pb', 1], ['I', 2]], 0, 8.1);
solide('CaOH2', 'Ca(OH)₂(s)', [['Ca', 1]], 2, 5.19);
solide('MgOH2', 'Mg(OH)₂(s)', [['Mg', 1]], 2, 11.15);
solide('CuOH2', 'Cu(OH)₂(s)', [['Cu', 1]], 2, 19.32);
solide('ZnOH2', 'Zn(OH)₂(s)', [['Zn', 1]], 2, 15.52, { note: 'Forme amorphe. Sa redissolution en ion zincate en milieu très basique n’est pas modélisée (constantes jugées peu fiables par la table).' });
solide('NiOH2', 'Ni(OH)₂(s)', [['Ni', 1]], 2, 15.2);
solide('CoOH2', 'Co(OH)₂(s)', [['Co', 1]], 2, 14.9);
solide('PbO', 'PbO(s)', [['Pb', 1]], 2, 15.1, { couleur: 'jaune', note: 'Équilibre de la table : PbO + H₂O ⇌ Pb²⁺ + 2 HO⁻.' });
solide('FeOH3', 'Fe(OH)₃(s)', [['Fe3', 1]], 3, 38.8);
solide('FeOH2', 'Fe(OH)₂(s)', [['Fe2', 1]], 2, 15.1);
solide('MnOH2', 'Mn(OH)₂(s)', [['Mn2', 1]], 2, 12.8);
export const SOLIDES = SOL;

// ── réactifs versables : { id, formule, nom, famille, T: {composant: coefficient}, src } ──
const REA = [];
// les espèces acide-base existantes
const ION = { 'Na⁺': 'Na', 'K⁺': 'K', 'Cl⁻': 'Cl', 'NO₃⁻': 'NO3', 'ClO₄⁻': 'ClO4' };
for (const e of ESPECES_AB) {
  const T = {}; const add = (c, a) => { T[c] = (T[c] || 0) + a; };
  if (e.parts.hFort) add('H', e.parts.hFort);
  for (const i of e.parts.ions) add(ION[i.f], i.n);
  for (const s of e.parts.sys) { const sy = SYSTEMES.find(x => x.id === s.id); add(s.id, 1); if (sy.pKas.length - s.k) add('H', sy.pKas.length - s.k); }
  REA.push({ id: e.id, formule: e.formule, nom: e.nom, famille: e.famille, T, src: e.src });
}
const rea = (id, formule, nom, famille, T) => REA.push({ id, formule, nom, famille, T });
const SELS = 'Sels et ions métalliques', OXRED = 'Oxydants et réducteurs';
rea('nacl', 'NaCl', 'chlorure de sodium', SELS, { Na: 1, Cl: 1 });
rea('kcl', 'KCl', 'chlorure de potassium', SELS, { K: 1, Cl: 1 });
rea('kbr', 'KBr', 'bromure de potassium', SELS, { K: 1, Br: 1 });
rea('ki', 'KI', 'iodure de potassium', SELS, { K: 1, I: 1 });
rea('agno3', 'AgNO₃', 'nitrate d’argent', SELS, { Ag: 1, NO3: 1 });
rea('cacl2', 'CaCl₂', 'chlorure de calcium', SELS, { Ca: 1, Cl: 2 });
rea('mgcl2', 'MgCl₂', 'chlorure de magnésium', SELS, { Mg: 1, Cl: 2 });
rea('mgso4', 'MgSO₄', 'sulfate de magnésium', SELS, { Mg: 1, sulfate: 1 });
rea('bacl2', 'BaCl₂', 'chlorure de baryum', SELS, { Ba: 1, Cl: 2 });
rea('pbno3', 'Pb(NO₃)₂', 'nitrate de plomb(II)', SELS, { Pb: 1, NO3: 2 });
rea('znso4', 'ZnSO₄', 'sulfate de zinc', SELS, { Zn: 1, sulfate: 1 });
rea('cuso4', 'CuSO₄', 'sulfate de cuivre(II)', SELS, { Cu: 1, sulfate: 1 });
rea('niso4', 'NiSO₄', 'sulfate de nickel(II)', SELS, { Ni: 1, sulfate: 1 });
rea('cocl2', 'CoCl₂', 'chlorure de cobalt(II)', SELS, { Co: 1, Cl: 2 });
rea('feno3', 'Fe(NO₃)₃', 'nitrate de fer(III)', SELS, { Fe3: 1, NO3: 3 });
rea('fecl3', 'FeCl₃', 'chlorure de fer(III)', SELS, { Fe3: 1, Cl: 3 });
rea('alunfer', 'NH₄Fe(SO₄)₂', 'alun ferrique (sulfate de fer(III) et d’ammonium)', SELS, { Fe3: 1, ammonium: 1, H: 1, sulfate: 2 });
rea('mnso4', 'MnSO₄', 'sulfate de manganèse(II)', SELS, { Mn2: 1, sulfate: 1 });
rea('feso4', 'FeSO₄', 'sulfate de fer(II)', OXRED, { Fe3: 1, e: 1, sulfate: 1 });
rea('selmohr', '(NH₄)₂Fe(SO₄)₂', 'sel de Mohr (sulfate de fer(II) et d’ammonium)', OXRED, { Fe3: 1, e: 1, ammonium: 2, H: 2, sulfate: 2 });
rea('kmno4', 'KMnO₄', 'permanganate de potassium', OXRED, { K: 1, Mn2: 1, H: -8, e: -5 });
rea('k2cr2o7', 'K₂Cr₂O₇', 'dichromate de potassium', OXRED, { K: 2, Cr3: 2, H: -14, e: -6 });
rea('cerium4', 'Ce(SO₄)₂', 'sulfate de cérium(IV)', OXRED, { Ce3: 1, e: -1, sulfate: 2 });
rea('diiode', 'I₃⁻ (KI₃)', 'diiode dissous dans l’iodure de potassium (ion triiodure)', OXRED, { K: 1, I: 3, e: -2 });
export const REACTIFS = REA;
export const reactif = id => REA.find(r => r.id === id);
// neutralité électrique d'un réactif (charges des composants, e⁻ compris) : vérifiée par les tests
export const chargeReactif = r => Object.entries(r.T).reduce((t, [c, a]) => t + a * COMP.get(c).z, 0);

// ── conductivités ioniques molaires (par charge) des espèces dissoutes, quand elles sont sourcées ──
export const LAMBDA_ESPECES = (() => {
  const m = { H: LAMBDA_IONS['H₃O⁺'], OH: LAMBDA_IONS['HO⁻'], Na: LAMBDA_IONS['Na⁺'], K: LAMBDA_IONS['K⁺'], Cl: LAMBDA_IONS['Cl⁻'], NO3: LAMBDA_IONS['NO₃⁻'] };
  for (const [k, v] of Object.entries(LAMBDA_FORMES)) m[k] = v;
  // relevé aqion.de : Vanýsek (V) ou PhreeqC (P)
  Object.assign(m, { Ag: { lam: 61.9, src: 'V' }, Ca: { lam: 59.6, src: 'P' }, Mg: { lam: 53.0, src: 'P' }, Ba: { lam: 63.7, src: 'P' }, Pb: { lam: 71.0, src: 'P' },
    Zn: { lam: 53.7, src: 'P' }, Cu: { lam: 55.0, src: 'P' }, Co: { lam: 55.0, src: 'V' }, Fe3: { lam: 68.0, src: 'V' }, Fe2: { lam: 54.0, src: 'P' }, Mn2: { lam: 51.7, src: 'P' },
    MnO4: { lam: 61.3, src: 'V' }, Br: { lam: 75.5, src: 'P' }, I: { lam: 76.8, src: 'P' }, 'chromate-2': { lam: 85.0, src: 'V' } });
  return m;
})();
