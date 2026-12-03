// Cartes « À retenir » et schéma neutre de la simulation 362 « Analyser les consignes de sécurité d’un protocole ».
import { K, svgStyle } from "./schemaOutils";
import { PicSvg } from "./EtiquetteSchemas";
const ROUGE = '#b91c1c', VERT = '#15803d', BLEU = '#0369a1', ORANGE = '#c2410c';

const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const PEAU = '#f2c6a0';

// icônes de 34 × 34, dessinées autour de (x, y) = coin haut gauche
const iBlouse = (x, y) => <g><rect x={x + 4} y={y + 2} width="26" height="30" rx="5" fill="#fff" stroke="#94a3b8" strokeWidth="2"/><line x1={x + 17} y1={y + 4} x2={x + 17} y2={y + 31} stroke="#94a3b8" strokeWidth="2"/>{[10, 18, 26].map(d => <circle key={d} cx={x + 17} cy={y + d} r="1.8" fill="#64748b"/>)}</g>;
const iLunettes = (x, y) => <g><rect x={x + 2} y={y + 10} width="30" height="14" rx="7" fill="rgba(186,230,253,0.6)" stroke={BLEU} strokeWidth="2.6"/><line x1={x} y1={y + 17} x2={x + 2} y2={y + 17} stroke={BLEU} strokeWidth="2.6"/><line x1={x + 32} y1={y + 17} x2={x + 34} y2={y + 17} stroke={BLEU} strokeWidth="2.6"/></g>;
const iCheveux = (x, y) => <g><circle cx={x + 15} cy={y + 14} r="10" fill={PEAU}/><path d={`M${x + 5} ${y + 12} C ${x + 6} ${y + 2} ${x + 24} ${y + 2} ${x + 25} ${y + 12} C ${x + 20} ${y + 8} ${x + 10} ${y + 8} ${x + 5} ${y + 12} Z`} fill="#7c2d12"/><path d={`M${x + 24} ${y + 10} C ${x + 34} ${y + 14} ${x + 33} ${y + 26} ${x + 27} ${y + 32} C ${x + 28} ${y + 22} ${x + 26} ${y + 16} ${x + 23} ${y + 14} Z`} fill="#7c2d12"/></g>;
const iChaussure = (x, y) => <g><path d={`M${x + 2} ${y + 26} L${x + 2} ${y + 14} C ${x + 10} ${y + 14} ${x + 14} ${y + 8} ${x + 14} ${y + 4} L${x + 22} ${y + 4} C ${x + 22} ${y + 16} ${x + 30} ${y + 18} ${x + 32} ${y + 26} Z`} fill="#1f2937"/><rect x={x + 1} y={y + 26} width="32" height="4" rx="2" fill="#64748b"/></g>;
const iBoisson = (x, y) => <g><path d={`M${x + 7} ${y + 8} L${x + 10} ${y + 30} L${x + 24} ${y + 30} L${x + 27} ${y + 8} Z`} fill="#fbbf24" stroke="#92400e" strokeWidth="2"/><line x1={x + 2} y1={y + 32} x2={x + 32} y2={y + 4} stroke={ROUGE} strokeWidth="3.5" strokeLinecap="round"/></g>;
const iGants = (x, y) => <g><path d={`M${x + 8} ${y + 32} L${x + 8} ${y + 16} L${x + 6} ${y + 8} L${x + 10} ${y + 7} L${x + 12} ${y + 14} L${x + 13} ${y + 4} L${x + 17} ${y + 4} L${x + 18} ${y + 14} L${x + 20} ${y + 5} L${x + 24} ${y + 6} L${x + 23} ${y + 16} L${x + 28} ${y + 12} L${x + 30} ${y + 16} L${x + 25} ${y + 32} Z`} fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" strokeLinejoin="round"/></g>;
const iHotte = (x, y) => <g><rect x={x + 3} y={y + 2} width="28" height="30" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="2"/><rect x={x + 6} y={y + 12} width="22" height="14" fill="rgba(147,197,253,0.5)" stroke="#3b82f6" strokeWidth="2"/><path d={`M${x + 17} ${y + 10} l-4 5 h8 z`} fill="#0ea5e9"/></g>;
const iPlaque = (x, y) => <g><rect x={x + 2} y={y + 24} width="30" height="8" rx="2" fill="#475569"/><rect x={x + 5} y={y + 20} width="24" height="5" rx="2" fill="#94a3b8"/><path d={`M${x + 10} ${y + 17} q3 -4 0 -8 M${x + 17} ${y + 17} q3 -4 0 -8 M${x + 24} ${y + 17} q3 -4 0 -8`} fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3"/></g>;
const iOeil = (x, y) => <g><path d={`M${x + 2} ${y + 18} Q ${x + 17} ${y + 4} ${x + 32} ${y + 18} Q ${x + 17} ${y + 32} ${x + 2} ${y + 18} Z`} fill="#fff" stroke="#475569" strokeWidth="2"/><circle cx={x + 17} cy={y + 18} r="6" fill="#0369a1"/><path d={`M${x + 8} ${y + 2} q-2 6 0 8 M${x + 17} ${y} q-2 6 0 8 M${x + 26} ${y + 2} q-2 6 0 8`} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round"/></g>;
const iDouche = (x, y) => <g><circle cx={x + 17} cy={y + 8} r="7" fill="#94a3b8"/><path d={`M${x + 8} ${y + 16} l-3 10 M${x + 14} ${y + 17} l-2 12 M${x + 20} ${y + 17} l2 12 M${x + 26} ${y + 16} l3 10`} stroke="#0ea5e9" strokeWidth="2.6" strokeLinecap="round"/></g>;
const ligne = (y, icone, texte, sous) => <g key={y}>{icone(14, y - 17)}{t(56, y - (sous ? 4 : 0) + 4, texte, { a: 'start', gras: true, size: 13 })}{sous && t(56, y + 13, sous, { a: 'start', size: 12 })}</g>;

export function SvgTenueCarte() {
  return cadre('Tenue de base au laboratoire : blouse en coton boutonnée, lunettes de protection, cheveux longs attachés, chaussures fermées, ni nourriture ni boisson sur la paillasse.', 232,
    <g>{t(150, 26, 'La tenue de base', { gras: true, size: 14 })}
      {ligne(60, iBlouse, 'Blouse en coton, boutonnée')}{ligne(98, iLunettes, 'Lunettes de protection')}{ligne(136, iCheveux, 'Cheveux longs attachés')}{ligne(174, iChaussure, 'Chaussures fermées')}{ligne(212, iBoisson, 'Ni nourriture ni boisson')}</g>);
}
export function SvgMesuresCarte() {
  const rangee = (y, gauche, icone, texte) => (<g key={y}>
    <rect x="12" y={y - 24} width="104" height="50" rx="9" fill="#fff" stroke={ORANGE} strokeWidth="2"/>{gauche}
    <path d={`M120 ${y} h22`} stroke={K.gris} strokeWidth="2.5"/><path d={`M142 ${y} l-7 -5 v10 z`} fill={K.gris}/>
    {icone(148, y - 17)}{texte.map((l, i) => t(188, y - 4 + i * 15, l, { a: 'start', size: 12.5, gras: i === 0 }))}</g>);
  return cadre('Sur l’étiquette, P280 ou P281 imposent des gants ; H331, H335, H351 ou P260 imposent la hotte ; le pictogramme flamme avec P210 impose d’éloigner toute source de chaleur.', 244,
    <g>{t(150, 24, 'Une ligne de l’étiquette, une mesure', { gras: true, size: 14 })}
      {rangee(66, <g>{t(64, 62, 'P280', { gras: true })}{t(64, 78, 'P281', { gras: true })}</g>, iGants, ['Gants'])}
      {rangee(130, <g>{t(64, 124, 'H331 · H335', { gras: true, size: 12 })}{t(64, 139, 'H351 · P260', { gras: true, size: 12 })}</g>, iHotte, ['Hotte,', 'fenêtre baissée'])}
      {rangee(194, <g><PicSvg g="GHS02" x={20} y={174} s={40}/>{t(88, 199, 'P210', { gras: true })}</g>, iPlaque, ['Ni flamme,', 'ni chauffage'])}</g>);
}
export function SvgSecoursCarte() {
  return cadre('En cas d’accident : projection dans l’œil, rincer longuement à l’eau ; produit sur la peau ou les vêtements, enlever les vêtements souillés et rincer à l’eau ; toujours prévenir l’enseignant ; la rubrique 4 de la fiche de données de sécurité donne la conduite à tenir.', 236,
    <g>{t(150, 26, 'En cas d’accident', { gras: true, size: 14 })}
      {ligne(66, iOeil, 'Œil : rincer longuement', 'à l’eau (rince-œil)')}{ligne(116, iDouche, 'Peau : ôter les vêtements', 'souillés, rincer à l’eau')}
      <rect x="14" y="146" width="272" height="34" rx="9" fill="#fef2f2" stroke={ROUGE} strokeWidth="2"/>{t(150, 168, 'Toujours : prévenir l’enseignant', { gras: true, size: 13, fill: ROUGE })}
      <rect x="14" y="188" width="272" height="34" rx="9" fill="#ecfeff" stroke={BLEU} strokeWidth="2"/>{t(150, 210, 'FDS, rubrique 4 : premiers secours', { gras: true, size: 13, fill: BLEU })}</g>);
}
// Schéma neutre des exercices : un poste de travail vide, sans réponse
export function ProtSchema() {
  return cadre('Un poste de travail du laboratoire : une hotte à gauche, une paillasse et une plaque chauffante à droite.', 150,
    <g>
      <rect x="14" y="30" width="86" height="92" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><rect x="24" y="52" width="66" height="60" fill="#f8fafc" stroke="#94a3b8"/><rect x="24" y="64" width="66" height="40" fill="rgba(147,197,253,0.35)" stroke="#3b82f6" strokeWidth="2"/>{t(57, 46, 'HOTTE', { gras: true, size: 12, fill: '#475569' })}
      <rect x="104" y="112" width="184" height="10" rx="2" fill="#94a3b8"/><rect x="112" y="122" width="8" height="18" fill="#64748b"/><rect x="274" y="122" width="8" height="18" fill="#64748b"/>
      <rect x="220" y="100" width="56" height="12" rx="3" fill="#475569"/><rect x="224" y="94" width="48" height="7" rx="2" fill="#94a3b8"/>{t(248, 86, 'plaque chauffante', { size: 11.5, fill: '#475569' })}
      {t(160, 106, 'paillasse', { size: 12, fill: '#475569' })}</g>);
}
