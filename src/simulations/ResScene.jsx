import { useRef } from "react";
import * as M from "./resModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 343 : deux astres ponctuels, leur image à travers l’ouverture d’un télescope (taches de diffraction), profil d’intensité et critère de séparation.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', ORANGE = '#c2410c', NOIR = '#0f172a';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const geom = etroit => etroit ? { W: 420, fs: 12, fl: 13.5 } : { W: 800, fs: 13.5, fl: 15 };
const COUL = { separes: [VERT, 'séparées : on voit deux astres'], limite: [ORANGE, 'à la limite de séparation (critère de Rayleigh)'], confondus: [ROUGE, 'confondues : on ne voit qu’un astre'] };

export function SceneResolution({ D, lam, alpha, t = 0, etroit = false, onAlpha = null, montreCotes = true, montreStatut = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 330 : 380, cx = W / 2, th = M.thetaRes(lam, D);
  const half = Math.max(2.8 * th, 0.5 * alpha + 1.6 * th), ppr = (W / 2 - 30) / half;
  const ref = useRef(null), dep = useRef(false);
  const yS = 62, yI = 96, hI = 34, yb = H - 46, hg = etroit ? 120 : 150, echelle = hg / 2.0;
  const x = a => cx + a * ppr, Y = v => yb - Math.min(v, 2.05) * echelle;
  const bouge = e => { if (!onAlpha || !dep.current) return; const p = coordSvg(ref.current, e); onAlpha(Math.max(0.3e-6, Math.min(40e-6, Math.round(2 * (p.X - cx) / ppr * 1e7) / 1e7))); };
  const N = etroit ? 130 : 220, pts = Array.from({ length: N + 1 }, (_, k) => { const a = -half + 2 * half * k / N; return [a, M.intDeux(a, alpha, lam, D), M.intAiry(a - alpha / 2, lam, D), M.intAiry(a + alpha / 2, lam, D)]; });
  const poly = i => pts.map(p => `${x(p[0]).toFixed(1)},${Y(p[i]).toFixed(1)}`).join(' ');
  const [cs, ts] = COUL[M.statut(alpha, lam, D)];
  const cols = etroit ? 70 : 130, bw = (W - 40) / cols;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Deux astres vus à travers un télescope</text>
      {[-1, 1].map(s => <g key={s}><circle cx={x(s * alpha / 2)} cy={yS} r={4 + 1.5 * pulse} fill={s < 0 ? BLEU : ORANGE} opacity="0.25"/><circle cx={x(s * alpha / 2)} cy={yS} r="4.5" fill={s < 0 ? BLEU : ORANGE}/></g>)}
      <text x={x(-alpha / 2) - 8} y={yS + 4} textAnchor="end" fontSize={fs} fill={GRIS} {...HALO}>astre 1</text><text x={x(alpha / 2) + 18} y={yS + 4} fontSize={fs} fill={GRIS} {...HALO}>astre 2{onAlpha ? ' (glissez)' : ''}</text>
      <g className="xa-poignee" style={{ cursor: onAlpha ? 'grab' : 'default' }} onPointerDown={e => { if (!onAlpha) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={x(alpha / 2) - 24} y={yS - 24} width="48" height="48" fill="#fff" opacity="0.001"/>{onAlpha && <circle cx={x(alpha / 2)} cy={yS} r={etroit ? 10 : 8} fill="none" stroke={ORANGE} strokeWidth="2"/>}</g>
      <rect x={20} y={yI} width={W - 40} height={hI} fill="#020617" rx="4"/>
      {Array.from({ length: cols }, (_, k) => { const a = -half + 2 * half * (k + 0.5) / cols, b = Math.min(1, M.intDeux(a, alpha, lam, D) / 1.1) ** 0.7; return <rect key={k} x={20 + k * bw} y={yI} width={bw + 0.6} height={hI} fill={`rgb(${Math.round(255 * b)},${Math.round(245 * b)},${Math.round(225 * b)})`}/>; })}
      <text x={24} y={yI + hI + 14} fontSize={fs} fill={GRIS}>ce que l’on observe</text>
      <line x1={14} x2={W - 14} y1={yb} y2={yb} stroke="#94a3b8" strokeWidth="1.3"/>
      <polyline points={poly(2)} fill="none" stroke={BLEU} strokeWidth="1.6" strokeDasharray="5 3" opacity="0.8"/><polyline points={poly(3)} fill="none" stroke={ORANGE} strokeWidth="1.6" strokeDasharray="5 3" opacity="0.8"/>
      <polyline points={`${x(-half)},${yb} ${poly(1)} ${x(half)},${yb}`} fill="rgba(15,23,42,0.08)" stroke={NOIR} strokeWidth="2.6" strokeLinejoin="round"/>
      <text x={W - 14} y={yb + 18} textAnchor="end" fontSize={fs} fill={GRIS}>angle</text>
      {montreCotes && <g><line x1={x(0)} x2={x(th)} y1={yb + 14} y2={yb + 14} stroke={VERT} strokeWidth="2"/><line x1={x(th)} x2={x(th)} y1={yb + 8} y2={yb + 20} stroke={VERT} strokeWidth="2"/><text x={x(th) + 6} y={yb + 18} fontSize={fs} fontWeight="800" fill={VERT}>θ = {M.fr(th * 1e6, 1)} µrad</text>
        <line x1={x(-alpha / 2)} x2={x(alpha / 2)} y1={yb + 34} y2={yb + 34} stroke={ROUGE} strokeWidth="2"/><text x={x(alpha / 2) + 6} y={yb + 38} fontSize={fs} fontWeight="800" fill={ROUGE}>α = {M.fr(alpha * 1e6, 1)} µrad</text></g>}
      {montreStatut && <text x={W - 16} y={yI + hI + 14} textAnchor="end" fontSize={fl} fontWeight="800" fill={cs} {...HALO}>{ts}</text>}
    </svg>);
}
