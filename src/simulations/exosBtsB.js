// ═══════════════════════════════════════════════════════════════════════════
//  EXERCICES DE REMÉDIATION AJOUTÉS (lot 2, BTS Métiers de la chimie) : capacités du référentiel qui n'avaient pas d'exercice.
//  Chapitres : bts-mecanismes, bts-cinetique, bts-solubilite, bts-films, bts-rheologie, bts-tensioactifs, bts-plans.
//  Trois listes, branchées dans les banques existantes :
//   • BTSB_ANA  → PREVOIR (AtelierAnalyserBanque.js)       « prévoir sans calculer »
//   • BTSB_VAL  → PLAUSIBLES (AtelierValiderBanque.js)      « ça paraît plausible ? »
//   • BTSB_SIT  → SITUATIONS (AtelierSituationsBanque.js)   « comprendre une situation » (S'APP)
//  Chaque QCM : une seule bonne réponse, options de longueur comparable (la bonne n'est jamais la plus longue),
//  explication de chaque option. Questions qualitatives, adossées à une capacité exigible du référentiel BTS MC (S6 et S7).
// ═══════════════════════════════════════════════════════════════════════════
import { presenter } from './presenter.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = (o) => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const tire = (t) => t[Math.floor(Math.random() * t.length)];
const nb = (x, d = 0) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

const D_TR = 'Types de réaction et transposition (BTS)';
const D_SN = 'Substitution ou élimination (BTS)';
const D_CIN = 'Contrôle cinétique et thermodynamique (BTS)';
const D_FOR = 'Formulation';
const D_SEC = 'Séchage';
const D_RHE = 'Rhéologie';
const D_TENS = 'Tensioactifs : de la structure à la CMC';
const D_DISP = 'Mouiller, disperser, stabiliser une suspension';
const D_PLANS = 'Plans';
const D_COUL_LAB = 'Couleur : lire L*a*b* et calculer un écart';
const D_COUL_XYY = 'Couleur : lire le diagramme de chromaticité';
const D_COUL_MTM = 'Couleur : éclairage, réflectance et métamérisme';
const D_COUL_ADS = 'Couleur : synthèses additive et soustractive';
const D_LUM = 'Photons, niveaux d’énergie et domaines spectraux';
const D_CHRO = 'UV-visible : couleur, conjugaison et auxochromes';
const D_HOOK = 'Infrarouge : de la liaison-ressort au spectre';
const D_FLUO = 'Fluorescence et phosphorescence : diagramme de Perrin-Jablonski';

// ──────────────────────────────────────────────── ANA : prévoir sans calculer ────────────────────────────────────────────────
export const BTSB_ANA = [
  // ── Mécanismes : type de réaction ──
  { id: 'tr-ana-transposition',
    domaine: 'Types de réaction et transposition (BTS)',
    titre: 'Un H qui change de carbone : quel type de réaction ?',
    enonce: 'Dans le carbocation CH₃–CH⁺–CH(CH₃)₂, un atome H du carbone voisin migre avec son doublet vers le carbone chargé et donne CH₃–CH₂–C⁺(CH₃)₂. Aucun atome n’est ajouté ni perdu.',
    q: 'De quel type de réaction s’agit-il ?',
    options: [
      V('Une transposition : un H migre sur le carbone voisin', 'La formule du cation ne change pas : seule la position de l’atome H (et donc de la charge) change. C’est une transposition (migration 1,2 d’un hydrure).'),
      F('Une réaction acide-base : un H⁺ est transféré à une base', 'Il n’y a pas de base ici : l’hydrogène migre avec son doublet à l’intérieur du même ion, et non sous forme de H⁺ vers une autre espèce.'),
      F('Une élimination : un H est perdu et une double liaison se forme', 'Aucune double liaison ne se forme et aucun atome n’est perdu : la charge change simplement de carbone.'),
      F('Une substitution : un H est remplacé par un autre groupe', 'Aucun groupe extérieur n’intervient : l’atome qui bouge appartient déjà à l’ion.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
        V('l’ion garde la même formule : seule la position de l’atome H, et donc celle de la charge, change', 'Un H se déplace avec son doublet vers le carbone voisin chargé.'),
        F('un H⁺ est transféré vers une base qui capte le proton', 'Il n’y a pas de base ici : le H reste dans le même ion.'),
        F('un groupe extérieur vient remplacer un atome d’hydrogène', 'Aucun groupe extérieur n’intervient : l’atome qui se déplace appartient déjà à l’ion.'),
      ] } },
  { id: 'tr-ana-e1-acidebase',
    domaine: 'Types de réaction et transposition (BTS)',
    titre: 'La dernière étape d’une élimination E1',
    enonce: 'Dans une élimination E1, le carbocation (CH₃)₃C⁺ cède un H⁺ à une molécule d’eau : on obtient (CH₃)₂C=CH₂ et H₃O⁺.',
    q: 'Comment qualifier cette étape élémentaire, prise isolément ?',
    options: [
      V('Un transfert de H⁺ vers une base (H₂O) : une réaction acide-base', 'Le carbocation joue le rôle d’acide (il cède H⁺) et l’eau celui de base. Ce transfert crée la double liaison : avec l’étape qui forme le carbocation, l’ensemble est une élimination.'),
      F('Une substitution : l’eau remplace un groupe sur le carbone chargé', 'Ce serait le cas si l’eau attaquait le carbone C⁺ (SN1). Ici elle arrache un H⁺ : aucune liaison C–O ne se forme.'),
      F('Une transposition : un H migre vers le carbone chargé', 'Le H ne migre pas dans le cation : il le quitte, capté par l’eau.'),
      F('Une insertion : l’eau s’intercale dans une liaison C–H', 'L’eau ne s’intercale dans aucune liaison : elle capte seulement un H⁺.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
        V('le carbocation cède un H⁺ à l’eau : l’eau joue le rôle de base, et la double liaison se forme', 'C’est un transfert de H⁺, donc une réaction acide-base.'),
        F('l’eau se lie au carbone chargé pour remplacer un groupe', 'Ce serait le cas d’une substitution : ici l’eau capte un H⁺, elle ne se lie pas au carbone.'),
        F('un H migre vers le carbone chargé à l’intérieur de l’ion', 'Dans cette étape le H quitte l’ion : il ne migre pas à l’intérieur.'),
      ] } },
  // ── Mécanismes : étape lente et loi de vitesse ──
  { id: 'sn-ana-etape-lente',
    domaine: 'Substitution ou élimination (BTS)',
    titre: 'Doubler le nucléophile : la vitesse change-t-elle ?',
    enonce: 'Un halogénoalcane tertiaire réagit selon un mécanisme SN1 en deux étapes : rupture lente de C–Br (formation du carbocation), puis attaque rapide du nucléophile. On double la concentration du nucléophile, le reste étant inchangé.',
    q: 'Quel effet attend-on sur la vitesse globale de la réaction ?',
    options: [
      V('Aucun effet notable : le nucléophile agit après l’étape lente', 'La vitesse globale est fixée par l’étape lente, qui ne fait intervenir que le substrat : v = k·[RBr]. Le nucléophile agit ensuite, dans une étape rapide.'),
      F('La vitesse est doublée, car il y a deux fois plus de nucléophile', 'Ce serait vrai pour un mécanisme en une seule étape (SN2). Ici, l’étape lente ne contient pas le nucléophile.'),
      F('La vitesse est divisée par deux, car le nucléophile ralentit la rupture de C–Br', 'Le nucléophile n’intervient pas dans la rupture de C–Br : il ne peut ni l’accélérer ni la ralentir.'),
      F('La vitesse est multipliée par quatre, car les deux étapes sont accélérées', 'Seule l’étape lente fixe la vitesse globale, et elle ne dépend pas du nucléophile.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
        V('la vitesse globale est fixée par l’étape lente, qui ne fait intervenir que le substrat : v = k·[RBr]', 'Le nucléophile intervient après l’étape lente : sa concentration n’apparaît pas dans la loi de vitesse.'),
        F('la vitesse globale est la somme des vitesses des deux étapes, donc elle dépend du nucléophile', 'La vitesse globale suit l’étape la plus lente, non la somme des deux.'),
        F('doubler la concentration d’un réactif double toujours la vitesse', 'Cela n’est vrai que pour un réactif qui figure dans la loi de vitesse.'),
      ] } },
  // ── Cinétique : diène conjugué, conditions ──
  { id: 'cinet-ana-non-conjugue', domaine: D_CIN, titre: 'Un diène non conjugué : pas de produit 1,4',
    enonce: 'On remplace le buta-1,3-diène par l’hexa-1,5-diène CH₂=CH–CH₂–CH₂–CH=CH₂ (deux CH₂ séparent les doubles liaisons) dans la même réaction avec HBr. H⁺ se fixe sur un CH₂ terminal et donne le carbocation secondaire CH₃–CH⁺–CH₂–CH₂–CH=CH₂.',
    q: 'Que prévoit-on pour les produits d’addition, par rapport au buta-1,3-diène ?', options: [
      V('un seul produit, où Br⁻ se fixe sur le carbone chargé : pas de produit 1,4', 'La charge ne peut pas se délocaliser : la double liaison est trop loin. Br⁻ ne peut attaquer que le carbone qui porte la charge.'),
      F('deux produits, 1,2 et 1,4, comme avec le buta-1,3-diène', 'Un produit 1,4 exige une charge délocalisée sur un carbone éloigné, ce qui suppose une double liaison voisine : elle n’existe pas ici.'),
      F('aucun produit : un carbocation non délocalisé est trop instable pour réagir', 'Le carbocation secondaire est un intermédiaire courant : il réagit normalement avec Br⁻.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sans double liaison voisine du carbone chargé, il n’y a pas de mésomérie : Br⁻ ne peut attaquer qu’un seul carbone', 'La délocalisation de la charge, qui permet l’addition 1,4, demande une double liaison directement voisine du carbone chargé.'),
      F('tout diène donne un produit 1,2 et un produit 1,4, quelle que soit la position de ses doubles liaisons', 'Les produits 1,2 et 1,4 sont propres aux diènes conjugués, dont le carbocation est allylique.'),
      F('HBr ne s’additionne que sur un diène conjugué, jamais sur un diène isolé', 'HBr s’additionne sur n’importe quelle double liaison C=C ; ce qui manque ici est la délocalisation de la charge.'),
    ] } },
  { id: 'cinet-ana-froid-long', domaine: D_CIN, titre: 'À −78 °C, mais pendant deux jours',
    enonce: 'On fait réagir le buta-1,3-diène avec HBr à −78 °C et on allonge la durée de la réaction à deux jours, au lieu de quelques minutes. À cette température, la barrière inverse du produit 1,2 (environ 90 kJ·mol⁻¹) reste infranchissable.',
    q: 'Quel est le produit majoritaire ?', options: [
      V('Le produit 1,2 : sans retour possible, les vitesses fixent la composition', 'À −78 °C, le produit 1,2 ne peut pas se retransformer, même après deux jours : le contrôle reste cinétique et le produit formé le plus vite domine.'),
      F('Le produit 1,4 : après une longue durée, l’équilibre est toujours atteint', 'La durée ne suffit pas : l’équilibre n’est atteint que si les produits peuvent se retransformer, ce que la température trop basse interdit.'),
      F('Un mélange à parts égales, car deux jours égalisent les proportions', 'Rien n’égalise les proportions : sans retour, elles restent celles de la formation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à −78 °C, aucun produit ne revient au carbocation : la durée n’y change rien', 'Sans retour possible, la composition garde celle de la formation, quel que soit le temps.'),
      F('plus la réaction dure, plus on se rapproche de l’équilibre, donc du produit le plus stable', 'On ne se rapproche de l’équilibre que si les réactions sont réversibles dans les conditions de l’expérience.'),
      F('une durée très longue annule l’effet de la température et rend les deux produits équivalents', 'La température fixe la réversibilité : elle ne peut pas être compensée par la durée.'),
    ] } },
  // ── Solubilité : volatilité des solvants ──
  { id: 'for-solv-ana-pinceau', domaine: D_FOR, titre: 'Un solvant lourd dans une peinture au pinceau',
    enonce: 'Une peinture glycéro (en phase solvant), appliquée au pinceau, sèche en surface trop vite : on voit des traces de reprise. Le formulateur remplace une partie du solvant léger par un solvant lourd, peu volatil.',
    q: 'Quel effet attendre ?', options: [
      V('Le film reste ouvert plus longtemps : meilleur tendu, mais séchage plus lent', 'Un solvant lourd s’évapore lentement : la peinture reste fluide plus longtemps, ce qui laisse le temps de lisser les traces. En contrepartie, le film durcit plus tard.'),
      F('Le séchage est plus rapide, car un solvant lourd bout à plus haute température', 'Une température d’ébullition élevée traduit une faible volatilité : le solvant lourd s’évapore plus lentement, pas plus vite.'),
      F('Aucun effet : seule l’épaisseur du film fixe la durée avant séchage', 'L’épaisseur joue, mais la vitesse d’évaporation des solvants compte aussi : c’est ce qu’on change en choisissant un solvant plus lourd.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Un solvant lourd s’évapore lentement : la peinture reste fluide plus longtemps', 'Plus le solvant est lourd, moins il est volatil.'),
      F('Un solvant lourd bout plus haut, donc il part plus vite', 'Un point d’ébullition élevé correspond à une faible volatilité.'),
      F('Le solvant n’intervient pas, seule l’épaisseur compte', 'La vitesse d’évaporation des solvants fixe la durée avant séchage.'),
    ] } },

  { id: 'for-solv-ana-sechage-melange', domaine: D_FOR, titre: 'Que reste-t-il dans le film pendant le séchage ?',
    enonce: 'Un vernis contient à parts égales un solvant léger (indice d’évaporation 5) et un solvant lourd (indice 0,2). Il sèche à l’air ; on néglige les interactions entre les deux solvants.',
    q: 'Au fil du séchage, la proportion de solvant lourd dans ce qui reste augmente-t-elle, diminue-t-elle ou reste-t-elle égale ?', options: [
      V('Elle augmente : le solvant léger part en premier', 'Le solvant léger s’évapore bien plus vite : au bout d’un moment, il en reste peu et le solvant lourd domine.'),
      F('Elle reste égale à 50 % : les deux s’évaporent ensemble', 'Leurs indices d’évaporation diffèrent d’un facteur 25 : ils ne partent pas ensemble.'),
      F('Elle diminue : le solvant lourd part en premier', 'C’est l’inverse : un indice d’évaporation élevé signifie que le solvant part plus vite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Un indice d’évaporation plus grand signifie une évaporation plus rapide', 'Le solvant d’indice 5 part vingt-cinq fois plus vite que celui d’indice 0,2.'),
      F('Le solvant lourd, plus dense, s’évapore plus vite', 'La densité ne fixe pas la vitesse d’évaporation.'),
      F('Les deux solvants partent à la même vitesse dans l’air', 'Leurs indices d’évaporation sont très différents.'),
    ] } },
  { id: 'sec-ana-mode-nitro', domaine: D_SEC, titre: 'Un vernis sous une cloche saturée de vapeur de solvant',
    enonce: 'Un vernis contient une résine nitrocellulosique déjà formée, dissoute dans un mélange de solvants. À l’air libre, une couche mince durcit en quelques dizaines de minutes. On remplace l’air libre par une cloche dont l’air est saturé en vapeur de ces solvants.',
    q: 'Que prévoir pour le durcissement de la couche ?', options: [
      V('Il est fortement ralenti : le solvant ne peut plus s’évaporer', 'La résine est déjà un polymère : le film ne se forme que si le solvant quitte la couche. Dans l’air saturé, l’évaporation s’arrête presque.'),
      F('Il est accéléré : la vapeur de solvant favorise la réticulation', 'Il n’y a pas de réticulation ici : la résine est déjà formée et ne réagit pas.'),
      F('Il ne change pas : le durcissement vient d’une réaction avec le dioxygène', 'Ce séchage chimique concerne les huiles et les alkydes, pas une nitrocellulose.'),
      F('Il ne change pas : le film se forme en quelques minutes dans tous les cas', 'Le temps de séchage dépend directement de la vitesse d’évaporation du solvant.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Le séchage est physique : sans évaporation, la résine reste dissoute', 'Le film n’apparaît que lorsque le solvant part et que la résine se dépose.'),
      F('Le séchage est chimique : la vapeur de solvant bloque la réaction', 'Aucune réaction chimique n’est nécessaire ici : la résine est déjà un polymère.'),
      F('La vapeur de solvant dissout le film déjà formé et le détruit', 'Le ralentissement vient de l’arrêt de l’évaporation, pas d’une destruction du film.'),
    ] } },
  { id: 'sec-ana-choix-pu', domaine: D_SEC, titre: 'Pourquoi choisir un vernis bicomposant ?',
    enonce: 'Un parquet très sollicité (frottements, produits ménagers) doit être protégé. Le formulateur hésite entre un vernis acrylique en dispersion aqueuse (séchage physique) et un vernis polyuréthane bicomposant (séchage chimique).',
    q: 'On remplace l’acrylique par le bicomposant. Que prévoir pour la tenue du film aux frottements et aux produits ménagers ?', options: [
      V('Elle augmente : le film réticulé est un réseau plus résistant', 'La réaction entre les deux composants relie les chaînes entre elles : le film ne se redissout pas et résiste mieux aux agressions qu’un film de particules simplement fusionnées.'),
      F('Elle ne change pas : le bicomposant ne fait que sécher plus vite', 'De nombreux bicomposants contiennent des solvants, et la rapidité n’est pas l’argument qui compte ici : c’est la résistance du film.'),
      F('Elle diminue : le film se mélange à l’eau de nettoyage et s’use', 'Un film résistant est au contraire peu sensible à l’eau et aux produits ménagers.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Les chaînes sont reliées entre elles : le film ne se redissout pas', 'La réaction entre les deux composants construit un réseau tridimensionnel, plus cohésif qu’un film de particules fusionnées.'),
      F('Les particules de latex fusionnent mieux quand l’eau s’évapore', 'C’est le mécanisme du film acrylique en dispersion, justement moins résistant.'),
      F('La réaction dégage de la chaleur qui durcit le parquet', 'Le film protège le parquet sans le durcir : la chaleur de réaction n’intervient pas.'),
    ] } },
  { id: 'sec-ana-durcisseur-exces', domaine: D_SEC, titre: 'Deux fois trop de durcisseur',
    enonce: 'Un vernis époxy bicomposant se prépare avec une quantité de durcisseur amine calculée à partir des poids équivalents. Un opérateur en verse par erreur deux fois plus que prévu.',
    q: 'Que risque-t-on d’obtenir ?', options: [
      V('Un film mou ou collant : des amines restent sans époxy à qui réagir', 'Le durcisseur est un réactif, pas un catalyseur : au-delà de la stœchiométrie, les amines en excès ne trouvent plus de groupes époxy. Le réseau est incomplet et le film reste mou ou collant.'),
      F('Un film plus dur, car davantage de durcisseur réticule davantage', 'La réticulation est limitée par le réactif en défaut (ici l’époxy) : l’excès d’amine ne crée pas de liaisons supplémentaires.'),
      F('Un film identique, car le durcisseur n’est qu’un catalyseur', 'Le durcisseur est consommé par la réaction : la stœchiométrie compte, il ne s’agit pas d’un catalyseur.'),
      F('Un film aussi résistant, mais séchant plus vite grâce à l’excès d’amine', 'L’excès ne renforce pas le film : il l’affaiblit, et le séchage n’en devient pas plus complet.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Le durcisseur est un réactif : l’excès d’amine n’a plus d’époxy en face', 'La réticulation s’arrête quand l’époxy est épuisé : l’amine restante reste libre dans le film.'),
      F('Le durcisseur est un catalyseur : une dose double accélère la réaction', 'Un catalyseur ne serait pas consommé, ce qui n’est pas le cas d’une amine qui s’additionne à l’époxy.'),
      F('L’époxy est en excès : il manque d’amine pour réticuler', 'C’est l’inverse : l’amine est ici en excès, l’époxy est le réactif en défaut.'),
    ] } },
  // ── Rhéologie ──
  { id: 'rheo-ana-choix-heur', domaine: D_RHE, titre: 'Épaissir sans dégrader le nivellement',
    enonce: 'Un formulateur veut une peinture dont la viscosité varie peu avec le gradient de vitesse, pour garder un bon nivellement et limiter les éclaboussures au rouleau. Il hésite entre trois additifs rhéologiques.',
    q: 'Lequel privilégier ?', options: [
      V('Un polyuréthane associatif de type HEUR, au profil quasi newtonien', 'Un HEUR donne une viscosité peu dépendante du gradient : bon nivellement et peu d’éclaboussures.'),
      F('Un ASE (alcali-gonflable) seul, très fortement pseudoplastique, à bas gradient', 'Un ASE apporte surtout de la viscosité à bas gradient avec une forte rhéofluidification, au détriment du nivellement : ce n’est pas le profil recherché.'),
      F('Une argile gélifiante (bentonite), à fort seuil d’écoulement et fortement thixotrope', 'Une argile donne un réseau à seuil, très rigide au repos et très rhéofluidifiant : l’inverse d’une viscosité peu dépendante du gradient.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Le profil quasi newtonien d’un HEUR : la viscosité reste la même du bas au haut gradient', 'C’est précisément la propriété demandée : une viscosité peu dépendante du gradient.'),
      F('Plus un additif est rhéofluidifiant, mieux la peinture s’applique', 'Une forte rhéofluidification donne une peinture très fluide sous le rouleau (éclaboussures, film mince) : ce n’est pas le profil demandé.'),
      F('Un gel à seuil, très rigide au repos, garantit la meilleure tenue : c’est le critère décisif', 'Le critère demandé est une viscosité peu dépendante du gradient ; un seuil impose au contraire une forte dépendance (solide au repos, fluide au rouleau).'),
    ] } },
  { id: 'rheo-ana-bille', domaine: D_RHE, titre: 'Même viscosité à 100 s⁻¹, même tenue en pot ?',
    enonce: 'Deux gels ont la même viscosité, 1,5 Pa·s, mesurée au viscosimètre à 100 s⁻¹. Le gel A contient un HASE (rhéofluidifiant), le gel B un HEUR (quasi newtonien). On lâche la même petite bille d’acier dans chacun : elle cisaille le gel autour d’elle à quelques s⁻¹ seulement.',
    q: 'Si l’on remplace le gel B par le gel A, la bille descend…', options: [
      F('plus vite : le HASE, rhéofluidifiant, est le gel le plus fluide des deux', 'Un fluide rhéofluidifiant est fluide sous fort cisaillement. La bille, elle, cisaille peu le gel : le HASE y est le plus visqueux.'),
      V('plus lentement : le gel A est plus visqueux aux bas gradients', 'Le HASE est rhéofluidifiant : à quelques s⁻¹, sa viscosité dépasse de loin 1,5 Pa·s, alors que le HEUR reste voisin de 1,5 Pa·s.'),
      F('à la même vitesse : les deux viscosités mesurées sont égales', 'Elles ne sont égales qu’à 100 s⁻¹ : la bille sollicite le gel à un gradient bien plus faible.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('À quelques s⁻¹, la viscosité du HASE dépasse largement 1,5 Pa·s, alors que celle du HEUR reste voisine de 1,5 Pa·s', 'Un fluide rhéofluidifiant est d’autant plus visqueux que le gradient est faible : à 100 s⁻¹, il ne vaut que 1,5 Pa·s.'),
      F('Deux fluides de même viscosité à 100 s⁻¹ ont la même viscosité à tout gradient', 'Ce n’est vrai que pour deux fluides newtoniens. Un fluide rhéofluidifiant a une viscosité plus grande aux bas gradients.'),
      F('Un fluide newtonien freine toujours plus qu’un fluide rhéofluidifiant', 'La comparaison dépend du gradient : aux bas gradients, c’est le fluide rhéofluidifiant qui est le plus visqueux.'),
    ] } },
  { id: 'rheo-ana-flow-point', domaine: D_RHE, titre: 'Le liquide qu’il faut pour qu’une pâte coule',
    enonce: 'Méthode à la spatule : on ajoute peu à peu du liquide à une poudre de pigment, en malaxant, jusqu’à ce que la pâte coule. On refait l’essai avec le même pigment, en présence d’un dispersant efficace.',
    q: 'Comment évolue la quantité de liquide nécessaire pour que la pâte coule ?', options: [
      V('Elle diminue : des particules séparées emprisonnent moins de liquide', 'Les amas de particules floculées retiennent du liquide qui ne sert pas à faire couler la pâte. Un dispersant sépare les particules : moins de liquide suffit, on peut donc charger davantage de pigment.'),
      F('Elle augmente : le dispersant absorbe et retient une partie du liquide ajouté', 'Un dispersant s’adsorbe sur les particules ; il ne retient pas de liquide et ne s’oppose pas à l’écoulement.'),
      F('Elle ne change pas : le flow point ne dépend que de la nature du pigment', 'Il dépend aussi de l’état d’agglomération des particules, que le dispersant modifie.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Un dispersant sépare les particules : elles retiennent moins de liquide, qui sert alors à faire couler la pâte', 'Le liquide emprisonné dans les amas ne participe pas à l’écoulement.'),
      F('Un dispersant épaissit la phase liquide : il faut donc davantage de liquide', 'Un dispersant s’adsorbe sur les particules ; il n’épaissit pas le liquide.'),
      F('Le flow point est une propriété du pigment seul : le dispersant n’y change rien', 'Il dépend aussi de l’état d’agglomération des particules, que le dispersant modifie.'),
    ] } },
  { id: 'rheo-ana-argile-ici', domaine: D_RHE, titre: 'L’argile modifiée et le garnissant',
    enonce: 'Une laque en phase solvant, épaissie avec une argile modifiée (bentonite organophile), donne 12 000 mPa·s au Brookfield : elle tient très bien en pot. On la mesure ensuite au cône-plan ICI : le gradient passe de quelques s⁻¹ à 10 000 s⁻¹, comme sous un rouleau.',
    q: 'Que prévoir pour la viscosité au cône-plan ?', options: [
      F('du même ordre, car une argile épaissit à tous les gradients', 'Une argile épaissit par un réseau fragile de plaquettes, qui ne résiste pas à un cisaillement aussi fort.'),
      V('bien plus faible : le réseau d’argile a disparu', 'Au repos, les plaquettes forment un « château de cartes » qui piège le solvant ; le fort cisaillement rompt ces liaisons et aligne les plaquettes : le réseau disparaît (valeur mesurée : 0,16 Pa·s, contre 0,15 Pa·s sans épaississant).'),
      F('plus élevée, car la laque est plus fortement cisaillée', 'Pour un produit rhéofluidifiant, un cisaillement plus fort fait baisser la viscosité, pas monter.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Les plaquettes sont liées par des liaisons faibles : un fort cisaillement les rompt et la viscosité tombe', 'Le réseau qui donne 12 000 mPa·s au repos n’existe plus à 10 000 s⁻¹.'),
      F('Une viscosité élevée au Brookfield garantit une viscosité élevée à haut gradient', 'Les deux mesures se font à des gradients très différents (quelques s⁻¹ contre 10 000 s⁻¹) : pour un produit rhéofluidifiant, elles ne sont pas liées.'),
      F('Le cône-plan est moins fiable que le Brookfield sur un produit chargé d’argile', 'La faible valeur est réelle : c’est le comportement de la laque sous le rouleau, pas un défaut de l’appareil.'),
    ] } },
  { id: 'rheo-ana-ase-ph', domaine: D_RHE, titre: 'Un ASE qui n’épaissit pas',
    enonce: 'On ajoute 0,5 % d’ASE (émulsion acrylique gonflante) à une peinture dont le pH vaut 6. La viscosité Brookfield ne passe que de 40 à 110 mPa·s, alors que la fiche technique annonce un fort épaississement.',
    q: 'Que faut-il faire ?', options: [
      F('Doubler la dose d’ASE, qui est trop faible', 'À pH 6, les groupes –COOH ne sont pas ionisés : même doublée, la dose resterait presque sans effet.'),
      F('Remplacer l’ASE par une argile, insensible au pH', 'C’est possible, mais l’argile ne donne pas le même comportement : il suffit ici de neutraliser.'),
      V('Neutraliser la peinture vers pH 9 avec une base', 'Les –COOH deviennent –COO⁻, qui se repoussent : les chaînes gonflent et la peinture épaissit.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Un ASE ne gonfle qu’une fois neutralisé : à pH 6, ses groupes –COOH ne sont pas ionisés', 'Livré à pH 3, il est replié et peu visqueux ; il épaissit vers pH 8-9.'),
      F('L’effet épaississant est proportionnel à la dose, quel que soit le pH : la dose est insuffisante', 'À pH 6, même une dose doublée resterait presque sans effet : c’est le pH qui limite, pas la dose.'),
      F('Un ASE agit mieux en milieu acide, où ses chaînes sont repliées', 'Repliées, les chaînes occupent peu de place : la viscosité est faible. C’est le gonflement, en milieu neutralisé, qui épaissit.'),
    ] } },
  { id: 'rheo-ana-defloc-cote', domaine: D_RHE, titre: 'Quelle dose de dispersant pour la production ?',
    enonce: 'La courbe de défloculation d’un coulis de charge donne un flow point à 0,60 % de dispersant sec. On lit 290 mPa·s à 0,40 %, 140 mPa·s à 0,60 % et 160 mPa·s à 0,80 %. D’une livraison de charge à l’autre, le flow point varie un peu.',
    q: 'Quelle dose choisir pour la production ?', options: [
      F('0,40 % : la viscosité y est déjà assez basse et on économise du dispersant', 'Sous le flow point, la courbe est raide : un lot un peu différent ferait vite grimper la viscosité (290 mPa·s ici, deux fois le minimum).'),
      V('Un peu plus de 0,60 %, du côté du palier', 'Au-dessus du flow point, la courbe est plate (160 mPa·s à 0,80 %) : une petite marge protège des variations de lot sans dégrader la viscosité.'),
      F('Le double du flow point, 1,2 %, pour ne jamais en manquer', 'Au-delà du palier, le dispersant libre fait remonter la viscosité ; il coûte cher et peut rendre le film sensible à l’eau.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Au-dessus du flow point, la courbe est plate : une petite marge ne coûte rien et protège des écarts de lot', 'Sur le palier, la viscosité varie peu (160 mPa·s à 0,80 %) alors qu’elle chute fortement avant le flow point.'),
      F('Il faut viser exactement le minimum de la courbe, 0,60 %, sans marge', 'D’un lot de charge à l’autre, le flow point varie : sans marge, un lot plus exigeant retombe sur la branche raide.'),
      F('Un excès de dispersant est toujours sans effet : on peut en mettre largement plus', 'Au-delà du palier, la viscosité remonte et le dispersant libre peut rendre le film sensible à l’eau.'),
    ] } },
  // ── Tensioactifs : mousses ──
  // ── Mouillage ──
  { id: 'disp-ana-angle', domaine: D_DISP, titre: 'Lire un angle de raccordement', schema: { type: 'goutteAngle' },
    enonce: 'On dépose une goutte d’eau successivement sur trois supports. Sur le support 1, elle s’étale complètement (θ = 0°) ; sur le support 2, elle forme un angle de raccordement θ = 40° ; sur le support 3, elle reste presque sphérique (θ = 120°).',
    q: 'Quand θ passe de 0° (support 1) à 120° (support 3), comment évolue le mouillage ?', options: [
      V('il passe de total à partiel, puis à non-mouillage', 'Plus l’angle est petit, mieux le liquide s’étale : 0° est un mouillage total, 40° un mouillage partiel, et au-delà de 90° la goutte perle (non-mouillage).'),
      F('il passe de non-mouillage à partiel, puis à total', 'Erreur : on lit l’angle à l’envers, en associant un grand angle à un bon étalement.'),
      F('il est total dans les trois cas, puisque la goutte reste en contact avec le support', 'Erreur : on confond « être en contact » et « s’étaler » ; c’est la valeur de l’angle qui distingue les situations.'),
      F('il passe de partiel à total, puis à non-mouillage', 'Erreur : on place le mouillage total au milieu de l’échelle.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Plus l’angle est grand, plus le liquide s’étale', 'Erreur : on lit l’angle dans le mauvais sens.'),
      V('Plus l’angle de raccordement est petit, mieux le liquide s’étale sur le support', 'Une goutte qui s’étale complètement donne un angle nul ; une goutte qui perle donne un grand angle.'),
      F('L’angle ne dépend que du liquide, pas du support', 'Erreur : l’angle dépend du couple liquide–support, ce que montre ici le changement de support.'),
    ] } },
  { id: 'disp-ana-zisman', domaine: D_DISP, titre: 'Quel liquide mouille totalement un plastique ?',
    ...presenter({ contexte: 'Un plastique a une tension critique de Zisman γc = 31 mN·m⁻¹ : un liquide l’étale complètement si sa tension superficielle est inférieure à γc. On ajoute un agent mouillant à l’eau pure : sa tension superficielle passe de 72 à 29 mN·m⁻¹.',
      liste: [['Eau pure', '72 mN·m⁻¹'], ['Éthanol', '22 mN·m⁻¹'], ['Eau additionnée d’agent mouillant', '29 mN·m⁻¹']] }),
    q: 'Quels liquides mouillent totalement ce plastique ?', options: [
      V('L’éthanol et l’eau additionnée d’agent mouillant', 'Leurs tensions superficielles (22 et 29 mN·m⁻¹) sont inférieures à γc = 31 mN·m⁻¹ : ils s’étalent complètement.'),
      F('Seulement l’eau pure, car elle est la plus riche en liaisons hydrogène', 'Erreur : on invoque une propriété de l’eau sans comparer sa tension superficielle à γc.'),
      F('L’eau pure et l’éthanol, mais pas l’eau additionnée d’agent mouillant', 'Erreur : on suppose qu’ajouter un agent mouillant éloigne l’eau de la condition de mouillage.'),
      F('Aucun des trois : un liquide ne mouille jamais totalement un plastique', 'Erreur : on généralise le comportement de l’eau pure à tous les liquides.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Le mouillage total est obtenu pour la plus forte tension superficielle, car le liquide « colle » mieux', 'Erreur : on associe une forte tension superficielle à une bonne adhérence.'),
      F('Il suffit que le liquide soit polaire comme l’eau pour mouiller un plastique', 'Erreur : on juge sur la polarité du liquide au lieu de comparer γ du liquide à γc.'),
      V('Il y a mouillage total quand la tension superficielle du liquide est inférieure à γc : c’est le cas à 22 et 29, pas à 72', 'Un liquide de tension superficielle assez basse s’étale complètement sur le solide.'),
    ] } },
  // ── Plans d'expériences : courbes isoréponses ──
  { id: 'pmel-iso-resserrees', domaine: D_PLANS,
    titre: 'Des courbes isoréponses resserrées',
    enonce: 'Sur le diagramme ternaire d’un plan de mélange, on trace les courbes isoréponses de la fermeté d’un rouge à lèvres, de 10 g en 10 g. Dans une zone, ces courbes sont très rapprochées ; dans une autre, elles sont très espacées. Une dérive de fabrication de même taille (1 g de cire en plus) peut se produire dans l’une ou l’autre zone.',
    q: 'Dans quelle zone la fermeté du produit fini varie-t-elle le plus ?', options: [
      V('dans la zone où les courbes sont rapprochées', 'Entre deux courbes voisines, la réponse change de 10 g : si elles sont proches, un petit déplacement suffit à traverser plusieurs courbes. Cette zone est sensible aux écarts de fabrication.'),
      F('dans la zone espacée, car il faut aller plus loin pour changer de courbe', 'C’est l’inverse : une zone espacée est une zone où la réponse varie lentement.'),
      F('dans les deux zones de la même façon, car la dérive a la même taille', 'La même dérive sur la formule n’a pas le même effet sur la réponse : tout dépend de la pente de la surface.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('des courbes rapprochées traduisent une pente forte de la réponse : un petit déplacement dans le diagramme la change beaucoup', 'La distance entre deux courbes de niveau est inversement liée à la pente, comme sur une carte de relief.'),
      F('des courbes rapprochées traduisent un modèle plus précis dans cette zone', 'L’écart entre les courbes dit comment la réponse varie, pas la précision du modèle.'),
      F('l’écart entre les courbes dépend seulement de l’échelle du diagramme, pas de la réponse', 'Les courbes sont tracées à intervalles de réponse égaux (10 g) : leur espacement reflète la pente de la réponse.'),
    ] } },
  { id: 'pfac-iso-fenetre', domaine: D_PLANS, titre: 'Resserrer la fenêtre entre deux courbes isoréponses',
    enonce: 'Sur la carte des courbes isoréponses du modèle de viscosité d’un flan (recette et température, en variables codées de −1 à +1), le cahier des charges demandait une viscosité comprise entre 2 000 et 2 500 mPa·s. Le client le réduit : il demande maintenant entre 2 000 et 2 300 mPa·s. Les courbes 2 000, 2 300 et 2 500 sont tracées.',
    q: 'Que devient l’ensemble des conditions qui conviennent ?', options: [
      V('il se rétrécit : bande entre les courbes 2 000 et 2 300', 'La nouvelle bande est incluse dans l’ancienne : toute condition entre 2 300 et 2 500 est maintenant exclue.'),
      F('il reste identique, car la courbe 2 000 est toujours une limite', 'Une limite a changé : la limite haute passe de 2 500 à 2 300 mPa·s, ce qui retire une partie de la bande.'),
      F('il s’élargit, car la tolérance est plus exigeante', 'Un cahier des charges plus exigeant réduit les conditions acceptables, il ne les augmente pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les conditions acceptables forment la bande entre les deux courbes limites : resserrer l’intervalle de viscosité resserre la bande', 'La fenêtre est l’ensemble des points dont la réponse prévue est dans l’intervalle demandé.'),
      F('seules les conditions situées exactement sur les courbes limites conviennent', 'L’intérieur de la bande convient aussi : le cahier des charges demande un intervalle, pas deux valeurs.'),
      F('la bande ne dépend que de la courbe de limite basse, qui n’a pas changé', 'Les deux limites comptent : la limite haute a changé.'),
    ] } },
];

// ──────────────────────────────────────────────── VAL : ça paraît plausible ? ────────────────────────────────────────────────
export const BTSB_VAL = [
  P({ id: 'tr-val-addition-substitution', domaine: D_TR, niveau: 2, titre: 'Hydratation d’un alcène : addition ou substitution ?', plausible: false,
    enonce: 'On étudie la réaction du propène avec l’eau, en milieu acide : CH₃–CH=CH₂ + H₂O → CH₃–CH(OH)–CH₃ (1 seul produit). Un élève écrit : « C’est une substitution, car un groupe OH apparaît dans le produit. »',
    reperes: [['Propène', 'alcène : possède une liaison double C=C'], ['Propan-2-ol', 'alcool saturé : ne possède que des liaisons simples']],
    estimation: { q: 'Compte les liaisons multiples de la molécule organique avant et après la réaction.', aide: 'Écris les formules développées du propène et du propan-2-ol.', conclusion: 'Rien n’est remplacé : la liaison C=C se sature, c’est une addition. L’affirmation n’est pas plausible.', options: [
      V('une liaison double C=C avant, aucune après', 'La liaison double C=C a disparu : l’eau s’est fixée sur les deux carbones.'),
      F('aucune avant, une après', 'Le propène possède bien une liaison double C=C ; le propan-2-ol n’en a pas.'),
      F('la même chose avant et après', 'La liaison double C=C du propène a disparu dans le produit.'),
    ] },
    ver: 'Aucun groupe n’est remplacé : H et OH se fixent de part et d’autre de la double liaison C=C, qui devient simple. C’est une addition (hydratation de l’alcène). Dans une substitution, un groupe partant disparaîtrait du réactif.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il se fie à l’apparition de OH sans regarder ce qui est remplacé', 'Rien n’est remplacé : H et OH se fixent de part et d’autre de la double liaison C=C, qui devient simple.'),
      F('Il croit qu’un alcool secondaire est toujours obtenu par addition', 'La classe de l’alcool ne détermine pas le type de réaction.'),
      F('Il confond la réaction avec une réaction acide-base à cause de l’acide présent', 'L’acide joue ici le rôle de catalyseur : il ne définit pas le type de réaction.'),
    ]}),
  P({ id: 'sn-val-sn2-ordre', domaine: D_SN, niveau: 2, titre: 'SN2 : une étape, donc ordre 1 ?', plausible: false,
    enonce: 'Pour la SN2 du 1-bromobutane avec HO⁻, un élève écrit : « La réaction se fait en une seule étape, donc la vitesse ne dépend que de la concentration en 1-bromobutane : v = k·[RBr]. »',
    reperes: [['Mécanisme SN2', 'le nucléophile attaque le carbone par l’arrière pendant que le groupe partant s’éloigne']],
    estimation: { q: 'On double la concentration de HO⁻, celle du 1-bromobutane restant la même : que prévois-tu pour la vitesse de la SN2 ?', aide: 'Dans l’état de transition de la SN2, quelles espèces sont présentes ?', conclusion: 'La vitesse dépend de [HO⁻] : l’ordre global est 2, et non 1 comme l’écrit l’élève.', options: [
      V('elle double environ', 'HO⁻ participe à l’unique étape : sa concentration intervient dans la vitesse.'),
      F('elle ne change pas', 'HO⁻ attaque le carbone dans l’étape qui fixe la vitesse : sa concentration compte.'),
      F('elle est multipliée par quatre', 'Un seul facteur est doublé et il intervient à la puissance 1 : la vitesse double.'),
    ] },
    ver: 'Dans une SN2, le nucléophile attaque pendant que Br⁻ part : HO⁻ participe à l’unique étape, donc [HO⁻] figure dans la loi de vitesse : v = k·[RBr]·[HO⁻], d’ordre global 2. L’ordre 1 est celui de la SN1, où l’étape lente ne contient que le substrat.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      V('Il oublie que HO⁻ participe à l’unique étape, donc [HO⁻] figure dans v', 'L’unique étape fait intervenir RBr et HO⁻ : les deux concentrations apparaissent dans la loi de vitesse.'),
      F('Il a raison pour la SN2, car c’est la SN1 qui est d’ordre global 2 et non la SN2', 'C’est l’inverse : en SN1, la vitesse ne dépend que du substrat (ordre 1) ; en SN2, elle dépend du substrat et du nucléophile (ordre 2).'),
      F('Il confond la vitesse de la réaction et le rendement de la substitution obtenue', 'L’énoncé parle bien de la vitesse. Le rendement n’est pas en cause dans son raisonnement.'),
    ] }),
  P({ id: 'cinet-val-stable-rapide', domaine: D_CIN, niveau: 2, titre: 'Le produit le plus stable est-il le plus rapide ?', plausible: true,
    ...presenter({ contexte: 'À partir du carbocation allylique (20 kJ·mol⁻¹ au-dessus des réactifs), deux voies :',
      liste: [['Voie 1,2', 'barrière 10 ; produit −60 (kJ·mol⁻¹)'], ['Voie 1,4', 'barrière 14 ; produit −68 (kJ·mol⁻¹)']],
      suite: 'Un élève écrit : « À 0 °C, en quelques secondes, le 1,2 domine (barrière la plus basse) ; le 1,4, plus stable, ne dominerait qu’à l’équilibre. »' }),
    reperes: [['À 0 °C, en quelques secondes', 'les produits ne se retransforment pas (barrières inverses d’environ 90 à 100 kJ·mol⁻¹)'], ['Énergie d’agitation thermique à 0 °C', 'environ 2 kJ·mol⁻¹']],
    estimation: { q: 'Quand aucun produit ne se retransforme, quel produit domine ?', aide: 'Sans retour possible, la composition est celle des quantités formées. Quel produit se forme le plus vite ?', conclusion: 'Le produit 1,2, de barrière plus basse, domine sous contrôle cinétique : l’affirmation de l’élève est plausible.', options: [
      V('celui dont la barrière de formation est la plus basse', 'Il se forme le plus vite, et rien ne le retransforme : il s’accumule.'),
      F('celui dont l’énergie est la plus basse, le plus stable', 'La stabilité ne décide que si l’équilibre est atteint, donc si les produits peuvent se retransformer.'),
      F('les deux en quantités égales', 'Leurs barrières sont différentes : ils ne se forment pas à la même vitesse.'),
    ] },
    ver: 'La stabilité (énergie du produit) et la vitesse (hauteur de la barrière) sont deux notions distinctes. La barrière du produit 1,2 (10 kJ·mol⁻¹) est inférieure à celle du produit 1,4 (14 kJ·mol⁻¹) : à 0 °C et sur un temps court, le 1,2 domine. Le 1,4, plus stable, ne domine qu’à l’équilibre. Le raisonnement de l’élève est juste.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : sans retour possible, la barrière la plus basse décide', 'Contrôle cinétique : le produit formé le plus vite domine.'),
      F('Cohérent : le produit 1,2 est le plus stable, donc il domine', 'Le produit 1,4 est le plus stable (−68 contre −60 kJ·mol⁻¹) : la raison avancée est fausse.'),
      F('Pas cohérent : le produit le plus stable, le 1,4, est aussi le plus rapide à se former', 'La barrière du 1,4 (14 kJ·mol⁻¹) est plus haute que celle du 1,2 (10) : il est plus stable, mais moins rapide.'),
    ] }),
  P({ id: 'cinet-val-equilibre-egal', domaine: D_CIN, niveau: 2, titre: 'Réversible veut-il dire 50 % de chaque produit ?', plausible: false,
    enonce: 'À 60 °C, après plusieurs heures, les deux produits d’addition de HBr sur le buta-1,3-diène se retransforment l’un en l’autre par le carbocation. Le produit 1,4 est plus stable que le 1,2 de 8 kJ·mol⁻¹. Un élève écrit : « Comme la réaction est réversible, l’équilibre donne 50 % de chaque produit. »',
    reperes: [['Énergie d’agitation thermique à 60 °C', 'environ 3 kJ·mol⁻¹ par mole'], ['Énergie d’agitation thermique à 25 °C', 'environ 2,5 kJ·mol⁻¹ par mole']],
    estimation: { q: 'Le produit 1,4 est plus stable de 8 kJ·mol⁻¹, soit plus du double de l’énergie d’agitation thermique. À l’équilibre, sa proportion est…', aide: 'Plus un produit est stable par rapport à l’autre, plus il domine à l’équilibre.', conclusion: 'Un écart de 8 kJ·mol⁻¹ donne un net avantage au produit le plus stable : l’égalité à 50 % n’est pas plausible.', options: [
      V('nettement supérieure à 50 %', 'L’écart d’énergie est assez grand pour que le produit le plus stable domine à l’équilibre.'),
      F('égale à 50 %, car la réaction est réversible', 'Réversible veut dire que les produits se transforment l’un en l’autre ; leurs proportions dépendent de leur stabilité.'),
      F('inférieure à 50 %, car le produit le plus stable réagit moins vite', 'La vitesse ne décide pas de la composition à l’équilibre : c’est la stabilité.'),
    ] },
    ver: 'Réversible ne veut pas dire à parts égales : à l’équilibre, la composition dépend de l’écart d’énergie entre les produits. Le produit 1,4, plus stable de 8 kJ·mol⁻¹, domine nettement ; seule une égalité d’énergie conduirait à 50 % de chaque produit.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('il oublie que l’écart d’énergie fixe les proportions à l’équilibre', 'L’équilibre n’est pas un partage à parts égales : le produit le plus stable y est majoritaire, d’autant plus que l’écart d’énergie est grand.'),
      F('il oublie que le retour 1,2 → 1,4 est impossible à 60 °C', 'L’énoncé indique au contraire que les produits se retransforment l’un en l’autre à cette température.'),
      F('il a raison : à l’équilibre, les vitesses de retour sont égales, donc les quantités aussi', 'À l’équilibre, la vitesse de l’aller est égale à celle du retour pour chaque produit, mais cela n’impose pas des quantités égales : les constantes de vitesse diffèrent.'),
    ] }),
  P({ id: 'for-cov-val-eau', domaine: D_FOR, niveau: 1, titre: 'Taux de COV d’une peinture à l’eau', plausible: false,
    ...presenter({ contexte: 'Composition d’une peinture acrylique à l’eau, pour 100 g :',
      liste: [['Eau', '45 g'], ['Liant acrylique (extrait sec)', '30 g'], ['Pigments et charges', '21 g'], ['Coalescent (organique, volatil)', '3 g'], ['Additifs non volatils', '1 g']],
      suite: 'Un élève calcule le taux de COV (organiques volatils pour 100 g de peinture) : frac(45 + 3|100) = 48 %.' }),
    reperes: [['COV', 'composés organiques volatils : solvants organiques, coalescents volatils…'], ['Peinture en phase aqueuse', 'la majeure partie des volatils est de l’eau'], ['Peinture en phase solvant', 'taux de COV de plusieurs dizaines de pour cent']],
    estimation: { q: 'Quel ordre de grandeur de masse de composés organiques volatils attend-on pour 100 g de cette peinture ?', aide: 'Seul le coalescent est organique et volatil.', conclusion: 'Seuls quelques grammes sont organiques et volatils : un taux de quelques pour cent est plausible, 48 % ne l’est pas.', options: [
      F('environ 48 g, presque la moitié', 'Ce serait une peinture en phase solvant : ici, la moitié des volatils est de l’eau.'),
      V('quelques grammes seulement', 'Le coalescent (3 g) est le seul composé organique volatil.'),
      F('plus de 80 g, presque toute la peinture', 'Le liant et les charges restent dans le film : ils ne s’évaporent pas.'),
    ] },
    ver: 'L’eau s’évapore mais n’est pas un composé organique : elle ne compte pas dans les COV. Seul le coalescent (3 g) en est un : frac(3|100) = 3 %, valeur courante pour une peinture en phase aqueuse. 48 % est une valeur de peinture en phase solvant.',
    q2: 'Quelle erreur explique le mieux ce résultat ?',
    options: [
      V('Il a compté l’eau, qui s’évapore mais n’est pas organique', 'frac(45 + 3|100) = 48 % : l’eau (45 g) a été comptée avec le coalescent. Elle n’est pas un composé organique.'),
      F('Il a oublié de compter le liant dans les COV', 'Le liant reste dans le film (extrait sec) : il ne s’évapore pas, donc il n’est pas un COV.'),
      F('Il a divisé par la masse d’eau au lieu de diviser par la masse totale', 'frac(45 + 3|45) donnerait 107 % : ce n’est pas le résultat de l’élève.'),
    ] }),
  P({ id: 'sec-val-photo-ombre', domaine: D_SEC, niveau: 2, titre: 'Vernis UV dans les creux d’une pièce', plausible: false,
    enonce: 'Un vernis photoréticulable sèche en 3 s sous une lampe UV sur des panneaux plats. Un formulateur écrit : « Sur une pièce moulée très creuse, il séchera aussi vite partout, même dans les creux que la lampe n’éclaire pas, puisque c’est le même vernis. »',
    reperes: [['Séchage sous lampe UV', 'quelques secondes sur une surface éclairée'], ['Lampe UV', 'éclaire les surfaces qui lui font face']],
    estimation: { q: 'Dans un creux que la lampe n’éclaire pas, quel temps de séchage attend-on ?', aide: 'Que se passe-t-il quand le rayonnement n’arrive pas ?', conclusion: 'Sans UV, le vernis ne sèche pas dans les temps annoncés : « aussi vite partout » n’est pas plausible.', options: [
      F('3 s, comme sur le panneau plat', 'C’est la valeur d’une surface éclairée : dans l’ombre, le vernis reçoit beaucoup moins de lumière.'),
      V('beaucoup plus long, voire pas de séchage', 'Sans UV, le photoinitiateur ne réagit pas : le vernis peut rester liquide ou collant.'),
      F('environ 6 s, deux fois plus long', 'Le séchage ne ralentit pas de façon modérée : il dépend de la lumière reçue, et peut ne pas avoir lieu.'),
    ] },
    ver: 'La réaction est déclenchée par le rayonnement : là où les UV n’arrivent pas, le photoinitiateur ne produit rien et le vernis reste liquide ou collant. C’est une limite classique du séchage UV sur les pièces de forme complexe.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      V('Il oublie que la réticulation n’a lieu que là où arrivent les UV', 'Le photoinitiateur ne s’active que sous rayonnement : dans les creux non éclairés, le vernis ne réticule pas.'),
      F('Il oublie que le vernis doit d’abord s’évaporer pour sécher', 'Beaucoup de vernis UV ne contiennent pas de solvant : le durcissement vient de la réaction, pas de l’évaporation.'),
      F('Il confond le temps de séchage et la quantité de vernis appliquée', 'La quantité joue sur l’épaisseur, mais l’erreur porte sur l’absence de lumière dans les creux.'),
    ] }),
  P({ id: 'sec-val-durcisseur-inverse', domaine: D_SEC, niveau: 2, titre: 'Quantité de durcisseur d’un époxy', plausible: true,
    ...presenter({ contexte: 'On prépare 100 g de résine époxy avec un durcisseur amine.',
      liste: [['Résine époxy', 'poids équivalent époxy PEE = 190 g·éq⁻¹'], ['Durcisseur', 'poids équivalent hydrogène actif PEH = 60 g·éq⁻¹']],
      suite: 'Un élève écrit : m(durcisseur) = 100 × frac(PEH|PEE) = 100 × frac(60|190) ≈ 32 g de durcisseur pour 100 g de résine.' }),
    reperes: [['Durcisseur amine', 'composé à plusieurs hydrogènes actifs, qui réagit avec les groupes époxy'], ['Mélange réel', 'les deux composants sont pesés ; le durcisseur n’est pas un catalyseur']],
    estimation: { q: 'Quel ordre de grandeur de masse de durcisseur attend-on pour 100 g de résine ?', aide: 'Comparez les deux poids équivalents : lequel est le plus petit ?', conclusion: 'Le durcisseur a le plus petit poids équivalent : il en faut moins que de résine. 32 g est plausible.', options: [
      F('plus de 300 g, trois fois la masse de résine', 'Il en faudrait plus que de résine alors que son poids équivalent est plus petit.'),
      V('quelques dizaines de grammes', 'Poids équivalent trois fois plus petit : environ trois fois moins de durcisseur que de résine.'),
      F('moins de 1 g, comme un catalyseur', 'Le durcisseur est consommé par la réaction : sa masse n’est pas négligeable.'),
    ] },
    ver: 'Il faut autant d’équivalents d’hydrogène actif que d’équivalents d’époxy : frac(100|PEE) = frac(m|PEH), donc m = 100 × frac(PEH|PEE) = 100 × frac(60|190) ≈ 32 g. Le durcisseur a le plus petit poids équivalent : il en faut moins que de résine. Le résultat est plausible.',
    q2: 'Quel raisonnement justifie ce résultat ?',
    options: [
      V('Autant d’équivalents d’hydrogène actif que d’équivalents d’époxy', 'frac(100|190) ≈ 0,53 éq d’époxy, qui demandent 0,53 éq × 60 g·éq⁻¹ ≈ 32 g d’amine.'),
      F('Une masse de durcisseur égale à celle de la résine, en proportion 1 pour 1', 'Rien n’impose des masses égales : ce sont les équivalents qui doivent l’être.'),
      F('Une dose minimale, car le durcisseur agit comme un catalyseur', 'Il est consommé par la réaction : sa masse se calcule par la stœchiométrie.'),
    ] }),
  P({ id: 'rheo-val-un-point', domaine: D_RHE, niveau: 2, titre: 'Une seule mesure de viscosité suffit-elle ?', plausible: false,
    enonce: 'Deux peintures ont la même viscosité, 1,5 Pa·s, au viscosimètre à 100 s⁻¹ : l’une est épaissie par un HASE (rhéofluidifiant), l’autre par un HEUR (quasi newtonien). Un élève conclut : « Elles auront la même tenue en pot : leurs charges sédimenteront à la même vitesse. »',
    reperes: [['Gradient subi par le milieu autour d’un grain qui sédimente', 'de l’ordre de 0,01 à 1 s⁻¹'], ['Durée de stockage visée', 'plusieurs mois']],
    estimation: { q: 'Autour d’un grain qui sédimente, le gradient est très faible. Dans la peinture au HASE, quelle viscosité attend-on à ce gradient, comparée à 1,5 Pa·s ?', aide: 'Un produit rhéofluidifiant est d’autant plus visqueux que le gradient est faible.', conclusion: 'Aux très bas gradients, la peinture au HASE est bien plus visqueuse que celle au HEUR (environ 1,5 Pa·s) : « même tenue en pot » n’est pas plausible.', options: [
      F('égale à 1,5 Pa·s', '1,5 Pa·s est la valeur à 100 s⁻¹. Pour un produit rhéofluidifiant, elle ne vaut pas à un gradient mille fois plus faible.'),
      V('beaucoup plus grande, de l’ordre de plusieurs dizaines de Pa·s', 'Le réseau du HASE est quasi intact au repos : la viscosité aux très bas gradients dépasse largement sa valeur à 100 s⁻¹.'),
      F('beaucoup plus petite', 'Pour un produit rhéofluidifiant, la viscosité augmente quand le gradient diminue.'),
    ] },
    ver: 'La mesure à 100 s⁻¹ ne dit rien de la viscosité au repos. Un épaississant rhéofluidifiant (HASE) peut être bien plus visqueux qu’un épaississant quasi newtonien (HEUR) aux bas gradients, où se joue la sédimentation : les grains y tombent beaucoup plus lentement. Il faut mesurer à plusieurs gradients.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      F('La loi de Stokes ne s’applique pas aux charges d’une peinture', 'Elle s’applique à des grains lents dans un milieu visqueux : c’est le cas des charges dans un pot.'),
      V('La viscosité à 100 s⁻¹ n’est pas celle qui freine les grains', 'Les grains sollicitent le milieu à très bas gradient : seule la viscosité à ces gradients compte.'),
      F('La sédimentation dépend seulement de la masse volumique des grains', 'Elle dépend aussi de leur taille et de la viscosité du milieu (loi de Stokes).'),
    ] }),
  P({ id: 'rheo-val-defloc-optimum', domaine: D_RHE, niveau: 2, titre: 'Lire une courbe de défloculation', plausible: true,
    ...presenter({ contexte: 'Viscosité d’une suspension de ciment selon le dosage en dispersant :', liste: [['Dosage 0 %', '12 000 mPa·s'], ['Dosage 0,2 %', '1 500 mPa·s'], ['Dosage 0,4 %', '400 mPa·s'], ['Dosage 0,6 %', '420 mPa·s'], ['Dosage 1,0 %', '900 mPa·s']], suite: 'Un élève écrit : « Le dosage optimal est d’environ 0,5 %, là où la viscosité est la plus basse ; au-delà, elle remonte. »' }),
    reperes: [['Suspension défloculée', 'quelques centaines de mPa·s'], ['Dosages usuels en dispersant', 'de 0,1 % à 1 % de la masse de matière sèche']],
    estimation: { q: 'Où se situe le minimum de viscosité sur cette courbe ?', aide: 'Repérez les deux valeurs les plus basses de la liste.', conclusion: 'Le minimum se situe entre 0,4 et 0,6 % : le dosage annoncé (environ 0,5 %) est plausible.', options: [
      F('à 1,0 %, la dose la plus élevée', 'À 1,0 %, la viscosité (900 mPa·s) est plus du double du minimum.'),
      V('entre 0,4 % et 0,6 %', '400 et 420 mPa·s sont les deux plus basses valeurs : le minimum est dans cette zone.'),
      F('à 0,2 %, là où la baisse commence', 'À 0,2 %, la viscosité (1 500 mPa·s) est encore près de quatre fois le minimum.'),
    ] },
    ver: 'La viscosité diminue jusqu’à 0,4 % puis reste sur un palier avant de remonter : à 1,0 %, elle atteint 900 mPa·s. Le dosage optimal est voisin de 0,4 à 0,6 %, et un excès de dispersant est inutile, coûteux, voire nuisible.',
    q2: 'Quel raisonnement justifie ce choix ?',
    options: [
      V('Il correspond au minimum de viscosité ; plus de dispersant la fait remonter', 'Ici, de 400 à 900 mPa·s entre 0,4 % et 1,0 % : plus de dispersant dégrade la dispersion.'),
      F('Le dosage optimal est le plus élevé testé : plus de dispersant disperse toujours mieux', 'À 1,0 %, la viscosité est plus que doublée par rapport au minimum.'),
      F('Le dosage optimal est le plus faible qui fait déjà baisser nettement la viscosité, soit 0,2 %', 'À 0,2 %, 1 500 mPa·s restent près de quatre fois le minimum : la suspension est encore mal dispersée.'),
    ] }),
  P({ id: 'rheo-val-garnissant-brookfield', domaine: D_RHE, niveau: 2, titre: 'Quel viscosimètre pour le garnissant ?', plausible: false,
    enonce: 'Une peinture dépose un film trop mince au rouleau (mauvais garnissant). Un technicien écrit : « Je vais augmenter l’épaississant jusqu’à doubler la viscosité Brookfield à 10 tr/min : le film sera plus épais. »',
    reperes: [['Gradient sous un rouleau ou un pinceau', 'de 10³ à 10⁴ s⁻¹'], ['Gradient d’un Brookfield à 10 tr/min', 'quelques s⁻¹']],
    estimation: { q: 'Quel est l’ordre de grandeur du rapport entre le gradient sous le rouleau et celui du Brookfield ?', aide: 'Comparez 10³ à 10⁴ s⁻¹ avec quelques s⁻¹.', conclusion: 'Le gradient du Brookfield est environ mille fois plus faible que celui du rouleau : sa viscosité ne renseigne pas sur le film déposé, l’annonce n’est pas plausible.', options: [
      F('de l’ordre de 10', 'Un facteur 10 serait très en dessous de l’écart réel entre quelques s⁻¹ et des milliers de s⁻¹.'),
      F('du même ordre : les deux gradients sont comparables', 'Les deux situations sont séparées de plusieurs décades de gradient.'),
      V('de l’ordre de 1 000 ou plus', 'Quelques s⁻¹ contre plusieurs milliers de s⁻¹ : au moins trois décades d’écart.'),
    ] },
    ver: 'Le garnissant se joue sous le rouleau, à des milliers de s⁻¹ : c’est la viscosité au cône-plan ICI qu’il faut viser. Doubler la viscosité Brookfield avec un ASE peut ne presque rien changer à haut gradient, et gêner le tendu. Un épaississant associatif (HEUR) agit, lui, au cône-plan.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      V('Le garnissant se joue à haut gradient, pas au repos', 'Sous le rouleau, le gradient atteint des milliers de s⁻¹ : seule une mesure au cône-plan ICI renseigne sur le film déposé.'),
      F('Il faut au contraire baisser la viscosité pour épaissir le film', 'Une viscosité plus forte à haut gradient donne bien un film plus épais : c’est le gradient de la mesure qui est faux.'),
      F('Le Brookfield ne mesure que les liquides newtoniens comme l’eau', 'Le Brookfield mesure aussi les peintures ; il le fait simplement à bas gradient.'),
    ] }),
  P({ id: 'rheo-val-defloc-premier', domaine: D_RHE, niveau: 1, titre: 'Le flow point est-il la première mesure ?', plausible: false,
    ...presenter({ contexte: 'Défloculation d’un coulis de carbonate de calcium à 70 % d’extrait sec (Brookfield, 10 tr/min) :', liste: [['0 à 0,30 %', 'hors échelle'], ['0,35 %', '14 000 mPa·s'], ['0,45 %', '300 mPa·s'], ['0,65 %', '142 mPa·s'], ['0,85 %', '160 mPa·s'], ['1,20 %', '220 mPa·s']], suite: 'Un élève écrit : « Le flow point est à 0,35 %, là où le coulis commence à couler. »' }),
    reperes: [['Coulis défloculé à 70 % d’extrait sec', 'quelques centaines de mPa·s'], ['Hors échelle', 'la viscosité dépasse ce que le viscosimètre sait mesurer']],
    estimation: { q: 'À 0,35 %, le coulis vaut 14 000 mPa·s. Comparée au minimum de la courbe, sa viscosité est…', aide: 'Cherchez la valeur la plus basse du tableau et comparez-la à 14 000.', conclusion: 'À 0,35 %, la viscosité est une centaine de fois plus grande que le minimum : le coulis n’est pas défloculé, l’annonce n’est pas plausible.', options: [
      F('du même ordre que le minimum', '14 000 mPa·s contre 142 mPa·s au minimum : l’écart est très grand.'),
      V('environ cent fois plus grande', '14 000 / 142 ≈ 100 : le coulis est encore très épais.'),
      F('plus petite que le minimum', 'Le minimum est par définition la valeur la plus basse de la courbe.'),
    ] },
    ver: 'À 0,35 %, le coulis devient tout juste mesurable, mais sa viscosité (14 000 mPa·s) est encore cent fois plus forte que le minimum. Le flow point est le minimum de la courbe, vers 0,65 % (142 mPa·s) : c’est là que les grains sont défloculés.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      F('Il fallait choisir 1,20 %, la plus forte dose, pour être sûr de défloculer', 'À 1,20 %, la viscosité remonte (220 mPa·s) : le dispersant est en excès.'),
      V('Il prend la première dose mesurable au lieu du minimum de viscosité', 'Le flow point est le minimum de la courbe (142 mPa·s à 0,65 %), pas le moment où le coulis devient mesurable.'),
      F('Aucune erreur : un coulis qui coule est forcément au flow point', 'Couler ne suffit pas : à 0,35 %, la viscosité est encore très forte, la défloculation est loin d’être complète.'),
    ] }),
  P({ id: 'mou-val-dose', domaine: D_TENS, niveau: 2, titre: 'Dix fois plus de tensioactif : dix fois plus de mousse ?', plausible: false,
    enonce: 'Pour un shampooing, la tension superficielle cesse de baisser à partir de la CMC, voisine de 8 mmol·L⁻¹. Le shampooing contient 20 mmol·L⁻¹ de tensioactif. Un formulateur écrit : « Si je passe à 200 mmol·L⁻¹, soit dix fois plus, j’aurai dix fois plus de mousse. »',
    reperes: [['Tension superficielle de l’eau pure', '72 mN·m⁻¹'], ['Solution de SDS à la CMC', 'environ 38 mN·m⁻¹']],
    estimation: { q: 'Au-delà de la CMC, si l’on multiplie par 10 la concentration en tensioactif, la tension superficielle…', aide: 'La tension superficielle est fixée par les molécules isolées présentes à la surface. Leur nombre augmente-t-il encore après la CMC ?', conclusion: 'La tension superficielle ne baisse plus au-delà de la CMC : la mousse plafonne aussi, l’affirmation du formulateur n’est pas plausible.', options: [
      F('est divisée par 10', 'Une tension superficielle ne peut pas descendre à quelques mN·m⁻¹ avec un simple tensioactif : elle plafonne à une valeur de l’ordre de 30 à 40 mN·m⁻¹.'),
      V('ne change presque plus', 'Au-delà de la CMC, le tensioactif en plus forme des micelles ; les molécules isolées n’augmentent plus.'),
      F('augmente', 'Rien ne justifie une remontée de la tension superficielle quand on ajoute du tensioactif.'),
    ] },
    ver: 'Au-delà de la CMC, la concentration en monomères libres, donc la tension superficielle, ne varie presque plus : le tensioactif ajouté forme des micelles. La mousse atteint un palier ; elle ne croît pas proportionnellement. Pour en obtenir davantage ou la stabiliser, on ajoute plutôt un additif supermoussant.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      V('Passé la CMC, le tensioactif en plus forme des micelles, pas plus de mousse', 'Les monomères libres ne sont plus plus nombreux : la tension superficielle ne baisse plus, et la mousse plafonne.'),
      F('La mousse diminue quand on augmente la concentration en tensioactif au-delà de la CMC', 'Elle ne diminue pas : elle atteint un palier, sans croître proportionnellement.'),
      F('Les micelles se transforment en bulles, ce qui multiplie encore la mousse', 'Une micelle n’est pas une bulle de gaz : elle ne contient pas d’air et ne forme pas de mousse.'),
    ] }),
  P({ id: 'disp-val-angle-grand', domaine: D_DISP, niveau: 2, titre: 'Un angle de raccordement de 110°', plausible: false,
    enonce: 'On mesure un angle de raccordement θ = 110° pour une goutte d’encre à l’eau sur un film plastique. Un élève conclut : « L’angle est grand, donc l’encre s’étale très bien : le mouillage est excellent. »',
    reperes: [['Goutte d’eau sur du verre propre', 'θ d’environ 0° à 20°'], ['Goutte d’eau sur du téflon (PTFE)', 'θ d’environ 110°']],
    estimation: { q: 'Pour que l’encre s’étale bien sur le film, l’angle de raccordement doit être…', aide: 'Pensez à une goutte d’eau sur du verre propre (elle s’étale) et sur du téflon (elle perle).', conclusion: 'Un bon étalement correspond à un petit angle, pas à 110° : la conclusion de l’élève n’est pas plausible.', options: [
      F('grand, supérieur à 90°', 'Une goutte qui forme un grand angle reste bombée : elle perle.'),
      V('petit, proche de 0°', 'Un liquide qui s’étale forme un angle de raccordement faible.'),
      F('exactement 90°', 'À 90°, la goutte est en demi-sphère : ce n’est pas un étalement.'),
    ] },
    ver: 'Plus l’angle est grand, moins le liquide mouille : au-delà de 90°, la goutte reste bombée et perle. Avec 110°, l’encre ne mouille pas le film. Il faut abaisser la tension superficielle de l’encre (agent mouillant) ou traiter la surface (corona, plasma).',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('Il lit l’angle à l’envers : plus θ est grand, moins le liquide s’étale', 'Un liquide qui s’étale donne un petit angle de raccordement ; une goutte qui perle donne un grand angle.'),
      F('Il pense que l’angle de raccordement mesure l’étalement, donc plus il est grand mieux c’est', 'C’est le contraire : un grand angle correspond à une goutte bombée, donc à un mauvais mouillage.'),
      F('Il confond l’angle de raccordement et la tension superficielle de l’encre', 'Ce sont deux grandeurs différentes : l’angle dépend du couple liquide–support. Son erreur porte sur le sens de lecture de l’angle.'),
    ] }),
  P({ id: 'pfac-iso-extrapolation', domaine: D_PLANS, niveau: 3, titre: 'Optimum lu hors du domaine d’étude', plausible: false,
    ...presenter({ contexte: 'Plan 2² du flan (recette et température codées de −1 à +1 ; 75 °C = −1, 102 °C = +1). Un logiciel prolonge la carte des courbes isoréponses de la note du jury au-delà du domaine d’étude.', suite: 'Un élève y lit la note maximale à la température codée +1,6, soit environ 110 °C, et recommande de travailler à cette température.' }),
    reperes: [['Un flan', 'cuit en général entre 70 °C et 100 °C ; au-delà, la crème risque de coaguler'], ['Hypothèses du modèle', 'surface lisse, mais établie uniquement entre les niveaux testés']],
    estimation: { q: 'Les essais ont été faits entre 75 °C et 102 °C. À 110 °C, la validité de la prévision du modèle est…', aide: 'Peut-on affirmer ce que fait le flan à une température où l’on n’a jamais cuisiné ?', conclusion: 'À 110 °C, aucune mesure n’a été faite : la prévision est une extrapolation, sans garantie. La recommandation n’est pas plausible sans essai de confirmation.', options: [
      V('inconnue : aucune mesure n’y a été faite', 'Le modèle n’est validé que là où l’on a mesuré ; au-delà, c’est une extrapolation.'),
      F('garantie, car le modèle est une courbe continue qui se prolonge', 'Une courbe peut être prolongée mathématiquement, sans que le flan réel suive.'),
      F('garantie, car 110 °C est proche de 102 °C, la limite du domaine', 'Proche ne veut pas dire valide : un changement de comportement (coagulation) peut apparaître juste au-delà.'),
    ] },
    ver: 'Les essais n’ont été réalisés qu’entre 75 °C et 102 °C. À 110 °C, on extrapole : rien ne garantit que le modèle reste valable (le flan peut, par exemple, trop cuire). La température recommandée doit rester dans le domaine d’étude, ou être vérifiée par un essai de confirmation.',
    q2: 'Quelle est l’erreur de raisonnement ?',
    options: [
      V('il utilise le modèle hors du domaine où les essais ont été faits', 'Le modèle n’est validé que là où l’on a mesuré. Au-delà, c’est une extrapolation, non garantie.'),
      F('il se trompe de conversion : +1,6 ne correspond pas à 110 °C', 'Sa conversion est correcte : 88,5 + 1,6 × 13,5 ≈ 110 °C. L’erreur est ailleurs.'),
      F('il oublie que la note maximale se trouve toujours au centre du domaine', 'Aucune règle ne place le maximum au centre : il peut être au bord du domaine ou à l’intérieur.'),
    ] }),
];

// ──────────────────────────────────────────────── S'APP : comprendre une situation ────────────────────────────────────────────────
// Format de AtelierSituationsBanque.js : { id, domaine, niveau, titre, construire }.
const HANSEN_POLY = { dD: 16.0, dP: 9.0, dH: 8.0, R0: 6.0 };
const SOLVANTS = [
  { nom: 'l’acétone', lib: 'Acétone', dD: 15.5, dP: 10.4, dH: 7.0, Teb: 56 },
  { nom: 'l’éthanol', lib: 'Éthanol', dD: 15.8, dP: 8.8, dH: 19.4, Teb: 78 },
  { nom: 'le toluène', lib: 'Toluène', dD: 18.0, dP: 1.4, dH: 2.0, Teb: 111 },
  { nom: 'l’acétate d’éthyle', lib: 'Acétate d’éthyle', dD: 15.8, dP: 5.3, dH: 7.2, Teb: 77 },
];
export const raHansen = (s) => Math.sqrt(4 * (s.dD - HANSEN_POLY.dD) ** 2 + (s.dP - HANSEN_POLY.dP) ** 2 + (s.dH - HANSEN_POLY.dH) ** 2);

const COV_FORMULES = [
  { article: 'une', produit: 'peinture glycéro', lignes: [['Résine alkyde', 38], ['White spirit', 30], ['Dioxyde de titane', 25], ['Siccatifs et additifs non volatils', 7]], cov: 30 },
  { article: 'une', produit: 'peinture acrylique en phase aqueuse', lignes: [['Eau', 42], ['Liant acrylique (extrait sec)', 30], ['Pigments et charges', 22], ['Éther de glycol (coalescent)', 4], ['Additifs non volatils', 2]], cov: 4 },
  { article: 'un', produit: 'vernis cellulosique', lignes: [['Nitrocellulose', 35], ['Xylène', 40], ['Acétate de butyle', 20], ['Plastifiant non volatil', 5]], cov: 60 },
];

export const BTSB_SIT = [
  {
    id: 'for-hansen-sapp-donnees', domaine: D_FOR, niveau: 2, titre: 'Hansen : quelles données pour savoir si un solvant dissout un polymère ?',
    construire: () => {
      const s = tire(SOLVANTS), ra = raHansen(s), red = ra / HANSEN_POLY.R0, dedans = red < 1;
      const lig = (nom, o) => [nom, nb(o.dD, 1), nb(o.dP, 1), nb(o.dH, 1), o.Teb != null ? `${o.Teb} °C` : '—'];
      return {
        enonce: `On veut savoir si ${s.nom} dissout un polymère, de rayon de solubilité R₀ = ${nb(HANSEN_POLY.R0, 1)} MPa^½. La distance de Hansen est Ra² = 4 (ΔδD)² + (ΔδP)² + (ΔδH)², où Δ désigne l’écart entre le solvant et le polymère. Paramètres en MPa^½ :`,
        tableau: { entetes: ['Substance', 'δD', 'δP', 'δH', 'T d’ébullition'], lignes: [lig('Polymère', HANSEN_POLY), lig(s.lib, s)] },
        etapes: [
          { id: 'quoi', titre: 'Ce qu’il faut déterminer', q: 'Pour savoir si le solvant dissout le polymère, que faut-il comparer ?',
            aide: 'Le polymère est représenté par une sphère de solubilité, de centre ses paramètres et de rayon R₀.',
            o: [V('La distance Ra entre le solvant et le centre de la sphère, à comparer à R₀', 'Un solvant dissout le polymère s’il est dans la sphère de solubilité, donc si sa distance Ra au centre est inférieure à R₀ (RED = Ra / R₀ < 1).'),
              F('Les températures d’ébullition du solvant et du polymère, qui renseignent sur leur volatilité', 'La température d’ébullition renseigne sur la volatilité, pas sur la solubilité.'),
              F('La moyenne des trois paramètres du solvant, qu’on compare au rayon R₀ de la sphère', 'Les trois paramètres décrivent trois types d’interactions : on ne les moyenne pas, on mesure la distance au polymère.')] },
          { id: 'donnees', titre: 'Les données utiles', q: 'Quelles données du tableau faut-il utiliser ?',
            aide: 'Ra mesure l’écart entre deux jeux de paramètres. Quelles colonnes servent à le calculer ?',
            o: [V('δD, δP et δH du polymère et du solvant, et le rayon R₀', 'Ra se calcule à partir des trois écarts de paramètres ; R₀ sert à conclure.'),
              F('δD, δP et δH du solvant, et sa température d’ébullition', 'La température d’ébullition ne figure pas dans Ra, et il manque les paramètres du polymère.'),
              F('Seulement δH du solvant et du polymère, car la liaison hydrogène domine', 'Les trois paramètres interviennent dans Ra : on ne peut pas en ignorer deux.')] },
          { id: 'ra', titre: 'La distance Ra', q: 'Calculer Ra.', aide: 'Calcule 4 (ΔδD)² + (ΔδP)² + (ΔδH)², puis prends la racine carrée.',
            type: 'saisie', champs: [{ id: 'ra', lib: 'Ra', u: 'MPa^½', vrai: ra, tol: 0.05 }],
            expl: `Ra² = 4 × (${nb(s.dD - HANSEN_POLY.dD, 1)})² + (${nb(s.dP - HANSEN_POLY.dP, 1)})² + (${nb(s.dH - HANSEN_POLY.dH, 1)})² = ${nb(ra * ra, 1)}, donc Ra ≈ ${nb(ra, 1)} MPa^½.` },
          { id: 'concl', titre: 'La conclusion', q: 'Que conclure avec ce résultat ?', aide: 'Compare Ra à R₀ : RED = Ra / R₀.',
            o: [V(dedans ? 'Le solvant est dans la sphère (RED < 1) : bon solvant probable' : 'Le solvant est hors de la sphère (RED > 1) : mauvais solvant probable', `RED = ${nb(ra, 1)} / ${nb(HANSEN_POLY.R0, 1)} ≈ ${nb(red, 2)}, ${dedans ? 'inférieur' : 'supérieur'} à 1.`),
              F(dedans ? 'Le solvant est hors de la sphère (RED > 1) : mauvais solvant probable' : 'Le solvant est dans la sphère (RED < 1) : bon solvant probable', `C’est l’inverse : RED ≈ ${nb(red, 2)}.`),
              F('On ne peut rien conclure sans connaître la température d’utilisation du solvant', 'Le critère RED < 1 suffit pour conclure à l’échelle de ce modèle.')] },
        ],
        retenir: ['Pour décider si un solvant dissout un polymère : calculer la distance de Hansen Ra entre leurs jeux (δD, δP, δH), puis RED = Ra / R₀. RED < 1 : le solvant est dans la sphère de solubilité.'],
      };
    },
  },
  {
    id: 'for-cov-sapp-formule', domaine: D_FOR, niveau: 2, titre: 'Taux de COV d’un produit formulé : quels constituants compter ?',
    construire: () => {
      const f = tire(COV_FORMULES);
      return {
        enonce: `Voici la composition d’${f.article === 'une' ? 'une' : 'un'} ${f.produit}, pour 100 g de produit. On cherche son taux de COV (composés organiques volatils), en grammes de COV pour 100 g de produit.`,
        tableau: { entetes: ['Constituant', 'Masse (g)'], lignes: f.lignes.map(([n, m]) => [n, nb(m)]) },
        etapes: [
          { id: 'qui', titre: 'Les constituants à compter', q: 'Quels constituants comptent dans le taux de COV ?', aide: 'COV : composé organique volatil. Les deux mots comptent : organique, et volatil (il s’évapore).',
            o: [V('Les composés organiques qui s’évaporent : solvants, coalescents volatils', 'Un COV est à la fois organique et volatil.'),
              F('Tout ce qui s’évapore pendant le séchage, y compris l’eau contenue dans le produit', 'L’eau s’évapore mais n’est pas un composé organique : elle ne compte pas.'),
              F('Tous les composés organiques du produit, y compris la résine ou le liant', 'La résine et le liant sont organiques mais non volatils : ils restent dans le film.')] },
          { id: 'calc', titre: 'Le taux de COV', q: 'Calculer la masse de COV pour 100 g de produit.', aide: 'Additionne les masses des seuls constituants organiques et volatils.',
            type: 'saisie', champs: [{ id: 'cov', lib: 'Taux de COV', u: 'g pour 100 g', vrai: f.cov, tol: 0.05 }],
            expl: `Seuls les constituants organiques et volatils comptent : ${f.cov} g pour 100 g de produit, soit ${f.cov} % en masse.` },
        ],
        retenir: ['Le taux de COV compte les composés organiques volatils (solvants organiques, coalescents) : ni l’eau, qui s’évapore sans être organique, ni la résine ou le liant, organiques mais non volatils.'],
      };
    },
  },
  {
    id: 'sec-sapp-durcisseur', domaine: D_SEC, niveau: 2, titre: 'Vernis époxy bicomposant : quelle masse de durcisseur ?',
    construire: () => {
      const pee = tire([180, 190, 210]), peh = tire([50, 60, 80]), M = tire([200, 250, 500]), m = M * peh / pee;
      const visc = tire(['0,8', '1,2', '1,5']), pot = tire([30, 40, 60]);
      return {
        enonce: `Un vernis époxy bicomposant associe une résine époxy et un durcisseur amine. On prépare ${M} g de résine. Données des fiches techniques : résine, poids équivalent époxy PEE = ${pee} g·éq⁻¹ ; durcisseur, poids équivalent hydrogène actif PEH = ${peh} g·éq⁻¹, viscosité ${visc} Pa·s, durée pratique d’utilisation du mélange ${pot} min.`,
        etapes: [
          { id: 'regle', titre: 'La règle de dosage', q: 'Quelle condition fixe la quantité de durcisseur ?', aide: 'Chaque groupe époxy doit trouver un hydrogène actif de l’amine pour réagir.',
            o: [V('Autant d’équivalents d’hydrogène actif que d’équivalents d’époxy', 'La réaction consomme un hydrogène actif par groupe époxy : la stœchiométrie fixe la masse de durcisseur.'),
              F('Autant de masse de durcisseur que de masse de résine', 'Les poids équivalents sont différents : à masses égales, on n’a pas le même nombre d’équivalents.'),
              F('Un faible pourcentage de la masse de résine, comme pour un catalyseur', 'Le durcisseur est un réactif consommé, pas un catalyseur : sa quantité est stœchiométrique.')] },
          { id: 'donnees', titre: 'Les données utiles', q: 'Quelles données utiliser pour calculer la masse de durcisseur ?', aide: 'Cherche ce qui sert à compter les équivalents de chaque composant.',
            o: [V('PEE, PEH et la masse de résine', 'Les poids équivalents donnent le nombre d’équivalents de chaque composant ; la masse de résine fixe la quantité à traiter.'),
              F('PEE, PEH et la viscosité du durcisseur', 'La viscosité sert à la mise en œuvre, pas au dosage stœchiométrique.'),
              F('PEH, la masse de résine et la durée pratique d’utilisation', 'Il manque PEE, et la durée pratique d’utilisation ne joue pas dans le dosage.')] },
          { id: 'masse', titre: 'La masse de durcisseur', q: 'Calculer la masse de durcisseur à peser.', aide: 'Nombre d’équivalents d’époxy = masse de résine / PEE. La masse de durcisseur = ce nombre × PEH.',
            type: 'saisie', champs: [{ id: 'm', lib: 'Masse de durcisseur', u: 'g', vrai: m, tol: 0.05 }],
            expl: `${M} / ${pee} = ${nb(M / pee, 3)} éq d’époxy ; m(durcisseur) = ${nb(M / pee, 3)} × ${peh} ≈ ${nb(m, 1)} g.` },
        ],
        retenir: ['Dosage d’un bicomposant : autant d’équivalents de durcisseur que de résine. m(durcisseur) = m(résine) × PEH / PEE.'],
      };
    },
  },
  // ───────────── Couleur (BTS, chapitre « Aspect ») : sims 247, 248, 249 et 299 ─────────────
  {
    id: 'lab-sapp-tolerance', domaine: D_COUL_LAB, niveau: 2, titre: 'Un lot de peinture est-il dans la tolérance de couleur ?',
    construire: () => {
      const [Lc, ac, bc] = tire([[45, 7, -24], [60, 32, 18], [35, -18, 12], [70, -25, 35], [50, 45, 25], [55, 20, -30]]);
      let dL, da, db, dE, tol;
      do { dL = tire([-2, -1, 1, 2, 3]); da = tire([-3, -2, 2, 3, 4]); db = tire([-3, -2, 2, 3, 4]); tol = tire([2, 3]); dE = Math.sqrt(dL * dL + da * da + db * db); } while (Math.abs(dE - tol) < 0.4);
      const ok = dE <= tol, sg = (n) => (n < 0 ? '−' : '') + Math.abs(n);
      return {
        enonce: `Un laboratoire contrôle la couleur d’un lot de peinture. Le cahier des charges impose ΔE*ab ≤ ${nb(tol, 1)} entre le lot et la couleur cible. On admet que la mesure est faite dans les mêmes conditions (même éclairage, même géométrie) pour la cible et pour le lot.`,
        tableau: { entetes: ['', 'L*', 'a*', 'b*'], lignes: [['Cible', sg(Lc), sg(ac), sg(bc)], ['Lot', sg(Lc + dL), sg(ac + da), sg(bc + db)]] },
        etapes: [
          { id: 'formule', titre: 'Le critère à calculer', q: 'Quelle grandeur faut-il calculer pour comparer le lot à la cible ?', aide: 'Les trois coordonnées L*, a* et b* décrivent la couleur ; l’écart total tient compte des trois.',
            o: [F('La différence entre les deux valeurs de L*, car la luminosité domine', 'Le critère ΔE*ab tient compte des trois coordonnées, pas seulement de L*.'),
              V('ΔE*ab, racine carrée de la somme des carrés des trois écarts', 'ΔE*ab = √(ΔL*² + Δa*² + Δb*²) : les trois écarts se combinent comme les côtés d’un triangle dans l’espace L*a*b*.'),
              F('La somme des trois écarts ΔL* + Δa* + Δb*', 'Les écarts de signes opposés se compenseraient : il faut additionner leurs carrés, puis prendre la racine.')] },
          { id: 'calc', titre: 'L’écart ΔE*ab', q: 'Calculer ΔE*ab entre le lot et la cible.', aide: 'Calcule ΔL*, Δa* et Δb* (lot moins cible), additionne leurs carrés, puis prends la racine carrée.',
            type: 'saisie', champs: [{ id: 'de', lib: 'ΔE*ab', u: '', vrai: dE, tol: 0.05 }],
            expl: `ΔL* = ${sg(dL)}, Δa* = ${sg(da)}, Δb* = ${sg(db)} ; ΔE*ab = √(${dL * dL} + ${da * da} + ${db * db}) = √${dL * dL + da * da + db * db} ≈ ${nb(dE, 1)}.` },
          { id: 'concl', titre: 'La conclusion', q: 'Que conclure vis-à-vis du cahier des charges ?', aide: `Compare ΔE*ab ≈ ${nb(dE, 1)} à la tolérance ${nb(tol, 1)}.`,
            o: [V(ok ? `Le lot est conforme : ${nb(dE, 1)} est inférieur à ${nb(tol, 1)}` : `Le lot est refusé : ${nb(dE, 1)} dépasse ${nb(tol, 1)}`, `ΔE*ab ≈ ${nb(dE, 1)} ${ok ? '≤' : '>'} ${nb(tol, 1)}.`),
              F(ok ? `Le lot est refusé : un écart de ${nb(dE, 1)} est déjà visible` : `Le lot est conforme : la couleur est presque identique`, `C’est l’inverse : on compare ΔE*ab = ${nb(dE, 1)} à la tolérance ${nb(tol, 1)}, pas à l’impression visuelle.`),
              F('On ne peut pas conclure sans connaître la teinte du lot', 'Le critère ΔE*ab ≤ tolérance suffit pour décider : il mesure déjà l’écart de teinte, de luminosité et de saturation.')] },
        ],
        retenir: ['ΔE*ab = √(ΔL*² + Δa*² + Δb*²) : on additionne les carrés des écarts, jamais les écarts eux-mêmes.', 'Un lot est conforme si ΔE*ab est inférieur ou égal à la tolérance du cahier des charges.'],
      };
    },
  },
  {
    id: 'xyy-sapp-purete', domaine: D_COUL_XYY, niveau: 2, titre: 'Pureté d’une couleur et pigment à ajouter',
    construire: () => {
      const LONG_WD = { 480: 0.30, 520: 0.56, 580: 0.25, 600: 0.32 };   // distances W → D relevées sur le diagramme CIE 1931 (blanc D65, lieu spectral)
      const lam = tire([480, 520, 580, 600]), WD = LONG_WD[lam], p = tire([0.3, 0.4, 0.5, 0.6, 0.7]);
      const WP = Number((p * WD).toFixed(2)), pur = WP / WD;
      return {
        enonce: `Sur le diagramme de chromaticité CIE 1931, on repère une couleur P de peinture. Le blanc de référence est noté W. La droite WP prolongée coupe le lieu spectral au point D, qui correspond à la longueur d’onde dominante ${lam}${' '}nm. Les distances relevées sur le diagramme sont données ci-dessous.`,
        tableau: { entetes: ['Segment', 'Longueur sur le diagramme'], lignes: [['W → P', nb(WP, 2)], ['W → D', nb(WD, 2)]] },
        etapes: [
          { id: 'domi', titre: 'Longueur d’onde dominante', q: `Que signifie « longueur d’onde dominante ${lam}${' '}nm » pour la couleur P ?`, aide: 'Le point D est situé sur le lieu spectral, là où la droite WP le rencontre.',
            o: [F('P est un mélange de toutes les longueurs d’onde à poids égal', 'Un tel mélange serait proche du blanc W ; la longueur d’onde dominante désigne la teinte.'),
              F(`P ne contient que de la lumière de ${lam}${' '}nm`, 'Ce serait le cas d’un point D lui-même, sur le lieu spectral : P est à l’intérieur du diagramme.'),
              V(`P est une lumière de ${lam}${' '}nm mélangée à du blanc`, 'P se situe sur le segment WD : c’est un mélange de blanc W et de la lumière monochromatique D.')] },
          { id: 'purete', titre: 'La pureté d’excitation', q: 'Calculer la pureté d’excitation de P, rapport entre WP et WD.', aide: 'Pureté = WP / WD : 0 au blanc, 1 sur le lieu spectral.',
            type: 'saisie', champs: [{ id: 'pur', lib: 'Pureté', u: '', vrai: pur, tol: 0.06 }],
            expl: `Pureté = WP / WD = ${nb(WP, 2)} / ${nb(WD, 2)} ≈ ${nb(pur, 2)}.` },
          { id: 'deplacer', titre: 'Rendre la couleur plus saturée', q: 'Un client veut la même teinte, mais plus saturée. Que faire sur le diagramme ?', aide: 'Plus la couleur est pure, plus elle est proche du lieu spectral.',
            o: [V('Déplacer P le long de WD, en s’éloignant du blanc vers D', 'On garde la même droite (même teinte) et on augmente la pureté : en pratique, plus de pigment et moins de blanc.'),
              F('Déplacer P vers W, pour se rapprocher du blanc de référence', 'Ce serait diminuer la pureté : la couleur deviendrait plus pâle.'),
              F(`Changer la longueur d’onde dominante pour passer à ${lam < 550 ? lam + 60 : lam - 60}${' '}nm`, 'Changer de longueur d’onde dominante change la teinte, alors que le client la veut identique.')] },
        ],
        retenir: ['Longueur d’onde dominante = teinte ; pureté = WP / WD = éloignement du blanc vers le lieu spectral.', 'À teinte constante, une couleur plus saturée s’éloigne du blanc le long de la droite WD.'],
      };
    },
  },
  {
    id: 'mtm-sapp-eclairage', domaine: D_COUL_MTM, niveau: 2, titre: 'Deux pièces assorties au labo, pas en magasin',
    construire: () => {
      const dD = tire([0.5, 0.8, 1.0]), dA = tire([3.5, 4.2, 5.1, 6.0]), diff = Number((dA - dD).toFixed(1));
      return {
        enonce: `Un fabricant assortit une coque en plastique et une pièce peinte. Sous la lumière du jour normalisée (illuminant D65), un spectrocolorimètre mesure un écart de couleur très faible. Sous une lampe à incandescence (illuminant A), l’écart devient visible. Les deux pièces n’ont pas la même composition en pigments. Les écarts ΔE*ab mesurés sont :`,
        tableau: { entetes: ['Éclairage', 'ΔE*ab entre les deux pièces'], lignes: [['Lumière du jour (D65)', nb(dD, 1)], ['Lampe à incandescence (A)', nb(dA, 1)]] },
        etapes: [
          { id: 'phen', titre: 'Le phénomène', q: 'Comment appelle-t-on le fait que deux couleurs paraissent identiques sous un éclairage et différentes sous un autre ?', aide: 'Les deux pièces ont des pigments différents, donc des courbes de réflectance différentes.',
            o: [F('Le contraste simultané', 'Il décrit l’influence des couleurs voisines sur la perception, pas l’effet d’un changement d’éclairage.'),
              V('Le métamérisme', 'Deux couleurs de réflectances différentes peuvent donner la même couleur sous un éclairage et pas sous un autre.'),
              F('La fluorescence', 'La fluorescence est une réémission de lumière par le matériau, qui n’explique pas ce changement selon l’éclairage.')] },
          { id: 'diff', titre: 'L’écart supplémentaire', q: 'De combien l’écart ΔE*ab augmente-t-il quand on passe de la lumière du jour à la lampe à incandescence ?', aide: 'Soustrais l’écart sous D65 à l’écart sous A.',
            type: 'saisie', champs: [{ id: 'diff', lib: 'Augmentation de ΔE*ab', u: '', vrai: diff, tol: 0.05 }],
            expl: `${nb(dA, 1)} − ${nb(dD, 1)} = ${nb(diff, 1)}.` },
          { id: 'prat', titre: 'La bonne pratique', q: 'Comment éviter la mauvaise surprise chez le client ?', aide: 'Le client regardera la pièce sous plusieurs éclairages : lumière du jour, éclairage de magasin, lampe domestique.',
            o: [F('Contrôler la couleur uniquement sous D65, l’éclairage de référence normalisé', 'Sous D65 seul, le défaut reste invisible : c’est exactement le piège du métamérisme.'),
              F('Choisir un spectrocolorimètre plus précis sous D65', 'Plus de précision sous D65 ne révèle rien sur l’écart sous un autre éclairage.'),
              V('Contrôler sous plusieurs éclairages et rapprocher les pigments', 'Un contrôle sous D65 et A révèle le métamérisme ; des pigments proches donnent des réflectances proches, donc moins de métamérisme.')] },
        ],
        retenir: ['Le métamérisme : même couleur sous un éclairage, couleurs différentes sous un autre, car les réflectances diffèrent.', 'On contrôle sous plusieurs éclairages (D65 et A au minimum), pas sous un seul.'],
      };
    },
  },
  {
    id: 'ads-sapp-filtres', domaine: D_COUL_ADS, niveau: 2, titre: 'Deux filtres colorés l’un derrière l’autre',
    construire: () => {
      const paire = tire([['jaune', 'cyan', 'vert', 'bleu', 'rouge'], ['jaune', 'magenta', 'rouge', 'bleu', 'vert'], ['cyan', 'magenta', 'bleu', 'rouge', 'vert']]);
      const [f1, f2, res, abs1] = paire, T1 = tire([0.8, 0.7, 0.6]), T2 = tire([0.9, 0.5, 0.4]), Tt = Number((T1 * T2).toFixed(2));
      const art = (c) => (c === 'rouge' ? 'le rouge' : c === 'vert' ? 'le vert' : 'le bleu');
      return {
        enonce: `Une lampe blanche éclaire successivement un filtre ${f1} puis un filtre ${f2}. À la longueur d’onde de la couleur qui traverse les deux filtres, leurs transmittances valent T₁ = ${nb(T1, 2)} et T₂ = ${nb(T2, 2)}. On néglige les réflexions sur les faces des filtres.`,
        etapes: [
          { id: 'couleur', titre: 'La couleur obtenue', q: `Quelle couleur de lumière sort de l’ensemble des deux filtres ${f1} et ${f2} ?`, aide: 'Un filtre ne laisse passer que sa couleur et ses voisines : le jaune laisse passer le vert et le rouge, le cyan le bleu et le vert, le magenta le bleu et le rouge.',
            o: [F(`${art(abs1)[0].toUpperCase() + art(abs1).slice(1)}`, `${art(abs1)[0].toUpperCase() + art(abs1).slice(1)} est arrêté par l’un des deux filtres, donc il ne ressort pas.`),
              V(`${art(res)[0].toUpperCase() + art(res).slice(1)}`, `C’est la seule des trois couleurs de base que les deux filtres laissent passer : un filtre ${f1} et un filtre ${f2} absorbent chacun une couleur différente.`),
              F('Du blanc', 'Chaque filtre soustrait une partie du spectre : l’ensemble ne laisse passer qu’une seule couleur.')] },
          { id: 'trans', titre: 'La transmittance totale', q: 'Calculer la transmittance T de l’ensemble des deux filtres pour cette couleur.', aide: 'La lumière traverse les deux filtres l’un après l’autre : T = T₁ × T₂.',
            type: 'saisie', champs: [{ id: 'T', lib: 'T', u: '', vrai: T1 * T2, tol: 0.06 }],
            expl: `T = T₁ × T₂ = ${nb(T1, 2)} × ${nb(T2, 2)} ≈ ${nb(Tt, 2)}.` },
          { id: 'absorb', titre: 'Absorbance et transmittance', q: 'Pour deux filtres en série, quelle règle est correcte ?', aide: 'L’absorbance est A = −log₁₀(T) : un logarithme transforme un produit en somme.',
            o: [F('Les transmittances s’additionnent et les absorbances se multiplient entre elles', 'C’est l’inverse de la règle correcte.'),
              F('Les absorbances et les transmittances s’additionnent', 'Seules les absorbances s’additionnent ; les transmittances se multiplient.'),
              V('Les transmittances se multiplient, les absorbances s’additionnent', 'T = T₁ × T₂ et A = A₁ + A₂, puisque A = −log₁₀(T).')] },
        ],
        retenir: ['Deux filtres en série : T = T₁ × T₂ et A = A₁ + A₂ (A = −log₁₀ T).', 'Un filtre jaune et un filtre cyan en série ne laissent passer que le vert : chaque filtre soustrait une couleur.'],
      };
    },
  },
  {
    id: 'chro-sapp-indicateur', domaine: D_CHRO, niveau: 2, titre: 'Un indicateur coloré : le 4-nitrophénol',
    construire: () => {
      const l = tire([0.5, 1.0, 2.0]), c = tire([1, 1.5, 2, 2.5]), A = 18000 * l * c * 1e-5, A2 = Number(A.toPrecision(2));
      return {
        enonce: `En milieu basique, le 4-nitrophénol devient l’ion 4-nitrophénolate, jaune. On mesure son spectre UV-visible : maximum d’absorption à 400 nm, ε = 18 000 L·mol⁻¹·cm⁻¹. La solution étudiée a pour concentration c = ${nb(c, c % 1 ? 1 : 0)}·10⁻⁵ mol/L dans une cuve de longueur ${nb(l, 1)} cm. Le 4-nitrophénol seul absorbe à 317 nm.`,
        etapes: [
          { id: 'lumiere', titre: 'Lumière absorbée', q: 'Quelle lumière l’ion 4-nitrophénolate absorbe-t-il surtout ?', aide: 'La solution est jaune : la couleur perçue est la complémentaire de la couleur absorbée.',
            o: [F('jaune, car la solution est jaune', 'Une solution jaune transmet le jaune : elle absorbe sa complémentaire, la lumière bleu-violet.'),
              V('bleu-violet, vers 400 nm', 'La complémentaire du jaune est le bleu : la bande est vers 400 nm.'),
              F('rouge, car 400 nm est proche du rouge', '400 nm correspond au violet, loin du rouge (vers 700 nm).')] },
          { id: 'absorbance', titre: 'Absorbance', q: 'Calculer l’absorbance A de la solution au maximum.', aide: 'A = ε × l × c, avec c en mol/L.',
            type: 'saisie', champs: [{ id: 'A', lib: 'A', u: '', vrai: A2, tol: 0.05 }],
            expl: `A = 18 000 × ${nb(l, 1)} × ${nb(c, c % 1 ? 1 : 0)}·10⁻⁵ = ${nb(A, 2)}.` },
          { id: 'effet', titre: 'Effet observé', q: 'Du 4-nitrophénol (317 nm) à l’ion (400 nm), la bande subit un effet…', aide: 'Comparez les deux longueurs d’onde du maximum.',
            o: [F('hypsochrome', 'Un effet hypsochrome est un déplacement vers les petites longueurs d’onde : 400 nm est plus grand que 317 nm.'),
              V('bathochrome', 'λmax augmente de 317 à 400 nm : effet bathochrome, la solution devient jaune.'),
              F('hypochrome', 'Hypochrome concerne l’intensité (ε diminue), pas le déplacement de la bande.')] },
        ],
        retenir: ['Couleur perçue = complémentaire de la couleur absorbée.', 'A = ε·l·c ; effet bathochrome = λmax qui augmente.'],
      };
    },
  },
  {
    id: 'frx-sapp-element', domaine: 'Fluorescence X : de la lacune à la raie de l’élément', niveau: 2, titre: 'Identifier un élément par sa raie Kα',
    construire: () => {
      const T = [['calcium', 'Ca', 3.69, 4.04, 0.35], ['titane', 'Ti', 4.51, 4.97, 0.46], ['chrome', 'Cr', 5.41, 5.99, 0.58], ['fer', 'Fe', 6.40, 7.11, 0.71], ['nickel', 'Ni', 7.48, 8.33, 0.85], ['cuivre', 'Cu', 8.05, 8.98, 0.93]];
      const [nom, sym, Ka, EK, EL] = tire(T), autres = T.filter(x => x[1] !== sym).sort((a, b) => Math.abs(a[2] - Ka) - Math.abs(b[2] - Ka)).slice(0, 2);
      return {
        enonce: `Un échantillon inconnu est irradié par des rayons X. Ses énergies de liaison sont E_K = ${nb(EK, 2)} keV (couche K) et E_L = ${nb(EL, 2)} keV (couche L). Raies Kα tabulées (keV) : ${T.map(x => x[1] + ' ' + nb(x[2], 2)).join(' ; ')}.`,
        etapes: [
          { id: 'ka', titre: 'Énergie de la raie', q: 'Calculer l’énergie de la raie Kα émise quand un électron L comble la lacune K, en keV.', aide: 'E(Kα) = E_K − E_L.',
            type: 'saisie', champs: [{ id: 'ka', lib: 'E(Kα)', u: 'keV', vrai: Number((EK - EL).toFixed(2)), tol: 0.05 }],
            expl: `E(Kα) = ${nb(EK, 2)} − ${nb(EL, 2)} = ${nb(EK - EL, 2)} keV.` },
          { id: 'attribution', titre: 'Attribution', q: `La raie vaut ${nb(EK - EL, 2)} keV. De quel élément s’agit-il ?`, aide: 'Comparez avec les raies Kα tabulées.',
            o: [F(`${autres[0][0]} (${autres[0][1]}), dont la raie Kα est à ${nb(autres[0][2], 2)} keV`, 'Cette valeur tabulée est différente de la raie calculée.'),
              V(`${nom} (${sym}), raie Kα à ${nb(Ka, 2)} keV`, 'La raie calculée coïncide avec la valeur tabulée de cet élément.'),
              F(`${autres[1][0]} (${autres[1][1]}), dont la raie Kα est à ${nb(autres[1][2], 2)} keV`, 'Cette valeur tabulée est différente de la raie calculée.')] },
        ],
        retenir: ['E(Kα) = E_K − E_L : l’énergie de la raie est une signature de l’élément.', 'La hauteur du pic, elle, renseigne sur la teneur.'],
      };
    },
  },
  {
    id: 'flm-sapp-excites', domaine: 'Atomes dans une flamme : émission et absorption atomiques', niveau: 2, titre: 'Peut-on doser cet élément par émission de flamme ?',
    construire: () => {
      const T = [['sodium', 'Na', 589.0, 1], ['lithium', 'Li', 670.8, 1], ['potassium', 'K', 766.5, 1], ['cuivre', 'Cu', 324.8, 0], ['magnésium', 'Mg', 285.2, 0]];
      const [nom, sym, lam, ok] = tire(T), E = 1240 / lam;
      return {
        enonce: `Dans une flamme à 2 500 K, on veut doser le ${nom} (${sym}) par émission. Sa raie de résonance est à ${nb(lam, 1)} nm. Constante : h·c = 1240 eV·nm.`,
        etapes: [
          { id: 'E', titre: 'Écart d’énergie', q: 'Calculer l’écart d’énergie entre les deux niveaux de la transition, en eV.', aide: 'E(eV) = 1240 / λ(nm).',
            type: 'saisie', champs: [{ id: 'E', lib: 'E', u: 'eV', vrai: Number(E.toFixed(2)), tol: 0.05 }],
            expl: `E = 1240 / ${nb(lam, 1)} = ${nb(E, 2)} eV.` },
          { id: 'excites', titre: 'Atomes excités', q: `Pour cet écart d’énergie (${nb(E, 2)} eV), combien d’atomes sont excités dans la flamme, parmi 10 000 atomes libres ?`, aide: 'La proportion d’atomes excités chute très vite quand l’écart d’énergie augmente. Repère : pour le sodium (2,1 eV) à 2 500 K, de l’ordre de 1 atome sur 10 000.',
            o: ok
              ? [F('moins d’un atome sur un million : le signal est inexploitable', 'À 1,6 à 2,1 eV, quelques atomes sur 10 000 sont excités : le signal est mesurable.'), V('quelques atomes sur 10 000 : le signal est mesurable', 'Avec un écart d’énergie inférieur à 2,1 eV, la flamme excite assez d’atomes pour une mesure.'), F('environ la moitié des atomes', 'Même à 3 000 K, l’immense majorité des atomes reste au fondamental.')]
              : [F('quelques atomes sur 10 000 : le signal est mesurable', 'L’écart d’énergie est beaucoup plus grand que pour le sodium : il y a des milliers de fois moins d’atomes excités.'), V('moins d’un atome sur un million : signal nul', 'Avec plus de 3 eV d’écart d’énergie, presque aucun atome n’est excité : on utilise plutôt l’absorption atomique.'), F('environ la moitié des atomes', 'Même à 3 000 K, l’immense majorité des atomes reste au fondamental.')] },
        ],
        retenir: ['Plus l’écart d’énergie de la raie est grand, moins la flamme excite d’atomes.', 'L’émission de flamme convient à Na, K, Li ; l’absorption atomique aux autres éléments.'],
      };
    },
  },
  {
    id: 'icp-sapp-source', domaine: 'Spectrométrie d’émission à plasma (ICP)', niveau: 2, titre: 'Flamme ou plasma pour cet élément ?',
    construire: () => {
      const T = [['sodium', 'Na', 589.0, 1], ['potassium', 'K', 766.5, 1], ['zinc', 'Zn', 213.9, 0], ['fer', 'Fe', 248.3, 0], ['cuivre', 'Cu', 324.8, 0]];
      const [nom, sym, lam, ok] = tire(T), E = 1240 / lam;
      return {
        enonce: `On veut doser le ${nom} (${sym}) par spectrométrie d’émission atomique. Sa raie est à ${nb(lam, 1)} nm. Constante : h·c = 1240 eV·nm. Une flamme atteint environ 2 500 K, un plasma d’argon environ 6 500 K.`,
        etapes: [
          { id: 'E', titre: 'Écart d’énergie', q: 'Calculer l’écart d’énergie entre les deux niveaux de la transition, en eV.', aide: 'E(eV) = 1240 / λ(nm).',
            type: 'saisie', champs: [{ id: 'E', lib: 'E', u: 'eV', vrai: Number(E.toFixed(2)), tol: 0.05 }],
            expl: `E = 1240 / ${nb(lam, 1)} = ${nb(E, 2)} eV.` },
          { id: 'source', titre: 'Choix de la source', q: 'Quelle source d’excitation convient pour cette raie ?', aide: 'Repère : une flamme suffit pour un écart d’énergie inférieur à environ 2,2 eV (sodium : 2,10 eV) ; au-delà il y a trop peu d’atomes excités et il faut un plasma.',
            o: ok
              ? [F('un plasma est indispensable pour tous les éléments', 'Pour une raie peu énergétique, la flamme excite assez d’atomes : le plasma n’est pas indispensable.'), V('une flamme suffit, l’écart d’énergie est faible', 'Avec moins de 2,2 eV, la flamme excite assez d’atomes pour un signal mesurable.'), F('aucune source thermique ne convient', 'Les sources thermiques conviennent : la flamme ou le plasma excitent ces atomes.')]
              : [F('une flamme suffit pour tous les éléments', 'Avec un écart d’énergie aussi grand, une flamme n’excite presque aucun atome : le signal est nul.'), V('un plasma : l’écart d’énergie est grand', 'À 6 500 K, le plasma fournit assez d’énergie pour exciter ces atomes.'), F('aucune source thermique ne convient', 'Le plasma est une source thermique et convient parfaitement.')] },
        ],
        retenir: ['Plus l’écart d’énergie de la raie est grand, plus il faut un milieu chaud pour exciter les atomes.', 'Une flamme convient à Na et K ; le plasma d’argon excite presque tous les éléments, raies UV comprises.'],
      };
    },
  },
  {
    id: 'hook-sapp-bande', domaine: D_HOOK, niveau: 2, titre: 'Attribuer une bande à une liaison',
    construire: () => {
      const l = tire([['C', 'H', 480, 'C–H', 2950], ['O', 'H', 780, 'O–H libre', 3620], ['C', 'O', 1200, 'C=O', 1715]]);
      const [a, b, k, nom, tab] = l, ma = { C: 12, O: 16, H: 1 }[a], mb = { C: 12, O: 16, H: 1 }[b], mu = ma * mb / (ma + mb), mu3 = Number(mu.toPrecision(3)), sig = Math.sqrt(k / (mu3 * 1.66e-27)) / (2 * Math.PI * 3e8 * 100), sig2 = Number(sig.toPrecision(3));
      return {
        enonce: `Un modèle représente une liaison par deux atomes de masses ${ma} u (${a}) et ${mb} u (${b}) reliés par un ressort de raideur k = ${k} N/m. On cherche à quelle bande d’un spectre IR elle correspond. Constantes : u = 1,66·10⁻²⁷ kg ; c = 3,00·10⁸ m/s.`,
        etapes: [
          { id: 'mu', titre: 'Masse réduite', q: 'Calculer la masse réduite μ de la liaison, en u.', aide: 'μ = m₁·m₂ / (m₁ + m₂).',
            type: 'saisie', champs: [{ id: 'mu', lib: 'μ', u: 'u', vrai: mu, tol: 0.05 }],
            expl: `μ = (${ma} × ${mb}) / (${ma} + ${mb}) ≈ ${nb(mu, 2)} u.` },
          { id: 'sigma', titre: 'Nombre d’onde', q: `Avec μ = ${nb(mu3, 2)} u, calculer le nombre d’onde σ de la bande, en cm⁻¹.`, aide: 'σ = √(k/μ) / (2π·c) avec μ en kg et σ en m⁻¹, puis conversion en cm⁻¹ (÷ 100).',
            type: 'saisie', champs: [{ id: 'sigma', lib: 'σ', u: 'cm⁻¹', vrai: sig2, tol: 0.05 }],
            expl: `μ = ${nb(mu3 * 1.66, 2)}·10⁻²⁷ kg ; σ = √(k/μ) / (2πc) ≈ ${nb(sig, 0)} cm⁻¹.` },
          { id: 'attribution', titre: 'Attribution', q: `Une bande est observée vers ${tab} cm⁻¹. À quelle liaison l’attribuer ?`, aide: 'Comparez avec le nombre d’onde calculé à l’étape précédente.',
            o: [F((nom === 'C–H' ? 'O–H libre' : 'C–H') + ', d’après le calcul', 'Le nombre d’onde calculé pour cette liaison est très différent de celui de la bande observée.'),
              V(`${nom}, d’après le calcul`, 'Le calcul avec ces masses et cette raideur redonne l’ordre de grandeur de la bande observée.'),
              F('C–C, qui absorbe vers 1000 cm⁻¹', 'Une liaison C–C absorbe vers 1000 cm⁻¹, trop bas pour cette bande.')] },
        ],
        retenir: ['σ = √(k/μ) / (2π·c) : le calcul de Hooke redonne l’ordre de grandeur de la bande observée.', 'Atomes légers (H) ou liaison rigide (C=O, C≡C) : nombre d’onde élevé.'],
      };
    },
  },
  {
    id: 'fluo-sapp-lueur', domaine: D_FLUO, niveau: 2, titre: 'Une lueur qui persiste sous une lampe UV',
    construire: () => {
      const la = tire([350, 365, 380]), le = tire([500, 520, 540]), dE = 1243 / la - 1243 / le, dE2 = Number(dE.toPrecision(2)), part = (1 - la / le) * 100;
      return {
        enonce: `Un objet est éclairé par une lampe UV de ${la} nm. On coupe la lampe : l’objet émet une lueur verte vers ${le} nm, qui persiste environ 10 s. On utilise E(eV) × λ(nm) = 1243.`,
        etapes: [
          { id: 'nature', titre: 'Nature de l’émission', q: 'De quel phénomène s’agit-il ?', aide: 'Comparez la durée de la lueur (10 s) aux durées de la fluorescence et de la phosphorescence.',
            o: [F('De la fluorescence, qui dure environ 10⁻⁹ s', 'Une durée de 10 s est bien trop longue pour de la fluorescence.'),
              V('De la phosphorescence : retour lent T₁ → S₀', 'Une lueur de plusieurs secondes après l’arrêt de la lampe est de la phosphorescence (10⁻² à 10² s).'),
              F('De la relaxation vibrationnelle de la molécule', 'La relaxation vibrationnelle est très rapide (10⁻¹² s) et sans émission de lumière.')] },
          { id: 'perte', titre: 'Énergie perdue', q: 'Calculer l’énergie perdue entre le photon UV absorbé et le photon émis.', aide: 'E = 1243 / λ pour chaque photon, puis différence.',
            type: 'saisie', champs: [{ id: 'dE', lib: 'Énergie perdue', u: 'eV', vrai: dE2, tol: 0.06 }],
            expl: `E(abs) = 1243 / ${la} ≈ ${nb(1243 / la, 2)} eV ; E(émis) = 1243 / ${le} ≈ ${nb(1243 / le, 2)} eV ; perte ≈ ${nb(dE, 2)} eV, soit ${nb(part, 0)} % de l’énergie absorbée.` },
          { id: 'chemin', titre: 'Chemin suivi', q: 'Quel chemin, dans le diagramme de Perrin-Jablonski, mène à cette lueur ?', aide: 'La phosphorescence part de l’état triplet.',
            o: [F('Absorption, puis retour direct de S₁ à S₀', 'Ce chemin correspond à la fluorescence, trop brève ici.'),
              F('Absorption, conversion interne de S₂ à S₁, puis émission de lumière depuis S₁ vers S₀', 'Cette suite mène aussi à la fluorescence, pas à une lueur de 10 s.'),
              V('Absorption, croisement intersystème de S₁ à T₁, puis retour de T₁ à S₀', 'Le CIS peuple T₁ (de spin différent), d’où le retour lent avec émission.')] },
        ],
        retenir: ['Une lueur qui dure après l’arrêt de l’excitation est de la phosphorescence : retour lent T₁ → S₀ (10⁻² à 10² s).', 'L’énergie perdue avant l’émission est E(abs) − E(émis), avec E(eV) × λ(nm) = 1243.'],
      };
    },
  },
  {
    id: 'lmt-sapp-bande', domaine: D_LUM, niveau: 2, titre: 'Identifier une bande dans un spectre infrarouge',
    construire: () => {
      const sig = tire([1715, 1740, 1680, 2250, 3350]), lam = 1e4 / sig, EeV = 6.63e-34 * 3e8 * sig * 100 / 1.6e-19, E2 = Number(EeV.toPrecision(2));
      return {
        enonce: `Le spectre infrarouge d’un échantillon, tracé en transmittance T en fonction du nombre d’onde σ, présente un creux intense à σ = ${nb(sig, 0)} cm⁻¹. Constantes : h = 6,63·10⁻³⁴ J·s ; c = 3,00·10⁸ m/s ; 1 eV = 1,60·10⁻¹⁹ J.`,
        etapes: [
          { id: 'lecture', titre: 'Lire le spectre', q: 'Que traduit ce creux de transmittance ?', aide: 'Un creux signifie que peu de lumière traverse l’échantillon.',
            o: [F('L’échantillon émet des photons à ce nombre d’onde', 'Une émission augmenterait le signal au lieu de le diminuer.'),
              V('Les photons de ce nombre d’onde sont absorbés', 'Moins de lumière transmise : le rayonnement est absorbé à ce nombre d’onde, par un mouvement de vibration de liaison.'),
              F('La lampe de l’appareil est défaillante à ce nombre d’onde', 'Le spectre est corrigé d’un blanc : le creux vient de l’échantillon.')] },
          { id: 'lam', titre: 'Longueur d’onde', q: 'Calculer la longueur d’onde λ correspondante, en micromètres.', aide: 'σ = 1/λ avec λ en cm ; 1 µm = 10⁻⁴ cm, donc λ(µm) = 10 000 / σ(cm⁻¹).',
            type: 'saisie', champs: [{ id: 'lam', lib: 'λ', u: 'µm', vrai: lam, tol: 0.05 }],
            expl: `λ = 10 000 / ${nb(sig, 0)} ≈ ${nb(lam, 2)} µm : infrarouge moyen (2,5 à 20 µm).` },
          { id: 'E', titre: 'Énergie du photon', q: 'Calculer l’énergie E du photon absorbé, en électronvolts.', aide: 'E = h·c·σ avec σ en m⁻¹ (1 cm⁻¹ = 100 m⁻¹), puis division par 1,60·10⁻¹⁹ pour passer des joules aux électronvolts.',
            type: 'saisie', champs: [{ id: 'E', lib: 'E', u: 'eV', vrai: E2, tol: 0.06 }],
            expl: `E = h·c·σ = 6,63·10⁻³⁴ × 3,00·10⁸ × ${nb(sig * 100, 0)} ≈ ${nb(EeV * 1.6e-19 / 1e-20, 1)}·10⁻²⁰ J, soit ${nb(EeV, 2)} eV.` },
          { id: 'ordre', titre: 'Nature de la transition', q: 'Que peut-on conclure de cet ordre de grandeur ?', aide: 'Vibration : 0,06 à 0,5 eV ; transition électronique : 1 à 10 eV.',
            o: [F('Une transition électronique, comme en UV-visible', 'Une transition électronique demande plusieurs eV : ici l’énergie est dix fois plus faible.'),
              F('Une transition de rotation pure de la molécule', 'La rotation correspond à moins de 0,01 eV : l’énergie est ici trop élevée.'),
              V('Une vibration de liaison', 'Entre 0,06 et 0,5 eV : c’est la plage des vibrations de liaison, observées en infrarouge.')] },
        ],
        retenir: ['σ(cm⁻¹) = 10 000 / λ(µm) ; E = h·c·σ.', 'En spectroscopie infrarouge, un creux de transmittance est une bande d’absorption : le photon absorbé fait vibrer une liaison (0,06 à 0,5 eV).'],
      };
    },
  },
];

