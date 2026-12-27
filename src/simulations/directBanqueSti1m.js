// Questions en direct de 1STI2D : énoncés courts, données sur le schéma. Capacités = sous-thèmes du site (BO).
import SOUS_THEMES from '../sousThemes.sti2d.js';

const qcm = (id, cap, niv, enonce, choix, bonne, explication, extra = {}) => ({ id, cap, niv, type: 'qcm', enonce, choix, bonne, explication, ...extra });
const num = (id, cap, niv, enonce, unite, calcul, attendue, explication, tol = 2, extra = {}) => ({ id, cap, niv, type: 'num', enonce, unite, calcul, attendue, tol_rel: tol / 100, explication, ...extra });
const chapitre = (id, titre, rubrique, sous, questions) => {
  const liste = sous.map(s => SOUS_THEMES[id].find(x => x.id === s));
  return { niveau: '1STI2D', rubrique, titre, themes: liste.map(s => [s.id, s.nom]), capacites: liste.map(s => [s.id, s.capacite, s.id, s.id]), questions };
};

export const BANQUE_STI1M = {
  'sti1-mesure': chapitre('sti1-mesure', 'Mesure et incertitudes', 'Mesure et incertitudes', ["sti1mes-variabilite", "sti1mes-incertitude", "sti1mes-reference"], [
      qcm('m1-juste', 'sti1mes-variabilite', 2, 'Des mesures groupées mais loin de la référence : elles sont…',
        ['fidèles mais pas justes', 'justes mais pas fidèles', 'justes et fidèles', 'ni justes ni fidèles'], 0,
        'Fidèle : mesures proches entre elles. Juste : proches de la référence.\nUne erreur systématique explique l’écart.', { figure: 'ta-m1-juste' }),
      qcm('m1-source', 'sti1mes-variabilite', 1, 'Une balance non remise à zéro provoque une erreur…',
        ['systématique', 'aléatoire', 'nulle', 'd’arrondi'], 0,
        'Elle décale toutes les mesures du même côté : répéter ne la supprime pas.', { figure: 'ta-m1-source' }),
      qcm('m1-serie', 'sti1mes-variabilite', 1, 'Pourquoi répéter une mesure ?',
        ['Pour estimer sa variabilité', 'Pour supprimer toute erreur', 'Pour changer l’unité', 'Pour augmenter la grandeur'], 0,
        'La répétition montre la dispersion des valeurs ; la moyenne en est la meilleure estimation.', { figure: 'ta-m1-serie' }),
      qcm('m1-typea', 'sti1mes-incertitude', 2, 'Avec 4 fois plus de mesures, u = s / √n est à peu près…',
        ['divisée par 2', 'divisée par 4', 'multipliée par 2', 'inchangée'], 0,
        '√4 = 2 : l’incertitude-type de la moyenne est divisée par 2 (à s constant).', { figure: 'ta-m1-typea' }),
      qcm('m1-ecriture', 'sti1mes-incertitude', 2, 'Quelle écriture est correcte ?',
        ['U = (12,4 ± 0,2) V', 'U = 12,4236 ± 0,2 V', 'U = 12 ± 0,2352 V', 'U = 12,4 V ± 2'], 0,
        'La valeur s’arrondit au même rang que l’incertitude-type, avec l’unité.', { figure: 'ta-m1-ecriture' }),
      qcm('m1-reference', 'sti1mes-reference', 2, 'x = 9,9 ; u = 0,1 ; référence 10,0. Le résultat est…',
        ['compatible avec la référence', 'incompatible avec la référence', 'forcément faux', 'impossible à comparer'], 0,
        'L’écart vaut 1 u : il est raisonnable.\nAu-delà de 2 u environ, on doute du résultat ou du modèle.', { figure: 'ta-m1-reference' }),
  ]),
};
