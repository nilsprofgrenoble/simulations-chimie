// Cartes « À retenir » de la simulation 336 (réfractomètre, étalonnage, incertitudes) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ROUGE = '#c2410c', BLEU = '#1d4ed8', LASER = '#e11d48';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;

// Carte A : la limite clair / sombre repère l’angle limite
export function SvgAbbeCarte() {
  return cadre('Principe du réfractomètre : la lumière arrive de la couche d’échantillon sur le prisme en incidence rasante ; le rayon réfracté dans le prisme ne dépasse pas un angle limite. Dans le champ de l’oculaire, on voit une zone claire et une zone sombre séparées par une limite : sa position donne l’indice de l’échantillon.', 232,
    <g>
      <polygon points="40,40 150,40 150,92 40,92" fill="#94a3b8" opacity="0.5" stroke={K.gris}/>{t(95, 70, 'prisme', { size: 12.5, gras: true, fill: NOIR })}
      <rect x="40" y="92" width="110" height="26" fill="#0ea5e9" opacity="0.28"/>{t(95, 110, 'échantillon', { size: 12, gras: true, fill: BLEU })}
      <line x1="30" x2="160" y1="92" y2="92" stroke={NOIR} strokeWidth="2"/>
      <line x1="48" y1="94" x2="118" y2="92.5" stroke={LASER} strokeWidth="2.4"/>
      <line x1="118" y1="92" x2="144" y2="46" stroke={LASER} strokeWidth="2.4"/>
      {t(135, 104, 'i = 90°', { size: 11, a: 'start' })}
      <circle cx="232" cy="74" r="44" fill="#0f172a"/>
      <path d="M188,74 A44,44 0 0 1 276,74 Z" fill="#fde68a"/>
      <line x1="188" x2="276" y1="74" y2="74" stroke="#0ea5e9" strokeWidth="2"/>
      <line x1="202" x2="262" y1="62" y2="62" stroke="#dc2626" strokeWidth="1" strokeDasharray="5 3" opacity="0"/>
      {t(232, 52, 'claire', { size: 12, gras: true, fill: '#92400e' })}{t(232, 96, 'sombre', { size: 12, gras: true, fill: '#cbd5e1' })}
      {t(232, 134, 'champ de l’oculaire', { size: 12, fill: K.gris })}
      {t(150, 176, 'limite clair / sombre = angle limite', { size: 13, gras: true })}
      {t(150, 198, 'sa position donne l’indice n lu', { size: 12.5, fill: K.gris })}
    </g>);
}
// Carte B : droite d’étalonnage et domaine de validité
export function SvgEtalonnageCarte() {
  const x0 = 54, y0 = 150, W = 210, H = 100;
  const pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u, k) => [x0 + u * 168, y0 - 14 - u * 62 + [1.5, -2, 2, -1.5, 1, -1][k]]);
  return cadre('Courbe d’étalonnage : l’indice n mesuré pour des solutions de concentration connue s’aligne sur une droite n égale a fois c plus b, dans le domaine étalonné. Une concentration inconnue se déduit de l’indice lu : c égale n moins b, divisé par a. Hors du domaine étalonné, la droite n’est pas garantie.', 238,
    <g>
      <rect x={x0} y="40" width="168" height={H + 10} fill="#16a34a" opacity="0.08"/>{t(x0 + 84, 50, 'domaine étalonné', { size: 11.5, gras: true, fill: '#15803d' })}
      <line x1={x0} x2={x0 + W} y1={y0} y2={y0} stroke={NOIR} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2="40" stroke={NOIR} strokeWidth="1.6"/>
      <line x1={x0} y1={y0 - 14} x2={x0 + 168} y2={y0 - 76} stroke={BLEU} strokeWidth="2.2"/><line x1={x0 + 168} y1={y0 - 76} x2={x0 + 200} y2={y0 - 90} stroke={BLEU} strokeWidth="2" strokeDasharray="4 4"/>
      {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="3.8" fill={ROUGE}/>)}
      {t(x0 + W, y0 + 16, 'c', { size: 13, gras: true, a: 'end' })}{t(x0 - 8, 46, 'n', { size: 13, gras: true, a: 'end' })}{t(x0 - 6, y0 - 10, 'b', { size: 12, gras: true, a: 'end' })}
      {t(150, 198, 'n = a·c + b      c = (n − b) / a', { size: 13.5, gras: true })}
      {t(150, 220, 'pas d’extrapolation hors du domaine', { size: 12, fill: K.gris })}
    </g>);
}
// Carte C : composition des incertitudes
export function SvgIncertitudeCCarte() {
  const boite = (x, y, w, txt, fill, col) => (<g><rect x={x} y={y} width={w} height="30" rx="8" fill={fill} stroke={col}/>{t(x + w / 2, y + 20, txt, { size: 12.5, gras: true, fill: col })}</g>);
  return cadre('Composition des incertitudes : l’incertitude de lecture, de type B, vaut la demi-graduation divisée par racine de 3 ; la répétabilité, de type A, vaut l’écart-type divisé par racine de N. Elles se composent en somme quadratique pour donner l’incertitude sur n, puis l’incertitude sur la concentration s’obtient en divisant par la pente a.', 232,
    <g>
      {boite(16, 26, 128, 'B : a / √3', '#eff6ff', BLEU)}{boite(156, 26, 128, 'A : s / √N', '#fff7ed', ROUGE)}
      <line x1="80" x2="150" y1="58" y2="82" stroke={K.gris} strokeWidth="1.6"/><line x1="220" x2="150" y1="58" y2="82" stroke={K.gris} strokeWidth="1.6"/>
      {boite(60, 84, 180, 'u(n) = √(uA² + uB²)', '#f1f5f9', NOIR)}
      <line x1="150" x2="150" y1="116" y2="140" stroke={K.gris} strokeWidth="1.6"/>
      {boite(60, 142, 180, 'u(c) = u(n) / a', '#f0fdf4', '#15803d')}
      {t(150, 200, 'c = valeur ± u(c)', { size: 13.5, gras: true })}{t(150, 218, 'même unité pour c et u(c)', { size: 12, fill: K.gris })}
    </g>);
}

// ---------- schémas neutres des exercices ----------
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
export function RfcSchema({ type2: type = 'abbe' }) {
  if (type === 'droite') return (
    <Cad h={210} titre="Courbe d’étalonnage : indice de réfraction en fonction de la concentration de solutions étalons, points alignés sur une droite">
      <g>
        <line x1="90" x2="400" y1="160" y2="160" stroke={NOIR} strokeWidth="1.8"/><line x1="90" x2="90" y1="160" y2="30" stroke={NOIR} strokeWidth="1.8"/>
        <line x1="90" y1="140" x2="380" y2="62" stroke={BLEU} strokeWidth="2.4"/>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((u, k) => <circle key={k} cx={90 + u * 290} cy={140 - u * 78 + [1.5, -2, 2, -1.5, 1, -1][k]} r="4.6" fill={ROUGE}/>)}
        {t(395, 182, 'concentration c', { size: 13, gras: true, a: 'end' })}{t(84, 24, 'indice n', { size: 13, gras: true, a: 'start' })}
      </g>
    </Cad>);
  if (type === 'serie') return (
    <Cad h={170} titre="Une série de lectures répétées de l’indice d’un même échantillon, très proches les unes des autres, sur une échelle graduée">
      <g>
        <line x1="60" x2="420" y1="90" y2="90" stroke={NOIR} strokeWidth="2"/>
        {Array.from({ length: 13 }, (_, k) => <line key={k} x1={60 + k * 30} x2={60 + k * 30} y1="90" y2="108" stroke={NOIR} strokeWidth="1.8"/>)}
        {[205, 211, 208, 215, 202].map((x, k) => <circle key={k} cx={x} cy={72 - k * 4} r="5" fill={ROUGE}/>)}
        {t(240, 138, 'lectures répétées et graduation de l’échelle', { size: 12.5, fill: K.gris })}
      </g>
    </Cad>);
  return (
    <Cad h={230} titre="Champ de vision d’un réfractomètre : une zone claire en haut et une zone sombre en bas, séparées par une limite, et un réticule en croix">
      <g>
        <circle cx="240" cy="108" r="86" fill="#0f172a"/><path d="M154,108 A86,86 0 0 1 326,108 Z" fill="#fde68a"/>
        <line x1="154" x2="326" y1="108" y2="108" stroke="#0ea5e9" strokeWidth="2.4"/>
        <line x1="154" x2="326" y1="108" y2="108" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="8 5"/><line x1="240" x2="240" y1="22" y2="194" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="8 5"/>
        {t(240, 70, 'zone claire', { size: 13, gras: true, fill: '#92400e' })}{t(240, 150, 'zone sombre', { size: 13, gras: true, fill: '#cbd5e1' })}
        {t(240, 218, 'champ de l’oculaire', { size: 12.5, fill: K.gris })}
      </g>
    </Cad>);
}
