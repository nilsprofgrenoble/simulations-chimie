// Exercices ANA, VAL et S'APP de la simulation 418 « L'image numérique : coder, stocker, transmettre » (première STL, SPCL, Image). Préfixe : num1-.
// Capacités visées (jamais affichées) : niveaux de gris et RVB ; image = tableau de nombres ; taille en octets ; capacité mémoire et définition ;
// formats ; chaîne de transmission ; débit binaire ; comparer des débits et prévoir des durées ; modes de transmission.
// Pas de document Moodle pour cette partie : situations propres au site.
export const NUM1_DOM = 'L’image numérique';
const DOM = NUM1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const NUM1_ANA = [
  { id: 'num1-ana-bits', domaine: DOM, titre: 'Réduire le nombre de bits',
    enonce: 'Pour gagner de la place, un logiciel code une photo en niveaux de gris sur 4 bits au lieu de 8.', q: 'Que devient la photo ?', options: [
      F('identique, mais deux fois plus lente à afficher', 'L’affichage n’est pas plus lent ; c’est le nombre de gris qui change.'),
      V('16 gris seulement : des paliers visibles', '2⁴ = 16 niveaux au lieu de 256 : les dégradés deviennent des marches.'),
      F('elle passe en couleurs', 'Le nombre de bits ne crée pas de couleurs.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('4 bits donnent 4 niveaux de gris', 'n bits donnent 2ⁿ niveaux : 16.'),
      F('la définition est divisée par 2', 'La définition (nombre de pixels) ne change pas.'),
      V('seulement 2⁴ valeurs par pixel', 'Des gris voisins sont regroupés dans la même valeur.'),
    ] } },
  { id: 'num1-ana-definition', domaine: DOM, titre: 'Réduire la définition',
    enonce: 'Avant de l’envoyer, on réduit une photo de 4 000 × 3 000 pixels à 2 000 × 1 500 pixels, sans compression.', q: 'Comment évolue la taille du fichier ?', options: [
      V('elle est divisée par 4', 'Moitié de la largeur et moitié de la hauteur : quatre fois moins de pixels.'),
      F('elle est divisée par 2', 'Les deux dimensions sont divisées par 2.'),
      F('elle ne change pas, le format est le même', 'La taille est proportionnelle au nombre de pixels.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('chaque pixel occupe moins d’octets', 'Le codage des pixels ne change pas.'),
      V('la taille suit le nombre de pixels', '12 millions de pixels → 3 millions.'),
      F('une petite image est forcément en JPEG', 'Le format ne dépend pas de la définition.'),
    ] } },
  { id: 'num1-ana-format', domaine: DOM, titre: 'Un schéma à bords nets',
    enonce: 'Un élève veut enregistrer le schéma de son montage (traits fins, texte, fond uni) sans que les traits deviennent baveux.', q: 'Quel format choisir ?', options: [
      F('JPEG, car il est toujours le plus léger', 'JPEG perd des détails : les bords nets deviennent flous.'),
      F('peu importe, tous gardent exactement l’image', 'JPEG perd de l’information.'),
      V('PNG, compressé sans pertes', 'On retrouve exactement l’image, et les aplats se compressent très bien.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('PNG garde exactement tous les pixels', 'Compression sans pertes.'),
      F('PNG est un format de vidéo', 'C’est un format d’image.'),
      F('JPEG ne peut pas contenir de texte lisible', 'Il peut, mais les bords des lettres deviennent flous.'),
    ] } },
  { id: 'num1-ana-debit', domaine: DOM, titre: 'Envoyer un album photo',
    enonce: 'On envoie le même album de 200 Mo par Wi-Fi (débit utile 300 Mbit/s), puis par la 4G (débit utile 30 Mbit/s).', q: 'Comparez les durées d’envoi.', options: [
      F('elles sont égales : même album', 'La durée dépend du débit.'),
      F('la 4G est 10 fois plus rapide que le Wi-Fi', 'C’est l’inverse.'),
      V('la 4G met 10 fois plus de temps', 'Débit 10 fois plus faible : durée 10 fois plus longue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la 4G compresse les photos avant l’envoi', 'Le réseau ne change pas le fichier.'),
      V('le débit est 10 fois plus faible', 't = frac(taille|débit) : environ 5 s en Wi-Fi contre 53 s en 4G.'),
      F('le Wi-Fi n’a pas de canal', 'Le canal du Wi-Fi est l’onde radio.'),
    ] } },
];

export const NUM1_VAL = [
  P({ id: 'num1-val-taille', domaine: DOM, niveau: 1, titre: 'La taille d’une photo', plausible: true,
    enonce: 'Un appareil photo prend des images de 6 000 × 4 000 pixels en RVB (3 octets par pixel). Un élève annonce : « sans compression, une photo occupe environ 72 Mo ».',
    reperes: [['Définition', '6 000 × 4 000'], ['Octets par pixel', '3']],
    estimation: { q: 'Combien de pixels compte une photo ?', aide: '6 000 × 4 000.', conclusion: '24 millions de pixels × 3 octets = 72 millions d’octets = 72 Mo.', options: [
      V('24 millions', '6 × 4 = 24, et 10³ × 10³ = 10⁶.'),
      F('10 000', 'On multiplie les deux dimensions, on ne les additionne pas.'),
      F('2,4 millions', 'Il manque un facteur 10.'),
    ] },
    ver: '6 000 × 4 000 = 24 × 10⁶ pixels ; × 3 octets = 72 × 10⁶ octets = 72 Mo. L’affirmation est plausible (le fichier JPEG est bien plus léger).',
    q2: 'Comment le justifier ?',
    options: [
      F('6 000 + 4 000 = 10 000 octets seulement', 'Le nombre de pixels est un produit.'),
      F('24 × 10⁶ × 3 × 8 = 576 Mo', 'C’est en mégabits : 1 octet = 8 bits, la taille demandée est en octets.'),
      V('24 × 10⁶ pixels × 3 octets = 72 Mo', 'Avec 1 Mo = 10⁶ octets.'),
    ] }),
  P({ id: 'num1-val-duree', domaine: DOM, niveau: 2, titre: 'Envoyer une vidéo par Bluetooth', plausible: false,
    enonce: 'Un élève affirme : « une vidéo de 1,5 Go passe en 5 secondes par Bluetooth (débit utile 2 Mbit/s) ».',
    reperes: [['Taille', '1,5 Go'], ['Débit', '2 Mbit/s']],
    estimation: { q: 'Combien de bits faut-il envoyer ?', aide: '1 Go = 10⁹ octets ; 1 octet = 8 bits.', conclusion: '1,5 × 10⁹ × 8 = 1,2 × 10¹⁰ bits ; à 2 × 10⁶ bit/s : 6 000 s, soit 1 h 40 min.', options: [
      F('1,5 million', 'Il faut convertir les Go en octets, puis en bits.'),
      V('environ 12 milliards', '1,5 × 10⁹ × 8 = 1,2 × 10¹⁰.'),
      F('environ 200 millions', 'Il manque un facteur 60.'),
    ] },
    ver: 't = frac(1,2 × 10¹⁰|2 × 10⁶) = 6 000 s, soit plus d’une heure et demie. L’affirmation n’est pas plausible.',
    q2: 'Quelle erreur repérer ?',
    options: [
      F('le Bluetooth ne transmet pas de vidéo', 'Il le peut, mais lentement.'),
      V('le débit est bien trop faible pour 1,5 Go', 'Il faudrait environ 2,4 Gbit/s pour 5 s.'),
      F('il fallait diviser par 8 et non multiplier', 'La taille en bits est 8 fois la taille en octets.'),
    ] }),
  P({ id: 'num1-val-couleurs', domaine: DOM, niveau: 2, titre: 'Combien de couleurs ?', plausible: true,
    enonce: 'Une publicité annonce qu’un écran codé en RVB, 8 bits par couleur, peut afficher « plus de 16 millions de couleurs ».',
    reperes: [['Bits par couleur', '8'], ['Couleurs primaires', '3']],
    estimation: { q: 'Combien de valeurs possibles pour chaque couleur primaire ?', aide: '8 bits : 2⁸.', conclusion: '256 valeurs pour R, V et B : 256³ ≈ 16,8 millions de couleurs.', options: [
      F('8', 'Ce sont les bits, pas les valeurs.'),
      V('256', 'Avec 8 bits, on compte 2⁸ = 256 valeurs, de 0 à 255.'),
      F('768', 'C’est 3 × 256 : on demande les valeurs d’une seule couleur primaire.'),
    ] },
    ver: '256 × 256 × 256 = 16 777 216 couleurs : plus de 16 millions. L’affirmation est plausible.',
    q2: 'Comment le justifier ?',
    options: [
      V('256³ ≈ 1,68 × 10⁷', 'Chaque combinaison (R, V, B) est une couleur.'),
      F('3 × 256 = 768 couleurs', 'On multiplie les possibilités, on ne les additionne pas.'),
      F('2 × 8 × 3 = 48 couleurs', 'n bits donnent 2ⁿ valeurs, pas 2 × n ; et les trois choix se multiplient.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const NUM1_SAPP = [
  {
    id: 'num1-sapp-camera', domaine: DOM, titre: 'Une caméra de surveillance', noms: ['Taille d’une image', 'Durée d’envoi'],
    gen: () => { const l = tire([1280, 1920]), h = l === 1280 ? 720 : 1080, D = tire([10, 20, 50]); const o = l * h * 3; return { l, h, D, o, t: (o * 8) / (D * 1e6) }; },
    build: epure((p, k) => {
      const tokens = {
        l: tok(`${p.l} pixels`, 'Largeur de l’image', p.l, 'pixels'), h: tok(`${p.h} pixels`, 'Hauteur de l’image', p.h, 'pixels'),
        o: tok('3 octets', 'Place occupée par un pixel en RVB', 3, 'octets'), D: tok(`${p.D} Mbit/s`, 'Débit utile de la liaison', p.D, 'Mbit/s'),
        f: tok('25 images par seconde', 'Nombre d’images filmées chaque seconde', 25, 'images/s'), cap: tok('64 Go', 'Capacité de la carte mémoire', 64, 'Go'),
      };
      const raisons = { f: 'La cadence ne sert pas à calculer la taille d’une seule image.', cap: 'La capacité de la carte ne change pas la taille d’une image.' };
      const debut = ['Une caméra filme ', T('f'), ' et enregistre sur une carte de ', T('cap'), '. Chaque image mesure ', T('l'), ' sur ', T('h'), ', codée en RVB (', T('o'), ' par pixel). Elle envoie aussi une image fixe par une liaison de débit ', T('D'), '. '];
      return k === 0
        ? { tokens, derivees: ['taille = largeur × hauteur × octets par pixel'], texte: [...debut, 'Quelle est la taille d’une image non compressée, en octets ?'], utiles: ['l', 'h', 'o'], raisons: { ...raisons, D: 'Le débit ne sert pas à calculer une taille.' },
          cherche: { bonne: 'La taille d’une image (en octets)', faux: ['Le nombre de pixels', 'La durée d’envoi', 'Le débit'] }, manque: null, solution: { txt: 'taille = largeur × hauteur × 3', val: p.o, u: 'octets' } }
        : { tokens, derivees: ['t = frac(taille × 8|D)'], texte: [...debut, 'Combien de temps faut-il pour envoyer une image fixe non compressée ?'], utiles: ['l', 'h', 'o', 'D'], raisons,
          cherche: { bonne: 'La durée d’envoi t (en s)', faux: ['La taille de l’image', 'Le débit', 'Le nombre d’images par seconde'] }, manque: null, solution: { txt: 't = frac(largeur × hauteur × 3 × 8|D)', val: p.t, u: 's' } };
    }),
  },
];
