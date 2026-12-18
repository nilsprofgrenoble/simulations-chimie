// Scènes de la simulation 447 « Recristallisation : choisir le solvant et purifier » :
//  • Erlen : erlenmeyer d’eau et d’acide benzoïque sur une plaque chauffante (ou dans un bain de glace), thermomètre à faire glisser,
//    cristaux (gros si le refroidissement est lent, fins s’il est rapide), poudre non dissoute, grains insolubles, ébullition ;
//  • GrapheSol : solubilité de l’acide benzoïque dans l’eau en fonction de la température (valeurs tabulées), point de la solution ;
//  • Kofler : banc Kofler (début et fin de fusion de deux échantillons) ;
//  • schémas du parcours (précipitation, filtration à chaud, büchner, cristalliseur industriel) et des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./brecModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const nb = M.nbf;

// cristal en aiguille (prisme aplati)
const Cristal = ({ x, y, L = 14, a = 0, e = 3.2 }) => <g transform={`translate(${x} ${y}) rotate(${a})`}><polygon points={`${-L / 2},0 ${-L / 2 + e},${-e} ${L / 2 - e},${-e} ${L / 2},0 ${L / 2 - e},${e} ${-L / 2 + e},${e}`} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1"/><line x1={-L / 2 + e} x2={L / 2 - e} y1="0" y2="0" stroke="#cbd5e1" strokeWidth=".8"/></g>;

// ---------- erlenmeyer ----------
const E = { cx: 150, col: 17, haut: 92, epaule: 170, bas: 318, demi: 76 };
const erlPath = (d = 0) => `M ${E.cx - E.col + d} ${E.haut} L ${E.cx - E.col + d} ${E.epaule} L ${E.cx - E.demi + d} ${E.bas} Q ${E.cx - E.demi + d} ${E.bas + 6} ${E.cx - E.demi + 8 + d} ${E.bas + 6} L ${E.cx + E.demi - 8 - d} ${E.bas + 6} Q ${E.cx + E.demi - d} ${E.bas + 6} ${E.cx + E.demi - d} ${E.bas} L ${E.cx + E.col - d} ${E.epaule} L ${E.cx + E.col - d} ${E.haut}`;
const yNiveau = V => E.bas - 4 - Math.min(1, V / 250) * 196;            // 250 mL au col
const demiL = y => (y <= E.epaule ? E.col : E.col + (E.demi - E.col) * (y - E.epaule) / (E.bas - E.epaule));
const TH = { x: 300, y0: 320, y1: 110 };
const yT = T => TH.y0 - (TH.y0 - TH.y1) * T / 100;
// T : °C ; V : mL ; m : g d’acide ; filtre : grains insolubles retirés ; rapide : refroidissement rapide ; bain : 'plaque' | 'glace' | 'air'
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
export function Erlen({ T, V, m = M.M_ACIDE, filtre = false, rapide = false, bain = 'plaque', onT, invite = false, etroit = false, titre, ta = 0, montreValeurs = true, sansImpurete = false, legende = true, brut = false }) {
  const f = etroit ? 1.25 : 1, refPoignee = useSansDefilement(!!onT);
  const st = M.etat(m, V, T), yL = yNiveau(V);
  const chaudJamais = bain === 'plaque' && T >= 99;
  const nCr = Math.round(Math.min(46, st.cristaux * (rapide ? 9 : 4)));
  const cristaux = Array.from({ length: nCr }, (_, i) => {
    const y = E.bas - 6 - (rapide ? 26 : 14) * rnd0(i + 3) - (i % 3) * 3, dl = demiL(y) - 10;
    return <Cristal key={i} x={E.cx - dl + 2 * dl * rnd0(i + 11)} y={y} L={rapide ? 7 + 3 * rnd0(i) : 16 + 8 * rnd0(i)} e={rapide ? 1.8 : 3.4} a={-35 + 70 * rnd0(i + 21)}/>;
  });
  const enSuspension = rapide && st.cristaux > 0.05 ? Array.from({ length: 10 }, (_, i) => <Cristal key={`s${i}`} x={E.cx - 40 + 80 * rnd0(i + 50)} y={yL + 20 + (E.bas - yL - 40) * rnd0(i + 60) + 4 * Math.sin(ta * 3 + i)} L={6} e={1.6} a={60 * rnd0(i)}/>) : null;
  const nonDissous = (M.etat(m, V, 100).cristaux > 0.02 && st.cristaux > 0.02 && T >= 90) || (brut && st.cristaux > 0.02);   // brut pas encore chauffé, ou trop peu de solvant   // poudre qui ne se dissout pas, même à 100 °C (trop peu de solvant)
  const grains = !filtre ? Array.from({ length: 14 }, (_, i) => <circle key={`g${i}`} cx={E.cx - 50 + 100 * rnd0(i + 80)} cy={E.bas - 3 - 5 * rnd0(i + 90)} r={1.8 + 1.4 * rnd0(i + 7)} fill="#57534e"/>) : null;
  // impureté soluble : dissoute, donc répartie dans toute la solution (elle bouge un peu)
  const dissoute = sansImpurete || (brut && nonDissous) ? null : Array.from({ length: 22 }, (_, i) => {
    const y = yL + 8 + (E.bas - yL - 16) * rnd0(i + 300), dl = demiL(y) - 8;
    return <circle key={`d${i}`} cx={E.cx - dl + 2 * dl * rnd0(i + 310) + 2 * Math.sin(ta * 2 + i)} cy={y + 2 * Math.cos(ta * 2 + i)} r="2.3" fill="#a855f7" opacity=".75"/>;
  });
  const bulles = chaudJamais ? Array.from({ length: 12 }, (_, i) => { const ph = (ta * 0.8 + rnd0(i)) % 1, y = E.bas - 6 - ph * (E.bas - yL - 10); return <circle key={`b${i}`} cx={E.cx - 44 + 88 * rnd0(i + 30) + 3 * Math.sin(ph * 8)} cy={y} r={2 + 2 * rnd0(i + 4)} fill="none" stroke="#7dd3fc" strokeWidth="1.3"/>; }) : null;
  const reglerT = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); const v = Math.round(Math.max(0, Math.min(100, (TH.y0 - Y) / (TH.y0 - TH.y1) * 100)) / M.PAS_T) * M.PAS_T; onT(v); };
  const sature = T < 100 && st.cristaux > 0.005 && !nonDissous;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 380 420" style={{ ...cadre, maxWidth: 420, userSelect: 'none' }} role="img" aria-label={`Erlenmeyer contenant ${V} mL d’eau et ${nb(m, 1)} g d’acide benzoïque à ${T} °C${bain === 'glace' ? ', dans un bain de glace' : bain === 'plaque' ? ', sur une plaque chauffante' : ''} : ${nonDissous ? 'une partie du solide ne se dissout pas' : st.cristaux > 0.005 ? `des cristaux ${rapide ? 'fins' : 'en aiguilles'} se sont formés` : 'tout est dissous'}${!filtre ? ' ; des grains insolubles restent au fond' : ''}`}>
        <defs>
          <linearGradient id="brec-eau" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f0f9ff"/><stop offset="1" stopColor="#dbeafe"/></linearGradient>
          <linearGradient id="brec-glace" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#bae6fd"/></linearGradient>
        </defs>
        <rect x="8" y="392" width="364" height="10" rx="4" fill="#cbd5e1"/>
        {bain === 'plaque' && <g>
          <rect x="54" y="330" width="192" height="58" rx="8" fill="#e2e8f0" stroke={VERRE} strokeWidth="1.6"/>
          <rect x="66" y="324" width="168" height="8" rx="3" fill={T >= 60 ? '#f97316' : '#94a3b8'} opacity={T >= 60 ? 0.85 : 1}/>
          <circle cx="226" cy="360" r="8" fill="#fff" stroke={VERRE} strokeWidth="1.5"/><line x1="226" y1="360" x2="231" y2="355" stroke={INK} strokeWidth="1.6"/>
          <Tx x={110} y={366} s={11.5 * f} c={GRIS} w={600}>plaque chauffante</Tx>
        </g>}
        {bain === 'glace' && <g>
          <path d="M 42 236 L 42 382 Q 42 388 48 388 L 252 388 Q 258 388 258 382 L 258 236" fill="none" stroke={VERRE} strokeWidth="2.2"/>
          <rect x="44" y="250" width="212" height="136" fill="url(#brec-glace)"/>
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={50 + 22 * i + 6 * rnd0(i)} y={254 + 8 * rnd0(i + 5)} width="14" height="12" rx="3" fill="#fff" stroke="#93c5fd" strokeWidth="1" transform={`rotate(${-20 + 40 * rnd0(i + 9)} ${57 + 22 * i} 260)`}/>)}
          <Tx x={150} y={384} s={11.5 * f} c={BLEU} w={600}>bain d’eau glacée</Tx>
        </g>}
        <path d={`${erlPath()} Z`} fill="#fff"/>
        <clipPath id="brec-clip"><path d={`${erlPath(1.5)} Z`}/></clipPath>
        <g clipPath="url(#brec-clip)">
          <rect x={E.cx - E.demi} y={yL} width={2 * E.demi} height={E.bas - yL + 8} fill="url(#brec-eau)"/>
          {grains}
          {dissoute}
          {nonDissous && Array.from({ length: Math.min(40, Math.round(st.cristaux * 12)) }, (_, i) => <circle key={`p${i}`} cx={E.cx - 48 + 96 * rnd0(i + 40)} cy={E.bas - 3 - 9 * rnd0(i + 41)} r={2.4} fill="#f8fafc" stroke="#94a3b8" strokeWidth=".8"/>)}
          {!nonDissous && cristaux}
          {enSuspension}
          {bulles}
        </g>
        <path d={erlPath()} fill="none" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
        <line x1={E.cx - demiL(yL) + 3} x2={E.cx + demiL(yL) - 3} y1={yL} y2={yL} stroke="#93c5fd" strokeWidth="1.6"/>
        {!filtre && <g><line x1={E.cx - 60} y1={E.bas - 4} x2={26} y2={E.bas - 40} stroke={GRIS} strokeWidth="1.2"/><Tx x={10} y={E.bas - 46} a="start" s={11.5 * f} c="#57534e">grains</Tx><Tx x={10} y={E.bas - 32 + 0} a="start" s={11.5 * f} c="#57534e">insolubles</Tx></g>}
        {[100, 150, 200].map(v => <g key={v}><line x1={E.cx - demiL(yNiveau(v)) + 4} x2={E.cx - demiL(yNiveau(v)) + 16} y1={yNiveau(v)} y2={yNiveau(v)} stroke="#cbd5e1" strokeWidth="1.3"/></g>)}
        {/* thermomètre plongé (réglable) */}
        <rect x={TH.x - 7} y={TH.y1 - 8} width="14" height={TH.y0 - TH.y1 + 14} rx="7" fill="#fff" stroke={VERRE} strokeWidth="1.8"/>
        <rect x={TH.x - 3.5} y={yT(T)} width="7" height={TH.y0 + 6 - yT(T)} rx="3.5" fill={ROUGE}/>
        <circle cx={TH.x} cy={TH.y0 + 14} r="10" fill={ROUGE} stroke={VERRE} strokeWidth="1.8"/>
        {[0, 20, 40, 60, 80, 100].map(c => <g key={c}><line x1={TH.x - 12} x2={TH.x - 7} y1={yT(c)} y2={yT(c)} stroke={GRIS} strokeWidth="1.3"/><Tx x={TH.x + 12} y={yT(c) + 4} a="start" s={11 * f} w={600} c={GRIS}>{c}</Tx></g>)}
        <Tx x={TH.x} y={TH.y1 - 30} s={11.5 * f} c={GRIS} w={600}>T du mélange (°C)</Tx>
        {onT && <g ref={refPoignee} role="slider" tabIndex={0} aria-label="Température du mélange" aria-valuemin={0} aria-valuemax={100} aria-valuenow={T} aria-valuetext={`${T} degrés Celsius`} className="brec-poignee"
          onKeyDown={ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? M.PAS_T : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -M.PAS_T : 0; if (d) { ev.preventDefault(); onT(Math.max(0, Math.min(100, T + d))); } }}
          onPointerDown={ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); reglerT(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); reglerT(ev); } }}>
          <rect x={TH.x - 40} y={TH.y1 - 28} width="80" height={TH.y0 - TH.y1 + 56} fill="transparent"/>
          {invite && <circle className="brec-pulse" cx={TH.x} cy={yT(T)} r={etroit ? 24 : 16} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          <circle className="brec-anneau" cx={TH.x} cy={yT(T)} r={etroit ? 15 : 10} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
          <Tx x={TH.x} y={TH.y1 - 13} s={12 * f} c="#c2410c">↕ glisser</Tx>
        </g>}
        {montreValeurs && <Tx x={E.cx} y={36} s={14 * f}>{`${V} mL d’eau · ${T} °C`}</Tx>}
        {montreValeurs && <Tx x={E.cx} y={58} s={12.5 * f} c={brut && nonDissous ? GRIS : nonDissous ? ROUGE : sature ? ORANGE : VERT}>{brut && nonDissous ? 'le brut, pas encore dissous' : nonDissous ? 'du solide ne se dissout pas' : sature ? 'des cristaux se forment' : 'tout est dissous'}</Tx>}
      </svg>
      {legende && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', justifyContent: 'center', fontSize: 12.5, color: KIT.txt, marginTop: 4 }}>
        <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#a855f7', marginRight: 4, verticalAlign: 'middle' }}/>impureté soluble : dissoute, dans toute la solution</span>
        <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#57534e', marginRight: 4, verticalAlign: 'middle' }}/>grains insolubles : au fond, retirés par la filtration à chaud</span>
        <span><span style={{ display: 'inline-block', width: 14, height: 7, background: '#f8fafc', border: '1px solid #94a3b8', marginRight: 4, verticalAlign: 'middle' }}/>cristaux d’acide benzoïque</span>
        <span>l’acide dissous ne se voit pas</span>
      </div>}
    </div>);
}

// ---------- courbe de solubilité ----------
// point : { T, c } (c en g/L) ; lignes : concentrations horizontales ; vmin : tracer la lecture à 100 °C
export function GrapheSol({ point = null, lignes = [], etroit = false, carte = false, titre, marques = true, autres = null }) {
  const W = carte ? 300 : 520, H = carte ? 210 : 310, x0 = carte ? 40 : 58, x1 = W - 16, y0 = H - (carte ? 30 : 42), y1 = carte ? 20 : 28;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1), cMax = 60;
  const gx = T => x0 + (x1 - x0) * T / 100, gy = c => y0 - (y0 - y1) * Math.min(c, cMax) / cMax;
  const d = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'} ${gx(i).toFixed(1)} ${gy(M.sol(i)).toFixed(1)}`).join(' ');
  const ticksT = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], ticksC = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
  const sat = point && point.c > M.sol(point.T) + 1e-9;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -36 ${W} ${H + 36}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`Solubilité de l’acide benzoïque dans l’eau en fonction de la température : 1,7 g/L à 0 °C, environ 56 g/L à 100 °C${point ? ` ; point de la solution à ${Math.round(point.T)} °C, ${sat ? 'au-dessus de la courbe : des cristaux se forment' : 'sous la courbe : tout est dissous'}` : ''}`}>
        {!carte && ticksC.map(c => <line key={`c${c}`} x1={x0} x2={x1} y1={gy(c)} y2={gy(c)} stroke={c % 10 === 0 ? '#e2e8f0' : '#f1f5f9'}/>)}
        {!carte && ticksT.map(T => <line key={`t${T}`} x1={gx(T)} x2={gx(T)} y1={y0} y2={y1} stroke="#f1f5f9"/>)}
        {!carte && <path d={`${d} L ${gx(100)} ${gy(cMax)} L ${gx(0)} ${gy(cMax)} Z`} fill="#fff7ed" opacity=".7"/>}
        {!carte && <Tx x={gx(22)} y={gy(46)} s={s} c="#c2410c" w={600}>cristaux + solution saturée</Tx>}
        {!carte && <Tx x={gx(68)} y={gy(4)} s={s} c={BLEU} w={600}>tout est dissous</Tx>}
        {ticksC.filter(c => c % (carte ? 20 : 10) === 0).map(c => <Tx key={c} x={x0 - 6} y={gy(c) + 4.5} a="end" s={s} w={600} c={GRIS}>{c}</Tx>)}
        {ticksT.filter(T => T % (carte || etroit ? 20 : 10) === 0).map(T => <Tx key={T} x={gx(T)} y={y0 + 17} s={s} w={600} c={GRIS}>{T}</Tx>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 12} a="start" s={s} w={600} c={GRIS}>s (g/L)</Tx>
        <Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>T (°C)</Tx>
        {autres && autres.map((o, i) => <path key={i} d={Array.from({ length: 101 }, (_, j) => `${j ? 'L' : 'M'} ${gx(j).toFixed(1)} ${gy(o.f(j)).toFixed(1)}`).join(' ')} fill="none" stroke={o.c} strokeWidth="2.6" strokeDasharray={o.dash ? '6 4' : undefined}/>)}
        <path d={d} fill="none" stroke={BLEU} strokeWidth="3.2" strokeLinecap="round"/>
        {marques && M.TABLE.map(([T, c]) => <circle key={T} cx={gx(T)} cy={gy(c)} r={carte ? 3 : 4} fill="#fff" stroke={BLEU} strokeWidth="2"/>)}
        {lignes.map((c, i) => <g key={i}><line x1={x0} x2={x1} y1={gy(c)} y2={gy(c)} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="6 4"/></g>)}
        {point && sat && <g><line x1={gx(point.T)} x2={gx(point.T)} y1={gy(Math.min(point.c, cMax)) + 8} y2={gy(M.sol(point.T)) - 8} stroke={GRIS} strokeWidth="1.4" strokeDasharray="3 3"/>
          <circle cx={gx(point.T)} cy={gy(M.sol(point.T))} r="6" fill={BLEU} stroke="#fff" strokeWidth="2"/>
          <Tx x={gx(point.T) + (point.T > 70 ? -10 : 10)} y={gy(M.sol(point.T)) - 10} a={point.T > 70 ? 'end' : 'start'} s={s} c={BLEU}>eau mère</Tx></g>}
        {point && <g><circle cx={gx(point.T)} cy={gy(Math.min(point.c, cMax))} r="7" fill={sat ? ORANGE : VERT} stroke="#fff" strokeWidth="2.2"/>
          {point.c > cMax && <Tx x={gx(point.T) - 10} y={gy(cMax) + 18} a="end" s={s} c={ORANGE}>{`${nb(point.c, 0)} g/L ↑`}</Tx>}</g>}
      </svg>
    </div>);
}

// ---------- banc Kofler ----------
// ech : [{ nom, debut, fin }] ; temperatures du banc de 90 à 140 °C
export function Kofler({ ech, etroit = false, carte = false, titre }) {
  const W = carte ? 300 : 520, x0 = carte ? 20 : 30, x1 = W - (carte ? 20 : 30), T0 = 95, T1 = 135, Y0 = carte ? 100 : 112, PAS = carte ? 52 : 60, H = Y0 + PAS * (ech.length - 1) + 40;
  const gx = T => x0 + (x1 - x0) * (T - T0) / (T1 - T0), s = (carte ? 12 : 13) * (etroit && !carte ? 1.25 : 1);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`Banc Kofler : ${ech.map(e => `${e.nom}, fusion de ${e.debut} à ${e.fin} °C`).join(' ; ')} ; l’acide benzoïque pur fond à 122 °C`}>
        <defs><linearGradient id="brec-banc" x1="0" x2="1"><stop offset="0" stopColor="#fde68a"/><stop offset="1" stopColor="#f87171"/></linearGradient></defs>
        <rect x={x0} y={22} width={x1 - x0} height={18} rx="4" fill="url(#brec-banc)" stroke="#b45309" strokeWidth="1.2"/>
        {[100, 110, 120, 130].map(T => <g key={T}><line x1={gx(T)} x2={gx(T)} y1={40} y2={48} stroke={GRIS} strokeWidth="1.4"/><Tx x={gx(T)} y={62} s={s} w={600} c={GRIS}>{`${T} °C`}</Tx></g>)}
        <line x1={gx(122)} x2={gx(122)} y1={16} y2={H - 10} stroke={VERT} strokeWidth="1.6" strokeDasharray="4 3"/>
        <Tx x={gx(122) + 4} y={14} a="start" s={s * 0.92} c={VERT}>pur : 122 °C</Tx>
        {ech.map((e, i) => { const y = Y0 + PAS * i; return <g key={i}>
          <Tx x={x0} y={y - 12} a="start" s={s} c={INK}>{e.nom}</Tx>
          <rect x={x0} y={y - 4} width={gx(e.debut) - x0} height="12" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1"/>
          {Array.from({ length: Math.max(1, Math.floor((gx(e.debut) - x0) / 9)) }, (_, j) => <circle key={j} cx={x0 + 5 + 9 * j} cy={y + 2} r="2.2" fill="#e2e8f0"/>)}
          <rect x={gx(e.debut)} y={y - 2} width={Math.max(2, gx(e.fin) - gx(e.debut))} height="10" rx="3" fill="#cbd5e1" opacity=".9"/>
          <rect x={gx(e.fin)} y={y} width={x1 - gx(e.fin)} height="6" rx="3" fill="#bfdbfe" opacity=".8"/>
          <Tx x={(gx(e.debut) + gx(e.fin)) / 2} y={y + 26} s={s} c={ORANGE}>{e.debut === e.fin ? `${e.fin} °C` : `${e.debut} à ${e.fin} °C`}</Tx>
        </g>; })}
      </svg>
      {!carte && <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center', marginTop: 4 }}>blanc : solide · gris : fusion en cours · bleu : liquide</div>}
    </div>);
}

// ---------- schémas du parcours ----------
export function SvgPrecipitation({ carte = false }) {
  const W = carte ? 300 : 420;
  return (<svg viewBox={`0 0 ${W} 250`} style={{ ...cadre, maxWidth: carte ? 320 : 440 }} role="img" aria-label="Précipitation : on ajoute de l’acide chlorhydrique à une solution de benzoate de sodium jusqu’à pH 2, l’acide benzoïque peu soluble précipite ; le bain de glace diminue encore sa solubilité">
    <rect x="30" y="150" width="150" height="80" rx="6" fill="#e0f2fe" stroke={VERRE} strokeWidth="1.6"/>
    <path d="M 60 70 L 60 222 Q 60 228 66 228 L 144 228 Q 150 228 150 222 L 150 70" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
    <rect x="62" y="122" width="86" height="104" fill="#f0f9ff"/>
    {Array.from({ length: 26 }, (_, i) => <Cristal key={i} x={70 + 70 * rnd0(i + 4)} y={160 + 62 * rnd0(i + 8)} L={9} e={2} a={180 * rnd0(i)}/>)}
    <rect x="96" y="10" width="10" height="70" rx="3" fill="#fff" stroke={VERRE} strokeWidth="1.6"/>
    <circle cx="101" cy="94" r="3.5" fill="#93c5fd"/><circle cx="101" cy="108" r="3" fill="#93c5fd"/>
    <Tx x={112} y={30} a="start" s={12.5} c={INK}>HCl</Tx>
    <Tx x={105} y={244} s={12} c={BLEU} w={600}>bain de glace</Tx>
    <FormuleSvg x={carte ? 240 : 300} y={70} s={carte ? 12.5 : 14} parts={['C₆H₅COO⁻ + H₃O⁺']}/>
    <Fl x1={carte ? 240 : 300} y1={80} x2={carte ? 240 : 300} y2={104} c={GRIS} w={2} t={7}/>
    <FormuleSvg x={carte ? 240 : 300} y={124} s={carte ? 12.5 : 14} parts={['C₆H₅COOH (s)']}/>
    <Tx x={carte ? 240 : 300} y={160} s={carte ? 11.5 : 12.5} c={ORANGE}>pH ≈ 2 &lt; pKa = 4,2</Tx>
    <Tx x={carte ? 240 : 300} y={178} s={carte ? 11.5 : 12.5} c={GRIS} w={600}>forme acide, peu soluble</Tx>
  </svg>);
}
export function SvgFiltrationChaud() {
  return (<svg viewBox="0 0 420 300" style={{ ...cadre, maxWidth: 440 }} role="img" aria-label="Filtration à chaud : la solution bouillante passe à travers un filtre plissé dans un entonnoir préchauffé ; les grains insolubles restent sur le filtre, l’acide benzoïque dissous passe dans l’erlenmeyer chaud">
    <path d="M 120 40 L 300 40 L 226 140 L 194 140 Z" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
    {Array.from({ length: 7 }, (_, i) => <line key={i} x1={140 + 23 * i} y1={44} x2={198 + 4 * i} y2={136} stroke="#e7e5e4" strokeWidth="1.4"/>)}
    <path d="M 134 50 L 286 50 L 224 132 L 196 132 Z" fill="#dbeafe" opacity=".7"/>
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={196 + 28 * rnd0(i + 3)} cy={118 + 12 * rnd0(i + 5)} r="2.4" fill="#57534e"/>)}
    <rect x="203" y="140" width="14" height="44" fill="#fff" stroke={VERRE} strokeWidth="2"/>
    {[0, 1, 2].map(i => <circle key={i} cx="210" cy={196 + 14 * i} r="3" fill="#93c5fd"/>)}
    <path d="M 160 230 L 160 286 L 260 286 L 260 230 Q 210 216 160 230" fill="#f0f9ff" stroke={VERRE} strokeWidth="2"/>
    <Tx x={330} y={76} a="start" s={13} c="#57534e">grains insolubles</Tx><line x1={326} y1={72} x2={226} y2={122} stroke={GRIS} strokeWidth="1.2"/>
    <Tx x={330} y={110} a="start" s={13} c={ORANGE}>tout reste chaud</Tx>
    <Tx x={276} y={260} a="start" s={13} c={BLEU}>filtrat limpide</Tx>
    <Tx x={56} y={150} a="middle" s={13} c={GRIS} w={600}>filtre plissé</Tx><line x1={90} y1={146} x2={150} y2={80} stroke={GRIS} strokeWidth="1.2"/>
  </svg>);
}
export function SvgBuchner({ carte = false }) {
  const W = carte ? 300 : 420;
  return (<svg viewBox={`0 0 ${W} 250`} style={{ ...cadre, maxWidth: carte ? 320 : 440 }} role="img" aria-label="Essorage sur büchner et lavage : on rince les cristaux avec un peu d’eau glacée pour entraîner l’eau mère qui contient les impuretés solubles, sans redissoudre le produit">
    <path d="M 60 50 L 180 50 L 172 104 L 68 104 Z" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
    <rect x="68" y="92" width="104" height="10" fill="#f1f5f9"/>
    {Array.from({ length: 20 }, (_, i) => <Cristal key={i} x={74 + 92 * rnd0(i + 2)} y={86 + 6 * rnd0(i)} L={11} e={2.4} a={160 * rnd0(i + 5)}/>)}
    <rect x="112" y="104" width="16" height="40" fill="#fff" stroke={VERRE} strokeWidth="2"/>
    <path d="M 70 150 L 70 226 Q 70 232 76 232 L 164 232 Q 170 232 170 226 L 170 150 Z" fill="#fff" stroke={VERRE} strokeWidth="2"/>
    <rect x="72" y="200" width="96" height="30" fill="#fef9c3"/>
    <line x1="170" y1="170" x2={carte ? 210 : 240} y2="170" stroke={VERRE} strokeWidth="4"/>
    <Tx x={carte ? 214 : 246} y={174} a="start" s={12} c={GRIS} w={600}>vide</Tx>
    <rect x="96" y="10" width="44" height="24" rx="4" fill="#e0f2fe" stroke={VERRE} strokeWidth="1.4"/>
    <circle cx="118" cy="44" r="2.6" fill="#7dd3fc"/>
    <Tx x={carte ? 150 : 150} y={28} a="start" s={12} c={BLEU}> eau glacée, peu</Tx>
    <Tx x={120} y={246} s={12} c="#a16207" w={600}>eau mère (impuretés solubles)</Tx>
  </svg>);
}
export function SvgCristalliseur({ rampe = true }) {
  return (<svg viewBox="0 0 420 270" style={{ ...cadre, maxWidth: 440 }} role="img" aria-label="Cristalliseur industriel : cuve agitée à double enveloppe parcourue par un fluide de refroidissement ; la température suit une rampe lente et l’agitation est modérée">
    <path d="M 60 50 L 60 200 Q 60 238 110 238 L 190 238 Q 240 238 240 200 L 240 50" fill="#dbeafe" stroke={VERRE} strokeWidth="3"/>
    <path d="M 70 60 L 70 198 Q 70 228 112 228 L 188 228 Q 230 228 230 198 L 230 60" fill="#f0f9ff" stroke="#93c5fd" strokeWidth="1.5"/>
    <line x1="150" y1="20" x2="150" y2="196" stroke={INK} strokeWidth="4"/><rect x="140" y="8" width="20" height="16" rx="3" fill="#334155"/>
    <path d="M 112 196 L 188 196 M 118 186 L 112 206 M 182 186 L 188 206" stroke={INK} strokeWidth="5" strokeLinecap="round"/>
    {Array.from({ length: 22 }, (_, i) => <Cristal key={i} x={88 + 124 * rnd0(i + 3)} y={90 + 120 * rnd0(i + 9)} L={12} e={2.6} a={180 * rnd0(i)}/>)}
    <Fl x1={20} y1={214} x2={56} y2={214} c={BLEU} w={3}/><Tx x={14} y={236} a="start" s={12} c={BLEU}>fluide froid</Tx>
    <Fl x1={244} y1={66} x2={280} y2={66} c={ROUGE} w={3}/>
    <Tx x={150} y={258} s={12.5} c={GRIS} w={600}>double enveloppe · agitation modérée</Tx>
    {rampe && <g>
      <line x1="300" x2="404" y1="200" y2="200" stroke={GRIS} strokeWidth="1.4"/><line x1="300" x2="300" y1="200" y2="100" stroke={GRIS} strokeWidth="1.4"/>
      <path d="M 302 108 L 400 186" stroke={ORANGE} strokeWidth="3"/>
      <path d="M 302 108 Q 310 196 340 196 L 400 196" stroke={ROUGE} strokeWidth="2" strokeDasharray="5 4" fill="none"/>
      <Tx x={306} y={96} a="start" s={12} c={GRIS} w={600}>T</Tx><Tx x={404} y={216} a="end" s={12} c={GRIS} w={600}>temps</Tx>
      <Tx x={352} y={130} a="start" s={11.5} c={ORANGE}>rampe lente</Tx><Tx x={318} y={186} a="start" s={11.5} c={ROUGE}>trop brutal</Tx>
    </g>}
  </svg>);
}
// deux erlenmeyers : refroidissement lent / rapide
export function SvgLentRapide({ carte = false }) {
  const W = 300;
  const un = (x, rapide) => <g>
    <path d={`M ${x - 14} 30 L ${x - 14} 70 L ${x - 52} 150 Q ${x - 52} 156 ${x - 46} 156 L ${x + 46} 156 Q ${x + 52} 156 ${x + 52} 150 L ${x + 14} 70 L ${x + 14} 30`} fill="#f0f9ff" stroke={VERRE} strokeWidth="2"/>
    {Array.from({ length: rapide ? 34 : 8 }, (_, i) => <Cristal key={i} x={x - 36 + 72 * rnd0(i + (rapide ? 50 : 10))} y={150 - (rapide ? 14 : 8) * rnd0(i + 3)} L={rapide ? 6 : 22} e={rapide ? 1.6 : 4} a={-30 + 60 * rnd0(i + 7)}/>)}
    <Tx x={x} y={180} s={12.5} c={rapide ? ROUGE : VERT}>{rapide ? 'rapide' : 'lent'}</Tx>
    <Tx x={x} y={196} s={11.5} c={GRIS} w={600}>{rapide ? 'fins, impuretés piégées' : 'gros, plus purs'}</Tx>
  </g>;
  return (<svg viewBox={`0 0 ${W} 206`} style={{ ...cadre, maxWidth: carte ? 320 : 420 }} role="img" aria-label="Refroidissement lent : peu de gros cristaux, plus purs ; refroidissement rapide : beaucoup de cristaux fins qui piègent des impuretés">
    {un(80, false)}{un(220, true)}
  </svg>);
}

// ---------- schémas des cartes ----------
export function SvgBonSolvant() {
  const x0 = 40, x1 = 286, y0 = 150, y1 = 30, gx = t => x0 + (x1 - x0) * t / 100, gy = c => y0 - (y0 - y1) * c;
  const bon = t => 0.04 + 0.9 * (t / 100) ** 2.6, trop = t => 0.7 + 0.25 * t / 100, peu = t => 0.02 + 0.06 * t / 100;
  const tr = f => Array.from({ length: 51 }, (_, i) => `${i ? 'L' : 'M'} ${gx(2 * i).toFixed(1)} ${gy(f(2 * i)).toFixed(1)}`).join(' ');
  return (<svg viewBox="0 0 300 190" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Bon solvant de recristallisation : solubilité faible à froid et forte à chaud ; un solvant qui dissout trop à froid ou trop peu à chaud ne convient pas">
    <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.5"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.5"/>
    <path d={tr(trop)} fill="none" stroke={ROUGE} strokeWidth="2.4" strokeDasharray="6 4"/><path d={tr(peu)} fill="none" stroke={GRIS} strokeWidth="2.4" strokeDasharray="6 4"/>
    <path d={tr(bon)} fill="none" stroke={VERT} strokeWidth="3.2"/>
    <Tx x={gx(6)} y={gy(0.78) - 8} a="start" s={12} c={ROUGE}>trop soluble à froid</Tx>
    <Tx x={gx(52)} y={gy(0.42)} a="end" s={12} c={VERT}>bon solvant</Tx>
    <Tx x={gx(98)} y={gy(0.08) - 8} a="end" s={12} c={GRIS}>trop peu soluble à chaud</Tx>
    <Tx x={x0 + 4} y={y1 - 12} a="start" s={11.5} w={600} c={GRIS}>solubilité</Tx><Tx x={x1} y={178} a="end" s={11.5} w={600} c={GRIS}>T</Tx>
  </svg>);
}
export function SvgVolumeMin() {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Volume minimal de solvant : la masse à dissoudre divisée par la solubilité à chaud">
    <Tx x={150} y={22} s={12.5} c={INK}>volume minimal de solvant bouillant</Tx>
    <FormuleSvg x={150} y={64} s={18} parts={['V = ', { h: 'm', b: 's(à chaud)' }]}/>
    <Tx x={150} y={104} s={12.5} c={GRIS} w={600}>m : masse à dissoudre ; s : solubilité</Tx>
    <Tx x={150} y={124} s={12.5} c={ORANGE}>plus de solvant = plus de produit perdu</Tx>
  </svg>);
}
export function SvgRendement() {
  return (<svg viewBox="0 0 300 160" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Rendement de recristallisation : masse de cristaux sur masse de départ ; la masse perdue est celle qui reste dissoute à froid, solubilité à froid fois volume">
    <FormuleSvg x={150} y={48} s={16} parts={['m(perdue) = s(à froid) × V']}/>
    <FormuleSvg x={150} y={104} s={16} parts={['η = ', { h: 'm(cristaux)', b: 'm(départ)' }]}/>
    <Tx x={150} y={146} s={12} c={GRIS} w={600}>froid + peu de solvant = meilleur rendement</Tx>
  </svg>);
}
