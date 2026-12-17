// Scènes de la simulation 441 « Équilibre et température » : réacteur animé de synthèse du méthanol (molécules qui se forment ou se
// défont jusqu'à la composition d'équilibre), tableau de données, droite ΔrG°(T), rendement à l'équilibre selon T et P, schémas des cartes.
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { reduitMouvement } from "./hookHorloge";
import { equilibreMethanol, ESPECES, nbf, deltaG } from "./eqtModele";
import { FormuleSvg } from "../svgFrac";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const C_C = '#334155', C_O = '#dc2626', C_H = '#f8fafc';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const T = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={halo}>{children}</text>;
const Sub = ({ children }) => <tspan fontSize="0.75em" dy="0.3em">{children}</tspan>;
const Up = () => <tspan dy="-0.3em">{'\u200b'}</tspan>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.6, t = 10 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w}/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};

// ---------- molécules ----------
export const MolCO = ({ x, y, a = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><circle cx="-5" cy="0" r="6.5" fill={C_C}/><circle cx="6" cy="0" r="6.5" fill={C_O}/></g>;
export const MolH2 = ({ x, y, a = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><circle cx="-3.5" cy="0" r="4.4" fill={C_H} stroke="#64748b" strokeWidth="1.2"/><circle cx="3.5" cy="0" r="4.4" fill={C_H} stroke="#64748b" strokeWidth="1.2"/></g>;
export const MolM = ({ x, y, a = 0, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
  {[[-12, -6], [-12, 6], [-4, -11]].map(([u, v], i) => <circle key={i} cx={u} cy={v} r="4" fill={C_H} stroke="#64748b" strokeWidth="1.1"/>)}
  <circle cx="-5" cy="0" r="6.5" fill={C_C}/><circle cx="7" cy="1" r="6.5" fill={C_O}/><circle cx="14" cy="-5" r="4" fill={C_H} stroke="#64748b" strokeWidth="1.1"/>
</g>;

// ---------- réacteur animé ----------
const NC = 14;                                      // 14 « paquets » de carbone : CO ou CH₃OH ; H₂ = 2 × (CO restants) au départ 2:1
const BOX = { x0: 150, x1: 450, y0: 60, y1: 300 };
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
function init(nM) {
  const mol = [];
  for (let i = 0; i < NC; i++) mol.push({ t: i < nM ? 'M' : 'CO' });
  for (let i = 0; i < 2 * (NC - nM); i++) mol.push({ t: 'H2' });
  return mol.map((m, i) => ({ ...m, id: i, x: BOX.x0 + 20 + (BOX.x1 - BOX.x0 - 40) * rnd0(i), y: BOX.y0 + 20 + (BOX.y1 - BOX.y0 - 40) * rnd0(i + 99), vx: (rnd0(i + 7) - 0.5) * 90, vy: (rnd0(i + 13) - 0.5) * 90, a: 360 * rnd0(i + 3), flash: 0 }));
}
// T en K, P en bar ; montre : écrire T, P et la composition ; legende : afficher la légende
export function ReacteurAnime({ T: Tk, P, montre = true, titre, etroit = false }) {
  const e = equilibreMethanol(Tk, P), cible = Math.round(NC * e.xi);
  const [mol, setMol] = useState(() => init(cible));
  const etat = useRef({ mol: init(cible), der: 0, acc: 0, id: 1000 });
  useEffect(() => {
    if (reduitMouvement()) { etat.current.mol = init(cible); setMol(etat.current.mol); return undefined; }
    let raf = 0, der = performance.now();
    const pas = now => {
      const dt = Math.min(0.05, (now - der) / 1000); der = now;
      const s = etat.current, vit = 0.6 + Tk / 600;
      let ms = s.mol.map(m => {
        let { x, y, vx, vy } = m; x += vx * dt * vit; y += vy * dt * vit;
        if (x < BOX.x0 + 14) { x = BOX.x0 + 14; vx = Math.abs(vx); } if (x > BOX.x1 - 14) { x = BOX.x1 - 14; vx = -Math.abs(vx); }
        if (y < BOX.y0 + 14) { y = BOX.y0 + 14; vy = Math.abs(vy); } if (y > BOX.y1 - 14) { y = BOX.y1 - 14; vy = -Math.abs(vy); }
        return { ...m, x, y, vx, vy, a: m.a + dt * 40, flash: Math.max(0, m.flash - dt * 1.5) };
      });
      s.acc += dt;
      if (s.acc > 0.45) {
        s.acc = 0;
        const nM = ms.filter(m => m.t === 'M').length;
        if (nM < cible) {   // CO + 2 H₂ → CH₃OH : un CO et les deux H₂ les plus proches
          const co = ms.find(m => m.t === 'CO');
          const h = ms.filter(m => m.t === 'H2').sort((u, v) => Math.hypot(u.x - co.x, u.y - co.y) - Math.hypot(v.x - co.x, v.y - co.y)).slice(0, 2);
          if (co && h.length === 2) { const ids = new Set(h.map(m => m.id)); ms = ms.filter(m => !ids.has(m.id)).map(m => (m.id === co.id ? { ...m, t: 'M', flash: 1 } : m)); }
        } else if (nM > cible) {   // CH₃OH → CO + 2 H₂
          const mm = ms.find(m => m.t === 'M');
          ms = ms.map(m => (m.id === mm.id ? { ...m, t: 'CO', flash: 1 } : m));
          for (let k = 0; k < 2; k++) ms.push({ id: s.id++, t: 'H2', x: mm.x + (k ? 14 : -14), y: mm.y + 8, vx: (k ? 60 : -60), vy: -40, a: 0, flash: 1 });
        }
      }
      s.mol = ms; setMol(ms);
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [cible, Tk]);
  const nM = mol.filter(m => m.t === 'M').length, nCO = mol.filter(m => m.t === 'CO').length, nH = mol.filter(m => m.t === 'H2').length;
  const f = etroit ? 1.25 : 1, chaud = Math.min(1, Math.max(0, (Tk - 300) / 400));
  const enveloppe = `rgb(${Math.round(226 + 29 * chaud)}, ${Math.round(232 - 110 * chaud)}, ${Math.round(240 - 170 * chaud)})`;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px' }}>{titre}</div>}
      <svg viewBox="0 0 600 380" style={{ ...cadre, maxWidth: 560 }} role="img" aria-label={`Réacteur de synthèse du méthanol à ${Math.round(Tk - 273)} °C et ${P} bar : des molécules de monoxyde de carbone et de dihydrogène s’associent en méthanol, ou le méthanol se décompose, jusqu’à la composition d’équilibre${montre ? ` (rendement ${Math.round(100 * e.xi)} %)` : ''}.`}>
        <rect x={BOX.x0 - 16} y={BOX.y0 - 16} width={BOX.x1 - BOX.x0 + 32} height={BOX.y1 - BOX.y0 + 32} rx="26" fill={enveloppe} stroke={VERRE} strokeWidth="2.4"/>
        <rect x={BOX.x0} y={BOX.y0} width={BOX.x1 - BOX.x0} height={BOX.y1 - BOX.y0} rx="16" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6"/>
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={BOX.x0 + 14 + i * 13.2} cy={BOX.y1 - 8} r="5" fill="#cbd5e1" stroke="#94a3b8"/>)}
        <T x={300} y={BOX.y1 + 34} s={13 * f} c={GRIS} w={600}>catalyseur (cuivre et oxyde de zinc)</T>
        {mol.map(m => {
          const C = m.t === 'CO' ? MolCO : m.t === 'H2' ? MolH2 : MolM;
          return <g key={m.id}>{m.flash > 0 && <circle cx={m.x} cy={m.y} r={18} fill="#fde68a" opacity={m.flash * 0.8}/>}<C x={m.x} y={m.y} a={m.a}/></g>;
        })}
        {/* thermomètre et manomètre */}
        <rect x="62" y="70" width="14" height="170" rx="7" fill="#fff" stroke={VERRE} strokeWidth="2"/>
        <rect x="65" y={238 - 160 * Math.min(1, Tk / 800)} width="8" height={160 * Math.min(1, Tk / 800)} rx="4" fill={ROUGE}/>
        <circle cx="69" cy="252" r="13" fill={ROUGE} stroke={VERRE} strokeWidth="2"/>
        {montre && <T x={69} y={292} s={15 * f}>{Math.round(Tk - 273)} °C</T>}
        <circle cx="530" cy="130" r="40" fill="#fff" stroke={VERRE} strokeWidth="2.4"/>
        {Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.25 - 1.5 * i / 10); return <line key={i} x1={530 + 32 * Math.cos(a)} y1={130 - 32 * Math.sin(a)} x2={530 + 38 * Math.cos(a)} y2={130 - 38 * Math.sin(a)} stroke={GRIS} strokeWidth="1.5"/>; })}
        {(() => { const a = Math.PI * (1.25 - 1.5 * Math.min(1, P / 200)); return <line x1="530" y1="130" x2={530 + 30 * Math.cos(a)} y2={130 - 30 * Math.sin(a)} stroke={ROUGE} strokeWidth="3" strokeLinecap="round"/>; })()}
        <circle cx="530" cy="130" r="4" fill={INK}/>
        <line x1={BOX.x1 + 16} x2="490" y1="130" y2="130" stroke={VERRE} strokeWidth="4"/>
        {montre && <T x={530} y={196} s={15 * f}>{P} bar</T>}
        {/* compteurs */}
        <g>
          <MolCO x={170} y={352}/><T x={186} y={358} a="start" s={14 * f} w={600}>CO : {nCO}</T>
          <MolH2 x={300} y={352}/><T x={312} y={358} a="start" s={14 * f} w={600}>H<Sub>2</Sub><Up/> : {nH}</T>
          <MolM x={430} y={352}/><T x={452} y={358} a="start" s={14 * f} w={600} c={VERT}>CH<Sub>3</Sub><Up/>OH : {nM}</T>
        </g>
      </svg>
    </div>);
}

// ---------- tableau des données ----------
export function TableDonnees({ especes = ['CO', 'H2', 'CH3OH'], foc }) {
  const th = { padding: '6px 8px', fontSize: 14, color: KIT.txt, textAlign: 'center', borderBottom: '2px solid #cbd5e1' };
  const td = c => ({ padding: '6px 8px', fontSize: 15, color: KIT.txt, textAlign: 'center', borderBottom: '1px solid #e2e8f0', background: c && foc === c ? '#fff7ed' : undefined, fontWeight: c && foc === c ? 700 : 400 });
  return <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 10px 8px' }}>
    <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 6, textAlign: 'center' }}>Données standard à 298 K</div>
    <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 440, margin: '0 auto' }}>
      <thead><tr><th style={th}>espèce</th><th style={th}>Δ<sub>f</sub>H° (kJ/mol)</th><th style={th}>S° (J·K⁻¹·mol⁻¹)</th></tr></thead>
      <tbody>{especes.map(k => <tr key={k}><td style={{ ...td(), fontWeight: 700 }}>{ESPECES[k].f}</td><td style={td('H')}>{nbf(ESPECES[k].H, 1)}</td><td style={td('S')}>{nbf(ESPECES[k].S, 1)}</td></tr>)}</tbody>
    </table>
    <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 6, textAlign: 'center' }}>Tables usuelles (CRC Handbook) ; Δ<sub>f</sub>H° d’un corps simple : 0.</div>
  </div>;
}

// ---------- droite ΔrG°(T) ----------
export function SvgDeltaG({ dH, dS, points = [], Tmarque, etroit = false, montreInversion = true }) {
  const f = etroit ? 1.15 : 1, X0 = 76, X1 = 452, Y0 = 290, Y1 = 60, tmin = 250, tmax = 750, gmin = -50, gmax = 80;
  const X = t => X0 + (X1 - X0) * (t - tmin) / (tmax - tmin), Y = g => Y0 - (Y0 - Y1) * (g - gmin) / (gmax - gmin);
  const Ti = dH * 1000 / dS;
  return (
    <svg viewBox="0 0 480 350" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Enthalpie libre standard de réaction de la synthèse du méthanol en fonction de la température : une droite croissante, négative à basse température, positive à haute température.">
      <T x={240} y={24} s={15.5 * f}>Δ<tspan fontSize="0.75em" dy="0.3em">r</tspan><Up/>G° de la synthèse du méthanol selon T</T>
      {[-40, -20, 0, 20, 40, 60, 80].map(g => <g key={g}><line x1={X0} x2={X1} y1={Y(g)} y2={Y(g)} stroke={g === 0 ? INK : '#e2e8f0'} strokeWidth={g === 0 ? 1.6 : 1}/><T x={X0 - 8} y={Y(g) + 5} a="end" s={13.5 * f} w={500} c={GRIS}>{g}</T></g>)}
      {[300, 400, 500, 600, 700].map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={Y0} y2={Y1} stroke="#e2e8f0"/><T x={X(t)} y={Y0 + 20} s={13.5 * f} w={500} c={GRIS}>{t}</T></g>)}
      <line x1={X0} x2={X0} y1={Y0} y2={Y1 - 4} stroke={INK} strokeWidth="1.6"/>
      <T x={(X0 + X1) / 2} y={Y0 + 44} s={14 * f} w={600}>T (K)</T>
      <T x={X0 - 4} y={Y1 - 12} s={14 * f} w={600} a="start">Δ<tspan fontSize="0.75em" dy="0.3em">r</tspan><Up/>G° (kJ/mol)</T>
      <line x1={X(tmin)} y1={Y(deltaG(dH, dS, tmin))} x2={X(tmax)} y2={Y(deltaG(dH, dS, tmax))} stroke={ORANGE} strokeWidth="2.6"/>
      <rect x={X0} y={Y1} width={X(Ti) - X0} height={Y(0) - Y1} fill="#dcfce7" opacity="0.0"/>
      <T x={X(300)} y={Y(-40) + 4} a="start" s={13 * f} c={VERT}>K° &gt; 1</T>
      <T x={X(700)} y={Y(70)} a="end" s={13 * f} c={ROUGE}>K° &lt; 1</T>
      {montreInversion && <g><line x1={X(Ti)} x2={X(Ti)} y1={Y(0) - 4} y2={Y0} stroke={GRIS} strokeDasharray="4 4"/><T x={X(Ti) + 6} y={Y0 - 8} a="start" s={13 * f} c={GRIS} w={600}>{Math.round(Ti)} K</T></g>}
      {points.map(([t, lab]) => <g key={t}><circle cx={X(t)} cy={Y(deltaG(dH, dS, t))} r="6" fill="#fff" stroke={BLEU} strokeWidth="2.6"/>{lab && <T x={X(t) + 10} y={Y(deltaG(dH, dS, t)) - 8} a="start" s={13.5 * f} c={BLEU}>{lab}</T>}</g>)}
      {Tmarque && <circle cx={X(Tmarque)} cy={Y(deltaG(dH, dS, Tmarque))} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ---------- rendement à l'équilibre du méthanol selon T et P ----------
export function SvgRendement({ pressions = [1, 50, 100], courant, etroit = false, titre = 'Rendement à l’équilibre (1 mol CO + 2 mol H₂)' }) {
  const f = etroit ? 1.15 : 1, X0 = 70, X1 = 440, Y0 = 290, Y1 = 64, tmin = 300, tmax = 750;
  const X = t => X0 + (X1 - X0) * (t - tmin) / (tmax - tmin), Y = r => Y0 - (Y0 - Y1) * r;
  const COUL = { 1: '#93c5fd', 10: '#60a5fa', 50: BLEU, 100: '#1e3a8a', 200: '#0f172a' };
  const courbe = P => Array.from({ length: 91 }, (_, i) => { const t = tmin + i * 5; return `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(equilibreMethanol(t, P).xi).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox="0 0 480 350" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`${titre} en fonction de la température, pour ${pressions.join(', ')} bar : le rendement baisse quand la température augmente et augmente avec la pression.`}>
      <T x={240} y={24} s={15 * f}>{titre}</T>
      {[0, 0.25, 0.5, 0.75, 1].map(r => <g key={r}><line x1={X0} x2={X1} y1={Y(r)} y2={Y(r)} stroke="#e2e8f0"/><T x={X0 - 8} y={Y(r) + 5} a="end" s={13.5 * f} w={500} c={GRIS}>{Math.round(r * 100)} %</T></g>)}
      {[300, 400, 500, 600, 700].map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={Y0} y2={Y1} stroke="#e2e8f0"/><T x={X(t)} y={Y0 + 20} s={13.5 * f} w={500} c={GRIS}>{t}</T></g>)}
      <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.6"/>
      <T x={(X0 + X1) / 2} y={Y0 + 44} s={14 * f} w={600}>T (K)</T>
      {pressions.map(P => <path key={P} d={courbe(P)} fill="none" stroke={COUL[P] || BLEU} strokeWidth="2.6"/>)}
      {pressions.map((P, i) => { const t = 560 + i * 45, r = equilibreMethanol(t, P).xi; return <T key={`l${P}`} x={X(t) + 6} y={Y(r) - 6} a="start" s={13 * f} c={COUL[P] || BLEU}>{P} bar</T>; })}
      {courant && <circle cx={X(courant.T)} cy={Y(equilibreMethanol(courant.T, courant.P).xi)} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ---------- schémas des cartes (viewBox 300 de large) ----------
const carte = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '4px auto 6px' };
export function SvgRetenirHess() {
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Enthalpie standard de réaction : somme des enthalpies de formation des produits moins celle des réactifs, chacune multipliée par son coefficient.">
      <rect x="20" y="30" width="110" height="46" rx="10" fill="#e0f2fe" stroke={BLEU} strokeWidth="2"/><T x={75} y={59} s={15} c={BLEU}>réactifs</T>
      <rect x="170" y="30" width="110" height="46" rx="10" fill="#dcfce7" stroke={VERT} strokeWidth="2"/><T x={225} y={59} s={15} c={VERT}>produits</T>
      <Fl x1={134} y1={53} x2={166} y2={53}/>
      <T x={150} y={112} s={15}>Δ<Sub>r</Sub><Up/>H° = Σ ν·Δ<Sub>f</Sub><Up/>H°</T>
      <T x={150} y={140} s={13} c={GRIS} w={600}>produits comptés +, réactifs comptés −</T>
      <T x={150} y={164} s={13} c={GRIS} w={600}>même règle pour Δ<Sub>r</Sub><Up/>S° avec S°</T>
    </svg>);
}
export function SvgRetenirVantHoff() {
  const X = t => 50 + t * 220, Y = k => 150 - k * 110;
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Loi de Van’t Hoff : quand la température augmente, K° diminue pour une réaction exothermique et augmente pour une réaction endothermique.">
      <line x1={X(0)} x2={X(1.03)} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.6"/><line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(1.05)} stroke={INK} strokeWidth="1.6"/>
      <path d={`M${X(0.02)} ${Y(0.9)} Q ${X(0.45)} ${Y(0.3)} ${X(0.98)} ${Y(0.12)}`} fill="none" stroke={BLEU} strokeWidth="2.6"/>
      <path d={`M${X(0.02)} ${Y(0.1)} Q ${X(0.55)} ${Y(0.2)} ${X(0.98)} ${Y(0.92)}`} fill="none" stroke={ROUGE} strokeWidth="2.6"/>
      <T x={X(0.98)} y={Y(0.12) - 8} a="end" s={13} c={BLEU}>Δ<Sub>r</Sub><Up/>H° &lt; 0</T>
      <T x={X(0.98)} y={Y(0.92) - 8} a="end" s={13} c={ROUGE}>Δ<Sub>r</Sub><Up/>H° &gt; 0</T>
      <T x={X(1.03)} y={Y(0) + 22} a="end" s={13.5} w={600}>T</T><T x={X(0) + 6} y={Y(1.05) + 4} a="start" s={13.5} w={600}>K°</T>
    </svg>);
}
export function SvgRetenirDeltaG() {
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Enthalpie libre standard : ΔrG° égale ΔrH° moins T fois ΔrS° ; si ΔrG° est négative, K° est supérieure à 1, si elle est positive, K° est inférieure à 1.">
      <T x={150} y={34} s={15.5}>Δ<Sub>r</Sub><Up/>G° = Δ<Sub>r</Sub><Up/>H° − T·Δ<Sub>r</Sub><Up/>S°</T>
      <T x={150} y={58} s={12.5} c={ORANGEF} w={600}>Δ<Sub>r</Sub><Up/>S° en kJ·K⁻¹·mol⁻¹ ; T en kelvins</T>
      <rect x="20" y="78" width="122" height="62" rx="10" fill="#dcfce7" stroke={VERT} strokeWidth="2"/>
      <T x={81} y={104} s={14} c={VERT}>Δ<Sub>r</Sub><Up/>G° &lt; 0</T><T x={81} y={128} s={14} c={VERT}>K° &gt; 1</T>
      <rect x="158" y="78" width="122" height="62" rx="10" fill="#fee2e2" stroke={ROUGE} strokeWidth="2"/>
      <T x={219} y={104} s={14} c={ROUGE}>Δ<Sub>r</Sub><Up/>G° &gt; 0</T><T x={219} y={128} s={14} c={ROUGE}>K° &lt; 1</T>
      <FormuleSvg x={150} y={172} s={14.5} w={700} parts={['K° = exp(−', { h: 'ΔᵣG°', b: 'R·T' }, ')']}/>
    </svg>);
}
export function SvgRetenirPression() {
  const g = (x, y, n, dessin) => Array.from({ length: n }, (_, i) => <g key={i}>{dessin({ x: x + (i % 3) * 22, y: y + Math.floor(i / 3) * 20 })}</g>);
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Augmenter la pression favorise le côté de l’équation qui compte le moins de molécules de gaz.">
      <rect x="14" y="30" width="112" height="90" rx="10" fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
      <MolCO x={36} y={56}/>{g(64, 50, 2, MolH2)}
      <T x={70} y={144} s={13.5} w={600}>3 molécules de gaz</T>
      <Fl x1={132} y1={75} x2={170} y2={75} c={VERT}/>
      <rect x="176" y="40" width="110" height="70" rx="10" fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
      <MolM x={232} y={76}/>
      <T x={231} y={144} s={13.5} w={600} c={VERT}>1 molécule de gaz</T>
      <T x={150} y={178} s={13.5} c={VERT}>pression plus forte : côté le moins gazeux</T>
    </svg>);
}
export function SvgRetenirQr() {
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Critère d’évolution : si Qr est inférieur à K°, le système évolue dans le sens direct ; si Qr est supérieur à K°, dans le sens inverse ; si Qr égale K°, il est à l’équilibre.">
      <line x1="20" x2="280" y1="90" y2="90" stroke={INK} strokeWidth="2"/>
      <line x1="150" x2="150" y1="76" y2="104" stroke={ORANGE} strokeWidth="3"/><T x={150} y={66} s={15} c={ORANGEF}>K°</T>
      <T x={80} y={84} s={14} c={GRIS} w={600}>Q<Sub>r</Sub><Up/> &lt; K°</T><T x={220} y={84} s={14} c={GRIS} w={600}>Q<Sub>r</Sub><Up/> &gt; K°</T>
      <Fl x1={40} y1={124} x2={122} y2={124} c={VERT}/><T x={80} y={150} s={14} c={VERT}>sens direct</T>
      <Fl x1={260} y1={124} x2={178} y2={124} c={ROUGE}/><T x={220} y={150} s={14} c={ROUGE}>sens inverse</T>
      <T x={150} y={180} s={13} w={600} c={GRIS}>Q<Sub>r</Sub><Up/> évolue jusqu’à K°</T>
    </svg>);
}
