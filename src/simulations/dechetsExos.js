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
    enonce: 'Un élève a fini de rincer sa verrerie avec de l’heptane. Il hésite à diluer le reste avec beaucoup d’eau avant de le verser à l’évier. L’étiquette du flacon porte les pictogrammes flamme, santé et environnement, et le conseil P273 : « Éviter le rejet dans l’environnement ».', q: 'Que doit-il faire de ce reste d’heptane ?', options: [
      F('le diluer dans beaucoup d’eau, puis le verser à l’évier sans autre précaution', 'Le pictogramme environnement et P273 interdisent le rejet, même dilué : diluer ne détruit pas le polluant.'),
      V('le verser dans le conteneur de solvants non halogénés', 'Un produit marqué environnement ne va pas à l’évier : il rejoint le conteneur de collecte de sa famille (ici un solvant sans halogène).'),
      F('le laisser s’évaporer sous la hotte jusqu’à ce qu’il n’en reste plus', 'Laisser s’évaporer ne supprime pas le polluant, il passe dans l’air.'),
      F('le mettre dans la poubelle ordinaire', 'Un liquide dangereux ne se met jamais à la poubelle ordinaire.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('dilué dans beaucoup d’eau, un produit n’est plus du tout dangereux pour l’environnement', 'La quantité de polluant rejetée reste la même, quelle que soit la dilution.'),
      V('le pictogramme environnement et P273 interdisent tout rejet dans l’environnement', 'P273 demande d’éviter le rejet : le produit doit être collecté, pas envoyé à l’évier.'),
      F('l’heptane est volatil : il s’évapore sans polluer l’eau', 'Même s’il est volatil, une partie reste dans l’eau et le reste passe dans l’air : P273 interdit le rejet.'),
    ] } },
  { id: 'dch-ana-acidebase', schema: S, domaine: DOM, titre: 'Un acide et une base',
    enonce: 'Un élève termine un dosage. Sa burette contient une solution d’hydroxyde de sodium à éliminer. Le conteneur « acides » est à côté de lui, presque vide, et il pense verser la solution dedans pour la neutraliser.', q: 'Que prévoit-on s’il ajoute la solution d’hydroxyde de sodium au conteneur des acides ?', options: [
      V('une réaction acide-base dégage de la chaleur, avec un risque de projection', 'Une base et un acide réagissent vivement : le mélange s’échauffe dans un conteneur fermé ou presque.'),
      F('le mélange se neutralise sans danger : c’est la meilleure façon de l’éliminer', 'Neutraliser dans un conteneur dégage de la chaleur et peut projeter du liquide : les acides et les bases ont des conteneurs séparés.'),
      F('rien ne se passe : deux solutions aqueuses ne réagissent pas entre elles', 'Les solutions aqueuses d’un acide et d’une base réagissent : une réaction acide-base a lieu.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’hydroxyde de sodium est soluble dans l’eau, donc il ne réagit pas avec les acides d’un autre conteneur', 'La solubilité n’empêche pas la réaction : HO⁻ réagit avec les ions H⁺ de l’acide.'),
      V('les ions hydroxyde d’une base réagissent avec les acides : la réaction acide-base est exothermique', 'C’est pourquoi on ne mélange pas acide et base dans un conteneur de déchets : chaque famille a le sien.'),
      F('les deux conteneurs contiennent des solutions aqueuses, donc ils sont compatibles', 'Être aqueux ne rend pas compatible : un acide et une base réagissent vivement.'),
    ] } },
  { id: 'dch-ana-oxydant', schema: S, domaine: DOM, titre: 'Un oxydant avec un solvant ?',
    enonce: 'Un élève a une solution de permanganate de potassium à éliminer. Le conteneur « solvants non halogénés » est celui qui est ouvert sur la paillasse : il pense y verser la solution parce qu’il est à portée de main.', q: 'Que risque-t-il de se passer s’il ajoute le permanganate à ce conteneur ?', options: [
      V('une réaction vive entre l’oxydant et les solvants organiques, avec échauffement', 'Un oxydant versé sur des solvants organiques peut réagir vivement : on ne les mélange pas, le permanganate a sa propre filière.'),
      F('rien : le permanganate est dissous dans l’eau et les solvants sont organiques, donc ils ne réagissent pas', 'Deux liquides non miscibles peuvent quand même réagir à leur surface de contact : un oxydant fort attaque les solvants organiques.'),
      F('il est éliminé avec les solvants comme n’importe quel autre déchet', 'Chaque famille de déchets a son conteneur : un oxydant ne se mélange pas à des solvants.'),
      F('la solution se décolore et devient sans danger', 'La couleur n’est pas un critère de danger : un oxydant reste un oxydant, et le mélange peut être dangereux.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('des déchets liquides de même volume sont toujours compatibles', 'La compatibilité dépend de la nature chimique des produits, pas de leur volume.'),
      F('le permanganate est un sel : il est donc inerte vis-à-vis des solvants', 'Le permanganate est un sel, mais c’est un oxydant puissant : il peut réagir avec des composés organiques.'),
      V('un oxydant ne se mélange pas à des produits organiques inflammables', 'Le comburant favorise la combustion : le mélange avec des solvants inflammables est dangereux.'),
    ] } },
  // ex-ANA dch-ana-halo (même erreur que VAL dch-val-solvant) et dch-ana-rubrique (numéro de rubrique de la FDS, même erreur que VAL fds-val-evier) supprimés.
];

export const DCH_VAL = [
  P({ id: 'dch-val-dilue', schema: S, domaine: DOM, niveau: 2, titre: 'Diluer pour jeter ?', plausible: false,
    enonce: 'Un élève a un fond de 50 mL de solution de nitrate d’argent à 0,10 mol/L, dont l’étiquette porte le pictogramme environnement et P273. Il dit : « Je le dilue avec 1 L d’eau, ça ne se verra plus, donc je peux le jeter à l’évier. »',
    reperes: [['Masse molaire de l’argent', '107,9 g/mol'], ['Une pièce de 1 euro, ordre de grandeur', '≈ 7 g']],
    estimation: { q: 'Quelle quantité d’ions argent sera rejetée à l’évier après la dilution, par rapport à celle présente avant ?', aide: 'n = C × V, avec le volume de solution avant dilution : l’eau ajoutée apporte-t-elle ou retire-t-elle des ions argent ?', conclusion: 'La dilution ne change pas la quantité d’ions argent rejetée (5,0 mmol, soit environ 0,54 g). L’affirmation de l’élève n’est pas plausible.', options: [
      V('la même : 5,0 mmol (0,050 L × 0,10 mol/L), soit environ 0,5 g d’argent', 'L’eau ajoutée dilue mais ne détruit aucun ion : toute la quantité de départ part à l’évier.'),
      F('environ 20 fois moins, car le volume est 20 fois plus grand après dilution', 'Le volume est plus grand, mais la quantité totale d’ions argent n’a pas changé : seule la concentration baisse.'),
      F('presque rien : à cette dilution, l’argent ne pollue plus', 'La quantité rejetée reste la même (environ 0,5 g d’argent) : P273 interdit le rejet, quelle que soit la concentration.'),
    ] },
    ver: 'Diluer ne supprime pas les ions argent : la quantité de polluant rejetée reste la même (5,0 mmol). P273 interdit le rejet dans l’environnement : la solution va dans le conteneur des sels métalliques.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il croit que la dilution fait disparaître le polluant', 'La dilution baisse la concentration, pas la quantité rejetée : le conteneur de sels métalliques reste la bonne filière.'),
      F('il oublie que l’argent est un métal précieux, qu’il faut récupérer', 'Le problème n’est pas la valeur de l’argent, mais sa nocivité pour le milieu aquatique (P273).'),
      F('il pense que le nitrate d’argent est un acide', 'Un sel d’argent n’est pas un acide, et l’élève ne dit rien de tel : l’erreur porte sur la dilution.'),
    ] }),
  P({ id: 'dch-val-solvant', schema: S, domaine: DOM, niveau: 2, titre: 'Un solvant, donc non halogéné ?', plausible: false,
    enonce: 'Un élève doit éliminer 100 mL de dichlorométhane (CH₂Cl₂). Il dit : « C’est un solvant, comme la propanone : je le verse dans le même conteneur de solvants non halogénés. »',
    reperes: [['Les halogènes', 'F, Cl, Br, I'], ['Composition de la propanone', 'C₃H₆O']],
    estimation: { q: 'Combien d’atomes d’halogène (F, Cl, Br, I) la molécule de dichlorométhane CH₂Cl₂ contient-elle ?', aide: 'Regarde la formule CH₂Cl₂ : quels symboles d’éléments y figurent ? Compare avec la propanone C₃H₆O.', conclusion: 'Le dichlorométhane contient 2 atomes de chlore : c’est un solvant halogéné, la propanone n’en contient aucun. L’affirmation de l’élève n’est pas plausible.', options: [
      V('deux, les deux atomes Cl', 'CH₂Cl₂ contient 2 atomes de chlore : c’est un solvant halogéné.'),
      F('aucun : c’est un solvant organique, comme la propanone', 'La propanone C₃H₆O ne contient que C, H et O ; le dichlorométhane contient en plus deux atomes de chlore.'),
      F('un seul', 'La formule CH₂Cl₂ indique deux atomes de chlore, pas un.'),
    ] },
    ver: 'Le dichlorométhane contient du chlore : c’est un solvant halogéné, qui a son propre conteneur. Le verser avec les non halogénés oblige à traiter tout le contenu comme un halogéné.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il ne regarde pas s’il y a un halogène', 'La présence de chlore décide du conteneur : halogéné pour CH₂Cl₂, non halogéné pour la propanone.'),
      F('il croit que le dichlorométhane est un acide, donc à verser avec les acides', 'Le dichlorométhane n’est pas un acide, et l’élève ne dit rien de tel.'),
      F('il pense que la propanone est un solvant halogéné, comme le dichlorométhane', 'La propanone n’est pas halogénée : l’erreur porte sur le dichlorométhane, pas sur elle.'),
    ] }),
  P({ id: 'dch-val-sel', schema: S, domaine: DOM, niveau: 2, titre: 'Une solution sans pictogramme', plausible: true,
    enonce: 'Un élève a 200 mL de solution d’hydrogénocarbonate de sodium à 0,10 mol/L, utilisée pour neutraliser un fond d’acide. Son étiquette ne porte aucun pictogramme, aucune mention H ni P. Il dit : « Elle est diluée et sans danger signalé : je peux la rejeter à l’évier. »',
    reperes: [['Masse molaire de NaHCO₃', '84 g/mol'], ['Une cuillère à café de bicarbonate de cuisine', '≈ 5 g']],
    estimation: { q: 'Quelle masse d’hydrogénocarbonate de sodium cette solution contient-elle environ ?', aide: 'n = C × V avec V en litres, puis m = n × M. Compare à un repère du quotidien.', conclusion: 'Environ 1,7 g d’un produit du quotidien (le bicarbonate de cuisine), sans danger signalé : le rejet à l’évier est plausible si le règlement du laboratoire l’autorise.', options: [
      V('environ 2 g, moins qu’une cuillère à café de bicarbonate', '0,20 L × 0,10 mol/L = 0,020 mol ; 0,020 × 84 ≈ 1,7 g.'),
      F('environ 200 g, plusieurs paquets de bicarbonate', 'Ce serait 100 fois trop : il faut convertir 200 mL en 0,20 L et calculer n = C × V avant de multiplier par M.'),
      F('moins d’un milligramme', 'Ce serait 1 000 fois trop peu : 0,020 mol à 84 g/mol représentent quelques grammes, pas des milligrammes.'),
    ] },
    ver: 'Sans pictogramme ni mention de danger, une petite quantité d’une solution diluée de ce produit courant peut être rejetée à l’évier, si le règlement du laboratoire l’autorise.',
    q2: 'Qu’est-ce qui permet ici de conclure ?',
    options: [
      V('l’étiquette ne signale aucun danger, et le règlement du laboratoire l’autorise', 'Aucune mention H ni P ne l’interdit : la décision s’appuie sur l’étiquette et sur le règlement.'),
      F('le fait que la solution soit diluée suffit pour tout produit', 'La dilution ne rend pas un produit dangereux sans danger : c’est l’absence de danger signalé qui compte.'),
      F('le fait que ce soit un sel : tous les sels peuvent aller à l’évier sans précaution', 'Certains sels (sels d’argent, de métaux lourds) sont polluants : tous les sels ne vont pas à l’évier.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const mini = k => M.DP[k].nom.toLowerCase().replace(' (acétone)', '');
export const DCH_SAPP = [
  // ex-S'APP dch-sapp-conteneurs supprimé (même erreur que dch-sapp-evier : trier des flacons d’après leur étiquette).
  { id: 'dch-sapp-evier', schema: () => S, domaine: DOM, titre: 'Quel volume à l’évier, quel volume au conteneur ?', noms: ['Volume de solution admis à l’évier', 'Volume de solution à collecter dans un conteneur'],
    gen: () => ({ N: tire([12, 16, 20, 24]), v: tire([20, 40, 50]), w: tire([10, 15, 25]), k: tire(['cyclohexane', 'kmno4', 'agno3']), t0: tire([60, 90, 120]) }),
    build: epure((p, q) => {
      const tokens = { N: tok(`${p.N} élèves`, 'Nombre d’élèves', p.N, ''), v: tok(`${p.v} mL`, 'Volume de solution de chlorure de sodium par élève', p.v, 'mL'), w: tok(`${p.w} mL`, `Volume de ${mini(p.k)} usagé par élève`, p.w, 'mL'), t0: tok(`${p.t0} min`, 'Durée de la séance', p.t0, 'min') };
      const intro = ['Pendant une séance de ', T('t0'), ', ', T('N'), ' préparent chacun ', T('v'), ' de solution de chlorure de sodium (étiquette sans pictogramme) et utilisent ', T('w'), ` de ${mini(p.k)} (pictogramme de danger et P273). Tout reste est éliminé comme l’étiquette l’impose. `];
      const rais = { t0: 'La durée de la séance n’intervient pas dans les volumes.' };
      return q === 0
        ? { tokens, derivees: ['volume à l’évier = N × v'], texte: [...intro, 'Quel volume de solution total peut être rejeté à l’évier ?'], utiles: ['N', 'v'], raisons: { ...rais, w: 'Ce produit porte un pictogramme de danger et P273 : il ne va pas à l’évier.' },
          cherche: { bonne: 'Le volume total de solution sans pictogramme (en mL)', faux: ['Le volume total de produit à collecter (en mL)', 'Le volume utilisé par un seul élève (en mL)', 'La durée de la séance (en min)'] }, manque: null, solution: { txt: 'N × v', val: p.N * p.v, u: 'mL' } }
        : { tokens, derivees: ['volume à collecter = N × w'], texte: [...intro, 'Quel volume de produit usagé doit être collecté dans un conteneur ?'], utiles: ['N', 'w'], raisons: { ...rais, v: 'Cette solution sans pictogramme peut aller à l’évier.' },
          cherche: { bonne: 'Le volume total de produit à collecter (en mL)', faux: ['Le volume total admis à l’évier (en mL)', 'Le volume utilisé par un seul élève (en mL)', 'La durée de la séance (en min)'] }, manque: null, solution: { txt: 'N × w', val: p.N * p.w, u: 'mL' } };
    }) },
];
