import { useState, useEffect, useRef } from "react";
import { KIT } from "../commun";
import { StyleAnim, Chips, useEtroit, coordSvg } from "./exploAnim";
import { NB } from "./Distillation";

// ====================================================
//  Exploration animée de la paroi (sim 31) : la chaleur traverse les couches à la même puissance P,
//  une sonde (poignée orange) se déplace dans la paroi et lit la température, le profil est tracé juste dessous.
//  Les points orange vont du côté chaud vers le côté froid ; leur vitesse est indicative (augmente avec P).
// ====================================================
const C = { chaud: '#dc2626', froid: '#2563eb', violet: '#7e22ce', gris: '#475569', fin: '#e2e8f0', sonde: '#ea580c' };
const fr = (x, d = 1) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const mixte = (f) => { // f : 0 = froid (bleu) … 1 = chaud (rouge)
  const a = [59, 130, 246], b = [239, 68, 68], m = a.map((v, i) => Math.round(v + (b[i] - v) * f));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
};

export function ParoiExplore({ sol }) {
  const ref = useRef(null);
  const etroit = useEtroit(ref, 560);
  const svgRef = useRef(null);
  const [xp, setXp] = useState(0.3);              // position de la sonde, fraction de la largeur dessinée
  const [tk, setTk] = useState(0);
  const drag = useRef(false);
  const reduit = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (reduit) return undefined;
    let id = 0, dernier = performance.now();
    const pas = now => { const dt = Math.min((now - dernier) / 1000, 0.05); dernier = now; setTk(x => x + dt); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [reduit]);

  const W = etroit ? 320 : 700, H = etroit ? 318 : 312, x0 = etroit ? 38 : 90, x1 = W - (etroit ? 12 : 90);
  const wTot = sol.L.reduce((a, l) => a + l.w, 0);
  const bornes = [0]; sol.L.forEach(l => bornes.push(bornes[bornes.length - 1] + l.w));
  const X = v => x0 + v / wTot * (x1 - x0);
  const yM0 = 66, yM1 = 124, yP1 = H - 46, yP0 = yM1 + 40;
  const chaud = sol.Ti >= sol.Te, Tmax = Math.max(sol.Ti, sol.Te), Tmin = Math.min(sol.Ti, sol.Te), etendue = Math.max(Tmax - Tmin, 1);
  const Y = T => yP1 - (T - Tmin) / etendue * (yP1 - yP0 - 10);
  const frac = T => (T - Tmin) / etendue;
  const Tdes = v => { // température à l'abscisse dessinée v (0…wTot) : linéaire dans chaque couche
    let k = bornes.findIndex((b, i) => i > 0 && v <= b + 1e-9); if (k < 1) k = 1;
    const a = bornes[k - 1], b = bornes[k], u = b > a ? (v - a) / (b - a) : 0;
    return { T: sol.T[k - 1] + (sol.T[k] - sol.T[k - 1]) * u, k: k - 1 };
  };
  const vp = xp * wTot, { T: Tp, k: kp } = Tdes(vp), lp = sol.L[kp];
  const Pref = Math.sqrt(Math.min(1, sol.P / 150));
  const vit = 0.06 + 0.26 * Pref;                  // fraction de la paroi parcourue par seconde (indicatif)
  const lignes = [yM0 + 12, yM0 + 29, yM0 + 46];
  const N = 15;
  const point = (k) => { const ph = ((k / N) + tk * vit) % 1; return chaud ? ph : 1 - ph; };
  const maj = ev => { const { X: px } = coordSvg(svgRef.current, ev); setXp(Math.max(0.005, Math.min(0.995, (px - x0) / (x1 - x0)))); };
  const defTemps = [Tmin, (Tmin + Tmax) / 2, Tmax];
  const rg = etroit ? 14 : 12;

  return (
    <div ref={ref}>
      <StyleAnim/>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="xa-svg" role="img"
        aria-label="Coupe de la paroi traversée par la chaleur, avec une sonde déplaçable et le profil de température."
        style={{ background: '#fff', boxShadow: 'none', border: '1px solid #e2e8f0', borderRadius: 12 }}
        onPointerMove={ev => { if (drag.current) maj(ev); }} onPointerUp={() => { drag.current = false; }} onPointerLeave={() => { drag.current = false; }}>
        <defs>
          <linearGradient id="pe-grad" x1="0" x2="1" y1="0" y2="0">
            {sol.T.map((T, k) => <stop key={k} offset={bornes[k] / wTot} stopColor={mixte(frac(T))}/>)}
          </linearGradient>
        </defs>
        {/* sens du transfert */}
        <line x1={x0 + 30} x2={x1 - 30} y1="30" y2="30" stroke={C.violet} strokeWidth="1.6" strokeDasharray="6 5"/>
        <polygon points={chaud ? `${(x0 + x1) / 2 + 9},30 ${(x0 + x1) / 2 - 7},24 ${(x0 + x1) / 2 - 7},36` : `${(x0 + x1) / 2 - 9},30 ${(x0 + x1) / 2 + 7},24 ${(x0 + x1) / 2 + 7},36`} fill="#fff" stroke={C.violet} strokeWidth="1.6"/>
        <text x={(x0 + x1) / 2} y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.violet}>{etroit ? 'sens du transfert thermique' : 'sens du transfert thermique, même puissance P dans toutes les couches'}</text>
        {/* faces */}
        {etroit ? <>
          <text x={x0} y={yM0 - 22} fontSize="13" fontWeight="700" fill={C.chaud}>intérieur</text>
          <text x={x0} y={yM0 - 7} fontSize="13" fill={C.chaud}>{fr(sol.Ti)} °C</text>
          <text x={x1} y={yM0 - 22} textAnchor="end" fontSize="13" fontWeight="700" fill={C.froid}>extérieur</text>
          <text x={x1} y={yM0 - 7} textAnchor="end" fontSize="13" fill={C.froid}>{fr(sol.Te)} °C</text>
        </> : <>
          <text x={x0 - 8} y={yM0 + 12} textAnchor="end" fontSize="13" fontWeight="700" fill={C.chaud}>intérieur</text>
          <text x={x0 - 8} y={yM0 + 30} textAnchor="end" fontSize="13" fill={C.chaud}>{fr(sol.Ti)} °C</text>
          <text x={x1 + 8} y={yM0 + 12} fontSize="13" fontWeight="700" fill={C.froid}>extérieur</text>
          <text x={x1 + 8} y={yM0 + 30} fontSize="13" fill={C.froid}>{fr(sol.Te)} °C</text>
        </>}
        {/* couches + teinte de température */}
        {sol.L.map((l, k) => <rect key={k} x={X(bornes[k])} y={yM0} width={X(bornes[k + 1]) - X(bornes[k]) + 0.5} height={yM1 - yM0} fill={l.coul} stroke="#475569" strokeWidth="1.2" strokeDasharray={l.film ? '3 3' : 'none'}/>)}
        <rect x={x0} y={yM0} width={x1 - x0} height={yM1 - yM0} fill="url(#pe-grad)" opacity="0.38" pointerEvents="none"/>
        {sol.L.map((l, k) => (X(bornes[k + 1]) - X(bornes[k]) > 16) && <text key={k} x={(X(bornes[k]) + X(bornes[k + 1])) / 2} y={yM1 + 15} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e293b">{k + 1}</text>)}
        {/* chaleur */}
        {lignes.map((y, r) => Array.from({ length: Math.ceil(N / 3) }, (_, j) => {
          const k = j * 3 + r, p = reduit ? (k % N) / N : point(k % N);
          return <circle key={`${r}-${j}`} cx={x0 + 8 + p * (x1 - x0 - 16)} cy={y} r="4.6" fill="#f97316" stroke="#fff" strokeWidth="1"/>;
        }))}
        {/* sonde */}
        <line x1={X(vp)} x2={X(vp)} y1={yM0 - 4} y2={yP1} stroke={C.sonde} strokeWidth="1.5" strokeDasharray="4 3"/>
        <g className="xa-poignee" tabIndex={0} role="slider" aria-label="Sonde de température dans la paroi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(xp * 100)}
          aria-valuetext={`${fr(Tp)} degrés Celsius dans la couche ${kp + 1}`}
          onPointerDown={ev => { drag.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); maj(ev); }}
          onKeyDown={ev => { const d = ev.key === 'ArrowRight' ? 0.03 : ev.key === 'ArrowLeft' ? -0.03 : 0; if (d) { ev.preventDefault(); setXp(v => Math.max(0.005, Math.min(0.995, v + d))); } }}>
          <circle cx={X(vp)} cy={yM1 + 28} r={rg + 8} fill="transparent"/>
          <circle className="xa-anneau" cx={X(vp)} cy={yM1 + 28} r={rg} fill={C.sonde} stroke="#fff" strokeWidth="2.5"/>
          <path d={`M${X(vp) - 4},${yM1 + 24} l4,-6 l4,6 M${X(vp) - 4},${yM1 + 32} l4,6 l4,-6`} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
        {/* profil de température */}
        <line x1={x0} x2={x0} y1={yP0 - 6} y2={yP1} stroke={C.gris} strokeWidth="1.3"/>
        <line x1={x0} x2={x1} y1={yP1} y2={yP1} stroke={C.gris} strokeWidth="1.3"/>
        {sol.L.map((l, k) => <rect key={k} x={X(bornes[k])} y={yP0 - 6} width={X(bornes[k + 1]) - X(bornes[k])} height={yP1 - yP0 + 6} fill={l.coul} fillOpacity="0.28"/>)}
        {defTemps.map((T, i) => <g key={i}><line x1={x0 - 4} x2={x0} y1={Y(T)} y2={Y(T)} stroke={C.gris}/><text x={x0 - 7} y={Y(T) + 4} textAnchor="end" fontSize="12" fill={C.gris}>{fr(T, etendue < 6 ? 1 : 0)}</text></g>)}
        <text x={etroit ? 2 : x0 - 7} y={yP0 - 12} textAnchor={etroit ? "start" : "end"} fontSize="12.5" fontWeight="700" fill={C.gris}>T (°C)</text>
        <polyline points={sol.T.map((T, k) => `${X(bornes[k]).toFixed(1)},${Y(T).toFixed(1)}`).join(' ')} fill="none" stroke={C.chaud} strokeWidth="3" strokeLinejoin="round"/>
        <circle cx={X(vp)} cy={Y(Tp)} r="7" fill={C.sonde} stroke="#fff" strokeWidth="2"/>
        <g pointerEvents="none">
          <rect x={Math.max(x0 + 2, Math.min(x1 - 92, X(vp) - 46))} y={Y(Tp) - 34 < yP0 - 8 ? Y(Tp) + 10 : Y(Tp) - 34} width="92" height="22" rx="6" fill="#fff" stroke={C.sonde} strokeWidth="1.5"/>
          <text x={Math.max(x0 + 2, Math.min(x1 - 92, X(vp) - 46)) + 46} y={(Y(Tp) - 34 < yP0 - 8 ? Y(Tp) + 10 : Y(Tp) - 34) + 15} textAnchor="middle" fontSize="13" fontWeight="700" fill="#9a3412">{fr(Tp)}{NB}°C</text>
        </g>
        <text x={(x0 + x1) / 2} y={H - 8} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.gris}>{etroit ? 'position dans la paroi (intérieur → extérieur)' : 'position dans la paroi : de l’intérieur (gauche) à l’extérieur (droite)'}</text>
      </svg>
      <div style={{ fontSize: 12.5, color: KIT.txt2, lineHeight: 1.45, maxWidth: 920, margin: '6px auto 0' }}>
        Saisissez la sonde orange (souris, doigt ou flèches du clavier) et glissez-la dans la paroi. Les points orange, plus rapides quand P augmente, vont du côté chaud vers le côté froid : leur vitesse est indicative.
      </div>
      <Chips items={[
        ['Sonde dans la couche', `${kp + 1}`, C.sonde],
        ['Température à la sonde', `${fr(Tp)}${NB}°C`, C.sonde],
        ['Puissance P', `${fr(sol.P, sol.P < 10 ? 2 : 1)}${NB}W`, C.violet],
        ['R global', `${fr(sol.Rtot, 2)}${NB}K·W⁻¹`, KIT.txt],
      ]}/>
      {lp && !lp.film && <div style={{ fontSize: 12.5, color: KIT.txt2, maxWidth: 920, margin: '6px auto 0' }}>Couche {kp + 1} : {lp.nom.toLowerCase()}, e = {lp.u === 'cm' ? fr(lp.e / 10, 1) : fr(lp.e, 0)} {lp.u}.</div>}
    </div>
  );
}
