// Exercices ANA, VAL et S'APP de la simulation 360 « Lire une étiquette CLP » (1re STL, SPCL). Préfixe : etq-.
// Capacités visées (jamais affichées) : analyser et respecter les consignes de sécurité à l’aide des pictogrammes, des phrases H et P ; exploiter une étiquette CLP (propriétés et stockage).
import * as M from './etiquetteModele.js';
const DOM = 'Lire une étiquette CLP';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ETQ_ANA = [
  { id: 'etq-ana-picto', schema: { type: 'etqSchema' }, domaine: DOM, titre: 'Quel danger signale ce pictogramme ?',
    enonce: 'L’étiquette d’un flacon de laboratoire porte un losange à bord rouge. Dans ce losange, on voit une flamme posée au-dessus d’un cercle.', q: 'Que signale ce pictogramme ?', options: [
      F('un produit inflammable', 'La simple flamme signale un produit inflammable ; ici, la flamme est posée sur un cercle.'),
      V('un produit comburant', 'La flamme sur un cercle signale un comburant : il favorise la combustion et aggrave un incendie.'),
      F('un gaz sous pression', 'Un gaz sous pression est signalé par une bouteille de gaz.'),
      F('un produit corrosif', 'Un produit corrosif est signalé par une main et un métal attaqués par un liquide.'),
    ] },
  { id: 'etq-ana-h', schema: { type: 'etqSchema' }, domaine: DOM, titre: 'Que dit la mention H314 ?',
    enonce: 'L’étiquette d’un produit porte la mention de danger H314 : « Provoque de graves brûlures de la peau et de graves lésions des yeux. »', q: 'Quelle famille de dangers cette mention décrit-elle, et quel pictogramme l’accompagne ?', options: [
      F('un danger pour l’environnement, avec le pictogramme « environnement »', 'Les dangers pour l’environnement sont les mentions H4xx ; H314 est une mention H3xx.'),
      F('un danger physique, avec le pictogramme « flamme »', 'Les dangers physiques sont les mentions H2xx ; ici, il s’agit de brûlures de la peau.'),
      V('un danger pour la santé, avec le pictogramme « corrosion »', 'H3xx : dangers pour la santé. Des brûlures graves de la peau signalent un produit corrosif.'),
      F('un conseil de prudence, avec le pictogramme « point d’exclamation »', 'Les conseils de prudence commencent par la lettre P, pas H.'),
    ] },
  { id: 'etq-ana-p', schema: { type: 'etqSchema' }, domaine: DOM, titre: 'Quelle famille de conseils de prudence ?',
    enonce: 'Après une projection de liquide dans l’œil, un élève cherche sur l’étiquette le conseil à suivre. Les conseils de prudence sont classés en cinq séries : P1xx général, P2xx prévention, P3xx intervention, P4xx stockage, P5xx élimination.', q: 'Dans quelle série trouve-t-il ce conseil ?', options: [
      F('P2xx : prévention', 'La prévention s’applique avant la manipulation, pas après un accident.'),
      F('P4xx : stockage', 'Les conseils de stockage disent comment ranger le produit.'),
      F('P5xx : élimination', 'Les conseils d’élimination concernent les déchets.'),
      V('P3xx : intervention', 'Un accident demande une intervention : P3xx dit quoi faire (par exemple rincer à l’eau).'),
    ] },
  { id: 'etq-ana-stock', schema: { type: 'etqSchema' }, domaine: DOM, titre: 'Peut-on ranger ces deux flacons ensemble ?',
    enonce: 'Un flacon de permanganate de potassium porte le pictogramme « flamme sur un cercle ». Un flacon d’éthanol porte le pictogramme « flamme ».', q: 'Que faire pour les ranger ?', options: [
      F('les ranger côte à côte, les deux ont une flamme', 'Les deux symboles sont différents : l’un est un comburant, l’autre un inflammable.'),
      V('les séparer : un comburant aggrave l’incendie d’un inflammable', 'Le comburant favorise la combustion : un incendie de l’éthanol serait bien plus violent.'),
      F('les ranger ensemble, car tous deux sont solides', 'L’éthanol est un liquide ; de plus, l’état physique ne décide pas du rangement.'),
      F('les séparer, car ils sont tous deux toxiques', 'Aucun des deux n’est signalé toxique (tête de mort).'),
    ] },
];

export const ETQ_VAL = [
  P({ id: 'etq-val-picto', schema: { type: 'etqSchema' }, domaine: DOM, niveau: 2, titre: 'Le point d’exclamation', plausible: false,
    enonce: 'Un élève affirme : « Le pictogramme point d’exclamation signale un produit mortel à très faible dose : il faut le garder sous clef. »',
    reperes: [['Pictogramme', 'point d’exclamation'], ['Affirmation', 'mortel à faible dose'], ['Pictogramme du produit mortel ou très toxique', 'tête de mort']],
    ver: 'Le point d’exclamation signale un produit irritant ou nocif, moins grave. Les produits très toxiques portent la tête de mort. L’élève confond les deux pictogrammes.',
    q2: 'Quel pictogramme signale un produit toxique (toxicité aiguë) ?',
    options: [
      V('la tête de mort', 'Elle signale les produits toxiques ou mortels.'),
      F('le point d’exclamation', 'Il signale les produits irritants ou nocifs.'),
      F('la flamme', 'La flamme signale un produit inflammable.'),
    ] }),
  P({ id: 'etq-val-stock', schema: { type: 'etqSchema' }, domaine: DOM, niveau: 2, titre: 'Même pictogramme, même armoire ?', plausible: false,
    enonce: 'Un élève range l’acide chlorhydrique concentré et la soude dans la même armoire, en disant : « Les deux flacons portent le pictogramme corrosion, ils ont le même danger : ils peuvent aller ensemble. »',
    reperes: [['Pictogramme des deux flacons', 'corrosion'], ['Nature', 'un acide et une base'], ['Règle', 'acide et base : séparés']],
    ver: 'Un même pictogramme ne suffit pas à autoriser un rangement commun. Un acide et une base réagissent violemment ensemble, avec dégagement de chaleur : il faut les séparer.',
    q2: 'Quelle est la bonne conclusion ?',
    options: [
      V('il faut les séparer : un acide et une base réagissent violemment', 'La nature acide ou basique compte en plus du pictogramme.'),
      F('on peut les ranger ensemble, ils ont le même danger', 'Le même pictogramme ne garantit pas la compatibilité.'),
      F('il faut les séparer, car ils sont tous deux inflammables', 'Aucun des deux n’est inflammable.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const PRODUITS_IMPR = ['cyclohexane', 'kmno4', 'methanol', 'ethac', 'hcl'];
const GANTS_OUI = ['soude', 'hcl', 'kmno4', 'ethac'], GANTS_NON = ['ethanol', 'acetone', 'h2'];
const mini = k => M.PRODUITS[k].nom.toLowerCase();
export const ETQ_SAPP = [
  { id: 'etq-sapp-impression', schema: () => ({ type: 'etqSchema' }), domaine: DOM, titre: 'Imprimer les étiquettes d’un lot de flacons', noms: ['Pictogrammes à imprimer', 'Mentions H et conseils P à imprimer'],
    gen: () => { const k = tire(PRODUITS_IMPR), P0 = M.PRODUITS[k]; return { k, n: tire([6, 8, 10, 12, 15]), np: P0.pictos.length, nh: P0.h.length, nc: P0.p.length, V0: tire([250, 500, 1000]) }; },
    build: epure((p, q) => {
      const tokens = { n: tok(`${p.n} flacons`, 'Nombre de flacons à étiqueter', p.n, ''), np: tok(`${p.np} pictogrammes`, 'Pictogrammes sur une étiquette', p.np, ''), nh: tok(`${p.nh} mentions de danger`, 'Mentions H sur une étiquette', p.nh, ''),
        nc: tok(`${p.nc} conseils de prudence`, 'Conseils P sur une étiquette', p.nc, ''), V0: tok(`${p.V0} mL`, 'Volume d’un flacon', p.V0, 'mL') };
      const intro = ['Un laboratoire imprime les étiquettes de ', T('n'), ' de ', mini(p.k), '. Chaque étiquette porte ', T('np'), ', ', T('nh'), ' et ', T('nc'), '. Chaque flacon contient ', T('V0'), '. '];
      const rais = { V0: 'Le volume du flacon n’intervient pas dans le nombre d’éléments à imprimer.' };
      return q === 0
        ? { tokens, derivees: ['nombre total = nombre de flacons × pictogrammes par étiquette'], texte: [...intro, 'Combien de pictogrammes faut-il imprimer en tout ?'], utiles: ['n', 'np'], raisons: { ...rais, nh: 'Les mentions H ne sont pas des pictogrammes.', nc: 'Les conseils P ne sont pas des pictogrammes.' },
          cherche: { bonne: 'Le nombre total de pictogrammes', faux: ['Le nombre de flacons', 'Le nombre de mentions H', 'Le volume total de produit'] }, manque: null, solution: { txt: 'N = n × np', val: p.n * p.np, u: '' } }
        : { tokens, derivees: ['phrases par étiquette = mentions H + conseils P', 'nombre total = nombre de flacons × phrases par étiquette'], texte: [...intro, 'Combien de phrases (mentions de danger et conseils de prudence) faut-il imprimer en tout ?'], utiles: ['n', 'nh', 'nc'], raisons: { ...rais, np: 'Les pictogrammes sont des symboles, pas des phrases.' },
          cherche: { bonne: 'Le nombre total de mentions H et de conseils P', faux: ['Le nombre de pictogrammes', 'Le nombre de flacons', 'Le volume total de produit'] }, manque: null, solution: { txt: 'N = n × (nh + nc)', val: p.n * (p.nh + p.nc), u: '' } };
    }) },
  { id: 'etq-sapp-gants', schema: () => ({ type: 'etqSchema' }), domaine: DOM, titre: 'Combien de flacons exigent des gants ?', noms: ['Flacons à manipuler avec gants', 'Flacons sans exigence de gants'],
    gen: () => { const a = tire(GANTS_OUI), b = tire(GANTS_OUI.filter(x => x !== a)), c = tire(GANTS_NON), d = tire(GANTS_NON.filter(x => x !== c)); return { a, b, c, d, na: tire([2, 3, 4]), nb: tire([1, 2, 5]), nc: tire([3, 4, 6]), nd: tire([1, 2, 3]), t0: tire([20, 30, 45]) }; },
    build: epure((p, q) => {
      const tokens = { na: tok(`${p.na} flacons de ${mini(p.a)}`, `Flacons de ${mini(p.a)}`, p.na, ''), nb: tok(`${p.nb} flacons de ${mini(p.b)}`, `Flacons de ${mini(p.b)}`, p.nb, ''), nc: tok(`${p.nc} flacons de ${mini(p.c)}`, `Flacons de ${mini(p.c)}`, p.nc, ''), nd: tok(`${p.nd} flacons de ${mini(p.d)}`, `Flacons de ${mini(p.d)}`, p.nd, ''), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min') };
      const intro = ['Pour une séance de ', T('t0'), ', le technicien prépare : ', T('na'), ', ', T('nb'), ', ', T('nc'), ' et ', T('nd'), '. Les étiquettes du ', mini(p.a), ' et du ', mini(p.b), ' portent le conseil P280 (gants, vêtements et protection des yeux) ; celles du ', mini(p.c), ' et du ', mini(p.d), ' ne le portent pas. '];
      const rais = { t0: 'La durée de la séance n’intervient pas dans le nombre de flacons.' };
      return q === 0
        ? { tokens, derivees: ['flacons avec gants = flacons dont l’étiquette porte P280'], texte: [...intro, 'Combien de flacons exigent le port de gants ?'], utiles: ['na', 'nb'], raisons: { ...rais, nc: 'Cette étiquette ne porte pas P280.', nd: 'Cette étiquette ne porte pas P280.' },
          cherche: { bonne: 'Le nombre de flacons dont l’étiquette porte P280', faux: ['Le nombre total de flacons', 'Le nombre de flacons toxiques', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = na + nb', val: p.na + p.nb, u: '' } }
        : { tokens, derivees: ['flacons sans exigence = flacons dont l’étiquette ne porte pas P280'], texte: [...intro, 'Combien de flacons n’exigent pas le port de gants ?'], utiles: ['nc', 'nd'], raisons: { ...rais, na: 'Cette étiquette porte P280.', nb: 'Cette étiquette porte P280.' },
          cherche: { bonne: 'Le nombre de flacons dont l’étiquette ne porte pas P280', faux: ['Le nombre total de flacons', 'Le nombre de flacons avec gants', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = nc + nd', val: p.nc + p.nd, u: '' } };
    }) },
];
