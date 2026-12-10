// Modèle de la simulation 421 « De la structure aux propriétés : géométrie, polarité, interactions » (première STL, PCM).
// Entités construites sur le modèle de geometrieModele.js (sim 155, réutilisé sans modification) : mêmes électronégativités du cours,
// même règle Δχ > 0,4 pour une liaison polarisée, mêmes barycentres G⁺ et G⁻ pour la polarité.
import * as G from './geometrieModele.js';

export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const RAD = Math.PI / 180;
const mul = (v, k) => v.map(x => x * k);

// électrons de valence (colonne du tableau périodique, trois premières lignes)
export const VALENCE = { H: 1, C: 4, N: 5, O: 6, F: 7, S: 6, Cl: 7 };
export const CHI = G.CHI;
export const deltaChi = G.deltaChi;
export const typeLiaison = G.typeLiaison;

// entité à atome central (n liants, m non liants), coordonnées 3D, schéma de Lewis plat
function entite({ id, nom, f, centre, ligands, n, m, theta, charge = 0, lewis, cram, forme }) {
  const d = G.directions(n, m, theta);
  const atomes = [{ s: centre, p: [0, 0, 0], lp: m }];
  const liaisons = [];
  ligands.forEach(([s, dist, ordre, lp], k) => { atomes.push({ s, p: mul(d.liants[k], dist), lp: lp || 0 }); liaisons.push([0, k + 1, ordre]); });
  return { id, nom, f, atomes, liaisons, centre: 0, charge, n, m, nonLiants: d.nonLiants, lewis, cram, forme, theta };
}
const L = (pos, lpDirs, extra = {}) => ({ pos, lpDirs, ...extra });
const CR4 = s => ({ c: [0, 0], liens: [{ s: s[0], x: -30, y: -50, st: 'plan' }, { s: s[1], x: -30, y: 50, st: 'plan' }, { s: s[2], x: 52, y: -34, st: 'arriere' }, { s: s[3], x: 52, y: 34, st: 'avant' }] });
const CR3E = s => ({ c: [0, 0], liens: [{ s: s[0], x: 0, y: -52, st: 'plan' }, { s: s[1], x: -52, y: 34, st: 'avant' }, { s: s[2], x: 52, y: 34, st: 'arriere' }] });

// Espèces de la simulation (aucune n'est une espèce d'activité de la séquence 1 du Moodle de Montpellier, sauf l'eau et le dioxyde de carbone, cas universels).
export const ESPECES = [
  entite({ id: 'CS2', nom: 'disulfure de carbone', f: 'CS₂', centre: 'C', ligands: [['S', 1.55, 2, 2], ['S', 1.55, 2, 2]], n: 2, m: 0, forme: 'linéaire',
    lewis: L([[0, 0], [-56, 0], [56, 0]], [[], [90, 270], [90, 270]]), cram: { c: [0, 0], liens: [{ s: 'S', x: -62, y: 0, st: 'plan', o: 2 }, { s: 'S', x: 62, y: 0, st: 'plan', o: 2 }] } }),
  G.entite('CO2'),
  G.entite('CH2O'),
  entite({ id: 'NOCl', nom: 'chlorure de nitrosyle', f: 'NOCl', centre: 'N', ligands: [['O', 1.14, 2, 2], ['Cl', 1.98, 1, 3]], n: 2, m: 1, theta: 113, forme: 'coudée',
    lewis: L([[0, 6], [-44, 22], [46, 22]], [[90], [160, 240], [0, 270, 70]]), cram: { c: [0, 8], liens: [{ s: 'O', x: -50, y: 30, st: 'plan', o: 2 }, { s: 'Cl', x: 52, y: 30, st: 'plan' }] } }),
  entite({ id: 'NF3', nom: 'trifluorure d’azote', f: 'NF₃', centre: 'N', ligands: [['F', 1.37, 1, 3], ['F', 1.37, 1, 3], ['F', 1.37, 1, 3]], n: 3, m: 1, theta: 102, forme: 'pyramidale',
    lewis: L([[0, -4], [-46, -4], [46, -4], [0, 40]], [[90], [90, 270, 180], [90, 270, 0], [180, 0, 270]]), cram: CR3E(['F', 'F', 'F']) }),
  G.entite('NH3'),
  entite({ id: 'CH2Cl2', nom: 'dichlorométhane', f: 'CH₂Cl₂', centre: 'C', ligands: [['H', 1.09, 1], ['H', 1.09, 1], ['Cl', 1.77, 1, 3], ['Cl', 1.77, 1, 3]], n: 4, m: 0, forme: 'tétraédrique',
    lewis: L([[0, 0], [0, -40], [0, 40], [-48, 0], [48, 0]], [[], [], [], [90, 270, 180], [90, 270, 0]]), cram: CR4(['H', 'H', 'Cl', 'Cl']) }),
  G.entite('CH4'),
  G.entite('H2O'),
  entite({ id: 'OF2', nom: 'difluorure d’oxygène', f: 'OF₂', centre: 'O', ligands: [['F', 1.41, 1, 3], ['F', 1.41, 1, 3]], n: 2, m: 2, theta: 103, forme: 'coudée',
    lewis: L([[0, -10], [-46, 14], [46, 14]], [[60, 120], [150, 210, 270], [30, 330, 270]]), cram: { c: [0, -6], liens: [{ s: 'F', x: -52, y: 38, st: 'plan' }, { s: 'F', x: 52, y: 38, st: 'plan' }] } }),
];
export const espece = id => ESPECES.find(e => e.id === id) || ESPECES[0];
// ions de la mésomérie (programme : nitrate et carbonate)
export const IONS = {
  NO3: entite({ id: 'NO3-', nom: 'ion nitrate', f: 'NO₃⁻', centre: 'N', ligands: [['O', 1.25, 1, 2], ['O', 1.25, 1, 2], ['O', 1.25, 1, 2]], n: 3, m: 0, charge: -1, forme: 'trigonale plane', lewis: null, cram: null }),
  CO3: entite({ id: 'CO3--', nom: 'ion carbonate', f: 'CO₃²⁻', centre: 'C', ligands: [['O', 1.28, 1, 2], ['O', 1.28, 1, 2], ['O', 1.28, 1, 2]], n: 3, m: 0, charge: -2, forme: 'trigonale plane', lewis: null, cram: null }),
};

const IND = ['₀', '₁', '₂', '₃', '₄'];
// notation AXₙEₘ de la classe (E sans indice pour m = 1, rien pour m = 0)
export const notationAXE = e => `AX${IND[e.n]}${e.m === 0 ? '' : e.m === 1 ? 'E' : `E${IND[e.m]}`}`;
export const formeDe = G.formeDe;
export const FORMES = G.FORMES;
export const polarite = G.polarite;
export const liaisonsInfo = G.liaisonsInfo;
export const angleXAX = G.angleXAX;

// ----- comptages de Lewis -----
// électrons de valence d'une entité (charge comprise) et nombre total de doublets
export function electronsValence(e) { return e.atomes.reduce((s, a) => s + VALENCE[a.s], 0) - e.charge; }
export const doubletsTotal = e => electronsValence(e) / 2;
export const doubletsLiants = e => e.liaisons.reduce((s, l) => s + l[2], 0);
export const doubletsNonLiants = e => e.atomes.reduce((s, a) => s + (a.lp || 0), 0);
// règle de l'octet (duet pour H) : 2 × (liants autour de l'atome + non liants)
export function electronsAutour(e, i) { return 2 * (e.liaisons.filter(l => l[0] === i || l[1] === i).reduce((s, l) => s + l[2], 0) + (e.atomes[i].lp || 0)); }

// ----- cohésion : températures d'ébullition (°C, sous 1 bar, valeurs de tables arrondies) -----
// liaisonH : la molécule possède un H lié à O (donneur de liaison hydrogène)
export const CORPS = [
  { id: 'pentane', nom: 'pentane', f: 'C₅H₁₂', M: 72, teb: 36.1, famille: 'chaine', chaine: 5, ram: 0, liaisonH: false },
  { id: 'hexane', nom: 'hexane', f: 'C₆H₁₄', M: 86, teb: 68.7, famille: 'chaine', chaine: 6, ram: 0, liaisonH: false },
  { id: 'heptane', nom: 'heptane', f: 'C₇H₁₆', M: 100, teb: 98.4, famille: 'chaine', chaine: 7, ram: 0, liaisonH: false },
  { id: 'octane', nom: 'octane', f: 'C₈H₁₈', M: 114, teb: 125.6, famille: 'chaine', chaine: 8, ram: 0, liaisonH: false },
  { id: 'nonane', nom: 'nonane', f: 'C₉H₂₀', M: 128, teb: 150.8, famille: 'chaine', chaine: 9, ram: 0, liaisonH: false },
  { id: 'mbutane', nom: '2-méthylbutane', f: 'C₅H₁₂', M: 72, teb: 27.8, famille: 'ramif', chaine: 4, ram: 1, liaisonH: false },
  { id: 'dmpropane', nom: '2,2-diméthylpropane', f: 'C₅H₁₂', M: 72, teb: 9.5, famille: 'ramif', chaine: 3, ram: 2, liaisonH: false },
  { id: 'butanol', nom: 'butan-1-ol', f: 'C₄H₁₀O', M: 74, teb: 117.7, famille: 'liaisonH', chaine: 4, ram: 0, liaisonH: true },
  { id: 'ether', nom: 'éthoxyéthane', f: 'C₄H₁₀O', M: 74, teb: 34.6, famille: 'liaisonH', chaine: 4, ram: 0, liaisonH: false },
];
export const corps = id => CORPS.find(c => c.id === id);
export const SERIES = {
  chaine: { titre: 'Longueur de la chaîne (alcanes linéaires)', ids: ['pentane', 'hexane', 'heptane', 'octane', 'nonane'] },
  ramif: { titre: 'Ramifications (trois isomères C₅H₁₂)', ids: ['pentane', 'mbutane', 'dmpropane'] },
  liaisonH: { titre: 'Liaisons hydrogène (même masse molaire)', ids: ['pentane', 'ether', 'butanol'] },
};
// ordres de grandeur des énergies (kJ/mol)
export const ENERGIES = { covalente: 460, liaisonH: 20, vdw: 5 };

// ----- défis -----
const tire = (t, R) => t[Math.floor(R() * t.length)];
export const IDS_DEFI = ['CS2', 'CO2', 'CH2O', 'NOCl', 'NF3', 'NH3', 'CH2Cl2', 'CH4', 'H2O', 'OF2'];
export function tirageDefi(genre, R = Math.random, avant = null) {
  let id = tire(IDS_DEFI, R);
  for (let k = 0; k < 10 && id === avant; k++) id = tire(IDS_DEFI, R);
  return { genre, id, rep: '', verifie: false, corr: false };
}
export function diagDefi(d) {
  const e = espece(d.id);
  if (!d.rep) return { ok: false, msg: 'Choisissez une réponse.' };
  if (d.genre === 'geom') {
    const bon = formeDe(e.n, e.m);
    if (d.rep === bon) return { ok: true, msg: `✓ ${notationAXE(e)} : ${bon}.` };
    const arr = e.n + e.m;
    if (d.rep === (arr === 4 ? 'tétraédrique' : arr === 3 ? 'trigonale plane' : 'linéaire')) return { ok: false, msg: 'C’est la disposition de tous les doublets : la géométrie ne décrit que la position des atomes (les doublets non liants ne se voient pas).' };
    return { ok: false, msg: 'Comptez autour de l’atome central les atomes liés (n) et les doublets non liants (m), puis utilisez le type AXₙEₘ.' };
  }
  const p = polarite(e), bon = p.polaire ? 'polaire' : 'apolaire';
  if (d.rep === bon) return { ok: true, msg: p.polaire ? '✓ Polaire : G⁺ et G⁻ sont distincts.' : (p.nPolarisees ? '✓ Apolaire : liaisons polarisées, mais G⁺ et G⁻ sont confondus.' : '✓ Apolaire : aucune liaison polarisée.') };
  return { ok: false, msg: p.polaire ? 'Regardez la géométrie : les charges partielles ne se compensent pas, G⁺ et G⁻ sont distincts.' : (p.nPolarisees ? 'Les liaisons sont polarisées, mais la molécule est symétrique : G⁺ et G⁻ sont confondus.' : 'Calculez Δχ pour chaque liaison : aucune ne dépasse 0,4.') };
}
export const RAD_ = RAD;
