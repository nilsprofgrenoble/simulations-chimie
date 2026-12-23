// Cartes « À retenir » de la simulation « Puissance, effet Joule et rendement » (sim 71, 1G) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";

const ENCRE = '#0f172a', ORANGE = '#c2410c', BLEU = '#1d4ed8', VERT = '#15803d', ROUGE = '#b91c1c', GRIS = '#475569', NB = '\u00a0';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = ({ x, y, c = ENCRE, s = 15, a = 'middle', children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{children}</text>;
export const FormuleE = () => <Formule><mi>E</mi><mo>=</mo><mi>P</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></Formule>;
export const FormuleUI = () => <Formule><mi>P</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;
export const FormuleJ = () => <Formule><mi>P</mi><mo>=</mo><mi>R</mi><mo>×</mo><msup><mi>I</mi><mn>2</mn></msup></Formule>;
export const FormuleEta = () => <Formule><mi>η</mi><mo>=</mo><mfrac><mtext>énergie utile</mtext><mtext>énergie reçue</mtext></mfrac></Formule>;

export const CarteEnergie = () => <>
  <Svg h={108} label="Quelques ordres de grandeur de puissance : lampe LED environ 10 watts, ordinateur environ 100 watts, bouilloire environ 2 kilowatts.">{[[52, 'lampe LED', '10 W', 16], [150, 'ordinateur', '100 W', 34], [248, 'bouilloire', '2 kW', 60]].map(([x, n, p, h]) => <g key={n}><rect x={x - 30} y={70 - h} width="60" height={h} rx="5" fill="#fdba74" stroke={ORANGE} strokeWidth="2"/><T x={x} y={88}>{n}</T><T x={x} y={105} c={ORANGE}>≈ {p}</T></g>)}</Svg>
  <FormuleE/><ul style={ul}><li>E en <strong>joules</strong> si P est en watts et Δt en secondes.</li><li>E en <strong>kWh</strong> si P est en kilowatts et Δt en heures : 1{NB}kWh = 3,6{'\u202f'}×{'\u202f'}10⁶{NB}J.</li></ul></>;

export const CarteBilan = () => <>
  <Svg h={96} label="La puissance fournie par le générateur est égale à la somme des puissances reçues par les autres dipôles."><rect x="10" y="30" width="86" height="40" rx="8" fill="#e2e8f0" stroke={ENCRE} strokeWidth="2.4"/><T x={53} y={55} s={14}>générateur</T><path d="M96,50 H130" stroke={VERT} strokeWidth="6"/><path d="M142,50 l-14,-9 v18 z" fill={VERT}/>{[[172, 22], [172, 74]].map(([x, y]) => <g key={y}><circle cx={x} cy={y} r="17" fill="#fef9c3" stroke={ORANGE} strokeWidth="2.4"/><path d={`M${x - 12},${y - 12} l24,24 m0,-24 l-24,24`} stroke={ORANGE} strokeWidth="2"/></g>)}<T x={236} y={55} c={ORANGE}>reçoivent</T></Svg>
  <FormuleUI/><ul style={ul}><li>U en volts, I en ampères, P en watts.</li><li><strong>Bilan</strong> : puissance fournie par le générateur = somme des puissances reçues.</li></ul></>;

export const CarteJoule = () => <>
  <Svg h={104} label="Un conducteur ohmique parcouru par un courant cède de l’énergie sous forme de chaleur."><path d="M20,70 H90 M210,70 H280" stroke={ENCRE} strokeWidth="3"/><rect x="90" y="54" width="120" height="32" rx="6" fill="#fca5a5" stroke={ENCRE} strokeWidth="3"/><T x={150} y={76}>R</T><T x={52} y={60} c={BLEU}>I →</T>{[112, 150, 188].map(x => <path key={x} d={`M${x},46 q8,-8 0,-16 q-8,-8 0,-16`} fill="none" stroke={ROUGE} strokeWidth="3.4" strokeLinecap="round"/>)}<T x={244} y={28} c={ROUGE}>chaleur</T></Svg>
  <FormuleJ/><ul style={ul}><li><strong>Effet Joule</strong> : un conducteur ohmique convertit toute l’énergie électrique reçue en transfert thermique.</li><li>I × 2 donne P × 4.</li></ul></>;

export const CarteRendement = () => <>
  <Svg h={118} label="Un convertisseur reçoit de l’énergie, en fournit une partie utile et perd le reste."><path d="M10,30 H110 V70 H10 Z" fill="#f59e0b"/><path d="M110,30 H250 V22 L286,44 L250,66 V58 H110 Z" fill={VERT}/><path d="M110,58 C160,58 160,70 160,90 H150 L170,112 L190,90 H180 C180,60 150,58 110,70 Z" fill="#ef4444"/><T x={58} y={55} c="#451a03">reçue</T><T x={188} y={49} c="#fff">utile</T><T x={216} y={104} c={ROUGE}>perdue</T></Svg>
  <FormuleEta/><ul style={ul}><li>η est <strong>sans unité</strong>, entre 0 et 1 (ou en %).</li><li>Énergie reçue = énergie utile + pertes.</li></ul></>;

export const CarteLigne = () => <>
  <Svg h={96} label="À puissance transportée égale, une tension plus élevée donne une intensité plus faible et moins de pertes.">{[[76, 'U faible', 'I forte', 9, ROUGE], [224, 'U élevée', 'I faible', 3, VERT]].map(([x, u, i, w, c]) => <g key={u}><T x={x} y={20}>{u}</T><path d={`M${x - 56},46 H${x + 56}`} stroke={c} strokeWidth={w}/><T x={x} y={76} c={c}>{i}</T></g>)}<path d="M150,10 V86" stroke="#cbd5e1" strokeWidth="2"/></Svg>
  <ul style={ul}><li>Dans une ligne, les pertes par effet Joule valent r × I².</li><li>Transporter sous <strong>haute tension</strong> diminue I, donc les pertes.</li></ul></>;
