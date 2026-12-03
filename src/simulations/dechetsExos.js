// Exercices ANA, VAL et S'APP de la simulation 363 « Que faire d’un déchet ? » (1re STL, SPCL). Préfixe : dch-.
// Capacité visée (jamais affichée) : identifier et justifier le mode d’élimination d’une espèce chimique d’après les données de sécurité.
import * as M from './dechetsModele.js';
const DOM = 'Que faire d’un déchet ?';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'dechSchema' };

export const DCH_ANA = [
  { id: 'dch-ana-evier', schema: S, domaine: DOM, titre: 'Le bon réflexe avant l’évier',
    enonce: 'Un élève a fini de rincer sa verrerie avec de l’heptane. Il lit l’étiquette du flacon : pictogrammes flamme, santé et environnement, et le conseil P273 : « Éviter le rejet dans l’environnement ».', q: 'Que fait-il du reste d’heptane ?', options: [
      F('il le verse à l’évier avec beaucoup d’eau', 'Le pictogramme environnement et P273 interdisent le rejet dans l’environnement, même dilué.'),
      V('il le verse dans le conteneur de solvants prévu à cet effet', 'Un produit marqué environnement ne va pas à l’évier : il rejoint un conteneur de collecte, selon sa nature (ici un solvant sans halogène).'),
      F('il le laisse s’évaporer sous la hotte', 'Laisser s’évaporer ne supprime pas le polluant, il passe dans l’air.'),
      F('il le met dans la poubelle ordinaire', 'Un liquide dangereux ne se met jamais à la poubelle ordinaire.'),
    ] },
  { id: 'dch-ana-halo', schema: S, domaine: DOM, titre: 'Halogéné ou non ?',
    enonce: 'Un technicien a deux restes de solvant à éliminer : le chloroforme (CHCl₃) et le toluène (C₇H₈). Il dispose d’un conteneur « solvants halogénés » et d’un conteneur « solvants non halogénés ».', q: 'Comment répartit-il les deux restes ?', options: [
      F('les deux dans le conteneur des non halogénés, car ce sont deux solvants organiques', 'Le chloroforme contient du chlore : c’est un solvant halogéné.'),
      F('le toluène dans les halogénés, le chloroforme dans les non halogénés', 'C’est l’inverse : le chloroforme contient du chlore, le toluène non.'),
      V('le chloroforme dans les halogénés, le toluène dans les non halogénés', 'CHCl₃ contient du chlore (halogéné) ; C₇H₈ ne contient que du carbone et de l’hydrogène.'),
      F('les deux à l’évier, après les avoir dilués', 'Aucun des deux n’est admis à l’évier : ce sont des solvants dangereux.'),
    ] },
  { id: 'dch-ana-acidebase', schema: S, domaine: DOM, titre: 'Un acide et une base',
    enonce: 'Un élève termine un dosage. Il a une burette contenant une solution d’hydroxyde de sodium à éliminer, et le conteneur « acides » est à côté de lui, presque vide.', q: 'Où verse-t-il la solution d’hydroxyde de sodium ?', options: [
      F('dans le conteneur des acides : le mélange se neutralise', 'Mélanger acide et base dans un conteneur dégage de la chaleur et peut projeter du liquide.'),
      F('à l’évier, car l’hydroxyde de sodium est soluble dans l’eau', 'Sa solution est corrosive (pictogramme corrosion) : elle ne va pas à l’évier.'),
      F('dans le conteneur des solvants non halogénés', 'Une solution aqueuse basique n’est pas un solvant organique.'),
      V('dans le conteneur des bases', 'L’hydroxyde de sodium est une base : il se verse dans le conteneur des bases.'),
    ] },
  { id: 'dch-ana-rubrique', schema: S, domaine: DOM, titre: 'Où lire la consigne d’élimination ?',
    enonce: 'Un technicien doit éliminer un produit qu’il ne connaît pas. Il possède la FDS du fournisseur, découpée en 16 rubriques, et l’étiquette du flacon. L’étiquette porte le conseil P501 : « Éliminer le contenu et le récipient dans une installation agréée de traitement des déchets ».', q: 'Où trouve-t-il le détail du mode d’élimination ?', options: [
      V('dans la rubrique 13 de la FDS, consacrée à l’élimination', 'La rubrique 13 donne les considérations relatives à l’élimination ; P501 y renvoie.'),
      F('dans la rubrique 4 de la FDS, consacrée aux premiers secours', 'La rubrique 4 indique les gestes de premiers secours, pas l’élimination.'),
      F('dans la rubrique 8 de la FDS, consacrée à la protection individuelle', 'La rubrique 8 décrit le contrôle de l’exposition et la protection individuelle.'),
      F('dans la rubrique 2 de la FDS, consacrée à l’identification des dangers', 'La rubrique 2 reprend les pictogrammes et les mentions H et P, pas l’élimination.'),
    ] },
  { id: 'dch-ana-oxydant', schema: S, domaine: DOM, titre: 'Un oxydant avec un solvant ?',
    enonce: 'Un élève a une solution de permanganate de potassium à éliminer. Il constate que le conteneur « solvants non halogénés » est celui qui est ouvert sur la paillasse.', q: 'Que doit-il faire ?', options: [
      F('verser la solution dans ce conteneur, car il est à portée de main', 'Un oxydant versé sur des solvants organiques peut réagir vivement : on ne les mélange pas.'),
      V('la verser dans le conteneur des sels métalliques, même s’il est plus loin', 'Le permanganate est un sel de métal qui pollue l’eau (pictogramme environnement, P273) : il a sa propre filière.'),
      F('la verser à l’évier, car le permanganate est soluble dans l’eau', 'Le pictogramme environnement et P273 interdisent le rejet.'),
      F('la verser dans le conteneur des acides pour la rendre incolore', 'Elle ne doit pas être mélangée à des acides, et la couleur n’est pas un critère de tri.'),
    ] },
];

export const DCH_VAL = [
  P({ id: 'dch-val-dilue', schema: S, domaine: DOM, niveau: 2, titre: 'Diluer pour jeter ?', plausible: false,
    enonce: 'Un élève a un fond de solution de nitrate d’argent dont l’étiquette porte le pictogramme environnement et P273. Il dit : « Je le dilue avec un litre d’eau, ça ne se verra plus, donc je peux le jeter à l’évier. »',
    reperes: [['Étiquette', 'pictogramme environnement et P273'], ['P273', 'éviter le rejet dans l’environnement'], ['Dilution', 'ne détruit pas l’espèce polluante']],
    ver: 'Diluer ne supprime pas les ions argent : la quantité de polluant rejetée reste la même. P273 interdit le rejet dans l’environnement : la solution va dans le conteneur des sels métalliques.',
    q2: 'Que faut-il faire ?',
    options: [
      V('verser la solution dans le conteneur des sels métalliques', 'C’est la filière des sels de métaux polluants.'),
      F('la diluer davantage, puis la jeter à l’évier', 'La quantité d’argent rejetée reste la même, quelle que soit la dilution.'),
      F('la verser dans le conteneur des acides', 'Un sel d’argent n’est pas un acide : il suit sa propre filière.'),
    ] }),
  P({ id: 'dch-val-solvant', schema: S, domaine: DOM, niveau: 2, titre: 'Un solvant, donc non halogéné ?', plausible: false,
    enonce: 'Un élève doit éliminer du dichlorométhane (CH₂Cl₂). Il dit : « C’est un solvant, comme la propanone : je le verse dans le même conteneur de solvants non halogénés. »',
    reperes: [['Formule', 'CH₂Cl₂ : deux atomes de chlore'], ['Solvant halogéné', 'molécule contenant Cl, Br, F ou I'], ['Mélange de filières', 'traitement plus lourd pour tout le conteneur']],
    ver: 'Le dichlorométhane contient du chlore : c’est un solvant halogéné, qui a son propre conteneur. Le verser avec les non halogénés oblige à traiter tout le contenu comme un halogéné.',
    q2: 'Dans quel conteneur le verse-t-il ?',
    options: [
      V('le conteneur des solvants halogénés', 'Sa formule contient du chlore.'),
      F('le conteneur des solvants non halogénés', 'Il contient du chlore : ce n’est pas un non halogéné.'),
      F('l’évier, car il ne porte pas de pictogramme flamme', 'Il porte un pictogramme de danger : pas d’évier.'),
    ] }),
  P({ id: 'dch-val-sel', schema: S, domaine: DOM, niveau: 2, titre: 'Une solution sans pictogramme', plausible: true,
    enonce: 'Un élève a une solution d’hydrogénocarbonate de sodium, utilisée pour neutraliser un fond d’acide. Son étiquette ne porte aucun pictogramme, aucune mention H ni P. Il dit : « Elle est très diluée et sans danger signalé : je peux la rejeter à l’évier. »',
    reperes: [['Étiquette', 'aucun pictogramme, aucune mention H ni P'], ['Concentration', 'solution très diluée'], ['Règle', 'le règlement du laboratoire décide en dernier']],
    ver: 'Sans pictogramme ni mention de danger, une solution très diluée peut être rejetée à l’évier, si le règlement du laboratoire l’autorise.',
    q2: 'Que peut-il faire ?',
    options: [
      V('la rejeter à l’évier, si le règlement du laboratoire l’autorise', 'Aucun danger n’est signalé sur l’étiquette.'),
      F('la verser obligatoirement dans le conteneur des bases', 'Aucune consigne ne l’impose pour une solution sans danger signalé.'),
      F('la verser dans le conteneur des acides', 'Elle ne contient pas d’acide.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const mini = k => M.DP[k].nom.toLowerCase().replace(' (acétone)', '');
export const DCH_SAPP = [
  { id: 'dch-sapp-conteneurs', schema: () => S, domaine: DOM, titre: 'Répartir les flacons dans les conteneurs', noms: ['Flacons de solvants à éliminer', 'Flacons de solutions acides ou basiques à éliminer'],
    gen: () => ({ a: tire(['acetone', 'cyclohexane', 'methanol']), b: 'dcm', c: tire(['hcl', 'citrique']), d: 'soude', na: tire([2, 3, 4]), nb: tire([1, 2, 3]), nc: tire([2, 3, 5]), nd: tire([1, 2, 4]), t0: tire([40, 55, 90]) }),
    build: epure((p, q) => {
      const tokens = { na: tok(`${p.na} flacons de ${mini(p.a)}`, `Flacons de ${mini(p.a)}`, p.na, ''), nb: tok(`${p.nb} flacons de ${mini(p.b)}`, `Flacons de ${mini(p.b)}`, p.nb, ''), nc: tok(`${p.nc} flacons de ${mini(p.c)}`, `Flacons de ${mini(p.c)}`, p.nc, ''), nd: tok(`${p.nd} flacons de ${mini(p.d)}`, `Flacons de ${mini(p.d)}`, p.nd, ''), t0: tok(`${p.t0} min`, 'Durée du rangement', p.t0, 'min') };
      const intro = ['À la fin d’une séance de ', T('t0'), ', un technicien doit éliminer : ', T('na'), ', ', T('nb'), ', ', T('nc'), ' et ', T('nd'), '. Il dispose des conteneurs « solvants non halogénés », « solvants halogénés », « acides » et « bases ». '];
      const rais = { t0: 'La durée du rangement n’intervient pas dans le nombre de flacons.' };
      return q === 0
        ? { tokens, derivees: ['flacons de solvants = flacons de solvants non halogénés + flacons de solvants halogénés'], texte: [...intro, 'Combien de flacons contiennent un solvant, halogéné ou non ?'], utiles: ['na', 'nb'], raisons: { ...rais, nc: 'Ce produit est une solution aqueuse, pas un solvant organique.', nd: 'Ce produit est une solution aqueuse, pas un solvant organique.' },
          cherche: { bonne: 'Le nombre de flacons de solvants', faux: ['Le nombre total de flacons', 'Le nombre de flacons à verser dans le conteneur des acides', 'La durée du rangement'] }, manque: null, solution: { txt: 'N = flacons de solvants', val: p.na + p.nb, u: '' } }
        : { tokens, derivees: ['flacons de solutions acides ou basiques = acides + bases'], texte: [...intro, 'Combien de flacons contiennent une solution acide ou basique ?'], utiles: ['nc', 'nd'], raisons: { ...rais, na: 'Ce produit est un solvant organique.', nb: 'Ce produit est un solvant organique.' },
          cherche: { bonne: 'Le nombre de flacons de solutions acides ou basiques', faux: ['Le nombre total de flacons', 'Le nombre de flacons de solvants', 'La durée du rangement'] }, manque: null, solution: { txt: 'N = acides + bases', val: p.nc + p.nd, u: '' } };
    }) },
  { id: 'dch-sapp-evier', schema: () => S, domaine: DOM, titre: 'Quel volume à l’évier, quel volume au conteneur ?', noms: ['Volume de solution admis à l’évier', 'Volume de solution à collecter dans un conteneur'],
    gen: () => ({ N: tire([12, 16, 20, 24]), v: tire([20, 40, 50]), w: tire([10, 15, 25]), k: tire(['cyclohexane', 'kmno4', 'agno3']), t0: tire([60, 90, 120]) }),
    build: epure((p, q) => {
      const tokens = { N: tok(`${p.N} élèves`, 'Nombre d’élèves', p.N, ''), v: tok(`${p.v} mL`, 'Volume de solution de chlorure de sodium par élève', p.v, 'mL'), w: tok(`${p.w} mL`, `Volume de ${mini(p.k)} usagé par élève`, p.w, 'mL'), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min') };
      const intro = ['Pendant une séance de ', T('t0'), ', ', T('N'), ' préparent chacun ', T('v'), ' de solution de chlorure de sodium à 9 g/L (étiquette sans pictogramme) et utilisent ', T('w'), ` de ${mini(p.k)}, dont l’étiquette porte un pictogramme de danger et P273. Tout reste de produit est éliminé comme l’étiquette l’impose. `];
      const rais = { t0: 'La durée de la séance n’intervient pas dans les volumes.' };
      return q === 0
        ? { tokens, derivees: ['volume admis à l’évier = élèves × volume de solution sans pictogramme'], texte: [...intro, 'Quel volume de solution total peut être rejeté à l’évier ?'], utiles: ['N', 'v'], raisons: { ...rais, w: 'Ce produit porte un pictogramme de danger : il ne va pas à l’évier.' },
          cherche: { bonne: 'Le volume total de solution sans pictogramme', faux: ['Le volume total de produit à collecter', 'Le volume d’un seul élève', 'La durée de la séance'] }, manque: null, solution: { txt: 'N × v', val: p.N * p.v, u: 'mL' } }
        : { tokens, derivees: ['volume à collecter = élèves × volume de produit dangereux'], texte: [...intro, 'Quel volume de produit usagé doit être collecté dans un conteneur ?'], utiles: ['N', 'w'], raisons: { ...rais, v: 'Cette solution sans pictogramme peut aller à l’évier.' },
          cherche: { bonne: 'Le volume total de produit à collecter', faux: ['Le volume total admis à l’évier', 'Le volume d’un seul élève', 'La durée de la séance'] }, manque: null, solution: { txt: 'N × w', val: p.N * p.w, u: 'mL' } };
    }) },
];
