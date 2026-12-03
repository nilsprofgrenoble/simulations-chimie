// Exercices ANA, VAL et S'APP de la simulation 365 « Extraire une espèce : quel solvant ? » (1re STL, SPCL). Préfixe : extrsolv-.
// Capacités visées (jamais affichées) : justifier le choix d’un solvant d’extraction à l’aide de données tabulées ; réaliser une extraction par solvant et un séchage.
const DOM = 'Extraire une espèce : quel solvant ?';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'extrSchema' };

export const EXTRSOLV_ANA = [
  { id: 'extrsolv-ana-solvant', schema: S, domaine: DOM, titre: 'Extraire un colorant',
    enonce: 'Un colorant organique est dissous dans 100 mL d’eau (solubilité 2 g/L). On l’agite avec 30 mL de toluène, non miscible avec l’eau, de densité 0,87, où ce colorant est très soluble (200 g/L). On laisse décanter.', q: 'Que peut-on prévoir ?', options: [
      F('le colorant reste dans l’eau, car le toluène est moins dense', 'La densité place les phases ; elle ne décide pas où va l’espèce. Le colorant est bien plus soluble dans le toluène.'),
      F('le toluène se mélange à l’eau et l’on obtient une seule phase', 'L’énoncé dit que le toluène est non miscible avec l’eau : il y a deux phases.'),
      V('le colorant passe surtout dans la phase du haut, le toluène', 'Il est cent fois plus soluble dans le toluène, qui est moins dense que l’eau : la phase organique est en haut.'),
      F('le colorant passe surtout dans la phase du bas, le toluène', 'Le toluène (0,87) est moins dense que l’eau : sa phase est en haut.'),
    ] },
  { id: 'extrsolv-ana-bas', schema: S, domaine: DOM, titre: 'Quelle phase sort la première ?',
    enonce: 'Dans une ampoule à décanter, on laisse décanter de l’eau et du dichlorométhane (densité 1,33, non miscible avec l’eau). On retire le bouchon, puis on ouvre le robinet.', q: 'Quelle phase s’écoule la première ?', options: [
      F('l’eau, car elle est au-dessus', 'L’eau est moins dense que le dichlorométhane : elle est au-dessus, donc sort après.'),
      V('le dichlorométhane, car il est au fond de l’ampoule', 'Plus dense que l’eau (1,33), il forme la phase du bas, proche du robinet.'),
      F('les deux ensemble, en un seul liquide', 'Les deux liquides sont non miscibles : ils forment deux phases séparées.'),
      F('celle qui contient l’espèce extraite, dans tous les cas', 'L’ordre de sortie ne dépend que de la position des phases.'),
    ] },
  { id: 'extrsolv-ana-miscible', schema: S, domaine: DOM, titre: 'Un solvant miscible',
    enonce: 'Pour extraire une espèce d’une solution aqueuse, un technicien ajoute de l’acétone, un solvant qui dissout très bien cette espèce. L’acétone est miscible à l’eau.', q: 'Que va-t-il observer dans l’ampoule ?', options: [
      F('deux phases, avec l’acétone en haut', 'L’acétone se mélange à l’eau : il n’y a pas de séparation en deux couches.'),
      F('deux phases, avec l’acétone en bas', 'Le mélange reste homogène : il n’y a pas de phase d’acétone à part.'),
      V('une seule phase : l’extraction est impossible', 'Sans deux phases, on ne peut rien soutirer : il faut un solvant non miscible avec l’eau.'),
      F('une seule phase, mais l’extraction est réussie', 'Une seule phase ne permet aucune séparation.'),
    ] },
  { id: 'extrsolv-ana-fraction', schema: S, domaine: DOM, titre: 'Une fois ou quatre fois ?',
    enonce: 'Deux techniciens extraient la même espèce de deux solutions identiques, avec le même solvant. Le premier utilise 60 mL en une seule extraction ; le second fait quatre extractions de 15 mL.', q: 'Qui extrait le plus d’espèce ?', options: [
      F('le premier, car il met plus de solvant à la fois', 'Le volume total est le même ; le second renouvelle le solvant.'),
      V('le second, car il renouvelle le solvant à chaque extraction', 'À chaque fois, le solvant neuf ne contient pas encore d’espèce : on en retire davantage au total.'),
      F('les deux extraient exactement la même quantité', 'Le volume total est égal, mais le fractionnement extrait davantage.'),
      F('celui qui agite le plus longtemps, quel que soit le solvant', 'Avec une agitation suffisante, l’équilibre est atteint dans les deux cas.'),
    ] },
];

export const EXTRSOLV_VAL = [
  P({ id: 'extrsolv-val-dissout', schema: S, domaine: DOM, niveau: 2, titre: 'Il suffit que le solvant dissolve', plausible: false,
    enonce: 'Un élève affirme : « Pour extraire une espèce de l’eau, tout solvant qui la dissout bien convient, même s’il est miscible à l’eau. »',
    reperes: [['Solvant miscible', 'un seul liquide : pas de séparation'], ['Solvant non miscible', 'deux phases : on peut les séparer'], ['Condition de choix', 'non miscible ET espèce plus soluble']],
    ver: 'Dissoudre bien l’espèce ne suffit pas : un solvant miscible à l’eau forme un seul liquide avec elle, et l’on ne peut pas séparer l’espèce. Le solvant doit être non miscible avec l’eau.',
    q2: 'Que faut-il en plus de la bonne solubilité ?',
    options: [
      V('que le solvant ne se mélange pas à l’eau', 'Il faut deux phases pour séparer.'),
      F('que le solvant soit le plus dense possible', 'La densité ne fait que placer les phases.'),
      F('que le solvant bout à plus de 100 °C', 'Un solvant à bas point d’ébullition s’évapore plus facilement.'),
    ] }),
  P({ id: 'extrsolv-val-haut', schema: S, domaine: DOM, niveau: 2, titre: 'Toujours au-dessus', plausible: false,
    enonce: 'Une élève affirme : « Dans l’ampoule à décanter, la phase organique est toujours au-dessus de la phase aqueuse. »',
    reperes: [['Cyclohexane', 'd = 0,78 : au-dessus de l’eau'], ['Dichlorométhane', 'd = 1,33 : sous l’eau'], ['Règle', 'le moins dense est en haut']],
    ver: 'La position dépend de la densité : le cyclohexane (0,78) est au-dessus de l’eau, mais le dichlorométhane (1,33) est au-dessous. L’affirmation est fausse en général.',
    q2: 'Qu’est-ce qui décide de la position des phases ?',
    options: [
      V('les densités des deux liquides', 'Le moins dense est en haut.'),
      F('la nature organique ou non du liquide', 'Cela ne fixe pas la position.'),
      F('l’ordre dans lequel on verse les liquides', 'Après décantation, l’ordre de versement n’a plus d’effet.'),
    ] }),
  P({ id: 'extrsolv-val-fraction', schema: S, domaine: DOM, niveau: 2, titre: 'Fractionner le solvant', plausible: true,
    enonce: 'Un technicien affirme : « Avec 30 mL de solvant au total, trois extractions de 10 mL retirent davantage d’espèce qu’une seule extraction de 30 mL. »',
    reperes: [['Une fois 30 mL', 'un seul équilibre de répartition'], ['Trois fois 10 mL', 'trois équilibres, avec du solvant neuf'], ['Volume total', 'identique']],
    ver: 'À chaque extraction, du solvant neuf reprend une partie de ce qui reste dans l’eau. À volume total égal, le fractionnement extrait davantage : l’affirmation est plausible.',
    q2: 'Pourquoi le fractionnement est-il plus efficace ?',
    options: [
      V('le solvant ajouté chaque fois est neuf, non chargé en espèce', 'Il peut reprendre une nouvelle part.'),
      F('le solvant total devient plus dense', 'Sa densité ne change pas.'),
      F('l’espèce se transforme en une autre à chaque agitation', 'Une extraction ne transforme pas l’espèce.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const EXTRSOLV_SAPP = [
  { id: 'extrsolv-sapp-masse', schema: () => S, domaine: DOM, titre: 'Masse d’espèce extraite', noms: ['Masse d’espèce dissoute dans la solution', 'Masse d’espèce extraite par le solvant'],
    gen: () => ({ c: tire([2, 3, 4, 5]), V: tire([0.1, 0.15, 0.2, 0.25]), r: tire([60, 70, 80, 90]), v: tire([20, 30, 40]) }),
    build: epure((p, q) => {
      const m = p.c * p.V, ext = m * p.r / 100;
      const tokens = { c: tok(`${p.c} g/L`, 'Concentration en masse de l’espèce dans la solution', p.c, 'g/L'), V: tok(`${vf(p.V)} L`, 'Volume de la solution aqueuse', p.V, 'L'), r: tok(`${p.r} %`, 'Part de l’espèce passée dans le solvant', p.r, '%'), v: tok(`${p.v} mL`, 'Volume de solvant utilisé', p.v, 'mL') };
      const intro = ['On extrait une espèce d’une solution aqueuse de concentration en masse ', T('c'), ' et de volume ', T('V'), ', avec ', T('v'), ' d’un solvant non miscible avec l’eau. Après agitation et décantation, ', T('r'), ' de l’espèce est passée dans le solvant. '];
      const rais = { v: 'Le volume de solvant n’intervient pas dans cette masse.' };
      return q === 0
        ? { tokens, derivees: ['masse dissoute = concentration en masse × volume de solution'], texte: [...intro, 'Quelle masse d’espèce la solution contient-elle avant l’extraction ?'], utiles: ['c', 'V'], raisons: { ...rais, r: 'La part extraite ne sert pas à connaître la masse de départ.' },
          cherche: { bonne: 'La masse d’espèce dissoute avant l’extraction', faux: ['La masse d’espèce extraite par le solvant', 'La masse d’espèce restant dans l’eau', 'Le volume d’espèce dissoute'] }, manque: null, solution: { txt: 'c × V', val: m, u: 'g' } }
        : { tokens, derivees: ['masse dissoute = concentration en masse × volume de solution', 'masse extraite = masse dissoute × part extraite'], texte: [...intro, 'Quelle masse d’espèce a été extraite par le solvant ?'], utiles: ['c', 'V', 'r'], raisons: rais,
          cherche: { bonne: 'La masse d’espèce extraite par le solvant', faux: ['La masse d’espèce dissoute avant l’extraction', 'La masse d’espèce restant dans l’eau', 'La concentration de l’espèce dans le solvant'] }, manque: null, solution: { txt: `c × V × ${vf(p.r / 100)}`, val: ext, u: 'g' } };
    }) },
  { id: 'extrsolv-sapp-deux', schema: () => S, domaine: DOM, titre: 'Deux extractions successives', noms: ['Masse d’espèce restant dans l’eau après la première extraction', 'Masse d’espèce extraite après les deux extractions'],
    gen: () => ({ m: tire([0.4, 0.5, 0.6, 0.8]), r: tire([50, 60, 70, 80]), v: tire([10, 15, 20]) }),
    build: epure((p, q) => {
      const q1 = 1 - p.r / 100, reste = p.m * q1, ext2 = p.m - p.m * q1 * q1;
      const tokens = { m: tok(`${vf(p.m)} g`, 'Masse d’espèce dans la solution avant extraction', p.m, 'g'), r: tok(`${p.r} %`, 'Part de l’espèce restante qui passe dans le solvant à chaque extraction', p.r, '%'), v: tok(`${p.v} mL`, 'Volume de solvant de chaque extraction', p.v, 'mL') };
      const intro = ['Une solution aqueuse contient ', T('m'), ' d’une espèce. On réalise deux extractions successives avec du solvant neuf (', T('v'), ' chacune). À chaque extraction, ', T('r'), ' de l’espèce encore présente dans l’eau passe dans le solvant. '];
      const rais = { v: 'Le volume de solvant n’intervient pas dans cette masse.' };
      return q === 0
        ? { tokens, derivees: ['masse restante = masse de départ × (1 − part extraite)'], texte: [...intro, 'Quelle masse reste dans l’eau après la première extraction ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse restant dans l’eau après la première extraction', faux: ['La masse extraite par la première extraction', 'La masse restant après les deux extractions', 'La masse de départ'] }, manque: null, solution: { txt: `m × (1 − ${vf(p.r / 100)})`, val: reste, u: 'g' } }
        : { tokens, derivees: ['masse restant après deux extractions = masse de départ × (1 − part)²', 'masse extraite = masse de départ − masse restante'], texte: [...intro, 'Quelle masse d’espèce a été extraite en tout après les deux extractions ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse extraite en tout après les deux extractions', faux: ['La masse restant dans l’eau après les deux extractions', 'La masse extraite par la première extraction seule', 'Deux fois la masse de la première extraction'] }, manque: null, solution: { txt: `m − m × (1 − ${vf(p.r / 100)})²`, val: ext2, u: 'g' } };
    }) },
];
