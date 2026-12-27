// Schémas des questions en direct de TSTI2D : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

export const DESSINS_STI2M = {
  'tb-m2-juste': cartes('Des mesures groupées mais loin de la référence : elles sont… groupées oui ; sur la cible non', [['groupées', 'oui'], ['sur la cible', 'non']], 21),
  'tb-m2-source': ligne('Une balance non remise à zéro provoque une erreur… balance : 0,4 g à vide', 'balance : 0,4 g à vide', undefined, 24),
  'tb-m2-serie': ligne('Pourquoi répéter une mesure ? 10 mesures de la même longueur', '10 mesures de la même longueur', undefined, 20),
  'tb-m2-typea': cartes('Avec 4 fois plus de mesures, u = s / √n est à peu près… n mesures ; 4n mesures', [['n', 'mesures'], ['4n', 'mesures']], 21),
  'tb-m2-ecriture': ligne('Quelle écriture est correcte ? u = 0,2 V', 'u = 0,2 V', undefined, 24),
  'tb-m2-reference': cartes('x = 9,9 ; u = 0,1 ; référence 10,0. Le résultat est… mesure 9,9 ; référence 10,0 ; u 0,1', [['mesure', '9,9'], ['référence', '10,0'], ['u', '0,1']], 18),
};
