// Molécules « vivantes » de l’addition de Br₂ (BTS), vues en perspective : la liaison C=C est horizontale, les groupes partent vers l’avant (coin)
// ou vers l’arrière (hachures), les atomes de brome arrivent par le dessus ou par le dessous.
import { molecule, ranger } from "./molVivanteModele.js";

const D = 1.5; // écart C2–C3
// groupes de chaque carbone : [vers l’avant, vers l’arrière] ; cyc = 1,2-diméthylcyclohexène (cycle devant, CH₃ derrière)
const SUBS = { Z: [['CH₃', 'H'], ['CH₃', 'H']], E: [['CH₃', 'H'], ['H', 'CH₃']], cyclo: [['CH₂', 'H'], ['CH₂', 'H']], cyc: [['CH₂', 'CH₃'], ['CH₂', 'CH₃']] };
// devant[i] : le groupe carboné du carbone i est-il vers l’avant (+1) ou vers l’arrière (−1) ?
export const devant = alc => (alc === 'E' ? [1, -1] : [1, 1]);
const CADRE = [-2.55, 2.55];

// bas[i] : de combien les groupes du carbone i s’écartent vers le bas (+1) ou vers le haut (−1) pour laisser la place au brome
export function organique(alc, nom, { bas = [0, 0], double = false, br = [], pont = 0, plus = () => {} }) {
  const lourds = [['C2', 'C', 0, 0], ['C3', 'C', D, 0]], liaisons = [['C2', 'C3', double ? 2 : 1]];
  [0, 1].forEach(i => {
    const C = i ? 'C3' : 'C2', x = i ? D : 0;
    SUBS[alc][i].forEach((lab, k) => {
      const av = k === 0, h = lab === 'H'; // av : vers l’avant
      const ang = i ? (av ? 35 : -35) + 10 * bas[i] : (av ? 145 : 215) - 10 * bas[i];
      const r = h ? 0.85 : 1.15, t = (ang * Math.PI) / 180, id = (av ? 'F' : 'B') + (i + 2);
      lourds.push([id, h ? 'H' : 'R', x + r * Math.cos(t), r * Math.sin(t), h ? {} : { lab }]);
      liaisons.push([C, id, 1, av ? 'coin' : 'arriere']);
    });
  });
  if (pont) { lourds.push(['Br1', 'Br', D / 2, -1.3 * pont, { q: 1, lp: 2, lpA: pont > 0 ? [-145, -35] : [145, 35], qA: -90 * pont }]); liaisons.push(['C2', 'Br1', 1], ['C3', 'Br1', 1]); }
  for (const [id, C, s] of br) { lourds.push([id, 'Br', C === 'C3' ? D : 0, -1.25 * s, { lp: 3, lpA: [180, 0, -90 * s] }]); liaisons.push([C, id, 1]); }
  plus(lourds, liaisons); // groupes ajoutés par d’autres réactifs
  return molecule({ nom, cy: 0, lourds, liaisons });
}
const br2 = molecule({ nom: 'Br₂', cy: 0, lourds: [['Br1', 'Br', 0, 0, { lp: 3, lpA: [120, 180, 240] }], ['Br2', 'Br', 0.95, 0, { lp: 3, lpA: [-60, 0, 60] }]], liaisons: [['Br1', 'Br2', 1]] });
const bromure = molecule({ nom: 'ion bromure', cy: 0, lourds: [['Br2', 'Br', 0, 0, { q: -1, lp: 4, lpA: [-90, 0, 180, 90], qA: -45 }]] });

// s = +1 : Br₂ arrive par la face supérieure ; −1 : par la face inférieure. attaque = carbone qui reçoit Br⁻
export function scenesBr(alc, face, attaque) {
  const s = face === 'dessus' ? 1 : -1, iA = attaque === 'C2' ? 0 : 1, autre = iA ? 'C2' : 'C3';
  const alcene = organique(alc, 'alcène', { double: true }), pont = organique(alc, 'ion bromonium', { bas: [s, s], pont: s });
  const bas = [s, s]; bas[iA] = -s;
  const produit = organique(alc, 'dibromoalcane', { bas, br: [['Br1', autre, s], ['Br2', attaque, -s]] });
  const e1 = {
    reactifs: [alcene, br2], produits: [pont, bromure], mobile: 1, attaquant: 'Br1', cible: 'C2', approche: [D / 2, -1.5 * s], contactPos: { Br1: [D / 2, -1.5 * s], Br2: [D / 2, -2.45 * s] }, cadre: CADRE,
    fleches: [{ de: { l: ['C2', 'C3'] }, a: { at: 'Br1' }, dc: -0.6 * s }, { de: { l: ['Br1', 'Br2'] }, a: { at: 'Br2' }, dc: -0.7 * s }],
    etapes: ['Étape 1 : Br₂ face à la double liaison', 'La double liaison attaque Br₂', 'Ion bromonium et ion bromure'],
    nonDefaut: 'Amenez Br₂ au-dessus ou au-dessous de la double liaison C=C.',
  };
  const rang = ranger([pont, bromure]), pos2 = rang.pos.C2.x, pos3 = rang.pos.C3.x; // abscisses des carbones à l’étape 2
  const e2 = {
    reactifs: [pont, bromure], produits: [produit], mobile: 1, attaquant: 'Br2', cible: attaque, approche: [0, 1.5 * s], cadre: CADRE,
    fleches: [{ de: { lp: 'Br2' }, a: { at: attaque }, dc: iA ? 0.8 * s : -0.8 * s }, { de: { l: [attaque, 'Br1'] }, a: { at: 'Br1' }, dc: iA ? 0.6 * s : -0.6 * s }],
    etapes: ['Étape 2 : Br⁻ face à l’ion bromonium', 'Br⁻ ouvre le pont', 'Produit : les deux Br de part et d’autre'],
    viser: (x, y) => {
      const c = Math.abs(x - pos2) < Math.abs(x - pos3) ? 'C2' : 'C3', xc = c === 'C2' ? pos2 : pos3;
      if (Math.abs(x - xc) > 1.2 || Math.abs(y) > 3.2) return { msg: 'Amenez Br⁻ près de l’un des deux carbones du pont.' };
      if (y * s < 0.45) return { msg: 'Impossible de ce côté : la face est occupée par le pont Br⁺. Br⁻ attaque par la face opposée.' };
      return { id: c };
    },
    nonDefaut: 'Amenez Br⁻ près de l’un des deux carbones du pont.',
  };
  // abscisses de l’étape 1 (alcène à gauche, Br₂ à droite) : la zone de dépôt entoure la double liaison
  const r1 = ranger([alcene, br2]), x0 = r1.pos.C2.x;
  e1.viser = (x, y) => (x < x0 - 1.2 || x > x0 + D + 1.2 || Math.abs(y) > 3.2 ? { msg: 'Amenez Br₂ au-dessus ou au-dessous de la double liaison C=C.' }
    : Math.abs(y) < 0.45 ? { msg: 'Br₂ n’arrive pas dans le plan de l’alcène : la liaison π se trouve au-dessus et au-dessous de ce plan.' }
      : { id: 'C2', face: y < 0 ? 'dessus' : 'dessous' });
  return { e1, e2 };
}

// Descripteurs du produit LUS sur ce dessin : priorités Br > autre carbone > CH₃ (ou CH₂) > H ; produit mixte négatif ⇒ R
export function lettresDessin(alc, face, attaque) {
  const s = face === 'dessus' ? 1 : -1;
  return ['C2', 'C3'].map((C, i) => { const sBr = C === attaque ? -s : s, sx = i ? -1 : 1; return sBr * sx * devant(alc)[i] > 0 ? 'R' : 'S'; });
}
