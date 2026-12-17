// Scènes de la simulation 443 « Catalyse : homogène, hétérogène, enzymatique » :
//  • Paillasse : erlenmeyer de peroxyde d'hydrogène dans un bain thermostaté, dioxygène recueilli dans une éprouvette retournée sur une cuve à eau ;
//  • VuDePres : les entités autour du catalyseur (ions fer(III) qui passent par Fe²⁺ puis redeviennent Fe³⁺, sites d'une surface de platine,
//    site actif d'une enzyme) ; le nombre de réactions par seconde suit la constante k du modèle ;
//  • GrapheO2 : V(O₂) en fonction du temps (essais précédents en pointillés) ;
//  • schémas statiques du parcours et des cartes « À retenir ».
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { reduitMouvement } from "./hookHorloge";
import { coordSvg } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./ctlModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const C_O = '#dc2626', C_H = '#f8fafc', FER = '#c2410c', FER2 = '#65a30d', PT = '#94a3b8', SOUFRE = '#eab308', ENZ = '#16a34a';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
export const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const Sub = ({ children }) => <tspan fontSize="0.75em" dy="0.3em">{children}</tspan>;
const Up = () => <tspan dy="-0.3em">{'\u200b'}</tspan>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// ---------- entités ----------
const At = ({ x, y, r, f }) => <circle cx={x} cy={y} r={r} fill={f} stroke={f === C_H ? '#64748b' : 'none'} strokeWidth="1.1"/>;
export const MolH2O2 = ({ x, y, a = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><At x={-12} y={-5} r={4} f={C_H}/><At x={12} y={5} r={4} f={C_H}/><At x={-5} y={0} r={6.5} f={C_O}/><At x={5} y={0} r={6.5} f={C_O}/></g>;
export const MolO2 = ({ x, y, a = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><At x={-5} y={0} r={6.5} f={C_O}/><At x={5} y={0} r={6.5} f={C_O}/></g>;
export const MolH2O = ({ x, y, a = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><At x={-7} y={5} r={4} f={C_H}/><At x={7} y={5} r={4} f={C_H}/><At x={0} y={0} r={6.5} f={C_O}/></g>;
const IonFe = ({ x, y, deux = false, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r="12" fill={deux ? FER2 : FER} stroke="#fff" strokeWidth="1.5"/><text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">Fe{deux ? '²⁺' : '³⁺'}</text></g>;

// ---------- paillasse : erlenmeyer, bain, éprouvette ----------
const ERL = { cx: 104, col: 14, haut: 128, epaule: 210, bas: 336, demi: 62 };
const EPR = { x0: 268, x1: 318, haut: 64, bas: 324 };               // éprouvette retournée
const yV = V => EPR.haut + 8 + V * 2.4;                              // 0 mL en haut, 100 mL à 248 px plus bas
const TH = { x: 196, y0: 318, y1: 150, tmin: 0, tmax: 80 };
const yT = T => TH.y0 - (TH.y0 - TH.y1) * (T - TH.tmin) / (TH.tmax - TH.tmin);
const proche = (liste, v) => liste.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const erlPath = (d = 0) => `M ${ERL.cx - ERL.col + d} ${ERL.haut} L ${ERL.cx - ERL.col + d} ${ERL.epaule} L ${ERL.cx - ERL.demi + d} ${ERL.bas} Q ${ERL.cx - ERL.demi + d} ${ERL.bas + 6} ${ERL.cx - ERL.demi + 8 + d} ${ERL.bas + 6} L ${ERL.cx + ERL.demi - 8 - d} ${ERL.bas + 6} Q ${ERL.cx + ERL.demi - d} ${ERL.bas + 6} ${ERL.cx + ERL.demi - d} ${ERL.bas} L ${ERL.cx + ERL.col - d} ${ERL.epaule} L ${ERL.cx + ERL.col - d} ${ERL.haut}`;
const LIQ = 262;                                                     // niveau du liquide
const demiLarg = y => (y <= ERL.epaule ? ERL.col : ERL.col + (ERL.demi - ERL.col) * (y - ERL.epaule) / (ERL.bas - ERL.epaule));

// t : instant simulé (s) ; k : constante ; reglages : { type, T, forme, poison, fe } ; onT : réglage de la température par le thermomètre
export function Paillasse({ k, t, reglages, onT, invite = false, etroit = false, titre, montreV = true }) {
  const { type, T = 20, forme = 'fil', poison = 0, fe = 2 } = reglages;
  const V = M.volumeO2(k, t), debit = k * (M.VO2max() - V);                 // mL/s
  const nb = Math.min(30, Math.round(debit * 40));                          // bulles visibles
  const f = etroit ? 1.2 : 1;
  const teinte = type === 'fe' ? `rgba(194, 120, 40, ${0.25 + 0.08 * fe})` : type === 'enz' ? 'rgba(220, 252, 231, 0.9)' : 'rgba(224, 242, 254, 0.9)';
  const surCat = type === 'pt';
  const bulles = Array.from({ length: nb }, (_, i) => {
    const ph = (t * 0.9 + rnd0(i + 1)) % 1, x0 = surCat ? ERL.cx - 26 + 52 * rnd0(i + 5) : ERL.cx - 40 + 80 * rnd0(i + 9);
    const y = ERL.bas - 4 - ph * (ERL.bas - LIQ - 6), dl = demiLarg(y) - 6;
    return <circle key={i} cx={Math.max(ERL.cx - dl, Math.min(ERL.cx + dl, x0 + 4 * Math.sin(ph * 9 + i)))} cy={y} r={2.2 + 1.6 * rnd0(i + 3)} fill="#fff" stroke="#7dd3fc" strokeWidth="1"/>;
  });
  const bullesEpr = Array.from({ length: Math.min(6, Math.round(debit * 3)) }, (_, i) => {
    const ph = (t * 1.3 + rnd0(i + 21)) % 1, y = EPR.bas + 4 - ph * Math.max(10, EPR.bas + 4 - yV(V) - 4);
    return <circle key={`e${i}`} cx={293 + 6 * Math.sin(ph * 7 + i)} cy={y} r="3" fill="#fff" stroke="#7dd3fc" strokeWidth="1"/>;
  });
  const reglerT = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); onT(proche(M.LISTE_T, TH.tmin + (TH.y0 - Y) / (TH.y0 - TH.y1) * (TH.tmax - TH.tmin))); };
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 380 440" style={{ ...cadre, maxWidth: 420, userSelect: 'none' }} role="img" aria-label={`Erlenmeyer de peroxyde d’hydrogène dans un bain à ${T} °C, ${M.NOM_TYPE[type].toLowerCase()} ; le dioxygène formé est recueilli dans une éprouvette retournée sur une cuve à eau${montreV ? ` : ${Math.round(V)} mL recueillis au bout de ${Math.round(t)} s` : ''}.`}>
        <defs><linearGradient id="ctl-eau" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#bae6fd"/></linearGradient></defs>
        <rect x="6" y="374" width="368" height="10" rx="4" fill="#cbd5e1"/>
        {/* bain thermostaté */}
        <path d="M 22 252 L 22 366 Q 22 372 28 372 L 210 372 Q 216 372 216 366 L 216 252" fill="none" stroke={VERRE} strokeWidth="2.2"/>
        <rect x="24" y="276" width="190" height="94" fill="url(#ctl-eau)"/>
        {/* erlenmeyer */}
        <path d={`${erlPath()} Z`} fill="#fff"/>
        <clipPath id="ctl-clip-erl"><path d={`${erlPath(1.5)} Z`}/></clipPath>
        <g clipPath="url(#ctl-clip-erl)">
          <rect x={ERL.cx - ERL.demi} y={LIQ} width={2 * ERL.demi} height={ERL.bas - LIQ + 8} fill={teinte}/>
          {type === 'enz' && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={ERL.cx - 46 + 92 * rnd0(i + 40)} cy={LIQ + 10 + (ERL.bas - LIQ - 14) * rnd0(i + 60)} r="2.6" fill={ENZ}/>)}
          {type === 'pt' && (forme === 'fil'
            ? <path d={`M ${ERL.cx - 30} ${ERL.bas - 6} ${Array.from({ length: 12 }, (_, i) => `L ${ERL.cx - 30 + i * 5.5} ${ERL.bas - 6 - (i % 2) * 8}`).join(' ')}`} fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinejoin="round"/>
            : <g>{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={ERL.cx - 30 + 60 * rnd0(i + 70)} cy={ERL.bas - 4 - 14 * rnd0(i + 90)} r={3 + 2.5 * rnd0(i + 11)} fill={rnd0(i + 33) < poison ? '#3f3f46' : '#94a3b8'} stroke="#64748b" strokeWidth=".8"/>)}</g>)}
          {bulles}
        </g>
        <path d={erlPath()} fill="none" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
        <line x1={ERL.cx - ERL.demi + 10} x2={ERL.cx + ERL.demi - 10} y1={LIQ} y2={LIQ} stroke="#7dd3fc" strokeWidth="1.5"/>
        <rect x={ERL.cx - ERL.col - 3} y={ERL.haut - 12} width={2 * ERL.col + 6} height="16" rx="3" fill="#78350f"/>
        {/* tube de dégagement */}
        <path d={`M ${ERL.cx} ${ERL.haut - 10} L ${ERL.cx} 44 Q ${ERL.cx} 34 ${ERL.cx + 10} 34 L 232 34 Q 242 34 242 44 L 242 340 Q 242 350 252 350 L 284 350 Q 293 350 293 342 L 293 ${EPR.bas - 6}`} fill="none" stroke={VERRE} strokeWidth="4" strokeLinejoin="round"/>
        {/* cuve à eau et éprouvette */}
        <path d="M 226 292 L 226 366 Q 226 372 232 372 L 362 372 Q 368 372 368 366 L 368 292" fill="none" stroke={VERRE} strokeWidth="2.2"/>
        <rect x="228" y="304" width="138" height="66" fill="url(#ctl-eau)"/>
        <rect x={EPR.x0} y={EPR.haut} width={EPR.x1 - EPR.x0} height={EPR.bas - EPR.haut} rx="6" fill="url(#ctl-eau)"/>
        <rect x={EPR.x0 + 1.5} y={EPR.haut + 1.5} width={EPR.x1 - EPR.x0 - 3} height={Math.max(0, yV(V) - EPR.haut - 1.5)} rx="5" fill="#fff"/>
        {bullesEpr}
        <rect x={EPR.x0} y={EPR.haut} width={EPR.x1 - EPR.x0} height={EPR.bas - EPR.haut} rx="6" fill="none" stroke={VERRE} strokeWidth="2.2"/>
        {[0, 20, 40, 60, 80, 100].map(v => <g key={v}><line x1={EPR.x1 - 12} x2={EPR.x1} y1={yV(v)} y2={yV(v)} stroke={GRIS} strokeWidth="1.4"/><Tx x={EPR.x1 + 5} y={yV(v) + 4.5} a="start" s={12 * f} w={600} c={GRIS}>{v}</Tx></g>)}
        <Tx x={EPR.x1 + 5} y={EPR.haut - 8} a="start" s={12 * f} w={600} c={GRIS}>mL</Tx>
        {montreV && <line x1={EPR.x0 - 6} x2={EPR.x1 + 2} y1={yV(V)} y2={yV(V)} stroke={ORANGE} strokeWidth="2.2"/>}
        <Tx x={293} y={EPR.haut - 30} s={13 * f} c={montreV ? ORANGE : GRIS} w={montreV ? 700 : 600}>{montreV ? `O₂ : ${Math.round(V)} mL` : 'dioxygène'}</Tx>
        {/* thermomètre du bain (réglable si onT) */}
        <rect x={TH.x - 7} y={TH.y1 - 8} width="14" height={TH.y0 - TH.y1 + 14} rx="7" fill="#fff" stroke={VERRE} strokeWidth="1.8"/>
        <rect x={TH.x - 3.5} y={yT(T)} width="7" height={TH.y0 + 6 - yT(T)} rx="3.5" fill={ROUGE}/>
        <circle cx={TH.x} cy={TH.y0 + 14} r="10" fill={ROUGE} stroke={VERRE} strokeWidth="1.8"/>
        {[0, 20, 40, 60, 80].map(c => <line key={c} x1={TH.x - 12} x2={TH.x - 7} y1={yT(c)} y2={yT(c)} stroke={GRIS} strokeWidth="1.3"/>)}
        {[0, 40, 80].map(c => <Tx key={c} x={TH.x - 14} y={yT(c) + 4} a="end" s={11 * f} w={600} c={GRIS}>{c}</Tx>)}
        {onT && <g role="slider" tabIndex={0} aria-label="Température du bain" aria-valuemin={10} aria-valuemax={70} aria-valuenow={T} aria-valuetext={`${T} degrés Celsius`} className="ctl-poignee"
          onKeyDown={ev => { const i = M.LISTE_T.indexOf(T); const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -1 : 0; if (d) { ev.preventDefault(); onT(M.LISTE_T[Math.max(0, Math.min(M.LISTE_T.length - 1, i + d))]); } }}
          onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); reglerT(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) reglerT(ev); }}>
          <rect x={TH.x - 24} y={TH.y1 - 24} width="48" height={TH.y0 - TH.y1 + 44} fill="transparent"/>
          {invite && <circle className="ctl-pulse" cx={TH.x} cy={yT(T)} r="15" fill="none" stroke={ORANGE} strokeWidth="3"/>}
          <circle className="ctl-anneau" cx={TH.x} cy={yT(T)} r="9" fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
          <Tx x={TH.x} y={TH.y1 - 16} s={12 * f} c="#c2410c">↕ glisser</Tx>
        </g>}
        {montreV && <Tx x={300} y={404} s={14 * f}>t = {Math.round(t)} s</Tx>}
        <Tx x={ERL.cx} y={428} s={13 * f} c={GRIS} w={600}>{`bain à ${T}\u00a0°C`}</Tx>
        <Tx x={ERL.cx} y={404} s={13 * f} c={GRIS} w={600}>{type === 'sans' ? 'H₂O₂ seul' : type === 'fe' ? `H₂O₂ + ${fe} mL de Fe³⁺` : type === 'pt' ? `H₂O₂ + ${forme === 'fil' ? 'fil' : 'mousse'} de platine` : 'H₂O₂ + catalase'}</Tx>
      </svg>
    </div>);
}

// ---------- vu de près ----------
const ZC = { x: 170, y: 182, r: 146 };
const dansCercle = (x, y, m = 16) => Math.hypot(x - ZC.x, y - ZC.y) < ZC.r - m;
function centresDe(type, forme, poison) {
  if (type === 'fe') return [0, 1, 2, 3].map(i => ({ id: i, x: 110 + 120 * (i % 2) + 10 * rnd0(i), y: 130 + 100 * Math.floor(i / 2), libre: true, mobile: true, poison: false }));
  if (type === 'pt') {
    const n = forme === 'mousse' ? 9 : 4, x0 = ZC.x - (n - 1) * 13;
    const nP = Math.round(n * poison), bloques = new Set(Array.from({ length: nP }, (_, j) => Math.floor((j + 0.5) * n / Math.max(1, nP))));
    return Array.from({ length: n }, (_, i) => ({ id: i, x: x0 + i * 26, y: 268, libre: true, poison: bloques.has(i) }));
  }
  if (type === 'enz') return [{ id: 0, x: 170, y: 224, libre: true }];
  return [];
}
const LIM = { pt: 246, enz: 176 };
function initH2O2(n, type) {
  const yMax = LIM[type] || 300;
  return Array.from({ length: n }, (_, i) => {
    let x, y, j = 0; do { x = ZC.x - 125 + 250 * rnd0(i * 7 + j); y = ZC.y - 125 + (yMax - ZC.y + 120) * rnd0(i * 11 + j + 3); j++; } while (!dansCercle(x, y, 22) && j < 40);
    return { id: i, t: 'H2O2', x, y, vx: (rnd0(i + 5) - 0.5) * 50, vy: (rnd0(i + 9) - 0.5) * 50, a: 360 * rnd0(i), etat: 'libre' };
  });
}
// actif : la réaction se déroule (lecture en cours) ; reste : fraction de H₂O₂ restante ; k : constante (s⁻¹)
// Le composant est recréé (clé) quand le type de catalyseur, sa forme ou le poison changent.
export function VuDePres(props) { return <VuDePresInterne key={`${props.type}|${props.forme}|${props.poison}`} {...props}/>; }
const creerSim = (type, forme, poison) => ({ mol: initH2O2(12, type), cen: centresDe(type, forme, poison), id: 100, acc: 0, fe2: {} });
const instantane = s => ({ mol: s.mol, cen: s.cen.map(c => ({ ...c })), fe2: { ...s.fe2 } });
function VuDePresInterne({ type, k, reste = 1, actif = true, forme = 'fil', poison = 0, T = 20, pH = 7, etroit = false, titre = 'Vu de près' }) {
  const enzOk = type !== 'enz' || (M.activiteT(T) > 0.08 && M.activitePH(pH) > 0.08);
  const denat = type === 'enz' && M.activiteT(T) <= 0.08 && T > 40, deforme = type === 'enz' && !denat && M.activitePH(pH) <= 0.08;
  const [vue, setVue] = useState(() => instantane(creerSim(type, forme, poison)));
  const sim = useRef(null), entrees = useRef({ reste, actif, k, ok: enzOk });
  useEffect(() => { entrees.current = { reste, actif, k, ok: enzOk }; });
  useEffect(() => {
    if (reduitMouvement()) return undefined;
    sim.current = creerSim(type, forme, poison);
    let raf = 0, der = performance.now();
    const pas = now => {
      const dt = Math.min(0.05, (now - der) / 1000); der = now;
      const s = sim.current, E = entrees.current;
      const cible = Math.round(12 * E.reste);
      // déplacement
      s.mol = s.mol.map(m => {
        if (m.etat === 'va') {
          const dx = m.tx - m.x, dy = m.ty - m.y, L = Math.hypot(dx, dy);
          if (L < 3) return { ...m, x: m.tx, y: m.ty, etat: 'lie', tl: 0.7 };
          const v = Math.min(L, 140 * dt); return { ...m, x: m.x + dx / L * v, y: m.y + dy / L * v };
        }
        if (m.etat === 'lie') return { ...m, tl: m.tl - dt };
        let { x, y, vx, vy } = m; x += vx * dt; y += vy * dt;
        if (m.t === 'O2' && m.monte) { vy = -70; vx = 10 * Math.sin(now / 300 + m.id); }
        const lim = LIM[type] || 999;
        if (!dansCercle(x, y, 18) || y > lim) {
          if (m.t === 'O2' && m.monte) return null;
          const ax = x - ZC.x, ay = y - ZC.y, L = Math.hypot(ax, ay) || 1; vx = -Math.abs(vx) * Math.sign(ax) || -vx; vy = -Math.abs(vy) * Math.sign(ay) || -vy;
          x = ZC.x + ax / L * (ZC.r - 20); y = Math.min(lim - 1, ZC.y + ay / L * (ZC.r - 20));
        }
        return { ...m, x, y, vx, vy, a: m.a + dt * 30, vie: m.vie !== undefined ? m.vie - dt : undefined };
      }).filter(m => m && (m.vie === undefined || m.vie > 0));
      // fin d'une réaction : deux H₂O₂ liés au même centre → O₂ + 2 H₂O, centre libéré
      for (const c of s.cen) {
        const lies = s.mol.filter(m => m.centre === c.id && m.etat === 'lie' && m.tl <= 0);
        const tous = s.mol.filter(m => m.centre === c.id);
        if (tous.length === 2 && lies.length === 2) {
          s.mol = s.mol.filter(m => m.centre !== c.id);
          s.mol.push({ id: s.id++, t: 'O2', x: c.x, y: c.y - 16, vx: 0, vy: -70, a: 0, etat: 'libre', monte: type === 'pt' || type === 'enz', vie: 4 });
          s.mol.push({ id: s.id++, t: 'H2O', x: c.x - 18, y: c.y - 6, vx: -40, vy: -30, a: 0, etat: 'libre', vie: 3.5 });
          s.mol.push({ id: s.id++, t: 'H2O', x: c.x + 18, y: c.y - 6, vx: 40, vy: -30, a: 0, etat: 'libre', vie: 3.5 });
          c.libre = true; if (type === 'fe') s.fe2[c.id] = 0;
        } else if (type === 'fe' && tous.length && tous.every(m => m.etat === 'lie')) s.fe2[c.id] = 1;
      }
      // déclenchement : nombre moyen de réactions par seconde proportionnel à k et à la quantité restante
      const nLibres = s.mol.filter(m => m.t === 'H2O2' && m.etat === 'libre');
      if (E.actif && E.reste > 0.03 && E.ok && nLibres.length >= 2) {
        s.acc += dt * Math.min(3, 90 * E.k * E.reste);
        if (s.acc >= 1) {
          s.acc -= 1;
          const libres = s.cen.filter(c => c.libre && !c.poison);
          if (type === 'sans' || !libres.length) { /* rien, ou tous les centres occupés */ }
          else {
            const c = libres[Math.floor(Math.random() * libres.length)];
            const deux = nLibres.sort((u, v) => Math.hypot(u.x - c.x, u.y - c.y) - Math.hypot(v.x - c.x, v.y - c.y)).slice(0, 2).map(m => m.id);
            c.libre = false;
            s.mol = s.mol.map(m => (deux.includes(m.id) ? { ...m, etat: 'va', centre: c.id, tx: c.x + (m.id === deux[0] ? -11 : 11), ty: c.y - (type === 'pt' ? 18 : type === 'enz' ? 4 : 0) } : m));
          }
        }
      }
      // les centres mobiles (ions Fe³⁺) dérivent lentement ; les H₂O₂ consommés ne reviennent que si l'on relance
      for (const c of s.cen) if (c.mobile && c.libre) { c.x += Math.sin(now / 900 + c.id * 2) * 0.25; c.y += Math.cos(now / 1100 + c.id) * 0.25; }
      const nH = s.mol.filter(m => m.t === 'H2O2').length;
      if (E.reste > 0.98 && nH < 12) s.mol.push(...initH2O2(12 - nH, type).map(m => ({ ...m, id: s.id++ })));
      else if (nH > cible + 1 && !E.actif) { const l = s.mol.find(m => m.t === 'H2O2' && m.etat === 'libre'); if (l) s.mol = s.mol.filter(m => m !== l); }
      setVue(instantane(s));
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [type, forme, poison]);
  const s = vue, f = etroit ? 1.15 : 1;
  const enz = c => {
    const ferme = denat || deforme;
    return <g key="enz">
      <path d={ferme
        ? `M 70 ${c.y + 40} Q 60 ${c.y - 40} 120 ${c.y - 30} Q 150 ${c.y - 18} 170 ${c.y - 28} Q 190 ${c.y - 18} 220 ${c.y - 32} Q 282 ${c.y - 40} 272 ${c.y + 40} Q 170 ${c.y + 74} 70 ${c.y + 40} Z`
        : `M 70 ${c.y + 40} Q 60 ${c.y - 40} 120 ${c.y - 34} L 146 ${c.y - 34} Q 150 ${c.y + 14} 170 ${c.y + 14} Q 190 ${c.y + 14} 194 ${c.y - 34} L 220 ${c.y - 34} Q 282 ${c.y - 40} 272 ${c.y + 40} Q 170 ${c.y + 74} 70 ${c.y + 40} Z`}
        fill={denat ? '#a3a3a3' : '#86efac'} stroke={denat ? '#525252' : ENZ} strokeWidth="2.4"/>
      {!ferme && <Tx x={170} y={c.y + 38} s={12.5 * f} c="#14532d" w={700}>site actif</Tx>}
      <Tx x={170} y={c.y + 58} s={13 * f} c={denat ? '#404040' : '#14532d'}>{denat ? 'enzyme dénaturée' : deforme ? 'site actif déformé (pH)' : 'catalase'}</Tx>
    </g>;
  };
  return (
    <div>
      <svg viewBox="0 0 340 340" style={{ ...cadre, maxWidth: 360 }} role="img" aria-label={`Vu de près : ${type === 'fe' ? 'des ions fer(III) dissous réagissent avec le peroxyde d’hydrogène, passent par l’état Fe²⁺ puis redeviennent Fe³⁺' : type === 'pt' ? 'des molécules de peroxyde d’hydrogène se fixent sur les sites de la surface du platine, réagissent et le dioxygène se détache' + (poison > 0 ? ' ; des atomes de soufre bloquent une partie des sites' : '') : type === 'enz' ? (denat ? 'l’enzyme est dénaturée, son site actif est déformé : plus de réaction' : 'les molécules de peroxyde d’hydrogène entrent dans le site actif de la catalase et en ressortent transformées') : 'des molécules de peroxyde d’hydrogène s’agitent sans presque jamais réagir'}.`}>
        <defs><clipPath id={`ctl-zc-${type}`}><circle cx={ZC.x} cy={ZC.y} r={ZC.r}/></clipPath></defs>
        <circle cx={ZC.x} cy={ZC.y} r={ZC.r} fill={type === 'fe' ? '#fff7ed' : '#f0f9ff'} stroke={VERRE} strokeWidth="2.4"/>
        <g clipPath={`url(#ctl-zc-${type})`}>
          {type === 'pt' && <rect x={0} y={280} width={340} height={80} fill="#cbd5e1"/>}
          {type === 'pt' && s.cen.map(c => <g key={c.id}>
            <circle cx={c.x} cy={c.y + 12} r="13" fill={PT} stroke="#64748b" strokeWidth="1.4"/>
            {c.poison && <g><circle cx={c.x} cy={c.y - 2} r="10" fill={SOUFRE} stroke="#a16207" strokeWidth="1.4"/><text x={c.x} y={c.y + 2.5} textAnchor="middle" fontSize="11" fontWeight="800" fill="#713f12">S</text></g>}
          </g>)}
          {type === 'pt' && Array.from({ length: 12 }, (_, i) => <circle key={`b${i}`} cx={i * 30 + 10} cy={310} r="13" fill="#b8c2cf" stroke="#94a3b8"/>)}
          {type === 'enz' && s.cen.map(enz)}
          {s.mol.map(m => {
            const C = m.t === 'H2O2' ? MolH2O2 : m.t === 'O2' ? MolO2 : MolH2O;
            return <C key={m.id} x={m.x} y={m.y} a={m.etat === 'libre' ? m.a : 0}/>;
          })}
          {type === 'fe' && s.cen.map(c => <IonFe key={c.id} x={c.x} y={c.y + (c.libre ? 0 : 14)} deux={!!s.fe2[c.id]}/>)}
        </g>
        <Tx x={ZC.x} y={22} s={14 * f} c={GRIS}>{titre}</Tx>
        {type === 'pt' && <Tx x={ZC.x} y={ZC.y + ZC.r - 14} s={12.5 * f} c="#334155">surface du platine</Tx>}
      </svg>
    </div>);
}
export const LegendeVuDePres = ({ type }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', justifyContent: 'center', fontSize: 13.5, color: KIT.txt, marginTop: 6 }}>
    <span><svg width="34" height="18" viewBox="-17 -9 34 18" aria-hidden="true"><MolH2O2 x={0} y={0}/></svg> H₂O₂</span>
    <span><svg width="26" height="18" viewBox="-13 -9 26 18" aria-hidden="true"><MolO2 x={0} y={0}/></svg> O₂</span>
    <span><svg width="26" height="20" viewBox="-13 -8 26 20" aria-hidden="true"><MolH2O x={0} y={0}/></svg> H₂O</span>
    {type === 'fe' && <span><svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true"><IonFe x={0} y={0} s={0.85}/></svg> Fe³⁺ <svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true"><IonFe x={0} y={0} s={0.85} deux/></svg> Fe²⁺</span>}
    {type === 'pt' && <span><svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true"><circle r="9" fill={SOUFRE} stroke="#a16207"/></svg> soufre (poison)</span>}
  </div>);

// ---------- graphe V(O₂) = f(t) ----------
const GX = { x0: 56, x1: 452, y0: 210, y1: 26 }, TMAX = 300;
const gx = t => GX.x0 + (GX.x1 - GX.x0) * t / TMAX, gy = V => GX.y0 - (GX.y0 - GX.y1) * V / 70;
const courbe = (k, tFin) => Array.from({ length: 61 }, (_, i) => { const t = Math.min(tFin, i * TMAX / 60); return `${i ? 'L' : 'M'} ${gx(t).toFixed(1)} ${gy(M.volumeO2(k, t)).toFixed(1)}`; }).join(' ');
// essais : [{ k, nom, couleur }] (anciens, en pointillés) ; actuel : { k, t, nom, couleur }
export function GrapheO2({ essais = [], actuel, etroit = false, titre = 'Volume de dioxygène recueilli' }) {
  const f = etroit ? 1.3 : 1;
  return (
    <div>
      <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>
      <svg viewBox="0 0 480 250" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`Graphique du volume de dioxygène en fonction du temps, de 0 à 300 s ; essai en cours : ${actuel ? `${actuel.nom}, ${Math.round(M.volumeO2(actuel.k, actuel.t))} mL à ${Math.round(actuel.t)} s` : 'aucun'}.`}>
        {[0, 20, 40, 60].map(v => <g key={v}><line x1={GX.x0} x2={GX.x1} y1={gy(v)} y2={gy(v)} stroke="#e2e8f0"/><Tx x={GX.x0 - 6} y={gy(v) + 5} a="end" s={13 * f} w={600} c={GRIS}>{v}</Tx></g>)}
        {[0, 100, 200, 300].map(t => <Tx key={t} x={gx(t)} y={GX.y0 + 20} s={13 * f} w={600} c={GRIS}>{t}</Tx>)}
        <line x1={GX.x0} x2={GX.x1} y1={GX.y0} y2={GX.y0} stroke={GRIS} strokeWidth="1.6"/><line x1={GX.x0} x2={GX.x0} y1={GX.y0} y2={GX.y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={GX.x1} y={GX.y0 + 38} a="end" s={13 * f} w={600} c={GRIS}>t (s)</Tx>
        <Tx x={GX.x0 + 6} y={GX.y1 - 10} a="start" s={13 * f} w={600} c={GRIS}>V(O₂) (mL)</Tx>
        <line x1={GX.x0} x2={GX.x1} y1={gy(M.VO2max())} y2={gy(M.VO2max())} stroke={GRIS} strokeDasharray="2 4"/>
        {essais.map((e, i) => <path key={i} d={courbe(e.k, TMAX)} fill="none" stroke={e.couleur} strokeWidth="2.2" strokeDasharray="6 5" opacity=".85"/>)}
        {actuel && <path d={courbe(actuel.k, actuel.t)} fill="none" stroke={actuel.couleur} strokeWidth="3.4" strokeLinecap="round"/>}
        {actuel && <circle cx={gx(actuel.t)} cy={gy(M.volumeO2(actuel.k, actuel.t))} r="5" fill={actuel.couleur}/>}
      </svg>
      {(essais.length > 0 || actuel) && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: 13, color: KIT.txt, margin: '4px 6px 0' }}>
        {actuel && <span><span style={{ display: 'inline-block', width: 18, height: 3, background: actuel.couleur, verticalAlign: 'middle', marginRight: 4 }}/>{actuel.nom} (en cours)</span>}
        {essais.map((e, i) => <span key={i}><span style={{ display: 'inline-block', width: 18, borderTop: `3px dashed ${e.couleur}`, verticalAlign: 'middle', marginRight: 4 }}/>{e.nom}</span>)}
      </div>}
    </div>);
}

// ---------- profil énergétique ----------
// avec : tracer le chemin catalysé ; carte : version réduite pour la fiche
export function SvgProfil({ avec = true, carte = false, etroit = false }) {
  const W = carte ? 300 : 460, H = carte ? 210 : 270, x0 = carte ? 34 : 50, x1 = W - 12, base = H - 22;
  const yR = base - (carte ? 70 : 92), yP = base - (carte ? 22 : 30), A1 = carte ? 128 : 166, A2 = 0.42 * A1;
  const s = (carte ? 13 : 14) * (etroit && !carte ? 1.2 : 1);
  const xm = x0 + (x1 - x0) * 0.5, w1 = (x1 - x0) * 0.17, d = w1 * 0.75, w2 = w1 * 0.42;
  const fond = x => yR + (yP - yR) / (1 + Math.exp(-(x - xm) / (w1 * 0.45)));
  const rouge = x => fond(x) - A1 * Math.exp(-(((x - xm) / w1) ** 2));
  const vert = x => fond(x) - A2 * (Math.exp(-(((x - xm + d) / w2) ** 2)) + 0.85 * Math.exp(-(((x - xm - d) / w2) ** 2))) + 0.18 * A2 * Math.exp(-(((x - xm) / (w2 * 0.6)) ** 2));
  const trace = fn => Array.from({ length: 121 }, (_, i) => { const x = x0 + 6 + (x1 - x0 - 6) * i / 120; return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${fn(x).toFixed(1)}`; }).join(' ');
  const xg = xm - d;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label={`Profil énergétique : énergie en fonction de l’avancement. Sans catalyseur, une seule bosse haute (énergie d’activation élevée)${avec ? ' ; avec catalyseur, un autre chemin à deux bosses plus basses, qui part des mêmes réactifs et arrive aux mêmes produits' : ''}.`}>
      <line x1={x0} x2={x0} y1={base} y2={12} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x1} y1={base} y2={base} stroke={GRIS} strokeWidth="1.6"/>
      <Tx x={x0 - 6} y={24} a="end" s={s} w={600} c={GRIS}>E</Tx>
      <Tx x={x1} y={H - 5} a="end" s={s} w={600} c={GRIS}>avancement</Tx>
      <line x1={x0} x2={xm + w1 * 1.2} y1={yR} y2={yR} stroke="#cbd5e1" strokeDasharray="2 4"/>
      <path d={trace(rouge)} fill="none" stroke={ROUGE} strokeWidth="3"/>
      {avec && <path d={trace(vert)} fill="none" stroke={VERT} strokeWidth="3"/>}
      <Tx x={x0 + 8} y={yR - 8} a="start" s={s} w={600}>réactifs</Tx>
      <Tx x={x1} y={yP + 20} a="end" s={s} w={600}>produits</Tx>
      <line x1={xm} x2={xm} y1={yR} y2={rouge(xm) + 3} stroke={ROUGE} strokeWidth="1.8" strokeDasharray="4 3"/>
      <Tx x={xm + 7} y={(yR + rouge(xm)) / 2 - 8} a="start" s={s} c={ROUGE}>E<Sub>a</Sub><Up/> sans</Tx>
      {avec && <><line x1={xg} x2={xg} y1={yR} y2={vert(xg) + 3} stroke={VERT} strokeWidth="1.8" strokeDasharray="4 3"/>
        <Tx x={xg} y={yR + 20} s={s} c={VERT}>E<Sub>a</Sub><Up/> avec</Tx></>}
      {!carte && <g><line x1={x0 + 14} x2={x0 + 36} y1={30} y2={30} stroke={ROUGE} strokeWidth="3"/><Tx x={x0 + 42} y={35} a="start" s={s * 0.93} w={600} c={INK}>sans catalyseur</Tx>
        {avec && <><line x1={x0 + 14} x2={x0 + 36} y1={52} y2={52} stroke={VERT} strokeWidth="3"/><Tx x={x0 + 42} y={57} a="start" s={s * 0.93} w={600} c={INK}>avec catalyseur</Tx></>}</g>}
    </svg>);
}

// ---------- hydrogénation d'une huile (autoclave) ----------
export function SvgAutoclave({ etroit = false }) {
  const s = etroit ? 1.2 : 1;
  return (
    <svg viewBox="0 0 440 290" style={{ ...cadre, maxWidth: 460 }} role="img" aria-label="Réacteur d’hydrogénation : huile liquide, bulles de dihydrogène et grains de nickel solide en suspension, agitateur.">
      <rect x="120" y="40" width="200" height="220" rx="26" fill="#f1f5f9" stroke={VERRE} strokeWidth="2.4"/>
      <rect x="124" y="104" width="192" height="152" rx="22" fill="#fde68a"/>
      <line x1="220" x2="220" y1="10" y2="210" stroke="#334155" strokeWidth="4"/>
      <path d="M 188 210 L 252 210 M 188 200 L 188 220 M 252 200 L 252 220" stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={136 + 168 * rnd0(i + 3)} cy={118 + 128 * rnd0(i + 50)} r={2.4} fill="#1f2937"/>)}
      {Array.from({ length: 12 }, (_, i) => <circle key={`h${i}`} cx={140 + 160 * rnd0(i + 80)} cy={120 + 120 * rnd0(i + 120)} r={4.5} fill="#fff" stroke="#7dd3fc" strokeWidth="1.2"/>)}
      <path d="M 60 250 L 100 250 Q 110 250 110 240 L 110 236 L 140 236" fill="none" stroke={VERRE} strokeWidth="4"/>
      <Tx x={20} y={274} a="start" s={13 * s} c={BLEU}>H₂ gazeux</Tx>
      <Fl x1={340} y1={150} x2={300} y2={150} c={GRIS}/><Tx x={346} y={146} a="start" s={13 * s}>huile</Tx><Tx x={346} y={163} a="start" s={13 * s} c={GRIS} w={600}>liquide</Tx>
      <Fl x1={340} y1={212} x2={286} y2={200} c={GRIS}/><Tx x={346} y={208} a="start" s={13 * s}>nickel</Tx><Tx x={346} y={225} a="start" s={13 * s} c={GRIS} w={600}>solide, en grains</Tx>
      <Tx x={220} y={282} s={13 * s} c={GRIS} w={600}>vers 150 °C, sous quelques bar</Tx>
    </svg>);
}

// ---------- catalyse hétérogène : trois étapes ----------
const Surf = ({ x, y, n = 5, d = 24 }) => <g>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x + i * d} cy={y} r="11" fill={PT} stroke="#64748b" strokeWidth="1.2"/>)}</g>;
export function SvgEtapesSurface({ carte = false, etroit = false, ordre = true }) {
  const W = carte ? 300 : 480, s = (carte ? 12.5 : 14) * (etroit && !carte ? 1.2 : 1), pw = W / 3;
  const panneaux = [
    ['adsorption', p => <><MolH2O2 x={p + pw / 2} y={60} a={0}/><Fl x1={p + pw / 2} y1={74} x2={p + pw / 2} y2={96} c={BLEU}/></>],
    ['réaction en surface', p => <><MolH2O2 x={p + pw / 2} y={104} a={0}/><circle cx={p + pw / 2} cy={104} r="20" fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeDasharray="4 3"/></>],
    ['désorption', p => <><MolO2 x={p + pw / 2} y={58}/><Fl x1={p + pw / 2} y1={96} x2={p + pw / 2} y2={72} c={VERT}/><MolH2O x={p + pw / 2 - 30} y={92}/><MolH2O x={p + pw / 2 + 30} y={92}/></>],
  ];
  const H = carte ? 168 : 180;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="Catalyse hétérogène en trois étapes : les réactifs se fixent sur la surface du solide (adsorption), réagissent sur la surface, puis les produits s’en détachent (désorption) et le site redevient libre.">
      {panneaux.map(([nom, dessin], i) => {
        const p = i * pw;
        return <g key={nom}>
          {i > 0 && <line x1={p} x2={p} y1={22} y2={H - 30} stroke="#e2e8f0" strokeWidth="1.5"/>}
          <Tx x={p + pw / 2} y={20} s={s} c={BLEU}>{ordre ? `${i + 1}. ${nom}` : nom}</Tx>
          {dessin(p)}
          {carte ? <Surf x={p + pw / 2 - 33} y={128} n={4} d={22}/> : <Surf x={p + pw / 2 - 48} y={128} n={5}/>}
          {i < 2 && <Fl x1={p + pw - 11} y1={84} x2={p + pw + 11} y2={84} c={GRIS} w={2.2} t={8}/>}
        </g>;
      })}
      <Tx x={W / 2} y={H - 4} s={s * 0.92} c={GRIS} w={600}>surface du solide (catalyseur)</Tx>
    </svg>);
}

// ---------- surface : bloc, poudre, support poreux ----------
export function SvgSurfaces({ etroit = false }) {
  const s = etroit ? 1.2 : 1;
  const nAt = [12, 40, 70];
  return (
    <svg viewBox="0 0 480 250" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Même masse de métal sous trois formes : un bloc (peu d’atomes en surface), une poudre fine (beaucoup plus), et de petits grains déposés dans un support poreux (le plus grand nombre d’atomes accessibles).">
      {/* bloc */}
      <rect x="40" y="44" width="80" height="80" rx="6" fill="#94a3b8" stroke="#475569" strokeWidth="2"/>
      {/* poudre */}
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={198 + 84 * rnd0(i + 4)} cy={52 + 72 * rnd0(i + 31)} r={5 + 3 * rnd0(i + 8)} fill="#94a3b8" stroke="#475569" strokeWidth="1.2"/>)}
      {/* support poreux */}
      <rect x="352" y="38" width="96" height="92" rx="14" fill="#f5f5f4" stroke="#78716c" strokeWidth="2"/>
      {[[372, 58, 18, 10], [404, 70, 22, 12], [380, 100, 26, 9], [428, 106, 12, 14], [420, 52, 14, 8]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke="#a8a29e"/>)}
      {Array.from({ length: 30 }, (_, i) => <circle key={`g${i}`} cx={362 + 78 * rnd0(i + 61)} cy={46 + 78 * rnd0(i + 77)} r="2.6" fill="#475569"/>)}
      {[['un bloc', 80], ['une poudre fine', 240], ['un support poreux', 400]].map(([t, x], i) => <g key={t}>
        <Tx x={x} y={156} s={14 * s}>{t}</Tx>
        <Tx x={x} y={194} s={13 * s} c={GRIS} w={600}>atomes accessibles :</Tx>
        <Tx x={x} y={214} s={14 * s} c={ORANGE}>{['peu', 'beaucoup', 'énormément'][i]}</Tx>
        <rect x={x - 40} y={224} width={80 * nAt[i] / 70} height="8" rx="4" fill={ORANGE} opacity=".8"/>
      </g>)}
    </svg>);
}

// ---------- empoisonnement ----------
export function SvgPoison({ carte = false, etroit = false }) {
  const W = carte ? 300 : 460, H = carte ? 150 : 176, s = (carte ? 12.5 : 14) * (etroit && !carte ? 1.2 : 1), half = W / 2;
  const sites = (x0, poison) => Array.from({ length: 6 }, (_, i) => {
    const x = x0 + i * (carte ? 20 : 30), bloque = poison && [0, 2, 3, 5].includes(i);
    return <g key={i}><circle cx={x} cy={H - 52} r={carte ? 9 : 12} fill={PT} stroke="#64748b"/>
      {bloque ? <g><circle cx={x} cy={H - 68 - (carte ? 0 : 3)} r={carte ? 7.5 : 9.5} fill={SOUFRE} stroke="#a16207"/><text x={x} y={H - 64 - (carte ? 0 : 3)} textAnchor="middle" fontSize={carte ? 9 : 11} fontWeight="800" fill="#713f12">S</text></g>
        : <circle cx={x} cy={H - 70} r="3" fill={VERT}/>}
    </g>;
  });
  const dx = carte ? 50 : 70;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="Empoisonnement : à gauche, une surface dont tous les sites sont libres ; à droite, des atomes de soufre restent fixés sur quatre sites sur six, qui ne servent plus.">
      <Tx x={half / 2} y={22} s={s} c={VERT}>surface saine</Tx>
      <Tx x={half + half / 2} y={22} s={s} c="#a16207">surface empoisonnée</Tx>
      <line x1={half} x2={half} y1={30} y2={H - 30} stroke="#e2e8f0" strokeWidth="1.5"/>
      {sites(half / 2 - dx, false)}{sites(half + half / 2 - dx, true)}
      <Tx x={half / 2} y={H - 14} s={s * 0.95} c={GRIS} w={600}>6 sites libres</Tx>
      <Tx x={half + half / 2} y={H - 14} s={s * 0.95} c={GRIS} w={600}>2 sites libres sur 6</Tx>
    </svg>);
}

// ---------- hydrogénation sur nickel : addition syn ----------
const H_ = ({ x, y }) => <g><circle cx={x} cy={y} r="7" fill={C_H} stroke="#64748b" strokeWidth="1.2"/><text x={x} y={y + 3.5} textAnchor="middle" fontSize="9" fontWeight="800" fill={INK}>H</text></g>;
const C_ = ({ x, y }) => <g><circle cx={x} cy={y} r="10" fill="#334155"/><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">C</text></g>;
export function SvgSyn({ etroit = false }) {
  const s = etroit ? 1.2 : 1, Ni = (x0, y) => <g>{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={x0 + i * 26} cy={y} r="12" fill="#a1a1aa" stroke="#52525b" strokeWidth="1.2"/>)}</g>;
  const subst = (x, y, sx) => <g><line x1={x} y1={y} x2={x + sx * 22} y2={y - 26} stroke="#334155" strokeWidth="3"/><line x1={x} y1={y} x2={x + sx * 4} y2={y - 34} stroke="#334155" strokeWidth="3"/>
    <Tx x={x + sx * 30} y={y - 30} s={12.5 * s} a={sx < 0 ? 'end' : 'start'} c="#334155">R</Tx><Tx x={x + sx * 6} y={y - 40} s={12.5 * s} c="#334155">R</Tx></g>;
  return (
    <svg viewBox="0 0 480 262" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Hydrogénation d’un alcène sur du nickel, vue de côté. À gauche : l’alcène est couché sur la surface, ses substituants R relevés vers le haut ; les atomes d’hydrogène sont fixés sur le nickel, en dessous. À droite : les deux atomes d’hydrogène se sont liés aux deux carbones par la face tournée vers le métal, puis l’alcane formé quitte la surface.">
      <Tx x={120} y={206} s={14 * s} c={BLEU}>1. alcène et H fixés</Tx>
      <Tx x={360} y={206} s={14 * s} c={BLEU}>2. les deux H ajoutés</Tx>
      <line x1={240} x2={240} y1={40} y2={212} stroke="#e2e8f0" strokeWidth="1.5"/>
      {/* gauche */}
      {subst(100, 112, -1)}{subst(140, 112, 1)}
      <line x1={100} y1={108} x2={140} y2={108} stroke="#334155" strokeWidth="3"/><line x1={100} y1={116} x2={140} y2={116} stroke="#334155" strokeWidth="3"/>
      <C_ x={100} y={112}/><C_ x={140} y={112}/>
      <line x1={100} x2={100} y1={124} y2={150} stroke={GRIS} strokeDasharray="3 3"/><line x1={140} x2={140} y1={124} y2={150} stroke={GRIS} strokeDasharray="3 3"/>
      <H_ x={60} y={152}/><H_ x={180} y={152}/>
      {Ni(42, 172)}
      {/* droite */}
      {subst(340, 104, -1)}{subst(380, 104, 1)}
      <line x1={340} y1={104} x2={380} y2={104} stroke="#334155" strokeWidth="3"/>
      <line x1={340} x2={340} y1={104} y2={132} stroke="#334155" strokeWidth="3"/><line x1={380} x2={380} y1={104} y2={132} stroke="#334155" strokeWidth="3"/>
      <C_ x={340} y={104}/><C_ x={380} y={104}/><H_ x={340} y={136}/><H_ x={380} y={136}/>
      <Fl x1={448} y1={110} x2={466} y2={80} c={VERT}/><Tx x={462} y={128} s={12 * s} c={VERT}>part</Tx>
      {Ni(282, 172)}
      <Tx x={240} y={234} s={13 * s} c={GRIS} w={600}>nickel (surface du catalyseur)</Tx>
      <Tx x={240} y={254} s={12.5 * s} c={GRIS} w={600}>R : groupe d’atomes lié au carbone</Tx>
    </svg>);
}

// ---------- site actif d'une enzyme ----------
export function SvgSiteActif({ carte = false, etroit = false }) {
  const W = carte ? 300 : 460, H = carte ? 190 : 240, s = (carte ? 12.5 : 14) * (etroit && !carte ? 1.2 : 1), k = carte ? 0.66 : 1, ox = carte ? 2 : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="Site actif d’une enzyme : le substrat a une forme complémentaire de la cavité ; il y est maintenu par des liaisons hydrogène et par une attraction entre charges opposées (interaction électrostatique), sans liaison covalente définitive.">
      <g transform={`translate(${ox} ${carte ? 4 : 0}) scale(${k})`}>
        <path d="M 40 230 Q 20 90 120 70 L 170 70 Q 176 150 230 150 Q 284 150 290 70 L 340 70 Q 440 90 420 230 Z" fill="#bbf7d0" stroke={ENZ} strokeWidth="3"/>
        {/* substrat */}
        <path d="M 196 60 L 264 60 Q 280 60 278 80 L 268 128 Q 262 140 230 140 Q 198 140 192 128 L 182 80 Q 180 60 196 60 Z" fill="#fde68a" stroke="#b45309" strokeWidth="2.4"/>
        <text x="230" y="102" textAnchor="middle" fontSize="16" fontWeight="800" fill="#78350f">substrat</text>
        {/* liaison hydrogène */}
        <circle cx="198" cy="114" r="9" fill={C_O}/><text x="198" y="118.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">O</text>
        <circle cx="140" cy="128" r="9" fill={BLEU}/><text x="140" y="132.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">N</text>
        <line x1="148" y1="125" x2="160" y2="121" stroke="#334155" strokeWidth="2.4"/>
        <circle cx="165" cy="120" r="6" fill={C_H} stroke="#64748b" strokeWidth="1.2"/><text x="165" y="123.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={INK}>H</text>
        <line x1="172" y1="118.5" x2="188" y2="115.5" stroke={BLEU} strokeWidth="2.6" strokeDasharray="3 3"/>
        {/* interaction électrostatique */}
        <circle cx="268" cy="114" r="10" fill="#fecaca" stroke={ROUGE} strokeWidth="1.8"/><text x="268" y="119" textAnchor="middle" fontSize="15" fontWeight="800" fill={ROUGE}>−</text>
        <circle cx="300" cy="124" r="10" fill="#bfdbfe" stroke={BLEU} strokeWidth="1.8"/><text x="300" y="129" textAnchor="middle" fontSize="15" fontWeight="800" fill={BLEU}>+</text>
        <line x1="278" y1="117" x2="290" y2="121" stroke={ORANGE} strokeWidth="2.6" strokeDasharray="3 3"/>
      </g>
      {carte
        ? <><Tx x={W / 2} y={H - 8} s={s} c="#14532d">enzyme</Tx><Tx x={8} y={H - 34} a="start" s={s * 0.95} c={BLEU}>liaison H</Tx><Tx x={W - 8} y={H - 34} a="end" s={s * 0.95} c={ORANGE}>+ … −</Tx></>
        : <><Tx x={230} y={212} s={s} c="#14532d">enzyme (protéine)</Tx>
          <Fl x1={70} y1={40} x2={176} y2={110} c={BLEU} w={1.8}/><Tx x={14} y={32} a="start" s={s} c={BLEU}>liaison hydrogène</Tx>
          <Fl x1={400} y1={40} x2={290} y2={116} c={ORANGE} w={1.8}/><Tx x={446} y={32} a="end" s={s} c={ORANGE}>attraction + … −</Tx></>}
    </svg>);
}

// ---------- activité d'une enzyme selon T ----------
export function SvgActiviteT({ carte = false, etroit = false, Tmarque }) {
  const W = carte ? 300 : 460, H = carte ? 180 : 240, s = (carte ? 12.5 : 14) * (etroit && !carte ? 1.25 : 1);
  const x0 = carte ? 36 : 50, x1 = W - 16, y0 = H - 34, y1 = 24, X = T => x0 + (x1 - x0) * (T - 0) / 80, Y = a => y0 - (y0 - y1) * a;
  const d = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'} ${X(i).toFixed(1)} ${Y(M.activiteT(i)).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label={`Activité de la catalase selon la température : elle augmente jusqu’à un maximum vers ${M.T_OPTIMUM} °C, puis chute brutalement et devient presque nulle vers 60 °C.`}>
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
      {[0, 20, 40, 60, 80].map(T => <Tx key={T} x={X(T)} y={y0 + 18} s={s} w={600} c={GRIS}>{T}</Tx>)}
      <Tx x={x1} y={y0 - 8} a="end" s={s} w={600} c={GRIS}>T (°C)</Tx>
      <Tx x={x0 + (carte ? 6 : 40)} y={y1 - 6} a="start" s={s} w={600} c={GRIS}>activité</Tx>
      <path d={d} fill="none" stroke={ENZ} strokeWidth="3.2"/>
      {!carte && <><line x1={X(M.T_OPTIMUM)} x2={X(M.T_OPTIMUM)} y1={Y(1)} y2={y0} stroke={ENZ} strokeDasharray="4 4"/><Tx x={X(M.T_OPTIMUM) - 6} y={Y(1) - 8} a="end" s={s} c={ENZ}>optimum</Tx>
        <Tx x={X(64)} y={Y(0.5)} s={s} c="#525252">dénaturation</Tx></>}
      {carte && <Tx x={X(62)} y={Y(0.55)} s={s} c="#525252">dénaturée</Tx>}
      {Tmarque !== undefined && <circle cx={X(Tmarque)} cy={Y(M.activiteT(Tmarque))} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ---------- efficacité : un catalyseur, beaucoup de cycles ----------
export function SvgCycles({ carte = false, etroit = false }) {
  const W = carte ? 300 : 460, H = carte ? 160 : 200, s = (carte ? 12.5 : 14) * (etroit && !carte ? 1.2 : 1), cx = carte ? 92 : 140, cy = H / 2 + (carte ? 0 : 6), r = carte ? 40 : 54;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="Un même catalyseur fait de nombreux cycles : à chaque tour, il transforme les réactifs en produit et se retrouve intact. Le nombre de cycles est la quantité de produit divisée par la quantité de catalyseur.">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={VERT} strokeWidth="3"/>
      <Fl x1={cx + r * Math.cos(-1.9)} y1={cy + r * Math.sin(-1.9)} x2={cx + r * Math.cos(-1.45)} y2={cy + r * Math.sin(-1.45)} c={VERT}/>
      <Fl x1={cx + r * Math.cos(1.25)} y1={cy + r * Math.sin(1.25)} x2={cx + r * Math.cos(1.7)} y2={cy + r * Math.sin(1.7)} c={VERT}/>
      <circle cx={cx} cy={cy} r={carte ? 18 : 22} fill="#fef3c7" stroke="#b45309" strokeWidth="2"/>
      <Tx x={cx} y={cy + 5} s={s} c="#78350f">cat.</Tx>
      <Fl x1={cx - r - (carte ? 50 : 64)} y1={cy} x2={cx - r - 3} y2={cy} c={BLEU}/>
      <Tx x={cx - r - (carte ? 50 : 64)} y={cy - 10} a="start" s={s} c={BLEU}>réactifs</Tx>
      <Fl x1={cx + r + 3} y1={cy} x2={cx + r + (carte ? 30 : 40)} y2={cy} c={VERT}/>
      <Tx x={cx + r + 4} y={cy + 22} a="start" s={s} c={VERT}>produit</Tx>
      {carte
        ? <FormuleSvg x={W - 8} y={cy - 40} a="end" s={13} w={700} parts={['TON = ', { h: 'n(produit)', b: 'n(cat.)' }]}/>
        : <><FormuleSvg x={W - 12} y={cy + 4} a="end" s={14.5} w={700} parts={['TON = ', { h: 'n(produit)', b: 'n(catalyseur)' }]}/>
          <Tx x={W - 12} y={cy + 50} a="end" s={13} c={GRIS} w={600}>nombre de cycles (sans unité)</Tx></>}
    </svg>);
}

// ---------- recycler un catalyseur hétérogène ----------
export function SvgRecyclage({ etroit = false }) {
  const s = etroit ? 1.2 : 1;
  return (
    <svg viewBox="0 0 470 236" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Recyclage d’un catalyseur solide : après la réaction, on filtre ; le produit passe, le catalyseur reste sur le filtre et repart dans le lot suivant.">
      <rect x="20" y="50" width="100" height="110" rx="16" fill="#f1f5f9" stroke={VERRE} strokeWidth="2.2"/>
      <rect x="23" y="80" width="94" height="77" rx="12" fill="#e0f2fe"/>
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={32 + 76 * rnd0(i + 2)} cy={92 + 58 * rnd0(i + 19)} r="2.6" fill="#1f2937"/>)}
      <Tx x={70} y={38} s={14 * s}>réacteur</Tx>
      <Fl x1={130} y1={104} x2={176} y2={104} c={GRIS}/>
      <path d="M 190 70 L 290 70 L 250 126 L 230 126 Z" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
      <path d="M 196 74 L 284 74 L 250 122 L 230 122 Z" fill="#f8fafc" stroke="#cbd5e1"/>
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={224 + 32 * rnd0(i + 44)} cy={104 + 14 * rnd0(i + 9)} r="2.6" fill="#1f2937"/>)}
      <line x1="240" x2="240" y1="126" y2="146" stroke={VERRE} strokeWidth="3"/>
      <Tx x={240} y={56} s={14 * s}>filtration</Tx>
      <Fl x1={240} y1={150} x2={240} y2={174} c={BLEU}/><Tx x={250} y={170} a="start" s={13.5 * s} c={BLEU}>produit</Tx>
      <path d="M 284 100 L 380 100 Q 420 100 420 140 L 420 170 Q 420 200 380 200 L 110 200 Q 70 200 70 176 L 70 170" fill="none" stroke={VERT} strokeWidth="2.4" strokeDasharray="6 4"/>
      <Fl x1={70} y1={180} x2={70} y2={164} c={VERT}/>
      <Tx x={462} y={60} a="end" s={13.5 * s} c={VERT}>le catalyseur reste</Tx><Tx x={462} y={78} a="end" s={13.5 * s} c={VERT}>sur le filtre</Tx>
      <Tx x={245} y={226} s={13.5 * s} c={VERT}>et repart dans le lot suivant</Tx>
    </svg>);
}

// ---------- types de catalyse (carte) ----------
export function SvgTypes() {
  const s = 12.5;
  return (
    <svg viewBox="0 0 300 168" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Trois types de catalyse : homogène, le catalyseur est dissous dans la même phase que les réactifs ; hétérogène, le catalyseur est un solide dans une autre phase ; enzymatique, le catalyseur est une enzyme, une protéine.">
      {[0, 1, 2].map(i => <rect key={i} x={8 + i * 98} y={30} width={90} height={92} rx="10" fill="#f8fafc" stroke="#cbd5e1"/>)}
      <Tx x={53} y={22} s={s} c={BLEU}>homogène</Tx><Tx x={151} y={22} s={s} c={BLEU}>hétérogène</Tx><Tx x={249} y={22} s={s} c={BLEU}>enzymatique</Tx>
      <rect x={16} y={52} width={74} height={62} rx="6" fill="#ffedd5"/>
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={24 + 58 * rnd0(i + 3)} cy={60 + 46 * rnd0(i + 13)} r="4" fill={i < 3 ? FER : '#94a3b8'}/>)}
      <rect x={114} y={52} width={74} height={62} rx="6" fill="#e0f2fe"/>
      <rect x={118} y={102} width={66} height={10} rx="3" fill="#64748b"/>
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={124 + 54 * rnd0(i + 30)} cy={62 + 30 * rnd0(i + 40)} r="4" fill="#94a3b8"/>)}
      <path d="M 218 104 Q 210 60 236 58 L 244 58 Q 246 76 254 76 Q 262 76 264 58 L 272 58 Q 292 64 284 104 Z" fill="#bbf7d0" stroke={ENZ} strokeWidth="2"/>
      <circle cx={254} cy={68} r="5" fill="#fde68a" stroke="#b45309"/>
      <Tx x={53} y={140} s={s * 0.95} c={GRIS} w={600}>même phase</Tx>
      <Tx x={151} y={140} s={s * 0.95} c={GRIS} w={600}>solide à part</Tx>
      <Tx x={249} y={140} s={s * 0.95} c={GRIS} w={600}>protéine</Tx>
      <Tx x={53} y={158} s={s * 0.95} c={GRIS} w={600}>que les réactifs</Tx>
      <Tx x={151} y={158} s={s * 0.95} c={GRIS} w={600}>(autre phase)</Tx>
      <Tx x={249} y={158} s={s * 0.95} c={GRIS} w={600}>site actif</Tx>
    </svg>);
}
