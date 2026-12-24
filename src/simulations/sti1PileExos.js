// Exercices de la simulation 477 « Pile : du transfert d'électrons au courant électrique » (première STI2D). Préfixe : sti1pile-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, différent du télégraphe du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, première STI2D, « Oxydo-réduction, corrosion des matériaux, piles » ; jamais affichées à l'élève) :
//   [TRANSFERT] identifier un transfert d'électrons et en déduire la réaction   [DEF] oxydant, réducteur, oxydation, réduction, couple
//   [EQ] demi-équation, équation d'oxydoréduction   [PILE] analyser, étudier le fonctionnement d'une pile
export const STI1PILE_DOM = 'Pile et transfert d’électrons (1re STI2D)';
const DOM = STI1PILE_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Pile', vue, titre, ...plus });

export const STI1PILE_SIT = [
  // [PILE] [DEF]
  { id: 'sti1pile-sapp-bouton', domaine: DOM, niveau: 1, titre: 'La pile bouton d’une montre',
    construire: () => ({
      enonce: 'Une pile bouton de 1,55 V alimente une montre. Le pôle − est le couvercle, sur une poudre de zinc ; le pôle + est le boîtier, sur de l’oxyde d’argent. Entre les deux, un séparateur poreux contient des ions. Elle mesure 9,5 mm.',
      schema: dessin('bouton', 'La pile bouton en coupe', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on à identifier ?', aide: 'Une pile est formée de parties.',
          o: [F('La durée de vie de la pile, en années', 'La durée n’est pas donnée.'), V('Les parties de la pile, A, B et C', 'On associe chaque repère à une partie.'), F('La puissance de la montre, en W', 'La montre n’est pas étudiée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à reconnaître les parties ?', aide: 'Les parties se reconnaissent à leur nature.',
          o: [F('La nature de la poudre de zinc', 'Elle identifie une partie.'), F('La position des deux pôles', 'Elle identifie le couvercle et le boîtier.'), V('Le diamètre de 9,5 mm', 'Il ne dit rien des parties.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment traduire ce que fait le zinc ?', aide: 'Il cède des électrons au pôle −.',
          o: [V('Le zinc est le réducteur', 'Un métal qui cède des électrons est un réducteur.'), F('Le zinc est l’oxydant', 'L’oxydant capte des électrons.'), F('Le zinc est le séparateur', 'Le séparateur laisse passer les ions.')] },
      ],
      retenir: ['Le réducteur cède des électrons au pôle −.', 'Les électrons passent dans l’appareil, les ions dans le séparateur.'],
    }) },
  // [TRANSFERT] [DEF]
  { id: 'sti1pile-sapp-compte-rendu', domaine: DOM, niveau: 1, titre: 'Un compte rendu à trier',
    construire: () => ({
      enonce: 'Un élève plonge une plaque de cuivre dans une solution d’ions Ag⁺ et NO₃⁻. Il note : « Des paillettes brillantes d’argent recouvrent la plaque. La solution, incolore au départ, devient bleue. La plaque est plus mince. Les nitrates n’ont pas réagi. » Le bécher contient 200 mL. Les ions Cu²⁺ sont bleus.',
      schema: dessin('plaque', 'Le montage de l’élève', { red: 'cu', ox: 'ag' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on écrire avec ce compte rendu ?', aide: 'Des espèces disparaissent, d’autres apparaissent.',
          o: [F('La masse de cuivre qui disparaît, en grammes', 'Aucune pesée n’a été faite.'), F('Le volume de solution, en litres', 'Le volume est déjà connu.'), V('Les espèces qui réagissent et se forment', 'On en tire la transformation.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Cherchez ce qui n’a aucun effet sur la transformation.',
          o: [V('Le volume de 200 mL', 'Il ne dit pas quelles espèces réagissent.'), F('La couleur bleue qui apparaît', 'Elle montre des ions Cu²⁺.'), F('La plaque qui s’amincit', 'Elle montre que du cuivre disparaît.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter l’espèce qui ne réagit pas ?', aide: 'Elle reste telle quelle en solution.',
          o: [F('Ag⁺, ion spectateur', 'Les ions argent deviennent de l’argent.'), V('NO₃⁻, ion spectateur', 'Il est présent avant et après.'), F('Cu, métal spectateur', 'Le cuivre disparaît : il réagit.')] },
      ],
      retenir: ['On compare avant et après.', 'Un ion qui ne réagit pas est un spectateur.'],
    }) },
];

export const STI1PILE_ANA = [
  // [TRANSFERT]
  { id: 'sti1pile-ana-clou', domaine: DOM, titre: 'Un outil oublié dans un seau bleu',
    enonce: 'Un jardinier laisse un outil en fer dans un seau de sulfate de cuivre : il se couvre de cuivre rouge. Il le remplace par un outil en argent, métal qui cède moins facilement ses électrons que le cuivre.',
    schema: dessin('plaque', 'Le fer et la solution d’ions cuivre', { red: 'fe', ox: 'cu' }),
    q: 'Que devient le dépôt rouge de cuivre ?', options: [
      V('Il ne se forme plus', 'L’argent ne réduit pas les ions Cu²⁺.'), F('Il se forme comme avant', 'Le métal de l’outil a changé.'), F('Il se forme deux fois plus vite', 'L’argent cède encore moins ses électrons.')],
    justification: { q: 'Pourquoi ?', options: [
      V('l’argent ne cède pas ses électrons aux ions Cu²⁺', 'Le cuivre les cède plus facilement que lui.'), F('l’argent est un métal trop lisse pour être recouvert', 'L’état de surface n’est pas en cause.'), F('les ions Cu²⁺ cèdent leurs électrons à l’argent', 'Un ion Cu²⁺ capte des électrons.')] } },
  // [PILE]
  { id: 'sti1pile-ana-negatif', domaine: DOM, titre: 'Un affichage négatif',
    enonce: 'Une élève relie la borne COM du voltmètre au cuivre et la borne V au fer d’une pile fer et cuivre : l’écran affiche −0,78 V. Puis elle échange les deux fils.',
    schema: dessin('volt', 'Le montage de l’élève', { gauche: 'cu', droite: 'fe', valeur: -0.78 }),
    q: 'Que devient l’affichage ?', options: [
      F('Il reste à −0,78 V', 'Les bornes du voltmètre sont échangées.'), V('Il passe à +0,78 V', 'Seul le signe change.'), F('Il tombe à 0 V', 'La pile n’a pas changé.')],
    justification: { q: 'Pourquoi ?', options: [
      V('le voltmètre compare la borne V à la borne COM', 'La pile reste la même.'), F('les pôles de la pile s’échangent avec les deux fils', 'Les pôles dépendent des métaux.'), F('le courant s’inverse alors à l’intérieur de la pile', 'Le voltmètre ne change pas la pile.')] } },
  // [PILE]
  { id: 'sti1pile-ana-jonction', domaine: DOM, titre: 'La lampe qui reste éteinte',
    enonce: 'Pour une exposition, un groupe veut allumer une petite lampe avec une pile zinc-cuivre. Chaque plaque trempe dans une solution de ses ions, dans son propre bécher. Les plaques sont reliées à la lampe par des fils en bon état. La lampe reste éteinte.',
    schema: dessin('becher2', 'Le montage de l’exposition', { gauche: 'zn', droite: 'cu' }),
    q: 'Que faut-il ajouter ?', options: [
      F('Un second fil métallique entre les deux plaques', 'Les électrons éviteraient la lampe, et le circuit resterait ouvert entre les solutions.'),
      F('Un couvercle, pour garder les électrons dans les béchers', 'Les électrons ne s’échappent pas des solutions : ils n’y circulent pas.'),
      V('Une jonction entre les solutions, où des ions circulent', 'Par exemple une paroi poreuse ou une bande de papier imbibée d’une solution d’ions.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le circuit est ouvert entre les deux solutions', 'Il doit être fermé partout : par le fil et par les solutions.'),
      F('les électrons doivent traverser les solutions', 'Dans une solution, ce sont des ions qui circulent.'),
      F('le zinc et le cuivre doivent se toucher', 'Le transfert se ferait alors sans passer par la lampe.'),
    ] } },
  // [PILE] [TRANSFERT]
  { id: 'sti1pile-ana-percee', domaine: DOM, titre: 'Une lampe oubliée allumée',
    enonce: 'Dans une pile saline, l’enveloppe en zinc sert de pôle −. Une lampe allumée des jours l’a percée. Avec une pile neuve identique, on l’allume deux fois moins longtemps, au même courant.',
    schema: dessin('usee', 'La pile retrouvée, en coupe'),
    q: 'Que devient la quantité de zinc consommée ?', options: [
      V('Elle est à peu près divisée par deux', 'Deux fois moins d’électrons ont circulé.'), F('Elle reste à peu près la même', 'Le zinc s’use avec le courant débité.'), F('Elle est à peu près doublée', 'La durée a diminué.')],
    justification: { q: 'Pourquoi ?', options: [
      F('les électrons frottent le zinc moins longtemps', 'Les électrons n’usent pas le métal en frottant.'), F('la lampe prend deux fois moins d’ions à la solution', 'La lampe ne prend pas d’ions.'), V('le zinc cède deux fois moins d’électrons', 'Chaque atome de zinc oxydé en cède deux.')] } },
];

export const STI1PILE_VAL = [
  // [EQ]
  P({ id: 'sti1pile-val-charges', domaine: DOM, niveau: 2, titre: 'Une équation à relire', plausible: false,
    enonce: 'Pour argenter un bijou en cuivre, on le plonge dans une solution d’ions Ag⁺. Un élève écrit : « Cu + Ag⁺ → Cu²⁺ + Ag ». Il conclut : « il y a 1 cuivre et 1 argent de chaque côté, donc elle est équilibrée ».',
    schema: dessin('plaque', 'Le bijou en cuivre et la solution', { red: 'cu', ox: 'ag' }),
    reperes: [['Oxydation', 'Cu → Cu²⁺ + 2 e⁻'], ['Réduction', 'Ag⁺ + e⁻ → Ag']],
    estimation: { q: 'Quelle est la charge totale de chaque côté de son équation ?', aide: 'Un ion Ag⁺ porte une charge +1, un ion Cu²⁺ une charge +2. Un métal a une charge nulle.', conclusion: 'À gauche : +1. À droite : +2. Les charges ne sont pas équilibrées.', options: [
      F('+1 à gauche et +1 à droite', 'L’ion Cu²⁺ porte deux charges positives.'),
      F('+2 à gauche et +2 à droite', 'Il n’y a qu’un ion Ag⁺ à gauche.'),
      V('+1 à gauche et +2 à droite', 'Un ion Ag⁺ d’un côté, un ion Cu²⁺ de l’autre.'),
    ] },
    ver: 'Les éléments sont équilibrés, mais pas les charges : l’équation est fausse.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [V('Il n’a vérifié que les éléments, pas les charges', 'Il faut aussi la même charge de chaque côté.'), F('Il a oublié un atome de cuivre à droite', 'Le cuivre est bien compté une fois de chaque côté.'), F('Il a écrit les réactifs à la place des produits', 'Le sens de la réaction est correct.')] }),
  // [PILE]
  P({ id: 'sti1pile-val-traversee', domaine: DOM, niveau: 2, titre: 'Le tour complet des électrons ?', plausible: false,
    enonce: 'Sur un forum, on lit : « dans une pile de 1,1 V, les électrons font le tour complet : ils passent par la lampe, puis retraversent la solution pour revenir à leur point de départ ».',
    schema: dessin('volt', 'Une pile zinc-cuivre et un voltmètre', { gauche: 'zn', droite: 'cu', valeur: 1.10 }),
    reperes: [['Au pôle −', 'Zn → Zn²⁺ + 2 e⁻'], ['Au pôle +', 'Cu²⁺ + 2 e⁻ → Cu']],
    estimation: { q: 'Que deviennent les électrons qui arrivent au pôle + ?', aide: 'Lisez la demi-équation du pôle +.', conclusion: 'Au pôle +, les ions Cu²⁺ captent les électrons à la surface de la plaque.', options: [
      F('Ils se dissolvent dans la solution', 'Ils ne quittent la plaque que pour être captés par un ion qui la touche.'),
      V('Ils sont captés par des ions Cu²⁺', 'Ils servent à former des atomes de cuivre.'),
      F('Ils s’accumulent dans la plaque', 'Il en arrive autant que les ions Cu²⁺ en captent.'),
    ] },
    ver: 'Les électrons circulent dans les fils et les métaux. Ils ne traversent pas la solution.',
    q2: 'Quelle erreur contient cette phrase ?',
    options: [F('Les électrons vont du pôle + au pôle −', 'Dehors, ils vont du pôle − au pôle +.'), V('Les électrons ne traversent pas la solution', 'Dans la solution, ce sont les ions qui circulent.'), F('La lampe consomme des électrons à chaque passage', 'La lampe ne consomme pas d’électrons.')] }),
  // [PILE]
  P({ id: 'sti1pile-val-cuivre', domaine: DOM, niveau: 2, titre: 'Le cuivre, toujours pôle + ?', plausible: true,
    enonce: 'Après les piles zinc-cuivre et fer-cuivre, un élève annonce : « le cuivre est toujours le pôle + ». Une élève mesure + 0,4 V avec la borne V sur l’argent et la borne COM sur le cuivre. Elle répond : « non, dans ma pile, le cuivre est le pôle − ».',
    schema: dessin('volt', 'La pile cuivre-argent', { gauche: 'cu', droite: 'ag', valeur: 0.46 }),
    reperes: [['Affichage positif', 'la borne V touche le pôle +'], ['Zinc-cuivre et fer-cuivre', 'le cuivre est le pôle +']],
    estimation: { q: 'Que montre la mesure ?', aide: 'L’affichage est positif. Que touche la borne V ?', conclusion: 'La borne V touche l’argent et l’affichage est positif : l’argent est le pôle +.', options: [
      V('L’argent est le pôle +', 'L’affichage est positif et la borne V touche l’argent.'),
      F('Le cuivre est le pôle +', 'Il est relié à la borne COM, et l’affichage est positif.'),
      F('Cette pile n’a pas de pôle +', 'La tension n’est pas nulle : la pile a deux pôles.'),
    ] },
    ver: 'Elle a raison : avec l’argent, le cuivre est le pôle −. La polarité dépend des deux métaux associés.',
    q2: 'Que fait le cuivre dans la pile cuivre-argent ?',
    options: [
      F('il capte des électrons : il est réduit', 'Au pôle −, le métal cède des électrons.'),
      V('il cède des électrons : il est oxydé', 'Cu → Cu²⁺ + 2 e⁻ : ici, le cuivre est le réducteur.'),
      F('il ne réagit pas : seul l’argent réagit', 'Il faut une espèce qui cède et une espèce qui capte.'),
    ] }),
];
