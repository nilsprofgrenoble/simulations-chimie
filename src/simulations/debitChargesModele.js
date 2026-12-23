// ====================================================
//  Modèle de la simulation « Courant électrique et débit de charges » (1G spécialité). Modèle pur, testé par debitChargesModele.test.mjs.
//  Relations : I = Q / Δt (A, C, s) ; N = Q / e ; 1 mA·h = 3,6 C ; autonomie Δt = Q / I.
//  Hypothèses : courant continu constant ; e = 1,60·10⁻¹⁹ C ; un électron libre par atome de cuivre (vitesse de déplacement : elecModele.js) ;
//  batterie vidée entièrement à courant constant ; courants consommés par un téléphone : valeurs choisies, seulement indicatives.
// ====================================================
import { deriveVitesse } from './elecModele.js';

export const E = 1.60e-19, NB = '\u00a0', PAQUET = 0.5;           // PAQUET : charge représentée par un point sur le dessin (C)
export const charge = (I, dt) => I * dt;
export const intensite = (Q, dt) => Q / dt;
export const electrons = Q => Q / E;
export const coulombs = mAh => mAh * 3.6;
export const autonomie = (mAh, mA) => mAh / mA;                   // en heures
export const vitesseMmS = (I, S) => deriveVitesse(I, S) * 1000;   // I en A, S en mm², résultat en mm/s
export const paquets = (I, t) => Math.floor(I * t / PAQUET + 0.5 + 1e-9);   // points déjà passés devant le compteur

export const nbf = (x, d) => Number(x).toFixed(d).replace('.', ',');
export const entier = x => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
export const nb = (x, cs = 2) => { const a = Number(Number(x).toPrecision(cs)), d = Math.max(0, cs - 1 - Math.floor(Math.log10(Math.abs(a) || 1) + 1e-9)); return a >= 1000 ? entier(a) : nbf(a, d); };
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c]).join('');
export function sci(x, cs = 2) { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}10${sup(Number(e))}`; }
export const saisie = x => Number(x).toExponential(1).replace('.', ',').replace('e+', 'e');   // écriture au clavier : 1,3e19

// Courant moyen demandé à la batterie par un téléphone (mA), valeurs indicatives
export const USAGES = [
  { id: 'veille', nom: 'en veille', mA: 20 },
  { id: 'musique', nom: 'écouter de la musique', mA: 100 },
  { id: 'video', nom: 'regarder une vidéo', mA: 250 },
  { id: 'jeu', nom: 'jouer en 3D', mA: 800 },
];
export const usage = id => USAGES.find(u => u.id === id) || USAGES[0];

// ----- défis -----
const alea = l => l[Math.floor(Math.random() * l.length)];
const autre = (prec, f, cle) => { let d = f(); for (let k = 0; k < 20 && prec && cle(d) === cle(prec); k++) d = f(); return d; };
export const tirerCharge = prec => autre(prec, () => { const cas = alea(['Q', 'I']), I = alea([0.50, 0.80, 1.5, 2.0, 2.5, 3.0]), min = alea([2, 4, 5, 10, 20]), Q = I * min * 60; return { cas, I, min, Q, vrai: cas === 'Q' ? Q : I }; }, d => `${d.cas}${d.I}${d.min}`);
export const tirerElectrons = prec => autre(prec, () => { const I = alea([0.20, 0.50, 1.0, 2.0, 3.0]), dt = alea([2, 4, 5, 8, 10]); return { I, dt, Q: I * dt, vrai: electrons(I * dt) }; }, d => `${d.I}/${d.dt}`);
export const tirerAutonomie = prec => autre(prec, () => { const cas = alea(['h', 'h', 'C']), mAh = alea([1000, 2000, 3000, 4000, 5000]), mA = alea([50, 100, 200, 250, 500]); return { cas, mAh, mA, vrai: cas === 'h' ? mAh / mA : mAh * 3.6 }; }, d => `${d.cas}${d.mAh}${d.mA}`);
