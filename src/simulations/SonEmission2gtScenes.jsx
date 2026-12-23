// Scènes de la simulation 191 « Le son : émission et propagation » (2GT) : le diapason et la balle, l'air, la caisse de résonance, la cloche à vide,
//  les deux micros, la course des vitesses, l'orage, les tubes (exploration et défi). Les durées sont données par t (horloge) et t0 (instant du départ).
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { useGlisser, fleches } from "./SonScenes";
import { HautParleur } from "./Sti2dSonCommun";
import { Ecran, Micro } from "./SignalSonore2gtScenes";
import * as M from "./sonEmission2gtModele";

const ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ENCRE = '#0f172a', GRIS = '#475569', JAUNE = '#facc15', CYAN = '#67e8f9', NB = '\u00a0';
const SVG = { width: '100%', maxWidth: 620, display: 'block', margin: '0 auto', borderRadius: 14, border: `1px solid ${KIT.bord}`, userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'manipulation' };
const lisible = { stroke: '#fff', strokeWidth: 4.5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const haut = etroit => (etroit ? 48 : 14), borner = (v, a, b) => Math.min(b, Math.max(a, v));
const bouton = (f, label) => (f ? { role: 'button', tabIndex: 0, 'aria-label': label, className: 'se3-clic', onClick: ev => { ev.stopPropagation(); f(); }, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } } } : {});
const Txt = ({ x, y, s = 17, c = ENCRE, a = 'middle', halo, children }) => <text x={x} y={y} fontSize={s} fontWeight="800" fill={c} textAnchor={a} {...(halo ? lisible : {})}>{children}</text>;
const Pulse = ({ x, y, r = 40 }) => <circle cx={x} cy={y} r={r} fill="#fb7185" className="fo-pulse" opacity="0.45"/>;
// Fronts sonores : arcs qui partent de (x0, y) vers la droite (sens = 1) ou la gauche (−1) ; force de 0 à 1
const Fronts = ({ x0, x1, y, t, n = 4, force = 1, h0 = 16, h1 = 46 }) => (force < 0.02 ? null : Array.from({ length: n }, (_, i) => { const p = (t * 0.55 + i / n) % 1, x = x0 + p * (x1 - x0), h = (h0 + (h1 - h0) * p) * (0.45 + 0.55 * force), s = Math.sign(x1 - x0); return <path key={i} d={`M${x},${y - h} q${s * h * 0.42},${h} 0,${2 * h}`} fill="none" stroke={BLEU} strokeWidth={1.5 + 4 * force} strokeLinecap="round" opacity={Math.sin(Math.PI * p) * (0.35 + 0.6 * force)}/>; }));
// Une personne qui écoute, tournée vers la gauche ; entend : elle entend le son
function Auditeur({ x, y, entend }) {
  return <g transform={`translate(${x} ${y})`} stroke={ENCRE} strokeWidth="2" strokeLinejoin="round"><path d="M-34,92 Q-34,44 2,42 Q38,44 38,92 Z" fill="#0f766e"/><rect x="-7" y="26" width="20" height="22" fill="#e8b48c" stroke="none"/><path d="M-26,-4 Q-26,-34 4,-34 Q34,-34 34,-2 Q34,32 4,32 Q-20,32 -24,12 L-32,8 Z" fill="#f3c9a5"/><path d="M-24,-10 Q-26,-40 6,-40 Q42,-38 38,2 Q36,18 28,22 Q28,2 20,-10 Q0,-6 -24,-10 Z" fill="#7c2d12"/><path d="M10,-2 q12,-4 12,8 q-2,10 -11,9" fill="#fbd9bd"/><circle cx="-13" cy="0" r="2.4" fill={ENCRE} stroke="none"/><path d={entend ? 'M-20,17 q8,7 14,0' : 'M-19,20 q6,-3 11,0'} fill="none" strokeLinecap="round"/></g>;
}
// Niveau reçu : boîtier à dix voyants, sans valeur (qualitatif)
function Niveau({ x, y, n, t }) {
  const k = n <= 0.01 ? 0 : borner(Math.round(10 * n + 0.6 * Math.sin(9 * t)), 1, 10);
  return <g transform={`translate(${x} ${y})`}><rect width="138" height="62" rx="10" fill="#334155" stroke={ENCRE} strokeWidth="2"/><Txt x={69} y={23} s={16} c="#f8fafc">son reçu</Txt>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={10 + 12 * i} y="34" width="9" height="16" rx="2" fill={i < k ? (i > 7 ? '#f97316' : '#4ade80') : '#64748b'}/>)}</g>;
}
const Decor = ({ id, y = 0, h, c1 = '#dbeafe', c2 = '#f8fafc' }) => <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1}/><stop offset="1" stopColor={c2}/></linearGradient><linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#94a3b8"/><stop offset="0.45" stopColor="#f1f5f9"/><stop offset="1" stopColor="#64748b"/></linearGradient><linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0a861"/><stop offset="1" stopColor="#b9772f"/></linearGradient></defs><rect y={y} width="600" height={h - y} fill={`url(#${id})`}/></>;
const Table = ({ y, h = 14 }) => <><rect y={y} width="600" height={h} fill="#a16207"/><path d={`M0,${y} H600`} stroke="#713f12" strokeWidth="2"/><rect y={y + h} width="600" height="80" fill="#fef3c7"/></>;
// Grand diapason, pied en (0, 0), 170 de haut ; d : écart des branches (vibration agrandie)
const Fourche = ({ d = 0, metal }) => { const p = `M${-26 - d},-168 Q${-26 - d / 3},-90 -26,-76 Q-24,-46 0,-46 Q24,-46 26,-76 Q${26 + d / 3},-90 ${26 + d},-168`; return <g fill="none" strokeLinecap="round"><path d={p} stroke={GRIS} strokeWidth="17"/><path d={p} stroke={`url(#${metal})`} strokeWidth="13"/><path d={p} stroke="#e2e8f0" strokeWidth="5"/><rect x="-6" y="-44" width="12" height="44" rx="3" fill="#cbd5e1" stroke={GRIS} strokeWidth="2"/></g>; };
const Marteau = ({ a }) => <g transform={`rotate(${a})`}><path d="M0,0 V-104" stroke="#92400e" strokeWidth="8" strokeLinecap="round"/><rect x="-24" y="-126" width="48" height="28" rx="8" fill="#1e293b" stroke={ENCRE}/><rect x="12" y="-126" width="14" height="28" rx="5" fill="#f97316" stroke={ENCRE}/></g>;

// ══════════ 1. Le diapason et la balle ══════════
// t0 : instant du coup de marteau (null : jamais) ; doigt : un doigt posé sur les branches
export function SceneDiapason({ t0, doigt, t, etroit, on, invite }) {
  const id = useId().replace(/:/g, ''), u = t0 === null || t0 === undefined ? 99 : t - t0, f = doigt || u > 90 ? 0 : Math.max(0.35, Math.exp(-u / 9)), d = 8 * f * Math.sin(2 * Math.PI * 4 * t), am = u < 0.18 ? -4 + 24 * (u / 0.18) : u < 0.5 ? 20 - 24 * (u - 0.18) / 0.32 : -4;
  const balle = f * 24 * Math.abs(Math.sin(2 * Math.PI * 0.9 * t)) * Math.min(1, u / 0.3);
  return <svg viewBox={`0 ${-haut(etroit)} 600 ${290 + haut(etroit)}`} role="img" style={SVG} aria-label={`Un diapason, une petite balle suspendue contre une branche et une personne qui écoute. ${f ? 'Les branches vibrent, la balle rebondit et la personne entend le son.' : doigt ? 'Un doigt est posé sur le diapason : il ne vibre plus, il n’y a plus de son.' : 'Le diapason ne vibre pas : il n’y a pas de son.'}`}>
    <Decor id={id} y={-haut(etroit)} h={290}/><Table y={244}/>
    <path d="M176,22 H330 M182,22 V244" stroke="#64748b" strokeWidth="6" strokeLinecap="round" opacity="0.55"/>
    <Fronts x0={330} x1={470} y={118} t={t} force={f}/>
    <g {...bouton(on, 'Frapper le diapason')}><rect x="40" y="20" width="250" height="224" fill="transparent"/>{invite && <Pulse x={104} y={112} r={42}/>}
      <g transform="translate(92 226)"><Marteau a={am}/></g>
      <rect x="196" y="222" width="80" height="24" rx="4" fill={`url(#${id}b)`} stroke="#7c4a1d" strokeWidth="2"/><g transform="translate(236 224)"><Fourche d={d} metal={`${id}m`}/></g></g>
    <g transform={`rotate(${-balle} 294 22)`}><path d="M294,22 V74" stroke={GRIS} strokeWidth="2"/><circle cx="294" cy="87" r="14" fill="#fb923c" stroke="#9a3412" strokeWidth="2"/><path d="M286,81 q5,-5 10,-4" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round"/></g>
    {doigt && <g><path d="M150,54 H198 Q214,54 214,66 Q214,78 198,78 H150 Q128,92 100,90 V40 Q126,38 150,54 Z" fill="#f3c9a5" stroke="#9a5b34" strokeWidth="2.4"/><path d="M196,59 q12,0 13,7 q-1,6 -13,7 z" fill="#fde8d8" stroke="#c98d63"/></g>}
    <Auditeur x={522} y={150} entend={f > 0}/>
    <Txt x={236} y={276}>diapason</Txt><Txt x={318} y={62} c="#9a3412" a="start" halo>balle</Txt><Txt x={522} y={276}>{f ? 'son entendu' : 'silence'}</Txt>
  </svg>;
}

// ══════════ 2. L'air : des particules qui vont et viennent ══════════
const COLS = 21, RANGS = 8, alea = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) - 0.5; };
const GRAINS = Array.from({ length: COLS * RANGS }, (_, k) => { const i = k % COLS, j = Math.floor(k / COLS); return { x: 146 + i * 15.6 + 7 * alea(k + 1), y: 62 + j * 20.5 + 9 * alea(k + 500) }; });
const SUIVIE = { x: 292, y: 134 };
export function SceneParticules({ t, etroit }) {
  const id = useId().replace(/:/g, ''), w = 2 * Math.PI * 0.45, dep = x => 13 * Math.sin(w * t - 2 * Math.PI * (x - 120) / 158);
  return <svg viewBox={`0 ${-haut(etroit)} 600 ${276 + haut(etroit)}`} role="img" style={SVG} aria-label="Un haut-parleur, des particules d’air et une personne qui écoute. Chaque particule va et vient autour de sa place. Les zones où les particules sont serrées avancent du haut-parleur vers l’oreille.">
    <Decor id={id} y={-haut(etroit)} h={276}/>
    <ellipse cx="60" cy="214" rx="56" ry="6" fill={ENCRE} opacity="0.14"/><g transform="translate(10 60)"><HautParleur dep={2 * Math.sin(w * t)}/></g>
    {GRAINS.map((g, k) => (Math.hypot(g.x - SUIVIE.x, g.y - SUIVIE.y) < 13 ? null : <circle key={k} cx={g.x + dep(g.x)} cy={g.y} r="4.6" fill="#38bdf8" stroke={BLEU} strokeWidth="1.2"/>))}
    <path d={`M${SUIVIE.x},44 V226`} stroke={ORANGE} strokeWidth="2" strokeDasharray="6 5"/><circle cx={SUIVIE.x + dep(SUIVIE.x)} cy={SUIVIE.y} r="9" fill="#fb923c" stroke="#7c2d12" strokeWidth="2.4"/>
    <path d={`M${SUIVIE.x - 14},${SUIVIE.y + 20} h28 m-28,0 l7,-5 m-7,5 l7,5 m21,-5 l-7,-5 m7,5 l-7,5`} stroke={ORANGE} strokeWidth="2.6" fill="none" strokeLinecap="round"/>
    <Auditeur x={544} y={122} entend/>
    <Txt x={60} y={244}>haut-parleur</Txt><Txt x={SUIVIE.x} y={246} c={ORANGE}>place de repos</Txt><Txt x={SUIVIE.x} y={34} c={ORANGE} halo>une particule d’air</Txt><Txt x={544} y={244}>oreille</Txt>
    <Txt x={300} y={268} s={16} c={GRIS}>mouvement très ralenti, particules agrandies</Txt>
  </svg>;
}

// ══════════ 3. La caisse de résonance ══════════
export function SceneCaisse({ pose, t, etroit, on, invite }) {
  const id = useId().replace(/:/g, ''), v = Math.sin(2 * Math.PI * 4 * t), x = pose ? 250 : 112, y = pose ? 164 : 196;
  return <svg viewBox={`0 ${-haut(etroit)} 600 ${290 + haut(etroit)}`} role="img" style={SVG} aria-label={pose ? 'Le diapason est posé sur la caisse en bois. La caisse vibre aussi et le son reçu est fort.' : 'Le diapason vibre, tenu à la main à côté de la caisse en bois. Le son reçu est faible.'}>
    <Decor id={id} y={-haut(etroit)} h={290}/><Table y={244}/>
    {pose ? <Fronts x0={356} x1={478} y={196} t={t} n={5} h0={24} h1={64}/> : <Fronts x0={150} x1={236} y={70} t={t} n={3} force={0.12} h1={34}/>}
    <g {...bouton(on, pose ? 'Reprendre le diapason en main' : 'Poser le diapason sur la caisse')}><rect x="60" y="-10" width="300" height="254" fill="transparent"/>
      <g transform={pose ? `translate(0 ${0.9 * v})` : undefined}><path d="M176,166 L198,152 H352 V230 L334,244 H176 Z" fill="#8a5420" stroke="#5b3413" strokeWidth="2"/><rect x="176" y="166" width="158" height="78" fill={`url(#${id}b)`} stroke="#5b3413" strokeWidth="2.4"/><path d="M334,166 L352,152 V230 L334,244 Z" fill="#3b1d08" stroke="#5b3413" strokeWidth="2"/><path d="M186,184 q70,-8 140,2 M186,206 q60,8 140,-2 M186,226 q70,-6 140,2" fill="none" stroke="#92602a" strokeWidth="1.8" opacity="0.7"/>
        {pose && <path d={`M186,${161 - 4 * v} q32,${-9 * v} 64,0 M264,${161 + 4 * v} q32,${9 * v} 64,0`} fill="none" stroke={ORANGE} strokeWidth="3" strokeLinecap="round"/>}</g>
      {invite && <Pulse x={112} y={110} r={48}/>}
      <g transform={`translate(${x} ${y}) scale(0.92)`}><Fourche d={6 * v} metal={`${id}m`}/></g>
      {!pose && <path d="M92,176 q-10,14 -4,34 l14,32 h34 l8,-34 q4,-26 -8,-34 q-8,-4 -10,6 l-2,10 q-14,-2 -12,-12 q-8,-12 -20,-2 z" fill="#f3c9a5" stroke="#9a5b34" strokeWidth="2.4"/>}</g>
    <Niveau x={446} y={26} n={pose ? 0.9 : 0.18} t={t}/><path d="M516,88 V108" stroke="#1e293b" strokeWidth="4"/><g transform="translate(516 122) scale(0.98)"><Micro x={0} y={0}/><path d="M0,60 V122 M-26,122 H26" stroke="#334155" strokeWidth="5" strokeLinecap="round"/></g>
    <Txt x={255} y={277}>caisse creuse en bois</Txt><Txt x={516} y={277}>micro</Txt>{!pose && <Txt x={90} y={277}>diapason</Txt>}
  </svg>;
}

// ══════════ 4. La cloche à vide ══════════
const BULLES = Array.from({ length: 70 }, (_, k) => ({ x: 108 + 150 * (alea(k + 40) + 0.5), y: 62 + 158 * (alea(k + 900) + 0.5), s: alea(k + 77) }));
// air : de 0 à 1 ; tc : instant du dernier coup de pompe ; on : pomper
export function SceneCloche({ air, t, tc, etroit, on, invite }) {
  const id = useId().replace(/:/g, ''), u = tc === null || tc === undefined ? 9 : t - tc, pis = u < 0.7 ? 34 * Math.sin(Math.PI * u / 0.7) : 0, tr = 2.2 * Math.sin(2 * Math.PI * 7 * t), n = Math.round(70 * air);
  return <svg viewBox={`0 ${-haut(etroit)} 600 ${290 + haut(etroit)}`} role="img" style={SVG} aria-label={`Un réveil sonne sous une cloche en verre reliée à une pompe. Il reste ${Math.round(100 * air)} % de l’air. ${air > 0 ? 'À l’extérieur, le son est ' + (air > 0.6 ? 'fort.' : 'affaibli.') : 'Le réveil vibre toujours, mais on n’entend plus rien à l’extérieur.'}`}>
    <Decor id={id} y={-haut(etroit)} h={290}/><Table y={244}/>
    <Fronts x0={300} x1={480} y={84} t={t} force={air} h0={12} h1={32}/>
    <path d="M190,238 V254 H392 V226" fill="none" stroke="#1e293b" strokeWidth="9"/><path d="M190,238 V254 H392 V226" fill="none" stroke="#64748b" strokeWidth="5"/>
    <rect x="70" y="230" width="226" height="14" rx="4" fill="#475569" stroke={ENCRE} strokeWidth="2"/>
    <path d="M86,230 V118 Q86,34 183,34 Q280,34 280,118 V230 Z" fill="#fff" opacity="0.5"/>
    {BULLES.slice(0, n).map((b, k) => { const dx = Math.abs(b.x - 183), top = 118 - 78 * Math.sqrt(Math.max(0, 1 - (dx / 92) ** 2)); return <circle key={k} cx={b.x + 6 * Math.sin(t * 2 + k)} cy={Math.max(b.y, top + 12) + 5 * Math.cos(t * 1.7 + 2 * k)} r="4" fill="#38bdf8" stroke={BLEU} opacity="0.85"/>; })}
    <g transform={`translate(${183 + tr} 178)`}><path d="M-22,36 l-8,16 M22,36 l8,16" stroke={ENCRE} strokeWidth="6" strokeLinecap="round"/><circle cx="-22" cy="-42" r="15" fill="#f59e0b" stroke="#7c2d12" strokeWidth="2.4"/><circle cx="22" cy="-42" r="15" fill="#f59e0b" stroke="#7c2d12" strokeWidth="2.4"/><path d={`M0,-34 L${tr * 4},-54`} stroke={ENCRE} strokeWidth="5" strokeLinecap="round"/><circle r="42" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.4"/><circle r="32" fill="#fff" stroke="#7f1d1d" strokeWidth="2"/><path d="M0,0 V-22 M0,0 L15,9" stroke={ENCRE} strokeWidth="4" strokeLinecap="round"/>{[0, 1, 2, 3].map(k => <path key={k} d="M0,-29 V-25" transform={`rotate(${90 * k})`} stroke={ENCRE} strokeWidth="3"/>)}</g>
    <path d="M-50,-22 q-8,12 -2,26 M-62,-30 q-13,20 -3,44 M50,-22 q8,12 2,26 M62,-30 q13,20 3,44" transform="translate(183 178)" fill="none" stroke={ORANGE} strokeWidth="3" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(20 * t)}/>
    <path d="M86,230 V118 Q86,34 183,34 Q280,34 280,118 V230" fill="none" stroke="#7dd3fc" strokeWidth="6"/><path d="M104,190 V120 Q106,72 142,56" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.8"/><circle cx="183" cy="28" r="8" fill="#bae6fd" stroke="#0284c7" strokeWidth="2"/>
    <g {...bouton(on, 'Donner un coup de pompe')}><rect x="336" y="112" width="112" height="134" fill="transparent"/>{invite && <Pulse x={392} y={164} r={48}/>}
      <path d={`M392,${180 - pis} V${138 - pis}`} stroke="#94a3b8" strokeWidth="7"/><rect x="360" y={126 - pis} width="64" height="15" rx="7" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2"/><rect x="368" y="166" width="48" height="66" rx="5" fill={`url(#${id}m)`} stroke={ENCRE} strokeWidth="2"/><rect x="356" y="228" width="72" height="16" rx="3" fill="#334155" stroke={ENCRE} strokeWidth="2"/></g>
    <Auditeur x={530} y={150} entend={air > 0}/>
    <Txt x={156} y={281}>réveil sous cloche</Txt><Txt x={392} y={281}>pompe</Txt><Txt x={530} y={281}>{air > 0.6 ? 'son fort' : air > 0.25 ? 'son faible' : air > 0 ? 'son très faible' : 'silence'}</Txt>
    <g transform="translate(332 8)"><rect width="150" height="34" rx="9" fill="#fff" stroke={BLEU} strokeWidth="2.4"/><Txt x={75} y={23} c={BLEU}>{air > 0 ? `air : ${Math.round(100 * air)}${NB}%` : 'plus d’air : vide'}</Txt></g>
  </svg>;
}

// ══════════ 5. Le banc : deux micros et un écran ══════════
const XB = d => 142 + 166 * d, VAIR = M.V_AIR / 1000;                    // d en mètres ; vitesse en m/ms
const salve = u => (u < 0 ? 0 : 0.95 * Math.exp(-u / 0.42) * Math.sin(2 * Math.PI * 2.3 * u));
// d : distance entre les micros (m) ; ms : temps écoulé depuis le passage au micro 1 moins 1 ms (null : pas encore de son ; ≥ 10 : enregistrement fini)
export function SceneBanc({ d, ms, etroit, on, claquer, invite, dt, texte }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), fini = ms !== null && ms >= 10, p = ms === null ? 0 : borner(ms / 10, 0, 1), xs = ms === null ? 0 : XB((ms - 1) * VAIR), xE = XB(-VAIR), H = 360, x2 = XB(d), ferme = ms !== null && ms < 6;
  const pose = v => on(Number(borner(Math.round(v * 10) / 10, 0.5, 2.5).toFixed(1)));
  return <svg ref={ref} viewBox={`0 ${-haut(etroit)} 600 ${H + haut(etroit)}`} role="img" style={SVG} {...(on ? gestes : {})} aria-label={`Deux planchettes qui claquent, un micro 1 et un micro 2 distants de ${M.nbf(d, 2)} mètre. ${fini ? `Sur l’écran, le signal du micro 2 est en retard de ${M.nbf(dt, 1)} millisecondes.` : 'L’écran est prêt à enregistrer.'}`}>
    <Decor id={id} y={-haut(etroit)} h={H}/>
    <rect y="96" width="600" height="20" fill="#fde68a" stroke="#a16207" strokeWidth="1.5"/>{Array.from({ length: 27 }, (_, k) => <path key={k} d={`M${XB(k / 10)},96 v${k % 5 ? 5 : 9}`} stroke="#713f12" strokeWidth={k % 5 ? 1.2 : 2}/>)}
    {ms !== null && !fini && xs < 600 && <path d={`M${xs},20 q12,30 0,62 M${xs - 12},28 q9,24 0,48`} fill="none" stroke={BLEU} strokeWidth="4.5" strokeLinecap="round"/>}
    <g transform={`translate(${XB(0)} 26) scale(0.9)`}><Micro x={0} y={16}/></g>
    <g {...(on ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'data-micro': 2, 'aria-label': 'Position du micro 2', 'aria-valuemin': 0.5, 'aria-valuemax': 2.5, 'aria-valuenow': d, 'aria-valuetext': `${M.nbf(d, 2)} mètre`, onPointerDown: prendre(q => pose((q.X - 142) / 166)), onKeyDown: fleches(s => pose(d + 0.1 * s)) } : {})}><rect x={x2 - 30} y="-6" width="60" height="122" fill="transparent"/>{invite === 'micro' && <Pulse x={x2} y={48} r={38}/>}<g transform={`translate(${x2} 26) scale(0.9)`}><Micro x={0} y={16}/></g>{on && <path className="fo-anneau" d={`M${x2 - 24},84 l10,-7 v14 z M${x2 + 24},84 l-10,-7 v14 z`} fill={ORANGE} stroke="#fff" strokeWidth="1.5"/>}</g>
    <path d={`M${XB(0) + 24},58 H${x2 - 24}`} stroke={ORANGE} strokeWidth="2.6"/><path d={`M${XB(0) + 18},58 l11,-6 v12 z M${x2 - 18},58 l-11,-6 v12 z`} fill={ORANGE}/><Txt x={(XB(0) + x2) / 2} y={49} s={18} c={ORANGE} halo>d = {M.nbf(d, 2)}{NB}m</Txt>
    <g {...bouton(claquer, 'Claquer les deux planchettes')}><rect x="0" y="0" width="112" height="112" fill="transparent"/>{invite === 'clap' && <Pulse x={56} y={58} r={42}/>}
      <g transform={`translate(${xE - 34} 58)`}><g transform={`rotate(${ferme ? 0 : -24} -26 32)`}><rect x="-26" y="-14" width="58" height="13" rx="3" fill={`url(#${id}b)`} stroke="#7c4a1d" strokeWidth="2"/></g><rect x="-26" y="1" width="58" height="13" rx="3" fill={`url(#${id}b)`} stroke="#7c4a1d" strokeWidth="2"/><path d="M-26,-12 V38 M-40,38 H-6" stroke="#475569" strokeWidth="5" strokeLinecap="round"/></g></g>
    <Ecran y={116} base={1} pistes={[{ fonction: u => salve(u - 1), nom: 'micro 1', couleur: JAUNE, p }, { fonction: u => salve(u - 1 - dt), nom: 'micro 2', couleur: CYAN, p }]} curs={fini ? { c1: 1, c2: 1 + dt, fixe: true, texte: texte || `Δt = ${M.nbf(dt, 1)}${NB}ms` } : undefined}/>
  </svg>;
}

// ══════════ 6. La course : une seconde de trajet ══════════
const Mobile = ({ id }) => { const f = { stroke: ENCRE, strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' }; switch (id) {
  case 'velo': return <g {...f} fill="none"><circle cx="-34" cy="9" r="9" fill="#f8fafc"/><circle cx="-8" cy="9" r="9" fill="#f8fafc"/><path d="M-34,9 L-26,-4 H-12 L-8,9 M-26,-4 L-21,9 L-12,-4" stroke={ORANGE} strokeWidth="3"/><path d="M-27,-6 L-20,-18 L-12,-6 M-20,-18 l6,2" stroke={BLEU} strokeWidth="5"/><circle cx="-16" cy="-24" r="5" fill="#f3c9a5"/></g>;
  case 'voiture': return <g {...f}><path d="M-62,10 V-2 L-50,-5 L-40,-16 H-20 L-10,-5 L0,0 V10 Z" fill="#dc2626"/><path d="M-46,-5 L-38,-13 H-31 V-5 Z M-28,-13 H-21 L-14,-5 H-28 Z" fill="#bae6fd"/><circle cx="-48" cy="11" r="7" fill="#1e293b"/><circle cx="-14" cy="11" r="7" fill="#1e293b"/></g>;
  case 'tgv': return <g {...f}><path d="M-96,-12 H-34 Q-8,-10 0,12 H-96 Z" fill="#64748b"/><path d="M-96,4 H-4" stroke="#38bdf8" strokeWidth="4"/><path d="M-90,-7 h8 v7 h-8 z M-78,-7 h8 v7 h-8 z M-66,-7 h8 v7 h-8 z M-54,-7 h8 v7 h-8 z M-32,-8 q12,1 18,9 h-18 z" fill="#e0f2fe" strokeWidth="1"/></g>;
  case 'avion': return <g {...f}><path d="M-88,-2 L-98,-22 H-86 L-70,-6 H-18 Q-2,-4 0,3 Q-4,9 -18,9 H-70 Q-84,8 -88,-2 Z" fill="#f8fafc"/><path d="M-52,3 L-74,20 H-62 L-30,4 Z" fill="#94a3b8"/><path d="M-62,-1 H-26" stroke={BLEU} strokeWidth="2.6" strokeDasharray="4 4"/></g>;
  default: return <g fill="none" stroke={BLEU} strokeLinecap="round"><path d="M-6,-20 q12,20 0,40" strokeWidth="5"/><path d="M-19,-16 q10,16 0,32" strokeWidth="4" opacity="0.75"/><path d="M-31,-12 q8,12 0,24" strokeWidth="3" opacity="0.5"/></g>; } };
const COUREURS = [['velo', 'vélo', 5], ['voiture', 'voiture', 25], ['tgv', 'TGV', 83], ['avion', 'avion de ligne', 250], ['son', 'son dans l’air', M.V_AIR]];
// p : part de la seconde écoulée (0 à 1)
export function SceneCourse({ p, etroit, on, invite }) {
  const id = useId().replace(/:/g, ''), X = m => 112 + m * 1.26, L = 50;
  return <svg viewBox={`0 ${-haut(etroit)} 600 ${320 + haut(etroit)}`} role="img" style={SVG} aria-label={p >= 1 ? 'Distances parcourues en une seconde : vélo 5 mètres, voiture 25 mètres, TGV 83 mètres, avion de ligne 250 mètres, son dans l’air 340 mètres.' : 'Un vélo, une voiture, un TGV, un avion de ligne et le son, sur la même ligne de départ.'}>
    <Decor id={id} y={-haut(etroit)} h={320} c1="#e0f2fe" c2="#f8fafc"/>
    {COUREURS.map(([k, n, v], i) => { const y = 12 + i * L, x = X(v * p), droite = k === 'son' || k === 'avion'; return <g key={k}><rect x="0" y={y} width="600" height={L - 4} fill={i % 2 ? '#e2e8f0' : '#f1f5f9'} opacity="0.9"/><path d={`M${X(0)},${y + 23} H${x}`} stroke={k === 'son' ? BLEU : '#94a3b8'} strokeWidth="5"/><g transform={`translate(${x} ${y + 25})`}><Mobile id={k}/></g>
      <Txt x={droite ? X(0) + 8 : X(120)} y={y + 17} s={17} a="start" c={k === 'son' ? BLEU : ENCRE} halo>{n}</Txt>{p >= 1 && <Txt x={droite ? X(0) + 8 : X(120)} y={y + 40} s={17} a="start" c={ORANGE} halo>{v}{NB}m en 1{NB}s</Txt>}</g>; })}
    <path d={`M${X(0)},8 V262`} stroke={ENCRE} strokeWidth="3" strokeDasharray="7 5"/>
    {[0, 100, 200, 300].map(m => <g key={m}><path d={`M${X(m)},262 v8`} stroke={ENCRE} strokeWidth="2.4"/><Txt x={X(m)} y={287} s={16}>{m}{NB}m</Txt></g>)}<path d={`M${X(0)},262 H596`} stroke={ENCRE} strokeWidth="2.4"/>
    <g {...bouton(on, 'Donner le départ')}><rect x="6" y="266" width="92" height="50" fill="transparent"/>{invite && <Pulse x={52} y={291} r={34}/>}<rect x="6" y="272" width="80" height="40" rx="12" fill={VERT} stroke="#14532d" strokeWidth="2"/><Txt x={46} y={298} s={16.5} c="#fff">{p > 0 ? 'rejouer' : 'départ'}</Txt></g>
    <Txt x={590} y={311} a="end" c={ORANGE}>temps écoulé : {M.nbf(p, 1)}{NB}s</Txt>
  </svg>;
}

// ══════════ 7. L'orage (ou le feu d'artifice) ══════════
// d : distance en km ; s : temps écoulé depuis l'éclair (null : rien) ; dtTxt, dTxt : textes imposés (défi) ; feu : feu d'artifice ; fixe : schéma sans échelle
export function SceneOrage({ d = 2.04, s = null, etroit, on, lancer, invite, dtTxt, dTxt, feu, fixe }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), XO = 512, ECH = 122, x = fixe ? 130 : XO - d * ECH, Dt = d * 1000 / M.V_AIR, arrive = s !== null && s >= Dt, k = s === null ? 0 : Math.min(1, s / Dt), flash = s !== null && s < 0.5, front = x + k * (XO - 26 - x), sol = 236;
  return <svg ref={ref} viewBox={`0 ${-haut(etroit)} 600 ${300 + haut(etroit)}`} role="img" style={SVG} {...(on ? gestes : {})} aria-label={`${feu ? 'Un feu d’artifice' : 'Un orage'} au loin et une personne qui écoute. ${dtTxt ? `Retard du son : ${dtTxt}.` : s === null ? 'Le chronomètre est à zéro.' : arrive ? `Le bruit est arrivé après ${M.nbf(Dt, 1)} secondes.` : 'Le son est en route.'}`}>
    <Decor id={id} y={-haut(etroit)} h={300} c1={flash ? '#a5b4fc' : '#1e293b'} c2={flash ? '#eef2ff' : '#64748b'}/>
    <path d={`M0,${sol} L60,196 L130,${sol - 16} L210,186 L300,${sol - 12} L390,200 L470,${sol - 14} L560,190 L600,${sol - 20} V${sol} Z`} fill="#334155"/><rect y={sol} width="600" height="64" fill="#3f6212"/><path d={`M0,${sol} H600`} stroke="#1a2e05" strokeWidth="2"/>
    {s !== null && !arrive && <g fill="none" stroke="#fde68a" strokeLinecap="round">{[0, 14, 28].map(e => (front - e > x + 8 ? <path key={e} d={`M${front - e},${148 + e} q18,${44 - e} 0,${88 - 2 * e}`} strokeWidth={5 - e / 12} opacity={1 - e / 45}/> : null))}</g>}
    <g transform={`translate(${XO + 14} 172) scale(0.72)`}><Auditeur x={0} y={0} entend={arrive}/></g>
    {feu ? <g transform={`translate(${x} 92)`}>{Array.from({ length: 16 }, (_, i) => <g key={i} transform={`rotate(${22.5 * i})`}><path d="M0,-14 V-52" stroke={i % 2 ? '#f472b6' : JAUNE} strokeWidth="4" strokeLinecap="round" strokeDasharray="12 5"/><circle cy="-60" r="4" fill={i % 2 ? '#f9a8d4' : '#fde68a'}/></g>)}<circle r="7" fill="#fff"/><path d="M0,14 V140" stroke="#fef3c7" strokeWidth="2" strokeDasharray="3 7"/></g>
      : <g {...(on ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'data-nuage': 1, 'aria-label': 'Distance de l’orage', 'aria-valuemin': 0.3, 'aria-valuemax': 3.4, 'aria-valuenow': d, 'aria-valuetext': `${M.nbf(d, 1)} kilomètre`, onPointerDown: prendre(q => on(borner(Math.round((XO - q.X) / ECH * 10) / 10, 0.3, 3.4))), onKeyDown: fleches(q => on(borner(Number((d - 0.1 * q).toFixed(1)), 0.3, 3.4))) } : bouton(lancer, 'Déclencher l’éclair'))}>
        <rect x={x - 70} y="8" width="140" height="120" fill="transparent"/>{invite && <Pulse x={x} y={66} r={50}/>}
        {(flash || fixe) && <path d={`M${x + 4},92 L${x - 16},148 H${x} L${x - 14},${sol} L${x + 22},134 H${x + 6} L${x + 20},92 Z`} fill="#fef08a" stroke="#f59e0b" strokeWidth="2.4"/>}
        <path className={on ? 'fo-anneau' : undefined} d={`M${x - 56},100 q-22,-4 -16,-26 q4,-14 20,-14 q2,-26 30,-26 q16,-18 38,-6 q20,2 22,22 q24,2 22,26 q-2,22 -24,24 z`} transform={`translate(${-2} 0)`} fill={flash ? '#e2e8f0' : '#94a3b8'} stroke="#334155" strokeWidth="2.6"/>
        {on && <path d={`M${x - 24},72 l11,-7 v14 z M${x + 20},72 l-11,-7 v14 z`} fill={ENCRE}/>}</g>}
    <g transform={`translate(${x > 270 ? 16 : 404} 12)`}><rect width="164" height="60" rx="10" fill={ENCRE} stroke="#94a3b8" strokeWidth="2"/><Txt x={82} y={22} s={16} c="#e2e8f0">retard du son</Txt><Txt x={82} y={49} s={22} c="#4ade80">Δt = {dtTxt || `${M.nbf(s === null ? 0 : Math.min(s, Dt), 1)}${NB}s`}</Txt></g>
    <path d={`M${x + 4},262 H${XO + 10}`} stroke="#fdba74" strokeWidth="3"/><path d={`M${x - 2},262 l13,-6 v12 z M${XO + 16},262 l-13,-6 v12 z`} fill="#fdba74"/><Txt x={(x + XO) / 2} y={288} s={18} c="#fed7aa">d = {dTxt || '?'}</Txt>
  </svg>;
}

// ══════════ 8. Les tubes : même distance, milieux différents ══════════
// lanes : [{ Nom, v (null : vide), fond, trait, dtTxt }] ; p : part de l'animation (0 à 1 : le plus lent arrive à 1) ; dTxt : distance écrite
export function SceneTubes({ lanes, d, p, etroit, dTxt }) {
  const id = useId().replace(/:/g, ''), max = Math.max(...lanes.map(l => (l.v ? d / l.v : 0))) || 1, L = 74, H = 60 + L * lanes.length, XA = 104, XF = 552;
  return <svg viewBox={`0 ${-haut(etroit)} 600 ${H + haut(etroit)}`} role="img" style={SVG} aria-label={`Un coup est donné au bout d’un tube de ${dTxt} : ${lanes.map(l => `${l.Nom} : ${l.dtTxt || (l.v ? M.duree(d / l.v, 2) : 'le son ne passe pas')}`).join(' ; ')}.`}>
    <Decor id={id} y={-haut(etroit)} h={H}/>
    {lanes.map((l, i) => { const y = 12 + i * L, Dt = l.v ? d / l.v : Infinity, te = p * max, a = Math.min(1, te / Dt), x = XA + 8 + a * (XF - XA - 16), fini = a >= 1, coup = p > 0 && te < 0.12 * max; return <g key={l.Nom}>
      <Txt x={8} y={y + 32} a="start" c={l.trait}>{l.Nom}</Txt>
      <rect x={XA} y={y + 4} width={XF - XA} height="42" rx="10" fill={l.fond} stroke={l.trait} strokeWidth="3"/><path d={`M${XA + 12},${y + 12} H${XF - 12}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7"/>
      {!l.v && <Txt x={(XA + XF) / 2} y={y + 31} c={GRIS}>aucune matière : le son ne passe pas</Txt>}
      {l.v && p > 0 && !fini && [0, 11, 22].map(e => (x - e > XA + 6 ? <path key={e} d={`M${x - e},${y + 9} q9,16 0,32`} fill="none" stroke={ORANGE} strokeWidth={5 - e / 8} strokeLinecap="round" opacity={1 - e / 34}/> : null))}
      <g transform={`translate(${coup ? XA - 10 : XA - 18} ${y + 25})`}><rect x="-12" y="-11" width="18" height="22" rx="4" fill="#1e293b"/></g>
      <g transform={`translate(${XF + 20} ${y + 25})`}><circle r="15" fill={fini ? '#4ade80' : '#e2e8f0'} stroke={ENCRE} strokeWidth="2.4"/><path d="M-4,-7 q9,-2 8,6 q-1,6 -7,6" fill="none" stroke={ENCRE} strokeWidth="2.4"/></g>
      {l.v && <Txt x={XF - 4} y={y + 65} a="end" c={VERT}>Δt = {l.dtTxt || (p > 0 ? M.duree(Math.min(te, Dt), 2) : `0${NB}s`)}</Txt>}</g>; })}
    <path d={`M${XA + 6},${H - 32} H${XF - 6}`} stroke={ORANGE} strokeWidth="2.6"/><path d={`M${XA},${H - 32} l12,-6 v12 z M${XF},${H - 32} l-12,-6 v12 z`} fill={ORANGE}/><Txt x={(XA + XF) / 2} y={H - 10} s={18} c={ORANGE}>d = {dTxt}</Txt>
  </svg>;
}
export const StyleEmission = () => <style>{`.se3-clic { cursor: pointer; outline: none; } .se3-clic:focus-visible > rect:first-child { stroke: #0f172a; stroke-width: 3; stroke-dasharray: 6 4; }`}</style>;
