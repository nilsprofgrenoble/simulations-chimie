// Scène animée de la simulation 369 : le banc Kofler (barre chauffante à gradient de température), les échantillons déposés en traînées et la lecture au curseur.
import { useRef, useId } from "react";
import { useEtroit } from "./exploAnim";
import * as M from "./fusionModele";

const CSS = `
.fu-cur { cursor: ew-resize; touch-action: none; }
@media (prefers-reduced-motion: no-preference) { .fu-halo { animation: fu-halo 1.3s ease-in-out infinite; } }
@keyframes fu-halo { 0%,100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.3; } }
`;
const X0 = 108, XL = 460, LH = 46, Y0 = 70;
// échantillons : [{ nom, Tf, w }] ; chauffe : 0 à 1 (le gradient s'installe) ; b : décalage de l'échelle ; curseur : température LUE (ou null) ; onCurseur(Tlue)
export function BancScene({ echantillons, chauffe = 1, b = 0, curseur = null, onCurseur = null, etiquettes = [], focus = null }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560), fs = etroit ? 17 : 13.5, uid = useId().replace(/:/g, '');
  const n = echantillons.length, H = Y0 + n * LH + 100, W = X0 + XL + 86;
  const xs = T => X0 + M.xT(T) * XL;                      // abscisse d'une température réelle
  const loc = x => M.TMIN + (M.Tx((x - X0) / XL) - M.TMIN) * chauffe; // température locale pendant la mise en chauffe
  const cols = [];
  for (let x = X0; x < X0 + XL; x += 4) cols.push(x);
  const runs = ech => { const r = []; cols.forEach(x => { const e = M.etat(ech.Tf, ech.w, loc(x + 2)); const l = r[r.length - 1]; if (l && l.e === e) l.w += 4; else r.push({ e, x, w: 4 }); }); return r; };
  const cx = curseur != null ? xs(curseur - b) : null;
  const clic = ev => {
    if (!onCurseur) return; const sv = ev.currentTarget.ownerSVGElement || ev.currentTarget, r = sv.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (W / r.width), T = M.Tx(Math.min(1, Math.max(0, (x - X0) / XL))) + b; onCurseur(Math.round(T * 2) / 2);
  };
  const ticks = [50, 100, 150, 200, 250];
  return (
    <div ref={ref}>
      <style>{CSS}</style>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 640, margin: '0 auto', touchAction: 'pan-y' }} role="img"
        aria-label={`Banc Kofler : barre chauffante, froide à gauche et chaude à droite. ${echantillons.map(e => `Échantillon ${e.nom}`).join(', ')}. ${curseur != null ? `Curseur de lecture à ${M.nb(curseur, 0)} degrés Celsius.` : ''}`}>
        <defs>
          <linearGradient id={`g${uid}`} x1="0" x2="1"><stop offset="0" stopColor="#bfdbfe"/><stop offset="0.5" stopColor="#fde68a"/><stop offset="1" stopColor="#f87171"/></linearGradient>
          <linearGradient id={`m${uid}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
          <pattern id={`p${uid}`} width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#ffffff"/><circle cx="1.5" cy="1.5" r="0.9" fill="#cbd5e1"/><circle cx="4" cy="3.8" r="0.8" fill="#e2e8f0"/></pattern>
        </defs>
        <rect width={W} height={H} fill="#f8fafc"/>
        {/* barre */}
        <rect x={X0 - 14} y={Y0 - 30} width={XL + 28} height={n * LH + 38} rx="8" fill={`url(#m${uid})`} stroke="#475569" strokeWidth="2.4"/>
        <rect x={X0} y={Y0 - 22} width={XL} height="10" fill={`url(#g${uid})`} opacity={0.25 + 0.75 * chauffe} stroke="#64748b" strokeWidth="1"/>
        <text x={X0 - 18} y={Y0 - 14} textAnchor="end" fontSize={fs} fontWeight="800" fill="#1d4ed8" stroke="#f8fafc" strokeWidth="3.5" paintOrder="stroke">froid</text>
        <text x={X0 + XL + 18} y={Y0 - 14} fontSize={fs} fontWeight="800" fill="#b91c1c" stroke="#f8fafc" strokeWidth="3.5" paintOrder="stroke">chaud</text>
        {/* échantillons */}
        {echantillons.map((e, i) => { const y = Y0 + i * LH; return (
          <g key={e.nom}>
            <rect x={X0} y={y - 4} width={XL} height="26" fill="#475569" opacity="0.25"/>
            {runs(e).map((r, k) => r.e === 'solide' ? <rect key={k} x={r.x} y={y} width={r.w} height="18" fill={`url(#p${uid})`}/>
              : r.e === 'pateux' ? <g key={k}><rect x={r.x} y={y} width={r.w} height="18" fill="#cbd5e1"/><rect x={r.x} y={y + 6} width={r.w} height="6" fill="#e2e8f0" opacity="0.8"/></g>
              : <g key={k}><rect x={r.x} y={y + 1} width={r.w} height="16" rx="3" fill="#7dd3fc" opacity="0.85"/><rect x={r.x} y={y + 3} width={r.w} height="3" fill="#fff" opacity="0.7"/></g>)}
            <text x={X0 - 22} y={y + 14} textAnchor="end" fontSize={fs} fontWeight="800" fill={focus === e.nom ? '#c2410c' : '#0f172a'} stroke="#e2e8f0" strokeWidth="3.5" paintOrder="stroke">{e.nom}</text>
          </g>); })}
        {/* échelle lue (décalée de b) */}
        <line x1={X0} y1={Y0 + n * LH + 12} x2={X0 + XL} y2={Y0 + n * LH + 12} stroke="#334155" strokeWidth="2"/>
        {ticks.map(T => <g key={T}><line x1={xs(T)} y1={Y0 + n * LH + 6} x2={xs(T)} y2={Y0 + n * LH + 18} stroke="#334155" strokeWidth="2"/>
          <text x={xs(T)} y={Y0 + n * LH + 36} textAnchor="middle" fontSize={fs} fill="#0f172a" fontWeight="700" stroke="#f8fafc" strokeWidth="3" paintOrder="stroke">{T + b} °C</text></g>)}
        {etiquettes.includes('gradient') && <text x={X0 + XL / 2} y={Y0 - 38} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="3.5" paintOrder="stroke">la température augmente de gauche à droite</text>}
        {etiquettes.includes('limite') && <text x={X0 + XL / 2} y={H - 8} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="3.5" paintOrder="stroke">solide à gauche, liquide à droite : la limite donne la température de fusion</text>}
        {/* curseur */}
        {onCurseur && <rect x={X0 - 10} y={Y0 - 30} width={XL + 20} height={n * LH + 40} fill="transparent" className="fu-cur" onPointerDown={ev => { ev.currentTarget.setPointerCapture?.(ev.pointerId); clic(ev); }} onPointerMove={ev => { if (ev.buttons) clic(ev); }}/>}
        {cx != null && <g pointerEvents="none">
          <line x1={cx} y1={Y0 - 30} x2={cx} y2={Y0 + n * LH + 10} stroke="#c2410c" strokeWidth="2.6" className="fu-halo"/>
          <polygon points={`${cx - 8},${Y0 - 36} ${cx + 8},${Y0 - 36} ${cx},${Y0 - 24}`} fill="#c2410c"/>
          <rect x={Math.min(Math.max(cx - 50, 4), W - 104)} y={Y0 + n * LH + 46} width="100" height="26" rx="6" fill="#fff" stroke="#c2410c" strokeWidth="1.8"/>
          <text x={Math.min(Math.max(cx, 54), W - 54)} y={Y0 + n * LH + 64} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill="#c2410c">{M.nb(curseur, 0)} °C</text></g>}
      </svg>
      {onCurseur && <label style={{ display: 'block', marginTop: 6, fontSize: 13.5, fontWeight: 700, color: '#475569' }}>Position du curseur de lecture : {M.nb(curseur ?? M.TMIN + b, 0)} °C
        <input type="range" min={M.TMIN + b} max={M.TMAX + b} step={0.5} value={curseur ?? M.TMIN + b} onChange={ev => onCurseur(+ev.target.value)} style={{ width: '100%', minHeight: 44 }} aria-label="Curseur de lecture de la température"/></label>}
    </div>);
}
