/* eslint-disable react-refresh/only-export-components */
import * as M from "./loiVitesseModele";
import { FormuleSvg } from "../svgFrac";

// ====================================================
//  Schémas de la simulation 376 (loi de vitesse, ordres 0 et 1) : béchers animés, graphiques [A](t), cartes « À retenir ».
//  Palette : bleu = donnée (concentration), orange = grandeur à repérer (t½, pente), vert = enzyme / bon, gris = texte secondaire.
// ====================================================
export const C = { ure: '#0369a1', col: '#1d4ed8', orange: '#c2410c', vert: '#15803d', gris: '#475569', ink: '#0f172a', grille: '#e2e8f0', violet: '#7c3aed' };
const fr = x => String(x).replace('.', ',');
export const fmtC = (c, ordre) => (ordre === 0 ? `${fr(c.toFixed(3))}` : `${fr((c * 1e6).toFixed(c * 1e6 < 10 ? 1 : 0))}`);
const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };

// positions fixes des entités dans le liquide (reproductibles)
function positions(graine, n, w, h, marge = 9) {
  const r = M.prng(graine), pts = [];
  let essais = 0;
  while (pts.length < n && essais < 4000) {
    essais++;
    const p = { x: marge + r() * (w - 2 * marge), y: marge + r() * (h - 2 * marge) };
    if (pts.every(q => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 > 15 * 15)) pts.push(p);
  }
  while (pts.length < n) pts.push({ x: marge + r() * (w - 2 * marge), y: marge + r() * (h - 2 * marge) });
  return pts;
}
const CACHE = new Map();
const pos = (cle, graine, n, w, h) => { const k = `${cle}|${n}|${w}|${h}`; if (!CACHE.has(k)) CACHE.set(k, positions(graine, n, w, h)); return CACHE.get(k); };

export const N_URE = 34, N_COL = 30, N_HYPO = 26, N_ENZ = 5;

// petite molécule d'urée (rond blanc cerclé de bleu) ; enzyme (forme verte avec une « poche » active) ; colorant (losange bleu) ; ion ClO⁻ (petit rond gris)
const Uree = ({ x, y, r = 5 }) => <circle cx={x} cy={y} r={r} fill="#ffffff" stroke={C.ure} strokeWidth="2"/>;
const Colorant = ({ x, y }) => <path d={`M${x},${y - 6.5} L${x + 6.5},${y} L${x},${y + 6.5} L${x - 6.5},${y} Z`} fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1"/>;
const Hypo = ({ x, y }) => <circle cx={x} cy={y} r="2.6" fill="#64748b" opacity="0.75"/>;
function Enzyme({ x, y, occupee }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0,0 L13,-7 A14,14 0 1,0 13,7 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.6"/>
      <circle cx="-5" cy="-6" r="2.4" fill="#bbf7d0" opacity="0.8"/>
      {occupee && <Uree x={8} y={0} r={4.6}/>}
    </g>);
}

// Un bécher dessiné (verre, bec, graduations, liquide) contenant des entités ; frac = c / cMax (0 à 1)
export function Becher({ x, y, w = 190, h = 200, type, frac, clair = 1, enzymes = true }) {
  const lh = h * 0.74, ly = y + h - lh, n = type === 'ure' ? Math.round(N_URE * frac) : Math.round(N_COL * frac);
  const pts = pos(type, type === 'ure' ? 11 : 29, type === 'ure' ? N_URE : N_COL, w - 8, lh - 8);
  const hyp = pos('h', 7, N_HYPO, w - 8, lh - 8);
  const enzPos = [[0.2, 0.28], [0.72, 0.2], [0.45, 0.55], [0.18, 0.8], [0.78, 0.74]].slice(0, N_ENZ);
  const teinte = type === 'col' ? 0.06 + 0.7 * frac : 0;
  const id = `lv-v-${type}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.55"/><stop offset="0.12" stopColor="#ffffff" stopOpacity="0"/><stop offset="0.88" stopColor="#ffffff" stopOpacity="0"/><stop offset="1" stopColor="#cbd5e1" stopOpacity="0.5"/></linearGradient>
      </defs>
      <ellipse cx={x + w / 2} cy={y + h + 6} rx={w / 2 + 6} ry="6" fill="#0f172a" opacity="0.10"/>
      {/* liquide */}
      <rect x={x + 3} y={ly} width={w - 6} height={lh - 3} rx="10" fill={type === 'ure' ? '#e0f2fe' : '#eff6ff'}/>
      {type === 'col' && <rect x={x + 3} y={ly} width={w - 6} height={lh - 3} rx="10" fill="#2563eb" opacity={teinte}/>}
      <ellipse cx={x + w / 2} cy={ly} rx={w / 2 - 3} ry="4" fill="#ffffff" opacity="0.65"/>
      {/* entités */}
      <g transform={`translate(${x + 4} ${ly + 4})`}>
        {type === 'col' && hyp.map((p, i) => <Hypo key={`h${i}`} x={p.x} y={p.y}/>)}
        {pts.slice(0, n).map((p, i) => (type === 'ure' ? <Uree key={i} x={p.x} y={p.y}/> : <Colorant key={i} x={p.x} y={p.y}/>))}
        {type === 'ure' && enzymes && enzPos.map(([a, b], i) => <Enzyme key={`e${i}`} x={a * (w - 8)} y={b * (lh - 8)} occupee={n > 0}/>)}
      </g>
      {/* verre */}
      <path d={`M${x - 6},${y} L${x},${y + 6} L${x},${y + h - 12} Q${x},${y + h} ${x + 12},${y + h} L${x + w - 12},${y + h} Q${x + w},${y + h} ${x + w},${y + h - 12} L${x + w},${y + 6} L${x + w + 4},${y}`}
        fill={`url(#${id})`} stroke="#64748b" strokeWidth="2.4" strokeLinejoin="round"/>
      {[0.25, 0.5, 0.75].map(g => <line key={g} x1={x + w - 22} x2={x + w - 6} y1={y + h - g * h * 0.9} y2={y + h - g * h * 0.9} stroke="#94a3b8" strokeWidth="1.4"/>)}
      <rect x={x} y={y} width={w} height={h} fill="none" opacity={clair ? 0 : 0.4}/>
    </g>);
}

// Légende des entités (sous un bécher)
export function LegendeEntites({ x, y, type, F = 1 }) {
  const fs = 14 * F;
  if (type === 'ure') return (
    <g transform={`translate(${x} ${y})`}>
      <Uree x={8} y={-5}/><text x={20} y={0} fontSize={fs} fill={C.gris}>urée</text>
      <g transform={`translate(${70 * F} -5) scale(0.7)`}><Enzyme x={10} y={0}/></g><text x={70 * F + 24} y={0} fontSize={fs} fill={C.gris}>uréase</text>
    </g>);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Colorant x={8} y={-5}/><text x={20} y={0} fontSize={fs} fill={C.gris}>colorant</text>
      <Hypo x={92 * F} y={-5}/><text x={92 * F + 8} y={0} fontSize={fs} fill={C.gris}>ClO⁻</text>
    </g>);
}

// Scène fixe ou animée des deux béchers (parcours guidé) ; qui = 'ure' | 'col' | 'deux'
export function SceneBechers({ qui = 'deux', fU = 1, fC = 1, aria, maxWidth = 460, info }) {
  const deux = qui === 'deux', W = deux ? 470 : 260;
  return (
    <svg viewBox={`0 0 ${W} 292`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      {(qui === 'ure' || deux) && <g>
        <text x={deux ? 115 : 130} y="22" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.ure}>Urée + uréase</text>
        <Becher x={deux ? 20 : 35} y={36} type="ure" frac={fU}/>
        <LegendeEntites x={deux ? 18 : 33} y={280} type="ure" F={1.3}/>
      </g>}
      {(qui === 'col' || deux) && <g>
        <text x={deux ? 355 : 130} y="22" textAnchor="middle" fontSize="20" fontWeight="700" fill={C.col}>Colorant + Javel</text>
        <Becher x={deux ? 260 : 35} y={36} type="col" frac={fC}/>
        <LegendeEntites x={deux ? 258 : 33} y={280} type="col" F={1.3}/>
      </g>}
      {info && <text x={W / 2} y="296" textAnchor="middle" fontSize="13" fill={C.gris}>{info}</text>}
    </svg>);
}

// ---------- graphique [A] en fonction du temps ----------
// courbes : [{ ordre, c0, k, couleur, nom, tir }] ; ech : 'mol' (mol/L) ou 'umol' (µmol/L) ; demi : traits de demi-réaction pour la 1re courbe
export function GrapheC({ courbes, tMax = 60, cMax, ech = 'mol', xStep = 10, yStep, demi = false, points = [], aria, maxWidth = 480, tCurseur = null, titreY, epuise = false, etroit = false }) {
  const W = 480, H = 340, gx = 86, gy = 18, gw = W - gx - 16, gh = H - gy - 68;
  const F = etroit ? 1.32 : 1.2;
  const X = t => gx + (gw * t) / tMax, Y = c => gy + gh - (gh * c) / cMax;
  const facteur = ech === 'umol' ? 1e6 : 1;
  const ticksY = []; for (let v = 0; v <= cMax + 1e-12; v += yStep) ticksY.push(v);
  const ticksX = []; for (let t = 0; t <= tMax + 1e-9; t += xStep) ticksX.push(t);
  const fmtY = v => (ech === 'umol' ? fr(Math.round(v * facteur)) : fr(v.toFixed(yStep < 0.05 ? 3 : 2)));
  const chemin = (o, c0, k, tFin) => { const K = 120, p = []; for (let i = 0; i <= K; i++) { const t = (tFin * i) / K; p.push(`${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(M.conc(o, c0, k, t)).toFixed(1)}`); } return p.join(''); };
  const c1 = courbes[0];
  const th = c1 ? M.demiVie(c1.ordre, c1.c0, c1.k) : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }}>
      <rect x={gx} y={gy} width={gw} height={gh} fill="#fafcff" stroke={C.grille}/>
      {Array.from({ length: Math.round(cMax / yStep) * 5 }, (_, i) => (i + 1) * yStep / 5).filter((v, i) => (i + 1) % 5 && v < cMax).map(v => <line key={`m${v}`} x1={gx} x2={gx + gw} y1={Y(v)} y2={Y(v)} stroke="#f1f5f9"/>)}
      {ticksY.map(v => <g key={`y${v}`}><line x1={gx} x2={gx + gw} y1={Y(v)} y2={Y(v)} stroke={C.grille}/><text x={gx - 7} y={Y(v) + 5} textAnchor="end" fontSize={15 * F} fill={C.gris}>{fmtY(v)}</text></g>)}
      {ticksX.map(t => <g key={`x${t}`}><line x1={X(t)} x2={X(t)} y1={gy} y2={gy + gh} stroke={C.grille}/><text x={X(t)} y={gy + gh + 22} textAnchor="middle" fontSize={15 * F} fill={C.gris}>{t}</text></g>)}
      <text x={gx + gw / 2} y={H - 8} textAnchor="middle" fontSize={15 * F} fill={C.gris}>t (min)</text>
      <text x={18} y={gy + gh / 2} textAnchor="middle" fontSize={15 * F} fill={C.gris} transform={`rotate(-90 18 ${gy + gh / 2})`}>{titreY || (ech === 'umol' ? '[A] (µmol/L)' : '[A] (mol/L)')}</text>
      {demi && c1 && <g>
        <line x1={gx} x2={X(Math.min(th, tMax))} y1={Y(c1.c0 / 2)} y2={Y(c1.c0 / 2)} stroke={C.orange} strokeWidth="2" strokeDasharray="6 5"/>
        <line x1={X(th)} x2={X(th)} y1={Y(c1.c0 / 2)} y2={gy + gh} stroke={C.orange} strokeWidth="2" strokeDasharray="6 5"/>
        <text x={gx + 6} y={Y(c1.c0 / 2) - 7} fontSize={15 * F} fontWeight="700" fill={C.orange} style={halo}>[A]₀/2</text>
      </g>}
      {courbes.map((c, i) => <path key={i} d={chemin(c.ordre, c.c0, c.k, tMax)} fill="none" stroke={c.couleur} strokeWidth="3.4" strokeLinejoin="round" strokeDasharray={c.tir ? '9 6' : undefined}/>)}
      {epuise && c1 && c1.ordre === 0 && <circle cx={X(M.tEpuise(c1.c0, c1.k))} cy={Y(0)} r="6" fill={C.orange} stroke="#fff" strokeWidth="2"/>}
      {points.map((p, i) => <circle key={`p${i}`} cx={X(p.t)} cy={Y(p.c)} r="6.5" fill="#fff" stroke={p.couleur || C.ink} strokeWidth="3"/>)}
      {tCurseur != null && <line x1={X(tCurseur)} x2={X(tCurseur)} y1={gy} y2={gy + gh} stroke="#94a3b8" strokeWidth="1.6"/>}
      {courbes.length > 1 && courbes.map((c, i) => <g key={`l${i}`}><line x1={gx + gw - 150} x2={gx + gw - 124} y1={gy + 18 + i * 22} y2={gy + 18 + i * 22} stroke={c.couleur} strokeWidth="4" strokeDasharray={c.tir ? '9 6' : undefined}/><text x={gx + gw - 118} y={gy + 23 + i * 22} fontSize={14 * F} fontWeight="700" fill={c.couleur} style={halo}>{c.nom}</text></g>)}
    </svg>);
}

// Deux petits graphiques côte à côte : effet du doublement de [A]₀ (en pourcentage de la concentration la plus grande) à l'ordre 0 et à l'ordre 1
export function GrapheDoublement({ aria }) {
  const pan = [{ ordre: 0, k: 4.0e-3, c0: 0.100, titre: 'Ordre 0 (urée)', coul: C.ure }, { ordre: 1, k: 0.040, c0: 1.0e-5, titre: 'Ordre 1 (colorant)', coul: C.col }];
  const gx = 34, gw = 236, gh = 186, gy = 40, tMax = 60;
  return (
    <div role="img" aria-label={aria} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
      {pan.map(p => {
        const X = t => gx + (gw * t) / tMax, Y = f => gy + gh - gh * f;
        const tr = c0 => { const K = 80, s = []; for (let i = 0; i <= K; i++) { const t = (tMax * i) / K; s.push(`${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(M.conc(p.ordre, c0, p.k, t) / (2 * p.c0)).toFixed(1)}`); } return s.join(''); };
        const thA = M.demiVie(p.ordre, p.c0, p.k), thB = M.demiVie(p.ordre, 2 * p.c0, p.k);
        return (
          <svg key={p.ordre} viewBox="0 0 284 290" aria-hidden="true" style={{ width: '100%', maxWidth: 290, flex: '1 1 250px', background: 'white', borderRadius: 10 }}>
            <text x={gx + gw / 2} y="24" textAnchor="middle" fontSize="18" fontWeight="700" fill={p.coul}>{p.titre}</text>
            <rect x={gx} y={gy} width={gw} height={gh} fill="#fafcff" stroke={C.grille}/>
            <text x="22" y={gy + gh / 2} textAnchor="middle" fontSize="16" fill={C.gris} transform={`rotate(-90 22 ${gy + gh / 2})`}>[A]</text>
            {[0, 20, 40, 60].map(t => <text key={t} x={X(t)} y={gy + gh + 20} textAnchor="middle" fontSize="16" fill={C.gris}>{t}</text>)}
            <text x={gx + gw / 2} y={gy + gh + 40} textAnchor="middle" fontSize="16" fill={C.gris}>t (min)</text>
            <path d={tr(2 * p.c0)} fill="none" stroke={p.coul} strokeWidth="3.4"/>
            <path d={tr(p.c0)} fill="none" stroke={p.coul} strokeWidth="3.4" strokeDasharray="8 6" opacity="0.8"/>
            <line x1={X(thB)} x2={X(thB)} y1={Y(0.5)} y2={gy + gh} stroke={C.orange} strokeDasharray="4 4"/>
            <line x1={X(thA)} x2={X(thA)} y1={Y(0.25)} y2={gy + gh} stroke={C.orange} strokeDasharray="4 4"/>
            <circle cx={X(thB)} cy={Y(0.5)} r="6" fill={C.orange} stroke="#fff" strokeWidth="2"/>
            <circle cx={X(thA)} cy={Y(0.25)} r="6" fill="#fff" stroke={C.orange} strokeWidth="2.6"/>
            <line x1="12" x2="36" y1="280" y2="280" stroke={p.coul} strokeWidth="3.4"/><text x="40" y="285" fontSize="15" fill={C.gris}>[A]₀ double</text>
            <line x1="150" x2="174" y1="280" y2="280" stroke={p.coul} strokeWidth="3.4" strokeDasharray="8 6"/><text x="178" y="285" fontSize="15" fill={C.gris}>[A]₀ simple</text>
          </svg>);
      })}
      <div style={{ width: '100%', textAlign: 'center', fontSize: 14, color: C.orange }}>● ○ points orange : la courbe atteint la moitié de sa valeur de départ</div>
    </div>);
}

// ---------- cartes « À retenir » (viewBox 300 de large, textes ≥ 13) ----------
const mini = (x, y, w, h) => ({ X: (t, T) => x + (w * t) / T, Y: (f) => y + h - h * f });
export function SvgLoiVitesseCarte() {
  const a = mini(34, 40, 106, 100), b = mini(184, 40, 106, 100);
  return (
    <svg viewBox="0 0 300 186" role="img" aria-label="Vitesse de disparition en fonction de la concentration du réactif : horizontale pour l’ordre 0 (v = k), droite passant par l’origine pour l’ordre 1 (v = k fois [A])." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      {[[a, 34, 'Ordre 0 : v = k', C.ure, 'M34,90 L140,90'], [b, 184, 'Ordre 1 : v = k [A]', C.col, 'M184,140 L290,48']].map(([, x0, t, c, d]) => (
        <g key={x0}>
          <text x={x0 + 53} y="22" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={c}>{t}</text>
          <line x1={x0} x2={x0} y1="40" y2="140" stroke={C.ink} strokeWidth="1.6"/><line x1={x0} x2={x0 + 106} y1="140" y2="140" stroke={C.ink} strokeWidth="1.6"/>
          <path d={d} stroke={c} strokeWidth="3.4" fill="none"/>
          <text x={x0 - 6} y="50" textAnchor="end" fontSize="13.5" fill={C.gris}>v</text>
          <text x={x0 + 106} y="158" textAnchor="end" fontSize="13.5" fill={C.gris}>[A]</text>
        </g>))}
      <text x="150" y="180" textAnchor="middle" fontSize="13" fill={C.gris}>k : constante de vitesse (dépend de T)</text>
    </svg>);
}
export function SvgOrdre0Carte() {
  return (
    <svg viewBox="0 0 300 196" role="img" aria-label="Ordre 0 : [A] décroît en ligne droite de [A]₀ jusqu’à zéro ; la pente vaut moins k ; [A]₀/2 est atteint à t½ = [A]₀ / 2k." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="44" x2="44" y1="20" y2="150" stroke={C.ink} strokeWidth="1.6"/><line x1="44" x2="290" y1="150" y2="150" stroke={C.ink} strokeWidth="1.6"/>
      <path d="M44,30 L244,150" stroke={C.ure} strokeWidth="3.6"/>
      <line x1="44" x2="144" y1="90" y2="90" stroke={C.orange} strokeDasharray="5 4" strokeWidth="1.8"/><line x1="144" x2="144" y1="90" y2="150" stroke={C.orange} strokeDasharray="5 4" strokeWidth="1.8"/>
      <text x="38" y="35" textAnchor="end" fontSize="13.5" fill={C.ink}>[A]₀</text>
      <text x="38" y="95" textAnchor="end" fontSize="13.5" fill={C.orange}>[A]₀/2</text>
      <text x="144" y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.orange}>t½</text>
      <text x="244" y="168" textAnchor="middle" fontSize="13.5" fill={C.gris}>épuisé</text>
      <text x="290" y="186" textAnchor="end" fontSize="13" fill={C.gris}>t</text>
      <text x="196" y="80" fontSize="14" fontWeight="700" fill={C.ure}>pente = −k</text>
      <text x="150" y="16" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.ink}>[A] = [A]₀ − k t</text>
    </svg>);
}
export function SvgOrdre1Carte() {
  const X = t => 44 + 240 * t / 4, Y = f => 150 - 120 * f;
  const d = Array.from({ length: 61 }, (_, i) => { const t = 4 * i / 60; return `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(Math.pow(0.5, t)).toFixed(1)}`; }).join('');
  return (
    <svg viewBox="0 0 300 196" role="img" aria-label="Ordre 1 : [A] décroît en exponentielle ; elle est divisée par 2 à chaque t½ : [A]₀/2 à t½, [A]₀/4 à 2 t½, [A]₀/8 à 3 t½." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="44" x2="44" y1="20" y2="150" stroke={C.ink} strokeWidth="1.6"/><line x1="44" x2="290" y1="150" y2="150" stroke={C.ink} strokeWidth="1.6"/>
      <path d={d} stroke={C.col} strokeWidth="3.6" fill="none"/>
      {[1, 2, 3].map(n => <g key={n}><line x1={X(n)} x2={X(n)} y1={Y(Math.pow(0.5, n))} y2="150" stroke={C.orange} strokeDasharray="5 4" strokeWidth="1.8"/><circle cx={X(n)} cy={Y(Math.pow(0.5, n))} r="4" fill={C.orange}/></g>)}
      <text x="38" y="35" textAnchor="end" fontSize="13.5" fill={C.ink}>[A]₀</text>
      <text x="38" y={Y(0.5) + 5} textAnchor="end" fontSize="13.5" fill={C.orange}>[A]₀/2</text>
      <text x={X(1)} y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.orange}>t½</text>
      <text x={X(2)} y="168" textAnchor="middle" fontSize="13.5" fill={C.orange}>2t½</text>
      <text x={X(3)} y="168" textAnchor="middle" fontSize="13.5" fill={C.orange}>3t½</text>
      <text x="290" y="186" textAnchor="end" fontSize="13" fill={C.gris}>t</text>
      <text x="150" y="17" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={C.ink}>[A] = [A]₀ e<tspan dy="-6" fontSize="12.5">−k t</tspan></text>
    </svg>);
}
export function SvgMethodeCarte() {
  const L = [['1', [{ h: 'd[A]', b: 'dt' }], 'définition de la vitesse de disparition'], ['2', ['v = k   ou   v = k [A]'], 'ordre 0 ou ordre 1'], ['3', [{ h: 'd[A]', b: 'dt' }, ' = −k   ou   −k [A]'], 'équation différentielle'], ['4', ['[A](0) = [A]₀'], 'condition initiale : constante C']];
  return (
    <svg viewBox="0 0 300 236" role="img" aria-label="Méthode en quatre étapes : définition de la vitesse de disparition, prise en compte de l’ordre, équation différentielle, condition initiale." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      {L.map(([n, f, s], i) => {
        const y = 4 + i * 58;
        return (<g key={n}>
          <rect x="4" y={y} width="292" height="50" rx="10" fill={i === 3 ? '#fff7ed' : '#eff6ff'} stroke={i === 3 ? '#fdba74' : '#93c5fd'}/>
          <circle cx="25" cy={y + 25} r="12" fill={i === 3 ? C.orange : C.ure}/><text x="25" y={y + 30} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">{n}</text>
          {i === 0 && <text x="46" y={y + 23} fontSize="14.5" fontWeight="700" fill={C.ink}>v = −</text>}
          <FormuleSvg x={i === 0 ? 88 : 46} y={y + 23} s={14.5} w={700} a="start" parts={f}/>
          <text x="46" y={y + 44} fontSize="13" fill={C.gris}>{s}</text>
          {i < 3 && <path d={`M150,${y + 51} l0,6`} stroke={C.gris} strokeWidth="2"/>}
        </g>);
      })}
    </svg>);
}
export function SvgDemiVieCarte() {
  return (
    <svg viewBox="0 0 300 176" role="img" aria-label="Temps de demi-réaction en fonction de la concentration initiale : droite passant par l’origine à l’ordre 0, horizontale à l’ordre 1." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="40" x2="40" y1="14" y2="140" stroke={C.ink} strokeWidth="1.6"/><line x1="40" x2="286" y1="140" y2="140" stroke={C.ink} strokeWidth="1.6"/>
      <path d="M40,140 L270,28" stroke={C.ure} strokeWidth="3.6"/>
      <path d="M40,96 L270,96" stroke={C.col} strokeWidth="3.6" strokeDasharray="9 6"/>
      <text x="34" y="26" textAnchor="end" fontSize="13.5" fill={C.gris}>t½</text>
      <text x="286" y="158" textAnchor="end" fontSize="13.5" fill={C.gris}>[A]₀</text>
      <rect x="58" y="22" width="112" height="34" rx="6" fill="#fff" opacity="0.9"/>
      <text x={64} y={44} fontSize={14} fontWeight={700} fill={C.ure}>ordre 0 :</text><FormuleSvg x={128} y={44} s={14} w={700} c={C.ure} a="start" parts={[{ h: '[A]₀', b: '2k' }]}/>
      <rect x="150" y="104" width="112" height="34" rx="6" fill="#fff" opacity="0.9"/>
      <text x={156} y={126} fontSize={14} fontWeight={700} fill={C.col}>ordre 1 :</text><FormuleSvg x={220} y={126} s={14} w={700} c={C.col} a="start" parts={[{ h: 'ln 2', b: 'k' }]}/>
      <text x="150" y="172" textAnchor="middle" fontSize="13" fill={C.gris}>t½ : durée pour que [A] = [A]₀/2</text>
    </svg>);
}
