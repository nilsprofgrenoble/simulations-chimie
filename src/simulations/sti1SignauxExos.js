// Exercices de la simulation 472 « Signaux périodiques : valeur moyenne, valeur efficace » (première STI2D, « Énergie électrique »). Préfixe : sti1sig-.
// Calibrage bac (claude/sti2d_calibrage_annales.md) : un objet réel, différent du rétroviseur du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, première STI2D, « Énergie électrique » ; jamais affichées à l'élève) :
//   [CARAC] valeur moyenne, valeur efficace, composantes continue et alternative, fréquence d'une grandeur périodique
//   [MES] choisir le réglage du multimètre ou de l'oscilloscope   [PUIS] puissance moyenne d'une grandeur périodique
import { continu, creneau, sinus } from './sti1SignauxModele.js';

export const STI1SIG_DOM = 'Signaux périodiques : valeurs moyenne et efficace (1re STI2D)';
const DOM = STI1SIG_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const oscillo = (titre, signal, base, cal, plus = {}) => ({ type: 'sti1Sig', vue: 'oscillo', titre, signal, base, cal, ...plus });

export const STI1SIG_SIT = [
  // [MES]
  { id: 'sti1sig-sapp-multimetre', domaine: DOM, niveau: 1, titre: 'Quel réglage pour la couverture chauffante ?',
    construire: () => ({
      enonce: 'Une couverture chauffante est alimentée par une tension en créneaux, entre 0 et 24 V. Une technicienne veut prévoir la puissance moyenne reçue par la résistance de la couverture. La notice de son multimètre indique : « V DC : valeur moyenne ; V AC : valeur efficace de la composante alternative seule ; V AC+DC : valeur efficace du signal complet ». La couverture est bleue et mesure 1,4 m de long.',
      schema: { type: 'sti1Sig', vue: 'multi', titre: 'Le multimètre de la technicienne', lignes: ['éteint'] },
      etapes: [
        { id: 'grandeur', titre: 'Quelle grandeur ?', q: 'Quelle grandeur de la tension faut-il connaître pour prévoir la puissance moyenne ?', aide: 'Cherchez la tension continue qui chaufferait autant.',
          o: [F('Sa valeur moyenne sur une période', 'Elle ne permet pas de prévoir la chauffe d’une résistance.'), V('Sa valeur efficace', 'C’est la tension continue qui donnerait la même puissance moyenne.'), F('Sa valeur maximale, atteinte en haut', 'La tension n’a cette valeur qu’une partie du temps.')] },
        { id: 'reglage', titre: 'Quel réglage ?', q: 'D’après la notice, quel réglage choisir ?', aide: 'La tension en créneaux ne descend jamais sous 0 V : elle a une composante continue.',
          o: [F('V DC, qui affiche la valeur moyenne', 'Ce n’est pas la grandeur cherchée.'), F('V AC, qui retire la composante continue', 'Une partie de la tension manquerait.'), V('V AC+DC, pour le signal complet', 'La notice annonce bien la valeur efficace du signal complet.')] },
        { id: 'branchement', titre: 'Où brancher ?', q: 'Comment brancher le multimètre, réglé en voltmètre ?', aide: 'Une tension se mesure entre deux points.',
          o: [V('En dérivation, aux bornes de la résistance', 'Il mesure la tension entre ces deux bornes.'), F('En série, entre l’alimentation et la résistance', 'C’est le branchement d’un ampèremètre.'), F('Une seule borne reliée au circuit, l’autre laissée libre', 'Il faut deux points de mesure.')] },
        { id: 'inutile', titre: 'Quelle information manque ?', q: 'Que doit-elle encore connaître pour prévoir la puissance ? (on ne calcule pas)', aide: 'La relation fait intervenir U_eff et une grandeur de la couverture.',
          o: [F('La longueur de la couverture', 'Elle n’intervient pas dans la relation.'), V('La résistance de la couverture', 'P = frac(U_eff²|R).'), F('La fréquence des créneaux', 'La valeur efficace suffit, quelle que soit la fréquence.')] },
      ],
      retenir: ['Pour une puissance, on cherche la valeur efficace.', 'V DC : valeur moyenne. V AC : composante alternative seule. V AC+DC : signal complet.', 'Un voltmètre se branche en dérivation.'],
    }) },
  // [CARAC] [MES]
  { id: 'sti1sig-sapp-oscillogramme', domaine: DOM, niveau: 1, titre: 'L’oscillogramme d’un chargeur',
    construire: () => ({
      enonce: 'Un réparateur observe à l’oscilloscope la tension de sortie d’un vieux chargeur d’ordinateur. Elle devrait être continue, mais elle ondule. Il a tracé trois doubles flèches, A, B et C. Le repère 0, à gauche, indique la position de 0 V. Le chargeur pèse 300 g.',
      schema: oscillo('Tension de sortie du chargeur', sinus(20, 14, 0.010), 0.002, 5, { zero: -3, lettres: [
        { l: 'A', sens: 'v', v: 0.0025, de: 0, a: 20 }, { l: 'B', de: 0.0025, a: 0.0125, v: 24 }, { l: 'C', sens: 'v', v: 0.0175, de: 14, a: 20, dx: 20 }] }),
      etapes: [
        { id: 'periode', titre: 'La période', q: 'Quelle flèche montre la période de la tension ?', aide: 'Une période est une durée : elle se lit sur l’axe horizontal.',
          o: [F('La flèche A', 'Elle est verticale : c’est une tension.'), F('La flèche C', 'Elle est verticale : c’est une tension.'), V('La flèche B', 'Elle va d’un sommet au sommet suivant.')] },
        { id: 'max', titre: 'La valeur maximale', q: 'Quelle flèche montre la valeur maximale de la tension ?', aide: 'On la mesure à partir de 0 V.',
          o: [V('La flèche A', 'Elle part de 0 V et va jusqu’au sommet.'), F('La flèche B', 'Elle est horizontale : c’est une durée.'), F('La flèche C', 'Elle part du creux, pas de 0 V.')] },
        { id: 'ondulation', titre: 'L’ondulation', q: 'Que montre la flèche C ?', aide: 'Regardez d’où elle part et où elle arrive.',
          o: [F('La valeur moyenne de la tension', 'La valeur moyenne se mesure depuis 0 V.'), V('L’écart entre le creux et le sommet', 'C’est l’amplitude totale de l’ondulation.'), F('La durée d’une ondulation complète', 'Une durée se lit horizontalement.')] },
        { id: 'calibre', titre: 'Passer aux volts', q: 'Quel réglage permet de traduire la flèche A en volts ?', aide: 'Il est écrit en bas de l’écran.',
          o: [F('La base de temps : 2 ms/div', 'Elle sert à la flèche horizontale.'), F('La masse du chargeur : 300 g', 'Sans rapport avec la tension.'), V('Le calibre de tension : 5 V/div', 'Il donne la tension que représente une division verticale.')] },
      ],
      retenir: ['Une durée se lit horizontalement, une tension verticalement.', 'La valeur maximale se mesure depuis le repère 0 V.', 'Calibre en V/div, base de temps en s/div ou en ms/div.'],
    }) },
];

export const STI1SIG_ANA = [
  // [CARAC]
  { id: 'sti1sig-ana-ventilateur', domaine: DOM, titre: 'Accélérer un ventilateur',
    enonce: 'Un variateur alimente un ventilateur avec une tension en créneaux, 0 V ou 12 V. Pour l’accélérer, on allonge la durée du niveau haut sans changer la période.',
    schema: oscillo('Avant le réglage : tension du ventilateur', creneau(12, 0.003, 0.010), 0.002, 5, { zero: -1 }),
    q: 'Que deviennent la valeur moyenne et la fréquence de la tension ?', options: [
      F('La valeur moyenne reste la même, la fréquence augmente', 'La période ne change pas, donc la fréquence non plus.'),
      V('La valeur moyenne augmente, la fréquence reste la même', 'L’aire sous la courbe augmente pour une même période.'),
      F('La valeur moyenne et la fréquence augmentent toutes les deux', 'La fréquence ne dépend que de la période, qui ne change pas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la tension maximale devient plus grande', 'Elle reste égale à 12 V.'),
      F('le motif se répète plus souvent', 'La période n’a pas changé.'),
      V('la tension vaut 12 V plus longtemps', 'Le niveau haut occupe une plus grande part de la période.'),
    ] } },
  // [CARAC]
  { id: 'sti1sig-ana-led', domaine: DOM, titre: 'Une bande de LED qui scintille',
    enonce: 'Une bande de LED tamisée scintille. Sa tension est en créneaux : le niveau haut dure un quart de la période. Pour supprimer le scintillement, on double la fréquence. Le niveau haut dure toujours un quart de la période.',
    schema: oscillo('Avant le réglage : tension de la bande de LED', creneau(12, 0.0025, 0.010), 0.0025, 5, { zero: -1 }),
    q: 'Que devient la valeur moyenne de la tension ?', options: [
      V('Elle ne change pas', 'La part de temps passée au niveau haut est la même.'),
      F('Elle est doublée', 'Il y a deux fois plus de créneaux, mais ils durent deux fois moins longtemps.'),
      F('Elle est divisée par deux', 'Chaque créneau est plus court, mais il y en a deux fois plus.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la valeur moyenne est toujours égale à la moitié du maximum', 'Ce n’est vrai que si le niveau haut dure une demi-période.'),
      V('l’aire d’un créneau et la période sont divisées par deux', 'Leur rapport, la valeur moyenne, reste le même.'),
      F('la fréquence double, donc la période double aussi', 'Quand la fréquence double, la période est divisée par deux.'),
    ] } },
  // [CARAC] [MES]
  { id: 'sti1sig-ana-ondulation', domaine: DOM, titre: 'Chercher le défaut d’un chargeur',
    enonce: 'La tension d’un chargeur devrait être continue. Elle ondule en réalité légèrement autour de 19 V. Un technicien veut mesurer cette ondulation seule.',
    schema: oscillo('Tension du chargeur', sinus(20, 18, 0.010), 0.002, 5, { zero: -3 }),
    q: 'Quel réglage du multimètre choisit-il ?', options: [
      F('V DC : il affiche environ 19 V', 'Ce réglage donne la composante continue, pas l’ondulation.'),
      F('V AC+DC : il affiche un peu plus de 19 V', 'La composante continue cache presque entièrement l’ondulation.'),
      V('V AC : il affiche une petite valeur', 'Ce réglage retire la composante continue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’ondulation est la composante alternative', 'C’est ce qui reste quand on retire la valeur moyenne.'),
      F('l’ondulation est la valeur moyenne de la tension', 'La valeur moyenne vaut environ 19 V.'),
      F('le chargeur est branché sur une prise du secteur', 'On mesure sa sortie, pas la tension de la prise.'),
    ] } },
  // [PUIS]
  { id: 'sti1sig-ana-semelles', domaine: DOM, titre: 'Deux semelles chauffantes',
    enonce: 'Deux semelles chauffantes ont la même résistance. La première reçoit une tension continue de 6 V. La seconde reçoit une tension en créneaux : 12 V pendant la moitié du temps, 0 V le reste du temps. Les deux tensions ont la même valeur moyenne.',
    schema: oscillo('En haut, la première semelle ; en bas, la seconde', continu(6, 0.010), 0.002, 5, { zero: 1, signal2: creneau(12, 0.005, 0.010), zero2: -3 }),
    q: 'Quelle semelle chauffe le plus, en moyenne ?', options: [
      F('La première : elle est alimentée sans interruption', 'La seconde s’arrête, mais elle chauffe quatre fois plus le reste du temps.'),
      V('La seconde : elle est alimentée par créneaux', 'Quatre fois plus de puissance, pendant la moitié du temps.'),
      F('Aucune : les deux valeurs moyennes sont égales', 'La valeur moyenne ne permet pas de comparer des puissances.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la puissance est proportionnelle à la tension moyenne', 'Elle dépend du carré de la tension à chaque instant.'),
      F('la période des créneaux est longue devant celle du secteur', 'La période n’intervient pas ici.'),
      V('la puissance est proportionnelle au carré de la tension', 'Doubler la tension multiplie la puissance par quatre.'),
    ] } },
];

export const STI1SIG_VAL = [
  // [CARAC]
  P({ id: 'sti1sig-val-prise', domaine: DOM, niveau: 2, titre: '325 V à la prise ?', plausible: true,
    enonce: 'Un appareil porte l’indication « 230 V ». Un électricien habilité enregistre la tension de la prise : c’est une sinusoïde sans composante continue. Il annonce : « la tension monte jusqu’à 325 V, et la prise est normale ».',
    schema: oscillo('Tension de la prise', sinus(325, -325, 0.020), 0.005, 100),
    reperes: [['Valeur efficace', '230 V'], ['Forme', 'sinusoïde'], ['√2', 'environ 1,4']],
    estimation: { q: 'Quelle valeur maximale attend-on ?', aide: 'Pour cette sinusoïde, U_max = √2 × U_eff.', conclusion: 'U_max ≈ 1,4 × 230 ≈ 320 V.', options: [
      F('environ 160 V', 'La valeur maximale est plus grande que la valeur efficace.'),
      F('environ 230 V', 'C’est la valeur efficace.'),
      V('environ 320 V', '1,4 × 230.'),
    ] },
    ver: '230 V est la valeur efficace : la tension monte bien jusqu’à environ 325 V.',
    q2: 'Que représentent les 230 V écrits sur l’appareil ?',
    options: [
      F('la valeur moyenne de la tension de la prise', 'La valeur moyenne de cette sinusoïde est nulle.'),
      V('la tension continue qui chaufferait autant', 'C’est le sens de la valeur efficace.'),
      F('la plus grande tension que l’appareil supporte', 'L’appareil reçoit déjà 325 V à chaque sommet.'),
    ] }),
  // [PUIS]
  P({ id: 'sti1sig-val-miroir', domaine: DOM, niveau: 2, titre: 'Le film chauffant d’un miroir', plausible: false,
    enonce: 'Un film chauffant de résistance 8 Ω évite la buée sur un miroir de salle de bain. Sa tension vaut 24 V pendant la moitié du temps et 0 V le reste du temps. Un élève affirme : « la valeur moyenne est 12 V, donc le film reçoit 18 W en moyenne, comme sous 12 V continus ».',
    schema: oscillo('Tension aux bornes du film chauffant', creneau(24, 0.005, 0.010), 0.002, 10, { zero: -1 }),
    reperes: [['Niveau haut', '24 V, la moitié du temps'], ['Résistance', '8 Ω'], ['24²', '576']],
    estimation: { q: 'Quelle puissance moyenne le film reçoit-il ?', aide: 'Calculez la puissance pendant le niveau haut, puis pensez qu’elle ne dure que la moitié du temps.', conclusion: 'Au niveau haut : frac(24²|8) = 72 W. En moyenne : la moitié, 36 W.', options: [
      V('environ 36 W', '72 W pendant la moitié du temps.'),
      F('environ 18 W', 'C’est la puissance sous 12 V continus.'),
      F('environ 72 W', 'C’est la puissance pendant le niveau haut seulement.'),
    ] },
    ver: 'Le film reçoit 36 W en moyenne, deux fois plus que l’élève ne le dit : la valeur moyenne ne donne pas la puissance.',
    q2: 'Quelle valeur de la tension l’élève aurait-il dû utiliser ?',
    options: [
      F('la valeur maximale', 'Elle n’est atteinte que la moitié du temps.'),
      F('la composante continue', 'C’est la valeur moyenne, qu’il a déjà utilisée.'),
      V('la valeur efficace', 'Environ 17 V : cette tension continue donnerait aussi 36 W.'),
    ] }),
  // [PUIS] [CARAC]
  P({ id: 'sti1sig-val-fer', domaine: DOM, niveau: 2, titre: 'Un fer à souder qui ne chaufferait pas', plausible: false,
    enonce: 'Un fer à souder de résistance 12 Ω est alimenté par une tension sinusoïdale sans composante continue, de valeur efficace 24 V. Un élève affirme : « la valeur moyenne est nulle, donc la puissance moyenne reçue est nulle ».',
    schema: oscillo('Tension aux bornes du fer à souder', sinus(34, -34, 0.020), 0.005, 10),
    reperes: [['Valeur efficace', '24 V'], ['Résistance', '12 Ω'], ['24²', '576']],
    estimation: { q: 'Quelle puissance moyenne le fer reçoit-il ?', aide: 'P = frac(U_eff²|R).', conclusion: 'P = frac(24²|12) = 48 W.', options: [
      F('environ 2 W', 'La tension efficace est au carré.'),
      V('environ 48 W', '576 divisé par 12.'),
      F('environ 0 W', 'La puissance reçue par une résistance n’est jamais négative : rien ne la compense.'),
    ] },
    ver: 'Le fer reçoit 48 W en moyenne. Quand la tension est négative, la résistance chauffe aussi.',
    q2: 'Qu’affiche un voltmètre réglé sur V DC aux bornes du fer ?',
    options: [
      V('0 V', 'Ce réglage donne la valeur moyenne, qui est bien nulle.'),
      F('24 V', 'C’est ce qu’afficherait le réglage V AC.'),
      F('34 V', 'C’est la valeur maximale.'),
    ] }),
];
