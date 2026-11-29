// Schéma de la liaison hydrogène entre molécules d'alcool (R–O–H) : le H d'une molécule est attiré par l'O de sa voisine.
// Quatre molécules en chaîne ; le nombre de liaisons hydrogène dessinées (0 à 3) suit la part de O–H liés réglée par l'élève.
const ROUGE = '#dc2626', GRIS = '#475569', ORANGE = '#d97706';
export function SchemaLiaisonH({ x }) {
  const m = Math.round(Math.max(0, Math.min(1, x)) * 3);
  const mols = [0, 1, 2, 3].map(i => {
    const ox = 34 + i * 82, oy = 56, lie = i < m, dh = lie ? 36 : 30;
    return { i, ox, oy, lie, hx: ox + dh, hy: oy };
  });
  return (
    <svg viewBox="0 0 350 150" width="100%" style={{ maxWidth: 380, display: 'block', margin: '0 auto' }} role="img"
      aria-label={`Quatre molécules d’alcool R–O–H en chaîne ; ${m} liaison${m > 1 ? 's' : ''} hydrogène (pointillés orange) entre le H d’une molécule et l’O de la suivante.`}>
      {mols.map(({ i, ox, oy, lie, hx, hy }) => (
        <g key={i}>
          <line x1={ox} y1={oy} x2={ox - 12} y2={oy + 38} stroke={GRIS} strokeWidth="3"/>
          <circle cx={ox - 12} cy={oy + 42} r="13" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.5"/>
          <text x={ox - 12} y={oy + 47} textAnchor="middle" fontSize="14" fontWeight="700" fill={GRIS}>R</text>
          <line x1={ox} y1={oy} x2={hx} y2={hy} stroke={lie ? ORANGE : '#0f172a'} strokeWidth="3"/>
          <circle cx={ox} cy={oy} r="13" fill={ROUGE} stroke="#7f1d1d" strokeWidth="1.5"/>
          <text x={ox} y={oy + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">O</text>
          <circle cx={hx} cy={hy} r="8" fill="#fff" stroke="#0f172a" strokeWidth="1.5"/>
          <text x={hx} y={hy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">H</text>
          {lie && <line x1={hx + 9} y1={hy} x2={ox + 82 - 14} y2={hy} stroke={ORANGE} strokeWidth="2.5" strokeDasharray="5 4"/>}
          {!lie && <text x={hx + 2} y={hy - 14} textAnchor="middle" fontSize="12.5" fill="#0f172a">libre</text>}
          {lie && <text x={hx + 22} y={hy - 14} textAnchor="middle" fontSize="12.5" fill={ORANGE} fontWeight="700">lié</text>}
        </g>))}
      <text x="175" y="142" textAnchor="middle" fontSize="12.5" fill="#334155">pointillés orange : liaison hydrogène (H attiré par l’O voisin)</text>
    </svg>);
}
