import * as M from "./eltModele";

// Scène de la simulation 350 : électrolyseur (cuve, deux électrodes inertes, générateur de tension réglable).
const GRIS = '#475569', MARINE = '#b45309', VERT = '#15803d', ROUGE = '#be123c', BLEU = '#0369a1';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };

// sys : id du système ; U : tension du générateur (V) ; options d’affichage pour ne pas donner de réponse.
export function SceneElectro({ sys, U, etroit = false, noms = false, sens = false, tubes = false, lectureU = true, lectureI = true, aria }) {
  const S = M.SYSTEMES[sys], on = M.circule(sys, U), I = M.courant(sys, U), f = Math.min(1, I / 0.4);
  const W = etroit ? 420 : 800, H = etroit ? 400 : 360, fs = etroit ? 12 : 13.5;
  const cxA = etroit ? 292 : 540, cxC = etroit ? 128 : 260, topS = etroit ? 150 : 120, yb = H - 36, yEau = topS + (etroit ? 46 : 40);
  const bx0 = etroit ? 40 : 170, bx1 = etroit ? 380 : 630;
  const bulles = (cx, n, col, key) => Array.from({ length: n }, (_, i) => (
    <circle key={`${key}${i}`} cx={cx - 14 + (i * 11) % 28} cy={yb - 20} r={3 + (i % 3)} fill="none" stroke={col} strokeWidth="1.6" opacity="0.9">
      <animate attributeName="cy" from={yb - 20} to={yEau + 4} dur={`${1.6 + (i % 4) * 0.35}s`} begin={`${(i * 0.37) % 1.6}s`} repeatCount="indefinite"/>
    </circle>));
  const nB = on ? Math.max(3, Math.round(3 + 7 * f)) : 0;
  const depot = S.depot && on;
  const haut = yb - yEau;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <text x={14} y={22} fontSize={etroit ? 13.5 : 15} fontWeight="800" fill={MARINE}>Un électrolyseur : le générateur force la réaction</text>
      {/* générateur */}
      <rect x={W / 2 - 76} y={42} width="152" height="50" rx="10" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/>
      <text x={W / 2} y={63} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>générateur</text>
      {lectureU && <text x={W / 2} y={82} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill={BLEU}>U = {M.fr(U, 2)} V</text>}
      <text x={W / 2 - 58} y={61} textAnchor="middle" fontSize={fs + 4} fontWeight="900" fill={BLEU}>−</text><text x={W / 2 + 58} y={61} textAnchor="middle" fontSize={fs + 4} fontWeight="900" fill={ROUGE}>+</text>
      {/* fils */}
      <polyline points={`${W / 2 - 76},67 ${cxC},67 ${cxC},${topS + 4}`} fill="none" stroke="#334155" strokeWidth="2.6"/>
      <polyline points={`${W / 2 + 76},67 ${cxA},67 ${cxA},${topS + 4}`} fill="none" stroke="#334155" strokeWidth="2.6"/>
      {lectureI && <g><circle cx={cxA} cy={67} r="22" fill="#fff" stroke="#334155" strokeWidth="2"/><text x={cxA} y={62} textAnchor="middle" fontSize={fs - 3} fontWeight="800" fill={GRIS}>A</text><text x={cxA} y={77} textAnchor="middle" fontSize={fs - 5} fontWeight="700" fill={GRIS}>{on ? `${Math.round(I * 1000)} mA` : '0 mA'}</text></g>}
      {sens && on && <g fill={VERT}>
        <polygon points={`${cxC + 30},61 ${cxC + 16},67 ${cxC + 30},73`}/><text x={cxC + 38} y={58} fontSize={fs - 1} fontWeight="800" fill={VERT} {...HALO}>e⁻</text>
      </g>}
      {sens && on && <g fill={VERT}><polygon points={`${cxA - 60},61 ${cxA - 74},67 ${cxA - 60},73`}/><text x={cxA - 76} y={58} textAnchor="end" fontSize={fs - 1} fontWeight="800" fill={VERT} {...HALO}>e⁻</text></g>}
      {/* cuve */}
      <path d={`M${bx0},${topS} L${bx0},${yb} Q${bx0},${yb + 14} ${bx0 + 14},${yb + 14} L${bx1 - 14},${yb + 14} Q${bx1},${yb + 14} ${bx1},${yb} L${bx1},${topS}`} fill="none" stroke="#64748b" strokeWidth="3"/>
      <rect x={bx0 + 1.5} y={yEau} width={bx1 - bx0 - 3} height={haut + 12} fill={sys === 'cu' ? '#7dd3fc' : sys === 'eau' ? '#bae6fd' : '#e2e8f0'} opacity="0.55"/>
      {/* électrodes */}
      <rect x={cxC - 7} y={topS - 6} width="14" height={yb - topS + 2} rx="3" fill="#475569"/>
      {depot && <rect x={cxC - 7 - 3 - 9 * f} y={yb - 80} width={6 + 9 * f} height="76" rx="3" fill={sys === 'cu' ? '#c2410c' : sys === 'ag' ? '#cbd5e1' : '#94a3b8'} stroke="#64748b" strokeWidth="0.6" opacity="0.95"/>}
      <rect x={cxA - 7} y={topS - 6} width="14" height={yb - topS + 2} rx="3" fill="#475569"/>
      {on && S.id === 'eau' && bulles(cxC, nB, BLEU, 'c')}{on && bulles(cxA, Math.max(2, Math.round(nB / 2)), ROUGE, 'a')}
      {/* éprouvettes */}
      {tubes && sys === 'eau' && [[cxC, 2, BLEU, 'H₂'], [cxA, 1, ROUGE, 'O₂']].map(([cx, v, col, nom]) => (<g key={nom}>
        <rect x={cx - 24} y={yEau + 4} width="48" height="86" rx="6" fill="none" stroke="#64748b" strokeWidth="2.2"/>
        <rect x={cx - 22} y={yEau + 90 - Math.min(84, (on ? 18 + 62 * f : 0) * v / 2)} width="44" height={Math.min(84, (on ? 18 + 62 * f : 0) * v / 2)} rx="4" fill={col} opacity="0.25"/>
        <text x={cx} y={yEau + 48} textAnchor="middle" fontSize={fs} fontWeight="800" fill={col}>{nom}</text></g>))}
      {noms && <g><text x={cxC} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={BLEU} {...HALO}>cathode (−)</text><text x={cxA} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE} {...HALO}>anode (+)</text></g>}
      {!noms && <g><text x={cxC} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>électrode reliée à −</text><text x={cxA} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>électrode reliée à +</text></g>}
      <text x={(bx0 + bx1) / 2} y={yb + 32} textAnchor="middle" fontSize={fs} fill={GRIS}>solution : {S.nom}</text>
    </svg>);
}
