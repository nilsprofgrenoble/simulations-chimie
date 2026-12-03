// Scènes de la simulation 372 « Mesurer avec un capteur » : le banc (seringue, manomètre de référence, capteur de pression, voltmètre)
// et la caractéristique de transfert U = f(P). Dessin pur : l'état vient du composant principal (Capteur.jsx), les calculs de capteurModele.js.
import { useRef } from "react";
import { coordSvg } from "./exploAnim";
import * as C from "./capteurModele";

const NB = C.NB, nb = C.nbf;
const TXT = '#0f172a', GRIS = '#475569', ORANGE = '#ea580c', BLEU = '#2563eb', VERT = '#15803d', ROUGE = '#dc2626';
const halo = { stroke: '#ffffff', strokeWidth: 3.5, paintOrder: 'stroke' };
// molécules de l'air enfermé : position relative dans le volume, décalage de l'agitation
const MOL = [[0.08, 0.25], [0.2, 0.7], [0.31, 0.35], [0.42, 0.8], [0.5, 0.2], [0.6, 0.55], [0.72, 0.3], [0.83, 0.75], [0.93, 0.45], [0.14, 0.5], [0.37, 0.58], [0.66, 0.85], [0.78, 0.12], [0.55, 0.4], [0.25, 0.15], [0.88, 0.62]];

export const StyleCapteur = () => (
  <style>{`
    @media (prefers-reduced-motion: no-preference) {
      .cp-mol { animation: cp-agite 0.9s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
      @keyframes cp-agite { 0% { transform: translate(-2px, 1.5px); } 50% { transform: translate(1.5px, -2px); } 100% { transform: translate(2px, 1px); } }
      .cp-pulse { animation: cp-p 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes cp-p { 0%, 100% { transform: scale(1); opacity: .85; } 50% { transform: scale(1.45); opacity: .3; } }
      .cp-fondu { animation: cp-f .35s ease-out; } @keyframes cp-f { from { opacity: 0; } to { opacity: 1; } }
    }
    .cp-poignee { cursor: grab; touch-action: none; outline: none; } .cp-poignee:active { cursor: grabbing; }
    .cp-poignee:focus-visible .cp-anneau { stroke: #0f172a; stroke-width: 3; }
  `}</style>);

// ---------- le banc de mesure ----------
// V : volume d'air (mL) ; pAff : pression affichée par le manomètre (null = masquée) ; uAff : tension lue par le voltmètre (V)
export function Banc({ V, setV, vMin = C.V_MIN, vMax = C.V_MAX, pAff, uAff, deplacable = true, invite = false, aria, nomCapteur = 'capteur|de pression' }) {
  const svgRef = useRef(null), prise = useRef(null);
  const face = 46 + V * 1.5, poigneeX = face + 150;
  const regle = v => setV && setV(Math.round(Math.max(vMin, Math.min(vMax, v)) * 2) / 2);
  const bas = ev => { if (!deplacable) return; ev.currentTarget.setPointerCapture(ev.pointerId); prise.current = coordSvg(svgRef.current, ev).X - poigneeX; };
  const bouge = ev => { if (prise.current == null) return; const X = coordSvg(svgRef.current, ev).X - prise.current; regle((X - 150 - 46) / 1.5); };
  const haut = () => { prise.current = null; };
  const touche = ev => {
    if (!deplacable) return;
    const pas = ev.shiftKey ? 5 : 1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); regle(V + pas); }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); regle(V - pas); }
  };
  const P = C.pDeV(V);
  return (
    <svg ref={svgRef} viewBox="0 0 400 244" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <defs>
        <linearGradient id="cp-verre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset="0.45" stopColor="#e0f2fe"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
        <linearGradient id="cp-boitier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a"/><stop offset="1" stopColor="#f59e0b"/></linearGradient>
        <linearGradient id="cp-gris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
        <filter id="cp-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.22"/></filter>
      </defs>
      <rect x="0" y="0" width="400" height="244" rx="14" fill="#f8fafc"/>
      <rect x="0" y="236" width="400" height="8" fill="#d6d3d1"/>
      {/* tuyau : seringue → manomètre et capteur */}
      <path d="M 30 64 H 24 Q 18 64 18 72 V 134 Q 18 140 26 140 H 170 V 150" fill="none" stroke="#94a3b8" strokeWidth="7" strokeLinejoin="round"/>
      <path d="M 30 64 H 24 Q 18 64 18 72 V 134 Q 18 140 26 140 H 170 V 150" fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinejoin="round"/>
      <line x1="62" y1="140" x2="62" y2="156" stroke="#94a3b8" strokeWidth="7"/><line x1="62" y1="140" x2="62" y2="156" stroke="#e2e8f0" strokeWidth="3"/>
      {/* seringue */}
      <text x="122" y="30" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={TXT}>seringue : air enfermé</text>
      <rect x="30" y="60" width="16" height="8" rx="2" fill="url(#cp-gris)" stroke={GRIS} strokeWidth="1"/>
      <rect x="44" y="46" width="160" height="36" rx="6" fill="url(#cp-verre)" stroke="#64748b" strokeWidth="1.6" filter="url(#cp-ombre)"/>
      <rect x="200" y="40" width="8" height="48" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.2"/>
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={46 + i * 15} x2={46 + i * 15} y1="46" y2={i % 5 === 0 ? 56 : 52} stroke="#475569" strokeWidth="1.2"/>)}
      {/* air enfermé : molécules qui s'agitent, plus serrées quand le volume diminue */}
      <rect x="47" y="49" width={Math.max(face - 48, 1)} height="30" fill="#bae6fd" opacity="0.35"/>
      {MOL.map(([fx, fy], i) => <circle key={i} className="cp-mol" style={{ animationDelay: `${-(i * 0.13) % 0.9}s` }} cx={49 + fx * (face - 53)} cy={52 + fy * 24} r="2.4" fill="#0284c7" opacity="0.8"/>)}
      {/* piston, tige et poussoir */}
      <rect x={face} y="48" width="7" height="32" rx="2" fill="#334155"/>
      <rect x={face + 7} y="60" width="143" height="8" rx="2" fill="url(#cp-gris)" stroke="#64748b" strokeWidth="1"/>
      <g className={deplacable ? 'cp-poignee' : undefined} tabIndex={deplacable ? 0 : undefined} role={deplacable ? 'slider' : undefined}
        aria-label={deplacable ? 'Poussoir de la seringue : glisser vers la gauche pour comprimer l’air' : undefined}
        aria-valuemin={deplacable ? vMin : undefined} aria-valuemax={deplacable ? vMax : undefined} aria-valuenow={deplacable ? V : undefined}
        aria-valuetext={deplacable ? `volume ${nb(V, 1)} mL` : undefined}
        onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} onKeyDown={touche}>
        <rect x={poigneeX - 26} y="26" width="52" height="76" fill="transparent"/>
        {invite && deplacable && <circle className="cp-pulse" cx={poigneeX + 4} cy="64" r="22" fill="none" stroke={ORANGE} strokeWidth="3"/>}
        <rect className="cp-anneau" x={poigneeX} y="40" width="10" height="48" rx="4" fill={deplacable ? ORANGE : '#64748b'} stroke="#7c2d12" strokeWidth="1.2"/>
        {deplacable && <text x={poigneeX + 5} y="108" textAnchor="middle" fontSize="14" fontWeight="800" fill={ORANGE} {...halo}>⇆</text>}
      </g>
      {/* manomètre de référence */}
      <g filter="url(#cp-ombre)"><rect x="8" y="156" width="118" height="76" rx="10" fill="url(#cp-gris)" stroke="#475569" strokeWidth="1.4"/></g>
      <text x="67" y="172" textAnchor="middle" fontSize="14" fontWeight="800" fill={TXT}>manomètre</text>
      <text x="67" y="187" textAnchor="middle" fontSize="14" fontWeight="800" fill={TXT}>de référence</text>
      <rect x="16" y="194" width="102" height="30" rx="5" fill={pAff == null ? '#475569' : '#0f172a'}/>
      <text x="67" y="215" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="ui-monospace, monospace" fill={pAff == null ? '#e2e8f0' : '#a7f3d0'}>{pAff == null ? 'masqué' : `${nb(pAff, 1)} kPa`}</text>
      {/* capteur de pression sur sa carte */}
      <rect x="163" y="146" width="14" height="10" rx="2" fill="#cbd5e1" stroke="#64748b"/>
      <g filter="url(#cp-ombre)"><rect x="142" y="154" width="64" height="42" rx="5" fill="#166534" stroke="#052e16" strokeWidth="1.4"/></g>
      <rect x="152" y="160" width="36" height="28" rx="3" fill="#111827"/>
      <circle cx="170" cy="168" r="3" fill="#94a3b8"/>
      {[164, 175, 186].map(y => <line key={y} x1="206" x2="214" y1={y} y2={y} stroke="#a3a3a3" strokeWidth="2.6"/>)}
      {nomCapteur.split('|').map((l, i) => <text key={i} x="174" y={212 + i * 16} textAnchor="middle" fontSize="14" fontWeight="800" fill={TXT}>{l}</text>)}
      <text x="218" y="157" fontSize="14" fill={GRIS}>alim.</text>
      {/* fils vers le voltmètre */}
      <line x1="214" x2="226" y1="164" y2="164" stroke="#a3a3a3" strokeWidth="2.6"/>
      <path d="M 214 175 H 236 Q 244 175 244 183 V 214 Q 244 222 252 222 H 290" fill="none" stroke={ROUGE} strokeWidth="2.6"/>
      <path d="M 214 186 H 228 Q 234 186 234 194 V 225 Q 234 232 242 232 H 340 V 228" fill="none" stroke="#111827" strokeWidth="2.6"/>
      {/* voltmètre */}
      <g filter="url(#cp-ombre)"><rect x="262" y="132" width="130" height="102" rx="12" fill="url(#cp-boitier)" stroke="#92400e" strokeWidth="1.4"/></g>
      <text x="327" y="149" textAnchor="middle" fontSize="14" fontWeight="800" fill={TXT}>voltmètre</text>
      <rect x="272" y="156" width="110" height="36" rx="5" fill="#1f2937"/>
      <text x="327" y="181" textAnchor="middle" fontSize="20" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#bef264">{`${nb(uAff, 2)} V`}</text>
      <circle cx="296" cy="222" r="6" fill={ROUGE} stroke="#e5e7eb" strokeWidth="1.5"/><circle cx="340" cy="222" r="6" fill="#111827" stroke="#e5e7eb" strokeWidth="1.5"/>
      <text x="296" y="208" textAnchor="middle" fontSize="14" fontWeight="800" fill={TXT}>V</text><text x="340" y="208" textAnchor="middle" fontSize="14" fontWeight="800" fill={TXT}>COM</text>
      <circle cx="372" cy="214" r="11" fill="#374151" stroke="#e5e7eb" strokeWidth="1.5"/><line x1="372" y1="214" x2="372" y2="205" stroke="#e5e7eb" strokeWidth="2.4"/>
      <title>{`Pression ${nb(P, 0)} kPa`}</title>
    </svg>);
}

// ---------- caractéristique de transfert U = f(P) ----------
const GX0 = 56, GX1 = 386, GY0 = 262, GY1 = 22;
export function Graphe({ pAxe = 140, uAxe = 5, courbes = [], points = [], courant = null, lectureU = null, deuxPoints = null, triangle = null, bande = null, hors = null, equation = null, aria, nouveau = null }) {
  const X = p => GX0 + p / pAxe * (GX1 - GX0), Y = u => GY0 - u / uAxe * (GY0 - GY1);
  const pasL = pAxe > 260 ? 50 : pAxe > 160 ? 40 : 20, pasG = pAxe > 260 ? 25 : pAxe > 160 ? 20 : 10;
  const graduations = [];
  for (let p = 0; p <= pAxe + 1e-9; p += pasG) graduations.push(<line key={`gx${p}`} x1={X(p)} x2={X(p)} y1={GY1} y2={GY0} stroke={p % pasL === 0 ? '#cbd5e1' : '#e2e8f0'} strokeWidth="1"/>);
  for (let k = 0; k <= uAxe * 5 + 1e-9; k++) graduations.push(<line key={`gy${k}`} x1={GX0} x2={GX1} y1={Y(k / 5)} y2={Y(k / 5)} stroke={k % 5 === 0 ? '#cbd5e1' : '#eef2f7'} strokeWidth="1"/>);
  const trace = (c, p0, p1, f) => { const n = 120, pts = []; for (let i = 0; i <= n; i++) { const p = p0 + (p1 - p0) * i / n; pts.push(`${X(p).toFixed(1)},${Y(f(p)).toFixed(1)}`); } return pts.join(' '); };
  return (
    <svg viewBox="0 0 400 300" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 14 }}>
      <defs><clipPath id="cp-zone"><rect x={GX0} y={GY1} width={GX1 - GX0} height={GY0 - GY1}/></clipPath></defs>
      {graduations}
      {hors && <g clipPath="url(#cp-zone)">
        {hors.pMin > 0 && <rect x={GX0} y={GY1} width={X(hors.pMin) - GX0} height={GY0 - GY1} fill={ROUGE} opacity="0.07"/>}
        <rect x={X(hors.pMax)} y={GY1} width={Math.max(GX1 - X(hors.pMax), 0)} height={GY0 - GY1} fill={ROUGE} opacity="0.08"/>
        {X(hors.pMax) < GX1 - 70 && <text x={(X(hors.pMax) + GX1) / 2} y={GY0 - 14} textAnchor="middle" fontSize="14" fontWeight="800" fill={ROUGE} {...halo}>hors étendue</text>}
      </g>}
      {/* axes */}
      <line x1={GX0} y1={GY0} x2={GX1 + 4} y2={GY0} stroke={TXT} strokeWidth="1.8"/><line x1={GX0} y1={GY0} x2={GX0} y2={GY1 - 6} stroke={TXT} strokeWidth="1.8"/>
      {Array.from({ length: Math.floor(pAxe / pasL) + 1 }, (_, i) => i * pasL).map(p => <text key={`lx${p}`} x={X(p)} y={GY0 + 17} textAnchor="middle" fontSize="14" fill={TXT}>{p}</text>)}
      {Array.from({ length: uAxe + 1 }, (_, k) => k).map(k => <text key={`ly${k}`} x={GX0 - 7} y={Y(k) + 4.5} textAnchor="end" fontSize="14" fill={TXT}>{k}</text>)}
      <text x={GX1} y={GY0 + 33} textAnchor="end" fontSize="14.5" fontWeight="800" fill={TXT}>P (kPa)</text>
      <text x={GX0 + 8} y={GY1 - 6} textAnchor="start" fontSize="14.5" fontWeight="800" fill={TXT}>U (V)</text>
      <g clipPath="url(#cp-zone)">
        {bande && (() => { const { c, p, uU } = bande, u = C.lineaire(c, p), up = uU / c.a; return (<g>
          <rect x={GX0} y={Y(u + uU)} width={X(p + up) - GX0} height={Math.max(Y(u - uU) - Y(u + uU), 1)} fill={ORANGE} opacity="0.22"/>
          <rect x={X(p - up)} y={Y(u + uU)} width={Math.max(X(p + up) - X(p - up), 1)} height={GY0 - Y(u + uU)} fill={BLEU} opacity="0.18"/></g>); })()}
        {courbes.map((k, i) => <g key={i}>
          {k.reel && <polyline points={trace(k.c, 0, pAxe, p => C.tension(k.c, p))} fill="none" stroke={k.couleur || k.c.couleur} strokeWidth="2" strokeDasharray={k.modele ? '5 5' : undefined} opacity={k.modele ? 0.75 : 1}/>}
          {k.modele && <polyline points={trace(k.c, Math.max(k.c.pMin, 0), Math.min(k.c.pMax, pAxe), p => C.lineaire(k.c, p))} fill="none" stroke={k.couleur || k.c.couleur} strokeWidth="3" strokeLinecap="round"/>}
        </g>)}
        {lectureU != null && <line x1={GX0} x2={X(C.pDeU(lectureU.c, lectureU.u))} y1={Y(lectureU.u)} y2={Y(lectureU.u)} stroke={ORANGE} strokeWidth="2.4" strokeDasharray="6 4"/>}
        {deuxPoints && deuxPoints.map(([p, u], i) => <g key={i}>
          <line x1={GX0} x2={X(p)} y1={Y(u)} y2={Y(u)} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="5 4"/>
          <line x1={X(p)} x2={X(p)} y1={Y(u)} y2={GY0} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="5 4"/>
          <circle cx={X(p)} cy={Y(u)} r="5.5" fill={ORANGE} stroke="#fff" strokeWidth="1.5"/>
          <text x={X(p) - 9} y={Y(u) - 9} textAnchor="end" fontSize="14.5" fontWeight="800" fill={ORANGE} {...halo}>{i === 0 ? '①' : '②'}</text></g>)}
        {triangle && (() => { const { c, p } = triangle, d = 20, u0 = C.lineaire(c, p), u1 = C.lineaire(c, p + d); return (<g>
          <line x1={X(p)} x2={X(p + d)} y1={Y(u0)} y2={Y(u0)} stroke={VERT} strokeWidth="2.4"/><line x1={X(p + d)} x2={X(p + d)} y1={Y(u0)} y2={Y(u1)} stroke={VERT} strokeWidth="2.4"/>
          <text x={X(p + d) + 4} y={Y(u0) + 17} textAnchor="start" fontSize="14" fontWeight="800" fill={VERT} {...halo}>{`ΔP = ${d}${NB}kPa`}</text>
          <text x={X(p + d) + 5} y={(Y(u0) + Y(u1)) / 2 + 4} fontSize="14" fontWeight="800" fill={VERT} {...halo}>{`ΔU = ${nb(u1 - u0, 2)}${NB}V`}</text></g>); })()}
        {points.map((q, i) => <circle key={i} className={nouveau === i ? 'cp-fondu' : undefined} cx={X(q.p)} cy={Y(q.u)} r="4.6" fill="#fff" stroke={BLEU} strokeWidth="2.2"/>)}
        {courant && <g>
          <line x1={X(courant.p)} x2={X(courant.p)} y1={Y(courant.u)} y2={GY0} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.8"/>
          <line x1={GX0} x2={X(courant.p)} y1={Y(courant.u)} y2={Y(courant.u)} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.8"/>
          <circle className="cp-pulse" cx={X(courant.p)} cy={Y(courant.u)} r="9" fill="none" stroke={ORANGE} strokeWidth="2"/>
          <circle cx={X(courant.p)} cy={Y(courant.u)} r="5.5" fill={ORANGE}/></g>}
      </g>
      {lectureU != null && <text x={GX0 + 5} y={Y(lectureU.u) - 7} fontSize="14" fontWeight="800" fill={ORANGE} {...halo}>{`U = ${nb(lectureU.u, 2)}${NB}V`}</text>}
      {courbes.filter(k => k.nom).map((k, i) => { const p = Math.min(k.c.pMax, pAxe) * 0.86, u = C.tension(k.c, p); return <text key={`n${i}`} x={X(p) + 6} y={Y(u) + (k.c.a > 0.03 ? -10 : 20)} textAnchor="end" fontSize="14.5" fontWeight="800" fill={k.couleur || k.c.couleur} {...halo}>{k.nom}</text>; })}
      {equation && <g><rect x={GX0 + 8} y={GY1 + 6} width={equation.length * 8.1 + 18} height="26" rx="7" fill="#fff" stroke={BLEU} strokeWidth="1.6"/>
        <text x={GX0 + 16} y={GY1 + 24} fontSize="14.5" fontWeight="800" fill={TXT}>{equation}</text></g>}
    </svg>);
}
