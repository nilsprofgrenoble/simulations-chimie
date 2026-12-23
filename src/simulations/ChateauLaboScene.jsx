// Dessin de la simulation 435 « Le château d'eau du labo : modèle et mesure » : le graphique qui superpose la mesure et le modèle.
import { useRef, useState } from 'react';
import { nbf, NB, H_MAX, COUL } from './chateauLaboModele';
import { coordSvg } from './exploAnim';


export const StyleChateau = () => (
  <style>{`
    .chl-jet { stroke-dasharray: 6 7; animation: chl-coule .5s linear infinite; }
    .chl-gouttes { stroke-dasharray: 3 9; animation: chl-coule .45s linear infinite; }
    @keyframes chl-coule { to { stroke-dashoffset: -13; } }
    .chl-pulse { animation: chl-pulse 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes chl-pulse { 0%,100% { opacity: .35; transform: scale(1); } 50% { opacity: .9; transform: scale(1.25); } }
    .chl-vague { animation: chl-vague 1.2s ease-in-out infinite alternate; transform-box: fill-box; }
    @keyframes chl-vague { to { transform: translateY(1.5px); } }
    @media (prefers-reduced-motion: reduce) { .chl-jet, .chl-gouttes, .chl-pulse, .chl-vague { animation: none !important; } }
    .chl-graphe { width: 100%; display: block; margin: 0 auto; touch-action: none; user-select: none; -webkit-user-select: none; }
  `}</style>
);

// ───────────────────────── le graphique mesure + modèle ─────────────────────────
const W = 700;
const graduations = (max, n = 5) => {
  const brut = max / n, p = 10 ** Math.floor(Math.log10(brut || 1)), m = brut / p;
  const pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  const r = []; for (let v = 0; v <= max + 1e-9; v += pas) r.push(Math.round(v * 1e6) / 1e6);
  return { r, pas };
};
const plusProche = (t, x) => {                       // indice du point de t le plus proche de x (t croissant)
  let a = 0, b = t.length - 1;
  if (b < 0) return -1;
  while (b - a > 1) { const m = (a + b) >> 1; if (t[m] < x) a = m; else b = m; }
  return Math.abs(t[a] - x) <= Math.abs(t[b] - x) ? a : b;
};

// serie : mesures { t, h, u, bas, haut } (t depuis le début de l'essai) ; t0 : origine (s, dans l'essai) ; modele : { t, h, u } (t depuis l'origine) ;
// duree : durée affichée après l'origine (s) ; vue : 'h' ou 'racine' ; outil : 'lire' | 'origine' | 'ecart' ; ecart : { A, B } (temps dans l'essai)
export function GrapheBanc({ serie, t0 = 0, modele, duree, vue = 'h', outil = 'lire', onOrigine, ecart, onEcart, tCur = null, seuilsModele = null, heq = null, masquerMesures = false, etroit = false, pulse = false, aria }) {
  const ref = useRef(null);
  const [survol, setSurvol] = useState(null);
  const F = etroit ? 1.95 : 1;
  const H = etroit ? 500 : 400;
  const fs = 13 * F, hB = etroit ? 16 : 12;
  const gx = (etroit ? 84 : 64), gd = 18, gh = etroit ? 46 : 38, gb = Math.round(fs * 2.85 + hB * 2 + 14);
  const pw = W - gx - gd, ph = H - gh - gb;
  const avant = Math.max(5, 0.06 * duree);
  const xmin = -avant, xmax = duree;
  const racine = vue === 'racine', f = v => (racine ? Math.sqrt(Math.max(0, v)) : v);
  // échelle verticale : de 0 à la hauteur maximale, ou resserrée autour des mesures quand le niveau reste dans une bande étroite (régulation)
  let hMin = Infinity, hMax = -Infinity;
  const tMes = serie ? serie.t : [];
  const prend = v => { if (Number.isFinite(v)) { if (v < hMin) hMin = v; if (v > hMax) hMax = v; } };
  if (serie && !masquerMesures) for (let i = 0; i < tMes.length; i++) { const r = tMes[i] - t0; if (r >= xmin && r <= xmax) prend(serie.h[i]); }
  if (modele) for (let i = 0; i < modele.t.length; i++) if (modele.t[i] <= xmax) prend(modele.h[i]);
  if (seuilsModele) seuilsModele.forEach(prend);
  if (Number.isFinite(heq) && heq < 40) prend(heq);
  if (!Number.isFinite(hMin)) { hMin = 0; hMax = 10; }
  const serre = !racine && hMax - hMin <= 8 && hMin >= 3;
  const ymin = serre ? Math.max(0, Math.floor(hMin - 0.6)) : 0;
  const hm = serre ? Math.max(ymin + 2, Math.ceil(hMax + 0.6)) : Math.min(40, Math.ceil((Math.max(10, hMax) + 1.5) / 5) * 5);
  const ymax = racine ? Math.ceil(Math.sqrt(hm)) : hm;
  const X = r => gx + (r - xmin) / (xmax - xmin) * pw, Y = v => gh + ph - Math.max(-0.02, Math.min(1.02, (v - ymin) / (ymax - ymin))) * ph;
  const gX = graduations(xmax, etroit ? 4 : 6), gY0 = graduations(ymax - ymin, 5), gY = { pas: gY0.pas, r: gY0.r.map(v => Math.round((v + ymin) * 1e6) / 1e6) };
  // points mesurés dans la fenêtre (au plus ~450 dessinés)
  const pts = [];
  if (serie && !masquerMesures) {
    let i0 = -1, i1 = -1;
    for (let i = 0; i < tMes.length; i++) { const r = tMes[i] - t0; if (r >= xmin && r <= xmax) { if (i0 < 0) i0 = i; i1 = i; } }
    if (i0 >= 0) { const pas = Math.max(1, Math.ceil((i1 - i0 + 1) / 450)); for (let i = i0; i <= i1; i += pas) pts.push(i); }
  }
  const dModele = modele && modele.t.length ? modele.t.filter(r => r <= xmax).map((r, i) => `${i ? 'L' : 'M'}${X(r).toFixed(1)} ${Y(f(modele.h[i])).toFixed(1)}`).join('') : '';
  // bandes « pompe » (mesure et modèle) sous le graphique
  const yBande = gh + ph + fs * 2.85;
  const bandes = (t, u, decal) => {
    if (!t || !u) return null;
    const r = []; let debut = null;
    for (let i = 0; i < t.length; i++) {
      const rr = t[i] - decal; if (rr < xmin || rr > xmax) { if (debut !== null) { r.push([debut, t[i - 1] - decal]); debut = null; } continue; }
      if (u[i] === 1 && debut === null) debut = rr;
      if (u[i] !== 1 && debut !== null) { r.push([debut, rr]); debut = null; }
    }
    if (debut !== null) r.push([debut, Math.min(xmax, t[t.length - 1] - decal)]);
    return r;
  };
  const bM = serie && !masquerMesures && serie.u.some(x => x === 1 || x === 0) ? bandes(serie.t, serie.u, t0) : null;
  const bMod = modele ? bandes(modele.t, modele.u, 0) : null;
  // seuils lus dans les mesures
  const sMes = serie && !masquerMesures ? [serie.bas, serie.haut].filter(Number.isFinite) : [];
  const evt = ev => {
    const svg = ref.current; if (!svg || !serie || !tMes.length) return null;
    const { X: px } = coordSvg(svg, ev);
    const r = xmin + (px - gx) / pw * (xmax - xmin);
    const i = plusProche(tMes, r + t0);
    return i < 0 ? null : { i, t: tMes[i], h: serie.h[i] };
  };
  const clic = ev => {
    // seul un clic dans le graphique agit : les bandes « pompe » et les axes, sous le graphique, ne déplacent rien
    const yc = ref.current ? coordSvg(ref.current, ev).Y : NaN;
    if (!(yc >= gh && yc <= gh + ph)) return;
    const p = evt(ev); if (!p) return;
    if (outil === 'origine' && onOrigine) onOrigine(p.t);
    else if (outil === 'ecart' && onEcart) onEcart(!ecart || !ecart.A || ecart.B ? { A: p, B: null } : { A: ecart.A, B: p });
  };
  const A = ecart && ecart.A, B = ecart && ecart.B;
  const pa = A ? { x: X(A.t - t0), y: Y(f(A.h)) } : null, pb = B ? { x: X(B.t - t0), y: Y(f(B.h)) } : null;
  const dt = A && B ? B.t - A.t : null, dv = A && B ? f(B.h) - f(A.h) : null;
  const vModeleSurvol = survol && modele ? (() => { const r = survol.t - t0; const k = plusProche(modele.t, r); return k >= 0 && Math.abs(modele.t[k] - r) < 1 ? modele.h[k] : null; })() : null;
  return (
    <svg ref={ref} className="chl-graphe sans-zoom" viewBox={`0 0 ${W} ${H}`} role="img" style={{ maxWidth: 760 }}
      aria-label={aria || `Graphique : ${racine ? 'racine carrée de la hauteur' : 'hauteur d’eau'} en fonction du temps depuis l’origine ; points bleus : mesures ; courbe orange : modèle.`}
      onPointerDown={ev => { ev.currentTarget.setPointerCapture?.(ev.pointerId); clic(ev); }}
      onPointerMove={ev => setSurvol(evt(ev))} onPointerLeave={() => setSurvol(null)}>
      <rect x="0" y="0" width={W} height={H} rx="14" fill="#fff"/>
      <rect x={gx} y={gh} width={pw} height={ph} fill="#fbfdff" stroke="#cbd5e1"/>
      {gY.r.map(v => <g key={`y${v}`}><line x1={gx} x2={gx + pw} y1={Y(v)} y2={Y(v)} stroke={COUL.grille}/><text x={gx - 7} y={Y(v) + fs * 0.35} textAnchor="end" fontSize={fs} fill={COUL.txt2}>{nbf(v, gY.pas < 1 ? 1 : 0)}</text></g>)}
      {gX.r.map(v => <g key={`x${v}`}><line x1={X(v)} x2={X(v)} y1={gh} y2={gh + ph} stroke={COUL.grille}/><text x={X(v)} y={gh + ph + fs * 1.25} textAnchor="middle" fontSize={fs} fill={COUL.txt2}>{nbf(v, 0)}</text></g>)}
      <text x={gx + pw} y={gh + ph + fs * 2.35} textAnchor="end" fontSize={fs} fontWeight="700" fill={COUL.txt}>t (s) depuis l’origine</text>
      <text x={etroit ? gx + 60 : gx - 8} y={gh - 12} textAnchor="middle" fontSize={fs} fontWeight="700" fill={COUL.txt}>{racine ? '√h (√cm)' : 'h (cm)'}</text>
      {/* origine */}
      <line x1={X(0)} x2={X(0)} y1={gh} y2={gh + ph} stroke="#0f172a" strokeWidth="1.6" strokeDasharray="5 4"/>
      <text x={X(0) + 5} y={gh + ph - 6} fontSize={fs * 0.95} fontWeight="700" fill="#0f172a">origine</text>
      {/* seuils (mesure) */}
      {sMes.map((v, i) => <line key={`s${i}`} x1={gx} x2={gx + pw} y1={Y(f(v))} y2={Y(f(v))} stroke={i ? COUL.haut : COUL.bas} strokeWidth="1.6" strokeDasharray="8 6" opacity=".8"/>)}
      {Number.isFinite(heq) && f(heq) <= ymax && <line x1={gx} x2={gx + pw} y1={Y(f(heq))} y2={Y(f(heq))} stroke={COUL.eq} strokeWidth="2" strokeDasharray="2 5"/>}
      {/* mesures */}
      {pts.map(i => <circle key={i} cx={X(tMes[i] - t0)} cy={Y(f(serie.h[i]))} r={etroit ? 3.4 : 2.5} fill={tMes[i] - t0 < 0 ? '#94a3b8' : COUL.mes} opacity=".8"/>)}
      {/* modèle */}
      {dModele && <path d={dModele} fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" opacity=".8"/>}
      {dModele && <path d={dModele} fill="none" stroke={COUL.mod} strokeWidth="3.2" strokeLinejoin="round"/>}
      {/* curseur de lecture de l'animation */}
      {Number.isFinite(tCur) && tCur >= xmin && tCur <= xmax && <line x1={X(tCur)} x2={X(tCur)} y1={gh} y2={gh + ph} stroke={COUL.mod} strokeWidth="1.5" opacity=".6"/>}
      {/* écart A–B */}
      {pa && <g><circle cx={pa.x} cy={pa.y} r="7" fill="#fff" stroke="#0f172a" strokeWidth="2.5"/><text x={pa.x - 10} y={pa.y - 10} fontSize={fs} fontWeight="800" fill="#0f172a">A</text></g>}
      {pb && <g><circle cx={pb.x} cy={pb.y} r="7" fill="#fff" stroke="#0f172a" strokeWidth="2.5"/><text x={pb.x + 9} y={pb.y - 10} fontSize={fs} fontWeight="800" fill="#0f172a">B</text>
        <path d={`M${pa.x} ${pa.y} H${pb.x} V${pb.y}`} fill="none" stroke="#0f172a" strokeWidth="1.6" strokeDasharray="5 4"/></g>}
      {/* lecture au survol */}
      {survol && outil === 'lire' && <g pointerEvents="none">
        <line x1={X(survol.t - t0)} x2={X(survol.t - t0)} y1={gh} y2={gh + ph} stroke="#64748b" strokeWidth="1"/>
        <circle cx={X(survol.t - t0)} cy={Y(f(survol.h))} r="5" fill="none" stroke={COUL.mes} strokeWidth="2"/>
      </g>}
      {/* bandes de la pompe */}
      {bM && <g><text x={gx - 7} y={yBande + hB - 1} textAnchor="end" fontSize={fs * 0.85} fill={COUL.txt2}>pompe</text>
        <rect x={gx} y={yBande} width={pw} height={hB} fill="#f1f5f9"/>{bM.map(([a, b], i) => <rect key={i} x={X(a)} y={yBande} width={Math.max(1, X(b) - X(a))} height={hB} fill={COUL.pompe}/>)}</g>}
      {bMod && <g><text x={gx - 7} y={yBande + hB + fs * 0.85 + 2} textAnchor="end" fontSize={fs * 0.85} fill={COUL.mod}>modèle</text>
        {bMod.map(([a, b], i) => <rect key={i} x={X(a)} y={yBande + hB + 4} width={Math.max(1, X(b) - X(a))} height={hB * 0.55} fill={COUL.mod} opacity=".75"/>)}</g>}
      {/* légende et valeurs lues */}
      <g fontSize={fs} fontWeight="700">
        {!masquerMesures && serie && <><circle cx={gx + pw - (etroit ? 430 : 190)} cy={gh - 16} r="5" fill={COUL.mes}/><text x={gx + pw - (etroit ? 420 : 180)} y={gh - 11} fill={COUL.mes}>mesures</text></>}
        {modele && <><line x1={gx + pw - (etroit ? 300 : 90)} x2={gx + pw - (etroit ? 274 : 66)} y1={gh - 16} y2={gh - 16} stroke={COUL.mod} strokeWidth="4"/><text x={gx + pw - (etroit ? 268 : 60)} y={gh - 11} fill={COUL.mod}>modèle</text></>}
      </g>
      {survol && outil === 'lire' && <text x={gx + 10} y={gh + fs * 1.4} fontSize={fs} fill={COUL.txt}>
        <tspan fontWeight="700">t = {nbf(survol.t - t0, 1)}{NB}s</tspan><tspan fill={COUL.mes}>{'  '}mesure : {racine ? `√h = ${nbf(f(survol.h), 2)}` : `h = ${nbf(survol.h, 2)}${NB}cm`}</tspan>
        {Number.isFinite(vModeleSurvol) && <tspan fill={COUL.mod}>{'  '}modèle : {racine ? nbf(f(vModeleSurvol), 2) : `${nbf(vModeleSurvol, 2)}${NB}cm`}</tspan>}
      </text>}
      {dt !== null && <g>
        <rect x={gx + 8} y={gh + fs * 2.2} width={etroit ? 330 : 250} height={fs * 2.9} rx="8" fill="#fff" stroke="#0f172a" strokeWidth="1.2" opacity=".95"/>
        <text x={gx + 18} y={gh + fs * 3.45} fontSize={fs} fontWeight="700" fill={COUL.txt}>Δt = {nbf(dt, 1)}{NB}s</text>
        <text x={gx + 18} y={gh + fs * 4.65} fontSize={fs} fontWeight="700" fill={COUL.txt}>{racine ? `Δ√h = ${nbf(dv, 3)}` : `Δh = ${nbf(dv, 2)}${NB}cm`}</text>
      </g>}
      {pulse && <circle className="chl-pulse" cx={gx + pw / 2} cy={gh + ph / 2} r="16" fill="none" stroke={COUL.mod} strokeWidth="3"/>}
      <rect x={gx} y={gh} width={pw} height={ph} fill="transparent" style={{ cursor: outil === 'lire' ? 'crosshair' : 'pointer' }}/>
    </svg>);
}
