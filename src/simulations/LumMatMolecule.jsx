// Molécule d'eau animée de la simulation 300 : ce que fait un photon absorbé selon le type de transition.
// Schématique : les mouvements réels sont des millions de fois plus rapides ; seule la nature du mouvement compte.
import { K, svgStyle } from "./schemaOutils";

const PERIODE = 4.8;            // durée d'un cycle (s à vitesse ×1) : arrivée du photon (0–1,1 s) puis effet sur la molécule
const T_ABS = 1.1;              // instant d'absorption
const COUL = { el: K.el, vib: K.vib, rot: K.rot };
const LEG = {
  el: 'Transition électronique : un électron passe sur un niveau plus haut, le nuage électronique s’étend et la molécule, « excitée », se met à briller.',
  vib: 'Transition vibrationnelle : les atomes oscillent autour de leur position, les liaisons O–H s’allongent et se raccourcissent.',
  rot: 'Transition rotationnelle : la molécule tourne sur elle-même, sans que ses liaisons ne changent.',
  aucune: 'Ce photon n’a pas l’énergie d’une transition de cette molécule (schématique) : il la traverse sans être absorbé.',
};
export function LegendeMolecule({ type = null }) { return <div style={{ fontSize: 13, color: K.txt, lineHeight: 1.5, marginTop: 6 }}>{LEG[type ?? 'aucune']}</div>; }

// type : 'el' | 'vib' | 'rot' | null ; t : temps de lecture en s (null = molécule au repos)
export function MoleculeEau({ type = null, t = null, lam = 550 }) {
  const cx = 150, cy = 70, L0 = 50, a = 52.25 * Math.PI / 180;
  const tc = t == null ? null : t % PERIODE, apres = tc != null && tc >= T_ABS ? tc - T_ABS : null;
  const rampe = apres == null ? 0 : Math.min(1, apres / 0.4);
  let L = L0, rot = 0;
  if (type === 'vib' && apres != null) L = L0 * (1 + 0.26 * rampe * Math.sin(apres * 2 * Math.PI * 2.2));
  if (type === 'rot' && apres != null) rot = apres * 150;
  const H1 = [-Math.sin(a) * L, Math.cos(a) * L], H2 = [Math.sin(a) * L, Math.cos(a) * L];
  const exc = type === 'el' && apres != null, pulse = exc ? 0.75 + 0.25 * Math.sin(apres * 6) : 0;
  const nuage = exc ? 46 + 14 * rampe : 46;
  // onde incidente : un train d'ondes qui avance vers la molécule puis est absorbé ; la longueur d'onde dessinée suit λ (échelle log)
  const pf = tc != null && tc < T_ABS && type ? tc / T_ABS : null;
  const front = pf == null ? null : 8 + (cx - nuage - 6 - 8) * pf, lv = 9 + 30 * (Math.log10(Math.max(100, Math.min(1e7, lam))) - 2) / 5;
  const col = type ? COUL[type] : K.gris;
  return (
    <svg role="img" aria-label={`Molécule d'eau : ${LEG[type ?? 'aucune']}`} viewBox="0 0 300 168" width="100%" style={{ ...svgStyle, maxWidth: 340, background: '#fff', border: `1px solid ${K.clair}`, borderRadius: 10 }}>
      <defs>
        <filter id="lm-halo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
        <radialGradient id="lm-nuage"><stop offset="0" stopColor={K.el} stopOpacity="0.05"/><stop offset="1" stopColor={K.el} stopOpacity="0.35"/></radialGradient>
      </defs>
      {exc && <circle cx={cx} cy={cy + 14} r={nuage + 9} fill="#fde047" opacity={0.7 * pulse * rampe} filter="url(#lm-halo)"/>}
      <circle cx={cx} cy={cy + 14} r={nuage} fill="url(#lm-nuage)" stroke={K.el} strokeWidth={exc ? 2 : 1} strokeDasharray="4 4" opacity={exc ? 1 : 0.35}/>
      <g transform={`translate(${cx} ${cy}) rotate(${rot.toFixed(1)})`}>
        <line x1="0" y1="0" x2={H1[0]} y2={H1[1]} stroke="#0f172a" strokeWidth="4" strokeLinecap="round"/><line x1="0" y1="0" x2={H2[0]} y2={H2[1]} stroke="#0f172a" strokeWidth="4" strokeLinecap="round"/>
        <circle cx={H1[0]} cy={H1[1]} r="11" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1.8"/><text x={H1[0]} y={H1[1] + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">H</text>
        <circle cx={H2[0]} cy={H2[1]} r="11" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1.8"/><text x={H2[0]} y={H2[1] + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">H</text>
        <circle cx="0" cy="0" r="17" fill={exc ? '#fecaca' : '#fca5a5'} stroke="#0f172a" strokeWidth="1.8"/><text x="0" y="5.5" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">O</text>
      </g>
      {type === 'rot' && apres != null && <path d={`M ${cx + 58} ${cy - 8} A 58 58 0 0 0 ${cx + 10} ${cy - 57}`} fill="none" stroke={K.rot} strokeWidth="3" markerEnd="url(#lm-pt)" opacity={rampe}/>}
      {type === 'rot' && <defs><marker id="lm-pt" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={K.rot}/></marker></defs>}
      {front != null && (() => { const x0 = Math.max(6, front - 100), pts = []; for (let x = x0; x <= front; x += 2) { const e = Math.min(1, (x - x0) / 40) * (x > front - 6 ? (front - x) / 6 : 1); pts.push(`${x.toFixed(1)},${(cy - 15 * e * Math.sin(2 * Math.PI * (x - front) / lv)).toFixed(1)}`); }
        return <g><polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><circle cx={front} cy={cy} r="3.5" fill={col}/></g>; })()}
      <text x="150" y="162" textAnchor="middle" fontSize="10" fill={K.gris}>schéma qualitatif (mouvements réels bien plus rapides)</text>
    </svg>);
}
