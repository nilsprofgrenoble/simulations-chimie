// Pictogrammes de danger SGH01 à SGH09 : fichiers officiels du système général harmonisé (ONU, domaine public), non redessinés ici ; et cartes « À retenir » de la simulation 360.
import { K, svgStyle } from "./schemaOutils";
import { PICTOS, IDP } from "./etiquetteModele";
import g01 from "../assets/ghs/ghs01.svg";
import g02 from "../assets/ghs/ghs02.svg";
import g03 from "../assets/ghs/ghs03.svg";
import g04 from "../assets/ghs/ghs04.svg";
import g05 from "../assets/ghs/ghs05.svg";
import g06 from "../assets/ghs/ghs06.svg";
import g07 from "../assets/ghs/ghs07.svg";
import g08 from "../assets/ghs/ghs08.svg";
import g09 from "../assets/ghs/ghs09.svg";
const NOIR = '#111827', ROUGE = '#d1131a', ORANGE = '#c2410c', VERT = '#15803d', BLEU = '#0369a1', VIOLET = '#6d28d9';
const URLS = { GHS01: g01, GHS02: g02, GHS03: g03, GHS04: g04, GHS05: g05, GHS06: g06, GHS07: g07, GHS08: g08, GHS09: g09 };

// Un pictogramme : taille en pixels ; halo = anneau orange qui pulse (élément mis en avant)
export function Picto({ g, taille = 64, halo = false, anim = false, titre = true }) {
  const P = PICTOS[g];
  return (
    <svg viewBox="-8 -8 116 116" width={taille} height={taille} role="img" aria-label={titre ? `Pictogramme ${g.replace('GHS', 'SGH')} : ${P.nom}, ${P.danger}` : undefined} style={{ display: 'block', overflow: 'visible' }}>
      {halo && <rect x="2" y="2" width="96" height="96" rx="8" transform="rotate(45 50 50) scale(1.16) translate(-7 -7)" fill="none" stroke="#f59e0b" strokeWidth="4">{anim && <animate attributeName="stroke-opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite"/>}</rect>}
      <image href={URLS[g]} x="0" y="0" width="100" height="100"/>
    </svg>);
}

// ---------- cartes ----------
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const pic = (g, x, y, s) => <image href={URLS[g]} x={x} y={y} width={s * 0.86} height={s * 0.86}/>;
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
