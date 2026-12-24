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
      enonce: 'Une couverture chauffante est alimentée par une tension en créneaux entre 0 et 24 V. Une technicienne veut prévoir la puissance moyenne reçue par la résistance. Notice du multimètre : « V DC : valeur moyenne ; V AC : composante alternative seule ; V AC+DC : signal complet ». La couverture est bleue et mesure 1,4 m.',
      schema: { type: 'sti1Sig', vue: 'multi', titre: 'Le multimètre de la technicienne', lignes: ['éteint'] },
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-elle, et en quelle unité ?', aide: 'Relisez la deuxième phrase.',
          o: [V('Une puissance moyenne, en watts', 'C’est l’énergie reçue chaque seconde en moyenne.'), F('La tension de crête, en volts', 'La tension de crête est déjà donnée.'), F('Une longueur, en mètres', 'La longueur est donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'La puissance dépend de la tension et de la résistance.',
          o: [F('La forme en créneaux', 'Elle décide du réglage du multimètre.'), V('La longueur de 1,4 m', 'Elle ne dit rien de l’électricité reçue.'), F('La résistance de la couverture', 'Elle entre dans la puissance.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la tension à mesurer ?', aide: 'La puissance utilise une valeur efficace.',
          o: [F('U_moy, la moyenne, lue en mode V DC', 'La moyenne ne donne pas la puissance.'), F('U_max, lue en mode V AC', 'Le mode V AC ne lit pas la crête.'), V('U_eff, lue en mode V AC+DC', 'La valeur efficace du signal complet.')] },
      ],
      retenir: ['Pour une puissance, on cherche la valeur efficace.', 'Un voltmètre se branche en dérivation.'],
    }) },
  // [CARAC] [MES]
  { id: 'sti1sig-sapp-oscillogramme', domaine: DOM, niveau: 1, titre: 'L’oscillogramme d’un chargeur',
    construire: () => ({
      enonce: 'Un réparateur observe à l’oscilloscope la tension d’un vieux chargeur, qui devrait être continue. Il a tracé trois flèches, A, B et C. Le repère 0 indique 0 V. Réglages : 2 ms/div et 5 V/div. Le chargeur pèse 300 g et il est noir.',
      schema: oscillo('Tension de sortie du chargeur', sinus(20, 14, 0.010), 0.002, 5, { zero: -3, lettres: [
        { l: 'A', sens: 'v', v: 0.0025, de: 0, a: 20 }, { l: 'B', de: 0.0025, a: 0.0125, v: 24 }, { l: 'C', sens: 'v', v: 0.0175, de: 14, a: 20, dx: 20 }] }),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on lire sur la flèche A ?', aide: 'Elle part du repère 0 V et monte.',
          o: [F('Une période de la tension, en ms', 'Une durée se lit horizontalement.'), V('Une tension maximale, en volts', 'Elle mesure la hauteur depuis 0 V.'), F('Une fréquence, en hertz', 'La fréquence ne se lit pas directement.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à la lecture ?', aide: 'La lecture utilise l’écran et ses calibres.',
          o: [F('Le calibre 5 V/div', 'Il traduit les divisions en volts.'), F('La base de temps 2 ms/div', 'Elle traduit les divisions en millisecondes.'), V('La masse de 300 g', 'Elle ne change rien à la courbe.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que montre la flèche B, traduite en symbole ?', aide: 'B est horizontale.',
          o: [V('T, la période, en ms', 'Une durée horizontale qui se répète.'), F('U_max, la valeur maximale, en V', 'Une tension est verticale.'), F('f, la fréquence, en ms', 'Une fréquence s’exprime en hertz.')] },
      ],
      retenir: ['Une durée se lit horizontalement, une tension verticalement.', 'La valeur maximale se mesure depuis 0 V.'],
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
    enonce: 'La tension d’un chargeur ondule légèrement autour de 19 V. Un technicien mesure l’ondulation en V AC. Il ajoute un filtre qui réduit de moitié l’ondulation, sans changer la valeur moyenne.',
    schema: oscillo('Tension du chargeur', sinus(20, 18, 0.010), 0.002, 5, { zero: -3 }),
    q: 'Que devient l’affichage en V AC ?', options: [
      F('Il reste à environ 19 V', '19 V est la valeur moyenne.'), F('Il ne change pas du tout', 'L’ondulation a diminué.'), V('Il est environ divisé par deux', 'V AC mesure seulement l’ondulation.')],
    justification: { q: 'Pourquoi ?', options: [
      V('ce réglage mesure la seule partie alternative', 'La valeur continue est écartée.'), F('ce réglage mesure la valeur moyenne de la tension', 'La moyenne se mesure en V DC.'), F('le filtre abaisse aussi la tension continue de 19 V', 'La valeur moyenne ne change pas.')] } },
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
    reperes: [['Tension d’une prise', 'sinusoïdale en France'], ['√2', 'environ 1,4']],
    estimation: { q: 'Quelle valeur maximale attend-on ?', aide: 'Pour cette sinusoïde, U_max = √2 × U_eff.', conclusion: 'U_max ≈ 1,4 × 230 ≈ 320 V.', options: [
      F('environ 160 V', 'La valeur maximale est plus grande que la valeur efficace.'),
      F('environ 230 V', 'C’est la valeur efficace.'),
      V('environ 320 V', '1,4 fois 230 V environ.'),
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
    reperes: [['Valeur efficace', 'celle qui compte pour l’échauffement'], ['Carré de 24', '576']],
    estimation: { q: 'Quelle puissance moyenne le film reçoit-il ?', aide: 'Calculez la puissance pendant le niveau haut, puis pensez qu’elle ne dure que la moitié du temps.', conclusion: 'Au niveau haut : frac(24²|8) = 72 W. En moyenne : la moitié, 36 W.', options: [
      V('environ 36 W', '72 W pendant la moitié du temps.'),
      F('environ 18 W', 'C’est la puissance sous 12 V continus.'),
      F('environ 72 W', 'C’est la puissance pendant le niveau haut seulement.'),
    ] },
    ver: 'Le film reçoit 36 W en moyenne, deux fois plus que l’élève ne le dit : la valeur moyenne ne donne pas la puissance.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [F('Il confond la tension avec la résistance', 'Les deux sont bien distinguées.'), V('Il calcule avec la valeur moyenne', 'La puissance demande la valeur efficace.'), F('Il oublie la durée de fonctionnement', 'La puissance ne dépend pas de la durée totale.')] }),
  // [PUIS] [CARAC]
  P({ id: 'sti1sig-val-fer', domaine: DOM, niveau: 2, titre: 'Un fer à souder qui ne chaufferait pas', plausible: false,
    enonce: 'Un fer à souder de résistance 12 Ω est alimenté par une tension sinusoïdale sans composante continue, de valeur efficace 24 V. Un élève affirme : « la valeur moyenne est nulle, donc la puissance moyenne reçue est nulle ».',
    schema: oscillo('Tension aux bornes du fer à souder', sinus(34, -34, 0.020), 0.005, 10),
    reperes: [['Résistance chauffante', 'chauffe dans les deux sens du courant'], ['Carré de 24', '576']],
    estimation: { q: 'Quelle puissance moyenne le fer reçoit-il ?', aide: 'P = frac(U_eff²|R).', conclusion: 'P = frac(24²|12) = 48 W.', options: [
      F('environ 2 W', 'La tension efficace est au carré.'),
      V('environ 48 W', '576 divisé par 12.'),
      F('environ 0 W', 'La puissance reçue par une résistance n’est jamais négative : rien ne la compense.'),
    ] },
    ver: 'Le fer reçoit 48 W en moyenne. Quand la tension est négative, la résistance chauffe aussi.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [F('Il confond la résistance avec la puissance', 'La résistance du fer est bien donnée.'), F('Il croit que la tension est continue', 'Il parle bien d’une tension qui alterne.'), V('Il déduit la puissance de la moyenne', 'Une résistance chauffe aussi quand la tension est négative.')] }),
];
