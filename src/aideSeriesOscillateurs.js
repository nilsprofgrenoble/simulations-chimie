// « L'aide qui s'efface » : TSTL (SPCL, ondes), oscillateurs. Capacités : sousThemes.tstl-*.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const onde = (A, T, amorti = 0) => ({ type: 'oscillation', A, T, amorti });

const harmonique = {
  id: 'harmonique', court: 'Amplitude, période', titre: 'Lire une oscillation',
  cas: [[2.0, 0.80, 'un ressort', 'cm', 'l’écart x à l’équilibre'], [5.0, 2.0, 'un pendule', '°', 'l’angle avec la verticale'], [3.0, 0.50, 'une lame vibrante', 'mm', 'l’écart de l’extrémité de la lame'], [4.0, 1.2, 'un ressort', 'cm', 'l’écart x à l’équilibre'], [30, 4.0, 'une bouée sur la houle', 'cm', 'la hauteur de la bouée'], [1.5, 0.25, 'un ressort', 'cm', 'l’écart x à l’équilibre'], [10, 2.5, 'une balançoire', '°', 'l’angle avec la verticale']]
    .map(([A, T, obj, u, g], k) => ({ A, T, obj, u, g, k })),
  faire({ A, T, obj, u, g, k }) {
    const f = 1 / T;
    return {
      enonce: `Le graphique donne les oscillations d’${obj} : l’amplitude est ${ecrire(A, 2, 2)}${u === '°' ? '' : NB}${u} et la période ${ecrire(T, 2, 2)}${NB}s. Trouvez la fréquence en Hz.`,
      schema: onde(`${ecrire(A, 2, 2)} ${u}`, T),
      lignes: [
        choix('grandeur', 'La grandeur qui oscille', 'Ici, la grandeur vibratoire est :', tourner([g, 'la masse', 'la température'], k), g, 'C’est la grandeur qui varie de part et d’autre d’une valeur d’équilibre.'),
        choix('amplitude', 'L’amplitude', 'L’amplitude est :', tourner([`l’écart maximal à l’équilibre, ${v(A)} ${u}`, `l’écart entre le maximum et le minimum, ${v(2 * A)} ${u}`, 'la durée d’une oscillation'], k + 1), `l’écart maximal à l’équilibre, ${v(A)} ${u}`, 'On mesure depuis la position d’équilibre.'),
        choix('formule', 'La fréquence', 'La fréquence vaut :', tourner(['f = 1 / T', 'f = T', 'f = 2π × T'], k + 2), 'f = 1 / T', 'La fréquence compte les oscillations par seconde.'),
        nombre('frequence', 'Le calcul', { avant: `f = 1 / ${v(T)} =`, vrai: f, texte: ecrire(f, 2, 3), unite: 'Hz', aide: 'T en secondes donne f en hertz.', pieges: [[T, 'C’est l’inverse de la période.']] }),
      ],
    };
  },
};

const regimes = {
  id: 'regimes', court: 'Amortissement', titre: 'Les trois régimes libres',
  cas: [['faible', 'pseudopériodique'], ['fort', 'apériodique'], ['juste', 'critique'], ['faible', 'pseudopériodique'], ['fort', 'apériodique'], ['juste', 'critique'], ['faible', 'pseudopériodique']].map(([amorti, r], k) => ({ amorti, r, k, sys: k % 2 ? 'un circuit RLC' : 'un oscillateur à ressort plongé dans un liquide' })),
  faire({ amorti, r, sys, k }) {
    const desc = { faible: 'oscille en s’amortissant lentement', juste: 'revient à l’équilibre le plus vite possible, sans osciller', fort: 'revient lentement à l’équilibre, sans osciller' }[amorti];
    const cause = k % 2 ? 'la résistance' : 'les frottements du liquide';
    return {
      enonce: `On écarte de son équilibre ${sys}. Il ${desc}. De quel régime s’agit-il ?`,
      schema: onde(3, 1, { faible: 0.1, juste: 1, fort: 3 }[amorti]),
      lignes: [
        choix('oscille', 'Y a-t-il des oscillations ?', 'La courbe présente :', tourner(['des oscillations qui diminuent', 'aucune oscillation', 'des oscillations constantes'], k), amorti === 'faible' ? 'des oscillations qui diminuent' : 'aucune oscillation', 'On regarde si la grandeur repasse de l’autre côté de l’équilibre.'),
        choix('regime', 'Le régime', 'Le régime est :', tourner(['pseudopériodique', 'critique', 'apériodique'], k + 1), r, 'Peu d’amortissement : pseudopériodique ; juste ce qu’il faut : critique ; beaucoup : apériodique.'),
        choix('energie', 'Que devient l’énergie ?', 'L’énergie de l’oscillateur :', tourner([`est dissipée en chaleur par ${cause}`, 'reste constante', 'augmente'], k + 2), `est dissipée en chaleur par ${cause}`, 'L’amortissement vient d’une dissipation d’énergie.'),
        choix('entretien', 'Entretenir', 'Pour garder une amplitude constante, il faut :', tourner(['un dispositif qui fournit l’énergie perdue', 'augmenter la résistance ou le frottement', 'ne rien faire'], k), 'un dispositif qui fournit l’énergie perdue', 'L’entretien compense les pertes à chaque oscillation.'),
      ],
    };
  },
};

const energie = {
  id: 'energie', court: 'Énergie', titre: 'Les échanges d’énergie',
  cas: [['mécanique', 'en bout de course', 0.20], ['mécanique', 'à l’équilibre', 0.15], ['LC', 'quand la tension est maximale', 0.08], ['mécanique', 'en bout de course', 0.50], ['LC', 'quand le courant est maximal', 0.04], ['mécanique', 'à l’équilibre', 0.30], ['LC', 'quand la tension est maximale', 0.12]].map(([sys, moment, E], k) => ({ sys, moment, E, k })),
  faire({ sys, moment, E, k }) {
    const meca = sys === 'mécanique';
    const extreme = moment === 'en bout de course' || moment === 'quand la tension est maximale';
    const pot = meca ? 'potentielle élastique' : 'électrique (dans le condensateur)', cin = meca ? 'cinétique' : 'magnétique (dans la bobine)';
    const forme = extreme ? pot : cin;
    return {
      enonce: `Un oscillateur ${meca ? 'à ressort, sans frottements,' : 'LC (condensateur et bobine), sans résistance,'} a une énergie totale de ${v(E.toFixed(2))}${NB}J. Où est l’énergie ${moment} ?`,
      schema: onde('max', 1),
      lignes: [
        choix('forme', 'La forme', 'À cet instant, l’énergie est entièrement :', [pot, cin], forme, meca ? 'En bout de course la vitesse est nulle ; à l’équilibre le ressort n’est pas déformé.' : 'Tension maximale : le courant est nul, et inversement.'),
        choix('valeur', 'Sa valeur', `L’énergie ${forme.replace(/ \(.*/, '')} vaut alors :`, tourner([`${v(E.toFixed(2))} J`, '0 J', `${v((E / 2).toFixed(2))} J`], k), `${v(E.toFixed(2))} J`, 'Toute l’énergie totale est sous cette forme.'),
        choix('total', 'L’énergie totale', 'Au fil du temps, l’énergie totale :', tourner(['reste constante', 'diminue régulièrement', 'oscille entre 0 et sa valeur maximale'], k + 1), 'reste constante', 'Sans dissipation, elle se conserve.'),
        choix('analogie', 'Le circuit et le ressort', meca ? 'Dans un circuit LC, l’analogue de la masse est :' : 'Dans un oscillateur mécanique, l’analogue du condensateur est :', tourner(meca ? ['la bobine', 'le condensateur', 'le générateur'] : ['le ressort', 'la masse', 'les frottements'], k + 2), meca ? 'la bobine' : 'le ressort', 'La bobine joue le rôle de l’inertie, le condensateur celui de l’élasticité.'),
      ],
    };
  },
};

const resonance = {
  id: 'resonance', court: 'Résonance', titre: 'Résonance et facteur de qualité',
  cas: [[50, 48, 52], [200, 190, 210], [1000, 950, 1050], [440, 438, 442], [80, 70, 90], [600, 580, 620], [25, 22.5, 27.5]].map(([f0, f1, f2], k) => ({ f0, f1, f2, k })),
  faire({ f0, f1, f2, k }) {
    const df = f2 - f1, Q = f0 / df;
    return {
      enonce: `Un oscillateur forcé a une résonance à ${v(f0)}${NB}Hz. L’amplitude reste supérieure à A_max / √2 entre ${v(f1)}${NB}Hz et ${v(f2)}${NB}Hz. Trouvez la largeur de bande en Hz, puis le facteur de qualité (sans unité).`,
      schema: { type: 'resonance', f0, f1, f2 },
      lignes: [
        choix('resonance', 'La résonance', 'À la résonance :', tourner(['l’amplitude est maximale', 'la fréquence est nulle', 'l’oscillateur s’arrête'], k), 'l’amplitude est maximale', 'L’excitation est à la fréquence que l’oscillateur préfère.'),
        nombre('bande', 'La largeur de bande', { avant: `Δf = ${v(f2)} − ${v(f1)} =`, vrai: df, texte: v(df), unite: 'Hz', aide: 'On soustrait les deux fréquences limites.' }),
        nombre('qualite', 'Le facteur de qualité', { avant: `Q = f₀ / Δf = ${v(f0)} / ${v(df)} =`, vrai: Q, texte: ecrire(Q, 2, 3), unite: 'sans unité', aide: 'Divisez la fréquence de résonance par la largeur de bande.', pieges: [[df / f0, 'Le rapport est à l’envers.']] }),
        choix('amorti', 'L’amortissement', 'Avec plus d’amortissement, Q :', tourner(['diminue et le pic s’élargit', 'augmente et le pic s’affine', 'ne change pas'], k + 1), 'diminue et le pic s’élargit', 'Un Q grand correspond à un amortissement faible.'),
      ],
    };
  },
};

export const OSCILLATEURS_TSTL = { id: 'tstl-ondes-oscillateurs', sur: 'TSTL · Oscillateurs', familles: [harmonique, regimes, energie, resonance] };
