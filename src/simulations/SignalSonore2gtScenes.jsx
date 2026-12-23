// Scènes de la simulation 190 « Signal sonore : période, fréquence, hauteur et timbre » (2GT) : le studio (objets, micro, écran), la guitare, l'axe des fréquences.
//  SceneStudio et SceneGuitare partagent le même écran (Ecran) : 10 carreaux en largeur, base = durée d'un carreau, deux repères à faire glisser.
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { useGlisser, fleches } from "./SonScenes";
import { HautParleur } from "./Sti2dSonCommun";
import * as M from "./signalSonore2gtModele";

const ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', ENCRE = '#0f172a', ROSE = '#f9a8d4', JAUNE = '#facc15', CYAN = '#67e8f9';
const NB = M.NB, nbl = M.nbLisible;
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14, border: `1px solid ${KIT.bord}`, userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'manipulation' };
const lisible = { stroke: '#fff', strokeWidth: 4.5, paintOrder: 'stroke', strokeLinejoin: 'round' }, sombre = { stroke: '#0e2836', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const haut = etroit => (etroit ? 48 : 22), borner = (v, a, b) => Math.min(b, Math.max(a, v));
const bouton = (f, label) => ({ role: 'button', tabIndex: 0, 'aria-label': label, className: 'ss3-clic', onClick: ev => { ev.stopPropagation(); f(); }, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } } });

// ══════════ L'écran : une ou deux pistes ══════════
// pistes : [{ forme, T, A, dec } ou { fonction }, nom, couleur, p (part déjà enregistrée, 0 à 1)] ; T et base dans l'unité uT ; curs : { c1, c2, on(c1, c2), fixe, texte } en durée
const X0 = 46, X1 = 576, PAS = 53;
export function Ecran({ y, h = 164, pistes, base, uT = 'ms', curs, prendre, invite, sansEchelle, sens = 0.5 }) {
  const id = useId().replace(/:/g, ''), y0 = y + 26, y1 = y0 + h, tmax = 10 * base, X = t => X0 + t / tmax * (X1 - X0), hp = h / pistes.length, div = 4;
  const pose = k => p => { const v = borner(Math.round((p.X - X0) / (X1 - X0) * 200) / 200 * tmax, 0, tmax), r = Number(v.toPrecision(6)); if (k === 1) curs.on(Math.min(r, curs.c2 - base / 5), curs.c2); else curs.on(curs.c1, Math.max(r, curs.c1 + base / 5)); };
  const etiq = curs ? curs.texte || `Δt = ${nbl(Number((curs.c2 - curs.c1).toPrecision(4)))}${NB}${uT}` : '';
  // la durée s'écrit sur le cadre, au-dessus de l'écran (jamais sur la courbe) : entre les repères, sinon à côté
  const lg = 5.2 * etiq.length + 22, a1 = curs ? X(curs.c1) : 0, a2 = curs ? X(curs.c2) : 0, xe = (curs && curs.fixe) || a2 - a1 > 2 * lg ? (a1 + a2) / 2 : a2 + 2 * lg < 590 ? a2 + lg : a1 - lg;
  return <g>
    <rect x="6" y={y} width="588" height={h + 72} rx="14" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><rect x={X0} y={y0} width={X1 - X0} height={h} fill="#0e2836"/>
    <clipPath id={`${id}k`}><rect x={X0} y={y0} width={X1 - X0} height={h}/></clipPath>
    {Array.from({ length: 11 }, (_, k) => <g key={k}><path d={`M${X0 + PAS * k},${y0} V${y1}`} stroke="#3a6478" strokeWidth="1.3"/>{!sansEchelle && <text x={X0 + PAS * k} y={y1 + 19} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={ENCRE}>{nbl(k * base)}</text>}</g>)}
    {pistes.map((s, i) => { const yc = y0 + hp * (i + 0.5), Y = u => yc - u / (pistes.length > 1 ? 0.55 : sens) * hp / div, val = s.fonction || (u => M.tension(s.forme, s.A, s.T, u, s.dec || 0)), p = s.p ?? 1, n = Math.round(Math.min(2400, Math.max(500, 26 * (s.T ? tmax / s.T : 20))) * p);
      return <g key={i}>
        {Array.from({ length: div + 1 }, (_, k) => <path key={k} d={`M${X0},${y0 + hp * (i + k / div)} H${X1}`} stroke={pistes.length > 1 && k === 0 && i ? '#cbd5e1' : '#3a6478'} strokeWidth={pistes.length > 1 && k === 0 && i ? 3 : 1.3}/>)}<path d={`M${X0},${yc} H${X1}`} stroke="#a8c4d2" strokeWidth="1.6"/>
        {p > 0 && <polyline clipPath={`url(#${id}k)`} fill="none" stroke={s.couleur || JAUNE} strokeWidth="3.6" strokeLinejoin="round" points={Array.from({ length: n + 1 }, (_, k) => { const u = k / n * p * tmax; return `${X(u).toFixed(1)},${Y(val(u)).toFixed(1)}`; }).join(' ')}/>}
        {s.nom && <rect x={X1 - 16 - 9.6 * s.nom.length} y={y0 + hp * i + 4} width={12 + 9.6 * s.nom.length} height="23" rx="5" fill="#0e2836" opacity="0.88"/>}{s.nom && <text x={X1 - 8} y={y0 + hp * i + 20} textAnchor="end" fontSize="17.5" fontWeight="800" fill={s.couleur || JAUNE} {...sombre}>{s.nom}</text>}</g>; })}
    <rect x={X0} y={y0} width={X1 - X0} height={h} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
    <text x={X1} y={y1 + 39} textAnchor="end" fontSize="16" fontWeight="800" fill={ENCRE}>{sansEchelle ? 'temps ➜' : `temps t (${uT})`}</text>
    {curs && <g>
      {[curs.c1, curs.c2].map((c, k) => <path key={k} d={`M${X(c)},${y0} V${y1}`} stroke={ROSE} strokeWidth="2.6" strokeDasharray="7 4"/>)}
      <path d={`M${X(curs.c1) + 8},${y0 + 14} H${X(curs.c2) - 8}`} stroke={ROSE} strokeWidth="2.6"/><path d={`M${X(curs.c1) + 1},${y0 + 14} l10,-5 v10 z M${X(curs.c2) - 1},${y0 + 14} l-10,-5 v10 z`} fill={ROSE}/>
      <text x={xe} y={y0 - 5} textAnchor="middle" fontSize="18" fontWeight="800" fill={VIOLET}>{etiq}</text>
      {!curs.fixe && [curs.c1, curs.c2].map((c, k) => <g key={k} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-repere={k + 1} aria-label={k ? 'Second repère' : 'Premier repère'} aria-valuemin={0} aria-valuemax={tmax} aria-valuenow={c} aria-valuetext={`${nbl(c)} ${uT}`} onPointerDown={prendre(pose(k + 1))} onKeyDown={fleches(s => pose(k + 1)({ X: X(c + s * base / 20) }))}>
        <rect x={X(c) - 22} y={y0 - 34} width="44" height={h + 34} fill="transparent"/>{invite && <circle cx={X(c)} cy={y0 - 11} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<g className="fo-anneau"><circle cx={X(c)} cy={y0 - 11} r="13" fill="#fff" stroke={VIOLET} strokeWidth="4"/><path d={`M${X(c) - 7},${y0 - 11} l5,-4 v8 z M${X(c) + 7},${y0 - 11} l-5,-4 v8 z`} fill={ENCRE}/></g></g>)}
    </g>}
  </g>;
}
export const Micro = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M0,34 V60 M-20,62 H20" stroke="#334155" strokeWidth="5" strokeLinecap="round"/><rect x="-8" y="20" width="16" height="18" rx="3" fill="#334155"/><rect x="-16" y="-14" width="32" height="38" rx="14" fill="#475569" stroke={ENCRE} strokeWidth="1.5"/><path d="M-12,-4 H12 M-14,6 H14 M-12,15 H12 M-5,-12 V22 M5,-12 V22" stroke="#cbd5e1"/></g>;
// Fronts qui vont de l'objet au micro
const Ondes = ({ x0, x1, y, t, serre = 1 }) => Array.from({ length: Math.round(4 * serre) }, (_, i) => { const n = Math.round(4 * serre), p = (t * 0.7 + i / n) % 1, x = x0 + p * (x1 - x0), h = 10 + 16 * p; return <path key={i} d={`M${x},${y - h} q10,${h} 0,${2 * h}`} fill="none" stroke={BLEU} strokeWidth="3" strokeLinecap="round" opacity={0.8 * Math.sin(Math.PI * p)}/>; });

// ══════════ Les objets (bande de 100 de haut, posés sur y = 104) ══════════
const Diapason = ({ x, vib, t }) => { const d = vib * 3.5 * Math.sin(2 * Math.PI * 5 * t); return <g transform={`translate(${x} 0)`}>
  <rect x="-36" y="80" width="72" height="24" rx="3" fill="#d6a565" stroke="#7c4a1d" strokeWidth="2"/><ellipse cx="0" cy="92" rx="13" ry="7" fill="#5b3413"/><rect x="-4" y="58" width="8" height="23" fill="#94a3b8" stroke="#475569"/>
  <path d={`M${-17 - d},8 Q${-17 - d / 3},40 -17,46 Q-15,61 0,61 Q15,61 17,46 Q${17 + d / 3},40 ${17 + d},8`} fill="none" stroke="#475569" strokeWidth="11" strokeLinecap="round"/><path d={`M${-17 - d},8 Q${-17 - d / 3},40 -17,46 Q-15,61 0,61 Q15,61 17,46 Q${17 + d / 3},40 ${17 + d},8`} fill="none" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round"/></g>; };
const Clap = ({ x, ouvert }) => <g transform={`translate(${x} 0)`}><rect x="-44" y="44" width="88" height="58" rx="4" fill="#1e293b" stroke={ENCRE} strokeWidth="2"/><path d="M-34,62 H34 M-34,76 H34 M-34,90 H10 M0,62 V76" stroke="#e2e8f0" strokeWidth="2"/>
  {[[0, 34], [-ouvert, 22]].map(([a, y], k) => <g key={k} transform={`rotate(${a} -42 40)`}><rect x="-44" y={y} width="88" height="11" fill="#f8fafc" stroke={ENCRE} strokeWidth="1.6"/>{[-38, -14, 10].map(u => <path key={u} d={`M${u},${y + 11} l8,-11 h11 l-8,11 z`} fill={ENCRE}/>)}</g>)}</g>;
const Reglet = ({ t }) => { const d = 24 * Math.sin(2 * Math.PI * 2 * t); return <g><path d="M10,62 H92 V104 H10 Z" fill="#b45309" stroke="#713f12" strokeWidth="2"/><rect x="10" y="60" width="86" height="8" fill="#d97706" stroke="#713f12"/><path d={`M40,55 H94 Q170,55 236,${55 + d}`} fill="none" stroke="#1e293b" strokeWidth="9"/><path d={`M40,55 H94 Q170,55 236,${55 + d}`} fill="none" stroke="#7dd3fc" strokeWidth="6"/><path d="M52,28 h26 v24 h-26 z" fill="#475569" stroke={ENCRE}/><path d="M65,28 V14 M55,14 H75" stroke={ENCRE} strokeWidth="5" strokeLinecap="round"/><path d="M52,52 h26 M78,40 v40 h-26" fill="none" stroke={ENCRE} strokeWidth="4"/></g>; };
const Violon = ({ t }) => { const a = 26 * Math.sin(2 * Math.PI * 0.5 * t); return <g transform="translate(6 6)"><path d="M150,50 H238" stroke="#1c1917" strokeWidth="9"/><path d="M236,43 q16,-1 17,7 q-1,8 -17,7 z" fill="#78350f"/>
  <path d="M14,50 C10,18 46,8 62,22 C74,32 84,30 96,24 C124,12 152,26 152,50 C152,74 124,88 96,76 C84,70 74,68 62,78 C46,92 10,82 14,50 Z" fill="#b45309" stroke="#713f12" strokeWidth="2.5"/><path d="M24,50 C22,28 46,20 60,32 C74,42 86,40 98,34 C120,24 142,34 142,50" fill="none" stroke="#f59e0b" strokeWidth="2.5" opacity="0.7"/>
  <path d="M70,34 q9,5 3,12 M70,66 q9,-5 3,-12" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round"/><rect x="82" y="38" width="5" height="24" fill="#fde68a" stroke="#713f12"/><path d="M26,46 H238 M26,50 H238 M26,54 H238" stroke="#e2e8f0" strokeWidth="1.2"/><rect x="16" y="44" width="26" height="12" rx="4" fill="#1c1917"/>
  <g transform={`translate(0 ${a * 0.55})`}><path d="M108,-22 L112,122" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round"/><path d="M114,-20 L117,118" stroke="#f8fafc" strokeWidth="2.6"/></g></g>; };
const Flute = ({ t }) => <g transform="translate(8 0)"><rect x="4" y="48" width="236" height="17" rx="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><path d="M8,53 H236" stroke="#f8fafc" strokeWidth="4"/><rect x="26" y="42" width="30" height="13" rx="6" fill="#e2e8f0" stroke="#64748b" strokeWidth="2"/><ellipse cx="41" cy="47" rx="8" ry="3.6" fill={ENCRE}/>
  {[86, 106, 126, 152, 172, 192, 214].map((x, k) => <g key={x}><ellipse cx={x} cy={46 + (k % 3 === Math.floor(t * 1.5) % 3 ? 3 : 0)} rx="8.5" ry="4.5" fill="#f1f5f9" stroke="#475569" strokeWidth="1.8"/></g>)}<path d="M78,70 H222" stroke="#94a3b8" strokeWidth="3"/><path d={`M41,${30 - 4 * Math.sin(5 * t)} v10 m-5,-5 l5,6 l5,-6`} fill="none" stroke={BLEU} strokeWidth="2.6" strokeLinecap="round"/></g>;
const Clarinette = ({ t }) => <g transform="translate(8 0)"><path d="M2,60 L30,50 V66 Z" fill="#1c1917"/><path d="M4,61 L28,64" stroke="#fcd34d" strokeWidth="3"/><path d="M28,48 H200 Q224,48 242,34 V82 Q224,68 200,68 H28 Z" fill="#292524" stroke="#0c0a09" strokeWidth="2"/><path d="M30,52 H200" stroke="#78716c" strokeWidth="2.5"/>
  {[44, 112, 196].map(x => <rect key={x} x={x} y="46" width="7" height="24" fill="#cbd5e1" stroke="#64748b"/>)}{[62, 80, 98, 130, 148, 166, 184].map((x, k) => <ellipse key={x} cx={x} cy={48 + (k % 3 === Math.floor(t * 1.5) % 3 ? 3 : 0)} rx="7" ry="4.2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.6"/>)}<path d="M58,76 H170 M96,76 v-6 M150,76 v-6" stroke="#cbd5e1" strokeWidth="3" fill="none"/></g>;
const Hp = ({ t }) => <g transform="translate(120 -2) scale(0.71)"><HautParleur dep={Math.sin(2 * Math.PI * 1.6 * t)}/></g>;

// objet : 'diapason' | 'duo' (diapason et clap) | 'reglet' | 'violon' | 'flute' | 'clarinette' | 'hp' | 'clap' ; frappe : { diapason, clap } instants du dernier coup (null : jamais) ; on : { diapason(), clap() } ; choix : { val, on } boutons d'instruments
export function SceneStudio({ objet, pistes, base, uT, curs, t, etroit, on, frappe = {}, invite, sansEchelle, choix, serre = 1, aria }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), duo = objet === 'duo', dt = k => (frappe[k] === null || frappe[k] === undefined ? 99 : t - frappe[k]), oc = duo || objet === 'clap' ? (dt('clap') < 0.12 ? 28 - 230 * dt('clap') : dt('clap') < 0.9 ? 0 : 28) : 0;
  const vd = duo ? (dt('diapason') < 4 ? Math.exp(-dt('diapason') / 2.5) : 0) : 1, joue = duo ? dt('diapason') < 3 || dt('clap') < 0.7 : true;
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 600 ${360 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620 }} {...(curs && !curs.fixe ? gestes : {})} aria-label={aria}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fef3c7"/><stop offset="1" stopColor="#fffbeb"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="600" height={360 + haut(etroit)} fill={`url(#${id}f)`}/>
      {/* mousse acoustique du studio */}
      {Array.from({ length: 15 }, (_, k) => <path key={k} d={`M${k * 42 - 10},${-haut(etroit)} l21,16 l21,-16 z`} fill="#e7d3a8" opacity="0.8"/>)}
      <path d="M0,104 H600 V114 H0 Z" fill="#a16207"/><path d="M0,104 H600" stroke="#713f12" strokeWidth="2"/>
      {choix ? null : joue && <Ondes x0={duo ? (dt('clap') < 0.7 ? 268 : 110) : objet === 'diapason' ? 130 : objet === 'hp' ? 200 : 262} x1={duo ? 330 : 372} y={52} t={t} serre={serre}/>}
      {duo ? <><g {...(on ? bouton(on.diapason, 'Frapper le diapason') : {})}><rect x="14" y="-6" width="110" height="112" fill="transparent"/>{invite && !frappe.diapason && <circle cx="66" cy="50" r="44" fill="#fb7185" className="fo-pulse" opacity="0.4"/>}<Diapason x={66} vib={vd} t={t}/></g>
        <g {...(on ? bouton(on.clap, 'Refermer le clap') : {})}><rect x="150" y="-6" width="110" height="112" fill="transparent"/>{invite && !frappe.clap && <circle cx="206" cy="60" r="44" fill="#fb7185" className="fo-pulse" opacity="0.4"/>}<Clap x={206} ouvert={oc}/></g></>
        : objet === 'clap' ? <Clap x={150} ouvert={oc}/> : objet === 'diapason' ? <Diapason x={80} vib={1} t={t}/> : objet === 'reglet' ? <Reglet t={t}/> : objet === 'violon' ? <Violon t={t}/> : objet === 'flute' ? <Flute t={t}/> : objet === 'clarinette' ? <Clarinette t={t}/> : <Hp t={t}/>}
      {choix && [['violon', 'violon'], ['flute', 'flûte'], ['clarinette', 'clarinette']].map(([k, l], i) => { const a = choix.val === k; return <g key={k} transform={`translate(${etroit ? 272 + 0 : 272} ${2 + 34 * i})`} {...bouton(() => choix.on(k), `Écouter la note au ${l}`)}><rect width="106" height="30" rx="9" fill={a ? BLEU : '#fff'} stroke={BLEU} strokeWidth="2.4"/><text x="53" y="21" textAnchor="middle" fontSize="17" fontWeight="800" fill={a ? '#fff' : BLEU}>{l}</text></g>; })}
      <path d="M420,96 C450,112 480,96 500,116" fill="none" stroke="#1e293b" strokeWidth="4"/><Micro x={416} y={40}/>{choix && <Ondes x0={384} x1={398} y={44} t={t}/>}
      <g transform="translate(470 22)"><rect width="112" height="60" rx="10" fill="#334155" stroke={ENCRE} strokeWidth="2"/><circle cx="26" cy="22" r="9" fill={joue && Math.sin(5 * t) > -0.3 ? '#ef4444' : '#7f1d1d'}/><text x="44" y="28" fontSize="16" fontWeight="800" fill="#fff">REC</text>{Array.from({ length: 9 }, (_, k) => <rect key={k} x={14 + 10 * k} y="40" width="7" height="11" rx="1.5" fill={joue && k < 4 + 3 * Math.abs(Math.sin(4 * t)) ? (k > 6 ? '#ef4444' : '#4ade80') : '#475569'}/>)}</g>
      <Ecran y={116} pistes={pistes} base={base} uT={uT} curs={curs} prendre={prendre} invite={invite && !duo} sansEchelle={sansEchelle}/>
    </svg>);
}

// ══════════ La guitare : le doigt raccourcit la corde ══════════
// k : part de la corde qui vibre (0,35 à 1) ; f0 : fréquence de la corde entière ; f affichée sauf si cache
export function SceneGuitare({ k, f0 = 200, on, t, etroit, invite, base = 1, A = 0.8, corde = 3 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), f = f0 / k, XS = 40, XC = 520, x = XC - k * (XC - XS), yc = 26 + 11 * corde, am = 8 * Math.sin(2 * Math.PI * 3 * t), pose = v => on(borner(Math.round(v * 100) / 100, M.K_MIN, 1));
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 600 ${360 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620 }} {...(on ? gestes : {})} aria-label={`Une corde de guitare, dont ${nbl(100 * k, 2)} % de la longueur vibre. Fréquence : ${nbl(f, 3)} hertz, période : ${nbl(1000 / f, 3)} millisecondes. L’écran montre le signal du micro.`}>
      <defs><linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d97706"/><stop offset="1" stopColor="#f59e0b"/></linearGradient></defs>
      <rect y={-haut(etroit)} width="600" height={360 + haut(etroit)} fill="#fffbeb"/>
      <path d={`M352,${etroit ? -20 : -8} Q300,54 352,116 H600 V${etroit ? -20 : -8} Z`} fill={`url(#${id}t)`} stroke="#92400e" strokeWidth="2.5"/><circle cx="428" cy="54" r="40" fill="#451a03" stroke="#fcd34d" strokeWidth="5"/>
      <rect x="0" y="16" width="372" height="76" fill="#57534e" stroke="#1c1917" strokeWidth="2"/><rect x={XS - 6} y="14" width="8" height="80" fill="#fef3c7" stroke="#78716c"/>
      {Array.from({ length: 13 }, (_, i) => XC - (XC - XS) / 2 ** ((i + 1) / 12)).filter(a => a < 366).map((a, i) => <g key={i}><path d={`M${a},16 V92`} stroke="#e7e5e4" strokeWidth="3.5"/></g>)}
      <rect x={XC - 6} y="14" width="14" height="80" rx="4" fill="#451a03" stroke="#1c1917"/>
      {[0, 1, 2, 3, 4, 5].map(i => i === corde ? null : <path key={i} d={`M0,${26 + 11 * i} H${XC}`} stroke="#d6d3d1" strokeWidth={3 - 0.35 * i}/>)}
      <path d={`M0,${yc} H${x}`} stroke="#fde68a" strokeWidth="3"/><path d={`M${x},${yc} Q${(x + XC) / 2},${yc + am * 1.6} ${XC},${yc} Q${(x + XC) / 2},${yc - am * 1.6} ${x},${yc}`} fill="#fde047" opacity="0.55"/><path d={`M${x},${yc} Q${(x + XC) / 2},${yc + am * 1.6} ${XC},${yc}`} fill="none" stroke="#facc15" strokeWidth="3.4"/>
      <g transform={`translate(${etroit ? 470 : 478} ${etroit ? 20 : 26})`}><rect x="0" y="0" width="118" height="56" rx="10" fill="#1e293b" stroke={ENCRE} strokeWidth="2"/><text x="59" y="21" textAnchor="middle" fontSize="16" fontWeight="700" fill="#cbd5e1">fréquence</text><text x="59" y="46" textAnchor="middle" fontSize="22" fontWeight="800" fill="#4ade80">{Math.round(f)}{NB}Hz</text></g>
      <g {...(on ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'data-doigt': 1, 'aria-label': 'Position du doigt sur la corde', 'aria-valuemin': Math.round(100 * (1 - 1)), 'aria-valuemax': Math.round(100 * (1 - M.K_MIN)), 'aria-valuenow': Math.round(100 * (1 - k)), 'aria-valuetext': `${Math.round(f)} hertz`, onPointerDown: prendre(p => pose((XC - p.X) / (XC - XS))), onKeyDown: fleches(s => pose(k - 0.02 * s)) } : {})}>
        <rect x={x - 26} y="4" width="52" height="110" fill="transparent"/>{invite && <circle cx={x} cy="76" r="36" fill="#fb7185" className="fo-pulse" opacity="0.5"/>}
        <path className="fo-anneau" d={`M${x - 14},112 V${yc + 12} Q${x - 14},${yc - 8} ${x},${yc - 8} Q${x + 14},${yc - 8} ${x + 14},${yc + 12} V112 Z`} fill="#f3c9a5" stroke="#9a5b34" strokeWidth="2.4"/><path d={`M${x - 8},${yc + 4} q8,-10 16,0 v5 q-8,-5 -16,0 z`} fill="#fde8d8" stroke="#c98d63" strokeWidth="1.2"/><path d={`M${x - 10},92 l6,-5 v10 z M${x + 10},92 l-6,-5 v10 z`} fill={ORANGE}/></g>
      <Ecran y={116} pistes={[{ forme: 'corde', T: 1000 / f, A }]} base={base} uT="ms"/>
    </svg>);
}

// ══════════ L'axe des fréquences ══════════
const LX = f => 24 + (Math.log10(f)) * 78.8;                          // 1 Hz à 10 MHz
const ANIMAUX = [['elephant', 15, 'éléphant'], ['voix', 200, 'voix'], ['oiseau', 3000, 'oiseau'], ['chauve', 50000, 'chauve-souris'], ['echo', 3000000, 'échographie']];
function Picto({ id }) {
  const f = { stroke: ENCRE, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };
  switch (id) {
    case 'elephant': return <g {...f}><path d="M8,46 V28 Q8,12 26,12 H40 Q50,12 52,22 Q58,24 57,36 Q56,46 62,46 M57,34" fill="none" strokeWidth="6"/><path d="M8,46 V28 Q8,12 26,12 H40 Q52,12 52,26 L50,34 H42 V46 H33 V36 H22 V46 Z" fill="#94a3b8"/><path d="M36,14 Q46,16 44,28 Q34,30 33,20 Z" fill="#cbd5e1"/><circle cx="49" cy="21" r="1.4" fill={ENCRE}/></g>;
    case 'voix': return <g {...f}><circle cx="24" cy="28" r="17" fill="#f3c9a5"/><path d="M7,25 Q8,8 25,9 Q41,10 41,24 Q26,14 7,25 Z" fill="#7c2d12"/><circle cx="29" cy="26" r="1.8" fill={ENCRE}/><ellipse cx="33" cy="36" rx="4" ry="5" fill="#b91c1c"/><path d="M47,30 q5,6 0,12 M53,26 q9,10 0,20" fill="none" stroke={BLEU} strokeWidth="2.6"/></g>;
    case 'oiseau': return <g {...f}><path d="M6,30 L20,24 Q22,10 36,12 Q48,14 46,28 Q44,42 28,42 Q14,42 6,30 Z" fill="#facc15"/><path d="M46,20 l12,3 l-12,5 z" fill="#f97316"/><circle cx="38" cy="20" r="2" fill={ENCRE}/><path d="M18,30 Q28,38 34,26" fill="#eab308"/><path d="M26,42 v6 M33,41 v7" /></g>;
    case 'chauve': return <g {...f}><path d="M30,20 L25,11 L27,20 Q12,6 2,22 Q10,22 12,32 Q18,27 22,34 Q28,30 32,42 Q36,30 42,34 Q46,27 52,32 Q54,22 62,22 Q52,6 37,20 L39,11 L34,20 Z" fill="#475569"/><circle cx="29.5" cy="25" r="1.6" fill="#fde047" stroke="none"/><circle cx="34.5" cy="25" r="1.6" fill="#fde047" stroke="none"/></g>;
    default: return <g {...f}><rect x="6" y="6" width="46" height="34" rx="4" fill="#cbd5e1"/><path d="M29,10 L46,34 Q29,42 12,34 Z" fill={ENCRE}/><path d="M22,30 q4,-10 12,-6 q6,4 0,8 q-6,3 -12,-2 z" fill="#e2e8f0" stroke="none"/><path d="M52,26 q10,2 6,18" fill="none"/><rect x="53" y="42" width="9" height="8" rx="2" fill="#475569"/></g>;
  }
}
export function SceneFrequences({ f, on, etroit, invite, vus = true }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref), d = M.domaine(f), c = { infrason: BLEU, audible: VERT, ultrason: VIOLET }[d], x = LX(f), x20 = LX(20), x20k = LX(20000);
  const pose = X => on(Number((10 ** borner((X - 24) / 78.8, 0, 7)).toPrecision(X > 0 ? 2 : 1)));
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} 600 ${326 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 620, background: '#f8fafc' }} {...gestes} aria-label={`Axe des fréquences, de 1 hertz à 10 mégahertz. Infrasons sous 20 hertz, sons audibles de 20 à 20 000 hertz, ultrasons au-dessus. Curseur : ${nbl(f)} hertz.`}>
      <rect x="24" y="118" width={x20 - 24} height="54" fill="#bae6fd"/><rect x={x20} y="118" width={x20k - x20} height="54" fill="#bbf7d0"/><rect x={x20k} y="118" width={LX(1e7) - x20k} height="54" fill="#ddd6fe"/><rect x="24" y="118" width={LX(1e7) - 24} height="54" fill="none" stroke={ENCRE} strokeWidth="2"/>
      {[[(24 + x20) / 2, 'infrasons', BLEU], [(x20 + x20k) / 2, 'sons audibles', VERT], [(x20k + LX(1e7)) / 2, 'ultrasons', VIOLET]].map(([a, n, k]) => <text key={n} x={a} y="151" textAnchor="middle" fontSize="18" fontWeight="800" fill={k}>{n}</text>)}
      {[x20, x20k].map(a => <path key={a} d={`M${a},112 V180`} stroke={ORANGE} strokeWidth="4"/>)}
      <g fontSize="17" fontWeight="800" textAnchor="middle"><text x={x20} y="221" fill={ORANGE}>20{NB}Hz</text><text x={x20k} y="221" fill={ORANGE}>20{NB}kHz</text><text x={x20k} y="240" fill={ORANGE} fontSize="16">20{NB}000{NB}Hz</text><text x="34" y="221" fill={ENCRE} fontSize="16">1{NB}Hz</text><text x={LX(1000)} y="221" fill={ENCRE} fontSize="16">1{NB}kHz</text><text x={LX(1000000)} y="221" fill={ENCRE} fontSize="16">1{NB}MHz</text></g>
      {ANIMAUX.filter(a => vus || a[0] !== 'chauve').map(([k, fa, n]) => <g key={k}><path d={`M${LX(fa)},118 v-12`} stroke={ENCRE} strokeWidth="2.4"/><g transform={`translate(${LX(fa) - 30} 32)`}><Picto id={k}/></g><text x={LX(fa) + (k === 'chauve' ? 10 : 0)} y="101" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}>{n}</text></g>)}
      <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-freq="1" aria-label="Fréquence choisie" aria-valuemin={1} aria-valuemax={10000000} aria-valuenow={f} aria-valuetext={`${nbl(f)} hertz, ${M.NOM_DOMAINE[d]}`} onPointerDown={prendre(p => pose(p.X))} onKeyDown={fleches(s => pose(x + 4 * s))}>
        <path d={`M${x},160 V178`} stroke={c} strokeWidth="4"/><rect x={x - 30} y="172" width="60" height="148" fill="transparent"/>{invite && <circle cx={x} cy="188" r="24" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<circle className="fo-anneau" cx={x} cy="188" r="13" fill="#fff" stroke={c} strokeWidth="5"/>
        <g transform={`translate(${borner(x, 100, 500)} 262)`}><path d={`M${x - borner(x, 100, 500) - 11},1 h22 l-11,-13 z`} fill={c}/><rect x="-96" width="192" height="54" rx="11" fill="#fff" stroke={c} strokeWidth="3"/><text y="23" textAnchor="middle" fontSize="20" fontWeight="800" fill={c}>{nbl(f)}{NB}Hz</text><text y="44" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={ENCRE}>{{ infrason: 'infrason : inaudible', audible: 'son audible', ultrason: 'ultrason : inaudible' }[d]}</text></g></g>
    </svg>);
}
export const StyleSignal = () => <style>{`.ss3-clic { cursor: pointer; outline: none; } .ss3-clic:focus-visible rect { stroke: #0f172a; stroke-width: 4; }`}</style>;
