// Cartes « À retenir » et schéma neutre de la simulation 364 « Quel procédé choisir ? ».
import { K, svgStyle } from "./schemaOutils";
const VERT = '#15803d', ORANGE = '#d97706', GRIS = '#64748b', BLEU = '#0369a1', VIOLET = '#7c3aed';

const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;

export function SvgHierarchieCarte() {
  const L = [['Réduire', 'ne pas produire le déchet', '#bbf7d0', 228], ['Régénérer, réutiliser', 'distiller, puis réemployer', '#d9f99d', 218], ['Valoriser l’énergie', 'brûler en récupérant la chaleur', '#fde68a', 208], ['Éliminer', 'dernier recours', '#e2e8f0', 150]];
  return cadre('Pour l’environnement, de la voie préférable à la moins bonne : réduire, puis régénérer et réutiliser, puis valoriser l’énergie, enfin éliminer.', 250,
    <g>{t(150, 26, 'Que faire d’un solvant usagé ?', { gras: true, size: 14 })}
      {L.map(([a, b, c, w], i) => <g key={a}><rect x={174 - w / 2} y={40 + i * 46} width={w} height="40" rx="8" fill={c} stroke="#334155" strokeWidth="1.5"/>{t(174, 57 + i * 46, a, { gras: true, size: 13 })}{t(174, 73 + i * 46, b, { size: 11.5 })}</g>)}
      <path d="M24 48 V212" stroke={VERT} strokeWidth="3" strokeLinecap="round"/><path d="M24 224 l-7 -11 h14 z" fill={VERT}/><text transform="rotate(-90 44 132)" x="44" y="132" textAnchor="middle" fontSize="12" fontWeight="700" fill={VERT}>préférable</text></g>);
}
export function SvgImpactsCarte() {
  const L = [['Environnement', 'CO₂ émis, déchets produits', VERT], ['Économie', 'coût par an (achats, appareil, énergie)', ORANGE], ['Social', 'sécurité, temps et exposition des personnes', BLEU]];
  return cadre('Comparer des procédés selon trois impacts gardés séparés : environnemental (CO₂, déchets), économique (coût), social (sécurité, exposition). La priorité choisie décide.', 214,
    <g>{t(150, 26, 'Trois impacts à comparer', { gras: true, size: 14 })}
      {L.map(([a, b, c], i) => <g key={a}><rect x="16" y={40 + i * 44} width="268" height="38" rx="8" fill={c}/><rect x="24" y={41.5 + i * 44} width="259" height="35" rx="6.5" fill="#fff"/>{t(34, 56 + i * 44, a, { a: 'start', gras: true, size: 13, fill: c })}{t(34, 71 + i * 44, b, { a: 'start', size: 11.5 })}</g>)}
      {t(150, 192, 'Un procédé peut gagner sur un impact', { size: 12, fill: GRIS })}{t(150, 206, 'et perdre sur un autre', { size: 12, fill: GRIS })}</g>);
}
export function SvgChoixCarte() {
  return cadre('Le coût annuel d’un procédé qui demande un appareil part de haut mais augmente lentement avec la quantité traitée ; celui d’un procédé sans appareil part de zéro et augmente vite. Au-delà d’un seuil, le procédé avec appareil devient le moins cher.', 242,
    <g>{t(150, 26, 'Pas de procédé meilleur partout', { gras: true, size: 14 })}
      <line x1="44" y1="176" x2="282" y2="176" stroke={K.gris} strokeWidth="2"/><line x1="44" y1="176" x2="44" y2="44" stroke={K.gris} strokeWidth="2"/>
      <path d="M282 176 l-8 -4 v8 z M44 44 l-4 8 h8 z" fill={K.gris}/>
      {t(36, 60, '€', { size: 13, gras: true, a: 'end' })}{t(282, 206, 'quantité traitée', { size: 11.5, a: 'end' })}
      <path d="M44 176 L262 56" stroke={VIOLET} strokeWidth="3" fill="none" strokeLinecap="round"/><path d="M44 120 L262 86" stroke={BLEU} strokeWidth="3" fill="none" strokeLinecap="round"/>
      {t(236, 166, 'sans appareil', { size: 12, fill: VIOLET, gras: true })}{t(100, 100, 'avec appareil', { size: 12, fill: BLEU, gras: true })}
      <line x1="186" y1="98" x2="186" y2="176" stroke={GRIS} strokeWidth="1.5" strokeDasharray="4 3"/><circle cx="186" cy="98" r="3.5" fill="#fff" stroke={GRIS} strokeWidth="2"/>{t(186, 192, 'seuil', { size: 11.5, fill: GRIS })}
      {t(150, 228, 'Les conditions et la priorité décident', { size: 12, gras: true, fill: GRIS })}</g>);
}
// Schéma neutre des exercices : un fût et quatre appareils, sans réponse
export function VprocSchema() {
  const L = (x, s) => t(x, 112, s, { size: 11.5, fill: '#334155' });
  return cadre('Un laboratoire qui compare des procédés : un fût de solvant usagé, une colonne de distillation, une chaudière, une burette de titrage et un spectrophotomètre.', 126,
    <g>{t(150, 24, 'Choisir un procédé', { gras: true, size: 14 })}
      <g transform="translate(-8 0)"><rect x="22" y="40" width="40" height="56" rx="6" fill="#e2e8f0" stroke="#334155" strokeWidth="2"/><rect x="25" y="62" width="34" height="32" rx="4" fill="#d6c7a1"/></g>{L(34, 'solvant')}
      <g transform="translate(-9 0)"><rect x="96" y="40" width="10" height="50" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/><path d="M84 96 q17 -14 34 0 z" fill="#fde68a" stroke="#92400e"/></g>{L(92, 'distiller')}
      <g transform="translate(-7 0)"><rect x="140" y="50" width="34" height="46" rx="5" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/><path d="M152 92 q-6 -8 0 -14 q6 6 0 14" fill="#f97316"/></g>{L(150, 'brûler')}
      <g><rect x="205" y="36" width="5" height="44" fill="#f1f5f9" stroke="#475569"/><path d="M196 98 l8 -16 h8 l8 16 z" fill="#f0abfc" stroke="#475569"/></g>{L(208, 'titrer')}
      <g transform="translate(6 0)"><rect x="236" y="56" width="48" height="36" rx="5" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/><rect x="242" y="62" width="22" height="11" rx="2" fill="#1e293b"/></g>{L(266, 'spectro')}</g>);
}
