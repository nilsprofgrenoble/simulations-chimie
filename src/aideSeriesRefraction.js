// « L'aide qui s'efface » : TSTL (SPCL, ondes), réfraction. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const deg = x => x * 180 / Math.PI, rad = x => x * Math.PI / 180;
const rayon = (n1, n2, i1) => ({ type: 'refraction', n1, n2, i1 });

const snell = {
  id: 'snell', court: 'Loi de Descartes', titre: 'Calculer un angle de réfraction',
  cas: [[1.00, 1.33, 40, 'air', 'eau'], [1.00, 1.50, 30, 'air', 'verre'], [1.33, 1.50, 45, 'eau', 'verre'], [1.50, 1.00, 25, 'verre', 'air'], [1.00, 2.42, 50, 'air', 'diamant'], [1.33, 1.00, 35, 'eau', 'air'], [1.00, 1.46, 60, 'air', 'silice']]
    .map(([n1, n2, i1, m1, m2], k) => ({ n1, n2, i1, m1, m2, k })),
  faire({ n1, n2, i1, m1, m2, k }) {
    const s = n1 * Math.sin(rad(i1)) / n2, i2 = deg(Math.asin(s));
    const proche = n2 > n1;
    return {
      enonce: `Un rayon va ${/^[ae]/.test(m1) ? 'de l’' : m1 === 'silice' ? 'de la ' : 'du '}${m1} (n₁ = ${v(n1.toFixed(2))}) dans ${/^[ae]/.test(m2) ? 'l’' : m2 === 'silice' ? 'la ' : 'le '}${m2} (n₂ = ${v(n2.toFixed(2))}) avec un angle d’incidence de ${i1}°. Trouvez l’angle de réfraction en °.`,
      schema: rayon(n1, n2, i1),
      lignes: [
        choix('normale', 'Les angles', 'Les angles se mesurent par rapport :', tourner(['à la normale', 'à la surface', 'à la verticale'], k), 'à la normale', 'La normale est perpendiculaire à la surface.'),
        choix('loi', 'La loi', 'La loi de Snell-Descartes s’écrit :', tourner(['n₁ × sin i₁ = n₂ × sin i₂', 'n₁ × i₁ = n₂ × i₂', 'sin i₁ / n₁ = sin i₂ / n₂'], k + 1), 'n₁ × sin i₁ = n₂ × sin i₂', 'Le produit n × sin i se conserve.'),
        choix('sens', 'Avant de calculer', 'Le rayon réfracté va :', ['se rapprocher de la normale', 's’écarter de la normale'], proche ? 'se rapprocher de la normale' : 's’écarter de la normale', 'Dans un milieu plus réfringent (n plus grand), il se rapproche de la normale.'),
        nombre('angle', 'L’angle', { avant: `i₂ = arcsin(${v(n1.toFixed(2))} × sin ${i1}° / ${v(n2.toFixed(2))}) =`, vrai: i2, texte: ecrire(i2, 3, 3), unite: '°', aide: 'Vérifiez que la calculatrice est en degrés.', pieges: [[n1 * i1 / n2, 'Il faut utiliser les sinus.']] }),
      ],
    };
  },
};

const limite = {
  id: 'limite', court: 'Angle limite', titre: 'Réflexion totale',
  cas: [[1.50, 1.00, 50], [1.33, 1.00, 40], [2.42, 1.00, 20], [1.50, 1.33, 70], [1.46, 1.00, 45], [1.62, 1.00, 35], [1.48, 1.46, 85]].map(([n1, n2, i], k) => ({ n1, n2, i, k })),
  faire({ n1, n2, i, k }) {
    const il = deg(Math.asin(n2 / n1)), tot = i > il;
    return {
      enonce: `Un rayon va d’un milieu d’indice n₁ = ${v(n1.toFixed(2))} vers un milieu d’indice n₂ = ${v(n2.toFixed(2))}. Trouvez l’angle limite en °, puis dites ce qui se passe pour i = ${i}°.`,
      schema: rayon(n1, n2, i),
      lignes: [
        choix('condition', 'La condition', 'La réflexion totale n’est possible que si :', tourner(['n₁ est plus grand que n₂', 'n₁ est plus petit que n₂', 'n₁ est égal à n₂'], k), 'n₁ est plus grand que n₂', 'On doit aller vers le milieu le moins réfringent.'),
        choix('relation', 'L’angle limite', 'L’angle limite vérifie :', tourner(['sin i_lim = n₂ / n₁', 'sin i_lim = n₁ / n₂', 'i_lim = n₂ / n₁'], k + 1), 'sin i_lim = n₂ / n₁', 'À l’angle limite, l’angle réfracté vaut 90°.'),
        nombre('limite', 'Sa valeur', { avant: `i_lim = arcsin(${v(n2.toFixed(2))} / ${v(n1.toFixed(2))}) =`, vrai: il, texte: ecrire(il, 3, 3), unite: '°', aide: 'Le rapport est plus petit que 1.' }),
        choix('conclusion', 'La conclusion', `Pour i = ${i}° :`, ['il y a réflexion totale', 'une partie de la lumière est réfractée'], tot ? 'il y a réflexion totale' : 'une partie de la lumière est réfractée', 'On compare i à l’angle limite.'),
      ],
    };
  },
};

const mesure = {
  id: 'mesure', court: 'Mesurer n', titre: 'Mesurer un indice de réfraction',
  cas: [[40, 25.4], [50, 30.7], [35, 22.5], [60, 36.0], [45, 27.6], [30, 19.6], [55, 33.1]].map(([i1, i2], k) => ({ i1, i2, k })),
  faire({ i1, i2, k }) {
    const n2 = Math.sin(rad(i1)) / Math.sin(rad(i2)), u = 0.5 / Math.sqrt(3);
    return {
      enonce: `Un rayon passe de l’air (n = 1,00) dans un bloc transparent. On mesure i₁ = ${i1}° et i₂ = ${v(i2.toFixed(1))}°, avec un rapporteur dont la précision est de ± 0,5°. Trouvez l’indice du bloc (sans unité).`,
      schema: rayon(1, n2, i1),
      lignes: [
        choix('formule', 'La relation', 'L’indice du bloc s’écrit :', tourner(['n = sin i₁ / sin i₂', 'n = sin i₂ / sin i₁', 'n = i₁ / i₂'], k), 'n = sin i₁ / sin i₂', '1 × sin i₁ = n × sin i₂.'),
        nombre('indice', 'La valeur', { avant: `n = sin ${i1}° / sin ${v(i2.toFixed(1))}° =`, vrai: n2, texte: ecrire(n2, 3, 3), unite: 'sans unité', aide: 'Calculez les deux sinus puis divisez.', pieges: [[i1 / i2, 'Ce sont les sinus qu’il faut diviser.']] }),
        choix('type', 'L’incertitude', 'L’incertitude due aux graduations du rapporteur est de type :', tourner(['B : on l’estime à partir de l’instrument', 'A : on la calcule à partir de répétitions', 'inexistante'], k + 1), 'B : on l’estime à partir de l’instrument', `Une seule mesure : on utilise l’instrument (par exemple u ≈ ${ecrire(u, 1, 2)}° pour ± 0,5°).`),
        choix('score', 'Comparer deux mesures', 'Un score z = |x − x_réf| / u(x) inférieur à 2 indique :', tourner(['un résultat compatible avec la référence', 'un résultat faux', 'une incertitude nulle'], k + 2), 'un résultat compatible avec la référence', 'On considère les deux valeurs compatibles si z < 2.'),
      ],
    };
  },
};

const refracto = {
  id: 'refractometre', court: 'Réfractomètre', titre: 'Doser avec un réfractomètre',
  cas: [[10, 1.3478, 1.3521], [20, 1.3639, 1.3575], [15, 1.3557, 1.3502], [5, 1.3403, 1.3430], [25, 1.3723, 1.3660], [30, 1.3811, 1.3680], [40, 1.3999, 1.3760]].map(([c, nc, nx], k) => ({ c, nc, nx, k })),
  faire({ c, nc, nx, k }) {
    const n0 = 1.3330, cx = c * (nx - n0) / (nc - n0);
    return {
      enonce: `Avec de l’eau sucrée, un réfractomètre donne n = 1,3330 pour l’eau pure et n = ${v(nc.toFixed(4))} pour une solution à ${c}${NB}g pour 100 g. L’indice varie linéairement avec la concentration. Une boisson donne n = ${v(nx.toFixed(4))}. Trouvez sa teneur en g pour 100 g.`,
      schema: { type: 'etalonnage', c1: c, s1: Math.round((nc - n0) * 1e4) / 1e4, sx: Math.round((nx - n0) * 1e4) / 1e4, y: 'n − 1,333', x: 'teneur', ligne: 'teneur' },
      lignes: [
        choix('loi', 'Le modèle', 'La droite d’étalonnage traduit que :', tourner(['n − 1,333 est proportionnel à la teneur', 'n est proportionnel à la teneur', 'n ne dépend pas de la teneur'], k), 'n − 1,333 est proportionnel à la teneur', 'L’eau pure sert de point de départ.'),
        choix('ecart', 'L’écart', `Pour la boisson, n − 1,3330 vaut :`, tourner([v((nx - n0).toFixed(4)), v(nx.toFixed(4)), v((nx - 1).toFixed(4))], k + 1), v((nx - n0).toFixed(4)), 'On soustrait l’indice de l’eau pure.'),
        nombre('teneur', 'La teneur', { avant: `teneur = ${c} × ${v((nx - n0).toFixed(4))} / ${v((nc - n0).toFixed(4))} =`, vrai: cx, texte: ecrire(cx, 3, 3), unite: 'g pour 100 g', aide: 'Produit en croix sur la droite d’étalonnage.' }),
        choix('temperature', 'Précaution', 'Pour comparer les mesures, il faut :', tourner(['opérer à la même température', 'changer de réfractomètre', 'agiter en permanence'], k + 2), 'opérer à la même température', 'L’indice dépend de la température.'),
      ],
    };
  },
};

export const REFRACTION_TSTL = { id: 'tstl-ondes-refraction', sur: 'TSTL · Réfraction', familles: [snell, limite, mesure, refracto] };
