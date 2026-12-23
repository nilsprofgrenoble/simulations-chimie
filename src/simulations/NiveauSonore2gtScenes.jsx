// Scènes de la simulation 192 « Niveau sonore et dangers de l'exposition » (2GT). Haut-parleur, air et sonomètre : Sti2dSonCommun.jsx ; fête en plein air : SonScenes.jsx.
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { HautParleur, Air, Sonometre } from "./Sti2dSonCommun";
import { useGlisser, fleches } from "./SonScenes";
import { Enceinte } from "./Sti2dNiveauScenes";
import * as M from "./niveauSonore2gtModele";

const ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#dc2626', ENCRE = '#0f172a', GRIS = '#475569';
const NB = '\u00a0', { nbf } = M;
const lisible = { stroke: '#fff', strokeWidth: 4.5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14, border: `1px solid ${KIT.bord}`, userSelect: 'none', WebkitUserSelect: 'none' };
const haut = etroit => (etroit ? 50 : 0);
const borner = (v, a, b) => Math.min(b, Math.max(a, v));
const bouton = (f, label, presse) => ({ role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': presse, className: 'ns3-clic', onClick: ev => { ev.stopPropagation(); f(); }, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } } });
// Bouton dessiné dans la scène : l libellé sur une ou deux lignes
export const Puce = ({ x, y, w, l, nom, actif, c = BLEU, f, pulse }) => <g {...bouton(f, nom || l.join(' '), !!actif)} transform={`translate(${x} ${y})`}>
  {pulse && <rect width={w} height="56" rx="12" fill="none" stroke="#fb7185" strokeWidth="14" className="ns3-bat"/>}
  <rect width={w} height="56" rx="12" fill={actif ? c : '#fff'} stroke={c} strokeWidth="2.6"/>{l.map((s, k) => <text key={k} x={w / 2} y={l.length === 1 ? 38 : 24 + 20 * k} textAnchor="middle" fontSize={l.length === 1 ? 32 : 17.5} fontWeight="800" fill={actif ? '#fff' : c}>{s}</text>)}</g>;

// ══════════ 1. Le volume : membrane, air, micro, écran ; sonomètre en option ══════════
export function SceneVolume({ v, t, etroit, on, invite, sono }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), w = 2 * Math.PI * 0.55, sig = s => v * Math.sin(w * s);
  const X = a => 96 + (a - M.V_MIN) / (1 - M.V_MIN) * 300, x0 = 352, larg = sono ? 140 : 232, L = M.niveauConcert({ v }), pose = a => on(borner(Math.round(a * 50) / 50, M.V_MIN, 1));
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 600 ${318 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620, touchAction: 'manipulation' }} {...(on ? gestes : {})} aria-label={`Un haut-parleur fait vibrer l’air, un micro reçoit le son et un écran trace le signal, d’amplitude ${v < 0.35 ? 'petite' : v < 0.75 ? 'moyenne' : 'grande'}.${sono ? ` Le sonomètre affiche ${nbf(L)} décibels.` : ''}`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient><clipPath id={`${id}e`}><rect x={x0 + 8} y="34" width={larg - 16} height="126"/></clipPath></defs>
      <rect y={-haut(etroit)} width="600" height={318 + haut(etroit)} fill={`url(#${id}f)`}/><rect y="206" width="600" height="112" fill="#e7d3b1"/><path d="M0,206 H600" stroke="#c4a97f" strokeWidth="2.5"/>
      <ellipse cx="66" cy="206" rx="60" ry="6" fill={ENCRE} opacity="0.16"/><g transform="translate(14 54)"><HautParleur dep={sig(t)}/></g>
      <Air f={s => 1.5 * sig(s)} t={t} x0={132} x1={288} y0={62} y1={196} retard={1.5} n={14}/>
      {/* micro sur pied, relié à l'écran */}
      <path d="M314,140 V200 M296,204 H332" stroke="#334155" strokeWidth="5" strokeLinecap="round"/><rect x="306" y="124" width="16" height="18" rx="3" fill="#334155"/><rect x="298" y="92" width="32" height="38" rx="14" fill="#475569" stroke={ENCRE} strokeWidth="1.5"/><path d="M302,102 H326 M300,112 H328 M302,121 H326 M309,94 V128 M319,94 V128" stroke="#cbd5e1"/>
      <path d={`M314,200 C330,214 344,190 ${x0},160`} fill="none" stroke="#1e293b" strokeWidth="3.5"/>
      <rect x={x0} y="24" width={larg} height="172" rx="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><rect x={x0 + 8} y="34" width={larg - 16} height="126" rx="4" fill="#0e2836"/>
      {[0.25, 0.5, 0.75].map(p => <path key={p} d={`M${x0 + 8},${34 + 126 * p} h${larg - 16}`} stroke={p === 0.5 ? '#a8c4d2' : '#2c5468'} strokeWidth="1.4"/>)}{Array.from({ length: Math.floor((larg - 16) / 31) }, (_, k) => <path key={k} d={`M${x0 + 8 + 31 * (k + 1)},34 v126`} stroke="#2c5468" strokeWidth="1.2"/>)}
      <polyline clipPath={`url(#${id}e)`} fill="none" stroke="#facc15" strokeWidth="3.6" points={Array.from({ length: 121 }, (_, k) => { const p = k / 120 * (larg - 16); return `${x0 + 8 + p},${97 - 56 * sig(t - 2.2 + p / 62)}`; }).join(' ')}/>
      <text x={x0 + larg / 2} y="184" textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE}>{sono ? 'signal' : 'signal reçu par le micro'}</text>
      {sono && <g transform="translate(503 20) scale(0.96)"><Sonometre texte={nbf(L)} unite="dB"/></g>}
      {/* bouton de volume */}
      <text x="30" y="250" fontSize="18" fontWeight="800" fill={ENCRE}>volume</text>
      <path d={`M${X(0.1)},284 L${X(1)},266 V302 Z`} fill="#fff" stroke="#94a3b8" strokeWidth="2" strokeLinejoin="round"/><path d={`M${X(0.1)},284 L${X(v)},${284 - 18 * (v - 0.1) / 0.9} V${284 + 18 * (v - 0.1) / 0.9} Z`} fill="#38bdf8"/>
      <path d="M46,276 h10 l12,-10 v36 l-12,-10 h-10 z" fill="#475569"/><path d="M424,272 q8,12 0,24 M434,264 q14,20 0,40" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
      <g {...(on ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Volume du haut-parleur', 'aria-valuemin': 10, 'aria-valuemax': 100, 'aria-valuenow': Math.round(100 * v), 'aria-valuetext': `${nbf(100 * v)} %`, onPointerDown: prendre(p => pose(M.V_MIN + (p.X - 96) / 300 * (1 - M.V_MIN))), onKeyDown: fleches(s => pose(v + 0.04 * s)) } : {})}>
        <circle cx={X(v)} cy="284" r="34" fill="transparent"/>{invite && <circle cx={X(v)} cy="284" r="26" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<circle className="fo-anneau" cx={X(v)} cy="284" r="16" fill="#fff" stroke={ORANGE} strokeWidth="4.5"/></g>
    </svg>);
}

// ══════════ 2. L'échelle des niveaux sonores, avec ses situations dessinées ══════════
const Onde = ({ x, y, n = 2, s = 1 }) => Array.from({ length: n }, (_, k) => <path key={k} d={`M${x + s * 5 * k},${y - 5 - 3 * k} q${s * 5},${5 + 3 * k} 0,${10 + 6 * k}`} fill="none" stroke={BLEU} strokeWidth="2.2" strokeLinecap="round"/>);
function Icone({ id }) {                                          // dessins de 44 × 44
  const f = { stroke: ENCRE, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' };
  switch (id) {
    case 'seuil': return <g {...f}><path d="M14,30 C8,24 8,8 22,7 C36,7 37,22 29,27 C25,30 26,38 19,38 C15,38 14,34 14,30 Z" fill="#f3c9a5"/><path d="M17,20 C16,12 29,11 29,19 C29,24 22,22 22,29" fill="none"/></g>;
    case 'chuchote': return <g {...f}><circle cx="17" cy="23" r="13" fill="#f3c9a5"/><path d="M4,20 Q6,8 18,9 Q30,10 30,20 Q18,12 4,20 Z" fill="#7c2d12"/><circle cx="21" cy="22" r="1.6" fill={ENCRE}/><ellipse cx="25" cy="29" rx="2.4" ry="1.8" fill="#b91c1c"/><Onde x={34} y={29} n={1}/></g>;
    case 'biblio': return <g {...f}><rect x="7" y="10" width="8" height="27" rx="1.5" fill="#dc2626"/><rect x="15" y="6" width="9" height="31" rx="1.5" fill="#0369a1"/><rect x="24" y="12" width="6" height="25" rx="1.5" fill="#facc15"/><path d="M31,13 l6,-2 l5,24 l-6,2 z" fill="#15803d"/><path d="M4,38 H42" strokeWidth="3"/></g>;
    case 'conv': return <g {...f}><path d="M4,8 h22 q4,0 4,4 v9 q0,4 -4,4 h-13 l-6,6 v-6 h-3 q-2,0 -2,-3 v-11 q0,-3 2,-3 z" fill="#bae6fd"/><path d="M20,20 h18 q4,0 4,4 v7 q0,4 -4,4 h-1 v6 l-6,-6 h-11 q-3,0 -3,-3 v-9 q0,-3 3,-3 z" fill="#fed7aa"/><path d="M24,28 h13" strokeWidth="2.4"/></g>;
    case 'aspi': return <g {...f}><path d="M8,8 L18,32" strokeWidth="3.4" fill="none"/><path d="M8,8 Q24,0 32,20" fill="none" strokeWidth="3"/><path d="M8,38 l6,-7 h9 l2,7 z" fill="#475569"/><rect x="24" y="19" width="18" height="15" rx="6" fill="#ef4444"/><circle cx="29" cy="36" r="4" fill="#1e293b"/><circle cx="39" cy="36" r="4" fill="#1e293b"/></g>;
    case 'rue': return <g {...f}><path d="M3,31 v-8 l6,-2 l6,-9 h14 l7,9 l6,2 v8 z" fill="#f59e0b"/><path d="M12,21 l5,-6 h5 v6 z M25,15 h4 l4,6 h-8 z" fill="#bae6fd"/><circle cx="12" cy="32" r="5" fill="#1e293b"/><circle cx="33" cy="32" r="5" fill="#1e293b"/></g>;
    case 'tondeuse': return <g {...f}><path d="M38,6 L26,26" strokeWidth="3" fill="none"/><path d="M32,5 h11" strokeWidth="4"/><rect x="5" y="22" width="26" height="12" rx="4" fill="#16a34a"/><rect x="11" y="15" width="12" height="8" rx="2" fill="#475569"/><circle cx="9" cy="35" r="5" fill="#1e293b"/><circle cx="28" cy="35" r="5" fill="#1e293b"/></g>;
    case 'casque': return <g {...f}><path d="M8,28 V22 Q8,6 22,6 Q36,6 36,22 V28" fill="none" strokeWidth="4"/><rect x="4" y="22" width="10" height="16" rx="4" fill="#7c3aed"/><rect x="30" y="22" width="10" height="16" rx="4" fill="#7c3aed"/><path d="M22,17 v14 m0,-14 l6,-2 v13" fill="none" strokeWidth="2.4"/><ellipse cx="20" cy="31" rx="3" ry="2.2" fill={ENCRE}/><ellipse cx="26" cy="28" rx="3" ry="2.2" fill={ENCRE}/></g>;
    case 'douleur': return <g {...f}><path d="M22,5 L42,38 H2 Z" fill="#fecaca" stroke={ROUGE} strokeWidth="3"/><path d="M22,16 v11" stroke={ROUGE} strokeWidth="4"/><circle cx="22" cy="32.5" r="1.5" fill={ROUGE} stroke={ROUGE}/></g>;
    default: return <g {...f} transform="rotate(-18 22 22)"><path d="M2,22 Q4,17 12,17 H34 Q43,18 43,22 Q43,25 34,26 H10 Q3,26 2,22 Z" fill="#e2e8f0"/><path d="M18,19 L28,4 h5 l-5,15 z M18,25 L27,40 h5 l-4,-15 z" fill="#38bdf8"/><path d="M36,18 l5,-9 h3 l-2,10 z" fill="#0369a1"/></g>;
  }
}
// ids : sons montrés ; cherche : son dont le niveau est à lire (rond rouge) ; niveau : flèche « votre son » ; numeros : { id: rang } ordre donné au défi
export function SceneEchelle({ ids, cherche, niveau = null, etroit, numeros = {}, maxWidth = 500 }) {
  const id = useId().replace(/:/g, ''), p = etroit ? 1.95 : 2.9, bas = 15 + 135 * p, Y = L => bas - L * p, ki = etroit ? 0.8 : 1, sons = M.SONS.filter(s => ids.includes(s.id));
  return (
    <svg viewBox={`0 ${-haut(etroit)} 480 ${bas + 22 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Échelle des niveaux sonores, de 0 à 130 décibels. ${sons.map(s => (s.id === cherche ? `${s.nom} : à lire.` : `${s.nom} : ${s.db} décibels.`)).join(' ')}`}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#bbf7d0"/><stop offset="0.55" stopColor="#fef08a"/><stop offset="0.7" stopColor="#fdba74"/><stop offset="0.93" stopColor="#f87171"/></linearGradient></defs>
      <rect x="216" y={Y(134)} width="48" height={Y(-4) - Y(134)} rx="10" fill={`url(#${id}g)`} stroke="#64748b" strokeWidth="1.6"/>
      {Array.from({ length: 14 }, (_, k) => 10 * k).map(L => <g key={L}><path d={L % 20 ? `M216,${Y(L)} h10 M254,${Y(L)} h10` : `M216,${Y(L)} h5 M259,${Y(L)} h5`} stroke={ENCRE} strokeWidth="1.8"/>{L % 20 === 0 && <text x="240" y={Y(L) + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE}>{L}</text>}</g>)}
      <text x="240" y={Y(134) - 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE} {...lisible}>dB</text>
      {M.SONS.map((s, k) => ({ ...s, g: k % 2 === 0 })).filter(s => ids.includes(s.id)).map(s => { const y = Y(s.db), ch = s.id === cherche, c = ch ? ROUGE : ENCRE, x = s.g ? 206 : 274, no = numeros[s.id]; return <g key={s.id}>
        <path d={`M${s.g ? 215 : 265},${y} H${x}`} stroke={c} strokeWidth="2.6"/><circle cx={s.g ? 216 : 264} cy={y} r={ch ? 8 : 5} fill={ch ? '#fff' : c} stroke={c} strokeWidth="3"/>
        <text x={s.g ? 202 : 278} y={y + 6} textAnchor={s.g ? 'end' : 'start'} fontSize="16.5" fontWeight="800" fill={c} {...lisible}>{ch ? `${s.court} : ?` : s.court}</text>
        <g transform={`translate(${s.g ? 4 : 476 - 44 * ki} ${y - 22 * ki}) scale(${ki})`}>{no ? <g><circle cx="22" cy="22" r="17" fill={BLEU}/><text x="22" y="29" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">{no}</text></g> : <Icone id={s.id}/>}</g></g>; })}
      {niveau !== null && <g style={{ transition: 'transform .25s' }} transform={`translate(0 ${Y(niveau)})`}><rect x="213" y="-14" width="54" height="28" rx="8" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><text x="240" y="6.5" textAnchor="middle" fontSize="18" fontWeight="800" fill={ORANGE}>{nbf(niveau)}</text></g>}
    </svg>);
}

// ══════════ 3. Au fond de l'oreille : les cellules qui captent le son ══════════
export function SceneOreille({ etat, t, etroit, on, invite }) {
  const id = useId().replace(/:/g, ''), n = 9, mortes = etat === 'sourd' ? [1, 3, 4, 6, 7] : etat === 'siffle' ? [4] : [];
  return (
    <svg viewBox={`0 ${-haut(etroit)} 600 ${340 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620 }} aria-label={`Au fond de l’oreille, une rangée de cellules munies de cils : ${M.ETATS_OREILLE[etat]}. ${{ calme: 'Les cils sont droits et bougent avec le son.', fatigue: 'Les cils sont couchés, puis ils se redressent après du repos.', siffle: 'Une cellule est abîmée ; ses voisines envoient un signal sans aucun son.', sourd: 'Plusieurs cellules ont disparu et ne repoussent pas.' }[etat]}`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe4e6"/><stop offset="1" stopColor="#fecdd3"/></linearGradient><linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fda4af"/><stop offset="1" stopColor="#e11d48"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="600" height={340 + haut(etroit)} fill={`url(#${id}f)`}/>
      <text x="300" y="30" textAnchor="middle" fontSize={etroit ? 20 : 17} fontWeight="800" fill="#881337">au fond de l’oreille (très agrandi)</text>
      {etat !== 'siffle' && <path d={`M0,72 ` + Array.from({ length: 76 }, (_, k) => `L${8 * k},${(72 - (etat === 'calme' ? 7 : 20) * Math.sin(2 * Math.PI * (t * 0.9 - 8 * k / 190))).toFixed(1)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth={etat === 'calme' ? 3 : 5} opacity="0.8"/>}
      <path d="M0,214 H600 V262 H0 Z" fill="#fb7185" opacity="0.55"/><path d="M0,214 H600" stroke="#be123c" strokeWidth="3"/>
      {Array.from({ length: n }, (_, i) => { const x = 48 + i * 63, mort = mortes.includes(i), onde = Math.sin(2 * Math.PI * (t * 0.9 - i * 0.16));
        const incl = etat === 'fatigue' ? 58 + 5 * onde : etat === 'sourd' ? 26 + 8 * onde : etat === 'siffle' ? 6 : 13 * onde, signal = etat === 'siffle' && !mort;
        return <g key={i} transform={`translate(${x} 0)`}>
          {mort ? <g><path d="M-17,214 Q-10,226 0,222 Q12,218 17,214" fill="none" stroke="#9f1239" strokeWidth="3"/><path d="M-9,238 l18,14 m0,-14 l-18,14" stroke="#9f1239" strokeWidth="3" strokeLinecap="round" opacity="0.6"/></g>
            : <g><path d="M-18,216 Q-22,150 0,148 Q22,150 18,216 Q14,250 0,252 Q-14,250 -18,216 Z" fill={`url(#${id}c)`} stroke="#9f1239" strokeWidth="2"/><circle cy="212" r="8" fill="#fff1f2" stroke="#9f1239" strokeWidth="1.6"/>
              {[-11, -4, 3, 10].map((d, j) => <path key={d} d={`M${d},152 Q${d + 0.3 * incl},${134 - 3 * j} ${d + incl * 0.72},${152 - (34 + 5 * j) * Math.cos(incl * Math.PI / 180)}`} fill="none" stroke="#4c0519" strokeWidth="4.4" strokeLinecap="round"/>)}
              <path d="M0,252 V286" stroke={signal ? '#f59e0b' : '#fbbf24'} strokeWidth="4"/>{(signal || etat === 'calme' || (etat === 'fatigue' && i % 3 === 0) || etat === 'sourd') && <circle cy={256 + ((t * 0.8 + i * 0.13) % 1) * 28} r="5" fill="#fde047" stroke="#b45309" strokeWidth="1.5"/>}</g>}
        </g>; })}
      <path d="M0,288 H600" stroke="#f59e0b" strokeWidth="6"/><text x="592" y="310" textAnchor="end" fontSize={etroit ? 20 : 17} fontWeight="800" fill="#92400e">vers le cerveau ➜</text>
      {on && <g>{[['fatigue', 'concert'], ['siffle', 'sifflement'], ['sourd', 'des années']].map(([k, l], j) => <g key={k} transform={`translate(${8 + 128 * j} 296)`} {...bouton(() => on(k), M.ETATS_OREILLE[k], etat === k)}>{invite && j === 0 && <rect x="-3" y="-4" width="128" height="46" rx="14" fill="#fb7185" className="ns3-bat"/>}<rect width="122" height="38" rx="10" fill={etat === k ? '#9f1239' : '#fff'} stroke="#9f1239" strokeWidth="2.6"/><text x="61" y="25" textAnchor="middle" fontSize={etroit ? 20 : 17} fontWeight="800" fill={etat === k ? '#fff' : '#9f1239'}>{l}</text></g>)}</g>}
    </svg>);
}

// ══════════ 4. Les durées repères ══════════
export function SceneDurees({ etroit, caches = [], cible = null, duree = null, maxWidth = 560 }) {
  const X = m => 92 + m / 480 * 380;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 560 ${316 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Durées repères par jour : ${M.DUREES.map(([L, m]) => `${L} décibels, ${caches.includes(L) ? 'à trouver' : M.formatDuree(m)}`).join(' ; ')}.`}>
      <text x="280" y="28" textAnchor="middle" fontSize="18" fontWeight="800" fill={ENCRE}>durée repère par jour, sans protection</text>
      {M.DUREES.map(([L, m], i) => { const y = 46 + 44 * i, c = ['#ca8a04', '#d97706', '#ea580c', '#dc2626', '#b91c1c', '#991b1b'][i], vu = !caches.includes(L); return <g key={L}>
        {cible === L && <rect x="4" y={y - 3} width="552" height="42" rx="9" fill="#ffedd5" stroke={ORANGE} strokeWidth="2.4"/>}
        <text x="80" y={y + 25} textAnchor="end" fontSize="18" fontWeight="800" fill={ENCRE}>{L}{NB}dB</text>
        {vu ? <rect x="92" y={y + 4} width={X(m) - 92} height="28" rx="5" fill={c}/> : <rect x="92" y={y + 4} width="60" height="28" rx="5" fill="#fff" stroke={c} strokeWidth="2.4" strokeDasharray="6 4"/>}
        <text x={vu ? X(m) + 9 : 122} y={y + 25} textAnchor={vu ? 'start' : 'middle'} fontSize="18" fontWeight="800" fill={c}>{vu ? M.formatDuree(m) : '?'}</text>
        {cible === L && duree && <g><path d={`M${X(Math.min(480, duree))},${y + 1} v34`} stroke={ENCRE} strokeWidth="4"/></g>}</g>; })}
    </svg>);
}

// ══════════ 5. Léa au concert : niveau à la place, niveau à l'oreille, jauge du jour ══════════
// L : niveau à 2 m des enceintes ; minutes ; loin, bouchons ; on : { loin, bouchons, pause } (boutons dessinés) ; court : pause déjà choisie
export function SceneExposition({ L, minutes, loin, bouchons, court, t, etroit, on, invite }) {
  const id = useId().replace(/:/g, ''), Lo = M.oreille({ L, loin, bouchons }), hors = Lo > M.NIVEAU_MAX_REPERES, d = hors ? 9 : M.dose(Lo, minutes), ok = d <= 1, c = ok ? VERT : ROUGE;
  const vib = Math.sin(2 * Math.PI * 2.2 * t), xl = loin ? 372 : 188, hj = 176, rep = 52 + hj * 0.32, yj = 52 + hj - Math.min(1, d <= 1 ? d * 0.68 : 0.68 + 0.32 * Math.min(1, (d - 1) / 3)) * hj;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 600 ${352 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620 }} aria-label={`Léa, ${loin ? 'loin' : 'près'} des enceintes${bouchons ? ', avec des bouchons d’oreille' : ''}, pendant ${M.formatDuree(minutes)}. Niveau à son oreille : ${nbf(Lo)} décibels. ${ok ? 'La durée repère n’est pas dépassée.' : 'La durée repère est dépassée.'}`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#312e81"/><stop offset="1" stopColor="#6d28d9"/></linearGradient><clipPath id={`${id}k`}><rect x="0" y={-haut(etroit)} width="440" height={262 + haut(etroit)}/></clipPath></defs>
      <rect y={-haut(etroit)} width="600" height={352 + haut(etroit)} fill="#f8fafc"/>
      <g clipPath={`url(#${id}k)`}><rect y={-haut(etroit)} width="440" height={262 + haut(etroit)} fill={`url(#${id}f)`}/>
        {[[70, '#f59e0b'], [230, '#ec4899'], [390, '#22d3ee']].map(([x, k], i) => <path key={x} d={`M${x},${-haut(etroit)} L${x - 50 + 14 * Math.sin(t + i)},262 h100 Z`} fill={k} opacity={0.13 + 0.05 * Math.sin(2 * t + i * 2)}/>)}
        {[0, 1, 2, 3, 4].map(i => { const p = (t * 0.4 + i / 5) % 1; return <circle key={i} cx="60" cy="160" r={30 + p * 420} fill="none" stroke="#c4b5fd" strokeWidth={6 * (1 - p) + 1} opacity={0.7 * (1 - p)}/>; })}
        <rect y="232" width="440" height="30" fill="#1e1b4b"/><g transform="translate(14 72) scale(1)"><Enceinte x={0} y={0} vib={vib}/><Enceinte x={0} y={80} vib={-vib}/></g>
        {/* foule */}{[250, 296, 338, 430, 460].filter(x => Math.abs(x - xl) > 40).map((x, i) => <g key={x} transform={`translate(${x} ${214 + (i % 2) * 14 - 3 * Math.abs(Math.sin(5 * t + i))})`} fill="#1e1b4b" opacity="0.85"><circle r="15"/><path d="M-24,50 Q-24,14 0,14 Q24,14 24,50 Z"/></g>)}
      </g>
      {/* Léa, de profil : son oreille est bien visible */}
      <g style={{ transition: 'transform .6s ease', transform: `translate(${xl}px, 150px)` }}>
        <path d="M-40,112 Q-42,54 0,52 Q42,54 40,112 Z" fill="#0d9488" stroke="#134e4a" strokeWidth="2"/><rect x="-10" y="36" width="20" height="22" fill="#e9b893"/>
        <path d="M-30,2 Q-30,-34 2,-34 Q36,-34 36,4 Q38,40 26,56 L12,40 Q-24,44 -28,24 L-36,16 Z" fill="#7c2d12"/><path d="M-28,-2 Q-24,-24 -4,-22 Q10,-18 10,4 Q12,34 -6,40 Q-22,42 -26,28 L-28,22 L-35,17 L-28,8 Z" fill="#f3c9a5" stroke="#9a5b34" strokeWidth="1.5"/>
        <circle cx="-18" cy="6" r="2.6" fill={ENCRE}/><path d={ok ? 'M-24,26 Q-18,33 -10,28' : 'M-24,31 Q-18,25 -10,29'} fill="none" stroke="#b91c1c" strokeWidth="2.6" strokeLinecap="round"/>
        <path d="M6,2 Q18,-4 20,8 Q20,18 12,24 Q6,26 6,18 Z" fill="#f3c9a5" stroke="#9a5b34" strokeWidth="2"/><path d="M10,6 Q16,4 16,10 Q15,15 11,16" fill="none" stroke="#9a5b34" strokeWidth="1.6"/>
        {bouchons && <circle cx="11" cy="12" r="6.5" fill="#facc15" stroke="#854d0e" strokeWidth="2"/>}
      </g>
      <g style={{ transition: 'transform .6s ease', transform: `translate(${loin ? 334 : 214}px, 66px)` }}><rect x="-98" y="-40" width="196" height="52" rx="11" fill="#fff" stroke={c} strokeWidth="3"/><text y="-20" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GRIS}>à son oreille</text><text y="4" textAnchor="middle" fontSize="22" fontWeight="800" fill={c}>{nbf(Lo)}{NB}dB</text></g>
      <text x="42" y="54" textAnchor="middle" fontSize="16.5" fontWeight="800" fill="#fff">{L}{NB}dB</text>
      {/* jauge */}
      <text x="535" y="24" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={ENCRE}>exposition</text><text x="535" y="42" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={ENCRE}>du jour</text>
      <rect x="512" y="52" width="46" height={hj} rx="10" fill="#e2e8f0"/><clipPath id={`${id}j`}><rect x="512" y="52" width="46" height={hj} rx="10"/></clipPath><rect clipPath={`url(#${id}j)`} x="512" y={yj} width="46" height={228 - yj} fill={c} style={{ transition: 'y .5s, height .5s' }}/><rect x="512" y="52" width="46" height={hj} rx="10" fill="none" stroke={ENCRE} strokeWidth="2.4"/>
      <path d={`M504,${rep} H566`} stroke={ENCRE} strokeWidth="3" strokeDasharray="6 4"/><text x="475" y={rep + 5} textAnchor="middle" fontSize="16.5" fontWeight="800" fill={ENCRE} {...lisible}>repère</text>
      <text x="535" y="252" textAnchor="middle" fontSize="19" fontWeight="800" fill={c}>{hors ? 'danger' : M.formatDuree(minutes)}</text>
      {on && <g><Puce x={10} y={280} w={186} l={['S’éloigner', 'des enceintes']} actif={loin} f={on.loin} pulse={invite}/><Puce x={207} y={280} w={186} l={['Mettre des', 'bouchons']} actif={bouchons} f={on.bouchons}/>{on.pause && <Puce x={404} y={280} w={186} l={['Rester 1 h', 'de moins']} actif={court} f={on.pause}/>}{!on.pause && <text x="497" y="301" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={c}>{hors ? 'trop fort : aucune' : M.dureeRepere(Lo) === Infinity ? 'niveau sous' : 'durée repère :'}<tspan x="497" dy="22">{hors ? 'durée repère' : M.dureeRepere(Lo) === Infinity ? '85 dB' : M.formatDuree(Math.round(M.dureeRepere(Lo)))}</tspan></text>}</g>}
    </svg>);
}

// ══════════ 6. Le smartphone à la cantine ══════════
const POS = { porte: 236, milieu: 372, passe: 512 };
export function SceneCantine({ lieu, lus = {}, t, etroit, on, invite }) {
  const v = lieu ? M.LIEUX[lieu][1] : null, tr = 0.8 * Math.sin(5.1 * t) * Math.sin(1.7 * t);
  return (
    <svg viewBox={`0 ${-haut(etroit)} 600 ${326 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620 }} aria-label={`La cantine, avec trois endroits où mesurer. ${v ? `Le téléphone affiche environ ${v} décibels ${M.LIEUX[lieu][0]}.` : 'Le téléphone n’a encore rien mesuré.'}`}>
      <rect y={-haut(etroit)} width="600" height={326 + haut(etroit)} fill="#fef3c7"/><rect y="196" width="600" height="130" fill="#e7cfa0"/>
      {[214, 300, 386].map(x => <g key={x}><rect x={x} y="22" width="62" height="60" rx="4" fill="#bae6fd" stroke="#92400e" strokeWidth="3"/><path d={`M${x + 31},22 v60 M${x},52 h62`} stroke="#92400e" strokeWidth="2"/></g>)}
      <rect x="192" y="92" width="26" height="104" fill="#92400e"/><circle cx="212" cy="146" r="3" fill="#fde047"/>
      <rect x="468" y="96" width="126" height="100" rx="4" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><rect x="474" y="104" width="114" height="34" fill="#475569"/>{[486, 520, 554].map((x, k) => <ellipse key={x} cx={x + 8} cy="134" rx="13" ry="5" fill={['#f97316', '#84cc16', '#facc15'][k]}/>)}<rect x="462" y="138" width="136" height="9" fill="#94a3b8"/>
      {[[262, 224], [372, 216], [482, 230]].map(([x, y], k) => <g key={x}>{[-34, 0, 34].map((d, j) => <g key={d} transform={`translate(${x + d} ${y - 28 - 2.5 * Math.abs(Math.sin(4 * t + k + j * 2))})`}><circle r="11" fill={['#f3c9a5', '#c68a5e', '#8d5b3a'][(j + k) % 3]} stroke="#7c4a2d"/><path d="M-11,-2 Q-9,-13 1,-12 Q12,-11 11,0 Q3,-7 -11,-2 Z" fill={['#3f2a1d', '#111827', '#92400e'][(j + 2 * k) % 3]}/><path d="M-15,28 Q-15,12 0,12 Q15,12 15,28 Z" fill={['#0369a1', '#be123c', '#15803d', '#7c3aed'][(j + k) % 4]}/></g>)}<rect x={x - 56} y={y} width="112" height="11" rx="4" fill="#a16207" stroke="#713f12"/><path d={`M${x - 42},${y + 11} v26 M${x + 42},${y + 11} v26`} stroke="#713f12" strokeWidth="5"/></g>)}
      {/* téléphone */}
      <rect x="20" y="22" width="152" height="268" rx="22" fill="#0f172a"/><rect x="28" y="34" width="136" height="244" rx="12" fill="#f8fafc"/><rect x="72" y="27" width="48" height="5" rx="2.5" fill="#475569"/>
      <text x="96" y="60" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={ENCRE}>Sonomètre</text>
      {[['#86efac', -90, -10], ['#fde68a', -10, 30], ['#fca5a5', 30, 90]].map(([k, a, b]) => { const p = q => `${96 + 50 * Math.sin(q * Math.PI / 180)},${136 - 50 * Math.cos(q * Math.PI / 180)}`; return <path key={k} d={`M${p(a)} A50,50 0 0 1 ${p(b)}`} fill="none" stroke={k} strokeWidth="13"/>; })}
      {(() => { const a = v ? (v + 2 * tr - 60) / 60 * 180 - 90 : -90; return <path d="M96,136 V94" stroke={ENCRE} strokeWidth="4" strokeLinecap="round" transform={`rotate(${borner(a, -90, 90)} 96 136)`}/>; })()}<circle cx="96" cy="136" r="6" fill={ENCRE}/>
      <text x="96" y="186" textAnchor="middle" fontSize="32" fontWeight="800" fill={v ? BLEU : GRIS}>{v ? nbf(v + tr) : '--'}{NB}dB</text>
      {Array.from({ length: 17 }, (_, k) => { const h = v ? 4 + 20 * Math.abs(Math.sin(3 * t + k * 1.7) * Math.sin(1.3 * t + k)) : 3; return <rect key={k} x={36 + k * 7.2} y={236 - h} width="4.6" height={2 * h} rx="2" fill={BLEU} opacity="0.75"/>; })}
      {Object.keys(M.LIEUX).map(k => <g key={k} {...(on ? bouton(() => on(k), `Mesurer ${M.LIEUX[k][0]}`, lieu === k) : {})}>
        <circle cx={POS[k]} cy="286" r="40" fill="transparent"/>{invite && k === 'porte' && <circle cx={POS[k]} cy="284" r="28" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
        <circle cx={POS[k]} cy="284" r="19" fill={lieu === k ? ORANGE : '#fff'} stroke={ORANGE} strokeWidth="3.6"/>{lus[k] ? <text x={POS[k]} y="291" textAnchor="middle" fontSize="18" fontWeight="800" fill={lieu === k ? '#fff' : ORANGE}>{M.LIEUX[k][1]}</text> : <path d={`M${POS[k] - 7},284 h14 M${POS[k]},277 v14`} stroke={lieu === k ? '#fff' : ORANGE} strokeWidth="3.6"/>}
        <text x={POS[k]} y="320" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}>{M.LIEUX[k][0]}</text></g>)}
    </svg>);
}
export const StyleNiveau = () => <style>{`.ns3-bat { opacity: 0.45; } @media (prefers-reduced-motion: no-preference) { .ns3-bat { animation: ns3-b 1.4s ease-in-out infinite; } @keyframes ns3-b { 50% { opacity: 0.05; } } } .ns3-clic { cursor: pointer; outline: none; } .ns3-clic:focus-visible rect, .ns3-clic:focus-visible circle { stroke: #0f172a; stroke-width: 4; }`}</style>;
