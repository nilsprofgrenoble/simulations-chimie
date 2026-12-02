import { useRef } from "react";
import * as M from "./rflModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 334 : un faisceau (laser) arrive du milieu 1 (en haut) sur une interface plane avec le milieu 2 (en bas).
// La source se déplace sur un arc (poignée, souris, doigt, curseur) ; rayons réfléchi et réfracté se recalculent en direct.
// Les « photons » avancent à la célérité c/n : plus lentement et plus serrés dans un milieu d’indice plus grand, au même rythme de passage (la fréquence ne change pas).
// Intensités (opacité des rayons) : coefficients de Fresnel en lumière non polarisée, à titre indicatif.
const RAD = Math.PI / 180, ROUGE = '#dc2626', LASER = '#e11d48';
const geom = etroit => etroit
  ? { W: 420, H: 540, xI: 210, yI: 282, R: 178, Ra: 50, Rb: 56, Rl: 140, fs: 15, fl: 16 }
  : { W: 770, H: 440, xI: 385, yI: 228, R: 168, Ra: 58, Rb: 66, Rl: 128, fs: 16, fl: 17 };
const fond = n => 0.05 + 0.2 * (n - 1) / 1.42;
const op = f => 0.3 + 0.7 * Math.sqrt(Math.max(0, Math.min(1, f)));

export function SceneRfl({ n1, n2, nom1, nom2, i, t = 0, etroit = false, onDrag = null, rayonsAffiches = 'tous', marques = true, cacheRefracte = false, aria, iMax = 89 }) {
  const g = geom(etroit), { W, H, xI, yI, R, Ra, Rb, Rl, fs, fl } = g, svgRef = useRef(null);
  const o = M.rayons(n1, n2, i), s = Math.sin(i * RAD), c = Math.cos(i * RAD);
  const S = [xI - R * s, yI - R * c], Pr = [xI + R * s, yI - R * c];
  const rr = o.r == null ? null : o.r * RAD, Pt = rr == null ? null : [xI + R * Math.sin(rr), yI + R * Math.cos(rr)];
  const placer = ev => { const svg = svgRef.current; if (!svg || !onDrag) return; const p = coordSvg(svg, ev); const a = Math.atan2(xI - p.X, yI - p.Y) / RAD; onDrag(Math.max(0, Math.min(iMax, a))); };
  const rayon = (A, B, n, f, cle) => {
    const gap = 24 / n, v = 72 / n, d = `M${A[0].toFixed(1)},${A[1].toFixed(1)} L${B[0].toFixed(1)},${B[1].toFixed(1)}`;
    return (<g key={cle}>
      <path d={d} stroke={LASER} strokeWidth="3" strokeLinecap="round" opacity={0.5 * op(f)} fill="none"/>
      <path d={d} stroke={LASER} strokeWidth="7.5" strokeLinecap="round" fill="none" strokeDasharray={`0.1 ${gap.toFixed(2)}`} strokeDashoffset={(-v * t).toFixed(2)} opacity={op(f)}/>
    </g>);
  };
  const arcPath = (rad, a, haut, droite) => {
    const x0 = xI, y0 = haut ? yI - rad : yI + rad, x1 = xI + (droite ? 1 : -1) * rad * Math.sin(a * RAD), y1 = haut ? yI - rad * Math.cos(a * RAD) : yI + rad * Math.cos(a * RAD);
    const sweep = haut ? (droite ? 1 : 0) : (droite ? 0 : 1);
    return `M${x0},${y0} A${rad},${rad} 0 0 ${sweep} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  };
  const lab = (a, rad, haut, droite, txt, col) => { const m = a / 2 * RAD, x = xI + (droite ? 1 : -1) * (rad + 15) * Math.sin(m), y = (haut ? yI - (rad + 15) * Math.cos(m) : yI + (rad + 15) * Math.cos(m)) + 5; return <text x={x} y={y} textAnchor="middle" fontSize={fl} fontWeight="800" fill={col}>{txt}</text>; };
  const il = o.ilim, rl = o.rlim;
  const tailleArc = Math.max(i, 0.01);
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden', background: '#f8fafc', borderRadius: 12 }}>
      <rect x="0" y="0" width={W} height={yI} fill="#0ea5e9" opacity={fond(n1)}/>
      <rect x="0" y={yI} width={W} height={H - yI} fill="#0ea5e9" opacity={fond(n2)}/>
      <line x1="0" x2={W} y1={yI} y2={yI} stroke="#475569" strokeWidth="3"/>
      <line x1={xI} x2={xI} y1={yI - R - 22} y2={yI + R + 22} stroke="#334155" strokeWidth="1.8" strokeDasharray="6 5"/>
      <text x={xI + 8} y={yI - R - 26} fontSize={fs} fill="#334155">normale</text>
      <text x="12" y={fl + 8} fontSize={fl} fontWeight="800" fill="#334155">milieu 1 : {nom1} (n = {M.fr(n1, 2)})</text>
      <text x="12" y={H - 12} fontSize={fl} fontWeight="800" fill="#334155">milieu 2 : {nom2} (n′ = {M.fr(n2, 2)})</text>
      <circle cx={xI} cy={yI} r="4.5" fill="#0f172a"/><text x={xI - 10} y={yI + 18} textAnchor="end" fontSize={fs} fontWeight="800" fill="#0f172a">I</text>
      {marques && il != null && (() => {
        const x1 = xI - R * Math.sin(il * RAD), y1 = yI - R * Math.cos(il * RAD);
        return (<g>
          <path d={`M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 0 ${xI - R},${yI}`} fill="none" stroke={ROUGE} strokeWidth="9" opacity="0.28" strokeLinecap="round"/>
          <line x1={xI - (R - 12) * Math.sin(il * RAD)} y1={yI - (R - 12) * Math.cos(il * RAD)} x2={xI - (R + 12) * Math.sin(il * RAD)} y2={yI - (R + 12) * Math.cos(il * RAD)} stroke={ROUGE} strokeWidth="3"/>
          <text x={xI - (R + 20) * Math.sin(il * RAD)} y={yI - (R + 20) * Math.cos(il * RAD) - 4} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE}>i lim</text>
          <text x={xI - R * 0.62} y={yI - 10} textAnchor="middle" fontSize={fs - 1} fontWeight="700" fill={ROUGE}>{etroit ? 'tout réfléchi' : 'zone de réflexion totale'}</text>
        </g>);
      })()}
      {marques && rl != null && (() => {
        const x1 = xI + Rl * Math.sin(rl * RAD), y1 = yI + Rl * Math.cos(rl * RAD);
        return (<g>
          <path d={`M${x1.toFixed(1)},${y1.toFixed(1)} A${Rl},${Rl} 0 0 0 ${xI + Rl},${yI}`} fill="none" stroke="#64748b" strokeWidth="9" opacity="0.3" strokeLinecap="round"/>
          <line x1={xI + (Rl - 12) * Math.sin(rl * RAD)} y1={yI + (Rl - 12) * Math.cos(rl * RAD)} x2={xI + (Rl + 12) * Math.sin(rl * RAD)} y2={yI + (Rl + 12) * Math.cos(rl * RAD)} stroke="#334155" strokeWidth="3"/>
          <text x={xI + (Rl + 22) * Math.sin(rl * RAD) + 4} y={yI + (Rl + 22) * Math.cos(rl * RAD) + 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#334155">r lim</text>
          <text x={xI + Rl * 0.62} y={yI + 22} textAnchor="middle" fontSize={fs - 1} fontWeight="700" fill="#475569">{etroit ? 'jamais atteint' : 'angles jamais atteints'}</text>
        </g>);
      })()}
      {rayon(S, [xI, yI], n1, 1, 'inc')}
      {rayonsAffiches === 'tous' && rayon([xI, yI], Pr, n1, o.R, 'ref')}
      {rayonsAffiches === 'tous' && !cacheRefracte && Pt && rayon([xI, yI], Pt, n2, o.T, 'rfr')}
      {rayonsAffiches === 'tous' && !cacheRefracte && o.total && <text x={xI + 14} y={yI + 30} fontSize={fl} fontWeight="800" fill={ROUGE}>{etroit ? 'pas de rayon réfracté' : 'aucun rayon réfracté'}</text>}
      {rayonsAffiches === 'incident' && <g><text x={xI + 0.55 * R * Math.sin(i * RAD) + 6} y={yI - R * 0.55 * Math.cos(i * RAD)} fontSize={fl + 8} fontWeight="800" fill="#475569">?</text><text x={xI + 10} y={yI + R * 0.55} fontSize={fl + 8} fontWeight="800" fill="#475569">?</text></g>}
      {rayonsAffiches === 'tous' && i > 0.5 && <g>
        <path d={arcPath(Ra, tailleArc, true, false)} fill="none" stroke="#0f172a" strokeWidth="2"/>{lab(tailleArc, Ra, true, false, 'i', '#0f172a')}
        <path d={arcPath(Ra, tailleArc, true, true)} fill="none" stroke="#0f172a" strokeWidth="2" opacity="0.7"/>{lab(tailleArc, Ra, true, true, 'i′', '#0f172a')}
        {o.r != null && !cacheRefracte && <g><path d={arcPath(Rb, o.r, false, true)} fill="none" stroke="#0f172a" strokeWidth="2"/>{lab(o.r, Rb, false, true, 'r', '#0f172a')}</g>}
      </g>}
      {rayonsAffiches === 'incident' && i > 0.5 && <g><path d={arcPath(Ra, tailleArc, true, false)} fill="none" stroke="#0f172a" strokeWidth="2"/>{lab(tailleArc, Ra, true, false, 'i', '#0f172a')}</g>}
      <g transform={`translate(${S[0].toFixed(1)} ${S[1].toFixed(1)}) rotate(${(Math.atan2(yI - S[1], xI - S[0]) / RAD).toFixed(1)})`}>
        <rect x="-26" y="-8" width="30" height="16" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="1.6"/><circle cx="4" cy="0" r="4" fill={LASER}/>
      </g>
      <circle cx={S[0]} cy={S[1]} r="26" fill="#fde047" opacity={onDrag ? 0.38 : 0} className="xa-poignee" style={{ cursor: onDrag ? 'grab' : 'default', touchAction: 'none' }} onPointerDown={e => { if (!onDrag) return; e.currentTarget.setPointerCapture(e.pointerId); placer(e); }} onPointerMove={e => { if (e.buttons) placer(e); }}/>
    </svg>);
}
