// « L'aide qui s'efface » : TSTL (SPCL, systèmes et procédés), contrôle des systèmes. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');

const moteur = {
  id: 'moteur', court: 'Pas à pas', titre: 'Commander un moteur pas à pas',
  // [pas par tour, angle voulu en °, fréquence des pas en Hz]
  cas: [[200, 90, 400], [200, 45, 100], [400, 90, 800], [48, 60, 96], [200, 180, 500], [96, 30, 48], [400, 36, 200]].map(([N, ang, f], k) => ({ N, ang, f, k })),
  faire({ N, ang, f, k }) {
    const pas = 360 / N, n = ang / pas, t = f / N;
    return {
      enonce: `Un moteur pas à pas fait un tour en ${N} pas. Il reçoit les impulsions à la fréquence de ${f}${NB}Hz. Trouvez le nombre de pas pour tourner de ${ang}° (sans unité), puis sa vitesse en tr/s.`,
      schema: { type: 'moteur', N: Math.min(N, 48), angle: ang },
      lignes: [
        nombre('angle', 'L’angle d’un pas', { avant: `angle = 360 / ${N} =`, vrai: pas, texte: v(pas), unite: '°', aide: 'Un tour, soit 360°, partagé entre les pas.' }),
        nombre('nombre', 'Le nombre de pas', { avant: `nombre = ${ang} / ${v(pas)} =`, vrai: n, texte: v(n), unite: 'sans unité', aide: 'Angle voulu divisé par l’angle d’un pas.' }),
        nombre('vitesse', 'La vitesse', { avant: `vitesse = ${f} / ${N} =`, vrai: t, texte: ecrire(t, 2, 3), unite: 'tr/s', aide: 'Pas par seconde divisés par pas par tour.' }),
        choix('perdus', 'Des pas perdus', 'Si la charge est trop forte ou la fréquence trop grande, le moteur :', tourner(['peut perdre des pas : la position devient fausse', 'fait des pas plus grands', 'mesure lui-même son erreur et la corrige'], k), 'peut perdre des pas : la position devient fausse', 'En boucle ouverte, rien ne signale le pas manqué.'),
      ],
    };
  },
};

const champ = {
  id: 'champ', court: 'Champ magnétique', titre: 'Sources et ordres de grandeur',
  cas: [['la Terre, en France', '5×10⁻⁵ T', 'le noyau liquide de la Terre'], ['un aimant de réfrigérateur puissant, à sa surface', '0,1 T', 'un aimant permanent'], ['un appareil d’IRM', '1,5 T', 'des bobines parcourues par un courant'],
    ['l’intérieur d’une bobine de travaux pratiques', '10⁻³ T', 'des bobines parcourues par un courant'], ['la Terre, près de l’équateur', '3×10⁻⁵ T', 'le noyau liquide de la Terre'], ['un aimant au néodyme, à sa surface', '1 T', 'un aimant permanent'], ['un électroaimant de laboratoire', '1 T', 'des bobines parcourues par un courant']].map(([nom, B, source], k) => ({ nom, B, source, k })),
  faire({ nom, B, source, k }) {
    const ordres = ['5×10⁻⁵ T', '10⁻³ T', '0,1 T', '1 T', '100 T'];
    const autres = ordres.filter(o => o !== B && !(B === '3×10⁻⁵ T' && o === '5×10⁻⁵ T') && !(B === '1,5 T' && o === '1 T') && !(B === '1 T' && o === '0,1 T'));
    return {
      enonce: `On s’intéresse au champ magnétique produit par ${nom}. Quel est son ordre de grandeur, en teslas (T), et d’où vient-il ?`,
      schema: { type: 'aimant' },
      lignes: [
        choix('ordre', 'L’ordre de grandeur', 'La valeur du champ est d’environ :', tourner([B, autres[0], autres.at(-1)], k), B, 'Terre : quelques 10⁻⁵ T. Aimants et appareils puissants : de 0,1 T à quelques teslas.'),
        choix('source', 'La source', 'Ce champ est produit par :', tourner(['un aimant permanent', 'des bobines parcourues par un courant', 'le noyau liquide de la Terre'], k + 1), source, 'Aimants et courants électriques créent des champs magnétiques.'),
        choix('boussole', 'Avec une boussole', 'Une petite boussole placée dans un champ magnétique :', tourner(['s’oriente selon la direction et le sens du champ', 'indique la valeur du champ en teslas', 'ne bouge jamais'], k + 2), 's’oriente selon la direction et le sens du champ', 'La valeur, elle, se mesure au teslamètre.'),
        choix('appareil', 'Mesurer la valeur', 'La valeur du champ se mesure avec :', tourner(['un teslamètre', 'un voltmètre seul', 'un thermomètre'], k), 'un teslamètre', 'La sonde du teslamètre est sensible au champ qui la traverse.'),
      ],
    };
  },
};

const controle = {
  id: 'controle', court: 'Pourquoi contrôler', titre: 'Pourquoi contrôler un procédé ?',
  cas: [['un four de pâtisserie industrielle', 'la température', 'un thermocouple', 'des résistances chauffantes'], ['un bioréacteur', 'le pH', 'une sonde pH', 'une pompe qui ajoute de la base'], ['une serre', 'l’humidité de l’air', 'un hygromètre', 'un brumisateur'],
    ['une cuve de stockage', 'le niveau de liquide', 'un capteur de niveau', 'une électrovanne'], ['un réacteur chimique', 'la température', 'une sonde de température', 'une circulation d’eau de refroidissement'], ['un compresseur', 'la pression', 'un capteur de pression', 'le moteur du compresseur'], ['une piscine', 'la concentration en chlore', 'une sonde de chlore', 'une pompe doseuse']].map(([sys, grandeur, capteur, actionneur], k) => ({ sys, grandeur, capteur, actionneur, k })),
  faire({ sys, grandeur, capteur, actionneur, k }) {
    return {
      enonce: `Dans ${sys}, on contrôle ${grandeur} avec ${capteur} et ${actionneur}. Pourquoi et comment ?`,
      schema: { type: 'chaine', blocs: ['capteur', 'commande', 'actionneur'] },
      lignes: [
        choix('pourquoi', 'La raison', `On contrôle ${grandeur} pour :`, tourner(['garantir la sécurité et la qualité malgré les perturbations', 'rendre toute mesure inutile', 'supprimer les perturbations à leur source'], k), 'garantir la sécurité et la qualité malgré les perturbations', 'Une perturbation écarte la grandeur de la valeur voulue.'),
        choix('capteur', 'Qui mesure ?', 'L’élément qui mesure est :', tourner([capteur, actionneur], k + 1), capteur, 'Le capteur informe la commande.'),
        choix('actionneur', 'Qui agit ?', 'L’élément qui agit sur le système est :', tourner([actionneur, capteur], k), actionneur, 'L’actionneur exécute l’ordre de la commande.'),
        choix('boucle', 'La boucle fermée', 'La commande est en boucle fermée si :', tourner(['elle tient compte de la mesure pour décider', 'elle suit un horaire sans rien mesurer', 'elle est faite à la main une seule fois'], k + 2), 'elle tient compte de la mesure pour décider', 'La mesure revient vers la commande : la boucle se ferme.'),
      ],
    };
  },
};

export const CONTROLE_TSTL = { id: 'tstl-controle', sur: 'TSTL · Contrôle', familles: [controle, champ, moteur] };
