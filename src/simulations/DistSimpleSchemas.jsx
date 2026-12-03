// Cartes « À retenir » et schéma neutre de la simulation 366 « Distiller : le principe de la distillation simple ».
import { K, svgStyle } from "./schemaOutils";
const VERT = '#0f766e', ORANGE = '#c2410c', BLEU = '#0369a1';
const COL_A = '#fb923c', COL_B = '#38bdf8';

const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const num = (x, y, n) => <g><circle cx={x} cy={y} r="9" fill={VERT}/><text x={x} y={y + 4.2} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{n}</text></g>;

// Montage simplifié, calé sur un viewBox de 300 de large (origine en haut à gauche).
function Montage({ dy = 0, chiffres = false }) {
  return (<g transform={`translate(0 ${dy})`}>
    <rect x="16" y="150" width="268" height="3" fill="#cbd5e1"/>
    <path d="M30 120 A32 32 0 0 0 94 120 Z" fill="#475569" stroke="#1e293b" strokeWidth="2"/>
    <path d="M56 40 V88 A26 26 0 1 0 68 88 V40" fill="#fde68a" fillOpacity="0.55" stroke="#334155" strokeWidth="2.5"/>
    <path d="M56 40 V28 H68 V40" fill="none" stroke="#334155" strokeWidth="2.5"/>
    <path d="M66 36 L112 58" stroke="#334155" strokeWidth="10" strokeLinecap="round"/><path d="M66 36 L112 58" stroke="#eef2f7" strokeWidth="6" strokeLinecap="round"/>
    <rect x="60" y="6" width="4" height="40" fill="#fff" stroke="#475569"/><circle cx="62" cy="44" r="3.6" fill="#dc2626"/>
    <g transform="translate(112 58) rotate(25)"><rect x="0" y="-9" width="118" height="18" rx="5" fill="#bae6fd" stroke="#334155" strokeWidth="2.2"/><rect x="-6" y="-3.5" width="130" height="7" rx="3.5" fill="#eef2f7" stroke="#334155" strokeWidth="1.5"/></g>
    <path d="M222 112 Q236 116 240 124" fill="none" stroke="#334155" strokeWidth="8" strokeLinecap="round"/><path d="M222 112 Q236 116 240 124" fill="none" stroke="#eef2f7" strokeWidth="4" strokeLinecap="round"/>
    <path d="M232 126 V138 L216 150 H264 L248 138 V126" fill="#e0f2fe" fillOpacity="0.7" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round"/>
    {chiffres && <g>{num(24, 100, 1)}{num(100, 128, 2)}{num(82, 22, 3)}{num(168, 92, 4)}{num(272, 146, 5)}</g>}
  </g>);
}
export function SvgMontageCarte() {
  const L = ['chauffe-ballon', 'ballon et pierre ponce', 'tête et thermomètre', 'réfrigérant : eau du bas vers le haut', 'récepteur ouvert sur l’air'];
  return cadre('Le montage de distillation simple : 1 chauffe-ballon ; 2 ballon contenant le mélange et une pierre ponce, rempli aux deux tiers au plus ; 3 tête de distillation avec le thermomètre au niveau de la sortie latérale ; 4 réfrigérant à eau, l’eau entre par le bas et sort par le haut ; 5 récepteur qui communique avec l’air.', 272,
    <g><Montage dy={14} chiffres/>
      {L.map((s, i) => <g key={s}>{num(24, 186 + i * 17, i + 1)}{t(40, 190.5 + i * 17, s, { a: 'start', size: 12 })}</g>)}</g>);
}
export function SvgPalierCarte() {
  return cadre('Une distillation d’un liquide qui contient un soluté non volatil : la température en tête reste constante, égale à la température d’ébullition du liquide, tant qu’il distille.', 214,
    <g>{t(150, 24, 'Liquide + soluté non volatil', { gras: true, size: 14 })}
      <line x1="44" y1="176" x2="280" y2="176" stroke={K.txt} strokeWidth="1.8"/><line x1="44" y1="40" x2="44" y2="176" stroke={K.txt} strokeWidth="1.8"/>
      {t(160, 196, 'part du liquide distillée', { size: 12 })}<text transform="translate(16 108) rotate(-90)" textAnchor="middle" fontSize="12" fill={K.txt}>T en tête</text>
      <line x1="44" y1="84" x2="272" y2="84" stroke={VERT} strokeWidth="5" strokeLinecap="round"/>
      <line x1="44" y1="84" x2="280" y2="84" stroke={ORANGE} strokeWidth="1.6" strokeDasharray="5 4"/>
      {t(160, 70, 'T = température d’ébullition du liquide', { size: 12.5, gras: true, fill: ORANGE })}
      {t(160, 128, 'le soluté reste dans le ballon', { size: 12.5 })}{t(160, 146, 'le distillat est le liquide pur', { size: 12.5 })}</g>);
}
export function SvgMelangeCarte() {
  return cadre('Un mélange de deux liquides miscibles : la température en tête augmente au cours de la distillation, et les premières gouttes sont plus riches en composé le plus volatil (température d’ébullition la plus basse).', 232,
    <g>{t(150, 24, 'Deux liquides miscibles', { gras: true, size: 14 })}
      <line x1="44" y1="176" x2="284" y2="176" stroke={K.txt} strokeWidth="1.8"/><line x1="44" y1="40" x2="44" y2="176" stroke={K.txt} strokeWidth="1.8"/>
      <line x1="44" y1="62" x2="284" y2="62" stroke={COL_B} strokeWidth="1.6" strokeDasharray="5 4"/>{t(272, 56, 'B pur', { a: 'end', size: 12, fill: BLEU, gras: true })}
      <line x1="44" y1="150" x2="284" y2="150" stroke={COL_A} strokeWidth="1.6" strokeDasharray="5 4"/>{t(272, 168, 'A pur', { a: 'end', size: 12, fill: ORANGE, gras: true })}
      <path d="M44 124 C110 118, 160 120, 190 100 S252 64, 270 62" fill="none" stroke={VERT} strokeWidth="5" strokeLinecap="round"/>
      {t(160, 196, 'part du mélange distillée', { size: 12 })}
      <rect x="54" y="206" width="14" height="12" fill={COL_A}/>{t(74, 216, 'A : bout le plus bas, passe en premier', { a: 'start', size: 12 })}</g>);
}
export function SvgEcartCarte() {
  const barre = (y, titre, a, c) => <g>{t(16, y, titre, { a: 'start', gras: true, size: 12.5 })}
    <rect x="16" y={y + 8} width="268" height="22" rx="6" fill={COL_B}/><rect x="16" y={y + 8} width={268 * a} height="22" rx="6" fill={COL_A}/>
    {t(16 + 268 * a / 2, y + 24, c, { size: 12, gras: true, fill: '#431407' })}</g>;
  return cadre('Plus l’écart entre les températures d’ébullition est grand, plus le distillat des premières gouttes est riche en composé le plus volatil. Avec un petit écart, la distillation simple sépare mal : on utilise une colonne (distillation fractionnée).', 222,
    <g>{t(150, 24, 'Premier distillat : composition', { gras: true, size: 14 })}
      {barre(54, 'Grand écart de températures', 0.88, 'presque que du A')}
      {barre(110, 'Petit écart de températures', 0.58, 'encore mélangé')}
      {t(150, 176, 'orange : composé le plus volatil (A)', { size: 11.5, fill: K.gris })}
      {t(150, 200, 'Petit écart : distillation fractionnée', { gras: true, size: 12.5, fill: VERT })}</g>);
}
// Schéma neutre des exercices : le montage, sans nom d'élément ni valeur.
export function DistSchema() {
  return cadre('Un montage de distillation simple : un ballon chauffé, une tête avec un thermomètre, un réfrigérant à eau et un récepteur.', 168,
    <g><Montage dy={2}/></g>);
}
