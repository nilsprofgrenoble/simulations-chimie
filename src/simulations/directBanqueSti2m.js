// Questions en direct de TSTI2D : énoncés courts, données sur le schéma. Capacités = sous-thèmes du site (BO).
import SOUS_THEMES from '../sousThemes.sti2d.js';

const qcm = (id, cap, niv, enonce, choix, bonne, explication, extra = {}) => ({ id, cap, niv, type: 'qcm', enonce, choix, bonne, explication, ...extra });
const num = (id, cap, niv, enonce, unite, calcul, attendue, explication, tol = 2, extra = {}) => ({ id, cap, niv, type: 'num', enonce, unite, calcul, attendue, tol_rel: tol / 100, explication, ...extra });
const chapitre = (id, titre, rubrique, sous, questions) => {
  const liste = sous.map(s => SOUS_THEMES[id].find(x => x.id === s));
  return { niveau: 'TSTI2D', rubrique, titre, themes: liste.map(s => [s.id, s.nom]), capacites: liste.map(s => [s.id, s.capacite, s.id, s.id]), questions };
};

export const BANQUE_STI2M = {
  'sti2-mesure': chapitre('sti2-mesure', 'Mesure et incertitudes', 'Mesure et incertitudes', ["sti2mes-variabilite", "sti2mes-incertitude", "sti2mes-reference"], [
      qcm('m2-juste', 'sti2mes-variabilite', 2, 'Des mesures groupées mais loin de la référence : elles sont…',
        ['fidèles mais pas justes', 'justes mais pas fidèles', 'justes et fidèles', 'ni justes ni fidèles'], 0,
        'Fidèle : mesures proches entre elles. Juste : proches de la référence.\nUne erreur systématique explique l’écart.', { figure: 'tb-m2-juste' }),
      qcm('m2-source', 'sti2mes-variabilite', 1, 'Une balance non remise à zéro provoque une erreur…',
        ['systématique', 'aléatoire', 'nulle', 'd’arrondi'], 0,
        'Elle décale toutes les mesures du même côté : répéter ne la supprime pas.', { figure: 'tb-m2-source' }),
      qcm('m2-serie', 'sti2mes-variabilite', 1, 'Pourquoi répéter une mesure ?',
        ['Pour estimer sa variabilité', 'Pour supprimer toute erreur', 'Pour changer l’unité', 'Pour augmenter la grandeur'], 0,
        'La répétition montre la dispersion des valeurs ; la moyenne en est la meilleure estimation.', { figure: 'tb-m2-serie' }),
      qcm('m2-typea', 'sti2mes-incertitude', 2, 'Avec 4 fois plus de mesures, u = s / √n est à peu près…',
        ['divisée par 2', 'divisée par 4', 'multipliée par 2', 'inchangée'], 0,
        '√4 = 2 : l’incertitude-type de la moyenne est divisée par 2 (à s constant).', { figure: 'tb-m2-typea' }),
      qcm('m2-ecriture', 'sti2mes-incertitude', 2, 'Quelle écriture est correcte ?',
        ['U = (12,4 ± 0,2) V', 'U = 12,4236 ± 0,2 V', 'U = 12 ± 0,2352 V', 'U = 12,4 V ± 2'], 0,
        'La valeur s’arrondit au même rang que l’incertitude-type, avec l’unité.', { figure: 'tb-m2-ecriture' }),
      qcm('m2-reference', 'sti2mes-reference', 2, 'x = 9,9 ; u = 0,1 ; référence 10,0. Le résultat est…',
        ['compatible avec la référence', 'incompatible avec la référence', 'forcément faux', 'impossible à comparer'], 0,
        'L’écart vaut 1 u : il est raisonnable.\nAu-delà de 2 u environ, on doute du résultat ou du modèle.', { figure: 'tb-m2-reference' }),
  ]),
};
