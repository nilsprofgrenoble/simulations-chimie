// Cartes « À retenir » de la simulation 335 (mesure d’un indice : réfraction, angle limite, incertitude de lecture, compatibilité) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ROUGE = '#c2410c', BLEU = '#1d4ed8', LASER = '#e11d48';
const RAD = Math.PI / 180;
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const fl = (x0, y0, x1, y1, col = LASER, o = {}) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = 9, W = 4.6, bx = x1 - L * Math.cos(a), by = y1 - L * Math.sin(a);
  return (<g opacity={o.op ?? 1}>
    <line x1={x0} y1={y0} x2={bx} y2={by} stroke={col} strokeWidth={o.w || 3} strokeDasharray={o.dash} strokeLinecap="round"/>
    <polygon points={`${x1},${y1} ${bx - W * Math.sin(a)},${by + W * Math.cos(a)} ${bx + W * Math.sin(a)},${by - W * Math.cos(a)}`} fill={col}/>
  </g>);
};
const dir = (a, L) => [L * Math.sin(a * RAD), L * Math.cos(a * RAD)];
const arc = (xO, yO, rad, a, haut, droite) => { const x1 = xO + (droite ? 1 : -1) * rad * Math.sin(a * RAD), y1 = haut ? yO - rad * Math.cos(a * RAD) : yO + rad * Math.cos(a * RAD); return `M${xO},${haut ? yO - rad : yO + rad} A${rad},${rad} 0 0 ${haut ? (droite ? 1 : 0) : (droite ? 0 : 1)} ${x1.toFixed(1)},${y1.toFixed(1)}`; };
// hémicylindre : demi-disque sous la face plane (rayon R), cercle gradué en pointillés fins
const Hemi = ({ xO = 150, yO = 108, R = 84 }) => (
  <g>
    <path d={`M${xO - R},${yO} A${R},${R} 0 0 0 ${xO + R},${yO} Z`} fill="#0ea5e9" opacity="0.18" stroke="#0369a1" strokeWidth="1.6"/>
    <circle cx={xO} cy={yO} r={R + 8} fill="none" stroke={K.gris} strokeWidth="1.4" strokeDasharray="1.5 3"/>
    <line x1={xO - R - 18} x2={xO + R + 18} y1={yO} y2={yO} stroke={K.gris} strokeWidth="2.4"/>
    <line x1={xO} x2={xO} y1={yO - R - 12} y2={yO + R + 12} stroke={NOIR} strokeWidth="1.4" strokeDasharray="5 4"/>
    <circle cx={xO} cy={yO} r="3.5" fill={NOIR}/>
  </g>);

// Carte A : n = sin i / sin r (air → milieu)
export function SvgIndiceRefractionCarte() {
  const xO = 150, yO = 100, i = 48, r = 30, [a, b] = dir(i, 82), [c, d] = dir(r, 82);
  return cadre('Un faisceau arrive de l’air en O, centre de la face plane d’un hémicylindre transparent, sous l’angle d’incidence i. Il se réfracte sous l’angle r et sort par la face courbe sans déviation, car il est radial. L’indice du milieu est n égal à sinus de i divisé par sinus de r.', 238,
    <g>
      <Hemi xO={xO} yO={yO}/>
      {fl(xO - a, yO - b, xO, yO)}{fl(xO, yO, xO + c, yO + d)}
      <path d={arc(xO, yO, 40, i, true, false)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xO - 38, yO - 36, 'i', { gras: true, size: 14 })}
      <path d={arc(xO, yO, 44, r, false, true)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xO + 24, yO + 62, 'r', { gras: true, size: 14 })}
      {t(54, 28, 'air (n = 1)', { size: 12, gras: true, fill: K.gris })}{t(150, 150, 'milieu : n', { size: 12, gras: true, fill: BLEU })}
      {t(150, 224, 'n = sin i / sin r', { size: 14, gras: true })}
    </g>);
}
// Carte B : n = 1 / sin i_lim
export function SvgIndiceLimiteMesureCarte() {
  const xO = 150, yO = 100, il = 42, [a, b] = dir(il, 82);
  return cadre('Un faisceau arrive de l’intérieur de l’hémicylindre en O, centre de la face plane, sous l’angle d’incidence i. À l’angle limite, le rayon réfracté longe la surface dans l’air : l’angle de réfraction vaut 90 degrés. L’indice du milieu est n égal à 1 divisé par sinus de i limite.', 238,
    <g>
      <Hemi xO={xO} yO={yO}/>
      {fl(xO - a, yO + b, xO, yO)}{fl(xO, yO, xO + 96, yO - 2, LASER, { w: 3 })}{fl(xO, yO, xO + a, yO + b, LASER, { op: 0.55 })}
      <path d={arc(xO, yO, 40, il, false, false)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xO - 33, yO + 52, 'i lim', { gras: true, size: 13, fill: ROUGE })}
      {t(xO + 100, yO - 14, '90°', { size: 12, gras: true })}
      {t(54, 28, 'air (n = 1)', { size: 12, gras: true, fill: K.gris })}
      {t(150, 224, 'n = 1 / sin i lim', { size: 14, gras: true })}
    </g>);
}
// Carte C : incertitude de lecture (type B) et propagation
export function SvgIncertitudeCarte() {
  const x0 = 40, pas = 20, xc = x0 + 5.5 * pas;
  return cadre('Une graduation du rapporteur : la valeur lue est située dans un intervalle de demi-largeur a, égale à la demi-graduation. Loi rectangulaire : l’incertitude-type est u égal à a divisé par racine de 3.', 190,
    <g>
      <line x1={x0 - 6} x2={x0 + 11 * pas + 6} y1="76" y2="76" stroke={NOIR} strokeWidth="2"/>
      {Array.from({ length: 12 }, (_, k) => <line key={k} x1={x0 + k * pas} x2={x0 + k * pas} y1="76" y2="92" stroke={NOIR} strokeWidth="1.8"/>)}
      <rect x={xc - pas / 2} y="52" width={pas} height="24" fill="#0ea5e9" opacity="0.28"/>
      <line x1={xc} x2={xc} y1="44" y2="76" stroke={LASER} strokeWidth="2.6"/>
      {t(xc, 36, 'valeur lue', { size: 12, gras: true, fill: LASER })}
      <path d={`M${xc - pas / 2},106 v6 h${pas} v-6`} fill="none" stroke={BLEU} strokeWidth="1.8"/>{t(xc, 128, 'a', { gras: true, size: 14, fill: BLEU })}
      {t(xc + 52, 128, '= demi-graduation', { size: 12, a: 'start', fill: BLEU })}
      {t(150, 160, 'u = a / √3  (loi rectangulaire, type B)', { size: 13, gras: true })}
      {t(150, 178, 'angles en radians pour propager', { size: 11.5, fill: K.gris })}
    </g>);
}
// Carte D : compatibilité de deux résultats
export function SvgCompatibiliteCarte() {
  const barre = (x, y, w, col, nom) => (<g><line x1={x - w} x2={x + w} y1={y} y2={y} stroke={col} strokeWidth="3.2"/><line x1={x - w} x2={x - w} y1={y - 7} y2={y + 7} stroke={col} strokeWidth="3"/><line x1={x + w} x2={x + w} y1={y - 7} y2={y + 7} stroke={col} strokeWidth="3"/><circle cx={x} cy={y} r="4.6" fill={col}/>{t(x, y - 14, nom, { gras: true, size: 13, fill: col })}</g>);
  return cadre('Deux résultats de mesure d’un même indice, chacun avec son incertitude-type. Le score z est la valeur absolue de l’écart divisée par la racine de la somme des carrés des incertitudes. Les résultats sont compatibles si z est inférieur ou égal à 2.', 196,
    <g>
      <line x1="24" x2="276" y1="92" y2="92" stroke={K.gris} strokeWidth="1.4"/>{t(272, 108, 'n', { size: 13, gras: true, a: 'end' })}
      {barre(118, 50, 30, BLEU, 'n₁ ± u₁')}{barre(176, 80, 22, ROUGE, 'n₂ ± u₂')}
      <line x1="118" x2="118" y1="56" y2="92" stroke={K.clair} strokeDasharray="3 3"/><line x1="176" x2="176" y1="86" y2="92" stroke={K.clair} strokeDasharray="3 3"/>
      {t(150, 142, 'z = |n₁ − n₂| / √(u₁² + u₂²)', { size: 13.5, gras: true })}
      {t(150, 166, 'z ≤ 2 : compatibles', { size: 13, gras: true, fill: '#15803d' })}
      {t(150, 184, 'z > 2 : écart significatif', { size: 12.5, fill: ROUGE })}
    </g>);
}

// ---------- schémas neutres des exercices ----------
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
export function IndSchema({ type2: type = 'montage' }) {
  if (type === 'limite') return (
    <Cad h={230} titre="Hémicylindre transparent posé sur un rapporteur : le faisceau arrive de l’intérieur du milieu, par la face courbe, sur le centre de la face plane">
      <g transform="translate(90 0)">
        <Hemi xO={150} yO={104} R={84}/>
        {fl(150 - 64, 104 + 56, 150, 104)}{fl(150, 104, 150 + 62, 104 - 38, LASER, { op: 0.8 })}
        {t(150, 18, 'air', { size: 13, gras: true, fill: K.gris })}{t(150, 156, 'milieu', { size: 13, gras: true, fill: BLEU })}
        {t(150, 218, 'le faisceau arrive de l’intérieur du milieu', { size: 12.5, fill: K.gris })}
      </g>
    </Cad>);
  if (type === 'ecart') return (
    <Cad h={170} titre="Deux résultats de mesure d’un même indice, représentés avec leurs barres d’incertitude sur un axe">
      <g>
        <line x1="40" x2="440" y1="110" y2="110" stroke={K.gris} strokeWidth="1.4"/>{t(436, 128, 'n', { size: 13, gras: true, a: 'end' })}
        <g><line x1="130" x2="210" y1="62" y2="62" stroke={BLEU} strokeWidth="3.2"/><circle cx="170" cy="62" r="4.6" fill={BLEU}/>{t(170, 46, 'méthode 1', { size: 13, gras: true, fill: BLEU })}</g>
        <g><line x1="270" x2="330" y1="86" y2="86" stroke={ROUGE} strokeWidth="3.2"/><circle cx="300" cy="86" r="4.6" fill={ROUGE}/>{t(300, 76, 'méthode 2', { size: 13, gras: true, fill: ROUGE })}</g>
        {t(240, 154, 'deux méthodes, un même milieu', { size: 12.5, fill: K.gris })}
      </g>
    </Cad>);
  if (type === 'lecture') return (
    <Cad h={150} titre="Une graduation de rapporteur et la position d’une lecture entre deux traits">
      <g>
        <line x1="60" x2="420" y1="80" y2="80" stroke={NOIR} strokeWidth="2"/>
        {Array.from({ length: 13 }, (_, k) => <line key={k} x1={60 + k * 30} x2={60 + k * 30} y1="80" y2="100" stroke={NOIR} strokeWidth="1.8"/>)}
        <line x1="225" x2="225" y1="48" y2="80" stroke={LASER} strokeWidth="2.8"/>{t(225, 38, 'lecture', { size: 13, gras: true, fill: LASER })}
        {t(240, 130, 'rapporteur gradué', { size: 12.5, fill: K.gris })}
      </g>
    </Cad>);
  return (
    <Cad h={230} titre="Hémicylindre transparent posé sur un rapporteur : un faisceau arrive de l’air au centre de la face plane et se réfracte dans le milieu">
      <g transform="translate(90 0)">
        <Hemi xO={150} yO={104} R={84}/>
        {fl(150 - 56, 104 - 52, 150, 104)}{fl(150, 104, 150 + 40, 104 + 76, LASER, { op: 0.9 })}
        {t(150, 18, 'air', { size: 13, gras: true, fill: K.gris })}{t(150, 156, 'milieu', { size: 13, gras: true, fill: BLEU })}
        {t(150, 218, 'le faisceau arrive de l’air', { size: 12.5, fill: K.gris })}
      </g>
    </Cad>);
}
