// Cartes « À retenir » et schéma neutre de la simulation 363 « Que faire d’un déchet ? ».
import { K, svgStyle } from "./schemaOutils";
import { PicSvg } from "./EtiquetteSchemas";
import { BIDONS } from "./dechetsModele";
const ROUGE = '#b91c1c', VERT = '#15803d', BLEU = '#0369a1';

const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const bidonMini = (x, y, coul, w = 30, h = 34) => <g><rect x={x - w / 2} y={y - h} width={w} height={h} rx="4" fill={coul} stroke="#334155" strokeWidth="2"/><rect x={x - 6} y={y - h - 6} width="12" height="7" rx="2" fill="#334155"/></g>;

export function SvgEvierCarte() {
  return cadre('Un produit qui porte un pictogramme de danger, ou la mention P273, ne se rejette pas à l’évier. Seule une solution sans pictogramme, très diluée, peut y aller.', 214,
    <g>{t(150, 26, 'À l’évier, ou pas ?', { gras: true, size: 14 })}
      <rect x="14" y="40" width="130" height="150" rx="10" fill="#fef2f2" stroke={ROUGE} strokeWidth="2"/>
      {t(79, 60, 'Pas à l’évier', { gras: true, fill: ROUGE, size: 13 })}
      <PicSvg g="GHS09" x={22} y={70} s={52}/><PicSvg g="GHS05" x={82} y={70} s={52}/>
      {t(79, 140, 'un pictogramme', { size: 12.5 })}{t(79, 156, 'de danger ou P273', { size: 12.5 })}{t(79, 176, '→ conteneur', { gras: true, size: 12.5, fill: ROUGE })}
      <rect x="156" y="40" width="130" height="150" rx="10" fill="#f0fdf4" stroke={VERT} strokeWidth="2"/>
      {t(221, 60, 'Évier admis', { gras: true, fill: VERT, size: 13 })}
      <path d="M190 84 l62 0 l-6 40 l-50 0 z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.5"/><path d="M221 124 v14" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round"/>
      {t(221, 156, 'aucun pictogramme,', { size: 12.5 })}{t(221, 172, 'solution très diluée', { size: 12.5 })}
      {t(150, 206, 'Le règlement du laboratoire décide en dernier', { size: 11.5, fill: K.gris })}</g>);
}
export function SvgConteneursCarte() {
  const L = [['Solvants non halogénés', 'C, H, O seulement'], ['Solvants halogénés', 'contiennent Cl, Br…'], ['Acides', 'solutions de pH < 7'], ['Bases', 'solutions de pH > 7'], ['Sels métalliques', 'Ag⁺, MnO₄⁻…']];
  return cadre('Cinq conteneurs : solvants non halogénés, solvants halogénés (qui contiennent du chlore), acides, bases, sels métalliques. On choisit le conteneur d’après la nature du produit, qui se lit sur la formule et sur l’étiquette.', 262,
    <g>{t(150, 26, 'Un produit, un conteneur', { gras: true, size: 14 })}
      {L.map(([a, c], i) => <g key={a}>{bidonMini(34, 76 + i * 34, BIDONS[i].coul, 26, 26)}{t(56, 64 + i * 34, a, { a: 'start', gras: true, size: 13 })}{t(56, 79 + i * 34, c, { a: 'start', size: 12, fill: K.gris })}</g>)}
      <rect x="14" y="214" width="272" height="34" rx="9" fill="#ecfeff" stroke={BLEU} strokeWidth="2"/>{t(150, 236, 'On ne mélange jamais des filières', { gras: true, size: 12.5, fill: BLEU })}</g>);
}
export function SvgEliminerCarte() {
  const marche = (y, w, c, txt, n) => <g key={n}><rect x={150 - w / 2} y={y} width={w} height="34" rx="8" fill={c} stroke="#334155" strokeWidth="1.5"/>{t(150, y + 22, n + '. ' + txt, { gras: true, size: 13 })}</g>;
  return cadre('Pour limiter les déchets : d’abord réduire la quantité préparée, puis réutiliser ou valoriser, enfin éliminer dans la bonne filière. La rubrique 13 de la fiche de données de sécurité et le conseil P501 donnent le mode d’élimination.', 232,
    <g>{t(150, 26, 'Du moins de déchet au plus', { gras: true, size: 14 })}
      {marche(40, 150, '#bbf7d0', 'Réduire', 1)}{marche(80, 190, '#d9f99d', 'Réutiliser, valoriser', 2)}{marche(120, 230, '#fde68a', 'Éliminer par la bonne filière', 3)}
      <rect x="14" y="166" width="272" height="52" rx="9" fill="#ecfeff" stroke={BLEU} strokeWidth="2"/>{t(150, 187, 'FDS, rubrique 13 : élimination', { gras: true, size: 13, fill: BLEU })}{t(150, 206, 'Étiquette : P501 (installation agréée)', { gras: true, size: 13, fill: BLEU })}</g>);
}
// Schéma neutre des exercices : les conteneurs d’une paillasse, sans réponse
export function DechSchema() {
  return cadre('Les conteneurs de déchets du laboratoire : solvants non halogénés, solvants halogénés, acides, bases, sels métalliques, et l’évier.', 140,
    <g>{BIDONS.slice(0, 5).map((b, i) => <g key={b.id}>{bidonMini(40 + i * 55, 100, b.coul, 36, 44)}{t(40 + i * 55, 118, b.court[0], { size: 10.5, gras: true })}{b.court[1] && t(40 + i * 55, 130, b.court[1], { size: 10.5, gras: true })}</g>)}
      {t(150, 24, 'Les conteneurs du laboratoire', { gras: true, size: 13 })}</g>);
}
