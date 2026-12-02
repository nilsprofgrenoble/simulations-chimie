import { useRef } from "react";
import * as M from "./fibModele";
import { coordSvg } from "./exploAnim";

// Scènes de la simulation 340 : rayon dans une fibre à saut d’indice (guidage, cône d’acceptance) et élargissement d’un train d’impulsions.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', ORANGE = '#c2410c', NOIR = '#0f172a';
const RAD = Math.PI / 180;
const geom = etroit => etroit ? { W: 420, fs: 12, fl: 13.5 } : { W: 800, fs: 13.5, fl: 15 };

// ---- coupe longitudinale d’une fibre (cœur très élargi, angles respectés) ; le rayon se guide ou s’échappe dans la gaine
export function SceneFibre({ alpha, nc, ng, t = 0, etroit = false, onAlpha = null, montreCone = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 220 : 236, xF = etroit ? 120 : 190, x1 = W - (etroit ? 14 : 24), cy = H / 2 - 8, hc = etroit ? 16 : 20, hg = hc + (etroit ? 16 : 20), svgRef = useRef(null), dep = useRef(false);
  const guide = M.estGuide(alpha, nc, ng), r = M.refractionEntree(alpha, nc) * RAD, amax = M.alphaMax(nc, ng);
  const d0 = etroit ? 100 : 150, hx = xF - d0 * Math.cos(alpha * RAD), hy = cy + d0 * Math.sin(alpha * RAD);
  // trajet dans le cœur (angle avec l’axe : r), en remontant puis en zigzaguant
  const pts = [[xF, cy]]; let x = xF, y = cy, dir = -1, perdu = null; const tr = Math.tan(Math.max(r, 1e-4));
  for (let k = 0; k < 40 && x < x1; k++) {
    const yMur = cy + dir * hc, dx = Math.abs(yMur - y) / tr;
    if (x + dx >= x1) { pts.push([x1, y + dir * (x1 - x) * tr]); x = x1; break; }
    x += dx; y = yMur; pts.push([x, y]);
    if (!guide) { perdu = [x, y, dir]; break; }
    dir = -dir;
  }
  const chemin = pts.map(([a, b], k) => `${k ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
  const lon = pts.reduce((s, p, k) => k ? s + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : s, 0), pos = (t * 0.28) % 1.3, sa = Math.min(1, pos) * lon;
  let px = xF, py = cy, acc = 0;
  for (let k = 1; k < pts.length; k++) { const seg = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (acc + seg >= sa || k === pts.length - 1) { const u = Math.min(1, (sa - acc) / seg); px = pts[k - 1][0] + u * (pts[k][0] - pts[k - 1][0]); py = pts[k - 1][1] + u * (pts[k][1] - pts[k - 1][1]); break; } acc += seg; }
  // rayon réfracté dans la gaine, si non guidé (angle de réfraction par Snell-Descartes, incidence θ = 90° − r)
  let sortie = null;
  if (perdu) { const th = Math.PI / 2 - r, s2 = Math.min(1, (nc / ng) * Math.sin(th)), rg = Math.asin(s2), ang = Math.PI / 2 - rg; const [ax, ay, dr] = perdu; sortie = [ax, ay, ax + 130 * Math.cos(ang), ay + dr * 130 * Math.sin(ang)]; }
  const bouge = e => { if (!onAlpha || !dep.current) return; const p = coordSvg(svgRef.current, e); onAlpha(Math.max(0, Math.min(40, Math.round(Math.atan2(p.Y - cy, xF - p.X) / RAD * 2) / 2))); };
  const cone = montreCone && amax < 60 ? [amax, -amax].map(a => [xF - 70 * Math.cos(a * RAD), cy + 70 * Math.sin(a * RAD)]) : [];
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Fibre optique (coupe, cœur très élargi)</text>
      <rect x={xF} y={cy - hg} width={x1 - xF} height={2 * hg} fill="#e2e8f0" stroke="#94a3b8"/><rect x={xF} y={cy - hc} width={x1 - xF} height={2 * hc} fill="#bae6fd" stroke={BLEU} strokeWidth="1.4"/>
      <text x={xF + 6} y={cy + hg + 16} textAnchor="start" fontSize={fs} fill={GRIS}>gaine n(g) = {M.fr(ng, 3)}</text><text x={x1 - 6} y={cy + hg + 16} textAnchor="end" fontSize={fs} fontWeight="800" fill={BLEU}>cœur n(c) = {M.fr(nc, 3)}</text>
      <line x1={xF - 60} x2={xF} y1={cy} y2={cy} stroke="#cbd5e1" strokeDasharray="4 4"/>
      {cone.map(([a, b], k) => <line key={k} x1={a} y1={b} x2={xF} y2={cy} stroke={VERT} strokeWidth="1.8" strokeDasharray="6 4" opacity="0.8"/>)}
      {cone.length > 0 && <text x={10} y={cy - 62} textAnchor="start" fontSize={fs} fontWeight="800" fill={VERT}>cône d’acceptance</text>}
      <line x1={hx} y1={hy} x2={xF} y2={cy} stroke={guide ? ORANGE : ROUGE} strokeWidth="3"/>
      <path d={chemin} fill="none" stroke={guide ? ORANGE : ROUGE} strokeWidth="2.8" strokeLinejoin="round"/>
      {sortie && <g><line x1={sortie[0]} y1={sortie[1]} x2={sortie[2]} y2={sortie[3]} stroke={ROUGE} strokeWidth="2.6" strokeDasharray="7 4" opacity="0.8"/><text x={Math.min(W - 24, Math.max(24, sortie[2]))} y={Math.max(14, sortie[3] - 6)} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE}>perdu</text></g>}
      {guide && <circle cx={px} cy={py} r="6" fill={ROUGE} stroke="#fff" strokeWidth="1.6"/>}
      <g className="xa-poignee" style={{ cursor: onAlpha ? 'grab' : 'default' }} onPointerDown={e => { if (!onAlpha) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={hx - 24} y={hy - 24} width="48" height="48" fill="#fff" opacity="0.001"/><circle cx={hx} cy={hy} r={etroit ? 11 : 9} fill={guide ? ORANGE : ROUGE} stroke="#fff" strokeWidth="2"/>
      </g>
      <text x={14} y={H - 14} fontSize={fl} fontWeight="800" fill={guide ? '#7c2d12' : ROUGE}>angle d’entrée α = {M.fr(alpha, 1)}° — {guide ? 'rayon guidé' : 'rayon perdu dans la gaine'}</text>
    </svg>);
}

// ---- train d’impulsions : entrée et sortie après la fibre (élargissement Δt), bits lus en vert ou en rouge
export function SceneImpulsions({ bits, T, dt, t = 0, etroit = false, cache = false, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 260 : 280, x0 = etroit ? 16 : 40, x1 = W - (etroit ? 14 : 24), nb = bits.length, tot = nb * T, xt = s => x0 + (s / tot) * (x1 - x0), hh = etroit ? 46 : 58;
  const yE = 88, yS = yE + hh + 70, sor = M.sortie(bits, T, dt, 320), sweep = Math.min(nb, Math.floor(((t * 0.8) % 1.25) * nb));
  const trE = Array.from({ length: 640 }, (_, k) => { const s = (k / 639) * tot; return `${k ? 'L' : 'M'}${xt(s).toFixed(1)},${(yE - hh * sor.entree(s)).toFixed(1)}`; }).join(' ');
  const trS = sor.ech.map((v, k) => `${k ? 'L' : 'M'}${xt((k / 320) * tot).toFixed(1)},${(yS - hh * v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }}>
      <text x={x0} y={20} fontSize={fl} fontWeight="800" fill={BLEU}>Entrée de la fibre</text>
      <text x={x0} y={yS - hh - 14} fontSize={fl} fontWeight="800" fill={ORANGE}>Sortie : impulsions élargies{cache ? '' : ` de Δt = ${M.fr(dt * 1e9, dt * 1e9 < 10 ? 1 : 0)} ns`}</text>
      {bits.map((_, k) => <line key={k} x1={xt(k * T)} x2={xt(k * T)} y1={30} y2={H - 44} stroke="#e2e8f0"/>)}
      <line x1={x0} x2={x1} y1={yE} y2={yE} stroke="#cbd5e1"/><line x1={x0} x2={x1} y1={yS} y2={yS} stroke="#cbd5e1"/>
      <line x1={x0} x2={x1} y1={yS - hh * 0.5} y2={yS - hh * 0.5} stroke="#94a3b8" strokeDasharray="5 4"/><text x={x1 - 2} y={yS - hh * 0.5 - 3} textAnchor="end" fontSize={fs - 2} fill={GRIS}>seuil</text>
      <path d={trE} fill="none" stroke={BLEU} strokeWidth="2.6"/><path d={trS} fill="none" stroke={ORANGE} strokeWidth="2.6"/>
      {bits.map((b, k) => <text key={k} x={xt((k + 0.5) * T)} y={H - 28} textAnchor="middle" fontSize={etroit ? 11 : 13} fontWeight="800" fill={k >= sweep ? '#cbd5e1' : sor.lus[k] === b ? VERT : ROUGE}>{sor.lus[k]}</text>)}
      <text x={x0} y={H - 8} fontSize={fs} fill={GRIS}>bits lus à la sortie{cache ? '' : ` · intervalle entre bits T = ${M.fr(T * 1e9, T * 1e9 < 10 ? 1 : 0)} ns`} · {sor.erreurs === 0 ? 'aucune erreur' : `${sor.erreurs} erreur${sor.erreurs > 1 ? 's' : ''}`}</text>
      <line x1={xt(sweep * T)} x2={xt(sweep * T)} y1={30} y2={H - 44} stroke={ROUGE} strokeWidth="1.6" opacity="0.5"/>
    </svg>);
}
