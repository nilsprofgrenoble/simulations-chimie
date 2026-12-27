// Paris dessinés sans simulation (2GT) : saturation et réactif limitant. Test : node src/pariThermique.test.mjs
import { N } from './pariModele.js';

const a = (t, x, xMax) => t[Math.round(x / xMax * (N - 1))];
// Courbe « monte en proportion puis palier » : y = min(x, palier)
function plafonnee({ xMax, palier, tol }, t) {
  const fin = a(t, xMax, xMax), debut = a(t, 0, xMax), mi = a(t, palier / 2, xMax);
  return {
    depart: debut <= tol ? 'juste' : 'haut',
    montee: Math.abs(mi - palier / 2) <= 1.5 * tol ? 'juste' : 'faux',
    palier: Math.abs(fin - palier) <= tol && Math.abs(a(t, (xMax + palier) / 2, xMax) - palier) <= tol ? 'juste' : fin > palier + tol ? 'monte' : 'faux',
  };
}
function pari(o, txt, { palier, tol }) {
  const reference = x => Math.min(x, palier);
  const analyser = t => plafonnee({ xMax: o.xMax, palier, tol }, t);
  return {
    ...o, reference, nomReference: 'la vraie courbe', libelleLancer: 'Voir la vraie courbe',
    retours: t => Object.entries(analyser(t)).map(([cle, code]) => ({ cle, ok: code === 'juste', titre: txt[cle][0], txt: txt[cle][1][code] })),
  };
}
const v = (n, d) => n.toFixed(d).replace('.', ',');

export const PARI_SEL = pari({
  cle: 'matiere-sel-pari', xMax: 60, yMax: 60, pasX: 10, pasY: 10, nomX: 'masse de sel ajoutée (g)', nomY: 'masse de sel dissoute', unY: 'g', unX: 'g', plage: 'de 0 à 60 g',
  lecture: (x, y) => `${Math.round(x)} g ajoutés : ${Math.round(y)} g dissous`,
  conclusion: 'Dans 100 g d’eau à 20 °C, on dissout au plus environ 36 g de sel : au-delà, la solution est saturée.',
}, {
  depart: ['Le départ', { juste: 'sans sel ajouté, rien n’est dissous.', haut: 'sans sel ajouté, il n’y a rien à dissoudre.' }],
  montee: ['Avant saturation', { juste: 'tout ce qu’on ajoute se dissout.', faux: 'avant saturation, tout le sel ajouté se dissout : la masse dissoute égale la masse ajoutée.' }],
  palier: ['Après saturation', { juste: 'palier : le surplus reste solide au fond.', monte: 'la solution sature vers 36 g : la courbe ne monte plus.', faux: 'au-delà de 36 g environ, la masse dissoute reste constante.' }],
}, { palier: 36, tol: 5 });

export const PARI_LIMITANT = pari({
  cle: 'matiere-limitant-pari', xMax: 2, yMax: 1.6, pasX: 0.4, pasY: 0.4, nomX: 'n(C) introduit (mol)', nomY: 'n(CO₂) formé', unY: 'mol', unX: 'mol', plage: 'de 0 à 2 mol',
  gradX: x => v(x, 1), gradY: y => v(y, 1), lecture: (x, y) => `${v(x, 1)} mol de C : ${v(y, 1)} mol de CO₂`,
  conclusion: 'Tant que C est limitant, n(CO₂) = n(C). Ensuite O₂ est limitant : n(CO₂) reste à 0,80 mol.',
}, {
  depart: ['Le départ', { juste: 'sans carbone, pas de CO₂.', haut: 'sans carbone, il ne se forme pas de CO₂.' }],
  montee: ['C limitant', { juste: 'une mole de CO₂ par mole de C.', faux: 'tant que C manque, il se forme une mole de CO₂ par mole de C.' }],
  palier: ['O₂ limitant', { juste: 'palier à 0,80 mol : tout le dioxygène est consommé.', monte: 'il n’y a que 0,80 mol de O₂ : on ne peut pas former plus de CO₂.', faux: 'au-delà de 0,80 mol de C, n(CO₂) reste égal à 0,80 mol.' }],
}, { palier: 0.8, tol: 0.12 });
