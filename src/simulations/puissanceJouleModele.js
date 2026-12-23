// ====================================================
//  Modèle de la simulation « Puissance, effet Joule et rendement » (1G spécialité). Modèle pur, testé par puissanceJouleModele.test.mjs.
//  Relations : E = P × Δt ; P = U × I ; bilan de puissance ; P = R × I² (conducteur ohmique) ; η = utile / reçu.
//  Hypothèses : grandeurs continues (ou efficaces), énergies comptées positivement ; puissances des appareils indicatives ; tarif 0,20 €/kWh ;
//  chauffe-eau : voir chauffe() dans elecModele.js ; ligne : 0,1 Ω par km, ligne simplifiée.
// ====================================================
import { chauffe, C_EAU } from './elecModele.js';

export const NB = '\u00a0', TARIF = 0.20, U_SECTEUR = 230, R_PLONGEUR = 6.0, M_EAU = 0.2, TH0 = 20, G = 9.8;
export const APPAREILS = [
  { id: 'lampe', nom: 'lampe LED', P: 8 },
  { id: 'ordi', nom: 'ordinateur', P: 60 },
  { id: 'aspi', nom: 'aspirateur', P: 900 },
  { id: 'radiateur', nom: 'radiateur', P: 1500 },
  { id: 'bouilloire', nom: 'bouilloire', P: 2000 },
];
export const appareil = id => APPAREILS.find(a => a.id === id) || APPAREILS[0];
export const energieJ = (P, s) => P * s;
export const kWh = (P, h) => P * h / 1000;
export const cout = E => E * TARIF;
export const puissance = (U, I) => U * I;
export const joule = (R, I) => R * I * I;
export const rendement = (utile, recu) => utile / recu;

// Eau chauffée par un conducteur ohmique parcouru par I pendant une durée totale de 300 s
export const chaufferEau = (I, m = M_EAU) => chauffe({ m, U: R_PLONGEUR * I, I, th0: TH0, thAir: TH0, dt: 10, n: 30 });
export const etatEau = (I, t, m = M_EAU) => { const pts = chaufferEau(I, m), i = Math.min(30, Math.max(0, t / 10)), a = pts[Math.floor(i)], b = pts[Math.ceil(i)], f = i - Math.floor(i), L = k => a[k] + (b[k] - a[k]) * f; return { th: L('th'), W: L('W'), Q: L('Q') }; };
export { C_EAU };

// Treuil : moteur alimenté sous U, parcouru par I, qui monte une masse m (kg) d'une hauteur h (m) en Δt = E_utile / (η P)
export const MOTEUR = { U: 6.0, I: 0.50, eta: 0.65 };
export function treuil(m, h = 1, { U, I, eta } = MOTEUR) { const P = U * I, utile = m * G * h, dt = utile / (eta * P); return { P, utile, dt, recu: P * dt, eta }; }

export function ligne(PMW, UkV, Lkm) { const I = PMW * 1e6 / (UkV * 1e3), r = 0.1 * Lkm, perte = r * I * I / 1e6; return { I, r, perte, part: perte / PMW }; }

export const nbf = (x, d) => Number(x).toFixed(d).replace('.', ',');
export const entier = x => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
export const nb = (x, cs = 2) => { const a = Number(Number(x).toPrecision(cs)); if (Math.abs(a) >= 1000) return entier(a); const d = Math.max(0, cs - 1 - Math.floor(Math.log10(Math.abs(a) || 1) + 1e-9)); return nbf(a, d); };

// ----- défis -----
const alea = l => l[Math.floor(Math.random() * l.length)];
const autre = (prec, f) => { let d = f(); for (let k = 0; k < 20 && prec && JSON.stringify(d) === JSON.stringify(prec); k++) d = f(); return d; };
export const tirerCout = prec => autre(prec, () => { const P = alea([500, 1000, 1500, 2000]), h = alea([2, 3, 5, 8, 10]); return { P, h, E: kWh(P, h), vrai: cout(kWh(P, h)) }; });
export const tirerJoule = prec => autre(prec, () => { const R = alea([10, 22, 47, 100]), I = alea([0.50, 2.0, 3.0]), s = alea([30, 60, 120]); return { R, I, s, P: joule(R, I), vrai: joule(R, I) * s }; });
export const tirerLigne = prec => autre(prec, () => { for (;;) { const P = alea([50, 100, 200]), U = alea([100, 200, 400]), L = alea([100, 200, 500]), l = ligne(P, U, L); if (l.part < 0.4) return { P, U, L, ...l, vrai: l.perte }; } });
export const tirerRendement = prec => autre(prec, () => { const cas = alea(['eta', 'utile']), Pr = alea([100, 200, 500, 800]), eta = alea([0.60, 0.70, 0.80, 0.90]); return { cas, Pr, eta, Pu: Pr * eta, vrai: cas === 'eta' ? eta * 100 : Pr * eta }; });
