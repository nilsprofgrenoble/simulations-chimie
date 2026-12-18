// Scènes de la simulation 446 « Suivi cinétique : loi de vitesse, constante de vitesse et loi d’Arrhenius » :
//  • Reacteur : bécher dans un bain thermostaté (thermomètre à faire glisser), cellule de conductimétrie reliée au conductimètre, agitateur ;
//  • VuDePres : esters et ions hydroxyde qui s’agitent, chocs non efficaces (rebond gris) et chocs efficaces (éclair orange) ;
//    le nombre de transformations suit le modèle ; la vitesse des entités croît comme √T ;
//  • GrapheC : [HO⁻] (ou ln([HO⁻]/[HO⁻]₀)) en fonction du temps, essais précédents en pointillés ;
//  • GrapheArr : droite d’Arrhenius ln k = f(1/T) ;
//  • schémas des cartes « À retenir ».
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { reduitMouvement } from "./hookHorloge";
import { coordSvg } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./bcinModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const COUL = { E: '#2563eb', HO: '#dc2626', A: '#ea580c', Et: '#15803d' };
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
export const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
export const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const nb = M.nbf;
const proche = (liste, v) => liste.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

// ---------- entités (vu de près) ----------
export function Entite({ t, x, y, a = 0, s = 1 }) {
  if (t === 'E') return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse transform={`rotate(${(18 * Math.sin(a / 9)).toFixed(1)})`} rx="15" ry="9.5" fill={COUL.E} stroke="#fff" strokeWidth="1.4"/><text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">ester</text></g>;
  if (t === 'HO') return <g transform={`translate(${x} ${y}) scale(${s})`}><circle r="10.5" fill={COUL.HO} stroke="#fff" strokeWidth="1.4"/><text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">HO⁻</text></g>;
  if (t === 'A') return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse transform={`rotate(${(18 * Math.sin(a / 9)).toFixed(1)})`} rx="12.5" ry="8.5" fill={COUL.A} stroke="#fff" strokeWidth="1.4"/><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">AcO⁻</text></g>;
  return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse transform={`rotate(${(18 * Math.sin(a / 9)).toFixed(1)})`} rx="12.5" ry="8" fill={COUL.Et} stroke="#fff" strokeWidth="1.4"/><text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">EtOH</text></g>;
}
export function LegendeEntites({ petit = false }) {
  const it = [['E', 'ester (éthanoate d’éthyle)'], ['HO', 'ion hydroxyde'], ['A', 'ion éthanoate'], ['Et', 'éthanol']];
  return (<div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 12px', justifyContent: 'center', fontSize: petit ? 12.5 : 13.5, color: KIT.txt, marginTop: 4 }}>
    {it.map(([t, l]) => <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 6, background: COUL[t] }}/>{l}</span>)}
  </div>);
}

// ---------- équation de la réaction (HTML) ----------
export function Equation({ a, b }) {
  const st = { whiteSpace: 'nowrap' };
  return (<div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 12px', fontSize: 17, color: KIT.txt, lineHeight: 1.6, textAlign: 'center' }}>
    <span style={st}>CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> (aq)</span> <span style={st}>+ HO<sup>−</sup> (aq)</span> <span style={st}>→ CH<sub>3</sub>COO<sup>−</sup> (aq)</span> <span style={st}>+ C<sub>2</sub>H<sub>5</sub>OH (aq)</span>
    {a != null && <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.4 }}>ester (éthanoate d’éthyle) : [E]<sub>0</sub> = {M.cs(a, 2)}{M.NB}mol/L · ions hydroxyde (soude) : [HO<sup>−</sup>]<sub>0</sub> = {M.nbf(b * 1000, 1)}{M.NB}mmol/L</div>}
  </div>);
}

// ---------- réacteur ----------
const B = { x0: 96, x1: 236, haut: 150, bas: 336, liq: 196 };                   // bécher
const TH = { x: 46, y0: 330, y1: 150, tmin: 10, tmax: 50 };
const yT = T => TH.y0 - (TH.y0 - TH.y1) * (T - TH.tmin) / (TH.tmax - TH.tmin);
// t : instant simulé (s) ; sig : conductivité affichée (mS/cm) ; onT : réglage du thermomètre ; agite : le barreau tourne
export function Reacteur({ T = 25, sig = null, t = 0, onT, onTFin, invite = false, etroit = false, ta = 0, versee = true, titre }) {
  const f = etroit ? 1.25 : 1;
  const reglerT = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); onT(proche(M.LISTE_T, TH.tmin + (TH.y0 - Y) / (TH.y0 - TH.y1) * (TH.tmax - TH.tmin))); };
  const angle = (ta * 540) % 360, cosA = Math.cos(angle * Math.PI / 180);
  return (<ReacteurSvg {...{ T, sig, t, onT, onTFin, invite, etroit, versee, titre, f, reglerT, cosA }}/>);
}
// au doigt, le navigateur ignore « touch-action » sur un élément SVG : on bloque le défilement par des écouteurs non passifs sur la poignée
function useSansDefilement(actif) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false });
    return () => { el.removeEventListener('touchstart', stop); el.removeEventListener('touchmove', stop); };
  }, [actif]);
  return ref;
}
function ReacteurSvg({ T, sig, t, onT, onTFin, invite, etroit, versee, titre, f, reglerT, cosA }) {
  const refPoignee = useSansDefilement(!!onT);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 380 420" style={{ ...cadre, maxWidth: 420, userSelect: 'none' }} role="img" aria-label={`Bécher de réaction dans un bain thermostaté à ${T} °C, agité, avec une cellule de conductimétrie plongée dans le mélange${sig != null ? ` ; le conductimètre affiche ${nb(sig, 3)} millisiemens par centimètre` : ''}${versee ? '' : ' ; la soude n’est pas encore versée'}`}>
        <defs>
          <linearGradient id="bcin-eau" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#bae6fd"/></linearGradient>
          <linearGradient id="bcin-liq" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset="1" stopColor="#e2e8f0"/></linearGradient>
        </defs>
        <rect x="8" y="388" width="364" height="10" rx="4" fill="#cbd5e1"/>
        {/* agitateur magnétique chauffant */}
        <rect x="70" y="360" width="194" height="28" rx="6" fill="#e2e8f0" stroke={VERRE} strokeWidth="1.6"/>
        <circle cx="244" cy="374" r="7" fill="#fff" stroke={VERRE} strokeWidth="1.5"/><line x1="244" y1="374" x2="248" y2="369" stroke={INK} strokeWidth="1.6"/>
        {/* bain thermostaté */}
        <path d="M 74 172 L 74 352 Q 74 358 80 358 L 254 358 Q 260 358 260 352 L 260 172" fill="none" stroke={VERRE} strokeWidth="2.2"/>
        <rect x="76" y="188" width="182" height="168" fill="url(#bcin-eau)"/>
        <Tx x={167} y={352} s={11.5 * f} c={BLEU} w={600}>{`bain à ${T}\u00a0°C`}</Tx>
        {/* bécher */}
        <path d={`M ${B.x0} ${B.haut} L ${B.x0} ${B.bas - 6} Q ${B.x0} ${B.bas} ${B.x0 + 6} ${B.bas} L ${B.x1 - 6} ${B.bas} Q ${B.x1} ${B.bas} ${B.x1} ${B.bas - 6} L ${B.x1} ${B.haut}`} fill="#fff"/>
        <rect x={B.x0 + 1.5} y={B.liq} width={B.x1 - B.x0 - 3} height={B.bas - B.liq - 1.5} rx="4" fill="url(#bcin-liq)"/>
        <path d={`M ${B.x0 - 4} ${B.haut - 3} L ${B.x0} ${B.haut} L ${B.x0} ${B.bas - 6} Q ${B.x0} ${B.bas} ${B.x0 + 6} ${B.bas} L ${B.x1 - 6} ${B.bas} Q ${B.x1} ${B.bas} ${B.x1} ${B.bas - 6} L ${B.x1} ${B.haut}`} fill="none" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
        {[0, 1, 2].map(i => <line key={i} x1={B.x0 + 8} x2={B.x0 + 22} y1={B.liq + 20 + 36 * i} y2={B.liq + 20 + 36 * i} stroke="#cbd5e1" strokeWidth="1.4"/>)}
        {/* barreau aimanté (vu de côté, il tourne) */}
        <rect x={166 - 16 * Math.abs(cosA) - 2} y={B.bas - 10} width={32 * Math.abs(cosA) + 4} height="7" rx="3.5" fill="#f8fafc" stroke={VERRE} strokeWidth="1.4"/>
        {/* cellule de conductimétrie */}
        <path d="M 196 40 Q 196 20 240 20 L 318 20" fill="none" stroke={INK} strokeWidth="3"/>
        <rect x="186" y="40" width="20" height="96" rx="5" fill="#334155"/>
        <rect x="189" y="136" width="14" height="150" rx="3" fill="#f1f5f9" stroke={VERRE} strokeWidth="1.6"/>
        <rect x="185" y="286" width="22" height="34" rx="3" fill="rgba(241,245,249,0.6)" stroke={VERRE} strokeWidth="1.6"/>
        <rect x="190" y="292" width="2.6" height="22" fill="#a1a1aa"/><rect x="199.4" y="292" width="2.6" height="22" fill="#a1a1aa"/>
        <Tx x={262} y={300} a="start" s={11.5 * f} c={GRIS} w={600}>plaques de</Tx>
        <Tx x={262} y={315} a="start" s={11.5 * f} c={GRIS} w={600}>platine</Tx>
        <line x1="258" y1="304" x2="206" y2="302" stroke={GRIS} strokeWidth="1.2"/>
        {/* conductimètre */}
        <rect x="292" y="8" width="82" height="84" rx="8" fill="#1e293b"/>
        <rect x="298" y="16" width="70" height="34" rx="4" fill="#ecfccb"/>
        <text x="333" y="39" textAnchor="middle" fontSize={sig != null && sig >= 1 ? 17 : 16} fontWeight="800" fill={INK} fontFamily="ui-monospace, monospace">{sig != null ? nb(sig, 3) : '- - -'}</text>
        <text x="333" y="66" textAnchor="middle" fontSize={11.5 * f} fontWeight="700" fill="#e2e8f0">mS/cm</text>
        <text x="333" y="84" textAnchor="middle" fontSize={10.5} fontWeight="600" fill="#94a3b8">conductimètre</text>
        {/* thermomètre du bain */}
        <rect x={TH.x - 7} y={TH.y1 - 8} width="14" height={TH.y0 - TH.y1 + 14} rx="7" fill="#fff" stroke={VERRE} strokeWidth="1.8"/>
        <rect x={TH.x - 3.5} y={yT(T)} width="7" height={TH.y0 + 6 - yT(T)} rx="3.5" fill={ROUGE}/>
        <circle cx={TH.x} cy={TH.y0 + 14} r="10" fill={ROUGE} stroke={VERRE} strokeWidth="1.8"/>
        {[10, 15, 20, 25, 30, 35, 40, 45, 50].map(c => <line key={c} x1={TH.x + 7} x2={TH.x + (c % 10 ? 10 : 13)} y1={yT(c)} y2={yT(c)} stroke={GRIS} strokeWidth="1.3"/>)}
        {[10, 20, 30, 40, 50].map(c => <Tx key={c} x={TH.x - 12} y={yT(c) + 4} a="end" s={11 * f} w={600} c={GRIS}>{c}</Tx>)}
        <path d={`M ${TH.x + 7} 200 L 74 200`} stroke={VERRE} strokeWidth="1.2"/>
        {onT && <g ref={refPoignee} role="slider" tabIndex={0} aria-label="Température du bain" aria-valuemin={15} aria-valuemax={45} aria-valuenow={T} aria-valuetext={`${T} degrés Celsius`} className="bcin-poignee"
          style={{ touchAction: 'none' }}
          onKeyDown={ev => { const i = M.LISTE_T.indexOf(T); const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -1 : 0; if (d) { ev.preventDefault(); onT(M.LISTE_T[Math.max(0, Math.min(M.LISTE_T.length - 1, i + d))]); if (onTFin) onTFin(); } }}
          onPointerDown={ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); reglerT(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); reglerT(ev); } }}
          onPointerUp={() => { if (onTFin) onTFin(); }} onPointerCancel={() => { if (onTFin) onTFin(); }}>
          <rect x={TH.x - 40} y={TH.y1 - 34} width="84" height={TH.y0 - TH.y1 + 60} fill="transparent" style={{ touchAction: 'none' }}/>
          {invite && <circle className="bcin-pulse" cx={TH.x} cy={yT(T)} r={etroit ? 24 : 16} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          <circle className="bcin-anneau" cx={TH.x} cy={yT(T)} r={etroit ? 15 : 10} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
          <Tx x={TH.x} y={TH.y1 - 18} s={12 * f} c="#c2410c">↕ glisser</Tx>
        </g>}
        <Tx x={300} y={404 - 0} s={14 * f}>{versee ? `t = ${nb(t, 0)} s` : 'soude pas encore versée'}</Tx>
      </svg>
    </div>);
}

// ---------- vu de près ----------
const ZC = { x: 170, y: 160, r: 140 };
const dans = (x, y, m) => Math.hypot(x - ZC.x, y - ZC.y) < ZC.r - m;
function creer(nE, nHO) {
  const L = [];
  for (let i = 0; i < nE + nHO; i++) {
    let x, y, j = 0; do { x = ZC.x - 120 + 240 * rnd0(i * 7 + j); y = ZC.y - 120 + 240 * rnd0(i * 13 + j + 5); j++; } while ((!dans(x, y, 20) || L.some(m => Math.hypot(m.x - x, m.y - y) < 26)) && j < 60);
    const th = 2 * Math.PI * rnd0(i + 17);
    L.push({ id: i, t: i < nE ? 'E' : 'HO', x, y, vx: Math.cos(th), vy: Math.sin(th), a: 360 * rnd0(i + 3) });
  }
  return L;
}
// reste : fraction de HO⁻ restante d’après le modèle ; actif : la réaction tourne ; T : °C
export function VuDePres(props) { return <VuInterne key={`${props.nE}|${props.nHO}|${props.cle || ''}`} {...props}/>; }
function VuInterne({ nE = 12, nHO = 5, reste = 1, actif = false, T = 25, etroit = false, titre }) {
  const titreVu = titre ?? (etroit ? 'Vu de près (schéma)' : 'Vu de près (schéma, proportions non respectées)');
  const [vue, setVue] = useState(() => ({ mol: creer(nE, nHO), eclairs: [], chocs: 0, eff: 0 }));
  const sim = useRef(null), ent = useRef({ reste, actif, T });
  useEffect(() => { ent.current = { reste, actif, T }; });
  useEffect(() => {
    if (reduitMouvement()) return undefined;
    sim.current = { mol: creer(nE, nHO), eclairs: [], chocs: 0, eff: 0, id: 1000, transf: 0, contact: new Set() };
    let raf = 0, der = performance.now();
    const pas = now => {
      const dt = Math.min(0.05, (now - der) / 1000); der = now;
      const s = sim.current, E = ent.current, v = 70 * M.vitesseRel(E.T);
      const cible = E.actif ? Math.round(nHO * (1 - E.reste)) : 0;
      for (const m of s.mol) {
        m.x += m.vx * v * dt; m.y += m.vy * v * dt; m.a += 8 * dt;
        const ax = m.x - ZC.x, ay = m.y - ZC.y, L = Math.hypot(ax, ay) || 1;
        if (L > ZC.r - 16) { const nx = ax / L, ny = ay / L, pr = m.vx * nx + m.vy * ny; if (pr > 0) { m.vx -= 2 * pr * nx; m.vy -= 2 * pr * ny; } m.x = ZC.x + nx * (ZC.r - 16.5); m.y = ZC.y + ny * (ZC.r - 16.5); }
      }
      // chocs entre entités (rebond élastique, masses égales)
      const vus = new Set();
      for (let i = 0; i < s.mol.length; i++) for (let j = i + 1; j < s.mol.length; j++) {
        const p = s.mol[i], q = s.mol[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
        const cle = `${p.id}-${q.id}`;
        if (d < 22 && d > 0) {
          vus.add(cle);
          if (s.contact.has(cle)) continue;
          const nx = dx / d, ny = dy / d, rel = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
          const paire = (p.t === 'E' && q.t === 'HO') || (p.t === 'HO' && q.t === 'E');
          if (paire && E.actif) {
            s.chocs += 1;
            if (s.transf < cible) {                                     // choc efficace : transformation
              s.transf += 1; s.eff += 1;
              const e = p.t === 'E' ? p : q, h = p.t === 'E' ? q : p;
              e.t = 'A'; h.t = 'Et';
              s.eclairs.push({ id: s.id++, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, eff: true, vie: 0.9 });
            } else s.eclairs.push({ id: s.id++, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, eff: false, vie: 0.35 });
          }
          if (rel > 0) { p.vx -= rel * nx; p.vy -= rel * ny; q.vx += rel * nx; q.vy += rel * ny; }
          const nv = m => { const n = Math.hypot(m.vx, m.vy) || 1; m.vx /= n; m.vy /= n; }; nv(p); nv(q);
        }
      }
      s.contact = vus;
      s.eclairs = s.eclairs.map(e => ({ ...e, vie: e.vie - dt })).filter(e => e.vie > 0);
      setVue({ mol: s.mol.map(m => ({ ...m })), eclairs: s.eclairs, chocs: s.chocs, eff: s.eff });
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [nE, nHO]);
  const f = etroit ? 1.25 : 1;
  return (
    <div>
      {titreVu && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titreVu}</div>}
      <svg viewBox="0 0 340 344" style={{ ...cadre, maxWidth: 380 }} role="img" aria-label={`Vu de près, schéma : des molécules d’ester et des ions hydroxyde s’agitent et se heurtent ; à ${T} °C, ${vue.chocs} chocs ester – ion hydroxyde comptés, dont ${vue.eff} efficaces qui ont formé un ion éthanoate et une molécule d’éthanol`}>
        <defs><radialGradient id="bcin-loupe" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#f8fafc"/><stop offset="1" stopColor="#e0f2fe"/></radialGradient></defs>
        <circle cx={ZC.x} cy={ZC.y} r={ZC.r} fill="url(#bcin-loupe)" stroke={VERRE} strokeWidth="2.5"/>
        {vue.mol.map(m => <Entite key={m.id} t={m.t} x={m.x} y={m.y} a={m.a}/>)}
        {vue.eclairs.map(e => e.eff
          ? <g key={e.id} transform={`translate(${e.x} ${e.y})`} opacity={Math.min(1, e.vie * 1.6)}><polygon points="0,-20 5,-6 19,-6 8,3 12,17 0,8 -12,17 -8,3 -19,-6 -5,-6" fill="#fde047" stroke={ORANGE} strokeWidth="2"/></g>
          : <circle key={e.id} cx={e.x} cy={e.y} r={14} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" opacity={e.vie * 2.5}/>)}
        <Tx x={170} y={322} s={13 * f} c={GRIS} w={600}>{`chocs ester – HO⁻ : ${vue.chocs}`}</Tx>
        <Tx x={170} y={339} s={13 * f} c={ORANGE}>{`dont efficaces : ${vue.eff}`}</Tx>
      </svg>
      <LegendeEntites petit={etroit}/>
    </div>);
}

// ---------- graphe [HO⁻](t) ----------
// courbes : [{ a, b, k, couleur, dash }] ; t : instant de la courbe active (point) ; mode : 'c' ou 'ln' ; demi : tracer t½ de la 1re courbe
export function GrapheC({ courbes, tMax, t = null, mode = 'c', demi = false, etroit = false, titre, carte = false, yMax = null, pointsMesure = null }) {
  const W = carte ? 300 : 520, H = carte ? 200 : 300, x0 = carte ? 40 : 62, x1 = W - 16, y0 = H - (carte ? 30 : 42), y1 = carte ? 18 : 26;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const bMax = yMax ?? Math.max(...courbes.map(c => c.b)) * 1000;
  const yLo = mode === 'ln' ? -3.5 : 0, yHi = mode === 'ln' ? 0 : bMax;
  const gx = tt => x0 + (x1 - x0) * tt / tMax, gy = v => y0 - (y0 - y1) * (v - yLo) / (yHi - yLo);
  const val = (c, tt) => mode === 'ln' ? Math.log(M.ho(c.a, c.b, c.k, tt) / c.b) : 1000 * M.ho(c.a, c.b, c.k, tt);
  const trace = (c, t1) => Array.from({ length: 121 }, (_, i) => t1 * i / 120).map(tt => [tt, val(c, tt)]).filter(([, v]) => v >= yLo - 1e-9).map(([tt, v], i) => `${i ? 'L' : 'M'} ${gx(tt).toFixed(1)} ${gy(v).toFixed(1)}`).join(' ');
  const pasT = tMax <= 120 ? 20 : tMax <= 300 ? 50 : tMax <= 600 ? 100 : tMax <= 1500 ? 200 : 500;
  const ticksT = Array.from({ length: Math.floor(tMax / pasT) + 1 }, (_, i) => i * pasT);
  const pasY = mode === 'ln' ? 0.5 : bMax <= 5 ? 0.5 : 1;
  const ticksY = Array.from({ length: Math.round((yHi - yLo) / pasY) + 1 }, (_, i) => yLo + i * pasY);
  const c0 = courbes[0], t12 = c0 ? M.tDemi(c0.a, c0.b, c0.k) : NaN;
  const lbl = mode === 'ln' ? 'ln([HO⁻] / [HO⁻]₀)' : '[HO⁻] (mmol/L)';
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -36 ${W} ${H + 36}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`${mode === 'ln' ? 'Logarithme de la concentration relative' : 'Concentration en ions hydroxyde'} en fonction du temps, de 0 à ${tMax} secondes${courbes.length > 1 ? ` ; ${courbes.length} essais` : ''}`}>
        {!carte && ticksY.map(v => <line key={`y${v}`} x1={x0} x2={x1} y1={gy(v)} y2={gy(v)} stroke="#eef2f7"/>)}
        {!carte && ticksT.map(tt => <line key={`t${tt}`} x1={gx(tt)} x2={gx(tt)} y1={y0} y2={y1} stroke="#eef2f7"/>)}
        {!carte && ticksT.length < 12 && ticksT.flatMap(tt => [1, 2, 3, 4].map(q => tt + q * pasT / 5).filter(u => u < tMax).map(u => <line key={`m${u}`} x1={gx(u)} x2={gx(u)} y1={y0} y2={y1} stroke="#f6f8fb"/>))}
        {ticksY.filter((v, i) => carte ? i % 2 === 0 : mode === 'ln' || bMax <= 5 ? true : i % 2 === 0).map(v => <Tx key={v} x={x0 - 6} y={gy(v) + 4.5} a="end" s={s} w={600} c={GRIS}>{nb(v, mode === 'ln' || pasY < 1 ? 1 : 0)}</Tx>)}
        {ticksT.filter((tt, i) => ticksT.length <= 6 || !(etroit || carte) || i % 2 === 0).map(tt => <Tx key={tt} x={gx(tt)} y={y0 + 17} s={s} w={600} c={GRIS}>{tt}</Tx>)}
        <line x1={x0} x2={x1} y1={mode === 'ln' ? gy(0) : y0} y2={mode === 'ln' ? gy(0) : y0} stroke={GRIS} strokeWidth="1.6"/>
        {mode === 'ln' && <line x1={x0} x2={x1} y1={y0} y2={y0} stroke="#cbd5e1" strokeWidth="1"/>}
        <line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 12} a="start" s={s} w={600} c={GRIS}>{lbl}</Tx>
        <Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>t (s)</Tx>
        {courbes.map((c, i) => <path key={i} d={trace(c, i === 0 && t != null ? Math.min(t, tMax) : tMax)} fill="none" stroke={c.couleur || BLEU} strokeWidth={i === 0 ? 3.2 : 2.4} strokeDasharray={c.dash ? '6 5' : undefined} strokeLinecap="round"/>)}
        {pointsMesure && pointsMesure.map((p, i) => <circle key={i} cx={gx(p.t)} cy={gy(mode === 'ln' ? Math.log(p.c / c0.b) : 1000 * p.c)} r="4" fill="#fff" stroke={ORANGE} strokeWidth="2.2"/>)}
        {demi && mode === 'c' && Number.isFinite(t12) && t12 < tMax && <g>
          <line x1={x0} x2={gx(t12)} y1={gy(500 * c0.b)} y2={gy(500 * c0.b)} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="5 4"/>
          <line x1={gx(t12)} x2={gx(t12)} y1={gy(500 * c0.b)} y2={y0} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="5 4"/>
          <Tx x={gx(t12) + 6} y={y0 - 8} a="start" s={s} c={ORANGE}>t½</Tx>
        </g>}
        {t != null && c0 && t <= tMax && <circle cx={gx(t)} cy={gy(val(c0, t))} r="6" fill={c0.couleur || BLEU} stroke="#fff" strokeWidth="2"/>}
      </svg>
    </div>);
}

// ---------- droite d’Arrhenius ----------
// pts : [{ T (°C), k }] ; droite : tracer la droite des moindres carrés ; unite : libellé de k
export function GrapheArr({ pts, droite = true, etroit = false, carte = false, titre, unite = 'L·mol⁻¹·s⁻¹' }) {
  const W = carte ? 300 : 520, H = carte ? 210 : 300, x0 = carte ? 44 : 62, x1 = W - 18, y0 = H - (carte ? 34 : 44), y1 = carte ? 20 : 28;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const P = pts.map(p => ({ ...p, x: 1000 / M.kelvin(p.T), y: Math.log(p.k) }));
  const xs = P.map(p => p.x), ys = P.map(p => p.y);
  const xa = Math.floor((Math.min(...xs) - 0.02) * 20) / 20, xb = Math.ceil((Math.max(...xs) + 0.02) * 20) / 20;
  const ya = Math.floor(Math.min(...ys) - 0.3), yb = Math.ceil(Math.max(...ys) + 0.3);
  const gx = x => x0 + (x1 - x0) * (x - xa) / (xb - xa), gy = y => y0 - (y0 - y1) * (y - ya) / (yb - ya);
  const D = P.length >= 2 ? M.droite(P) : null;
  const ticksX = Array.from({ length: Math.round((xb - xa) / 0.05) + 1 }, (_, i) => xa + 0.05 * i);
  const pasY = yb - ya > 4 ? 1 : 0.5, ticksY = Array.from({ length: Math.round((yb - ya) / pasY) + 1 }, (_, i) => ya + pasY * i);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -36 ${W} ${H + 36}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`Logarithme de la constante de vitesse en fonction de l’inverse de la température : ${P.length} points${D && droite ? ', alignés sur une droite de pente négative' : ''}`}>
        {!carte && ticksY.map(v => <line key={`y${v}`} x1={x0} x2={x1} y1={gy(v)} y2={gy(v)} stroke="#eef2f7"/>)}
        {!carte && ticksX.map(v => <line key={`x${v}`} x1={gx(v)} x2={gx(v)} y1={y0} y2={y1} stroke="#eef2f7"/>)}
        {ticksY.map(v => <Tx key={v} x={x0 - 6} y={gy(v) + 4.5} a="end" s={s} w={600} c={GRIS}>{nb(v, pasY < 1 ? 1 : 0)}</Tx>)}
        {ticksX.filter((v, i) => !carte || i % 2 === 0).map(v => <Tx key={v} x={gx(v)} y={y0 + 17} s={s} w={600} c={GRIS}>{nb(v, 2)}</Tx>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 12} a="start" s={s} w={600} c={GRIS}>ln k</Tx>
        <Tx x={x1} y={H - 6} a="end" s={s} w={600} c={GRIS}>1/T (10⁻³ K⁻¹)</Tx>
        {D && droite && <line x1={gx(xa)} x2={gx(xb)} y1={gy(D.o + D.p * xa)} y2={gy(D.o + D.p * xb)} stroke={ORANGE} strokeWidth="2.4" strokeDasharray="7 5"/>}
        {P.map((p, i) => <g key={i}><circle cx={gx(p.x)} cy={gy(p.y)} r={carte ? 4.5 : 6} fill={BLEU} stroke="#fff" strokeWidth="2"/>{!carte && <Tx x={gx(p.x) + (gx(p.x) > W - 90 ? -9 : 9)} y={gy(p.y) - 9} a={gx(p.x) > W - 90 ? 'end' : 'start'} s={s * 0.95} c={BLEU} w={600}>{`${p.T} °C`}</Tx>}</g>)}
      </svg>
      {!carte && <div style={{ fontSize: 12.5, color: KIT.txt2, margin: '4px 6px 0', textAlign: 'center' }}>k en {unite} ; T en kelvins (T = θ + 273,15)</div>}
    </div>);
}

// ---------- schémas des cartes « À retenir » ----------
export function SvgTechnique() {
  const lignes = [['espèce colorée ?', 'spectrophotométrie', '#7c3aed'], ['ions qui changent ?', 'conductimétrie', BLEU], ['H₃O⁺ ou HO⁻ ?', 'pH-métrie', VERT], ['gaz formé ?', 'volume ou pression', ORANGE]];
  return (<svg viewBox="0 0 300 196" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Choisir la technique de suivi : une espèce colorée, la spectrophotométrie ; des ions qui changent, la conductimétrie ; des ions oxonium ou hydroxyde, la pH-métrie ; un gaz formé, une mesure de volume ou de pression">
    <Tx x={150} y={22} s={14}>Quelle grandeur varie ?</Tx>
    {lignes.map(([q, r, c], i) => <g key={i}>
      <rect x="10" y={36 + 39 * i} width="128" height="30" rx="8" fill="#f1f5f9" stroke="#cbd5e1"/>
      <Tx x={74} y={56 + 39 * i} s={12.5} w={600} c={INK}>{q}</Tx>
      <Fl x1={142} y1={51 + 39 * i} x2={164} y2={51 + 39 * i} c={GRIS} w={2} t={7}/>
      <rect x="168" y={36 + 39 * i} width="124" height="30" rx="8" fill="#fff" stroke={c} strokeWidth="1.8"/>
      <Tx x={230} y={56 + 39 * i} s={12.5} c={c}>{r}</Tx>
    </g>)}
  </svg>);
}
export function SvgDegenerescence() {
  return (<svg viewBox="0 0 300 176" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Dégénérescence de l’ordre : l’ester en grand excès garde une concentration presque constante, la vitesse ne dépend plus que de la concentration en ions hydroxyde, avec une constante apparente k prime égale à k fois la concentration initiale en ester">
    {Array.from({ length: 14 }, (_, i) => <Entite key={i} t="E" x={30 + (i % 7) * 40} y={24 + Math.floor(i / 7) * 30} a={i * 7}/>)}
    {[0, 1].map(i => <Entite key={`h${i}`} t="HO" x={90 + 120 * i} y={39}/>)}
    <Tx x={150} y={86} s={12.5} w={600} c={GRIS}>ester en grand excès : [E] ≈ [E]₀</Tx>
    <Tx x={150} y={118} s={15} w={600}>v = k·[E]·[HO⁻] ≈ k′·[HO⁻]</Tx>
    <Tx x={150} y={152} s={15} c={ORANGE}>k′ = k·[E]₀ (en s⁻¹)</Tx>
  </svg>);
}
export function SvgOrdre1() {
  const x0 = 56, x1 = 290, y0 = 150, y1 = 26, tau = 46;
  const gx = t => x0 + t, gy = c => y0 - (y0 - y1) * c;
  const d = Array.from({ length: 61 }, (_, i) => i * 4.2).map((t, i) => `${i ? 'L' : 'M'} ${gx(t).toFixed(1)} ${gy(Math.exp(-t * Math.LN2 / tau)).toFixed(1)}`).join(' ');
  return (<svg viewBox="0 0 300 186" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Ordre 1 : la concentration est divisée par deux à chaque temps de demi-réaction, toujours le même ; il faut environ sept temps de demi-réaction pour transformer 99 pour cent du réactif">
    <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.5"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.5"/>
    <path d={d} fill="none" stroke={BLEU} strokeWidth="3"/>
    {[1, 2, 3].map(n => <g key={n}><line x1={gx(n * tau)} x2={gx(n * tau)} y1={y0} y2={gy(2 ** -n)} stroke={ORANGE} strokeWidth="1.5" strokeDasharray="4 3"/></g>)}
    <Tx x={gx(tau / 2)} y={y0 + 16} s={12} c={ORANGE}>t½</Tx><Tx x={gx(1.5 * tau)} y={y0 + 16} s={12} c={ORANGE}>t½</Tx><Tx x={gx(2.5 * tau)} y={y0 + 16} s={12} c={ORANGE}>t½</Tx>
    {[[1, '[HO⁻]₀'], [0.5, '½'], [0.25, '¼']].map(([c, l]) => <Tx key={l} x={x0 - 4} y={gy(c) + 4} a="end" s={11.5} w={600} c={GRIS}>{l}</Tx>)}
    <Tx x={210} y={60} s={12.5} c={INK}>99 % transformé</Tx><Tx x={210} y={76} s={12.5} c={INK}>après ≈ 7 t½</Tx>
    <Tx x={x1} y={180} a="end" s={11.5} w={600} c={GRIS}>t</Tx>
  </svg>);
}
export function SvgLoiVitesse() {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Loi de vitesse : la vitesse volumique est égale à k fois la concentration en ester fois la concentration en ions hydroxyde ; k s’exprime en litre par mole et par seconde et ne dépend que de la température">
    <FormuleSvg x={150} y={42} s={18} parts={['v = k · [E] · [HO⁻]']}/>
    <Fl x1={113} y1={52} x2={96} y2={78} c={ORANGE} w={2} t={7}/><Fl x1={150} y1={52} x2={150} y2={78} c={BLEU} w={2} t={7}/><Fl x1={204} y1={52} x2={216} y2={78} c={BLEU} w={2} t={7}/>
    <Tx x={86} y={96} s={12.5} c={ORANGE}>dépend de T</Tx><Tx x={86} y={112} s={11.5} c={GRIS} w={600}>L·mol⁻¹·s⁻¹</Tx>
    <Tx x={150} y={96} s={12.5} c={BLEU}>ordre 1</Tx><Tx x={226} y={96} s={12.5} c={BLEU}>ordre 1</Tx>
    <Tx x={150} y={138} s={12} c={GRIS} w={600}>v en mol·L⁻¹·s⁻¹ ; ordre global 2</Tx>
  </svg>);
}
export function SvgChocs() {
  return (<svg viewBox="0 0 300 170" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Chocs efficaces : à gauche un choc trop faible, les entités rebondissent ; à droite un choc assez énergétique et bien orienté, les entités se transforment">
    <Entite t="E" x={46} y={66}/><Entite t="HO" x={86} y={66}/>
    <Fl x1={40} y1={92} x2={20} y2={112} c={GRIS} w={2} t={7}/><Fl x1={92} y1={92} x2={112} y2={112} c={GRIS} w={2} t={7}/>
    <Tx x={66} y={136} s={12.5} c={GRIS}>choc non efficace</Tx><Tx x={66} y={152} s={11.5} c={GRIS} w={600}>rebond</Tx>
    <polygon transform="translate(222 62) scale(0.9)" points="0,-20 5,-6 19,-6 8,3 12,17 0,8 -12,17 -8,3 -19,-6 -5,-6" fill="#fde047" stroke={ORANGE} strokeWidth="2"/>
    <Entite t="A" x={196} y={112}/><Entite t="Et" x={250} y={112}/>
    <Tx x={222} y={136} s={12.5} c={ORANGE}>choc efficace</Tx><Tx x={222} y={152} s={11.5} c={GRIS} w={600}>énergie ≥ Eₐ, bonne orientation</Tx>
    <Tx x={150} y={18} s={12.5} c={INK}>plus de chocs efficaces par seconde</Tx><Tx x={150} y={34} s={12.5} c={INK}>= réaction plus rapide</Tx>
  </svg>);
}
export function SvgArrhenius() {
  return (<svg viewBox="0 0 300 186" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Loi d’Arrhenius : k égale A fois exponentielle de moins Ea sur R T ; le tracé de ln k en fonction de 1 sur T est une droite de pente moins Ea sur R">
    <FormuleSvg x={150} y={30} s={16} parts={['k = A · exp(−', { h: 'Eₐ', b: 'R·T' }, ')']}/>
    <line x1="50" x2="270" y1="160" y2="160" stroke={GRIS} strokeWidth="1.5"/><line x1="50" x2="50" y1="160" y2="60" stroke={GRIS} strokeWidth="1.5"/>
    <line x1="64" y1="72" x2="256" y2="150" stroke={ORANGE} strokeWidth="2.6"/>
    {[[80, 78.5], [128, 98], [176, 117.5], [224, 137]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={BLEU} stroke="#fff" strokeWidth="1.6"/>)}
    <Tx x={56} y={56} a="start" s={12} w={600} c={GRIS}>ln k</Tx><Tx x={270} y={178} a="end" s={12} w={600} c={GRIS}>1/T</Tx>
    <FormuleSvg x={200} y={92} s={13.5} c={ORANGE} parts={['pente = −', { h: 'Eₐ', b: 'R' }]}/>
  </svg>);
}
