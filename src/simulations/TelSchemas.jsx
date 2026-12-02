// Cartes « À retenir » de la simulation 342 (télescope de Newton, mise au point, grossissement) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#be123c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const arcM = (x, cy, R, h) => { const d = R - Math.sqrt(R * R - h * h); return `M${x - d},${cy - h} A${R},${R} 0 0 1 ${x - d},${cy + h}`; };
// montage de Newton : miroir à droite, miroir plan en H, oculaire au-dessus
function Montage({ x0, y0, k = 1, afocal = false }) {
  const xS = x0 + 200 * k, xH = x0 + 70 * k, yO = y0 - 70 * k, yA1 = y0 - 40 * k;
  return (<g>
    <line x1={x0 - 10} x2={xS} y1={y0} y2={y0} stroke="#94a3b8" strokeWidth="1.2"/><path d={arcM(xS, y0, 280 * k, 46 * k)} fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round"/>
    <line x1={x0 - 10} x2={xS} y1={y0 - 28 * k} y2={y0 - 28 * k} stroke={BLEU} strokeWidth="2"/><line x1={x0 - 10} x2={xS} y1={y0 + 28 * k} y2={y0 + 28 * k} stroke={BLEU} strokeWidth="2"/>
    <line x1={xS} y1={y0 - 28 * k} x2={xH + 8} y2={y0 - 2} stroke={BLEU} strokeWidth="2"/><line x1={xS} y1={y0 + 28 * k} x2={xH - 8} y2={y0 + 2} stroke={BLEU} strokeWidth="2"/>
    <line x1={xH - 12} y1={y0 - 12} x2={xH + 12} y2={y0 + 12} stroke={NOIR} strokeWidth="4.5" strokeLinecap="round"/>
    <line x1={xH + 8} y1={y0 - 2} x2={xH} y2={yA1} stroke={BLEU} strokeWidth="2"/><line x1={xH - 8} y1={y0 + 2} x2={xH} y2={yA1} stroke={BLEU} strokeWidth="2" opacity="0"/>
    <circle cx={xH} cy={yA1} r="4" fill={ROUGE}/>{t(xH + 24, yA1 + 3, 'A₁B₁', { a: 'start', gras: true, fill: ROUGE, size: 11.5 })}
    <ellipse cx={xH} cy={yO} rx="4" ry="12" fill="#bae6fd" stroke={BLEU} strokeWidth="1.8"/>
    {afocal ? <g stroke={ORANGE} strokeWidth="2"><line x1={xH - 6} x2={xH - 6} y1={yO - 14} y2={yO - 40}/><line x1={xH + 6} x2={xH + 6} y1={yO - 14} y2={yO - 40}/></g> : null}
    {t(xS - 4, y0 + 56 * k, 'miroir primaire', { a: 'end', gras: true, size: 11 })}{t(xH - 14, y0 + 30, 'miroir plan', { a: 'end', gras: true, size: 11 })}{t(xH + 12, yO - 20, 'oculaire', { a: 'start', gras: true, size: 11 })}
  </g>);
}
export function SvgNewtonCarte() {
  return cadre('Télescope de Newton : le miroir sphérique concave est l’objectif ; un miroir plan à 45° renvoie le faisceau sur le côté ; l’image intermédiaire A1B1 se forme dans le plan focal du miroir et l’oculaire, une lentille convergente, la regarde.', 250,
    <g><Montage x0={20} y0={150}/>{t(150, 212, 'objectif : miroir concave · oculaire : lentille', { gras: true, size: 12 })}{t(150, 232, 'A₁B₁ dans le plan focal du miroir : A₁B₁ = f₁′ θ', { size: 11.5, fill: K.gris })}</g>);
}
export function SvgMiseCarte() {
  return cadre('Mise au point d’un télescope de Newton : l’image intermédiaire A1B1 est placée au foyer de l’oculaire, donc SH plus HO vaut f1 prime plus f2 prime, et l’image définitive est à l’infini.', 250,
    <g><Montage x0={20} y0={150} afocal/>{t(150, 212, 'A₁B₁ au foyer de l’oculaire : image à l’infini', { gras: true, size: 12 })}{t(150, 232, 'SH + HO = f₁′ + f₂′', { size: 13, gras: true, fill: VERT })}</g>);
}
export function SvgGrossissementCarte() {
  return cadre('Grossissement d’un télescope : G égale f1 prime sur f2 prime. Avec un oculaire plus court, le grossissement augmente, mais le faisceau qui entre dans l’œil est plus étroit, donc l’image est plus sombre, et le champ est plus petit.', 230,
    <g>{t(150, 40, 'G = f₁′ / f₂′ = θ′ / θ₀', { size: 16, gras: true })}
      <rect x="24" y="62" width="120" height="94" rx="10" fill="#fff" stroke={K.clair}/><rect x="156" y="62" width="120" height="94" rx="10" fill="#fff" stroke={K.clair}/>
      {t(84, 84, 'oculaire long', { gras: true, size: 12 })}{t(84, 106, 'G petit', { size: 11.5 })}{t(84, 126, 'image claire', { size: 11.5, fill: VERT, gras: true })}{t(84, 146, 'grand champ', { size: 11.5, fill: VERT, gras: true })}
      {t(216, 84, 'oculaire court', { gras: true, size: 12 })}{t(216, 106, 'G grand', { size: 11.5 })}{t(216, 126, 'image sombre', { size: 11.5, fill: ROUGE, gras: true })}{t(216, 146, 'petit champ', { size: 11.5, fill: ROUGE, gras: true })}
      {t(150, 190, 'cercle oculaire : D / G (D : diamètre du miroir)', { size: 11.5, fill: K.gris })}{t(150, 210, 'choisir l’oculaire selon l’objet observé', { size: 11.5, fill: K.gris })}</g>);
}
export function TelSchema({ type2: type = 'newton' }) {
  if (type === 'oculaire') return (
    <Cad h={170} titre="Deux oculaires de focales différentes, l’un long et l’autre court">
      <g><ellipse cx="150" cy="85" rx="7" ry="40" fill="#bae6fd" stroke={BLEU} strokeWidth="2"/><ellipse cx="330" cy="85" rx="5" ry="34" fill="#bae6fd" stroke={BLEU} strokeWidth="2"/>{t(150, 145, 'oculaire long', { gras: true })}{t(330, 145, 'oculaire court', { gras: true })}</g>
    </Cad>);
  return (
    <Cad h={220} titre="Un télescope de Newton : miroir primaire, miroir plan à 45° et oculaire">
      <g><Montage x0={60} y0={150} k={1.45}/></g>
    </Cad>);
}
