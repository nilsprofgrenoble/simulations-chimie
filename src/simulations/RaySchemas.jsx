// Cartes « À retenir » de la simulation 330 (spectre d’un corps chaud, loi de Wien, loi de Stefan, partie visible du spectre) et schémas neutres des exercices.
// Cartes : viewBox de 300 de large, textes de 12,5 à 16, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";
import * as M from "./rayModele";

const OR = '#b45309', ROUGE = '#dc2626', BLEU = '#0369a1', NOIR = '#1e293b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const Lmax = ({ x, y, s = 13, c = NOIR, a = 'middle' }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>λ<tspan fontSize={s * 0.72} dy={s * 0.28}>max</tspan></text>;

// Courbe de Planck normalisée au maximum de hauteur hmax * amp (axe linéaire de 0 à lmax µm), en pixels
const courbe = (T, x0, w, yb, lmax, hmax, col, sw = 2.8, tirets) => {
  const pts = []; for (let i = 0; i <= 120; i++) { const lam = 0.03 + (lmax - 0.03) * i / 120; pts.push(`${(x0 + w * lam / lmax).toFixed(1)},${(yb - hmax * Math.min(1.05, M.planckNorm(lam, T))).toFixed(1)}`); }
  return <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={tirets}/>;
};
const axes = (x0, x1, yb, ytop, lib = 'λ') => <g><line x1={x0} x2={x1} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/><line x1={x0} x2={x0} y1={ytop} y2={yb} stroke={NOIR} strokeWidth="2"/>{t(x1 - 2, yb + 15, lib, { size: 13, gras: true, a: 'end' })}</g>;

// Carte 1 : le spectre d’un corps chaud est continu ; le maximum se déplace vers les courtes longueurs d’onde et la courbe monte
export function SvgSpectresChaudsCarte() {
  const x0 = 34, w = 236, yb = 192, lm = 4, h5 = 118, Ts = [3000, 4000, 5000], cs = ['#2563eb', '#d97706', ROUGE], k = T => Math.pow(T / 5000, 5);
  return cadre('Le spectre d’un corps chaud est continu. Quand la température augmente, la courbe monte et son maximum se déplace vers les courtes longueurs d’onde.', 252,
    <g>
      {t(150, 24, 'Spectre d’un corps chaud', { size: 14.5, gras: true })}
      <rect x={x0 + w * 0.4 / lm} y="44" width={w * 0.4 / lm} height={yb - 44} fill="url(#sp-arc)" opacity="0.45"/>
      <defs><linearGradient id="sp-arc" x1="0" x2="1" y1="0" y2="0">{[[0, '#7c3aed'], [0.3, '#2563eb'], [0.5, '#16a34a'], [0.75, '#eab308'], [1, '#dc2626']].map(([o, c]) => <stop key={o} offset={o} stopColor={c}/>)}</linearGradient></defs>
      {Ts.map((T, i) => <g key={T}>{courbe(T, x0, w, yb, lm, h5 * k(T), cs[i])}</g>)}
      {axes(x0, x0 + w + 10, yb, 40)}
      {t(x0 + 78, 56, 'T₃', { size: 13, gras: true, fill: ROUGE })}{t(x0 + 111, 94, 'T₂', { size: 13, gras: true, fill: '#d97706' })}{t(x0 + 140, 160, 'T₁', { size: 13, gras: true, fill: '#2563eb' })}
      <line x1={x0 + 130} x2={x0 + 58} y1={72} y2={72} stroke={NOIR} strokeWidth="2"/><polygon points={`${x0 + 54},72 ${x0 + 63},67 ${x0 + 63},77`} fill={NOIR}/>
      {t(150, 214, 'T croissante : la courbe monte,', { size: 12.5, gras: true, fill: NOIR })}
      {t(150, 233, 'le maximum se décale vers les petites λ', { size: 12.5, gras: true, fill: NOIR })}
    </g>);
}

// Carte 2 : loi de Wien
export function SvgWienCarte() {
  const x0 = 34, w = 236, yb = 150, lm = 4, T = 3000, xp = x0 + w * M.lambdaMax(T) * 1e6 / lm;
  return cadre('Loi de Wien : le produit de la longueur d’onde du maximum d’émission par la température absolue est constant et vaut 2,898 fois 10 puissance moins 3 mètre kelvin. La température est en kelvins.', 246,
    <g>
      {t(150, 24, 'Loi de Wien', { size: 14.5, gras: true })}
      {courbe(T, x0, w, yb, lm, 92, OR)}{axes(x0, x0 + w + 10, yb, 44)}
      <line x1={xp} x2={xp} y1={yb - 92} y2={yb} stroke={BLEU} strokeWidth="2" strokeDasharray="4 3"/><circle cx={xp} cy={yb - 92} r="4.5" fill={BLEU}/>
      <Lmax x={xp + 8} y={yb - 98} c={BLEU} a="start" s={14}/>
      <FormuleSvg x={64} y={190} s={15} c={NOIR} parts={['λmax × T = 2,898×10⁻³ m·K']}/>
      {t(150, 216, 'T en kelvins : T = θ + 273', { size: 12.5, gras: true, fill: ROUGE })}
      {t(150, 236, 'plus T est grande, plus λmax est petite', { size: 12.5, fill: K.gris })}
    </g>);
}

// Carte 3 : loi de Stefan
export function SvgStefanCarte() {
  const yb = 176, u = 10.5;
  return cadre('Loi de Stefan : la puissance rayonnée par un corps est proportionnelle à son émissivité, à sa surface et à la puissance quatrième de sa température en kelvins. Si la température double, la puissance est multipliée par seize.', 266,
    <g>
      {t(150, 24, 'Loi de Stefan', { size: 14.5, gras: true })}
      <line x1="40" x2="270" y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/>
      <rect x="64" y={yb - u} width="40" height={u} rx="2" fill={BLEU}/>{t(84, yb + 16, 'T', { size: 14, gras: true, fill: BLEU })}{t(84, yb - u - 6, '𝒫', { size: 14, gras: true, fill: BLEU })}
      <rect x="190" y={yb - 16 * u} width="40" height={16 * u} rx="2" fill={ROUGE}/>{t(210, yb + 16, '2T', { size: 14, gras: true, fill: ROUGE })}{t(210, yb - 16 * u - 6, '16 𝒫', { size: 14, gras: true, fill: ROUGE })}
      <FormuleSvg x={46} y={212} s={16} c={NOIR} parts={['𝒫 = ε σ S T⁴']}/>
      {t(150, 236, 'ε : émissivité, entre 0 et 1 (corps noir : ε = 1)', { size: 12, fill: K.gris })}
      {t(150, 254, 'T en kelvins ; 𝒫 en watts, S en m²', { size: 12, fill: K.gris })}
    </g>);
}

// Carte 4 : ce que l’œil voit d’un corps chaud (fenêtre du visible)
export function SvgVisibleCarte() {
  const x0 = 30, w = 240, yb = 150, X = lam => x0 + w * Math.log(lam / 0.1) / Math.log(300), sc = (T, hm, col, tir) => {
    const pts = []; for (let i = 0; i <= 150; i++) { const lam = 0.1 * Math.pow(300, i / 150); pts.push(`${X(lam).toFixed(1)},${(yb - hm * Math.min(1.04, M.planckNorm(lam, T))).toFixed(1)}`); }
    return <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth="2.8" strokeLinejoin="round" strokeDasharray={tir}/>;
  };
  return cadre('Seule la partie de la courbe comprise entre 400 et 800 nanomètres est vue par l’œil. Un corps moins chaud, dont le maximum est dans l’infrarouge, n’a que l’extrémité rouge de sa courbe dans le visible : il paraît rouge sombre. Un corps plus chaud paraît blanc.', 252,
    <g>
      {t(150, 24, 'Ce que l’œil voit', { size: 14.5, gras: true })}
      <defs><linearGradient id="vi-arc" x1="0" x2="1" y1="0" y2="0">{[[0, '#7c3aed'], [0.25, '#2563eb'], [0.5, '#16a34a'], [0.75, '#eab308'], [1, '#dc2626']].map(([o, c]) => <stop key={o} offset={o} stopColor={c}/>)}</linearGradient></defs>
      <rect x={X(0.4)} y="40" width={X(0.8) - X(0.4)} height={yb - 40} fill="url(#vi-arc)" opacity="0.5"/>
      {sc(5800, 86, ROUGE)}{sc(1100, 86, BLEU)}
      <line x1={x0} x2={x0 + w + 8} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/>{t(x0 + w + 6, yb + 15, 'λ', { size: 13, gras: true, a: 'end' })}
      {t(X(0.6), 36, 'visible', { size: 12, gras: true, fill: '#334155' })}
      {t(X(0.18), 118, 'plus chaud', { size: 12, gras: true, fill: ROUGE, a: 'middle' })}{t(X(7), 84, 'moins chaud', { size: 12, gras: true, fill: BLEU })}
      {t(150, 186, 'Moins chaud : maximum dans l’infrarouge,', { size: 12.5, fill: NOIR })}
      {t(150, 204, 'seul le bout rouge est visible', { size: 12.5, fill: NOIR })}
      {t(150, 228, 'Plus chaud : la couleur tend vers le blanc', { size: 12.5, gras: true, fill: NOIR })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
const planche = (x, y, nom, fond, eps) => <g>
  <rect x={x + 30} y={y + 20} width="90" height="22" rx="3" fill="#334155"/>
  <rect x={x} y={y} width="150" height="26" rx="6" fill={fond} stroke="#334155" strokeWidth="2"/>
  <rect x={x + 10} y={y + 5} width="70" height="5" rx="2" fill="#fff" opacity={eps}/>
  <text x={x + 75} y={y + 66} textAnchor="middle" fontSize="15" fill={K.gris}>{nom}</text>
</g>;
// Schéma neutre : 'courbe' (spectre d’un corps chaud, maximum repéré sans valeur), 'plaques' (deux plaques de même température), 'four' (corps chaud et sa surface)
export function RayCourbe({ type2: type = 'courbe' }) {
  if (type === 'plaques') return (
    <Cad h={150} titre="Deux plaques de même surface portées à la même température : une plaque noire mate et une plaque de métal poli">
      {planche(36, 36, 'plaque noire mate', '#1f2937', 0.05)}{planche(294, 36, 'plaque de métal poli', '#cbd5e1', 0.85)}
      <text x="240" y="62" textAnchor="middle" fontSize="15" fontWeight="700" fill={ROUGE}>même température</text>
      <text x="240" y="82" textAnchor="middle" fontSize="15" fill={K.gris}>même surface</text>
    </Cad>);
  const x0 = 70, w = 340, yb = 176, T = type === 'four' ? 1500 : 2500;
  return (
    <Cad h={216} titre="Spectre d’émission d’un corps chaud : courbe continue passant par un maximum, avec axes de la longueur d’onde et de l’émission">
      {courbe(T, x0, w, yb, 6, 130, OR, 3.4)}
      <line x1={x0} x2={x0 + w + 20} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/><line x1={x0} x2={x0} y1={30} y2={yb} stroke={NOIR} strokeWidth="2"/>
      <text x={x0 + w + 16} y={yb + 18} textAnchor="end" fontSize="15" fontWeight="700" fill={NOIR}>λ</text><text x={x0 - 8} y="40" textAnchor="end" fontSize="14" fill={K.gris}>émission</text>
      <line x1={x0 + w * M.lambdaMax(T) * 1e6 / 6} x2={x0 + w * M.lambdaMax(T) * 1e6 / 6} y1={yb - 130} y2={yb} stroke={BLEU} strokeWidth="2" strokeDasharray="5 4"/>
      <text x={x0 + w * M.lambdaMax(T) * 1e6 / 6 + 8} y={yb - 124} fontSize="15" fontWeight="800" fill={BLEU}>λ<tspan fontSize="11" dy="4">max</tspan></text>
      <text x="240" y="206" textAnchor="middle" fontSize="14" fill={K.gris}>spectre continu d’un corps chaud</text>
    </Cad>);
}
