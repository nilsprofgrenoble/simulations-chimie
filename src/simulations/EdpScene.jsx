import * as M from "./edpModele";

// Scène de la simulation 351 : cuve d’électrodéposition, générateur (intensité), chronomètre, dépôt qui épaissit à la cathode.
const GRIS = '#475569', MARINE = '#0f766e', BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };

// metal : id ; I : A ; tmin : durée (min) ; frac : épaisseur du dépôt (0 à 1) ; parasite : bulles de H₂ à la cathode ; lectureI / lectureT : afficher I et Δt.
export function SceneDepot({ metal, I, tmin, frac = 1, parasite = false, anim = true, sens = false, etroit = false, noms = true, lectureI = true, lectureT = true, aria }) {
  const S = M.METAUX[metal];
  const W = etroit ? 420 : 800, H = etroit ? 412 : 372, fs = etroit ? 12 : 13.5;
  const cxC = etroit ? 130 : 270, cxA = etroit ? 290 : 530, topS = etroit ? 176 : 142, yb = H - 40, yEau = topS + 40;
  const bx0 = etroit ? 40 : 170, bx1 = etroit ? 380 : 630;
  const ep = 2 + 14 * Math.max(0, Math.min(1, frac));
  const bulles = Array.from({ length: parasite ? 5 : 0 }, (_, i) => (
    <circle key={i} cx={cxC + 10 + (i * 7) % 20} cy={yb - 20} r={2.5 + (i % 3)} fill="none" stroke={BLEU} strokeWidth="1.5">
      {anim && <animate attributeName="cy" from={yb - 20} to={yEau + 4} dur={`${1.8 + (i % 3) * 0.4}s`} begin={`${i * 0.4}s`} repeatCount="indefinite"/>}
    </circle>));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <text x={14} y={22} fontSize={etroit ? 13.5 : 15} fontWeight="800" fill={MARINE}>Un dépôt de métal par électrolyse</text>
      <rect x={W / 2 - 76} y={40} width="152" height="50" rx="10" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/>
      <text x={W / 2} y={60} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>générateur</text>
      {lectureI && <text x={W / 2} y={80} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill={BLEU}>I = {M.fr(I, 1)} A</text>}
      <text x={W / 2 - 58} y={60} textAnchor="middle" fontSize={fs + 4} fontWeight="900" fill={BLEU}>−</text><text x={W / 2 + 58} y={60} textAnchor="middle" fontSize={fs + 4} fontWeight="900" fill={ROUGE}>+</text>
      <polyline points={`${W / 2 - 76},65 ${cxC},65 ${cxC},${topS + 4}`} fill="none" stroke="#334155" strokeWidth="2.6"/>
      <polyline points={`${W / 2 + 76},65 ${cxA},65 ${cxA},${topS + 4}`} fill="none" stroke="#334155" strokeWidth="2.6"/>
      {sens && <g>
        <polygon points={`${cxC - 6},${topS - 44} ${cxC + 6},${topS - 44} ${cxC},${topS - 32}`} fill={VERT}/><text x={cxC - 11} y={topS - 34} textAnchor="end" fontSize={fs - 1} fontWeight="800" fill={VERT} {...HALO}>e⁻</text>
        <polygon points={`${cxA - 6},${topS - 32} ${cxA + 6},${topS - 32} ${cxA},${topS - 44}`} fill={VERT}/><text x={cxA + 11} y={topS - 34} fontSize={fs - 1} fontWeight="800" fill={VERT} {...HALO}>e⁻</text></g>}
      {lectureT && <g><circle cx={etroit ? 56 : 86} cy={66} r={etroit ? 30 : 34} fill="#fff" stroke={GRIS} strokeWidth="2"/><text x={etroit ? 56 : 86} y={62} textAnchor="middle" fontSize={fs - 2} fontWeight="700" fill={GRIS}>durée</text><text x={etroit ? 56 : 86} y={80} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>{tmin} min</text></g>}
      <path d={`M${bx0},${topS} L${bx0},${yb} Q${bx0},${yb + 14} ${bx0 + 14},${yb + 14} L${bx1 - 14},${yb + 14} Q${bx1},${yb + 14} ${bx1},${yb} L${bx1},${topS}`} fill="none" stroke="#64748b" strokeWidth="3"/>
      <rect x={bx0 + 1.5} y={yEau} width={bx1 - bx0 - 3} height={yb - yEau + 12} fill="#bae6fd" opacity="0.55"/>
      {[0, 1, 2, 3, 4, 5].filter(i => Math.abs(bx0 + 40 + i * ((bx1 - bx0 - 80) / 5) - cxC) > 34 && Math.abs(bx0 + 40 + i * ((bx1 - bx0 - 80) / 5) - cxA) > 34).map(i => <text key={i} x={bx0 + 40 + i * ((bx1 - bx0 - 80) / 5)} y={yEau + 40 + (i % 2) * 50} textAnchor="middle" fontSize={fs - 1} fontWeight="700" fill={BLEU} opacity="0.8">{S.ion}</text>)}
      <rect x={cxC - 7} y={topS - 6} width="14" height={yb - topS + 2} rx="3" fill="#64748b"/>
      <rect x={cxC - 7 - ep} y={yEau - 8} width={ep} height={yb - yEau - 14} rx="2" fill={S.col} stroke="#475569" strokeWidth="0.8"/>
      <rect x={cxC + 7} y={yEau - 8} width={ep} height={yb - yEau - 14} rx="2" fill={S.col} stroke="#475569" strokeWidth="0.8"/>
      <rect x={cxA - 7} y={topS - 6} width="14" height={yb - topS + 2} rx="3" fill="#475569"/>
      {bulles}
      {noms && <g><text x={cxC} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={BLEU} {...HALO}>cathode (−)</text><text x={cxA} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE} {...HALO}>anode (+)</text></g>}
      {!noms && <g><text x={cxC} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>électrode reliée à −</text><text x={cxA} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>électrode reliée à +</text></g>}
      <text x={(bx0 + bx1) / 2} y={yb + 32} textAnchor="middle" fontSize={fs} fill={GRIS}>solution de {S.sel}</text>
    </svg>);
}
