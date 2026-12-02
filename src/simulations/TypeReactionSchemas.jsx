// Cartes « À retenir » de la simulation 354 (types de réaction, sites nucléophiles et électrophiles, hydrogénation) et schéma neutre des exercices.
import { K, svgStyle } from "./schemaOutils";
const VERT = '#15803d', ORANGE = '#c2410c', BLEU = '#0369a1', VIOLET = '#6d28d9', NOIR = '#1e293b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const pastille = (x, y, s, c, w = 74) => <g><rect x={x} y={y} width={w} height="20" rx="10" fill={c}/>{t(x + w / 2, y + 14.5, s, { fill: '#fff', gras: true, size: 11.5 })}</g>;
// doublet non liant : un trait
const doublet = (x, y, ang) => { const a = (ang * Math.PI) / 180, cx = x + Math.cos(a) * 11, cy = y + Math.sin(a) * 11, tx = -Math.sin(a) * 4, ty = Math.cos(a) * 4; return <line x1={cx - tx} y1={cy - ty} x2={cx + tx} y2={cy + ty} stroke={NOIR} strokeWidth="2" strokeLinecap="round"/>; };
const charge = (x, y) => <g><circle cx={x} cy={y} r="6" fill="#fff" stroke={NOIR} strokeWidth="1.3"/><line x1={x - 3} x2={x + 3} y1={y} y2={y} stroke={NOIR} strokeWidth="1.5" strokeLinecap="round"/></g>;

export function SvgTypesCarte() {
  const lignes = [['substitution', 'R–X + Nu⁻ → R–Nu + X⁻', 'un groupe en remplace un autre', VERT], ['addition', 'C=C + H₂ → H–C–C–H', 'un seul produit, C=C devient C–C', BLEU], ['élimination', 'H–C–C–X → C=C + HX', 'une petite molécule part', ORANGE], ['acide-base', 'AH + B⁻ → A⁻ + BH', 'H⁺ passe d’un acide à une base', VIOLET]];
  return cadre('Les quatre types de réaction : substitution (un groupe en remplace un autre), addition (deux réactifs donnent un seul produit, la liaison double devient simple), élimination (une petite molécule part et une liaison double apparaît), acide-base (un ion H plus passe d’un acide à une base).', 262,
    <g>{t(150, 24, 'quel type de réaction ?', { gras: true })}
      {lignes.map(([n, eq, regle, c], i) => <g key={n}><rect x="14" y={38 + i * 54} width="272" height="48" rx="9" fill="#fff" stroke={c} strokeWidth="2"/>{pastille(20, 44 + i * 54, n, c, 92)}{t(200, 59 + i * 54, eq, { size: 12, gras: true })}{t(150, 78 + i * 54, regle, { size: 11.5 })}</g>)}</g>);
}
export function SvgSitesCarte() {
  return cadre('Sites nucléophile et électrophile : le nucléophile est riche en électrons, avec un doublet non liant ou une charge négative ; l’électrophile est pauvre en électrons, par exemple un carbone lié à un atome plus électronégatif, noté delta plus. Une flèche courbe va du doublet du nucléophile vers le site électrophile.', 238,
    <g>{t(150, 24, 'qui attaque qui ?', { gras: true })}
      <rect x="14" y="38" width="130" height="92" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>{t(79, 57, 'nucléophile', { gras: true, fill: BLEU })}{t(79, 73, 'riche en électrons', { size: 11.5 })}
      <text x="70" y="104" fontSize="17" fontWeight="800" fill={NOIR} textAnchor="middle">HO</text>{doublet(76, 99, -90)}{doublet(76, 99, 90)}{doublet(76, 99, 0)}{charge(98, 88)}{t(79, 123, 'doublets non liants', { size: 11 })}
      <rect x="156" y="38" width="130" height="92" rx="9" fill="#fff" stroke={ORANGE} strokeWidth="2"/>{t(221, 57, 'électrophile', { gras: true, fill: ORANGE })}{t(221, 73, 'pauvre en électrons', { size: 11.5 })}
      <line x1="170" y1="110" x2="198" y2="96" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/><line x1="198" y1="96" x2="232" y2="110" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/>
      {t(247, 116, 'Br', { gras: true, size: 14 })}{pastille(183, 78, 'δ+', ORANGE, 30)}{pastille(237, 82, 'δ−', BLEU, 30)}
      <path d="M72 138 Q140 188 190 134" fill="none" stroke={VIOLET} strokeWidth="2.6" strokeLinecap="round"/><polygon points="190,131 178,139 192,144" fill={VIOLET}/>
      {t(150, 204, 'la flèche part du doublet', { size: 12 })}{t(150, 222, 'et va vers le site δ+', { size: 12, gras: true })}</g>);
}
export function SvgHydrogenationCarte() {
  return cadre('Hydrogénation : addition de dihydrogène, avec un catalyseur, sur une liaison double C=C (on obtient un alcane) ou C=O (l’aldéhyde ou la cétone donne un alcool).', 218,
    <g>{t(150, 24, 'hydrogénation = addition de H₂', { gras: true })}
      <rect x="14" y="38" width="272" height="72" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>
      {t(150, 60, 'C=C  +  H₂   → (Pd/C)   CH–CH', { gras: true, size: 13 })}{t(150, 80, 'alcène → alcane', { size: 12 })}{t(150, 98, '2 liaisons C–H se forment', { size: 11.5 })}
      <rect x="14" y="120" width="272" height="86" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/>
      {t(150, 142, 'C=O  +  H₂   → (Pd/C)   CH–OH', { gras: true, size: 13 })}{t(150, 162, 'aldéhyde ou cétone → alcool', { size: 12 })}{t(150, 180, 'on ajoute toujours 1 H₂ par liaison double', { size: 11.5 })}{t(150, 197, 'le catalyseur n’est pas dans l’équation', { size: 11.5 })}</g>);
}
// schéma neutre des exercices : une liaison polarisée et un doublet
export function TyrSchema() {
  return (
    <svg role="img" aria-label="Schéma d’une liaison polarisée : l’atome le plus électronégatif porte une charge partielle négative, l’autre une charge partielle positive." viewBox="0 0 300 120" width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
      <rect x="4" y="4" width="292" height="112" rx="14" fill="#f8fafc" stroke={K.clair}/>
      <line x1="78" y1="70" x2="108" y2="54" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/><line x1="108" y1="54" x2="140" y2="70" stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/>
      {t(166, 77, 'X', { gras: true, size: 15 })}{doublet(166, 72, -60)}{doublet(166, 72, 40)}{doublet(166, 72, -10)}
      {pastille(94, 24, 'δ+', ORANGE, 30)}{pastille(150, 24, 'δ−', BLEU, 30)}
      {t(150, 104, 'l’atome le plus électronégatif attire les électrons', { size: 11.5 })}
    </svg>);
}
