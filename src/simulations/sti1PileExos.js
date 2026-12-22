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
      enonce: 'Une pile bouton de 1,55 V alimente une montre. Sa notice indique : « Le pôle − est le couvercle, au contact d’une poudre grise de zinc. Le pôle + est le boîtier, au contact d’une pastille noire d’oxyde d’argent. Entre les deux, un séparateur poreux est imbibé d’une solution qui contient des ions. Quand la pile fonctionne, le zinc cède des électrons. » La pile mesure 9,5 mm de diamètre.',
      schema: dessin('bouton', 'La pile bouton en coupe', { lignes: ['repères A, B et C'] }),
      etapes: [
        { id: 'zinc', titre: 'Le zinc', q: 'Quel repère du schéma désigne la poudre de zinc ?', aide: 'D’après la notice, elle touche le couvercle, qui est le pôle −.',
          o: [V('Le repère A', 'La poudre grise est sous le couvercle, au pôle −.'), F('Le repère B', 'C’est la couche fine placée au milieu.'), F('Le repère C', 'Cette pastille noire touche le boîtier, au pôle +.')] },
        { id: 'separateur', titre: 'Le séparateur', q: 'Quel est le rôle de la partie B ?', aide: 'La notice dit ce que contient la solution qui l’imbibe.',
          o: [F('Conduire les électrons d’un pôle à l’autre', 'Ils contourneraient alors la montre : la pile serait en court-circuit.'), F('Stocker l’électricité que la montre va recevoir', 'Une pile ne stocke pas d’électricité : elle convertit de l’énergie chimique.'), V('Laisser passer des ions entre les deux côtés', 'Le séparateur poreux joue le rôle d’une paroi de terre poreuse.')] },
        { id: 'reducteur', titre: 'Le réducteur', q: 'Quelle espèce est le réducteur ?', aide: 'Un réducteur cède des électrons.',
          o: [F('L’oxyde d’argent, au pôle +', 'Il reçoit les électrons : c’est l’oxydant.'), V('Le zinc, au pôle −', 'La notice indique qu’il cède des électrons.'), F('La solution du séparateur', 'Ses ions circulent, mais elle ne cède pas les électrons.')] },
        { id: 'fil', titre: 'Dans la montre', q: 'Dans quel sens les électrons traversent-ils la montre ?', aide: 'Ils partent de l’espèce qui les cède.',
          o: [V('Du couvercle vers le boîtier', 'Du pôle − vers le pôle +, à l’extérieur de la pile.'), F('Du boîtier vers le couvercle', 'C’est le sens du courant, contraire à celui des électrons.'), F('Tantôt dans un sens, tantôt dans l’autre', 'Une pile a deux pôles fixes : le sens ne change pas.')] },
      ],
      retenir: ['Pôle − : le réducteur cède des électrons.', 'Un séparateur poreux laisse passer des ions, pas des électrons.', 'Dans l’appareil, les électrons vont du pôle − au pôle +.'],
    }) },
  // [TRANSFERT] [DEF]
  { id: 'sti1pile-sapp-compte-rendu', domaine: DOM, niveau: 1, titre: 'Un compte rendu à trier',
    construire: () => ({
      enonce: 'Dans un atelier de gravure, un élève plonge une plaque de cuivre dans une solution qui contient des ions Ag⁺ et des ions nitrate NO₃⁻. Il note : « Au départ, la solution est incolore. Après dix minutes, des paillettes brillantes d’argent recouvrent la plaque. La solution est devenue bleue. La plaque est un peu plus mince. Les ions nitrate n’ont pas réagi. » Rappel : les ions Cu²⁺ sont bleus en solution.',
      schema: dessin('plaque', 'Le montage de l’élève', { red: 'cu', ox: 'ag' }),
      etapes: [
        { id: 'apparait', titre: 'Ce qui apparaît', q: 'Quelles espèces sont apparues ?', aide: 'Cherchez les indices : les paillettes et la couleur finale.',
          o: [F('Le cuivre Cu et les ions Ag⁺', 'Ce sont les espèces de départ.'), V('L’argent Ag et les ions Cu²⁺', 'Les paillettes sont de l’argent, la couleur bleue vient des ions Cu²⁺.'), F('L’argent Ag et les ions NO₃⁻', 'Les ions nitrate étaient déjà là, et ils n’ont pas réagi.')] },
        { id: 'disparait', titre: 'Ce qui disparaît', q: 'Quel indice montre que du cuivre métallique a disparu ?', aide: 'Le cuivre métallique est dans la plaque.',
          o: [F('Les paillettes brillantes', 'Elles montrent que de l’argent est apparu.'), F('La solution incolore au départ', 'Elle montre qu’il n’y avait pas encore d’ions Cu²⁺.'), V('La plaque un peu plus mince', 'Une partie du métal est passée en solution sous forme d’ions.')] },
        { id: 'cede', titre: 'Qui cède ?', q: 'Quelle espèce a cédé des électrons ?', aide: 'Un atome qui perd des électrons devient un ion positif.',
          o: [V('Le cuivre Cu', 'Cu est devenu Cu²⁺ : il a perdu deux électrons.'), F('L’ion argent Ag⁺', 'Il est devenu Ag : il a gagné un électron.'), F('L’ion nitrate NO₃⁻', 'Il n’a pas réagi.')] },
        { id: 'oxydant', titre: 'L’oxydant', q: 'Quel est l’oxydant ?', aide: 'L’oxydant capte des électrons.',
          o: [F('Le cuivre Cu', 'Il cède des électrons : c’est le réducteur.'), V('L’ion argent Ag⁺', 'Il capte un électron et devient de l’argent Ag.'), F('L’argent Ag', 'C’est le produit formé.')] },
      ],
      retenir: ['On compare ce qui est présent avant et après.', 'Un métal qui devient un ion positif a cédé des électrons : c’est le réducteur.', 'Un ion qui ne réagit pas est dit spectateur.'],
    }) },
];

export const STI1PILE_ANA = [
  // [TRANSFERT]
  { id: 'sti1pile-ana-clou', domaine: DOM, titre: 'Un outil oublié dans un seau bleu',
    enonce: 'Un jardinier oublie un outil en fer dans un seau de sulfate de cuivre dissous, un produit bleu utilisé contre les champignons. La solution contient des ions Cu²⁺. Le lendemain, l’outil est couvert d’une couche rouge de cuivre.',
    schema: dessin('plaque', 'Le fer et la solution d’ions cuivre', { red: 'fe', ox: 'cu' }),
    q: 'Qu’est devenu le fer qui a réagi ?', options: [
      F('Il s’est transformé en cuivre métallique', 'Un élément chimique ne se transforme pas en un autre.'),
      V('Il est passé en solution sous forme d’ions Fe²⁺', 'Chaque atome Fe a cédé deux électrons.'),
      F('Il est resté intact, simplement caché sous le dépôt', 'Le dépôt de cuivre demande des électrons, que le fer a cédés.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les ions Cu²⁺ cèdent des électrons au fer', 'C’est l’inverse : ils deviennent Cu en captant des électrons.'),
      F('le fer capte des électrons, il est donc réduit', 'Le fer devient un ion positif : il perd des électrons.'),
      V('le fer cède des électrons aux ions Cu²⁺', 'Le fer est le réducteur, il est oxydé.'),
    ] } },
  // [PILE]
  { id: 'sti1pile-ana-negatif', domaine: DOM, titre: 'Un affichage négatif',
    enonce: 'Une élève fabrique une pile avec deux plaques de métal, fer et cuivre, chacune dans une solution de ses ions, séparées par une paroi poreuse. Elle relie la borne COM du voltmètre au cuivre et la borne V au fer. L’écran affiche −0,78 V.',
    schema: dessin('volt', 'Le montage de l’élève', { gauche: 'cu', droite: 'fe', valeur: -0.78 }),
    q: 'Quel est le pôle + de la pile ?', options: [
      V('Le cuivre, relié à la borne COM', 'L’affichage est négatif : la borne V touche le pôle −, donc la borne COM touche le pôle +.'),
      F('Le fer, relié à la borne V', 'Il serait le pôle + si l’affichage était positif.'),
      F('Aucun : la pile ne fonctionne pas', 'Une tension négative est une tension : seul le branchement est inversé.'),
    ],
    justification: { q: 'Que se passe-t-il si elle échange les deux fils ?', options: [
      F('le voltmètre affiche 0 V', 'La tension de la pile n’a pas changé.'),
      V('le voltmètre affiche +0,78 V', 'La borne V touche alors le pôle +.'),
      F('les pôles de la pile s’échangent', 'Les pôles dépendent des métaux, pas du voltmètre.'),
    ] } },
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
    enonce: 'Une lampe de poche est restée allumée pendant des jours. Dans la pile saline, l’enveloppe en zinc sert de pôle −. Elle est percée, et de la pâte humide a coulé dans la lampe.',
    schema: dessin('usee', 'La pile retrouvée, en coupe'),
    q: 'Pourquoi l’enveloppe de zinc est-elle percée ?', options: [
      F('Le zinc a été usé par les électrons qui le traversaient', 'Un métal ne s’use pas parce que des électrons y circulent.'),
      V('Le zinc a été oxydé : il a été consommé par la réaction', 'Des atomes Zn sont devenus des ions Zn²⁺, passés dans la pâte.'),
      F('Le zinc a été réduit : il a reçu trop d’électrons', 'Au pôle −, le métal cède des électrons : il est oxydé.'),
    ],
    justification: { q: 'Quelle écriture le montre ?', options: [
      F('Zn²⁺ + 2 e⁻ → Zn', 'Du zinc se formerait : l’enveloppe s’épaissirait.'),
      F('Zn + 2 e⁻ → Zn²⁺', 'Les charges ne sont pas équilibrées : 2 charges négatives à gauche, 2 positives à droite.'),
      V('Zn → Zn²⁺ + 2 e⁻', 'Le métal disparaît et les électrons partent dans le circuit.'),
    ] } },
];

export const STI1PILE_VAL = [
  // [EQ]
  P({ id: 'sti1pile-val-charges', domaine: DOM, niveau: 2, titre: 'Une équation à relire', plausible: false,
    enonce: 'Pour argenter un bijou en cuivre, on le plonge dans une solution d’ions Ag⁺. Un élève écrit l’équation de la réaction : « Cu + Ag⁺ → Cu²⁺ + Ag ». Il conclut : « il y a un cuivre et un argent de chaque côté, donc elle est équilibrée ».',
    schema: dessin('plaque', 'Le bijou en cuivre et la solution', { red: 'cu', ox: 'ag' }),
    reperes: [['Oxydation', 'Cu → Cu²⁺ + 2 e⁻'], ['Réduction', 'Ag⁺ + e⁻ → Ag']],
    estimation: { q: 'Quelle est la charge totale de chaque côté de son équation ?', aide: 'Un ion Ag⁺ porte une charge +1, un ion Cu²⁺ une charge +2. Un métal a une charge nulle.', conclusion: 'À gauche : +1. À droite : +2. Les charges ne sont pas équilibrées.', options: [
      F('+1 à gauche et +1 à droite', 'L’ion Cu²⁺ porte deux charges positives.'),
      F('+2 à gauche et +2 à droite', 'Il n’y a qu’un ion Ag⁺ à gauche.'),
      V('+1 à gauche et +2 à droite', 'Un ion Ag⁺ d’un côté, un ion Cu²⁺ de l’autre.'),
    ] },
    ver: 'Les éléments sont équilibrés, mais pas les charges : l’équation est fausse.',
    q2: 'Quelle est l’équation correcte ?',
    options: [
      V('Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag', 'Deux électrons cédés, deux électrons captés.'),
      F('2 Cu + Ag⁺ → 2 Cu²⁺ + Ag', 'La charge serait +1 à gauche et +4 à droite.'),
      F('Cu + Ag⁺ → Cu²⁺ + Ag + e⁻', 'Aucun électron ne reste dans l’équation de la réaction.'),
    ] }),
  // [PILE]
  P({ id: 'sti1pile-val-traversee', domaine: DOM, niveau: 2, titre: 'Le tour complet des électrons ?', plausible: false,
    enonce: 'Sur un forum de bricolage, on lit : « dans une pile, les électrons font le tour complet : ils passent par la lampe, puis retraversent la solution pour revenir à leur point de départ ».',
    schema: dessin('volt', 'Une pile zinc-cuivre et un voltmètre', { gauche: 'zn', droite: 'cu', valeur: 1.10 }),
    reperes: [['Au pôle −', 'Zn → Zn²⁺ + 2 e⁻'], ['Au pôle +', 'Cu²⁺ + 2 e⁻ → Cu']],
    estimation: { q: 'Que deviennent les électrons qui arrivent au pôle + ?', aide: 'Lisez la demi-équation du pôle +.', conclusion: 'Au pôle +, les ions Cu²⁺ captent les électrons à la surface de la plaque.', options: [
      F('Ils se dissolvent dans la solution', 'Ils ne quittent la plaque que pour être captés par un ion qui la touche.'),
      V('Ils sont captés par des ions Cu²⁺', 'Ils servent à former des atomes de cuivre.'),
      F('Ils s’accumulent dans la plaque', 'Il en arrive autant que les ions Cu²⁺ en captent.'),
    ] },
    ver: 'Les électrons circulent dans les fils et les métaux. Ils ne traversent pas la solution.',
    q2: 'Qu’est-ce qui circule dans la solution ?',
    options: [
      F('des atomes de zinc et de cuivre', 'Les atomes restent dans les plaques.'),
      F('des électrons et des ions à la fois', 'Pas d’électrons libres dans la solution.'),
      V('des ions, positifs et négatifs', 'Leur mouvement ferme le circuit.'),
    ] }),
  // [PILE]
  P({ id: 'sti1pile-val-cuivre', domaine: DOM, niveau: 2, titre: 'Le cuivre, toujours pôle + ?', plausible: true,
    enonce: 'Après avoir étudié la pile zinc-cuivre et la pile fer-cuivre, un élève annonce : « le cuivre est toujours le pôle + ». Une élève mesure la tension d’une pile cuivre-argent, borne V sur l’argent et borne COM sur le cuivre. Elle répond : « non, dans ma pile, le cuivre est le pôle − ».',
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
