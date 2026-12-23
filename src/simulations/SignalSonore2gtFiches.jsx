// Cartes « À retenir » de la simulation « Signal sonore : période et fréquence » (sim 190, 2GT) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";
import { motif } from "./signalSonore2gtModele";

const ENCRE = '#0f172a', ROUGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', GRIS = '#475569', NB = '\u00a0';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = (x, y, t, c = ENCRE, s = 15, a = 'middle') => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{t}</text>;
const courbe = (id, x, y, w, a, n, de = 0) => Array.from({ length: 181 }, (_, k) => `${(x + k * w / 180).toFixed(1)},${(y - a * motif(id, de + k / 180 * n)).toFixed(1)}`).join(' ');
const Trace = ({ id, x, y, w, a, n, c, de, e = 3 }) => <polyline points={courbe(id, x, y, w, a, n, de)} fill="none" stroke={c} strokeWidth={e} strokeLinejoin="round"/>;
const Double = ({ x0, x1, y, c }) => <g><path d={`M${x0 + 7},${y} H${x1 - 7}`} stroke={c} strokeWidth="2.6"/><path d={`M${x0},${y} l10,-5 v10 z M${x1},${y} l-10,-5 v10 z`} fill={c}/></g>;
export const FormuleF = () => <Formule><mi>f</mi><mo>=</mo><mfrac><mn>1</mn><mi>T</mi></mfrac></Formule>;
export const FormuleT = () => <Formule><mi>T</mi><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>t</mi></mrow><mi>N</mi></mfrac></Formule>;

export const CartePeriode = () => <>
  <Svg h={132} label="Un signal périodique : la période T est la durée entre deux sommets qui se suivent.">
    <path d="M24,86 H284" stroke={GRIS} strokeWidth="1.8"/><path d="M290,86 l-10,-5 v10 z" fill={GRIS}/><Trace id="sinus" x={24} y={86} w={250} a={28} n={2.5} c={BLEU}/>
    <path d="M49,58 V30 M149,58 V30" stroke={ROUGE} strokeWidth="2" strokeDasharray="5 4"/><Double x0={49} x1={149} y={36} c={ROUGE}/>{T(99, 27, 'période T', ROUGE, 16)}{T(284, 128, 'temps', GRIS, 15, 'end')}
  </Svg>
  <ul style={ul}><li>Un signal est <strong>périodique</strong> quand le même <strong>motif</strong> se répète régulièrement.</li><li>La <strong>période T</strong> est la durée d’un motif, en secondes (s).</li></ul></>;

export const CarteFrequence = () => <>
  <Svg h={118} label="La fréquence est le nombre de motifs en une seconde. Ici, 5 motifs en une seconde : 5 hertz.">
    <rect x="40" y="26" width="220" height="56" fill="#fff" stroke={GRIS} strokeWidth="1.6"/><Trace id="sinus" x={40} y={54} w={220} a={20} n={5} c={BLEU}/><Double x0={40} x1={260} y={95} c={VERT}/>{T(150, 114, '1 seconde', VERT)}{T(168, 18, '5 motifs : f = 5 Hz', ENCRE)}
  </Svg>
  <FormuleF/><ul style={ul}><li>La <strong>fréquence f</strong> est le nombre de motifs par seconde, en <strong>hertz (Hz)</strong>.</li><li>T est en <strong>secondes</strong> : 1{NB}ms = 0,001{NB}s.</li></ul></>;

export const CarteHauteur = () => <>
  <Svg h={128} label="Même durée : un son grave a peu de motifs, un son aigu en a beaucoup.">
    {T(176, 20, 'même durée', GRIS)}<Trace id="sinus" x={96} y={48} w={190} a={16} n={2} c={BLEU}/>{T(84, 53, 'grave', BLEU, 16, 'end')}<Trace id="sinus" x={96} y={98} w={190} a={16} n={8} c={ROUGE}/>{T(84, 103, 'aigu', ROUGE, 16, 'end')}
  </Svg>
  <ul style={ul}><li>La <strong>hauteur</strong> d’un son dit s’il est grave ou aigu.</li><li>Plus la <strong>fréquence</strong> est grande, plus le son est <strong>aigu</strong>.</li></ul></>;

export const CarteTimbre = () => <>
  <Svg h={136} label="La même note jouée par deux instruments : même période, mais motifs de formes différentes.">
    <Trace id="violon" x={92} y={48} w={196} a={18} n={3} c={BLEU}/>{T(84, 53, 'violon', BLEU, 15, 'end')}<Trace id="clarinette" x={92} y={98} w={196} a={18} n={3} c={VIOLET}/>{T(84, 103, 'clarinette', VIOLET, 14.5, 'end')}
    <path d={`M157.3,24 V126 M222.7,24 V126`} stroke={ROUGE} strokeWidth="1.8" strokeDasharray="5 4"/><Double x0={157.3} x1={222.7} y={126} c={ROUGE}/>{T(190, 20, 'même T', ROUGE)}
  </Svg>
  <ul style={ul}><li>Même note : même <strong>période</strong>, donc même hauteur.</li><li>La <strong>forme du motif</strong> change : c’est le <strong>timbre</strong> de l’instrument.</li></ul></>;

export const CarteDomaines = () => <>
  <Svg h={96} label="Infrasons en dessous de 20 hertz, sons audibles de 20 hertz à 20 kilohertz, ultrasons au-dessus.">
    <rect x="6" y="30" width="80" height="34" fill="#bae6fd"/><rect x="86" y="30" width="126" height="34" fill="#bbf7d0"/><rect x="212" y="30" width="82" height="34" fill="#ddd6fe"/>{T(46, 52, 'infrasons', BLEU, 14.5)}{T(149, 52, 'sons audibles', VERT)}{T(253, 52, 'ultrasons', VIOLET, 14.5)}
    <path d="M86,24 V70 M212,24 V70" stroke={ROUGE} strokeWidth="3"/>{T(86, 88, `20${NB}Hz`, ROUGE)}{T(212, 88, `20${NB}kHz`, ROUGE)}{T(170, 18, 'fréquence croissante ➜', GRIS, 14)}
  </Svg>
  <ul style={ul}><li>L’oreille humaine entend de <strong>20{NB}Hz</strong> à <strong>20{NB}kHz</strong> environ.</li><li>1{NB}kHz = 1{'\u202f'}000{NB}Hz.</li></ul></>;

export const CarteMesure = () => <>
  <Svg h={130} label="On mesure la durée de plusieurs motifs, puis on divise par leur nombre.">
    <path d="M20,84 H286" stroke={GRIS} strokeWidth="1.6"/><Trace id="sinus" x={20} y={84} w={260} a={24} n={5.2} c={BLEU}/><path d="M32.5,84 V34 M232.5,84 V34" stroke={VIOLET} strokeWidth="2.2" strokeDasharray="5 4"/><Double x0={32.5} x1={232.5} y={40} c={VIOLET}/>{T(132, 29, 'Δt : 4 motifs', VIOLET, 16)}{T(132, 126, 'N = 4', ENCRE, 16)}
  </Svg>
  <FormuleT/><ul style={ul}><li>Mesurer <strong>plusieurs motifs</strong> donne une période plus précise.</li></ul></>;
