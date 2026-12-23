// Cartes « À retenir » de la simulation « Courant électrique et débit de charges » (sim 70, 1G) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";

const ENCRE = '#0f172a', ORANGE = '#c2410c', BLEU = '#1d4ed8', ROUGE = '#b91c1c', GRIS = '#475569', NB = '\u00a0';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = ({ x, y, c = ENCRE, s = 15, a = 'middle', children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{children}</text>;
const Fl = ({ x1, x2, y, c }) => { const s = Math.sign(x2 - x1); return <g><path d={`M${x1},${y} H${x2 - 8 * s}`} stroke={c} strokeWidth="3.4"/><path d={`M${x2},${y} l${-13 * s},-7 v14 z`} fill={c}/></g>; };
const El = ({ x, y }) => <g><circle cx={x} cy={y} r="6.5" fill={BLEU}/><path d={`M${x - 3},${y} h6`} stroke="#fff" strokeWidth="1.8"/></g>;
const Ion = ({ x, y, c, s, r = 10 }) => <g><circle cx={x} cy={y} r={r} fill={c === BLEU ? '#dbeafe' : c === ROUGE ? '#fee2e2' : '#e7c3a4'} stroke={c} strokeWidth="1.8"/><text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={c}>{s}</text></g>;
export const FormuleI = () => <Formule><mi>I</mi><mo>=</mo><mfrac><mi>Q</mi><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
export const FormuleN = () => <Formule><mi>N</mi><mo>=</mo><mfrac><mi>Q</mi><mi>e</mi></mfrac></Formule>;
export const FormuleT = () => <Formule><mi>Δ</mi><mi>t</mi><mo>=</mo><mfrac><mi>Q</mi><mi>I</mi></mfrac></Formule>;

export const CarteMetal = () => <>
  <Svg h={134} label="Dans un fil métallique, les ions sont fixes ; les électrons libres avancent dans le sens opposé au courant.">
    <T x={168} y={16} c={ORANGE}>sens du courant I</T><Fl x1={90} x2={246} y={28} c={ORANGE}/>
    <rect x="8" y="42" width="284" height="52" rx="8" fill="#fbe3cd" stroke="#9a5a2c" strokeWidth="2.4"/>{[0, 1, 2, 3, 4, 5, 6].map(i => <Ion key={i} x={30 + 40 * i} y={68} c="#8a4b1f" s="+"/>)}{[[49, 56], [91, 80], [130, 57], [170, 80], [211, 56], [250, 79]].map(([x, y]) => <El key={x} x={x} y={y}/>)}
    <Fl x1={246} x2={90} y={108} c={BLEU}/><T x={168} y={129} c={BLEU}>sens des électrons</T></Svg>
  <ul style={ul}><li>Dans un métal, les <strong>porteurs de charge</strong> sont les <strong>électrons libres</strong>.</li><li>Ils avancent dans le <strong>sens opposé</strong> au sens conventionnel du courant (de + vers −).</li></ul></>;

export const CarteSolution = () => <>
  <Svg h={138} label="Dans une solution, les cations vont vers l’électrode reliée à la borne moins, les anions vers celle reliée à la borne plus.">
    <rect x="42" y="26" width="216" height="82" rx="8" fill="#d5edfa" stroke={GRIS} strokeWidth="2.4"/><rect x="58" y="12" width="9" height="84" rx="2" fill={GRIS}/><rect x="233" y="12" width="9" height="84" rx="2" fill={GRIS}/><T x={24} y={66} c={BLEU} s={26}>−</T><T x={276} y={66} c={ROUGE} s={24}>+</T>
    {[[92, 48, 1], [128, 84, 1], [172, 44, 1], [206, 82, 1], [112, 62, 0], [150, 58, 0], [188, 66, 0], [90, 88, 0], [214, 50, 0], [165, 90, 1]].map(([x, y, k]) => <Ion key={x} x={x} y={y} c={k ? ROUGE : BLEU} s={k ? '+' : '−'} r={9.5}/>)}
    <Fl x1={46} x2={14} y={122} c={ROUGE}/><T x={52} y={127} c={ROUGE} a="start">cations</T><Fl x1={254} x2={286} y={122} c={BLEU}/><T x={248} y={127} c={BLEU} a="end">anions</T></Svg>
  <ul style={ul}><li>Dans une solution, les porteurs de charge sont les <strong>ions</strong>.</li><li>Cations et anions se déplacent en <strong>sens opposés</strong>.</li></ul></>;

export const CarteDebit = () => <>
  <Svg h={104} label="La charge Q traverse la section du fil pendant la durée Δt."><rect x="8" y="26" width="284" height="50" fill="#fbe3cd" stroke="#9a5a2c" strokeWidth="2.4"/>{[[28, 40], [52, 62], [76, 42], [100, 60], [124, 40]].map(([x, y]) => <El key={x} x={x} y={y}/>)}{[[190, 60], [214, 42], [238, 62], [262, 41]].map(([x, y]) => <El key={x} x={x} y={y}/>)}<ellipse cx="156" cy="51" rx="8" ry="25" fill="#fff" fillOpacity="0.7" stroke={ORANGE} strokeWidth="2.8" strokeDasharray="6 4"/><T x={156} y={97} c={ORANGE}>section du fil</T><T x={226} y={18} c={BLEU}>charge Q passée</T></Svg>
  <FormuleI/><ul style={ul}><li>L’<strong>intensité</strong> est le <strong>débit de charges</strong> à travers une section du circuit.</li><li>I en <strong>ampères</strong> (A), Q en <strong>coulombs</strong> (C), Δt en <strong>secondes</strong> (s).</li></ul></>;

export const CarteElectrons = () => <>
  <Svg h={84} label="La charge Q est formée de N électrons, chacun portant la charge e en valeur absolue."><rect x="60" y="12" width="180" height="42" rx="21" fill="#eff6ff" stroke={BLEU} strokeWidth="2.4"/>{Array.from({ length: 9 }, (_, i) => <El key={i} x={78 + 18 * i} y={i % 2 ? 41 : 25}/>)}<T x={150} y={76} c={BLEU}>Q : N électrons de charge −e</T></Svg>
  <FormuleN/><ul style={ul}><li><strong>e = 1,60{NB}×{NB}10⁻¹⁹{NB}C</strong> : charge élémentaire.</li><li>Q est ici la <strong>valeur absolue</strong> de la charge.</li></ul></>;

export const CarteBatterie = () => <>
  <Svg h={92} label="Une batterie est une réserve de charge Q qui se vide avec un courant I."><rect x="70" y="18" width="84" height="52" rx="8" fill="#fff" stroke={ENCRE} strokeWidth="3"/><rect x="154" y="34" width="8" height="20" fill={ENCRE}/><rect x="75" y="23" width="54" height="42" rx="4" fill="#4ade80"/><T x={104} y={50} s={18}>Q</T><Fl x1={174} x2={250} y={44} c={ORANGE}/><T x={210} y={32} c={ORANGE} s={17}>I</T><T x={112} y={88} c={GRIS} s={14}>réserve de charge</T></Svg>
  <FormuleT/><ul style={ul}><li>La <strong>capacité</strong> d’une batterie est une charge : <strong>1{NB}mA·h = 3,6{NB}C</strong>.</li><li>Q en mA·h et I en mA : Δt est en <strong>heures</strong>.</li></ul></>;
