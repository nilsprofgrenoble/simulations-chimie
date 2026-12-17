// Scènes de la simulation 438 « De la structure aux propriétés » (BTS MDC, Synthèse : les polymères).
//  SvgReseau : les chaînes vues de très près (liaisons faibles en pointillés gris, nœuds de réticulation covalents en rouge), étirées, gonflées ou dispersées.
//  SvgEprouvette : le matériau à notre échelle, pour trois essais (chauffer, étirer, plonger dans le toluène).
//  SvgArchitectures : linéaire, ramifié, réseau lâche, réseau dense.
import { useRef } from "react";
import { coordSvg } from "./exploAnim";
import * as M from "./structPolyModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', ROUGE = '#dc2626', VERT = '#15803d';
const CW = 300, CH = 196, CX = 150, CY = 98;
const NCH = 6, NP = 22;
// chaînes de base : ligne horizontale ondulée (onde mémorisée à part, pour qu'elle se tende à l'étirement)
const BASE = (() => {
  const r = M.mulberry32(4380), out = [];
  for (let i = 0; i < NCH; i++) {
    const y0 = 46 + i * 21, pts = []; let w = 0;
    for (let k = 0; k < NP; k++) { w = Math.max(-9, Math.min(9, w + (r() - 0.5) * 9)); pts.push({ x: 34 + k * 11 + (r() - 0.5) * 3, y0, w }); }
    out.push(pts);
  }
  return out;
})();
// nœuds de réticulation (chaîne i reliée à i + 1 au point k) : quelques-uns pour un réseau lâche, beaucoup pour un réseau dense
const NOEUDS = { lineaire: [], lache: [[0, 6], [1, 15], [2, 4], [3, 12], [4, 18]], dense: [] };
for (let i = 0; i < NCH - 1; i++) for (const k of [2, 6, 10, 14, 18]) NOEUDS.dense.push([i, k + (i % 2)]);
// liaisons faibles (pointillés) entre chaînes voisines
const FAIBLES = []; for (let i = 0; i < NCH - 1; i++) for (const k of [3, 8, 13, 19]) FAIBLES.push([i, k + (i % 2 ? 1 : 0)]);
const DISP = Array.from({ length: NCH }, (_, i) => [(i % 2 ? 1 : -1) * (30 + 14 * i), (i - 2.5) * 26]);
const PH = Array.from({ length: NCH * NP }, (_, k) => [(k * 2.399) % 6.283, 2.1 + (k * 0.613) % 1.5]);
const lisse = pts => pts.reduce((s, [x, y], k) => {
  if (!k) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const [px, py] = pts[k - 1]; return `${s} Q${px.toFixed(1)} ${py.toFixed(1)} ${((px + x) / 2).toFixed(1)} ${((py + y) / 2).toFixed(1)}${k === pts.length - 1 ? ` L${x.toFixed(1)} ${y.toFixed(1)}` : ''}`;
}, '');

// e : { s (étirement), g (gonflement), diss (0..1), mob (0..1), fluide (0..1), deg (0..1), rompu, solvant (bool) }
export function SvgReseau({ archi, e = {}, temps = 0, fige = false, faibles = true, titre = 'Les chaînes, vues de très près', legende, etroit }) {
  const { s = 1, g = 1, diss = 0, mob = 0, fluide = 0, deg = 0, rompu = false, solv = false } = e;
  const f = etroit ? 1.08 : 1, sx = s, sy = g / Math.sqrt(s), tend = 1 / Math.pow(s, 1.5);   // gonflement : les chaînes s'écartent (vue zoomée, découpée au cadre)
  const amp = fige ? 0 : 0.35 + 2.4 * mob + 2.5 * fluide;
  const P = (i, k) => {
    const b = BASE[i][k], [ph, w] = PH[i * NP + k];
    let x = CX + (b.x - CX) * sx, y = CY + (b.y0 + b.w * tend - CY) * sy;
    if (rompu) x += b.x < CX ? -14 : 14;
    x += DISP[i][0] * diss + amp * Math.sin(temps * w * 2.3 + ph) + 5 * fluide * Math.sin(temps * 0.7 + i);
    y += DISP[i][1] * diss + amp * Math.cos(temps * w * 2 + ph);
    return [x, y];
  };
  const chaines = BASE.map((c, i) => c.map((_, k) => P(i, k)));
  const coul = deg > 0.05 ? `rgb(${Math.round(3 + 110 * deg)},${Math.round(105 - 60 * deg)},${Math.round(161 - 120 * deg)})` : BLEU;
  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} width="100%" role="img" aria-label={`${titre} : ${archi === 'lineaire' ? 'chaînes linéaires indépendantes, reliées par des liaisons faibles' : archi === 'lache' ? 'réseau lâche : quelques nœuds covalents relient les chaînes' : 'réseau dense : de nombreux nœuds covalents relient les chaînes'}${rompu ? ', le matériau est rompu' : ''}${diss > 0.5 ? ', les chaînes sont dispersées dans le solvant' : ''}.`}
      style={{ display: 'block', maxWidth: 330, margin: '0 auto', background: solv ? '#f0f9ff' : '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <defs><clipPath id={`sp-clip-${archi}`}><rect x="3" y="24" width={CW - 6} height={CH - 46}/></clipPath></defs>
      <text x={CW / 2} y={17} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>{titre}</text>
      <g clipPath={`url(#sp-clip-${archi})`}>
      {solv && Array.from({ length: 26 }, (_, k) => <circle key={k} cx={(k * 53) % 286 + 7} cy={28 + (k * 37) % 150} r="2.2" fill="#7dd3fc" opacity="0.8"/>)}
      {faibles && diss < 0.3 && FAIBLES.map(([i, k], j) => { const [x1, y1] = chaines[i][k], [x2, y2] = chaines[i + 1][k]; const d = Math.hypot(x2 - x1, y2 - y1); return d < 34 ? <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="2 3" opacity={1 - fluide * 0.7}/> : null; })}
      {chaines.map((c, i) => <path key={i} d={lisse(c)} fill="none" stroke={coul} strokeWidth="2.6" strokeLinecap="round"/>)}
      {(NOEUDS[archi] || []).map(([i, k], j) => { const [x1, y1] = chaines[i][k], [x2, y2] = chaines[i + 1][k]; return <g key={j}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ROUGE} strokeWidth="2.6"/><circle cx={x1} cy={y1} r="3.2" fill={ROUGE}/><circle cx={x2} cy={y2} r="3.2" fill={ROUGE}/></g>; })}
      </g>
      {rompu && <path d={`M${CX} 30 l-6 14 l8 12 l-7 14 l7 13 l-6 14 l8 14 l-5 14 l6 14`} fill="none" stroke={ORANGEF} strokeWidth="2.4"/>}
      {legende && <text x={CW / 2} y={CH - 9} textAnchor="middle" fontSize={12.5 * f} fontWeight="700" fill={ORANGEF}>{legende}</text>}
    </svg>);
}

// ---------- éprouvette ----------
const couleurMat = (m, deg) => {
  const base = m.archi === 'lineaire' ? [186, 230, 253] : m.archi === 'lache' ? [251, 191, 36] : [253, 230, 138];
  const fin = [87, 54, 30]; return `rgb(${base.map((v, k) => Math.round(v + (fin[k] - v) * Math.min(1, deg))).join(',')})`;
};
export function SvgEprouvette({ m, essai, T = 20, s = 1, rompu = false, u = 0, onEtire, onRelache, etroit, titre }) {
  const ref = useRef(null), glisse = useRef(false), f = etroit ? 1.08 : 1;
  const deg = M.degradation(m, T), ec = M.ecoulement(m, T), col = couleurMat(m, deg), bord = deg > 0.3 ? '#3f2a1d' : '#64748b';
  const tTitre = titre || (essai === 'chauffe' ? 'Chauffer le matériau' : essai === 'etire' ? 'Étirer puis relâcher' : 'Plonger dans le toluène');
  let corps;
  if (essai === 'chauffe') {
    const dy = 70 * ec, L = 150, x0 = 70, y0 = 78;
    const d = `M${x0} ${y0} Q${x0 + L * 0.55} ${y0 + dy * 0.15} ${x0 + L * (1 - 0.25 * ec)} ${y0 + dy}`;
    corps = <g>
      <rect x="30" y="56" width="40" height="44" rx="5" fill="#94a3b8" stroke={GRIS}/>
      <path d={d} fill="none" stroke={bord} strokeWidth="18" strokeLinecap="round"/><path d={d} fill="none" stroke={col} strokeWidth="15" strokeLinecap="round"/>
      {ec > 0.6 && <path d={`M${x0 + L * (1 - 0.25 * ec)} ${y0 + dy + 6} q-6 14 0 24 q6 -10 0 -24`} fill={col} stroke={bord}/>}
      {deg > 0.3 && [0, 1, 2].map(k => <path key={k} d={`M${120 + k * 28} 60 q-6 -10 0 -18 q6 -8 0 -16`} fill="none" stroke="#94a3b8" strokeWidth="2.4" opacity="0.8"/>)}
      <rect x="20" y="168" width="260" height="10" rx="3" fill="#fca5a5"/><text x="150" y="190" textAnchor="middle" fontSize={12 * f} fill={ROUGE} fontWeight="700">four : {String(Math.round(T))} °C</text>
    </g>;
  } else if (essai === 'etire') {
    const L0 = 90, x0 = 46, L = L0 * s, h = 26 / Math.sqrt(s), y = 96, xd = x0 + L;
    const deplacer = ev => { if (!onEtire || !ref.current) return; const { X } = coordSvg(ref.current, ev); onEtire(Math.max(1, Math.min(2.6, (X - x0 - 13) / L0))); };
    corps = <g>
      <rect x={x0 - 26} y={y - 24} width="26" height="48" rx="4" fill="#94a3b8" stroke={GRIS}/>
      {rompu ? <g>
        <rect x={x0} y={y - h / 2} width={L0 * 0.5} height={h} fill={col} stroke={bord} strokeWidth="2"/>
        <path d={`M${x0 + L0 * 0.5} ${y - h / 2} l-4 ${h * 0.3} l5 ${h * 0.3} l-4 ${h * 0.4}`} fill="none" stroke={ORANGEF} strokeWidth="2"/>
        <rect x={x0 + L0 * 0.5 + 22} y={y - h / 2} width={L0 * 0.5} height={h} fill={col} stroke={bord} strokeWidth="2"/>
        <text x={x0 + L0 * 0.5 + 10} y={y + 44} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={ROUGE}>rupture</text>
      </g> : <rect x={x0} y={y - h / 2} width={L} height={h} rx="3" fill={col} stroke={bord} strokeWidth="2"/>}
      <g style={{ cursor: onEtire ? 'ew-resize' : 'default' }}>
        <rect x={(rompu ? x0 + L0 + 22 : xd)} y={y - 24} width="26" height="48" rx="4" fill={onEtire ? '#7c3aed' : '#94a3b8'} stroke={onEtire ? '#5b21b6' : GRIS}/>
        {onEtire && <path d={`M${(rompu ? x0 + L0 + 22 : xd) + 6} ${y} h14 M${(rompu ? x0 + L0 + 22 : xd) + 6} ${y} l4 -4 M${(rompu ? x0 + L0 + 22 : xd) + 6} ${y} l4 4 M${(rompu ? x0 + L0 + 22 : xd) + 20} ${y} l-4 -4 M${(rompu ? x0 + L0 + 22 : xd) + 20} ${y} l-4 4`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round"/>}
      </g>
      <line x1={x0} x2={x0 + L0} y1={y + 30} y2={y + 30} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 3"/>
      <text x={150} y={y + 62} textAnchor="middle" fontSize={12 * f} fill={GRIS}>longueur de départ (pointillés)</text>
      <text x="150" y="190" textAnchor="middle" fontSize={12.5 * f} fill={INK} fontWeight="700">{rompu ? `rompue après × ${M.nbf(s, 2)}` : `allongement : × ${M.nbf(s, 2)}`} · {String(Math.round(T))} °C</text>
      {onEtire && <rect x="0" y="40" width={CW} height="120" fill="transparent" style={{ touchAction: 'none', cursor: 'ew-resize' }}
        onPointerDown={ev => { glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); deplacer(ev); }} onPointerMove={ev => { if (glisse.current) deplacer(ev); }}
        onPointerUp={() => { glisse.current = false; onRelache && onRelache(); }} onPointerCancel={() => { glisse.current = false; onRelache && onRelache(); }}/>}
    </g>;
  } else {
    const sol = M.solvant(m, u), g = sol.gonfle, w = 64 * g, h = 30 * g, op = 1 - sol.dissous;
    corps = <g>
      <path d="M80 44 V170 q0 10 10 10 H210 q10 0 10 -10 V44" fill="#e0f2fe" stroke={GRIS} strokeWidth="2.4"/>
      <rect x="82" y={72} width="136" height="106" fill={sol.dissous > 0 ? `rgba(56,189,248,${0.25 + 0.25 * sol.dissous})` : 'rgba(125,211,252,0.35)'}/>
      <line x1="82" x2="218" y1="72" y2="72" stroke="#0284c7" strokeWidth="1.6"/>
      {op > 0.02 && <rect x={150 - w / 2} y={170 - h} width={w} height={h} rx="4" fill={col} stroke={bord} strokeWidth="2" opacity={op}/>}
      {sol.dissous > 0.05 && Array.from({ length: 14 }, (_, k) => <path key={k} d={`M${92 + (k * 37) % 118} ${86 + (k * 23) % 80} q6 -5 12 0 q6 5 12 0`} fill="none" stroke={col === 'rgb(186,230,253)' ? BLEU : col} strokeWidth="1.8" opacity={sol.dissous}/>)}
      <text x="150" y="62" textAnchor="middle" fontSize={12 * f} fill={BLEU} fontWeight="700">toluène, 20 °C</text>
      <text x="150" y="196" textAnchor="middle" fontSize={12.5 * f} fill={INK} fontWeight="700">{sol.dissous > 0.9 ? 'dissous : il n’en reste rien' : g > 1.15 ? `gonflé : × ${M.nbf(g, 2)} en longueur` : u > 0.05 ? (m.archi === 'lineaire' ? 'se dissout peu à peu' : 'ne se dissout pas') : 'morceau de matériau'}</text>
    </g>;
  }
  return (
    <svg ref={ref} className={onEtire ? 'sans-zoom' : undefined} viewBox={`0 0 ${CW} ${CH + 4}`} width="100%" role="img" aria-label={`${tTitre} : ${m.nom}.`}
      style={{ display: 'block', maxWidth: 330, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', touchAction: onEtire ? 'none' : 'auto' }}>
      <text x={CW / 2} y={17} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>{tTitre}</text>
      {corps}
    </svg>);
}

// ---------- architectures ----------
export function SvgArchitectures({ etroit }) {
  const f = etroit ? 1.1 : 1;
  const pan = (x, nom, sous, archi, ram) => {
    const lignes = [0, 1, 2, 3].map(i => Array.from({ length: 9 }, (_, k) => [x + 10 + k * 11, 60 + i * 22 + 6 * Math.sin(k * 1.3 + i * 2)]));
    return <g key={nom}>
      <rect x={x} y={36} width="112" height="108" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
      {lignes.map((l, i) => <path key={i} d={lisse(l)} fill="none" stroke={BLEU} strokeWidth="2.4" strokeLinecap="round"/>)}
      {ram && lignes.map((l, i) => [2, 6].map(k => <path key={`${i}-${k}`} d={`M${l[k][0]} ${l[k][1]} l${5 - (i % 2) * 10} -9 l4 -6`} fill="none" stroke={BLEU} strokeWidth="2" strokeLinecap="round"/>))}
      {archi && [0, 1, 2].map(i => (archi === 'lache' ? [4 + i % 2 * 2] : [1, 4, 7]).map(k => <g key={`${i}-${k}`}><line x1={lignes[i][k][0]} y1={lignes[i][k][1]} x2={lignes[i + 1][k][0]} y2={lignes[i + 1][k][1]} stroke={ROUGE} strokeWidth="2.4"/><circle cx={lignes[i][k][0]} cy={lignes[i][k][1]} r="3" fill={ROUGE}/><circle cx={lignes[i + 1][k][0]} cy={lignes[i + 1][k][1]} r="3" fill={ROUGE}/></g>))}
      <text x={x + 56} y={160} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>{nom}</text>
      <text x={x + 56} y={160 + 15 * f} textAnchor="middle" fontSize={12 * f} fill={GRIS}>{sous}</text>
    </g>;
  };
  return (
    <svg viewBox="0 0 500 196" width="100%" role="img" aria-label="Quatre architectures de chaînes : linéaire, ramifiée, réseau lâche (quelques nœuds covalents en rouge) et réseau dense (beaucoup de nœuds)."
      style={{ display: 'block', maxWidth: 500, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <text x={250} y={20} textAnchor="middle" fontSize={14 * f} fontWeight="700" fill={INK}>Comment les chaînes sont-elles assemblées ?</text>
      {pan(8, 'linéaire', 'chaînes libres', null, false)}{pan(130, 'ramifiée', 'chaînes libres', null, true)}{pan(252, 'réseau lâche', 'peu de nœuds', 'lache', false)}{pan(374, 'réseau dense', 'beaucoup de nœuds', 'dense', false)}
    </svg>);
}
export { VERT, ORANGE };
// Schéma d'exercice (type 'archiPoly' de SchemasC1.jsx) : les quatre architectures, figure neutre de référence.
export function SchemaArchiPoly() { return <div style={{ margin: '8px auto', maxWidth: 500 }}><SvgArchitectures etroit/></div>; }
