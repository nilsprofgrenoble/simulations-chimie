// Modèle de la simulation 415 « L'appareil photo numérique : mise au point, zoom, ouverture et capteur » (première STL, SPCL, Image).
// Unités : millimètres (distances, focales, capteur), micromètres pour les photorécepteurs, secondes pour le temps de pose.
// Modèle : objectif = lentille mince convergente de focale f′ ; diaphragme de diamètre D accolé (N = f′/D) ; capteur plan à la distance s de l'objectif.
// Testé par appareil1Modele.test.mjs ; aucun appel à React.

export const NB = ' ';
export const INF = 1e12;
export const nbf = (x, d = 1) => {
  if (!Number.isFinite(x) || x >= INF / 10) return '∞';
  const v = Math.abs(x) < 0.5 * 10 ** -d ? 0 : x;
  return v.toFixed(d).replace('.', ',').replace('-', '−');
};

// position de l'image (distance objectif-image, mm) d'un objet à la distance L (mm) devant l'objectif
export function sImage(L, f) {
  if (L >= INF) return f;
  if (L <= f) return INF;                       // objet au foyer ou plus près : pas d'image réelle
  return (L * f) / (L - f);
}
// distance de l'objet qui donne une image nette sur un capteur à la distance s (> f)
export const lNet = (s, f) => (s <= f ? INF : (s * f) / (s - f));
export const tirage = (L, f) => sImage(L, f) - f;          // déplacement de l'objectif depuis la position « infini »

// diamètre de la tache (mm) sur le capteur placé en s, pour un point objet à L, diaphragme D = f/N
export function tache(L, f, N, s) {
  const si = sImage(L, f), D = f / N;
  if (si >= INF) return D;
  return (D * Math.abs(si - s)) / si;
}
export const nette = (L, f, N, s, pixUm) => tache(L, f, N, s) <= pixUm / 1000;

// profondeur de champ : distances limites (mm) dont la tache reste plus petite qu'un photorécepteur (netteté approchée)
export function profondeur(Lmap, f, N, pixUm) {
  const s = sImage(Lmap, f), c = pixUm / 1000, D = f / N;
  // tache = D |si − s| / si ≤ c  ⇔  si ∈ [s D/(D + c) ; s D/(D − c)]
  const siFar = (s * D) / (D + c), siNear = c < D ? (s * D) / (D - c) : INF;
  const lFar = siFar <= f ? INF : lNet(siFar, f);
  const lNear = siNear >= INF ? f : lNet(siNear, f);
  return { proche: lNear, loin: lFar, pdc: lFar >= INF ? INF : lFar - lNear };
}
export const hyperfocale = (f, N, pixUm) => (f * f) / (N * (pixUm / 1000)) + f;

// angle de champ (visée à l'infini) pour un capteur de largeur l (mm)
export const angleChamp = (l, f) => 2 * Math.atan(l / (2 * f));                 // radians
export const deg = r => (r * 180) / Math.PI;
export const nOuverture = (f, D) => f / D;
// éclairement relatif du capteur (référence N = 1) et exposition relative (référence t = 1 s, N = 1)
export const eclairementRel = N => 1 / (N * N);
export const exposition = (t, N) => t / (N * N);
export const ISO_REF = 100;
// exposition « correcte » de la scène de la simulation : H = t/N² ≈ 1/(125 × 8²) à 100 ISO (ciel couvert) ; écart en « diaphs » (log2)
export const H_OK = 1 / (125 * 64);
export const ecartIL = (t, N, iso = 100) => Math.log2((exposition(t, N) * (iso / ISO_REF)) / H_OK);

// capteurs (largeur × hauteur en mm, nombre de pixels en largeur)
export const CAPTEURS = [
  { id: 'plein', nom: 'plein format, 24 Mpx (36 × 24 mm)', l: 36, h: 24, px: 6000 },
  { id: 'plein12', nom: 'plein format, 12 Mpx (36 × 24 mm)', l: 36, h: 24, px: 4243 },
  { id: 'apsc', nom: 'APS-C (23,5 × 15,6 mm)', l: 23.5, h: 15.6, px: 6000 },
  { id: 'tel', nom: 'téléphone (6,4 × 4,8 mm)', l: 6.4, h: 4.8, px: 4000 },
];
export const capteur = id => CAPTEURS.find(c => c.id === id) || CAPTEURS[0];
export const pixelUm = c => (1000 * c.l) / c.px;                               // côté d'un photorécepteur (µm)
export const SERIE_N = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
export const SERIE_T = [1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8];
export const tTexte = t => (t >= 1 ? `${nbf(t, 0)} s` : `1/${Math.round(1 / t)} s`);

// sténopé : image d'un objet de hauteur H à la distance L, boîte de profondeur p, trou de diamètre d
export const stenoTaille = (H, L, p) => (H * p) / L;
export const stenoFlou = (d, L, p) => (d * (L + p)) / L;

// ---------- défis ----------
export function lireNombre(s) {
  if (s === null || s === undefined) return NaN;
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
// défi 1 : faire la mise au point sur un objet à distance L (déplacer le capteur), puis lire le tirage
export function tirageDefiPoint(rnd = Math.random) {
  const f = tire([35, 50, 85, 105], rnd), L = tire([600, 800, 1000, 1500, 2000, 3000], rnd);
  return { f, L, rep: '' };
}
export const TOL_POINT = 0.03;
export function diagDefiPoint(d) {
  const x = lireNombre(d.rep), s = sImage(d.L, d.f);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez une distance en millimètres.' };
  if (Math.abs(x - s) <= TOL_POINT * (s - d.f) + 0.05) return { ok: true, msg: `✓ Capteur à ${nbf(s, 1)}${NB}mm de l’objectif : l’objectif a avancé de ${nbf(s - d.f, 1)}${NB}mm depuis la position « infini ».` };
  if (Math.abs(x - d.f) < 0.3) return { ok: false, msg: 'C’est la position pour un objet à l’infini : ici l’objet est proche, l’image se forme un peu après le foyer.' };
  if (Math.abs(x - (s - d.f)) <= 0.05 + TOL_POINT * (s - d.f)) return { ok: false, msg: 'Vous avez donné le déplacement de l’objectif ; on demande la distance objectif-capteur.' };
  if (Math.abs(x - d.L * d.f / (d.L + d.f)) < 0.2) return { ok: false, msg: 'Signe : avec OA = −L, frac(1|OA′) = frac(1|f′) − frac(1|L) ; l’image est plus loin que f′.' };
  return { ok: false, msg: `Utilisez la relation de conjugaison avec OA = −${nbf(d.L, 0)}${NB}mm et f′ = ${d.f}${NB}mm.` };
}
// défi 2 : choisir N et t pour une photo bien exposée ET nette de l'avant-plan à l'arrière-plan
export function tirageDefiExpo(rnd = Math.random) {
  const f = tire([24, 35], rnd), proche = tire(f === 35 ? [4000, 5000] : [3000, 4000, 5000], rnd), loin = tire([8000, 10000, 15000], rnd);
  return { f, proche, loin, cap: 'apsc', N: 1.4, t: 1 / 2000, map: Math.round(2 * proche * loin / (proche + loin)) };
}
export function diagDefiExpo(d) {
  const c = capteur(d.cap), p = pixelUm(c) * 2;       // tolérance : deux photorécepteurs
  const s = sImage(d.map, d.f);
  const okP = tache(d.proche, d.f, d.N, s) <= p / 1000, okL = tache(d.loin, d.f, d.N, s) <= p / 1000;
  const il = ecartIL(d.t, d.N);
  const okE = Math.abs(il) <= 0.5;
  if (okP && okL && okE) return { ok: true, msg: `✓ Photo nette de ${nbf(d.proche / 1000, 1)}${NB}m à ${nbf(d.loin / 1000, 0)}${NB}m et bien exposée (N = ${d.N}, ${tTexte(d.t)}).` };
  if (!(okP && okL) && !okE) return { ok: false, msg: 'Ni la netteté ni l’exposition ne conviennent : fermez le diaphragme (N plus grand), puis compensez avec le temps de pose.' };
  if (!(okP && okL)) return { ok: false, msg: 'La profondeur de champ est trop faible : augmentez le nombre d’ouverture N.' };
  return { ok: false, msg: il < 0 ? 'Photo trop sombre : allongez le temps de pose (chaque cran N × 1,4 demande un temps × 2).' : 'Photo trop claire : raccourcissez le temps de pose.' };
}
