// Exercices ANA, VAL et S'APP de la simulation 444 « Solvants : volatilité, séchage et COV » (BTS Métiers de la chimie, Formulation).
// Préfixe : vcov-. Le REA est la famille « vcov-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, « Comment solubiliser des matières premières ? », texte exact) :
//   [VOL] « Expliquer le choix des solvants en tenant compte de leur volatilité. » (notions « Volatilité des solvants : taux d’évaporation » ; « Solvants lourds, légers et moyens »)
//   [SEC] « Expliquer l’évolution des propriétés du produit formulé lors du séchage. »
//   [COV] « Évaluer un taux de COV à partir de la constitution du produit formulé. » (notion « Taux de COV (composés organiques volatils) »)
// Situations inspirées des thèmes des annales U42 (restauration d'une œuvre, encres d'imprimerie) : notions seulement, aucune valeur ni question reprise.
import { presenter } from './presenter.js';

const DOM = 'Solvants : volatilité, séchage et COV';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const VCOV_ANA = [
  // [VOL] Erreur visée : choisir un solvant lourd « pour limiter les COV » quand le séchage doit être très rapide.
  { id: 'vcov-ana-encre', domaine: DOM, titre: 'Une encre qui sèche entre deux couleurs',
    ...presenter({ contexte: 'Une imprimerie d’emballages souples imprime quatre couleurs l’une après l’autre, à grande vitesse : entre deux postes d’impression, l’encre n’a qu’une fraction de seconde, avec un peu d’air chaud, pour sécher. Le formulateur choisit le solvant principal de l’encre.' }),
    q: 'Quel solvant principal convient le mieux ?', options: [
      F('Le 2-butoxyéthanol (E ≈ 0,08), pour que l’encre reste fluide', 'Un solvant lourd laisserait l’encre humide au poste suivant : les couleurs se mélangeraient.'),
      V('L’acétate d’éthyle (E ≈ 4), un solvant léger', 'Il s’évapore très vite : l’encre est sèche avant le poste suivant.'),
      F('L’acétate de butyle (E = 1), le solvant de référence', 'Il est quatre fois plus lent que l’acétate d’éthyle : trop lent pour ce procédé.'),
      F('Un plastifiant qui bout à 330 °C, sans COV', 'Il ne s’évapore pas : l’encre ne sécherait jamais par évaporation.'),
    ],
    justification: { q: 'Sur quelle grandeur repose ce choix ?', options: [
      F('La température d’ébullition, seule à fixer la vitesse d’évaporation', 'Elle donne une tendance, mais c’est le taux d’évaporation mesuré qui compare la vitesse de départ.'),
      F('La masse volumique, qui fixe l’épaisseur du film d’encre', 'La masse volumique ne dit rien de la vitesse d’évaporation.'),
      V('Le taux d’évaporation E : plus il est grand, plus c’est rapide', 'Un solvant léger (E > 3) part en premier et vite : c’est ce qu’exige une impression rapide.'),
    ] } },

  // [SEC] Erreur visée : croire que le solvant le plus abondant est le dernier à rester.
  { id: 'vcov-ana-toluene', domaine: DOM, titre: 'Un vernis à l’acétone et au toluène',
    ...presenter({ contexte: 'Un vernis contient une résine nitrocellulosique dissoute dans un mélange de 60 % d’acétone (E ≈ 6) et 40 % de toluène (E ≈ 2). L’acétone dissout la nitrocellulose ; le toluène ne la dissout pas seul (il ne sert qu’à diluer).' }),
    q: 'Que prévoir pour l’aspect du film sec ?', options: [
      F('Film clair : l’acétone est majoritaire au départ', 'C’est la composition à la fin du séchage qui compte, pas celle du départ.'),
      F('Film clair : le toluène s’évapore avant l’acétone', 'C’est l’inverse : l’acétone a le plus grand taux d’évaporation.'),
      V('Film trouble : il reste surtout du toluène à la fin', 'L’acétone part la première ; la résine se retrouve dans du toluène, qui ne la dissout pas : elle précipite.'),
      F('Film trouble : l’acétone refroidit le film à cause du toluène', 'Le trouble vient ici de la résine qui n’est plus dissoute, pas de l’eau de l’air.'),
    ],
    justification: { q: 'Quelle règle de formulation cela illustre-t-il ?', options: [
      V('Le dernier solvant à partir doit dissoudre la résine', 'On choisit un solvant lourd qui dissout la résine pour qu’elle reste dissoute jusqu’à la fin du séchage.'),
      F('Le solvant le plus abondant doit être le plus volatil', 'L’abondance ne garantit rien : c’est l’ordre de départ qui compte.'),
      F('Il faut toujours un seul solvant dans un vernis', 'Les mélanges de solvants sont courants ; il faut seulement bien choisir le dernier.'),
    ] } },

  // [SEC] Erreur visée : l'épaisseur ne changerait pas au séchage.
  { id: 'vcov-ana-epaisseur', domaine: DOM, titre: 'L’épaisseur d’une couche de vernis',
    ...presenter({ contexte: 'Un vernis en phase solvant contient 30 % de résine et 70 % de solvants, en volume. On l’applique en couche humide de 100 µm d’épaisseur. Tous les solvants s’évaporent ; la résine reste.' }),
    q: 'Quelle épaisseur de film sec attendre, environ ?', options: [
      F('100 µm : l’épaisseur est fixée à l’application', 'Les solvants emportent leur volume en partant : le film s’amincit.'),
      F('70 µm : il reste le volume des solvants', 'Ce sont les solvants qui partent ; il reste la résine.'),
      V('30 µm : il reste le volume de la résine', 'La surface ne change pas ; il reste environ 30 % du volume, donc environ 30 % de l’épaisseur.'),
      F('130 µm : la résine gonfle en séchant', 'La résine ne gonfle pas : le film perd le volume des solvants.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Le séchage ne change que la couleur et l’aspect brillant du film', 'Il change le volume, la viscosité et la dureté du film.'),
      V('L’épaisseur suit le volume restant, ici celui de la résine', 'Le film sec ne garde que les constituants non volatils.'),
      F('La viscosité augmente, donc le film s’épaissit', 'La viscosité augmente, mais le film devient plus mince.'),
    ] } },

  // [COV] Erreur visée : un constituant organique compterait toujours dans les COV.
  { id: 'vcov-ana-plastifiant', domaine: DOM, titre: 'Remplacer un solvant lourd par un plastifiant',
    ...presenter({ contexte: 'Un enduit pour bois contient 6 % de 2-butoxyéthanol (température d’ébullition 171 °C). Pour baisser ses COV, le formulateur le remplace par la même masse d’un plastifiant organique qui bout vers 330 °C. Un COV est un composé organique qui bout à 250 °C ou moins sous 1,013 bar.' }),
    q: 'Comment évolue le taux de COV de l’enduit ?', options: [
      F('Il ne change pas : on a gardé la même masse de constituant organique', 'Le plastifiant est organique mais bout au-delà de 250 °C : il ne compte pas.'),
      V('Il baisse de 6 points : le plastifiant n’est pas un COV', 'Le 2-butoxyéthanol comptait dans les COV ; le plastifiant, qui bout vers 330 °C, non.'),
      F('Il augmente, car le plastifiant bout plus haut', 'Bouillir plus haut rend un composé moins volatil, pas plus.'),
    ],
    justification: { q: 'Quelle conséquence sur le film sec faut-il vérifier ?', options: [
      V('Le plastifiant reste dans le film, qui peut être plus souple', 'Il ne s’évapore pas : il modifie durablement les propriétés du film (souplesse, dureté).'),
      F('Le film sèche plus vite, car il y a moins de solvant lourd', 'Le plastifiant ne part pas du tout : le film ne « sèche » pas plus vite pour autant.'),
      F('Aucune : un plastifiant s’évapore entièrement en quelques jours', 'Un plastifiant est choisi justement parce qu’il reste dans le film.'),
    ] } },

  // [VOL] Erreur visée : remédier au blanchiment en ajoutant encore plus de solvant léger.
  { id: 'vcov-ana-retardateur', domaine: DOM, titre: 'Un vernis qui blanchit par temps humide',
    ...presenter({ contexte: 'Un restaurateur de meubles applique au pistolet un vernis nitrocellulosique dont les solvants sont surtout légers. Un jour de pluie, le film devient laiteux en séchant ; par temps sec, il reste clair.' }),
    q: 'Quelle correction proposer ?', options: [
      F('Ajouter de l’acétone pour que le film sèche avant de blanchir', 'Un solvant encore plus léger refroidit davantage le film : le blanchiment empire.'),
      F('Appliquer une couche plus épaisse', 'L’épaisseur ne change pas le refroidissement de surface dû à l’évaporation rapide.'),
      F('Retirer la résine nitrocellulosique', 'Sans résine, il n’y a plus de vernis.'),
      V('Ajouter un solvant lourd, qui ralentit le séchage', 'Un « retardateur » (solvant lourd) ralentit l’évaporation : le film se refroidit moins et l’eau de l’air ne s’y condense plus.'),
    ],
    justification: { q: 'D’où vient le blanchiment ?', options: [
      F('La résine réagit chimiquement avec l’eau de pluie et change alors de couleur', 'Il n’y a pas de réaction chimique : c’est de l’eau condensée.'),
      V('L’évaporation rapide refroidit le film ; l’eau de l’air s’y condense', 'Un liquide qui s’évapore prend de la chaleur à son entourage ; un film froid sous air humide se couvre de gouttelettes.'),
      F('Le solvant léger reste piégé dans le film', 'Un solvant léger part au contraire très vite.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const VCOV_VAL = [
  // [VOL] Rapport inversé.
  P({ id: 'vcov-val-inverse', domaine: DOM, niveau: 1, titre: 'L’acétone, un solvant lourd ?', plausible: false,
    ...presenter({ contexte: 'Sur une thermobalance : t₉₀(acétate de butyle) = 600 s et t₉₀(acétone) = 100 s.', suite: 'Un élève écrit : « E(acétone) = frac(100|600) ≈ 0,17 : l’acétone est un solvant lourd. »' }),
    reperes: [['t₉₀(acétate de butyle)', '600 s'], ['t₉₀(acétone)', '100 s']],
    estimation: { q: 'L’acétone s’évapore-t-elle plus vite ou moins vite que l’acétate de butyle ?', aide: 'Comparez les deux durées t₉₀.', conclusion: 'Elle s’évapore 6 fois plus vite : son E doit être supérieur à 1, ici E = frac(600|100) = 6,0.', options: [
      V('Plus vite : sa durée t₉₀ est six fois plus courte', 'Un solvant plus volatil met moins de temps à s’évaporer.'),
      F('Moins vite : sa durée est plus petite', 'Une durée plus courte signifie une évaporation plus rapide.'),
      F('Au même rythme : ce sont deux solvants organiques volatils', 'Leurs durées sont très différentes.'),
    ] },
    ver: 'E = frac(t₉₀(acétate de butyle)|t₉₀(acétone)) = frac(600|100) = 6,0 : l’acétone est un solvant léger (E > 3). L’élève a inversé le rapport.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il fallait multiplier les deux durées', 'E est un rapport de deux durées.'),
      F('Il fallait convertir les deux durées en minutes', 'Les deux durées sont dans la même unité : le rapport est sans unité.'),
      V('Il a inversé le rapport des deux durées', 'La durée de la référence se place au numérateur.'),
    ] }),

  // [VOL] Température d'ébullition proche, volatilités différentes.
  P({ id: 'vcov-val-teb', domaine: DOM, niveau: 1, titre: 'Même température d’ébullition, même volatilité ?', plausible: false,
    ...presenter({ contexte: 'Le butan-1-ol bout à 118 °C, le 1-méthoxypropan-2-ol à 120 °C. Leurs taux d’évaporation valent 0,4 et 0,7.', suite: 'Un technicien conclut : « Ils bouillent presque à la même température, ils s’évaporent donc au même rythme à 20 °C. »' }),
    reperes: [['E(butan-1-ol)', '0,4'], ['E(1-méthoxypropan-2-ol)', '0,7']],
    estimation: { q: 'Que disent les taux d’évaporation ?', aide: 'Comparez 0,4 et 0,7.', conclusion: 'Le 1-méthoxypropan-2-ol s’évapore presque deux fois plus vite : les températures d’ébullition proches ne suffisent pas.', options: [
      F('Ils sont égaux, à la précision des mesures près, comme les températures', '0,7 est presque le double de 0,4.'),
      V('Le 1-méthoxypropan-2-ol part presque deux fois plus vite', 'Son taux d’évaporation est presque le double.'),
      F('Le butan-1-ol part le plus vite', 'Son taux d’évaporation est le plus petit.'),
    ] },
    ver: 'La température d’ébullition donne une tendance, mais la vitesse d’évaporation à 20 °C dépend aussi des interactions entre molécules (liaisons hydrogène du butanol) : on se fie au taux d’évaporation mesuré.',
    q2: 'Pourquoi le raisonnement est-il faux ?',
    options: [
      V('La température d’ébullition ne fixe pas seule la volatilité à 20 °C', 'Le taux d’évaporation mesuré, lui, compare directement les vitesses.'),
      F('Les deux températures d’ébullition sont bien trop différentes pour comparer', 'Elles ne diffèrent que de 2 °C.'),
      F('Un alcool ne s’évapore jamais à 20 °C', 'Les alcools s’évaporent à 20 °C, plus ou moins vite.'),
    ] }),

  // [COV] Calcul juste en g/L.
  P({ id: 'vcov-val-gl-ok', domaine: DOM, niveau: 2, titre: 'Une teneur en COV en grammes par litre', plausible: true,
    ...presenter({ contexte: 'Une lasure contient 45 g de COV pour 100 g de produit ; sa masse volumique vaut 0,90 g/mL.', suite: 'Un technicien écrit : « V = frac(100 g|0,90 g/mL) ≈ 111 mL = 0,111 L ; teneur = frac(45 g|0,111 L) ≈ 405 g/L. »' }),
    reperes: [['m(COV)', '45 g'], ['ρ', '0,90 g/mL']],
    estimation: { q: 'Le volume de 100 g de lasure est-il plus grand ou plus petit que 100 mL ?', aide: 'ρ est inférieure à 1 g/mL.', conclusion: 'Un peu plus de 100 mL : la teneur est un peu inférieure à 450 g/L, comme 405 g/L.', options: [
      V('Un peu plus grand, car ρ < 1 g/mL', 'Il faut plus de 1 mL pour faire 1 g.'),
      F('Un peu plus petit, car ρ est inférieure à 1 g/mL', 'C’est l’inverse : un liquide moins dense occupe plus de volume.'),
      F('Exactement 100 mL', 'Ce serait vrai pour ρ = 1,00 g/mL.'),
    ] },
    ver: 'Le volume est bien obtenu en divisant la masse par ρ, puis converti en litres ; 45 g divisés par 0,111 L donnent 405 g/L : le résultat est cohérent.',
    q2: 'Que signifie ce résultat ?',
    options: [
      F('Un litre de lasure contient en tout 405 g de produit', 'Un litre de lasure pèse 900 g ; 405 g sont des COV.'),
      V('Un litre de lasure libère environ 405 g de COV', 'C’est la masse de COV contenue dans un litre de produit.'),
      F('La lasure contient 405 % de COV', 'Une teneur en g/L n’est pas un pourcentage.'),
    ] }),

  // [COV] Plastifiant compté à tort.
  P({ id: 'vcov-val-plastifiant', domaine: DOM, niveau: 2, titre: 'Un plastifiant compté dans les COV', plausible: false,
    ...presenter({ contexte: 'Pour 100 g d’un vernis : 35 g de résine, 40 g de xylène (139 °C), 20 g d’acétate de butyle (126 °C), 5 g de plastifiant (bout vers 340 °C). Un COV est un composé organique qui bout à 250 °C ou moins sous 1,013 bar.', suite: 'Un élève écrit : « taux de COV = frac(40 + 20 + 5|100) × 100 = 65 %. »' }),
    reperes: [['COV', 'organique, bout à 250 °C ou moins'], ['plastifiant', 'bout vers 340 °C']],
    estimation: { q: 'Le plastifiant est-il un COV ?', aide: 'Comparez sa température d’ébullition à 250 °C.', conclusion: 'Non : il ne compte pas ; le taux de COV vaut 60 %.', options: [
      F('Oui, car c’est un composé organique', 'Organique ne suffit pas : il doit aussi bouillir à 250 °C ou moins.'),
      F('Oui, car il est liquide', 'Être liquide ne suffit pas.'),
      V('Non, il bout au-delà de 250 °C', 'Il reste dans le film : ce n’est pas un COV.'),
    ] },
    ver: 'Seuls le xylène et l’acétate de butyle sont des COV : frac(40 + 20|100) × 100 = 60 %. Le plastifiant (vers 340 °C) reste dans le film.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il a compté le plastifiant, qui n’est pas un COV', 'Il bout au-delà de 250 °C.'),
      F('Il a oublié de compter la résine', 'La résine ne s’évapore pas : ce n’est pas un COV.'),
      F('Il fallait diviser par la masse des solvants seulement', 'Le taux de COV se rapporte à la masse de produit.'),
    ] }),

  // [SEC] « Sec au toucher » ne veut pas dire « sans solvant ».
  P({ id: 'vcov-val-sec', domaine: DOM, niveau: 1, titre: 'Sec au toucher, donc plus de solvant ?', plausible: false,
    ...presenter({ contexte: 'Un vernis contient un solvant léger, un moyen et un lourd. Il est sec au toucher au bout de 30 minutes.', suite: 'Un technicien affirme : « Au bout de 30 minutes, le film ne contient plus aucun solvant et ne dégage plus rien : on peut ranger la pièce dans une boîte fermée. »' }),
    reperes: [['sec au toucher', '30 min'], ['solvants', 'léger, moyen, lourd']],
    estimation: { q: 'Quel solvant reste le plus longtemps dans le film ?', aide: 'Pensez à l’ordre de départ des solvants.', conclusion: 'Le solvant lourd : il continue de s’échapper, lentement, bien après que le film est sec au toucher.', options: [
      F('Le léger, car il est le plus abondant', 'Le léger part en premier.'),
      V('Le lourd, car son taux d’évaporation est le plus petit', 'Il reste le dernier, et l’épaississement du film ralentit encore son départ.'),
      F('Aucun : ils partent tous au même moment, en même proportion', 'Ils partent dans l’ordre de leur volatilité.'),
    ] },
    ver: '« Sec au toucher » signifie que la surface ne colle plus ; il reste du solvant lourd dans le film, qui s’en échappe lentement pendant des heures, voire des jours. Une boîte fermée accumulerait ces vapeurs.',
    q2: 'Pourquoi l’affirmation est-elle fausse ?',
    options: [
      F('Un vernis n’est jamais sec au toucher en 30 minutes', 'C’est possible ; ce n’est pas le problème.'),
      F('Les solvants légers restent piégés dans le film jusqu’au lendemain', 'Ce sont les lourds qui restent le plus longtemps.'),
      V('Il reste du solvant lourd, qui continue de s’évaporer', 'Le séchage se poursuit bien après « sec au toucher ».'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const VCOV_SAPP = [
  {
    id: 'vcov-sapp-donnees', domaine: DOM, titre: 'Solvants et COV : choisir les données utiles', noms: ['Teneur en COV d’un vernis', 'Taux d’évaporation d’un solvant'],
    gen: () => ({ mLot: tire([500, 800, 1000]), fA: tire([0.30, 0.35, 0.40]), fX: tire([0.15, 0.20]), fP: tire([0.03, 0.04, 0.05]), rho: tire([0.92, 0.95, 0.98]), visc: tire([80, 120, 150]), prix: tire([9, 12, 15]),
      t90r: tire([420, 480, 540]), t90s: tire([120, 160, 240]), teb: tire([77, 80, 82]), me: tire([2, 5]), Tm: tire([23, 25]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const mA = Math.round(p.mLot * p.fA), mX = Math.round(p.mLot * p.fX), mP = Math.round(p.mLot * p.fP), mR = p.mLot - mA - mX - mP;
        const tokens = {
          mLot: tok(`${p.mLot} g`, 'Masse du lot de vernis', p.mLot, 'g'), mA: tok(`${mA} g`, 'Masse d’acétate d’éthyle (bout à 77 °C)', mA, 'g'),
          mX: tok(`${mX} g`, 'Masse de xylène (bout à 139 °C)', mX, 'g'), mR: tok(`${mR} g`, 'Masse de résine', mR, 'g'), mP: tok(`${mP} g`, 'Masse de plastifiant (bout vers 330 °C)', mP, 'g'),
          rho: tok(`${nbf(p.rho, 2)} g/mL`, 'Masse volumique du vernis', p.rho, 'g/mL'), visc: tok(`${p.visc} mPa·s`, 'Viscosité du vernis', p.visc, 'mPa·s'), prix: tok(`${p.prix} €/kg`, 'Prix du vernis', p.prix, '€/kg'),
        };
        const texte = ['Un lot de ', T('mLot'), ' de vernis contient ', T('mA'), ' d’acétate d’éthyle, qui bout à 77 °C, ', T('mX'), ' de xylène, qui bout à 139 °C, ', T('mR'), ' de résine et ', T('mP'), ' d’un plastifiant qui bout vers 330 °C. La masse volumique du vernis vaut ', T('rho'), ', sa viscosité ', T('visc'), ' ; il est vendu ', T('prix'), '. Un COV est un composé organique qui bout à 250 °C ou moins sous 1,013 bar. Quelle est la teneur en COV de ce vernis, en g/L ?'];
        return { tokens, derivees: ['m(COV) = m(acétate d’éthyle) + m(xylène)', 'V(vernis) = frac(m(lot)|ρ)'], texte, utiles: ['mLot', 'mA', 'mX', 'rho'],
          raisons: { mR: 'La résine ne s’évapore pas : ce n’est pas un COV.', mP: 'Le plastifiant bout au-delà de 250 °C : ce n’est pas un COV.', visc: 'La viscosité ne dit rien de la quantité de COV.', prix: 'Le prix n’intervient pas dans la teneur en COV.' },
          cherche: { bonne: 'La teneur en COV du vernis (g/L)', faux: ['Le taux de COV en % de la masse', 'La masse volumique du vernis', 'La masse de résine par litre'] }, manque: null,
          solution: { txt: 'teneur en COV = frac(m(COV)|V(vernis)), avec V(vernis) = frac(m(lot)|ρ)', val: (mA + mX) / (p.mLot / p.rho / 1000), u: 'g/L' } };
      }
      const tokens = {
        t90r: tok(`${p.t90r} s`, 'Durée t₉₀ de l’acétate de butyle', p.t90r, 's'), t90s: tok(`${p.t90s} s`, 'Durée t₉₀ du solvant étudié', p.t90s, 's'),
        teb: tok(`${p.teb} °C`, 'Température d’ébullition du solvant', p.teb, '°C'), me: tok(`${p.me} g`, 'Masse de chaque échantillon', p.me, 'g'), Tm: tok(`${p.Tm} °C`, 'Température de la mesure', p.Tm, '°C'),
      };
      const texte = ['On compare un solvant inconnu, qui bout à ', T('teb'), ', à l’acétate de butyle. Sur une thermobalance réglée à ', T('Tm'), ', des échantillons de ', T('me'), ' perdent 90 % de leur masse en ', T('t90r'), ' pour l’acétate de butyle et en ', T('t90s'), ' pour le solvant. Quel est le taux d’évaporation E du solvant, et dans quelle famille le ranger ?'];
      return { tokens, derivees: ['E = frac(t₉₀(acétate de butyle)|t₉₀(solvant))'], texte, utiles: ['t90r', 't90s'],
        raisons: { teb: 'La température d’ébullition donne une tendance, mais E se calcule avec les durées mesurées.', me: 'Les deux échantillons ont la même masse : elle fait partie des conditions fixées, pas du calcul.', Tm: 'La température est la même pour les deux mesures : c’est une condition de mesure.' },
        cherche: { bonne: 'Le taux d’évaporation E du solvant (sans unité)', faux: ['La durée t₉₀ du solvant', 'La température d’ébullition du solvant', 'La masse évaporée par seconde'] }, manque: null,
        solution: { txt: 'E = frac(t₉₀(acétate de butyle)|t₉₀(solvant))', val: p.t90r / p.t90s, u: '' } };
    }),
  },
];
