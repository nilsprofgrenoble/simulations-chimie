// Cartes « À retenir » de la simulation 356 (hydrogène labile, mésomérie et acidité, flèches courbes acide + base) et schéma neutre des exercices.
import { K, svgStyle } from "./schemaOutils";
const VERT = '#15803d', ORANGE = '#c2410c', BLEU = '#0369a1', VIOLET = '#6d28d9', NOIR = '#1e293b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const lp = (x, y, ang) => { const a = (ang * Math.PI) / 180, cx = x + Math.cos(a) * 11, cy = y + Math.sin(a) * 11, tx = -Math.sin(a) * 4, ty = Math.cos(a) * 4; return <line x1={cx - tx} y1={cy - ty} x2={cx + tx} y2={cy + ty} stroke={NOIR} strokeWidth="2" strokeLinecap="round"/>; };
const chg = (x, y, p) => <g><circle cx={x} cy={y} r="6" fill="#fff" stroke={NOIR} strokeWidth="1.3"/><line x1={x - 3} x2={x + 3} y1={y} y2={y} stroke={NOIR} strokeWidth="1.5" strokeLinecap="round"/>{p && <line x1={x} x2={x} y1={y - 3} y2={y + 3} stroke={NOIR} strokeWidth="1.5" strokeLinecap="round"/>}</g>;
const bond = (x1, y1, x2, y2, c = NOIR) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="2.2" strokeLinecap="round"/>;

const O = (x, y) => <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={NOIR}>O</text>;
const dbl = (x, y1, y2) => <g>{bond(x - 3, y1, x - 3, y2)}{bond(x + 3, y1, x + 3, y2)}</g>;
export function SvgLabileCarte() {
  return cadre('L’hydrogène labile : un atome H lié à l’oxygène, très électronégatif, forme une liaison polarisée (H delta plus) et peut être cédé sous forme H plus. Un H lié à un carbone n’est pas labile. Un alcool R–OH et un acide carboxylique R–COOH ont chacun un seul H labile, celui du groupe O–H.', 252,
    <g>{t(150, 24, 'l’hydrogène labile', { gras: true })}
      <rect x="14" y="38" width="130" height="118" rx="9" fill="#fff" stroke={ORANGE} strokeWidth="2"/>{t(79, 58, 'O–H : labile', { gras: true, fill: ORANGE })}
      {bond(40, 108, 74, 97)}{O(84, 92)}{lp(84, 92, -120)}{lp(84, 92, -60)}{bond(94, 97, 116, 108)}
      <text x="128" y="114" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>H</text>
      {t(58, 76, 'δ−', { gras: true, fill: BLEU, size: 14 })}{t(128, 132, 'δ+', { gras: true, fill: ORANGE, size: 14 })}{t(79, 148, 'liaison polarisée', { size: 11.5 })}
      <rect x="156" y="38" width="130" height="118" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>{t(221, 58, 'C–H : pas labile', { gras: true, fill: BLEU })}
      {bond(180, 108, 202, 96)}{bond(202, 96, 222, 106)}<text x="236" y="112" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>H</text>{t(221, 148, 'liaison peu polarisée', { size: 11.5 })}
      <rect x="14" y="166" width="272" height="72" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/>
      {t(150, 188, 'alcool R–OH : 1 H labile', { gras: true, size: 12 })}{t(150, 208, 'acide carboxylique R–COOH : 1 H labile', { gras: true, size: 12 })}{t(150, 227, 'c’est toujours le H du groupe O–H', { size: 11.5 })}</g>);
}
export function SvgMesomerieCarte() {
  return cadre('Acidité et mésomérie : la base conjuguée d’un alcool, l’ion alcoolate, porte sa charge sur un seul oxygène ; celle d’un acide carboxylique, l’ion carboxylate, a deux formes mésomères et sa charge est répartie sur deux oxygènes. Plus la base conjuguée est stabilisée, plus l’acide est fort.', 282,
    <g>{t(150, 24, 'base conjuguée stable = acide plus fort', { gras: true, size: 12.5 })}
      <rect x="14" y="38" width="272" height="86" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2"/>
      {t(150, 58, 'ion alcoolate R–O⁻', { gras: true, fill: BLEU })}
      <g transform="translate(0,-5)"><text x="124" y="97" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>R</text>{bond(134, 92, 150, 92)}{O(160, 92)}{lp(160, 92, -90)}{lp(160, 92, 90)}{lp(160, 92, 0)}{chg(183, 78, false)}</g>
      {t(150, 114, 'charge sur 1 seul O : peu stable (pKa ≈ 16)', { size: 11.5 })}
      <rect x="14" y="134" width="272" height="138" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/>
      {t(150, 154, 'ion carboxylate R–COO⁻', { gras: true, fill: VERT })}
      <g transform="translate(0,12)"><text x="26" y="200" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>R</text>{bond(36, 195, 52, 195)}<text x="62" y="200" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>C</text>
      {dbl(62, 186, 174)}{O(62, 164)}{lp(62, 164, 180)}{lp(62, 164, 0)}{bond(62, 204, 62, 216)}{O(62, 226)}{lp(62, 226, 180)}{lp(62, 226, 90)}{lp(62, 226, -20)}{chg(80, 214, false)}
      <text x="150" y="203" fontSize="22" textAnchor="middle" fill={VIOLET}>↔</text>
      <text x="206" y="200" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>R</text>{bond(216, 195, 232, 195)}<text x="242" y="200" fontSize="15" fontWeight="800" textAnchor="middle" fill={NOIR}>C</text>
      {bond(242, 186, 242, 174)}{O(242, 164)}{lp(242, 164, 180)}{lp(242, 164, 0)}{lp(242, 164, -90)}{chg(260, 154, false)}{dbl(242, 204, 216)}{O(242, 226)}{lp(242, 226, 180)}{lp(242, 226, 0)}</g>
      {t(150, 264, 'charge répartie sur 2 O : stable (pKa ≈ 5)', { size: 11.5 })}</g>);
}
export function SvgFlechesAcideCarte() {
  return cadre('Mécanisme d’un acide avec une base : première flèche courbe du doublet de la base vers l’atome H labile de l’acide ; deuxième flèche de la liaison O–H vers l’atome d’oxygène. On obtient la base protonée et la base conjuguée de l’acide.', 232,
    <g>{t(150, 24, 'acide + base : deux flèches', { gras: true })}
      <rect x="14" y="38" width="272" height="112" rx="9" fill="#fff" stroke={VIOLET} strokeWidth="2"/>
      <text x="50" y="104" fontSize="16" fontWeight="800" textAnchor="middle" fill={NOIR}>B</text>{chg(66, 92, false)}{lp(50, 99, -90)}{lp(50, 99, 90)}{lp(50, 99, 180)}
      <text x="150" y="104" fontSize="16" fontWeight="800" textAnchor="middle" fill={NOIR}>H</text>{bond(160, 99, 186, 99)}<text x="204" y="104" fontSize="16" fontWeight="800" textAnchor="middle" fill={NOIR}>O</text>{lp(204, 99, -90)}{lp(204, 99, 90)}{bond(216, 99, 240, 99)}<text x="256" y="104" fontSize="14" fontWeight="800" textAnchor="middle" fill={NOIR}>R</text>
      <path d="M50 76 Q100 46 146 84" fill="none" stroke={VIOLET} strokeWidth="2.6" strokeLinecap="round"/><polygon points="148,87 136,83 146,76" fill={VIOLET}/>
      <path d="M172 90 Q186 66 200 80" fill="none" stroke={VIOLET} strokeWidth="2.6" strokeLinecap="round"/><polygon points="202,83 192,79 200,72" fill={VIOLET}/>
      {t(150, 134, 'doublet de B → H, puis liaison O–H → O', { size: 11.5 })}
      <rect x="14" y="160" width="272" height="60" rx="9" fill="#fff" stroke={VERT} strokeWidth="2"/>
      {t(150, 183, 'B⁻ + R–COOH → BH + R–COO⁻', { gras: true, size: 12.5 })}{t(150, 204, 'l’acide donne sa base conjuguée', { size: 11.5 })}</g>);
}
// schéma neutre des exercices : un acide cède H⁺ à une base
export function AciSchema() {
  return (
    <svg role="img" aria-label="Schéma général : un acide AH cède un ion H plus à une base B moins ; il se forme la base conjuguée A moins et BH." viewBox="0 0 300 120" width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
      <rect x="4" y="4" width="292" height="112" rx="14" fill="#f8fafc" stroke={K.clair}/>
      {t(150, 52, 'AH + B⁻ → A⁻ + BH', { gras: true, size: 15 })}
      {t(150, 84, 'le H labile de AH passe sur la base B⁻', { size: 11.5 })}{t(150, 102, 'A⁻ est la base conjuguée de l’acide AH', { size: 11.5 })}
    </svg>);
}
