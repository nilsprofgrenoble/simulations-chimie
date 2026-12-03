// Cartes « À retenir » de la simulation 372 (capteur : entrée et sortie, caractéristique de transfert, sensibilité, étendue de mesure, incertitudes, choix d'un capteur).
// Cas général (grandeur d'entrée E, grandeur de sortie S), sans les valeurs de la simulation. viewBox de 300 de large, textes de 12,5 à 15, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from '../svgFrac';

const BLEU = '#2563eb', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const halo = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const fleche = (x1, y1, x2, y2, c = '#64748b', w = 2.4) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 8; return (<g><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w}/>
  <polygon points={`${x2},${y2} ${x2 - l * Math.cos(a - 0.45)},${y2 - l * Math.sin(a - 0.45)} ${x2 - l * Math.cos(a + 0.45)},${y2 - l * Math.sin(a + 0.45)}`} fill={c}/></g>); };
// petits axes (origine x0, y0 ; largeur w, hauteur h), titres E et S
const axes = (x0, y0, w, h, lx = 'E', ly = 'S') => (<g>
  {fleche(x0, y0, x0 + w, y0, K.txt, 1.8)}{fleche(x0, y0, x0, y0 - h, K.txt, 1.8)}
  <text x={x0 + w - 2} y={y0 + 17} textAnchor="end" fontSize="13" fontWeight="800" fill={K.txt}>{lx}</text>
  <text x={x0 - 8} y={y0 - h + 6} textAnchor="end" fontSize="13" fontWeight="800" fill={K.txt}>{ly}</text></g>);

// Carte 1 : un capteur transforme une grandeur d'entrée en grandeur de sortie
export function SvgCapteurCarte() {
  return cadre('Un capteur est soumis à la grandeur d’entrée E, celle que l’on veut mesurer, par exemple une pression, une température ou un éclairement. Il fournit une grandeur de sortie S, souvent électrique : une tension, une résistance ou une intensité. La sortie est l’image de l’entrée.', 206, <g>
    <text x="150" y="26" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Un capteur : de l’entrée à la sortie</text>
    <rect x="16" y="46" width="78" height="56" rx="12" fill="#eff6ff" stroke={BLEU} strokeWidth="2.2"/>
    <text x="55" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill={BLEU}>entrée E</text>
    <text x="55" y="89" textAnchor="middle" fontSize="12.5" fill={K.txt}>à mesurer</text>
    {fleche(98, 74, 116, 74, BLEU)}
    <rect x="120" y="50" width="62" height="48" rx="8" fill="#14532d" stroke="#052e16" strokeWidth="1.5"/>
    <rect x="134" y="60" width="34" height="22" rx="3" fill="#111827"/>
    {[136, 148, 160].map(x => <line key={x} x1={x + 4} x2={x + 4} y1="98" y2="106" stroke="#a3a3a3" strokeWidth="2.4"/>)}
    <text x="151" y="120" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={K.txt}>capteur</text>
    {fleche(186, 74, 204, 74, ORANGE)}
    <rect x="208" y="46" width="78" height="56" rx="12" fill="#fff7ed" stroke={ORANGE} strokeWidth="2.2"/>
    <text x="247" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill={ORANGE}>sortie S</text>
    <text x="247" y="89" textAnchor="middle" fontSize="12.5" fill={K.txt}>électrique</text>
    <text x="55" y="146" textAnchor="middle" fontSize="12.5" fill={K.txt}>pression,</text>
    <text x="55" y="163" textAnchor="middle" fontSize="12.5" fill={K.txt}>température…</text>
    <text x="247" y="146" textAnchor="middle" fontSize="12.5" fill={K.txt}>tension,</text>
    <text x="247" y="163" textAnchor="middle" fontSize="12.5" fill={K.txt}>résistance…</text>
    <text x="150" y="190" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>S varie avec E : c’est son image</text>
  </g>);
}

// Carte 2 : la caractéristique de transfert, souvent affine
export function SvgCaractCarte() {
  const x0 = 50, y0 = 166, pts = [[78, 140], [112, 121], [146, 104], [180, 84], [214, 67], [248, 47]];
  return cadre('La caractéristique de transfert est la courbe qui donne la grandeur de sortie S en fonction de la grandeur d’entrée E. Elle se trace point par point. Souvent, c’est une droite qui ne passe pas par l’origine : une fonction affine, S égale a fois E plus b, où b est la valeur de S quand E est nulle.', 226, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>La caractéristique de transfert</text>
    {axes(x0, y0, 230, 130)}
    <line x1={x0} y1="156" x2="268" y2="35" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>
    {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y + (i % 2 ? 2.5 : -2.5) - 2} r="4.4" fill="#fff" stroke={BLEU} strokeWidth="2"/>)}
    <circle cx={x0} cy="156" r="4.6" fill={ORANGE}/>
    <text x={x0 + 10} y="152" fontSize="13" fontWeight="800" fill={ORANGE} {...halo}>b</text>
    <rect x="120" y="128" width="148" height="30" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>
    <text x="194" y="148" textAnchor="middle" fontSize="15" fontWeight="800" fill={K.txt}>S = a × E + b</text>
    <text x="150" y="192" textAnchor="middle" fontSize="12.5" fill={K.txt}>points mesurés, puis droite modèle</text>
    <text x="150" y="212" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>fonction affine : b = S quand E = 0</text>
  </g>);
}

// Carte 3 : sensibilité = coefficient directeur
export function SvgSensCarte() {
  const x0 = 46, y0 = 162;
  return cadre('La sensibilité d’un capteur est la variation de la grandeur de sortie quand la grandeur d’entrée varie d’une unité : sensibilité égale delta S divisé par delta E. C’est le coefficient directeur a de la caractéristique, et elle a une unité, par exemple des volts par kilopascal. Une caractéristique plus pentue correspond à un capteur plus sensible.', 256, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>La sensibilité</text>
    {axes(x0, y0, 150, 126)}
    <line x1={x0} y1="150" x2="186" y2="46" stroke={ORANGE} strokeWidth="2.4" strokeDasharray="5 4"/>
    <text x="116" y="72" textAnchor="end" fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>plus sensible</text>
    <line x1={x0} y1="150" x2="190" y2="96" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>
    <line x1="80" y1="137.3" x2="150" y2="137.3" stroke={VERT} strokeWidth="2.2"/>
    <line x1="150" y1="137.3" x2="150" y2="111" stroke={VERT} strokeWidth="2.2"/>
    <text x="115" y="154" textAnchor="middle" fontSize="13" fontWeight="800" fill={VERT} {...halo}>ΔE</text>
    <text x="156" y="129" fontSize="13" fontWeight="800" fill={VERT} {...halo}>ΔS</text>
    <rect x="200" y="58" width="90" height="62" rx="11" fill="#fff" stroke={VERT} strokeWidth="2"/>
    <text x="245" y="77" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>sensibilité</text>
    <FormuleSvg x={245} y={104} s={15} w={800} c={K.txt} a="middle" parts={['= ', { h: 'ΔS', b: 'ΔE' }, ' = a']} />
    <text x="150" y="198" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>variation de S quand E varie de 1 unité</text>
    <text x="150" y="218" textAnchor="middle" fontSize="12.5" fill={K.txt}>elle a une unité : unité de S par unité de E</text>
    <text x="150" y="238" textAnchor="middle" fontSize="12.5" fill={K.txt}>(par exemple V/kPa)</text>
  </g>);
}

// Carte 4 : étendue de mesure
export function SvgEtendueCarte() {
  const x0 = 40, y0 = 160;
  const path = 'M 40 148 C 60 147 66 146 76 140 L 196 62 C 210 53 224 49 268 47';
  return cadre('Un capteur ne s’utilise que sur son étendue de mesure, la plage de la grandeur d’entrée où la caractéristique suit le modèle. En dehors, la sortie sature : elle ne change presque plus quand l’entrée varie, et on ne peut plus en déduire la grandeur d’entrée.', 230, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>L’étendue de mesure</text>
    <rect x="76" y="40" width="120" height={y0 - 40} fill={VERT} opacity="0.12"/>
    <rect x="196" y="40" width="80" height={y0 - 40} fill={ROUGE} opacity="0.08"/>
    <rect x={x0} y="40" width="36" height={y0 - 40} fill={ROUGE} opacity="0.08"/>
    {axes(x0, y0, 240, 126)}
    <path d={path} fill="none" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>
    <text x="136" y="152" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={VERT} {...halo}>étendue de mesure</text>
    <text x="236" y="80" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE} {...halo}>sortie</text>
    <text x="236" y="96" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ROUGE} {...halo}>saturée</text>
    <text x="150" y="188" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>en dehors, S ne change presque plus :</text>
    <text x="150" y="208" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>on ne peut plus en déduire E</text>
  </g>);
}

// Carte 5 : de l'incertitude sur la sortie à l'incertitude sur l'entrée
export function SvgIncertCarte() {
  const x0 = 60, y0 = 150;
  return cadre('On mesure la sortie S, puis on lit l’entrée E sur la caractéristique. L’incertitude-type sur S se reporte sur E par la droite : u de E égale u de S divisé par la sensibilité. Plus le capteur est sensible, plus l’incertitude sur E est petite.', 262, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>De S mesurée à E déduite</text>
    <rect x={x0} y="74" width="116" height="22" fill={ORANGE} opacity="0.18"/>
    <rect x="138" y="74" width="37" height={y0 - 74} fill={BLEU} opacity="0.16"/>
    {axes(x0, y0, 200, 116)}
    <line x1={x0} y1="142" x2="236" y2="38" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>
    <line x1={x0} y1="85" x2="156" y2="85" stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4"/>
    <line x1="156" y1="85" x2="156" y2={y0} stroke={BLEU} strokeWidth="2" strokeDasharray="5 4"/>
    <text x={x0 - 6} y="89" textAnchor="end" fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>± u(S)</text>
    <text x="156" y={y0 + 17} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={BLEU}>± u(E)</text>
    <rect x="62" y="178" width="176" height="46" rx="11" fill="#fff" stroke={BLEU} strokeWidth="2"/>
    <FormuleSvg x={150} y={206} s={15} w={800} c={K.txt} a="middle" parts={['u(E) = ', { h: 'u(S)', b: 'sensibilité' }]} />
    <text x="150" y="246" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>plus sensible ⇒ u(E) plus petite</text>
  </g>);
}

// Carte 6 : choisir un capteur
export function SvgChoixCarte() {
  const x0 = 40, y0 = 150;
  return cadre('Pour choisir un capteur selon un cahier des charges : vérifier d’abord que toute la plage à mesurer est dans son étendue de mesure, puis que sa sensibilité donne une incertitude-type assez petite. Un capteur très sensible a souvent une étendue de mesure plus petite.', 262, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Choisir un capteur</text>
    {axes(x0, y0, 248, 116)}
    <rect x="70" y="38" width="150" height={y0 - 38} fill={VERT} opacity="0.10"/>
    <text x="145" y="52" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>plage à mesurer</text>
    <path d="M 40 140 L 150 66 C 160 59 170 57 200 56 L 270 55" fill="none" stroke={ORANGE} strokeWidth="2.8"/>
    <text x="162" y="80" fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>1 : très sensible</text>
    <line x1="40" y1="140" x2="270" y2="92" stroke={BLEU} strokeWidth="2.8"/>
    <text x="222" y="124" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={BLEU} {...halo}>2 : grande étendue</text>
    <text x="150" y="180" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>1. toute la plage dans l’étendue de mesure</text>
    <text x="150" y="202" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={K.txt}>2. sensibilité assez grande :</text>
    <FormuleSvg x={150} y={234} s={13} w={700} c={K.txt} a="middle" parts={['u(E) = ', { h: 'u(S)', b: 'sensibilité' }, ' assez petite']} />
  </g>);
}
