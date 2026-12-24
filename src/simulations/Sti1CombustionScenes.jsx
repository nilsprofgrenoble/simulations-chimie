/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 483 « Combustions : équation, CO₂ émis et énergie libérée » (1re STI2D).
// Textes, flèches, cadre SVG : Sti2dPileCommun.jsx. Réutilisable : Molecule (boules, à partir de la formule), SceneEquation (molécules et compte des atomes), SceneRefuge (réchaud, aération, détecteur), Flamme.
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, borner, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1CombustionModele";

const { NB, nbf, COMBUSTIBLES: CB, FORMULE } = M, uid = s => s.replace(/:/g, '');
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });

// ══════════ Molécules en boules (représentation plane simplifiée) ══════════
const ATOME = { C: ['#475569', '#1e293b', 9.5], H: ['#ffffff', '#64748b', 6.2], O: ['#ef4444', '#991b1b', 9] };
export const Atome = ({ e, x = 0, y = 0, k = 1 }) => <g><circle cx={x} cy={y} r={ATOME[e][2] * k} fill={ATOME[e][0]} stroke={ATOME[e][1]} strokeWidth={1.5}/><circle cx={x - 2.6 * k} cy={y - 3 * k} r={ATOME[e][2] * 0.26 * k} fill="#fff" opacity="0.6"/></g>;
// Atomes [élément, x, y] et liaisons [i, j, ordre] d'un combustible, centrés sur 0
export function geometrie(c) {
  const A = [], L = [], n = c.h.length + (c.ol ? 1 : 0), x = i => (i - (n - 1) / 2) * 23, s = i => (n === 1 ? 0 : i % 2 ? 1 : -1);
  for (let i = 0; i < n; i++) { A.push([i < c.h.length ? 'C' : 'O', x(i), 5 * s(i)]); if (i) L.push([i - 1, i, c.dbl && i === 1 ? 2 : 1]); }
  c.h.forEach((h, i) => {
    const e = i === 0 ? -1 : 1, bout = i === 0 || i === n - 1, v = s(i);
    const p = n === 1 ? [[-13, -10], [13, -10], [-13, 10], [13, 10]] : bout ? (h === 2 ? [[e * 13, v * 10], [e * 12, -v * 12]] : [[e * 15, -v * 2], [-e * 1, v * 16], [e * 4, -v * 16]]) : h === 2 ? [[-7, v * 15], [7, v * 15]] : [[0, v * 16]];
    p.slice(0, h).forEach(([dx, dy]) => { A.push(['H', x(i) + dx, 5 * s(i) + dy]); L.push([i, A.length - 1, 1]); });
  });
  if (c.ol) { A.push(['H', x(n - 1) + 13, 5 * s(n - 1) - 8 * s(n - 1)]); L.push([n - 1, A.length - 1, 1]); }
  return { A, L };
}
const AUTRES = { O2: { A: [['O', -8, 0], ['O', 8, 0]], L: [] }, CO2: { A: [['O', -15, 0], ['O', 15, 0], ['C', 0, 0]], L: [] }, H2O: { A: [['H', -9, 7], ['H', 9, 7], ['O', 0, 0]], L: [] }, CO: { A: [['C', -8, 0], ['O', 8, 0]], L: [] } };
export function Molecule({ id, x = 0, y = 0, k = 1, op = 1 }) {
  const { A, L } = AUTRES[id] || geometrie(CB[id]), dessus = [...A].sort((a, b) => (b[0] === 'H') - (a[0] === 'H'));
  return <g transform={`translate(${x} ${y}) scale(${k})`} opacity={op}>{L.map(([i, j, o], q) => { const [, ax, ay] = A[i], [, bx, by] = A[j]; return o === 2 ? <g key={q} stroke="#1e293b" strokeWidth="2.6"><path d={`M${ax},${ay - 3.4} L${bx},${by - 3.4} M${ax},${ay + 3.4} L${bx},${by + 3.4}`}/></g> : <line key={q} x1={ax} y1={ay} x2={bx} y2={by} stroke="#1e293b" strokeWidth="2.6"/>; })}{dessus.map(([e, ax, ay], i) => <Atome key={i} e={e} x={ax} y={ay} k={L.some(l => l[2] === 2) && e !== 'H' ? 0.82 : 1}/>)}</g>;
}
const LARG = { O2: 40, CO2: 56, H2O: 38, CO: 41, methane: 46 }, HAUT = { O2: 26, CO2: 26, H2O: 28, CO: 26 };
// Boîte : n molécules d'une espèce, rangées sur deux lignes, coefficient et formule en titre
function Boite({ x, y, l = 200, h = 104, id, n, c, cache }) {
  const f = FORMULE[id] || CB[id].brute, w0 = LARG[id] || (CB[id].h.length + (CB[id].ol ? 1 : 0)) * 23 + 24, h0 = HAUT[id] || 46;
  const k = [0.95, 0.85, 0.75, 0.65, 0.55].find(q => Math.ceil(n / Math.max(1, Math.floor((l - 8) / (w0 * q)))) * h0 * q <= h - 30) || 0.45, w = w0 * k, rang = Math.max(1, Math.floor((l - 8) / w)), lig = Math.ceil(n / rang) || 1, dy = Math.min(h0 * k + 6, (h - 30) / lig), y0 = y + 27 + (h - 32) / 2;
  return <g><rect x={x} y={y} width={l} height={h} rx="10" fill="#fff" stroke={c} strokeWidth="1.8"/><T x={x + 10} y={y + 20} a="start" s={16} c={c}>{cache ? '?' : n}{NB}{f}</T>
    {!cache && Array.from({ length: n }, (_, i) => { const r = Math.floor(i / rang), q = r < lig - 1 ? rang : n - rang * (lig - 1); return <Molecule key={i} id={id} x={x + l / 2 + ((i % rang) - (q - 1) / 2) * w} y={y0 + (r - (lig - 1) / 2) * dy} k={k}/>; })}</g>;
}
// coefs : [combustible, O₂, CO₂ ou CO, H₂O] ; compte des atomes sous les molécules
export function SceneEquation({ id = 'propane', coefs, carbone = 'CO2', etroit }) {
  const W = 460, H = 282, c = CB[id], n = M.compte(c, coefs, carbone);
  return (
    <svg {...cadre(W, H, etroit, '#f1f5f9')} role="img" data-scene-equation={coefs.join('-')} aria-label={`Molécules avant et après. Avant : ${coefs[0]} ${c.nom}, ${coefs[1]} dioxygène. Après : ${coefs[2]} ${carbone === 'CO' ? 'monoxyde de carbone' : 'dioxyde de carbone'}, ${coefs[3]} eau. Compte des atomes, avant puis après : ${Object.entries(n).map(([e, [g, d]]) => `${e} ${g} et ${d}`).join(', ')}.`}>
      <Boite x={8} y={8} id={id} n={coefs[0]} c={ORANGE}/><Boite x={8} y={118} id="O2" n={coefs[1]} c={BLEU}/><Boite x={252} y={8} id={carbone} n={coefs[2]} c={ENCRE}/><Boite x={252} y={118} id="H2O" n={coefs[3]} c={BLEU}/>
      <Fleche x1={212} x2={248} y1={115} c={ENCRE}/>
      {Object.entries(n).map(([e, [g, d]], i) => { const x = 8 + i * 150, ok = g === d; return <g key={e}><rect x={x} y={232} width="144" height="42" rx="10" fill={ok ? '#dcfce7' : '#fee2e2'} stroke={ok ? VERT : ROUGE} strokeWidth="1.8"/><Atome e={e} x={x + 18} y={253}/><T x={x + 38} y={259} s={16} halo={false}>{e}</T><T x={x + 92} y={259} s={17} halo={false} c={ok ? VERT : ROUGE}>{g} {ok ? '=' : '≠'} {d}</T></g>; })}
    </svg>);
}
// Mélange : avant, puis après (caché tant que revele est faux)
export function SceneMelange({ id = 'propane', n = 2, o = 5, revele, etroit }) {
  const W = 460, H = revele ? 344 : 176, m = M.melange(CB[id], n, o);
  return (
    <svg {...cadre(W, H, etroit, '#f1f5f9')} role="img" data-scene-melange={revele ? 1 : 0} aria-label={`Avant : ${n} molécules ${CB[id].du} et ${o} molécules de dioxygène.${revele ? ` Après : ${m.reste} ${CB[id].nom}, ${m.CO2} dioxyde de carbone, ${m.H2O} eau.` : ''}`}>
      <T x={12} y={22} a="start" s={17}>avant la combustion</T><Boite x={8} y={32} l={218} h={132} id={id} n={n} c={ORANGE}/><Boite x={234} y={32} l={218} h={132} id="O2" n={o} c={BLEU}/>
      {revele && <g><T x={12} y={196} a="start" s={17}>après, si le propane restant ne brûle pas</T><Boite x={8} y={206} l={136} h={128} id={id} n={m.reste} c={ORANGE}/><Boite x={150} y={206} l={148} h={128} id="CO2" n={m.CO2} c={ENCRE}/><Boite x={304} y={206} l={148} h={128} id="H2O" n={m.H2O} c={BLEU}/></g>}
    </svg>);
}
export function SceneFamilles({ etroit }) {
  const W = 460, H = 206, cartes = [['A', 'propane', ORANGE], ['B', 'propene', VIOLET], ['C', 'ethanol', VERT]];
  return (
    <svg {...cadre(W, H, etroit, '#f1f5f9')} role="img" data-scene-familles="1" aria-label={`Trois molécules. ${cartes.map(([l, id]) => `${l} : ${CB[id].semi}, formule brute ${CB[id].brute}`).join(' ; ')}.`}>
      {cartes.map(([l, id], i) => { const x = 6 + i * 151; return <g key={l}><rect x={x} y="8" width="146" height="190" rx="12" fill="#fff" stroke="#94a3b8" strokeWidth="1.8"/><circle cx={x + 22} cy="30" r="14" fill={ENCRE}/><T x={x + 22} y={36} s={16} c="#fff" halo={false}>{l}</T><Molecule id={id} x={x + 73} y={88} k={1.3}/><T x={x + 73} y={152} s={15}>{CB[id].semi}</T><T x={x + 73} y={182} s={16} c={GRIS}>{CB[id].brute}</T></g>; })}
    </svg>);
}

// ══════════ Le refuge ══════════
// Flamme posée en (x, y) ; genre : 'bleue' ou 'jaune'
export function Flamme({ x, y, h = 34, l = 74, genre = 'bleue', t = 0 }) {
  const n = 5, bleu = genre === 'bleue';
  return <g>{!bleu && <ellipse cx={x} cy={y - h * 0.55} rx={l * 0.62} ry={h * 0.8} fill="#fdba74" opacity="0.35"/>}
    {Array.from({ length: n }, (_, i) => { const px = x + (i - (n - 1) / 2) * l / n, a = h * (bleu ? 0.86 : 1.02) * (0.88 + 0.12 * Math.sin(t * (bleu ? 13 : 8) + i * 1.9)), w = l / n * (bleu ? 0.5 : 0.72), d = (bleu ? 1 : 4.5) * Math.sin(t * 6 + i * 2.3), f = (q, c, o = 1) => <path d={`M${px - w * q},${y} C${px - w * q * 1.25},${y - a * q * 0.45} ${px + d - 2 * q},${y - a * q * 0.7} ${px + d},${y - a * q} C${px + d + 2 * q},${y - a * q * 0.7} ${px + w * q * 1.25},${y - a * q * 0.45} ${px + w * q},${y} Z`} fill={c} opacity={o}/>;
      return <g key={i}>{bleu ? <>{f(1, '#3b82f6', 0.85)}{f(0.62, '#bfdbfe')}</> : <>{f(1, '#f97316', 0.92)}{f(0.7, '#facc15')}{f(0.35, '#fef9c3')}</>}</g>; })}</g>;
}
const VENT = { x: 350, l: 18, y0: 44, h: 84 }, BR = { x: 208, y: 182 };
export const ouvDe = air => borner((air - 0.4) / 0.9), airDe = ouv => 0.4 + 0.9 * borner(ouv);
// flamme : '', 'bleue', 'jaune' ; allumette [x, y] et onAllumette ; ouv (0 à 1) : ouverture de l'aération, onOuv la rend réglable ; alarme : détecteur de CO ; temp (°C) ; reservoir : nom écrit sur la bouteille
export function SceneRefuge({ t = 0, etroit, flamme = 'bleue', allumette, onAllumette, ouv = 1, onOuv, montreAir, alarme, temp, vapeur = 0, reservoir = 'propane', invite, onAllumer, actif = true }) {
  const id = uid(useId()), ref = useRef(null), W = 460, H = 292, yo = VENT.y0 + ouv * VENT.h, h0 = hautB(etroit);
  const poserA = ev => { const { X, Y } = coordSvg(ref.current, ev); onAllumette([Math.min(320, Math.max(30, X)), Math.min(250, Math.max(70, Y))]); };
  const poserV = ev => { const { Y } = coordSvg(ref.current, ev); onOuv(borner((Y - VENT.y0) / VENT.h)); };
  const clA = ev => { const d = { ArrowRight: [12, 0], ArrowLeft: [-12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key]; if (d) { ev.preventDefault(); onAllumette([allumette[0] + d[0], allumette[1] + d[1]]); } };
  const clV = ev => { const d = { ArrowUp: -0.05, ArrowLeft: -0.05, ArrowDown: 0.05, ArrowRight: 0.05 }[ev.key]; if (d) { ev.preventDefault(); onOuv(borner(ouv + d)); } };
  return (
    <svg ref={ref} {...cadre(W, H, etroit, '#e8d3b3')} role={onAllumette || onOuv ? 'group' : 'img'} data-scene-refuge={flamme || 'eteint'} aria-label={`Un réchaud à gaz sous une marmite, dans un refuge de montagne. La bouteille est dehors, reliée au réchaud par un tuyau. ${flamme === 'bleue' ? 'La flamme est bleue.' : flamme === 'jaune' ? 'La flamme est jaune et irrégulière.' : 'Le réchaud est éteint.'}${montreAir ? ` L’aération est ${ouv > 0.65 ? 'ouverte' : ouv > 0.15 ? 'à moitié bouchée' : 'presque bouchée'}.` : ''}${alarme ? ' Le détecteur de monoxyde de carbone sonne.' : ''}`}>
      <defs><linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc3ea"/><stop offset="1" stopColor="#e6f4fb"/></linearGradient><linearGradient id={`${id}m`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#64748b"/><stop offset="0.35" stopColor="#cbd5e1"/><stop offset="1" stopColor="#64748b"/></linearGradient><linearGradient id={`${id}b`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#1d6fa5"/><stop offset="0.35" stopColor="#7fc0e6"/><stop offset="1" stopColor="#155a87"/></linearGradient><clipPath id={`${id}f`}><rect x="26" y="40" width="98" height="78"/></clipPath></defs>
      {/* murs en planches, dehors */}
      <rect x="0" y={-h0} width="352" height={H + h0} fill="#d9b382"/>{Array.from({ length: 11 }, (_, i) => <line key={i} x1="0" x2="350" y1={-44 + i * 30} y2={-44 + i * 30} stroke="#b98a55" strokeWidth="1.4"/>)}
      <rect x="366" y={-h0} width="94" height={H + h0} fill={`url(#${id}c)`}/><path d="M366,150 L398,96 L424,136 L446,104 L460,126 V262 H366 Z" fill="#a9bccb"/><path d="M398,96 L384,120 L396,114 L406,122 L412,118 Z M446,104 L436,120 L447,115 L458,124 Z" fill="#fff"/><path d="M366,246 Q410,232 460,248 V292 H366 Z" fill="#fff"/>
      <rect x="0" y="262" width="352" height="30" fill="#8f6238"/><path d="M0,262 H352" stroke="#6b4423" strokeWidth="2"/>
      {/* fenêtre */}
      <rect x="26" y="40" width="98" height="78" fill={`url(#${id}c)`}/><g clipPath={`url(#${id}f)`}><path d="M16,122 L58,62 L84,96 L104,74 L136,122 Z" fill="#8fa5b7"/><path d="M58,62 L44,82 L56,77 L64,85 L73,81 Z M104,74 L95,86 L105,83 L113,87 Z" fill="#fff"/></g><rect x="26" y="40" width="98" height="78" fill="none" stroke="#6b4423" strokeWidth="6"/><path d="M75,40 V118" stroke="#6b4423" strokeWidth="4"/>
      {/* mur extérieur et aération */}
      <rect x="350" y={-h0} width="18" height={H + h0} fill="#94785a" stroke="#5b4630" strokeWidth="1.5"/>
      {montreAir && <g><rect x={VENT.x} y={VENT.y0} width={VENT.l} height={VENT.h} fill="#d3edfa" stroke="#334155" strokeWidth="1.5"/><rect x={VENT.x - 2} y={yo} width={VENT.l + 4} height={VENT.y0 + VENT.h - yo + 1} fill="#7c5a38" stroke="#4a3520" strokeWidth="1.8"/>
        {ouv > 0.06 && Array.from({ length: Math.max(1, Math.round(ouv * 4)) }, (_, i) => { const y = VENT.y0 + 11 + i * 20, d = 10 * Math.sin(t * 3 + i); return <g key={i}><path d={`M${396 + d},${y} H${322 + d}`} stroke={BLEU} strokeWidth="3" opacity="0.8"/><path d={`M${318 + d},${y} l10,-5 v10 Z`} fill={BLEU}/></g>; })}<T x={412} y={30} s={16.5} c={BLEU}>air frais</T></g>}
      {/* bouteille dehors, tuyau */}
      <path d="M412,166 V152 H380 V218 H340 Q316,218 312,206 H262" fill="none" stroke="#c2410c" strokeWidth="5" strokeLinejoin="round"/><rect x="404" y="158" width="16" height="14" rx="3" fill="#475569"/><rect x="382" y="170" width="60" height="96" rx="13" fill={`url(#${id}b)`} stroke="#0f3d5c" strokeWidth="2"/><rect x="374" y="198" width="76" height="24" rx="4" fill="#fff" stroke="#0f3d5c" strokeWidth="1.2"/><T x={412} y={216} s={16.5} halo={false}>{reservoir}</T>
      {/* table, réchaud, marmite */}
      <rect x="84" y="222" width="248" height="11" rx="3" fill="#a9754a" stroke="#6b4423" strokeWidth="1.5"/><path d="M102,233 V262 M314,233 V262" stroke="#6b4423" strokeWidth="9"/>
      <rect x="146" y="196" width="124" height="26" rx="6" fill="#475569" stroke="#0f172a" strokeWidth="2"/><circle cx="168" cy="209" r="7" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5"/><path d="M168,209 V203" stroke="#0f172a" strokeWidth="2.5"/><rect x={BR.x - 40} y={BR.y + 2} width="80" height="9" rx="3" fill="#1e293b"/><path d="M152,196 V150 M264,196 V150 M148,150 H268" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round"/>
      {flamme && <Flamme x={BR.x} y={BR.y + 2} genre={flamme} t={t} h={32}/>}
      <rect x="152" y="94" width="112" height="54" rx="7" fill={`url(#${id}m)`} stroke="#334155" strokeWidth="2"/><ellipse cx="208" cy="94" rx="56" ry="9" fill="#475569" stroke="#334155" strokeWidth="2"/><ellipse cx="208" cy="95" rx="49" ry="6.5" fill="#7dd3fc"/><path d="M150,108 q-13,7 0,16 M266,108 q13,7 0,16" fill="none" stroke="#334155" strokeWidth="4.5"/>
      {vapeur > 0 && [-26, 0, 26].map((d, i) => { const u = reste(t * 0.35 + i / 3, 1); return <path key={d} d={`M${208 + d},${88 - u * 34} q-9,-9 0,-18 q9,-9 0,-18`} fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity={vapeur * 0.9 * borner(u * 5) * (1 - u)}/>; })}
      {temp !== undefined && <g><rect x="172" y="108" width="72" height="28" rx="6" fill="#0f172a"/><text x="208" y="128" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fef3c7">{nbf(temp, 0)}{NB}°C</text></g>}
      {/* détecteur */}
      {alarme !== undefined && <g><rect x="262" y="5" width="58" height="40" rx="8" fill="#fff" stroke={alarme ? ROUGE : '#64748b'} strokeWidth="2.4"/><T x={291} y={24} s={16} halo={false}>CO</T><circle cx="291" cy="35" r="5" fill={alarme ? ROUGE : '#4ade80'}/>{alarme && [0, 1].map(k => <path key={k} d={`M${254 - k * 9},${14 - k * 4} q-7,${11 + k * 4} 0,${22 + k * 8} M${328 + k * 8},${14 - k * 4} q7,${11 + k * 4} 0,${22 + k * 8}`} fill="none" stroke={ROUGE} strokeWidth="3" strokeLinecap="round" opacity={0.45 + 0.55 * Math.abs(Math.sin(t * 5))}/>)}</g>}
      {/* allumette */}
      {allumette && <g><path d={`M${allumette[0]},${allumette[1]} l-46,26`} stroke="#d6a35c" strokeWidth="6" strokeLinecap="round"/><path d={`M${allumette[0] - 8},${allumette[1] + 4} q-6,-14 5,-26 q12,10 8,22 q-3,8 -13,4 Z`} fill="#f97316"/><path d={`M${allumette[0] - 4},${allumette[1] + 2} q-3,-8 3,-15 q6,7 4,12 Z`} fill="#fef08a"/></g>}
      {onAllumette && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Allumette, à approcher du brûleur" aria-valuemin={0} aria-valuemax={300} aria-valuenow={Math.round(Math.hypot(allumette[0] - BR.x, allumette[1] - BR.y))} aria-valuetext={`à ${Math.round(Math.hypot(allumette[0] - BR.x, allumette[1] - BR.y))} unités du brûleur`} onKeyDown={clA} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poserA(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poserA(ev); }}>
        <rect x={allumette[0] - 58} y={allumette[1] - 32} width="84" height="70" fill="transparent"/>{invite && <circle cx={allumette[0] - 30} cy={allumette[1] + 17} r="17" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={allumette[0] - 30} cy={allumette[1] + 17} r="12" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${allumette[0] - 35},${allumette[1] + 17} h10 M${allumette[0] - 30},${allumette[1] + 12} v10`} stroke={ORANGE} strokeWidth="2.6" strokeLinecap="round"/></g>}
      {onOuv && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Volet de l’aération" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(ouv * 100)} aria-valuetext={`ouvert à ${Math.round(ouv * 100)} %`} onKeyDown={clV} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poserV(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poserV(ev); }}>
        <rect x={VENT.x - 26} y={yo - 26} width="70" height="52" fill="transparent"/>{invite && <circle cx={VENT.x + 9} cy={yo} r="19" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={VENT.x + 9} cy={yo} r="13" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${VENT.x + 4},${yo - 3} l5,-5 l5,5 M${VENT.x + 4},${yo + 3} l5,5 l5,-5`} fill="none" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round"/></g>}
      {onAllumer && !flamme && actif && <g className="fo-poignee" role="button" tabIndex={0} style={{ cursor: 'pointer' }} aria-label="Allumer le réchaud" onClick={onAllumer} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onAllumer(); } }}><rect className="fo-anneau" x="158" y="158" width="100" height="32" rx="16" fill={ORANGE} stroke="#fff" strokeWidth="2.5"/><T x={208} y={180} s={16} c="#fff" halo={false}>Allumer</T></g>}
    </svg>);
}

// ══════════ Énergie du système ══════════
export function SceneProfil({ revele, t = 0, etroit }) {
  const W = 460, H = 276, u = revele ? borner(reste(t, 6) / 3.6) : borner(reste(t, 4) / 2.6) * 0.5;
  const y = x => (x < 0.24 ? 118 : x < 0.42 ? 118 - 66 * 0.5 * (1 - Math.cos(Math.PI * (x - 0.24) / 0.18)) : x < 0.7 ? 52 + 156 * 0.5 * (1 - Math.cos(Math.PI * (x - 0.42) / 0.28)) : 208), X = v => 44 + 400 * v, fin = revele ? 1 : 0.45;
  const pts = Array.from({ length: 101 }, (_, i) => i / 100).filter(v => v <= fin), v = Math.min(fin, u * (revele ? 1 : 0.9));
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-profil={revele ? 1 : 0} aria-label={`Énergie du système au cours de la combustion. Il part du propane et du dioxygène, monte grâce à l’allumette${revele ? ', puis descend plus bas que le départ : dioxyde de carbone et eau.' : ' ; la suite est cachée.'}`}>
      <path d="M34,262 V34 M34,34 l-6,11 M34,34 l6,11" stroke={ENCRE} strokeWidth="2.6" fill="none" strokeLinecap="round"/><T x={12} y={20} a="start" s={16}>énergie du système</T>
      <polyline points={pts.map(p => `${X(p).toFixed(1)},${y(p).toFixed(1)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      <T x={92} y={146} s={16}>C₃H₈ + O₂</T><Fleche x1={150} x2={150} y1={112} y2={56} c={ROUGE} ep={3.4}/><T x={140} y={70} a="end" s={15.5} c={ROUGE}>allumette</T>
      {revele ? <g><line x1="140" x2="440" y1="118" y2="118" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="6 5"/><T x={372} y={236} s={16}>CO₂ + H₂O</T><Fleche x1={356} x2={356} y1={122} y2={200} c={VERT}/><T x={366} y={158} a="start" s={15.5} c={VERT}>énergie</T><T x={366} y={177} a="start" s={15.5} c={VERT}>libérée</T></g>
        : <g><rect x="250" y="70" width="190" height="150" rx="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" strokeDasharray="7 5"/><T x={345} y={163} s={44} c={GRIS} halo={false}>?</T></g>}
      <circle cx={X(v)} cy={y(v)} r="10" fill="#fff" stroke={ORANGE} strokeWidth="4.5"/>
    </svg>);
}

// ══════════ Comparer deux combustibles ══════════
const MMAX = 1.2;
export function SceneComparer({ m = 0.3, onM, etroit, invite, attenue }) {
  const ref = useRef(null), W = 460, H = 296, y0 = 236, h = 176, yM = v => y0 - h * v / MMAX, yE = e => y0 - h * e / 32400, E1 = 23000, E2 = 27000 * m, ok = Math.abs(E2 / E1 - 1) <= 0.03;
  const poser = ev => { const { Y } = coordSvg(ref.current, ev); onM(Math.round(100 * Math.min(MMAX, Math.max(0.05, (y0 - Y) * MMAX / h))) / 100); };
  const cl = ev => { const d = { ArrowUp: 0.01, ArrowRight: 0.01, ArrowDown: -0.01, ArrowLeft: -0.01, PageUp: 0.1, PageDown: -0.1 }[ev.key]; if (d) { ev.preventDefault(); onM(Math.round(100 * Math.min(MMAX, Math.max(0.05, m + d))) / 100); } };
  const bloc = (x, nom, v, E, c, c2) => <g><T x={x + 95} y={24} s={17} c={c}>{nom}</T><rect x={x + 8} y={y0 - h - 8} width="66" height={h + 10} rx="10" fill="#fff" stroke="#64748b" strokeWidth="2.2"/><path d={`M${x + 10},${yM(v)} H${x + 72} V${y0 - 6} q0,6 -6,6 H${x + 16} q-6,0 -6,-6 Z`} fill={c2} opacity="0.75"/><rect x={x + 112} y={yE(E)} width="58" height={y0 - yE(E)} fill={ORANGE}/><T x={x + 41} y={y0 + 24} s={16.5} c={c}>{nbf(v, 2)}{NB}kg</T><T x={x + 141} y={y0 + 24} s={16.5} c={ORANGE}>{nbf(E, 0)}{NB}kJ</T><T x={x + 41} y={y0 + 46} s={15} c={GRIS}>masse</T><T x={x + 141} y={y0 + 46} s={15} c={GRIS}>énergie</T></g>;
  return (
    <svg ref={ref} {...cadre(W, H, etroit, '#f8fafc')} role={onM ? 'group' : 'img'} data-scene-comparer="1" aria-label={`Propane : 0,50 kg libèrent 23 000 kJ. Éthanol : ${nbf(m, 2)} kg libèrent ${nbf(E2, 0)} kJ.`}>
      <path d={`M10,${y0} H450`} stroke={ENCRE} strokeWidth="2.4"/>{bloc(14, 'propane', 0.5, E1, BLEU, '#7dd3fc')}{bloc(246, 'éthanol', m, E2, VIOLET, '#c4b5fd')}
      <line x1="126" x2="446" y1={yE(E1)} y2={yE(E1)} stroke={ok ? VERT : ENCRE} strokeWidth="2.4" strokeDasharray="7 5"/>
      {onM && !attenue && <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Masse d’éthanol" aria-orientation="vertical" aria-valuemin={0.05} aria-valuemax={MMAX} aria-valuenow={m} aria-valuetext={`${nbf(m, 2)} kilogramme, ${nbf(E2, 0)} kilojoules`} onKeyDown={cl}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }}><rect x={254} y={yM(m) - 28} width="66" height="56" fill="transparent"/>{invite && <circle cx={287} cy={yM(m)} r="19" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={287} cy={yM(m)} r="13" fill="#fff" stroke={VIOLET} strokeWidth="3.5"/><path d={`M282,${yM(m) - 3} l5,-5 l5,5 M282,${yM(m) + 3} l5,5 l5,-5`} fill="none" stroke={VIOLET} strokeWidth="2.4" strokeLinecap="round"/></g>}
    </svg>);
}

// ══════════ D'où vient le carbone ? ══════════
const Betterave = ({ x, y }) => <g><path d={`M${x},${y - 4} q-13,-15 -18,-31 q13,4 17,17 q-3,-16 2,-28 q7,12 4,27 q5,-12 16,-14 q-4,17 -16,29 Z`} fill="#4d9a3a" stroke="#2f6b22" strokeWidth="1.2"/><path d={`M${x - 11},${y - 2} q11,-8 22,0 q1,15 -11,26 q-12,-11 -11,-26 Z`} fill="#f3e9d8" stroke="#a08a63" strokeWidth="1.6"/></g>;
export function SceneOrigine({ t = 0, etroit }) {
  const W = 460, H = 290, bulle = (x, y, op = 1) => <g opacity={op}><rect x={x - 21} y={y - 12} width="42" height="24" rx="12" fill="#1e293b"/><text x={x} y={y + 5.5} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">CO₂</text></g>;
  const monte = [0, 1, 2].map(i => reste(t * 0.2 + i / 3, 1)), tour = [0, 1, 2].map(i => reste(t * 0.13 + i / 3, 1));
  return (
    <svg {...cadre(W, H, etroit, '#e0f2fe')} role="img" data-scene-origine="1" aria-label="À gauche, le propane : son carbone vient du sous-sol, où il était enfoui depuis des millions d’années ; le dioxyde de carbone s’ajoute à l’air. À droite, le bioéthanol : des betteraves prennent du dioxyde de carbone dans l’air, il y retourne quand le carburant brûle.">
      <rect x="0" y={-hautB(etroit)} width="228" height={H + hautB(etroit)} fill="#dbeafe"/><rect x="232" y={-hautB(etroit)} width="228" height={H + hautB(etroit)} fill="#dcfce7"/>
      <T x={114} y={24} s={17} c={BLEU}>propane</T><T x={346} y={24} s={17} c={VERT}>bioéthanol</T>
      <rect x="0" y="176" width="228" height="114" fill="#a58055"/><path d="M0,204 H228 M0,232 H228" stroke="#8a673f" strokeWidth="2"/><path d="M14,262 q44,-26 98,-14 q46,-10 74,14 q-30,18 -76,14 q-56,4 -96,-14 Z" fill="#1e293b"/><T x={112} y={267} s={15.5} c="#fff" halo={false}>gaz et pétrole</T><T x={114} y={224} s={15} >enfouis depuis</T><T x={114} y={241} s={15}>des millions d’années</T>
      <path d="M24,250 V176" stroke="#cbd5e1" strokeWidth="7"/><path d="M10,176 L20,120 H28 L38,176 M14,156 H34 M17,138 H31" stroke="#334155" strokeWidth="3" fill="none"/><Fleche x1={48} x2={122} y1={168} c={ORANGE}/><rect x="132" y="164" width="60" height="12" rx="3" fill="#334155"/><Flamme x={162} y={165} l={44} h={30} t={t}/>
      {monte.map((u, i) => <g key={i}>{bulle(162 + 10 * Math.sin(u * 7 + i), 122 - u * 72, borner(u * 6) * borner((1 - u) * 5))}</g>)}
      <rect x="232" y="206" width="228" height="84" fill="#8a673f"/>{[262, 302, 342].map(x => <Betterave key={x} x={x} y={210}/>)}<Fleche x1={362} x2={386} y1={192} c={ORANGE}/><rect x="392" y="196" width="56" height="12" rx="3" fill="#334155"/><Flamme x={420} y={197} l={42} h={30} t={t}/>
      <path d="M420,150 Q416,62 350,60 Q290,60 284,150" fill="none" stroke={VERT} strokeWidth="2.6" strokeDasharray="6 5"/><path d="M284,160 l-7,-13 h14 Z" fill={VERT}/>
      {tour.map((u, i) => { const a = 1 - u, bx = a ** 3 * 420 + 3 * a * a * u * 417 + 3 * a * u * u * 290 + u ** 3 * 284, by = a ** 3 * 150 + 3 * a * a * u * 34 + 3 * a * u * u * 34 + u ** 3 * 150; return <g key={i}>{bulle(bx, by + 4, borner(u * 7) * borner((1 - u) * 7))}</g>; })}
      <T x={346} y={258} s={15} c="#fff" halo={false}>betterave, blé, maïs</T><T x={346} y={278} s={15} c="#fff" halo={false}>poussés cette année</T>
    </svg>);
}

// ══════════ Exploration : effet de l'air ══════════
export function CourbeAir({ c, m, air, etroit }) {
  const W = 460, H = 236, x0 = 26, x1 = 440, y0 = 176, h = 122, X = a => x0 + (x1 - x0) * (a - 0.4) / 0.9, Em = M.energie(c, m / 1000), pts = Array.from({ length: 91 }, (_, i) => 0.4 + i / 100).map(a => [a, M.foyer(c, m, a)]), gM = Math.max(...pts.map(p => p[1].gCO)), f = M.foyer(c, m, air);
  const yE = e => y0 - h * e / Em, yC = g => y0 - h * 0.86 * g / gM, l = k => pts.map(([a, p]) => `${X(a).toFixed(1)},${k(p).toFixed(1)}`).join(' ');
  return (
    <svg {...cadre(W, H, etroit, '#fff')} role="img" data-courbe-air="1" aria-label={`Énergie libérée et monoxyde de carbone formé selon le dioxygène disponible. Ici ${Math.round(air * 100)} % du dioxygène nécessaire : ${nbf(f.E, 0)} kJ et ${nbf(f.gCO, 0)} g de CO.`}>
      <T x={x0} y={22} a="start" s={15.5} c={ORANGE}>énergie libérée</T><T x={x0 + 150} y={22} a="start" s={15.5} c={ROUGE}>CO formé</T><T x={x1} y={22} a="end" s={15} c={GRIS} w={600}>échelles différentes</T><rect x={X(1)} y={y0 - h - 12} width={x1 - X(1)} height={h + 12} fill="#dcfce7" opacity="0.8"/><T x={(X(1) + x1) / 2} y={y0 - 12} s={15} c={VERT} halo={false}>complète</T>
      <path d={`M${x0},${y0} H${x1}`} stroke={ENCRE} strokeWidth="2.2"/><polyline points={l(p => yE(p.E))} fill="none" stroke={ORANGE} strokeWidth="4"/><polyline points={l(p => yC(p.gCO))} fill="none" stroke={ROUGE} strokeWidth="3.4" strokeDasharray="8 5"/>
      {[0.4, 0.7, 1, 1.3].map(a => <g key={a}><line x1={X(a)} x2={X(a)} y1={y0} y2={y0 + 6} stroke={ENCRE} strokeWidth="1.8"/><T x={X(a) + (a === 0.4 ? 8 : a === 1.3 ? -10 : 0)} y={y0 + 23} s={15}>{Math.round(a * 100)}{NB}%</T></g>)}<T x={(x0 + x1) / 2} y={y0 + 48} s={15} c={GRIS}>dioxygène disponible, par rapport au besoin</T>
      <line x1={X(air)} x2={X(air)} y1={y0 - h - 12} y2={y0} stroke={ENCRE} strokeWidth="2" strokeDasharray="4 3"/><circle cx={X(air)} cy={yE(f.E)} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2"/><circle cx={X(air)} cy={yC(f.gCO)} r="7" fill={ROUGE} stroke="#fff" strokeWidth="2"/>
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
export const CarteTriangle = () => (
  <svg viewBox="0 -30 300 184" role="img" style={CARTE} aria-label="Triangle du feu : combustible, comburant et énergie d’activation. Sans l’un des trois, pas de feu.">
    <path d="M150,-14 L232,102 H68 Z" fill="#fff7ed" stroke={ORANGE} strokeWidth="5" strokeLinejoin="round"/><Flamme x={150} y={84} l={56} h={42} genre="jaune"/>
    <C x={104} y={28} a="end" c={BLEU}>combustible</C><C x={196} y={20} a="start" c={BLEU}>comburant</C><C x={204} y={38} a="start" w={600}>(dioxygène)</C><C x={150} y={122} c={ROUGE}>énergie d’activation</C><C x={150} y={144} w={600}>Un côté manque : pas de feu.</C></svg>);
export const CarteEnergie = () => (
  <svg viewBox="0 -30 300 176" role="img" style={CARTE} aria-label="Combustion : transformation exothermique. L’énergie du système diminue ; elle est cédée au milieu extérieur.">
    <path d="M20,30 H76 C100,30 100,2 120,2 C146,2 146,84 172,84 H284" fill="none" stroke={ORANGE} strokeWidth="4.5"/><C x={50} y={52}>avant</C><C x={230} y={106}>après</C><line x1="76" x2="284" y1="30" y2="30" stroke="#94a3b8" strokeDasharray="5 4" strokeWidth="1.5"/><Fleche x1={196} x2={196} y1={33} y2={80} c={VERT} ep={3}/><C x={206} y={62} a="start" c={VERT}>cédée</C>
    <C x={150} y={-12} s={15} c={ORANGE}>énergie du système</C><C x={150} y={134} w={600}>Exothermique : elle diminue.</C></svg>);
export const CarteEquation = () => (
  <svg viewBox="0 -58 300 204" role="img" style={CARTE} aria-label="Combustion complète : combustible plus dioxygène donnent dioxyde de carbone et eau. Ajuster dans l’ordre carbone, hydrogène, oxygène. Les nombres donnent les proportions en moles.">
    <C x={150} y={-8} s={15}>combustible + O₂ → CO₂ + H₂O</C>{[['C', 60], ['H', 150], ['O', 240]].map(([e, x], i) => <g key={e}><circle cx={x} cy={34} r="20" fill={ATOME[e][0]} stroke={ATOME[e][1]} strokeWidth="2"/><C x={x} y={40} s={17} c={e === 'H' ? ENCRE : '#fff'}>{e}</C>{i < 2 && <Fleche x1={x + 27} x2={x + 63} y1={34} c={GRIS} ep={3}/>}</g>)}<C x={150} y={78} w={600}>ordre pour ajuster</C>
    <C x={150} y={108} s={15} c={ORANGE}>1 C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O</C><C x={150} y={132} w={600}>1 mol de propane forme 3 mol de CO₂.</C></svg>);
export const CarteIncomplete = () => (
  <svg viewBox="0 -58 300 204" role="img" style={CARTE} aria-label="Assez de dioxygène : combustion complète, flamme bleue, dioxyde de carbone et eau. Pas assez : combustion incomplète, flamme jaune, monoxyde de carbone, toxique et sans odeur.">
    <line x1="150" x2="150" y1="-20" y2="104" stroke="#cbd5e1" strokeWidth="2"/><C x={74} y={-8} c={BLEU}>assez d’O₂</C><C x={226} y={-8} c={ROUGE}>pas assez d’O₂</C><Flamme x={74} y={44} l={56} h={36}/><Flamme x={226} y={44} l={56} h={36} genre="jaune"/><C x={74} y={70}>complète</C><C x={226} y={70}>incomplète</C><C x={74} y={94} w={600}>CO₂ et H₂O</C><C x={226} y={94} c={ROUGE}>CO, toxique</C><C x={150} y={128} w={600}>Le CO est invisible et sans odeur : aérer.</C></svg>);
export const CarteFamilles = () => (
  <svg viewBox="0 -58 300 178" role="img" style={CARTE} aria-label="Alcane : liaisons simples entre carbones. Alcène : une double liaison entre deux carbones. Alcool : un groupe O H sur la chaîne carbonée.">
    {[['alcane', 'C–C simples', ORANGE], ['alcène', 'une double C=C', VIOLET], ['alcool', 'un groupe –OH', VERT]].map(([a, b, c], i) => <g key={a}><rect x="8" y={-18 + i * 43} width="284" height="36" rx="8" fill="#fff" stroke={c} strokeWidth="1.8"/><C x={20} y={5 + i * 43} a="start" s={15.5} c={c}>{a}</C><C x={280} y={5 + i * 43} a="end" w={600} s={15}>{b}</C></g>)}</svg>);
export const CartePC = () => (
  <svg viewBox="0 -30 300 150" role="img" style={CARTE} aria-label="Énergie libérée : E égale m fois PC. E en kilojoules, m en kilogrammes, PC en kilojoules par kilogramme.">
    <C x={150} y={14} s={25} c={ORANGE}>E = m × PC</C><C x={150} y={46} w={600}>E en kJ ; m en kg</C><C x={150} y={68} w={600}>PC, pouvoir calorifique, en kJ/kg</C><C x={150} y={102} c={BLEU}>PC grand : moins de masse à emporter</C></svg>);

// ══════════ Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
const Bougie = ({ x, y }) => <g><rect x={x - 9} y={y - 40} width="18" height="40" fill="#fef3c7" stroke="#b45309" strokeWidth="1.6"/><path d={`M${x},${y - 40} v-7`} stroke={ENCRE} strokeWidth="2"/><path d={`M${x},${y - 70} q12,15 0,24 q-12,-9 0,-24 Z`} fill="#f97316"/><path d={`M${x},${y - 60} q6,8 0,13 q-6,-5 0,-13 Z`} fill="#fef08a"/></g>;
export function SchemaSti1Comb({ titre, vue, lignes = [], formule, sansProduits , sansReperes }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'poele' && <svg viewBox="0 -44 400 262" role="img" style={base} aria-label={`${titre}. Trois éléments repérés A, B et C.`}>
        <rect x="0" y="190" width="400" height="28" fill="#d6b98a"/><rect x="120" y="20" width="160" height="170" rx="12" fill="#334155" stroke="#0f172a" strokeWidth="2.5"/><rect x="138" y="38" width="124" height="82" rx="6" fill="#0f172a"/><Flamme x={200} y={114} l={86} h={52} genre="jaune"/><rect x="138" y="134" width="124" height="38" rx="5" fill="#c4b5fd" stroke="#e2e8f0" strokeWidth="2"/><T x={200} y={158} s={15.5} halo={false}>réservoir</T><path d="M0,60 H96 M96,60 l-12,-7 M96,60 l-12,7" stroke={BLEU} strokeWidth="4" fill="none" strokeLinecap="round"/><T x={44} y={46} s={15.5} c={BLEU}>air</T>
        {!sansReperes && <><Rep x={340} y={40} l="A" vx={222} vy={86}/><Rep x={340} y={150} l="B" vx={250} vy={150}/><Rep x={60} y={110} l="C" vx={60} vy={62}/></>}</svg>}
      {vue === 'cartouche' && <svg viewBox="0 -44 400 262" role="img" style={base} aria-label={`${titre}. Trois pictogrammes repérés A, B et C.`}>
        <path d="M130,70 Q130,34 170,30 H230 Q270,34 270,70 V178 Q270,194 254,194 H146 Q130,194 130,178 Z" fill="#7fc0e6" stroke="#0f3d5c" strokeWidth="2.5"/><rect x="184" y="4" width="32" height="28" rx="4" fill="#475569"/><rect x="138" y="78" width="124" height="100" rx="6" fill="#fff" stroke="#0f3d5c" strokeWidth="1.5"/><T x={200} y={98} s={16} halo={false}>butane</T><T x={200} y={118} s={15} halo={false} w={600}>230{NB}g</T>
        {[176, 224].map(x => <path key={x} d={`M${x},126 l20,20 l-20,20 l-20,-20 Z`} fill="#fff" stroke={ROUGE} strokeWidth="2.8"/>)}<path d="M176,134 q12,10 0,19 q-12,-9 0,-19 Z M169,157 h14" fill={ENCRE} stroke={ENCRE} strokeWidth="1.6"/><g transform="rotate(-28 224 146)"><rect x="213" y="142" width="19" height="8.5" rx="3.5" fill={ENCRE}/><rect x="232" y="144.4" width="5" height="3.8" fill={ENCRE}/></g>
        {!sansReperes && <><Rep x={60} y={150} l="A" vx={165} vy={146}/><Rep x={340} y={164} l="B" vx={236} vy={150}/><Rep x={340} y={92} l="C" vx={226} vy={113}/></>}</svg>}
      {vue === 'cloches' && <svg viewBox="0 -44 400 236" role="img" style={base} aria-label={`${titre}. Deux bougies identiques, l’une sous un petit bocal, l’autre sous un grand.`}>
        <rect x="0" y="160" width="400" height="26" fill="#a9754a"/><Bougie x={110} y={160}/><Bougie x={280} y={160}/><path d="M74,160 V88 Q74,66 96,66 H124 Q146,66 146,88 V160" fill="#bae6fd" fillOpacity="0.35" stroke="#0369a1" strokeWidth="3"/><path d="M214,160 V26 Q214,-4 244,-4 H316 Q346,-4 346,26 V160" fill="#bae6fd" fillOpacity="0.35" stroke="#0369a1" strokeWidth="3"/><T x={110} y={48} s={16}>petit bocal</T><T x={280} y={-16} s={16}>grand bocal</T></svg>}
      {vue === 'huile' && <svg viewBox="0 -44 400 236" role="img" style={base} aria-label={`${titre}. Une poêle dont l’huile brûle sur une plaque ; à côté, un couvercle et une carafe d’eau.`}>
        <rect x="0" y="150" width="400" height="36" fill="#cbd5e1"/><rect x="60" y="138" width="170" height="12" rx="3" fill="#0f172a"/><Flamme x={145} y={112} l={110} h={84} genre="jaune"/><path d="M78,108 H212 L202,136 H88 Z" fill="#334155" stroke="#0f172a" strokeWidth="2"/><path d="M212,112 L270,96" stroke="#0f172a" strokeWidth="9" strokeLinecap="round"/><path d="M240,150 Q288,114 336,150 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5"/><circle cx="288" cy="127" r="7" fill="#0f172a"/><T x={288} y={174} s={15.5}>couvercle</T><path d="M348,78 H388 L382,150 H354 Z" fill="#fff" stroke="#0369a1" strokeWidth="2.5"/><path d="M350,96 H386 L382,149 H354 Z" fill="#7dd3fc"/><T x={368} y={68} s={15.5}>eau</T><T x={130} y={174} s={15.5}>huile en feu</T></svg>}
      {vue === 'chauffe-eau' && <svg viewBox="0 -44 400 262" role="img" style={base} aria-label={`${titre}. Un chauffe-eau à gaz dans une salle de bains ; sa flamme est jaune ; la grille d’aération est bouchée par un chiffon.`}>
        <rect x="0" y="-44" width="400" height="236" fill="#e0f2fe"/>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 44},-44 V192`} stroke="#fff" strokeWidth="2"/>)}{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0,${-14 + i * 40} H400`} stroke="#fff" strokeWidth="2"/>)}<rect x="0" y="192" width="400" height="26" fill="#94a3b8"/><rect x="70" y="-22" width="120" height="156" rx="10" fill="#fff" stroke="#334155" strokeWidth="2.5"/><rect x="92" y="60" width="76" height="50" rx="5" fill="#0f172a"/><Flamme x={130} y={106} l={60} h={36} genre="jaune"/><path d="M100,134 V170 M160,134 V170" stroke="#b45309" strokeWidth="6"/><T x={130} y={10} s={15.5}>chauffe-eau</T><T x={130} y={30} s={15.5}>à gaz</T>
        <rect x="270" y="50" width="86" height="62" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="2"/>{[62, 74, 86, 98].map(y => <path key={y} d={`M278,${y} H348`} stroke="#334155" strokeWidth="3"/>)}<path d="M276,54 q22,-12 40,2 q22,-8 34,8 q8,22 -4,40 q-20,14 -36,4 q-22,8 -34,-8 q-8,-24 0,-46 Z" fill="#f9a8d4" stroke="#be185d" strokeWidth="2" opacity="0.92"/><T x={313} y={36} s={15.5}>aération</T><T x={313} y={138} s={15.5} c="#be185d">chiffon</T></svg>}
      {vue === 'pompe' && <svg viewBox="0 -44 400 236" role="img" style={base} aria-label={`${titre}. Une pompe avec trois pistolets : E85, SP98 et B7.`}>
        <rect x="0" y="164" width="400" height="26" fill="#94a3b8"/><rect x="110" y="-20" width="180" height="184" rx="12" fill="#f1f5f9" stroke="#334155" strokeWidth="2.5"/><rect x="132" y="0" width="136" height="44" rx="5" fill="#0f172a"/><text x="200" y="30" textAnchor="middle" fontSize="20" fontWeight="800" fill="#86efac">0,00{NB}L</text>
        {[['E85', 145, VIOLET, 'rond'], ['SP98', 200, VERT, 'rond'], ['B7', 255, ENCRE, 'carré']].map(([n, x, c]) => <g key={n}><T x={x} y={70} s={16} c={c}>{n}</T><path d={`M${x - 11},84 h20 v12 h-9 v34 h-12 Z`} fill={c}/><path d={`M${x - 6},130 q-2,22 6,30`} fill="none" stroke={c} strokeWidth="4"/></g>)}</svg>}
      {vue === 'flamme' && <svg viewBox="0 -44 400 186" role="img" style={base} aria-label={`${titre}. Un brûleur alimenté par ${lignes[0] || 'un combustible'}.`}>
        <rect x="150" y="96" width="100" height="22" rx="5" fill="#334155"/><Flamme x={200} y={97} l={88} h={58}/><Fleche x1={40} x2={140} y1={107} c={ORANGE}/><T x={88} y={92} s={16} c={ORANGE}>{formule}</T><Fleche x1={360} x2={262} y1={107} c={BLEU}/><T x={314} y={92} s={16} c={BLEU}>O₂ de l’air</T>{!sansProduits && <><Fleche x1={200} x2={200} y1={34} y2={-8} c={GRIS}/><T x={200} y={-18} s={16} c={GRIS}>CO₂ et H₂O</T></>}</svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
