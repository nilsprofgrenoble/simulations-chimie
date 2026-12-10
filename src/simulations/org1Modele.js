// Modèle de la simulation 422 « Molécules organiques : représenter, nommer, isomères et énantiomères » (première STL, PCM).
// Une molécule = chaîne principale de n carbones (numérotés 1 à n) + substituants { pos, t } :
//   t = 'CH3' (groupe méthyle), 'OH' (hydroxyle), 'O' (oxygène doublement lié : carbonyle), 'NH2' (amino).
//   Un acide carboxylique porte 'O' et 'OH' sur le même carbone terminal.
// Les hydrogènes des carbones se déduisent de la règle des 4 liaisons. Noms écrits à la main, vérifiés par les tests (formule brute, famille).
export const NB = ' ';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const indice = k => String(k).split('').map(c => SUB[+c]).join('');
const ORDRE = { CH3: 1, OH: 1, O: 2, NH2: 1 };

const M = (id, nom, n, subs, extra = {}) => ({ id, nom, n, subs, ...extra });
export const MOLS = [
  M('hexane', 'hexane', 6, []),
  M('mpentane', '2-méthylpentane', 5, [{ pos: 2, t: 'CH3' }]),
  M('pentan2ol', 'pentan-2-ol', 5, [{ pos: 2, t: 'OH' }]),
  M('mpropan2ol', '2-méthylpropan-2-ol', 3, [{ pos: 2, t: 'CH3' }, { pos: 2, t: 'OH' }]),
  M('mpentan2ol', '4-méthylpentan-2-ol', 5, [{ pos: 2, t: 'OH' }, { pos: 4, t: 'CH3' }]),
  M('butanal', 'butanal', 4, [{ pos: 1, t: 'O' }]),
  M('mpropanal', '2-méthylpropanal', 3, [{ pos: 1, t: 'O' }, { pos: 2, t: 'CH3' }]),
  M('butanone', 'butanone', 4, [{ pos: 2, t: 'O' }]),
  M('pentan2one', 'pentan-2-one', 5, [{ pos: 2, t: 'O' }]),
  M('pentan3one', 'pentan-3-one', 5, [{ pos: 3, t: 'O' }]),
  M('pentanoique', 'acide pentanoïque', 5, [{ pos: 1, t: 'O' }, { pos: 1, t: 'OH' }]),
  M('mbutanoique', 'acide 3-méthylbutanoïque', 4, [{ pos: 1, t: 'O' }, { pos: 1, t: 'OH' }, { pos: 3, t: 'CH3' }]),
  M('butan1amine', 'butan-1-amine', 4, [{ pos: 1, t: 'NH2' }]),
  M('butan2amine', 'butan-2-amine', 4, [{ pos: 2, t: 'NH2' }]),
  M('serine', 'sérine (acide 2-amino-3-hydroxypropanoïque)', 3, [{ pos: 1, t: 'O' }, { pos: 1, t: 'OH' }, { pos: 2, t: 'NH2' }, { pos: 3, t: 'OH' }], { special: 'aamine' }),
  M('valine', 'valine (acide 2-amino-3-méthylbutanoïque)', 4, [{ pos: 1, t: 'O' }, { pos: 1, t: 'OH' }, { pos: 2, t: 'NH2' }, { pos: 3, t: 'CH3' }], { special: 'aamine' }),
  M('palmitique', 'acide hexadécanoïque (acide palmitique)', 16, [{ pos: 1, t: 'O' }, { pos: 1, t: 'OH' }], { special: 'gras' }),
];
export const mol = id => MOLS.find(m => m.id === id) || MOLS[0];

// liaisons d'un carbone (chaîne + substituants) et nombre d'hydrogènes
export function liaisonsC(m, pos) { return (pos > 1 ? 1 : 0) + (pos < m.n ? 1 : 0) + m.subs.filter(s => s.pos === pos).reduce((a, s) => a + ORDRE[s.t], 0); }
export const hydrogenes = (m, pos) => 4 - liaisonsC(m, pos);
export function brute(m) {
  let C = m.n, H = 0, O = 0, N = 0;
  for (let p = 1; p <= m.n; p++) H += hydrogenes(m, p);
  m.subs.forEach(s => { if (s.t === 'CH3') { C += 1; H += 3; } else if (s.t === 'OH') { O += 1; H += 1; } else if (s.t === 'O') O += 1; else if (s.t === 'NH2') { N += 1; H += 2; } });
  return { C, H, N, O };
}
export const bruteTexte = m => { const b = brute(m); return ['C', 'H', 'N', 'O'].filter(e => b[e]).map(e => e + (b[e] > 1 ? indice(b[e]) : '')).join(''); };
export const cleBrute = m => { const b = brute(m); return `C${b.C}H${b.H}N${b.N}O${b.O}`; };
export const valide = m => { for (let p = 1; p <= m.n; p++) if (hydrogenes(m, p) < 0) return false; return true; };

// famille et groupe caractéristique
export const FAMILLES = {
  alcane: { nom: 'alcane', groupe: 'aucun' },
  alcool: { nom: 'alcool', groupe: 'hydroxyle –OH' },
  aldehyde: { nom: 'aldéhyde', groupe: 'carbonyle C=O en bout de chaîne' },
  cetone: { nom: 'cétone', groupe: 'carbonyle C=O dans la chaîne' },
  acide: { nom: 'acide carboxylique', groupe: 'carboxyle –COOH' },
  amine: { nom: 'amine', groupe: 'amino –NH₂' },
};
export function famille(m) {
  const acide = m.subs.some(s => s.t === 'O' && m.subs.some(u => u.t === 'OH' && u.pos === s.pos));
  if (acide) return 'acide';
  const o = m.subs.find(s => s.t === 'O');
  if (o) return o.pos === 1 || o.pos === m.n ? 'aldehyde' : 'cetone';
  if (m.subs.some(s => s.t === 'OH')) return 'alcool';
  if (m.subs.some(s => s.t === 'NH2')) return 'amine';
  return 'alcane';
}

// formule semi-développée en une ligne (groupes entre parenthèses)
const HX = h => (h === 0 ? 'C' : h === 1 ? 'CH' : `CH${indice(h)}`);
export function semiLigne(m) {
  if (m.special === 'gras') return `CH₃–(CH₂)${indice(m.n - 2)}–COOH`;
  const parts = [], rev = m.subs.some(x => x.pos === 1 && x.t !== 'CH3');
  const ordre = Array.from({ length: m.n }, (_, k) => (rev ? m.n - k : k + 1));
  ordre.forEach((p, k) => {
    const s = m.subs.filter(x => x.pos === p), h = hydrogenes(m, p), fin = k === m.n - 1;
    const acide = s.some(x => x.t === 'O') && s.some(x => x.t === 'OH');
    if (acide) { parts.push(fin ? 'COOH' : 'HOOC'); return; }
    if (s.some(x => x.t === 'O')) { parts.push(p === 1 || p === m.n ? (fin ? 'CHO' : 'OHC') : 'CO'); return; }
    let t = HX(h);
    s.forEach(x => { const g = x.t === 'CH3' ? 'CH₃' : x.t === 'NH2' ? 'NH₂' : 'OH'; if (k === 0 && x.t !== 'CH3') t = (x.t === 'OH' ? 'HO' : 'H₂N') + t; else t += fin && x.t !== 'CH3' ? `–${g}` : `(${g})`; });
    parts.push(t);
  });
  return parts.join('–');
}

// ----- isomérie de constitution -----
export function relation(a, b) {
  if (a.id === b.id) return 'identiques';
  if (cleBrute(a) !== cleBrute(b)) return 'non isomères';
  if (famille(a) !== famille(b)) return 'fonction';
  if (a.n !== b.n || a.subs.filter(s => s.t === 'CH3').length !== b.subs.filter(s => s.t === 'CH3').length) return 'chaîne';
  return 'position';
}

// ----- conformations (chloroéthane CH₃–CH₂Cl) -----
// φ (degrés) : angle de rotation de l'atome Cl (porté par le carbone de droite) par rapport à un H du carbone de gauche, vu dans l'axe C–C.
// 0° : éclipsée ; 60° : décalée ; énergie relative qualitative E(φ) = (1 + cos 3φ) / 2 (0 : décalée, 1 : éclipsée).
export const energieRel = phi => (1 + Math.cos(3 * phi * Math.PI / 180)) / 2;
export const typeConformation = phi => { const r = ((phi % 120) + 120) % 120; return r < 15 || r > 105 ? 'éclipsée' : Math.abs(r - 60) < 15 ? 'décalée' : 'intermédiaire'; };
// positions 3D : C1 en (−0,77 ; 0 ; 0), C2 en (+0,77 ; 0 ; 0) ; substituants à 109,5° (axe x = axe C–C, y vers le haut, z vers l'observateur)
const CT = 1 / 3, ST = Math.sqrt(8) / 3;
export function conformation(phi) {
  const r = Math.PI / 180, L = 1.1;
  const sub = (cx, sens, th) => [cx + sens * CT * L, ST * L * Math.cos(th * r), ST * L * Math.sin(th * r)];
  const gauche = [0, 120, 240].map(th => ({ s: 'H', p: sub(-0.77, -1, th) }));
  const droite = [0, 120, 240].map((th, k) => ({ s: k === 0 ? 'Cl' : 'H', p: sub(0.77, 1, th + phi) }));
  return { C1: [-0.77, 0, 0], C2: [0.77, 0, 0], gauche, droite };
}

// ----- défis -----
const tire = (t, R) => t[Math.floor(R() * t.length)];
export const IDS_DEFI_FAMILLE = MOLS.filter(m => !m.special).map(m => m.id);
export const PAIRES = [['butanal', 'mpropanal'], ['butanal', 'butanone'], ['pentan2one', 'pentan3one'], ['butan1amine', 'butan2amine'], ['hexane', 'mpentane'], ['mpropanal', 'butanone'], ['pentan2ol', 'mpentan2ol'], ['pentanoique', 'mbutanoique']];
export function tirageDefi(genre, R = Math.random, avant = null) {
  if (genre === 'famille') { let id = tire(IDS_DEFI_FAMILLE, R); for (let k = 0; k < 10 && id === avant; k++) id = tire(IDS_DEFI_FAMILLE, R); return { genre, id, rep: '' }; }
  let p = tire(PAIRES, R); for (let k = 0; k < 10 && avant && p.join() === avant; k++) p = tire(PAIRES, R);
  return { genre, a: p[0], b: p[1], rep: '' };
}
export const bonneDefi = d => (d.genre === 'famille' ? famille(mol(d.id)) : relation(mol(d.a), mol(d.b)));
export function diagDefi(d) {
  if (!d.rep) return { ok: false, msg: 'Choisissez une réponse.' };
  const bon = bonneDefi(d);
  if (d.rep === bon) return { ok: true, msg: d.genre === 'famille' ? `✓ ${FAMILLES[bon].nom} : groupe ${FAMILLES[bon].groupe}.` : (bon === 'non isomères' ? '✓ Formules brutes différentes : ce ne sont pas des isomères.' : `✓ Isomères de ${bon}.`) };
  if (d.genre === 'famille') {
    if ((d.rep === 'aldehyde' && bon === 'cetone') || (d.rep === 'cetone' && bon === 'aldehyde')) return { ok: false, msg: 'Même groupe carbonyle C=O : regardez s’il est en bout de chaîne (aldéhyde) ou à l’intérieur (cétone).' };
    if (d.rep === 'alcool' && bon === 'acide') return { ok: false, msg: 'Le –OH est porté par un carbone qui porte aussi un =O : c’est un groupe carboxyle.' };
    return { ok: false, msg: 'Repérez les atomes autres que C et H, puis leur entourage.' };
  }
  if (d.rep === 'non isomères') return { ok: false, msg: 'Comptez les atomes : les deux formules brutes sont identiques.' };
  if (bon === 'non isomères') return { ok: false, msg: 'Comparez d’abord les formules brutes : elles diffèrent.' };
  return { ok: false, msg: bon === 'fonction' ? 'Les familles sont différentes : isomères de fonction.' : bon === 'chaîne' ? 'Même groupe caractéristique, mais le squelette carboné change (ramification).' : 'Même chaîne et même famille : seul l’emplacement du groupe change.' };
}
