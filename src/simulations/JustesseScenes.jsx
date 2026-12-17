// Scènes de la simulation 433 « Justesse et valeurs aberrantes » : série de mesures face à la valeur de référence, courbe de Student
// avec zones de rejet, nuage de points pour le test de Dixon (valeur suspecte déplaçable), tables de valeurs critiques.
import { useRef } from 'react';
import { nbf, densiteT, densiteN, tCrit, Z_NORMAL, NU_TABLE, NIVEAUX, T_STUDENT, N_DIXON, Q_DIXON, nomRisque } from './justesseModele';
import { KIT } from '../commun';

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ROUGE = '#dc2626', VERT = '#15803d', VIOLET = '#7c3aed';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };
const coordSvg = (svg, ev) => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
const cadreSvg = (etroit, W, H) => ({ viewBox: etroit ? `0 -6 ${W} ${H + 6}` : `0 0 ${W} ${H}`, width: '100%', style: { display: 'block', maxWidth: etroit ? 480 : 620, margin: '0 auto', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0' } });
const graduations = (a, b, pas) => { const g = []; for (let v = Math.ceil(a / pas - 1e-9) * pas; v <= b + 1e-9; v += pas) g.push(Math.round(v / pas * 1e6) / 1e6 * pas); return g; };

// ───────────────────────── Série de mesures et valeur de référence ─────────────────────────
// dom : [min, max] ; pts : valeurs mesurées ; xref : valeur de référence ; moy : moyenne (losange) ; u : demi-barre autour de la moyenne ;
// montre : { ref, moy, u, ecart } ; sens de lecture : les points s'empilent quand ils se superposent
export function SvgJustesse({ dom, pas = 0.5, xref, pts = [], moy = null, u = null, montre = {}, etroit = false, unite = 'mg/L', titre = 'Mesures d’un matériau de référence', dec = 1 }) {
  const W = etroit ? 400 : 620, H = 214, x0 = 24, x1 = W - 24, yA = 150, [a, b] = dom, X = v => x0 + (v - a) / (b - a) * (x1 - x0), fs = etroit ? 14 : 13.5;
  const { ref = true, moy: mMoy = false, u: mU = false, ecart: mEc = false } = montre;
  const pile = new Map();
  const aria = `${titre}.${pts.length ? ` ${pts.length} mesures` : ''}${ref ? `, valeur de référence ${nbf(xref, dec)} ${unite}` : ''}${mMoy && moy != null ? `, moyenne ${nbf(moy, dec + 1)} ${unite}` : ''}.`;
  return (
    <svg {...cadreSvg(etroit, W, H)} role="img" aria-label={aria}>
      {!etroit && <text x={x0} y="22" fontSize={fs + 1} fontWeight="700" fill={INK}>{titre}</text>}
      {ref && <g><line x1={X(xref)} x2={X(xref)} y1="48" y2={yA} stroke={VERT} strokeWidth="2.6"/><text x={X(xref)} y="42" textAnchor="middle" fontSize={fs} fontWeight="700" fill={VERT} style={halo}>référence {nbf(xref, dec)}</text></g>}
      {mEc && moy != null && <g><line x1={X(xref)} x2={X(moy)} y1="72" y2="72" stroke={ORANGE} strokeWidth="2.4"/><path d={moy > xref ? `M${X(moy)} 72 l-9 -5 v10 z` : `M${X(moy)} 72 l9 -5 v10 z`} fill={ORANGE}/><text x={(X(xref) + X(moy)) / 2} y="65" textAnchor="middle" fontSize={fs} fontWeight="700" fill="#c2410c" style={halo}>écart</text></g>}
      <line x1={x0} x2={x1} y1={yA} y2={yA} stroke={GRIS} strokeWidth="1.5"/>
      {graduations(a, b, pas).map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={yA} y2={yA + 5} stroke={GRIS}/><text x={X(v)} y={yA + 20} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{nbf(v, pas < 1 ? 1 : 0)}</text></g>)}
      <text x={x1} y={yA + 38} textAnchor="end" fontSize={fs - 1} fill={GRIS}>{unite}</text>
      {pts.map((v, i) => { const k = Math.round(v / (pas / 5)), n = pile.get(k) || 0; pile.set(k, n + 1); return <circle key={i} cx={X(v)} cy={yA - 12 - n * 13} r="5.5" fill={BLEU} fillOpacity="0.88" stroke="#fff" strokeWidth="1.2"/>; })}
      {mMoy && moy != null && <g>
        {mU && u != null && <g><line x1={X(moy - u)} x2={X(moy + u)} y1="104" y2="104" stroke={VIOLET} strokeWidth="3.5" strokeLinecap="round"/><line x1={X(moy - u)} x2={X(moy - u)} y1="97" y2="111" stroke={VIOLET} strokeWidth="2.5"/><line x1={X(moy + u)} x2={X(moy + u)} y1="97" y2="111" stroke={VIOLET} strokeWidth="2.5"/></g>}
        <path d={`M${X(moy)} 94 l8 10 l-8 10 l-8 -10 z`} fill="#fff" stroke={VIOLET} strokeWidth="2.6"/>
        <text x={X(moy)} y="88" textAnchor="middle" fontSize={fs} fontWeight="700" fill={VIOLET} style={halo}>moyenne{mU ? ' ± u' : ''}</text>
      </g>}
    </svg>);
}

// ───────────────────────── Courbe de Student et zones de rejet ─────────────────────────
// nu : degrés de liberté ; alpha : risque ; t : statistique calculée (marqueur, optionnel) ; normale : trait pointillé de la loi normale
export function SvgStudent({ nu, alpha = 0.05, t = null, normale = false, etroit = false, titre = 'Loi de Student et zones de rejet' }) {
  const W = etroit ? 400 : 620, H = 214, x0 = 24, x1 = W - 24, yA = 170, A = 6.5, X = v => x0 + (v + A) / (2 * A) * (x1 - x0), tc = tCrit(alpha, nu), hmax = 112, fs = etroit ? 14 : 13.5;
  const f = v => densiteT(v, nu) / densiteT(0, nu) * hmax, pts = (v0, v1) => { const p = []; for (let v = v0; v <= v1 + 1e-9; v += 0.05) p.push(`${X(v)},${yA - f(v)}`); return p; };
  const zone = (s) => { const v0 = s < 0 ? -A : tc, v1 = s < 0 ? -tc : A; return [`${X(v0)},${yA}`, ...pts(v0, v1), `${X(v1)},${yA}`].join(' '); };
  const pn = []; if (normale) for (let v = -A; v <= A + 1e-9; v += 0.05) pn.push(`${X(v)},${yA - densiteN(v) / densiteN(0) * hmax}`);
  return (
    <svg {...cadreSvg(etroit, W, H)} role="img" aria-label={`${titre} : ν = ${nu}, risque ${nomRisque(alpha)}, valeur critique ${nbf(tc, 3)} de chaque côté.`}>
      {!etroit && <text x={x0} y="22" fontSize={fs + 1} fontWeight="700" fill={INK}>{titre}</text>}
      {[-1, 1].map(s => <polygon key={s} points={zone(s)} fill="#fed7aa" stroke="none"/>)}
      {normale && <polyline points={pn.join(' ')} fill="none" stroke={GRIS} strokeWidth="1.8" strokeDasharray="5 4"/>}
      <polyline points={pts(-A, A).join(' ')} fill="none" stroke={BLEU} strokeWidth="2.6"/>
      <line x1={x0} x2={x1} y1={yA} y2={yA} stroke={GRIS} strokeWidth="1.5"/>
      {[-6, -4, -2, 0, 2, 4, 6].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={yA} y2={yA + 5} stroke={GRIS}/><text x={X(v)} y={yA + 20} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{nbf(v, 0)}</text></g>)}
      {[-1, 1].map(s => <g key={s}><line x1={X(s * tc)} x2={X(s * tc)} y1={yA - 58} y2={yA} stroke={ROUGE} strokeWidth="2.4"/><text x={X(s * tc) + (s < 0 ? -4 : 4)} y={yA - 62} textAnchor={s < 0 ? 'end' : 'start'} fontSize={fs} fontWeight="700" fill={ROUGE} style={halo}>{s < 0 ? '−t' : 't'}<tspan fontSize={fs - 2} dy="3">c</tspan></text></g>)}
      <text x={X(0)} y="44" textAnchor="middle" fontSize={fs} fontWeight="700" fill={VERT} style={halo}>on ne rejette pas</text>
      <text x={X(-A) + 4} y={yA - 18} fontSize={fs - 1} fontWeight="700" fill="#c2410c" style={halo}>rejet</text>
      <text x={X(A) - 4} y={yA - 18} textAnchor="end" fontSize={fs - 1} fontWeight="700" fill="#c2410c" style={halo}>rejet</text>
      {t != null && Number.isFinite(t) && t <= A && <g><line x1={X(t)} x2={X(t)} y1={yA - 40} y2={yA} stroke={VIOLET} strokeWidth="3"/><circle cx={X(t)} cy={yA - 40} r="6" fill="#fff" stroke={VIOLET} strokeWidth="3"/><text x={X(t)} y={yA - 50} textAnchor="middle" fontSize={fs} fontWeight="700" fill={VIOLET} style={halo}>t</text></g>}
      {t != null && Number.isFinite(t) && t > A && <text x={X(A) - 4} y={yA - 36} textAnchor="end" fontSize={fs} fontWeight="700" fill={VIOLET} style={halo}>t = {nbf(t, 1)} ▶ hors du graphique</text>}
      <text x={x1} y={yA + 38} textAnchor="end" fontSize={fs - 1} fill={GRIS}>ν = {nu} · {normale ? 'pointillés : loi normale' : `risque ${nomRisque(alpha)}`}</text>
    </svg>);
}

// ───────────────────────── Nuage de points du test de Dixon ─────────────────────────
// vals : valeurs ; cote : 'haut' | 'bas' (valeur suspecte) ; montre : { gap, etendue } ; onSuspect : déplacement de la valeur suspecte (index, nouvelle valeur)
export function SvgDixon({ vals, dom, pas = 0.5, cote = 'haut', montre = {}, etroit = false, unite = 'mg/L', titre = 'Une série de mesures', dec = 1, onSuspect = null, iSuspect = -1 }) {
  const W = etroit ? 400 : 620, H = 196, x0 = 24, x1 = W - 24, yA = 140, [a, b] = dom, X = v => x0 + (v - a) / (b - a) * (x1 - x0), fs = etroit ? 14 : 13.5;
  const ref = useRef(null), glisse = useRef(false);
  const s = [...vals].sort((p, q) => p - q), n = s.length, sus = cote === 'haut' ? s[n - 1] : s[0], vois = cote === 'haut' ? s[n - 2] : s[1];
  const pile = new Map(), { gap = false, etendue = false } = montre;
  const V = px => a + (px - x0) / (x1 - x0) * (b - a);
  const geste = ev => { if (!onSuspect || !glisse.current) return; const p = coordSvg(ref.current, ev); onSuspect(Math.max(a, Math.min(b, Math.round(V(p.x) / (pas / 5)) * (pas / 5)))); };
  return (
    <svg ref={ref} {...cadreSvg(etroit, W, H)} role="img" aria-label={`${titre} : ${n} valeurs en ${unite}, de ${nbf(s[0], dec)} à ${nbf(s[n - 1], dec)}.`} style={{ ...cadreSvg(etroit, W, H).style, touchAction: onSuspect ? 'none' : 'auto' }}
      onPointerMove={geste} onPointerUp={() => { glisse.current = false; }} onPointerLeave={() => { glisse.current = false; }}>
      {!etroit && <text x={x0} y="22" fontSize={fs + 1} fontWeight="700" fill={INK}>{titre}</text>}
      {etendue && <g><line x1={X(s[0])} x2={X(s[n - 1])} y1="62" y2="62" stroke={GRIS} strokeWidth="2.2"/><line x1={X(s[0])} x2={X(s[0])} y1="55" y2="69" stroke={GRIS} strokeWidth="2.2"/><line x1={X(s[n - 1])} x2={X(s[n - 1])} y1="55" y2="69" stroke={GRIS} strokeWidth="2.2"/><text x={(X(s[0]) + X(s[n - 1])) / 2} y="50" textAnchor="middle" fontSize={fs} fontWeight="700" fill={GRIS} style={halo}>étendue</text></g>}
      {gap && <g><line x1={X(Math.min(sus, vois))} x2={X(Math.max(sus, vois))} y1="94" y2="94" stroke={ORANGE} strokeWidth="2.6"/><line x1={X(Math.min(sus, vois))} x2={X(Math.min(sus, vois))} y1="87" y2="101" stroke={ORANGE} strokeWidth="2.4"/><line x1={X(Math.max(sus, vois))} x2={X(Math.max(sus, vois))} y1="87" y2="101" stroke={ORANGE} strokeWidth="2.4"/><text x={(X(sus) + X(vois)) / 2} y="82" textAnchor="middle" fontSize={fs} fontWeight="700" fill="#c2410c" style={halo}>écart</text></g>}
      <line x1={x0} x2={x1} y1={yA} y2={yA} stroke={GRIS} strokeWidth="1.5"/>
      {graduations(a, b, pas).map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={yA} y2={yA + 5} stroke={GRIS}/><text x={X(v)} y={yA + 20} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{nbf(v, pas < 1 ? 1 : 0)}</text></g>)}
      <text x={x1} y={yA + 38} textAnchor="end" fontSize={fs - 1} fill={GRIS}>{unite}</text>
      {vals.map((v, i) => { const k = Math.round(v / (pas / 5)), m = pile.get(k) || 0; pile.set(k, m + 1); const est = onSuspect ? i === iSuspect : v === sus; return <circle key={i} cx={X(v)} cy={yA - 12 - m * 13} r={est && onSuspect ? 8.5 : 5.5} fill={est ? '#fff' : BLEU} fillOpacity={est ? 1 : 0.88} stroke={est ? ORANGE : '#fff'} strokeWidth={est ? 3 : 1.2} style={{ cursor: est && onSuspect ? 'grab' : 'default' }}
        onPointerDown={est && onSuspect ? ev => { glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); } : undefined}
        role={est && onSuspect ? 'slider' : undefined} tabIndex={est && onSuspect ? 0 : undefined} aria-label={est && onSuspect ? 'Valeur suspecte' : undefined} aria-valuemin={est && onSuspect ? a : undefined} aria-valuemax={est && onSuspect ? b : undefined} aria-valuenow={est && onSuspect ? v : undefined}
        onKeyDown={est && onSuspect ? ev => { if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); onSuspect(Math.min(b, v + pas / 5)); } if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); onSuspect(Math.max(a, v - pas / 5)); } } : undefined}/>; })}
      {onSuspect && iSuspect >= 0 && <circle cx={X(vals[iSuspect])} cy={yA - 12} r="22" fill="transparent" style={{ cursor: 'grab' }} onPointerDown={ev => { glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); }}/>}
    </svg>);
}

// ───────────────────────── Tables de valeurs critiques (HTML, lisibles au téléphone) ─────────────────────────
const thS = { padding: '3px 8px', fontSize: 13.5, fontWeight: 700, color: KIT.txt, background: '#f1f5f9', border: '1px solid #cbd5e1', textAlign: 'center' };
const tdS = { padding: '3px 8px', fontSize: 14, color: KIT.txt, border: '1px solid #e2e8f0', textAlign: 'center' };
export function TableStudent({ niveaux = NIVEAUX }) {
  return (<div style={{ maxWidth: 360, margin: '0 auto' }}>
    <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Table de Student : valeur critique t<sub>c</sub> (test bilatéral)</div>
    <table style={{ borderCollapse: 'collapse', width: '100%' }}><thead><tr><th style={thS}>ν = n − 1</th>{niveaux.map(a => <th key={a} style={thS}>risque {nomRisque(a)}</th>)}</tr></thead>
      <tbody>{NU_TABLE.map((nu, k) => <tr key={nu}><td style={{ ...tdS, fontWeight: 700 }}>{nu}</td>{niveaux.map(a => <td key={a} style={tdS}>{nbf(T_STUDENT[a][k], 3)}</td>)}</tr>)}</tbody></table>
    <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>Pour ν très grand : 1,960 à 5 % (loi normale).</div>
  </div>);
}
export function TableDixon({ niveaux = NIVEAUX }) {
  return (<div style={{ maxWidth: 360, margin: '0 auto' }}>
    <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Table de Dixon : valeur critique Q<sub>c</sub> (test simple r<sub>10</sub>, bilatéral)</div>
    <table style={{ borderCollapse: 'collapse', width: '100%' }}><thead><tr><th style={thS}>n</th>{niveaux.map(a => <th key={a} style={thS}>risque {nomRisque(a)}</th>)}</tr></thead>
      <tbody>{N_DIXON.map((nn, k) => <tr key={nn}><td style={{ ...tdS, fontWeight: 700 }}>{nn}</td>{niveaux.map(a => <td key={a} style={tdS}>{nbf(Q_DIXON[a][k], 3)}</td>)}</tr>)}</tbody></table>
  </div>);
}
export { Z_NORMAL };
