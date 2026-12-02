// Exercices ANA, VAL et S'APP de la simulation 345 « Afficheur à cristaux liquides » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : lcd-.
// Capacités visées (jamais affichées) : expliquer le principe d’un afficheur à cristaux liquides ; décrire le rôle de chaque couche (polariseur, cristal liquide, analyseur, électrodes) ; prévoir l’état clair ou sombre d’une zone selon la tension.
const DOM = 'Afficheur à cristaux liquides';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const LCD_ANA = [
  { id: 'lcd-ana-helice', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Le cristal liquide sans tension',
    enonce: 'Une lumière polarisée rectilignement traverse une cellule de cristal liquide en hélice, sans tension appliquée.', q: 'Que fait la cellule à la direction de polarisation ?', options: [
      F('elle l’éteint complètement', 'Le cristal liquide ne supprime pas la lumière : il change seulement sa direction de polarisation.'),
      F('elle ne la modifie pas du tout', 'C’est ce qui se passe sous tension, quand l’hélice disparaît.'),
      V('elle la fait tourner de 90°', 'La lumière suit l’hélice des molécules : sa direction de polarisation tourne de 90° d’une plaque à l’autre.'),
      F('elle rend la lumière naturelle', 'La lumière reste polarisée : seule sa direction change.'),
    ] },
  { id: 'lcd-ana-tension', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Effet de la tension sur le cristal liquide',
    enonce: 'On applique une tension entre les deux électrodes d’une cellule de cristal liquide.', q: 'Que se passe-t-il dans la cellule ?', options: [
      F('les molécules s’enroulent davantage en hélice, avec plus de rotation', 'C’est l’inverse : le champ électrique détruit l’hélice.'),
      V('les molécules s’alignent : plus de rotation', 'Sans hélice, la lumière traverse la cellule sans changer de direction de polarisation.'),
      F('la cellule produit de la lumière', 'Le cristal liquide ne fabrique pas de lumière : il module celle du rétroéclairage.'),
      F('la cellule absorbe toute la lumière qui la traverse', 'La lumière traverse bien la cellule : seule sa polarisation est en jeu.'),
    ] },
  { id: 'lcd-ana-sans-tension', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Zone sans tension, filtres croisés',
    enonce: 'Dans un afficheur, le polariseur et l’analyseur ont des axes perpendiculaires (filtres croisés). Une zone n’est pas sous tension.', q: 'Comment apparaît cette zone ?', options: [
      V('claire', 'Le cristal tourne la polarisation de 90° : la lumière est alors parallèle à l’axe de l’analyseur et passe.'),
      F('sombre, car les filtres sont croisés', 'Sans cristal, les filtres croisés éteindraient la lumière ; mais ici le cristal tourne la polarisation de 90°.'),
      F('colorée', 'Un afficheur à deux filtres ne colore pas la lumière : la zone est claire ou sombre.'),
      F('à moitié sombre', 'Avec une rotation de 90°, la lumière passe entièrement : la zone est claire.'),
    ] },
  { id: 'lcd-ana-paralleles', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, titre: 'Zone sans tension, filtres parallèles',
    enonce: 'Dans un autre afficheur, le polariseur et l’analyseur ont le même axe (filtres parallèles). Une zone n’est pas sous tension.', q: 'Comment apparaît cette zone ?', options: [
      F('claire, comme avec des filtres croisés', 'Avec des filtres parallèles, c’est l’inverse de l’afficheur à filtres croisés.'),
      F('claire seulement si on augmente la tension', 'Sans tension, la rotation de 90° est là : elle suffit à décider.'),
      F('la même que sous tension', 'Sous tension, la zone est claire avec des filtres parallèles : les deux cas sont opposés.'),
      V('sombre', 'La polarisation tourne de 90° dans le cristal : elle devient perpendiculaire à l’axe de l’analyseur, donc éteinte.'),
    ] },
];

export const LCD_VAL = [
  P({ id: 'lcd-val-sans', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, niveau: 2, titre: 'Rendre un segment sombre', plausible: false,
    enonce: 'Un élève étudie un afficheur à filtres croisés. Il affirme : « Pour rendre un segment sombre, il suffit de ne lui appliquer aucune tension. »',
    reperes: [['Filtres', 'croisés'], ['Segment', 'sans tension'], ['Affirmation', 'le segment est sombre']],
    ver: 'Avec des filtres croisés, un segment sans tension est clair : l’hélice tourne la polarisation de 90° et la lumière passe. Il faut appliquer une tension pour le rendre sombre.',
    q2: 'Pourquoi l’affirmation est-elle fausse ?',
    options: [
      V('sans tension, la lumière passe', 'L’hélice tourne la polarisation de 90° : le segment sans tension est donc clair.'),
      F('sans tension, il n’y a pas de lumière du tout dans tout l’afficheur', 'Le rétroéclairage éclaire toujours l’afficheur, avec ou sans tension.'),
      F('des filtres croisés laissent toujours passer toute la lumière', 'Sans cristal, des filtres croisés éteignent la lumière ; ici c’est le cristal qui change la situation.'),
    ] }),
  P({ id: 'lcd-val-lampe', schema: { type: 'lcdSchema', type2: 'pixel' }, domaine: DOM, niveau: 2, titre: 'Qui produit la lumière de l’afficheur ?', plausible: false,
    enonce: 'Un élève affirme : « Dans un afficheur à cristaux liquides, c’est le cristal liquide qui produit la lumière qu’on voit ; la tension règle sa puissance. »',
    reperes: [['Couches', 'rétroéclairage, polariseur, cristal, analyseur'], ['Tension', 'appliquée au cristal']],
    ver: 'Le cristal liquide ne produit aucune lumière. Il modifie la direction de polarisation de la lumière du rétroéclairage : avec l’analyseur, il laisse passer ou arrête cette lumière.',
    q2: 'Quel est le vrai rôle du cristal liquide ?',
    options: [
      F('amplifier la lumière émise par le rétroéclairage', 'Un cristal liquide ne peut pas amplifier la lumière.'),
      V('faire tourner (ou non) la polarisation', 'Avec l’analyseur, cela décide si la zone est claire ou sombre.'),
      F('polariser la lumière naturelle de la pièce', 'C’est le rôle du polariseur, pas du cristal liquide.'),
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
    id: 'lcd-sapp-segments', schema: () => ({ type: 'lcdSchema', type2: 'segments' }), domaine: DOM, titre: 'Segments sous tension pour écrire un chiffre', noms: ['Nombre de segments sous tension', 'Nombre de segments sans tension'],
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
