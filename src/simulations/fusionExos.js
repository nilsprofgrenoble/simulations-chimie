// Exercices ANA, VAL et S'APP de la simulation 369 « Température de fusion et pureté » (1re STL, SPCL). Préfixe : fusion-.
// Capacités visées (jamais affichées) : mesurer une température de fusion (banc Kofler) ; commenter la pureté d'un produit à l'aide de sa température de fusion.
const DOM = 'Température de fusion et pureté';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'fusionSchema' };

export const FUSION_ANA = [
  { id: 'fusion-ana-impur', schema: S, domaine: DOM, titre: 'Fusion d’un solide impur',
    enonce: 'On compare au banc Kofler un solide pur et le même solide auquel on a ajouté un peu d’une impureté soluble dans le liquide.', q: 'Que peut-on prévoir pour le solide impur ?', options: [
      F('il fond exactement à la même température que le solide pur, car il s’agit du même composé', 'L’impureté modifie la fusion : un composé impur ne se comporte pas comme le composé pur.'),
      F('il fond à plus haute température et sur un intervalle très étroit, puis reste liquide', 'Confusion sur le sens de l’effet : une impureté n’élève pas la température de fusion.'),
      V('il commence à fondre plus tôt et finit de fondre plus bas, sur un intervalle étalé', 'Une impureté abaisse la température de fusion et étale la fusion.'),
      F('il ne fond pas, car l’impureté bloque la fusion du solide', 'Le solide impur fond bien : c’est la température et l’intervalle de fusion qui changent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’impureté dissoute dans le liquide abaisse la température de fusion et étale la fusion', 'Plus il y a d’impureté, plus la fusion est abaissée et étalée : c’est un critère de pureté.'),
      F('une impureté ne fait que colorer le solide : elle ne change pas la fusion', 'La couleur est un autre effet : l’impureté modifie aussi la fusion.'),
      F('une impureté a une température de fusion plus haute : elle relève celle du mélange', 'Même si l’impureté fond plus haut, elle abaisse la température de fusion du mélange.'),
    ] } },
  { id: 'fusion-ana-incertitude', schema: S, domaine: DOM, titre: 'Un banc plus précis',
    enonce: 'Un produit a une température de fusion tabulée de 148 °C. Un banc d’incertitude-type u = 1,5 °C donne 146 °C. Sur un banc dont l’incertitude-type est divisée par trois (u = 0,5 °C), le même produit donne encore 146 °C. Critère : compatible si l’écart est inférieur à 2 u (u décrit une loi proche de la loi normale).', q: 'Que prévoit-on pour la compatibilité avec la valeur tabulée avec le second banc ?', options: [
      V('le résultat n’est plus compatible : l’écart de 2 °C dépasse 2 u = 1 °C', 'Avec le premier banc, 2 °C est inférieur à 2 u = 3 °C (compatible) ; avec le second, 2 u = 1 °C : le même écart devient trop grand.'),
      F('le résultat reste compatible, puisque la valeur lue n’a pas changé', 'La conclusion dépend aussi de l’incertitude-type, qui a changé.'),
      F('le résultat est encore plus compatible : une mesure plus précise se rapproche de la valeur tabulée', 'Un banc plus précis ne rapproche pas la valeur lue de la valeur tabulée : il resserre l’incertitude.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on compare l’écart à 2 u : quand u diminue, le critère devient plus strict', 'Une incertitude plus petite rend la comparaison plus exigeante : un écart acceptable avec un banc peu précis ne l’est plus.'),
      F('la valeur lue est la même, donc la conclusion est la même', 'La valeur lue seule ne suffit pas : la compatibilité se juge avec l’incertitude-type.'),
      F('plus u est petit, plus l’écart entre la mesure et la valeur tabulée diminue', 'L’incertitude-type ne modifie pas la valeur lue : elle décrit seulement sa dispersion possible.'),
    ] } },
  { id: 'fusion-ana-melange', schema: S, domaine: DOM, titre: 'Fusion mixte',
    enonce: 'Un produit X fond à la même température que la référence R. On ajoute à X la même masse de R et on mesure la fusion du mélange : elle a lieu 10 °C plus bas que celle de R, et elle est étalée.', q: 'Que peut-on en conclure ?', options: [
      F('X et R sont le même corps pur, car ils fondent à la même température', 'Si c’était le même corps, la fusion du mélange ne changerait pas.'),
      F('le mélange est un nouveau corps pur qui fond à plus basse température', 'Un corps pur fond nettement, pas sur un intervalle étalé.'),
      F('on ne peut rien conclure, car la fusion mixte ne dépend pas de la nature des corps', 'La fusion d’un mélange dépend de la nature des corps mélangés.'),
      V('X et R sont deux corps différents qui ont la même température de fusion', 'Dans le mélange, chacun joue le rôle d’impureté pour l’autre : la fusion est abaissée et étalée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un mélange de deux corps différents fond plus bas, sur un intervalle étalé', 'Si X et R étaient le même corps, le mélange fondrait comme R seul.'),
      F('deux corps qui fondent à la même température sont forcément le même corps', 'Deux corps différents peuvent avoir des températures de fusion voisines : la fusion mixte sert à les distinguer.'),
      F('mélanger deux solides fait toujours baisser la température de fusion, même s’ils sont identiques', 'Mélanger deux fois le même corps pur ne change pas sa température de fusion.'),
    ] } },
];

export const FUSION_VAL = [
  P({ id: 'fusion-val-pur', schema: S, domaine: DOM, niveau: 2, titre: 'Même température, donc pur ?', plausible: false,
    enonce: 'Un technicien mesure 148 °C pour la fusion de son produit, ce qui est la valeur tabulée. Il écrit : « mon produit est pur, sans aucun doute ».',
    reperes: [['Banc Kofler', 'incertitude de lecture de l’ordre de 2 °C'], ['Deux corps différents', 'peuvent fondre à des températures voisines']],
    estimation: { q: 'Que permet d’affirmer une température de fusion égale à la valeur tabulée ?', aide: 'Une seule mesure, avec une incertitude, peut-elle écarter tous les autres cas ?', conclusion: 'Une température conforme est compatible avec un produit pur, mais ne le prouve pas : « sans aucun doute » n’est pas plausible.', options: [
      V('qu’il est compatible avec un produit pur, sans le prouver', 'Une petite quantité d’impureté peut passer inaperçue, et un autre corps peut fondre à la même température.'),
      F('que le produit est pur à 100 %, sans aucune impureté', 'Une seule mesure, avec une incertitude, ne permet pas d’affirmer cela.'),
      F('que le produit n’est sans doute pas le corps attendu', 'Une température conforme va plutôt dans le sens du corps attendu.'),
    ] },
    ver: 'Une température de fusion conforme est compatible avec le produit attendu et avec une grande pureté, mais ne la prouve pas : la mesure a une incertitude, une petite quantité d’impureté peut passer inaperçue et un autre corps peut fondre à la même température. On recoupe avec une CCM ou une fusion mixte.',
    q2: 'Quelle erreur a-t-il commise ?',
    options: [
      V('il a pris une concordance avec la valeur tabulée pour une preuve de pureté', 'La concordance est un indice, pas une preuve : un autre critère (CCM, fusion mixte) permet de recouper.'),
      F('il a oublié que la température de fusion d’un produit pur est toujours plus basse que la valeur tabulée', 'Un produit pur fond à la valeur tabulée : c’est un produit impur qui fond plus bas.'),
      F('il n’a pas corrigé la lecture avec l’étalon', 'Rien dans l’énoncé ne dit que la correction manque : son erreur est dans la conclusion.'),
    ] }),
  P({ id: 'fusion-val-etale', schema: S, domaine: DOM, niveau: 2, titre: 'Fusion étalée', plausible: true,
    enonce: 'Une technicienne observe que son solide commence à fondre à 138 °C et finit à 145 °C, alors que la valeur tabulée est 148 °C. Elle conclut qu’il doit contenir des impuretés.',
    reperes: [['Banc Kofler', 'incertitude de lecture de l’ordre de 2 °C'], ['Solide pur', 'fusion qui se fait sur 1 à 2 °C']],
    estimation: { q: 'Pour un solide pur de valeur tabulée 148 °C, quelle fusion attend-on au banc ?', aide: 'Un solide pur fond de façon nette, à une température bien définie.', conclusion: 'Un solide pur fond nettement, vers 148 °C. Ici, la fusion commence 10 °C plus bas et s’étale sur 7 °C : la conclusion « impuretés » est plausible.', options: [
      V('une fusion nette, vers 148 °C, sur un intervalle de 1 à 2 °C', 'Un solide pur fond à température quasi constante, sur un intervalle étroit.'),
      F('une fusion sur une dizaine de degrés, commençant bien en dessous de 148 °C', 'C’est au contraire le comportement d’un solide impur.'),
      F('une fusion qui commence à 148 °C et ne finit qu’à 160 °C', 'Une fusion étalée vers le haut ne correspond pas à l’effet d’une impureté, qui abaisse la température.'),
    ] },
    ver: 'Un solide pur fond sur un intervalle très étroit, à la température tabulée. Ici, la fusion s’étale sur 7 °C et se termine plus bas que la référence (145 °C contre 148 °C) : c’est le comportement d’un solide impur. L’affirmation est plausible.',
    q2: 'Quel indice conduit à penser que le solide est impur ?',
    options: [
      V('la fusion s’étale et finit sous la valeur tabulée', 'C’est l’effet d’une impureté sur la fusion.'),
      F('la fusion commence à plus de 100 °C, ce qui est suspect', 'Une température de fusion supérieure à 100 °C n’a rien à voir avec une impureté.'),
      F('le solide fond, ce qui n’arrive jamais à un solide pur', 'Un solide pur fond aussi : mais nettement, à température quasi constante.'),
    ] }),
  P({ id: 'fusion-val-etalon', schema: S, domaine: DOM, niveau: 2, titre: 'Étalonner le banc', plausible: false,
    enonce: 'Sur un banc Kofler, un étalon de température de fusion 100 °C est lu 104 °C. Le produit étudié est lu 152 °C. Un élève annonce pour le produit une température de fusion de 156 °C.',
    reperes: [['Étalon', 'corps pur de température de fusion connue']],
    estimation: { q: 'Le banc lit 4 °C de trop pour l’étalon. La température réelle du produit est-elle plutôt au-dessus ou en dessous de 152 °C ?', aide: 'L’étalon est lu 4 °C trop haut : le banc lit-il trop haut ou trop bas ?', conclusion: 'Le banc lit trop haut : la température réelle est en dessous de 152 °C. 156 °C n’est donc pas plausible.', options: [
      V('en dessous de 152 °C : le banc lit trop haut', 'L’étalon, de température connue 100 °C, est lu 104 °C : le banc affiche 4 °C de trop.'),
      F('au-dessus de 152 °C : il faut ajouter le décalage', 'Le décalage est un excès de lecture : il se retranche, il ne s’ajoute pas.'),
      F('exactement 152 °C : la lecture du produit est toujours correcte', 'L’étalon montre que l’échelle du banc est décalée : la lecture du produit l’est aussi.'),
    ] },
    ver: 'Le décalage de l’échelle est 104 − 100 = 4 °C (le banc lit trop haut). On le retire de la lecture du produit : 152 − 4 = 148 °C, et non 152 + 4 = 156 °C.',
    q2: 'Quelle erreur a-t-il commise ?',
    options: [
      V('il a ajouté le décalage du banc au lieu de le retirer', 'Le banc lit trop haut : la correction consiste à soustraire le décalage.'),
      F('il a confondu la température de l’étalon et celle du produit', 'Il a bien utilisé les deux lectures : l’erreur porte sur le sens de la correction.'),
      F('il a oublié que l’étalon fond toujours à 100 °C', 'La température connue de l’étalon est justement la référence qui permet de repérer le décalage.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const FUSION_SAPP = [
  { id: 'fusion-sapp-correction', schema: () => S, domaine: DOM, titre: 'Température de fusion corrigée', noms: ['Décalage de l’échelle du banc', 'Température de fusion corrigée du produit'],
    gen: () => ({ b: tire([-4, -3, -2, 2, 3, 4, 5]), Tf: tire([118, 126, 133, 141, 157, 164, 172]) }),
    build: epure((p, q) => {
      const lecE = 100 + p.b, lecP = p.Tf + p.b;
      const tokens = { E: tok(`${vf(100)} °C`, 'Température de fusion connue de l’étalon', 100, '°C'), lecE: tok(`${vf(lecE)} °C`, 'Température de fusion de l’étalon lue sur le banc', lecE, '°C'), lecP: tok(`${vf(lecP)} °C`, 'Température de fusion du produit lue sur le banc', lecP, '°C'), U: tok('2 °C', 'Incertitude de lecture du banc', 2, '°C'), v: tok('3 °C par minute', 'Vitesse de chauffe du banc', 3, '°C/min') };
      const intro = ['Un étalon dont la température de fusion vaut ', T('E'), ' est lu ', T('lecE'), ' sur un banc Kofler qui chauffe à ', T('v'), '. Le produit est lu ', T('lecP'), '. L’incertitude de lecture du banc est ', T('U'), '. '];
      const rais = { U: 'L’incertitude de lecture ne change pas la valeur à corriger.', v: 'La vitesse de chauffe ne figure pas dans la correction de l’échelle.' };
      return q === 0
        ? { tokens, derivees: ['décalage = lecture de l’étalon − valeur connue'], texte: [...intro, 'Quel est le décalage de l’échelle (positif si le banc lit trop haut, négatif s’il lit trop bas) ?'], utiles: ['E', 'lecE'], raisons: { ...rais, lecP: 'Cela concerne le produit, pas l’étalon.' },
          cherche: { bonne: 'Le décalage de l’échelle du banc', faux: ['La température de fusion corrigée du produit', 'L’incertitude de lecture', 'La température de fusion de l’étalon'] }, manque: null, solution: { txt: 'décalage = lecE − E', val: p.b, u: '°C' } }
        : { tokens, derivees: ['décalage = lecture de l’étalon − valeur connue', 'Tf = lecture du produit − décalage'], texte: [...intro, 'Quelle est la température de fusion corrigée du produit ?'], utiles: ['E', 'lecE', 'lecP'], raisons: rais,
          cherche: { bonne: 'La température de fusion corrigée du produit', faux: ['Le décalage de l’échelle du banc', 'L’incertitude de lecture', 'La température de fusion de l’étalon'] }, manque: null, solution: { txt: 'Tf = lecP − (lecE − E)', val: p.Tf, u: '°C' } };
    }) },
  { id: 'fusion-sapp-ecart', schema: () => S, domaine: DOM, titre: 'Intervalle de fusion', noms: ['Étalement de la fusion', 'Écart à la valeur tabulée'],
    gen: () => { const Tr = tire([142, 148, 155, 163]), fin = Tr - tire([1, 2, 4, 6]), deb = fin - tire([1, 3, 5, 8]); return { Tr, fin, deb }; },
    build: epure((p, q) => {
      const tokens = { deb: tok(`${vf(p.deb)} °C`, 'Température du début de fusion, corrigée', p.deb, '°C'), fin: tok(`${vf(p.fin)} °C`, 'Température de fin de fusion, corrigée', p.fin, '°C'), Tr: tok(`${vf(p.Tr)} °C`, 'Température de fusion tabulée du produit pur', p.Tr, '°C'), m: tok('2 mg', 'Masse de solide déposée sur le banc', 2, 'mg') };
      const intro = ['On dépose ', T('m'), ' d’un solide sur un banc Kofler : il commence à fondre à ', T('deb'), ' et finit de fondre à ', T('fin'), ' (valeurs corrigées). La valeur tabulée du produit pur est ', T('Tr'), '. '];
      const rais = { m: 'La masse déposée ne change pas les températures de fusion lues.' };
      return q === 0
        ? { tokens, derivees: ['étalement = fin − début'], texte: [...intro, 'Quel est l’étalement de la fusion ?'], utiles: ['deb', 'fin'], raisons: { ...rais, Tr: 'La valeur tabulée n’intervient pas dans l’étalement.' },
          cherche: { bonne: 'L’étalement de la fusion', faux: ['L’écart à la valeur tabulée', 'La température de fusion du produit', 'L’incertitude de la mesure'] }, manque: null, solution: { txt: 'étalement = fin − début', val: p.fin - p.deb, u: '°C' } }
        : { tokens, derivees: ['écart = valeur tabulée − fin de fusion'], texte: [...intro, 'De combien la fin de fusion est-elle sous la valeur tabulée ?'], utiles: ['fin', 'Tr'], raisons: { ...rais, deb: 'Le début de fusion n’intervient pas dans cet écart.' },
          cherche: { bonne: 'L’écart à la valeur tabulée', faux: ['L’étalement de la fusion', 'La température de fusion du produit', 'L’incertitude de la mesure'] }, manque: null, solution: { txt: 'écart = Tr − fin', val: p.Tr - p.fin, u: '°C' } };
    }) },
];
