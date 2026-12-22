// Sim 481 « Corrosion : comprendre et protéger un métal » (première STI2D, chapitre « Oxydo-réduction, corrosion des matériaux, piles »).
// Capacités (BO, annexe 2) : exploiter l'équation d'une réaction d'oxydo-réduction pour analyser une situation de corrosion d'un matériau ; citer des métaux ou des alliages résistants
// à la corrosion ; citer et interpréter des méthodes de protection contre la corrosion (exemple du programme : anode sacrificielle). La demi-équation de O₂ est donnée, l'élève l'équilibre.
// Aucun potentiel standard (hors programme) : le classement des métaux dans l'eau de mer est donné.
// Données : perte d'épaisseur de l'acier immergé en eau de mer, 0,25 mm en 5 ans, donc 0,05 mm par an (Eurocode 3, partie 5, tableau repris par sheetpiling.arcelormittal.com/durability) ;
//   zinc 780 Ah/kg et aluminium 2000 Ah/kg en eau de mer (en.wikipedia.org/wiki/Galvanic_anode) : à courant égal, un bloc d'aluminium s'use 780/2000 fois moins vite, à masse égale.
// Inventé et annoncé : usure du bloc de zinc (0,16 kg par mois), effet du cuivre (× 3), usure du magnésium, facteurs liés à la peinture.
import { charge } from './sti1PileModele.js';
export { texte, charge } from './sti1PileModele.js';
export const NB = '\u00a0';
export const nbf = (v, d = 2) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

// rang : du métal qui cède le plus facilement ses électrons (1) à celui qui les cède le moins, dans l'eau de mer
export const METAUX = {
  mg: { m: 'Mg', ion: 'Mg²⁺', z: 2, nom: 'magnésium', le: 'le magnésium', Le: 'Le magnésium', de: 'de magnésium', du: 'du magnésium', rang: 1 },
  al: { m: 'Al', ion: 'Al³⁺', z: 3, nom: 'aluminium', le: 'l’aluminium', Le: 'L’aluminium', de: 'd’aluminium', du: 'de l’aluminium', rang: 2 },
  zn: { m: 'Zn', ion: 'Zn²⁺', z: 2, nom: 'zinc', le: 'le zinc', Le: 'Le zinc', de: 'de zinc', du: 'du zinc', rang: 3 },
  fe: { m: 'Fe', ion: 'Fe²⁺', z: 2, nom: 'fer', le: 'le fer', Le: 'Le fer', de: 'de fer', du: 'du fer', rang: 4 },
  cu: { m: 'Cu', ion: 'Cu²⁺', z: 2, nom: 'cuivre', le: 'le cuivre', Le: 'Le cuivre', de: 'de cuivre', du: 'du cuivre', rang: 5 },
};
export const ORDRE = Object.keys(METAUX).sort((a, b) => METAUX[a].rang - METAUX[b].rang);
export const cede = (a, b) => (METAUX[a].rang < METAUX[b].rang ? a : b);      // de deux métaux en contact, celui qui est oxydé

// ── Équations ──
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
export const oxydation = (id, k = 1) => ({ g: [[k, METAUX[id].m, 's']], d: [[k, METAUX[id].ion, 'aq'], [k * METAUX[id].z, 'e⁻']] });
export const reductionO2 = (k = 1) => ({ g: [[k, 'O₂', 'aq'], [2 * k, 'H₂O', 'l'], [4 * k, 'e⁻']], d: [[4 * k, 'HO⁻', 'aq']] });
export function multiplicateurs(id) { const z = METAUX[id].z, n = z * 4 / pgcd(z, 4); return { a: n / z, b: n / 4, n }; }
export function equation(id) { const { a, b } = multiplicateurs(id), M = METAUX[id]; return { g: [[a, M.m, 's'], [b, 'O₂', 'aq'], [2 * b, 'H₂O', 'l']], d: [[a, M.ion, 'aq'], [4 * b, 'HO⁻', 'aq']] }; }
// Bilan des éléments et des charges d'un membre (formules avec indices)
const IND = { '₂': 2, '₃': 3, '₄': 4 };
export function bilan(membre) {
  const r = { q: 0 };
  membre.forEach(([k, e]) => { r.q += k * charge(e); if (e === 'e⁻') return; for (const [, x, n] of e.replace(/[²³]?[⁺⁻]$/, '').matchAll(/([A-Z][a-z]?)([₂₃₄]?)/g)) r[x] = (r[x] || 0) + k * (IND[n] || 1); });
  return r;
}

// ── Les tubes à essais (étape 2) : eau, dioxygène, sel ; rouille finale (0 à 1) ──
export const TUBES = [
  { l: 'A', eau: false, air: true, sel: false, haut: 'air sec', bas: 'sans eau' },
  { l: 'B', eau: true, air: false, sel: false, haut: 'eau bouillie', bas: 'sans air' },
  { l: 'C', eau: true, air: true, sel: false, haut: 'eau douce', bas: 'et air' },
  { l: 'D', eau: true, air: true, sel: true, haut: 'eau salée', bas: 'et air' },
];
export const rouilleTube = t => (t.eau && t.air ? (t.sel ? 1 : 0.5) : 0);

// ── La coque au fil du temps ──
export const V_ACIER = 0.05, M0 = 4, V_BLOC = 0.16, M_LIM = 2;                    // mm par an ; kg ; kg par mois ; masse à laquelle on change le bloc
export const T_FIN = 5;                                                           // durée montrée, en années
const USURE = { zn: 1, al: 780 / 2000, mg: 1.5 }, COUVERT = { aucune: 3, intacte: 0, rayee: 1 };   // peinture intacte : le bloc attend (en réalité, il s'use lentement)
// bloc : null, 'zn', 'al', 'mg', 'cu' ; contact : le bloc touche l'acier nu ; peinture : 'aucune', 'intacte', 'rayee' ; milieu : 'mer' ou 'sec' ; an : années écoulées
export function etat({ bloc = null, contact = true, peinture = 'aucune', milieu = 'mer', an = 0 }) {
  const mer = milieu === 'mer', nu = peinture !== 'intacte', relie = !!bloc && contact && mer, anode = relie && nu && cede(bloc, 'fe') === bloc;
  const v = anode ? V_BLOC * 12 * USURE[bloc] * COUVERT[peinture] : 0;            // kg par an
  const tUse = v > 0 ? M0 / v : Infinity, protege = anode && an < tUse;           // instant où le bloc a disparu
  const vAcier = mer && nu ? V_ACIER * (relie && bloc === 'cu' ? 3 : 1) : 0;
  const expose = anode ? Math.max(0, an - tUse) : an;
  return { masse: bloc ? Math.max(0, M0 - v * an) : 0, perte: vAcier * expose, anode, protege, oxyde: protege ? bloc : vAcier > 0 ? 'fe' : null, tUse, relie };
}
// Durée d'un bloc avant remplacement (étape de calcul), en mois
export const duree = (m0 = M0, mlim = M_LIM, v = V_BLOC) => (m0 - mlim) / v;

// ── Défis ──
const tire = t => t[Math.floor(Math.random() * t.length)];
// f : famille de protection ; r : si la surface est rayée jusqu'au fer, le fer est-il attaqué ?
export const PROTECTIONS = [
  { txt: 'Une grille de jardin en acier est couverte de peinture.', f: 'barriere', r: 'oui', e: 'La peinture isole le fer de l’eau et de l’air. Si elle est rayée, le fer est de nouveau en contact avec eux : il s’oxyde à la rayure.' },
  { txt: 'Une boîte de conserve est en acier couvert d’une fine couche d’étain. L’étain cède ses électrons moins facilement que le fer.', f: 'barriere', r: 'oui', e: 'L’étain est une simple barrière. À la rayure, c’est le fer qui cède ses électrons : il s’oxyde.' },
  { txt: 'Une cocotte en fonte, un alliage de fer, est couverte d’émail, une sorte de verre.', f: 'barriere', r: 'oui', e: 'L’émail isole le fer de l’eau et de l’air. Un éclat d’émail suffit pour que le fer s’oxyde.' },
  { txt: 'Un pipeline en acier, posé au fond de la mer, est couvert de résine. Il porte aussi des blocs d’un alliage d’aluminium, reliés à l’acier.', f: 'sacrifice', r: 'non', e: 'Les blocs d’aluminium cèdent leurs électrons à la place du fer. Même là où la résine est abîmée, le fer reste protégé, tant qu’il reste du métal dans les blocs.' },
  { txt: 'La cuve en acier d’un chauffe-eau est émaillée. Une tige de magnésium, reliée à la cuve, plonge dans l’eau.', f: 'sacrifice', r: 'non', e: 'Le magnésium cède ses électrons à la place du fer. Il protège l’acier aux endroits où l’émail est fissuré.' },
  { txt: 'Un seau en acier est couvert de zinc : il est galvanisé. On l’utilise dehors depuis des années, et il porte déjà quelques rayures jusqu’à l’acier.', f: 'sacrifice', r: 'non', e: 'Le zinc fait d’abord barrière. Mais à la rayure, il cède ses électrons à la place du fer : c’est lui qui s’oxyde.' },
];
export const POSITIONS = ['g', 'd'];
export function tirageDefi(genre, avant) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'couple') { const a = tire(ORDRE), b = tire(ORDRE.filter(x => x !== a)); d = { genre, gauche: a, droite: b, ox: cede(a, b) }; }
    else if (genre === 'equation') { const id = tire(['mg', 'al', 'zn', 'fe']), v = tire([1, 2]), w = tire([2, 3]); d = { genre, id, ...multiplicateurs(id), dep: [v === multiplicateurs(id).a ? 1 : v, w] }; }
    else d = { genre, ...tire(PROTECTIONS) };
    if (JSON.stringify({ ...d, dep: 0 }) !== JSON.stringify({ ...avant, dep: 0 })) return d;
  }
  return d;
}
