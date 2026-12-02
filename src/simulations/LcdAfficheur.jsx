import * as M from "./lcdModele";

// Afficheur à sept segments : chaque segment est une zone avec ses électrodes ; un segment sous tension devient sombre
// (filtres croisés) ou clair (filtres parallèles). Les segments se cliquent ou s’activent au clavier.
const POS = { a: [70, 26, 'h'], g: [70, 106, 'h'], d: [70, 186, 'h'], f: [28, 66, 'v'], b: [112, 66, 'v'], e: [28, 146, 'v'], c: [112, 146, 'v'] };
function poly([cx, cy, o]) {
  const L = 72, h = 8, a = L / 2;
  return o === 'h' ? `${cx - a},${cy} ${cx - a + h},${cy - h} ${cx + a - h},${cy - h} ${cx + a},${cy} ${cx + a - h},${cy + h} ${cx - a + h},${cy + h}`
    : `${cx},${cy - a} ${cx + h},${cy - a + h} ${cx + h},${cy + a - h} ${cx},${cy + a} ${cx - h},${cy + a - h} ${cx - h},${cy - a + h}`;
}
export function Afficheur7({ actifs, onBascule = null, inverse = false, etiquettes = true, aria, taille = 210 }) {
  const fond = inverse ? '#0f172a' : '#fef3c7', encre = inverse ? '#fde68a' : '#1e293b', contour = inverse ? '#475569' : '#c9ae55', repos = inverse ? '#1a2540' : '#fde9a6', lettre = inverse ? '#94a3b8' : '#8a7020';
  return (
    <svg role="group" aria-label={aria} viewBox="0 0 140 212" width="100%" style={{ display: 'block', maxWidth: taille, margin: '0 auto', touchAction: 'manipulation' }}>
      <rect x="2" y="2" width="136" height="208" rx="14" fill={fond} stroke="#64748b" strokeWidth="2.5"/>
      {M.SEGMENTS.map(k => {
        const on = actifs.includes(k), [cx, cy] = POS[k], clic = onBascule ? () => onBascule(k) : undefined;
        return (
          <g key={k} role={onBascule ? 'button' : undefined} tabIndex={onBascule ? 0 : undefined} aria-pressed={onBascule ? on : undefined} aria-label={`segment ${k}${on ? ' sous tension' : ' sans tension'}`} style={{ cursor: onBascule ? 'pointer' : 'default' }}
            onClick={clic} onKeyDown={e => { if (onBascule && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); clic(); } }}>
            <polygon points={poly(POS[k])} fill="rgba(0,0,0,0.001)" stroke="rgba(0,0,0,0.001)" strokeWidth="14"/>
            <polygon points={poly(POS[k])} fill={on ? encre : repos} stroke={on ? encre : contour} strokeWidth="1.8" style={{ transition: 'fill 0.25s' }}/>
            {etiquettes && <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={on ? fond : lettre} style={{ pointerEvents: 'none' }}>{k}</text>}
          </g>);
      })}
    </svg>);
}
