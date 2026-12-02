import { nbf } from "./exploAnim";
import * as R from "./rayModele";
import * as M from "./eclModele";
import { V } from "./phmModele";

// Scène de la simulation 332 : une source qui rayonne comme un corps chaud (filament) ; ses photons sont pleins s’ils sont visibles, vides s’ils sont invisibles ;
// à droite, son spectre, la courbe de sensibilité de l’œil V(λ) et la zone « utile pour l’œil » (produit des deux) ; en bas à gauche, la jauge d’efficacité lumineuse du rayonnement.
const rvb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const geom = etroit => etroit
  ? { W: 420, H: 640, bx: 210, by: 128, br: 70, px0: 56, px1: 400, pyTop: 340, pyBase: 540, jx: 30, jy: 242, jw: 360, F: 1.28 }
  : { W: 770, H: 360, bx: 120, by: 120, br: 56, px0: 306, px1: 748, pyTop: 44, pyBase: 260, jx: 20, jy: 292, jw: 250, F: 1 };
const LMIN = 0.2, LMAX = 2.5;
export function SceneEclairage({ T, t = 0, etroit = false, montrerV = true, jauge = true, lumiere = null, couleurFixe = null, aria, titre = null, ampouleSeule = false, etiquette = null }) {
  const g = geom(etroit), F = g.F, col = couleurFixe || R.couleur(T);
  const X = l => g.px0 + (g.px1 - g.px0) * (l - LMIN) / (LMAX - LMIN), Y = v => g.pyBase - (g.pyBase - g.pyTop - 6) * v;
  const kr = M.efficaciteRayonnement(T), lm = lumiere == null ? Math.max(0.25, Math.min(1, Math.log10(1 + kr * 0.25 * (T / 3000)) / 1.6)) : lumiere;
  const pts = []; for (let l = LMIN; l <= LMAX + 1e-9; l += 0.02) pts.push(l);
  const dB = pts.map((l, i) => `${i ? 'L' : 'M'}${X(l).toFixed(1)},${Y(R.planckNorm(l, T)).toFixed(1)}`).join(' ');
  const dV = pts.filter(l => l >= 0.38 && l <= 0.78).map((l, i) => `${i ? 'L' : 'M'}${X(l).toFixed(1)},${Y(V(l * 1000)).toFixed(1)}`).join(' ');
  const prod = pts.filter(l => l >= 0.38 && l <= 0.78); const dP = prod.length ? `M${X(prod[0]).toFixed(1)},${g.pyBase} ` + prod.map(l => `L${X(l).toFixed(1)},${Y(R.planckNorm(l, T) * V(l * 1000)).toFixed(1)}`).join(' ') + ` L${X(prod[prod.length - 1]).toFixed(1)},${g.pyBase} Z` : '';
  const lams = R.quantiles(T, 16);
  const stops = []; for (let nm = 400; nm <= 800; nm += 25) { const c = R.couleurLambda(nm / 1000); if (c) stops.push(<stop key={nm} offset={(nm - 400) / 400} stopColor={rvb(c)}/>); }
  const photons = lams.map((l, k) => {
    const s = (t * 0.35 + k / lams.length) % 1, ang = (k * 137.5) * Math.PI / 180, r0 = g.br + 6, r1 = g.br + 56 * F, r = r0 + (r1 - r0) * s;
    const x = g.bx + r * Math.cos(ang), y = g.by + r * Math.sin(ang), cl = R.couleurLambda(l), o = Math.max(0.15, 1 - s * 0.8);
    return cl ? <circle key={k} cx={x} cy={y} r={4.2 * (etroit ? 1.15 : 1)} fill={rvb(cl)} stroke="#fff" strokeWidth="0.9" opacity={o}/> : <circle key={k} cx={x} cy={y} r={3.6 * (etroit ? 1.15 : 1)} fill="none" stroke={l > 0.8 ? '#b45309' : '#7c3aed'} strokeWidth="1.6" strokeDasharray="2.2 1.8" opacity={o}/>;
  });
  const pv = M.partVisible(T);
  if (ampouleSeule) {
    const cx = etroit ? 210 : 385, cy = 112, W = etroit ? 420 : 770, H = etroit ? 250 : 250;
    const ph = lams.map((l, k) => { const s = (t * 0.35 + k / lams.length) % 1, ang = (k * 137.5) * Math.PI / 180, r = g.br + 6 + 60 * F * s, cl = R.couleurLambda(l); return <circle key={k} cx={cx + r * Math.cos(ang)} cy={cy + r * Math.sin(ang)} r="4.4" fill={cl ? rvb(cl) : 'none'} stroke={cl ? '#fff' : '#b45309'} strokeWidth="1.2" strokeDasharray={cl ? undefined : '2.2 1.8'} opacity={Math.max(0.15, 1 - s * 0.8)}/>; });
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden' }}>
        <defs><radialGradient id="ecl-fond2" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#1e293b"/><stop offset="1" stopColor="#0f172a"/></radialGradient><radialGradient id="ecl-halo2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={rvb(col, 0.85 * lm)}/><stop offset="1" stopColor={rvb(col, 0)}/></radialGradient></defs>
        <rect x="0" y="0" width={W} height={H} fill="url(#ecl-fond2)"/>
        <circle cx={cx} cy={cy} r={g.br + 60 * F} fill="url(#ecl-halo2)"/>{ph}
        <rect x={cx - 17} y={cy + g.br - 6} width="34" height="40" rx="5" fill="#475569" stroke="#94a3b8" strokeWidth="2"/>
        <circle cx={cx} cy={cy} r={g.br} fill={rvb(col, 0.18 + 0.4 * lm)} stroke="#e2e8f0" strokeWidth="2.4"/>
        <path d={`M${cx - 18},${cy + g.br - 4} L${cx - 12},${cy + 6} Q${cx},${cy - 14} ${cx + 12},${cy + 6} L${cx + 18},${cy + g.br - 4}`} fill="none" stroke={rvb(col)} strokeWidth="3.4" strokeLinecap="round"/>
        {etiquette && <text x={cx} y={H - 10} textAnchor="middle" fontSize={13.5 * F} fontWeight="700" fill="#e2e8f0">{etiquette}</text>}
      </svg>);
  }
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden' }}>
      <defs>
        <radialGradient id="ecl-fond" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#1e293b"/><stop offset="1" stopColor="#0f172a"/></radialGradient>
        <radialGradient id="ecl-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={rvb(col, 0.85 * lm)}/><stop offset="1" stopColor={rvb(col, 0)}/></radialGradient>
        <linearGradient id="ecl-arc" x1="0" x2="1" y1="0" y2="0">{stops}</linearGradient>
        <linearGradient id="ecl-jauge" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fca5a5"/><stop offset="0.5" stopColor="#fde047"/><stop offset="1" stopColor="#86efac"/></linearGradient>
      </defs>
      <rect x="0" y="0" width={etroit ? g.W : g.px0 - 24} height={etroit ? 300 : g.H} fill="url(#ecl-fond)"/>
      {titre && <text x="12" y={18 * F} fontSize={12.5 * F} fontWeight="700" fill="#cbd5e1">{titre}</text>}
      <circle cx={g.bx} cy={g.by} r={g.br + 52 * F} fill="url(#ecl-halo)"/>
      {photons}
      <rect x={g.bx - 17} y={g.by + g.br - 6} width="34" height="40" rx="5" fill="#475569" stroke="#94a3b8" strokeWidth="2"/>
      <circle cx={g.bx} cy={g.by} r={g.br} fill={rvb(col, 0.18 + 0.4 * lm)} stroke="#e2e8f0" strokeWidth="2.4"/>
      <path d={`M${g.bx - 18},${g.by + g.br - 4} L${g.bx - 12},${g.by + 6} Q${g.bx},${g.by - 14} ${g.bx + 12},${g.by + 6} L${g.bx + 18},${g.by + g.br - 4}`} fill="none" stroke={rvb(col)} strokeWidth="3.4" strokeLinecap="round"/>
      <text x={g.bx} y={g.by - g.br - 10 * F + (etroit ? -4 : 0)} textAnchor="middle" fontSize={12.5 * F} fontWeight="800" fill="#fde68a">{`${nbf(T, 0)} K`}</text>
      {jauge && <g>
        <text x={g.jx} y={g.jy - 10} fontSize={12 * F} fontWeight="700" fill="#e2e8f0">Lumens par watt rayonné</text>
        <rect x={g.jx} y={g.jy} width={g.jw} height={16 * F} rx="6" fill="#334155"/>
        <rect x={g.jx} y={g.jy} width={Math.max(4, g.jw * Math.min(1, kr / 100))} height={16 * F} rx="6" fill="url(#ecl-jauge)"/>
        <text x={g.jx + g.jw * 0.5} y={g.jy + 12.5 * F} textAnchor="middle" fontSize={13 * F} fontWeight="800" fill="#fff" stroke="#0f172a" strokeWidth="3.2" paintOrder="stroke">{`${nbf(kr, 0)} lm/W`}</text>
        <text x={g.jx} y={g.jy + 34 * F} fontSize={11.5 * F} fill="#94a3b8">{`rayonnement visible : ${nbf(100 * pv, pv < 0.1 ? 1 : 0)} % de la puissance`}</text>
      </g>}
      {/* spectre */}
      <rect x={etroit ? 0 : g.px0 - 24} y={etroit ? 300 : 0} width={etroit ? g.W : g.W - (g.px0 - 24)} height={etroit ? g.H - 300 : g.H} fill="#f8fafc"/>
      <rect x={X(0.4)} y={g.pyTop - 6} width={X(0.8) - X(0.4)} height={g.pyBase - g.pyTop + 6} fill="#e2e8f0" opacity="0.55"/>
      <rect x={X(0.4)} y={g.pyBase + 3} width={X(0.8) - X(0.4)} height="8" fill="url(#ecl-arc)" rx="2"/>
      <line x1={g.px0} x2={g.px1 + 4} y1={g.pyBase} y2={g.pyBase} stroke="#334155" strokeWidth="1.8"/><line x1={g.px0} x2={g.px0} y1={g.pyTop - 6} y2={g.pyBase} stroke="#334155" strokeWidth="1.8"/>
      {[0.5, 1, 1.5, 2, 2.5].map(l => <g key={l}><line x1={X(l)} x2={X(l)} y1={g.pyBase} y2={g.pyBase + 5} stroke="#334155" strokeWidth="1.4"/><text x={X(l)} y={g.pyBase + 24 * F} textAnchor="middle" fontSize={11.5 * F} fill="#334155">{nbf(l, 1)}</text></g>)}
      <text x={g.px1 + 2} y={g.pyBase + 42 * F} textAnchor="end" fontSize={12 * F} fill="#475569">longueur d’onde λ (µm)</text>
      {dP && <path d={dP} fill="#facc15" opacity="0.75"/>}
      <path d={dB} fill="none" stroke="#c2410c" strokeWidth="3" strokeLinejoin="round"/>
      {montrerV && dV && <path d={dV} fill="none" stroke="#1d4ed8" strokeWidth="2.2" strokeDasharray="5 4"/>}
      <text x={g.px1} y={g.pyTop + 6 * F} textAnchor="end" fontSize={12 * F} fontWeight="800" fill="#c2410c">émission de la source</text>
      {montrerV && <text x={g.px1} y={g.pyTop + 22 * F} textAnchor="end" fontSize={11.5 * F} fill="#1d4ed8">pointillés : sensibilité de l’œil V(λ)</text>}
      {dP && <text x={g.px1} y={g.pyTop + 38 * F} textAnchor="end" fontSize={11.5 * F} fontWeight="700" fill="#a16207">jaune : partie utile pour l’œil</text>}
    </svg>);
}
