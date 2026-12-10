// Exercices ANA, VAL et S'APP de la simulation 360 « Lire une étiquette CLP » (1re STL, SPCL). Préfixe : etq-.
// Capacités visées (jamais affichées) : analyser et respecter les consignes de sécurité à l’aide des pictogrammes, des phrases H et P ; exploiter une étiquette CLP (propriétés et stockage).
import * as M from './etiquetteModele.js';
const DOM = 'Lire une étiquette CLP';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ETQ_ANA = [
  // ex-ANA etq-ana-picto (reconnaître la flamme sur un cercle, repris par etq-ana-stock) et etq-ana-p (famille P3xx, repris par prot-ana-secours) supprimés.
  { id: 'etq-ana-h', schema: { type: 'etqSchema' }, domaine: DOM, titre: 'Que faire face à la mention H314 ?',
    enonce: 'L’étiquette d’un produit porte la mention de danger H314 : « Provoque de graves brûlures de la peau et de graves lésions des yeux. » Un élève s’apprête à le transvaser en portant seulement sa blouse.', q: 'Quelle protection doit-il ajouter avant de le manipuler ?', options: [
      F('rien de plus : la blouse suffit pour un produit liquide', 'H314 signale de graves brûlures : la blouse ne protège ni les mains, ni les yeux.'),
      F('des gants seulement : H314 ne concerne que la peau', 'La mention H314 cite aussi les graves lésions des yeux : il faut protéger les yeux.'),
      V('des gants et des lunettes de protection', 'H314 décrit des brûlures de la peau et des lésions des yeux : on protège les deux, c’est le sens du conseil P280.'),
      F('une hotte seulement : H314 signale des vapeurs toxiques', 'H314 décrit un contact avec la peau et les yeux, pas une inhalation : la hotte seule ne protège pas des projections.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les mentions H3xx décrivent des risques d’incendie, à tenir loin des flammes', 'Les risques d’incendie sont des mentions H2xx (dangers physiques) ; H314 est une mention H3xx, danger pour la santé.'),
      F('le pictogramme corrosion signale un produit inflammable', 'La corrosion ne signale pas l’inflammabilité : un produit corrosif attaque la peau, les yeux et les métaux.'),
      V('H314 est une mention de danger pour la santé : elle cite la peau et les yeux, à protéger', 'On lit la mention pour savoir quelles parties du corps sont exposées, puis on choisit la protection qui leur correspond.'),
    ] } },
  { id: 'etq-ana-stock', schema: { type: 'etqSchema' }, domaine: DOM, titre: 'Peut-on ranger ces deux flacons ensemble ?',
    enonce: 'Un flacon de permanganate de potassium porte le pictogramme « flamme sur un cercle ». Un flacon d’éthanol porte le pictogramme « flamme ». Pour gagner de la place, un technicien déplace le flacon d’éthanol dans l’armoire du permanganate.', q: 'Que prévoit-on en cas d’incendie dans cette armoire ?', options: [
      F('rien de particulier : deux flacons marqués d’une flamme sont compatibles', 'Les deux symboles sont différents : l’un est un comburant, l’autre un inflammable.'),
      F('un incendie moins violent, car les deux produits s’annulent', 'Un comburant ne neutralise pas un inflammable : il alimente sa combustion.'),
      V('un incendie bien plus violent', 'Le comburant favorise la combustion : un incendie de l’éthanol serait nettement aggravé.'),
      F('seul l’éthanol brûle, le permanganate ne participe pas à l’incendie', 'Le permanganate fournit de l’oxygène à la combustion : il participe, en l’aggravant.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les deux pictogrammes contiennent une flamme, donc les deux produits ont le même danger', 'Les symboles sont différents : la flamme seule signale un inflammable, la flamme sur un cercle un comburant.'),
      V('un comburant favorise la combustion d’un produit inflammable', 'Le comburant apporte de quoi brûler : c’est pourquoi on sépare comburants et inflammables.'),
      F('seul l’état physique des produits compte pour le rangement', 'L’état physique ne décide pas du rangement : c’est la nature du danger qui compte.'),
    ] } },
];

export const ETQ_VAL = [
  P({ id: 'etq-val-picto', schema: { type: 'etqSchema' }, domaine: DOM, niveau: 2, titre: 'Le point d’exclamation', plausible: false,
    enonce: 'Un élève affirme : « Un produit marqué du pictogramme point d’exclamation tue la moitié des rats à 5 mg seulement : il faut le garder sous clef. »',
    reperes: [['Produit marqué d’un point d’exclamation', 'DL50 de l’ordre de 300 à 2 000 mg/kg'], ['Produit marqué d’une tête de mort', 'DL50 inférieure à 300 mg/kg'], ['Masse d’un rat de laboratoire', '≈ 250 g']],
    estimation: { q: 'Avec ces repères, quelle masse d’un produit « point d’exclamation » faut-il environ pour atteindre la DL50 chez un rat de 250 g ?', aide: 'Masse = DL50 × masse de l’animal, avec la masse en kg : 0,25 kg.', conclusion: 'Il faut des dizaines à des centaines de milligrammes, pas « quelques milligrammes » : l’affirmation n’est pas plausible.', options: [
      V('de l’ordre de 100 à 500 mg', '300 à 2 000 mg/kg × 0,25 kg donnent environ 75 à 500 mg.'),
      F('de l’ordre de 1 milligramme', 'Ce serait une DL50 de 4 mg/kg, bien inférieure aux valeurs d’un produit nocif : c’est l’ordre de grandeur d’un produit très toxique.'),
      F('de l’ordre de 100 grammes', 'Il faudrait une DL50 de 400 g/kg : on aurait un produit presque inoffensif.'),
    ] },
    ver: 'Le point d’exclamation signale un produit irritant ou nocif, moins grave : il faut des dizaines à des centaines de mg pour atteindre la DL50 d’un rat. Les produits très toxiques portent la tête de mort. L’élève confond les deux pictogrammes.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il prend le point d’exclamation pour la tête de mort', 'Le point d’exclamation signale un produit nocif ou irritant ; la tête de mort signale un produit toxique ou mortel.'),
      F('il pense que la DL50 ne se mesure pas chez le rat', 'La DL50 est bien mesurée chez l’animal de laboratoire : l’erreur n’est pas là.'),
      F('il croit que le point d’exclamation signale un produit inflammable', 'Un inflammable porte la flamme : l’élève ne parle pas d’inflammabilité.'),
    ] }),
  P({ id: 'etq-val-stock', schema: { type: 'etqSchema' }, domaine: DOM, niveau: 2, titre: 'Même pictogramme, même armoire ?', plausible: false,
    enonce: 'Un élève range un flacon de 100 mL d’acide chlorhydrique à 12 mol/L et un flacon de 100 mL de soude à 10 mol/L dans la même armoire, en disant : « Les deux flacons portent le pictogramme corrosion, ils ont le même danger : ils peuvent aller ensemble. »',
    reperes: [['Énergie libérée en neutralisant 1 mol de H⁺ par HO⁻', 'environ 57 kJ'], ['Énergie pour chauffer 1 g d’eau de 1 K', '4,18 J']],
    estimation: { q: 'Si les deux flacons se cassent et se mélangent, de combien la température du mélange s’élève-t-elle environ ?', aide: 'n(HO⁻) = C × V = 10 × 0,100 = 1,0 mol réagit avec 1,0 mol de H⁺. Les 200 mL de mélange se comportent comme environ 200 g d’eau.', conclusion: 'Le mélange s’échauffe d’environ 70 K : un acide et une base concentrés ne doivent pas être rangés ensemble. L’affirmation de l’élève n’est pas plausible.', options: [
      V('de l’ordre de 70 °C : l’eau approche de l’ébullition', 'frac(57 000 J|200 g × 4,18 J·g⁻¹·K⁻¹) ≈ 68 K : le mélange bout presque et peut projeter du liquide.'),
      F('de l’ordre de 0,7 °C : l’élévation de température est négligeable', 'Ce serait 100 fois moins : 57 kJ pour 200 g d’eau donnent environ 68 K, pas 0,7 K.'),
      F('de l’ordre de 700 °C', 'Ce serait 10 fois plus : l’énergie de 57 kJ chauffe 200 g d’eau d’environ 68 K, pas de 700 K.'),
    ] },
    ver: 'Un même pictogramme ne suffit pas à autoriser un rangement commun. Un acide et une base concentrés réagissent violemment ensemble, avec dégagement de chaleur (environ 70 K pour ces volumes) : il faut les séparer.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il ne regarde que le pictogramme', 'La nature acide ou basique compte en plus du pictogramme : un acide et une base réagissent violemment.'),
      F('il croit que les deux produits sont inflammables et à ranger à part', 'Aucun des deux n’est inflammable, et l’élève ne dit rien de tel.'),
      F('il pense que le pictogramme corrosion signale un produit toxique par ingestion', 'La corrosion signale des brûlures et des attaques de métaux, pas une toxicité aiguë ; l’élève ne parle pas de toxicité.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const GANTS_OUI = ['soude', 'hcl', 'kmno4', 'ethac'], GANTS_NON = ['ethanol', 'acetone'];
const mini = k => M.PRODUITS[k].nom.toLowerCase().replace(' (acétone)', '');
const de = s => (/^[aeiouyéèêh]/i.test(s) ? `d’${s}` : `de ${s}`);
const fl = (n, k) => `${n} flacon${n > 1 ? 's' : ''} ${de(mini(k))}`;
export const ETQ_SAPP = [
  // ex-S'APP etq-sapp-impression supprimé (compter des éléments à imprimer : pas d’erreur de lecture d’étiquette visée).
  { id: 'etq-sapp-gants', schema: () => ({ type: 'etqSchema' }), domaine: DOM, titre: 'Combien de flacons exigent des gants ?', noms: ['Flacons à manipuler avec gants', 'Flacons sans exigence de gants'],
    gen: () => { const a = tire(GANTS_OUI), b = tire(GANTS_OUI.filter(x => x !== a)), c = tire(GANTS_NON), d = tire(GANTS_NON.filter(x => x !== c)); return { a, b, c, d, na: tire([2, 3, 4]), nb: tire([1, 2, 5]), nc: tire([3, 4, 6]), nd: tire([1, 2, 3]), t0: tire([20, 30, 45]) }; },
    build: epure((p, q) => {
      const tokens = { na: tok(fl(p.na, p.a), `Flacons ${de(mini(p.a))}`, p.na, ''), nb: tok(fl(p.nb, p.b), `Flacons ${de(mini(p.b))}`, p.nb, ''), nc: tok(fl(p.nc, p.c), `Flacons ${de(mini(p.c))}`, p.nc, ''), nd: tok(fl(p.nd, p.d), `Flacons ${de(mini(p.d))}`, p.nd, ''), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min') };
      const intro = ['Séance de ', T('t0'), ' : le technicien prépare ', T('na'), ', ', T('nb'), ', ', T('nc'), ' et ', T('nd'), '. Seuls les flacons ', de(mini(p.a)), ' et ', de(mini(p.b)), ' portent P280 (gants et lunettes). '];
      const rais = { t0: 'La durée de la séance n’intervient pas dans le nombre de flacons.' };
      return q === 0
        ? { tokens, derivees: ['flacons avec gants = flacons dont l’étiquette porte P280'], texte: [...intro, 'Combien de flacons exigent le port de gants ?'], utiles: ['na', 'nb'], raisons: { ...rais, nc: 'Cette étiquette ne porte pas P280.', nd: 'Cette étiquette ne porte pas P280.' },
          cherche: { bonne: 'Le nombre de flacons dont l’étiquette porte P280', faux: ['Le nombre total de flacons', 'Le nombre de flacons toxiques', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = na + nb', val: p.na + p.nb, u: '' } }
        : { tokens, derivees: ['flacons sans exigence = flacons dont l’étiquette ne porte pas P280'], texte: [...intro, 'Combien de flacons n’exigent pas le port de gants ?'], utiles: ['nc', 'nd'], raisons: { ...rais, na: 'Cette étiquette porte P280.', nb: 'Cette étiquette porte P280.' },
          cherche: { bonne: 'Le nombre de flacons dont l’étiquette ne porte pas P280', faux: ['Le nombre total de flacons', 'Le nombre de flacons avec gants', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = nc + nd', val: p.nc + p.nd, u: '' } };
    }) },
];
