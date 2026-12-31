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
export const signe = v => (v > 0 ? '+' : '') + fmt(v);
