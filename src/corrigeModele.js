// Le corrigé qu'envoie l'appareil du professeur pour qu'une activité compte au classement (supabase/89) :
// { w, h, m, ok: [polygones], ko: [polygones] } ; la réponse de l'élève est un point [x, y] en fractions de w et h.
// « Montre du doigt » : les zones du schéma. « TP raté » et « Dessine l'invisible » : les zones du carré [0, 1] qui codent une bonne réponse.
import { contour, MARGE } from './doigtModele.js';
import { coderCompo } from './directModele.js';
import { reussis, coderProgramme } from './robotModele.js';
import { zonesJustes } from './chargeModele.js';
import { zoneSelon } from './selonModele.js';
import { juger, reussi, attendu } from './invisibleModele.js';

export const corrigeDoigt = (q, W, H) => ({ w: W, h: H, m: MARGE, ok: q.ok.map(contour), ko: q.erreurs.map(e => contour(e[0])) });

const carre = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export function corrigeSim(a) {
  if (a.type === 'rate') {
    const n = a.jeu.erreurs.findIndex(e => e.id === a.jeu.dossiers[a.k][0]), N = a.jeu.erreurs.length;
    return { w: 1, h: 1, m: 0, ok: [carre(n / N, -0.1, (n + 1) / N, 1.1)], ko: [] };
  }
  // Avant le chapitre : pas de corrigé, donc pas de points. Après : un point pour les cinq réponses justes.
  if (a.type === 'bilan') return a.moment === 'avant' ? null : { w: 1, h: 1, m: 0, ko: [], ok: [carre(0, -0.1, 1 / 3 ** a.sujets.length, 1.1)] };
  if (a.type === 'encore') {
    const n = a.items.reduce((s, x, i) => s + (x.v ? 1 << i : 0), 0), N = 1 << a.items.length;
    return { w: 1, h: 1, m: 0, ko: [], ok: [carre(n / N, -0.1, (n + 1) / N, 1.1)] };
  }
  if (a.type === 'selon') return { w: 1, h: 1, m: 0, ko: [], ok: [carre(...zoneSelon(a))] };
  if (a.type === 'charge') return { w: 1, h: 1, m: 0, ko: [], ok: zonesJustes(a).map(z => carre(...z)) };
  if (a.type === 'robot') {      // tous les programmes réussis, chacun codé par un point
    const e = 2e-6, r = v => Math.round(v * 1e7) / 1e7;
    return { w: 1, h: 1, m: 0, ko: [], ok: reussis(a.P).map(p => { const [x, y] = coderProgramme(a.P, p); return carre(r(x - e), r(y - e), r(x + e), r(y + e)); }) };
  }
  // toutes les compositions acceptées : à une entité près de l'attendue (la tolérance de juger)
  const juste = attendu(a.D, a.moment.ajouts);
  const compos = Object.keys(a.D.especes).reduce((l, k) => l.flatMap(c => [-1, 0, 1].map(d => (juste[k] || 0) + d).filter(v => v >= 0 && v <= 20).map(v => ({ ...c, [k]: v }))), [{}]);
  const e = 1e-5;
  return { w: 1, h: 1, m: 0, ko: [], ok: compos.filter(c => reussi(juger(a.D, a.moment.ajouts, c))).map(c => { const [x, y] = coderCompo(a.D, c); return carre(x - e, y - e, x + e, y + e); }) };
}
