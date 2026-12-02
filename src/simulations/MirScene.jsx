import { useRef } from "react";
import * as M from "./mirModele";
import { coordSvg } from "./exploAnim";

// Scènes de la simulation 341 : loi de la réflexion, image par un miroir plan, miroir sphérique concave (rayons et image), champ de vision d’un miroir plan.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', ORANGE = '#c2410c', NOIR = '#0f172a', VIOLET = '#6d28d9';
const RAD = Math.PI / 180;
const geom = etroit => etroit ? { W: 420, fs: 12, fl: 13.5 } : { W: 800, fs: 13.5, fl: 15 };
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
// prolonge un point (x, y) dans la direction (dx, dy) jusqu’au bord du cadre
function versBord(x, y, dx, dy, W, H, marge = 8) {
  let t = 1e9; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
  if (dx > 1e-9) t = Math.min(t, (W - marge - x) / dx); else if (dx < -1e-9) t = Math.min(t, (marge - x) / dx);
  if (dy > 1e-9) t = Math.min(t, (H - 30 - y) / dy); else if (dy < -1e-9) t = Math.min(t, (30 - y) / dy);
  return [x + dx * t, y + dy * t];
}

// ---- loi de la réflexion : rayon incident, normale, rayon réfléchi
export function SceneReflexion({ i, t = 0, etroit = false, onI = null, montreAngles = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 240 : 270, xp = W / 2, yp = H - 70, L = etroit ? 140 : 190, ref = useRef(null), dep = useRef(false);
  const sx = xp - L * Math.sin(i * RAD), sy = yp - L * Math.cos(i * RAD), rx = xp + L * Math.sin(i * RAD);
  const bouge = e => { if (!onI || !dep.current) return; const p = coordSvg(ref.current, e); onI(Math.max(5, Math.min(80, Math.round(Math.atan2(xp - p.X, yp - p.Y) / RAD)))); };
  const arc = (r, a0, a1) => `M${xp + r * Math.sin(a0 * RAD)},${yp - r * Math.cos(a0 * RAD)} A${r},${r} 0 0 ${a1 > a0 ? 1 : 0} ${xp + r * Math.sin(a1 * RAD)},${yp - r * Math.cos(a1 * RAD)}`;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ ...svgBase, maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Réflexion sur un miroir plan</text>
      <rect x={xp - (etroit ? 190 : 330)} y={yp} width={etroit ? 380 : 660} height="7" rx="3" fill="#cbd5e1" stroke="#64748b"/><Hache x={xp - (etroit ? 188 : 328)} y={yp + 14} h={0}/>
      <line x1={xp} y1={yp + 2} x2={xp} y2={yp - L - 20} stroke={GRIS} strokeWidth="1.6" strokeDasharray="5 4"/><text x={xp + 6} y={yp - L - 12} fontSize={fs} fill={GRIS}>normale N</text>
      <line x1={sx} y1={sy} x2={xp} y2={yp} stroke={ORANGE} strokeWidth="3"/><line x1={xp} y1={yp} x2={rx} y2={sy} stroke={VERT} strokeWidth="3"/>
      <Impulsion pts={[[sx, sy], [xp, yp], [rx, sy]]} t={t} c={ROUGE}/>
      {montreAngles && <g><path d={arc(46, 0, -i)} fill="none" stroke={ORANGE} strokeWidth="2"/><path d={arc(58, 0, i)} fill="none" stroke={VERT} strokeWidth="2"/>
        <text x={xp - 64 * Math.sin((i / 2) * RAD) - 14} y={yp - 64 * Math.cos((i / 2) * RAD)} fontSize={fl} fontWeight="800" fill={ORANGE}>i</text><text x={xp + 64 * Math.sin((i / 2) * RAD) + 6} y={yp - 64 * Math.cos((i / 2) * RAD)} fontSize={fl} fontWeight="800" fill={VERT}>r</text></g>}
      <text x={sx - 6} y={sy - 12} textAnchor="end" fontSize={fs} fontWeight="800" fill={ORANGE}>rayon incident</text><text x={rx + 6} y={sy - 12} fontSize={fs} fontWeight="800" fill={VERT}>rayon réfléchi</text>
      <g className="xa-poignee" style={{ cursor: onI ? 'grab' : 'default' }} onPointerDown={e => { if (!onI) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={sx - 24} y={sy - 24} width="48" height="48" fill="#fff" opacity="0.001"/><circle cx={sx} cy={sy} r={etroit ? 11 : 9} fill={ORANGE} stroke="#fff" strokeWidth="2"/></g>
      <text x={14} y={H - 14} fontSize={fl} fontWeight="800" fill="#334155">angle d’incidence i = {i}° {onI ? '(glissez le point orange)' : ''}</text>
    </svg>);
}

// ---- miroir plan : objet, image symétrique, rayons et prolongements
export function ScenePlan({ d, t = 0, etroit = false, onD = null, montreCotes = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 250 : 290, xm = W * (etroit ? 0.56 : 0.58), cy = H - 70, s = (xm - 40) / 135, ref = useRef(null), dep = useRef(false), hO = etroit ? 62 : 80;
  const xA = xm - d * s, xI = xm + d * s, yB = cy - hO, mh = etroit ? 120 : 150;
  const bouge = e => { if (!onD || !dep.current) return; const p = coordSvg(ref.current, e); onD(Math.max(20, Math.min(120, Math.round((xm - p.X) / s)))); };
  const hits = [cy - hO * 0.25, cy - hO * 1.9];
  const rayons = hits.map(yh => { const [ex, ey] = versBord(xm, yh, xm - xI, yh - yB, W, H); return { yh, ex, ey }; });
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ ...svgBase, maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Image d’un objet par un miroir plan</text>
      <line x1={14} x2={W - 14} y1={cy} y2={cy} stroke="#cbd5e1" strokeDasharray="4 4"/>
      <rect x={xm} y={cy - mh} width="7" height={mh + 40} rx="3" fill="#cbd5e1" stroke="#64748b"/><Hache x={xm + 7} y={cy - mh / 2 + 14} h={mh / 2 + 20}/>
      <Fleche x={xA} y0={cy} y1={yB} c={NOIR}/><text x={xA} y={cy + 18} textAnchor="middle" fontSize={fl} fontWeight="800" fill={NOIR}>A</text><text x={xA - 10} y={yB + 4} textAnchor="end" fontSize={fl} fontWeight="800" fill={NOIR}>B</text>
      <Fleche x={xI} y0={cy} y1={yB} c={VIOLET} tr/><text x={xI} y={cy + 18} textAnchor="middle" fontSize={fl} fontWeight="800" fill={VIOLET}>A′</text><text x={xI + 10} y={yB + 4} fontSize={fl} fontWeight="800" fill={VIOLET}>B′</text>
      {rayons.map((r, k) => <g key={k}>
        <line x1={xA} y1={yB} x2={xm} y2={r.yh} stroke={ORANGE} strokeWidth="2.4"/><line x1={xm} y1={r.yh} x2={r.ex} y2={r.ey} stroke={ORANGE} strokeWidth="2.4"/><line x1={xm} y1={r.yh} x2={xI} y2={yB} stroke={VIOLET} strokeWidth="1.8" strokeDasharray="6 4"/>
        <Impulsion pts={[[xA, yB], [xm, r.yh], [r.ex, r.ey]]} t={t} dec={k * 0.3} c={ROUGE}/></g>)}
      {montreCotes && <g><line x1={xA} x2={xm} y1={cy + 34} y2={cy + 34} stroke={GRIS}/><text x={(xA + xm) / 2} y={cy + 50} textAnchor="middle" fontSize={fs} fill={GRIS}>d = {d} cm</text><line x1={xm} x2={xI} y1={cy + 34} y2={cy + 34} stroke={VIOLET}/><text x={(xm + xI) / 2} y={cy + 50} textAnchor="middle" fontSize={fs} fill={VIOLET}>d = {d} cm</text></g>}
      <text x={xm - 8} y={32} textAnchor="end" fontSize={fs} fill={GRIS}>côté objet (lumière réelle)</text><text x={xm + 16} y={32} fontSize={fs} fill={VIOLET}>derrière le miroir : image virtuelle</text>
      <g className="xa-poignee" style={{ cursor: onD ? 'grab' : 'default' }} onPointerDown={e => { if (!onD) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={xA - 24} y={cy - 24} width="48" height="48" fill="#fff" opacity="0.001"/><circle cx={xA} cy={cy} r={etroit ? 11 : 8} fill={NOIR} stroke="#fff" strokeWidth="2"/></g>
    </svg>);
}

// ---- miroir sphérique concave : rayons particuliers et image (R, p en cm)
export function SceneConcave({ R, p, t = 0, etroit = false, onP = null, montreCotes = true, infini = false, angInf = 0, regle = false, cacheC = false, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 280 : 320, xS = W - (etroit ? 84 : 130), cy = H / 2 + 6, f = M.focale(R), hm = etroit ? 74 : 112, ref = useRef(null), dep = useRef(false), hO = etroit ? 34 : 46;
  const s = regle ? (xS - 50) / 85 : (xS - 50) / (5.4 * f), xF = xS - f * s, xC = xS - R * s, xB = xS - p * s, yB = cy - hO;
  const bouge = e => { if (!onP || !dep.current) return; const q = coordSvg(ref.current, e); onP(Math.max(Math.round(0.3 * f), Math.min(Math.round(3.6 * f), Math.round((xS - q.X) / s)))); };
  const arc = `M${xS - (R * s - Math.sqrt((R * s) ** 2 - hm ** 2))},${cy - hm} A${R * s},${R * s} 0 0 1 ${xS - (R * s - Math.sqrt((R * s) ** 2 - hm ** 2))},${cy + hm}`;
  const rayons = [];
  if (infini) {
    const a = angInf * RAD, hs = [-70, 0, 70].map(v => v * (etroit ? 0.7 : 1)), yF = cy + f * s * Math.tan(a);
    hs.forEach((dy, k) => { const yH = cy + dy; const x0 = 24, y0 = yH - (xS - x0) * Math.tan(a); const [ex, ey] = versBord(xS, yH, xF - xS, yF - yH, W, H); rayons.push({ c: [BLEU, VERT, ORANGE][k], pts: [[x0, y0], [xS, yH], [ex, ey]], haut: yH, fin: [xF, yF] }); });
  }
  let img = null, reels = [];
  if (!infini) {
    const pp = M.posImage(p, f), g = M.grandissement(p, f), loin = !isFinite(pp) || xS - pp * s < 24 || xS - pp * s > W - 16, virt = pp < 0;
    const xI = xS - pp * s;
    const yBp = cy + (cy - yB) * (pp / p);
    const defs = [];
    defs.push({ c: BLEU, yh: yB, dirx: xF - xS, diry: cy - yB, n: 'parallèle à l’axe' });
    { const den = xB - xC; if (Math.abs(den) > 1) { const yh = cy + (yB - cy) * (xS - xC) / den; if (Math.abs(yh - cy) <= hm) defs.push({ c: VERT, yh, dirx: -(xS - xB), diry: -(yh - yB), n: 'par C', retour: true }); } }
    { const den = xB - xF; if (Math.abs(den) > 1) { const yh = cy + (yB - cy) * (xS - xF) / den; if (Math.abs(yh - cy) <= hm) defs.push({ c: ORANGE, yh, dirx: -1, diry: 0, n: 'par F' }); } }
    if (defs.length < 3) defs.push({ c: GRIS, yh: cy, dirx: -(xS - xB), diry: (cy - yB), n: 'par S' });
    reels = defs.map(r => { const [ex, ey] = versBord(xS, r.yh, r.dirx, r.diry, W, H); return { ...r, ex, ey }; });
    img = { pp, g, loin, virt, xI, yBp };
  }
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ ...svgBase, maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Miroir sphérique concave</text>
      <line x1={14} x2={W - 8} y1={cy} y2={cy} stroke="#94a3b8" strokeWidth="1.4"/>
      <path d={arc} fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round"/><path d={arc} fill="none" stroke="#cbd5e1" strokeWidth="2" transform="translate(7 0)"/>
      {[['S', xS, '#334155'], ['F', xF, ORANGE], ['C', xC, VERT]].filter(([n]) => !(cacheC && n === 'C')).map(([n, x, c]) => <g key={n}><line x1={x} x2={x} y1={cy - 7} y2={cy + 7} stroke={c} strokeWidth="2.4"/><text x={x} y={cy + 24} textAnchor="middle" fontSize={fl} fontWeight="800" fill={c}>{n}</text></g>)}
      {regle && <g><line x1={xF} x2={xF} y1={cy + 28} y2={cy + 94} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.7"/><line x1={xS} x2={xS - 80 * s} y1={cy + 100} y2={cy + 100} stroke="#334155" strokeWidth="1.6"/>{Array.from({ length: 9 }, (_, k) => <g key={k}><line x1={xS - k * 10 * s} x2={xS - k * 10 * s} y1={cy + 94} y2={cy + 106} stroke="#334155" strokeWidth="1.4"/><text x={xS - k * 10 * s} y={cy + 122} textAnchor="middle" fontSize={fs - 1} fill="#334155">{k * 10}</text></g>)}<text x={xS - 80 * s - 4} y={cy + 104} textAnchor="end" fontSize={fs - 1} fill={GRIS}>cm</text></g>}
      {infini && rayons.map((r, k) => <g key={k}><line x1={r.pts[0][0]} y1={r.pts[0][1]} x2={xS} y2={r.haut} stroke={r.c} strokeWidth="2.2"/><line x1={xS} y1={r.haut} x2={r.pts[2][0]} y2={r.pts[2][1]} stroke={r.c} strokeWidth="2.2"/><Impulsion pts={r.pts} t={t} dec={k * 0.12} c={ROUGE}/></g>)}
      {infini && <g><circle cx={xF} cy={cy + f * s * Math.tan(angInf * RAD)} r="5.5" fill={ROUGE} stroke="#fff" strokeWidth="1.5"/><text x={14} y={H - 8} fontSize={fs} fontWeight="800" fill={ROUGE}>les rayons parallèles se croisent au foyer F</text></g>}
      {!infini && <g>
        {reels.map((r, k) => <g key={k}><line x1={xB} y1={yB} x2={xS} y2={r.yh} stroke={r.c} strokeWidth="2.2"/><line x1={xS} y1={r.yh} x2={r.ex} y2={r.ey} stroke={r.c} strokeWidth="2.2"/>
          {img.virt && !img.loin && <line x1={xS} y1={r.yh} x2={img.xI} y2={img.yBp} stroke={r.c} strokeWidth="1.6" strokeDasharray="6 4" opacity="0.8"/>}
          <Impulsion pts={[[xB, yB], [xS, r.yh], [r.ex, r.ey]]} t={t} dec={k * 0.2} c={ROUGE}/></g>)}
        <Fleche x={xB} y0={cy} y1={yB} c={NOIR}/><text x={xB} y={cy + 24} textAnchor="middle" fontSize={fl} fontWeight="800" fill={NOIR}>A</text><text x={xB - 10} y={yB + 4} textAnchor="end" fontSize={fl} fontWeight="800" fill={NOIR}>B</text>
        {!img.loin && <g><Fleche x={img.xI} y0={cy} y1={img.yBp} c={img.virt ? VIOLET : ROUGE} tr={img.virt} w={3.2}/><text x={img.xI} y={img.yBp > cy ? img.yBp + 20 : img.yBp - 10} textAnchor="middle" fontSize={fl} fontWeight="800" fill={img.virt ? VIOLET : ROUGE}>B′</text><text x={img.xI - 10} textAnchor="end" y={cy + (img.yBp > cy ? -8 : 20)} fontSize={fl} fontWeight="800" fill={img.virt ? VIOLET : ROUGE}>A′</text></g>}
        {img.loin && <text x={W / 2} y={H - 30} textAnchor="middle" fontSize={fl} fontWeight="800" fill={ROUGE}>{isFinite(img.pp) ? `image ${img.virt ? 'virtuelle' : 'réelle'} très éloignée (hors cadre)` : 'l’objet est au foyer : l’image est à l’infini (rayons réfléchis parallèles)'}</text>}
      </g>}
      {!infini && onP && <g className="xa-poignee" style={{ cursor: 'grab' }} onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={xB - 24} y={cy - 24} width="48" height="48" fill="#fff" opacity="0.001"/><circle cx={xB} cy={cy} r={etroit ? 11 : 8} fill={NOIR} stroke="#fff" strokeWidth="2"/></g>}
      {!infini && montreCotes && <text x={14} y={H - 10} fontSize={fs} fill={GRIS}>distance objet – miroir SA = {Math.round(p)} cm · f′ = {M.fr(f, 1)} cm · R = {M.fr(R, 0)} cm</text>}
    </svg>);
}

// ---- champ de vision d’un miroir plan (vue de dessus) : observateur à d, mur à e du miroir
export function SceneChamp({ w, d, e, t = 0, etroit = false, montreResultat = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 250 : 280, xm = etroit ? 150 : 250, ymid = H / 2 + 6, yLm = (w / 200) * (e + d / 100) / (d / 100), sc = Math.min((W - 30 - xm) / 3.8, 106 / Math.max(yLm, 0.1));           // 1 m = sc px
  const xo = xm + d / 100 * sc, xw = xm + e * sc, xe2 = xm - d / 100 * sc, hw = (w / 100) * sc / 2;
  const L = M.champPlan(w / 100, d / 100, e), yL = hw * (e + d / 100) / (d / 100);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ ...svgBase, maxWidth: etroit ? 460 : 860 }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Champ de vision d’un miroir plan (vue de dessus)</text>
      <rect x={xm - 3} y={ymid - hw} width="6" height={2 * hw} fill="#cbd5e1" stroke="#64748b"/>
      <rect x={xw - 3} y={ymid - 112} width="6" height="224" fill="#e2e8f0" stroke="#94a3b8"/><text x={xw} y={ymid + 128} textAnchor="middle" fontSize={fs} fill={GRIS}>mur</text>
      
      <circle cx={xo} cy={ymid} r="8" fill={NOIR}/><text x={xo} y={ymid + 28} textAnchor="middle" fontSize={fs} fontWeight="800" fill={NOIR}>œil E</text>
      <circle cx={xe2} cy={ymid} r="8" fill="none" stroke={VIOLET} strokeWidth="2" strokeDasharray="3 3"/><text x={xe2} y={ymid + 28} textAnchor="middle" fontSize={fs} fontWeight="800" fill={VIOLET}>E′</text>
      {[-1, 1].map(sg => <line key={sg} x1={xe2} y1={ymid} x2={xm} y2={ymid + sg * hw} stroke={VIOLET} strokeWidth="1.6" strokeDasharray="6 4"/>)}
      {[-1, 1].map(sg => { const yw = sg * yL; return <g key={'m' + sg}><line x1={xo} y1={ymid} x2={xm} y2={ymid + sg * hw} stroke={ORANGE} strokeWidth="2.4"/><line x1={xm} y1={ymid + sg * hw} x2={xw} y2={ymid + yw} stroke={ORANGE} strokeWidth="2.4"/><Impulsion pts={[[xo, ymid], [xm, ymid + sg * hw], [xw, ymid + yw]]} t={t} dec={sg > 0 ? 0 : 0.2} c={ROUGE}/></g>; })}
      <line x1={xw + 14} x2={xw + 14} y1={ymid - yL} y2={ymid + yL} stroke={ROUGE} strokeWidth="3"/>
      {montreResultat && <text x={xw + 20} y={ymid + 4} fontSize={fl} fontWeight="800" fill={ROUGE}>{M.fr(L, 2)} m</text>}
      <text x={xm + 2} y={ymid - hw - 8} textAnchor="end" fontSize={fs} fill={GRIS}>miroir {w} cm</text><text x={14} y={H - 12} fontSize={fs} fill={GRIS}>œil à d = {d} cm du miroir · mur à e = {M.fr(e, 1)} m du miroir</text>
    </svg>);
}
