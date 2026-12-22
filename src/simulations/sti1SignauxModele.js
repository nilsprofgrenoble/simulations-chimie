// Sim 472 « Signaux périodiques : valeur moyenne, valeur efficace » (première STI2D, chapitre « Énergie électrique »).
// Capacités (BO, annexe 2) : visualiser une tension périodique et en analyser les caractéristiques (période, fréquence, composantes continue et alternative) ;
// choisir le réglage des appareils pour mesurer une valeur moyenne ou une valeur efficace ; mesurer ces valeurs ; représenter le branchement d'un oscilloscope.
// Modèle : résistance chauffante R alimentée par une batterie (tension constante E) à travers un interrupteur électronique parfait.
// Un signal = { forme, haut, bas, T, ton } : tensions en volts, durées en secondes ; ton = durée au niveau haut (créneau seulement).
export const NB = '\u00a0';
export const E = 12, R = 6;

export const nbf = (v, d = 1) => {
  const s = Number(v).toFixed(d), [e, dec] = (Number(s) === 0 ? s.replace('-', '') : s).split('.');
  const ent = e.replace(/\B(?=(\d{3})+(?!\d))/g, e.replace('-', '').length >= 5 ? '\u202f' : '');
  return (dec ? `${ent},${dec}` : ent).replace('-', '−');
};

export const creneau = (haut, ton, T, bas = 0) => ({ forme: 'creneau', haut, bas, T, ton });
export const triangle = (haut, bas, T) => ({ forme: 'triangle', haut, bas, T });
export const sinus = (haut, bas, T) => ({ forme: 'sinus', haut, bas, T });
export const continu = (U, T = 0.002) => ({ forme: 'continu', haut: U, bas: U, T });
export const RETRO = creneau(E, 0.0005, 0.002), RETRO_FORT = creneau(E, 0.0015, 0.002);
export const ONDULE = sinus(10, 2, 0.002), SECTEUR = sinus(325, -325, 0.02);

// Valeur instantanée u(t)
export function u(s, t) {
  const x = ((t % s.T) + s.T) % s.T, moy = (s.haut + s.bas) / 2, amp = (s.haut - s.bas) / 2;
  if (s.forme === 'creneau') return x < s.ton ? s.haut : s.bas;
  if (s.forme === 'triangle') return x < s.T / 2 ? s.bas + (s.haut - s.bas) * x / (s.T / 2) : s.haut - (s.haut - s.bas) * (x - s.T / 2) / (s.T / 2);
  if (s.forme === 'sinus') return moy + amp * Math.sin(2 * Math.PI * x / s.T);
  return s.haut;
}
// Points du tracé de 0 à tmax : fronts exactement verticaux, segments droits exacts
export function trace(s, tmax) {
  if (s.forme === 'continu') return [[0, s.haut], [tmax, s.haut]];
  const p = [];
  if (s.forme === 'sinus') { const n = Math.ceil(48 * tmax / s.T); for (let i = 0; i <= n; i++) p.push([i * tmax / n, u(s, i * tmax / n)]); return p; }
  for (let k = 0; k * s.T < tmax - 1e-12; k++) {
    const t0 = k * s.T;
    if (s.forme === 'creneau') { if (k) p.push([t0, s.bas]); p.push([t0, s.haut], [t0 + s.ton, s.haut], [t0 + s.ton, s.bas], [t0 + s.T, s.bas]); }
    else p.push([t0, s.bas], [t0 + s.T / 2, s.haut], [t0 + s.T, s.bas]);
  }
  const i = p.findIndex(([t]) => t > tmax + 1e-12);
  if (i < 0) return p;
  const [ta, ua] = p[i - 1], [tb, ub] = p[i];
  return [...p.slice(0, i), [tmax, ua + (ub - ua) * (tmax - ta) / (tb - ta)]];
}
// Ce qu'affiche un multimètre TRMS : dc = valeur moyenne ; ac = valeur efficace de la seule composante alternative ; acdc = valeur efficace complète
export function mesures(s) {
  const { haut: h, bas: b } = s;
  let moy, car;
  if (s.forme === 'creneau') { const a = s.ton / s.T; moy = a * h + (1 - a) * b; car = a * h * h + (1 - a) * b * b; }
  else if (s.forme === 'triangle') { moy = (h + b) / 2; car = (h * h + h * b + b * b) / 3; }
  else if (s.forme === 'sinus') { moy = (h + b) / 2; car = moy * moy + ((h - b) / 2) ** 2 / 2; }
  else { moy = h; car = h * h; }
  return { dc: moy, ac: Math.sqrt(Math.max(0, car - moy * moy)), acdc: Math.sqrt(car), max: h, min: b, T: s.T, f: 1 / s.T };
}
export const puissance = (U, r = R) => U * U / r;                       // puissance reçue par la résistance sous la tension U (W)
export const pmoy = (s, r = R) => mesures(s).acdc ** 2 / r;
export const REGLAGES = { dc: 'la valeur moyenne', ac: 'la valeur efficace de la composante alternative seule', acdc: 'la valeur efficace' };
// Affichage de l'appareil : 3 chiffres significatifs, au plus 2 décimales
export const affiche = v => { const a = Math.abs(v); return nbf(v, a < 0.005 ? 0 : a < 9.995 ? 2 : a < 99.95 ? 1 : 0); };

const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export const DEMANDES = [
  { q: 'Une bande de LED est tamisée par un interrupteur électronique. On veut la valeur moyenne de la tension à ses bornes.', vrai: 'dc' },
  { q: 'Une résistance de dégivrage reçoit des créneaux de 0 à 24 V. On veut savoir quelle tension continue la chaufferait autant.', vrai: 'acdc' },
  { q: 'Un chargeur délivre une tension continue qui ondule un peu. On veut la valeur efficace de l’ondulation seule.', vrai: 'ac' },
  { q: 'Une tension varie entre 2 V et 10 V. On veut sa composante continue.', vrai: 'dc' },
  { q: 'Un tapis chauffant reçoit une tension en créneaux de 0 à 12 V. On veut calculer la puissance moyenne qu’il reçoit.', vrai: 'acdc' },
  { q: 'La tension d’un alternateur redressée varie entre 13 V et 15 V. On veut mesurer la composante alternative seule.', vrai: 'ac' },
];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'reglage') { const d = choisir(DEMANDES, r); return { genre, ...d }; }
  if (genre === 'frequence') {
    const base = choisir([0.0001, 0.0002, 0.0005, 0.001, 0.002], r), n = choisir([2, 4, 5], r), forme = choisir(['creneau', 'triangle', 'sinus'], r), T = base * n;
    const s = forme === 'creneau' ? creneau(10, T / 2, T, 0) : forme === 'triangle' ? triangle(10, 0, T) : sinus(10, -10, T);
    return { genre, base, cal: 5, n, s, vrai: 1 / T, unite: 'Hz' };
  }
  const cal = choisir([2, 5, 10], r), k = choisir([1, 2, 3], r), n = choisir([4, 5], r), m = choisir([1, 2, 3], r), base = choisir([0.0002, 0.0005, 0.001], r);
  const s = creneau(cal * k, m * base, n * base);
  return { genre: 'moyenne', base, cal, n, m, s, vrai: cal * k * m / n, unite: 'V' };
}
