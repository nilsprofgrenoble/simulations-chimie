// Modèle de la simulation 418 « L'image numérique : coder, stocker, transmettre » (première STL, SPCL, Image).
// Image = tableau de pixels ; niveaux de gris sur b bits (2^b niveaux) ; RVB = trois nombres de 0 à 255 (3 octets par pixel en 24 bits).
// Taille non compressée (octets) = largeur × hauteur × (bits par pixel) / 8 ; 1 ko = 10³ octets, 1 Mo = 10⁶ octets, 1 Go = 10⁹ octets ; 1 octet = 8 bits.
// Débit binaire D (bit/s) ; durée de transmission t = (taille en bits) / D. Testé par numerique1Modele.test.mjs.

export const NB = ' ';
export const nbf = (x, d = 1) => (Number.isFinite(x) ? (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const nbE = x => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ---------- l'image de la simulation : 16 × 12 pixels (paysage simple) ----------
export const L = 16, H = 12;
export function pixel(i, j) {                      // i colonne, j ligne (0 en haut) → [R, V, B]
  const dx = i - 12, dy = j - 2.5;
  if (dx * dx + dy * dy <= 3.2) return [250, 204, 21];                       // soleil
  if (j >= 8) return [34 + 6 * (i % 3), 160 - 4 * (j - 8), 60];                // herbe
  if (i >= 3 && i <= 8 && j >= 5) {                                           // maison
    if (i >= 5 && i <= 6 && j >= 6 && j <= 7) return [120, 72, 40];           // porte
    return [220, 80, 60];
  }
  if (j === 4 && i >= 2 && i <= 9) return [127, 29, 29];                      // toit
  return [96 + 6 * j, 165 + 5 * j, 250];                                      // ciel
}
export const IMAGE = Array.from({ length: H }, (_, j) => Array.from({ length: L }, (_, i) => pixel(i, j)));
export const gris = ([r, v, b]) => Math.round(0.299 * r + 0.587 * v + 0.114 * b);
// quantification sur b bits : 2^b niveaux répartis de 0 à 255
export const niveaux = b => 2 ** b;
export function quantifie(v, b) {
  const n = niveaux(b) - 1;
  return n <= 0 ? 0 : Math.round((Math.round((v / 255) * n) * 255) / n);
}
export const code = (v, b) => Math.round((v / 255) * (niveaux(b) - 1));     // nombre stocké (0 à 2^b − 1)

// ---------- taille ----------
export const bitsParPixel = mode => (mode === 'rvb' ? 24 : mode === 'gris' ? 8 : 1);
export const tailleOctets = (l, h, bpp) => (l * h * bpp) / 8;
export const MO = 1e6, GO = 1e9;
// formats (facteurs de compression typiques pour une photo ; choix de la simulation)
export const FORMATS = [
  { id: 'bmp', nom: 'BMP', comp: 1, pertes: false, info: 'non compressé : tous les nombres sont stockés' },
  { id: 'png', nom: 'PNG', comp: 2, pertes: false, info: 'compressé sans pertes : on retrouve exactement l’image (schémas, logos, transparence)' },
  { id: 'jpg', nom: 'JPEG', comp: 10, pertes: true, info: 'compressé avec pertes : beaucoup plus léger, quelques détails perdus (photos)' },
];
export const format = id => FORMATS.find(f => f.id === id) || FORMATS[0];
export const DEFINITIONS = [[640, 480], [1280, 720], [1920, 1080], [3840, 2160], [6000, 4000]];

// ---------- transmission ----------
// débits utiles typiques (ordres de grandeur ; choix de la simulation)
export const MODES = [
  { id: 'bt', nom: 'Bluetooth', d: 2e6, fil: false, info: 'sans fil, faible portée (≈ 10 m), faible débit' },
  { id: '4g', nom: 'réseau 4G', d: 30e6, fil: false, info: 'sans fil, partout où il y a du réseau, débit variable' },
  { id: 'wifi', nom: 'Wi-Fi', d: 300e6, fil: false, info: 'sans fil, portée d’un logement, sensible aux murs' },
  { id: 'fibre', nom: 'fibre optique', d: 1e9, fil: true, info: 'câble, très haut débit sur de longues distances' },
  { id: 'usb', nom: 'câble USB 3', d: 5e9, fil: true, info: 'câble court entre deux appareils' },
  { id: 'hdmi', nom: 'câble HDMI', d: 18e9, fil: true, info: 'câble court, vidéo en direct vers un écran' },
];
export const mode = id => MODES.find(m => m.id === id) || MODES[0];
export const duree = (octets, debit) => (octets * 8) / debit;               // secondes
export const debitDe = (octets, t) => (octets * 8) / t;
export function dureeTexte(t) {
  if (t < 1) return `${nbf(t * 1000, 0)}${NB}ms`;
  if (t < 120) return `${nbf(t, t < 10 ? 1 : 0)}${NB}s`;
  if (t < 7200) return `${nbf(t / 60, 1)}${NB}min`;
  return `${nbf(t / 3600, 1)}${NB}h`;
}
export function debitTexte(d) {
  if (d >= 1e9) return `${nbf(d / 1e9, d >= 1e10 ? 0 : 1)}${NB}Gbit/s`;
  if (d >= 1e6) return `${nbf(d / 1e6, 0)}${NB}Mbit/s`;
  return `${nbf(d / 1e3, 0)}${NB}kbit/s`;
}
export function tailleTexte(o) {
  if (o >= GO) return `${nbf(o / GO, 2)}${NB}Go`;
  if (o >= MO) return `${nbf(o / MO, 2)}${NB}Mo`;
  if (o >= 1e3) return `${nbf(o / 1e3, 1)}${NB}ko`;
  return `${nbE(o)}${NB}octets`;
}

// ---------- défis ----------
export function lireNombre(s) {
  if (s === null || s === undefined) return NaN;
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
export const TOL = 0.02;
export function tirageDefiTaille(rnd = Math.random) {
  const [l, h] = tire(DEFINITIONS, rnd), m = tire(['rvb', 'gris'], rnd);
  return { l, h, mode: m, rep: '' };
}
export function diagDefiTaille(d) {
  const x = lireNombre(d.rep), o = tailleOctets(d.l, d.h, bitsParPixel(d.mode)), v = o / MO;
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez un nombre positif (en Mo).' };
  if (Math.abs(x - v) <= TOL * v) return { ok: true, msg: `✓ ${nbE(d.l)} × ${nbE(d.h)} pixels × ${bitsParPixel(d.mode) / 8} octet${d.mode === 'rvb' ? 's' : ''} = ${nbf(v, 2)}${NB}Mo.` };
  if (Math.abs(x - v * 8) <= TOL * v * 8) return { ok: false, msg: 'Vous avez compté en bits (ou en Mbit) : divisez par 8 pour avoir des octets.' };
  if (d.mode === 'rvb' && Math.abs(x - v / 3) <= TOL * v / 3) return { ok: false, msg: 'En RVB, chaque pixel est codé par trois nombres : 3 octets par pixel.' };
  if (d.mode === 'gris' && Math.abs(x - v * 3) <= TOL * v * 3) return { ok: false, msg: 'En niveaux de gris, un seul nombre (1 octet) par pixel.' };
  if (Math.abs(x - o) <= TOL * o || Math.abs(x - o / 1e3) <= TOL * o / 1e3) return { ok: false, msg: 'Le calcul est juste mais l’unité non : 1 Mo = 1 000 000 octets.' };
  if (Math.abs(x - o / 1048576) <= TOL * o / 1048576) return { ok: false, msg: 'Vous avez divisé par 1 048 576 (Mio) : ici 1 Mo = 1 000 000 octets.' };
  return { ok: false, msg: 'Nombre de pixels = largeur × hauteur ; multipliez par le nombre d’octets par pixel, puis convertissez en Mo.' };
}
export function tirageDefiDuree(rnd = Math.random) {
  const o = tire([2.4e6, 6.2e6, 25e6, 750e6, 3e9], rnd), m = tire(MODES.filter(x => x.id !== 'hdmi'), rnd);
  return { o, m: m.id, rep: '' };
}
export const TOL_DUREE = 0.04;   // les débits ont 2 chiffres significatifs : une réponse arrondie à 2 chiffres (1,7 pour 1,65) doit passer
const cs3 = x => Number(x.toPrecision(3)).toString().replace('.', ',');
export function diagDefiDuree(d) {
  const x = lireNombre(d.rep), t = duree(d.o, mode(d.m).d);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez une durée positive, en secondes.' };
  if (Math.abs(x - t) <= TOL_DUREE * t) return { ok: true, msg: `✓ t = ${cs3(t)}${NB}s (soit ${dureeTexte(t)}).` };
  if (Math.abs(x - t / 8) <= TOL * t / 8) return { ok: false, msg: 'Le débit est en bits par seconde : convertissez d’abord la taille en bits (× 8).' };
  if (Math.abs(x - t * 1000) <= TOL * t * 1000 || Math.abs(x - t / 1000) <= TOL * t / 1000) return { ok: false, msg: 'Vérifiez les préfixes : M = 10⁶, G = 10⁹.' };
  return { ok: false, msg: 't = frac(taille en bits|débit) : convertissez la taille en bits et le débit en bit/s.' };
}
