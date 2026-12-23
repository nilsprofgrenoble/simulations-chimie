// Molécules « vivantes » de la régiosélectivité de l’addition de HBr (BTS) : deux étapes par voie (carbocation puis attaque de Br⁻).
import { molecule } from "./molVivanteModele.js";

// Carbones de la double liaison : g à gauche (x = 0), d à droite (x = 1). subs = [haut, bas] : 'H' ou un groupe alkyle
export const ALC_VIVANT = {
  propene: { g: ['H', 'H'], d: ['H', 'CH₃'], gauche: 1, droite: 2 },
  but1ene: { g: ['H', 'H'], d: ['H', 'C₂H₅'], gauche: 1, droite: 2 },
  mpropene: { g: ['H', 'H'], d: ['CH₃', 'CH₃'], gauche: 1, droite: 2 },
  mbut2ene: { g: ['CH₃', 'CH₃'], d: ['H', 'CH₃'], gauche: 2, droite: 3 },
};
const ALK = { d: 1.15, h: 0.82 };
function sousAtomes(C, x, subs, angles) {
  return subs.map((s, i) => {
    const a = (angles[i] * Math.PI) / 180, id = `${C}${i}`, r = s === 'H' ? ALK.h : ALK.d;
    return [id, s === 'H' ? 'H' : 'R', x + r * Math.cos(a), r * Math.sin(a), s === 'H' ? {} : { lab: s }];
  });
}
// etat : 'alcene', { h: 'g' | 'd' } (carbocation : H fixé sur ce carbone), { h, br: true } (produit)
function organique(def, etat, nom) {
  const alc = etat === 'alcene', h = alc ? null : etat.h, c = h === 'g' ? 'd' : 'g';
  const angles = cote => (alc ? (cote === 'g' ? [-125, 125] : [-55, 55]) : cote === 'g' ? [180, 100] : [0, 80]);
  const lourds = [['Cg', 'C', 0, 0, !alc && c === 'g' && !etat.br ? { q: 1, qA: -90 } : {}], ['Cd', 'C', 1.2, 0, !alc && c === 'd' && !etat.br ? { q: 1, qA: -90 } : {}],
    ...sousAtomes('Cg', 0, def.g, angles('g')), ...sousAtomes('Cd', 1.2, def.d, angles('d'))];
  const liaisons = [['Cg', 'Cd', alc ? 2 : 1], ...['Cg0', 'Cg1'].map(i => ['Cg', i, 1]), ...['Cd0', 'Cd1'].map(i => ['Cd', i, 1])];
  if (!alc) { const x = h === 'g' ? 0 : 1.2; lourds.push(['Hp', 'H', x, -ALK.h]); liaisons.push([h === 'g' ? 'Cg' : 'Cd', 'Hp', 1]); }
  if (etat.br) { const x = c === 'g' ? 0 : 1.2; lourds.push(['Br', 'Br', x, -1.3, { lp: 3 }]); liaisons.push([c === 'g' ? 'Cg' : 'Cd', 'Br', 1]); }
  return molecule({ nom, lourds, liaisons });
}
const hbr = molecule({ nom: 'HBr', lourds: [['Hp', 'H', 0, 0], ['Br', 'Br', 0, -0.95, { lp: 3, lpA: [-90, 0, 180] }]], liaisons: [['Hp', 'Br', 1]] });
const bromure = molecule({ nom: 'ion bromure', lourds: [['Br', 'Br', 0, 0, { q: -1, lp: 4, lpA: [-90, 0, 180, 90], qA: -45 }]] });

// h = numéro du carbone qui reçoit H (comme dans regioModele)
export function scenesRegio(id, h) {
  const def = ALC_VIVANT[id], cote = h === def.gauche ? 'g' : 'd', c = cote === 'g' ? 'Cd' : 'Cg', Ch = cote === 'g' ? 'Cg' : 'Cd';
  const alcene = organique(def, 'alcene', 'alcène'), cation = organique(def, { h: cote }, 'carbocation'), produit = organique(def, { h: cote, br: true }, 'bromoalcane');
  const e1 = { reactifs: [alcene, hbr], produits: [cation, bromure], mobile: 1, attaquant: 'Hp', cible: Ch, ciblesOk: [c, 'Cg0', 'Cg1', 'Cd0', 'Cd1'], approche: [0, -1.35],
    fleches: [{ de: { l: ['Cg', 'Cd'] }, a: { at: 'Hp' }, dc: cote === 'g' ? -0.7 : 0.7 }, { de: { l: ['Hp', 'Br'] }, a: { at: 'Br' }, dc: cote === 'g' ? 0.7 : -0.7 }],
    nonDefaut: 'HBr s’ajoute sur la double liaison : visez l’un de ses deux carbones.', non: { R: 'Visez un carbone de la double liaison, pas un groupe alkyle.' } };
  const e2 = { reactifs: [cation, bromure], produits: [produit], mobile: 1, attaquant: 'Br', cible: c, approche: [0, -1.6], fleches: [{ de: { lp: 'Br' }, a: { at: c }, dc: -1 }] };
  return { e1, e2, carbone: id2 => (id2.startsWith('Cg') ? def.gauche : def.droite) };
}
