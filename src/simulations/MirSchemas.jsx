// Cartes « À retenir » de la simulation 341 (miroir plan, miroir concave, situations remarquables) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', ROUGE = '#be123c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const Fl = ({ x, y0, y1, c, tr = false }) => (<g stroke={c} strokeWidth="2.6" strokeDasharray={tr ? '5 3' : undefined} fill="none" strokeLinecap="round"><line x1={x} y1={y0} x2={x} y2={y1}/><path d={`M${x - 4},${y1 + (y1 < y0 ? 7 : -7)} L${x},${y1} L${x + 4},${y1 + (y1 < y0 ? 7 : -7)}`}/></g>);
const Hach = ({ x, y, h }) => <g stroke="#94a3b8" strokeWidth="1">{Array.from({ length: Math.ceil(2 * h / 8) }, (_, k) => <line key={k} x1={x} y1={y - h + k * 8} x2={x + 7} y2={y - h + k * 8 + 7}/>)}</g>;
const arcM = (x, cy, R, h) => { const d = R - Math.sqrt(R * R - h * h); return `M${x - d},${cy - h} A${R},${R} 0 0 1 ${x - d},${cy + h}`; };

export function SvgPlanCarte() {
  return cadre('Un miroir plan donne de tout objet une image symétrique par rapport au plan du miroir ; cette image est virtuelle : les rayons réfléchis semblent provenir d’elle sans y passer.', 230,
    <g>
      <rect x="148" y="30" width="5" height="150" fill="#cbd5e1" stroke="#64748b"/><Hach x={153} y={105} h={70}/>
      <Fl x={80} y0={140} y1={90} c={NOIR}/><Fl x={221} y0={140} y1={90} c={VIOLET} tr/>
      <line x1="80" y1="90" x2="148" y2="72" stroke={ORANGE} strokeWidth="2.2"/><line x1="148" y1="72" x2="30" y2="102" stroke={ORANGE} strokeWidth="2.2"/><line x1="148" y1="72" x2="221" y2="90" stroke={VIOLET} strokeWidth="1.6" strokeDasharray="5 3"/>
      {t(80, 158, 'A', { gras: true })}{t(221, 158, 'A′', { gras: true, fill: VIOLET })}
      {t(150, 200, 'image = symétrique de l’objet : image virtuelle', { size: 12, gras: true })}{t(150, 220, 'on ne peut pas la recueillir sur un écran', { size: 11, fill: K.gris })}
    </g>);
}
export function SvgConcaveCarte() {
  return cadre('Un miroir sphérique concave est convergent : son foyer F est au milieu de CS, donc f prime vaut CS sur deux. Un rayon parallèle à l’axe passe par F, un rayon passant par F repart parallèle à l’axe, un rayon passant par C revient sur lui-même.', 240,
    <g>
      <line x1="14" x2="286" y1="112" y2="112" stroke="#94a3b8" strokeWidth="1.4"/><path d={arcM(262, 112, 150, 84)} fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round"/>
      {[['S', 262, '#334155'], ['F', 187, ORANGE], ['C', 112, VERT]].map(([n, x, c]) => <g key={n}><line x1={x} x2={x} y1={105} y2={119} stroke={c} strokeWidth="2.4"/>{t(x, 136, n, { size: 14, gras: true, fill: c })}</g>)}
      <line x1="40" y1="66" x2="262" y2="66" stroke={BLEU} strokeWidth="2.2"/><line x1="262" y1="66" x2="187" y2="112" stroke={BLEU} strokeWidth="2.2"/><line x1="187" y1="112" x2="145" y2="138" stroke={BLEU} strokeWidth="2.2" opacity="0.5"/>
      <line x1="40" y1="162" x2="262" y2="162" stroke={ORANGE} strokeWidth="2.2" opacity="0"/>
      {t(150, 192, 'F est au milieu de CS : f′ = CS / 2 = R / 2', { size: 12.5, gras: true })}{t(150, 214, 'rayons particuliers : parallèle → F ; par F → parallèle ; par C → sur lui-même', { size: 10.5, fill: K.gris })}
    </g>);
}
function Mini({ x, titre, p, ligne2 }) {
  // x : abscisse du sommet du miroir ; p : 'loin' | 'foyer' | 'pres'
  const cy = 64, xF = x - 30, xC = x - 60;
  return (<g>
    <path d={arcM(x, cy, 60, 44)} fill="none" stroke="#475569" strokeWidth="3.4" strokeLinecap="round"/><line x1={x - 74} x2={x + 6} y1={cy} y2={cy} stroke="#94a3b8"/>
    <g fill={ORANGE}><circle cx={xF} cy={cy} r="2.6"/></g>{t(xF, cy + 14, 'F', { size: 10.5, fill: ORANGE, gras: true })}{t(xC, cy + 14, 'C', { size: 10.5, fill: VERT, gras: true })}
    {p === 'loin' && <g><Fl x={x - 70} y0={cy} y1={cy - 22} c={NOIR}/><Fl x={xF - 10} y0={cy} y1={cy + 12} c={ROUGE}/></g>}
    {p === 'foyer' && <g><Fl x={xF} y0={cy} y1={cy - 22} c={NOIR}/><line x1={xF} y1={cy - 22} x2={x - 70} y2={cy - 22} stroke={ORANGE} strokeWidth="1.6"/><text x={x - 36} y={cy - 28} textAnchor="middle" fontSize="10" fill={ORANGE}>→ ∞</text></g>}
    {p === 'pres' && <g><Fl x={x - 14} y0={cy} y1={cy - 14} c={NOIR}/><Fl x={x + 14} y0={cy} y1={cy - 28} c={VIOLET} tr/></g>}
    {t(x - 30, cy + 40, titre, { size: 11, gras: true })}{t(x - 30, cy + 56, ligne2, { size: 10, fill: K.gris })}
  </g>);
}
export function SvgSituationsCarte() {
  return cadre('Trois situations à connaître pour un miroir concave : objet au-delà du foyer, l’image est réelle et renversée ; objet au foyer, l’image est à l’infini ; objet entre le foyer et le miroir, l’image est virtuelle, droite et agrandie.', 230,
    <g>
      <Mini x={78} titre="au-delà de F" p="loin" ligne2="réelle, renversée"/><Mini x={190} titre="en F" p="foyer" ligne2="à l’infini"/><Mini x={278} titre="entre F et S" p="pres" ligne2="virtuelle, droite"/>
      {t(150, 178, 'comme une lentille convergente (objet / foyer)', { size: 11.5, fill: K.gris })}{t(150, 200, 'virtuelle, droite, agrandie : le miroir de maquillage', { size: 11.5, gras: true })}
    </g>);
}

export function MirSchema({ type2: type = 'concave' }) {
  if (type === 'plan') return (
    <Cad h={190} titre="Un miroir plan avec un objet devant lui et son image à la même distance derrière">
      <g><rect x="238" y="30" width="6" height="130" fill="#cbd5e1" stroke="#64748b"/><Hach x={244} y={95} h={62}/>
        <Fl x={130} y0={140} y1={80} c={NOIR}/><Fl x={352} y0={140} y1={80} c={VIOLET} tr/>{t(130, 160, 'objet', { size: 12, gras: true })}{t(352, 160, 'image ?', { size: 12, gras: true, fill: VIOLET })}</g>
    </Cad>);
  if (type === 'champ') return (
    <Cad h={190} titre="Un observateur devant un miroir plan fixé à un mur, avec un mur derrière lui">
      <g><rect x="150" y="60" width="6" height="70" fill="#cbd5e1" stroke="#64748b"/><circle cx="260" cy="95" r="8" fill={NOIR}/>{t(260, 118, 'œil', { size: 12, gras: true })}<rect x="420" y="30" width="6" height="130" fill="#e2e8f0" stroke="#94a3b8"/>{t(423, 176, 'mur', { size: 12, fill: K.gris })}
        <line x1="260" y1="95" x2="156" y2="62" stroke={ORANGE} strokeWidth="2"/><line x1="260" y1="95" x2="156" y2="128" stroke={ORANGE} strokeWidth="2"/></g>
    </Cad>);
  return (
    <Cad h={200} titre="Un miroir sphérique concave avec son axe, son sommet S, son foyer F et son centre C">
      <g><line x1="30" x2="450" y1="100" y2="100" stroke="#94a3b8" strokeWidth="1.4"/><path d={arcM(420, 100, 260, 90)} fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round"/>
        {[['S', 420, '#334155'], ['F', 290, ORANGE], ['C', 160, VERT]].map(([n, x, c]) => <g key={n}><line x1={x} x2={x} y1={92} y2={108} stroke={c} strokeWidth="2.4"/>{t(x, 128, n, { size: 14, gras: true, fill: c })}</g>)}</g>
    </Cad>);
}
