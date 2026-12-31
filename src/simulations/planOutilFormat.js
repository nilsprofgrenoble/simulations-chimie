// Couleurs et écriture des nombres de l'outil « Plan factoriel »
export const BLEU = '#1d4ed8', ORANGE = '#c2410c', ENCRE = '#0f172a', GRIS = '#64748b', TRAIT = '#cbd5e1';

export function fmt(v, d) {
  if (!Number.isFinite(v)) return '…';
  const n = d ?? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2);
  let s = v.toFixed(n);
  if (n > 0) s = s.replace(/\.?0+$/, '');
  return (s === '-0' ? '0' : s).replace('.', ',').replace('-', '−');
}
export const signe = v => (v > 0 ? '+' : '') + fmt(v);
