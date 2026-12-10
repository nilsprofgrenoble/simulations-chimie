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
    contour: 'M24 30 Q10 33 10 46 L10 90 Q10 98 20 98 L80 98 Q90 98 90 90 L90 46 Q90 33 76 30 Z M34 30 L34 20 Q34 18 36 18 L64 18 Q66 18 66 20 L66 30 M46 18 L46 10 Q46 4 54 4 L96 4 M52 18 L52 13 Q52 10 56 10 L96 10 M94 2 L98 2 L98 12 L94 12',
    int: 'M10 46 Q10 33 24 30 L76 30 Q90 33 90 46 L90 90 Q90 98 80 98 L20 98 Q10 98 10 90 Z', ny: [30, 98], n0: 0.7,
    deco: [['M34 30 L34 20 Q34 18 36 18 L64 18 Q66 18 66 20 L66 30 Z', '#0ea5e9', 0.85], ['M46 18 L46 10 Q46 4 54 4 L96 4 L96 10 L56 10 Q52 10 52 13 L52 18 Z', '#f1f5f9', 1]] },
  fiole: { cat: 'volumes', hauteur: 180, nom: 'Fiole jaugée', ratio: 0.72,
    contour: 'M40 2 L60 2 M43 2 L43 50 C43 56 34 60 22 66 C10 72 6 80 6 88 Q6 98 18 98 L82 98 Q94 98 94 88 C94 80 90 72 78 66 C66 60 57 56 57 50 L57 2',
    int: 'M43 4 L57 4 L57 50 C57 56 66 60 78 66 C90 72 94 80 94 88 Q94 98 82 98 L18 98 Q6 98 6 88 C6 80 10 72 22 66 C34 60 43 56 43 50 Z', ny: [4, 98], n0: 0.86,
    traits: 'M38 22 L62 22', rod: [[43, 2, 57, 9]] },
  pipette: { cat: 'volumes', hauteur: 260, nom: 'Pipette jaugée', ratio: 0.14,
    contour: 'M43 0 L43 33 C43 36 28 40 28 50 C28 60 43 64 43 67 L47 98 Q50 100.5 53 98 L57 67 C57 64 72 60 72 50 C72 40 57 36 57 33 L57 0',
    int: 'M43 1 L57 1 L57 33 C57 36 72 40 72 50 C72 60 57 64 57 67 L53 98 L47 98 L43 67 C43 64 28 60 28 50 C28 40 43 36 43 33 Z', ny: [1, 98], n0: 0.62,
    traits: 'M36 14 L64 14 M34 56 L40 56' },
  burette: { cat: 'volumes', nom: 'Burette', ratio: 0.16, hauteur: 320,
    contour: 'M30 0 L70 0 M32 0 L32 76 Q32 78 38 79 L44 80 L44 82 M68 0 L68 76 Q68 78 62 79 L56 80 L56 82 M36 82 L64 82 Q68 82 68 84.5 Q68 87 64 87 L36 87 Q32 87 32 84.5 Q32 82 36 82 Z M46 87 L46 92 L48.5 99.5 M54 87 L54 92 L51.5 99.5',
    deco: [['M36 82 L64 82 Q68 82 68 84.5 Q68 87 64 87 L36 87 Q32 87 32 84.5 Q32 82 36 82 Z', '#e5e7eb', 1], ['M8 83.6 L92 83.6 L92 85.6 L8 85.6 Z', '#dc2626', 1, 1], ['M50 84.6 m-7 0 a7 1.6 0 1 0 14 0 a7 1.6 0 1 0 -14 0', '#9ca3af', 1, 1]],
    int: 'M32 2 L68 2 L68 78 L32 78 Z', ny: [2, 78], n0: 0.87,
    traits: 'M68 8 L54 8 M68 18 L60 18 M68 28 L54 28 M68 38 L60 38 M68 48 L54 48 M68 58 L60 58 M68 68 L54 68' },
  eprouvette: { cat: 'volumes', hauteur: 220, nom: 'Éprouvette graduée', ratio: 0.32,
    contour: 'M22 2 L30 6 L30 88 M70 4 L70 88 M8 88 L92 88 L92 96 L8 96 Z',
    int: 'M30 6 L70 6 L70 88 L30 88 Z', ny: [6, 88], n0: 0.59,
    traits: 'M70 16 L56 16 M70 28 L62 28 M70 40 L56 40 M70 52 L62 52 M70 64 L56 64 M70 76 L62 76' },
  entonnoir: { cat: 'separation', hauteur: 110, nom: 'Entonnoir', ratio: 0.85,
    contour: 'M2 3 L98 3 M4 3 L44 48 L44 92 L41 100 M96 3 L56 48 L56 96 L52 99',
    int: 'M7 6 L93 6 L54 49 L54 96 L44 96 L44 92 L46 49 Z', ny: [6, 96], n0: 0.3 },
  ampoule: { cat: 'separation', hauteur: 230, nom: 'Ampoule à décanter', ratio: 0.5,
    contour: 'M42 6 L58 6 M45 6 L45 12 C22 22 12 40 18 56 C24 68 40 72 47 78 L47 84 M55 6 L55 12 C78 22 88 40 82 56 C76 68 60 72 53 78 L53 84 M38 84 L62 84 L62 89 L38 89 Z M62 86 L74 86 M48 89 L49 99 M52 89 L51 99',
    int: 'M45 12 C22 22 12 40 18 56 C24 68 40 72 47 78 L53 78 C60 72 76 68 82 56 C88 40 78 22 55 12 Z', ny: [12, 78], n0: 0.48,
    traits: '' },
  soxhlet: { cat: 'separation', hauteur: 240, nom: 'Extracteur de Soxhlet', ratio: 0.55,
    contour: 'M40 0 L60 0 M42 0 L42 14 Q30 16 30 24 L30 74 Q30 80 44 82 L44 100 M58 0 L58 14 Q70 16 70 24 L70 74 Q70 80 56 82 L56 100 M30 22 L18 22 Q12 22 12 28 L12 86 Q12 90 18 90 L44 90 M30 30 L22 30 Q20 30 20 32 L20 80 Q20 82 22 82 L44 82 M70 72 L76 72 L76 40 Q76 34 81 34 Q86 34 86 40 L86 88 Q86 92 80 92 L56 92 M70 77 L80 77 L80 42 Q80 40 81 40 Q82 40 82 42 L82 86 Q82 88 80 88 L56 88',
    int: 'M42 14 L58 14 Q70 16 70 24 L70 74 Q70 80 56 82 L44 82 Q30 80 30 74 L30 24 Q30 16 42 14 Z', ny: [24, 81], n0: 0.55,
    verre: 'M42 0 L58 0 L58 14 Q70 16 70 24 L70 74 Q70 80 56 82 L56 100 L44 100 L44 82 Q30 80 30 74 L30 24 Q30 16 42 14 Z M12 28 Q12 22 18 22 L30 22 L30 30 L22 30 Q20 30 20 32 L20 80 Q20 82 22 82 L44 82 L44 90 L18 90 Q12 90 12 86 Z',
    deco: [['M36 24 L64 24 L64 66 Q64 76 50 76 Q36 76 36 66 Z', '#efe3c8', 0.95, 1], ['M38 42 L62 42 L62 66 Q62 74 50 74 Q38 74 38 66 Z', '#8b6b43', 0.7, 1], ['M36 24 L64 24 L64 27 L36 27 Z', '#d6c4a0', 1, 1]],
    rod: [[42, 0, 58, 6], [44, 94, 56, 100]] },
  buchner: { cat: 'separation', hauteur: 110, nom: 'Entonnoir Büchner', ratio: 0.9,
    contour: 'M4 3 L96 3 L94 40 Q93 50 82 50 L58 50 L58 70 L56 99 M4 3 L6 40 Q7 50 18 50 L42 50 L42 70 L44 99 M8 38 L92 38',
    int: 'M8 5 L92 5 L91 37 L9 37 Z', ny: [5, 37], n0: 0.45,
    deco: [['M4 3 L96 3 L94 40 Q93 50 82 50 L58 50 L58 70 L56 99 L44 99 L42 70 L42 50 L18 50 Q7 50 6 40 Z', '#f8fafc', 1], ['M8 38 L92 38 L92 42 L8 42 Z', '#e2e8f0', 1, 1], ['M16 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0 M28 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0 M40 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0 M52 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0 M64 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0 M76 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0 M86 40 m-1.6 0 a1.6 1.4 0 1 0 3.2 0 a1.6 1.4 0 1 0 -3.2 0', '#64748b', 1, 1], ['M8 34 L92 34 L92 37 L8 37 Z', '#fef9c3', 0.9, 1]] },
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
  refrigerantBoules: { cat: 'chauffage', hauteur: 260, nom: 'Réfrigérant à boules', ratio: 0.3,
    contour: 'M44 0 L44 12 L41.7 13.9 L39.8 15.8 L38.5 17.7 L38 19.6 L38.5 21.5 L39.8 23.4 L41.7 25.3 L44 27.2 L41.7 29.1 L39.8 31 L38.5 32.9 L38 34.8 L38.5 36.7 L39.8 38.6 L41.7 40.5 L44 42.4 L41.7 44.3 L39.8 46.2 L38.5 48.1 L38 50 L38.5 51.9 L39.8 53.8 L41.7 55.7 L44 57.6 L41.7 59.5 L39.8 61.4 L38.5 63.3 L38 65.2 L38.5 67.1 L39.8 69 L41.7 70.9 L44 72.8 L41.7 74.7 L39.8 76.6 L38.5 78.5 L38 80.4 L38.5 82.3 L39.8 84.2 L41.7 86.1 L44 88 L44 100 M56 0 L56 12 L58.3 13.9 L60.2 15.8 L61.5 17.7 L62 19.6 L61.5 21.5 L60.2 23.4 L58.3 25.3 L56 27.2 L58.3 29.1 L60.2 31 L61.5 32.9 L62 34.8 L61.5 36.7 L60.2 38.6 L58.3 40.5 L56 42.4 L58.3 44.3 L60.2 46.2 L61.5 48.1 L62 50 L61.5 51.9 L60.2 53.8 L58.3 55.7 L56 57.6 L58.3 59.5 L60.2 61.4 L61.5 63.3 L62 65.2 L61.5 67.1 L60.2 69 L58.3 70.9 L56 72.8 L58.3 74.7 L60.2 76.6 L61.5 78.5 L62 80.4 L61.5 82.3 L60.2 84.2 L58.3 86.1 L56 88 L56 100 M30 12 Q30 8 38 7.5 L44 7 M70 12 Q70 8 62 7.5 L56 7 M30 88 Q30 92 38 92.5 L44 93 M70 88 Q70 92 62 92.5 L56 93 M30 12 L30 88 M70 12 L70 88 M70 19 L90 19 M70 25 L90 25 M88 17.5 L95 17.5 L95 26.5 L88 26.5 M30 75 L10 75 M30 81 L10 81 M12 73.5 L5 73.5 L5 82.5 L12 82.5',
    sol: 'M30 12 Q30 8 38 7.5 L62 7.5 Q70 8 70 12 L70 88 Q70 92 62 92.5 L38 92.5 Q30 92 30 88 Z M70 19 L90 19 L90 25 L70 25 Z M30 75 L10 75 L10 81 L30 81 Z', rdef: '#bfdbfe', traits: '',
    verre: 'M44 0 L44 12 L41.7 13.9 L39.8 15.8 L38.5 17.7 L38 19.6 L38.5 21.5 L39.8 23.4 L41.7 25.3 L44 27.2 L41.7 29.1 L39.8 31 L38.5 32.9 L38 34.8 L38.5 36.7 L39.8 38.6 L41.7 40.5 L44 42.4 L41.7 44.3 L39.8 46.2 L38.5 48.1 L38 50 L38.5 51.9 L39.8 53.8 L41.7 55.7 L44 57.6 L41.7 59.5 L39.8 61.4 L38.5 63.3 L38 65.2 L38.5 67.1 L39.8 69 L41.7 70.9 L44 72.8 L41.7 74.7 L39.8 76.6 L38.5 78.5 L38 80.4 L38.5 82.3 L39.8 84.2 L41.7 86.1 L44 88 L44 100 L56 100 L56 88 L58.3 86.1 L60.2 84.2 L61.5 82.3 L62 80.4 L61.5 78.5 L60.2 76.6 L58.3 74.7 L56 72.8 L58.3 70.9 L60.2 69 L61.5 67.1 L62 65.2 L61.5 63.3 L60.2 61.4 L58.3 59.5 L56 57.6 L58.3 55.7 L60.2 53.8 L61.5 51.9 L62 50 L61.5 48.1 L60.2 46.2 L58.3 44.3 L56 42.4 L58.3 40.5 L60.2 38.6 L61.5 36.7 L62 34.8 L61.5 32.9 L60.2 31 L58.3 29.1 L56 27.2 L58.3 25.3 L60.2 23.4 L61.5 21.5 L62 19.6 L61.5 17.7 L60.2 15.8 L58.3 13.9 L56 12 L56 0 Z', rod: [[44, 0, 56, 5], [44, 95, 56, 100]] },
  deanStark: { cat: 'chauffage', hauteur: 230, nom: 'Appareil de Dean-Stark', ratio: 0.5,
    contour: 'M16 100 L16 20 Q16 10 26 10 L62 10 M28 100 L28 26 Q28 22 32 22 L62 22 M62 0 L62 10 M62 22 L62 80 Q62 84 66 85 L66 88 M80 0 L80 80 Q80 84 76 85 L76 88 M60 0 L82 0 M64 88 L78 88 L78 94 L64 94 Z M90 89 L52 93 M68 94 L70 100 M74 94 L72 100',
    int: 'M62 2 L80 2 L80 80 Q80 84 76 85 L66 85 Q62 84 62 80 Z', ny: [2, 85], n0: 0.28,
    verre: 'M16 100 L16 20 Q16 10 26 10 L62 10 L62 0 L80 0 L80 80 Q80 84 76 85 L76 88 L66 88 L66 85 Q62 84 62 80 L62 22 L32 22 Q28 22 28 26 L28 100 Z',
    deco: [['M64 88 L78 88 L78 94 L64 94 Z', '#e2e8f0', 1], ['M90 89 L52 93 L52 90 L90 86 Z', '#dc2626', 0.95, 1]],
    traits: 'M80 30 L74 30 M80 40 L76 40 M80 50 L74 50 M80 60 L76 60 M80 70 L74 70', rod: [[16, 94, 28, 100], [62, 0, 80, 5]] },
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
    contour: 'M12 4 L88 4 L98 22 L2 22 Z M2 22 L98 22 L98 90 Q98 98 90 98 L10 98 Q2 98 2 90 Z M70 60 m-9 0 a9 10 0 1 0 18 0 a9 10 0 1 0 -18 0 M88 60 m-6 0 a6 7 0 1 0 12 0 a6 7 0 1 0 -12 0 M10 46 L18 46 L18 70 L10 70 Z',
    sol: 'M12 4 L88 4 L98 22 L2 22 Z', rdef: '#e5e7eb',
    deco: [['M2 22 L98 22 L98 90 Q98 98 90 98 L10 98 Q2 98 2 90 Z', '#cbd5e1', 1], ['M70 60 m-9 0 a9 10 0 1 0 18 0 a9 10 0 1 0 -18 0 M88 60 m-6 0 a6 7 0 1 0 12 0 a6 7 0 1 0 -12 0', '#f8fafc', 1], ['M10 46 L18 46 L18 70 L10 70 Z', '#64748b', 1], ['M2 22 L98 22 L98 28 L2 28 Z', '#94a3b8', 0.5, 1]] },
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
  cellule: { cat: 'mesures', hauteur: 170, nom: 'Cellule de conductimétrie', ratio: 0.2,
    contour: 'M34 0 L66 0 Q70 0 70 4 L70 14 L30 14 L30 4 Q30 0 34 0 Z M36 14 L36 56 M64 14 L64 56 M30 56 L70 56 L70 97 Q70 99.5 66 99.5 L34 99.5 Q30 99.5 30 97 Z M40 64 L44 64 L44 94 L40 94 Z M56 64 L60 64 L60 94 L56 94 Z',
    verre: 'M30 56 L70 56 L70 97 Q70 99.5 66 99.5 L34 99.5 Q30 99.5 30 97 Z',
    deco: [['M34 0 L66 0 Q70 0 70 4 L70 14 L30 14 L30 4 Q30 0 34 0 Z', '#334155', 0.95], ['M40 64 L44 64 L44 94 L40 94 Z M56 64 L60 64 L60 94 L56 94 Z', '#94a3b8', 1]],
    traits: 'M50 16 L50 56' },
  phmetre: { cat: 'mesures', hauteur: 90, nom: 'Appareil de mesure (pH-mètre…)', ratio: 1.25,
    contour: 'M14 8 L86 8 Q96 8 96 18 L96 88 Q96 96 88 96 L12 96 Q4 96 4 88 L4 18 Q4 8 14 8 Z M14 18 L86 18 L86 48 L14 48 Z M40 0 L60 0 L60 8 L40 8 Z M20 66 L36 66 L36 78 L20 78 Z M42 66 L58 66 L58 78 L42 78 Z M64 66 L80 66 L80 78 L64 78 Z',
    sol: 'M14 18 L86 18 L86 48 L14 48 Z', rdef: '#bbf7d0',
    deco: [['M14 8 L86 8 Q96 8 96 18 L96 88 Q96 96 88 96 L12 96 Q4 96 4 88 L4 18 Q4 8 14 8 Z', '#e2e8f0', 1], ['M40 0 L60 0 L60 8 L40 8 Z', '#64748b', 1], ['M20 66 L36 66 L36 78 L20 78 Z M42 66 L58 66 L58 78 L42 78 Z M64 66 L80 66 L80 78 L64 78 Z', '#94a3b8', 0.9]] },
  cuve: { cat: 'mesures', hauteur: 70, nom: 'Cuve de spectrophotomètre', ratio: 0.5,
    contour: 'M10 2 L90 2 L90 98 L10 98 Z M10 12 L90 12',
    int: 'M10 12 L90 12 L90 98 L10 98 Z', ny: [12, 98], n0: 0.75 },
  ampouleCoulee: { cat: 'separation', hauteur: 200, nom: 'Ampoule de coulée', ratio: 0.34, ferme: 1,
    contour: 'M39 0 L61 0 L61 6 L39 6 Z M43 6 L43 12 L26 19 L26 64 L44 73 L44 80 M57 6 L57 12 L74 19 L74 64 L56 73 L56 80 M35 80 L65 80 L65 87 L35 87 Z M65 83.5 L78 83.5 M47 87 L48.5 100 M53 87 L51.5 100',
    int: 'M43 12 L26 19 L26 64 L44 73 L56 73 L74 64 L74 19 L57 12 Z', ny: [14, 72], n0: 0.6,
    traits: 'M74 26 L65 26 M74 33 L68 33 M74 40 L65 40 M74 47 L68 47 M74 54 L65 54' },
  cuveCcm: { cat: 'separation', hauteur: 100, nom: 'Cuve à chromatographie', ratio: 0.8,
    contour: 'M5 8 L10 10 L10 92 Q10 96 14 96 L86 96 Q90 96 90 92 L90 10 L95 8',
    int: 'M10 10 L90 10 L90 92 Q90 96 86 96 L14 96 Q10 96 10 92 Z', ny: [10, 96], n0: 0.08 },
  plaqueCcm: { cat: 'separation', hauteur: 100, nom: 'Plaque de CCM', ratio: 0.34,
    contour: 'M18 0 L82 0 L82 100 L18 100 Z',
    deco: [['M18 0 L82 0 L82 100 L18 100 Z', '#f8fafc', 0.97], ['M18 0 L82 0 L82 5 L18 5 Z', '#cbd5e1', 0.9], ['M23.5 86 a6.5 3 0 1 0 13.0 0 a6.5 3 0 1 0 -13.0 0', '#7c3aed', 0.92], ['M43.5 86 a6.5 3 0 1 0 13.0 0 a6.5 3 0 1 0 -13.0 0', '#ea580c', 0.92], ['M63.5 86 a6.5 3 0 1 0 13.0 0 a6.5 3 0 1 0 -13.0 0', '#0f766e', 0.92]],
    traits: 'M18 86 L82 86' },
  propipette: { cat: 'accessoires', hauteur: 60, nom: 'Propipette', ratio: 0.5,
    contour: 'M36 4 Q14 4 14 30 Q14 52 38 58 L40 62 L40 98 L60 98 L60 62 L62 58 Q86 52 86 30 Q86 4 64 4 Z',
    deco: [['M36 4 Q14 4 14 30 Q14 52 38 58 L40 62 L40 98 L60 98 L60 62 L62 58 Q86 52 86 30 Q86 4 64 4 Z', '#dc2626', 0.9], ['M26 18 Q26 10 38 9', '#fecaca', 0.8], ['M40 66 L60 66 M40 74 L60 74', '#7f1d1d', 0.5]],
    traits: 'M40 66 L60 66 M40 74 L60 74' },
  couvercle: { cat: 'accessoires', hauteur: 12, nom: 'Couvercle en verre', ratio: 6,
    contour: 'M0 35 L100 35 L100 70 L0 70 Z', deco: [['M0 35 L100 35 L100 70 L0 70 Z', '#bae6fd', 0.6]] },
  pierrePonce: { cat: 'accessoires', hauteur: 14, nom: 'Pierre ponce (grains)', ratio: 2.2,
    contour: 'M4 74 L16 38 L33 50 L30 92 L8 94 Z M38 62 L54 24 L73 42 L66 90 L42 92 Z M75 74 L87 50 L98 66 L93 95 L78 94 Z',
    sol: 'M4 74 L16 38 L33 50 L30 92 L8 94 Z M38 62 L54 24 L73 42 L66 90 L42 92 Z M75 74 L87 50 L98 66 L93 95 L78 94 Z', rdef: '#a8a29e' },
  vegetal: { cat: 'accessoires', hauteur: 16, nom: 'Végétal broyé (lavande…)', ratio: 2.6,
    contour: 'M4 80 Q10 40 26 34 Q22 62 4 80 Z M30 86 Q36 46 56 40 Q50 72 30 86 Z M60 82 Q70 46 92 38 Q86 70 60 82 Z M14 92 L40 92 M48 94 L80 94',
    sol: 'M4 80 Q10 40 26 34 Q22 62 4 80 Z M30 86 Q36 46 56 40 Q50 72 30 86 Z M60 82 Q70 46 92 38 Q86 70 60 82 Z', rdef: '#65a30d' },
  elevateur: { cat: 'supports', hauteur: 50, nom: 'Support élévateur', ratio: 1.5,
    contour: 'M3 0 L97 0 L97 11 L3 11 Z M3 89 L97 89 L97 100 L3 100 Z M14 11 L86 89 M86 11 L14 89 M50 50 L98 50 M96 43 L100 43 L100 57 L96 57',
    sol: 'M3 0 L97 0 L97 11 L3 11 Z M3 89 L97 89 L97 100 L3 100 Z', rdef: '#cbd5e1' },
  bouchon: { cat: 'accessoires', hauteur: 30, nom: 'Bouchon', ratio: 1.2,
    contour: 'M6 4 L94 4 L82 96 L18 96 Z', sol: 'M6 4 L94 4 L82 96 L18 96 Z', rdef: '#a8a29e' },
  tubeCoude: { cat: 'accessoires', hauteur: 120, nom: 'Tube coudé', ratio: 1,
    contour: 'M44 100 L44 22 Q44 4 62 4 L100 4 M56 100 L56 24 Q56 16 64 16 L100 16' },
  // ── pièces des exercices de montage BTS (bain de glace, tube de garde, allonge à vide, chauffe-ballon agitant, colonne de chromatographie) ──
  bainGlace: { cat: 'recipients', hauteur: 80, nom: 'Bain eau-glace (cristallisoir)', ratio: 2,
    contour: 'M2 10 L6 12 L6 88 Q6 96 14 96 L86 96 Q94 96 94 88 L94 12 L98 10',
    deco: [['M6 30 L94 30 L94 88 Q94 96 86 96 L14 96 Q6 96 6 88 Z', '#7dd3fc', 0.32], ['M6 29.4 L94 29.4 L94 31.4 L6 31.4 Z', '#38bdf8', 0.55, 1],
      ['M8.5 22 L14 20.5 L15 33 L9.5 34.5 Z M9 40 L14.5 38.5 L15.5 50 L10 51.5 Z M16 24.5 L21 23.5 L21.5 33.5 L16.5 34.5 Z M79 20.5 L84.5 22 L83.5 34.5 L78 33 Z M85 38.5 L90.5 40 L90 51.5 L84.5 50 Z M79 23.5 L84 24.5 L83.5 34.5 L78.5 33.5 Z', '#f0f9ff', 0.95, 1]],
    traits: 'M8.5 22 L14 20.5 L15 33 L9.5 34.5 Z M9 40 L14.5 38.5 L15.5 50 L10 51.5 Z M16 24.5 L21 23.5 L21.5 33.5 L16.5 34.5 Z M79 20.5 L84.5 22 L83.5 34.5 L78 33 Z M85 38.5 L90.5 40 L90 51.5 L84.5 50 Z' },
  tubeGarde: { cat: 'accessoires', hauteur: 90, nom: 'Tube de garde (chlorure de calcium)', ratio: 0.38,
    contour: 'M44 100 L44 66 Q44 63 39 62 L27 59.5 Q22 58.5 22 53 L22 27 Q22 21.5 27 20.5 L40 17.5 Q45 16.5 45 13 L45 0 M56 100 L56 66 Q56 63 61 62 L73 59.5 Q78 58.5 78 53 L78 27 Q78 21.5 73 20.5 L60 17.5 Q55 16.5 55 13 L55 0',
    verre: 'M45 0 L55 0 L55 13 Q55 16.5 60 17.5 L73 20.5 Q78 21.5 78 27 L78 53 Q78 58.5 73 59.5 L61 62 Q56 63 56 66 L56 100 L44 100 L44 66 Q44 63 39 62 L27 59.5 Q22 58.5 22 53 L22 27 Q22 21.5 27 20.5 L40 17.5 Q45 16.5 45 13 Z',
    deco: [['M24 23 L76 23 L76 29 L24 29 Z M24 51 L76 51 L76 57 L24 57 Z', '#ffffff', 0.95, 1],
      ['M24 29 L76 29 L76 51 L24 51 Z', '#e7e5e4', 0.9, 1],
      ['M31 33 m-4 0 a4 2.4 0 1 0 8 0 a4 2.4 0 1 0 -8 0 M50 32 m-5 0 a5 2.6 0 1 0 10 0 a5 2.6 0 1 0 -10 0 M68 34 m-4 0 a4 2.4 0 1 0 8 0 a4 2.4 0 1 0 -8 0 M40 40 m-5 0 a5 2.6 0 1 0 10 0 a5 2.6 0 1 0 -10 0 M60 41 m-5 0 a5 2.6 0 1 0 10 0 a5 2.6 0 1 0 -10 0 M30 47 m-4 0 a4 2.4 0 1 0 8 0 a4 2.4 0 1 0 -8 0 M50 48 m-5 0 a5 2.6 0 1 0 10 0 a5 2.6 0 1 0 -10 0 M70 47 m-4 0 a4 2.4 0 1 0 8 0 a4 2.4 0 1 0 -8 0', '#a8a29e', 0.85, 1]],
    rod: [[44, 92, 56, 100]] },
  allongeVide: { cat: 'chauffage', hauteur: 64, nom: 'Allonge coudée à tubulure (pour le vide)', ratio: 1.25,
    contour: 'M9.1 3.3 L12.3 5.6 L15.6 8 L18.8 10.3 L22.1 12.7 L25.3 15 L28.5 17.3 L31.8 19.7 L35.1 22.1 L36.9 23.6 L38.5 25.4 L40 27.5 L41.2 29.8 L42.2 32.2 L42.9 34.8 L43.3 37.6 L43.5 40.3 L43.5 61.8 L90 61.8 M90 75.8 L43.5 75.8 L43.5 100 M3.4 15.5 L6.7 17.8 L9.9 20.2 L13.2 22.5 L16.4 24.8 L19.7 27.2 L22.9 29.5 L26.2 31.9 L29.3 34.1 L30 34.7 L30.6 35.3 L31.1 36 L31.5 36.8 L31.8 37.6 L32 38.5 L32.2 39.4 L32.2 40.3 L32.2 100 M90 59 L94 60.5 L94 77 L90 78.5 M10.3 1.5 L2.2 17.3',
    verre: 'M9.1 3.3 L12.3 5.6 L15.6 8 L18.8 10.3 L22.1 12.7 L25.3 15 L28.5 17.3 L31.8 19.7 L35.1 22.1 L36.9 23.6 L38.5 25.4 L40 27.5 L41.2 29.8 L42.2 32.2 L42.9 34.8 L43.3 37.6 L43.5 40.3 L43.5 61.8 L90 61.8 L90 75.8 L43.5 75.8 L43.5 100 L32.2 100 L32.2 40.3 L32.2 39.4 L32 38.5 L31.8 37.6 L31.5 36.8 L31.1 36 L30.6 35.3 L30 34.7 L29.3 34.1 L26.2 31.9 L22.9 29.5 L19.7 27.2 L16.4 24.8 L13.2 22.5 L9.9 20.2 L6.7 17.8 L3.4 15.5 Z',
    deco: [['M9.1 3.3 L15.6 8 L9.9 20.2 L3.4 15.5 Z', '#94a3b8', 0.28, 1]],
    rod: [[32.2, 90, 43.5, 100]] },
  colonneChroma: { cat: 'separation', hauteur: 260, nom: 'Colonne de chromatographie', ratio: 0.22,
    contour: 'M24 0 L28 2 L28 82 Q28 86 40 88 L46 88 M76 0 L72 2 L72 82 Q72 86 60 88 L54 88 M34 88 L66 88 L66 93 L34 93 Z M66 90.5 L84 90.5 M46 93 L47.5 100 M54 93 L52.5 100',
    verre: 'M28 2 L72 2 L72 82 Q72 86 60 88 L40 88 Q28 86 28 82 Z',
    deco: [['M28 10 L72 10 L72 32 L28 32 Z', '#fde68a', 0.55, 1], ['M28 32 L72 32 L72 35 L28 35 Z M28 75 L72 75 L72 78.5 L28 78.5 Z', '#d6b98a', 0.95, 1],
      ['M28 35 L72 35 L72 75 L28 75 Z', '#f1f5f9', 0.97, 1], ['M28 42 L72 42 L72 47 L28 47 Z', '#ea580c', 0.85, 1], ['M28 57 L72 57 L72 61 L28 61 Z', '#facc15', 0.85, 1],
      ['M28 78.5 L72 78.5 L72 82 Q72 85 64 86.5 L36 86.5 Q28 85 28 82 Z', '#ffffff', 0.95, 1], ['M34 88 L66 88 L66 93 L34 93 Z', '#e2e8f0', 1, 1], ['M84 88.5 L90 88.5 L90 92.5 L84 92.5 Z M66 89.5 L84 89.5 L84 91.5 L66 91.5 Z', '#dc2626', 0.95, 1]],
    traits: 'M28 35 L72 35 M28 75 L72 75', rod: [[28, 0, 72, 5]] },
};
// Points d'emboîtement de chaque élément (boîte 100 × 100) : quand on approche un élément d'un autre, deux points compatibles se rejoignent.
//  col (ouverture) ↔ pointe (bout qui entre dans une ouverture) ou bouchon ; fond (dessous) ↔ plateau (dessus d'un support) ; tenue (endroit tenu) ↔ pince.
VERRERIE.conductimetre = { ...VERRERIE.phmetre, nom: 'Conductimètre', cache: 1 };   // même boîtier que le pH-mètre ; nommé à part dans les exercices de montage
VERRERIE.chauffeAgitant = { ...VERRERIE.chauffeBallon, nom: 'Chauffe-ballon agitant (agitation magnétique)', contour: VERRERIE.chauffeBallon.contour + ' M14.2 55.6 a3.5 4.7 0 1 0 7 0 a3.5 4.7 0 1 0 -7 0', deco: [...VERRERIE.chauffeBallon.deco, ['M14.2 55.6 a3.5 4.7 0 1 0 7 0 a3.5 4.7 0 1 0 -7 0', '#334155', 0.9, 1], ['M47 88 L53 88 L53 92 L47 92 Z', '#e2e8f0', 1, 1]] };
VERRERIE.ballonPetit = { ...VERRERIE.ballon, nom: 'Petit ballon (récepteur)', cache: 1 };   // ballon récepteur des exercices de montage (plus petit)
VERRERIE.cuveCcmB = { ...VERRERIE.cuveCcm, nom: 'Cuve à chromatographie B', cache: 1 };   // intrus des exercices de montage, pas dans la bibliothèque du Dessin
export const ANCRES = {
  becher: [['col', 50, 8, { p: 78 }], ['col', 30, 8, { p: 78 }], ['col', 70, 8, { p: 78 }], ['fond', 50, 96], ['dedans', 50, 94]],
  erlenmeyer: [['col', 50, 4], ['fond', 50, 96], ['tenue', 50, 22], ['dedans', 50, 93]],
  ballon: [['col', 50, 2, { p: 84 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]],
  bicol: [['col', 50, 2, { p: 84 }], ['col', 88.8, 21.7, { r: 34, p: 78 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]],
  tricol: [['col', 50, 2, { p: 84 }], ['col', 11.2, 21.7, { r: -34, p: 78 }], ['col', 88.8, 21.7, { r: 34, p: 78 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]],
  cristallisoir: [['fond', 50, 96]], capsule: [['fond', 50, 96]], verreMontre: [['fond', 50, 74]],
  tube: [['col', 50, 3], ['fond', 50, 98], ['tenue', 50, 25]], pissette: [['fond', 50, 98]],
  fiole: [['col', 50, 2, { p: 16 }], ['fond', 50, 96], ['tenue', 50, 15]], pipette: [['pointe', 50, 99, { plonge: 1 }], ['tenue', 50, 12], ['col', 50, 1]],
  burette: [['pointe', 50, 99], ['tenue', 50, 40], ['col', 50, 1]], eprouvette: [['col', 50, 4], ['fond', 50, 96]],
  entonnoir: [['pointe', 50, 99], ['col', 50, 4], ['tenue', 50, 70]], ampoule: [['pointe', 50, 99], ['col', 50, 6], ['tenue', 50, 10]],
  buchner: [['pointe', 50, 99], ['col', 50, 4]], fioleVide: [['col', 50, 4], ['fond', 50, 96], ['tenue', 50, 22], ['vide', 84, 19]],
  chauffeBallon: [['plateau', 50, 61.1], ['fond', 50, 99]], bunsen: [['fond', 50, 99]],
  refrigerant: [['col', 50, 0], ['pointe', 50, 100], ['tenue', 50, 50], ['eau', 6, 77], ['eau', 94, 23]],
  refrigerantBoules: [['col', 50, 0], ['pointe', 50, 100], ['tenue', 50, 50], ['eau', 5, 78], ['eau', 95, 22]],
  deanStark: [['pointe', 22, 100], ['col', 71, 0], ['tenue', 22, 62]], soxhlet: [['pointe', 50, 100], ['col', 50, 0], ['tenue', 50, 48]], vigreux: [['col', 50, 0], ['pointe', 50, 100], ['tenue', 50, 50]],
  coude: [['pointe', 50, 100], ['pointe', 100, 38, { r: -60, h: 1 }], ['col', 50, 0, { p: 45 }]], potence: [['pince', 92, 24], ['plateau', 26, 96]],
  pince: [['pince', 92, 50]], agitateur: [['plateau', 50, 10], ['fond', 50, 98]], barreau: [['fond', 50, 94], ['grain', 50, 94]],
  thermometre: [['pointe', 50, 99, { plonge: 1 }], ['tenue', 50, 30]], electrode: [['pointe', 50, 99, { plonge: 1 }], ['tenue', 50, 25], ['prise', 50, 0]],
  phmetre: [['fond', 50, 96], ['prise', 50, 0]], conductimetre: [['fond', 50, 96], ['prise', 50, 0]], cellule: [['pointe', 50, 99, { plonge: 1 }], ['tenue', 50, 25], ['prise', 50, 0]], cuve: [['col', 50, 2], ['fond', 50, 98]], bouchon: [['bouchon', 50, 96]],
  tubeCoude: [['pointe', 50, 100], ['pointe', 100, 10]],
  propipette: [['pointe', 50, 99]],
  cuveCcm: [['col', 50, 8, { p: 86 }], ['fond', 50, 96]], cuveCcmB: [['col', 50, 8, { p: 86 }], ['fond', 50, 96]],
  plaqueCcm: [['pointe', 50, 99, { plonge: 1 }]], couvercle: [['bouchon', 50, 96], ['fond', 50, 99]],
  bainGlace: [['plateau', 50, 86], ['fond', 50, 96]], tubeGarde: [['pointe', 50, 100]], chauffeAgitant: [['plateau', 50, 61.1], ['fond', 50, 99]],
  allongeVide: [['col', 6.2, 9.4, { r: -60 }], ['pointe', 37.9, 100], ['vide', 94, 68.8]], ballonPetit: [['col', 50, 2, { p: 84 }], ['fond', 50, 99], ['tenue', 50, 16], ['dedans', 50, 96]], colonneChroma: [['col', 50, 1], ['pointe', 50, 100], ['tenue', 50, 14]],
  ampouleCoulee: [['pointe', 50, 100], ['tenue', 50, 40]], pierrePonce: [['grain', 50, 90]], vegetal: [['grain', 50, 88]], elevateur: [['plateau', 50, 0], ['fond', 50, 100]],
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
  if (x.t === 'verre') {
    const v = VERRERIE[x.v]; if (!v) return null; o.v = x.v; if (v.int && x.n !== undefined && x.n !== null && x.n !== '') o.n = num(x.n, 0, 1, v.n0);
    if (v.int && couleur(x.r2) && Number(x.n2) > 0) { o.r2 = couleur(x.r2); o.n2 = num(x.n2, 0, 1, 0); }   // seconde phase (au-dessus)
  }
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
  if (x.t === 'verre' && x.v === 'elevateur') return elevateurSvg(x);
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
  // x.partie : 'fond' (socle, tige, bras, noix) ou 'pince' (mâchoires, dessinées devant la verrerie) ; sinon tout
  const f = x.fx ? -1 : 1, X = k => r1(x.fx ? x.x + x.w * (1 - k) : x.x + x.w * k);
  const seule = x.v === 'pince', yp = r1(x.y + x.h * (seule ? 0.5 : POTENCE.haut)), tige = seule ? X(0.1) : X(POTENCE.tige), bout = X(POTENCE.pince);
  const fond = x.partie !== 'pince', pince = x.partie !== 'fond';
  const met = `mt${id}`, metV = `mv${id}`, bleu = `pb${id}`;
  let s = `<linearGradient id="${met}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7280"/><stop offset=".4" stop-color="#e5e7eb"/><stop offset=".7" stop-color="#9ca3af"/><stop offset="1" stop-color="#4b5563"/></linearGradient>`
    + `<linearGradient id="${metV}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d1d5db"/><stop offset=".45" stop-color="#f3f4f6"/><stop offset="1" stop-color="#6b7280"/></linearGradient>`
    + `<linearGradient id="${bleu}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset=".45" stop-color="#3b82f6"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>`;
  if (fond) {
    if (!seule) {
      const yb = r1(x.y + x.h), y0 = r1(x.y + x.h * 0.02), s0 = Math.min(X(POTENCE.socle[0]), X(POTENCE.socle[1])), s1 = Math.max(X(POTENCE.socle[0]), X(POTENCE.socle[1]));
      s += `<rect x="${s0}" y="${r1(yb - 9)}" width="${r1(s1 - s0)}" height="9" rx="3" fill="url(#${metV})" stroke="#4b5563" stroke-width="1.2"/>`
        + `<rect x="${r1(s0 + 3)}" y="${r1(yb - 9)}" width="${r1(s1 - s0 - 6)}" height="2" rx="1" fill="#fff" fill-opacity=".6"/>`
        + `<rect x="${r1(tige - 2.4)}" y="${y0}" width="4.8" height="${r1(yb - 9 - y0)}" rx="2.4" fill="url(#${met})" stroke="#4b5563" stroke-width=".8"/>`;
    }
    const a0 = r1(tige - f * 10), a1 = r1(bout - f * 12);
    s += `<rect x="${r1(Math.min(a0, a1))}" y="${r1(yp - 2)}" width="${r1(Math.abs(a1 - a0))}" height="4" rx="2" fill="url(#${metV})" stroke="#4b5563" stroke-width=".8"/>`;
    // noix : roue crantée sombre
    let dents = '';
    for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 6.2 : 8.2; dents += `${k ? 'L' : 'M'}${r1(tige + r * Math.cos(a))} ${r1(yp + r * Math.sin(a))} `; }
    s += `<path d="${dents}Z" fill="#374151" stroke="#111827" stroke-width=".8"/><circle cx="${tige}" cy="${yp}" r="3.4" fill="#9ca3af" stroke="#111827" stroke-width=".6"/>`;
  }
  if (pince) {   // pince : mâchoires bleues autour du col, garnies
    s += `<rect x="${r1(bout - 16)}" y="${r1(yp - 6.5)}" width="32" height="13" rx="6.5" fill="url(#${bleu})" stroke="#1e3a8a" stroke-width="1"/>`
      + `<rect x="${r1(bout - 6.5)}" y="${r1(yp - 7.5)}" width="13" height="15" rx="2" fill="#1e3a8a" fill-opacity=".18"/>`
      + `<rect x="${r1(bout - 13)}" y="${r1(yp - 4.5)}" width="26" height="2" rx="1" fill="#fff" fill-opacity=".55"/>`;
  }
  return s;
}
function elevateurSvg(p) {   // support élévateur : plateaux d'épaisseur constante, ciseaux selon la hauteur
  const x0 = r1(p.x), x1 = r1(p.x + p.w), y0 = r1(p.y), y1 = r1(p.y + p.h), e = 6, n = Math.max(1, Math.round((p.h - 2 * e) / 46)), pas = (p.h - 2 * e) / n;
  let ciseaux = '';
  for (let i = 0; i < n; i++) { const a = r1(y0 + e + i * pas), b = r1(y0 + e + (i + 1) * pas); ciseaux += `M${r1(x0 + p.w * 0.12)} ${a} L${r1(x1 - p.w * 0.12)} ${b} M${r1(x1 - p.w * 0.12)} ${a} L${r1(x0 + p.w * 0.12)} ${b} `; }
  const ym = r1((y0 + y1) / 2);
  return `<g><path d="${ciseaux}" fill="none" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>`
    + `<line x1="${r1((x0 + x1) / 2)}" y1="${ym}" x2="${r1(x1 + 6)}" y2="${ym}" stroke="#475569" stroke-width="2"/><rect x="${r1(x1 + 4)}" y="${r1(ym - 5)}" width="5" height="10" rx="1.5" fill="#334155"/>`
    + `<rect x="${x0}" y="${y0}" width="${r1(p.w)}" height="${e}" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>`
    + `<rect x="${x0}" y="${r1(y1 - e)}" width="${r1(p.w)}" height="${e}" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/></g>`;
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
  if (!x.rot) return { c: x.y + yn * x.h / 100, mondes, verse: null };
  const ys = mondes.flat().map(q => q[1]);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (mondes.reduce((t, p) => t + aireSous(p, mid), 0) > droit) lo = mid; else hi = mid; }
  let c = (lo + hi) / 2, verse = null;
  // ouverture : points de l'intérieur au niveau du haut (ny[0]) ; le plus bas, une fois penché, est le bec par où le liquide déborde
  const bords = polys.flat().filter(q => q[1] <= v.ny[0] + 0.6);
  if (bords.length && !v.ferme) {
    const bec = bords.map(M).reduce((a, b) => (b[1] > a[1] ? b : a));
    if (c < bec[1] - 0.3) {
      const { cx } = centre(x);
      c = bec[1]; verse = { x: bec[0], y: bec[1], sens: bec[0] >= cx ? 1 : -1 };
    }
  }
  return { c, mondes, verse };
}
// Liquide : rectangle horizontal sous la surface, découpé par l'intérieur de la pièce ; surface (ménisque) plus foncée
function liquideSvg(x, v, id) {
  if (x.r2 && x.n2 > 0 && !x._phase) {   // deux phases : la phase du dessus jusqu'au niveau total, puis celle du dessous par-dessus
    const n = x.n ?? v.n0;
    return liquideSvg({ ...x, r: x.r2, n: Math.min(1, n + x.n2), _phase: 1 }, v, `${id}h`) + liquideSvg({ ...x, _phase: 2 }, v, `${id}b`);
  }
  const coul = x.r || '', n = x.n ?? v.n0;
  if (!v.int || !coul || !(n > 0)) return '';
  if (v.fixe) {   // colonne d'un thermomètre : elle suit l'instrument
    const yn = r1(v.ny[0] + (1 - n) * (v.ny[1] - v.ny[0]));
    return enveloppe(x, `<g ${trLocal(x)}><clipPath id="nv${id}"><rect x="-5" y="${yn}" width="110" height="${r1(110 - yn)}"/></clipPath><path d="${v.int}" fill="${coul}" stroke="none" clip-path="url(#nv${id})"/></g>`);
  }
  const { c, mondes, verse } = niveauLiquide(x, v), pts = mondes.flat(), X0 = Math.min(...pts.map(q => q[0])) - 2, X1 = Math.max(...pts.map(q => q[0])) + 2, Y1 = Math.max(...pts.map(q => q[1])) + 2;
  let filet = '';
  if (verse) {   // filet de liquide qui s'écoule par le bec et tombe
    const L = Math.max(60, x.h * 1.1), s = verse.sens, a = verse.x, b = verse.y;
    filet = `<linearGradient id="fl${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(b)}" x2="0" y2="${r1(b + L)}"><stop offset="0" stop-color="${coul}" stop-opacity=".9"/><stop offset=".8" stop-color="${coul}" stop-opacity=".75"/><stop offset="1" stop-color="${coul}" stop-opacity="0"/></linearGradient>`
      + `<path d="M${r1(a)} ${r1(b)} Q${r1(a + s * 9)} ${r1(b - 1)} ${r1(a + s * 11)} ${r1(b + 14)} L${r1(a + s * 12)} ${r1(b + L)}" fill="none" stroke="url(#fl${id})" stroke-width="4.5" stroke-linecap="round"/>`
      + `<path d="M${r1(a)} ${r1(b)} Q${r1(a + s * 9)} ${r1(b - 1)} ${r1(a + s * 11)} ${r1(b + 14)} L${r1(a + s * 12)} ${r1(b + L)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>`;
  }
  if (c >= Y1) return filet;
  const d = mondes.map(p => `M${p.map(q => `${r1(q[0])} ${r1(q[1])}`).join(' L')} Z`).join(' ');
  return `<clipPath id="lq${id}"><path d="${d}"/></clipPath><linearGradient id="lg${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(c)}" x2="0" y2="${r1(Y1)}"><stop offset="0" stop-color="${eclaircir(coul, 0.25)}"/><stop offset="1" stop-color="${coul}"/></linearGradient>`
    + `<g clip-path="url(#lq${id})"><rect x="${r1(X0)}" y="${r1(c)}" width="${r1(X1 - X0)}" height="${r1(Y1 - c)}" fill="url(#lg${id})" fill-opacity="0.88"/>`
    + `<line x1="${r1(X0)}" y1="${r1(c)}" x2="${r1(X1)}" y2="${r1(c)}" stroke="${assombrir(coul, 0.25)}" stroke-width="1.6"/><line x1="${r1(X0)}" y1="${r1(c + 2)}" x2="${r1(X1)}" y2="${r1(c + 2)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/></g>` + filet;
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
