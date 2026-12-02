import * as M from "./eltModele";

// Scène de la simulation 350 : électrolyseur (cuve, deux électrodes inertes, générateur de tension réglable), évolution dans le temps.
const GRIS = '#475569', MARINE = '#b45309', VERT = '#15803d', ROUGE = '#be123c', BLEU = '#0369a1';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const VMAX = 60;                                   // mL : capacité des éprouvettes

// sys : id du système ; U : tension (V) ; tmin : durée écoulée simulée (min) ou undefined (pas de temps) ; anim : bulles animées ; mesures : volumes / masse affichés ;
// noms, sens, tubes, equations : éléments de légende ; lectureU / lectureI : instruments.
export function SceneElectro({ sys, U, tmin, anim = true, mesures = false, etroit = false, noms = false, sens = false, tubes = false, equations = false, lectureU = true, lectureI = true, aria }) {
  const S = M.SYSTEMES[sys], on = M.circule(sys, U), I = M.courant(sys, U), f = Math.min(1, I / 0.4);
  const temps = tmin !== undefined, P = M.produits(sys, U, temps ? tmin : 0);
  const W = etroit ? 420 : 800, hLeg = equations ? (etroit ? 86 : 70) : 0, H = (etroit ? 410 : 366) + hLeg, fs = etroit ? 12 : 13.5;
  const cxA = etroit ? 292 : 540, cxC = etroit ? 128 : 260, topS = etroit ? 188 : 164, yb = (etroit ? 372 : 330), yEau = topS + 38;
  const bx0 = etroit ? 40 : 170, bx1 = etroit ? 380 : 630;
  const bulles = (cx, n, col, key) => Array.from({ length: n }, (_, i) => (
    <circle key={`${key}${i}`} cx={cx - 14 + (i * 11) % 28} cy={yb - 20} r={3 + (i % 3)} fill="none" stroke={col} strokeWidth="1.6" opacity="0.9">
      {anim && <animate attributeName="cy" from={yb - 20} to={yEau + 4} dur={`${1.8 - 0.9 * f + (i % 4) * 0.3}s`} begin={`${(i * 0.37) % 1.6}s`} repeatCount="indefinite"/>}
    </circle>));
  const nB = on ? Math.max(2, Math.round(2 + 9 * f)) : 0;
  const depot = S.depot && on && (!temps || P.nM > 0), epD = 3 + 13 * Math.min(1, (temps ? P.nM * 1000 : 3) / 3);
  const haut = yb - yEau;
  const hT = 92;                                   // éprouvettes
  const lev = v => Math.min(hT - 4, (hT - 4) * Math.min(v, VMAX) / VMAX);
  const sy = 106;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', width: '100%', maxWidth: etroit ? 460 : 860, display: 'block' }}>
      <text x={14} y={22} fontSize={etroit ? 13.5 : 15} fontWeight="800" fill={MARINE}>Un électrolyseur : le générateur force la réaction</text>
      {/* générateur */}
      <rect x={W / 2 - 76} y={36} width="152" height="52" rx="10" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/>
      <text x={W / 2} y={55} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>générateur</text>
      {lectureU && <text x={W / 2} y={77} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill={BLEU}>U = {M.fr(U, 2)} V</text>}
      <text x={W / 2 - 62} y={58} textAnchor="middle" fontSize={fs + 5} fontWeight="900" fill={BLEU}>−</text><text x={W / 2 + 62} y={58} textAnchor="middle" fontSize={fs + 5} fontWeight="900" fill={ROUGE}>+</text>
      {/* fils */}
      <polyline points={`${W / 2 - 76},62 ${cxC},62 ${cxC},${topS + 4}`} fill="none" stroke="#334155" strokeWidth="2.6"/>
      <polyline points={`${W / 2 + 76},62 ${cxA},62 ${cxA},${topS + 4}`} fill="none" stroke="#334155" strokeWidth="2.6"/>
      {lectureI && <g><circle cx={cxA} cy={82} r="20" fill="#fff" stroke="#334155" strokeWidth="2"/><text x={cxA} y={78} textAnchor="middle" fontSize={fs - 3} fontWeight="800" fill={GRIS}>A</text><text x={cxA} y={91} textAnchor="middle" fontSize={fs - 4.5} fontWeight="700" fill={GRIS}>{on ? `${Math.round(I * 1000)} mA` : '0 mA'}</text></g>}
      {/* sens : électrons (vert, de l’anode vers la cathode dans les fils), courant conventionnel (gris, sens inverse) */}
      {sens && on && <g>
        <polygon points={`${cxC - 6},${sy} ${cxC + 6},${sy} ${cxC},${sy + 13}`} fill={VERT}/><text x={cxC - 11} y={sy + 11} textAnchor="end" fontSize={fs - 1} fontWeight="800" fill={VERT} {...HALO}>e⁻</text>
        <polygon points={`${cxC + 8},${sy + 13} ${cxC + 20},${sy + 13} ${cxC + 14},${sy}`} fill="#64748b"/><text x={cxC + 25} y={sy + 11} fontSize={fs - 1} fontWeight="800" fill="#64748b" {...HALO}>I</text>
        <polygon points={`${cxA - 6},${sy + 13} ${cxA + 6},${sy + 13} ${cxA},${sy}`} fill={VERT}/><text x={cxA + 11} y={sy + 11} fontSize={fs - 1} fontWeight="800" fill={VERT} {...HALO}>e⁻</text>
        <polygon points={`${cxA - 20},${sy} ${cxA - 8},${sy} ${cxA - 14},${sy + 13}`} fill="#64748b"/><text x={cxA - 25} y={sy + 11} textAnchor="end" fontSize={fs - 1} fontWeight="800" fill="#64748b" {...HALO}>I</text>
      </g>}
      {temps && <g><circle cx={etroit ? 52 : 80} cy={64} r={etroit ? 30 : 34} fill="#fff" stroke={GRIS} strokeWidth="2"/><text x={etroit ? 52 : 80} y={58} textAnchor="middle" fontSize={fs - 2} fontWeight="700" fill={GRIS}>durée</text><text x={etroit ? 52 : 80} y={77} textAnchor="middle" fontSize={fs + 0.5} fontWeight="800" fill={GRIS}>{Math.round(tmin)} min</text></g>}
      {/* cuve */}
      <path d={`M${bx0},${topS} L${bx0},${yb} Q${bx0},${yb + 14} ${bx0 + 14},${yb + 14} L${bx1 - 14},${yb + 14} Q${bx1},${yb + 14} ${bx1},${yb} L${bx1},${topS}`} fill="none" stroke="#64748b" strokeWidth="3"/>
      <rect x={bx0 + 1.5} y={yEau} width={bx1 - bx0 - 3} height={haut + 12} fill={sys === 'cu' ? '#7dd3fc' : sys === 'eau' ? '#bae6fd' : '#e2e8f0'} opacity="0.55"/>
      {/* électrodes */}
      <rect x={cxC - 7} y={topS - 6} width="14" height={yb - topS + 2} rx="3" fill="#475569"/>
      {depot && <g><rect x={cxC - 7 - epD} y={yEau + 8} width={epD} height={yb - yEau - 22} rx="3" fill={sys === 'cu' ? '#c2410c' : sys === 'ag' ? '#cbd5e1' : '#94a3b8'} stroke="#64748b" strokeWidth="0.6" opacity="0.95"/>
        <rect x={cxC + 7} y={yEau + 8} width={epD} height={yb - yEau - 22} rx="3" fill={sys === 'cu' ? '#c2410c' : sys === 'ag' ? '#cbd5e1' : '#94a3b8'} stroke="#64748b" strokeWidth="0.6" opacity="0.95"/></g>}
      <rect x={cxA - 7} y={topS - 6} width="14" height={yb - topS + 2} rx="3" fill="#475569"/>
      {on && S.id === 'eau' && bulles(cxC, nB, BLEU, 'c')}{on && bulles(cxA, Math.max(1, Math.round(nB / 2)), ROUGE, 'a')}
      {/* éprouvettes : le niveau de gaz monte avec le temps */}
      {tubes && sys === 'eau' && [[cxC, P.vH2, BLEU, 'H₂', -1], [cxA, P.vO2, ROUGE, 'O₂', 1]].map(([cx, v, col, nom, s]) => (<g key={nom}>
        <rect x={cx - 24} y={yEau + 2} width="48" height={hT} rx="6" fill="#f1f5f9" fillOpacity="0.8" stroke="#64748b" strokeWidth="2.2"/>
        <rect x={cx - 22} y={yEau + 2 + hT - 2 - lev(temps ? v : (nom === 'H₂' ? 36 : 18))} width="44" height={lev(temps ? v : (nom === 'H₂' ? 36 : 18))} rx="4" fill={col} opacity="0.3"/>
        <text x={cx} y={yEau + 48} textAnchor="middle" fontSize={fs} fontWeight="800" fill={col}>{nom}</text>
        {mesures && temps && <text x={cx + s * 30} y={yEau + 50} textAnchor={s < 0 ? 'end' : 'start'} fontSize={fs} fontWeight="800" fill={col} {...HALO}>{M.fr(v, 1)} mL</text>}</g>))}
      {mesures && temps && S.depot && <text x={(bx0 + bx1) / 2} y={yEau + 40} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill="#c2410c" {...HALO}>dépôt : {M.fr(P.m, 3)} g</text>}
      {noms && <g><text x={cxC} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={BLEU} {...HALO}>cathode (−)</text><text x={cxA} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE} {...HALO}>anode (+)</text></g>}
      {!noms && <g><text x={cxC} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>électrode reliée à −</text><text x={cxA} y={topS - 14} textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} {...HALO}>électrode reliée à +</text></g>}
      <text x={(bx0 + bx1) / 2} y={yb + 32} textAnchor="middle" fontSize={fs} fill={GRIS}>solution : {S.nom}</text>
      {equations && <g>
        <rect x={12} y={yb + 42} width={W - 24} height={hLeg - 10} rx="8" fill="#fff" stroke="#cbd5e1"/>
        <text x={22} y={yb + 62} fontSize={etroit ? 11.5 : fs} fontWeight="800" fill={BLEU}>cathode (−), réduction : {S.cath}</text>
        <text x={22} y={yb + (etroit ? 82 : 82)} fontSize={etroit ? 11.5 : fs} fontWeight="800" fill={ROUGE}>anode (+), oxydation : 2 H₂O = O₂ + 4 H⁺ + 4 e⁻</text>
        {sens && <text x={22} y={yb + (etroit ? 98 : 100)} fontSize="11" fill={GRIS}>vert : électrons (de l’anode vers la cathode) ; gris : sens conventionnel du courant I</text>}
      </g>}
    </svg>);
}
