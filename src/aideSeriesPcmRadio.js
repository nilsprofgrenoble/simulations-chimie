// « L'aide qui s'efface » : TSTL, PCM, radioactivité. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });
const MODES = { a: { nom: 'α', part: '⁴₂He', dA: 4, dZ: 2 }, m: { nom: 'β⁻', part: '⁰₋₁e', dA: 0, dZ: -1 }, p: { nom: 'β⁺', part: '⁰₊₁e', dA: 0, dZ: 1 } };

const equation = {
  id: 'equation', court: 'Équation', titre: 'Écrire une désintégration',
  // [noyau père, Z, fils, mode]
  cas: [['²²²Rn', 222, 86, '²¹⁸Po', 'a'], ['¹⁴C', 14, 6, '¹⁴N', 'm'], ['¹⁸F', 18, 9, '¹⁸O', 'p'], ['¹³¹I', 131, 53, '¹³¹Xe', 'm'], ['²²⁶Ra', 226, 88, '²²²Rn', 'a'], ['¹¹C', 11, 6, '¹¹B', 'p'], ['²³⁸U', 238, 92, '²³⁴Th', 'a']]
    .map(([pere, A, Z, fils, m], k) => ({ pere, A, Z, fils, m, k })),
  faire({ pere, A, Z, fils, m, k }) {
    const M = MODES[m];
    return {
      enonce: `Le noyau ${pere} (Z = ${Z}) est radioactif ${M.nom}. Trouvez le nombre de nucléons A et le numéro atomique Z du noyau formé (sans unité), puis écrivez l’équation.`,
      schema: tableau(['noyau', 'A', 'Z', 'radioactivité'], [pere, String(A), String(Z), M.nom]),
      lignes: [
        choix('particule', 'La particule émise', `La radioactivité ${M.nom} émet :`, tourner(['⁴₂He', '⁰₋₁e', '⁰₊₁e'], k), M.part, 'α : noyau d’hélium. β⁻ : électron. β⁺ : positon.'),
        nombre('a', 'Les nucléons', { avant: `A = ${A} − ${M.dA} =`, vrai: A - M.dA, texte: String(A - M.dA), unite: '', aide: 'Le nombre total de nucléons se conserve.' }),
        nombre('z', 'La charge', { avant: `Z = ${Z} − ${M.dZ < 0 ? '(−1)' : M.dZ} =`, vrai: Z - M.dZ, texte: String(Z - M.dZ), unite: '', aide: 'La charge totale se conserve.' }),
        choix('bilan', 'L’équation', 'L’équation s’écrit :', tourner([`${pere} → ${fils} + ${M.part}`, `${pere} + ${M.part} → ${fils}`], k + 1), `${pere} → ${fils} + ${M.part}`, 'Le noyau père se transforme en noyau fils et émet la particule. Il peut s’y ajouter un photon γ.'),
      ],
    };
  },
};

// [noyau, demi-vie, unité, activité initiale en MBq]
const ISO = [['iode 131', 8.02, 'j', 400], ['fluor 18', 110, 'min', 300], ['technétium 99m', 6.01, 'h', 800], ['radon 222', 3.82, 'j', 50], ['césium 137', 30, 'ans', 90], ['carbone 11', 20.4, 'min', 600], ['cobalt 60', 5.27, 'ans', 200]];
const decroissance = {
  id: 'decroissance', court: 'Décroissance', titre: 'Loi de décroissance et demi-vie',
  cas: ISO.map(([nom, T, u, A0], k) => ({ nom, T, u, A0, n: [3, 2, 4, 2, 3, 2, 4][k], k })),
  faire({ nom, T, u, A0, n, k }) {
    const t = Number((n * T).toFixed(2)), reste = A0 / 2 ** n, lam = Math.LN2 / T, inv = `${u === 'ans' ? 'an' : u}⁻¹`, avec = x => `${sci(x)} ${inv}`;
    return {
      enonce: `La demi-vie ${/^[aeiou]/.test(nom) ? 'de l’' : 'du '}${nom} vaut ${ecrire(T, 2, 3)}${NB}${u === 'j' ? 'jours' : u}. Une source a une activité initiale A₀ = ${A0}${NB}MBq. Trouvez la constante radioactive λ (en ${inv}), puis l’activité en MBq au bout de ${ecrire(t, 2, 4)}${NB}${u === 'j' ? 'jours' : u}.`,
      schema: { type: 'graphe', abscisse: `t (${u})`, ordonnee: 'A (MBq)', points: Array.from({ length: 81 }, (_, i) => [(i / 80) * (n + 1) * T, A0 * 2 ** (-(i / 80) * (n + 1))]), marques: [[T, A0 / 2, 'A₀ / 2 à t½']] },
      lignes: [
        choix('loi', 'La loi', 'La loi de décroissance s’écrit :', tourner(['N = N₀ × exp(−λ t)', 'N = N₀ − λ t', 'N = N₀ × exp(λ t)'], k), 'N = N₀ × exp(−λ t)', 'dN = −λ N dt : la diminution est proportionnelle à N.'),
        choix('lambda', 'La constante radioactive', 'λ = ln 2 / t½ vaut environ :', tourner([avec(lam), avec(Math.LN2 * T), avec(1 / lam)], k + 1), avec(lam), 'On divise ln 2 ≈ 0,693 par la demi-vie.'),
        nombre('demivies', 'Le nombre de demi-vies', { avant: `n = t / t½ = ${ecrire(t, 2, 4)} / ${ecrire(T, 2, 3)} =`, vrai: n, texte: String(n), unite: '', aide: 'Sans unité.' }),
        nombre('activite', 'L’activité restante', { avant: `A = ${A0} / ${2 ** n} =`, vrai: reste, texte: ecrire(reste, 2, 3), unite: 'MBq', aide: 'L’activité est divisée par 2 à chaque demi-vie.' }),
      ],
    };
  },
};

const activite = {
  id: 'activite', court: 'Activité', titre: 'Activité, becquerel et comptage',
  // [λ en s⁻¹, nombre de noyaux (mantisse, puissance), désintégrations comptées, durée en s]
  cas: [[2.1e-6, 5e11, 1200, 60], [1.0e-4, 3e9, 4500, 30], [1.0e-6, 8e12, 900, 100], [3.2e-5, 2e10, 2400, 20], [5.7e-4, 1e9, 6000, 50], [7.3e-10, 4e15, 750, 150], [1.2e-3, 5e8, 3600, 40]].map(([lam, N, c, d], k) => ({ lam, N, c, d, k })),
  faire({ lam, N, c, d, k }) {
    const A = lam * N, mesure = c / d;
    return {
      enonce: `Une source contient N = ${sci(N)} noyaux radioactifs de constante λ = ${sci(lam)}${NB}s⁻¹. Un compteur enregistre ${c} coups en ${d}${NB}s. Trouvez l’activité de la source en Bq, puis le taux de comptage en s⁻¹.`,
      schema: tableau(['N', 'λ (s⁻¹)', 'coups', 'durée'], [sci(N), sci(lam), String(c), `${d} s`]),
      lignes: [
        choix('def', 'Le becquerel', '1 Bq correspond à :', tourner(['une désintégration par seconde', 'un noyau radioactif', 'une désintégration par minute'], k), 'une désintégration par seconde', 'L’activité est un nombre de désintégrations par seconde.'),
        nombre('activite', 'L’activité', { avant: `A = λ N = ${sci(lam)} × ${sci(N)} =`, vrai: A, texte: ecrire(A, 2, 3), unite: 'Bq', aide: 'A = λ × N.' }),
        nombre('taux', 'Le comptage', { avant: `taux = ${c} / ${d} =`, vrai: mesure, texte: ecrire(mesure, 2, 3), unite: 's⁻¹', aide: 'Nombre de coups divisé par la durée.' }),
        choix('pourquoi', 'La comparaison', 'Le compteur mesure moins que l’activité car :', tourner(['il ne capte qu’une partie des rayonnements émis', 'il compte deux fois chaque désintégration', 'les noyaux ne se désintègrent que devant lui'], k + 1), 'il ne capte qu’une partie des rayonnements émis', 'La source émet dans toutes les directions et le détecteur a un rendement limité.'),
      ],
    };
  },
};

const protection = {
  id: 'protection', court: 'Protection', titre: 'Se protéger des rayonnements',
  // [rayonnement, écran suffisant, source]
  cas: [['α', 'une feuille de papier', 'l’américium'], ['β⁻', 'quelques millimètres d’aluminium', 'le phosphore 32'], ['γ', 'une forte épaisseur de plomb ou de béton', 'le cobalt 60'], ['α', 'une feuille de papier', 'le polonium'], ['β⁻', 'quelques millimètres d’aluminium', 'le strontium 90'], ['γ', 'une forte épaisseur de plomb ou de béton', 'le césium 137'], ['γ', 'une forte épaisseur de plomb ou de béton', 'le technétium 99m']]
    .map(([r, ecran, source], k) => ({ r, ecran, source, k })),
  faire({ r, ecran, source, k }) {
    return {
      enonce: `Au laboratoire, on manipule ${source}, dont on étudie le rayonnement ${r}. Choisissez les bonnes protections.`,
      schema: tableau(['rayonnement', 'nature'], ['α', 'noyau d’hélium'], ['β⁻', 'électron'], ['γ', 'photon']),
      lignes: [
        choix('ecran', 'L’écran', `Pour arrêter ou fortement atténuer le rayonnement ${r}, il faut au minimum :`, tourner(['une feuille de papier', 'quelques millimètres d’aluminium', 'une forte épaisseur de plomb ou de béton'], k), ecran, 'α est le moins pénétrant, γ le plus pénétrant.'),
        choix('distance', 'La distance', 'S’éloigner de la source :', tourner(['diminue la dose reçue', 'ne change rien', 'augmente la dose reçue'], k + 1), 'diminue la dose reçue', 'Les rayonnements se répartissent dans l’espace.'),
        choix('duree', 'La durée', 'Pour recevoir une dose plus faible, on manipule :', tourner(['le moins longtemps possible', 'le plus lentement possible'], k), 'le moins longtemps possible', 'La dose reçue s’accumule avec la durée d’exposition.'),
        choix('interne', 'La contamination', 'Ingérer ou inhaler un émetteur α est :', tourner(['très dangereux, les α déposent leur énergie dans les tissus voisins', 'sans danger puisque les α sont peu pénétrants'], k + 1), 'très dangereux, les α déposent leur énergie dans les tissus voisins', 'Peu pénétrants de l’extérieur, mais très nocifs une fois dans le corps.'),
      ],
    };
  },
};

export const RADIO_PCM = { id: 'tstl-pcm-radioactivite', sur: 'TSTL · PCM · Radioactivité', familles: [equation, decroissance, activite, protection] };
