// Cartes « À retenir » et schéma neutre de la simulation 368 « La CCM et la pureté d'un produit ».
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";
const VERT = '#0f766e', BLEU = '#1d4ed8', ORANGE = '#c2410c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
// Mini-plaque : x, y du coin haut gauche, w, h ; voies : [[x relatif 0..1, [[Rf, couleur], ...]], ...] ; ligne de dépôt à 0,12 du bas, front à 0,92 du haut
function Plaque({ x, y, w = 78, h = 112, voies, front = true }) {
  const yD = y + h * 0.82, yF = y + h * 0.1, D = yD - yF;
  return (<g>
    <rect x={x} y={y} width={w} height={h} fill="#fff" stroke="#64748b" strokeWidth="2"/>
    <line x1={x + 2} y1={yD} x2={x + w - 2} y2={yD} stroke="#64748b" strokeDasharray="3 3"/>
    {front && <line x1={x + 2} y1={yF} x2={x + w - 2} y2={yF} stroke={BLEU} strokeWidth="1.8"/>}
    {voies.map(([u, taches], i) => <g key={i}>{taches.map(([r, c], j) => <ellipse key={j} cx={x + u * w} cy={yD - r * D} rx="6.5" ry="5" fill={c}/>)}</g>)}
  </g>);
}
const J = '#eab308', R = '#dc2626', B = '#2563eb';
export function SvgPrincipeCcmCarte() {
  return cadre('Principe de la CCM : on dépose les échantillons sur la ligne de dépôt d’une plaque de silice, l’éluant monte par capillarité et entraîne les espèces plus ou moins haut selon leur affinité pour la plaque et pour l’éluant.', 226,
    <g>{t(150, 22, 'La CCM', { gras: true, size: 14 })}
      <Plaque x={16} y={36} w={92} h={150} voies={[[0.2, [[0.82, J]]], [0.5, [[0.5, R]]], [0.8, [[0.15, B]]]]}/>
      {t(164, 62, 'l’éluant monte', { a: 'start', gras: true, fill: BLEU, size: 12 })}
      {t(164, 90, 'chaque espèce migre', { a: 'start', size: 12 })}{t(164, 106, 'plus ou moins haut', { a: 'start', size: 12 })}
      {t(164, 134, 'espèce polaire :', { a: 'start', size: 12 })}{t(164, 150, 'retenue par la silice', { a: 'start', size: 12 })}{t(164, 166, 'Rf faible', { a: 'start', size: 12, gras: true, fill: VERT })}
      {t(150, 212, 'espèces différentes → hauteurs différentes', { size: 11.5 })}</g>);
}
export function SvgRfCarte() {
  return cadre('Le rapport frontal Rf est égal à la distance d parcourue par l’espèce divisée par la distance D parcourue par l’éluant. Il est compris entre 0 et 1.', 222,
    <g>{t(150, 22, 'Rapport frontal', { gras: true, size: 14 })}
      <Plaque x={30} y={36} w={70} h={160} voies={[[0.5, [[0.55, R]]]]}/>
      <line x1="112" y1="177" x2="112" y2="52" stroke={BLEU} strokeWidth="2.2"/>{t(120, 112, 'D', { a: 'start', gras: true, fill: BLEU, size: 14 })}
      <line x1="22" y1="177" x2="22" y2="89" stroke={ORANGE} strokeWidth="2.2"/>{t(14, 134, 'd', { a: 'end', gras: true, fill: ORANGE, size: 14 })}
      <FormuleSvg x={196} y={96} s={19} parts={['Rf = ', { h: 'd', b: 'D' }]}/>
      {t(196, 140, 'sans unité, entre 0 et 1', { size: 12 })}{t(196, 158, 'même plaque, même éluant :', { size: 12 })}{t(196, 174, 'même Rf', { size: 12, gras: true, fill: VERT })}</g>);
}
export function SvgEluantCarte() {
  return cadre('Le choix de l’éluant : trop peu polaire, les taches restent près de la ligne de dépôt ; trop polaire, elles montent toutes près du front ; adapté, les taches sont réparties sur la plaque.', 204,
    <g>{t(150, 22, 'L’éluant', { gras: true, size: 14 })}
      <Plaque x={16} y={40} w={78} h={118} voies={[[0.25, [[0.06, J]]], [0.5, [[0.03, R]]], [0.8, [[0.01, B]]]]}/>{t(55, 176, 'peu polaire', { gras: true, size: 11.5 })}{t(55, 192, 'taches en bas', { size: 11.5, fill: ORANGE })}
      <Plaque x={111} y={40} w={78} h={118} voies={[[0.25, [[0.8, J]]], [0.5, [[0.5, R]]], [0.8, [[0.2, B]]]]}/>{t(150, 176, 'adapté', { gras: true, size: 11.5 })}{t(150, 192, 'bien séparées', { size: 11.5, fill: VERT, gras: true })}
      <Plaque x={206} y={40} w={78} h={118} voies={[[0.25, [[0.97, J]]], [0.5, [[0.9, R]]], [0.8, [[0.8, B]]]]}/>{t(245, 176, 'trop polaire', { gras: true, size: 11.5 })}{t(245, 192, 'taches en haut', { size: 11.5, fill: ORANGE })}
</g>);
}
export function SvgPureteCarte() {
  const c = (x, titre, brut, ref, verdict, col) => <g><Plaque x={x} y={36} w={84} h={112} voies={[[0.3, brut], [0.7, ref]]}/>
    {t(x + 24, 164, 'brut', { size: 11 })}{t(x + 60, 164, 'réf.', { size: 11 })}{t(x + 42, 182, titre, { gras: true, size: 11.5 })}{t(x + 42, 197, verdict, { size: 11.5, fill: col, gras: true })}</g>;
  return cadre('Lire une CCM pour commenter la pureté : une seule tache à la hauteur de la référence est compatible avec un produit pur ; plusieurs taches montrent un mélange ; une tache à une autre hauteur que la référence indique une autre espèce.', 244,
    <g>{t(150, 22, 'Pureté et CCM', { gras: true, size: 14 })}
      {c(8, 'une tache', [[0.55, R]], [[0.55, R]], 'compatible pur', VERT)}
      {c(108, 'deux taches', [[0.55, R], [0.25, J]], [[0.55, R]], 'mélange', ORANGE)}
      {c(208, 'autre hauteur', [[0.3, J]], [[0.55, R]], 'autre espèce', ORANGE)}
      {t(150, 226, 'une seule tache ne prouve pas la pureté :', { size: 11.5 })}{t(150, 240, 'confirmer avec un autre éluant', { size: 11.5, gras: true })}</g>);
}
export function CcmPurSchema() {
  return cadre('Une plaque de CCM après élution : trois voies, une ligne de dépôt et le front de l’éluant.', 176,
    <g><Plaque x={96} y={14} w={108} h={140} voies={[[0.2, [[0.7, J]]], [0.5, [[0.5, R], [0.2, B]]], [0.8, [[0.7, J]]]]}/></g>);
}
