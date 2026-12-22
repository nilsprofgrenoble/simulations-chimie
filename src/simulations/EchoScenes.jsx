// Scènes et cartes de la simulation 88 « Échographe : écho, célérité et résolution » (TSTL).
//   SceneTelemetre : capteur à ultrasons, panneau à déplacer, impulsion au ralenti, thermomètre, caisson pour les autres gaz.
//   SceneMannequin : sonde posée sur un mannequin d'entraînement en coupe, échos qui remontent, et niveaux des échos en face des couches (axe du temps vers le bas).
//   SceneBilles : vue agrandie des deux billes, longueur d'onde à la même échelle, signal reçu.
import { useId, useRef } from "react";
import { useGlisser, fleches, ORANGE, BLEU, VERT, ROUGE, VIOLET, ENCRE, GRIS } from "./SonScenes";
import { NB, nbf } from "./sti1SignauxModele";
import * as M from "./echoModele";

const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14, touchAction: 'manipulation' };
const haut = etroit => (etroit ? 44 : 0);                          // téléphone : place des boutons « agrandir » et « Replier »
const borner = (v, a, b) => Math.min(b, Math.max(a, v));

// ══════════ 1. Le télémètre à ultrasons ══════════
const XC = 98, UM = 130, xd = d => XC + UM * d, RAIL = 186;         // 130 unités par mètre
export const D_MIN = 0.4, D_MAX = 3;
const FOND_GAZ = { air: null, he: ['#fde68a', 'hélium'], co2: ['#cbd5e1', 'dioxyde de carbone'] };
// t : temps depuis l'émission (ms), te : retard de l'écho (ms) ; bouger(d) rend le panneau déplaçable ; cacher : distance inconnue
export function SceneTelemetre({ d, T, gaz = 'air', t, te, bouger, invite, etroit, cacher, sansT, maxWidth = 620 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), H = 236, xp = xd(d), G = FOND_GAZ[gaz];
  const p = t / (te / 2), retour = p > 1, xo = retour ? xp - (xp - XC) * (p - 1) : XC + (xp - XC) * p, visible = p < 2, yo = retour ? 118 - 6 * (2 - p) : 86 + 6 * p;
  const pose = v => bouger(borner(Math.round(v * 20) / 20, D_MIN, D_MAX));
  const actif = bouger ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'data-panneau': 1, 'aria-label': 'Distance du panneau au capteur', 'aria-valuemin': D_MIN, 'aria-valuemax': D_MAX, 'aria-valuenow': d, 'aria-valuetext': `${nbf(d, 2)} mètres`, onPointerDown: prendre(q => pose((q.X - XC) / UM)), onKeyDown: fleches(s => pose(d + s * 0.05)), style: { cursor: 'ew-resize', outline: 'none' } } : {};
  const front = (x, k) => { const loin = Math.abs(x - (retour ? xp : XC)) / UM, h = 9 + Math.min(27, 13 * loin), b = retour ? -1 : 1; return <path key={k} d={`M${x - 5 * b},${yo - h} Q${x + 7 * b},${yo} ${x - 5 * b},${yo + h}`} fill="none" stroke={retour ? BLEU : ORANGE} strokeWidth="3.2" strokeLinecap="round" opacity={(retour ? 0.85 : 1) - 0.2 * k}/>; };
  const cylindre = (y, nom) => <g key={nom}><rect x="66" y={y - 14} width="32" height="28" rx="3" fill={`url(#${id}m)`} stroke="#475569" strokeWidth="1.4"/><rect x="90" y={y - 14} width="8" height="28" rx="2.5" fill="#64748b" stroke="#334155"/><path d={`M92,${y - 8} v16 M95,${y - 8} v16`} stroke="#cbd5e1" strokeWidth="1"/></g>;
  const niv = borner((T + 20) / 60, 0, 1) * 66;
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} {...(bouger ? gestes : {})}
      aria-label={`Capteur à ultrasons face à un panneau${cacher ? ', à une distance inconnue' : ` placé à ${nbf(d, 2)} mètres`}${sansT ? '' : `, à ${nbf(T, 0)} degrés Celsius`}. Une impulsion part du capteur, se réfléchit sur le panneau et revient. Mouvement très ralenti.`}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbeafe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset="0.35" stopColor="#f8fafc"/><stop offset="1" stopColor="#64748b"/></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d9a066"/><stop offset="1" stopColor="#9a5b23"/></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7d3b8"/><stop offset="1" stopColor="#c4a27a"/></linearGradient>
      </defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/>
      <rect y={RAIL + 10} width="540" height={H - RAIL - 10} fill={`url(#${id}t)`}/>
      {G && <rect x="50" y="30" width="478" height={RAIL - 24} rx="10" fill={G[0]} fillOpacity="0.42" stroke="#0ea5e9" strokeWidth="2.5"/>}
      {/* rail gradué */}
      <rect x="40" y={RAIL - 4} width="488" height="16" rx="3" fill={`url(#${id}m)`} stroke="#475569"/>
      {Array.from({ length: 31 }, (_, i) => <path key={i} d={`M${xd(i / 10)},${RAIL + 12} v${i % 5 ? 4 : 8}`} stroke={ENCRE} strokeWidth={i % 5 ? 1 : 1.8}/>)}
      {!cacher && <g fontSize="16" fontWeight="700" fill={ENCRE} textAnchor="middle">{[0, 1, 2, 3].map(m => <text key={m} x={xd(m)} y={RAIL + 38}>{m}{m === 3 ? `${NB}m` : ''}</text>)}</g>}
      {/* thermomètre */}
      {!sansT && <g><rect x="17" y="62" width="14" height="82" rx="7" fill="#fff" stroke="#64748b" strokeWidth="1.6"/><circle cx="24" cy="148" r="11" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.4"/><rect x="21" y={140 - niv} width="6" height={niv + 6} fill="#dc2626"/>{[0, 1, 2, 3].map(i => <path key={i} d={`M31,${74 + 22 * i} h5`} stroke={GRIS} strokeWidth="1.3"/>)}
        <text x="24" y="52" textAnchor="middle" fontSize="16" fontWeight="800" fill={ROUGE} {...lisible}>{nbf(T, 0).replace('-', '−')}{NB}°C</text></g>}
      {/* onde : aller en orange, retour en bleu */}
      <clipPath id={`${id}c`}><rect x={XC + 1} y="40" width={Math.max(1, xp - XC - 2)} height="140"/></clipPath>
      <g clipPath={`url(#${id}c)`}>{visible && [0, 1, 2, 3].map(k => front(xo - (retour ? -1 : 1) * 9 * k, k))}</g>
      {/* capteur sur son support */}
      <ellipse cx="66" cy={RAIL + 12} rx="30" ry="4" fill={ENCRE} opacity="0.15"/>
      <path d={`M60,140 V${RAIL - 4}`} stroke="#334155" strokeWidth="7"/><rect x="44" y={RAIL - 10} width="34" height="10" rx="3" fill="#334155"/>
      <rect x="56" y="62" width="11" height="82" rx="2" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.4"/><rect x="50" y="96" width="7" height="14" fill="#0f172a"/>
      {cylindre(86, 'E')}{cylindre(120, 'R')}
      {/* panneau de bois */}
      <g {...actif}>
        {bouger && <rect x={xp - 22} y="44" width="52" height="172" fill="transparent"/>}
        {invite && <circle cx={xp + 7} cy="152" r="26" fill="#fb7185" className="fo-pulse" opacity="0.5"/>}
        <rect x={xp} y="48" width="14" height={RAIL - 58} rx="2" fill={`url(#${id}b)`} stroke="#5b3310" strokeWidth="1.5"/><path d={`M${xp + 5},54 v${RAIL - 72} M${xp + 10},60 v${RAIL - 86}`} stroke="#7c4a1c" strokeWidth="0.9" opacity="0.7"/>
        <rect x={xp - 9} y={RAIL - 12} width="32" height="12" rx="3" fill="#334155"/>
        {bouger && <g className="fo-anneau"><circle cx={xp + 7} cy="152" r="12" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${xp},152 h14 m-4,-3.5 l4,3.5 l-4,3.5 M${xp + 4},148.5 l-4,3.5 l4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.8"/></g>}
      </g>
      {!cacher && <g><path d={`M${XC},${RAIL - 22} H${xp - 1}`} stroke={VERT} strokeWidth="2"/><path d={`M${XC + 8},${RAIL - 26} l-8,4 l8,4 M${xp - 9},${RAIL - 26} l8,4 l-8,4`} fill="none" stroke={VERT} strokeWidth="2"/>
        <text x={(XC + xp) / 2} y={RAIL - 28} textAnchor="middle" fontSize="17" fontWeight="800" fill={VERT} {...lisible}>d = {nbf(d, 2)}{NB}m</text></g>}
      <g fontSize="16" fontWeight="800" {...lisible}><text x="98" y="24" textAnchor="middle" fill={ENCRE}>capteur</text><text x={Math.min(xp + 7, 500)} y={G ? 24 : 38} textAnchor="middle" fill={ENCRE}>panneau</text>
        {G && <text x={xp < 300 ? 518 : 112} y="52" textAnchor={xp < 300 ? 'end' : 'start'} fill={BLEU}>{G[1]}</text>}
        {visible && !G && xp - XC > 110 && <text x={(XC + xp) / 2} y="56" textAnchor="middle" fill={retour ? BLEU : ORANGE}>{retour ? 'retour' : 'aller'}</text>}</g>
    </svg>);
}

// ══════════ 2. La sonde, le mannequin en coupe et les échos ══════════
export const TMAX = 120;                                             // µs, durée affichée
const YP = 92, X0 = 12, X1 = 236, G0 = 318, G1 = 522;
const xN = L => G0 + borner((L + 80) / 80, 0, 1) * (G1 - G0);
const TISSU = { gel: '#a5f3fc', peau: '#e8a98a', graisse: '#fcd977', muscle: '#d9625f', organe: '#9f4a58' };
// Position atteinte par l'impulsion (cm) après une durée t (µs), aller simple
function profA(couches, t) { let p = 0, u = t * 1e-6; for (const c of couches) { const dt = c.ep * 1e-2 / c.v; if (u <= dt) return p + u * c.v * 100; u -= dt; p += c.ep; } return p; }
// t : µs depuis l'émission ; repere : µs (null : absent), poser(t) ; tirer(couche, épaisseur) rend les limites déplaçables ; billes : dessiner les deux billes
export function SceneMannequin({ ep = M.EP_DEFAUT, gel = true, f, s = 0.8, t, lst, repere = null, poser, tirer, invite, etroit, cacher, billes = true, maxWidth = 620 }) {
  // UC : unités par cm (moins sur téléphone, où la hauteur est comptée) ; uT : unités par µs, à l'échelle de l'appareil (1 540 m/s)
  const UC = etroit ? 25 : 34, uT = M.V_APPAREIL * 1e-6 / 2 * 100 * UC, yT = t => YP + t * uT, T1 = etroit ? 17 : 15, T2 = etroit ? 18 : 16;
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), bas = yT(TMAX), H = bas + 48;
  const cs = M.couches(ep, gel), debut = cs.reduce((l, c) => [...l, l[l.length - 1] + c.ep], [0]), Y = p => YP + p * UC, dy = gel ? 0 : 3, xm = (X0 + X1) / 2;
  const poseT = v => poser(borner(Math.round(v * 5) / 5, 0, TMAX));
  const nomCouche = { graisse: 'graisse', muscle: 'muscle', organe: 'organe' };
  const pousse = (y, sens, c, k, w) => <path key={k} d={`M${xm - w},${y - 3 * sens} Q${xm},${y + 5 * sens} ${xm + w},${y - 3 * sens}`} fill="none" stroke={c} strokeLinecap="round"/>;
  const pt = t <= TMAX / 2 + 5 ? profA(cs, t) : null, total = debut[debut.length - 1];
  const vus = lst.filter(e => e.detecte && (billes || !e.id.startsWith('detail')));
  const trace = Array.from({ length: 601 }, (_, i) => { const x = i * TMAX / 600, L = vus.reduce((m, e) => Math.max(m, (e.niveau + 80) * Math.exp(-0.5 * ((x - e.t * 1e6) / Math.max(0.55, 1 / f)) ** 2)), 0) - 80; return `${xN(L).toFixed(1)},${yT(x).toFixed(1)}`; }).join(' ');
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} {...(poser || tirer ? gestes : {})}
      aria-label={`Une sonde d’échographie sur un mannequin en coupe : peau, graisse, muscle, organe${billes ? ' avec deux billes' : ''}. ${gel ? 'Du gel' : 'De l’air'} sépare la sonde de la peau. À droite, les niveaux des échos en fonction du temps, dirigé vers le bas : ${vus.length} échos détectés.`}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#cbd5e1"/><stop offset="0.4" stopColor="#fff"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity="0.16"/><stop offset="0.2" stopColor="#fff" stopOpacity="0.1"/><stop offset="1" stopColor="#000" stopOpacity="0.2"/></linearGradient>
        <pattern id={`${id}g`} width="22" height="19" patternUnits="userSpaceOnUse"><circle cx="6" cy="5" r="5.5" fill="#fde9a9" stroke="#e5b647" strokeWidth="0.9"/><circle cx="17" cy="14" r="5.5" fill="#fde9a9" stroke="#e5b647" strokeWidth="0.9"/></pattern>
        <pattern id={`${id}u`} width="34" height="10" patternUnits="userSpaceOnUse"><path d="M0,5 Q8.5,1 17,5 T34,5" fill="none" stroke="#b23c3f" strokeWidth="1.4"/></pattern>
        <clipPath id={`${id}c`}><rect x={X0} y={YP} width={X1 - X0} height={bas - YP}/></clipPath>
      </defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/>
      {/* couches */}
      <g clipPath={`url(#${id}c)`}>
        {cs.map((c, i) => { const y = Y(debut[i]), h = c.ep * UC; return c.id === 'gel' ? null : <g key={c.id}><rect x={X0} y={y} width={X1 - X0} height={h + 0.5} fill={TISSU[c.id]}/>{c.id === 'graisse' && <rect x={X0} y={y} width={X1 - X0} height={h} fill={`url(#${id}g)`}/>}{c.id === 'muscle' && <rect x={X0} y={y} width={X1 - X0} height={h} fill={`url(#${id}u)`}/>}<path d={`M${X0},${y} H${X1}`} stroke="#5b2130" strokeWidth="1.3"/></g>; })}
        <rect x={X0} y={Y(total)} width={X1 - X0} height={bas} fill="#cbd5e1"/><path d={`M${X0},${Y(total)} H${X1}`} stroke="#334155" strokeWidth="2.4"/>
        <rect x={X0} y={YP + (gel ? 0.1 * UC : 0)} width={X1 - X0} height={bas} fill={`url(#${id}o)`}/>
        {billes && [0, 1].map(k => <circle key={k} cx={xm} cy={Y(debut[debut.length - 2] + M.X_DETAIL + k * s * 0.1)} r="2.6" fill="#fff" stroke={ENCRE} strokeWidth="1"/>)}
      </g>
      {/* sonde, câble et gel (ou air) */}
      {gel && <path d={`M${xm - 62},${YP + 4} Q${xm - 60},${YP - 5} ${xm - 40},${YP - 3} H${xm + 40} Q${xm + 60},${YP - 5} ${xm + 62},${YP + 4} Z`} fill="#67e8f9" stroke="#0891b2" strokeWidth="1.2"/>}
      <g transform={`translate(0 ${-dy})`}>
        <path d={`M${xm},16 C${xm + 4},-12 ${xm + 74},-2 ${xm + 100},${-haut(etroit) - 4}`} fill="none" stroke="#334155" strokeWidth="7" strokeLinecap="round"/>
        <path d={`M${xm - 17},14 H${xm + 17} V44 L${xm + 42},66 V${YP - 6} H${xm - 42} V66 L${xm - 17},44 Z`} fill={`url(#${id}s)`} stroke="#475569" strokeWidth="1.6" strokeLinejoin="round"/><rect x={xm - 42} y={YP - 11} width="84" height="10" rx="2" fill="#334155"/>
        <circle cx={xm} cy="32" r="5" fill="#0ea5e9" stroke="#0369a1"/></g>
      {/* impulsion qui descend, échos qui remontent */}
      <g strokeWidth="3.4">{pt !== null && pt < total && [0, 1].map(k => pt * UC > 5 * k && <g key={k} opacity={(gel ? 1 : 0.25) - 0.12 * k}>{pousse(Y(pt) - 5 * k, 1, '#fff', 'b', 30)}</g>)}</g>
      <g strokeWidth="3">{vus.map(e => { const tr = t - e.t * 5e5; if (tr < 0 || t > e.t * 1e6 || e.t * 1e6 < 1.5) return null; const p = profA(cs, e.t * 5e5 - tr); return <g key={e.id} opacity={0.45 + 0.5 * borner((e.niveau + 80) / 65, 0, 1)}>{pousse(Y(p), -1, '#67e8f9', e.id, 20)}</g>; })}</g>
      {/* noms des couches */}
      <g fontSize={T2} fontWeight="800" fill={ENCRE} {...lisible}>{cs.map((c, i) => nomCouche[c.id] && <text key={c.id} x={X0 + 7} y={Y(debut[i] + (c.id === 'organe' ? 0.45 : c.ep / 2)) + 5.5}>{nomCouche[c.id]}</text>)}
        <text x={X0} y={YP - 20} fill={gel ? '#0e7490' : ROUGE}>{gel ? 'gel' : 'air'}</text><text x={X1} y={YP - 10} textAnchor="end">peau</text><text x={xm + 27} y="32">sonde</text>{billes && <text x={xm + 10} y={Y(debut[debut.length - 2] + M.X_DETAIL) + 7}>2 billes</text>}
        <text x={X0 + 7} y={Math.min(bas - 6, Y(total) + 18)}>fond du mannequin</text></g>
      <path d={`M${X0 + 24},${YP - 22} L${xm - 48},${gel ? YP - 1 : YP - 3}`} stroke={gel ? '#0e7490' : ROUGE} strokeWidth="1.4"/>
      {/* écran : niveaux des échos, temps vers le bas */}
      <rect x="250" y="6" width="284" height={H - 12} rx="12" fill="#0b1f2a" stroke="#94a3b8" strokeWidth="2"/>
      <text x="262" y="28" fontSize={T2} fontWeight="800" fill="#f8fafc">niveau des échos (dB)</text>
      <rect x={G0} y={YP} width={G1 - G0} height={bas - YP} fill="#0e2836"/>
      {[-80, -60, -40, -20, 0].map(L => <g key={L}><path d={`M${xN(L)},${YP} V${bas}`} stroke="#4d7183"/><text x={xN(L) - (L === 0 ? 4 : 0)} y={YP - 10} textAnchor="middle" fontSize={T1} fill="#e2e8f0">{String(L).replace('-', '−')}</text></g>)}
      <text x={G0} y={YP - 32} fontSize={T1} fontWeight="700" fill="#fca5a5">↓ seuil de détection</text>
      {Array.from({ length: 7 }, (_, i) => i * 20).map(v => <g key={v}><path d={`M${G0},${yT(v)} H${G1}`} stroke="#4d7183"/><text x={G0 - 7} y={yT(v) + 5} textAnchor="end" fontSize={T1} fill="#e2e8f0">{v}</text></g>)}
      <text x={G0 - 58} y={bas + 26} fontSize={T1} fontWeight="700" fill="#cbd5e1">↓ temps t{etroit ? '' : ' depuis l’émission'} (µs)</text>
      {/* liaison couche - écho */}
      {!cacher && vus.filter(e => e.t * 1e6 > 3 && !e.id.startsWith('detail')).map(e => <path key={e.id} d={`M${X1},${Y(e.prof - 0)} L${G0},${yT(e.t * 1e6)}`} stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.9"/>)}
      <polyline points={trace} fill="none" stroke="#fde047" strokeWidth="2.8" strokeLinejoin="round"/>
      {t <= TMAX && <g><path d={`M${G0},${yT(t)} H${G1}`} stroke="#67e8f9" strokeWidth="1.6" opacity="0.65"/><circle cx={G0} cy={yT(t)} r="4.5" fill="#67e8f9"/></g>}
      {repere !== null && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-repere="1" aria-label="Repère sur l’axe du temps" aria-valuemin={0} aria-valuemax={TMAX} aria-valuenow={repere} aria-valuetext={`${nbf(repere, 1)} microsecondes`} style={{ outline: 'none', cursor: 'ns-resize' }}
        onPointerDown={prendre(q => poseT((q.Y - YP) / uT))} onKeyDown={fleches(k => poseT(repere - k * 0.2))}>
        <rect x={G0} y={yT(repere) - 18} width={G1 - G0 + 12} height="36" fill="transparent"/><path d={`M${G0},${yT(repere)} H${G1}`} stroke="#fdba74" strokeWidth="2.4" strokeDasharray="7 4"/>
        {invite && <circle cx={G1 - 6} cy={yT(repere)} r="20" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
        <circle className="fo-anneau" cx={G1 - 6} cy={yT(repere)} r="12" fill="#fff" stroke="#ea580c" strokeWidth="3.5"/><path d={`M${G1 - 6},${yT(repere) - 7} v14 m-3.5,-4 l3.5,4 l3.5,-4 M${G1 - 9.5},${yT(repere) - 3} l3.5,-4 l3.5,4`} fill="none" stroke={ENCRE} strokeWidth="1.8"/>
        <text x={G1 - 26} y={yT(repere) - 7} textAnchor="end" fontSize={etroit ? 19 : 17} fontWeight="800" fill="#fdba74" stroke="#0e2836" strokeWidth="5" paintOrder="stroke">Δt = {nbf(repere, 1)}{NB}µs</text></g>}
      {tirer && ['graisse', 'muscle'].map(c => { const i = cs.findIndex(x => x.id === c), y = Y(debut[i + 1]), xh = X1 - 18, pose = v => tirer(c, borner(Math.round(v * 10) / 10, 0.6, c === 'graisse' ? 2 : 3)); return (
        <g key={c} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-couche={c} aria-label={`Épaisseur de la couche de ${c}`} aria-valuemin={0.6} aria-valuemax={c === 'graisse' ? 2 : 3} aria-valuenow={ep[c]} aria-valuetext={`${nbf(ep[c], 1)} centimètre`} style={{ outline: 'none', cursor: 'ns-resize' }}
          onPointerDown={prendre(q => pose((q.Y - Y(debut[i])) / UC))} onKeyDown={fleches(k => pose(ep[c] - k * 0.1))}>
          <circle cx={xh} cy={y} r="22" fill="transparent"/><circle className="fo-anneau" cx={xh} cy={y} r="11" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${xh},${y - 6} v12 m-3,-3.5 l3,3.5 l3,-3.5 M${xh - 3},${y - 2.5} l3,-3.5 l3,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.7"/></g>); })}
    </svg>);
}

// ══════════ 3. Vue agrandie des deux billes : écart s, longueur d'onde λ et signal reçu, à la même échelle ══════════
const sombre = { stroke: '#5b2130', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const UMM = 88;                                                      // unités par millimètre
export function SceneBilles({ f, s, etroit, detecte = true, cacher, regle = null, setRegle, maxWidth = 620 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), v = M.MILIEUX.organe.v, lam = M.longueurOnde(v, f), xc = 278, x1 = xc - s * UMM / 2, x2 = xc + s * UMM / 2, H = 284, y0 = 252, bon = M.separables(s, lam);
  const env = X => M.enveloppe(M.ecartTemps((X - xc) / UMM, v), [M.ecartTemps(-s / 2, v), M.ecartTemps(s / 2, v)], f);
  const courbe = Array.from({ length: 261 }, (_, i) => { const X = 16 + i * 508 / 260; return `${X.toFixed(1)},${(y0 - 44 * (detecte ? env(X) : 0)).toFixed(1)}`; }).join(' ');
  const onde = Array.from({ length: 241 }, (_, i) => { const u = i / 240, X = 24 + u * 2 * lam * UMM; return `${X.toFixed(1)},${(128 - 13 * Math.sin(4 * Math.PI * u)).toFixed(1)}`; }).join(' ');
  const pose = (k, X) => { const w = borner(Math.round((X - xc) / UMM * 20) / 20, -2.5, 2.5); setRegle(k ? [regle[0], w] : [w, regle[1]]); };
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} {...(regle ? gestes : {})}
      aria-label={`Vue agrandie des deux billes dans l’organe. ${cacher ? '' : `Écart ${nbf(s, 1)} millimètre, longueur d’onde ${nbf(lam, 2)} millimètre. `}${!detecte ? 'Leurs échos ne sont pas détectés.' : bon ? 'Le signal reçu montre deux pics.' : 'Le signal reçu montre un seul pic.'}`}>
      <defs><radialGradient id={`${id}b`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff"/><stop offset="0.5" stopColor="#e2e8f0"/><stop offset="1" stopColor="#64748b"/></radialGradient><linearGradient id={`${id}o`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b45c6a"/><stop offset="1" stopColor="#8a3c4a"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill="#f1f5f9"/>
      <rect x="6" y="34" width="528" height="116" rx="10" fill={`url(#${id}o)`}/>
      <g fontSize="16" fontWeight="800" {...lisible}><text x={etroit ? 84 : 10} y="24" fill={ENCRE}>Les billes, vues de très près{etroit ? '' : ' (profondeur vers la droite)'}</text></g>
      {!cacher && [x1, x2].map(x => <circle key={x} cx={x} cy="84" r="8" fill={`url(#${id}b)`} stroke={ENCRE} strokeWidth="1.2"/>)}
      {cacher && <text x={xc} y="92" textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE} {...lisible}>2 billes, écart s inconnu</text>}
      {!cacher && <g><path d={`M${x1},72 V60 M${x2},72 V60 M${x1},64 H${x2}`} stroke="#fff" strokeWidth="2.4"/><text x={x2 + 12} y="67" fontSize="17" fontWeight="800" fill="#bbf7d0" {...sombre}>s = {nbf(s, 1)}{NB}mm</text></g>}
      <polyline points={onde} fill="none" stroke="#e9d5ff" strokeWidth="3"/><path d={`M24,106 v-9 M${24 + lam * UMM},106 v-9 M24,101 H${24 + lam * UMM}`} stroke="#fff" strokeWidth="2.4"/>
      <text x={borner(24 + lam * UMM / 2, 24, 90)} y="90" fontSize="17" fontWeight="800" textAnchor="start" fill="#f3e8ff" {...sombre}>λ{cacher ? '' : ` = ${nbf(lam, 2)}${NB}mm`}</text>
      {/* signal reçu */}
      <rect x="6" y="158" width="528" height="120" rx="10" fill="#0b1f2a"/>
      {Array.from({ length: 11 }, (_, i) => xc + (i - 5) * UMM / 2).map(x => <path key={x} d={`M${x},186 V${y0}`} stroke="#33566a"/>)}
      <path d={`M16,${y0} H524`} stroke="#cbd5e1" strokeWidth="1.4"/><polyline points={courbe} fill="none" stroke="#fde047" strokeWidth="3.2"/>
      <text x="16" y="178" fontSize="16" fontWeight="800" fill="#f8fafc">signal reçu</text>{!cacher && <text x="524" y="178" textAnchor="end" fontSize="16" fontWeight="800" fill={!detecte ? '#fca5a5' : bon ? '#86efac' : '#fdba74'}>{!detecte ? 'échos non détectés' : bon ? 'deux pics' : 'un seul pic'}</text>}
      <path d={`M24,266 H${24 + UMM / 2} M24,261 v10 M${24 + UMM / 2},261 v10`} stroke="#e2e8f0" strokeWidth="2"/><text x={24 + UMM / 2 + 8} y="271" fontSize="15" fill="#e2e8f0">0,5 mm</text>
      {regle && regle.map((w, k) => { const x = xc + w * UMM; return <g key={k} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-regle={k + 1} aria-label={`Repère ${k + 1} de mesure de l’écart`} aria-valuemin={-2.5} aria-valuemax={2.5} aria-valuenow={w} aria-valuetext={`${nbf(w, 2)} millimètre`} style={{ outline: 'none', cursor: 'ew-resize' }} onPointerDown={prendre(q => pose(k, q.X))} onKeyDown={fleches(n => pose(k, x + n * UMM / 20))}>
        <rect x={x - 16} y="184" width="32" height="92" fill="transparent"/><path d={`M${x},186 V${y0}`} stroke={k ? '#93c5fd' : '#fdba74'} strokeWidth="2.4" strokeDasharray="6 4"/><circle className="fo-anneau" cx={x} cy="258" r="11" fill={k ? '#93c5fd' : '#fdba74'} stroke="#fff" strokeWidth="2"/><text x={x} y="263" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>{k + 1}</text></g>; })}
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
const Carte = ({ label, h, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14.5, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const fl = (x1, y, x2, c, k = Math.sign(x2 - x1)) => <path d={`M${x1},${y} H${x2} m${-9 * k},-6 l${9 * k},6 l${-9 * k},6`} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>;
export const SvgCarteAllerRetour = () => (
  <Carte label="Le signal parcourt la distance d à l’aller, puis la distance d au retour." h={112}>
    <rect x="22" y="36" width="12" height="62" rx="2" fill="#1d4ed8"/><rect x="34" y="44" width="18" height="18" rx="2" fill="#94a3b8" stroke="#475569"/><rect x="34" y="72" width="18" height="18" rx="2" fill="#94a3b8" stroke="#475569"/><rect x="262" y="24" width="12" height="80" fill="#b7793f" stroke="#5b3310"/>
    {fl(58, 53, 256, ORANGE)}{fl(256, 81, 58, BLEU)}{txt(157, 45, 'aller : d', ORANGE)}{txt(157, 102, 'retour : d', BLEU)}
  </Carte>);
export const SvgCarteMilieux = () => (
  <Carte label="Ordres de grandeur de la célérité du son : air 340, eau 1500, acier 5000 à 6000 mètres par seconde." h={118}>
    {[['gaz (air)', 340, '#7dd3fc', '340 m/s'], ['liquide (eau)', 1500, '#0284c7', '1 500 m/s'], ['solide (acier)', 5900, '#475569', '5 900 m/s']].map(([n, v, c, l], i) => <g key={n}><rect x="112" y={18 + 34 * i} width={v / 5900 * 96} height="18" rx="4" fill={c}/>{txt(104, 32 + 34 * i, n, ENCRE, 14, 'end')}{txt(118 + v / 5900 * 96, 32 + 34 * i, l, ENCRE, 14, 'start')}</g>)}
  </Carte>);
export const SvgCarteInterface = () => (
  <Carte label="À une interface entre deux milieux, une partie de l’énergie est réfléchie, c’est l’écho ; le reste est transmis. La somme des coefficients R et T vaut 1." h={128}>
    <rect x="6" y="26" width="144" height="96" fill="#fde9a9"/><rect x="150" y="26" width="144" height="96" fill="#e58a86"/><path d="M150,26 V122" stroke="#5b2130" strokeWidth="2.5"/>
    {txt(150, 18, 'interface')}{fl(24, 58, 142, ORANGE)}{fl(158, 58, 268, ORANGE)}{fl(142, 96, 66, BLEU)}
    {txt(80, 50, 'énergie : 1', ORANGE)}{txt(214, 50, 'transmise : T', ORANGE)}{txt(80, 116, 'écho : R', BLEU)}{txt(222, 100, 'R + T = 1', ENCRE, 16)}
  </Carte>);
export const SvgCarteAbsorption = () => (
  <Carte label="L’amplitude de l’onde diminue le long du trajet : lentement à basse fréquence, vite à haute fréquence." h={132}>
    {[[42, 0.006, 26, VERT, 'basse fréquence'], [102, 0.02, 11, ROUGE, 'haute fréquence']].map(([y, k, per, c, n]) => <g key={n}><polyline fill="none" stroke={c} strokeWidth="2.6" points={Array.from({ length: 271 }, (_, i) => `${15 + i},${(y - 19 * Math.exp(-k * i) * Math.sin(2 * Math.PI * i / per)).toFixed(1)}`).join(' ')}/>{txt(290, y - 24 + (k > 0.01 ? 6 : 0), n, c, 14.5, 'end')}</g>)}
  </Carte>);
export const SvgCarteCompromis = () => (
  <Carte label="Basse fréquence : longueur d’onde grande, on voit profond mais peu de détails. Haute fréquence : longueur d’onde petite, on voit des détails fins mais peu profond." h={150}>
    {[[8, 'basse fréquence', 96, VERT, 9], [156, 'haute fréquence', 46, ROUGE, 3.2]].map(([x, n, h, c, r]) => <g key={n}>{txt(x + 68, 18, n, c, 14.5)}<rect x={x} y="26" width="136" height="116" rx="6" fill="#b45c6a"/><path d={`M${x + 56},26 H${x + 80} L${x + 98},${26 + h} H${x + 38} Z`} fill="#fef9c3" opacity="0.85"/>
      {r > 5 ? <ellipse cx={x + 68} cy="58" rx="15" ry="10" fill={ENCRE} opacity="0.5"/> : [[-9, 0], [9, 0]].map(([a]) => <circle key={a} cx={x + 68 + a} cy="58" r="4.5" fill={ENCRE}/>)}
      {txt(x + 68, h > 60 ? 138 : 98, h > 60 ? 'profond, mais flou' : 'détails fins', ENCRE, 14)}</g>)}
  </Carte>);
