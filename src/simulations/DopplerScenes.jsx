/* eslint-disable react-refresh/only-export-components */
// Scènes, son et cartes de la simulation 114 « Effet Doppler : du décalage de fréquence à la vitesse » (TSTL).
import { useEffect, useId, useRef } from "react";
import { NB } from "./sti1SignauxModele";
import { ORANGE, BLEU, VERT, ROUGE, VIOLET, ENCRE, GRIS, useGlisser, fleches } from "./SonScenes";
import * as D from "./dopplerModele";

const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const surNuit = { stroke: '#0e2836', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 40 : 0);                          // téléphone : place du bouton « agrandir »
const borner = (v, a, b) => Math.min(b, Math.max(a, v));
export const milliers = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);

// ══════════ 1. La rue : une ambulance, ses fronts d'onde et ceux qui écoutent ══════════
export const U = 46, XA = 90, XB = 450, YS = 108, DISTANCE = 1.1;    // unités par longueur d'onde λ ; trajet de l'ambulance ; hauteur de la sirène ; distance (en λ) entre l'auditeur du trottoir et la trajectoire
// Position de l'ambulance (unités du dessin) et instant du passage, en périodes de l'onde ; v : fraction de la célérité
export const trajet = (v, n) => { if (v <= 0) return { x: 270, k: n }; const duree = (XB - XA) / (U * v), k = n % duree; return { x: XA + U * v * k, k, duree }; };
export const entendu = (v, x, xr) => D.rapportAuPassage({ beta: v, xs: x / U, xr: xr / U, d: DISTANCE });

function Ambulance({ x, t, roule }) {
  const roue = cx => <g transform={`translate(${cx} 193)`}><circle r="12" fill="#1e293b"/><circle r="6.5" fill="#cbd5e1"/><path d="M-6,0 H6 M0,-6 V6" stroke="#475569" strokeWidth="1.8" transform={`rotate(${roule ? t * 300 : 0})`}/></g>;
  const eclat = Math.floor(t * 5) % 2;
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy="205" rx="66" ry="4.5" fill={ENCRE} opacity="0.22"/>
      <path d="M-62,190 V128 Q-62,121 -55,121 H22 Q27,121 30,125 L46,150 L59,156 Q63,158 63,164 V190 Z" fill="#fff" stroke="#334155" strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M-62,160 H62 V170 H-62 Z" fill="#facc15"/><path d="M-62,170 H63 V175 H-62 Z" fill="#1d4ed8"/>
      <path d="M12,129 H25 L40,151 H12 Z" fill="#bae6fd" stroke="#334155" strokeWidth="1.4"/><path d="M16,147 L24,132" stroke="#fff" strokeWidth="2.4" opacity="0.8"/>
      <path d="M6,124 V188 M-26,124 V188" stroke="#94a3b8" strokeWidth="1.1"/>
      <g stroke="#1d4ed8" strokeWidth="4.6" strokeLinecap="round" transform="translate(-43 142)"><path d="M0,-9 V9 M-7.8,-4.5 L7.8,4.5 M-7.8,4.5 L7.8,-4.5"/></g>
      <rect x="54" y="176" width="9" height="6" rx="2" fill="#fde68a"/><rect x="-63" y="176" width="5" height="8" rx="2" fill="#ef4444"/><rect x="-64" y="186" width="129" height="5" rx="2" fill="#475569"/>
      {roue(-38)}{roue(38)}
      {/* gyrophare et sirène */}
      <circle cx="0" cy="115" r={eclat ? 17 : 11} fill="#38bdf8" opacity="0.3"/><rect x="-9" y="109" width="18" height="12" rx="4" fill={eclat ? '#0ea5e9' : '#1d4ed8'} stroke="#1e3a8a" strokeWidth="1.3"/>
    </g>);
}
function Personne({ x, y = 214, habit, k = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx="0" cy="2" rx="16" ry="3.4" fill={ENCRE} opacity="0.2"/>
      <path d="M-4,0 V-26 M5,0 V-26" stroke="#1e3a5f" strokeWidth="7" strokeLinecap="round"/><path d="M-10,-27 Q-11,-50 0,-51 Q11,-50 10,-27 Z" fill={habit} stroke="#334155" strokeWidth="1.2"/>
      <path d="M8,-46 Q17,-52 9,-61" fill="none" stroke={habit} strokeWidth="6" strokeLinecap="round"/><circle cx="0" cy="-62" r="10" fill="#e8b48f" stroke="#7c4a2d" strokeWidth="1.1"/><path d="M-10,-63 Q-9,-74 1,-73 Q10,-72 10,-64 Q4,-69 -4,-67 Z" fill="#3f2a1d"/>
      <circle cx="9" cy="-61" r="3.6" fill="#e8b48f" stroke="#7c4a2d" strokeWidth="0.9"/>
    </g>);
}
// v : vitesse en fraction de c ; n : temps en périodes ; t : temps réel (gyrophare) ; bulles : textes au-dessus des deux auditeurs ; pieton : abscisse de l'auditeur du trottoir (ou null) ; poser : le rend déplaçable
export function SceneRue({ v, n, t, etroit, bulles = [], reperes = false, pieton = null, poser, bulle, invite, maxWidth = 620 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), H = 244, { x } = trajet(v, n);
  const phase = v > 0 ? trajet(v, n).k : n, kMax = Math.floor(phase), F = Array.from({ length: 13 }, (_, i) => kMax - i).map(k => ({ k, cx: v > 0 ? XA + U * v * k : 270, r: U * (phase - k) }));
  const devant = F.map(f => f.cx + f.r).filter(X => X > x + 72 && X < (bulles[1] ? 462 : 520)).sort((a, b) => a - b), derriere = F.map(f => f.cx - f.r).filter(X => X < x - 72 && X > (bulles[0] ? 80 : 20)).sort((a, b) => b - a);
  const cote = (a, b, nom, c) => <g key={nom}><path d={`M${a},${YS - 9} v18 M${b},${YS - 9} v18 M${a},${YS} H${b}`} stroke={c} strokeWidth="3.4"/><text x={borner((a + b) / 2, 50, 490)} y={YS - 16} textAnchor="middle" fontSize="16" fontWeight="800" fill={c} {...lisible}>{nom}</text></g>;
  const immeuble = (X, w, h, c, k) => <g key={k}><rect x={X} y={166 - h} width={w} height={h} fill={c}/>{Array.from({ length: Math.floor(h / 26) }, (_, j) => Array.from({ length: Math.floor(w / 22) }, (_, i) => <rect key={`${i}${j}`} x={X + 7 + i * 22} y={166 - h + 9 + j * 26} width="10" height="13" rx="1" fill="#fff" opacity="0.55"/>))}</g>;
  const etiquette = (X, y, txt, c) => <g key={X}><rect x={borner(X, 44, 496) - 42} y={y - 17} width="84" height="24" rx="8" fill="#fff" stroke={c} strokeWidth="2"/><text x={borner(X, 44, 496)} y={y} textAnchor="middle" fontSize="16" fontWeight="800" fill={c}>{txt}</text></g>;
  const pose = X => poser(Math.round(borner(X, 40, 500)));
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} {...(poser ? gestes : {})}
      aria-label={`Une ambulance ${v > 0 ? 'roule vers la droite' : 'est à l’arrêt'}, sirène en marche. Les fronts d’onde sont ${v > 0 ? 'resserrés devant elle et espacés derrière elle' : 'des cercles régulièrement espacés'}. ${pieton === null ? 'Une personne écoute devant, une autre derrière.' : 'Une personne écoute sur le trottoir.'} Mouvement très ralenti, vitesse exagérée.`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfdbfe"/><stop offset="1" stopColor="#f0f9ff"/></linearGradient>
        <clipPath id={`${id}c`}><rect y={-haut(etroit)} width="540" height={H + haut(etroit)}/></clipPath></defs>
      <g clipPath={`url(#${id}c)`}>
        <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/>
        {[[0, 74, 96, '#c7d2e3'], [74, 96, 70, '#d6deea'], [178, 70, 112, '#c7d2e3'], [248, 118, 60, '#d9e0ea'], [374, 72, 100, '#cbd5e4'], [446, 94, 76, '#d6deea']].map((l, i) => immeuble(...l, i))}
        <rect y="166" width="540" height="14" fill="#cbd5e1"/><rect y="180" width="540" height="30" fill="#475569"/><path d="M0,196 H540" stroke="#f8fafc" strokeWidth="2.6" strokeDasharray="24 18"/><rect y="210" width="540" height={H - 210} fill="#cbd5e1"/><path d="M0,210 H540" stroke="#94a3b8" strokeWidth="3"/>
        {F.map(f => f.r > 2 && <circle key={f.k} cx={f.cx} cy={YS + 7} r={f.r} fill="none" stroke="#0369a1" strokeWidth="2.6" opacity={Math.max(0.12, 0.85 - f.r / 520)}/>)}
        <Ambulance x={x} t={t} roule={v > 0}/>
        {reperes && devant.length > 1 && cote(devant[0], devant[1], v > 0 ? 'λ devant' : 'λ', ORANGE)}{reperes && derriere.length > 1 && cote(derriere[1], derriere[0], v > 0 ? 'λ derrière' : 'λ', VIOLET)}
        {v > 0 && <g><path d={`M${x - 26},${YS - 24} h52 m-9,-6 l9,6 l-9,6`} fill="none" stroke={ENCRE} strokeWidth="3.4" strokeLinejoin="round"/><path d={`M${x - 7},${YS - 48} h13 m-4,-3.5 l4,3.5 l-4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.7"/><text x={x} y={YS - 32} textAnchor="middle" fontSize="18" fontWeight="800" fontStyle="italic" fill={ENCRE} {...lisible}>v</text></g>}
        {pieton === null ? <g><Personne x={26} habit="#a78bfa"/><Personne x={514} habit="#fb923c"/>{bulles[0] && etiquette(28, 124, bulles[0], VIOLET)}{bulles[1] && etiquette(512, 124, bulles[1], ORANGE)}</g>
          : <g className={poser ? 'fo-poignee xa-poignee' : undefined} {...(poser ? { role: 'slider', tabIndex: 0, 'data-pieton': 1, 'aria-label': 'Position de la personne qui écoute', 'aria-valuemin': 40, 'aria-valuemax': 500, 'aria-valuenow': pieton, 'aria-valuetext': bulle || '', style: { cursor: 'ew-resize', outline: 'none' }, onPointerDown: prendre(q => pose(q.X)), onKeyDown: fleches(s => pose(pieton + 10 * s)) } : {})}>
            <rect x={pieton - 24} y="150" width="48" height="92" fill="transparent"/><Personne x={pieton} y={236} habit="#22c55e" k={0.95}/>
            {invite && <circle cx={pieton} cy="222" r="24" fill="#fb7185" className="fo-pulse" opacity="0.5"/>}
            {poser && <g className="fo-anneau"><circle cx={pieton} cy="222" r="12" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${pieton - 7},222 h14 m-4,-3.5 l4,3.5 l-4,3.5 M${pieton - 3},218.5 l-4,3.5 l4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.8"/></g>}
            {bulle && etiquette(pieton, 156, bulle, VERT)}</g>}
      </g>
    </svg>);
}
// Fréquence entendue par la personne du trottoir pendant tout le passage
export function CourbePassage({ v, n, pieton, fe, etroit, maxWidth = 620 }) {
  const W = 540, H = 196, G0 = 62, G1 = 522, y0 = 40, y1 = 146, { x, k } = trajet(v, n), fMax = 950, X = a => G0 + (a - XA) / (XB - XA) * (G1 - G0), Y = f => y1 - f / fMax * (y1 - y0), xi = v > 0 ? x : XA + (n * 0.1 % 1) * (XB - XA);
  const pts = Array.from({ length: 121 }, (_, i) => { const a = XA + i * (XB - XA) / 120; return `${X(a).toFixed(1)},${Y(fe * (v > 0 ? entendu(v, a, pieton) : 1)).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} aria-label={`Fréquence entendue pendant le passage de l’ambulance : ${v > 0 ? 'plus grande que la fréquence émise quand elle approche, puis plus petite quand elle s’éloigne' : 'égale à la fréquence émise'}.`} data-k={Math.round(k)}>
      <rect y={-haut(etroit)} width={W} height={H + haut(etroit)} fill="#0b1f2a"/><rect x={G0} y={y0} width={G1 - G0} height={y1 - y0} fill="#0e2836"/>
      <text x={etroit ? 74 : 16} y={etroit ? 0 : 24} fontSize="16" fontWeight="800" fill="#f8fafc">fréquence entendue (Hz)</text>
      {[0, 250, 500, 750].map(f => <g key={f}><path d={`M${G0},${Y(f)} H${G1}`} stroke="#4d7183"/><text x={G0 - 7} y={Y(f) + 5} textAnchor="end" fontSize="15" fill="#e2e8f0">{f}</text></g>)}
      <path d={`M${G0},${Y(fe)} H${G1}`} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5"/><text x={G0 + 8} y={Y(fe) + 19} fontSize="15" fontWeight="700" fill="#cbd5e1" {...surNuit}>émise : {fe}{NB}Hz</text>
      <polyline points={pts} fill="none" stroke="#86efac" strokeWidth="3.4" strokeLinejoin="round"/><circle cx={X(xi)} cy={Y(fe * (v > 0 ? entendu(v, x, pieton) : 1))} r="7" fill="#fff" stroke="#22c55e" strokeWidth="3"/>
      <text x={G1} y={y1 + 32} textAnchor="end" fontSize="15" fontWeight="700" fill="#cbd5e1">temps</text><path d={`M${G0},${y1} H${G1}`} stroke="#cbd5e1" strokeWidth="1.6"/>
    </svg>);
}

// Sirène entendue : rapport = fréquence reçue / fréquence émise, volume entre 0 et 1, relus 25 fois par seconde
export function useSirene(active, rapport, volume, notes) {
  const etat = useRef({ rapport: 1, volume: 0 });
  useEffect(() => { etat.current = { rapport, volume }; }, [rapport, volume]);
  const [n1, n2] = notes;
  useEffect(() => {
    if (!active) return undefined;
    let ctx = null, minuterie = null;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const osc = ctx.createOscillator(), gain = ctx.createGain(), debut = performance.now();
      osc.type = 'triangle'; gain.gain.value = 0; osc.connect(gain); gain.connect(ctx.destination); osc.start();
      minuterie = setInterval(() => { const { rapport: r, volume: w } = etat.current, note = Math.floor((performance.now() - debut) / 650) % 2 ? n2 : n1;
        osc.frequency.setTargetAtTime(note * r, ctx.currentTime, 0.02); gain.gain.setTargetAtTime(0.14 * w, ctx.currentTime, 0.03); }, 40);
    } catch { /* son indisponible : la scène reste lisible sans lui */ }
    return () => { clearInterval(minuterie); try { ctx?.close(); } catch { /* déjà fermé */ } };
  }, [active, n1, n2]);
}

// ══════════ 2. Le banc : chariot, émetteur et récepteur à ultrasons ══════════
const RAIL = 158;
const cylindre = (x, y, id, sens, k) => <g key={k}><rect x={x - 17} y={y - 13} width="34" height="26" rx="3" fill={`url(#${id}m)`} stroke="#475569" strokeWidth="1.4"/><rect x={sens > 0 ? x + 10 : x - 17} y={y - 13} width="7" height="26" rx="2" fill="#64748b" stroke="#334155"/></g>;
// montage : 'emetteur' (sur le chariot) ou 'echo' (plaque sur le chariot) ; v : m/s ; sens : +1 se rapproche du récepteur, −1 s'en éloigne
export function SceneBanc({ montage = 'emetteur', v, sens, t, etroit, valeur, maxWidth = 620 }) {
  const id = useId().replace(/:/g, ''), H = 214, echo = montage === 'echo', dir = echo ? -sens : sens, A = echo ? 250 : 112, B = echo ? 470 : 330, course = B - A, p = v > 0 ? (t * 90 * v) % course : course * 0.35, x = dir > 0 ? A + p : B - p, yO = 92;
  const xR = echo ? 74 : 470, xE = echo ? xR + 20 : x + 44, xF = echo ? x - 24 : xR - 22, pas = 26, haute = echo ? 10 : 13, arcs = (a, b, c, dec) => { const s = b > a ? 1 : -1, L = Math.abs(b - a); return Array.from({ length: Math.ceil(L / pas) + 1 }, (_, i) => (i * pas + (t * 46) % pas)).filter(q => q > 6 && q < L - 5).map((q, i) => <path key={`${c}${i}`} d={`M${a + s * q - 4 * s},${yO + dec - haute} Q${a + s * q + 6 * s},${yO + dec} ${a + s * q - 4 * s},${yO + dec + haute}`} fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" opacity="0.75"/>); };
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} aria-label={`Banc de mesure : ${echo ? 'un émetteur et un récepteur à ultrasons fixes, côte à côte, face à une plaque portée par un chariot' : 'un chariot porte un émetteur à ultrasons face à un récepteur fixe'}. Le chariot ${v > 0 ? (sens > 0 ? 'se rapproche du récepteur' : 's’éloigne du récepteur') : 'est à l’arrêt'}.`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset="0.35" stopColor="#f8fafc"/><stop offset="1" stopColor="#64748b"/></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7d3b8"/><stop offset="1" stopColor="#c4a27a"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/><rect y={RAIL + 14} width="540" height={H - RAIL - 14} fill={`url(#${id}t)`}/>
      <rect x="22" y={RAIL} width="496" height="14" rx="3" fill={`url(#${id}m)`} stroke="#475569"/><path d={`M26,${RAIL + 5} H514`} stroke="#334155" strokeWidth="1.2" opacity="0.5"/>
      {[60, 480].map(X => <rect key={X} x={X - 14} y={RAIL + 14} width="28" height="10" fill="#334155"/>)}
      {arcs(xE, xF, ORANGE, echo ? -11 : 0)}{echo && arcs(xF, xR + 20, BLEU, 17)}
      {/* appareils fixes */}
      <path d={`M${xR},${yO + 10} V${RAIL}`} stroke="#334155" strokeWidth="7"/><rect x={xR - 18} y={RAIL - 9} width="36" height="9" rx="3" fill="#334155"/><path d={echo ? `M${xR - 17},${yO + 17} C20,${yO + 20} 30,150 4,206` : `M${xR + 17},${yO} C520,${yO + 4} 508,150 536,206`} fill="none" stroke={ENCRE} strokeWidth="3"/>
      {echo ? <g>{cylindre(xR, yO - 11, id, 1, 'e')}{cylindre(xR, yO + 17, id, 1, 'r')}</g> : cylindre(xR, yO, id, -1, 'r')}
      {/* chariot */}
      <ellipse cx={x} cy={RAIL + 1} rx="46" ry="3" fill={ENCRE} opacity="0.2"/><rect x={x - 40} y={RAIL - 26} width="80" height="17" rx="5" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.5"/><path d={`M${x - 34},${RAIL - 21} h68`} stroke="#93c5fd" strokeWidth="2" opacity="0.8"/>
      {[-25, 25].map(a => <g key={a} transform={`translate(${x + a} ${RAIL - 7})`}><circle r="8" fill="#1e293b"/><circle r="3" fill="#cbd5e1"/><path d="M-6,0 H6" stroke="#64748b" strokeWidth="1.4" transform={`rotate(${x * 6})`}/></g>)}
      {echo ? <g><path d={`M${x - 18},${RAIL - 26} V60`} stroke="#334155" strokeWidth="5"/><rect x={x - 25} y="52" width="8" height="78" rx="2" fill="#7dd3fc" stroke="#0c4a6e" strokeWidth="1.5"/></g> : <g><path d={`M${x + 24},${RAIL - 26} V${yO + 10}`} stroke="#334155" strokeWidth="6"/>{cylindre(x + 26, yO, id, 1, 'e')}</g>}
      {v > 0 && <g><path d={dir > 0 ? `M${x - 34},${RAIL - 42} h46 m-9,-6 l9,6 l-9,6` : `M${x + 34},${RAIL - 42} h-46 m9,-6 l-9,6 l9,6`} fill="none" stroke={VERT} strokeWidth="3.4" strokeLinejoin="round" transform={`translate(${echo ? 26 : -14} 0)`}/>
        <text x={x + (echo ? 50 : valeur ? 8 : -26)} y={RAIL - 51} textAnchor={echo ? 'start' : valeur ? 'end' : 'middle'} fontSize="17" fontWeight="800" fill={VERT} {...lisible}><tspan fontStyle="italic">v</tspan>{valeur ? ` = ${valeur}` : ''}</text>
        {!valeur && <path d={`M${echo ? x + 49 : x - 32},${RAIL - 66} h12 m-4,-3 l4,3 l-4,3`} fill="none" stroke={VERT} strokeWidth="1.7"/>}</g>}
      <g fontSize="16" fontWeight="800" {...lisible}>{echo ? <g><text x={etroit ? 76 : 12} y={etroit ? 20 : 46} fill={ORANGE}>émetteur</text><text x={etroit ? 76 : 12} y={etroit ? 0 : 26} fill={BLEU}>récepteur +</text><text x={borner(x - 20, 60, 500)} y="42" textAnchor="middle" fill={ENCRE}>plaque</text></g>
        : <g><text x={x + 26} y="66" textAnchor="middle" fill={ORANGE}>émetteur</text><text x={xR} y="66" textAnchor="middle" fill={ENCRE}>récepteur</text></g>}</g>
    </svg>);
}

// ══════════ 3. L'analyseur : raie émise, raie reçue et curseur ══════════
const demiFen = [10, 50, 200, 400];
export const fenetreDe = df => demiFen.find(w => df < 0.9 * w) || 400;
export function Spectre({ fe, fr, T = 1, w, cur = null, setCur, invite, masque, etroit, maxWidth = 620 }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref), W = 540, H = 226, G0 = 24, G1 = 516, y0 = 44, y1 = 168, X = f => G0 + (f - fe + w) / (2 * w) * (G1 - G0), hPic = 82, pas = w === 10 ? 5 : w === 50 ? 25 : w / 2;
  // Pic réel (largeur 1/T) quand il se voit ; sinon une raie fine
  const pic = f0 => { const larg = (G1 - G0) / (2 * w) / T; if (larg < 5) return `M${G0},${y1} H${X(f0) - 3} L${X(f0)},${y1 - hPic} L${X(f0) + 3},${y1} H${G1}`;
    return `M${Array.from({ length: 493 }, (_, i) => { const x = G0 + i, f = fe - w + (x - G0) / (G1 - G0) * 2 * w; return `${x},${(y1 - hPic * D.intensitePic(f, f0, T)).toFixed(1)}`; }).join(' L')}`; };
  const pose = x => setCur(borner(Math.round(fe - w + (x - G0) / (G1 - G0) * 2 * w), fe - w, fe + w)), bouge = Math.abs(fr - fe) > 0.01, xc = cur === null ? 0 : X(cur);
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} {...(setCur ? gestes : {})}
      aria-label={`Spectre du signal reçu. Raie en tirets à la fréquence émise, ${milliers(fe)} hertz.${masque ? '' : bouge ? ` Raie bleue de la fréquence reçue, ${fr > fe ? 'à droite' : 'à gauche'} de la première.` : ' La fréquence reçue est la même.'}`}>
      <rect y={-haut(etroit)} width={W} height={H + haut(etroit)} fill="#0b1f2a"/><rect x={G0} y={y0} width={G1 - G0} height={y1 - y0} fill="#0e2836"/>
      <text x={etroit ? 74 : 16} y={etroit ? -8 : 26} fontSize="16" fontWeight="800" fill="#f8fafc">spectre</text><text x={etroit ? 150 : 96} y={etroit ? -8 : 26} fontSize="15" fontWeight="800"><tspan fill="#fdba74">émise</tspan><tspan dx="14" fill="#7dd3fc">reçue</tspan></text>
      {[-2, -1, 0, 1, 2].map(k => { const f = fe + k * pas; return Math.abs(k * pas) > w ? null : <g key={k}><path d={`M${X(f)},${y0} V${y1}`} stroke="#33566a"/><text x={borner(X(f), G0 + 26, G1 - 26)} y={y1 + 22} textAnchor="middle" fontSize="15" fill="#e2e8f0">{milliers(f)}</text></g>; })}
      <path d={pic(fe)} fill="none" stroke="#fdba74" strokeWidth="2.6" strokeDasharray={bouge ? '6 4' : undefined} strokeLinejoin="round"/>
      {!masque && <path d={pic(fr)} fill="#38bdf8" fillOpacity="0.18" stroke="#7dd3fc" strokeWidth="3" strokeLinejoin="round"/>}
      {masque && <text x="270" y="112" textAnchor="middle" fontSize="19" fontWeight="800" fill="#7dd3fc" {...surNuit}>raie reçue : où va-t-elle ?</text>}
      <path d={`M${G0},${y1} H${G1}`} stroke="#cbd5e1" strokeWidth="1.6"/><text x={G1} y={y1 + 46} textAnchor="end" fontSize="15" fontWeight="700" fill="#cbd5e1">fréquence (Hz)</text>
      {cur !== null && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-curseur="1" aria-label="Curseur de fréquence" aria-valuemin={fe - w} aria-valuemax={fe + w} aria-valuenow={cur} aria-valuetext={`${milliers(cur)} hertz`} style={{ cursor: 'ew-resize', outline: 'none' }} onPointerDown={prendre(q => pose(q.X))} onKeyDown={fleches(s => pose(xc + s * (G1 - G0) / (2 * w)))}>
        <rect x={xc - 20} y={y0} width="40" height={y1 - y0 + 6} fill="transparent"/><path d={`M${xc},${y0 + 18} V${y1}`} stroke="#fde047" strokeWidth="2.2" strokeDasharray="7 4"/>
        {invite && <circle cx={xc} cy={y1 - 14} r="19" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
        <circle className="fo-anneau" cx={xc} cy={y1 - 14} r="12" fill="#fff" stroke="#ca8a04" strokeWidth="3.5"/><path d={`M${xc - 7},${y1 - 14} h14 m-4,-3.5 l4,3.5 l-4,3.5 M${xc - 3},${y1 - 17.5} l-4,3.5 l4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.8"/>
        <text x={borner(xc, G0 + 48, G1 - 48)} y={y0 + 14} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fde047" {...surNuit}>{milliers(cur)}{NB}Hz</text></g>}
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
const carte = (h, label, contenu) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{contenu}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14.5, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
export const SvgCarteFronts = () => carte(164, 'Une source se déplace vers la droite. Devant elle, les fronts d’onde sont serrés et le son est plus aigu ; derrière elle, ils sont espacés et le son est plus grave.', <g>
  <clipPath id="dopcf"><rect y="22" width="300" height="106"/></clipPath><g clipPath="url(#dopcf)" fill="none" stroke={BLEU} strokeWidth="2.4">{[1, 2, 3, 4, 5].map(k => <circle key={k} cx={156 - 9 * k} cy="76" r={24 * k} opacity={1.05 - 0.13 * k}/>)}</g>
  <circle cx="156" cy="76" r="8" fill={ORANGE} stroke="#fff" strokeWidth="2"/><path d="M168,76 h26 m-7,-5 l7,5 l-7,5" fill="none" stroke={ENCRE} strokeWidth="3"/>
  {txt(66, 146, 'derrière :', VIOLET)}{txt(66, 161, 'plus grave', VIOLET)}{txt(232, 146, 'devant :', ORANGE)}{txt(232, 161, 'plus aigu', ORANGE)}</g>);
const raies = (y, xe, xr, c) => <g><path d={`M16,${y} H284`} stroke={GRIS} strokeWidth="1.8"/><path d={`M${xe},${y} V${y - 50}`} stroke="#ea580c" strokeWidth="4" strokeDasharray="6 4"/><path d={`M${xr},${y} V${y - 50}`} stroke={c} strokeWidth="5"/></g>;
const ind = (x, y, l, i, c, s = 16) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight="800" fill={c} {...lisible}><tspan fontStyle="italic">{l}</tspan><tspan fontSize={s * 0.72} dy="4">{i}</tspan></text>;
export const SvgCarteDecalage = () => carte(116, 'Sur le spectre, le décalage delta f est l’écart entre la raie émise et la raie reçue.', <g>
  {raies(88, 116, 212, BLEU)}{ind(116, 107, 'f', 'e', ORANGE)}{ind(212, 107, 'f', 'r', BLEU)}<path d="M120,26 H208 m-7,-5 l7,5 l-7,5 M127,21 l-7,5 l7,5" fill="none" stroke={VERT} strokeWidth="2.6"/>{txt(164, 18, 'δf', VERT, 17)}</g>);
export const SvgCarteSens = () => carte(200, 'La source se rapproche : la fréquence reçue est plus grande que la fréquence émise. La source s’éloigne : elle est plus petite.', <g>
  {txt(178, 16, 'elle se rapproche', VERT)}{raies(76, 150, 206, VERT)}{ind(150, 94, 'f', 'e', ORANGE, 14)}{ind(206, 94, 'f', 'r', VERT, 14)}
  {txt(94, 116, 'elle s’éloigne', ROUGE)}{raies(174, 150, 94, ROUGE)}{ind(150, 192, 'f', 'e', ORANGE, 14)}{ind(94, 192, 'f', 'r', ROUGE, 14)}</g>);
export const SvgCarteEcho = () => carte(112, 'Une onde part d’un appareil fixe, se réfléchit sur un objet mobile et revient : elle est décalée à l’aller puis au retour.', <g>
  <rect x="20" y="52" width="40" height="42" rx="6" fill="#64748b" stroke={ENCRE} strokeWidth="1.5"/>{txt(40, 109, 'appareil', GRIS, 13)}
  <rect x="222" y="44" width="12" height="54" rx="2" fill="#7dd3fc" stroke="#0c4a6e" strokeWidth="1.5"/><path d="M280,71 h-34 m8,-6 l-8,6 l8,6" fill="none" stroke={ENCRE} strokeWidth="3"/>{txt(263, 60, 'v', ENCRE, 16)}<path d="M257,45 h12 m-4,-3 l4,3 l-4,3" fill="none" stroke={ENCRE} strokeWidth="1.6"/>
  <path d="M66,60 H214 m-8,-6 l8,6 l-8,6" fill="none" stroke={ORANGE} strokeWidth="3"/>{txt(140, 50, '1er décalage', ORANGE)}<path d="M214,84 H68 m8,-6 l-8,6 l8,6" fill="none" stroke={BLEU} strokeWidth="3"/>{txt(140, 104, '2e décalage', BLEU)}</g>);
export const SvgCarteDuree = () => carte(130, 'Enregistrement court : raies larges, confondues. Enregistrement long : raies fines, séparées.', <g>
  {[[70, 24, 'court', ROUGE, 'confondues'], [226, 5, 'long', VERT, 'séparées']].map(([x, l, a, c, b]) => <g key={a}>{txt(x + (x < 100 ? 14 : 0), 18, `signal ${a}`, c)}<path d={`M${x - 60},102 H${x + 60}`} stroke={GRIS} strokeWidth="1.8"/>
    {[[-9, '#ea580c'], [9, BLEU]].map(([d, k]) => <polyline key={d} points={Array.from({ length: 61 }, (_, i) => { const u = -60 + 2 * i; return `${x + u},${(102 - 64 * Math.exp(-(((u - d) / l) ** 2))).toFixed(1)}`; }).join(' ')} fill="none" stroke={k} strokeWidth="2.8"/>)}{txt(x, 122, b, c)}</g>)}</g>);
