/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 87 « Son : spectre, hauteur, timbre et niveau sonore » (TSTL).
// Analyseur, haut-parleur, clavier, sonomètre, échelle et écoute viennent des simulations 474 et 475 (Sti2dSonCommun, Sti2dSpectreScenes, Sti2dNiveauScenes).
import { useId, useRef } from "react";
import { coordSvg } from "./exploAnim";
import { Analyseur, HautParleur, Sonometre, COUL_RANG } from "./Sti2dSonCommun";
import { Enceinte } from "./Sti2dNiveauScenes";
import { NB, nbf } from "./sti1SignauxModele";
import * as M from "./sonModele";

export const ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
export const COULS = [...COUL_RANG, '#fca5a5'];                    // indice 0 : composante continue ; puis rangs 1 à 6
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 66 : 0);                          // téléphone : place des boutons « agrandir » et « Replier »
const borner = (v, a, b) => Math.min(b, Math.max(a, v));
// Une poignée glissée ne doit pas ouvrir le plein écran sur téléphone : le clic qui suit est arrêté
export function useGlisser(ref) {
  const prise = useRef(null), saisie = useRef(false);
  const prendre = agir => ev => { ev.preventDefault(); ref.current?.setPointerCapture?.(ev.pointerId); saisie.current = true; prise.current = agir; };
  const fin = () => { prise.current = null; };
  return { prendre, gestes: { onPointerMove: ev => { if (prise.current && ref.current) prise.current(coordSvg(ref.current, ev)); }, onPointerUp: fin, onPointerCancel: fin, onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; } } };
}
export const fleches = agir => ev => { const s = /ArrowUp|ArrowRight/.test(ev.key) ? 1 : /ArrowDown|ArrowLeft/.test(ev.key) ? -1 : 0; if (s) { ev.preventDefault(); agir(s); } };

// ══════════ 1. L'onde acoustique : la membrane, les tranches d'air, le micro, la surpression ══════════
const X0 = 122, X1 = 438, LAMBDA = 158, NT = 41, REP = 20, COURSE = 9;
export function SceneAir({ t, etroit }) {
  const id = useId().replace(/:/g, ''), H = 288, w = 2 * Math.PI * 0.4;
  const dep = x => COURSE * Math.sin(w * t - 2 * Math.PI * (x - X0) / LAMBDA), sur = x => Math.cos(w * t - 2 * Math.PI * (x - X0) / LAMBDA);
  const xs = Array.from({ length: NT }, (_, i) => X0 + i * (X1 - X0) / (NT - 1)), xR = xs[REP], pas = xs[1] - xs[0];
  const yP = 246, courbe = Array.from({ length: 80 }, (_, i) => { const x = X0 + i * (X1 - X0) / 79; return `${x.toFixed(1)},${(yP - 24 * sur(x)).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 560 }} aria-label="Un haut-parleur en coupe, des tranches d’air et un micro. La membrane vibre et chaque tranche d’air se met à osciller à son tour ; l’une d’elles est repérée en orange. En dessous, la courbe de la surpression de l’air le long du trajet. Mouvement très ralenti.">
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbeafe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#94a3b8"/><stop offset="0.5" stopColor="#f1f5f9"/><stop offset="1" stopColor="#64748b"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/>
      <ellipse cx="62" cy="192" rx="56" ry="5" fill={ENCRE} opacity="0.14"/>
      <g transform="translate(8 38)"><HautParleur dep={Math.sin(w * t)}/></g>
      {/* air : plus foncé où il est comprimé */}
      {xs.slice(0, -1).map((x, i) => <rect key={i} x={x + dep(x)} y="50" width={Math.max(0.5, pas + dep(x + pas) - dep(x))} height="126" fill="#0284c7" opacity={0.2 + 0.17 * sur(x + pas / 2)}/>)}
      {xs.map((x, i) => (i === REP ? null : <path key={i} d={`M${x + dep(x)},50 V176`} stroke="#0369a1" strokeWidth="1.6" opacity="0.6"/>))}
      <path d={`M${xR},42 V184`} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="5 4"/>
      <path d={`M${xR + dep(xR)},46 V180`} stroke="#ea580c" strokeWidth="6" strokeLinecap="round"/>
      {/* micro sur pied */}
      <path d="M494,136 V192 M470,194 H518" stroke="#334155" strokeWidth="5" strokeLinecap="round"/><rect x="466" y="98" width="52" height="30" rx="6" fill={`url(#${id}m)`} stroke="#334155" strokeWidth="1.5"/><rect x="486" y="126" width="16" height="12" rx="3" fill="#334155"/>
      <rect x="446" y="94" width="26" height="38" rx="12" fill="#475569" stroke={ENCRE} strokeWidth="1.5"/><path d="M451,103 H468 M449,113 H469 M451,123 H468 M456,96 V130 M463,96 V130" stroke="#cbd5e1" strokeWidth="1"/>
      <g fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}><text x="62" y="26" textAnchor="middle">haut-parleur</text><text x={xR} y="26" textAnchor="middle" fill={ORANGE}>une tranche d’air</text><text x="490" y="84" textAnchor="middle">micro</text></g>
      <path d={`M${X0},${yP} H${X1}`} stroke="#64748b" strokeWidth="1.4" strokeDasharray="6 4"/><polyline points={courbe} fill="none" stroke={BLEU} strokeWidth="3.4"/>
      <g fontSize="15" fontWeight="800" {...lisible}><text x={X0 - 8} y={yP - 4} textAnchor="end" fill={BLEU}>surpression</text><text x={X0 - 8} y={yP + 14} textAnchor="end" fill={BLEU}>de l’air</text><text x={X1 + 8} y={yP + 5} fill={GRIS}>0</text></g>
    </svg>);
}

// ══════════ 2. Analyseur que l'on manipule : deux repères de temps sur le signal, sommets des raies ══════════
// reperes : [t1, t2] en ms ; setReperes([t1, t2]) ; tirer : { a: [amplitudes], dc, fs: [fréquences], max, agir(n, valeur) } (n = 0 : composante continue) ; invite : point qui pulse
export function AnalyseurActif({ panneaux, reperes, setReperes, tirer, invite, ...reste }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref);
  const poseRepere = tmax => (k, t) => { const v = Math.round(borner(t, 0, tmax) * 10) / 10; setReperes(k ? [reperes[0], v] : [v, reperes[1]]); };
  const calqueReperes = tmax => ({ X, x0, x1, y0, y1 }) => <g>{reperes.map((t, k) => { const x = X(t / 1000), c = k ? '#93c5fd' : '#fdba74', pose = poseRepere(tmax * 1000); return (
    <g key={k} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-repere={k + 1} aria-label={`Repère ${k + 1} sur l’axe du temps`} aria-valuemin={0} aria-valuemax={tmax * 1000} aria-valuenow={t} aria-valuetext={`${nbf(t, 1)} millisecondes`}
      onPointerDown={prendre(p => pose(k, (p.X - x0) / (x1 - x0) * tmax * 1000))} onKeyDown={fleches(s => pose(k, t + s * 0.1))}>
      <rect x={x - 17} y={y0 - 4} width="34" height={y1 - y0 + 4} fill="transparent"/>
      <path d={`M${x},${y0} V${y1}`} stroke={c} strokeWidth="2.6" strokeDasharray="7 4"/>
      {invite === 'reperes' && k === 0 && <circle cx={x} cy={y1 - 13} r="17" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
      <circle className="fo-anneau" cx={x} cy={y1 - 13} r="12" fill={c} stroke="#fff" strokeWidth="2"/><text x={x} y={y1 - 7.5} textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{k + 1}</text>
    </g>); })}</g>;
  const calqueRaies = fMax => ({ X, Y, y0, y1 }) => <g>{[[0, 0, tirer.dc], ...tirer.fs.map((f, i) => [i + 1, f, tirer.a[i]])].map(([n, f, a]) => { const cx = X(f), cy = Y(a), c = COULS[n]; return f > fMax ? null : (
    <g key={n} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-poignee={n} aria-label={n ? `Amplitude de la raie à ${nbf(f, 0)} hertz` : 'Composante continue'} aria-valuemin={0} aria-valuemax={1.2} aria-valuenow={a} aria-valuetext={`${nbf(a, 2)} V`}
      onPointerDown={prendre(p => tirer.agir(n, (y1 - p.Y) / (y1 - y0) * tirer.max))} onKeyDown={fleches(s => tirer.agir(n, a + s * 0.05))}>
      {invite === 'raies' && n === 2 && <circle cx={cx} cy={cy} r="16" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
      <circle cx={cx} cy={cy} r={Math.min(18, (X(tirer.fs[0]) - X(0)) / 2 + 2)} fill="transparent"/><circle className="fo-anneau" cx={cx} cy={cy} r="8" fill="#fff" stroke={c} strokeWidth="3.5"/><path d={`M${cx},${cy - 4} v8`} stroke={ENCRE} strokeWidth="1.6"/></g>); })}</g>;
  const l = panneaux.map(p => (p.type === 'signal' && reperes ? { ...p, calque: calqueReperes(p.tmax) } : p.type === 'spectre' && tirer ? { ...p, calque: calqueRaies(p.fMax) } : p));
  return <Analyseur svgRef={ref} gestes={reperes || tirer ? gestes : {}} panneaux={l} {...reste}/>;
}

// ══════════ 3. La fête en plein air : enceintes, sonomètre à déplacer, loge du gardien à 16 m ══════════
const XE = 62, SOL = 196, xr = r => XE + 20 * r;                   // 20 unités par mètre
const lieuxEnceintes = n => (n === 1 ? [[4, SOL - 80, 1]] : n === 2 ? [[14, SOL - 64, 0.8], [14, SOL - 128, 0.8]] : Array.from({ length: Math.min(n, 10) }, (_, i) => [5 + 27 * (i % 2), SOL - 36 * (Math.floor(i / 2) + 1), 0.45]));
// L : niveau affiché (null : écran éteint) ; amp : amplitude relative de la membrane ; bouger(r) rend le sonomètre déplaçable
export function SceneFete({ r, n = 1, amp = 1, L, t, etroit, bouger, invite, maxWidth = 560, children }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), H = 246, x = xr(r);
  const vib = amp * Math.sin(2 * Math.PI * 2.2 * t), texte = L === null || L === undefined ? '--,-' : nbf(L + 0.1 * Math.sin(2 * Math.PI * 1.3 * t) * Math.sin(2.3 * t + 1), 1);
  const pose = v => bouger(borner(Math.round(v * 2) / 2, M.RMIN, M.RMAX));
  const actif = bouger ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'data-sonometre': 1, 'aria-label': 'Distance du sonomètre à l’enceinte', 'aria-valuemin': M.RMIN, 'aria-valuemax': M.RMAX, 'aria-valuenow': r, 'aria-valuetext': `${nbf(r, 1)} mètres`, onPointerDown: prendre(p => pose((p.X - XE) / 20)), onKeyDown: fleches(s => pose(r + s * 0.5)) } : {};
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, touchAction: 'manipulation' }} {...(bouger ? gestes : {})}
      aria-label={`Une fête en plein air : ${n} enceinte${n > 1 ? 's' : ''} à gauche, un sonomètre à ${nbf(r, 1)} mètres${L === null || L === undefined ? ', écran éteint' : `, qui affiche environ ${nbf(L, 0)} décibels`}, la loge du gardien à 16 mètres.`}>
      <defs><linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#93c5fd"/><stop offset="1" stopColor="#fef3c7"/></linearGradient><linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#86efac"/><stop offset="1" stopColor="#4d7c0f"/></linearGradient>
        <clipPath id={`${id}k`}><rect y={-haut(etroit)} width="436" height={SOL + haut(etroit)}/></clipPath></defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}c)`}/>
      <path d="M0,150 Q90,120 190,146 T436,134 V200 H0 Z" fill="#a7d8a0" opacity="0.8"/>
      {[[150, 0.9], [286, 1.1], [330, 0.8]].map(([a, k]) => <g key={a} transform={`translate(${a} 196) scale(${k})`}><rect x="-4" y="-34" width="8" height="34" fill="#92400e"/><circle cy="-50" r="22" fill="#4d9a4a"/><circle cx="-13" cy="-40" r="14" fill="#3f8a3d"/><circle cx="13" cy="-42" r="14" fill="#5cab57"/></g>)}
      {/* guirlande de la fête */}
      <path d="M70,40 Q170,84 270,44 T432,46" fill="none" stroke="#334155" strokeWidth="1.6"/>{[[104, 53, 0], [140, 61, 1], [178, 63, 2], [216, 58, 3], [252, 50, 0], [292, 38, 1], [330, 33, 2], [368, 34, 3], [404, 39, 0]].map(([a, b, k]) => <path key={a} d={`M${a - 7},${b} h14 l-7,15 z`} fill={['#ef4444', '#facc15', '#3b82f6', '#22c55e'][k]}/>)}
      {/* loge du gardien */}
      <g transform="translate(384 128)"><rect y="22" width="46" height="46" fill="#fde68a" stroke="#92400e" strokeWidth="1.5"/><path d="M-5,24 L23,2 L51,24 Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5"/><rect x="24" y="40" width="15" height="28" fill="#92400e"/><rect x="6" y="34" width="13" height="13" fill="#bae6fd" stroke="#92400e"/></g>
      <rect y={SOL} width="540" height={H - SOL} fill={`url(#${id}h)`}/>
      {/* fronts d'onde : ils s'écartent et faiblissent */}
      <g clipPath={`url(#${id}k)`}>{[0, 1, 2, 3, 4].map(i => { const p = (t * 0.28 + i / 5) % 1, d = 12 + p * 350; return <circle key={i} cx={XE - 6} cy={SOL - 40} r={d} fill="none" stroke="#4338ca" strokeWidth={1.5 + 4 * amp * Math.min(1.4, 0.8 + n / 10) * (1 - p)} opacity={0.75 * (1 - p) ** 1.3}/>; })}</g>
      {lieuxEnceintes(n).map(([a, b, k], i) => <g key={i} transform={`translate(${a} ${b}) scale(${k})`}><Enceinte x={0} y={0} vib={vib}/></g>)}
      {/* règle au sol */}
      <path d={`M${XE},${SOL + 9} H${xr(16)}`} stroke="#fff" strokeWidth="3"/>
      {Array.from({ length: 17 }, (_, m) => <path key={m} d={`M${xr(m)},${SOL + (m % 2 ? 6 : 3)} V${SOL + (m % 2 ? 12 : 15)}`} stroke="#fff" strokeWidth="2"/>)}
      <g fontSize="15" fontWeight="800" fill="#fff" stroke="#1a2e05" strokeWidth="3.5" paintOrder="stroke" strokeLinejoin="round" textAnchor="middle">{[1, 2, 4, 8, 12, 16].map(m => <text key={m} x={xr(m)} y={SOL + 32}>{m}</text>)}<text x={xr(16) + 24} y={SOL + 32}>m</text></g>
      {/* écran agrandi du sonomètre */}
      <path d={`M${x + 16},${SOL - 62} L446,66 M${x + 16},${SOL - 42} L446,190`} stroke="#334155" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.6"/>
      <rect x="440" y="6" width="96" height="236" rx="12" fill="#fff" opacity="0.92" stroke="#94a3b8"/><g transform="translate(442 34)"><Sonometre texte={texte} unite="dB"/></g>
      <g fontSize="15" fontWeight="800" textAnchor="middle" {...lisible}><text x="488" y="25" fill={ENCRE}>sonomètre</text></g>
      {/* sonomètre sur son pied */}
      <g {...actif} style={bouger ? { cursor: 'ew-resize', outline: 'none' } : undefined}>
        {bouger && <rect x={x - 26} y={SOL - 96} width="52" height="112" fill="transparent"/>}
        {invite && <circle cx={x} cy={SOL - 50} r="34" fill="#fb7185" className="fo-pulse" opacity="0.5"/>}
        <path d={`M${x},${SOL - 28} V${SOL - 14} M${x},${SOL - 14} L${x - 12},${SOL + 2} M${x},${SOL - 14} L${x + 12},${SOL + 2} M${x},${SOL - 14} V${SOL + 2}`} stroke="#1e293b" strokeWidth="3" strokeLinecap="round"/>
        <g transform={`translate(${x - 16} ${SOL - 92}) scale(0.35)`}><Sonometre texte="" unite=""/></g>
        {bouger && <g className="fo-anneau"><circle cx={x} cy={SOL + 9} r="11" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${x - 6},${SOL + 9} h12 m-3.5,-3 l3.5,3 l-3.5,3 M${x - 2.5},${SOL + 6} l-3.5,3 l3.5,3`} fill="none" stroke={ENCRE} strokeWidth="1.8"/></g>}
      </g>
      <text x={borner(x, 100, 400)} y={SOL - 100} textAnchor="middle" fontSize="16" fontWeight="800" fill={ORANGE} {...lisible}>r = {nbf(r, 1)}{NB}m</text>
      {children}
    </svg>);
}

// ══════════ 4. Niveau selon la distance (exploration) ══════════
export function CourbeDistance({ r, n, amp, etroit, maxWidth = 620, niveau = M.niveauFete }) {
  const x0 = 52, x1 = 520, y0 = 34, y1 = 210, X = v => x0 + v / 16 * (x1 - x0), Y = L => y1 - (L - 40) / 70 * (y1 - y0);
  const pts = o => Array.from({ length: 76 }, (_, i) => { const v = 1 + i / 5; return `${X(v).toFixed(1)},${Y(niveau({ ...o, r: v })).toFixed(1)}`; }).join(' ');
  const L = niveau({ r, n, amp }), depart = n === 1 && amp === 1;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${254 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Niveau sonore selon la distance, de 1 à 16 mètres. À ${nbf(r, 1)} mètres : ${nbf(L, 1)} décibels.`}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#fff"/>
      {[40, 50, 60, 70, 80, 90, 100, 110].map(v => <g key={v}><path d={`M${x0},${Y(v)} H${x1}`} stroke="#e2e8f0"/>{v % 20 === 0 && <text x={x0 - 7} y={Y(v) + 5} textAnchor="end" fontSize="15" fill={ENCRE}>{v}</text>}</g>)}
      {[0, 2, 4, 6, 8, 10, 12, 14, 16].map(v => <g key={v}><path d={`M${X(v)},${y0} V${y1}`} stroke="#e2e8f0"/><text x={X(v)} y={y1 + 18} textAnchor="middle" fontSize="15" fill={ENCRE}>{v}</text></g>)}
      <path d={`M${x0},${y0} V${y1} H${x1}`} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
      {!depart && <polyline points={pts({ n: 1, amp: 1 })} fill="none" stroke="#94a3b8" strokeWidth="2.4" strokeDasharray="7 5"/>}
      <polyline points={pts({ n, amp })} fill="none" stroke={BLEU} strokeWidth="3.4"/>
      <path d={`M${X(r)},${y1} V${Y(L)} H${x0}`} fill="none" stroke={ORANGE} strokeWidth="2.2" strokeDasharray="6 5"/><circle cx={X(r)} cy={Y(L)} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
      <text x="10" y="20" fontSize="15" fontWeight="800" fill={ENCRE}>niveau L (dB)</text>{!depart && <text x={x1} y="20" textAnchor="end" fontSize="15" fontWeight="800" fill={GRIS}>en gris : réglage de départ</text>}
      <text x={x1} y={y1 + 38} textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>distance r (m)</text>
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
const Carte = ({ label, h, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
export const SvgCarteOnde = () => (
  <Carte label="Une onde sonore : l’air est tour à tour comprimé et détendu. Chaque tranche d’air oscille sur place, l’onde avance." h={132}>
    {Array.from({ length: 34 }, (_, i) => { const x = 16 + i * 8, d = 7 * Math.sin(2 * Math.PI * x / 112); return <path key={i} d={`M${(x + d).toFixed(1)},32 V84`} stroke={i === 17 ? '#ea580c' : BLEU} strokeWidth={i === 17 ? 4 : 1.7}/>; })}
    {txt(158, 22, 'comprimé', BLEU)}{txt(232, 22, 'détendu', GRIS)}
    <path d="M163,27 L168,33 M229,27 L224,33" stroke={GRIS} strokeWidth="1.6"/>
    <path d="M136,96 H166 m-7,-5 l7,5 l-7,5 M143,91 l-7,5 l7,5" fill="none" stroke={ORANGE} strokeWidth="2.4"/>{txt(151, 122, 'l’air oscille', ORANGE)}
    <path d="M214,96 H284 m-8,-6 l8,6 l-8,6" fill="none" stroke={VIOLET} strokeWidth="3"/>{txt(249, 122, 'l’onde avance', VIOLET)}
  </Carte>);
export const SvgCarteDistance = () => (
  <Carte label="En plein air, quand la distance à la source double, l’énergie se répartit sur une surface quatre fois plus grande : l’intensité est divisée par quatre et le niveau baisse de six décibels." h={166}>
    <path d="M20,76 L270,16 M20,76 L270,136" stroke="#94a3b8" strokeWidth="1.6"/><circle cx="20" cy="76" r="8" fill={ORANGE}/>
    <rect x="137" y="61" width="16" height="30" fill="#fdba74" stroke={ORANGE} strokeWidth="2"/>
    {[0, 1].map(a => [0, 1].map(b => <rect key={`${a}${b}`} x={243 + 16 * a} y={46 + 30 * b} width="16" height="30" fill="#bae6fd" stroke={BLEU} strokeWidth="2"/>))}
    {txt(145, 40, 'I', ORANGE, 17)}{txt(145, 122, 'r', ENCRE, 16)}{txt(216, 81, '− 6 dB', VERT, 15)}{txt(6, 142, 'I divisée par 4', BLEU, 14, 'start')}{txt(259, 156, '2 r', ENCRE, 16)}
  </Carte>);
