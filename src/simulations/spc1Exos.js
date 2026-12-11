// Exercices ANA, VAL et S'APP de la simulation 412 « Spectroscopies UV-visible et IR, dosage par étalonnage » (première STL, SPCL). Préfixe : spc1-.
// Capacités visées (jamais affichées) : relier structure et rayonnement absorbé ; couleur perçue et longueur d'onde absorbée ; banques de données de spectres ; loi de Beer-Lambert et ses limites ; gamme d'étalonnage.
// Situations propres au site : aucune situation, espèce d'activité ni valeur des séquences 4 et 5 du Moodle « CDD 1ère » de Montpellier (liste interdite : claude/suivi_voieB_1STL.md). Pas de RMN (hors programme).
export const SPC1_DOM = 'Spectroscopies UV-visible et IR, dosage par étalonnage';
const DOM = SPC1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const SPC1_ANA = [
  { id: 'spc1-ana-cuve', domaine: DOM, titre: 'Une cuve deux fois plus longue',
    enonce: 'Une solution de colorant a une absorbance de 0,42 dans une cuve de 1 cm, à λmax. On la place dans une cuve de 2 cm, à la même longueur d’onde.', q: 'Quelle absorbance peut-on prévoir ?', options: [
      F('0,42 : la solution est la même', 'La lumière traverse deux fois plus de solution : elle est davantage absorbée.'),
      F('0,21 : l’absorbance est divisée par deux', 'L’absorbance augmente avec l’épaisseur traversée.'),
      V('0,84 environ', 'k est proportionnel à la longueur de cuve : A double.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('k dépend de la longueur de cuve traversée', 'A = k × C avec k proportionnel à la longueur de cuve.'),
      F('la concentration double dans la grande cuve', 'La concentration ne dépend pas de la cuve.'),
      F('la longueur d’onde change avec la cuve', 'λ est réglée sur l’appareil.'),
    ] } },
  { id: 'spc1-ana-lambda', domaine: DOM, titre: 'Mesurer loin du maximum',
    enonce: 'Un technicien mesure une gamme d’étalonnage à une longueur d’onde où le colorant absorbe trois fois moins qu’à λmax.', q: 'Comment sera la droite d’étalonnage obtenue ?', options: [
      F('une courbe, car la loi de Beer-Lambert n’est vérifiée qu’à λmax', 'La proportionnalité reste vraie à toute longueur d’onde où l’espèce absorbe.'),
      V('une droite de pente environ trois fois plus faible', 'k dépend de λ : il est trois fois plus petit.'),
      F('la même droite qu’à λmax', 'k dépend de la longueur d’onde.'),
    ],
    justification: { q: 'Pourquoi préfère-t-on λmax ?', options: [
      F('parce que la loi y est la seule valable', 'Elle est valable à d’autres longueurs d’onde.'),
      V('parce que la mesure y est plus sensible', 'Une petite variation de C donne une plus grande variation de A.'),
      F('parce que l’appareil ne règle que λmax', 'On peut choisir n’importe quelle longueur d’onde.'),
    ] } },
  { id: 'spc1-ana-couleur', domaine: DOM, titre: 'La couleur d’une solution',
    enonce: 'Le spectre d’une solution présente une seule bande d’absorption, maximale vers 600 nm (orange).', q: 'De quelle couleur la solution paraît-elle en lumière blanche ?', options: [
      F('orange', 'L’orange est absorbé : on ne le voit pas.'),
      V('bleue', 'Le bleu est la couleur complémentaire de l’orange.'),
      F('incolore, car elle absorbe', 'Elle absorbe dans le visible : elle est colorée.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('une solution a la couleur qu’elle absorbe', 'C’est l’inverse : on voit ce qui n’est pas absorbé.'),
      F('600 nm est dans l’ultraviolet', '600 nm est dans le visible.'),
      V('on perçoit la couleur complémentaire de l’absorbée', 'Opposée sur le cercle chromatique : orange et bleu.'),
    ] } },
  { id: 'spc1-ana-ir', domaine: DOM, titre: 'Alcool ou cétone ?',
    enonce: 'Le spectre infrarouge d’un liquide montre une bande forte et large vers 3350 cm⁻¹, des bandes vers 2950 cm⁻¹, et aucune bande entre 1650 et 1750 cm⁻¹.', q: 'Quelle famille est la plus probable ?', options: [
      V('un alcool', 'O–H large vers 3350 et pas de C=O.'),
      F('une cétone', 'Une cétone aurait une bande C=O forte vers 1715 cm⁻¹.'),
      F('un acide carboxylique', 'Il aurait une bande C=O et une bande O–H très large de 2500 à 3200 cm⁻¹.'),
    ],
    justification: { q: 'Quelles bandes le montrent ?', options: [
      F('les bandes vers 2950 cm⁻¹, dues à O–H', 'Ce sont des bandes C–H, présentes dans presque toutes les molécules organiques.'),
      V('O–H vers 3350 cm⁻¹ et aucune bande C=O', 'C’est la signature d’un alcool.'),
      F('l’absence de bande sous 1500 cm⁻¹', 'Cette zone, l’empreinte digitale, contient toujours des bandes.'),
    ] } },
];

export const SPC1_VAL = [
  P({ id: 'spc1-val-a', domaine: DOM, niveau: 1, titre: 'Une absorbance négative ?', plausible: false,
    enonce: 'Un élève mesure I = 0,40 × I₀ à la sortie de la cuve et écrit : « A = −0,40 ».',
    reperes: [['Absorbance', 'A = log(frac(I₀|I))'], ['Solution qui absorbe', 'I plus petite que I₀']],
    estimation: { q: 'Quel est le signe de A si I est plus petite que I₀ ?', aide: 'frac(I₀|I) est plus grand que 1.', conclusion: 'Le logarithme d’un nombre plus grand que 1 est positif : A ≈ 0,40.', options: [
      V('positif', 'frac(I₀|I) = 2,5 : log 2,5 ≈ 0,40.'),
      F('négatif', 'Ce serait le cas si I était plus grande que I₀.'),
      F('nul', 'A est nulle seulement si I = I₀.'),
    ] },
    ver: 'A = log(frac(1|0,40)) = log 2,5 ≈ 0,40 : l’élève a calculé log(frac(I|I₀)) au lieu de log(frac(I₀|I)).',
    q2: 'Quelle erreur a été commise ?',
    options: [
      F('il fallait multiplier par 100', 'L’absorbance n’est pas un pourcentage.'),
      F('une absorbance est toujours égale à la fraction transmise', 'La fraction transmise est frac(I|I₀) ; l’absorbance est son opposé en logarithme.'),
      V('il a pris le rapport à l’envers', 'A = log(frac(I₀|I)) est positive quand la solution absorbe.'),
    ] }),
  P({ id: 'spc1-val-gamme', domaine: DOM, niveau: 2, titre: 'Hors de la gamme', plausible: false,
    enonce: 'Une gamme d’étalonnage va de 2,0 à 10,0 mg/L (A de 0,15 à 0,75). Un échantillon donne A = 2,1. Le technicien prolonge la droite et annonce 28 mg/L.',
    reperes: [['Gamme validée', 'A de 0,15 à 0,75'], ['Grandes absorbances', 'la mesure peut s’écarter de la droite']],
    estimation: { q: 'L’absorbance de l’échantillon est-elle dans la gamme ?', aide: 'Comparez 2,1 à 0,75.', conclusion: 'Non : près de trois fois au-dessus. La proportionnalité n’est pas vérifiée là.', options: [
      F('oui', '2,1 est bien plus grand que 0,75.'),
      V('non, bien au-dessus', 'Il faut diluer l’échantillon.'),
      F('on ne peut pas le savoir', 'On compare simplement à l’étalon le plus concentré.'),
    ] },
    ver: 'Hors de la gamme, la droite n’est pas validée (et aux grandes absorbances la mesure s’en écarte souvent) : le résultat n’est pas fiable. Il faut diluer l’échantillon, le mesurer dans la gamme, puis tenir compte de la dilution.',
    q2: 'Que fallait-il faire ?',
    options: [
      V('diluer l’échantillon pour revenir dans la gamme', 'Puis multiplier par le facteur de dilution.'),
      F('changer de spectrophotomètre', 'Le problème vient de l’échantillon trop concentré.'),
      F('mesurer à une longueur d’onde où A est plus grande', 'Cela augmenterait encore l’absorbance.'),
    ] }),
  P({ id: 'spc1-val-k', domaine: DOM, niveau: 2, titre: 'Un coefficient k qui varie', plausible: true,
    enonce: 'Avec la même solution et la même cuve, un élève trouve k = 1,2 × 10⁴ L/mol à 520 nm et k = 3,0 × 10³ L/mol à 450 nm. Il affirme : « ce n’est pas une erreur ».',
    reperes: [['Loi de Beer-Lambert', 'A = k × C'], ['k dépend', 'de l’espèce, du solvant, de λ et de la cuve']],
    estimation: { q: 'k peut-il changer avec la longueur d’onde ?', aide: 'Regardez un spectre : A varie avec λ pour une même solution.', conclusion: 'Oui : k suit le spectre d’absorption.', options: [
      F('non, k est une constante de l’espèce', 'k dépend aussi de λ.'),
      V('oui, k dépend de λ', 'Le spectre montre que A varie avec λ à C fixée.'),
      F('seulement si la concentration change', 'k ne dépend pas de C.'),
    ] },
    ver: 'À concentration fixée, A varie avec λ (c’est le spectre) : k dépend donc de la longueur d’onde. Les deux valeurs sont plausibles si l’espèce absorbe plus à 520 nm qu’à 450 nm.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      F('k dépend de la concentration de la solution', 'C’est le coefficient de proportionnalité entre A et C.'),
      V('k dépend de λ : il suit le spectre de l’espèce', 'Il est le plus grand à λmax.'),
      F('le spectrophotomètre se dérègle quand on change λ', 'Le blanc refait à chaque λ évite ce problème.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const f2 = (v, d) => v.toFixed(d).replace('.', ',');
export const SPC1_SAPP = [
  // dosage d'un colorant vert dans une eau de rinçage
  {
    id: 'spc1-sapp-rincage', domaine: DOM, titre: 'Le colorant d’une eau de rinçage', noms: ['Concentration du colorant', 'Absorbance prévue après dilution'],
    gen: () => { const k = tire([0.085, 0.112, 0.146]), A = tire([0.34, 0.52, 0.66]), d = tire([2, 4, 5]); return { k, A, C: A / k, d, Ad: A / d }; },
    build: epure((p, q) => {
      const tokens = {
        k: tok(`A = ${f2(p.k, 3)} × C`, 'Droite d’étalonnage (C en mg/L)', p.k, 'L/mg'), A: tok(`A = ${f2(p.A, 2)}`, 'Absorbance de l’eau de rinçage', p.A, ''),
        lam: tok('620 nm', 'Longueur d’onde de mesure', 620, 'nm'), cuve: tok('1 cm', 'Longueur de la cuve', 1, 'cm'), T: tok('22 °C', 'Température de la salle', 22, '°C'),
        d: tok(`${p.d} fois`, 'Facteur de dilution', p.d, ''),
      };
      const raisons = { lam: 'La longueur d’onde est déjà prise en compte dans la droite.', cuve: 'La cuve est la même que pour la gamme : elle n’intervient pas dans le calcul.', T: 'La température n’intervient pas dans le calcul.' };
      const debut = ['Une industrie textile contrôle le colorant vert d’une eau de rinçage. La gamme d’étalonnage, mesurée à ', T('lam'), ' dans une cuve de ', T('cuve'), ', donne la droite ', T('k'), '. À ', T('T'), ', l’eau de rinçage donne ', T('A'), '. '];
      return q === 0
        ? { tokens, derivees: ['C = frac(A|k)'], texte: [...debut, 'Quelle est la concentration en colorant de l’eau de rinçage ?'], utiles: ['A', 'k'], raisons,
          cherche: { bonne: 'La concentration en colorant (mg/L)', faux: ['L’absorbance', 'La longueur d’onde', 'Le coefficient k'] }, manque: null, solution: { txt: 'C = frac(A|k)', val: p.C, u: 'mg/L' } }
        : { tokens, derivees: ['A_d = frac(A|d)'], texte: [...debut, 'On dilue cette eau ', T('d'), '. Quelle absorbance prévoit-on pour la solution diluée ?'], utiles: ['A', 'd'], raisons: { ...raisons, k: 'A est proportionnelle à C : diluer d fois divise A par d, sans calculer C.' },
          cherche: { bonne: 'L’absorbance après dilution', faux: ['La concentration avant dilution', 'Le facteur de dilution', 'La pente de la droite'] }, manque: null, solution: { txt: 'A_d = frac(A|d)', val: p.Ad, u: '' } };
    }),
  },
  // absorbance d'après les intensités lumineuses
  {
    id: 'spc1-sapp-intensites', domaine: DOM, titre: 'Les intensités mesurées par le détecteur', noms: ['Absorbance de la solution', 'Concentration de la solution'],
    gen: () => { const tr = tire([0.25, 0.32, 0.40, 0.50]), k = tire([1.8e4, 2.5e4, 3.2e4]); const A = -Math.log10(tr); return { tr, k, A, C: A / k }; },
    build: epure((p, q) => {
      const tokens = {
        I0: tok('I₀ = 100 (unité arbitraire)', 'Intensité entrant dans la cuve', 100, ''), I: tok(`I = ${f2(p.tr * 100, 0)} (unité arbitraire)`, 'Intensité sortant de la cuve', p.tr * 100, ''),
        k: tok(`k = ${f2(p.k / 1e4, 1)} × 10⁴ L/mol`, 'Coefficient k à cette longueur d’onde', p.k, 'L/mol'), lam: tok('504 nm', 'Longueur d’onde', 504, 'nm'), V: tok('3 mL', 'Volume de solution dans la cuve', 3, 'mL'),
      };
      const raisons = { lam: 'La longueur d’onde est déjà prise en compte dans k.', V: 'Le volume dans la cuve n’intervient pas.' };
      const debut = ['Une cuve contient ', T('V'), ' de solution d’un colorant rouge. À ', T('lam'), ', le détecteur mesure ', T('I0'), ' sans la solution (blanc) et ', T('I'), ' avec la solution. Pour ce colorant, ', T('k'), '. '];
      return q === 0
        ? { tokens, derivees: ['A = log(frac(I₀|I))'], texte: [...debut, 'Quelle est l’absorbance de la solution ?'], utiles: ['I0', 'I'], raisons: { ...raisons, k: 'k sert à la concentration, pas à l’absorbance.' },
          cherche: { bonne: 'L’absorbance A', faux: ['La concentration', 'La fraction transmise', 'Le coefficient k'] }, manque: null, solution: { txt: 'A = log(frac(I₀|I))', val: p.A, u: '' } }
        : { tokens, derivees: ['A = log(frac(I₀|I))', 'C = frac(A|k)'], texte: [...debut, 'Quelle est la concentration du colorant ?'], utiles: ['I0', 'I', 'k'], raisons,
          cherche: { bonne: 'La concentration (mol/L)', faux: ['L’absorbance', 'L’intensité transmise', 'La longueur d’onde'] }, manque: null, solution: { txt: 'C = frac(A|k)', val: p.C, u: 'mol/L' } };
    }),
  },
];
