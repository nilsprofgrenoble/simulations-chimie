// Cartes « À retenir » de la simulation 332 (efficacité lumineuse, rayonnement utile, température de couleur) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";
import * as R from "./rayModele";
import * as M from "./eclModele";
import { V } from "./phmModele";

const OR = '#c2410c', BLEU = '#1d4ed8', NOIR = '#1e293b', OCRE = '#a16207';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;

// Carte 1 : efficacité lumineuse
export function SvgEfficaciteCarte() {
  return cadre('L’efficacité lumineuse d’une lampe est son flux lumineux, en lumens, divisé par la puissance électrique qu’elle consomme, en watts. Elle s’exprime en lumens par watt. À flux lumineux égal, une lampe plus efficace consomme moins.', 236,
    <g>
      {t(150, 24, 'Efficacité lumineuse', { size: 14.5, gras: true })}
      <circle cx="62" cy="76" r="26" fill="#fef9c3" stroke={OCRE} strokeWidth="2.4"/><path d="M50,92 L56,74 Q62,64 68,74 L74,92" fill="none" stroke={OR} strokeWidth="2.4" strokeLinecap="round"/>
      {t(62, 122, 'lampe', { size: 12, fill: K.gris })}
      <line x1="94" x2="150" y1="64" y2="64" stroke={OCRE} strokeWidth="2.4"/><polygon points="153,64 144,59 144,69" fill={OCRE}/>{t(124, 56, 'φlum', { size: 13, gras: true, fill: OCRE })}{t(124, 80, 'lumens', { size: 11.5, fill: K.gris })}
      <line x1="94" x2="150" y1="98" y2="98" stroke={BLEU} strokeWidth="2.4"/><polygon points="91,98 100,93 100,103" fill={BLEU}/>{t(124, 90, 'Pélec', { size: 13, gras: true, fill: BLEU })}{t(124, 114, 'watts', { size: 11.5, fill: K.gris })}
      <rect x="170" y="48" width="108" height="64" rx="8" fill="#fff" stroke={K.clair}/>
      <FormuleSvg x={186} y={86} s={16} c={NOIR} parts={['η = ', { h: 'φlum', b: 'Pélec' }]}/>
      {t(150, 150, 'ηlum en lm/W', { size: 13, gras: true })}
      {t(150, 176, 'plus ηlum est grande,', { size: 12.5 })}{t(150, 194, 'moins la lampe consomme', { size: 12.5 })}{t(150, 212, 'pour un même flux lumineux', { size: 12.5 })}
    </g>);
}

// Carte 2 : rayonnement utile pour l’œil (corps chaud)
export function SvgUtileCarte() {
  const x0 = 28, w = 244, yb = 160, hh = 92, X = l => x0 + w * (l - 0.2) / 2.3, Y = (v) => yb - hh * v;
  const cur = (T, f) => { const p = []; for (let l = 0.2; l <= 2.5; l += 0.04) p.push(`${X(l).toFixed(1)},${Y(f(l, T)).toFixed(1)}`); return p.join(' '); };
  const vis = []; for (let l = 0.4; l <= 0.8; l += 0.02) vis.push(l);
  const area = T => `M${X(0.4)},${yb} ` + vis.map(l => `L${X(l).toFixed(1)},${Y(R.planckNorm(l, T) * V(l * 1000)).toFixed(1)}`).join(' ') + ` L${X(0.8)},${yb} Z`;
  return cadre('Un corps chaud rayonne sur toute la courbe d’émission, mais l’œil n’utilise que la partie comprise entre 0,4 et 0,8 micromètre, pondérée par sa sensibilité. À 2 800 kelvins, le maximum est dans l’infrarouge et la partie utile est très petite. Vers 5 800 kelvins, le maximum est dans le visible et la partie utile est bien plus grande.', 252,
    <g>
      {t(150, 22, 'Rayonnement utile pour l’œil', { size: 14, gras: true })}
      <rect x={X(0.4)} y={yb - hh - 4} width={X(0.8) - X(0.4)} height={hh + 4} fill="#e2e8f0" opacity="0.6"/>
      <path d={area(5800)} fill="#facc15" opacity="0.8"/><path d={area(2800)} fill="#f97316" opacity="0.85"/>
      <polyline points={cur(5800, R.planckNorm)} fill="none" stroke={BLEU} strokeWidth="2.6" strokeLinejoin="round"/><polyline points={cur(2800, (l, T) => R.planckNorm(l, T) * 0.62)} fill="none" stroke={OR} strokeWidth="2.6" strokeLinejoin="round"/>
      <line x1={x0} x2={x0 + w + 6} y1={yb} y2={yb} stroke={NOIR} strokeWidth="2"/><line x1={x0} x2={x0} y1={yb - hh - 6} y2={yb} stroke={NOIR} strokeWidth="2"/>
      {t(x0 + w + 2, yb + 18, 'λ', { size: 13, gras: true, a: 'end' })}{t((X(0.4) + X(0.8)) / 2, yb + 18, 'visible', { size: 11.5, fill: K.gris })}
      {t(X(1.05) + 4, Y(0.62) - 6, '2 800 K', { size: 12, gras: true, fill: OR, a: 'start' })}{t(X(0.5) + 70, Y(0.9) - 4, '5 800 K', { size: 12, gras: true, fill: BLEU, a: 'start' })}
      {t(150, 204, 'filament à 2 800 K : ≈ 15 lm par W rayonné', { size: 12, gras: true, fill: OR })}
      {t(150, 224, 'corps à 5 800 K : ≈ 90 lm par W rayonné', { size: 12, gras: true, fill: BLEU })}
    </g>);
}

// Carte 3 : température de couleur
export function SvgCouleurCarte() {
  const lst = [[2700, 'chaud'], [4000, 'neutre'], [6500, 'froid']];
  return cadre('La température de couleur d’une lampe est la température du corps noir qui a la couleur la plus proche. Elle s’exprime en kelvins. Une température de couleur basse, vers 2 700 kelvins, donne un blanc chaud, jaune orangé. Une température élevée, vers 6 500 kelvins, donne un blanc froid, bleuté. Ce n’est pas la température de la lampe.', 226,
    <g>
      {t(150, 24, 'Température de couleur', { size: 14.5, gras: true })}
      {lst.map(([T, n], i) => <g key={T}><circle cx={52 + i * 98} cy="72" r="32" fill={rgb(M.couleurTc(T))} stroke="#94a3b8" strokeWidth="2"/>{t(52 + i * 98, 76, `${T} K`, { size: 12.5, gras: true, fill: i === 2 ? '#0f172a' : '#1e293b' })}{t(52 + i * 98, 124, `blanc ${n}`, { size: 12 })}</g>)}
      <line x1="30" x2="270" y1="146" y2="146" stroke={NOIR} strokeWidth="2"/><polygon points="274,146 265,141 265,151" fill={NOIR}/>{t(150, 164, 'Tc croissante : lumière de plus en plus bleutée', { size: 12 })}
      {t(150, 192, 'Tc décrit la couleur de la lumière,', { size: 12.5, gras: true, fill: OR })}{t(150, 210, 'pas la chaleur de la lampe', { size: 12.5, gras: true, fill: OR })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
const ampoule = (x, y, nom, c = '#fef9c3') => <g><rect x={x - 12} y={y + 30} width="24" height="22" rx="4" fill="#475569"/><circle cx={x} cy={y} r="34" fill={c} stroke="#a16207" strokeWidth="2.4"/><path d={`M${x - 13},${y + 30} L${x - 8},${y + 4} Q${x},${y - 12} ${x + 8},${y + 4} L${x + 13},${y + 30}`} fill="none" stroke="#c2410c" strokeWidth="2.4" strokeLinecap="round"/><text x={x} y={y + 74} textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">{nom}</text></g>;
// 'deux' (deux lampes, même flux lumineux), 'doc' (fiche technique d’une lampe), 'spectre' (spectre d’émission d’une lampe et courbe de l’œil)
export function EclLampes({ type2: type = 'deux' }) {
  if (type === 'doc') return (
    <Cad h={170} titre="Fiche technique d’une lampe : flux lumineux, puissance électrique et température de couleur, sans valeurs">
      {ampoule(90, 62, 'lampe')}
      <rect x="170" y="22" width="280" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2"/>
      <text x="310" y="46" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">documentation</text>
      {['flux lumineux (lm)', 'puissance électrique (W)', 'température de couleur (K)'].map((s, i) => <g key={s}><line x1="188" x2="432" y1={64 + i * 30} y2={64 + i * 30} stroke="#e2e8f0"/><text x="196" y={88 + i * 30 - 2 - 0} fontSize="14" fill="#334155">{s}</text></g>)}
    </Cad>);
  if (type === 'spectre') return (
    <Cad h={216} titre="Spectre d’émission d’une lampe à incandescence et courbe de sensibilité de l’œil, avec le domaine visible marqué">
      {(() => { const x0 = 70, w = 340, yb = 176, X = l => x0 + w * (l - 0.2) / 2.3, Y = v => yb - 130 * v, pa = [], pv = [];
        for (let l = 0.2; l <= 2.5; l += 0.03) pa.push(`${X(l).toFixed(1)},${Y(R.planckNorm(l, 2800)).toFixed(1)}`); for (let l = 0.38; l <= 0.78; l += 0.02) pv.push(`${X(l).toFixed(1)},${Y(V(l * 1000)).toFixed(1)}`);
        return <g><rect x={X(0.4)} y="30" width={X(0.8) - X(0.4)} height={yb - 30} fill="#e2e8f0" opacity="0.6"/><polyline points={pa.join(' ')} fill="none" stroke="#c2410c" strokeWidth="3.2"/><polyline points={pv.join(' ')} fill="none" stroke="#1d4ed8" strokeWidth="2.4" strokeDasharray="6 4"/>
          <line x1={x0} x2={x0 + w + 16} y1={yb} y2={yb} stroke="#1e293b" strokeWidth="2"/><line x1={x0} x2={x0} y1="30" y2={yb} stroke="#1e293b" strokeWidth="2"/>
          <text x={x0 + w + 12} y={yb + 18} textAnchor="end" fontSize="15" fontWeight="700">λ</text><text x={(X(0.4) + X(0.8)) / 2} y={yb + 18} textAnchor="middle" fontSize="13" fill="#475569">visible</text>
          <text x="240" y="206" textAnchor="middle" fontSize="14" fill="#475569">émission de la lampe (trait plein) et sensibilité de l’œil (pointillés)</text></g>; })()}
    </Cad>);
  return (
    <Cad h={170} titre="Deux lampes de technologies différentes qui produisent le même flux lumineux">
      {ampoule(120, 62, 'A', '#fef08a')}{ampoule(360, 62, 'B', '#e0f2fe')}
      <text x="240" y="70" textAnchor="middle" fontSize="15" fill="#475569">même flux lumineux</text><line x1="196" x2="284" y1="82" y2="82" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4"/>
    </Cad>);
}
