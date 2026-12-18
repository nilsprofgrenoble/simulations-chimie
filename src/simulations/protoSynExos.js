// Exercices ANA, VAL et S'APP de la simulation 458 « Protocole de synthèse : montages, sécurité et rendement » (BTS Métiers de la chimie, S6 Synthèse).
// Préfixe : psyn-. Pas de nouveau REA : le calcul guidé du rendement existe déjà dans le chapitre (« bts-rendement-guide »).
// Capacités visées (référentiel BTS MC, texte exact) :
//   [LIRE] « Extraire les informations contenues dans un protocole expérimental rédigé en français ou en anglais. »
//   [MAT]  « Identifier ou adapter le matériel nécessaire à la transformation à réaliser. »
//   [SECU] « Rechercher les consignes de sécurité et les données physicochimiques des différentes espèces chimiques mises en jeu. » ;
//          « Réaliser un protocole au laboratoire en respectant les règles de sécurité. »
//   [ENV]  « Adapter un protocole expérimental pour minimiser les impacts environnementaux. »
//   [SUIVI] « Mettre en œuvre des méthodes permettant de suivre qualitativement ou quantitativement l’avancement d’une réaction au cours d’une transformation. »
//   [REND] « Déterminer un rendement de synthèse ou un taux de conversion. » ; « Choisir le(s) paramètre(s) qui permet(tent) d'augmenter le rendement d'une transformation. »
// Situations FICTIVES ; masses molaires, températures de fusion, rendement d’une estérification équimolaire (≈ 67 %) réels.
import { presenter } from './presenter.js';

const DOM = 'Protocole de synthèse : montages, sécurité, rendement';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const PSYN_ANA = [
  // [REND] réactif en excès
  { id: 'psyn-ana-exces', domaine: DOM, titre: 'Deux fois plus d’anhydride',
    ...presenter({ contexte: 'Synthèse de l’aspirine (coefficients de l’équation tous égaux à 1) : 0,0362' + NB + 'mol d’acide salicylique et 0,0741' + NB + 'mol d’anhydride éthanoïque. Un étudiant propose de doubler le volume d’anhydride, sans rien changer d’autre.' }),
    q: 'Que prévoit-on pour la masse maximale d’aspirine ?', options: [
      F('Elle double', 'Seule la quantité d’anhydride, déjà en excès, augmente.'),
      V('Elle ne change pas', 'Elle est fixée par l’acide salicylique, toujours limitant.'),
      F('Elle est divisée par deux', 'Ajouter un réactif ne diminue pas la quantité de produit possible.'),
      F('Elle devient impossible à prévoir', 'Le réactif limitant permet toujours de la calculer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('L’acide salicylique reste le réactif limitant', 'La quantité maximale de produit est celle du réactif limitant (coefficients égaux).'),
      F('L’anhydride devient le réactif limitant', 'Au contraire : il est encore plus en excès.'),
      F('C’est le catalyseur qui fixe la quantité de produit formé', 'Un catalyseur n’est pas consommé.'),
    ] } },

  // [MAT] + [REND] Dean-Stark
  { id: 'psyn-ana-dean', domaine: DOM, titre: 'Une estérification qui plafonne',
    ...presenter({ contexte: 'On prépare un ester à partir d’un acide carboxylique et d’un alcool, avec un catalyseur acide, dans le cyclohexane chauffé à reflux. La transformation est limitée et forme de l’eau, qui n’est pas miscible au cyclohexane et qui est plus dense que lui.' }),
    q: 'Quel montage permet d’obtenir un rendement élevé ?', options: [
      F('Un chauffage à reflux simple', 'Le rendement resterait limité par l’équilibre.'),
      F('Une distillation fractionnée', 'Elle sépare des liquides miscibles ; elle ne fait pas réagir.'),
      V('Un montage de Dean-Stark sur le ballon', 'Il retire l’eau formée au fur et à mesure.'),
      F('Un tricol dans la glace, avec un tube de garde', 'Montage d’un ajout à froid, sans rapport avec le besoin.'),
    ],
    justification: { q: 'Pourquoi le rendement augmente-t-il ?', options: [
      V('Retirer l’eau déplace l’équilibre vers l’ester', 'Un produit éliminé ne peut plus réagir en sens inverse.'),
      F('Le montage accélère la réaction', 'C’est le rôle du catalyseur et de la température.'),
      F('Le montage purifie l’ester au cours du chauffage', 'L’ester reste dans le ballon avec les réactifs.'),
    ] } },

  // [LIRE] + [MAT] protocole en anglais
  { id: 'psyn-ana-anglais', domaine: DOM, titre: 'A drying tube',
    ...presenter({ contexte: 'Extrait d’un protocole : « Cool the three-necked flask in an ice bath. Add the acyl chloride dropwise from the addition funnel, keeping the temperature below 5 °C. Protect the apparatus with a drying tube. »' }),
    q: 'Quel matériel ce protocole impose-t-il ?', options: [
      V('Tricol, bain de glace, ampoule de coulée, tube de garde', 'Three-necked flask, ice bath, addition funnel, drying tube.'),
      F('Ballon, chauffe-ballon et réfrigérant à eau', 'Le protocole refroidit, il ne chauffe pas.'),
      F('Appareil de Dean-Stark surmonté d’un réfrigérant à boules', 'Aucune eau n’est à retirer ici.'),
      F('Tête de distillation, thermomètre, réfrigérant, erlenmeyer', 'On ne distille pas.'),
    ],
    justification: { q: 'Que fait le « drying tube » ?', options: [
      V('Il arrête l’humidité de l’air', 'Le chlorure d’acyle réagit avec l’eau, même celle de l’air.'),
      F('Il sèche le produit à la fin', 'C’est le rôle de l’étuve ou d’un dessiccateur.'),
      F('Il évacue les vapeurs vers la hotte', 'Il contient un desséchant (chlorure de calcium).'),
    ] } },

  // [SUIVI] CCM
  { id: 'psyn-ana-ccm', domaine: DOM, titre: 'Une tache qui reste',
    ...presenter({ contexte: 'Au bout de 20' + NB + 'min de chauffage, on réalise une CCM du milieu réactionnel, à côté d’une référence du réactif limitant. Le dépôt du milieu montre encore une tache à la même hauteur que la référence.' }),
    q: 'Que conclure ?', options: [
      F('Le produit attendu ne s’est pas formé', 'La CCM du réactif ne dit rien sur la présence du produit.'),
      F('Le réactif limitant est en fait en excès', 'Une partie n’a simplement pas encore réagi.'),
      V('La transformation n’est pas terminée', 'Il reste du réactif limitant.'),
      F('Le rendement dépassera 100 %', 'Sans rapport.'),
    ],
    justification: { q: 'Comment savoir que la transformation est terminée ?', options: [
      V('La tache du réactif limitant a disparu', 'On refait une CCM un peu plus tard.'),
      F('Le milieu réactionnel a nettement changé de couleur', 'Ce n’est pas un critère général.'),
      F('La durée du protocole est écoulée', 'La durée est indicative ; la CCM permet de vérifier.'),
    ] } },

  // [REND] catalyseur
  { id: 'psyn-ana-catalyseur', domaine: DOM, titre: 'Plus de catalyseur',
    ...presenter({ contexte: 'Une estérification avec des quantités égales d’acide et d’alcool atteint son équilibre en 2' + NB + 'h, avec un rendement d’environ 67' + NB + '%. On double la quantité d’acide sulfurique, catalyseur de la réaction.' }),
    q: 'Que prévoit-on ?', options: [
      F('Un rendement final nettement plus élevé, d’environ 85 %', 'Un catalyseur ne déplace pas l’équilibre.'),
      F('Un rendement final deux fois plus petit qu’avant', 'Sans fondement.'),
      F('Aucun changement : ni durée, ni rendement', 'La durée change.'),
      V('Un équilibre atteint plus vite, au même rendement', 'Le catalyseur accélère sans changer l’état final.'),
    ],
    justification: { q: 'Quels paramètres augmenteraient le rendement ?', options: [
      V('Un excès d’un réactif ou l’élimination de l’eau', 'Ils déplacent l’équilibre vers l’ester.'),
      F('Une durée de chauffage plus longue', 'Une fois l’équilibre atteint, rien ne change.'),
      F('Un réfrigérant plus long, qui condense mieux les vapeurs', 'Il évite les pertes, sans déplacer l’équilibre.'),
    ] } },

  // [ENV] solvant récupéré
  { id: 'psyn-ana-solvant', domaine: DOM, titre: 'Moins de rejets de solvant',
    ...presenter({ contexte: 'Un protocole utilise 200' + NB + 'mL de cyclohexane (inflammable, nocif pour les organismes aquatiques) pour la synthèse et les lavages. On cherche à réduire son impact environnemental.' }),
    q: 'Quelle adaptation choisir ?', options: [
      F('Laisser le cyclohexane s’évaporer sous la hotte, en fin de séance', 'Il est alors rejeté dans l’air.'),
      V('Récupérer le cyclohexane par distillation, le réutiliser', 'Moins de solvant neuf, moins de déchets.'),
      F('Le verser à l’évier, après l’avoir dilué dans beaucoup d’eau', 'Interdit : il pollue les eaux.'),
      F('Doubler le volume pour mieux rincer', 'Plus de déchets.'),
    ],
    justification: { q: 'Que fait-on du solvant usagé qui ne peut pas être réutilisé ?', options: [
      V('On le verse dans le bidon de récupération adapté', 'Il est ensuite traité par une filière spécialisée.'),
      F('On le brûle à la paillasse, sous la hotte, en petite quantité', 'Dangereux et interdit.'),
      F('On le garde dans un bécher ouvert jusqu’à évaporation', 'Il s’évaporerait.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const PSYN_VAL = [
  P({ id: 'psyn-val-plus100', domaine: DOM, niveau: 1, titre: 'Un rendement de 108 %', plausible: false,
    ...presenter({ contexte: 'Synthèse de l’aspirine à partir de 5,00' + NB + 'g d’acide salicylique (réactif limitant) : masse maximale d’aspirine 6,52' + NB + 'g.', suite: 'Un étudiant pèse ses cristaux dès la sortie du Büchner, encore collants : 7,04' + NB + 'g. Il écrit « rendement : 108' + NB + '% ».' }),
    reperes: [['masse maximale', '6,52 g'], ['cristaux', 'encore collants']],
    estimation: { q: 'Un rendement de synthèse est toujours…', aide: 'On ne peut pas obtenir plus que la masse maximale.', conclusion: 'Au plus 100 % : la masse pesée contient de l’eau.', options: [
      V('inférieur ou égal à 100 %', 'La masse maximale est un plafond.'),
      F('quelconque, il peut dépasser 100 %', 'Non.'),
      F('voisin de 100 % pour une synthèse bien faite', 'Les pertes sont inévitables.'),
    ] },
    ver: 'Pas plausible : le produit n’est pas sec ; on le sèche jusqu’à masse constante avant de le peser.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('Il a pesé un produit encore humide', 'L’eau de rinçage s’ajoute à la masse.'),
      F('Il a pris l’anhydride comme réactif limitant', 'La masse maximale donnée est correcte.'),
      F('La réaction a formé plus d’aspirine que prévu', 'Impossible.'),
    ] }),

  P({ id: 'psyn-val-ester', domaine: DOM, niveau: 2, titre: 'Une estérification à 92 %', plausible: false,
    ...presenter({ contexte: 'On chauffe à reflux 2' + NB + 'h un mélange de 0,50' + NB + 'mol d’acide éthanoïque et 0,50' + NB + 'mol d’un alcool primaire, avec quelques gouttes d’acide sulfurique, dans un simple montage à reflux.', suite: 'Un compte rendu annonce un rendement de 92' + NB + '%.' }),
    reperes: [['quantités', 'égales'], ['montage', 'reflux simple, sans retrait de l’eau']],
    estimation: { q: 'Avec des quantités égales et sans retirer l’eau, une estérification plafonne vers…', aide: 'Valeur classique pour un alcool primaire.', conclusion: 'Environ 67 % : 92 % n’est pas atteignable dans ces conditions.', options: [
      V('environ deux tiers (67 %)', 'Valeur classique.'),
      F('presque 100 %, en chauffant assez longtemps', 'La transformation est limitée.'),
      F('environ 10 %, quelle que soit la durée', 'Bien trop peu.'),
    ] },
    ver: 'Pas plausible : sans excès d’un réactif ni retrait de l’eau, le rendement plafonne vers 67 %.',
    q2: 'Que faudrait-il pour approcher 92 % ?',
    options: [
      V('Un excès d’un réactif ou un Dean-Stark', 'L’équilibre est déplacé vers l’ester.'),
      F('Deux fois plus de catalyseur acide dans le ballon', 'Il ne change pas l’état final.'),
      F('Un chauffage plus long', 'L’équilibre est déjà atteint.'),
    ] }),

  P({ id: 'psyn-val-ok', domaine: DOM, niveau: 1, titre: 'Une aspirine à 72 %', plausible: true,
    ...presenter({ contexte: 'Synthèse de l’aspirine (masse maximale 6,52' + NB + 'g). Après recristallisation et séchage à l’étuve jusqu’à masse constante, on pèse 4,70' + NB + 'g.', suite: 'Rendement annoncé : 72' + NB + '%. Température de fusion : 134 à 136' + NB + '°C ; une seule tache en CCM, à la hauteur de l’aspirine de référence.' }),
    reperes: [['masse pesée', '4,70 g'], ['contrôles', 'Tf et CCM conformes']],
    estimation: { q: '4,70 g sur 6,52 g, c’est environ…', aide: 'Un peu moins des trois quarts.', conclusion: '4,70 divisé par 6,52 ≈ 0,72 : 72 %, cohérent avec les pertes de la purification.', options: [
      V('environ 70 %', 'Un peu moins des trois quarts.'),
      F('la moitié, 50 %', 'Trop peu.'),
      F('95 %', 'Trop.'),
    ] },
    ver: 'Plausible : rendement cohérent et produit pur et sec (Tf et CCM conformes).',
    q2: 'Pourquoi le rendement n’atteint-il pas 100 % ?',
    options: [
      V('Une partie du produit reste dissoute (filtrat, solvant)', 'Une partie reste dissoute à chaque étape de séparation et de purification.'),
      F('L’aspirine se décompose entièrement dans l’étuve pendant le séchage', 'Non, à température modérée.'),
      F('L’anhydride éthanoïque était en fait le réactif limitant', 'Non : c’est l’acide salicylique.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const virg = v => String(v).replace('.', ',');

export const PSYN_SAPP = [
  {
    id: 'psyn-sapp-donnees', domaine: DOM, titre: 'Rendement d’une synthèse : choisir les données utiles', noms: ['Synthèse de l’aspirine', 'Synthèse du paracétamol'],
    gen: () => ({ mA: tire([4.70, 4.85, 4.95]), Veau: tire([40, 50]), duree: tire([15, 20]), mP: tire([2.85, 2.95, 3.05]), Tf: tire([168, 169]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          nAS: tok('0,0362 mol', 'Quantité d’acide salicylique (réactif limitant)', 0.0362, 'mol'), nAn: tok('0,0741 mol', 'Quantité d’anhydride éthanoïque (en excès)', 0.0741, 'mol'),
          M: tok('180,16 g/mol', 'Masse molaire de l’aspirine', 180.16, 'g/mol'), m: tok(`${virg(p.mA.toFixed(2))} g`, 'Masse d’aspirine pure et sèche obtenue', p.mA, 'g'),
          Veau: tok(`${p.Veau} mL`, 'Volume d’eau glacée ajoutée', p.Veau, 'mL'), duree: tok(`${p.duree} min`, 'Durée du chauffage', p.duree, 'min'),
        };
        const texte = ['On fait réagir ', T('nAS'), ' d’acide salicylique avec ', T('nAn'), ' d’anhydride éthanoïque (coefficients égaux à 1), en chauffant ', T('duree'), '. Après ajout de ', T('Veau'), ' d’eau glacée, filtration, recristallisation et séchage, on obtient ', T('m'), ' d’aspirine (M = ', T('M'), '). Quel est le rendement de la synthèse ?'];
        return { tokens, derivees: ['n_max = quantité du réactif limitant'], texte, utiles: ['nAS', 'M', 'm'],
          raisons: { nAn: 'L’anhydride est en excès : il ne fixe pas la quantité maximale de produit.', Veau: 'Le volume d’eau glacée sert à faire cristalliser ; il n’entre pas dans le rendement.', duree: 'La durée du chauffage n’entre pas dans le calcul.' },
          cherche: { bonne: 'Le rendement η de la synthèse (en %)', faux: ['La masse d’anhydride à prélever', 'La température de fusion de l’aspirine', 'La quantité d’eau formée'] }, manque: null,
          solution: { txt: 'η = frac(m_exp|n_max × M)', val: 100 * p.mA / (0.0362 * 180.16), u: '%' } };
      }
      const tokens = {
        nAm: tok('0,0275 mol', 'Quantité de 4-aminophénol (réactif limitant)', 0.0275, 'mol'), nAn: tok('0,0423 mol', 'Quantité d’anhydride éthanoïque (en excès)', 0.0423, 'mol'),
        M: tok('151,16 g/mol', 'Masse molaire du paracétamol', 151.16, 'g/mol'), m: tok(`${virg(p.mP.toFixed(2))} g`, 'Masse de paracétamol pur et sec obtenue', p.mP, 'g'),
        Tf: tok(`${p.Tf} °C`, 'Température de fusion mesurée', p.Tf, '°C'),
      };
      const texte = ['On fait réagir ', T('nAm'), ' de 4-aminophénol avec ', T('nAn'), ' d’anhydride éthanoïque (coefficients égaux à 1). On obtient ', T('m'), ' de paracétamol purifié et sec (M = ', T('M'), '), de température de fusion ', T('Tf'), '. Quel est le rendement de la synthèse ?'];
      return { tokens, derivees: ['n_max = quantité du réactif limitant'], texte, utiles: ['nAm', 'M', 'm'],
        raisons: { nAn: 'L’anhydride est en excès : il ne fixe pas la quantité maximale de produit.', Tf: 'La température de fusion contrôle la pureté ; elle n’entre pas dans le calcul.' },
        cherche: { bonne: 'Le rendement η de la synthèse (en %)', faux: ['La masse de 4-aminophénol à peser', 'La pureté du paracétamol', 'Le volume d’anhydride versé'] }, manque: null,
        solution: { txt: 'η = frac(m_exp|n_max × M)', val: 100 * p.mP / (0.0275 * 151.16), u: '%' } };
    }),
  },
];
