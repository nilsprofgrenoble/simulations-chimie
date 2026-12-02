import { useRef } from "react";
import * as M from "./indModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 335 : un hémicylindre transparent (indice n inconnu) posé sur un rapporteur gradué au degré, face plane horizontale, centre O.
//  mode « refraction » : le laser est dans l’air (en haut à gauche), le rayon entre par la face plane en O et sort sans déviation par la face courbe (rayon radial) ;
//  mode « limite »    : le laser est dans le milieu (en bas à gauche), le rayon entre sans déviation par la face courbe et arrive en O sur la face plane, vers l’air.
// Les angles sont lus au degré le plus proche (étiquettes) : c’est la mesure ; le rayon dessiné suit l’angle exact.
// Les points lumineux avancent à la célérité c/n (plus lentement et plus serrés dans le milieu d’indice plus grand).
const RAD = Math.PI / 180, LASER = '#e11d48', ROUGE = '#be123c';
const geom = etroit => etroit
  ? { W: 420, H: 500, xO: 210, yO: 250, Rg: 150, Rb: 128, fs: 13, fl: 15, pasLab: 30 }
  : { W: 770, H: 440, xO: 385, yO: 226, Rg: 168, Rb: 146, fs: 12, fl: 15, pasLab: 10 };
const fond = n => 0.05 + 0.22 * (n - 1) / 1.0;

export function SceneInd({ mode = 'refraction', nVrai, i, t = 0, etroit = false, onDrag = null, aria, lectures = true, iMax = 89 }) {
  const g = geom(etroit), { W, H, xO, yO, Rg, Rb, fs, fl, pasLab } = g, svgRef = useRef(null);
  const sin = Math.sin(i * RAD), cos = Math.cos(i * RAD);
  const lim = mode === 'limite';
  // trajet : incident → O ; réfléchi ; réfracté
  const rVrai = lim ? (nVrai * sin <= 1 ? Math.asin(nVrai * sin) / RAD : null) : Math.asin(sin / nVrai) / RAD;
  const rs = rVrai == null ? 0 : Math.sin(rVrai * RAD), rc = rVrai == null ? 0 : Math.cos(rVrai * RAD);
  const Rs = Rg + 16, Rf = Rg + 4;
  // incident : à gauche ; haut (réfraction) ou bas (limite)
  const S = lim ? [xO - Rs * sin, yO + Rs * cos] : [xO - Rs * sin, yO - Rs * cos];
  const Pref = lim ? [xO + Rf * sin, yO + Rf * cos] : [xO + Rf * sin, yO - Rf * cos];     // réfléchi (même côté que l’incident)
  const Pt = rVrai == null ? null : lim ? [xO + Rf * rs, yO - Rf * rc] : [xO + Rf * rs, yO + Rf * rc];
  const nInc = lim ? nVrai : 1, nRef = lim ? nVrai : 1, nTr = lim ? 1 : nVrai;
  const placer = ev => { const svg = svgRef.current; if (!svg || !onDrag) return; const p = coordSvg(svg, ev); const a = lim ? Math.atan2(xO - p.X, p.Y - yO) / RAD : Math.atan2(xO - p.X, yO - p.Y) / RAD; onDrag(Math.max(0, Math.min(iMax, Math.round(a)))); };
  const rayon = (A, B, n, op, cle) => {
    const gap = 24 / n, v = 72 / n, d = `M${A[0].toFixed(1)},${A[1].toFixed(1)} L${B[0].toFixed(1)},${B[1].toFixed(1)}`;
    return (<g key={cle}>
      <path d={d} stroke={LASER} strokeWidth="3" strokeLinecap="round" opacity={0.5 * op} fill="none"/>
      <path d={d} stroke={LASER} strokeWidth="7" strokeLinecap="round" fill="none" strokeDasharray={`0.1 ${gap.toFixed(2)}`} strokeDashoffset={(-v * t).toFixed(2)} opacity={op}/>
    </g>);
  };
  // graduations : ticks tous les 1°, 5°, 10° ; angle α mesuré à partir de la normale (verticale), côté haut ou bas
  const traits = [];
  for (const haut of [true, false]) for (const cote of [-1, 1]) for (let a = 0; a <= 90; a++) {
    if (a === 0 && cote === 1) continue;
    const L = a % 10 === 0 ? 11 : a % 5 === 0 ? 7 : 4, s = Math.sin(a * RAD), c = Math.cos(a * RAD), sy = haut ? -1 : 1;
    traits.push(`M${(xO + cote * (Rg - L) * s).toFixed(1)},${(yO + sy * (Rg - L) * c).toFixed(1)}L${(xO + cote * Rg * s).toFixed(1)},${(yO + sy * Rg * c).toFixed(1)}`);
  }
  const etiq = [];
  for (const haut of [true, false]) for (const cote of [-1, 1]) for (let a = 0; a <= 90; a += pasLab) {
    if (a === 0 && cote === 1) continue;
    const s = Math.sin(a * RAD), c = Math.cos(a * RAD), sy = haut ? -1 : 1, rr = Rg + 11;
    etiq.push(<text key={`${haut}${cote}${a}`} x={xO + cote * rr * s} y={yO + sy * rr * c + 4} textAnchor="middle" fontSize={fs} fill="#475569">{a}</text>);
  }
  // marques de lecture : sur le cercle gradué, là où chaque rayon le coupe
  const marque = (ang, haut, cote, txt, col, decal = 0) => {
    const s = Math.sin(ang * RAD), c = Math.cos(ang * RAD), sy = haut ? -1 : 1, x = xO + cote * Rg * s, y = yO + sy * Rg * c;
    const a2 = Math.min(90, ang + decal), s2 = Math.sin(a2 * RAD), c2 = Math.cos(a2 * RAD);
    const lx = xO + cote * (Rg + (etroit ? 32 : 40)) * s2, ly = yO + sy * (Rg + (etroit ? 32 : 40)) * c2;
    return (<g>
      <circle cx={x} cy={y} r="4.5" fill="none" stroke={col} strokeWidth="2.2"/>
      <text x={lx} y={ly + 5} textAnchor={cote < 0 ? (s2 > 0.7 ? 'end' : 'middle') : (s2 > 0.7 ? 'start' : 'middle')} fontSize={fl} fontWeight="800" fill={col} stroke="#f8fafc" strokeWidth="3" paintOrder="stroke">{txt}</text>
    </g>);
  };
  const iLu = M.lire(i), rLu = rVrai == null ? null : M.lire(rVrai);
  const opRef = rVrai == null ? 1 : 0.45;
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden', background: '#f8fafc', borderRadius: 12 }}>
      <rect x="0" y="0" width={W} height={H} fill="#f1f5f9"/>
      <circle cx={xO} cy={yO} r={Rg + 2} fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2"/>
      <path d={`M${xO - Rb},${yO} A${Rb},${Rb} 0 0 0 ${xO + Rb},${yO} Z`} fill="#0ea5e9" opacity={fond(nVrai)} stroke="#0369a1" strokeWidth="1.6"/>
      <text x={xO - Rb * 0.5} y={yO + Rb * 0.5} textAnchor="middle" fontSize={fl} fontWeight="800" fill="#0369a1">milieu inconnu</text>
      <text x={xO - Rb * 0.5} y={yO + Rb * 0.5 + fl + 3} textAnchor="middle" fontSize={fs + 1} fill="#0369a1">(hémicylindre)</text>
      <line x1={xO - Rb - 14} x2={xO + Rb + 14} y1={yO} y2={yO} stroke="#334155" strokeWidth="2.4"/>
      <line x1={xO} x2={xO} y1={yO - Rg - 4} y2={yO + Rg + 4} stroke="#334155" strokeWidth="1.6" strokeDasharray="6 5"/>
      <path d={traits.join('')} stroke="#64748b" strokeWidth="1" fill="none"/>
      {etiq}
      <circle cx={xO} cy={yO} r="4.5" fill="#0f172a"/><text x={xO - 9} y={yO + 18} textAnchor="end" fontSize={fl} fontWeight="800" fill="#0f172a">O</text>
      <text x={xO + 6} y={yO - Rg - 24 + (etroit ? 8 : 0)} fontSize={fs + 1} fill="#334155">normale</text>
      {rayon(S, [xO, yO], nInc, 1, 'inc')}
      {rayon([xO, yO], Pref, nRef, opRef, 'ref')}
      {Pt && rayon([xO, yO], Pt, nTr, 0.9, 'rfr')}
      {lim && rVrai == null && <text x={xO + 14} y={yO - 18} fontSize={fl} fontWeight="800" fill={ROUGE}>{etroit ? 'pas de rayon réfracté' : 'aucun rayon réfracté'}</text>}
      {lectures && i > 0 && marque(i, !lim, -1, `i = ${iLu}°`, '#0f172a', 14)}
      {lectures && rLu != null && rVrai > 0 && marque(rVrai, lim, 1, `r = ${rLu}°`, '#0369a1')}
      <g transform={`translate(${S[0].toFixed(1)} ${S[1].toFixed(1)}) rotate(${(Math.atan2(yO - S[1], xO - S[0]) / RAD).toFixed(1)})`}>
        <rect x="-26" y="-8" width="30" height="16" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="1.6"/><circle cx="4" cy="0" r="4" fill={LASER}/>
      </g>
      <circle cx={S[0]} cy={S[1]} r="26" fill="#fde047" opacity={onDrag ? 0.38 : 0} className="xa-poignee" style={{ cursor: onDrag ? 'grab' : 'default', touchAction: 'none' }} onPointerDown={e => { if (!onDrag) return; e.currentTarget.setPointerCapture(e.pointerId); placer(e); }} onPointerMove={e => { if (e.buttons) placer(e); }}/>
    </svg>);
}
