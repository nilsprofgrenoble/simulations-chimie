// Cartes « À retenir » de la simulation « Loi d'Ohm, caractéristique et capteur résistif » (sim 69, 2GT) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";

const ENCRE = '#0f172a', ROUGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', GRIS = '#475569';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = (x, y, t, c = ENCRE, s = 15, a = 'middle') => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{t}</text>;
const Axes = ({ x = 'I', y = 'U' }) => <g><path d="M70,24 V140 H270" fill="none" stroke={ENCRE} strokeWidth="2.4"/><path d="M70,16 l-5,10 h10 Z M278,140 l-10,-5 v10 Z" fill={ENCRE}/>{T(56, 32, y, ENCRE, 16, 'end')}{T(276, 161, x, ENCRE, 16, 'end')}{T(60, 156, '0', GRIS)}</g>;
const lampe = 'M70,140 C130,136 190,104 232,34';

export const CarteResistor = () => <>
  <Svg h={104} label="Un résistor traversé par un courant : son symbole est un rectangle, sa résistance se mesure en ohms.">
    <path d="M40,56 H260" stroke={ENCRE} strokeWidth="2.8"/><rect x="112" y="40" width="76" height="32" fill="#fff" stroke={ENCRE} strokeWidth="2.8"/>{T(150, 62, 'R')}<path d="M82,56 l-12,-7 v14 Z" fill={ROUGE}/>{T(74, 84, 'I', ROUGE, 16)}{T(150, 96, 'en ohms (Ω)', GRIS)}{T(150, 26, 'résistor', ENCRE)}
  </Svg>
  <ul style={ul}><li>Un résistor <strong>limite</strong> le courant.</li><li>À tension égale, plus R est grande, plus l’intensité est petite.</li></ul></>;
export const CarteCaract = () => <>
  <Svg h={166} label="Caractéristiques de deux résistors : deux droites qui passent par l’origine, la plus raide pour la plus grande résistance.">
    <Axes/><path d="M70,140 L142,30" stroke={ROUGE} strokeWidth="3.2"/><path d="M70,140 L256,66" stroke={BLEU} strokeWidth="3.2"/>{T(152, 38, 'R grande', ROUGE, 15, 'start')}{T(196, 112, 'R petite', BLEU, 15, 'start')}
  </Svg>
  <ul style={ul}><li>La <strong>caractéristique</strong> d’un dipôle est la courbe de U en fonction de I.</li><li>Pour un résistor : une <strong>droite qui passe par l’origine</strong>. U et I sont proportionnelles.</li></ul></>;
export const CarteOhm = () => <>
  <Svg h={104} label="Loi d’Ohm : un résistor R traversé par une intensité I, avec la tension U à ses bornes.">
    <path d="M40,46 H260" stroke={ENCRE} strokeWidth="2.8"/><rect x="112" y="30" width="76" height="32" fill="#fff" stroke={ENCRE} strokeWidth="2.8"/>{T(150, 52, 'R')}<path d="M84,46 l-12,-7 v14 Z" fill={ROUGE}/>{T(76, 30, 'I', ROUGE, 16)}<path d="M200,82 H108" stroke={BLEU} strokeWidth="2.8"/><path d="M100,82 l12,-6 v12 Z" fill={BLEU}/>{T(222, 88, 'U', BLEU, 16)}
  </Svg>
  <Formule><mi>U</mi><mo>=</mo><mi>R</mi><mo>×</mo><mi>I</mi></Formule>
  <ul style={ul}><li>U en volts (V), R en ohms (Ω), I en <strong>ampères</strong> (A).</li></ul></>;
export const CarteLampe = () => <>
  <Svg h={166} label="La caractéristique d’une lampe est une courbe qui se redresse, celle d’un résistor est une droite.">
    <Axes/><path d="M70,140 L256,66" stroke={BLEU} strokeWidth="3.2"/><path d={lampe} fill="none" stroke={ROUGE} strokeWidth="3.4"/>{T(218, 104, 'résistor', BLEU, 15, 'start')}{T(212, 36, 'lampe', ROUGE, 15, 'end')}
  </Svg>
  <ul style={ul}><li>La caractéristique d’une lampe n’est <strong>pas une droite</strong> : sa résistance augmente quand le filament chauffe.</li><li>La loi d’Ohm ne vaut que pour les résistors.</li></ul></>;
export const CarteFonct = () => <>
  <Svg h={166} label="Point de fonctionnement : intersection de la caractéristique du dipôle et de la droite du reste du circuit.">
    <Axes/><path d={lampe} fill="none" stroke={ROUGE} strokeWidth="3.4"/><path d="M70,44 L262,134" stroke={BLEU} strokeWidth="3.2"/><circle cx="180" cy="96" r="7" fill={VERT} stroke="#fff" strokeWidth="2"/><path d="M180,103 V140" stroke={VERT} strokeWidth="2.4" strokeDasharray="5 4"/>{T(204, 36, 'dipôle', ROUGE, 15, 'end')}{T(82, 38, 'circuit', BLEU, 15, 'start')}{T(180, 161, 'fonctionnement', VERT, 14)}
  </Svg>
  <ul style={ul}><li>Le <strong>point de fonctionnement</strong> est l’intersection des deux courbes.</li><li>Il donne l’intensité du circuit et la tension du dipôle.</li></ul></>;
export const CarteEtalon = () => <>
  <Svg h={166} label="Courbe d’étalonnage : on repère la résistance sur l’axe vertical, on rejoint la courbe, puis on lit la température sur l’axe horizontal.">
    <Axes x="θ" y="R"/><path d="M84,34 C104,104 160,126 262,132" fill="none" stroke={BLEU} strokeWidth="3.4"/><path d="M70,103 H128 V132" fill="none" stroke={ROUGE} strokeWidth="2.8" strokeDasharray="6 4"/><path d="M128,140 l-6,-11 h12 Z" fill={ROUGE}/><circle cx="128" cy="103" r="5.5" fill={ROUGE}/>{T(48, 108, '1', ROUGE, 16)}{T(140, 98, '2', ROUGE, 16)}{T(128, 160, '3', ROUGE, 16)}{T(170, 60, 'étalonnage', BLEU, 15, 'start')}
  </Svg>
  <ul style={ul}><li>Un <strong>capteur résistif</strong> a une résistance qui dépend de la température, de la lumière…</li><li>On mesure R, puis on lit la grandeur sur la courbe d’<strong>étalonnage</strong>.</li></ul></>;
