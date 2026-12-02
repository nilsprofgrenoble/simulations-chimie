// Cartes « À retenir » de la simulation 350 (électrolyseur, électrolyse de l’eau, tension seuil) et schéma neutre des exercices.
import { K, svgStyle } from "./schemaOutils";

const VERT = '#15803d', ROUGE = '#be123c', BLEU = '#0369a1', OR = '#b45309';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const cuve = (x0, x1, y0, y1) => <path d={`M${x0},${y0} L${x0},${y1} L${x1},${y1} L${x1},${y0}`} fill="#e0f2fe" stroke="#64748b" strokeWidth="2.4"/>;

export function SvgElectrolyseurCarte() {
  return cadre('Dans un électrolyseur, le générateur impose le sens du courant. L’électrode reliée à la borne plus est l’anode, où a lieu une oxydation ; l’électrode reliée à la borne moins est la cathode, où a lieu une réduction. Les électrons circulent de l’anode vers la cathode dans les fils ; le courant conventionnel va en sens inverse.', 246,
    <g>{t(150, 22, 'l’électrolyseur', { gras: true, size: 12.5 })}
      <rect x="100" y="34" width="100" height="26" rx="6" fill="#e2e8f0" stroke="#475569"/>{t(150, 52, 'générateur', { size: 11 })}{t(112, 52, '−', { gras: true, size: 14, fill: BLEU })}{t(188, 52, '+', { gras: true, size: 14, fill: ROUGE })}
      <polyline points="100,47 60,47 60,92" fill="none" stroke="#334155" strokeWidth="2"/><polyline points="200,47 240,47 240,92" fill="none" stroke="#334155" strokeWidth="2"/>
      <polygon points="55,62 65,62 60,72" fill={VERT}/>{t(48, 70, 'e⁻', { size: 10.5, gras: true, fill: VERT, a: 'end' })}<polygon points="235,72 245,72 240,62" fill={VERT}/>{t(252, 70, 'e⁻', { size: 10.5, gras: true, fill: VERT, a: 'start' })}
      <polygon points="66,72 76,72 71,62" fill="#64748b"/>{t(82, 70, 'I', { size: 10.5, gras: true, fill: '#64748b', a: 'start' })}<polygon points="224,62 234,62 229,72" fill="#64748b"/>{t(218, 70, 'I', { size: 10.5, gras: true, fill: '#64748b', a: 'end' })}
      {cuve(36, 264, 92, 150)}<rect x="56" y="88" width="8" height="58" fill="#475569"/><rect x="236" y="88" width="8" height="58" fill="#475569"/>
      {t(60, 82, 'cathode', { size: 11, gras: true, fill: BLEU })}{t(240, 82, 'anode', { size: 11, gras: true, fill: ROUGE })}
      {t(60, 166, 'réduction', { size: 11, fill: BLEU })}{t(240, 166, 'oxydation', { size: 11, fill: ROUGE })}
      {t(150, 192, 'électrodes : − = cathode, + = anode', { gras: true, size: 12 })}{t(150, 214, 'les électrons vont de l’anode à la cathode', { size: 11, fill: VERT, gras: true })}{t(150, 232, 'courant conventionnel I : sens inverse', { size: 11, fill: '#64748b', gras: true })}</g>);
}
export function SvgEauCarte() {
  return cadre('Électrolyse de l’eau acidifiée. À la cathode, réduction : 2 H plus plus 2 électrons donnent H2. À l’anode, oxydation : 2 H2O donnent O2 plus 4 H plus plus 4 électrons. Bilan : 2 H2O donne 2 H2 plus O2 : on recueille deux fois plus de volume de H2 que de O2.', 236,
    <g>{t(150, 22, 'électrolyse de l’eau', { gras: true, size: 12.5 })}
      {t(150, 52, 'cathode (−) : 2 H⁺ + 2 e⁻ = H₂', { size: 12, gras: true, fill: BLEU })}{t(150, 76, 'anode (+) : 2 H₂O = O₂ + 4 H⁺ + 4 e⁻', { size: 12, gras: true, fill: ROUGE })}
      {t(150, 106, 'bilan : 2 H₂O = 2 H₂ + O₂', { size: 14, gras: true })}
      <rect x="70" y="122" width="52" height="70" rx="6" fill="none" stroke="#64748b" strokeWidth="2"/><rect x="72" y="142" width="48" height="48" fill={BLEU} opacity="0.3"/>{t(96, 168, 'H₂', { gras: true, fill: BLEU })}
      <rect x="178" y="122" width="52" height="70" rx="6" fill="none" stroke="#64748b" strokeWidth="2"/><rect x="180" y="167" width="48" height="23" fill={ROUGE} opacity="0.3"/>{t(204, 182, 'O₂', { gras: true, fill: ROUGE })}
      {t(150, 214, 'V(H₂) = 2 × V(O₂)', { gras: true, size: 13, fill: VERT })}</g>);
}
export function SvgSeuilCarte() {
  return cadre('La tension seuil d’une électrolyse est la tension minimale pour qu’un courant circule. Elle vaut E de l’anode moins E de la cathode, soit E du couple oxydé à l’anode moins E du couple réduit à la cathode. En dessous, rien ne se passe.', 236,
    <g>{t(150, 22, 'la tension seuil', { gras: true, size: 12.5 })}
      <line x1="40" x2="40" y1="40" y2="150" stroke="#64748b" strokeWidth="2"/><polygon points="40,36 35,48 45,48" fill="#64748b"/>{t(22, 44, 'E', { size: 11, gras: true })}
      <line x1="40" x2="150" y1="64" y2="64" stroke={ROUGE} strokeWidth="3"/>{t(160, 68, 'anode : couple oxydé', { a: 'start', size: 11, fill: ROUGE, gras: true })}
      <line x1="40" x2="150" y1="130" y2="130" stroke={BLEU} strokeWidth="3"/>{t(160, 134, 'cathode : couple réduit', { a: 'start', size: 11, fill: BLEU, gras: true })}
      <line x1="95" x2="95" y1="70" y2="124" stroke={OR} strokeWidth="2.4"/><polygon points="95,124 90,112 100,112" fill={OR}/><polygon points="95,70 90,82 100,82" fill={OR}/>{t(106, 100, 'U seuil', { a: 'start', size: 12, fill: OR, gras: true })}
      {t(150, 174, 'U seuil = E(anode) − E(cathode)', { gras: true, size: 13.5 })}{t(150, 198, 'U < U seuil : pas de courant', { size: 11.5, fill: K.gris })}{t(150, 216, 'U > U seuil : électrolyse', { size: 11.5, fill: VERT, gras: true })}</g>);
}
export function EltSchema() {
  return cadre('Un électrolyseur : un générateur de tension relié à deux électrodes plongeant dans une solution.', 150,
    <g><rect x="100" y="22" width="100" height="24" rx="6" fill="#e2e8f0" stroke="#475569"/>{t(150, 39, 'générateur', { size: 10.5 })}{t(112, 39, '−', { gras: true, size: 13, fill: BLEU })}{t(188, 39, '+', { gras: true, size: 13, fill: ROUGE })}
      <polyline points="100,34 60,34 60,70" fill="none" stroke="#334155" strokeWidth="2"/><polyline points="200,34 240,34 240,70" fill="none" stroke="#334155" strokeWidth="2"/>
      {cuve(36, 264, 70, 122)}<rect x="56" y="66" width="8" height="52" fill="#475569"/><rect x="236" y="66" width="8" height="52" fill="#475569"/>{t(150, 142, 'solution aqueuse', { size: 10.5, fill: K.gris })}</g>);
}
