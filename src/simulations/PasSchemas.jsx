// Cartes « À retenir » de la simulation 348 (formule du réseau, géométrie, mesure du pas) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const VERT = '#15803d', ROUGE = '#be123c', MARINE = '#0f766e', OR = '#d97706';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const faisceaux = (x0, x1, cy, dy, col = OR) => [-1, 0, 1].map(m => <g key={m}><line x1={x0} y1={cy} x2={x1} y2={cy + m * dy} stroke={col} strokeWidth="2"/><circle cx={x1} cy={cy + m * dy} r="4.5" fill={col}/></g>);

export function SvgReseauCarte() {
  return cadre('Les pistes d’un disque forment un réseau de pas p. Un laser de longueur d’onde λ donne des taches sur un écran, dans les directions θm telles que sinus de θm égale m fois λ divisé par p. Plus le pas est petit, plus les taches sont écartées.', 236,
    <g>{t(150, 22, 'le disque est un réseau', { gras: true, size: 12.5 })}
      <rect x="40" y="52" width="8" height="60" rx="3" fill="#94a3b8"/>{faisceaux(48, 250, 82, 26)}{t(44, 130, 'disque', { size: 10.5, fill: K.gris })}{t(250, 124, 'écran', { size: 10.5, fill: K.gris })}
      {t(150, 160, 'sin θm = m λ / p', { gras: true, size: 15 })}{t(150, 184, 'm = 0, ±1, ±2… : ordre de la tache', { size: 11, fill: K.gris })}{t(150, 210, 'pas p plus petit : taches plus écartées', { size: 11, fill: ROUGE, gras: true })}</g>);
}
export function SvgGeometrieCarte() {
  return cadre('Sur l’écran placé à la distance D, les deux taches d’ordre plus et moins un sont séparées de d. L’angle θ vérifie tangente de θ égale d divisé par 2 D. On en déduit le pas p égal à λ divisé par sinus de θ.', 236,
    <g>{t(150, 22, 'de l’écran au pas', { gras: true, size: 12.5 })}
      <rect x="30" y="50" width="8" height="64" rx="3" fill="#94a3b8"/>{faisceaux(38, 230, 82, 28)}
      <line x1="248" x2="248" y1="54" y2="110" stroke={ROUGE} strokeWidth="2"/>{t(262, 86, 'd', { size: 12, fill: ROUGE, gras: true })}
      <line x1="38" x2="230" y1="128" y2="128" stroke={VERT} strokeWidth="2"/>{t(134, 144, 'D', { size: 12, fill: VERT, gras: true })}
      {t(150, 176, 'tan θ = (d / 2) / D', { gras: true, size: 13.5 })}{t(150, 200, 'p = λ / sin θ', { gras: true, size: 15, fill: MARINE })}{t(150, 222, 'D et d dans la même unité', { size: 11, fill: K.gris })}</g>);
}
export function SvgMesureCarte() {
  return cadre('Mesurer le pas d’un disque : on éclaire le disque par un laser de longueur d’onde connue, on mesure la distance D et l’écart d entre les deux taches d’ordre plus et moins un, puis on calcule p.', 236,
    <g>{t(150, 22, 'mesurer le pas', { gras: true, size: 12.5 })}
      {[['1', 'mesurer D et d'], ['2', 'tan θ = d / 2D, puis θ'], ['3', 'p = λ / sin θ']].map(([n, s], k) => <g key={n}><circle cx="40" cy={60 + k * 46} r="14" fill="#ccfbf1" stroke={MARINE}/>{t(40, 65 + k * 46, n, { gras: true, size: 13, fill: MARINE })}{t(66, 65 + k * 46, s, { a: 'start', size: 13, gras: true })}</g>)}
      {t(150, 206, 'taches plus écartées : pas plus petit', { size: 11.5, fill: ROUGE, gras: true })}</g>);
}
export function PasSchema() {
  return cadre('Un laser éclaire un disque ; sur un écran placé à la distance D, on observe une tache centrale et deux taches latérales séparées de d.', 150,
    <g><rect x="30" y="40" width="7" height="60" rx="3" fill="#94a3b8"/>{faisceaux(37, 250, 70, 24)}
      <line x1="266" x2="266" y1="46" y2="94" stroke={ROUGE} strokeWidth="2"/>{t(278, 74, 'd', { size: 11, fill: ROUGE, gras: true })}
      <line x1="37" x2="250" y1="116" y2="116" stroke={VERT} strokeWidth="2"/>{t(143, 132, 'D', { size: 11, fill: VERT, gras: true })}</g>);
}
