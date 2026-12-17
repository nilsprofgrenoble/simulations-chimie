// Exercices ANA, VAL et S'APP de la simulation 445 « Entraînement à la vapeur et distillation sous pression réduite » (BTS Métiers de la chimie, Synthèse).
// Préfixe : vap-. Le REA est la famille « vap-calcul » d'AtelierRealiserBanque.jsx.
// Capacités et notions visées (référentiel BTS MC, « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? », texte exact) :
//   [PRE] « En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole : - de distillation à pression normale ou réduite ; »
//         notion « Distillations simple et fractionnée ; influence de la pression »
//   [NUL] notion « Diagrammes liquide-vapeur avec miscibilité totale, partielle ou nulle à l’état liquide »
//   [CHO] « Choisir la méthode de purification la plus adaptée pour une espèce chimique donnée. » ; « Proposer, à l’aide de données physicochimiques, un protocole d’extraction d’une espèce chimique issue de la nature […] »
// Valeurs physiques réelles (températures d'ébullition, pressions de vapeur calculées par la relation d'Antoine, voir vapModele.js) ; situations inventées.
import { presenter } from './presenter.js';
import { CORPS, vapeurH, teb } from './vapModele.js';

const DOM = 'Entraînement à la vapeur et distillation sous pression réduite';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

// ───────────────────────────── ANA ─────────────────────────────
export const VAP_ANA = [
  // [PRE] Erreur visée : la température d'ébullition serait une constante du corps.
  { id: 'vap-ana-evaporateur', domaine: DOM, titre: 'Évaporer un solvant à 40 °C',
    ...presenter({ contexte: 'Au laboratoire, on élimine l’éthanol d’une solution avec un évaporateur rotatif : le ballon tourne dans un bain à 40 °C, relié à une pompe à vide. L’éthanol bout à 78 °C sous la pression atmosphérique.' }),
    q: 'Pourquoi l’éthanol s’évapore-t-il vite alors que le bain n’est qu’à 40 °C ?', options: [
      F('Le ballon qui tourne chauffe l’éthanol par frottement', 'La rotation étale le liquide en film mince (plus de surface), mais ne le chauffe pas.'),
      V('Sous pression réduite, l’éthanol bout à une température plus basse', 'Quand on abaisse la pression, la température d’ébullition baisse : vers 175 mbar, l’éthanol bout à environ 40 °C.'),
      F('L’éthanol réagit avec l’air aspiré par la pompe', 'Il n’y a pas de réaction : c’est un changement d’état.'),
      F('La pompe aspire directement l’éthanol liquide hors du ballon, sans le chauffer', 'La pompe retire les gaz ; l’éthanol quitte le ballon sous forme de vapeur, puis se condense dans le réfrigérant.'),
    ],
    justification: { q: 'Quel intérêt de travailler à 40 °C ?', options: [
      F('Économiser de l’eau de refroidissement', 'Ce n’est pas la raison principale.'),
      V('Ne pas dégrader les espèces fragiles restées dans le ballon', 'Les espèces dissoutes ne sont pas chauffées au-delà de 40 °C.'),
      F('Faire bouillir aussi le soluté pour le récupérer dans le distillat', 'On veut au contraire garder le soluté dans le ballon.'),
    ] } },

  // [NUL] Erreur visée : la température de palier serait entre les deux Teb.
  { id: 'vap-ana-octane', domaine: DOM, titre: 'Octane et eau dans le même ballon',
    ...presenter({ contexte: 'L’octane (température d’ébullition 126 °C) et l’eau (100 °C) ne sont pas miscibles. On chauffe un mélange des deux liquides sous la pression atmosphérique.' }),
    q: 'Vers quelle température le mélange commence-t-il à bouillir ?', options: [
      V('Vers 90 °C, plus bas que l’eau seule', 'Les deux pressions de vapeur s’ajoutent : leur somme atteint la pression atmosphérique vers 90 °C.'),
      F('Vers 113 °C, entre les deux températures', 'Cela vaudrait pour un mélange miscible ; ici chaque liquide garde sa pression de vapeur.'),
      F('À 126 °C, quand l’octane peut bouillir', 'Le mélange bout bien avant.'),
      F('À 100 °C, quand l’eau bout', 'Le mélange bout avant l’eau seule.'),
    ],
    justification: { q: 'Quelle propriété justifie cette prévision ?', options: [
      F('Les liquides non miscibles se repoussent et s’évaporent l’un l’autre', 'Ils ne se repoussent pas : ils ne se mélangent simplement pas.'),
      F('L’octane est moins dense que l’eau et flotte', 'La densité n’intervient pas dans l’ébullition.'),
      V('Le mélange bout quand P*(eau) + P*(octane) atteint la pression', 'Chaque liquide exerce sa propre pression de vapeur, comme s’il était seul.'),
    ] } },

  // [NUL] Erreur visée : la composition du distillat dépendrait des quantités dans le ballon.
  { id: 'vap-ana-quantites', domaine: DOM, titre: 'Plus d’eau dans le ballon',
    ...presenter({ contexte: 'On entraîne du toluène à la vapeur (palier à 84 °C sous 1 013 mbar). Essai A : 50 g d’eau et 50 g de toluène. Essai B : 150 g d’eau et 50 g de toluène.' }),
    q: 'Le premier distillat de l’essai B est-il plus pauvre en toluène que celui de l’essai A ?', options: [
      F('Oui, trois fois plus pauvre, car il y a trois fois plus d’eau dans le ballon', 'Tant que les deux liquides sont présents, la composition de la vapeur ne dépend pas des quantités.'),
      F('Non, il est plus riche, car l’eau chasse le toluène', 'La vapeur garde la même composition.'),
      V('Non, la composition est la même tant que les deux liquides sont là', 'Elle est fixée par les pressions de vapeur à la température du palier.'),
    ],
    justification: { q: 'Qu’est-ce qui fixe la composition de la vapeur sur le palier ?', options: [
      V('Le rapport des pressions de vapeur à la température du palier', 'n(toluène) divisée par n(eau) est égale à ce rapport.'),
      F('Les masses d’eau et de toluène introduites au départ dans le ballon', 'Elles fixent seulement la durée du palier.'),
      F('La puissance du chauffage', 'Elle fixe le débit de distillat, pas sa composition.'),
    ] } },

  // [CHO] Erreur visée : l'entraînement à la vapeur conviendrait à toute espèce fragile.
  { id: 'vap-ana-glycerol', domaine: DOM, titre: 'Une espèce soluble dans l’eau',
    ...presenter({ contexte: 'Le glycérol bout vers 290 °C et se décompose à cette température ; il est soluble dans l’eau en toutes proportions. Un technicien propose de le purifier par entraînement à la vapeur.' }),
    q: 'Cette proposition convient-elle ?', options: [
      F('Oui : il passera à 100 °C avec la vapeur d’eau', 'Il est miscible à l’eau : on n’a pas deux liquides séparés et les pressions de vapeur ne s’additionnent pas ainsi.'),
      V('Non : il faut une distillation sous pression réduite', 'Miscible à l’eau, il ne peut pas être entraîné à la vapeur ; sous pression réduite, il bout bien plus bas que 290 °C.'),
      F('Non : il suffit de le chauffer très rapidement à 290 °C', 'Il se décomposerait.'),
    ],
    justification: { q: 'Quelle condition l’entraînement à la vapeur exige-t-il ?', options: [
      F('Une espèce de température d’ébullition inférieure à 100 °C', 'Au contraire, on l’utilise pour des espèces qui bouillent haut.'),
      V('Une espèce non miscible (ou très peu soluble) dans l’eau', 'Sans deux phases liquides, pas de palier en dessous de 100 °C.'),
      F('Une espèce plus dense que l’eau', 'La densité ne joue que pour la décantation.'),
    ] } },

  // [PRE] Erreur visée : casser le vide à chaud.
  { id: 'vap-ana-fin', domaine: DOM, titre: 'Arrêter une distillation sous vide',
    ...presenter({ contexte: 'Une distillation sous 50 mbar est terminée. Le ballon est encore chaud. Un élève veut arrêter la pompe et rouvrir aussitôt le robinet d’entrée d’air.' }),
    q: 'Que faut-il faire d’abord ?', options: [
      V('Couper le chauffage et laisser refroidir avant de casser le vide', 'L’air qui rentre sur un résidu très chaud peut l’oxyder ou l’enflammer ; on laisse refroidir, puis on fait entrer l’air doucement.'),
      F('Rien : on peut casser le vide à tout moment, même avec le ballon très chaud', 'Le résidu chaud au contact brutal de l’air est un risque.'),
      F('Augmenter le chauffage pour finir de distiller', 'La distillation est terminée.'),
      F('Retirer le ballon pendant que la pompe tourne', 'On ne démonte jamais un montage sous vide.'),
    ],
    justification: { q: 'Pourquoi ce soin ?', options: [
      F('Pour que le thermomètre garde sa valeur', 'Ce n’est pas une question de mesure.'),
      F('Pour récupérer un peu plus de distillat dans l’éprouvette', 'La distillation est finie.'),
      V('Le résidu chaud peut réagir avec l’air qui rentre', 'Oxydation, inflammation : on casse le vide à froid.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
const HC = vapeurH('chlorobenzene');
export const VAP_VAL = [
  // [NUL] Rapport des masses calculé avec les quantités de matière.
  P({ id: 'vap-val-moles', domaine: DOM, niveau: 2, titre: 'Plus d’eau que de toluène dans le distillat ?', plausible: false,
    ...presenter({ contexte: `Entraînement du toluène à la vapeur, palier à 84 °C : P*(toluène) = 450 mbar ; P*(eau) = 563 mbar ; M(toluène) = 92,1 g/mol ; M(eau) = 18,0 g/mol.`, suite: 'Un élève écrit : « frac(m(toluène)|m(eau)) = frac(450|563) = 0,80 : le distillat contient moins de toluène que d’eau. »' }),
    reperes: [['P*(toluène)', '450 mbar'], ['M(toluène)', '92,1 g/mol']],
    estimation: { q: 'Une molécule de toluène est-elle plus lourde ou plus légère qu’une molécule d’eau ?', aide: 'Comparez les masses molaires.', conclusion: 'Environ 5 fois plus lourde : même avec un peu moins de molécules, le toluène l’emporte en masse (rapport ≈ 4,1).', options: [
      V('Environ 5 fois plus lourde', '92,1 contre 18,0 g/mol.'),
      F('Aussi lourde qu’une molécule d’eau', 'Les masses molaires sont très différentes.'),
      F('Plus légère', 'C’est l’inverse.'),
    ] },
    ver: '0,80 est le rapport des quantités de matière. En masse : frac(450 × 92,1|563 × 18,0) ≈ 4,1 g de toluène par gramme d’eau, soit environ 80 % de toluène dans le distillat.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il a inversé les deux pressions', 'Le toluène est bien au numérateur.'),
      V('Il a oublié les masses molaires', 'Le rapport des pressions donne le rapport des quantités de matière.'),
      F('Il fallait additionner les deux pressions', 'La somme sert à trouver la température du palier.'),
    ] }),

  // [NUL] Calcul juste.
  P({ id: 'vap-val-chloro-ok', domaine: DOM, niveau: 2, titre: 'Le distillat chlorobenzène – eau', plausible: true,
    ...presenter({ contexte: `Entraînement du chlorobenzène à la vapeur : le palier est vers ${Math.round(HC.T)} °C ; P*(chlorobenzène) = ${Math.round(HC.po * 1000)} mbar ; P*(eau) = ${Math.round(HC.pe * 1000)} mbar ; M(chlorobenzène) = 112,6 g/mol ; M(eau) = 18,0 g/mol.`, suite: `Un technicien écrit : « frac(m(chlorobenzène)|m(eau)) = frac(${Math.round(HC.po * 1000)} × 112,6|${Math.round(HC.pe * 1000)} × 18,0) ≈ ${nbf((Math.round(HC.po * 1000) * 112.6) / (Math.round(HC.pe * 1000) * 18.0), 1)} : environ 70 % de chlorobenzène en masse. »` }),
    reperes: [['P*(chlorobenzène)', `${Math.round(HC.po * 1000)} mbar`], ['P*(eau)', `${Math.round(HC.pe * 1000)} mbar`]],
    estimation: { q: 'Les deux pressions de vapeur ont-elles une somme cohérente ?', aide: 'Sur le palier, la somme vaut la pression du montage.', conclusion: `${Math.round(HC.po * 1000)} + ${Math.round(HC.pe * 1000)} ≈ 1 013 mbar : les données sont cohérentes avec un palier sous la pression atmosphérique.`, options: [
      V('Oui, elle vaut environ 1 013 mbar', 'C’est la condition d’ébullition du mélange.'),
      F('Non, elle devrait valoir 2 026 mbar', 'Chaque liquide ne bout pas seul : c’est la somme qui vaut P.'),
      F('Non, elle devrait valoir 100 mbar', 'La distillation se fait sous la pression atmosphérique.'),
    ] },
    ver: `Le rapport des masses tient compte des masses molaires : ${nbf((Math.round(HC.po * 1000) * 112.6) / (Math.round(HC.pe * 1000) * 18.0), 1)} g de chlorobenzène par gramme d’eau, soit environ 70 % en masse. Le résultat est cohérent.`,
    q2: 'Que signifie ce résultat ?',
    options: [
      F('Il faut 2,5 g d’eau pour chaque gramme de chlorobenzène entraîné dans le distillat', 'C’est l’inverse : environ 0,4 g d’eau par gramme de chlorobenzène.'),
      V('Chaque gramme d’eau distillé entraîne environ 2,5 g de chlorobenzène', 'C’est le rapport des masses dans le distillat.'),
      F('Le distillat contient 70 % de molécules de chlorobenzène', '70 % est une proportion en masse ; il y a plus de molécules d’eau.'),
    ] }),

  // [PRE] Température d'ébullition sous pression réduite.
  P({ id: 'vap-val-vide', domaine: DOM, niveau: 1, titre: 'Le toluène bout-il à 111 °C sous 100 mbar ?', plausible: false,
    ...presenter({ contexte: 'On distille du toluène (111 °C sous 1 013 mbar) dans un montage où le manomètre indique 100 mbar.', suite: 'Un élève prévoit : « Le thermomètre indiquera 111 °C pendant la distillation. »' }),
    reperes: [['T éb. sous 1 013 mbar', '111 °C'], ['pression du montage', '100 mbar']],
    estimation: { q: 'Quand la pression diminue, la température d’ébullition…', aide: 'Un liquide bout quand P* = P ; P* augmente avec T.', conclusion: 'Elle diminue : sous 100 mbar, le toluène bout vers 45 °C.', options: [
      F('elle reste la même', 'Elle dépend de la pression.'),
      V('elle diminue', 'Il suffit d’une pression de vapeur plus faible, donc d’une température plus basse.'),
      F('augmente', 'C’est l’inverse.'),
    ] },
    ver: `Sous 100 mbar, P*(toluène) atteint la pression vers ${Math.round(teb('toluene', 0.1))} °C : c’est la température lue en tête. 111 °C est la température d’ébullition sous la pression atmosphérique.`,
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il oublie que la température d’ébullition dépend de la pression', '111 °C ne vaut que sous 1 013 mbar.'),
      F('Il oublie que le thermomètre mesure la température du chauffe-ballon', 'Le thermomètre en tête mesure la température de la vapeur.'),
      F('Il oublie que le toluène se décompose sous vide', 'Le toluène ne se décompose pas.'),
    ] }),

  // [NUL] Palier au-dessus de 100 °C.
  P({ id: 'vap-val-palier', domaine: DOM, niveau: 1, titre: 'Un palier à 105 °C ?', plausible: false,
    ...presenter({ contexte: 'On entraîne à la vapeur, sous la pression atmosphérique, une huile essentielle non miscible à l’eau.', suite: 'Un élève relève une température de palier de 105 °C en tête de colonne, avec deux phases dans le distillat.' }),
    reperes: [['eau seule', 'bout à 100 °C'], ['liquides', 'non miscibles']],
    estimation: { q: 'Le mélange de deux liquides non miscibles bout-il plus haut ou plus bas que l’eau seule ?', aide: 'Les deux pressions de vapeur s’ajoutent.', conclusion: 'Plus bas : un palier au-dessus de 100 °C est impossible sous 1 013 mbar ; le thermomètre est mal placé ou mal étalonné.', options: [
      V('Plus bas que 100 °C', 'La somme des pressions atteint 1 013 mbar avant P*(eau) seule.'),
      F('Plus haut', 'L’huile ajoute sa pression de vapeur, elle ne la retire pas.'),
      F('À la même température', 'Seulement si l’huile n’avait aucune pression de vapeur.'),
    ] },
    ver: 'Avec deux liquides non miscibles, la vapeur apparaît dès que P*(eau) + P*(huile) = 1 013 mbar, donc en dessous de 100 °C. Une lecture de 105 °C signale un thermomètre mal placé (réservoir hors de la vapeur, trop près du chauffage) ou mal étalonné.',
    q2: 'Que conclure ?',
    options: [
      F('L’huile essentielle est miscible à l’eau', 'Le distillat présente deux phases.'),
      V('La mesure est fausse : thermomètre à vérifier', 'Le palier doit être inférieur à 100 °C.'),
      F('La pression atmosphérique était très basse ce jour-là', 'Une pression plus basse donnerait un palier plus bas, pas plus haut.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const VAP_SAPP = [
  {
    id: 'vap-sapp-donnees', domaine: DOM, titre: 'Entraînement à la vapeur : choisir les données utiles', noms: ['Masse d’espèce entraînée par la vapeur', 'Choisir le protocole de distillation'],
    gen: () => ({ org: tire(['toluene', 'chlorobenzene', 'octane']), me: tire([100, 150, 200]), mb: tire([40, 60, 80]), vb: tire([250, 500]), duree: tire([30, 45, 60]), Tdec: tire([180, 190, 200]), Teb2: tire([240, 260, 280]) }),
    build: epure((p, q) => {
      const c = CORPS[p.org], H = vapeurH(p.org), po = Math.round(H.po * 1000), pe = Math.round(H.pe * 1000), Th = Math.round(H.T);
      if (q === 0) {
        const tokens = {
          me: tok(`${p.me} g`, 'Masse d’eau distillée', p.me, 'g'), po: tok(`${po} mbar`, `Pression de vapeur du ${c.nom} sur le palier`, po, 'mbar'), pe: tok(`${pe} mbar`, 'Pression de vapeur de l’eau sur le palier', pe, 'mbar'),
          Mo: tok(`${nbf(c.M, 1)} g/mol`, `Masse molaire du ${c.nom}`, c.M, 'g/mol'), Me: tok('18,0 g/mol', 'Masse molaire de l’eau', 18.0, 'g/mol'),
          Th: tok(`${Th} °C`, 'Température du palier', Th, '°C'), rho: tok(`${nbf(c.rho, 2)}`, `Densité du ${c.nom}`, c.rho, ''), vb: tok(`${p.vb} mL`, 'Volume du ballon', p.vb, 'mL'), duree: tok(`${p.duree} min`, 'Durée de la distillation', p.duree, 'min'),
        };
        const texte = [`On entraîne du ${c.nom} à la vapeur dans un ballon de `, T('vb'), '. Le palier est à ', T('Th'), ' ; à cette température, la pression de vapeur du ', c.nom, ' vaut ', T('po'), ' et celle de l’eau ', T('pe'), `. Données : masse molaire du ${c.nom} `, T('Mo'), ', de l’eau ', T('Me'), ` ; densité du ${c.nom} `, T('rho'), '. En ', T('duree'), ', on recueille ', T('me'), ` d’eau. Quelle masse de ${c.nom} a été entraînée ?`];
        return { tokens, derivees: ['frac(m(org)|m(eau)) = frac(P*(org) × M(org)|P*(eau) × M(eau))'], texte, utiles: ['me', 'po', 'pe', 'Mo', 'Me'],
          raisons: { Th: 'La température du palier ne sert pas au calcul : les pressions de vapeur données lui correspondent déjà.', rho: 'La densité sert à savoir quelle couche est en bas, pas à calculer une masse entraînée.', vb: 'Le volume du ballon ne fixe pas la composition du distillat.', duree: 'La durée ne change pas le rapport des masses dans le distillat.' },
          cherche: { bonne: `La masse de ${c.nom} entraînée (g)`, faux: ['La masse d’eau distillée', 'La température du palier', `Le volume de ${c.nom} dans le ballon`] }, manque: null,
          solution: { txt: 'm(org) = m(eau) × frac(P*(org) × M(org)|P*(eau) × M(eau))', val: p.me * (po * c.M) / (pe * 18.0), u: 'g' } };
      }
      const tokens = {
        Teb2: tok(`${p.Teb2} °C`, 'Température d’ébullition sous 1 013 mbar', p.Teb2, '°C'), Tdec: tok(`${p.Tdec} °C`, 'Température de décomposition', p.Tdec, '°C'),
        mb: tok(`${p.mb} g`, 'Masse à purifier', p.mb, 'g'), vb: tok(`${p.vb} mL`, 'Volume du ballon disponible', p.vb, 'mL'),
      };
      const texte = ['Un ester liquide, miscible à de nombreux solvants organiques, bout à ', T('Teb2'), ' sous la pression atmosphérique mais se décompose dès ', T('Tdec'), '. On doit en purifier ', T('mb'), ' dans un ballon de ', T('vb'), '. Quel protocole de distillation choisir, et quelle donnée le justifie ?'];
      return { tokens, derivees: [], texte, utiles: ['Teb2', 'Tdec'],
        raisons: { mb: 'La masse fixe la taille du montage, pas le choix de la pression.', vb: 'Le volume du ballon n’intervient pas dans le choix de la méthode.' },
        cherche: { bonne: 'La pression à laquelle distiller (réduite ou non)', faux: ['La masse d’ester obtenue', 'La durée de la distillation', 'Le volume de distillat'] }, manque: null,
        solution: { txt: 'T éb. supérieure à la température de décomposition : distillation sous pression réduite', val: p.Teb2, u: '°C' } };
    }),
  },
];
