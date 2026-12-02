// Exercices ANA, VAL et S'APP de la simulation 342 « Le télescope de Newton : modèle optique, mise au point et grossissement » (terminale STL, SPCL, Ondes, séquence 15). Préfixe : tel-.
// Capacités visées (jamais affichées) : modèle optique d’un télescope (objectif, oculaire, image intermédiaire) ; mise au point ; grossissement G = f1′/f2′ ; choix d’un appareil sur documentation.
const DOM = 'Le télescope de Newton';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const TEL_ANA = [
  { id: 'tel-ana-plan', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, titre: 'Rôle du miroir plan d’un télescope de Newton',
    enonce: 'Dans un télescope de Newton, un petit miroir plan incliné à 45° est placé sur l’axe, devant le miroir sphérique concave.', q: 'Quel est son rôle ?', options: [
      F('il forme l’image intermédiaire A₁B₁ de l’astre, à la place du miroir principal', 'L’image intermédiaire est formée par le miroir concave ; le miroir plan ne fait que dévier le faisceau.'),
      F('il augmente le grossissement de l’instrument, comme le fait un oculaire', 'Le grossissement vaut f₁′ / f₂′ : il ne dépend pas du miroir plan, qui ne change pas les angles.'),
      V('renvoyer le faisceau sur le côté du tube', 'Le miroir plan dévie le faisceau convergent hors de l’axe : on place l’oculaire sur le côté, sans gêner l’entrée de la lumière.'),
      F('il corrige les défauts de couleur de l’objectif, comme dans une lunette', 'Un miroir ne présente pas d’aberration chromatique ; le miroir plan sert à dévier le faisceau.'),
    ] },
  { id: 'tel-ana-image', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, titre: 'Où se forme l’image intermédiaire ?',
    enonce: 'Un télescope de Newton est pointé vers une étoile : ses rayons arrivent parallèles à l’axe optique du miroir sphérique concave.', q: 'Où se forme l’image intermédiaire A₁B₁ ?', options: [
      F('au centre de courbure du miroir primaire, à la distance R de son sommet', 'Le centre C n’est l’image que d’un objet situé en C ; pour un astre lointain, l’image est au foyer.'),
      V('dans le plan focal du miroir', 'Un objet à l’infini a son image dans le plan focal : à f₁′ du sommet, le long du trajet de la lumière.'),
      F('sur la surface du miroir plan, au point où le faisceau est dévié', 'Le miroir plan est placé avant le foyer : le faisceau le traverse encore convergent, l’image se forme au-delà.'),
      F('à l’infini, car l’astre est très éloigné de l’observateur', 'C’est l’image définitive, donnée par l’oculaire, qui est à l’infini ; l’image intermédiaire est au foyer du miroir.'),
    ] },
  { id: 'tel-ana-oculaire', schema: { type: 'telSchema', type2: 'oculaire' }, domaine: DOM, titre: 'Oculaire plus court sur un télescope',
    enonce: 'On remplace l’oculaire d’un télescope par un oculaire de distance focale plus courte, puis on refait la mise au point.', q: 'Que deviennent le grossissement et la luminosité de l’image ?', options: [
      F('le grossissement diminue et l’image est plus claire', 'G = f₁′ / f₂′ : si f₂′ diminue, G augmente.'),
      F('le grossissement augmente et l’image est plus claire', 'Le faisceau qui sort de l’oculaire est plus étroit (D / G) : l’image est plus sombre.'),
      F('le grossissement ne change pas, mais l’image est plus petite', 'G = f₁′ / f₂′ dépend de l’oculaire : il augmente.'),
      V('le grossissement augmente et l’image est plus sombre', 'G = f₁′ / f₂′ augmente ; le faisceau en sortie, de diamètre D / G, est plus étroit : l’image est plus sombre.'),
    ] },
  { id: 'tel-ana-mise', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, titre: 'Déplacer le miroir plan',
    enonce: 'Un télescope de Newton est réglé : l’image définitive est à l’infini. On éloigne le miroir plan du miroir primaire de 20 mm.', q: 'Que faut-il faire pour garder l’image à l’infini ?', options: [
      F('éloigner l’oculaire du miroir plan de 20 mm', 'SH + HO = f₁′ + f₂′ reste constant : si SH augmente, HO diminue.'),
      F('laisser l’oculaire en place : seul le miroir primaire compte', 'Le miroir plan est plus loin : A₁B₁ est plus près de lui, donc l’oculaire doit être décalé aussi.'),
      F('remplacer l’oculaire par un oculaire de focale plus courte', 'La focale de l’oculaire est inchangée : c’est sa position qu’il faut corriger.'),
      V('rapprocher l’oculaire du miroir plan de 20 mm', 'HO = f₁′ + f₂′ − SH : quand SH augmente de 20 mm, HO diminue de 20 mm.'),
    ] },
];

export const TEL_VAL = [
  P({ id: 'tel-val-grossi', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, niveau: 2, titre: 'Un grossissement inférieur à 1', plausible: false,
    enonce: 'Un télescope a un miroir de distance focale f₁′ = 800 mm et un oculaire de distance focale f₂′ = 25 mm. Un élève calcule G = f₂′ / f₁′ = 0,031 et annonce un grossissement de 0,031.',
    reperes: [['Miroir', 'f₁′ = 800 mm'], ['Oculaire', 'f₂′ = 25 mm'], ['Résultat annoncé', 'G = 0,031']],
    ver: 'Un télescope doit grossir : G = f₁′ / f₂′ = 32. L’élève a inversé le rapport.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a inversé le rapport des focales', 'G = f₁′ / f₂′ : la plus grande focale est au numérateur.'),
      F('il a oublié de convertir les millimètres en mètres', 'Le grossissement est un rapport de deux longueurs : les unités se simplifient si elles sont identiques, aucune conversion n’est nécessaire.'),
      F('il a oublié que le grossissement dépend du diamètre du miroir', 'Le diamètre du miroir fixe la lumière recueillie, non le grossissement.'),
    ] }),
  P({ id: 'tel-val-mise', schema: { type: 'telSchema', type2: 'newton' }, domaine: DOM, niveau: 2, titre: 'Position de l’oculaire d’un télescope de Newton', plausible: false,
    enonce: 'Dans un télescope de Newton réglé pour une image à l’infini, f₁′ = 800 mm, f₂′ = 25 mm et le miroir plan est à SH = 650 mm du sommet du miroir primaire. Un élève place l’oculaire à HO = 825 mm du miroir plan.',
    reperes: [['Miroir primaire', 'f₁′ = 800 mm'], ['Oculaire', 'f₂′ = 25 mm'], ['Miroir plan', 'SH = 650 mm'], ['Valeur annoncée', 'HO = 825 mm']],
    ver: 'La relation SH + HO = f₁′ + f₂′ donne HO = 825 − 650 = 175 mm. L’élève a pris la somme (825 mm) pour HO.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû placer l’oculaire exactement à f₂′ du miroir plan', 'L’oculaire doit être à f₂′ de A₁B₁, qui n’est pas au miroir plan : HO = f₁′ − SH + f₂′.'),
      V('il a pris SH + HO pour HO', 'SH + HO = f₁′ + f₂′ = 825 mm : HO = 825 − 650 = 175 mm.'),
      F('la position de l’oculaire dépend du diamètre du miroir primaire', 'Le diamètre du miroir n’intervient pas dans la mise au point.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const TEL_SAPP = [
  {
    id: 'tel-sapp-grossi', schema: () => ({ type: 'telSchema', type2: 'oculaire' }), domaine: DOM, titre: 'Grossissement d’un télescope', noms: ['Grossissement', 'Angle apparent de l’image'],
    gen: () => { const f1 = tire([600, 800, 1000]), f2 = tire([10, 20, 25]), D = tire([150, 200, 250]), th = tire([2, 3, 4, 5]); return { f1, f2, D, th, G: f1 / f2, tp: f1 / f2 * th }; },
    build: epure((p, q) => {
      const tokens = {
        f1: tok(`${p.f1} mm`, 'Distance focale du miroir', p.f1, 'mm'), f2: tok(`${p.f2} mm`, 'Distance focale de l’oculaire', p.f2, 'mm'),
        D: tok(`${p.D} mm`, 'Diamètre du miroir', p.D, 'mm'), th: tok(`${p.th} mrad`, 'Diamètre apparent de l’astre', p.th, 'mrad'),
      };
      return q === 0
        ? { tokens, derivees: ['G = frac(f₁′|f₂′)'], texte: ['Un télescope de Newton a un miroir de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale. On y place un oculaire de ', T('f2'), '. Quel est son grossissement ?'], utiles: ['f1', 'f2'],
          raisons: { D: 'Le diamètre du miroir ne fixe pas le grossissement : il détermine la lumière recueillie.' }, cherche: { bonne: 'Le grossissement du télescope', faux: ['Le diamètre de la pupille de sortie', 'La taille de l’image intermédiaire', 'La distance entre le miroir plan et l’oculaire'] }, manque: null, solution: { txt: 'frac(f₁′|f₂′)', val: p.G, u: '' } }
        : { tokens, derivees: ['θ′ = G θ₀ = frac(f₁′ θ₀|f₂′)'], texte: ['Un télescope a un miroir de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale ; son oculaire a une distance focale de ', T('f2'), '. Il vise un astre de ', T('th'), '. Sous quel angle voit-on l’image définitive ?'], utiles: ['f1', 'f2', 'th'],
          raisons: { D: 'Le diamètre du miroir ne change pas l’angle sous lequel on voit l’image.' }, cherche: { bonne: 'L’angle apparent de l’image définitive', faux: ['Le grossissement du télescope', 'La taille de l’image intermédiaire', 'Le diamètre apparent de l’astre à l’œil nu'] }, manque: null, solution: { txt: 'frac(f₁′ θ₀|f₂′)', val: p.tp, u: 'mrad' } };
    }),
  },
  {
    id: 'tel-sapp-map', schema: () => ({ type: 'telSchema', type2: 'newton' }), domaine: DOM, titre: 'Mise au point d’un télescope de Newton', noms: ['Distance entre le miroir plan et l’oculaire', 'Taille de l’image intermédiaire'],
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
