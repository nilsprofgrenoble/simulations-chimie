// Scènes et schémas de la simulation 467 « Chaleur, glaçon et changement d'état » (première STI2D) : verre de boisson et glaçons,
// graphique températures / énergie transférée, zoom sur les molécules, trois liquides chauffés, schémas des cartes et des exercices.
import { useRef, useEffect } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { nbf, NB, SUBSTANCES, instant } from "./sti1ChaleurModele";

const ORANGE = '#ea580c', ROUGE = '#dc2626', BLEU = '#2563eb', ENCRE = '#0f172a', GRIS = '#475569', EAU = '#7dd3fc';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const VIDE_SVG = { width: '100%', display: 'block', margin: '0 auto' };

export const StyleChaleur = () => (
  <style>{`
    .ch-poignee { cursor: grab; touch-action: none; outline: none; } .ch-poignee:active { cursor: grabbing; }
    .ch-poignee:focus-visible .ch-anneau, .ch-bouton:focus-visible rect { stroke: #0f172a; stroke-width: 3; }
    .ch-bouton { cursor: pointer; outline: none; }
    @media (prefers-reduced-motion: no-preference) {
      .ch-mol { animation: ch-v var(--d, .6s) ease-in-out infinite alternate; }
      @keyframes ch-v { from { transform: translate(calc(var(--a) * -1), var(--a)); } to { transform: translate(var(--a), calc(var(--a) * -1)); } }
      .ch-paquet { animation: ch-p 1.6s linear infinite; }
      @keyframes ch-p { 0% { transform: translate(0,0); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)); opacity: 0; } }
      .ch-flotte { animation: ch-f 3s ease-in-out infinite alternate; }
      @keyframes ch-f { from { transform: translateY(-2px); } to { transform: translateY(2px); } }
      .ch-pulse { animation: ch-u 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes ch-u { 0%, 100% { transform: scale(1); opacity: .5; } 50% { transform: scale(1.4); opacity: .15; } }
    }
  `}</style>);

// ══════════════════════════════════════════════════════════════════
//  THERMOMÈTRE (glissable si onT)
// ══════════════════════════════════════════════════════════════════
function Thermo({ x, yH, yB, T, tmin, tmax, coul, s, onDown, onT, bornes, invite, nom }) {
  const Y = t => yB - (Math.min(Math.max(t, tmin), tmax) - tmin) / (tmax - tmin) * (yB - yH);
  const yT = Y(T), gr = [];
  for (let t = tmin; t <= tmax; t += 10) gr.push(t);
  return (
    <g>
      <rect x={x - 8} y={yH - 8} width="16" height={yB - yH + 18} rx="8" fill="#fff" stroke="#94a3b8" strokeWidth="1.6"/>
      <circle cx={x} cy={yB + 18} r="14" fill={coul}/>
      <rect x={x - 3.5} y={yT} width="7" height={yB - yT + 12} fill={coul}/>
      {gr.map(t => <g key={t}><line x1={x + 8} x2={x + 14} y1={Y(t)} y2={Y(t)} stroke="#94a3b8"/><text x={x + 17} y={Y(t) + 4.5} fontSize={s * 0.78} fill={GRIS}>{String(t).replace('-', '−')}</text></g>)}
      {onT && <g className="ch-poignee" role="slider" tabIndex={0} aria-label={`Température initiale de ${nom}`} aria-valuemin={bornes[0]} aria-valuemax={bornes[1]} aria-valuenow={T} aria-valuetext={`${nbf(T, 0)} degrés Celsius`}
        onPointerDown={onDown}
        onKeyDown={ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -1 : 0; if (d) { ev.preventDefault(); onT(Math.min(bornes[1], Math.max(bornes[0], T + d))); } }}>
        {invite && <circle cx={x} cy={yT} r="17" fill={coul} className="ch-pulse"/>}
        <circle cx={x} cy={yT} r="24" fill="transparent"/>
        <circle className="ch-anneau" cx={x} cy={yT} r="11" fill="#fff" stroke={coul} strokeWidth="3.5"/>
        <path d={`M${x - 4},${yT - 2} l4,-5 l4,5 M${x - 4},${yT + 2} l4,5 l4,-5`} fill="none" stroke={coul} strokeWidth="2"/>
      </g>}
    </g>);
}

// Positions fixes (pseudo-aléatoires reproductibles) des molécules dessinées dans la boisson
const MOLS = Array.from({ length: 34 }, (_, i) => [((i * 61) % 97) / 97, ((i * 37 + 11) % 89) / 89]);

// ══════════════════════════════════════════════════════════════════
//  LE VERRE : boisson + glaçons à l'instant « état » (résultat de instant())
//   M : résultat de melange() ; E : énergie déjà transférée (J) ; onTb / onN : réglages sur la scène
// ══════════════════════════════════════════════════════════════════
export function SceneVerre({ M, E = 0, n = 2, etroit, onTb, onN, nMin = 1, nMax = 8, invite = false, afficherT = true, molecules = true }) {
  const ref = useRef(null), geste = useRef(false);
  const W = etroit ? 440 : 620, H = etroit ? 420 : 380, s = etroit ? 19 : 15;
  const S = instant(M, E);
  const gx = etroit ? 62 : 150, gw = etroit ? 240 : 270, yHaut = 60, yFond = H - 40;
  const capacite = 0.56;                                     // kg qui remplissent le verre
  const masseLiquide = M.mb + S.fondue;
  const yEau = yFond - Math.min(1, (masseLiquide + 0.08) / capacite) * (yFond - yHaut - 14);
  const TMIN = -20, TMAX = 40, thB = yHaut + 20, thF = yFond - 30, xTh = W - (etroit ? 66 : 110);
  const taille = (etroit ? 46 : 44) * Math.cbrt(Math.max(0, 1 - S.fraction));
  const cols = Math.min(n, 4);
  const glacons = Array.from({ length: n }, (_, i) => {
    const c = i % 4, l = Math.floor(i / 4);
    const nl = l === 0 ? cols : n - 4;
    return { x: gx + gw * (c + 0.5) / nl, y: yEau + 6 + l * 46 + ((c % 2) * 8), r: (i * 23) % 17 - 8, i };
  });
  const flux = E > 0 && E < M.transfert - 1;
  const duree = `${Math.max(0.18, 1.1 - Math.max(0, S.tBoisson) / 34).toFixed(2)}s`, amp = `${(0.8 + Math.max(0, S.tBoisson) / 9).toFixed(1)}px`;
  const debut = ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture?.(ev.pointerId); geste.current = true; };
  const bouge = ev => { if (!geste.current || !ref.current || !onTb) return; const { Y } = coordSvg(ref.current, ev); onTb(Math.min(30, Math.max(10, Math.round(TMIN + (thF - Y) / (thF - thB) * (TMAX - TMIN))))); };
  const fin = () => { geste.current = false; };
  const bouton = (x, y, signe, actif, agir, nom) => (
    <g className="ch-bouton" role="button" tabIndex={actif ? 0 : -1} aria-label={nom} aria-disabled={!actif} opacity={actif ? 1 : 0.35}
      onClick={() => actif && agir()} onKeyDown={ev => { if (actif && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); agir(); } }}>
      <rect x={x} y={y} width="44" height="40" rx="10" fill="#fff" stroke="#0369a1" strokeWidth="2"/>
      <text x={x + 22} y={y + 29} textAnchor="middle" fontSize="28" fontWeight="800" fill="#0369a1">{signe}</text>
    </g>);
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" style={{ ...VIDE_SVG, maxWidth: W, borderRadius: 14, background: '#f0f9ff', userSelect: 'none', touchAction: 'manipulation' }}
      aria-label={`Verre : ${nbf(M.mb * 1000, 0)} grammes de boisson${afficherT ? ` à ${nbf(S.tBoisson, 1)} degrés Celsius` : ''}, ${n} glaçon${n > 1 ? 's' : ''} de 15 grammes${S.fraction >= 0.999 ? ', entièrement fondus' : S.fraction > 0 ? `, fondus à ${nbf(100 * S.fraction, 0)} pour cent` : ''}.`}
      onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} onPointerLeave={fin}>
      <rect x="0" y={yFond + 8} width={W} height={H - yFond - 8} fill="#e7d3b8"/>
      {/* liquide */}
      <path d={`M${gx + 6},${yEau} L${gx + gw - 6},${yEau} L${gx + gw - 14},${yFond - 10} Q${gx + gw - 16},${yFond} ${gx + gw - 30},${yFond} L${gx + 30},${yFond} Q${gx + 16},${yFond} ${gx + 14},${yFond - 10} Z`} fill={EAU} opacity="0.55"/>
      {molecules && <g aria-hidden="true">{MOLS.map(([u, v], i) => (
        <circle key={i} className="ch-mol" cx={gx + 24 + u * (gw - 48)} cy={yEau + 14 + v * Math.max(10, yFond - yEau - 26)} r="3.4" fill="#0369a1" opacity="0.6" style={{ '--a': amp, '--d': duree, animationDelay: `${-(i % 7) / 9}s` }}/>))}</g>}
      {/* glaçons */}
      {taille > 3 && glacons.map(g => (
        <g key={g.i} className="ch-flotte" style={{ animationDelay: `${-g.i * 0.6}s` }}>
          <g transform={`translate(${g.x} ${g.y}) rotate(${g.r})`}>
            <rect x={-taille / 2} y={-taille / 2} width={taille} height={taille} rx={taille * 0.2} fill="#f0fbff" stroke="#38bdf8" strokeWidth="2" opacity="0.95"/>
            <path d={`M${-taille * 0.28},${-taille * 0.1} l${taille * 0.2},${-taille * 0.2}`} stroke="#bae6fd" strokeWidth="3" strokeLinecap="round"/>
          </g>
        </g>))}
      {/* énergie : de la boisson vers les glaçons */}
      {flux && taille > 3 && glacons.map(g => {
        const dy = Math.min(70, yFond - 20 - g.y);
        return <g key={g.i} aria-hidden="true">{[0, 1, 2].map(k => <circle key={k} className="ch-paquet" cx={g.x + (k - 1) * 20} cy={g.y + dy} r="5" fill={ORANGE} stroke="#fff" style={{ '--dx': `${(1 - k) * 14}px`, '--dy': `${-dy + taille / 2}px`, animationDelay: `${-k * 0.53}s` }}/>)}</g>;
      })}
      {/* verre */}
      <path d={`M${gx},${yHaut} L${gx + 14},${yFond - 10} Q${gx + 16},${yFond + 6} ${gx + 34},${yFond + 6} L${gx + gw - 34},${yFond + 6} Q${gx + gw - 16},${yFond + 6} ${gx + gw - 14},${yFond - 10} L${gx + gw},${yHaut}`} fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round"/>
      <text x={gx + gw / 2} y={yFond + 29} textAnchor="middle" fontSize={s * 0.95} fontWeight="700" fill={ENCRE}>boisson : {nbf(M.mb * 1000, 0)}{NB}g</text>
      {/* thermomètre de la boisson */}
      <Thermo x={xTh} yH={thB} yB={thF} T={E > 0 ? S.tBoisson : M.tb} tmin={TMIN} tmax={TMAX} coul={ROUGE} s={s} onDown={debut} onT={onTb && E === 0 ? onTb : null} bornes={[10, 30]} invite={invite} nom="la boisson"/>
      {/* température en bas : le haut droit de la scène est pris par le bouton « Replier » sur téléphone */}
      {afficherT && <text x={xTh} y={yFond + 29} textAnchor="middle" fontSize={s * 1.1} fontWeight="800" fill={ROUGE}>{nbf(S.tBoisson, 1)}{NB}°C</text>}
      {/* glaçons : nombre et température */}
      <text x={gx + gw / 2} y={24} textAnchor="middle" fontSize={s * 0.95} fontWeight="800" fill="#0369a1">{n} glaçon{n > 1 ? 's' : ''} de 15{NB}g</text>
      {afficherT && <text x={gx + gw / 2} y={24 + s * 1.2} textAnchor="middle" fontSize={s} fontWeight="700" fill="#0369a1">{S.fraction >= 0.999 ? `eau de fonte : ${nbf(S.tGlace, 1)}` : `glace : ${nbf(S.tGlace, 0)}`}{NB}°C</text>}
      {onN && <g>
        {bouton(etroit ? 8 : 62, 118, '+', n < nMax, () => onN(n + 1), 'Ajouter un glaçon')}
        {bouton(etroit ? 8 : 62, 170, '−', n > nMin, () => onN(n - 1), 'Retirer un glaçon')}
      </g>}
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  GRAPHIQUE : températures de la boisson et des glaçons selon l'énergie transférée (kJ)
// ══════════════════════════════════════════════════════════════════
export function GrapheMelange({ M, E, etroit, titre = 'Températures selon l’énergie transférée' }) {
  const W = etroit ? 440 : 620, H = etroit ? 340 : 400, s = etroit ? 17 : 14;
  const g = etroit ? 48 : 52, d = 12, h = 56, b = 46;
  const eMax = Math.max(M.transfert / 1000, 0.5), pasE = eMax > 24 ? 5 : eMax > 10 ? 2 : 1;
  const xMax = Math.ceil(eMax / pasE) * pasE;
  const tMin = Math.min(0, Math.floor(M.tg / 5) * 5), tMax = Math.ceil(M.tb / 5) * 5;
  const X = e => g + e / xMax * (W - g - d), Y = t => H - b - (t - tMin) / (tMax - tMin) * (H - h - b);
  const pts = [0, M.rechauffe, Math.min(M.rechauffe + M.fonte, M.transfert), M.transfert].filter(x => x <= M.transfert);
  const lire = (k, jusqu) => [...new Set([...pts.filter(x => x <= jusqu), jusqu])].sort((a, c) => a - c).map(e => `${X(e / 1000)},${Y(instant(M, e)[k])}`).join(' ');
  const S = instant(M, E);
  const gx = [], gy = [];
  for (let e = 0; e <= xMax; e += pasE) gx.push(e);
  for (let t = tMin; t <= tMax; t += 5) gy.push(t);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${titre} : la boisson passe de ${nbf(M.tb, 0)} à ${nbf(M.tf, 1)} degrés Celsius ; la glace reçoit ${nbf(M.transfert / 1000, 1)} kilojoules.`} style={{ ...VIDE_SVG, maxWidth: W, background: '#fff', borderRadius: 14, border: `1px solid ${KIT.bord}` }}>
      {Array.from({ length: tMax - tMin + 1 }, (_, i) => tMin + i).map(t => <line key={`y${t}`} x1={g} x2={W - d} y1={Y(t)} y2={Y(t)} stroke="#e8eef5" strokeWidth="1"/>)}
      {Array.from({ length: xMax + 1 }, (_, e) => <line key={`x${e}`} x1={X(e)} x2={X(e)} y1={h} y2={H - b} stroke="#e8eef5" strokeWidth="1"/>)}
      {gx.map(e => <g key={e}><line x1={X(e)} x2={X(e)} y1={h} y2={H - b} stroke="#cbd5e1" strokeWidth="1.3"/><text x={X(e)} y={H - b + s + 3} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>{e}</text></g>)}
      {gy.map(t => <g key={t}><line x1={g} x2={W - d} y1={Y(t)} y2={Y(t)} stroke={t === 0 ? '#94a3b8' : '#cbd5e1'} strokeWidth="1.3"/><text x={g - 7} y={Y(t) + 5} textAnchor="end" fontSize={s * 0.85} fill={GRIS}>{String(t).replace('-', '−')}</text></g>)}
      <line x1={g} x2={g} y1={h} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/><line x1={g} x2={W - d} y1={H - b} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/>
      <text x={etroit ? 56 : 8} y={18} fontSize={s} fontWeight="700" fill={ENCRE}>température (°C)</text>   
      <text x={W - d} y={H - 8} textAnchor="end" fontSize={s} fontWeight="700" fill={ENCRE}>énergie transférée (kJ)</text>
      {E > 0 && <>
        <polyline points={lire('tBoisson', S.E)} fill="none" stroke={ROUGE} strokeWidth="3.5" strokeLinejoin="round"/>
        <polyline points={lire('tGlace', S.E)} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round"/>
      </>}
      <circle cx={X(S.E / 1000)} cy={Y(S.tBoisson)} r="6" fill={ROUGE} stroke="#fff" strokeWidth="2"/>
      <circle cx={X(S.E / 1000)} cy={Y(S.tGlace)} r="6" fill={BLEU} stroke="#fff" strokeWidth="2"/>
      <text x={g} y={42} fontSize={s} fontWeight="800"><tspan fill={ROUGE}>● boisson</tspan><tspan fill={BLEU} dx="10">● glace puis eau de fonte</tspan></text>
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  ZOOM SUR LES MOLÉCULES : glace (réseau, vibrations), eau à 0 °C et à 20 °C (liquide dense, agitation désordonnée).
//  Modèle d'affichage : chocs au hasard et répulsion entre voisines ; une molécule orange est suivie (sa trace).
//  L'écart d'agitation entre 0 °C et 20 °C est volontairement exagéré (écrit sous le dessin).
// ══════════════════════════════════════════════════════════════════
const COTE = 160, RM = 10, SUIVIE = 12;
const BOITES = [
  { nom: 'glace à 0 °C', l1: 'réseau ordonné', l2: 'vibrations sur place', solide: true, v: 9 },
  { nom: 'eau à 0 °C', l1: 'liquide désordonné', l2: 'elles se déplacent', v: 30 },
  { nom: 'boisson à 20 °C', l1: 'liquide désordonné', l2: 'agitation plus forte', v: 75 },
];
const depart = b => Array.from({ length: b.solide ? 25 : 30 }, (_, i) => {
  const col = b.solide ? 5 : 6, pas = b.solide ? 29 : 27, lig = Math.floor(i / col);
  const x = (b.solide ? 16 : 11) + (i % col) * pas + (b.solide ? (lig % 2) * 12 : (((i * 13) % 11) - 5));
  const y = 22 + lig * 29 + (b.solide ? 0 : ((i * 7) % 11) - 5);
  return { x, y, x0: x, y0: y, vx: 0, vy: 0 };
});
const hasard = () => Math.random() + Math.random() + Math.random() - 1.5;   // à peu près gaussien
function avancer(pts, b, dt) {
  const k = b.solide ? 0 : Math.exp(-dt / 0.35), bruit = b.v * Math.sqrt(1 - k * k) * 1.4;
  for (const p of pts) {
    if (b.solide) {   // rappel vers la position du réseau : la molécule vibre sans la quitter
      p.vx += (-(p.x - p.x0) * 500 - p.vx * 6) * dt + hasard() * b.v * 10 * Math.sqrt(dt);
      p.vy += (-(p.y - p.y0) * 500 - p.vy * 6) * dt + hasard() * b.v * 10 * Math.sqrt(dt);
    } else { p.vx = p.vx * k + hasard() * bruit; p.vy = p.vy * k + hasard() * bruit; }
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  if (b.solide) return;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const p = pts[i], q = pts[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01;
    if (d < 2 * RM) { const c = (2 * RM - d) / d / 2; p.x -= dx * c; p.y -= dy * c; q.x += dx * c; q.y += dy * c; }
  }
  for (const p of pts) {
    if (p.x < RM) { p.x = RM; p.vx = Math.abs(p.vx); } if (p.x > COTE - RM) { p.x = COTE - RM; p.vx = -Math.abs(p.vx); }
    if (p.y < RM) { p.y = RM; p.vy = Math.abs(p.vy); } if (p.y > COTE - RM) { p.y = COTE - RM; p.vy = -Math.abs(p.vy); }
  }
}
export function SceneMolecules({ etroit }) {
  const W = 540, haut = etroit ? 40 : 8, H = etroit ? 268 : 222, s = etroit ? 17 : 14;   // au téléphone : place pour le bouton « Replier »
  const ronds = useRef([]), traces = useRef([]);
  useEffect(() => {
    const etats = BOITES.map(b => ({ pts: depart(b), trace: [] }));
    const dessiner = () => etats.forEach((e, k) => {
      e.pts.forEach((p, i) => { const c = ronds.current[k]?.[i]; if (c) { c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); } });
      traces.current[k]?.setAttribute('points', e.trace.join(' '));
    });
    const pas = dt => etats.forEach((e, k) => { avancer(e.pts, BOITES[k], dt); const p = e.pts[SUIVIE]; e.trace.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`); if (e.trace.length > 150) e.trace.shift(); });
    // mouvement réduit : image fixe, avec la trace déjà parcourue
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { for (let n = 0; n < 150; n++) pas(1 / 50); dessiner(); return undefined; }
    let id, avant;
    const boucle = t => { const dt = Math.min((t - (avant ?? t)) / 1000, 1 / 30); avant = t; if (dt > 0) { pas(dt); dessiner(); } id = requestAnimationFrame(boucle); };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Zoom sur les molécules d’eau : en réseau ordonné, vibrant sur place, dans la glace ; désordonnées et se déplaçant les unes entre les autres dans l’eau liquide ; plus agitées dans la boisson à 20 °C." style={{ ...VIDE_SVG, maxWidth: 620 }}>
        {BOITES.map((b, k) => (
          <g key={b.nom} transform={`translate(${10 + k * (COTE + 20)} ${haut})`}>
            <rect width={COTE} height={COTE} rx="14" fill={k === 2 ? '#fff1e6' : '#e0f2fe'} stroke="#94a3b8"/>
            {depart(b).map((p, i) => <circle key={i} ref={el => { (ronds.current[k] ||= [])[i] = el; }} cx={p.x} cy={p.y} r={RM - 1.5} fill={i === SUIVIE ? ORANGE : '#0369a1'}/>)}
            <polyline ref={el => { traces.current[k] = el; }} fill="none" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" opacity="0.8"/>
            <text x={COTE / 2} y={COTE + 20} textAnchor="middle" fontSize={s} fontWeight="800" fill={ENCRE}>{b.nom}</text>
            <text x={COTE / 2} y={COTE + 20 + s * 1.15} textAnchor="middle" fontSize={s * 0.88} fill={GRIS}>{b.l1}</text>
            <text x={COTE / 2} y={COTE + 20 + s * 2.2} textAnchor="middle" fontSize={s * 0.88} fill={GRIS}>{b.l2}</text>
          </g>))}
      </svg>
      <figcaption style={{ fontSize: 13, color: GRIS, textAlign: 'center', lineHeight: 1.45 }}>En orange : une molécule suivie. Écart entre 0 et 20 °C exagéré.</figcaption>
    </figure>);
}

// ══════════════════════════════════════════════════════════════════
//  TROIS LIQUIDES OU SOLIDES, MÊME MASSE, MÊME ÉNERGIE REÇUE (part = avancement de la chauffe, de 0 à 1)
// ══════════════════════════════════════════════════════════════════
export function SceneSubstances({ m, E, T0 = 20, part = 1, etroit }) {
  const W = 540, H = etroit ? 330 : 300, s = etroit ? 19 : 15, TMAX = 100;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Même masse ${nbf(m * 1000, 0)} grammes, même énergie reçue : ${Object.values(SUBSTANCES).map(x => `${x.nom}, ${nbf(T0 + part * E / (m * x.c), 0)} degrés`).join(' ; ')}.`} style={{ ...VIDE_SVG, maxWidth: 620 }}>
      {Object.values(SUBSTANCES).map((x, k) => {
        const T = T0 + part * E / (m * x.c), h = 40 + m * 260, bx = 20 + k * 178;
        return (
          <g key={x.nom} transform={`translate(${bx} 0)`}>
            <rect x="10" y={220 - h} width="86" height={h} rx={k === 2 ? 4 : 12} fill={x.coul} stroke={x.fonce} strokeWidth="2.5"/>
            <Thermo x={124} yH={40} yB={204} T={T} tmin={0} tmax={TMAX} coul={ROUGE} s={s * 0.9}/>
            <path d="M20,246 q8,-22 16,0 q-8,6 -16,0 M46,246 q8,-22 16,0 q-8,6 -16,0 M72,246 q8,-22 16,0 q-8,6 -16,0" fill={ORANGE} opacity={part > 0 && part < 1 ? 1 : 0.35}/>
            <text x="78" y={H - 30} textAnchor="middle" fontSize={s} fontWeight="800" fill={x.fonce}>{x.nom}</text>
            <text x="78" y={H - 30 + s * 1.25} textAnchor="middle" fontSize={s * 1.1} fontWeight="800" fill={ROUGE}>{nbf(T, 0)}{NB}°C</text>
          </g>);
      })}
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  SCHÉMAS DES CARTES « À RETENIR »
// ══════════════════════════════════════════════════════════════════
const carte = { width: '100%', maxWidth: 320, display: 'block', margin: '4px auto 6px' };
const T = ({ x, y, children, c = ENCRE, t = 15, g = 700 }) => <text x={x} y={y} textAnchor="middle" fontSize={t} fontWeight={g} fill={c}>{children}</text>;
const Fleche = ({ x1, x2, y, c = ORANGE }) => <path d={`M${x1},${y - 6} H${x2 - 12} V${y - 13} L${x2},${y} L${x2 - 12},${y + 13} V${y + 6} H${x1} Z`} fill={c}/>;
export const SvgCarteAgitation = () => (
  <svg viewBox="0 0 300 150" role="img" aria-label="Énergie interne : agitation des molécules (énergie cinétique) et liaisons entre elles (énergie potentielle d’interaction)." style={carte}>
    <rect x="10" y="10" width="130" height="95" rx="10" fill="#e0f2fe" stroke="#94a3b8"/><rect x="160" y="10" width="130" height="95" rx="10" fill="#fff1e6" stroke="#94a3b8"/>
    {[[40, 40], [70, 40], [100, 40], [40, 70], [70, 70], [100, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#0369a1"/>)}
    <path d="M40,40 H100 M40,70 H100 M40,40 V70 M70,40 V70 M100,40 V70" stroke="#0369a1" strokeWidth="2"/>
    {[[190, 35], [240, 28], [270, 60], [200, 75], [236, 58], [258, 86]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="8" fill="#0369a1"/><path d={`M${x - 12},${y - 8} l-8,-5 M${x - 13},${y} h-9`} stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round"/></g>)}
    <T x="75" y="125">liaisons</T><T x="225" y="125">agitation</T>
    <T x="75" y="143" t="12" g="500">énergie potentielle</T><T x="225" y="143" t="12" g="500">énergie cinétique</T>
  </svg>);
export const SvgCarteSens = () => (
  <svg viewBox="0 0 300 120" role="img" aria-label="Le transfert thermique va du corps le plus chaud vers le plus froid, et s’arrête quand les températures sont égales." style={carte}>
    <rect x="10" y="20" width="80" height="60" rx="10" fill="#fee2e2" stroke={ROUGE} strokeWidth="2"/><rect x="210" y="20" width="80" height="60" rx="10" fill="#dbeafe" stroke={BLEU} strokeWidth="2"/>
    <T x="50" y="55" c={ROUGE}>chaud</T><T x="250" y="55" c={BLEU}>froid</T><Fleche x1={100} x2={200} y={50}/>
    <T x="150" y="106">jusqu’à la même température</T>
  </svg>);
export const SvgCarteCapacite = () => (
  <svg viewBox="0 0 300 140" role="img" aria-label="Capacité thermique massique c : énergie à fournir à 1 kilogramme pour l’élever de 1 kelvin ; 4180 joules pour l’eau." style={carte}>
    <rect x="105" y="20" width="90" height="70" rx="8" fill={EAU} stroke="#0369a1" strokeWidth="2.5"/><T x="150" y="60">1 kg</T>
    <Fleche x1={25} x2={98} y={55}/><T x="58" y="30" c={ORANGE}>c joules</T><T x="245" y="60" c={ROUGE} t="18">+ 1 K</T>
    <T x="150" y="118" g="500" t="13">eau : c = 4 180 J·kg⁻¹·K⁻¹</T><T x="150" y="135" g="500" t="13">aluminium : 900</T>
  </svg>);
export const SvgCarteFusion = () => (
  <svg viewBox="0 0 300 150" role="img" aria-label="Pendant la fusion, la température reste à 0 degré Celsius alors que la glace reçoit de l’énergie : palier sur la courbe." style={carte}>
    <path d="M40,12 V118 H290" fill="none" stroke={ENCRE} strokeWidth="2"/>
    <polyline points="48,110 90,72 200,72 262,28" fill="none" stroke={BLEU} strokeWidth="4" strokeLinejoin="round"/>
    <T x="22" y="76">0 °C</T><T x="145" y="62" c={BLEU}>fusion : palier</T><T x="72" y="135" g="500" t="13">glace</T><T x="145" y="135" g="500" t="13">glace + eau</T><T x="238" y="135" g="500" t="13">eau</T>
  </svg>);
export const SvgCarteEtat = () => (
  <svg viewBox="0 0 300 150" role="img" aria-label="Pour prévoir l’état final, comparer l’énergie que la boisson peut céder jusqu’à 0 degré et l’énergie nécessaire pour fondre toute la glace." style={carte}>
    <rect x="30" y="14" width="200" height="26" rx="5" fill="#fca5a5"/><T x="130" y="32" t="13">cédée jusqu’à 0 °C</T>
    <rect x="30" y="48" width="130" height="26" rx="5" fill="#93c5fd"/><T x="95" y="66" t="13">pour tout fondre</T>
    <T x="262" y="48" c={ENCRE} t="13">plus ?</T>
    <T x="150" y="106" c={ROUGE}>cédée &gt; fusion : tout fond, au-dessus de 0 °C</T>
    <T x="150" y="132" c={BLEU}>cédée &lt; fusion : glace restante à 0 °C</T>
  </svg>);

// ══════════════════════════════════════════════════════════════════
//  SCHÉMAS NEUTRES DES EXERCICES (type « sti1Chaleur » de SchemasC1.jsx) : des étiquettes de l'énoncé, jamais la réponse.
//   variante : 'recipient' (lignes de légende) ou 'courbe' (points [x, T] d'un enregistrement)
// ══════════════════════════════════════════════════════════════════
export function SchemaSti1Exo({ variante = 'recipient', titre, lignes = [], glacons = 0, points = [], xNom = 'temps (min)' }) {
  if (variante === 'courbe') {
    const W = 420, H = 260, g = 46, d = 14, h = 30, b = 46;
    const xs = points.map(p => p[0]), ts = points.map(p => p[1]);
    const xMax = Math.max(...xs), tMin = Math.floor(Math.min(0, ...ts) / 10) * 10, tMax = Math.ceil(Math.max(...ts) / 10) * 10;
    const X = v => g + v / xMax * (W - g - d), Y = t => H - b - (t - tMin) / (tMax - tMin) * (H - h - b);
    const gy = []; for (let t = tMin; t <= tMax; t += 10) gy.push(t);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${titre} : ${points.map(([x, t]) => `${x} : ${t} °C`).join(' ; ')}.`} style={{ ...VIDE_SVG, maxWidth: W }}>
        {xs.map(x => <g key={x}><line x1={X(x)} x2={X(x)} y1={h} y2={H - b} stroke="#e2e8f0"/><text x={X(x)} y={H - b + 17} textAnchor="middle" fontSize="12" fill={GRIS}>{x}</text></g>)}
        {gy.map(t => <g key={t}><line x1={g} x2={W - d} y1={Y(t)} y2={Y(t)} stroke="#e2e8f0"/><text x={g - 6} y={Y(t) + 4} textAnchor="end" fontSize="12" fill={GRIS}>{String(t).replace('-', '−')}</text></g>)}
        <path d={`M${g},${h} V${H - b} H${W - d}`} fill="none" stroke={ENCRE} strokeWidth="1.6"/>
        <polyline points={points.map(([x, t]) => `${X(x)},${Y(t)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="3" strokeLinejoin="round"/>
        <text x="8" y="18" fontSize="13" fontWeight="700" fill={ENCRE}>température (°C)</text>
        <text x={W - d} y={H - 10} textAnchor="end" fontSize="13" fontWeight="700" fill={ENCRE}>{xNom}</text>
      </svg>);
  }
  const W = 420, n = lignes.length;
  return (
    <svg viewBox={`0 0 ${W} ${170 + 22 * n}`} role="img" aria-label={`${titre} : ${lignes.join(' ; ')}.`} style={{ ...VIDE_SVG, maxWidth: W }}>
      <path d="M150,30 L162,140 Q164,150 176,150 H244 Q256,150 258,140 L270,30" fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round"/>
      <path d="M155,62 H265 L256,138 Q255,146 244,146 H176 Q165,146 164,138 Z" fill={EAU} opacity="0.55"/>
      {Array.from({ length: glacons }, (_, i) => <rect key={i} x={168 + (i % 3) * 30} y={56 + Math.floor(i / 3) * 28} width="24" height="24" rx="5" fill="#f0fbff" stroke="#38bdf8" strokeWidth="2"/>)}
      <text x={W / 2} y="18" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>{titre}</text>
      {lignes.map((l, i) => <text key={i} x={W / 2} y={176 + 22 * i} textAnchor="middle" fontSize="14" fill={ENCRE}>{l}</text>)}
    </svg>);
}
