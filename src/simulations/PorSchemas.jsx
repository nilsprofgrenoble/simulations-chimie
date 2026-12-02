// Cartes « À retenir » de la simulation 339 (porteuse et modulation, circuit accordé, sélectivité) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VIOLET = '#6d28d9', VERT = '#15803d';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const trace = (x0, y, h, n, f, amp, w = 220) => Array.from({ length: n + 1 }, (_, k) => `${k ? 'L' : 'M'}${x0 + k * (w / n)},${y - h * amp(k / n) * Math.cos(2 * Math.PI * f * k / n)}`).join(' ');

export function SvgPorteuseCarte() {
  return cadre('Modulation d’amplitude : un message de basse fréquence fait varier l’amplitude d’une porteuse de haute fréquence ; le signal modulé occupe la bande de fréquences f porteuse plus ou moins f message.', 232,
    <g>
      {t(150, 26, 'message', { size: 12, gras: true })}<path d={trace(40, 50, 14, 160, 2, () => 1)} fill="none" stroke={NOIR} strokeWidth="2"/>
      {t(150, 86, 'porteuse (f₍p₎ ≫ f₍m₎)', { size: 12, gras: true, fill: BLEU })}<path d={trace(40, 108, 14, 160, 16, () => 1)} fill="none" stroke={BLEU} strokeWidth="1.2"/>
      {t(150, 144, 'signal modulé', { size: 12, gras: true, fill: ORANGE })}<path d={trace(40, 168, 16, 220, 16, u => 0.55 + 0.4 * Math.cos(2 * Math.PI * 2 * u))} fill="none" stroke={ORANGE} strokeWidth="1.3"/>
      {t(150, 206, 'largeur de bande occupée : 2 f₍m₎', { size: 12, fill: K.gris })}
    </g>);
}
export function SvgSelectionCarte() {
  return cadre('Un circuit accordé fonctionne comme un filtre passe-bande centré sur f zéro ; seule la station dont la fréquence est dans la bande passante est bien reçue, les autres sont atténuées.', 236,
    <g>
      <line x1="30" x2="272" y1="160" y2="160" stroke={NOIR} strokeWidth="1.8"/>
      <path d="M30,158 C90,157 110,150 120,110 C130,40 140,36 150,36 C160,36 170,40 180,110 C190,150 210,157 272,158" fill="#ddd6fe" opacity="0.6" stroke={VIOLET} strokeWidth="2.4"/>
      {[[70, 64, 0.1], [150, 98, 1], [226, 70, 0.1]].map(([x, h, f], k) => <g key={k}><line x1={x} x2={x} y1="160" y2={160 - h} stroke="#94a3b8" strokeWidth="5" strokeLinecap="round"/><line x1={x} x2={x} y1="160" y2={160 - h * f} stroke={f > 0.5 ? VERT : '#be123c'} strokeWidth="5" strokeLinecap="round"/></g>)}
      {t(150, 182, 'f₀', { size: 14, gras: true, fill: VIOLET })}<line x1="120" x2="180" y1="132" y2="132" stroke={VIOLET} strokeDasharray="4 3"/>{t(150, 126, 'Δf', { size: 12, gras: true, fill: VIOLET })}
      {t(150, 208, 'f₀ = 1 / (2π √(LC))    Δf = f₀ / Q', { size: 12.5, gras: true })}
      {t(150, 226, 'plus Q est grand, plus la bande est étroite', { size: 11, fill: K.gris })}
    </g>);
}

export function PorSchema({ type2: type = 'modul' }) {
  if (type === 'spectre') return (
    <Cad h={200} titre="Trois stations de fréquences différentes sur un axe de fréquence, et la courbe d’un filtre passe-bande centrée sur l’une d’elles">
      <g>
        <line x1="40" x2="440" y1="160" y2="160" stroke={NOIR} strokeWidth="1.8"/>
        <path d="M40,158 C120,157 160,150 190,120 C215,40 225,36 240,36 C255,36 265,40 290,120 C320,150 360,157 440,158" fill="#ddd6fe" opacity="0.6" stroke={VIOLET} strokeWidth="2.4"/>
        {[[110, 'A'], [240, 'B'], [370, 'C']].map(([x, n]) => <g key={n}><line x1={x} x2={x} y1="160" y2="80" stroke="#64748b" strokeWidth="5" strokeLinecap="round"/><circle cx={x} cy="68" r="5" fill={NOIR}/>{t(x, 54, n, { size: 13, gras: true })}</g>)}
        {t(440, 184, 'fréquence', { size: 12, a: 'end', fill: K.gris })}
      </g>
    </Cad>);
  if (type === 'rlc') return (
    <Cad h={190} titre="Un circuit en série formé d’un générateur, d’une bobine d’inductance L, d’un condensateur de capacité C et d’un résistor R, avec la tension mesurée aux bornes du résistor">
      <g>
        <rect x="70" y="40" width="340" height="100" rx="8" fill="none" stroke={NOIR} strokeWidth="2.2"/>
        <circle cx="70" cy="90" r="16" fill="#f8fafc" stroke={NOIR} strokeWidth="2"/>{t(70, 95, '~', { size: 18, gras: true })}
        <rect x="120" y="30" width="60" height="20" rx="8" fill="#eff6ff" stroke={BLEU} strokeWidth="2"/>{t(150, 45, 'L', { size: 13, gras: true, fill: BLEU })}
        <rect x="230" y="30" width="50" height="20" rx="4" fill="#f5f3ff" stroke={VIOLET} strokeWidth="2"/>{t(255, 45, 'C', { size: 13, gras: true, fill: VIOLET })}
        <rect x="320" y="30" width="60" height="20" rx="4" fill="#fff7ed" stroke={ORANGE} strokeWidth="2"/>{t(350, 45, 'R', { size: 13, gras: true, fill: ORANGE })}
        {t(350, 78, 'U(R)', { size: 12.5, gras: true, fill: ORANGE })}
        {t(240, 172, 'circuit RLC série', { size: 12, fill: K.gris })}
      </g>
    </Cad>);
  return (
    <Cad h={190} titre="Deux signaux : un message lent et une porteuse rapide dont l’amplitude suit le message">
      <g>
        <path d={trace(40, 50, 18, 200, 3, () => 1, 400)} fill="none" stroke={NOIR} strokeWidth="2.2"/>
        <path d={trace(40, 135, 28, 480, 24, u => 0.55 + 0.4 * Math.cos(2 * Math.PI * 3 * u), 400)} fill="none" stroke={ORANGE} strokeWidth="1.3"/>
        {t(440, 28, 'message', { size: 12, a: 'end', fill: K.gris })}{t(440, 178, 'signal modulé', { size: 12, a: 'end', fill: ORANGE, gras: true })}
      </g>
    </Cad>);
}
