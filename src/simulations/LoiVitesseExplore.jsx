import { useRef, useState } from "react";
import { KIT, styleBoite, styleBouton, Section, Frac } from "../commun";
import { NB } from "./Distillation";
import * as M from "./loiVitesseModele";
import { Becher, LegendeEntites, C } from "./LoiVitesseSchemas";
import { nbf, useEtroit, useLecture, StyleAnim, BarreLecture, Chips, Seg, coordSvg } from "./exploAnim";

// ====================================================
//  Exploration animée de la simulation 376 : deux béchers côte à côte.
//  À gauche, l'urée est hydrolysée par l'uréase saturée (ordre 0) : le même nombre de molécules disparaît chaque minute.
//  À droite, le colorant est décoloré par l'eau de Javel en excès (ordre 1) : la même PROPORTION disparaît chaque minute.
//  L'élève saisit la poignée de chaque bécher pour régler [A]₀, choisit la quantité d'uréase (ordre 0) ou de Javel (ordre 1),
//  lance le chronomètre ; le graphe en pourcentage de [A]₀ se trace en direct et les t½ s'affichent quand ils sont atteints.
// ====================================================
const T_ANIM = 10, E = M.EXPLO, TMAX = E.tMax;          // 10 s d'animation pour 80 min de réaction
const sci = (x, cs = 2) => { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}10${[...String(Number(e))].map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]).join('')}`; };
const fmtU = c => `${nbf(c, 3)}${NB}mol/L`;
const fmtCol = c => `${nbf(c * 1e6, 1)}${NB}µmol/L`;

// Chronomètre dessiné (aiguille qui tourne : un tour = 20 min)
function Chrono({ x, y, r, tm, F }) {
  const a = (tm / 20) * 2 * Math.PI;
  return (
    <g>
      <rect x={x - 7} y={y - r - 14} width="14" height="10" rx="3" fill="#64748b"/>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke="#334155" strokeWidth="4" filter="url(#lv-ombre)"/>
      {Array.from({ length: 12 }, (_, i) => { const b = (i / 12) * 2 * Math.PI; return <line key={i} x1={x + Math.sin(b) * (r - 5)} y1={y - Math.cos(b) * (r - 5)} x2={x + Math.sin(b) * (r - (i % 3 ? 10 : 14))} y2={y - Math.cos(b) * (r - (i % 3 ? 10 : 14))} stroke="#475569" strokeWidth={i % 3 ? 1.5 : 2.5}/>; })}
      <line x1={x} y1={y} x2={x + Math.sin(a) * (r - 12)} y2={y - Math.cos(a) * (r - 12)} stroke={C.orange} strokeWidth="3.5" strokeLinecap="round"/>
      <circle cx={x} cy={y} r="4" fill={C.orange}/>
      <text x={x} y={y + r + 24 * F} textAnchor="middle" fontSize={18 * F} fontWeight="700" fill={C.ink}>t = {nbf(tm, 0)} min</text>
    </g>);
}

// Graphe en pourcentage de [A]₀ (les deux réactions sur le même graphe)
function GrapheCompare({ cU, kU, cC, kC, tm, etroit }) {
  const W = etroit ? 440 : 700, H = etroit ? 300 : 250, gx = etroit ? 58 : 66, gy = 16, gw = W - gx - 14, gh = H - gy - (etroit ? 58 : 50), F = etroit ? 1.25 : 1;
  const X = t => gx + (gw * t) / TMAX, Y = p => gy + gh - (gh * p) / 100;
  const tr = (o, c0, k) => { const K = Math.max(2, Math.round(120 * tm / TMAX)), s = []; for (let i = 0; i <= K; i++) { const t = (tm * i) / K; s.push(`${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y((100 * M.conc(o, c0, k, t)) / c0).toFixed(1)}`); } return s.join(''); };
  const thU = M.demiVie(0, cU, kU), thC = M.demiVie(1, cC, kC);
  const marque = (th, coul) => tm >= th && th <= TMAX && <g>
    <line x1={X(th)} x2={X(th)} y1={Y(50)} y2={gy + gh} stroke={coul} strokeDasharray="5 4" strokeWidth="2"/>
    <circle cx={X(th)} cy={Y(50)} r="6" fill={coul} stroke="#fff" strokeWidth="2"/>
  </g>;
  const leg = (i, coul, tir, nom, th) => { const x0 = gx + gw - (etroit ? 250 : 290), y0 = gy + 16 + i * 26 * F; return (<g key={nom}>
    <rect x={x0 - 8} y={y0 - 14 * F} width={etroit ? 252 : 292} height={24 * F} rx="6" fill="#fff" opacity="0.85"/>
    <line x1={x0} x2={x0 + 24} y1={y0} y2={y0} stroke={coul} strokeWidth="4" strokeDasharray={tir ? '10 6' : undefined}/>
    <text x={x0 + 30} y={y0 + 5} fontSize={14 * F} fontWeight="700" fill={coul}>{nom}{tm >= th && th <= TMAX ? ` · t½ = ${nbf(th, th < 10 ? 1 : 0)} min` : ''}</text></g>); };
  return (
    <div style={{ ...styleBoite, maxWidth: 920, margin: '10px auto 0' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Ce qui reste de chaque réactif, en pourcentage de sa concentration initiale</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: etroit ? 520 : 760, display: 'block', margin: '0 auto' }} role="img"
        aria-label={`Graphe : pourcentage restant d’urée (ordre 0, droite) et de colorant (ordre 1, exponentielle) en fonction du temps, tracé jusqu’à ${nbf(tm, 0)} minutes.`}>
        <rect x={gx} y={gy} width={gw} height={gh} fill="#fafcff" stroke="#e2e8f0"/>
        {[0, 25, 50, 75, 100].map(p => <g key={p}><line x1={gx} x2={gx + gw} y1={Y(p)} y2={Y(p)} stroke={p === 50 ? '#fdba74' : '#e2e8f0'} strokeDasharray={p === 50 ? '6 4' : undefined}/><text x={gx - 6} y={Y(p) + 5} textAnchor="end" fontSize={14 * F} fill="#475569">{p} %</text></g>)}
        {[0, 20, 40, 60, 80].map(t => <text key={t} x={X(t)} y={gy + gh + 19 * F} textAnchor="middle" fontSize={14 * F} fill="#475569">{t}</text>)}
        <text x={gx + gw / 2} y={H - 6} textAnchor="middle" fontSize={14 * F} fill="#475569">t (min)</text>
        <path d={tr(0, cU, kU)} fill="none" stroke={C.ure} strokeWidth="3.6" strokeLinejoin="round"/>
        <path d={tr(1, cC, kC)} fill="none" stroke={C.col} strokeWidth="3.6" strokeLinejoin="round" strokeDasharray="10 6"/>
        {marque(thU, C.ure)}
        {marque(thC, C.col)}
        {leg(0, C.ure, false, etroit ? 'urée' : 'urée (ordre 0)', thU)}
        {leg(1, C.col, true, etroit ? 'colorant' : 'colorant (ordre 1)', thC)}
      </svg>
    </div>);
}

export function LoiVitesseExplore({ ex, setEx }) {
  const boite = useRef(null), etroit = useEtroit(boite);
  const L = useLecture(T_ANIM, true), tm = (L.t / T_ANIM) * TMAX;
  const svg = useRef(null), [geste, setGeste] = useState(null);
  const { cU, kiU, cC, kiC } = ex, kU = E.ure.k[kiU], kC = E.col.k[kiC];
  const cuNow = M.conc0(cU, kU, tm), ccNow = M.conc1(cC, kC, tm);
  // géométrie de la scène (téléphone : plus étroite, textes agrandis)
  const W = etroit ? 440 : 700, H = etroit ? 392 : 352, F = etroit ? 1.3 : 1;
  const bw = etroit ? 140 : 190, bh = etroit ? 170 : 200, by = etroit ? 74 : 56;
  const xU = etroit ? 36 : 44, xC = etroit ? W - 36 - bw : W - 44 - bw;
  // poignées : jauge verticale à côté de chaque bécher (haut = concentration maximale)
  const gTop = by + 18, gBas = by + bh - 6;
  const yG = (c, b) => gBas - ((c - b.cMin) / (b.cMax - b.cMin)) * (gBas - gTop);
  const cDeY = (Yp, b) => { const f = Math.min(1, Math.max(0, (gBas - Yp) / (gBas - gTop))); return b.cMin + f * (b.cMax - b.cMin); };
  const xGU = xU + bw + 20, xGC = xC - 20;
  const arrondiU = c => Math.round(c / 0.005) * 0.005, arrondiC = c => Math.round(c / 0.1e-5) * 0.1e-5;
  const regle = (qui, Yp) => setEx(x => (qui === 'U' ? { ...x, cU: arrondiU(cDeY(Yp, E.ure)), dernier: 'U' } : { ...x, cC: arrondiC(cDeY(Yp, E.col)), dernier: 'C' }));
  const down = qui => ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture?.(ev.pointerId); setGeste(qui); L.setTouche(true); regle(qui, coordSvg(svg.current, ev).Y); };
  const move = ev => { if (geste) regle(geste, coordSvg(svg.current, ev).Y); };
  const up = () => setGeste(null);
  const clavier = qui => ev => {
    const b = qui === 'U' ? E.ure : E.col, pas = qui === 'U' ? 0.005 : 0.1e-5, c = qui === 'U' ? cU : cC;
    let v = null; if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') v = c + pas; if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') v = c - pas;
    if (v == null) return; ev.preventDefault(); v = Math.min(b.cMax, Math.max(b.cMin, v)); setEx(x => (qui === 'U' ? { ...x, cU: arrondiU(v), dernier: 'U' } : { ...x, cC: arrondiC(v), dernier: 'C' }));
  };
  const poignee = (qui, xg, c, b, coul, fmt) => (
    <g className="xa-poignee" role="slider" tabIndex={0} aria-label={qui === 'U' ? 'Concentration initiale en urée' : 'Concentration initiale en colorant'}
      aria-valuemin={qui === 'U' ? b.cMin : b.cMin * 1e6} aria-valuemax={qui === 'U' ? b.cMax : b.cMax * 1e6} aria-valuenow={qui === 'U' ? c : Math.round(c * 1e7) / 10} aria-valuetext={fmt(c)}
      onPointerDown={down(qui)} onKeyDown={clavier(qui)}>
      <line x1={xg} x2={xg} y1={gTop} y2={gBas} stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round"/>
      <rect x={xg - 22} y={gTop - 8} width="44" height={gBas - gTop + 16} fill="transparent"/>
      {!L.touche && <circle cx={xg} cy={yG(c, b)} r="17" fill={coul} opacity="0.35" className="xa-pulse"/>}
      <circle className="xa-anneau" cx={xg} cy={yG(c, b)} r="12" fill="#fff" stroke={coul} strokeWidth="4"/>
      <path d={`M${xg - 4},${yG(c, b) - 2} l4,-5 l4,5 M${xg - 4},${yG(c, b) + 2} l4,5 l4,-5`} stroke={coul} strokeWidth="2" fill="none"/>
    </g>);
  const fin = L.fin;
  const message = !L.touche && L.t === 0 ? 'Le chronomètre démarre : regarde comment les deux réactifs disparaissent. Saisis les poignées pour changer la concentration initiale [A]₀ de chaque bécher.'
    : fin ? 'À gauche, l’urée disparaît à vitesse constante jusqu’à épuisement (ordre 0) ; à droite, le colorant disparaît de moins en moins vite (ordre 1). Double [A]₀ et relance : quel t½ change ?'
      : 'Compare : à gauche, le même nombre de molécules d’urée disparaît chaque minute ; à droite, c’est la même proportion de colorant.';
  return (
    <div ref={boite}>
      <StyleAnim/>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="xa-svg" role="img" onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        aria-label={`Deux béchers à ${nbf(tm, 0)} minutes. À gauche, urée et uréase : [urée] = ${fmtU(cuNow)}, ordre 0. À droite, colorant et eau de Javel : [colorant] = ${fmtCol(ccNow)}, ordre 1. Chaque bécher a une poignée qui règle sa concentration initiale.`}
        style={{ background: 'linear-gradient(#f8fafc, #eef2f7)' }}>
        <defs><filter id="lv-ombre" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.25"/></filter></defs>
        <rect x="0" y={by + bh + 4} width={W} height={H - by - bh - 4} fill="#e7e5e4"/>
        <text x={xU + bw / 2} y={24 * F} textAnchor="middle" fontSize={17 * F} fontWeight="700" fill={C.ure}>Ordre 0</text>
        <text x={xU + bw / 2} y={24 * F + 20 * F} textAnchor="middle" fontSize={14 * F} fill={C.gris}>urée + uréase saturée</text>
        <text x={xC + bw / 2} y={24 * F} textAnchor="middle" fontSize={17 * F} fontWeight="700" fill={C.col}>Ordre 1</text>
        <text x={xC + bw / 2} y={24 * F + 20 * F} textAnchor="middle" fontSize={14 * F} fill={C.gris}>colorant + Javel en excès</text>
        <Becher x={xU} y={by} w={bw} h={bh} type="ure" frac={cuNow / E.ure.cMax}/>
        <Becher x={xC} y={by} w={bw} h={bh} type="col" frac={ccNow / E.col.cMax}/>
        {poignee('U', xGU, cU, E.ure, C.ure, fmtU)}
        {poignee('C', xGC, cC, E.col, C.col, fmtCol)}
        {!etroit && <Chrono x={W / 2} y={by + 70} r={46} tm={tm} F={F}/>}
        <LegendeEntites x={xU} y={by + bh + 30 * F} type="ure" F={F}/>
        <LegendeEntites x={xC - (etroit ? 18 : 0)} y={by + bh + 30 * F} type="col" F={F}/>
        <text x={xU + bw / 2} y={by + bh + 56 * F} textAnchor="middle" fontSize={15 * F} fontWeight="700" fill={C.ure}>[A]₀ = {fmtU(cU)}</text>
        <text x={xC + bw / 2} y={by + bh + 56 * F} textAnchor="middle" fontSize={15 * F} fontWeight="700" fill={C.col}>[A]₀ = {fmtCol(cC)}</text>
        {etroit && <text x={W / 2} y={by + bh + 82 * F} textAnchor="middle" fontSize={16 * F} fontWeight="700" fill={C.ink}>t = {nbf(tm, 0)} min</text>}
        {!etroit && <text x={W / 2} y={by + bh + 82} textAnchor="middle" fontSize="14" fill={C.gris}>Saisis une poignée (ou flèches du clavier) pour régler [A]₀</text>}
      </svg>
      <div role="status" aria-live="polite" style={{ minHeight: 44, margin: '8px auto 0', maxWidth: 920, fontSize: 15, lineHeight: 1.5, color: KIT.txt2 }}>{message}</div>
      <BarreLecture L={L} tFin={T_ANIM} libelle="▶ Lancer le chronomètre"/>
      <Chips items={[['[urée] (mol/L)', nbf(cuNow, 3), C.ure], ['v (urée)', cuNow > 0 ? `${sci(kU)}` : '0', C.ure], ['[colorant] (µmol/L)', nbf(ccNow * 1e6, 1), C.col], ['v (colorant)', `${sci(kC * ccNow)}`, C.col]]}/>
      <div style={{ maxWidth: 920, margin: '4px auto 0', fontSize: 13, color: KIT.txt2 }}>Vitesses de disparition en mol·L⁻¹·min⁻¹. Le temps de la réaction est accéléré : 1 s d’animation = 8 min.</div>
      <GrapheCompare cU={cU} kU={kU} cC={cC} kC={kC} tm={tm} etroit={etroit}/>
      {ex.dernier && <div role="status" aria-live="polite" style={{ ...styleBoite, maxWidth: 920, margin: '8px auto 0', fontSize: 14.5, lineHeight: 1.5, color: KIT.txt, borderLeft: `4px solid ${ex.dernier === 'C' ? C.col : C.ure}` }}>
        {ex.dernier === 'C'
          ? <>La courbe en % du colorant ne bouge pas : à l’ordre 1, la proportion qui reste au bout d’un temps donné ne dépend pas de [A]₀. Regarde le bécher et la concentration en µmol/L : eux changent.</>
          : <>La droite de l’urée change de pente en % : à l’ordre 0, il disparaît toujours la même quantité par minute, donc plus [A]₀ est grande, plus il faut de temps pour en perdre la moitié (t½ = <Frac haut={<>[A]₀</>} bas={<>2k</>} />).</>}
      </div>}
      <div className="xa-ctrl" style={{ maxWidth: 920, margin: '10px auto 0', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <Seg label="Quantité d’uréase (fixe k à l’ordre 0)" valeur={kiU} onChange={v => setEx(x => ({ ...x, kiU: v }))} options={[[0, 'faible'], [1, 'moyenne'], [2, 'forte']]}/>
        <Seg label="Concentration de Javel (fixe k à l’ordre 1)" valeur={kiC} onChange={v => setEx(x => ({ ...x, kiC: v }))} options={[[0, 'faible'], [1, 'moyenne'], [2, 'forte']]}/>
      </div>
      <div style={{ maxWidth: 920, margin: '6px auto 0', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>
        Ordre 0 : k = {sci(kU)} mol·L⁻¹·min⁻¹ (plus d’enzyme, plus de molécules traitées par minute). Ordre 1 : k = {nbf(kC, 3)} min⁻¹ (plus d’ions hypochlorite, réaction plus rapide).
      </div>
      <div style={{ maxWidth: 920, margin: '10px auto 0' }}>
        <ReglagePrecis ex={ex} setEx={setEx}/>
      </div>
    </div>);
}

function ReglagePrecis({ ex, setEx }) {
  const [ouv, setOuv] = useState(false);
  return (
    <div style={styleBoite}>
      <Section titre={`Réglage précis · urée ${fmtU(ex.cU)} · colorant ${fmtCol(ex.cC)}`} ouvert={ouv} onBascule={() => setOuv(o => !o)}>
        <label style={{ display: 'block', fontSize: 14, color: KIT.txt2, marginBottom: 8 }}>[urée]₀ = {fmtU(ex.cU)}
          <input type="range" min={E.ure.cMin} max={E.ure.cMax} step={0.005} value={ex.cU} onChange={e => setEx(x => ({ ...x, cU: Number(e.target.value), dernier: 'U' }))} style={{ width: '100%', minHeight: 32 }}/></label>
        <label style={{ display: 'block', fontSize: 14, color: KIT.txt2 }}>[colorant]₀ = {fmtCol(ex.cC)}
          <input type="range" min={E.col.cMin * 1e6} max={E.col.cMax * 1e6} step={0.5} value={ex.cC * 1e6} onChange={e => setEx(x => ({ ...x, cC: Number(e.target.value) / 1e6, dernier: 'C' }))} style={{ width: '100%', minHeight: 32 }}/></label>
      </Section>
    </div>);
}

// Bécher animé du parcours guidé : une seule réaction, chronomètre en boucle courte, puces de mesure.
// mesures : liste des puces à montrer ('t', 'c', 'v', 'perdu') ; la scène ne donne jamais la réponse d'une étape (choix des puces par l'étape).
export function BecherGuide({ type, c0, k, tMaxMin = 60, mesures = ['t', 'c'], aria }) {
  const L = useLecture(8, true), tm = (L.t / 8) * tMaxMin, ordre = type === 'ure' ? 0 : 1;
  const c = M.conc(ordre, c0, k, tm), v = M.vitesse(ordre, c0, k, tm);
    const items = [];
  if (mesures.includes('t')) items.push(['t (min)', `${nbf(tm, 0)}`, C.ink]);
  if (mesures.includes('c')) items.push([type === 'ure' ? '[urée] (mol/L)' : '[colorant] (µmol/L)', type === 'ure' ? nbf(c, 3) : nbf(c * 1e6, 1), type === 'ure' ? C.ure : C.col]);
  if (mesures.includes('v')) items.push([type === 'ure' ? 'Disparu par min (mol/L)' : 'Disparu par min (µmol/L)', type === 'ure' ? nbf(v, 4) : nbf(v * 1e6, 2), C.orange]);
  return (
    <div>
      <StyleAnim/>
      <svg viewBox="0 0 300 262" role="img" aria-label={aria} style={{ width: '100%', maxWidth: 300, display: 'block', margin: '0 auto' }}>
        <defs><filter id="lv-ombre" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0f172a" floodOpacity="0.25"/></filter></defs>
        <text x="150" y="18" textAnchor="middle" fontSize="16" fontWeight="700" fill={type === 'ure' ? C.ure : C.col}>{type === 'ure' ? 'Urée + uréase' : 'Colorant + eau de Javel'}</text>
        <Becher x={55} y={30} w={190} h={196} type={type} frac={0.95 * c / c0}/>
        <LegendeEntites x={58} y={252} type={type}/>
      </svg>
      <div style={{ textAlign: 'center', marginTop: 6 }}>
        <button type="button" onClick={L.joue ? () => L.setJoue(false) : L.demarrer} style={styleBouton(true, L.joue ? '#475569' : '#0369a1')}>{L.joue ? '❚❚ Pause' : '▶ Relancer la réaction'}</button>
      </div>
      <Chips items={items}/>
    </div>);
}
