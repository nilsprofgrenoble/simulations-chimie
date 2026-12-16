// Scènes de la simulation 432 « Tolérance, capabilité et décision de conformité » : axe de tolérance, cloche de fabrication,
// résultat avec son incertitude élargie (poignée déplaçable), deux variabilités en nuages de points.
import { useRef } from 'react';
import { nbf, decision, COUL_DEC } from './capabiliteModele';

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ROUGE = '#dc2626', VERT = '#15803d', VIOLET = '#7c3aed';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };
const coordSvg = (svg, ev) => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };

// ───────────────────────── Axe de tolérance ─────────────────────────
// lti, lts : limites ; dom : [min, max] de l'axe ; sf : écart-type de fabrication (cloche) ; resultat : { x, U } ; histo : valeurs mesurées ;
// montre : { cloche, limites, it, resultat, decision } ; onX : déplacement de la poignée du résultat (exploration)
export function SvgTolerance({ lti, lts, cible, dom, sf = 0, resultat = null, histo = null, montre = {}, etroit = false, unite = 'mg', titre = 'Teneur en paracétamol d’un comprimé', onX = null, pas = 0.5, label }) {
  const W = etroit ? 400 : 620, H = 250, x0 = 22, x1 = W - 22, yA = 186;
  const [a, b] = dom, X = v => x0 + (v - a) / (b - a) * (x1 - x0), V = px => a + (px - x0) / (x1 - x0) * (b - a);
  const ref = useRef(null), glisse = useRef(false);
  const { cloche = true, limites = true, it = false, decision: montreDec = true } = montre;
  const fs = etroit ? 14 : 13.5;
  const pas5 = (b - a) / 8, grad = []; for (let k = 0; k <= 8; k++) grad.push(a + k * pas5);
  const dec = resultat ? decision(resultat.x, resultat.U, lti, lts) : null;
  // cloche de fabrication
  let pc = null;
  if (cloche && sf > 0) { const p = []; for (let z = -4; z <= 4.001; z += 0.1) { const v = cible + z * sf; if (v >= a && v <= b) p.push(`${X(v)},${yA - 92 * Math.exp(-z * z / 2)}`); } pc = p; }
  // histogramme des mesures
  let barres = null;
  if (histo && histo.length) { const nb = 40, w = (b - a) / nb, cpt = Array(nb).fill(0); histo.forEach(v => { const k = Math.floor((v - a) / w); if (k >= 0 && k < nb) cpt[k]++; }); const mx = Math.max(...cpt, 1); barres = cpt.map((c, k) => ({ x: X(a + k * w), w: X(a + w) - X(a), h: c / mx * 86 })); }
  const geste = ev => { if (!onX || !glisse.current) return; const p = coordSvg(ref.current, ev); onX(Math.max(a, Math.min(b, Math.round(V(p.x) / pas) * pas))); };
  const aria = label || `${titre}. Tolérance de ${nbf(lti, 1)} à ${nbf(lts, 1)} ${unite}.${resultat ? ` Résultat ${nbf(resultat.x, 1)} plus ou moins ${nbf(resultat.U, 1)} ${unite}${montreDec ? ` : ${dec === 'conforme' ? 'conforme' : dec === 'non' ? 'non conforme' : 'zone de doute'}` : ''}.` : ''}`;
  return (
    <svg ref={ref} viewBox={etroit ? `0 -20 ${W} ${H + 20}` : `0 0 ${W} ${H}`} width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: etroit ? 480 : 620, margin: '0 auto', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', touchAction: onX ? 'none' : 'auto' }}
      onPointerMove={geste} onPointerUp={() => { glisse.current = false; }} onPointerLeave={() => { glisse.current = false; }}>
      {!etroit && <text x={x0} y="22" fontSize={fs + 1} fontWeight="700" fill={INK}>{titre}</text>}
      {limites && <>
        <rect x={x0} y="58" width={X(lti) - x0} height={yA - 58} fill="#fef2f2"/><rect x={X(lts)} y="58" width={x1 - X(lts)} height={yA - 58} fill="#fef2f2"/>
        <rect x={X(lti)} y="58" width={X(lts) - X(lti)} height={yA - 58} fill="#f0fdf4"/>
        {[[lti, 'LTI'], [lts, 'LTS']].map(([v, t]) => <g key={t}><line x1={X(v)} x2={X(v)} y1="50" y2={yA} stroke={ROUGE} strokeWidth="2.2"/><text x={X(v)} y="46" textAnchor="middle" fontSize={fs} fontWeight="700" fill={ROUGE} style={halo}>{t} {nbf(v, Math.abs(v) < 20 ? 1 : 0)}</text></g>)}
      </>}
      {it && <g><line x1={X(lti) + 6} x2={X(lts) - 6} y1="72" y2="72" stroke={VERT} strokeWidth="2"/><path d={`M${X(lti) + 2} 72 l9 -5 v10 z M${X(lts) - 2} 72 l-9 -5 v10 z`} fill={VERT}/><text x={(X(lti) + X(lts)) / 2} y="66" textAnchor="middle" fontSize={fs} fontWeight="700" fill={VERT} style={halo}>intervalle de tolérance IT</text></g>}
      {barres && barres.map((r, k) => r.h > 0 && <rect key={k} x={r.x + 0.5} y={yA - r.h} width={Math.max(1, r.w - 1)} height={r.h} fill={VIOLET} fillOpacity="0.35"/>)}
      {pc && <polyline points={pc.join(' ')} fill="#dbeafe" fillOpacity="0.55" stroke={BLEU} strokeWidth="2.2"/>}
      {/* axe */}
      <line x1={x0} x2={x1} y1={yA} y2={yA} stroke={GRIS} strokeWidth="1.5"/>
      {grad.map((v, k) => <g key={k}><line x1={X(v)} x2={X(v)} y1={yA} y2={yA + 5} stroke={GRIS}/>{(k % (etroit ? 2 : 1) === 0) && <text x={X(v)} y={yA + 20} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{nbf(v, Math.abs(pas5) < 1 ? 1 : 0)}</text>}</g>)}
      <text x={x1} y={yA + 38} textAnchor="end" fontSize={fs - 1} fill={GRIS}>{unite}</text>
      {/* résultat ± U */}
      {resultat && (() => {
        const c = montreDec ? COUL_DEC[dec] : INK, y = yA + 40;
        return <g>
          <line x1={X(resultat.x - resultat.U)} x2={X(resultat.x + resultat.U)} y1={y} y2={y} stroke={c} strokeWidth="4" strokeLinecap="round"/>
          <line x1={X(resultat.x - resultat.U)} x2={X(resultat.x - resultat.U)} y1={y - 8} y2={y + 8} stroke={c} strokeWidth="3"/><line x1={X(resultat.x + resultat.U)} x2={X(resultat.x + resultat.U)} y1={y - 8} y2={y + 8} stroke={c} strokeWidth="3"/>
          <line x1={X(resultat.x)} x2={X(resultat.x)} y1={yA} y2={y} stroke={c} strokeDasharray="3 3"/>
          <circle cx={X(resultat.x)} cy={y} r={onX ? 11 : 7} fill="#fff" stroke={c} strokeWidth="3" style={{ cursor: onX ? 'grab' : 'default' }}
            onPointerDown={onX ? ev => { glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); } : undefined}
            role={onX ? 'slider' : undefined} tabIndex={onX ? 0 : undefined} aria-label={onX ? 'Résultat de la mesure' : undefined} aria-valuemin={onX ? a : undefined} aria-valuemax={onX ? b : undefined} aria-valuenow={onX ? resultat.x : undefined} aria-valuetext={onX ? `${nbf(resultat.x, 1)} ${unite}` : undefined}
            onKeyDown={onX ? ev => { if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); onX(Math.min(b, resultat.x + pas)); } if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); onX(Math.max(a, resultat.x - pas)); } } : undefined}/>
          {onX && <circle cx={X(resultat.x)} cy={y} r="22" fill="transparent" onPointerDown={ev => { glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); }} style={{ cursor: 'grab' }}/>}
        </g>;
      })()}
    </svg>);
}

// ───────────────────────── Deux variabilités : même produit répété, produits différents ─────────────────────────
export function SvgDeuxVariabilites({ rep, lot, dom = [480, 525], etroit = false, montreLot = true, unite = 'mg' }) {
  const W = etroit ? 400 : 600, H = montreLot ? 236 : 132, x0 = 22, x1 = W - 22, [a, b] = dom, X = v => x0 + (v - a) / (b - a) * (x1 - x0);
  const rangée = (v, y, c) => { const pile = new Map(); return v.map((x, i) => { const k = Math.round(x); const n = pile.get(k) || 0; pile.set(k, n + 1); return <circle key={i} cx={X(x)} cy={y - n * 11} r="5" fill={c} fillOpacity="0.85" stroke="#fff" strokeWidth="1.2"/>; }); };
  const axe = y => <g><line x1={x0} x2={x1} y1={y} y2={y} stroke={GRIS}/>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => a + k * 5).filter(v => v <= b).map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={y} y2={y + 4} stroke={GRIS}/>{(!etroit || v % 10 === 0) && <text x={X(v)} y={y + 18} textAnchor="middle" fontSize="12.5" fill={GRIS}>{v}</text>}</g>)}</g>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Nuages de points : ${rep.length} mesures d’un même comprimé${montreLot ? ` et ${lot.length} comprimés différents mesurés une fois chacun` : ''}, en ${unite}.`} style={{ display: 'block', maxWidth: etroit ? 480 : 600, margin: '0 auto', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0' }}>
      <text x={etroit ? 56 : x0} y="20" fontSize="13.5" fontWeight="700" fill={BLEU}>Un même comprimé, mesuré {rep.length} fois</text>
      {rangée(rep, 92, BLEU)}{axe(100)}
      {montreLot && <><text x={x0} y="140" fontSize="13.5" fontWeight="700" fill={VIOLET}>{lot.length} comprimés différents, une mesure chacun</text>{rangée(lot, 200, VIOLET)}{axe(208)}</>}
    </svg>);
}
