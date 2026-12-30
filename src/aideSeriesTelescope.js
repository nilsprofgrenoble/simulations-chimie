// « L'aide qui s'efface » : TSTL (SPCL, ondes), télescope. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const scope = () => ({ type: 'telescope' });

const miroir = {
  id: 'miroir', court: 'Miroir concave', titre: 'Foyer et image d’un astre',
  cas: [1.0, 0.80, 2.0, 1.4, 1.8, 0.60, 2.4].map((R, k) => ({ R, k })),
  faire({ R, k }) {
    const f = R / 2;
    return {
      enonce: `Un miroir concave a un rayon de courbure R = ${v(R.toFixed(2))}${NB}m. Trouvez sa distance focale en m.`,
      schema: scope(),
      lignes: [
        choix('loi', 'La réflexion', 'La loi de la réflexion dit que l’angle réfléchi :', tourner(['est égal à l’angle d’incidence', 'est le double de l’angle d’incidence', 'est toujours de 90°'], k), 'est égal à l’angle d’incidence', 'Les deux angles se mesurent par rapport à la normale.'),
        choix('foyer', 'Le foyer', 'La distance focale est :', tourner(['f′ = R / 2', 'f′ = 2R', 'f′ = R'], k + 1), 'f′ = R / 2', 'Le foyer est au milieu entre le sommet et le centre.'),
        nombre('focale', 'La valeur', { avant: `f′ = ${v(R.toFixed(2))} / 2 =`, vrai: f, texte: ecrire(f, 2, 3), unite: 'm', aide: 'La moitié du rayon de courbure.', pieges: [[2 * R, 'On divise, on ne multiplie pas.']] }),
        choix('image', 'Un astre', 'L’image d’un objet à l’infini se forme :', tourner(['dans le plan focal', 'au centre de courbure', 'sur le miroir'], k + 2), 'dans le plan focal', 'Les rayons qui arrivent parallèles convergent au foyer.'),
      ],
    };
  },
};

const newton = {
  id: 'newton', court: 'Télescope de Newton', titre: 'Grossissement',
  cas: [[900, 25], [1200, 10], [750, 20], [1000, 40], [650, 10], [1500, 25], [900, 9]].map(([f1, f2], k) => ({ f1, f2, k })),
  faire({ f1, f2, k }) {
    const G = f1 / f2;
    return {
      enonce: `Un télescope de Newton a un miroir primaire de distance focale ${f1}${NB}mm et un oculaire de ${f2}${NB}mm. Trouvez le grossissement (sans unité).`,
      schema: scope(),
      lignes: [
        choix('plan', 'Le petit miroir plan', 'Le miroir secondaire sert à :', tourner(['renvoyer l’image sur le côté du tube', 'grossir l’image', 'faire converger la lumière'], k), 'renvoyer l’image sur le côté du tube', 'Un miroir plan ne change pas la taille de l’image.'),
        choix('afocal', 'Le réglage', 'Pour observer sans fatigue, on règle le télescope pour que :', tourner(['l’image finale soit à l’infini', 'l’image finale soit sur l’œil', 'l’image intermédiaire disparaisse'], k + 1), 'l’image finale soit à l’infini', 'L’image intermédiaire est dans le plan focal de l’oculaire.'),
        choix('formule', 'Le grossissement', 'Il vaut :', tourner(['G = f₁′ / f₂′', 'G = f₂′ / f₁′', 'G = f₁′ × f₂′'], k + 2), 'G = f₁′ / f₂′', 'Objectif à longue focale, oculaire à courte focale.'),
        nombre('grossissement', 'Le calcul', { avant: `G = ${f1} / ${f2} =`, vrai: G, texte: ecrire(G, 3, 3), unite: 'sans unité', aide: 'Les deux focales dans la même unité.', pieges: [[f2 / f1, 'Le rapport est à l’envers.']] }),
      ],
    };
  },
};

const diffraction = {
  id: 'diffraction', court: 'Tache d’Airy', titre: 'La limite de la diffraction',
  cas: [[550, 0.20], [550, 0.10], [600, 0.15], [500, 0.114], [650, 0.25], [550, 1.0], [450, 0.08]].map(([l, D], k) => ({ l, D, k })),
  faire({ l, D, k }) {
    const th = 1.22 * l * 1e-9 / D, t = ecrire(th * 1e6, 2, 3);
    return {
      enonce: `Un instrument d’ouverture D = ${v(D)}${NB}m observe une étoile à λ = ${l}${NB}nm. Trouvez l’angle de la tache de diffraction en µrad.`,
      schema: { type: 'airy', separation: null },
      lignes: [
        choix('tache', 'L’image d’une étoile', 'À cause de la diffraction, l’image d’une étoile est :', tourner(['une petite tache', 'un point parfait', 'un anneau sombre'], k), 'une petite tache', 'Le bord de l’ouverture diffracte la lumière.'),
        choix('formule', 'La formule', 'Le rayon angulaire de la tache vaut :', tourner(['θ = 1,22 λ / D', 'θ = 1,22 D / λ', 'θ = λ × D'], k + 1), 'θ = 1,22 λ / D', 'Grand diamètre : petite tache.'),
        nombre('theta', 'L’angle', { avant: `θ = 1,22 × ${sci(l * 1e-9)} / ${v(D)} × 10⁶ =`, vrai: th * 1e6, texte: t, unite: 'µrad', aide: 'λ et D en mètres ; 1 µrad = 10⁻⁶ rad.' }),
        choix('diametre', 'Si D double', 'Avec un diamètre deux fois plus grand, la tache :', tourner(['est deux fois plus petite', 'est deux fois plus grande', 'ne change pas'], k + 2), 'est deux fois plus petite', 'θ est inversement proportionnel à D.'),
      ],
    };
  },
};

const separation = {
  id: 'separation', court: 'Séparer deux astres', titre: 'Peut-on les distinguer ?',
  cas: [[550, 0.10, 9.0], [550, 0.20, 2.5], [600, 0.15, 5.0], [500, 0.25, 2.0], [550, 0.08, 6.0], [550, 0.30, 3.0], [650, 0.20, 3.5]].map(([l, D, sep], k) => ({ l, D, sep, k })),
  faire({ l, D, sep, k }) {
    const th = 1.22 * l * 1e-9 / D * 1e6, ok = sep > th;
    return {
      enonce: `Deux étoiles sont séparées d’un angle de ${v(sep.toFixed(1))}${NB}µrad. On les observe à ${l}${NB}nm avec D = ${v(D.toFixed(2))}${NB}m (critère : distinctes si l’angle dépasse θ = 1,22 λ / D). Les voit-on séparées ? Trouvez θ en µrad.`,
      schema: { type: 'airy', separation: ok ? 'oui' : 'non', rapport: sep / th },
      lignes: [
        nombre('theta', 'La limite', { avant: `θ = 1,22 × ${sci(l * 1e-9)} / ${v(D.toFixed(2))} × 10⁶ =`, vrai: th, texte: ecrire(th, 2, 3), unite: 'µrad', aide: 'Convertissez λ en mètres, puis le résultat en µrad.' }),
        choix('comparer', 'La comparaison', `L’angle entre les étoiles (${v(sep.toFixed(1))} µrad) est :`, ['plus grand que θ', 'plus petit que θ'], ok ? 'plus grand que θ' : 'plus petit que θ', 'On compare les deux angles.'),
        choix('conclusion', 'La conclusion', 'Les étoiles sont vues :', ['séparées', 'confondues'], ok ? 'séparées' : 'confondues', 'Deux taches qui se recouvrent trop se confondent.'),
        choix('ameliorer', 'Pour mieux séparer', 'On peut :', tourner(['prendre un instrument de plus grand diamètre', 'grossir davantage avec l’oculaire', 'observer à plus grande longueur d’onde'], k), 'prendre un instrument de plus grand diamètre', 'Le grossissement ne crée pas de détails : c’est D qui compte.'),
      ],
    };
  },
};

export const TELESCOPE_TSTL = { id: 'tstl-ondes-telescope', sur: 'TSTL · Télescope', familles: [miroir, newton, diffraction, separation] };
