// ====================================================
//  Modèle de la simulation « Effet Doppler : mesurer une vitesse » (sim 114, Terminale STL).
//  Hypothèses du modèle (reprises dans le panneau « Hypothèses de travail » de la simulation) :
//   • onde sonore (ultrasons) qui se propage dans l’air à la célérité c, indépendante de la vitesse de l’émetteur (elle ne dépend que du milieu) ;
//   • mouvement rectiligne uniforme, sur la droite qui joint l’émetteur et le récepteur (une seule dimension) ;
//   • récepteur fixe dans le référentiel du laboratoire ; émetteur mobile (montage 1) ou plaque mobile qui renvoie l’onde (montage 2, écho) ;
//   • vitesse très inférieure à c : le décalage se calcule alors par δf = f_e·v/c (émetteur mobile) ou δf = 2·f_e·v/c (écho) ; la valeur exacte est donnée à côté pour juger l’approximation ;
//   • spectre obtenu par transformée de Fourier d’un enregistrement de durée T : pic de largeur ≈ 1/T (fonction sinc²) ;
//   • incertitudes de type B (loi rectangulaire, u = demi-étendue / √3), sources indépendantes.
// ====================================================

export const C_AIR = 340;                 // m/s : célérité du son dans l’air (valeur de la simulation, air vers 15 à 20 °C)
export const DC_AIR = 3;                  // m/s : demi-étendue sur c (température du laboratoire non contrôlée)
export const F_EMETTEURS = [25000, 40000];   // Hz : fréquences des émetteurs ultrasonores disponibles

// ---------- émetteur mobile, récepteur fixe ----------
// sens = +1 : l’émetteur se rapproche du récepteur ; −1 : il s’en éloigne
export const frequenceRecue = (fe, v, c, sens) => fe * c / (c - sens * v);
export const decalageExact = (fe, v, c, sens) => Math.abs(frequenceRecue(fe, v, c, sens) - fe);
export const decalageApprox = (fe, v, c) => fe * v / c;                           // formule du programme, v ≪ c
export const vitesseDepuisDecalage = (df, fe, c) => c * df / fe;
// Longueurs d’onde reçues : λ = c / f. Pour un émetteur de vitesse β·c : devant λ(1 − β), derrière λ(1 + β)
export const lambdaAvant = (lambda, beta) => lambda * (1 - beta);
export const lambdaArriere = (lambda, beta) => lambda * (1 + beta);

// ---------- écho sur une plaque mobile (émetteur et récepteur fixes, côte à côte) ----------
// La plaque, mobile, reçoit d’abord une fréquence décalée (récepteur mobile), puis la renvoie comme une source mobile.
export const frequenceEcho = (fe, v, c, sens) => fe * (c + sens * v) / (c - sens * v);
export const decalageEchoExact = (fe, v, c, sens) => Math.abs(frequenceEcho(fe, v, c, sens) - fe);
export const decalageEchoApprox = (fe, v, c) => 2 * fe * v / c;
export const vitesseDepuisEcho = (df, fe, c) => c * df / (2 * fe);

// Écart relatif entre la formule approchée et la valeur exacte (pour discuter la validité de v ≪ c)
export const ecartApprox = (fe, v, c, sens, echo = false) => {
  const ex = echo ? decalageEchoExact(fe, v, c, sens) : decalageExact(fe, v, c, sens);
  const ap = echo ? decalageEchoApprox(fe, v, c) : decalageApprox(fe, v, c);
  return Math.abs(ap - ex) / ex;
};

// ---------- fronts d’onde (vue schématique) ----------
// Unités arbitraires : célérité c = 1, période d’émission T = 1, donc λ = 1. La source part de x0 à la vitesse β·c.
// Retourne les fronts émis avant l’instant t : centre (cx) et rayon (r). Le front n° k est émis à l’instant k·T.
export function fronts({ beta, t, x0 = 0, T = 1, c = 1 }) {
  const L = [];
  for (let k = 0; k * T <= t + 1e-12; k++) {
    const tk = k * T;
    L.push({ k, cx: x0 + beta * c * tk, r: c * (t - tk) });
  }
  return L;
}
// Position de la source à l’instant t
export const positionSource = ({ beta, t, x0 = 0, c = 1 }) => x0 + beta * c * t;

// Rapport f_reçue / f_émise pour un récepteur fixe en (xr, d) (d : distance à la droite de la trajectoire) et une source qui est en xs
// à l'instant t. Le son reçu à l'instant t a été émis plus tôt (temps de propagation) : on utilise la position et la direction de la source
// à l'instant d'émission (temps retardé), pas celles de l'instant présent. Unités : longueurs en λ, c = 1.
export function ecouteAuPassage({ beta, xs, xr, d }) {
  const a = xr - xs, g = 1 - beta * beta;
  const u = (a * beta + Math.sqrt(a * a * beta * beta + g * (a * a + d * d))) / g;   // durée de propagation (en périodes) = distance à l'émission (en λ)
  const dx = a + beta * u;                                                          // xr - position de la source à l'émission
  return { rapport: 1 / (1 - beta * dx / u), distance: u };
}
export const rapportAuPassage = args => ecouteAuPassage(args).rapport;
// Version « position présente » (approximation) : sert seulement à mesurer l'erreur commise quand on néglige le temps de propagation
export function rapportAuPassagePresent({ beta, xs, xr, d }) { const a = xr - xs; return 1 / (1 - beta * a / Math.sqrt(a * a + d * d)); }

// ---------- spectre (transformée de Fourier d’un enregistrement de durée T) ----------
export const resolution = T => 1 / T;                                    // Hz : largeur du pic
const sinc = x => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);
export const intensitePic = (f, fr, T) => sinc(Math.PI * (f - fr) * T) ** 2;
// Deux pics distants de δf sont séparés si δf dépasse leur largeur 1/T (critère de la simulation)
export const separes = (df, T) => df >= resolution(T);

// ---------- incertitudes (type B) ----------
export const uB = demi => demi / Math.sqrt(3);
// Pointé du sommet du pic au curseur : demi-étendue 0,5 Hz (pas du curseur : 1 Hz), ou le quart de la largeur du pic si elle est plus grande
export const demiPointe = T => Math.max(0.5, resolution(T) / 4);
// u(v)/v : u(δf) = √2·u(f) (f_e et f_r sont lues avec le même instrument, la même demi-étendue), u(c) = DC_AIR / √3 ; la relation est proportionnelle à δf et à c
export function incertitudeVitesse({ df, c = C_AIR, T = 1, dc = DC_AIR }) {
  const uf = uB(demiPointe(T)), udf = Math.SQRT2 * uf, uc = uB(dc);
  const rDf = udf / df, rC = uc / c;
  const rel = Math.hypot(rDf, rC);
  return { rel, rDf, rC, udf, uc, part: [rDf ** 2 / rel ** 2, rC ** 2 / rel ** 2] };      // part : fractions de la variance pour δf et c (somme = 1)
}

// ---------- version TSTL (sim 114) : lecture à 1 Hz et tirages des défis ----------
export const lireHz = f => Math.round(f);                               // l’analyseur affiche des hertz entiers
const arrondi = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
export function nouveauDefiDoppler(type, alea = Math.random) {
  const v = arrondi(type === 'echo' ? 0.25 + 0.75 * alea() : 0.4 + 1.1 * alea(), 2), sens = alea() < 0.5 ? 1 : -1, fe = 40000;
  return { fe, v, sens, fr: type === 'echo' ? frequenceEcho(fe, v, C_AIR, sens) : frequenceRecue(fe, v, C_AIR, sens) };
}
// Réponse attendue : calculée avec la fréquence lue au hertz près, comme l’élève
export const reponseDefiDoppler = (type, x) => { const df = Math.abs(lireHz(x.fr) - x.fe); return type === 'echo' ? vitesseDepuisEcho(df, x.fe, C_AIR) : vitesseDepuisDecalage(df, x.fe, C_AIR); };
