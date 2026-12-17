// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — SCHÉMA DU MONTAGE
//  Burette (niveau qui baisse avec V), bécher (niveau qui monte, teinte calculée au volume du curseur),
//  agitateur magnétique, électrodes et appareil de mesure selon la grandeur suivie ; l'écran de l'appareil
//  affiche la valeur au curseur. Schéma de principe : proportions non respectées.
// ════════════════════════════════════════════════════════════════════════════
const TXT = '#0f172a', VERRE = '#64748b', FIN = '#94a3b8';

function Appareil({ x, y, nom, valeur }) {
  return <g data-appareil={nom}>
    <rect x={x} y={y} width={88} height={52} rx={6} fill="#e2e8f0" stroke={VERRE}/>
    <rect x={x + 6} y={y + 6} width={76} height={22} rx={3} fill="#0f2a1c"/>
    <text x={x + 44} y={y + 22} fontSize={valeur.length > 11 ? 10 : 12} textAnchor="middle" fill="#a7f3d0" fontFamily="monospace">{valeur}</text>
    <text x={x + 44} y={y + 44} fontSize="10.5" textAnchor="middle" fill={TXT}>{nom}</text>
  </g>;
}

// grandeur : 'pH' | 'E' | 'pX' | 'sigma' ; electrode : 'pt' | 'ag' ; refSigle : 'ECS', 'Ag/AgCl'…
export default function SchemaMontage({ V, Vb, Vtot0, couleur, couleurBurette, titrant, grandeur, electrode, refSigle, valeur, ionPX, iseOk = true }) {
  const calculSeul = grandeur === 'pX' && !iseOk;   // aucune électrode courante pour cet ion : pas d'électrode dessinée
  const W = 300, H = 312;
  // burette : liquide du haut (niveau) jusqu'au robinet
  const bx = 176, bHaut = 18, bBas = 168, bH = bBas - bHaut;
  const niveauBur = bHaut + 6 + Math.min(1, V / Vb) * (bH - 10);
  // bécher
  const gx = 112, dx = 236, yFond = 284, yHaut = 200;
  const remplis = Math.min(1, (Vtot0 + V) / (Vtot0 + Vb));
  const yLiq = yFond - 18 - remplis * 46;
  const ex = 150;   // électrodes
  const plonge = yFond - 22;
  const appareil = grandeur === 'pH' ? 'pH-mètre' : grandeur === 'sigma' ? 'conductimètre' : grandeur === 'E' ? 'millivoltmètre' : 'ionomètre';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 340, margin: '0 auto' }} role="img"
      aria-label={`Schéma du montage : burette de ${titrant}, bécher agité, ${appareil}${grandeur === 'E' ? ` avec électrode ${electrode === 'ag' ? 'd’argent' : 'de platine'} et électrode de référence ${refSigle}` : ''}`}>
      <defs>
        <clipPath id="mt-becher"><path d={`M${gx + 2},${yHaut} L${gx + 4},${yFond - 6} Q${gx + 4},${yFond - 1} ${gx + 10},${yFond - 1} L${dx - 10},${yFond - 1} Q${dx - 4},${yFond - 1} ${dx - 4},${yFond - 6} L${dx - 2},${yHaut} Z`}/></clipPath>
        <pattern id="mt-grains" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".55"/><circle cx="5.5" cy="5" r=".8" fill="#000" opacity=".12"/></pattern>
      </defs>
      {/* potence */}
      <rect x={262} y={10} width={5} height={282} fill="#cbd5e1"/>
      <rect x={bx + 8} y={60} width={262 - bx - 8} height={5} fill="#cbd5e1"/>
      {/* burette */}
      <rect x={bx - 6} y={bHaut} width={12} height={bH} rx={2} fill="#fff" stroke={VERRE}/>
      <rect x={bx - 5} y={niveauBur} width={10} height={bBas - niveauBur} fill={couleurBurette} opacity=".9"/>
      {[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1={bx - 6} x2={bx - 1} y1={bHaut + 6 + i * (bH - 10) / 5} y2={bHaut + 6 + i * (bH - 10) / 5} stroke={FIN}/>)}
      <rect x={bx - 9} y={bBas} width={18} height={6} rx={2} fill="#475569"/>
      <path d={`M${bx - 2},${bBas + 6} L${bx - 1},${bBas + 22} L${bx + 1},${bBas + 22} L${bx + 2},${bBas + 6} Z`} fill="#fff" stroke={VERRE}/>
      <text x={bx + 12} y={bHaut + 10} fontSize="11" fill={TXT}>burette</text>
      <text x={bx + 12} y={bHaut + 24} fontSize="11" fill={TXT} fontWeight="700">{titrant}</text>
      <text x={bx + 12} y={bHaut + 38} fontSize="10.5" fill={VERRE}>{`V = ${String(V.toFixed(1)).replace('.', ',')} mL`}</text>
      {/* bécher et solution */}
      <g clipPath="url(#mt-becher)">
        <rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill={couleur.fond}/>
        {couleur.voile && <><rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill={couleur.voile.c} opacity={couleur.voile.a}/>
          <rect x={gx} y={yLiq} width={dx - gx} height={yFond - yLiq} fill="url(#mt-grains)" opacity={couleur.voile.a}/></>}
        <rect x={gx} y={yLiq} width={dx - gx} height={2} fill="#fff" opacity=".5"/>
      </g>
      <path d={`M${gx},${yHaut - 4} L${gx + 2},${yHaut} L${gx + 4},${yFond - 6} Q${gx + 4},${yFond} ${gx + 10},${yFond} L${dx - 10},${yFond} Q${dx - 4},${yFond} ${dx - 4},${yFond - 6} L${dx - 2},${yHaut} L${dx},${yHaut - 4}`} fill="none" stroke={VERRE} strokeWidth="2"/>
      <rect x={196} y={yFond - 8} width={18} height={4} rx={2} fill="#f8fafc" stroke={VERRE}/>
      {/* agitateur */}
      <rect x={gx - 8} y={yFond + 3} width={dx - gx + 16} height={20} rx={4} fill="#cbd5e1" stroke={VERRE}/>
      <circle cx={dx - 4} cy={yFond + 13} r={5} fill="#94a3b8" stroke={VERRE}/>
      <text x={gx} y={yFond + 17} fontSize="10" fill={TXT}>agitateur magnétique</text>
      {/* électrodes */}
      {grandeur === 'pH' && <g data-electrode-schema="verre">
        <rect x={ex - 6} y={150} width={12} height={plonge - 150 - 8} rx={3} fill="#f1f5f9" stroke={VERRE}/>
        <circle cx={ex} cy={plonge - 4} r={7} fill="#e0f2fe" stroke={VERRE}/>
        <text x={ex - 10} y={146} fontSize="10" textAnchor="end" fill={TXT}>électrode combinée</text>
      </g>}
      {grandeur === 'sigma' && <g data-electrode-schema="cellule">
        <rect x={ex - 8} y={150} width={16} height={plonge - 150} rx={3} fill="#f1f5f9" stroke={VERRE}/>
        <rect x={ex - 5} y={plonge - 14} width={2.5} height={11} fill="#1f2937"/><rect x={ex + 2.5} y={plonge - 14} width={2.5} height={11} fill="#1f2937"/>
        <text x={ex - 10} y={146} fontSize="10" textAnchor="end" fill={TXT}>cellule de conductimétrie</text>
      </g>}
      {(grandeur === 'E' || (grandeur === 'pX' && !calculSeul)) && <g data-electrode-schema="deux">
        <rect x={ex - 22} y={150} width={11} height={plonge - 150 - 4} rx={3} fill="#fef9c3" stroke={VERRE}/>
        <text x={ex - 24} y={146} fontSize="10" textAnchor="end" fill={TXT}>{grandeur === 'E' ? `référence ${refSigle}` : 'électrode de référence'}</text>
        {grandeur === 'E' ? <>
          <rect x={ex + 2} y={150} width={7} height={plonge - 150 - 14} rx={2} fill="#f1f5f9" stroke={VERRE}/>
          <rect x={ex + 3.5} y={plonge - 14} width={4} height={10} fill={electrode === 'ag' ? '#c0c0c0' : '#d4d4d8'} stroke="#52525b"/>
          <text x={ex - 24} y={134} fontSize="10" textAnchor="end" fill={TXT}>{electrode === 'ag' ? 'électrode d’argent' : 'électrode de platine'}</text>
          <line x1={ex - 22} y1={131} x2={ex + 5} y2={150} stroke={FIN}/>
        </> : <>
          <rect x={ex + 1} y={150} width={10} height={plonge - 150 - 4} rx={3} fill="#ede9fe" stroke={VERRE}/>
          <text x={ex - 24} y={134} fontSize="10" textAnchor="end" fill={TXT}>{`électrode sélective ${ionPX || ''}`}</text>
          <line x1={ex - 22} y1={131} x2={ex + 6} y2={150} stroke={FIN}/>
        </>}
      </g>}
      {/* fil et appareil */}
      {calculSeul ? <g data-calcul-seul="1">
        <rect x={8} y={60} width={96} height={60} rx={6} fill="#fffbeb" stroke="#d97706" strokeDasharray="4 3"/>
        <text x={56} y={80} fontSize="11.5" textAnchor="middle" fill="#92400e" fontFamily="monospace">{valeur}</text>
        <text x={56} y={96} fontSize="9.5" textAnchor="middle" fill="#92400e">calculé, pas mesuré :</text>
        <text x={56} y={109} fontSize="9.5" textAnchor="middle" fill="#92400e">{`pas d’électrode pour ${ionPX}`}</text>
      </g> : <>
        <path d={`M${ex},150 C ${ex},118 ${60},126 ${52},112`} fill="none" stroke="#334155" strokeWidth="1.6"/>
        <Appareil x={8} y={60} nom={appareil} valeur={valeur}/>
      </>}
    </svg>);
}
