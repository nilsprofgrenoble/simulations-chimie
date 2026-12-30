// « L'aide qui s'efface » : TSTL (SPCL, systèmes et procédés), mesure et incertitudes. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = (x, d) => (d === undefined ? String(x) : x.toFixed(d)).replace('.', ',');
const points = (valeurs, ref) => ({ type: 'points', valeurs, ref });

const typeA = {
  id: 'typea', court: 'Type A', titre: 'Une série de mesures',
  // quatre volumes en mL et leur écart type expérimental s
  cas: [[[10.02, 10.06, 10.04, 10.08], 0.026], [[15.3, 15.5, 15.4, 15.4], 0.082], [[20.11, 20.19, 20.13, 20.17], 0.036], [[9.8, 9.9, 9.7, 9.8], 0.082], [[12.42, 12.46, 12.40, 12.44], 0.026], [[18.6, 18.8, 18.7, 18.7], 0.082], [[5.01, 5.05, 5.03, 5.03], 0.016]].map(([x, s], k) => ({ x, s, k })),
  faire({ x, s, k }) {
    const d = String(x[0]).split('.')[1]?.length === 1 && x.every(a => Math.round(a * 10) === a * 10) ? 1 : 2, moy = x.reduce((a, b) => a + b, 0) / 4, u = s / 2;
    const liste = x.map(a => v(a, d));
    return {
      enonce: `On répète quatre fois un titrage et on lit les volumes à l’équivalence : ${liste.join(' ; ')}${NB}mL. L’écart type expérimental de la série vaut s = ${v(s, 3)}${NB}mL. Trouvez la moyenne en mL, puis l’incertitude-type de la moyenne, u = s / √n, en mL.`,
      schema: points(x, null),
      lignes: [
        nombre('moyenne', 'La moyenne', { avant: `moyenne = (${liste.join(' + ')}) / 4 =`, vrai: moy, texte: v(moy, d), unite: 'mL', aide: 'Somme des valeurs, divisée par leur nombre.' }),
        nombre('incertitude', 'L’incertitude-type', { avant: `u = ${v(s, 3)} / √(4) =`, vrai: u, texte: v(u, 3), unite: 'mL', aide: 'On divise l’écart type par la racine du nombre de mesures.' }),
        choix('plus', 'Avec plus de mesures', 'En faisant davantage de mesures, de même dispersion, u :', tourner(['diminue', 'augmente', 'ne change pas'], k), 'diminue', 'On divise par √n, qui grandit.'),
        choix('nature', 'Le type d’évaluation', 'Une incertitude évaluée par la statistique sur une série est :', tourner(['de type A', 'de type B'], k + 1), 'de type A', 'Le type B s’appuie sur la notice, la tolérance ou la résolution.'),
      ],
    };
  },
};

const typeB = {
  id: 'typeb', court: 'Type B', titre: 'La tolérance d’une verrerie',
  // [instrument, volume en mL, tolérance en mL]
  cas: [['une pipette jaugée', 10, 0.02], ['une fiole jaugée', 100, 0.10], ['une pipette jaugée', 20, 0.03], ['une fiole jaugée', 50, 0.06], ['une burette', 25, 0.05], ['une fiole jaugée', 250, 0.15], ['une pipette jaugée', 5, 0.015]].map(([nom, V, t], k) => ({ nom, V, t, k })),
  faire({ nom, V, t, k }) {
    const u = t / Math.sqrt(3), ur = 100 * u / V, ts = v(t, t < 0.02 ? 3 : 2), us = ecrire(u, 3, 3);
    return {
      enonce: `On utilise ${nom} de ${V}${NB}mL, de tolérance ±${ts}${NB}mL. On prend u = tolérance / √3. Trouvez l’incertitude-type u en mL, puis l’incertitude relative u / V en %.`,
      schema: { type: 'chaine', blocs: ['tolérance', 'u', 'u / V'] },
      lignes: [
        nombre('u', 'L’incertitude-type', { avant: `u = ${ts} / √(3) =`, vrai: u, texte: us, unite: 'mL', aide: 'La racine de 3 vaut environ 1,73.' }),
        nombre('relative', 'L’incertitude relative', { avant: `u / V = ${ts} / √(3) / ${V} × 100 =`, vrai: ur, texte: ecrire(ur, 3, 3), unite: '%', aide: 'On divise par le volume, puis × 100.' }),
        choix('nature', 'Le type d’évaluation', 'Cette évaluation est :', tourner(['de type B', 'de type A'], k), 'de type B', 'Aucune série de mesures : on utilise la tolérance du fabricant.'),
        choix('precis', 'Pour être plus précis', 'Pour mesurer un même volume avec une plus petite incertitude, on choisit :', tourner(['une verrerie jaugée plutôt qu’une éprouvette graduée', 'une éprouvette graduée plutôt qu’une verrerie jaugée', 'un bécher gradué'], k + 1), 'une verrerie jaugée plutôt qu’une éprouvette graduée', 'La tolérance d’une verrerie jaugée est bien plus petite.'),
      ],
    };
  },
};

const composition = {
  id: 'composition', court: 'Composer', titre: 'L’incertitude d’une concentration',
  // incertitudes relatives en % sur la masse, puis sur le volume
  cas: [[0.30, 0.40], [1.2, 0.50], [0.20, 0.10], [0.60, 0.80], [2.0, 0.30], [0.50, 1.2], [0.90, 1.2]].map(([um, uv], k) => ({ um, uv, k })),
  faire({ um, uv, k }) {
    const uc = Math.hypot(um, uv), a = v(um, um < 1 ? 2 : 1), b = v(uv, uv < 1 ? 2 : 1), masse = um > uv;
    return {
      enonce: `Une concentration se calcule par c = m / (M × V). L’incertitude relative vaut ${a}${NB}% sur la masse m et ${b}${NB}% sur le volume V ; celle sur M est négligeable. Trouvez l’incertitude relative sur c en %.`,
      schema: { type: 'chaine', blocs: ['m', 'V', 'c'] },
      lignes: [
        choix('formule', 'La composition', 'Pour un produit ou un quotient :', tourner(['(u(c)/c)² = (u(m)/m)² + (u(V)/V)²', 'u(c)/c = u(m)/m + u(V)/V', 'u(c)/c = u(m)/m − u(V)/V'], k), '(u(c)/c)² = (u(m)/m)² + (u(V)/V)²', 'Les incertitudes relatives indépendantes se composent par leurs carrés.'),
        nombre('relative', 'Le calcul', { avant: `u(c)/c = √(${a}² + ${b}²) =`, vrai: uc, texte: ecrire(uc, 3, 3), unite: '%', aide: 'Somme des carrés, puis racine.' }),
        choix('dominante', 'La source principale', 'La source d’incertitude qui pèse le plus est :', ['la masse', 'le volume'], masse ? 'la masse' : 'le volume', 'La plus grande incertitude relative domine.'),
        choix('ameliorer', 'Améliorer', 'Pour réduire l’incertitude sur c, on améliore d’abord :', ['la pesée', 'la mesure du volume'], masse ? 'la pesée' : 'la mesure du volume', 'On agit sur la composante dominante.'),
      ],
    };
  },
};

const compatibilite = {
  id: 'compatibilite', court: 'Compatibilité', titre: 'Comparer à une valeur de référence',
  // [mesure, référence, incertitude-type], concentrations en mol/L ×10⁻²
  cas: [[10.3, 10.0, 0.2], [9.2, 10.0, 0.2], [5.1, 5.0, 0.1], [4.5, 5.0, 0.1], [20.6, 20.0, 0.5], [25.0, 23.0, 0.5], [15.3, 15.0, 0.3]].map(([x, r, u], k) => ({ x, r, u, k })),
  faire({ x, r, u, k }) {
    const z = Math.abs(x - r) / u, ok = z <= 2, a = v(x, 1), b = v(r, 1), c = v(u, 1);
    return {
      enonce: `On trouve une concentration de ${a} mmol/L avec une incertitude-type u = ${c}${NB}mmol/L. La valeur de référence est ${b}${NB}mmol/L. L’écart normalisé vaut z = |x − x_réf| / u ; le résultat est compatible si z ne dépasse pas 2. Trouvez z (sans unité).`,
      schema: points([x], r),
      lignes: [
        nombre('ecart', 'L’écart', { avant: `|x − x_réf| = |${a} − ${b}| =`, vrai: Math.abs(x - r), texte: v(Math.abs(x - r), 1), unite: 'mmol/L', aide: 'La différence est comptée positivement.' }),
        nombre('z', 'L’écart normalisé', { avant: `z = ${v(Math.abs(x - r), 1)} / ${c} =`, vrai: z, texte: v(z, 1), unite: 'sans unité', aide: 'On divise l’écart par l’incertitude-type.' }),
        choix('conclusion', 'La conclusion', 'Le résultat est :', ['compatible avec la référence', 'non compatible avec la référence'], ok ? 'compatible avec la référence' : 'non compatible avec la référence', 'On compare z à 2.'),
        choix('suite', 'Et ensuite ?', ok ? 'Ce résultat permet de dire que :' : 'On doit alors :', tourner(ok ? ['l’écart peut s’expliquer par l’incertitude', 'la mesure est parfaitement exacte', 'il n’y a plus d’incertitude'] : ['chercher une erreur ou une incertitude oubliée', 'modifier la valeur mesurée', 'supprimer l’incertitude'], k), ok ? 'l’écart peut s’expliquer par l’incertitude' : 'chercher une erreur ou une incertitude oubliée', 'On ne modifie jamais un résultat de mesure.'),
      ],
    };
  },
};

const justesse = {
  id: 'justesse', court: 'Justesse', titre: 'Juste ou fidèle ?',
  cas: [[[9.98, 10.01, 10.00, 10.02], 10], [[10.40, 10.42, 10.39, 10.41], 10], [[9.6, 10.4, 9.8, 10.2], 10], [[10.2, 11.0, 10.5, 10.9], 10], [[4.99, 5.00, 5.02, 5.01], 5], [[4.60, 4.61, 4.59, 4.62], 5], [[4.5, 5.5, 4.8, 5.3], 5]].map(([x, r], k) => ({ x, r, k })),
  faire({ x, r, k }) {
    const moy = x.reduce((a, b) => a + b, 0) / x.length, juste = Math.abs(moy - r) < 0.1, fidele = Math.max(...x) - Math.min(...x) < 0.1;
    const d = x.some(a => Math.round(a * 10) !== Math.round(a * 1000) / 100) ? 2 : 1;
    return {
      enonce: `La valeur de référence est ${r}${NB}g/L. Un protocole donne les quatre résultats ${x.map(a => v(a, d)).join(' ; ')}${NB}g/L. Est-il fidèle ? Est-il juste ?`,
      schema: points(x, r),
      lignes: [
        choix('dispersion', 'La dispersion', 'Les quatre résultats sont :', ['très proches les uns des autres', 'dispersés'], fidele ? 'très proches les uns des autres' : 'dispersés', 'La fidélité se juge sur la dispersion.'),
        choix('fidele', 'La fidélité', 'Le protocole est :', ['fidèle', 'peu fidèle'], fidele ? 'fidèle' : 'peu fidèle', 'Fidèle : des résultats voisins d’une mesure à l’autre.'),
        choix('justesse', 'La justesse', 'La moyenne comparée à la référence montre que le protocole est :', ['juste', 'non juste'], juste ? 'juste' : 'non juste', 'Juste : la moyenne est proche de la valeur de référence.'),
        choix('erreur', 'La cause probable', 'Pour ce protocole, on surveille surtout :', tourner(['une erreur systématique (étalonnage, réglage)', 'les erreurs aléatoires (lecture, geste)', !juste && !fidele ? 'les deux à la fois' : 'ni l’une ni l’autre en particulier'], k), !juste && !fidele ? 'les deux à la fois' : !juste ? 'une erreur systématique (étalonnage, réglage)' : !fidele ? 'les erreurs aléatoires (lecture, geste)' : 'ni l’une ni l’autre en particulier', 'Décalage constant : erreur systématique. Dispersion : erreurs aléatoires.'),
      ],
    };
  },
};

export const MESURE_TSTL = { id: 'tstl-mesure', sur: 'TSTL · Mesure', familles: [typeA, typeB, composition, compatibilite, justesse] };
