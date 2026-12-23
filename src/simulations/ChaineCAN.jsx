// La chaîne de mesure en direct : on chauffe le bain, la tension Ur monte, le convertisseur la découpe en un nombre entier N.
import { useState } from "react";
import { KIT } from "../commun";

const fr = (x, d) => x.toFixed(d).replace('.', ',');

export default function ChaineCAN({ points, bits = 10, vmin = 0, vmax = 5, modele, voirN = false, voirT = false }) {
  const pts = [...points].sort((a, b) => a.t - b.t);
  const tMin = Math.ceil(pts[0].t + 1), tMax = Math.floor(pts[pts.length - 1].t - 1);
  const [T, setT] = useState(() => Math.round((tMin + tMax) / 2));
  // Ur à cette température : on inverse le modèle d’étalonnage (croissant), pour que seul le découpage du CAN crée un écart
  let u = pts[0].u, haut = pts[pts.length - 1].u;
  for (let k = 0; k < 40; k++) { const m = (u + haut) / 2; if (modele(m) < T) u = m; else haut = m; }
  const q = Math.max(1e-9, vmax - vmin) / (2 ** bits - 1), N = Math.max(0, Math.min(2 ** bits - 1, Math.floor((u - vmin) / q + 1e-9)));
  const f = (T - tMin) / (tMax - tMin);
  const binaire = N.toString(2).padStart(bits, '0').split('');
  const flot = <path d="M 0 0 H 36 M 28 -6 L 36 0 L 28 6" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <div>
      <svg viewBox="0 0 400 210" role="img" className="sans-zoom" aria-label={`Bain à ${fr(T, 0)} degrés : tension Ur de ${fr(u, 2)} volts aux bornes de la résistance.`}
        style={{ display: 'block', width: '100%', maxWidth: 520, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 12 }}>
        <rect x="16" y="66" width="92" height="88" rx="8" fill={`rgb(${Math.round(150 + 105 * f)},${Math.round(205 - 90 * f)},${Math.round(250 - 140 * f)})`} opacity="0.6" />
        <path d="M 12 50 V 146 Q 12 156 22 156 H 102 Q 112 156 112 146 V 50" fill="none" stroke="#334155" strokeWidth="3" />
        {/* CTN plongée dans le bain */}
        <path d="M 46 24 V 118 M 56 24 V 118" stroke="#1f2937" strokeWidth="2.5" /><ellipse cx="51" cy="126" rx="12" ry="14" fill="#1f2937" /><text x="51" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill={KIT.txt}>CTN</text>
        {/* thermomètre */}
        <rect x="82" y="28" width="12" height="104" rx="6" fill="#fff" stroke="#475569" strokeWidth="2" /><rect x="85" y={126 - 92 * f} width="6" height={6 + 92 * f} fill="#dc2626" /><circle cx="88" cy="136" r="10" fill="#dc2626" stroke="#475569" strokeWidth="2" />
        <text x="62" y="178" textAnchor="middle" fontSize="18" fontWeight="800" fill="#b91c1c">{fr(T, 0)} °C</text>
        <g transform="translate(118 104)">{flot}</g>
        {/* tension */}
        <rect x="160" y="78" width="92" height="52" rx="8" fill="#1e293b" /><rect x="166" y="84" width="80" height="40" rx="4" fill="#bbf7d0" />
        <text x="206" y="111" textAnchor="middle" fontSize="19" fontWeight="800" fill="#14532d">{fr(u, 2)} V</text>
        <text x="206" y="70" textAnchor="middle" fontSize="14" fontWeight="700" fill={KIT.txt}>Ur</text>
        <g transform="translate(260 104)">{flot}</g>
        {/* convertisseur */}
        <rect x="304" y="58" width="84" height="92" rx="10" fill="#312e81" />
        {[72, 90, 108, 126].map(y => <path key={y} d={`M 304 ${y} h -7 M 388 ${y} h 7`} stroke="#64748b" strokeWidth="4" />)}
        <text x="346" y="94" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff">CAN</text>
        <text x="346" y="116" textAnchor="middle" fontSize="13" fill="#c7d2fe">{bits} bits</text>
        <text x="346" y="138" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fde68a">{voirN ? `N = ${N}` : 'N = ?'}</text>
        {voirN && <g>{binaire.map((c, k) => { const w = Math.min(30, 370 / bits), x = 200 - w * bits / 2 + k * w; return <g key={k}><circle cx={x + w / 2} cy="194" r={Math.min(9, w / 2 - 2)} fill={c === '1' ? '#f59e0b' : '#e2e8f0'} stroke="#92400e" strokeWidth="1" /></g>; })}</g>}
      </svg>
      <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '8px auto 0', maxWidth: 520 }}>Chauffer ou refroidir le bain
        <input type="range" min={tMin} max={tMax} step="0.5" value={T} onChange={e => setT(+e.target.value)} style={{ width: '100%', accentColor: '#dc2626' }} /></label>
      {voirT && <div style={{ textAlign: 'center', fontSize: 14.5, color: KIT.txt }}>La carte affiche : T = modèle(N × q) = <strong>{fr(modele(vmin + N * q), 2)} °C</strong> pour un bain à {fr(T, 2)} °C</div>}
      {voirN && <div style={{ textAlign: 'center', fontSize: 13, color: KIT.txt2 }}>Les {bits} voyants sont les bits du nombre N.</div>}
    </div>);
}
