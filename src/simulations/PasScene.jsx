import * as M from "./pasModele";

// Scène de la simulation 348 : le laser frappe le disque (réseau de pas p) ; schéma « déplié » : les faisceaux d’ordre m arrivent sur l’écran placé à la distance D.
const GRIS = '#475569', MARINE = '#0f766e', VERT = '#15803d', ROUGE = '#be123c';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const couleurLaser = lam => (lam <= 470 ? '#6366f1' : lam <= 520 ? '#0ea5e9' : lam <= 620 ? '#f59e0b' : '#dc2626');

export function ScenePas({ lam, p, D, etroit = false, montreD = true, montreOrdres = true, aria }) {
  const W = etroit ? 420 : 800, H = etroit ? 420 : 380, cy = H / 2 + 8, x0 = etroit ? 54 : 90, fs = etroit ? 12 : 13.5;
  const mmax = M.ordresMax(lam, p), cl = couleurLaser(lam);
  const ymax = Math.max(M.yOrdre(mmax, lam, p, D), 1), k = Math.min(14, (H / 2 - 52) / ymax, ((etroit ? 230 : 430)) / D), xe = x0 + D * k;
  const orders = []; for (let m = -mmax; m <= mmax; m++) orders.push(m);
  const Y = m => cy - Math.sign(m) * M.yOrdre(Math.abs(m), lam, p, D) * k;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <text x={14} y={22} fontSize={etroit ? 13.5 : 15} fontWeight="800" fill={MARINE}>Le disque diffracte le laser comme un réseau</text>
      <line x1={14} x2={x0 - 6} y1={cy} y2={cy} stroke={cl} strokeWidth="3"/><polygon points={`${x0 - 6},${cy} ${x0 - 16},${cy - 5} ${x0 - 16},${cy + 5}`} fill={cl}/>
      <text x={14} y={cy - 12} fontSize={fs} fill={GRIS} {...HALO}>laser</text>
      <rect x={x0 - 5} y={cy - 40} width="10" height="80" rx="3" fill="#94a3b8"/><text x={x0} y={cy + 58} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS} {...HALO}>disque</text>
      {montreOrdres && orders.map(m => <line key={m} x1={x0} y1={cy} x2={xe} y2={Y(m)} stroke={cl} strokeWidth={m === 0 ? 2.8 : 2} opacity={m === 0 ? 1 : 0.85}/>)}
      <line x1={xe} x2={xe} y1={20 + 18} y2={H - 18} stroke="#334155" strokeWidth="3"/><text x={xe} y={36} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#334155" {...HALO}>écran</text>
      {orders.map(m => <g key={m}><circle cx={xe} cy={Y(m)} r={m === 0 ? 7 : 6} fill={cl} stroke="#fff" strokeWidth="1.6"/>{montreOrdres && <text x={xe + 12} y={Y(m) + 4} fontSize={fs} fill={GRIS} {...HALO}>{m === 0 ? 'ordre 0' : `ordre ${m > 0 ? '+' : '−'}${Math.abs(m)}`}</text>}</g>)}
      <line x1={x0} x2={xe} y1={H - 30} y2={H - 30} stroke={VERT} strokeWidth="2.4"/><line x1={x0} x2={x0} y1={H - 36} y2={H - 24} stroke={VERT} strokeWidth="2"/><line x1={xe} x2={xe} y1={H - 36} y2={H - 24} stroke={VERT} strokeWidth="2"/>
      <text x={(x0 + xe) / 2} y={H - 10} textAnchor="middle" fontSize={fs} fontWeight="800" fill={VERT} {...HALO}>D = {M.fr(D, 0)} cm</text>
      {montreD && mmax >= 1 && (() => { const bx = xe + (etroit ? 68 : 100); return <g><line x1={bx} x2={bx} y1={Y(1)} y2={Y(-1)} stroke={ROUGE} strokeWidth="2.4"/><line x1={bx - 5} x2={bx + 5} y1={Y(1)} y2={Y(1)} stroke={ROUGE} strokeWidth="2"/><line x1={bx - 5} x2={bx + 5} y1={Y(-1)} y2={Y(-1)} stroke={ROUGE} strokeWidth="2"/>
        <text x={bx} y={Y(1) - 9} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE} {...HALO}>d = {M.fr(M.espacement(lam, p, D), 1)} cm</text></g>; })()}
      <text x={14} y={cy + 18} fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>λ = {lam} nm</text>
    </svg>);
}
