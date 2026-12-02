// Pictogrammes de danger SGH01 à SGH09 (dessinés ici, style réglementaire : losange à bord rouge, symbole noir) et cartes « À retenir » de la simulation 360.
import { K, svgStyle } from "./schemaOutils";
import { PICTOS, IDP } from "./etiquetteModele";
const NOIR = '#111827', ROUGE = '#d1131a', ORANGE = '#c2410c', VERT = '#15803d', BLEU = '#0369a1', VIOLET = '#6d28d9';

// Symboles dessinés dans un carré 100 × 100 (le losange occupe tout le carré ; les symboles restent dans la zone centrale)
const FLAMME = (anim, dy = 0) => {
  const d = 'M50 24 C54 36 66 40 66 56 C66 68 58 76 50 76 C42 76 34 68 34 56 C34 48 39 44 42 36 C45 41 47 40 50 24 Z';
  return (<g transform={`translate(0 ${dy})`}><g transform="translate(50 76)"><g>{anim && <animateTransform attributeName="transform" type="scale" values="1 1;1.05 1.1;0.97 0.94;1 1" dur="1.3s" repeatCount="indefinite"/>}
    <path transform="translate(-50 -76)" d={d} fill={NOIR}/><path transform="translate(-50 -76)" d="M50 52 C53 58 58 60 58 66 C58 71 54 74 50 74 C46 74 42 71 42 66 C42 62 46 60 50 52 Z" fill="#fff"/></g></g></g>);
};
const SYMBOLES = {
  GHS01: (a) => (<g><circle cx="46" cy="60" r="14" fill={NOIR}/><path d="M53 50 L60 41" stroke={NOIR} strokeWidth="3.5" strokeLinecap="round"/>
    <g stroke={NOIR} strokeWidth="3" strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map(ang => { const r = ang * Math.PI / 180; return <line key={ang} x1={64 + Math.cos(r) * 4} y1={36 + Math.sin(r) * 4} x2={64 + Math.cos(r) * 11} y2={36 + Math.sin(r) * 11}/>; })}
      {a && <animate attributeName="stroke-width" values="3;1.5;3" dur="1s" repeatCount="indefinite"/>}</g></g>),
  GHS02: (a) => FLAMME(a),
  GHS03: (a) => (<g><circle cx="50" cy="68" r="12" fill="none" stroke={NOIR} strokeWidth="5"/>{FLAMME(a, -14)}</g>),
  GHS04: () => (<g><rect x="41" y="38" width="18" height="38" rx="9" fill={NOIR}/><rect x="45" y="29" width="10" height="12" rx="2" fill={NOIR}/><rect x="40" y="26" width="20" height="5" rx="2" fill={NOIR}/><rect x="44" y="46" width="12" height="3" fill="#fff"/></g>),
  GHS05: (a) => (<g><path d="M27 27 L40 21 L47 36 L34 42 Z" fill={NOIR}/>
    <circle cx="46" cy="46" r="3" fill={NOIR}>{a && <animate attributeName="cy" values="42;58;42" dur="1.4s" repeatCount="indefinite"/>}</circle><circle cx="54" cy="52" r="3" fill={NOIR}>{a && <animate attributeName="cy" values="48;62;48" dur="1.4s" begin="0.5s" repeatCount="indefinite"/>}</circle>
    <path d="M26 66 L52 66 L52 72 L26 72 Z" fill={NOIR}/><path d="M58 76 L58 56 Q58 52 62 52 Q64 52 64 56 L64 50 Q64 46 68 46 Q71 46 71 50 L71 52 Q74 50 76 54 L76 66 Q76 76 66 76 Z" fill={NOIR}/></g>),
  GHS06: () => (<g><g stroke={NOIR} strokeWidth="5" strokeLinecap="round"><line x1="30" y1="72" x2="70" y2="54"/><line x1="30" y1="54" x2="70" y2="72"/></g>
    <circle cx="50" cy="42" r="14" fill={NOIR}/><rect x="43" y="50" width="14" height="10" rx="2" fill={NOIR}/><circle cx="44.5" cy="42" r="3.6" fill="#fff"/><circle cx="55.5" cy="42" r="3.6" fill="#fff"/><path d="M48.5 50 L50 46.5 L51.5 50 Z" fill="#fff"/></g>),
  GHS07: (a) => (<g><rect x="45.5" y="27" width="9" height="30" rx="4.5" fill={NOIR}/><circle cx="50" cy="68" r="5.2" fill={NOIR}>{a && <animate attributeName="r" values="5.2;6.4;5.2" dur="1.2s" repeatCount="indefinite"/>}</circle></g>),
  GHS08: () => (<g><circle cx="50" cy="35" r="8.5" fill={NOIR}/><path d="M29 75 C29 58 38 49 50 49 C62 49 71 58 71 75 Z" fill={NOIR}/>
    <polygon points="50,53 52.6,59 59,59.6 54.2,63.8 55.6,70 50,66.8 44.4,70 45.8,63.8 41,59.6 47.4,59" fill="#fff"/></g>),
  GHS09: () => (<g><g stroke={NOIR} strokeWidth="3.4" strokeLinecap="round" fill="none"><line x1="34" y1="74" x2="34" y2="40"/><path d="M34 52 L26 44"/><path d="M34 46 L42 38"/><path d="M34 60 L42 54"/></g>
    <ellipse cx="62" cy="58" rx="10" ry="5.5" fill={NOIR}/><path d="M71 58 L79 52 L79 64 Z" fill={NOIR}/><circle cx="56" cy="56.5" r="1.6" fill="#fff"/><path d="M24 76 Q32 72 40 76 T56 76 T72 76" stroke={NOIR} strokeWidth="3" fill="none" strokeLinecap="round"/></g>),
};
// Un pictogramme : taille en pixels ; halo = anneau orange qui pulse (élément mis en avant) ; anim = symbole animé
export function Picto({ g, taille = 64, halo = false, anim = false, titre = true }) {
  const P = PICTOS[g];
  return (
    <svg viewBox="-8 -8 116 116" width={taille} height={taille} role="img" aria-label={titre ? `Pictogramme ${g.replace('GHS', 'SGH')} : ${P.nom}, ${P.danger}` : undefined} style={{ display: 'block', overflow: 'visible' }}>
      {halo && <rect x="2" y="2" width="96" height="96" rx="8" transform="rotate(45 50 50) scale(1.16) translate(-7 -7)" fill="none" stroke="#f59e0b" strokeWidth="4">{anim && <animate attributeName="stroke-opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite"/>}</rect>}
      <polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke={ROUGE} strokeWidth="9" strokeLinejoin="miter"/>
      {SYMBOLES[g](anim)}
    </svg>);
}

// ---------- cartes ----------
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const pic = (g, x, y, s) => <g transform={`translate(${x} ${y}) scale(${s / 116})`}><g transform="translate(8 8)"><polygon points="50,2 98,50 50,98 2,50" fill="#fff" stroke={ROUGE} strokeWidth="9"/>{SYMBOLES[g](false)}</g></g>;
export function PicSvg({ g, x, y, s }) { return pic(g, x, y, s); }
const badge = (x, y, n) => <g><circle cx={x} cy={y} r="9" fill={ORANGE}/><text x={x} y={y + 4.2} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{n}</text></g>;

export function SvgEtiquetteCarte() {
  return cadre('Une étiquette CLP comporte cinq zones : 1 le nom du produit, 2 les pictogrammes de danger, 3 la mention d’avertissement Danger ou Attention, 4 les mentions de danger H qui décrivent le danger, 5 les conseils de prudence P qui disent quoi faire.', 250,
    <g>{t(150, 24, 'l’étiquette CLP : 5 zones', { gras: true })}
      <rect x="14" y="36" width="272" height="200" rx="8" fill="#fff" stroke={K.txt} strokeWidth="2"/>
      {badge(30, 54, 1)}{t(48, 58, 'Nom du produit', { a: 'start', gras: true, size: 13 })}
      {badge(30, 100, 2)}{pic('GHS02', 52, 72, 54)}{pic('GHS07', 112, 72, 54)}{t(236, 92, 'pictogrammes', { a: 'middle', size: 12.5 })}{t(236, 107, 'de danger', { size: 12.5 })}
      {badge(30, 146, 3)}{t(48, 150, 'Danger  ou  Attention', { a: 'start', gras: true, size: 13, fill: ROUGE })}
      {badge(30, 178, 4)}{t(48, 182, 'H… : nature du danger', { a: 'start', size: 13 })}
      {badge(30, 210, 5)}{t(48, 214, 'P… : que faire ?', { a: 'start', size: 13 })}
    </g>);
}
export function SvgPictosCarte() {
  const nom = { GHS01: 'explosif', GHS02: 'inflammable', GHS03: 'comburant', GHS04: 'gaz sous pression', GHS05: 'corrosif', GHS06: 'toxique', GHS07: 'irritant, nocif', GHS08: 'danger santé', GHS09: 'environnement' };
  return cadre('Les neuf pictogrammes de danger : explosif, inflammable, comburant, gaz sous pression, corrosif, toxique, irritant ou nocif, danger grave pour la santé, danger pour l’environnement.', 304,
    <g>{t(150, 24, '9 pictogrammes, 9 dangers', { gras: true })}
      {IDP.map((g, i) => { const c = i % 3, r = Math.floor(i / 3), x = 20 + c * 92, y = 36 + r * 84; return <g key={g}>{pic(g, x + 4, y, 66)}{t(x + 37, y + 78, nom[g], { size: 12 })}</g>; })}
    </g>);
}
export function SvgHPCarte() {
  return cadre('Mentions de danger H : série 2 dangers physiques, série 3 dangers pour la santé, série 4 dangers pour l’environnement. Conseils de prudence P : série 1 général, 2 prévention, 3 intervention, 4 stockage, 5 élimination.', 262,
    <g>{t(150, 24, 'lire les codes H et P', { gras: true })}
      <rect x="14" y="38" width="272" height="86" rx="9" fill="#fff" stroke={ORANGE} strokeWidth="2"/>{t(150, 58, 'H = nature du danger', { gras: true, fill: ORANGE })}
      {t(30, 80, 'H2xx', { a: 'start', gras: true })}{t(80, 80, 'dangers physiques', { a: 'start' })}{t(30, 99, 'H3xx', { a: 'start', gras: true })}{t(80, 99, 'dangers pour la santé', { a: 'start' })}{t(30, 118, 'H4xx', { a: 'start', gras: true })}{t(80, 118, 'dangers pour l’environnement', { a: 'start' })}
      <rect x="14" y="134" width="272" height="116" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>{t(150, 154, 'P = que faire ?', { gras: true, fill: BLEU })}
      {[['P1xx', 'général'], ['P2xx', 'prévention'], ['P3xx', 'intervention (accident)'], ['P4xx', 'stockage'], ['P5xx', 'élimination']].map(([c, s], i) => <g key={c}>{t(30, 176 + i * 15, c, { a: 'start', gras: true })}{t(80, 176 + i * 15, s, { a: 'start' })}</g>)}
    </g>);
}
export function SvgStockageCarte() {
  return cadre('Stockage : ne pas ranger ensemble un comburant et un produit inflammable ; ne pas ranger ensemble un acide et une base ; un produit toxique se garde sous clef.', 252,
    <g>{t(150, 24, 'ranger en sécurité', { gras: true })}
      <rect x="14" y="38" width="272" height="62" rx="9" fill="#fff" stroke={ROUGE} strokeWidth="2"/>{pic('GHS03', 28, 44, 50)}{t(150, 76, '✕', { size: 26, gras: true, fill: ROUGE })}{pic('GHS02', 222, 44, 50)}
      <rect x="14" y="108" width="272" height="62" rx="9" fill="#fff" stroke={ROUGE} strokeWidth="2"/>{t(66, 146, 'acide', { gras: true, size: 15, fill: BLEU })}{t(150, 146, '✕', { size: 26, gras: true, fill: ROUGE })}{t(234, 146, 'base', { gras: true, size: 15, fill: VIOLET })}
      <rect x="14" y="178" width="272" height="62" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/>{pic('GHS06', 28, 184, 50)}{t(186, 206, 'toxique : sous clef', { gras: true, size: 13 })}{t(186, 224, '(conseil P405)', { size: 12 })}
    </g>);
}
// Schéma neutre des exercices : l’étiquette et ses cinq zones (sans valeur)
export function EtiqSchema() { return <SvgEtiquetteCarte/>; }
