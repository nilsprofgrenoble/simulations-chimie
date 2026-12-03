/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from "react";
import * as M from "./etatEnthalpieModele";
import { coordSvg, useEtroit } from "./exploAnim";

// ====================================================
//  SCHÉMAS — SIM 379 : diagramme d'état de l'ammoniac, enceinte moléculaire animée, courbe de chauffe du cyclohexane, cartes « À retenir ».
// ====================================================
export const C = { ink: '#0f172a', gris: '#475569', grille: '#e2e8f0', solide: '#bfdbfe', liquide: '#99f6e4', gaz: '#fef3c7', super: '#e9d5ff',
  bleu: '#1d4ed8', rouge: '#dc2626', orange: '#c2410c', vert: '#0f766e', violet: '#6d28d9', ambre: '#b45309' };
export const COUL_ETAT = { solide: '#1d4ed8', liquide: '#0f766e', gaz: '#b45309', super: '#6d28d9' };
const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const fr = (x, d = 0) => Number(x).toFixed(d).replace('.', ',').replace('-', '−');
export const frP = p => p >= 100 ? fr(p, 0) : p >= 10 ? fr(p, 0) : p >= 1 ? fr(p, 1).replace(/,0$/, '') : p >= 0.1 ? fr(p, 2).replace(/0$/, '') : p >= 0.01 ? fr(p, 3).replace(/0$/, '') : fr(p, 4).replace(/0$/, '');

// petite horloge d'animation (s), arrêtée si l'utilisateur préfère moins de mouvement
export function useHorloge(actif = true) {
  const [t, setT] = useState(0), raf = useRef(0);
  useEffect(() => {
    if (!actif || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return undefined;
    const t0 = performance.now(); let der = 0;
    const pas = now => { if (now - der > 33) { der = now; setT((now - t0) / 1000); } raf.current = requestAnimationFrame(pas); };
    raf.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf.current);
  }, [actif]);
  return t;
}

// ---------- diagramme (p, T) de l'ammoniac ----------
const TMIN = -110, TMAX = 250, LPMIN = -3, LPMAX = 3, X0 = 62, X1 = 388, Y0 = 268, Y1 = 22;
export const xT = Tc => X0 + (Tc - TMIN) / (TMAX - TMIN) * (X1 - X0);
export const yP = p => Y0 - (Math.log10(p) - LPMIN) / (LPMAX - LPMIN) * (Y0 - Y1);
const TdeX = x => TMIN + (x - X0) / (X1 - X0) * (TMAX - TMIN);
const PdeY = y => Math.pow(10, LPMIN + (Y0 - y) / (Y0 - Y1) * (LPMAX - LPMIN));
const K = M.K0, Tt = M.NH3.Tt - K, Tcr = M.NH3.Tc - K, PMAX = 1000;
const ptsSub = (() => { const a = []; for (let T = TMIN; T <= Tt; T += 2) a.push([xT(T), yP(M.pSub(T + K))]); a.push([xT(Tt), yP(M.NH3.pt)]); return a; })();
const ptsVap = (() => { const a = []; for (let T = Tt; T <= Tcr; T += 2) a.push([xT(T), yP(M.pSat(T + K))]); a.push([xT(Tcr), yP(M.NH3.pc)]); return a; })();
const ptsFus = (() => { const a = []; for (let lp = Math.log10(M.NH3.pt); lp <= 3.0001; lp += 0.1) { const p = Math.pow(10, lp); a.push([xT(M.TFus(p) - K), yP(p)]); } return a; })();
const ch = a => a.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = a => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const xF = xT(M.TFus(PMAX) - K), yPc = yP(M.NH3.pc), xC = xT(Tcr);
const REG = {
  solide: [[X0, Y1], [X0, ptsSub[0][1]], ...ptsSub, ...ptsFus, [xF, Y1]],
  gaz: [[X0, Y0], [X0, ptsSub[0][1]], ...ptsSub, ...ptsVap, [X1, yPc], [X1, Y0]],
  liquide: [...ptsFus.slice().reverse(), ...ptsVap, [xC, Y1], [xF, Y1]],
  super: [[xC, yPc], [X1, yPc], [X1, Y1], [xC, Y1]],
};

export function DiagrammeNH3({ points = [], fleche = null, poignee = null, noms = true, remarquables = true, aria, maxWidth = 520 }) {
  const ref = useRef(null), [glisse, setGlisse] = useState(false), etroit = useEtroit(ref, 430), F = etroit ? 1.3 : 1;
  const deplacer = ev => { if (!glisse || !poignee) return; const { X, Y } = coordSvg(ref.current, ev); const Tc = Math.round(Math.max(TMIN + 2, Math.min(TMAX - 2, TdeX(X)))); const p = Number(Math.max(0.0012, Math.min(900, PdeY(Y))).toPrecision(2)); poignee.onMove(Tc, p); };
  const clavier = ev => {
    if (!poignee) return; const { Tc, p } = poignee; let nT = Tc, np = p;
    if (ev.key === 'ArrowLeft') nT = Tc - 1; else if (ev.key === 'ArrowRight') nT = Tc + 1; else if (ev.key === 'ArrowUp') np = p * 1.12; else if (ev.key === 'ArrowDown') np = p / 1.12; else return;
    ev.preventDefault(); poignee.onMove(Math.max(TMIN + 2, Math.min(TMAX - 2, nT)), Number(Math.max(0.0012, Math.min(900, np)).toPrecision(2)));
  };
  return (
    <svg ref={ref} viewBox={`0 0 400 ${remarquables ? (etroit ? 324 : 340) : 300}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', touchAction: poignee ? 'none' : 'auto', userSelect: 'none' }}
      onPointerMove={deplacer} onPointerUp={() => setGlisse(false)} onPointerLeave={() => setGlisse(false)}>
      <defs><pattern id="ee-hach" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill={C.super}/><line x1="0" y1="0" x2="0" y2="7" stroke="#c4b5fd" strokeWidth="2.5"/></pattern></defs>
      <polygon points={poly(REG.gaz)} fill={C.gaz}/><polygon points={poly(REG.liquide)} fill={C.liquide}/><polygon points={poly(REG.solide)} fill={C.solide}/><polygon points={poly(REG.super)} fill="url(#ee-hach)"/>
      {[-100, -50, 0, 50, 100, 150, 200].map(T => <g key={T}><line x1={xT(T)} x2={xT(T)} y1={Y1} y2={Y0} stroke="#fff" strokeOpacity="0.55"/>{(!etroit || T % 100 === 0) && <text x={xT(T)} y={Y0 + 16} textAnchor="middle" fontSize={13 * F} fill={C.gris}>{fr(T)}</text>}</g>)}
      {[-3, -2, -1, 0, 1, 2, 3].map(l => <g key={l}><line x1={X0} x2={X1} y1={yP(10 ** l)} y2={yP(10 ** l)} stroke="#fff" strokeOpacity="0.55"/><text x={X0 - 5} y={yP(10 ** l) + 4} textAnchor="end" fontSize={12.5 * F} fill={C.gris}>{frP(10 ** l)}</text></g>)}
      <rect x={X0} y={Y1} width={X1 - X0} height={Y0 - Y1} fill="none" stroke={C.ink} strokeWidth="1.4"/>
      <text x={(X0 + X1) / 2} y={Y0 + 31} textAnchor="middle" fontSize={13.5 * F} fill={C.ink} fontWeight="700">température (°C)</text>
      <text x="13" y={(Y0 + Y1) / 2} textAnchor="middle" fontSize={13.5 * F} fill={C.ink} fontWeight="700" transform={`rotate(-90 13 ${(Y0 + Y1) / 2})`}>{etroit ? 'p (bar, échelle log)' : 'pression (bar, échelle log)'}</text>
      <path d={ch(ptsSub)} fill="none" stroke={C.ink} strokeWidth="2.4"/><path d={ch(ptsVap)} fill="none" stroke={C.ink} strokeWidth="2.4"/><path d={ch(ptsFus)} fill="none" stroke={C.ink} strokeWidth="2.4"/>
      <path d={`M${xC},${yPc} L${X1},${yPc} M${xC},${yPc} L${xC},${Y1}`} stroke={C.violet} strokeWidth="1.4" strokeDasharray="5 4" fill="none"/>
      {noms && <g fontWeight="700" fontSize={15 * F}>
        <text x={xT(-95)} y={yP(30)} fill={COUL_ETAT.solide} textAnchor="middle" style={halo}>SOLIDE</text>
        <text x={xT(-15)} y={yP(300)} fill={COUL_ETAT.liquide} textAnchor="middle" style={halo}>LIQUIDE</text>
        <text x={xT(55)} y={yP(0.02)} fill={COUL_ETAT.gaz} textAnchor="middle" style={halo}>GAZ</text>
        <text x={X1 - 4} y={yP(1000) + 13} fill={COUL_ETAT.super} textAnchor="end" fontSize={11.5 * (etroit ? 1.12 : 1)} style={halo}>fluide</text>
        <text x={X1 - 4} y={yP(1000) + 25} fill={COUL_ETAT.super} textAnchor="end" fontSize={11.5 * (etroit ? 1.12 : 1)} style={halo}>supercritique</text>
      </g>}
      {remarquables && <g>
        <circle cx={xT(Tt)} cy={yP(M.NH3.pt)} r="5" fill={C.ink}/><circle cx={xC} cy={yPc} r="5" fill={C.violet}/>
        <circle cx={X0 + 4} cy={Y0 + 46} r="5" fill={C.ink}/><text x={X0 + 13} y={Y0 + 50} fontSize={12.5 * F} fill={C.ink}><tspan fontWeight="700">point triple</tspan>{etroit ? '' : ' (−77,7 °C ; 0,061 bar)'}</text>
        <circle cx={etroit ? 236 : X0 + 4} cy={Y0 + (etroit ? 46 : 64)} r="5" fill={C.violet}/><text x={(etroit ? 236 : X0 + 4) + 9} y={Y0 + (etroit ? 50 : 68)} fontSize={12.5 * F} fill={C.violet}><tspan fontWeight="700">point critique</tspan>{etroit ? '' : ' (132 °C ; 113 bar)'}</text>
      </g>}
      {fleche && (() => { const [a, b] = fleche, x1 = xT(a.Tc), y1 = yP(a.p), x2 = xT(b.Tc), y2 = yP(b.p), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        return <g><line x1={x1 + ux * 7} y1={y1 + uy * 7} x2={x2 - ux * 13} y2={y2 - uy * 13} stroke={C.rouge} strokeWidth="3"/><path d={`M${x2 - ux * 7},${y2 - uy * 7} L${x2 - ux * 17 - uy * 6},${y2 - uy * 17 + ux * 6} L${x2 - ux * 17 + uy * 6},${y2 - uy * 17 - ux * 6} Z`} fill={C.rouge}/></g>; })()}
      {points.map(({ Tc, p, lab, coul = C.rouge, dx = 9, dy = -8 }) => (<g key={lab}>
        <circle cx={xT(Tc)} cy={yP(p)} r="6.5" fill={coul} stroke="#fff" strokeWidth="2"/>
        <text x={xT(Tc) + dx} y={yP(p) + dy} fontSize={15 * F} fontWeight="700" fill={coul} style={halo}>{lab}</text></g>))}
      {poignee && <g className="xa-poignee" tabIndex={0} role="slider" aria-label={`Point étudié : ${fr(poignee.Tc)} °C et ${frP(poignee.p)} bar. Flèches gauche et droite : température ; haut et bas : pression.`} aria-valuenow={poignee.Tc}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture?.(ev.pointerId); setGlisse(true); }} onKeyDown={clavier}>
        <circle cx={xT(poignee.Tc)} cy={yP(poignee.p)} r="20" fill="transparent"/>
        <circle className="xa-anneau" cx={xT(poignee.Tc)} cy={yP(poignee.p)} r="11" fill="#fff" stroke={C.rouge} strokeWidth="2.5"/>
        <circle cx={xT(poignee.Tc)} cy={yP(poignee.p)} r="5" fill={C.rouge}/>
      </g>}
    </svg>);
}

// ---------- enceinte moléculaire ----------
const graine = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const tri = (u, a, b) => { const L = b - a, v = ((u - a) % (2 * L) + 2 * L) % (2 * L); return a + (v < L ? v : 2 * L - v); };
const Hexa = ({ x, y, r = 6.2, fill }) => <path d={Array.from({ length: 6 }, (_, k) => `${k ? 'L' : 'M'}${(x + r * Math.cos(k * Math.PI / 3)).toFixed(1)},${(y + r * Math.sin(k * Math.PI / 3)).toFixed(1)}`).join(' ') + 'Z'} fill={fill} stroke="#334155" strokeWidth="1"/>;
const Nh3 = ({ x, y, fill }) => <g><circle cx={x} cy={y} r="6.5" fill={fill} stroke="#1e3a8a" strokeWidth="1"/><circle cx={x - 4} cy={y + 5} r="2.6" fill="#fff" stroke="#94a3b8" strokeWidth="0.8"/><circle cx={x + 4} cy={y + 5} r="2.6" fill="#fff" stroke="#94a3b8" strokeWidth="0.8"/><circle cx={x + 6} cy={y - 2} r="2.6" fill="#fff" stroke="#94a3b8" strokeWidth="0.8"/></g>;
// fr : fractions {s, l, g} ou état ; molecule : 'nh3' | 'cy' ; piston : hauteur variable selon la vapeur ; chauffe : résistance allumée
export function Enceinte({ etat = null, fractions = null, t = 0, molecule = 'nh3', piston = false, chauffe = false, aria, maxWidth = 240 }) {
  const N = 24, W = 200, H = 230, bas = 206;
  const f = fractions || (etat === 'solide' ? { s: 1, l: 0, g: 0 } : etat === 'liquide' ? { s: 0, l: 1, g: 0 } : etat === 'gaz' ? { s: 0, l: 0, g: 1 } : { s: 0, l: 0, g: 0, sup: 1 });
  const ns = Math.round(N * f.s), ng = Math.round(N * f.g), nl = N - ns - ng - (f.sup ? N : 0);
  const G = molecule === 'cy' ? Hexa : Nh3, coul = molecule === 'cy' ? '#cbd5e1' : '#60a5fa';
  const mols = [];
  // solide : réseau ordonné en bas, qui vibre
  for (let i = 0; i < ns; i++) { const c = i % 6, r = Math.floor(i / 6); mols.push([34 + c * 26 + 1.3 * Math.sin(t * 13 + i), bas - 12 - r * 22 + 1.3 * Math.cos(t * 11 + i * 2)]); }
  const hS = ns ? Math.ceil(ns / 6) * 22 : 0;
  // liquide : molécules serrées et désordonnées au-dessus du solide
  const hL = nl ? Math.max(24, Math.ceil(nl / 7) * 20) : 0;
  const hautGaz = piston ? Math.max(30, bas - hS - hL - 24 - 110 * f.g) : 30;
  for (let i = 0; i < nl; i++) { const bx = 22 + graine(i) * 156, by = bas - hS - 10 - graine(i + 50) * (hL - 14); mols.push([Math.max(18, Math.min(182, bx + 7 * Math.sin(t * 1.6 + i))), Math.max(bas - hS - hL + 6, Math.min(bas - hS - 8, by + 4 * Math.cos(t * 2.1 + i * 1.7)))]); }
  // gaz : peu de molécules, rapides, dans tout l'espace libre
  const yb = bas - hS - hL - 8, yh = hautGaz + 12;
  for (let i = 0; i < ng; i++) mols.push([tri(30 + graine(i + 9) * 140 + t * (40 + 50 * graine(i + 3)) * (i % 2 ? 1 : -1), 16, 184), tri(yh + graine(i + 17) * (yb - yh) + t * (34 + 40 * graine(i + 5)) * (i % 3 ? 1 : -1), yh, Math.max(yh + 1, yb))]);
  // fluide supercritique : dense mais sans surface libre
  if (f.sup) for (let i = 0; i < N; i++) mols.push([tri(20 + graine(i + 31) * 160 + t * (22 + 18 * graine(i + 2)) * (i % 2 ? 1 : -1), 16, 184), tri(42 + graine(i + 41) * 150 + t * (18 + 16 * graine(i + 6)) * (i % 3 ? 1 : -1), 40, bas - 8)]);
  const surface = nl > 0 && (ng > 0 || hL < 150) && !f.sup;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <defs><linearGradient id="ee-verre" x1="0" x2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.5" stopColor="#f8fafc"/><stop offset="1" stopColor="#e0f2fe"/></linearGradient></defs>
      <rect x="10" y="10" width="180" height={bas - 4} rx="6" fill="url(#ee-verre)" stroke="#64748b" strokeWidth="2"/>
      {nl > 0 && <rect x="12" y={bas - hS - hL} width="176" height={hL} fill="#ccfbf1" opacity="0.8"/>}
      {surface && <line x1="12" x2="188" y1={bas - hS - hL} y2={bas - hS - hL} stroke="#14b8a6" strokeWidth="1.6"/>}
      {f.sup && <rect x="12" y="40" width="176" height={bas - 42} fill="#f3e8ff" opacity="0.7"/>}
      {piston && <g><rect x="12" y={hautGaz - 14} width="176" height="14" fill="#94a3b8" stroke="#475569"/><rect x="94" y="0" width="12" height={Math.max(0, hautGaz - 14)} fill="#64748b"/>
        <text x="100" y={hautGaz - 3} textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">piston (1 bar)</text></g>}
      {mols.map(([x, y], i) => <G key={i} x={x} y={y} fill={coul}/>)}
      <rect x="14" y={bas + 4} width="172" height="12" rx="4" fill={chauffe ? '#f97316' : '#cbd5e1'} stroke={chauffe ? '#c2410c' : '#94a3b8'}/>
      {chauffe && <text x="100" y={bas + 14} textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">chauffage</text>}
    </svg>);
}

// ---------- courbe de chauffe ----------
export function CourbeChauffe({ m, P, tSim, aria, maxWidth = 560 }) {
  const ref = useRef(null), etroit = useEtroit(ref, 430);
  const [E1, E2, E3] = M.etapesChauffe(m), tTot = (E1 + E2 + E3) / P;
  const W = 400, H = 250, x0 = 46, x1 = 388, y0 = 214, y1 = 16, Tmax = 90;
  const X = t => x0 + t / tTot * (x1 - x0), Y = T => y0 - T / Tmax * (y0 - y1);
  const pts = []; for (let k = 0; k <= 200; k++) { const t = tTot * k / 200; pts.push([t, M.chauffe(m, P * t).T]); }
  const d = a => a.map(([t, T], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(T).toFixed(1)}`).join(' ');
  const fait = pts.filter(([t]) => t <= tSim); if (tSim > 0 && tSim < tTot) fait.push([tSim, M.chauffe(m, P * tSim).T]);
  const pasT = etroit ? (tTot > 1000 ? 500 : tTot > 400 ? 200 : 100) : tTot > 2000 ? 500 : tTot > 800 ? 200 : tTot > 300 ? 100 : 50, F = etroit ? 1.35 : 1;
  const cur = M.chauffe(m, P * Math.min(tSim, tTot));
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#f8fafc" stroke={C.grille}/>
      {[0, 20, 40, 60, 80].map(T => <g key={T}><line x1={x0} x2={x1} y1={Y(T)} y2={Y(T)} stroke={C.grille}/><text x={x0 - 5} y={Y(T) + 4} textAnchor="end" fontSize={12.5 * F} fill={C.gris}>{T}</text></g>)}
      {Array.from({ length: Math.floor(tTot / pasT) + 1 }, (_, k) => k * pasT).map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={y0} y2={y0 + 4} stroke={C.gris}/><text x={X(t)} y={y0 + 16} textAnchor="middle" fontSize={12.5 * F} fill={C.gris}>{t}</text></g>)}
      <text x={x1} y={y0 + 31} textAnchor="end" fontSize={13 * F} fontWeight="700" fill={C.ink}>durée de chauffage (s)</text>
      <text x={x0 + 4} y={y1 + 14} fontSize={13 * F} fontWeight="700" fill={C.ink}>T (°C)</text>
      <line x1={x0} x2={x1} y1={Y(M.CY.Teb)} y2={Y(M.CY.Teb)} stroke={C.ambre} strokeDasharray="4 4"/>
      <line x1={x0} x2={x1} y1={Y(M.CY.Tfus)} y2={Y(M.CY.Tfus)} stroke={C.bleu} strokeDasharray="4 4"/>
      <path d={d(pts)} fill="none" stroke="#cbd5e1" strokeWidth="2.5"/>
      <path d={d(fait)} fill="none" stroke={C.rouge} strokeWidth="3.4" strokeLinejoin="round"/>
      {tSim >= E1 / P && <text x={X(E1 / P / 2)} y={Y(M.CY.Tfus) - 8} textAnchor="start" fontSize={12.5 * F} fontWeight="700" fill={C.bleu} style={halo}>palier de fusion, {fr(M.CY.Tfus, 1)} °C</text>}
      {tSim >= (E1 + E2) / P + E3 / P / 3 && <text x={X((E1 + E2) / P) + 6} y={Y(M.CY.Teb) - 8} fontSize={12.5 * F} fontWeight="700" fill={C.ambre} style={halo}>palier d’ébullition, {fr(M.CY.Teb, 1)} °C</text>}
      {tSim > 0 && tSim < tTot && <circle cx={X(tSim)} cy={Y(cur.T)} r="5.5" fill={C.rouge} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ---------- cartes « À retenir » ----------
export function SvgDiagrammeCarte() {
  return (
    <svg viewBox="0 0 300 214" role="img" aria-label="Diagramme d’état d’un corps pur : trois domaines solide, liquide et gaz séparés par les courbes de fusion, de vaporisation et de sublimation ; elles se rejoignent au point triple ; la courbe de vaporisation s’arrête au point critique, au-delà duquel on a un fluide supercritique." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <path d="M40,190 L40,14 L126,14 Q116,80 110,130 Q76,166 40,190 Z" fill={C.solide}/>
      <path d="M110,130 Q116,80 126,14 L220,14 L220,70 Q168,96 110,130 Z" fill={C.liquide}/>
      <path d="M40,190 Q76,166 110,130 Q168,96 220,70 L290,70 L290,190 Z" fill={C.gaz}/>
      <rect x="220" y="14" width="70" height="56" fill={C.super}/>
      <path d="M40,190 Q76,166 110,130" fill="none" stroke={C.ink} strokeWidth="2.2"/><path d="M110,130 Q168,96 220,70" fill="none" stroke={C.ink} strokeWidth="2.2"/><path d="M110,130 Q116,80 126,14" fill="none" stroke={C.ink} strokeWidth="2.2"/>
      <circle cx="110" cy="130" r="4.5" fill={C.ink}/><circle cx="220" cy="70" r="4.5" fill={C.violet}/>
      <text x="118" y="150" fontSize="12.5" fontWeight="700" fill={C.ink}>point triple</text><text x="288" y="96" textAnchor="end" fontSize="12.5" fontWeight="700" fill={C.violet}>point critique</text>
      <text x="70" y="74" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={COUL_ETAT.solide}>solide</text><text x="172" y="44" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={COUL_ETAT.liquide}>liquide</text>
      <text x="210" y="160" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={COUL_ETAT.gaz}>gaz</text>
      <text x="255" y="37" textAnchor="middle" fontSize="11" fontWeight="700" fill={C.violet}>fluide</text><text x="255" y="51" textAnchor="middle" fontSize="11" fontWeight="700" fill={C.violet}>supercritique</text>
      <line x1="40" x2="40" y1="190" y2="8" stroke={C.ink} strokeWidth="1.6"/><line x1="40" x2="296" y1="190" y2="190" stroke={C.ink} strokeWidth="1.6"/>
      <text x="44" y="206" fontSize="13" fill={C.ink}>T →</text><text x="14" y="20" fontSize="13" fill={C.ink}>p ↑</text>
    </svg>);
}
export function SvgChangementsCarte() {
  const P = { solide: [150, 34], gaz: [48, 178], liquide: [252, 178] };
  // [de, vers, nom, reçue ?] ; la flèche rouge (énergie reçue) est du côté extérieur du triangle
  const ARCS = [['solide', 'liquide', 'fusion', true], ['liquide', 'solide', 'solidification', false], ['solide', 'gaz', 'sublimation', true], ['gaz', 'solide', 'condensation', false], ['liquide', 'gaz', 'vaporisation', true], ['gaz', 'liquide', 'liquéfaction', false]];
  const G = [150, 130];
  const fl = ([a, b, nom, recue]) => {
    const A = P[a], B = P[b], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    let nx = -uy, ny = ux; const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; if ((mx + nx - G[0]) ** 2 + (my + ny - G[1]) ** 2 < (mx - G[0]) ** 2 + (my - G[1]) ** 2) { nx = -nx; ny = -ny; }
    const o = recue ? 5 : -5, coul = recue ? C.rouge : C.bleu, r0 = 30, r1 = 34;
    const x1 = A[0] + ux * r0 + nx * o, y1 = A[1] + uy * r0 + ny * o, x2 = B[0] - ux * r1 + nx * o, y2 = B[1] - uy * r1 + ny * o;
    let ang = Math.atan2(uy, ux) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    const lo = recue ? 16 : -18, tx = mx + nx * lo, ty = my + ny * lo;
    return <g key={nom}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={coul} strokeWidth="2.4" markerEnd={`url(#ee-fl-${recue ? 'r' : 'b'})`}/>
      <text x={tx} y={ty} transform={`rotate(${ang.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})`} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="700" fill={coul}>{nom}</text></g>;
  };
  return (
    <svg viewBox="0 0 300 220" role="img" aria-label="Les six changements d’état. Fusion, vaporisation et sublimation : le corps reçoit de l’énergie, ΔH positif. Solidification, liquéfaction et condensation : le corps cède de l’énergie, ΔH négatif." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <defs>{[['r', C.rouge], ['b', C.bleu]].map(([k, c]) => <marker key={k} id={`ee-fl-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={c}/></marker>)}</defs>
      {ARCS.map(fl)}
      {[['solide', C.solide], ['liquide', C.liquide], ['gaz', C.gaz]].map(([n, f]) => <g key={n}><rect x={P[n][0] - 30} y={P[n][1] - 13} width="60" height="26" rx="8" fill={f} stroke={COUL_ETAT[n]}/><text x={P[n][0]} y={P[n][1] + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={COUL_ETAT[n]}>{n}</text></g>)}
      <text x="4" y="14" fontSize="12" fontWeight="700" fill={C.rouge}>rouge : ΔH &gt; 0 (reçue)</text><text x="296" y="14" textAnchor="end" fontSize="12" fontWeight="700" fill={C.bleu}>bleu : ΔH &lt; 0 (cédée)</text>
    </svg>);
}
export function SvgFormulesCarte() {
  return (
    <svg viewBox="0 0 300 176" role="img" aria-label="Changement d’état à pression et température constantes : ΔH égale m fois L. Sans changement d’état, pour une phase condensée : ΔH égale m fois c fois ΔT." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <rect x="4" y="4" width="292" height="78" rx="10" fill="#eff6ff" stroke="#93c5fd"/>
      <text x="14" y="24" fontSize="12.5" fill={C.gris}>changement d’état (p et T constantes)</text>
      <text x="150" y="54" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.bleu}>ΔH = m · L</text>
      <text x="150" y="74" textAnchor="middle" fontSize="12" fill={C.gris}>J = kg × J·kg⁻¹</text>
      <rect x="4" y="92" width="292" height="80" rx="10" fill="#fff7ed" stroke="#fdba74"/>
      <text x="14" y="112" fontSize="12.5" fill={C.gris}>solide ou liquide qui change de température</text>
      <text x="150" y="142" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.orange}>ΔH = m · c · ΔT</text>
      <text x="150" y="162" textAnchor="middle" fontSize="12" fill={C.gris}>J = kg × J·kg⁻¹·K⁻¹ × K</text>
    </svg>);
}
export function SvgCourbeCarte() {
  return (
    <svg viewBox="0 0 300 182" role="img" aria-label="Courbe de chauffe d’un corps pur à pression constante : la température monte quand une phase s’échauffe, ΔH égale m c ΔT ; elle reste constante pendant un changement d’état, ΔH égale m L ; les paliers sont la fusion puis l’ébullition." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="30" x2="30" y1="160" y2="10" stroke={C.ink} strokeWidth="1.6"/><line x1="30" x2="292" y1="160" y2="160" stroke={C.ink} strokeWidth="1.6"/>
      <text x="34" y="18" fontSize="13" fill={C.ink}>T</text><text x="290" y="176" textAnchor="end" fontSize="12.5" fill={C.ink}>énergie reçue →</text>
      <path d="M30,150 L60,124 L112,124 L150,52 L250,52 L280,30" fill="none" stroke={C.rouge} strokeWidth="3"/>
      <text x="86" y="117" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.bleu}>fusion</text>
      <text x="86" y="140" textAnchor="middle" fontSize="12" fill={C.bleu}>m · L(fusion)</text>
      <text x="200" y="45" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.ambre}>ébullition</text>
      <text x="200" y="68" textAnchor="middle" fontSize="12" fill={C.ambre}>m · L(vaporisation)</text>
      <text x="116" y="96" textAnchor="end" fontSize="12" fill={C.orange}>m · c · ΔT</text>
    </svg>);
}
