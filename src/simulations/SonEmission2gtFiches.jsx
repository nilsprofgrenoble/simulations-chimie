// Cartes « À retenir » de la simulation « Le son : émission et propagation » (sim 191, 2GT) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";

const ENCRE = '#0f172a', ORANGE = '#c2410c', BLEU = '#0369a1', GRIS = '#475569', NB = '\u00a0';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = ({ x, y, c = ENCRE, s = 15, a = 'middle', children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{children}</text>;
const Double = ({ x0, x1, y, c }) => <g><path d={`M${x0 + 7},${y} H${x1 - 7}`} stroke={c} strokeWidth="2.6"/><path d={`M${x0},${y} l10,-5 v10 z M${x1},${y} l-10,-5 v10 z`} fill={c}/></g>;
const Ondes = ({ x, y, n = 3, e = 14, h = 12, s = 3.4 }) => Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + e * i},${y - h - 5 * i} q${6 + 2 * i},${h + 5 * i} 0,${2 * h + 10 * i}`} fill="none" stroke={BLEU} strokeWidth={s} strokeLinecap="round"/>);
const Fourche = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" strokeLinecap="round"><path d="M-14,-66 V-30 Q-14,-16 0,-16 Q14,-16 14,-30 V-66 M0,-16 V0" stroke={GRIS} strokeWidth="9"/><path d="M-14,-66 V-30 Q-14,-16 0,-16 Q14,-16 14,-30 V-66 M0,-16 V0" stroke="#e2e8f0" strokeWidth="4.5"/></g>;
const MicroC = ({ x, y }) => <g transform={`translate(${x} ${y})`}><rect x="-9" y="-14" width="18" height="24" rx="8" fill={GRIS} stroke={ENCRE}/><path d="M0,10 V28 M-10,29 H10" stroke={ENCRE} strokeWidth="3" strokeLinecap="round"/></g>;
export const FormuleV = () => <Formule><mi>v</mi><mo>=</mo><mfrac><mi>d</mi><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
export const FormuleD = () => <Formule><mi>d</mi><mo>=</mo><mi>v</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></Formule>;

export const CarteVibration = () => <>
  <Svg h={124} label="Les branches d’un diapason vont et viennent ; un son part du diapason."><Fourche x={124} y={104} k={1.15}/><path d="M92,28 l-9,0 m0,0 l5,-4 m-5,4 l5,4 M156,28 l9,0 m0,0 l-5,-4 m5,4 l-5,4" stroke={ORANGE} strokeWidth="2.8" fill="none"/>{[0, 1, 2].map(i => <path key={i} d={`M${184 + 16 * i},${52 - 6 * i} q${7 + 2 * i},${14 + 6 * i} 0,${28 + 12 * i}`} fill="none" stroke={BLEU} strokeWidth="3.6" strokeLinecap="round"/>)}<T x={124} y={17} c={ORANGE}>vibration</T><T x={252} y={72} c={BLEU} s={16}>son</T></Svg>
  <ul style={ul}><li>Un son est produit par un objet qui <strong>vibre</strong> : corde, membrane, lame…</li><li>Pas de vibration, <strong>pas de son</strong>.</li></ul></>;

export const CarteProche = () => <>
  <Svg h={118} label="Chaque particule d’air va et vient autour de sa place ; la vibration avance vers l’oreille.">
    {Array.from({ length: 22 }, (_, i) => { const x0 = 22 + 12 * i, x = x0 + 7 * Math.sin(-2 * Math.PI * x0 / 88); return [0, 1, 2].map(j => (i === 11 && j === 1 ? null : <circle key={`${i}${j}`} cx={x + (j === 1 ? 2 : 0)} cy={48 + 16 * j} r="4.2" fill="#38bdf8" stroke={BLEU}/>)); })}
    <circle cx="153" cy="64" r="7.5" fill="#fb923c" stroke="#7c2d12" strokeWidth="2"/><path d="M84,28 H244" stroke={BLEU} strokeWidth="3"/><path d="M252,28 l-12,-6 v12 z" fill={BLEU}/><T x={168} y={18} c={BLEU}>le son avance</T><Double x0={134} x1={172} y={94} c={ORANGE}/><T x={153} y={113} c={ORANGE}>va-et-vient sur place</T></Svg>
  <ul style={ul}><li>La vibration passe d’une particule à sa voisine : de <strong>proche en proche</strong>.</li><li>Les particules vont et viennent <strong>sur place</strong>.</li></ul></>;

export const CarteCaisse = () => <>
  <Svg h={128} label="Diapason seul : son faible. Diapason posé sur une caisse en bois : son fort."><Fourche x={62} y={96}/><Ondes x={88} y={52} n={2} s={2}/><T x={70} y={120} c={GRIS}>son faible</T><path d="M146,18 V104" stroke="#cbd5e1" strokeWidth="2"/><Fourche x={190} y={64} k={0.86}/><path d="M158,64 H222 V98 H158 Z" fill="#d6a565" stroke="#7c4a1d" strokeWidth="2.4"/><path d="M222,64 l8,-6 v34 l-8,6 z" fill="#3b1d08"/><Ondes x={240} y={72} n={3} h={18} s={4.6}/><T x={216} y={120} c={BLEU}>son fort</T></Svg>
  <ul style={ul}><li>La <strong>caisse de résonance</strong> vibre avec l’objet.</li><li>Elle met plus d’air en mouvement : le son est <strong>plus fort</strong>.</li></ul></>;

export const CarteMilieu = () => <>
  <Svg h={116} label="Avec de l’air sous la cloche, le son sort. Dans le vide, aucun son ne sort."><g transform="translate(20 0)">{[0, 146].map((x, k) => <g key={x} transform={`translate(${x} 0)`}><path d="M12,88 V54 Q12,20 46,20 Q80,20 80,54 V88 Z" fill="#fff" stroke="#7dd3fc" strokeWidth="4"/>{!k && [[26, 44], [38, 32], [56, 34], [68, 50], [22, 62], [70, 70], [24, 78]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="3.6" fill="#38bdf8"/>)}<circle cx="46" cy="66" r="15" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2"/><circle cx="46" cy="66" r="10" fill="#fff"/><path d="M46,60 V66 L51,69" stroke={ENCRE} strokeWidth="2" fill="none"/><circle cx="37" cy="50" r="5" fill="#f59e0b"/><circle cx="55" cy="50" r="5" fill="#f59e0b"/><path d="M4,90 H88" stroke={GRIS} strokeWidth="5"/></g>)}<Ondes x={92} y={58} n={3} e={11}/><T x={46} y={111}>air</T><T x={192} y={111}>vide</T></g><T x={276} y={62} c={ORANGE} s={14}>rien</T></Svg>
  <ul style={ul}><li>Un son a besoin d’un <strong>milieu matériel</strong> : gaz, liquide ou solide.</li><li>Il ne se propage pas dans le <strong>vide</strong>.</li></ul></>;

export const CarteVitesse = () => <>
  <Svg h={96} label="Deux micros séparés d’une distance d ; le son met une durée Δt pour aller de l’un à l’autre."><MicroC x={62} y={46}/><MicroC x={238} y={46}/><Ondes x={128} y={46} n={3}/><Double x0={62} x1={238} y={86} c={ORANGE}/><T x={196} y={78} c={ORANGE} s={16}>d</T><T x={150} y={18} c={BLEU}>durée du trajet : Δt</T></Svg>
  <FormuleV/><ul style={ul}><li>d en <strong>mètres</strong>, Δt en <strong>secondes</strong>, v en <strong>m/s</strong>.</li><li>Dans l’air, le son va à environ <strong>340{NB}m/s</strong>.</li></ul></>;

export const CarteComparer = () => <>
  <Svg h={132} label="Vitesses comparées : voiture 90 kilomètres par heure, TGV 300, avion de ligne 900, son dans l’air 1 200."><g transform="translate(0 6)">{[['voiture', 90, GRIS], ['TGV', 300, GRIS], ['avion', 900, GRIS], ['son', 1200, BLEU]].map(([n, v, c], i) => <g key={n}><T x={78} y={24 + 30 * i} a="end" c={c}>{n}</T><rect x="86" y={10 + 30 * i} width={v * 0.094} height="19" rx="4" fill={c === BLEU ? BLEU : '#94a3b8'}/><T x={92 + v * 0.094} y={25 + 30 * i} a="start" c={c} s={14}>{v === 1200 ? `1\u202f200` : v}</T></g>)}</g><T x={288} y={24} a="end" c={GRIS} s={14}>en km/h</T></Svg>
  <ul style={ul}><li>Son dans l’air : <strong>340{NB}m/s</strong>, soit environ <strong>1{'\u202f'}200{NB}km/h</strong>.</li><li>La <strong>lumière</strong> va presque un million de fois plus vite.</li></ul></>;
