// Exercices ANA, VAL et S'APP de la simulation 344 « Polariseur et analyseur » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : pol-.
// Capacités visées (jamais affichées) : prévoir l’effet d’un polariseur sur la lumière naturelle et sur une onde polarisée rectilignement ; associer la direction de polarisation au champ électrique ; citer des exemples d’ondes partiellement polarisées.
// La loi de Malus est hors programme : les exercices qui l’utilisent portent « pour aller plus loin » dans leur titre.
const DOM = 'Polariseur et analyseur';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const POL_ANA = [
  { id: 'pol-ana-naturelle', schema: { type: 'polSchema', type2: 'naturelle' }, domaine: DOM, titre: 'Ajouter un polariseur devant une lampe',
    enonce: 'Une lampe ordinaire éclaire un écran avec de la lumière naturelle. On ajoute un seul polariseur entre la lampe et l’écran.', q: 'Comment est la lumière qui arrive sur l’écran ?', options: [
      F('toujours naturelle, mais plus faible', 'Le polariseur ne laisse passer qu’une seule direction de vibration : la lumière n’est plus naturelle.'),
      V('polarisée rectilignement, dans la direction de l’axe', 'Une seule direction de polarisation subsiste : celle de l’axe du polariseur.'),
      F('éteinte, car le polariseur arrête la lumière naturelle', 'Un polariseur laisse toujours passer une partie de la lumière naturelle.'),
      F('polarisée dans toutes les directions à la fois', 'C’est le contraire : toutes les directions à la fois, c’est la lumière naturelle.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le polariseur ne garde que la direction de son axe parmi toutes celles de la lumière naturelle', 'La lumière naturelle contient toutes les directions de vibration : le polariseur en sélectionne une seule.'),
      F('le polariseur fait tourner la direction de vibration de la lumière jusqu’à celle de son axe, sans perte', 'Un polariseur ne fait pas tourner la vibration : il arrête les directions qui ne sont pas celle de son axe.'),
      F('le polariseur absorbe toute lumière qui n’est pas déjà polarisée', 'La lumière naturelle contient la direction de l’axe : cette part-là passe, elle n’est pas absorbée.'),
    ] } },
  { id: 'pol-ana-paralleles', schema: { type: 'polSchema', type2: 'filtres' }, domaine: DOM, titre: 'Polariseur et analyseur parallèles',
    enonce: 'Une lumière naturelle traverse un polariseur. On ajoute ensuite un analyseur dont l’axe est dans la même direction que celui du polariseur.', q: 'Que fait l’analyseur à la lumière qui sort du polariseur ?', options: [
      F('il l’éteint complètement', 'L’extinction demande des axes perpendiculaires, pas parallèles.'),
      F('il tourne sa direction de polarisation de 90°', 'Un analyseur ne fait pas tourner la polarisation : il ne laisse passer que sa direction.'),
      V('il la laisse passer sans la changer', 'La lumière est déjà polarisée dans la direction de l’axe de l’analyseur : rien n’est arrêté.'),
      F('il la rend de nouveau naturelle', 'Un filtre polarisant ne peut que garder une direction ; il ne rend jamais la lumière naturelle.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la lumière qui sort du polariseur vibre déjà dans la direction de l’axe de l’analyseur', 'La direction qu’il laisse passer est justement celle de la lumière qu’il reçoit.'),
      F('un second filtre retire toujours la moitié de la lumière qu’il reçoit, quelle que soit son axe', 'La moitié est retirée quand la lumière est naturelle ; ici elle est déjà polarisée dans la bonne direction.'),
      F('deux filtres polarisants l’un derrière l’autre éteignent toujours la lumière reçue', 'L’extinction dépend de l’angle entre les axes : avec des axes parallèles, la lumière passe.'),
    ] } },
  { id: 'pol-ana-croises', schema: { type: 'polSchema', type2: 'filtres' }, domaine: DOM, titre: 'Polariseur et analyseur croisés',
    enonce: 'Une lumière naturelle traverse un polariseur. On ajoute derrière lui un analyseur dont l’axe est perpendiculaire à celui du polariseur.', q: 'Que voit-on sur l’écran ?', options: [
      F('la moitié de la lumière de la lampe', 'La lumière naturelle n’en laisse passer que la moitié au premier filtre, mais le second filtre arrête le reste.'),
      F('une lumière naturelle, mais plus faible', 'Après le polariseur, la lumière est polarisée : elle n’est plus naturelle.'),
      F('toute la lumière de la lampe', 'Le polariseur seul en arrête déjà une partie.'),
      V('plus de lumière : c’est l’extinction', 'La direction laissée passer par le polariseur est arrêtée par l’analyseur perpendiculaire.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la direction de la lumière qui sort du polariseur est perpendiculaire à l’axe de l’analyseur', 'L’analyseur ne laisse passer que sa propre direction : il n’y a plus rien à transmettre.'),
      F('l’analyseur ne peut arrêter que la moitié de la lumière qu’il reçoit, jamais plus', 'La moitié, c’est ce que perd la lumière naturelle au premier filtre ; ici la lumière polarisée est entièrement arrêtée.'),
      F('l’analyseur perpendiculaire fait tourner la lumière de 90°, ce qui l’éteint complètement', 'Un analyseur ne fait pas tourner la polarisation : il arrête ou laisse passer.'),
    ] } },
  { id: 'pol-ana-analyseur', schema: { type: 'polSchema', type2: 'naturelle' }, domaine: DOM, titre: 'Tourner un seul filtre devant une lampe',
    enonce: 'On observe une lampe ordinaire à travers un seul filtre polarisant, dont on change l’orientation en le faisant tourner sur lui-même.', q: 'Que remarque-t-on sur la lumière reçue ?', options: [
      F('elle s’éteint quand le filtre est vertical', 'Avec de la lumière naturelle, aucune orientation du filtre n’éteint la lumière.'),
      V('elle ne change pas quand on tourne le filtre', 'La lumière naturelle contient toutes les directions : le filtre en garde toujours autant, quelle que soit son orientation.'),
      F('elle s’éteint puis revient, deux fois par tour', 'Cela n’arrive que si la lumière est déjà polarisée.'),
      F('elle devient de plus en plus forte', 'Un filtre polarisant ne peut pas augmenter la quantité de lumière.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la lumière naturelle contient toutes les directions en parts égales : une direction passe toujours', 'Quelle que soit l’orientation du filtre, il garde la même part de la lumière.'),
      F('le filtre arrête une direction précise, qu’il retrouve à chaque demi-tour de rotation', 'Cela décrit une lumière déjà polarisée, où une direction domine ; la lumière naturelle les contient toutes.'),
      F('en tournant, le filtre fait tourner aussi la lumière qui le traverse, dans le même sens', 'Un filtre ne fait pas tourner la lumière : il sélectionne une direction.'),
    ] } },
];

export const POL_VAL = [
  P({ id: 'pol-val-soleil', schema: { type: 'polSchema', type2: 'naturelle' }, domaine: DOM, niveau: 2, titre: 'Éteindre la lumière d’une lampe avec un filtre', plausible: false,
    enonce: 'Un élève éclaire un capteur avec une lampe de bureau, qui émet de la lumière naturelle : 800 lx sans filtre. Il place un seul filtre polarisant devant le capteur et le fait tourner. Il affirme : « Quand mon filtre est horizontal, le capteur indique 0 lx. »',
    reperes: [['Éclairement d’un bureau bien éclairé', 'environ 500 lx']],
    estimation: { q: 'Avec un seul filtre polarisant, quel éclairement attend-on sur le capteur, quelle que soit l’orientation du filtre ?', aide: 'Pense à ce que contient la lumière naturelle : quelles directions de vibration ?', conclusion: 'Le capteur ne peut pas indiquer 0 lx : on attend environ 400 lx, quelle que soit l’orientation du filtre. L’affirmation n’est pas plausible.', options: [
      V('environ 400 lx, quelle que soit l’orientation du filtre', 'La lumière naturelle contient toutes les directions : un filtre en laisse passer environ la moitié, dans n’importe quelle position.'),
      F('0 lx pour une orientation précise, 800 lx pour une autre', 'C’est ce qui arrive avec une lumière déjà polarisée, pas avec une lumière naturelle.'),
      F('800 lx : le filtre ne retire rien à la lumière naturelle', 'Un filtre polarisant ne garde qu’une direction de vibration : il retire environ la moitié de la lumière naturelle.'),
    ] },
    ver: 'La lumière d’une lampe est naturelle : toutes les directions de polarisation sont présentes, donc un seul filtre n’éteint jamais la lumière, quelle que soit son orientation. Le capteur indique environ 400 lx.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il oublie que la lumière naturelle contient toutes les directions', 'Quelle que soit l’orientation du filtre, une direction passe.'),
      F('il pense qu’un filtre horizontal laisse toujours tout passer, quelle que soit la lumière', 'Un filtre ne laisse passer qu’une direction : il arrête une partie de la lumière.'),
      F('il croit que la lampe est trop lumineuse pour être éteinte par un filtre', 'Ce n’est pas une question d’éclat : c’est la nature de la lumière qui compte.'),
    ] }),
  P({ id: 'pol-val-paralleles', schema: { type: 'polSchema', type2: 'filtres' }, domaine: DOM, niveau: 2, titre: 'Deux filtres de même axe', plausible: true,
    enonce: 'Une lampe de bureau (lumière naturelle) éclaire un capteur à 600 lx sans filtre. Un élève place deux filtres polarisants, de même direction d’axe, devant le capteur et lit 290 lx. Il explique : « Le premier filtre a laissé passer environ la moitié de la lumière, soit 300 lx ; le second n’a presque rien retiré. »',
    reperes: [['Précision d’un luxmètre simple', 'environ 5 %']],
    estimation: { q: 'Avec deux filtres polarisants de même axe, quel éclairement attend-on sur le capteur ?', aide: 'Que reste-t-il de la lumière après le premier filtre ? Et que fait ensuite un filtre de même axe ?', conclusion: 'Le résultat annoncé (290 lx) correspond à l’ordre de grandeur attendu (environ 300 lx) : il est plausible.', options: [
      V('environ 300 lx', 'Le premier filtre garde environ la moitié de la lumière naturelle ; le second, de même axe, laisse passer ce qui reste.'),
      F('0 lx : deux filtres éteignent toujours la lumière', 'L’extinction demande des axes perpendiculaires, pas des axes parallèles.'),
      F('environ 150 lx : chaque filtre retire la moitié de la lumière', 'Seul le premier filtre retire la moitié : la lumière qui arrive sur le second est déjà polarisée dans son axe.'),
    ] },
    ver: 'La lumière naturelle perd environ la moitié de son éclairement au premier filtre (300 lx). Le second filtre a le même axe : la lumière qu’il reçoit est déjà polarisée dans cette direction, elle passe presque entièrement. 290 lx est cohérent.',
    q2: 'Quelle propriété justifie que le second filtre ne retire presque rien ?',
    options: [
      V('la lumière reçue vibre déjà dans la direction de l’axe du second filtre', 'Le second filtre ne laisse passer que sa direction : c’est celle de la lumière qu’il reçoit.'),
      F('un filtre polarisant laisse toujours passer la moitié de la lumière qu’il reçoit', 'C’est vrai pour la lumière naturelle seulement ; une lumière polarisée dans l’axe passe entièrement.'),
      F('le second filtre rend la lumière naturelle, ce qui compense la perte du premier', 'Un filtre polarisant ne rend jamais la lumière naturelle.'),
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
    id: 'pol-sapp-extinction', masquees: [0, 1], schema: () => ({ type: 'polSchema', type2: 'filtres' }), domaine: DOM, titre: 'Éteindre la lumière avec un analyseur', noms: ['Angle de l’axe de l’analyseur pour l’extinction', 'Rotation de l’analyseur à effectuer'],
    gen: () => { const th = tire([20, 35, 50, 65, 110, 125, 140, 155]), ext = m180(th + 90), A0 = m180(ext - tire([30, 45, 60, 75, 100])), W = tire([40, 60, 100]), lam = tire([532, 589, 633]); return { th, ext, A0, W, lam, rot: m180(ext - A0) }; },
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.th}°`, 'Direction de polarisation de la lumière', p.th, '°'), A0: tok(`${p.A0}°`, 'Angle actuel de l’axe de l’analyseur', p.A0, '°'), W: tok(`${p.W} W`, 'Puissance de la lampe', p.W, 'W'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'),
      };
      return q === 0
        ? { tokens, derivees: ['axe de l’analyseur = direction de polarisation + 90°'], texte: ['Une lumière est polarisée rectilignement dans la direction ', T('th'), ' (angle mesuré depuis la verticale). Elle est émise par une lampe de ', T('W'), '. Un analyseur a son axe à ', T('A0'), '. Pour éteindre la lumière avec cet analyseur, quel angle doit avoir son axe ?'], utiles: ['th'],
          raisons: { W: 'La puissance de la lampe ne change pas la direction qui éteint la lumière.', A0: 'L’angle actuel de l’axe n’est qu’une position de départ : l’angle qui éteint la lumière ne dépend que de la direction de polarisation.' }, cherche: { bonne: 'L’angle de l’axe de l’analyseur qui éteint la lumière', faux: ['L’angle de polarisation de la lumière', 'La puissance transmise par l’analyseur', 'L’angle entre le polariseur et la lampe'] }, manque: null, solution: { txt: 'θ + 90°', val: p.ext, u: 'degrés' } }
        : { tokens, derivees: ['rotation = axe d’extinction − axe actuel'], texte: ['Une lumière polarisée rectilignement dans la direction ', T('th'), ' traverse un analyseur dont l’axe est à ', T('A0'), '. La lampe fait ', T('W'), ' et sa lumière a pour longueur d’onde ', T('lam'), '. De combien de degrés faut-il tourner l’analyseur (dans le sens des aiguilles d’une montre) pour éteindre la lumière ?'], utiles: ['th', 'A0'],
          raisons: { W: 'La puissance de la lampe n’intervient pas dans la rotation à faire.', lam: 'La longueur d’onde ne change pas la direction qui éteint la lumière.' }, cherche: { bonne: 'La rotation de l’analyseur à effectuer pour l’extinction', faux: ['L’angle final de l’axe de l’analyseur', 'La direction de polarisation de la lumière', 'L’angle entre la lumière et la lampe'] }, manque: null, solution: { txt: '(θ + 90°) − axe actuel', val: p.rot, u: 'degrés' } };
    }),
  },
  {
    id: 'pol-sapp-malus', schema: () => ({ type: 'polSchema', type2: 'filtres' }), domaine: DOM, titre: 'Intensité transmise par un analyseur (pour aller plus loin : loi de Malus)', noms: ['Angle entre la polarisation et l’axe de l’analyseur', 'Intensité transmise par l’analyseur'],
    gen: () => { const th = tire([0, 10, 20]), phi = tire([20, 30, 40, 50, 60, 70]), I0 = tire([40, 60, 80, 100]), lam = tire([532, 589, 633]), d = tire([2, 3, 5]); return { th, phi, A: th + phi, I0, lam, d, It: I0 * Math.cos(phi * Math.PI / 180) ** 2 }; },
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.th}°`, 'Direction de polarisation de la lumière', p.th, '°'), A: tok(`${p.A}°`, 'Angle de l’axe de l’analyseur', p.A, '°'), I0: tok(`${p.I0} mW`, 'Puissance de la lumière polarisée', p.I0, 'mW'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'), d: tok(`${p.d} mm`, 'Diamètre du faisceau', p.d, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['φ = angle de l’axe − direction de polarisation'], texte: ['Une lumière de longueur d’onde ', T('lam'), ' est polarisée rectilignement dans la direction ', T('th'), '. Elle arrive, avec une puissance de ', T('I0'), ', sur un analyseur dont l’axe est à ', T('A'), '. Quel est l’angle φ entre la polarisation et l’axe ?'], utiles: ['th', 'A'],
          raisons: { lam: 'La longueur d’onde ne change pas l’angle entre les deux directions.', I0: 'La puissance de la lumière ne change pas l’angle entre les deux directions.' }, cherche: { bonne: 'L’angle entre la direction de polarisation et l’axe de l’analyseur', faux: ['L’intensité transmise par l’analyseur', 'L’angle d’extinction', 'La direction de polarisation de la lumière transmise'] }, manque: null, solution: { txt: 'A − θ', val: p.phi, u: '°' } }
        : { tokens, derivees: ['I = I₀ cos² φ'], texte: ['Une lumière polarisée rectilignement dans la direction ', T('th'), ', de puissance ', T('I0'), ', arrive sur un analyseur dont l’axe est à ', T('A'), '. La longueur d’onde est ', T('lam'), ' et le diamètre du faisceau ', T('d'), '. Quelle puissance l’analyseur laisse-t-il passer ?'], utiles: ['th', 'A', 'I0'],
          raisons: { lam: 'La longueur d’onde n’intervient pas dans la loi de Malus.', d: 'Le diamètre du faisceau ne change pas la part de puissance transmise.' }, cherche: { bonne: 'La puissance transmise par l’analyseur', faux: ['L’angle entre la polarisation et l’axe', 'La puissance de la lumière avant l’analyseur', 'La puissance absorbée par le polariseur'] }, manque: null, solution: { txt: 'I₀ cos²(A − θ)', val: p.It, u: 'mW' } };
    }),
  },
];
