/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 410 « Amplifier avec un ALI » (première STL). Valeurs : aliModele.js.
import { useRef } from "react";
import { Formule } from "../commun";
import { useEtroit } from "./exploAnim";
import * as M from "./aliModele";

const K = { txt: '#0f172a', gris: '#475569', fil: '#334155', ve: '#ea580c', vs: '#2563eb', grille: '#cbd5e1', sat: '#dc2626', ok: '#15803d' };
const Txt = ({ x, y, children, s = 15, c = K.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} stroke="white" strokeWidth="3" paintOrder="stroke">{children}</text>;
const Resistance = ({ x, y, vertical = false, l = 50 }) => vertical
  ? <rect x={x - 9} y={y} width="18" height={l} rx="2" fill="white" stroke={K.fil} strokeWidth="2.5" />
  : <rect x={x} y={y - 9} width={l} height="18" rx="2" fill="white" stroke={K.fil} strokeWidth="2.5" />;

// ───────────── Schéma du montage amplificateur non inverseur ─────────────
// Entrée + en haut (Ve), entrée − en bas : nœud vers R1 (à la masse) et R2 (retour de la sortie, sous l'ALI) ; aucun fil ne se croise.
export function Montage({ R1 = 1, R2 = 10, cacheA = false, satur = false, titre }) {
  const ref = useRef(null), kf = useEtroit(ref, 420) ? 1.5 : 1.15;
  const A = M.gain(R1, R2);
  return (
    <svg ref={ref} viewBox="0 0 560 320" style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img"
      aria-label={titre || `Montage amplificateur non inverseur : la tension Ve du capteur arrive sur l’entrée +, R1 = ${M.kohm(R1)} relie l’entrée − à la masse, R2 = ${M.kohm(R2)} relie la sortie à l’entrée −.`}>
      {/* ALI */}
      <path d="M220,60 L220,200 L340,130 Z" fill="#f1f5f9" stroke={K.fil} strokeWidth="3" strokeLinejoin="round" />
      <Txt x={233} y={102} s={20 * kf} c={K.fil}>+</Txt><Txt x={233} y={172} s={20 * kf} c={K.fil}>−</Txt>
      <Txt x={272} y={130} s={18 * kf} c={K.fil}>∞</Txt><Txt x={272} y={148} s={11 * kf} c={K.gris}>ALI</Txt>
      <line x1="280" y1="95" x2="280" y2="52" stroke={K.gris} strokeWidth="1.5" /><Txt x={288} y={50} s={12.5 * kf} c={K.gris} a="start">+12 V</Txt>
      <line x1="280" y1="165" x2="280" y2="200" stroke={K.gris} strokeWidth="1.5" /><Txt x={288} y={204} s={12.5 * kf} c={K.gris} a="start">−12 V</Txt>
      {/* entrée + : source Ve */}
      <path d="M44,192 L44,95 L220,95" stroke={K.ve} strokeWidth="3" fill="none" />
      <circle cx="44" cy="210" r="18" fill="white" stroke={K.ve} strokeWidth="3" /><path d="M33,210 Q38.5,200 44,210 Q49.5,220 55,210" fill="none" stroke={K.ve} strokeWidth="2.5" />
      <line x1="44" y1="228" x2="44" y2="290" stroke={K.fil} strokeWidth="2.5" />
      <Txt x={56} y={128} s={15 * kf} c={K.ve} a="start">Ve</Txt><Txt x={56} y={148} s={12 * kf} c={K.gris} a="start" w={600}>(capteur)</Txt>
      {/* entrée − : nœud, R1 vers la masse, R2 vers la sortie */}
      <path d="M220,165 L150,165 L150,180" stroke={K.fil} strokeWidth="2.5" fill="none" /><circle cx="190" cy="165" r="4" fill={K.fil} />
      <Resistance x={150} y={180} vertical l={60} /><line x1="150" y1="240" x2="150" y2="290" stroke={K.fil} strokeWidth="2.5" />
      <Txt x={134} y={204} s={14 * kf} c={K.fil} a="end">R1</Txt><Txt x={134} y={224} s={12.5 * kf} c={K.fil} a="end">{M.kohm(R1)}</Txt>
      <path d="M190,165 L190,240 L245,240" stroke={K.fil} strokeWidth="2.5" fill="none" />
      <Resistance x={245} y={240} l={70} /><Txt x={280} y={274} s={14 * kf} c={K.fil}>{`R2 = ${M.kohm(R2)}`}</Txt>
      <path d="M315,240 L410,240 L410,130" stroke={K.fil} strokeWidth="2.5" fill="none" />
      {/* sortie */}
      <path d="M340,130 L480,130" stroke={satur ? K.sat : K.vs} strokeWidth="3" /><circle cx="410" cy="130" r="4" fill={K.fil} />
      <circle cx="480" cy="130" r="5" fill="white" stroke={K.vs} strokeWidth="2.5" />
      <line x1="480" y1="282" x2="480" y2="137" stroke={K.vs} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#alifl)" />
      <Txt x={494} y={214} s={15 * kf} c={K.vs} a="start">Vs</Txt>
      {/* masse */}
      <line x1="24" y1="290" x2="500" y2="290" stroke={K.fil} strokeWidth="2.5" />
      <path d="M150,290 L150,298 M136,298 L164,298 M141,304 L159,304 M146,310 L154,310" stroke={K.fil} strokeWidth="2.5" />
      <defs><marker id="alifl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={K.vs} /></marker></defs>
      {!cacheA && <Txt x={420} y={110} s={14 * kf} c={K.gris} a="start">{`A = ${M.nbf(A, A < 10 ? 1 : 0)}`}</Txt>}
    </svg>);
}

const cal = c => M.nbf(c, c < 0.1 ? 2 : c < 1 ? 1 : 0);
// ───────────── Oscilloscope : Ve (voie 1) et Vs (voie 2) ─────────────
export function Oscillo({ ve = 0.3, A = 11, c1 = 0.1, c2 = 1, cachePasA = false, cacheVs = false }) {
  const ref = useRef(null), kf = useEtroit(ref, 420) ? 1.4 : 1;
  const W = 500, H = 320, x0 = 30, y0 = 20, dx = 46, dy = 35, nx = 10, ny = 8, yc = y0 + ny * dy / 2;
  const pts = (amp, cal, sat) => Array.from({ length: 201 }, (_, k) => { const t = k / 200; let v = amp * Math.sin(2 * Math.PI * 2 * t); if (sat) v = Math.max(-M.VSAT, Math.min(M.VSAT, v)); const y = yc - (v / cal) * dy; return `${x0 + t * nx * dx},${Math.max(y0, Math.min(y0 + ny * dy, y))}`; }).join(' ');
  const s = M.sature(ve, A);
  return (
    <svg ref={ref} viewBox={`0 0 ${W + 20} ${H + 40}`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', background: '#0f172a', borderRadius: 10 }} role="img"
      aria-label={`Oscilloscope : voie 1 (Ve) à ${M.nbf(c1, 2)} V par division, voie 2 (Vs) à ${M.nbf(c2, 2)} V par division${s ? ' ; la sortie est écrêtée (saturation)' : ''}.`}>
      {Array.from({ length: nx + 1 }, (_, i) => <line key={`v${i}`} x1={x0 + i * dx} y1={y0} x2={x0 + i * dx} y2={y0 + ny * dy} stroke="#334155" strokeWidth={i === nx / 2 ? 1.5 : 1} />)}
      {Array.from({ length: ny + 1 }, (_, j) => <line key={`h${j}`} x1={x0} y1={y0 + j * dy} x2={x0 + nx * dx} y2={y0 + j * dy} stroke="#334155" strokeWidth={j === ny / 2 ? 1.5 : 1} />)}
      {Array.from({ length: nx * 5 + 1 }, (_, i) => <line key={`tx${i}`} x1={x0 + i * dx / 5} y1={yc - 4} x2={x0 + i * dx / 5} y2={yc + 4} stroke="#64748b" strokeWidth="1" />)}
      {Array.from({ length: ny * 5 + 1 }, (_, j) => <line key={`ty${j}`} x1={x0 + nx * dx / 2 - 4} y1={y0 + j * dy / 5} x2={x0 + nx * dx / 2 + 4} y2={y0 + j * dy / 5} stroke="#64748b" strokeWidth="1" />)}
      <polyline points={pts(ve, c1, false)} fill="none" stroke="#fb923c" strokeWidth="2.5" />
      {!cacheVs && <polyline points={pts(A * ve, c2, true)} fill="none" stroke="#60a5fa" strokeWidth="2.5" />}
      <text x={x0} y={H + 26} fontSize={14 * kf} fontWeight="700" fill="#fb923c">{`voie 1 (Ve) : ${cal(c1)} V/div`}</text>
      {!cacheVs && <text x={x0 + nx * dx} y={H + 26} textAnchor="end" fontSize={14 * kf} fontWeight="700" fill="#60a5fa">{`voie 2 (Vs) : ${cal(c2)} V/div`}</text>}
      {s && !cacheVs && !cachePasA && <text x={x0 + nx * dx / 2} y={y0 + 18} textAnchor="middle" fontSize={14 * kf} fontWeight="700" fill="#fca5a5">saturation</text>}
    </svg>);
}

// ───────────── Caractéristique de transfert Vs = f(Ve) ─────────────
export function Carac({ A = 11, ve = null }) {
  const ref = useRef(null), kf = useEtroit(ref, 380) ? 1.35 : 1;
  const W = 420, H = 280, cx = 210, cy = 140, sx = 90, sy = 11;           // 1 V d'entrée = 90 px ; 1 V de sortie = 11 px
  const X = v => cx + v * sx, Y = v => cy - v * sy;
  const vsat = M.veMaxSansSat(A);
  return (
    <svg ref={ref} viewBox={`0 -26 ${W} ${H + 56}`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img"
      aria-label={`Caractéristique de transfert : Vs = A × Ve tant que |Vs| < 11 V, puis palier de saturation ; pente A = ${M.nbf(A, 1)}.`}>
      <line x1="10" y1={cy} x2={W - 10} y2={cy} stroke="#94a3b8" /><line x1={cx} y1="0" x2={cx} y2={H} stroke="#94a3b8" />
      {[-11, 11].map(v => <g key={v}><line x1="10" y1={Y(v)} x2={W - 10} y2={Y(v)} stroke={K.sat} strokeDasharray="5 4" strokeWidth="1.2" /><Txt x={14} y={Y(v) + (v > 0 ? -7 : 19)} s={12.5 * kf} c={K.sat} a="start">{`${v > 0 ? '+' : '−'}11 V`}</Txt></g>)}
      <polyline points={`${X(-2)},${Y(-11)} ${X(-vsat)},${Y(-11)} ${X(vsat)},${Y(11)} ${X(2)},${Y(11)}`} fill="none" stroke={K.vs} strokeWidth="3" />
      {[-2, -1, 1, 2].map(v => <g key={v}><line x1={X(v)} y1={cy - 4} x2={X(v)} y2={cy + 4} stroke="#94a3b8" /><Txt x={X(v)} y={cy + 20} s={12.5 * kf} c={K.gris} w={600}>{v < 0 ? `−${-v}` : v}</Txt></g>)}
      <Txt x={W - 12} y={cy - 8} s={13.5 * kf} c={K.ve} a="end">Ve (V)</Txt><Txt x={cx + 8} y={-10} s={13.5 * kf} c={K.vs} a="start">Vs (V)</Txt>
      {ve !== null && <circle cx={X(Math.max(-2, Math.min(2, ve)))} cy={Y(M.vs(ve, A))} r="6" fill={M.sature(ve, A) ? K.sat : K.ve} stroke="white" strokeWidth="2" />}
      <Txt x={W / 2} y={H + 22} s={12.5 * kf} c={K.gris} w={600}>palier = saturation</Txt>
    </svg>);
}

// ───────────── Jauge du CAN (0 à 5 V) ─────────────
export function JaugeCan({ v = 0, umax = 0.4, cachePas = false }) {
  const f = Math.min(1.15, v / M.CAN_MAX), trop = v > M.CAN_MAX;
  return (
    <div style={{ fontSize: 14, color: K.txt }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>Plage du CAN (0 à 5 V) utilisée</span><span style={{ color: trop ? K.sat : K.ok }}>{trop ? 'dépassée' : `${M.nbf(100 * v / M.CAN_MAX, 0)} %`}</span></div>
      <div style={{ position: 'relative', height: 18, borderRadius: 9, background: '#e2e8f0', overflow: 'hidden', marginTop: 4 }}>
        <div style={{ width: `${Math.min(100, f * 100)}%`, height: '100%', background: trop ? K.sat : K.ok }} />
      </div>
      {!cachePas && <div style={{ fontSize: 12.5, color: K.gris, marginTop: 3 }}>sans amplification : {M.nQuanta(umax)} pas du CAN pour toute la mesure ; avec : {M.nQuanta(Math.min(v, M.CAN_MAX))} pas</div>}
    </div>);
}

// ───────────── Cartes « À retenir » ─────────────
const Carte = ({ children, label, h = 150 }) => <svg viewBox={`0 0 300 ${h}`} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: 'white', borderRadius: 8 }} role="img" aria-label={label}>{children}</svg>;
export function CarteAmpli() {
  return <Carte label="Amplificateur non inverseur : Ve sur l’entrée +, R1 entre l’entrée − et la masse, R2 entre la sortie et l’entrée − ; A égale Vs divisé par Ve, soit 1 plus R2 divisé par R1." h={150}>
    <path d="M110,25 L110,105 L175,65 Z" fill="#f1f5f9" stroke={K.fil} strokeWidth="2" />
    <text x="117" y="50" fontSize="14" fill={K.fil}>+</text><text x="118" y="92" fontSize="14" fill={K.fil}>−</text><text x="140" y="71" fontSize="15" fontWeight="700" textAnchor="middle" fill={K.fil}>∞</text>
    <path d="M30,45 L110,45" stroke={K.ve} strokeWidth="2.5" /><text x="30" y="37" fontSize="14" fontWeight="700" fill={K.ve}>Ve</text>
    <path d="M110,88 L70,88 L70,96" stroke={K.fil} strokeWidth="2" fill="none" /><circle cx="95" cy="88" r="3" fill={K.fil} />
    <rect x="63" y="96" width="14" height="26" fill="white" stroke={K.fil} strokeWidth="2" /><text x="56" y="114" fontSize="13" fontWeight="700" textAnchor="end" fill={K.fil}>R1</text>
    <line x1="70" y1="122" x2="70" y2="134" stroke={K.fil} strokeWidth="2" /><line x1="60" y1="134" x2="80" y2="134" stroke={K.fil} strokeWidth="2" />
    <path d="M95,88 L95,128 L130,128" stroke={K.fil} strokeWidth="2" fill="none" /><rect x="130" y="121" width="40" height="14" fill="white" stroke={K.fil} strokeWidth="2" />
    <text x="150" y="115" fontSize="13" fontWeight="700" textAnchor="middle" fill={K.fil}>R2</text>
    <path d="M170,128 L205,128 L205,65" stroke={K.fil} strokeWidth="2" fill="none" />
    <path d="M175,65 L240,65" stroke={K.vs} strokeWidth="2.5" /><text x="246" y="70" fontSize="14" fontWeight="700" fill={K.vs}>Vs</text>
  </Carte>;
}
export function CarteSat() {
  return <Carte label="Saturation : la sortie ne peut pas dépasser environ ± 11 V pour une alimentation ± 12 V ; au-delà, le signal est écrêté." h={140}>
    <line x1="10" y1="70" x2="290" y2="70" stroke="#94a3b8" />
    {[-1, 1].map(k => <line key={k} x1="10" y1={70 - k * 40} x2="290" y2={70 - k * 40} stroke={K.sat} strokeDasharray="5 4" />)}
    <polyline points={Array.from({ length: 121 }, (_, i) => { const x = 10 + i * (280 / 120), v = Math.max(-40, Math.min(40, 60 * Math.sin(i / 120 * 4 * Math.PI))); return `${x},${70 - v}`; }).join(' ')} fill="none" stroke={K.vs} strokeWidth="2.5" />
    <text x="286" y="24" fontSize="12.5" fontWeight="700" fill={K.sat} textAnchor="end">+ Vsat ≈ + 11 V</text>
    <text x="286" y="126" fontSize="12.5" fontWeight="700" fill={K.sat} textAnchor="end">− Vsat ≈ − 11 V</text>
  </Carte>;
}
export function CarteCan() {
  return <Carte label="Adapter le conditionneur : choisir A pour que la tension maximale amplifiée remplisse la plage du CAN sans la dépasser." h={130}>
    {[[0.4, 'sans amplification'], [4.4, 'avec A adapté']].map(([v, n], k) => <g key={k}>
      <text x="8" y={34 + k * 46} fontSize="13" fontWeight="700" fill={K.txt}>{n}</text>
      <rect x="140" y={22 + k * 46} width="150" height="16" rx="4" fill="#e2e8f0" />
      <rect x="140" y={22 + k * 46} width={150 * v / 5} height="16" rx="4" fill={K.ok} />
      <text x="290" y={56 + k * 46 - 6} fontSize="12" fill={K.gris} textAnchor="end">{k ? 'presque toute la plage' : 'une petite partie de la plage'}</text></g>)}
    <text x="150" y="124" fontSize="12.5" fill={K.gris} textAnchor="middle">plus de pas du CAN utilisés : mesure plus fine</text>
  </Carte>;
}
const mi = t => <mi mathvariant="normal">{t}</mi>;
export const F_A = <Formule><mi>A</mi><mo>=</mo><mfrac><msub><mi>V</mi>{mi('s')}</msub><msub><mi>V</mi>{mi('e')}</msub></mfrac><mo>=</mo><mn>1</mn><mo>+</mo><mfrac><msub><mi>R</mi><mn>2</mn></msub><msub><mi>R</mi><mn>1</mn></msub></mfrac></Formule>;
