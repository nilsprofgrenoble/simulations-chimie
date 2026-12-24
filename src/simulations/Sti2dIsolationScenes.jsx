// Scènes, cartes et schémas d'exercice de la simulation 476 « Isolation acoustique : réfléchir, absorber, transmettre » (Tle STI2D).
// Couleurs constantes : onde incidente bleue, réfléchie orange, absorbée rouge, transmise verte. Sonomètre et écoute : Sti2dSonCommun.jsx.
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { useEtroit } from "./exploAnim";
import { Sonometre } from "./Sti2dSonCommun";
import * as M from "./sti2dIsolationModele";

const { NB, nbf } = M;
export const BLEU = '#0369a1', ORANGE = '#c2410c', ROUGE = '#dc2626', VERT = '#15803d', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 60 : 0);                          // téléphone : place des boutons « agrandir » et « Replier »
const hautB = etroit => (etroit ? 88 : 0);                         // graphique des bandes : son titre d'axe est tout en haut
const suite = n => Array.from({ length: n }, (_, k) => k);

// ══════════ Matières : motifs partagés par toutes les coupes ══════════
function Motifs({ id }) {
  return (<>
    <pattern id={`${id}laine`} width="16" height="14" patternUnits="userSpaceOnUse"><rect width="16" height="14" fill="#fde68a"/><path d="M-2,4 q4,-5 8,0 t8,0 t8,0 M-4,11 q4,-5 8,0 t8,0 t8,0" fill="none" stroke="#b45309" strokeWidth="1.3" opacity="0.75"/></pattern>
    <pattern id={`${id}beton`} width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#a8a29e"/><circle cx="5" cy="6" r="2.6" fill="#78716c"/><circle cx="16" cy="4" r="1.6" fill="#e7e5e4"/><circle cx="13" cy="15" r="3" fill="#8a8580"/><circle cx="4" cy="17" r="1.5" fill="#e7e5e4"/><circle cx="20" cy="18" r="1.3" fill="#57534e"/></pattern>
    <pattern id={`${id}carreau`} width="80" height="46" patternUnits="userSpaceOnUse"><rect width="80" height="46" fill="#f1f5f9"/><path d="M0,45 H80" stroke="#94a3b8" strokeWidth="2"/></pattern>
    <pattern id={`${id}bois`} width="12" height="50" patternUnits="userSpaceOnUse"><rect width="12" height="50" fill="#d6a067"/><path d="M4,0 q-4,12 0,25 t0,25 M9,0 q3,12 0,25 t0,25" fill="none" stroke="#92400e" strokeWidth="1" opacity="0.6"/></pattern>
  </>);
}
const FOND = { plaque: () => '#e2e8f0', vide: () => '#f0f9ff', laine: id => `url(#${id}laine)`, carreau: id => `url(#${id}carreau)`, beton: id => `url(#${id}beton)`, bois: id => `url(#${id}bois)` };
// Coupe verticale d'une cloison centrée en x, entre y0 et y1, à px pixels par centimètre. Rails métalliques en haut et en bas du vide.
function Coupe({ id, cloison, x, y0, y1, px, onCavite, invite }) {
  const c = M.CLOISONS[cloison], total = c.couches.reduce((s, l) => s + l[1], 0) * px, dep = c.couches.map((_, i) => x - total / 2 + c.couches.slice(0, i).reduce((s, l) => s + l[1], 0) * px);
  const cav = c.couches.findIndex(l => l[0] === 'vide' || l[0] === 'laine'), xc = dep[cav], wc = cav >= 0 ? c.couches[cav][1] * px : 0;
  return (
    <g>
      {c.couches.map(([m, e], i) => <rect key={i} x={dep[i]} y={y0} width={e * px} height={y1 - y0} fill={FOND[m](id)} stroke="#475569" strokeWidth="1.2"/>)}
      {cav >= 0 && <g fill="none" stroke="#64748b" strokeWidth="3"><path d={`M${xc + 2},${y0 + 13} V${y0 + 2} H${xc + wc - 2} V${y0 + 13}`}/><path d={`M${xc + 2},${y1 - 13} V${y1 - 2} H${xc + wc - 2} V${y1 - 13}`}/></g>}
      {cav >= 0 && onCavite && <g role="button" tabIndex={0} data-cavite aria-label={c.couches[cav][0] === 'laine' ? 'Retirer la laine minérale de la cloison' : 'Remplir la cloison de laine minérale'} style={{ cursor: 'pointer', outline: 'none' }} className="fo-poignee"
        onClick={ev => { ev.stopPropagation(); onCavite(); }} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onCavite(); } }}>
        <rect x={xc - 14} y={y0} width={wc + 28} height={y1 - y0} fill="transparent"/>
        {invite && <circle cx={xc + wc / 2} cy={(y0 + y1) / 2} r="15" fill="#fb7185" opacity="0.5" className="fo-pulse"/>}
        <circle className="fo-anneau" cx={xc + wc / 2} cy={(y0 + y1) / 2} r="11" fill="#fff" stroke={ORANGE} strokeWidth="3"/><path d={`M${xc + wc / 2 - 5},${(y0 + y1) / 2} h10${c.couches[cav][0] === 'laine' ? '' : ' m-5,-5 v10'}`} stroke={ORANGE} strokeWidth="3"/>
      </g>}
    </g>);
}
// Mousse à pointes contre une paroi verticale (sens : 1 vers la droite, −1 vers la gauche)
function Mousse({ x, y0, y1, sens = 1, e = 15 }) {
  const n = Math.round((y1 - y0) / 13), p = (y1 - y0) / n;
  return <path d={`M${x},${y0} H${x + sens * e * 0.35} ${suite(n).map(k => `L${x + sens * e},${(y0 + p * (k + 0.5)).toFixed(1)} L${x + sens * e * 0.35},${(y0 + p * (k + 1)).toFixed(1)}`).join(' ')} H${x} Z`} fill="#475569" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round"/>;
}

// ══════════ 1. Les deux salles : la batterie, la cloison, la salle d'étude ══════════
function Batterie({ t, joue = true }) {
  const b = joue ? Math.max(0, Math.sin(2 * Math.PI * 2 * t)) : 0, g = joue ? Math.max(0, Math.sin(2 * Math.PI * 2 * t + Math.PI)) : 0, f = joue ? 1.2 * Math.sin(2 * Math.PI * 9 * t) : 0;
  const cym = (x, y, a) => <g><path d={`M${x},${y} V250 M${x},238 l-12,12 M${x},238 l12,12`} stroke="#64748b" strokeWidth="2.5" fill="none"/><ellipse cx={x} cy={y} rx="24" ry="4.5" fill="#facc15" stroke="#a16207" strokeWidth="1.4" transform={`rotate(${a} ${x} ${y})`}/></g>;
  const fut = (x, y, w, h, c) => <g><rect x={x} y={y} width={w} height={h} fill={c} stroke="#450a0a" strokeWidth="1.3"/><ellipse cx={x + w / 2} cy={y + h} rx={w / 2} ry="5" fill={c} stroke="#450a0a" strokeWidth="1.3"/><ellipse cx={x + w / 2} cy={y} rx={w / 2} ry="5" fill="#f8fafc" stroke="#475569" strokeWidth="1.6"/></g>;
  return (
    <g>
      {/* batteur */}
      <path d="M58,205 Q56,132 84,131 Q112,132 110,205 Z" fill="#1d4ed8"/>
      <g transform={`translate(0 ${joue ? 1.5 * Math.sin(2 * Math.PI * 2 * t) : 0})`}><circle cx="84" cy="112" r="15" fill="#f3c9a5" stroke="#7c4a2d"/><path d="M69,110 Q68,94 84,94 Q101,94 99,110 Q92,101 69,110 Z" fill="#3f2a1d"/><circle cx="79" cy="113" r="1.6" fill={ENCRE}/><circle cx="90" cy="113" r="1.6" fill={ENCRE}/><path d="M79,119 q5,4 11,0" fill="none" stroke="#7c2d12" strokeWidth="1.6"/></g>
      {cym(24, 142, -7 + 5 * b)}{cym(142, 146, 7 - 5 * g)}
      <g stroke="#64748b" strokeWidth="2.5"><path d="M30,200 L22,250 M46,200 L54,250 M126,235 V250 M150,235 V250"/></g>
      {fut(20, 184, 38, 17, '#b91c1c')}{fut(48, 163, 32, 22, '#b91c1c')}{fut(88, 163, 32, 22, '#b91c1c')}{fut(120, 196, 36, 36, '#b91c1c')}
      {/* grosse caisse */}
      <circle cx="84" cy="215" r="35" fill="#991b1b" stroke="#450a0a" strokeWidth="2"/><circle cx="84" cy="215" r={28 + f} fill="#f8fafc" stroke="#475569" strokeWidth="2"/><circle cx="84" cy="215" r="8" fill="#cbd5e1"/>
      {/* bras et baguettes */}
      <g strokeLinecap="round" fill="none"><path d={`M64,146 L46,${168 - 12 * b}`} stroke="#1d4ed8" strokeWidth="9"/><path d={`M104,146 L122,${168 - 12 * g}`} stroke="#1d4ed8" strokeWidth="9"/>
        <path d={`M46,${168 - 12 * b} L30,${182 - 34 * b}`} stroke="#a16207" strokeWidth="3.4"/><path d={`M122,${168 - 12 * g} L136,${192 - 36 * g}`} stroke="#a16207" strokeWidth="3.4"/><circle cx="46" cy={168 - 12 * b} r="5" stroke="none" fill="#f3c9a5"/><circle cx="122" cy={168 - 12 * g} r="5" stroke="none" fill="#f3c9a5"/></g>
    </g>);
}
function Eleve({ gene, x = 0 }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M462,250 V206 Q462,158 490,157 Q518,158 518,206 V250 Z" fill="#0f766e"/>
      <circle cx="490" cy="138" r="16" fill="#e7b48b" stroke="#7c4a2d"/><path d="M474,139 Q470,118 490,118 Q511,118 507,150 Q503,132 496,130 Q484,134 474,139 Z" fill="#7c2d12"/>
      <circle cx="483" cy="141" r="1.7" fill={ENCRE}/><circle cx="494" cy="141" r="1.7" fill={ENCRE}/>
      {gene ? <path d="M479,134 l7,3 M498,134 l-7,3 M484,150 q5,-5 10,0" fill="none" stroke={ENCRE} strokeWidth="1.8"/> : <path d="M484,147 q5,5 10,0" fill="none" stroke={ENCRE} strokeWidth="1.8"/>}
      {/* table, livre, lampe */}
      <rect x="412" y="204" width="122" height="8" rx="2" fill="#92400e"/><path d="M420,212 V250 M526,212 V250" stroke="#78350f" strokeWidth="6"/>
      <path d="M452,203 q14,-9 26,0 q12,-9 26,0 v-4 q-14,-9 -26,0 q-12,-9 -26,0 Z" fill="#fff" stroke="#475569" strokeWidth="1.3"/>
      <path d="M426,204 V176 L440,162" fill="none" stroke="#334155" strokeWidth="3.4"/><path d="M432,154 l16,14 l-20,8 Z" fill="#f59e0b" stroke="#92400e"/><rect x="417" y="200" width="18" height="4" fill="#334155"/>
      <path d="M470,176 Q458,190 466,200 M510,176 Q520,192 508,200" fill="none" stroke="#0f766e" strokeWidth="9" strokeLinecap="round"/>
    </g>);
}
// L1, L2 : valeurs affichées (null : « --,- ») ; ondes : liste parmi 'i', 'r', 't' ; mousse : panneaux absorbants dans le local ; sono : sonomètres visibles ; onCavite : cloison à toucher
export function SceneLocaux({ cloison = 'vide', L1 = M.L1, L2 = null, t, etroit, mousse = false, ondes = ['i', 'r', 't'], sono = true, gene, onCavite, invite, svgRef, maxWidth = 560 }) {
  const id = useId().replace(/:/g, ''), c = M.CLOISONS[cloison], px = 3.8, X = 280, demi = c.e * px / 2, xg = X - demi, xd = X + demi, yS = 250, reel = L2 ?? M.L1 - c.R;
  const S = [84, 205], v = 130, periode = 0.7, rMax = 520, fronts = suite(Math.ceil(rMax / (v * periode))).map(k => (t * v + k * v * periode) % rMax);
  const lit = (L, k) => (L === null || L === undefined ? '--,-' : nbf(L + 0.15 * Math.sin(8 * t + k) * Math.sin(2.3 * t), 1));
  const forceT = Math.max(0.06, Math.min(0.9, (reel - 32) / 32)), forceR = mousse ? 0.16 : 0.75, xm = mousse ? xg - 15 : xg;
  const arcs = (cx, coul, force, ep) => fronts.map((r, k) => r > 38 && <circle key={k} cx={cx} cy={S[1]} r={r} fill="none" stroke={coul} strokeWidth={ep} opacity={force * Math.max(0, 1 - r / rMax)}/>);
  return (
    <svg ref={svgRef} viewBox={`0 ${-haut(etroit)} 560 ${290 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }}
      aria-label={`Deux salles voisines en coupe : à gauche une batterie jouée dans le local de répétition${mousse ? ', aux murs couverts de mousse' : ''}, à droite un élève dans la salle d’étude. Cloison : ${c.nom.toLowerCase()}.${sono ? ` Sonomètres : ${L1 === null ? 'valeur cachée' : `${nbf(L1, 0)} décibels`} à gauche, ${L2 === null ? 'valeur à trouver' : `${nbf(L2, 0)} décibels`} à droite.` : ''}`}>
      <defs><Motifs id={id}/><clipPath id={`${id}g`}><rect x="12" y="26" width={xm - 12} height={yS - 26}/></clipPath><clipPath id={`${id}d`}><rect x={xd} y="26" width={548 - xd} height={yS - 26}/></clipPath></defs>
      <rect y={-haut(etroit)} width="560" height={290 + haut(etroit)} fill="#cbd5e1"/>
      <rect x="12" y="26" width={xg - 12} height={yS - 26} fill="#fff7ed"/><rect x={xd} y="26" width={548 - xd} height={yS - 26} fill="#f0fdfa"/>
      <rect y="14" width="560" height="12" fill={`url(#${id}beton)`} stroke="#57534e"/><rect y={yS} width="560" height="12" fill={`url(#${id}beton)`} stroke="#57534e"/>
      <rect y="26" width="12" height={yS - 26} fill={`url(#${id}beton)`} stroke="#57534e"/><rect x="548" y="26" width="12" height={yS - 26} fill={`url(#${id}beton)`} stroke="#57534e"/>
      {/* fenêtre et étagère */}
      <g><rect x={xd + 66} y="40" width="44" height="34" fill="#bae6fd" stroke="#64748b" strokeWidth="3"/><path d={`M${xd + 88},40 V74`} stroke="#64748b" strokeWidth="2.4"/><path d="M420,96 H536" stroke="#92400e" strokeWidth="5"/>{[[426, '#1d4ed8', 34], [438, '#b91c1c', 40], [449, '#15803d', 30], [462, '#a16207', 38], [474, '#6d28d9', 33], [500, '#0f766e', 36], [512, '#be123c', 30]].map(([x, k, h]) => <rect key={x} x={x} y={93 - h} width="10" height={h} fill={k} opacity="0.75"/>)}</g>
      {/* ondes : les fronts réfléchis semblent venir du symétrique de la batterie par rapport à la cloison */}
      <g clipPath={`url(#${id}g)`}>{ondes.includes('r') && arcs(2 * xg - S[0], ORANGE, forceR, 3)}{ondes.includes('i') && arcs(S[0], BLEU, 0.9, 3.4)}</g>
      <g clipPath={`url(#${id}d)`}>{ondes.includes('t') && arcs(S[0], VERT, forceT, 1.2 + 2.4 * forceT)}</g>
      {mousse && <><Mousse x={12} y0={28} y1={yS - 2}/><Mousse x={xg} y0={28} y1={yS - 2} sens={-1}/></>}
      <Coupe id={id} cloison={cloison} x={X} y0={26} y1={yS} px={px} onCavite={onCavite} invite={invite}/>
      <Batterie t={t}/><Eleve gene={gene ?? reel > M.OBJECTIF} x={6}/>
      {sono && <><g transform="translate(166 92) scale(0.83)"><Sonometre texte={lit(L1, 0)} unite="dB"/></g><g transform={`translate(${xd + 10} 92) scale(0.83)`}><Sonometre texte={lit(L2, 2)} unite="dB"/></g></>}
      <g fontSize="16" fontWeight="800" fill={ENCRE}><text x="126" y="281" textAnchor="middle">local de répétition</text><text x="280" y="281" textAnchor="middle">cloison</text><text x="432" y="281" textAnchor="middle">salle d’étude</text></g>
      {sono && <g fontSize="21" fontWeight="800" textAnchor="middle" {...lisible}><text x="204" y="86" fill={BLEU}>L₁</text><text x={xd + 48} y="86" fill={VERT}>L₂</text></g>}
    </svg>);
}

// ══════════ 2. L'onde sur la paroi : trois parts ══════════
// Train d'onde sinusoïdal le long d'un segment, avec flèche. amp : amplitude (px) ; fin : amplitude relative à l'arrivée
function Train({ x1, y1, x2, y2, amp, fin = 1, coul, t, ep = 3, fleche = true }) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, n = Math.round(L / 2), Lf = fleche ? L - 13 : L;
  const pts = suite(n + 1).map(k => { const s = k / n * Lf, a = amp * (1 + (fin - 1) * s / L) * Math.min(1, s / 12, (Lf - s) / 12), w = a * Math.sin(2 * Math.PI * (s / 26 - 1.1 * t)); return `${(x1 + ux * s - uy * w).toFixed(1)},${(y1 + uy * s + ux * w).toFixed(1)}`; }).join(' ');
  return (<g>
    <polyline points={pts} fill="none" stroke={coul} strokeWidth={ep} strokeLinejoin="round" strokeLinecap="round"/>
    {fleche && <path d={`M${x2},${y2} L${x2 - ux * 15 - uy * 8},${y2 - uy * 15 + ux * 8} L${x2 - ux * 15 + uy * 8},${y2 - uy * 15 - ux * 8} z`} fill={coul}/>}
  </g>);
}
// noms : { i, r, a, t } texte de chaque étiquette ('' : aucune) ; paroi : 'laine' | 'bois' | 'verre'
export function SceneParoi({ noms = {}, t, etroit, paroi = 'laine', milieux = ['local de répétition', 'salle d’étude'], mono = false, maxWidth = 540 }) {
  const id = useId().replace(/:/g, ''), w = paroi === 'laine' ? 104 : paroi === 'verre' ? 92 : 86, xg = 270 - w / 2, xd = 270 + w / 2, H = 270, P = [xg, 132];
  const c = mono ? { i: ENCRE, r: ENCRE, a: ENCRE, t: ENCRE } : { i: BLEU, r: ORANGE, a: ROUGE, t: VERT };
  const eti = (x, y, k, anc) => noms[k] && <text x={x} y={y} textAnchor={anc} fontSize="19" fontWeight="800" fill={c[k]} {...lisible}>{noms[k]}</text>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Une onde sonore arrive sur une paroi vue en coupe. Trois ondes en repartent : l’une revient vers la gauche, l’une s’éteint dans la paroi, la dernière sort à droite. Étiquettes : ${['i', 'r', 'a', 't'].map(k => noms[k]).filter(Boolean).join(', ') || 'aucune'}.`}>
      <defs><Motifs id={id}/><linearGradient id={`${id}v`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a5f3fc"/><stop offset="1" stopColor="#e0f2fe"/></linearGradient></defs>
      <rect y={-haut(etroit)} width={xg} height={H + haut(etroit)} fill="#fff7ed"/><rect x={xd} y={-haut(etroit)} width={540 - xd} height={H + haut(etroit)} fill="#f0fdfa"/>
      {paroi === 'laine' && <><rect x={xg} y="8" width="20" height="228" fill="#e2e8f0" stroke="#475569"/><rect x={xg + 20} y="8" width={w - 40} height="228" fill={`url(#${id}laine)`} stroke="#475569"/><rect x={xd - 20} y="8" width="20" height="228" fill="#e2e8f0" stroke="#475569"/></>}
      {paroi === 'bois' && <rect x={xg} y="8" width={w} height="228" fill={`url(#${id}bois)`} stroke="#78350f" strokeWidth="1.6"/>}
      {paroi === 'verre' && <><rect x={xg} y="8" width="20" height="228" fill={`url(#${id}v)`} stroke="#0e7490" strokeWidth="1.6"/><rect x={xg + 20} y="8" width={w - 40} height="228" fill="#fff" stroke="#94a3b8"/><rect x={xd - 20} y="8" width="20" height="228" fill={`url(#${id}v)`} stroke="#0e7490" strokeWidth="1.6"/><rect x={xg + 20} y="222" width={w - 40} height="14" fill="#475569"/><rect x={xg + 20} y="8" width={w - 40} height="14" fill="#475569"/></>}
      {/* halo : la paroi s'échauffe de façon infime */}
      {!mono && <ellipse cx={270} cy={150} rx={w / 2 - 4} ry="34" fill={ROUGE} opacity={0.1 + 0.07 * Math.sin(3 * t)}/>}
      <rect x={xg + 3} y="126" width={w - 6} height="50" rx="8" fill="#fff" opacity="0.62"/>
      <Train x1={22} y1={44} x2={P[0] - 2} y2={P[1] - 2} amp={13} coul={c.i} t={t} ep={3.6}/>
      <Train x1={P[0] - 4} y1={P[1] + 8} x2={28} y2={216} amp={10.5} coul={c.r} t={t} ep={3.4}/>
      <Train x1={xg + 6} y1={P[1] + 6} x2={xd - 8} y2={P[1] + 6 + (w - 14) * 0.42} amp={9} fin={0.15} coul={c.a} t={t} ep={3}/>
      <Train x1={xd + 6} y1={P[1] + 6 + w * 0.42} x2={514} y2={P[1] + 6 + w * 0.42 + (508 - xd) * 0.2} amp={4} coul={c.t} t={t} ep={2.6}/>
      {eti(66, 34, 'i', 'start')}{eti(118, 216, 'r', 'start')}{eti(270, 112, 'a', 'middle')}{eti(xd + 24, 132, 't', 'start')}
      <g fontSize="19" fontWeight="700" fill={GRIS}><text x={xg / 2} y="258" textAnchor="middle">{milieux[0]}</text><text x="270" y="258" textAnchor="middle">paroi</text><text x={(xd + 540) / 2} y="258" textAnchor="middle">{milieux[1]}</text></g>
    </svg>);
}
// Barre des trois parts, en % de l'intensité incidente ; val : { r, a, t } avec null pour une part à trouver
export function BarreParts({ val, etroit, maxWidth = 540 }) {
  const p = [['r', 'réfléchie', ORANGE, 0, 300], ['a', 'absorbée', ROUGE, 300, 120], ['t', 'transmise', VERT, 420, 90]];
  return (
    <svg viewBox="0 0 540 104" role="img" style={{ ...SVG, maxWidth, background: '#fff' }} data-etroit={etroit ? 1 : undefined} aria-label={`Partage de l’intensité incidente, 100 % : ${p.map(([k, n]) => `${n} ${val[k] === null ? 'à trouver' : `${nbf(val[k], 0)} %`}`).join(', ')}. Schéma sans échelle.`}>
      <text x="15" y="20" fontSize="15.5" fontWeight="800" fill={BLEU}>intensité incidente : 100{NB}%</text><text x="525" y="20" textAnchor="end" fontSize="15" fill={GRIS}>largeurs sans échelle</text>
      {p.map(([k, n, c, x, w]) => <g key={k}><rect x={15 + x} y="30" width={w} height="36" fill={c} opacity="0.18"/><rect x={15 + x} y="30" width={w} height="36" fill="none" stroke={c} strokeWidth="2.2"/><text x={15 + x + w / 2} y="54" textAnchor="middle" fontSize="18" fontWeight="800" fill={c}>{val[k] === null ? '?' : `${nbf(val[k], 0)}${NB}%`}</text><text x={15 + x + w / 2} y="87" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={c}>{n}</text></g>)}
    </svg>);
}

// ══════════ 3. Niveaux de part et d'autre, bande par bande ══════════
// avant, apres : niveaux (dB) dans les six bandes ; apres null : pas encore montré ; R : affaiblissements écrits sous l'axe
export function Bandes({ avant, apres = null, R = null, etroit, maxWidth = 560 }) {
  const h = etroit ? 200 : 210, x0 = 48, x1 = 528, y0 = 58, y1 = y0 + h, pas = (x1 - x0) / 6, Y = L => y1 - L / 90 * h, X = i => x0 + pas * (i + 0.5);
  return (
    <svg viewBox={`0 ${-hautB(etroit)} 540 ${y1 + (R ? 68 : 44) + hautB(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Niveau sonore par bande de fréquences. ${M.BANDES.map((f, i) => `${f} hertz : ${nbf(avant[i], 0)} décibels dans le local${apres ? `, ${nbf(apres[i], 0)} chez le voisin` : ''}`).join(' ; ')}.`}>
      <rect x={x0} y={y0} width={x1 - x0} height={h} fill="#fff"/>
      {suite(19).map(k => 5 * k).map(L => <g key={L}><path d={`M${x0},${Y(L)} H${x1}`} stroke={L % 10 ? '#e2e8f0' : '#94a3b8'}/>{L % 20 === 0 && <text x={x0 - 7} y={Y(L) + 5} textAnchor="end" fontSize={etroit ? 19 : 15} fill={ENCRE}>{L}</text>}</g>)}
      {M.BANDES.map((f, i) => <g key={f}>
        <rect x={X(i) - 31} y={Y(avant[i])} width="28" height={y1 - Y(avant[i])} fill={BLEU} opacity="0.85"/>
        {apres && <rect x={X(i) + 3} y={Y(apres[i])} width="28" height={y1 - Y(apres[i])} fill={VERT}/>}
        <text x={X(i) - 17} y={Y(avant[i]) - 5} textAnchor="middle" fontSize={etroit ? 19 : 15} fontWeight="800" fill={BLEU} {...lisible}>{nbf(avant[i], 0)}</text>
        {apres && <text x={X(i) + 18} y={Y(apres[i]) - 5} textAnchor="middle" fontSize={etroit ? 19 : 15} fontWeight="800" fill={VERT} {...lisible}>{nbf(apres[i], 0)}</text>}
        <text x={X(i)} y={y1 + 18} textAnchor="middle" fontSize={etroit ? 19 : 15} fill={ENCRE}>{f}</text>
        {R && <text x={X(i)} y={y1 + 61} textAnchor="middle" fontSize={etroit ? 19 : 15} fontWeight="800" fill={ORANGE}>{nbf(R[i], 1)}</text>}
      </g>)}
      <path d={`M${x0},${y0} V${y1} H${x1}`} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
      <text x="8" y="20" fontSize={etroit ? 19 : 15} fontWeight="800" fill={ENCRE}>niveau sonore (dB)</text>
      <g fontSize={etroit ? 19 : 15} fontWeight="800"><rect x="8" y="30" width="13" height="13" fill={BLEU}/><text x="27" y="42" fill={BLEU}>dans le local</text>{apres && <><rect x="142" y="30" width="13" height="13" fill={VERT}/><text x="161" y="42" fill={VERT}>chez le voisin</text></>}</g>
      <text x={x1} y={y1 + 38} textAnchor="end" fontSize={etroit ? 19 : 15} fontWeight="800" fill={ENCRE}>fréquence f (Hz)</text>{R && <text x="8" y={y1 + 40} fontSize={etroit ? 19 : 15} fontWeight="800" fill={ORANGE}>affaiblissement R (dB)</text>}
    </svg>);
}

// ══════════ 4. La réverbération : un claquement entre deux murs ══════════
const TRAJET = 1.1;                                                  // durée d'une traversée à l'écran (s), ralentie
// L'impulsion part de la droite du musicien, va d'un mur à l'autre et recommence après nMax réflexions
export function SceneEcho({ surface = 'beton', t, etroit, valeurs = true, nMax = 6, maxWidth = 540 }) {
  const id = useId().replace(/:/g, ''), al = M.SURFACES[surface].alpha, epais = surface === 'mousse' ? 22 : surface === 'velours' ? 15 : surface === 'moquette' ? 9 : 4;
  const cyc = (t / TRAJET) % (nMax + 1), n = Math.floor(cyc), p = cyc - n, xa = 24 + epais, xb = 516 - epais, versD = n % 2 === 0, x = versD ? xa + p * (xb - xa) : xb - p * (xb - xa), L = M.niveauApres(95, al, n), force = Math.max(0.05, (L - 25) / 70);
  const habit = (xm, s) => surface === 'mousse' ? <Mousse x={xm} y0={26} y1={186} sens={s} e={22}/>
    : surface === 'velours' ? <path d={`M${xm},26 H${xm + s * 8} ${suite(8).map(k => `q${s * (k % 2 ? -7 : 7)},10 0,20`).join(' ')} H${xm} Z`} fill="#9d174d" stroke="#500724" strokeWidth="1.4"/>
      : <rect x={s > 0 ? xm : xm - epais} y="26" width={epais} height="160" fill={surface === 'moquette' ? '#7c3aed' : surface === 'platre' ? '#fff' : '#d6d3d1'} stroke="#475569"/>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${226 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} aria-label={`Un claquement de mains entre deux murs couverts de : ${M.SURFACES[surface].nom}. Après chaque réflexion, le son perd ${nbf(M.perteReflexion(al), 1)} décibels.`}>
      <defs><Motifs id={id}/></defs>
      <rect y={-haut(etroit)} width="540" height={226 + haut(etroit)} fill="#cbd5e1"/><rect x="24" y="26" width="492" height="160" fill="#fff7ed"/>
      <rect y="14" width="540" height="12" fill={`url(#${id}beton)`} stroke="#57534e"/><rect y="186" width="540" height="12" fill={`url(#${id}beton)`} stroke="#57534e"/><rect y="26" width="24" height="160" fill={`url(#${id}beton)`} stroke="#57534e"/><rect x="516" y="26" width="24" height="160" fill={`url(#${id}beton)`} stroke="#57534e"/>
      {habit(24, 1)}{habit(516, -1)}
      {/* musicienne qui claque des mains au début du trajet */}
      <g><path d="M252,186 L258,142 M288,186 L282,142" stroke="#1e3a8a" strokeWidth="11"/><path d="M250,148 Q250,98 270,97 Q290,98 290,148 Z" fill="#be185d"/><circle cx="270" cy="80" r="14" fill="#c98d62" stroke="#5b3420"/><path d="M256,82 Q252,62 270,63 Q289,62 284,84 Q280,72 270,72 Q260,72 256,82 Z" fill="#1c1917"/><circle cx="265" cy="82" r="1.5" fill={ENCRE}/><circle cx="275" cy="82" r="1.5" fill={ENCRE}/>
        {(() => { const e = n === 0 && p < 0.25 ? 1 : 6; return <g stroke="#be185d" strokeWidth="8" strokeLinecap="round" fill="none"><path d={`M254,108 Q242,128 ${268 - e},122 M286,108 Q298,128 ${272 + e},122`}/></g>; })()}</g>
      {/* impulsion : trois fronts serrés */}
      {[0, 9, 18].map((d, k) => { const xx = x - (versD ? d : -d); return xx > xa && xx < xb && <path key={d} d={`M${xx},36 Q${xx + (versD ? 9 : -9)},106 ${xx},178`} fill="none" stroke={n ? ORANGE : BLEU} strokeWidth={4.5 - k} opacity={force * (1 - 0.25 * k)}/>; })}
      <g fontSize="16" fontWeight="800"><text x="16" y="217" fill={ENCRE}>{n} réflexion{n > 1 ? 's' : ''}</text>{valeurs && <text x="524" y="217" textAnchor="end" fill={n ? ORANGE : BLEU}>niveau du son : {nbf(L, 0)}{NB}dB</text>}</g>
    </svg>);
}
// Niveau selon le nombre de réflexions ; liste : [[surface, couleur]]
export function GrapheEcho({ liste, etroit, maxWidth = 540 }) {
  const h = etroit ? 190 : 170, x0 = 48, x1 = 524, y0 = 50, y1 = y0 + h, X = n => x0 + 12 + n * (x1 - x0 - 24) / 8, Y = L => y1 - L / 100 * h;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${y1 + 44 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Niveau du son selon le nombre de réflexions, pour : ${liste.map(l => M.SURFACES[l[0]].nom).join(' et ')}.`}>
      <rect x={x0} y={y0} width={x1 - x0} height={h} fill="#fff"/>
      {suite(11).map(k => 10 * k).map(L => <g key={L}><path d={`M${x0},${Y(L)} H${x1}`} stroke={L % 20 ? '#e2e8f0' : '#94a3b8'}/>{L % 20 === 0 && <text x={x0 - 7} y={Y(L) + 5} textAnchor="end" fontSize="15" fill={ENCRE}>{L}</text>}</g>)}
      {suite(9).map(n => <g key={n}><path d={`M${X(n)},${y0} V${y1}`} stroke="#e2e8f0"/><text x={X(n)} y={y1 + 18} textAnchor="middle" fontSize="15" fill={ENCRE}>{n}</text></g>)}
      {liste.map(([s, c]) => { const pts = suite(9).map(n => [X(n), Y(M.niveauApres(95, M.SURFACES[s].alpha, n))]); return <g key={s}><polyline points={pts.map(p => p.join()).join(' ')} fill="none" stroke={c} strokeWidth="2.4" strokeDasharray="5 4"/>{pts.map(([x, y], n) => <circle key={n} cx={x} cy={y} r="5" fill={c} stroke="#fff" strokeWidth="1.5"/>)}</g>; })}
      <path d={`M${x0},${y0} V${y1} H${x1}`} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
      <text x="8" y="18" fontSize="15" fontWeight="800" fill={ENCRE}>niveau du son (dB)</text>
      {liste.map(([s, c], k) => <g key={s}><circle cx={16 + 190 * k} cy="35" r="5" fill={c}/><text x={27 + 190 * k} y="40" fontSize="15" fontWeight="800" fill={c}>{M.SURFACES[s].nom}</text></g>)}
      <text x={x1} y={y1 + 38} textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>nombre de réflexions</text>
    </svg>);
}

// ══════════ Tableaux « comme au bac » ══════════
const cel = { padding: '5px 6px', borderBottom: '1px solid #e2e8f0', textAlign: 'right', whiteSpace: 'nowrap' }, tet = { ...cel, borderBottom: '2px solid #94a3b8', fontWeight: 800, whiteSpace: 'normal', verticalAlign: 'bottom' };
export const TableCloisons = ({ surligne }) => (
  <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 520, fontSize: 14, color: KIT.txt, margin: '8px 0' }}>
    <thead><tr><th style={{ ...tet, textAlign: 'left' }}>Cloison</th><th style={tet}>Épaisseur (cm)</th><th style={tet}>Masse (kg par m²)</th><th style={tet}>R (dB)</th></tr></thead>
    <tbody>{M.TABLEAU.map(k => { const c = M.CLOISONS[k]; return <tr key={k} style={{ background: k === surligne ? '#dcfce7' : undefined }}><td style={{ ...cel, textAlign: 'left', whiteSpace: 'normal' }}>{c.nom}</td><td style={cel}>{nbf(c.e, c.e % 1 ? 1 : 0)}</td><td style={cel}>{c.m}</td><td style={{ ...cel, fontWeight: 800 }}>{c.R}</td></tr>; })}</tbody>
  </table>);
export const TableAlpha = () => (
  <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 360, fontSize: 14, color: KIT.txt, margin: '8px 0' }}>
    <thead><tr><th style={{ ...tet, textAlign: 'left' }}>Surface</th><th style={tet}>α à 1000{NB}Hz</th></tr></thead>
    <tbody>{Object.values(M.SURFACES).map(s => <tr key={s.nom}><td style={{ ...cel, textAlign: 'left' }}>{s.nom}</td><td style={{ ...cel, fontWeight: 800 }}>{nbf(s.alpha, 2)}</td></tr>)}</tbody>
  </table>);

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, children }) => { const id = useId().replace(/:/g, ''); return <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}><defs><Motifs id={id}/></defs>{children(id)}</svg>; };
const txt = (x, y, t, c = ENCRE, s = 14, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const fl = (x1, y1, x2, y2, c, ep = 3) => { const L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L; return <g><path d={`M${x1},${y1} L${x2 - 8 * u},${y2 - 8 * v}`} stroke={c} strokeWidth={ep}/><path d={`M${x2},${y2} L${x2 - 11 * u - 6 * v},${y2 - 11 * v + 6 * u} L${x2 - 11 * u + 6 * v},${y2 - 11 * v - 6 * u} z`} fill={c}/></g>; };
export const SvgCarteParts = () => (
  <Carte label="Sur une paroi, l’onde incidente se partage en trois : une onde réfléchie, une part absorbée dans la paroi, une onde transmise de l’autre côté." h={136}>{id => <>
    <rect x="126" y="8" width="48" height="116" fill={`url(#${id}laine)`} stroke="#475569"/>
    {fl(16, 32, 122, 62, BLEU, 5)}{fl(120, 74, 20, 104, ORANGE, 4)}{fl(178, 74, 282, 100, VERT, 2.4)}{fl(130, 68, 164, 78, ROUGE, 3.4)}
    {txt(62, 24, 'incidente', BLEU)}{txt(62, 124, 'réfléchie', ORANGE)}{txt(150, 56, 'absorbée', ROUGE, 13)}{txt(238, 68, 'transmise', VERT)}
  </>}</Carte>);
export const SvgCarteR = () => (
  <Carte label="L’affaiblissement R d’une cloison est la différence entre le niveau du côté de la source, L1, et le niveau de l’autre côté, L2." h={92}>{id => <>
    <rect x="132" y="6" width="36" height="80" fill={`url(#${id}laine)`} stroke="#475569"/>{txt(62, 40, 'L₁', BLEU, 26)}{txt(62, 66, 'côté source', GRIS, 13)}{txt(238, 40, 'L₂', VERT, 20)}{txt(238, 66, 'côté voisin', GRIS, 13)}{txt(150, 52, 'R', ORANGE, 24)}
  </>}</Carte>);
export const SvgCarteIsoler = () => (
  <Carte label="Deux façons d’isoler : une paroi lourde, comme le béton, ou deux parois légères séparées par de la laine minérale." h={126}>{id => <>
    <rect x="42" y="8" width="62" height="76" fill={`url(#${id}beton)`} stroke="#475569"/><rect x="186" y="8" width="14" height="76" fill="#e2e8f0" stroke="#475569"/><rect x="200" y="8" width="40" height="76" fill={`url(#${id}laine)`} stroke="#475569"/><rect x="240" y="8" width="14" height="76" fill="#e2e8f0" stroke="#475569"/>
    {txt(73, 102, 'paroi lourde')}{txt(150, 50, 'ou', GRIS)}{txt(220, 102, 'double paroi')}{txt(220, 119, '+ laine', '#b45309')}
  </>}</Carte>);
export const SvgCarteGraves = () => (
  <Carte label="Derrière une cloison légère, il reste surtout les sons graves." h={118}>{() => <>
    {[[60, 74, 58], [150, 74, 26], [240, 74, 20]].map(([x, a, b]) => <g key={x}><rect x={x - 26} y={92 - a} width="22" height={a} fill={BLEU}/><rect x={x + 4} y={92 - b} width="22" height={b} fill={VERT}/></g>)}
    <path d="M16,92 H290" stroke={ENCRE} strokeWidth="1.8"/>{txt(60, 110, 'graves')}{txt(150, 110, 'médiums')}{txt(240, 110, 'aigus')}{txt(198, 14, 'avant', BLEU, 13, 'end')}{txt(262, 66, 'après', VERT, 13)}
  </>}</Carte>);
export const SvgCarteDeux = () => (
  <Carte label="Absorber : une mousse réduit le son renvoyé dans la pièce. Isoler : une cloison réduit le son transmis chez le voisin." h={132}>{() => <>
    <rect x="102" y="26" width="16" height="74" fill="#cbd5e1" stroke="#475569"/><Mousse x={102} y0={27} y1={99} sens={-1} e={14}/>{fl(12, 46, 84, 58, BLEU, 5)}{fl(82, 70, 22, 84, ORANGE, 1.8)}
    <rect x="216" y="26" width="26" height="74" fill="#a8a29e" stroke="#475569"/>{fl(164, 46, 212, 58, BLEU, 5)}{fl(210, 70, 166, 84, ORANGE, 4)}{fl(246, 66, 288, 76, VERT, 1.6)}
    {txt(64, 17, 'ABSORBER', ORANGE)}{txt(226, 17, 'ISOLER', VERT)}{txt(64, 122, 'moins d’écho ici', ENCRE, 13)}{txt(226, 122, 'moins de bruit à côté', ENCRE, 13)}
  </>}</Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type: 'sti2Iso', vue: 'vitrage' | 'panneau' | 'bandes' | 'facade', titre }
function Panneau() {
  return (
    <svg viewBox="0 0 360 226" role="img" aria-label="Fiche technique d’un panneau mural : épaisseur 50 millimètres ; coefficient d’absorption à 1000 hertz 0,85 ; masse 2,1 kilogrammes par mètre carré ; affaiblissement non mesuré ; réaction au feu classe B ; coloris gris." style={{ width: '100%', maxWidth: 390, display: 'block', margin: '0 auto' }}>
      <rect x="4" y="4" width="352" height="218" rx="12" fill="#fff" stroke="#64748b" strokeWidth="2"/>
      <rect x="22" y="50" width="78" height="126" fill="#e2e8f0" stroke="#475569"/><Mousse x={100} y0={51} y1={175} sens={1} e={24}/><text x="70" y="198" textAnchor="middle" fontSize="15" fill={GRIS}>vue en coupe</text>
      <g fontSize="15" fill={ENCRE}><text x="22" y="34" fontWeight="800" fontSize="16">PANNEAU MURAL « CALME »</text><text x="140" y="68">épaisseur : 50 mm</text><text x="140" y="95">absorption (1000 Hz) :</text><text x="140" y="115" fontWeight="800">α = 0,85</text><text x="140" y="142">masse : 2,1 kg par m²</text><text x="140" y="169">affaiblissement :</text><text x="140" y="189">non mesuré</text><text x="140" y="211">feu : classe B</text></g>
    </svg>);
}
function Facade() {
  return (
    <svg viewBox="0 0 360 206" role="img" aria-label="Coupe d’une chambre au bord d’une rue : mur en béton, affaiblissement 55 décibels, et fenêtre, affaiblissement 30 décibels." style={{ width: '100%', maxWidth: 390, display: 'block', margin: '0 auto' }}>
      <rect width="360" height="206" rx="12" fill="#e0f2fe"/><rect x="196" y="10" width="154" height="168" fill="#fff7ed"/><rect y="178" width="360" height="28" fill="#94a3b8"/>
      <rect x="172" y="10" width="24" height="168" fill="#a8a29e" stroke="#57534e"/><rect x="176" y="60" width="16" height="62" fill="#a5f3fc" stroke="#0e7490" strokeWidth="2"/>
      {/* autobus */}
      <rect x="14" y="106" width="118" height="58" rx="9" fill="#15803d" stroke="#14532d" strokeWidth="2"/>{[22, 48, 74, 100].map(x => <rect key={x} x={x} y="114" width="22" height="20" rx="3" fill="#e0f2fe"/>)}{[42, 104].map(x => <g key={x}><circle cx={x} cy="166" r="12" fill="#1f2937"/><circle cx={x} cy="166" r="5" fill="#cbd5e1"/></g>)}
      {/* lit */}
      <path d="M232,178 V140 M340,178 V126" stroke="#78350f" strokeWidth="6"/><rect x="232" y="146" width="108" height="18" rx="4" fill="#60a5fa"/><rect x="306" y="136" width="30" height="12" rx="5" fill="#fff" stroke="#94a3b8"/>
      <g fontSize="15" fontWeight="800" fill={ENCRE}><text x="164" y="34" textAnchor="end">mur : R = 55 dB</text><text x="164" y="86" textAnchor="end">fenêtre : R = 30 dB</text><text x="70" y="198" textAnchor="middle">rue</text><text x="284" y="198" textAnchor="middle">chambre</text></g>
    </svg>);
}
export function SchemaSti2Iso({ titre, vue }) {
  const ref = useRef(null), etroit = useEtroit(ref, 400);
  return (
    <figure ref={ref} style={{ margin: 0 }}>
      {vue === 'panneau' ? <Panneau/> : vue === 'facade' ? <Facade/> : vue === 'bandes' ? <Bandes avant={[80, 76, 74, 72, 70, 66]} etroit={etroit} maxWidth={440}/>
        : <SceneParoi t={0} mono paroi="verre" milieux={['rue', 'chambre']} etroit={etroit} noms={{ i: 'onde incidente', r: 'A', a: 'B', t: 'C' }} maxWidth={440}/>}
      {titre && <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong></figcaption>}
    </figure>);
}
