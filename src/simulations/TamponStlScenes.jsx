/* eslint-disable react-refresh/only-export-components -- fichier de dessins : la couleur de l'indicateur est partagée avec la simulation */
// Scènes et cartes de la simulation 149 « La solution tampon » (TSTL SPCL). Verrerie, sonde et molécules : PhPaillasse.jsx.
import { useId, useRef } from 'react';
import { Becher, VerreDefs, Sonde, PhMetre, EspeceAcide, EspeceBase, SVG, borner, carte, txt } from './PhPaillasse';
import { useGlisser, fleches, VERT, ORANGE, ROUGE, VIOLET, ENCRE, GRIS } from './SonScenes';
import { nbf, NB } from './sti1SignauxModele';
import * as T from './tamponStlModele';

const SOL = 252, lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const BORD = { border: '1px solid #cbd5e1' };
export const CAH = '#1d4ed8', CA = '#0f766e';                           // acide AH, base conjuguée A⁻
// Couleur de l'indicateur universel (teintes indicatives)
const TEINTES = [[1, [220, 38, 38]], [3, [239, 90, 60]], [4.8, [251, 170, 60]], [6, [234, 210, 70]], [7, [140, 200, 80]], [8.5, [60, 180, 150]], [10, [70, 130, 220]], [12.5, [109, 60, 200]]];
export function couleurPh(ph) {
  const i = TEINTES.findIndex(([p]) => p >= ph); if (i <= 0) return `rgb(${(i ? TEINTES.at(-1) : TEINTES[0])[1].join(',')})`;
  const [a, ca] = TEINTES[i - 1], [b, cb] = TEINTES[i], k = (ph - a) / (b - a); return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',')})`;
}
const Fond = ({ id, h0, W = 400 }) => (<g><VerreDefs id={id}/><rect y={-h0} width={W} height={SOL + h0} fill={`url(#${id}m)`}/><rect y={SOL - 4} width={W} height="50" fill={`url(#${id}p)`}/><path d={`M0,${SOL - 4} H${W}`} stroke="#8a6d46" strokeWidth="1.6"/></g>);
const CoulReactif = ajout => (ajout < 0 ? ROUGE : VIOLET);

// ══════════ 1. Même ajout dans l'eau et dans le tampon ══════════
// bechers : [{ nom, sous, ph }] ; ajout (mmol, négatif : acide) ; goutte : des gouttes tombent
export function SceneAjout({ bechers, ajout, reactif = ajout, goutte, t, etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = etroit ? 44 : 0, X = bechers.length > 1 ? [106, 294] : [200], c = CoulReactif(reactif);
  return (
    <svg viewBox={`0 ${-h0} 400 ${298 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }}
      aria-label={`${bechers.map(b => `${b.nom} : le pH-mètre affiche ${nbf(b.ph, 2)}`).join(' ; ')}. ${ajout === 0 ? 'Rien n’a été ajouté.' : `Dans chaque bécher : ${nbf(Math.abs(ajout), 1)} millimole d’${ajout < 0 ? 'ions H₃O⁺' : 'ions HO⁻'} ajoutée.`} La couleur est celle d’un indicateur universel.`}>
      <Fond id={id} h0={h0}/>
      {bechers.map((b, i) => { const x = X[i], tip = 142, yl = SOL - 68; return (<g key={b.nom}>
        <Becher x={x} id={id} l={96} liquide={couleurPh(b.ph)}/>
        <path d={`M${x + 24},137 V76`} stroke={ENCRE} strokeWidth="3.4" opacity="0.85"/><PhMetre x={x - 58} y={10} lecture={nbf(b.ph, 2)}/><Sonde x={x + 24} y={SOL - 14} id={id}/>
        {/* pipette compte-gouttes */}
        {reactif !== 0 && <g transform={`translate(${x - 20} ${tip})`}><path d="M-1.6,0 L-3,-20 V-38 h6 V-20 L1.6,0 z" fill="#fff" stroke="#475569" strokeWidth="1.5"/><path d="M-1,-1 L-2,-20 V-30 h4 V-20 L1,-1 z" fill={c}/><rect x="-6" y="-58" width="12" height="22" rx="6" fill="#94a3b8" stroke="#475569" strokeWidth="1.3"/>
          {goutte && [0, 1].map(k => { const u = (t * 1.9 + k / 2) % 1; return <path key={k} d="M0,-5 C3,0 4,2 4,4 A4,4 0 0 1 -4,4 C-4,2 -3,0 0,-5 z" fill={c} transform={`translate(0 ${6 + u * u * (yl - tip - 8)})`}/>; })}
          {goutte && <ellipse cy={yl - tip} rx={6 + 16 * ((t * 1.9) % 1)} ry={1.6 + 2.6 * ((t * 1.9) % 1)} fill="none" stroke="#fff" strokeWidth="1.8" opacity={1 - (t * 1.9) % 1}/>}</g>}
        <text x={x} y={SOL + 17} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ENCRE}>{b.nom}</text><text x={x} y={SOL + 35} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>{b.sous}</text>
      </g>); })}
      {bechers.length > 1 && reactif !== 0 && <g><text x="200" y="196" textAnchor="middle" fontSize="15" fontWeight="800" fill={c} {...lisible}>{ajout === 0 ? 'à ajouter' : `+ ${nbf(Math.abs(ajout), Number.isInteger(ajout) ? 0 : 1)}${NB}mmol`}</text><text x="200" y="215" textAnchor="middle" fontSize="15" fontWeight="800" fill={c} {...lisible}>{reactif < 0 ? 'de H₃O⁺' : 'de HO⁻'}</text></g>}
    </svg>);
}

// ══════════ 2. Les deux réserves : une boule = 1 mmol ══════════
export function SceneReserves({ couple, nAH, nA, ajout = 0, t, etroit, muet = false, maxWidth = 600 }) {
  const r = T.reserves({ nAH, nA, ajout }), h0 = etroit ? 44 : 0, c = CoulReactif(ajout), pris = Math.abs(ajout) - r.exces, L = 6;
  const pan = (x, titre, n, neufs, coul, Dessin) => (<g>
    <rect x={x} y="8" width="168" height="150" rx="12" fill="#fff" stroke={coul} strokeWidth="2.4"/>
    {Array.from({ length: Math.round(n) }, (_, i) => { const X = x + 21 + (i % L) * 25, Y = 34 + Math.floor(i / L) * 32, neuf = i >= Math.round(n - neufs); return <g key={i}>{neuf && <circle cx={X} cy={Y} r="14.5" fill="#fef08a"/>}{Dessin({ x: X, y: Y, c: coul, r: 9 })}</g>; })}
    <text x={x + 84} y="180" textAnchor="middle" fontSize="16.5" fontWeight="800" fill={coul}>{titre}</text><text x={x + 84} y="200" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ENCRE}>{nbf(n, Number.isInteger(n) ? 0 : 1)}{NB}mmol</text></g>);
  const u = (t * 0.55) % 1, sens = ajout < 0 ? -1 : 1, xm = 200 - sens * 60 + sens * 120 * u;
  return (
    <svg viewBox={`0 ${-h0} 400 ${258 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth, background: '#f8fafc' }}
      aria-label={`Les réserves du tampon : ${nbf(r.nAH, 1)} millimoles de ${couple.AH} et ${nbf(r.nA, 1)} millimoles de ${couple.A}.${r.exces > 0 ? ` ${nbf(r.exces, 1)} millimoles ajoutées n’ont pas pu réagir.` : ''}`}>
      <rect y={-h0} width="400" height={258 + h0} fill="#f8fafc"/>
      {pan(10, couple.AH, r.nAH, ajout < 0 ? pris : 0, CAH, EspeceAcide)}{pan(222, couple.A, r.nA, ajout > 0 ? pris : 0, CA, couple.A === 'NH₃' ? EspeceNeutre : EspeceBase)}
      {ajout !== 0 && pris > 0 && !muet && <g><path d={sens > 0 ? 'M182,84 H214 m-9,-8 l9,8 l-9,8' : 'M218,84 H186 m9,-8 l-9,8 l9,8'} fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><circle cx={borner(xm, 176, 224)} cy="84" r="5.5" fill="#facc15" stroke={ORANGE} strokeWidth="2"/></g>}
      <text x="200" y="228" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ajout ? c : GRIS}>{ajout === 0 ? '1 boule = 1 mmol' : muet ? `on ajoute ${nbf(Math.abs(ajout), 0)}${NB}mmol de ${ajout < 0 ? 'H₃O⁺' : 'HO⁻'}` : ajout < 0 ? `${couple.A} + H₃O⁺ → ${couple.AH} + H₂O` : `${couple.AH} + HO⁻ → ${couple.A} + H₂O`}</text>
      {r.exces > 0 && <text x="200" y="249" textAnchor="middle" fontSize="15" fontWeight="800" fill={ROUGE}>réserve épuisée : {nbf(r.exces, Number.isInteger(r.exces) ? 0 : 1)}{NB}mmol en trop</text>}
    </svg>);
}
const EspeceNeutre = ({ x, y, c, r = 10 }) => <circle cx={x} cy={y} r={r} fill="#fff" stroke={c} strokeWidth="3"/>;

// ══════════ 3. pH selon la quantité ajoutée ══════════
const GX0 = 40, GX1 = 388, GY0 = 30, GY1 = 214, XM = 14, gx = a => GX0 + (a + XM) / (2 * XM) * (GX1 - GX0), gy = p => GY1 - p / 14 * (GY1 - GY0);
// courbes : [{ nom, coul, f (ajout → pH), place: [ajout, pH, ancre] }] ; ajout, setAjout : point déplaçable sur la première courbe
export function CourbeAjout({ courbes, ajout, setAjout, bande, etroit, invite, maxWidth = 600 }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 40 : 0, pose = x => setAjout(Math.round(borner((x - GX0) / (GX1 - GX0) * 2 * XM - XM, -XM, XM) * 2) / 2);
  const m = ajout === undefined ? null : [gx(ajout), gy(courbes[0].f(ajout))];
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${268 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth, background: '#fff' }} {...(setAjout ? gestes : {})}
      aria-label={`pH de 100 millilitres de solution selon la quantité ajoutée, acide à gauche, base à droite. ${courbes.map(c => c.nom).join(' ; ')}.${m ? ` Ajout : ${nbf(ajout, 1)} millimole, pH ${nbf(courbes[0].f(ajout), 2)}.` : ''}`}>
      {bande && <g><rect x={GX0} y={gy(bande[1])} width={GX1 - GX0} height={gy(bande[0]) - gy(bande[1])} fill="#bbf7d0" opacity="0.6"/><text x={GX0 + 6} y={gy(bande[1]) - 5} fontSize="14" fontWeight="800" fill={VERT} {...lisible}>pKa ± 1</text></g>}
      {[0, 2, 4, 6, 8, 10, 12, 14].map(p => <g key={p}><path d={`M${GX0},${gy(p)} H${GX1}`} stroke="#e2e8f0" strokeWidth="1.3"/>{p % 4 === 0 && <text x={GX0 - 7} y={gy(p) + 5} textAnchor="end" fontSize="14" fill={GRIS}>{p}</text>}</g>)}
      {[-10, -5, 0, 5, 10].map(a => <g key={a}><path d={`M${gx(a)},${GY0} V${GY1 + 5}`} stroke={a ? '#e2e8f0' : '#94a3b8'} strokeWidth="1.4"/><text x={gx(a)} y={GY1 + 20} textAnchor="middle" fontSize="14" fill={GRIS}>{Math.abs(a)}</text></g>)}
      <path d={`M${GX0},${GY0} V${GY1} H${GX1}`} fill="none" stroke={GRIS} strokeWidth="1.8"/><text x={etroit ? 74 : GX0} y={etroit ? 14 : 20} textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>pH</text>
      <text x={gx(-7)} y="256" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ROUGE}>← mmol de H₃O⁺</text><text x={gx(7)} y="256" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={VIOLET}>mmol de HO⁻ →</text>
      {[...courbes].reverse().map(c => <g key={c.nom}><polyline points={Array.from({ length: 281 }, (_, i) => { const a = -XM + i / 10; return `${gx(a).toFixed(1)},${gy(c.f(a)).toFixed(1)}`; }).join(' ')} fill="none" stroke={c.coul} strokeWidth="3.2" strokeLinejoin="round"/><text x={gx(c.place[0])} y={gy(c.place[1])} textAnchor={c.place[2] || 'middle'} fontSize="14.5" fontWeight="800" fill={c.coul} {...lisible}>{c.nom}</text></g>)}
      {m && <g {...(setAjout ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Quantité ajoutée', 'aria-valuemin': -XM, 'aria-valuemax': XM, 'aria-valuenow': ajout, 'aria-valuetext': `${nbf(Math.abs(ajout), 1)} millimole ${ajout < 0 ? 'd’acide' : 'de base'}`, style: { cursor: 'ew-resize', outline: 'none' }, onPointerDown: prendre(q => pose(q.X)), onKeyDown: fleches(s => setAjout(borner(ajout + s * 0.5, -XM, XM))) } : {})}>
        <path d={`M${m[0]},${GY0} V${GY1}`} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="5 4"/><circle cx={m[0]} cy={m[1]} r="26" fill="transparent"/>{invite && <circle cx={m[0]} cy={m[1]} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
        <circle className="fo-anneau" cx={m[0]} cy={m[1]} r={setAjout ? 13 : 8} fill="#fff" stroke={ORANGE} strokeWidth="4"/>{setAjout && <path d={`M${m[0] - 7},${m[1]} h14 m-4,-3.5 l4,3.5 l-4,3.5 M${m[0] - 3},${m[1] - 3.5} l-4,3.5 l4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.8"/>}</g>}
    </svg>);
}

// ══════════ 4. Préparer 100 mL de tampon : deux éprouvettes et un bécher ══════════
const EB = 240, EH = 118, yE = v => EB - 4 - v / 100 * EH;
export function SceneMelange({ couple, vB, setVB, etroit, invite, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 44 : 0, ph = T.phMelange(vB, couple.pKa);
  const pose = y => setVB(Math.round(borner((EB - 4 - y) / EH * 100, 1, 99)));
  const ep = (x, v, nom, c, tir) => (<g><ellipse cx={x} cy={SOL - 2} rx="33" ry="5" fill={ENCRE} opacity="0.13"/><path d={`M${x - 26},${SOL - 3} L${x - 16},${EB} H${x + 16} L${x + 26},${SOL - 3} z`} fill="#dbeafe" stroke="#64748b" strokeWidth="1.8"/>
    <rect x={x - 15} y={yE(v)} width="30" height={EB - 3 - yE(v)} fill={c} opacity="0.35"/><path d={`M${x - 20},102 L${x - 17},108 V${EB} H${x + 17} V108 L${x + 19},103`} fill={`url(#${id}v)`} stroke="#64748b" strokeWidth="2.2"/>
    {Array.from({ length: 11 }, (_, k) => <path key={k} d={`M${x - 16},${yE(k * 10)} h${k % 5 ? 7 : 13}`} stroke="#475569" strokeWidth="1.3"/>)}
    <text x={x} y="92" textAnchor="middle" fontSize="15.5" fontWeight="800" fill={c} {...lisible}>{v}{NB}mL</text><text x={x} y={SOL + 17} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ENCRE}>{nom}</text><text x={x} y={SOL + 34} textAnchor="middle" fontSize="13" fontWeight="700" fill={ENCRE}>0,10 mol/L</text>
    {tir && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label={`Volume de la solution de ${nom}`} aria-valuemin={1} aria-valuemax={99} aria-valuenow={v} aria-valuetext={`${v} millilitres`} style={{ cursor: 'ns-resize', outline: 'none' }} onPointerDown={prendre(q => pose(q.Y))} onKeyDown={fleches(s => setVB(borner(vB + s, 1, 99)))}>
      <rect x={x - 26} y={yE(v) - 22} width="80" height="44" fill="transparent"/>{invite && <circle cx={x + 32} cy={yE(v)} r="20" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<path d={`M${x - 15},${yE(v)} H${x + 22}`} stroke={ORANGE} strokeWidth="2.6"/>
      <circle className="fo-anneau" cx={x + 32} cy={yE(v)} r="12" fill="#fff" stroke={ORANGE} strokeWidth="4"/><path d={`M${x + 32},${yE(v) - 6} v12 m-3.5,-4 l3.5,4 l3.5,-4 M${x + 28.5},${yE(v) - 2} l3.5,-4 l3.5,4`} fill="none" stroke={ENCRE} strokeWidth="1.7"/></g>}</g>);
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${298 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} {...(setVB ? gestes : {})} aria-label={`Préparation du tampon : ${100 - vB} millilitres de solution de ${couple.AH} et ${vB} millilitres de solution de ${couple.A}, à la même concentration. Le pH-mètre plongé dans le mélange affiche ${nbf(ph, 2)}.`}>
      <Fond id={id} h0={h0}/>{ep(50, 100 - vB, couple.AH, CAH)}{ep(142, vB, couple.A, CA, !!setVB)}
      <path d="M206,196 h26 m-9,-8 l9,8 l-9,8" fill="none" stroke={GRIS} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/>
      <Becher x={306} id={id} l={100} n={0.72} liquide={couleurPh(ph)}/><path d="M330,137 V76" stroke={ENCRE} strokeWidth="3.4" opacity="0.85"/><PhMetre x={248} y={10} lecture={nbf(ph, 2)}/><Sonde x={330} y={SOL - 14} id={id}/>
      <text x="306" y={SOL + 17} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={ENCRE}>mélange</text><text x="306" y={SOL + 34} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>100 mL</text>
    </svg>);
}

// ══════════ 5. Trois couples sur l'échelle de pH ══════════
export function SceneCouples({ cible, montre = [], etroit, maxWidth = 600 }) {
  const h0 = etroit ? 36 : 0, X = p => 24 + p / 14 * 352;
  return (
    <svg viewBox={`0 ${-h0} 400 ${214 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth, background: '#fff' }} aria-label={`Échelle de pH et trois couples acide-base : ${Object.values(T.COUPLES).map(c => `${c.AH} et ${c.A}, pKa ${nbf(c.pKa, 1)}`).join(' ; ')}. pH visé : ${nbf(cible, 1)}.`}>
      {Object.entries(T.COUPLES).map(([k, c], i) => { const y = 22 + i * 48, on = montre.includes(k); return (<g key={k}>
        <rect x="24" y={y} width={X(c.pKa) - 24} height="28" fill="#dbeafe"/><rect x={X(c.pKa)} y={y} width={376 - X(c.pKa)} height="28" fill="#ccfbf1"/>
        {on && <rect x={X(c.pKa - 1)} y={y - 3} width={X(c.pKa + 1) - X(c.pKa - 1)} height="34" fill="#86efac" fillOpacity="0.65" stroke={VERT} strokeWidth="2" rx="5"/>}
        <path d={`M${X(c.pKa)},${y - 4} v36`} stroke={ENCRE} strokeWidth="2.4"/><text x="30" y={y + 19} fontSize="14.5" fontWeight="800" fill={CAH} {...lisible}>{c.AH}</text><text x="370" y={y + 19} textAnchor="end" fontSize="14.5" fontWeight="800" fill={CA} {...lisible}>{c.A}</text>
        <text x={X(c.pKa) + (cible > c.pKa ? -6 : 6)} y={y + 19} textAnchor={cible > c.pKa ? 'end' : 'start'} fontSize="14" fontWeight="800" fill={ENCRE} {...lisible}>{nbf(c.pKa, 1)}</text></g>); })}
      <path d={`M${X(cible)},10 V174`} stroke={ORANGE} strokeWidth="3" strokeDasharray="7 5"/>
      <path d="M24,174 H384 m-9,-6 l9,6 l-9,6" fill="none" stroke={GRIS} strokeWidth="2"/>{[0, 2, 4, 6, 8, 10, 12, 14].map(p => <text key={p} x={X(p)} y="192" textAnchor="middle" fontSize="14" fill={GRIS}>{p}</text>)}
      <text x={X(cible)} y="209" textAnchor="middle" fontSize="15" fontWeight="800" fill={ORANGE}>pH visé : {nbf(cible, 1)}</text><text x="384" y="209" textAnchor="end" fontSize="14" fontWeight="800" fill={GRIS}>pH</text>
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
export const SvgCarteDefinition = () => carte(128, 'Même ajout d’acide : le pH de l’eau s’effondre, celui de la solution tampon change à peine.', <g>
  {[[84, 'eau', 7, 2, ROUGE], [220, 'tampon', 4.8, 4.7, VERT]].map(([x, n, a, b, c]) => <g key={n}>{txt(x, 18, n, ENCRE, 15.5)}{[[x - 31, a], [x + 31, b]].map(([u, p]) => <g key={u}><path d={`M${u - 19},44 V86 Q${u - 19},92 ${u - 13},92 H${u + 13} Q${u + 19},92 ${u + 19},86 V44`} fill={couleurPh(p)} fillOpacity="0.75" stroke="#64748b" strokeWidth="2"/></g>)}<path d={`M${x - 8},68 h15 m-6,-5 l6,5 l-6,5`} fill="none" stroke={ENCRE} strokeWidth="2.4"/>{txt(x, 112, n === 'eau' ? 'le pH s’effondre' : 'le pH bouge peu', c, 14)}</g>)}</g>);
export const SvgCarteMecanisme = () => carte(126, 'Les ions H₃O⁺ ajoutés sont consommés par la base conjuguée A⁻ ; les ions HO⁻ ajoutés sont consommés par l’acide AH.', <g>
  <rect x="22" y="40" width="90" height="44" rx="10" fill="#dbeafe" stroke={CAH} strokeWidth="2.2"/><rect x="188" y="40" width="90" height="44" rx="10" fill="#ccfbf1" stroke={CA} strokeWidth="2.2"/>{txt(67, 68, 'AH', CAH, 18)}{txt(233, 68, 'A⁻', CA, 18)}
  <path d="M120,52 H180 m-9,-6 l9,6 l-9,6" fill="none" stroke={VIOLET} strokeWidth="3"/><path d="M180,74 H120 m9,-6 l-9,6 l9,6" fill="none" stroke={ROUGE} strokeWidth="3"/>{txt(150, 34, 'ajout de HO⁻', VIOLET, 14)}{txt(150, 104, 'ajout de H₃O⁺', ROUGE, 14)}{txt(150, 122, 'une réserve se vide, l’autre se remplit', GRIS, 13)}</g>);
export const SvgCarteLimite = () => carte(140, 'pH selon l’ajout : un palier où le pH varie peu, puis une chute quand la réserve est épuisée.', <g>
  <path d="M44,14 V112 H288" fill="none" stroke={GRIS} strokeWidth="2"/><polyline points={Array.from({ length: 121 }, (_, i) => { const a = -14 * i / 120; return `${44 + 2 * i},${(118 - 15 * (T.phTampon({ nAH: 10, nA: 10, pKa: 4.8, ajout: a }))).toFixed(1)}`; }).join(' ')} fill="none" stroke={CA} strokeWidth="3.4"/>
  {txt(30, 72, 'pH', ENCRE, 14.5)}{txt(128, 30, 'le tampon résiste', VERT, 14)}{txt(196, 104, 'réserve vide', ROUGE, 14, 'end')}<path d="M202,98 l18,-6" stroke={ROUGE} strokeWidth="2"/>{txt(286, 132, 'acide ajouté', GRIS, 14, 'end')}</g>);
export const SvgCarteZone = () => carte(98, 'Un couple tamponne bien entre pKa moins 1 et pKa plus 1.', <g>
  <rect x="16" y="34" width="134" height="26" fill="#dbeafe"/><rect x="150" y="34" width="134" height="26" fill="#ccfbf1"/><rect x="98" y="30" width="104" height="34" rx="5" fill="#86efac" fillOpacity="0.7" stroke={VERT} strokeWidth="2.2"/><path d="M150,26 V68" stroke={ENCRE} strokeWidth="2.6"/>
  {txt(56, 53, 'AH', CAH, 15.5)}{txt(244, 53, 'A⁻', CA, 15.5)}{txt(150, 20, 'zone tampon', VERT, 14.5)}{txt(98, 86, 'pKa − 1', ENCRE, 14)}{txt(150, 86, 'pKa', ENCRE, 14)}{txt(204, 86, 'pKa + 1', ENCRE, 14)}</g>);

