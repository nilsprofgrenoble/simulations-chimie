// Exercices ANA (prévoir sans calculer) et VAL (ça paraît plausible ?) de rémédiation 2GT « Constitution et transformations de la matière » (lot 2).
// Ils comblent les capacités exigibles du programme de seconde GT qui n'avaient pas d'exercice : entités (atome, molécule, anion, cation), composés ioniques et électroneutralité,
// électrons de valence et position dans le tableau périodique, ions stables, schéma de Lewis et énergie de liaison, composition de l'air et d'un mélange, soluté et solvant, verrerie,
// échelle de teintes et étalonnage, ajustement et écriture d'équations de réaction, changements d'état (noms, modèle microscopique, transfert d'énergie), nature d'une transformation
// (physique, chimique, nucléaire) et énergie du Soleil et des centrales. Préfixe d'identifiants : mat2gt-. Branchés dans AtelierAnalyserBanque.js (PREVOIR) et AtelierValiderBanque.js (PLAUSIBLES).
// Règles : une seule bonne réponse par QCM, la bonne réponse n'est jamais strictement la plus longue, chaque option est expliquée, aucune loi hors programme de seconde.
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

const MIC = 'Matière à l’échelle microscopique';
const SOL = 'Solutions et concentration';
const PUR = 'Corps purs et mélanges (2GT)';
const EQ = 'Équation de réaction (2GT)';
const ETAT = 'Changement d’état (2GT)';
const NUC = 'Transformation nucléaire (2GT)';

// ───────────────────────────── ANA : prévoir sans calculer ─────────────────────────────
export const MAT2GT_ANA = [
  // ── Constitution de la matière à l'échelle microscopique : entités chimiques
  { id: 'mat2gt-ana-entite-cation', domaine: MIC, titre: 'Cation ou anion ?',
    enonce: 'Un atome de calcium (Z = 20, donc 20 électrons) se change en ion calcium Ca²⁺.', q: 'Comment appelle-t-on cet ion, et combien a-t-il d’électrons ?', options: [
      V('un cation, avec 18 électrons', 'La charge est positive : c’est un cation. Elle vaut +2e, donc l’ion a perdu 2 électrons : 20 − 2 = 18 électrons.'),
      F('un anion, avec 22 électrons', 'Un anion porte une charge négative. Ici la charge est positive : l’ion a perdu des électrons, il n’en a pas gagné.'),
      F('un cation, avec 22 électrons', 'Le mot cation est le bon, mais une charge positive vient d’une perte d’électrons : 18 électrons, et non 22.'),
      F('un anion, avec 18 électrons', 'Avec 18 électrons, l’ion a perdu 2 électrons : il est positif, donc c’est un cation et non un anion.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une charge +2e vient d’une perte de 2 électrons : cation, 20 − 2 = 18 électrons', 'Le signe + indique une charge positive, donc des électrons en moins : 18 électrons pour 20 protons.'),
      F('un ion chargé positivement a plus d’électrons que l’atome neutre dont il provient', 'Un excès d’électrons donne une charge négative : une charge positive vient d’un défaut d’électrons.'),
      F('le nombre d’électrons de l’ion est égal à sa charge, 2, quel que soit l’atome', 'La charge est la différence entre protons et électrons : elle ne donne pas directement le nombre d’électrons.'),
    ] } },

  // ── Composés ioniques, électroneutralité
  { id: 'mat2gt-ana-nom-ion', domaine: MIC, titre: 'Le nom de l’ion F⁻',
    enonce: 'On ajoute un électron à un atome de fluor : il devient l’ion F⁻.', q: 'Comment s’appelle cet ion ?', options: [
      V('l’ion fluorure', 'Les ions négatifs d’un élément prennent la terminaison « -ure » : fluorure pour F⁻, chlorure pour Cl⁻.'),
      F('l’ion fluor', 'Fluor est le nom de l’atome. L’ion négatif s’appelle l’ion fluorure.'),
      F('l’ion fluorique', 'Le mot fluorique n’est pas le nom de cet ion. Pour un anion, on utilise la terminaison « -ure » : fluorure.'),
      F('l’ion fluoré', 'Fluoré qualifie un produit qui contient du fluor : ce n’est pas le nom de l’ion F⁻.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un anion prend la terminaison « -ure » : fluor devient fluorure', 'Même règle que chlorure pour Cl⁻ : le nom de l’anion se termine par -ure.'),
      F('l’ion garde le nom de l’atome : l’ion fluor', 'Atome et ion ne sont pas la même entité : le nom change, avec la terminaison -ure pour un anion.'),
      F('on ajoute la terminaison « -ique » pour un ion négatif', 'La terminaison -ique ne sert pas à nommer les ions : un anion simple se termine par -ure.'),
    ] } },
  { id: 'mat2gt-ana-formule-cacl2', domaine: MIC, titre: 'La formule du chlorure de calcium',
    enonce: 'Le chlorure de calcium est un solide ionique formé d’ions calcium Ca²⁺ et d’ions chlorure Cl⁻. Un solide ionique est électriquement neutre.', q: 'Quelle est sa formule ?', options: [
      V('CaCl₂ : 1 ion Ca²⁺ pour 2 ions Cl⁻', 'Un ion Ca²⁺ porte +2 : il faut 2 ions Cl⁻ (2 × (−1) = −2) pour que la charge totale soit nulle.'),
      F('CaCl : 1 ion Ca²⁺ pour 1 ion Cl⁻', 'La charge totale serait +2 − 1 = +1 : le solide ne serait pas neutre.'),
      F('Ca₂Cl : 2 ions Ca²⁺ pour 1 ion Cl⁻', 'La charge totale serait +4 − 1 = +3 : il y a bien trop de charges positives.'),
      F('Ca²Cl⁻ : on recopie les charges dans la formule', 'Une formule de solide ionique ne porte pas de charges : elle donne seulement les nombres d’ions, ici 1 et 2.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le solide est neutre : une charge +2 est compensée par deux charges −1', 'La somme des charges est nulle : 1 × (+2) + 2 × (−1) = 0, donc 1 Ca²⁺ pour 2 Cl⁻.'),
      F('un ion de chaque sorte suffit, quelles que soient les charges', 'Avec 1 Ca²⁺ et 1 Cl⁻, la charge totale serait +1 : le solide ne serait pas neutre.'),
      F('la formule doit contenir les charges des ions', 'La formule d’un solide ionique ne porte pas de charges : elle indique seulement le nombre de chaque ion.'),
    ] } },

  // ── Électrons de valence, position dans le tableau périodique
  { id: 'mat2gt-ana-valence-config', domaine: MIC, titre: 'Les électrons de valence du chlore',
    enonce: 'Le chlore (Z = 17) a pour configuration électronique à l’état fondamental : 1s² 2s² 2p⁶ 3s² 3p⁵.', q: 'Combien d’électrons de valence possède-t-il ?', options: [
      V('7 : ceux de la couche 3 (3s² et 3p⁵)', 'Les électrons de valence sont ceux de la dernière couche, ici la couche 3 : 2 + 5 = 7. Les couches 1 et 2 sont pleines et intérieures.'),
      F('17 : tous ses électrons', '17 est le nombre total d’électrons (Z = 17). Seuls ceux de la dernière couche sont de valence.'),
      F('5 : seulement ceux de la sous-couche 3p', 'La sous-couche 3s² appartient aussi à la couche 3 : les électrons de valence sont 3s² et 3p⁵, soit 7.'),
      F('8 : le nombre d’électrons d’une couche externe pleine', '8 est le nombre d’électrons de valence de l’ion Cl⁻ (après gain d’un électron), pas celui de l’atome de chlore.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les électrons de valence sont ceux de la dernière couche : 3s² et 3p⁵', 'La couche 3 est la dernière occupée : 2 + 5 = 7 électrons de valence.'),
      F('tous les électrons de l’atome sont de valence', 'Seuls ceux de la dernière couche le sont : les couches 1 et 2 sont intérieures.'),
      F('seule la sous-couche p compte, car elle est la dernière écrite', 'La sous-couche 3s fait partie de la même couche 3 : ses électrons sont de valence aussi.'),
    ] } },
  { id: 'mat2gt-ana-position', domaine: MIC, titre: 'Où est le magnésium dans le tableau ?',
    enonce: 'Le magnésium (Z = 12) a pour configuration électronique : 1s² 2s² 2p⁶ 3s². On rappelle : la ligne (période) est donnée par la dernière couche occupée, la colonne par les électrons de valence.', q: 'Quelle est la position du magnésium ?', options: [
      V('3e ligne, 2e colonne', 'La dernière couche occupée est la couche 3 : 3e ligne. Il y a 2 électrons de valence (3s²) : 2e colonne.'),
      F('2e ligne, 3e colonne', 'Les deux nombres sont inversés : la ligne vient de la couche (3) et la colonne des électrons de valence (2).'),
      F('3e ligne, 12e colonne', '12 est le nombre total d’électrons (Z = 12). La colonne est donnée par les électrons de valence, ici 2.'),
      F('1re ligne, 2e colonne', 'La ligne ne se lit pas sur la première sous-couche 1s² mais sur la dernière couche occupée, ici la couche 3.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la ligne vient de la dernière couche occupée, la colonne des électrons de valence', 'Couche 3 : 3e ligne ; 2 électrons de valence : 2e colonne.'),
      F('la ligne se lit sur la colonne des électrons de valence, et inversement', 'Les deux informations sont inversées : la ligne est le numéro de la couche, la colonne le nombre d’électrons de valence.'),
      F('la colonne est le nombre total d’électrons, Z', 'Z donne la place par ordre croissant, pas la colonne : la colonne vient des électrons de valence.'),
    ] } },

  // ── Stabilité : ions monoatomiques
  { id: 'mat2gt-ana-charge-tableau', domaine: MIC, titre: 'L’ion du magnésium, lu dans le tableau',
    enonce: 'Le magnésium est dans la 2e colonne du tableau périodique : il a 2 électrons de valence. Il forme un ion monoatomique stable, de configuration d’un gaz noble (8 électrons de valence après le changement).', q: 'Quel est cet ion ?', options: [
      V('Mg²⁺ : il perd ses 2 électrons de valence', 'Perdre 2 électrons laisse une couche pleine à 8 électrons (celle du néon). La charge est +2e : l’ion s’écrit Mg²⁺.'),
      F('Mg²⁻ : il gagne 2 électrons', 'Avec 2 électrons de plus, il aurait 4 électrons de valence : loin de la couche pleine. Un métal à 2 électrons de valence en perd 2.'),
      F('Mg⁶⁻ : il gagne 6 électrons pour avoir 8 électrons de valence', 'On gagne ou perd le moins d’électrons possible : perdre 2 électrons est bien plus simple que d’en gagner 6.'),
      F('Mg⁺ : il ne perd qu’un seul électron', 'Avec un seul électron perdu, il resterait 1 électron de valence : la couche n’est pas pleine, l’ion n’est pas stable.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('perdre 2 électrons est plus simple que d’en gagner 6 pour avoir 8 électrons de valence', 'Le magnésium retrouve la couche pleine du néon en perdant ses 2 électrons de valence : Mg²⁺.'),
      F('un métal gagne des électrons pour compléter sa couche de valence : il devient un anion stable', 'Un métal à peu d’électrons de valence en perd : gagner 6 électrons serait beaucoup plus difficile.'),
      F('un ion stable porte toujours une charge de ±1, quel que soit l’atome concerné', 'La charge dépend du nombre d’électrons à perdre ou gagner : +2 pour le magnésium.'),
    ] } },

  // ── Schéma de Lewis et énergie de liaison
  { id: 'mat2gt-ana-lewis-eau', domaine: MIC, titre: 'Le schéma de Lewis de l’eau',
    enonce: 'La molécule d’eau H₂O est formée d’un atome d’oxygène (6 électrons de valence) lié à deux atomes d’hydrogène (1 électron de valence chacun). Au total, il y a 8 électrons de valence. Chaque H doit avoir 2 électrons autour de lui et O doit en avoir 8.', q: 'Le schéma de Lewis de l’eau compte quels nombres de doublets liants et de doublets non liants ?', options: [
      V('2 doublets liants et 2 doublets non liants', 'Chaque H est lié à O par un doublet liant : 2 doublets liants. Il reste 2 doublets, non liants, sur l’oxygène : O a alors 2 × 2 + 2 × 2 = 8 électrons.'),
      F('2 doublets liants et 4 doublets non liants', 'Il n’y a que 4 doublets en tout (8 électrons de valence, 2 par doublet). Avec 2 + 4 = 6 doublets, on aurait 12 électrons.'),
      F('4 doublets liants et 0 doublet non liant', 'Il faudrait 4 liaisons : chaque H n’en peut faire qu’une seule (il n’a qu’un électron de valence).'),
      F('1 doublet liant et 3 doublets non liants', 'Les deux atomes H doivent chacun être liés à O : il faut 2 doublets liants, pas 1.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('8 électrons de valence font 4 doublets : 2 liants (un par H) et 2 non liants sur O', 'Chaque H est lié à O par un doublet ; il reste 2 doublets sur l’oxygène, qui a alors 8 électrons autour de lui.'),
      F('on peut placer autant de doublets qu’on veut autour de O, sans limite d’électrons', 'Le nombre de doublets est fixé par les 8 électrons de valence : 4 doublets au total.'),
      F('chaque hydrogène peut faire plusieurs liaisons, comme l’oxygène ou l’azote', 'Un hydrogène n’a qu’un électron de valence : une seule liaison, pour avoir 2 électrons autour de lui.'),
    ] } },
  { id: 'mat2gt-ana-lewis-ammoniac', domaine: MIC, titre: 'Le schéma de Lewis de l’ammoniac',
    enonce: 'La molécule d’ammoniac NH₃ est formée d’un atome d’azote (5 électrons de valence) lié à trois atomes d’hydrogène (1 électron de valence chacun). Au total, il y a 8 électrons de valence. Chaque H doit avoir 2 électrons autour de lui et N doit en avoir 8.', q: 'Quel est le nombre de doublets non liants que porte l’atome d’azote ?', options: [
      V('1 doublet non liant', 'Les 3 liaisons N–H utilisent 3 doublets. Sur les 4 doublets, il en reste 1, non liant, sur l’azote : N a alors 3 × 2 + 2 = 8 électrons.'),
      F('0 doublet non liant : N est lié à 3 H', 'Avec 3 liaisons seulement, N n’aurait que 6 électrons autour de lui. Il lui manque le doublet non liant pour atteindre 8.'),
      F('2 doublets non liants', 'Avec 3 doublets liants, il resterait 4 − 3 = 1 seul doublet : on ne peut pas en placer 2.'),
      F('3 doublets non liants : un par hydrogène', 'Les doublets non liants ne sont pas associés aux hydrogènes : les doublets liants, eux, relient N à chaque H.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('8 électrons font 4 doublets : 3 liants (un par H), donc 1 non liant sur N', 'Après les 3 liaisons N–H, il reste 4 − 3 = 1 doublet, placé sur l’azote.'),
      F('trois liaisons suffisent : l’azote n’a pas de doublet non liant', 'Avec 3 liaisons seulement, N n’a que 6 électrons autour de lui : il lui en faut 8.'),
      F('les doublets non liants se placent sur les hydrogènes', 'Les hydrogènes sont complets avec leur liaison (2 électrons) : le doublet non liant est sur l’azote.'),
    ] } },
  { id: 'mat2gt-ana-energie-liaison', domaine: MIC, titre: 'Casser la liaison de H₂',
    enonce: 'Pour casser la liaison entre les deux atomes d’hydrogène d’une molécule H₂, il faut fournir de l’énergie : c’est l’énergie de liaison.', q: 'Entre H₂ et deux atomes H séparés, lequel a l’énergie la plus faible ?', options: [
      V('H₂ est plus stable que deux atomes H séparés', 'Il faut de l’énergie pour séparer les atomes : la molécule a moins d’énergie qu’eux, elle est plus stable.'),
      F('deux atomes H séparés sont plus stables que H₂', 'C’est l’inverse : si l’on doit fournir de l’énergie pour les séparer, la molécule est la plus stable.'),
      F('H₂ et deux atomes H séparés sont aussi stables', 'Si leur stabilité était la même, casser la liaison ne demanderait pas d’énergie.'),
      F('la stabilité ne dépend pas de l’énergie à fournir', 'L’énergie nécessaire pour casser une liaison mesure justement sa solidité : plus elle est grande, plus la liaison est stable.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il faut fournir de l’énergie pour séparer les atomes : H₂ est plus stable', 'Ce qu’on doit apporter pour casser la liaison est libéré quand elle se forme : H₂ a moins d’énergie que les deux atomes séparés.'),
      F('séparer les atomes libère de l’énergie, donc ils sont plus stables', 'C’est l’inverse : casser une liaison demande de l’énergie.'),
      F('l’énergie de liaison ne dit rien sur la stabilité de la molécule', 'Plus l’énergie de liaison est grande, plus la molécule est difficile à casser, donc stable.'),
    ] } },

  // ── Composition d'un mélange, composition de l'air
  { id: 'mat2gt-ana-comp-massique', domaine: PUR, titre: 'Le pourcentage de sel dans un mélange',
    enonce: 'Un mélange contient 30 g de sel fin et 70 g de sable : sa masse est 100 g, dont 30 % de sel. On ajoute 50 g de sable dans le mélange, sans toucher au sel.', q: 'Que prévoit-on pour le pourcentage en masse de sel dans le mélange ?', options: [
      V('il diminue : la masse du mélange augmente, pas celle du sel', 'Le sel garde sa masse (30 g), mais le mélange passe à 150 g : le pourcentage devient frac(30|150) = 20 %, plus petit que 30 %.'),
      F('il ne change pas : on n’a pas touché au sel', 'La masse de sel est la même, mais le pourcentage la compare à la masse du mélange entier, qui a changé : il passe de 30 % à 20 %.'),
      F('il augmente : il y a plus de matière dans le mélange', 'Il y a plus de sable, pas plus de sel : la part de sel dans le mélange diminue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le pourcentage compare la masse de sel à la masse totale du mélange, qui a augmenté', 'Pourcentage en masse = frac(masse de sel|masse du mélange) : le numérateur reste 30 g, le dénominateur passe de 100 g à 150 g.'),
      F('le pourcentage de sel ne dépend que de la masse de sel', 'Le pourcentage compare la masse de sel à la masse de tout le mélange : si le mélange change, le pourcentage change.'),
      F('plus un mélange est lourd, plus chacun de ses constituants pèse sur le pourcentage', 'Ajouter un constituant augmente la masse totale, donc diminue la part des autres : le pourcentage de sel baisse.'),
    ] } },

  // ── Solutions : soluté, solvant, concentration en masse, masse volumique
  { id: 'mat2gt-ana-rho-ou-t', domaine: SOL, titre: 'Masse volumique ou concentration en masse ?',
    enonce: 'Une solution de sel contient 20 g de sel dans 1,0 L de solution ; sa masse volumique est 1,01 g·mL⁻¹ (soit 1 010 g·L⁻¹). On y dissout 20 g de sel de plus, sans que le volume change vraiment.', q: 'Que deviennent la concentration en masse du sel et la masse volumique de la solution ?', options: [
      V('la concentration en masse double ; la masse volumique augmente à peine', 'La concentration passe de 20 à 40 g·L⁻¹. La masse volumique passe de 1 010 g·L⁻¹ à environ 1 030 g·L⁻¹ seulement : la solution est surtout faite d’eau.'),
      F('la concentration en masse et la masse volumique doublent toutes les deux', 'La masse volumique compte la masse de toute la solution, eau comprise (1 010 g pour 1 L) : 20 g de sel de plus l’augmentent de 2 % environ, pas de 100 %.'),
      F('la masse volumique double ; la concentration en masse augmente à peine', 'C’est l’inverse : la concentration ne compte que le sel (20 g puis 40 g), alors que la masse volumique compte toute la solution.'),
      F('aucune des deux ne change, puisque le volume est le même', 'Le volume est le même, mais il y a plus de sel : la masse de sel par litre et la masse de la solution par litre augmentent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la concentration ne compte que le sel dissous ; la masse volumique compte toute la solution', 'Concentration en masse : 20 g puis 40 g de sel par litre. Masse volumique : environ 1 010 g puis 1 030 g de solution par litre, eau comprise.'),
      F('les deux grandeurs mesurent la même chose, avec des unités différentes', 'Ce sont deux grandeurs différentes : l’une compte la masse de soluté seul, l’autre la masse de la solution entière.'),
      F('la masse volumique compte la masse de sel, la concentration compte la masse de la solution', 'C’est l’inverse : la concentration en masse compte le sel seul, la masse volumique la solution entière.'),
    ] } },
  { id: 'mat2gt-ana-fiole', domaine: SOL, titre: 'Quelle verrerie pour une solution précise ?',
    enonce: 'Léa et Tom préparent chacun 100 mL de solution avec 5,0 g de sel. Léa ajuste le volume dans une fiole jaugée de 100,0 mL, jusqu’au trait de jauge. Tom l’ajuste dans un bécher, jusqu’à la graduation « 100 mL ».', q: 'Quelle solution a la concentration en masse connue avec le moins d’incertitude ?', options: [
      V('celle de Léa : le trait de jauge fixe le volume avec précision', 'La fiole jaugée garantit un volume précis (100,0 mL) quand on complète jusqu’au trait : la concentration est connue avec précision.'),
      F('celle de Tom : un bécher est plus large, le niveau se voit mieux', 'Dans un récipient large, le niveau varie très peu quand on ajoute du liquide : il est plus difficile à lire, et les graduations d’un bécher sont approximatives.'),
      F('les deux, puisque la masse de sel et le volume visé sont les mêmes', 'Le volume visé est le même, mais le volume réellement obtenu dans un bécher peut s’écarter de 100 mL de plusieurs mL : la concentration est moins précise.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le trait d’une fiole jaugée donne le volume précisément ; un bécher est approximatif', 'Une fiole jaugée est faite pour un volume unique, repéré par un trait fin : on ajuste le volume à moins de 1 mL près.'),
      F('la précision ne dépend que de la masse de sel pesée, pas de la verrerie utilisée', 'La concentration est la masse de sel divisée par le volume : si le volume est approximatif, la concentration l’est aussi.'),
      F('plus un récipient est large, plus le volume qu’il contient est mesuré précisément', 'C’est l’inverse : le niveau d’un récipient étroit varie plus quand on ajoute du liquide, donc il se lit mieux.'),
    ] } },

  // ── Dosage par étalonnage : échelle de teintes et gamme
  { id: 'mat2gt-ana-teintes-encadrer', domaine: SOL, titre: 'Lire une échelle de teintes',
    enonce: 'Une échelle de teintes de sulfate de cuivre comporte quatre tubes de concentrations en masse 2 g·L⁻¹, 4 g·L⁻¹, 6 g·L⁻¹ et 8 g·L⁻¹. La solution à doser est plus foncée que le tube à 4 g·L⁻¹ et moins foncée que le tube à 6 g·L⁻¹.', q: 'Dans quel intervalle se trouve sa concentration en masse ?', options: [
      V('entre 4 g·L⁻¹ et 6 g·L⁻¹', 'La teinte est entre celles des deux tubes : on encadre la concentration, sans pouvoir donner de valeur plus précise.'),
      F('elle vaut exactement 5 g·L⁻¹', 'On ne peut pas affirmer 5 g·L⁻¹ : la teinte est seulement intermédiaire. L’échelle donne un encadrement.'),
      F('entre 6 g·L⁻¹ et 8 g·L⁻¹', 'Une teinte entre celle du tube à 4 et celle du tube à 6 correspond à une concentration entre 4 et 6 g·L⁻¹.'),
      F('elle vaut 10 g·L⁻¹ : 4 + 6', 'On n’additionne pas les concentrations des tubes : la concentration est comprise entre elles.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une teinte intermédiaire correspond à une concentration intermédiaire', 'Plus la concentration est grande, plus la teinte est foncée : entre deux teintes, il y a une concentration entre les deux.'),
      F('la teinte est exactement au milieu, donc la concentration est la moyenne des deux tubes', 'On ne sait pas si la teinte est exactement au milieu : à l’œil, on peut seulement encadrer la concentration.'),
      F('la concentration de la solution est la somme de celles des deux tubes voisins', 'On n’additionne pas des concentrations de tubes séparés : chaque tube est une solution à part.'),
    ] } },
  { id: 'mat2gt-ana-etalonnage-rho', domaine: SOL, titre: 'Étalonner avec la masse volumique',
    enonce: 'On mesure la masse volumique de solutions de sirop de concentration connue : 1,02 g·mL⁻¹ pour 50 g·L⁻¹ et 1,04 g·mL⁻¹ pour 100 g·L⁻¹ (valeurs arrondies). On admet que la masse volumique augmente régulièrement avec la concentration. Une solution inconnue a pour masse volumique 1,03 g·mL⁻¹.', q: 'Quelle est sa concentration en masse, environ ?', options: [
      V('environ 75 g·L⁻¹ : au milieu des deux étalons', '1,03 est au milieu de 1,02 et 1,04 : la concentration est au milieu de 50 et 100 g·L⁻¹, soit 75 g·L⁻¹.'),
      F('environ 150 g·L⁻¹ : on additionne 50 et 100', 'On n’additionne pas les concentrations des étalons : la solution est entre les deux, donc entre 50 et 100 g·L⁻¹.'),
      F('environ 1,03 g·L⁻¹ : on recopie la masse volumique', 'La masse volumique et la concentration en masse sont deux grandeurs différentes : on lit la concentration grâce aux étalons.'),
      F('environ 30 g·L⁻¹ : on retient seulement l’écart 0,03 avec l’eau', 'L’écart de masse volumique avec l’eau (1,03 − 1,00 = 0,03 g·mL⁻¹) n’est pas la concentration : les étalons montrent que 50 g·L⁻¹ ne donnent que 0,02 g·mL⁻¹ d’écart.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('1,03 est au milieu de 1,02 et 1,04 : la concentration est au milieu de 50 et 100 g·L⁻¹', 'On admet que la masse volumique varie régulièrement : à mi-chemin sur la masse volumique, on est à mi-chemin sur la concentration.'),
      F('les concentrations des deux étalons s’additionnent pour donner celle de la solution inconnue', 'Les étalons sont des solutions séparées : on ne les mélange pas, on s’en sert comme repères.'),
      F('la masse volumique de la solution est égale à sa concentration en masse', 'Ce sont deux grandeurs différentes, avec des valeurs différentes : on passe de l’une à l’autre grâce à la courbe d’étalonnage.'),
    ] } },

  // ── Transformation chimique : équations
  { id: 'mat2gt-ana-ajuster-mg', domaine: EQ, titre: 'Ajuster la combustion du magnésium',
    enonce: 'Le magnésium brûle dans le dioxygène et forme de l’oxyde de magnésium : Mg + O₂ → MgO. L’équation n’est pas ajustée.', q: 'Quelle équation est correctement ajustée ?', options: [
      V('2 Mg + O₂ → 2 MgO', '2 atomes Mg et 2 atomes O de chaque côté : les atomes sont conservés, sans changer aucune formule.'),
      F('Mg + O₂ → MgO₂', 'Les atomes sont bien comptés, mais on a changé la formule du produit : MgO₂ n’est pas l’oxyde de magnésium MgO.'),
      F('2 Mg + 2 O₂ → 2 MgO', 'À gauche, 4 atomes O ; à droite, 2 : l’oxygène n’est pas conservé.'),
      F('Mg + O₂ → 2 MgO', 'À gauche 1 atome Mg, à droite 2 : le magnésium n’est pas conservé.'),
    ] },
  { id: 'mat2gt-ana-ajuster-al', domaine: EQ, titre: 'Ajuster la combustion de l’aluminium',
    enonce: 'L’aluminium brûle dans le dioxygène et forme de l’oxyde d’aluminium : Al + O₂ → Al₂O₃. L’équation n’est pas ajustée.', q: 'Quelle équation est correctement ajustée ?', options: [
      V('4 Al + 3 O₂ → 2 Al₂O₃', 'À gauche 4 Al et 6 O ; à droite 2 × 2 = 4 Al et 2 × 3 = 6 O : tous les atomes sont conservés.'),
      F('2 Al + 3 O₂ → Al₂O₃', 'À gauche 6 atomes O, à droite 3 : l’oxygène n’est pas conservé.'),
      F('2 Al + O₂ → Al₂O₃', 'Les atomes Al sont conservés (2 de chaque côté), mais il y a 2 atomes O à gauche pour 3 à droite.'),
      F('4 Al + 2 O₂ → 2 Al₂O₃', 'À gauche 4 atomes O, à droite 6 : l’oxygène n’est pas conservé.'),
    ] },
  { id: 'mat2gt-ana-eq-carbone', domaine: EQ, titre: 'La combustion complète du carbone',
    enonce: 'Du charbon (carbone solide C) brûle complètement dans le dioxygène O₂ et forme du dioxyde de carbone CO₂.', q: 'Quelle équation modélise cette transformation ?', options: [
      V('C(s) + O₂(g) → CO₂(g)', 'Un atome C et deux atomes O de chaque côté : l’équation est ajustée et correspond bien au dioxyde de carbone.'),
      F('C(s) + O₂(g) → CO(g)', 'CO est le monoxyde de carbone, formé en combustion incomplète. L’énoncé parle du dioxyde, CO₂.'),
      F('C(s) + 2 O₂(g) → CO₂(g)', 'À gauche 4 atomes O, à droite 2 : l’oxygène n’est pas conservé.'),
      F('2 C(s) + O₂(g) → CO₂(g)', 'À gauche 2 atomes C, à droite 1 : le carbone n’est pas conservé.'),
    ] },
  { id: 'mat2gt-ana-eq-calcaire', domaine: EQ, titre: 'Un acide sur du calcaire',
    enonce: 'Un acide (ions H⁺) attaque du calcaire (carbonate de calcium CaCO₃). On observe des bulles de dioxyde de carbone. À la fin, il y a des ions calcium Ca²⁺ et de l’eau liquide dans le bécher.', q: 'Quelle équation modélise cette transformation ?', options: [
      V('CaCO₃(s) + 2 H⁺(aq) → Ca²⁺(aq) + CO₂(g) + H₂O(l)', 'Atomes : 1 Ca, 1 C, 3 O, 2 H de chaque côté. Charges : +2 à gauche, +2 à droite. L’équation est ajustée.'),
      F('CaCO₃(s) + H⁺(aq) → Ca²⁺(aq) + CO₂(g) + H₂O(l)', 'Il y a 1 atome H à gauche pour 2 à droite, et la charge est +1 à gauche pour +2 à droite : non ajustée.'),
      F('CaCO₃(s) + 2 H⁺(aq) → Ca(s) + CO₂(g) + H₂O(l)', 'La charge est +2 à gauche et 0 à droite. Les ions calcium Ca²⁺ restent en solution, il ne se forme pas de calcium solide.'),
      F('CaCO₃(s) + 2 H⁺(aq) → Ca²⁺(aq) + CO₂(g) + 2 H₂O(l)', 'À droite, 4 atomes H et 4 atomes O ; à gauche 2 H et 3 O : il y a trop de H₂O, l’équation n’est pas ajustée.'),
    ] },
  { id: 'mat2gt-ana-modeliser-pop', domaine: EQ, titre: 'Quels sont les réactifs et les produits ?',
    enonce: 'Un morceau de zinc plongé dans de l’acide chlorhydrique disparaît peu à peu et des bulles se forment. Le gaz recueilli fait « pop » à l’approche d’une flamme. On trouve aussi des ions zinc Zn²⁺ dans la solution.', q: 'Quels sont les réactifs et les produits de cette transformation ?', options: [
      V('réactifs : Zn et H⁺ ; produits : Zn²⁺ et H₂', 'Ce qui disparaît (le zinc et les ions H⁺ de l’acide) est consommé : ce sont les réactifs. Ce qui apparaît (Zn²⁺ et le dihydrogène du « pop ») sont les produits.'),
      F('réactifs : Zn²⁺ et H₂ ; produits : Zn et H⁺', 'C’est inversé : le zinc disparaît, donc c’est un réactif ; les ions Zn²⁺ apparaissent, donc ce sont des produits.'),
      F('réactifs : Zn et H₂ ; produits : Zn²⁺ et H⁺', 'Le dihydrogène n’est pas un réactif : il se forme (c’est le gaz qui fait « pop »), ce n’est pas lui qu’on introduit.'),
      F('réactifs : Zn, H⁺ et Zn²⁺ ; produit : H₂', 'Les ions Zn²⁺ ne sont pas dans la solution au début : ils apparaissent au cours de la transformation, ce sont des produits.'),
    ] },

  // ── Transformation physique : noms, modèle microscopique, transfert d'énergie
  { id: 'mat2gt-ana-liquefaction', domaine: ETAT, titre: 'La buée sur la vitre',
    enonce: 'De la vapeur d’eau passe à l’état liquide sur la vitre froide d’une salle de bain : c’est la buée.', q: 'Quel est le nom de ce changement d’état et son équation ?', options: [
      V('liquéfaction : H₂O(g) → H₂O(l)', 'Le passage de l’état gazeux à l’état liquide s’appelle la liquéfaction. On écrit l’état de départ (g) à gauche et celui d’arrivée (l) à droite.'),
      F('vaporisation : H₂O(g) → H₂O(l)', 'L’équation est la bonne, mais le nom ne l’est pas : la vaporisation est le passage du liquide au gaz.'),
      F('solidification : H₂O(l) → H₂O(s)', 'La solidification est le passage du liquide au solide : ici on part d’un gaz et on arrive à un liquide.'),
      F('liquéfaction : H₂O(l) → H₂O(g)', 'Le nom est le bon, mais l’équation est écrite à l’envers : l’état de départ est le gaz (g).'),
    ] },
  { id: 'mat2gt-ana-vie-courante', schema: { type: 'lingeFil' }, domaine: ETAT, titre: 'Le linge qui sèche',
    enonce: 'Du linge mouillé sèche sur un fil : l’eau liquide passe à l’état gazeux, sans que l’eau bouille.', q: 'Quel changement d’état a lieu ?', options: [
      V('la vaporisation : de liquide à gaz', 'Le passage de l’état liquide à l’état gazeux s’appelle la vaporisation : elle peut avoir lieu sans ébullition.'),
      F('la sublimation : de solide à gaz', 'Il n’y a pas de solide au départ : l’eau du linge est liquide. La sublimation est le passage direct du solide au gaz.'),
      F('la liquéfaction : de gaz à liquide', 'C’est le sens inverse : ici le liquide devient un gaz.'),
      F('la fusion : de solide à liquide', 'La fusion part d’un solide. Le linge n’est pas gelé : l’eau est déjà liquide.'),
    ] },
  { id: 'mat2gt-ana-micro-gaz', domaine: ETAT, titre: 'Les molécules d’eau qui se vaporisent',
    enonce: 'À l’échelle microscopique, on représente l’eau par des molécules H₂O. On fait bouillir de l’eau liquide : elle se vaporise.', q: 'Que deviennent les molécules d’eau ?', options: [
      V('elles ne changent pas, mais s’éloignent les unes des autres', 'Une vaporisation ne change pas les molécules : elles restent H₂O. Elles s’éloignent et se déplacent librement dans le gaz.'),
      F('elles grossissent et changent de forme pour occuper plus de place', 'Les molécules gardent la même taille et la même forme : c’est la distance entre elles qui augmente.'),
      F('elles se séparent en atomes d’hydrogène et d’oxygène dans le gaz', 'Ce serait une transformation chimique. La vapeur d’eau est encore formée de molécules H₂O.'),
      F('elles disparaissent : il y a moins de matière après la vaporisation', 'La matière se conserve : les molécules sont toujours là, simplement plus éloignées.'),
    ] },
  { id: 'mat2gt-ana-micro-fusion', domaine: ETAT, titre: 'Les molécules d’eau qui fondent',
    enonce: 'Un morceau de glace fond. Dans la glace comme dans l’eau liquide, les molécules sont toutes des molécules H₂O.', q: 'Qu’est-ce qui change à l’échelle microscopique ?', options: [
      V('ordre dans la glace, désordre mobile dans l’eau liquide', 'Dans la glace, les molécules sont rangées en ordre ; dans le liquide, elles restent proches mais se déplacent et sont désordonnées.'),
      F('la nature de chaque molécule, qui n’est plus H₂O après la fonte', 'Une fusion est une transformation physique : les molécules ne changent pas, elles restent H₂O.'),
      F('le nombre de molécules, qui augmente quand la glace fond', 'Le nombre de molécules ne change pas : la masse se conserve pendant la fusion.'),
      F('la taille de chaque molécule, qui diminue quand elle fond', 'Les molécules gardent la même taille. Ce qui change, c’est leur arrangement.'),
    ] },
  { id: 'mat2gt-ana-fusion-dissolution', domaine: ETAT, titre: 'Eau de fonte ou thé sucré ?',
    enonce: 'Dans un premier verre, un glaçon d’eau pure fond entièrement. Dans un second verre, un morceau de sucre se dissout entièrement dans du thé.', q: 'Que peut-on dire des deux liquides obtenus ?', options: [
      V('eau de fonte : corps pur ; thé sucré : mélange', 'La fusion ne change que l’état d’un seul corps pur : l’eau reste pure. La dissolution mélange deux corps : le thé sucré contient de l’eau, du sucre et le thé.'),
      F('les deux liquides sont des corps purs', 'Le thé sucré contient plusieurs espèces chimiques (eau, sucre, espèces du thé) : c’est un mélange.'),
      F('les deux liquides sont des mélanges', 'L’eau de fonte provient d’un glaçon d’eau pure : elle ne contient qu’une seule espèce, c’est un corps pur.'),
      F('l’eau de fonte est un mélange, le thé sucré un corps pur', 'C’est l’inverse : la fusion garde un corps pur, la dissolution fabrique un mélange.'),
    ] },
  { id: 'mat2gt-ana-exo-buee', domaine: ETAT, titre: 'La buée : qui cède de l’énergie ?',
    enonce: 'La vapeur d’eau se liquéfie sur une vitre froide : c’est la formation de la buée.', q: 'Comment qualifier cette transformation, et dans quel sens va l’énergie ?', options: [
      V('exothermique : l’eau cède de l’énergie à la vitre', 'En se liquéfiant, l’eau cède de l’énergie à son milieu (la vitre) : la transformation est exothermique.'),
      F('endothermique : l’eau cède de l’énergie à la vitre', 'Si l’eau cède de l’énergie à son milieu, la transformation est exothermique : « endothermique » veut dire que le système reçoit de l’énergie.'),
      F('exothermique : l’eau reçoit de l’énergie de la vitre', 'Dans une transformation exothermique, c’est le système (l’eau) qui cède de l’énergie. Ici elle ne la reçoit pas.'),
      F('endothermique : l’eau reçoit de l’énergie de la vitre', 'C’est le contraire de ce qui se passe : la liquéfaction, inverse de la vaporisation, cède de l’énergie.'),
    ] },

  // ── Transformation nucléaire : nature d'une transformation, Soleil, centrales
  { id: 'mat2gt-ana-nature-physique', schema: { type: 'casserole' }, domaine: NUC, titre: 'Une casserole d’eau qui bout',
    enonce: 'On chauffe une casserole d’eau jusqu’à l’ébullition : on écrit H₂O(l) → H₂O(g). Un couvercle froid, placé au-dessus, fait condenser la vapeur en gouttelettes.', q: 'Que prévoit-on pour le liquide recueilli sur le couvercle ?', options: [
      V('de l’eau H₂O, la même espèce qu’au départ', 'Seul l’état de l’eau change : les molécules sont les mêmes avant et après. La vapeur se condense en eau liquide.'),
      F('du dihydrogène et du dioxygène, car la chaleur a cassé les molécules', 'L’écriture H₂O(l) → H₂O(g) montre H₂O des deux côtés : les molécules ne sont pas cassées, c’est un simple changement d’état.'),
      F('un autre liquide, car l’eau s’est transformée en une autre espèce', 'Dans une transformation chimique, des espèces disparaissent et d’autres apparaissent. Ici la vapeur est de l’eau : on retrouve de l’eau.'),
      F('de l’hélium, car la chaleur modifie les noyaux', 'Les noyaux ne sont pas concernés : la formule H₂O est la même des deux côtés de la flèche.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un changement d’état est une transformation physique : les molécules ne changent pas', 'L’eau liquide, la vapeur d’eau et l’eau recueillie sont faites des mêmes molécules H₂O.'),
      F('chauffer suffit toujours à casser les molécules en atomes séparés', 'À 100 °C, les molécules d’eau se séparent les unes des autres, mais elles ne sont pas cassées : H₂O reste H₂O.'),
      F('plus la température est élevée, plus les noyaux des atomes changent', 'Chauffer de l’eau ne modifie pas les noyaux : il faut une transformation nucléaire pour cela.'),
    ] } },
  { id: 'mat2gt-ana-fusion-ecriture', domaine: NUC, titre: 'Lire une écriture de fusion',
    enonce: 'Dans le cœur du Soleil, on modélise une réaction par l’écriture symbolique : ²₁H + ²₁H → ⁴₂He. Les noyaux ²₁H sont des noyaux d’hydrogène (Z = 1) et ⁴₂He est un noyau d’hélium (Z = 2).', q: 'Quel changement cette réaction apporte-t-elle aux noyaux ?', options: [
      V('deux petits noyaux s’assemblent en un noyau plus gros', 'Deux petits noyaux se réunissent en un noyau plus gros, d’un autre élément : c’est une fusion nucléaire, qui libère de l’énergie.'),
      F('un noyau d’hélium se casse en deux noyaux plus petits', 'La flèche va des deux petits noyaux vers le noyau plus gros : ils s’assemblent, ils ne se cassent pas.'),
      F('les noyaux d’hydrogène brûlent sans changer d’élément', 'Il n’y a pas de dioxygène dans l’écriture, et l’hydrogène (Z = 1) devient de l’hélium (Z = 2) : l’élément change.'),
      F('l’hydrogène change d’état physique, de gaz à liquide', 'Un changement d’état ne change pas l’élément. Ici l’hydrogène devient de l’hélium : ce sont les noyaux qui changent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le nombre de protons passe de 1 à 2 : c’est un autre élément, donc des noyaux ont changé', 'Quand le nombre de protons change, l’élément change : la transformation est nucléaire. Ici des noyaux s’assemblent, c’est une fusion.'),
      F('la flèche indique une transformation chimique, car il y a des réactifs et un produit', 'Réactifs et produits existent aussi dans une transformation nucléaire. Ce qui compte ici, c’est que les noyaux changent.'),
      F('un seul noyau apparaît à droite : il y a donc moins de matière qu’avant', 'Il y a moins de noyaux, mais chacun est plus gros : la matière n’a pas disparu, les noyaux se sont assemblés.'),
    ] } },
];

// ───────────────────────────── VAL : ça paraît plausible ? ─────────────────────────────
export const MAT2GT_VAL = [
  P({ id: 'mat2gt-val-sel-molecules', domaine: MIC, niveau: 1, titre: 'Les « molécules » de sel', plausible: false,
    enonce: 'Un élève écrit : « le sel de cuisine est formé de molécules NaCl, chacune avec 1 atome de sodium lié à 1 atome de chlore ».',
    reperes: [['Sel de cuisine', 'solide blanc, noté NaCl'], ['Molécule', 'groupe d’atomes liés, électriquement neutre']],
    estimation: { q: 'Un atome de sodium a 11 électrons, un atome de chlore 17. Dans le sel, Na a perdu 1 électron et Cl en a gagné 1. Combien d’électrons ont-ils dans le sel ?', aide: 'Perdre un électron en laisse 10 ; en gagner un en donne 18.', conclusion: 'Na et Cl portent donc des charges (+1 et −1) : ce sont des ions, pas des atomes neutres liés dans une molécule NaCl.', options: [
      V('10 pour le sodium et 18 pour le chlore', '11 − 1 = 10 électrons pour 11 protons : charge +1. 17 + 1 = 18 électrons pour 17 protons : charge −1.'),
      F('11 pour le sodium et 17 pour le chlore', 'Ce sont les nombres des atomes neutres, avant le transfert d’électron.'),
      F('12 pour le sodium et 16 pour le chlore', 'Le sodium perd un électron, il n’en gagne pas : il en a 10, et le chlore 18.'),
    ] },
    ver: 'Le sel est un solide ionique : il est formé d’ions Na⁺ et Cl⁻, en nombre égal. La formule NaCl donne seulement cette proportion 1 pour 1 ; ce ne sont pas des molécules.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('le sel est fait d’ions Na⁺ et Cl⁻, pas de molécules', 'Un solide ionique est un empilement d’ions de charges opposées : Na⁺ et Cl⁻. Il ne contient pas de molécules NaCl.'),
      F('il a oublié que le chlorure de sodium est un gaz à 20 °C', 'Le sel de cuisine est solide à 20 °C. L’état physique n’est pas en cause dans l’erreur de l’élève.'),
      F('il aurait dû écrire la formule Na₂Cl₂ pour une molécule', 'La formule d’un solide ionique donne la proportion des ions : NaCl, avec 1 Na⁺ pour 1 Cl⁻. Il n’y a pas de molécule Na₂Cl₂.'),
    ] }),
  P({ id: 'mat2gt-val-formule-mgcl', domaine: MIC, niveau: 2, titre: 'La formule du chlorure de magnésium', plausible: true,
    enonce: 'Le chlorure de magnésium est formé d’ions Mg²⁺ et Cl⁻. Un élève écrit sa formule MgCl₂ et explique : « il y a 1 ion Mg²⁺ pour 2 ions Cl⁻ ».',
    reperes: [['Ion magnésium', 'Mg²⁺ : charge +2'], ['Ion chlorure', 'Cl⁻ : charge −1']],
    estimation: { q: 'Un solide ionique est neutre. Combien d’ions Cl⁻ faut-il pour compenser la charge d’un ion Mg²⁺ ?', aide: 'Additionne les charges : elles doivent faire zéro.', conclusion: 'Il faut 2 ions Cl⁻ pour un ion Mg²⁺ : la formule MgCl₂ de l’élève est plausible.', options: [
      V('2 ions Cl⁻', '2 × (−1) = −2 compense la charge +2 de Mg²⁺ : la charge totale est nulle.'),
      F('1 ion Cl⁻', 'La charge totale serait +2 − 1 = +1 : le solide ne serait pas neutre.'),
      F('4 ions Cl⁻', 'La charge totale serait +2 − 4 = −2 : il y aurait trop de charges négatives.'),
    ] },
    ver: 'Un ion Mg²⁺ (charge +2) est compensé par deux ions Cl⁻ (2 × (−1) = −2) : la formule MgCl₂ est correcte.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : 1 × (+2) + 2 × (−1) = 0, le solide est neutre', 'La somme des charges est nulle : la formule MgCl₂ respecte l’électroneutralité.'),
      F('Cohérent : l’indice 2 vient de la charge 2+ de l’ion Mg²⁺', 'Le 2 de MgCl₂ compte les ions Cl⁻, il n’est pas la charge du magnésium : le verdict est juste, mais la raison non.'),
      F('Pas cohérent : un solide ionique ne contient qu’un ion de chaque sorte', 'Un solide ionique contient autant d’ions que nécessaire pour être neutre : ici 1 Mg²⁺ pour 2 Cl⁻.'),
    ] }),
  P({ id: 'mat2gt-val-valence', domaine: MIC, niveau: 1, titre: 'Les électrons de valence du carbone', plausible: false,
    enonce: 'Le carbone (Z = 6) a pour configuration 1s² 2s² 2p². Un élève annonce : « le carbone a 6 électrons de valence, car Z = 6 ».',
    reperes: [['Couche 1', 'intérieure, proche du noyau'], ['Couche 2', 'dernière couche occupée du carbone']],
    estimation: { q: 'Dans 1s² 2s² 2p², combien d’électrons sont sur la dernière couche occupée, la couche 2 ?', aide: 'Additionne les exposants de 2s et de 2p.', conclusion: 'La couche 2 compte 4 électrons : « 6 électrons de valence » n’est pas plausible.', options: [
      V('4 électrons : 2 en 2s et 2 en 2p', 'Les exposants donnent 2 + 2 = 4 électrons sur la couche 2.'),
      F('6 électrons : tous ceux de l’atome', '6 est le nombre total d’électrons : les 2 de la couche 1 ne sont pas sur la dernière couche.'),
      F('2 électrons : seulement ceux de 2p', 'La sous-couche 2s appartient aussi à la couche 2 : il y a 2 + 2 = 4 électrons.'),
    ] },
    ver: 'La dernière couche occupée est la couche 2 : 2s² 2p² donne 2 + 2 = 4 électrons de valence. Les 2 électrons de la couche 1 (1s²) ne sont pas de valence.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il compte tous les électrons, pas ceux de valence', 'Z = 6 donne le nombre total d’électrons. Les électrons de valence sont seulement ceux de la dernière couche : 4.'),
      F('il a oublié que 2p² contient 4 électrons', 'L’exposant 2 de 2p² indique 2 électrons : il n’y en a pas 4. L’erreur est ailleurs.'),
      F('il a confondu les électrons avec les protons du noyau', 'Le nombre de protons est lui aussi égal à Z = 6, mais l’élève parle bien d’électrons. L’erreur porte sur lesquels compter.'),
    ] }),
  P({ id: 'mat2gt-val-ion-faux', domaine: MIC, niveau: 2, titre: 'L’ion du fluor', plausible: false,
    enonce: 'Le fluor (Z = 9, 7 électrons de valence) forme un ion stable. Un élève écrit : « il gagne 2 électrons et devient l’ion F²⁻ ».',
    reperes: [['Néon, gaz noble', '8 électrons de valence, très stable']],
    estimation: { q: 'Pour avoir 8 électrons de valence comme le néon, combien d’électrons le fluor doit-il gagner ?', aide: 'Il en a 7 : combien en manque-t-il pour 8 ?', conclusion: 'Un seul électron suffit : l’ion est F⁻, la proposition F²⁻ n’est pas plausible.', options: [
      V('1 électron : 7 + 1 = 8', 'Avec un électron de plus, le fluor atteint 8 électrons de valence : l’ion F⁻.'),
      F('2 électrons : 7 + 2 = 9', 'Avec 9 électrons de valence, la couche serait dépassée : il n’y a place que pour 8.'),
      F('8 électrons : il en faut 8 de plus', '8 est le nombre d’électrons de valence à atteindre, pas le nombre à gagner : il en a déjà 7.'),
    ] },
    ver: 'Il manque 1 électron au fluor pour avoir 8 électrons de valence : il gagne 1 électron et devient F⁻. Avec 2 électrons gagnés, la couche de valence ne serait pas celle d’un gaz noble.',
    q2: 'Quelle erreur a faite l’élève ?',
    options: [
      V('il a gagné 2 électrons alors qu’un seul complète la couche de valence à 8', 'Le fluor a 7 électrons de valence : un seul de plus donne 8, et l’ion est F⁻.'),
      F('il a pensé que le fluor perd des électrons pour devenir stable', 'Il a écrit une charge négative, donc un gain d’électrons : l’erreur porte sur leur nombre, pas sur leur sens.'),
      F('il a oublié que le fluor est un gaz noble, donc stable tel quel', 'Le fluor n’est pas un gaz noble : avec 7 électrons de valence, il n’est pas stable tel quel.'),
    ] }),
  P({ id: 'mat2gt-val-lewis', domaine: MIC, niveau: 2, titre: 'Le schéma de Lewis de H₂', plausible: true,
    enonce: 'Un élève dessine le schéma de Lewis de la molécule de dihydrogène H₂ avec une seule liaison entre les deux atomes, en expliquant : « chaque hydrogène a ainsi 2 électrons autour de lui ».',
    reperes: [['Hydrogène', '1 électron de valence'], ['Hélium', '2 électrons de valence, très stable']],
    estimation: { q: 'Dans H₂, chaque atome apporte 1 électron. Combien d’électrons y a-t-il dans la liaison, et combien entourent chaque atome H ?', aide: 'Une liaison est un doublet partagé par les deux atomes.', conclusion: 'Le doublet liant compte 2 électrons, partagés : chaque H en a 2 autour de lui, comme l’hélium. Le schéma est plausible.', options: [
      V('2 électrons dans la liaison, partagés : 2 autour de chaque H', 'Chaque atome apporte 1 électron : le doublet liant en compte 2, comptés pour chacun des deux atomes.'),
      F('2 électrons dans la liaison : 1 seul autour de chaque H', 'Les 2 électrons du doublet sont partagés : chaque atome les compte tous les deux autour de lui.'),
      F('4 électrons dans la liaison : 4 autour de chaque H', 'Les atomes n’apportent que 1 électron chacun : le doublet n’en compte pas 4.'),
    ] },
    ver: 'Une seule liaison (un doublet liant) donne 2 électrons à chaque atome H : c’est la configuration de l’hélium, stable. Le schéma de H₂ de l’élève est correct.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : un doublet liant suffit à donner 2 électrons à chaque H', 'Chaque H a 1 électron de valence et en partage 1 : 2 électrons autour de chacun, comme l’hélium.'),
      F('Pas cohérent : chaque hydrogène devrait avoir 8 électrons comme les autres atomes', 'L’hydrogène est stable avec 2 électrons : la couche 1 ne peut pas en contenir 8.'),
      F('Cohérent : il faut deux liaisons pour que chaque H ait 2 électrons', 'Une seule liaison suffit : deux liaisons donneraient 4 électrons autour de chaque H, au-delà de ce qu’il peut accueillir.'),
    ] }),

  P({ id: 'mat2gt-val-air-pourcent', domaine: PUR, niveau: 1, titre: 'La composition de l’air', plausible: false,
    enonce: 'Un élève écrit : « l’air est composé d’environ 50 % de dioxygène et 50 % de diazote en volume ».',
    reperes: [['Air expiré', 'il contient encore environ 16 % de dioxygène, après notre respiration']],
    estimation: { q: 'Dans 10 L d’air, quels volumes de diazote et de dioxygène attend-on à peu près ?', aide: 'Le dioxygène est présent dans l’air inspiré à moins du quart du volume ; le diazote est le gaz le plus abondant.', conclusion: 'L’air contient environ 8 L de diazote pour 2 L de dioxygène : 50 % de dioxygène n’est pas plausible.', options: [
      V('environ 8 L de diazote et 2 L de dioxygène', 'L’air contient environ 80 % de diazote et 20 % de dioxygène en volume : 8 L et 2 L pour 10 L d’air.'),
      F('environ 5 L de chacun', 'Ce serait 50 % de chaque gaz : le dioxygène ne représente qu’environ un cinquième de l’air.'),
      F('environ 2 L de diazote et 8 L de dioxygène', 'C’est inversé : le diazote est le gaz le plus abondant de l’air, le dioxygène seulement environ un cinquième.'),
    ] },
    ver: 'L’air contient environ 80 % de diazote et 20 % de dioxygène en volume, pas moitié-moitié. Le dioxygène ne représente qu’environ un cinquième de l’air.',
    q2: 'Quelle erreur explique le mieux son affirmation ?',
    options: [
      V('il surestime le dioxygène : environ 1/5 de l’air, pas 1/2', 'L’air contient environ 4/5 de diazote et 1/5 de dioxygène : le diazote est largement majoritaire.'),
      F('il a inversé les deux gaz : 80 % de dioxygène et 20 % de diazote', 'Il annonce 50 % de chaque gaz, pas 80 % de dioxygène : ce n’est pas une inversion qui explique son affirmation.'),
      F('il pense que l’air contient surtout du dioxyde de carbone', 'Il ne cite pas le dioxyde de carbone, présent en très petite quantité (environ 0,04 %) : l’erreur est ailleurs.'),
    ] }),
  P({ id: 'mat2gt-val-rho-air', domaine: PUR, niveau: 2, titre: 'Un litre d’air sur la balance', plausible: false,
    enonce: 'Un élève pèse un ballon de 1,0 L rempli d’air et trouve que l’air qu’il contient a une masse de 1,2 kg.',
    reperes: [['Un litre d’eau liquide', 'a une masse de 1 kg, soit 1 000 g']],
    estimation: { q: 'Un litre d’air est très léger comparé à un litre d’eau. Quelle masse d’air attend-on à peu près dans le ballon ?', aide: 'Pensez à un ballon gonflé que l’on soulève sans effort, comparé à une bouteille d’eau d’un litre.', conclusion: 'Un litre d’air a une masse de l’ordre du gramme : 1,2 kg est mille fois trop grand, le résultat n’est pas plausible.', options: [
      V('de l’ordre de 1 g', 'Un litre d’air a une masse d’environ 1,2 g : mille fois moins qu’un litre d’eau.'),
      F('de l’ordre de 1 kg, comme l’eau', 'Un litre d’eau a une masse de 1 kg, mais l’air est environ mille fois moins dense que l’eau.'),
      F('de l’ordre de 1 mg', '1 mg est mille fois plus petit que 1 g : un litre d’air a une masse d’environ 1,2 g.'),
    ] },
    ver: 'La masse volumique de l’air vaut environ 1,2 g·L⁻¹ : 1,0 L d’air a une masse d’environ 1,2 g, et non 1,2 kg. Un litre d’air aurait la même masse qu’un litre d’eau, ce qui est faux.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a écrit des kg au lieu de g : environ 1,2 g', '1,0 L d’air a une masse d’environ 1,2 g : l’élève a pris le kilogramme pour le gramme, soit un facteur 1 000.'),
      F('il a oublié que l’air est plus lourd que l’eau', 'L’air est bien moins dense que l’eau : 1 L d’eau a une masse de 1 kg, 1 L d’air d’environ 1 g seulement.'),
      F('il a oublié de retirer la masse du dioxygène', 'Le dioxygène fait partie de l’air : la masse mesurée concerne l’air entier, avec tous ses gaz.'),
    ] }),
  P({ id: 'mat2gt-val-teinte-hors', domaine: SOL, niveau: 2, titre: 'Plus foncé que la teinte la plus foncée', plausible: false,
    enonce: 'Une élève compare sa solution à une échelle de teintes dont le tube le plus foncé est à 8 g·L⁻¹. Sa solution est encore plus foncée que ce tube. Elle écrit : « la concentration en masse est de 8 g·L⁻¹ ».',
    reperes: [['Échelle de teintes', 'tubes de concentrations connues, de la plus claire à la plus foncée'], ['Sirop dans un verre d’eau', 'plus on met de sirop, plus la boisson est colorée']],
    estimation: { q: 'Sa solution est plus foncée que le tube à 8 g·L⁻¹. Sa concentration en masse est donc…', aide: 'Pense au sirop : plus il y en a dans le verre, plus la couleur est intense.', conclusion: 'La concentration dépasse 8 g·L⁻¹ : la valeur « 8 g·L⁻¹ » annoncée n’est pas plausible.', options: [
      V('supérieure à 8 g·L⁻¹', 'Plus de couleur veut dire plus d’espèce colorée par litre : la concentration dépasse celle du tube le plus foncé.'),
      F('égale à 8 g·L⁻¹', 'Elle serait de la même teinte que le tube à 8 g·L⁻¹ : or sa solution est plus foncée.'),
      F('inférieure à 8 g·L⁻¹', 'C’est l’inverse : une solution plus foncée est plus concentrée, pas moins.'),
    ] },
    ver: 'Sa solution est plus foncée que le tube à 8 g·L⁻¹ : elle est plus concentrée que 8 g·L⁻¹. L’échelle ne permet pas de conclure : il faut diluer la solution, puis comparer à nouveau.',
    q2: 'Quelle erreur a-t-elle faite ?',
    options: [
      V('elle a gardé la valeur du dernier tube alors qu’elle est hors échelle', 'Au-delà du tube le plus foncé, l’échelle ne dit plus rien : il faut diluer la solution pour la ramener dans l’échelle.'),
      F('elle a cru qu’une solution plus foncée est forcément moins concentrée', 'Ce n’est pas ce qu’elle a écrit : elle a gardé la valeur du tube le plus foncé, alors que sa solution est plus concentrée que lui.'),
      F('elle a utilisé une échelle de teintes faite pour doser des gaz', 'Une échelle de teintes sert à doser une espèce colorée en solution : ce n’est pas le problème ici.'),
    ] }),

  P({ id: 'mat2gt-val-exo-sens', domaine: EQ, niveau: 1, titre: 'Une température qui monte', plausible: false,
    enonce: 'Un élève mélange deux solutions et note que la température du mélange passe de 20 °C à 35 °C. Il écrit : « la transformation est endothermique, car elle dégage de la chaleur ».',
    reperes: [['Endothermique', 'le système reçoit de l’énergie du milieu : la température du milieu baisse'], ['Exothermique', 'le système cède de l’énergie au milieu : la température du milieu monte'], ['Mesure', '20 °C avant, 35 °C après']],
    ver: 'Une transformation qui réchauffe le milieu cède de l’énergie : elle est exothermique. Le mot endothermique est employé quand la température du milieu baisse.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('une transformation qui réchauffe le milieu est exothermique', 'Le milieu se réchauffe : il reçoit de l’énergie de la transformation. C’est le propre d’une transformation exothermique.'),
      F('il a lu le thermomètre à l’envers : 35 °C est plus froid que 20 °C', 'Le thermomètre est correctement lu : 35 °C est plus chaud que 20 °C. L’erreur est dans le vocabulaire.'),
      F('une température qui monte prouve qu’aucune transformation n’a eu lieu', 'Au contraire : la variation de température est un indice d’une transformation chimique.'),
    ] }),

  P({ id: 'mat2gt-val-nature-combustion', domaine: NUC, niveau: 2, titre: 'Une combustion qui libère beaucoup d’énergie', plausible: false,
    enonce: 'Un élève écrit : « CH₄ + 2 O₂ → CO₂ + 2 H₂O libère beaucoup d’énergie, c’est donc une transformation nucléaire ».',
    reperes: [['Symboles', 'C : carbone ; H : hydrogène ; O : oxygène']],
    estimation: { q: 'Dans CH₄ + 2 O₂ → CO₂ + 2 H₂O, quels éléments chimiques trouve-t-on avant la flèche, puis après ?', aide: 'Relevez les symboles C, H et O de chaque côté de la flèche.', conclusion: 'Aucun élément n’apparaît ni ne disparaît : les noyaux ne changent pas, ce n’est pas une transformation nucléaire. L’affirmation n’est pas plausible.', options: [
      V('les mêmes éléments C, H et O des deux côtés', 'Avant la flèche : C, H et O. Après la flèche : C, H et O. Aucun nouvel élément n’apparaît.'),
      F('de nouveaux éléments apparaissent après la flèche', 'Après la flèche, on lit seulement C, H et O : ce sont les mêmes éléments qu’avant la flèche.'),
      F('l’oxygène disparaît après la flèche', 'L’oxygène est présent après la flèche, dans CO₂ et dans H₂O : il ne disparaît pas.'),
    ] },
    ver: 'Les mêmes atomes C, H et O se retrouvent des deux côtés : seuls leurs partenaires changent. Les noyaux ne changent pas, c’est une transformation chimique (une combustion), même si elle libère de l’énergie.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('les atomes sont réarrangés sans changer de noyau : chimique', 'Dans la combustion du méthane, aucun noyau ne change : les atomes C, H et O se retrouvent dans d’autres molécules.'),
      F('une transformation nucléaire ne libère jamais d’énergie sous forme de chaleur', 'Une transformation nucléaire (fusion, fission) libère au contraire beaucoup d’énergie, plus encore qu’une combustion.'),
      F('les équations nucléaires ne contiennent jamais de molécules ni d’états physiques', 'Ce n’est pas une règle utile ici : la raison est que les noyaux ne changent pas dans cette équation.'),
    ] }),
  P({ id: 'mat2gt-val-soleil-duree', domaine: NUC, niveau: 3, titre: 'Le Soleil ne peut pas brûler', plausible: true,
    enonce: 'Un élève écrit : « si le Soleil brûlait comme du bois, il s’éteindrait en quelques milliers d’années. Or il brille depuis environ 4,6 milliards d’années, donc son énergie ne vient pas d’une combustion ».',
    reperes: [['Un milliard', '1 000 millions, soit 1 000 000 000'], ['Un million', '1 000 milliers, soit 1 000 000']],
    estimation: { q: 'Environ combien de fois 4,6 milliards d’années est-il plus grand que quelques milliers d’années ?', aide: 'Un milliard vaut mille millions, et un million vaut mille milliers.', conclusion: 'L’écart est d’environ un million de fois : une combustion ne pourrait pas alimenter le Soleil pendant 4,6 milliards d’années. Le raisonnement est plausible.', options: [
      V('environ un million de fois', 'Quelques milliers (de l’ordre de 10³) contre 4,6 milliards (de l’ordre de 10⁹) : le rapport est de l’ordre de 10⁶, soit un million.'),
      F('environ mille fois, soit 10³ fois', 'Mille fois plus que quelques milliers ne ferait que quelques millions d’années. Il faut passer du millier au milliard, soit un million de fois.'),
      F('environ dix fois, soit 10¹ fois', 'Dix fois quelques milliers ne ferait que quelques dizaines de milliers d’années, très loin de 4,6 milliards.'),
    ] },
    ver: 'Le raisonnement est juste : une combustion libère trop peu d’énergie par kilogramme pour alimenter le Soleil pendant des milliards d’années. La fusion de noyaux d’hydrogène libère bien plus d’énergie pour la même masse.',
    q2: 'Pourquoi ce raisonnement est-il valable ?',
    options: [
      V('la fusion libère bien plus d’énergie par kilogramme qu’une combustion', 'Pour la même masse de combustible, la fusion nucléaire libère des millions de fois plus d’énergie : le Soleil brille très longtemps.'),
      F('le Soleil ne contient pas d’hydrogène, donc il ne peut pas brûler', 'Le Soleil est surtout formé d’hydrogène : c’est le combustible de la fusion nucléaire qui s’y produit.'),
      F('une combustion libère toujours plus d’énergie qu’une fusion nucléaire', 'C’est l’inverse : une fusion libère bien plus d’énergie par kilogramme qu’une combustion.'),
    ] }),
];
