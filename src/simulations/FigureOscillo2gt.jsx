// Figure de l'exercice REA « Signal sonore : période et fréquence (2GT) » : un oscillogramme périodique où N motifs consécutifs durent Δt.
// Schéma sans graduation : il aide à voir que la période est la durée d'UN motif, pas celle de tous les motifs comptés.
const ENCRE = '#0f172a', COURBE = '#1d6fb8', MOTIF = '#e07b1f';
export function FigureOscillo2gt({ N, duree }) {
  const W = 320, H = 150, x0 = 24, x1 = 296, y0 = 62, amp = 34, L = (x1 - x0) / N;
  const pts = Array.from({ length: N * 24 + 1 }, (_, i) => { const x = x0 + (i / 24) * L; return [x, y0 - amp * Math.sin(2 * Math.PI * i / 24)]; });
  const trace = a => a.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const premier = pts.slice(0, 25);
  return (
    <figure style={{ margin: '8px 0', maxWidth: 340 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Oscillogramme : ${N} motifs identiques consécutifs durent ${duree}`} style={{ width: '100%', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8 }}>
        {Array.from({ length: 9 }, (_, i) => <line key={'v' + i} x1={x0 + i * (x1 - x0) / 8} y1="8" x2={x0 + i * (x1 - x0) / 8} y2="112" stroke="#e2e8f0"/>)}
        {Array.from({ length: 5 }, (_, i) => <line key={'h' + i} x1={x0} y1={8 + i * 26} x2={x1} y2={8 + i * 26} stroke="#e2e8f0"/>)}
        <path d={trace(pts)} fill="none" stroke={COURBE} strokeWidth="2.4" strokeLinejoin="round"/>
        <path d={trace(premier)} fill="none" stroke={MOTIF} strokeWidth="3.4" strokeLinejoin="round"/>
        <text x={x0 + L / 2} y="122" fontSize="11.5" textAnchor="middle" fill={MOTIF} fontWeight="700">1 motif</text>
        <path d={`M${x0} 132 H${x1} M${x0 + 7} 127 L${x0} 132 L${x0 + 7} 137 M${x1 - 7} 127 L${x1} 132 L${x1 - 7} 137`} fill="none" stroke={ENCRE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        <text x={(x0 + x1) / 2} y="146" fontSize="12.5" textAnchor="middle" fill={ENCRE} fontWeight="700">{N} motifs : {duree}</text>
      </svg>
      <figcaption style={{ fontSize: 12.5, color: '#475569' }}>Oscillogramme d’une note : le motif en orange se répète à l’identique.</figcaption>
    </figure>);
}
