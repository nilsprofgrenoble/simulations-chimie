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
    enonce: 'Un colorant organique est dissous dans 100 mL d’eau (solubilité 2 g/L). On ajoute 30 mL de toluène, non miscible avec l’eau, de densité 0,87, où ce colorant est très soluble (200 g/L). On agite, puis on laisse décanter.', q: 'Que peut-on prévoir ?', options: [
      F('le colorant reste dans l’eau, car le toluène est moins dense', 'Confusion entre densité et solubilité : la densité sert à placer les phases, pas à décider où va l’espèce.'),
      F('le toluène se mélange à l’eau et l’on obtient une seule phase', 'L’énoncé précise que le toluène n’est pas miscible avec l’eau : il reste deux phases distinctes.'),
      V('le colorant passe surtout dans le toluène, phase du haut', 'Le colorant est cent fois plus soluble dans le toluène (200 g/L contre 2 g/L) ; avec une densité de 0,87, le toluène flotte sur l’eau.'),
      F('le colorant passe surtout dans la phase du bas, plus dense', 'Le toluène, de densité 0,87, est moins dense que l’eau : sa phase est au-dessus, pas en dessous.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le colorant est bien plus soluble dans le toluène que dans l’eau', 'L’agitation met les deux phases en contact : le colorant se répartit en faveur du liquide où il est le plus soluble.'),
      F('le colorant va dans la phase la moins dense, ici le toluène', 'La densité indique quelle phase est en haut, pas où va l’espèce : c’est la solubilité qui décide.'),
      F('l’agitation ne déplace rien : le colorant reste où il était au départ', 'Sans agitation, l’échange est très lent ; en agitant, on favorise le passage de l’espèce d’une phase à l’autre.'),
    ] } },
  { id: 'extrsolv-ana-miscible', schema: S, domaine: DOM, titre: 'Un solvant miscible',
    enonce: 'Pour extraire une espèce d’une solution aqueuse, un technicien remplace le solvant non miscible habituel par de l’acétone, qui dissout très bien cette espèce. L’acétone est miscible à l’eau.', q: 'Que va-t-il observer dans l’ampoule ?', options: [
      F('deux phases, avec l’acétone en haut', 'L’acétone se mélange à l’eau : il n’y a pas de séparation en deux couches.'),
      F('deux phases, avec l’acétone en bas', 'Le mélange reste homogène : on ne trouve pas une couche d’acétone à part.'),
      V('une seule phase : l’extraction est impossible', 'Sans deux phases, il n’y a rien à soutirer à part.'),
      F('une seule phase, mais l’extraction est réussie', 'Dans un liquide homogène, l’espèce n’est séparée de rien : elle reste mélangée à l’eau.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il faut deux phases : le solvant doit être non miscible à l’eau', 'On soutire une phase et on garde l’autre : cela suppose deux liquides non miscibles.'),
      F('un solvant qui dissout bien l’espèce suffit pour l’extraire', 'Bien dissoudre l’espèce est nécessaire, mais pas suffisant : sans deux phases, aucune séparation n’est possible.'),
      F('l’acétone est plus légère que l’eau : elle forme la phase du haut', 'Quelle que soit sa densité, un liquide miscible à l’eau ne forme pas de phase à part.'),
    ] } },
  { id: 'extrsolv-ana-fraction', schema: S, domaine: DOM, titre: 'Une fois ou quatre fois ?',
    enonce: 'Deux techniciens extraient la même espèce de deux solutions identiques, avec le même solvant. Le premier utilise 60 mL en une seule fois ; le second fait quatre extractions de 15 mL.', q: 'Qui extrait le plus d’espèce ?', options: [
      F('le premier, car il met plus de solvant à la fois', 'Les deux utilisent le même volume total, 60 mL : ce n’est pas le volume utilisé à la fois qui compte.'),
      V('le second, car il renouvelle le solvant à chaque extraction', 'À chaque fois, le solvant neuf ne contient pas encore d’espèce : on en retire davantage au total.'),
      F('les deux extraient exactement la même quantité, car le volume total est le même', 'Le volume total est égal, mais la façon de l’utiliser ne l’est pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à chaque extraction, du solvant neuf reprend une part de l’espèce qui reste dans l’eau', 'Le solvant déjà chargé en espèce en reprend de moins en moins : le renouveler est plus efficace.'),
      F('plus on met de solvant d’un coup, plus on extrait : un seul gros volume est le meilleur', 'Un volume plus grand extrait plus, mais ici le volume total est le même pour les deux techniciens.'),
      F('quatre extractions chauffent le mélange, ce qui dissout mieux l’espèce', 'Agiter dans une ampoule ne chauffe pas le mélange de façon notable : ce n’est pas la cause.'),
    ] } },
];

export const EXTRSOLV_VAL = [
  P({ id: 'extrsolv-val-haut', schema: S, domaine: DOM, niveau: 2, titre: 'Quelle phase est au-dessus ?', plausible: false,
    enonce: 'Un élève verse 50 mL de dichlorométhane (non miscible avec l’eau) sur 50 mL d’eau dans une ampoule à décanter. Il annonce : « après décantation, la phase organique est au-dessus de l’eau, comme toujours ».',
    reperes: [['Densité de l’eau', '1,00'], ['Densité du dichlorométhane', '1,33'], ['Densité du cyclohexane', '0,78']],
    estimation: { q: 'Le dichlorométhane est-il plus ou moins dense que l’eau ? Où va-t-il se placer ?', aide: 'Comparez les deux densités des repères : le liquide le plus dense se place au fond.', conclusion: 'Le dichlorométhane (1,33) est plus dense que l’eau (1,00) : il se place en dessous. L’affirmation de l’élève n’est pas plausible.', options: [
      V('en dessous de l’eau : il est plus dense', 'Une densité de 1,33 est supérieure à 1,00 : le liquide le plus dense forme la phase du bas.'),
      F('au-dessus de l’eau : c’est un liquide organique', 'Être organique ne fixe pas la position : seule la densité compte (le cyclohexane, lui, flotte).'),
      F('mélangé à l’eau, en une seule phase', 'L’énoncé précise que les deux liquides ne sont pas miscibles : il reste deux phases.'),
    ] },
    ver: 'Le dichlorométhane (d = 1,33) est plus dense que l’eau : il forme la phase du bas. Certains liquides organiques, comme le cyclohexane (d = 0,78), flottent sur l’eau, mais pas tous : tout dépend de la densité.',
    q2: 'Quelle erreur a conduit l’élève à cette affirmation ?',
    options: [
      V('il a pensé qu’un liquide organique est toujours moins dense que l’eau', 'La position des phases dépend uniquement de leurs densités, pas du caractère organique.'),
      F('il a oublié que le dichlorométhane et l’eau ne sont pas miscibles', 'Il parle bien de deux phases : sa difficulté n’est pas la miscibilité.'),
      F('il a confondu la solubilité de l’espèce avec la densité du solvant', 'Il ne parle d’aucune espèce dissoute : l’erreur porte sur la position des deux liquides.'),
    ] }),
  P({ id: 'extrsolv-val-fraction', schema: S, domaine: DOM, niveau: 2, titre: 'Fractionner le solvant', plausible: true,
    enonce: 'Une technicienne extrait 1,0 g d’une espèce dissoute dans 50 mL d’eau. Avec 30 mL de solvant en une seule fois, elle récupère 0,55 g ; avec trois extractions de 10 mL, elle récupère 0,64 g. Elle conclut que fractionner le solvant est plus efficace.',
    reperes: [['Masse d’espèce au départ', 'on ne peut pas en récupérer davantage'], ['Même solvant, même volume total', '30 mL dans les deux cas']],
    estimation: { q: 'Avec le même volume total de solvant, que peut-on attendre de trois extractions de 10 mL par rapport à une seule de 30 mL ?', aide: 'Pensez à ce que fait du solvant neuf à chaque nouvelle extraction.', options: [
      V('un peu plus d’espèce extraite, mais jamais plus que 1,0 g', 'Le solvant neuf reprend une part de ce qui reste : on gagne un peu, sans pouvoir dépasser la masse de départ.'),
      F('beaucoup moins : le tiers seulement', 'Trois extractions utilisent autant de solvant au total : il n’y a pas de raison d’extraire trois fois moins.'),
      F('exactement la même masse, car le volume total est identique', 'À volume total égal, renouveler le solvant extrait davantage : les deux masses ne sont pas égales.'),
    ] },
    ver: 'À chaque extraction, du solvant neuf reprend une partie de l’espèce restée dans l’eau. À volume total égal, le fractionnement extrait davantage : 0,64 g contre 0,55 g, tous deux inférieurs à 1,0 g. Les résultats sont plausibles.',
    q2: 'Pourquoi le fractionnement est-il plus efficace ?',
    options: [
      V('le solvant ajouté chaque fois est neuf, donc pas encore chargé en espèce', 'Il peut reprendre une nouvelle part de l’espèce qui reste dans l’eau.'),
      F('le solvant total devient plus dense à chaque extraction', 'La densité du solvant ne change pas de façon notable et n’explique pas la quantité extraite.'),
      F('l’espèce se transforme en une autre espèce plus soluble à chaque agitation', 'Une extraction est un simple transfert : l’espèce ne se transforme pas.'),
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
      const tokens = { c: tok(`${p.c} g/L`, 'Concentration en masse de l’espèce dans la solution', p.c, 'g/L'), V: tok(`${vf(p.V)} L`, 'Volume de la solution aqueuse', p.V, 'L'), r: tok(`${p.r} %`, 'Part de l’espèce passée dans le solvant', p.r, '%'), v: tok(`${p.v} mL`, 'Volume de solvant utilisé', p.v, 'mL'), d: tok('0,87', 'Densité du solvant', 0.87, '') };
      const intro = ['Une solution aqueuse contient une espèce (', T('c'), ', volume ', T('V'), '). On l’extrait avec ', T('v'), ' d’un solvant non miscible avec l’eau, de densité ', T('d'), '. Après décantation, ', T('r'), ' de l’espèce est passée dans le solvant. '];
      const rais = { v: 'Le volume de solvant n’intervient pas dans cette masse : il ne dit pas combien d’espèce est dissoute.', d: 'La densité du solvant dit où se place la phase organique, pas la masse d’espèce.' };
      return q === 0
        ? { tokens, derivees: ['masse dissoute = concentration en masse × volume de solution'], texte: [...intro, 'Quelle masse d’espèce la solution contenait-elle avant l’extraction ?'], utiles: ['c', 'V'], raisons: { ...rais, r: 'La part extraite ne sert pas à connaître la masse de départ.' },
          cherche: { bonne: 'La masse d’espèce dissoute avant l’extraction', faux: ['La masse d’espèce extraite par le solvant', 'La masse d’espèce restant dans l’eau', 'Le volume d’espèce dissoute'] }, manque: null, solution: { txt: 'c × V', val: m, u: 'g' } }
        : { tokens, derivees: ['masse dissoute = concentration en masse × volume de solution', 'masse extraite = masse dissoute × part extraite'], texte: [...intro, 'Quelle masse d’espèce a été extraite par le solvant ?'], utiles: ['c', 'V', 'r'], raisons: rais,
          cherche: { bonne: 'La masse d’espèce extraite par le solvant', faux: ['La masse d’espèce dissoute avant l’extraction', 'La masse d’espèce restant dans l’eau', 'La concentration de l’espèce dans le solvant'] }, manque: null, solution: { txt: `c × V × ${vf(p.r / 100)}`, val: ext, u: 'g' } };
    }) },
  { id: 'extrsolv-sapp-deux', schema: () => S, domaine: DOM, titre: 'Deux extractions successives', noms: ['Masse d’espèce restant dans l’eau après la première extraction', 'Masse d’espèce extraite après les deux extractions'],
    gen: () => ({ m: tire([0.4, 0.5, 0.6, 0.8]), r: tire([50, 60, 70, 80]), v: tire([10, 15, 20]) }),
    build: epure((p, q) => {
      const q1 = 1 - p.r / 100, reste = p.m * q1, ext2 = p.m - p.m * q1 * q1;
      const tokens = { m: tok(`${vf(p.m)} g`, 'Masse d’espèce dans la solution avant extraction', p.m, 'g'), r: tok(`${p.r} %`, 'Part de l’espèce restante qui passe dans le solvant à chaque extraction', p.r, '%'), v: tok(`${p.v} mL`, 'Volume de solvant de chaque extraction', p.v, 'mL'), Va: tok('100 mL', 'Volume de la solution aqueuse', 100, 'mL'), Tp: tok('20 °C', 'Température de travail', 20, '°C') };
      const intro = ['Une solution aqueuse de ', T('Va'), ' contient ', T('m'), ' d’une espèce. À ', T('Tp'), ', on réalise deux extractions successives avec du solvant neuf (', T('v'), ' chacune). À chaque extraction, ', T('r'), ' de l’espèce encore présente dans l’eau passe dans le solvant. '];
      const rais = { v: 'Le volume de solvant n’intervient pas dans cette masse.', Va: 'Le volume de la solution ne change pas la masse d’espèce, déjà donnée.', Tp: 'La température de travail ne change pas la masse d’espèce.' };
      return q === 0
        ? { tokens, derivees: ['masse restante = masse de départ × (1 − part extraite)'], texte: [...intro, 'Quelle masse reste dans l’eau après la première extraction ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse restant dans l’eau après la première extraction', faux: ['La masse extraite par la première extraction', 'La masse restant après les deux extractions', 'La masse de départ'] }, manque: null, solution: { txt: `m × (1 − ${vf(p.r / 100)})`, val: reste, u: 'g' } }
        : { tokens, derivees: ['masse restant après deux extractions = masse de départ × (1 − part)²', 'masse extraite = masse de départ − masse restante'], texte: [...intro, 'Quelle masse d’espèce a été extraite en tout après les deux extractions ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse extraite en tout après les deux extractions', faux: ['La masse restant dans l’eau après les deux extractions', 'La masse extraite par la première extraction seule', 'Deux fois la masse de la première extraction'] }, manque: null, solution: { txt: `m − m × (1 − ${vf(p.r / 100)})²`, val: ext2, u: 'g' } };
    }) },
];
