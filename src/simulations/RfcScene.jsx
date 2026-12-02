import { useRef } from "react";
import * as M from "./rfcModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 336 : champ de vision d’un réfractomètre de type Abbe + échelle de lecture.
//  Le champ est partagé entre une zone claire et une zone sombre : leur limite correspond à l’angle limite de réfraction entre l’échantillon et le prisme.
//  On tourne le bouton (lecture n_bouton) jusqu’à ce que la limite passe par le réticule ; l’échelle de droite défile avec le bouton et indique l’indice lu.
//  Position de la limite : y = cy − (n_vrai − n_bouton) × K ; K = r / 0,004 (le champ couvre ± 0,004 autour de la lecture).
const ROUGE = '#be123c', BLEU = '#0369a1';
const geom = etroit => etroit
  ? { W: 420, H: 330, cx: 118, cy: 165, r: 108, sx: 262, sw: 140, fs: 12, fl: 14 }
  : { W: 770, H: 462, cx: 230, cy: 210, r: 180, sx: 470, sw: 270, fs: 13, fl: 15 };

export function SceneRfc({ nVrai, nBouton, onBouton = null, etroit = false, T = 20, aria, pointe = true }) {
  const g = geom(etroit), { W, H, cx, cy, r, sx, sw, fs, fl } = g, K = r / 0.004, svgRef = useRef(null);
  const yb = cy - (nVrai - nBouton) * K;          // limite clair / sombre
  const dep = useRef(null);
  const nLu = M.lireN(nBouton);
  const bas = (y) => Math.max(cy - r, Math.min(cy + r, y));
  const ybC = bas(yb);
  // échelle : ticks tous les 0,0005, étiquette tous les 0,001
  const ticks = [];
  const n0 = Math.floor((nBouton - 0.0042) / 0.0005) * 0.0005;
  for (let k = 0; k < 20; k++) {
    const n = n0 + k * 0.0005, y = cy - (n - nBouton) * K;
    if (y < cy - r - 2 || y > cy + r + 2) continue;
    const gros = Math.abs(Math.round(n / 0.001) * 0.001 - n) < 1e-7;
    ticks.push(<g key={k}><line x1={sx} x2={sx + (gros ? 26 : 14)} y1={y} y2={y} stroke="#334155" strokeWidth={gros ? 2 : 1.4}/>{gros && <text x={sx + 32} y={y + 4.5} fontSize={fs} fill="#334155" paintOrder="stroke" stroke="#fff" strokeWidth="6">{n.toFixed(4).replace('.', ',')}</text>}</g>);
  }
  const demarrer = e => { if (!onBouton) return; e.currentTarget.setPointerCapture(e.pointerId); const p = coordSvg(svgRef.current, e); dep.current = { y: p.Y, n: nBouton }; };
  const deplacer = e => { if (!onBouton || !dep.current || !e.buttons) return; const p = coordSvg(svgRef.current, e); onBouton(Math.max(1.32, Math.min(1.40, Math.round((dep.current.n + (p.Y - dep.current.y) / K) * 1e4) / 1e4))); };
  const alignee = Math.abs(nBouton - nVrai) < 0.00012;
  const idc = 'rfc-champ-' + (etroit ? 't' : 'p');
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden', background: '#f8fafc', borderRadius: 12 }}>
      <defs>
        <clipPath id={idc}><circle cx={cx} cy={cy} r={r}/></clipPath><clipPath id={idc + 'e'}><rect x={sx - 10} y={cy - r} width={sw} height={2 * r} rx="10"/></clipPath>
        <linearGradient id={idc + 'f'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a"/><stop offset="1" stopColor="#fef3c7"/></linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r + 7} fill="#1e293b"/>
      <g clipPath={`url(#${idc})`}>
        <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill="#0f172a"/>
        <rect x={cx - r} y={cy - r} width={2 * r} height={Math.max(0, ybC - (cy - r))} fill={`url(#${idc}f)`}/>
        <rect x={cx - r} y={ybC - 5} width={2 * r} height="10" fill="#fff7ed" opacity="0.55"/>
        <rect x={cx - r} y={ybC - 1.5} width={2 * r} height="3" fill="#0ea5e9" opacity="0.5"/>
        <text x={cx + 14} y={cy - r + 46} fontSize={fl} fontWeight="800" fill="#92400e">zone claire</text>
        <text x={cx + 14} y={cy + r - 34} fontSize={fl} fontWeight="800" fill="#cbd5e1">zone sombre</text>
        {/* réticule */}
        <line x1={cx - r} x2={cx + r} y1={cy} y2={cy} stroke="#dc2626" strokeWidth="1.6" strokeDasharray="10 5"/>
        <line x1={cx} x2={cx} y1={cy - r} y2={cy + r} stroke="#dc2626" strokeWidth="1.6" strokeDasharray="10 5"/>
        <circle cx={cx} cy={cy} r="9" fill="none" stroke="#dc2626" strokeWidth="1.6"/>
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#475569" strokeWidth="2"/>
      {pointe && alignee && <text x={cx} y={cy + r + 26} textAnchor="middle" fontSize={fl} fontWeight="800" fill="#15803d">limite sur le réticule</text>}
      {/* échelle de lecture */}
      <rect x={sx - 10} y={cy - r} width={sw} height={2 * r} rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4"/>
      <line x1={sx - 14} x2={sx + sw - 18} y1={cy} y2={cy} stroke="#dc2626" strokeWidth="2.4"/>
      <g clipPath={`url(#${idc}e)`}>{ticks}</g>
      <polygon points={`${sx - 22},${cy - 8} ${sx - 22},${cy + 8} ${sx - 8},${cy}`} fill="#dc2626"/>
      <text x={sx - 10 + sw / 2} y={cy - r - 12} textAnchor="middle" fontSize={fl} fontWeight="800" fill="#334155">échelle : indice n</text>
      <g transform={`translate(${sx - 10} ${cy + r + 10})`}>
        <rect x="0" y="0" width={sw} height={etroit ? 28 : 34} rx="8" fill="#0f172a"/>
        <text x={sw / 2} y={etroit ? 19 : 23} textAnchor="middle" fontSize={etroit ? 14 : 17} fontWeight="800" fill="#f8fafc" fontFamily="ui-monospace, monospace">lu : n = {nLu.toFixed(4).replace('.', ',')}</text>
      </g>
      {T !== 20 && <text x={cx} y={cy - r - 14} textAnchor="middle" fontSize={fl} fontWeight="800" fill={ROUGE}>prisme à {T}{' '}°C</text>}
      <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill="#ffffff" opacity={onBouton ? 0.001 : 0} className="xa-poignee" style={{ cursor: onBouton ? 'ns-resize' : 'default', touchAction: 'none' }} onPointerDown={demarrer} onPointerMove={deplacer} onPointerUp={() => { dep.current = null; }}/>
    </svg>);
}
