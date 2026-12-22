/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercice de la simulation 475 « Niveau sonore : décibels, oreille et protection auditive » (Tle STI2D).
// Le sonomètre et l'écoute sont dans Sti2dSonCommun.jsx.
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { useEtroit } from "./exploAnim";
import { Sonometre } from "./Sti2dSonCommun";
import * as M from "./sti2dNiveauModele";

const { NB, nbf } = M;
export const ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 66 : 0);
const hautF = etroit => (etroit ? 84 : 0);                        // la fiche a son titre tout en haut                          // téléphone : place des boutons « agrandir » et « Replier »

// ══════════ 1. La salle : les enceintes, le public, le sonomètre ══════════
export function Enceinte({ x, y, vib }) {
  const r = 17 + 1.8 * vib;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="56" height="80" rx="6" fill="#1f2937" stroke="#030712" strokeWidth="2"/><rect x="4" y="4" width="48" height="72" rx="4" fill="#111827"/>
      <circle cx="28" cy="19" r="10" fill="#374151"/><circle cx="28" cy="19" r={4 + 0.8 * vib} fill="#9ca3af"/>
      <circle cx="28" cy="52" r="22" fill="#4b5563"/><circle cx="28" cy="52" r={r} fill="#1f2937" stroke="#9ca3af" strokeWidth="2"/><circle cx="28" cy="52" r={7 + 1.6 * vib} fill="#6b7280"/>
      {[[7, 7], [49, 7], [7, 73], [49, 73]].map(([a, b]) => <circle key={`${a}-${b}`} cx={a} cy={b} r="1.8" fill="#9ca3af"/>)}
    </g>);
}
const PLACES = [[14, 124], [72, 124], [14, 42], [72, 42]];          // une, deux (au sol), puis empilées
const TETES = [[166, 200, '#7c2d12'], [198, 212, '#1e3a8a'], [232, 198, '#365314'], [262, 214, '#581c87'], [296, 201, '#831843'], [328, 213, '#134e4a'], [356, 198, '#44403c'], [182, 228, '#9a3412'], [248, 232, '#1d4ed8'], [312, 232, '#166534']];
// n : nombre d'enceintes dessinées (8 au plus, les suivantes notées « + ») ; L : niveau (dB) affiché par le sonomètre, qui frémit ; t : temps (s)
export function SceneSalle({ n = 1, L, t, etroit, bouchon = null, legende = true, maxWidth = 540 }) {
  const id = useId().replace(/:/g, ''), H = 250;
  const vib = Math.sin(2 * Math.PI * 2.2 * t), affiche = L === null || L === undefined ? '--,-' : nbf(L + 0.2 * Math.sin(2 * Math.PI * 1.3 * t) * Math.sin(2 * Math.PI * 0.37 * t + 1), 1);
  const lieux = n > 4 ? [...PLACES, ...PLACES.map(([x, y]) => [x + 9, y - 8])] : PLACES;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} aria-label={`Une salle de concert : ${n} enceinte${n > 1 ? 's' : ''} qui vibre${n > 1 ? 'nt' : ''} sur la scène, le public, et un sonomètre tenu au milieu de la salle${L ? ` qui affiche environ ${nbf(L, 0)} décibels` : ''}.`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c7d2fe"/><stop offset="1" stopColor="#f5f3ff"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/>
      {/* projecteurs */}
      <path d="M0,16 H540" stroke="#475569" strokeWidth="5"/>
      {[[46, '#f59e0b'], [200, '#ec4899'], [330, '#22d3ee']].map(([x, c], i) => <g key={x}><path d={`M${x},28 L${x - 34},196 H${x + 34} Z`} fill={c} opacity={0.08 + 0.05 * Math.sin(2 * t + i * 2)}/><path d={`M${x - 8},18 h16 l4,13 h-24 Z`} fill="#334155"/></g>)}
      {/* scène */}
      <rect y="204" width="148" height="46" fill="#92400e"/><rect y="204" width="148" height="7" fill="#b45309"/>
      {lieux.slice(0, Math.min(n, lieux.length)).map(([x, y], i) => <Enceinte key={i} x={x} y={y} vib={i % 2 ? -vib : vib}/>)}
      {/* fronts d'onde qui se propagent */}
      {[0, 1, 2, 3].map(i => { const p = (t * 0.45 + i / 4) % 1, r = 26 + p * 250, a = 0.55 * (1 - p) * Math.min(1, 0.45 + n / 4); return <path key={i} d={`M${120 + r * 0.766},${164 - r * 0.643} A${r},${r} 0 0 1 ${120 + r * 0.94},${164 + r * 0.342}`} fill="none" stroke="#4338ca" strokeWidth="3" opacity={a}/>; })}
      {/* public */}
      {TETES.map(([x, y, c], i) => { const b = 2.5 * Math.abs(Math.sin(2 * Math.PI * 1.1 * t + i)); return <g key={x} transform={`translate(${x} ${y - b})`}>
        <path d="M-19,56 Q-19,12 0,12 Q19,12 19,56 Z" fill={c}/><circle r="12" fill="#f3c9a5" stroke="#7c4a2d" strokeWidth="1"/><path d="M-12,-2 Q-9,-15 3,-12 Q14,-10 12,1 Q4,-8 -12,-2 Z" fill="#3f2a1d"/>
        {bouchon && <circle cx="-11" cy="2" r="3.6" fill={bouchon === 'mousse' ? '#facc15' : '#38bdf8'} stroke="#1e293b"/>}</g>; })}
      {/* sonomètre tenu par la technicienne */}
      <rect x="386" y="40" width="146" height="205" rx="12" fill="#fff" opacity="0.75"/>
      <g transform="translate(412 48)"><Sonometre texte={affiche}/></g>
      <path d="M430,250 Q426,218 414,208 Q408,196 420,198 L432,208 M488,250 Q494,222 506,212 Q512,196 498,200 L486,212" fill="#f3c9a5" stroke="#7c4a2d" strokeWidth="1.5"/>
      {legende && <g fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}><text x="74" y="236" textAnchor="middle">{n} enceinte{n > 1 ? 's' : ''}{n > 8 ? ' (8 dessinées)' : ''}</text><text x="458" y="36" textAnchor="middle">sonomètre</text></g>}
    </svg>);
}

// ══════════ 2. L'échelle des niveaux et des intensités ══════════
const EXP = ['10⁻¹²', '10⁻¹⁰', '10⁻⁸', '10⁻⁶', '10⁻⁴', '10⁻²', '1'];
// marques : [{ L, nom, couleur }] ; avecI : graduations en W·m⁻²
export function Echelle({ marques = [], avecI = true, etroit, maxWidth = 540 }) {
  const id = useId().replace(/:/g, ''), X = L => 30 + Math.max(0, Math.min(130, L)) / 130 * 480, H = avecI ? 150 : 118;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Échelle des niveaux sonores, de 0 à 130 décibels.${marques.map(m => ` ${m.nom} : ${nbf(m.L, 0)} décibels.`).join('')}`}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#bbf7d0"/><stop offset="0.55" stopColor="#fef08a"/><stop offset="0.72" stopColor="#fdba74"/><stop offset="0.95" stopColor="#f87171"/></linearGradient></defs>
      <rect x="30" y="52" width="480" height="26" rx="6" fill={`url(#${id}g)`} stroke="#64748b"/>
      {Array.from({ length: 14 }, (_, k) => k * 10).map(L => <g key={L}><path d={`M${X(L)},78 v${L % 20 ? 5 : 8}`} stroke={ENCRE} strokeWidth="1.5"/>{L % 20 === 0 && <text x={X(L)} y="102" textAnchor="middle" fontSize="15" fill={ENCRE}>{L}</text>}</g>)}
      <text x="534" y="102" textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>dB</text>
      {avecI && <g>{EXP.map((e, k) => <text key={e} x={X(20 * k)} y="126" textAnchor="middle" fontSize="15" fill={VIOLET}>{e}</text>)}<text x="270" y="145" textAnchor="middle" fontSize="15" fontWeight="800" fill={VIOLET}>intensité acoustique I (W·m⁻²)</text></g>}
      {marques.map((m, i) => { const x = X(m.L), y = i % 2 ? 40 : 18; return <g key={m.nom}><path d={`M${x},${y + 5} V78`} stroke={m.couleur || ENCRE} strokeWidth="2.6"/><circle cx={x} cy="65" r="5.5" fill="#fff" stroke={m.couleur || ENCRE} strokeWidth="2.6"/>
        <text x={x > 420 ? x + 8 : x < 90 ? x - 8 : x} y={y} textAnchor={x > 420 ? 'end' : x < 90 ? 'start' : 'middle'} fontSize="15" fontWeight="800" fill={m.couleur || ENCRE} {...lisible}>{m.nom}</text></g>; })}
    </svg>);
}

// ══════════ 3. Ce que l'oreille entend : fréquence et niveau ══════════
const G = 52, D = 16, HAUT = 14;
export const oreilleX = f => G + Math.log(f / M.FMIN) / Math.log(M.FMAX / M.FMIN) * (540 - G - D);
export const oreilleF = x => M.FMIN * (M.FMAX / M.FMIN) ** ((x - G) / (540 - G - D));
const GRADF = [20, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 20000];
const ecritF = f => (f >= 1000 ? `${f / 1000}k` : f);
// points : [{ f, L, nom, couleur }] ; lecture : { f, L } traits de rappel ; bornes : limites du domaine audible mises en évidence ; calque : éléments ajoutés (poignée)
export function Oreille({ points = [], lecture = null, bornes = true, douleur = true, etroit, svgRef, gestes = {}, calque, maxWidth = 560 }) {
  const h = etroit ? 260 : 280, y0 = HAUT + 22, y1 = y0 + h, Y = L => y1 - (L + 10) / 150 * h;
  const courbe = M.SEUIL.map(([f, L]) => `${oreilleX(f).toFixed(1)},${Y(L).toFixed(1)}`).join(' ');
  return (
    <svg ref={svgRef} viewBox={`0 ${-haut(etroit)} 540 ${y1 + 46 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc', touchAction: 'manipulation' }} {...gestes}
      aria-label={`Diagramme de l’oreille : niveau sonore en décibels selon la fréquence de 20 à 20 000 hertz, avec la courbe du seuil d’audibilité${douleur ? ' et le seuil de douleur vers 120 décibels' : ''}.`}>
      <rect x={G} y={y0} width={540 - G - D} height={h} fill="#fff"/>
      <polygon points={`${courbe} ${oreilleX(12500)},${Y(M.DOULEUR)} ${oreilleX(31.5)},${Y(M.DOULEUR)}`} fill="#dcfce7"/>
      {Array.from({ length: 31 }, (_, k) => -10 + 5 * k).map(L => <g key={L}><path d={`M${G},${Y(L)} H${540 - D}`} stroke={L % 20 === 0 ? '#94a3b8' : '#e2e8f0'} strokeWidth="1"/>{L % 20 === 0 && <text x={G - 7} y={Y(L) + 5} textAnchor="end" fontSize="15" fill={ENCRE}>{L}</text>}</g>)}
      {GRADF.map(f => <g key={f}><path d={`M${oreilleX(f)},${y0} V${y1}`} stroke="#cbd5e1"/><text x={oreilleX(f)} y={y1 + 18} textAnchor={f === 20 ? 'start' : f === 20000 ? 'end' : 'middle'} fontSize="15" fill={ENCRE}>{ecritF(f)}</text></g>)}
      {bornes && [20, 20000].map(f => <path key={f} d={`M${oreilleX(f)},${y0} V${y1}`} stroke={VIOLET} strokeWidth="3.5"/>)}
      <path d={`M${G},${y0} V${y1} H${540 - D}`} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
      {douleur && <g><path d={`M${G},${Y(M.DOULEUR)} H${540 - D}`} stroke={ROUGE} strokeWidth="3"/><text x={G + 10} y={Y(M.DOULEUR) - 7} fontSize="15" fontWeight="800" fill={ROUGE} {...lisible}>seuil de douleur</text></g>}
      <polyline points={courbe} fill="none" stroke={VERT} strokeWidth="3.5" strokeLinejoin="round"/>
      {M.SEUIL.map(([f, L]) => <circle key={f} cx={oreilleX(f)} cy={Y(L)} r="3.2" fill={VERT}/>)}
      <text x={oreilleX(1400)} y={Y(20)} textAnchor="middle" fontSize="15" fontWeight="800" fill={VERT} {...lisible}>seuil d’audibilité</text>
      <text x={oreilleX(1400)} y={Y(75)} textAnchor="middle" fontSize="16" fontWeight="800" fill="#166534">sons audibles</text>
      {lecture && <path d={`M${oreilleX(lecture.f)},${y1} V${Y(lecture.L)} H${G}`} fill="none" stroke={ORANGE} strokeWidth="2.6" strokeDasharray="7 5"/>}
      {points.map(p => { const x = oreilleX(p.f), y = Y(Math.max(-10, Math.min(140, p.L))), c = p.couleur || ORANGE; return <g key={p.nom || p.f}><circle cx={x} cy={y} r="7" fill={c} stroke="#fff" strokeWidth="2.5"/>
        {p.nom && <text x={x + (x > 420 ? -11 : 11)} y={y + 5} textAnchor={x > 420 ? 'end' : 'start'} fontSize="15" fontWeight="800" fill={c} {...lisible}>{p.nom}</text>}</g>; })}
      {calque && calque({ X: oreilleX, Y, y0, y1 })}
      <text x="10" y={HAUT + 6} fontSize="15" fontWeight="800" fill={ENCRE}>niveau sonore L (dB)</text>
      <text x={540 - D} y={y1 + 39} textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>fréquence f (Hz), 1k = 1000 Hz</text>
    </svg>);
}

// ══════════ 4. La fiche technique des bouchons ══════════
export function Bouchon({ genre }) {                                  // <g> d'environ 40 × 24
  return genre === 'mousse'
    ? <g><rect x="3" y="3" width="32" height="18" rx="9" fill="#facc15" stroke="#a16207" strokeWidth="1.8"/><ellipse cx="10" cy="12" rx="5" ry="8" fill="#fde047" stroke="#a16207"/>{[[18, 9], [25, 15], [29, 8]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.3" fill="#a16207"/>)}</g>
    : <g fill="#bae6fd" stroke="#0369a1" strokeWidth="1.6"><ellipse cx="9" cy="12" rx="4" ry="6"/><ellipse cx="15" cy="12" rx="4.5" ry="8.5"/><ellipse cx="22" cy="12" rx="5" ry="10.5"/><rect x="25" y="8" width="8" height="8" rx="2"/><circle cx="36" cy="12" r="4" fill="#e2e8f0" stroke="#475569"/></g>;
}
// voir : liste parmi 'mousse', 'filtre' ; lecture : { id, f }
export function Fiche({ voir = ['mousse', 'filtre'], lecture = null, etroit, maxWidth = 540 }) {
  const h = etroit ? 250 : 270, x0 = 56, x1 = 518, y0 = 58, y1 = y0 + h;
  const X = i => x0 + 14 + i * (x1 - x0 - 28) / 6, Y = a => y1 - a / 45 * h;
  return (
    <svg viewBox={`0 ${-hautF(etroit)} 540 ${y1 + 46 + hautF(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Fiche technique : atténuation en décibels selon la fréquence, de 125 à 8000 hertz, pour ${voir.map(v => `le ${M.BOUCHONS[v].nom}`).join(' et ')}.`}>
      <rect x={x0} y={y0} width={x1 - x0} height={h} fill="#fff"/>
      {Array.from({ length: 46 }, (_, a) => a).map(a => <path key={a} d={`M${x0},${Y(a)} H${x1}`} stroke={a % 10 === 0 ? '#64748b' : a % 5 === 0 ? '#94a3b8' : '#e2e8f0'} strokeWidth={a % 5 === 0 ? 1.1 : 0.8}/>)}
      {Array.from({ length: 10 }, (_, k) => 5 * k).map(a => <text key={a} x={x0 - 7} y={Y(a) + 5} textAnchor="end" fontSize="15" fill={ENCRE}>{a}</text>)}
      {M.FREQ_BOUCHON.map((f, i) => <g key={f}><path d={`M${X(i)},${y0} V${y1}`} stroke="#cbd5e1"/><text x={X(i)} y={y1 + 18} textAnchor="middle" fontSize="15" fill={ENCRE}>{f}</text></g>)}
      <path d={`M${x0},${y0} V${y1} H${x1}`} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
      {voir.map(v => { const b = M.BOUCHONS[v]; return <g key={v}><polyline points={b.att.map((a, i) => `${X(i)},${Y(a)}`).join(' ')} fill="none" stroke={b.couleur} strokeWidth="3.2"/>{b.att.map((a, i) => <circle key={i} cx={X(i)} cy={Y(a)} r="4.5" fill={b.couleur} stroke="#fff" strokeWidth="1.5"/>)}</g>; })}
      {lecture && (() => { const i = M.FREQ_BOUCHON.indexOf(lecture.f), a = M.BOUCHONS[lecture.id].att[i]; return <path d={`M${X(i)},${y1} V${Y(a)} H${x0}`} fill="none" stroke={VERT} strokeWidth="2.6" strokeDasharray="7 5"/>; })()}
      <text x="10" y="18" fontSize="15" fontWeight="800" fill={ENCRE}>atténuation (dB)</text>
      {voir.map((v, k) => <g key={v} transform={`translate(${168 + k * 184} 1)`}><Bouchon genre={v}/><text x="46" y="11" fontSize="15" fontWeight="800" fill={M.BOUCHONS[v].couleur}>{M.BOUCHONS[v].court}</text><text x="46" y="29" fontSize="15" fill={ENCRE}>SNR {M.BOUCHONS[v].snr}{NB}dB</text></g>)}
      <text x={x1} y={y1 + 39} textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>fréquence f (Hz)</text>
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const fl = (x1, x2, y, c) => <path d={`M${x1},${y} H${x2} m-7,-5 l7,5 l-7,5`} fill="none" stroke={c} strokeWidth="2.6"/>;
export const SvgCarteNiveau = () => (
  <Carte label="L’intensité acoustique I, en watts par mètre carré, et le niveau sonore L, en décibels : on passe de l’une à l’autre par le logarithme décimal ou la puissance de dix." h={104}>
    <rect x="6" y="24" width="98" height="56" rx="10" fill="#ede9fe" stroke={VIOLET} strokeWidth="2"/><rect x="196" y="24" width="98" height="56" rx="10" fill="#ffedd5" stroke={ORANGE} strokeWidth="2"/>
    {txt(55, 49, 'I', VIOLET, 18)}{txt(55, 70, 'W·m⁻²', VIOLET)}{txt(245, 49, 'L', ORANGE, 18)}{txt(245, 70, 'dB', ORANGE)}
    {fl(112, 188, 40, ENCRE)}<path d="M188,66 H112 m7,-5 l-7,5 l7,5" fill="none" stroke={ENCRE} strokeWidth="2.6"/>{txt(150, 30, '10 log', ENCRE)}{txt(150, 88, 'puissance de 10', ENCRE, 13)}
  </Carte>);
export const SvgCarteSources = () => (
  <Carte label="Deux sources identiques : l’intensité est doublée et le niveau augmente de 3 décibels. Intensité multipliée par dix : plus 10 décibels." h={120}>
    {[[14, 'I × 2', '+ 3 dB', 2], [160, 'I × 10', '+ 10 dB', 10]].map(([x, a, b, n]) => <g key={x}><rect x={x} y="8" width="126" height="106" rx="10" fill="#f1f5f9" stroke="#94a3b8"/>
      {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + (n === 2 ? 40 + 26 * i : 14 + 20 * (i % 5))} ${n === 2 ? 20 : 14 + 24 * Math.floor(i / 5)})`}><rect width="16" height="22" rx="2" fill="#1f2937"/><circle cx="8" cy="14" r="5" fill="#9ca3af"/></g>)}
      {txt(x + 63, 80, a, VIOLET, 16)}{txt(x + 63, 104, b, ORANGE, 17)}</g>)}
  </Carte>);
export const SvgCarteLimite = () => (
  <Carte label="Repères : 80 décibels, début du risque sur huit heures ; 102 décibels, limite en concert sur quinze minutes ; 120 décibels, douleur." h={104}>
    <rect x="10" y="44" width="280" height="18" rx="5" fill="#fef08a" stroke="#64748b"/><rect x="200" y="44" width="90" height="18" fill="#fca5a5"/>
    {[[60, '80 dB(A)', 'risque', 24], [165, '102 dB(A)', 'limite concert', 84], [250, '120 dB(A)', 'douleur', 24]].map(([x, v, n, y]) => <g key={x}><path d={`M${x},${y > 60 ? 62 : 44} v${y > 60 ? 6 : -4}`} stroke={ENCRE} strokeWidth="2.4"/>{txt(x, y > 60 ? y : y - 8, v, ENCRE)}{txt(x, y > 60 ? y + 17 : y + 9, n, GRIS, 13)}</g>)}
  </Carte>);
export const SvgCarteOreille = () => (
  <Carte label="L’oreille entend de 20 hertz à 20 000 hertz ; le seuil d’audibilité dépend de la fréquence, il est le plus bas vers 3000 à 4000 hertz." h={140}>
    <path d="M30,12 V112 H290" fill="none" stroke={ENCRE} strokeWidth="2"/><path d="M40,30 H282" stroke={ROUGE} strokeWidth="3"/>
    <path d="M45,48 C80,92 130,100 180,102 C215,112 230,110 240,100 C255,88 265,90 282,62" fill="none" stroke={VERT} strokeWidth="3.2"/>
    {txt(160, 23, 'douleur', ROUGE)}{txt(160, 66, 'audible', '#166534', 15)}{txt(140, 92, 'seuil', VERT)}{txt(40, 130, '20 Hz', VIOLET, 14, 'start')}{txt(282, 130, '20 000 Hz', VIOLET, 14, 'end')}{txt(36, 14, 'dB', ENCRE, 13, 'start')}
  </Carte>);
export const SvgCarteBouchon = () => (
  <Carte label="Avec un bouchon, le niveau qui atteint l’oreille est estimé par le niveau dans la salle moins le SNR du bouchon." h={96}>
    {txt(48, 30, 'salle', GRIS, 13)}{txt(48, 58, 'L', ORANGE, 24)}{fl(78, 214, 52, ENCRE)}<g transform="translate(125 16)"><Bouchon genre="mousse"/></g>{txt(145, 76, '− SNR', VERT, 16)}{txt(258, 30, 'oreille', GRIS, 13)}{txt(258, 58, 'L − SNR', VERT, 17)}
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type: 'sti2Niv', vue: 'casque' | 'affiche' | 'oreille', titre, points }
function Casque() {
  return (
    <svg viewBox="0 0 360 236" role="img" aria-label="Fiche d’un casque antibruit : SNR 27 décibels ; H 32, M 24, L 16 décibels ; masse 210 grammes ; norme EN 352-1 ; taille réglable." style={{ width: '100%', maxWidth: 390, display: 'block', margin: '0 auto' }}>
      <rect x="4" y="4" width="352" height="228" rx="12" fill="#fff" stroke="#64748b" strokeWidth="2"/>
      <path d="M34,96 C34,34 116,34 116,96" fill="none" stroke="#1f2937" strokeWidth="9"/>{[20, 96].map(x => <g key={x}><rect x={x} y="86" width="34" height="56" rx="15" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2"/><rect x={x ? x + (x < 50 ? 24 : 0) : 0} y="92" width="10" height="44" rx="5" fill="#1f2937"/></g>)}
      <g fontSize="15" fill={ENCRE}><text x="146" y="36" fontWeight="800">CASQUE ANTIBRUIT</text><text x="146" y="66">SNR = 27 dB</text><text x="146" y="92">H = 32 dB (aigus)</text><text x="146" y="118">M = 24 dB (médiums)</text><text x="146" y="144">L = 16 dB (graves)</text><text x="146" y="174">masse : 210 g</text><text x="146" y="200">norme : EN 352-1</text><text x="146" y="224">arceau réglable</text></g>
    </svg>);
}
function Affiche() {
  return (
    <svg viewBox="0 0 360 214" role="img" aria-label="Affichage d’une salle de concert : capacité 450 personnes ; sons amplifiés limités à 102 décibels A et 118 décibels C sur 15 minutes ; bouchons gratuits au bar ; ouverture à 20 heures." style={{ width: '100%', maxWidth: 390, display: 'block', margin: '0 auto' }}>
      <rect x="4" y="4" width="352" height="206" rx="10" fill="#fef9c3" stroke="#854d0e" strokeWidth="2.5"/>
      <g fontSize="15.5" fill={ENCRE} textAnchor="middle"><text x="180" y="34" fontWeight="800" fontSize="18">SALLE LE HANGAR</text><text x="180" y="64">Capacité : 450 personnes</text><text x="180" y="96" fontWeight="800">Sons amplifiés : limites sur 15 minutes</text><text x="180" y="122" fontWeight="800">102 dB(A) et 118 dB(C)</text><text x="180" y="154">Bouchons d’oreille gratuits au bar</text><text x="180" y="190">Ouverture des portes : 20 h</text></g>
    </svg>);
}
export function SchemaSti2Niv({ titre, vue, points }) {
  const ref = useRef(null), etroit = useEtroit(ref, 400);
  return (
    <figure ref={ref} style={{ margin: 0 }}>
      {vue === 'casque' ? <Casque/> : vue === 'affiche' ? <Affiche/> : <div style={{ paddingTop: etroit ? 16 : 0 }}><Oreille points={points} etroit maxWidth={440} bornes={false}/></div>}
      {titre && <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong></figcaption>}
    </figure>);
}
