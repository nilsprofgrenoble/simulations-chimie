// Cartes « À retenir » et schéma neutre de la simulation 367 « Recristalliser un solide ».
import { K, svgStyle } from "./schemaOutils";
const VERT = '#0f766e', ORANGE = '#ea580c', VIOLET = '#7e22ce';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
// Petit erlenmeyer : (cx, haut) ; contenu = liquide plein, points dissous, cristaux
function Erlen({ cx, y, dissous = 0, cristaux = 0, imp = 0, glace = false, chaud = false }) {
  const d = (n, col, k) => Array.from({ length: n }, (_, i) => { const a = Math.sin((i + k) * 12.9898) * 43758.5453, b = Math.sin((i + k) * 78.233) * 43758.5453; const fa = a - Math.floor(a), fb = b - Math.floor(b); return <circle key={`${col}${i}`} cx={cx + (fa - 0.5) * 34} cy={y + 40 + fb * 22} r="2.4" fill={col}/>; });
  const c = (n, col, k) => Array.from({ length: n }, (_, i) => { const a = Math.sin((i + k) * 91.7) * 43758.5453, fa = a - Math.floor(a); return <rect key={`${col}c${i}`} x={cx - 21 + fa * 38} y={y + 64 - (i % 3) * 4} width="5.4" height="5.4" fill={col} transform={`rotate(${i * 20} ${cx - 18 + fa * 38} ${y + 66})`}/>; });
  return (<g>
    {glace && <rect x={cx - 38} y={y + 40} width="76" height="34" rx="5" fill="#e0f2fe" stroke="#7dd3fc"/>}
    <path d={`M${cx - 7} ${y} V${y + 22} L${cx - 28} ${y + 70} H${cx + 28} L${cx + 7} ${y + 22} V${y}`} fill="#e8f1f9" stroke="#334155" strokeWidth="2.4" strokeLinejoin="round"/>
    {d(dissous, VERT, 1)}{d(imp, ORANGE, 40)}{c(cristaux, VERT, 7)}
    {chaud && <path d={`M${cx - 20} ${y + 82} q5 -6 10 0 t10 0 t10 0`} fill="none" stroke="#ea580c" strokeWidth="2.2"/>}
  </g>);
}
export function SvgPrincipeCarte() {
  return cadre('Principe d’une recristallisation : à chaud, le produit et l’impureté sont dissous ; en refroidissant, le produit cristallise et l’impureté reste dissoute dans le solvant.', 188,
    <g>{t(150, 22, 'Recristalliser', { gras: true, size: 14 })}
      <Erlen cx={72} y={42} dissous={12} imp={4} chaud/>
      <path d="M118 84 H186" stroke={K.txt} strokeWidth="2.2"/><path d="M186 84 l-9 -6 v12 z" fill={K.txt}/>
      <Erlen cx={232} y={42} dissous={0} cristaux={10} imp={4} glace/>
      {t(72, 142, 'à chaud', { gras: true })}{t(72, 158, 'tout est dissous', { size: 12 })}
      {t(232, 142, 'à froid', { gras: true })}{t(232, 158, 'P cristallise', { size: 12 })}{t(232, 174, 'I reste dissoute', { size: 12, fill: ORANGE })}</g>);
}
export function SvgSolvantCarte() {
  return cadre('Un bon solvant de recristallisation dissout beaucoup le produit à chaud et peu à froid, et l’impureté reste dissoute à froid.', 232,
    <g>{t(150, 22, 'Le bon solvant', { gras: true, size: 14 })}
      <line x1="44" y1="168" x2="280" y2="168" stroke={K.txt} strokeWidth="1.8"/><line x1="44" y1="38" x2="44" y2="168" stroke={K.txt} strokeWidth="1.8"/>
      <path d="M44 160 C120 156, 200 110, 270 50" fill="none" stroke={VERT} strokeWidth="5" strokeLinecap="round"/>
      <path d="M44 120 C120 110, 200 96, 270 86" fill="none" stroke={ORANGE} strokeWidth="3.4" strokeLinecap="round" strokeDasharray="1 0"/>
      {t(268, 42, 'P', { gras: true, fill: VERT, size: 13 })}{t(268, 82, 'I', { gras: true, fill: ORANGE, size: 13 })}
      {t(160, 190, 'température', { size: 12 })}<text transform="translate(16 104) rotate(-90)" textAnchor="middle" fontSize="12" fill={K.txt}>solubilité</text>
      {t(150, 212, 'P : peu soluble à froid, très soluble à chaud', { size: 11.5 })}{t(150, 226, 'I : reste dissoute à froid', { size: 11.5, fill: ORANGE })}</g>);
}
export function SvgEtapesCarte() {
  const E = ['dissoudre dans le minimum de solvant bouillant', 'filtrer à chaud si un solide ne se dissout pas', 'refroidir lentement, puis bain de glace', 'filtrer sous vide (Büchner)', 'laver avec très peu de solvant froid, sécher'];
  return cadre('Les étapes d’une recristallisation : dissoudre à chaud avec le minimum de solvant, filtrer à chaud si besoin, refroidir lentement puis dans la glace, filtrer sous vide, laver avec un peu de solvant froid et sécher.', 214,
    <g>{t(150, 22, 'Les étapes', { gras: true, size: 14 })}
      {E.map((s, i) => <g key={s}><circle cx="24" cy={50 + i * 31} r="10" fill={VERT}/><text x="24" y={54.4 + i * 31} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{i + 1}</text>{t(42, 54.5 + i * 31, s, { a: 'start', size: 11.5 })}</g>)}</g>);
}
export function SvgPertesCarte() {
  return cadre('Trop de solvant, un refroidissement incomplet ou un lavage avec du solvant chaud laissent du produit dissous : le rendement de la recristallisation est toujours inférieur à 100 %.', 206,
    <g>{t(150, 22, 'Le produit perdu', { gras: true, size: 14 })}
      <Erlen cx={76} y={36} cristaux={11} dissous={2} glace/>{t(76, 134, 'minimum de solvant', { size: 11.5 })}{t(76, 149, 'beaucoup de cristaux', { size: 11.5, fill: VERT, gras: true })}
      <Erlen cx={224} y={36} cristaux={3} dissous={10} glace/>{t(224, 134, 'trop de solvant', { size: 11.5 })}{t(224, 149, 'peu de cristaux', { size: 11.5, fill: VIOLET, gras: true })}
      {t(150, 182, 'une partie du produit reste toujours dissoute', { size: 11.5 })}{t(150, 197, 'rendement < 100 %', { size: 12, gras: true, fill: VERT })}</g>);
}
// Schéma neutre des exercices
export function RecristSchema() {
  return cadre('Une recristallisation : un erlenmeyer chauffé où le solide est dissous, puis refroidi dans de la glace où des cristaux apparaissent.', 134,
    <g><Erlen cx={80} y={14} dissous={10} imp={3} chaud/><path d="M126 56 H174" stroke={K.txt} strokeWidth="2.2"/><path d="M174 56 l-9 -6 v12 z" fill={K.txt}/><Erlen cx={222} y={14} cristaux={8} imp={3} dissous={2} glace/></g>);
}
