/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 482 « Ondes électromagnétiques : longueur d'onde, domaines et taille d'une antenne » (Tle STI2D).
// Textes, flèches, cadre SVG : Sti2dPileCommun.jsx. Réutilisable : Echelle (domaines et services radio, curseur), SceneAntenne (tige ou dipôle réglable), SceneOndes (ondes et règle).
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, Electron, haut, borner, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2dAntennesModele";

const { NB, nbf, SERVICES } = M, ONDE = '#0284c7';
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : schémas avec un texte en haut à gauche ou à droite
const uid = s => s.replace(/:/g, '');
export const StyleAntennes = () => <style>{`.an-glisse { transition: transform .9s ease-in-out; } @media (prefers-reduced-motion: reduce) { .an-glisse { transition: none; } }`}</style>;
// Double flèche horizontale ou verticale
const Cote = ({ x1, y1, x2, y2, c = ORANGE, ep = 2.6 }) => { const v = x1 === x2, d = 8; return <g stroke={c} strokeWidth={ep} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={v ? `M${x1},${y1} V${y2} M${x1 - 5},${y1 + d} L${x1},${y1} L${x1 + 5},${y1 + d} M${x1 - 5},${y2 - d} L${x1},${y2} L${x1 + 5},${y2 - d}` : `M${x1},${y1} H${x2} M${x1 + d},${y1 - 5} L${x1},${y1} L${x1 + d},${y1 + 5} M${x2 - d},${y1 - 5} L${x2},${y1} L${x2 - d},${y1 + 5}`}/></g>; };
// Arcs d'onde qui s'éloignent d'un point ; a0, a1 en degrés
function Arcs({ x, y, r0 = 14, r1 = 120, t = 0, n = 4, v = 34, a0 = -50, a1 = 50, c = ONDE, ep = 3, fort = 1 }) {
  const e = (r1 - r0) / n, p = (r, a) => `${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)},${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
  return <g fill="none" stroke={c} strokeWidth={ep} strokeLinecap="round">{Array.from({ length: n }, (_, i) => { const r = r0 + reste(t * v + i * e, r1 - r0), u = (r - r0) / (r1 - r0); return <path key={i} d={`M${p(r, a0)} A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${p(r, a1)}`} opacity={fort * borner(u * 8) * (1 - 0.85 * u)}/>; })}</g>;
}

// ══════════ 1. La maison et la sonde ══════════
const Sonde = ({ x, y, k = 1 }) => (                              // pied en (x, y) ; bout de l'antenne à 136 unités au-dessus
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x="-4" y="-84" width="8" height="84" fill="#94a3b8" stroke="#475569" strokeWidth="1.4"/><ellipse cx="0" cy="1" rx="17" ry="4.5" fill="#64748b"/>
    {[0, 1, 2, 3].map(i => <path key={i} d={`M-21,${-60 - i * 10} L-16,${-69 - i * 10} H16 L21,${-60 - i * 10} Z`} fill="#fff" stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round"/>)}
    <path d="M-12,-99 Q0,-107 12,-99 Z" fill="#fff" stroke="#64748b" strokeWidth="1.5"/><line x1="0" x2="0" y1="-104" y2="-134" stroke="#1e293b" strokeWidth="3.6" strokeLinecap="round"/><circle cx="0" cy="-135" r="3.4" fill="#1e293b"/>
  </g>);
export function SceneMaison({ t = 0, etroit }) {
  const id = uid(useId()), W = 460, H = 262, recu = reste(t, 3) > 1.7;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" data-scene-maison="1" style={{ ...SVG, maxWidth: 560, background: '#dff1fb' }} aria-label="Une sonde météo dans un jardin envoie des ondes. Elles traversent l’air puis le mur d’une maison. L’écran, posé à l’intérieur, affiche 12,4 °C. Aucun fil ne relie la sonde à l’écran.">
      <defs><linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3f7"/><stop offset="1" stopColor="#f0f9ff"/></linearGradient><clipPath id={`${id}j`}><rect x="0" y="-60" width="262" height="276"/></clipPath><clipPath id={`${id}m`}><rect x="274" y="112" width="160" height="102"/></clipPath></defs>
      <rect x="0" y={-haut(etroit)} width={W} height={H + haut(etroit)} fill={`url(#${id}c)`}/><circle cx="34" cy="36" r="15" fill="#fde047"/>
      <path d="M120,38 q12,-15 27,-5 q15,-11 26,5 Z" fill="#fff"/><path d="M0,216 Q110,204 230,214 T460,214 V262 H0 Z" fill="#86c66b"/><path d="M0,234 Q160,222 460,236 V262 H0 Z" fill="#6bb04f"/>
      <rect x="196" y="164" width="9" height="50" fill="#8a5a33"/><circle cx="200" cy="146" r="25" fill="#4d9a3a"/><circle cx="186" cy="158" r="17" fill="#5cab47"/><circle cx="215" cy="160" r="16" fill="#3f8a2e"/>
      {/* maison en coupe */}
      <path d="M246,110 L354,40 L462,110 Z" fill="#c2553b" stroke="#7f2d1b" strokeWidth="2.2" strokeLinejoin="round"/><path d="M286,108 L354,64 L422,108 Z" fill="#f6e3cd"/>
      <rect x="262" y="108" width="184" height="108" fill="#fdf3e3"/><rect x="262" y="108" width="12" height="108" fill="#d8b898" stroke="#8a6242" strokeWidth="1.5"/><rect x="434" y="108" width="12" height="108" fill="#d8b898" stroke="#8a6242" strokeWidth="1.5"/><rect x="258" y="212" width="192" height="7" fill="#8a6242"/><rect x="258" y="105" width="192" height="6" fill="#8a6242"/>
      <rect x="388" y="126" width="36" height="34" fill="#bae6fd" stroke="#8a6242" strokeWidth="2.5"/><path d="M406,126 V160 M388,143 H424" stroke="#8a6242" strokeWidth="2"/>
      <rect x="296" y="182" width="124" height="7" rx="2" fill="#a9754a" stroke="#6b4423" strokeWidth="1.2"/><path d="M306,189 V212 M410,189 V212" stroke="#6b4423" strokeWidth="5"/>
      <g clipPath={`url(#${id}j)`}><Arcs x={72} y={86} r0={12} r1={250} n={6} t={t} v={42} a0={-60} a1={60} ep={3.4}/></g><g clipPath={`url(#${id}m)`}><Arcs x={72} y={86} r0={12} r1={420} n={10} t={t} v={42} a0={-60} a1={60} ep={2.6} fort={0.75}/></g>
      <g><path d="M320,136 V122" stroke="#1e293b" strokeWidth="3" strokeLinecap="round"/><rect x="308" y="136" width="74" height="46" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="1.8"/><rect x="314" y="142" width="62" height="28" rx="3" fill="#d9f0dd"/><text x="345" y="162" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>12,4 °C</text><circle cx="345" cy="176" r="3" fill={recu ? '#4ade80' : '#64748b'}/></g>
      <Sonde x={72} y={220}/><T x={72} y={250} s={16}>sonde</T><T x={346} y={246} s={16}>écran, dans la maison</T>
    </svg>);
}

// ══════════ 2. Ondes et règle graduée ══════════
// rangs : fréquences (Hz) ; même vitesse pour toutes, comme en vrai
export function SceneOndes({ rangs = [100e6], t = 0, etroit, cotes = true }) {
  const W = 460, x0 = 20, pm = 60, h = 114, H = rangs.length * h + 62, xf = x0 + 7 * pm;
  return (
    <svg viewBox={`0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`} role="img" data-scene-ondes={rangs.length} style={{ ...SVG, maxWidth: 560, background: '#f0f9ff' }} aria-label={`${rangs.length > 1 ? 'Deux ondes' : 'Une onde'} au-dessus d’une règle graduée en mètres : ${rangs.map(f => `à ${M.freq(f)}, une longueur d’onde de ${M.longueur(M.lambda(f))}`).join(' ; ')}. Elles avancent à la même vitesse.`}>
      {rangs.map((f, i) => { const l = M.lambda(f) * pm, cy = 58 + i * h, d = reste(t * 38, l), c = i ? VIOLET : ONDE, y = x => cy - 25 * Math.cos(2 * Math.PI * (x - x0 - d) / l), a = x0 + d;
        return <g key={i}><line x1={x0} x2={xf} y1={cy} y2={cy} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="5 4"/>
          <polyline points={Array.from({ length: 281 }, (_, k) => { const x = x0 + (xf - x0) * k / 280; return `${x.toFixed(1)},${y(x).toFixed(1)}`; }).join(' ')} fill="none" stroke={c} strokeWidth="4" strokeLinejoin="round"/>
          <T x={x0} y={cy - 36} a="start" s={16} c={c}>f = {M.freq(f)}</T>
          {cotes && <g><path d={`M${a},${cy - 25} V${cy + 35} M${a + l},${cy - 25} V${cy + 35}`} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="4 3"/><Cote x1={a} x2={a + l} y1={cy + 35} y2={cy + 35}/><T x={a + l / 2} y={cy + 54} s={17} c={ORANGE}>λ</T></g>}</g>; })}
      <g transform={`translate(0 ${H - 50})`}><rect x={x0 - 8} y="0" width={xf - x0 + 16} height="42" rx="4" fill="#fde68a" stroke="#a16207" strokeWidth="1.6"/>
        {Array.from({ length: 71 }, (_, k) => <line key={k} x1={x0 + k * 6} x2={x0 + k * 6} y1="0" y2={k % 10 ? k % 5 ? 6 : 10 : 15} stroke="#713f12" strokeWidth={k % 10 ? 1 : 1.8}/>)}{Array.from({ length: 8 }, (_, k) => <T key={k} x={x0 + k * pm} y={34} s={15.5} halo={false} c="#713f12">{k}</T>)}<T x={x0 + 390} y={34} s={15} halo={false} c="#713f12">m</T></g>
    </svg>);
}

// ══════════ 3. L'échelle des fréquences et des longueurs d'onde ══════════
const FA = 1e5, FB = 1e16, ZA = 6e7, ZB = 6e9, X0 = 22, X1 = 438;
const xT = f => X0 + (X1 - X0) * M.logPos(f, FA, FB), xZ = f => X0 + (X1 - X0) * M.logPos(f, ZA, ZB);
export const bornerCurseur = f => Math.min(ZB, Math.max(ZA, f));
const ETIQ = { fm: [0, 0], dab: [1, 0], sonde: [0, -10], tnt: [1, 6], objet: [0, 20], wifi: [1, 0], '5g': [0, 0] };
const EXPO = { 6: '⁶', 9: '⁹', 12: '¹²', 15: '¹⁵' };
// curseur : fréquence repérée ; onCurseur : la rend réglable ; lam : graduations en longueur d'onde ; services : bandes montrées ; grand : échelle complète au-dessus ; choisi : service mis en avant ; onService
export function Echelle({ curseur = null, onCurseur, lam = true, services = M.ORDRE, grand = true, lumiere = true, choisi, etroit, valeurs = true }) {
  const id = uid(useId()), ref = useRef(null), W = 460, dy = grand ? 0 : -140, H = (curseur ? 318 : 284) + dy;
  const poser = ev => { const { X } = coordSvg(ref.current, ev); onCurseur(M.logInv(borner((X - X0) / (X1 - X0)), ZA, ZB)); };
  const cl = ev => { const k = { ArrowRight: 1.02, ArrowUp: 1.02, ArrowLeft: 1 / 1.02, ArrowDown: 1 / 1.02, PageUp: 1.2, PageDown: 1 / 1.2 }[ev.key]; if (k) { ev.preventDefault(); onCurseur(bornerCurseur(curseur * k)); } };
  const gx = curseur && xZ(curseur), bulle = curseur && Math.min(W - 112, Math.max(112, gx));
  return (
    <svg ref={ref} viewBox={`0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`} role={onCurseur ? 'group' : 'img'} data-echelle="1" style={{ ...SVG, maxWidth: 560, background: '#f8fafc' }} aria-label={`Échelle des fréquences${lam ? ' et des longueurs d’onde' : ''}. ${grand ? 'De gauche à droite : ondes radio, infrarouge, visible, ultraviolet. ' : ''}Services radio, des basses aux hautes fréquences : ${services.map(k => SERVICES[k].nom).join(', ')}.`}>
      <defs><linearGradient id={`${id}v`} x1="0" x2="1" y1="0" y2="0">{['#dc2626', '#f59e0b', '#22c55e', '#2563eb', '#7c3aed'].map((c, i) => <stop key={c} offset={i / 4} stopColor={c}/>)}</linearGradient></defs>
      {grand && <g>
        <T x={10} y={18} a="start" s={15} c={GRIS}>fréquence (Hz)</T>{[6, 9, 12, 15].map(e => <g key={e}><line x1={xT(10 ** e)} x2={xT(10 ** e)} y1="40" y2="48" stroke={ENCRE} strokeWidth="1.6"/><T x={xT(10 ** e)} y={37} s={15}>10{EXPO[e]}</T></g>)}
        {M.DOMAINES.map(d => <rect key={d.id} x={xT(d.f0)} y="48" width={xT(d.f1) - xT(d.f0)} height="30" fill={d.c === 'arc' ? `url(#${id}v)` : d.c} stroke="#fff" strokeWidth="1"/>)}
        <T x={(xT(1e5) + xT(3e11)) / 2} y={69} s={16} halo={false}>ondes radio</T><T x={(xT(3e11) + xT(3.75e14)) / 2} y={69} s={16} halo={false}>infrarouge</T><T x={xT(3e15)} y={69} s={15.5} halo={false}>UV</T>
        <T x={356} y={18} s={15} c={VIOLET}>visible</T><path d={`M${xT(5.4e14) - 2},47 L366,23`} stroke={VIOLET} strokeWidth="1.8"/>
        {lam && [[6, '300 m'], [9, '30 cm'], [12, '0,3 mm'], [15, '0,3 µm']].map(([e, l]) => <g key={e}><line x1={xT(10 ** e)} x2={xT(10 ** e)} y1="78" y2="85" stroke={ORANGE} strokeWidth="1.6"/><T x={xT(10 ** e)} y={100} s={15} c={ORANGE}>{l}</T></g>)}
        {lumiere && <g><path d={`M${xT(3.2e14)},84 L354,106`} stroke={ROUGE} strokeWidth="2"/><circle cx={xT(3.2e14)} cy="81" r="4" fill={ROUGE}/><T x={340} y={120} s={15} c={ROUGE}>télécommande</T></g>}
        <path d={`M${xT(ZA)},80 H${xT(ZB)} L${X1},142 H${X0} Z`} fill="#93c5fd" opacity="0.28"/><T x={150} y={136} s={15} c={BLEU}>loupe sur les ondes radio</T></g>}
      <g transform={`translate(0 ${dy})`}>
        <rect x={X0} y="196" width={X1 - X0} height="34" fill="#dbeafe" stroke="#60a5fa" strokeWidth="1.4"/>
        {services.map(k => { const s = SERVICES[k], a = xZ(s.bande[0]), b = xZ(s.bande[1]), l = Math.max(7, b - a), m = (a + b) / 2, [r, dx] = ETIQ[k], on = choisi === k; return <g key={k} data-service={k} opacity={choisi && !on ? 0.45 : 1}><rect x={m - l / 2} y="196" width={l} height="34" fill={s.c}/><path d={`M${m},196 L${m + dx},${r ? 189 : 169}`} stroke={s.c} strokeWidth="1.8"/><T x={m + dx} y={r ? 184 : 163} s={15} c={s.c}>{s.nom}</T></g>; })}
        {[[1e8, '100 MHz'], [3e8, '300 MHz'], [1e9, '1 GHz'], [3e9, '3 GHz']].map(([f, l]) => <g key={f}><line x1={xZ(f)} x2={xZ(f)} y1="230" y2="238" stroke={ENCRE} strokeWidth="1.8"/><T x={xZ(f)} y={253} s={15}>{l}</T></g>)}
        {lam && [[1e8, '3 m'], [3e8, '1 m'], [1e9, '30 cm'], [3e9, '10 cm']].map(([f, l]) => <T key={f} x={xZ(f)} y={272} s={15} c={ORANGE}>{l}</T>)}
        {curseur && <g><line x1={gx} x2={gx} y1="188" y2="284" stroke={ENCRE} strokeWidth="3"/>
          {valeurs && <g><rect x={bulle - 106} y="284" width="212" height="27" rx="8" fill={ENCRE}/><text x={bulle} y="303" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#fff">{M.freq(curseur)}<tspan fill="#fdba74" dx="12">λ = {M.longueur(M.lambda(curseur))}</tspan></text></g>}</g>}
        {onCurseur && <g className="fo-poignee" tabIndex={0} role="slider" aria-label="Curseur sur l’échelle des fréquences" aria-valuemin={60} aria-valuemax={6000} aria-valuenow={Math.round(curseur / 1e6)} aria-valuetext={`${M.freq(curseur)}, longueur d’onde ${M.longueur(M.lambda(curseur))}`} onKeyDown={cl}
          onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }}>
          <rect x={X0 - 10} y="190" width={X1 - X0 + 20} height="48" fill="transparent"/><circle className="fo-anneau" cx={gx} cy="213" r="13" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${gx - 3},208 l-4,5 l4,5 M${gx + 3},208 l4,5 l-4,5`} fill="none" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round"/></g>}
      </g>
    </svg>);
}

// ══════════ 4. L'antenne et l'onde, à la même échelle ══════════
const LP = 330, XA = 346, YB = 212;                                // longueur d'onde dessinée, abscisse de la tige, pied de la tige
// l : longueur de la tige, ou d'un bras du dipôle (m) ; f : fréquence ; onL : tige réglable ; cotes : valeurs écrites ; muet : ni valeurs ni signal
export function SceneAntenne({ l, f, t = 0, etroit, onL, dipole = false, coteL = true, coteLam = true, muet = false, invite, pas = 0.01, svgRef, nom }) {
  const id = uid(useId()), r0 = useRef(null), ref = svgRef || r0, W = 460, H = 292, lam = M.lambda(f), px = LP / lam, { n } = M.etatAntenne(l, f), hMax = 0.54 * LP;
  const h = Math.min(l * px, hMax), coupe = l * px > hMax, yC = dipole ? 116 : 104, niv = n ?? 0, w = 2 * Math.PI * 0.55 * t, y = x => yC - 27 * Math.cos(2 * Math.PI * (x - XA) / LP - w), lmax = 0.5 * lam;
  const poser = ev => { const { Y } = coordSvg(ref.current, ev), v = (YB - Y) / px; onL(Math.min(lmax, Math.max(pas, Math.round(v / pas) * pas))); };
  const cl = ev => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[ev.key]; if (k) { ev.preventDefault(); onL(Math.min(lmax, Math.max(pas, l + k * pas))); } };
  const osc = z => 9 * niv * Math.sin(Math.max(0, 2 * Math.PI * (h - z) / LP)) * Math.sin(w), nb = Math.max(1, Math.floor(h / 17));
  const barres = Math.round(niv * 10), yT = dipole ? yC - h : YB - h, total = dipole ? 2 * l : l;
  const tige = (y1, y2) => <><line x1={XA} x2={XA} y1={y1} y2={y2} stroke="#334155" strokeWidth="13" strokeLinecap="round"/><line x1={XA} x2={XA} y1={y1} y2={y2} stroke="#e2e8f0" strokeWidth="9" strokeLinecap="round"/></>;
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role={onL ? 'group' : 'img'} data-scene-antenne={dipole ? 'dipole' : 'tige'} style={{ ...SVG, maxWidth: 560, background: '#eef6fb' }}
      aria-label={`${dipole ? 'Antenne faite de deux brins' : 'Antenne faite d’une tige'}, devant une onde à la même échelle.${muet ? '' : ` Longueur de l’antenne : ${M.enCm(total)}. ${n === null ? 'Antenne plus longue qu’une demi-onde.' : `Signal reçu : ${Math.round(niv * 100)} % du maximum.`}`}`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6ecf8"/><stop offset="1" stopColor="#f3f9fd"/></linearGradient><linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#475569"/><stop offset="1" stopColor="#1e293b"/></linearGradient></defs>
      <rect x="0" y={-haut(etroit)} width={W} height={H + haut(etroit)} fill={`url(#${id}f)`}/>
      <line x1="0" x2={W} y1={yC} y2={yC} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="5 4"/><polyline points={Array.from({ length: 116 }, (_, k) => `${k * 4},${y(k * 4).toFixed(1)}`).join(' ')} fill="none" stroke={ONDE} strokeWidth="4.5" opacity="0.6" strokeLinejoin="round"/><Fleche x1={14} x2={66} y1={26} c={ONDE}/><T x={74} y={31} a="start" s={15.5} c={ONDE}>onde {nom ? `: ${nom}, ` : ''}{M.freq(f)}</T>
      {coteLam && <g><path d={`M${XA - LP},${yC - 30} V206 M${XA},${yC} V206`} stroke={ORANGE} strokeWidth="1.3" strokeDasharray="4 3" opacity="0.7"/><Cote x1={XA - LP} x2={XA - 9} y1={202} y2={202}/><T x={XA - LP + 120} y={194} s={16} c={ORANGE}>λ{muet ? '' : ` = ${M.longueur(lam)}`}</T></g>}
      {/* récepteur */}
      <rect x="236" y="222" width="216" height="62" rx="10" fill={`url(#${id}b)`} stroke="#0f172a" strokeWidth="2"/><T x={250} y={245} a="start" s={15} c="#e2e8f0" halo={false}>signal reçu</T>
      {Array.from({ length: 10 }, (_, k) => <rect key={k} x={250 + k * 14} y={271 - 3 - k * 1.3} width="10" height={6 + k * 1.3} rx="1.5" fill={!muet && k < barres ? (barres > 8 ? '#4ade80' : '#facc15') : '#64748b'}/>)}
      <T x={443} y={274} a="end" s={16.5} c={muet ? '#94a3b8' : '#fff'} halo={false}>{muet || n === null ? '?' : `${Math.round(niv * 100)}${NB}%`}</T>
      {dipole ? <><path d={`M${XA + 3},${yC} H${XA + 62} V222`} fill="none" stroke="#0f172a" strokeWidth="5" strokeLinejoin="round"/>{tige(yC - 9, yC - h)}{tige(yC + 9, yC + h)}<rect x={XA - 10} y={yC - 11} width="22" height="22" rx="5" fill="#1e293b"/></>
        : <><rect x={XA - 13} y={YB - 4} width="26" height="16" rx="3" fill="#0f172a"/>{tige(YB - 4, YB - h)}</>}
      {Array.from({ length: nb }, (_, k) => { const z = (k + 0.5) * h / nb; return dipole ? <g key={k}><Electron x={XA} y={yC - Math.max(12, z) - osc(z)} r={4.8}/><Electron x={XA} y={yC + Math.max(12, z) - osc(z)} r={4.8}/></g> : <Electron key={k} x={XA} y={YB - z - osc(z)} r={5}/>; })}
      {coupe && !dipole && <g><path d={`M${XA - 14},${YB - h + 48} l9,-9 l9,9 l10,-9`} fill="none" stroke="#e6f2fa" strokeWidth="11"/><path d={`M${XA - 14},${YB - h + 43} l9,-9 l9,9 l10,-9 M${XA - 14},${YB - h + 53} l9,-9 l9,9 l10,-9`} fill="none" stroke="#334155" strokeWidth="2"/></g>}
      {coteL && <g><Cote x1={XA + 26} x2={XA + 26} y1={yT - 4} y2={dipole ? yC + h + 4 : YB} c={VERT}/><T x={XA + 35} y={(dipole ? yC - 46 : (YB + yT) / 2)} a="start" s={17} c={VERT}>ℓ</T>{!muet && <T x={XA + 35} y={(dipole ? yC - 26 : (YB + yT) / 2 + 20)} a="start" s={16} c={VERT}>{M.enCm(total)}</T>}</g>}
      {onL && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Longueur de l’antenne" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={Math.round(lmax * 1000) / 10} aria-valuenow={Math.round(l * 1000) / 10} aria-valuetext={M.enCm(l)} onKeyDown={cl}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }}>
        <rect x={XA - 28} y={yT - 26} width="56" height="52" fill="transparent"/>{invite && <circle cx={XA} cy={yT} r="19" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={XA} cy={yT} r="13" fill="#fff" stroke={VERT} strokeWidth="3.5"/><path d={`M${XA - 5},${yT - 3} l5,-5 l5,5 M${XA - 5},${yT + 3} l5,5 l5,-5`} fill="none" stroke={VERT} strokeWidth="2.4" strokeLinecap="round"/></g>}
    </svg>);
}
// Exploration : signal reçu selon la fréquence, pour la longueur d'antenne choisie
export function CourbeAccord({ l, choisi, onService, etroit }) {
  const W = 460, H = 230, y0 = 184, h = 126, ref = useRef(null), fD = Math.min(ZB, M.C0 / (2 * l)), pts = [];
  for (let k = 0; k <= 240; k++) { const f = M.logInv(k / 240, ZA, ZB); if (f <= fD) pts.push(`${xZ(f).toFixed(1)},${(y0 - h * (M.reception(l, f) ?? 0)).toFixed(1)}`); }
  const xd = xZ(fD), fo = M.C0 / (4 * l);
  return (
    <svg ref={ref} viewBox={`0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`} role="group" data-courbe-accord="1" style={{ ...SVG, maxWidth: 560, background: '#fff', border: `1.5px solid ${KIT.bord}` }} aria-label={`Signal reçu selon la fréquence, pour une antenne de ${M.enCm(l)} : le maximum est vers ${M.freq(fo, 2)}.`}>
      <T x={10} y={20} a="start" s={15}>signal reçu par cette antenne, selon la fréquence</T>
      {[0, 0.5, 1].map(v => <line key={v} x1={X0} x2={X1} y1={y0 - h * v} y2={y0 - h * v} stroke={v ? '#e2e8f0' : ENCRE} strokeWidth={v ? 1.4 : 2}/>)}
      {xd < X1 && <g><rect x={xd} y={y0 - h} width={X1 - xd} height={h} fill="#e2e8f0" opacity="0.8"/>{X1 - xd > 150 && <T x={(xd + X1) / 2} y={y0 - h + 18} s={15} c={GRIS} halo={false}>non calculé ici</T>}</g>}
      {pts.length > 1 && <><polygon points={`${X0},${y0} ${pts.join(' ')} ${xd},${y0}`} fill={VERT} opacity="0.15"/><polyline points={pts.join(' ')} fill="none" stroke={VERT} strokeWidth="3.4" strokeLinejoin="round"/></>}
      {[[1e8, '100 MHz'], [3e8, '300 MHz'], [1e9, '1 GHz'], [3e9, '3 GHz']].map(([f, s]) => <g key={f}><line x1={xZ(f)} x2={xZ(f)} y1={y0} y2={y0 + 6} stroke={ENCRE} strokeWidth="1.6"/><T x={xZ(f)} y={y0 + 40} s={15} c={GRIS}>{s}</T></g>)}
      {M.ORDRE.map(k => { const s = SERVICES[k], x = xZ(s.f), n = M.reception(l, s.f), on = k === choisi, y = y0 - h * (n ?? 0); return <g key={k} role="button" tabIndex={0} className="fo-poignee" style={{ cursor: 'pointer' }} aria-label={`Recevoir : ${s.nom}`} aria-pressed={on} onClick={() => onService(k)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onService(k); } }}>
        <rect x={x - 19} y={y0 - h} width="38" height={h + 26} fill="transparent"/><line x1={x} x2={x} y1={y0} y2={y} stroke={s.c} strokeWidth={on ? 3 : 1.6} strokeDasharray={on ? undefined : '4 3'}/><circle className="fo-anneau" cx={x} cy={y0 + 13} r={on ? 9 : 6.5} fill={s.c} stroke="#fff" strokeWidth="2"/>{n !== null && <circle cx={x} cy={y} r={on ? 6 : 4} fill={s.c}/>}</g>; })}
      <T x={Math.min(X1 - 40, Math.max(X0 + 40, xZ(SERVICES[choisi].f)))} y={y0 - h - 6} s={15} c={SERVICES[choisi].c}>{SERVICES[choisi].nom}</T>
    </svg>);
}

// ══════════ 5. Quatre antennes ══════════
const Pylone = ({ x, y, h = 128 }) => <g stroke="#b91c1c" strokeWidth="2" fill="none"><path d={`M${x - 7},${y} L${x - 2},${y - h} M${x + 7},${y} L${x + 2},${y - h}`} strokeWidth="2.6"/>{Array.from({ length: 9 }, (_, i) => { const a = 7 - 5 * i / 9, b = 7 - 5 * (i + 1) / 9, u = y - h * i / 9, v = y - h * (i + 1) / 9; return <path key={i} d={`M${x - a},${u} L${x + b},${v} M${x + a},${u} L${x - b},${v}`} strokeWidth="1.4" stroke={i % 2 ? '#fff' : '#b91c1c'}/>; })}<path d={`M${x},${y - h * 0.95} L${x - 44},${y} M${x},${y - h * 0.95} L${x + 44},${y} M${x},${y - h * 0.55} L${x - 44},${y} M${x},${y - h * 0.55} L${x + 44},${y}`} stroke="#64748b" strokeWidth="1"/></g>;
const Poste = ({ x, y }) => <g><path d={`M${x + 24},${y - 44} L${x + 34},${y - 128}`} stroke="#475569" strokeWidth="4" strokeLinecap="round"/><circle cx={x + 34} cy={y - 129} r="4" fill="#475569"/><rect x={x - 42} y={y - 46} width="84" height="46" rx="7" fill="#c2553b" stroke="#7f2d1b" strokeWidth="2"/><circle cx={x - 20} cy={y - 23} r="16" fill="#fbe7d6" stroke="#7f2d1b" strokeWidth="1.8"/><circle cx={x - 20} cy={y - 23} r="6" fill="#7f2d1b"/><rect x={x + 4} y={y - 38} width="32" height="13" rx="2" fill="#fef3c7" stroke="#7f2d1b"/><circle cx={x + 12} cy={y - 13} r="5" fill="#fbe7d6"/><circle cx={x + 29} cy={y - 13} r="5" fill="#fbe7d6"/></g>;
const Telephone = ({ x, y, antenne = true }) => <g><rect x={x - 26} y={y - 96} width="52" height="96" rx="9" fill="#1e293b" stroke="#0f172a" strokeWidth="2"/><rect x={x - 21} y={y - 86} width="42" height="74" rx="3" fill="#e0f2fe"/>{antenne && <path d={`M${x + 21},${y - 84} V${y - 58}`} stroke={ORANGE} strokeWidth="5" strokeLinecap="round"/>}<path d={`M${x - 9},${y - 46} q9,-9 18,0 M${x - 14},${y - 53} q14,-14 28,0`} fill="none" stroke={BLEU} strokeWidth="2.6" strokeLinecap="round"/><circle cx={x} cy={y - 39} r="2.6" fill={BLEU}/></g>;
export function SceneTailles({ etroit }) {
  const W = 460, H = 262, cols = [['émetteur', 'grandes ondes', 162e3], ['poste de', 'radio FM', 100e6], ['sonde', 'météo', 434e6], ['téléphone', 'en Wi-Fi', 2400e6]];
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" data-scene-tailles="1" style={{ ...SVG, maxWidth: 560, background: '#eef6fb' }} aria-label={`Quatre antennes, dessins à des échelles différentes. Quart d’onde calculé : ${cols.map(([a, b, f]) => `${a} ${b}, ${M.freq(f, 2)}, ${M.longueur(M.quart(f), 2)}`).join(' ; ')}.`}>
      <rect x="0" y="158" width={W} height={H - 158} fill="#fff"/><path d={`M0,158 H${W}`} stroke="#94a3b8" strokeWidth="2"/>
      <Pylone x={58} y={158}/><Poste x={166} y={158}/><g><Sonde x={286} y={157} k={1}/></g><Telephone x={400} y={156}/>
      {cols.map(([a, b, f], i) => { const x = [58, 172, 288, 402][i]; return <g key={a}><T x={x} y={177} s={15.5}>{a}</T><T x={x} y={194} s={15.5}>{b}</T><T x={x} y={218} s={15.5} c={BLEU}>{f === 162e3 ? `162${NB}kHz` : f === 2400e6 ? `2,4${NB}GHz` : M.freq(f)}</T><T x={x} y={244} s={17} c={VERT}>{f === 162e3 ? `463${NB}m` : f === 100e6 ? `75${NB}cm` : f === 434e6 ? `17${NB}cm` : `3,1${NB}cm`}</T></g>; })}
    </svg>);
}

// ══════════ 6. Transposer deux programmes ══════════
const Bosse = ({ x, y, l = 56, h = 54, c, op = 0.75, demi = false }) => <path d={demi ? `M${x},${y} V${y - h * 0.9} C${x + l * 0.2},${y - h} ${x + l * 0.3},${y - h * 0.2} ${x + l / 2},${y} Z` : `M${x - l / 2},${y} C${x - l * 0.3},${y - h * 0.2} ${x - l * 0.2},${y - h} ${x},${y - h} C${x + l * 0.2},${y - h} ${x + l * 0.3},${y - h * 0.2} ${x + l / 2},${y} Z`} fill={c} opacity={op} stroke={c} strokeWidth="2"/>;
export function SceneTransposition({ cas = 'sans', t = 0, etroit }) {
  const W = 460, H = 316, y = 262, xF = f => 190 + (f - 97) * 38, posA = cas === 'sans' ? 44 : xF(98), posB = cas === 'sans' ? 44 : cas === 'meme' ? xF(98) : xF(102), ok = cas === 'deux';
  const studio = (x, n, c, txt) => <g><rect x={x} y="10" width="208" height="98" rx="10" fill="#fff" stroke={c} strokeWidth="2"/><T x={x + 12} y={32} a="start" s={16} c={c}>radio {n} : {txt}</T><path d={`M${x + 18},84 H${x + 118}`} stroke={ENCRE} strokeWidth="1.8"/><Bosse x={x + 20} y={84} l={150} h={42} c={c} demi/><T x={x + 20} y={102} a="start" s={15} c={GRIS}>0</T><T x={x + 100} y={102} s={15} c={GRIS}>15{NB}kHz</T>
    <path d={`M${x + 172},92 L${x + 178},50 L${x + 184},92 M${x + 174},78 H${x + 182}`} stroke="#475569" strokeWidth="2.4" fill="none"/><Arcs x={x + 178} y={48} r0={5} r1={24} n={2} t={t} v={14} a0={-150} a1={-30} c={c}/></g>;
  return (
    <svg viewBox={`0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`} role="img" data-scene-transposition={cas} style={{ ...SVG, maxWidth: 560, background: '#f8fafc' }} aria-label={`Deux radios émettent chacune un programme de 0 à 15 kilohertz. ${cas === 'sans' ? 'Sans porteuse, les deux programmes occupent les mêmes basses fréquences et se superposent.' : cas === 'meme' ? 'Avec la même porteuse, 98 mégahertz, les deux programmes se superposent.' : 'Avec les porteuses 98 et 102 mégahertz, les deux programmes occupent des fréquences différentes.'}`}>
      {studio(12, 'A', BLEU, 'musique')}{studio(240, 'B', ORANGE, 'débat')}
      <rect x="6" y="118" width="448" height="192" rx="10" fill="#fff" stroke="#cbd5e1" strokeWidth="1.6"/><T x={18} y={140} a="start" s={16}>dans l’air, les deux à la fois</T>
      <g className="an-glisse" style={{ transform: `translateX(${posA}px)` }}><Bosse x={0} y={y} c={BLEU} h={66} demi={cas === 'sans'}/>{cas !== 'sans' && <><path d={`M0,${y} V${y - 74}`} stroke={BLEU} strokeWidth="2.4" strokeDasharray="5 3"/><T x={0} y={y - 80} s={16} c={BLEU}>{ok ? 'A' : 'A et B'}</T></>}</g>
      <g className="an-glisse" style={{ transform: `translateX(${posB}px)` }}><Bosse x={0} y={y} c={ORANGE} h={54} demi={cas === 'sans'}/>{ok && <><path d={`M0,${y} V${y - 74}`} stroke={ORANGE} strokeWidth="2.4" strokeDasharray="5 3"/><T x={0} y={y - 80} s={16} c={ORANGE}>B</T></>}</g>
      {cas === 'sans' && <T x={48} y={y - 72} a="start" s={16} c={ROUGE}>A et B</T>}
      <path d={`M36,${y} H122 M142,${y} H440 M432,${y - 5} l9,5 l-9,5 M118,${y + 7} l7,-14 M139,${y + 7} l7,-14`} fill="none" stroke={ENCRE} strokeWidth="2.2"/><T x={44} y={y + 19} s={15}>0</T>{[98, 100, 102].map(f => <g key={f}><line x1={xF(f)} x2={xF(f)} y1={y} y2={y + 6} stroke={ENCRE} strokeWidth="2"/><T x={xF(f)} y={y + 21} s={15}>{f}</T></g>)}<T x={448} y={y + 41} a="end" s={15} c={GRIS}>fréquence (MHz)</T>
    </svg>);
}

// ══════════ 7. Trois supports, un mur ══════════
export function SceneSupports({ t = 0, etroit }) {
  const id = uid(useId()), W = 460, H = 300, xm = 226, L = 94;
  const lig = i => 10 + i * L, F0 = 72, F1 = 392, yf = lig(2) + 48, grains = Array.from({ length: 7 }, (_, i) => reste(t * 85 + i * (F1 - F0) / 7, F1 - F0));
  return (
    <svg viewBox={`0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`} role="img" data-scene-supports="1" style={{ ...SVG, maxWidth: 560, background: '#f1f5f9' }} aria-label="Un mur sépare deux pièces. L’infrarouge d’une télécommande est arrêté par le mur. L’onde radio d’une box traverse le mur en s’affaiblissant. La lumière guidée dans une fibre optique passe par un trou et ressort de l’autre côté.">
      <defs><pattern id={`${id}b`} width="22" height="16" patternUnits="userSpaceOnUse"><rect width="22" height="16" fill="#c98a6b"/><path d="M0,0 H22 M0,8 H22 M11,0 V8 M0,8 V16" stroke="#f3e2d6" strokeWidth="1.6"/></pattern></defs>
      {[0, 1, 2].map(i => <rect key={i} x="6" y={lig(i) - 4} width="448" height={L - 8} rx="10" fill="#fff"/>)}
      {/* infrarouge */}
      <g><rect x="24" y={lig(0) + 30} width="58" height="22" rx="6" fill="#1e293b"/><circle cx="82" cy={lig(0) + 41} r="5" fill={ROUGE}/>{[34, 46, 58].map(x => <circle key={x} cx={x} cy={lig(0) + 41} r="3.6" fill="#cbd5e1"/>)}
        {[0, 1, 2, 3, 4].map(i => { const u = reste(t * 0.55 + i / 5, 1), x = 90 + u * (xm - 24 - 90); return <path key={i} d={`M${x},${lig(0) + 34} q5,-7 10,0 t10,0`} transform={`translate(0 ${7})`} fill="none" stroke={ROUGE} strokeWidth="3.2" opacity={borner(u * 8)}/>; })}
        <rect x="356" y={lig(0) + 18} width="74" height="44" rx="4" fill="#334155"/><rect x="361" y={lig(0) + 23} width="64" height="34" fill="#0f172a"/><T x={393} y={lig(0) + 81} s={15} c={ROUGE}>aucun signal</T><T x={16} y={lig(0) + 17} a="start" s={15.5} c={ROUGE}>infrarouge</T><T x={16} y={lig(0) + 78} a="start" s={15} c={GRIS}>télécommande</T></g>
      {/* radio */}
      <g><path d={`M40,${lig(1) + 48} V${lig(1) + 24} M66,${lig(1) + 48} V${lig(1) + 24}`} stroke="#1e293b" strokeWidth="4" strokeLinecap="round"/><rect x="26" y={lig(1) + 44} width="54" height="18" rx="4" fill="#1e293b"/><circle cx="38" cy={lig(1) + 53} r="2.6" fill="#4ade80"/>
        <clipPath id={`${id}g`}><rect x="0" y={lig(1) + 2} width={xm} height="80"/></clipPath><clipPath id={`${id}d`}><rect x={xm + 22} y={lig(1) + 2} width="118" height="80"/></clipPath>
        <g clipPath={`url(#${id}g)`}><Arcs x={66} y={lig(1) + 34} r0={14} r1={300} n={9} t={t} a0={-28} a1={28} ep={3.4}/></g><g clipPath={`url(#${id}d)`}><Arcs x={66} y={lig(1) + 34} r0={14} r1={420} n={13} t={t} a0={-28} a1={28} ep={2.4} fort={0.75}/></g>
        <rect x="370" y={lig(1) + 14} width="32" height="58" rx="6" fill="#1e293b"/><rect x="374" y={lig(1) + 20} width="24" height="44" fill="#e0f2fe"/>{[0, 1, 2].map(k => <rect key={k} x={378 + k * 6} y={lig(1) + 48 - k * 5} width="4" height={6 + k * 5} fill={k < 2 ? VERT : '#cbd5e1'}/>)}<T x={16} y={lig(1) + 17} a="start" s={15.5} c={BLEU}>ondes radio</T><T x={16} y={lig(1) + 78} a="start" s={15} c={GRIS}>box Wi-Fi</T></g>
      {/* mur */}
      <rect x={xm} y="6" width="22" height="280" fill={`url(#${id}b)`} stroke="#8a5a3f" strokeWidth="1.6"/><rect x={xm - 2} y={yf - 9} width="26" height="18" fill="#fff" stroke="#8a5a3f" strokeWidth="1.2"/><T x={xm + 28} y={26} a="start" s={15.5} c="#8a5a3f">mur</T>
      {/* fibre */}
      <g><rect x="24" y={yf - 15} width="48" height="30" rx="5" fill="#1e293b"/><circle cx="66" cy={yf} r="5" fill="#f472b6"/><rect x={F0} y={yf - 7} width={F1 - F0} height="14" rx="4" fill="#cffafe" stroke="#0891b2" strokeWidth="2"/>{grains.map((g, i) => { const z = reste(g, 44) / 44; return <circle key={i} cx={F0 + g} cy={yf + 4.5 * (4 * Math.abs(z - 0.5) - 1)} r="3.8" fill="#db2777"/>; })}<rect x={F1} y={yf - 15} width="42" height="30" rx="5" fill="#1e293b"/><circle cx={F1 + 8} cy={yf} r="5" fill="#f472b6"/><circle cx={F1 + 29} cy={yf} r="4" fill="#4ade80"/>
        <T x={16} y={lig(2) + 17} a="start" s={15.5} c="#be185d">fibre optique</T><T x={16} y={lig(2) + 82} a="start" s={15} c={GRIS}>lumière infrarouge</T></g>
    </svg>);
}

// ══════════ 8. Défi : placer une station ══════════
export function SceneCanaux({ base, occ, fp, onF, verdict, etroit }) {
  const ref = useRef(null), W = 460, H = 226, y = 160, x = f => 26 + (f - base) * 136, l = M.LARGEUR * 136, gene = occ.some(o => M.melange(o, fp)), borne = f => Math.min(base + 2.9, Math.max(base + 0.1, Math.round(f * 10) / 10));
  const poser = ev => { const { X } = coordSvg(ref.current, ev); onF(borne(base + (X - 26) / 136)); };
  const c = verdict ? (gene ? ROUGE : VERT) : ORANGE;
  return (
    <svg ref={ref} viewBox={`0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`} role="group" data-scene-canaux="1" style={{ ...SVG, maxWidth: 560, background: '#f8fafc' }} aria-label={`Bande de fréquences de ${base} à ${base + 3} MHz. Stations présentes à ${occ.map(o => nbf(o, 1)).join(', ')} MHz. Nouvelle station à ${nbf(fp, 1)} MHz.`}>
      <T x={12} y={24} a="start" s={16} c={BLEU}>stations présentes</T><T x={446} y={24} a="end" s={16} c={c}>nouvelle : {nbf(fp, 1)}{NB}MHz</T>
      {occ.map(o => <g key={o}><Bosse x={x(o)} y={y} l={l * 1.02} h={92} c={BLEU} op={0.6}/><T x={x(o)} y={58} s={15} c={BLEU}>{nbf(o, 1)}</T></g>)}
      <Bosse x={x(fp)} y={y} l={l * 1.02} h={76} c={c} op={0.75}/>
      <path d={`M14,${y} H446 M438,${y - 5} l9,5 l-9,5`} stroke={ENCRE} strokeWidth="2.2" fill="none"/>{Array.from({ length: 31 }, (_, k) => <line key={k} x1={x(base + k / 10)} x2={x(base + k / 10)} y1={y} y2={y + (k % 10 ? k % 5 ? 5 : 8 : 12)} stroke={ENCRE} strokeWidth={k % 10 ? 1.1 : 2}/>)}{[0, 1, 2, 3].map(k => <T key={k} x={x(base + k)} y={y + 29} s={15.5}>{base + k}</T>)}<T x={446} y={y + 50} a="end" s={14.5} c={GRIS}>fréquence (MHz)</T>
      <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Porteuse de la nouvelle station" aria-valuemin={base + 0.1} aria-valuemax={base + 2.9} aria-valuenow={fp} aria-valuetext={`${nbf(fp, 1)} mégahertz`} onKeyDown={ev => { const k = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[ev.key]; if (k) { ev.preventDefault(); onF(borne(fp + k)); } }}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }}><rect x={x(fp) - 26} y="66" width="52" height="112" fill="transparent"/><circle className="fo-anneau" cx={x(fp)} cy="120" r="13" fill="#fff" stroke={c} strokeWidth="3.5"/><path d={`M${x(fp) - 3},115 l-4,5 l4,5 M${x(fp) + 3},115 l4,5 l-4,5`} fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round"/></g>
    </svg>);
}

// ══════════ 9. Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
const sinus = (x0, x1, cy, a, l, ph = 0) => Array.from({ length: 91 }, (_, k) => { const x = x0 + (x1 - x0) * k / 90; return `${x.toFixed(1)},${(cy - a * Math.cos(2 * Math.PI * (x - x0) / l + ph)).toFixed(1)}`; }).join(' ');
export const FracSvg = ({ x, y, h, b, s = 16, c = ENCRE, l = 24 }) => <g><T x={x} y={y - 7} s={s} c={c} halo={false}>{h}</T><line x1={x - l / 2} x2={x + l / 2} y1={y - 1} y2={y - 1} stroke={c} strokeWidth="2"/><T x={x} y={y + 15} s={s} c={c} halo={false}>{b}</T></g>;
export const CarteLambda = () => (
  <svg viewBox="0 -28 300 188" role="img" style={CARTE} aria-label="Longueur d’onde : lambda égale c sur f. Lambda en mètre, f en hertz, c égale 3,00 fois dix puissance 8 mètres par seconde dans le vide et dans l’air.">
    <polyline points={sinus(20, 280, 22, 22, 104)} fill="none" stroke={ONDE} strokeWidth="3.4"/><path d="M20,0 V60 M124,0 V60" stroke={ORANGE} strokeWidth="1.3" strokeDasharray="4 3"/><Cote x1={20} x2={124} y1={58} y2={58}/><C x={72} y={76} s={16} c={ORANGE}>λ</C>
    <C x={176} y={88} s={20}>λ =</C><FracSvg x={212} y={83} h="c" b="f" s={19}/>
    <C x={150} y={122} w={600}>λ en m ; f en Hz</C><C x={150} y={146} w={600}>c = 3,00 × 10⁸ m/s, vide ou air</C></svg>);
export const CarteDomaines = () => (
  <svg viewBox="0 -28 300 150" role="img" style={CARTE} aria-label="Des ondes radio au visible, en passant par l’infrarouge, la fréquence augmente et la longueur d’onde diminue.">
    <Fleche x1={14} x2={286} y1={2} c={BLEU} ep={3}/><C x={150} y={-8} c={BLEU}>fréquence plus grande</C>
    <rect x="12" y="16" width="130" height="38" fill="#bfdbfe"/><rect x="142" y="16" width="84" height="38" fill="#fecaca"/>{['#dc2626', '#f59e0b', '#22c55e', '#2563eb', '#7c3aed'].map((c, i) => <rect key={c} x={226 + i * 12.4} y="16" width="12.6" height="38" fill={c}/>)}
    <C x={77} y={40}>ondes radio</C><C x={184} y={40}>infrarouge</C><T x={257} y={40} s={14}>visible</T>
    <C x={77} y={72} s={13.5} w={600}>radio, Wi-Fi, 5G</C><C x={196} y={72} s={13.5} w={600}>fibre</C><Fleche x1={286} x2={14} y1={88} c={ORANGE} ep={3}/><C x={150} y={110} c={ORANGE}>longueur d’onde plus grande</C></svg>);
export const CarteAntennes = () => (
  <svg viewBox="0 -54 300 212" role="img" style={CARTE} aria-label="Antenne quart d’onde, une tige : longueur lambda sur quatre. Antenne demi-onde, deux brins : longueur lambda sur deux. Fréquence plus grande, antenne plus petite.">
    <rect x="58" y="66" width="44" height="22" rx="4" fill="#334155"/><path d="M80,66 V22" stroke="#64748b" strokeWidth="7" strokeLinecap="round"/><Cote x1={100} x2={100} y1={18} y2={66} c={VERT}/>
    <path d="M214,34 V-6 M214,46 V86" stroke="#64748b" strokeWidth="7" strokeLinecap="round"/><path d="M214,40 H192 V88" stroke="#334155" strokeWidth="3" fill="none"/><Cote x1={234} x2={234} y1={-10} y2={90} c={VERT}/>
    <FracSvg x={126} y={42} h="λ" b="4" c={VERT}/><FracSvg x={260} y={42} h="λ" b="2" c={VERT}/><C x={76} y={-32} s={15}>quart d’onde</C><C x={218} y={-32} s={15}>demi-onde</C>
    <C x={150} y={120} c={BLEU}>fréquence plus grande :</C><C x={150} y={140} c={BLEU}>antenne plus petite</C></svg>);
export const CarteTransposition = () => (
  <svg viewBox="0 -28 300 170" role="img" style={CARTE} aria-label="Transposition : chaque information est placée autour de sa porteuse. Deux porteuses différentes : pas de mélange, et une fréquence élevée permet une petite antenne.">
    <path d="M14,68 H288 M281,63 l8,5 l-8,5" stroke={ENCRE} strokeWidth="2" fill="none"/><Bosse x={20} y={68} l={56} h={40} c={GRIS} demi op={0.45}/><path d="M42,24 Q90,-14 142,8 m-10,-7 l10,7 l-11,5" stroke={VERT} strokeWidth="2.6" fill="none"/><Bosse x={156} y={68} l={48} h={48} c={BLEU}/><Bosse x={238} y={68} l={48} h={48} c={ORANGE}/>
    <C x={156} y={88} c={BLEU}>porteuse A</C><C x={245} y={88} c={ORANGE} s={14}>porteuse B</C><C x={42} y={88} s={14} c={GRIS}>message</C>
    <C x={150} y={114} w={600}>Porteuses différentes : pas de mélange.</C><C x={150} y={134} w={600}>Fréquence élevée : antenne courte.</C></svg>);
export const CarteSupports = () => (
  <svg viewBox="0 -28 300 136" role="img" style={CARTE} aria-label="Ondes radio : traversent les murs en s’affaiblissant. Infrarouge : arrêté par un mur. Fibre optique : guide la lumière sur de longues distances.">
    {[['radio', 'traverse les murs, affaiblie', BLEU], ['infrarouge', 'arrêté par un mur', ROUGE], ['fibre', 'guide la lumière, très loin', '#be185d']].map(([a, b, c], i) => <g key={a}><rect x="8" y={-18 + i * 40} width="284" height="33" rx="8" fill="#fff" stroke={c} strokeWidth="1.8"/><C x={18} y={4 + i * 40} a="start" c={c}>{a}</C><C x={284} y={4 + i * 40} a="end" w={600} s={14}>{b}</C></g>)}</svg>);

// ══════════ 10. Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti2Ant({ titre, vue, lignes = [], onde = '', antenne = '' }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'portail' && <svg viewBox="0 -44 400 262" role="img" style={base} aria-label={`${titre}. Trois éléments repérés A, B et C.`}>
        <rect x="110" y="40" width="180" height="150" rx="14" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><rect x="124" y="54" width="152" height="122" rx="6" fill="#0f766e"/>{[[140, 70], [140, 160], [262, 70], [262, 160]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#d1fae5"/>)}
        <path d="M250,54 V-30" stroke="#b45309" strokeWidth="6" strokeLinecap="round"/><rect x="152" y="82" width="54" height="40" rx="3" fill="#0f172a"/>{[90, 98, 106, 114].map(y => <path key={y} d={`M146,${y} h6 M206,${y} h6`} stroke="#cbd5e1" strokeWidth="2.5"/>)}<rect x="152" y="138" width="86" height="22" rx="10" fill="#facc15" stroke="#854d0e" strokeWidth="2"/><rect x="238" y="144" width="5" height="10" fill="#854d0e"/><path d="M206,96 H250 V54" stroke="#fcd34d" strokeWidth="3" fill="none"/>
        <Rep x={332} y={0} l="A" vx={252} vy={6}/><Rep x={60} y={90} l="B" vx={166} vy={102}/><Rep x={338} y={150} l="C" vx={228} vy={150}/><T x={200} y={210} s={15} c={GRIS}>boîtier ouvert</T></svg>}
      {vue === 'echelle' && <svg viewBox="0 -44 400 190" role="img" style={base} aria-label={`${titre}. Échelle de longueurs d’onde : repère A à droite, vers 1 micromètre ; repère B vers 10 centimètres ; repère C à gauche, vers 20 mètres.`}>
        <rect x="16" y="24" width="180" height="38" fill="#bfdbfe"/><rect x="196" y="24" width="112" height="38" fill="#fecaca"/>{['#dc2626', '#f59e0b', '#22c55e', '#2563eb', '#7c3aed'].map((c, i) => <rect key={c} x={307.6 + i * 2.2} y="24" width="2.4" height="38" fill={c}/>)}<rect x="318.6" y="24" width="66" height="38" fill="#e9d5ff"/><T x={106} y={49} s={16} halo={false}>ondes radio</T><T x={250} y={49} s={16} halo={false}>infrarouge</T><T x={352} y={49} s={16} halo={false}>UV</T>
        {[[52, '10 m'], [124, '10 cm'], [196, '1 mm'], [268, '10 µm']].map(([x, l]) => <g key={l}><line x1={x} x2={x} y1="62" y2="70" stroke={ENCRE} strokeWidth="2"/><T x={x} y={86} s={15}>{l}</T></g>)}<T x={384} y={112} a="end" s={15} c={GRIS}>longueur d’onde</T>
        {[['C', 42], ['B', 121], ['A', 305]].map(([l, x]) => <Rep key={l} x={x} y={-8} l={l} vx={x} vy={30}/>)}</svg>}
      {vue === 'bateau' && <svg viewBox="0 -44 400 262" role="img" style={base} aria-label={`${titre}. Deux antennes en haut du mât, une longue et une courte.`}>
        <rect x="0" y="158" width="400" height="60" fill="#8ccbe0"/><path d="M96,132 H316 Q306,176 276,182 H136 Q108,176 96,132 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2.5"/><path d="M104,148 H310" stroke={BLEU} strokeWidth="5"/><path d="M150,132 L166,104 H232 L244,132 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="2"/><path d="M200,132 V38 M172,42 H228" stroke="#475569" strokeWidth="6" strokeLinecap="round"/>
        <path d="M176,40 V-30" stroke="#0f172a" strokeWidth="4" strokeLinecap="round"/><rect x="221" y="26" width="10" height="16" rx="4" fill="#fff" stroke="#0f172a" strokeWidth="2.5"/><path d="M0,162 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" strokeWidth="3"/><Rep x={118} y={0} l="1" vx={174} vy={0}/><Rep x={286} y={14} l="2" vx={231} vy={32}/></svg>}
      {vue === 'porte' && <svg viewBox="0 -44 400 230" role="img" style={base} aria-label={`${titre}. Une télécommande et un téléphone dans le couloir, une porte fermée, un téléviseur et une enceinte dans le salon.`}>
        <rect x="0" y="160" width="400" height="26" fill="#d6b98a"/><rect x="188" y="-10" width="26" height="170" fill="#b98352" stroke="#6b4423" strokeWidth="2.5"/><circle cx="195" cy="84" r="4.5" fill="#facc15"/>
        <rect x="40" y="30" width="76" height="25" rx="7" fill="#1e293b"/><circle cx="116" cy="42" r="5" fill={ROUGE}/><T x={78} y={76} s={15.5}>télécommande</T><rect x="62" y="92" width="30" height="50" rx="5" fill="#1e293b"/><rect x="66" y="98" width="22" height="36" fill="#e0f2fe"/><T x={100} y={122} a="start" s={15.5}>téléphone</T>
        <rect x="256" y="6" width="110" height="60" rx="4" fill="#334155"/><rect x="262" y="12" width="98" height="48" fill="#93c5fd"/><T x={311} y={84} s={15.5}>téléviseur</T><rect x="252" y="100" width="44" height="54" rx="8" fill="#475569"/><circle cx="274" cy="118" r="7" fill="#cbd5e1"/><circle cx="274" cy="138" r="11" fill="#cbd5e1"/><T x={304} y={132} a="start" s={15.5}>enceinte</T><T x={90} y={8} s={15} c={GRIS}>couloir</T></svg>}
      {vue === 'scene' && <svg viewBox="0 -44 400 230" role="img" style={base} aria-label={`${titre}. Deux micros sans fil et leurs deux récepteurs.`}>
        <rect x="0" y="150" width="400" height="34" fill="#8a5a33"/>{[[70, '#1d4ed8', 'chanteuse'], [180, '#c2410c', 'présentateur']].map(([x, c, n]) => <g key={n}><path d={`M${x - 5},52 L${x - 9},128 H${x + 9} L${x + 5},52 Z`} fill="#1e293b"/><circle cx={x} cy="38" r="17" fill="#94a3b8" stroke="#334155" strokeWidth="2.5"/><path d={`M${x - 12},32 H${x + 12} M${x - 14},42 H${x + 14} M${x - 5},23 V53 M${x + 5},23 V53`} stroke="#475569" strokeWidth="1.4"/><rect x={x - 7} y="78" width="14" height="6" fill={c}/><T x={x} y={6} s={15.5} c={c}>{n}</T></g>)}
        {[[40, '#1d4ed8'], [100, '#c2410c']].map(([y, c]) => <g key={y}><path d={`M286,${y} V${y - 26} M366,${y} V${y - 26}`} stroke="#0f172a" strokeWidth="4" strokeLinecap="round"/><rect x="270" y={y} width="112" height="34" rx="5" fill="#334155"/><rect x="280" y={y + 7} width="46" height="20" fill="#d9f0dd"/><circle cx="350" cy={y + 17} r="7" fill={c}/></g>)}<T x={326} y={-6} s={15.5}>récepteurs</T></svg>}
      {vue === 'poste' && <svg viewBox="0 -44 400 236" role="img" style={base} aria-label={`${titre}. Un poste de radio avec une antenne à tige.`}>
        <path d="M296,60 L340,-24" stroke="#475569" strokeWidth="6" strokeLinecap="round"/><path d="M296,60 L322,10" stroke="#94a3b8" strokeWidth="9" strokeLinecap="round"/><circle cx="341" cy="-26" r="6" fill="#475569"/><path d="M120,62 V40 H280 V62" fill="none" stroke="#7f2d1b" strokeWidth="8" strokeLinejoin="round"/><rect x="70" y="60" width="250" height="110" rx="14" fill="#c2553b" stroke="#7f2d1b" strokeWidth="3"/><circle cx="132" cy="115" r="40" fill="#fbe7d6" stroke="#7f2d1b" strokeWidth="2.5"/><circle cx="132" cy="115" r="15" fill="#7f2d1b"/><rect x="192" y="78" width="110" height="30" rx="4" fill="#fef3c7" stroke="#7f2d1b" strokeWidth="2"/>{Array.from({ length: 11 }, (_, i) => <line key={i} x1={200 + i * 9.4} x2={200 + i * 9.4} y1="96" y2="106" stroke="#7f2d1b"/>)}<path d="M240,80 V106" stroke={ROUGE} strokeWidth="2.5"/><circle cx="220" cy="138" r="14" fill="#fbe7d6" stroke="#7f2d1b" strokeWidth="2"/><circle cx="276" cy="138" r="14" fill="#fbe7d6" stroke="#7f2d1b" strokeWidth="2"/><T x={350} y={26} a="start" s={15.5}>tige</T></svg>}
      {vue === 'onde' && <svg viewBox="0 -44 400 214" role="img" style={base} aria-label={`${titre}. Une onde ${onde} arrive sur une antenne ${antenne}.`}>
        <line x1="10" x2="390" y1="40" y2="40" stroke="#94a3b8" strokeDasharray="5 4"/><polyline points={sinus(16, 392, 40, 26, 280)} fill="none" stroke={ONDE} strokeWidth="4"/><path d="M16,14 V92 M296,14 V92" stroke={ORANGE} strokeWidth="1.4" strokeDasharray="4 3"/><Cote x1={16} x2={296} y1={90} y2={90}/><T x={156} y={112} s={17} c={ORANGE}>λ</T><T x={156} y={-10} s={16} c={ONDE}>{onde}</T>
        <path d="M330,122 V52" stroke="#334155" strokeWidth="9" strokeLinecap="round"/><rect x="292" y="122" width="76" height="34" rx="6" fill="#334155"/><T x={344} y={98} a="start" s={15.5} c={VERT}>{antenne}</T></svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
