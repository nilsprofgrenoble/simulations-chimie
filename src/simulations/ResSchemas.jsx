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
// Schéma du 17 déc. 2026 (retour de Nils : « refaire un schéma qui aide vraiment ») : l'ouverture du télescope (diamètre D), la lumière d'une étoile (longueur d'onde λ),
// la tache de diffraction sur le détecteur et son rayon angulaire θ vu depuis l'ouverture. Neutre : aucune valeur, aucune formule (la formule est un indice à part).
function SchemaOuverture() {
  const A = { x: 150, y: 125 }, X = 430, k = 100 / 3.2; // abscisse de l'écran ; 100 px pour 3,2 θ
  const pts = Array.from({ length: 121 }, (_, i) => { const u = -3.2 + 6.4 * i / 120; return `${(X - 92 * M.intAiry(u * TH, 550, 0.2)).toFixed(1)},${(A.y + u * k).toFixed(1)}`; }).join(' ');
  const yz = A.y - k; // premier minimum (u = 1) : le bord de la tache
  const ang = Math.atan2(k, X - A.x), r = 78;
  return (
    <svg role="img" aria-label="Schéma : la lumière d’une étoile, de longueur d’onde lambda, traverse l’ouverture du télescope de diamètre D ; sur le détecteur elle forme une tache de diffraction dont le rayon angulaire theta est l’angle, vu depuis l’ouverture, entre le centre de la tache et son bord." viewBox="0 0 480 282" width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
      <defs>
        <marker id="resFl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={ORANGE}/></marker>
        <marker id="resFlV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={VERT}/></marker>
      </defs>
      <rect x="4" y="4" width="472" height="274" rx="14" fill="#f8fafc" stroke={K.clair}/>
      <line x1="24" x2={X} y1={A.y} y2={A.y} stroke="#94a3b8" strokeDasharray="5 4"/>
      {[85, 105, 125, 145, 165].map(y => <line key={y} x1="26" x2="140" y1={y} y2={y} stroke={ORANGE} strokeWidth="2" markerEnd="url(#resFl)"/>)}
      {t(84, 64, 'lumière de l’étoile', { fill: ORANGE, gras: true, size: 13 })}
      <line x1="150" x2="150" y1="30" y2="75" stroke={NOIR} strokeWidth="9" strokeLinecap="round"/><line x1="150" x2="150" y1="175" y2="220" stroke={NOIR} strokeWidth="9" strokeLinecap="round"/>
      {t(150, 20, 'ouverture du télescope', { gras: true, size: 13 })}
      <line x1="174" x2="174" y1="76" y2="174" stroke={VERT} strokeWidth="2.2" markerStart="url(#resFlV)" markerEnd="url(#resFlV)"/>{t(184, 108, 'D', { gras: true, fill: VERT, size: 18, a: 'start' })}
      <line x1={A.x} x2={X} y1={A.y} y2={yz} stroke={BLEU} strokeWidth="2"/>
      <path d={`M ${A.x + r} ${A.y} A ${r} ${r} 0 0 0 ${(A.x + r * Math.cos(ang)).toFixed(1)} ${(A.y - r * Math.sin(ang)).toFixed(1)}`} fill="none" stroke={BLEU} strokeWidth="2.4"/>
      {t(A.x + r + 12, A.y - 7, 'θ', { gras: true, fill: BLEU, size: 19, a: 'start' })}
      <line x1={X} x2={X} y1="30" y2="220" stroke={NOIR} strokeWidth="3"/>
      <polyline points={pts} fill="rgba(3,105,161,0.14)" stroke={BLEU} strokeWidth="2.4"/>
      <circle cx={X} cy={yz} r="3.6" fill={BLEU}/>
      {t(X - 70, 20, 'tache de diffraction', { gras: true, size: 13 })}{t(X - 70, 36, 'sur le détecteur', { size: 12, fill: K.gris })}
      {t(30, 240, 'D : diamètre de l’ouverture du télescope', { a: 'start', fill: VERT, gras: true, size: 13 })}
      {t(30, 258, 'θ : rayon angulaire de la tache, vu depuis l’ouverture', { a: 'start', fill: BLEU, gras: true, size: 13 })}
      {t(30, 275, 'λ : longueur d’onde de la lumière', { a: 'start', fill: ORANGE, gras: true, size: 13 })}
    </svg>);
}
export function ResSchema({ type2: type = 'airy' }) {
  if (type === 'deux') return (
    <Cad h={190} titre="Deux taches de diffraction voisines : leur recouvrement détermine si les deux astres sont séparés">
      <g><line x1="40" x2="440" y1="150" y2="150" stroke="#94a3b8"/><polyline points={courbe(240, 150, 110, 150, 1.3, 1)} fill="rgba(15,23,42,0.08)" stroke={NOIR} strokeWidth="2.4"/></g>
    </Cad>);
  return <SchemaOuverture/>;
}
