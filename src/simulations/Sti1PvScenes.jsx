// Scènes, cartes et schémas d'exercices de la simulation 507 (TP panneau photovoltaïque, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti1PvModele";

const { NB, fixe, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Appareil = ({ x, y, nom, val, c }) => <g><rect x={x} y={y} width="108" height="56" rx="8" fill="#0f172a"/><text x={x + 54} y={y + 24} textAnchor="middle" fontSize="17" fontWeight="800" fill={c}>{val}</text><text x={x + 54} y={y + 46} textAnchor="middle" fontSize="16" fill="#e2e8f0">{nom}</text></g>;

export function ScenePanneau({ d = 30, angle = 0, R = 15, E, U, I, cacheE, cacheUI, muet, etroit }) {
  const H = 320, yP = 80 + d * 1.5;       // la lampe est en haut ; le panneau descend quand on l’éloigne
  const r = angle * 0.6 * Math.PI / 180, borne = dx => `${160 + dx * Math.cos(r) - 8 * Math.sin(r)},${yP + dx * Math.sin(r) + 8 * Math.cos(r)}`;   // bornes du panneau incliné
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="6" aria-label="Une lampe éclaire un panneau photovoltaïque branché sur une résistance. Un solarimètre, un voltmètre et un ampèremètre servent aux mesures.">
      <path d="M128,14 H192 L206,46 H114 Z" fill="#475569"/><ellipse cx="160" cy="48" rx="34" ry="8" fill="#fde047"/>
      <g stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 7" fill="none">{[-30, 0, 30].map(dx => <line key={dx} x1={160 + dx * 0.6} y1="60" x2={160 + dx * 1.6} y2={yP - 10}/>)}</g>
      <g transform={`rotate(${angle * 0.6} 160 ${yP})`}><rect x="100" y={yP - 8} width="120" height="16" rx="3" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2"/>{[130, 160, 190].map(x => <line key={x} x1={x} x2={x} y1={yP - 8} y2={yP + 8} stroke="#93c5fd" strokeWidth="1.5"/>)}</g>
      <T x={50} y={(48 + yP) / 2} s={17} c={GRIS}>{muet ? 'd' : `${d} cm`}</T><line x1="84" x2="84" y1="52" y2={yP} stroke={GRIS} strokeWidth="2"/>
      <rect x="232" y={yP - 14} width="22" height="14" rx="3" fill="#fef9c3" stroke="#854d0e" strokeWidth="2"/>
      <Appareil x={300} y={14} nom="solarimètre" val={cacheE ? '– –' : `${nbf(E ?? M.irradiance(d, angle), 0)} W/m²`} c="#fcd34d"/>
      <path d={`M243,${yP - 14} C262,50 280,40 300,42`} stroke="#854d0e" strokeWidth="2" fill="none"/>
      <g stroke={ENCRE} strokeWidth="2.5" fill="none"><path d={`M${borne(-50)} L110,${yP + 44} V236 H190`}/><path d={`M${borne(50)} L210,${yP + 44} H288 V236 H250`}/></g>
      <path d="M110,208 H288" stroke={ENCRE} strokeWidth="2" strokeDasharray="5 4" fill="none"/>
      <circle cx="160" cy="208" r="15" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><T x={160} y={214} s={17}>V</T><circle cx="269" cy="236" r="15" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><T x={269} y={242} s={17}>A</T>
      <rect x="190" y="224" width="60" height="24" rx="4" fill="#fde68a" stroke="#92400e" strokeWidth="2.5"/><T x={220} y={271} s={17}>{muet ? 'R' : `R = ${nbf(R, 1)}${NB}Ω`}</T>
      <Appareil x={8} y={258} nom="voltmètre" val={cacheUI ? '– –' : `${fixe(U ?? 0, 2)} V`} c="#93c5fd"/>
      <Appareil x={332} y={258} nom="ampèremètre" val={cacheUI ? '– –' : `${fixe(I ?? 0, 3)} A`} c="#fca5a5"/>
    </svg>);
}

export function SceneCourbePv({ E = 800, R, etroit }) {
  const H = 210, pts = M.courbe(E), vm = M.tensionVide(E), pm = Math.max(...pts.map(p => p.P)) * 1.15;
  const X = u => 56 + u / vm * 370, Y = p => 168 - p / pm * 140, pt = R ? M.point(E, R) : null;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="7" aria-label="Courbe de la puissance électrique fournie en fonction de la tension : elle passe par un maximum.">
      <line x1="56" x2="434" y1="168" y2="168" stroke={ENCRE} strokeWidth="2"/><line x1="56" x2="56" y1="22" y2="168" stroke={ENCRE} strokeWidth="2"/>
      <path d={pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.U).toFixed(1)},${Y(p.P).toFixed(1)}`).join('')} fill="none" stroke={ORANGE} strokeWidth="3.5"/>
      {pt && <circle cx={X(pt.U)} cy={Y(pt.P)} r="7" fill={ROUGE}/>}
      <T x={116} y={24} s={17} c={GRIS}>P (W)</T><T x={290} y={194} s={17} c={GRIS}>U (V)</T><T x={60} y={190} s={16}>0</T><T x={X(vm) - 6} y={188} s={16}>{nbf(vm, 1)}</T>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteIrradiance = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="L’irradiance en watts par mètre carré est mesurée au solarimètre. La puissance reçue est l’irradiance fois la surface.">
    <C x={150} y={28} c={ORANGE}>irradiance E : en W/m²</C><C x={150} y={54} w={600}>mesurée au solarimètre</C><C x={150} y={80} c={BLEU}>P reçue = E × surface (m²)</C></svg>);
export const CarteCourbe = () => (
  <svg viewBox="0 0 300 110" role="img" style={CARTE} aria-label="La puissance du panneau passe par un maximum pour une résistance bien choisie.">
    <path d="M30,92 H270 M30,92 V16" stroke={ENCRE} strokeWidth="2" fill="none"/><path d="M30,92 C110,45 170,22 205,30 C232,38 246,70 256,92" stroke={ORANGE} strokeWidth="3" fill="none"/><circle cx="200" cy="29" r="6" fill={ROUGE}/>
    <C x={90} y={24} c={ROUGE} s={14}>maximum</C><C x={50} y={108} w={600}>P</C><C x={250} y={108} w={600}>U</C></svg>);
export const CarteBilan = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Bilan : puissance reçue égale puissance électrique plus chaleur et lumière réfléchie. Le rendement est la puissance électrique divisée par la puissance reçue.">
    <C x={150} y={26} c={BLEU}>reçue = électrique + pertes</C><C x={150} y={52} w={600}>pertes : chaleur et lumière renvoyée</C><C x={150} y={80} c={VERT}>rendement = électrique divisée par reçue</C></svg>);

export function SchemaSti1Pv({ titre, lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}><ScenePanneau cacheE cacheUI muet etroit/>
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
