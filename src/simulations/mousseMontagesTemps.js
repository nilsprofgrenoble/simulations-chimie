// Temps des montages animés de la simulation 226 : durées de l'animation (secondes réelles) et correspondance avec le temps de l'expérience (minutes).
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const fr = (v, d = 1) => v.toFixed(d).replace('.', ',').replace('-', '−');
export const RM = { verse: 3, vieillit: 9, minutes: 30 };      // 3 s pour verser, puis 9 s pour 30 min de vieillissement
export const RM_TOTAL = RM.verse + RM.vieillit;
export const BK = { total: 12, minutes: 15, stop: 10 };        // 12 s pour 15 min ; le gaz est coupé à 10 min
export const minRM = tau => clamp((tau - RM.verse) / RM.vieillit) * RM.minutes;
export const minBK = tau => clamp(tau / BK.total) * BK.minutes;
