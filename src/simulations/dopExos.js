// Exercices ANA, VAL et S'APP de la simulation 346 « Lire un disque optique : codage et interférences » (terminale STL, SPCL, Ondes, séquence 17). Préfixe : dop-.
// Capacités visées (jamais affichées) : expliquer le codage de l’information sur un disque optique (creux, plats, interférences des deux faisceaux réfléchis) ; exploiter le retard de propagation et la longueur d’onde dans un milieu d’indice n pour déterminer la profondeur d’un creux.
// Valeurs fictives : aucune valeur d’un disque réel.
const DOM = 'Lire un disque optique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const DOP_ANA = [
  { id: 'dop-ana-stockage', schema: { type: 'dopSchema', type2: 'piste' }, domaine: DOM, titre: 'Information stockée sur une piste',
    enonce: 'Un disque optique est lu en envoyant un faisceau laser sur sa piste, et en recueillant la lumière réfléchie.', q: 'Sous quelle forme l’information est-elle stockée sur la piste ?', options: [
      F('une succession de zones colorées différemment', 'La piste n’est pas colorée : elle est formée de zones de hauteurs différentes.'),
      F('une succession de zones aimantées', 'Le stockage magnétique est celui d’un disque dur, pas d’un disque optique.'),
      V('une succession de creux et de plats', 'La lumière réfléchie par un creux et par un plat n’est pas la même : c’est ce qui permet de lire.'),
      F('un seul creux très long', 'La piste alterne creux et plats : c’est cette alternance qui code l’information.'),
    ] },
  { id: 'dop-ana-retard', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, titre: 'Faisceau réfléchi au fond d’un creux',
    enonce: 'Un spot laser est à cheval sur le bord d’un creux de profondeur p : une moitié du faisceau est réfléchie sur le plat, l’autre moitié au fond du creux.', q: 'Comment le faisceau du creux se compare-t-il à l’autre ?', options: [
      F('il parcourt exactement le même chemin que l’autre', 'Le faisceau du creux descend et remonte une profondeur p de plus.'),
      V('chemin plus long de 2p : il est en retard', 'Il fait un aller-retour supplémentaire dans le creux : 2 × p.'),
      F('il parcourt un chemin plus long de seulement p', 'Le chemin supplémentaire est un aller-retour : il vaut 2p, pas p.'),
      F('il est réfléchi avant l’autre faisceau, donc en avance', 'Le fond du creux est plus loin que le plat : la réflexion y est plus tardive.'),
    ] },
  { id: 'dop-ana-destructive', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, titre: 'Deux faisceaux en opposition de phase',
    enonce: 'Les deux faisceaux réfléchis, l’un sur le plat, l’autre au fond du creux, arrivent sur le détecteur en opposition de phase.', q: 'Que reçoit le détecteur ?', options: [
      V('un signal presque nul (destructive)', 'En opposition de phase, les deux ondes s’annulent.'),
      F('un signal fort, car les deux faisceaux s’ajoutent toujours', 'Ils s’ajoutent seulement s’ils sont en phase.'),
      F('un signal fort, mais d’une autre couleur', 'Les interférences ne changent pas la couleur : elles changent l’intensité.'),
      F('exactement la moitié du signal maximal', 'En opposition de phase, les ondes de même amplitude s’annulent complètement.'),
    ] },
  { id: 'dop-ana-longueur', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, titre: 'Longueur d’onde dans un milieu transparent',
    enonce: 'Un laser de longueur d’onde λ dans le vide traverse un milieu transparent d’indice n supérieur à 1.', q: 'Comment la longueur d’onde dans le milieu se compare-t-elle à λ ?', options: [
      F('elle est plus grande, comme la célérité', 'Dans le milieu la célérité diminue : la longueur d’onde diminue aussi.'),
      F('elle est la même, seule la fréquence change', 'C’est la fréquence qui ne change pas ; la longueur d’onde diminue.'),
      F('elle dépend seulement de l’épaisseur du milieu', 'L’épaisseur ne change pas la longueur d’onde : c’est l’indice qui compte.'),
      V('elle est plus petite : λ / n', 'La fréquence est inchangée et la célérité est divisée par n : λm = λ / n.'),
    ] },
];

export const DOP_VAL = [
  P({ id: 'dop-val-profondeur', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, niveau: 2, titre: 'Un creux deux fois trop profond', plausible: false,
    enonce: 'Un élève affirme : « Un creux de profondeur égale à λm / 2 donne une interférence destructive : le signal est presque nul, comme il faut pour lire un bit 1 », où λm est la longueur d’onde dans le milieu.',
    reperes: [['Profondeur du creux', 'p = λm / 2'], ['Affirmation', 'signal presque nul']],
    ver: 'Avec p = λm / 2, la différence de chemin vaut 2p = λm : les deux faisceaux sont en phase, l’interférence est constructive et le signal reste fort. Il faut p = λm / 4 pour une extinction.',
    q2: 'Pourquoi l’affirmation est-elle fausse ?',
    options: [
      V('2p = λm : les ondes sont en phase', 'En phase, elles s’ajoutent : le signal est fort.'),
      F('un creux de cette profondeur ne réfléchit plus aucune lumière', 'Le fond du creux réfléchit bien la lumière, comme le plat.'),
      F('la profondeur doit être égale à λm, et non à λm / 2', 'Avec p = λm, la différence de chemin vaudrait 2λm : toujours en phase.'),
    ] }),
  P({ id: 'dop-val-vide', schema: { type: 'dopSchema', type2: 'coupe' }, domaine: DOM, niveau: 2, titre: 'Profondeur calculée avec la longueur d’onde du vide', plausible: false,
    enonce: 'Un laser émet à 500 nm dans le vide. Il éclaire un disque dont le milieu a pour indice 1,50. Un élève calcule la profondeur idéale des creux : « p = λ / 4 = 125 nm ».',
    reperes: [['Longueur d’onde dans le vide', '500 nm'], ['Indice du milieu', '1,50'], ['Profondeur annoncée', '125 nm']],
    ver: 'Dans le milieu, la longueur d’onde est λm = 500 / 1,50 ≈ 333 nm : la profondeur idéale est λm / 4 ≈ 83 nm, et non 125 nm.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû diviser par 2 et non par 4', 'Pour l’extinction, 2p = λm / 2, donc p = λm / 4 : le facteur 4 est correct.'),
      V('il a utilisé λ au lieu de λm = λ / n', 'Les faisceaux se propagent dans le milieu : c’est la longueur d’onde dans le milieu qui compte.'),
      F('il a oublié de multiplier par l’indice du milieu', 'On divise par l’indice : la longueur d’onde est plus courte dans le milieu.'),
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
    id: 'dop-sapp-profondeur', schema: () => ({ type: 'dopSchema', type2: 'coupe' }), domaine: DOM, titre: 'Profondeur idéale d’un creux', noms: ['Longueur d’onde dans le milieu', 'Profondeur idéale du creux'],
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
    gen: () => { const lam = tire([450, 500, 600, 700]), n = tire([1.45, 1.5, 1.6]), pr = tire([60, 80, 100, 120, 150]); return { lam, n, pr, d: 2 * pr, k: 2 * pr / (lam / n), T: tire([8, 12, 20]) }; },
    build: epure((p, q) => {
      const tokens = {
        pr: tok(`${p.pr} nm`, 'Profondeur du creux', p.pr, 'nm'), lam: tok(`${p.lam} nm`, 'Longueur d’onde du laser dans le vide', p.lam, 'nm'), n: tok(`${vir(p.n)}`, 'Indice du milieu', p.n, ''), T: tok(`${p.T} µm`, 'Largeur du creux', p.T, 'µm'),
      };
      return q === 0
        ? { tokens, derivees: ['δ = 2p'], texte: ['Un creux de profondeur ', T('pr'), ' et de largeur ', T('T'), ' est éclairé par un laser de longueur d’onde ', T('lam'), ' dans un milieu d’indice ', T('n'), '. Quelle est la différence de chemin entre le faisceau du creux et celui du plat ?'], utiles: ['pr'],
          raisons: { T: 'La largeur du creux ne change pas la différence de chemin.', lam: 'La longueur d’onde n’intervient pas dans la différence de chemin.', n: 'L’indice ne change pas la longueur du trajet supplémentaire dans cette question.' }, cherche: { bonne: 'La différence de chemin entre les deux faisceaux', faux: ['La longueur d’onde dans le milieu', 'La profondeur idéale du creux', 'Le déphasage en radians'] }, manque: null, solution: { txt: '2p', val: p.d, u: 'nm' } }
        : { tokens, derivees: ['δ = 2p', 'λm = λ / n', 'δ / λm'], texte: ['Un creux de profondeur ', T('pr'), ' et de largeur ', T('T'), ' est éclairé par un laser de longueur d’onde ', T('lam'), ' dans un milieu d’indice ', T('n'), '. Combien de longueurs d’onde (dans le milieu) contient la différence de chemin des deux faisceaux ?'], utiles: ['pr', 'lam', 'n'],
          raisons: { T: 'La largeur du creux ne change pas la différence de chemin.' }, cherche: { bonne: 'Le nombre de longueurs d’onde dans la différence de chemin', faux: ['La différence de chemin en nanomètres', 'La longueur d’onde dans le milieu', 'La profondeur idéale du creux'] }, manque: null, solution: { txt: '2p / (λ / n)', val: p.k, u: '' } };
    }),
  },
];
