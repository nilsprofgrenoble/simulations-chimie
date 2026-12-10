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
  // ex-ANA prot-ana-hotte (même erreur que VAL prot-val-hotte), prot-ana-source (même erreur que VAL prot-val-plaque)
  // et prot-ana-protocole (lecture d’un protocole, bonne réponse imposée par une liste de conseils P) supprimés.
  { id: 'prot-ana-dilution', schema: S, domaine: DOM, titre: 'Diluer un acide concentré',
    enonce: 'Pour préparer 250 mL d’une solution diluée, un élève dispose d’acide chlorhydrique concentré et d’eau distillée. Il sait que la dilution dégage de la chaleur. Il hésite sur l’ordre des opérations.', q: 'Comment doit-il procéder ?', options: [
      F('verser l’eau sur l’acide concentré, en une seule fois', 'L’eau versée sur l’acide concentré peut s’échauffer brutalement et provoquer des projections.'),
      V('verser lentement l’acide dans l’eau, en remuant', 'L’eau, plus abondante, absorbe la chaleur dégagée et limite les projections.'),
      F('chauffer l’acide pour accélérer le mélange', 'Le mélange dégage déjà de la chaleur : chauffer aggraverait le risque de projection.'),
      F('verser les deux liquides en même temps dans un flacon fermé', 'Un flacon fermé peut se mettre sous pression en s’échauffant : on ne mélange pas dans un récipient clos.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’eau réagit avec l’acide chlorhydrique et le neutralise, donc il faut en mettre peu', 'L’eau ne neutralise pas un acide : elle le dilue, et la dilution dégage de la chaleur.'),
      V('l’eau, présente en grande quantité, absorbe la chaleur dégagée et limite l’échauffement local', 'Verser l’acide dans l’eau répartit la chaleur dans un grand volume : pas de zone très chaude, donc peu de projections.'),
      F('l’ordre n’a pas d’importance : on obtient la même solution, donc le même risque, quelle que soit la façon de mélanger', 'La solution finale est la même, mais pas le risque : verser l’eau sur l’acide concentré provoque un échauffement brutal localisé.'),
    ] } },
  { id: 'prot-ana-secours', schema: S, domaine: DOM, titre: 'Que faire en cas de projection ?',
    enonce: 'Un élève reçoit une éclaboussure d’un liquide irritant sur le poignet, à travers sa manche. Il hésite : essuyer et continuer la manipulation, ou agir tout de suite. La gravité de la lésion augmente avec la durée de contact.', q: 'Quelle est la conduite à tenir ?', options: [
      F('essuyer avec un chiffon propre, puis continuer la manipulation en cours', 'Le produit reste en contact avec la peau : il faut retirer les vêtements souillés et rincer.'),
      F('appliquer d’abord une crème apaisante pour calmer la peau irritée', 'On ne met aucun autre produit : on rince d’abord abondamment à l’eau.'),
      V('retirer le vêtement souillé, rincer à l’eau et prévenir l’enseignant', 'C’est la conduite des conseils P3xx (par exemple P303 + P361 + P353) : enlever les vêtements souillés et rincer à l’eau.'),
      F('attendre la fin de la séance pour en parler à l’enseignant', 'Il faut agir tout de suite et prévenir l’enseignant : plus le contact dure, plus la lésion est grave.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le produit est seulement irritant : on peut attendre sans risque', 'Un produit irritant agit tant qu’il est en contact avec la peau : attendre augmente la lésion.'),
      F('une crème protège la peau pendant le rinçage', 'Une crème n’est pas un geste de secours : elle retient le produit sur la peau.'),
      V('la lésion augmente avec la durée de contact : il faut agir au plus vite', 'Retirer le vêtement et rincer abondamment à l’eau élimine le produit et arrête l’action sur la peau.'),
    ] } },
];

export const PROT_VAL = [
  P({ id: 'prot-val-lunettes', schema: S, domaine: DOM, niveau: 2, titre: 'Le produit n’a pas de pictogramme', plausible: true,
    enonce: 'Un élève doit manipuler 20 mL d’une solution dont l’étiquette ne porte aucun pictogramme de danger. Il dit : « Pas de pictogramme, mais je garde mes lunettes : une projection est toujours possible. »',
    reperes: [['Produits courants sans pictogramme', 'eau salée, solution de bicarbonate…'], ['Une éclaboussure dans l’œil', 'gêne, rougeur, parfois lésion']],
    estimation: { q: 'Pour verser 20 mL de cette solution, quelle protection minimale attend-on ?', aide: 'Un pictogramme absent signale un danger faible, pas un risque nul de projection.', conclusion: 'Les lunettes font partie de la tenue de base, même sans pictogramme : l’élève a raison, son affirmation est plausible.', options: [
      V('la tenue de base : blouse et lunettes', 'La tenue de base se porte pour toute manipulation, quelle que soit l’étiquette.'),
      F('aucune protection : sans pictogramme, rien n’est exigé', 'L’absence de pictogramme ne supprime pas le risque de projection : la tenue de base reste de rigueur.'),
      F('des gants et une hotte, comme pour un produit dangereux', 'Sans danger signalé, gants et hotte ne sont pas exigés par l’étiquette : on garde la tenue de base.'),
    ] },
    ver: 'Les lunettes font partie de la tenue de base : on les porte pendant toute manipulation, même d’un produit peu dangereux. L’absence de pictogramme ne dispense pas de les porter.',
    q2: 'Pourquoi porte-t-on les lunettes même sans pictogramme ?',
    options: [
      V('une éclaboussure est toujours possible, même avec un produit peu dangereux', 'Une goutte peut sauter à tout moment : les lunettes protègent les yeux en permanence.'),
      F('parce que tous les produits du laboratoire portent un pictogramme de danger', 'Certains produits n’en portent pas : c’est justement le cas ici.'),
      F('parce que les lunettes sont exigées seulement pendant l’agitation du mélange', 'Une projection peut arriver à tout moment, pas seulement pendant l’agitation.'),
    ] }),
  P({ id: 'prot-val-hotte', schema: S, domaine: DOM, niveau: 2, titre: '« Attention » ou « Danger » ?', plausible: true,
    enonce: 'L’étiquette du dichlorométhane porte la mention d’avertissement « Attention » (et non « Danger ») et la mention H351 : « Susceptible de provoquer le cancer ». Un élève affirme : « Même si c’est seulement “Attention”, je manipule mes 20 mL de dichlorométhane sous la hotte. »',
    reperes: [['Température d’ébullition du dichlorométhane', '40 °C'], ['Température du laboratoire', 'environ 20 °C']],
    estimation: { q: 'À 20 °C, loin de son ébullition à 40 °C, ce liquide libère-t-il des vapeurs en quantité notable ?', aide: 'Plus la température d’ébullition d’un liquide est basse, plus il s’évapore facilement à température ambiante.', conclusion: 'Un liquide qui bout à 40 °C s’évapore beaucoup à 20 °C : ses vapeurs, susceptibles de provoquer le cancer, ne doivent pas être respirées. L’affirmation est plausible.', options: [
      V('oui : un liquide qui bout à 40 °C est très volatil', 'Ses vapeurs envahissent vite l’air du poste de travail.'),
      F('non : un liquide ne s’évapore qu’à partir de sa température d’ébullition', 'Un liquide s’évapore à toute température ; l’ébullition n’est que le cas où la vaporisation devient très rapide.'),
      F('non : seuls les solides libèrent des poussières dans l’air', 'Les liquides volatils libèrent des vapeurs : c’est le cas ici.'),
    ] },
    ver: 'La mention d’avertissement ne remplace pas la lecture des mentions H. H351 signale un produit susceptible de provoquer le cancer, et le produit est volatil : on le manipule sous la hotte.',
    q2: 'Qu’est-ce qui décide de travailler sous la hotte ?',
    options: [
      V('la mention H351 et la volatilité du produit, pas le mot « Attention »', 'La lecture des mentions H prime sur la mention d’avertissement.'),
      F('le mot « Danger », exigé pour travailler sous la hotte', 'Aucune règle ne réserve la hotte aux produits portant « Danger » : on lit les mentions H.'),
      F('le pictogramme flamme, qui signale un risque d’incendie à proximité', 'Le dichlorométhane ne porte pas ce pictogramme : l’élève travaille sous la hotte à cause des vapeurs.'),
    ] }),
  P({ id: 'prot-val-plaque', schema: S, domaine: DOM, niveau: 2, titre: 'Une plaque sans flamme', plausible: false,
    enonce: 'Un élève pose un flacon de propanone (pictogramme flamme, P210) contre une plaque chauffante allumée. Il dit : « Ce n’est pas un bec : il n’y a pas de flamme, donc il n’y a aucun risque d’incendie. »',
    reperes: [['Température d’ébullition de la propanone', '56 °C'], ['Plaque chauffante allumée', 'de 100 °C à plus de 300 °C'], ['P210', 'écarter chaleur, surfaces chaudes, étincelles et flammes nues']],
    estimation: { q: 'Quelle température attend-on au contact de la plaque, par rapport à la température d’ébullition de la propanone ?', aide: 'Compare la température de la plaque à celle d’ébullition de la propanone : que se passe-t-il pour le liquide à cette température ?', conclusion: 'La plaque est bien au-dessus de 56 °C : la propanone s’évapore massivement et ses vapeurs inflammables se répandent près d’une surface très chaude. L’affirmation n’est pas plausible.', options: [
      V('très supérieure à 56 °C : la propanone s’évapore très vite', 'Ses vapeurs inflammables se répandent près d’une surface très chaude : P210 demande d’écarter le produit des surfaces chaudes.'),
      F('inférieure à 56 °C : le flacon reste froid au contact de la plaque', 'Une plaque allumée atteint 100 °C ou bien plus : le flacon ne reste pas froid.'),
      F('à peu près égale à 56 °C, comme la température de la pièce', 'La pièce est à environ 20 °C, et la plaque allumée est bien plus chaude que 56 °C.'),
    ] },
    ver: 'P210 interdit aussi les surfaces chaudes : les vapeurs d’un solvant inflammable peuvent s’enflammer au contact d’une plaque chauffante très chaude, même sans flamme.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il croit que seule une flamme peut enflammer des vapeurs', 'Une surface très chaude peut aussi enflammer des vapeurs inflammables : il faut éteindre la plaque ou éloigner le flacon.'),
      F('il pense que la propanone n’est pas un produit inflammable', 'Il connaît le pictogramme flamme : l’erreur ne porte pas sur l’inflammabilité du produit.'),
      F('il oublie de fermer la fenêtre de la hotte', 'La fenêtre de la hotte ne protège pas du risque d’inflammation lié à la plaque chauffante.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const mini = k => PRODUITS[k].nom.toLowerCase().replace(' (acétone)', '');
const de = s => (/^[aeiouyéèêh]/i.test(s) ? `d’${s}` : `de ${s}`);
const fl = (n, k) => `${n} flacon${n > 1 ? 's' : ''} ${de(mini(k))}`;
const HOTTE_OUI = ['methanol', 'dcm', 'hcl'];
export const PROT_SAPP = [
  // ex-S'APP prot-sapp-gants supprimé (même erreur que etq-sapp-gants : repérer P280 ; la 2e question, « une paire de lunettes par élève », ne vise aucune erreur).
  { id: 'prot-sapp-hotte', schema: () => S, domaine: DOM, titre: 'Quels flacons se manipulent sous la hotte ?', noms: ['Flacons à manipuler sous la hotte', 'Flacons à tenir à l’écart des sources de chaleur'],
    gen: () => { const a = tire(HOTTE_OUI), b = tire(HOTTE_OUI.filter(x => x !== a)), c = tire(['acetone', 'cyclohexane']), d = tire(['kmno4', 'citrique']); return { a, b, c, d, na: tire([2, 3, 4]), nb: tire([1, 2, 3]), nc: tire([3, 4, 5]), nd: tire([2, 3, 6]), t0: tire([40, 55, 90]) }; },
    build: epure((p, q) => {
      const tokens = { na: tok(fl(p.na, p.a), `Flacons ${de(mini(p.a))}`, p.na, ''), nb: tok(fl(p.nb, p.b), `Flacons ${de(mini(p.b))}`, p.nb, ''), nc: tok(fl(p.nc, p.c), `Flacons ${de(mini(p.c))}`, p.nc, ''), nd: tok(fl(p.nd, p.d), `Flacons ${de(mini(p.d))}`, p.nd, ''), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min') };
      const infl = [p.a, p.b, p.c, p.d].filter(M.exigSource), noms = infl.map(k => de(mini(k)));
      const debut = ['Séance de ', T('t0'), ' : on prépare ', T('na'), ', ', T('nb'), ', ', T('nc'), ' et ', T('nd'), '. '];
      const introH = [...debut, `Seuls les flacons ${de(mini(p.a))} et ${de(mini(p.b))} portent une mention imposant la hotte (H331, H335, H351 ou P260). `];
      const introF = [...debut, `Les flacons ${noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1] : noms[0]} portent le pictogramme flamme et le conseil P210. `];
      const rais = { t0: 'La durée de la séance n’intervient pas dans le nombre de flacons.' };
      const cle = { na: p.a, nb: p.b, nc: p.c, nd: p.d };
      const fls = Object.keys(cle).filter(x => M.exigSource(cle[x])), hot = ['na', 'nb'];
      const somme = ids => ids.reduce((s, x) => s + p[x], 0);
      return q === 0
        ? { tokens, derivees: ['flacons sous la hotte = flacons dont l’étiquette porte H331, H335, H351 ou P260'], texte: [...introH, 'Combien de flacons vont sous la hotte ?'], utiles: hot, raisons: { ...rais, nc: 'Ces étiquettes ne portent aucune mention imposant la hotte.', nd: 'Ces étiquettes ne portent aucune mention imposant la hotte.' },
          cherche: { bonne: 'Le nombre de flacons dont l’étiquette impose la hotte', faux: ['Le nombre total de flacons', 'Le nombre de flacons inflammables', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = flacons imposant la hotte', val: somme(hot), u: '' } }
        : { tokens, derivees: ['flacons à écarter de la chaleur = flacons dont l’étiquette porte le pictogramme flamme et P210'], texte: [...introF, 'Combien de flacons doivent être éloignés de toute source de chaleur ?'], utiles: fls.length ? fls : ['na'], raisons: Object.fromEntries(['na', 'nb', 'nc', 'nd', 't0'].filter(x => !fls.includes(x)).map(x => [x, x === 't0' ? rais.t0 : 'Cette étiquette ne porte pas le pictogramme flamme.'])),
          cherche: { bonne: 'Le nombre de flacons portant le pictogramme flamme et P210', faux: ['Le nombre de flacons à manipuler sous la hotte', 'Le nombre total de flacons', 'La durée de la séance'] }, manque: null, solution: { txt: 'N = flacons inflammables', val: somme(fls), u: '' } };
    }) },
];
