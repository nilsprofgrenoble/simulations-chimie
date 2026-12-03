// Exercices ANA, VAL et S'APP de la simulation 362 « Analyser les consignes de sécurité d’un protocole » (1re STL, SPCL). Préfixe : prot-.
// Capacités visées (jamais affichées) : connaître et appliquer les principales règles de sécurité au laboratoire (EPI) ; analyser et respecter les consignes de sécurité d’un protocole.
import * as M from './protocoleModele.js';
import { PRODUITS } from './etiquetteModele.js';
const DOM = 'Analyser les consignes de sécurité d’un protocole';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'protSchema' };

export const PROT_ANA = [
  { id: 'prot-ana-hotte', schema: S, domaine: DOM, titre: 'Où manipuler ce produit ?',
    enonce: 'L’étiquette d’un liquide porte la mention de danger H335 : « Peut irriter les voies respiratoires », ainsi que le conseil P260 : « Ne pas respirer les vapeurs ». Un élève doit en verser 20 mL.', q: 'Comment doit-il travailler ?', options: [
      F('sur la paillasse, près d’une fenêtre ouverte', 'Une fenêtre ouverte ne capte pas les vapeurs : seule la hotte les aspire.'),
      F('sous la hotte, avec la fenêtre complètement levée', 'Fenêtre levée, l’aspiration est moins efficace et les vapeurs peuvent sortir vers l’opérateur.'),
      V('sous la hotte, fenêtre baissée', 'H335 et P260 signalent des vapeurs à ne pas respirer : on travaille sous la hotte, fenêtre baissée.'),
      F('sur la paillasse, en retenant sa respiration', 'Retenir sa respiration n’est pas une protection : il faut capter les vapeurs avec la hotte.'),
    ] },
  { id: 'prot-ana-source', schema: S, domaine: DOM, titre: 'Un flacon près d’une plaque chauffante',
    enonce: 'L’étiquette d’un solvant porte le pictogramme flamme et le conseil P210 : « Tenir à l’écart de la chaleur, des surfaces chaudes, des étincelles, des flammes nues et de toute autre source d’inflammation. » Une plaque chauffante est allumée à 20 cm du flacon, sur la paillasse.', q: 'Que faut-il faire avant de manipuler le solvant ?', options: [
      F('rien : une plaque chauffante n’a pas de flamme', 'P210 parle aussi des surfaces chaudes : la vapeur d’un solvant inflammable peut s’enflammer sur une plaque très chaude.'),
      F('mettre des gants et attacher ses cheveux', 'Gants et cheveux attachés protègent l’opérateur ; ils n’écartent pas le risque d’inflammation des vapeurs.'),
      V('éteindre la plaque, ou éloigner le flacon de toute source de chaleur', 'P210 impose de tenir le produit à l’écart de la chaleur : on éteint la plaque ou on éloigne le flacon.'),
      F('fermer la fenêtre de la hotte', 'La fenêtre de la hotte ne protège pas du risque d’inflammation lié à la plaque chauffante.'),
    ] },
  { id: 'prot-ana-dilution', schema: S, domaine: DOM, titre: 'Diluer un acide concentré',
    enonce: 'Pour préparer 250 mL d’une solution diluée, un élève dispose d’acide chlorhydrique concentré et d’eau distillée. Il sait que le mélange dégage de la chaleur.', q: 'Comment doit-il procéder ?', options: [
      F('verser l’eau sur l’acide concentré, en une seule fois', 'L’eau versée sur l’acide concentré peut s’échauffer brutalement et provoquer des projections.'),
      V('verser lentement l’acide dans l’eau, en remuant', 'L’eau, plus abondante, absorbe la chaleur dégagée et limite les projections.'),
      F('chauffer l’acide pour accélérer le mélange', 'Le mélange dégage déjà de la chaleur : chauffer aggraverait le risque de projection.'),
      F('verser les deux liquides en même temps dans un flacon fermé', 'Un flacon fermé peut se mettre sous pression en s’échauffant : on ne mélange pas dans un récipient clos.'),
    ] },
  { id: 'prot-ana-secours', schema: S, domaine: DOM, titre: 'Que faire en cas de projection ?',
    enonce: 'Un élève reçoit une éclaboussure d’un liquide sur le poignet, à travers sa manche, pendant la manipulation. Le produit est irritant pour la peau.', q: 'Quelle est la conduite à tenir ?', options: [
      F('essuyer avec un chiffon et continuer la manipulation', 'Le produit reste en contact avec la peau : il faut retirer les vêtements souillés et rincer.'),
      F('appliquer une crème pour calmer la peau', 'On ne met aucun autre produit : on rince d’abord abondamment à l’eau.'),
      V('retirer le vêtement souillé, rincer longuement à l’eau et prévenir l’enseignant', 'C’est la conduite des conseils P3xx (par exemple P303 + P361 + P353) : enlever les vêtements souillés et rincer à l’eau.'),
      F('attendre la fin de la séance pour en parler', 'Il faut agir tout de suite et prévenir l’enseignant : plus le contact dure, plus la lésion est grave.'),
    ] },
  { id: 'prot-ana-protocole', schema: S, domaine: DOM, titre: 'Quelle étape demande des gants ?',
    enonce: 'Un protocole comporte trois étapes : (1) verser 10 mL de propanone dans un bécher ; (2) verser 5 mL d’acide éthanoïque pur dans un autre bécher ; (3) mélanger les deux. L’étiquette de la propanone porte P210 mais pas P280 ; celle de l’acide éthanoïque porte P280 et P210.', q: 'Quelles consignes propres aux produits retient-on pour ce protocole ?', options: [
      F('des gants dès l’étape 1, car la propanone est inflammable', 'La propanone n’a pas de conseil P280 : c’est P210 qui concerne l’inflammabilité.'),
      F('la hotte pour toutes les étapes, car les deux liquides sont inflammables', 'L’inflammabilité (P210) n’impose pas la hotte : elle demande d’éloigner les sources de chaleur.'),
      V('des gants pour l’acide éthanoïque (P280) et aucune source de chaleur près des deux produits (P210)', 'P280 impose les gants pour l’acide éthanoïque ; P210, présent sur les deux étiquettes, impose d’éloigner toute chaleur.'),
      F('aucune consigne particulière : la tenue de base suffit', 'P280 et P210 imposent des mesures en plus de la tenue de base.'),
    ] },
];

export const PROT_VAL = [
  P({ id: 'prot-val-lunettes', schema: S, domaine: DOM, niveau: 2, titre: 'Le produit n’a pas de pictogramme', plausible: false,
    enonce: 'Un élève doit manipuler une solution dont l’étiquette ne porte aucun pictogramme de danger. Il dit : « Pas de pictogramme, donc je n’ai pas besoin de mes lunettes. »',
    reperes: [['Étiquette', 'aucun pictogramme'], ['Règle générale', 'lunettes pendant toute manipulation'], ['Risque', 'une projection est toujours possible']],
    ver: 'Les lunettes font partie de la tenue de base : on les porte pendant toute manipulation, même d’un produit peu dangereux. L’absence de pictogramme ne dispense pas de les porter.',
    q2: 'Que doit faire cet élève ?',
    options: [
      V('porter ses lunettes, comme pour toute manipulation', 'Une projection est toujours possible : les lunettes se portent en permanence.'),
      F('les ranger, car l’étiquette ne les impose pas', 'La tenue de base ne dépend pas de l’étiquette.'),
      F('les porter seulement pendant l’agitation', 'Une goutte peut sauter à tout moment, pas seulement pendant l’agitation.'),
    ] }),
  P({ id: 'prot-val-hotte', schema: S, domaine: DOM, niveau: 2, titre: '« Attention » ou « Danger » ?', plausible: false,
    enonce: 'L’étiquette du dichlorométhane porte la mention d’avertissement « Attention » et la mention H351 : « Susceptible de provoquer le cancer ». Un élève affirme : « C’est seulement “Attention” et pas “Danger”, donc je peux le manipuler sur la paillasse. »',
    reperes: [['Mention d’avertissement', 'Attention'], ['Mention de danger', 'H351 : susceptible de provoquer le cancer'], ['Mesure liée à H351', 'travailler sous la hotte']],
    ver: 'La mention d’avertissement ne remplace pas la lecture des mentions H. H351 signale un produit susceptible de provoquer le cancer, dont les vapeurs ne doivent pas être respirées : on le manipule sous la hotte.',
    q2: 'Où manipuler le dichlorométhane ?',
    options: [
      V('sous la hotte, fenêtre baissée', 'H351 impose d’éviter toute inhalation de vapeurs.'),
      F('sur la paillasse, car « Attention » signifie peu dangereux', '« Attention » n’annule pas H351.'),
      F('sur la paillasse avec les lunettes seulement', 'Les lunettes protègent les yeux, pas les voies respiratoires.'),
    ] }),
  P({ id: 'prot-val-plaque', schema: S, domaine: DOM, niveau: 2, titre: 'Une plaque sans flamme', plausible: false,
    enonce: 'Un élève pose un flacon de propanone (pictogramme flamme, P210) contre une plaque chauffante allumée. Il dit : « Ce n’est pas un bec : il n’y a pas de flamme, donc il n’y a aucun risque d’incendie. »',
    reperes: [['Étiquette de la propanone', 'pictogramme flamme et P210'], ['P210', 'tenir à l’écart de la chaleur, des surfaces chaudes, des étincelles et des flammes nues'], ['Plaque allumée', 'surface chaude']],
    ver: 'P210 interdit aussi les surfaces chaudes : les vapeurs d’un solvant inflammable peuvent s’enflammer au contact d’une plaque chauffante très chaude, même sans flamme.',
    q2: 'Que faut-il faire ?',
    options: [
      V('éteindre la plaque ou éloigner le flacon', 'P210 impose de tenir le produit à l’écart de toute source de chaleur.'),
      F('laisser faire, une plaque n’enflamme rien', 'Une surface très chaude peut enflammer des vapeurs inflammables.'),
      F('fermer la fenêtre de la hotte', 'Cela ne protège pas du risque d’inflammation.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const mini = k => PRODUITS[k].nom.toLowerCase().replace(' (acétone)', '');
const HOTTE_OUI = ['methanol', 'dcm', 'hcl'], HOTTE_NON = ['acetone', 'cyclohexane', 'ethac', 'kmno4', 'citrique'];
const GANTS_OUI = ['methanol', 'dcm', 'hcl', 'ethac', 'kmno4', 'citrique'], GANTS_NON = ['acetone', 'cyclohexane'];
export const PROT_SAPP = [
  { id: 'prot-sapp-hotte', schema: () => S, domaine: DOM, titre: 'Quels flacons se manipulent sous la hotte ?', noms: ['Flacons à manipuler sous la hotte', 'Flacons à tenir à l’écart des sources de chaleur'],
    gen: () => { const a = tire(HOTTE_OUI), b = tire(HOTTE_OUI.filter(x => x !== a)), c = tire(['acetone', 'cyclohexane']), d = tire(['kmno4', 'citrique']); return { a, b, c, d, na: tire([2, 3, 4]), nb: tire([1, 2, 3]), nc: tire([3, 4, 5]), nd: tire([2, 3, 6]), t0: tire([40, 55, 90]) }; },
    build: epure((p, q) => {
      const tokens = { na: tok(`${p.na} flacons de ${mini(p.a)}`, `Flacons de ${mini(p.a)}`, p.na, ''), nb: tok(`${p.nb} flacons de ${mini(p.b)}`, `Flacons de ${mini(p.b)}`, p.nb, ''), nc: tok(`${p.nc} flacons de ${mini(p.c)}`, `Flacons de ${mini(p.c)}`, p.nc, ''), nd: tok(`${p.nd} flacons de ${mini(p.d)}`, `Flacons de ${mini(p.d)}`, p.nd, ''), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min') };
      const infl = [p.a, p.b, p.c, p.d].filter(M.exigSource), noms = infl.map(mini);
      const intro = ['Pour une séance de ', T('t0'), ', le technicien prépare : ', T('na'), ', ', T('nb'), ', ', T('nc'), ' et ', T('nd'), `. Les étiquettes du ${mini(p.a)} et du ${mini(p.b)} portent une mention qui impose la hotte (H331, H335, H351 ou P260) ; celles du ${mini(p.c)} et du ${mini(p.d)} n’en portent aucune. ${noms.length ? `Les étiquettes ${noms.length > 1 ? 'du ' + noms.slice(0, -1).join(', du ') + ' et du ' + noms[noms.length - 1] : 'du ' + noms[0]} portent aussi le pictogramme flamme et P210. ` : ''}`];
      const rais = { t0: 'La durée de la séance n’intervient pas dans le nombre de flacons.' };
      const cle = { na: p.a, nb: p.b, nc: p.c, nd: p.d };
      const fl = Object.keys(cle).filter(x => M.exigSource(cle[x])), hot = ['na', 'nb'];
      const somme = ids => ids.reduce((s, x) => s + p[x], 0);
      return q === 0
        ? { tokens, derivees: ['flacons sous la hotte = flacons dont l’étiquette porte H331, H335, H351 ou P260'], texte: [...intro, 'Combien de flacons doivent être manipulés sous la hotte ?'], utiles: hot, raisons: { ...rais, nc: 'Ces étiquettes ne portent aucune mention imposant la hotte.', nd: 'Ces étiquettes ne portent aucune mention imposant la hotte.' },
          cherche: { bonne: 'Le nombre de flacons dont l’étiquette impose la hotte', faux: ['Le nombre total de flacons', 'Le nombre de flacons inflammables', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = flacons imposant la hotte', val: somme(hot), u: '' } }
        : { tokens, derivees: ['flacons à écarter de la chaleur = flacons dont l’étiquette porte le pictogramme flamme et P210'], texte: [...intro, 'Combien de flacons doivent être tenus à l’écart de toute source de chaleur ?'], utiles: fl.length ? fl : ['na'], raisons: Object.fromEntries(['na', 'nb', 'nc', 'nd', 't0'].filter(x => !fl.includes(x)).map(x => [x, x === 't0' ? rais.t0 : 'Cette étiquette ne porte pas le pictogramme flamme.'])),
          cherche: { bonne: 'Le nombre de flacons portant le pictogramme flamme et P210', faux: ['Le nombre de flacons à manipuler sous la hotte', 'Le nombre total de flacons', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = flacons inflammables', val: somme(fl), u: '' } };
    }) },
  { id: 'prot-sapp-gants', schema: () => S, domaine: DOM, titre: 'Équiper une classe en gants', noms: ['Paires de gants pour la séance', 'Paires de lunettes pour la séance'],
    gen: () => { const o = [...GANTS_OUI].sort(() => Math.random() - 0.5), n = tire([2, 3]); return { oui: o.slice(0, n), non: tire(GANTS_NON), N: tire([16, 20, 24, 28]), t0: tire([60, 90, 120]), v: tire([20, 50, 100]) }; },
    build: epure((p, q) => {
      const g = p.oui.length;
      const tokens = { N: tok(`${p.N} élèves`, 'Nombre d’élèves de la classe', p.N, ''), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min'), v: tok(`${p.v} mL`, 'Volume utilisé par élève', p.v, 'mL'), g: tok(`${g} produits`, 'Produits dont l’étiquette porte P280 ou P281', g, '') };
      const liste = p.oui.map(mini);
      const intro = ['Une classe de ', T('N'), ' manipule, pendant ', T('t0'), ', ', T('g'), ` (${liste.join(', ')}) dont l’étiquette porte P280 ou P281, et du ${mini(p.non)} dont l’étiquette n’en porte pas. Chaque élève utilise `, T('v'), ' de chaque produit et enfile une paire de gants neuve pour chaque produit dont l’étiquette impose des gants. '];
      const rais = { t0: 'La durée de la séance n’intervient pas dans le nombre de paires.', v: 'Le volume de produit utilisé n’intervient pas dans le nombre de paires.' };
      return q === 0
        ? { tokens, derivees: ['paires de gants = élèves × produits imposant des gants'], texte: [...intro, 'Combien de paires de gants faut-il pour la séance ?'], utiles: ['N', 'g'], raisons: rais,
          cherche: { bonne: 'Le nombre total de paires de gants', faux: ['Le nombre de produits utilisés', 'Le nombre d’élèves', 'La durée de la séance'] }, manque: null, solution: { txt: 'N × g', val: p.N * g, u: '' } }
        : { tokens, derivees: ['paires de lunettes = nombre d’élèves (tenue de base)'], texte: [...intro, 'Combien de paires de lunettes de protection faut-il pour la séance ?'], utiles: ['N'], raisons: { ...rais, g: 'Les lunettes se portent pour toute manipulation : leur nombre ne dépend pas du nombre de produits.' },
          cherche: { bonne: 'Le nombre de paires de lunettes (une par élève)', faux: ['Le nombre de paires de gants', 'Le nombre de produits utilisés', 'Le volume total de produit'] }, manque: null, solution: { txt: 'une paire par élève : N', val: p.N, u: '' } };
    }) },
];
