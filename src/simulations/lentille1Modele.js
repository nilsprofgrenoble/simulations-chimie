// Modèle de la simulation 414 « Lentille mince : images, focométrie et loupe » (première STL, SPCL, Image : images photographiques).
// Unités : centimètres. Distances algébriques comptées depuis le centre optique O, positives dans le sens de la lumière (vers la droite).
// Relation de conjugaison (Descartes) : 1/OA′ − 1/OA = 1/f′ ; grandissement γ = OA′/OA = A′B′/AB.
// Aucun appel à React : testé par lentille1Modele.test.mjs.

export const NB = ' ';
export const AB = 2;            // hauteur de l'objet (cm)
export const DIAM = 4;          // diamètre utile de la lentille (cm), sert au calcul du flou
export const LAT = 0.12;        // flou jugé net : tache de moins de 1,2 mm sur l'écran (choix de la simulation)
export const BANC = 100;        // longueur du banc (cm)
export const INF = 1e9;

export const nbf = (x, d = 1) => {
  if (!Number.isFinite(x)) return '∞';
  const v = Math.abs(x) < 0.5 * 10 ** -d ? 0 : x;
  return v.toFixed(d).replace('.', ',').replace('-', '−');
};

// position de l'image OA′ pour un objet en OA (< 0) et une lentille de focale f′ (> 0)
export function conj(OA, f) {
  const s = OA + f;
  if (Math.abs(s) < 1e-9) return INF;
  return (OA * f) / s;
}
export const gamma = (OA, OAp) => (Math.abs(OAp) >= INF ? INF : OAp / OA);
export const focale = (OA, OAp) => (OA * OAp) / (OA - OAp);            // f′ tirée de la conjugaison
export const nature = (OA, f) => (Math.abs(OA + f) < 1e-9 ? 'infini' : -OA > f ? 'reelle' : 'virtuelle');

// diamètre de la tache lumineuse sur un écran placé à la distance s (> 0) de la lentille
export function flou(OA, f, s) {
  const OAp = conj(OA, f);
  if (OAp >= INF) return DIAM;                                  // faisceau parallèle
  if (OAp < 0) return DIAM * (s - OAp) / (-OAp);                // faisceau divergent (image virtuelle)
  return DIAM * Math.abs(s - OAp) / OAp;
}
export const nette = (OA, f, s) => s > 0 && flou(OA, f, s) <= LAT;

// autocollimation : objet à la distance x (> 0) devant la lentille, miroir plan collé derrière.
// Aller-retour = miroir de focale f′/2 : l'image revient à la distance x2 = x·f′ / (2x − f′) devant la lentille.
export function retourAutocol(x, f) {
  const den = 2 * x - f;
  if (Math.abs(den) < 1e-9) return INF;
  return (x * f) / den;
}
export function flouAutocol(x, f) {
  const x2 = retourAutocol(x, f);
  if (x2 >= INF || x2 <= 0) return DIAM * 2;
  return DIAM * Math.abs(x - x2) / x2;
}
export const netteAutocol = (x, f) => flouAutocol(x, f) <= LAT;

// méthode de Bessel : objet et écran à la distance D ; deux positions de la lentille donnent une image nette
export function besselPositions(D, f) {
  const disc = D * D - 4 * D * f;
  if (disc < 0) return null;
  const r = Math.sqrt(disc);
  return [(D - r) / 2, (D + r) / 2];                             // distances objet-lentille
}
export const besselD = (D, f) => { const p = besselPositions(D, f); return p ? p[1] - p[0] : null; };
export const focaleBessel = (D, d) => (D * D - d * d) / (4 * D);

// statistiques d'une série (type A)
export const moyenne = t => t.reduce((a, b) => a + b, 0) / t.length;
export function ecartType(t) {
  const m = moyenne(t);
  return Math.sqrt(t.reduce((a, b) => a + (b - m) ** 2, 0) / (t.length - 1));
}
export const incertA = t => ecartType(t) / Math.sqrt(t.length);

// générateur pseudo-aléatoire reproductible
export function graine(n) {
  let a = n >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = rnd => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
const r1 = x => Math.round(x * 10) / 10;

// séries simulées de 10 mesures (valeurs lues au millimètre près sur le banc).
// Autocollimation : latitude de mise au point (± 0,2 cm) + position du centre optique dans le support, mal connue à chaque remontage (écart-type 0,25 cm).
// Bessel : d est la différence de deux positions du même support : le décalage du centre optique s'annule ; reste la latitude de mise au point sur chaque position.
export function serieAutocol(f, rnd, N = 10) {
  return Array.from({ length: N }, () => r1(f + 0.2 * (2 * rnd() - 1) + 0.25 * gauss(rnd)));
}
export function serieBessel(f, D, rnd, N = 10) {
  const d0 = besselD(D, f);
  return Array.from({ length: N }, () => {
    const d = r1(d0 + 0.6 * (2 * rnd() - 1) + 0.6 * (2 * rnd() - 1));
    return Math.round(focaleBessel(D, d) * 100) / 100;
  });
}
// séries fixes du parcours guidé (lentille de 12,5 cm, D = 60 cm)
export const F_P2 = 12.5, D_P2 = 60;
export const SERIE_AUTO = serieAutocol(F_P2, graine(4141));
export const SERIE_BESSEL = serieBessel(F_P2, D_P2, graine(4142));

// rayons particuliers issus du sommet B de l'objet (coordonnées en cm, origine en O, y vers le haut)
// renvoie, pour chaque rayon, le point de départ, le point sur la lentille et la direction après la lentille
export function rayonsB(OA, f, h = AB) {
  const B = [OA, h];
  return [
    { nom: 'parallele', p0: B, pL: [0, h], u: [f, -h] },                 // parallèle à l'axe → passe par F′
    { nom: 'centre', p0: B, pL: [0, 0], u: [-OA, -h] },                  // par O → non dévié
    ...(Math.abs(OA + f) > 1e-6 ? [{ nom: 'foyer', p0: B, pL: [0, (h * f) / (OA + f)], u: [1, 0] }] : []), // par F → ressort parallèle
  ];
}
export const yRayon = (r, x) => r.pL[1] + (r.u[1] / r.u[0]) * (x - r.pL[0]);

// ---------- défis ----------
const FOCALES = [5, 8, 10, 12.5, 15, 20];
export function tirageDefiImage(rnd = Math.random) {
  const f = FOCALES[Math.floor(rnd() * FOCALES.length)];
  const virt = rnd() < 0.3;
  const k = virt ? 0.3 + 0.5 * rnd() : 1.3 + 2.2 * rnd();
  const OA = -Math.max(1, Math.round(k * f * 2) / 2);
  if (Math.abs(OA + f) < 0.5) return tirageDefiImage(rnd);
  const OAp = conj(OA, f);
  if (OAp > 0 && 5 - OA + OAp > 95) return tirageDefiImage(rnd);   // image au-delà du banc : rayons sans croisement visible
  return { f, OA, OAp, g: gamma(OA, OAp), rOAp: '', rG: '' };
}
export function lireNombre(s) {
  if (s === null || s === undefined) return NaN;
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-').replace(/×10\^?/, 'e');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}
export const TOL_IMAGE = 0.051;   // accepte toute réponse juste arrondie à 2 chiffres significatifs (écart d'arrondi ≤ 5 %)
export function diagDefiImage(d) {
  const x = lireNombre(d.rOAp), g = lireNombre(d.rG);
  if (!Number.isFinite(x) || !Number.isFinite(g)) return { ok: false, msg: 'Écrivez deux nombres (virgule acceptée), avec leur signe.' };
  const okX = Math.abs(x - d.OAp) <= TOL_IMAGE * Math.abs(d.OAp), okG = Math.abs(g - d.g) <= TOL_IMAGE * Math.abs(d.g);
  if (okX && okG) return { ok: true, msg: `✓ bar(OA′) = ${nbf(d.OAp)}${NB}cm et γ = ${nbf(d.g, 2)} : image ${d.OAp > 0 ? 'réelle, renversée' : 'virtuelle, droite'}, ${Math.abs(d.g) > 1 ? 'agrandie' : 'rétrécie'}.` };
  if (!okX && Math.abs(x + d.OAp) <= TOL_IMAGE * Math.abs(d.OAp)) return { ok: false, msg: 'La valeur de bar(OA′) est bonne mais son signe est faux : une image réelle est après la lentille (bar(OA′) > 0), une image virtuelle avant (bar(OA′) < 0).' };
  const faux = (d.OA * d.f) / (d.OA - d.f);
  if (!okX && Math.abs(x - faux) <= TOL_IMAGE * Math.abs(faux)) return { ok: false, msg: 'Vous avez écrit frac(1|bar(OA′)) + frac(1|bar(OA)) = frac(1|f′) : la relation est frac(1|bar(OA′)) − frac(1|bar(OA)) = frac(1|f′), avec bar(OA) négatif.' };
  if (okX && Math.abs(g + d.g) <= TOL_IMAGE * Math.abs(d.g)) return { ok: false, msg: 'bar(OA′) est juste ; le grandissement a le mauvais signe : γ = frac(bar(OA′)|bar(OA)), avec bar(OA) négatif.' };
  if (okX && Math.abs(g - 1 / d.g) <= TOL_IMAGE * Math.abs(1 / d.g)) return { ok: false, msg: 'bar(OA′) est juste ; le grandissement est inversé : γ = frac(bar(OA′)|bar(OA)).' };
  if (okX) return { ok: false, msg: 'bar(OA′) est juste ; recalculez γ = frac(bar(OA′)|bar(OA)) avec vos valeurs.' };
  return { ok: false, msg: 'bar(OA′) est faux : isolez frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA)), sans oublier que bar(OA) est négatif.' };
}

export function tirageDefiFocale(rnd = Math.random) {
  const base = [8, 10, 12.5, 15, 17.5, 20][Math.floor(rnd() * 6)];
  return { f: Math.round(base * (1 + 0.08 * (2 * rnd() - 1)) * 10) / 10, xl: 50, xs: 90, rep: '' };
}
export const TOL_FOCALE = 0.08;
export function diagDefiFocale(d) {
  const x = lireNombre(d.rep);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez une distance focale positive, en cm.' };
  if (Math.abs(x - d.f) <= TOL_FOCALE * d.f) return { ok: true, msg: `✓ Bonne mesure : la focale vaut ${nbf(d.f)}${NB}cm (écart de ${nbf(100 * Math.abs(x - d.f) / d.f, 0)}${NB}%).` };
  const OA = 5 - d.xl, OAp = d.xs - d.xl;               // objet fixe à 5 cm sur le banc
  const net = nette(OA, d.f, OAp);
  if (!net) return { ok: false, msg: 'L’image n’est pas nette sur l’écran : déplacez l’écran (ou la lentille) jusqu’à une image nette avant de mesurer bar(OA) et bar(OA′).' };
  const fm = focale(OA, OAp);
  if (Math.abs(x - fm) <= TOL_FOCALE * d.f) return { ok: true, msg: `✓ Bonne mesure : la focale vaut ${nbf(d.f)}${NB}cm.` };
  if (Math.abs(x - Math.abs(OAp)) < 0.5 || Math.abs(x + OA) < 0.5) return { ok: false, msg: 'Une seule distance ne suffit pas (sauf objet à l’infini) : utilisez la relation de conjugaison avec bar(OA) et bar(OA′).' };
  return { ok: false, msg: `Avec vos positions, bar(OA) = ${nbf(OA)}${NB}cm et bar(OA′) = ${nbf(OAp)}${NB}cm : calculez f′ = frac(bar(OA) × bar(OA′)|bar(OA) − bar(OA′)).` };
}
