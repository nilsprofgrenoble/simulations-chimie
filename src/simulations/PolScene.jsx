import { useRef } from "react";
import * as M from "./polModele";
import { coordSvg } from "./exploAnim";

// Scène de la simulation 344 : lampe → polariseur → analyseur → écran. Les petits traits jaunes montrent la direction de vibration du champ électrique.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', OR = '#d97706', ORANGE = '#c2410c';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const geom = e => e ? { W: 420, H: 270, fs: 12, fl: 13.5, r: 34, xl: 34, xp: 140, xa: 260, xe: 366 } : { W: 800, H: 300, fs: 13.5, fl: 15, r: 46, xl: 58, xp: 262, xa: 500, xe: 712 };
const dirVec = a => [Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)];
const NATIF = [0, 36, 72, 108, 144];

// Un tronçon de faisceau entre x0 et x1, dans l’état { pol, I } : traits orientés qui oscillent en se propageant.
function Troncon({ x0, x1, cy, etat, t, L }) {
  const traits = [], pas = 15, a0 = Math.sqrt(etat.I);
  const dirs = etat.pol === null ? NATIF : [etat.pol];
  let i = 0;
  for (let x = x0; x <= x1; x += pas, i++) (etat.pol === null ? [dirs[i % dirs.length]] : dirs).forEach((a, jj) => {
    const j = etat.pol === null ? i % dirs.length : jj, A = a0 * L * Math.sin((x - x0) / 15 * 1.1 - t * 5), [dx, dy] = dirVec(a);
    if (Math.abs(A) > 0.8) traits.push(<line key={`${x}-${j}`} x1={x - dx * A} y1={cy - dy * A} x2={x + dx * A} y2={cy + dy * A} stroke={OR} strokeWidth="2.4" strokeLinecap="round" opacity="0.95"/>);
  });
  return <g>{etat.I > 0.002 ? <rect x={x0} y={cy - 2} width={x1 - x0} height="4" rx="2" fill="#fde68a" opacity={0.35 + 0.55 * Math.sqrt(etat.I)}/> : <line x1={x0} x2={x1} y1={cy} y2={cy} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 5"/>}{traits}</g>;
}

// Un filtre polarisant vu de face : disque rayé, les rayures sont parallèles à l’axe de transmission.
function Filtre({ x, cy, r, angle, nom, couleur, fs, poignee, onDown }) {
  const [dx, dy] = dirVec(angle), traits = [];
  for (let k = -4; k <= 4; k++) { const o = k * r / 4.6, h = Math.sqrt(Math.max(0, r * r - o * o)) - 2; if (h > 3) traits.push(<line key={k} x1={x + o * -dy - dx * h} y1={cy + o * dx - dy * h} x2={x + o * -dy + dx * h} y2={cy + o * dx + dy * h} stroke={couleur} strokeWidth="1.8" opacity="0.7"/>); }
  const hx = x + dx * (r + 8), hy = cy + dy * (r + 8);
  return (
    <g>
      <circle cx={x} cy={cy} r={r} fill="rgba(186,230,253,0.28)" stroke={couleur} strokeWidth="2.4"/>
      {traits}
      <line x1={x - dx * r} y1={cy - dy * r} x2={x + dx * r} y2={cy + dy * r} stroke={couleur} strokeWidth="2.6"/>
      <text x={x} y={cy - r - 26} textAnchor="middle" fontSize={fs} fontWeight="800" fill={couleur} {...HALO}>{nom}</text>
      <text x={x} y={cy + r + 20} textAnchor="middle" fontSize={fs} fill={GRIS} {...HALO}>axe à {Math.round(angle)}°</text>
      {poignee && <g className="xa-poignee" style={{ cursor: 'grab' }} onPointerDown={onDown}>
        <circle cx={hx} cy={hy} r="18" fill="#fff" opacity="0.001"/><circle cx={hx} cy={hy} r="8" fill="#fff" stroke={ORANGE} strokeWidth="2.4"/></g>}
    </g>);
}

export function ScenePol({ naturelle, thetaS = 0, polariseur, angleP, analyseur, angleA, t = 0, etroit = false, onAngleP = null, onAngleA = null, montreStatut = true, montreIntensite = false, aria }) {
  const { W, H, fs, fl, r, xl, xp, xa, xe } = geom(etroit), cy = H / 2 - 6, ref = useRef(null), dep = useRef(null);
  const c = M.chaine({ naturelle, thetaS, polariseur, angleP, analyseur, angleA });
  const bouge = e => {
    if (!dep.current) return; const p = coordSvg(ref.current, e), xc = dep.current === 'P' ? xp : xa;
    let a = Math.atan2(p.X - xc, -(p.Y - cy)) * 180 / Math.PI; a = M.mod180(Math.round(a));
    for (const s of [0, 45, 90, 135]) if (M.ecart(a, s) <= 2) a = s;
    (dep.current === 'P' ? onAngleP : onAngleA)(a);
  };
  const bas = (cle, f) => e => { if (!f) return; e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = cle; bouge(e); };
  // tronçons : lampe → (P) → (A) → écran
  const ec = c.etats, bornes = [xl + 26];
  if (polariseur) bornes.push(xp); if (analyseur) bornes.push(xa); bornes.push(xe - 36);
  const tr = []; let k = 0;
  for (let i = 0; i < bornes.length - 1; i++) {
    const fin = (i === bornes.length - 2), g = i === 0 ? bornes[i] : bornes[i] + r + 8, d = fin ? bornes[i + 1] : bornes[i + 1] - r - 8;
    tr.push(<Troncon key={i} x0={g} x1={d} cy={cy} etat={ec[Math.min(k, ec.length - 1)]} t={t} L={etroit ? 15 : 20}/>); k++;
  }
  const lum = Math.sqrt(c.I), txt = { inchangee: ['la lumière passe sans changement', VERT], attenuee: ['la lumière est atténuée', OR], eteinte: ['extinction : plus de lumière', ROUGE] }[c.statut];
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block', touchAction: 'none' }} onPointerMove={bouge} onPointerUp={() => { dep.current = null; }} onPointerLeave={() => { dep.current = null; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Un faisceau de lumière traverse des filtres polarisants</text>
      <circle cx={xl} cy={cy} r={20} fill="#fef3c7" stroke={OR} strokeWidth="2.4"/><circle cx={xl} cy={cy} r={11} fill="#fbbf24"/>
      <text x={etroit ? 8 : xl} y={cy + 40} textAnchor={etroit ? 'start' : 'middle'} fontSize={fs} fill={GRIS} {...HALO}>lampe</text>
      <text x={etroit ? 8 : xl} y={cy + 56} textAnchor={etroit ? 'start' : 'middle'} fontSize={fs - 1} fill={GRIS} {...HALO}>{naturelle ? 'lumière naturelle' : `polarisée (${Math.round(thetaS)}°)`}</text>
      {tr}
      {polariseur && <Filtre x={xp} cy={cy} r={r} angle={angleP} nom="polariseur" couleur={BLEU} fs={fs} poignee={!!onAngleP} onDown={bas('P', onAngleP)}/>}
      {analyseur && <Filtre x={xa} cy={cy} r={r} angle={angleA} nom="analyseur" couleur={VERT} fs={fs} poignee={!!onAngleA} onDown={bas('A', onAngleA)}/>}
      <circle cx={xe} cy={cy} r={r * 0.78} fill="#0f172a" stroke="#334155" strokeWidth="2.4"/>
      <circle cx={xe} cy={cy} r={r * 0.78 - 2} fill="#fef08a" opacity={c.I < 0.002 ? 0 : 0.12 + 0.88 * lum}/>
      <text x={xe} y={cy + r * 0.78 + 20} textAnchor="middle" fontSize={fs} fill={GRIS} {...HALO}>écran</text>
      {montreIntensite && <text x={xe} y={cy + r * 0.78 + 38} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ORANGE} {...HALO}>{M.fr(100 * c.I, 0)} % de I₀</text>}
      {montreStatut && analyseur && <text x={W / 2} y={H - 14} textAnchor="middle" fontSize={fl} fontWeight="800" fill={txt[1]} {...HALO}>{txt[0]}</text>}
    </svg>);
}
