// Cartes « À retenir » de la simulation « Caractéristique d'une pile » (sim 72, 1G) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
import { Formule } from "../commun";

const ENCRE = '#0f172a', ORANGE = '#c2410c', BLEU = '#1d4ed8', VERT = '#15803d', ROUGE = '#b91c1c';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = ({ x, y, c = ENCRE, s = 14, a = 'middle', children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{children}</text>;
export const FormuleU = () => <Formule><mi>U</mi><mo>=</mo><msub><mi>U</mi><mn>0</mn></msub><mo>−</mo><mi>r</mi><mo>×</mo><mi>I</mi></Formule>;
export const FormuleI = () => <Formule><mi>I</mi><mo>=</mo><mfrac><msub><mi>U</mi><mn>0</mn></msub><mrow><mi>r</mi><mo>+</mo><mi>R</mi></mrow></mfrac></Formule>;
export const FormuleP = () => <Formule><msub><mi>P</mi><mtext>J</mtext></msub><mo>=</mo><mi>r</mi><mo>×</mo><msup><mi>I</mi><mn>2</mn></msup></Formule>;
const Axes = () => <><path d="M48,16 V128 H288" fill="none" stroke={ENCRE} strokeWidth="2.4"/><T x={36} y={24}>U</T><T x={282} y={146}>I</T></>;

export const CarteCarac = () => <>
  <Svg h={152} label="La caractéristique d’une pile est une droite qui descend depuis la tension à vide ; celle d’une source idéale est horizontale.">
    <Axes/><path d="M48,38 H270" stroke={VERT} strokeWidth="3" strokeDasharray="7 5"/><path d="M48,38 L270,108" stroke={ORANGE} strokeWidth="4"/>
    <circle cx="48" cy="38" r="5" fill={BLEU}/><T x={28} y={43} c={BLEU}>U₀</T><T x={270} y={30} a="end" c={VERT}>source idéale</T><T x={60} y={100} a="start" c={ORANGE}>pile réelle</T></Svg>
  <ul style={ul}><li><strong>U₀</strong>, tension à vide : tension quand I = 0.</li><li>Plus la pile débite, plus U <strong>baisse</strong>.</li></ul></>;

export const CarteModele = () => <>
  <Svg h={112} label="Une pile réelle se modélise par une source idéale de tension U0 en série avec une résistance r.">
    <rect x="44" y="22" width="212" height="66" rx="12" fill="#fff7ed" stroke={ORANGE} strokeWidth="2.6" strokeDasharray="8 5"/><path d="M8,55 H292" stroke={ENCRE} strokeWidth="3"/>
    <circle cx="104" cy="55" r="22" fill="#fff" stroke={ENCRE} strokeWidth="3"/><path d="M82,55 H126" stroke={ENCRE} strokeWidth="2.4"/><rect x="164" y="42" width="62" height="26" rx="4" fill="#fff" stroke={ENCRE} strokeWidth="3"/>
    <T x={195} y={61}>r</T><T x={82} y={106} c={BLEU}>U₀ (idéale)</T><T x={214} y={106} c={ORANGE}>résistance interne</T></Svg>
  <FormuleU/><ul style={ul}><li>U et U₀ en volts, r en ohms, I en ampères.</li><li><strong>r</strong> = opposé du coefficient directeur de la droite.</li></ul></>;

export const CarteJoule = () => <>
  <Svg h={108} label="La source idéale fournit une puissance partagée entre le circuit et la chaleur dissipée dans la résistance interne.">
    <path d="M10,28 H110 V68 H10 Z" fill="#f59e0b"/><path d="M110,28 H250 V20 L286,42 L250,64 V56 H110 Z" fill={VERT}/><path d="M110,56 C150,56 156,66 156,82 H146 L164,100 L182,82 H172 C172,62 150,56 110,56 Z" fill={ROUGE}/>
    <T x={58} y={53} c="#fff">U₀ × I</T><T x={184} y={47} c="#fff">U × I</T><T x={192} y={98} a="start" c={ROUGE}>r × I²</T></Svg>
  <FormuleP/><ul style={ul}><li>La résistance interne <strong>chauffe</strong> : cette puissance est perdue.</li><li>Rendement : part U × I sur U₀ × I.</li></ul></>;

export const CarteUsee = () => <>
  <Svg h={150} label="Une pile usée a presque la même tension à vide mais sa droite descend beaucoup plus vite.">
    <Axes/><path d="M48,38 L270,66" stroke={VERT} strokeWidth="4"/><path d="M48,44 L220,122" stroke={ROUGE} strokeWidth="4"/>
    <T x={270} y={42} a="end" c={VERT}>pile neuve</T><T x={214} y={112} a="start" c={ROUGE}>usée</T></Svg>
  <ul style={ul}><li>Une pile usée a une <strong>résistance interne grande</strong>.</li><li>À vide, elle paraît bonne ; en charge, sa tension s’effondre.</li></ul></>;
