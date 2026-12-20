// Scènes et schémas de la simulation 464 « Parois et isolation » (Tle STI2D) : coupe d'un mur de Tiny House (exploration et parcours 1),
// boîte chauffée pour mesurer une résistance thermique (parcours 2, exploration « Mesurer »), graphique de la montée en température,
// tableau des conductivités et schémas des cartes « À retenir ».
import { useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { MATERIAUX, cs, nbf, NB } from "./sti2dParoisModele";

const ORANGE = '#ea580c', ROUGE = '#dc2626', BLEU = '#2563eb', ENCRE = '#0f172a', GRIS = '#475569';
const reduit = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };

// ══════════════════════════════════════════════════════════════════
//  STYLE COMMUN (paquets d'énergie, pulsations)
// ══════════════════════════════════════════════════════════════════
export const StyleParois = () => (
  <style>{`
    .ps-poignee { cursor: grab; touch-action: none; outline: none; } .ps-poignee:active { cursor: grabbing; }
    .ps-poignee:focus-visible .ps-anneau { stroke: #0f172a; stroke-width: 3; }
    @media (prefers-reduced-motion: no-preference) {
      .ps-paquet { animation: ps-va var(--ps-duree, 3.2s) linear infinite; }
      @keyframes ps-va { 0% { transform: translateX(0); opacity: 0; } 10% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateX(var(--ps-d)); opacity: 0; } }
      .ps-pulse { animation: ps-p 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes ps-p { 0%, 100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.45); opacity: .3; } }
      .ps-chauffe { animation: ps-c 1.2s ease-in-out infinite; }
      @keyframes ps-c { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
    }
  `}</style>);

// ══════════════════════════════════════════════════════════════════
//  THERMOMÈTRE (dessiné, glissable)
// ══════════════════════════════════════════════════════════════════
const TMIN = -15, TMAX = 35;
function Thermometre({ x, yH, yB, T, coul, nom, sur, s, poignee, invite, onDown, cle }) {
  const Y = t => yB - (Math.min(Math.max(t, TMIN), TMAX) - TMIN) / (TMAX - TMIN) * (yB - yH);
  const yT = Y(T);
  return (
    <g>
      <rect x={x - 9} y={yH - 10} width="18" height={yB - yH + 22} rx="9" fill="#fff" stroke="#94a3b8" strokeWidth="1.6"/>
      <circle cx={x} cy={yB + 20} r="15" fill={coul} stroke="#fff" strokeWidth="2"/>
      <rect x={x - 4} y={yT} width="8" height={yB - yT + 14} fill={coul}/>
      {[TMIN, -5, 5, 15, 25, TMAX].map(t => <line key={t} x1={x + 9} x2={x + 15} y1={Y(t)} y2={Y(t)} stroke="#94a3b8" strokeWidth="1.2"/>)}
      {[0, 20].map(t => <text key={t} x={x + 18} y={Y(t) + 5} fontSize={s * 0.8} fill={GRIS}>{t}</text>)}
      <text x={x} y={yH - 22} textAnchor="middle" fontSize={s} fontWeight="800" fill={coul} style={lisible}>T<tspan fontSize={s * 0.72} dy="4">{nom}</tspan><tspan dy="-4"> = {nbf(T, 0)}{NB}°C</tspan></text>
      {sur && <text x={x} y={yH - 22 - s * 1.25} textAnchor="middle" fontSize={s * 0.85} fill={GRIS} style={lisible}>{sur}</text>}
      {poignee && <g className="ps-poignee" role="slider" tabIndex={0} aria-label={`Température ${nom === 'int' ? 'intérieure' : 'extérieure'}`}
        aria-valuemin={TMIN} aria-valuemax={TMAX} aria-valuenow={T} aria-valuetext={`${nbf(T, 0)} degrés Celsius`}
        onPointerDown={ev => onDown(ev, cle)} onKeyDown={ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -1 : 0; if (d) { ev.preventDefault(); poignee(Math.min(TMAX, Math.max(TMIN, T + d))); } }}>
        {invite && <circle cx={x} cy={yT} r="17" fill={coul} opacity="0.35" className="ps-pulse"/>}
        <circle cx={x} cy={yT} r="24" fill="transparent"/>
        <circle className="ps-anneau" cx={x} cy={yT} r="11" fill="#fff" stroke={coul} strokeWidth="3.5"/>
        <path d={`M${x - 4},${yT - 2} l4,-5 l4,5 M${x - 4},${yT + 2} l4,5 l4,-5`} fill="none" stroke={coul} strokeWidth="2"/>
      </g>}
    </g>);
}

// ══════════════════════════════════════════════════════════════════
//  COUPE DU MUR (Tiny House) : intérieur | couches | extérieur, paquets d'énergie, flèche du flux
//   sol : résultat de paroi() ; afficherPhi / afficherR : valeurs écrites sur la scène (cachées quand c'est la réponse de l'étape)
//   onT(cle, v), onE(v) : poignées (exploration) ; iIso : rang de la couche d'isolant (poignée d'épaisseur)
// ══════════════════════════════════════════════════════════════════
export function SceneMur({ sol, etroit, afficherPhi = true, afficherR = true, onT, onE, iIso = -1, eIso = 0, invite = false, titre, eMax = 30 }) {
  const ref = useRef(null), geste = useRef(null);
  const W = etroit ? 480 : 700, H = etroit ? 440 : 380, s = etroit ? 19 : 15;
  const yH = etroit ? 120 : 92, yB = etroit ? 320 : 280, yS = yB + 44;            // haut et bas du mur, sol
  const xc = W / 2, wMax = etroit ? 150 : 210, pxCm = wMax / 40;                   // 40 cm de mur = wMax pixels
  const L = sol.L, eTot = L.reduce((a, c) => a + c.e, 0), wMur = Math.max(eTot * pxCm, 8);
  const x0 = xc - wMur / 2, x1 = xc + wMur / 2;
  const largeurs = L.map(c => Math.max(c.e * pxCm, 2));
  const rects = L.map((c, i) => ({ ...c, x: x0 + largeurs.slice(0, i).reduce((a, w) => a + w, 0), w: largeurs[i], i }));
  const xTi = etroit ? 52 : 82, xTe = W - (etroit ? 52 : 82);
  const phi = sol.phi, aPhi = Math.abs(phi || 0), sens = phi >= 0 ? 1 : -1;
  const nb = isFinite(phi) ? Math.min(18, Math.max(aPhi > 0.5 ? 1 : 0, Math.round(aPhi / 8))) : 0;
  const ep = isFinite(phi) ? Math.min(40, 4 + 0.45 * aPhi) : 0;                          // épaisseur de la flèche : proportionnelle à Φ (bornée à 40)
  const yF = (yH + yB) / 2 + 8, xa = x0 - (etroit ? 46 : 70), xb = x1 + (etroit ? 46 : 70);
  const dep = (xb - xa) - 24, rm = reduit();
  // poignée d'épaisseur : bord extérieur de la couche d'isolant
  const xIso = iIso >= 0 && rects[iIso] && rects[iIso].mat === L[iIso]?.mat ? rects[iIso].x + rects[iIso].w : null;
  const debut = (ev, cle) => { ev.preventDefault(); ev.currentTarget.setPointerCapture?.(ev.pointerId); geste.current = { cle, x0: coordSvg(ref.current, ev).X, e0: eIso }; };
  const bouge = ev => {
    const g = geste.current; if (!g || !ref.current) return;
    const { X, Y } = coordSvg(ref.current, ev);
    if (g.cle === 'e' && onE) onE(Math.min(eMax, Math.max(0, Math.round(g.e0 + (X - g.x0) / pxCm))));
    else if (onT) { const t = TMIN + (yB - Y) / (yB - yH) * (TMAX - TMIN); onT(g.cle, Math.min(TMAX, Math.max(TMIN, Math.round(t)))); }
  };
  const fin = () => { geste.current = null; };
  const aria = titre || `Coupe d’un mur : intérieur à ${nbf(sol.Ti, 0)} °C, extérieur à ${nbf(sol.Te, 0)} °C, ${L.length} couche${L.length > 1 ? 's' : ''}${afficherPhi && isFinite(phi) ? `, flux thermique ${cs(aPhi, 2)} watts` : ''}.`;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth: etroit ? 480 : 700, display: 'block', margin: '0 auto', borderRadius: 14, touchAction: 'manipulation', userSelect: 'none' }}
      onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} onPointerLeave={fin}>
      <defs>
        <linearGradient id="ps-int" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff4e6"/><stop offset="1" stopColor="#fde2c4"/></linearGradient>
        <linearGradient id="ps-ext" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbeafe"/><stop offset="1" stopColor="#f0f9ff"/></linearGradient>
        <linearGradient id="ps-fleche" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fb923c" stopOpacity="0.85"/><stop offset="1" stopColor="#fdba74" stopOpacity="0.55"/></linearGradient>
        <pattern id="ps-fibres" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0,8 q3,-6 5,-2 t5,-4" fill="none" stroke="#a16207" strokeOpacity="0.35" strokeWidth="1.1"/></pattern>
        <pattern id="ps-veines" width="8" height="40" patternUnits="userSpaceOnUse"><path d="M4,0 q-3,10 0,20 t0,20" fill="none" stroke="#7c4a1e" strokeOpacity="0.3" strokeWidth="1"/></pattern>
        <filter id="ps-ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.22"/></filter>
      </defs>
      {/* décor : intérieur chaud, extérieur froid */}
      <rect x="0" y="0" width={x0} height={yS} fill="url(#ps-int)"/>
      <rect x={x1} y="0" width={W - x1} height={yS} fill="url(#ps-ext)"/>
      <rect x="0" y={yS} width={x0} height={H - yS} fill="#c08457"/>
      {[0, 1, 2, 3, 4, 5, 6].map(k => <line key={k} x1={k * 34} x2={k * 34 + 20} y1={yS + 14} y2={yS + 14} stroke="#a16207" strokeOpacity="0.4"/>)}
      <rect x={x1} y={yS} width={W - x1} height={H - yS} fill="#f8fafc"/>
      <path d={`M${x1},${yS} q30,-10 60,0 t60,0 t60,0 t60,0 t60,0`} fill="#fff" stroke="#cbd5e1"/>
      {/* radiateur et sapin */}
      <g transform={`translate(${etroit ? 92 : 130} ${yS - 70})`} filter="url(#ps-ombre)">
        <rect width={etroit ? 46 : 62} height="56" rx="6" fill="#f8fafc" stroke="#94a3b8"/>
        {Array.from({ length: etroit ? 4 : 5 }, (_, k) => <rect key={k} x={6 + k * 11} y="7" width="6" height="42" rx="3" fill="#e2e8f0" stroke="#cbd5e1"/>)}
      </g>
      <g transform={`translate(${W - (etroit ? 132 : 175)} ${yS - 74})`}>
        <polygon points="22,0 44,34 32,34 50,60 -6,60 12,34 0,34" fill="#15803d" opacity="0.85"/>
        <rect x="18" y="60" width="8" height="14" fill="#7c4a1e"/>
        <path d="M14,18 l16,0 M8,44 l28,0" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
      </g>
      <text x={etroit ? 12 : 16} y={H - 12} fontSize={s * 1.05} fontWeight="800" fill="#fff7ed">Intérieur</text>
      <text x={W - (etroit ? 12 : 16)} y={H - 12} textAnchor="end" fontSize={s * 1.05} fontWeight="800" fill="#1e40af">Extérieur</text>
      {/* mur */}
      {rects.map(r => (
        <g key={r.i}>
          <rect x={r.x} y={0} width={r.w + 0.4} height={yS} fill={r.coul} stroke="#57534e" strokeWidth="1.2"/>
          {r.mat === 'chanvre' && <rect x={r.x} y={0} width={r.w} height={yS} fill="url(#ps-fibres)"/>}
          {r.mat === 'bois' && <rect x={r.x} y={0} width={r.w} height={yS} fill="url(#ps-veines)"/>}
          {r.w >= 18 && <text x={r.x + r.w / 2} y={yH + 26} textAnchor="middle" fontSize={s} fontWeight="800" fill={r.fonce}>{r.i + 1}</text>}
        </g>))}
      {rects.length > 0 && <rect x={x0} y={yS} width={x1 - x0} height={H - yS} fill="#a8a29e" stroke="#78716c"/>}
      {!rects.length && <text x={xc} y={(yH + yB) / 2} textAnchor="middle" fontSize={s} fill={GRIS}>aucune couche</text>}
      {/* flux : flèche épaisse et paquets d'énergie */}
      {nb > 0 && (
        <g>
          <path d={sens > 0 ? `M${xa},${yF - ep / 2} L${xb - 18},${yF - ep / 2} L${xb - 18},${yF - ep / 2 - 10} L${xb + 6},${yF} L${xb - 18},${yF + ep / 2 + 10} L${xb - 18},${yF + ep / 2} L${xa},${yF + ep / 2} Z`
            : `M${xb},${yF - ep / 2} L${xa + 18},${yF - ep / 2} L${xa + 18},${yF - ep / 2 - 10} L${xa - 6},${yF} L${xa + 18},${yF + ep / 2 + 10} L${xa + 18},${yF + ep / 2} L${xb},${yF + ep / 2} Z`}
            fill="url(#ps-fleche)" stroke={ORANGE} strokeWidth="1.5" strokeOpacity="0.6"/>
          {Array.from({ length: nb }, (_, k) => {
            const y = yF + ((k * 7) % 5 - 2) * Math.max(ep / 5, 3), d = (k / nb) * 3.2;
            return <circle key={k} className="ps-paquet" cx={sens > 0 ? xa + 6 : xb - 6} cy={y} r="5" fill="#f97316" stroke="#fff" strokeWidth="1.2"
              style={{ '--ps-d': `${sens * dep}px`, animationDelay: `${-d}s`, ...(rm ? { transform: `translateX(${sens * dep * ((k + 0.5) / nb)}px)` } : {}) }}/>;
          })}
        </g>)}
      {afficherPhi && isFinite(phi) && (
        <text x={xc} y={yH - (etroit ? 22 : 18)} textAnchor="middle" fontSize={s * 1.15} fontWeight="800" fill={ORANGE} style={lisible}>
          Φ = {cs(aPhi, aPhi >= 100 ? 3 : 2)}{NB}W{phi < 0 ? ' (vers l’intérieur)' : ''}</text>)}
      {afficherR && rects.length > 0 && (
        <text x={xc} y={yS + (etroit ? 34 : 28)} textAnchor="middle" fontSize={s} fontWeight="700" fill={ENCRE} style={lisible}>R<tspan fontSize={s * 0.75} dy="4">th</tspan><tspan dy="-4"> = {cs(sol.R, 3)}{NB}K·W⁻¹</tspan></text>)}
      {/* poignée d'épaisseur de l'isolant */}
      {onE && xIso != null && (
        <g className="ps-poignee" role="slider" tabIndex={0} aria-label="Épaisseur de l’isolant" aria-valuemin={0} aria-valuemax={eMax} aria-valuenow={eIso} aria-valuetext={`${eIso} centimètres`}
          onPointerDown={ev => debut(ev, 'e')} onKeyDown={ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0; if (d) { ev.preventDefault(); onE(Math.min(eMax, Math.max(0, eIso + d))); } }}>
          {invite && <circle cx={xIso} cy={yB - 6} r="16" fill={ORANGE} opacity="0.35" className="ps-pulse"/>}
          <circle cx={xIso} cy={yB - 6} r="24" fill="transparent"/>
          <circle className="ps-anneau" cx={xIso} cy={yB - 6} r="12" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/>
          <path d={`M${xIso - 7},${yB - 6} l4,-4 m-4,4 l4,4 M${xIso + 7},${yB - 6} l-4,-4 m4,4 l-4,4`} fill="none" stroke={ORANGE} strokeWidth="2.2" strokeLinecap="round"/>
        </g>)}
      <Thermometre x={xTi} yH={yH + 10} yB={yB - 20} T={sol.Ti} coul={ROUGE} nom="int" s={s} poignee={onT ? v => onT('Ti', v) : null} invite={invite} onDown={debut} cle="Ti"/>
      <Thermometre x={xTe} yH={yH + 10} yB={yB - 20} T={sol.Te} coul={BLEU} nom="ext" s={s} poignee={onT ? v => onT('Te', v) : null} onDown={debut} cle="Te"/>
    </svg>);
}

// Légende des couches (HTML, sous la scène)
export function LegendeCouches({ sol, avecR = true }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 6 }}>
      {sol.L.map((c, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: KIT.txt, lineHeight: 1.45 }}>
          <span style={{ width: 16, height: 16, borderRadius: 3, background: c.coul, border: '1px solid #57534e', flexShrink: 0 }}/>
          <span><strong>{i + 1}. {c.nom}</strong> : e = {nbf(c.e, Number.isInteger(c.e) ? 0 : 1)}{NB}cm ; λ = {cs(c.lam, 2)}{NB}W·m⁻¹·K⁻¹{avecR && <> ; R<sub>{i + 1}</sub> = {cs(c.R, 2)}{NB}K·W⁻¹</>}</span>
        </div>))}
    </div>);
}

// ══════════════════════════════════════════════════════════════════
//  TABLEAU DES CONDUCTIVITÉS (comme au bac)
// ══════════════════════════════════════════════════════════════════
export function TableLambda({ cles = ['chanvre', 'verre', 'polystyrene', 'betonChanvre', 'bois', 'platre', 'verreVitre', 'beton'], surligne = [] }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', fontSize: 14, color: KIT.txt, width: '100%', maxWidth: 460 }}>
        <caption style={{ textAlign: 'left', fontSize: 13, color: KIT.txt2, paddingBottom: 4 }}>Conductivités thermiques (valeurs typiques)</caption>
        <thead><tr><th style={{ textAlign: 'left', padding: '4px 8px', borderBottom: '2px solid #cbd5e1' }}>Matériau</th><th style={{ textAlign: 'right', padding: '4px 8px', borderBottom: '2px solid #cbd5e1', whiteSpace: 'nowrap' }}>λ (W·m⁻¹·K⁻¹)</th></tr></thead>
        <tbody>{cles.map(k => (
          <tr key={k} style={{ background: surligne.includes(k) ? '#fff7ed' : 'transparent' }}>
            <td style={{ padding: '3px 8px', borderBottom: '1px solid #e2e8f0' }}><span style={{ display: 'inline-block', width: 11, height: 11, borderRadius: 2, background: MATERIAUX[k].coul, border: '1px solid #78716c', marginRight: 6 }}/>{MATERIAUX[k].nom}</td>
            <td style={{ padding: '3px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{cs(MATERIAUX[k].lam, 2)}</td>
          </tr>))}</tbody>
      </table>
    </div>);
}

// ══════════════════════════════════════════════════════════════════
//  BOÎTE CHAUFFÉE (mesure de la résistance thermique)
//   b : résultat de boite() ; t : instant (min) ; chauffe : la résistance est alimentée ; mesures : afficher les températures
// ══════════════════════════════════════════════════════════════════
export function SceneBoite({ b, t, chauffe, etroit, U, I, mat = 'chanvre', eCm = 3, coteCm = 30 }) {
  const W = etroit ? 460 : 640, H = etroit ? 360 : 330, s = etroit ? 18 : 15;
  const Ti = b.T(t), m = MATERIAUX[mat];
  const cx = etroit ? 150 : 210, cy = etroit ? 200 : 185, a = etroit ? 118 : 130, k = 0.45;   // cube : face avant a × a, profondeur oblique
  const dx = a * k, dy = -a * k * 0.75;
  const P = (px, py) => `${px},${py}`;
  const f = { x: cx - a / 2, y: cy - a / 2 };
  const ouvert = 0.18;   // découpe de la face avant : on voit l'intérieur
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Boîte en ${m.nom.toLowerCase()} chauffée de l’intérieur par une résistance ; à ${nbf(t, 0)} minutes, température intérieure ${nbf(Ti, 1)} °C, extérieure ${nbf(b.Te, 1)} °C.`}
      style={{ width: '100%', maxWidth: etroit ? 460 : 640, display: 'block', margin: '0 auto', borderRadius: 14, background: 'linear-gradient(180deg,#f8fafc,#eef2f7)' }}>
      <defs>
        <pattern id="ps-fibres2" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0,8 q3,-6 5,-2 t5,-4" fill="none" stroke="#a16207" strokeOpacity="0.35" strokeWidth="1.1"/></pattern>
        <radialGradient id="ps-lueur" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fb923c" stopOpacity="0.7"/><stop offset="1" stopColor="#fb923c" stopOpacity="0"/></radialGradient>
        <filter id="ps-ombre2" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.22"/></filter>
      </defs>
      <ellipse cx={cx + dx / 2} cy={cy + a / 2 + 10} rx={a * 0.85} ry="12" fill="#0f172a" opacity="0.1"/>
      <g filter="url(#ps-ombre2)">
        {/* dessus et côté */}
        <polygon points={[P(f.x, f.y), P(f.x + dx, f.y + dy), P(f.x + a + dx, f.y + dy), P(f.x + a, f.y)].join(' ')} fill={m.coul} stroke="#78716c" strokeWidth="1.3"/>
        <polygon points={[P(f.x + a, f.y), P(f.x + a + dx, f.y + dy), P(f.x + a + dx, f.y + a + dy), P(f.x + a, f.y + a)].join(' ')} fill={m.coul} stroke="#78716c" strokeWidth="1.3" style={{ filter: 'brightness(0.88)' }}/>
        {/* face avant avec découpe */}
        <path d={`M${f.x},${f.y} h${a} v${a} h${-a} Z M${f.x + a * ouvert},${f.y + a * ouvert} v${a * (1 - 2 * ouvert)} h${a * (1 - 2 * ouvert)} v${-a * (1 - 2 * ouvert)} Z`} fill={m.coul} fillRule="evenodd" stroke="#78716c" strokeWidth="1.3"/>
        <path d={`M${f.x},${f.y} h${a} v${a} h${-a} Z M${f.x + a * ouvert},${f.y + a * ouvert} v${a * (1 - 2 * ouvert)} h${a * (1 - 2 * ouvert)} v${-a * (1 - 2 * ouvert)} Z`} fill={mat === 'chanvre' ? 'url(#ps-fibres2)' : 'none'} fillRule="evenodd"/>
        <rect x={f.x + a * ouvert} y={f.y + a * ouvert} width={a * (1 - 2 * ouvert)} height={a * (1 - 2 * ouvert)} fill="#fff7ed" stroke="#78716c" strokeDasharray="4 3"/>
      </g>
      {/* intérieur : résistance chauffante et sonde */}
      {chauffe && <circle cx={cx - 10} cy={cy + 10} r={a * 0.32} fill="url(#ps-lueur)" className="ps-chauffe"/>}
      <path d={`M${cx - 34},${cy + 24} l8,-14 l8,14 l8,-14 l8,14 l8,-14 l8,14`} fill="none" stroke={chauffe ? ROUGE : '#64748b'} strokeWidth="3.2" strokeLinejoin="round"/>
      <line x1={cx + 14} y1={cy - 30} x2={cx + 14} y2={cy + 6} stroke="#334155" strokeWidth="3"/><circle cx={cx + 14} cy={cy + 8} r="4" fill="#334155"/>
      {etroit ? <g fontSize={s * 0.85} fill={GRIS} textAnchor="middle">
          <text x={W - 102} y={262}>panneaux de {m.court}</text><text x={W - 102} y={286}>e = {nbf(eCm, 0)}{NB}cm, côté {nbf(coteCm, 0)}{NB}cm</text></g>
        : <text x={cx} y={f.y + a + 30} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>panneaux de {m.court}, e = {nbf(eCm, 0)}{NB}cm, côté {nbf(coteCm, 0)}{NB}cm</text>}
      {/* fils vers l'alimentation */}
      <path d={`M${cx - 34},${cy + 24} C${cx - 60},${cy + 70} ${cx - 100},${cy + 80} ${etroit ? 40 : 60},${H - 70}`} fill="none" stroke="#dc2626" strokeWidth="2.4"/>
      <path d={`M${cx + 22},${cy + 24} C${cx},${cy + 90} ${cx - 80},${cy + 98} ${etroit ? 70 : 92},${H - 66}`} fill="none" stroke="#0f172a" strokeWidth="2.4"/>
      <g transform={`translate(${etroit ? 10 : 20} ${H - 66})`}>
        <rect width={etroit ? 134 : 138} height="56" rx="8" fill="#1e293b"/>
        <rect x="6" y="8" width={etroit ? 122 : 126} height="20" rx="4" fill="#bbf7d0"/>
        <text x={etroit ? 67 : 69} y="23" textAnchor="middle" fontSize={etroit ? s * 0.66 : s * 0.85} fontWeight="800" fill="#14532d" fontFamily="ui-monospace, monospace">{chauffe ? `${nbf(U, 1)} V  ${nbf(I, 2)} A` : '0,0 V  0,00 A'}</text>
        <text x={etroit ? 67 : 69} y="46" textAnchor="middle" fontSize={s * 0.72} fill="#e2e8f0">alimentation</text>
      </g>
      {/* afficheurs de température */}
      <g transform={`translate(${W - (etroit ? 190 : 230)} ${etroit ? 40 : 40})`}>
        <rect width={etroit ? 176 : 206} height="64" rx="10" fill="#fff" stroke={ROUGE} strokeWidth="2"/>
        <text x="12" y="24" fontSize={s * 0.85} fill={GRIS}>sonde intérieure</text>
        <text x="12" y="52" fontSize={s * 1.35} fontWeight="800" fill={ROUGE} fontFamily="ui-monospace, monospace">{nbf(Ti, 1)}{NB}°C</text>
      </g>
      <g transform={`translate(${W - (etroit ? 190 : 230)} ${etroit ? 122 : 118})`}>
        <rect width={etroit ? 176 : 206} height="64" rx="10" fill="#fff" stroke={BLEU} strokeWidth="2"/>
        <text x="12" y="24" fontSize={s * 0.85} fill={GRIS}>air de la salle</text>
        <text x="12" y="52" fontSize={s * 1.35} fontWeight="800" fill={BLEU} fontFamily="ui-monospace, monospace">{nbf(b.Te, 1)}{NB}°C</text>
      </g>
      <text x={W - (etroit ? 102 : 127)} y={etroit ? 222 : 210} textAnchor="middle" fontSize={s} fontWeight="700" fill={ENCRE}>t = {nbf(t, 0)}{NB}min</text>
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  GRAPHIQUE : température intérieure de la boîte au cours du temps
// ══════════════════════════════════════════════════════════════════
export function GrapheBoite({ b, tCur, tMax = 150, etroit, titre = 'Température intérieure au cours du temps' }) {
  const W = etroit ? 460 : 620, H = etroit ? 340 : 300, s = etroit ? 17 : 14;
  const gx = etroit ? 58 : 60, gd = W - 18, gh = 36, gb = H - (etroit ? 56 : 50);
  const Tmin = Math.floor(b.Te / 2) * 2 - 2, Tmax = Math.ceil((b.Tinf + 3) / 2) * 2;
  const X = t => gx + t / tMax * (gd - gx), Y = T => gb - (T - Tmin) / (Tmax - Tmin) * (gb - gh);
  const pts = [], n = 150, tf = Math.min(tCur, tMax);
  for (let k = 0; k <= n; k++) { const t = tf * k / n; pts.push(`${X(t).toFixed(1)},${Y(b.T(t)).toFixed(1)}`); }
  const majeurs = [], mineurs = [];
  for (let T = Tmin; T <= Tmax + 1e-9; T += 1) ((T - Tmin) % 2 === 0 ? majeurs : mineurs).push(T);
  const pasLab = Tmax - Tmin > 24 ? 4 : 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${titre} : la température part de ${nbf(b.Te, 0)} °C, monte puis se stabilise.`} style={{ width: '100%', maxWidth: etroit ? 460 : 620, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10, border: '1px solid #cbd5e1' }}>
      <text x={gx} y="22" fontSize={s} fontWeight="800" fill={ENCRE}>{titre}</text>
      {mineurs.map(T => <line key={`m${T}`} x1={gx} x2={gd} y1={Y(T)} y2={Y(T)} stroke="#f1f5f9"/>)}
      {majeurs.map(T => <line key={`M${T}`} x1={gx} x2={gd} y1={Y(T)} y2={Y(T)} stroke="#e2e8f0"/>)}
      {majeurs.filter(T => (T - Tmin) % pasLab === 0).map(T => <text key={`l${T}`} x={gx - 6} y={Y(T) + 5} textAnchor="end" fontSize={s * 0.9} fill={GRIS}>{T}</text>)}
      {[0, 30, 60, 90, 120, 150].filter(t => t <= tMax).map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={gh} y2={gb} stroke="#f1f5f9"/><text x={X(t)} y={gb + 20} textAnchor="middle" fontSize={s * 0.9} fill={GRIS}>{t}</text></g>)}
      <line x1={gx} x2={gd} y1={gb} y2={gb} stroke={ENCRE} strokeWidth="1.3"/><line x1={gx} x2={gx} y1={gh} y2={gb} stroke={ENCRE} strokeWidth="1.3"/>
      <text x={(gx + gd) / 2} y={H - 8} textAnchor="middle" fontSize={s} fontWeight="700" fill={ENCRE}>t (min)</text>
      <text x="16" y={(gh + gb) / 2} textAnchor="middle" fontSize={s} fontWeight="700" fill={ENCRE} transform={`rotate(-90 16 ${(gh + gb) / 2})`}>T (°C)</text>
      <line x1={gx} x2={gd} y1={Y(b.Te)} y2={Y(b.Te)} stroke={BLEU} strokeWidth="2" strokeDasharray="7 5"/>
      <text x={gd - 4} y={Y(b.Te) - 7} textAnchor="end" fontSize={s * 0.9} fontWeight="700" fill={BLEU} style={lisible}>T<tspan fontSize={s * 0.68} dy="3">ext</tspan><tspan dy="-3"> (air de la salle)</tspan></text>
      {tf > 0 && <polyline points={pts.join(' ')} fill="none" stroke={ROUGE} strokeWidth="3" strokeLinejoin="round"/>}
      {tf > 0 && <circle cx={X(tf)} cy={Y(b.T(tf))} r="5" fill="#fff" stroke={ROUGE} strokeWidth="2.5"/>}
      {tf > 0 && <text x={X(Math.min(tf, tMax * 0.55))} y={Y(b.T(Math.min(tf, tMax * 0.55))) - 10} textAnchor="middle" fontSize={s * 0.9} fontWeight="700" fill={ROUGE} style={lisible}>T<tspan fontSize={s * 0.68} dy="3">int</tspan></text>}
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  SCHÉMAS DES CARTES « À RETENIR » (viewBox 300 de large)
// ══════════════════════════════════════════════════════════════════
const carteStyle = { width: '100%', maxWidth: 320, display: 'block', margin: '4px auto 6px' };
const Fl = ({ x1, x2, y, ep = 10, c = ORANGE }) => (
  <path d={`M${x1},${y - ep / 2} L${x2 - 12},${y - ep / 2} L${x2 - 12},${y - ep / 2 - 6} L${x2},${y} L${x2 - 12},${y + ep / 2 + 6} L${x2 - 12},${y + ep / 2} L${x1},${y + ep / 2} Z`} fill={c} opacity="0.85"/>);

export function SvgCarteFlux() {
  return (
    <svg viewBox="0 0 300 150" role="img" aria-label="Le flux thermique : l’énergie traverse la paroi du côté chaud vers le côté froid ; Φ en watts, soit des joules par seconde." style={carteStyle}>
      <rect x="0" y="20" width="120" height="100" fill="#fff1e6"/><rect x="180" y="20" width="120" height="100" fill="#e0f2fe"/>
      <rect x="120" y="20" width="60" height="100" fill="#e7cf8a" stroke="#78716c"/>
      <text x="60" y="44" textAnchor="middle" fontSize="15" fontWeight="800" fill={ROUGE}>chaud</text>
      <text x="240" y="44" textAnchor="middle" fontSize="15" fontWeight="800" fill={BLEU}>froid</text>
      <Fl x1={30} x2={272} y={80} ep={14}/>
      <text x="150" y="142" textAnchor="middle" fontSize="15" fontWeight="700" fill={ENCRE}>Φ en W : des joules chaque seconde</text>
    </svg>);
}
export function SvgCarteRelation() {
  return (
    <svg viewBox="0 0 300 172" role="img" aria-label="Pour un même écart de température, la paroi de grande résistance thermique laisse passer un flux plus faible." style={carteStyle}>
      <text x="75" y="18" textAnchor="middle" fontSize="14" fontWeight="700" fill={GRIS}>R petite</text>
      <text x="225" y="18" textAnchor="middle" fontSize="14" fontWeight="700" fill={GRIS}>R grande</text>
      <rect x="62" y="28" width="26" height="80" fill="#e7cf8a" stroke="#78716c"/><Fl x1={14} x2={140} y={68} ep={22}/>
      <rect x="196" y="28" width="58" height="80" fill="#e7cf8a" stroke="#78716c"/><Fl x1={164} x2={290} y={68} ep={6}/>
      <text x="75" y="128" textAnchor="middle" fontSize="14" fontWeight="800" fill={ORANGE}>Φ grand</text>
      <text x="225" y="128" textAnchor="middle" fontSize="14" fontWeight="800" fill={ORANGE}>Φ petit</text>
      <text x="150" y="160" textAnchor="middle" fontSize="13.5" fill={GRIS}>même écart de température ΔT</text>
    </svg>);
}
export function SvgCarteResistance() {
  return (
    <svg viewBox="0 0 300 168" role="img" aria-label="Une couche de matériau d’épaisseur e, de surface S, de conductivité thermique lambda." style={carteStyle}>
      <polygon points="70,40 110,18 150,18 110,40" fill="#f3e3b0" stroke="#78716c"/>
      <polygon points="110,40 150,18 150,128 110,150" fill="#d9bf6f" stroke="#78716c"/>
      <rect x="70" y="40" width="40" height="110" fill="#e7cf8a" stroke="#78716c"/>
      <line x1="70" y1="160" x2="110" y2="160" stroke={ENCRE} strokeWidth="1.5"/><path d="M70,156 v8 M110,156 v8" stroke={ENCRE}/>
      <text x="58" y="164" textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>e</text>
      <text x="132" y="96" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>S</text>
      <text x="90" y="100" textAnchor="middle" fontSize="16" fontWeight="800" fill="#a16207">λ</text>
      <text x="168" y="92" fontSize="17" fontWeight="800" fill={ENCRE}>R<tspan fontSize="12" dy="4">th</tspan><tspan dy="-4"> =</tspan></text>
      <text x="246" y="78" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>e</text>
      <line x1="218" x2="274" y1="86" y2="86" stroke={ENCRE} strokeWidth="1.6"/>
      <text x="246" y="105" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>λ × S</text>
      <text x="225" y="134" textAnchor="middle" fontSize="12.5" fill={GRIS}>e en m, S en m²</text>
    </svg>);
}
export function SvgCarteSerie() {
  return (
    <svg viewBox="0 0 300 160" role="img" aria-label="Paroi de trois couches traversées l’une après l’autre par le même flux : les résistances thermiques s’ajoutent." style={carteStyle}>
      <rect x="70" y="20" width="22" height="90" fill="#d4a373" stroke="#78716c"/>
      <rect x="92" y="20" width="96" height="90" fill="#e7cf8a" stroke="#78716c"/>
      <rect x="188" y="20" width="22" height="90" fill="#d4a373" stroke="#78716c"/>
      {[['R₁', 81], ['R₂', 140], ['R₃', 199]].map(([t, x]) => <text key={t} x={x} y="48" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{t}</text>)}
      <Fl x1={20} x2={280} y={82} ep={10}/>
      <text x="150" y="140" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>R<tspan fontSize="11.5" dy="4">th</tspan><tspan dy="-4"> = R₁ + R₂ + R₃</tspan></text>
    </svg>);
}
export function SvgCarteMesure() {
  const X = t => 40 + t * 1.6, Y = T => 120 - T * 3.6;
  const pts = Array.from({ length: 61 }, (_, k) => { const t = k * 2.5; return `${X(t)},${Y(24 * (1 - Math.exp(-t / 25)))}`; }).join(' ');
  return (
    <svg viewBox="0 0 300 178" role="img" aria-label="Mesure : la température intérieure monte puis se stabilise ; en régime permanent, le flux égale la puissance électrique et R égale l’écart de température divisé par le flux." style={carteStyle}>
      <line x1="40" y1="120" x2="290" y2="120" stroke={ENCRE}/><line x1="40" y1="22" x2="40" y2="120" stroke={ENCRE}/>
      <polyline points={pts} fill="none" stroke={ROUGE} strokeWidth="3"/>
      <line x1="40" y1={Y(24)} x2="290" y2={Y(24)} stroke={ROUGE} strokeDasharray="5 4" opacity="0.6"/>
      <line x1="150" y1="22" x2="150" y2="120" stroke={GRIS} strokeDasharray="3 3"/>
      <text x="92" y="38" textAnchor="middle" fontSize="12.5" fill={GRIS}>montée</text>
      <text x="220" y="20" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>régime permanent</text>
      <text x="284" y="138" textAnchor="end" fontSize="12.5" fill={GRIS}>t</text>
      <text x="36" y="160" fontSize="15" fontWeight="800" fill={ENCRE}>Φ = U × I   puis   R<tspan fontSize="11" dy="4">th</tspan><tspan dy="-4"> =</tspan></text>
      <text x="232" y="150" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>ΔT</text>
      <line x1="216" x2="248" y1="155" y2="155" stroke={ENCRE} strokeWidth="1.5"/>
      <text x="232" y="170" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>Φ</text>
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  SCHÉMA NEUTRE POUR LES EXERCICES (type « murSti2d » de Visuel, SchemasC1.jsx) : couches nommées, épaisseurs, côtés chaud et froid.
//  Ne montre ni résistance ni flux (rien de la réponse). couches : [{ nom, e (cm), mat }] de l'intérieur vers l'extérieur.
// ══════════════════════════════════════════════════════════════════
export function SchemaMurExo({ couches = [], gauche = 'intérieur', droite = 'extérieur', titre = 'Coupe du mur (épaisseurs non à l’échelle)' }) {
  const W = 420, x0 = 110, x1 = 310, n = Math.max(couches.length, 1);
  const total = couches.reduce((a, c) => a + Math.sqrt(c.e || 1), 0) || 1;   // largeurs en √e : lisibles, non à l'échelle (annoncé)
  const largeurs = couches.map(c => (x1 - x0) * Math.sqrt(c.e || 1) / total);
  const xs = largeurs.map((_, i) => x0 + largeurs.slice(0, i).reduce((a, w) => a + w, 0));
  return (
    <svg viewBox={`0 0 ${W} ${132 + 22 * n}`} role="img" aria-label={`${titre} : ${couches.map(c => `${c.nom}, ${nbf(c.e, Number.isInteger(c.e) ? 0 : 1)} cm`).join(' ; ')}.`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto' }}>
      <rect x="0" y="10" width={x0} height="96" fill="#fff1e6"/><rect x={x1} y="10" width={W - x1} height="96" fill="#e0f2fe"/>
      <text x={x0 / 2} y="36" textAnchor="middle" fontSize="14" fontWeight="800" fill={ROUGE}>{gauche}</text>
      <text x={(x1 + W) / 2} y="36" textAnchor="middle" fontSize="14" fontWeight="800" fill={BLEU}>{droite}</text>
      {couches.map((c, i) => (
        <g key={i}>
          <rect x={xs[i]} y="10" width={largeurs[i]} height="96" fill={(MATERIAUX[c.mat] || {}).coul || '#e5e7eb'} stroke="#78716c"/>
          <text x={xs[i] + largeurs[i] / 2} y="64" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{i + 1}</text>
        </g>))}
      <text x={W / 2} y="124" textAnchor="middle" fontSize="12.5" fill={GRIS}>{titre}</text>
      {couches.map((c, i) => <text key={i} x="14" y={148 + 22 * i} fontSize="14" fill={ENCRE}>{i + 1}. {c.nom} : {nbf(c.e, Number.isInteger(c.e) ? 0 : 1)}{NB}cm</text>)}
    </svg>);
}
