// Molécules « vivantes » de la simulation 354 : mêmes atomes (mêmes identifiants) avant et après, pour que l’œil suive chacun d’eux.
import { molecule } from "./molVivanteModele.js";

export const Z = i => [0.87 * i, i % 2 ? -0.25 : 0.25];
export const L = (id, el, p, o) => [id, el, p[0], p[1], o];
export const chaine = ids => ids.slice(1).map((b, i) => [ids[i], b, 1]);

const ho = molecule({ nom: 'ion hydroxyde', lourds: [['Ob', 'O', 0, 0, { h: ['Hb'], hA: [180], lp: 3, q: -1, lpA: [0, -90, 90], qA: -135 }]] });
// la même base, tournée pour présenter son doublet vers la gauche
export const hoG = molecule({ nom: 'ion hydroxyde', lourds: [['Ob', 'O', 0, 0, { h: ['Hb'], hA: [0], lp: 3, q: -1, lpA: [180, -90, 90], qA: -45 }]] });
const ion = (id, el, nom) => molecule({ nom, lourds: [[id, el, 0, 0, { q: -1, lp: 4, lpA: [0, 90, 180, -90], qA: -45 }]] });
const brop = (x, nom, el, idX) => molecule({ nom, lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4', 'H5'] }), L('C3', 'C', Z(2), { h: ['H6', 'H7'] }), L(idX, el, Z(3), x)], liaisons: chaine(['C1', 'C2', 'C3', idX]) });
const bromopropane = brop({ lp: 3 }, '1-bromopropane', 'Br', 'Br');
const iodopropane = brop({ lp: 3 }, '1-iodopropane', 'I', 'I');
const propanol = molecule({ nom: 'propan-1-ol', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4', 'H5'] }), L('C3', 'C', Z(2), { h: ['H6', 'H7'] }), L('Ob', 'O', Z(3), { h: ['Hb'], hA: [30], lp: 2 })], liaisons: chaine(['C1', 'C2', 'C3', 'Ob']) });

// H₂ et les molécules à liaison double
const h2 = molecule({ nom: 'dihydrogène', lourds: [['Ha', 'H', 0, 0], ['Hc', 'H', 0.72, 0]], liaisons: [['Ha', 'Hc', 1]] });
const propene = (ordre, extra1, extra2) => molecule({ nom: ordre === 2 ? 'propène' : 'propane', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', ...extra1] }), L('C2', 'C', Z(1), { h: ['H4', ...extra2] }), L('C3', 'C', Z(2), { h: ['H6', 'H7', 'H8'] })], liaisons: [['C1', 'C2', ordre], ['C2', 'C3', 1]] });
const ethanal = molecule({ nom: 'éthanal', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4'] }), L('O', 'O', Z(2), { lp: 2 })], liaisons: [['C1', 'C2', 1], ['C2', 'O', 2]] });
const ethanol = molecule({ nom: 'éthanol', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4', 'Ha'] }), L('O', 'O', Z(2), { h: ['Hc'], hA: [-30], lp: 2 })], liaisons: [['C1', 'C2', 1], ['C2', 'O', 1]] });
export const penta = (ordre, hC, hO) => molecule({ nom: ordre === 2 ? 'pentan-3-one' : 'pentan-3-ol', lourds: [
  L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4', 'H5'] }), L('C3', 'C', Z(2), { h: hC }), L('C4', 'C', Z(3), { h: ['H6', 'H7'] }), L('C5', 'C', Z(4), { h: ['H8', 'H9', 'H10'] }),
  ['O', 'O', 1.74, 1.25, { lp: 2, h: hO, hA: hO.length ? [30] : undefined }]], liaisons: [...chaine(['C1', 'C2', 'C3', 'C4', 'C5']), ['C3', 'O', ordre]] });

// éliminations
const bromo2 = molecule({ nom: '2-bromopropane', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H2', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4'], hA: [90] }), L('C3', 'C', Z(2), { h: ['H6', 'H7', 'H8'] }), ['Br', 'Br', 0.87, -1.25, { lp: 3 }]], liaisons: [['C1', 'C2', 1], ['C2', 'C3', 1], ['C2', 'Br', 1]] });
const propeneE = molecule({ nom: 'propène', lourds: [L('C1', 'C', Z(0), { h: ['H1', 'H3'] }), L('C2', 'C', Z(1), { h: ['H4'] }), L('C3', 'C', Z(2), { h: ['H6', 'H7', 'H8'] })], liaisons: [['C1', 'C2', 2], ['C2', 'C3', 1]] });
const eau = h => molecule({ nom: 'eau', lourds: [['Ob', 'O', 0, 0, { h: ['Hb', h], hA: [145, 35], lp: 2, lpA: [-55, -125] }]] });
const HEX = Array.from({ length: 6 }, (_, k) => [1.0 * Math.cos(((-90 + 60 * k) * Math.PI) / 180), 1.0 * Math.sin(((-90 + 60 * k) * Math.PI) / 180)]);
export const cyclo = (ol) => {
  const hs = i => (i === 0 ? ['Ha1'] : i === 1 ? (ol ? ['Hb1', 'Hb2'] : ['Hb2']) : [`H${i}a`, `H${i}b`]);
  // les H d’un cycle sont tournés vers l’extérieur, serrés autour du rayon pour ne pas toucher ceux du voisin
  const rayon = i => -90 + 60 * i;
  const lourds = HEX.map((p, i) => L(`R${i}`, 'C', p, { h: hs(i), hA: i === 0 && ol ? [-150] : hs(i).length === 1 ? [rayon(i)] : [rayon(i) - 24, rayon(i) + 24] }));
  const liaisons = HEX.map((_, i) => [`R${i}`, `R${(i + 1) % 6}`, !ol && i === 0 ? 2 : 1]);
  if (ol) { lourds.push(['O', 'O', 0, -2, { h: ['Ho'], hA: [-30], lp: 2 }]); liaisons.push(['R0', 'O', 1]); }
  return molecule({ nom: ol ? 'cyclohexanol' : 'cyclohexène', lourds, liaisons });
};
export const eauCyclo = molecule({ nom: 'eau', lourds: [['O', 'O', 0, 0, { h: ['Ho', 'Hb1'], hA: [145, 35], lp: 2, lpA: [-55, -125] }]] });

// acide-base : O de l’hydroxyle en bas à droite, H tourné vers le bas
const acide = (ionise) => molecule({ nom: ionise ? 'ion éthanoate' : 'acide éthanoïque', lourds: [
  ['C1', 'C', 0, 0, { h: ['H1', 'H2', 'H3'] }], ['C2', 'C', 1, 0, {}], ['Od', 'O', 1.5, -0.87, { lp: 2 }],
  ['Os', 'O', 1.5, 0.87, ionise ? { lp: 3, q: -1 } : { lp: 2, h: ['Ha'], hA: [0] }]], liaisons: [['C1', 'C2', 1], ['C2', 'Od', 2], ['C2', 'Os', 1]] });

const nonSub = { C: 'Ce carbone n’est pas lié au brome : rien ne le rend pauvre en électrons.', H: 'Cet H, lié à un carbone, n’est pas un site électrophile ici.', Br: 'Le brome est déjà riche en électrons (δ−) : une espèce négative est repoussée.' };
const sitesBr = [['C3', 'δ+'], ['Br', 'δ−']];
const sub = (nu, att, produit) => ({
  reactifs: [nu, bromopropane], produits: [produit, ion('Br', 'Br', 'ion bromure')], mobile: 0, attaquant: att, cible: 'C3', approche: [1.15, 1.2], non: nonSub, sites: sitesBr,
  fleches: [{ de: { lp: att }, a: { at: 'C3' }, dc: -0.55 }, { de: { l: ['C3', 'Br'] }, a: { at: 'Br' }, dc: -0.55 }],
});
const hydro = (mol, prod, cible, autre, dir = [0, -1.7]) => ({
  reactifs: [h2, mol], produits: [prod], mobile: 0, attaquant: 'Ha', cible, ciblesOk: [autre], approche: dir, cat: 'catalyseur Pd/C',
  ok: 'La liaison H–H et la double liaison s’ouvrent : les deux H se fixent, un seul produit.', nonDefaut: 'H₂ s’ajoute sur la liaison double : visez l’un de ses deux atomes.',
});

export const SCENES = {
  s1: { ...sub(ho, 'Ob', propanol), ok: 'HO⁻ se fixe sur le carbone δ+ et le brome part avec le doublet de liaison.' },
  s2: { ...sub(ion('I', 'I', 'ion iodure'), 'I', iodopropane), ok: 'I⁻ prend la place du brome : même mécanisme qu’avec HO⁻.' },
  a1: hydro(propene(2, [], []), propene(1, ['Ha'], ['Hc']), 'C1', 'C2'),
  a2: hydro(ethanal, ethanol, 'C2', 'O'),
  a3: hydro(penta(2, [], []), penta(1, ['Ha'], ['Hc']), 'C3', 'O', [-0.3, -1.45]),
  e1: {
    reactifs: [ho, bromo2], produits: [propeneE, eau('H2'), ion('Br', 'Br', 'ion bromure')], mobile: 0, attaquant: 'Ob', cible: 'H2', ciblesOk: ['H1', 'H3', 'H6', 'H7', 'H8'], approche: [-1.15, 0.35],
    ok: 'HO⁻ arrache un H voisin, Br part : une liaison double apparaît.', nonDefaut: 'Ici HO⁻ agit comme une base : il arrache un H porté par un carbone voisin de C–Br.',
    non: { C: 'Ce carbone n’est pas la cible dans cette réaction : HO⁻ arrache un H voisin de C–Br.', Br: 'Le brome est déjà riche en électrons (δ−) : HO⁻ est repoussé.', H4: 'Cet H est porté par le carbone du brome : c’est un H d’un carbone voisin qui part.' },
  },
  e2: { reactifs: [cyclo(true)], produits: [cyclo(false), eauCyclo], cat: 'H⁺, chauffage' },
  b1: {
    reactifs: [hoG, acide(false)], produits: [eau('Ha'), acide(true)], mobile: 0, attaquant: 'Ob', cible: 'Ha', approche: [1.45, 0], sites: [['Ha', 'δ+'], ['Os', 'δ−']],
    fleches: [{ de: { lp: 'Ob' }, a: { at: 'Ha' }, dc: 0.5 }, { de: { l: ['Os', 'Ha'] }, a: { at: 'Os' }, dc: 0.6 }],
    ok: 'HO⁻ capte l’ion H⁺ de l’acide : on obtient l’eau et l’ion éthanoate.', nonDefaut: 'La base capte un ion H⁺ : visez le H qui peut partir.',
    non: { H: 'Cet H est lié à un carbone : la liaison C–H est très peu polarisée, il ne part pas.', C: 'HO⁻ agit ici comme une base : il capte un H⁺, il ne se fixe pas sur ce carbone.' },
  },
};
