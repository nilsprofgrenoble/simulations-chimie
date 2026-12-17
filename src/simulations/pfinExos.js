// Exercices ANA, VAL et S'APP du chapitre BTS « Les polymères » : vieillissement et fin de vie (sans simulation dédiée).
// Préfixe : pfin-. Exercices qualitatifs (pas de REA).
// Capacités exigibles visées (référentiel BTS MC, S6 Synthèse, « Les polymères », texte exact) :
//   [VIEIL] « Identifier les facteurs agissant sur la dégradation d’un polymère pour contrôler son vieillissement. »
//   [VALO] « Extraire et exploiter des informations sur les modalités de retraitement et de valorisation d’un polymère. »
//   notions : « Valorisation des déchets de polymères : recyclage, valorisation énergétique » ; « Vieillissement d’un matériau polymère, polymère biodégradable ».
import { presenter } from './presenter.js';

const DOM = 'Polymères : vieillissement et fin de vie';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const PFIN_ANA = [
  // [VIEIL] Erreur visée : croire que le vieillissement UV ne touche que la couleur.
  { id: 'pfin-ana-uv', domaine: DOM, titre: 'Une chaise de jardin au soleil',
    ...presenter({ contexte: 'Une chaise de jardin en polypropylène, sans stabilisant, reste dehors plusieurs étés. Les rayons ultraviolets du soleil, en présence du dioxygène de l’air, coupent peu à peu des liaisons des chaînes (photo-oxydation).' }),
    q: 'Que devient la masse molaire moyenne des chaînes ?', options: [
      F('Elle augmente, car le soleil réticule le polymère', 'Ici, ce sont des coupures de chaînes : les chaînes raccourcissent.'),
      V('Elle diminue : les chaînes sont coupées en deux', 'Chaque coupure divise une chaîne en deux : la masse molaire moyenne baisse.'),
      F('Elle ne change pas : seule la couleur change', 'Le jaunissement s’accompagne de coupures de chaînes.'),
      F('Elle devient nulle : le polymère redevient monomère', 'Les coupures sont aléatoires : on n’obtient pas le monomère.'),
    ],
    justification: { q: 'Quelle conséquence pour la chaise ?', options: [
      V('Elle devient fragile et casse plus facilement', 'Des chaînes plus courtes sont moins enchevêtrées : la résistance mécanique baisse.'),
      F('Elle devient plus souple et plus résistante aux chocs', 'Des chaînes coupées affaiblissent le matériau.'),
      F('Elle fond dès qu’il fait chaud au soleil', 'Le PP fond vers 165 °C, bien au-dessus de la température d’une chaise au soleil.'),
    ] } },

  // [VIEIL] Erreur visée : ne pas relier l'additif au facteur de dégradation.
  { id: 'pfin-ana-stabilisant', domaine: DOM, titre: 'Protéger un tuyau exposé à la lumière',
    ...presenter({ contexte: 'Un fabricant de tuyaux d’arrosage en polymère veut limiter leur vieillissement au soleil. Il peut ajouter à sa formulation un plastifiant, une charge minérale blanche, un stabilisant anti-UV ou du noir de carbone.' }),
    q: 'Quels additifs limitent le vieillissement dû aux ultraviolets ?', options: [
      F('Le plastifiant, qui rend le tuyau plus souple', 'Il agit sur la souplesse (T_g), pas sur la lumière.'),
      F('La charge minérale, qui abaisse le prix du tuyau', 'Elle agit surtout sur la rigidité et le coût.'),
      V('Le stabilisant anti-UV et le noir de carbone', 'Ils absorbent les UV ou piègent les radicaux formés : moins de coupures de chaînes.'),
      F('Aucun : rien ne protège un polymère de la lumière', 'Les stabilisants et le noir de carbone sont justement utilisés pour cela.'),
    ],
    justification: { q: 'Quels autres facteurs peuvent faire vieillir un polymère ?', options: [
      V('La chaleur, l’oxygène, l’humidité, des agents chimiques', 'Ce sont les facteurs habituels du vieillissement.'),
      F('Seulement la lumière : sans soleil, un polymère ne vieillit pas', 'La chaleur et l’oxygène suffisent aussi à le faire vieillir.'),
      F('Seulement la couleur choisie au moment de la fabrication', 'La couleur peut jouer (absorption), mais d’autres facteurs dominent.'),
    ] } },

  // [VALO] Erreur visée : « biodégradable » = se dégrade partout et vite.
  { id: 'pfin-ana-pla', domaine: DOM, titre: 'Un gobelet biodégradable jeté en mer',
    ...presenter({ contexte: 'Un gobelet en PLA (acide polylactique) est vendu comme « biodégradable ». Sa fiche indique : compostable en composteur industriel (vers 58 °C, humidité et micro-organismes contrôlés).' }),
    q: 'Que va-t-il se passer s’il est jeté dans la mer, à 15 °C ?', options: [
      F('Il se dégrade en quelques semaines, comme en composteur', 'Les conditions de la fiche (vers 58 °C, compost) ne sont pas réunies.'),
      V('Il se dégrade très lentement, voire pas du tout', 'La biodégradation dépend de la température, de l’humidité, des micro-organismes et du temps.'),
      F('Il se dissout dans l’eau de mer en quelques jours', 'Le PLA n’est pas soluble dans l’eau.'),
      F('Il redevient du maïs, sa matière première', 'Il serait au mieux transformé en eau, CO₂ et biomasse, et seulement dans de bonnes conditions.'),
    ],
    justification: { q: 'Biodégradable veut-il dire recyclable ?', options: [
      F('Oui, les deux mots veulent dire la même chose', 'Recycler, c’est refaire de la matière ; biodégrader, c’est la faire décomposer par des micro-organismes.'),
      V('Non : ce sont deux voies de fin de vie différentes', 'Un polymère peut être recyclable sans être biodégradable (PET), ou l’inverse.'),
      F('Oui, car tout polymère biodégradable se refond facilement', 'La capacité à se refondre dépend de la structure (thermoplastique ou non).'),
    ] } },
];

export const PFIN_VAL = [
  P({ id: 'pfin-val-pmma', domaine: DOM, niveau: 2, titre: 'Recycler le PMMA en son monomère', plausible: true,
    ...presenter({ contexte: 'Le PMMA (verre organique) chauffé vers 400 °C en l’absence d’air se dépolymérise : on récupère une grande partie de son monomère, le méthacrylate de méthyle, qu’on purifie et repolymérise.',
      suite: 'Un élève écrit : « C’est un recyclage chimique : on revient au monomère, puis on refait un PMMA neuf. »' }),
    reperes: [['Procédé', 'chauffage sans air, vers 400 °C'], ['Produit récupéré', 'méthacrylate de méthyle']],
    estimation: { q: 'Que récupère-t-on dans un recyclage mécanique ?', aide: 'Broyer, laver, refondre.', conclusion: 'Le recyclage mécanique garde le polymère ; ici on revient au monomère : c’est un recyclage chimique.', options: [
      V('Le polymère lui-même, broyé puis refondu', 'Les chaînes sont gardées (et parfois raccourcies).'),
      F('Le monomère, purifié puis repolymérisé ensuite', 'C’est le principe du recyclage chimique.'),
      F('De l’énergie, sous forme de chaleur', 'C’est la valorisation énergétique.'),
    ] },
    ver: 'L’élève a raison : revenir au monomère pour refaire un polymère neuf est un recyclage chimique. Le PMMA s’y prête bien car il se dépolymérise en grande partie.',
    q2: 'Quel avantage par rapport au recyclage mécanique ?',
    options: [
      F('Il ne demande aucune énergie ni aucun appareil', 'Il faut chauffer vers 400 °C.'),
      V('Un polymère neuf, sans chaînes raccourcies', 'Le monomère est purifié avant de repolymériser.'),
      F('Il marche aussi pour toutes les résines époxy', 'Une époxy réticulée ne se dépolymérise pas aussi simplement.'),
    ] }),

  P({ id: 'pfin-val-melange', domaine: DOM, niveau: 2, titre: 'Recycler un mélange de plastiques non triés', plausible: false,
    ...presenter({ contexte: 'Une benne contient un mélange de PET, de PVC, de PE et de polystyrène, sales et impossibles à séparer.',
      suite: 'Un élève écrit : « On broie tout ensemble et on refond : on obtient un plastique recyclé aussi bon que chacun des plastiques neufs. »' }),
    reperes: [['Déchet', 'mélange de 4 polymères'], ['État', 'sale, non trié']],
    estimation: { q: 'Des polymères différents fondus ensemble se mélangent-ils bien ?', aide: 'Pensez à « qui se ressemble se dissout bien ».', conclusion: 'La plupart des polymères sont non miscibles : le mélange fondu est hétérogène et ses propriétés sont mauvaises.', options: [
      F('Oui, toujours, puisque ce sont tous des polymères', 'La plupart des polymères ne se mélangent pas entre eux.'),
      V('Non, en général ils restent séparés en zones', 'Le matériau obtenu est fragile.'),
      F('Oui, si on chauffe assez longtemps le mélange', 'Le temps ne rend pas des polymères miscibles ; il peut en dégrader certains (PVC).'),
    ] },
    ver: 'Pas plausible : un mélange non trié donne un matériau hétérogène et fragile, et le PVC chauffé libère du chlorure d’hydrogène. On préfère trier ; sinon, valorisation énergétique dans une installation adaptée.',
    q2: 'Quelle stratégie est la plus cohérente ?',
    options: [
      V('Trier si possible ; sinon, valorisation énergétique encadrée', 'Le recyclage mécanique demande un déchet trié et propre.'),
      F('Enfouir tout le mélange en décharge : c’est la meilleure solution', 'L’enfouissement est la voie la moins favorable.'),
      F('Ajouter un plastifiant pour que tout se mélange', 'Un plastifiant ne rend pas des polymères miscibles.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const DECHETS = [
  { d: 'des chutes propres de PET d’une seule usine de bouteilles', bonne: 'Recyclage mécanique', pq: 'thermoplastique, propre et trié : on broie, lave et refond' },
  { d: 'des pièces en résine époxy réticulée, renforcées de fibres', bonne: 'Valorisation énergétique (ou broyage comme charge)', pq: 'un thermodurcissable ne se refond pas' },
  { d: 'des plaques de PMMA usagées, triées', bonne: 'Recyclage chimique (retour au monomère)', pq: 'le PMMA se dépolymérise en son monomère, qu’on purifie' },
];
export const PFIN_SIT = [
  {
    id: 'pfin-sapp-dechet', domaine: DOM, niveau: 2, titre: 'Fin de vie : choisir une voie de valorisation',
    construire: () => {
      const c = tire(DECHETS), voies = ['Recyclage mécanique', 'Recyclage chimique (retour au monomère)', 'Valorisation énergétique (ou broyage comme charge)'];
      return {
        enonce: `Une entreprise doit traiter ${c.d}. Voici un extrait de document technique sur les voies de fin de vie.`,
        tableau: { entetes: ['Voie', 'Principe', 'Conditions'], lignes: [['Recyclage mécanique', 'broyer, laver, refondre', 'thermoplastique trié et propre'], ['Recyclage chimique', 'revenir au monomère ou à des intermédiaires', 'polymère qui se dépolymérise bien (PMMA, PET…)'], ['Valorisation énergétique', 'brûler en récupérant la chaleur', 'tout déchet, installation contrôlée ; la matière est perdue']] },
        etapes: [
          { id: 'info', titre: 'L’information utile', q: 'Quelle information sur le déchet faut-il chercher en premier ?', aide: 'Regardez la colonne « Conditions ».',
            o: [V('Sa structure (thermoplastique ou réseau) et s’il est trié et propre', 'C’est ce qui décide de la voie possible.'), F('Sa couleur, qui fixe la voie de recyclage', 'La couleur ne décide pas de la voie.'), F('Sa masse totale, qui seule fixe la voie', 'La quantité compte pour l’économie, pas pour la faisabilité.')] },
          { id: 'voie', titre: 'La voie', q: 'Quelle voie choisir ?', aide: 'Comparez le déchet aux conditions du tableau.',
            o: voies.map(v => (v === c.bonne ? V(v, `Oui : ${c.pq}.`) : F(v, v.startsWith('Recyclage méca') ? 'Il faut un thermoplastique trié et propre.' : v.startsWith('Recyclage chim') ? 'Il faut un polymère qui se dépolymérise bien.' : 'Possible, mais la matière est perdue : on la garde pour ce qui ne se recycle pas.'))) },
        ],
        retenir: ['Fin de vie d’un polymère : recyclage mécanique (thermoplastique trié et propre), recyclage chimique (retour au monomère), valorisation énergétique (la matière est perdue).'],
      };
    },
  },
];
