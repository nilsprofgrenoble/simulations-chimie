// Cartes « À retenir » et schéma neutre de la simulation 369 « Température de fusion et pureté ».
import { K, svgStyle } from "./schemaOutils";
const VERT = '#0f766e', BLEU = '#1d4ed8', ORANGE = '#c2410c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
// bande d'échantillon : solide jusqu'à xd, pâteux de xd à xf, liquide ensuite
function Bande({ x, y, w, xd, xf }) {
  return (<g>
    <rect x={x} y={y} width={w} height="18" fill="#475569" opacity="0.25"/>
    <rect x={x} y={y} width={Math.max(0, xd - x)} height="18" fill="#fff" stroke="#cbd5e1"/>
    {xf > xd && <rect x={xd} y={y} width={xf - xd} height="18" fill="#cbd5e1"/>}
    <rect x={xf} y={y + 1} width={x + w - xf} height="16" rx="3" fill="#7dd3fc"/>
  </g>);
}
export function SvgBancCarte() {
  return cadre('Le banc Kofler : barre chauffante dont la température augmente d’un bout à l’autre. L’échantillon est solide du côté froid, liquide du côté chaud ; la limite donne sa température de fusion.', 200,
    <g>{t(150, 22, 'Le banc Kofler', { gras: true, size: 14 })}
      <rect x="20" y="40" width="260" height="10" fill="#fca5a5"/><rect x="20" y="40" width="130" height="10" fill="#bfdbfe"/>
      <Bande x={20} y={58} w={260} xd={150} xf={150}/>
      <line x1="150" y1="36" x2="150" y2="84" stroke={ORANGE} strokeWidth="2.6"/>
      {t(20, 108, 'froid', { a: 'start', gras: true, fill: BLEU, size: 12 })}{t(280, 108, 'chaud', { a: 'end', gras: true, fill: '#b91c1c', size: 12 })}
      {t(150, 132, 'solide ← limite → liquide', { gras: true, size: 12 })}
      {t(150, 156, 'la limite se lit sur l’échelle :', { size: 12 })}{t(150, 174, 'c’est la température de fusion', { size: 12, gras: true, fill: VERT })}</g>);
}
export function SvgEtalonCarte() {
  return cadre('Étalonner le banc : un étalon de température de fusion connue révèle le décalage de l’échelle, qu’on retire des mesures. L’incertitude de lecture est de l’ordre de 2 degrés Celsius.', 214,
    <g>{t(150, 22, 'Étalonner, corriger', { gras: true, size: 14 })}
      {t(150, 52, 'étalon : Tf connue', { size: 12.5 })}{t(150, 74, 'lue − vraie = décalage', { gras: true, fill: BLEU, size: 13.5 })}
      {t(150, 108, 'mesure corrigée =', { size: 12.5 })}{t(150, 128, 'valeur lue − décalage', { gras: true, fill: ORANGE, size: 13.5 })}
      <line x1="40" y1="146" x2="260" y2="146" stroke={K.clair}/>
      {t(150, 170, 'résultat : valeur ± 2 °C', { gras: true, size: 13.5 })}
      {t(150, 192, 'deux valeurs sont compatibles', { size: 12 })}{t(150, 206, 'si elles diffèrent de moins de ± 2 °C', { size: 12 })}</g>);
}
export function SvgImpureteCarte() {
  return cadre('Effet d’une impureté sur la fusion : un solide pur fond nettement à la température de référence ; un solide impur commence à fondre plus tôt et finit plus bas, sur un intervalle étalé.', 204,
    <g>{t(150, 22, 'Pur ou impur', { gras: true, size: 14 })}
      <line x1="150" y1="34" x2="150" y2="150" stroke={ORANGE} strokeWidth="1.6" strokeDasharray="4 3"/>
      {t(150, 166, 'valeur de référence', { size: 11.5, fill: ORANGE, gras: true })}
      <Bande x={20} y={48} w={260} xd={146} xf={150}/>{t(20, 44, 'pur : fusion nette', { a: 'start', size: 11.5, gras: true, fill: VERT })}
      <Bande x={20} y={96} w={260} xd={96} xf={134}/>{t(20, 92, 'impur : étalée et plus bas', { a: 'start', size: 11.5, gras: true, fill: ORANGE })}
      {t(150, 192, 'une impureté abaisse et étale la fusion', { size: 11.5 })}</g>);
}
export function SvgLimiteCarte() {
  return cadre('Limite de la température de fusion : une valeur égale à la référence est compatible avec le produit attendu mais ne le prouve pas, car deux corps peuvent avoir la même température de fusion. La fusion d’un mélange avec la référence permet de trancher : pas de changement si c’est le même corps, abaissement sinon.', 218,
    <g>{t(150, 22, 'Les limites', { gras: true, size: 14 })}
      {t(150, 46, 'même Tf ≠ même corps', { gras: true, size: 13, fill: ORANGE })}
      {t(150, 66, 'Tf conforme : compatible, pas une preuve', { size: 11.5 })}
      <line x1="40" y1="80" x2="260" y2="80" stroke={K.clair}/>
      {t(150, 100, 'Fusion mixte : mélanger avec la référence', { size: 12, gras: true })}
      {t(150, 124, 'Tf inchangée → même corps', { size: 12, fill: VERT, gras: true })}
      {t(150, 144, 'Tf abaissée → corps différents', { size: 12, fill: ORANGE, gras: true })}
      <line x1="40" y1="158" x2="260" y2="158" stroke={K.clair}/>
      {t(150, 180, 'on recoupe avec la CCM', { size: 12 })}{t(150, 198, 'et d’autres mesures', { size: 12 })}</g>);
}
export function FusionSchema() {
  return cadre('Un banc Kofler avec un échantillon qui fond : solide du côté froid, liquide du côté chaud.', 120,
    <g><rect x="20" y="34" width="260" height="10" fill="#bfdbfe"/><rect x="150" y="34" width="130" height="10" fill="#fca5a5"/><Bande x={20} y={52} w={260} xd={160} xf={160}/><line x1="160" y1="30" x2="160" y2="78" stroke={ORANGE} strokeWidth="2.6"/></g>);
}
