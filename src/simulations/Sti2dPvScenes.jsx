/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 485 « Panneaux solaires : photon, point de fonctionnement et rendement » (Tle STI2D).
// Textes, flèches, cadre SVG : Sti2dPileCommun.jsx ; Soleil : Sti1LumiereScenes.jsx.
import { useId } from "react";
import { KIT } from "../commun";
import { SVG, T, Fleche, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET, FilElectrons } from "./Sti2dPileCommun";
import { Soleil } from "./Sti1LumiereScenes";
import * as M from "./sti2dPvModele";

const { NB, nbf, sci } = M, uid = s => s.replace(/:/g, '');
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });
const JAUNE = '#f59e0b';
const Ecran = ({ x, y, l = 128, titre, v, c = '#fde68a' }) => <g><T x={x + l / 2} y={y - 7} s={15}>{titre}</T><rect x={x} y={y} width={l} height="34" rx="7" fill="#0f172a" stroke="#475569" strokeWidth="2"/><text x={x + l / 2} y={y + 24} textAnchor="middle" fontSize="18" fontWeight="800" fill={c}>{v}</text></g>;
const Panneau = ({ x, y, l, h, nx = 5, ny = 3 }) => <g><rect x={x} y={y} width={l} height={h} fill="#1e3a8a" stroke="#cbd5e1" strokeWidth="2.5"/>{Array.from({ length: nx - 1 }, (_, i) => <line key={i} x1={x + l * (i + 1) / nx} x2={x + l * (i + 1) / nx} y1={y} y2={y + h} stroke="#93c5fd" strokeWidth="1.2"/>)}{Array.from({ length: ny - 1 }, (_, i) => <line key={`h${i}`} x1={x} x2={x + l} y1={y + h * (i + 1) / ny} y2={y + h * (i + 1) / ny} stroke="#93c5fd" strokeWidth="1.2"/>)}</g>;
const Rayons = ({ x, y, n = 3, dx = 22, l = 52, t = 0, op = 1 }) => <g opacity={op}>{Array.from({ length: n }, (_, i) => { const x0 = x + i * dx; return <g key={i}><line x1={x0} y1={y} x2={x0 + l * 0.55} y2={y + l * 0.8} stroke={JAUNE} strokeWidth="2.6" strokeDasharray="9 7" strokeDashoffset={-t * 24}/><path transform={`translate(${x0 + l * 0.55} ${y + l * 0.8}) rotate(55)`} d="M2,0 l-11,-6 v12 Z" fill={JAUNE}/></g>; })}</g>;

// ══════════ La maison et ses deux capteurs ══════════
export function SceneMaison({ t = 0, etroit, revele }) {
  const W = 460, H = 300, id = uid(useId());
  return (
    <svg {...cadre(W, H, etroit, '#bfe3f7')} role="img" data-scene-maison={revele ? 1 : 0} aria-label="Une maison. Sur la gauche du toit, un panneau photovoltaïque relié à une lampe. Sur la droite, un capteur thermique relié à un ballon d’eau chaude.">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc3ea"/><stop offset="1" stopColor="#e6f4fb"/></linearGradient></defs>
      <rect x="0" y={-hautB(etroit)} width={W} height={270 + hautB(etroit)} fill={`url(#${id})`}/><Soleil x={230} y={34} r={20} t={t}/>
      <Rayons x={130} y={56} n={3} dx={26} l={50} t={t}/><Rayons x={292} y={54} n={3} dx={26} l={50} t={t}/>
      <rect x="0" y="268" width={W} height="32" fill="#94a3b8"/><path d="M42,268 V150 H418 V268 Z" fill="#f8fafc" stroke="#475569" strokeWidth="3"/>
      <path d="M26,154 L230,86 L434,154 Z" fill="#b45309" stroke="#7c2d12" strokeWidth="3" strokeLinejoin="round"/>
      <g transform="translate(78 138) rotate(-18.4)"><Panneau x={0} y={-24} l={128} h={28} nx={5} ny={2}/></g>
      <g transform="translate(268 100) rotate(18.4)"><rect x="0" y="-8" width="118" height="28" rx="3" fill="#111827" stroke="#cbd5e1" strokeWidth="2.5"/><path d="M8,-2 H110 V4 H12 V10 H110" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="7 5" strokeDashoffset={-t * 24}/></g>
      <path d="M96,132 V196 H128" fill="none" stroke={VERT} strokeWidth="3.6" strokeDasharray="8 6" strokeDashoffset={-t * 22}/>
      <circle cx="146" cy="196" r="22" fill="#fde047" opacity="0.45"/><circle cx="146" cy="196" r="13" fill="#fef08a" stroke="#a16207" strokeWidth="2"/><rect x="139" y="209" width="14" height="10" fill="#94a3b8"/>
      <path d="M368,132 V178 H346" fill="none" stroke={ROUGE} strokeWidth="5" strokeDasharray="10 6" strokeDashoffset={-t * 22}/>
      <rect x="290" y="158" width="56" height="88" rx="18" fill="#e2e8f0" stroke="#475569" strokeWidth="3"/><rect x="296" y="192" width="44" height="48" rx="10" fill="#fca5a5"/>
      <T x={146} y={248} s={15.5}>électricité</T><T x={318} y={264} s={15.5}>eau chaude</T>
      <T x={76} y={70} s={15.5}>panneau A</T><T x={404} y={70} s={15.5}>capteur B</T><path d="M88,76 L110,114 M392,76 L360,108" stroke={ENCRE} strokeWidth="1.8" fill="none"/>
    </svg>);
}

// ══════════ Le photon ══════════
export const couleurOnde = nm => (nm < 380 ? '#7c3aed' : nm < 450 ? '#6d28d9' : nm < 495 ? '#2563eb' : nm < 570 ? '#16a34a' : nm < 590 ? '#ca8a04' : nm < 620 ? '#ea580c' : nm < 750 ? '#dc2626' : '#7f1d1d');
export const nomCouleur = nm => (nm < 380 ? 'ultraviolet' : nm < 450 ? 'violet' : nm < 495 ? 'bleu' : nm < 570 ? 'vert' : nm < 590 ? 'jaune' : nm < 620 ? 'orange' : nm <= 750 ? 'rouge' : 'infrarouge');
// lambda en nm ; n : nombre de photons visibles (intensité)
export function ScenePhoton({ lambda = 650, n = 3, t = 0, etroit, valeurs = true }) {
  const W = 460, H = 262, c = couleurOnde(lambda), f = M.frequence(lambda), per = lambda / 14, E = M.energiePhoton(f), h = 34 + 90 * E / M.energiePhoton(M.frequence(380));
  const paquet = x0 => { const pts = []; for (let i = -38; i <= 38; i += 2) { const env = Math.exp(-((i / 22) ** 2)); pts.push(`${(x0 + i).toFixed(1)},${(64 + 24 * env * Math.sin(2 * Math.PI * (i - t * 30) / per)).toFixed(1)}`); } return pts.join(' '); };
  return (
    <svg {...cadre(W, H, etroit, '#0f172a')} role="img" data-scene-photon={Math.round(lambda)} aria-label={`Des photons de lumière ${nomCouleur(lambda)}, longueur d’onde ${nbf(lambda)} nanomètres. ${valeurs ? `Chaque photon transporte ${sci(E)} joule.` : ''}`}>
      {Array.from({ length: n }, (_, i) => { const x = 40 + reste(t * 46 + i * 380 / n, 380); return <g key={i}><polyline points={paquet(x)} fill="none" stroke={c} strokeWidth="3.4" strokeLinejoin="round"/></g>; })}
      <T x={14} y={20} s={16} a="start" c="#fff" halo={false}>{nomCouleur(lambda)} : {nbf(lambda)}{NB}nm</T>
      <path d="M14,112 H446" stroke="#475569" strokeWidth="2"/>
      <T x={14} y={138} s={15} a="start" c="#cbd5e1" halo={false}>énergie d’un photon</T>
      <rect x="14" y="148" width="300" height="24" rx="6" fill="#1e293b" stroke="#475569"/><rect x="14" y="148" width={Math.min(300, 300 * E / M.energiePhoton(M.frequence(350)))} height="24" rx="6" fill={c}/>
      {valeurs && <><T x={14} y={204} s={17} a="start" c="#fff" halo={false}>f = {sci(f)}{NB}Hz</T><T x={14} y={234} s={17} a="start" c="#fde68a" halo={false}>ΔE = {sci(E)}{NB}J</T></>}
      <circle cx="386" cy="200" r={h / 2.6} fill={c} opacity="0.35"/><circle cx="386" cy="200" r={h / 5} fill={c} stroke="#fff" strokeWidth="1.5"/>
    </svg>);
}

// ══════════ Circuit et caractéristique ══════════
const GX = 52, GY = 420, GL = 388, GH = 170, UMAX = 40, IMAX = 10;
const X = U => GX + GL * U / UMAX, Y = I => GY - GH * I / IMAX, YP = P => GY - GH * P / 300;
const courbe = E => { const uco = M.tensionVide(E); return Array.from({ length: 101 }, (_, i) => { const U = uco * i / 100; return [U, M.courant(E, U)]; }); };
// E : irradiance ; R : charge (Ω) ; trace : liste des R déjà essayées (points) ; droite : afficher I = U/R ; puissance : courbe P(U) ; avant : autre irradiance à comparer
export function SceneCircuit({ E = 800, R = 2, t = 0, etroit, trace, droite, puissance, avant, courbeVisible = true, montreP }) {
  const W = 460, H = 446, q = M.point(E, R), ph = t * q.I * 6;
  const fil = [[120, 44], [330, 44], [330, 140], [120, 140], [120, 44]];
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-circuit={q.P.toFixed(0)} aria-label={`Un panneau photovoltaïque branché sur une résistance réglable, ${M.txtR(R)}. Tension ${nbf(q.U, 1)} volts, intensité ${nbf(q.I, 1)} ampères.${montreP ? ` Puissance ${nbf(q.P)} watts.` : ''} Graphique : intensité en fonction de la tension.`}>
      <FilElectrons pts={fil} ph={ph} vide={q.I < 0.05} esp={34} r={5.5}/>
      <Rayons x={12} y={8} n={3} dx={18} l={36} t={t} op={E / 800}/>
      <Panneau x={76} y={58} l={88} h={68} nx={4} ny={3}/>
      <rect x="296" y="64" width="68" height="56" rx="8" fill="#fff" stroke="#334155" strokeWidth="2.5"/><path d="M300,108 l8,-22 l10,22 l10,-22 l10,22 l10,-22 l8,11" fill="none" stroke={ORANGE} strokeWidth="3"/><path d="M290,126 L372,62" stroke={ENCRE} strokeWidth="2.6"/><path transform="translate(372 62) rotate(-38)" d="M2,0 l-12,-6 v12 Z" fill={ENCRE}/>
      <T x={330} y={160} s={15}>R = {M.txtR(R)}</T><T x={120} y={160} s={15}>panneau</T>
      <Ecran x={4} y={194} l={88} titre="tension U" v={`${nbf(q.U, 1)}${NB}V`} c="#93c5fd"/><Ecran x={102} y={194} l={96} titre="intensité I" v={`${nbf(q.I, 1)}${NB}A`} c="#fdba74"/>
      {montreP && <Ecran x={350} y={194} l={104} titre="puissance P" v={`${nbf(q.P)}${NB}W`} c="#86efac"/>}
      <T x={254} y={217} s={15} c={GRIS}>E = {nbf(E)}{NB}W/m²</T>
      {/* graphique */}
      {Array.from({ length: 5 }, (_, i) => <line key={i} x1={GX} x2={GX + GL} y1={Y(2 * i + 2)} y2={Y(2 * i + 2)} stroke="#e2e8f0" strokeWidth="1.2"/>)}{[10, 20, 30, 40].map(u => <line key={u} x1={X(u)} x2={X(u)} y1={Y(IMAX)} y2={GY} stroke="#e2e8f0" strokeWidth="1.2"/>)}
      <Fleche x1={GX} x2={GX + GL + 12} y1={GY} c={ENCRE} ep={2.2}/><Fleche x1={GX} x2={GX} y1={GY} y2={GY - GH - 14} c={ENCRE} ep={2.2}/>
      {[0, 10, 20, 30, 40].map(u => <T key={u} x={X(u)} y={GY + 18} s={14}>{u}</T>)}{[0, 2, 4, 6, 8, 10].map(i => <T key={i} x={GX - 12} y={Y(i) + 5} s={14} a="end">{i}</T>)}
      <T x={GX + 8} y={GY - GH - 8} s={15} a="start" c={ORANGE}>I (A)</T><T x={GX + GL} y={GY - 10} s={15} c={BLEU}>U (V)</T>
      {avant && <polyline points={courbe(avant).map(([u, i]) => `${X(u).toFixed(1)},${Y(i).toFixed(1)}`).join(' ')} fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="7 5"/>}
      {courbeVisible && <polyline points={courbe(E).map(([u, i]) => `${X(u).toFixed(1)},${Y(i).toFixed(1)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="4"/>}
      {puissance && <><polyline points={courbe(E).map(([u, i]) => `${X(u).toFixed(1)},${YP(u * i).toFixed(1)}`).join(' ')} fill="none" stroke={VERT} strokeWidth="3" strokeDasharray="9 5"/><T x={X(12)} y={YP(12 * M.courant(E, 12)) - 10} s={14.5} c={VERT}>P</T></>}
      {droite && R > 0 && Number.isFinite(R) && (() => { const u = Math.min(UMAX, IMAX * R), ul = Math.min(17, 8.4 * R); return <><line x1={GX} y1={GY} x2={X(u)} y2={Y(u / R)} stroke={BLEU} strokeWidth="2.8"/><T x={X(ul) - 6} y={Y(ul / R) - 4} s={14.5} c={BLEU} a="end">résistance</T></>; })()}
      {trace && trace.map(r => { const p = M.point(E, r); return <circle key={r} cx={X(p.U)} cy={Y(p.I)} r="4.5" fill="#64748b"/>; })}
      <line x1={X(q.U)} x2={X(q.U)} y1={Y(q.I)} y2={GY} stroke={GRIS} strokeDasharray="4 3" strokeWidth="1.6"/><line x1={GX} x2={X(q.U)} y1={Y(q.I)} y2={Y(q.I)} stroke={GRIS} strokeDasharray="4 3" strokeWidth="1.6"/>
      <circle cx={X(q.U)} cy={Y(q.I)} r="9" fill={VIOLET} stroke="#fff" strokeWidth="3"/>
      {puissance && <circle cx={X(q.U)} cy={YP(q.P)} r="6" fill={VERT} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ══════════ Bilans de puissance ══════════
export function SceneBilanPv({ recue, utile, revele, nom = 'électricité', perdu = 'chaleur et reflets', t = 0, etroit }) {
  const W = 460, H = 244, e = 108, h1 = Math.max(8, e * utile / recue), y0 = 56;
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-bilanpv={revele ? 1 : 0} aria-label={`Bilan de puissance : ${nbf(recue)} watts de lumière reçus, ${nbf(utile)} watts utiles en ${nom}.${revele ? ` ${nbf(recue - utile)} watts sont perdus : ${perdu}.` : ''}`}>
      <path d={`M10,${y0} H164 V${y0 + e} H10 L28,${y0 + e / 2} Z`} fill="#fbbf24"/><T x={90} y={y0 + 48} s={16} halo={false}>lumière reçue</T><T x={90} y={y0 + 74} s={19} halo={false}>{nbf(recue)}{NB}W</T>
      <rect x="164" y={y0 - 8} width="100" height={e + 16} rx="10" fill="#334155" stroke="#94a3b8" strokeWidth="3"/><T x={214} y={y0 + 60} s={16} c="#fff" halo={false}>capteur</T>
      <path d={`M264,${y0} H366 V${y0 - 10} L396,${y0 + h1 / 2} L366,${y0 + h1 + 10} V${y0 + h1} H264 Z`} fill="#4ade80"/><T x={340} y={y0 - 20} s={16} c={VERT}>{nom} : {nbf(utile)}{NB}W</T>
      <path d={`M264,${y0 + h1} C330,${y0 + h1} 340,${y0 + 70} 340,${y0 + e + 14} H364 L${340},${y0 + e + 46} L${316},${y0 + e + 14} H340 V${y0 + e} H264 Z`} fill={revele ? '#fca5a5' : '#cbd5e1'}/>
      {[0, 1, 2].map(i => <circle key={i} cx={30 + 130 * reste(t * 0.4 + i / 3, 1)} cy={y0 + 20 + i * 36} r="4" fill="#fff" opacity="0.85"/>)}
      {revele ? <g><T x={404} y={y0 + 100} s={15} c={ROUGE}>{perdu.split(' et ')[0]},</T><T x={404} y={y0 + 120} s={15} c={ROUGE}>{perdu.split(' et ')[1]}</T><T x={404} y={y0 + 146} s={17} c={ROUGE}>{nbf(recue - utile)}{NB}W</T></g> : <T x={404} y={y0 + 130} s={34} c={GRIS}>?</T>}
    </svg>);
}

// ══════════ Chauffe-eau solaire ══════════
export function SceneChauffe({ T1 = 15, E = 800, S = 2, m = 150, heure = 0, duree = 4, t = 0, etroit, marche = true, valeurs = true }) {
  const W = 460, H = 280, id = uid(useId()), chaud = Math.min(1, Math.max(0, (T1 - 15) / 45)), coul = `rgb(${Math.round(125 + 120 * chaud)},${Math.round(190 - 100 * chaud)},${Math.round(245 - 170 * chaud)})`;
  return (
    <svg {...cadre(W, H, etroit, '#e0f2fe')} role="img" data-scene-chauffe={Math.round(T1)} aria-label={`Un capteur thermique de ${nbf(S)} mètres carrés chauffe ${nbf(m)} litres d’eau. ${valeurs ? `Température de l’eau : ${nbf(T1)} degrés.` : ''}`}>
      <Soleil x={46} y={40} r={20} t={t}/><Rayons x={70} y={36} n={4} dx={30} l={54} t={t} op={Math.min(1, E / 800)}/>
      <g transform="translate(70 180) rotate(-28)"><rect x="0" y="-56" width="150" height="80" rx="6" fill="#111827" stroke="#94a3b8" strokeWidth="4"/><path id={id} d="M10,-44 H140 V-28 H12 V-12 H140 V4 H12" fill="none" stroke="#f97316" strokeWidth="5" strokeDasharray="12 8" strokeDashoffset={marche ? -t * 34 : 0}/></g>
      <path d="M196,86 C250,60 292,66 330,96" fill="none" stroke="#dc2626" strokeWidth="7" strokeDasharray="12 7" strokeDashoffset={marche ? -t * 34 : 0}/><path d="M330,214 C260,250 150,250 98,208" fill="none" stroke="#2563eb" strokeWidth="7" strokeDasharray="12 7" strokeDashoffset={marche ? -t * 34 : 0}/>
      <rect x="318" y="70" width="92" height="168" rx="30" fill="#e2e8f0" stroke="#475569" strokeWidth="3.5"/><rect x="328" y="92" width="72" height="136" rx="20" fill={coul}/>
      {[0, 1, 2].map(i => <circle key={i} cx={344 + i * 20} cy={214 - 100 * reste(t * 0.2 + i / 3, 1)} r="3.5" fill="#fff" opacity="0.6"/>)}
      {valeurs && <Ecran x={300} y={20} l={128} titre="eau du ballon" v={`${nbf(T1)}${NB}°C`} c="#fca5a5"/>}
      <T x={364} y={260} s={15}>{nbf(m)}{NB}L d’eau</T><T x={104} y={262} s={15}>capteur : {nbf(S)}{NB}m², E = {nbf(E)}{NB}W/m²</T>
      <T x={264} y={146} s={16}>{nbf(Math.min(heure, duree), 1)}{NB}h</T><T x={264} y={166} s={14} c={GRIS}>de chauffage</T>
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
const onde = (x0, y0, per, c) => <polyline points={Array.from({ length: 61 }, (_, i) => `${x0 + i * 1.5},${(y0 + 11 * Math.sin(2 * Math.PI * i * 1.5 / per)).toFixed(1)}`).join(' ')} fill="none" stroke={c} strokeWidth="3"/>;
export const CartePhoton = () => (
  <svg viewBox="0 0 300 170" role="img" style={CARTE} aria-label="La lumière transporte son énergie par paquets, les photons. Énergie d’un photon : delta E égale h fois f. La lumière bleue a une fréquence plus grande que la rouge : ses photons ont plus d’énergie.">
    <C x={150} y={28} s={24} c={VIOLET}>ΔE = h × f</C>{onde(20, 70, 46, '#dc2626')}{onde(180, 70, 24, '#2563eb')}<C x={64} y={104} c="#dc2626">rouge</C><C x={224} y={104} c="#2563eb">bleu</C><C x={64} y={124} w={600}>f plus petite</C><C x={224} y={124} w={600}>f plus grande</C><C x={150} y={152} c={BLEU}>le photon bleu a plus d’énergie</C></svg>);
export const CarteConversion = () => (
  <svg viewBox="0 0 300 150" role="img" style={CARTE} aria-label="Conversion photovoltaïque : lumière vers électricité et chaleur. Conversion photothermique : lumière vers chaleur utile.">
    <C x={60} y={24} c={ORANGE}>lumière</C><Fleche x1={96} x2={170} y1={20} c={ORANGE}/><C x={230} y={24} c={VERT}>électricité</C><C x={150} y={50} w={600}>photovoltaïque (+ chaleur perdue)</C>
    <C x={60} y={94} c={ORANGE}>lumière</C><Fleche x1={96} x2={170} y1={90} c={ORANGE}/><C x={230} y={94} c={ROUGE}>chaleur</C><C x={150} y={122} w={600}>photothermique : l’eau se réchauffe</C></svg>);
export const CartePoint = () => (
  <svg viewBox="0 0 300 180" role="img" style={CARTE} aria-label="Point de fonctionnement : croisement de la caractéristique du panneau et de la droite de la résistance, I égale U sur R.">
    <Fleche x1={40} x2={280} y1={140} c={ENCRE} ep={2}/><Fleche x1={40} x2={40} y1={140} y2={14} c={ENCRE} ep={2}/><C x={54} y={18} c={ORANGE}>I</C><C x={280} y={160} c={BLEU}>U</C><path d="M40,48 C160,48 225,56 238,140" fill="none" stroke={ORANGE} strokeWidth="3.5"/><line x1="40" y1="140" x2="150" y2="22" stroke={BLEU} strokeWidth="2.6"/><circle cx="124" cy="50" r="6" fill={VIOLET} stroke="#fff" strokeWidth="2"/><C x={204} y={28} c={VIOLET}>point de</C><C x={204} y={45} c={VIOLET}>fonctionnement</C><C x={150} y={175} w={600}>au croisement des deux</C></svg>);
export const CarteMax = () => (
  <svg viewBox="0 0 300 150" role="img" style={CARTE} aria-label="Puissance maximale et rendement. La puissance P égale U fois I est maximale en un point de la courbe, au coude. Rendement : puissance électrique divisée par E fois S.">
    <C x={150} y={26} s={20} c={VERT}>P = U × I</C><C x={150} y={52} w={600}>maximale au coude de la courbe</C><C x={96} y={98} s={20} c={ORANGE}>η =</C><C x={180} y={86} s={17} c={ORANGE}>P électrique</C><line x1="124" x2="236" y1="92" y2="92" stroke={ORANGE} strokeWidth="2.4"/><C x={180} y={112} s={17} c={ORANGE}>E × S</C><C x={150} y={140} w={600}>η sans unité, plus petit que 1</C></svg>);
export const CarteThermique = () => (
  <svg viewBox="0 0 300 160" role="img" style={CARTE} aria-label="Rendement photothermique : puissance utile m c delta thêta sur delta t, divisée par la puissance reçue E fois S.">
    <C x={150} y={26} s={16} c={ROUGE}>chaleur gagnée par l’eau</C><C x={150} y={54} s={20} c={ROUGE}>Q = m × c × Δθ</C><C x={150} y={82} w={600}>puissance utile : Q divisé par Δt</C><C x={96} y={122} s={20} c={ORANGE}>η =</C><C x={180} y={110} s={17} c={ORANGE}>P utile</C><line x1="128" x2="232" y1="116" y2="116" stroke={ORANGE} strokeWidth="2.4"/><C x={180} y={136} s={17} c={ORANGE}>E × S</C></svg>);

// ══════════ Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti2Pv({ titre, vue, lignes = [], textes = [], entete = 'Module photovoltaïque' , sansReperes }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  const graphe = (rep) => <g><Fleche x1={60} x2={376} y1={176} c={ENCRE} ep={2}/><Fleche x1={60} x2={60} y1={176} y2={4} c={ENCRE} ep={2}/><T x={74} y={8} a="start" c={ORANGE}>I</T><T x={376} y={198} c={BLEU}>U</T><path d="M60,50 C220,50 318,58 336,176" fill="none" stroke={ORANGE} strokeWidth="4"/>{rep}</g>;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'courbe' && <svg viewBox="0 -44 400 250" role="img" style={base} aria-label={`${titre}. Caractéristique intensité-tension d’un panneau, avec trois points A, B et C.`}>{graphe(<g>{[['A', 60, 50], ['B', 308, 107], ['C', 336, 176]].map(([l, x, y]) => <g key={l}><circle cx={x} cy={y} r="6" fill={VIOLET} stroke="#fff" strokeWidth="2"/><T x={x + (l === 'A' ? 16 : 4)} y={y - 12} c={VIOLET} s={18}>{l}</T></g>)}</g>)}</svg>}
      {vue === 'nuage' && <svg viewBox="0 -44 400 250" role="img" style={base} aria-label={`${titre}. Deux courbes intensité-tension : une pleine, pour un ciel clair, une en pointillés.`}>{graphe(<path d="M60,112 C200,112 296,116 322,176" fill="none" stroke="#64748b" strokeWidth="3.5" strokeDasharray="8 5"/>)}<T x={150} y={40} c={ORANGE}>ciel clair</T><T x={150} y={100} c={GRIS}>ciel nuageux</T></svg>}
      {vue === 'fiche' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Une plaque signalétique collée au dos d’un panneau.`}>
        <rect x="60" y="-20" width="280" height="200" rx="10" fill="#fff" stroke="#334155" strokeWidth="2.5"/><T x={200} y={12} s={17} halo={false}>{entete}</T>{textes.map((x, i) => <g key={x}><rect x="84" y={28 + i * 36} width="232" height="29" rx="5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.2"/><T x={200} y={48 + i * 36} s={15} halo={false}>{x}</T></g>)}</svg>}
      {vue === 'chauffe' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#e0f2fe' }} aria-label={`${titre}. Un capteur solaire relié à un ballon. Trois éléments repérés A, B et C.`}>
        <Soleil x={48} y={8} r={18}/><g transform="translate(90 140) rotate(-28)"><rect x="0" y="-46" width="130" height="62" rx="5" fill="#111827" stroke="#94a3b8" strokeWidth="4"/></g><path d="M196,62 C230,44 270,52 292,70" fill="none" stroke="#dc2626" strokeWidth="6"/><path d="M292,160 C240,184 160,180 112,160" fill="none" stroke="#2563eb" strokeWidth="6"/><rect x="284" y="46" width="74" height="132" rx="26" fill="#e2e8f0" stroke="#475569" strokeWidth="3"/><rect x="292" y="70" width="58" height="96" rx="18" fill="#93c5fd"/>{!sansReperes && <><Rep x={60} y={70} l="A" vx={132} vy={96}/><Rep x={380} y={36} l="B" vx={340} vy={76}/><Rep x={200} y={188} l="C" vx={196} vy={173}/></>}</svg>}
      {vue === 'ondes' && <svg viewBox="0 -44 400 220" role="img" style={{ ...base, background: '#0f172a' }} aria-label={`${titre}. Deux ondes : la première a une longueur d’onde longue, la seconde courte.`}>
        <polyline points={Array.from({ length: 171 }, (_, i) => `${30 + i * 2},${(20 + 26 * Math.sin(2 * Math.PI * i * 2 / 100)).toFixed(1)}`).join(' ')} fill="none" stroke="#ef4444" strokeWidth="4"/><polyline points={Array.from({ length: 171 }, (_, i) => `${30 + i * 2},${(108 + 26 * Math.sin(2 * Math.PI * i * 2 / 52)).toFixed(1)}`).join(' ')} fill="none" stroke="#3b82f6" strokeWidth="4"/><T x={14} y={-22} a="start" c="#fff" halo={false}>{textes[0]}</T><T x={14} y={70} a="start" c="#fff" halo={false}>{textes[1]}</T></svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
