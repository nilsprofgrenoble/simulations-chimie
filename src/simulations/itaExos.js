// Exercices ANA, VAL et S'APP de la simulation 460 « Incertitude d'un titrage » (Terminale STL, SPCL et PCM, « Mesure et incertitudes »). Préfixe : ita-.
// Capacités exigibles visées (jamais affichées) : identifier qualitativement les principales sources d'erreurs ; comparer le poids des sources avec une méthode fournie ;
// identifier le matériel adapté à la précision attendue ; proposer des améliorations ; évaluer l'incertitude-type finale avec une relation fournie ou un logiciel ;
// type B avec une notice ou une tolérance ; exploiter la dispersion de séries indépendantes pour comparer des protocoles (justesse, fidélité) ; valider face à une référence.
// Situations propres au site (titrages, dosages, verrerie de classe A ou B) ; valeurs fictives de l'ordre de grandeur des normes.
export const ITA_DOM = 'Mesure et incertitudes';
const DOM = ITA_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ITA_ANA = [
  { id: 'ita-ana-dominante', domaine: DOM, titre: 'Titrage : la source qui domine',
    enonce: 'Un titrage direct donne c_A = frac(c_B × V_E|V_A). Le budget d’incertitude donne les incertitudes-types relatives : u_r(c_B) = 0,2 % ; u_r(V_A) = 1,2 % (prise d’essai à l’éprouvette) ; u_r(V_E) = 0,4 %. Sources indépendantes : u_r(c_A) = sqrt(u_r(c_B)² + u_r(V_A)² + u_r(V_E)²).',
    q: 'Si l’on remplace la burette par une burette deux fois plus précise (u_r(V_E) = 0,2 %), que devient u_r(c_A) ?', options: [
      F('elle est divisée par deux environ, comme l’incertitude de la burette', 'La burette ne pèse presque rien dans la somme des carrés : diviser son incertitude par deux change très peu le total.'),
      V('elle diminue à peine : elle reste voisine de 1,2 %', 'u_r(c_A) passe de sqrt(0,04 + 1,44 + 0,16) ≈ 1,28 % à sqrt(0,04 + 1,44 + 0,04) ≈ 1,23 % : la prise d’essai domine.'),
      F('elle augmente, car on a changé de matériel', 'Une source plus petite ne peut pas faire grandir la somme des carrés.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la prise d’essai domine : (1,2 %)² pèse bien plus que les autres carrés', 'On améliore d’abord la source dominante (ici, une pipette jaugée à la place de l’éprouvette).'),
      F('les incertitudes s’additionnent simplement, donc on gagne 0,2 % sur le total', 'Pour des sources indépendantes, on ajoute les carrés, pas les incertitudes elles-mêmes.'),
      F('l’incertitude d’un titrage ne dépend que de la burette', 'Toutes les grandeurs de la relation (c_B, V_A, V_E) apportent leur part.'),
    ] } },
  { id: 'ita-ana-prise-essai', domaine: DOM, titre: 'Doubler la prise d’essai',
    enonce: 'Dans un titrage, les erreurs de la burette (tolérance, deux lectures, repérage du virage à une goutte près) valent ensemble u(V_E) ≈ 0,05 mL, presque sans dépendre du volume versé. Avec une prise d’essai de 10,0 mL, V_E = 8,1 mL. On garde la même solution titrante et on prélève 20,0 mL à la pipette jaugée.',
    q: 'Que devient l’incertitude-type relative u_r(V_E) ?', options: [
      F('elle double, car on verse deux fois plus de solution', 'u(V_E) reste voisine de 0,05 mL : c’est le rapport u(V_E) / V_E qui compte.'),
      F('elle ne change pas, car on utilise la même burette', 'La burette est la même, mais V_E a doublé : le rapport u(V_E) / V_E change.'),
      V('elle est divisée par deux environ', 'V_E double (16,2 mL) pour une même incertitude absolue d’environ 0,05 mL : u_r(V_E) passe d’environ 0,6 % à 0,3 %.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('u_r = frac(u|V_E) : même u, volume deux fois plus grand', 'Hypothèse : V_E reste inférieur à 25 mL (pas de second remplissage de la burette).'),
      F('plus on verse de solution, plus la tolérance de la burette est grande', 'La tolérance est garantie pour toute la burette : elle ne grandit pas avec le volume versé.'),
      F('une prise d’essai plus grande rend la solution titrante plus concentrée', 'La concentration de la solution titrante ne dépend pas du volume prélevé.'),
    ] } },
  { id: 'ita-ana-classe-commune', domaine: DOM, titre: 'Une erreur commune à toute la classe',
    enonce: 'Toute une classe titre la même solution de contrôle, de concentration certifiée 0,0800 mol/L, avec le même protocole. Chaque binôme a sa propre verrerie, mais tous prennent la soude dans le même flacon, dont la concentration réelle est 1 % plus faible que celle de l’étiquette. Les binômes calculent avec l’étiquette.',
    q: 'Comment se présente l’histogramme des résultats de la classe ?', options: [
      F('étalé de part et d’autre de 0,0800 mol/L, plus large que d’habitude', 'Une erreur commune ne disperse pas les résultats : elle les décale tous de la même façon.'),
      F('centré sur 0,0800 mol/L, la moyenne corrigeant l’erreur du flacon', 'Moyenner ne corrige pas une erreur qui va dans le même sens pour tous.'),
      V('aussi étroit que d’habitude, mais décalé au-dessus de 0,0800 mol/L', 'Soude moins concentrée : il faut en verser plus, V_E augmente, et le calcul avec l’étiquette surestime c_A d’environ 1 %.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une erreur commune est systématique : elle décale sans disperser', 'La fidélité ne change pas ; la justesse est perdue. Seule une validation sur une référence la révèle.'),
      F('une erreur aléatoire grandit quand tous les binômes l’ont en commun', 'Une erreur partagée par tous, dans le même sens, est systématique et non aléatoire.'),
      F('la soude moins concentrée fait apparaître le virage plus tôt', 'Il faut au contraire verser plus de soude moins concentrée : le virage arrive plus tard.'),
    ] } },
  { id: 'ita-ana-logiciel', domaine: DOM, titre: 'Relation fournie ou logiciel ?',
    enonce: 'Pour évaluer l’incertitude-type d’un dosage, une élève utilise la relation fournie (somme des carrés des incertitudes relatives). Un élève utilise un logiciel qui tire 10 000 fois chaque erreur au hasard dans son intervalle et recalcule le résultat à chaque tirage. Les sources et leurs intervalles sont les mêmes ; les incertitudes relatives sont petites (moins de 2 %).',
    q: 'Que prévoit-on pour les deux incertitudes-types obtenues ?', options: [
      V('elles sont très proches l’une de l’autre', 'Avec les mêmes sources et de petites incertitudes relatives, la relation (approximation au premier ordre) et le logiciel donnent la même incertitude-type à quelques % près.'),
      F('celle du logiciel est 10 000 fois plus petite', 'Le nombre de tirages rend l’écart-type plus sûr, il ne le divise pas.'),
      F('celle du logiciel est nulle, car il fait la moyenne', 'Le logiciel prend l’écart-type des résultats tirés, pas l’incertitude de leur moyenne.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les deux méthodes traduisent les mêmes sources d’erreurs', 'Le logiciel n’utilise pas l’approximation de la relation ; il montre en plus la forme de la répartition des résultats.'),
      F('un logiciel est toujours plus juste qu’une relation', 'Le logiciel n’est pas « plus juste » : il évalue la même incertitude autrement.'),
      F('la relation fournie ne tient pas compte de toutes les sources', 'La relation compose toutes les sources indépendantes, comme le logiciel.'),
    ] } },
];

export const ITA_VAL = [
  P({ id: 'ita-val-materiel', domaine: DOM, niveau: 2, titre: 'Une éprouvette pour un dosage à 1 % près', plausible: false,
    enonce: 'Cahier des charges : doser un acide avec une incertitude-type relative inférieure à 1 %. Un technicien prélève 10,0 mL à l’éprouvette graduée de tolérance ± 0,2 mL et affirme que le cahier des charges est respecté « puisque l’éprouvette est graduée au dixième de millilitre ».',
    reperes: [['Type B, loi rectangulaire', 'u = frac(a|√3)'], ['Hypothèse', 'les autres sources donnent ensemble environ 0,65 %']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour u_r(V_A), l’incertitude relative due à l’éprouvette ?', aide: 'u(V_A) = frac(0,2|√3) mL, puis divisez par 10,0 mL.', conclusion: 'u_r(V_A) ≈ 1,2 % dépasse déjà 1 % à elle seule : l’affirmation n’est pas plausible.', options: [
      V('environ 1,2 %, au-delà de 1 %', 'frac(0,2|√3) ≈ 0,12 mL, soit 1,2 % de 10,0 mL : déjà au-delà du cahier des charges.'),
      F('environ 0,1 %, la graduation au dixième', 'La graduation ne garantit pas le volume : c’est la tolérance (± 0,2 mL) qui compte.'),
      F('environ 0,01 %, négligeable', 'Une tolérance de 0,2 mL sur 10 mL n’est pas négligeable.'),
    ] },
    ver: 'u(V_A) = frac(0,2|√3) ≈ 0,12 mL, soit u_r(V_A) ≈ 1,2 % : à elle seule, l’éprouvette dépasse 1 %. Avec les autres sources, u_r(c_A) ≈ 1,3 %. Il faut une pipette jaugée (± 0,02 mL : 0,12 %).',
    q2: 'Quelle erreur a commise le technicien ?',
    options: [
      V('il a confondu la graduation de l’éprouvette avec sa tolérance', 'C’est la tolérance garantie par le fabricant qui fixe l’incertitude, pas la finesse des graduations.'),
      F('il aurait dû diviser la tolérance par 3 au lieu de √3', 'Avec la loi rectangulaire, on divise par √3 ; diviser par 3 sous-estimerait encore l’incertitude.'),
      F('il aurait dû compter la tolérance deux fois, pour le zéro et le trait', 'Une éprouvette se remplit jusqu’à un trait : une seule tolérance.'),
    ] }),
  P({ id: 'ita-val-validation-ok', domaine: DOM, niveau: 2, titre: 'Validation d’un protocole sur une solution de contrôle', plausible: true,
    enonce: 'On titre une solution de contrôle de concentration certifiée 0,1000 mol/L (incertitude négligeable). Résultat : c = 0,1006 mol/L avec une incertitude-type u = 0,0004 mol/L (budget du protocole). Le technicien écrit : « écart de 1,5 u : protocole validé (critère : écart inférieur à 2 u) ».',
    reperes: [['Critère retenu', 'validé si |c − c_réf| < 2 u']],
    estimation: { q: 'Quel est l’ordre de grandeur du rapport écart / u ?', aide: 'Écart = 0,0006 mol/L ; divisez par 0,0004 mol/L.', conclusion: 'Le rapport vaut 1,5, inférieur à 2 : la conclusion est plausible.', options: [
      V('environ 1,5', 'frac(0,0006|0,0004) = 1,5.'),
      F('environ 6', 'On a divisé l’écart par 0,0001 au lieu de u = 0,0004.'),
      F('environ 0,6', 'C’est l’écart (en 10⁻³ mol/L), pas le rapport à u.'),
    ] },
    ver: 'Écart = |0,1006 − 0,1000| = 0,0006 mol/L ; rapport = frac(0,0006|0,0004) = 1,5 < 2 : le protocole est validé. Le raisonnement du technicien est correct.',
    q2: 'Pourquoi peut-on valider alors que c ≠ 0,1000 mol/L ?',
    options: [
      V('aucune mesure ne tombe pile : on compare l’écart à u', 'Un écart inférieur à 2 u est compatible avec les seules fluctuations de la mesure.'),
      F('parce que l’écart est inférieur à 0,001 mol/L, seuil habituel', 'Un seuil fixe n’a pas de sens : le critère dépend de l’incertitude-type.'),
      F('parce que la solution de contrôle est forcément un peu fausse', 'La référence est certifiée : c’est le protocole qu’on valide.'),
    ] }),
];

// ───────────────────────────── S'APP (sans calcul) ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const virg = v => String(v).replace('.', ',');
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const ITA_SAPP = [
  {
    id: 'ita-sapp-budget', domaine: DOM, titre: 'Budget d’un titrage : repérer les données utiles', noms: ['Incertitude due à la pipette', 'Incertitude finale sur la concentration'],
    gen: () => ({ VA: tire([10.0, 20.0]), VE: tire([12.4, 14.6, 16.2]), T: tire([19, 21, 23]), Veau: tire([30, 50]) }),
    build: epure((p, q) => {
      const aPip = p.VA === 10 ? 0.02 : 0.03;
      const tokens = {
        VA: tok(`${virg(p.VA.toFixed(1))} mL`, 'Volume prélevé à la pipette jaugée', p.VA, 'mL'), aP: tok(`± ${virg(aPip)} mL`, 'Tolérance de la pipette jaugée (classe A)', aPip, 'mL'),
        VE: tok(`${virg(p.VE.toFixed(1))} mL`, 'Volume versé à l’équivalence', p.VE, 'mL'), cB: tok('0,1000 mol/L', 'Concentration de la solution titrante', 0.1, 'mol/L'),
        urCB: tok('0,23 %', 'Incertitude-type relative de la solution titrante', 0.23, '%'), urVE: tok('0,35 %', 'Incertitude-type relative du volume équivalent', 0.35, '%'),
        T: tok(`${p.T} °C`, 'Température de la salle', p.T, '°C'), Veau: tok(`${p.Veau} mL`, 'Volume d’eau distillée ajoutée dans le bécher', p.Veau, 'mL'),
      };
      const raisons = { Veau: 'L’eau ajoutée ne change pas la quantité d’acide : elle n’intervient ni dans c_A ni dans son incertitude.', T: 'La température de la salle n’intervient pas dans le budget fourni.' };
      const debut = ['On prélève ', T('VA'), ' de solution à la pipette jaugée de tolérance ', T('aP'), ', on ajoute ', T('Veau'), ' d’eau distillée et on titre par une solution de concentration ', T('cB'), ' : l’équivalence est repérée pour ', T('VE'), '. Température de la salle : ', T('T'), '. '];
      return q === 0
        ? { tokens, derivees: ['loi rectangulaire : toutes les valeurs de ± a également possibles'], texte: [...debut, 'Quelle est l’incertitude-type u(V_A) due à la tolérance de la pipette ?'], utiles: ['aP'], raisons: { ...raisons, VE: 'V_E ne sert pas à évaluer l’incertitude due à la pipette.', cB: 'La concentration titrante n’intervient pas dans l’incertitude de la pipette.', VA: 'L’incertitude absolue u(V_A) se déduit de la seule tolérance.' },
          cherche: { bonne: 'L’incertitude-type u(V_A) du volume prélevé (en mL)', faux: ['La tolérance ± a de la pipette', 'L’incertitude-type relative de c_A', 'Le volume équivalent V_E'] }, manque: null,
          solution: { txt: 'u = frac(a|√3)', val: aPip / Math.sqrt(3), u: 'mL' } }
        : { tokens, derivees: ['u_r(V_A) = frac(u(V_A)|V_A)'], texte: [...debut, 'Le budget donne aussi ', T('urCB'), ' pour la solution titrante et ', T('urVE'), ' pour le volume équivalent. Quelle est l’incertitude-type relative u_r(c_A) de la concentration cherchée ?'], utiles: ['VA', 'aP', 'urCB', 'urVE'], raisons: { ...raisons, cB: 'Seule son incertitude relative (déjà donnée) intervient, pas sa valeur.', VE: 'Seule son incertitude relative (déjà donnée) intervient, pas sa valeur.' },
          cherche: { bonne: 'L’incertitude-type relative u_r(c_A) (sans unité, en %)', faux: ['L’incertitude-type u(V_E) de la burette', 'La concentration c_A elle-même', 'La tolérance de la pipette'] }, manque: null,
          solution: { txt: 'u_r(c_A) = sqrt(u_r(c_B)² + u_r(V_A)² + u_r(V_E)²)', val: Math.sqrt(0.23 ** 2 + (100 * aPip / Math.sqrt(3) / p.VA) ** 2 + 0.35 ** 2), u: '%' } };
    }),
  },
];
