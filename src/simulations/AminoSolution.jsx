// Douze molécules d'acide α-aminé en solution : leurs groupes perdent ou gagnent H⁺ quand le pH change.
const PLACE = [5, 11, 2, 8, 0, 9, 3, 6, 10, 1, 7, 4];            // ordre dans lequel les molécules changent de forme
const FOND = { cat: '#dbeafe', zw: '#dcfce7', an: '#ffedd5' }, BORD = { cat: '#1d4ed8', zw: '#15803d', an: '#c2410c' };

export default function AminoSolution({ fr }) {
  const an = Math.round(fr[2] * 12), cat = Math.min(12 - an, Math.round(fr[0] * 12));
  return (
    <svg className="sans-zoom" viewBox="0 0 360 232" style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto' }} role="img"
      aria-label={`Sur douze molécules en solution : ${cat} cations, ${12 - cat - an} zwitterions, ${an} anions`}>
      <style>{`
        @keyframes aaf { 0% { transform: translate(0,0) rotate(-2deg); } 50% { transform: translate(2px,-3px) rotate(2deg); } 100% { transform: translate(0,0) rotate(-2deg); } }
        @keyframes aap { from { transform: scale(1.22); } to { transform: scale(1); } }
        .aam { animation: aaf 3.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .aac { animation: aap .45s ease-out; transform-box: fill-box; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .aam, .aac { animation: none; } }
      `}</style>
      <rect x="1" y="1" width="358" height="230" rx="14" fill="#f0f9ff" stroke="#bae6fd" strokeWidth="2"/>
      {PLACE.map((rang, i) => {
        const f = rang < cat ? 'cat' : rang >= 12 - an ? 'an' : 'zw';
        const x = 8 + (i % 3) * 117 + (Math.floor(i / 3) % 2 ? 5 : 0), y = 14 + Math.floor(i / 3) * 55;
        return (
          <g key={i} className="aam" style={{ animationDelay: `${-0.37 * i}s` }}>
            <g key={f} className="aac">
              <rect x={x} y={y} width="108" height="36" rx="18" fill={FOND[f]} stroke={BORD[f]} strokeWidth="2"/>
              <text x={x + 28} y={y + 23} fontSize="14" fontWeight="700" textAnchor="middle" fill={f === 'an' ? '#334155' : '#1d4ed8'}>{f === 'an' ? 'H₂N' : 'H₃N⁺'}</text>
              <line x1={x + 49} y1={y + 18} x2={x + 61} y2={y + 18} stroke="#475569" strokeWidth="2.5"/>
              <text x={x + 83} y={y + 23} fontSize="14" fontWeight="700" textAnchor="middle" fill={f === 'cat' ? '#334155' : '#c2410c'}>{f === 'cat' ? 'COOH' : 'COO⁻'}</text>
            </g>
          </g>);
      })}
    </svg>);
}
