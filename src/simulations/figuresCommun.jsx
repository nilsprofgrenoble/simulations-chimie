/* eslint-disable react-refresh/only-export-components */
// Outils de dessin communs aux schémas des questions en direct (voir DirectFigures.jsx et DirectFigures2.jsx)
export const EAU = '#cfe6fb', MUR = '#334155', TXT = '#0f172a', COTE = '#c2410c', GRIS = '#64748b';

// « _ » écrit un indice : V_E, A_{ei}, P_atm (le SVG n'a pas d'indice natif)
const avecIndices = t => {
  if (typeof t !== 'string' || !t.includes('_')) return t;
  return t.split(/(_\{[^}]*\}|_[A-Za-zÀ-ÿ0-9]+)/).map((m, k) => m.startsWith('_')
    ? <tspan key={k} baselineShift="sub" fontSize="0.72em">{m.replace(/^_\{?|\}$/g, '')}</tspan>
    : m);
};
export function Texte({ x, y, children, anchor = 'middle', c = TXT, taille = 15, gras = false }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={taille} fontWeight={gras ? 700 : 500} fill={c} style={{ fontFamily: 'inherit' }}>{avecIndices(children)}</text>;
}
// Flèche (simple ou double) : tête dessinée à la main, pour ne pas dépendre d'identifiants de marqueurs partagés
export function Fleche({ x1, y1, x2, y2, c = COTE, double = false, l = 9 }) {
  const a = Math.atan2(y2 - y1, x2 - x1), t = (x, y, ang) => `${x},${y} ${x - l * Math.cos(ang - 0.4)},${y - l * Math.sin(ang - 0.4)} ${x - l * Math.cos(ang + 0.4)},${y - l * Math.sin(ang + 0.4)}`;
  return (
    <g stroke={c} fill={c} strokeWidth="2.5" strokeLinecap="round">
      <line x1={double ? x1 + l * 0.7 * Math.cos(a) : x1} y1={double ? y1 + l * 0.7 * Math.sin(a) : y1} x2={x2 - l * 0.7 * Math.cos(a)} y2={y2 - l * 0.7 * Math.sin(a)} />
      <polygon points={t(x2, y2, a)} stroke="none" />
      {double && <polygon points={t(x1, y1, a + Math.PI)} stroke="none" />}
    </g>);
}
export const Point = ({ x, y }) => <circle cx={x} cy={y} r="5.5" fill={COTE} stroke="#fff" strokeWidth="1.5" />;
export const Paroi = ({ d }) => <path d={d} fill="none" stroke={MUR} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />;
export const Cadre = ({ largeur = 440, hauteur = 240, titre, children }) => (
  <svg viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label={titre} style={{ width: '100%', height: 'auto', display: 'block', maxHeight: 'var(--fig-hmax, none)' }}>
    <title>{titre}</title>{children}
  </svg>);


// Animation discrète : les mouvements s'arrêtent si l'élève ou l'enseignant a demandé moins d'animations
export const CSS_ANIM = '@media (prefers-reduced-motion: reduce) { .dfa { animation: none !important; } }';
