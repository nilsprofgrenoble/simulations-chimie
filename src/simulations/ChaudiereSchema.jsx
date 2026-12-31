// Schéma d'une chaudière, partagé par la simulation 605 et par l'image du cours.
const t = { fontSize: 14, fill: '#0f172a', stroke: '#fff', strokeWidth: 3, paintOrder: 'stroke' };
const Txt = ({ x, y, lignes, a = 'start', gras = 0, couleur }) => (
  <text x={x} y={y} textAnchor={a} {...t} fill={couleur || t.fill}>
    {lignes.map((l, i) => <tspan key={i} x={x} dy={i ? 17 : 0} fontWeight={i < gras ? 700 : 400}>{l}</tspan>)}
  </text>);

export function ChaudiereSchema({ entree = ['eau froide'], sortie = ['eau chaude'], combustible = null, recu = null, pertes = null, vapeur = false, flamme = 1, anime = true, formule = false, label }) {
  const h = 30 + 55 * Math.max(0.15, Math.min(1, flamme));
  const flam = (cx, k, c) => <path d={`M${cx} 318 C${cx - 24 * k} 318 ${cx - 20 * k} ${318 - h * k * 0.55} ${cx} ${318 - h * k} C${cx + 8 * k} ${318 - h * k * 0.6} ${cx + 26 * k} ${318 - h * k * 0.45} ${cx + 16 * k} ${318 - 8 * k} C${cx + 12 * k} 316 ${cx + 8 * k} 318 ${cx} 318 Z`} fill={c}/>;
  return (
    <svg viewBox={`0 0 420 ${formule ? 458 : 400}`} role="img" aria-label={label || `Schéma d’une chaudière : l’eau froide entre, reçoit de l’énergie à travers une paroi métallique, et ressort en ${vapeur ? 'vapeur' : 'eau chaude'}. La combustion a lieu sous la paroi ; les fumées emportent les pertes.`} style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <style>{`@media (prefers-reduced-motion: no-preference) { .ch-fl { animation: ch-f .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom center; } @keyframes ch-f { from { transform: scale(1, .94); } to { transform: scale(.97, 1.06); } } .ch-bu { animation: ch-b 1.8s linear infinite; } @keyframes ch-b { from { transform: translateY(12px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(-38px); opacity: 0; } } }`}</style>
      <defs>
        <linearGradient id="ch-eau" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#bae6fd"/><stop offset="1" stopColor="#fecaca"/></linearGradient>
        <marker id="ch-pt" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c2410c"/></marker>
      </defs>
      {/* cheminée */}
      <rect x="188" y="14" width="34" height="62" fill="#e2e8f0" stroke="#64748b" strokeWidth="2"/>
      {pertes && <><path d="M205 62 V20" stroke="#64748b" strokeWidth="4" strokeDasharray="7 5" fill="none"/><Txt x={232} y={30} lignes={pertes} gras={1} couleur="#475569"/></>}
      {/* corps */}
      <rect x="110" y="70" width="200" height="262" rx="18" fill="#f8fafc" stroke="#475569" strokeWidth="4"/>
      {/* eau */}
      <rect x="124" y="84" width="172" height="104" rx="10" fill="url(#ch-eau)" stroke="#0369a1" strokeWidth="2"/>
      {vapeur ? <>
        <path d="M126 112 q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V95 a8 8 0 0 0 -8 -8 H134 a8 8 0 0 0 -8 8 Z" fill="#fff" opacity="0.85"/>
        {[150, 178, 210, 244, 272].map((x, i) => <circle key={x} className={anime ? 'ch-bu' : undefined} style={{ animationDelay: `${i * 0.33}s` }} cx={x} cy={165 - (i % 2) * 14} r={5 + (i % 3)} fill="#fff" stroke="#0369a1" strokeWidth="1"/>)}
        <Txt x={210} y={105} a="middle" lignes={['vapeur']} gras={1}/>
        <Txt x={210} y={142} a="middle" lignes={['eau à 100 °C']}/>
      </> : <Txt x={210} y={141} a="middle" lignes={['eau']} gras={1}/>}
      {/* tuyaux d'eau */}
      <path d="M14 168 H124" stroke="#38bdf8" strokeWidth="14" fill="none"/>
      <path d="M296 100 H406" stroke={vapeur ? '#cbd5e1' : '#f87171'} strokeWidth="14" fill="none"/>
      <path d="M52 168 H86 M344 100 H378" stroke="#0f172a" strokeWidth="2.5" fill="none"/>
      <path d="M86 162 l12 6 -12 6 z M378 94 l12 6 -12 6 z" fill="#0f172a"/>
      <Txt x={4} y={117} lignes={entree} gras={1}/>
      <Txt x={416} y={127} a="end" lignes={sortie} gras={1}/>
      {/* paroi */}
      <rect x="112" y="196" width="196" height="12" fill="#94a3b8"/>
      {recu && <><path d="M236 232 V176" stroke="#c2410c" strokeWidth="9" markerEnd="url(#ch-pt)" fill="none"/></>}
      {recu && <Txt x={320} y={212} lignes={recu} gras={1} couleur="#c2410c"/>}
      {recu && <path d="M316 208 L246 214" stroke="#c2410c" strokeWidth="1.5"/>}
      {/* foyer */}
      {combustible && <>
        <g className={anime ? 'ch-fl' : undefined}>{flam(178, 1, '#f97316')}{flam(178, 0.55, '#fde047')}</g>
        <g className={anime ? 'ch-fl' : undefined} style={{ animationDelay: '.2s' }}>{flam(242, 0.9, '#f97316')}{flam(242, 0.5, '#fde047')}</g>
        <path d="M14 322 H262" stroke="#ca8a04" strokeWidth="9" fill="none"/>
        <Txt x={4} y={354} lignes={combustible} gras={1} couleur="#854d0e"/>
      </>}
      <Txt x={4} y={232} lignes={['paroi', 'métallique']} couleur="#475569"/><path d="M70 222 L110 204" stroke="#475569" strokeWidth="1.5"/>
      {formule && <g fontSize="16" fontWeight="700" fill="#0f172a" textAnchor="middle">
        <rect x="40" y="396" width="340" height="56" rx="12" fill="#fff7ed" stroke="#fdba74"/>
        <text x="150" y="430">rendement η =</text>
        <text x="262" y="418">P reçue</text><line x1="212" x2="312" y1="424" y2="424" stroke="#0f172a" strokeWidth="1.8"/><text x="262" y="443">q × PCI</text>
      </g>}
    </svg>);
}
