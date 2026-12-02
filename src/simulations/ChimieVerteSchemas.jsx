// Cartes « À retenir » de la simulation 353 (chimie verte) et schéma neutre des exercices.
import { K, svgStyle } from "./schemaOutils";
import { PRINCIPES } from "./chimieVerteModele";

const VERT = '#15803d', ORANGE = '#c2410c', BLEU = '#0369a1', OR = '#b45309', VIOLET = '#6d28d9';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const boite = (x, y, w, h, c, fond = '#fff') => <rect x={x} y={y} width={w} height={h} rx="8" fill={fond} stroke={c} strokeWidth="2"/>;
const flecheD = (x1, x2, y, c = K.gris) => <g><line x1={x1} x2={x2 - 7} y1={y} y2={y} stroke={c} strokeWidth="2.4"/><polygon points={`${x2},${y} ${x2 - 9},${y - 5} ${x2 - 9},${y + 5}`} fill={c}/></g>;

// groupes : déchets (vert), matières et solvants (bleu), énergie (orange), sécurité et devenir (violet)
const GROUPE = { 1: 0, 2: 0, 8: 0, 9: 0, 5: 1, 7: 1, 6: 2, 3: 3, 4: 3, 10: 3, 11: 3, 12: 3 };
const COUL = [VERT, BLEU, OR, VIOLET], NOMS_G = ['moins de déchets', 'matières et solvants', 'énergie', 'sécurité et devenir'];
const COURT = { 1: 'Prévention', 2: 'Économie d’atomes', 3: 'Produits plus sûrs', 4: 'Produits respectueux', 5: 'Solvants moins polluants', 6: 'Rendement énergétique', 7: 'Ressources renouvelables', 8: 'Moins de dérivés', 9: 'Catalyse', 10: 'Dégradation', 11: 'Suivi en temps réel', 12: 'Chimie plus sûre' };
export function SvgPrincipesCarte() {
  const h = 22 + 12 * 22 + 80;
  return cadre('Les douze principes de la chimie verte : 1 prévention, 2 économie d’atomes, 3 produits plus sûrs, 4 produits respectueux, 5 solvants moins polluants, 6 rendement énergétique, 7 ressources renouvelables, 8 moins de dérivés, 9 catalyse, 10 dégradation, 11 suivi en temps réel, 12 chimie plus sûre. Quatre couleurs : déchets, matières et solvants, énergie, sécurité.', h,
    <g>{t(150, 24, 'les 12 principes de la chimie verte', { gras: true })}
      {PRINCIPES.map(([n], i) => <g key={n}><circle cx="30" cy={46 + i * 22} r="9.5" fill={COUL[GROUPE[n]]}/>{t(30, 50.5 + i * 22, String(n), { size: 12, gras: true, fill: '#fff' })}{t(48, 50.5 + i * 22, COURT[n], { a: 'start' })}</g>)}
      {NOMS_G.map((g, i) => <g key={g}><circle cx={i % 2 ? 160 : 24} cy={h - 48 + Math.floor(i / 2) * 22} r="5" fill={COUL[i]}/>{t((i % 2 ? 160 : 24) + 10, h - 43.5 + Math.floor(i / 2) * 22, g, { a: 'start', size: 11.5 })}</g>)}</g>);
}
export function SvgUACarte() {
  return cadre('Utilisation atomique : UA est égale à la masse molaire du produit voulu divisée par la somme des masses molaires des réactifs, multipliée par 100. Les atomes des réactifs se retrouvent soit dans le produit voulu, en vert, soit dans les sous-produits, en orange.', 214,
    <g>{t(150, 24, 'utilisation atomique (économie d’atomes)', { gras: true, size: 12 })}
      {boite(24, 38, 64, 92, BLEU)}{t(56, 78, 'réactifs', { size: 12.5, fill: BLEU, gras: true })}{t(56, 96, '(équation', { size: 11.5 })}{t(56, 110, 'ajustée)', { size: 11.5 })}
      {flecheD(96, 140, 84)}
      <rect x="146" y="38" width="64" height="62" rx="8" fill={VERT}/>{t(178, 74, 'produit', { fill: '#fff', gras: true })}
      <rect x="146" y="100" width="64" height="30" rx="8" fill={ORANGE}/>{t(178, 120, 'déchets', { fill: '#fff', gras: true, size: 11.5 })}
      {t(255, 74, 'UA', { gras: true, size: 15, fill: VERT })}{t(255, 92, 'en vert', { size: 11.5 })}
      {boite(30, 146, 240, 52, VERT)}
      {t(150, 166, 'UA = M(produit voulu)', { gras: true, size: 13.5, fill: VERT })}
      <line x1="64" x2="236" y1="173" y2="173" stroke={VERT} strokeWidth="1.6"/>{t(150, 190, 'Σ M(réactifs) × 100', { gras: true, size: 13.5, fill: VERT })}</g>);
}
export function SvgUARendementCarte() {
  return cadre('UA et rendement ne sont pas la même chose. UA dépend de l’équation de la réaction et mesure la part des atomes des réactifs qui finit dans le produit voulu. Le rendement R dépend de l’expérience : masse obtenue divisée par masse théorique. Un bon procédé a les deux élevés.', 232,
    <g>{t(150, 24, 'UA ou rendement ?', { gras: true })}
      {boite(14, 38, 128, 118, VERT)}{t(78, 58, 'UA', { gras: true, size: 15, fill: VERT })}{t(78, 78, 'se lit sur', { size: 12 })}{t(78, 94, 'l’équation', { size: 12, gras: true })}{t(78, 114, 'atomes utiles', { size: 12 })}{t(78, 130, 'ou perdus', { size: 12 })}{t(78, 148, '(sans expérience)', { size: 11 })}
      {boite(158, 38, 128, 118, OR)}{t(222, 58, 'R', { gras: true, size: 15, fill: OR })}{t(222, 78, 'se mesure en', { size: 12 })}{t(222, 94, 'pesant', { size: 12, gras: true })}{t(222, 111, 'm obtenue', { size: 12 })}<line x1="184" x2="260" y1="117" y2="117" stroke={OR} strokeWidth="1.6"/>{t(222, 132, 'm théorique', { size: 12 })}{t(222, 149, '× 100', { size: 11.5 })}
      {t(150, 182, 'Un bon procédé a les deux', { gras: true, size: 12.5 })}{t(150, 202, 'élevés : UA proche de 100 %', { size: 12 })}{t(150, 220, 'et R proche de 100 %.', { size: 12 })}</g>);
}
export function SvgMatieresCarte() {
  return cadre('Matières premières : la synthèse totale part de briques élémentaires issues de la pétrochimie. L’hémisynthèse part d’une substance extraite de la nature, qu’on modifie. Les agroressources sont des matières premières agricoles faites de cellulose, de lignine et d’hémicelluloses. La chimie douce s’inspire de la nature pour dépenser peu d’énergie.', 266,
    <g>{t(150, 24, 'd’où viennent les matières premières ?', { gras: true, size: 12 })}
      {boite(14, 38, 128, 56, K.gris)}{t(78, 58, 'synthèse totale', { gras: true, size: 12.5 })}{t(78, 76, 'briques de la', { size: 11.5 })}{t(78, 90, 'pétrochimie', { size: 11.5 })}
      {boite(158, 38, 128, 56, VERT)}{t(222, 58, 'hémisynthèse', { gras: true, size: 12.5, fill: VERT })}{t(222, 76, 'substance extraite', { size: 11.5 })}{t(222, 90, 'de la nature', { size: 11.5 })}
      {t(150, 120, 'agroressources (agriculture)', { gras: true, size: 12 })}
      {[['cellulose', 14, 80], ['lignine', 100, 70], ['hémicelluloses', 176, 110]].map(([n, x, w]) => <g key={n}><rect x={x} y="130" width={w} height="28" rx="8" fill={VERT} opacity="0.88"/>{t(x + w / 2, 149, n, { fill: '#fff', gras: true, size: 11 })}</g>)}
      {t(150, 176, 'les 3 polymères des végétaux', { size: 11.5 })}
      {boite(30, 190, 240, 62, BLEU)}{t(150, 210, 'chimie douce', { gras: true, size: 13, fill: BLEU })}{t(150, 228, 's’inspirer de la nature :', { size: 11.5 })}{t(150, 243, 'peu d’énergie', { size: 11.5 })}</g>);
}
// Schéma neutre des exercices : réactifs → produit voulu + déchets (aucune valeur)
export function CvSchema() {
  return (
    <svg role="img" aria-label="Schéma d’une réaction : des réactifs donnent un produit voulu et des sous-produits." viewBox="0 0 300 130" width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
      <rect x="4" y="4" width="292" height="122" rx="14" fill="#f8fafc" stroke={K.clair}/>
      {boite(20, 30, 90, 70, BLEU)}{t(65, 70, 'réactifs', { gras: true, fill: BLEU })}
      {flecheD(118, 168, 65)}
      <rect x="178" y="22" width="100" height="48" rx="8" fill={VERT}/>{t(228, 52, 'produit voulu', { fill: '#fff', gras: true, size: 12 })}
      <rect x="178" y="74" width="100" height="32" rx="8" fill={ORANGE}/>{t(228, 95, 'sous-produits', { fill: '#fff', gras: true, size: 12 })}
    </svg>);
}
