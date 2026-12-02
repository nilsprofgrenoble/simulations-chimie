// Exercices ANA, VAL et S'APP de la simulation 344 « Polariseur et analyseur » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : pol-.
// Capacités visées (jamais affichées) : prévoir l’effet d’un polariseur sur la lumière naturelle et sur une onde polarisée rectilignement ; associer la direction de polarisation au champ électrique ; citer des exemples d’ondes partiellement polarisées.
// La loi de Malus est hors programme : les exercices qui l’utilisent portent « pour aller plus loin » dans leur titre.
const DOM = 'Polariseur et analyseur';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const POL_ANA = [
  { id: 'pol-ana-naturelle', schema: { type: 'polSchema', type2: 'naturelle' }, domaine: DOM, titre: 'Lumière naturelle devant un polariseur',
    enonce: 'La lumière d’une lampe ordinaire, qui est naturelle, traverse un seul polariseur.', q: 'Comment est la lumière qui sort du polariseur ?', options: [
      F('toujours naturelle, mais plus faible', 'Le polariseur ne laisse passer qu’une seule direction de vibration : la lumière n’est plus naturelle.'),
      V('polarisée rectilignement, dans la direction de l’axe', 'Une seule direction de polarisation subsiste : celle de l’axe du polariseur.'),
      F('éteinte, car le polariseur arrête la lumière naturelle', 'Un polariseur laisse toujours passer une partie de la lumière naturelle.'),
      F('polarisée dans toutes les directions à la fois', 'C’est le contraire : toutes les directions, c’est la lumière naturelle.'),
    ] },
  { id: 'pol-ana-paralleles', schema: { type: 'polSchema', type2: 'filtres' }, domaine: DOM, titre: 'Polariseur et analyseur parallèles',
    enonce: 'Une lumière naturelle traverse un polariseur, puis un analyseur dont l’axe est dans la même direction que celui du polariseur.', q: 'Que fait l’analyseur ?', options: [
      F('il éteint complètement la lumière', 'L’extinction demande des axes perpendiculaires, pas parallèles.'),
      F('il tourne la direction de polarisation de 90°', 'Un analyseur ne fait pas tourner la polarisation : il ne laisse passer que sa direction.'),
      V('il laisse passer la lumière sans la changer', 'La lumière est déjà polarisée dans la direction de l’axe de l’analyseur : rien n’est arrêté.'),
      F('il rend la lumière de nouveau naturelle', 'Un filtre polarisant ne peut que garder une direction ; il ne rend jamais la lumière naturelle.'),
    ] },
  { id: 'pol-ana-croises', schema: { type: 'polSchema', type2: 'filtres' }, domaine: DOM, titre: 'Polariseur et analyseur croisés',
    enonce: 'Une lumière naturelle traverse un polariseur, puis un analyseur dont l’axe est perpendiculaire à celui du polariseur.', q: 'Que voit-on sur l’écran ?', options: [
      F('la moitié de la lumière de la lampe', 'La lumière naturelle n’en laisse passer que la moitié au premier filtre, mais le second filtre arrête le reste.'),
      F('une lumière naturelle, mais plus faible', 'Après le polariseur, la lumière est polarisée : elle n’est plus naturelle.'),
      F('toute la lumière de la lampe', 'Le polariseur seul en arrête déjà une partie.'),
      V('plus de lumière : c’est l’extinction', 'La direction laissée passer par le polariseur est arrêtée par l’analyseur perpendiculaire.'),
    ] },
  { id: 'pol-ana-analyseur', schema: { type: 'polSchema', type2: 'naturelle' }, domaine: DOM, titre: 'Tourner un seul filtre devant une lampe',
    enonce: 'On observe une lampe ordinaire à travers un seul filtre polarisant, et on le fait tourner sur lui-même.', q: 'Que remarque-t-on sur la lumière reçue ?', options: [
      F('elle s’éteint quand le filtre est vertical', 'Avec de la lumière naturelle, aucune orientation du filtre n’éteint la lumière.'),
      V('elle ne change pas quand on tourne le filtre', 'La lumière naturelle contient toutes les directions : le filtre en garde toujours autant, quelle que soit son orientation.'),
      F('elle s’éteint puis revient, deux fois par tour', 'Cela n’arrive que si la lumière est déjà polarisée.'),
      F('elle devient de plus en plus forte', 'Un filtre polarisant ne peut pas augmenter la quantité de lumière.'),
    ] },
];

export const POL_VAL = [
  P({ id: 'pol-val-soleil', schema: { type: 'polSchema', type2: 'naturelle' }, domaine: DOM, niveau: 2, titre: 'Éteindre la lumière du Soleil avec un filtre', plausible: false,
    enonce: 'Un élève regarde la lumière du Soleil à travers un seul filtre polarisant. Il le fait tourner et affirme : « Quand mon filtre est horizontal, je n’ai plus du tout de lumière. »',
    reperes: [['Lumière', 'naturelle (Soleil)'], ['Filtre', 'un seul'], ['Affirmation', 'extinction à l’horizontale']],
    ver: 'La lumière du Soleil est naturelle : toutes les directions de polarisation sont présentes, donc un seul filtre n’éteint jamais la lumière, quelle que soit son orientation.',
    q2: 'Pourquoi l’affirmation est-elle fausse ?',
    options: [
      V('elle contient toutes les directions', 'Quelle que soit l’orientation du filtre, une direction passe.'),
      F('un filtre horizontal laisse toujours tout passer, quelle que soit la lumière', 'Un filtre ne laisse passer qu’une direction : il arrête une partie de la lumière.'),
      F('le Soleil est trop lumineux pour être éteint', 'Ce n’est pas une question d’éclat : c’est la nature de la lumière qui compte.'),
    ] }),
  P({ id: 'pol-val-paralleles', schema: { type: 'polSchema', type2: 'filtres' }, domaine: DOM, niveau: 2, titre: 'Deux filtres de même axe', plausible: false,
    enonce: 'Un élève place deux filtres polarisants l’un derrière l’autre, avec des axes dans la même direction, devant une lampe. Il observe un écran complètement sombre et en conclut que « deux filtres éteignent toujours la lumière ».',
    reperes: [['Filtres', 'deux, axes parallèles'], ['Écran observé', 'sombre']],
    ver: 'Avec des axes parallèles, le second filtre laisse passer la direction que laisse le premier : l’écran reste éclairé. L’extinction demande des axes perpendiculaires.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû utiliser trois filtres', 'Deux filtres suffisent à éteindre, mais avec des axes perpendiculaires.'),
      F('il pense qu’un filtre polarisant n’arrête jamais de lumière', 'Un filtre arrête bien une partie de la lumière naturelle.'),
      V('pour éteindre, les axes doivent être perpendiculaires', 'Parallèles, ils laissent passer la même direction : pas d’extinction.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const m180 = a => ((a % 180) + 180) % 180;
export const POL_SAPP = [
  {
    id: 'pol-sapp-extinction', schema: () => ({ type: 'polSchema', type2: 'filtres' }), domaine: DOM, titre: 'Éteindre la lumière avec un analyseur', noms: ['Angle de l’axe de l’analyseur pour l’extinction', 'Rotation de l’analyseur à effectuer'],
    gen: () => { const th = tire([20, 35, 50, 65, 110, 125, 140, 155]), ext = m180(th + 90), A0 = m180(ext - tire([30, 45, 60, 75, 100])), W = tire([40, 60, 100]); return { th, ext, A0, W, rot: m180(ext - A0) }; },
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.th}°`, 'Direction de polarisation de la lumière', p.th, '°'), A0: tok(`${p.A0}°`, 'Angle actuel de l’axe de l’analyseur', p.A0, '°'), W: tok(`${p.W} W`, 'Puissance de la lampe', p.W, 'W'),
      };
      return q === 0
        ? { tokens, derivees: ['axe de l’analyseur = direction de polarisation + 90°'], texte: ['Une lumière est polarisée rectilignement dans la direction ', T('th'), ' (angle mesuré depuis la verticale). Elle est émise par une lampe de ', T('W'), '. Pour l’éteindre avec un analyseur, quel angle doit avoir son axe ?'], utiles: ['th'],
          raisons: { W: 'La puissance de la lampe ne change pas la direction qui éteint la lumière.' }, cherche: { bonne: 'L’angle de l’axe de l’analyseur qui éteint la lumière', faux: ['L’angle de polarisation de la lumière', 'La puissance transmise par l’analyseur', 'L’angle entre le polariseur et la lampe'] }, manque: null, solution: { txt: 'θ + 90°', val: p.ext, u: 'degrés' } }
        : { tokens, derivees: ['rotation = axe d’extinction − axe actuel'], texte: ['Une lumière polarisée rectilignement dans la direction ', T('th'), ' traverse un analyseur dont l’axe est à ', T('A0'), '. La lampe fait ', T('W'), '. De combien de degrés faut-il tourner l’analyseur (dans le sens des aiguilles d’une montre) pour éteindre la lumière ?'], utiles: ['th', 'A0'],
          raisons: { W: 'La puissance de la lampe n’intervient pas dans la rotation à faire.' }, cherche: { bonne: 'La rotation de l’analyseur à effectuer pour l’extinction', faux: ['L’angle final de l’axe de l’analyseur', 'La direction de polarisation de la lumière', 'L’angle entre la lumière et la lampe'] }, manque: null, solution: { txt: '(θ + 90°) − axe actuel', val: p.rot, u: 'degrés' } };
    }),
  },
  {
    id: 'pol-sapp-malus', schema: () => ({ type: 'polSchema', type2: 'filtres' }), domaine: DOM, titre: 'Intensité transmise par un analyseur (pour aller plus loin : loi de Malus)', noms: ['Angle entre la polarisation et l’axe de l’analyseur', 'Intensité transmise par l’analyseur'],
    gen: () => { const th = tire([0, 10, 20]), phi = tire([20, 30, 40, 50, 60, 70]), I0 = tire([40, 60, 80, 100]), lam = tire([532, 589, 633]); return { th, phi, A: th + phi, I0, lam, It: I0 * Math.cos(phi * Math.PI / 180) ** 2 }; },
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.th}°`, 'Direction de polarisation de la lumière', p.th, '°'), A: tok(`${p.A}°`, 'Angle de l’axe de l’analyseur', p.A, '°'), I0: tok(`${p.I0} mW`, 'Puissance de la lumière polarisée', p.I0, 'mW'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'),
      };
      return q === 0
        ? { tokens, derivees: ['φ = angle de l’axe − direction de polarisation'], texte: ['Une lumière de longueur d’onde ', T('lam'), ' est polarisée rectilignement dans la direction ', T('th'), '. Elle arrive sur un analyseur dont l’axe est à ', T('A'), '. Quel est l’angle φ entre la polarisation et l’axe ?'], utiles: ['th', 'A'],
          raisons: { lam: 'La longueur d’onde ne change pas l’angle entre les deux directions.' }, cherche: { bonne: 'L’angle entre la direction de polarisation et l’axe de l’analyseur', faux: ['L’intensité transmise par l’analyseur', 'L’angle d’extinction', 'La direction de polarisation de la lumière transmise'] }, manque: null, solution: { txt: 'A − θ', val: p.phi, u: '°' } }
        : { tokens, derivees: ['I = I₀ cos² φ'], texte: ['Une lumière polarisée rectilignement dans la direction ', T('th'), ', de puissance ', T('I0'), ', arrive sur un analyseur dont l’axe est à ', T('A'), '. La longueur d’onde est ', T('lam'), '. Quelle puissance l’analyseur laisse-t-il passer ?'], utiles: ['th', 'A', 'I0'],
          raisons: { lam: 'La longueur d’onde n’intervient pas dans la loi de Malus.' }, cherche: { bonne: 'La puissance transmise par l’analyseur', faux: ['L’angle entre la polarisation et l’axe', 'La puissance de la lumière avant l’analyseur', 'La puissance absorbée par le polariseur'] }, manque: null, solution: { txt: 'I₀ cos²(A − θ)', val: p.It, u: 'mW' } };
    }),
  },
];
