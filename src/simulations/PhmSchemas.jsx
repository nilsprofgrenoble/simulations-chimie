// Cartes « À retenir » de la simulation 331 (sensibilité de l’œil, flux lumineux, grandeurs énergétiques et photométriques) et schémas neutres des exercices.
// Cartes : viewBox de 300 de large, textes de 12,5 à 16, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";
import * as M from "./phmModele";

const OR = '#c2410c', BLEU = '#1d4ed8', NOIR = '#1e293b', ROUGE = '#dc2626', VERT = '#15803d';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const courbe = (vision, x0, w, yb, hh, nm0 = 380, nm1 = 780) => { const pts = []; for (let nm = nm0; nm <= nm1; nm += 4) pts.push(`${(x0 + w * (nm - nm0) / (nm1 - nm0)).toFixed(1)},${(yb - hh * M.V(nm, vision)).toFixed(1)}`); return pts.join(' '); };

// Carte 1 : sensibilité de l’œil, de jour et de nuit
export function SvgSensibiliteCarte() {
  const x0 = 34, w = 240, yb = 170, hh = 104, X = nm => x0 + w * (nm - 380) / 400;
  return cadre('L’œil n’a pas la même sensibilité à toutes les longueurs d’onde. De jour, avec les cônes, le maximum est vers 555 nanomètres, dans le jaune-vert. De nuit, avec les bâtonnets, il est vers 507 nanomètres, dans le bleu-vert, et il n’y a pas de couleurs. En dessous de 400 nanomètres et au-delà de 700 nanomètres, l’œil ne voit presque rien.', 252,
    <g>
      {t(150, 24, 'Sensibilité de l’œil : V(λ)', { size: 14.5, gras: true })}
      <defs><linearGradient id="se-arc" x1="0" x2="1" y1="0" y2="0">{Array.from({ length: 21 }, (_, i) => { const c = M.couleurNm(380 + i * 20); return <stop key={i} offset={i / 20} stopColor={`rgb(${c[0]},${c[1]},${c[2]})`}/>; })}</linearGradient></defs>
      <rect x={x0} y={yb + 4} width={w} height="9" fill="url(#se-arc)" rx="2"/>
      <polyline points={courbe('nocturne', x0, w, yb, hh)} fill="none" stroke={BLEU} strokeWidth="2.8" strokeLinejoin="round"/>
      <polyline points={courbe('diurne', x0, w, yb, hh)} fill="none" stroke={OR} strokeWidth="2.8" strokeLinejoin="round"/>
      <line x1={x0} x2={x0 + w + 8} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/><line x1={x0} x2={x0} y1={yb - hh - 8} y2={yb} stroke={NOIR} strokeWidth="2"/>
      {t(x0 + w + 4, yb + 28, 'λ', { size: 13, gras: true, a: 'end' })}
      <line x1={X(555)} x2={X(555)} y1={yb - hh} y2={yb} stroke={OR} strokeWidth="1.5" strokeDasharray="4 3"/>{t(X(555) + 6, yb - hh - 4, '555 nm', { size: 12, gras: true, fill: OR, a: 'start' })}
      <line x1={X(507)} x2={X(507)} y1={yb - hh} y2={yb} stroke={BLEU} strokeWidth="1.5" strokeDasharray="4 3"/>{t(X(507) - 6, yb - hh - 4, '507 nm', { size: 12, gras: true, fill: BLEU, a: 'end' })}
      {t(150, 206, 'jour (cônes) : couleurs, maximum jaune-vert', { size: 12.5, gras: true, fill: OR })}
      {t(150, 226, 'nuit (bâtonnets) : pas de couleurs, bleu-vert', { size: 12.5, gras: true, fill: BLEU })}
    </g>);
}

// Carte 2 : flux lumineux
export function SvgFluxLumineuxCarte() {
  return cadre('Le flux lumineux, en lumens, se calcule à partir du flux énergétique, en watts : phi lum égale phi én fois K fois V de lambda. K vaut 683 lumens par watt en vision diurne et 1 700 lumens par watt en vision nocturne. V de lambda est l’efficacité lumineuse relative, lue sur la courbe, entre 0 et 1.', 240,
    <g>
      {t(150, 24, 'Flux lumineux', { size: 14.5, gras: true })}
      <rect x="22" y="40" width="86" height="42" rx="8" fill="#fff7ed" stroke={OR} strokeWidth="2"/>{t(65, 58, 'φén', { size: 15, gras: true, fill: OR })}{t(65, 74, 'en watts', { size: 11.5, fill: K.gris })}
      <rect x="192" y="40" width="86" height="42" rx="8" fill="#fefce8" stroke="#a16207" strokeWidth="2"/>{t(235, 58, 'φlum', { size: 15, gras: true, fill: '#a16207' })}{t(235, 74, 'en lumens', { size: 11.5, fill: K.gris })}
      <line x1="110" x2="188" y1="61" y2="61" stroke={NOIR} strokeWidth="2.4"/><polygon points="190,61 181,56 181,66" fill={NOIR}/>
      {t(149, 52, '× K × V(λ)', { size: 12.5, gras: true })}
      <FormuleSvg x={52} y={118} s={16} c={NOIR} parts={['φlum = φén × K × V(λ)']}/>
      {t(150, 152, 'K = 683 lm/W : vision de jour', { size: 12.5, gras: true, fill: OR })}
      {t(150, 172, 'K = 1 700 lm/W : vision de nuit', { size: 12.5, gras: true, fill: BLEU })}
      {t(150, 198, 'V(λ) : entre 0 et 1, lue sur la courbe', { size: 12.5, fill: NOIR })}
      {t(150, 218, 'V(λ) = 0 : invisible, flux lumineux nul', { size: 12.5, fill: K.gris })}
    </g>);
}

// Carte 3 : grandeurs énergétiques et photométriques
export function SvgGrandeursCarte() {
  const col = (x, titre, c, f, e) => <g>
    <rect x={x} y="40" width="130" height="136" rx="10" fill="#fff" stroke={c} strokeWidth="2"/>
    {t(x + 65, 60, titre, { size: 13, gras: true, fill: c })}
    {t(x + 65, 86, 'flux', { size: 12, fill: K.gris })}{t(x + 65, 104, f, { size: 15, gras: true, fill: NOIR })}
    {t(x + 65, 130, 'éclairement', { size: 12, fill: K.gris })}{t(x + 65, 148, e, { size: 15, gras: true, fill: NOIR })}
  </g>;
  return cadre('Les grandeurs énergétiques ne tiennent pas compte de l’œil : le flux s’exprime en watts et l’éclairement en watts par mètre carré. Les grandeurs photométriques tiennent compte de la sensibilité de l’œil : le flux s’exprime en lumens et l’éclairement en lux. Dans les deux cas, l’éclairement est le flux divisé par la surface. Un rayonnement invisible a un flux énergétique non nul et un flux lumineux nul.', 262,
    <g>
      {t(150, 24, 'Énergétique ou photométrique ?', { size: 14.5, gras: true })}
      {col(14, 'énergétique', OR, 'W', 'W/m²')}{col(156, 'photométrique', '#a16207', 'lm', 'lux')}
      <line x1="146" x2="154" y1="108" y2="108" stroke={NOIR} strokeWidth="2.2"/>
      <FormuleSvg x={96} y={206} s={15} c={NOIR} parts={['E = ', { h: 'φ', b: 'S' }]}/>
      {t(150, 232, 'rayonnement invisible : φén ≠ 0 mais φlum = 0', { size: 12, gras: true, fill: ROUGE })}
      {t(150, 250, 'photométrique = énergétique × K × V(λ)', { size: 12, fill: K.gris })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
const lampe = (x, y, nom, c = '#fde68a') => <g><rect x={x - 30} y={y - 16} width="30" height="32" rx="5" fill="#334155"/><circle cx={x - 2} cy={y} r="15" fill={c} stroke="#475569" strokeWidth="2"/><circle cx={x - 34} cy={y - 24} r="11" fill="#0f172a"/><text x={x - 34} y={y - 19.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{nom}</text></g>;
const mur = (x, y, h, S) => <g><rect x={x} y={y - h / 2} width="26" height={h} rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/><text x={x + 13} y={y + h / 2 + 18} textAnchor="middle" fontSize="14" fill={K.gris}>{S}</text></g>;
// Schéma neutre : 'deux' (deux lampes monochromatiques, même mur), 'une' (une lampe et une surface), 'surfaces' (même faisceau sur une petite puis une grande surface)
export function PhmMur({ type2: type = 'deux' }) {
  if (type === 'surfaces') return (
    <Cad h={170} titre="Un même faisceau lumineux éclaire une petite surface, puis une surface deux fois plus grande">
      {lampe(70, 60, 'A')}{lampe(70, 128, 'A')}
      <polygon points="72,56 340,40 340,80 72,64" fill="#fde68a" opacity="0.45"/><polygon points="72,124 340,96 340,160 72,132" fill="#fde68a" opacity="0.45"/>
      {mur(340, 60, 40, 'S')}{mur(340, 128, 64, '2 S')}
      <text x="250" y="20" textAnchor="middle" fontSize="14" fill={K.gris}>même flux, même lampe, même couleur</text>
    </Cad>);
  if (type === 'une') return (
    <Cad h={112} titre="Une lampe monochromatique éclaire une surface d’aire S">
      {lampe(80, 56, 'A')}<polygon points="82,52 340,30 340,82 82,60" fill="#fde68a" opacity="0.45"/>{mur(340, 56, 52, 'S')}
    </Cad>);
  return (
    <Cad h={196} titre="Deux lampes monochromatiques de couleurs différentes éclairent chacune une partie du même mur, à la même distance">
      {lampe(80, 52, 'A', '#86efac')}{lampe(80, 130, 'B', '#93c5fd')}
      <polygon points="82,48 340,30 340,74 82,56" fill="#86efac" opacity="0.4"/><polygon points="82,126 340,108 340,152 82,134" fill="#93c5fd" opacity="0.4"/>
      {mur(340, 52, 44, 'S')}{mur(340, 130, 44, 'S')}
      <text x="240" y="186" textAnchor="middle" fontSize="14" fill={K.gris}>même puissance, même distance, même surface</text>
    </Cad>);
}
void VERT;
