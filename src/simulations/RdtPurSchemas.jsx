// Schéma neutre des exercices rattachés à la simulation 370 « Rendement d'une synthèse ».
import { K, svgStyle } from "./schemaOutils";
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
export function RdtPurSchema() {
  return cadre('Une cascade de masses de produit : de la masse théorique au produit sec et purifié, chaque étape perd un peu de produit.', 120,
    <g><rect x="30" y="20" width="240" height="14" rx="4" fill="#94a3b8"/><rect x="30" y="44" width="210" height="14" rx="4" fill="#60a5fa"/><rect x="30" y="68" width="170" height="14" rx="4" fill="#a78bfa"/><rect x="30" y="92" width="160" height="14" rx="4" fill="#16a34a"/></g>);
}
