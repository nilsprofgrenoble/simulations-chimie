/* eslint-disable react-refresh/only-export-components */
// Scènes et schémas de la simulation 473 « Régime sinusoïdal : puissance active, puissance apparente et facteur de puissance » (Terminale STI2D).
// L'oscilloscope et le multimètre sont dans Sti2dAppareils.jsx (communs aux simulations d'électricité de STI2D).
import { useId } from "react";
import { KIT } from "../commun";
import { Oscillo } from "./Sti2dAppareils";
import * as M from "./sti2dPuissancesModele";
import { nbf, NB } from "./sti1SignauxModele";

export const ORANGE = '#c2410c', ROUGE = '#dc2626', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
export const C_U = '#facc15', C_I = '#38bdf8';                      // couleurs des voies sur l'écran de l'oscilloscope
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 42 : 0);                          // téléphone : place des boutons « agrandir » et « Replier »
export const BASE = 0.002, RALENTI = 6;                             // 2 ms par division ; une période de 20 ms dure 6 s à l'écran

// ══════════ 1. Les deux appareils, avec leur compteur d'énergie à disque ══════════
// Le disque tourne d'autant plus vite que la puissance active est grande (1 tour en 2 s pour 920 W).
function Compteur({ x, y, P, t, etroit }) {
  const a = (t * P / 920 * 180) % 360, rad = a * Math.PI / 180;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="92" height="62" rx="9" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>
      <rect x="8" y="7" width="76" height="28" rx="5" fill="#0f172a"/>
      <ellipse cx="46" cy="21" rx="31" ry="9" fill="#cbd5e1" stroke="#94a3b8"/>
      <line x1={46 + 31 * Math.cos(rad)} y1={21 + 9 * Math.sin(rad)} x2={46 + 19 * Math.cos(rad)} y2={21 + 5.5 * Math.sin(rad)} stroke={ROUGE} strokeWidth="4" strokeLinecap="round" opacity={Math.sin(rad) > -0.4 ? 1 : 0.25}/>
      <text x="46" y="53" textAnchor="middle" fontSize={etroit ? 15 : 13} fontWeight="800" fill={ENCRE}>compteur</text>
    </g>);
}
function Radiateur({ t }) {
  return (
    <g>
      <rect x="20" y="42" width="120" height="96" rx="14" fill="#f8fafc" stroke="#334155" strokeWidth="3"/>
      <circle cx="68" cy="90" r="34" fill="#1e293b"/>
      <g transform={`rotate(${(t * 500) % 360} 68 90)`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="68" cy="73" rx="8" ry="15" fill="#94a3b8" transform={`rotate(${a} 68 90)`}/>)}</g>
      <circle cx="68" cy="90" r="7" fill="#e2e8f0"/>
      {[60, 72, 84, 96, 108, 120].map(y => <line key={y} x1="28" x2="110" y1={y} y2={y} stroke="#64748b" strokeWidth="1.2" opacity="0.55"/>)}
      <rect x="116" y="60" width="14" height="60" rx="4" fill="#fb923c"/>
      {[0, 1, 2].map(i => { const k = ((t * 0.7 + i / 3) % 1); return <path key={i} d={`M${146 + k * 26},${66 + i * 24} q7,-9 14,0 t14,0`} fill="none" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" opacity={1 - k}/>; })}
    </g>);
}
function LaveLinge({ t }) {
  const id = useId().replace(/:/g, '');
  const a = (t * 160) % 360;
  return (
    <g>
      <defs><radialGradient id={id} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#dbeafe"/><stop offset="1" stopColor="#1e3a5f"/></radialGradient></defs>
      <rect x="30" y="18" width="128" height="126" rx="10" fill="#f8fafc" stroke="#334155" strokeWidth="3"/>
      <rect x="31" y="20" width="126" height="22" fill="#e2e8f0"/><circle cx="48" cy="31" r="6" fill="#64748b"/><rect x="100" y="25" width="44" height="12" rx="3" fill="#0f172a"/>
      <circle cx="94" cy="92" r="44" fill="#94a3b8"/><circle cx="94" cy="92" r="36" fill={`url(#${id})`} stroke="#334155" strokeWidth="2"/>
      <g transform={`rotate(${a} 94 92)`}>
        {[0, 120, 240].map(k => <rect key={k} x="91" y="59" width="6" height="12" rx="3" fill="#e2e8f0" transform={`rotate(${k} 94 92)`}/>)}
        <path d="M70,96 q10,-16 24,-6 t24,2 q-4,24 -24,24 t-24,-20 z" fill="#f472b6" opacity="0.85"/><circle cx="82" cy="100" r="8" fill="#fbbf24"/><circle cx="106" cy="102" r="9" fill="#34d399"/>
      </g>
    </g>);
}
// montre : 'deux', 'radiateur' ou 'moteur' ; mesures : afficher U et I mesurés
export function Appareils({ t, etroit, montre = 'deux', mesures = true }) {
  const deux = montre === 'deux', W = deux ? 460 : 250, H = mesures ? 260 : 224;
  const bloc = (x, cle) => { const a = M.APPAREILS[cle]; return (
    <g key={cle} transform={`translate(${x} 0)`}>
      <rect x="4" y="4" width={222} height={H - 8} rx="14" fill="#fff" stroke="#cbd5e1" strokeWidth="2"/>
      <text x="115" y="24" textAnchor="middle" fontSize={etroit ? 17 : 15} fontWeight="800" fill={ENCRE}>{a.court === 'moteur' ? 'lave-linge' : 'radiateur soufflant'}</text>
      <g transform="translate(12 24)">{cle === 'radiateur' ? <Radiateur t={t}/> : <LaveLinge t={t}/>}</g>
      {mesures && <text x="115" y="188" textAnchor="middle" fontSize={etroit ? 17 : 15} fontWeight="800" fill={BLEU}>230{NB}V · {nbf(a.I, 1)}{NB}A</text>}
      <Compteur x={68} y={mesures ? 194 : 156} P={M.P(a)} t={t} etroit={etroit}/>
    </g>); };
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: deux ? 460 : 250, background: '#f1f5f9' }}
      aria-label={deux ? 'Un radiateur soufflant et un lave-linge, chacun avec son compteur d’énergie. Les deux sont sous 230 V et traversés par 4,0 A. Le disque du compteur du lave-linge tourne deux fois moins vite.' : `Le ${M.APPAREILS[montre].nom} en fonctionnement, avec son compteur d’énergie.`}>
      {deux ? [bloc(0, 'radiateur'), bloc(232, 'moteur')] : bloc(10, montre)}
    </svg>);
}

// ══════════ 2. Le branchement des sondes ══════════
export function SchemaBranchement({ sondes, etroit, appareil = 'appareil', pince = true }) {
  const W = 460, H = 216;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 520, background: '#fff', border: `1px solid ${KIT.bord}` }}
      aria-label={`Une prise reliée à un appareil par deux fils.${sondes ? ' Une sonde de tension est branchée entre les deux fils ; une pince ampèremétrique entoure un seul des deux fils. Les deux sont reliées à l’oscilloscope.' : ''}`}>
      <path d="M70,62 H300 M70,150 H300" fill="none" stroke="#92400e" strokeWidth="5"/><path d="M70,150 H300" fill="none" stroke="#1d4ed8" strokeWidth="5"/>
      <rect x="18" y="40" width="54" height="132" rx="10" fill="#e2e8f0" stroke={ENCRE} strokeWidth="2.5"/><circle cx="45" cy="84" r="7" fill={ENCRE}/><circle cx="45" cy="128" r="7" fill={ENCRE}/><text x="45" y="196" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>prise</text>
      <rect x="300" y="42" width="138" height="128" rx="12" fill="#f8fafc" stroke={ENCRE} strokeWidth="3"/><text x="369" y="112" textAnchor="middle" fontSize="18" fontWeight="800" fill={ENCRE}>{appareil}</text>
      {sondes && <g>
        <path d="M122,62 V90 M122,150 V122" stroke={ENCRE} strokeWidth="2.5"/><circle cx="122" cy="62" r="5" fill={ENCRE}/><circle cx="122" cy="150" r="5" fill={ENCRE}/>
        <rect x="84" y="90" width="76" height="32" rx="7" fill="#fef08a" stroke="#a16207" strokeWidth="2"/><text x="122" y="111" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ENCRE}>sonde u</text>
        {pince && <><ellipse cx="236" cy="62" rx="15" ry="22" fill="none" stroke="#0369a1" strokeWidth="7"/><path d="M236,84 V108" stroke="#0369a1" strokeWidth="5"/>
          <rect x="198" y="108" width="76" height="32" rx="7" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2"/><text x="236" y="129" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ENCRE}>pince i</text></>}
        <text x="185" y="30" textAnchor="middle" fontSize="15" fontWeight="700" fill={GRIS}>vers l’oscilloscope</text>
        <path d="M122,90 C122,54 150,40 160,36 M236,40 C232,36 222,36 214,36" fill="none" stroke={GRIS} strokeWidth="1.5" strokeDasharray="4 4"/>
      </g>}
    </svg>);
}

// Pince multifonction : valeurs efficaces et puissance active (le multimètre commun n'affiche que des tensions)
export function Pince({ mesures, etroit = false, marge }) {
  const W = 360, H = 46 + mesures.length * 52, mg = marge ?? haut(etroit);
  return (
    <svg viewBox={`0 ${-mg} ${W} ${H + mg}`} role="img" style={{ ...SVG, maxWidth: 380 }} aria-label={`Pince multifonction : ${mesures.map(([n, v]) => `${n} = ${v}`).join(', ')}.`}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="24" fill="#f59e0b" stroke="#b45309" strokeWidth="2"/>
      <rect x="14" y="12" width={W - 28} height={H - 24} rx="16" fill="#334155"/>
      <text x={W / 2} y="30" textAnchor="middle" fontSize="14" fontWeight="800" fill="#f8fafc">pince multifonction</text>
      {mesures.map(([n, v], i) => <g key={n}><rect x="28" y={38 + i * 52} width={W - 56} height="44" rx="6" fill="#cfe3d4"/>
        <text x="44" y={67 + i * 52} fontSize="19" fontWeight="800" fill="#14231a">{n}</text><text x={W - 44} y={70 + i * 52} textAnchor="end" fontSize="30" fontWeight="700" fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#14231a">{v}</text></g>)}
    </svg>);
}

// ══════════ 3. Oscilloscope à deux voies : u(t) et i(t) ══════════
export const voies = (a, montrerI = true) => [
  { trace: tm => M.trace(M.u, tm), cal: 100, nom: 'u(t)', couleur: C_U },
  ...(montrerI ? [{ trace: tm => M.trace(t => M.intensite(a, t), tm), cal: 2, unite: 'A', nom: 'i(t)', couleur: C_I }] : []),
];
export function Courbes({ a, montrerI = true, etroit, tx = 0, retardVu = false, calque, ...plus }) {
  const spot = (tx / RALENTI * M.T) % M.T;
  const fleche = ({ X, Y }) => {
    const x1 = X(0.01), x2 = X(0.01 + a.retard), y = Y(0) - 30;
    return <g stroke="#fb923c" strokeWidth="2.6" fill="none"><path d={`M${x1},${Y(0)} V${y - 6} M${x2},${Y(0)} V${y - 6} M${x1},${y} H${x2} m-8,-5 l8,5 l-8,5 M${x1 + 8},${y - 5} l-8,5 l8,5`}/>
      <text x={(x1 + x2) / 2} y={y - 12} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fdba74" stroke="#0e2836" strokeWidth="5" paintOrder="stroke">{nbf(a.retard * 1000, 1)}{NB}ms</text></g>;
  };
  return <Oscillo etroit={etroit} base={BASE} voies={voies(a, montrerI)} spot={spot} calque={p => <g>{retardVu && a.retard > 0.0003 && fleche(p)}{calque && calque(p)}</g>} {...plus}/>;
}

// ══════════ 4. La puissance instantanée p(t), alignée sur le même axe des temps que l'oscilloscope ══════════
// courbes : [{ a, c, nom }] ; moyenne : tracer la ligne de P ; tx : horloge (point qui suit la courbe) ; points : [{ t, v, l }]
export function GrapheP({ courbes, etroit, tx = 0, moyenne = false, points = [], yMin = -600, yMax = 2000, grand = 500, fin = 100, marge, zones = true, lignes = [], tMax = 0.02, maxWidth = 540 }) {
  const id = useId().replace(/:/g, '');
  const x0 = etroit ? 26 : 30, L = 400, W = etroit ? L + 38 : L + 142, H = etroit ? 250 : 270, h = 44, b = 40, mg = marge ?? haut(etroit);
  const X = t => x0 + t / tMax * L, Y = v => h + (yMax - v) / (yMax - yMin) * (H - h - b);
  const ys = [], yf = [];
  for (let k = Math.ceil(yMin / fin - 1e-9); k * fin <= yMax + 1e-9; k++) yf.push(k * fin);
  for (let k = Math.ceil(yMin / grand - 1e-9); k * grand <= yMax + 1e-9; k++) ys.push(k * grand);
  const spot = (tx / RALENTI * M.T) % tMax;
  const tr = courbes.map(c => M.trace(t => M.p(c.a, t), tMax, 240));
  const chemin = pts => pts.map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const aire = chemin(tr[0]) + `L${X(tMax)},${Y(0)}L${X(0)},${Y(0)}Z`;
  return (
    <svg viewBox={`0 ${-mg} ${W} ${H + mg}`} role="img" style={{ ...SVG, maxWidth, background: '#fff', border: `1px solid ${KIT.bord}` }}
      aria-label={`Graphique de la puissance instantanée p(t) en watts en fonction du temps en millisecondes.${moyenne ? courbes.map(c => ` Moyenne : ${nbf(M.P(c.a), 0)} W.`).join('') : ''}`}>
      <defs><clipPath id={`${id}h`}><rect x={x0} y={h} width={L} height={Math.max(0, Y(0) - h)}/></clipPath><clipPath id={`${id}b`}><rect x={x0} y={Y(0)} width={L} height={Math.max(0, H - b - Y(0))}/></clipPath></defs>
      {yf.map(v => <line key={`f${v}`} x1={x0} x2={x0 + L} y1={Y(v)} y2={Y(v)} stroke="#edf2f7"/>)}
      {Array.from({ length: Math.round(tMax / 0.001) + 1 }, (_, i) => <line key={`v${i}`} x1={X(i / 1000)} x2={X(i / 1000)} y1={h} y2={H - b} stroke={i % 2 ? '#edf2f7' : '#d5dfeb'}/>)}
      {zones && <><path d={aire} fill="#22c55e" opacity="0.18" clipPath={`url(#${id}h)`}/><path d={aire} fill="#ef4444" opacity="0.28" clipPath={`url(#${id}b)`}/></>}
      {ys.map(v => <line key={`g${v}`} x1={x0} x2={x0 + L} y1={Y(v)} y2={Y(v)} stroke="#b6c2d1"/>)}
      <line x1={x0} x2={x0} y1={h - 8} y2={H - b} stroke={ENCRE} strokeWidth="1.8"/><line x1={x0} x2={x0 + L} y1={Y(0)} y2={Y(0)} stroke={ENCRE} strokeWidth="1.8"/>
      {courbes.map((c, i) => <path key={i} d={chemin(tr[i])} fill="none" stroke={c.c || ORANGE} strokeWidth="3.4" strokeLinejoin="round"/>)}
      {moyenne && courbes.map((c, i) => <g key={`m${i}`}><line x1={x0} x2={x0 + L} y1={Y(M.P(c.a))} y2={Y(M.P(c.a))} stroke={c.cm || VERT} strokeWidth="2.8" strokeDasharray="9 6"/>
        <text x={x0 + L - 4} y={Y(M.P(c.a)) - 6} textAnchor="end" fontSize="16" fontWeight="800" fill={c.cm || VERT} {...lisible}>moyenne{c.nom ? ` (${c.nom})` : ''}</text></g>)}
      {lignes.map(l => <line key={l.v} x1={x0} x2={x0 + L} y1={Y(l.v)} y2={Y(l.v)} stroke={l.c} strokeWidth="1.8" strokeDasharray="4 4"/>)}
      {ys.map(v => <text key={v} x={x0 + 4} y={Y(v) - 3} fontSize="14" fontWeight="700" fill={GRIS} {...lisible}>{nbf(v, 0)}</text>)}
      {Array.from({ length: Math.round(tMax / 0.004) + 1 }, (_, i) => <text key={i} x={X(i * 0.004)} y={H - b + 18} textAnchor="middle" fontSize="15" fill={GRIS}>{i * 4}</text>)}
      {courbes.map((c, i) => <circle key={`s${i}`} cx={X(spot)} cy={Y(M.p(c.a, spot))} r="6" fill={c.c || ORANGE} stroke="#fff" strokeWidth="2"/>)}
      {points.map(q => <g key={q.t}><circle cx={X(q.t)} cy={Y(q.v)} r="7" fill="#fff" stroke={ROUGE} strokeWidth="3"/><text x={X(q.t) + 10} y={Y(q.v) - 8} fontSize="15.5" fontWeight="800" fill={ROUGE} {...lisible}>{q.l}</text></g>)}
      <text x={etroit && mg ? 56 : 8} y="20" fontSize="16" fontWeight="800" fill={ORANGE}>puissance p (W)</text>
      <text x={x0 + L} y={H - 5} textAnchor="end" fontSize="15" fontWeight="700" fill={ENCRE}>temps t (ms)</text>
    </svg>);
}

// ══════════ 5. Pertes dans la ligne : même puissance active, deux facteurs de puissance ══════════
export function Ligne({ t, etroit, cas = [{ k: 1 }, { k: 0.8 }], P = M.P_LIGNE, courants = true, pertesVues = true }) {
  const W = 460, hl = 126, H = hl * cas.length;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 540, background: '#fff', border: `1px solid ${KIT.bord}` }}
      aria-label={`Deux lignes électriques alimentent des appareils de même puissance active, ${nbf(P, 0)} W. ${cas.map(c => `Facteur de puissance ${nbf(c.k, 2)} : intensité ${nbf(M.courantLigne(P, c.k), 1)} A, pertes ${nbf(M.pertes(M.courantLigne(P, c.k)), 0)} W.`).join(' ')}`}>
      {cas.map((c, n) => {
        const I = M.courantLigne(P, c.k), W_ = M.pertes(I), chaud = Math.min(1, W_ / 60);
        return (
          <g key={n} transform={`translate(0 ${n * hl})`}>
            <text x="12" y="20" fontSize="16" fontWeight="800" fill={ENCRE}>facteur de puissance k = {nbf(c.k, 2)}</text>
            <rect x="12" y="38" width="62" height="56" rx="8" fill="#e2e8f0" stroke={ENCRE} strokeWidth="2"/><text x="43" y="71" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>réseau</text>
            <rect x="350" y="38" width="98" height="56" rx="8" fill="#f8fafc" stroke={ENCRE} strokeWidth="2"/><text x="399" y="62" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ENCRE}>appareil</text><text x="399" y="82" textAnchor="middle" fontSize="15" fontWeight="800" fill={VERT}>{nbf(P, 0)}{NB}W</text>
            {[50, 82].map(y => <g key={y}><line x1="74" x2="350" y1={y} y2={y} stroke={`rgb(${120 + Math.round(120 * chaud)},${90 - Math.round(50 * chaud)},30)`} strokeWidth="7"/>
              {Array.from({ length: 8 }, (_, i) => { const x = 74 + ((i * 34.5 + (y === 50 ? 1 : -1) * t * I * 6) % 276 + 276) % 276; return <circle key={i} cx={x} cy={y} r="3.6" fill="#fde047"/>; })}</g>)}
            {pertesVues && [258, 282, 306, 330].map((x, i) => { const k = (t * 0.8 + i * 0.27) % 1; return <path key={x} d={`M${x},${40 - k * 10} q5,-5 0,-10 t0,-10`} fill="none" stroke="#ea580c" strokeWidth={1.5 + 2 * chaud} opacity={(1 - k) * (0.35 + 0.65 * chaud)}/>; })}
            {courants && <text x="212" y="112" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={BLEU}>I = {nbf(I, 1)}{NB}A{pertesVues && <tspan fill={ORANGE} dx="14">pertes {nbf(W_, 0)}{NB}W</tspan>}</text>}
          </g>);
      })}
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 140, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const ind = (x, y, l, i, c, s = 16, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{l}<tspan fontSize={s * 0.76} dy="4">{i}</tspan></text>;
const onde = (f, x0 = 34, w = 232) => Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${(x0 + w * i / 80).toFixed(1)},${f(i / 80).toFixed(1)}`).join('');
const axes = (h, y0) => <g><line x1="34" x2="34" y1="10" y2={h - 14} stroke={ENCRE} strokeWidth="2"/><line x1="34" x2="286" y1={y0} y2={y0} stroke={ENCRE} strokeWidth="2"/></g>;
export const SvgCarteEfficace = () => (
  <Carte label="Sinusoïde : la valeur maximale est le sommet ; la valeur efficace, celle qu’affiche le multimètre, est plus basse.">
    {axes(140, 72)}<path d={onde(x => 72 - 50 * Math.sin(4 * Math.PI * x))} fill="none" stroke={BLEU} strokeWidth="3.5"/>
    <path d="M34,22 H284" stroke={ROUGE} strokeWidth="2" strokeDasharray="6 5"/><path d="M34,36.6 H284" stroke={ORANGE} strokeWidth="2.6" strokeDasharray="9 5"/>
    {ind(122, 16, 'U', 'max', ROUGE, 15)}{ind(240, 56, 'U', 'eff', ORANGE, 16)}{txt(20, 77, '0', ENCRE, 15)}{txt(278, 90, 't', ENCRE, 16)}
  </Carte>);
export const SvgCarteMoyenne = () => (
  <Carte label="La puissance active est la moyenne de la puissance instantanée p(t).">
    {axes(140, 110)}<path d={onde(x => 110 - 45 * (1 - Math.cos(4 * Math.PI * x)))} fill="none" stroke={ORANGE} strokeWidth="3.5"/>
    <path d="M34,65 H284" stroke={VERT} strokeWidth="2.6" strokeDasharray="9 5"/>{txt(272, 58, 'P', VERT, 17)}{txt(20, 22, 'p', ORANGE, 17)}{txt(278, 130, 't', ENCRE, 16)}
  </Carte>);
export const SvgCarteNegative = () => (
  <Carte label="Quand p(t) est négative, l’appareil renvoie de l’énergie au réseau.">
    {axes(140, 92)}<path d={onde(x => 92 - (28 - 55 * Math.cos(4 * Math.PI * x)))} fill="none" stroke={ORANGE} strokeWidth="3.5"/>
    <path d="M34,64 H284" stroke={VERT} strokeWidth="2.4" strokeDasharray="9 5"/>
    {txt(150, 40, 'reçue', VERT, 15)}{txt(150, 134, 'renvoyée au réseau', ROUGE, 15)}{txt(274, 57, 'P', VERT, 17)}{txt(20, 22, 'p', ORANGE, 17)}
  </Carte>);
export const SvgCarteApparente = () => (
  <Carte label="La puissance apparente S sert à dimensionner les fils, la prise et le disjoncteur." h={112}>
    <rect x="10" y="30" width="60" height="52" rx="8" fill="#e2e8f0" stroke={ENCRE} strokeWidth="2"/>{txt(40, 61, 'réseau', ENCRE, 13)}
    <path d="M70,44 H220 M70,68 H220" stroke="#92400e" strokeWidth="7"/><rect x="220" y="30" width="70" height="52" rx="8" fill="#f8fafc" stroke={ENCRE} strokeWidth="2"/>{txt(255, 61, 'appareil', ENCRE, 13)}
    {txt(145, 24, 'S fixe la taille des fils', ORANGE, 15)}{txt(145, 104, 'P fait tourner le compteur', VERT, 15)}
  </Carte>);
export const SvgCarteFacteur = () => (
  <Carte label="Le facteur de puissance k est la part de la puissance apparente qui est effectivement de la puissance active." h={100}>
    <rect x="14" y="14" width="272" height="30" rx="6" fill="#fed7aa" stroke={ORANGE} strokeWidth="2"/>{txt(150, 35, 'S (V·A)', ORANGE, 16)}
    <rect x="14" y="54" width="136" height="30" rx="6" fill="#bbf7d0" stroke={VERT} strokeWidth="2"/>{txt(82, 75, 'P (W)', VERT, 16)}{txt(222, 75, 'P ≤ S', ENCRE, 16)}
  </Carte>);
export const SvgCartePertes = () => (
  <Carte label="À puissance active égale, un facteur de puissance plus faible impose une intensité plus grande, donc plus de pertes dans les fils." h={120}>
    {[[36, 'k grand', 'peu de courant', 4, VERT], [86, 'k petit', 'beaucoup de courant', 11, ROUGE]].map(([y, a, b, e, c]) => <g key={a}>
      {txt(10, y + 5, a, ENCRE, 15, 'start')}<path d={`M84,${y} H286`} stroke={c} strokeWidth={e}/>{txt(184, y - 12, b, c, 14)}</g>)}
    {txt(150, 114, 'pertes = R × I² dans les fils', ORANGE, 14)}
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type: 'sti2Puis', vue: 'plaque' | 'courbes' | 'p' | 'ligne' | 'releve', titre, … }
export function SchemaSti2Puis({ titre, vue = 'plaque', lignes = [], appareil, valeurs = [] }) {
  const a = appareil && { I: appareil.I, retard: appareil.retard };
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'courbes' && <Oscillo etroit marge={0} maxWidth={430} base={BASE} voies={voies(a)}/>}
      {vue === 'p' && <GrapheP etroit marge={0} maxWidth={430} courbes={[{ a }]}/>}
      {vue === 'ligne' && <Ligne t={0} courants={false} pertesVues={false} cas={[{ k: 1 }]} P={appareil.P}/>}
      {vue === 'releve' && <Pince marge={0} mesures={valeurs.map(v => ['I eff', `${nbf(v, 1)} A`])}/>}
      {vue === 'plaque' && <svg viewBox={`0 0 360 ${54 + lignes.length * 30}`} role="img" aria-label={`Plaque signalétique. ${lignes.join(' ; ')}.`} style={{ width: '100%', maxWidth: 380, display: 'block', margin: '0 auto' }}>
        <rect x="2" y="2" width="356" height={50 + lignes.length * 30} rx="12" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/>
        {[[16, 16], [344, 16], [16, 38 + lignes.length * 30], [344, 38 + lignes.length * 30]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" fill="#94a3b8" stroke="#475569"/>)}
        <text x="180" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>{titre}</text>
        {lignes.map((l, i) => <text key={l} x="34" y={62 + i * 30} fontSize="17" fontWeight="700" fill={ENCRE} fontFamily="ui-monospace, Menlo, Consolas, monospace">{l}</text>)}
      </svg>}
      {vue !== 'plaque' && <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>}
    </figure>);
}
