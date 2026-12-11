// Exercices ANA, VAL et S'APP de la simulation 420 « Préparer une solution » (première STL, PCM). Préfixe : sol1-.
// Capacités visées (jamais affichées) : isotopes et masse molaire ; quantité de matière (masse, pureté, densité) ; concentration ; dilution et gamme étalon.
// Situations propres au site : aucune situation, espèce d'activité ni valeur de la séquence 2 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const SOL1_DOM = 'Masse molaire, quantité de matière et concentration';
const DOM = SOL1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const SOL1_ANA = [
  { id: 'sol1-ana-isotopes', domaine: DOM, titre: 'Le bore et ses deux isotopes',
    enonce: 'Le bore naturel (Z = 5) est un mélange de deux isotopes, ¹⁰B et ¹¹B. Le tableau périodique indique M(B) = 10,8 g/mol.', q: 'Quel isotope est le plus abondant dans le bore naturel ?', options: [
      F('le bore 10, le plus léger des deux', 'La moyenne serait alors plus proche de 10 que de 11.'),
      V('le bore 11, présent en plus grande quantité', '10,8 est bien plus proche de 11 que de 10 : la moyenne pondérée penche vers le bore 11.'),
      F('les deux sont présents à 50 %', 'La moyenne vaudrait alors 10,5 g/mol.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('M(B) est la moyenne des isotopes pondérée par leurs abondances', 'Plus un isotope est abondant, plus la moyenne se rapproche de sa masse.'),
      F('l’isotope le plus lourd est toujours le plus abondant dans la nature', 'Ce n’est pas une règle : pour le cuivre, c’est l’isotope 63, le plus léger, qui domine.'),
      F('le bore 11 a plus de protons, il est donc plus stable', 'Deux isotopes ont le même nombre de protons (Z = 5) ; ils diffèrent par leurs neutrons.'),
    ] } },
  { id: 'sol1-ana-dilution', domaine: DOM, titre: 'Ce que change une dilution',
    enonce: 'On prélève 10,0 mL d’une solution colorée avec une pipette jaugée et on complète à 100,0 mL dans une fiole jaugée avec de l’eau distillée.', q: 'Que devient la concentration du soluté ?', options: [
      F('elle est multipliée par 10', 'On ajoute du solvant, pas du soluté : la solution est moins concentrée.'),
      F('elle ne change pas, car on n’a pas ajouté de soluté', 'La même quantité de soluté occupe un volume 10 fois plus grand.'),
      V('elle est divisée par 10', 'Facteur de dilution F = 100,0 sur 10,0 = 10.'),
    ],
    justification: { q: 'Quelle grandeur se conserve pendant la dilution ?', options: [
      F('la concentration du soluté, fixée par la solution mère', 'La concentration change : c’est le but de la dilution.'),
      V('la quantité de soluté prélevée, n = c × V', 'Les 10,0 mL prélevés contiennent tout le soluté de la fille.'),
      F('le volume de la solution, fixé par la pipette', 'Le volume passe de 10,0 mL à 100,0 mL.'),
    ] } },
  { id: 'sol1-ana-purete', domaine: DOM, titre: 'Deux flacons du même solide',
    enonce: 'Un technicien doit peser 0,0200 mol d’hydroxyde de sodium. Il dispose d’un flacon de pureté 99 % et d’un flacon de pureté 95 %.', q: 'Avec quel flacon devra-t-il peser la plus grande masse ?', options: [
      F('avec le flacon à 99 %', 'Plus le solide est pur, moins il faut en peser pour une même quantité.'),
      V('avec le flacon à 95 %', 'Il contient plus d’impuretés : il faut en peser davantage.'),
      F('la même masse pour les deux flacons', 'La masse à peser dépend de la pureté : m = n × M divisé par p.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('seule une fraction p de la masse pesée est du NaOH', 'm = frac(n × M|p) : quand p diminue, m augmente.'),
      F('la masse molaire de NaOH dépend de la pureté du flacon', 'La masse molaire est celle de l’espèce, NaOH, quelle que soit la pureté.'),
      F('un solide impur est plus dense, il pèse donc plus lourd', 'La densité n’intervient pas pour un solide pesé.'),
    ] } },
];

export const SOL1_VAL = [
  P({ id: 'sol1-val-masse-molaire', domaine: DOM, niveau: 1, titre: 'La masse molaire du glycérol', plausible: false,
    enonce: 'Un élève calcule la masse molaire du glycérol, C₃H₈O₃, et trouve M = 920 g/mol. Données : M(C) = 12,0 ; M(H) = 1,0 ; M(O) = 16,0 g/mol.',
    reperes: [['Masses molaires de petites molécules organiques', 'quelques dizaines à quelques centaines de g/mol'], ['Nombre d’atomes du glycérol', '14']],
    estimation: { q: 'Quelle masse molaire attend-on, à peu près ?', aide: 'Comptez : 3 C, 8 H et 3 O.', conclusion: '3 × 12,0 + 8 × 1,0 + 3 × 16,0 = 92,0 g/mol : 920 est dix fois trop grand.', options: [
      F('environ 9 g/mol', 'Ce serait moins que la masse d’un seul atome de carbone.'),
      V('environ 92 g/mol', '36 + 8 + 48 = 92 g/mol.'),
      F('environ 920 g/mol', 'Ce serait la masse molaire d’une grosse molécule de plus de cinquante atomes de carbone.'),
    ] },
    ver: 'M(C₃H₈O₃) = 92,0 g/mol. L’élève a sans doute fait une erreur de virgule.',
    q2: 'D’où peut venir l’erreur ?',
    options: [
      V('une erreur de virgule (facteur 10)', '92,0 et 920 ne diffèrent que d’une puissance de 10.'),
      F('il a oublié les atomes d’hydrogène', 'Sans les H, on trouverait 84 g/mol, pas 920.'),
      F('il a utilisé la densité au lieu de la masse molaire', 'La densité du glycérol vaut 1,26 : elle ne donne pas 920.'),
    ] }),
  P({ id: 'sol1-val-conc', domaine: DOM, niveau: 2, titre: 'Une concentration en mL', plausible: false,
    enonce: 'On dissout 0,0500 mol d’hydroxyde de sodium dans une fiole jaugée de 500,0 mL. Un élève écrit : « c = 1,00 × 10⁻⁴ mol/L ».',
    reperes: [['Concentration des solutions de laboratoire', 'de 10⁻⁴ à quelques mol/L'], ['Volume de la fiole', '0,5000 L']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour c ?', aide: 'c = frac(n|V) avec V en litres.', conclusion: 'c = 0,0500 sur 0,5000 = 0,100 mol/L : la valeur de l’élève est 1 000 fois trop petite.', options: [
      V('environ 0,1 mol/L', '0,05 mol dans un demi-litre.'),
      F('environ 10⁻⁴ mol/L', 'C’est le résultat si l’on divise par 500 au lieu de 0,5.'),
      F('environ 25 mol/L', 'C’est n × V, pas n divisé par V.'),
    ] },
    ver: 'c = 0,100 mol/L. L’élève a divisé par 500 (mL) au lieu de 0,5000 L.',
    q2: 'Quelle erreur a été commise ?',
    options: [
      F('il a multiplié n par V au lieu de diviser n par V', 'n × V donnerait 25, pas 10⁻⁴.'),
      V('il a laissé le volume en mL au lieu de le convertir en L', '0,0500 divisé par 500 = 1,00 × 10⁻⁴.'),
      F('il a oublié de multiplier par la masse molaire', 'La quantité de matière est déjà donnée en mol : M n’intervient pas.'),
    ] }),
  P({ id: 'sol1-val-dilution', domaine: DOM, niveau: 1, titre: 'Diluer vingt fois', plausible: true,
    enonce: 'Pour diluer 20 fois une solution, un technicien prélève 5,00 mL à la pipette jaugée et complète à 100,0 mL dans une fiole jaugée.',
    reperes: [['Facteur de dilution', 'F = frac(V_fille|V_mère)']],
    estimation: { q: 'Quel est le facteur de dilution de ce protocole ?', aide: 'Divisez le volume de la fiole par le volume prélevé.', options: [
      V('un facteur 20', '100,0 sur 5,00 = 20.'),
      F('un facteur 5', 'C’est le volume prélevé, pas le facteur.'),
      F('un facteur 500', 'C’est 5,00 × 100,0 : on divise, on ne multiplie pas.'),
    ] },
    ver: 'F = 100,0 divisé par 5,00 = 20 : le protocole dilue bien 20 fois, avec la verrerie de précision qui convient.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      V('F = frac(V_fille|V_mère) = 20', 'La quantité de soluté prélevée se retrouve dans un volume 20 fois plus grand.'),
      F('il faut toujours une fiole de 100 mL pour diluer', 'Toute fiole convient si le rapport des volumes vaut F.'),
      F('5,00 mL est le plus petit volume possible', 'Le choix du volume vient du facteur de dilution voulu, pas d’une limite.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const v3 = x => x.toPrecision(3).replace('.', ',');
// préparation d'une solution de tartrazine : quantité de matière puis concentration
export const SOL1_SAPP = [
  {
    id: 'sol1-sapp-colorant', domaine: DOM, titre: 'Un colorant pour une gelée de démonstration', noms: ['Quantité de colorant', 'Concentration du colorant'],
    gen: () => { const m = tire([0.120, 0.160, 0.200, 0.250]), V = tire([100, 250, 500]), M = 534.2; return { m, V, M, n: m / M, c: m / M / (V / 1000) }; },
    build: epure((p, k) => {
      const tokens = {
        m: tok(`${v3(p.m)} g`, 'Masse de tartrazine pesée', p.m, 'g'), M: tok('534,2 g/mol', 'Masse molaire de la tartrazine', 534.2, 'g/mol'),
        V: tok(`${p.V},0 mL`, 'Volume de la fiole jaugée', p.V, 'mL'), T: tok('20 °C', 'Température de la salle', 20, '°C'), lam: tok('428 nm', 'Longueur d’onde absorbée par la tartrazine', 428, 'nm'),
      };
      const raisons = { T: 'La température n’intervient pas dans le calcul.', lam: 'La couleur absorbée ne sert pas à calculer une quantité de matière.', V: 'Le volume de la fiole sert pour la concentration, pas pour la quantité pesée.' };
      const debut = ['Pour une démonstration, on pèse ', T('m'), ' de tartrazine, un colorant jaune de masse molaire ', T('M'), ', qui absorbe surtout vers ', T('lam'), '. On la dissout dans une fiole jaugée de ', T('V'), ', à ', T('T'), '. '];
      return k === 0
        ? { tokens, derivees: ['n = frac(m|M)'], texte: [...debut, 'Quelle quantité de tartrazine a-t-on pesée ?'], utiles: ['m', 'M'], raisons,
          cherche: { bonne: 'La quantité de matière n (en mol)', faux: ['La masse pesée', 'La concentration de la solution', 'La masse molaire'] }, manque: null, solution: { txt: 'n = frac(m|M)', val: p.n, u: 'mol' } }
        : { tokens, derivees: ['c = frac(m|M × V)'], texte: [...debut, 'Quelle est la concentration en quantité de matière de la tartrazine dans la solution ?'], utiles: ['m', 'M', 'V'], raisons: { T: raisons.T, lam: raisons.lam },
          cherche: { bonne: 'La concentration c (en mol/L)', faux: ['La quantité de matière pesée', 'La concentration en masse (g/L)', 'Le volume de la fiole'] }, manque: null, solution: { txt: 'c = frac(m|M × V)', val: p.c, u: 'mol/L' } };
    }),
  },
];
