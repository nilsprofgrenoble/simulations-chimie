import { useRef } from "react";
import * as M from "./telModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 342 : télescope de Newton (miroir primaire, miroir plan à 45°, oculaire) avec le faisceau d’un objet à l’infini.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', ORANGE = '#c2410c', NOIR = '#0f172a', VIOLET = '#6d28d9';
const RAD = Math.PI / 180;
const geom = etroit => etroit ? { W: 420, fs: 12, fl: 13.5 } : { W: 800, fs: 13.5, fl: 15 };
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const svgBase = { background: '#f8fafc', overflow: 'hidden' };
const Fleche = ({ x, y0, y1, c, tr = false, w = 3 }) => (<g stroke={c} strokeWidth={w} strokeDasharray={tr ? '6 4' : undefined} fill="none" strokeLinecap="round"><line x1={x} y1={y0} x2={x} y2={y1}/><path d={`M${x - 6},${y1 + (y1 < y0 ? 10 : -10)} L${x},${y1} L${x + 6},${y1 + (y1 < y0 ? 10 : -10)}`}/></g>);
const Hache = ({ x, y, h = 30 }) => <g stroke="#94a3b8" strokeWidth="1">{Array.from({ length: Math.ceil(2 * h / 8) }, (_, k) => <line key={k} x1={x} y1={y - h + k * 8} x2={x + 9} y2={y - h + k * 8 + 8}/>)}</g>;
// point sur une polyligne à l’abscisse curviligne s
function surChemin(pts, s) {
  let acc = 0;
  for (let k = 1; k < pts.length; k++) { const seg = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (acc + seg >= s) { const u = (s - acc) / (seg || 1); return [pts[k - 1][0] + u * (pts[k][0] - pts[k - 1][0]), pts[k - 1][1] + u * (pts[k][1] - pts[k - 1][1])]; } acc += seg; }
  return pts[pts.length - 1];
}
const longueur = pts => pts.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : s), 0);
const Impulsion = ({ pts, t, dec = 0, c }) => { const L = longueur(pts), ph = ((t * 0.25 + dec) % 1.25); if (ph > 1) return null; const [x, y] = surChemin(pts, ph * L); return <circle cx={x} cy={y} r="4.5" fill={c} stroke="#fff" strokeWidth="1.2"/>; };


// ---- télescope de Newton : miroir primaire, miroir plan à 45°, oculaire ; faisceau d’un objet à l’infini (échelle des distances respectée, dessin vertical compris)
export function SceneNewton({ f1, f2, SH, HO, D = 200, t = 0, etroit = false, onHO = null, montreCotes = true, montreEtat = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 290 : 400, xS = W - (etroit ? 26 : 44), k = (xS - (etroit ? 22 : 48)) / 1080, yA = H - ((D / 2 + 22) * k + 38);
  const ref = useRef(null), dep = useRef(false);
  const xH = xS - SH * k, yO = yA - HO * k, A1 = f1 - SH, yA1 = yA - A1 * k, FK = f1 * k, SHK = SH * k;
  const bouge = e => { if (!onHO || !dep.current) return; const p = coordSvg(ref.current, e); onHO(Math.max(10, Math.min(A1 + 100, Math.round((yA - p.Y) / k)))); };
  const q = M.pOculaire(f1, SH, HO), invq = 1 / f2 - 1 / Math.max(q, 1), afocal = M.afocal(f1, f2, SH, HO);
  const hp = (D / 2) * 0.7 * k, Rr = 2 * f1 * k, dh = (D / 2) * k, fl2 = Rr - Math.sqrt(Rr * Rr - dh * dh);
  const rayons = [hp, 0, -hp].map((HK, n) => {
    const u = (SHK + HK) / (1 + HK / FK), xh = xS - u, yh = yA - HK * (1 - u / FK), xl = xh + (yh - yO) * HK / FK, z = xl - xH;
    const ey = 26;
    const pts = [[14, yA - HK], [xS, yA - HK], [xh, yh], [xl, yO], [xl + (-z * invq / k) * (yO - ey), ey]];
    return { HK, xh, yh, xl, pts, n };
  });
  const m = 30 * k + 7, qv = invq < -1e-9 ? Math.min(-1 / invq * k, 120) : 0;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ ...svgBase, maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Télescope de Newton</text>
      <rect x={xS - (f1 + 40) * k} y={yA - (D / 2 + 22) * k} width={(f1 + 40) * k} height={(D + 44) * k} rx="4" fill="#eef2f7" stroke="#cbd5e1" strokeDasharray="4 3"/>
      <line x1={14} x2={xS} y1={yA} y2={yA} stroke="#94a3b8" strokeWidth="1.3"/><line x1={xH} x2={xH} y1={yO - 10} y2={yA} stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="5 4"/>
      <path d={`M${xS - fl2},${yA - dh} A${Rr},${Rr} 0 0 1 ${xS - fl2},${yA + dh}`} fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round"/>
      <text x={xS - 8} y={yA + dh + 20} textAnchor="end" fontSize={fs} fontWeight="800" fill="#334155" {...HALO}>miroir primaire</text>
      {rayons.map(r => <g key={r.n}><line x1={r.pts[0][0]} y1={r.pts[0][1]} x2={xS} y2={r.pts[1][1]} stroke={BLEU} strokeWidth="2"/><line x1={xS} y1={r.pts[1][1]} x2={r.xh} y2={r.yh} stroke={BLEU} strokeWidth="2"/><line x1={r.xh} y1={r.yh} x2={r.xl} y2={yO} stroke={BLEU} strokeWidth="2"/><line x1={r.xl} y1={yO} x2={r.pts[4][0]} y2={r.pts[4][1]} stroke={ORANGE} strokeWidth="2"/>
        {qv > 0 && <line x1={r.xl} y1={yO} x2={xH} y2={yO + qv} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="5 4" opacity="0.7"/>}</g>)}
      <Impulsion pts={rayons[0].pts} t={t} c={ROUGE}/><Impulsion pts={rayons[1].pts} t={t} dec={0.15} c={ROUGE}/>
      <line x1={xH - m} y1={yA - m} x2={xH + m} y2={yA + m} stroke="#1e293b" strokeWidth="5" strokeLinecap="round"/>
      <text x={xH - m - 4} y={yA + m + 16} textAnchor="end" fontSize={fs} fontWeight="800" fill="#334155" {...HALO}>miroir plan</text>
      <circle cx={xH} cy={yA1} r="4.5" fill={ROUGE}/><text x={xH + 12} y={yA1 + 4} fontSize={fs} fontWeight="800" fill={ROUGE} {...HALO}>A₁B₁</text>
      <g className="xa-poignee" style={{ cursor: onHO ? 'grab' : 'default' }} onPointerDown={e => { if (!onHO) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={xH - 30} y={yO - 26} width="60" height="52" fill="#fff" opacity="0.001"/><ellipse cx={xH} cy={yO} rx="5" ry={etroit ? 15 : 19} fill="#bae6fd" stroke={BLEU} strokeWidth="2"/>
        {onHO && <circle cx={xH + 14} cy={yO} r={etroit ? 7 : 6} fill={ORANGE} stroke="#fff" strokeWidth="1.5"/>}</g>
      <text x={xH - 24} y={yO - 10} textAnchor="end" fontSize={fs} fontWeight="800" fill="#334155" {...HALO}>oculaire{onHO ? ' (glissez)' : ''}</text>
      <ellipse cx={xH} cy={26} rx="12" ry="7" fill="#fff" stroke="#334155" strokeWidth="1.6"/><circle cx={xH} cy={26} r="3.2" fill="#334155"/>
      {[['S', xS, yA, 8, 18], ['H', xH, yA, 12, 18], ['O', xH, yO, -14, 4]].map(([n, x, y, dx, dy]) => <text key={n} x={x + dx} y={y + dy} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#334155">{n}</text>)}
      {montreCotes && <g fontSize={fs} fill={GRIS}><line x1={xH} x2={xS} y1={yA + dh + 30} y2={yA + dh + 30} stroke={VERT} strokeWidth="1.8"/><text x={(xH + xS) / 2} y={yA + dh + 46} textAnchor="middle" fill={VERT} fontWeight="800">SH = {SH} mm</text>
        <line x1={xH - 26} x2={xH - 26} y1={yA} y2={yO} stroke={VERT} strokeWidth="1.8"/><text x={xH - 32} y={(yA + yO) / 2} textAnchor="end" fill={VERT} fontWeight="800">HO = {Math.round(HO)} mm</text></g>}
      {montreEtat && <text x={14} y={42} fontSize={fs} fontWeight="800" fill={afocal ? VERT : ORANGE}>{afocal ? 'faisceau parallèle en sortie : image à l’infini' : invq > 0 ? 'faisceau convergent en sortie : réglage à corriger' : 'faisceau divergent en sortie : réglage à corriger'}</text>}
    </svg>);
}
