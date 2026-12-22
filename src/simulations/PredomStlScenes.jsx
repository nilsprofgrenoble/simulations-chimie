// Scènes et cartes de la simulation 148 « pH, pKa et prédominance » (TSTL SPCL) : tubes de bleu de bromothymol et loupe déplaçable,
// diagramme de prédominance et de distribution au pH réglable, formes d'un acide avec leurs protons.
import { useId, useRef } from 'react';
import { SVG, VerreDefs, borner, carte, txt } from './PhPaillasse';
import { useGlisser, fleches, ORANGE, ENCRE, GRIS } from './SonScenes';
import { nbf, NB } from './sti1SignauxModele';
import * as P from './predomStlModele';

const BORD = { border: '1px solid #cbd5e1' }, lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const T = ({ x, y, c = ENCRE, s = 14.5, a = 'middle', g = 800, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={g} fill={c} {...lisible}>{children}</text>;

// Une forme : une boule de sa couleur, sa charge, et un petit H blanc par proton encore cessible
export function Forme({ f, k, x, y, r = 9 }) {
  const n = f.pKas.length - k, ch = f.charges[k];
  return (<g>{Array.from({ length: n }, (_, i) => { const a = (-60 + i * 62) * Math.PI / 180; return <circle key={i} cx={x + r * 1.12 * Math.cos(a)} cy={y + r * 1.12 * Math.sin(a)} r={r * 0.44} fill="#fff" stroke={GRIS} strokeWidth="1.3"/>; })}
    <circle cx={x} cy={y} r={r} fill={(f.boules || f.coul)[k]} stroke={ENCRE} strokeOpacity="0.45" strokeWidth="1.1"/>{ch && <text x={x} y={y + r * 0.42} textAnchor="middle" fontSize={r * (ch.length > 1 ? 1.05 : 1.35)} fontWeight="800" fill="#fff">{ch}</text>}</g>);
}
// 25 places en spirale ; l'ordre d'attribution est mélangé et fixe : une molécule ne change de forme que si la fraction change
const PLACES = Array.from({ length: P.N_LOUPE }, (_, j) => { const i = (j * 7 + 4) % P.N_LOUPE, r = Math.sqrt((i + 0.5) / P.N_LOUPE), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), i]; });
export function Loupe({ f, ph, x, y, R, t = 0 }) {
  const n = P.compter(P.fractions(f, ph)), rang = j => { let s = 0, k = 0; while (j >= (s += n[k])) k++; return k; }, r = R * 0.105;
  return (<g><circle cx={x} cy={y} r={R} fill="#eff6ff" stroke="#1e293b" strokeWidth="4.5"/><circle cx={x} cy={y} r={R - 4} fill="none" stroke="#fff" strokeWidth="2" opacity="0.8"/>
    {PLACES.map(([a, b, g], j) => <Forme key={j} f={f} k={rang(j)} r={r} x={x + (R - 1.9 * r - 3) * a + 1.8 * Math.sin(t * 1.3 + g * 2.1)} y={y + (R - 1.9 * r - 3) * b + 1.8 * Math.cos(t * 1.1 + g * 1.3)}/>)}</g>);
}
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
// Mélange de jaune et de bleu : vert au milieu
const couleurBbt = ph => { const k = P.fractions(P.FAMILLES.bbt, ph)[1]; return k < 0.5 ? mix([250, 204, 21], [74, 171, 90], 2 * k) : mix([74, 171, 90], [37, 99, 235], 2 * k - 1); };

// ══════════ 1. Tubes de bleu de bromothymol et loupe ══════════
const PHS = P.PHS_BBT;
export function SceneTubesBbt({ rang, setRang, t, etroit, invite, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 14 : 0, X = i => 44 + i * 52, x = X(rang), xl = borner(x, etroit ? 116 : 84, etroit ? 284 : 316), R = 74;
  const pose = q => setRang(borner(Math.round((q.X - 44) / 52), 0, 6));
  const n = P.compter(P.fractions(P.FAMILLES.bbt, PHS[rang]));
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${306 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} {...(setRang ? gestes : {})}
      aria-label={`Sept tubes de bleu de bromothymol, de pH 4 (jaune) à pH 10 (bleu), vert à pH 7,1. La loupe montre le tube de pH ${nbf(PHS[rang], 1)} : ${n[0]} molécules HIn jaunes et ${n[1]} ions In⁻ bleus sur ${P.N_LOUPE}.`}>
      <VerreDefs id={id}/><rect y={-h0} width="400" height={306 + h0} fill={`url(#${id}m)`}/>
      <path d={`M${xl - 40},${R + 62} L${x},196 L${xl + 40},${R + 62} z`} fill="#1e293b" opacity="0.12"/>
      <rect x="12" y="194" width="376" height="12" rx="4" fill="#b99c74" stroke="#8a6d46"/>
      {PHS.map((p, i) => <g key={p} onClick={setRang ? () => setRang(i) : undefined} style={setRang ? { cursor: 'pointer' } : undefined}><path d={`M${X(i) - 14},${204} V258 Q${X(i) - 14},272 ${X(i)},272 Q${X(i) + 14},272 ${X(i) + 14},258 V204 z`} fill={couleurBbt(p)}/><path d={`M${X(i) - 14},176 V258 Q${X(i) - 14},272 ${X(i)},272 Q${X(i) + 14},272 ${X(i) + 14},258 V176`} fill={`url(#${id}v)`} stroke={i === rang ? ENCRE : '#64748b'} strokeWidth={i === rang ? 3 : 2}/><T x={X(i)} y={294} c={i === rang ? ORANGE : ENCRE}>{nbf(p, Number.isInteger(p) ? 0 : 1)}</T></g>)}
      <T x={rang > 2 ? 12 : 388} y={168} a={rang > 2 ? 'start' : 'end'} s={14} c={GRIS}>pH de chaque tube</T>
      <g {...(setRang ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Loupe', 'aria-valuemin': 1, 'aria-valuemax': 7, 'aria-valuenow': rang + 1, 'aria-valuetext': `tube de pH ${nbf(PHS[rang], 1)}`, style: { cursor: 'grab', outline: 'none' }, onPointerDown: prendre(pose), onKeyDown: fleches(s => setRang(borner(rang + s, 0, 6))) } : {})}>
        {invite && <circle cx={xl} cy={R + 6} r={R + 7} fill="#fb7185" className="fo-pulse" opacity="0.5"/>}<circle className="fo-anneau" cx={xl} cy={R + 6} r={R + 1} fill="transparent"/><Loupe f={P.FAMILLES.bbt} ph={PHS[rang]} x={xl} y={R + 6} R={R} t={t}/></g>
    </svg>);
}

// ══════════ 2. Loupe seule, avec la légende des formes ══════════
export function SceneFormes({ f, ph, t, etroit, pourcents, titre, maxWidth = 600 }) {
  const n = P.compter(P.fractions(f, ph)), h0 = etroit ? 10 : 0, L = f.especes.length, pas = Math.min(46, 172 / L), y0 = 108 - pas * (L - 1) / 2;
  return (
    <svg viewBox={`0 ${-h0} 400 ${212 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} aria-label={`Vue très grossie de la solution à pH ${nbf(ph, 1)}, l’eau n’est pas dessinée. Sur ${P.N_LOUPE} : ${f.especes.map((e, i) => `${n[i]} ${e}`).join(', ')}.`}>
      <rect y={-h0} width="400" height={212 + h0} fill="#f8fafc"/><Loupe f={f} ph={ph} x={132} y={105} R={98} t={t}/>
      {titre && <T x={262} y={18} s={14} c={GRIS} a="start">{titre}</T>}
      {f.especes.map((e, k) => <g key={e} opacity={n[k] ? 1 : 0.4}><Forme f={f} k={k} x={262} y={y0 + k * pas}/><T x={284} y={y0 + k * pas + 5} a="start" s={16} c={f.coul[k]}>{e}</T>{pourcents && <T x={392} y={y0 + k * pas + 5} a="end" s={14.5}>{nbf(100 * P.fractions(f, ph)[k], 0)}{NB}%</T>}</g>)}
    </svg>);
}

// ══════════ 3. Diagramme de prédominance (bande) et de distribution (courbes) ══════════
const X0 = 42, X1 = 386, px = ph => X0 + ph / 14 * (X1 - X0);
const Bande = ({ f, y, h, fr = f.pKas, noms = true, atone }) => (<g>{f.especes.map((e, k) => { const a = px(k ? fr[k - 1] : 0), b = px(k < fr.length ? fr[k] : 14); return (<g key={e}><rect x={a} y={y} width={b - a} height={h} fill={f.coul[k]} fillOpacity={atone === undefined || atone === k ? 0.24 : 0.09} stroke={f.coul[k]} strokeWidth="1.6"/>{noms && <T x={(a + b) / 2} y={y + h / 2 + 5} c={f.coul[k]} s={Math.min(15.5, (b - a) / (0.62 * [...e].length))}>{e}</T>}</g>); })}</g>);
// courbes : montrer la distribution ; setPh : pH réglable ; frontiere/setFrontiere : l'élève place lui-même la limite ; lus : écrire les % au pH choisi
export function SceneDiagramme({ f, ph, setPh, courbes, frontiere, setFrontiere, lus, invite, etroit, titre, maxWidth = 600 }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 40 : 0, yb = 34, hb = courbes ? 32 : 48, y0 = 90, y1 = 226, bas = courbes ? y1 : yb + hb, H = bas + (ph === undefined ? 44 : 78), x = ph === undefined ? 0 : px(ph), fr = frontiere === undefined ? f.pKas : [frontiere];
  const Y = v => y1 - v * (y1 - y0), frs = ph === undefined ? [] : P.fractions(f, ph), dom = ph === undefined ? undefined : P.dominante(f, ph), yh = bas + 48;
  const poseP = q => setPh(Math.round(borner((q.X - X0) / (X1 - X0) * 14, 0, 14) * 10) / 10), poseF = q => setFrontiere(Math.round(borner((q.X - X0) / (X1 - X0) * 14, 0.5, 13.5) * 10) / 10);
  const fleche = (cx, cy) => <path d={`M${cx - 7},${cy} h14 m-4,-3.5 l4,3.5 l-4,3.5 M${cx - 3},${cy - 3.5} l-4,3.5 l4,3.5`} fill="none" stroke={ENCRE} strokeWidth="1.8"/>;
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${H + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth, background: '#fff' }} {...(setPh || setFrontiere ? gestes : {})}
      aria-label={`Diagramme de prédominance${courbes ? ' et courbes de distribution' : ''} ${f.de} sur l’axe des pH : ${f.especes.map((e, k) => (k ? `${e} au-dessus de ${nbf(fr[k - 1], 1)}` : e)).join(', ')}.${ph === undefined ? '' : ` pH choisi : ${nbf(ph, 1)}${lus ? `, ${f.especes.map((e, k) => `${e} ${nbf(100 * frs[k], 0)} pour cent`).join(', ')}` : ''}.`}`}>
      {ph !== undefined && <path d={`M${x},${yb - 2} V${yh}`} stroke={ORANGE} strokeWidth="2.6"/>}
      <Bande f={f} y={yb} h={hb} fr={fr} atone={dom}/>
      {frontiere === undefined && f.pKas.map((p, i) => <g key={p}><T x={px(p)} y={23} s={14}>{f.pKas.length > 1 && i && p - f.pKas[i - 1] < 2 ? '' : 'pKa '}{nbf(p, 1)}</T><path d={`M${px(p)},28 V${yb + hb}`} stroke={ENCRE} strokeWidth="2.4"/>{courbes && <path d={`M${px(p)},${yb + hb} V${y1}`} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 4"/>}</g>)}
      {titre && <T x={X1} y={-14} a="end" s={14} c={GRIS}>{titre}</T>}
      {courbes && <g>{[0, 25, 50, 75, 100].map(v => <g key={v}><path d={`M${X0},${Y(v / 100)} H${X1}`} stroke="#e2e8f0" strokeWidth="1.3"/><text x={X0 - 5} y={Y(v / 100) + 5} textAnchor="end" fontSize="13" fill={GRIS}>{v}</text></g>)}<T x={8} y={77} a="start" s={13} c={GRIS}>en %</T>
        {f.especes.map((e, k) => <polyline key={e} points={Array.from({ length: 141 }, (_, i) => `${px(i / 10).toFixed(1)},${Y(P.fractions(f, i / 10)[k]).toFixed(1)}`).join(' ')} fill="none" stroke={f.coul[k]} strokeWidth="3.2" strokeLinejoin="round"/>)}</g>}
      <path d={`M${X0},${bas} H${X1}`} stroke={GRIS} strokeWidth="1.8"/>{[0, 2, 4, 6, 8, 10, 12, 14].map(v => <g key={v}><path d={`M${px(v)},${bas} v5`} stroke={GRIS} strokeWidth="1.6"/><text x={px(v)} y={bas + 20} textAnchor="middle" fontSize="14" fill={GRIS}>{v}</text></g>)}<T x={16} y={bas + 20} s={14.5} c={GRIS}>pH</T>
      {ph !== undefined && <g {...(setPh ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'pH', 'aria-valuemin': 0, 'aria-valuemax': 14, 'aria-valuenow': ph, 'aria-valuetext': `pH ${nbf(ph, 1)}`, style: { cursor: 'ew-resize', outline: 'none' }, onPointerDown: prendre(poseP), onKeyDown: fleches(s => setPh(borner(Math.round((ph + s * 0.1) * 10) / 10, 0, 14))) } : {})}>
        {courbes && f.especes.map((e, k) => <circle key={e} cx={x} cy={Y(frs[k])} r="5" fill={f.coul[k]} stroke="#fff" strokeWidth="1.8"/>)}
        {setPh ? <g><circle cx={x} cy={yh} r="26" fill="transparent"/>{invite && <circle cx={x} cy={yh} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<circle className="fo-anneau" cx={x} cy={yh} r="13" fill="#fff" stroke={ORANGE} strokeWidth="4"/>{fleche(x, yh)}</g> : <circle cx={x} cy={yh - 6} r="5" fill={ORANGE}/>}
        <T x={ph > 10.5 ? x - 20 : x + 20} y={yh + 6} a={ph > 10.5 ? 'end' : 'start'} c={ORANGE} s={16}>pH = {nbf(ph, 1)}</T></g>}
      {setFrontiere && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label="Frontière" aria-valuemin={0.5} aria-valuemax={13.5} aria-valuenow={frontiere} aria-valuetext={`pH ${nbf(frontiere, 1)}`} style={{ cursor: 'ew-resize', outline: 'none' }} onPointerDown={prendre(poseF)} onKeyDown={fleches(s => setFrontiere(borner(Math.round((frontiere + s * 0.1) * 10) / 10, 0.5, 13.5)))}>
        <path d={`M${px(frontiere)},${yb - 8} V${bas + 8}`} stroke={ENCRE} strokeWidth="3"/><circle cx={px(frontiere)} cy={yb + hb / 2} r="27" fill="transparent"/>{invite && <circle cx={px(frontiere)} cy={yb + hb / 2} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<circle className="fo-anneau" cx={px(frontiere)} cy={yb + hb / 2} r="13" fill="#fff" stroke={ORANGE} strokeWidth="4"/>{fleche(px(frontiere), yb + hb / 2)}<T x={px(frontiere)} y={20} c={ORANGE} s={15}>{nbf(frontiere, 1)}</T></g>}
    </svg>);
}

// ══════════ 4. Deux couples au même pH ══════════
export function SceneDeux({ a, b, ph, setPh, etroit, invite, lus, maxWidth = 600 }) {
  const ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 34 : 0, x = px(ph), yh = 236;
  const pose = q => setPh(Math.round(borner((q.X - X0) / (X1 - X0) * 14, 0, 14) * 10) / 10);
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${264 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth, background: '#fff' }} {...(setPh ? gestes : {})}
      aria-label={`Deux diagrammes de prédominance au même pH, ${nbf(ph, 1)}. ${[a, b].map(f => `${f.nom}, pKa ${nbf(f.pKas[0], 1)}${lus ? ` : ${nbf(100 * P.fractions(f, ph)[1], 0)} pour cent de ${f.especes[1]}` : ''}`).join(' ; ')}.`}>
      <path d={`M${x},26 V${yh}`} stroke={ORANGE} strokeWidth="2.6"/>
      {[a, b].map((f, i) => { const y = 32 + i * 86; return (<g key={i}><T x={X0} y={y - 11} a="start" s={14}>{f.nom}</T>{lus && <T x={X1} y={y - 11} a="end" s={14} c={f.coul[1]}>{(q => (q < 1 ? `moins de 1${NB}%` : q > 99 ? `plus de 99${NB}%` : `${nbf(q, 0)}${NB}%`))(100 * P.fractions(f, ph)[1])} de {f.especes[1]}</T>}<Bande f={f} y={y} h={34} atone={P.dominante(f, ph)}/><path d={`M${px(f.pKas[0])},${y - 4} v42`} stroke={ENCRE} strokeWidth="2.6"/><T x={px(f.pKas[0])} y={y + 52} s={13.5}>pKa {nbf(f.pKas[0], 1)}</T></g>); })}
      <path d={`M${X0},192 H${X1}`} stroke={GRIS} strokeWidth="1.8"/>{[0, 2, 4, 6, 8, 10, 12, 14].map(v => <g key={v}><path d={`M${px(v)},192 v5`} stroke={GRIS} strokeWidth="1.6"/><text x={px(v)} y="212" textAnchor="middle" fontSize="14" fill={GRIS}>{v}</text></g>)}<T x={16} y={212} s={14.5} c={GRIS}>pH</T>
      <g {...(setPh ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'pH', 'aria-valuemin': 0, 'aria-valuemax': 14, 'aria-valuenow': ph, 'aria-valuetext': `pH ${nbf(ph, 1)}`, style: { cursor: 'ew-resize', outline: 'none' }, onPointerDown: prendre(pose), onKeyDown: fleches(s => setPh(borner(Math.round((ph + s * 0.1) * 10) / 10, 0, 14))) } : {})}>
        {setPh ? <g><circle cx={x} cy={yh} r="26" fill="transparent"/>{invite && <circle cx={x} cy={yh} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<circle className="fo-anneau" cx={x} cy={yh} r="13" fill="#fff" stroke={ORANGE} strokeWidth="4"/></g> : <circle cx={x} cy={yh - 4} r="5" fill={ORANGE}/>}
        <T x={ph > 10.5 ? x - 20 : x + 20} y={yh + 6} a={ph > 10.5 ? 'end' : 'start'} c={ORANGE} s={16}>pH = {nbf(ph, 1)}</T></g>
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
const AH = { ...P.FAMILLES.etha, especes: ['AH', 'A⁻'] }, c0 = AH.coul[0], c1 = AH.coul[1];
const mini = (x, y, R, l) => <g><circle cx={x} cy={y} r={R} fill="#eff6ff" stroke="#1e293b" strokeWidth="3"/>{l.map((k, i) => <Forme key={i} f={AH} k={k} r={6.5} x={x + R * [0, -0.5, 0.5, -0.45, 0.45, 0][i]} y={y + R * [-0.62, -0.18, -0.2, 0.42, 0.42, 0.08][i]}/>)}</g>;
export const SvgCarteEgalite = () => carte(140, 'Quand le pH est égal au pKa, il y a autant d’acide que de base ; en dessous l’acide prédomine, au-dessus la base.', <g>
  {mini(86, 50, 34, [0, 0, 0, 0, 1])}{mini(166, 50, 34, [0, 1, 1, 0, 0, 1])}{mini(246, 50, 34, [1, 1, 1, 1, 0])}{txt(86, 106, 'pH < pKa', c0)}{txt(166, 106, 'pH = pKa')}{txt(246, 106, 'pH > pKa', c1)}{txt(86, 126, 'AH prédomine', c0, 13)}{txt(166, 126, 'autant', ENCRE, 13)}{txt(250, 126, 'A⁻ prédomine', c1, 13)}</g>);
export const SvgCarteDiagramme = () => carte(108, 'Diagramme de prédominance : l’acide AH à gauche du pKa, la base A⁻ à droite.', <g>
  <rect x="52" y="34" width="108" height="34" fill={c0} fillOpacity="0.24" stroke={c0} strokeWidth="1.6"/><rect x="160" y="34" width="120" height="34" fill={c1} fillOpacity="0.24" stroke={c1} strokeWidth="1.6"/><path d="M160,26 V72" stroke={ENCRE} strokeWidth="2.6"/>{txt(106, 57, 'AH', c0, 17)}{txt(220, 57, 'A⁻', c1, 17)}{txt(160, 20, 'pKa')}<path d="M52,80 H286 m-9,-5 l9,5 l-9,5" fill="none" stroke={GRIS} strokeWidth="2"/>{txt(272, 100, 'pH', GRIS, 13.5)}</g>);
export const SvgCarteCourbes = () => carte(140, 'Courbes de distribution : elles se croisent à 50 % quand le pH est égal au pKa.', <g>
  <path d="M62,14 V108 H286" fill="none" stroke={GRIS} strokeWidth="2"/>{[0, 1].map(k => <polyline key={k} points={Array.from({ length: 45 }, (_, i) => `${62 + 5 * i},${(108 - 90 * P.fractions(AH, i * 9.6 / 44)[k]).toFixed(1)}`).join(' ')} fill="none" stroke={AH.coul[k]} strokeWidth="3.4"/>)}
  <path d="M62,63 H172 V108" fill="none" stroke={ENCRE} strokeWidth="1.6" strokeDasharray="5 4"/><circle cx="172" cy="63" r="5" fill={ENCRE}/>{txt(54, 90, '50 %', ENCRE, 13.5, 'end')}{txt(104, 34, 'AH', c0, 16)}{txt(256, 36, 'A⁻', c1, 16)}{txt(172, 128, 'pKa')}{txt(276, 128, 'pH', GRIS, 13.5)}</g>);
export const SvgCartePolyacide = () => carte(120, 'Un polyacide qui peut céder trois protons a trois pKa et quatre formes ; une seule prédomine entre deux pKa.', <g>
  {P.FAMILLES.citr.especes.map((e, k) => <g key={e}><rect x={12 + 69 * k} y="52" width="69" height="32" fill={P.FAMILLES.citr.coul[k]} fillOpacity="0.22" stroke={P.FAMILLES.citr.coul[k]} strokeWidth="1.5"/>{txt(46 + 69 * k, 74, e, P.FAMILLES.citr.coul[k], 15.5)}{k > 0 && txt(12 + 69 * k, 104, `pKa${'₁₂₃'[k - 1]}`, ENCRE, 14)}</g>)}
  {[0, 1, 2].map(k => <path key={k} d={`M${58 + 69 * k},46 q22,-18 44,0 m-9,-2 l9,3 l1,-9`} fill="none" stroke={ORANGE} strokeWidth="2"/>)}{txt(172, 20, 'chaque flèche : un H⁺ cédé', ORANGE, 14)}</g>);
