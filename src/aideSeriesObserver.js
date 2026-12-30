// « L'aide qui s'efface » : TSTL (SPCL, ondes), des ondes pour observer. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');

const echographie = {
  id: 'echographie', court: 'Échographie', titre: 'Situer un organe par écho',
  cas: [[65, 3.5], [130, 3.5], [40, 7.5], [52, 5.0], [156, 2.5], [26, 10], [91, 5.0]].map(([t, f], k) => ({ t, f, k })),
  faire({ t, f, k }) {
    const d = 1540 * t * 1e-6 / 2 * 100;
    return {
      enonce: `Une sonde émet des ultrasons de fréquence ${v(f.toFixed(1))}${NB}MHz dans les tissus (célérité v = 1540${NB}m/s). L’écho d’une paroi revient Δt = ${t}${NB}µs après l’émission. Trouvez la profondeur d de la paroi en cm.`,
      schema: { type: 'echo' },
      lignes: [
        choix('relation', 'La relation', 'La profondeur vaut :', tourner(['d = v × Δt / 2', 'd = v × Δt', 'd = v / (2 × Δt)'], k), 'd = v × Δt / 2', 'L’onde fait l’aller et le retour.'),
        choix('duree', 'La durée en secondes', `${t} µs vaut :`, tourner([sci(t * 1e-6) + ' s', sci(t * 1e-3) + ' s', sci(t * 1e-9) + ' s'], k + 2), sci(t * 1e-6) + ' s', '1 µs = 10⁻⁶ s.'),
        nombre('profondeur', 'La profondeur', { avant: `d = 1540 × ${sci(t * 1e-6)} / 2 × 100 =`, vrai: d, texte: ecrire(d, 2, 3), unite: 'cm', aide: 'Le facteur 100 convertit les mètres en centimètres.', pieges: [[2 * d, 'L’onde fait un aller-retour : divisez par 2.']] }),
        choix('frequence', 'Le choix de la sonde', 'Avec une fréquence plus élevée, l’image a des détails :', tourner(['plus fins, mais l’onde pénètre moins loin', 'plus fins, et l’onde pénètre plus loin', 'plus grossiers, mais l’onde pénètre plus loin'], k + 1), 'plus fins, mais l’onde pénètre moins loin', 'λ = v / f diminue ; l’absorption augmente avec la fréquence.'),
      ],
    };
  },
};

const oeil = {
  id: 'oeil', court: 'L’œil', titre: 'Peut-on le voir à l’œil nu ?',
  // [objet, taille en mm, distance en m]
  cas: [['deux points distants', 0.050, 0.25], ['deux traits distants', 0.20, 0.25], ['deux phares distants', 1500, 8000], ['deux points distants', 2.0, 10], ['deux traits distants', 0.10, 0.50], ['deux lampes distantes', 300, 500], ['deux points distants', 1.0, 2.0]].map(([nom, h, D], k) => ({ nom, h, D, k })),
  faire({ nom, h, D, k }) {
    const a = h / 1000 / D, vu = a > 3e-4, hs = h < 1 ? v(h.toFixed(h < 0.1 ? 3 : 2)) : h < 10 ? v(h.toFixed(1)) : String(h), Ds = D < 1 ? v(D.toFixed(2)) : D < 10 ? v(D.toFixed(1)) : String(D);
    const oui = 'est plus grand : on les distingue', non = 'est plus petit : on les confond';
    return {
      enonce: `On regarde ${nom} de h = ${hs}${NB}mm, à la distance D = ${Ds}${NB}m. Le pouvoir séparateur de l’œil est de 3,0×10⁻⁴${NB}rad. Trouvez le diamètre apparent α = h / D (petit angle), en 10⁻⁴ rad.`,
      schema: { type: 'angle' },
      lignes: [
        choix('metres', 'La même unité', `${hs} mm vaut :`, tourner([sci(h / 1000) + ' m', sci(h / 100) + ' m', sci(h / 1e6) + ' m'], k + 1), sci(h / 1000) + ' m', '1 mm = 10⁻³ m.'),
        nombre('angle', 'Le diamètre apparent', { avant: `α = h / D = ${sci(h / 1000)} / ${Ds} =`, vrai: a * 1e4, texte: ecrire(a * 1e4, 2, 3), unite: '×10⁻⁴ rad', aide: 'h et D dans la même unité, puis exprimez le résultat en 10⁻⁴ rad.' }),
        choix('comparer', 'La comparaison', 'Comparé au pouvoir séparateur, ce diamètre apparent :', tourner([vu ? oui : non, vu ? non : oui], k), vu ? oui : non, 'En dessous de 3,0×10⁻⁴ rad, l’œil ne sépare plus.'),
        choix('repos', 'L’œil au repos', 'Un œil normal au repos (sans accommoder) voit net un objet situé :', tourner(['à l’infini', 'à 25 cm', 'au contact de l’œil'], k + 1), 'à l’infini', 'Pour voir de près, le cristallin se déforme : il accommode.'),
      ],
    };
  },
};

const loupe = {
  id: 'loupe', court: 'La loupe', titre: 'Grossir avec une loupe',
  cas: [5.0, 10, 2.5, 8.0, 4.0, 12.5, 6.0].map((f, k) => ({ f, k })),
  faire({ f, k }) {
    const G = 25 / f, fs = f < 10 ? v(f.toFixed(1)) : v(f);
    return {
      enonce: `Une loupe a une distance focale f′ = ${fs}${NB}cm. Son grossissement commercial est G = d_m / f′, avec d_m = 25${NB}cm. Trouvez G (sans unité).`,
      schema: { type: 'loupe' },
      lignes: [
        choix('place', 'Où placer l’objet', 'Pour observer sans accommoder, l’objet est placé :', tourner(['dans le plan focal objet de la loupe', 'au centre optique de la loupe', 'à deux fois la distance focale'], k), 'dans le plan focal objet de la loupe', 'L’image est alors rejetée à l’infini.'),
        choix('image', 'L’image', 'L’image donnée par la loupe est alors :', tourner(['à l’infini', 'au foyer image', 'sur la loupe'], k + 1), 'à l’infini', 'Les rayons issus d’un point du plan focal ressortent parallèles.'),
        nombre('grossissement', 'Le grossissement', { avant: `G = d_m / f′ = 25 / ${fs} =`, vrai: G, texte: ecrire(G, 2, 3), unite: 'sans unité', aide: 'd_m et f′ dans la même unité.', pieges: [[f / 25, 'Le rapport est à l’envers.']] }),
        choix('effet', 'Une loupe plus forte', 'Pour grossir davantage, il faut une loupe de distance focale :', tourner(['plus courte', 'plus longue', 'égale à 25 cm'], k + 2), 'plus courte', 'G est inversement proportionnel à f′.'),
      ],
    };
  },
};

const microscope = {
  id: 'microscope', court: 'Microscope', titre: 'Le grossissement d’un microscope',
  // [distance objet-objectif en mm, distance objectif-image intermédiaire en mm, grossissement de l’oculaire]
  cas: [[4.4, 176, 10], [8.5, 170, 10], [17, 170, 15], [1.7, 170, 10], [4.25, 170, 20], [8.0, 160, 15], [16, 160, 10]].map(([oa, oa1, Go], k) => ({ oa, oa1, Go, k })),
  faire({ oa, oa1, Go, k }) {
    const g = oa1 / oa, G = g * Go, os = v(oa);
    return {
      enonce: `Dans un microscope, l’objet AB est à ${os}${NB}mm de l’objectif et l’image intermédiaire A₁B₁ se forme à ${oa1}${NB}mm de l’objectif. L’oculaire a un grossissement commercial de ${Go}. Trouvez le grandissement de l’objectif en valeur absolue, puis le grossissement du microscope (sans unité).`,
      schema: { type: 'microscope' },
      lignes: [
        choix('intermediaire', 'L’image intermédiaire', 'L’image intermédiaire A₁B₁ donnée par l’objectif est :', tourner(['réelle, renversée et agrandie', 'virtuelle, droite et agrandie', 'réelle, droite et réduite'], k), 'réelle, renversée et agrandie', 'L’objet est juste au-delà du foyer objet de l’objectif.'),
        nombre('grandissement', 'Le grandissement de l’objectif', { avant: `|γ| = O₁A₁ / O₁A = ${oa1} / ${os} =`, vrai: g, texte: ecrire(g, 2, 3), unite: 'sans unité', aide: 'Les deux distances dans la même unité.', pieges: [[oa / oa1, 'Le rapport est à l’envers.']] }),
        nombre('grossissement', 'Le grossissement du microscope', { avant: `G = |γ| × G_oc = ${ecrire(g, 2, 3)} × ${Go} =`, vrai: G, texte: ecrire(G, 2, 3), unite: 'sans unité', aide: 'On multiplie le grandissement de l’objectif par le grossissement de l’oculaire.' }),
        choix('oculaire', 'Le rôle de l’oculaire', 'L’oculaire se comporte comme :', tourner(['une loupe qui observe l’image intermédiaire', 'un miroir qui renvoie la lumière', 'une lentille divergente'], k + 1), 'une loupe qui observe l’image intermédiaire', 'A₁B₁ est placée dans son plan focal objet pour une observation sans fatigue.'),
      ],
    };
  },
};

const lunette = {
  id: 'lunette', court: 'Lunette', titre: 'Régler une lunette astronomique',
  cas: [[900, 20], [600, 25], [1000, 10], [700, 20], [500, 10], [1200, 25], [800, 40]].map(([f1, f2], k) => ({ f1, f2, k })),
  faire({ f1, f2, k }) {
    const L = (f1 + f2) / 10, G = f1 / f2;
    return {
      enonce: `Une lunette astronomique a un objectif de distance focale f₁′ = ${f1}${NB}mm et un oculaire de distance focale f₂′ = ${f2}${NB}mm. Elle est réglée pour donner d’une étoile une image à l’infini. Trouvez la distance entre les deux lentilles en cm, puis le grossissement (sans unité).`,
      schema: { type: 'lunette', f1, f2 },
      lignes: [
        choix('reglage', 'Le réglage', 'Pour ce réglage (lunette afocale) :', tourner(['le foyer image de l’objectif coïncide avec le foyer objet de l’oculaire', 'les centres optiques des deux lentilles coïncident', 'les foyers images des deux lentilles coïncident'], k), 'le foyer image de l’objectif coïncide avec le foyer objet de l’oculaire', 'L’image intermédiaire est à la fois au foyer de l’objectif et dans le plan focal objet de l’oculaire.'),
        nombre('distance', 'La distance entre les lentilles', { avant: `O₁O₂ = f₁′ + f₂′ = (${f1} + ${f2}) / 10 =`, vrai: L, texte: v(L), unite: 'cm', aide: 'Somme des distances focales, en mm, divisée par 10 pour des cm.' }),
        nombre('grossissement', 'Le grossissement', { avant: `G = f₁′ / f₂′ = ${f1} / ${f2} =`, vrai: G, texte: v(G), unite: 'sans unité', aide: 'Les deux focales dans la même unité.', pieges: [[f2 / f1, 'Le rapport est à l’envers.']] }),
        choix('plus', 'Grossir davantage', 'Avec le même objectif, on grossit davantage avec un oculaire de focale :', tourner(['plus courte', 'plus longue'], k + 1), 'plus courte', 'G = f₁′ / f₂′.'),
      ],
    };
  },
};

const resolution = {
  id: 'resolution', court: 'Résolution', titre: 'La limite de la diffraction',
  cas: [[550, 0.25], [550, 0.65], [550, 1.25], [450, 0.40], [400, 1.40], [600, 0.10], [500, 0.85]].map(([l, on], k) => ({ l, on, k })),
  faire({ l, on, k }) {
    const d = 0.61 * l / on / 1000, ons = v(on.toFixed(2));
    return {
      enonce: `Un objectif de microscope, d’ouverture numérique ON = ${ons}, est utilisé avec une lumière de longueur d’onde λ = ${l}${NB}nm. On admet que la plus petite distance séparable est d = 0,61 λ / ON. Trouvez d en µm.`,
      schema: { type: 'limite', d },
      lignes: [
        choix('cause', 'L’origine de la limite', 'Deux points trop proches sont confondus à cause :', tourner(['de la diffraction', 'de la réflexion totale', 'de l’absorption'], k), 'de la diffraction', 'Chaque point donne une petite tache, et non un point.'),
        nombre('distance', 'La distance limite', { avant: `d = 0,61 × ${v((l / 1000).toFixed(3))} / ${ons} =`, vrai: d, texte: ecrire(d, 2, 3), unite: 'µm', aide: 'λ en µm donne d en µm.' }),
        choix('mieux', 'Voir plus fin', 'Pour séparer des détails plus fins, on peut :', tourner(['utiliser une longueur d’onde plus courte', 'grossir davantage avec l’oculaire', 'diminuer l’ouverture numérique'], k + 1), 'utiliser une longueur d’onde plus courte', 'Grossir une image floue n’ajoute aucun détail.'),
        choix('autre', 'Bien plus petit', 'Pour observer des détails de quelques nanomètres, on utilise plutôt :', tourner(['un microscope à force atomique (AFM)', 'une loupe', 'une lunette astronomique'], k + 2), 'un microscope à force atomique (AFM)', 'Le microscope optique est limité à quelques dixièmes de micromètre.'),
      ],
    };
  },
};

export const OBSERVER_TSTL = { id: 'tstl-ondes-observer', sur: 'TSTL · Observer', familles: [echographie, oeil, loupe, microscope, lunette, resolution] };
