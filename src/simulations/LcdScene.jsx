import { useRef } from "react";
import * as M from "./lcdModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 345 : coupe d’un point d’afficheur (rétroéclairage → polariseur → cellule de cristal liquide → analyseur → écran).
// Les petits traits jaunes montrent la direction de polarisation ; les bâtonnets violets sont les molécules du cristal liquide.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', OR = '#d97706', ORANGE = '#c2410c', VIOLET = '#7c3aed';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const GEOM = {
  large: { W: 800, H: 318, fs: 15, fl: 16, cy: 134, h: 62, xl: 38, xp: 168, xc1: 256, xc2: 468, xa: 556, xe: 700, L: 20, N: 7, rf: 17, ta: 20 },
  etroit: { W: 420, H: 330, fs: 12, fl: 13.5, cy: 132, h: 60, xl: 22, xp: 86, xc1: 122, xc2: 250, xa: 286, xe: 372, L: 15, N: 5, rf: 16, ta: 15 },
};
const dirVec = a => [Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)];
const NATIF = [0, 36, 72, 108, 144];

// Tronçon de faisceau : traits qui oscillent en avançant ; angleAt(x) donne la direction de polarisation (ou null : lumière naturelle).
function Troncon({ x0, x1, cy, I, angleAt, t, L }) {
  const traits = [], pas = 15, a0 = Math.sqrt(I);
  let i = 0;
  for (let x = x0; x <= x1; x += pas, i++) {
    const a = angleAt(x) === null ? NATIF[i % NATIF.length] : angleAt(x), A = a0 * L * Math.sin((x - x0) / 15 * 1.1 - t * 5), [dx, dy] = dirVec(a);
    if (Math.abs(A) > 0.8) traits.push(<line key={i} x1={x - dx * A} y1={cy - dy * A} x2={x + dx * A} y2={cy + dy * A} stroke={OR} strokeWidth="2.4" strokeLinecap="round" opacity="0.95"/>);
  }
  return <g>{I > 0.002 ? <rect x={x0} y={cy - 2} width={Math.max(0, x1 - x0)} height="4" rx="2" fill="#fde68a" opacity={0.3 + 0.6 * Math.sqrt(I)}/> : <line x1={x0} x2={x1} y1={cy} y2={cy} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 5"/>}{traits}</g>;
}

// Disque vu de face : rayures parallèles à l’axe (filtre) ou simple flèche double (direction de polarisation).
function Face({ x, y, r, angle, couleur, rayures = true, poignee, onDown }) {
  const [dx, dy] = dirVec(angle), traits = [];
  if (rayures) for (let k = -3; k <= 3; k++) { const o = k * r / 3.6, h = Math.sqrt(Math.max(0, r * r - o * o)) - 2; if (h > 3) traits.push(<line key={k} x1={x + o * -dy - dx * h} y1={y + o * dx - dy * h} x2={x + o * -dy + dx * h} y2={y + o * dx + dy * h} stroke={couleur} strokeWidth="1.6" opacity="0.7"/>); }
  const hx = x + dx * (r + 7), hy = y + dy * (r + 7);
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={rayures ? 'rgba(186,230,253,0.28)' : '#fff'} stroke={couleur} strokeWidth="2.2"/>
      {traits}
      <line x1={x - dx * (r - 2)} y1={y - dy * (r - 2)} x2={x + dx * (r - 2)} y2={y + dy * (r - 2)} stroke={rayures ? couleur : OR} strokeWidth={rayures ? 2.4 : 3.2} strokeLinecap="round"/>
      {poignee && <g className="xa-poignee" style={{ cursor: 'grab' }} onPointerDown={onDown}><circle cx={hx} cy={hy} r="18" fill="#fff" opacity="0.001"/><circle cx={hx} cy={hy} r="7.5" fill="#fff" stroke={ORANGE} strokeWidth="2.4"/></g>}
    </g>);
}

export function SceneLcd({ angleP, angleA, s = 0, cristal = true, t = 0, etroit = false, onAngleA = null, onAngleP = null, montreStatut = true, aria }) {
  const G = etroit ? GEOM.etroit : GEOM.large, { W, H, fs, fl, cy, h, xl, xp, xc1, xc2, xa, xe, L, N, rf } = G;
  const ref = useRef(null), dep = useRef(null);
  const rot = 90 * (1 - s), c = M.chaine({ angleP, angleA, rot, cristal }), xFace = k => ({ P: xp, S: (xc1 + xc2) / 2, A: xa })[k];
  const bouge = e => {
    if (!dep.current) return; const p = coordSvg(ref.current, e), yf = cy + h + 46;
    let a = Math.atan2(p.X - xFace(dep.current), -(p.Y - yf)) * 180 / Math.PI; a = M.mod180(Math.round(a));
    for (const v of [0, 45, 90, 135]) if (M.ecart(a, v) <= 2) a = v;
    (dep.current === 'P' ? onAngleP : onAngleA)(a);
  };
  const bas = (cle, f) => e => { if (!f) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = cle; bouge(e); };
  const rods = [];
  if (cristal) for (let k = 0; k < N; k++) {
    const x = xc1 + 24 + k * (xc2 - xc1 - 48) / (N - 1), phi = (angleP + 90 * k / (N - 1)) * Math.PI / 180, tilt = s * Math.PI / 2;
    const vx = L * Math.sin(tilt), vy = L * Math.cos(tilt) * Math.cos(phi);
    for (const dy of [-h * 0.62, 0, h * 0.62]) rods.push(<line key={`${k}${dy}`} x1={x - vx / 2} y1={cy + dy + vy / 2} x2={x + vx / 2} y2={cy + dy - vy / 2} stroke={VIOLET} strokeWidth={etroit ? 4.5 : 5.5} strokeLinecap="round" opacity="0.88"/>);
  }
  const lum = Math.min(1, 2 * c.I), yf = cy + h + 46;
  const aCell = x => angleP + (cristal ? rot * (x - xc1) / (xc2 - xc1) : 0);
  const txt = { claire: ['zone claire', VERT], sombre: ['zone sombre', ROUGE], intermediaire: ['zone grisée', OR] }[c.statut];
  const xs = cristal ? [xl + 20, xp - 6, xp + 8, xc1 - 6, xc2 + 6, xa - 6, xa + 8, xe - 22] : [xl + 20, xp - 6, xp + 8, xa - 6, xa + 8, xe - 22];
  const seg = cristal
    ? [[xs[0], xs[1], 1, () => null], [xs[2], xs[3], 0.5, () => angleP], [xc1 + 4, xc2 - 4, 0.5, aCell], [xs[4], xs[5], 0.5, () => c.sortie], [xs[6], xs[7], c.I, () => M.mod180(angleA)]]
    : [[xs[0], xs[1], 1, () => null], [xs[2], xs[3], 0.5, () => angleP], [xs[4], xs[5], c.I, () => M.mod180(angleA)]];
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block', touchAction: 'none' }} onPointerMove={bouge} onPointerUp={() => { dep.current = null; }} onPointerLeave={() => { dep.current = null; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Un point d’afficheur à cristaux liquides</text>
      {/* rétroéclairage */}
      <rect x={xl - 14} y={cy - h} width="28" height={2 * h} rx="6" fill="#fef3c7" stroke={OR} strokeWidth="2.2"/><circle cx={xl} cy={cy} r="8" fill="#fbbf24"/>
      <text x={6} y={cy - h - 8} textAnchor="start" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>{etroit ? 'lampe' : 'rétroéclairage'}</text>
      {/* faisceau */}
      {seg.map(([a, b, I, f], i) => b > a && <Troncon key={i} x0={a} x1={b} cy={cy} I={I} angleAt={f} t={t} L={etroit ? 14 : 20}/>)}
      {/* polariseur */}
      <rect x={xp - 7} y={cy - h} width="14" height={2 * h} rx="3" fill="rgba(186,230,253,0.6)" stroke={BLEU} strokeWidth="2.4"/>
      <text x={xp} y={cy - h - 8} textAnchor="middle" fontSize={fs} fontWeight="800" fill={BLEU} {...HALO}>polariseur</text>
      {/* cellule */}
      {cristal && <g>
        <rect x={xc1} y={cy - h} width={xc2 - xc1} height={2 * h} fill="rgba(237,233,254,0.55)" stroke="none"/>
        <rect x={xc1 - 6} y={cy - h} width="10" height={2 * h} rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8"/><rect x={xc2 - 4} y={cy - h} width="10" height={2 * h} rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8"/>
        <line x1={xc1 + 4} x2={xc1 + 4} y1={cy - h} y2={cy + h} stroke="#38bdf8" strokeWidth="2.6"/><line x1={xc2 - 4} x2={xc2 - 4} y1={cy - h} y2={cy + h} stroke="#38bdf8" strokeWidth="2.6"/>
        {s > 0.15 && [-0.62, 0, 0.62].map(r => <g key={r} opacity={Math.min(1, s * 1.3)}><line x1={xc1 + 9} x2={xc2 - 14} y1={cy + r * h + 12} y2={cy + r * h + 12} stroke={BLEU} strokeWidth="1.6" strokeDasharray="4 4"/><polygon points={`${xc2 - 9},${cy + r * h + 12} ${xc2 - 17},${cy + r * h + 8} ${xc2 - 17},${cy + r * h + 16}`} fill={BLEU}/></g>)}
        {rods}
        <text x={(xc1 + xc2) / 2} y={cy - h - 8} textAnchor="middle" fontSize={fs} fontWeight="800" fill={VIOLET} {...HALO}>cristal liquide</text>
        <text x={(xc1 + xc2) / 2} y={cy + h + 15} textAnchor="middle" fontSize={fs} fontWeight="700" fill={s > 0.5 ? BLEU : GRIS} {...HALO}>{s > 0.5 ? 'sous tension : champ électrique' : 'sans tension'}</text>
      </g>}
      {/* analyseur */}
      <rect x={xa - 7} y={cy - h} width="14" height={2 * h} rx="3" fill="rgba(187,247,208,0.6)" stroke={VERT} strokeWidth="2.4"/>
      <text x={xa} y={cy - h - 8} textAnchor="middle" fontSize={fs} fontWeight="800" fill={VERT} {...HALO}>analyseur</text>
      {/* écran */}
      <rect x={xe - 22} y={cy - 22} width="44" height="44" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="2.4"/>
      <rect x={xe - 20} y={cy - 20} width="40" height="40" rx="7" fill="#fef08a" opacity={c.I < 0.002 ? 0 : 0.1 + 0.9 * lum}/>
      <text x={xe} y={cy + 40} textAnchor="middle" fontSize={fs} fill={GRIS} {...HALO}>écran</text>
      {/* directions : filtres vus de face et direction après la cellule */}
      <Face x={xp} y={yf} r={rf} angle={angleP} couleur={BLEU} poignee={!!onAngleP} onDown={bas('P', onAngleP)}/>
      <text x={xp} y={yf + rf + 17} textAnchor="middle" fontSize={fs - 1} fill={GRIS} {...HALO}>axe à {Math.round(angleP)}°</text>
      {cristal && <g><Face x={(xc1 + xc2) / 2} y={yf} r={rf} angle={c.sortie} couleur="#94a3b8" rayures={false}/>
        <text x={(xc1 + xc2) / 2} y={yf + rf + 17} textAnchor="middle" fontSize={fs - 1} fill={GRIS} {...HALO}>{etroit ? 'sortie' : 'lumière sortant du cristal'} : {Math.round(c.sortie)}°</text></g>}
      {!cristal && <text x={(xc1 + xc2) / 2} y={yf + 4} textAnchor="middle" fontSize={fs} fill={GRIS} {...HALO}>pas de cristal entre les filtres</text>}
      <Face x={xa} y={yf} r={rf} angle={angleA} couleur={VERT} poignee={!!onAngleA} onDown={bas('A', onAngleA)}/>
      <text x={xa} y={yf + rf + 17} textAnchor="middle" fontSize={fs - 1} fill={GRIS} {...HALO}>axe à {Math.round(angleA)}°</text>
      {montreStatut && <text x={xe} y={yf + 4} textAnchor="middle" fontSize={fl} fontWeight="800" fill={txt[1]} {...HALO}>{txt[0]}</text>}
    </svg>);
}
