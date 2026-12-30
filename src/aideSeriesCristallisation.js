// « L'aide qui s'efface » : TSTL (SPCL, systèmes et procédés), évaporation et cristallisation. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const becher = (textes, depot) => ({ type: 'becher', solide: depot ? 'cristaux' : null, depot, textes });

const evaporation = {
  id: 'evaporation', court: 'Évaporation', titre: 'Concentrer une solution',
  // [masse d’alimentation en kg, titre massique initial en %, titre final en %]
  cas: [[100, 10, 40], [500, 8, 20], [200, 15, 60], [1000, 12, 30], [50, 5, 25], [300, 20, 50], [800, 6, 48]].map(([F, a, b], k) => ({ F, a, b, k })),
  faire({ F, a, b, k }) {
    const P = F * a / b, E = F - P;
    return {
      enonce: `On concentre ${F}${NB}kg d’une solution contenant ${a}${NB}% en masse de soluté jusqu’à ${b}${NB}%, par évaporation d’eau. Trouvez la masse de solution concentrée P en kg, puis la masse d’eau évaporée E en kg.`,
      schema: { type: 'chaine', blocs: ['alimentation F', 'évaporateur', 'concentré P'] },
      lignes: [
        choix('soluble', 'Le bilan du soluté', 'Comme le soluté ne s’évapore pas :', tourner(['F × w_F = P × w_P', 'F × w_P = P × w_F', 'F = P'], k), 'F × w_F = P × w_P', 'La masse de soluté est la même avant et après (w : titre massique).'),
        nombre('concentre', 'La masse concentrée', { avant: `P = ${F} × ${a} / ${b} =`, vrai: P, texte: g(P), unite: 'kg', aide: 'On isole P dans le bilan du soluté.' }),
        nombre('eau', 'L’eau évaporée', { avant: `E = F − P = ${F} − ${g(P).replace(/\s/g, '')} =`, vrai: E, texte: g(E), unite: 'kg', aide: 'Bilan global : F = P + E.' }),
        choix('energie', 'Le procédé', 'Pour évaporer l’eau, il faut :', tourner(['fournir de l’énergie thermique', 'refroidir la solution', 'ajouter du soluté'], k + 1), 'fournir de l’énergie thermique', 'La vaporisation absorbe de l’énergie.'),
      ],
    };
  },
};

// solubilité du nitrate de potassium, en g pour 100 g d’eau
const S = { 20: 32, 40: 64, 60: 110, 80: 169 };
const masse = {
  id: 'masse', court: 'Cristaux', titre: 'Cristalliser par refroidissement',
  // [masse d’eau en g, température chaude, température froide]
  cas: [[100, 60, 20], [200, 40, 20], [50, 80, 20], [150, 60, 40], [100, 80, 40], [250, 40, 20], [80, 80, 60]].map(([m, th, tf], k) => ({ m, th, tf, k })),
  faire({ m, th, tf, k }) {
    const debut = arrondi(S[th] * m / 100), reste = S[tf] * m / 100, cristaux = debut - reste, r = 100 * cristaux / debut;
    return {
      enonce: `La solubilité du nitrate de potassium, pour 100 g d’eau, vaut ${S[th]}${NB}g à ${th}${NB}°C et ${S[tf]}${NB}g à ${tf}${NB}°C. On refroidit de ${th}${NB}°C à ${tf}${NB}°C une solution saturée contenant ${m}${NB}g d’eau. Trouvez la masse de cristaux en g, puis le rendement en %.`,
      schema: becher([['eau', `${m} g`, null], ['cristaux', `${g(cristaux)} g`, 'cristaux']], 'cristaux'),
      lignes: [
        nombre('chaud', 'Le soluté dissous à chaud', { avant: `m_chaud = ${S[th]} × ${m} / 100 =`, vrai: debut, texte: g(debut), unite: 'g', aide: 'Proportionnalité avec la masse d’eau.' }),
        nombre('cristaux', 'La masse de cristaux', { avant: `m_cristaux = ${g(debut).replace(/\s/g, '')} − ${S[tf]} × ${m} / 100 =`, vrai: cristaux, texte: g(cristaux), unite: 'g', aide: 'À froid, il ne reste dissous que ce que la solubilité permet.' }),
        nombre('rendement', 'Le rendement', { avant: `rendement = ${g(cristaux).replace(/\s/g, '')} / ${g(debut).replace(/\s/g, '')} × 100 =`, vrai: r, texte: g(r), unite: '%', aide: 'Cristaux obtenus sur soluté introduit.' }),
        choix('lent', 'La vitesse de refroidissement', 'Pour obtenir de gros cristaux bien formés, on refroidit :', tourner(['lentement', 'très vite dans la glace'], k), 'lentement', 'Un refroidissement brutal donne beaucoup de petits cristaux.'),
      ],
    };
  },
};

const isolement = {
  id: 'isolement', court: 'Isoler', titre: 'Recristalliser et isoler le solide',
  cas: ['l’acide benzoïque', 'l’aspirine', 'le paracétamol', 'l’acide salicylique', 'l’acétanilide', 'l’acide adipique', 'la vanilline'].map((nom, k) => ({ nom, k })),
  faire({ nom, k }) {
    return {
      enonce: `On veut purifier ${nom} par recristallisation. Choisissez les bons gestes.`,
      schema: becher([['solide à purifier', nom.replace(/^(l’|la |le )/, ''), null]], null),
      lignes: [
        choix('dissoudre', 'La dissolution', 'On dissout le solide dans :', tourner(['le minimum de solvant chaud', 'un grand volume de solvant froid', 'le minimum de solvant froid'], k), 'le minimum de solvant chaud', 'Le solide doit être bien plus soluble à chaud qu’à froid ; le minimum de solvant limite les pertes.'),
        choix('refroidir', 'La cristallisation', 'Puis on :', tourner(['laisse refroidir lentement, puis on met dans la glace', 'évapore tout le solvant à sec', 'filtre immédiatement à chaud et on jette le filtrat'], k + 1), 'laisse refroidir lentement, puis on met dans la glace', 'Les impuretés restent en solution.'),
        choix('filtrer', 'La séparation', 'On récupère les cristaux par :', tourner(['filtration sur Büchner et lavage au solvant glacé', 'distillation', 'chromatographie sur couche mince'], k + 2), 'filtration sur Büchner et lavage au solvant glacé', 'Le solvant froid entraîne les impuretés sans redissoudre les cristaux.'),
        choix('secher', 'Le séchage', 'Le séchage est terminé quand :', tourner(['la masse ne varie plus entre deux pesées', 'les cristaux ont fondu', 'on a attendu exactement cinq minutes'], k), 'la masse ne varie plus entre deux pesées', 'C’est le séchage à masse constante.'),
      ],
    };
  },
};

export const CRISTALLISATION_TSTL = { id: 'tstl-cristallisation', sur: 'TSTL · Cristallisation', familles: [evaporation, masse, isolement] };
