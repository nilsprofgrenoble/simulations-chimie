/* eslint-disable react-refresh/only-export-components */
import { useRef } from "react";
import * as M from "./ondeSinModele";
import { useEtroit, coordSvg } from "./exploAnim";
import { KIT } from "../commun";
import { FormuleSvg } from "../svgFrac";

// ====================================================
//  SCHÉMAS — SIM 383 : la corde animée (forme s(x) à l'instant t) et le mouvement d'un point (s(t) en x fixé), avec repères T et λ,
//  la scène « puissance et amplitude » et les cartes « À retenir ». Tout est tracé à partir du modèle (ondeSinModele.js).
// ====================================================
export const C = { ink: '#0f172a', gris: '#475569', grille: '#e2e8f0', fin: '#f1f5f9', corde: '#0369a1', clair: '#7dd3fc', P: '#f97316', Q: '#15803d', rouge: '#dc2626', violet: '#6d28d9', ambre: '#b45309' };
const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const fr = (x, d = 1) => Number(x).toFixed(d).replace('.', ',').replace('-', '−');
const NICE = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// graduations : pas « rond » tel que les étiquettes restent espacées d'au moins `gap` unités d'écran ; 5 sous-divisions
export function graduations(max, px, gap = 46) {
  const nMax = Math.max(2, Math.floor(px / gap)), pas = NICE.find(s => max / s <= nMax) ?? 5, dec = (String(pas).split('.')[1] || '').length;
  const maj = [], sous = [];
  for (let i = 0; i * pas <= max + 1e-9; i++) maj.push(+(i * pas).toFixed(6));
  for (let i = 0; i * pas / 5 <= max + 1e-9; i++) { const v = +(i * pas / 5).toFixed(6); if (i % 5 !== 0) sous.push(v); }
  return { maj, sous, dec };
}

const ZONE = { H: 198, y0: 86, ya: 150 };
// panneau tracé : axes, grille et courbe fournis par `courbe` ; abscisse 0..xMax (unité u), ordonnée ±Smax
function Panneau({ W, xMax, Smax, k, titreAbs, children, aria, svgRef, onMove }) {
  const x0 = 54, x1 = W - 14, X = v => x0 + v / xMax * (x1 - x0), G = graduations(xMax, x1 - x0, W < 500 ? 52 : 46);
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${ZONE.H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#fff', boxShadow: 'none', border: '1px solid #e2e8f0', borderRadius: 12 }} onPointerMove={onMove}>
      {G.sous.map(v => <line key={'s' + v} x1={X(v)} x2={X(v)} y1="22" y2={ZONE.ya} stroke={C.fin}/>)}
      {G.maj.map(v => <g key={'m' + v}><line x1={X(v)} x2={X(v)} y1="22" y2={ZONE.ya + 5} stroke={C.grille}/><text x={X(v)} y={ZONE.ya + 19} textAnchor="middle" fontSize="12.5" fill={C.gris}>{fr(v, G.dec)}</text></g>)}
      <line x1={x0} x2={x1} y1={ZONE.y0} y2={ZONE.y0} stroke="#94a3b8" strokeDasharray="5 4"/>
      <line x1={x0} x2={x1} y1={ZONE.ya} y2={ZONE.ya} stroke={C.gris} strokeWidth="1.4"/>
      <line x1={x0} x2={x0} y1="22" y2={ZONE.ya} stroke={C.gris} strokeWidth="1.4"/>
      {[Smax, 0, -Smax].map(v => <g key={v}><line x1={x0 - 4} x2={x0} y1={ZONE.y0 - k * v} y2={ZONE.y0 - k * v} stroke={C.gris}/><text x={x0 - 7} y={ZONE.y0 - k * v + 4} textAnchor="end" fontSize="12" fill={C.gris}>{v > 0 ? '+' : v < 0 ? '−' : ''}{fr(Math.abs(v), Smax % 1 ? 1 : 0)}</text></g>)}
      <text x="4" y="15" fontSize="12.5" fontWeight="700" fill={C.gris}>s (cm)</text>
      <text x={(x0 + x1) / 2} y={ZONE.ya + 40} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.gris}>{titreAbs}</text>
      {children({ X, x0, x1 })}
    </svg>);
}

// crochet de mesure avec son symbole (λ ou T) ; pas de valeur écrite : l'élève la lit
function Crochet({ xa, xb, y = 17, symbole, coul = C.ink, bas }) {
  return (
    <g>
      <line x1={xa} x2={xa} y1={y - 5} y2={bas} stroke={coul} strokeWidth="1" strokeDasharray="3 3" opacity="0.7"/>
      <line x1={xb} x2={xb} y1={y - 5} y2={bas} stroke={coul} strokeWidth="1" strokeDasharray="3 3" opacity="0.7"/>
      <line x1={xa} x2={xb} y1={y} y2={y} stroke={coul} strokeWidth="2.2"/>
      <path d={`M${xa},${y} l7,-4 v8 z`} fill={coul}/><path d={`M${xb},${y} l-7,-4 v8 z`} fill={coul}/>
      <text x={(xa + xb) / 2} y={y - 5} textAnchor="middle" fontSize="15" fontWeight="700" fontStyle="italic" fill={coul} style={halo}>{symbole}</text>
    </g>);
}

const pas = 0.05;
export function ScenePeriodique({ A = 2, T = 0.4, lam = 0.8, t = 3, L = 2, tMax = 3, Smax = 3, xP = 0.4, xQ = null, marques = false, poignee = false, onXP, titreCorde, titreTemps, aria }) {
  const ref = useRef(null), svgRef = useRef(null), drag = useRef(false), etroit = useEtroit(ref, 560), W = etroit ? 430 : 700;
  const v = lam / T, k = 52 / Smax, N = 260, Y = s => ZONE.y0 - k * s;
  const x0 = 54, x1 = W - 14, XC = x => x0 + x / L * (x1 - x0), XT = u => x0 + u / tMax * (x1 - x0);
  const corde = []; for (let i = 0; i <= N; i++) { const x = L * i / N; corde.push(`${XC(x).toFixed(1)},${Y(M.signal(A, T, lam, x, t)).toFixed(1)}`); }
  const tt = Math.min(t, tMax), NT = 360, trace = [], traceQ = [];
  for (let i = 0; i <= NT; i++) { const u = tt * i / NT; trace.push(`${XT(u).toFixed(1)},${Y(M.signal(A, T, lam, xP, u)).toFixed(1)}`); if (xQ != null) traceQ.push(`${XT(u).toFixed(1)},${Y(M.signal(A, T, lam, xQ, u)).toFixed(1)}`); }
  const sP = M.signal(A, T, lam, xP, t), cs = M.cretes(T, lam, t, L), ct = M.cretesTemps(T, lam, xP, tt);
  const front = v * t, s0 = M.signal(A, T, lam, 0, t);
  const maj = ev => { if (!drag.current || !svgRef.current || !onXP) return; const { X } = coordSvg(svgRef.current, ev); onXP(clamp(Math.round((X - x0) / (x1 - x0) * L / pas) * pas, pas, L)); };
  const clavier = ev => { if (!onXP) return; const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? pas : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -pas : 0; if (d) { ev.preventDefault(); onXP(clamp(Math.round((xP + d) / pas) * pas, pas, L)); } };
  const marque = (x, s, lettre, coul) => (
    <g>
      <line x1={XC(x)} x2={XC(x)} y1={ZONE.ya} y2={Y(s)} stroke={coul} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.55"/>
      <circle cx={XC(x)} cy={Y(s)} r="7.5" fill={coul} stroke="#fff" strokeWidth="2.2"/>
      <text x={XC(x) + 11} y={Y(s) - 9} fontSize="15" fontWeight="700" fill={coul} style={halo}>{lettre}</text>
    </g>);
  return (
    <div ref={ref} style={{ maxWidth: 920, margin: '0 auto' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '0 0 4px' }}>{titreCorde}</div>
      <Panneau W={W} xMax={L} Smax={Smax} k={k} titreAbs="x (m)" aria={aria} svgRef={svgRef} onMove={maj}>
        {() => (<>
          {front > 0 && front < L && <line x1={XC(front)} x2={XC(front)} y1="26" y2={ZONE.ya} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="2 4"/>}
          <polyline points={corde.join(' ')} fill="none" stroke="#0c4a6e" strokeOpacity="0.25" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 2)"/>
          <polyline points={corde.join(' ')} fill="none" stroke={C.corde} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
          <polyline points={corde.join(' ')} fill="none" stroke={C.clair} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -1.2)"/>
          <rect x={x0 - 22} y={Y(s0) - 14} width="16" height="28" rx="4" fill="#475569" stroke="#fff" strokeWidth="1.5"/>
          <line x1={x0 - 6} x2={x0} y1={Y(s0)} y2={Y(s0)} stroke="#475569" strokeWidth="4"/>
          {marques && cs.length >= 2 && <Crochet xa={XC(cs[0])} xb={XC(cs[1])} symbole="λ" coul={C.violet} bas={Y(A)}/>}
          {xQ != null && marque(xQ, M.signal(A, T, lam, xQ, t), 'Q', C.Q)}
          {poignee ? (
            <g className="xa-poignee" tabIndex={0} role="slider" aria-label="Position du point P sur la corde" aria-valuemin={0} aria-valuemax={L} aria-valuenow={xP} aria-valuetext={`${fr(xP, 2)} mètre`}
              onPointerDown={ev => { drag.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); maj(ev); }} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }} onKeyDown={clavier}>
              <circle cx={XC(xP)} cy={Y(sP)} r="24" fill="transparent"/>
              <circle className="xa-anneau" cx={XC(xP)} cy={Y(sP)} r="12" fill="none" stroke={C.P} strokeWidth="2" opacity="0.6"/>
              {marque(xP, sP, 'P', C.P)}
            </g>) : marque(xP, sP, 'P', C.P)}
        </>)}
      </Panneau>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '10px 0 4px' }}>{titreTemps}</div>
      <Panneau W={W} xMax={tMax} Smax={Smax} k={k} titreAbs="t (s)" aria="Graphique du mouvement du point P en fonction du temps.">
        {() => (<>
          <polyline points={trace.join(' ')} fill="none" stroke={C.P} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
          {xQ != null && <polyline points={traceQ.join(' ')} fill="none" stroke={C.Q} strokeWidth="2.4" strokeDasharray="7 5" strokeLinejoin="round"/>}
          {marques && ct.length >= 2 && <Crochet xa={XT(ct[0])} xb={XT(ct[1])} symbole="T" coul={C.violet} bas={Y(A)}/>}
          {tt > 0 && <g><line x1={XT(tt)} x2={XT(tt)} y1="22" y2={ZONE.ya} stroke="#94a3b8" strokeWidth="1.3"/><circle cx={XT(tt)} cy={Y(sP)} r="6.5" fill={C.P} stroke="#fff" strokeWidth="2"/></g>}
        </>)}
      </Panneau>
    </div>);
}

// ---------- scène « puissance et amplitude » : une corde par ligne, un wattmètre à droite ----------
// lignes : [{ A (cm), P (mW) | null, coul, etiquette }] ; Pmax fixe l'échelle des barres
export function ScenePuissance({ lignes, t = 3, T = 0.4, lam = 0.8, L = 2, Pmax = 20, Smax = 4.2, aria }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560), W = etroit ? 430 : 700, h = 86, k = 36 / Smax, N = 160;
  const xs = 54, xe = etroit ? 250 : 470, xb0 = xe + 14, lb = W - 12 - xb0;
  return (
    <div ref={ref} style={{ maxWidth: 920, margin: '0 auto' }}>
      <svg viewBox={`0 0 ${W} ${lignes.length * h + 8}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#fff', boxShadow: 'none', border: '1px solid #e2e8f0', borderRadius: 12 }}>
        {lignes.map((l, i) => {
          const y0 = 8 + i * h + h / 2, pts = []; if (l.A != null) for (let j = 0; j <= N; j++) { const x = L * j / N; pts.push(`${(xs + x / L * (xe - xs)).toFixed(1)},${(y0 - k * M.signal(l.A, T, lam, x, t)).toFixed(1)}`); }
          const frac = l.P == null ? 0 : Math.min(l.P / Pmax, 1);
          return (<g key={i}>
            {i > 0 && <line x1="6" x2={W - 6} y1={8 + i * h} y2={8 + i * h} stroke={C.grille}/>}
            <line x1={xs} x2={xe} y1={y0} y2={y0} stroke="#94a3b8" strokeDasharray="5 4"/>
            {l.A != null && <polyline points={pts.join(' ')} fill="none" stroke={l.coul} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>}
            <text x="6" y={y0 - 20} fontSize="13.5" fontWeight="700" fill={l.coul}>{l.etiquette}</text>
            <rect x={xb0} y={y0 - 14} width={lb} height="28" rx="8" fill="#f1f5f9" stroke={C.grille}/>
            {l.P != null ? <rect x={xb0} y={y0 - 14} width={Math.max(6, frac * lb)} height="28" rx="8" fill={l.coul} opacity="0.85"/> : <rect x={xb0 + 1} y={y0 - 13} width={lb - 2} height="26" rx="7" fill="none" stroke="#94a3b8" strokeDasharray="5 4"/>}
            <text x={xb0 + lb / 2} y={y0 + 5} textAnchor="middle" fontSize="14.5" fontWeight="700" fill={l.P != null && frac > 0.55 ? '#fff' : C.ink}>{l.P != null ? `${fr(l.P, l.P < 10 ? 2 : 1)} mW` : '? mW'}</text>
            <text x={xb0} y={y0 - 20} fontSize="12" fill={C.gris}>puissance moyenne</text>
          </g>);
        })}
      </svg>
    </div>);
}

// barres P/P₁ en fonction de A (A = 1 à 4 cm) : la hauteur est proportionnelle à A², l'amplitude courante est surlignée
export function BarresAmplitude({ A = 2, aria }) {
  const W = 300, H = 170, bases = [1, 2, 3, 4], h = a => a * a / 16 * 104;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth: 360, display: 'block', margin: '0 auto' }}>
      <line x1="30" x2="290" y1="138" y2="138" stroke={C.gris} strokeWidth="1.4"/>
      {bases.map((a, i) => { const x = 46 + i * 62, cur = Math.abs(a - A) < 1e-9, hh = h(a); return (<g key={a}>
        <rect x={x} y={138 - hh} width="40" height={hh} rx="5" fill={cur ? C.violet : '#c4b5fd'}/>
        <text x={x + 20} y={138 - hh - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill={cur ? C.violet : C.gris}>×{a * a}</text>
        <text x={x + 20} y="156" textAnchor="middle" fontSize="13" fill={C.ink}>{a} cm</text></g>); })}
      <text x="30" y="14" fontSize="12.5" fontWeight="700" fill={C.gris}>P / P₁ (P₁ : puissance pour A = 1 cm)</text>
      {Number.isFinite(A) && ![1, 2, 3, 4].includes(A) && <text x="290" y="30" textAnchor="end" fontSize="13" fontWeight="700" fill={C.violet}>A = {fr(A, 1)} cm : ×{fr(A * A, 2)}</text>}
    </svg>);
}

// ---------- cartes « À retenir » ----------
const sin = (x, y, w, h, n, ph = 0) => { const p = []; for (let i = 0; i <= 60; i++) { const u = i / 60; p.push(`${(x + u * w).toFixed(1)},${(y - h * Math.sin(2 * Math.PI * (n * u) + ph)).toFixed(1)}`); } return p.join(' '); };
const carteStyle = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' };

export function SvgDoublePeriodeCarte() {
  return (
    <svg viewBox="0 0 300 176" role="img" aria-label="Double périodicité : à un instant donné, la corde présente un motif qui se répète à l’identique tous les λ (périodicité spatiale) ; en un point donné, le mouvement se répète à l’identique toutes les T (périodicité temporelle)." style={carteStyle}>
      {[[4, 'dans l’espace', 'à t fixé', 'x', C.corde, 'λ'], [156, 'dans le temps', 'en x fixé', 't', C.P, 'T']].map(([x, a, b, ax, c, s], i) => (<g key={i}>
        <rect x={x} y="4" width="140" height="110" rx="10" fill="#f8fafc" stroke={C.grille}/>
        <line x1={x + 10} x2={x + 132} y1="64" y2="64" stroke="#94a3b8" strokeDasharray="4 3"/>
        <polyline points={sin(x + 14, 64, 112, 24, 2)} fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round"/>
        <line x1={x + 14 + 28} x2={x + 14 + 84} y1="26" y2="26" stroke={C.violet} strokeWidth="2"/><path d={`M${x + 42},26 l6,-3.5 v7 z M${x + 98},26 l-6,-3.5 v7 z`} fill={C.violet}/>
        <text x={x + 70} y="21" textAnchor="middle" fontSize="14" fontWeight="700" fontStyle="italic" fill={C.violet}>{s}</text>
        <text x={x + 128} y="108" textAnchor="end" fontSize="12.5" fill={C.gris}>{ax}</text>
        <text x={x + 70} y="136" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={c}>périodique {a}</text>
        <text x={x + 70} y="152" textAnchor="middle" fontSize="12.5" fill={C.gris}>{b} : période {s}</text></g>))}
      <text x="150" y="171" textAnchor="middle" fontSize="12" fill={C.gris}>une fois l’onde arrivée en tout point</text>
    </svg>);
}

export function SvgRelationsCarte() {
  return (
    <svg viewBox="0 0 300 170" role="img" aria-label="Relations : la fréquence f est l’inverse de la période T ; la longueur d’onde est la distance parcourue par l’onde pendant une période : lambda égale v fois T, soit v divisée par f." style={carteStyle}>
      <rect x="4" y="4" width="292" height="54" rx="10" fill="#eff6ff" stroke="#93c5fd"/>
      <FormuleSvg x={150} y={36} s={20} c={C.corde} parts={['f = ', { h: '1', b: 'T' }]}/>
      <text x="150" y="53" textAnchor="middle" fontSize="11.5" fill={C.gris}>f en hertz (Hz), T en seconde (s)</text>
      <rect x="4" y="66" width="292" height="62" rx="10" fill="#f5f3ff" stroke="#c4b5fd"/>
      <FormuleSvg x={150} y={96} s={19} c={C.violet} parts={['λ = v·T = ', { h: 'v', b: 'f' }]}/>
      <text x="150" y="120" textAnchor="middle" fontSize="11.5" fill={C.gris}>λ (m), v (m/s)</text>
      <polyline points={sin(40, 150, 100, 9, 1)} fill="none" stroke={C.corde} strokeWidth="2.6"/>
      <line x1="40" x2="140" y1="162" y2="162" stroke={C.violet} strokeWidth="1.8"/><path d="M40,162 l6,-3 v6 z M140,162 l-6,-3 v6 z" fill={C.violet}/>
      <text x="196" y="153" fontSize="12.5" fill={C.ink}>λ : distance</text><text x="196" y="167" fontSize="12.5" fill={C.ink}>parcourue en T</text>
    </svg>);
}

export function SvgSourceMilieuCarte() {
  return (
    <svg viewBox="0 0 300 190" role="img" aria-label="La source impose la fréquence ; le milieu impose la célérité ; la longueur d’onde en découle : la fréquence ne change pas quand l’onde change de milieu, mais la longueur d’onde est plus grande dans le milieu où l’onde est plus rapide." style={carteStyle}>
      <rect x="4" y="4" width="292" height="70" rx="10" fill="#f0f9ff" stroke="#7dd3fc"/>
      <text x="14" y="22" fontSize="13" fontWeight="700" fill={C.corde}>milieu lent : v petite → λ courte</text>
      <polyline points={sin(14, 52, 272, 14, 5)} fill="none" stroke={C.corde} strokeWidth="3" strokeLinecap="round"/>
      <rect x="4" y="82" width="292" height="70" rx="10" fill="#f5f3ff" stroke="#c4b5fd"/>
      <text x="14" y="100" fontSize="13" fontWeight="700" fill={C.violet}>milieu rapide : v grande → λ longue</text>
      <polyline points={sin(14, 130, 272, 14, 1.25)} fill="none" stroke={C.violet} strokeWidth="3" strokeLinecap="round"/>
      <text x="150" y="171" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.ink}>la source impose f, le milieu impose v</text>
      <text x="150" y="186" textAnchor="middle" fontSize="12" fill={C.gris}>f ne change pas d’un milieu à l’autre</text>
    </svg>);
}

export function SvgPuissanceCarte() {
  return (
    <svg viewBox="0 0 300 176" role="img" aria-label="La puissance moyenne transportée est proportionnelle au carré de l’amplitude : amplitude doublée, puissance multipliée par quatre ; amplitude triplée, puissance multipliée par neuf ; pour un même milieu et une même fréquence." style={carteStyle}>
      {[[12, 'A', '#7dd3fc', C.corde], [66, '2 A', '#c4b5fd', C.violet]].map(([y, a, f, c], i) => (<g key={i}>
        <rect x="4" y={y - 8} width="292" height="50" rx="10" fill="#f8fafc" stroke={C.grille}/>
        <polyline points={sin(14, y + 17, 110, i ? 22 : 11, 2)} fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round"/>
        <text x="146" y={y + 21} fontSize="14" fontWeight="700" fill={c}>amplitude {a}</text>
        <rect x="222" y={y + 5} width={i ? 70 : 17.5} height="24" rx="6" fill={f} stroke={c}/>
        <text x={i ? 257 : 254} y={y + 22} textAnchor="middle" fontSize="14" fontWeight="700" fill={C.ink}>{i ? 'P × 4' : 'P'}</text></g>))}
      <rect x="4" y="118" width="292" height="36" rx="10" fill="#f5f3ff" stroke="#c4b5fd"/>
      <text x="150" y="141" textAnchor="middle" fontSize="16" fontWeight="700" fill={C.violet}>P proportionnelle à A²</text>
      <text x="150" y="170" textAnchor="middle" fontSize="12" fill={C.gris}>même milieu, même fréquence</text>
    </svg>);
}
