import { useId } from "react";
import * as M from "./capModele";

// Scènes de la simulation 347 : objectif qui focalise le laser et tache d’Airy (SceneTache), puis tache sur des pistes voisines (ScenePistes).
const BLEU = '#2563eb', ORANGE = '#ea580c', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', MARINE = '#0369a1';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const couleurLaser = lam => (lam <= 470 ? '#6366f1' : lam <= 520 ? '#0ea5e9' : lam <= 620 ? '#f59e0b' : '#dc2626');
const XMAX = 2.4;                                  // µm, demi-largeur de la fenêtre du profil

// support = { lam, ON, nom?, couleur? } ; si deux supports : on compare les deux profils sur le même axe.
export function SceneTache({ supports, etroit = false, montreD = true, montreEch = true, aria }) {
  const idg = useId().replace(/:/g, ''), S = supports, uni = S.length === 1, s0 = S[0];
  const W = etroit ? 420 : 800, H = etroit ? 570 : 330, fs = etroit ? 12 : 13.5, fl = etroit ? 13.5 : 15;
  // profil
  const px0 = etroit ? 24 : (uni ? 450 : 60), pw = etroit ? 372 : (uni ? 330 : 680), pyb = etroit ? 530 : 270, ph = etroit ? 120 : 130, X = x => px0 + pw / 2 + x / XMAX * pw / 2, Y = v => pyb - v * ph;
  const courbe = (sp, fermee) => { const pts = []; for (let x = -XMAX; x <= XMAX + 1e-9; x += 0.03) pts.push(`${X(x).toFixed(1)},${Y(M.profil(x, sp.lam, sp.ON)).toFixed(1)}`); return fermee ? `${X(-XMAX)},${pyb} ${pts.join(' ')} ${X(XMAX)},${pyb}` : pts.join(' '); };
  const coul = (sp, k) => sp.couleur || (k === 0 ? couleurLaser(sp.lam) : MARINE);
  // objectif (une seule configuration)
  const L = etroit ? 90 : 110, cy = etroit ? 195 : 160, xl = etroit ? 110 : 190, xf = xl + L, tan = Math.tan(Math.asin(Math.min(0.95, s0.ON))), h = Math.min(L * tan, etroit ? 120 : 140);
  const cl = couleurLaser(s0.lam), d0 = M.diametre(s0.lam, s0.ON);
  // image de la tache
  const rI = etroit ? 52 : 42, cxI = etroit ? 330 : 388, cyI = etroit ? 195 : 150, kI = rI / XMAX;
  const stops = []; for (let r = 0; r <= XMAX + 1e-9; r += 0.06) { const v = Math.pow(M.profil(r, s0.lam, s0.ON), 0.6); stops.push(<stop key={r} offset={`${(100 * r / XMAX).toFixed(1)}%`} stopColor={cl} stopOpacity={Math.min(1, v)}/>); }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <defs><radialGradient id={`g${idg}`}>{stops}</radialGradient></defs>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={MARINE}>{uni ? 'Un objectif focalise le laser : une tache, pas un point' : 'Deux lasers focalisés : la taille de la tache'}</text>
      {uni && <g>
        <rect x="10" y={cy - 26} width={xl - 10} height="52" fill={cl} opacity="0.22"/>
        <polygon points={`${xl},${cy - h} ${xf},${cy} ${xl},${cy + h}`} fill={cl} opacity="0.28"/><line x1={xl} y1={cy - h} x2={xf} y2={cy} stroke={cl} strokeWidth="2"/><line x1={xl} y1={cy + h} x2={xf} y2={cy} stroke={cl} strokeWidth="2"/>
        <ellipse cx={xl} cy={cy} rx="9" ry={h + 8} fill="rgba(186,230,253,0.55)" stroke={MARINE} strokeWidth="2.4"/>
        <circle cx={xf} cy={cy} r="5" fill={cl}/>
        <text x={xl} y={cy - h - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={MARINE} {...HALO}>objectif</text>
        <text x={14} y={cy + 46} fontSize={fs} fill={GRIS} {...HALO}>laser λ = {s0.lam} nm</text>
        <text x={xf + 8} y={cy + 24} fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>piste</text>
        {montreEch && <text x={xl} y={cy + h + 34} textAnchor="middle" fontSize={fs} fontWeight="800" fill={VERT} {...HALO}>ON = {M.fr(s0.ON, 2)}</text>}
        <circle cx={cxI} cy={cyI} r={rI} fill="#0f172a"/><circle cx={cxI} cy={cyI} r={rI} fill={`url(#g${idg})`}/>
        <text x={cxI} y={cyI + rI + 18} textAnchor="middle" fontSize={fs} fill={GRIS} {...HALO}>tache vue de face</text>
        {montreD && <g><line x1={cxI - d0 / 2 * kI} x2={cxI + d0 / 2 * kI} y1={cyI} y2={cyI} stroke="#fff" strokeWidth="2"/><text x={cxI} y={cyI - 6} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#fff">d</text></g>}
      </g>}
      {/* profil */}
      <line x1={px0} x2={px0 + pw} y1={pyb} y2={pyb} stroke="#94a3b8"/>
      {S.map((sp, k) => <g key={k}><polygon points={courbe(sp, true)} fill={coul(sp, k)} opacity={uni ? 0.22 : 0.12}/><polyline points={courbe(sp, false)} fill="none" stroke={coul(sp, k)} strokeWidth="2.8"/></g>)}
      {S.map((sp, k) => { const d = M.diametre(sp.lam, sp.ON), y = pyb + 20 + k * 22; return <g key={k}>
        <line x1={X(-d / 2)} x2={X(d / 2)} y1={y} y2={y} stroke={coul(sp, k)} strokeWidth="2.6"/><line x1={X(-d / 2)} x2={X(-d / 2)} y1={y - 5} y2={y + 5} stroke={coul(sp, k)} strokeWidth="2"/><line x1={X(d / 2)} x2={X(d / 2)} y1={y - 5} y2={y + 5} stroke={coul(sp, k)} strokeWidth="2"/>
        <text x={X(d / 2) + 8} y={y + 5} fontSize={fs} fontWeight="800" fill={coul(sp, k)} {...HALO}>{uni ? 'd' : `d ${sp.nom || ''}`}{montreD ? ` = ${M.fr(d, 2)} µm` : ''}</text></g>; })}
      {montreEch && [-2, -1, 0, 1, 2].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={pyb} y2={pyb + 5} stroke="#94a3b8"/>{<text x={X(v)} y={pyb - 4} textAnchor="middle" fontSize={fs - 2} fill="#94a3b8">{v}</text>}</g>)}
      <text x={px0} y={pyb - ph - 10} fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>intensité sur la piste{montreEch ? ' (position en µm)' : ''}</text>
      {!uni && S.map((sp, k) => <text key={k} x={px0 + 8} y={pyb - ph + 8 + k * 18} textAnchor="start" fontSize={fs} fontWeight="800" fill={coul(sp, k)} {...HALO}>{sp.nom} : λ = {sp.lam} nm, ON = {M.fr(sp.ON, 2)}</text>)}
    </svg>);
}

// Piste vue de dessus : trois pistes voisines, séparées par le pas, et le spot de diamètre d centré sur la piste du milieu.
export function ScenePistes({ lam, ON, pas, etroit = false, montreStatut = true, aria }) {
  const W = etroit ? 420 : 800, k = etroit ? 38 : 46, d = M.diametre(lam, ON), cl = couleurLaser(lam), cx = W / 2, cy = 70 + Math.max(d / 2, pas) * k, H = cy + pas * k + 50, fs = etroit ? 12 : 13.5;
  const pistes = [-1, 0, 1], cote = M.cotes(lam, ON, pas), txt = cote === 'une' ? ['le spot ne lit qu’une piste', VERT] : ['le spot éclaire deux pistes à la fois', ROUGE];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <text x={14} y={22} fontSize={etroit ? 13.5 : 15} fontWeight="800" fill={MARINE}>Trois pistes voisines vues de dessus</text>
      {pistes.map(j => { const y = cy + j * pas * k; return <g key={j}><rect x="20" y={y - 7} width={W - 40} height="14" rx="7" fill="#cbd5e1"/>{Array.from({ length: etroit ? 6 : 10 }, (_, i) => <rect key={i} x={40 + i * (W - 80) / (etroit ? 6 : 10) + (j + 1) * 9} y={y - 5} width={(W - 80) / (etroit ? 14 : 22)} height="10" rx="5" fill="#475569"/>)}</g>; })}
      <circle cx={cx} cy={cy} r={d / 2 * k} fill={cl} opacity="0.3" stroke={cl} strokeWidth="2.6"/>
      <line x1={cx + 120} x2={cx + 120} y1={cy} y2={cy + pas * k} stroke={VERT} strokeWidth="2"/><text x={cx + 128} y={cy + pas * k / 2 + 5} fontSize={fs} fontWeight="800" fill={VERT} {...HALO}>pas</text>
      <line x1={cx - d / 2 * k} x2={cx + d / 2 * k} y1={cy - Math.max(d / 2, pas) * k - 14} y2={cy - Math.max(d / 2, pas) * k - 14} stroke={cl} strokeWidth="2.4"/><text x={cx} y={cy - Math.max(d / 2, pas) * k - 20} textAnchor="middle" fontSize={fs} fontWeight="800" fill={cl} {...HALO}>d</text>
      {montreStatut && <text x={cx} y={H - 12} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill={txt[1]} {...HALO}>{txt[0]}</text>}
    </svg>);
}
