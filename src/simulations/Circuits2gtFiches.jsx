// Cartes « À retenir » de la simulation « Circuits électriques : intensité et tension » (sim 68, 2GT) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";

const ENCRE = '#0f172a', ROUGE = '#c2410c', BLEU = '#0369a1', VIOLET = '#7b2d8e';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = (x, y, t, c = ENCRE, s = 15, a = 'middle') => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{t}</text>;
const Fil = ({ d }) => <path d={d} fill="none" stroke={ENCRE} strokeWidth="2.6" strokeLinejoin="round"/>;
const Lampe = ({ x, y, r = 14, on = true }) => <g><circle cx={x} cy={y} r={r} fill={on ? '#fde68a' : '#fff'} stroke={ENCRE} strokeWidth="2.6"/><path d={`M${x - r * 0.7},${y - r * 0.7} l${r * 1.4},${r * 1.4} m0,${-r * 1.4} l${-r * 1.4},${r * 1.4}`} stroke={ENCRE} strokeWidth="2.2"/></g>;
const Gen = ({ x, y }) => <g><circle cx={x} cy={y} r="15" fill="#fff" stroke={ENCRE} strokeWidth="2.6"/>{T(x, y + 5.5, 'G')}{T(x - 14, y - 18, '+', '#b91c1c', 17)}{T(x - 14, y + 31, '−', ENCRE, 17)}</g>;
const App = ({ x, y, l, c }) => <g><circle cx={x} cy={y} r="14" fill="#fff" stroke={c} strokeWidth="2.8"/>{T(x, y + 5.5, l, c)}</g>;
const P = ({ x, y, s, c = ROUGE }) => { const [u, v] = { d: [1, 0], g: [-1, 0], h: [0, -1], b: [0, 1] }[s]; return <path d={`M${x + u * 8},${y + v * 8} L${x - u * 6 - v * 7},${y - v * 6 + u * 7} L${x - u * 6 + v * 7},${y - v * 6 - u * 7} Z`} fill={c}/>; };
const FU = ({ x, y1, y2, n, dx = 9, a = 'start' }) => <g><line x1={x} x2={x} y1={y1} y2={y2 + 6} stroke={BLEU} strokeWidth="2.8"/><P x={x} y={y2 + 5} s="h" c={BLEU}/>{T(x + dx, (y1 + y2) / 2 + 5, n, BLEU, 15, a)}</g>;
const UG = <>U<tspan fontSize="11" dy="3">G</tspan></>;
const ug = <msub><mi>U</mi><mi>G</mi></msub>, u = n => <msub><mi>U</mi><mn>{n}</mn></msub>, i = n => <msub><mi>I</mi><mn>{n}</mn></msub>;

export const CarteBoucle = () => <>
  <Svg h={150} label="Un générateur et une lampe dans une boucle fermée : le courant sort par la borne plus et revient par la borne moins.">
    <Fil d="M80,30 H240 V120 H80 Z"/><Gen x={80} y={75}/><Lampe x={240} y={75} r={16}/><P x={160} y={30} s="d"/><P x={160} y={120} s="g"/>{T(160, 82, 'boucle fermée', ROUGE)}
  </Svg>
  <ul style={ul}><li>Le courant ne circule que si la boucle est <strong>fermée</strong>.</li><li>Hors du générateur, il va de la borne <strong>+</strong> vers la borne <strong>−</strong>.</li></ul></>;
export const CarteAmpere = () => <>
  <Svg h={150} label="Deux lampes en série et un ampèremètre placé dans la boucle : l’intensité est la même partout.">
    <Fil d="M80,34 H250 V120 H80 Z"/><Gen x={80} y={77}/><Lampe x={190} y={34}/><Lampe x={250} y={80}/><App x={165} y={120} l="A" c={ROUGE}/><P x={128} y={34} s="d"/>{T(128, 20, 'I', ROUGE, 16)}<P x={215} y={120} s="g"/>{T(215, 144, 'I', ROUGE, 16)}{T(162, 82, 'même I partout', ROUGE)}
  </Svg>
  <ul style={ul}><li>L’ampèremètre se place <strong>dans</strong> la boucle, en série. L’intensité se mesure en ampères (A).</li><li>En série, l’intensité est la même partout.</li></ul></>;
export const CarteTension = () => <>
  <Svg h={140} label="Un voltmètre est branché en dérivation aux bornes d’une lampe, sans couper la boucle.">
    <Fil d="M70,40 H260"/><Lampe x={160} y={40} r={16}/><Fil d="M115,40 V100 H205 V40"/><circle cx="115" cy="40" r="4.5" fill={ENCRE}/><circle cx="205" cy="40" r="4.5" fill={ENCRE}/><App x={160} y={100} l="V" c={BLEU}/>{T(160, 134, 'aux bornes de la lampe', BLEU)}
  </Svg>
  <ul style={ul}><li>La tension se mesure <strong>entre deux points</strong>, en volts (V).</li><li>Le voltmètre se branche en dérivation, sans couper la boucle.</li></ul></>;
export const CarteMailles = () => <>
  <Svg h={164} label="Circuit en série : la tension du générateur est la somme des tensions aux bornes des deux lampes.">
    <rect x="106" y="40" width="96" height="84" rx="8" fill={VIOLET} fillOpacity="0.08" stroke={VIOLET} strokeWidth="2.4" strokeDasharray="7 5"/>{T(154, 88, 'maille', VIOLET)}
    <Fil d="M80,20 H226 V146 H80 Z"/><Gen x={80} y={82}/><Lampe x={226} y={52}/><Lampe x={226} y={114}/><FU x={44} y1={118} y2={46} n={UG} dx={-9} a="end"/><FU x={250} y1={72} y2={32} n="U₁"/><FU x={250} y1={134} y2={94} n="U₂"/>
  </Svg>
  <Formule>{ug}<mo>=</mo>{u(1)}<mo>+</mo>{u(2)}</Formule>
  <ul style={ul}><li>Le long d’une maille, la tension du générateur se partage entre les dipôles en série.</li></ul></>;
export const CarteDerivation = () => <>
  <Svg h={150} label="Circuit en dérivation : la tension est la même aux bornes du générateur et de chaque lampe.">
    <Fil d="M80,24 H240 V126 H80 Z M160,24 V126"/><Gen x={80} y={75}/><Lampe x={160} y={75}/><Lampe x={240} y={75}/><FU x={44} y1={110} y2={40} n={UG} dx={-9} a="end"/><FU x={184} y1={96} y2={52} n="U₁"/><FU x={263} y1={96} y2={52} n="U₂" dx={7}/>
  </Svg>
  <Formule>{u(1)}<mo>=</mo>{u(2)}<mo>=</mo>{ug}</Formule>
  <ul style={ul}><li>En dérivation, chaque branche reçoit toute la tension du générateur.</li></ul></>;
export const CarteNoeud = () => <>
  <Svg h={120} label="Au nœud, le courant I se partage en deux courants I1 et I2.">
    <Fil d="M66,60 H150 M150,60 L236,22 M150,60 L236,98"/><circle cx="150" cy="60" r="7" fill={VIOLET}/>{T(150, 88, 'nœud', VIOLET)}<P x={104} y={60} s="d"/>{T(104, 44, 'I', ROUGE, 17)}
    <g transform="translate(200 38) rotate(-24)"><P x={0} y={0} s="d"/></g><g transform="translate(200 82) rotate(24)"><P x={0} y={0} s="d"/></g>{T(250, 26, 'I₁', ROUGE, 17, 'start')}{T(250, 106, 'I₂', ROUGE, 17, 'start')}
  </Svg>
  <Formule><mi>I</mi><mo>=</mo>{i(1)}<mo>+</mo>{i(2)}</Formule>
  <ul style={ul}><li>Tout le courant qui arrive au nœud en repart : l’intensité ne se perd pas.</li></ul></>;
