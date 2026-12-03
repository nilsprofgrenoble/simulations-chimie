// Cartes « À retenir » et schéma neutre de la simulation 365 « Extraire une espèce : quel solvant ? ».
import { K, svgStyle } from "./schemaOutils";
const ROUGE = '#b91c1c', VERT = '#15803d', BLEU = '#1d4ed8', VIOLET = '#7e22ce', EAU = '#bfdbfe', ORG = '#e9d5ff';

const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;

// Petite ampoule centrée en (x, y = haut du col), échelle s ; haut et bas = couleurs des deux phases (null = une seule phase).
function Ampoule({ x, y, s = 1, haut = ORG, bas = EAU, uid }) {
  const p = `M${-6} 0 C ${-38} 16, ${-42} 52, ${-22} 74 C ${-12} 84, ${-4} 88, ${-3} 98 L${3} 98 C ${4} 88, ${12} 84, ${22} 74 C ${42} 52, ${38} 16, ${6} 0 Z`;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <clipPath id={`am-${uid}`}><path d={p}/></clipPath>
    <g clipPath={`url(#am-${uid})`}>{haut && <rect x="-50" y="34" width="100" height="22" fill={haut}/>}<rect x="-50" y={haut ? 56 : 34} width="100" height={haut ? 50 : 72} fill={bas}/></g>
    <path d={p} fill="none" stroke="#334155" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M-5 -14 h10 l-2 14 h-6 z" fill="#475569"/><rect x="-5" y="98" width="10" height="6" fill="#0f766e" stroke="#134e4a"/>
  </g>);
}

export function SvgCriteresCarte() {
  const L = [['1', 'Non miscible avec l’eau', 'deux phases bien séparées', VERT], ['2', 'L’espèce y est plus soluble', 'qu’elle ne l’est dans l’eau', BLEU], ['3', 'Sûr et acceptable', 'pas toxique, pas interdit', ROUGE]];
  return cadre('Trois conditions pour choisir un solvant d’extraction : il ne se mélange pas à l’eau ; l’espèce à extraire y est nettement plus soluble que dans l’eau ; il est assez sûr et son usage n’est pas proscrit.', 226,
    <g>{t(150, 26, 'Un bon solvant d’extraction', { gras: true, size: 14 })}
      {L.map(([n, a, b, c], i) => <g key={n}>
        <rect x="16" y={42 + i * 56} width="268" height="48" rx="10" fill="#fff" stroke={c} strokeWidth="2.5"/>
        <circle cx="40" cy={66 + i * 56} r="13" fill={c}/>{t(40, 71 + i * 56, n, { gras: true, fill: '#fff', size: 14 })}
        {t(62, 63 + i * 56, a, { a: 'start', gras: true, size: 13 })}{t(62, 80 + i * 56, b, { a: 'start', size: 12.5, fill: K.gris })}</g>)}
      {t(150, 216, 'Il faut les trois à la fois', { size: 12.5, fill: K.gris })}</g>);
}
export function SvgDensiteCarte() {
  return cadre('La phase la moins dense se place en haut de l’ampoule. Un solvant de densité inférieure à 1 forme la phase du haut ; un solvant de densité supérieure à 1 forme la phase du bas. Le robinet est en bas : la phase du bas sort la première.', 222,
    <g>{t(150, 24, 'Quelle phase est en haut ?', { gras: true, size: 14 })}
      <Ampoule x={78} y={46} s={1.1} haut={ORG} bas={EAU} uid="a"/><Ampoule x={222} y={46} s={1.1} haut={EAU} bas={ORG} uid="b"/>
      {t(118, 96, 'organique', { a: 'start', size: 12, fill: VIOLET, gras: true })}
      {t(30, 128, 'eau', { size: 12, fill: BLEU, gras: true })}
      {t(262, 96, 'eau', { a: 'end', size: 12, fill: BLEU, gras: true })}{t(194, 134, 'organique', { size: 12, fill: VIOLET, gras: true })}
      <rect x="16" y="168" width="128" height="40" rx="8" fill="#fff" stroke={K.clair}/>{t(80, 186, 'd du solvant < 1', { gras: true, size: 12.5 })}{t(80, 202, 'phase organique en haut', { size: 11.5, fill: K.gris })}
      <rect x="156" y="168" width="128" height="40" rx="8" fill="#fff" stroke={K.clair}/>{t(220, 186, 'd du solvant > 1', { gras: true, size: 12.5 })}{t(220, 202, 'phase organique en bas', { size: 11.5, fill: K.gris })}</g>);
}
export function SvgFractionnerCarte() {
  const barre = (y, l, txt) => <g>{t(16, y + 4, txt, { a: 'start', size: 12.5, gras: true })}<rect x="16" y={y + 12} width="268" height="18" rx="9" fill="#f1f5f9" stroke={K.clair}/><rect x="16" y={y + 12} width={l} height="18" rx="9" fill={BLEU} opacity="0.85"/></g>;
  return cadre('À volume total de solvant égal, plusieurs petites extractions successives extraient davantage que une seule grosse extraction : il reste moins d’espèce dans l’eau.', 200,
    <g>{t(150, 26, 'Même volume total de solvant', { gras: true, size: 14 })}
      {barre(44, 128, 'Une seule grosse extraction')}{barre(98, 64, 'Plusieurs petites extractions')}
      {t(150, 164, 'longueur de la barre : espèce restant dans l’eau', { size: 12, fill: K.gris })}
      {t(150, 184, 'Fractionner extrait mieux', { gras: true, size: 13, fill: VERT })}</g>);
}
export function SvgEtapesCarte() {
  const L = [['Verser', 'la solution, puis le solvant'], ['Agiter et dégazer', 'retourner, ouvrir le robinet'], ['Laisser décanter', 'deux phases se séparent'], ['Soutirer', 'la phase du bas, bouchon ouvert'], ['Sécher puis évaporer', 'sulfate de magnésium anhydre']];
  return cadre('Les étapes d’une extraction : verser la solution et le solvant, agiter en dégazant, laisser décanter, soutirer la phase du bas bouchon ouvert, sécher la phase organique avec un sel anhydre puis évaporer le solvant.', 262,
    <g>{t(150, 24, 'Une extraction, pas à pas', { gras: true, size: 14 })}
      {L.map(([a, b], i) => <g key={a}>
        <circle cx="30" cy={52 + i * 42} r="12" fill={BLEU}/>{t(30, 57 + i * 42, i + 1, { gras: true, fill: '#fff', size: 13 })}
        {t(54, 50 + i * 42, a, { a: 'start', gras: true, size: 13 })}{t(54, 66 + i * 42, b, { a: 'start', size: 12, fill: K.gris })}</g>)}</g>);
}
// Schéma neutre des exercices : une ampoule et ses deux phases, sans rien dire de leur nature.
export function ExtrSchema() {
  return cadre('Une ampoule à décanter contient deux phases non miscibles ; la phase du bas sort la première par le robinet.', 174,
    <g><Ampoule x={110} y={34} s={1.15} haut={ORG} bas={EAU} uid="n"/>
      {t(190, 74, 'phase du haut', { a: 'start', size: 12.5, gras: true })}{t(190, 118, 'phase du bas', { a: 'start', size: 12.5, gras: true })}
      <path d="M110 150 v14" stroke={K.gris} strokeWidth="2.5" strokeDasharray="4 4"/>{t(190, 150, 'robinet : en bas', { a: 'start', size: 12, fill: K.gris })}</g>);
}
