// Exercices ANA (prévoir sans calculer), VAL (plausible ?) et S'APP (repérer les données utiles) de la simulation 202 « Le noyau de l'atome : taille, masse et écriture ZAX » (2GT).
// Préfixe d'identifiants : noy2gt- ; domaine : « Noyau de l’atome (2GT) ». Branchés dans AtelierAnalyserBanque.js, AtelierValiderBanque.js et AtelierDonneesBanque.js ; la famille REA est dans AtelierRealiserBanque.jsx (genNoyau2GT).
// Questions adossées aux capacités du programme : ordre de grandeur de la taille d'un atome, comparaison de la taille et de la masse d'un atome et de son noyau, écriture conventionnelle d'un noyau, charge et masse des particules, atome neutre.
const DOM = 'Noyau de l’atome (2GT)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const NOY2GT_ANA = [
  { id: 'noy2gt-ana-masse', domaine: DOM, titre: 'Ce que pèsent les électrons du sodium',
    enonce: 'On arrache les 11 électrons d’un atome de sodium (11 protons, 12 neutrons) pour ne garder que son noyau, et on compare la masse avant et après.', q: 'De combien la masse diminue-t-elle ?', options: [
      V('de moins de 0,1 % : presque rien', 'Un électron est environ 1 800 fois plus léger qu’un nucléon : les 11 électrons ajoutent environ 0,03 % à la masse du noyau (23 nucléons). L’atome pèse presque autant que son noyau.'),
      F('d’environ 48 % : on enlève 11 particules sur 23', 'On compte chaque électron comme un nucléon : les électrons ne pèsent pas autant que les protons et les neutrons.'),
      F('d’environ 1 800 fois : les électrons sont les particules lourdes', 'On inverse le rapport entre la masse d’un électron et celle d’un nucléon.'),
      F('de plus de la moitié : le nuage électronique est immense', 'On confond la taille du nuage et sa masse : une grande taille ne veut pas dire une grande masse.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un électron est environ 1 800 fois plus léger qu’un nucléon', 'La masse des 11 électrons est négligeable devant celle des 23 nucléons.'),
      F('un électron a la même masse qu’un proton', 'La masse d’un électron est bien plus petite que celle d’un proton.'),
      F('le nuage électronique contient presque toute la masse de l’atome', 'Le nuage est très grand mais très léger : presque toute la masse est dans le noyau.'),
    ] } },
  { id: 'noy2gt-ana-element', domaine: DOM, titre: 'Ce qui fait un noyau de carbone',
    enonce: 'Un noyau de carbone 12 contient 6 protons et 6 neutrons. On lui ajoute un neutron.', q: 'Que devient ce noyau ?', options: [
      V('c’est encore un noyau de carbone, avec 13 nucléons', 'Le nombre de protons n’a pas changé : l’élément est le même. Seul le nombre de neutrons, donc de nucléons, a changé.'),
      F('c’est un noyau d’azote, car il a un nucléon de plus', 'On pense que le nombre de nucléons donne l’élément : ajouter un nucléon changerait donc l’élément.'),
      F('c’est un noyau d’un autre élément, car son nombre de nucléons a changé', 'On associe l’identité de l’élément au nombre de nucléons : or elle ne dépend pas de lui.'),
      F('c’est un noyau de carbone 12, rien n’a changé', 'On oublie que le nombre de nucléons a augmenté : le noyau n’est plus du carbone 12.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('c’est le nombre de protons qui donne l’élément : il n’a pas changé', 'Z, le nombre de protons, identifie l’élément : Z = 6 pour le carbone.'),
      F('c’est le nombre de nucléons qui donne l’élément chimique', 'Des noyaux d’éléments différents peuvent avoir le même nombre de nucléons.'),
      F('c’est le nombre de neutrons qui donne l’élément chimique', 'Le nombre de neutrons ne donne pas l’élément : seul le nombre de protons le donne.'),
    ] } },
];

// ───────────── VAL : plausible ? ─────────────
export const NOY2GT_VAL = [
  P({ id: 'noy2gt-val-taille-noyau', domaine: DOM, niveau: 1, titre: 'La taille du noyau d’un atome', plausible: false,
    enonce: 'Un élève écrit : « le noyau d’un atome mesure environ 10⁻¹⁰ m ».',
    reperes: [['Taille d’un atome', 'de l’ordre du dixième de nanomètre']],
    estimation: { q: 'Le noyau est au centre de l’atome, et beaucoup plus petit que lui. Quel ordre de grandeur attend-on pour sa taille ?', aide: 'Comparez avec la taille de l’atome : le noyau est-il plus grand, aussi grand ou beaucoup plus petit ?', conclusion: 'Le noyau est beaucoup plus petit que l’atome : 10⁻¹⁰ m est la taille de l’atome entier, l’affirmation de l’élève n’est pas plausible.', options: [
      V('bien plus petit que 10⁻¹⁰ m : environ 10⁻¹⁵ m', 'Le noyau est environ 100 000 fois plus petit que l’atome.'),
      F('la même taille que l’atome : 10⁻¹⁰ m', 'Le noyau n’occupe qu’une toute petite partie du centre de l’atome.'),
      F('plus grand que l’atome : 10⁻⁸ m', 'Le noyau est contenu dans l’atome : il ne peut pas être plus grand que lui.'),
    ] },
    ver: 'La valeur 10⁻¹⁰ m est la taille de l’atome entier. Le noyau est 100 000 fois plus petit : environ 10⁻¹⁵ m.',
    q2: 'Quelle erreur explique le mieux sa réponse ?',
    options: [
      V('il donne la taille de l’atome entier', 'Un atome mesure environ 10⁻¹⁰ m ; son noyau est 100 000 fois plus petit, environ 10⁻¹⁵ m.'),
      F('il a mal converti des mètres en nanomètres', 'Aucune conversion n’est en cause : la valeur est exprimée en mètres, mais c’est celle de l’atome et non celle du noyau.'),
      F('il pense que le noyau est plus grand', 'Le noyau est au centre de l’atome et bien plus petit que lui : il est contenu dans l’atome.'),
    ] }),
  P({ id: 'noy2gt-val-rapport-masses', domaine: DOM, niveau: 2, titre: 'Proton et électron', plausible: true,
    enonce: 'Un élève calcule : « frac(1,67 × 10⁻²⁷ kg|9,11 × 10⁻³¹ kg) ≈ 1,8 × 10³ : l’électron est environ 1 800 fois plus léger que le proton ».',
    reperes: [['Puissances de 10', 'diviser par 10⁻³¹ revient à multiplier par 10³¹']],
    estimation: { q: 'Un proton pèse de l’ordre de 10⁻²⁷ kg et un électron de l’ordre de 10⁻³⁰ kg. Quel ordre de grandeur attend-on pour le rapport des deux masses ?', aide: 'Comparez seulement les puissances de 10.', conclusion: 'On attend un rapport de quelques milliers : 1,8 × 10³ est plausible.', options: [
      V('quelques milliers', 'Le rapport des puissances est 10⁻²⁷ sur 10⁻³⁰, soit 10³ : quelques milliers.'),
      F('environ 1 : les deux masses sont presque égales', 'Les puissances de 10 sont très différentes : les masses ne sont pas du même ordre.'),
      F('de l’ordre du million', 'Un million serait 10⁶ : l’écart des puissances est de 3, pas de 6.'),
    ] },
    ver: 'frac(1,67|9,11) ≈ 0,183 et frac(10⁻²⁷|10⁻³¹) = 10⁴ : on obtient 0,183 × 10⁴ ≈ 1,8 × 10³. Le résultat est juste.',
    q2: 'Pourquoi ce résultat est-il vraisemblable ?',
    options: [
      V('un électron est très léger devant un proton', 'La masse du proton est environ 10³ fois plus grande que celle de l’électron : le quotient 1,8 × 10³ est un grand nombre, comme on s’y attend.'),
      F('un électron et un proton ont des masses presque égales', 'C’est faux : l’électron est environ 1 800 fois plus léger. Cela ne justifie donc pas le résultat.'),
      F('le quotient de deux masses vaut toujours environ 1', 'Le quotient de deux masses peut être très grand ou très petit : ici les masses sont très différentes.'),
    ] }),
  P({ id: 'noy2gt-val-neutrons-sodium', domaine: DOM, niveau: 1, titre: 'Les neutrons du sodium', plausible: false,
    enonce: 'Le noyau de sodium s’écrit ²³₁₁Na. Un élève annonce : « il contient 34 neutrons, car 23 + 11 = 34 ».',
    reperes: [['Vocabulaire', 'les nucléons sont les protons et les neutrons']],
    estimation: { q: 'Le noyau contient 23 nucléons, dont 11 protons. Combien de neutrons attend-on, à peu près ?', aide: 'Les neutrons sont des nucléons : ils sont comptés parmi les 23.', conclusion: 'Il y a moins de neutrons que de nucléons : 34 neutrons est impossible, l’affirmation de l’élève n’est pas plausible.', options: [
      V('moins que 23 : ce qui reste quand on retire les protons', 'Les neutrons font partie des 23 nucléons : il y en a forcément moins de 23.'),
      F('plus que 23 : on additionne les protons aux nucléons du noyau', 'Les protons sont déjà comptés parmi les nucléons : on ne les ajoute pas.'),
      F('autant que de protons, soit 11', 'Rien n’impose qu’il y ait autant de neutrons que de protons.'),
    ] },
    ver: 'Les neutrons sont les nucléons qui ne sont pas des protons : 23 − 11 = 12. Un noyau ne peut pas avoir plus de neutrons que de nucléons (34 est plus grand que 23).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il additionne au lieu de soustraire', 'Les protons font partie des nucléons : on retire Z à A, 23 − 11 = 12 neutrons.'),
      F('il prend A pour le nombre de neutrons', 'Avec cette erreur, il aurait répondu 23 neutrons, pas 34. Son résultat vient d’une addition : 23 + 11 = 34.'),
      F('il divise A par Z', 'Avec cette erreur, il aurait trouvé frac(23|11) ≈ 2,1, pas 34. Son résultat vient de l’addition 23 + 11.'),
    ] }),
  P({ id: 'noy2gt-val-charge-helium', domaine: DOM, niveau: 2, titre: 'La charge du noyau d’hélium', plausible: false,
    enonce: 'Le noyau d’hélium s’écrit ⁴₂He. Un élève calcule sa charge : « il y a 4 nucléons, donc 4 × 1,60 × 10⁻¹⁹ C = 6,4 × 10⁻¹⁹ C ».',
    reperes: [['Vocabulaire', 'un noyau contient des protons et des neutrons']],
    estimation: { q: 'Combien de charges élémentaires e le noyau ⁴₂He porte-t-il, à votre avis ?', aide: 'Demandez-vous quelles particules du noyau sont chargées.', conclusion: 'Le noyau porte 2e, pas 4e : le résultat de l’élève (4e) n’est pas plausible.', options: [
      V('2e : on compte les 2 protons', 'Seuls les protons portent une charge, +e chacun : ici 2.'),
      F('4e : on compte les 4 nucléons', 'Les neutrons font partie des nucléons mais n’ont pas de charge.'),
      F('0 : le noyau est neutre', 'C’est l’atome entier qui est neutre : le noyau porte la charge positive de ses protons.'),
    ] },
    ver: 'Seuls les 2 protons portent une charge : 2 × 1,60 × 10⁻¹⁹ = 3,20 × 10⁻¹⁹ C. L’élève a multiplié par A = 4, qui compte aussi les neutrons.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il compte aussi les neutrons, sans charge', 'La charge est celle des protons seuls : 2 × e, soit 3,20 × 10⁻¹⁹ C.'),
      F('il compte un seul proton', 'Avec un seul proton, il aurait trouvé 1,60 × 10⁻¹⁹ C, pas 6,4 × 10⁻¹⁹ C : ce n’est pas ce qu’il a fait.'),
      F('il oublie de multiplier par le nombre de particules', 'Sans multiplier, il aurait donné e = 1,60 × 10⁻¹⁹ C. Son résultat, 6,4, est quatre fois plus grand : il a bien multiplié, mais par 4 au lieu de 2.'),
    ] }),
  P({ id: 'noy2gt-val-masse-oxygene', domaine: DOM, niveau: 2, titre: 'La masse d’un atome d’oxygène', plausible: true,
    enonce: 'L’oxygène s’écrit ¹⁶₈O. Un élève estime la masse d’un atome : « 16 × 1,67 × 10⁻²⁷ kg ≈ 2,7 × 10⁻²⁶ kg ».',
    reperes: [['Pour comparer', 'un atome d’oxygène possède 8 électrons']],
    estimation: { q: 'Un nucléon pèse de l’ordre de 10⁻²⁷ kg. Quel ordre de grandeur attend-on pour la masse d’un atome qui en contient 16 ?', aide: 'Les électrons sont très légers : la masse de l’atome est surtout celle de ses nucléons.', conclusion: 'On attend une masse de l’ordre de 10⁻²⁶ kg : le résultat de l’élève est plausible.', options: [
      V('de l’ordre de 10⁻²⁶ kg, environ quinze fois celle d’un nucléon', '16 nucléons de 10⁻²⁷ kg font environ 16 × 10⁻²⁷, soit de l’ordre de 10⁻²⁶ kg.'),
      F('de l’ordre de 10⁻²⁷ kg, celle d’un seul nucléon de l’atome', 'On oublie que l’atome contient 16 nucléons, pas un seul.'),
      F('de l’ordre de 10⁻³⁰ kg, celle d’un électron', 'On prend la masse d’un électron : l’atome est surtout fait de nucléons, bien plus lourds.'),
    ] },
    ver: '16 × 1,67 = 26,7 : 26,7 × 10⁻²⁷ kg = 2,7 × 10⁻²⁶ kg. Les électrons ajoutent moins de 0,1 % : l’estimation est vraisemblable.',
    q2: 'Pourquoi peut-on ignorer les électrons dans ce calcul ?',
    options: [
      V('ils sont 1 800 fois plus légers qu’un nucléon', 'Leur masse totale est négligeable devant celle des 16 nucléons : la masse de l’atome est presque celle de son noyau.'),
      F('les atomes d’oxygène n’ont pas d’électrons', 'L’atome neutre d’oxygène a 8 électrons : on les ignore parce qu’ils pèsent très peu.'),
      F('les électrons sont dans le noyau avec les nucléons', 'Les électrons sont autour du noyau, dans le nuage. Leur masse est très faible, c’est pourquoi on les ignore.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const ELEMENTS = [['le lithium', 'Li', 3, 7], ['le carbone', 'C', 6, 12], ['l’azote', 'N', 7, 14], ['l’oxygène', 'O', 8, 16], ['le sodium', 'Na', 11, 23], ['le magnésium', 'Mg', 12, 24], ['le chlore', 'Cl', 17, 35], ['l’argon', 'Ar', 18, 40]];
export const NOY2GT_SAPP = [
  {
    id: 'noy2gt-sapp-compo', domaine: DOM, titre: 'La masse d’un noyau et son nombre de nucléons', noms: ['Masse du noyau', 'Nombre de nucléons du noyau'],
    gen: () => { const [le, s, Z, A] = tire(ELEMENTS); return { le, s, Z, A, N: A - Z, taille: tire([1, 2, 3]) }; },
    build: epure((p, q) => {
      const nom = p.le.replace(/^l’|^le /, ''), de = /^[aeiouyéèh]/i.test(nom) ? 'd’' : 'de ';
      const tokens = {
        A: tok(`${p.A} nucléons`, 'Nombre de nucléons du noyau', p.A, ''),
        Z: tok(`${p.Z} protons`, 'Nombre de protons du noyau', p.Z, ''),
        N: tok(`${p.N} neutrons`, 'Nombre de neutrons du noyau', p.N, ''),
        e: tok('1,60 × 10⁻¹⁹ C', 'Charge élémentaire e', 1.60e-19, 'C'),
        m: tok('1,67 × 10⁻²⁷ kg', 'Masse d’un nucléon', 1.67e-27, 'kg'),
        t: tok(`${p.taille} × 10⁻¹⁰ m`, 'Diamètre de l’atome (ordre de grandeur)', p.taille * 1e-10, 'm'),
        el: tok(nom, 'Élément chimique', 0, ''),
      };
      if (q === 0) return { tokens, derivees: [], texte: ['Un noyau ', de, T('el'), ' contient ', T('A'), ', dont ', T('Z'), '. L’atome mesure environ ', T('t'), ' et la charge élémentaire est ', T('e'), '. Un nucléon pèse ', T('m'), '. Quelle est la masse du noyau ?'], utiles: ['A', 'm'],
        raisons: { Z: 'Le nombre de protons ne suffit pas : la masse du noyau compte tous les nucléons.', e: 'La charge élémentaire sert pour une charge électrique, pas pour une masse.', t: 'La taille de l’atome ne sert pas pour calculer la masse du noyau.', el: 'Le nom de l’élément est déjà donné par le nombre de protons : il ne sert pas dans le calcul.' },
        cherche: { bonne: 'La masse du noyau (en kg)', faux: ['La charge du noyau (en coulombs)', 'Le nombre de neutrons du noyau', 'La taille du noyau (en m)'] },
        manque: null, solution: { txt: 'masse du noyau ≈ nombre de nucléons × masse d’un nucléon', val: p.A * 1.67e-27, u: 'kg' } };
      return { tokens, derivees: [], texte: ['Un noyau ', de, T('el'), ' contient ', T('Z'), ' et ', T('N'), '. L’atome mesure environ ', T('t'), ' et un nucléon a une masse de ', T('m'), '. Combien le noyau contient-il de nucléons ?'], utiles: ['Z', 'N'],
        raisons: { m: 'La masse d’un nucléon sert pour une masse, pas pour compter des particules.', t: 'La taille de l’atome ne sert pas pour compter les nucléons.', el: 'Le nom de l’élément ne sert pas dans le calcul.' },
        cherche: { bonne: 'Le nombre de nucléons du noyau', faux: ['La masse du noyau (en kg)', 'La charge du noyau (en coulombs)', 'Le nombre d’électrons de l’atome neutre'] },
        manque: null, solution: { txt: 'nucléons = protons + neutrons', val: p.A, u: 'nucléons' } };
    }),
  },
  {
    id: 'noy2gt-sapp-echelle', domaine: DOM, titre: 'Un atome et son noyau agrandis', noms: ['Taille du noyau agrandi', 'Taille de l’atome agrandi'],
    gen: () => ({ D: tire([50, 100, 200, 500]), d: tire([1, 2, 5, 10]), Z: tire([6, 8, 11, 17]) }),
    build: epure((p, q) => {
      const tokens = {
        atome: tok('10⁻¹⁰ m', 'Taille de l’atome', 1e-10, 'm'),
        noyau: tok('10⁻¹⁵ m', 'Taille du noyau', 1e-15, 'm'),
        D: tok(`${p.D} m`, 'Taille de l’atome agrandi', p.D, 'm'),
        d: tok(`${p.d} mm`, 'Taille du noyau agrandi', p.d * 1e-3, 'm'),
        Z: tok(`${p.Z} protons`, 'Nombre de protons', p.Z, ''),
        m: tok('1,67 × 10⁻²⁷ kg', 'Masse d’un nucléon', 1.67e-27, 'kg'),
      };
      const raisons = { Z: 'Le nombre de protons ne change pas les tailles : l’agrandissement ne dépend que du rapport entre l’atome et son noyau.', m: 'La masse d’un nucléon ne sert pas pour agrandir des tailles.' };
      const debut = ['Un atome contenant ', T('Z'), ' (un nucléon a une masse de ', T('m'), ') a une taille de ', T('atome'), ' ; son noyau mesure ', T('noyau'), '. On agrandit l’atome et son noyau avec le même facteur. '];
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'L’atome agrandi mesure ', T('D'), '. Quelle est la taille du noyau agrandi ?'], utiles: ['atome', 'noyau', 'D'], raisons,
        cherche: { bonne: 'La taille du noyau agrandi (en mm)', faux: ['Le facteur d’agrandissement exact (sans unité)', 'La masse du noyau agrandi (en kg)', 'La taille de l’atome non agrandi (en m)'] },
        manque: null, solution: { txt: 'taille du noyau agrandi = D × (frac(noyau|atome))', val: p.D * 1e-2, u: 'mm' } };
      return { tokens, derivees: [], texte: [...debut, 'Le noyau agrandi mesure ', T('d'), '. Quelle est la taille de l’atome agrandi ?'], utiles: ['atome', 'noyau', 'd'], raisons,
        cherche: { bonne: 'La taille de l’atome agrandi (en m)', faux: ['La taille du noyau avant agrandissement (en m)', 'Le nombre de protons de l’atome', 'La masse de l’atome agrandi (en kg)'] },
        manque: null, solution: { txt: 'taille de l’atome agrandi = d × (frac(atome|noyau))', val: p.d * 1e-3 * 1e5, u: 'm' } };
    }),
  },
];
