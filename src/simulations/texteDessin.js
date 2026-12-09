// ════════════════════════════════════════════════════════════════════════════
//  DESSIN DU COMPTE RENDU (outil « Dessin », comme le dessin de Google Docs) — modèle sans DOM, testé par texteDessin.test.mjs
//  Une figure { k:'dessin', w, h, el:[…], lw?, leg } : une zone de w × h (unités du dessin) et une liste d'éléments, du fond vers le dessus.
//  Éléments (tous les nombres en unités du dessin) :
//    { t:'ligne', x1, y1, x2, y2, fl }            fl : 0 sans flèche, 1 flèche au bout, 2 flèches aux deux bouts
//    { t:'rect' | 'arrondi' | 'ellipse' | 'triangle', x, y, w, h }
//    { t:'texte', x, y, txt, ts, b }              ts : taille du texte, b : gras ; plusieurs lignes séparées par \n ; (x, y) = coin haut-gauche
//    { t:'trait', pts:[x0, y0, x1, y1, …] }       tracé à main levée
//    { t:'verre', v, x, y, w, h }                 verrerie et matériel de laboratoire (clés de VERRERIE)
//    { t:'tuyau', x1, y1, x2, y2, qx, qy }        tuyau souple (courbe de Bézier passant près du point de contrôle q) ; r : couleur intérieure
//    { t:'image', src, x, y, w, h }               image importée (JPEG/PNG en data:, réduite sur l'appareil ; IMAGES_MAX au plus)
//  Style commun : c (couleur du trait / du texte), e (épaisseur), r (remplissage ; pour la verrerie : couleur de la solution), p (pointillés).
//  Sécurité : le dessin d'un élève est affiché chez d'autres ; tout est re-contrôlé (nombres bornés, couleurs #rrggbb, texte échappé)
//  et l'image n'est montrée que dans un <img> (aucun script possible dans un SVG affiché ainsi).
// ════════════════════════════════════════════════════════════════════════════
export const DESSIN_W_MAX = 1600, DESSIN_H_MAX = 1200, ELEMENTS_MAX = 300, POINTS_MAX = 6000, TEXTE_MAX = 300;
export const IMAGES_MAX = 3, IMAGE_DESSIN_MAX = 40000;   // images importées dans un dessin : 3 au plus, réduites à ~40 000 caractères chacune
const RE_IMAGE = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
export const TYPES_DESSIN = ['ligne', 'rect', 'arrondi', 'ellipse', 'triangle', 'texte', 'trait', 'verre', 'image', 'tuyau'];

// Matériel de laboratoire (dessins propres au site) : contour dans une boîte 100 × 100, étiré à la taille de l'élément (ratio = largeur / hauteur).
//  int + ny + n0 : intérieur rempli par un liquide jusqu'au niveau n (0 à 1, n0 par défaut), entre ny[0] (haut) et ny[1] (bas) ;
//  sol : zone colorée fixe (flamme, écran, plateau…) ; rdef : sa couleur par défaut ; traits : graduations (trait fin) ; cat : rubrique de la bibliothèque.
export const CATEGORIES = [['recipients', 'Récipients'], ['volumes', 'Mesure des volumes'], ['separation', 'Séparation, filtration'], ['chauffage', 'Chauffage, distillation'], ['supports', 'Supports, agitation'], ['mesures', 'Mesures'], ['accessoires', 'Accessoires']];
export const VERRERIE = {
  becher: { cat: 'recipients', hauteur: 150, nom: 'Bécher', ratio: 0.85,
    contour: 'M8 6 L14 10 L14 90 Q14 96 20 96 L80 96 Q86 96 86 90 L86 6',
    int: 'M14 10 L86 10 L86 90 Q86 96 80 96 L20 96 Q14 96 14 90 Z', ny: [10, 96], n0: 0.56,
    traits: 'M86 30 L76 30 M86 48 L76 48 M86 66 L76 66 M86 84 L80 84' },
  erlenmeyer: { cat: 'recipients', hauteur: 160, nom: 'Erlenmeyer', ratio: 0.85,
    contour: 'M38 4 L62 4 M41 4 L41 36 L11 88 Q8 96 17 96 L83 96 Q92 96 89 88 L59 36 L59 4',
    int: 'M41 4 L59 4 L59 36 L89 88 Q92 96 83 96 L17 96 Q8 96 11 88 L41 36 Z', ny: [4, 96], n0: 0.33,
    traits: 'M67 50 L60 50 M73 62 L66 62 M79 74 L72 74' },
  ballon: { cat: 'recipients', hauteur: 170, nom: 'Ballon à fond rond', ratio: 0.72,
    contour: 'M40 2 L60 2 M43 2 L43 34.4 L43 34.4 L38.9 35 L34.9 35.9 L31 37 L27.3 38.4 L23.8 40.1 L20.5 42 L17.4 44.1 L14.7 46.4 L12.2 48.8 L10.1 51.4 L8.4 54.2 L6.9 57 L5.9 60 L5.3 63 L5 66 L5.1 69 L5.7 72 L6.6 75 L7.9 77.9 L9.5 80.7 L11.5 83.3 L13.8 85.9 L16.5 88.2 L19.4 90.4 L22.7 92.3 L26.1 94 L29.8 95.5 L33.6 96.8 L37.6 97.7 L41.7 98.4 L45.8 98.9 L50 99 L54.2 98.9 L58.3 98.4 L62.4 97.7 L66.4 96.8 L70.2 95.5 L73.9 94 L77.3 92.3 L80.6 90.4 L83.5 88.2 L86.2 85.9 L88.5 83.3 L90.5 80.7 L92.1 77.9 L93.4 75 L94.3 72 L94.9 69 L95 66 L94.7 63 L94.1 60 L93.1 57 L91.6 54.2 L89.9 51.4 L87.8 48.8 L85.3 46.4 L82.6 44.1 L79.5 42 L76.2 40.1 L72.7 38.4 L69 37 L65.1 35.9 L61.1 35 L57 34.4 L57 34.4 L57 2',
    int: 'M43 4 L43 34.4 L43 34.4 L38.9 35 L34.9 35.9 L31 37 L27.3 38.4 L23.8 40.1 L20.5 42 L17.4 44.1 L14.7 46.4 L12.2 48.8 L10.1 51.4 L8.4 54.2 L6.9 57 L5.9 60 L5.3 63 L5 66 L5.1 69 L5.7 72 L6.6 75 L7.9 77.9 L9.5 80.7 L11.5 83.3 L13.8 85.9 L16.5 88.2 L19.4 90.4 L22.7 92.3 L26.1 94 L29.8 95.5 L33.6 96.8 L37.6 97.7 L41.7 98.4 L45.8 98.9 L50 99 L54.2 98.9 L58.3 98.4 L62.4 97.7 L66.4 96.8 L70.2 95.5 L73.9 94 L77.3 92.3 L80.6 90.4 L83.5 88.2 L86.2 85.9 L88.5 83.3 L90.5 80.7 L92.1 77.9 L93.4 75 L94.3 72 L94.9 69 L95 66 L94.7 63 L94.1 60 L93.1 57 L91.6 54.2 L89.9 51.4 L87.8 48.8 L85.3 46.4 L82.6 44.1 L79.5 42 L76.2 40.1 L72.7 38.4 L69 37 L65.1 35.9 L61.1 35 L57 34.4 L57 34.4 L57 4 Z', ny: [4, 99], n0: 0.35, rod: [[43, 2, 57, 11]] },
  bicol: { cat: 'recipients', hauteur: 170, nom: 'Ballon bicol', ratio: 1,
    contour: 'M57 2 L57 33.8 L58.1 34 L59.2 34.3 L60.2 34.6 L61.3 35 L62.4 35.4 L63.4 35.8 L64.4 36.3 L65.4 36.8 L66.4 37.4 L67.3 37.9 L68.3 38.5 L69.2 39.2 L84.3 16.8 L93.4 26.6 L78.3 49 L82.8 62 L81.5 75.7 L74.8 87.7 L63.8 96 L50.4 99 L36.9 96.3 L25.7 88.3 L18.7 76.5 L17.2 62.8 L21.3 49.7 L30.5 39.4 L43 33.8 L43 33.8 L43 2 M40 2 L60 2 M81 16.4 L96.7 27',
    int: 'M57 4 L57 33.8 L58.1 34 L59.2 34.3 L60.2 34.6 L61.3 35 L62.4 35.4 L63.4 35.8 L64.4 36.3 L65.4 36.8 L66.4 37.4 L67.3 37.9 L68.3 38.5 L69.2 39.2 L84.3 16.8 L93.4 26.6 L78.3 49 L82.8 62 L81.5 75.7 L74.8 87.7 L63.8 96 L50.4 99 L36.9 96.3 L25.7 88.3 L18.7 76.5 L17.2 62.8 L21.3 49.7 L30.5 39.4 L43 33.8 L43 33.8 L43 4 Z', ny: [4, 99], n0: 0.35, rod: [[43, 2, 57, 9]] },
  tricol: { cat: 'recipients', hauteur: 170, nom: 'Ballon tricol', ratio: 1,
    contour: 'M57 2 L57 33.8 L58.1 34 L59.2 34.3 L60.2 34.6 L61.3 35 L62.4 35.4 L63.4 35.8 L64.4 36.3 L65.4 36.8 L66.4 37.4 L67.3 37.9 L68.3 38.5 L69.2 39.2 L84.3 16.8 L93.4 26.6 L78.3 49 L79.7 51.5 L80.8 54.2 L81.7 57 L82.4 59.8 L82.8 62.6 L83 65.5 L82.9 68.5 L82.6 71.3 L82 74.2 L81.1 77 L80 79.7 L78.7 82.2 L77.2 84.7 L75.4 87 L73.5 89.2 L71.4 91.2 L69.1 92.9 L66.6 94.5 L64.1 95.9 L61.4 97 L58.6 97.9 L55.8 98.5 L52.9 98.9 L50 99 L47.1 98.9 L44.2 98.5 L41.4 97.9 L38.6 97 L35.9 95.9 L33.4 94.5 L30.9 92.9 L28.6 91.2 L26.5 89.2 L24.6 87 L22.8 84.7 L21.3 82.2 L20 79.7 L18.9 77 L18 74.2 L17.4 71.3 L17.1 68.5 L17 65.5 L17.2 62.6 L17.6 59.8 L18.3 57 L19.2 54.2 L20.3 51.5 L21.7 49 L6.6 26.6 L15.7 16.8 L30.8 39.2 L31.7 38.5 L32.7 37.9 L33.6 37.4 L34.6 36.8 L35.6 36.3 L36.6 35.8 L37.6 35.4 L38.7 35 L39.8 34.6 L40.8 34.3 L41.9 34 L43 33.8 L43 33.8 L43 2 M40 2 L60 2 M81 16.4 L96.7 27 M3.3 27 L19 16.4',
    int: 'M57 4 L57 33.8 L58.1 34 L59.2 34.3 L60.2 34.6 L61.3 35 L62.4 35.4 L63.4 35.8 L64.4 36.3 L65.4 36.8 L66.4 37.4 L67.3 37.9 L68.3 38.5 L69.2 39.2 L84.3 16.8 L93.4 26.6 L78.3 49 L79.7 51.5 L80.8 54.2 L81.7 57 L82.4 59.8 L82.8 62.6 L83 65.5 L82.9 68.5 L82.6 71.3 L82 74.2 L81.1 77 L80 79.7 L78.7 82.2 L77.2 84.7 L75.4 87 L73.5 89.2 L71.4 91.2 L69.1 92.9 L66.6 94.5 L64.1 95.9 L61.4 97 L58.6 97.9 L55.8 98.5 L52.9 98.9 L50 99 L47.1 98.9 L44.2 98.5 L41.4 97.9 L38.6 97 L35.9 95.9 L33.4 94.5 L30.9 92.9 L28.6 91.2 L26.5 89.2 L24.6 87 L22.8 84.7 L21.3 82.2 L20 79.7 L18.9 77 L18 74.2 L17.4 71.3 L17.1 68.5 L17 65.5 L17.2 62.6 L17.6 59.8 L18.3 57 L19.2 54.2 L20.3 51.5 L21.7 49 L6.6 26.6 L15.7 16.8 L30.8 39.2 L31.7 38.5 L32.7 37.9 L33.6 37.4 L34.6 36.8 L35.6 36.3 L36.6 35.8 L37.6 35.4 L38.7 35 L39.8 34.6 L40.8 34.3 L41.9 34 L43 33.8 L43 33.8 L43 4 Z', ny: [4, 99], n0: 0.35, rod: [[43, 2, 57, 9]] },
  cristallisoir: { cat: 'recipients', hauteur: 70, nom: 'Cristallisoir', ratio: 2.1,
    contour: 'M2 6 L6 8 L6 88 Q6 96 14 96 L86 96 Q94 96 94 88 L94 8 L98 6',
    int: 'M6 8 L94 8 L94 88 Q94 96 86 96 L14 96 Q6 96 6 88 Z', ny: [8, 96], n0: 0.5 },
  capsule: { cat: 'recipients', hauteur: 50, nom: 'Capsule (évaporation)', ratio: 2.2,
    contour: 'M2 8 Q6 92 50 96 Q94 92 98 8 M2 8 L8 3',
    int: 'M3.5 12 Q8 90 50 94 Q92 90 96.5 12 Z', ny: [12, 94], n0: 0.4 },
  verreMontre: { cat: 'recipients', hauteur: 34, nom: 'Verre de montre', ratio: 3.2,
    contour: 'M2 6 Q50 140 98 6',
    int: 'M8 16 Q50 120 92 16 Z', ny: [16, 70], n0: 0.6 },
  tube: { cat: 'recipients', hauteur: 150, nom: 'Tube à essai', ratio: 0.28,
    contour: 'M24 2 L30 4 L30 80 Q30 98 50 98 Q70 98 70 80 L70 4 L76 2',
    int: 'M30 4 L70 4 L70 80 Q70 98 50 98 Q30 98 30 80 Z', ny: [4, 98], n0: 0.49, traits: '' },
  pissette: { cat: 'recipients', hauteur: 150, nom: 'Pissette', ratio: 0.62,
    contour: 'M22 32 Q12 34 12 44 L12 92 Q12 98 20 98 L80 98 Q88 98 88 92 L88 44 Q88 34 78 32 Z M36 32 L36 22 L64 22 L64 32 M47 22 L47 10 Q47 3 56 3 L97 3 M53 22 L53 14 Q53 9 59 9 L97 9',
    int: 'M12 44 Q12 34 22 32 L78 32 Q88 34 88 44 L88 92 Q88 98 80 98 L20 98 Q12 98 12 92 Z', ny: [32, 98], n0: 0.7 },
  fiole: { cat: 'volumes', hauteur: 180, nom: 'Fiole jaugée', ratio: 0.75,
    contour: 'M41 2 L59 2 M44 2 L44 46 C22 52 10 64 10 78 C10 90 24 96 50 96 C76 96 90 90 90 78 C90 64 78 52 56 46 L56 2',
    int: 'M44 4 L56 4 L56 46 C78 52 90 64 90 78 C90 90 76 96 50 96 C24 96 10 90 10 78 C10 64 22 52 44 46 Z', ny: [4, 96], n0: 0.83,
    traits: 'M40 20 L60 20' },
  pipette: { cat: 'volumes', hauteur: 260, nom: 'Pipette jaugée', ratio: 0.14,
    contour: 'M44 0 L44 34 C28 38 28 60 44 64 L48 99 M56 0 L56 34 C72 38 72 60 56 64 L52 99',
    int: 'M44 2 L56 2 L56 34 C72 38 72 60 56 64 L52 99 L48 99 L44 64 C28 60 28 38 44 34 Z', ny: [2, 99], n0: 0.61,
    traits: 'M38 14 L62 14' },
  burette: { cat: 'volumes', nom: 'Burette', ratio: 0.16, hauteur: 320,
    contour: 'M30 0 L70 0 M32 0 L32 76 Q32 78 38 79 L44 80 L44 82 M68 0 L68 76 Q68 78 62 79 L56 80 L56 82 M36 82 L64 82 Q68 82 68 84.5 Q68 87 64 87 L36 87 Q32 87 32 84.5 Q32 82 36 82 Z M68 83 L88 81 L92 81 L92 88 L88 88 L68 86 M46 87 L46 92 L48.5 99.5 M54 87 L54 92 L51.5 99.5',
    deco: [['M36 82 L64 82 Q68 82 68 84.5 Q68 87 64 87 L36 87 Q32 87 32 84.5 Q32 82 36 82 Z', '#e2e8f0', 1], ['M68 83 L88 81 L92 81 L92 88 L88 88 L68 86 Z', '#475569', 0.9]],
    int: 'M32 2 L68 2 L68 78 L32 78 Z', ny: [2, 78], n0: 0.87,
    traits: 'M68 8 L54 8 M68 18 L60 18 M68 28 L54 28 M68 38 L60 38 M68 48 L54 48 M68 58 L60 58 M68 68 L54 68' },
  eprouvette: { cat: 'volumes', hauteur: 220, nom: 'Éprouvette graduée', ratio: 0.32,
    contour: 'M22 2 L30 6 L30 88 M70 4 L70 88 M8 88 L92 88 L92 96 L8 96 Z',
    int: 'M30 6 L70 6 L70 88 L30 88 Z', ny: [6, 88], n0: 0.59,
    traits: 'M70 16 L56 16 M70 28 L62 28 M70 40 L56 40 M70 52 L62 52 M70 64 L56 64 M70 76 L62 76' },
  entonnoir: { cat: 'separation', hauteur: 110, nom: 'Entonnoir', ratio: 0.85,
    contour: 'M3 4 L97 4 L58 50 L58 99 M3 4 L42 50 L42 99',
    int: 'M7 7 L93 7 L58 47 L58 99 L42 99 L42 47 Z', ny: [7, 99], n0: 0.25 },
  ampoule: { cat: 'separation', hauteur: 230, nom: 'Ampoule à décanter', ratio: 0.5,
    contour: 'M42 1 L58 1 L58 7 L42 7 Z M45 7 L45 12 C22 22 12 40 18 56 C24 68 40 72 47 78 L47 84 M55 7 L55 12 C78 22 88 40 82 56 C76 68 60 72 53 78 L53 84 M38 84 L62 84 L62 89 L38 89 Z M62 86 L74 86 M48 89 L49 99 M52 89 L51 99',
    int: 'M45 12 C22 22 12 40 18 56 C24 68 40 72 47 78 L53 78 C60 72 76 68 82 56 C88 40 78 22 55 12 Z', ny: [12, 78], n0: 0.48,
    traits: '' },
  buchner: { cat: 'separation', hauteur: 110, nom: 'Entonnoir Büchner', ratio: 0.9,
    contour: 'M6 4 L94 4 L94 40 Q94 50 84 50 L58 50 L58 68 L56 99 M6 4 L6 40 Q6 50 16 50 L42 50 L42 68 L44 99 M6 38 L94 38 M18 42 L18 46 M30 42 L30 46 M42 42 L42 46 M54 42 L54 46 M66 42 L66 46 M78 42 L78 46',
    int: 'M6 4 L94 4 L94 38 L6 38 Z', ny: [4, 38], n0: 0.5 },
  fioleVide: { cat: 'separation', hauteur: 170, nom: 'Fiole à vide', ratio: 0.85,
    contour: 'M38 4 L62 4 M41 4 L41 36 L11 88 Q8 96 17 96 L83 96 Q92 96 89 88 L59 36 L59 4 M59 16 L84 16 L84 22 L59 22',
    int: 'M41 4 L59 4 L59 36 L89 88 Q92 96 83 96 L17 96 Q8 96 11 88 L41 36 Z', ny: [4, 96], n0: 0.2 },
  chauffeBallon: { cat: 'chauffage', hauteur: 100, nom: 'Chauffe-ballon', ratio: 1.35,
    contour: 'M1.5 9.7 L98.5 9.7 L98.5 16.7 L98.1 23.3 L97.3 29.9 L96 36.4 L94.2 42.7 L91.9 48.6 L89.1 54.2 L85.9 59.4 L82.4 64.1 L78.4 68.4 L74.2 72 L69.7 75 L64.9 77.4 L60.1 79.2 L55.1 80.2 L50 80.6 L44.9 80.2 L39.9 79.2 L35.1 77.4 L30.3 75 L25.8 72 L21.6 68.4 L17.6 64.1 L14.1 59.4 L10.9 54.2 L8.1 48.6 L5.8 42.7 L4 36.4 L2.7 29.9 L1.9 23.3 L1.5 16.7 Z M8.9 13.9 L9.4 17.8 L10.2 21.6 L11.2 25.3 L12.4 29 L13.7 32.5 L15.2 35.9 L16.9 39.1 L18.8 42.2 L20.8 45 L23 47.7 L25.3 50.2 L27.7 52.4 L30.3 54.4 L32.9 56.2 L35.6 57.7 L38.4 58.9 L41.3 59.9 L44.1 60.6 L47.1 61 L50 61.1 L52.9 61 L55.9 60.6 L58.7 59.9 L61.6 58.9 L64.4 57.7 L67.1 56.2 L69.7 54.4 L72.3 52.4 L74.7 50.2 L77 47.7 L79.2 45 L81.2 42.2 L83.1 39.1 L84.8 35.9 L86.3 32.5 L87.6 29 L88.8 25.3 L89.8 21.6 L90.6 17.8 L91.1 13.9 M35 79.9 L32.9 99.3 L66.9 99.3 L64.8 79.9 M78.8 55.6 a3.5 4.7 0 1 0 7 0 a3.5 4.7 0 1 0 -7 0',
    sol: 'M8.9 13.9 L8.9 13.9 L9.4 17.8 L10.2 21.6 L11.2 25.3 L12.4 29 L13.7 32.5 L15.2 35.9 L16.9 39.1 L18.8 42.2 L20.8 45 L23 47.7 L25.3 50.2 L27.7 52.4 L30.3 54.4 L32.9 56.2 L35.6 57.7 L38.4 58.9 L41.3 59.9 L44.1 60.6 L47.1 61 L50 61.1 L52.9 61 L55.9 60.6 L58.7 59.9 L61.6 58.9 L64.4 57.7 L67.1 56.2 L69.7 54.4 L72.3 52.4 L74.7 50.2 L77 47.7 L79.2 45 L81.2 42.2 L83.1 39.1 L84.8 35.9 L86.3 32.5 L87.6 29 L88.8 25.3 L89.8 21.6 L90.6 17.8 L91.1 13.9 L91.1 13.9 Z', rdef: '#f87171',
    deco: [['M1.5 9.7 L98.5 9.7 L98.5 16.7 L98.1 23.3 L97.3 29.9 L96 36.4 L94.2 42.7 L91.9 48.6 L89.1 54.2 L85.9 59.4 L82.4 64.1 L78.4 68.4 L74.2 72 L69.7 75 L64.9 77.4 L60.1 79.2 L55.1 80.2 L50 80.6 L44.9 80.2 L39.9 79.2 L35.1 77.4 L30.3 75 L25.8 72 L21.6 68.4 L17.6 64.1 L14.1 59.4 L10.9 54.2 L8.1 48.6 L5.8 42.7 L4 36.4 L2.7 29.9 L1.9 23.3 L1.5 16.7 Z', '#cbd5e1', 0.95], ['M35 79.9 L32.9 99.3 L66.9 99.3 L64.8 79.9 Z', '#94a3b8', 0.95]] },
  bunsen: { cat: 'chauffage', hauteur: 150, nom: 'Bec Bunsen', ratio: 0.5,
    contour: 'M8 92 L92 92 L92 99 L8 99 Z M40 92 L40 44 L60 44 L60 92 M40 72 L60 72 M45 62 L55 62 L55 67 L45 67 Z M60 85 L84 85',
    sol: 'M50 4 C34 20 38 32 50 42 C62 32 66 20 50 4 Z', rdef: '#fb923c',
    deco: [['M8 92 L92 92 L92 99 L8 99 Z', '#94a3b8', 0.9], ['M40 44 L60 44 L60 92 L40 92 Z', '#cbd5e1', 0.9], ['M50 20 C45 28 46 35 50 41 C54 35 55 28 50 20 Z', '#60a5fa', 0.75, 1]] },
  refrigerant: { cat: 'chauffage', hauteur: 260, nom: 'Réfrigérant droit', ratio: 0.26,
    contour: 'M44 0 L44 100 M56 0 L56 100 M30 12 Q30 8 38 7.5 L44 7 M70 12 Q70 8 62 7.5 L56 7 M30 88 Q30 92 38 92.5 L44 93 M70 88 Q70 92 62 92.5 L56 93 M30 12 L30 88 M70 12 L70 88 M70 19 L90 19 M70 25 L90 25 M88 17.5 L95 17.5 L95 26.5 L88 26.5 M30 75 L10 75 M30 81 L10 81 M12 73.5 L5 73.5 L5 82.5 L12 82.5',
    sol: 'M30 12 Q30 8 38 7.5 L44 7 L44 93 L38 92.5 Q30 92 30 88 Z M56 7 L62 7.5 Q70 8 70 12 L70 88 Q70 92 62 92.5 L56 93 Z M70 19 L90 19 L90 25 L70 25 Z M30 75 L10 75 L10 81 L30 81 Z', rdef: '#bfdbfe', traits: '',
    verre: 'M44 0 L56 0 L56 100 L44 100 Z', rod: [[44, 0, 56, 5], [44, 95, 56, 100]] },
  vigreux: { cat: 'chauffage', hauteur: 220, nom: 'Colonne de Vigreux', ratio: 0.2,
    contour: 'M30 0 L30 100 M70 0 L70 100 M30 12 L47 16 L30 20 M70 20 L53 24 L70 28 M30 30 L47 34 L30 38 M70 38 L53 42 L70 46 M30 48 L47 52 L30 56 M70 56 L53 60 L70 64 M30 66 L47 70 L30 74 M70 74 L53 78 L70 82',
    verre: 'M30 0 L70 0 L70 100 L30 100 Z', rod: [[30, 0, 70, 4], [30, 96, 70, 100]] },
  coude: { cat: 'chauffage', hauteur: 110, nom: 'Raccord coudé (tête de distillation)', ratio: 1,
    contour: 'M42 100 L42 34 Q42 30 44 30 M58 100 L58 54 Q58 46 66 46 L100 46 M56 30 L100 30 M44 30 L44 0 M56 30 L56 0 M44 0 L56 0',
    verre: 'M44 0 L56 0 L56 30 L100 30 L100 46 L66 46 Q58 46 58 54 L58 100 L42 100 L42 34 Q42 30 44 30 Z', rod: [[44, 0, 56, 7], [42, 92, 58, 100], [93, 30, 100, 46]] },
  potence: { cat: 'supports', hauteur: 300, nom: 'Potence (support et pince)', ratio: 0.5,   // dessinée par potenceSvg (épaisseurs constantes)
    contour: 'M0 96 L56 96 L56 100 L0 100 Z M40 2 L40 96 M40 24 L92 24' },
  pince: { cat: 'supports', hauteur: 40, nom: 'Noix et pince seules', ratio: 2.4,
    contour: 'M2 30 L22 30 L22 70 L2 70 Z M22 50 L88 50' },
  agitateur: { cat: 'supports', hauteur: 60, nom: 'Agitateur magnétique', ratio: 1.6,
    contour: 'M2 4 Q2 0 8 0 L92 0 Q98 0 98 4 L98 14 L2 14 Z M6 14 L94 14 L94 90 Q94 98 86 98 L14 98 Q6 98 6 90 Z M32 58 m-11 0 a11 13 0 1 0 22 0 a11 13 0 1 0 -22 0 M68 58 m-11 0 a11 13 0 1 0 22 0 a11 13 0 1 0 -22 0 M32 58 L32 46 M68 58 L76 49',
    sol: 'M2 4 Q2 0 8 0 L92 0 Q98 0 98 4 L98 14 L2 14 Z', rdef: '#f1f5f9',
    deco: [['M6 14 L94 14 L94 90 Q94 98 86 98 L14 98 Q6 98 6 90 Z', '#cbd5e1', 1], ['M32 58 m-11 0 a11 13 0 1 0 22 0 a11 13 0 1 0 -22 0 M68 58 m-11 0 a11 13 0 1 0 22 0 a11 13 0 1 0 -22 0', '#f8fafc', 1], ['M47 80 m-3 0 a3 3.5 0 1 0 6 0 a3 3.5 0 1 0 -6 0', '#f97316', 1, 1]] },
  barreau: { cat: 'supports', hauteur: 14, nom: 'Barreau aimanté', ratio: 3.4,
    contour: 'M12 6 Q2 50 12 94 L88 94 Q98 50 88 6 Z', sol: 'M12 6 Q2 50 12 94 L88 94 Q98 50 88 6 Z', rdef: '#f8fafc' },
  paillasse: { cat: 'supports', hauteur: 60, nom: 'Paillasse', ratio: 8,
    contour: 'M0 0 L100 0 L100 22 L0 22 Z M4 22 L4 100 M96 22 L96 100', sol: 'M0 0 L100 0 L100 22 L0 22 Z', rdef: '#d6d3d1' },
  thermometre: { cat: 'mesures', hauteur: 200, nom: 'Thermomètre', ratio: 0.12, fixe: 1,
    contour: 'M42 4 Q42 0 50 0 Q58 0 58 4 L58 84 C64 87 66 93 61 97 C56 101 44 101 39 97 C34 93 36 87 42 84 Z',
    int: 'M46 6 L54 6 L54 86 C60 89 60 94 56 96 C52 98 48 98 44 96 C40 94 40 89 46 86 Z', ny: [6, 98], n0: 0.45, rdef: '#dc2626',
    traits: 'M58 14 L50 14 M58 26 L52 26 M58 38 L50 38 M58 50 L52 50 M58 62 L50 62 M58 74 L52 74' },
  electrode: { cat: 'mesures', hauteur: 170, nom: 'Électrode (sonde)', ratio: 0.2,
    contour: 'M34 0 L66 0 Q70 0 70 4 L70 16 L30 16 L30 4 Q30 0 34 0 Z M33 16 L33 74 Q33 78 38 81 L43 84 L43 89 M67 16 L67 74 Q67 78 62 81 L57 84 L57 89 M43 89 C33 91 33 99.5 50 99.6 C67 99.5 67 91 57 89',
    verre: 'M33 16 L67 16 L67 74 Q67 78 62 81 L57 84 L57 89 C67 91 67 99.5 50 99.6 C33 99.5 33 91 43 89 L43 84 L38 81 Q33 78 33 74 Z',
    sol: 'M43 89 C33 91 33 99.5 50 99.6 C67 99.5 67 91 57 89 Z', rdef: '#bae6fd',
    deco: [['M34 0 L66 0 Q70 0 70 4 L70 16 L30 16 L30 4 Q30 0 34 0 Z', '#334155', 0.95]],
    traits: 'M50 18 L50 90 M33 70 L37 70' },
  phmetre: { cat: 'mesures', hauteur: 90, nom: 'Appareil de mesure (pH-mètre…)', ratio: 1.25,
    contour: 'M14 8 L86 8 Q96 8 96 18 L96 88 Q96 96 88 96 L12 96 Q4 96 4 88 L4 18 Q4 8 14 8 Z M14 18 L86 18 L86 48 L14 48 Z M40 0 L60 0 L60 8 L40 8 Z M20 66 L36 66 L36 78 L20 78 Z M42 66 L58 66 L58 78 L42 78 Z M64 66 L80 66 L80 78 L64 78 Z',
    sol: 'M14 18 L86 18 L86 48 L14 48 Z', rdef: '#bbf7d0',
    deco: [['M14 8 L86 8 Q96 8 96 18 L96 88 Q96 96 88 96 L12 96 Q4 96 4 88 L4 18 Q4 8 14 8 Z', '#e2e8f0', 1], ['M40 0 L60 0 L60 8 L40 8 Z', '#64748b', 1], ['M20 66 L36 66 L36 78 L20 78 Z M42 66 L58 66 L58 78 L42 78 Z M64 66 L80 66 L80 78 L64 78 Z', '#94a3b8', 0.9]] },
  cuve: { cat: 'mesures', hauteur: 70, nom: 'Cuve de spectrophotomètre', ratio: 0.5,
    contour: 'M10 2 L90 2 L90 98 L10 98 Z M10 12 L90 12',
    int: 'M10 12 L90 12 L90 98 L10 98 Z', ny: [12, 98], n0: 0.75 },
  ampouleCoulee: { cat: 'separation', hauteur: 200, nom: 'Ampoule de coulée', ratio: 0.34,
    contour: 'M39 0 L61 0 L61 6 L39 6 Z M43 6 L43 12 L26 19 L26 64 L44 73 L44 80 M57 6 L57 12 L74 19 L74 64 L56 73 L56 80 M35 80 L65 80 L65 87 L35 87 Z M65 83.5 L78 83.5 M47 87 L48.5 100 M53 87 L51.5 100',
    int: 'M43 12 L26 19 L26 64 L44 73 L56 73 L74 64 L74 19 L57 12 Z', ny: [14, 72], n0: 0.6,
    traits: 'M74 26 L65 26 M74 33 L68 33 M74 40 L65 40 M74 47 L68 47 M74 54 L65 54' },
  pierrePonce: { cat: 'accessoires', hauteur: 14, nom: 'Pierre ponce (grains)', ratio: 2.2,
    contour: 'M4 74 L16 38 L33 50 L30 92 L8 94 Z M38 62 L54 24 L73 42 L66 90 L42 92 Z M75 74 L87 50 L98 66 L93 95 L78 94 Z',
    sol: 'M4 74 L16 38 L33 50 L30 92 L8 94 Z M38 62 L54 24 L73 42 L66 90 L42 92 Z M75 74 L87 50 L98 66 L93 95 L78 94 Z', rdef: '#a8a29e' },
  elevateur: { cat: 'supports', hauteur: 50, nom: 'Support élévateur', ratio: 1.5,
    contour: 'M3 0 L97 0 L97 11 L3 11 Z M3 89 L97 89 L97 100 L3 100 Z M14 11 L86 89 M86 11 L14 89 M50 50 L98 50 M96 43 L100 43 L100 57 L96 57',
    sol: 'M3 0 L97 0 L97 11 L3 11 Z M3 89 L97 89 L97 100 L3 100 Z', rdef: '#cbd5e1' },
  bouchon: { cat: 'accessoires', hauteur: 30, nom: 'Bouchon', ratio: 1.2,
    contour: 'M6 4 L94 4 L82 96 L18 96 Z', sol: 'M6 4 L94 4 L82 96 L18 96 Z', rdef: '#a8a29e' },
  tubeCoude: { cat: 'accessoires', hauteur: 120, nom: 'Tube coudé', ratio: 1,
    contour: 'M44 100 L44 22 Q44 4 62 4 L100 4 M56 100 L56 24 Q56 16 64 16 L100 16' },
};
// Points d'emboîtement de chaque élément (boîte 100 × 100) : quand on approche un élément d'un autre, deux points compatibles se rejoignent.
//  col (ouverture) ↔ pointe (bout qui entre dans une ouverture) ou bouchon ; fond (dessous) ↔ plateau (dessus d'un support) ; tenue (endroit tenu) ↔ pince.
export const ANCRES = {
  becher: [['col', 50, 8], ['fond', 50, 96]], erlenmeyer: [['col', 50, 4], ['fond', 50, 96], ['tenue', 50, 22]],
  ballon: [['col', 50, 2, { p: 84 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]],
  bicol: [['col', 50, 2, { p: 84 }], ['col', 88.8, 21.7, { r: 34, p: 78 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]],
  tricol: [['col', 50, 2, { p: 84 }], ['col', 11.2, 21.7, { r: -34, p: 78 }], ['col', 88.8, 21.7, { r: 34, p: 78 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]],
  cristallisoir: [['fond', 50, 96]], capsule: [['fond', 50, 96]], verreMontre: [['fond', 50, 74]],
  tube: [['col', 50, 3], ['fond', 50, 98], ['tenue', 50, 25]], pissette: [['fond', 50, 98]],
  fiole: [['col', 50, 2], ['fond', 50, 96], ['tenue', 50, 15]], pipette: [['pointe', 50, 99], ['tenue', 50, 12]],
  burette: [['pointe', 50, 99], ['tenue', 50, 40], ['col', 50, 1]], eprouvette: [['col', 50, 4], ['fond', 50, 96]],
  entonnoir: [['pointe', 50, 99], ['col', 50, 4], ['tenue', 50, 70]], ampoule: [['pointe', 50, 99], ['col', 50, 1], ['tenue', 50, 10]],
  buchner: [['pointe', 50, 99], ['col', 50, 4]], fioleVide: [['col', 50, 4], ['fond', 50, 96], ['tenue', 50, 22]],
  chauffeBallon: [['plateau', 50, 61.1], ['fond', 50, 99]], bunsen: [['fond', 50, 99]],
  refrigerant: [['col', 50, 0], ['pointe', 50, 100], ['tenue', 50, 50], ['eau', 6, 77], ['eau', 94, 23]], vigreux: [['col', 50, 0], ['pointe', 50, 100], ['tenue', 50, 50]],
  coude: [['pointe', 50, 100], ['pointe', 100, 38, { r: -60, h: 1 }], ['col', 50, 0, { p: 45 }]], potence: [['pince', 92, 24], ['plateau', 26, 96]],
  pince: [['pince', 92, 50]], agitateur: [['plateau', 50, 4], ['fond', 50, 98]], barreau: [['fond', 50, 94]],
  thermometre: [['pointe', 50, 99, { plonge: 1 }], ['tenue', 50, 30]], electrode: [['pointe', 50, 99], ['tenue', 50, 25]],
  phmetre: [['fond', 50, 96]], cuve: [['col', 50, 2], ['fond', 50, 98]], bouchon: [['bouchon', 50, 96]],
  tubeCoude: [['pointe', 50, 100], ['pointe', 100, 10]],
  ampouleCoulee: [['pointe', 50, 100], ['tenue', 50, 40]], pierrePonce: [['grain', 50, 90]], elevateur: [['plateau', 50, 0], ['fond', 50, 100]],
};
export const PAIRES = { col: ['pointe', 'bouchon'], pointe: ['col'], bouchon: ['col'], fond: ['plateau'], plateau: ['fond'], tenue: ['pince'], pince: ['tenue'], dedans: ['grain'], grain: ['dedans'] };
// Points d'emboîtement d'un élément du dessin, en coordonnées du dessin (rotation et miroir compris)
export function ancresMonde(e) {
  if (e.t !== 'verre' || !ANCRES[e.v]) return [];
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2, a = (e.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return ANCRES[e.v].map(([k, ax, ay, o], n) => {
    let x = e.x + (e.fx ? 100 - ax : ax) / 100 * e.w, y = e.y + ay / 100 * e.h;
    const dx = x - cx, dy = y - cy; x = cx + dx * c - dy * s; y = cy + dx * s + dy * c;
    return { k, x, y, n, o: o || {} };
  });
}
// Décalage qui emboîte l'élément e (en cours de déplacement) sur l'un des autres, si deux points compatibles sont à moins de « seuil » ; sinon null
export function emboiter(e, autres, seuil) {
  let mieux = null;
  const miennes = ancresMonde(e);
  for (const o of autres) for (const b of ancresMonde(o)) for (const m of miennes) {
    if (!(PAIRES[m.k] || []).includes(b.k)) continue;
    const ent = m.k === 'pointe' && b.k === 'col' ? Math.min(12, o.h * 0.08) : 0;   // une pointe entre un peu dans l'ouverture
    const dx = b.x - m.x, dy = b.y + ent - m.y, d = Math.hypot(dx, dy);
    if (d < seuil && (!mieux || d < mieux.d)) mieux = { dx, dy, d, x: b.x, y: b.y };
  }
  return mieux;
}
const num = (v, min, max, def = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.round(Math.min(max, Math.max(min, n)) * 10) / 10 : def; };
function couleur(v) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v || '').trim());
  if (!m) return '';
  const h = m[1].toLowerCase();
  return '#' + (h.length === 3 ? h.split('').map(x => x + x).join('') : h);
}
// Contrôle d'un élément : null s'il est invalide
function elementSur(x, W, H) {
  if (!x || typeof x !== 'object' || !TYPES_DESSIN.includes(x.t)) return null;
  const bx = v => num(v, -W, 2 * W), by = v => num(v, -H, 2 * H);
  const o = { t: x.t, c: couleur(x.c) || '#111827', e: num(x.e, 0.5, 20, 2) };
  if (x.p) o.p = 1;
  const r = couleur(x.r); if (r) o.r = r;
  if (x.t === 'ligne') { Object.assign(o, { x1: bx(x.x1), y1: by(x.y1), x2: bx(x.x2), y2: by(x.y2) }); if ([1, 2].includes(Number(x.fl))) o.fl = Number(x.fl); delete o.r; return o; }
  if (x.t === 'tuyau') { Object.assign(o, { x1: bx(x.x1), y1: by(x.y1), x2: bx(x.x2), y2: by(x.y2), qx: bx(x.qx), qy: by(x.qy) }); delete o.p; return o; }
  if (x.t === 'trait') {
    const pts = (Array.isArray(x.pts) ? x.pts : []).slice(0, POINTS_MAX).map((v, i) => (i % 2 ? by(v) : bx(v)));
    if (pts.length < 4) return null;
    o.pts = pts.length % 2 ? pts.slice(0, -1) : pts; delete o.r; return o;
  }
  if (x.t === 'texte') {
    const txt = String(x.txt ?? '').replace(/\r/g, '').slice(0, TEXTE_MAX);
    if (!txt.trim()) return null;
    Object.assign(o, { x: bx(x.x), y: by(x.y), txt, ts: num(x.ts, 8, 72, 18) }); if (x.b) o.b = 1; if (x.ch) o.ch = 1; delete o.e; delete o.p;
    const rt = num(x.rot, -180, 180, 0); if (rt) o.rot = rt; return o;
  }
  Object.assign(o, { x: bx(x.x), y: by(x.y), w: num(x.w, 1, 2 * W, 10), h: num(x.h, 1, 2 * H, 10) });
  if (x.t === 'verre') { const v = VERRERIE[x.v]; if (!v) return null; o.v = x.v; if (v.int && x.n !== undefined && x.n !== null && x.n !== '') o.n = num(x.n, 0, 1, v.n0); }
  const rot = num(x.rot, -180, 180, 0); if (rot) o.rot = rot;
  if (x.fx) o.fx = 1;
  if (x.t === 'image') { if (typeof x.src !== 'string' || x.src.length > IMAGE_DESSIN_MAX + 2000 || !RE_IMAGE.test(x.src)) return null; o.src = x.src; delete o.r; delete o.p; delete o.c; delete o.e; }
  return o;
}
export function dessinSur(f) {
  if (!f || typeof f !== 'object') return null;
  const w = num(f.w, 100, DESSIN_W_MAX, 640), h = num(f.h, 60, DESSIN_H_MAX, 400);
  let n = 0, ni = 0;
  const el = (Array.isArray(f.el) ? f.el : []).slice(0, ELEMENTS_MAX).map(x => elementSur(x, w, h)).filter(x => { if (!x) return false; if (x.t === 'trait') { n += x.pts.length; if (n > POINTS_MAX) return false; } if (x.t === 'image' && ++ni > IMAGES_MAX) return false; return true; });
  if (!el.length) return null;
  return { k: 'dessin', w, h, el };
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = v => Math.round(v * 10) / 10;
// Pointe de flèche (triangle plein) au point (x2, y2), dans la direction (x1, y1) → (x2, y2)
export function pointeFleche(x1, y1, x2, y2, e) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, t = Math.max(9, e * 4), d = t * 0.45;
  const bx = x2 - ux * t, by = y2 - uy * t;
  return `${r1(x2)},${r1(y2)} ${r1(bx - uy * d)},${r1(by + ux * d)} ${r1(bx + uy * d)},${r1(by - ux * d)}`;
}
// Largeur approchée d'un texte (pour la boîte de sélection et la taille du dessin)
export const boiteTexte = x => { const lignes = String(x.txt).split('\n'); return { x: x.x, y: x.y, w: Math.max(...lignes.map(l => l.length)) * x.ts * 0.56 + 2, h: lignes.length * x.ts * 1.25 }; };
// Boîte englobante d'un élément
// Tuyau : courbe de Bézier quadratique dont le point de contrôle C est tel que la courbe passe par q à mi-parcours (C = 2q − (p1 + p2)/2)
export const controleTuyau = x => [2 * x.qx - (x.x1 + x.x2) / 2, 2 * x.qy - (x.y1 + x.y2) / 2];
export function pointsTuyau(x, n = 24) {
  const [cx, cy] = controleTuyau(x), P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; P.push([u * u * x.x1 + 2 * u * t * cx + t * t * x.x2, u * u * x.y1 + 2 * u * t * cy + t * t * x.y2]); }
  return P;
}
export function boite(x) {
  if (x.t === 'ligne') return { x: Math.min(x.x1, x.x2), y: Math.min(x.y1, x.y2), w: Math.abs(x.x2 - x.x1), h: Math.abs(x.y2 - x.y1) };
  if (x.t === 'tuyau') { const P = pointsTuyau(x, 16), xs = P.map(p => p[0]), ys = P.map(p => p[1]); const a = Math.min(...xs), b = Math.min(...ys); return { x: a, y: b, w: Math.max(...xs) - a, h: Math.max(...ys) - b }; }
  if (x.t === 'trait') { const xs = x.pts.filter((_, i) => i % 2 === 0), ys = x.pts.filter((_, i) => i % 2 === 1); const a = Math.min(...xs), b = Math.min(...ys); return { x: a, y: b, w: Math.max(...xs) - a, h: Math.max(...ys) - b }; }
  if (x.t === 'texte') return boiteTexte(x);
  return { x: x.x, y: x.y, w: x.w, h: x.h };
}

// Rotation (degrés, autour du centre de la boîte) et retournement horizontal des formes, du matériel, des images et des textes
export const centre = x => { const b = boite(x); return { cx: b.x + b.w / 2, cy: b.y + b.h / 2 }; };
export function boiteVue(x) {   // boîte englobante à l'écran (rotation comprise)
  const b = boite(x); if (!x.rot) return b;
  const a = x.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = b.w * c + b.h * s, h = b.w * s + b.h * c;
  return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h };
}
const enveloppe = (x, svg) => {
  if (!x.rot && !x.fx) return svg;
  const { cx, cy } = centre(x), t = [];
  if (x.rot) t.push(`rotate(${x.rot} ${r1(cx)} ${r1(cy)})`);
  if (x.fx) t.push(`translate(${r1(2 * cx)} 0) scale(-1 1)`);
  return `<g transform="${t.join(' ')}">${svg}</g>`;
};
// Formules chimiques écrites simplement (comme ChemText) : H2O → H₂O, SO4^2- → SO₄²⁻, Fe^3+ → Fe³⁺, Cu(OH)2 → Cu(OH)₂.
// Les unités (cm3, m2, dm3, s-1…) ne sont pas touchées.
const IND = '₀₁₂₃₄₅₆₇₈₉', EXP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻' };
export function formuleChimique(t) {
  return String(t)
    .replace(/\^(\d*[+\-−])/g, (_, m) => [...m].map(c => EXP[c]).join(''))
    .replace(/\^(\d+)/g, (_, m) => [...m].map(c => EXP[c]).join(''))
    .replace(/([A-Za-z)\]])(\d+)/g, (m, a, n, k, tout) => {
      // indice seulement après un symbole chimique (le mot contient une majuscule) ou une parenthèse : cm3, m2, essai2 restent tels quels
      const mot = (tout.slice(0, k + 1).match(/[A-Za-z]+$/) || [''])[0];
      return a === ')' || a === ']' || /[A-Z]/.test(mot) ? a + [...n].map(c => IND[c]).join('') : m;
    });
}
// Un élément → SVG (chaîne). Utilisé pour l'éditeur (sans les attributs d'interaction) et pour l'image finale.
export function elementSvg(x, id = 0) {
  if (x.t === 'verre' && (x.v === 'potence' || x.v === 'pince')) return potenceSvg(x, id);
  if (x.t === 'verre' && VERRERIE[x.v]) {
    const v = VERRERIE[x.v];
    const vitre = v.int ? enveloppe(x, `<g ${trLocal(x)}>${vitreSvg(v, id)}</g>`) : '';
    return vitre + liquideSvg(x, v, id) + enveloppe(x, elementSvg0(x, id));
  }
  return enveloppe(x, elementSvg0(x, id));
}
// ── potence : tige, socle (du côté opposé à la pince, pour ne pas buter contre le montage), noix, bras et pince à mâchoires garnies ──
export const POTENCE = { tige: 0.40, socle: [0.14, 0.66], pince: 0.92, haut: 0.24 };   // socle centré sur la tige, assez court pour se glisser entre deux pièces
function potenceSvg(x, id) {
  const f = x.fx ? -1 : 1, X = k => r1(x.fx ? x.x + x.w * (1 - k) : x.x + x.w * k);
  const seule = x.v === 'pince', yp = r1(x.y + x.h * (seule ? 0.5 : POTENCE.haut)), tige = seule ? X(0.1) : X(POTENCE.tige), bout = X(POTENCE.pince);
  const met = `mt${id}`, metV = `mv${id}`;
  let s = `<linearGradient id="${met}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#64748b"/><stop offset=".45" stop-color="#e2e8f0"/><stop offset="1" stop-color="#64748b"/></linearGradient>`
    + `<linearGradient id="${metV}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#94a3b8"/><stop offset=".4" stop-color="#e2e8f0"/><stop offset="1" stop-color="#64748b"/></linearGradient>`;
  if (!seule) {
    const yb = r1(x.y + x.h), y0 = r1(x.y + x.h * 0.02), s0 = Math.min(X(POTENCE.socle[0]), X(POTENCE.socle[1])), s1 = Math.max(X(POTENCE.socle[0]), X(POTENCE.socle[1]));
    s += `<rect x="${s0}" y="${r1(yb - 10)}" width="${r1(s1 - s0)}" height="10" rx="3" fill="url(#${metV})" stroke="#475569" stroke-width="1.2"/>`
      + `<rect x="${r1(tige - 2.6)}" y="${y0}" width="5.2" height="${r1(yb - 10 - y0)}" rx="2" fill="url(#${met})" stroke="#475569" stroke-width=".8"/>`;
  }
  const a0 = r1(tige + f * 8), a1 = r1(bout - f * 13);
  s += `<rect x="${r1(Math.min(a0, a1))}" y="${r1(yp - 2.2)}" width="${r1(Math.abs(a1 - a0))}" height="4.4" rx="2" fill="url(#${metV})" stroke="#475569" stroke-width=".8"/>`
    + `<rect x="${r1(tige - 8)}" y="${r1(yp - 8)}" width="16" height="16" rx="3" fill="#475569" stroke="#1e293b" stroke-width="1"/><circle cx="${tige}" cy="${yp}" r="2.4" fill="#cbd5e1"/>`
    + `<rect x="${r1(f > 0 ? tige - 14 : tige + 8)}" y="${r1(yp - 2)}" width="6" height="4" rx="1" fill="#334155"/>`
    + `<rect x="${r1(bout - 13)}" y="${r1(yp - 7.5)}" width="26" height="15" rx="7" fill="none" stroke="#334155" stroke-width="2.4"/>`
    + `<rect x="${r1(bout - 11.5)}" y="${r1(yp - 5)}" width="4" height="10" rx="1.5" fill="#d6a46a"/><rect x="${r1(bout + 7.5)}" y="${r1(yp - 5)}" width="4" height="10" rx="1.5" fill="#d6a46a"/>`
    + `<rect x="${r1(bout - 2)}" y="${r1(yp - 12)}" width="4" height="5" rx="1" fill="#334155"/>`;
  return s;
}
// ── rendu de la verrerie : verre légèrement teinté, liquide horizontal (volume conservé quand on penche), reflet, rodages ──
const trLocal = x => `transform="translate(${x.x} ${x.y}) scale(${r1(x.w / 100 * 1000) / 1000} ${r1(x.h / 100 * 1000) / 1000})"`;
// verre : teinte très légère, plus marquée sur les bords (épaisseur du verre vue de profil)
function vitreSvg(v, id) {
  return `<linearGradient id="vt${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfdbfe" stop-opacity=".55"/><stop offset=".14" stop-color="#eff6ff" stop-opacity=".35"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".15"/><stop offset=".86" stop-color="#eff6ff" stop-opacity=".35"/><stop offset="1" stop-color="#bfdbfe" stop-opacity=".6"/></linearGradient>`
    + `<path d="${v.int}" fill="url(#vt${id})" stroke="none"/>`;
}
function verreCorps(x, v, id) {
  const coul = x.r || '';
  let s = '';
  if (v.deco) s += v.deco.filter(dc => !dc[3]).map(([d, f, o]) => `<path d="${d}" fill="${f}" fill-opacity="${o}" stroke="none"/>`).join('');
  if (v.verre) s += `<linearGradient id="vv${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfdbfe" stop-opacity=".6"/><stop offset=".3" stop-color="#fff" stop-opacity=".7"/><stop offset=".55" stop-color="#eff6ff" stop-opacity=".35"/><stop offset="1" stop-color="#bfdbfe" stop-opacity=".6"/></linearGradient><path d="${v.verre}" fill="url(#vv${id})" stroke="none"/>`;
  if (v.sol && coul && !v.int) {   // zones colorées fixes (flamme, écran, chauffe-ballon, gaine d'eau…) : léger dégradé
    s += `<linearGradient id="sg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eclaircir(coul, 0.45)}"/><stop offset="1" stop-color="${coul}"/></linearGradient><path d="${v.sol}" fill="url(#sg${id})" fill-opacity="0.92" stroke="none"/>`;
  }
  if (v.deco) s += v.deco.filter(dc => dc[3]).map(([d, f, o]) => `<path d="${d}" fill="${f}" fill-opacity="${o}" stroke="none"/>`).join('');
  if (v.rod) s += v.rod.map(([a, b, c, d]) => `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" fill="#94a3b8" fill-opacity=".28" stroke="none"/>`).join('');   // rodages (verre dépoli)
  if (v.int) {   // reflet : bande claire verticale, qui suit le verre
    s += `<linearGradient id="rf${id}" x1="0" y1="0" x2="1" y2="0"><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff" stop-opacity=".75"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#fff" stop-opacity="0"/><stop offset=".83" stop-color="#fff" stop-opacity=".35"/><stop offset=".88" stop-color="#fff" stop-opacity="0"/></linearGradient>`
      + `<path d="${v.int}" fill="url(#rf${id})" stroke="none"/>`;
  }
  s += `<path d="${v.contour}" fill="none" stroke="${x.c}" stroke-width="${x.e}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  if (v.traits) s += `<path d="${v.traits}" fill="none" stroke="${x.c}" stroke-width="${r1(Math.max(0.6, x.e * 0.5))}" vector-effect="non-scaling-stroke"/>`;
  return s;
}
function eclaircir(hex, f) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
  const n = parseInt(m[1], 16), c = k => Math.round(((n >> k) & 255) + (255 - ((n >> k) & 255)) * f);
  return `#${[16, 8, 0].map(k => c(k).toString(16).padStart(2, '0')).join('')}`;
}
function assombrir(hex, f) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
  const n = parseInt(m[1], 16), c = k => Math.round(((n >> k) & 255) * (1 - f));
  return `#${[16, 8, 0].map(k => c(k).toString(16).padStart(2, '0')).join('')}`;
}
// Tracé SVG (absolu : M L H V C Q Z) → polygone(s) aplatis
const CACHE_POLY = new Map();
export function aplatir(d) {
  if (CACHE_POLY.has(d)) return CACHE_POLY.get(d);
  const t = d.match(/[MLHVCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) || [], polys = [];
  let cur = [], i = 0, cmd = '', x = 0, y = 0, x0 = 0, y0 = 0;
  const num = () => parseFloat(t[i++]);
  while (i < t.length) {
    if (/[A-Za-z]/.test(t[i])) cmd = t[i++].toUpperCase();
    if (cmd === 'M') { if (cur.length > 2) polys.push(cur); x = num(); y = num(); x0 = x; y0 = y; cur = [[x, y]]; cmd = 'L'; }
    else if (cmd === 'L') { x = num(); y = num(); cur.push([x, y]); }
    else if (cmd === 'H') { x = num(); cur.push([x, y]); }
    else if (cmd === 'V') { y = num(); cur.push([x, y]); }
    else if (cmd === 'C') { const a = [num(), num()], b = [num(), num()], e = [num(), num()]; for (let k = 1; k <= 12; k++) { const u = k / 12, w = 1 - u; cur.push([w * w * w * x + 3 * w * w * u * a[0] + 3 * w * u * u * b[0] + u * u * u * e[0], w * w * w * y + 3 * w * w * u * a[1] + 3 * w * u * u * b[1] + u * u * u * e[1]]); } [x, y] = e; }
    else if (cmd === 'Q') { const a = [num(), num()], e = [num(), num()]; for (let k = 1; k <= 10; k++) { const u = k / 10, w = 1 - u; cur.push([w * w * x + 2 * w * u * a[0] + u * u * e[0], w * w * y + 2 * w * u * a[1] + u * u * e[1]]); } [x, y] = e; }
    else if (cmd === 'Z') { x = x0; y = y0; if (cur.length > 2) polys.push(cur); cur = []; }
    else i++;
  }
  if (cur.length > 2) polys.push(cur);
  CACHE_POLY.set(d, polys);
  return polys;
}
// aire de la partie d'un polygone située sous la droite horizontale y = c (y vers le bas)
function aireSous(poly, c) {
  const out = [];
  for (let k = 0; k < poly.length; k++) {
    const P = poly[k], Q = poly[(k + 1) % poly.length], inP = P[1] >= c, inQ = Q[1] >= c;
    if (inP) out.push(P);
    if (inP !== inQ) { const u = (c - P[1]) / (Q[1] - P[1]); out.push([P[0] + u * (Q[0] - P[0]), c]); }
  }
  let a = 0; for (let k = 0; k < out.length; k++) { const P = out[k], Q = out[(k + 1) % out.length]; a += P[0] * Q[1] - Q[0] * P[1]; }
  return Math.abs(a) / 2;
}
// matrice locale (boîte 100 × 100) → dessin, rotation et miroir compris
function versMonde(x) {
  const { cx, cy } = centre(x), a = (x.rot || 0) * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), sx = x.w / 100, sy = x.h / 100;
  return ([px, py]) => {
    let X = x.x + px * sx, Y = x.y + py * sy;
    if (x.fx) X = 2 * cx - X;
    const dx = X - cx, dy = Y - cy;
    return [cx + dx * co - dy * si, cy + dx * si + dy * co];
  };
}
// Hauteur (dans le dessin) de la surface du liquide : même volume (aire) que la pièce droite remplie au niveau n
export function niveauLiquide(x, v = VERRERIE[x.v]) {
  const n = x.n ?? v.n0, yn = v.ny[0] + (1 - n) * (v.ny[1] - v.ny[0]);
  const polys = aplatir(v.int);
  const droit = polys.reduce((t, p) => t + aireSous(p, yn), 0) * (x.w / 100) * (x.h / 100);
  const M = versMonde(x), mondes = polys.map(p => p.map(M));
  if (!x.rot) return { c: x.y + yn * x.h / 100, mondes };
  const ys = mondes.flat().map(q => q[1]);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (mondes.reduce((t, p) => t + aireSous(p, mid), 0) > droit) lo = mid; else hi = mid; }
  return { c: (lo + hi) / 2, mondes };
}
// Liquide : rectangle horizontal sous la surface, découpé par l'intérieur de la pièce ; surface (ménisque) plus foncée
function liquideSvg(x, v, id) {
  const coul = x.r || '', n = x.n ?? v.n0;
  if (!v.int || !coul || !(n > 0)) return '';
  if (v.fixe) {   // colonne d'un thermomètre : elle suit l'instrument
    const yn = r1(v.ny[0] + (1 - n) * (v.ny[1] - v.ny[0]));
    return enveloppe(x, `<g ${trLocal(x)}><clipPath id="nv${id}"><rect x="-5" y="${yn}" width="110" height="${r1(110 - yn)}"/></clipPath><path d="${v.int}" fill="${coul}" stroke="none" clip-path="url(#nv${id})"/></g>`);
  }
  const { c, mondes } = niveauLiquide(x, v), pts = mondes.flat(), X0 = Math.min(...pts.map(q => q[0])) - 2, X1 = Math.max(...pts.map(q => q[0])) + 2, Y1 = Math.max(...pts.map(q => q[1])) + 2;
  if (c >= Y1) return '';
  const d = mondes.map(p => `M${p.map(q => `${r1(q[0])} ${r1(q[1])}`).join(' L')} Z`).join(' ');
  return `<clipPath id="lq${id}"><path d="${d}"/></clipPath><linearGradient id="lg${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(c)}" x2="0" y2="${r1(Y1)}"><stop offset="0" stop-color="${eclaircir(coul, 0.25)}"/><stop offset="1" stop-color="${coul}"/></linearGradient>`
    + `<g clip-path="url(#lq${id})"><rect x="${r1(X0)}" y="${r1(c)}" width="${r1(X1 - X0)}" height="${r1(Y1 - c)}" fill="url(#lg${id})" fill-opacity="0.88"/>`
    + `<line x1="${r1(X0)}" y1="${r1(c)}" x2="${r1(X1)}" y2="${r1(c)}" stroke="${assombrir(coul, 0.25)}" stroke-width="1.6"/><line x1="${r1(X0)}" y1="${r1(c + 2)}" x2="${r1(X1)}" y2="${r1(c + 2)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/></g>`;
}
function elementSvg0(x, id) {
  const trait = `stroke="${x.c}" stroke-width="${x.e}" stroke-linecap="round" stroke-linejoin="round"${x.p ? ` stroke-dasharray="${r1(x.e * 3)} ${r1(x.e * 2.5)}"` : ''}`;
  const fond = x.r ? `fill="${x.r}"` : 'fill="none"';
  switch (x.t) {
    case 'tuyau': {
      const [cx, cy] = controleTuyau(x), d = `M${x.x1} ${x.y1} Q${r1(cx)} ${r1(cy)} ${x.x2} ${x.y2}`;
      return `<path d="${d}" fill="none" stroke="${x.c}" stroke-width="${r1(x.e * 2 + 5)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${x.r || '#ffffff'}" stroke-width="${r1(x.e * 2 + 1)}" stroke-linecap="round"/>`;
    }
    case 'ligne': {
      let s = `<line x1="${x.x1}" y1="${x.y1}" x2="${x.x2}" y2="${x.y2}" ${trait}/>`;
      if (x.fl) s += `<polygon points="${pointeFleche(x.x1, x.y1, x.x2, x.y2, x.e)}" fill="${x.c}"/>`;
      if (x.fl === 2) s += `<polygon points="${pointeFleche(x.x2, x.y2, x.x1, x.y1, x.e)}" fill="${x.c}"/>`;
      return s;
    }
    case 'rect': return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" ${fond} ${trait}/>`;
    case 'arrondi': return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="${r1(Math.min(x.w, x.h) * 0.18)}" ${fond} ${trait}/>`;
    case 'ellipse': return `<ellipse cx="${r1(x.x + x.w / 2)}" cy="${r1(x.y + x.h / 2)}" rx="${r1(x.w / 2)}" ry="${r1(x.h / 2)}" ${fond} ${trait}/>`;
    case 'triangle': return `<polygon points="${r1(x.x + x.w / 2)},${x.y} ${r1(x.x + x.w)},${r1(x.y + x.h)} ${x.x},${r1(x.y + x.h)}" ${fond} ${trait}/>`;
    case 'trait': { let d = `M${x.pts[0]} ${x.pts[1]}`; for (let i = 2; i < x.pts.length; i += 2) d += ` L${x.pts[i]} ${x.pts[i + 1]}`; return `<path d="${d}" fill="none" ${trait}/>`; }
    case 'texte': {
      const lignes = String(x.txt).split('\n');
      return `<text x="${x.x}" y="${x.y}" font-family="Arial, Helvetica, sans-serif" font-size="${x.ts}" fill="${x.c}"${x.b ? ' font-weight="700"' : ''} dominant-baseline="hanging">${lignes.map((l, i) => `<tspan x="${x.x}" dy="${i ? r1(x.ts * 1.25) : 0}">${esc(l) || ' '}</tspan>`).join('')}</text>`;
    }
    case 'verre': {   // verre sans liquide (le liquide est dessiné à part par elementSvg, horizontal quelle que soit l'inclinaison)
      const v = VERRERIE[x.v]; if (!v) return '';
      return `<g ${trLocal(x)}>${verreCorps(x, v, id)}</g>`;
    }
    case 'image': return `<image href="${x.src}" xlink:href="${x.src}" x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" preserveAspectRatio="none"/>`;
    default: return '';
  }
}
// Le dessin entier → image SVG (chaîne), recadrée sur la zone du dessin, fond blanc
export function dessinVersSvg(f) {
  const d = dessinSur(f); if (!d) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}"><rect width="${d.w}" height="${d.h}" fill="#ffffff"/>${d.el.map((x, i) => elementSvg(x, i)).join('')}</svg>`;
}
// Tracé à main levée : on ne garde que les points espacés d'au moins « pas » (moins de données, trait plus lisse)
export function simplifier(pts, pas = 2) {
  if (pts.length <= 4) return pts;
  const out = [pts[0], pts[1]];
  for (let i = 2; i < pts.length; i += 2) { const dx = pts[i] - out[out.length - 2], dy = pts[i + 1] - out[out.length - 1]; if (dx * dx + dy * dy >= pas * pas || i === pts.length - 2) out.push(pts[i], pts[i + 1]); }
  return out.map(v => Math.round(v * 10) / 10);
}
