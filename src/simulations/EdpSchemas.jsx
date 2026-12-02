// Cartes « À retenir » de la simulation 351 (électrodéposition) et schéma neutre des exercices.
import { K, svgStyle } from "./schemaOutils";

const VERT = '#15803d', ROUGE = '#be123c', BLEU = '#0369a1', OR = '#b45309';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const boite = (x, y, w, h, c) => <rect x={x} y={y} width={w} height={h} rx="8" fill="#fff" stroke={c} strokeWidth="2"/>;

export function SvgChargeCarte() {
  return cadre('Quantité d’électricité : Q est égale à I fois delta t, avec delta t en secondes. Q est aussi égale à la quantité d’électrons n de e moins fois la constante de Faraday F, qui vaut 96 500 coulombs par mole. On en déduit n de e moins égale Q divisée par F.', 226,
    <g>{t(150, 22, 'quantité d’électricité', { gras: true, size: 12.5 })}
      {boite(30, 36, 240, 44, OR)}{t(150, 64, 'Q = I × Δt   (Δt en s)', { gras: true, size: 14, fill: OR })}
      {t(150, 104, 'Q = n(e⁻) × F', { gras: true, size: 14, fill: BLEU })}
      {t(150, 134, 'F = 96 500 C/mol', { size: 12.5 })}
      <line x1="150" x2="150" y1="146" y2="160" stroke={K.gris} strokeWidth="2"/><polygon points="150,166 145,155 155,155" fill={K.gris}/>
      {boite(50, 172, 200, 40, VERT)}{t(150, 198, 'n(e⁻) = Q / F', { gras: true, size: 14, fill: VERT })}</g>);
}
export function SvgBilanCarte() {
  return cadre('Bilan de matière du dépôt : l’ion M z plus capte z électrons et donne le métal M. La quantité de métal est n de M égale n de e moins divisée par z. La masse est m égale n de M fois la masse molaire M.', 226,
    <g>{t(150, 22, 'du courant à la masse', { gras: true, size: 12.5 })}
      {t(150, 50, 'Mᶻ⁺ + z e⁻ = M', { gras: true, size: 15, fill: BLEU })}
      {boite(40, 66, 220, 34, OR)}{t(150, 89, 'n(M) = n(e⁻) / z', { gras: true, size: 14, fill: OR })}
      <polygon points="150,118 145,106 155,106" fill={K.gris} transform="rotate(180 150 112)"/><line x1="150" x2="150" y1="100" y2="114" stroke={K.gris} strokeWidth="2"/>
      {boite(40, 122, 220, 34, VERT)}{t(150, 145, 'm = n(M) × M', { gras: true, size: 14, fill: VERT })}
      {t(150, 182, 'z = nombre d’électrons par ion', { size: 11.5 })}{t(150, 202, 'M = masse molaire du métal (g/mol)', { size: 11.5 })}</g>);
}
export function SvgRendementCarte() {
  return cadre('Le rendement est la masse obtenue divisée par la masse théorique, multipliée par 100. La masse obtenue est inférieure ou égale à la masse théorique, car une partie du courant sert à d’autres réactions.', 226,
    <g>{t(150, 22, 'le rendement', { gras: true, size: 12.5 })}
      {boite(30, 36, 240, 44, OR)}{t(150, 64, 'R = m obtenue / m théorique × 100', { gras: true, size: 13, fill: OR })}
      <rect x="60" y="100" width="70" height="70" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5"/><rect x="170" y="100" width="70" height="56" rx="4" fill="#94a3b8" stroke="#64748b" strokeWidth="1.5" strokeDasharray="0"/>
      <rect x="170" y="100" width="70" height="14" fill="none" stroke="#94a3b8" strokeDasharray="4 3"/>
      {t(95, 190, 'm théorique', { size: 11.5 })}{t(205, 190, 'm obtenue', { size: 11.5 })}{t(150, 212, 'R ≤ 100 %', { gras: true, size: 12.5, fill: VERT })}</g>);
}
export function EdpSchema() {
  return cadre('Une cuve d’électrodéposition : un générateur impose l’intensité I pendant la durée delta t ; le métal se dépose sur la cathode.', 150,
    <g><rect x="100" y="22" width="100" height="24" rx="6" fill="#e2e8f0" stroke="#475569"/>{t(150, 39, 'générateur', { size: 10.5 })}{t(112, 39, '−', { gras: true, size: 13, fill: BLEU })}{t(188, 39, '+', { gras: true, size: 13, fill: ROUGE })}
      <polyline points="100,34 60,34 60,70" fill="none" stroke="#334155" strokeWidth="2"/><polyline points="200,34 240,34 240,70" fill="none" stroke="#334155" strokeWidth="2"/>
      <path d="M36,70 L36,122 L264,122 L264,70" fill="#e0f2fe" stroke="#64748b" strokeWidth="2.4"/><rect x="56" y="66" width="8" height="52" fill="#475569"/><rect x="236" y="66" width="8" height="52" fill="#475569"/>
      {t(150, 142, 'solution d’un sel métallique', { size: 10.5, fill: K.gris })}</g>);
}
