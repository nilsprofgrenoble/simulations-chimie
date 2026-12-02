// Cartes « À retenir » de la simulation 347 (tache d’Airy, pas et capacité, leviers) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";
import * as M from "./capModele";

const BLEU = '#2563eb', VERT = '#15803d', ROUGE = '#be123c', MARINE = '#0369a1', OR = '#d97706';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const courbe = (x0, yb, w, hh, lam, ON, X = 2.4) => { const pts = []; for (let x = -X; x <= X + 1e-9; x += 0.06) pts.push(`${(x0 + w / 2 + x / X * w / 2).toFixed(1)},${(yb - M.profil(x, lam, ON) * hh).toFixed(1)}`); return pts.join(' '); };

export function SvgTacheCarte() {
  const d = M.diametre(600, 0.5), X = v => 190 + v / 2.4 * 80;
  return cadre('Un objectif d’ouverture numérique ON focalise le laser de longueur d’onde λ : la tache centrale a pour diamètre d égal à 1,22 λ divisé par ON. Plus ON est grande ou plus λ est petite, plus la tache est petite.', 236,
    <g>{t(150, 22, 'la tache de diffraction', { gras: true, size: 12.5 })}
      <polygon points="40,70 90,100 40,130" fill="#f59e0b" opacity="0.28"/><line x1="40" y1="70" x2="90" y2="100" stroke="#f59e0b" strokeWidth="2"/><line x1="40" y1="130" x2="90" y2="100" stroke="#f59e0b" strokeWidth="2"/>
      <ellipse cx="40" cy="100" rx="6" ry="34" fill="rgba(186,230,253,0.6)" stroke={MARINE} strokeWidth="2"/>{t(40, 60, 'objectif', { size: 10.5, fill: MARINE, gras: true })}{t(40, 148, 'ON', { size: 11, fill: VERT, gras: true })}
      <line x1="110" x2="270" y1="130" y2="130" stroke="#94a3b8"/><polyline points={courbe(110, 130, 160, 60, 600, 0.5)} fill="none" stroke="#f59e0b" strokeWidth="2.6"/>
      <line x1={X(-d / 2)} x2={X(d / 2)} y1="146" y2="146" stroke={ROUGE} strokeWidth="2.6"/>{t(190, 162, 'd', { size: 12, fill: ROUGE, gras: true })}
      {t(150, 190, 'd = 1,22 λ / ON', { gras: true, size: 15 })}{t(150, 214, 'ON plus grande ou λ plus petite : tache plus petite', { size: 11, fill: K.gris })}</g>);
}
export function SvgCapaciteCarte() {
  return cadre('Les pistes voisines sont séparées par le pas, qui doit être au moins égal au diamètre d de la tache. La longueur d’un bit est du même ordre. La capacité varie comme 1 divisé par d au carré : si d est divisé par 2, la capacité est multipliée par 4.', 236,
    <g>{t(150, 22, 'pas, tache et capacité', { gras: true, size: 12.5 })}
      {[0, 1, 2].map(j => <rect key={j} x="24" y={44 + j * 36} width="130" height="10" rx="5" fill="#94a3b8"/>)}<circle cx="89" cy="80" r="17" fill="#f59e0b" opacity="0.35" stroke="#f59e0b" strokeWidth="2"/>
      <line x1="170" x2="170" y1="49" y2="85" stroke={VERT} strokeWidth="2"/>{t(188, 70, 'pas', { size: 11, fill: VERT, gras: true, a: 'start' })}{t(89, 142, 'pas ≥ d', { size: 12, gras: true, fill: VERT })}
      {t(150, 172, 'capacité ∝ 1 / d²', { gras: true, size: 14 })}{t(150, 196, 'd divisé par 2 : capacité × 4', { size: 12, fill: ROUGE, gras: true })}{t(150, 218, 'plus la tache est petite, plus on stocke', { size: 11, fill: K.gris })}</g>);
}
export function SvgLeviersCarte() {
  return cadre('Pour augmenter la capacité d’un disque optique, il faut réduire la taille de la tache : on diminue la longueur d’onde du laser ou on augmente l’ouverture numérique de l’objectif.', 236,
    <g>{t(150, 22, 'augmenter la capacité', { gras: true, size: 12.5 })}
      {[['λ diminue', 'd diminue'], ['ON augmente', 'd diminue']].map(([a, b], k) => <g key={a}><rect x="24" y={44 + k * 52} width="112" height="38" rx="8" fill="#e0f2fe" stroke={MARINE}/><rect x="170" y={44 + k * 52} width="106" height="38" rx="8" fill="#dcfce7" stroke={VERT}/>
        {t(80, 68 + k * 52, a, { gras: true, size: 12.5, fill: MARINE })}{t(223, 68 + k * 52, b, { gras: true, size: 12.5, fill: VERT })}<line x1="140" x2="166" y1={63 + k * 52} y2={63 + k * 52} stroke="#64748b" strokeWidth="2"/><polygon points={`166,${63 + k * 52} 158,${58 + k * 52} 158,${68 + k * 52}`} fill="#64748b"/></g>)}
      {t(150, 170, 'd plus petit', { gras: true, size: 13 })}<line x1="150" x2="150" y1="176" y2="188" stroke="#64748b" strokeWidth="2"/><polygon points="150,194 145,184 155,184" fill="#64748b"/>
      {t(150, 212, 'capacité plus grande', { gras: true, size: 13, fill: ROUGE })}</g>);
}
export function CapSchema({ type2: type = 'objectif' }) {
  if (type === 'pistes') return cadre('Trois pistes voisines séparées par le pas ; le spot laser de diamètre d est centré sur celle du milieu.', 150,
    <g>{[0, 1, 2].map(j => <rect key={j} x="30" y={34 + j * 30} width="240" height="9" rx="4.5" fill="#94a3b8"/>)}<circle cx="150" cy="68" r="15" fill="#f59e0b" opacity="0.35" stroke="#f59e0b" strokeWidth="2"/>
      <line x1="200" x2="200" y1="38" y2="68" stroke={VERT} strokeWidth="2"/>{t(210, 58, 'pas', { size: 11, fill: VERT, gras: true, a: 'start' })}{t(150, 24, 'd', { size: 11, gras: true, fill: '#b45309' })}</g>);
  return cadre('Un objectif d’ouverture numérique ON focalise le faisceau d’un laser de longueur d’onde λ sur la piste ; la tache centrale a un diamètre d.', 150,
    <g><polygon points="30,50 100,75 30,100" fill="#f59e0b" opacity="0.28"/><line x1="30" y1="50" x2="100" y2="75" stroke="#f59e0b" strokeWidth="2"/><line x1="30" y1="100" x2="100" y2="75" stroke="#f59e0b" strokeWidth="2"/>
      <ellipse cx="30" cy="75" rx="6" ry="30" fill="rgba(186,230,253,0.6)" stroke={MARINE} strokeWidth="2"/>{t(30, 38, 'objectif', { size: 10.5, fill: MARINE, gras: true })}
      <line x1="130" x2="280" y1="105" y2="105" stroke="#94a3b8"/><polyline points={courbe(130, 105, 150, 56, 600, 0.5)} fill="none" stroke="#f59e0b" strokeWidth="2.4"/>{t(205, 128, 'tache centrale : diamètre d', { size: 10.5, fill: K.gris })}</g>);
}
