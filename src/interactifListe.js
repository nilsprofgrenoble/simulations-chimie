// Toutes les questions interactives, et leur rangement par chapitre (interactifChapitres.js). Données sans React.
import { QUESTIONS_DOIGT } from './doigtListe';
import { ACTIVITES_SIM } from './directModele';
import { PARIS } from './pariListe';
import { lieuxDe } from './interactifChapitres';
import { BROUILLONS_OUVERTS, niveauEnPreparation } from './niveauxBrouillon';

export const TYPES = { doigt: 'Montre du doigt', pari: 'Pari dessiné', invisible: 'Dessine l’invisible', rate: 'Le TP raté', robot: 'Le robot obéissant', charge: 'La charge (ou la masse) cachée', selon: 'Selon vous', encore: 'Ça marche encore ?', bilan: 'Avant / après le chapitre' };
const TOUTES = [
  ...QUESTIONS_DOIGT.map(q => ({ id: q.cle, cle: q.cle, type: 'doigt', niveaux: q.niveaux, nom: q.nom, q })),
  ...PARIS.map(p => ({ id: p.cle, cle: p.cle, type: 'pari', niveaux: [p.niveau], nom: p.nom })),
  ...ACTIVITES_SIM.map(a => ({ id: a.cle, cle: a.cle, type: a.type, niveaux: a.niveaux, nom: a.nom, sim: a })),
];
// les activités d’un niveau en préparation ne sont montrées qu’à ceux qui peuvent le voir
export const ACTIVITES = TOUTES.filter(a => BROUILLONS_OUVERTS || !a.niveaux.every(niveauEnPreparation));
/** Les activités d'un chapitre, avec leur lieu : [{ ...activité, sousTheme, cap }] */
export const activitesDuChapitre = chap => ACTIVITES.flatMap(a => {
  const lieu = lieuxDe(a.cle).find(l => l.chap === chap);
  return lieu ? [{ ...a, sousTheme: lieu.sousTheme, cap: lieu.cap }] : [];
});
export const aDesActivites = chap => ACTIVITES.some(a => lieuxDe(a.cle).some(l => l.chap === chap));
