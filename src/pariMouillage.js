// Pari dessiné sans simulation : droite de Zisman, plafonnée à cos θ = 1. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

export const cosTheta = g => Math.min(1, Math.max(0, 1 - 0.018 * (g - 30)));
export const analyserZisman = t => {
  const a = g => t[Math.round(g / 80 * (N - 1))];
  return {
    plafond: Math.max(...t) > 1.08 ? 'depasse' : 'juste',
    palier: Math.abs(a(5) - 1) <= 0.1 && Math.abs(a(25) - 1) <= 0.1 ? 'juste' : 'absent',
    sens: a(70) < a(35) - 0.25 ? 'juste' : a(70) > a(35) + 0.1 ? 'monte' : 'plat',
  };
};
const TXT = {
  plafond: ['Le maximum', { juste: 'cos θ ne dépasse jamais 1.', depasse: 'un cosinus ne peut pas dépasser 1.' }],
  palier: ['Sous γc', { juste: 'tant que γ ≤ 30, le liquide mouille totalement : cos θ = 1.', absent: 'sous γc = 30, le liquide s’étale totalement : cos θ reste égal à 1.' }],
  sens: ['Au-dessus de γc', { juste: 'plus γ est grande, moins le liquide mouille.', monte: 'un liquide de grande tension mouille moins : cos θ diminue.', plat: 'au-dessus de γc, l’angle augmente : cos θ diminue.' }],
};
export const PARI = {
  cle: 'mouillage-zisman-pari', xMax: 80, yMax: 1.2, pasX: 10, pasY: 0.2,
  nomX: 'γ du liquide (mN/m)', nomY: 'cos θ', unY: '', unX: 'mN/m', plage: 'de 0 à 80 mN/m',
  libelleLancer: 'Voir la vraie courbe', reference: cosTheta, nomReference: 'la vraie courbe', lecture: (x, y) => `${Math.round(x)} mN/m : cos θ = ${y.toFixed(2).replace('.', ',')}`,
  retours: t => Object.entries(analyserZisman(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: TXT[cle][0], txt: TXT[cle][1][code] })),
  conclusion: 'Droite de Zisman : un liquide mouille totalement si γ ≤ γc ; au-delà, cos θ diminue.',
};
