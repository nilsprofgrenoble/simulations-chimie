// Questions en direct de 1STL : énoncés courts, données sur le schéma. Capacités = sous-thèmes du site (BO).
import { SOUS_THEMES } from '../sousThemes.js';

const qcm = (id, cap, niv, enonce, choix, bonne, explication, extra = {}) => ({ id, cap, niv, type: 'qcm', enonce, choix, bonne, explication, ...extra });
const num = (id, cap, niv, enonce, unite, calcul, attendue, explication, tol = 2, extra = {}) => ({ id, cap, niv, type: 'num', enonce, unite, calcul, attendue, tol_rel: tol / 100, explication, ...extra });
const chapitre = (id, titre, rubrique, sous, questions) => {
  const liste = sous.map(s => SOUS_THEMES[id].find(x => x.id === s));
  return { niveau: '1STL', rubrique, titre, themes: liste.map(s => [s.id, s.nom]), capacites: liste.map(s => [s.id, s.capacite, s.id, s.id]), questions };
};

export const BANQUE_STL1D = {
  'stl1-pcm-acides-bases': chapitre('stl1-pcm-acides-bases', 'Acides et bases', 'PCM', ["ab1-ph", "ab1-dilution", "ab1-force", "ab1-ke", "ab1-predominance", "ab1-tampon"], [
      num('s1d-ph', 'ab1-ph', 2, 'Quel est le pH ?\nOn donne : pH = −log[H₃O⁺].', null,
        () => -Math.log10(1e-3), 3,
        'pH = −log(10⁻³) = 3\nLe logarithme décimal de 10⁻³ vaut −3.', 2, { sansUnite: true, figure: 'tv-s1d-ph' }),
      qcm('s1d-dil', 'ab1-dilution', 1, 'On dilue un acide. Son pH…',
        ['augmente, vers 7', 'diminue, vers 0', 'reste le même', 'dépasse 14'], 0,
        'La concentration en H₃O⁺ diminue : le pH monte, sans jamais dépasser 7 pour un acide.', { figure: 'tv-s1d-dil' }),
      qcm('s1d-force', 'ab1-force', 2, 'Un acide faible dans l’eau : quelle flèche ?',
        ['Double flèche (équilibre)', 'Simple flèche', 'Aucune flèche', 'Flèche de résonance'], 0,
        'La transformation est limitée : les réactifs et produits coexistent.', { figure: 'tv-s1d-force' }),
      qcm('s1d-ke', 'ab1-ke', 2, 'À 25 °C, le pH de l’eau pure vaut…',
        ['7', '0', '14', '1'], 0,
        'Ke = [H₃O⁺][HO⁻] = 10⁻¹⁴ et [H₃O⁺] = [HO⁻] = 10⁻⁷ : pH = 7.', { figure: 'tv-s1d-ke' }),
      qcm('s1d-pred', 'ab1-predominance', 2, 'pKa = 4,8 et pH = 7. L’espèce prédominante est…',
        ['la base conjuguée', 'l’acide', 'les deux en parts égales', 'aucune'], 0,
        'pH > pKa : la forme basique du couple est majoritaire.', { figure: 'tv-s1d-pred' }),
      qcm('s1d-tampon', 'ab1-tampon', 2, 'On ajoute un peu d’acide à une solution tampon. Son pH…',
        ['varie très peu', 'chute brutalement', 'monte à 14', 'devient 7'], 0,
        'Une solution tampon limite les variations de pH lors d’un ajout modéré ou d’une dilution.', { figure: 'tv-s1d-tampon' }),
  ]),
};
