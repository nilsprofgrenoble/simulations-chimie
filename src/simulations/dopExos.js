// Exercices ANA, VAL et S'APP de la simulation 346 « Lire un disque optique : codage et interférences » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : dop-.
// Capacités visées (jamais affichées) : expliquer le codage de l’information sur un disque optique (creux, plats, interférences des deux faisceaux réfléchis) ; exploiter le retard de propagation et la longueur d’onde dans un milieu d’indice n pour déterminer la profondeur d’un creux.
// Valeurs fictives : aucune valeur d’un disque réel.
const DOM = 'Lire un disque optique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const DOP_ANA = [
  { id: 'dop-ana-stockage', schema: { type: 'dopSchema', type2: 'piste' }, domaine: DOM, titre: 'Un creux de profondeur λm/4 sous le spot',
    enonce: 'Un spot laser, d’abord entièrement sur un plat, arrive au bord d’un creux de profondeur frac(λm|4) : il est alors à cheval sur le plat et sur le creux. Le détecteur reçoit la lumière réfléchie.', q: 'Comment le signal reçu par le détecteur change-t-il ?', options: [
      F('il augmente, car deux faisceaux réfléchis s’ajoutent', 'Les deux moitiés du faisceau ne s’ajoutent que si elles sont en phase : ici elles sont décalées d’une demi-longueur d’onde.'),
      F('il ne change pas : un creux réfléchit comme un plat', 'Le fond du creux est plus loin que le plat : la lumière qui s’y réfléchit est en retard sur l’autre moitié du faisceau.'),
      V('il chute presque à zéro, car les faisceaux s’annulent', 'Les deux moitiés du faisceau se retrouvent en opposition de phase : elles s’annulent presque (interférence destructive).'),
      F('il s’annule pour n’importe quelle profondeur du creux de la piste', 'L’annulation demande une profondeur précise, frac(λm|4) : pour d’autres profondeurs, le signal ne chute que partiellement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('2p = frac(λm|2) : les deux moitiés du faisceau sont alors en opposition de phase ; elles s’annulent', 'Un décalage d’une demi-longueur d’onde met les ondes en opposition de phase : elles s’annulent.'),
      F('la différence de chemin vaut frac(λm|4) : un quart de période de décalage ne change rien', 'Le faisceau fait un aller-retour dans le creux : la différence de chemin est 2p, soit frac(λm|2), et non p.'),
      F('le creux absorbe la lumière qui y tombe, donc le détecteur ne reçoit plus rien', 'Le fond du creux réfléchit la lumière comme le plat : c’est l’interférence qui fait chuter le signal.'),
    ] } },
  { id: 'dop-ana-retard', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, titre: 'Des creux deux fois plus profonds',
    enonce: 'Un spot laser est à cheval sur le bord d’un creux de profondeur p : une moitié du faisceau est réfléchie sur le plat, l’autre au fond du creux. On remplace le disque par un autre dont les creux sont deux fois plus profonds.', q: 'La différence de chemin entre les deux moitiés du faisceau est…', options: [
      F('inchangée', 'La différence de chemin dépend de la profondeur du creux : plus le creux est profond, plus le faisceau y fait un long trajet.'),
      V('multipliée par 2', 'Elle vaut 2p (aller-retour dans le creux) : elle est proportionnelle à p.'),
      F('multipliée par 4, comme une aire', 'Elle est proportionnelle à p, et non à p² : doubler p la double seulement.'),
      F('divisée par 2', 'Sens inversé : un creux plus profond allonge le trajet de la lumière, il ne le raccourcit pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le faisceau fait un aller-retour dans le creux : le chemin diffère de 2p, proportionnel à p', 'Si p double, 2p double aussi.'),
      F('la différence de chemin dépend de p au carré, comme une aire, donc elle est multipliée par 4', 'Un chemin se mesure en longueur : la différence de chemin est proportionnelle à p, pas à p².'),
      F('la différence de chemin ne dépend que de la longueur d’onde, pas de la profondeur', 'La profondeur du creux fixe directement le trajet supplémentaire : la longueur d’onde sert seulement à comparer ce trajet à la période de l’onde.'),
    ] } },
  { id: 'dop-ana-longueur', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, titre: 'Longueur d’onde dans un milieu transparent',
    enonce: 'Un laser de longueur d’onde 600 nm dans le vide pénètre dans un milieu transparent d’indice n = 1,5.', q: 'Comment la longueur d’onde change-t-elle quand la lumière passe du vide au milieu ?', options: [
      F('elle est plus grande, comme la célérité de la lumière', 'Dans le milieu la célérité diminue : la longueur d’onde diminue aussi.'),
      F('elle est la même, seule la fréquence change dans le milieu', 'C’est la fréquence qui ne change pas ; la longueur d’onde diminue.'),
      F('elle dépend seulement de l’épaisseur du milieu traversé', 'L’épaisseur ne change pas la longueur d’onde : c’est l’indice qui compte.'),
      V('elle est plus petite : frac(λ|n) = 400 nm dans le milieu', 'La fréquence est inchangée et la célérité est divisée par n : λm = frac(λ|n).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la fréquence reste celle de la source ; la célérité étant divisée par n, λ l’est aussi', 'λm = frac(v|f) avec v = frac(c|n) et f inchangée : λm = frac(λ|n).'),
      F('la fréquence change dans le milieu, tandis que la longueur d’onde reste celle du vide', 'C’est la source qui fixe la fréquence : elle ne change pas en entrant dans le milieu.'),
      F('la lumière ralentit dans le milieu, donc ses oscillations s’étirent et λ augmente d’autant', 'Une onde plus lente, à fréquence fixée, a des oscillations plus serrées : sa longueur d’onde diminue.'),
    ] } },
];

export const DOP_VAL = [
  P({ id: 'dop-val-profondeur', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, niveau: 2, titre: 'Un creux deux fois trop profond', plausible: false,
    enonce: 'Dans le milieu d’un disque, la longueur d’onde du laser est λm = 300 nm. Un élève affirme : « Des creux de profondeur 150 nm, soit frac(λm|2), donnent une interférence destructive : le signal est presque nul au bord d’un creux. »',
    reperes: [['Longueurs d’onde de la lumière visible', 'de 400 nm (violet) à 800 nm (rouge)']],
    estimation: { q: 'Pour que les deux moitiés du faisceau soient en opposition de phase, de quelle profondeur le creux doit-il être, à peu près ?', aide: 'La lumière fait un aller-retour dans le creux. Il faut que son trajet supplémentaire soit d’une demi-longueur d’onde.', conclusion: 'On attend une profondeur d’environ 75 nm, deux fois plus petite que celle annoncée (150 nm) : l’affirmation n’est pas plausible.', options: [
      V('environ 75 nm', 'Il faut 2p = frac(λm|2) = 150 nm, donc p = 75 nm.'),
      F('environ 150 nm', 'Avec p = 150 nm, le trajet supplémentaire 2p vaut 300 nm, soit une longueur d’onde entière : les faisceaux sont en phase.'),
      F('environ 300 nm', 'Avec p = 300 nm, le trajet supplémentaire 2p vaut 600 nm, soit deux longueurs d’onde : les faisceaux sont en phase.'),
    ] },
    ver: 'Avec p = frac(λm|2), la différence de chemin vaut 2p = λm : les deux faisceaux sont en phase, l’interférence est constructive et le signal reste fort. Il faut p = frac(λm|4) = 75 nm pour une extinction.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il oublie que 2p = λm : les deux ondes sont alors en phase, non en opposition', 'En phase, elles s’ajoutent : le signal est fort.'),
      F('il pense qu’un creux de cette profondeur ne réfléchit plus aucune lumière du tout', 'Le fond du creux réfléchit bien la lumière, comme le plat.'),
      F('il croit que la profondeur doit être égale à λm, et non à frac(λm|2)', 'Avec p = λm, la différence de chemin vaudrait 2λm : toujours en phase.'),
    ] }),
  P({ id: 'dop-val-vide', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, niveau: 2, titre: 'Profondeur calculée avec la longueur d’onde du vide', plausible: false,
    enonce: 'Un laser émet à 500 nm dans le vide. Il éclaire un disque dont le milieu a pour indice 1,50. Un élève calcule la profondeur idéale des creux : « p = frac(λ|4) = 125 nm ».',
    reperes: [['Indice de l’air', 'environ 1,00'], ['Indice de l’eau', 'environ 1,33']],
    estimation: { q: 'Dans le milieu, la lumière va moins vite que dans le vide. La profondeur idéale des creux est donc, à peu près…', aide: 'Si la lumière ralentit, sa longueur d’onde dans le milieu devient-elle plus grande ou plus petite que dans le vide ?', conclusion: 'On attend une profondeur plus petite que 125 nm (environ 80 nm). Le résultat annoncé n’est pas plausible.', options: [
      V('plus petite que 125 nm, environ 80 nm : λm est plus petite', 'La longueur d’onde dans le milieu est plus courte que dans le vide : la profondeur idéale diminue aussi.'),
      F('égale à 125 nm : le milieu ne change rien à la profondeur', 'Le milieu ralentit la lumière : sa longueur d’onde change, donc la profondeur idéale aussi.'),
      F('plus grande que 125 nm, environ 190 nm : le milieu allonge le trajet', 'Une lumière plus lente a une longueur d’onde plus courte, pas plus longue.'),
    ] },
    ver: 'Dans le milieu, la longueur d’onde est λm = frac(500|1,50) ≈ 333 nm : la profondeur idéale est frac(λm|4) ≈ 83 nm, et non 125 nm.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû diviser par 2 et non par 4 pour trouver p', 'Pour l’extinction, 2p = frac(λm|2), donc p = frac(λm|4) : le facteur 4 est correct.'),
      V('il a utilisé λ dans le vide au lieu de λm = frac(λ|n)', 'Les faisceaux se propagent dans le milieu : c’est la longueur d’onde dans le milieu qui compte.'),
      F('il a oublié de multiplier par l’indice du milieu', 'On divise par l’indice : la longueur d’onde est plus courte dans le milieu.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vir = x => String(x).replace('.', ',');
export const DOP_SAPP = [
  {
    id: 'dop-sapp-profondeur', masquees: [0, 1], schema: () => ({ type: 'dopSchema', type2: 'coupe' }), domaine: DOM, titre: 'Profondeur idéale d’un creux', noms: ['Longueur d’onde dans le milieu', 'Profondeur idéale du creux'],
    gen: () => { const lam = tire([450, 500, 600, 700]), n = tire([1.45, 1.5, 1.6]); return { lam, n, v: tire([1.2, 1.4, 3.5]), P: tire([2, 4, 5]), lamM: lam / n, p: lam / (4 * n) }; },
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser dans le vide', p.lam, 'nm'), n: tok(`${vir(p.n)}`, 'Indice du milieu', p.n, ''), v: tok(`${vir(p.v)} m/s`, 'Vitesse de la piste devant le laser', p.v, 'm/s'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'),
      };
      return q === 0
        ? { tokens, derivees: ['λm = λ / n'], texte: ['Un laser de longueur d’onde ', T('lam'), ' dans le vide éclaire un disque dont le milieu a pour indice ', T('n'), '. La piste défile à ', T('v'), ' et la puissance du laser est ', T('P'), '. Quelle est la longueur d’onde dans le milieu ?'], utiles: ['lam', 'n'],
          raisons: { v: 'La vitesse de défilement de la piste ne change pas la longueur d’onde.', P: 'La puissance du laser ne change pas la longueur d’onde.' }, cherche: { bonne: 'La longueur d’onde dans le milieu', faux: ['La profondeur idéale du creux', 'La longueur d’onde dans le vide', 'La différence de chemin des deux faisceaux'] }, manque: null, solution: { txt: 'λ / n', val: p.lamM, u: 'nm' } }
        : { tokens, derivees: ['λm = λ / n', 'p = λm / 4'], texte: ['Un laser de longueur d’onde ', T('lam'), ' dans le vide éclaire un disque dont le milieu a pour indice ', T('n'), '. La piste défile à ', T('v'), ' et la puissance du laser est ', T('P'), '. Quelle profondeur donner aux creux pour que les deux faisceaux réfléchis soient en opposition de phase ?'], utiles: ['lam', 'n'],
          raisons: { v: 'La vitesse de défilement n’intervient pas dans la profondeur.', P: 'La puissance du laser ne change pas la profondeur idéale.' }, cherche: { bonne: 'La profondeur idéale des creux', faux: ['La longueur d’onde dans le milieu', 'La différence de chemin des deux faisceaux', 'La puissance reçue par le détecteur'] }, manque: null, solution: { txt: 'λ / (4 n)', val: p.p, u: 'nm' } };
    }),
  },
  {
    id: 'dop-sapp-retard', schema: () => ({ type: 'dopSchema', type2: 'coupe' }), domaine: DOM, titre: 'Retard des deux faisceaux réfléchis', noms: ['Différence de chemin des deux faisceaux', 'Nombre de longueurs d’onde dans cette différence'],
    gen: () => { const lam = tire([450, 500, 600, 700]), n = tire([1.45, 1.5, 1.6]), pr = tire([60, 80, 100, 120, 150]); return { lam, n, pr, d: 2 * pr, k: 2 * pr / (lam / n), T: tire([8, 12, 20]), P: tire([2, 4, 5]) }; },
    build: epure((p, q) => {
      const tokens = {
        pr: tok(`${p.pr} nm`, 'Profondeur du creux', p.pr, 'nm'), lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser dans le vide', p.lam, 'nm'), n: tok(`${vir(p.n)}`, 'Indice du milieu', p.n, ''), T: tok(`${p.T} µm`, 'Largeur du creux', p.T, 'µm'), P: tok(`${p.P} mW`, 'Puissance du laser', p.P, 'mW'),
      };
      return q === 0
        ? { tokens, derivees: ['δ = 2p'], texte: ['Un creux de profondeur ', T('pr'), ' et de largeur ', T('T'), ' est éclairé par un laser de longueur d’onde ', T('lam'), ' dans un milieu d’indice ', T('n'), '. Quelle est la différence de chemin entre le faisceau du creux et celui du plat ?'], utiles: ['pr'],
          raisons: { T: 'La largeur du creux ne change pas la différence de chemin.', lam: 'La longueur d’onde n’intervient pas dans la différence de chemin.', n: 'L’indice ne change pas la longueur du trajet supplémentaire dans cette question.' }, cherche: { bonne: 'La différence de chemin entre les deux faisceaux', faux: ['La longueur d’onde dans le milieu', 'La profondeur idéale du creux', 'Le déphasage en radians'] }, manque: null, solution: { txt: '2p', val: p.d, u: 'nm' } }
        : { tokens, derivees: ['δ = 2p', 'λm = λ / n', 'δ / λm'], texte: ['Un creux de profondeur ', T('pr'), ' et de largeur ', T('T'), ' est éclairé par un laser de ', T('P'), ' et de longueur d’onde ', T('lam'), ' dans un milieu d’indice ', T('n'), '. Combien de longueurs d’onde (dans le milieu) contient la différence de chemin des deux faisceaux ?'], utiles: ['pr', 'lam', 'n'],
          raisons: { T: 'La largeur du creux ne change pas la différence de chemin.', P: 'La puissance du laser ne change pas la différence de chemin.' }, cherche: { bonne: 'Le nombre de longueurs d’onde dans la différence de chemin', faux: ['La différence de chemin en nanomètres', 'La longueur d’onde dans le milieu', 'La profondeur idéale du creux'] }, manque: null, solution: { txt: '2p / (λ / n)', val: p.k, u: '' } };
    }),
  },
];
