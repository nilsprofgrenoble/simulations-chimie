// Couleurs et écriture des nombres de l'outil « Plan factoriel »
export const BLEU = '#1d4ed8', ORANGE = '#c2410c', ENCRE = '#0f172a', GRIS = '#64748b', TRAIT = '#cbd5e1';

// Quatre chiffres significatifs au moins : une densité (1,012) ou une absorbance (0,0035) ne doivent pas être écrasées
export function fmt(v, d) {
  if (!Number.isFinite(v)) return '…';
  if (Math.abs(v) < 1e-10) return '0';
  const n = d ?? Math.max(0, Math.min(10, 3 - Math.floor(Math.log10(Math.abs(v)))));
  let s = v.toFixed(n);
  if (s.includes('.')) s = s.replace(/\.?0+$/, '');
  return (s === '-0' ? '0' : s).replace('.', ',').replace('-', '−');
}
export const signe = v => (v > 0 && fmt(v) !== '0' ? '+' : '') + fmt(v);
export const court = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
// graduations « rondes »
export function graduations(min, max, n = 4) {
  const e = (max - min) || Math.abs(max) || 1, brut = e / n, p = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 2.5, 5, 10].map(m => m * p).find(v => v >= brut) || 10 * p;
  const L = [];
  for (let v = Math.ceil(min / pas) * pas; v <= max + pas * 1e-6; v += pas) L.push(Math.abs(v) < pas * 1e-6 ? 0 : v);
  return L;
}
// échelle de couleur d'une réponse, de la plus faible (0, clair) à la plus forte (1, foncé) ; distincte du bleu/orange des niveaux
const PALIERS = [[240, 249, 232], [168, 221, 181], [78, 179, 211], [34, 110, 172]];
export function teinte(t) {
  const p = Math.max(0, Math.min(1, t)) * (PALIERS.length - 1), n = Math.min(PALIERS.length - 2, Math.floor(p)), r = p - n;
  return `rgb(${PALIERS[n].map((c, i) => Math.round(c + (PALIERS[n + 1][i] - c) * r)).join(',')})`;
}
