/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 484 « Énergie de la lumière : irradiance, panneau solaire et laser » (1re STI2D).
// Textes, flèches, cadre SVG : Sti2dPileCommun.jsx. Réutilisable : ScenePanneau (rayons parallèles, panneau à incliner), SceneLaser (lentille à déplacer, tache), EchelleIrradiance, SceneBilan, SceneOeil.
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, borner, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1LumiereModele";

const { NB, nbf, sci, lire, puissance10 } = M, uid = s => s.replace(/:/g, '');
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });
const JAUNE = '#f59e0b', LAS = '#ef4444';
const rad = a => a * Math.PI / 180;
export const Soleil = ({ x, y, r = 22, t = 0, voile = 0 }) => <g opacity={1 - 0.65 * voile}><circle cx={x} cy={y} r={r * 1.9} fill="#fde68a" opacity="0.45"/>{Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + t * 0.15; return <line key={i} x1={x + 1.25 * r * Math.cos(a)} y1={y + 1.25 * r * Math.sin(a)} x2={x + 1.7 * r * Math.cos(a)} y2={y + 1.7 * r * Math.sin(a)} stroke={JAUNE} strokeWidth="3" strokeLinecap="round"/>; })}<circle cx={x} cy={y} r={r} fill="#fbbf24" stroke={JAUNE} strokeWidth="2"/></g>;
const Nuage = ({ x, y, k = 1, c = '#e2e8f0' }) => <path transform={`translate(${x} ${y}) scale(${k})`} d="M-44,16 q-16,-2 -12,-17 q5,-12 19,-9 q6,-20 27,-17 q17,3 19,18 q20,-5 25,9 q3,15 -13,16 Z" fill={c} stroke="#94a3b8" strokeWidth="1.6"/>;
// Afficheur : titre au-dessus, valeur sur écran sombre
const Ecran = ({ x, y, l = 128, titre, v, c = '#fde68a' }) => <g><T x={x + l / 2} y={y - 7} s={15}>{titre}</T><rect x={x} y={y} width={l} height="34" rx="7" fill="#0f172a" stroke="#475569" strokeWidth="2"/><text x={x + l / 2} y={y + 24} textAnchor="middle" fontSize="19" fontWeight="800" fill={c}>{v}</text></g>;
// Panneau vu de face, incliné sur un toit : k tuiles
const PanneauFace = ({ x, y, l, h, nx = 4, ny = 3 }) => <g><rect x={x} y={y} width={l} height={h} fill="#1e3a8a" stroke="#cbd5e1" strokeWidth="2.5"/>{Array.from({ length: nx - 1 }, (_, i) => <line key={i} x1={x + l * (i + 1) / nx} x2={x + l * (i + 1) / nx} y1={y} y2={y + h} stroke="#93c5fd" strokeWidth="1.2"/>)}{Array.from({ length: ny - 1 }, (_, i) => <line key={`h${i}`} x1={x} x2={x + l} y1={y + h * (i + 1) / ny} y2={y + h * (i + 1) / ny} stroke="#93c5fd" strokeWidth="1.2"/>)}</g>;
const Poignee = ({ x, y, c = ORANGE, invite, angle = 0 }) => <g>{invite && <circle cx={x} cy={y} r="20" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={x} cy={y} r="13" fill="#fff" stroke={c} strokeWidth="3.5"/><g transform={`translate(${x} ${y}) rotate(${angle})`}><path d="M-5,-3 l5,-5 l5,5 M-5,3 l5,5 l5,-5" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round"/></g></g>;

// ══════════ L'atelier ══════════
export function SceneAtelier({ t = 0, etroit }) {
  const W = 460, H = 290, id = uid(useId());
  return (
    <svg {...cadre(W, H, etroit, '#bfe3f7')} role="img" data-scene-atelier="1" aria-label="Un atelier de métallerie vu en coupe. Sur le toit, des panneaux solaires éclairés par le Soleil. À l’intérieur, une découpeuse laser perce une tôle.">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc3ea"/><stop offset="1" stopColor="#e6f4fb"/></linearGradient></defs>
      <rect x="0" y={-hautB(etroit)} width={W} height={262 + hautB(etroit)} fill={`url(#${id})`}/><Soleil x={62} y={58} r={24} t={t}/>
      {[0, 1, 2, 3].map(i => { const u = reste(t * 0.35 + i / 4, 1), x0 = 104 + i * 26, y0 = 66 - i * 3, x1 = 168 + i * 34, y1 = 128 - i * 15; return <g key={i}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={JAUNE} strokeWidth="2.6" strokeDasharray="9 7" strokeDashoffset={-u * 16}/><path transform={`translate(${x1} ${y1}) rotate(${Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI})`} d="M2,0 l-11,-6 v12 Z" fill={JAUNE}/></g>; })}
      <rect x="0" y="262" width={W} height="28" fill="#94a3b8"/><path d="M150,152 L312,76 L420,152 V262 H150 Z" fill="#f8fafc" stroke="#475569" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M136,158 L312,70 L434,158" fill="none" stroke="#7c2d12" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"/><g transform="translate(152 141) rotate(-26.6)"><rect x="0" y="-13" width="146" height="10" fill="#1e3a8a" stroke="#dbeafe" strokeWidth="2"/>{[36, 73, 110].map(x => <line key={x} x1={x} x2={x} y1="-13" y2="-3" stroke="#dbeafe" strokeWidth="2"/>)}</g>
      <path d="M300,92 V126 H402 V242 H388" fill="none" stroke={VERT} strokeWidth="3.4" strokeDasharray="8 6" strokeDashoffset={-t * 22}/>
      {/* découpeuse */}
      <rect x="196" y="222" width="190" height="40" rx="5" fill="#475569" stroke="#0f172a" strokeWidth="2"/><rect x="206" y="214" width="170" height="8" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5"/><path d="M216,214 V160 H366 V214" fill="none" stroke="#334155" strokeWidth="7"/><g transform={`translate(${290 + 34 * Math.sin(t * 0.7)} 0)`}><rect x="-17" y="152" width="34" height="34" rx="4" fill={ORANGE} stroke="#7c2d12" strokeWidth="2"/><path d="M-9,186 H9 L3,197 H-3 Z" fill="#334155"/><line x1="0" x2="0" y1="197" y2="214" stroke={LAS} strokeWidth="3"/>{[0, 1, 2, 3, 4].map(i => { const v = reste(t * 2.2 + i / 5, 1), a = -0.4 - i * 0.55; return <circle key={i} cx={24 * v * Math.cos(a)} cy={214 + 24 * v * Math.sin(a) + 12 * v * v} r="2.2" fill={JAUNE} opacity={1 - v}/>; })}</g>
      <T x={291} y={248} s={16} c="#fff" halo={false}>découpeuse laser</T><T x={86} y={196} s={16}>panneaux</T><T x={86} y={215} s={16}>solaires</T><path d="M104,180 L160,146" stroke={ENCRE} strokeWidth="1.8"/>
    </svg>);
}

// ══════════ Mesurer une irradiance ══════════
const OMBRE = 178;
export const irradianceEn = x => { const u = borner((x - OMBRE + 14) / 28); return 90 + 710 * u * u * (3 - 2 * u); };
export const Pyranometre = ({ x, y }) => <g><ellipse cx={x} cy={y} rx="30" ry="7" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/><rect x={x - 17} y={y - 11} width="34" height="11" fill="#f8fafc" stroke="#475569" strokeWidth="2"/><path d={`M${x - 15},${y - 11} a15,15 0 0 1 30,0 Z`} fill="#bae6fd" fillOpacity="0.75" stroke="#0369a1" strokeWidth="2"/><rect x={x - 7} y={y - 14} width="14" height="4" fill="#0f172a"/></g>;
export function ScenePyrano({ x = 90, onX, t = 0, etroit, invite }) {
  const ref = useRef(null), W = 460, H = 290, E = irradianceEn(x), b = v => Math.min(290, Math.max(60, v)), y0 = 226;
  const poser = ev => { const { X } = coordSvg(ref.current, ev); onX(b(X)); }, clavier = ev => { const d = { ArrowRight: 12, ArrowLeft: -12 }[ev.key]; if (d) { ev.preventDefault(); onX(b(x + d)); } };
  return (
    <svg ref={ref} {...cadre(W, H, etroit, '#c9e8f8')} role={onX ? 'group' : 'img'} data-scene-pyrano={Math.round(E)} aria-label={`Un pyranomètre posé dehors, ${x > OMBRE ? 'au soleil' : 'à l’ombre d’un arbre'}. Il affiche ${nbf(E)} watts par mètre carré.`}>
      <rect x="0" y="218" width={W} height="72" fill="#a3c585"/><path d={`M0,218 H${OMBRE} L${OMBRE + 26},290 H0 Z`} fill="#5f8047"/><Soleil x={398} y={46} r={24} t={t}/>
      {Array.from({ length: 7 }, (_, i) => { const x1 = OMBRE + 34 + i * 32, x0 = x1 + 40, y1 = 214, yh = 88; return <g key={i}><line x1={x0} y1={yh} x2={x1} y2={y1} stroke={JAUNE} strokeWidth="2.6" strokeDasharray="9 7" strokeDashoffset={-t * 24} opacity="0.9"/><path transform={`translate(${x1} ${y1}) rotate(${Math.atan2(y1 - yh, x1 - x0) * 180 / Math.PI})`} d="M2,0 l-11,-6 v12 Z" fill={JAUNE}/></g>; })}
      <rect x="44" y="118" width="22" height="104" fill="#8a5a33" stroke="#5b3a1e" strokeWidth="2"/><path d="M56,8 q46,-14 60,22 q42,6 34,44 q4,40 -42,38 q-28,24 -60,6 q-44,8 -46,-34 q-12,-38 26,-46 q4,-24 28,-30 Z" fill="#3f8a3a" stroke="#2c6428" strokeWidth="2.5"/>
      <T x={62} y={278} s={16} c="#fff" halo={false}>ombre</T><Pyranometre x={x} y={y0 + 14}/><path d={`M${x + 28},${y0 + 14} Q${x + 60},${y0 + 40} 322,${y0 + 20}`} fill="none" stroke="#334155" strokeWidth="3"/>
      <Ecran x={318} y={236} l={132} titre="irradiance" v={`${nbf(E)}${NB}W/m²`}/>
      {onX && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Position du pyranomètre" aria-valuemin={60} aria-valuemax={290} aria-valuenow={Math.round(x)} aria-valuetext={`${x > OMBRE ? 'au soleil' : 'à l’ombre'}, ${nbf(E)} watts par mètre carré`} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }} onKeyDown={clavier}><rect x={x - 38} y={y0 - 50} width="76" height="86" fill="transparent"/><Poignee x={x} y={y0 - 30} invite={invite} angle={90}/></g>}
    </svg>);
}

// ══════════ Panneau et rayons parallèles ══════════
const PIV = [226, 206], DEMI = 80;
// h : hauteur du Soleil (°) ; b : inclinaison du panneau (°) ; E : irradiance face au Soleil ; afficher : 'E', 'P', 'Pe' (chaîne de lettres séparées par des espaces)
export function ScenePanneau({ h = 40, b = 20, onB, onH, E = 800, S = 2, eta = 0.2, afficher = 'E P', t = 0, etroit, invite, voile = 0, legende }) {
  const ref = useRef(null), W = 460, H = 324, d = [Math.cos(rad(h)), Math.sin(rad(h))], u = [Math.cos(rad(b)), -Math.sin(rad(b))], k = M.incidence(h, b), P = M.recue(E, S, k), a = afficher.split(' '), ys = 290;
  const rB = v => Math.round(Math.min(90, Math.max(0, v))), rH = v => Math.round(Math.min(75, Math.max(15, v)));
  const poserB = ev => { const { X, Y } = coordSvg(ref.current, ev); onB(rB(Math.atan2(PIV[1] - Y, X - PIV[0]) * 180 / Math.PI)); }, poserH = ev => { const { X, Y } = coordSvg(ref.current, ev); onH(rH(Math.atan2(PIV[1] - Y, PIV[0] - X) * 180 / Math.PI)); };
  const clav = (v, f, r) => ev => { const q = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[ev.key]; if (q) { ev.preventDefault(); f(r(v + q)); } };
  const soleil = [PIV[0] - 178 * d[0], PIV[1] - 172 * d[1]], perp = [d[1], -d[0]], bout = [PIV[0] + DEMI * u[0], PIV[1] + DEMI * u[1]];
  const rayons = Array.from({ length: 13 }, (_, i) => { const o = (i - 6) * 16 + 3, A = [PIV[0] + o * perp[0] - 128 * d[0], PIV[1] + o * perp[1] - 128 * d[1]], q = d[0] * u[1] - d[1] * u[0], w = [PIV[0] - A[0], PIV[1] - A[1]], s = (w[0] * u[1] - w[1] * u[0]) / q, m = -(w[0] * d[1] - w[1] * d[0]) / -q, pose = k > 0.02 && Math.abs(m) <= DEMI && s > 0, sol = (ys - A[1]) / d[1]; return { A, L: pose ? s - 3 : Math.min(sol, 330), pose }; });
  return (
    <svg ref={ref} {...cadre(W, H, etroit, '#dbeefa')} role={onB || onH ? 'group' : 'img'} data-scene-panneau={Math.round(k * 100)} aria-label={`Un panneau solaire vu de côté, incliné de ${b} degrés, reçoit des rayons parallèles. Soleil à ${h} degrés de hauteur.${a.includes('E') ? ` Irradiance : ${nbf(E)} watts par mètre carré.` : ''}${a.includes('P') ? ` Puissance reçue : ${nbf(P)} watts.` : ''}`}>
      <rect x="0" y={ys} width={W} height={H - ys} fill="#a3c585"/><Soleil x={soleil[0]} y={soleil[1]} r={20} t={t} voile={voile}/>{voile > 0 && <Nuage x={soleil[0] + 26} y={soleil[1] + 14} k={0.95} c={voile > 0.8 ? '#94a3b8' : '#e2e8f0'}/>}
      {rayons.map(({ A, L, pose }, i) => { const c = pose ? JAUNE : '#d6b36a'; return <g key={i} opacity={(pose ? 1 : 0.5) * (1 - 0.6 * voile)}><line x1={A[0]} y1={A[1]} x2={A[0] + (L - 8) * d[0]} y2={A[1] + (L - 8) * d[1]} stroke={c} strokeWidth={pose ? 2.8 : 1.8} strokeDasharray="9 7" strokeDashoffset={-t * 26}/><path transform={`translate(${A[0] + L * d[0]} ${A[1] + L * d[1]}) rotate(${h})`} d="M0,0 l-10,-5 v10 Z" fill={c}/></g>; })}
      <path d={`M${PIV[0]},${PIV[1]} V${ys} M${PIV[0] - 26},${ys} H${PIV[0] + 26}`} stroke="#475569" strokeWidth="8" strokeLinecap="round"/><line x1={PIV[0] - DEMI * u[0]} y1={PIV[1] - DEMI * u[1]} x2={bout[0]} y2={bout[1]} stroke="#e2e8f0" strokeWidth="13" strokeLinecap="round"/><line x1={PIV[0] - DEMI * u[0]} y1={PIV[1] - DEMI * u[1]} x2={bout[0]} y2={bout[1]} stroke="#1e3a8a" strokeWidth="9" strokeLinecap="round"/><circle cx={PIV[0]} cy={PIV[1]} r="6" fill="#475569" stroke="#fff" strokeWidth="1.5"/>
      {a.includes('Pe') && <path d={`M${PIV[0]},${PIV[1] + 46} H384 V214`} fill="none" stroke={VERT} strokeWidth="3.4" strokeDasharray="8 6" strokeDashoffset={-t * 22}/>}
      {a.includes('E') && <Ecran x={324} y={30} titre="irradiance" v={`${nbf(E)}${NB}W/m²`}/>}
      {a.includes('P') && <Ecran x={324} y={102} titre="puissance reçue" v={`${nbf(P)}${NB}W`} c="#fdba74"/>}
      {a.includes('Pe') && <Ecran x={324} y={180} titre="électricité" v={`${nbf(P * eta)}${NB}W`} c="#86efac"/>}
      {onB && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Inclinaison du panneau" aria-valuemin={0} aria-valuemax={90} aria-valuenow={b} aria-valuetext={`${b} degrés`} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poserB(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poserB(ev); }} onKeyDown={clav(b, onB, rB)}><circle cx={bout[0]} cy={bout[1]} r="30" fill="transparent"/><Poignee x={bout[0]} y={bout[1]} invite={invite} angle={-b}/></g>}
      {onH && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Hauteur du Soleil" aria-valuemin={15} aria-valuemax={75} aria-valuenow={h} aria-valuetext={`${h} degrés`} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poserH(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poserH(ev); }} onKeyDown={clav(h, onH, rH)}><circle cx={soleil[0]} cy={soleil[1]} r="32" fill="transparent"/><Poignee x={soleil[0]} y={soleil[1]} angle={20}/></g>}
      <T x={PIV[0]} y={314} s={15.5} c="#1f3b12" halo={false}>{legende || `panneau incliné de ${b}°, vu de côté`}</T>
    </svg>);
}

// Puissance reçue selon l'inclinaison du panneau, pour une hauteur du Soleil donnée
export function CourbeInclinaison({ h, b, E, S, etroit }) {
  const W = 460, H = 214, x0 = 30, x1 = 436, y0 = 154, hh = 108, X = a => x0 + (x1 - x0) * a / 90, Y = k => y0 - hh * k, k = M.incidence(h, b);
  return (
    <svg {...cadre(W, H, etroit, '#fff')} role="img" data-courbe-inclinaison="1" aria-label={`Puissance reçue selon l’inclinaison du panneau, Soleil à ${h} degrés de hauteur. Le maximum est à ${90 - h} degrés. Ici ${b} degrés : ${nbf(M.recue(E, S, k))} watts.`}>
      <T x={x0} y={24} a="start" s={15.5} c={ORANGE}>puissance reçue</T><path d={`M${x0},${y0} H${x1}`} stroke={ENCRE} strokeWidth="2.2"/><polyline points={Array.from({ length: 91 }, (_, a) => `${X(a).toFixed(1)},${Y(M.incidence(h, a)).toFixed(1)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="4"/>
      <line x1={X(b)} x2={X(b)} y1={Y(k)} y2={y0} stroke={ENCRE} strokeWidth="2" strokeDasharray="4 3"/><circle cx={X(b)} cy={Y(k)} r="8" fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
      {[0, 30, 60, 90].map(a => <g key={a}><line x1={X(a)} x2={X(a)} y1={y0} y2={y0 + 6} stroke={ENCRE} strokeWidth="1.8"/><T x={X(a)} y={y0 + 24} s={15.5}>{a}°</T></g>)}<T x={(x0 + x1) / 2} y={y0 + 49} s={15} c={GRIS}>inclinaison du panneau</T>
    </svg>);
}

// ══════════ Bilan de puissance ══════════
export function SceneBilan({ Pr = 1600, Pe = 320, revele, t = 0, etroit }) {
  const W = 460, H = 270, e = 116, h1 = Math.max(6, e * Pe / Pr), h2 = e - h1, y0 = 58;
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-bilan={revele ? 1 : 0} aria-label={`Bilan de puissance du panneau. Il reçoit ${nbf(Pr)} watts de lumière. Il fournit ${nbf(Pe)} watts d’électricité. ${revele ? `Le reste, ${nbf(Pr - Pe)} watts, chauffe le panneau ou est réfléchi.` : 'Le reste est à trouver.'}`}>
      <path d={`M10,${y0} H168 V${y0 + e} H10 L28,${y0 + e / 2} Z`} fill="#fbbf24"/><T x={92} y={y0 + 52} s={16} halo={false}>lumière reçue</T><T x={92} y={y0 + 76} s={19} halo={false}>{nbf(Pr)}{NB}W</T>
      <path d={`M268,${y0} H372 V${y0 - 12} L400,${y0 + h1 / 2} L372,${y0 + h1 + 12} V${y0 + h1} H268 Z`} fill="#4ade80"/><T x={332} y={y0 - 20} s={16} c={VERT}>électricité : {nbf(Pe)}{NB}W</T>
      <path d={`M268,${y0 + h1} C320,${y0 + h1} 336,${y0 + 40} 336,${y0 + e + 12} H352 L${336 - h2 / 2},${y0 + e + 46} L${336 - h2 - 16},${y0 + e + 12} H${336 - h2} V${y0 + e} H268 Z`} fill={revele ? '#fca5a5' : '#cbd5e1'}/>
      <rect x="168" y={y0 - 14} width="100" height={e + 28} rx="8" fill="#1e3a8a" stroke="#dbeafe" strokeWidth="3"/>{[1, 2].map(i => <line key={i} x1={168 + 33.3 * i} x2={168 + 33.3 * i} y1={y0 - 12} y2={y0 + e + 12} stroke="#93c5fd" strokeWidth="1.3"/>)}{[1, 2, 3].map(i => <line key={`h${i}`} x1="170" x2="266" y1={y0 - 14 + (e + 28) * i / 4} y2={y0 - 14 + (e + 28) * i / 4} stroke="#93c5fd" strokeWidth="1.3"/>)}
      {[0, 1, 2].map(i => <circle key={i} cx={30 + 130 * reste(t * 0.4 + i / 3, 1)} cy={y0 + 18 + i * 40} r="4" fill="#fff" opacity="0.85"/>)}
      {revele ? <g><T x={398} y={y0 + 96} s={16} c={ROUGE}>chaleur,</T><T x={398} y={y0 + 116} s={16} c={ROUGE}>reflets</T><T x={398} y={y0 + 140} s={17} c={ROUGE}>{nbf(Pr - Pe)}{NB}W</T></g> : <T x={392} y={y0 + 124} s={34} c={GRIS}>?</T>}
    </svg>);
}

// ══════════ Lampe et laser ══════════
const ARC = ['#7c3aed', '#2563eb', '#0ea5e9', '#22c55e', '#facc15', '#f97316', '#dc2626'];
export function SceneFaisceaux({ etroit, t = 0 }) {
  const W = 460, H = 292;
  const ligne = (y, nom, laser) => <g>
    <rect x="6" y={y} width="448" height="138" rx="12" fill="#0f172a"/><T x={20} y={y + 24} a="start" s={17} c="#fff" halo={false}>{nom}</T>
    {laser ? <g><path d={`M70,${y + 69} H296`} stroke={LAS} strokeWidth="5"/><path d={`M70,${y + 69} H296`} stroke="#fecaca" strokeWidth="1.6" strokeDasharray="12 8" strokeDashoffset={-t * 40}/><rect x="22" y={y + 57} width="50" height="24" rx="5" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.5"/><ellipse cx="300" cy={y + 69} rx="3" ry="5" fill="#fecaca"/></g>
      : <g><path d={`M56,${y + 69} L296,${y + 14} V${y + 124} Z`} fill="#fef3c7" opacity="0.4"/>{[-40, -20, 0, 20, 40].map(d => <line key={d} x1="62" y1={y + 69 + d * 0.06} x2="292" y2={y + 69 + d * 1.2} stroke="#fde68a" strokeWidth="2" strokeDasharray="12 8" strokeDashoffset={-t * 40}/>)}<circle cx="46" cy={y + 69} r="17" fill="#fef08a" stroke="#fff" strokeWidth="2"/><rect x="20" y={y + 60} width="13" height="18" fill="#94a3b8"/></g>}
    <rect x="298" y={y + 10} width="7" height="118" fill="#cbd5e1"/>
    <T x={382} y={y + 32} s={15} c="#fff" halo={false}>couleurs émises</T><rect x="322" y={y + 46} width="120" height="46" fill="#000" stroke="#64748b" strokeWidth="1.5"/>{laser ? <rect x="418" y={y + 47} width="4" height="44" fill="#ef4444"/> : ARC.map((c, i) => <rect key={c} x={323 + i * 17} y={y + 47} width="17" height="44" fill={c}/>)}<T x={382} y={y + 116} s={15} c="#fff" halo={false}>{laser ? 'une seule' : 'toutes'}</T>
  </g>;
  return <svg {...cadre(W, H, etroit, '#e2e8f0')} role="img" data-scene-faisceaux="1" aria-label="En haut, une lampe : sa lumière s’étale en cône jusqu’à l’écran et contient toutes les couleurs. En bas, un laser rouge : son faisceau reste fin jusqu’à l’écran et ne contient qu’une seule couleur.">{ligne(4, 'lampe', false)}{ligne(150, 'laser', true)}</svg>;
}

// ══════════ Laser et lentille ══════════
const TOLE = 236, KY = 1.5, XL = 118, DEMIF = 40;                                  // 1 mm = 1,5 unité en hauteur
export function SceneLaser({ L = 70, onL, P = 1000, nomP = '1000 W', t = 0, etroit, invite, cacheE }) {
  const ref = useRef(null), W = 460, H = 296, yl = TOLE - KY * L, d = M.diametre(L), S = M.aire(d), E = M.irradiance(P, S), coupe = E >= M.SEUIL_COUPE, chauffe = !coupe && E >= 1e8, foyer = yl + KY * M.F, dt = DEMIF * Math.abs(1 - L / M.F) + 1, bL = v => Math.round(Math.min(110, Math.max(60, v)));
  const poser = ev => { const { Y } = coordSvg(ref.current, ev); onL(bL((TOLE - Y) / KY)); }, clavier = ev => { const q = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[ev.key]; if (q) { ev.preventDefault(); onL(bL(L + q)); } };
  const rT = Math.max(2.2, 13 * d);
  return (
    <svg ref={ref} {...cadre(W, H, etroit, '#f1f5f9')} role={onL ? 'group' : 'img'} data-scene-laser={coupe ? 'coupe' : 'non'} aria-label={`Une lentille concentre un faisceau laser de ${nomP} sur une tôle. Tache de ${nbf(S, S < 0.1 ? 3 : 1)} millimètre carré.${cacheE ? '' : ` Irradiance : ${lire(E)} watts par mètre carré.`} ${coupe ? 'La tôle est percée.' : 'La tôle n’est pas percée.'}`}>
      <path d={`M${XL - DEMIF},24 H${XL + DEMIF} V${yl} H${XL - DEMIF} Z`} fill={LAS} opacity="0.35"/>
      <path d={foyer <= TOLE ? `M${XL - DEMIF},${yl} H${XL + DEMIF} L${XL + 1},${foyer} L${XL + dt},${TOLE} H${XL - dt} L${XL - 1},${foyer} Z` : `M${XL - DEMIF},${yl} H${XL + DEMIF} L${XL + dt},${TOLE} H${XL - dt} Z`} fill={LAS} opacity="0.5"/>
      {[-26, 0, 26].map(x => <line key={x} x1={XL + x} x2={XL + x} y1="26" y2={yl - 4} stroke="#fff" strokeWidth="2" strokeDasharray="9 8" strokeDashoffset={-t * 34} opacity="0.85"/>)}
      <rect x={XL - 58} y="2" width="116" height="26" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="2"/><T x={XL} y={21} s={16} c="#fff" halo={false}>{nomP}</T>
      <ellipse cx={XL} cy={yl} rx="54" ry="8.5" fill="#bae6fd" fillOpacity="0.85" stroke={BLEU} strokeWidth="2.5"/>
      <rect x="10" y={TOLE} width="216" height="16" fill="#94a3b8" stroke="#475569" strokeWidth="2"/><rect x={XL - Math.max(3, dt)} y={TOLE + 1} width={2 * Math.max(3, dt)} height={coupe ? 14 : 5} rx="2" fill={coupe ? '#fff7ed' : chauffe ? '#fb923c' : '#b0bac7'}/>
      {coupe && Array.from({ length: 9 }, (_, i) => { const v = reste(t * 1.9 + i / 9, 1), a = Math.PI * (0.18 + 0.64 * reste(i * 0.37, 1)); return <circle key={i} cx={XL + 62 * v * Math.cos(a)} cy={TOLE + 18 + 34 * v * Math.sin(a)} r="2.6" fill={i % 2 ? JAUNE : '#f97316'} opacity={1 - v}/>; })}<T x={18} y={TOLE - 8} s={15} a="start">tôle</T>
      <T x={346} y={20} s={16}>la tache, agrandie</T><circle cx="346" cy="92" r="60" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><circle cx="346" cy="92" r={Math.min(56, rT)} fill={coupe ? '#fff7ed' : LAS} stroke={ROUGE} strokeWidth="1.5"/><T x={346} y={176} s={17} c={BLEU}>S = {nbf(S, S < 0.1 ? 3 : S < 10 ? 2 : 1)}{NB}mm²</T>
      <Ecran x={258} y={208} l={176} titre="irradiance" v={cacheE ? '?' : `${lire(E)}${NB}W/m²`} c="#fca5a5"/><T x={346} y={270} s={16} c={coupe ? VERT : GRIS}>{coupe ? 'l’acier est percé' : chauffe ? 'l’acier chauffe' : 'l’acier reste intact'}</T>
      {onL && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Hauteur de la lentille au-dessus de la tôle" aria-orientation="vertical" aria-valuemin={60} aria-valuemax={110} aria-valuenow={L} aria-valuetext={`${L} millimètres`} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }} onKeyDown={clavier}><rect x={XL + 22} y={yl - 28} width="72" height="56" fill="transparent"/><Poignee x={XL + 58} y={yl} invite={invite}/></g>}
    </svg>);
}

// ══════════ Échelle des irradiances (de 10² à 10¹², une graduation par puissance de 10) ══════════
const X10 = n => 30 + 40 * (n - 2);
// autre : [irradiance, nom] d'un second repère, écrit sous l'échelle
export function EchelleIrradiance({ E, nom = 'ici', autre, etroit, dessus = 0, children }) {
  const W = 460, H = autre ? 186 : 152, x = E && X10(Math.min(12, Math.max(2, Math.log10(E))));
  return (
    <svg {...cadre(W, H, etroit, '#fff')} viewBox={`0 ${-hautB(etroit) - dessus} ${W} ${H + dessus + hautB(etroit)}`} role="img" data-echelle-irradiance="1" aria-label={`Échelle des irradiances, de cent à mille milliards de watts par mètre carré. Soleil : 1000. Seuil pour percer l’acier : dix milliards.${E ? ` Valeur actuelle : ${lire(E)} watts par mètre carré.` : ''}`}>
      <defs><linearGradient id="ech484"><stop offset="0" stopColor="#fef3c7"/><stop offset="0.45" stopColor="#fdba74"/><stop offset="1" stopColor="#dc2626"/></linearGradient></defs><rect x="30" y="72" width="400" height="20" rx="4" fill="url(#ech484)" stroke="#475569" strokeWidth="1.5"/>
      {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => <g key={n}><line x1={X10(n)} x2={X10(n)} y1="72" y2="97" stroke={ENCRE} strokeWidth="1.6"/>{n % 2 === 0 && <T x={X10(n)} y={116} s={15.5}>{puissance10(n)}</T>}</g>)}<T x={230} y={H - 10} s={15} c={GRIS} w={600}>irradiance, en W/m²</T>
      {autre && <g><path d={`M${X10(Math.log10(autre[0]))},121 V136`} stroke={BLEU} strokeWidth="2.4"/><circle cx={X10(Math.log10(autre[0]))} cy="82" r="8" fill="#fff" stroke={BLEU} strokeWidth="4"/><T x={X10(Math.log10(autre[0]))} y={150} s={15.5} c={BLEU}>{autre[1]}</T></g>}
      {E && <g><path d={`M${x},70 l-8,-13 h16 Z`} fill={VIOLET}/><circle cx={x} cy="82" r="8" fill="#fff" stroke={VIOLET} strokeWidth="4"/><T x={Math.min(420, Math.max(34, x))} y={18} s={15.5} c={VIOLET}>{nom}</T><line x1={x} x2={x} y1="24" y2="58" stroke={VIOLET} strokeWidth="2" strokeDasharray="4 3"/></g>}<T x={X10(3)} y={42} s={15} c={ORANGE}>Soleil</T><path d={`M${X10(3)},48 V70`} stroke={ORANGE} strokeWidth="2.4"/><T x={X10(10) + 6} y={42} s={15} a="end" c={ROUGE}>percer l’acier</T><path d={`M${X10(10)},48 V70`} stroke={ROUGE} strokeWidth="2.4"/>
      {children}
    </svg>);
}

// Bistouri et découpeuse côte à côte, au-dessus de l'échelle
export function SceneUsages({ t = 0, etroit }) {
  const vignette = (x, nom, l1, metal) => { const cx = x + 72, sol = -62; return <g><rect x={x} y="-190" width="218" height="182" rx="12" fill="#f1f5f9"/><T x={x + 109} y={-168} s={16} c={metal ? VIOLET : BLEU}>{nom}</T>
    <path d={`M${cx - 20},-154 H${cx + 20} V-128 L${cx + 6},-112 H${cx - 6} L${cx - 20},-128 Z`} fill={metal ? '#334155' : '#e2e8f0'} stroke="#334155" strokeWidth="2"/><line x1={cx} x2={cx} y1="-112" y2={metal ? -24 : sol + 9} stroke={LAS} strokeWidth={metal ? 3 : 4}/><line x1={cx} x2={cx} y1="-110" y2={sol} stroke="#fff" strokeWidth="1.3" strokeDasharray="6 5" strokeDashoffset={-t * 26}/>
    {metal ? <g><path d={`M${x + 10},${sol} H${cx - 3} V-40 H${x + 10} Z M${cx + 3},${sol} H${x + 134} V-40 H${cx + 3} Z`} fill="#94a3b8" stroke="#475569" strokeWidth="1.6"/>{[0, 1, 2, 3, 4, 5].map(i => { const v = reste(t * 1.8 + i / 6, 1), a = 0.5 + i * 0.42; return <circle key={i} cx={cx + 24 * v * Math.cos(a)} cy={-38 + 22 * v * Math.sin(a)} r="2.4" fill={JAUNE} opacity={1 - v}/>; })}</g>
      : <g><path d={`M${x + 10},${sol} H${cx - 6} L${cx},${sol + 12} L${cx + 6},${sol} H${x + 134} V-46 H${x + 10} Z`} fill="#f3c6a5" stroke="#b9805a" strokeWidth="1.6"/><rect x={x + 10} y="-46" width="124" height="24" fill="#f7a8a0" stroke="#b9805a" strokeWidth="1.6"/></g>}
    {l1.map((y, i) => <T key={y} x={x + 176} y={-118 + i * 22} s={15}>{y}</T>)}<T x={x + 176} y={-46} s={15} w={600}>{metal ? 'acier' : 'peau'}</T></g>; };
  return <EchelleIrradiance E={M.DECOUPE.E} nom="découpeuse" autre={[1e8, 'bistouri laser']} etroit={etroit} dessus={194}>{vignette(6, 'bistouri laser', [`20${NB}W`, `0,2${NB}mm²`], false)}{vignette(236, 'découpeuse', [`1000${NB}W`, `0,02${NB}mm²`], true)}</EchelleIrradiance>;
}

// ══════════ L'œil ══════════
export function SceneOeil({ revele, t = 0, etroit }) {
  const W = 460, H = 262, cx = 318, cy = 128, r = 96;
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-oeil={revele ? 1 : 0} aria-label={`Un pointeur laser de 1 milliwatt vise un œil, vu en coupe. À l’entrée, la tache fait 1 millimètre carré.${revele ? ' L’œil concentre le faisceau en un point minuscule au fond, sur la rétine.' : ' La suite du trajet est cachée.'}`}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke="#94a3b8" strokeWidth="5"/><path d={`M${cx - 66},${cy - 70} A${r} ${r} 0 0 0 ${cx - 66},${cy + 70} Q${cx - 128},${cy} ${cx - 66},${cy - 70}`} fill="#e0f2fe" stroke={BLEU} strokeWidth="3"/><path d={`M${cx + 40},${cy - 88} A${r} ${r} 0 0 1 ${cx + 40},${cy + 88}`} fill="none" stroke="#f97316" strokeWidth="8"/><ellipse cx={cx - 62} cy={cy} rx="13" ry="36" fill="#bae6fd" stroke={BLEU} strokeWidth="2.5"/><path d={`M${cx - 78},${cy - 62} L${cx - 76},${cy - 18} M${cx - 78},${cy + 62} L${cx - 76},${cy + 18}`} stroke="#7c4a21" strokeWidth="8" strokeLinecap="round"/>
      <rect x="12" y={cy - 15} width="86" height="30" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="2"/><T x={55} y={cy + 6} s={15.5} c="#fff" halo={false}>1{NB}mW</T><rect x="98" y={cy - 8} width={cx - 62 - 98} height="16" fill={LAS} opacity="0.6"/><path d={`M98,${cy} H${cx - 66}`} stroke="#fff" strokeWidth="2" strokeDasharray="9 8" strokeDashoffset={-t * 34}/>
      {revele ? <g><path d={`M${cx - 62},${cy - 8} L${cx + 91},${cy - 1} V${cy + 1} L${cx - 62},${cy + 8} Z`} fill={LAS} opacity="0.7"/><circle cx={cx + 92} cy={cy} r={8 + 2 * Math.sin(t * 6)} fill="#fde047" stroke={ROUGE} strokeWidth="3"/><T x={cx + 20} y={cy + 40} s={16} c={ROUGE}>point minuscule</T></g> : <T x={cx + 18} y={cy + 14} s={40} c={GRIS}>?</T>}
      <T x={160} y={cy - 28} s={15.5} c={ROUGE}>tache de 1{NB}mm²</T><T x={428} y={30} s={15.5} c={ORANGE}>rétine</T><path d="M424,36 L404,66" stroke={ORANGE} strokeWidth="2"/>
    </svg>);
}

// ══════════ Les lunettes ══════════
// neutre : aucun verdict de couleur (défi) ; cacheE : irradiance à trouver
export function SceneLunettes({ choix, E = 1e7, etroit, neutre, cacheE, source = 'reflet du faisceau' }) {
  const W = 460, H = 300, lim = [4, 5, 6, 7, 8], ok = choix && E <= M.limiteLB(choix) * 1.001;
  return (
    <svg {...cadre(W, H, etroit, '#f1f5f9')} role="img" data-scene-lunettes={choix || 0} aria-label={`Tableau de la norme des lunettes laser. ${lim.map(n => `LB${n} : jusqu’à ${sci(M.limiteLB(n), 0, true)} watts par mètre carré`).join(' ; ')}.${choix ? ` Lunettes choisies : LB${choix}.` : ''}`}>
      <T x={112} y={24} s={16} c={ROUGE}>{source}</T><path d="M14,96 H120" stroke={LAS} strokeWidth="16" opacity="0.6"/><Fleche x1={16} x2={118} y1={96} c={ROUGE}/><T x={64} y={62} s={16} c={ROUGE}>{cacheE ? '?' : sci(E, 1, true)}{NB}W/m²</T>
      <g transform="translate(166 100)"><path d="M-40,-26 H40 Q54,-26 52,0 Q50,26 26,26 Q8,26 0,8 Q-8,26 -26,26 Q-50,26 -52,0 Q-54,-26 -40,-26 Z" fill={!choix ? '#e2e8f0' : neutre ? '#bae6fd' : ok ? '#86efac' : '#fca5a5'} stroke="#0f172a" strokeWidth="5"/><T x={0} y={0} s={17}>{choix ? `LB${choix}` : '?'}</T></g>
      {choix && !ok && !neutre && <path d="M222,96 H244" stroke={LAS} strokeWidth="9" opacity="0.7"/>}<T x={120} y={166} s={16} c={!choix || neutre ? GRIS : ok ? VERT : ROUGE}>{!choix ? 'choisissez un échelon' : neutre ? 'lunettes choisies' : ok ? 'le faisceau est arrêté' : 'protection insuffisante'}</T>
      <T x={22} y={210} s={15} a="start" w={600}>laser : 1070{NB}nm, continu</T><T x={22} y={232} s={15} a="start" w={600}>lunettes prévues pour</T><T x={22} y={251} s={15} a="start" w={600}>315 à 1400{NB}nm</T>
      <rect x="254" y="8" width="198" height="284" rx="10" fill="#fff" stroke="#475569" strokeWidth="2"/><T x={296} y={32} s={15.5} halo={false}>échelon</T><T x={390} y={26} s={15} halo={false}>irradiance</T><T x={390} y={44} s={15} halo={false}>maximale</T>
      {lim.map((n, i) => { const y = 54 + i * 47; return <g key={n}><rect x="260" y={y} width="186" height="42" rx="7" fill={choix === n ? (neutre ? '#e0f2fe' : ok ? '#dcfce7' : '#fee2e2') : i % 2 ? '#f8fafc' : '#eef2f7'} stroke={choix === n ? (neutre ? BLEU : ok ? VERT : ROUGE) : 'none'} strokeWidth="2.5"/><T x={296} y={y + 27} s={17} halo={false}>LB{n}</T><T x={390} y={y + 27} s={17} halo={false}>{puissance10(n + 1)}{NB}W/m²</T></g>; })}
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
const Rayon = ({ x, y = -6, l = 44, c = JAUNE }) => <Fleche x1={x} x2={x} y1={y} y2={y + l} c={c} ep={3}/>;
export const CarteIrradiance = () => (
  <svg viewBox="0 -54 300 200" role="img" style={CARTE} aria-label="Irradiance E : puissance de la lumière reçue par chaque mètre carré, en watts par mètre carré. Elle se mesure avec un pyranomètre. Soleil d’été par temps clair : environ 1000 watts par mètre carré.">
    {[90, 120, 150, 180, 210].map(x => <Rayon key={x} x={x} y={-30} l={50}/>)}<path d="M84,22 H228 L204,52 H60 Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="2"/><C x={144} y={43} c="#fff" s={16}>1{NB}m²</C><C x={150} y={78} s={15.5} c={ORANGE}>irradiance E, en W/m²</C><C x={150} y={102} w={600}>Appareil : le pyranomètre.</C><C x={150} y={124} w={600}>Soleil d’été, ciel clair : 1000{NB}W/m²</C></svg>);
export const CartePuissance = () => (
  <svg viewBox="0 -30 300 150" role="img" style={CARTE} aria-label="Puissance reçue : P égale E fois S. P en watts, E en watts par mètre carré, S en mètres carrés. Valable face aux rayons.">
    <C x={150} y={14} s={25} c={ORANGE}>P = E × S</C><C x={150} y={46} w={600}>P en W ; E en W/m² ; S en m²</C><C x={150} y={74} c={BLEU}>surface face aux rayons</C><C x={150} y={100} w={600}>De biais, elle reçoit moins.</C></svg>);
export const CarteRendement = () => (
  <svg viewBox="0 -54 300 190" role="img" style={CARTE} aria-label="Rendement d’un panneau : puissance électrique fournie divisée par puissance lumineuse reçue. Sans unité, toujours plus petit que 1. Panneau courant : environ 0,2.">
    <C x={100} y={5} s={24} c={VERT}>η =</C><C x={186} y={-10} s={18} c={VERT}>P électrique</C><line x1="128" x2="244" y1="-2" y2="-2" stroke={VERT} strokeWidth="2.5"/><C x={186} y={18} s={18} c={VERT}>P reçue</C><C x={150} y={52} w={600}>Sans unité, toujours plus petit que 1.</C><C x={150} y={78} c={BLEU}>panneau courant : η proche de 0,2</C><C x={150} y={104} w={600}>Le reste : chaleur et reflets.</C></svg>);
export const CarteLaser = () => (
  <svg viewBox="0 -54 300 176" role="img" style={CARTE} aria-label="Lumière d’un laser : une seule longueur d’onde, on dit monochromatique ; faisceau étroit, on dit directif. Une lampe éclaire dans toutes les directions avec beaucoup de couleurs.">
    <rect x="16" y="-14" width="40" height="22" rx="4" fill="#334155"/><path d="M56,-3 H284" stroke={LAS} strokeWidth="5"/><C x={150} y={34} c={ROUGE} s={15.5}>monochromatique et directif</C><C x={150} y={60} w={600}>une seule longueur d’onde,</C><C x={150} y={80} w={600}>un faisceau qui s’étale très peu</C><C x={150} y={108} c={BLEU}>Énergie facile à concentrer</C></svg>);
export const CarteTache = () => (
  <svg viewBox="0 -30 300 170" role="img" style={CARTE} aria-label="Irradiance d’un laser : E égale P divisé par S, S étant l’aire de la tache en mètres carrés. Tache cent fois plus petite : irradiance cent fois plus grande. Un millimètre carré vaut dix puissance moins six mètre carré.">
    <C x={126} y={12} s={24} c={ROUGE}>E =</C><C x={172} y={-2} s={19} c={ROUGE}>P</C><line x1="156" x2="188" y1="5" y2="5" stroke={ROUGE} strokeWidth="2.5"/><C x={172} y={25} s={19} c={ROUGE}>S</C><C x={150} y={56} w={600}>S : aire de la tache, en m²</C><C x={150} y={80} w={600}>1{NB}mm² = 10⁻⁶{NB}m²</C><C x={150} y={110} c={BLEU}>tache 100 fois plus petite :</C><C x={150} y={129} c={BLEU}>irradiance 100 fois plus grande</C></svg>);
export const CarteProtection = () => (
  <svg viewBox="0 -54 300 190" role="img" style={CARTE} aria-label="Se protéger d’un laser. D’abord enfermer le faisceau et éviter les reflets. Ensuite, porter des lunettes adaptées à la longueur d’onde et à l’irradiance. Classe 4 : danger pour les yeux, la peau, et risque d’incendie.">
    <C x={150} y={-14} s={15.5} c={ROUGE}>classe 4 : yeux, peau, incendie</C>{[['1', 'enfermer le faisceau'], ['2', 'éviter les reflets'], ['3', 'lunettes adaptées']].map(([n, x], i) => <g key={n}><circle cx="52" cy={16 + i * 30} r="12" fill={BLEU}/><C x={52} y={21 + i * 30} c="#fff">{n}</C><C x={74} y={21 + i * 30} a="start">{x}</C></g>)}<C x={150} y={114} w={600}>Longueur d’onde et irradiance</C><C x={150} y={129} s={13.5} w={600}>fixent le choix des lunettes.</C></svg>);

// ══════════ Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti1Lum({ titre, vue, lignes = [], textes = [] , sansReperes }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'mat' && <svg viewBox="0 -44 400 262" role="img" style={{ ...base, background: '#dbeefa' }} aria-label={`${titre}. Trois éléments repérés A, B et C.`}>
        <rect x="0" y="192" width="400" height="26" fill="#a3c585"/><Soleil x={54} y={6} r={18}/><path d="M200,192 V20" stroke="#64748b" strokeWidth="7"/><path d="M200,52 H262" stroke="#64748b" strokeWidth="5"/><Pyranometre x={262} y={52}/><g transform="translate(152 116) rotate(-38)"><rect x="-42" y="-6" width="84" height="11" fill="#1e3a8a" stroke="#dbeafe" strokeWidth="2"/></g><rect x="180" y="132" width="40" height="46" rx="4" fill="#fff" stroke="#334155" strokeWidth="2.5"/><rect x="186" y="140" width="28" height="14" fill="#0f172a"/>{!sansReperes && <><Rep x={340} y={30} l="A" vx={272} vy={38}/><Rep x={76} y={158} l="B" vx={136} vy={126}/><Rep x={318} y={150} l="C" vx={212} vy={162}/></>}</svg>}
      {vue === 'etiquette-laser' && <svg viewBox="0 -44 400 262" role="img" style={base} aria-label={`${titre}. Étiquette avec un triangle jaune de danger ; trois lignes repérées A, B et C.`}>
        <rect x="76" y="-20" width="248" height="222" rx="10" fill="#fff" stroke="#334155" strokeWidth="2.5"/><path d="M200,-12 L246,64 H154 Z" fill="#facc15" stroke="#0f172a" strokeWidth="5" strokeLinejoin="round"/>{Array.from({ length: 12 }, (_, i) => <line key={i} x1="193" y1="40" x2={193 + 14 * Math.cos(i * Math.PI / 6)} y2={40 + 14 * Math.sin(i * Math.PI / 6)} stroke="#0f172a" strokeWidth="2"/>)}<circle cx="193" cy="40" r="6" fill="#0f172a"/><path d="M193,40 H228" stroke="#0f172a" strokeWidth="3"/>{(textes.length ? textes : ['classe 4', '1064 nm', '20 W']).map((x, i) => <g key={x}><rect x="96" y={78 + i * 40} width="208" height="33" rx="5" fill="#fef9c3" stroke="#a16207" strokeWidth="1.2"/><T x={200} y={100 + i * 40} s={17} halo={false}>{x}</T></g>)}{!sansReperes && <><Rep x={36} y={94} l="A" vx={100} vy={94}/><Rep x={364} y={134} l="B" vx={300} vy={134}/><Rep x={36} y={174} l="C" vx={100} vy={174}/></>}</svg>}
      {vue === 'terrasse' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#dbeefa' }} aria-label={`${titre}. Trois panneaux identiques : 1 à plat, 2 face au Soleil, 3 vertical.`}>
        <rect x="0" y="160" width="400" height="36" fill="#cbd5e1"/><Soleil x={40} y={0} r={17}/>{[84, 214, 330].map((x, i) => { const b = [0, 50, 90][i], cy = 116; return <g key={x}>{[-24, -8, 8, 24].map(o => { const d = [Math.cos(rad(40)), Math.sin(rad(40))], q = [x + o * d[1], cy - o * d[0]]; return <line key={o} x1={q[0] - 74 * d[0]} y1={q[1] - 74 * d[1]} x2={q[0] - 14 * d[0]} y2={q[1] - 14 * d[1]} stroke={JAUNE} strokeWidth="2.4"/>; })}<path d={`M${x},${cy} V160`} stroke="#475569" strokeWidth="6"/><line x1={x - 36 * Math.cos(rad(b))} y1={cy + 36 * Math.sin(rad(b))} x2={x + 36 * Math.cos(rad(b))} y2={cy - 36 * Math.sin(rad(b))} stroke="#1e3a8a" strokeWidth="9" strokeLinecap="round"/><T x={x + 6} y={186} s={17}>{i + 1}</T></g>; })}</svg>}
      {vue === 'loupe' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Une loupe concentre la lumière du Soleil sur une feuille sèche.`}>
        <Soleil x={200} y={-14} r={16}/><path d="M150,22 H250 V52 H150 Z" fill="#fde68a" opacity="0.7"/><path d="M150,52 H250 L204,150 H196 Z" fill="#fbbf24" opacity="0.75"/><ellipse cx="200" cy="52" rx="56" ry="9" fill="#bae6fd" fillOpacity="0.85" stroke={BLEU} strokeWidth="3"/><path d="M256,52 L322,70" stroke="#7c4a21" strokeWidth="9" strokeLinecap="round"/><rect x="0" y="162" width="400" height="34" fill="#c4a27a"/><path d="M120,158 Q200,130 280,158 Q200,178 120,158 Z" fill="#b45309" stroke="#7c2d12" strokeWidth="2"/><circle cx="200" cy="150" r="5" fill="#fef08a" stroke={ROUGE} strokeWidth="2"/><path d="M200,142 q-8,-14 2,-24 q8,-10 0,-20" fill="none" stroke="#94a3b8" strokeWidth="3"/><T x={96} y={56} s={16}>loupe</T><T x={64} y={148} s={16}>feuille sèche</T></svg>}
      {vue === 'chantier' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#1e293b' }} aria-label={`${titre}. À gauche, une lampe et un niveau laser ; à droite, un mur éloigné.`}>
        <rect x="0" y="164" width="400" height="32" fill="#475569"/><path d="M60,20 L372,-40 V84 Z" fill="#fef3c7" opacity="0.28"/><circle cx="50" cy="20" r="15" fill="#fef08a" stroke="#fff" strokeWidth="2"/><path d="M50,36 V96" stroke="#94a3b8" strokeWidth="5"/><rect x="32" y="112" width="44" height="26" rx="4" fill="#facc15" stroke="#a16207" strokeWidth="2"/><path d="M76,125 H372" stroke={LAS} strokeWidth="3.4"/><path d="M54,138 L36,164 M54,138 L72,164" stroke="#94a3b8" strokeWidth="4"/><rect x="372" y="-44" width="28" height="208" fill="#d6b98a" stroke="#7c4a21" strokeWidth="2"/><circle cx="374" cy="125" r="5" fill="#fecaca"/><T x={130} y={70} s={16} c="#fff" halo={false}>lampe</T><T x={164} y={114} s={16} c="#fff" halo={false}>niveau laser</T></svg>}
      {vue === 'reflet' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Le faisceau laser frappe une montre brillante posée sur la table et repart vers une élève.`}>
        <rect x="0" y="150" width="400" height="14" fill="#a9754a"/><path d="M30,164 V196 M370,164 V196" stroke="#6b4423" strokeWidth="8"/><rect x="18" y="122" width="66" height="26" rx="5" fill="#334155"/><T x={51} y={140} s={15} c="#fff" halo={false}>laser</T><path d="M84,135 H206" stroke={LAS} strokeWidth="4"/><path d="M206,135 L332,26" stroke={LAS} strokeWidth="4" strokeDasharray="8 6"/><g transform="translate(212 136) rotate(48)"><rect x="-26" y="-6" width="52" height="12" rx="3" fill="#7c4a21"/><circle r="14" fill="#e2e8f0" stroke="#475569" strokeWidth="3"/></g><circle cx="348" cy="16" r="20" fill="#f2c9a1" stroke="#7c4a21" strokeWidth="2"/><circle cx="341" cy="14" r="2.6" fill={ENCRE}/><path d="M326,40 h44 v110 h-44 Z" fill={VIOLET}/><T x={218} y={108} s={16}>montre</T><T x={290} y={-10} s={16}>élève</T></svg>}
      {vue === 'toit' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#dbeefa' }} aria-label={`${titre}. ${textes.join(' ; ')}.`}>
        <rect x="0" y="170" width="400" height="26" fill="#a3c585"/><Soleil x={50} y={2} r={18}/><path d="M90,170 V104 H326 V170 Z" fill="#fef3c7" stroke="#7c4a21" strokeWidth="2.5"/><path d="M70,106 L112,20 H304 L346,106 Z" fill="#b45309" stroke="#7c2d12" strokeWidth="2.5"/><PanneauFace x={130} y={34} l={156} h={58} nx={6} ny={2}/><rect x="190" y="124" width="36" height="46" fill="#7c4a21"/>{textes.map((x, i) => <T key={x} x={208} y={-24 + i * 22} s={17} c={i ? VERT : ORANGE}>{x}</T>)}</svg>}
      {vue === 'camping' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#dbeefa' }} aria-label={`${titre}. Un camping-car avec un panneau sur le toit. ${textes.join(' ; ')}.`}>
        <rect x="0" y="160" width="400" height="36" fill="#94a3b8"/><Soleil x={50} y={2} r={18}/><rect x="150" y="38" width="96" height="9" fill="#1e3a8a" stroke="#dbeafe" strokeWidth="2"/><path d="M84,146 V60 Q84,50 94,50 H300 Q312,50 318,64 L336,96 Q354,100 354,116 V146 Z" fill="#f8fafc" stroke="#475569" strokeWidth="3"/><path d="M84,112 H354" stroke={BLEU} strokeWidth="7"/><path d="M288,64 H308 L324,96 H288 Z" fill="#bae6fd" stroke="#475569" strokeWidth="2"/><rect x="110" y="66" width="50" height="28" rx="4" fill="#bae6fd" stroke="#475569" strokeWidth="2"/><rect x="196" y="64" width="40" height="80" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>{[130, 306].map(x => <g key={x}><circle cx={x} cy="148" r="19" fill="#1e293b"/><circle cx={x} cy="148" r="8" fill="#cbd5e1"/></g>)}{textes.map((x, i) => <T key={x} x={208} y={-22 + i * 22} s={17} c={i ? VERT : ORANGE}>{x}</T>)}</svg>}
      {vue === 'pointeur' && <svg viewBox="0 -44 400 176" role="img" style={base} aria-label={`${titre}. ${textes.join(' ; ')}.`}>
        <rect x="24" y="26" width="110" height="30" rx="9" fill="#334155" stroke="#0f172a" strokeWidth="2"/><path d="M134,41 H330" stroke={LAS} strokeWidth="6"/><rect x="330" y="-24" width="12" height="130" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5"/><ellipse cx="330" cy="41" rx="4" ry="8" fill="#fecaca" stroke={ROUGE} strokeWidth="1.5"/><T x={79} y={12} s={17}>{textes[0]}</T><T x={256} y={12} s={17} c={ROUGE}>{textes[1]}</T></svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
