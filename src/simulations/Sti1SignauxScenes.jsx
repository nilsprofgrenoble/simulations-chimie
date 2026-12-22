/* eslint-disable react-refresh/only-export-components */
// Scènes et schémas de la simulation 472 « Signaux périodiques : valeur moyenne, valeur efficace » (première STI2D).
// L'oscilloscope et le multimètre sont dans Sti2dAppareils.jsx (communs aux simulations d'électricité de STI2D).
import { useId } from "react";
import { KIT } from "../commun";
import { Fil } from "./elecCommun";
import { Oscillo, Multimetre, texteTemps } from "./Sti2dAppareils";
import * as M from "./sti1SignauxModele";

const { NB, nbf } = M;
export const ORANGE = '#c2410c', ROUGE = '#dc2626', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 42 : 0);                          // téléphone : place des boutons « agrandir » et « Replier »
const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ══════════ 1. Le rétroviseur : le givre fond d'autant plus vite que la puissance moyenne est grande ══════════
export const DUREE_FONTE = 14;                                     // une boucle de l'animation, en secondes
// Part de givre restante après t secondes d'animation : 6,0 W dégagent la vitre en 10 s (animation accélérée)
export const givre = (p, t) => borner(1 - p * (t % DUREE_FONTE) / 60);
// Rétroviseur dessiné dans un cadre 210 × 140 ; g : givre restant (0 à 1) ; chauffe : éclat du fil chauffant (0 à 1)
export function Retro({ g, chauffe }) {
  const id = useId().replace(/:/g, ''), r = (1 - g) * 128;
  const vitre = 'M40,24 Q108,12 176,24 Q190,28 188,46 L180,100 Q177,114 162,116 L52,116 Q36,115 33,100 L26,44 Q25,28 40,24 Z';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d4ed8"/><stop offset="1" stopColor="#172554"/></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#93c5fd"/><stop offset="0.55" stopColor="#fde7c8"/></linearGradient>
        <radialGradient id={`${id}t`} gradientUnits="userSpaceOnUse" cx="107" cy="68" r={Math.max(1, r)}><stop offset="0.72" stopColor="#000"/><stop offset="1" stopColor="#fff"/></radialGradient>
        <mask id={`${id}g`}><rect width="210" height="140" fill={r > 1 ? `url(#${id}t)` : '#fff'}/></mask>
        <clipPath id={`${id}v`}><path d={vitre}/></clipPath>
      </defs>
      <path d="M30,8 Q108,-6 186,8 Q208,14 205,42 L196,106 Q191,130 166,131 L48,131 Q22,130 17,106 L8,44 Q6,14 30,8 Z" fill={`url(#${id}a)`} stroke="#0f172a" strokeWidth="2.5"/>
      <path d="M36,12 Q108,-1 180,12" fill="none" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" opacity="0.7"/>
      <g clipPath={`url(#${id}v)`}>
        <rect width="210" height="140" fill={`url(#${id}s)`}/>
        <path d="M0,76 L34,60 L66,74 L104,56 L150,74 L210,58 V140 H0 Z" fill="#4d7c6f"/>
        <path d="M94,76 H114 L166,140 H36 Z" fill="#475569"/><path d="M104,80 v8 M104,96 v12 M104,116 v18" stroke="#f8fafc" strokeWidth="3"/>
        <g transform="translate(118 84)"><rect x="0" y="6" width="28" height="13" rx="4" fill="#dc2626"/><path d="M5,7 L9,0 H19 L23,7 Z" fill="#fecaca" stroke="#dc2626" strokeWidth="1.5"/><circle cx="6" cy="14" r="2.2" fill="#fef9c3"/><circle cx="22" cy="14" r="2.2" fill="#fef9c3"/></g>
        {/* givre */}
        <g mask={`url(#${id}g)`}>
          <rect width="210" height="140" fill="#eef6fd" opacity="0.93"/>
          {[[46, 40, 12], [84, 32, 9], [126, 40, 12], [166, 36, 9], [60, 76, 10], [104, 66, 13], [148, 72, 11], [172, 92, 8], [48, 102, 9], [86, 102, 10], [128, 102, 11]].map(([x, y, s]) => <g key={`${x}`} stroke="#9cc4e4" strokeWidth="1.6" strokeLinecap="round">
            {[0, 60, 120].map(a => <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}><line x1={-s} x2={s} y1="0" y2="0"/><path d={`M${s * 0.55},0 l3,-3 M${s * 0.55},0 l3,3 M${-s * 0.55},0 l-3,-3 M${-s * 0.55},0 l-3,3`}/></g>)}</g>)}
        </g>
        {/* fil chauffant, derrière la vitre */}
        <path d="M40,38 H170 q8,0 8,8 t-8,8 H44 q-8,0 -8,8 t8,8 H166 q8,0 8,8 t-8,8 H48 q-8,0 -8,8 t8,8 H160" fill="none" stroke={chauffe > 0.02 ? '#ea580c' : '#64748b'} strokeWidth="3" opacity={chauffe > 0.02 ? 0.35 + 0.65 * chauffe : 0.4}/>
      </g>
      <path d={vitre} fill="none" stroke="#0f172a" strokeWidth="2.5"/>
    </g>);
}
export function SceneRetro({ g, chauffe, etroit = false }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 460 190" role="img" style={{ ...SVG, maxWidth: 540 }} aria-label={`Rétroviseur d’une voiture en hiver : un fil chauffant est placé derrière la vitre. ${g > 0.9 ? 'La vitre est givrée.' : g > 0.05 ? 'Le givre fond.' : 'La vitre est dégagée.'}`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cbd5e1"/><stop offset="1" stopColor="#f1f5f9"/></linearGradient></defs>
      <rect width="460" height="190" fill={`url(#${id})`}/>
      {[[250, 24], [420, 60], [300, 160], [440, 130], [20, 150], [372, 22], [14, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" fill="#fff"/>)}
      {/* portière et montant de la vitre */}
      <path d="M0,190 V128 Q60,116 120,120 L210,126 V190 Z" fill="#2563eb"/><path d="M0,128 Q60,116 120,120 L210,126" fill="none" stroke="#1e3a8a" strokeWidth="4"/>
      <path d="M0,124 V6 L52,22 L104,118 Q50,114 0,124 Z" fill="#bfdbfe" stroke="#334155" strokeWidth="4"/>
      <path d="M96,138 L150,108 L150,134 L112,152 Z" fill="#172554"/>
      <g transform="translate(112 14) scale(1.14)"><Retro g={g} chauffe={chauffe}/></g>
      <g fontSize={etroit ? 17 : 14.5} fontWeight="800" fill={ENCRE} {...lisible}>
        <text x="372" y="66">givre</text><path d="M368,62 L324,52" stroke={ENCRE} strokeWidth="1.8" fill="none"/>
        <text x="372" y="112">résistance</text><text x="372" y={etroit ? 131 : 129}>chauffante</text><path d="M368,108 L318,103" stroke={ENCRE} strokeWidth="1.8" fill="none"/>
      </g>
    </svg>);
}

// ══════════ 2. Le schéma : batterie, interrupteur électronique, résistance ; appareil branché aux bornes ══════════
// ferme : interrupteur fermé ; ph : phase des charges ; appareil : null, 'oscillo' ou 'V'
export function SchemaRetro({ ferme, ph, etroit, appareil = null, fleche = true, maxWidth = 540 }) {
  const W = 460, H = etroit ? 214 : 226, xb = 66, xr = 260, yh = 56, yb = H - 34, ym = (yh + yb) / 2, xa = 388;
  const pts = [[xb, yb], [xb, yh], [xr, yh], [xr, yb], [xb, yb]];
  return (
    <svg viewBox={`${appareil ? 0 : -48} ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#fff', border: `1px solid ${KIT.bord}` }}
      aria-label={`Schéma : une batterie de 12 V, un interrupteur électronique ${ferme ? 'fermé' : 'ouvert'} et une résistance en série${appareil ? ` ; ${appareil === 'V' ? 'le multimètre' : 'l’oscilloscope'} est branché aux bornes de la résistance` : ''}.`}>
      <Fil pts={pts} v={34} ph={ph} couleur={ferme ? '#f59e0b' : '#94a3b8'} rayon={4.2}/>
      {/* batterie */}
      <rect x={xb - 22} y={ym - 16} width="44" height="32" fill="#fff"/>
      <line x1={xb - 22} x2={xb + 22} y1={ym - 8} y2={ym - 8} stroke={ENCRE} strokeWidth="4"/><line x1={xb - 11} x2={xb + 11} y1={ym + 8} y2={ym + 8} stroke={ENCRE} strokeWidth="7"/>
      <line x1={xb} x2={xb} y1={ym - 8} y2={ym - 17} stroke={ENCRE} strokeWidth="3"/><line x1={xb} x2={xb} y1={ym + 8} y2={ym + 17} stroke={ENCRE} strokeWidth="3"/>
      <text x={xb + 28} y={ym + 6} fontSize="17" fontWeight="800" fill={ENCRE}>12{NB}V</text>
      {/* interrupteur électronique */}
      <rect x="128" y={yh - 16} width="66" height="24" fill="#fff"/>
      <rect x="120" y={yh - 27} width="82" height="42" rx="8" fill={ferme ? '#dcfce7' : '#f1f5f9'} stroke={ferme ? VERT : '#94a3b8'} strokeWidth="2" strokeDasharray="6 4"/>
      <line x1="120" x2="138" y1={yh} y2={yh} stroke={ENCRE} strokeWidth="3"/><line x1="184" x2="202" y1={yh} y2={yh} stroke={ENCRE} strokeWidth="3"/>
      <line x1="138" y1={yh} x2={ferme ? 184 : 178} y2={ferme ? yh : yh - 20} stroke={ENCRE} strokeWidth="4" strokeLinecap="round"/><circle cx="138" cy={yh} r="4.5" fill={ENCRE}/><circle cx="184" cy={yh} r="4.5" fill={ENCRE}/>
      <text x="161" y={yh - 34} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ferme ? VERT : GRIS}>interrupteur {ferme ? 'fermé' : 'ouvert'}</text>
      {/* résistance chauffante */}
      <rect x={xr - 13} y={ym - 34} width="26" height="68" rx="2" fill={ferme ? '#fdba74' : '#fff'} stroke={ENCRE} strokeWidth="3"/>
      <text x={xr - 20} y={ym + 6} textAnchor="end" fontSize="17" fontWeight="800" fill={ENCRE} {...lisible}>R = 6,0{NB}Ω</text>
      {fleche && <g><line x1={xr + 30} x2={xr + 30} y1={ym + 38} y2={ym - 28} stroke={BLEU} strokeWidth="3"/><path d={`M${xr + 23},${ym - 26} L${xr + 30},${ym - 40} L${xr + 37},${ym - 26} Z`} fill={BLEU}/><text x={xr + 42} y={ym + 6} fontSize="19" fontWeight="800" fontStyle="italic" fill={BLEU} {...lisible}>u(t)</text></g>}
      {appareil && <g>
        <path d={`M${xr},${yh + 12} H${xa} V${ym - 24} M${xa},${ym + 24} V${yb - 12} H${xr}`} fill="none" stroke={ENCRE} strokeWidth="2.5"/><circle cx={xr} cy={yh + 12} r="4.5" fill={ENCRE}/><circle cx={xr} cy={yb - 12} r="4.5" fill={ENCRE}/>
        {appareil === 'V' ? <g><circle cx={xa} cy={ym} r="24" fill="#fff" stroke={ENCRE} strokeWidth="3"/><text x={xa} y={ym + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={ENCRE}>V</text></g>
          : <g><rect x={xa - 32} y={ym - 24} width="64" height="48" rx="8" fill="#0e2836" stroke={ENCRE} strokeWidth="3"/><path d={`M${xa - 22},${ym + 10} V${ym - 11} H${xa - 13} V${ym + 10} H${xa + 3} V${ym - 11} H${xa + 12} V${ym + 10} H${xa + 22}`} fill="none" stroke="#facc15" strokeWidth="3"/></g>}
        <text x={xa + 9} y={ym + 43} fontSize="15.5" fontWeight="800" fill={ENCRE} {...lisible}>COM</text>
        <text x={xa} y={yh + 2} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={GRIS} {...lisible}>{appareil === 'V' ? 'multimètre' : 'oscilloscope'}</text></g>}
      <text x="20" y={H - 8} fontSize="14" fontWeight="700" fill={GRIS}>mouvement très ralenti</text>
    </svg>);
}

// ══════════ 3. Chronogramme sur papier : tension ou puissance, aires et valeur moyenne ══════════
// traces : [{ pts: [[t en ms, valeur]], c, tirets, ep }] ; aire : { v, ton, n, m, c } rectangles de n périodes ; m = 0 : au niveau haut, m = 1 : étalés sur toute la période ;
// lignes : [{ v, nom, c, dessous }] ; curseur : instant en ms
export function Chronogramme({ traces, tmax = 5, T = 2, yMin = 0, yMax, pas, fin, yNom, yCouleur = BLEU, aire, lignes = [], curseur = null, etroit, pasT = 0.5, decT = 1, maxWidth = 540, label, marge, legende = [] }) {
  const W = 460, H = etroit ? 236 : 290, g = 50, d = 16, h = 38, b = 40, mg = marge ?? haut(etroit);
  const X = t => g + t / tmax * (W - g - d), Y = y => h + (yMax - y) / (yMax - yMin) * (H - h - b);
  const ys = [], yf = [], xs = [];
  for (let k = Math.ceil(yMin / pas - 1e-9); k * pas <= yMax + 1e-9; k++) ys.push(k * pas);
  for (let k = Math.ceil(yMin / fin - 1e-9); k * fin <= yMax + 1e-9; k++) yf.push(k * fin);
  for (let k = 0; k * pasT <= tmax + 1e-9; k++) xs.push(k * pasT);
  const n1 = Math.max(0, ...traces.map(s => s.pts.length));
  return (
    <svg viewBox={`0 ${-mg} ${W} ${H + mg}`} role="img" data-n={n1} style={{ ...SVG, maxWidth, background: '#fff', border: `1px solid ${KIT.bord}` }} aria-label={label || `Graphique : ${yNom} en fonction du temps en millisecondes.`}>
      {yf.map(y => <line key={`f${y}`} x1={g} x2={W - d} y1={Y(y)} y2={Y(y)} stroke="#edf2f7"/>)}
      {xs.map(x => <line key={`v${x}`} x1={X(x)} x2={X(x)} y1={h} y2={H - b} stroke="#dbe4ee"/>)}
      {ys.map(y => <g key={`g${y}`}><line x1={g} x2={W - d} y1={Y(y)} y2={Y(y)} stroke="#c3cedb"/><text x={g - 7} y={Y(y) + 5} textAnchor="end" fontSize="15" fill={GRIS}>{nbf(y, 0)}</text></g>)}
      {xs.filter((_, i) => i % (pasT < 1 ? 2 : 1) === 0).map(x => <text key={x} x={X(x)} y={H - b + 18} textAnchor="middle" fontSize="15" fill={GRIS}>{nbf(x, decT)}</text>)}
      {aire && Array.from({ length: aire.n }, (_, k) => { const w = aire.ton + (T - aire.ton) * aire.m, v = aire.v * aire.ton / w; return <rect key={k} x={X(k * T)} y={Y(v)} width={X(w) - X(0)} height={Y(0) - Y(v)} fill={aire.c} opacity={k ? 0.18 : 0.42} stroke={aire.c} strokeWidth="1.5"/>; })}
      <line x1={g} x2={g} y1={h - 6} y2={H - b} stroke={ENCRE} strokeWidth="1.8"/><line x1={g} x2={W - d} y1={Y(0)} y2={Y(0)} stroke={ENCRE} strokeWidth="1.8"/>
      {traces.map((s, i) => <polyline key={i} points={s.pts.map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke={s.c} strokeWidth={s.ep || 3.4} strokeLinejoin="round" strokeDasharray={s.tirets}/>)}
      {lignes.map(l => <g key={l.nom}><line x1={g} x2={W - d} y1={Y(l.v)} y2={Y(l.v)} stroke={l.c} strokeWidth="2.6" strokeDasharray="9 6"/><text x={W - d - 5} y={Y(l.v) + (l.dessous ? 18 : -7)} textAnchor="end" fontSize="16" fontWeight="800" fill={l.c} {...lisible}>{l.muet ? '' : l.nom}</text></g>)}
      {curseur !== null && (() => { const p = traces[0].pts, i = p.findIndex(([t]) => t > curseur); if (i < 1) return null; const [ta, ua] = p[i - 1], [tb, ub] = p[i]; return <circle cx={X(curseur)} cy={Y(ua + (ub - ua) * (curseur - ta) / (tb - ta || 1))} r="6" fill={traces[0].c} stroke="#fff" strokeWidth="2"/>; })()}
      <text x={etroit && mg ? 56 : 10} y="22" fontSize="16" fontWeight="800" fill={yCouleur}>{yNom}</text>
      {legende.length > 0 && <text x={W - d} y="22" textAnchor="end" fontSize="15" fontWeight="800">{legende.map(([n, c], i) => <tspan key={n} fill={c} dx={i ? 14 : 0}>{n}</tspan>)}</text>}
      <text x={W - d} y={H - 5} textAnchor="end" fontSize="15" fontWeight="700" fill={ENCRE}>temps t (ms)</text>
    </svg>);
}

// ══════════ 4. Deux rétroviseurs côte à côte : tension découpée et tension continue ══════════
export function DeuxRetros({ t, U, ferme, etroit }) {
  const p2 = M.puissance(U), W = 460, H = 214;
  const cadre = (x, titre, l2, g, ch, c) => <g transform={`translate(${x} 0)`}>
    <rect x="4" y="4" width="218" height={H - 8} rx="14" fill="#fff" stroke={c} strokeWidth="2.5"/>
    <text x="113" y="26" textAnchor="middle" fontSize="16" fontWeight="800" fill={c}>{titre}</text>
    <g transform="translate(18 38) scale(0.92)"><Retro g={g} chauffe={ch}/></g>
    <text x="113" y="184" textAnchor="middle" fontSize="16" fontWeight="800" fill={ORANGE}>{l2}</text>
    <text x="113" y="202" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={GRIS}>{g > 0.02 ? `givre restant : ${Math.round(g * 100)}${NB}%` : 'vitre dégagée'}</text></g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 540, background: '#e2e8f0' }}
      aria-label={`Deux rétroviseurs identiques. À gauche, tension en créneaux : 6,0 W en moyenne. À droite, tension continue de ${nbf(U, 1)} V : ${nbf(p2, 1)} W.`}>
      {cadre(0, 'créneaux 0 / 12 V', `6,0${NB}W en moyenne`, givre(6, t), ferme ? 1 : 0, BLEU)}
      {cadre(234, `continu ${nbf(U, 1)}${NB}V`, `${nbf(p2, 1)}${NB}W`, givre(p2, t), borner(p2 / 24), VERT)}
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const ind = (x, y, l, i, c, s = 16, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{l}<tspan fontSize={s * 0.76} dy="4">{i}</tspan></text>;
const axes = (h, y0 = h - 24) => <g><line x1="34" x2="34" y1="10" y2={h - 14} stroke={ENCRE} strokeWidth="2"/><line x1="34" x2="286" y1={y0} y2={y0} stroke={ENCRE} strokeWidth="2"/></g>;
export const SvgCartePeriode = () => (
  <Carte label="Tension en créneaux : la période T est la durée du motif qui se répète." h={132}>
    {axes(132, 100)}<path d="M34,40 H64 V100 H134 V40 H164 V100 H234 V40 H264 V100 H284" fill="none" stroke={BLEU} strokeWidth="3.5"/>
    <path d="M36,22 H132 m-9,-5 l9,5 l-9,5 M45,17 l-9,5 l9,5" fill="none" stroke={ORANGE} strokeWidth="2.4"/><path d="M134,28 V96" stroke={ORANGE} strokeWidth="1.5" strokeDasharray="4 4"/>
    {txt(85, 17, 'T', ORANGE, 17)}{txt(20, 46, 'u', BLEU, 17)}{txt(278, 120, 't', ENCRE, 16)}
  </Carte>);
export const SvgCarteMoy = () => (
  <Carte label="La valeur moyenne est la hauteur du rectangle qui a la même aire que la courbe, sur une période." h={138}>
    {axes(138, 108)}<rect x="34" y="30" width="36" height="78" fill={ORANGE} opacity="0.35"/><rect x="34" y="82" width="108" height="26" fill={VERT} opacity="0.35" stroke={VERT} strokeWidth="2"/>
    <path d="M34,30 H70 V108 H142 V30 H178 V108 H250 V30 H282" fill="none" stroke={BLEU} strokeWidth="3.5"/><path d="M34,82 H284" stroke={VERT} strokeWidth="2.6" strokeDasharray="8 5"/>
    {txt(108, 56, 'même aire', ENCRE, 14)}{ind(212, 74, 'U', 'moy', VERT, 17)}{txt(20, 38, 'u', BLEU, 17)}{txt(278, 128, 't', ENCRE, 16)}
  </Carte>);
const onde = (x0, w, y, a, n) => { let s = ''; for (let i = 0; i <= 60; i++) s += `${i ? 'L' : 'M'}${(x0 + w * i / 60).toFixed(1)},${(y - a * Math.sin(2 * Math.PI * n * i / 60)).toFixed(1)}`; return s; };
export const SvgCarteComposantes = () => (
  <Carte label="Une tension périodique est la somme de sa composante continue, constante, et de sa composante alternative, de valeur moyenne nulle." h={128}>
    {[[8, BLEU], [112, VERT], [216, VIOLET]].map(([x, c], i) => <g key={x}><line x1={x} x2={x} y1="10" y2="92" stroke={ENCRE} strokeWidth="1.8"/><line x1={x} x2={x + 76} y1="76" y2="76" stroke={ENCRE} strokeWidth="1.8"/>
      {i === 0 && <path d={onde(x, 74, 40, 18, 2)} fill="none" stroke={c} strokeWidth="3"/>}{i === 1 && <path d={`M${x},40 h74`} stroke={c} strokeWidth="3"/>}{i === 2 && <path d={onde(x, 74, 76, 18, 2)} fill="none" stroke={c} strokeWidth="3"/>}</g>)}
    {txt(98, 58, '=', ENCRE, 20)}{txt(202, 58, '+', ENCRE, 20)}{txt(46, 116, 'tension u', BLEU, 14)}{txt(150, 116, 'continue', VERT, 14)}{txt(254, 116, 'alternative', VIOLET, 14)}
  </Carte>);
export const SvgCarteEff = () => (
  <Carte label="La valeur efficace est la tension continue qui fournit la même puissance moyenne à la même résistance." h={134}>
    {[[14, 'M26,56 V24 H40 V56 H68 V24 H82 V56 H106', BLEU], [164, 'M176,40 H256', VERT]].map(([x, p, c]) => <g key={x}><rect x={x} y="12" width="122" height="54" rx="8" fill="#f8fafc" stroke={c} strokeWidth="2"/><path d={p} fill="none" stroke={c} strokeWidth="3"/>
      <rect x={x + 41} y="76" width="40" height="17" fill="#fdba74" stroke={ENCRE} strokeWidth="2.2"/><path d={`M${x + 61},66 V76`} stroke={ENCRE} strokeWidth="2"/></g>)}
    {ind(216, 34, 'U', 'eff', VERT, 16)}{txt(150, 46, '=', ENCRE, 22)}{txt(150, 90, 'même R', ENCRE, 13.5)}{txt(150, 124, 'même puissance moyenne', ORANGE, 15)}
  </Carte>);
export const SvgCarteReglages = () => (
  <Carte label="Réglages du multimètre : DC pour la valeur moyenne ; AC pour la composante alternative seule ; AC plus DC pour la valeur efficace." h={132}>
    {[['DC', 'valeur moyenne', VERT], ['AC', 'alternative seule', VIOLET], ['AC+DC', 'valeur efficace', ORANGE]].map(([k, n, c], i) => <g key={k}><rect x="8" y={8 + i * 41} width="84" height="33" rx="8" fill="#fde68a" stroke="#b45309" strokeWidth="2"/>
      <text x="50" y={30 + i * 41} textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>{k}</text><path d={`M98,${24 + i * 41} h22 m-8,-6 l8,6 l-8,6`} fill="none" stroke={ENCRE} strokeWidth="2.4"/>{txt(128, 29 + i * 41, n, c, 16, 'start')}</g>)}
  </Carte>);
export const SvgCarteSinus = () => (
  <Carte label="Sinusoïde sans composante continue : la valeur maximale est le sommet, la valeur efficace est plus basse, la valeur moyenne est nulle." h={142}>
    {axes(142, 72)}<path d={onde(34, 232, 72, 50, 2)} fill="none" stroke={BLEU} strokeWidth="3.5"/>
    <path d="M34,22 H284" stroke={ROUGE} strokeWidth="2" strokeDasharray="6 5"/><path d="M34,36.6 H284" stroke={ORANGE} strokeWidth="2.6" strokeDasharray="9 5"/>
    {ind(124, 16, 'U', 'max', ROUGE, 15)}{ind(238, 58, 'U', 'eff', ORANGE, 16)}{txt(20, 77, '0', ENCRE, 15)}{txt(280, 90, 't', ENCRE, 16)}
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type: 'sti1Sig', titre, vue: 'oscillo', signal, base, cal, zero, repere: [lettres] } ; { vue: 'multi', position, valeur } ; signal2, zero2 : seconde voie, même calibre
export function SchemaSti1Sig({ titre, vue = 'oscillo', signal, base, cal, zero = 0, lettres = [], lignes = [], position = 'off', valeur = null, signal2, zero2 = 0 }) {
  const legende = [titre, ...lignes];
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'oscillo' && <Oscillo etroit marge={0} maxWidth={430} base={base} voies={[{ trace: tm => M.trace(signal, tm), cal, zero }, ...(signal2 ? [{ trace: tm => M.trace(signal2, tm), cal, zero: zero2, couleur: '#7dd3fc' }] : [])]} label={`Oscillogramme. ${titre}. ${cal} V par division, ${texteTemps(base)} par division.`}
        calque={({ X, Y }) => <g>
          {lettres.map(({ l, de, a, v, sens = 'h', dx: ex = 0, dy: ey = 0 }) => <g key={l} stroke="#fff" strokeWidth="2.2" fill="none">
            {sens === 'h' ? <path d={`M${X(de)},${Y(v)} H${X(a)} m-8,-5 l8,5 l-8,5 M${X(de) + 8},${Y(v) - 5} l-8,5 l8,5`}/> : <path d={`M${X(v)},${Y(de)} V${Y(a)} m-5,8 l5,-8 l5,8 M${X(v) - 5},${Y(de) - 8} l5,8 l5,-8`}/>}
            <g stroke="none"><circle cx={(sens === 'h' ? (X(de) + X(a)) / 2 : X(v)) + ex} cy={(sens === 'h' ? Y(v) : (Y(de) + Y(a)) / 2) + ey} r="12" fill="#fff"/><text x={(sens === 'h' ? (X(de) + X(a)) / 2 : X(v)) + ex} y={(sens === 'h' ? Y(v) : (Y(de) + Y(a)) / 2) + ey + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE}>{l}</text></g></g>)}
        </g>}/>}
      {vue === 'multi' && <Multimetre position={position} valeur={valeur} marge={0} maxWidth={400}/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{legende[0]}</strong>{legende.slice(1).map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
