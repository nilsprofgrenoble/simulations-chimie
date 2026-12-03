// Cartes « À retenir » et schéma neutre de la simulation 370 « Rendement d'une synthèse ».
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";
const VERT = '#0f766e', BLEU = '#1d4ed8', ORANGE = '#c2410c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
export function SvgLimitantCarte() {
  return cadre('Le réactif limitant : pour chaque réactif, on calcule la quantité de matière divisée par son nombre stœchiométrique ; le plus petit rapport désigne le réactif limitant, qui fixe l’avancement maximal.', 214,
    <g>{t(150, 22, 'Réactif limitant', { gras: true, size: 14 })}
      {t(150, 46, 'n = m / M pour chaque réactif', { size: 12.5 })}
      <FormuleSvg x={150} y={86} s={17} parts={[{ h: 'n(réactif)', b: 'coefficient' }, ' pour chacun']}/>
      {t(150, 122, 'le plus petit rapport', { size: 12.5, gras: true, fill: ORANGE })}{t(150, 140, '→ réactif limitant', { size: 12.5, gras: true, fill: ORANGE })}
      <line x1="40" y1="154" x2="260" y2="154" stroke={K.clair}/>
      {t(150, 176, 'il est entièrement consommé :', { size: 12 })}{t(150, 194, 'avancement maximal x', { size: 12, gras: true })}</g>);
}
export function SvgRendementCarte() {
  return cadre('Le rendement est le quotient de la masse de produit réellement obtenue par la masse théorique, calculée avec le réactif limitant. Il ne dépasse pas 100 %.', 204,
    <g>{t(150, 22, 'Rendement', { gras: true, size: 14 })}
      <FormuleSvg x={150} y={74} s={19} parts={['R = ', { h: 'm obtenue', b: 'm théorique' }]}/>
      {t(150, 112, 'm théorique : avec le réactif limitant', { size: 12 })}
      <line x1="40" y1="128" x2="260" y2="128" stroke={K.clair}/>
      {t(150, 150, 'R ≤ 100 % :', { gras: true, size: 13, fill: VERT })}
      {t(150, 170, 'au-delà, le produit n’est pas pur', { size: 12 })}{t(150, 186, 'ou n’est pas sec', { size: 12 })}</g>);
}
export function SvgPertesCarte() {
  const barre = (y, w, c, perdu) => <g><rect x="30" y={y} width="240" height="16" rx="4" fill="#e2e8f0"/><rect x="30" y={y} width={w} height="16" rx="4" fill={c}/>{perdu > 0 && <rect x={30 + w} y={y} width={perdu} height="16" fill="#fecaca"/>}</g>;
  return cadre('Les pertes s’accumulent à chaque étape : réaction incomplète, filtration, transferts, recristallisation, séchage. Le rendement en produit purifié est inférieur au rendement de la réaction.', 214,
    <g>{t(150, 22, 'Les pertes s’additionnent', { gras: true, size: 14 })}
      {barre(36, 240, '#94a3b8', 0)}{t(150, 60, 'théorique', { size: 11, gras: true })}
      {barre(70, 216, '#60a5fa', 24)}{t(150, 94, 'après la réaction', { size: 11, gras: true })}
      {barre(104, 170, '#a78bfa', 46)}{t(150, 128, 'après purification', { size: 11, gras: true })}
      {barre(138, 164, '#16a34a', 6)}{t(150, 162, 'produit sec et purifié', { size: 11, gras: true })}
      {t(150, 188, 'on accepte une perte : le produit', { size: 12 })}{t(150, 204, 'est plus pur', { size: 12, gras: true, fill: VERT })}</g>);
}
export function RdtPurSchema() {
  return cadre('Une cascade de masses de produit : de la masse théorique au produit sec et purifié, chaque étape perd un peu de produit.', 120,
    <g><rect x="30" y="20" width="240" height="14" rx="4" fill="#94a3b8"/><rect x="30" y="44" width="210" height="14" rx="4" fill="#60a5fa"/><rect x="30" y="68" width="170" height="14" rx="4" fill="#a78bfa"/><rect x="30" y="92" width="160" height="14" rx="4" fill="#16a34a"/></g>);
}
