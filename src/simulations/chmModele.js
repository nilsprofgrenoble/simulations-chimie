// Modèle pur de la simulation 374 « La chaîne de mesure : conditionner et numériser » (première STL, SPCL, Instrumentation).
//  Situation propre au site : jauge de niveau à flotteur d'un réservoir de carburant de laboratoire (valeurs fictives).
//  Capteur résistif : R = RMIN + (RMAX − RMIN) × h / HMAX (RMIN = 10 Ω réservoir vide, RMAX = 180 Ω à 40 cm).
//  Conditionneur : pont diviseur (capteur en bas, résistance fixe Rf en haut, alimenté sous E = 1,00 V : faible tension, sécurité en atmosphère explosive),
//  puis amplificateur de rapport A (sortie limitée à 0 – 5 V : la tension de sortie sature au-delà).
//  CAN à n bits, de pleine échelle PE : q = PE / (2ⁿ − 1) (convention du site) ; N = entier le plus proche de U / q.
//  Hypothèse : la sensibilité de l'ensemble est prise égale à sa pente moyenne sur toute l'étendue (la caractéristique d'un pont diviseur n'est pas une droite).
export const NB = ' ', nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
export const lireNb = s => { const t = String(s ?? '').trim().replace(/\s/g, '').replace(' ', '').replace(',', '.').replace('−', '-'); return t === '' ? NaN : Number(t); };

export const RMIN = 10, RMAX = 180, HMAX = 40, E = 1.0, VSAT = 5.0;
export const RF_LISTE = [22, 33, 47, 68, 100, 150, 220, 330];
export const BITS = [8, 10, 12, 16], PES = [2.5, 3.3, 5, 10];
export const rDeH = (h, rmin = RMIN, rmax = RMAX, hmax = HMAX) => rmin + (rmax - rmin) * h / hmax;
export const uPont = (R, Rf, e = E) => e * R / (R + Rf);                  // tension aux bornes du capteur (V)
export const uAmpli = (u, A, vsat = VSAT) => Math.max(0, Math.min(vsat, A * u));   // sortie de l'amplificateur, saturée
export const uDeH = (h, Rf, A = 1) => uAmpli(uPont(rDeH(h), Rf), A);
export const umin = Rf => uPont(RMIN, Rf), umax = Rf => uPont(RMAX, Rf);
export const dU = Rf => umax(Rf) - umin(Rf);                               // étendue de la tension avant amplification (V)
export const Amax = Rf => VSAT / umax(Rf);                                 // plus grand A sans saturer au niveau maximal
export const quantum = (pe, n) => pe / (2 ** n - 1);
export const nEtats = n => 2 ** n;
export const nDeU = (u, pe, n) => Math.max(0, Math.min(2 ** n - 1, Math.round(u / quantum(pe, n))));
export const uDeN = (N, pe, n) => N * quantum(pe, n);
// hauteur déduite de N : inversion numérique de la caractéristique (le programme du calculateur utilise l'étalonnage de l'ensemble)
export function hDeN(N, pe, n, Rf, A) {
  let a = 0, b = HMAX;
  const f = h => nDeU(uDeH(h, Rf, A), pe, n);
  if (N <= f(0)) return 0;
  if (N >= f(HMAX)) return HMAX;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) < N) a = m; else b = m; }
  return (a + b) / 2;
}
export const sensMoy = (Rf, A) => A * dU(Rf) / HMAX;                       // pente moyenne de l'ensemble (V/cm)
export const resolution = (Rf, A, pe, n) => quantum(pe, n) / sensMoy(Rf, A);   // cm
export const saturePourH = (Rf, A) => { if (A * umax(Rf) <= VSAT) return null; for (let h = 0; h <= HMAX; h += 0.05) if (A * uPont(rDeH(h), Rf) >= VSAT) return h; return HMAX; };
export const fraction = (Rf, A, pe) => Math.min(1, A * dU(Rf) / pe);       // part de la pleine échelle du CAN utilisée par la variation de tension
export const bitsMini = (s, delta, pe) => Math.ceil(Math.log2(1 + pe / (s * delta)) - 1e-12);   // s en V/cm, delta en cm
// ---------- temps de réponse (premier ordre) ----------
export const TAUS = [0.8, 1.5, 3];                                         // s
export const reponse = (t, v0, v1, tau) => v1 + (v0 - v1) * Math.exp(-t / tau);
export const tR = (tau, p = 0.9) => -tau * Math.log(1 - p);                // temps de réponse à p
// ---------- Défi 1 : amplification maximale ----------
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
export const TOL_A = 0.03;
export function tirageDefiA(rnd = Math.random) {
  const rmax = tire([120, 150, 220, 270], rnd), Rf = tire([33, 47, 68, 100, 150], rnd);
  const um = uPont(rmax, Rf), rep = VSAT / um;
  return { rmax, Rf, um, rep, txt: '' };
}
export function diagDefiA(d) {
  const x = lireNb(d.txt);
  if (!isFinite(x) || x <= 0) return { ok: false, msg: 'Entrez le facteur d’amplification maximal (nombre sans unité).' };
  if (Math.abs(x - d.rep) / d.rep <= TOL_A) return { ok: true, msg: `✓ Correct : au niveau maximal la tension vaut ${nbf(d.um, 3)}${NB}V, donc A ≤ ${nbf(VSAT, 1)}/${nbf(d.um, 3)} ≈ ${nbf(d.rep, 1)}.` };
  if (Math.abs(x - 1) < 0.03 || Math.abs(x - VSAT) < 0.03) return { ok: false, msg: 'Le pont ne délivre pas toute la tension E : calculez d’abord la tension maximale Ve du pont, puis A = Vs / Ve avec Vs = 5 V (limite de sortie).' };
  if (Math.abs(x - d.um / VSAT) / (d.um / VSAT) < 0.04) return { ok: false, msg: 'Rapport inversé : A = Vs / Ve avec Vs = 5 V (limite) et Ve la tension maximale du pont.' };
  if (x > d.rep) return { ok: false, msg: `Avec A = ${nbf(x, 1)}, la sortie atteindrait ${nbf(x * d.um, 2)}${NB}V au niveau maximal : elle saturerait à 5${NB}V. Le facteur maximal est plus petit.` };
  return { ok: false, msg: `Avec A = ${nbf(x, 1)}, la sortie n’atteindrait que ${nbf(x * d.um, 2)}${NB}V : on peut amplifier davantage. Calculez A = 5 / (tension maximale du pont).` };
}
// ---------- Défi 2 : nombre de bits minimal ----------
export function tirageDefiBits(rnd = Math.random) {
  for (let i = 0; i < 300; i++) {
    const s = tire([40, 60, 80, 100, 120, 150], rnd), delta = tire([0.5, 1, 2, 5], rnd), pe = tire([2.5, 5, 5, 10], rnd);   // s en mV/cm, delta en mm
    const brut = Math.log2(1 + pe / (s / 1000 * delta / 10));
    if (Math.abs(brut - Math.round(brut)) < 0.06 || brut < 7.5 || brut > 14.5) continue;
    return { s, delta, pe, n: Math.ceil(brut), brut, txt: '' };
  }
  return { s: 80, delta: 1, pe: 5, n: 12, brut: Math.log2(1 + 5 / (0.08 * 0.1)), txt: '' };
}
export function diagDefiBits(d) {
  const x = lireNb(d.txt);
  if (!isFinite(x) || x !== Math.round(x) || x < 1) return { ok: false, msg: 'Entrez un nombre entier de bits.' };
  const qmax = d.s / 1000 * d.delta / 10, qx = quantum(d.pe, x);
  const resx = qx / (d.s / 1000) * 10;
  if (x === d.n) return { ok: true, msg: `✓ Correct : avec ${d.n} bits, q = ${nbf(quantum(d.pe, d.n) * 1000, 2)}${NB}mV, soit une résolution de ${nbf(quantum(d.pe, d.n) / (d.s / 1000) * 10, 2)}${NB}mm.` };
  if (x > d.n) return { ok: false, msg: `${x} bits conviennent, mais ce n’est pas le minimum : avec ${d.n} bits la résolution est déjà de ${nbf(quantum(d.pe, d.n) / (d.s / 1000) * 10, 2)}${NB}mm.` };
  if (qx > qmax) return { ok: false, msg: `Avec ${x} bits, q = ${nbf(qx * 1000, 2)}${NB}mV : la résolution est de ${nbf(resx, 2)}${NB}mm, supérieure à ${nbf(d.delta, 1)}${NB}mm demandés. Il faut plus de bits.` };
  return { ok: false, msg: 'Revoyez le calcul : il faut q ≤ s × δ, avec δ en cm, puis chercher le plus petit n tel que 2ⁿ − 1 soit au moins égal à PE / q.' };
}
