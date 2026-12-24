// Scènes, cartes et schémas d'exercices de la simulation 499 « Faire tourner » (terminale STI2D).
// Réutilisable : SceneCle (clé et boulon), SceneVolant (couple de forces), SceneTreuil, SceneCaracteristique (moteur et charge).
import { SVG, T, Fleche, haut, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import * as M from "./sti2RotModele";

const { NB, nbf, C0, W0 } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });

export function SceneCle({ F = 150, d = 0.2, angle = 90, cacheM, inconnue, etroit }) {
  const H = 250, x0 = 80, y0 = 130, x = x0 + d * 800, a = angle * Math.PI / 180, L = 40 + F / 3;
  const ex = x + L * Math.cos(a) * (angle === 0 ? 1 : 0), ey = y0 + (angle === 0 ? 0 : L);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-cle="1" aria-label={`Clé de longueur ${nbf(d)} mètre sur un boulon.`}>
      <line x1={x0} y1={y0} x2={x + 12} y2={y0} stroke="#64748b" strokeWidth="16" strokeLinecap="round"/>
      <circle cx={x0} cy={y0} r="22" fill="#94a3b8" stroke="#334155" strokeWidth="3"/><circle cx={x0} cy={y0} r="8" fill="#334155"/>
      <Fleche x1={x} y1={y0} x2={ex} y2={ey} c={ROUGE} ep={4}/>
      <T x={angle === 0 ? Math.min(x + 14, 392) : x > 340 ? x - 14 : x + 14} y={angle === 0 ? y0 + 38 : y0 + 56} s={18} c={ROUGE} a={angle === 0 ? 'middle' : x > 340 ? 'end' : 'start'}>{inconnue ? 'F = ?' : `${nbf(F)}${NB}N`}</T>
      <path d={`M${x0},${y0 - 40} H${x}`} stroke={BLEU} strokeWidth="2.5"/><path d={`M${x0},${y0 - 47} V${y0 - 33} M${x},${y0 - 47} V${y0 - 33}`} stroke={BLEU} strokeWidth="2.5"/>
      <T x={(x0 + x) / 2} y={y0 - 50} s={18} c={BLEU}>{nbf(d)}{NB}m</T>
      {!cacheM && <T x={230} y={232} s={19} c={ORANGE}>M = {nbf(M.moment(F, d, angle), 1)}{NB}N·m</T>}
    </svg>);
}

export function SceneVolant({ F = 25, D = 0.4, cacheM, etroit }) {
  const H = 250, cx = 230, cy = 118, R = 78;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-volant="1" aria-label={`Volant de diamètre ${nbf(D)} mètre : deux forces opposées de ${F} newtons.`}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#475569" strokeWidth="11"/><circle cx={cx} cy={cy} r="10" fill="#334155"/>
      <path d={`M${cx - R},${cy} H${cx + R}`} stroke="#94a3b8" strokeWidth="5"/>
      <Fleche x1={cx + R} y1={cy} x2={cx + R} y2={cy - 70} c={ROUGE} ep={4}/><Fleche x1={cx - R} y1={cy} x2={cx - R} y2={cy + 70} c={ROUGE} ep={4}/>
      <T x={cx + R + 12} y={cy - 48} a="start" s={18} c={ROUGE}>{F}{NB}N</T><T x={cx - R - 12} y={cy + 56} a="end" s={18} c={ROUGE}>{F}{NB}N</T>
      <T x={cx} y={cy - 14} s={18} c={BLEU}>{nbf(D)}{NB}m</T>
      {!cacheM && <T x={230} y={236} s={19} c={ORANGE}>M = {nbf(F * D, 1)}{NB}N·m</T>}
    </svg>);
}

export function SceneTreuil({ w = 75, t = 0, masquer, R = M.R_TAMBOUR, etroit }) {
  const H = 232, a = t * Math.min(w, 150) / 12, y = 190 - reste(t * w / 4, 80);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-treuil="1" aria-label="Treuil : un tambour entraîné par un moteur, qui soulève une charge.">
      <rect x="40" y="56" width="92" height="66" rx="10" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="3"/><T x={86} y={96} s={17}>moteur</T>
      <line x1="132" y1="89" x2="240" y2="89" stroke="#64748b" strokeWidth="9"/>
      <circle cx="268" cy="89" r="34" fill="#cbd5e1" stroke="#334155" strokeWidth="4"/>
      <g transform={`rotate(${-a * 57} 268 89)`}><path d="M268,89 H302 M268,89 L251,59 M268,89 L251,119" stroke="#334155" strokeWidth="5"/></g>
      <line x1="302" y1="89" x2="302" y2={y} stroke="#475569" strokeWidth="3"/>
      <rect x="276" y={y} width="52" height="38" rx="6" fill="#fde68a" stroke="#92400e" strokeWidth="3"/>
      {R != null && <T x={340} y={50} a="start" s={17} c={BLEU}>R = {nbf(R * 100, 1)}{NB}cm</T>}
      {!masquer && <><T x={340} y={140} a="start" s={17}>ω = {nbf(w, 0)}{NB}rad/s</T><T x={340} y={166} a="start" s={17} c={ORANGE}>v = {nbf(M.vitesse(R, w), 2)}{NB}m/s</T></>}
    </svg>);
}

// Caractéristique mécanique d'un moteur et charge
export function SceneCaracteristique({ Cr = 20, point = true, charge = true, etroit }) {
  const H = 270, x = w => 62 + w * 2.4, y = C => 222 - C * 4.6, p = M.fonctionnement(Cr);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-caracteristique="1" aria-label={`Couple en fonction de la vitesse angulaire : la droite du moteur part de ${C0} newtons mètres à l’arrêt et s’annule à ${W0} radians par seconde.`}>
      {[0, 10, 20, 30, 40].map(c => <g key={c}><line x1="62" x2={x(150)} y1={y(c)} y2={y(c)} stroke="#e2e8f0" strokeWidth="1.5"/><T x={52} y={y(c) + 6} a="end" s={16} w={600}>{c}</T></g>)}
      {[0, 25, 50, 75, 100, 125, 150].map(w => <g key={w}><line y1="222" y2="38" x1={x(w)} x2={x(w)} stroke="#e2e8f0" strokeWidth="1.5"/><T x={x(w)} y={243} s={16} w={600}>{w}</T></g>)}
      <path d={`M62,32 V222 H440`} stroke={ENCRE} strokeWidth="2.5" fill="none"/>
      <line x1={x(0)} y1={y(C0)} x2={x(W0)} y2={y(0)} stroke={BLEU} strokeWidth="4"/><T x={x(40)} y={y(30) - 6} a="start" s={16} c={BLEU}>moteur</T>
      {charge && <><line x1="62" x2={x(150)} y1={y(Cr)} y2={y(Cr)} stroke={ROUGE} strokeWidth="4" strokeDasharray="9 6"/><T x={x(150)} y={y(Cr) - 9} a="end" s={16} c={ROUGE}>charge</T></>}
      {point && charge && Cr < C0 && <circle cx={x(p.w)} cy={y(p.C)} r="8" fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>}
      <T x={70} y={24} a="start" s={16}>couple (N·m)</T><T x={440} y={264} a="end" s={16}>ω (rad/s)</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteMoment = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Moment d’une force perpendiculaire au bras de levier : M égale F fois d, en newtons mètres. Pour un couple, F fois la distance entre les deux forces.">
    <C x={150} y={28} s={20} c={ORANGE}>M = F × d</C><C x={150} y={54} w={600}>F (N), d : bras de levier (m)</C><C x={150} y={78} w={600}>M en N·m</C><C x={150} y={102} c={BLEU}>couple : F × distance entre les forces</C></svg>);
export const CarteVitesse = () => (
  <svg viewBox="0 0 300 88" role="img" style={CARTE} aria-label="Vitesse linéaire d’un point à la distance R de l’axe : v égale R fois oméga.">
    <C x={150} y={32} s={20} c={ORANGE}>v = R × ω</C><C x={150} y={58} w={600}>v (m/s), R (m), ω (rad/s)</C><C x={150} y={80} w={600}>1 tour = 2π radians</C></svg>);
export const CartePoint = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Point de fonctionnement : intersection de la caractéristique du moteur et de celle de la charge. Puissance mécanique P égale C fois oméga.">
    <C x={150} y={24} c={BLEU}>point de fonctionnement :</C><C x={150} y={48} w={600}>le couple du moteur = le couple résistant</C><C x={150} y={80} s={20} c={ORANGE}>P = C × ω</C><C x={150} y={104} w={600}>P (W), C (N·m), ω (rad/s)</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Rot({ titre, vue, lignes = [], F, d, angle, D, w, Cr, point, cacheM, inconnue, R }) {
  const scene = vue === 'cle' ? <SceneCle F={F} d={d} angle={angle} cacheM={cacheM !== false} inconnue={inconnue} etroit/> : vue === 'volant' ? <SceneVolant F={F} D={D} cacheM={cacheM !== false} etroit/>
    : vue === 'treuil' ? <SceneTreuil w={w} R={R} masquer etroit/> : <SceneCaracteristique Cr={Cr} point={point} charge={Cr != null} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
