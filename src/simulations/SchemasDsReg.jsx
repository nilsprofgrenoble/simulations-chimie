// Schémas des exercices dsr- (préparation à un contrôle de régulation). viewBox de 480 : texte ≥ 16 pour rester lisible à 390 px.
const E = '#0f172a', G = '#475569';
const t = { fill: E, fontSize: 17, fontWeight: 600, textAnchor: 'middle' };
const Cadre = ({ label, h, children }) => <svg viewBox={`0 0 480 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 480, margin: '0 auto', display: 'block' }}>{children}</svg>;
const Boite = ({ x, y, w, h = 56, l1, l2 }) => <g><rect x={x} y={y} width={w} height={h} rx="7" fill="#f8fafc" stroke={E} strokeWidth="2.2"/><text x={x + w / 2} y={y + h / 2 + (l2 ? -5 : 6)} {...t}>{l1}</text>{l2 && <text x={x + w / 2} y={y + h / 2 + 17} {...t} fontWeight="400" fontSize="16">{l2}</text>}</g>;
const Fil = ({ d }) => <path d={d} fill="none" stroke={E} strokeWidth="2.4" strokeLinejoin="round"/>;

// Courbe d'étalonnage U(d) d'un capteur de distance : c'est le document à exploiter.
const PTS = [[10, 3], [15, 2.1], [20, 1.6], [30, 1.1], [40, 0.8], [50, 0.62], [60, 0.5]];
const X = d => 56 + (d - 10) * 8, Y = u => 260 - u * 74;
function Courbe() {
  return <Cadre label="Courbe d’étalonnage : la tension U diminue vite puis de plus en plus lentement quand la distance d augmente de 10 à 60 cm" h={312}>
    {[0, 0.5, 1, 1.5, 2, 2.5, 3].map(u => <g key={u}><line x1={X(10)} y1={Y(u)} x2={X(60)} y2={Y(u)} stroke="#cbd5e1" strokeWidth="1.1"/><text x={48} y={Y(u) + 6} {...t} textAnchor="end" fontSize="16">{u.toLocaleString('fr-FR')}</text></g>)}
    {[10, 20, 30, 40, 50, 60].map(d => <g key={d}><line x1={X(d)} y1={Y(3)} x2={X(d)} y2={Y(0)} stroke="#cbd5e1" strokeWidth="1.1"/><text x={X(d)} y={282} {...t} fontSize="16">{d}</text></g>)}
    <polyline points={PTS.map(([d, u]) => `${X(d)},${Y(u)}`).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth="3" strokeLinejoin="round"/>
    {PTS.map(([d, u]) => <circle key={d} cx={X(d)} cy={Y(u)} r="4.5" fill="#1d4ed8"/>)}
    <text x={72} y={24} {...t} textAnchor="start">U (V)</text><text x={X(60)} y={306} {...t} textAnchor="end">d (cm)</text>
  </Cadre>;
}

const Chaine = () => <Cadre label="Chaîne de mesure : capteur, carte Arduino, affichage sur l’ordinateur" h={100}>
  <Boite x={8} y={22} w={120} l1="capteur" l2="de lumière"/><Fil d="M128 50H180"/><text x={154} y={40} {...t}>U</text>
  <Boite x={180} y={22} w={130} l1="carte" l2="Arduino"/><Fil d="M310 50H352"/><Boite x={352} y={22} w={120} l1="moniteur" l2="série"/>
</Cadre>;

const Relais = () => <Cadre label="Carte Arduino reliée à la bobine d’un relais ; le contact du relais, entre COM et NO, est dans le circuit du ventilateur ; la borne NC reste libre" h={220}>
  <Boite x={8} y={80} w={116} l1="carte" l2="Arduino"/><Fil d="M124 96H180M124 122H180"/>
  <rect x={180} y={40} width={150} height={150} rx="8" fill="#f8fafc" stroke={E} strokeWidth="2.2"/><text x={255} y={32} {...t}>relais</text>
  <rect x={180} y={92} width={28} height={36} fill="white" stroke={E} strokeWidth="2.2"/><text x={216} y={172} {...t} textAnchor="start" fontSize="16">bobine</text>
  {[[78, 'NC'], [110, 'NO'], [150, 'COM']].map(([y, n]) => <g key={n}><circle cx={296} cy={y} r="5" fill="white" stroke={E} strokeWidth="2.2"/><text x={272} y={y + 6} {...t} textAnchor="end" fontSize="16">{n}</text></g>)}
  <Fil d="M301 110H356V84M301 150H356V188H440V84H388"/>
  <Boite x={340} y={30} w={72} h={54} l1="M" l2="12 V"/><Fil d="M412 56H440V84"/>
</Cadre>;

const Moteur = () => <Cadre label="Carte Arduino dont les sorties 4, 5, 6 et 7 commandent les quatre bobines d’un moteur pas à pas" h={172}>
  <Boite x={8} y={46} w={116} h={80} l1="carte" l2="Arduino"/>
  {[4, 5, 6, 7].map((n, i) => <g key={n}><Fil d={`M124 ${56 + i * 20}H196`}/><text x={150} y={52 + i * 20} {...t} fontSize="16">{n}</text></g>)}
  <Boite x={196} y={46} w={108} h={80} l1="étage de" l2="puissance"/><Fil d="M304 86H346"/>
  <circle cx={406} cy={86} r={60} fill="#f8fafc" stroke={E} strokeWidth="2.4"/><circle cx={406} cy={86} r={22} fill="white" stroke={G} strokeWidth="2.2"/>
  {[[406, 40], [452, 86], [406, 132], [360, 86]].map(([cx, cy], i) => <rect key={i} x={cx - 10} y={cy - 10} width={20} height={20} fill="#fde68a" stroke={E} strokeWidth="2"/>)}
  <text x={406} y={168} {...t} fontSize="16">moteur</text>
</Cadre>;

const Reducteur = () => <Cadre label="Moteur pas à pas, réducteur à engrenages puis axe de sortie" h={120}>
  <Boite x={8} y={34} w={130} l1="moteur" l2="pas à pas"/><Fil d="M138 62H182"/><text x={160} y={24} {...t} fontSize="16">rotor</text>
  <Boite x={182} y={34} w={130} l1="réducteur" l2="à engrenages"/><Fil d="M312 62H360"/><text x={338} y={24} {...t} fontSize="16">axe</text>
  <circle cx={414} cy={62} r={50} fill="#f8fafc" stroke={E} strokeWidth="2.4"/><path d="M414 12V112M364 62H464" stroke={G} strokeWidth="2"/><circle cx={414} cy={62} r={8} fill={E}/>
</Cadre>;

export const DESSINS_DSREG = { dsrCourbe: Courbe, dsrChaine: Chaine, dsrRelais: Relais, dsrMoteur: Moteur, dsrReducteur: Reducteur };
