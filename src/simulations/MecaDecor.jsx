// Décors communs des simulations de mécanique (2GT, 1G, Terminale) : ciel, sol, caisse en bois, personnage, ombres.
// Même esprit que les scènes de la série TSTL (sims 250 à 268) : objets reconnaissables, dégradés sobres, palette cohérente.
// Les identifiants de dégradés sont fixes (« mc-… ») : chaque <svg> qui les utilise inclut <DefsMeca/>.
export const DefsMeca = () => (
  <defs>
    <linearGradient id="mc-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfdbfe"/><stop offset="1" stopColor="#f0f9ff"/></linearGradient>
    <linearGradient id="mc-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8a29e"/><stop offset="1" stopColor="#78716c"/></linearGradient>
    <linearGradient id="mc-bois" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#edd5a3"/><stop offset="1" stopColor="#cfa86a"/></linearGradient>
    <radialGradient id="mc-balle" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fef3c7"/><stop offset="0.45" stopColor="#fbbf24"/><stop offset="1" stopColor="#b45309"/></radialGradient>
    <radialGradient id="mc-balle-p" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff"/><stop offset="1" stopColor="#fde68a"/></radialGradient>
    <linearGradient id="mc-herbe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4ade80"/><stop offset="1" stopColor="#15803d"/></linearGradient>
    <radialGradient id="mc-terre" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stopColor="#7dd3fc"/><stop offset="0.6" stopColor="#0284c7"/><stop offset="1" stopColor="#075985"/></radialGradient>
    <linearGradient id="mc-espace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0e7ff"/><stop offset="1" stopColor="#f5f3ff"/></linearGradient>
    <radialGradient id="mc-metal" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff"/><stop offset="0.4" stopColor="#cbd5e1"/><stop offset="1" stopColor="#475569"/></radialGradient>
    <linearGradient id="mc-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#dbe4ee"/></linearGradient>
    <radialGradient id="mc-ombre"><stop offset="0" stopColor="#0f172a" stopOpacity="0.35"/><stop offset="1" stopColor="#0f172a" stopOpacity="0"/></radialGradient>
  </defs>);
// Fond : ciel jusqu'à la ligne du sol `ySol`, bande de sol, puis (facultatif) zone neutre pour une chronophotographie.
export function FondCiel({ W, H, ySol, epaisseur = 16, bas = '#f8fafc', nuages = true, tPhase = 0 }) {
  const dx = (tPhase * 6) % 520;
  return (
    <g>
      <rect x="0" y="0" width={W} height={H} fill={bas}/>
      <rect x="0" y="0" width={W} height={ySol} fill="url(#mc-ciel)"/>
      {nuages && <g fill="#fff" opacity="0.85">
        <g transform={`translate(${(60 + dx) % (W + 120) - 60},30)`}><ellipse cx="0" cy="0" rx="26" ry="9"/><ellipse cx="14" cy="-6" rx="16" ry="9"/></g>
        <g transform={`translate(${(260 + dx * 0.6) % (W + 120) - 60},56)`}><ellipse cx="0" cy="0" rx="20" ry="7"/><ellipse cx="-10" cy="-5" rx="12" ry="7"/></g></g>}
      <rect x="0" y={ySol} width={W} height={epaisseur} fill="url(#mc-sol)"/>
      <line x1="0" y1={ySol} x2={W} y2={ySol} stroke="#57534e" strokeWidth="2.5"/>
    </g>);
}
export const Ombre = ({ cx, cy, rx = 40, ry = 6 }) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#mc-ombre)"/>;
// Caisse en bois posée : (x, y) = coin haut gauche.
export function CaisseBois({ x, y, w, h, ombre = true }) {
  return (
    <g>
      {ombre && <Ombre cx={x + w / 2} cy={y + h + 2} rx={w * 0.62} ry={5}/>}
      <rect x={x} y={y} width={w} height={h} rx="3" fill="url(#mc-bois)" stroke="#7c5a2b" strokeWidth="2.5"/>
      <rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} rx="2" fill="none" stroke="#b08850" strokeWidth="2"/>
      <line x1={x + 5} y1={y + 5} x2={x + w - 5} y2={y + h - 5} stroke="#b08850" strokeWidth="2"/>
      <line x1={x + w - 5} y1={y + 5} x2={x + 5} y2={y + h - 5} stroke="#b08850" strokeWidth="1.5" opacity="0.6"/>
      {[[x + 3, y + 3], [x + w - 3, y + 3], [x + 3, y + h - 3], [x + w - 3, y + h - 3]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="1.8" fill="#7c5a2b"/>)}
    </g>);
}
// Personnage qui pousse vers la droite : pieds au sol (ySol), mains en (xm, ym) par défaut.
export function Pousseur({ ySol = 262, hx = 207, xm = 270, ym = 198 }) {
  const tx = hx - 17, hy = ySol - 136;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Ombre cx={hx - 20} cy={ySol + 2} rx={52} ry={5}/>
      <path d={`M${tx + 4} ${hy + 40} L${hx - 18} ${ySol - 14} L${hx + 6} ${ySol - 4}`} stroke="#1e293b" strokeWidth="13"/>
      <path d={`M${tx + 4} ${hy + 40} L${hx - 46} ${ySol - 6}`} stroke="#334155" strokeWidth="13"/>
      <path d={`M${hx + 6} ${ySol - 4} l14 0`} stroke="#0f172a" strokeWidth="9"/><path d={`M${hx - 46} ${ySol - 6} l-12 0`} stroke="#0f172a" strokeWidth="9"/>
      <path d={`M${hx - 2} ${hy + 18} L${tx + 4} ${hy + 44}`} stroke="#2563eb" strokeWidth="24"/>
      <path d={`M${hx - 3} ${hy + 22} L${xm} ${ym - 5}`} stroke="#1d4ed8" strokeWidth="9"/>
      <path d={`M${hx - 6} ${hy + 32} L${xm} ${ym + 8}`} stroke="#2563eb" strokeWidth="9"/>
      <circle cx={xm} cy={ym - 5} r="5" fill="#fcd9b6" stroke="none"/><circle cx={xm} cy={ym + 8} r="5" fill="#fcd9b6" stroke="none"/>
      <circle cx={hx} cy={hy} r="15" fill="#fcd9b6" stroke="#7c5a2b" strokeWidth="1.5"/>
      <path d={`M${hx - 15} ${hy - 2} Q${hx - 12} ${hy - 17} ${hx + 3} ${hy - 15} Q${hx + 14} ${hy - 12} ${hx + 14} ${hy - 4} Q${hx + 4} ${hy - 9} ${hx - 15} ${hy - 2}Z`} fill="#4b2e16" stroke="none"/>
      <circle cx={hx + 7} cy={hy} r="1.8" fill="#0f172a" stroke="none"/>
    </g>);
}
// Patineur de profil (échelle s), pieds sur la glace en ySol ; la main tendue touche le point (mx, my). `sens` = 1 si le patineur regarde vers la droite.
export function Patineur({ x, ySol = 200, s = 1, couleur = '#dc2626', sens = 1, mx, my, nom }) {
  const hy = ySol - 50 * s, ty = ySol - 95 * s;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Ombre cx={x} cy={ySol + 2} rx={30 * s} ry={4}/>
      <path d={`M${x} ${hy} L${x - 11 * s} ${ySol - 8}`} stroke="#1e293b" strokeWidth={11 * s}/>
      <path d={`M${x} ${hy} L${x + 11 * s} ${ySol - 8}`} stroke="#334155" strokeWidth={11 * s}/>
      {[-11, 11].map(d => <g key={d}><path d={`M${x + d * s - 9 * s} ${ySol - 6} l${19 * s} 0`} stroke="#0f172a" strokeWidth={7 * s}/><path d={`M${x + d * s - 11 * s} ${ySol + 1} l${24 * s} 0`} stroke="#94a3b8" strokeWidth="2.5"/></g>)}
      <path d={`M${x} ${ty + 4 * s} L${x} ${hy + 2}`} stroke={couleur} strokeWidth={22 * s}/>
      <path d={`M${x + 2 * s * sens} ${ty + 6 * s} L${mx} ${my}`} stroke={couleur} strokeWidth={8 * s}/>
      <circle cx={mx} cy={my} r={4.5 * s} fill="#fcd9b6" stroke="none"/>
      <circle cx={x} cy={ty - 15 * s} r={13 * s} fill="#fcd9b6" stroke="#7c5a2b" strokeWidth="1.5"/>
      <path d={`M${x - 13 * s} ${ty - 17 * s} A${13 * s} ${13 * s} 0 0 1 ${x + 13 * s} ${ty - 17 * s} Z`} fill={couleur === '#dc2626' ? '#7f1d1d' : '#1e3a8a'} stroke="none"/>
      <circle cx={x + 6 * s * sens} cy={ty - 14 * s} r="1.7" fill="#0f172a" stroke="none"/>
      {nom && <text x={x} y={ySol + 22} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a" stroke="none">{nom}</text>}
    </g>);
}
// Chariot de laboratoire (corps jaune, deux roues à rayons qui tournent avec la distance parcourue `d` en px). (cx, yb) = centre bas (contact avec le rail).
export function ChariotDessin({ cx, yb, w = 68, d = 0 }) {
  const r = 8, ang = (d / r) * 57.3;
  const roue = x => (
    <g transform={`translate(${x} ${yb - r}) rotate(${ang})`}>
      <circle r={r} fill="#334155" stroke="#0f172a" strokeWidth="1.5"/>
      <circle r="2.5" fill="#cbd5e1"/>
      <line x1="-6" y1="0" x2="6" y2="0" stroke="#94a3b8" strokeWidth="1.5"/><line x1="0" y1="-6" x2="0" y2="6" stroke="#94a3b8" strokeWidth="1.5"/>
    </g>);
  return (
    <g>
      <Ombre cx={cx} cy={yb + 1} rx={w * 0.6} ry={4}/>
      <rect x={cx - w / 2} y={yb - r - 28} width={w} height="26" rx="5" fill="url(#mc-bois)" stroke="#7c5a2b" strokeWidth="2"/>
      <rect x={cx - w / 2 + 4} y={yb - r - 24} width={w - 8} height="6" rx="2" fill="#fff" opacity="0.45"/>
      {roue(cx - w / 2 + 14)}{roue(cx + w / 2 - 14)}
    </g>);
}
// Globe terrestre dessiné (océans, continents stylisés, halo d'atmosphère) ; r = rayon du globe en px.
export function GlobeTerre({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.18} fill="#bae6fd" opacity="0.5"/>
      <circle cx={cx} cy={cy} r={r} fill="url(#mc-terre)" stroke="#075985" strokeWidth="1.5"/>
      <g fill="#4ade80" opacity="0.9"><path d={`M${cx - r * 0.5} ${cy - r * 0.3} q${r * 0.3} ${-r * 0.35} ${r * 0.55} ${-r * 0.05} q${-r * 0.1} ${r * 0.35} ${-r * 0.35} ${r * 0.4} q${-r * 0.2} ${-r * 0.05} ${-r * 0.2} ${-r * 0.35}Z`}/>
        <path d={`M${cx + r * 0.15} ${cy + r * 0.2} q${r * 0.35} ${-r * 0.1} ${r * 0.45} ${r * 0.15} q${-r * 0.1} ${r * 0.3} ${-r * 0.35} ${r * 0.3} q${-r * 0.2} ${-r * 0.15} ${-r * 0.1} ${-r * 0.45}Z`}/></g>
    </g>);
}
