// Schémas des cartes « À retenir » de la série « Apprendre Arduino sans carte » (viewBox 300 de large, textes ≥ 12,5).
const T = { fontFamily: 'system-ui, sans-serif' };
const svgP = (h, label, children) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '6px auto', ...T }}>{children}</svg>);
const Broche = ({ x, y, c = '#d4a017' }) => <g><rect x={x - 6} y={y - 6} width={12} height={12} rx={1.5} fill="#111827"/><rect x={x - 2.5} y={y - 2.5} width={5} height={5} fill={c}/></g>;

// 1. Les broches de la carte
export function SvgBrochesCarte() {
  const L = [['#fde68a', 'ALIMENTATION', '5V · GND', 'alimentent le montage', '5 V et 0 V', '#b45309'],
    ['#bfdbfe', 'ANALOGIQUES', 'A0 à A5', 'mesurent une tension', 'N de 0 à 1 023', '#1d4ed8'],
    ['#bbf7d0', 'NUMÉRIQUES', '0 à 13', 'deux états seulement', '0 V ou 5 V', '#15803d']];
  return svgP(196, 'Trois familles de broches sur la carte : alimentation 5 V et GND, entrées analogiques A0 à A5 qui mesurent une tension, broches numériques 0 à 13 qui valent 0 ou 5 V.', <>
    <rect x={4} y={4} width={292} height={188} rx={12} fill="#0b8f9a"/>
    {L.map(([c, t, b, d1, d2, cc], i) => { const y = 12 + i * 60; return (
      <g key={t}>
        <rect x={12} y={y} width={276} height={52} rx={9} fill="white" opacity={0.97}/>
        <rect x={12} y={y} width={112} height={52} rx={9} fill={c}/>
        <text x={68} y={y + 21} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#0f172a">{t}</text>
        <Broche x={26} y={y + 37}/>
        <text x={74} y={y + 42} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0f172a">{b}</text>
        <text x={134} y={y + 21} fontSize={13} fill="#334155">{d1}</text>
        <text x={134} y={y + 41} fontSize={13.5} fontWeight={800} fill={cc}>{d2}</text>
      </g>); })}
  </>);
}

// 2. La plaque d'essai
export function SvgPlaqueCarte() {
  const cx = i => 52 + i * 34, ys = [26, 46], yh = [78, 96, 114, 132, 150], yb = [180, 198, 216, 234, 252];
  return svgP(286, 'Plaque d’essai : les cinq trous d’une colonne sont reliés, les rails sont reliés sur toute la longueur, la coupure centrale sépare le haut et le bas.', <>
    <rect x={14} y={8} width={272} height={262} rx={10} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5}/>
    <rect x={40} y={ys[0] - 9} width={226} height={18} rx={8} fill="#fca5a5" opacity={0.55}/>
    <rect x={cx(2) - 11} y={yh[0] - 11} width={22} height={yh[4] - yh[0] + 22} rx={9} fill="#38bdf8" opacity={0.4}/>
    <rect x={22} y={162} width={256} height={8} rx={3} fill="#e2e8f0"/>
    {[0, 1, 2, 3, 4, 5].map(i => <g key={i}>
      {ys.map(y => <rect key={y} x={cx(i) - 3.8} y={y - 3.8} width={7.6} height={7.6} rx={1.6} fill="#64748b"/>)}
      {[...yh, ...yb].map(y => <rect key={y} x={cx(i) - 3.8} y={y - 3.8} width={7.6} height={7.6} rx={1.6} fill={i === 2 && yh.includes(y) ? '#0284c7' : '#64748b'}/>)}
    </g>)}
    <text x={30} y={ys[0] + 5} textAnchor="middle" fontSize={16} fontWeight={800} fill="#dc2626">+</text>
    <text x={30} y={ys[1] + 5} textAnchor="middle" fontSize={16} fontWeight={800} fill="#2563eb">−</text>
    <text x={150} y={66} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#b91c1c">rail : relié sur toute la longueur</text>
    <path d={`M ${cx(2) + 14} 114 L ${cx(3) + 8} 114`} stroke="#0369a1" strokeWidth={2} markerEnd="url(#asc-fl)"/>
    <text x={cx(3) + 12} y={110} fontSize={13} fontWeight={700} fill="#0369a1">5 trous d’une</text>
    <text x={cx(3) + 12} y={127} fontSize={13} fontWeight={700} fill="#0369a1">colonne : reliés</text>
    <text x={150} y={265} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#475569">coupure centrale : haut et bas séparés</text>
    <path d="M 150 252 L 150 172" stroke="#475569" strokeWidth={1.6} strokeDasharray="3 3"/>
    <defs><marker id="asc-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#0369a1"/></marker></defs>
  </>);
}

// 3. LED et résistance en série
export function SvgLedCarte() {
  return svgP(186, 'Boucle du courant : broche 8, résistance, LED avec sa patte longue du côté de la broche, retour à GND.', <>
    <defs><marker id="asc-i" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ea580c"/></marker></defs>
    <rect x={8} y={30} width={56} height={110} rx={9} fill="#0b8f9a"/>
    <Broche x={52} y={56}/><Broche x={52} y={118}/>
    <text x={27} y={61} textAnchor="middle" fontSize={13} fontWeight={800} fill="white">8</text>
    <text x={27} y={123} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="white">GND</text>
    <path d="M 58 56 L 88 56" stroke="#eab308" strokeWidth={4}/>
    <rect x={88} y={48} width={44} height={16} rx={7} fill="#e8cfa0" stroke="#a16207"/>
    {[0, 1, 2].map(i => <rect key={i} x={96 + i * 9} y={48.5} width={4} height={15} fill={['#dc2626', '#dc2626', '#7c2d12'][i]}/>)}
    <text x={110} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">220 Ω</text>
    <path d="M 132 56 L 168 56 L 168 72" stroke="#94a3b8" strokeWidth={2.5} fill="none"/>
    <path d="M 158 86 L 158 76 A 10 10 0 0 1 178 76 L 178 86 Z" fill="#ef4444" stroke="#7f1d1d"/>
    <text x={190} y={68} fontSize={12.5} fontWeight={800} fill="#b91c1c">patte longue (+)</text>
    <path d="M 168 88 L 168 118 L 58 118" stroke="#1f2937" strokeWidth={3.5} fill="none"/>
    <text x={190} y={106} fontSize={12.5} fontWeight={700} fill="#334155">vers GND (−)</text>
    <path d="M 66 46 L 84 46" stroke="#ea580c" strokeWidth={2.4} markerEnd="url(#asc-i)"/>
    <path d="M 128 128 L 98 128" stroke="#ea580c" strokeWidth={2.4} markerEnd="url(#asc-i)"/>
    <text x={150} y={160} textAnchor="middle" fontSize={12.5} fill="#7c2d12">la résistance limite le courant</text>
    <text x={150} y={177} textAnchor="middle" fontSize={12.5} fill="#7c2d12">(sans elle : plus de 40 mA)</text>
  </>);
}

// 4. Le pont diviseur vers A0
export function SvgPontCarte() {
  return svgP(232, 'Pont diviseur : thermistance entre 5 V et A0, résistance de 10 kilo-ohms entre A0 et GND ; quand la thermistance chauffe, la tension de A0 et le nombre N augmentent.', <>
    <text x={70} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#b91c1c">5 V</text>
    <path d="M 70 26 L 70 48" stroke="#dc2626" strokeWidth={3}/>
    <rect x={56} y={48} width={28} height={50} rx={6} fill="#dbeafe" stroke="#1d4ed8" strokeWidth={1.6}/>
    <text x={70} y={78} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#1e3a8a">CTN</text>
    <path d="M 70 98 L 70 134" stroke="#475569" strokeWidth={3}/>
    <circle cx={70} cy={116} r={5} fill="#16a34a"/>
    <path d="M 75 116 L 138 116" stroke="#16a34a" strokeWidth={3}/>
    <rect x={138} y={104} width={40} height={24} rx={6} fill="#dcfce7" stroke="#16a34a"/>
    <text x={158} y={121} textAnchor="middle" fontSize={13} fontWeight={800} fill="#14532d">A0</text>
    <rect x={56} y={134} width={28} height={50} rx={6} fill="#fef3c7" stroke="#a16207" strokeWidth={1.6}/>
    <text x={70} y={163} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#713f12">10 kΩ</text>
    <path d="M 70 184 L 70 204" stroke="#1f2937" strokeWidth={3}/>
    <text x={70} y={222} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1f2937">GND (0 V)</text>
    <text x={196} y={36} fontSize={13} fontWeight={700} fill="#c2410c">plus chaud :</text>
    <text x={196} y={56} fontSize={13} fill="#334155">R de la CTN ↓</text>
    <text x={196} y={76} fontSize={13} fill="#334155">tension de A0 ↑</text>
    <text x={196} y={96} fontSize={13} fill="#334155">nombre N ↑</text>
    <text x={196} y={160} fontSize={12.5} fill="#334155">la carte lit A0 :</text>
    <text x={196} y={178} fontSize={12.5} fill="#334155">tension 0 à 5 V</text>
    <text x={196} y={196} fontSize={12.5} fill="#334155">→ N de 0 à 1 023</text>
  </>);
}

// 5. Court-circuit 5 V – GND
export function SvgCourtCarte() {
  return svgP(196, 'Un fil entre 5 V et GND : court-circuit ; le fusible de la carte coupe, la LED ON s’éteint et l’ordinateur ne voit plus la carte.', <>
    <rect x={12} y={20} width={120} height={120} rx={10} fill="#0b8f9a"/>
    <Broche x={44} y={118}/><Broche x={96} y={118}/>
    <text x={44} y={103} textAnchor="middle" fontSize={13} fontWeight={800} fill="white">5V</text>
    <text x={96} y={103} textAnchor="middle" fontSize={13} fontWeight={800} fill="white">GND</text>
    <rect x={98} y={36} width={16} height={9} rx={2} fill="#14532d"/>
    <text x={106} y={62} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="white">ON</text>
    <text x={58} y={46} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="white">éteinte</text>
    <path d="M 44 124 C 44 176 96 176 96 124" fill="none" stroke="#f97316" strokeWidth={5}/>
    <path d="M 60 150 L 80 170 M 80 150 L 60 170" stroke="#dc2626" strokeWidth={4}/>
    <text x={70} y={190} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#b91c1c">fil 5V – GND</text>
    <rect x={160} y={40} width={128} height={82} rx={8} fill="#0f172a"/>
    <rect x={160} y={40} width={128} height={18} rx={6} fill="#1e293b"/>
    <text x={224} y={80} textAnchor="middle" fontSize={12.5} fill="#fca5a5">Port : aucun</text>
    <text x={224} y={100} textAnchor="middle" fontSize={12.5} fill="#fca5a5">carte disparue</text>
    <text x={224} y={146} textAnchor="middle" fontSize={12.5} fill="#334155">fusible : coupe tant</text>
    <text x={224} y={164} textAnchor="middle" fontSize={12.5} fill="#334155">que le fil est là</text>
  </>);
}
