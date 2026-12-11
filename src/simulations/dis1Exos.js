// Exercices ANA, VAL et S'APP de la simulation 423 « Dissoudre : solvants et solubilité » (première STL, PCM). Préfixe : dis1-.
// Capacités visées (jamais affichées) : solvants polaires et apolaires ; dissolution d'un solide ionique, équation et bilan ; hydrophile, hydrophobe, amphiphile ;
// solubilité massique et molaire, solution saturée ; influence de la température et du pH.
// Situations propres au site : aucune activité, espèce d'activité ni valeur de la séquence 2 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const DIS1_DOM = 'Solvants, dissolution et solubilité';
const DOM = DIS1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const DIS1_ANA = [
  { id: 'dis1-ana-graisse', domaine: DOM, titre: 'Une tache de graisse',
    enonce: 'Une tache de graisse de moteur (longues chaînes carbonées) résiste au lavage à l’eau. On dispose d’eau chaude et d’un solvant apolaire, l’heptane.', q: 'Quel liquide choisir pour dissoudre la graisse ?', options: [
      F('l’eau chaude, qui dissout tout', 'Chauffer augmente souvent la solubilité, mais ne rend pas l’eau capable de solvater des chaînes carbonées.'),
      V('l’heptane, un solvant apolaire', 'Graisse et heptane sont apolaires : ils se mélangent.'),
      F('aucun : la graisse est insoluble', 'Elle se dissout très bien dans un solvant apolaire.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('l’heptane est un liquide moins dense que l’eau', 'La densité ne décide pas de la dissolution.'),
      V('graisse et heptane sont tous deux apolaires', 'Un soluté apolaire se dissout dans un solvant apolaire.'),
      F('l’eau est un solvant apolaire', 'L’eau est le solvant polaire par excellence.'),
    ] } },
  { id: 'dis1-ana-refroidir', domaine: DOM, titre: 'Des cristaux au refroidissement',
    enonce: 'Une solution de sulfate de potassium est saturée à 60 °C, sans solide au fond. La solubilité de ce sel augmente avec la température. On la laisse refroidir à 20 °C.', q: 'Qu’observe-t-on ?', options: [
      F('rien : la solution reste limpide et sans dépôt', 'À 20 °C, l’eau ne peut plus garder dissous tout le sel.'),
      F('toute l’eau de la solution s’évapore', 'Le refroidissement ne fait pas disparaître l’eau.'),
      V('des cristaux se déposent au fond', 'L’excès de soluté se dépose sous forme solide.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la solubilité à 20 °C est plus faible qu’à 60 °C', 'La masse dissoute dépasse la nouvelle solubilité : l’excès cristallise.'),
      F('le sulfate de potassium réagit avec l’eau froide', 'Aucune réaction : c’est une question de solubilité.'),
      F('la solubilité augmente quand la température baisse', 'C’est l’inverse pour ce sel.'),
    ] } },
  { id: 'dis1-ana-amine', domaine: DOM, titre: 'Une amine en milieu acide',
    enonce: 'L’hexan-1-amine C₆H₁₃–NH₂ est peu soluble dans l’eau. En milieu acide, elle se transforme en ion hexylammonium C₆H₁₃–NH₃⁺.', q: 'Comment varie sa solubilité dans l’eau quand on acidifie ?', options: [
      F('elle diminue', 'La forme obtenue est chargée : elle est mieux solvatée par l’eau.'),
      V('elle augmente', 'L’ion hexylammonium, chargé, est bien plus soluble.'),
      F('elle reste la même', 'Le pH change la forme de l’espèce, donc sa solubilité.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('les acides dissolvent toutes les espèces organiques', 'Ce n’est pas une règle générale.'),
      F('la chaîne carbonée devient plus courte en milieu acide', 'La chaîne ne change pas.'),
      V('une espèce chargée est solvatée par l’eau polaire', 'Comme les ions d’un sel : la forme ionique est hydrophile.'),
    ] } },
];

export const DIS1_VAL = [
  P({ id: 'dis1-val-chlorure', domaine: DOM, niveau: 1, titre: 'La concentration en ions chlorure', plausible: false,
    enonce: 'On dissout 0,050 mol de chlorure de potassium KCl dans 500,0 mL d’eau. Un élève annonce [Cl⁻] = 0,20 mol/L.',
    reperes: [['Équation', 'KCl(s) → K⁺(aq) + Cl⁻(aq)'], ['Volume', '500,0 mL = 0,5000 L']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour [Cl⁻] ?', aide: 'Un ion Cl⁻ par KCl, puis divisez par le volume en litres.', conclusion: '[Cl⁻] = frac(0,050|0,5000) = 0,10 mol/L.', options: [
      V('0,10 mol/L', 'Un ion chlorure par KCl dissous.'),
      F('0,20 mol/L', 'Ce serait le cas avec deux ions chlorure par formule, ou dans 250 mL.'),
      F('0,025 mol/L', 'On divise par le volume, on ne le multiplie pas.'),
    ] },
    ver: 'Pas plausible : [Cl⁻] = 0,10 mol/L. La valeur annoncée est deux fois trop grande.',
    q2: 'D’où peut venir l’erreur ?',
    options: [
      F('il a oublié de convertir les millilitres en litres', 'Le résultat serait alors 1 000 fois trop petit, pas 2 fois trop grand.'),
      V('il a compté deux ions par formule KCl', 'KCl libère un ion K⁺ et un ion Cl⁻, pas deux ions Cl⁻.'),
      F('il a utilisé la masse molaire au lieu de la quantité', 'La quantité est donnée directement en mol.'),
    ] }),
  P({ id: 'dis1-val-nitrate', domaine: DOM, niveau: 1, titre: 'Un litre d’eau, 500 g de sel', plausible: false,
    enonce: 'Une fiche affirme qu’on peut dissoudre entièrement 500 g de nitrate de potassium dans 1,0 L d’eau à 20 °C. On sait qu’à cette température, on dissout au plus 31,6 g dans 100 mL d’eau.',
    reperes: [['Solubilité à 20 °C', '31,6 g pour 100 mL d’eau'], ['1,0 L', '10 fois 100 mL']],
    estimation: { q: 'Quelle masse peut-on dissoudre au plus dans 1,0 L à 20 °C ?', aide: 'Multipliez la solubilité pour 100 mL par 10.', conclusion: 'Environ 316 g : il resterait près de 184 g de solide au fond.', options: [
      F('500 g', 'C’est la masse annoncée par la fiche.'),
      F('31,6 g', 'C’est la masse pour 100 mL seulement.'),
      V('316 g', '10 × 31,6 g.'),
    ] },
    ver: 'Pas plausible à 20 °C : la solution serait saturée et environ 184 g resteraient solides. Il faudrait chauffer (vers 40 °C, la solubilité dépasse 50 g pour 100 mL).',
    q2: 'Quelle condition rendrait l’affirmation plausible ?',
    options: [
      V('chauffer suffisamment l’eau du mélange', 'La solubilité du nitrate de potassium augmente fortement avec la température.'),
      F('agiter plus longtemps à 20 °C', 'L’agitation accélère la dissolution mais ne change pas la solubilité.'),
      F('broyer le solide en poudre fine', 'Cela va plus vite, mais la masse maximale dissoute reste la même.'),
    ] }),
  P({ id: 'dis1-val-sulfate', domaine: DOM, niveau: 2, titre: 'Les ions d’une solution de sulfate de magnésium', plausible: true,
    enonce: 'Une solution est préparée en dissolvant du sulfate de magnésium MgSO₄ à c = 0,10 mol/L. L’étiquette indique [Mg²⁺] = [SO₄²⁻] = 0,10 mol/L.',
    reperes: [['Ions', 'magnésium Mg²⁺ et sulfate SO₄²⁻'], ['Neutralité', 'charges + et − se compensent']],
    estimation: { q: 'Combien d’ions sulfate libère une formule MgSO₄ ?', aide: 'Écrivez l’équation de dissolution et vérifiez les charges.', conclusion: 'MgSO₄(s) → Mg²⁺(aq) + SO₄²⁻(aq) : un ion de chaque.', options: [
      F('deux', 'Deux ions SO₄²⁻ porteraient −4 face à +2 : les charges ne se compenseraient pas.'),
      V('un seul', '+2 et −2 se compensent.'),
      F('quatre', 'Le 4 de SO₄ compte les atomes d’oxygène de l’ion, pas les ions.'),
    ] },
    ver: 'Plausible : l’équation MgSO₄(s) → Mg²⁺(aq) + SO₄²⁻(aq) donne [Mg²⁺] = [SO₄²⁻] = c.',
    q2: 'Qu’est-ce qui garantit que les deux concentrations sont égales ?',
    options: [
      F('les deux ions ont la même masse molaire', 'Leurs masses sont différentes.'),
      V('ils ont le même coefficient dans l’équation', 'Un ion Mg²⁺ et un ion SO₄²⁻ par formule dissoute.'),
      F('les deux ions portent des charges de même signe', 'L’un est positif, l’autre négatif.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const v3 = x => x.toPrecision(3).replace('.', ',');
// engrais liquide : solution de sulfate de potassium
export const DIS1_SAPP = [
  {
    id: 'dis1-sapp-engrais', domaine: DOM, titre: 'Une solution de sulfate de potassium pour l’arrosage', noms: ['Concentration en soluté apporté', 'Concentration en ions potassium'],
    gen: () => { const m = tire([2.18, 4.36, 8.72, 13.1]), V = tire([250, 500, 1000]); return { m, V, M: 174.3, c: m / 174.3 / (V / 1000) }; },
    build: epure((p, k) => {
      const tokens = {
        m: tok(`${v3(p.m)} g`, 'Masse de sulfate de potassium dissoute', p.m, 'g'), M: tok('174,3 g/mol', 'Masse molaire du sulfate de potassium', 174.3, 'g/mol'),
        V: tok(`${p.V === 1000 ? '1,000 L' : `${p.V},0 mL`}`, 'Volume de la solution', p.V === 1000 ? 1 : p.V, p.V === 1000 ? 'L' : 'mL'),
        s: tok('111 g/L', 'Solubilité du sulfate de potassium à 20 °C', 111, 'g/L'), T: tok('20 °C', 'Température de l’eau', 20, '°C'),
      };
      const raisons = { s: 'La concentration en masse obtenue (au plus 52 g/L) reste inférieure à la solubilité (111 g/L) : tout est dissous ; la solubilité ne sert pas au calcul.', T: 'La température ne sert pas au calcul.' };
      const debut = ['Un jardinier prépare un engrais liquide : il dissout ', T('m'), ' de sulfate de potassium K₂SO₄ (masse molaire ', T('M'), ') dans de l’eau à ', T('T'), ' et complète à ', T('V'), '. La solubilité de ce sel à cette température est ', T('s'), '. Équation : K₂SO₄(s) → 2 K⁺(aq) + SO₄²⁻(aq). '];
      return k === 0
        ? { tokens, derivees: ['c = frac(m|M × V)'], texte: [...debut, 'Quelle est la concentration en soluté apporté de la solution ?'], utiles: ['m', 'M', 'V'], raisons,
          cherche: { bonne: 'La concentration en soluté apporté c (en mol/L)', faux: ['La masse molaire', 'La concentration en ions potassium', 'La solubilité'] }, manque: null, solution: { txt: 'c = frac(m|M × V)', val: p.c, u: 'mol/L' } }
        : { tokens, derivees: ['[K⁺] = 2 × frac(m|M × V)'], texte: [...debut, 'Quelle est la concentration en ions potassium de la solution ?'], utiles: ['m', 'M', 'V'], raisons,
          cherche: { bonne: 'La concentration en ions K⁺ (en mol/L)', faux: ['La concentration en soluté apporté', 'La quantité de sulfate de potassium', 'La solubilité'] }, manque: null, solution: { txt: '[K⁺] = 2 × frac(m|M × V)', val: 2 * p.c, u: 'mol/L' } };
    }),
  },
];
