// Scènes, cartes et schémas d'exercices de la simulation 512 (TP ultrasons, première STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti1UsModele";

const { NB, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Capsule = ({ x, y, sens = 1 }) => <g><rect x={x - 14} y={y - 22} width="28" height="44" rx="6" fill="#94a3b8" stroke="#334155" strokeWidth="2.5"/><path d={`M${x + sens * 14},${y - 16} l${sens * 12},-8 v48 l${-sens * 12},-8 Z`} fill="#cbd5e1" stroke="#334155" strokeWidth="2"/></g>;
const sinus = (x0, y0, amp, larg, per, dec) => { let d = ''; for (let x = 0; x <= larg; x += 2) d += `${x ? 'L' : 'M'}${x0 + x},${(y0 - (dec === undefined || (x >= dec && x < dec + 3 * per) ? amp * Math.sin(2 * Math.PI * (x - (dec || 0)) / per) : 0)).toFixed(1)}`; return d; };

// Oscilloscope : salve émise (haut) et reçue (bas), décalées du retard.
function Ecran({ x, y, retard, amp = 100, muet }) {
  const k = 60;                       // unités par milliseconde
  return (
    <g><rect x={x} y={y} width="240" height="120" rx="8" fill="#0f172a"/>
      {[1, 2, 3].map(i => <line key={i} x1={x + i * k} x2={x + i * k} y1={y + 4} y2={y + 116} stroke="#334155"/>)}
      <path d={sinus(x + 4, y + 36, 16, 232, 8, 0)} fill="none" stroke="#fbbf24" strokeWidth="2"/>
      {retard !== undefined && <path d={sinus(x + 4, y + 86, 16 * Math.max(0.12, amp / 100), 232, 8, retard * k)} fill="none" stroke="#86efac" strokeWidth="2"/>}
      {!muet && <text x={x + 120} y={y + 114} textAnchor="middle" fontSize="13" fill="#e2e8f0">1 carreau = 1,0 ms</text>}
    </g>);
}
export function SceneDelai({ dist, mesure, muet, etroit }) {
  const H = 270;
  const xr = 70 + Math.min(100, dist || 68) * 2.9;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="15" aria-label="Un émetteur et un récepteur d’ultrasons face à face, reliés à un oscilloscope.">
      <Capsule x={50} y={50}/><Capsule x={Math.max(150, xr)} y={50} sens={-1}/>
      <line x1="76" x2={Math.max(150, xr) - 26} y1="100" y2="100" stroke={GRIS} strokeWidth="1.5"/>
      <T x={(76 + Math.max(150, xr) - 26) / 2} y={119} c={BLEU} s={17}>{muet ? 'd' : `d = ${nbf(dist)} cm`}</T>
      <T x={50} y={90} s={16}>émetteur</T><T x={Math.max(150, xr)} y={90} s={16}>récepteur</T>
      <Ecran x={110} y={130} retard={mesure ? M.delaiMs(dist) : undefined} muet={muet}/>
    </svg>);
}
export function SceneLambda({ n = 0, muet, etroit }) {
  const H = 270, x = 190 + n * 8;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="16" aria-label="Le récepteur recule sur une règle graduée jusqu’à retrouver dix fois les deux signaux en phase.">
      <Capsule x={60} y={60}/><Capsule x={x} y={60} sens={-1}/>
      <rect x="120" y="100" width="300" height="22" fill="#fde68a" stroke="#334155" strokeWidth="1.5"/>
      {Array.from({ length: 16 }, (_, i) => <line key={i} x1={130 + i * 18.6} x2={130 + i * 18.6} y1="100" y2={i % 5 ? 108 : 113} stroke="#334155" strokeWidth="1.5"/>)}
      <line x1="190" x2="190" y1="84" y2="130" stroke={ORANGE} strokeWidth="2.5" strokeDasharray="4 3"/>
      <T x={270} y={152} c={ORANGE} s={17}>{muet ? '' : n ? `${n} coïncidences : ${nbf(n * M.lambdaMm)} mm` : 'départ repéré'}</T>
      <rect x="110" y="166" width="240" height="92" rx="8" fill="#0f172a"/>
      <path d={sinus(114, 194, 14, 232, 30)} fill="none" stroke="#fbbf24" strokeWidth="2"/>
      <path d={sinus(114, 232, 14, 232, 30)} fill="none" stroke="#86efac" strokeWidth="2"/>
      <T x={412} y={220} s={16} c={GRIS}>en phase</T>
    </svg>);
}
export function SceneObstacle({ obstacle = 'aucun', recepteur = 'derrière', muet, etroit }) {
  const H = 280, o = M.OBSTACLES[obstacle], a = recepteur === 'derrière' ? o.t : o.r;
  const couleur = { 'plaque de métal': '#64748b', 'plaque de mousse': '#a16207', 'tissu fin': '#f9a8d4' }[obstacle];
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="17" aria-label="Des ultrasons arrivent sur un obstacle ; un récepteur se place derrière ou devant pour mesurer l’amplitude reçue.">
      <Capsule x={46} y={70}/>
      {obstacle !== 'aucun' && <rect x="224" y="20" width={obstacle === 'tissu fin' ? 6 : 24} height="130" fill={couleur} stroke="#334155" strokeWidth="2"/>}
      {[92, 122, 152, 182].map(x => <path key={x} d={`M${x},40 q16,30 0,60`} fill="none" stroke={BLEU} strokeWidth="3"/>)}
      {recepteur === 'derrière' ? <Capsule x={400} y={70} sens={-1}/> : <g transform="rotate(-25 108 150)"><Capsule x={108} y={150}/></g>}
      <T x={46} y={116} s={16}>émetteur</T><T x={recepteur === 'derrière' ? 400 : 108} y={recepteur === 'derrière' ? 130 : 206} s={16}>récepteur</T>
      {obstacle !== "aucun" && <T x={236} y={172} s={16}>{obstacle}</T>}
      <rect x="140" y="222" width="180" height="44" rx="8" fill="#0f172a"/>
      <text x="230" y="251" textAnchor="middle" fontSize="20" fontWeight="800" fill="#86efac">{muet ? '– –' : `${a} %`}</text>
    </svg>);
}
export function SceneTube({ dist = 100, tube, muet, etroit }) {
  const H = 210;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="18" aria-label="Un émetteur et un récepteur d’ultrasons à distance fixe, avec ou sans tube entre les deux.">
      <Capsule x={46} y={74}/><Capsule x={414} y={74} sens={-1}/>
      {tube ? <g><rect x="72" y="46" width="316" height="56" rx="6" fill="#dbeafe" fillOpacity="0.6" stroke="#334155" strokeWidth="3"/>{[110, 170, 230, 290, 350].map(x => <path key={x} d={`M${x},54 q12,20 0,40`} fill="none" stroke={BLEU} strokeWidth="3"/>)}<T x={230} y={32} s={16}>tube : guide d’onde</T></g>
        : [110, 170, 230, 290].map((x, i) => <path key={x} d={`M${x},${50 - i * 12} q${20 + i * 4},${24 + i * 12} 0,${48 + i * 24}`} fill="none" stroke={BLEU} strokeWidth={3 - i * 0.5}/>)}
      <T x={230} y={140} s={16} c={BLEU}>{muet ? '' : `distance ${nbf(dist)} cm`}</T>
      <rect x="140" y="156" width="180" height="44" rx="8" fill="#0f172a"/>
      <text x="230" y="185" textAnchor="middle" fontSize="20" fontWeight="800" fill="#86efac">{muet ? '– –' : `${M.recu(dist, tube)} %`}</text>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteCelerite = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Deux méthodes pour la célérité : distance divisée par le retard, ou longueur d’onde fois fréquence.">
    <C x={150} y={28} c={ORANGE}>retard Δt d’une salve : c = d par Δt</C><C x={150} y={58} c={BLEU}>ou c = longueur d’onde × fréquence</C><C x={150} y={86} w={600}>mesurer 10 longueurs d’onde, pas 1</C></svg>);
export const CarteObstacle = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Une onde qui rencontre un obstacle est réfléchie, transmise ou absorbée, en proportions différentes selon le matériau.">
    <C x={150} y={26} w={600}>une onde sur un obstacle :</C><C x={150} y={52} c={ROUGE}>réfléchie : elle repart (métal)</C><C x={150} y={76} c={VERT}>transmise : elle traverse (tissu)</C><C x={150} y={100} c={ORANGE}>absorbée : elle s’éteint (mousse)</C></svg>);
export const CarteGuide = () => (
  <svg viewBox="0 0 300 84" role="img" style={CARTE} aria-label="Un guide d’onde empêche l’onde de s’étaler : le récepteur reçoit beaucoup plus.">
    <C x={150} y={28} c={ORANGE}>sans guide : l’onde s’étale</C><C x={150} y={54} c={VERT}>avec guide : elle reste concentrée</C><C x={150} y={76} w={600}>tube (son), fibre optique (lumière)</C></svg>);

export function SchemaSti1Us({ titre, objet = 'delai', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{objet === 'obstacle' ? <SceneObstacle obstacle="plaque de mousse" muet etroit/> : objet === 'tube' ? <SceneTube tube muet etroit/> : <SceneDelai dist={68} muet etroit/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
