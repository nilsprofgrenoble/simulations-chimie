// Scènes, cartes et schémas d'exercices de la simulation 514 (TP pointage d'un film, STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT, Fleche } from "./Sti2dPileCommun";
import * as M from "./sti1MvModele";

const { NB, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const X = cm => 30 + cm * 3.9;

export function ScenePointage({ cas = 'piste inclinée', n = 1, etalon, muet, etroit }) {
  const H = 230, x = M.positions(cas), k = Math.max(0, Math.min(M.N - 1, n - 1));
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="21" aria-label="Film d’un chariot sur une piste, avec une règle graduée et les positions pointées image par image.">
      <line x1="16" x2="444" y1="126" y2="126" stroke="#334155" strokeWidth="5"/>
      {!muet && x.slice(0, n).map((v, i) => <g key={i}><circle cx={X(v) + 24} cy="138" r="5" fill={ORANGE}/><T x={X(v) + 24} y={158 + (i % 2) * 18} s={14} c={ORANGE}>{i}</T></g>)}
      <g transform={`translate(${X(muet ? 0 : x[k])} 0)`}><rect x="0" y="82" width="48" height="30" rx="6" fill={BLEU}/><circle cx="10" cy="118" r="7" fill="#0f172a"/><circle cx="38" cy="118" r="7" fill="#0f172a"/><circle cx="24" cy="97" r="6" fill="#fff"/></g>
      <rect x={X(0) + 24} y="190" width={X(50) - X(0)} height="12" fill="#fde68a" stroke="#334155"/>
      <T x={X(25) + 24} y={222} s={15} c={etalon ? VERT : GRIS}>{muet ? 'règle' : `règle étalon : 50 cm${etalon ? ' ✓' : ''}`}</T>
      {!muet && <T x={430} y={30} s={16} a="end">image {k} · t = {nbf(k * M.DT, 1)} s</T>}
      <T x={84} y={30} s={15} a="start" c={GRIS}>{muet ? 'film' : cas}</T>
    </svg>);
}

export function SceneGraphe({ cas = 'piste inclinée', montre = true, muet, etroit }) {
  const H = 220, x = M.positions(cas), Xg = t => 56 + t * 350, Yg = v => 180 - v * 110;
  const pts = [1, 2, 3, 4].map(i => [i * M.DT, M.vitesse(x, i)]);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="22" aria-label="Graphique de la vitesse du chariot en fonction du temps.">
      <line x1="56" x2="446" y1="180" y2="180" stroke={ENCRE} strokeWidth="2"/><line x1="56" x2="56" y1="20" y2="180" stroke={ENCRE} strokeWidth="2"/>
      {[0.5, 1].map(v => <g key={v}><line x1="56" x2="446" y1={Yg(v)} y2={Yg(v)} stroke="#cbd5e1"/><T x={36} y={Yg(v) + 5} s={14} c={GRIS}>{muet ? '' : nbf(v)}</T></g>)}
      {[0.2, 0.4, 0.6, 0.8, 1].map(t => <T key={t} x={Xg(t)} y={200} s={14} c={GRIS}>{muet ? '' : nbf(t, 1)}</T>)}
      <T x={60} y={14} s={14} a="start">v (m/s)</T><T x={446} y={216} s={14} a="end">t (s)</T>
      {!muet && montre && pts.map(([t, v]) => <circle key={t} cx={Xg(t)} cy={Yg(v)} r="6" fill={ROUGE}/>)}
      {!muet && montre && <line x1={Xg(pts[0][0])} y1={Yg(pts[0][1])} x2={Xg(pts[3][0])} y2={Yg(pts[3][1])} stroke={ROUGE} strokeWidth="2" strokeDasharray="6 4"/>}
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CartePointage = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Pour pointer : caméra face au mouvement, règle étalon dans le plan, un point par image au même repère du mobile.">
    <C x={150} y={28} w={600}>caméra face à la piste, immobile</C><C x={150} y={54} c={ORANGE}>une règle étalon dans le plan</C><C x={150} y={80} w={600}>toujours le même repère du mobile</C></svg>);
export const CarteVitesse = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Vitesse à l’image i : distance entre l’image d’après et l’image d’avant, divisée par deux intervalles de temps.">
    <C x={150} y={28} c={ORANGE}>vitesse à l’image i :</C><C x={150} y={58}>distance entre images i−1 et i+1</C><C x={150} y={86} c={BLEU}>divisée par 2 × Δt</C></svg>);
export const CarteAccel = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Accélération : variation de vitesse divisée par la durée. Positive accéléré, nulle uniforme, négative ralenti.">
    <C x={150} y={28} c={ORANGE}>a = variation de v par la durée</C><C x={150} y={54} c={VERT}>a &gt; 0 : accéléré ; a = 0 : uniforme</C><C x={150} y={84} c={ROUGE}>a &lt; 0 : ralenti (vitesse positive)</C></svg>);

export function SchemaSti1Mv({ titre, objet = 'film', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{objet === 'graphe' ? <SceneGraphe muet etroit/> : <ScenePointage muet etroit/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
