// Exercices ANA, VAL et S'APP de la simulation 342 « Le télescope de Newton : modèle optique, mise au point et grossissement » (terminale STL, SPCL, Ondes, séquence 15). Préfixe : tel-.
// Capacités visées (jamais affichées) : modèle optique d’un télescope (objectif, oculaire, image intermédiaire) ; mise au point ; grossissement G = f1′/f2′ ; choix d’un appareil sur documentation.
const DOM = 'Le télescope de Newton';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const TEL_ANA = [
  { id: 'tel-ana-oculaire', schema: { type: 'telSchema', type2: 'oculaire' }, domaine: DOM, titre: 'Oculaire plus court sur un télescope',
    enonce: 'On remplace l’oculaire d’un télescope par un oculaire de distance focale plus courte, puis on refait la mise au point.', q: 'Que deviennent le grossissement et la luminosité de l’image ?', options: [
      F('le grossissement diminue et l’image est plus claire', 'G = frac(f₁′|f₂′) : si f₂′ diminue, G augmente.'),
      F('le grossissement augmente et l’image est plus claire', 'Le faisceau qui sort de l’oculaire est plus étroit (de diamètre frac(D|G)) : l’image est plus sombre.'),
      V('le grossissement augmente et l’image est plus sombre', 'G = frac(f₁′|f₂′) augmente ; le faisceau en sortie, de diamètre frac(D|G), est plus étroit : l’image est plus sombre.'),
      F('le grossissement ne change pas, mais l’image est plus petite', 'G = frac(f₁′|f₂′) dépend de l’oculaire : il augmente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un oculaire plus court rassemble plus de lumière, donc l’image est plus claire', 'L’oculaire ne rassemble pas plus de lumière : la lumière recueillie par le miroir est la même, répartie sur une image plus grande.'),
      V('G = frac(f₁′|f₂′) augmente quand f₂′ diminue, et la même lumière est répartie sur une image plus grande', 'Image agrandie, même quantité de lumière : elle est moins lumineuse.'),
      F('le grossissement ne dépend que du miroir, l’oculaire sert seulement à regarder', 'Le grossissement est le rapport des deux focales : il dépend de l’oculaire.'),
    ] } },
  { id: 'tel-ana-mise', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, titre: 'Déplacer le miroir plan',
    enonce: 'Un télescope de Newton est réglé : l’image définitive est à l’infini. On éloigne le miroir plan du miroir primaire de 20 mm.', q: 'Que faut-il faire pour garder l’image à l’infini ?', options: [
      F('éloigner l’oculaire du miroir plan de 20 mm', 'SH + HO = f₁′ + f₂′ reste constant : si SH augmente, HO diminue.'),
      V('rapprocher l’oculaire du miroir plan de 20 mm', 'HO = f₁′ + f₂′ − SH : quand SH augmente de 20 mm, HO diminue de 20 mm.'),
      F('laisser l’oculaire en place : seul le miroir primaire compte', 'Le miroir plan est plus loin : A₁B₁ est plus près de lui, donc l’oculaire doit être décalé aussi.'),
      F('remplacer l’oculaire par un oculaire de focale plus courte', 'La focale de l’oculaire est inchangée : c’est sa position qu’il faut corriger.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’image intermédiaire reste à f₁′ du sommet : le miroir plan s’en éloigne, donc A₁B₁ se rapproche de lui', 'L’oculaire doit rester à f₂′ de A₁B₁ : il suit A₁B₁ et se rapproche du miroir plan.'),
      F('l’image intermédiaire suit le miroir plan : elle s’en éloigne de 20 mm', 'L’image intermédiaire est au foyer du miroir primaire : elle ne suit pas le miroir plan.'),
      F('l’oculaire doit rester à une distance fixe du miroir plan, quelle que soit la position de celui-ci', 'La distance miroir plan–oculaire dépend de la position de A₁B₁, donc de SH.'),
    ] } },
];

export const TEL_VAL = [
  P({ id: 'tel-val-grossi', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, niveau: 2, titre: 'Grossissement d’un télescope', plausible: true,
    enonce: 'Un télescope a un miroir de distance focale f₁′ = 800 mm et un oculaire de distance focale f₂′ = 25 mm. Un élève annonce un grossissement de 32.',
    reperes: [['Télescope d’amateur', 'grossissements usuels de 20 à 300'], ['Jumelles', 'grossissement de 7 à 10']],
    estimation: { q: 'Le miroir a une focale bien plus grande que l’oculaire. Quel ordre de grandeur attend-on pour le grossissement ?', aide: 'Un télescope doit grossir : le grossissement est supérieur à 1. Combien de fois 25 mm tient-il dans 800 mm ?', conclusion: 'Le grossissement est de l’ordre de quelques dizaines, comme les télescopes d’amateur : 32 est plausible.', options: [
      F('inférieur à 1, de l’ordre de 0,03', 'Un instrument qui grossit donne G supérieur à 1 : un rapport inversé des focales donnerait 0,03.'),
      V('de l’ordre de quelques dizaines', '800 divisé par 25 donne environ 30.'),
      F('de l’ordre de quelques milliers', 'Ce serait un grossissement bien supérieur à ceux des télescopes d’amateur, et à ce que donnent ces focales.'),
    ] },
    ver: 'G = frac(f₁′|f₂′) = frac(800|25) = 32 : la plus grande focale est au numérateur.',
    q2: 'Pourquoi ce grossissement est-il cohérent ?',
    options: [
      F('G = frac(f₂′|f₁′), soit 0,031 : le rapport de la petite à la grande focale', 'Un grossissement inférieur à 1 rapetisserait l’image : la plus grande focale est au numérateur.'),
      F('G dépend du diamètre du miroir, qui fixe la lumière recueillie', 'Le diamètre fixe la lumière recueillie, pas le grossissement.'),
      V('G = frac(f₁′|f₂′) = 32', 'frac(800|25) = 32, un grossissement de télescope d’amateur.'),
    ] }),
  P({ id: 'tel-val-mise', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, niveau: 2, titre: 'Position de l’oculaire d’un télescope de Newton', plausible: false,
    enonce: 'Dans un télescope de Newton réglé pour une image à l’infini, f₁′ = 800 mm, f₂′ = 25 mm et le miroir plan est à SH = 650 mm du sommet du miroir primaire. Un élève place l’oculaire à HO = 825 mm du miroir plan.',
    reperes: [['Tube d’un télescope d’amateur', 'environ 80 cm de long'], ['Foyer du miroir primaire', 'toujours à f₁′ du sommet, le long du trajet de la lumière']],
    estimation: { q: 'À quelle distance du miroir plan se forme l’image intermédiaire A₁B₁, qui est à f₁′ du sommet le long du trajet de la lumière ?', aide: 'La lumière parcourt 650 mm jusqu’au miroir plan : combien lui reste-t-il à parcourir avant d’atteindre le foyer à 800 mm ?', conclusion: 'A₁B₁ est à 150 mm du miroir plan : l’oculaire, 25 mm plus loin, est à environ 175 mm. La valeur annoncée (825 mm) n’est pas plausible.', options: [
      F('650 mm, comme la distance SH', 'La distance du sommet au miroir plan est déjà parcourue : il ne reste que la différence jusqu’au foyer.'),
      V('150 mm', '800 mm − 650 mm = 150 mm : A₁B₁ est un peu après le miroir plan.'),
      F('1 450 mm, la somme des deux distances', 'On n’additionne pas : le foyer est à 800 mm du sommet, dont 650 mm sont déjà parcourus.'),
    ] },
    ver: 'La relation SH + HO = f₁′ + f₂′ donne HO = 825 − 650 = 175 mm. L’élève a pris la somme (825 mm) pour HO.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû placer l’oculaire exactement à f₂′ du miroir plan', 'L’oculaire doit être à f₂′ de A₁B₁, qui n’est pas au miroir plan : HO = f₁′ − SH + f₂′.'),
      F('la position de l’oculaire dépend du diamètre du miroir primaire', 'Le diamètre du miroir n’intervient pas dans la mise au point.'),
      V('il a pris SH + HO pour HO', 'SH + HO = f₁′ + f₂′ = 825 mm : HO = 825 − 650 = 175 mm.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const TEL_SAPP = [
  {
    id: 'tel-sapp-grossi', masquees: [0, 1], schema: () => ({ type: 'telSchema', type2: 'oculaire' }), domaine: DOM, titre: 'Grossissement d’un télescope', noms: ['Grossissement', 'Angle apparent de l’image'],
    gen: () => { const f1 = tire([600, 800, 1000]), f2 = tire([10, 20, 25]), D = tire([150, 200, 250]), th = tire([2, 3, 4, 5]); return { f1, f2, D, th, d2: D <= 150 ? 40 : D <= 200 ? 50 : 60, G: f1 / f2, tp: f1 / f2 * th }; },
    build: epure((p, q) => {
      const tokens = {
        f1: tok(`${p.f1} mm`, 'Distance focale du miroir', p.f1, 'mm'), f2: tok(`${p.f2} mm`, 'Distance focale de l’oculaire', p.f2, 'mm'),
        D: tok(`${p.D} mm`, 'Diamètre du miroir', p.D, 'mm'), th: tok(`${p.th} mrad`, 'Diamètre apparent de l’astre', p.th, 'mrad'),
        d2: tok(`${p.d2} mm`, 'Diamètre du miroir plan', p.d2, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['G = frac(f₁′|f₂′)'], texte: ['Un télescope de Newton a un miroir de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale, et un petit miroir plan de ', T('d2'), '. On y place un oculaire de ', T('f2'), '. Quel est son grossissement ?'], utiles: ['f1', 'f2'],
          raisons: { D: 'Le diamètre du miroir ne fixe pas le grossissement : il détermine la lumière recueillie.', d2: 'Le miroir plan dévie le faisceau sans changer les angles : il n’intervient pas dans le grossissement.' }, cherche: { bonne: 'Le grossissement du télescope', faux: ['Le diamètre de la pupille de sortie', 'La taille de l’image intermédiaire', 'La distance entre le miroir plan et l’oculaire'] }, manque: null, solution: { txt: 'frac(f₁′|f₂′)', val: p.G, u: '' } }
        : { tokens, derivees: ['θ′ = G θ₀ = frac(f₁′ θ₀|f₂′)'], texte: ['Un télescope a un miroir de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale, avec un miroir plan de ', T('d2'), ' ; son oculaire a une distance focale de ', T('f2'), '. Il vise un astre de ', T('th'), '. Sous quel angle voit-on l’image définitive ?'], utiles: ['f1', 'f2', 'th'],
          raisons: { D: 'Le diamètre du miroir ne change pas l’angle sous lequel on voit l’image.', d2: 'Le miroir plan ne change pas les angles : il n’intervient pas dans le calcul.' }, cherche: { bonne: 'L’angle apparent de l’image définitive', faux: ['Le grossissement du télescope', 'La taille de l’image intermédiaire', 'Le diamètre apparent de l’astre à l’œil nu'] }, manque: null, solution: { txt: 'frac(f₁′ θ₀|f₂′)', val: p.tp, u: 'mrad' } };
    }),
  },
  {
    id: 'tel-sapp-map', masquees: [0, 1], schema: () => ({ type: 'telSchema', type2: 'newton' }), domaine: DOM, titre: 'Mise au point d’un télescope de Newton', noms: ['Distance entre le miroir plan et l’oculaire', 'Taille de l’image intermédiaire'],
    gen: () => { const f1 = tire([600, 800, 1000]), f2 = tire([10, 20, 25]), SH = f1 - tire([140, 160, 180, 200, 220]), D = tire([150, 200, 250]), th = tire([2, 3, 4, 5]); return { f1, f2, SH, D, th, HO: f1 + f2 - SH, AB: f1 * th / 1000 }; },
    build: epure((p, q) => {
      const tokens = {
        f1: tok(`${p.f1} mm`, 'Distance focale du miroir', p.f1, 'mm'), f2: tok(`${p.f2} mm`, 'Distance focale de l’oculaire', p.f2, 'mm'), SH: tok(`${p.SH} mm`, 'Distance du miroir plan au sommet du miroir primaire', p.SH, 'mm'),
        D: tok(`${p.D} mm`, 'Diamètre du miroir', p.D, 'mm'), th: tok(`${p.th} mrad`, 'Diamètre apparent de l’astre', p.th, 'mrad'),
      };
      return q === 0
        ? { tokens, derivees: ['HO = f₁′ + f₂′ − SH'], texte: ['Un télescope de Newton a un miroir de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale. Le miroir plan est à ', T('SH'), ' du sommet du miroir ; l’oculaire a une distance focale de ', T('f2'), '. L’astre observé a un diamètre apparent de ', T('th'), '. À quelle distance du miroir plan faut-il placer l’oculaire pour que l’image soit à l’infini ?'], utiles: ['f1', 'f2', 'SH'],
          raisons: { D: 'Le diamètre du miroir n’intervient pas dans la mise au point.', th: 'Le diamètre apparent de l’astre ne change pas la position de l’oculaire.' }, cherche: { bonne: 'La distance entre le miroir plan et l’oculaire', faux: ['La distance entre le miroir plan et A₁B₁', 'La longueur totale du tube', 'Le grossissement du télescope'] }, manque: null, solution: { txt: 'f₁′ + f₂′ − SH', val: p.HO, u: 'mm' } }
        : { tokens, derivees: ['A₁B₁ = f₁′ θ₀'], texte: ['Un télescope de Newton a un miroir de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale ; le miroir plan est à ', T('SH'), ' du sommet du miroir ; l’oculaire a une distance focale de ', T('f2'), '. Il vise un astre de ', T('th'), '. Quelle est la taille de l’image intermédiaire A₁B₁ ?'], utiles: ['f1', 'th'],
          raisons: { D: 'Le diamètre du miroir ne fixe pas la taille de l’image intermédiaire.', SH: 'La position du miroir plan ne change pas la taille de l’image intermédiaire.', f2: 'L’oculaire regarde l’image intermédiaire, il ne la modifie pas.' }, cherche: { bonne: 'La taille de l’image intermédiaire A₁B₁', faux: ['L’angle apparent de l’image définitive', 'La distance entre le miroir plan et l’oculaire', 'Le grossissement du télescope'] }, manque: null, solution: { txt: 'f₁′ θ₀', val: p.AB, u: 'mm' } };
    }),
  },
];
