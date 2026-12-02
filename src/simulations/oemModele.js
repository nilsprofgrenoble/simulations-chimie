// Modèle pur de la simulation 333 « Spectre électromagnétique : domaines, indice, photon et effets du rayonnement » (TSTL, SPCL, Ondes, séquence 6).
//  - Célérité de la lumière dans le vide c ≈ 3,00×10⁸ m/s ; λ0 = c/f (vide).
//  - Domaines du spectre électromagnétique repérés par la longueur d’onde dans le vide (limites conventionnelles, annoncées comme telles).
//  - Photon : E = h f = h c / λ0 ; 1 eV = 1,602×10⁻¹⁹ J. Seuil d’ionisation de la matière : ordre de grandeur 10 eV.
//  - Milieu transparent d’indice n : v = c/n ; la fréquence est inchangée ; λ = λ0/n.
import { couleurLambda } from './rayModele.js';
export const C = 2.998e8, C_ARR = 3.00e8, H = 6.626e-34, H_ARR = 6.63e-34, EV = 1.602e-19, SEUIL_EV = 10;
export const lambdaDeF = f => C / f, fDeLambda = l => C / l;
export const energieJ = l => H * C / l;
export const energieEV = l => energieJ(l) / EV;
export const lambdaDeEV = e => H * C / (e * EV);
export const indice = v => C / v, vitesse = n => C / n, lambdaMilieu = (l0, n) => l0 / n;
export const ionisant = l => energieEV(l) >= SEUIL_EV;
// Domaines : limites en mètres (λ0), de la plus grande à la plus petite longueur d’onde
export const DOMAINES = [
  { id: 'radio', nom: 'ondes radio', max: 1e4, min: 1, col: '#7c3aed' },
  { id: 'micro', nom: 'micro-ondes', max: 1, min: 1e-3, col: '#2563eb' },
  { id: 'ir', nom: 'infrarouge', max: 1e-3, min: 780e-9, col: '#dc2626' },
  { id: 'vis', nom: 'visible', max: 780e-9, min: 400e-9, col: '#16a34a' },
  { id: 'uv', nom: 'ultraviolet', max: 400e-9, min: 1e-8, col: '#9333ea' },
  { id: 'x', nom: 'rayons X', max: 1e-8, min: 1e-11, col: '#0891b2' },
  { id: 'gamma', nom: 'rayons gamma', max: 1e-11, min: 1e-14, col: '#be185d' },
];
export const LOG_MIN = -14, LOG_MAX = 4;
export function domaineDe(l) { for (const d of DOMAINES) if (l <= d.max && l > d.min) return d; return l > 1e4 ? DOMAINES[0] : DOMAINES[6]; }
// Usages et effets (documents) : indicatifs
export const USAGES = { radio: 'radiodiffusion, télévision, téléphonie', micro: 'four, radar, réseaux sans fil', ir: 'télécommande, caméra thermique, chauffage', vis: 'vision, photosynthèse, éclairage', uv: 'stérilisation, bronzage, détection', x: 'radiographie, contrôle de bagages', gamma: 'radiothérapie, stérilisation, astrophysique' };
export function effetDe(l) {
  const e = energieEV(l);
  if (e >= SEUIL_EV) return { cat: 'ionisant', txt: 'rayonnement ionisant : il peut arracher des électrons aux atomes et altérer les molécules du vivant (ADN)' };
  if (e >= 1.6) return { cat: 'photochimique', txt: 'non ionisant, mais peut provoquer des réactions chimiques (photochimiques) et des lésions de la peau ou de l’œil' };
  return { cat: 'thermique', txt: 'non ionisant : son effet principal est un échauffement (agitation des molécules) si le rayonnement est absorbé' };
}
export const nomEchelle = l => l >= 1 ? `${fmt(l, 0)} m` : l >= 1e-3 ? `${fmt(l * 1e3, 1)} mm` : l >= 1e-6 ? `${fmt(l * 1e6, 1)} µm` : l >= 1e-9 ? `${fmt(l * 1e9, 0)} nm` : `${fmt(l * 1e12, 1)} pm`;
const fmt = (v, d) => v.toFixed(d).replace('.', ',');
export const couleurVis = l => couleurLambda(l * 1e6);
// Milieux transparents (indices pour la lumière visible, valeurs usuelles arrondies)
export const MILIEUX = [{ id: 'eau', nom: 'eau', n: 1.33 }, { id: 'verre', nom: 'verre', n: 1.5 }, { id: 'saphir', nom: 'saphir', n: 1.77 }, { id: 'diamant', nom: 'diamant', n: 2.42 }];
// Défi 1 : régler la longueur d’onde pour obtenir un photon d’énergie donnée
export const TOL_LAMBDA = 0.12;
const CIBLES_EV = [0.5, 1.5, 2.5, 4, 12, 40, 150, 800];
export function tirageDefiPhoton() { const e = CIBLES_EV[Math.floor(Math.random() * CIBLES_EV.length)]; return { eV: e, lambda: lambdaDeEV(e), cle: Math.random() }; }
export function diagDefiPhoton(d, l) {
  if (Math.abs(l / d.lambda - 1) <= TOL_LAMBDA) return { ok: true, msg: '' };
  return { ok: false, msg: l > d.lambda ? 'À cette longueur d’onde, les photons sont moins énergétiques que demandé : diminuez λ (E = frac(hc|λ) augmente quand λ diminue).' : 'À cette longueur d’onde, les photons sont plus énergétiques que demandé : augmentez λ.' };
}
// Défi 2 : identifier un milieu transparent à partir de λ0 (vide) et de λ (dans le milieu)
export function tirageDefiMilieu() {
  const m = MILIEUX[Math.floor(Math.random() * 4)], l0 = [450, 500, 580, 650, 700][Math.floor(Math.random() * 5)], l = Math.round(l0 / m.n);
  return { milieu: m, l0, l, cle: Math.random() };
}
export function diagDefiMilieu(d, id) {
  if (id === d.milieu.id) return { ok: true, msg: '' };
  const n = d.l0 / d.l, ch = MILIEUX.find(x => x.id === id);
  if (!ch) return { ok: false, msg: 'Choisissez un milieu.' };
  return { ok: false, msg: `n = frac(λ0|λ) = ${fmt(n, 2)}, alors que le milieu choisi a n = ${fmt(ch.n, 2)}.` };
}
