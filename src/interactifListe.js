// Toutes les questions interactives, et leur rangement par chapitre (interactifChapitres.js). Données sans React.
import { QUESTIONS_DOIGT } from './doigtListe';
import { ACTIVITES_SIM } from './directModele';
import { PARIS } from './pariListe';
import { lieuxDe } from './interactifChapitres';

export const TYPES = { doigt: 'Montre du doigt', pari: 'Pari dessiné', invisible: 'Dessine l’invisible', rate: 'Le TP raté' };
export const ACTIVITES = [
  ...QUESTIONS_DOIGT.map(q => ({ id: q.cle, cle: q.cle, type: 'doigt', niveaux: q.niveaux, nom: q.nom, q })),
  ...PARIS.map(p => ({ id: p.cle, cle: p.cle, type: 'pari', niveaux: [p.niveau], nom: p.nom })),
  ...ACTIVITES_SIM.map(a => ({ id: a.cle, cle: a.cle, type: a.type, niveaux: a.niveaux, nom: a.nom, sim: a })),
];
/** Les activités d'un chapitre, avec leur lieu : [{ ...activité, sousTheme, cap }] */
export const activitesDuChapitre = chap => ACTIVITES.flatMap(a => {
  const lieu = lieuxDe(a.cle).find(l => l.chap === chap);
  return lieu ? [{ ...a, sousTheme: lieu.sousTheme, cap: lieu.cap }] : [];
});
export const aDesActivites = chap => ACTIVITES.some(a => lieuxDe(a.cle).some(l => l.chap === chap));
