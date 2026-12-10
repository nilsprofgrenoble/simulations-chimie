// Exercices ANA, VAL et S'APP de la simulation 345 « Afficheur à cristaux liquides » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : lcd-.
// Capacités visées (jamais affichées) : expliquer le principe d’un afficheur à cristaux liquides ; décrire le rôle de chaque couche (polariseur, cristal liquide, analyseur, électrodes) ; prévoir l’état clair ou sombre d’une zone selon la tension.
const DOM = 'Afficheur à cristaux liquides';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const LCD_ANA = [
  { id: 'lcd-ana-tension', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Effet de la tension sur le cristal liquide',
    enonce: 'Une cellule de cristal liquide, sans tension, fait tourner de 90° la direction de polarisation d’une lumière polarisée. On change la tension appliquée entre les deux électrodes : on passe de 0 V à 5 V.', q: 'Que devient la direction de polarisation de la lumière à la sortie de la cellule ?', options: [
      F('elle tourne de 180° : la rotation est doublée', 'C’est l’inverse : la tension détruit l’hélice, elle n’ajoute pas de rotation.'),
      V('elle n’est plus tournée : elle reste celle de l’entrée', 'Les molécules s’alignent : sans hélice, la lumière traverse la cellule sans changer de direction de polarisation.'),
      F('elle tourne encore de 90°, exactement comme sans tension', 'C’est ce qui se passe sans tension, quand l’hélice est présente.'),
      F('la cellule absorbe toute la lumière qui la traverse', 'La lumière traverse bien la cellule : seule sa direction de polarisation est en jeu.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la tension aligne les molécules : l’hélice disparaît et ne guide plus la polarisation', 'Sans hélice, plus rien ne fait tourner la direction de polarisation.'),
      F('la tension apporte de l’énergie à la lumière, dont la polarisation tourne alors davantage', 'La tension agit sur les molécules du cristal, pas sur l’énergie de la lumière.'),
      F('la tension rend le cristal opaque : il absorbe la lumière', 'Le cristal liquide reste transparent : c’est l’analyseur, placé derrière, qui arrête ou laisse passer la lumière.'),
    ] } },
  { id: 'lcd-ana-sans-tension', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Filtres croisés : de « sans tension » à « sous tension »',
    enonce: 'Dans un afficheur, le polariseur et l’analyseur ont des axes perpendiculaires (filtres croisés). Une zone, d’abord sans tension, passe à l’état « sous tension ».', q: 'Comment l’aspect de cette zone évolue-t-il ?', options: [
      V('de claire à sombre', 'Sans tension, le cristal tourne la polarisation de 90° et la lumière passe l’analyseur ; sous tension, elle n’est plus tournée et l’analyseur l’arrête.'),
      F('de sombre à claire, car des filtres croisés éteignent la lumière', 'Des filtres croisés éteindraient la lumière sans cristal ; ici, c’est sans tension que le cristal tourne la polarisation et rend la zone claire.'),
      F('elle reste claire', 'Sous tension, la lumière n’est plus tournée : elle est perpendiculaire à l’axe de l’analyseur et s’éteint.'),
      F('elle devient colorée', 'Un afficheur à deux filtres ne colore pas la lumière : la zone est claire ou sombre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sans tension, la lumière tournée de 90° est parallèle à l’analyseur ; sous tension, perpendiculaire', 'C’est la position de la direction de polarisation par rapport à l’axe de l’analyseur qui décide.'),
      F('les filtres sont croisés : ils éteignent la lumière, qu’il y ait une tension ou non', 'Les filtres croisés éteignent la lumière seulement si rien ne tourne sa polarisation entre eux.'),
      F('la tension fournit de la lumière supplémentaire qui rend la zone sombre, par interférence', 'Une tension ne fournit pas de lumière, et ce n’est pas un ajout de lumière qui rendrait une zone sombre.'),
    ] } },
  { id: 'lcd-ana-paralleles', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Filtres parallèles : de « sans tension » à « sous tension »',
    enonce: 'Dans un autre afficheur, le polariseur et l’analyseur ont le même axe (filtres parallèles). Une zone, d’abord sans tension, passe à l’état « sous tension ».', q: 'Comment l’aspect de cette zone évolue-t-il ?', options: [
      F('de claire à sombre, comme avec des filtres croisés', 'Avec des filtres parallèles, c’est l’inverse de l’afficheur à filtres croisés.'),
      F('elle reste sombre, car la tension ne change pas les filtres', 'La tension change la direction de la lumière à la sortie du cristal : l’aspect de la zone change donc.'),
      F('elle reste claire, car les filtres sont parallèles', 'Sans tension, la polarisation est tournée de 90° et l’analyseur parallèle l’arrête : la zone est sombre au départ.'),
      V('de sombre à claire', 'Sans tension, la polarisation tourne de 90° et devient perpendiculaire à l’axe de l’analyseur : zone sombre. Sous tension, plus de rotation : la lumière est parallèle à l’axe de l’analyseur et passe.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sans tension, la lumière tournée de 90° est perpendiculaire à l’analyseur ; sous tension, parallèle', 'Avec des filtres parallèles, c’est l’absence de rotation qui laisse passer la lumière.'),
      F('des filtres parallèles laissent toujours passer la lumière, qu’il y ait une tension ou non', 'Des filtres parallèles laissent passer la lumière seulement si rien ne la fait tourner entre eux : sans tension, le cristal la tourne de 90°.'),
      F('c’est la tension qui fait tourner la polarisation de 90°, pas la structure en hélice', 'C’est l’inverse : le cristal tourne la polarisation sans tension, et la tension supprime cette rotation.'),
    ] } },
];

export const LCD_VAL = [
  P({ id: 'lcd-val-sans', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, niveau: 2, titre: 'Rendre un segment sombre', plausible: true,
    enonce: 'Un élève étudie un afficheur à filtres croisés. Il mesure la lumière derrière un segment : 120 lx sans tension, 2 lx sous 5 V. Il affirme : « Sous tension, le segment est sombre : le cristal ne tourne plus la polarisation. »',
    reperes: [['Éclairement d’une pièce sombre', 'quelques lx']],
    estimation: { q: 'Pour un afficheur à filtres croisés, quel éclairement attend-on derrière un segment sous tension, par rapport à un segment sans tension ?', aide: 'Sous tension, que devient la direction de polarisation à la sortie du cristal ? Que fait alors l’analyseur ?', conclusion: 'Le résultat annoncé (2 lx contre 120 lx) correspond à ce qu’on attend : presque plus de lumière sous tension. Il est plausible.', options: [
      V('presque nul : l’analyseur arrête la lumière', 'Sous tension, la polarisation n’est plus tournée : elle est perpendiculaire à l’axe de l’analyseur, qui l’arrête.'),
      F('à peu près le même que sans tension', 'La tension modifie la rotation de la polarisation : l’analyseur ne laisse plus passer la même lumière.'),
      F('plus grand : la tension ajoute de la lumière', 'Une tension ne produit pas de lumière : le cristal liquide ne fait que modifier la direction de polarisation.'),
    ] },
    ver: 'Avec des filtres croisés, un segment sans tension est clair : l’hélice tourne la polarisation de 90° et la lumière passe. Sous tension, l’hélice disparaît, la lumière est arrêtée par l’analyseur : 2 lx contre 120 lx est cohérent.',
    q2: 'Quelle propriété justifie cette mesure ?',
    options: [
      V('sous tension, plus de rotation : la lumière est perpendiculaire à l’axe de l’analyseur', 'L’analyseur arrête cette direction : le segment devient sombre.'),
      F('des filtres croisés éteignent toujours la lumière, quelle que soit la valeur de la tension appliquée', 'Sans tension, le cristal tourne la polarisation de 90° : la lumière passe, le segment est clair.'),
      F('sous tension, le cristal liquide absorbe la lumière', 'Le cristal reste transparent : c’est l’analyseur qui arrête la lumière.'),
    ] }),
  P({ id: 'lcd-val-lampe', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, niveau: 2, titre: 'Qui produit la lumière de l’afficheur ?', plausible: false,
    enonce: 'Dans une pièce sombre, un afficheur à cristaux liquides éclaire un capteur à 100 lx, rétroéclairage allumé. Un élève affirme : « Si je coupe le rétroéclairage, le capteur indiquera encore environ 100 lx, car c’est le cristal liquide qui produit la lumière qu’on voit. »',
    reperes: [['Éclairement d’une pièce sombre', 'quelques lx']],
    estimation: { q: 'Une fois le rétroéclairage coupé, quel éclairement attend-on devant l’afficheur ?', aide: 'Un cristal liquide est-il une source de lumière, ou un système qui modifie une lumière qu’il reçoit ?', conclusion: 'On attend un éclairement presque nul : le cristal ne produit pas de lumière. Le résultat annoncé (environ 100 lx) n’est pas plausible.', options: [
      V('presque nul, de l’ordre de quelques lx', 'Sans source de lumière, rien n’est transmis : le cristal liquide ne fait que modifier la lumière qu’il reçoit.'),
      F('encore environ 100 lx : le cristal produit sa propre lumière', 'Un cristal liquide n’émet aucune lumière : sans rétroéclairage, la pièce sombre reste sombre.'),
      F('environ 50 lx : le cristal produit la moitié de la lumière', 'Aucune part de la lumière n’est produite par le cristal : elle vient entièrement du rétroéclairage.'),
    ] },
    ver: 'Le cristal liquide ne produit aucune lumière. Il modifie la direction de polarisation de la lumière du rétroéclairage : avec l’analyseur, il laisse passer ou arrête cette lumière. Sans rétroéclairage, aucune tension ne fait apparaître de lumière.',
    q2: 'Quelle est l’erreur de l’élève sur le rôle du cristal liquide ?',
    options: [
      F('il croit que le cristal amplifie la lumière émise par le rétroéclairage', 'Un cristal liquide ne peut pas amplifier la lumière.'),
      V('il oublie que le cristal fait seulement tourner (ou non) la polarisation', 'Avec l’analyseur, cela décide si la zone est claire ou sombre.'),
      F('il confond le cristal avec un polariseur de la lumière naturelle de la pièce', 'C’est le rôle du polariseur, pas du cristal liquide.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const m180 = a => ((a % 180) + 180) % 180;
const ecart = (a, b) => { const d = m180(a - b); return Math.min(d, 180 - d); };
const NSEG = { 0: 6, 1: 2, 2: 5, 3: 5, 4: 4, 5: 5, 7: 3 };
export const LCD_SAPP = [
  {
    id: 'lcd-sapp-rotation', schema: () => ({ type: 'lcdSchema', type2: 'pixel' }), domaine: DOM, titre: 'Direction de la lumière à la sortie du cristal liquide', noms: ['Direction de polarisation à la sortie de la cellule', 'Écart avec l’axe de l’analyseur'],
    gen: () => { const Pp = tire([10, 20, 30, 40, 50, 60, 70]), sortie = m180(Pp + 90), A = m180(sortie + tire([-40, -30, -20, 20, 30, 40])); return { P: Pp, sortie, A, e: tire([4, 5, 6]), lam: tire([532, 589, 633]), ec: ecart(sortie, A) }; },
    build: epure((p, q) => {
      const tokens = {
        P: tok(`${p.P}°`, 'Axe du polariseur', p.P, '°'), A: tok(`${p.A}°`, 'Axe de l’analyseur', p.A, '°'), e: tok(`${p.e} µm`, 'Épaisseur de la couche de cristal liquide', p.e, 'µm'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'),
      };
      return q === 0
        ? { tokens, derivees: ['direction de sortie = axe du polariseur + 90°'], texte: ['La lumière d’un rétroéclairage traverse un polariseur dont l’axe est à ', T('P'), ', puis une couche de cristal liquide en hélice de ', T('e'), ' d’épaisseur, sans tension. La longueur d’onde est ', T('lam'), '. Quelle est la direction de polarisation de la lumière à la sortie de la couche ?'], utiles: ['P'],
          raisons: { e: 'L’épaisseur est choisie pour que la rotation soit exactement de 90° : elle ne change pas la direction de sortie.', lam: 'Dans ce modèle, la longueur d’onde ne change pas la rotation de 90°.' }, cherche: { bonne: 'La direction de polarisation à la sortie du cristal liquide', faux: ['L’axe du polariseur', 'L’angle d’extinction de l’analyseur', 'L’épaisseur de la couche de cristal'] }, manque: null, solution: { txt: 'axe du polariseur + 90°', val: p.sortie, u: 'degrés' } }
        : { tokens, derivees: ['écart = |direction de sortie − axe de l’analyseur|'], texte: ['Un polariseur d’axe ', T('P'), ' est suivi d’une couche de cristal liquide en hélice de ', T('e'), ' d’épaisseur, sans tension, puis d’un analyseur dont l’axe est à ', T('A'), '. La longueur d’onde est ', T('lam'), '. Quel est l’écart entre la direction de la lumière sortant du cristal et l’axe de l’analyseur ?'], utiles: ['P', 'A'],
          raisons: { e: 'L’épaisseur n’intervient pas : on sait déjà que la rotation vaut 90°.', lam: 'La longueur d’onde ne change pas l’écart entre les deux directions.' }, cherche: { bonne: 'L’écart angulaire entre la lumière sortant du cristal et l’axe de l’analyseur', faux: ['La direction de polarisation après le polariseur', 'L’angle de rotation dans le cristal', 'La puissance de la lumière transmise'] }, manque: null, solution: { txt: '|(axe du polariseur + 90°) − axe de l’analyseur|', val: p.ec, u: 'degrés' } };
    }),
  },
  {
    id: 'lcd-sapp-segments', masquees: [0, 1], schema: () => ({ type: 'lcdSchema', type2: 'segments' }), domaine: DOM, titre: 'Segments sous tension pour écrire un chiffre', noms: ['Nombre de segments sous tension', 'Nombre de segments sans tension'],
    gen: () => { const d = tire([0, 1, 2, 3, 4, 5, 7]); return { d, n: NSEG[d], N: 7, U: tire([3, 5, 12]), f: tire([50, 60, 100]) }; },
    build: epure((p, q) => {
      const tokens = {
        d: tok(`${p.d}`, 'Chiffre à afficher', p.d, ''), N: tok(`${p.N} segments`, 'Nombre de segments de l’afficheur', p.N, ''), U: tok(`${p.U} V`, 'Tension appliquée à un segment actif', p.U, 'V'), f: tok(`${p.f} Hz`, 'Fréquence de rafraîchissement', p.f, 'Hz'),
      };
      return q === 0
        ? { tokens, derivees: ['segments sous tension = segments qui forment le chiffre'], texte: ['Un afficheur à ', T('N'), ' (filtres croisés, segments sombres sous tension) doit écrire le chiffre ', T('d'), '. Chaque segment actif reçoit ', T('U'), ', et l’image est rafraîchie à ', T('f'), '. Combien de segments faut-il mettre sous tension ?'], utiles: ['d'],
          raisons: { N: 'Le nombre total de segments ne donne pas ceux qui forment le chiffre.', U: 'La valeur de la tension ne change pas le nombre de segments à activer.', f: 'La fréquence de rafraîchissement ne change pas le nombre de segments.' }, cherche: { bonne: 'Le nombre de segments à mettre sous tension', faux: ['Le nombre total de segments de l’afficheur', 'Le nombre de segments restant clairs', 'La tension totale appliquée'] }, manque: null, solution: { txt: 'nombre de segments du chiffre', val: p.n, u: 'segments' } }
        : { tokens, derivees: ['segments sans tension = total − segments sous tension'], texte: ['Un afficheur à ', T('N'), ' (filtres croisés, segments sombres sous tension) écrit le chiffre ', T('d'), '. Chaque segment actif reçoit ', T('U'), ', et l’image est rafraîchie à ', T('f'), '. Combien de segments restent sans tension ?'], utiles: ['d', 'N'],
          raisons: { U: 'La valeur de la tension ne change pas le nombre de segments éteints.', f: 'La fréquence de rafraîchissement ne change pas ce nombre.' }, cherche: { bonne: 'Le nombre de segments sans tension', faux: ['Le nombre de segments sous tension', 'La tension totale appliquée à l’afficheur', 'Le nombre de chiffres affichés'] }, manque: null, solution: { txt: 'total − segments sous tension', val: p.N - p.n, u: 'segments' } };
    }),
  },
];
