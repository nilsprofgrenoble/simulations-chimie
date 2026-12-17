// Exercices ANA, VAL et S'APP de la simulation 443 « Catalyse : homogène, hétérogène, enzymatique » (BTS Métiers de la chimie, Synthèse).
// Préfixe : ctl-. Le REA est la famille « ctl-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact, notion « Catalyse ») :
//   [NAT] « Identifier la nature de la catalyse mise en jeu dans une synthèse. » ; « Extraire et exploiter des informations sur les procédés industriels catalysés et biocatalysés. »
//   [BIP] « Expliquer l’intérêt de la catalyse biphasique dans un procédé industriel pour améliorer la protection de l’environnement. »
//   [ENZ] « Identifier une synthèse mettant en jeu une catalyse enzymatique et en citer les principales caractéristiques et les avantages. »
//   [CYC] « Extraire d’un cycle catalytique donné les informations permettant d’expliquer la formation d’un produit principal et de sous-produits ainsi que la spécificité (syn, anti, régiosélectivité, …). »
//   [COU] « Relier l’efficacité d’un catalyseur au coût d’une production »
//   Notions : état de surface, adsorption/désorption, empoisonnement (catalyse hétérogène).
import { presenter } from './presenter.js';

const DOM = 'Catalyse : homogène, hétérogène, enzymatique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const CTL_ANA = [
  // [BIP] Erreur visée : croire que le second solvant sert à déplacer l'équilibre.
  { id: 'ctl-ana-biphasique', domaine: DOM, titre: 'Un catalyseur qui reste dans l’eau',
    ...presenter({ contexte: 'Dans un procédé d’hydroformylation du propène, le catalyseur est un complexe de rhodium rendu soluble dans l’eau. Le propène et l’aldéhyde formé, peu solubles dans l’eau, forment une phase organique au-dessus de la phase aqueuse. La réaction a lieu à la limite des deux phases ; à la sortie du réacteur, on laisse décanter.' }),
    q: 'Quel est le principal intérêt de ce montage à deux phases ?', options: [
      F('Il augmente la constante d’équilibre de la réaction', 'Un catalyseur, et la façon de l’utiliser, ne changent pas l’état d’équilibre.'),
      F('Il évite d’utiliser un métal coûteux comme catalyseur', 'Le catalyseur reste un complexe de rhodium, métal très coûteux.'),
      V('Il sépare le catalyseur du produit par décantation', 'Le rhodium reste dans la phase aqueuse, l’aldéhyde dans la phase organique : une simple décantation les sépare et la phase aqueuse est renvoyée au réacteur.'),
      F('Il rend la réaction plus rapide qu’en une seule phase', 'Le contact entre les réactifs et le catalyseur est au contraire plus difficile ; ce n’est pas le but recherché.'),
    ],
    justification: { q: 'En quoi est-ce favorable à l’environnement ?', options: [
      V('Moins de métal perdu, récupération sans distillation', 'Le catalyseur est recyclé presque entièrement, sans étape de séparation coûteuse en énergie, et le produit contient très peu de métal.'),
      F('L’eau détruit les sous-produits toxiques de la réaction', 'L’eau sert de phase pour le catalyseur ; elle ne détruit rien.'),
      F('Le rhodium devient inoffensif quand il est dissous dans l’eau', 'Sa toxicité ne change pas ; l’intérêt est de ne pas le perdre.'),
    ] } },

  // [NAT] état de surface. Erreur visée : seule la masse de catalyseur compterait.
  { id: 'ctl-ana-surface', domaine: DOM, titre: 'Poudre ou pastilles ?',
    ...presenter({ contexte: 'On hydrogène une huile avec 5,0 g de nickel. Essai A : le nickel est en pastilles de 5 mm. Essai B : la même masse de nickel est une poudre très fine. Tout le reste est identique.' }),
    q: 'Quel essai est le plus rapide ?', options: [
      F('Les deux : la masse de catalyseur est la même', 'C’est la surface du métal qui compte, pas sa masse.'),
      V('L’essai B, avec la poudre très fine', 'Une poudre fine offre beaucoup plus de surface, donc beaucoup plus de sites où la réaction se produit.'),
      F('L’essai A, car les pastilles sont plus lourdes', 'Les pastilles ont la même masse que la poudre.'),
      F('Aucun : le nickel ne sert à rien ici', 'Le nickel catalyse l’hydrogénation ; sans lui, elle serait extrêmement lente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('La poudre se dissout dans l’huile et devient homogène', 'Le nickel ne se dissout pas : la catalyse reste hétérogène.'),
      F('La poudre abaisse davantage l’énergie d’activation', 'Le chemin réactionnel est le même ; il y a seulement plus de sites.'),
      V('La réaction a lieu en surface : plus de sites', 'Adsorption, réaction et désorption se font en surface : la vitesse dépend du nombre de sites accessibles.'),
    ] } },

  // [NAT] empoisonnement. Erreur visée : purifier pour la qualité du produit seulement.
  { id: 'ctl-ana-poison', domaine: DOM, titre: 'Désulfurer avant la synthèse',
    ...presenter({ contexte: 'Avant d’envoyer le mélange CO + H₂ sur le catalyseur au cuivre et à l’oxyde de zinc de la synthèse du méthanol, on élimine soigneusement les traces de sulfure d’hydrogène H₂S. Le soufre se fixe très fortement sur le cuivre.' }),
    q: 'Que se passerait-il sans cette désulfuration ?', options: [
      F('Le soufre déplacerait l’équilibre vers le méthanol', 'Le soufre n’intervient pas dans l’équation de la synthèse.'),
      F('Le cuivre deviendrait un catalyseur homogène', 'Le cuivre reste solide.'),
      F('Rien : un catalyseur n’est jamais modifié', 'Un catalyseur est régénéré à chaque cycle, mais il peut être abîmé par un poison.'),
      V('Le catalyseur perdrait peu à peu son activité', 'Les atomes de soufre occupent durablement des sites de la surface : ils ne servent plus. C’est l’empoisonnement.'),
    ],
    justification: { q: 'Pourquoi l’effet du soufre est-il durable ?', options: [
      V('Il ne se désorbe pas : les sites restent bloqués', 'Il reste fixé sur la surface, contrairement aux réactifs qui s’en détachent après réaction.'),
      F('Il augmente l’énergie d’activation de la réaction', 'Il ne change pas le chemin réactionnel : il supprime des sites.'),
      F('Il consomme le dihydrogène et arrête la réaction', 'Il s’agit de traces : c’est l’effet sur le catalyseur qui compte.'),
    ] } },

  // [ENZ] Erreur visée : chauffer accélérerait toujours.
  { id: 'ctl-ana-lessive', domaine: DOM, titre: 'Laver plus chaud ?',
    ...presenter({ contexte: 'Une lessive « aux enzymes » contient des protéases, qui dégradent les taches de protéines (sang, œuf). Son fabricant conseille de laver entre 30 et 40 °C. Un utilisateur lave à 90 °C « pour que les enzymes travaillent plus vite ».' }),
    q: 'Les taches de protéines seront-elles mieux dégradées à 90 °C ?', options: [
      F('Oui : chauffer accélère toujours une réaction', 'C’est vrai tant que le catalyseur reste intact ; une enzyme ne résiste pas à 90 °C.'),
      F('Oui, mais seulement si l’on ajoute plus de lessive', 'Ajouter de l’enzyme ne sert à rien si elle est dénaturée.'),
      V('Non : les enzymes sont dénaturées à 90 °C', 'Les protéases perdent leur forme : leur site actif n’accueille plus le substrat.'),
      F('Non, car l’eau chaude dissout les enzymes', 'Les enzymes sont dissoutes à toute température ; elles sont dénaturées par la chaleur.'),
    ],
    justification: { q: 'Quelle caractéristique d’une enzyme explique ce conseil ?', options: [
      F('Elle est consommée par la réaction qu’elle catalyse', 'Comme tout catalyseur, elle est régénérée.'),
      V('C’est une protéine : sa forme dépend de la température', 'Au-delà d’une certaine température, la protéine se déforme (dénaturation).'),
      F('Elle ne fonctionne qu’à la température du corps humain', 'Beaucoup d’enzymes fonctionnent à d’autres températures, dans une plage limitée.'),
    ] } },

  // [CYC] spécificité syn de l'hydrogénation catalytique.
  { id: 'ctl-ana-syn', domaine: DOM, titre: 'Hydrogéner un alcène cyclique',
    ...presenter({ contexte: 'On hydrogène le 1,2-diméthylcyclopentène sur du palladium : l’alcène s’adsorbe à plat sur le métal, par une de ses faces, et les deux atomes d’hydrogène, fixés sur la surface, se lient l’un après l’autre aux deux carbones de la double liaison.' }),
    q: 'Quel produit obtient-on majoritairement ?', options: [
      V('Le cis-1,2-diméthylcyclopentane', 'Les deux H arrivent par la face tournée vers le métal : addition syn ; les deux méthyles se retrouvent du même côté du cycle.'),
      F('Le trans-1,2-diméthylcyclopentane', 'Il faudrait que les deux H arrivent par des faces opposées (addition anti) : impossible depuis une même surface.'),
      F('Un mélange égal de cis et de trans', 'L’addition se fait essentiellement par la face adsorbée : elle est stéréospécifique.'),
      F('Le 1,1-diméthylcyclopentane', 'Les H se fixent sur les deux carbones de la double liaison ; les méthyles ne changent pas de place.'),
    ],
    justification: { q: 'Quelle information du mécanisme permet de conclure ?', options: [
      F('Le palladium est un métal de transition', 'C’est vrai, mais c’est la géométrie de l’adsorption qui fixe le produit.'),
      F('La réaction se fait sous pression de dihydrogène', 'La pression agit sur la vitesse, pas sur la face d’attaque.'),
      V('Les deux H viennent de la même surface', 'Ils sont apportés par le métal, donc par la même face de l’alcène : addition syn.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const CTL_VAL = [
  // [COU] Erreur visée : unités différentes dans le rapport.
  P({ id: 'ctl-val-ton-unites', domaine: DOM, niveau: 2, titre: 'Un nombre de cycles trop petit', plausible: false,
    ...presenter({ contexte: 'Dans une hydrogénation, 0,50 mmol d’un complexe de rhodium permet d’obtenir 2,0 mol de produit.', suite: 'Un élève écrit : « TON = frac(2,0|0,50) = 4,0. Le catalyseur ne fait que 4 cycles. »' }),
    reperes: [['n(produit)', '2,0 mol'], ['n(catalyseur)', '0,50 mmol']],
    estimation: { q: 'Que vaut 2,0 mol en mmol ?', aide: '1 mol = 1 000 mmol.', conclusion: '2,0 mol = 2 000 mmol : le rapport vaut 4 000, pas 4.', options: [
      F('0,0020 mmol', 'On multiplie par 1 000 pour passer des mol aux mmol.'),
      V('2 000 mmol', '2,0 × 1 000 = 2 000 mmol.'),
      F('200 mmol', '1 mol vaut 1 000 mmol, pas 100.'),
    ] },
    ver: 'Les deux quantités doivent être dans la même unité : TON = frac(2 000 mmol|0,50 mmol) = 4 000. Un catalyseur qui ne ferait que 4 cycles serait très peu efficace.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Le rapport est inversé : catalyseur au numérateur', 'Le produit est bien au numérateur.'),
      V('Les quantités ne sont pas dans la même unité', 'mol au numérateur, mmol au dénominateur : il fallait convertir.'),
      F('Il fallait multiplier les deux quantités', 'TON est un rapport : produit divisé par catalyseur.'),
    ] }),

  // [COU] Calcul juste.
  P({ id: 'ctl-val-ton-ok', domaine: DOM, niveau: 2, titre: 'Un catalyseur efficace', plausible: true,
    ...presenter({ contexte: 'Une synthèse utilise 0,25 mmol d’un catalyseur au palladium et donne 1,5 mol de produit.', suite: 'Un élève écrit : « n(produit) = 1 500 mmol ; TON = frac(1 500|0,25) = 6 000. »' }),
    reperes: [['n(produit)', '1 500 mmol'], ['n(catalyseur)', '0,25 mmol']],
    estimation: { q: 'Diviser par 0,25 revient à…', aide: '0,25 = un quart.', conclusion: '1 500 × 4 = 6 000 : le résultat est cohérent.', options: [
      F('diviser par 4', 'Diviser par un quart, c’est multiplier par 4.'),
      V('multiplier par 4', 'frac(1|0,25) = 4.'),
      F('multiplier par 25', 'frac(1|0,25) vaut 4, pas 25.'),
    ] },
    ver: 'Les unités sont cohérentes (mmol et mmol) et le rapport est dans le bon sens : TON = 6 000, sans unité. C’est un ordre de grandeur courant pour un catalyseur au palladium.',
    q2: 'Que signifie ce résultat ?',
    options: [
      V('Chaque entité de catalyseur a fait environ 6 000 cycles', 'C’est la définition du nombre de cycles.'),
      F('Il faut 6 000 fois plus de catalyseur que de produit', 'C’est l’inverse : il faut 6 000 fois moins de catalyseur.'),
      F('Le rendement de la synthèse vaut 6 000 %', 'TON n’est pas un rendement.'),
    ] }),

  // [NAT] Erreur visée : un catalyseur changerait l'état final.
  P({ id: 'ctl-val-equilibre', domaine: DOM, niveau: 1, titre: 'Plus de catalyseur, plus d’ester ?', plausible: false,
    ...presenter({ contexte: 'Estérification de l’acide éthanoïque par l’éthanol (1 mol de chaque), catalysée par l’acide sulfurique. Le rendement à l’équilibre est d’environ 67 %.', suite: 'Un élève annonce : « En mettant deux fois plus d’acide sulfurique, on obtiendra 85 % d’ester à l’équilibre. »' }),
    reperes: [['rendement à l’équilibre', '67 %'], ['catalyseur', 'doublé']],
    estimation: { q: 'Que change un catalyseur ?', aide: 'Pensez au profil énergétique : les réactifs et les produits sont-ils les mêmes ?', conclusion: 'Le catalyseur change la vitesse, pas l’état d’équilibre : on atteint 67 % plus vite, pas 85 %.', options: [
      V('La durée pour atteindre l’équilibre', 'Il ouvre un chemin plus rapide vers le même état final.'),
      F('La constante d’équilibre K° de la réaction', 'K° ne dépend que de la réaction et de la température.'),
      F('L’équation de la réaction', 'Le catalyseur n’apparaît pas dans le bilan.'),
    ] },
    ver: 'Un catalyseur accélère l’arrivée à l’équilibre sans le déplacer : le rendement reste de 67 %. Pour l’augmenter, il faut mettre un réactif en excès ou éliminer un produit (l’eau, par exemple).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il fallait quatre fois plus d’acide pour atteindre 85 %', 'Aucune quantité de catalyseur ne déplace l’équilibre.'),
      V('Un catalyseur ne change pas l’état d’équilibre', 'Il ne change que la vitesse.'),
      F('L’acide sulfurique n’est pas un catalyseur ici', 'Ses ions H⁺ catalysent bien l’estérification (catalyse homogène).'),
    ] }),

  // [COU] Erreur visée : oublier la réutilisation.
  P({ id: 'ctl-val-cout', domaine: DOM, niveau: 2, titre: 'Le prix du catalyseur par kilogramme', plausible: false,
    ...presenter({ contexte: 'On charge 20 g d’un catalyseur solide qui coûte 50 € le gramme. Chaque lot donne 100 kg de produit ; le catalyseur, récupéré par filtration, sert pour 10 lots.', suite: 'Un technicien écrit : « Coût du catalyseur : frac(20 × 50|100) = 10 € par kilogramme de produit. »' }),
    reperes: [['charge', '20 g à 50 €/g'], ['production', '10 lots de 100 kg']],
    estimation: { q: 'Quelle masse de produit la charge de catalyseur permet-elle de fabriquer ?', aide: 'Elle sert pour 10 lots.', conclusion: '1 000 kg : le coût est frac(1 000 €|1 000 kg) = 1,0 €/kg.', options: [
      F('100 kg', 'C’est un seul lot ; la charge en sert dix.'),
      V('1 000 kg', '10 lots × 100 kg.'),
      F('10 000 kg', '10 lots de 100 kg font 1 000 kg, pas 10 000.'),
    ] },
    ver: 'La charge (20 × 50 = 1 000 €) est amortie sur 10 lots, soit 1 000 kg : 1,0 €/kg. Le calcul du technicien correspond à un catalyseur jeté après un seul lot.',
    q2: 'Quelle est l’erreur du technicien ?',
    options: [
      V('Il oublie que la charge sert pour 10 lots', 'Il faut répartir son prix sur 1 000 kg.'),
      F('Il aurait dû multiplier par le nombre de lots', 'Multiplier donnerait 100 €/kg : c’est l’inverse.'),
      F('Il a mal calculé le prix de la charge', '20 × 50 = 1 000 € est juste.'),
    ] }),

  // [ENZ] Erreur visée : règle « ×2 tous les 10 °C » appliquée à une enzyme.
  P({ id: 'ctl-val-enzyme-chaud', domaine: DOM, niveau: 1, titre: 'Une enzyme huit fois plus rapide ?', plausible: false,
    ...presenter({ contexte: 'Une enzyme de levure, dont l’activité est maximale vers 35 °C, catalyse une réaction à 37 °C.', suite: 'Un technicien prévoit : « Une réaction va environ deux fois plus vite tous les 10 °C : à 67 °C, elle ira 8 fois plus vite. »' }),
    reperes: [['activité maximale', 'vers 35 °C'], ['température prévue', '67 °C']],
    estimation: { q: 'Que devient une protéine chauffée vers 67 °C pendant la réaction ?', aide: 'Pensez au blanc d’œuf qui cuit.', conclusion: 'Elle se dénature : l’activité s’effondre au lieu d’être multipliée par 8.', options: [
      F('Elle garde sa forme et son activité', 'Au-delà de son optimum, une enzyme perd rapidement sa forme.'),
      F('Elle se dissout mieux dans l’eau chaude', 'Le problème n’est pas la solubilité.'),
      V('Elle se déforme (dénaturation)', 'Son site actif n’accueille plus le substrat.'),
    ] },
    ver: 'La règle « deux fois plus vite tous les 10 °C » ne vaut que si le catalyseur reste intact. Une enzyme dont l’optimum est vers 35 °C est dénaturée à 67 °C : la réaction devient beaucoup plus lente.',
    q2: 'Pourquoi la prévision est-elle fausse ?',
    options: [
      F('Le facteur est 3 et non 2 tous les 10 °C', 'Le problème n’est pas la valeur du facteur.'),
      F('La température ne joue jamais sur une réaction enzymatique', 'Elle joue : elle accélère jusqu’à l’optimum, puis dénature.'),
      V('L’enzyme est dénaturée bien avant 67 °C', 'Au-delà de l’optimum, l’activité chute.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const CTL_SAPP = [
  {
    id: 'ctl-sapp-cout', domaine: DOM, titre: 'Catalyse : choisir les données utiles', noms: ['Coût du catalyseur par kilogramme', 'Nombre de cycles du catalyseur'],
    gen: () => ({ mCat: tire([10, 20, 40]), prix: tire([40, 60, 80]), mP: tire([100, 150, 200]), lots: tire([5, 10, 20]), nP: tire([800, 1000, 1500]), T: tire([60, 80, 120]), duree: tire([4, 6, 8]) }),
    build: epure((p, q) => {
      const nPd = p.mCat * 0.05 / 106.4 * 1000;                    // mmol de palladium (charbon à 5 % en masse de Pd)
      const tokens = {
        mCat: tok(`${p.mCat} g`, 'Masse de catalyseur chargée', p.mCat, 'g'), prix: tok(`${p.prix} €/g`, 'Prix du catalyseur', p.prix, '€/g'),
        mP: tok(`${p.mP} kg`, 'Masse de produit par lot', p.mP, 'kg'), lots: tok(`${p.lots} lots`, 'Nombre de lots faits avec la même charge', p.lots, ''),
        nP: tok(`${p.nP} mol`, 'Quantité de produit par lot', p.nP, 'mol'), nPd: tok(`${nbf(nPd, 1)} mmol`, 'Quantité de palladium dans la charge', nPd, 'mmol'),
        T: tok(`${p.T} °C`, 'Température de la réaction', p.T, '°C'), duree: tok(`${p.duree} h`, 'Durée d’un lot', p.duree, 'h'),
      };
      const raisons = { T: 'La température agit sur la vitesse, pas sur le coût du catalyseur ni sur le nombre de cycles.', duree: 'La durée d’un lot ne change pas la quantité de catalyseur ni la quantité de produit.' };
      const texte = ['Une hydrogénation est catalysée par du palladium sur charbon. On charge ', T('mCat'), ' de catalyseur, acheté ', T('prix'), ' ; cette charge contient ', T('nPd'), ' de palladium. Chaque lot, chauffé à ', T('T'), ' pendant ', T('duree'), ', donne ', T('mP'), ' de produit, soit ', T('nP'), '. Le catalyseur est filtré et réutilisé : la même charge sert pour ', T('lots'), '.'];
      if (q === 0) {
        const c = p.mCat * p.prix / (p.mP * p.lots);
        return { tokens, derivees: ['coût = frac(m(catalyseur) × prix|nombre de lots × m(produit))'], texte: [...texte, ' Quel est le coût du catalyseur par kilogramme de produit ?'], utiles: ['mCat', 'prix', 'mP', 'lots'],
          raisons: { ...raisons, nP: 'Le coût par kilogramme se calcule avec les masses ; la quantité de produit en mol n’est pas utile.', nPd: 'Le prix est donné par gramme de catalyseur : la quantité de palladium n’est pas utile.' },
          cherche: { bonne: 'Le coût du catalyseur par kilogramme de produit (€/kg)', faux: ['Le prix d’un gramme de catalyseur (€/g), déjà donné', 'Le nombre de cycles du catalyseur sur la durée de vie', 'La masse de produit obtenue dans un seul lot (kg)'] }, manque: null, solution: { txt: 'coût = frac(m(catalyseur) × prix|nombre de lots × m(produit))', val: c, u: '€/kg' } };
      }
      const ton = p.nP * 1000 / nPd;
      return { tokens, derivees: ['TON = frac(n(produit)|n(catalyseur))'], texte: [...texte, ' Quel est le nombre de cycles du palladium sur un lot ?'], utiles: ['nP', 'nPd'],
        raisons: { ...raisons, mCat: 'On compte les cycles avec les quantités de matière : la masse de catalyseur ne suffit pas (il ne contient que 5 % de palladium).', prix: 'Le prix n’intervient pas dans le nombre de cycles.', mP: 'On utilise la quantité de produit en mol, pas sa masse.', lots: 'On demande les cycles sur un seul lot.' },
        cherche: { bonne: 'Le nombre de cycles TON du palladium (sans unité)', faux: ['Le coût du catalyseur par kilogramme de produit (€/kg)', 'Le rendement de la synthèse en produit', 'La masse de palladium contenue dans la charge (g)'] }, manque: null, solution: { txt: 'TON = frac(n(produit)|n(palladium))', val: ton, u: '' } };
    }),
  },
];
