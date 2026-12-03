import { useState, useEffect, useRef } from "react";
import { KIT } from "../commun";
import { StyleAnim, Chips, useEtroit, coordSvg } from "./exploAnim";
import { NB } from "./Distillation";

// ====================================================
//  Exploration animée de l'échangeur (sim 30) : les fluides circulent dans le tube coaxial,
//  chaque « goutte » a la couleur de la température du fluide à sa position (elle se refroidit ou se réchauffe en avançant),
//  et une sonde déplaçable lit TC(x), TF(x) et l'écart ΔT(x). Vitesse des gouttes : indicative, liée au débit.
// ====================================================
const ROUGE = '#dc2626', BLEU = '#2563eb', VIOLET = '#7e22ce', SONDE = '#ea580c';
const fr = (x, d = 1) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
function couleurT(T, lo, hi) {                           // bleu franc (froid) → jaune pâle → rouge vif (chaud), sur la plage réelle
  const f = Math.max(0, Math.min(1, (T - lo) / Math.max(1, hi - lo)));
  const A = [29, 78, 216], M = [254, 240, 138], B = [220, 38, 38];
  const [u, v, g] = f < 0.5 ? [A, M, f * 2] : [M, B, (f - 0.5) * 2];
  const c = u.map((x, i) => Math.round(x + (v[i] - x) * g));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function EchangeurExplore({ p, sol, chaud, xs, setXs }) {
  const ref = useRef(null), svgRef = useRef(null), drag = useRef(false);
  const etroit = useEtroit(ref, 560);
  const lo = Math.min(sol.Tf(0), sol.Tf(p.L)), hi = p.TCE, cT = T => couleurT(T, lo, hi);
  const [tk, setTk] = useState(0);
  const reduit = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (reduit) return undefined;
    let id = 0, dernier = performance.now();
    const pas = now => { const dt = Math.min((now - dernier) / 1000, 0.05); dernier = now; setTk(x => x + dt); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [reduit]);

  const W = etroit ? 330 : 700, H = etroit ? 236 : 236;
  const x0 = etroit ? 20 : 70, x1 = W - (etroit ? 20 : 70);
  const X = x => x0 + (x / p.L) * (x1 - x0);
  const yA = 62, yB = 90, yC = 122, yD = 150;
  const co = p.mode === 'co';
  const circule = chaud === 'circule', bain = chaud === 'bain';
  const vC = 0.07 + 0.2 * Math.sqrt(p.QvC / 300), vF = 0.07 + 0.2 * Math.sqrt(p.QvF / 300);
  const N = 8;
  const phase = (k, v) => ((k / N) + tk * v) % 1;
  const xp = Math.max(0.002, Math.min(0.998, xs)) * p.L;
  const Tc = sol.Tc(xp), Tf = sol.Tf(xp);
  const maj = ev => { const { X: px } = coordSvg(svgRef.current, ev); setXs(Math.max(0.01, Math.min(0.99, (px - x0) / (x1 - x0)))); };
  const gouttes = [];
  const fixe = k => (k % N) / N;
  for (let k = 0; k < N; k++) {
    const pc = reduit ? fixe(k) : phase(k, vC);
    if (circule) gouttes.push(<circle key={`c${k}`} cx={X(pc * p.L)} cy={(yB + yC) / 2} r="6" fill={cT(sol.Tc(pc * p.L))} stroke="#fff" strokeWidth="1.6"/>);
    const pf = reduit ? fixe(k) : phase(k + 0.5, vF), xf = (co ? pf : 1 - pf) * p.L;
    gouttes.push(<circle key={`f${k}`} cx={X(xf)} cy={(yA + yB) / 2} r="5" fill={cT(sol.Tf(xf))} stroke="#fff" strokeWidth="1.4"/>);
    const pg = reduit ? fixe(k + 3) : phase(k + 0.2, vF), xg = (co ? pg : 1 - pg) * p.L;
    gouttes.push(<circle key={`g${k}`} cx={X(xg)} cy={(yC + yD) / 2} r="5" fill={cT(sol.Tf(xg))} stroke="#fff" strokeWidth="1.4"/>);
  }
  const NB_B = 64, segs = Array.from({ length: NB_B }, (_, i) => [i / NB_B * p.L, (i + 1) / NB_B * p.L]);
  const txt = (x, y, a, c, ch) => <text x={x} y={y} textAnchor={a} fontSize="13" fontWeight="700" fill={c}>{ch}</text>;
  return (
    <div ref={ref}>
      <StyleAnim/>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="xa-svg" role="img"
        aria-label="Échangeur coaxial animé : les fluides circulent, une sonde déplaçable donne les températures à la position choisie."
        style={{ background: '#fff', boxShadow: 'none', border: '1px solid #e2e8f0', borderRadius: 12 }}
        onPointerDown={ev => { drag.current = true; maj(ev); }} onPointerMove={ev => { if (drag.current) maj(ev); }} onPointerUp={() => { drag.current = false; }} onPointerLeave={() => { drag.current = false; }}>
        {/* étiquettes d'entrée et de sortie */}
        {txt(x0, 20, 'start', BLEU, <>{co ? 'eau froide entre' : 'eau froide sort'} : {fr(sol.Tf(0))}{NB}°C</>)}
        {txt(x1, 20, 'end', BLEU, <>{co ? 'sort' : 'entre'} : {fr(sol.Tf(p.L))}{NB}°C</>)}
        {txt(x0, 36, 'start', BLEU, <tspan fontWeight="400" fill="#475569">{co ? '⇉ même sens que le fluide chaud' : '⇄ sens opposé au fluide chaud'}</tspan>)}
        {segs.map(([a, b], i) => {
          const xm = (a + b) / 2, w = X(b) - X(a) + 0.6;
          return (<g key={i}>
            <rect x={X(a)} y={yA} width={w} height={yB - yA} fill={cT(sol.Tf(xm))} opacity="0.8"/>
            <rect x={X(a)} y={yC} width={w} height={yD - yC} fill={cT(sol.Tf(xm))} opacity="0.8"/>
            <rect x={X(a)} y={yB} width={w} height={yC - yB} fill={cT(sol.Tc(xm))} opacity="0.8"/>
          </g>);
        })}
        <rect x={x0} y={yA} width={x1 - x0} height={yD - yA} fill="none" stroke="#334155" strokeWidth="3"/>
        <line x1={x0} x2={x1} y1={yB} y2={yB} stroke="#0f172a" strokeWidth="3"/><line x1={x0} x2={x1} y1={yC} y2={yC} stroke="#0f172a" strokeWidth="3"/>
        {gouttes}
        {/* fluide chaud */}
        {circule
          ? <>{txt(x0, yD + 20, 'start', ROUGE, <>fluide chaud entre : {fr(p.TCE)}{NB}°C</>)}{txt(x1, yD + 20, 'end', ROUGE, <>sort : {fr(sol.TCS)}{NB}°C</>)}</>
          : txt((x0 + x1) / 2, yD + 20, 'middle', ROUGE, <>{bain ? 'bain agité' : 'vapeur qui se condense'} à température constante : {fr(p.TCE)}{NB}°C</>)}
        {/* sonde */}
        <line x1={X(xp)} x2={X(xp)} y1={yA - 6} y2={yD + 6} stroke={SONDE} strokeWidth="2" strokeDasharray="4 3"/>
        <g className="xa-poignee" tabIndex={0} role="slider" aria-label="Sonde de position le long de l’échangeur" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(xs * 100)}
          aria-valuetext={`x = ${fr(xp, 2)} mètre, fluide chaud ${fr(Tc)} degrés, eau froide ${fr(Tf)} degrés`}
          onPointerDown={ev => { drag.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); maj(ev); }}
          onKeyDown={ev => { const d = ev.key === 'ArrowRight' ? 0.03 : ev.key === 'ArrowLeft' ? -0.03 : 0; if (d) { ev.preventDefault(); setXs(v => Math.max(0.01, Math.min(0.99, v + d))); } }}>
          <circle cx={X(xp)} cy={yD + 44} r="24" fill="transparent"/>
          <circle className="xa-anneau" cx={X(xp)} cy={yD + 44} r={etroit ? 14 : 12} fill={SONDE} stroke="#fff" strokeWidth="2.5"/>
          <path d={`M${X(xp) - 8},${yD + 44} l5,-5 v10 z M${X(xp) + 8},${yD + 44} l-5,-5 v10 z`} fill="#fff"/>
        </g>
        <text x={(x0 + x1) / 2} y={H - 4} textAnchor="middle" fontSize="12" fill="#64748b">schéma de principe, pas à l’échelle</text>
      </svg>
      <div style={{ fontSize: 12.5, color: KIT.txt2, lineHeight: 1.45, maxWidth: 920, margin: '6px auto 0' }}>
        Chaque goutte a la couleur de la température du fluide à sa position : regardez-les se refroidir (fluide chaud) ou se réchauffer (eau froide). Glissez la poignée orange (ou touchez le schéma) pour lire les températures plus bas.
      </div>
      <Chips items={[
        ['Position x', `${fr(xp, 2)}${NB}m`, SONDE],
        ['Fluide chaud', `${fr(Tc)}${NB}°C`, ROUGE],
        ['Eau froide', `${fr(Tf)}${NB}°C`, BLEU],
        ['Écart ΔT(x)', `${fr(Tc - Tf)}${NB}°C`, VIOLET],
      ]}/>
    </div>
  );
}
