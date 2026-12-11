// Modèle de la simulation 410 « Amplifier avec un ALI : rapport d'amplification et saturation » (première STL, SPCL, Instrumentation : chaîne de mesure).
// Montage amplificateur non inverseur : A = Vs/Ve = 1 + R2/R1 (ALI idéal, régime linéaire) ; ALI alimenté en ± 12 V, saturation à ± 11 V (VSAT).
// Conditionneur pour un CAN de pleine échelle 5 V (0 à 5 V), 10 bits, quantum q = 5/(2¹⁰ − 1) (convention de la 1STL du site).
// Unités : volts, kilo-ohms. Testé par aliModele.test.mjs.

export const NB = ' ';
export const VALIM = 12, VSAT = 11, CAN_MAX = 5, NBITS = 10;
export const QUANTUM = CAN_MAX / (2 ** NBITS - 1);
export const nbf = (x, d = 2) => (Number.isFinite(x) ? (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const kohm = r => `${nbf(r, r < 10 ? 1 : 0)}${NB}kΩ`;
// série E12 de résistances (kΩ), de 1 à 100 kΩ
export const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2, 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, 100];
export const R1_LISTE = [1, 2.2, 4.7, 10];
export const CALIBRES = [0.05, 0.1, 0.2, 0.5, 1, 2, 5];        // V/div de l'oscilloscope

export const gain = (R1, R2) => (R1 > 0 && R2 >= 0 ? 1 + R2 / R1 : NaN);
export const vs = (ve, A) => Math.max(-VSAT, Math.min(VSAT, A * ve));
export const sature = (ve, A) => Math.abs(A * ve) > VSAT + 1e-9;
export const veMaxSansSat = A => VSAT / A;
// conditionneur : tension maximale du capteur umax → facteur d'amplification maximal pour rester dans le CAN
export const aMaxCan = umax => CAN_MAX / umax;
export function meilleurR2(umax, R1 = 1) {
  let best = null;
  for (const r of E12) if (gain(R1, r) * umax <= CAN_MAX + 1e-9) best = r;
  return best;
}
export const occupation = (umax, A) => (A * umax) / CAN_MAX;                   // fraction de la plage du CAN utilisée
export const nQuanta = u => Math.round(u / QUANTUM);                         // nombre de pas du CAN couverts par une tension
// calibre le plus sensible qui garde le signal (amplitude x) dans 4 divisions
export const calibreAuto = x => CALIBRES.find(c => x / c <= 4 + 1e-9) || CALIBRES[CALIBRES.length - 1];

export function lireNombre(s) {
  if (s === null || s === undefined) return NaN;
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-').replace(/×10\^?/, 'e');
  if (t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}

// ---------- défis ----------
const CAS_MESURE = [[1, 2.2], [1, 4.7], [1, 10], [2.2, 10], [1, 22], [4.7, 47], [10, 39]];
export const VE_LISTE = [0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.8, 1];
export const TOL_MESURE = 0.15;   // lecture à l'oscilloscope : une graduation (0,2 div) d'écart sur 2 divisions = 10 %, plus l'autre voie
export function tirageDefiMesure(rnd = Math.random) {
  for (;;) {
    const [R1, R2] = CAS_MESURE[Math.floor(rnd() * CAS_MESURE.length)], A = gain(R1, R2);
    const ve = VE_LISTE[Math.floor(rnd() * VE_LISTE.length)];
    if (sature(ve, A) || A * ve > 0.9 * VSAT) continue;
    return { R1, R2, A, ve, c1: calibreAuto(ve), c2: calibreAuto(A * ve), txt: '' };
  }
}
export function diagDefiMesure(d) {
  const x = lireNombre(d.txt);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez un nombre positif (le rapport d’amplification n’a pas d’unité).' };
  if (Math.abs(x - d.A) <= TOL_MESURE * d.A) return { ok: true, msg: `✓ A = frac(Vs|Ve) ≈ ${nbf(d.A, 1)} : les résistances donnent 1 + frac(${nbf(d.R2, 1)}|${nbf(d.R1, 1)}) = ${nbf(d.A, 1)}.` };
  if (Math.abs(x - 1 / d.A) <= TOL_MESURE / d.A) return { ok: false, msg: 'Rapport inversé : A = Vs divisé par Ve, plus grand que 1 pour un amplificateur.' };
  const rDiv = (d.A * d.c1) / d.c2;
  if (Math.abs(x - rDiv) <= TOL_MESURE * rDiv && Math.abs(rDiv - d.A) > TOL_MESURE * d.A) return { ok: false, msg: 'Vous avez comparé des nombres de divisions : multipliez chaque nombre de divisions par le calibre de sa voie (V/div).' };
  const cal = c => `${nbf(c, c < 1 ? (c < 0.1 ? 2 : 1) : 0)}${NB}V/div`;
  return { ok: false, msg: `Valeur trop ${x > d.A ? 'grande' : 'petite'}. Lisez l’amplitude de chaque voie : divisions × calibre (voie 1 : ${cal(d.c1)} ; voie 2 : ${cal(d.c2)}), puis A = frac(Vs|Ve).` };
}
export const UMAX_LISTE = [0.17, 0.24, 0.3, 0.36, 0.45, 0.52, 0.62, 0.75, 0.42, 0.28];
export function tirageDefiChoix(rnd = Math.random) {
  const umax = UMAX_LISTE[Math.floor(rnd() * UMAX_LISTE.length)];
  return { umax, R2: 1 };
}
export function diagDefiChoix(d) {
  const best = meilleurR2(d.umax), A = gain(1, d.R2), v = A * d.umax;
  if (d.R2 === best) return { ok: true, msg: `✓ R2 = ${kohm(d.R2)} : A = ${nbf(A, 1)}, Vs max = ${nbf(v, 2)}${NB}V, soit ${nbf(100 * v / CAN_MAX, 0)}${NB}% de la plage du CAN.` };
  if (v > CAN_MAX) return { ok: false, msg: `Vs max = ${nbf(v, 2)}${NB}V dépasse la pleine échelle du CAN (5 V) : les grandes valeurs seraient écrêtées. Choisissez R2 plus petit.` };
  return { ok: false, msg: `Vs max = ${nbf(v, 2)}${NB}V : seulement ${nbf(100 * v / CAN_MAX, 0)}${NB}% de la plage du CAN est utilisée. Une valeur de R2 plus grande reste possible.` };
}
