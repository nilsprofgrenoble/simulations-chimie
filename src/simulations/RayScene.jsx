import { useMemo } from "react";
import { nbf } from "./exploAnim";
import * as M from "./rayModele";

// Scène de la simulation 330 : un corps chaud (plaque) qui rougit et émet des photons, et son spectre d’émission (courbe continue, maximum λmax).
// Photons visibles : disque plein de la couleur de la longueur d’onde ; photons invisibles (infrarouge, ultraviolet) : cercle vide.
const COUL = { gris: '#475569', or: '#b45309', bleu: '#0369a1', vert: '#15803d', ink: '#0f172a' };
const geom = (etroit, objet = true) => !objet
  ? (etroit ? { W: 420, H: 330, xc: 0, yPlate: 0, L: 0, plateW: 0, px0: 54, px1: 404, pyTop: 56, pyBase: 262, F: 1.28, hObj: 0 } : { W: 680, H: 300, xc: 0, yPlate: 0, L: 0, plateW: 0, px0: 56, px1: 650, pyTop: 50, pyBase: 244, F: 1, hObj: 0 })
  : etroit
    ? { W: 420, H: 640, xc: 210, yPlate: 176, L: 150, plateW: 190, px0: 46, px1: 400, pyTop: 358, pyBase: 574, F: 1.28, hObj: 312 }
    : { W: 740, H: 340, xc: 122, yPlate: 232, L: 196, plateW: 170, px0: 296, px1: 716, pyTop: 44, pyBase: 270, F: 1, hObj: 340 };
const lamTxt = v => `${nbf(v, v < 10 ? 2 : 1)}`;
const rvb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, f) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * f));

// Position horizontale d’une longueur d’onde (µm) sur l’axe
const xDe = (lam, g, axe) => axe === 'lin' ? g.px0 + (g.px1 - g.px0) * lam / 8 : g.px0 + (g.px1 - g.px0) * Math.log(lam / 0.1) / Math.log(300);

function Courbe({ T, g, axe, fill, trait, tirets, ep = 2.6, id }) {
  const pts = [];
  const lo = axe === 'lin' ? 0.04 : 0.1, hi = axe === 'lin' ? 8 : 30, n = 180;
  for (let i = 0; i <= n; i++) {
    const lam = axe === 'lin' ? lo + (hi - lo) * i / n : lo * Math.pow(hi / lo, i / n), v = Math.min(1.02, M.planckNorm(lam, T));
    pts.push([xDe(lam, g, axe), g.pyBase - 0.9 * (g.pyBase - g.pyTop) * v]);
  }
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return <g>
    {fill && <path d={`${d} L${pts[n][0].toFixed(1)},${g.pyBase} L${pts[0][0].toFixed(1)},${g.pyBase} Z`} fill={fill} key={id}/>}
    <path d={d} fill="none" stroke={trait} strokeWidth={ep} strokeLinejoin="round" strokeDasharray={tirets}/>
  </g>;
}

export function SceneRayonnement({ T, eps = 1, t = 0, etroit = false, ghost = null, objet = true, cible = null, montrerLambda = true, axe = 'log', curseur = null, aria, masquerPic = false }) {
  const g = geom(etroit, objet), F = g.F;
  const lams = useMemo(() => { const q = M.quantiles(T, 44); return q.map((_, i) => q[(i * 17) % 44]); }, [T]);
  const ec = M.eclat(T), col = M.couleur(T), froid = [71, 85, 105], plaque = mix(froid, col, Math.pow(ec, 0.55));
  const lm = M.lambdaMax(T) * 1e6, xl = xDe(lm, g, axe);
  const pRel = Math.log(Math.pow(T / M.T_MIN, 4)) / Math.log(Math.pow(M.T_MAX / M.T_MIN, 4)), nShow = Math.round(10 + 34 * Math.max(0, Math.min(1, pRel)) * (0.35 + 0.65 * eps));
  const ticks = axe === 'lin' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0.1, 0.3, 1, 3, 10, 30];
  const xv0 = xDe(0.4, g, axe), xv1 = xDe(0.8, g, axe), xuv = g.px0;
  const ph = [];
  if (objet) for (let i = 0; i < nShow; i++) {
    const lam = lams[i], s = (t * 0.32 + (i * 0.6180339) % 1) % 1, ang = (((i * 7) % 44) / 43 - 0.5) * 1.35, u = (((i * 13) % 44) / 43 - 0.5) * g.plateW * 0.78;
    const x = g.xc + u + Math.sin(ang) * s * g.L, y = g.yPlate - 6 - Math.cos(ang) * s * g.L, c = M.couleurLambda(lam), op = Math.max(0, 1 - Math.pow(s, 3));
    ph.push(c ? <circle key={i} cx={x} cy={y} r={3.6 * (etroit ? 1.2 : 1)} fill={rvb(c)} stroke="#fff" strokeWidth="0.9" opacity={op}/>
      : <circle key={i} cx={x} cy={y} r={3 * (etroit ? 1.2 : 1)} fill="none" stroke={lam > 0.8 ? '#92400e' : '#7c3aed'} strokeWidth="1.5" strokeDasharray="2.2 1.8" opacity={op * 0.9}/>);
  }
  const ancre = xl + 7 + 8.6 * F * 14 > g.px1 + 14 ? 'end' : 'start', dx = ancre === 'end' ? -7 : 7;
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 800, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="ray-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f172a"/><stop offset="1" stopColor="#1e293b"/></linearGradient>
        <linearGradient id="ray-arcenciel" x1="0" y1="0" x2="1" y2="0">{[[0, '#7c3aed'], [0.2, '#2563eb'], [0.4, '#16a34a'], [0.62, '#eab308'], [0.82, '#f97316'], [1, '#dc2626']].map(([o, c]) => <stop key={o} offset={o} stopColor={c}/>)}</linearGradient>
        <radialGradient id="ray-halo"><stop offset="0" stopColor={rvb(col, 0.9)}/><stop offset="1" stopColor={rvb(col, 0)}/></radialGradient>
        <filter id="ray-ombre" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.35"/></filter>
        <clipPath id="ray-clip"><rect x="0" y="0" width={etroit ? g.W : g.px0 - 14} height={g.hObj}/></clipPath>
      </defs>
      {objet && <g>
        <rect x="0" y="0" width={etroit ? g.W : g.px0 - 14} height={g.hObj} fill="url(#ray-fond)"/>
        <g clipPath="url(#ray-clip)">
          {ec > 0.02 && <ellipse cx={g.xc} cy={g.yPlate - 10} rx={g.plateW * (0.75 + 0.5 * ec)} ry={g.L * (0.45 + 0.35 * ec)} fill="url(#ray-halo)" opacity={0.25 + 0.7 * ec}/>}
          {ph}
          <g filter="url(#ray-ombre)">
            <rect x={g.xc - g.plateW * 0.3} y={g.yPlate + 20} width={g.plateW * 0.6} height="24" rx="4" fill="#334155"/>
            <rect x={g.xc - g.plateW / 2} y={g.yPlate - 6} width={g.plateW} height="28" rx="6" fill={rvb(plaque)} stroke={ec > 0.05 ? rvb(mix(col, [255, 255, 255], 0.5)) : '#64748b'} strokeWidth="2"/>
            <rect x={g.xc - g.plateW / 2 + 8} y={g.yPlate - 2} width={g.plateW - 16} height="7" rx="3" fill="#fff" opacity={0.12 + 0.3 * ec}/>
          </g>
        </g>
        <text x={g.xc} y={g.yPlate + (etroit ? 62 : 66)} textAnchor="middle" fontSize={14 * F} fontWeight="800" fill="#e2e8f0">{`${nbf(T, 0)} K · ${nbf(T - 273, 0)} °C`}</text>
        <text x={g.xc} y={g.hObj - (etroit ? 38 : 24 * F)} textAnchor="middle" fontSize={11.5 * F} fill="#cbd5e1">● photon visible   ◌ photon invisible</text>
        <text x={g.xc} y={g.hObj - (etroit ? 16 : 8 * F)} textAnchor="middle" fontSize={11 * F} fill="#94a3b8">(infrarouge ou ultraviolet)</text>
      </g>}
      {objet ? <rect x={etroit ? 0 : g.px0 - 14} y={etroit ? g.hObj : 0} width={etroit ? g.W : g.W - g.px0 + 14} height={etroit ? g.H - g.hObj : g.H} fill="#f8fafc"/> : <rect x="0" y="0" width={g.W} height={g.H} fill="#f8fafc"/>}
      {/* domaines : ultraviolet, visible, infrarouge */}
      <rect x={g.px0} y={g.pyTop - 16} width={Math.max(0, xv0 - g.px0)} height={g.pyBase - g.pyTop + 16} fill="#ede9fe" opacity="0.8"/>
      <rect x={xv0} y={g.pyTop - 16} width={xv1 - xv0} height={g.pyBase - g.pyTop + 16} fill="url(#ray-arcenciel)" opacity="0.55"/>
      <rect x={xv1} y={g.pyTop - 16} width={g.px1 - xv1} height={g.pyBase - g.pyTop + 16} fill="#fef2f2" opacity="0.85"/>
      {xv0 - xuv > 44 * F && <text x={(xuv + xv0) / 2} y={g.pyTop - 22} textAnchor="middle" fontSize={11 * F} fontWeight="700" fill="#6d28d9">UV</text>}
      <text x={axe === 'lin' ? xv0 - 6 : (xv0 + xv1) / 2} y={g.pyTop - 22} textAnchor={axe === 'lin' ? 'start' : 'middle'} fontSize={11 * F} fontWeight="700" fill="#334155">visible</text>
      <text x={(xv1 + g.px1) / 2 + 20} y={g.pyTop - 22} textAnchor="middle" fontSize={11 * F} fontWeight="700" fill="#b91c1c">infrarouge</text>
      {/* axes */}
      <line x1={g.px0} x2={g.px1 + 6} y1={g.pyBase} y2={g.pyBase} stroke="#334155" strokeWidth="1.8"/><line x1={g.px0} x2={g.px0} y1={g.pyTop - 16} y2={g.pyBase} stroke="#334155" strokeWidth="1.8"/>
      {ticks.map(k => { const X = xDe(k, g, axe); return <g key={k}><line x1={X} x2={X} y1={g.pyBase} y2={g.pyBase + 6} stroke="#334155" strokeWidth="1.5"/><text x={X} y={g.pyBase + 20 * F} textAnchor="middle" fontSize={11.5 * F} fill="#334155">{nbf(k, k < 1 && k > 0 ? 1 : 0)}</text></g>; })}
      {axe === 'lin' && [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5].map(k => <line key={k} x1={xDe(k, g, axe)} x2={xDe(k, g, axe)} y1={g.pyBase} y2={g.pyBase + 3.5} stroke="#334155" strokeWidth="1"/>)}
      <text x={g.px1 + 6} y={g.pyBase + 38 * F} textAnchor="end" fontSize={12 * F} fill={COUL.gris}>{axe === 'lin' ? 'longueur d’onde λ (µm)' : 'longueur d’onde λ (µm, échelle logarithmique)'}</text>
      {objet ? <text x={g.px0 + 6} y={g.pyTop + 2} fontSize={11.5 * F} fill={COUL.gris}>émission</text> : <text transform={`rotate(-90)`} x={-(g.pyTop + g.pyBase) / 2} y={g.px0 - 32} textAnchor="middle" fontSize={12 * F} fill={COUL.gris}>émission</text>}
      {ghost && <Courbe T={ghost} g={g} axe={axe} trait="#94a3b8" tirets="6 4" ep={2.2}/>}
      {ghost && <text x={xDe(M.lambdaMax(ghost) * 1e6, g, axe) + (xDe(M.lambdaMax(ghost) * 1e6, g, axe) > g.px0 + (g.px1 - g.px0) * 0.5 ? -4 : 4)} y={g.pyTop + 30 * F} textAnchor={xDe(M.lambdaMax(ghost) * 1e6, g, axe) > g.px0 + (g.px1 - g.px0) * 0.5 ? 'end' : 'start'} fontSize={11.5 * F} fill="#64748b">{`référence ${nbf(ghost, 0)} K`}</text>}
      <Courbe T={T} g={g} axe={axe} fill={rvb(ec > 0.02 ? col : [245, 158, 11], 0.35)} trait={COUL.or} id={`c${Math.round(T)}`}/>
      {cible != null && <g><line x1={xDe(cible, g, axe)} x2={xDe(cible, g, axe)} y1={g.pyTop - 8} y2={g.pyBase} stroke={COUL.vert} strokeWidth="2.6" strokeDasharray="6 4"/><text x={xDe(cible, g, axe) + (xDe(cible, g, axe) > (g.px0 + g.px1) / 2 ? -6 : 6)} y={g.pyTop + 3} textAnchor={xDe(cible, g, axe) > (g.px0 + g.px1) / 2 ? "end" : "start"} fontSize={12.5 * F} fontWeight="800" fill={COUL.vert}>{`cible : ${lamTxt(cible)} µm`}</text></g>}
      {!masquerPic && cible == null && <g>
        <line x1={xl} x2={xl} y1={g.pyTop + 8} y2={g.pyBase} stroke={COUL.bleu} strokeWidth="1.8" strokeDasharray="4 3"/>
        <circle cx={xl} cy={g.pyBase - 0.9 * (g.pyBase - g.pyTop)} r="5" fill={COUL.bleu} stroke="#fff" strokeWidth="1.5"/>
        {montrerLambda && <text x={xl + dx} y={g.pyTop + 3} textAnchor={ancre} fontSize={13 * F} fontWeight="800" fill={COUL.bleu}>{`λmax = ${lamTxt(lm)} µm`}</text>}
      </g>}
      {curseur != null && <g>
        <line x1={xDe(curseur, g, axe)} x2={xDe(curseur, g, axe)} y1={g.pyTop - 6} y2={g.pyBase} stroke="#dc2626" strokeWidth="2.2"/>
        <rect x={xDe(curseur, g, axe) - 30 * F} y={g.pyTop + 6} width={60 * F} height={19 * F} rx="4" fill="#fff" stroke="#dc2626" strokeWidth="1.5"/>
        <text x={xDe(curseur, g, axe)} y={g.pyTop + 20 * F} textAnchor="middle" fontSize={12.5 * F} fontWeight="800" fill="#b91c1c">{`${nbf(curseur, 2)} µm`}</text>
      </g>}
    </svg>);
}
