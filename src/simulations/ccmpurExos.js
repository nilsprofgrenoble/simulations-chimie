// Exercices ANA, VAL et S'APP de la simulation 368 « La CCM et la pureté d'un produit » (1re STL, SPCL). Préfixe : ccmpur-.
// Capacités visées (jamais affichées) : expliquer le principe de la CCM ; effectuer une CCM et interpréter les chromatogrammes ; commenter la pureté d’un produit à l’aide d’une CCM.
const DOM = 'La CCM et la pureté d’un produit';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'ccmpurSchema' };

export const CCMPUR_ANA = [
  { id: 'ccmpur-ana-polaire', schema: S, domaine: DOM, titre: 'Quelle espèce monte le plus haut ?',
    enonce: 'On réalise une CCM sur une plaque de silice, phase stationnaire très polaire. On dépose deux espèces : A, peu polaire, et B, très polaire. L’éluant est un liquide peu polaire.', q: 'Que peut-on prévoir ?', options: [
      F('B monte plus haut que A, car elle est plus polaire que l’éluant', 'Une espèce très polaire est retenue par la silice polaire : elle monte peu.'),
      F('A et B montent exactement à la même hauteur', 'Leurs polarités différentes les font migrer différemment.'),
      F('ni A ni B ne montent, car l’éluant est peu polaire', 'L’éluant monte par capillarité et entraîne au moins l’espèce la moins retenue.'),
      V('A monte plus haut que B : B est davantage retenue par la silice', 'La silice retient surtout l’espèce polaire, qui migre peu ; l’espèce peu polaire est entraînée plus haut.'),
    ] },
  { id: 'ccmpur-ana-eluant', schema: S, domaine: DOM, titre: 'Les taches restent en bas',
    enonce: 'Après élution, toutes les taches d’une plaque de silice sont restées très près de la ligne de dépôt (Rf proches de 0,05).', q: 'Que peut-on faire pour mieux les séparer ?', options: [
      F('utiliser un éluant moins polaire encore', 'Elles resteraient encore plus bas.'),
      V('utiliser un éluant plus polaire, qui entraîne mieux les espèces', 'Un éluant plus polaire concurrence la silice et fait monter les espèces plus haut.'),
      F('déposer les échantillons plus bas, sous le niveau d’éluant', 'Les dépôts seraient dissous dans la cuve.'),
      F('arrêter l’élution plus tôt, avant que le front n’arrive en haut', 'Les Rf ne changent pas : les taches resteraient près du dépôt.'),
    ] },
  { id: 'ccmpur-ana-depot', schema: S, domaine: DOM, titre: 'Ligne de dépôt trop basse',
    enonce: 'Un élève dessine sa ligne de dépôt à 3 mm du bas de la plaque, puis verse dans la cuve une hauteur d’éluant de 5 mm.', q: 'Que va-t-il observer ?', options: [
      F('les taches monteront normalement, avec les Rf attendus pour cet éluant et cette plaque', 'Les dépôts sont plongés dans l’éluant.'),
      F('les taches monteront plus vite que prévu', 'Elles ne montent pas du tout comme prévu.'),
      V('les dépôts se dissolvent dans la cuve : on n’obtient rien d’exploitable', 'La ligne de dépôt doit rester au-dessus du niveau d’éluant, sinon les échantillons se dissolvent dans la cuve.'),
      F('le front de l’éluant s’arrêtera immédiatement, ce qui bloquera toute la migration', 'Le front monte par capillarité, que la ligne de dépôt soit juste ou non.'),
    ] },
  { id: 'ccmpur-ana-reference', schema: S, domaine: DOM, titre: 'Brut et référence',
    enonce: 'On dépose un produit brut et la référence du produit attendu P. Après élution, la voie du brut montre deux taches : l’une à la hauteur de la tache de la référence, l’autre plus bas.', q: 'Que peut-on en conclure ?', options: [
      F('le brut est pur, puisqu’il contient bien le produit attendu P, comme la référence', 'Une seconde tache montre une autre espèce.'),
      F('le brut ne contient pas P, puisqu’une tache est plus basse que la référence', 'Une tache est à la hauteur de la référence : P est probablement présent.'),
      F('les deux taches sont deux fois la même espèce, à des concentrations différentes', 'Des Rf différents correspondent à des espèces différentes.'),
      V('le brut contient P et au moins une autre espèce : il n’est pas pur', 'La tache à la hauteur de la référence correspond à P ; l’autre tache montre une espèce supplémentaire.'),
    ] },
];

export const CCMPUR_VAL = [
  P({ id: 'ccmpur-val-unique', schema: S, domaine: DOM, niveau: 2, titre: 'Une seule tache', plausible: false,
    enonce: 'Un élève affirme : « Ma CCM ne montre qu’une seule tache, donc mon produit est pur, c’est sûr. »',
    reperes: [['Une seule tache', 'une seule espèce détectée avec cet éluant'], ['Deux espèces', 'peuvent avoir le même Rf avec un éluant donné'], ['Pour confirmer', 'changer d’éluant, comparer à une référence']],
    ver: 'Une seule tache signifie qu’une seule espèce est détectée avec cet éluant et cette méthode de révélation. Deux espèces peuvent migrer ensemble, ou une impureté peut être trop peu abondante pour être vue. On confirme avec un autre éluant et d’autres mesures, comme la température de fusion.',
    q2: 'Que faire pour confirmer la pureté ?',
    options: [
      V('refaire la CCM avec un autre éluant, et comparer à la référence', 'Si une seule tache apparaît encore, la conclusion est plus solide.'),
      F('déposer deux fois plus de produit et regarder la même plaque', 'Cela ne change pas le Rf.'),
      F('mesurer la hauteur de la tache : si elle est grande, le produit est pur', 'La hauteur dépend de la polarité, pas de la pureté.'),
    ] }),
  P({ id: 'ccmpur-val-memerf', schema: S, domaine: DOM, niveau: 2, titre: 'Deux taches de même hauteur', plausible: true,
    enonce: 'Une technicienne affirme : « Avec la même plaque et le même éluant, deux taches de même Rf peuvent correspondre à la même espèce. »',
    reperes: [['Même plaque, même éluant', 'conditions comparables'], ['Même Rf', 'compatible avec la même espèce'], ['Réserve', 'deux espèces peuvent avoir un Rf proche']],
    ver: 'Dans les mêmes conditions, une espèce a un Rf caractéristique : deux taches de même Rf sont compatibles avec la même espèce. On ne peut pas l’affirmer avec certitude, car deux espèces différentes peuvent avoir des Rf proches. L’affirmation est plausible.',
    q2: 'Que peut-on dire de deux taches de même Rf ?',
    options: [
      V('elles sont compatibles avec la même espèce', 'Sans que ce soit une preuve.'),
      F('elles sont forcément la même espèce', 'Deux espèces peuvent avoir des Rf proches.'),
      F('elles ne peuvent jamais être la même espèce', 'C’est le principe de la comparaison avec une référence.'),
    ] }),
  P({ id: 'ccmpur-val-front', schema: S, domaine: DOM, niveau: 2, titre: 'Repérer le front', plausible: true,
    enonce: 'Un enseignant affirme : « Dès qu’on sort la plaque de la cuve, il faut marquer au crayon la position du front de l’éluant, avant qu’il ne sèche. »',
    reperes: [['Front de l’éluant', 'limite visible tant que la plaque est humide'], ['Après séchage', 'le front n’est plus visible'], ['Rf', 'nécessite la distance D']],
    ver: 'Le front, visible tant que la plaque est humide, disparaît en séchant. Sans lui, on ne peut pas mesurer D, donc calculer les Rf. L’affirmation est plausible.',
    q2: 'Pourquoi marquer le front tout de suite ?',
    options: [
      V('il disparaît en séchant, et D est nécessaire pour calculer Rf', 'La mesure de D en dépend.'),
      F('le front indique la couleur des taches', 'Il n’a pas de lien avec la couleur.'),
      F('il sert à relever la température de la cuve', 'Ce n’est pas son rôle.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const CCMPUR_SAPP = [
  { id: 'ccmpur-sapp-rf', schema: () => S, domaine: DOM, titre: 'Rapport frontal d’une tache', noms: ['Rapport frontal de la tache', 'Distance parcourue par une autre tache'],
    gen: () => { const [D, d] = tire([[4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3], [5, 4]]); return { D, d, r2: tire([0.3, 0.4, 0.6, 0.8]) }; },
    build: epure((p, q) => {
      const Rf = p.d / p.D, d2 = p.r2 * p.D;
      const tokens = { d: tok(`${p.d} cm`, 'Distance parcourue par la tache', p.d, 'cm'), D: tok(`${p.D} cm`, 'Distance parcourue par l’éluant (ligne de dépôt jusqu’au front)', p.D, 'cm'), r2: tok(`${vf(p.r2)}`, 'Rapport frontal d’une autre espèce, dans les mêmes conditions', p.r2, '') };
      const intro = ['Sur une plaque de CCM, l’éluant a parcouru ', T('D'), ' depuis la ligne de dépôt jusqu’au front, et une tache a parcouru ', T('d'), '. '];
      return q === 0
        ? { tokens, derivees: ['Rf = d / D'], texte: [...intro, 'Quel est le rapport frontal de cette tache ?'], utiles: ['d', 'D'], raisons: { r2: 'Elle concerne une autre espèce.' },
          cherche: { bonne: 'Le rapport frontal de la tache', faux: ['La distance parcourue par l’éluant', 'La distance parcourue par la tache', 'La polarité de l’éluant'] }, manque: null, solution: { txt: 'd / D', val: Rf, u: '' } }
        : { tokens, derivees: ['d′ = Rf′ × D'], texte: [...intro, 'Une autre espèce a un rapport frontal de ', T('r2'), ' dans les mêmes conditions. Quelle distance a-t-elle parcourue ?'], utiles: ['D', 'r2'], raisons: { d: 'Elle concerne la première tache.' },
          cherche: { bonne: 'La distance parcourue par l’autre tache', faux: ['Le rapport frontal de la première tache', 'La distance parcourue par l’éluant', 'La hauteur de la plaque'] }, manque: null, solution: { txt: 'Rf′ × D', val: d2, u: 'cm' } };
    }) },
  { id: 'ccmpur-sapp-plaque', schema: () => S, domaine: DOM, titre: 'Mesures sur une plaque', noms: ['Distance parcourue par l’éluant', 'Rapport frontal d’une tache repérée en hauteur'],
    gen: () => { const [L, dep, mar] = tire([[6, 1, 0.5], [7, 1.5, 1], [8, 1, 1], [6, 1, 1]]); const D = L - dep - mar; return { L, dep, mar, r: tire([0.2, 0.4, 0.6, 0.8]), D }; },
    build: epure((p, q) => {
      const h = Math.round((p.dep + p.r * p.D) * 100) / 100;
      const tokens = { L: tok(`${vf(p.L)} cm`, 'Hauteur de la plaque', p.L, 'cm'), dep: tok(`${vf(p.dep)} cm`, 'Hauteur de la ligne de dépôt, mesurée depuis le bas', p.dep, 'cm'), mar: tok(`${vf(p.mar)} cm`, 'Distance entre le front et le haut de la plaque', p.mar, 'cm'), h: tok(`${vf(h)} cm`, 'Hauteur du centre de la tache, mesurée depuis le bas de la plaque', h, 'cm') };
      const intro = ['Une plaque de CCM mesure ', T('L'), ' de haut. La ligne de dépôt est à ', T('dep'), ' du bas, et le front de l’éluant s’est arrêté à ', T('mar'), ' du haut. Le centre d’une tache est à ', T('h'), ' du bas. '];
      return q === 0
        ? { tokens, derivees: ['D = hauteur de la plaque − hauteur du dépôt − distance du front au haut'], texte: [...intro, 'Quelle distance a parcourue l’éluant ?'], utiles: ['L', 'dep', 'mar'], raisons: { h: 'La hauteur de la tache n’intervient pas dans D.' },
          cherche: { bonne: 'La distance parcourue par l’éluant', faux: ['La distance parcourue par la tache', 'Le rapport frontal de la tache', 'La hauteur de la plaque'] }, manque: null, solution: { txt: 'L − dép − marge', val: p.D, u: 'cm' } }
        : { tokens, derivees: ['D = hauteur de la plaque − hauteur du dépôt − distance du front au haut', 'd = h − hauteur du dépôt', 'Rf = d / D'], texte: [...intro, 'Quel est le rapport frontal de la tache ?'], utiles: ['L', 'dep', 'mar', 'h'], raisons: {},
          cherche: { bonne: 'Le rapport frontal de la tache', faux: ['La distance parcourue par l’éluant', 'La distance parcourue par la tache', 'La hauteur de la tache'] }, manque: null, solution: { txt: '(h − dép) / D', val: p.r, u: '' } };
    }) },
];
