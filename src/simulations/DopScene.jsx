import { useRef } from "react";
import * as M from "./dopModele";
import { coordSvg } from "./exploAnim";

// Scènes de la simulation 346 : coupe d’une piste avec deux faisceaux réfléchis et leur somme (SceneInterf), puis lecture d’une piste de creux et de plats (SceneLecture).
const BLEU = '#2563eb', ORANGE = '#ea580c', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', MARINE = '#0369a1';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const couleurLaser = lam => (lam <= 470 ? '#6366f1' : lam <= 520 ? '#0ea5e9' : lam <= 620 ? '#f59e0b' : '#dc2626');
const ECH = 0.4, Y0 = 200;                       // px par nm, niveau du plat

export function SceneInterf({ lam, n, p, t = 0, etroit = false, onP = null, montreStatut = true, montreCote = true, aria }) {
  const ref = useRef(null), glisse = useRef(false);
  const W = etroit ? 420 : 800, H = etroit ? 556 : 330, fs = etroit ? 12 : 13.5, fl = etroit ? 13.5 : 15;
  const ox = etroit ? 14 : 430, oy = etroit ? 318 : 0, lw = etroit ? 392 : 350;
  const Y1 = Y0 + p * ECH, dphi = M.phase(lam, n, p), I = M.intensiteBord(lam, n, p), st = M.statut(I), cl = couleurLaser(lam);
  const bouge = e => { if (!glisse.current || !onP) return; const q = coordSvg(ref.current, e); onP(Math.max(0, Math.min(200, Math.round((q.Y - Y0) / ECH)))); };
  const lpx = 70, A = 18, w = 2 * Math.PI * 1.3, base = (i, y) => { const pts = []; for (let x = 0; x <= lw; x += 4) pts.push(`${ox + x},${y - i(x)}`); return pts.join(' '); };
  const o1 = x => A * Math.sin(2 * Math.PI * x / lpx - w * t), o2 = x => A * Math.sin(2 * Math.PI * x / lpx - w * t - dphi), os = x => o1(x) + o2(x);
  const yw = etroit ? [oy + 36, oy + 92, oy + 174] : [108, 176, 262];
  const txt = { forte: ['en phase : interférence constructive, signal fort', VERT], faible: ['en opposition : interférence destructive, signal faible', ROUGE], moyenne: ['signal intermédiaire', '#b45309'] }[st];
  const profil = `M 24,${Y0} L 200,${Y0} L 200,${Y1} L 330,${Y1} L 330,${Y0} L 386,${Y0}`;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block', touchAction: 'none' }} onPointerMove={bouge} onPointerUp={() => { glisse.current = false; }} onPointerLeave={() => { glisse.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={MARINE}>Le spot laser, à cheval sur le bord d’un creux</text>
      {/* milieu d’indice n et couche réfléchissante */}
      <path d={`${profil} L 386,96 L 24,96 Z`} fill="rgba(125,211,252,0.28)" stroke="none"/>
      <line x1="24" x2="386" y1="96" y2="96" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="5 4"/>
      <path d={profil} fill="none" stroke="#94a3b8" strokeWidth="9" strokeLinejoin="round"/><path d={profil} fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinejoin="round"/>
      <text x={30} y={118} fontSize={fs} fontWeight="700" fill={MARINE} {...HALO}>milieu d’indice n = {M.fr(n, 2)}</text>
      <text x={etroit ? 90 : 100} y={Y0 + 28} fontSize={fs} fill={GRIS} {...HALO}>plat</text><text x={265} y={Math.max(Y1 + 28, Y0 + 28)} textAnchor="middle" fontSize={fs} fill={GRIS} {...HALO}>creux</text>
      {/* faisceaux : un sur le plat (bleu), un au fond du creux (orange) */}
      <rect x="170" y="40" width="60" height="56" fill={cl} opacity="0.22"/>
      {[[185, BLEU, Y0], [215, ORANGE, Y1]].map(([x, c, y]) => <g key={x}>
        <line x1={x} x2={x} y1="44" y2={y} stroke={c} strokeWidth="3"/><polygon points={`${x},${y} ${x - 5},${y - 9} ${x + 5},${y - 9}`} fill={c}/>
        <line x1={x + 9} x2={x + 9} y1={y} y2="44" stroke={c} strokeWidth="3" strokeDasharray="1 0"/><polygon points={`${x + 9},44 ${x + 4},53 ${x + 14},53`} fill={c}/></g>)}
      <text x={150} y={62} textAnchor="end" fontSize={fs} fontWeight="800" fill={BLEU} {...HALO}>faisceau 1</text><text x={250} y={62} fontSize={fs} fontWeight="800" fill={ORANGE} {...HALO}>faisceau 2</text>
      <text x={200} y={38} textAnchor="middle" fontSize={fs - 1} fill={GRIS} {...HALO}>laser λ = {lam} nm</text>
      {montreCote && p > 6 && <g><line x1="346" x2="346" y1={Y0} y2={Y1} stroke={VERT} strokeWidth="2"/><line x1="340" x2="352" y1={Y0} y2={Y0} stroke={VERT} strokeWidth="2"/><line x1="340" x2="352" y1={Y1} y2={Y1} stroke={VERT} strokeWidth="2"/>
        <text x="358" y={(Y0 + Y1) / 2 + 5} fontSize={fs + 1} fontWeight="800" fill={VERT} {...HALO}>p</text></g>}
      {onP && <g className="xa-poignee" style={{ cursor: 'ns-resize' }} onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); glisse.current = true; bouge(e); }}><circle cx={265} cy={Y1} r="20" fill="#fff" opacity="0.001"/><circle cx={265} cy={Y1} r="8" fill="#fff" stroke="#c2410c" strokeWidth="2.4"/></g>}
      {/* ondes */}
      <line x1={ox} x2={ox + lw} y1={yw[0]} y2={yw[0]} stroke="#e2e8f0"/><line x1={ox} x2={ox + lw} y1={yw[1]} y2={yw[1]} stroke="#e2e8f0"/><line x1={ox} x2={ox + lw} y1={yw[2]} y2={yw[2]} stroke="#cbd5e1"/>
      <polyline points={base(o1, yw[0])} fill="none" stroke={BLEU} strokeWidth="2.6"/><polyline points={base(o2, yw[1])} fill="none" stroke={ORANGE} strokeWidth="2.6"/><polyline points={base(os, yw[2])} fill="none" stroke="#0f172a" strokeWidth="3.2"/>
      <text x={ox} y={yw[0] - 28} fontSize={fs} fontWeight="700" fill={BLEU} {...HALO}>onde 1 : réfléchie sur le plat</text><text x={ox} y={yw[1] - 28} fontSize={fs} fontWeight="700" fill={ORANGE} {...HALO}>onde 2 : réfléchie au fond du creux</text>
      <text x={ox} y={yw[2] - 44} fontSize={fs} fontWeight="800" fill="#0f172a" {...HALO}>somme : ce que reçoit le détecteur</text>
      {montreStatut && <text x={etroit ? W / 2 : ox + lw / 2} y={etroit ? H - 12 : H - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={txt[1]} {...HALO}>{txt[0]}</text>}
    </svg>);
}

// Lecture d’une piste : bande de plats et de creux, spot qui avance, signal reçu, bits lus.
export function SceneLecture({ niv, pos, lam, n, p, etroit = false, montreSignal = true, montreBits = true, tout = false, aria }) {
  const N = niv.length, W = etroit ? 420 : 800, fs = etroit ? 12 : 13.5, fl = etroit ? 13.5 : 15;
  const x0 = etroit ? 18 : 40, w = (W - 2 * x0) / N, X = c => x0 + c * w, r = 0.4, ph = etroit ? 62 : 80, yt = 54, ys = yt + ph + 40, hs = etroit ? 56 : 64, yb = ys + hs + 34;
  const I = c => M.intensiteSpot(M.fractionCreux(niv, c, r), lam, n, p);
  const H = montreBits ? yb + 40 : montreSignal ? ys + hs + 18 : yt + ph + 18, bits = M.bitsDe(niv), cur = Math.max(r, Math.min(N - r, pos)), pts = [];
  for (let c = r; c <= (tout ? N - r : cur) + 1e-9; c += 0.04) pts.push(`${X(c).toFixed(1)},${(ys + hs - hs * I(c)).toFixed(1)}`);
  const runs = []; niv.forEach((v, i) => { if (v) { if (runs.length && runs[runs.length - 1][1] === i) runs[runs.length - 1][1] = i + 1; else runs.push([i, i + 1]); } });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={MARINE}>La piste vue de dessus : des plats et des creux</text>
      <rect x={x0} y={yt} width={N * w} height={ph} rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.6"/>
      {runs.map(([a, b]) => <rect key={a} x={X(a) + 2} y={yt + 8} width={(b - a) * w - 4} height={ph - 16} rx="10" fill="#475569"/>)}
      {niv.map((v, i) => <text key={i} x={X(i + 0.5)} y={yt + ph / 2 + 5} textAnchor="middle" fontSize={fs - 1} fontWeight="700" fill={v ? '#e2e8f0' : '#64748b'}>{v ? 'creux' : 'plat'}</text>)}
      <circle cx={X(cur)} cy={yt + ph / 2} r={r * w} fill="rgba(220,38,38,0.28)" stroke="#dc2626" strokeWidth="2.4"/>
      <text x={X(cur)} y={yt - 8} textAnchor="middle" fontSize={fs - 1} fontWeight="800" fill="#dc2626" {...HALO}>spot laser</text>
      {montreSignal && <g>
        <line x1={x0} x2={x0 + N * w} y1={ys + hs} y2={ys + hs} stroke="#94a3b8"/><line x1={x0} x2={x0} y1={ys - 4} y2={ys + hs} stroke="#94a3b8"/>
        <text x={x0 + 6} y={ys - 8} fontSize={fs - 1} fill={GRIS} fontWeight="700">signal reçu par le détecteur</text>
        <line x1={x0} x2={x0 + N * w} y1={ys + hs / 2} y2={ys + hs / 2} stroke="#cbd5e1" strokeDasharray="4 4"/>
        {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke="#0f172a" strokeWidth="2.8"/>}
        <circle cx={X(cur)} cy={ys + hs - hs * I(cur)} r="5" fill="#dc2626"/></g>}
      {montreBits && <g>
        <text x={x0} y={yb - 6} fontSize={fs - 1} fill={GRIS} fontWeight="700">bits lus</text>
        {bits.map((b, i) => { const xb = X(i + 1), vu = tout || cur >= i + 1; return vu ? <g key={i}><line x1={xb} x2={xb} y1={yt + ph} y2={yb + 8} stroke="#cbd5e1" strokeDasharray="2 4"/><text x={xb} y={yb + 26} textAnchor="middle" fontSize={fl + 6} fontWeight="800" fill={b ? ROUGE : VERT}>{b}</text></g> : null; })}</g>}
    </svg>);
}
