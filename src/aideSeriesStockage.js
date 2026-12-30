// « L'aide qui s'efface » : TSTL (SPCL, ondes), stocker, lire et afficher l'information. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const deg = r => r * 180 / Math.PI;

const ETATS = { 0: 'maximale', 90: 'nulle' };
const polarisation = {
  id: 'polarisation', court: 'Polariseur', titre: 'Polariseur et analyseur',
  cas: [0, 90, 45, 30, 60, 0, 90].map((a, k) => ({ a, k })),
  faire({ a, k }) {
    const etat = ETATS[a] || 'atténuée sans être nulle';
    const autres = ['maximale', 'atténuée sans être nulle', 'nulle'];
    return {
      enonce: `Une lumière naturelle traverse un polariseur, puis un analyseur. L’angle entre leurs deux axes de transmission est α = ${a}°. Que peut-on dire de la lumière à la sortie ?`,
      schema: { type: 'polariseurs', a },
      lignes: [
        choix('naturelle', 'La lumière naturelle', 'Avant le polariseur, le champ électrique de la lumière naturelle :', tourner(['vibre dans toutes les directions perpendiculaires à la propagation', 'vibre dans une seule direction', 'vibre dans la direction de propagation'], k), 'vibre dans toutes les directions perpendiculaires à la propagation', 'La lumière est une onde transversale.'),
        choix('apres', 'Après le polariseur', 'Entre le polariseur et l’analyseur, la lumière est :', tourner(['polarisée rectilignement', 'toujours naturelle', 'éteinte'], k + 1), 'polarisée rectilignement', 'Le polariseur ne laisse passer qu’une direction du champ électrique.'),
        choix('sortie', 'Après l’analyseur', `Avec α = ${a}°, l’intensité à la sortie est :`, tourner(autres, k + 2), etat, 'Axes parallèles : maximum. Axes perpendiculaires : extinction.'),
        choix('tourner', 'En tournant l’analyseur', 'Quand on fait faire un tour complet à l’analyseur, on observe :', tourner(['deux extinctions', 'une seule extinction', 'aucune extinction'], k), 'deux extinctions', 'Les axes sont perpendiculaires pour deux positions par tour.'),
      ],
    };
  },
};

// Afficheur à cristaux liquides en hélice (quart de tour) : sans tension, la polarisation tourne de 90°
const afficheur = {
  id: 'afficheur', court: 'Cristaux liquides', titre: 'Un pixel clair ou sombre',
  cas: [['croisés', false], ['croisés', true], ['parallèles', false], ['parallèles', true], ['croisés', false], ['parallèles', true], ['croisés', true]].map(([filtres, tension], k) => ({ filtres, tension, k })),
  faire({ filtres, tension, k }) {
    const rot = tension ? 0 : 90, clair = (filtres === 'croisés') !== tension;
    return {
      enonce: `Un pixel à cristaux liquides est placé entre deux polariseurs ${filtres}. Sans tension, le cristal liquide, disposé en hélice, fait tourner la direction de polarisation d’un quart de tour. Ici, la tension est ${tension ? 'appliquée' : 'nulle'}. La zone est-elle claire ou sombre ?`,
      schema: { type: 'pixel', croises: filtres === 'croisés', tension },
      lignes: [
        choix('molecules', 'Les molécules', `Ici, les molécules du cristal liquide :`, tourner(['forment une hélice', 's’alignent sur le champ électrique'], k), tension ? 's’alignent sur le champ électrique' : 'forment une hélice', 'La tension entre les électrodes crée un champ qui redresse les molécules.'),
        choix('rotation', 'La polarisation', 'En traversant le cristal, la direction de polarisation tourne de :', tourner(['90°', '0°', '180°'], k + 1), `${rot}°`, 'L’hélice entraîne la polarisation ; les molécules alignées ne la font plus tourner.'),
        choix('zone', 'La zone', 'La zone est alors :', ['claire', 'sombre'], clair ? 'claire' : 'sombre', 'La lumière sort si sa polarisation est parallèle à l’axe du second filtre.'),
        choix('role', 'Le rétroéclairage', 'Dans un afficheur éclairé par l’arrière, la lumière vient :', tourner(['d’une source placée derrière les couches', 'du cristal liquide lui-même', 'des électrodes'], k + 2), 'd’une source placée derrière les couches', 'Le cristal liquide ne produit pas de lumière : il agit sur sa polarisation.'),
      ],
    };
  },
};

const lecture = {
  id: 'lecture', court: 'Creux et plats', titre: 'Lire un disque optique',
  cas: [['CD', 780, 1.55], ['DVD', 650, 1.55], ['Blu-ray', 405, 1.55], ['CD', 780, 1.50], ['DVD', 650, 1.58], ['Blu-ray', 405, 1.60], ['CD', 790, 1.55]].map(([nom, l, n], k) => ({ nom, l, n, k })),
  faire({ nom, l, n, k }) {
    const lm = l / n, p = lm / 4, ns = v(n.toFixed(2));
    return {
      enonce: `Un lecteur de ${nom} utilise un laser de longueur d’onde λ = ${l}${NB}nm dans le vide. Il lit le disque à travers un plastique d’indice n = ${ns}. La profondeur d’un creux vaut un quart de la longueur d’onde dans le plastique. Trouvez la longueur d’onde dans le plastique λ_m en nm, puis la profondeur p en nm.`,
      schema: { type: 'creux' },
      lignes: [
        nombre('milieu', 'Dans le plastique', { avant: `λ_m = λ / n = ${l} / ${ns} =`, vrai: lm, texte: ecrire(lm, 3, 3), unite: 'nm', aide: 'La longueur d’onde est plus courte dans un milieu que dans le vide.', pieges: [[l * n, 'On divise par l’indice.']] }),
        nombre('profondeur', 'La profondeur du creux', { avant: `p = λ_m / 4 = ${ecrire(lm, 3, 3)} / 4 =`, vrai: p, texte: ecrire(p, 3, 3), unite: 'nm', aide: 'Un quart de la longueur d’onde dans le plastique.' }),
        choix('retard', 'La différence de marche', 'Entre le rayon réfléchi au fond du creux et celui réfléchi sur le plat voisin, la différence de marche vaut :', tourner(['λ_m / 2', 'λ_m / 4', 'λ_m'], k), 'λ_m / 2', 'L’un des rayons parcourt la profondeur p à l’aller et au retour : 2p.'),
        choix('interference', 'Le bord d’un creux', 'Quand le faisceau est à cheval sur un bord de creux, les interférences sont :', tourner(['destructives : l’intensité reçue chute', 'constructives : l’intensité reçue augmente'], k + 1), 'destructives : l’intensité reçue chute', 'Une différence de marche d’une demi-longueur d’onde met les deux ondes en opposition de phase.'),
      ],
    };
  },
};

const capacite = {
  id: 'capacite', court: 'Capacité', titre: 'Tache laser et capacité',
  // [support, λ en nm, ouverture numérique]
  cas: [['CD', 780, 0.45], ['DVD', 650, 0.60], ['Blu-ray', 405, 0.85], ['CD', 780, 0.50], ['DVD', 650, 0.65], ['Blu-ray', 405, 0.80], ['DVD', 660, 0.60]].map(([nom, l, on], k) => ({ nom, l, on, k })),
  faire({ nom, l, on, k }) {
    const d = 1.22 * l / on / 1000, ons = v(on.toFixed(2));
    return {
      enonce: `Le laser d’un lecteur de ${nom} (λ = ${l}${NB}nm) est focalisé par un objectif d’ouverture numérique ON = ${ons}. La tache a un diamètre d = 1,22 λ / ON. Trouvez d en µm.`,
      schema: { type: 'tache', d },
      lignes: [
        nombre('lambda', 'La longueur d’onde en µm', { avant: `λ = ${l}${NB}nm =`, vrai: l / 1000, texte: v((l / 1000).toFixed(3)), unite: 'µm', aide: '1 µm = 1000 nm.' }),
        nombre('tache', 'Le diamètre de la tache', { avant: `d = 1,22 × ${v((l / 1000).toFixed(3))} / ${ons} =`, vrai: d, texte: ecrire(d, 3, 3), unite: 'µm', aide: 'λ en µm donne d en µm.' }),
        choix('densite', 'La capacité', 'À surface égale, la capacité d’un disque est à peu près proportionnelle à :', tourner(['1 / d²', 'd²', 'd'], k), '1 / d²', 'Chaque information occupe une surface de l’ordre de d².'),
        choix('gain', 'Pour stocker davantage', 'On réduit la tache en prenant :', tourner(['λ plus petite et ON plus grande', 'λ plus grande et ON plus grande', 'λ plus petite et ON plus petite'], k + 1), 'λ plus petite et ON plus grande', 'd = 1,22 λ / ON.'),
      ],
    };
  },
};

const reseau = {
  id: 'reseau', court: 'Pas des pistes', titre: 'Le disque comme réseau',
  cas: [['CD', 1.60, 650], ['CD', 1.60, 532], ['DVD', 0.74, 532], ['DVD', 0.74, 650], ['CD', 1.60, 405], ['DVD', 0.74, 405], ['CD', 1.60, 633]].map(([nom, p, l], k) => ({ nom, p, l, k })),
  faire({ nom, p, l, k }) {
    const t = Number(deg(Math.asin(l / 1000 / p)).toFixed(1)), pas = l / 1000 / Math.sin(t * Math.PI / 180), ts = v(t.toFixed(1));
    return {
      enonce: `Un laser de longueur d’onde λ = ${l}${NB}nm éclaire un ${nom} sous incidence normale. Les pistes jouent le rôle d’un réseau : sin θ = m λ / p. La première tache (m = 1) est observée à θ = ${ts}° de la tache centrale. Trouvez le pas p des pistes en µm.`,
      schema: { type: 'reseau', t },
      lignes: [
        choix('relation', 'La relation', 'Pour m = 1, le pas vaut :', tourner(['p = λ / sin θ', 'p = λ × sin θ', 'p = sin θ / λ'], k), 'p = λ / sin θ', 'On isole p dans sin θ = λ / p.'),
        nombre('lambda', 'La longueur d’onde en µm', { avant: `λ = ${l}${NB}nm =`, vrai: l / 1000, texte: v((l / 1000).toFixed(3)), unite: 'µm', aide: '1 µm = 1000 nm.' }),
        nombre('pas', 'Le pas', { avant: `p = ${v((l / 1000).toFixed(3))} / sin ${ts}° =`, vrai: pas, texte: ecrire(pas, 2, 3), unite: 'µm', aide: 'Calculatrice en degrés.' }),
        choix('serre', 'Un disque plus dense', 'Avec des pistes plus serrées, et le même laser, la tache d’ordre 1 :', tourner(['s’écarte de la tache centrale', 'se rapproche de la tache centrale', 'ne bouge pas'], k + 1), 's’écarte de la tache centrale', 'p plus petit : sin θ plus grand.'),
      ],
    };
  },
};

export const STOCKAGE_TSTL = { id: 'tstl-ondes-stockage', sur: 'TSTL · Stockage', familles: [polarisation, afficheur, lecture, capacite, reseau] };
