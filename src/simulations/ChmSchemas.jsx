// Cartes « À retenir » de la simulation 374 (chaîne de mesure : blocs, pont diviseur, adaptation à la pleine échelle, CAN, résolution, temps de réponse).
// Cas général (aucune valeur de la jauge). viewBox de 300 de large, textes de 12,5 à 15, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";

const BLEU = '#2563eb', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed', GRIS = '#64748b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const halo = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const fleche = (x1, y1, x2, y2, c = GRIS, w = 2.2) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 7; return (<g><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w}/>
  <polygon points={`${x2},${y2} ${x2 - l * Math.cos(a - 0.45)},${y2 - l * Math.sin(a - 0.45)} ${x2 - l * Math.cos(a + 0.45)},${y2 - l * Math.sin(a + 0.45)}`} fill={c}/></g>); };
const T = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a ?? 'middle'} fontSize={o.s ?? 12.5} fontWeight={o.g ? 800 : 500} fill={o.c ?? K.txt} {...(o.h ? halo : {})}>{s}</text>;

// Carte 1 : les blocs d'une chaîne de mesure
export function SvgChaineCarte() {
  const blocs = [['Capteur', BLEU, 'grandeur physique → électrique'], ['Conditionneur', BLEU, 'adapte le signal au CAN'], ['CAN', VIOLET, 'tension → nombre N'], ['Calculateur', '#0f766e', 'N → valeur de la grandeur'], ['Afficheur', VERT, 'représentation numérique']];
  return cadre('Une chaîne de mesure : le capteur transforme la grandeur physique en grandeur électrique, le conditionneur adapte ce signal au convertisseur analogique-numérique, le CAN le transforme en nombre, le calculateur en déduit la valeur de la grandeur et l’afficheur la montre.', 262, <g>
    {T(150, 24, 'La chaîne de mesure', { s: 14.5, g: 1 })}
    {blocs.map(([t, c, s], i) => <g key={t}>
      <rect x="16" y={38 + i * 44} width="104" height="30" rx="8" fill="#fff" stroke={c} strokeWidth="2.2"/>{T(68, 58 + i * 44, t, { g: 1, c })}
      <text x="128" y={58 + i * 44} fontSize="12.5" fill={K.txt}>{s}</text>
      {i < 4 && fleche(68, 68 + i * 44, 68, 82 + i * 44)}</g>)}
  </g>);
}

// Carte 2 : le pont diviseur de tension
export function SvgPontCarte() {
  return cadre('Un pont diviseur de tension : un générateur de tension E alimente en série une résistance fixe Rf et le capteur de résistance R. La tension Us aux bornes du capteur vaut E fois R divisé par R plus Rf. Elle varie quand R varie.', 236, <g>
    {T(150, 24, 'Le pont diviseur de tension', { s: 14.5, g: 1 })}
    <circle cx="52" cy="104" r="20" fill="#fff" stroke={K.txt} strokeWidth="2"/>{T(52, 109, 'E', { g: 1, s: 15 })}
    <path d="M 52 84 V 54 H 150 M 150 84 V 54" fill="none" stroke={K.txt} strokeWidth="2"/>
    <rect x="132" y="68" width="36" height="16" rx="3" fill="#fff" stroke={BLEU} strokeWidth="2.2" transform="translate(0,0)"/>
    <path d="M 150 84 V 98 M 150 128 V 142 H 52 V 124" fill="none" stroke={K.txt} strokeWidth="2"/>
    <rect x="132" y="98" width="36" height="30" rx="4" fill="#fff" stroke={ORANGE} strokeWidth="2.2"/>
    {T(150, 118, 'R', { g: 1, c: ORANGE, s: 14 })}{T(116, 80, 'Rf', { g: 1, c: BLEU, a: 'end' })}
    <line x1="178" y1="98" x2="178" y2="128" stroke={VERT} strokeWidth="2"/>{fleche(178, 128, 178, 98, VERT, 2)}
    {T(192, 118, 'Us', { g: 1, c: VERT, a: 'start', s: 14 })}
    <FormuleSvg x={150} y={176} s={15} w={800} parts={['Us = E × ', { h: 'R', b: 'R + Rf' }]}/>
    {T(150, 212, 'R varie : Us varie (pas de façon affine)', { s: 12.5 })}
  </g>);
}

// Carte 3 : adapter la tension à la pleine échelle du CAN, sans saturer
export function SvgAdaptationCarte() {
  const col = (x, titre, haut, c, note, sat = false) => <g>
    <rect x={x} y="46" width="56" height="130" rx="4" fill="#ede9fe" opacity="0.6"/>
    <rect x={x + 10} y={176 - haut} width="36" height={haut} rx="3" fill={c}/>
    {T(x + 28, 38, titre, { g: 1, s: 12.5, c })}
    {sat && <line x1={x - 4} x2={x + 60} y1="46" y2="46" stroke={ROUGE} strokeWidth="2.4"/>}
    {T(x + 28, 196, note, { s: 12.5 })}</g>;
  return cadre('Adapter le signal à la pleine échelle du convertisseur : sans amplification, la variation de tension n’occupe qu’une petite partie de la pleine échelle ; avec un facteur d’amplification trop grand, la sortie sature ; avec le bon facteur, la tension couvre presque toute la pleine échelle sans saturer.', 252, <g>
    {T(150, 24, 'Occuper la pleine échelle', { s: 14.5, g: 1 })}
    {col(18, 'trop peu', 34, BLEU, 'A trop petit')}{col(122, 'trop', 130, ROUGE, 'sature', true)}{col(226, 'juste', 112, VERT, 'A adapté')}
    {T(150, 222, 'Us max × A ≤ pleine échelle', { g: 1, s: 13 })}{T(150, 240, 'A max = Vsat / Us max', { s: 12.5, c: K.txt })}
  </g>);
}

// Carte 4 : le CAN (états, quantum, nombre N)
export function SvgCanCarte() {
  const marches = []; for (let k = 0; k < 6; k++) marches.push(`${40 + k * 36},${150 - k * 16} ${76 + k * 36},${150 - k * 16}`);
  return cadre('Un convertisseur analogique-numérique à n bits donne 2 puissance n nombres possibles, de 0 à 2 puissance n moins 1. Le quantum q est la largeur d’un pas : pleine échelle divisée par 2 puissance n moins 1. Le nombre N est la tension divisée par q, arrondie.', 258, <g>
    {T(150, 24, 'Le convertisseur (CAN)', { s: 14.5, g: 1 })}
    <path d={marches.map((m, i) => `${i ? 'L' : 'M'} ${m.replace(' ', ' L ')}`).join(' ')} fill="none" stroke={VIOLET} strokeWidth="3"/>
    <line x1="40" y1="166" x2="262" y2="166" stroke={K.txt} strokeWidth="1.8"/><line x1="40" y1="166" x2="40" y2="50" stroke={K.txt} strokeWidth="1.8"/>
    {T(268, 170, 'U', { g: 1, a: 'start' })}{T(30, 54, 'N', { g: 1, a: 'end' })}
    <line x1="112" y1="177" x2="148" y2="177" stroke={VERT} strokeWidth="2"/>{T(130, 191, 'q', { g: 1, c: VERT })}
    {T(150, 214, 'n bits : 2ⁿ nombres, de 0 à 2ⁿ − 1', { g: 1, s: 13 })}
    <FormuleSvg x={150} y={242} s={13.5} w={800} parts={['q = ', { h: 'pleine échelle', b: '2ⁿ − 1' }, '   N ≈ ', { h: 'U', b: 'q' }]}/>
  </g>);
}

// Carte 5 : la résolution de la chaîne
export function SvgResolutionCarte() {
  return cadre('La résolution d’une chaîne de mesure est la plus petite variation de la grandeur mesurée que le CAN peut distinguer : le quantum divisé par la sensibilité de la chaîne. Plus la sensibilité est grande, meilleure est la résolution ; plus le CAN a de bits, plus le quantum est petit.', 250, <g>
    {T(150, 24, 'La résolution', { s: 14.5, g: 1 })}
    <FormuleSvg x={150} y={74} s={15} w={800} parts={['résolution = ', { h: 'q', b: 's' }]}/>
    {T(150, 106, 's : sensibilité de la chaîne (V par cm)', { s: 12.5 })}
    <rect x="22" y="124" width="124" height="44" rx="9" fill="#fff" stroke={VERT} strokeWidth="2.2"/>{T(84, 142, 'plus de bits', { g: 1, c: VERT })}{T(84, 159, 'q plus petit', { s: 12.5 })}
    <rect x="154" y="124" width="124" height="44" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2.2"/>{T(216, 142, 'plus d’amplification', { g: 1, c: BLEU, s: 12 })}{T(216, 159, 's plus grande', { s: 12.5 })}
    {T(150, 198, 'dans les deux cas : résolution plus fine', { g: 1, s: 13 })}
    {T(150, 220, 'la pleine échelle doit rester couverte', { s: 12.5 })}
  </g>);
}

// Carte 6 : temps de réponse à 90 %
export function SvgReponseCarte() {
  const pts = []; for (let k = 0; k <= 40; k++) { const t = k * 0.25; pts.push(`${50 + t * 22},${150 - 90 * (1 - Math.exp(-t / 1.6))}`); }
  return cadre('Le temps de réponse à 90 pour cent est la durée après laquelle la sortie atteint 90 pour cent de son écart final, après un changement brusque de la grandeur d’entrée. Pour un système du premier ordre de constante de temps tau, il vaut environ 2,3 fois tau. Il faut attendre ce temps avant de lire la mesure.', 250, <g>
    {T(150, 24, 'Le temps de réponse à 90 %', { s: 14.5, g: 1 })}
    <line x1="50" y1="154" x2="276" y2="154" stroke={K.txt} strokeWidth="1.8"/><line x1="50" y1="154" x2="50" y2="44" stroke={K.txt} strokeWidth="1.8"/>
    <polyline points={`50,150 50,60 276,60`} fill="none" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4"/>
    <line x1="50" y1="69" x2="276" y2="69" stroke={VERT} strokeWidth="1.6" strokeDasharray="3 3"/>
    <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3"/>
    <line x1="140" y1="69" x2="140" y2="154" stroke={ORANGE} strokeWidth="1.8" strokeDasharray="4 3"/><circle cx="140" cy="69" r="5" fill={ORANGE}/>
    {T(140, 170, 't90', { g: 1, c: ORANGE })}{T(268, 59, 'valeur finale', { a: 'end', s: 12, c: GRIS })}{T(268, 87, '90 %', { a: 'end', g: 1, c: VERT, h: 1 })}
    {T(150, 202, 't90 ≈ 2,3 τ  (premier ordre)', { g: 1, s: 13.5 })}{T(150, 224, 'attendre t90 avant de lire la mesure', { s: 12.5 })}
  </g>);
}
