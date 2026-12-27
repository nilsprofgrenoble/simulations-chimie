// Schémas des questions en direct de 1STL : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

export const DESSINS_STL1D = {
  'tv-s1d-ph': ligne('Quel est le pH ? [H₃O⁺] = 10⁻³', '[H₃O⁺] = 10⁻³', undefined, 24),
  'tv-s1d-dil': transfo('On dilue un acide. Son pH… acide pH 2 vers dilué', 'acide pH 2', 'dilué'),
  'tv-s1d-force': cartes('Un acide faible dans l’eau : quelle flèche ? acide fort → ; acide faible ⇌', [['acide fort', '→'], ['acide faible', '⇌']], 21),
  'tv-s1d-ke': ligne('À 25 °C, le pH de l’eau pure vaut… eau pure, 25 °C', 'eau pure, 25 °C', undefined, 24),
  'tv-s1d-pred': cartes('pKa = 4,8 et pH = 7. L’espèce prédominante est… pKa 4,8 ; pH 7', [['pKa', '4,8'], ['pH', '7']], 21),
  'tv-s1d-tampon': ligne('On ajoute un peu d’acide à une solution tampon. Son pH… solution tampon', 'solution tampon', undefined, 24),
};
