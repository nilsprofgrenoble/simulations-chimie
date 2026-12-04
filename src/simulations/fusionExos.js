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
    enonce: 'On compare au banc Kofler un solide pur et le même solide contenant un peu d’une impureté soluble dans le liquide.', q: 'Que peut-on prévoir pour le solide impur ?', options: [
      F('il fond exactement à la même température que le solide pur, car il s’agit du même composé', 'L’impureté modifie la fusion : elle l’abaisse et l’étale.'),
      F('il fond à plus haute température et sur un intervalle très étroit, puis reste liquide', 'Une impureté abaisse la température de fusion, elle ne l’augmente pas.'),
      V('il commence à fondre plus tôt et finit de fondre plus bas, sur un intervalle étalé', 'Une impureté abaisse la température de fusion et étale la fusion.'),
      F('il ne fond pas, car l’impureté bloque la fusion du solide', 'Le solide impur fond, mais plus bas et plus lentement que le solide pur.'),
    ] },
  { id: 'fusion-ana-etalon', schema: S, domaine: DOM, titre: 'Lecture d’un étalon',
    enonce: 'Un étalon de température de fusion 100 °C est lu 104 °C sur un banc Kofler. On dépose ensuite un produit dont la fusion est lue à 152 °C.', q: 'Quelle est la température de fusion du produit après correction ?', options: [
      F('156 °C, en ajoutant le décalage du banc à la lecture du produit', 'Il faut retirer le décalage : la lecture est trop élevée de 4 °C.'),
      F('152 °C, car la lecture du produit est toujours correcte', 'L’étalon montre que l’échelle est décalée de 4 °C.'),
      F('104 °C, la valeur lue pour l’étalon', 'C’est la lecture de l’étalon, pas du produit.'),
      V('148 °C, en retirant 4 °C à la lecture', 'Décalage = 104 − 100 = 4 °C ; 152 − 4 = 148 °C.'),
    ] },
  { id: 'fusion-ana-incertitude', schema: S, domaine: DOM, titre: 'Comparer à la valeur tabulée',
    enonce: 'La valeur tabulée de la température de fusion d’un produit est 148 °C. Après correction, on mesure 146 °C avec une incertitude de ± 2 °C, et la fusion est nette.', q: 'Que peut-on dire ?', options: [
      F('le produit est différent du produit attendu, car 146 est différent de 148', 'L’écart est de 2 °C : il est compatible avec l’incertitude.'),
      V('la mesure est compatible avec la valeur tabulée', 'L’écart (2 °C) n’est pas plus grand que l’incertitude (± 2 °C).'),
      F('le produit est certainement pur, puisque la fusion est nette', 'Une fusion nette à la bonne valeur est compatible avec un produit pur, sans le prouver.'),
      F('la mesure est fausse, car elle devrait être exactement égale à 148 °C', 'Une mesure comporte toujours une incertitude.'),
    ] },
  { id: 'fusion-ana-melange', schema: S, domaine: DOM, titre: 'Fusion mixte',
    enonce: 'Un produit X fond à la même température que la référence R. On mélange X et R en parts égales et on mesure la fusion du mélange : elle a lieu 10 °C plus bas que celle de R, et elle est étalée.', q: 'Que peut-on en conclure ?', options: [
      F('X et R sont le même corps pur, car ils fondent à la même température', 'Si c’était le même corps, la fusion du mélange ne changerait pas.'),
      F('le mélange est un nouveau corps pur qui fond à plus basse température', 'Un corps pur fond nettement, pas sur un intervalle étalé.'),
      F('on ne peut rien conclure, car la fusion mixte ne dépend pas de la nature des corps', 'La fusion d’un mélange dépend de la nature des corps mélangés.'),
      V('X et R sont deux corps différents qui ont la même température de fusion', 'Dans le mélange, chacun joue le rôle d’impureté pour l’autre : la fusion est abaissée et étalée.'),
    ] },
];

export const FUSION_VAL = [
  P({ id: 'fusion-val-pur', schema: S, domaine: DOM, niveau: 2, titre: 'Même température, donc pur ?', plausible: false,
    enonce: 'Un technicien affirme : « Mon produit fond exactement à la température tabulée, donc il est pur, sans aucun doute. »',
    reperes: [['Mesure', 'toujours une incertitude (± 2 °C pour un banc Kofler)'], ['Température conforme', 'compatible avec le produit attendu'], ['Limite', 'deux corps peuvent avoir la même température de fusion']],
    ver: 'Une température de fusion conforme est compatible avec le produit attendu et avec une grande pureté, mais ne la prouve pas : la mesure a une incertitude, une petite quantité d’impureté peut passer inaperçue et un autre corps peut fondre à la même température. On recoupe avec une CCM ou une fusion mixte.',
    q2: 'Que faire pour conforter la conclusion ?',
    options: [
      V('recouper avec une CCM ou une fusion mixte avec la référence', 'Un deuxième critère indépendant renforce la conclusion.'),
      F('refaire la mesure sur le même banc jusqu’à obtenir exactement la valeur tabulée', 'On ne répète pas pour retomber sur la valeur : on estime l’incertitude.'),
      F('ne rien faire, la conformité de la température suffit à prouver la pureté', 'Elle n’est pas une preuve.'),
    ] }),
  P({ id: 'fusion-val-etale', schema: S, domaine: DOM, niveau: 2, titre: 'Fusion étalée', plausible: true,
    enonce: 'Une technicienne affirme : « La fusion de mon solide commence à 138 °C et finit à 145 °C, alors que la valeur tabulée est 148 °C : il doit contenir des impuretés. »',
    reperes: [['Solide pur', 'fusion nette (moins de 2 °C d’intervalle)'], ['Impureté', 'abaisse et étale la fusion'], ['Ici', 'intervalle de 7 °C, fin sous la valeur tabulée']],
    ver: 'Un solide pur fond sur un intervalle très étroit, à la température tabulée. Ici, la fusion s’étale sur 7 °C et se termine plus bas que la référence : c’est le comportement d’un solide impur. L’affirmation est plausible.',
    q2: 'Quel indice conduit à penser que le solide est impur ?',
    options: [
      V('la fusion s’étale et finit sous la valeur tabulée', 'C’est l’effet d’une impureté sur la fusion.'),
      F('la fusion commence à plus de 100 °C, ce qui est le signe d’une impureté', 'Aucun rapport avec la température 100 °C.'),
      F('le solide fond, ce qui n’arrive jamais à un solide pur', 'Un solide pur fond aussi, mais nettement.'),
    ] }),
  P({ id: 'fusion-val-etalon', schema: S, domaine: DOM, niveau: 2, titre: 'Étalonner le banc', plausible: true,
    enonce: 'Un enseignant affirme : « Avant de mesurer la température de fusion d’un produit, on dépose un étalon de température de fusion connue pour vérifier l’échelle du banc. »',
    reperes: [['Étalon', 'corps pur de température de fusion connue'], ['Écart lu − vraie', 'décalage de l’échelle du banc'], ['Mesure corrigée', 'valeur lue − décalage']],
    ver: 'L’étalon fond à une température connue : la différence avec la valeur lue donne le décalage de l’échelle, qu’on retire des mesures. L’affirmation est plausible.',
    q2: 'À quoi sert l’étalon ?',
    options: [
      V('à repérer le décalage entre l’échelle du banc et la température réelle', 'La lecture de l’étalon est comparée à sa valeur connue.'),
      F('à rendre le produit plus pur avant la mesure, en éliminant les impuretés présentes', 'Il ne purifie rien.'),
      F('à chauffer le banc plus vite, pour accélérer la mise en température de la barre', 'L’étalon ne chauffe pas le banc.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const FUSION_SAPP = [
  { id: 'fusion-sapp-correction', schema: () => S, domaine: DOM, titre: 'Température de fusion corrigée', noms: ['Décalage de l’échelle du banc', 'Température de fusion corrigée du produit'],
    gen: () => ({ b: tire([-4, -3, -2, 2, 3, 4, 5]), Tf: tire([118, 126, 133, 141, 157, 164, 172]), lecT: 100 }),
    build: epure((p, q) => {
      const lecE = 100 + p.b, lecP = p.Tf + p.b;
      const tokens = { E: tok(`${vf(100)} °C`, 'Température de fusion connue de l’étalon', 100, '°C'), lecE: tok(`${vf(lecE)} °C`, 'Température de fusion de l’étalon lue sur le banc', lecE, '°C'), lecP: tok(`${vf(lecP)} °C`, 'Température de fusion du produit lue sur le banc', lecP, '°C'), U: tok('2 °C', 'Incertitude de lecture du banc', 2, '°C') };
      const intro = ['Un étalon dont la température de fusion vaut ', T('E'), ' est lu ', T('lecE'), ' sur un banc Kofler. Le produit à étudier est lu ', T('lecP'), '. L’incertitude de lecture du banc est ', T('U'), '. '];
      return q === 0
        ? { tokens, derivees: ['décalage = lecture de l’étalon − valeur connue'], texte: [...intro, 'Quel est le décalage de l’échelle (positif si le banc lit trop haut, négatif s’il lit trop bas) ?'], utiles: ['E', 'lecE'], raisons: { lecP: 'Cela concerne le produit, pas l’étalon.', U: 'L’incertitude ne sert pas au calcul du décalage.' },
          cherche: { bonne: 'Le décalage de l’échelle du banc', faux: ['La température de fusion corrigée du produit', 'L’incertitude de lecture', 'La température de fusion de l’étalon'] }, manque: null, solution: { txt: 'lecE − E', val: p.b, u: '°C' } }
        : { tokens, derivees: ['décalage = lecture de l’étalon − valeur connue', 'Tf = lecture du produit − décalage'], texte: [...intro, 'Quelle est la température de fusion corrigée du produit ?'], utiles: ['E', 'lecE', 'lecP'], raisons: { U: 'L’incertitude s’ajoute au résultat, elle ne change pas sa valeur.' },
          cherche: { bonne: 'La température de fusion corrigée du produit', faux: ['Le décalage de l’échelle du banc', 'L’incertitude de lecture', 'La température de fusion de l’étalon'] }, manque: null, solution: { txt: 'lecP − (lecE − E)', val: p.Tf, u: '°C' } };
    }) },
  { id: 'fusion-sapp-ecart', schema: () => S, domaine: DOM, titre: 'Intervalle de fusion', noms: ['Étalement de la fusion', 'Écart à la valeur tabulée'],
    gen: () => { const Tr = tire([142, 148, 155, 163]), fin = Tr - tire([1, 2, 4, 6]), deb = fin - tire([1, 3, 5, 8]); return { Tr, fin, deb }; },
    build: epure((p, q) => {
      const tokens = { deb: tok(`${vf(p.deb)} °C`, 'Température du début de fusion, corrigée', p.deb, '°C'), fin: tok(`${vf(p.fin)} °C`, 'Température de fin de fusion, corrigée', p.fin, '°C'), Tr: tok(`${vf(p.Tr)} °C`, 'Température de fusion tabulée du produit pur', p.Tr, '°C') };
      const intro = ['Un solide commence à fondre à ', T('deb'), ' et finit de fondre à ', T('fin'), ' (valeurs corrigées). La valeur tabulée du produit pur est ', T('Tr'), '. '];
      return q === 0
        ? { tokens, derivees: ['étalement = fin − début'], texte: [...intro, 'Quel est l’étalement de la fusion ?'], utiles: ['deb', 'fin'], raisons: { Tr: 'La valeur tabulée n’intervient pas dans l’étalement.' },
          cherche: { bonne: 'L’étalement de la fusion', faux: ['L’écart à la valeur tabulée', 'La température de fusion du produit', 'L’incertitude de la mesure'] }, manque: null, solution: { txt: 'fin − début', val: p.fin - p.deb, u: '°C' } }
        : { tokens, derivees: ['écart = valeur tabulée − fin de fusion'], texte: [...intro, 'De combien la fin de fusion est-elle sous la valeur tabulée ?'], utiles: ['fin', 'Tr'], raisons: { deb: 'Le début de fusion n’intervient pas dans cet écart.' },
          cherche: { bonne: 'L’écart à la valeur tabulée', faux: ['L’étalement de la fusion', 'La température de fusion du produit', 'L’incertitude de la mesure'] }, manque: null, solution: { txt: 'Tr − fin', val: p.Tr - p.fin, u: '°C' } };
    }) },
];
