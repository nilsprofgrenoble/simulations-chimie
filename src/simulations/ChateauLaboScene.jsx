// Dessins de la simulation 435 « Le château d'eau du labo : modèle et mesure » : la cuve du TP (pompe, robinet, capteur, carte),
// le graphique qui superpose la mesure et le modèle (outils : lire, placer l'origine, mesurer un écart), et les schémas des cartes « À retenir ».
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

// ───────────────────────── la cuve du TP ─────────────────────────
// h : hauteur d'eau (cm) ; u : pompe en marche ; robinet : ouvert (null : inconnu) ; qs : débit sortant (mL/s) ; bas, haut : seuils (cm) ; heq : hauteur d'équilibre (cm)
// Dessin prévu pour être affiché sur 330 à 480 px de large : textes de 15 à 17 dans un viewBox de 480.
export function SceneCuve({ h = 0, u = 0, robinet = false, qs = 0, bas = null, haut = null, heq = null, hMesure = null, aria }) {
  const X0 = 168, L = 136, YB = 300, ECH = 6.4;              // cuve : bord gauche, largeur, fond (y), pixels par cm
  const y = v => YB - ECH * Math.max(0, Math.min(H_MAX, v));
  const hv = Math.max(0, Math.min(H_MAX, h));
  const jet = robinet && qs > 0.05, larg = jet ? Math.max(3, Math.min(10, 1.3 * Math.sqrt(qs))) : 0;
  const yTop = y(H_MAX) - 6, xP = 432;                         // haut de la cuve ; abscisse du tuyau de la pompe
  const tuyau = `M${xP} 286 L${xP} 46 Q${xP} 34 ${xP - 12} 34 L${X0 + L - 28} 34 Q${X0 + L - 40} 34 ${X0 + L - 40} 46 L${X0 + L - 40} ${yTop + 4}`;
  const ouvert = robinet === true, inconnu = robinet === null;
  return (
    <svg viewBox="0 0 480 340" role="img" aria-label={aria || `Cuve du château d'eau : ${nbf(hv, 1)} cm d'eau ; pompe ${u ? 'en marche' : 'arrêtée'}${inconnu ? '' : ` ; robinet ${ouvert ? 'ouvert' : 'fermé'}`}.`} style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto' }}>
      <defs>
        <linearGradient id="chl-eau" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7dd3fc"/><stop offset="1" stopColor="#0284c7"/></linearGradient>
        <linearGradient id="chl-paroi" x1="0" x2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset=".5" stopColor="#ffffff"/><stop offset="1" stopColor="#e2e8f0"/></linearGradient>
        <filter id="chl-ombre" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity=".18"/></filter>
      </defs>
      <rect x="0" y="0" width="480" height="340" rx="16" fill="#f8fbff"/>
      <rect x="0" y="318" width="480" height="22" fill="#e7e5e4"/><rect x="0" y="316" width="480" height="3" fill="#a8a29e"/>
      {/* bassine et pompe */}
      <path d="M332 298 L348 316 L466 316 L478 298 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5"/>
      <path d="M338 304 L350 314 L464 314 L473 304 Z" fill={COUL.eau} opacity=".75"/>
      <rect x={xP - 16} y="284" width="32" height="24" rx="6" fill={u ? '#fde68a' : '#e2e8f0'} stroke="#92400e" strokeWidth="1.6" filter="url(#chl-ombre)"/>
      <text x={xP - 14} y="204" textAnchor="end" fontSize="16" fontWeight="700" fill={u ? '#92400e' : COUL.txt2}>pompe</text>
      <text x={xP - 14} y="222" textAnchor="end" fontSize="14" fill={u ? '#92400e' : COUL.txt2}>{u ? 'en marche' : 'arrêtée'}</text>
      <path d={tuyau} fill="none" stroke="#94a3b8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      {u ? <path className="chl-gouttes" d={`${tuyau.replace(/L[^L]*$/, '')}L${X0 + L - 40} ${y(hv)}`} fill="none" stroke={COUL.eauF} strokeWidth="3.5" strokeLinecap="round"/> : null}
      {/* la cuve */}
      <rect x={X0} y={yTop} width={L} height={YB - yTop} rx="10" fill="url(#chl-paroi)" stroke="#475569" strokeWidth="2.2" filter="url(#chl-ombre)"/>
      {hv > 0.05 && <rect className={u ? 'chl-vague' : undefined} x={X0 + 2} y={y(hv)} width={L - 4} height={Math.max(0, YB - y(hv) - 1)} rx="6" fill="url(#chl-eau)" opacity=".92"/>}
      {hv > 0.05 && <line x1={X0 + 2} x2={X0 + L - 2} y1={y(hv)} y2={y(hv)} stroke="#e0f2fe" strokeWidth="2"/>}
      {Number.isFinite(haut) && <g><line x1={X0} x2={X0 + L} y1={y(haut)} y2={y(haut)} stroke={COUL.haut} strokeWidth="2.2" strokeDasharray="7 5"/>
        <text x={X0 + 6} y={y(haut) - 5} fontSize="14" fontWeight="700" fill={COUL.haut}>{bas === haut ? 'seuil' : 'seuil haut'}</text></g>}
      {Number.isFinite(bas) && bas !== haut && <g><line x1={X0} x2={X0 + L} y1={y(bas)} y2={y(bas)} stroke={COUL.bas} strokeWidth="2.2" strokeDasharray="7 5"/>
        <text x={X0 + 6} y={y(bas) - 5} fontSize="14" fontWeight="700" fill={COUL.bas}>seuil bas</text></g>}
      {Number.isFinite(heq) && heq < H_MAX && <g><line x1={X0} x2={X0 + L} y1={y(heq)} y2={y(heq)} stroke={COUL.eq} strokeWidth="2.6" strokeDasharray="2 4"/>
        <text x={X0 + L - 6} y={y(heq) - 5} textAnchor="end" fontSize="14" fontWeight="700" fill={COUL.eq}>équilibre</text></g>}
      {/* règle graduée */}
      <line x1={X0 - 10} x2={X0 - 10} y1={y(0)} y2={y(H_MAX)} stroke="#334155" strokeWidth="1.5"/>
      {[0, 10, 20, 30].map(v => <g key={v}><line x1={X0 - 16} x2={X0 - 10} y1={y(v)} y2={y(v)} stroke="#334155" strokeWidth="1.5"/>
        <text x={X0 - 19} y={y(v) + 5} textAnchor="end" fontSize="15" fill={COUL.txt2}>{v}</text></g>)}
      {[5, 15, 25, 35].map(v => <line key={v} x1={X0 - 13} x2={X0 - 10} y1={y(v)} y2={y(v)} stroke="#334155"/>)}
      <text x={X0 - 10} y={yTop - 12} textAnchor="middle" fontSize="15" fontWeight="700" fill={COUL.txt2}>h (cm)</text>
      <path d={`M${X0 - 8} ${y(hv)} l9 -6 v12 z`} fill={COUL.mod}/>
      {Number.isFinite(hMesure) && <circle cx={X0 - 10} cy={y(hMesure)} r="5.5" fill={COUL.mes} stroke="#fff" strokeWidth="1.5"/>}
      {/* robinet en bas à droite et son jet */}
      <rect x={X0 + L - 2} y={YB - 18} width="28" height="10" rx="3" fill="#64748b"/>
      <rect x={X0 + L + 18} y={YB - 18} width="8" height="18" rx="2" fill="#475569"/>
      <g transform={`rotate(${ouvert ? 0 : 90} ${X0 + L + 14} ${YB - 25})`}><rect x={X0 + L + 5} y={YB - 29} width="18" height="7" rx="3" fill={inconnu ? '#94a3b8' : ouvert ? '#16a34a' : '#dc2626'}/></g>
      <text x={X0 + L + 44} y={YB - 52} textAnchor="middle" fontSize="16" fontWeight="700" fill={COUL.txt2}>robinet</text>
      {!inconnu && <text x={X0 + L + 44} y={YB - 34} textAnchor="middle" fontSize="14" fill={ouvert ? '#15803d' : '#b91c1c'}>{ouvert ? 'ouvert' : 'fermé'}</text>}
      {jet && <path className="chl-jet" d={`M${X0 + L + 22} ${YB + 1} Q${X0 + L + 26} ${YB + 10} ${X0 + L + 30} 306`} fill="none" stroke={COUL.eauF} strokeWidth={larg} strokeLinecap="round"/>}
      {/* capteur de pression (tube au fond) relié à la carte */}
      <path d={`M${X0 + 16} ${YB - 3} Q${X0 + 16} ${YB + 10} ${X0 + 2} ${YB + 10} L${X0 - 60} ${YB + 10}`} fill="none" stroke="#0f766e" strokeWidth="3"/>
      <rect x="8" y={YB - 4} width="110" height="28" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5"/>
      <text x="63" y={YB + 15} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f766e">capteur</text>
      <path d={`M63 ${YB - 4} L63 118`} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="4 3"/>
      <rect x="8" y="58" width="110" height="60" rx="8" fill="#0e7490" filter="url(#chl-ombre)"/>
      <text x="63" y="84" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">carte</text>
      <text x="63" y="104" textAnchor="middle" fontSize="14" fill="#cffafe">+ relais</text>
      <circle cx="104" cy="70" r="5" fill={u ? '#f59e0b' : '#64748b'}/>
      <path d={`M63 58 L63 18 L${xP + 24} 18 L${xP + 24} 290 L${xP + 16} 290`} fill="none" stroke="#92400e" strokeWidth="1.6" strokeDasharray="4 3" opacity=".7"/>
    </svg>);
}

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
  // hauteur maximale à afficher
  let hm = 10;
  const tMes = serie ? serie.t : [];
  if (serie && !masquerMesures) for (let i = 0; i < tMes.length; i++) { const r = tMes[i] - t0; if (r >= xmin && r <= xmax && serie.h[i] > hm) hm = serie.h[i]; }
  if (modele) for (const v of modele.h) if (v > hm) hm = v;
  if (seuilsModele) hm = Math.max(hm, seuilsModele[1]);
  if (Number.isFinite(heq) && heq < 40) hm = Math.max(hm, heq);
  hm = Math.min(40, Math.ceil((hm + 1.5) / 5) * 5);
  const ymax = racine ? Math.ceil(Math.sqrt(hm)) : hm;
  const X = r => gx + (r - xmin) / (xmax - xmin) * pw, Y = v => gh + ph - Math.max(0, Math.min(1.02, v / ymax)) * ph;
  const gX = graduations(xmax, etroit ? 4 : 6), gY = graduations(ymax, 5);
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
    const p = evt(ev); if (!p) return;
    if (outil === 'origine' && onOrigine) onOrigine(p.t);
    else if (outil === 'ecart' && onEcart) onEcart(!ecart || !ecart.A || ecart.B ? { A: p, B: null } : { A: ecart.A, B: p });
  };
  const A = ecart && ecart.A, B = ecart && ecart.B;
  const pa = A ? { x: X(A.t - t0), y: Y(f(A.h)) } : null, pb = B ? { x: X(B.t - t0), y: Y(f(B.h)) } : null;
  const dt = A && B ? B.t - A.t : null, dv = A && B ? f(B.h) - f(A.h) : null;
  const vModeleSurvol = survol && modele ? (() => { const r = survol.t - t0; const k = plusProche(modele.t, r); return k >= 0 && Math.abs(modele.t[k] - r) < 1 ? modele.h[k] : null; })() : null;
  return (
    <svg ref={ref} className="chl-graphe sans-zoom" viewBox={`0 0 ${W} ${H}`} role="img" style={{ maxWidth: 760, cursor: outil === 'lire' ? 'crosshair' : 'pointer' }}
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
        {!masquerMesures && serie && <><circle cx={gx + pw - (etroit ? 230 : 190)} cy={gh - 16} r="5" fill={COUL.mes}/><text x={gx + pw - (etroit ? 220 : 180)} y={gh - 11} fill={COUL.mes}>mesures</text></>}
        {modele && <><line x1={gx + pw - (etroit ? 110 : 90)} x2={gx + pw - (etroit ? 84 : 66)} y1={gh - 16} y2={gh - 16} stroke={COUL.mod} strokeWidth="4"/><text x={gx + pw - (etroit ? 78 : 60)} y={gh - 11} fill={COUL.mod}>modèle</text></>}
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
      <rect x={gx} y={gh} width={pw} height={ph} fill="transparent"/>
    </svg>);
}

// ───────────────────────── schémas des cartes « À retenir » ─────────────────────────
const carte = { width: '100%', maxWidth: 320, display: 'block', margin: '4px auto 6px' };
export function SvgDebitPente() {
  return (
    <svg viewBox="0 0 300 170" role="img" aria-label="Remplissage robinet fermé : la hauteur monte en droite ; la pente est Δh divisé par Δt, et le débit de la pompe vaut la section fois la pente." style={carte}>
      <line x1="34" y1="140" x2="286" y2="140" stroke="#334155" strokeWidth="1.5"/><line x1="34" y1="140" x2="34" y2="14" stroke="#334155" strokeWidth="1.5"/>
      <text x="40" y="24" fontSize="13" fontWeight="700" fill="#0f172a">h</text><text x="280" y="160" textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">t</text>
      <line x1="40" y1="130" x2="270" y2="30" stroke={COUL.mes} strokeWidth="3"/>
      <path d="M100 104 H210 V56" fill="none" stroke="#0f172a" strokeWidth="1.6" strokeDasharray="5 4"/>
      <text x="155" y="122" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">Δt</text>
      <text x="218" y="86" fontSize="13.5" fontWeight="700" fill="#0f172a">Δh</text>
      <text x="246" y="128" textAnchor="end" fontSize="12.5" fill={COUL.txt2}>robinet fermé</text>
    </svg>);
}
export function SvgVidange() {
  return (
    <svg viewBox="0 0 300 160" role="img" aria-label="Vidange par le robinet : h décroît en ralentissant, tandis que la racine de h décroît en droite." style={carte}>
      {[[14, 'h'], [160, '√h']].map(([x0, n]) => <g key={n}>
        <line x1={x0 + 14} y1="126" x2={x0 + 132} y2="126" stroke="#334155" strokeWidth="1.5"/><line x1={x0 + 14} y1="126" x2={x0 + 14} y2="16" stroke="#334155" strokeWidth="1.5"/>
        <text x={x0 + 20} y="26" fontSize="13.5" fontWeight="700" fill="#0f172a">{n}</text><text x={x0 + 130} y="146" textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">t</text></g>)}
      <path d="M30 30 Q66 96 140 118" fill="none" stroke={COUL.mes} strokeWidth="3"/>
      <line x1="176" y1="34" x2="286" y2="116" stroke={COUL.mes} strokeWidth="3"/>
      <text x="86" y="60" fontSize="12.5" fill={COUL.txt2}>ralentit</text>
      <text x="240" y="62" fontSize="12.5" fill={COUL.txt2}>droite</text>
    </svg>);
}
export function SvgEquilibre() {
  return (
    <svg viewBox="0 0 300 160" role="img" aria-label="Pompe en marche et robinet ouvert : le niveau monte puis se stabilise à la hauteur d’équilibre, où le débit sortant égale le débit de la pompe." style={carte}>
      <line x1="34" y1="132" x2="286" y2="132" stroke="#334155" strokeWidth="1.5"/><line x1="34" y1="132" x2="34" y2="14" stroke="#334155" strokeWidth="1.5"/>
      <text x="40" y="24" fontSize="13.5" fontWeight="700" fill="#0f172a">h</text><text x="280" y="152" textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">t</text>
      <line x1="34" y1="46" x2="286" y2="46" stroke={COUL.eq} strokeWidth="2.2" strokeDasharray="3 5"/>
      <text x="282" y="38" textAnchor="end" fontSize="13.5" fontWeight="700" fill={COUL.eq}>équilibre</text>
      <path d="M36 122 C90 70 140 52 280 48" fill="none" stroke={COUL.mes} strokeWidth="3"/>
      <text x="150" y="104" fontSize="12.5" fill={COUL.txt2}>pompe en marche,</text><text x="150" y="120" fontSize="12.5" fill={COUL.txt2}>robinet ouvert</text>
    </svg>);
}
export function SvgTorCuve() {
  const dents = [[40, 118], [92, 40], [150, 118], [202, 40], [260, 118]];
  return (
    <svg viewBox="0 0 300 170" role="img" aria-label="Régulation à deux seuils : le niveau monte jusqu’au seuil haut, la pompe s’arrête, il redescend jusqu’au seuil bas, la pompe repart ; montée et descente n’ont pas la même pente." style={carte}>
      <line x1="34" y1="132" x2="286" y2="132" stroke="#334155" strokeWidth="1.5"/><line x1="34" y1="132" x2="34" y2="14" stroke="#334155" strokeWidth="1.5"/>
      <text x="40" y="24" fontSize="13.5" fontWeight="700" fill="#0f172a">h</text>
      <line x1="34" y1="40" x2="286" y2="40" stroke={COUL.haut} strokeWidth="1.8" strokeDasharray="7 5"/><line x1="34" y1="118" x2="286" y2="118" stroke={COUL.bas} strokeWidth="1.8" strokeDasharray="7 5"/>
      <text x="282" y="34" textAnchor="end" fontSize="12.5" fontWeight="700" fill={COUL.haut}>seuil haut</text>
      <text x="282" y="112" textAnchor="end" fontSize="12.5" fontWeight="700" fill={COUL.bas}>seuil bas</text>
      <polyline points={dents.map(p => p.join(',')).join(' ')} fill="none" stroke={COUL.mes} strokeWidth="3" strokeLinejoin="round"/>
      {[[40, 92], [150, 202]].map(([a, b]) => <rect key={a} x={a} y="142" width={b - a} height="9" fill={COUL.pompe}/>)}
      <text x="40" y="166" fontSize="12.5" fill={COUL.txt2}>pompe en marche</text>
    </svg>);
}
export function SvgComparer() {
  const pts = [];
  for (let i = 0; i <= 22; i++) { const t = i / 22; pts.push([60 + 220 * t, 120 - 92 * (1 - (1 - t) ** 2) + (i % 3 - 1) * 2.2]); }
  return (
    <svg viewBox="0 0 300 160" role="img" aria-label="Comparer un modèle à la mesure : l’origine des temps est placée au début d’une phase ; la courbe du modèle part du point mesuré et doit recouvrir les points." style={carte}>
      <line x1="34" y1="132" x2="286" y2="132" stroke="#334155" strokeWidth="1.5"/><line x1="34" y1="132" x2="34" y2="14" stroke="#334155" strokeWidth="1.5"/>
      <text x="40" y="24" fontSize="13.5" fontWeight="700" fill="#0f172a">h</text><text x="280" y="152" textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">t</text>
      <line x1="60" y1="18" x2="60" y2="132" stroke="#0f172a" strokeWidth="1.5" strokeDasharray="5 4"/>
      <text x="64" y="146" fontSize="12.5" fontWeight="700" fill="#0f172a">origine</text>
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={COUL.mes}/>)}
      <path d="M60 120 Q140 26 280 28" fill="none" stroke={COUL.mod} strokeWidth="3"/>
      <text x="196" y="58" fontSize="12.5" fontWeight="700" fill={COUL.mod}>modèle</text>
      <text x="170" y="104" fontSize="12.5" fontWeight="700" fill={COUL.mes}>mesures</text>
    </svg>);
}
