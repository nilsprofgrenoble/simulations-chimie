import { nbf } from "./exploAnim";
import * as M from "./tuyModele";
import { tReel } from "./CvbScene";

// Scène de la simulation 329 : un tuyau (ouvert aux deux bouts, ou fermé à gauche) rempli de particules d’air, excité par un haut-parleur placé à droite.
// On voit le MOUVEMENT des particules d’air (déplacement). Les images sont ralenties ; les fréquences réelles sont données en chiffres.
const COUL = { noeud: '#1e293b', ventre: '#15803d', gris: '#475569', orange: '#ea580c', bleu: '#0369a1', paroi: '#64748b' };
const geom = etroit => etroit
  ? { W: 420, H: 270, x0: 44, x1: 326, yc: 92, h: 36, yBad: 178, F: 1.3, yReg: 196 }
  : { W: 700, H: 250, x0: 70, x1: 610, yc: 90, h: 40, yBad: 168, F: 1, yReg: 188 };
const Pastille = ({ x, y, lettre, fond, F = 1 }) => <g><circle cx={x} cy={y} r={11 * F} fill={fond} stroke="#fff" strokeWidth="2"/><text x={x} y={y + 5 * F} textAnchor="middle" fontSize={13.5 * F} fontWeight="800" fill="#fff">{lettre}</text></g>;

export function SceneTuyau({ type = 'ouvert', L, h = 1, t, etroit = false, reperes = false, aria }) {
  const g = geom(etroit), F = g.F, { x0, yc } = g, ech = (g.x1 - x0) / M.REGLAGES.Lscene, xe = x0 + L * ech;
  const f1 = M.f1De(type, L), tr = tReel(t, f1), c = Math.cos(2 * Math.PI * h * f1 * tr);
  const nc = Math.max(8, Math.round(L / 0.02)), lignes = [-0.72, -0.36, 0, 0.36, 0.72], A = 12 * (etroit ? 1.1 : 1);
  const parts = [];
  for (let i = 0; i <= nc; i++) {
    const xm = L * (i + 0.5) / (nc + 1), dx = A * M.amplitude(type, h, xm, L) * c;
    lignes.forEach((r, j) => parts.push(<circle key={`${i}-${j}`} cx={x0 + xm * ech + dx} cy={yc + r * (g.h - 8)} r={i % 6 === 0 ? 3.2 : 2.3} fill={i % 6 === 0 ? COUL.orange : '#38bdf8'} opacity={i % 6 === 0 ? 1 : 0.8}/>));
  }
  const env = []; for (let i = 0; i <= 120; i++) { const xm = L * i / 120; env.push(`${(x0 + xm * ech).toFixed(1)},${(yc - (g.h + 12) - 20 * M.amplitude(type, h, xm, L)).toFixed(1)}`); }
  const nds = reperes ? M.noeuds(type, h, L) : [], vts = reperes ? M.ventres(type, h, L) : [];
  const gr = []; for (let k = 0; k <= 120; k += 20) gr.push(k);
  const hp = xe + 30;
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 760, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="tuy-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.65" stopColor="#f8fafc"/><stop offset="1" stopColor="#fff"/></linearGradient>
        <linearGradient id="tuy-paroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset="1" stopColor="#64748b"/></linearGradient>
        <filter id="tuy-ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.25"/></filter>
      </defs>
      <rect width={g.W} height={g.H} fill="url(#tuy-fond)"/>
      {/* enveloppe d’amplitude (forme du mode) au-dessus du tuyau */}
      <polyline points={env.join(' ')} fill="none" stroke={COUL.bleu} strokeWidth="2.2" strokeDasharray="5 4" opacity="0.75"/>
      <text x={x0} y={yc - (g.h + 12) - 28} fontSize={11.5 * F} fill={COUL.gris}>amplitude du mouvement de l’air</text>
      {/* tuyau */}
      <g filter="url(#tuy-ombre)">
        <rect x={x0 - 2} y={yc - g.h - 7} width={xe - x0 + 4} height="8" rx="3" fill="url(#tuy-paroi)"/>
        <rect x={x0 - 2} y={yc + g.h - 1} width={xe - x0 + 4} height="8" rx="3" fill="url(#tuy-paroi)"/>
        {type === 'ferme' && <rect x={x0 - 12} y={yc - g.h - 7} width="12" height={2 * g.h + 15} rx="3" fill="#475569"/>}
      </g>
      <rect x={x0} y={yc - g.h} width={xe - x0} height={2 * g.h} fill="#f0f9ff" opacity="0.7"/>
      {parts}
      {/* haut-parleur */}
      <g filter="url(#tuy-ombre)"><rect x={hp + 14} y={yc - 20} width="22" height="40" rx="4" fill="#475569"/><polygon points={`${hp + 14},${yc - 20} ${hp},${yc - 30} ${hp},${yc + 30} ${hp + 14},${yc + 20}`} fill="#94a3b8" stroke="#475569" strokeWidth="1.5"/></g>
      <text x={hp + 20} y={yc + 50 * F} textAnchor="middle" fontSize={11.5 * F} fontWeight="700" fill="#334155">haut-parleur</text>
      <text x={xe + 6} y={yc - g.h - 14} fontSize={11.5 * F} fontWeight="700" fill="#334155" textAnchor="start">extrémité ouverte</text>
      <line x1={xe} x2={xe} y1={yc - g.h} y2={yc + g.h} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 4"/>
      <g><circle cx={x0 + 4} cy={g.H - 12 * F} r={3.2} fill={COUL.orange}/><text x={x0 + 12} y={g.H - 8 * F} fontSize={10.5 * F} fill={COUL.gris}>particules repères (orange) : elles montrent comment l’air se déplace</text></g>
      {/* repères nœuds et ventres */}
      {nds.map((xm, i) => <g key={`n${i}`}><line x1={x0 + xm * ech} x2={x0 + xm * ech} y1={yc + g.h + 8} y2={g.yBad - 12} stroke={COUL.noeud} strokeWidth="1.5" strokeDasharray="3 4"/><Pastille x={x0 + xm * ech} y={g.yBad} lettre="N" fond={COUL.noeud} F={F}/></g>)}
      {vts.map((xm, i) => <g key={`v${i}`}><line x1={x0 + xm * ech} x2={x0 + xm * ech} y1={yc + g.h + 8} y2={g.yBad - 12} stroke={COUL.ventre} strokeWidth="1.5" strokeDasharray="3 4"/><Pastille x={x0 + xm * ech} y={g.yBad} lettre="V" fond={COUL.ventre} F={F}/></g>)}
      <text x={x0 + 12} y={yc + g.h + 24 * F} fontSize={11.5 * F} fontWeight="700" fill="#334155" textAnchor="start" paintOrder="stroke" stroke="#f1f7fb" strokeWidth="5">{type === 'ferme' ? 'extrémité fermée' : 'extrémité ouverte'}</text>
      {/* règle graduée */}
      <g filter="url(#tuy-ombre)"><rect x={x0 - 12} y={g.yReg} width={g.x1 - x0 + 24} height={22 * F} rx="3" fill="#e7c48e" stroke="#8a5a28" strokeWidth="1.4"/></g>
      {gr.map(k => { const X = x0 + ech * k / 100; return <g key={k}><line x1={X} x2={X} y1={g.yReg} y2={g.yReg + 8} stroke="#5b3a14" strokeWidth="1.2"/><text x={X} y={g.yReg + 19 * F} textAnchor="middle" fontSize={10.5 * F} fill="#5b3a14" fontWeight="700">{k}</text></g>; })}
      <text x={g.x1 + 22} y={g.yReg + 17 * F} fontSize={10.5 * F} fill="#5b3a14" fontWeight="700">cm</text>
      <line x1={xe} x2={xe} y1={g.yReg - 4} y2={g.yReg + 26 * F} stroke={COUL.orange} strokeWidth="2.4"/>
    </svg>);
}

// Spectre du son d’un tuyau : barres pour f₁, 2f₁, 3f₁… ; les rangs absents sont indiqués en grisé
export function SpectreTuyau({ type, f1, nmax = 8, etroit = false }) {
  const s = M.spectre(type, nmax), W = 420, H = 200, X0 = 40, Y0 = 140, w = (W - X0 - 10) / nmax, F = etroit ? 1.15 : 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Spectre du son d’un tuyau ${type === 'ouvert' ? 'ouvert' : 'fermé à une extrémité'} : ${type === 'ouvert' ? 'tous les harmoniques sont présents' : 'seuls les harmoniques de rang impair sont présents'}, de fréquences ${Array.from({ length: nmax }, (_, i) => `${nbf((i + 1) * f1, 0)} hertz`).join(', ')}.`} style={{ width: '100%', display: 'block', maxWidth: 520 }}>
      <line x1={X0} x2={W - 6} y1={Y0} y2={Y0} stroke="#334155" strokeWidth="1.8"/><line x1={X0} x2={X0} y1={20} y2={Y0} stroke="#334155" strokeWidth="1.8"/>
      <text x={X0 + 4} y="14" fontSize={12 * F} fill={COUL.gris}>amplitude</text>
      {s.map((a, i) => { const hh = a * 112, x = X0 + w * i + w * 0.18;
        return <g key={i}>{a > 0 ? <rect x={x} y={Y0 - hh} width={w * 0.64} height={hh} rx="2" fill={i === 0 ? COUL.orange : COUL.bleu}/> : <rect x={x} y={Y0 - 4} width={w * 0.64} height="4" rx="1" fill="#cbd5e1"/>}
          <text x={x + w * 0.32} y={Y0 + 16 * F} textAnchor="middle" fontSize={12 * F} fontWeight="700" fill={a > 0 ? '#1e293b' : '#94a3b8'}>{i === 0 ? 'f₁' : `${i + 1}f₁`}</text>
          <text x={x + w * 0.32} y={Y0 + 31 * F} textAnchor="middle" fontSize={10.5 * F} fill={COUL.gris}>{nbf((i + 1) * f1, 0)}</text></g>; })}
      <text x={W - 6} y={Y0 + 46 * F} textAnchor="end" fontSize={11.5 * F} fill={COUL.gris}>fréquence (Hz)</text>
    </svg>);
}
