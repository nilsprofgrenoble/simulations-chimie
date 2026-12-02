// Cartes « À retenir » de la simulation 343 (diffraction par l’ouverture, critère de séparation, intérêt d’un grand miroir) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";
import * as M from "./resModele";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#be123c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
// courbe d’intensité (D = 0,2 m, 550 nm), centrée en cx, demi-largeur de la fenêtre = 3 θ ; décalage a (en θ)
const TH = M.thetaRes(550, 0.2);
const courbe = (cx, yb, ph, pw, a = 0, somme = 0) => Array.from({ length: 121 }, (_, k) => { const u = -3.2 + 6.4 * k / 120, v = somme ? M.intDeux(u * TH, a * TH, 550, 0.2) : M.intAiry(u * TH - a * TH, 550, 0.2); return `${(cx + u / 3.2 * pw).toFixed(1)},${(yb - v * ph).toFixed(1)}`; }).join(' ');

export function SvgDiffractionCarte() {
  return cadre('Un astre ponctuel donne, à travers l’ouverture circulaire du télescope, une tache de diffraction plutôt qu’un point. Son rayon angulaire vaut theta égal à 1,22 lambda sur D : plus le diamètre D est grand, plus la tache est petite.', 230,
    <g>{t(150, 24, 'astre ponctuel → tache de diffraction', { gras: true, size: 12.5 })}
      <line x1="20" x2="280" y1="150" y2="150" stroke="#94a3b8"/><polyline points={courbe(150, 150, 85, 110)} fill="rgba(3,105,161,0.12)" stroke={BLEU} strokeWidth="2.4"/>
      <line x1="150" x2="188" y1="162" y2="162" stroke={VERT} strokeWidth="2.4"/>{t(150, 180, 'θ', { gras: true, fill: VERT, size: 15, a: 'start' })}
      {t(150, 206, 'θ = 1,22 λ / D', { gras: true, size: 16 })}{t(150, 224, 'D plus grand ou λ plus petit : θ diminue', { size: 11, fill: K.gris })}</g>);
}
export function SvgRayleighCarte() {
  const cas = [['séparées', 2, VERT, 'α > θ'], ['limite', 1, ORANGE, 'α = θ'], ['confondues', 0.4, ROUGE, 'α < θ']];
  return cadre('Critère de séparation : deux astres sont séparés si l’angle alpha entre eux est au moins égal à theta, le rayon de la tache de diffraction. En dessous, les deux taches se confondent.', 230,
    <g>{cas.map(([nom, a, c, f], k) => <g key={nom}><line x1={10 + k * 96} x2={96 + k * 96} y1="140" y2="140" stroke="#94a3b8"/><polyline points={courbe(53 + k * 96, 140, 50, 40, a, 1)} fill="rgba(15,23,42,0.08)" stroke={c} strokeWidth="2.2"/>{t(53 + k * 96, 160, nom, { gras: true, fill: c, size: 11.5 })}{t(53 + k * 96, 177, f, { size: 11.5 })}</g>)}
      {t(150, 32, 'deux astres séparés par l’angle α', { gras: true, size: 12.5 })}{t(150, 54, 'séparés si α ≥ θ = 1,22 λ / D', { gras: true, fill: VERT, size: 13 })}{t(150, 208, 'critère de Rayleigh', { size: 11, fill: K.gris })}</g>);
}
export function SvgInteretCarte() {
  return cadre('Pour mieux séparer deux astres il faut diminuer theta : augmenter le diamètre du miroir ou observer à une longueur d’onde plus courte. Un télescope sépare des détails bien plus fins que l’œil, dont le pouvoir séparateur est de l’ordre de 3 fois 10 puissance moins 4 radians.', 240,
    <g>{t(150, 28, 'θ = 1,22 λ / D', { gras: true, size: 17 })}
      <rect x="20" y="46" width="124" height="70" rx="10" fill="#fff" stroke={K.clair}/><rect x="156" y="46" width="124" height="70" rx="10" fill="#fff" stroke={K.clair}/>
      {t(82, 68, 'D plus grand', { gras: true, size: 12 })}{t(82, 88, 'θ plus petit', { fill: VERT, gras: true, size: 12 })}{t(82, 106, 'détails plus fins', { size: 11 })}
      {t(218, 68, 'λ plus grande', { gras: true, size: 12 })}{t(218, 88, 'θ plus grand', { fill: ROUGE, gras: true, size: 12 })}{t(218, 106, 'infrarouge : D plus grand', { size: 11 })}
      {t(150, 146, 'œil : ε ≈ 3 × 10⁻⁴ rad', { gras: true, size: 13 })}{t(150, 168, 'pour que l’œil sépare : G × α ≥ ε', { size: 12 })}{t(150, 190, 'donc G ≥ ε / α', { gras: true, fill: BLEU, size: 13 })}{t(150, 218, 'l’instrument sépare, l’œil doit encore voir', { size: 11, fill: K.gris })}</g>);
}
export function ResSchema({ type2: type = 'airy' }) {
  if (type === 'deux') return (
    <Cad h={190} titre="Deux taches de diffraction voisines : leur recouvrement détermine si les deux astres sont séparés">
      <g><line x1="40" x2="440" y1="150" y2="150" stroke="#94a3b8"/><polyline points={courbe(240, 150, 110, 150, 1.3, 1)} fill="rgba(15,23,42,0.08)" stroke={NOIR} strokeWidth="2.4"/></g>
    </Cad>);
  return (
    <Cad h={190} titre="Tache de diffraction d’un astre ponctuel vue à travers l’ouverture d’un télescope">
      <g><line x1="40" x2="440" y1="150" y2="150" stroke="#94a3b8"/><polyline points={courbe(240, 150, 120, 170)} fill="rgba(3,105,161,0.12)" stroke={BLEU} strokeWidth="2.6"/></g>
    </Cad>);
}
