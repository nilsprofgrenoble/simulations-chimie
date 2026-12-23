// Molécules « vivantes » de la transposition : C2 et C3 détaillés, les CH₃ d’extrémité dessinés d’un bloc.
// e1 : migration 1,2 ; e2 : capture du carbocation tertiaire ; a : capture directe du carbocation secondaire.
import { molecule, ranger } from "./molVivanteModele.js";

const D = 1.45, CADRE = [-2, 1.7];
// gSur : carbone qui porte le groupe migrant ; plus : carbone chargé ; br : carbone qui porte Br
function organique(G, nom, { gSur, plus, br }) {
  const rG = G === 'H' ? 0.95 : 1.1;
  const lourds = [['C2', 'C', 0, 0, plus === 'C2' ? { q: 1, qA: -135 } : {}], ['C3', 'C', D, 0, plus === 'C3' ? { q: 1, qA: -45 } : {}],
    ['C1', 'R', -1.1, -0.05, { lab: 'CH₃' }], ['H2', 'H', -0.28, 0.82],
    ['C4', 'R', D + 1.1, -0.05, { lab: 'CH₃' }], ['Me', 'R', D + 0.25, 1.08, { lab: 'CH₃' }],
    ['G', G === 'H' ? 'H' : 'R', gSur === 'C2' ? 0 : D, -rG, G === 'H' ? {} : { lab: G }]];
  const liaisons = [['C2', 'C3', 1], ['C2', 'C1', 1], ['C2', 'H2', 1], ['C3', 'C4', 1], ['C3', 'Me', 1], [gSur, 'G', 1]];
  if (br) { lourds.push(['Br', 'Br', br === 'C2' ? 0 : D, -1.25, { lp: 3, lpA: [180, 0, -90] }]); liaisons.push([br, 'Br', 1]); }
  return molecule({ nom, cy: 0, lourds, liaisons });
}
const bromure = molecule({ nom: 'ion bromure', cy: 0, lourds: [['Br', 'Br', 0, 0, { q: -1, lp: 4, lpA: [-90, 0, 180, 90], qA: -45 }]] });

export function scenesTranspo(cas, G, K) {
  const sec = organique(G, 'carbocation secondaire', { gSur: 'C3', plus: 'C2' });
  const ter = organique(G, 'carbocation tertiaire', { gSur: 'C2', plus: 'C3' });
  const rang = ranger([sec, bromure]).pos, x2 = rang.C2.x, x3 = rang.C3.x;
  const poigneeBr = { att: 'Br', ids: ['Br'] }, poigneeG = { att: 'G', ids: ['G'] };
  // que faire du groupe ou de Br⁻ lâché à l’abscisse x ?
  const viser = (x, y, att) => {
    if (att === 'G') return Math.abs(x - x2) < 1 && y < 0.6 ? { id: 'transposer' } : { msg: 'Le groupe migre seulement vers le carbone voisin chargé + : amenez-le au-dessus de ce carbone.' };
    if (Math.abs(x - x2) < 0.8 && Math.abs(y) < 2.2) return { id: 'capter' };
    if (Math.abs(x - x3) < 0.8 && Math.abs(y) < 2.2) return { msg: 'Ce carbone porte déjà ses quatre liaisons : Br⁻ se lie au carbone chargé +.' };
    return { msg: 'Amenez Br⁻ sur le carbone chargé +, ou déplacez le groupe du carbone voisin.' };
  };
  const e1 = { reactifs: [sec, bromure], produits: [ter, bromure], cadre: CADRE, poignees: [poigneeG, poigneeBr], viser,
    fleches: [{ de: { l: ['C3', 'G'] }, a: { at: 'C2' }, dc: 0.8 }], etapes: ['Carbocation secondaire', `${K} migre avec son doublet`, 'Carbocation tertiaire, plus stable'] };
  const e2 = { reactifs: [ter, bromure], produits: [organique(G, 'produit transposé', { gSur: 'C2', br: 'C3' })], mobile: 1, attaquant: 'Br', cible: 'C3', approche: [0, -1.5], cadre: CADRE,
    fleches: [{ de: { lp: 'Br' }, a: { at: 'C3' }, dc: -1 }], etapes: ['Carbocation tertiaire', 'Br⁻ capture le carbocation', 'Produit de transposition'],
    viser: (x, y) => (Math.abs(x - ranger([ter, bromure]).pos.C3.x) < 0.8 && Math.abs(y) < 2.2 ? { id: 'capter' } : { msg: 'Amenez Br⁻ sur le carbone chargé +.' }) };
  const a = { reactifs: [sec, bromure], produits: [organique(G, 'produit sans transposition', { gSur: 'C3', br: 'C2' })], mobile: 1, attaquant: 'Br', cible: 'C2', approche: [0, -1.5], cadre: CADRE,
    poignees: [poigneeG, poigneeBr], viser, fleches: [{ de: { lp: 'Br' }, a: { at: 'C2' }, dc: -1 }], etapes: ['Carbocation secondaire', 'Br⁻ capture le carbocation', 'Produit sans transposition'] };
  return { e1, e2, a };
}
