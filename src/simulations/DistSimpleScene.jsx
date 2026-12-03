// Scène animée de la simulation 366 : le montage de distillation simple (chauffe-ballon, ballon, tête, thermomètre, réfrigérant, récepteur),
// la courbe de la température en tête et les barres de composition.
import { useId, useRef } from "react";
import { useEtroit } from "./exploAnim";
import { KIT } from "../commun";
import * as M from "./distSimpleModele";

const CSS = `
.ds-svg { display: block; width: 100%; max-width: 760px; margin: 0 auto; touch-action: manipulation; }
.ds-zone { cursor: pointer; outline: none; }
.ds-zone:focus-visible rect.ds-hit, .ds-zone:focus-visible g.ds-hit rect { stroke: #1d4ed8; stroke-width: 3; }
.ds-zone:hover rect.ds-hit, .ds-zone:hover g.ds-hit rect { fill: rgba(245, 158, 11, 0.16); }
@media (prefers-reduced-motion: no-preference) {
  .ds-vap { animation: ds-vap 0.9s linear infinite; }
  .ds-eau { animation: ds-eau 1.1s linear infinite; }
  .ds-bulle { animation: ds-bulle 1.3s ease-in infinite; }
  .ds-goutte { animation: ds-goutte 0.8s ease-in infinite; }
  .ds-chauffe { animation: ds-chauffe 1.4s ease-in-out infinite; }
  .ds-clign { animation: ds-clign 1.2s ease-in-out infinite; }
}
@keyframes ds-vap { to { stroke-dashoffset: -26; } }
@keyframes ds-eau { to { stroke-dashoffset: -24; } }
@keyframes ds-bulle { 0% { transform: translateY(0); opacity: 0.9; } 100% { transform: translateY(-34px); opacity: 0; } }
@keyframes ds-goutte { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(20px); opacity: 0.2; } }
@keyframes ds-chauffe { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
@keyframes ds-clign { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.25; } }
`;
const COL_A = '#fb923c', COL_B = '#38bdf8';
const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(v * t + y[i] * (1 - t))).join(',')})`; };
const nf = (v, d = 0) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
// Hauteur de liquide (depuis le bas) dans une sphère de rayon r pour une fraction de volume phi.
const hauteur = (phi, r) => { let a = 0, b = 2 * r; for (let i = 0; i < 30; i++) { const h = (a + b) / 2; if ((3 * r * h * h - h * h * h) / (4 * r * r * r) < phi) a = h; else b = h; } return (a + b) / 2; };

// Étiquettes : [id, texte, x, y, ancre, point visé x, y]
const ETIQ = [
  ['chauffe', 'chauffe-ballon', 200, 354, 'start', 176, 338], ['ballon', 'ballon', 60, 222, 'end', 86, 244], ['pierre', 'pierre ponce', 200, 304, 'start', 142, 302],
  ['tete', 'tête de distillation', 164, 84, 'start', 140, 100], ['thermo', 'thermomètre', 112, 52, 'end', 128, 62], ['refrigerant', 'réfrigérant', 320, 150, 'start', 336, 188],
  ['eauin', 'eau froide : entrée', 330, 318, 'start', 426, 276], ['eauout', 'eau : sortie', 300, 108, 'start', 262, 124],
  ['allonge', 'allonge', 540, 262, 'start', 500, 282], ['recepteur', 'récepteur', 570, 336, 'start', 548, 344],
];

export function MontageScene({ mode = 'nv', couple = M.COUPLES.grand, x0 = 0.5, f = 0, chauffe = false, etiquettes = [], erreur = null, onZone, focus = [], petit = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), uid = useId().replace(/:/g, '');
  const bin = mode === 'bin', etat = bin ? M.etatA(couple, x0, f) : M.etatNV(f);
  const fin = f >= 0.949, actif = chauffe && !fin && !petit;
  const fs = etroit ? 21 : 14.5, W = 720, H = 392;
  const potCol = bin ? mix(COL_A, COL_B, etat.xp) : mix('#f59e0b', '#fde68a', Math.min(1, f / 0.95 * 0.9 + 0.1) * 0.9 + 0.05);
  const distCol = bin ? mix(COL_A, COL_B, etat.xD) : '#e0f2fe';
  const reste = 1 - f, phi = (erreur === 'plein' ? 0.9 : 0.5) * (0.12 + 0.88 * reste);
  const yPot = 312 - hauteur(phi, 50);
  const hRec = 56 * (f / 0.95);
  const inverse = erreur === 'eau', ferme = erreur === 'ferme', haut = erreur === 'thermo', sans = erreur === 'pierre';
  const yThermo = haut ? 78 : 110;
  const zone = (z, x, y, w, h, nom) => onZone ? (
    <g key={z} className="ds-zone" role="button" tabIndex={0} aria-label={nom} onClick={() => onZone(z)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onZone(z); } }}>
      <rect className="ds-hit" x={x} y={y} width={w} height={h} rx="10" fill="transparent"/></g>) : null;
  const ring = (z, x, y, w, h) => focus.includes(z) && <rect key={`f${z}`} className="ds-clign" x={x} y={y} width={w} height={h} rx="10" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 5"/>;
  const flecheEau = (x, y, haut2, k) => <path key={k} d={haut2 ? `M${x - 6} ${y + 5} L${x} ${y - 5} L${x + 6} ${y + 5} Z` : `M${x - 6} ${y - 5} L${x} ${y + 5} L${x + 6} ${y - 5} Z`} fill="#0369a1"/>;
  return (
    <div ref={racine}>
      <style>{CSS}</style>
      <svg className="ds-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Montage de distillation simple : un chauffe-ballon chauffe le ballon, la vapeur passe par la tête de distillation où un thermomètre mesure sa température, se condense dans le réfrigérant refroidi par un courant d’eau, puis le distillat tombe dans le récepteur.${bin ? ` Mélange de ${M.LIQ[couple.A].nom} et de ${M.LIQ[couple.B].nom}.` : ' Liquide contenant un soluté non volatil.'}`}>
        <defs>
          <clipPath id={`ds-b-${uid}`}><path d="M122 118 V212.6 A50 50 0 1 0 138 212.6 V118 Z"/></clipPath>
          <clipPath id={`ds-r-${uid}`}><path d="M498 298 V320 L462 366 H554 L518 320 V298 Z"/></clipPath>
          <radialGradient id={`ds-g-${uid}`} cx="50%" cy="100%" r="80%"><stop offset="0" stopColor="#fb923c"/><stop offset="1" stopColor="#7c2d12" stopOpacity="0"/></radialGradient>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill="#f8fafc"/>
        <rect x="0" y="368" width={W} height="24" fill="#e2e8f0"/>
        {/* support et pince */}
        <rect x="36" y="110" width="8" height="258" rx="3" fill="#94a3b8"/><rect x="16" y="362" width="64" height="8" rx="4" fill="#64748b"/>
        <line x1="44" y1="176" x2="118" y2="176" stroke="#64748b" strokeWidth="6" strokeLinecap="round"/><rect x="116" y="168" width="26" height="16" rx="4" fill="#64748b"/>
        {/* élévateur, chauffe-ballon */}
        <rect x="76" y="330" width="108" height="38" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><circle cx="104" cy="346" r="7" fill="#f1f5f9" stroke="#475569" strokeWidth="2"/><line x1="104" y1="346" x2="108" y2="341" stroke="#dc2626" strokeWidth="2"/>
        <path d="M70 284 H190 Q190 332 130 332 Q70 332 70 284 Z" fill="#475569" stroke="#1e293b" strokeWidth="2.5"/>
        {actif && <path className="ds-chauffe" d="M74 288 H186 Q186 328 130 328 Q74 328 74 288 Z" fill={`url(#ds-g-${uid})`}/>}
        {/* ballon et liquide */}
        <g clipPath={`url(#ds-b-${uid})`}>
          <rect x="70" y={yPot} width="120" height={340 - yPot} fill={potCol}/>
          {actif && [0, 1, 2].map(i => <circle key={i} className="ds-bulle" cx={118 + i * 12} cy="296" r="3.2" fill="#fff" opacity="0.8" style={{ animationDelay: `${i * 0.43}s` }}/>)}
          {!sans && [[116, 303, 6], [128, 306, 5], [142, 302, 6], [134, 296, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#d6d3d1" stroke="#78716c" strokeWidth="1"/>)}
        </g>
        <path d="M122 118 V212.6 A50 50 0 1 0 138 212.6 V118" fill="rgba(255,255,255,0.18)" stroke="#334155" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M70 284 H190" stroke="#1e293b" strokeWidth="4" strokeLinecap="round"/>
        {/* tête de distillation, thermomètre */}
        <path d="M122 118 V98 H138 V118" fill="rgba(255,255,255,0.3)" stroke="#334155" strokeWidth="3"/>
        <path d="M134 106 L214 142" stroke="#334155" strokeWidth="16" strokeLinecap="round"/><path d="M134 106 L214 142" stroke="#eef2f7" strokeWidth="10" strokeLinecap="round"/>
        <rect x="124" y="90" width="12" height="10" rx="2" fill="#b45309"/>
        <rect x="127.5" y="36" width="5" height={yThermo - 36} fill="#fff" stroke="#475569" strokeWidth="1.5"/><circle cx="130" cy={yThermo} r="5.5" fill="#dc2626" stroke="#475569" strokeWidth="1.5"/>
        <rect x="150" y="26" width="124" height="36" rx="8" fill="#0f172a"/><text x="212" y="51" textAnchor="middle" fontSize="19" fontWeight="700" fill="#5eead4" fontFamily="monospace">T = {nf(etat.T)} °C</text>
        <line x1="132" y1="40" x2="150" y2="40" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3"/>
        {/* réfrigérant */}
        <g transform="translate(214 142) rotate(25)">
          <rect x="-14" y="-5" width="308" height="10" rx="5" fill="#eef2f7" stroke="#334155" strokeWidth="2.5"/>
          <rect x="0" y="-14" width="280" height="28" rx="7" fill="#bae6fd" stroke="#334155" strokeWidth="2.5"/>
          <rect x="0" y="-5" width="280" height="10" fill="#eef2f7" stroke="#334155" strokeWidth="1.5"/>
          <rect x="244" y="14" width="12" height="20" fill="#7dd3fc" stroke="#334155" strokeWidth="2"/><rect x="28" y="-34" width="12" height="20" fill="#7dd3fc" stroke="#334155" strokeWidth="2"/>
          <line className="ds-eau" x1={inverse ? 20 : 240} y1="-10" x2={inverse ? 240 : 20} y2="-10" stroke="#0284c7" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" style={inverse ? { animationDirection: 'reverse' } : undefined}/>
          <line className="ds-eau" x1={inverse ? 20 : 240} y1="10" x2={inverse ? 240 : 20} y2="10" stroke="#0284c7" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" style={inverse ? { animationDirection: 'reverse' } : undefined}/>
          {flecheEau(250, 40, !inverse, 'in')}{flecheEau(34, -40, !inverse, 'out')}
        </g>
        {/* vapeur */}
        {actif && <path className="ds-vap" d="M130 198 V108 L214 142 L470 261" fill="none" stroke="#94a3b8" strokeWidth="3.5" strokeDasharray="3 10" strokeLinecap="round" opacity="0.95"/>}
        {/* allonge et récepteur */}
        <path d="M474 262 Q500 270 508 296" fill="none" stroke="#334155" strokeWidth="14" strokeLinecap="round"/><path d="M474 262 Q500 270 508 296" fill="none" stroke="#eef2f7" strokeWidth="8" strokeLinecap="round"/>
        {!ferme && <g><path d="M497 272 L514 258" stroke="#334155" strokeWidth="9" strokeLinecap="round"/><path d="M497 272 L514 258" stroke="#eef2f7" strokeWidth="5" strokeLinecap="round"/></g>}
        <g clipPath={`url(#ds-r-${uid})`}><rect x="450" y={366 - hRec} width="120" height={hRec + 4} fill={distCol}/></g>
        <path d="M498 298 V320 L462 366 H554 L518 320 V298" fill="rgba(255,255,255,0.2)" stroke="#334155" strokeWidth="3" strokeLinejoin="round"/>
        {ferme && <rect x="496" y="290" width="24" height="12" rx="3" fill="#b45309" stroke="#78350f" strokeWidth="2"/>}
        {actif && <circle className="ds-goutte" cx="508" cy="304" r="3.4" fill={distCol} stroke="#475569" strokeWidth="1"/>}
        {/* zones cliquables et anneaux de repérage */}
        {zone('thermo', 104, 30, 60, 104, 'Thermomètre')}{zone('ballon', 64, 200, 134, 130, 'Ballon et son contenu')}{zone('recepteur', 452, 244, 118, 126, 'Récepteur et allonge')}
        {onZone && <g className="ds-zone" role="button" tabIndex={0} aria-label="Réfrigérant et sens de l’eau" onClick={() => onZone('refrigerant')} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onZone('refrigerant'); } }}>
          <g className="ds-hit" transform="translate(214 142) rotate(25)"><rect x="-10" y="-40" width="310" height="86" rx="10" fill="transparent"/></g></g>}
        {ring('thermo', 104, 30, 60, 104)}{ring('ballon', 64, 200, 134, 130)}{ring('recepteur', 452, 244, 118, 126)}
        {focus.includes('refrigerant') && <g transform="translate(214 142) rotate(25)"><rect className="ds-clign" x="-10" y="-40" width="310" height="86" rx="10" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 5"/></g>}
        {/* étiquettes */}
        {ETIQ.filter(e => etiquettes.includes(e[0])).map(([id, txt, x0e, y, a, px, py]) => { const x = a === 'end' ? Math.max(x0e, txt.length * fs * 0.56 + 4) : x0e; return <g key={id}>
          <line x1={x + (a === 'end' ? 4 : -4)} y1={y - fs * 0.3} x2={px} y2={py} stroke="#475569" strokeWidth="1.5"/><circle cx={px} cy={py} r="3" fill="#475569"/>
          <text x={x} y={y} textAnchor={a} fontSize={fs} fontWeight="800" fill="#0f172a" stroke="#f8fafc" strokeWidth="4" paintOrder="stroke">{txt}</text></g>; })}
      </svg>
    </div>);
}

// ---------- courbe de la température en tête ----------
export function CourbeTete({ mode = 'bin', couple = M.COUPLES.grand, x0 = 0.5, f = 0, reperes = true, masquerCourbe = false }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560);
  const bin = mode === 'bin', L = 44, Rr = 14, T0 = 12, B = 44, W = 420, H = 250;
  const TA = bin ? M.LIQ[couple.A].Tb : 81, TB = bin ? M.LIQ[couple.B].Tb : 81;
  const ymin = bin ? Math.floor((TA - 12) / 10) * 10 : 61, ymax = bin ? Math.ceil((TB + 8) / 10) * 10 : 101;
  const X = u => L + (W - L - Rr) * u / 0.95, Y = T => T0 + (H - T0 - B) * (1 - (T - ymin) / (ymax - ymin));
  const pts = [];
  for (let k = 0; k <= 95; k += 1) pts.push([X(k / 100), Y(bin ? M.etatA(couple, x0, k / 100).T : 81)]);
  const d = ps => ps.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const n = Math.round(f * 100), fait = pts.slice(0, n + 1);
  const etat = bin ? M.etatA(couple, x0, f) : M.etatNV(f);
  const pas = (ymax - ymin) > 60 ? 20 : 10, tics = []; for (let t = Math.ceil(ymin / pas) * pas; t <= ymax; t += pas) tics.push(t);
  const fs = etroit ? 14.5 : 13.5;
  return (
    <div ref={ref}>
      <svg role="img" viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 520, margin: '0 auto' }} aria-label={`Courbe de la température en tête en fonction du pourcentage du mélange distillé. Température actuelle : ${nf(etat.T)} °C.`}>
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="12" fill="#fff" stroke="#cbd5e1"/>
        {tics.map(t => <g key={t}><line x1={L} y1={Y(t)} x2={W - Rr} y2={Y(t)} stroke="#e2e8f0"/><text x={L - 6} y={Y(t) + 4.5} textAnchor="end" fontSize={fs} fill="#475569">{t}</text></g>)}
        {[0, 25, 50, 75].map(u => <g key={u}><line x1={X(u / 100)} y1={H - B} x2={X(u / 100)} y2={H - B + 5} stroke="#475569"/><text x={X(u / 100)} y={H - B + 20} textAnchor="middle" fontSize={fs} fill="#475569">{u}</text></g>)}
        <line x1={L} y1={H - B} x2={W - Rr} y2={H - B} stroke="#475569" strokeWidth="1.5"/><line x1={L} y1={T0} x2={L} y2={H - B} stroke="#475569" strokeWidth="1.5"/>
        <text x={(L + W - Rr) / 2} y={H - 8} textAnchor="middle" fontSize={fs} fill="#0f172a">part du mélange distillée (%)</text>
        <text transform={`translate(13 ${(T0 + H - B) / 2}) rotate(-90)`} textAnchor="middle" fontSize={fs} fill="#0f172a">T en tête (°C)</text>
        {reperes && <g>
          <line x1={L} y1={Y(TA)} x2={W - Rr} y2={Y(TA)} stroke={COL_A} strokeWidth="1.8" strokeDasharray="6 4"/>
          <text x={W - Rr - 4} y={Y(TA) - 5} textAnchor="end" fontSize={fs - 1} fontWeight="700" fill="#c2410c">{bin ? `${M.LIQ[couple.A].nom} pur : ${TA} °C` : `cyclohexane pur : ${TA} °C`}</text>
          {bin && <g><line x1={L} y1={Y(TB)} x2={W - Rr} y2={Y(TB)} stroke={COL_B} strokeWidth="1.8" strokeDasharray="6 4"/><text x={L + 6} y={Y(TB) - 5} textAnchor="start" fontSize={fs - 1} fontWeight="700" fill="#0369a1">{M.LIQ[couple.B].nom} pur : {TB} °C</text></g>}
        </g>}
        {!masquerCourbe && <path d={d(pts)} fill="none" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round"/>}
        <path d={d(fait)} fill="none" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx={X(f)} cy={Y(etat.T)} r="6" fill="#0f766e" stroke="#fff" strokeWidth="2"/>
      </svg>
    </div>);
}

// ---------- barres de composition : ballon et distillat ----------
export function BarresCompo({ mode = 'bin', couple = M.COUPLES.grand, x0 = 0.5, f = 0 }) {
  if (mode !== 'bin') return null;
  const e = M.etatA(couple, x0, f), A = M.LIQ[couple.A].nom, B = M.LIQ[couple.B].nom;
  const barre = (titre, xa) => (
    <div style={{ marginTop: 6 }}>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 2 }}>{titre}</div>
      <div style={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden', border: `1px solid ${KIT.bord}` }} role="img" aria-label={`${titre} : ${Math.round(xa * 100)} % de ${A}, ${100 - Math.round(xa * 100)} % de ${B}`}>
        <div style={{ width: `${xa * 100}%`, background: COL_A, color: '#431407', fontSize: 12.5, fontWeight: 800, paddingLeft: 6, whiteSpace: 'nowrap', overflow: 'hidden' }}>{xa > 0.14 ? `${A} ${Math.round(xa * 100)} %` : ''}</div>
        <div style={{ flex: 1, background: COL_B, color: '#082f49', fontSize: 12.5, fontWeight: 800, paddingLeft: 6, whiteSpace: 'nowrap', overflow: 'hidden' }}>{xa < 0.86 ? `${B} ${100 - Math.round(xa * 100)} %` : ''}</div>
      </div>
    </div>);
  return <div>{barre('Liquide restant dans le ballon (proportions en quantité de matière)', e.xp)}{barre('Distillat récupéré jusqu’ici', f > 0 ? e.xD : e.y)}</div>;
}
