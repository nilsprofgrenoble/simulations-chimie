// Vue — parcours 2 « La courbe de défloculation » de la simulation 225 « Mouiller, disperser, stabiliser une suspension » (BTS MDC).
// Capacité visée (jamais affichée à l'élève) : « Évaluer la dosologie optimale d'un dispersant à partir de sa courbe de défloculation »
// (notions : influence des agents dispersants ; courbe de défloculation et « flow point »).
// Toutes les valeurs viennent du modèle pur deflocModele.js (adsorption de Langmuir + loi de Quemada) : rien n'est plaqué.
import { useEffect, useRef, useState } from "react";
import { KIT, styleBouton, stylePetitBouton, styleBoite, LigneMesure, CarteParcours, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as D from "./deflocModele";

const C = { trait: '#475569', txt: '#0f172a', gris: '#64748b', violet: '#7c3aed', orange: '#b45309', vert: '#15803d', rouge: '#b91c1c', bleu: '#1d4ed8', eau: '#dbeafe', eauTr: '#60a5fa', grain: '#e2e8f0', grainTr: '#475569' };
const fr = (v, d = 2) => v.toFixed(d).replace('.', ',');
const pct = (v, d = 2) => `${fr(v, d)} %`;
const NB = ' ';
const milliers = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const lecture = v => (v === null ? `hors échelle (> ${milliers(D.LIMITE)} mPa·s)` : `${milliers(v)} mPa·s`);
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const libelle = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, margin: '0 0 3px' };
const selectStyle = { width: '100%', minHeight: 42, padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${KIT.bord}`, fontSize: 15, background: 'white', color: KIT.txt };
const T = (x, y, s, o = {}) => <text key={`${x}-${y}-${s}`} x={x} y={y} fontSize={o.size ?? 13} fontWeight={o.gras ? 700 : 400} fill={o.fill ?? C.txt} textAnchor={o.anchor ?? 'middle'} fontFamily="inherit" {...(o.halo ? { stroke: '#f8fafc', strokeWidth: 3, paintOrder: 'stroke' } : {})}>{s}</text>;
const base = (w, h, label, children, max = 420) => <svg role="img" aria-label={label} viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', maxWidth: max, margin: '0 auto' }}>{children}</svg>;

// Valeurs du parcours (toutes calculées par le modèle)
const CACO3 = D.pigment('caco3'), TIO2 = D.pigment('tio2');
const SERIE_CA = D.courbe(CACO3), SERIE_TI = D.courbe(TIO2);
const FP_CA = D.flowPointSerie(SERIE_CA), FP_TI = D.flowPointSerie(SERIE_TI);
const lu = (serie, x) => serie.find(q => Math.abs(q.x - x) < 1e-9)?.eta ?? null;
const PREMIER_MES = SERIE_CA.find(q => q.eta !== null);
const ES_FP = D.extraitSecMax(CACO3, FP_CA.x), ES_0 = D.extraitSecMax(CACO3, 0);
export const NB_ETAPES_DEFLOC = 11;

// ---------- courbe de défloculation (échelle log en viscosité) ----------
const GX = { x0: 50, x1: 306, y0: 22, y1: 170 }, LOGMIN = 2, LOGMAX = Math.log10(30000);
const gx = (x, xmax) => GX.x0 + (x / xmax) * (GX.x1 - GX.x0);
const gy = v => GX.y1 - ((Math.log10(v) - LOGMIN) / (LOGMAX - LOGMIN)) * (GX.y1 - GX.y0);
export function SvgCourbeDefloc({ series, xCourant = null, fp = null, xmax = D.DOSE_MAX, titre = 'courbe de défloculation' }) {
  const desc = series.map(s => `${s.nom} : ${s.pts.filter(q => q.eta !== null).length} points mesurés`).join(' ; ');
  return base(320, 222, `${titre} : viscosité (échelle logarithmique) en fonction de la dose de dispersant sec, en pourcentage de la masse de pigment ; ${desc}`, <>
    <rect x={GX.x0} y={GX.y0} width={GX.x1 - GX.x0} height={8} fill="#fee2e2"/>
    {T((GX.x0 + GX.x1) / 2, GX.y0 + 7, 'hors échelle du viscosimètre', { size: 10.5, fill: C.rouge })}
    <line x1={GX.x0} y1={GX.y1} x2={GX.x1} y2={GX.y1} stroke={C.trait} strokeWidth="1.5"/><line x1={GX.x0} y1={GX.y0} x2={GX.x0} y2={GX.y1} stroke={C.trait} strokeWidth="1.5"/>
    {[100, 1000, 10000].map(v => <g key={v}><line x1={GX.x0} y1={gy(v)} x2={GX.x1} y2={gy(v)} stroke="#e2e8f0"/>{T(GX.x0 - 5, gy(v) + 4, milliers(v), { size: 12, anchor: 'end' })}</g>)}
    {Array.from({ length: Math.floor(xmax / (xmax > 1.6 ? 0.5 : 0.4) + 1e-9) + 1 }, (_, i) => i * (xmax > 1.6 ? 0.5 : 0.4)).map(t => <g key={t}><line x1={gx(t, xmax)} y1={GX.y1} x2={gx(t, xmax)} y2={GX.y1 + 4} stroke={C.trait}/>{T(gx(t, xmax), GX.y1 + 17, fr(t, 1), { size: 12 })}</g>)}
    {T((GX.x0 + GX.x1) / 2, 214, 'dispersant sec (% de la masse de pigment)', { size: 12, gras: true })}
    {T(4, 14, 'viscosité (mPa·s, échelle log)', { size: 12, gras: true, anchor: 'start' })}
    {fp && <g><line x1={gx(fp.x, xmax)} y1={GX.y0 + 10} x2={gx(fp.x, xmax)} y2={GX.y1} stroke={ORANGE_GUIDE} strokeWidth="2" strokeDasharray="5 4"/>{T(gx(fp.x, xmax), GX.y0 + 28, 'flow point', { size: 12, gras: true, fill: C.orange, halo: true })}</g>}
    {series.map(s => {
      const ok = s.pts.filter(q => q.eta !== null);
      return <g key={s.id}>
        {ok.length > 1 && <polyline points={ok.map(q => `${gx(q.x, xmax).toFixed(1)},${gy(q.eta).toFixed(1)}`).join(' ')} fill="none" stroke={s.couleur} strokeWidth="2.2"/>}
        {s.pts.map(q => q.eta === null
          ? <path key={q.x} d={`M${gx(q.x, xmax) - 4},${GX.y0 + 16} L${gx(q.x, xmax)},${GX.y0 + 10} L${gx(q.x, xmax) + 4},${GX.y0 + 16}`} fill="none" stroke={s.couleur} strokeWidth="2"/>
          : <circle key={q.x} cx={gx(q.x, xmax)} cy={gy(q.eta)} r="3.6" fill="white" stroke={s.couleur} strokeWidth="2"/>)}
      </g>;
    })}
    {xCourant !== null && <line x1={gx(xCourant, xmax)} y1={GX.y0 + 10} x2={gx(xCourant, xmax)} y2={GX.y1} stroke={C.gris} strokeWidth="1.2" strokeDasharray="2 3"/>}
    {series.length > 1 && series.map((s, i) => <g key={`l${s.id}`}><circle cx={GX.x1 - 92} cy={44 + i * 17} r="4" fill="white" stroke={s.couleur} strokeWidth="2"/>{T(GX.x1 - 84, 48 + i * 17, s.nom, { size: 12, anchor: 'start', fill: s.couleur, gras: true, halo: true })}</g>)}
  </>);
}

// ---------- le banc : coulis, viscosimètre, vue rapprochée des grains ----------
// grains : deux amas compacts (floculés) ou répartis dans la loupe (défloculés) ; on interpole selon le recouvrement θ
const H6 = [[0, 0], [18, 0], [9, 15.6], [-9, 15.6], [-18, 0], [-9, -15.6]];
const FLOC = [...H6.map(([x, y]) => [x - 20, y - 14]), ...H6.map(([x, y]) => [x + 22, y + 16])];
const DISP = [[-44, -26], [-14, -44], [18, -40], [46, -18], [-50, 8], [-20, -10], [12, -8], [42, 14], [-36, 36], [-6, 22], [22, 44], [52, 42]].map(([x, y]) => [x * 0.95, y * 0.95]);
const posGrain = (k, theta) => { const t = Math.min(1, Math.max(0, (theta - 0.4) / 0.5)); return [FLOC[k][0] + (DISP[k][0] - FLOC[k][0]) * t, FLOC[k][1] + (DISP[k][1] - FLOC[k][1]) * t]; };
const EXCES = 0.25;   // % de dispersant libre au-delà duquel on le dessine dans l'eau
export function SvgBancDefloc({ p, x, w = p.es }) {
  const { theta, c } = D.adsorption(p, x), v = D.viscosite(p, w, x), m = D.mesurable(v);
  const etat = theta < 0.55 ? 'grains floculés : l’eau est piégée dans les amas' : c > EXCES ? 'grains saturés : du dispersant reste libre dans l’eau' : 'grains séparés : l’eau circule entre eux';
  return base(320, 210, `banc de mesure : coulis de ${p.court} à ${fr(w * 100, 0)} % d’extrait sec avec ${pct(x)} de dispersant sec ; viscosimètre ${m ? `${Math.round(v)} mPa·s` : 'hors échelle'} ; ${etat}`, <>
    {/* viscosimètre Brookfield */}
    <rect x="20" y="8" width="96" height="40" rx="6" fill="#f1f5f9" stroke={C.trait} strokeWidth="2"/>
    <rect x="28" y="15" width="80" height="26" rx="4" fill="#0f172a"/>
    {T(68, 33, m ? `${milliers(D.arrondiLecture(v))} mPa·s` : 'hors échelle', { size: 12, gras: true, fill: m ? '#86efac' : '#fca5a5' })}
    <line x1="68" y1="48" x2="68" y2="132" stroke={C.trait} strokeWidth="3"/>
    <rect x="60" y="124" width="16" height="16" rx="3" fill={C.trait}/>
    {/* bécher de coulis */}
    <path d="M24 82 L24 176 Q24 186 34 186 L102 186 Q112 186 112 176 L112 82" fill="none" stroke={C.trait} strokeWidth="2.5"/>
    <rect x="26" y="96" width="84" height="88" rx="4" fill={m ? '#f8fafc' : '#e2e8f0'} stroke="none"/>
    {T(68, 164, `${p.court} ${fr(w * 100, 0)} %`, { size: 12, gras: true, fill: C.gris })}
    {T(68, 202, `${pct(x)} de dispersant`, { size: 12, gras: true, fill: C.violet })}
    {/* loupe */}
    <line x1="112" y1="132" x2="170" y2="104" stroke={C.gris} strokeDasharray="4 3"/>
    <circle cx="238" cy="96" r="74" fill={C.eau} stroke={C.eauTr} strokeWidth="2.5"/>
    <g transform="translate(238 92)">
      {theta < 0.55 && [[-20, -14], [22, 16]].map(([ax, ay], i) => <circle key={i} cx={ax} cy={ay} r={30} fill="#60a5fa" opacity="0.35" stroke={C.bleu} strokeDasharray="3 3"/>)}
      {FLOC.map((_, k) => { const [gx0, gy0] = posGrain(k, theta); return <g key={k} style={{ transition: 'transform .5s ease-out', transform: `translate(${gx0}px, ${gy0}px)` }}>
        {Array.from({ length: Math.round(theta * 5) }, (_, j) => { const a = (j / 5) * 2 * Math.PI + k; return <path key={j} d={`M${Math.cos(a) * 9},${Math.sin(a) * 9} q${Math.cos(a + 0.8) * 4},${Math.sin(a + 0.8) * 4} ${Math.cos(a) * 7},${Math.sin(a) * 7}`} fill="none" stroke={C.violet} strokeWidth="1.8"/>; })}
        <circle r="9" fill={C.grain} stroke={C.grainTr} strokeWidth="1.8"/></g>; })}
      {Array.from({ length: Math.max(0, Math.min(6, Math.round((c - EXCES) * 12))) }, (_, j) => { const [fx, fy] = [[-46, -40], [44, -38], [-50, 40], [48, 44], [0, -54], [2, 54]][j]; return <path key={`f${j}`} d={`M${fx - 6},${fy} q3,-6 6,0 q3,6 6,0`} fill="none" stroke={C.violet} strokeWidth="2"/>; })}
    </g>
    {T(238, 188, theta < 0.55 ? 'amas : eau piégée' : c > EXCES ? 'dispersant libre en excès' : 'grains séparés', { size: 12.5, gras: true, fill: theta < 0.55 ? C.rouge : c > EXCES ? C.orange : C.vert })}
  </>, 400);
}

// ---------- viscosité en fonction de l'extrait sec ----------
const EX = { x0: 50, x1: 306, y0: 22, y1: 170 }, WMIN = 0.50, WMAX = 0.80;
const ex = w => EX.x0 + ((w - WMIN) / (WMAX - WMIN)) * (EX.x1 - EX.x0);
const gyE = v => EX.y1 - ((Math.log10(Math.max(10, v)) - 1) / (LOGMAX - 1)) * (EX.y1 - EX.y0);
// dose w (bissection) à laquelle la courbe atteint la viscosité v
const wPour = (p, dose, v) => { let lo = 0.2, hi = 0.95; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (D.viscosite(p, m, dose) <= v) lo = m; else hi = m; } return lo; };
export function SvgExtraitSec({ p, x, w }) {
  const trace = dose => { const L = []; for (let k = 0; k <= 160; k++) { const ww = WMIN + (k / 160) * (WMAX - WMIN), v = D.viscosite(p, ww, dose); if (!D.mesurable(v)) break; L.push(`${ex(ww).toFixed(1)},${gyE(v).toFixed(1)}`); } return L.join(' '); };
  const v = D.viscosite(p, w, x);
  const w0s = wPour(p, 0, 300), wx = wPour(p, x, 4000);
  return base(320, 222, `viscosité du coulis de ${p.court} en fonction de l’extrait sec, sans dispersant et avec ${pct(x)} de dispersant ; ligne de ${milliers(D.ETA_POMPE)} mPa·s ; point courant à ${fr(w * 100, 1)} %`, <>
    <rect x={EX.x0} y={EX.y0} width={EX.x1 - EX.x0} height={8} fill="#fee2e2"/>
    <line x1={EX.x0} y1={EX.y1} x2={EX.x1} y2={EX.y1} stroke={C.trait} strokeWidth="1.5"/><line x1={EX.x0} y1={EX.y0} x2={EX.x0} y2={EX.y1} stroke={C.trait} strokeWidth="1.5"/>
    {[10, 100, 1000, 10000].map(t => <g key={t}><line x1={EX.x0} y1={gyE(t)} x2={EX.x1} y2={gyE(t)} stroke={t === D.ETA_POMPE ? C.rouge : '#e2e8f0'} strokeDasharray={t === D.ETA_POMPE ? '6 4' : undefined}/>{T(EX.x0 - 5, gyE(t) + 4, milliers(t), { size: 12, anchor: 'end' })}</g>)}
    <line x1="198" y1="10" x2="216" y2="10" stroke={C.rouge} strokeDasharray="4 3" strokeWidth="1.5"/>{T(316, 14, 'limite de pompage', { size: 11.5, anchor: 'end', fill: C.rouge })}
    {[0.5, 0.6, 0.7, 0.8].map(t => <g key={t}><line x1={ex(t)} y1={EX.y1} x2={ex(t)} y2={EX.y1 + 4} stroke={C.trait}/>{T(ex(t), EX.y1 + 17, `${Math.round(t * 100)}`, { size: 12 })}</g>)}
    {T((EX.x0 + EX.x1) / 2, 214, 'extrait sec du coulis (%)', { size: 12, gras: true })}
    {T(4, 14, 'viscosité (mPa·s, log)', { size: 12, gras: true, anchor: 'start' })}
    <polyline points={trace(0)} fill="none" stroke={C.gris} strokeWidth="2.4" strokeDasharray="6 4"/>
    <polyline points={trace(x)} fill="none" stroke={C.violet} strokeWidth="3"/>
    {T(ex(w0s) + 8, gyE(300) + 4, 'sans dispersant', { size: 12, gras: true, fill: C.gris, anchor: 'start', halo: true })}
    {T(ex(wx) - 6, gyE(4000) + 4, `avec ${pct(x)}`, { size: 12, gras: true, fill: C.violet, anchor: 'end', halo: true })}
    {D.mesurable(v) && <circle cx={ex(w)} cy={gyE(v)} r="6" fill="white" stroke="#0f172a" strokeWidth="3" style={{ transition: 'cx .3s, cy .3s' }}/>}
  </>);
}

// ---------- cartes « À retenir » (viewBox 300 de large) ----------
const carte = (h, label, children) => base(300, h, label, children, 320);
export function FCarteDefloc() {
  const pts = 'M28,22 C40,26 52,112 80,126 C100,134 120,136 160,136 C200,136 232,130 276,112';
  return carte(176, 'courbe de défloculation schématique : la viscosité chute quand le dispersant défloccule les grains, passe par un minimum appelé flow point, qui donne la dosologie optimale, puis forme un palier et parfois remonte en surdosage', <>
    <line x1="22" y1="150" x2="286" y2="150" stroke={C.trait} strokeWidth="1.5"/><line x1="22" y1="14" x2="22" y2="150" stroke={C.trait} strokeWidth="1.5"/>
    <path d={pts} fill="none" stroke={C.violet} strokeWidth="3.2"/>
    <line x1="160" y1="38" x2="160" y2="150" stroke={C.orange} strokeWidth="2" strokeDasharray="5 4"/>
    {T(160, 30, 'flow point = dosologie optimale', { size: 12.5, gras: true, fill: C.orange })}
    {T(62, 84, 'défloculation', { size: 12.5, gras: true, fill: C.bleu, anchor: 'start' })}
    {T(284, 96, 'palier, puis parfois', { size: 11.5, fill: C.gris, anchor: 'end' })}{T(284, 111, 'remontée (surdosage)', { size: 11.5, fill: C.gris, anchor: 'end' })}
    {T(150, 168, 'dose de dispersant sec (% du pigment)', { size: 12, gras: true })}
    {T(26, 12, 'viscosité', { size: 12, gras: true, anchor: 'start' })}
  </>);
}
export function FCarteCote() {
  return carte(176, 'choisir la dose de production : sous le flow point la courbe est raide, la viscosité grimpe vite si on manque de dispersant ; au-dessus elle est plate : on vise un peu au-dessus du flow point', <>
    <line x1="22" y1="150" x2="286" y2="150" stroke={C.trait} strokeWidth="1.5"/><line x1="22" y1="14" x2="22" y2="150" stroke={C.trait} strokeWidth="1.5"/>
    <rect x="132" y="20" width="44" height="130" fill="#dcfce7"/>
    <path d="M30,20 C44,30 56,108 76,122 C92,132 110,134 150,134 C190,134 220,130 274,116" fill="none" stroke={C.violet} strokeWidth="3.2"/>
    <line x1="132" y1="20" x2="132" y2="150" stroke={C.orange} strokeWidth="2" strokeDasharray="5 4"/>
    {T(154, 40, 'dose', { size: 12.5, gras: true, fill: C.vert })}{T(154, 56, 'visée', { size: 12.5, gras: true, fill: C.vert })}
    {T(56, 62, 'raide :', { size: 12, gras: true, fill: C.rouge, anchor: 'start' })}{T(56, 78, 'à éviter', { size: 12, fill: C.rouge, anchor: 'start' })}
    {T(232, 102, 'plat : sans risque', { size: 12, gras: true, fill: C.vert })}
    {T(132, 168, 'flow point', { size: 12, gras: true, fill: C.orange })}
  </>);
}
export function FCarteExtraitSec() {
  return carte(176, 'viscosité en fonction de l’extrait sec : sans dispersant la viscosité explose tôt ; défloculé, le coulis reste fluide jusqu’à un extrait sec bien plus élevé', <>
    <line x1="22" y1="150" x2="286" y2="150" stroke={C.trait} strokeWidth="1.5"/><line x1="22" y1="14" x2="22" y2="150" stroke={C.trait} strokeWidth="1.5"/>
    <line x1="22" y1="84" x2="286" y2="84" stroke={C.rouge} strokeDasharray="6 4"/>
    {T(284, 77, 'limite de', { size: 11.5, anchor: 'end', fill: C.rouge })}{T(284, 99, 'pompage', { size: 11.5, anchor: 'end', fill: C.rouge })}
    <path d="M30,140 C80,138 100,128 118,60 L124,16" fill="none" stroke={C.gris} strokeWidth="3" strokeDasharray="6 4"/>
    <path d="M30,146 C120,144 170,136 204,96 C214,80 220,50 226,16" fill="none" stroke={C.violet} strokeWidth="3.2"/>
    {T(104, 34, 'sans', { size: 12, gras: true, fill: C.gris, anchor: 'end' })}{T(104, 50, 'dispersant', { size: 12, gras: true, fill: C.gris, anchor: 'end' })}
    {T(234, 34, 'au flow', { size: 12, gras: true, fill: C.violet, anchor: 'start' })}{T(234, 50, 'point', { size: 12, gras: true, fill: C.violet, anchor: 'start' })}
    <path d="M118 84 L204 84" stroke={C.vert} strokeWidth="3"/><polygon points="212,84 202,79 202,89" fill={C.vert}/>
    {T(150, 104, '+ de solide', { size: 12.5, gras: true, fill: C.vert })}
    {T(150, 168, 'extrait sec du coulis', { size: 12, gras: true })}
  </>);
}
export function FCarteMethode() {
  const L = [['1', 'Coulis très concentré (pas encore fluide)'], ['2', 'Ajouts successifs de dispersant'], ['3', 'Viscosité à bas gradient après chaque ajout'], ['4', 'Minimum = flow point = dose optimale']];
  return carte(178, 'méthode : coulis très concentré, ajouts successifs de dispersant, mesure de la viscosité à bas gradient après chaque ajout, le minimum est le flow point ; une courbe par pigment et par dispersant', <>
    {L.map(([n, s], i) => <g key={n}><circle cx="18" cy={20 + i * 36} r="13" fill={C.violet}/>{T(18, 25 + i * 36, n, { size: 13, gras: true, fill: 'white' })}{T(38, 25 + i * 36, s, { size: 13, anchor: 'start' })}</g>)}
    {T(150, 168, 'une courbe par pigment et par dispersant', { size: 12.5, gras: true, fill: C.orange })}
  </>);
}

// ---------- tableau des mesures ----------
export function TableMesures({ series }) {
  // les premières doses, hors échelle pour toutes les séries, sont regroupées en une seule ligne
  const n = series[0].pts.length, horsTous = i => series.every(s => !s.pts[i] || s.pts[i].eta === null);
  let k = 0; while (k + 1 < n && horsTous(k) && horsTous(k + 1)) k++;
  const lignes = [[0, k], ...Array.from({ length: n - k - 1 }, (_, i) => [k + 1 + i, k + 1 + i])];
  return <div style={{ overflow: 'auto', maxHeight: 260, marginTop: 6, border: `1px solid ${KIT.bord}`, borderRadius: 8, background: 'white' }}>
    <table style={{ borderCollapse: 'collapse', fontSize: 13, color: KIT.txt, minWidth: '100%' }}>
      <thead><tr><th style={{ textAlign: 'left', padding: '3px 6px', borderBottom: `1px solid ${KIT.bord}` }}>Dispersant (%)</th>
        {series.map(s => <th key={s.id} style={{ textAlign: 'right', padding: '3px 6px', borderBottom: `1px solid ${KIT.bord}`, color: s.couleur }}>{s.nom} (mPa·s)</th>)}</tr></thead>
      <tbody>{lignes.map(([a, b]) => <tr key={a}><td style={{ padding: '2px 6px' }}>{a === b ? fr(series[0].pts[a].x, 2) : `${fr(series[0].pts[a].x, 2)} à ${fr(series[0].pts[b].x, 2)}`}</td>
        {series.map(s => <td key={s.id} style={{ textAlign: 'right', padding: '2px 6px', fontVariantNumeric: 'tabular-nums' }}>{s.pts[a] ? (s.pts[a].eta === null ? 'hors échelle' : milliers(s.pts[a].eta)) : ''}</td>)}</tr>)}</tbody>
    </table></div>;
}

// ---------- série d'ajouts (bouton + série automatique) ----------
function useSerie(nMax) {
  const [n, setN] = useState(0), [autoBrut, setAuto] = useState(false), t = useRef(0);
  const auto = autoBrut && n < nMax;   // la série s'arrête d'elle-même à la dernière dose
  useEffect(() => {
    if (!auto) return undefined;
    t.current = setTimeout(() => setN(k => Math.min(nMax, k + 1)), 220);
    return () => clearTimeout(t.current);
  }, [auto, n, nMax]);
  return { n, setN, auto, setAuto };
}

// ====================================================
//  PARCOURS 2 : LA COURBE DE DÉFLOCULATION
// ====================================================
export function ParcoursDefloc({ guide, setGuide, fin }) {
  const NMAX = SERIE_CA.length - 1;
  const sCa = useSerie(NMAX), sTi = useSerie(NMAX);
  const [w, setW] = useState(0.6);
  const e = Math.min(guide.etape, NB_ETAPES_DEFLOC - 1);
  const ID = ['pate', 'serie', 'chute', 'lire-fp', 'surdose', 'cote', 'es-action', 'es-q', 'tio2-action', 'tio2-q', 'bilan'];
  const id = ID[e];
  // Séries affichées : complètes une fois l'étape d'action franchie (reprise sur un autre appareil)
  const nCa = e >= 2 ? NMAX : e === 1 ? sCa.n : 0;
  const nTi = e >= 9 ? NMAX : e === 8 ? sTi.n : 0;
  const ptsCa = SERIE_CA.slice(0, nCa + 1), ptsTi = SERIE_TI.slice(0, nTi + 1);
  const xCa = SERIE_CA[nCa].x, xTi = SERIE_TI[nTi].x;
  const etaW = D.viscosite(CACO3, w, FP_CA.x);
  const sousFP = SERIE_CA.find(q => Math.abs(q.x - (FP_CA.x - 0.2)) < 1e-9), surFP = SERIE_CA.find(q => Math.abs(q.x - (FP_CA.x + 0.2)) < 1e-9);

  const mk = (pos, bonne, ...autres) => ({ ordreFixe: true, bonne: pos, options: [...autres.slice(0, pos), bonne, ...autres.slice(pos)] });
  const etapes = [
    { titre: 'Un coulis qui ne coule pas',
      texte: <>Les fabricants livrent souvent les charges en <strong>coulis</strong> (« slurry ») : une suspension très concentrée, ici du <strong>carbonate de calcium</strong> à <strong>{fr(CACO3.es * 100, 0)} % d’extrait sec</strong> (la masse de solide représente {fr(CACO3.es * 100, 0)} % de la masse du coulis). Sans dispersant, ce n’est pas un liquide : le viscosimètre Brookfield (10 tr/min, bas gradient de vitesse) affiche « hors échelle ». Observez la loupe.</>,
      tache: { type: 'qcm', q: 'Pourquoi ce coulis ne coule-t-il pas, alors qu’il contient encore 30 % d’eau ?', ...mk(1, 'Les grains floculés emprisonnent l’eau dans leurs amas',
        'Le carbonate de calcium se dissout et sature toute l’eau',
        'Il manque un agent mouillant pour que l’eau touche la poudre',
        'Le viscosimètre ne mesure que des liquides sans aucun grain'),
        indice: 'Regardez la loupe : où se trouve l’eau ?',
        expl: 'Sans dispersant, les grains s’attirent (forces de van der Waals) et forment des amas lâches qui emprisonnent une partie de l’eau. Cette eau ne sert plus à faire glisser les grains les uns sur les autres : il n’en reste pas assez pour que le coulis coule. Le carbonate de calcium, hydrophile, est pourtant bien mouillé par l’eau.' } },
    { titre: 'Tracer la courbe de défloculation',
      texte: <>On ajoute un dispersant (un polyacrylate de sodium) par petites quantités, et on mesure la viscosité après chaque ajout. La dose s’exprime en <strong>dispersant sec</strong> (sa matière active) en % de la <strong>masse de pigment sec</strong> (« sec sur sec »). Ajoutez le dispersant par pas de 0,05 % jusqu’à au moins 1,00 %. Le bouton « Série automatique » fait les ajouts à votre place.</>,
      tache: { type: 'action', ok: sCa.n >= Math.round(1 / D.PAS), consigne: 'Mesurer la viscosité jusqu’à 1,00 % de dispersant sec' } },
    { titre: 'La viscosité s’effondre',
      texte: <>Jusqu’à {fr(PREMIER_MES.x - D.PAS, 2)} %, le coulis reste hors échelle. À {fr(PREMIER_MES.x, 2)} %, on lit {lecture(PREMIER_MES.eta)}, puis la viscosité chute très vite (l’échelle des viscosités est logarithmique : chaque graduation est 10 fois plus grande que la précédente). La loupe montre maintenant les grains à {fr(FP_CA.x - 0.1, 2)} % de dispersant sec.</>,
      tache: { type: 'qcm', q: `Pourquoi la viscosité chute-t-elle si fortement entre ${fr(PREMIER_MES.x, 2)} et ${fr(FP_CA.x - 0.1, 2)} % ?`, ...mk(3, 'Il s’adsorbe sur les grains, qui libèrent l’eau des amas',
        'Le dispersant dilue le coulis en y apportant beaucoup d’eau',
        'Le dispersant dissout peu à peu une partie des grains',
        'Le coulis chauffe à chaque ajout et devient plus fluide'),
        indice: 'Moins de 1 % de dispersant ne peut pas diluer le coulis : que fait-il aux grains ?',
        expl: 'Le dispersant s’adsorbe sur les grains et les fait se repousser : les amas se défont (défloculation) et l’eau qu’ils piégeaient redevient libre de circuler. Les doses (moins de 1 % de la masse de pigment) sont bien trop faibles pour diluer le coulis.' } },
    { titre: 'Lire la dosologie optimale',
      retenirTitre: 'La courbe de défloculation', retenir: <>
        <FCarteDefloc/>
        <ul style={puces}>
          <li>Le dispersant défloccule les grains : la viscosité du coulis chute.</li>
          <li>Le <strong>minimum</strong> de la courbe est le <strong>flow point</strong> : il donne la <strong>dosologie optimale</strong> du dispersant.</li>
        </ul></>,
      texte: <>Le minimum de la courbe de défloculation s’appelle le <strong>flow point</strong> : c’est la <strong>dosologie optimale</strong> du dispersant. Lisez-la dans le tableau des mesures.</>,
      tache: { type: 'num', q: 'Dosologie optimale (flow point)', unite: '% de dispersant sec', vrai: FP_CA.x, tol: 0.08, cs: 2, affiche: v => fr(v, 2),
        calcul: () => [`Plus petite viscosité du tableau : ${lecture(FP_CA.eta)}, pour ${fr(FP_CA.x, 2)} % de dispersant sec.`, `Ses voisines : ${lecture(lu(SERIE_CA, FP_CA.x - D.PAS))} (${fr(FP_CA.x - D.PAS, 2)} %) et ${lecture(lu(SERIE_CA, FP_CA.x + D.PAS))} (${fr(FP_CA.x + D.PAS, 2)} %) : le fond de la courbe est presque plat ; une réponse à 0,05 % près est acceptée.`],
        pieges: [[PREMIER_MES.x, 'C’est la première dose mesurable : la viscosité y est encore très forte. Cherchez le minimum.'], [1.2, 'Plus de dispersant n’est pas mieux : cherchez la plus petite viscosité, pas la plus forte dose.']],
        indice: 'Repérez la plus petite valeur de la colonne des viscosités et lisez la dose correspondante.',
        expl: `Le flow point est à ${fr(FP_CA.x, 2)} % de dispersant sec (${lecture(FP_CA.eta)}).` } },
    { titre: 'Au-delà du flow point',
      texte: <>Au-delà de {fr(FP_CA.x, 2)} %, la viscosité forme un <strong>palier</strong> puis <strong>remonte</strong> un peu : {lecture(lu(SERIE_CA, 1.2))} à 1,20 %, contre {lecture(FP_CA.eta)} au flow point. Regardez la loupe à 1,20 %.</>,
      tache: { type: 'qcm', q: 'Pourquoi la viscosité ne baisse-t-elle plus, et remonte-t-elle même un peu ?', ...mk(0, 'Le dispersant en excès reste libre dans l’eau',
        'Les grains saturés se recollent tous les uns aux autres',
        'Le dispersant en trop finit par dissoudre les grains',
        'Le viscosimètre sature au-delà d’une certaine dose'),
        indice: 'Quand la surface de tous les grains est recouverte, où va le dispersant ajouté ?',
        expl: 'Au flow point, la surface des grains est presque saturée : le dispersant ajouté ensuite ne trouve plus de place et reste libre dans l’eau. Il ne défloccule plus rien (palier) ; ce polymère libre épaissit un peu l’eau et peut rapprocher les grains : la viscosité remonte. L’excès coûte cher et peut rendre le film de peinture sensible à l’eau.' } },
    { titre: 'Quelle dose pour la production ?',
      texte: <>D’un lot de carbonate de calcium à l’autre, la surface des grains change un peu, donc le flow point aussi. Comparez la courbe de part et d’autre du flow point : à {fr(sousFP.x, 2)} % (0,20 % de moins), on lit {lecture(sousFP.eta)} ; à {fr(surFP.x, 2)} % (0,20 % de plus), {lecture(surFP.eta)}.</>,
      tache: { type: 'qcm', q: 'Quelle dose de dispersant choisir pour la production ?', ...mk(2, 'Un peu au-dessus du flow point, côté palier',
        'Un peu en dessous du flow point, pour économiser du produit',
        'Le double du flow point, pour ne jamais en manquer',
        'Exactement le flow point, sans aucune marge possible'),
        indice: 'De quel côté du flow point une petite erreur de dose change-t-elle beaucoup la viscosité ?',
        expl: `En dessous du flow point, la courbe est raide : un léger manque de dispersant fait vite grimper la viscosité (${lecture(sousFP.eta)} à ${fr(sousFP.x, 2)} %). Au-dessus, elle est plate (${lecture(surFP.eta)} à ${fr(surFP.x, 2)} %). Une petite marge au-dessus du flow point protège des variations de lot. Le double serait du gaspillage et ferait remonter la viscosité.` } },
    { titre: 'Un coulis plus concentré',
      retenirTitre: 'Doser du bon côté', retenir: <>
        <FCarteCote/>
        <ul style={puces}>
          <li>Sous le flow point, la courbe est <strong>raide</strong> : un manque de dispersant fait vite grimper la viscosité.</li>
          <li>On vise donc <strong>un peu au-dessus</strong> du flow point, côté palier, sans aller jusqu’au surdosage.</li>
        </ul></>,
      texte: <>Avec le dispersant à {fr(FP_CA.x, 2)} %, un coulis de carbonate de calcium se pompe facilement tant que sa viscosité reste sous {milliers(D.ETA_POMPE)} mPa·s (limite choisie pour l’exemple). La courbe grise en tirets est celle du coulis sans dispersant. Augmentez l’extrait sec jusqu’à la limite de pompage.</>,
      tache: { type: 'action', ok: w >= 0.72 - 1e-9 && etaW <= D.ETA_POMPE, consigne: `Atteindre au moins 72 % d’extrait sec en restant sous ${milliers(D.ETA_POMPE)} mPa·s` } },
    { titre: 'Pourquoi concentrer ?',
      texte: <>Défloculé, le coulis reste pompable jusqu’à environ <strong>{fr(ES_FP * 100, 0)} %</strong> d’extrait sec ; sans dispersant, il ne l’est que jusqu’à environ <strong>{fr(ES_0 * 100, 0)} %</strong>.</>,
      tache: { type: 'qcm', q: 'Quel est l’intérêt de livrer un coulis plus concentré ?', ...mk(1, 'Moins d’eau à transporter pour la même charge',
        'Le dispersant remplace une partie de la charge',
        'Le coulis concentré n’a plus besoin d’être agité',
        'Le coulis sèche ensuite plus vite dans la cuve'),
        indice: 'Que contient un coulis, à part la charge ?',
        expl: 'Un coulis concentré transporte plus de charge et moins d’eau : moins de camions, et plus de liberté au formulateur, qui ajoute l’eau dont sa peinture a besoin. C’est l’un des rôles du dispersant : garder une suspension fluide à fort extrait sec.' } },
    { titre: 'Et avec un autre pigment ?',
      retenirTitre: 'Plus de solide, même fluidité', retenir: <>
        <FCarteExtraitSec/>
        <ul style={puces}>
          <li>Défloculés, les grains libèrent l’eau des amas : à fluidité égale, on peut mettre <strong>beaucoup plus de solide</strong>.</li>
        </ul></>,
      texte: <>Le formulateur veut aussi un coulis de <strong>dioxyde de titane</strong> (pigment blanc) à {fr(TIO2.es * 100, 0)} % d’extrait sec, avec le même dispersant. Tracez sa courbe de défloculation jusqu’à au moins 1,00 % : elle s’ajoute à celle du carbonate de calcium.</>,
      tache: { type: 'action', ok: sTi.n >= Math.round(1 / D.PAS), consigne: 'Mesurer la viscosité du coulis de TiO₂ jusqu’à 1,00 % de dispersant sec' } },
    { titre: 'Le flow point du TiO₂',
      texte: <>Les deux courbes ont la même allure, mais pas au même endroit. Le flow point du carbonate de calcium était à {fr(FP_CA.x, 2)} %. Lisez celui du TiO₂ dans le tableau.</>,
      tache: { type: 'num', q: 'Flow point du coulis de TiO₂', unite: '% de dispersant sec', vrai: FP_TI.x, tol: 0.17, cs: 2, affiche: v => fr(v, 2),
        calcul: () => [`Plus petite viscosité de la colonne TiO₂ : ${lecture(FP_TI.eta)}, pour ${fr(FP_TI.x, 2)} % de dispersant sec.`, 'Une réponse à 0,05 % près est acceptée (fond de courbe presque plat).'],
        pieges: [[FP_CA.x, 'C’est le flow point du carbonate de calcium : lisez la colonne du TiO₂.']],
        indice: 'Même méthode qu’avec le carbonate : la plus petite valeur de la colonne TiO₂.',
        expl: `Flow point du TiO₂ : ${fr(FP_TI.x, 2)} %, contre ${fr(FP_CA.x, 2)} % pour le carbonate de calcium. La dose dépend du pigment (surface à recouvrir, chimie de surface) et du dispersant : il faut tracer la courbe pour chaque couple pigment-dispersant.` } },
    { titre: 'Le bilan',
      retenirTitre: 'Évaluer la dosologie d’un dispersant', retenir: <>
        <FCarteMethode/>
        <ul style={puces}>
          <li>On mesure à <strong>bas gradient</strong> un coulis très concentré, après chaque ajout de dispersant.</li>
          <li>Le minimum (<strong>flow point</strong>) donne la dosologie optimale ; en production, on vise un peu au-dessus.</li>
        </ul></>,
      texte: <>Vous savez tracer une courbe de défloculation, y lire le flow point (la dosologie optimale), expliquer le palier et la remontée par le dispersant libre, choisir une dose de production et relier la défloculation à l’extrait sec d’un coulis. En exploration, vous pouvez tracer la courbe d’autres pigments et changer l’extrait sec.</> },
  ];

  // ---------- scène de l'étape ----------
  const serieCa = { id: 'caco3', nom: 'CaCO₃ 70 %', couleur: CACO3.couleur, pts: ptsCa };
  const serieTi = { id: 'tio2', nom: 'TiO₂ 75 %', couleur: TIO2.couleur, pts: ptsTi };
  const series = e >= 8 ? [serieCa, serieTi] : [serieCa];
  const enTi = e === 8 || e === 9;
  // dose montrée dans la loupe : jamais le flow point avant l'étape qui le fait lire
  const xBanc = e === 0 ? 0 : e === 1 ? xCa : e <= 3 ? Math.round((FP_CA.x - 0.1) * 100) / 100 : e === 4 ? 1.2 : e === 8 || e === 9 ? xTi : FP_CA.x;
  const cadre = actif => actif ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};
  const sceneES = id === 'es-action' || id === 'es-q';
  const boutonsSerie = s => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button type="button" onClick={() => s.setN(k => Math.min(NMAX, k + 1))} disabled={s.n >= NMAX || s.auto} style={styleBouton(true, '#7c3aed')}>+ 0,05 % et mesurer</button>
    <button type="button" onClick={() => s.setAuto(true)} disabled={s.n >= NMAX || s.auto} style={styleBouton(false)}><Pic n="play"/>Série automatique</button>
    <button type="button" onClick={() => { s.setAuto(false); s.setN(0); }} style={stylePetitBouton(false)}><Pic n="refresh"/>Recommencer</button>
  </div>;
  const nCourant = enTi ? nTi : nCa, serieCour = enTi ? SERIE_TI : SERIE_CA;
  const mesureCour = serieCour[nCourant];

  return <div className="dd-grille">
    <div className="dd-carte"><CarteParcours etapes={etapes} etat={guide} setEtat={setGuide} fin={fin}/></div>
    <div className="dd-main">
      <div style={{ ...styleBoite, ...cadre(e <= 2 || id === 'surdose' || enTi) }}>
        {sceneES ? <SvgExtraitSec p={CACO3} x={FP_CA.x} w={w}/> : <SvgBancDefloc p={enTi ? TIO2 : CACO3} x={xBanc}/>}
        {id === 'serie' && boutonsSerie(sCa)}
        {id === 'tio2-action' && boutonsSerie(sTi)}
        {id === 'es-action' && <div style={{ marginTop: 8, ...cadre(true) }}>
          <label htmlFor="dd-w" style={libelle}>Extrait sec du coulis : {fr(w * 100, 1)} %</label>
          <input id="dd-w" type="range" min="0.5" max="0.8" step="0.005" value={w} onChange={ev => setW(parseFloat(ev.target.value))} aria-label="Extrait sec du coulis" style={{ width: '100%', accentColor: '#7c3aed' }}/>
          <div style={{ fontSize: 13, color: KIT.txt2 }}>Viscosité : {D.mesurable(etaW) ? `${milliers(D.arrondiLecture(etaW))} mPa·s` : 'hors échelle'} ({fr(FP_CA.x, 2)} % de dispersant sec).</div>
        </div>}
      </div>
      {e >= 1 && !sceneES && <div style={{ ...styleBoite, ...cadre(id === 'lire-fp' || id === 'tio2-q' || id === 'cote') }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Courbe de défloculation (Brookfield, 10 tr/min)</div>
        <SvgCourbeDefloc series={series} xCourant={e === 1 || e === 8 ? (enTi ? xTi : xCa) : null} fp={e >= 4 && e <= 7 ? FP_CA : null}/>
        {(e === 1 || e === 8) && <LigneMesure nom={`Dernière mesure (${fr(mesureCour.x, 2)} % de dispersant sec)`} valeur={lecture(mesureCour.eta)} couleur={enTi ? TIO2.couleur : CACO3.couleur}/>}
        {e >= 2 && <><div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginTop: 8 }}>Tableau des mesures</div><TableMesures series={series}/></>}
      </div>}
    </div>
  </div>;
}

// ====================================================
//  EXPLORATION : volet « Courbe de défloculation »
// ====================================================
export function VoletDefloc() {
  const [pid, setPid] = useState('caco3'), [w, setW] = useState(0.70), [x, setX] = useState(0.4);
  const p = D.pigment(pid);
  const serie = D.courbe(p, w);
  const fp = D.flowPointSerie(serie);
  const v = D.viscosite(p, w, x);
  const changerPig = id => { setPid(id); setW(D.pigment(id).es); };
  return <div className="di-ex">
    <div style={styleBoite}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Courbe de défloculation (Brookfield, 10 tr/min)</div>
      <div className="di-duo">
        <SvgCourbeDefloc series={[{ id: p.id, nom: p.court, couleur: p.couleur, pts: serie }]} xCourant={x} fp={fp}/>
        <SvgBancDefloc p={p} x={x} w={w}/>
      </div>
    </div>
    <div className="di-reg"><div style={styleBoite}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Réglages</div>
      <label htmlFor="dd-p" style={libelle}>Pigment ou charge du coulis</label>
      <select id="dd-p" value={pid} onChange={ev => changerPig(ev.target.value)} style={selectStyle}>{D.PIGMENTS.map(q => <option key={q.id} value={q.id}>{q.nom}</option>)}</select>
      <label htmlFor="dd-xw" style={{ ...libelle, marginTop: 10 }}>Extrait sec : {fr(w * 100, 1)} %</label>
      <input id="dd-xw" type="range" min="0.45" max="0.8" step="0.005" value={w} onChange={ev => setW(parseFloat(ev.target.value))} aria-label="Extrait sec" style={{ width: '100%', accentColor: '#7c3aed' }}/>
      <div style={{ fontSize: 13, color: KIT.txt2 }}>Plus le coulis est concentré, plus la courbe monte.</div>
      <label htmlFor="dd-xx" style={{ ...libelle, marginTop: 10 }}>Dispersant sec : {pct(x)} de la masse de pigment</label>
      <input id="dd-xx" type="range" min="0" max={D.DOSE_MAX} step={D.PAS} value={x} onChange={ev => setX(parseFloat(ev.target.value))} aria-label="Dispersant sec" style={{ width: '100%', accentColor: '#7c3aed' }}/>
      <div style={{ fontSize: 13, color: KIT.txt2 }}>La ligne grise de la courbe et la loupe suivent cette dose.</div>
    </div></div>
    <div style={styleBoite}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Mesures</div>
      <LigneMesure nom="Viscosité à cette dose" valeur={D.mesurable(v) ? `${milliers(D.arrondiLecture(v))} mPa·s` : 'hors échelle'} couleur={p.couleur}/>
      <LigneMesure nom="Flow point (minimum de la courbe)" valeur={fp ? `${pct(fp.x)} (${milliers(fp.eta)} mPa·s)` : 'aucun point mesurable : coulis trop concentré'} couleur={C.orange}/>
      <LigneMesure nom={`Extrait sec maximal sous ${milliers(D.ETA_POMPE)} mPa·s à cette dose`} valeur={`${fr(D.extraitSecMax(p, x) * 100, 1)} %`}/>
    </div>
  </div>;
}

// ====================================================
//  DÉFI : lire le flow point d'une courbe mesurée
// ====================================================
export function EnonceDefiDefloc({ d }) {
  const serie = { id: 'defi', nom: d.p.court, couleur: d.p.couleur, pts: d.pts };
  const xmax = d.pts[d.pts.length - 1].x;
  return <>
    <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6, marginBottom: 6 }}>Le laboratoire a tracé la courbe de défloculation d’un nouveau lot de {d.p.nom} (lot {d.lot}), en coulis à {fr(d.p.es * 100, 0)} % d’extrait sec, au viscosimètre Brookfield (10 tr/min). Évaluez la dosologie optimale du dispersant (flow point), en % de dispersant sec sur pigment sec.</div>
    <SvgCourbeDefloc series={[serie]} xmax={xmax}/>
    <TableMesures series={[serie]}/>
  </>;
}
