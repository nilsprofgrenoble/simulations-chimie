// Scènes, cartes et schémas d'exercices de la simulation 502 « L’énergie d’un ressort » (première STI2D).
// Réutilisable : SceneBanc (ressort, chariot et capteur de vitesse), BarresRessort (énergies).
import { SVG, T, Fleche, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1ResModele";

const { NB, nbf, D } = M;
const W = 460;
const cadre = (H, etroit, fond = '#f8fafc') => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });

// x : compression (m) ; s : distance parcourue depuis le départ (null = ressort au repos, chariot posé)
const X0 = 30, ECH = 520;   // px par mètre
export function SceneBanc({ x = 0.1, s = 0, dt, frottement, cacheDt, montreForce, cacheX, k = 200, etroit }) {
  const H = 176, repos = 100 + 0.12 * ECH, depart = repos - x * ECH, pos = depart + s * ECH;   // bord gauche du chariot
  const bout = Math.min(pos, repos), capteur = depart + D * ECH + 30, etiquette = Math.min(capteur, W - 40);   // le drapeau est au milieu du chariot
  const n = 9, ressort = Array.from({ length: n * 2 + 1 }, (_, i) => `${X0 + (bout - X0) * i / (n * 2)},${i === 0 || i === n * 2 ? 108 : i % 2 ? 94 : 122}`).join(' ');
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-banc="1" aria-label={`Chariot poussé par un ressort comprimé de ${nbf(x * 100, 0)} centimètres, capteur de vitesse sur le banc.`}>
      <rect x="0" y="130" width={W} height="12" fill={frottement ? '#d6d3d1' : '#cbd5e1'}/>
      {frottement && Array.from({ length: 30 }, (_, i) => <line key={i} x1={i * 16} y1="142" x2={i * 16 + 8} y2="130" stroke="#78716c" strokeWidth="2"/>)}
      <rect x="14" y="78" width="16" height="52" fill="#475569"/>
      <polyline points={ressort} fill="none" stroke="#1e293b" strokeWidth="4" strokeLinejoin="round"/>
      <g transform={`translate(${Math.min(pos, W - 62)} 0)`}><rect x="0" y="90" width="60" height="30" rx="6" fill={ORANGE}/><rect x="24" y="62" width="12" height="28" fill={ENCRE}/><circle cx="14" cy="124" r="7" fill={ENCRE}/><circle cx="46" cy="124" r="7" fill={ENCRE}/></g>
      <path d={`M${capteur - 14},130 V50 H${capteur + 14} V60 H${capteur - 4} V130 Z`} fill={BLEU}/>
      <line x1={capteur} y1="60" x2={capteur} y2="86" stroke={ROUGE} strokeWidth="3" strokeDasharray="4 3"/>
      <T x={etiquette} y={24} s={16} c={BLEU}>capteur</T>
      {!cacheDt && <T x={etiquette} y={44} s={17} c={ORANGE}>{dt ? `${nbf(dt * 1000, 0)}${NB}ms` : '– ms'}</T>}
      {!cacheX && <><path d={`M${depart},146 H${repos}`} stroke={VIOLET} strokeWidth="3"/><path d={`M${depart},140 v12 M${repos},140 v12`} stroke={VIOLET} strokeWidth="3"/>
      <T x={(depart + repos) / 2} y={170} s={16} c={VIOLET}>x = {nbf(x * 100, 0)}{NB}cm</T></>}
      {montreForce && <><Fleche x1={pos + 60} y1={76} x2={pos + 60 + Math.min(110, M.force(k, x) * 3)} y2={76} c={ROUGE} ep={5}/><T x={pos + 70} y={56} a="start" s={18} c={ROUGE}>force du ressort</T></>}
    </svg>);
}

export function BarresRessort({ k = 200, x = 0.1, m = 0.5, f = 0, s = 0, v = 0, etroit }) {
  const H = 188, b = M.bilan(k, x, m, f, s, v), tot = M.epe(k, x), y = 146;
  const L = [['ressort', b.epe, VIOLET], ['cinétique', b.ec, VERT], ['perdue', b.perdue, ROUGE]];
  return (
    <svg {...cadre(H, etroit, '#fff')} role="img" data-scene-barres="1" aria-label={`Énergies : ressort ${nbf(b.epe)} joule, cinétique ${nbf(b.ec)} joule, perdue ${nbf(b.perdue)} joule.`}>
      <line x1="30" x2="430" y1={y} y2={y} stroke={ENCRE} strokeWidth="2"/>
      {L.map(([n, e, c], i) => { const h = tot > 0 ? e / tot * 100 : 0, cx = 100 + i * 130; return <g key={n}><rect x={cx - 34} y={y - h} width="68" height={h} fill={c}/><T x={cx} y={y - h - 8} s={17} c={c}>{nbf(e)}{NB}J</T><T x={cx} y={y + 24} s={16}>{n}</T></g>; })}
      <T x={230} y={186} s={15} c={GRIS}>total : {nbf(tot)}{NB}J</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteForce = () => (
  <svg viewBox="0 0 300 84" role="img" style={CARTE} aria-label="Force élastique : F égale k fois x. k est la raideur en newtons par mètre, x la déformation en mètres.">
    <C x={150} y={30} s={20} c={ORANGE}>F = k × x</C><C x={150} y={54} w={600}>F (N), x (m), k raideur (N·m⁻¹)</C><C x={150} y={76} w={600}>la force s’oppose à la déformation</C></svg>);
export const CarteEpe = () => (
  <svg viewBox="0 0 300 84" role="img" style={CARTE} aria-label="Énergie potentielle élastique : un demi de k fois x au carré. Doubler la déformation multiplie l’énergie par quatre.">
    <C x={150} y={30} s={20} c={VIOLET}>Epe = ½ × k × x²</C><C x={150} y={54} w={600}>en joules (J)</C><C x={150} y={76} w={600}>x doublé : énergie multipliée par 4</C></svg>);
export const CarteMecanique = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Énergie mécanique : somme des énergies cinétique et potentielle. Elle se conserve sans frottement et diminue avec frottement.">
    <C x={150} y={28} s={18} c={ORANGE}>Em = Ec + Ep</C><C x={150} y={52} w={600}>Ec = ½ × m × v²</C><C x={150} y={78} c={VERT}>sans frottement : Em se conserve</C><C x={150} y={100} c={ROUGE}>avec frottement : Em diminue</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti1Res({ titre, vue, lignes = [], x = 0.1, montreX, frottement }) {
  const scene = <SceneBanc x={x} frottement={frottement} cacheDt={vue !== 'capteur'} cacheX={!montreX} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
