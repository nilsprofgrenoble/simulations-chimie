/* eslint-disable react-refresh/only-export-components -- hooks et styles partagés avec la simulation */
// Scènes et schémas de la simulation 469 « Forces, travail et énergie d'un véhicule » (première STI2D).
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import * as M from "./sti1ForcesModele";

const { NB, nbf, nbc } = M;
export const ORANGE = '#ea580c', ROUGE = '#dc2626', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
export const reduit = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const StyleForces = () => (
  <style>{`
    .fo-poignee { cursor: grab; touch-action: none; outline: none; } .fo-poignee:active { cursor: grabbing; }
    .fo-poignee:focus-visible .fo-anneau { stroke: #0f172a; stroke-width: 3.5; }
    @media (max-width: 700px) { [data-scene-haut]:has(.fo-double) { max-height: 46vh; } }
    @media (prefers-reduced-motion: no-preference) {
      .fo-pulse { animation: fo-u 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes fo-u { 0%, 100% { transform: scale(1); opacity: .5; } 50% { transform: scale(1.45); opacity: .12; } }
    }
  `}</style>);

// Horloge en secondes, lancée d'elle-même. Immobile si « mouvement réduit » (fige : instant montré alors).
export function useHorloge(actif, cle, fige = 0) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!actif || reduit()) return undefined;
    let id, t0 = null;
    const pas = now => { if (t0 === null) t0 = now; setT((now - t0) / 1000); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [actif, cle]);
  return reduit() ? fige : t;
}

// Flèche pleine ; nom = lettre du vecteur, écrite au bout avec sa petite flèche
export function Fleche({ x, y, dx = 0, dy = 0, c, nom, indice, s = 15, valeur, ancre = 'middle', ex = 0, ey = 0 }) {
  const L = Math.hypot(dx, dy); if (L < 6) return null;
  const ux = dx / L, uy = dy / L, x2 = x + dx, y2 = y + dy, tx = x2 + ex, ty = y2 + ey;
  const larg = s * 0.62, gauche = ancre === 'start' ? tx : ancre === 'end' ? tx - larg : tx - larg / 2;
  return (<g>
    <line x1={x} y1={y} x2={x2 - ux * 9} y2={y2 - uy * 9} stroke="#fff" strokeWidth="7"/>
    <line x1={x} y1={y} x2={x2 - ux * 9} y2={y2 - uy * 9} stroke={c} strokeWidth="4.5"/>
    <path d={`M${x2},${y2} L${x2 - ux * 13 - uy * 7},${y2 - uy * 13 + ux * 7} L${x2 - ux * 13 + uy * 7},${y2 - uy * 13 - ux * 7} z`} fill={c}/>
    <text x={gauche} y={ty} fontSize={s} fontWeight="800" fill={c} {...lisible}>{nom}{indice && <tspan fontSize={s * 0.75} dy="3">{indice}</tspan>}</text>
    <path d={`M${gauche},${ty - s * 0.95} h${larg} m-3.5,-2.8 l3.5,2.8 l-3.5,2.8`} fill="none" stroke={c} strokeWidth="1.6"/>
    {valeur && <text x={tx} y={ty + s + 3} textAnchor={ancre} fontSize={s * 0.85} fontWeight="700" fill={c} {...lisible}>{valeur}</text>}
  </g>);
}

// La voiture, centrée sur (0, 0) au niveau du sol ; feux : feux de freinage allumés
export const Voiture = ({ angle = 0, feux = false, k = 1 }) => (
  <g transform={`scale(${k})`}>
    <path d="M-52,-12 V-28 L-30,-31 L-12,-50 H24 L44,-31 L54,-27 V-12 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2"/>
    <path d="M-9,-46 H6 V-33 H-21 Z M10,-46 H22 L36,-33 H10 Z" fill="#dbeafe"/>
    <rect x="-55" y="-27" width="6" height="8" rx="2" fill={feux ? '#ef4444' : '#7f1d1d'}/>
    {feux && <circle cx="-53" cy="-23" r="9" fill="#ef4444" opacity="0.3"/>}
    <rect x="50" y="-25" width="5" height="6" rx="2" fill="#fde68a"/>
    {[-30, 32].map(cx => <g key={cx} transform={`translate(${cx} -11) rotate(${angle % 360})`}>
      <circle r="11" fill="#1e293b" stroke="#0f172a" strokeWidth="2"/><circle r="5" fill="#cbd5e1"/>
      <line x1="-9" x2="9" stroke="#cbd5e1" strokeWidth="1.8"/><line y1="-9" y2="9" stroke="#cbd5e1" strokeWidth="1.8"/>
    </g>)}
  </g>);

// ══════════ 1. Rouler à vitesse constante : la voiture reste au centre, la route défile ══════════
// forces : { P, R, F, f } (affichées) ; valeurs : écrit les normes ; v en m/s
// Téléphone : marge en haut de la scène, sous les boutons « agrandir » et « Replier » de la bande collée en bas.
const haut = etroit => (etroit ? 46 : 0);
export function SceneRoule({ v, t, etroit, forces = {}, valeurs = {}, c = M.VOITURE, poignee }) {
  const W = etroit ? 440 : 620, H = 268, s = etroit ? 17 : 15;
  const sol = 186, cx = W / 2, cy = sol - 30;
  const dec = (v * t * 9) % 80, lf = Math.min(W / 2 - 100, 34 + M.frott(v, c) * 0.12);
  const ref = useRef(null), geste = useRef(false);
  const xv = u => 40 + (u - 10) / 25 * (W - 80);
  const bouge = ev => { if (geste.current && ref.current) { const p = coordSvg(ref.current, ev); poignee.regler(10 + (p.X - 40) / (W - 80) * 25); } };
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${(poignee ? H + 56 : H) + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f0f9ff' }}
      aria-label={`Voiture roulant à vitesse constante sur une route horizontale${forces.P ? ', avec les forces dessinées' : ''}.`}
      onPointerMove={bouge} onPointerUp={() => { geste.current = false; }} onPointerCancel={() => { geste.current = false; }}>
      {[0, 1, 2, 3, 4].map(i => { const x = ((i * 170 - (v * t * 2.5) % 170) % 850 + 850) % 850 - 90; return <g key={i}><rect x={x + 20} y={sol - 62} width="7" height="62" fill="#a16207" opacity="0.5"/><circle cx={x + 23} cy={sol - 68} r="21" fill="#86efac" opacity="0.6"/></g>; })}
      <rect x="0" y={sol} width={W} height="26" fill="#475569"/>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 80 - dec} y={sol + 11} width="38" height="4" fill="#f8fafc"/>)}
      <g transform={`translate(${cx} ${sol})`}><Voiture angle={v * t * 60}/></g>
      <circle cx={cx} cy={cy} r="4.5" fill={ENCRE} stroke="#fff" strokeWidth="1.5"/>
      {forces.P && <Fleche x={cx} y={cy} dy={96} c={VIOLET} nom="P" s={s} ex={20} ey={-14} ancre="start" valeur={valeurs.P}/>}
      {forces.R && <Fleche x={cx} y={cy} dy={-96} c={BLEU} nom="R" s={s} ex={14} ey={12} ancre="start"/>}
      {forces.F && <Fleche x={cx + 4} y={cy} dx={lf} c={VERT} nom="F" indice="m" s={s} ex={6} ey={-13} valeur={valeurs.F}/>}
      {forces.f && <Fleche x={cx - 4} y={cy} dx={-lf} c={ROUGE} nom="f" s={s} ex={-6} ey={-13} valeur={valeurs.f}/>}
      <text x={12} y={s + 8} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>v = {nbc(v)}{NB}m/s = {nbc(Math.round(v * 3.6))}{NB}km/h</text>
      {poignee && <g>
        <line x1={40} x2={W - 40} y1={H + 14} y2={H + 14} stroke="#94a3b8" strokeWidth="6" strokeLinecap="round"/>
        {[10, 15, 20, 25, 30, 35].map(u => <text key={u} x={xv(u)} y={H + 46} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>{u}{u === 35 ? `${NB}m/s` : ''}</text>)}
        <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label="Vitesse de la voiture, en mètres par seconde" aria-valuenow={v} aria-valuemin={10} aria-valuemax={35}
          onPointerDown={ev => { ev.preventDefault(); ref.current.setPointerCapture?.(ev.pointerId); geste.current = true; }}
          onKeyDown={ev => { const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0; if (d) { ev.preventDefault(); poignee.regler(v + d); } }}>
          {poignee.invite && <circle cx={xv(v)} cy={H + 14} r="18" fill={ORANGE} className="fo-pulse"/>}
          <circle cx={xv(v)} cy={H + 14} r="24" fill="transparent"/>
          <circle className="fo-anneau" cx={xv(v)} cy={H + 14} r="12" fill="#fff" stroke={ORANGE} strokeWidth="4"/>
        </g>
      </g>}
    </svg>);
}

// ══════════ 2. Freiner : le freinage commence au trait orange, la voiture s'arrête d mètres plus loin ══════════
export function SceneFrein({ fr, t, etroit, montrerD, force, echelle = 100 }) {
  const W = etroit ? 440 : 620, H = 214, s = etroit ? 17 : 15, sol = 150;
  const cycle = fr.T + 2.2, u = t % cycle, tf = Math.max(0, u - 0.6);
  const { x, v } = M.freinageA(fr, tf), avant = u < 0.6;
  const x0 = 92, X = m => x0 + m / echelle * (W - x0 - 60);
  const xa = avant ? X(0) - (0.6 - u) * fr.v0 / echelle * (W - x0 - 60) : X(x);
  const pas = echelle > 120 ? 30 : 20, freine = !avant && v > 0.01;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f0f9ff' }}
      aria-label={`Voiture qui freine depuis ${nbc(fr.v0)} mètres par seconde jusqu’à l’arrêt${montrerD ? `, en ${nbc(Math.round(fr.d))} mètres` : ''}.`}>
      <rect x="0" y={sol} width={W} height="22" fill="#475569"/>
      <line x1={X(0)} x2={X(0)} y1={sol - 74} y2={sol + 22} stroke={ORANGE} strokeWidth="3" strokeDasharray="6 4"/>
      {x > 0.5 && <line x1={X(0) - 30} x2={X(x) - 30} y1={sol + 3} y2={sol + 3} stroke="#0f172a" strokeWidth="4" opacity="0.75"/>}
      {Array.from({ length: Math.floor(echelle / pas) + 1 }, (_, i) => i * pas).map(m => <g key={m}><line x1={X(m)} x2={X(m)} y1={sol + 22} y2={sol + 29} stroke={ENCRE} strokeWidth="1.5"/><text x={X(m)} y={sol + 30 + s} textAnchor="middle" fontSize={s * 0.82} fill={ENCRE}>{m}{m === 0 ? `${NB}m` : ''}</text></g>)}
      <g transform={`translate(${xa} ${sol}) `}><Voiture angle={xa * 6} feux={freine} k={etroit ? 0.82 : 0.9}/></g>
      {force && freine && <Fleche x={xa - 4} y={sol - 24} dx={-70} c={ROUGE} nom="F" indice="fr" s={s} ex={-4} ey={-16}/>}
      {montrerD && !freine && !avant && <g>
        <path d={`M${X(0)},${sol - 66} H${X(fr.d)} m-8,-5 l8,5 l-8,5 M${X(0) + 8},${sol - 71} l-8,5 l8,5`} fill="none" stroke={ORANGE} strokeWidth="2.5"/>
        <text x={(X(0) + X(fr.d)) / 2} y={sol - 73} textAnchor="middle" fontSize={s} fontWeight="800" fill={ORANGE} {...lisible}>d = {nbf(fr.d, 0)}{NB}m</text>
      </g>}
      <text x={12} y={s + 8} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>v = {nbf(v, 0)}{NB}m/s</text>
      <text x={W - 12} y={s + 8} textAnchor="end" fontSize={s} fontWeight="700" fill={ORANGE} {...lisible}>début du freinage : trait orange</text>
    </svg>);
}

// ══════════ 3. Descendre, moteur coupé : la voiture part arrêtée du haut ; barres Ec, Ep, Em ══════════
export function SceneDescente({ de, t, etroit, valeurs = {}, barres = true, poignee, hMax = 30, frottAffiche }) {
  const W = etroit ? 440 : 620, H = 262, s = etroit ? 17 : 15, sol = 218;
  const cycle = de.T + 1.6, u = t % cycle, e = M.descenteA(de, Math.max(0, u - 0.4));
  const x1 = 56, x2 = barres ? W - 190 : W - 70, hy = de.h / hMax * 150, y1 = sol - hy;
  const q = e.part, x = x1 + (x2 - x1) * q, y = y1 + hy * q, ang = Math.atan2(hy, x2 - x1) * 180 / Math.PI;
  const ref = useRef(null), geste = useRef(false);
  const bouge = ev => { if (geste.current && ref.current) { const p = coordSvg(ref.current, ev); poignee.regler((sol - p.Y) / 150 * hMax); } };
  const E0 = M.ep(de.h, de.m), bx = x2 + 50;
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: W, background: '#f0f9ff' }}
      aria-label={`Voiture descendant une pente de ${nbc(de.h)} mètres de dénivelé, moteur coupé, ${de.f > 0 ? 'avec' : 'sans'} frottements${barres ? ', et barres des énergies cinétique, potentielle et mécanique' : ''}.`}
      onPointerMove={bouge} onPointerUp={() => { geste.current = false; }} onPointerCancel={() => { geste.current = false; }}>
      <path d={`M0,${y1} H${x1} L${x2},${sol} H${x2 + 44} V${H} H0 Z`} fill="#a8a29e"/>
      <path d={`M0,${y1} H${x1} L${x2},${sol} H${x2 + 44}`} fill="none" stroke="#475569" strokeWidth="6"/>
      <line x1={x1 - 26} x2={x1 - 26} y1={y1 + 6} y2={sol} stroke={ENCRE} strokeWidth="2"/>
      <line x1={x1 - 34} x2={x2} y1={sol} y2={sol} stroke={ENCRE} strokeWidth="1.2" strokeDasharray="5 4"/>
      <text x={8} y={sol + 20} fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>h = {nbc(de.h)}{NB}m</text>
      <text x={x1 + 6} y={sol - 4} fontSize={s * 0.85} fill={ENCRE} {...lisible}>z = 0</text>
      <g transform={`translate(${x} ${y}) rotate(${ang})`}><g transform="translate(0 -3)"><Voiture angle={e.s * 40} k={0.62}/></g></g>
      {frottAffiche && de.f > 0 && e.v > 0.1 && <Fleche x={x} y={y - 24} dx={-48 * Math.cos(ang * Math.PI / 180)} dy={-48 * Math.sin(ang * Math.PI / 180)} c={ROUGE} nom="f" s={s} ey={-8}/>}
      {barres && [['Ec', e.Ec, VERT, 'c'], ['Ep', e.Ep, VIOLET, 'p'], ['Em', e.Em, ORANGE, 'm']].map(([n, val, c, ind], i) => {
        const hb = 158 * val / E0, X = bx + i * 46;
        return <g key={n}>
          <rect x={X} y={sol - 158} width="30" height="158" fill="#fff" stroke="#cbd5e1"/>
          <rect x={X} y={sol - hb} width="30" height={Math.max(0, hb)} fill={c}/>
          <text x={X + 15} y={sol + 20} textAnchor="middle" fontSize={s} fontWeight="800" fill={c}>E<tspan fontSize={s * 0.75} dy="3">{ind}</tspan></text>
          {valeurs[n] && <text x={X + 15} y={sol + 38} textAnchor="middle" fontSize={s * 0.78} fontWeight="700" fill={ENCRE}>{nbf(val / 1000, 0)}</text>}
        </g>;
      })}
      {barres && valeurs.Em && <text x={bx + 61} y={s + 6} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>énergies en kJ</text>}
      {poignee && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label="Hauteur du haut de la pente, en mètres" aria-valuenow={de.h} aria-valuemin={5} aria-valuemax={30}
        onPointerDown={ev => { ev.preventDefault(); ref.current.setPointerCapture?.(ev.pointerId); geste.current = true; }}
        onKeyDown={ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 5 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -5 : 0; if (d) { ev.preventDefault(); poignee.regler(de.h + d); } }}>
        {poignee.invite && <circle cx={x1 - 26} cy={y1} r="18" fill={ORANGE} className="fo-pulse"/>}
        <circle cx={x1 - 26} cy={y1} r="24" fill="transparent"/>
        <circle className="fo-anneau" cx={x1 - 26} cy={y1} r="12" fill="#fff" stroke={ORANGE} strokeWidth="4"/>
      </g>}
    </svg>);
}

// ══════════ GRAPHIQUES : frottements f(v) ou puissance P(v) ══════════
export function Courbe({ q = 'f', c = M.VOITURE, etroit, point, yMax }) {
  const W = etroit ? 440 : 620, H = etroit ? 340 : 310, s = etroit ? 17 : 14;
  const g = etroit ? 56 : 58, dr = 18, h = etroit ? 64 : 40, b = 44, VM = 35;
  const Y0 = q === 'f' ? { max: yMax || (M.frott(VM, c) > 800 ? 1600 : 800), maj: 0, min: 50 } : { max: yMax || (M.puissance(VM, c) > 25000 ? 50000 : 25000), maj: 0, min: 1000 };
  const maj = q === 'f' ? (Y0.max > 800 ? 200 : 100) : (Y0.max > 25000 ? 10000 : 5000);
  const min = q === 'f' ? 50 : (Y0.max > 25000 ? 2000 : 1000);
  const X = u => g + u / VM * (W - g - dr), Y = y => H - b - y / Y0.max * (H - h - b);
  const f = u => q === 'f' ? M.frott(u, c) : M.puissance(u, c);
  const coul = q === 'f' ? ROUGE : ORANGE, titre = q === 'f' ? 'frottements f (N)' : 'puissance P (kW)';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Graphique : ${titre} en fonction de la vitesse en mètres par seconde.`} style={{ ...SVG, maxWidth: W, background: '#fff', border: `1px solid ${KIT.bord}` }}>
      {Array.from({ length: VM + 1 }, (_, u) => <line key={u} x1={X(u)} x2={X(u)} y1={h} y2={H - b} stroke={u % 5 === 0 ? '#b6c2d1' : '#e8eef5'}/>)}
      {Array.from({ length: Y0.max / min + 1 }, (_, i) => i * min).map(y => <line key={y} x1={g} x2={W - dr} y1={Y(y)} y2={Y(y)} stroke={y % maj === 0 ? '#b6c2d1' : '#e8eef5'}/>)}
      {Array.from({ length: Y0.max / maj + 1 }, (_, i) => i * maj).map(y => <text key={y} x={g - 6} y={Y(y) + 5} textAnchor="end" fontSize={s * 0.85} fill={GRIS}>{nbf(q === 'f' ? y : y / 1000, 0)}</text>)}
      {[0, 5, 10, 15, 20, 25, 30, 35].map(u => <text key={u} x={X(u)} y={H - b + s + 3} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>{u}</text>)}
      <line x1={g} x2={g} y1={h - 4} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/><line x1={g} x2={W - dr} y1={H - b} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/>
      <text x={etroit ? 60 : 12} y={s + 6} fontSize={s} fontWeight="800" fill={coul}>{titre}</text>
      <text x={W - dr} y={H - 5} textAnchor="end" fontSize={s * 0.9} fontWeight="700" fill={ENCRE}>vitesse v (m/s)</text>
      <polyline points={Array.from({ length: 71 }, (_, i) => `${X(i / 2)},${Y(f(i / 2))}`).join(' ')} fill="none" stroke={coul} strokeWidth="3.5" strokeLinejoin="round"/>
      {point != null && <g><path d={`M${X(point)},${H - b} V${Y(f(point))} H${g}`} fill="none" stroke={BLEU} strokeWidth="2" strokeDasharray="6 4"/><circle cx={X(point)} cy={Y(f(point))} r="6.5" fill={BLEU} stroke="#fff" strokeWidth="2"/></g>}
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, marge = 0, children }) => <svg viewBox={`0 ${-marge} 300 ${h + marge}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
export const SvgCarteBilan = () => (
  <Carte label="En translation rectiligne uniforme, les forces se compensent deux à deux : leur résultante est nulle." h={170}>
    <rect x="128" y="68" width="44" height="30" rx="8" fill="#1d4ed8"/>
    <Fleche x={150} y={83} dy={-62} c={BLEU} nom="R" s={15} ex={16} ey={12} ancre="start"/>
    <Fleche x={150} y={83} dy={62} c={VIOLET} nom="P" s={15} ex={16} ey={-6} ancre="start"/>
    <Fleche x={150} y={83} dx={80} c={VERT} nom="F" indice="m" s={15} ex={14} ey={5}/>
    <Fleche x={150} y={83} dx={-80} c={ROUGE} nom="f" s={15} ex={-14} ey={5}/>
    <text x="150" y="163" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>vitesse constante : la somme est nulle</text>
  </Carte>);
export const SvgCarteTravail = () => (
  <Carte label="Travail d’une force constante : positif quand la force aide le déplacement, nul quand elle lui est perpendiculaire, négatif quand elle s’y oppose." h={140}>
    {[[50, VERT, 34, -12, 'W > 0', 'aide'], [150, GRIS, 0, -44, 'W = 0', 'perpendiculaire'], [250, ROUGE, -34, -12, 'W < 0', 's’oppose']].map(([x, c, dx, dy, w, mot]) => <g key={x}>
      <path d={`M${x - 30},84 h60 m-9,-5 l9,5 l-9,5`} fill="none" stroke={ENCRE} strokeWidth="2.5"/>
      <path d={`M${x},68 l${dx},${dy ? (dx ? -18 : -38) : 0}`} stroke={c} strokeWidth="4.5" fill="none"/>
      <circle cx={x} cy="68" r="6" fill={c}/><circle cx={x + dx} cy={dx ? 50 : 30} r="4" fill={c}/>
      <text x={x} y="112" textAnchor="middle" fontSize="15" fontWeight="800" fill={c}>{w}</text>
      <text x={x} y="130" textAnchor="middle" fontSize="12.5" fill={ENCRE}>{mot}</text></g>)}
  </Carte>);
export const SvgCartePuissance = () => (
  <Carte label="La puissance moyenne est le travail fourni à chaque seconde : le même travail en deux fois moins de temps demande une puissance double." h={130} marge={36}>
    {[[14, 'même travail W', 200, VERT, '40 s', '1'], [62, 'même travail W', 100, ORANGE, '20 s', '2']].map(([y, , l, c, d, p]) => <g key={y}>
      <rect x="20" y={y} width={l} height="30" rx="6" fill={c} opacity="0.3"/><rect x="20" y={y} width={l} height="30" rx="6" fill="none" stroke={c} strokeWidth="2"/>
      <text x={20 + l / 2} y={y + 20} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>durée {d}</text>
      <text x="284" y={y + 21} textAnchor="end" fontSize="15" fontWeight="800" fill={c}>{p === '2' ? '2 ' : ''}P<tspan fontSize="11" dy="3">moy</tspan></text></g>)}
    <text x="150" y="118" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>même travail W fourni</text>
  </Carte>);
export const SvgCarteEc = () => (
  <Carte label="La variation d’énergie cinétique est égale à la somme des travaux des forces : au freinage, le travail négatif enlève de l’énergie cinétique." h={150}>
    <rect x="34" y="28" width="46" height="86" fill={VERT}/><text x="57" y="132" textAnchor="middle" fontSize="13" fontWeight="700" fill={ENCRE}>Ec avant</text>
    <rect x="220" y="90" width="46" height="24" fill={VERT}/><text x="243" y="132" textAnchor="middle" fontSize="13" fontWeight="700" fill={ENCRE}>Ec après</text>
    <path d="M94,40 C150,34 170,60 206,88 m-13,-1 l13,1 l-4,-12" fill="none" stroke={ROUGE} strokeWidth="3.5"/>
    <text x="174" y="36" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ROUGE}>travail négatif</text>
    <line x1="20" x2="282" y1="114" y2="114" stroke={ENCRE} strokeWidth="1.5"/>
  </Carte>);
export const SvgCarteEm = () => (
  <Carte label="Énergie mécanique : somme de l’énergie cinétique et de l’énergie potentielle. Sans frottements elle se conserve ; avec frottements une partie est dissipée." h={156} marge={30}>
    {[[30, 'haut', 0, 90, 0], [120, 'bas, sans frott.', 90, 0, 0], [220, 'bas, avec frott.', 62, 0, 28]].map(([x, n, c, p, q]) => <g key={n}>
      {c > 0 && <rect x={x} y={118 - c} width="44" height={c} fill={VERT}/>}
      {p > 0 && <rect x={x} y={118 - p} width="44" height={p} fill={VIOLET}/>}
      {q > 0 && <rect x={x} y={28} width="44" height={q} fill="none" stroke={ROUGE} strokeWidth="2" strokeDasharray="5 3"/>}
      <text x={x + 22} y="134" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>{n}</text></g>)}
    <text x="52" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill={VIOLET}>Ep</text><text x="142" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill={VERT}>Ec</text>
    <text x="242" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill={ROUGE}>dissipée</text>
    <text x="150" y="151" textAnchor="middle" fontSize="13" fill={ENCRE}>Em = Ec + Ep</text>
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type:'sti1For', objet:'teleski'|'velo'|'valise'|'ascenseur'|'camions'|'rampe'|'voiture'|'cycliste'|'manege', titre, lignes:[…] }
export function SchemaSti1For(s) {
  const sol = y => <line x1="20" x2="300" y1={y} y2={y} stroke="#57534e" strokeWidth="3"/>;
  const perso = (x, y, c = '#b91c1c') => <g><circle cx={x} cy={y} r="9" fill="#92400e"/><rect x={x - 9} y={y + 10} width="18" height="34" rx="7" fill={c}/><path d={`M${x - 4},${y + 43} l-5,22 M${x + 4},${y + 43} l5,22`} stroke="#334155" strokeWidth="6"/></g>;
  const velo = x => <g>{[x - 34, x + 34].map(u => <circle key={u} cx={u} cy="112" r="22" fill="none" stroke="#334155" strokeWidth="4"/>)}<path d={`M${x - 34},112 L${x - 8},80 H${x + 24} L${x + 4},112 Z M${x + 24},80 L${x + 34},112 M${x + 24},80 l4,-14 h10`} fill="none" stroke="#1d4ed8" strokeWidth="4"/><circle cx={x + 4} cy="42" r="9" fill="#92400e"/><path d={`M${x - 10},76 L${x + 2},55 L${x + 30},66 M${x - 10},76 L${x + 8},92 L${x + 4},112`} fill="none" stroke="#b91c1c" strokeWidth="7" strokeLinecap="round"/></g>;
  const camion = (x, l) => <g><rect x={x} y="66" width={l} height="46" rx="3" fill="#cbd5e1" stroke={GRIS} strokeWidth="2"/><path d={`M${x + l + 4},112 V80 h18 l12,16 v16 z`} fill="#b91c1c"/>{[x + 14, x + l - 14, x + l + 20].map(u => <circle key={u} cx={u} cy="118" r="9" fill="#334155"/>)}</g>;
  const dessin = {
    teleski: <g><path d="M20,140 L300,62 V150 H20 Z" fill="#e2e8f0" stroke="#94a3b8"/><line x1="40" y1="56" x2="300" y2="20" stroke="#475569" strokeWidth="3"/><line x1="166" y1="39" x2="176" y2="82" stroke={ENCRE} strokeWidth="2.5"/>{perso(176, 52, '#1d4ed8')}</g>,
    velo: <g>{velo(160)}{sol(136)}</g>, cycliste: <g>{velo(160)}{sol(136)}</g>,
    valise: <g>{perso(130, 52)}<rect x="160" y="92" width="34" height="30" rx="5" fill="#b45309"/><path d="M169,92 q8,-12 16,0 M140,74 L177,86" stroke={ENCRE} strokeWidth="3" fill="none"/><path d="M214,70 h60 l-10,-7 m10,7 l-10,7" stroke={VERT} strokeWidth="3" fill="none"/>{sol(132)}</g>,
    ascenseur: <g><rect x="118" y="30" width="84" height="122" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2"/><line x1="160" x2="160" y1="30" y2="68" stroke={ENCRE} strokeWidth="2.5"/><rect x="132" y="68" width="56" height="70" rx="4" fill="#cbd5e1" stroke={GRIS} strokeWidth="2"/><path d="M232,120 v-60 l-7,10 m7,-10 l7,10" stroke={VERT} strokeWidth="3" fill="none"/></g>,
    camions: <g>{camion(28, 62)}{camion(170, 84)}{sol(129)}</g>,
    rampe: <g><path d="M40,48 C80,156 240,156 280,48" fill="none" stroke="#475569" strokeWidth="6"/><circle cx="56" cy="70" r="9" fill="#92400e"/><rect x="46" y="80" width="28" height="5" rx="2" fill="#b91c1c" transform="rotate(55 60 82)"/><line x1="30" x2="290" y1="72" y2="72" stroke={ORANGE} strokeWidth="1.5" strokeDasharray="5 4"/></g>,
    voiture: <g><g transform="translate(160 132)"><Voiture k={1.25}/></g>{sol(133)}</g>,
    manege: <g><g transform="translate(20 0)"><path d="M30,42 C90,42 110,140 170,140 S250,110 295,118" fill="none" stroke="#475569" strokeWidth="5"/><rect x="34" y="24" width="34" height="17" rx="5" fill="#b91c1c"/>{[52, 120, 200, 268].map((x, i) => <line key={x} x1={x} x2={x} y1={[46, 112, 134, 118][i]} y2="152" stroke="#94a3b8" strokeWidth="3"/>)}</g>{sol(152)}</g>,
  }[s.objet];
  return (
    <svg viewBox={`0 0 320 ${168 + s.lignes.length * 18}`} role="img" aria-label={`${s.titre} : ${s.lignes.join(' ; ')}`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 12, border: `1px solid ${KIT.bord}` }}>
      <text x="160" y="19" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>{s.titre}</text>
      {dessin}
      {s.lignes.map((l, i) => <text key={l} x="160" y={175 + i * 18} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={ENCRE}>{l}</text>)}
    </svg>);
}
