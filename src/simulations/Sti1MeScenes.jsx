// Scènes, cartes et schémas d'exercices de la simulation 508 (TP matériaux, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti1MeModele";

const { NB, fixe, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Appareil = ({ x, y, nom, val, c, w = 120 }) => <g><rect x={x} y={y} width={w} height="56" rx="8" fill="#0f172a"/><text x={x + w / 2} y={y + 24} textAnchor="middle" fontSize="18" fontWeight="800" fill={c}>{val}</text><text x={x + w / 2} y={y + 46} textAnchor="middle" fontSize="16" fill="#e2e8f0">{nom}</text></g>;
const v = (x, d, u) => (x === undefined ? '– –' : `${fixe(x, d)} ${u}`);

export function SceneFil({ L = 2, d = 0.4, U, I, muet, etroit }) {
  const H = 240;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="8" aria-label="Un fil métallique tendu est alimenté par un générateur ; un ampèremètre en série et un voltmètre aux bornes du fil.">
      <rect x="40" y="96" width="380" height="8" rx="4" fill="#b45309"/><rect x="34" y="88" width="14" height="30" fill="#475569"/><rect x="412" y="88" width="14" height="30" fill="#475569"/>
      <T x={230} y={76} s={18}>{muet ? 'fil' : `fil de ${nbf(L)} m, diamètre ${nbf(d, 1)} mm`}</T>
      <g stroke={ENCRE} strokeWidth="2.5" fill="none"><path d="M40,100 V36 H170"/><path d="M290,36 H420 V100"/><path d="M80,100 V150 H200"/><path d="M260,150 H380 V100" /></g>
      <rect x="170" y="18" width="120" height="36" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/><T x={230} y={43} s={17}>générateur</T>
      <circle cx="40" cy="62" r="18" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><T x={40} y={68} s={18}>A</T><circle cx="230" cy="150" r="20" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><T x={230} y={156} s={18}>V</T>
      <Appareil x={60} y={176} nom="ampèremètre" val={v(I, 3, 'A')} c="#fca5a5" w={140}/><Appareil x={260} y={176} nom="voltmètre" val={v(U, 2, 'V')} c="#93c5fd" w={140}/>
    </svg>);
}

export function SceneIndice({ mat = 'plexiglas', i = 40, r, muet, etroit }) {
  const H = 270, cx = 210, cy = 130, R = 110, a = i * Math.PI / 180, b = (r ?? M.refraction(mat, i)) * Math.PI / 180;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="9" aria-label="Un rayon laser arrive sur le bord plat d’un demi-disque transparent posé sur un rapporteur.">
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#94a3b8" strokeWidth="2"/>
      <path d={`M${cx - R},${cy} A${R},${R} 0 0 0 ${cx + R},${cy} Z`} fill="#bae6fd" opacity="0.75" stroke="#0369a1" strokeWidth="2.5"/>
      <line x1={cx} x2={cx} y1={cy - R - 8} y2={cy + R + 8} stroke={GRIS} strokeWidth="1.5" strokeDasharray="6 5"/>
      <line x1={cx - R * Math.sin(a)} y1={cy - R * Math.cos(a)} x2={cx} y2={cy} stroke={ROUGE} strokeWidth="4"/>
      <line x1={cx} y1={cy} x2={cx + R * Math.sin(b)} y2={cy + R * Math.cos(b)} stroke={ROUGE} strokeWidth="4"/>
      <T x={cx - 18} y={cy - 62} s={19}>i</T><T x={cx + 15} y={cy + 78} s={19}>r</T>
      <T x={cx - R - 30} y={cy - 40} s={18} c={GRIS}>air</T><T x={cx - R - 36} y={cy + 56} s={18} c={BLEU}>{muet ? 'bloc' : mat}</T>
      <Appareil x={326} y={40} nom="angle i" val={muet ? '– –' : `${nbf(i)}°`} c="#fca5a5"/><Appareil x={326} y={160} nom="angle r" val={muet || r === undefined ? '– –' : `${fixe(r, 1)}°`} c="#86efac"/>
    </svg>);
}

export function ScenePlaque({ mat = 'laine de verre', e = 5, t1, t2, phi, muet, etroit }) {
  const H = 250, w = 18 + e * 7;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="10" aria-label="Une plaque d’isolant est chauffée d’un côté. Deux thermomètres et un fluxmètre mesurent les températures et le flux thermique.">
      <rect x="60" y="40" width="46" height="130" rx="6" fill="#fecaca" stroke={ROUGE} strokeWidth="2.5"/><T x={83} y={216} s={17} c={ROUGE}>chauffage</T>
      <rect x="106" y="40" width={w} height="130" fill="#fde68a" stroke="#92400e" strokeWidth="2.5"/><T x={106 + w / 2} y={28} s={18}>{muet ? 'plaque' : mat}</T>
      <rect x={106 + w} y="40" width="12" height="130" fill="#475569"/><T x={106 + w / 2} y={190} s={17}>{muet ? 'e' : `${e} cm`}</T>
      <g stroke={ORANGE} strokeWidth="4" fill="none">{[70, 105, 140].map(y => <path key={y} d={`M${124 + w},${y} h34 m-10,-7 l10,7 l-10,7`}/>)}</g>
      <Appareil x={300} y={20} nom="côté chaud θ₁" val={muet ? '– –' : v(t1, 1, '°C')} c="#fca5a5" w={146}/><Appareil x={300} y={92} nom="côté froid θ₂" val={muet ? '– –' : v(t2, 1, '°C')} c="#93c5fd" w={146}/><Appareil x={300} y={164} nom="fluxmètre φ" val={muet ? '– –' : v(phi, 1, 'W/m²')} c="#fcd34d" w={146}/>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteRho = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Résistivité rho égale R fois S divisée par L.">
    <C x={150} y={28} c={ORANGE}>R = ρ × L divisée par S</C><C x={150} y={54} w={600}>ρ : propre au métal, en Ω·m</C><C x={150} y={80} c={BLEU}>petite ρ : bon conducteur</C></svg>);
export const CarteN = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Loi de Snell-Descartes : sin i égale n sin r.">
    <C x={150} y={28} c={ORANGE}>sin i = n × sin r</C><C x={150} y={54} w={600}>angles mesurés depuis la normale</C><C x={150} y={80} c={BLEU}>n : sans unité, supérieur à 1</C></svg>);
export const CarteR = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Résistance thermique surfacique égale écart de température divisé par le flux par mètre carré.">
    <C x={150} y={28} c={ORANGE}>R = Δθ divisé par φ</C><C x={150} y={54} w={600}>en m²·K·W⁻¹</C><C x={150} y={80} c={VERT}>grande R : bon isolant</C></svg>);

export function SchemaSti1Me({ titre, objet = 'fil', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>
      {objet === 'indice' ? <SceneIndice muet etroit/> : objet === 'plaque' ? <ScenePlaque muet etroit/> : <SceneFil muet etroit/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
