// Cartes « À retenir » de la simulation 344 (lumière polarisée, polariseur et analyseur, loi de Malus) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#be123c', OR = '#d97706', ORANGE = '#c2410c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const dir = a => [Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)];
// disque vu de face avec des flèches doubles (directions de vibration du champ électrique)
const Face = ({ cx, cy, r = 26, angles, c = OR, w = 2.4 }) => (
  <g><circle cx={cx} cy={cy} r={r} fill="#fff" stroke="#cbd5e1" strokeWidth="1.5"/>
    {angles.map((a, i) => { const [dx, dy] = dir(a); return <line key={i} x1={cx - dx * (r - 4)} y1={cy - dy * (r - 4)} x2={cx + dx * (r - 4)} y2={cy + dy * (r - 4)} stroke={c} strokeWidth={w} strokeLinecap="round"/>; })}</g>);
// filtre vu de face (rayures parallèles à l’axe)
const Filtre = ({ cx, cy, r = 24, a, c }) => {
  const [dx, dy] = dir(a), L = [];
  for (let k = -3; k <= 3; k++) { const o = k * r / 3.6, h = Math.sqrt(Math.max(0, r * r - o * o)) - 2; L.push(<line key={k} x1={cx + o * -dy - dx * h} y1={cy + o * dx - dy * h} x2={cx + o * -dy + dx * h} y2={cy + o * dx + dy * h} stroke={c} strokeWidth="1.6" opacity="0.75"/>); }
  return <g><circle cx={cx} cy={cy} r={r} fill="rgba(186,230,253,0.3)" stroke={c} strokeWidth="2.2"/>{L}</g>;
};

export function SvgNatPolCarte() {
  return cadre('Lumière naturelle : toutes les directions de vibration du champ électrique. Lumière polarisée rectilignement : une seule direction. Un polariseur transforme l’une en l’autre.', 232,
    <g>{t(150, 24, 'direction de polarisation', { gras: true, size: 12.5 })}{t(150, 42, '= direction du champ électrique E', { size: 11.5 })}
      <Face cx={62} cy={100} angles={[0, 36, 72, 108, 144]}/><Face cx={150} cy={100} angles={[0]}/><Face cx={238} cy={100} angles={[0, 0, 0]} c={OR}/>
      {t(62, 146, 'naturelle', { gras: true, size: 12 })}{t(62, 162, 'toutes les directions', { size: 10.5 })}
      {t(150, 146, 'polarisée', { gras: true, size: 12, fill: VERT })}{t(150, 162, 'une seule direction', { size: 10.5 })}
      <line x1="196" x2="204" y1="100" y2="100" stroke="none"/>
      {t(150, 196, 'polariseur : naturelle → polarisée', { gras: true, fill: BLEU, size: 12 })}{t(150, 216, 'exemple de lumière naturelle : le Soleil', { size: 11, fill: K.gris })}</g>);
}
export function SvgFiltresCarte() {
  const cas = [['axes parallèles', 0, 'inchangée', VERT], ['axes croisés', 90, 'extinction', ROUGE], ['entre les deux', 45, 'atténuée', OR]];
  return cadre('Polariseur puis analyseur : axes parallèles, la lumière passe sans changement ; axes perpendiculaires, extinction ; angle intermédiaire, la lumière est atténuée.', 232,
    <g>{t(150, 24, 'polariseur, puis analyseur', { gras: true, size: 12.5 })}
      {cas.map(([nom, a, res, c], k) => { const cx = 50 + k * 100; return <g key={nom}>
        <Filtre cx={cx - 16} cy={92} r={22} a={0} c={BLEU}/><Filtre cx={cx + 16} cy={92} r={22} a={a} c={VERT}/>
        {t(cx, 138, nom, { gras: true, size: 11 })}{t(cx, 156, res, { gras: true, size: 12, fill: c })}</g>; })}
      {t(150, 192, 'seule une lumière déjà polarisée peut être éteinte', { size: 11, fill: K.gris })}{t(150, 212, 'par un analyseur croisé avec elle', { size: 11, fill: K.gris })}</g>);
}
export function SvgMalusCarte() {
  const pts = Array.from({ length: 61 }, (_, k) => { const p = k * 3; return `${(40 + p / 180 * 220).toFixed(1)},${(150 - Math.cos(p * Math.PI / 180) ** 2 * 80).toFixed(1)}`; }).join(' ');
  return cadre('Pour aller plus loin : loi de Malus. L’intensité transmise par l’analyseur vaut I0 cos carré phi, où phi est l’angle entre la direction de polarisation et l’axe de l’analyseur.', 232,
    <g>{t(150, 22, '★ Pour aller plus loin', { gras: true, size: 12, fill: ORANGE })}{t(150, 46, 'loi de Malus : I = I₀ cos² φ', { gras: true, size: 15 })}
      <line x1="40" x2="270" y1="150" y2="150" stroke="#94a3b8"/><line x1="40" x2="40" y1="62" y2="152" stroke="#94a3b8"/><polyline points={pts} fill="none" stroke={BLEU} strokeWidth="2.4"/>
      {t(40, 168, '0°', { size: 10.5 })}{t(150, 168, '90°', { size: 10.5 })}{t(260, 168, '180°', { size: 10.5 })}{t(150, 184, 'φ', { gras: true, size: 12 })}
      {t(28, 76, 'I₀', { size: 10.5 })}{t(150, 210, 'φ = 0° : tout passe ; φ = 90° : rien ne passe', { size: 11, fill: K.gris })}</g>);
}
export function PolSchema({ type2: type = 'naturelle' }) {
  if (type === 'filtres') return cadre('Un polariseur suivi d’un analyseur dont l’axe peut tourner.', 150,
    <g><circle cx="40" cy="75" r="14" fill="#fef3c7" stroke={OR} strokeWidth="2"/><line x1="56" x2="256" y1="75" y2="75" stroke="#fde68a" strokeWidth="4"/>
      <Filtre cx={110} cy={75} r={32} a={0} c={BLEU}/><Filtre cx={190} cy={75} r={32} a={35} c={VERT}/>
      {t(110, 30, 'polariseur', { size: 11, fill: BLEU, gras: true })}{t(190, 30, 'analyseur', { size: 11, fill: VERT, gras: true })}<circle cx="266" cy="75" r="14" fill="#0f172a"/></g>);
  return cadre('Une lampe de lumière naturelle éclaire un polariseur.', 150,
    <g><circle cx="40" cy="75" r="14" fill="#fef3c7" stroke={OR} strokeWidth="2"/><line x1="56" x2="256" y1="75" y2="75" stroke="#fde68a" strokeWidth="4"/>
      <Filtre cx={150} cy={75} r={32} a={20} c={BLEU}/>{t(150, 30, 'polariseur', { size: 11, fill: BLEU, gras: true })}<circle cx="266" cy="75" r="14" fill="#0f172a"/></g>);
}
