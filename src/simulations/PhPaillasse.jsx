/* eslint-disable react-refresh/only-export-components -- fichier de dessins : les scènes partagent leurs constantes avec les simulations */
// Dessins de la paillasse « pH » (sims 147 et 149, TSTL SPCL) : béchers et pH-mètre à sonde déplaçable, loupe sur les espèces en solution,
// dilution à la fiole jaugée, courbe du coefficient de dissociation, cartes « À retenir ».
import { useEffect, useId, useRef, useState } from 'react';
import { reduit } from './Sti1ForcesScenes';
import { useGlisser, fleches, BLEU, VERT, ORANGE, ROUGE, ENCRE, GRIS } from './SonScenes';
import { nbf, NB } from './sti1SignauxModele';
import * as A from './acideStlModele';

const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const SVG = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', borderRadius: 12, touchAction: 'pan-y' };
export const borner = (x, a, b) => Math.max(a, Math.min(b, x));
export const ROSE = '#be123c';                                          // H₃O⁺, partout
const W = 400, SOL = 252;

// Position qui rejoint sa cible en douceur (immédiatement si l'élève préfère moins de mouvement)
export function useRejoint(cible, vite = 0.16) {
  const [p, setP] = useState(cible), [cx, cy] = cible;
  useEffect(() => {
    let id; const pas = () => { let fini = false;
      setP(([x, y]) => { const dx = cx - x, dy = cy - y; fini = Math.abs(dx) + Math.abs(dy) < 0.4 || reduit(); return fini ? [cx, cy] : [x + dx * vite, y + dy * vite]; });
      if (!fini) id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas); return () => cancelAnimationFrame(id);
  }, [cx, cy, vite]);
  return p;
}

// ══════════ Verrerie ══════════
// Bécher : axe x, fond y, largeur l, hauteur h ; n : hauteur de liquide (0 à 1)
export function Becher({ x, y = SOL, l = 84, h = 96, n = 0.68, liquide = '#bfdbfe', id, remous = 0, grad = true }) {
  const g = x - l / 2, d = x + l / 2, yl = y - 4 - n * (h - 10);
  return (<g>
    <ellipse cx={x} cy={y + 2} rx={l * 0.56} ry="5" fill={ENCRE} opacity="0.13"/>
    <path d={`M${g + 3},${yl} V${y - 9} Q${g + 3},${y - 3} ${g + 10},${y - 3} H${d - 10} Q${d - 3},${y - 3} ${d - 3},${y - 9} V${yl} z`} fill={liquide} opacity="0.8"/>
    <ellipse cx={x} cy={yl} rx={l / 2 - 3} ry={3.6 + remous} fill="#fff" opacity="0.6"/>
    <path d={`M${g - 6},${y - h - 3} Q${g + 1},${y - h} ${g + 1},${y - h + 8} V${y - 9} Q${g + 1},${y - 1} ${g + 10},${y - 1} H${d - 10} Q${d - 1},${y - 1} ${d - 1},${y - 9} V${y - h + 6} Q${d - 1},${y - h} ${d + 3},${y - h - 2}`} fill={`url(#${id}v)`} stroke="#64748b" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"/>
    {grad && [0.25, 0.45, 0.65].map(k => <path key={k} d={`M${d - 5},${y - 4 - k * (h - 10)} h-12`} stroke="#64748b" strokeWidth="1.5"/>)}
    <path d={`M${g + 9},${y - h + 14} V${y - 18}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.75"/>
  </g>);
}
export const VerreDefs = ({ id }) => (<defs>
  <linearGradient id={`${id}v`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55"/><stop offset="0.4" stopColor="#fff" stopOpacity="0.05"/><stop offset="1" stopColor="#fff" stopOpacity="0.35"/></linearGradient>
  <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef4fb"/><stop offset="1" stopColor="#fff"/></linearGradient>
  <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6c3a5"/><stop offset="1" stopColor="#b99c74"/></linearGradient>
  <linearGradient id={`${id}s`} x1="0" x2="1"><stop offset="0" stopColor="#1e3a8a"/><stop offset="0.45" stopColor="#60a5fa"/><stop offset="1" stopColor="#1e3a8a"/></linearGradient>
</defs>);
// Sonde de pH : (x, y) = bout du bulbe de verre
export const Sonde = ({ x, y, id }) => (<g transform={`translate(${x} ${y})`}>
  <circle cy="-7" r="7.5" fill="#e0f2fe" stroke="#475569" strokeWidth="1.8"/><circle cy="-7" r="3" fill="#38bdf8" opacity="0.8"/>
  <rect x="-7.5" y="-78" width="15" height="66" rx="3" fill="#f8fafc" fillOpacity="0.8" stroke="#475569" strokeWidth="1.8"/><path d="M0,-74 V-12" stroke="#94a3b8" strokeWidth="2.4"/><path d="M-4,-72 V-18" stroke="#fff" strokeWidth="2"/>
  <rect x="-10" y="-102" width="20" height="27" rx="4" fill={`url(#${id}s)`} stroke="#172554" strokeWidth="1.4"/></g>);
export const PhMetre = ({ x, y, lecture, nom = 'pH-mètre' }) => (<g transform={`translate(${x} ${y})`}>
  <rect width="116" height="68" rx="10" fill="#334155" stroke={ENCRE} strokeWidth="1.5"/><rect x="8" y="8" width="100" height="36" rx="5" fill="#d9f99d" stroke="#1a2e05" strokeWidth="1.4"/>
  <text x="16" y="32" fontSize="14.5" fontWeight="800" fill="#365314">pH</text><text x="101" y="35" textAnchor="end" fontSize={lecture.length > 4 ? 21 : 26} fontWeight="800" fill="#1a2e05" fontFamily="ui-monospace, monospace">{lecture}</text>
  <text x="9" y="60" fontSize="13" fontWeight="700" fill="#e2e8f0">{nom}</text><circle cx="103" cy="56" r="4.5" fill="#22c55e"/></g>);

// ══════════ 1. Béchers et pH-mètre ══════════
// bechers : [{ nom, sous, ph, pose }] ; sonde : rang du bécher où elle plonge, -1 au repos ; releves : étiquettes « pH » au-dessus des béchers mesurés
const REPOS = [26, 240];
export function SceneBechers({ bechers, sonde, setSonde, etroit, invite, releves = [], maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), [drag, setDrag] = useState(null);
  const n = bechers.length, X = i => (n === 1 ? 190 : n === 2 ? 125 + i * 150 : 103 + i * 110), h0 = etroit ? 6 : 0, mx = etroit ? 134 : 276;   // téléphone : l'afficheur évite les boutons « agrandir » et « Replier »
  const place = i => (i < 0 || i >= n ? REPOS : [X(i) + 21, SOL - 14]), [sx, sy] = useRejoint(drag || place(sonde), drag ? 0.6 : 0.16);
  const lache = () => { if (!drag) return; let k = -1; bechers.forEach((_, i) => { if (Math.abs(drag[0] - X(i) - 10) < 52) k = i; }); setSonde(k); setDrag(null); };
  const lu = sonde >= 0 && sonde < n && !drag && Math.abs(sy - SOL + 14) < 12 && Math.abs(sx - X(sonde) - 21) < 12 ? bechers[sonde].ph : null, lecture = lu === null ? '-,--' : nbf(lu, 2);
  const pose = q => setDrag([borner(q.X, 14, W - 14), borner(q.Y + 60, 108, SOL - 12)]);
  return (
    <svg ref={ref} viewBox={`0 ${-h0} ${W} ${298 + h0}`} role="img" style={{ ...SVG, maxWidth, border: '1px solid #cbd5e1' }} {...(setSonde ? { ...gestes, onPointerUp: ev => { gestes.onPointerUp(ev); lache(); }, onPointerCancel: ev => { gestes.onPointerCancel(ev); setDrag(null); } } : {})}
      aria-label={`Une paillasse avec un pH-mètre et ${n > 1 ? `${n} béchers` : 'un bécher'} : ${bechers.map(b => `${b.nom}, ${b.sous}`).join(' ; ')}. ${sonde < 0 ? 'La sonde est au repos.' : `La sonde plonge dans le bécher ${bechers[sonde]?.nom}, le pH-mètre affiche ${lecture}.`}`}>
      <VerreDefs id={id}/><rect y={-h0} width={W} height={SOL + h0} fill={`url(#${id}m)`}/>
      <rect y={SOL - 4} width={W} height={52} fill={`url(#${id}p)`}/><path d={`M0,${SOL - 4} H${W}`} stroke="#8a6d46" strokeWidth="1.6"/>
      {/* flacon de rangement de la sonde */}
      <rect x="13" y={SOL - 34} width="26" height="34" rx="4" fill="#fde68a" fillOpacity="0.75" stroke="#92400e" strokeWidth="1.6"/>
      {bechers.map((b, i) => <g key={i} onClick={setSonde ? () => setSonde(i) : undefined} style={setSonde ? { cursor: 'pointer' } : undefined}><Becher x={X(i)} id={id}/></g>)}
      <path d={`M${sx},${sy - 100} C${sx},${sy - 150} ${mx + 22},${128} ${mx + 22},78`} fill="none" stroke={ENCRE} strokeWidth="3.4" strokeLinecap="round" opacity="0.85"/>
      <PhMetre x={mx} y={10} lecture={lecture}/>
      <g {...(setSonde ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Sonde du pH-mètre', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': sonde + 1, 'aria-valuetext': sonde < 0 ? 'au repos' : `dans ${bechers[sonde]?.nom}, ${bechers[sonde]?.sous}`,
        style: { cursor: 'grab', outline: 'none' }, onPointerDown: prendre(pose), onKeyDown: fleches(s => setSonde(borner(sonde + s, -1, n - 1))) } : {})}>
        <rect x={sx - 22} y={sy - 106} width="44" height="110" fill="transparent"/>
        {invite && <circle cx={sx} cy={sy - 88} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
        <Sonde x={sx} y={sy} id={id}/></g>
      {/* devant de verre du bécher où plonge la sonde : elle est vue à travers */}
      {bechers.map((b, i) => <g key={i} pointerEvents="none">
        <text x={X(i)} y={SOL + 17} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ENCRE}>{b.nom}</text><text x={X(i)} y={SOL + 35} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>{b.sous}</text>
        {releves.includes(i) && <g><rect x={X(i) - 58} y={SOL - 128} width="66" height="23" rx="7" fill="#fff" stroke={BLEU} strokeWidth="1.6"/><text x={X(i) - 25} y={SOL - 111} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={BLEU}>pH {nbf(b.ph, 2)}</text></g>}
      </g>)}
    </svg>);
}

// ══════════ 2. Loupe : les espèces en solution ══════════
// Molécule d'acide : grosse boule et petit H blanc ; ion A⁻ : la même boule avec « − » ; H₃O⁺ : boule rouge et trois H
export const EspeceAcide = ({ x, y, c, r = 10 }) => (<g><circle cx={x + r * 0.95} cy={y - r * 0.6} r={r * 0.52} fill="#fff" stroke={GRIS} strokeWidth="1.4"/><circle cx={x} cy={y} r={r} fill={c} stroke={ENCRE} strokeOpacity="0.45" strokeWidth="1.2"/><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.28} fill="#fff" opacity="0.5"/></g>);
export const EspeceBase = ({ x, y, c, r = 10 }) => (<g><circle cx={x} cy={y} r={r} fill="#fff" stroke={c} strokeWidth="3"/><path d={`M${x - r * 0.45},${y} h${r * 0.9}`} stroke={c} strokeWidth="3"/></g>);
export const EspeceH3O = ({ x, y, r = 8.5 }) => (<g>{[-90, 30, 150].map(a => <circle key={a} cx={x + r * 1.05 * Math.cos(a * Math.PI / 180)} cy={y + r * 1.05 * Math.sin(a * Math.PI / 180)} r={r * 0.46} fill="#fff" stroke={GRIS} strokeWidth="1.2"/>)}<circle cx={x} cy={y} r={r} fill={ROSE} stroke="#4c0519" strokeWidth="1"/><path d={`M${x - r * 0.45},${y} h${r * 0.9} M${x},${y - r * 0.45} v${r * 0.9}`} stroke="#fff" strokeWidth="2.2"/></g>);
// Places réparties en spirale, sans chevauchement : une sur deux aux 25 molécules d'acide (ou A⁻), les autres aux H₃O⁺ ; ordre mélangé, fixe
const PLACES = (() => { const n = 2 * A.N_LOUPE, place = i => { const r = Math.sqrt((i + 0.5) / n), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), i]; };
  return Array.from({ length: n }, (_, k) => { const j = k % A.N_LOUPE; return place(k < A.N_LOUPE ? 2 * ((j * 7 + 9) % 25) : 2 * ((j * 7 + 3) % 25) + 1); }); })();
export function Loupe({ x, y, R, k, coul, t = 0, n = A.N_LOUPE }) {
  const N = n + k, Rp = R - 17;
  return (<g>
    <circle cx={x} cy={y} r={R} fill="#eff6ff" stroke="#1e293b" strokeWidth="5"/><circle cx={x} cy={y} r={R - 4} fill="none" stroke="#fff" strokeWidth="2" opacity="0.8"/>
    {Array.from({ length: N }, (_, i) => { const [px, py, g] = PLACES[i]; const X = x + Rp * px + 2.6 * Math.sin(t * 1.3 + g * 2.1), Y = y + Rp * py + 2.6 * Math.cos(t * 1.1 + g * 1.3), s = R / 118;
      return i < k ? <EspeceBase key={i} x={X} y={Y} c={coul} r={9.2 * s}/> : i < n ? <EspeceAcide key={i} x={X} y={Y} c={coul} r={9.2 * s}/> : <EspeceH3O key={i} x={X} y={Y} r={8.5 * s}/>; })}
  </g>);
}
// vues : 1 ou 2 loupes [{ acide (fiche de ACIDES), C, titre }] ; nombres : écrire le nombre de chaque espèce
const seulTel = (vues, etroit) => (etroit && vues.length === 1 ? 16 : 0);
export function SceneLoupe({ vues, t, etroit, nombres = false, maxWidth = 600 }) {
  const h0 = seulTel(vues, etroit), seul = vues.length === 1;
  return (
    <svg viewBox={`0 ${-h0} 400 ${(seul ? 252 : 262) + h0}`} role="img" style={{ ...SVG, maxWidth, border: '1px solid #cbd5e1' }}
      aria-label={`Vue très grossie de la solution, l’eau n’est pas dessinée. ${vues.map(v => { const k = A.dissociees(A.alpha(v.C, v.acide.pKa)); return `${v.titre || v.acide.nom} : ${A.N_LOUPE - k} molécules ${v.acide.acide}${nombres || k ? `, ${k} ions ${v.acide.base} et ${k} ions H₃O⁺` : ''}`; }).join('. ')}.`}>
      <rect y={-h0} width="400" height={262 + h0} fill="#f8fafc"/>
      {vues.map((v, i) => { const k = A.dissociees(A.alpha(v.C, v.acide.pKa)), c = v.acide.coul;
        if (seul) { const l = [[EspeceAcide, v.acide.acide, A.N_LOUPE - k], [EspeceBase, v.acide.base, k], [EspeceH3O, 'H₃O⁺', k]]; return (<g key={i}>
          <Loupe x={134} y={125} R={118} k={k} coul={c} t={t}/>
          {l.map(([dessin, nom, q], j) => <g key={nom}>{dessin({ x: 275, y: 66 + j * 52, c })}<text x="293" y={71 + j * 52} fontSize="16" fontWeight="800" fill={j === 2 ? ROSE : ENCRE}>{nom}</text>{nombres && <text x="293" y={89 + j * 52} fontSize="14" fontWeight="700" fill={GRIS}>{q} sur la vue</text>}</g>)}
          <text x="268" y="222" fontSize="13" fontWeight="700" fill={GRIS}>eau non dessinée</text></g>); }
        const x = 101 + 198 * i; return (<g key={i}><text x={x} y="219" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={c}>{v.titre || v.acide.nom}</text><Loupe x={x} y={102} R={95} k={k} coul={c} t={t + i}/>
          <text x={x} y="238" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ENCRE}>{k} dissociée{k > 1 ? 's' : ''} sur {A.N_LOUPE}</text><text x={x} y="256" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={GRIS}>{v.sous}</text></g>); })}
    </svg>);
}

// ══════════ 3. Dilution : pipette jaugée et fiole jaugée ; p de 0 à 1 ══════════
export function SceneDilution({ p, etroit, avant, apres, nom, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = etroit ? 76 : 44, u = (a, b) => borner((p - a) / (b - a), 0, 1), dou = k => k * k * (3 - 2 * k);
  // pipette : descend dans le bécher, se remplit, passe au-dessus de la fiole, se vide ; puis on complète à l'eau distillée
  const plonge = dou(u(0, 0.08)), plein = u(0.08, 0.24) - u(0.5, 0.64), monte = dou(u(0.24, 0.34)), va = dou(u(0.32, 0.44)), desc = dou(u(0.44, 0.5)), part = dou(u(0.64, 0.7)), eau = u(0.72, 0.94);
  const px = 86 + (245 - 86) * va - 60 * part, py = 146 + 76 * plonge * (1 - monte) - 78 * va + 20 * desc - 70 * part;
  const fx = 245, fy = 244, niv = 0.1 * u(0.5, 0.64) + 0.9 * eau, ball = borner(niv / 0.82, 0, 1), col = borner((niv - 0.82) / 0.18, 0, 1), yb = fy - 3 - ball * 78, yc = fy - 81 - col * 44;
  const texte = p <= 0 ? 'prêt à diluer' : p < 0.34 ? `on prélève 10${NB}mL` : p < 0.7 ? 'on verse dans la fiole' : p < 0.95 ? 'on complète avec de l’eau' : 'jusqu’au trait : 100 mL';
  return (
    <svg viewBox={`0 ${-h0} 400 ${298 + h0}`} role="img" style={{ ...SVG, maxWidth, border: '1px solid #cbd5e1' }} aria-label={`Dilution : une pipette jaugée prélève 10 millilitres de la solution du bécher et les verse dans une fiole jaugée de 100 millilitres, que l’on complète avec de l’eau distillée. Étape : ${texte}.`}>
      <VerreDefs id={id}/><rect y={-h0} width="400" height={SOL + h0} fill={`url(#${id}m)`}/><rect y={SOL - 4} width="400" height="52" fill={`url(#${id}p)`}/><path d={`M0,${SOL - 4} H400`} stroke="#8a6d46" strokeWidth="1.6"/>
      <Becher x={86} id={id} l={92} n={0.68 - 0.07 * u(0.08, 0.24)}/>
      {/* fiole jaugée */}
      <clipPath id={`${id}f`}><path d={`M${fx - 8},${fy - 170} V${fy - 84} C${fx - 14},${fy - 66} ${fx - 44},${fy - 50} ${fx - 44},${fy - 24} Q${fx - 44},${fy} ${fx - 24},${fy} H${fx + 24} Q${fx + 44},${fy} ${fx + 44},${fy - 24} C${fx + 44},${fy - 50} ${fx + 14},${fy - 66} ${fx + 8},${fy - 84} V${fy - 170} z`}/></clipPath>
      <ellipse cx={fx} cy={fy + 5} rx="48" ry="5" fill={ENCRE} opacity="0.13"/>
      <g clipPath={`url(#${id}f)`}><rect x={fx - 50} y={yb} width="100" height={fy - yb} fill="#bfdbfe" opacity={0.95 - 0.35 * eau}/>{col > 0 && <rect x={fx - 10} y={yc} width="20" height={fy - 80 - yc} fill="#bfdbfe" opacity="0.62"/>}</g>
      <path d={`M${fx - 11},${fy - 171} L${fx - 8},${fy - 168} V${fy - 84} C${fx - 14},${fy - 66} ${fx - 44},${fy - 50} ${fx - 44},${fy - 24} Q${fx - 44},${fy} ${fx - 24},${fy} H${fx + 24} Q${fx + 44},${fy} ${fx + 44},${fy - 24} C${fx + 44},${fy - 50} ${fx + 14},${fy - 66} ${fx + 8},${fy - 84} V${fy - 168} L${fx + 11},${fy - 171}`} fill={`url(#${id}v)`} stroke="#64748b" strokeWidth="2.2" strokeLinejoin="round"/>
      <path d={`M${fx - 9},${fy - 125} h18`} stroke={ROUGE} strokeWidth="2.4"/><path d={`M${fx + 14},${fy - 125} h14`} stroke={ROUGE} strokeWidth="1.4"/><text x={fx + 32} y={fy - 120} fontSize="14" fontWeight="700" fill={ROUGE}>trait de jauge</text>
      <text x={fx} y={fy - 22} textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>100{NB}mL</text>
      {/* pissette d'eau distillée : jet */}
      {eau > 0 && eau < 1 && <path d={`M${fx + 62},${fy - 206} Q${fx + 8},${fy - 214} ${fx + 1},${fy - 160} V${yc}`} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round"/>}
      {eau > 0 && <g transform={`translate(${fx + 62} ${fy - 206})`} opacity={eau >= 1 ? 0 : 1}><path d="M0,0 L22,-6 V4" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round"/><rect x="22" y="2" width="44" height="54" rx="8" fill="#f0f9ff" stroke="#64748b" strokeWidth="1.8"/><rect x="24" y="22" width="40" height="32" rx="6" fill="#bae6fd"/><text x="44" y="43" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ENCRE}>eau</text></g>}
      {/* pipette jaugée */}
      <g transform={`translate(${px} ${py}) scale(0.8)`} opacity={part >= 1 ? 0 : 1}>
        <path d="M-2.5,0 L-3,-24 Q-9,-30 -9,-40 V-62 Q-9,-72 -3,-78 V-122 h6 V-78 Q9,-72 9,-62 V-40 Q9,-30 3,-24 L2.5,0 z" fill="#fff" fillOpacity="0.85" stroke="#475569" strokeWidth="1.8"/>
        {plein > 0 && <clipPath id={`${id}pp`}><rect x="-12" y={-100 * plein} width="24" height={100 * plein}/></clipPath>}{plein > 0 && <path clipPath={`url(#${id}pp)`} d="M-2,0 L-2,-24 Q-8,-30 -8,-40 V-62 Q-8,-72 -2,-78 V-122 h4 V-78 Q8,-72 8,-62 V-40 Q8,-30 2,-24 L2,0 z" fill="#60a5fa"/>}
        <path d="M-4,-100 h8" stroke={ROUGE} strokeWidth="2"/><rect x="-6" y="-146" width="12" height="26" rx="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.2"/></g>
      {desc > 0 || <text x={px + 16} y={py - 38} fontSize="13.5" fontWeight="800" fill={ENCRE} {...lisible}>10{NB}mL</text>}
      <text x="86" y={SOL + 17} textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{nom}</text><text x="86" y={SOL + 35} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>{avant}</text>
      <text x={fx} y={SOL + 17} textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{p >= 0.94 ? nom : 'fiole jaugée'}</text>{p >= 0.94 && <text x={fx} y={SOL + 35} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={VERT}>{apres}</text>}
      <text x="12" y={etroit ? -8 : -22} fontSize="15.5" fontWeight="800" fill={ORANGE} {...lisible}>{texte}</text>
    </svg>);
}

// ══════════ 4. α en fonction de la concentration (axe : la solution est de plus en plus diluée vers la droite) ══════════
// courbes : [fiche] ; points : [{ C, acide }] ; mobile : { C, acide } déplaçable le long de sa courbe
const GX0 = 56, GX1 = 384, GY0 = 34, GY1 = 212, gX = C => GX0 + (-1 - Math.log10(C)) / 4 * (GX1 - GX0), gY = a => GY1 - a * (GY1 - GY0);
export function CourbeAlpha({ courbes, points = [], mobile, setC, etroit, invite, maxWidth = 600 }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 20 : 0;
  const pose = x => setC(10 ** (-1 - Math.round(borner((x - GX0) / (GX1 - GX0), 0, 1) * 40) / 10));
  const m = mobile && { x: gX(mobile.C), y: gY(A.alpha(mobile.C, mobile.acide.pKa)) };
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${262 + h0}`} role="img" style={{ ...SVG, maxWidth, background: '#fff', border: '1px solid #cbd5e1' }} {...(setC ? gestes : {})}
      aria-label={`Coefficient de dissociation en fonction de la concentration, de 10⁻¹ à 10⁻⁵ mole par litre. ${courbes.map(c => c.nom).join(', ')}. ${points.map(p => `Point : ${A.sci(p.C)} mole par litre, ${Math.round(100 * A.alpha(p.C, p.acide.pKa))} %.`).join(' ')}`}>
      <text x={etroit ? 66 : 10} y={etroit ? 2 : 20} fontSize="15" fontWeight="800" fill={ENCRE}>coefficient de dissociation α</text>
      {[0, 25, 50, 75, 100].map(k => <g key={k}><path d={`M${GX0},${gY(k / 100)} H${GX1}`} stroke="#e2e8f0" strokeWidth="1.4"/><text x={GX0 - 6} y={gY(k / 100) + 5} textAnchor="end" fontSize="13.5" fill={GRIS}>{k}{NB}%</text></g>)}
      {[-1, -2, -3, -4, -5].map(e => <g key={e}><path d={`M${gX(10 ** e)},${GY0} V${GY1 + 5}`} stroke="#e2e8f0" strokeWidth="1.4"/><text x={borner(gX(10 ** e), 0, 378)} y={GY1 + 21} textAnchor="middle" fontSize="14" fill={GRIS}>{A.puissance(e)}</text></g>)}
      <path d={`M${GX0},${GY0} V${GY1} H${GX1}`} fill="none" stroke={GRIS} strokeWidth="1.8"/>
      <text x={GX0} y="253" fontSize="14" fontWeight="700" fill={GRIS}>C (mol/L)</text><path d="M250,248 H376 m-9,-6 l9,6 l-9,6" fill="none" stroke={VERT} strokeWidth="2.6"/><text x="244" y="253" textAnchor="end" fontSize="14" fontWeight="800" fill={VERT}>on dilue</text>
      {courbes.map(c => { const pts = Array.from({ length: 61 }, (_, i) => { const C = 10 ** (-1 - i / 15); return [gX(C), gY(A.alpha(C, c.pKa))]; }), q = pts[c.pKa === null ? 8 : c.pKa > 6 ? 30 : c.pKa === 4.8 ? 38 : 40]; return (<g key={c.nom}><polyline points={pts.map(v => v.map(z => z.toFixed(1)).join(',')).join(' ')} fill="none" stroke={c.coul} strokeWidth="3"/>
        {courbes.length > 1 && <text x={q[0] + (c.pKa === 4.8 ? 8 : -8)} y={q[1] + (c.pKa === null || c.pKa === 4.8 ? 18 : -8)} textAnchor={c.pKa === null || c.pKa === 4.8 ? 'start' : c.pKa > 6 ? 'middle' : 'end'} fontSize="14" fontWeight="800" fill={c.coul} {...lisible}>{c.acide}</text>}</g>); })}
      {points.map(p => { const x = gX(p.C), y = gY(A.alpha(p.C, p.acide.pKa)); return <g key={p.C}><circle cx={x} cy={y} r="7" fill={p.acide.coul} stroke="#fff" strokeWidth="2"/><text x={x - 11} y={y - 9} textAnchor="end" fontSize="15" fontWeight="800" fill={p.acide.coul} {...lisible}>{Math.round(100 * A.alphaMesure(p.C, p.acide.pKa))}{NB}%</text></g>; })}
      {m && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label="Concentration C" aria-valuemin={-5} aria-valuemax={-1} aria-valuenow={+Math.log10(mobile.C).toFixed(1)} aria-valuetext={`${A.sci(mobile.C)} mole par litre`} style={{ cursor: 'ew-resize', outline: 'none' }} onPointerDown={prendre(q => pose(q.X))} onKeyDown={fleches(s => pose(m.x + s * (GX1 - GX0) / 40))}>
        <path d={`M${m.x},${m.y} V${GY1}`} stroke={mobile.acide.coul} strokeWidth="1.8" strokeDasharray="5 4"/><circle cx={m.x} cy={m.y} r="26" fill="transparent"/>{invite && <circle cx={m.x} cy={m.y} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
        <circle className="fo-anneau" cx={m.x} cy={m.y} r="13" fill="#fff" stroke={mobile.acide.coul} strokeWidth="4"/><path d={`M${m.x - 7},${m.y} h14 m-4,-3.5 l4,3.5 l-4,3.5 M${m.x - 3},${m.y - 3.5} l-4,3.5 l4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.8"/></g>}
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
export const carte = (h, label, contenu) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{contenu}</svg>;
export const txt = (x, y, t, c = ENCRE, s = 14.5, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const PETIT = [[0, -0.62], [0.58, -0.28], [-0.58, -0.28], [0.06, 0.02], [0.62, 0.34], [-0.56, 0.4], [0.06, 0.66], [-0.1, -0.2]];
const mini = (x, y, R, k, c) => <g><circle cx={x} cy={y} r={R} fill="#eff6ff" stroke="#1e293b" strokeWidth="3"/>{Array.from({ length: 4 }, (_, i) => { const [a, b] = PETIT[[1, 5, 0, 4][i]]; return i < k ? <EspeceBase key={i} x={x + R * a} y={y + R * b} c={c} r={7.5}/> : <EspeceAcide key={i} x={x + R * a} y={y + R * b} c={c} r={7.5}/>; })}{Array.from({ length: k }, (_, i) => { const [a, b] = PETIT[[2, 3, 6][i % 3]]; return i < 3 ? <EspeceH3O key={`h${i}`} x={x + R * a} y={y + R * b} r={6.5}/> : <EspeceH3O key={`h${i}`} x={x + R * 0.12} y={y - R * 0.3} r={6.5}/>; })}</g>;
export const SvgCarteFortFaible = () => carte(170, 'Acide fort : toutes les molécules ont cédé un proton. Acide faible : une partie seulement.', <g>
  {txt(82, 18, 'acide fort', '#0f766e', 15.5)}{mini(82, 80, 52, 4, '#0f766e')}{txt(82, 150, 'tout est dissocié', ENCRE, 13.5)}{txt(82, 166, 'flèche →', '#0f766e', 13.5)}
  {txt(218, 18, 'acide faible', '#1d4ed8', 15.5)}{mini(218, 80, 52, 1, '#1d4ed8')}{txt(218, 150, 'il reste de l’acide', ENCRE, 13.5)}{txt(218, 166, 'flèche ⇌', '#1d4ed8', 13.5)}</g>);
export const SvgCarteEchelle = () => carte(112, 'Échelle de pH : un acide fort à 10⁻² mole par litre a un pH de 2, une base forte de même concentration un pH de 12.', <g>
  <defs><linearGradient id="phe" x1="0" x2="1"><stop offset="0" stopColor="#dc2626"/><stop offset="0.25" stopColor="#f59e0b"/><stop offset="0.5" stopColor="#22c55e"/><stop offset="0.75" stopColor="#3b82f6"/><stop offset="1" stopColor="#6d28d9"/></linearGradient></defs>
  <rect x="16" y="58" width="268" height="14" rx="7" fill="url(#phe)"/>{[0, 7, 14].map(k => <g key={k}>{txt(16 + 268 * k / 14 + (k === 0 ? 4 : k === 14 ? -6 : 0), 90, k, GRIS, 14)}</g>)}{txt(150, 108, 'pH', GRIS, 14)}
  {[[2, 'acide fort', ROUGE], [12, 'base forte', '#6d28d9']].map(([p, l, c]) => <g key={p}><path d={`M${16 + 268 * p / 14},55 l-7,-11 h14 z`} fill={c}/>{txt(p === 2 ? 64 : 296, 20, l, c, 15, p === 2 ? 'start' : 'end')}{txt(p === 2 ? 64 : 296, 38, `C = 10⁻² : pH ${p}`, ENCRE, 13, p === 2 ? 'start' : 'end')}</g>)}</g>);
export const SvgCarteForce = () => carte(116, 'Axe des pKa : plus le pKa est petit, plus l’acide est fort et plus il est dissocié.', <g>
  <path d="M286,58 H16 m11,-7 l-11,7 l11,7" fill="none" stroke={ENCRE} strokeWidth="2.6"/>{txt(58, 40, 'acide plus fort', ROSE, 14.5, 'start')}{txt(282, 40, 'pKa', GRIS, 14.5, 'end')}
  {[['form', 74], ['etha', 178]].map(([k, x]) => <g key={k}><circle cx={x} cy="58" r="7" fill={A.ACIDES[k].coul} stroke="#fff" strokeWidth="2"/>{txt(x, 84, nbf(A.ACIDES[k].pKa, 1), ENCRE, 14.5)}{txt(x, 103, A.ACIDES[k].acide, A.ACIDES[k].coul, 14.5)}</g>)}</g>);
export const SvgCarteDilution = () => carte(142, 'Le coefficient de dissociation augmente quand la concentration diminue.', <g>
  <path d="M44,16 V112 H284" fill="none" stroke={GRIS} strokeWidth="2"/><polyline points={Array.from({ length: 41 }, (_, i) => `${44 + 6 * i},${(112 - 92 * A.alpha(10 ** (-1 - i / 10), 4.8)).toFixed(1)}`).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth="3.4"/>
  {txt(28, 26, 'α', '#1d4ed8', 18)}{txt(92, 98, 'concentrée', ENCRE, 14)}{txt(200, 28, 'très diluée', ENCRE, 14)}<path d="M150,130 H280 m-9,-6 l9,6 l-9,6" fill="none" stroke={VERT} strokeWidth="2.6"/>{txt(142, 135, 'on dilue', VERT, 14.5, 'end')}</g>);
