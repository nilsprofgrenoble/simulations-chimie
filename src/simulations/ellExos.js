// Exercices ANA, VAL et S'APP de la simulation 440 « Extraction liquide-liquide : partage, extractions successives et bilan de matière »
// (BTS Métiers de la chimie, Synthèse : extraction). Préfixe : ell-. Le REA est la famille « ell-calcul » d'AtelierRealiserBanque.jsx.
// Capacités exigibles visées (référentiel BTS MC, texte exact, module « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? ») :
//   [BILAN] « Réaliser le bilan de matière d’un procédé d’extraction. »
//   [SOLV] « Choisir la nature et la quantité d’un solvant d’extraction en minimisant les impacts environnementaux. »
//   [ECH] « Adapter un protocole expérimental d’extraction liquide-liquide à l’échelle industrielle pour la conduite d’une opération d’extraction discontinue ou continue. »
//   notions : « courbes de partage, relargage, lavage, séchage » ; « procédé d’extraction continu ou discontinu ».
import { presenter } from './presenter.js';

const DOM = 'Extraction liquide-liquide : partage et bilan de matière';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const AMPOULE = 'Dans une ampoule à décanter, on extrait un soluté E dissous dans l’eau par un solvant non miscible à l’eau. On note K le coefficient de partage de E (K = frac(c_org|c_aq) à l’équilibre, sans unité), n₀ la quantité de E au départ, n_aq et n_org les quantités dans l’eau et dans le solvant après décantation, V_aq et V_org les volumes des deux phases.';
const COLONNE = 'Une colonne d’extraction continue fonctionne en régime permanent : la solution aqueuse (débit Q_aq, concentration de E à l’entrée c₀) descend, le solvant pur (débit Q_org) monte à contre-courant. Le raffinat sort à la concentration c_R, l’extrait à la concentration c_E. On admet que les débits ne changent pas dans la colonne.';

// ───────────────────────────── ANA ─────────────────────────────
export const ELL_ANA = [
  // [SOLV] Erreur visée : « une grande extraction vaut mieux que plusieurs petites ».
  { id: 'ell-ana-fractionner', domaine: DOM, titre: 'Une grande extraction ou trois petites ?',
    ...presenter({ contexte: `${AMPOULE} On dispose de 60${NB}mL de solvant. Option 1 : une extraction avec 60${NB}mL. Option 2 : trois extractions successives de 20${NB}mL, avec du solvant neuf à chaque fois.` }),
    q: 'Quelle option laisse le moins de E dans l’eau ?', options: [
      F('L’option 1, car le solvant est en plus grand volume à la fois', 'À chaque extraction, l’eau est de nouveau « vidée » par du solvant neuf : l’option 2 est plus efficace.'),
      F('Les deux options sont équivalentes', 'Le volume total est le même, mais pas le résultat : fractionner extrait davantage.'),
      V('L’option 2 : trois petites extractions', 'Chaque extraction divise la quantité restante ; trois divisions successives l’emportent sur une seule.'),
      F('On ne peut rien dire sans connaître K', 'Quel que soit K positif, fractionner le même volume total améliore le rendement.'),
    ],
    justification: { q: 'Quelle écriture le montre ?', options: [
      V('Trois divisions successives par 1 + K·frac(20|V_aq)', 'Trois divisions successives par 1 + K·frac(20|V_aq) laissent moins qu’une seule par 1 + K·frac(60|V_aq).'),
      F('n₀ = n_aq + n_org, qui ne dépend pas du nombre d’extractions', 'Ce bilan est vrai, mais il ne compare pas les deux options.'),
      F('K = frac(c_org|c_aq), qui ne dépend que du solvant', 'K est le même dans les deux cas ; c’est la répétition qui fait la différence.'),
    ] } },

  // [SOLV] Erreur visée : « K plus grand » n'aurait pas d'effet sur la quantité restante.
  { id: 'ell-ana-k', domaine: DOM, titre: 'Un solvant qui dissout mieux E',
    ...presenter({ contexte: `${AMPOULE} On garde les mêmes volumes et on remplace le solvant par un autre, non miscible à l’eau, pour lequel K est deux fois plus grand.` }),
    q: 'Que devient la quantité n_aq restant dans l’eau après une extraction ?', options: [
      F('Elle est divisée par 2 exactement', 'n_aq = frac(n₀|1 + K·frac(V_org|V_aq)) : à cause du « 1 + », doubler K ne divise pas n_aq par 2.'),
      V('Elle diminue, car E passe plus dans le solvant', 'K plus grand : le dénominateur 1 + K·frac(V_org|V_aq) augmente, donc n_aq diminue.'),
      F('Elle augmente', 'Un K plus grand fait passer davantage de E dans le solvant.'),
      F('Elle ne change pas, car les volumes sont les mêmes', 'K intervient dans le partage : il change la répartition de E.'),
    ],
    justification: { q: 'Pourquoi ne choisit-on pas toujours le solvant au plus grand K ?', options: [
      F('Parce qu’un K grand donne un mauvais rendement', 'Au contraire, un K grand améliore le rendement.'),
      F('Parce que K dépend du volume de solvant', 'K ne dépend que du soluté, du solvant et de la température.'),
      V('Parce que la sécurité compte aussi', 'Un solvant halogéné au grand K peut être écarté s’il est dangereux ou polluant.'),
    ] } },

  // [BILAN] Erreur visée : oublier le rapport des volumes.
  { id: 'ell-ana-volume-eau', domaine: DOM, titre: 'Plus d’eau à extraire',
    ...presenter({ contexte: `${AMPOULE} La même quantité n₀ de E est dissoute dans deux fois plus d’eau (V_aq double). On extrait avec le même solvant et le même volume V_org.` }),
    q: 'Que devient le rendement d’extraction ?', options: [
      V('Il diminue, car frac(V_org|V_aq) diminue', 'Le rapport frac(V_org|V_aq) est divisé par 2 : le dénominateur 1 + K·frac(V_org|V_aq) diminue, n_aq augmente.'),
      F('Il ne change pas, car n₀ est le même', 'Le rendement dépend de K et du rapport des volumes, pas de n₀.'),
      F('Il augmente, car E est plus dilué dans l’eau', 'Plus d’eau retient plus de E : le rendement baisse.'),
      F('Il est divisé par 2, car le volume double', 'Le rendement baisse, mais pas de moitié exactement.'),
    ],
    justification: { q: 'Que faut-il changer pour retrouver le même rendement en une extraction ?', options: [
      F('Doubler la quantité n₀ de E dissoute', 'Le rendement ne dépend pas de n₀ (soluté dilué).'),
      V('Doubler aussi le volume de solvant V_org', 'Seul le rapport frac(V_org|V_aq) compte : on le rétablit.'),
      F('Prendre un solvant de K deux fois plus petit', 'Diminuer K ferait encore baisser le rendement.'),
    ] } },

  // [ECH] Erreur visée : un débit de solvant plus grand rendrait l'extrait plus concentré.
  { id: 'ell-ana-continu', domaine: DOM, titre: 'Plus de solvant dans la colonne',
    ...presenter({ contexte: `${COLONNE} On augmente le débit de solvant Q_org ; on admet que c₀, Q_aq et la concentration du raffinat c_R ne changent pas.` }),
    q: 'Que devient la concentration de l’extrait c_E ?', options: [
      F('Elle augmente, car il y a plus de solvant pour extraire', 'La même quantité de E par heure se répartit dans plus de solvant : l’extrait est plus dilué.'),
      F('Elle ne change pas, car c_R est fixée', 'c_R fixe la quantité extraite par heure, pas la concentration de l’extrait.'),
      F('Elle devient égale à c₀', 'Rien ne l’impose : c_E dépend du rapport des débits.'),
      V('Elle diminue : l’extrait est plus dilué', 'Q_org·c_E = Q_aq·(c₀ − c_R) est fixé : si Q_org augmente, c_E diminue.'),
    ],
    justification: { q: 'Quel inconvénient a un extrait plus dilué ?', options: [
      V('Plus de solvant à évaporer ensuite', 'Récupérer E demande d’éliminer davantage de solvant : plus d’énergie, plus de solvant à recycler.'),
      F('Le rendement d’extraction de la colonne baisse', 'Ici, c_R ne change pas : le rendement est le même.'),
      F('E se dégrade dans le solvant', 'Rien ne l’indique : la dilution ne dégrade pas E.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const ELL_VAL = [
  // [BILAN] Erreur visée : additionner les rendements de deux extractions.
  P({ id: 'ell-val-somme', domaine: DOM, niveau: 2, titre: 'Deux extractions, deux rendements additionnés', plausible: false,
    ...presenter({ contexte: `${AMPOULE} Une extraction avec 50${NB}mL de solvant donne un rendement de 67${NB}%.`,
      suite: 'Un élève écrit : « Avec deux extractions de 50 mL, le rendement vaut 2 × 67 = 134 %. »' }),
    reperes: [['rendement d’une extraction', '67 %']],
    estimation: { q: 'Un rendement d’extraction peut-il dépasser 100 % ?', aide: 'Le rendement est la part de E passée dans le solvant.', conclusion: 'Non : on ne peut pas extraire plus de E qu’il n’y en a. 134 % est impossible.', options: [
      F('Oui, avec un bon solvant', 'Même avec un très bon solvant, on ne crée pas de matière.'),
      F('Oui, si l’on fait plusieurs extractions', 'Les extractions successives se partagent le même n₀ : le total reste au plus égal à n₀.'),
      V('Non, il est au plus de 100 %', 'η = frac(n_org|n₀) avec n_org ≤ n₀.'),
    ] },
    ver: 'Le rendement ne s’additionne pas : la seconde extraction ne travaille que sur ce qui reste dans l’eau. Il reste frac(1|3) de n₀ après la première, puis frac(1|3) de ce reste après la seconde, soit frac(1|9) de n₀ : η = 1 − frac(1|9) ≈ 89 %.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il aurait dû garder 67 %, car K ne change pas', 'La seconde extraction récupère encore une partie de E : le rendement augmente.'),
      V('La 2e extraction ne part que de ce qui reste', 'Elle extrait 67 % du reste, pas 67 % de n₀.'),
      F('Il aurait dû multiplier 67 % par 67 %', 'On multiplie les parts restantes (frac(1|3) × frac(1|3)), pas les rendements.'),
    ] }),

  // [BILAN] Calcul juste.
  P({ id: 'ell-val-ok', domaine: DOM, niveau: 2, titre: 'Une extraction avec des volumes égaux', plausible: true,
    ...presenter({ contexte: `${AMPOULE} n₀ = 5,0${NB}mmol ; V_aq = 50${NB}mL ; V_org = 50${NB}mL ; K = 3,0.`,
      suite: 'Un élève écrit : « n_aq = frac(5,0|1 + 3,0 × 1,0) = 1,25 mmol, donc η = frac(5,0 − 1,25|5,0) = 75 %. »' }),
    reperes: [['frac(V_org|V_aq)', '1,0']],
    estimation: { q: 'À volumes égaux, que vaut le rapport frac(c_org|c_aq) à l’équilibre, et donc frac(n_org|n_aq) ?', aide: 'Avec des volumes égaux, le rapport des quantités est celui des concentrations.', conclusion: 'n_org = 3 n_aq, donc n_aq est le quart de n₀ : 1,25 mmol, et η = 75 %.', options: [
      F('1, car les volumes sont égaux', 'Les volumes égaux ne rendent pas les concentrations égales : c’est K qui fixe leur rapport.'),
      V('3,0', 'frac(n_org|n_aq) = frac(c_org·V_org|c_aq·V_aq) = K = 3,0.'),
      F('frac(1|3)', 'Le rapport est inversé : E est plus concentré dans le solvant.'),
    ] },
    ver: 'n_aq = frac(5,0|4,0) = 1,25 mmol ; n_org = 3,75 mmol, soit 3 fois n_aq, comme le veut K = 3,0 à volumes égaux. η = frac(3,75|5,0) = 75 %. Le calcul est juste.',
    q2: 'Que vérifie-t-on en comparant n_org et n_aq ?',
    options: [
      F('Que le solvant est bien non miscible', 'Ce contrôle porte sur le partage, pas sur la miscibilité.'),
      V('Que le partage respecte bien K', 'À volumes égaux, frac(n_org|n_aq) doit valoir K.'),
      F('Que l’extraction est totale', 'Il reste 1,25 mmol dans l’eau : elle n’est pas totale.'),
    ] }),

  // [BILAN] Erreur visée : appliquer K aux quantités au lieu des concentrations.
  P({ id: 'ell-val-quantites', domaine: DOM, niveau: 2, titre: 'K appliqué aux quantités', plausible: false,
    ...presenter({ contexte: `${AMPOULE} n₀ = 10${NB}mmol ; V_aq = 200${NB}mL ; V_org = 50${NB}mL ; K = 4,0.`,
      suite: 'Un élève écrit : « n_org = 4 × n_aq, donc n_aq = frac(10|5) = 2,0 mmol et η = 80 %. »' }),
    reperes: [['K', '4,0'], ['frac(V_org|V_aq)', '0,25']],
    estimation: { q: 'Que vaut K·frac(V_org|V_aq) ?', aide: 'K multiplie le rapport du volume de solvant au volume d’eau.', conclusion: 'K·frac(V_org|V_aq) = 4,0 × 0,25 = 1,0 : n_org = n_aq, donc la moitié de E seulement passe dans le solvant.', options: [
      V('1,0', '4,0 × frac(50|200) = 1,0.'),
      F('4,00', 'C’est K seul : il manque le rapport des volumes.'),
      F('16,0', 'Le rapport des volumes est inversé : 4,0 × frac(200|50) = 16,0.'),
    ] },
    ver: 'K relie des concentrations : n_org = K·frac(V_org|V_aq)·n_aq = 1,0 × n_aq. Donc n_aq = frac(10|2,0) = 5,0 mmol et η = 50 %, pas 80 %. Il y a 4 fois plus d’eau que de solvant.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il fallait diviser par K au lieu de multiplier', 'K est bien au numérateur de n_org ; l’oubli est ailleurs.'),
      F('n₀ = 10 mmol est mal recopié dans le calcul', 'La donnée n₀ est juste.'),
      V('Il a oublié le rapport des volumes', 'K = frac(c_org|c_aq) : les quantités font intervenir V_org et V_aq.'),
    ] }),

  // [ECH] Erreur visée : erreur de signe dans le bilan du procédé continu.
  P({ id: 'ell-val-continu', domaine: DOM, niveau: 2, titre: 'Un extrait trop concentré', plausible: false,
    ...presenter({ contexte: `${COLONNE} Q_aq = 400${NB}L/h ; c₀ = 0,10${NB}mol/L ; Q_org = 100${NB}L/h ; c_R = 0,005${NB}mol/L.`,
      suite: 'Un élève écrit : « c_E = frac(400 × (0,10 + 0,005)|100) = 0,42 mol/L. »' }),
    reperes: [['Q_aq', '400 L/h'], ['c₀', '0,10 mol/L']],
    estimation: { q: 'Combien de E entre dans la colonne par heure ?', aide: 'Débit × concentration.', conclusion: 'Il entre 400 × 0,10 = 40 mol/h de E. Avec c_E = 0,42 mol/L, l’extrait en emporterait 100 × 0,42 = 42 mol/h : plus qu’il n’en entre.', options: [
      F('4,0 mol/h', 'Il y a un facteur 10 de trop : 400 × 0,10 = 40.'),
      F('0,10 mol/h', 'C’est la concentration, sans le débit.'),
      V('40 mol/h', '400 L/h × 0,10 mol/L = 40 mol/h.'),
    ] },
    ver: 'L’extrait ne peut pas emporter plus de E qu’il n’en entre. Le bilan s’écrit Q_aq·c₀ = Q_aq·c_R + Q_org·c_E, donc c_E = frac(400 × (0,10 − 0,005)|100) = 0,38 mol/L.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Un signe : il faut c₀ − c_R, pas c₀ + c_R', 'Le raffinat emporte une partie de E : on la retire de l’entrée.'),
      F('Les débits sont inversés dans la fraction', 'Q_aq est bien au numérateur ; l’erreur est le signe.'),
      F('Il fallait diviser par Q_aq + Q_org, la somme des deux débits', 'Seul le solvant forme l’extrait : on divise par Q_org.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const ELL_SAPP = [
  {
    id: 'ell-sapp-ampoule', domaine: DOM, titre: 'Extraction : choisir les données utiles', noms: ['Quantité restant dans l’eau n_aq', 'Rendement d’extraction η'],
    gen: () => { const [d, Teb] = tire([[0.9, 77], [1.33, 40]]); return { c0: tire([0.05, 0.1, 0.2]), Vaq: tire([50, 100, 200]), Vorg: tire([25, 50, 100]), K: tire([2, 3, 4, 5]), d, Teb, M: tire([122, 194, 152]) }; },
    build: epure((p, q) => {
      const n0 = p.c0 * p.Vaq, f = 1 / (1 + p.K * p.Vorg / p.Vaq), naq = n0 * f, eta = (1 - f) * 100;
      const tokens = {
        c0: tok(`${nbf(p.c0, 2)} mol/L`, 'Concentration de E dans l’eau au départ', p.c0, 'mol/L'), Vaq: tok(`${p.Vaq} mL`, 'Volume de la phase aqueuse', p.Vaq, 'mL'),
        Vorg: tok(`${p.Vorg} mL`, 'Volume de solvant utilisé', p.Vorg, 'mL'), K: tok(nbf(p.K, 1), 'Coefficient de partage de E', p.K, ''),
        d: tok(nbf(p.d, 2), 'Densité du solvant', p.d, ''), Teb: tok(`${p.Teb} °C`, 'Température d’ébullition du solvant', p.Teb, '°C'), M: tok(`${p.M} g/mol`, 'Masse molaire de E', p.M, 'g/mol'),
      };
      const raisons = { d: 'La densité dit seulement quelle phase est en haut ; elle n’intervient pas dans le partage.', Teb: 'La température d’ébullition sert à évaporer le solvant ensuite, pas au partage.', M: 'On raisonne en quantités de matière : la masse molaire n’est pas nécessaire.' };
      const texte = ['Une solution aqueuse de E, de volume ', T('Vaq'), ' et de concentration ', T('c0'), ', est extraite en une fois par ', T('Vorg'), ' d’un solvant non miscible à l’eau, de densité ', T('d'), ', qui bout à ', T('Teb'), '. Le coefficient de partage de E entre ce solvant et l’eau vaut ', T('K'), ' ; la masse molaire de E est ', T('M'), '.'];
      return q === 0
        ? { tokens, derivees: ['n₀ = c₀·V_aq', 'n_aq = frac(n₀|1 + K·frac(V_org|V_aq))'], texte: [...texte, ' Quelle quantité de E reste dans l’eau ?'], utiles: ['c0', 'Vaq', 'Vorg', 'K'], raisons,
          cherche: { bonne: 'La quantité restant dans l’eau n_aq (mmol)', faux: ['Le rendement d’extraction η', 'La concentration dans le solvant', 'La masse de E extraite'] }, manque: null, solution: { txt: 'n_aq = frac(c₀·V_aq|1 + K·frac(V_org|V_aq))', val: naq, u: 'mmol' } }
        : { tokens, derivees: ['η = 1 − frac(1|1 + K·frac(V_org|V_aq))'], texte: [...texte, ' Quel est le rendement de cette extraction ?'], utiles: ['Vaq', 'Vorg', 'K'], raisons: { ...raisons, c0: 'Pour un soluté dilué, le rendement ne dépend pas de la quantité de départ : c₀ n’est pas nécessaire.' },
          cherche: { bonne: 'Le rendement d’extraction η (%)', faux: ['La quantité restant dans l’eau', 'Le coefficient de partage K', 'Le volume de solvant à utiliser'] }, manque: null, solution: { txt: 'η = 1 − frac(1|1 + K·frac(V_org|V_aq))', val: eta, u: '%' } };
    }),
  },
];
