// Le montage de chauffage : ballon sur chauffe-ballon, thermomètre, bulles pendant l'ébullition et niveau qui baisse.
export default function ChauffeVivant({ T, lue, chauffe, bout, avance, sel }) {
  const niveau = 148 - 62 * (1 - 0.4 * avance);          // surface du liquide
  const haut = Math.max(0, Math.min(1, (T - 0) / 120));
  return (
    <div style={{ maxWidth: 360, margin: '4px auto' }}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .cv-b { animation: cv-b .8s linear infinite; }
          .cv-v { animation: cv-v 1.6s ease-out infinite; }
          .cv-f { animation: cv-f .5s ease-in-out infinite alternate; }
          @keyframes cv-b { from { transform: translateY(0); opacity: .2 } 20% { opacity: 1 } to { transform: translateY(-48px); opacity: .9 } }
          @keyframes cv-v { from { transform: translateY(0); opacity: .8 } to { transform: translateY(-34px); opacity: 0 } }
          @keyframes cv-f { from { opacity: .6 } to { opacity: 1 } }
        }`}</style>
      <svg className="sans-zoom" viewBox="0 0 300 220" width="100%" role="img" aria-label={`Ballon chauffé avec thermomètre : ${lue} degrés${bout ? ', le liquide bout' : ''}`} style={{ display: 'block' }}>
        <defs><clipPath id="cv-ballon"><path d="M128 40 V76 C96 86 88 112 92 132 C98 160 122 170 150 170 C178 170 202 160 208 132 C212 112 204 86 172 76 V40 Z" /></clipPath></defs>
        <g clipPath="url(#cv-ballon)">
          <rect x="80" y={niveau} width="140" height={180 - niveau} fill={sel ? '#bfe3d8' : '#bae6fd'} />
          {bout && [112, 128, 141, 156, 170, 186].map((x, i) => <circle key={x} className="cv-b" cx={x} cy={162 - (i % 2) * 5} r={3 + (i % 3)} fill="#fff" stroke="#0284c7" strokeWidth="1" style={{ animationDelay: `${-i * 0.14}s` }} />)}
        </g>
        <path d="M128 40 V76 C96 86 88 112 92 132 C98 160 122 170 150 170 C178 170 202 160 208 132 C212 112 204 86 172 76 V40" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        {bout && [138, 150, 162].map((x, i) => <path key={x} className="cv-v" d={`M${x} 36 q-6 -7 0 -13 t0 -13`} fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: `${-i * 0.5}s` }} />)}
        {/* thermomètre */}
        <rect x="145" y="8" width="10" height="138" rx="5" fill="#fff" stroke="#475569" strokeWidth="1.5" />
        <circle cx="150" cy="148" r="9" fill="#dc2626" stroke="#475569" strokeWidth="1.5" />
        <rect x="148" y={142 - haut * 126} width="4" height={haut * 126 + 4} fill="#dc2626" />
        <line x1="156" y1="28" x2="206" y2="28" stroke="#94a3b8" />
        <rect x="206" y="12" width="90" height="32" rx="8" fill="#fff7ed" stroke="#fdba74" />
        <text x="251" y="34" textAnchor="middle" fontSize="17" fontWeight="800" fill="#9a3412">{lue} °C</text>
        {/* chauffe-ballon */}
        <rect x="78" y="172" width="144" height="34" rx="10" fill="#334155" />
        <circle cx="98" cy="189" r="6" fill={chauffe ? '#f97316' : '#94a3b8'} />
        {chauffe && [126, 150, 174].map((x, i) => <path key={x} className="cv-f" d={`M${x} 184 q-5 -6 0 -10 q5 4 0 10`} fill="#fb923c" style={{ animationDelay: `${i * 0.15}s` }} />)}
      </svg>
    </div>
  );
}
