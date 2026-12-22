/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 481 « Corrosion : comprendre et protéger un métal » (première STI2D).
// Électrons, atomes en boule, textes, flèches : Sti2dPileCommun.jsx. Réutilisable : LoupeCorrosion (surface d'un métal, dioxygène et eau), SceneBateau (coque, blocs, peinture, rayures).
import { useId, useRef, useState } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, Electron, FilElectrons, Boule, METAL, IONS, haut, borner, melange, sur, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import * as M from "./sti1CorrosionModele";

const { METAUX } = M, ROUILLE = '#9a4312', MER = '#0e7490', CORAIL = '#c2413b';
const doux = v => { const x = borner(v); return x * x * (3 - 2 * x); };
const alea = (i, j = 0) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };

// ══════════ 1. Molécules ══════════
const O = ({ x, y, r = 12 }) => <g><circle cx={x} cy={y} r={r} fill="#dc2626" stroke="#fff" strokeWidth="1.6"/><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.24} fill="#fff" opacity="0.5"/></g>;
const H = ({ x, y, r = 7.5 }) => <circle cx={x} cy={y} r={r} fill="#fff" stroke="#64748b" strokeWidth="1.6"/>;
const Mol = ({ x, y, g, k = 1, a = 0 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>{g === 'O2' ? <><O x={-9.5} y={0}/><O x={9.5} y={0}/></> : <><H x={-11} y={8}/><H x={11} y={8}/><O x={0} y={0}/></>}</g>;

// Tache de rouille irrégulière
export function Tache({ x, y, r, n = 0 }) {
  if (r < 0.6) return null;
  const pts = (k, d) => Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 2 * Math.PI, q = r * k * (0.75 + 0.45 * alea(n + d, i)); return `${(x + q * 1.25 * Math.cos(a)).toFixed(1)},${(y + q * 0.85 * Math.sin(a)).toFixed(1)}`; }).join(' ');
  return <g><polygon points={pts(1.15, 3)} fill="#d9803c" opacity="0.75" stroke="#d9803c" strokeWidth="2" strokeLinejoin="round"/><polygon points={pts(0.8, 7)} fill={ROUILLE} stroke={ROUILLE} strokeWidth="2" strokeLinejoin="round"/><polygon points={pts(0.4, 11)} fill="#5f2708"/></g>;
}
// Bloc de métal boulonné ; use : part consommée (0 à 1)
export function BlocMetal({ x, y, k = 'zn', use = 0, l = 56, h = 19, pattes = true }) {
  const id = useId().replace(/:/g, ''), [c, f] = METAL[METAUX[k].m], L = l * (1 - 0.35 * use), Q = h * (1 - 0.62 * use), n = 7;
  const bord = s => Array.from({ length: n + 1 }, (_, i) => { const j = s < 0 ? i : n - i; return `${(x - L / 2 + L * j / n).toFixed(1)},${(y + s * (Q / 2 - use * 4.5 * alea(j, s + 2))).toFixed(1)}`; });
  return <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c}/><stop offset="1" stopColor={f}/></linearGradient></defs>
    {pattes && <><rect x={x - l / 2 - 9} y={y - 3} width={l + 18} height="6" rx="2" fill="#475569"/><circle cx={x - l / 2 - 6} cy={y} r="3.4" fill="#e2e8f0" stroke="#334155"/><circle cx={x + l / 2 + 6} cy={y} r="3.4" fill="#e2e8f0" stroke="#334155"/></>}
    {use < 0.985 && <><polygon points={[...bord(-1), ...bord(1)].join(' ')} fill={`url(#${id})`} stroke="#334155" strokeWidth="1.8" strokeLinejoin="round"/>{L > 34 && Q > 13 && <text x={x} y={y + 5} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ENCRE}>{METAUX[k].m}</text>}</>}
  </g>;
}

// ══════════ 2. La surface du métal à la loupe ══════════
// Le métal est en bas, l'eau en haut. À gauche des atomes sont oxydés, à droite O₂ et H₂O captent les électrons et forment HO⁻.
//   gauche, droite : métaux (clés de METAUX) ; joint : le bloc de gauche est isolé de l'acier ; peinture : 'aucune', 'intacte', 'rayee' ; eau : false = métal au sec
export const DUREE_CORR = 9;
export function LoupeCorrosion({ gauche = 'fe', droite = 'fe', joint = false, peinture = 'aucune', eau = true, t = 0, etroit, noms = true, compte = true, maxWidth = 540 }) {
  const id = useId().replace(/:/g, ''), W = 460, Hh = 268, yS = 150, r = 19.5, pas = 42, u = (Math.max(0, t) % DUREE_CORR) / DUREE_CORR;
  const deux = gauche !== droite || joint, lim = joint ? 156 : gauche === 'zn' || gauche === 'mg' || gauche === 'al' ? 200 : 246, reagit = eau && peinture !== 'intacte';
  const xo = joint ? 236 : deux && lim === 200 ? 98 : 104, xr = joint ? 366 : 342, met = x => (deux && x < lim ? gauche : droite), actif = joint ? droite : met(xo), A = METAUX[actif];
  // atomes : deux rangées ; les deux atomes de surface les plus proches de xo sont ceux qui partent
  const cols = []; if (deux) { for (let x = lim - 21; x > -20; x -= pas) cols.push(x); for (let x = lim + (joint ? 17 : 0) + 21; x < W + 20; x += pas) cols.push(x); } else for (let x = 20; x < W + 20; x += pas) cols.push(x);
  cols.sort((a, b) => a - b);
  const proches = [...cols].filter(x => (joint ? x > lim : true) && met(x) === actif).sort((a, b) => Math.abs(a - xo) - Math.abs(b - xo)).slice(0, 2).sort((a, b) => a - b), parti = reagit && u > 0.2;
  const zA = A.z, nE = 4, fond = u > 0.95 ? (1 - u) / 0.05 : 1, e = [];
  if (reagit && u > 0.2 && u < 0.62) for (let i = 0; i < nE; i++) {
    const v = doux((u - 0.21 - i * 0.035) / 0.3), x0 = proches[i < 2 ? 0 : 1] + (i % 2 ? 8 : -8);
    e.push(sur([[x0, yS + 22], [x0 + 8, yS + 44], [xr - 40 + i * 24, yS + 44], [xr - 33 + i * 22, yS + 6], [xr - 33 + i * 22, 118]], v));
  }
  // O₂ + 2 H₂O deviennent 4 HO⁻ : chaque atome est suivi
  const arr = doux(u / 0.2), y0 = melange(40, 108, arr), re = doux((u - 0.6) / 0.12), mt = doux((u - 0.76) / 0.22), op = fond * borner(u / 0.05);
  const Oa = [[-9.5, 0], [9.5, 0], [-60, 2], [60, 2]], Ob = [[-24, 2], [24, 2], [-74, 0], [74, 0]], Ha = [[-49, 10], [49, 10], [-71, 10], [71, 10]], Hb = [[-14, 10], [34, 10], [-84, 10], [84, 10]];
  const pos = (a, b, i) => [xr + melange(a[i][0], b[i][0], re), y0 + melange(a[i][1], b[i][1], re) - 62 * mt * (i % 2 ? 1 : 0.8)];
  const peint = peinture === 'intacte' ? [[0, W]] : peinture === 'rayee' ? [[0, 44], [432, W]] : [];
  const errantes = [[70, 0, 'O2'], [150, 2.1, 'H2O'], [232, 4.4, 'O2'], [310, 1.2, 'H2O'], [390, 3.3, 'O2']];
  const dit = !eau ? 'Pas d’eau : aucune réaction.' : peinture === 'intacte' ? 'La peinture arrête l’eau et le dioxygène : aucune réaction.' : `Des atomes ${A.m} deviennent des ions ${A.ion} ; les électrons passent dans le métal jusqu’au dioxygène, qui forme avec l’eau des ions HO⁻.`;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${Hh + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: eau ? '#d9eff6' : '#f1f5f9' }} data-loupe={actif} aria-label={`Surface du métal vue à la loupe. ${dit}`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={eau ? '#e4f4f9' : '#f8fafc'}/><stop offset="1" stopColor={eau ? '#b3dcea' : '#eef2f6'}/></linearGradient></defs>
      <rect x="0" y={-haut(etroit)} width={W} height={yS + haut(etroit)} fill={`url(#${id})`}/>
      {deux ? <><rect x="0" y={yS} width={lim} height={Hh - yS} fill={METAL[METAUX[gauche].m][1]} opacity="0.42"/><rect x={lim} y={yS} width={W - lim} height={Hh - yS} fill={METAL[METAUX[droite].m][1]} opacity="0.42"/></> : <rect x="0" y={yS} width={W} height={Hh - yS} fill={METAL[METAUX[droite].m][1]} opacity="0.42"/>}
      {cols.map((x, i) => { const k = met(x), m = METAUX[k].m, trou = parti && proches.includes(x); return <g key={i}>{trou ? <circle cx={x} cy={yS + r + 1} r={r - 2} fill="#fff" opacity="0.6" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4"/> : <Boule x={x} y={yS + r + 1} nom={m} c={METAL[m]} r={r}/>}<Boule x={x} y={yS + r + 1 + 46} nom={m} c={METAL[m]} r={r}/></g>; })}
      {joint && <><rect x={lim} y={yS - 8} width="16" height={Hh - yS + 8} fill="#27272a"/><T x={lim + 6} y={yS - 16} s={15.5} a="end">joint isolant</T></>}
      {peint.map(([a, b]) => <g key={a}><rect x={a} y={yS - 17} width={b - a} height="17" fill={CORAIL}/><rect x={a} y={yS - 17} width={b - a} height="4" fill="#fff" opacity="0.35"/></g>)}
      {peinture === 'intacte' && <T x={W / 2} y={yS - 26} s={16} c="#9f1239">couche de peinture</T>}
      {!reagit && errantes.filter(([, , g]) => eau || g === 'O2').map(([x, d, g], i) => { const v = Math.abs(Math.sin(t * 0.9 + d)); return <Mol key={i} x={x + 12 * Math.sin(t * 0.5 + d)} y={26 + v * (peinture === 'intacte' ? 66 : 92)} g={g} k={0.95} a={20 * Math.sin(t + d)}/>; })}
      {!eau && <T x={W / 2} y={22} s={16} c={GRIS}>air sec : du dioxygène, pas d’eau</T>}
      {reagit && <>
        {proches.map((x, i) => u > 0.2 && <Boule key={x} x={x + (i ? 16 : -10) * doux((u - 0.22) / 0.4)} y={yS + r + 1 - 78 * doux((u - 0.22) / 0.35) - 26 * mt} nom={A.ion} c={IONS[A.ion]} r={r} op={fond}/>)}
        <g opacity={op}>{Ha.map((_, i) => { const [x, y] = pos(Ha, Hb, i); return <H key={i} x={x} y={y}/>; })}{Oa.map((_, i) => { const [x, y] = pos(Oa, Ob, i); return <O key={i} x={x} y={y}/>; })}
          {re < 0.3 ? <><T x={xr} y={y0 - 20} s={16} c={ROUGE}>O₂</T><T x={xr - 62} y={y0 - 20} s={16} c={BLEU}>H₂O</T><T x={xr + 62} y={y0 - 20} s={16} c={BLEU}>H₂O</T></> : re > 0.8 && Oa.map((_, i) => { const [x, y] = pos(Oa, Ob, i); return <T key={i} x={x + 2} y={y - 17} s={15.5} c="#92400e">HO⁻</T>; })}</g>
        {e.map(([x, y], i) => <Electron key={i} x={x} y={y} r={8.5}/>)}
        {compte && u > 0.24 && u < 0.6 && <g><rect x={(xo + xr) / 2 - 24} y={yS + 3} width="56" height="29" rx="14.5" fill="#fff" stroke={VERT} strokeWidth="2"/><T x={(xo + xr) / 2 + 4} y={yS + 23} s={17} c={VERT} halo={false}>4 e⁻</T></g>}
      </>}
      {noms && (deux ? <><T x={joint ? 76 : lim / 2} y={Hh - 7} s={16}>{METAUX[gauche].nom}</T><T x={(lim + W) / 2 + 6} y={Hh - 7} s={16}>{droite === 'fe' ? 'acier (fer)' : METAUX[droite].nom}</T></> : <T x={W / 2} y={Hh - 7} s={16}>{droite === 'fe' ? 'acier (fer)' : METAUX[droite].nom}</T>)}
      {zA === 3 && reagit && <T x={12} y={22} a="start" s={15} c={GRIS}>schéma simplifié</T>}
    </svg>);
}

// ══════════ 3. Le bateau ══════════
const COQUE = 'M52,106 L286,106 Q340,102 410,76 L374,152 Q358,198 300,200 H128 Q104,200 100,178 L64,160 Z';
const TACHES = [[150, 158, 9], [214, 186, 10], [268, 156, 11], [330, 158, 10], [120, 176, 8], [300, 184, 9], [238, 160, 7], [352, 146, 7], [96, 158, 6], [180, 150, 7]];
export const RAYURE = [{ x: 268, y: 166 }];
export const PLACE = [178, 179];                                   // où se fixe le bloc
const RESERVE = [['zn', 58], ['al', 172], ['mg', 288], ['cu', 402]];
// p : rouille (0 à 1) ; use : usure du bloc ; elec : électrons du bloc vers la coque (ph) ; coupe : tôle en coupe sous le bateau ;
// exploration : reserve, onBloc(k ou null), onRayer({x, y})
export function SceneBateau({ t = 0, p = 0, bloc = null, use = 0, contact = true, peinture = 'aucune', rayures = RAYURE, milieu = 'mer', elec = 0, coupe = false, reserve = false, onBloc, onRayer, invite, etroit, titre, maxWidth = 560 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), [pris, setPris] = useState(null), W = 460, Hh = reserve ? 316 : coupe ? 304 : 236, mer = milieu === 'mer', nu = peinture === 'aucune';
  const roule = mer ? 0.9 * Math.sin(t * 1.1) : 0, monte = mer ? 2.4 * Math.sin(t * 1.4) : 0, yM = 138;
  const vague = (y, a, d) => `M-20,${y} ${Array.from({ length: 13 }, (_, i) => `q10,${(i % 2 ? 1 : -1) * a} 20,0 t20,0`).join(' ')}`.replace('M-20', `M${-60 + ((t * 9 + d) % 40)}`);
  const zones = nu ? TACHES : peinture === 'rayee' ? rayures.map(({ x, y }, i) => [x, y, 8, i]) : [];
  const prendre = (k, origine) => ev => { if (!onBloc) return; ev.preventDefault(); ev.stopPropagation(); const { X, Y } = coordSvg(ref.current, ev); try { ref.current.setPointerCapture(ev.pointerId); } catch { /* pointeur déjà relâché */ } setPris({ k, origine, x: X, y: Y, x0: X, y0: Y }); };
  const bouger = ev => { if (!pris) return; const { X, Y } = coordSvg(ref.current, ev); setPris(o => o && { ...o, x: X, y: Y }); };
  const lacher = () => { if (!pris) return; const loin = Math.hypot(pris.x - pris.x0, pris.y - pris.y0) > 9, sousCoque = pris.y < 226; setPris(null);
    if (pris.origine === 'reserve') { if (!loin || sousCoque) onBloc(pris.k); } else if (!loin || !sousCoque) onBloc(null);
    const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 60); };
  const clavier = f => ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const [bx, by] = PLACE, posee = bloc && !(pris && pris.origine === 'coque');
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${Hh + haut(etroit)}`} role={onBloc ? 'group' : 'img'} data-scene-bateau={bloc || 'sans'} style={{ ...SVG, maxWidth, background: mer ? '#e6f3fa' : '#f1ede6', touchAction: onBloc ? 'pan-y' : undefined }} onPointerMove={onBloc ? bouger : undefined} onPointerUp={onBloc ? lacher : undefined} onPointerCancel={onBloc ? () => setPris(null) : undefined}
      aria-label={`Bateau à coque en acier, ${mer ? 'dans l’eau de mer' : 'au sec, sous un hangar'}, ${nu ? 'sans peinture' : peinture === 'rayee' ? 'peint, avec une rayure' : 'peint'}. ${bloc ? `Bloc ${METAUX[bloc].de} sur la coque${use > 0.02 ? `, usé à ${Math.round(use * 100)} %` : ''}. ` : ''}${p > 0.05 && zones.length ? 'De la rouille apparaît sur la coque.' : 'Pas de rouille.'}`}>
      <defs>
        <clipPath id={`${id}b`}><path d={COQUE}/></clipPath>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc4dc"/><stop offset="1" stopColor="#2b7f9f"/></linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3cad2"/><stop offset="1" stopColor="#8b95a1"/></linearGradient>
      </defs>
      {mer ? <><circle cx="410" cy="26" r="13" fill="#fde68a"/><path d="M20,34 q12,-14 26,-4 q14,-10 24,4 Z M330,48 q10,-11 22,-3 q12,-8 20,3 Z" fill="#fff" opacity="0.9"/><rect x="0" y={yM} width={W} height={(reserve || coupe ? 226 : Hh) - yM} fill={`url(#${id}m)`}/></>
        : <><path d="M0,30 L230,-6 L460,30 V24 L230,-12 L0,24 Z" fill="#8a6242"/>{[30, 430].map(x => <rect key={x} x={x - 5} y="26" width="10" height="186" fill="#a9825f"/>)}<rect x="0" y="210" width={W} height={(reserve || coupe ? 226 : Hh) - 210} fill="#b9b2a6"/>{[140, 290].map(x => <path key={x} d={`M${x - 16},212 L${x - 7},197 H${x + 7} L${x + 16},212 Z`} fill="#6b4423"/>)}</>}
      <g transform={`translate(0 ${monte.toFixed(2)}) rotate(${roule.toFixed(3)} 230 150)`}>
        {/* superstructure */}
        <path d="M70,106 V48 H86 V106 M70,56 L112,106" fill="none" stroke="#b45309" strokeWidth="5" strokeLinejoin="round"/>
        <path d="M286,106 V34 M286,40 L226,92 M286,40 L352,94" stroke="#475569" strokeWidth="3" fill="none"/><path d="M286,34 l16,5 l-16,6 Z" fill="#dc2626"/>
        <path d="M132,106 V60 L140,52 H206 L216,66 V106 Z" fill="#f8fafc" stroke="#475569" strokeWidth="2"/><path d="M134,54 L142,45 H210 L218,55 Z" fill="#1d4ed8"/>{[142, 164, 186].map(x => <rect key={x} x={x} y="64" width="17" height="16" rx="2.5" fill="#7dd3fc" stroke="#334155" strokeWidth="1.6"/>)}<rect x="150" y="86" width="14" height="20" fill="#cbd5e1" stroke="#475569"/>
        <circle cx="244" cy="96" r="11" fill="#16a34a" stroke="#14532d" strokeWidth="2"/><path d="M236,90 l16,12 M252,90 l-16,12" stroke="#14532d" strokeWidth="1.5"/>
        <path d="M58,106 V96 H122 M300,103 V92 L396,68 V80" fill="none" stroke="#64748b" strokeWidth="2"/>
        {/* hélice et gouvernail */}
        <path d="M100,186 H80" stroke="#475569" strokeWidth="5"/><g transform="translate(78 186)"><ellipse cx="0" cy="-10" rx="4.5" ry={5 + 6 * Math.abs(Math.cos(mer ? t * 2 : 0.6))} fill="#b98f22" stroke="#7c5c10"/><ellipse cx="0" cy="10" rx="4.5" ry={5 + 6 * Math.abs(Math.cos(mer ? t * 2 : 0.6))} fill="#b98f22" stroke="#7c5c10"/><circle r="4" fill="#7c5c10"/></g><path d="M58,158 h9 v42 h-14 Z" fill={nu ? '#8b95a1' : CORAIL} stroke="#334155" strokeWidth="1.6"/>
        {/* coque */}
        <g clipPath={`url(#${id}b)`} data-coque="1" style={onRayer && !nu ? { cursor: 'crosshair' } : undefined} onClick={onRayer && !nu ? ev => { ev.stopPropagation(); const { X, Y } = coordSvg(ref.current, ev); if (Y > 142) onRayer({ x: Math.round(X), y: Math.round(Y) }); } : undefined}>
          <rect x="40" y="60" width="380" height="150" fill={nu ? `url(#${id}a)` : '#1e4e8c'}/>{!nu && <><rect x="40" y={yM + 2} width="380" height="72" fill={CORAIL}/><rect x="40" y={yM - 3} width="380" height="5" fill="#fff"/></>}
          <path d="M160,60 V210 M240,60 V210 M320,60 V210 M40,170 H400" stroke="#0f172a" strokeWidth="1" opacity="0.18"/><path d="M40,106 H300" stroke="#fff" strokeWidth="5" opacity="0.35"/>
          {peinture === 'rayee' && rayures.map(({ x, y }, i) => <path key={i} d={`M${x - 15},${y - 5} l9,4 l6,-3 l8,6 l9,1`} fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>)}
          {zones.map(([x, y, r], i) => <Tache key={i} x={x} y={y} r={r * 1.35 * doux(p * 1.25 - (nu ? i * 0.025 : 0))} n={i}/>)}
        </g>
        <path d={COQUE} fill="none" stroke="#334155" strokeWidth="2.4" strokeLinejoin="round"/>
        <T x={334} y={122} s={15} c={nu ? ENCRE : '#fff'} halo={false}>Goéland</T>
        {invite === 'coque' && <circle cx={300} cy={172} r="14" fill="#fff" className="fo-pulse" pointerEvents="none"/>}
        {posee && <g {...(onBloc ? { role: 'button', tabIndex: 0, className: 'fo-poignee', 'data-bloc-pose': 1, 'aria-label': `Retirer le bloc ${METAUX[bloc].de}`, onPointerDown: prendre(bloc, 'coque'), onKeyDown: clavier(() => onBloc(null)) } : {})}>
          {onBloc && <rect x={bx - 40} y={by - 22} width="80" height="44" fill="transparent"/>}{!contact && <rect x={bx - 40} y={by - 14} width="80" height="28" rx="6" fill="#27272a"/>}<BlocMetal x={bx} y={by} k={bloc} use={use}/></g>}
        {elec > 0 && <>{[[[210, 178], [345, 158]], [[146, 178], [112, 160]], [[178, 168], [178, 148], [290, 148]]].map((pts, i) => <FilElectrons key={i} pts={pts} ph={elec} couleur="transparent" esp={30} r={5.5}/>)}</>}
      </g>
      {mer && <><path d={vague(yM, 4, 0)} fill="none" stroke="#fff" strokeWidth="2.4" opacity="0.75"/><path d={vague(yM + 74, 3, 17)} fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.25"/><g transform={`translate(${470 - (t * 14) % 520} ${212 + 3 * Math.sin(t * 2)})`} fill="#f8fafc" opacity="0.8"><path d="M0,0 q9,-7 20,0 l7,-5 v10 l-7,-5 q-11,7 -20,0 Z"/></g></>}
      {titre && <T x={W / 2} y={18} s={16} c={GRIS}>{titre}</T>}
      {coupe && <g><rect x="0" y="226" width={W} height={Hh - 226} fill="#f8fafc"/><T x={12} y={252} a="start" s={15.5}>tôle de la</T><T x={12} y={270} a="start" s={15.5}>coque,</T><T x={12} y={288} a="start" s={15.5}>en coupe</T>
        <rect x="104" y="232" width="346" height="66" rx="6" fill="#cfe9f2"/><rect x="104" y="256" width="346" height="42" fill={METAL.Fe[0]} stroke="#475569" strokeWidth="1.6"/>
        {[[150, 13], [206, 19], [268, 26], [330, 17], [392, 21]].map(([x, h], i) => <g key={i}><path d={`M${x - 24},256 Q${x},${256 + 2 * h * p} ${x + 24},256 Z`} fill="#cfe9f2"/><path d={`M${x - 24},256 Q${x},${256 + 2 * h * p} ${x + 24},256 Q${x},${256 + 1.1 * h * p} ${x - 24},256 Z`} fill={ROUILLE} opacity="0.9"/><path d={`M${x - 20},256 q8,${-9 * p} 18,${-3 * p} q12,${-10 * p} 22,${3 * p} Z`} fill="#c2611f"/></g>)}
        <path d="M106,256 H448" stroke="#475569" strokeWidth="1.4" strokeDasharray="5 5"/></g>}
      {reserve && <g><rect x="0" y="226" width={W} height={Hh - 226} fill="#f8fafc"/><T x={W / 2} y={245} s={15} c={GRIS}>réserve : glissez un bloc sur la coque</T>
        {RESERVE.map(([k, x], i) => <g key={k} role="button" tabIndex={0} className="fo-poignee" data-reserve={k} aria-label={`Fixer un bloc ${METAUX[k].de} sur la coque`} onPointerDown={prendre(k, 'reserve')} onKeyDown={clavier(() => onBloc(k))}><rect x={x - 48} y="250" width="96" height="62" rx="10" fill={bloc === k ? '#dcfce7' : '#fff'} stroke={bloc === k ? VERT : '#cbd5e1'} strokeWidth="2"/>{invite === 'bloc' && i === 0 && <circle cx={x} cy="271" r="20" fill="#fb7185" className="fo-pulse"/>}<BlocMetal x={x} y={271} k={k} pattes={false}/><T x={x} y={303} s={15} halo={false}>{METAUX[k].nom}</T></g>)}</g>}
      {pris && <g opacity="0.95" pointerEvents="none"><BlocMetal x={pris.x} y={pris.y} k={pris.k} use={pris.origine === 'coque' ? use : 0}/></g>}
    </svg>);
}

// ══════════ 4. Quatre clous, sept jours ══════════
export const jours = t => { const x = Math.max(0, t) % 11; return x < 1 ? 0 : x < 8 ? x - 1 : 7; };
const Clou = ({ x, y, l = 104, q }) => <g><path d={`M${x - 5},${y + 6} V${y + l - 14} L${x},${y + l} L${x + 5},${y + l - 14} V${y + 6} Z`} fill="#a8adb5" stroke="#475569" strokeWidth="1.5"/><rect x={x - 12} y={y} width="24" height="7" rx="2.5" fill="#a8adb5" stroke="#475569" strokeWidth="1.5"/>{q > 0.02 && Array.from({ length: 9 }, (_, i) => <Tache key={i} x={x + (i % 2 ? 2.5 : -2.5)} y={y + 10 + i * (l - 20) / 9} r={(6 + 3 * alea(i, 5)) * doux(q * 1.2 - i % 3 * 0.08)} n={i}/>)}</g>;
export function SceneTubes({ t, etroit }) {
  const W = 460, Hh = 292, j = jours(t), id = useId().replace(/:/g, '');
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${Hh + haut(etroit)}`} role="img" data-scene-tubes="1" style={{ ...SVG, maxWidth: 540, background: '#f8fafc' }} aria-label="Quatre clous en fer pendant sept jours. A : air sec. B : eau bouillie, sans air. C : eau douce et air. D : eau salée et air.">
      <T x={W / 2} y={24} s={18} c={BLEU}>jour {Math.floor(j + 0.001)}</T>
      {M.TUBES.map((b, i) => { const x = 62 + i * 112, q = M.rouilleTube(b) * j / 7, c = `M${x - 25},52 V194 Q${x - 25},220 ${x},220 Q${x + 25},220 ${x + 25},194 V52`; return <g key={b.l}>
        <defs><clipPath id={`${id}${i}`}><path d={`${c} Z`}/></clipPath></defs>
        <g clipPath={`url(#${id}${i})`}>{b.eau && <><rect x={x - 26} y="88" width="52" height="134" fill="#d5edf6"/><rect x={x - 26} y="88" width="52" height="134" fill="#d9803c" opacity={0.38 * q}/></>}{!b.air && <rect x={x - 26} y="70" width="52" height="18" fill="#facc15" opacity="0.85"/>}{!b.eau && Array.from({ length: 16 }, (_, k) => <circle key={k} cx={x - 20 + (k * 11) % 42} cy={215 - Math.floor(k / 5) * 7} r="4.5" fill="#fff" stroke="#94a3b8"/>)}
          <Clou x={x} y={b.eau ? 100 : 86} q={q}/></g>
        {(!b.eau || !b.air) && <path d={`M${x - 22},38 H${x + 22} L${x + 19},64 H${x - 19} Z`} fill="#8b5e34" stroke="#5b3a1c" strokeWidth="1.5"/>}
        <path d={c} fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round"/><path d={`M${x - 17},98 V186`} stroke="#fff" strokeWidth="3.5" opacity="0.7" strokeLinecap="round"/>
        {!b.air && <><T x={x + 34} y={83} a="start" s={15} c="#a16207">huile</T></>}
        <T x={x} y={244} s={17}>{b.l}</T><T x={x} y={264} s={15.5} c={GRIS}>{b.haut}</T><T x={x} y={282} s={15.5} c={GRIS}>{b.bas}</T></g>; })}
    </svg>);
}

// ══════════ 5. Trois clous dans un gel coloré ══════════
export function SceneGel({ t, etroit }) {
  const W = 460, Hh = 306, id = useId().replace(/:/g, ''), x = Math.max(0, t) % 11, p = doux((x - 0.8) / 6);
  const halo = (cx, cy, rx, ry, c, o) => <ellipse cx={cx} cy={cy} rx={rx * (0.55 + 0.45 * p)} ry={ry * (0.55 + 0.45 * p)} fill={`url(#${id}${c})`} opacity={o * p}/>;
  const clou = y => <g><path d={`M148,${y - 5} H400 L420,${y} L400,${y + 5} H148 Z`} fill="#a8adb5" stroke="#475569" strokeWidth="1.5"/><rect x="141" y={y - 13} width="8" height="26" rx="2.5" fill="#a8adb5" stroke="#475569" strokeWidth="1.5"/></g>;
  const fil = (y, m) => <g>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${246 + i * 9},${y + 8} q5,-3 5,-16`} fill="none" stroke={METAL[m][1]} strokeWidth="6.5" strokeLinecap="round"/>)}{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${245.5 + i * 9},${y + 7} q5,-3 5,-14`} fill="none" stroke={METAL[m][0]} strokeWidth="2.4" strokeLinecap="round"/>)}</g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${Hh + haut(etroit)}`} role="img" data-scene-gel="1" style={{ ...SVG, maxWidth: 540, background: '#f8fafc' }} aria-label="Trois clous en fer dans un gel. Clou seul : bleu à la tête et à la pointe, rose au milieu. Clou entouré de cuivre : bleu plus étendu. Clou entouré de zinc : pas de bleu, du rose le long du clou.">
      <defs>{[['b', '#1d4ed8'], ['r', '#ec4899'], ['w', '#ffffff']].map(([k, c]) => <radialGradient key={k} id={`${id}${k}`}><stop offset="0" stopColor={c} stopOpacity="0.95"/><stop offset="0.55" stopColor={c} stopOpacity="0.6"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>)}</defs>
      {[['clou', 'seul'], ['clou et', 'cuivre'], ['clou et', 'zinc']].map(([a, b], i) => { const y = 48 + i * 86; return <g key={b}>
        <rect x="112" y={y - 38} width="336" height="76" rx="20" fill="#f3ecd2" stroke="#94a3b8" strokeWidth="2.5"/>
        {i === 0 && <>{halo(284, y, 96, 32, 'r', 0.85)}{halo(152, y, 38, 32, 'b', 0.9)}{halo(408, y, 38, 30, 'b', 0.9)}</>}
        {i === 1 && <>{halo(284, y, 74, 36, 'r', 1)}{halo(166, y, 54, 38, 'b', 1)}{halo(396, y, 54, 36, 'b', 1)}</>}
        {i === 2 && <>{halo(190, y, 74, 34, 'r', 0.95)}{halo(376, y, 72, 34, 'r', 0.95)}{halo(284, y, 58, 36, 'w', 1)}</>}
        {clou(y)}{i === 1 && fil(y, 'Cu')}{i === 2 && fil(y, 'Zn')}
        <T x={12} y={y - 2} a="start" s={16}>{a}</T><T x={12} y={y + 17} a="start" s={16}>{b}</T></g>; })}
      <circle cx="96" cy={Hh - 16} r="8" fill="#1d4ed8"/><T x={110} y={Hh - 10} a="start" s={16} c="#1d4ed8">ions Fe²⁺</T><circle cx="262" cy={Hh - 16} r="8" fill="#ec4899"/><T x={276} y={Hh - 10} a="start" s={16} c="#be185d">ions HO⁻</T>
    </svg>);
}

// ══════════ 6. Ce que devient la surface : rouille poreuse, film d'oxyde, métal noble ══════════
const COUCHES = { acier: { n: 'acier', c: METAL.Fe, d: 'rouille poreuse', dc: ROUILLE }, inox: { n: 'inox', c: ['#e2e8ee', '#9aa7b4'], d: 'film d’oxyde', dc: '#0f766e', film: '#14b8a6' }, alu: { n: 'aluminium', c: METAL.Al, d: 'film d’oxyde', dc: '#0f766e', film: '#7dd3fc' }, or: { n: 'or', c: ['#fde68a', '#d4a017'], d: 'aucun oxyde', dc: '#713f12' } };
export function SceneCouches({ metaux = ['acier', 'inox', 'alu', 'or'], t, etroit }) {
  const W = 460, Hh = 262, w = W / metaux.length, p = doux(((Math.max(0, t) % 14) - 0.5) / 8), id = useId().replace(/:/g, ''), yS = 146, seul = metaux.length === 1;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${Hh + haut(etroit)}`} role="img" data-scene-couches={metaux.length} style={{ ...SVG, maxWidth: 540, background: '#d9eff6' }} aria-label={`Surface de métaux dans l’eau aérée, vue en coupe : ${seul ? 'acier sous une couche de rouille' : metaux.map(m => `${COUCHES[m].n}, ${COUCHES[m].d}`).join(' ; ')}.`}>
      <defs>{metaux.map(m => <linearGradient key={m} id={`${id}${m}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={COUCHES[m].c[0]}/><stop offset="1" stopColor={COUCHES[m].c[1]}/></linearGradient>)}</defs>
      <T x={W / 2} y={20} s={15.5} c={MER}>eau et dioxygène dissous</T>
      {metaux.map((m, i) => { const C = COUCHES[m], x0 = i * w, creux = m === 'acier' ? 26 * p : 0, nb = seul ? 7 : 2;
        const fondP = Array.from({ length: 9 }, (_, k) => `${(x0 + w * k / 8).toFixed(1)},${(yS + (k % 8 === 0 && !seul ? 0.3 : 0.5 + 0.7 * alea(k, i)) * creux).toFixed(1)}`);
        return <g key={m}>
          <polygon points={`${fondP.join(' ')} ${x0 + w},${Hh} ${x0},${Hh}`} fill={`url(#${id}${m})`}/>
          {m === 'acier' && <g>{Array.from({ length: seul ? 46 : 13 }, (_, k) => { const col = seul ? k % 23 : k, x = x0 + 9 + (w - 18) * col / (seul ? 22 : 12), y = yS + creux * 0.75 - (seul && k > 22 ? 24 : 7) * p; return <circle key={k} cx={x + 4 * alea(k, 2)} cy={y - 8 * alea(k, 1) * p} r={(6 + 6 * alea(k, 4)) * p} fill={k % 3 ? '#b4561c' : ROUILLE} stroke="#7c3510" strokeWidth="0.8"/>; })}</g>}
          {C.film && <rect x={x0} y={yS - 1} width={w} height="8" fill={C.film}/>}
          {Array.from({ length: nb }, (_, k) => { const g = (k + i) % 2 ? 'H2O' : 'O2', cyc = 4.6, v = ((Math.max(0, t) / cyc + k * 0.37 + i * 0.21) % 1), x = x0 + w * (k + 0.5) / nb, bas = m === 'acier' ? yS + creux * 0.75 - 4 : yS - 14, y = m === 'acier' ? 44 + (bas - 44) * doux(v / 0.85) : 44 + (bas - 44) * (1 - Math.abs(1 - 2 * v)); return <g key={k} opacity={m === 'acier' ? borner((1 - v) * 7) * borner(v * 8) : 1}><Mol x={x} y={y} g={g} k={seul ? 0.72 : 0.68} a={40 * Math.sin(t + k)}/></g>; })}
          {i > 0 && <line x1={x0} x2={x0} y1="30" y2={Hh} stroke="#fff" strokeWidth="4"/>}
          <T x={x0 + w / 2} y={yS + 64} s={17}>{C.n}</T><T x={x0 + w / 2} y={yS + 88} s={15} c={C.dc}>{seul ? 'sous la rouille' : C.d}</T></g>; })}
    </svg>);
}

// ══════════ 7. Deux métaux reliés dans l'eau de mer (défi) ══════════
export function SceneCouple({ gauche, droite, t = 0, ox = null, etroit }) {
  const W = 460, Hh = 262, s = ox === gauche ? 1 : -1, use = ox ? Math.min(0.75, (t % 9) / 9) : 0;
  const plaque = (k, x) => <g><rect x={x - 25 * (ox === k ? 1 - 0.35 * use : 1)} y={62} width={50 * (ox === k ? 1 - 0.35 * use : 1)} height="146" rx="4" fill={METAL[METAUX[k].m][0]} stroke="#334155" strokeWidth="2"/><rect x={x + 8} y={66} width="9" height="138" fill={METAL[METAUX[k].m][1]} opacity="0.6"/><T x={x} y={145} s={19}>{METAUX[k].m}</T><T x={x} y={Hh - 8} s={16}>{METAUX[k].nom}</T></g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${Hh + haut(etroit)}`} role="img" data-scene-couple="1" style={{ ...SVG, maxWidth: 540, background: '#f8fafc' }} aria-label={`Une plaque ${METAUX[gauche].de} et une plaque ${METAUX[droite].de}, reliées par un fil, dans l’eau de mer.`}>
      <rect x="60" y="104" width="340" height="124" fill="#b9e0ec"/><path d={`M60,104 ${Array.from({ length: 17 }, (_, i) => `q5,${(i % 2 ? 1 : -1) * (2.5 + Math.sin(t * 2))} 10,0 q5,0 10,0`).join(' ')}`} fill="none" stroke="#fff" strokeWidth="2.5"/>
      <FilElectrons pts={[[140, 64], [140, 32], [320, 32], [320, 64]]} ph={ox ? t * 46 : 0} sens={s} vide={!ox} ep={5}/>
      {plaque(gauche, 140)}{plaque(droite, 320)}<path d="M58,84 V218 Q58,232 72,232 H388 Q402,232 402,218 V84" fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round"/>
      <T x={230} y={170} s={16} c={MER}>eau de mer</T>{ox ? <><Fleche x1={s > 0 ? 190 : 270} x2={s > 0 ? 270 : 190} y1={56} c={VERT}/><T x={230} y={84} s={16} c={VERT}>électrons</T></> : <T x={230} y={60} s={16} c={GRIS}>fil métallique</T>}
    </svg>);
}

// Le classement des métaux, du plus au moins facile à oxyder
export function Classement({ choisis = [] }) {
  const n = M.ORDRE.length;
  return <svg viewBox="0 -4 460 96" role="img" style={{ ...SVG, maxWidth: 480, background: '#fff' }} aria-label={`Dans l’eau de mer, du métal qui cède le plus facilement ses électrons à celui qui les cède le moins : ${M.ORDRE.map(k => METAUX[k].nom).join(', ')}.`}>
    {M.ORDRE.map((k, i) => { const x = 46 + i * 368 / (n - 1), on = choisis.includes(k); return <g key={k}><circle cx={x} cy="26" r="21" fill={METAL[METAUX[k].m][0]} stroke={on ? ORANGE : '#475569'} strokeWidth={on ? 4.5 : 2}/><T x={x} y={32} s={16} halo={false}>{METAUX[k].m}</T></g>; })}
    <Fleche x1={440} x2={20} y1={62} c={VERT}/><T x={230} y={84} s={15.5} c={VERT}>cède plus facilement ses électrons</T>
  </svg>;
}

// ══════════ 8. Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
export const CarteOxydation = () => (
  <div><svg viewBox="0 -28 300 188" role="img" style={CARTE} aria-label="Corrosion : le métal cède des électrons, il est oxydé ; le dioxygène les capte en présence d’eau, il est réduit.">
    <rect x="10" y="-4" width="280" height="66" rx="8" fill="#d9eff6"/><rect x="10" y="62" width="280" height="40" fill={METAL.Fe[0]} stroke="#475569" strokeWidth="1.6"/>
    <circle cx="66" cy="30" r="21" fill={IONS['Fe²⁺']}/><C x={66} y={35} s={15} c="#fff">Fe²⁺</C><path d="M66,76 V58 m-5,7 l5,-8 l5,8" stroke={ENCRE} strokeWidth="2.4" fill="none"/><Mol x={232} y={26} g="O2" k={1.1}/><C x={196} y={32} s={15} c={ROUGE}>O₂</C><C x={232} y={54} s={14} c={BLEU}>et eau</C>
    <Fleche x1={96} x2={204} y1={88} c={VERT} ep={3}/><C x={150} y={80} s={14.5} c={VERT}>électrons</C>
    <C x={74} y={124} s={15} c={ORANGE}>métal : oxydé</C><C x={222} y={124} s={15} c={BLEU}>O₂ : réduit</C><C x={150} y={148} s={14} w={600}>Il faut de l’eau et du dioxygène.</C>
  </svg></div>);
export const CarteEquation = () => (
  <div><svg viewBox="0 -28 300 162" role="img" style={CARTE} aria-label="Corrosion du fer : 2 Fe + O₂ + 2 H₂O donne 2 Fe²⁺ + 4 HO⁻. Autant d’électrons cédés que captés.">
    <C x={14} y={6} a="start" s={15}>Fe → Fe²⁺ + <tspan fill={VERT}>2 e⁻</tspan></C><C x={288} y={6} a="end" c={ORANGE}>× 2</C>
    <C x={14} y={34} a="start" s={15}>O₂ + 2 H₂O + <tspan fill={VERT}>4 e⁻</tspan> → 4 HO⁻</C><C x={288} y={34} a="end" c={ORANGE}>× 1</C>
    <line x1="14" x2="286" y1="48" y2="48" stroke="#334155" strokeWidth="2"/><C x={150} y={76} s={14.5}>2 Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 HO⁻</C>
    <C x={150} y={102} s={14} w={600}>Puis Fe²⁺ et HO⁻ donnent la rouille,</C><C x={150} y={120} s={14} w={600}>poreuse : elle ne protège pas le fer.</C>
  </svg></div>);
export const CarteBarriere = () => (
  <div><svg viewBox="0 -28 300 148" role="img" style={CARTE} aria-label="Barrière : peinture, vernis, émail ou graisse empêchent l’eau et le dioxygène d’atteindre le métal ; une rayure rouvre le passage.">
    <rect x="12" y="58" width="130" height="32" fill={METAL.Fe[0]} stroke="#475569" strokeWidth="1.5"/><rect x="12" y="48" width="130" height="10" fill={CORAIL}/><Mol x={50} y={14} g="O2" k={0.8}/><Mol x={104} y={14} g="H2O" k={0.8}/><path d="M50,26 V42 m-5,-7 l5,7 l5,-7 M104,28 V42 m-5,-7 l5,7 l5,-7" stroke={ENCRE} strokeWidth="2" fill="none"/>
    <rect x="158" y="58" width="130" height="32" fill={METAL.Fe[0]} stroke="#475569" strokeWidth="1.5"/><path d="M158,48 H206 V58 H158 Z M240,48 H288 V58 H240 Z" fill={CORAIL}/><Mol x={222} y={14} g="O2" k={0.8}/><path d="M222,26 V50 m-5,-7 l5,7 l5,-7" stroke={ENCRE} strokeWidth="2" fill="none"/><Tache x={223} y={60} r={11} n={2}/>
    <C x={77} y={110} s={15} c={VERT}>barrière : protégé</C><C x={223} y={110} s={15} c={ROUGE}>rayure : attaqué</C>
  </svg></div>);
export const CarteResistants = () => (
  <div><svg viewBox="0 -54 300 184" role="img" style={CARTE} aria-label="Métaux qui résistent : inox et aluminium, protégés par un film d’oxyde mince et étanche ; or et platine, métaux nobles, qui ne s’oxydent pas.">
    <rect x="12" y="22" width="130" height="42" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5"/><rect x="12" y="15" width="130" height="8" fill="#14b8a6"/><C x={77} y={6} s={14} c="#0f766e">film d’oxyde étanche</C><C x={77} y={50} s={16}>inox</C>
    <rect x="158" y="22" width="130" height="42" fill="#fcd34d" stroke="#a16207" strokeWidth="1.5"/><C x={223} y={6} s={14} c={GRIS}>pas d’oxydation</C><C x={223} y={50} s={16}>or</C>
    <C x={77} y={86} s={14} w={600}>aluminium, titane</C><C x={77} y={104} s={14} w={600}>aussi</C><C x={223} y={86} s={14} w={600}>platine aussi :</C><C x={223} y={104} s={14} w={600}>métaux nobles</C>
  </svg></div>);
export const CarteAnode = () => (
  <div><svg viewBox="0 -28 300 178" role="img" style={CARTE} aria-label="Anode sacrificielle : un métal qui cède plus facilement ses électrons que le fer, relié à l’acier et dans la même eau. Il s’oxyde à la place du fer.">
    <rect x="10" y="-4" width="280" height="58" rx="8" fill="#d9eff6"/><rect x="104" y="54" width="186" height="40" fill={METAL.Fe[0]} stroke="#475569" strokeWidth="1.6"/><rect x="24" y="34" width="80" height="60" rx="4" fill={METAL.Zn[0]} stroke="#475569" strokeWidth="1.6"/>
    <C x={64} y={56} s={15}>zinc</C><C x={246} y={86} s={15}>acier</C><circle cx="56" cy="14" r="16" fill={IONS['Zn²⁺']}/><C x={56} y={19} s={13.5} c="#fff">Zn²⁺</C><Mol x={228} y={22} g="O2"/><Fleche x1={78} x2={208} y1={76} c={VERT} ep={3}/><C x={150} y={69} s={14} c={VERT}>électrons</C>
    <C x={150} y={117} s={14.5} c={ORANGE}>Le zinc est oxydé à la place du fer.</C><C x={150} y={138} s={14} w={600}>Il doit toucher l’acier et l’eau.</C>
  </svg></div>);

// ══════════ 9. Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti1Corr({ titre, vue, metal = 'fe', lignes = [] }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' }, acier = METAL.Fe[0], id = useId().replace(/:/g, '');
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'chauffe' && <svg viewBox="0 -34 400 270" role="img" style={base} aria-label={`${titre}. Cuve en coupe, trois parties repérées A, B et C.`}>
        <rect x="122" y="-20" width="156" height="226" rx="26" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><rect x="138" y="-6" width="124" height="198" rx="20" fill="#bfe3f0" stroke={acier} strokeWidth="9"/><rect x="143" y="-1" width="114" height="188" rx="16" fill="none" stroke="#1e3a8a" strokeWidth="2.5"/>
        <rect x="192" y="-10" width="16" height="122" rx="7" fill={METAL.Mg[0]} stroke="#57534e" strokeWidth="2"/><path d="M160,196 V166 q0,-12 12,-12 h22 q10,0 10,-10 M170,196 V174 h30 q14,0 14,-16" fill="none" stroke="#dc2626" strokeWidth="5" strokeLinecap="round"/>
        <Rep x={60} y={40} l="A" vx={138} vy={60}/><Rep x={340} y={20} l="B" vx={204} vy={50}/><Rep x={340} y={120} l="C" vx={236} vy={130}/><T x={200} y={228} s={15} c={GRIS}>cuve de chauffe-eau en coupe</T></svg>}
      {vue === 'pieu' && <svg viewBox="0 -34 400 290" role="img" style={base} aria-label={`${titre}. Pieu planté dans le fond marin : repères A à l’air juste au-dessus de l’eau, B sous l’eau, C dans le sol.`}>
        <rect x="0" y="78" width="400" height="112" fill="#8ccbe0"/><rect x="0" y="190" width="400" height="66" fill="#d6b98a"/><path d="M0,78 q20,-9 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" strokeWidth="3"/>
        <rect x="180" y="6" width="40" height="230" fill="#aab2bc" stroke="#334155" strokeWidth="2.5"/><rect x="186" y="8" width="8" height="226" fill="#fff" opacity="0.45"/><rect x="164" y="-8" width="72" height="16" rx="3" fill="#facc15" stroke="#854d0e" strokeWidth="2"/><path d="M200,-8 V-30" stroke="#94a3b8" strokeWidth="12"/>
        <Rep x={310} y={58} l="A" vx={214} vy={66}/><Rep x={310} y={136} l="B" vx={214} vy={136}/><Rep x={310} y={216} l="C" vx={214} vy={216}/><T x={90} y={140} s={16} c="#fff" halo={false}>mer</T><T x={90} y={228} s={16}>sol</T></svg>}
      {vue === 'rivet' && <svg viewBox="0 -34 400 214" role="img" style={base} aria-label={`${titre}. Deux tôles d’acier fixées par un rivet en cuivre, mouillées par l’eau salée.`}>
        <rect x="20" y="70" width="230" height="26" fill={acier} stroke="#475569" strokeWidth="2"/><rect x="150" y="96" width="230" height="26" fill={acier} stroke="#475569" strokeWidth="2"/>
        <path d="M172,70 Q174,46 200,46 Q226,46 228,70 H210 V122 H228 Q226,144 200,144 Q174,144 172,122 H190 V70 Z" fill={METAL.Cu[0]} stroke={METAL.Cu[1]} strokeWidth="2.5"/><path d="M110,70 Q130,24 200,24 Q276,24 292,96 H250 V70 H228 Q226,46 200,46 Q174,46 172,70 Z" fill="#7dd3fc" opacity="0.6"/>
        <T x={200} y={12} s={15.5} c={BLEU}>eau salée</T><T x={66} y={58} s={16}>acier</T><T x={330} y={90} s={16}>acier</T><T x={244} y={150} a="start" s={16} c={METAL.Cu[1]}>rivet en cuivre</T></svg>}
      {vue === 'rayures' && <svg viewBox="0 -34 400 200" role="img" style={base} aria-label={`${titre}. Deux tôles d’acier rayées, l’une couverte d’étain, l’autre de zinc.`}>
        {[[14, 'étain', '#dfe3e8', '#94a3b8', 'boîte'], [210, 'zinc', METAL.Zn[0], METAL.Zn[1], 'seau']].map(([x, n, c, f, o]) => <g key={n}><rect x={x} y="66" width="176" height="58" fill={acier} stroke="#475569" strokeWidth="2"/><path d={`M${x},48 H${x + 70} L${x + 78},66 H${x} Z M${x + 106},48 H${x + 176} V66 H${x + 98} Z`} fill={c} stroke={f} strokeWidth="2"/><path d={`M${x + 58},48 Q${x + 88},14 ${x + 118},48 L${x + 106},48 L${x + 98},66 H${x + 78} L${x + 70},48 Z`} fill="#7dd3fc" opacity="0.75"/><T x={x + 30} y={40} s={16}>{n}</T><T x={x + 88} y={102} s={16}>acier</T><T x={x + 88} y={148} s={15.5} c={GRIS}>{o} rayé{o === 'boîte' ? 'e' : ''}</T></g>)}</svg>}
      {vue === 'tuyau' && <svg viewBox="0 -34 400 226" role="img" style={base} aria-label={`${titre}. Canalisation en acier enterrée, reliée par un fil à un bloc de magnésium.`}>
        <rect x="0" y="34" width="400" height="158" fill="#c8a877"/><rect x="0" y="28" width="400" height="10" fill="#65a30d"/>{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 67) % 396} cy={52 + (i * 29) % 130} r="3" fill="#8a6a3c" opacity="0.6"/>)}
        <rect x="-4" y="108" width="260" height="46" fill={acier} stroke="#334155" strokeWidth="2.5"/><rect x="-4" y="114" width="260" height="8" fill="#fff" opacity="0.5"/><ellipse cx="256" cy="131" rx="9" ry="23" fill="#64748b" stroke="#334155" strokeWidth="2.5"/>
        <path d="M180,108 V14 H222 M246,14 H336 V92" fill="none" stroke="#0f172a" strokeWidth="4.5"/><rect x="164" y="-8" width="130" height="44" rx="6" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="5 4"/><path d="M222,14 l10,-12 M246,14 l-8,10" stroke="#0f172a" strokeWidth="4"/>
        <rect x="308" y="92" width="56" height="70" rx="5" fill={METAL.Mg[0]} stroke="#57534e" strokeWidth="2.5"/><T x={336} y={134} s={17}>Mg</T><T x={96} y={176} s={16}>canalisation en acier</T><T x={228} y={-14} s={15.5}>fil coupé</T></svg>}
      {vue === 'epave' && <svg viewBox="0 -34 400 230" role="img" style={base} aria-label={`${titre}. Coque en fer posée au fond de l’eau, loin de la surface.`}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a5d8ea"/><stop offset="1" stopColor="#164e63"/></linearGradient></defs><rect x="0" y="4" width="400" height="192" fill={`url(#${id})`}/><path d="M0,4 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" strokeWidth="3"/><rect x="0" y="176" width="400" height="20" fill="#8a7550"/>
        <g transform="rotate(-6 200 150)"><path d="M90,136 H290 L322,122 L298,180 H116 Z" fill="#7c8794" stroke="#1f2937" strokeWidth="2.5"/><path d="M160,136 V112 H206 V136 M236,136 V92 M236,98 L272,134" fill="none" stroke="#1f2937" strokeWidth="4"/></g>
        <Mol x={60} y={30} g="O2" k={0.75}/><Mol x={190} y={26} g="O2" k={0.75}/><Mol x={330} y={34} g="O2" k={0.75}/><path d="M366,10 V170 m-6,-12 l6,12 l6,-12 M360,22 l6,-12 l6,12" stroke="#fff" strokeWidth="2.4" fill="none"/><T x={352} y={96} a="end" s={16}>grande profondeur</T></svg>}
      {vue === 'plaque' && <svg viewBox="0 -34 400 200" role="img" style={base} aria-label={`${titre}. Une plaque ${METAUX[metal].de}, de l’eau et du dioxygène.`}>
        <path d="M70,96 Q90,18 200,18 Q310,18 330,96 Z" fill="#bfe3f0" stroke="#7dd3fc" strokeWidth="2"/><rect x="30" y="96" width="340" height="44" fill={METAL[METAUX[metal].m][0]} stroke="#475569" strokeWidth="2.5"/><rect x="30" y="124" width="340" height="16" fill={METAL[METAUX[metal].m][1]} opacity="0.5"/><Mol x={150} y={62} g="O2"/><Mol x={250} y={62} g="H2O"/>
        <T x={150} y={90} s={15.5} c={ROUGE}>O₂</T><T x={250} y={90} s={15.5} c={BLEU}>H₂O</T><T x={200} y={124} s={17}>{METAUX[metal].nom} {METAUX[metal].m}</T><T x={200} y={160} s={15} c={GRIS}>une goutte d’eau sur le métal</T></svg>}
      {vue === 'fenetre' && <svg viewBox="0 -34 400 206" role="img" style={base} aria-label={`${titre}. Une fenêtre en aluminium et une grille en acier rouillée.`}>
        <rect x="40" y="-14" width="130" height="150" fill={METAL.Al[1]} stroke="#475569" strokeWidth="2.5"/><rect x="54" y="0" width="46" height="122" fill="#bae6fd" stroke="#64748b"/><rect x="110" y="0" width="46" height="122" fill="#bae6fd" stroke="#64748b"/><path d="M62,40 l26,-28 M118,60 l26,-28" stroke="#fff" strokeWidth="5"/>
        <g stroke="#6b7280" strokeWidth="8">{[246, 276, 306, 336].map(x => <line key={x} x1={x} x2={x} y1="-10" y2="134"/>)}<path d="M230,12 H354 M230,112 H354"/></g>{[[246, 30], [276, 90], [306, 14], [336, 66], [262, 112], [306, 104], [336, 116], [246, 88]].map(([x, y], i) => <Tache key={i} x={x} y={y} r={8} n={i}/>)}
        <T x={105} y={162} s={16}>aluminium</T><T x={292} y={162} s={16}>acier</T></svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
