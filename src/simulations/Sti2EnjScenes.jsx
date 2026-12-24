// Scènes, cartes et schémas d'exercices de la simulation 496 « Puissance et énergie » (terminale STI2D).
// Réutilisable : SceneCourbe (P(t), aire, rectangles, curseur à la main), SceneEnergie (E(t) et sécante), SceneReversible (batterie et machine).
import { useRef } from "react";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import { FormuleSvg } from '../svgFrac';
import * as M from "./sti2EnjModele";

const { NB, nbf, PROFILS, DUREE } = M;
const W = 460, X0 = 62, X1 = 446, Y0 = 26, Y1 = 214;
const xT = t => X0 + (X1 - X0) * t / DUREE;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const pasRond = m => (m > 1500 ? 1000 : m > 500 ? 200 : 100);

// Pointer sur le graphique : renvoie l'instant choisi (entier, en minutes)
function usePointage(onPick) {
  const actif = useRef(false);
  if (!onPick) return {};
  const lire = ev => { const { X: x } = coordSvg(ev.currentTarget, ev); onPick(Math.round(Math.min(DUREE, Math.max(0, (x - X0) / (X1 - X0) * DUREE)))); };
  return { onPointerDown: ev => { actif.current = true; ev.currentTarget.setPointerCapture(ev.pointerId); lire(ev); }, onPointerMove: ev => { if (actif.current) lire(ev); },
    onPointerUp: () => { actif.current = false; }, onPointerCancel: () => { actif.current = false; }, style: { cursor: 'ew-resize', touchAction: 'none' } };
}
const Axes = ({ ticks, yv, unite }) => <g>
  {ticks.map(v => <g key={v}><line x1={X0} x2={X1} y1={yv(v)} y2={yv(v)} stroke="#e2e8f0" strokeWidth="1.5"/><T x={X0 - 8} y={yv(v) + 5} s={15} a="end" w={600} halo={false}>{nbf(v)}</T></g>)}
  {[0, 10, 20, 30, 40, 50, 60].map(t => <g key={t}><line x1={xT(t)} x2={xT(t)} y1={Y1} y2={Y1 + 5} stroke="#334155" strokeWidth="1.5"/><T x={xT(t)} y={Y1 + 21} s={15} w={600}>{t}</T></g>)}
  <line x1={X0} x2={X0} y1={Y0 - 4} y2={Y1} stroke="#334155" strokeWidth="2.5"/><line x1={X0} x2={X1 + 6} y1={yv(0)} y2={yv(0)} stroke="#334155" strokeWidth="2.5"/>
  <T x={X0 + 10} y={Y0 - 6} s={15} a="start">{unite}</T><T x={X1} y={Y1 + 40} s={15} a="end">t (min)</T>
</g>;

// ══════════ 1. P(t) : l'aire sous la courbe est l'énergie ══════════
export function SceneCourbe({ k = 'velo', t, aire = 0, rect, valeur, onPick, perso, etroit }) {
  const p = perso || PROFILS[k], H = 262, yP = v => Y1 - (Y1 - Y0) * (v - p.min) / (p.max - p.min), y0 = yP(0);
  const ticks = []; for (let v = Math.ceil(p.min / pasRond(p.max)) * pasRond(p.max); v <= p.max; v += pasRond(p.max)) ticks.push(v);
  const chemin = p.pts.map(([a, b], i) => `${i ? 'L' : 'M'}${xT(a)},${yP(b)}`).join(' ');
  const zone = jusqu => { if (!jusqu) return null; const pts = [[0, 0]]; for (let u = 0; u <= jusqu; u += 0.5) pts.push([u, M.puissance(k, Math.max(u - 1e-6, 1e-6))]); pts.push([jusqu, 0]);
    const d = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${xT(a)},${yP(b)}`).join(' ') + ' Z';
    return <g><clipPath id={`haut-${k}`}><rect x="0" y="0" width={W} height={y0}/></clipPath><clipPath id={`bas-${k}`}><rect x="0" y={y0} width={W} height={H}/></clipPath>
      <path d={d} fill={ORANGE} opacity="0.35" clipPath={`url(#haut-${k})`}/><path d={d} fill={VIOLET} opacity="0.35" clipPath={`url(#bas-${k})`}/></g>; };
  return (
    <svg {...cadre(H, etroit)} {...usePointage(onPick)} role="img" data-scene-courbe={k} aria-label={`Puissance en fonction du temps : ${p.nom}.`}>
      <Axes ticks={ticks} yv={yP} unite="P (W)"/>
      {!rect && zone(aire)}
      {rect && M.rectangles(k, rect).map(r => <rect key={r.t} x={xT(r.t)} width={Math.max(1, xT(Math.min(DUREE, r.t + rect)) - xT(r.t))} y={Math.min(y0, yP(r.P))} height={Math.abs(yP(r.P) - y0)} fill={r.P >= 0 ? ORANGE : VIOLET} opacity="0.3" stroke={r.P >= 0 ? ORANGE : VIOLET} strokeWidth="1.2"/>)}
      <path d={chemin} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round"/>
      {t != null && <g><line x1={xT(t)} x2={xT(t)} y1={Y0} y2={Y1} stroke={ROUGE} strokeWidth="2.5" strokeDasharray="6 4"/><circle cx={xT(t)} cy={yP(M.puissance(k, t))} r="7" fill={ROUGE} stroke="#fff" strokeWidth="2"/></g>}
      {valeur && <T x={(X0 + X1) / 2} y={16} s={17} c={ROUGE}>{valeur}</T>}
    </svg>);
}

// ══════════ 2. E(t) : la puissance moyenne est la pente de la sécante ══════════
export function SceneEnergie({ k = 'moteur', t = 20, dt = 10, chiffres = true, onPick, etroit }) {
  const H = 262, Emax = Math.ceil(Math.max(...[10, 20, 30, 40, 50, 60].map(u => M.energie(k, u))) / 100) * 100 || 100, yE = v => Y1 - (Y1 - Y0) * v / Emax;
  const pas = Emax > 1000 ? 500 : Emax > 300 ? 100 : 50, ticks = []; for (let v = 0; v <= Emax; v += pas) ticks.push(v);
  const d = Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${xT(i / 2)},${yE(M.energie(k, i / 2))}`).join(' ');
  const a = Math.min(t, DUREE - dt), b = a + dt, Ea = M.energie(k, a), Eb = M.energie(k, b), Pm = M.puissanceMoyenne(k, a, b);
  const pente = (yE(Eb) - yE(Ea)) / (xT(b) - xT(a));
  return (
    <svg {...cadre(H, etroit)} {...usePointage(onPick)} role="img" data-scene-energie={k} aria-label={`Énergie en fonction du temps : ${PROFILS[k].nom}. Une droite coupe la courbe aux instants ${nbf(a)} et ${nbf(b)} minutes.`}>
      <Axes ticks={ticks} yv={yE} unite="E (Wh)"/>
      <path d={d} fill="none" stroke={BLEU} strokeWidth="3.5"/>
      <line x1={xT(Math.max(0, a - 8))} x2={xT(Math.min(DUREE, b + 8))} y1={yE(Ea) + pente * (xT(Math.max(0, a - 8)) - xT(a))} y2={yE(Ea) + pente * (xT(Math.min(DUREE, b + 8)) - xT(a))} stroke={ROUGE} strokeWidth="2.5"/>
      <circle cx={xT(a)} cy={yE(Ea)} r="6" fill={ROUGE} stroke="#fff" strokeWidth="2"/><circle cx={xT(b)} cy={yE(Eb)} r="6" fill={ROUGE} stroke="#fff" strokeWidth="2"/>
      {chiffres && <T x={(X0 + X1) / 2} y={16} s={17} c={ROUGE}>puissance moyenne : {nbf(Pm, 0)}{NB}W</T>}
    </svg>);
}

// Trois mesures d'un capteur (t en secondes, E en joules)
export function SceneReleve({ etroit }) {
  const x = t => 80 + 85 * t, y = E => 200 - 0.32 * E;
  return (
    <svg {...cadre(252, etroit)} role="img" data-scene-releve="1" aria-label="Trois mesures : 0 joule à 0 seconde, 100 joules à 2 secondes, 500 joules à 4 secondes.">
      <line x1="80" x2="80" y1="24" y2="200" stroke="#334155" strokeWidth="2.5"/><line x1="80" x2="450" y1="200" y2="200" stroke="#334155" strokeWidth="2.5"/>
      <T x={92} y={24} s={15} a="start">E (J)</T><T x={448} y={244} s={15} a="end">t (s)</T>
      <path d={`M${x(0)},${y(0)} L${x(2)},${y(100)} L${x(4)},${y(500)}`} fill="none" stroke={BLEU} strokeWidth="3" strokeDasharray="7 5"/>
      {[[0, 0], [2, 100], [4, 500]].map(([t, E]) => <g key={t}><circle cx={x(t)} cy={y(E)} r="7" fill={ROUGE} stroke="#fff" strokeWidth="2"/><T x={x(t)} y={222} s={15}>{t}</T><T x={70} y={y(E) + 5} s={15} a="end">{E}</T></g>)}
    </svg>);
}

// ══════════ 3. Batterie et machine : la conversion dans un sens ou dans l'autre ══════════
export function SceneReversible({ sens = 1, noms = true, t = 0, etroit }) {
  const H = 170, u = ((t * 0.5) % 1 + 1) % 1, moteur = sens > 0, col = moteur ? BLEU : VIOLET;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-reversible="1" aria-label={moteur ? 'La batterie alimente la machine, qui fait tourner la roue.' : 'En descente, la roue entraîne la machine, qui recharge la batterie.'}>
      <rect x="20" y="46" width="112" height="74" rx="10" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5"/><rect x="132" y="68" width="9" height="30" fill="#7c3aed"/>
      {[0, 1, 2, 3].map(i => <rect key={i} x={32 + i * 23} y="60" width="17" height="46" rx="3" fill="#7c3aed"/>)}
      <circle cx="246" cy="83" r="40" fill="#fff" stroke="#334155" strokeWidth="3"/><T x={246} y={93} s={28} halo={false}>M</T>
      <g transform={`rotate(${moteur ? u * 360 : -u * 360} 384 83)`}><circle cx="384" cy="83" r="44" fill="none" stroke="#0f172a" strokeWidth="6"/>{[0, 60, 120].map(a => <line key={a} x1="340" x2="428" y1="83" y2="83" stroke="#0f172a" strokeWidth="2.5" transform={`rotate(${a} 384 83)`}/>)}</g>
      <Fleche x1={moteur ? 148 : 200} x2={moteur ? 200 : 148} y1={83} c={col} ep={8}/><Fleche x1={moteur ? 290 : 334} x2={moteur ? 334 : 290} y1={83} c={col} ep={8}/>
      {noms && <><T x={76} y={146} s={16}>batterie</T><T x={246} y={146} s={16}>{moteur ? 'moteur' : 'générateur'}</T><T x={384} y={146} s={16}>roue</T></>}
      <T x={230} y={24} s={16} c={col}>{moteur ? 'la batterie fournit l’énergie' : 'la batterie reçoit de l’énergie'}</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
const Frac = ({ avant, h, b, x, y, c = BLEU, s = 17 }) => <g><text x={x} y={y} textAnchor="end" fontSize={s} fontWeight={700} fill={c}>{avant}</text><FormuleSvg x={x + 5} y={y} a="start" s={s} w={700} c={c} parts={[{ h, b }]}/></g>;
export const CarteAire = () => (
  <svg viewBox="0 0 300 122" role="img" style={CARTE} aria-label="L’énergie est l’aire sous la courbe de la puissance en fonction du temps. Pour une puissance constante, E égale P multipliée par la durée.">
    <line x1="36" y1="12" x2="36" y2="82" stroke="#334155" strokeWidth="2"/><line x1="36" y1="82" x2="270" y2="82" stroke="#334155" strokeWidth="2"/>
    <path d="M36,58 H100 V30 H190 V50 H250 V82 H36 Z" fill={ORANGE} opacity="0.35"/><path d="M36,58 H100 V30 H190 V50 H250" fill="none" stroke={BLEU} strokeWidth="3"/>
    <C x={146} y={70} c={ORANGE}>aire = E</C><C x={20} y={20} s={13}>P</C><C x={282} y={86} s={13}>t</C><C x={150} y={108}>puissance constante : E = P × Δt</C></svg>);
export const CarteMoyenne = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="La puissance moyenne est l’énergie divisée par la durée. La durée de fonctionnement d’un système autonome est l’énergie stockée divisée par la puissance.">
    <Frac x={160} y={36} avant="puissance moyenne =" h="E" b="Δt" s={15}/><Frac x={160} y={84} avant="autonomie : Δt =" h="E stockée" b="P" s={15} c={ORANGE}/></svg>);
export const CarteInstant = () => (
  <svg viewBox="0 0 300 110" role="img" style={CARTE} aria-label="La puissance instantanée est la limite de la puissance moyenne quand la durée devient très petite : c’est la dérivée de l’énergie par rapport au temps, la pente de la tangente à la courbe E de t.">
    <Frac x={140} y={38} avant="P(t) =" h="dE" b="dt" s={19} c={ROUGE}/><C x={150} y={74} w={600}>limite de la puissance moyenne</C><C x={150} y={96} w={600}>quand Δt devient très petit</C></svg>);
export const CarteRendementRev = () => (
  <svg viewBox="0 0 300 120" role="img" style={CARTE} aria-label="Le rendement est la puissance utile divisée par la puissance absorbée. Une conversion réversible peut se faire dans les deux sens, comme une batterie ou une machine électrique.">
    <Frac x={136} y={36} avant="η =" h="P utile" b="P absorbée" s={17}/><C x={150} y={84} c={VIOLET}>réversible : marche dans les deux sens</C><C x={150} y={106} w={600}>batterie, moteur ⇄ générateur</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Enj({ titre, vue, lignes = [], k, aire, rect, t, dt, chiffres = false, sens, perso }) {
  const scene = vue === 'energie' ? <SceneEnergie k={k} t={t} dt={dt} chiffres={chiffres} etroit/> : vue === 'reversible' ? <SceneReversible sens={sens} etroit/>
    : <SceneCourbe k={k} aire={aire} rect={rect} perso={perso} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
