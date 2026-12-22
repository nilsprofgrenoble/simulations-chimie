// ====================================================
// Atelier « Apprendre Arduino sans carte » : DESSIN commun (carte Uno, plaque d'essai, composants, fils) et écran de l'ordinateur.
// Partagé par la série (462 « Le montage », puis B, C, D). Le modèle électrique est dans arduinoAtelierModele.js.
// La carte est un dessin simplifié d'une Uno R3 (ordre et noms des broches fidèles, pas de logo) ; le logiciel de l'ordinateur
// est une interface simplifiée « inspirée de » l'IDE Arduino, pas une copie.
// ====================================================
import { useRef, useState } from 'react';
import * as M from './arduinoAtelierModele.js';
import { coordSvg } from './exploAnim';
import { reduitMouvement } from './hookHorloge';

const NB = '\u00a0';
// ---------- géométrie ----------
const BW = 420, BH = 250;                           // carte
const PW = 396, PH = 386;                           // plaque
const PAS = 19;                                     // pas des broches (dessin agrandi, pas à l'échelle)
const COLX = c => 34 + (c - 1) * 30;
const RANGY = { 'h+': 20, 'h-': 44, a: 78, b: 102, c: 126, d: 150, e: 174, f: 214, g: 238, h: 262, i: 286, j: 310, 'b-': 344, 'b+': 368 };
const xBroches = (liste, x0) => { const r = {}; let x = x0; for (const b of liste) { if (b === '|') { x += 10; continue; } r[b] = x; x += PAS; } return r; };
const XH = xBroches(M.BROCHES_HAUT, 100), XB = xBroches(M.BROCHES_BAS, 150);
const YH = 24, YB = BH - 22;

function geometrie(etroit) {
  return etroit
    ? { W: 440, H: 690, bx: 10, by: 8, px: 22, py: 296 }
    : { W: 858, H: 404, bx: 12, by: 76, px: 456, py: 9 };
}
function xyDe(pos, G) {
  const p = M.lirePos(pos);
  if (!p) return { x: 0, y: 0 };
  if (p.type === 'broche') {
    if (p.b in XH) return { x: G.bx + XH[p.b], y: G.by + YH, dir: -1 };
    return { x: G.bx + XB[p.b], y: G.by + YB, dir: 1 };
  }
  if (p.type === 'rail') return { x: G.px + COLX(p.col), y: G.py + RANGY[p.rail], dir: -1, surPlaque: true };
  return { x: G.px + COLX(p.col), y: G.py + RANGY[p.rang], dir: -1, surPlaque: true };
}
// toutes les positions qu'on peut toucher
const TOUTES = (() => {
  const l = [];
  for (const r of [...M.RAILS, ...M.RANGS_HAUT, ...M.RANGS_BAS]) for (let c = 1; c <= M.NCOL; c++) l.push(M.RAILS.includes(r) ? `${r}${c}` : `${r}${c}`);
  for (const b of M.BROCHES_UTILES) l.push(`P:${b}`);
  return l;
})();
function plusProche(X, Y, G, rayon = 15) {
  let best = null, d0 = rayon * rayon;
  for (const pos of TOUTES) { const { x, y } = xyDe(pos, G); const d = (x - X) ** 2 + (y - Y) ** 2; if (d < d0) { d0 = d; best = pos; } }
  return best;
}

// ---------- couleurs ----------
const COUL_FIL = { rouge: '#dc2626', noir: '#1f2937', jaune: '#eab308', vert: '#16a34a', bleu: '#2563eb', orange: '#f97316', violet: '#7c3aed', blanc: '#e2e8f0' };
const BANDES = { 220: ['#dc2626', '#dc2626', '#7c2d12', '#ca8a04'], 10000: ['#7c2d12', '#111827', '#f97316', '#ca8a04'] };
const nomR = M.nomR;

// ---------- éléments dessinés ----------
const kFil = (a, b) => Math.max(26, Math.min(120, Math.hypot(b.x - a.x, b.y - a.y) * 0.45));
// direction de sortie d'un bout de fil : vers le haut pour la plaque et le connecteur du haut, vers le bas pour le connecteur du bas
const dirDe = (p, autre) => (p.dir === 1 ? [0, 1] : p.surPlaque && !autre.surPlaque ? [Math.sign(autre.x - p.x) * 0.55 || -0.55, -0.85] : [0, -1]);
function controles(a, b) {
  if (a.surPlaque && b.surPlaque) {          // cavalier court sur la plaque : un arc doux
    const d = Math.hypot(b.x - a.x, b.y - a.y), o = Math.max(10, d * 0.28);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = -(b.y - a.y) / (d || 1), ny = (b.x - a.x) / (d || 1);
    const s = ny > 0 ? -1 : 1;
    return [{ x: mx + s * nx * o, y: my + s * ny * o }, { x: mx + s * nx * o, y: my + s * ny * o }];
  }
  const k = kFil(a, b), da = dirDe(a, b), db = dirDe(b, a);
  return [{ x: a.x + da[0] * k, y: a.y + da[1] * k }, { x: b.x + db[0] * k, y: b.y + db[1] * k }];
}
function chemin(a, b) {
  const [c1, c2] = controles(a, b);
  return `M ${a.x} ${a.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`;
}
// point du milieu de la courbe de Bézier (t = 1/2)
const milieuFil = (a, b) => { const [c1, c2] = controles(a, b); return { x: (a.x + 3 * c1.x + 3 * c2.x + b.x) / 8, y: (a.y + 3 * c1.y + 3 * c2.y + b.y) / 8 }; };
function Fil({ c, G, sel, cible }) {
  const a = xyDe(c.a, G), b = xyDe(c.b, G), d = chemin(a, b), col = COUL_FIL[c.couleur] || COUL_FIL.bleu;
  return (
    <g>
      {(sel || cible) && <path d={d} fill="none" stroke={sel ? '#0ea5e9' : '#f59e0b'} strokeWidth={13} strokeLinecap="round" opacity={0.45} className={cible ? 'aa-pulse' : undefined}/>}
      <path d={d} fill="none" stroke="#0f172a" strokeWidth={8} strokeLinecap="round" opacity={0.55}/>
      <path d={d} fill="none" stroke={col} strokeWidth={5.6} strokeLinecap="round"/>
      <path d={d} fill="none" stroke="white" strokeWidth={1.2} strokeLinecap="round" opacity={0.35} transform="translate(-1,-1)"/>
      {[a, b].map((p, i) => <rect key={i} x={p.x - 3} y={p.y - 3} width={6} height={6} rx={1} fill="#94a3b8" stroke="#334155" strokeWidth={0.8}/>)}
    </g>);
}
function pattes(a, b, lev) {
  // deux pattes qui montent de chaque trou vers le corps (soulevé de « lev »)
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - lev };
  return { m, d: `M ${a.x} ${a.y} L ${a.x} ${a.y - lev * 0.6} L ${m.x} ${m.y} L ${b.x} ${b.y - lev * 0.6} L ${b.x} ${b.y}` };
}
function Resistance({ c, G, sel, cible }) {
  const a = xyDe(c.a, G), b = xyDe(c.b, G);
  const { m } = pattes(a, b, 10);
  const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const bandes = BANDES[c.R] || ['#475569', '#475569', '#475569', '#ca8a04'];
  return (
    <g>
      {(sel || cible) && <circle cx={m.x} cy={m.y} r={24} fill={sel ? '#0ea5e9' : '#f59e0b'} opacity={0.3} className={cible ? 'aa-pulse' : undefined}/>}
      <path d={`M ${a.x} ${a.y} L ${a.x} ${a.y - 6} L ${m.x} ${m.y} L ${b.x} ${b.y - 6} L ${b.x} ${b.y}`} fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinejoin="round"/>
      <g transform={`translate(${m.x} ${m.y}) rotate(${Math.abs(ang) > 90 ? ang - 180 : ang})`}>
        <rect x={-21} y={-8} width={42} height={16} rx={7} fill="url(#aa-res)" stroke="#a16207" strokeWidth={1}/>
        {bandes.map((bc, i) => <rect key={i} x={-14 + i * 7.5 + (i === 3 ? 4 : 0)} y={-7.8} width={3.8} height={15.6} fill={bc}/>)}
      </g>
      <text x={m.x} y={m.y - 15} textAnchor="middle" fontSize={14} fontWeight={700} fill="#334155" stroke="white" strokeWidth={3} paintOrder="stroke">{nomR(c.R)}</text>
    </g>);
}
function Led({ c, G, sel, cible, etat, I, t, force }) {
  // force (facultatif, série C) : luminosité imposée de 0 à 1 (LED qui bascule trop vite pour l'œil, ou résistance de tirage)
  const a = xyDe(c.a, G), b = xyDe(c.b, G);
  const m = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 24 };
  const allumee = force != null ? force > 0.03 : etat === 'allumee' || etat === 'trop';
  const eclat = force != null ? force : allumee ? Math.min(1, 0.35 + (I || 0) / 0.012) : 0;
  const vers = b.x >= a.x ? 1 : -1;        // côté de la cathode (méplat)
  const trop = etat === 'trop', clignote = trop && !reduitMouvement() && Math.floor(t / 250) % 2 === 0;
  return (
    <g>
      {(sel || cible) && <circle cx={m.x} cy={m.y} r={22} fill={sel ? '#0ea5e9' : '#f59e0b'} opacity={0.3} className={cible ? 'aa-pulse' : undefined}/>}
      {allumee && <circle cx={m.x} cy={m.y} r={38} fill="url(#aa-halo)" opacity={eclat}/>}
      {/* patte longue (anode, +) avec un coude, patte courte (cathode, −) droite */}
      <path d={`M ${a.x} ${a.y} L ${a.x} ${a.y - 8} L ${m.x - 4 * vers} ${m.y + 12} L ${m.x - 4 * vers} ${m.y + 6}`} fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinejoin="round"/>
      <path d={`M ${b.x} ${b.y} L ${m.x + 4 * vers} ${m.y + 12} L ${m.x + 4 * vers} ${m.y + 6}`} fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeLinejoin="round"/>
      <path d={`M ${m.x - 13} ${m.y + 8} L ${m.x - 13} ${m.y - 4} A 13 13 0 0 1 ${m.x + 13} ${m.y - 4} L ${m.x + 13} ${m.y + 8} Z`} fill={allumee ? '#ef4444' : '#991b1b'} stroke="#7f1d1d" strokeWidth={1.2} opacity={allumee ? 1 : 0.85}/>
      <rect x={m.x - 15} y={m.y + 6} width={30} height={5} rx={1.5} fill={allumee ? '#f87171' : '#7f1d1d'}/>
      <line x1={m.x + 14 * vers} y1={m.y + 10} x2={m.x + 14 * vers} y2={m.y - 3} stroke="#fef2f2" strokeWidth={1.4} opacity={0.8}/>
      <ellipse cx={m.x - 3} cy={m.y - 4} rx={3} ry={4.5} fill="white" opacity={allumee ? 0.85 : 0.3}/>
      <text x={a.x + (vers > 0 ? -9 : 9)} y={a.y - 10} textAnchor="middle" fontSize={14} fontWeight={800} fill="#b91c1c" stroke="white" strokeWidth={3} paintOrder="stroke">+</text>
      {trop && <circle cx={m.x} cy={m.y} r={21} fill="none" stroke="#dc2626" strokeWidth={3} opacity={clignote ? 1 : 0.35}/>}
    </g>);
}
function Ctn({ c, G, sel, cible, chauffe }) {
  const a = xyDe(c.a, G), b = xyDe(c.b, G);
  const m = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 16 };
  return (
    <g>
      {(sel || cible) && <circle cx={m.x} cy={m.y} r={22} fill={sel ? '#0ea5e9' : '#f59e0b'} opacity={0.3} className={cible ? 'aa-pulse' : undefined}/>}
      {chauffe && <circle cx={m.x} cy={m.y} r={21} fill="url(#aa-chaud)"/>}
      <path d={`M ${a.x} ${a.y} L ${m.x - 4} ${m.y + 4}`} stroke="#94a3b8" strokeWidth={2.2} fill="none"/>
      <path d={`M ${b.x} ${b.y} L ${m.x + 4} ${m.y + 4}`} stroke="#94a3b8" strokeWidth={2.2} fill="none"/>
      <ellipse cx={m.x} cy={m.y} rx={12} ry={9.5} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={1.2}/>
      <ellipse cx={m.x - 3} cy={m.y - 3} rx={3} ry={2} fill="white" opacity={0.5}/>
      <text x={m.x} y={m.y - 13} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1e3a8a" stroke="white" strokeWidth={3} paintOrder="stroke">CTN</text>
    </g>);
}

// potentiomètre (pages « Guidez-moi » seulement) : à cheval sur la rainure, pattes des bouts a et b d'un côté, patte du milieu c en face
function Potentiometre({ c, G, sel, cible }) {
  const a = xyDe(c.a, G), b = xyDe(c.b, G), k = xyDe(c.c, G);
  const m = { x: (a.x + b.x) / 2, y: (a.y + k.y) / 2 }, h = k.y - a.y - 14;
  return (
    <g>
      {(sel || cible) && <circle cx={m.x} cy={m.y} r={34} fill="#f59e0b" opacity={0.3}/>}
      {[a, b].map((p, i) => <path key={i} d={`M ${p.x} ${p.y} L ${p.x} ${m.y}`} stroke="#94a3b8" strokeWidth={3} fill="none"/>)}
      <path d={`M ${k.x} ${k.y} L ${k.x} ${m.y}`} stroke="#94a3b8" strokeWidth={3} fill="none"/>
      <rect x={a.x - 4} y={m.y - h / 2} width={b.x - a.x + 8} height={h} rx={6} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={1.5}/>
      <circle cx={m.x} cy={m.y} r={Math.min(13, h / 2 - 2)} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.5}/>
      <line x1={m.x} y1={m.y} x2={m.x + 7} y2={m.y - 7} stroke="#1f2937" strokeWidth={3} strokeLinecap="round"/>
    </g>);
}

// photorésistance (pages « Guidez-moi » seulement) : pastille claire et piste en zigzag
function Photoresistance({ c, G, sel, cible }) {
  const a = xyDe(c.a, G), b = xyDe(c.b, G);
  const m = { x: (a.x + b.x) / 2, y: a.y - 18 };
  return (
    <g>
      {(sel || cible) && <circle cx={m.x} cy={m.y} r={26} fill="#f59e0b" opacity={0.3}/>}
      <path d={`M ${a.x} ${a.y} L ${m.x - 6} ${m.y} M ${b.x} ${b.y} L ${m.x + 6} ${m.y}`} stroke="#94a3b8" strokeWidth={3} fill="none"/>
      <circle cx={m.x} cy={m.y} r={14} fill="#fde8c8" stroke="#b45309" strokeWidth={2}/>
      <path d={`M ${m.x - 8} ${m.y - 6} h 14 l -12 4 h 12 l -12 4 h 12 l -12 4 h 14`} stroke="#c2410c" strokeWidth={1.8} fill="none"/>
      <text x={m.x} y={m.y - 19} textAnchor="middle" fontSize={12} fontWeight={700} fill="#92400e">LDR</text>
    </g>);
}

// ---------- carte Uno (dessin simplifié) ----------
function Carte({ G, ev, t, cibles, hautes, txrx }) {
  // txrx (facultatif, série B) : { tx, rx } imposent l'état des LED TX et RX ; sans lui, TX clignote (comportement de la sim 462)
  const on = !!ev.alimentee, tx = txrx ? !!txrx.tx : on && !reduitMouvement() ? (t % 500) < 90 : false, rx = txrx ? !!txrx.rx : false;
  const broche = (b, x, y, haut) => {
    const actif = M.BROCHES_UTILES.has(b), pos = `P:${b}`, cib = cibles.has(pos), hl = hautes.has(pos);
    return (
      <g key={b}>
        {(cib || hl) && <circle cx={x} cy={y} r={10} fill={cib ? '#f59e0b' : '#0ea5e9'} opacity={0.5} className={cib ? 'aa-pulse' : undefined}/>}
        <rect x={x - 6} y={y - 6} width={12} height={12} rx={1.5} fill="#111827"/>
        <rect x={x - 2.6} y={y - 2.6} width={5.2} height={5.2} fill={actif ? '#d4a017' : '#6b7280'}/>
        <text transform={`translate(${x + 4.5} ${haut ? y + 13 : y - 13}) rotate(-90)`} textAnchor={haut ? 'end' : 'start'} fontSize={13} fontWeight={700}
          fill={actif ? 'white' : '#a5d8dc'}>{M.etiquetteBroche(b)}</text>
      </g>);
  };
  return (
    <g transform={`translate(${G.bx} ${G.by})`}>
      <rect x={3} y={5} width={BW} height={BH} rx={12} fill="#0f172a" opacity={0.15}/>
      <rect x={0} y={0} width={BW} height={BH} rx={12} fill="url(#aa-pcb)" stroke="#04545c" strokeWidth={1.5}/>
      {[[14, 14], [BW - 14, 52], [14, BH - 14], [BW - 14, BH - 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#e2e8f0" stroke="#94a3b8"/>)}
      {/* prise USB et prise d'alimentation */}
      <rect x={-20} y={34} width={64} height={58} rx={4} fill="url(#aa-metal)" stroke="#64748b"/>
      <rect x={-12} y={48} width={30} height={30} rx={3} fill="#334155"/>
      <text x={12} y={110} textAnchor="middle" fontSize={13} fontWeight={700} fill="white">USB</text>
      <rect x={-14} y={168} width={58} height={50} rx={5} fill="#111827"/>
      <circle cx={10} cy={193} r={9} fill="#374151"/>
      {/* bouton RESET */}
      <rect x={56} y={10} width={22} height={22} rx={4} fill="#cbd5e1"/><circle cx={67} cy={21} r={6.5} fill="#ef4444"/>
      {/* microcontrôleur */}
      <rect x={190} y={112} width={196} height={32} rx={3} fill="#111827"/>
      {Array.from({ length: 14 }, (_, i) => <g key={i}><rect x={196 + i * 13.5} y={107} width={5} height={5} fill="#cbd5e1"/><rect x={196 + i * 13.5} y={144} width={5} height={5} fill="#cbd5e1"/></g>)}
      {/* LED de la carte */}
      {[['L', 82, ev.ledCarte && ev.ledCarte.L ? '#f59e0b' : '#7c5a1e'], ['TX', 116, tx ? '#fbbf24' : '#6b5a1e'], ['RX', 150, rx ? '#fbbf24' : '#6b5a1e']].map(([n, x, f]) => (
        <g key={n}><rect x={x - 7} y={118} width={14} height={8} rx={1.5} fill={f}/><text x={x} y={143} textAnchor="middle" fontSize={13} fontWeight={700} fill="white">{n}</text></g>))}
      <g>
        {on && <circle cx={403} cy={100} r={13} fill="url(#aa-haloVert)"/>}
        <rect x={396} y={96} width={14} height={8} rx={1.5} fill={on ? '#4ade80' : '#14532d'}/>
        <text x={403} y={120} textAnchor="middle" fontSize={13} fontWeight={700} fill="white">ON</text>
      </g>
      {/* connecteurs */}
      <rect x={XH.AREF - 9} y={YH - 9} width={XH.D8 - XH.AREF + 18} height={18} rx={2} fill="#1f2937"/>
      <rect x={XH.D7 - 9} y={YH - 9} width={XH.D0 - XH.D7 + 18} height={18} rx={2} fill="#1f2937"/>
      <rect x={XB.IOREF - 9} y={YB - 9} width={XB.VIN - XB.IOREF + 18} height={18} rx={2} fill="#1f2937"/>
      <rect x={XB.A0 - 9} y={YB - 9} width={XB.A5 - XB.A0 + 18} height={18} rx={2} fill="#1f2937"/>
      <text x={(XH.D13 + XH.D0) / 2} y={92} textAnchor="middle" fontSize={12} fontWeight={700} fill="white" opacity={0.9}>BROCHES NUMÉRIQUES (~ : PWM)</text>
      <text x={XB.VIN + 6} y={166} textAnchor="end" fontSize={12} fontWeight={700} fill="white" opacity={0.9}>ALIMENTATION</text>
      <text x={XB.A0 - 6} y={166} textAnchor="start" fontSize={12} fontWeight={700} fill="white" opacity={0.9}>ANALOGIQUES</text>
      {M.BROCHES_HAUT.filter(b => b !== '|').map(b => broche(b, XH[b], YH, true))}
      {M.BROCHES_BAS.filter(b => b !== '|').map(b => broche(b, XB[b], YB, false))}
    </g>);
}

// ---------- plaque d'essai ----------
function Plaque({ G, hautes, cibles }) {
  const trou = (pos, x, y) => {
    const h = hautes.has(pos), cb = cibles.has(pos);
    return (
      <g key={pos}>
        {cb && <circle cx={x} cy={y} r={9} fill="#f59e0b" opacity={0.55} className="aa-pulse"/>}
        <rect x={x - 4.3} y={y - 4.3} width={8.6} height={8.6} rx={1.8} fill={h ? '#0284c7' : '#64748b'}/>
      </g>);
  };
  const bandesH = []; // surbrillance des bandes reliées
  const vus = new Set();
  for (const pos of hautes) {
    const p = M.lirePos(pos); if (!p || p.type === 'broche') continue;
    const k = M.bandeDe(pos); if (vus.has(k)) continue; vus.add(k);
    if (p.type === 'rail') { const y = RANGY[p.rail]; bandesH.push(<rect key={k} x={COLX(1) - 12} y={y - 10} width={COLX(M.NCOL) - COLX(1) + 24} height={20} rx={9} fill="#38bdf8" opacity={0.28}/>); }
    else { const rs = p.haut ? M.RANGS_HAUT : M.RANGS_BAS; const y1 = RANGY[rs[0]], y2 = RANGY[rs[4]]; bandesH.push(<rect key={k} x={COLX(p.col) - 11} y={y1 - 11} width={22} height={y2 - y1 + 22} rx={9} fill="#38bdf8" opacity={0.3}/>); }
  }
  return (
    <g transform={`translate(${G.px} ${G.py})`}>
      <rect x={3} y={5} width={PW} height={PH} rx={10} fill="#0f172a" opacity={0.12}/>
      <rect x={0} y={0} width={PW} height={PH} rx={10} fill="url(#aa-plaque)" stroke="#cbd5e1" strokeWidth={1.5}/>
      <rect x={8} y={RANGY.e + 12} width={PW - 16} height={RANGY.f - RANGY.e - 24} rx={4} fill="#e2e8f0"/>
      {/* lignes rouge et bleue des rails */}
      <line x1={22} x2={PW - 22} y1={8} y2={8} stroke="#dc2626" strokeWidth={2.5}/><line x1={22} x2={PW - 22} y1={53} y2={53} stroke="#2563eb" strokeWidth={2.5}/>
      <line x1={22} x2={PW - 22} y1={332} y2={332} stroke="#2563eb" strokeWidth={2.5}/><line x1={22} x2={PW - 22} y1={380} y2={380} stroke="#dc2626" strokeWidth={2.5}/>
      {[['h+', '+', '#dc2626'], ['h-', '−', '#2563eb'], ['b-', '−', '#2563eb'], ['b+', '+', '#dc2626']].map(([r, s, c]) => (
        <g key={r}><text x={12} y={RANGY[r] + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill={c}>{s}</text><text x={PW - 12} y={RANGY[r] + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill={c}>{s}</text></g>))}
      {bandesH}
      {Array.from({ length: M.NCOL }, (_, i) => <text key={i} x={COLX(i + 1)} y={RANGY.a - 11} textAnchor="middle" fontSize={13} fill="#64748b" fontWeight={700}>{i + 1}</text>)}
      {[...M.RANGS_HAUT, ...M.RANGS_BAS].map(r => <text key={r} x={14} y={RANGY[r] + 4.5} textAnchor="middle" fontSize={13} fill="#64748b" fontWeight={700}>{r}</text>)}
      {M.RAILS.map(r => Array.from({ length: M.NCOL }, (_, i) => trou(`${r}${i + 1}`, COLX(i + 1), RANGY[r])))}
      {[...M.RANGS_HAUT, ...M.RANGS_BAS].map(r => Array.from({ length: M.NCOL }, (_, i) => trou(`${r}${i + 1}`, COLX(i + 1), RANGY[r])))}
    </g>);
}

// ---------- scène complète ----------
// props : montage, ev (résultat de evaluer), t (ms), etroit, hautes (positions surlignées : liaisons), cibles (positions ou ids à toucher),
// selection (id), depart (position de départ d'un fil en cours), onTrou(pos), onComposant(id), prioriteComposants, chauffe, aria, maxWidth
export function AtelierScene({ montage, ev, t = 0, etroit, hautes = [], cibles = [], selection = null, depart = null, onTrou, onComposant, prioriteComposants = false, chauffe = false, aria, cachees = [], plaque = true, txrx, estompes = [] }) {
  const G = geometrie(etroit);
  const svgRef = useRef(null);
  const [pointeur, setPointeur] = useState(null);
  const setH = new Set(hautes), setC = new Set(cibles);
  const ledsEtat = Object.fromEntries((ev.leds || []).map(l => [l.id, l]));
  const composantPres = (X, Y) => {
    let best = null, d0 = 22 * 22;
    for (const c of montage) {
      const a = xyDe(c.a, G), b = xyDe(c.b, G);
      let m;
      if (c.type === 'fil') m = milieuFil(a, b);
      else if (c.type === 'res') m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 10 };   // même point que le dessin
      else m = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - (c.type === 'led' ? 24 : 16) };
      const d = (m.x - X) ** 2 + (m.y - Y) ** 2;
      if (d < d0) { d0 = d; best = c.id; }
    }
    return best;
  };
  const appui = e => {
    if (!svgRef.current) return;
    const { X, Y } = coordSvg(svgRef.current, e);
    if (prioriteComposants && onComposant) { const id = composantPres(X, Y); if (id) { onComposant(id); return; } }
    const pos = plusProche(X, Y, G);
    if (pos && onTrou) { onTrou(pos); return; }
    if (onComposant) { const id = composantPres(X, Y); if (id) onComposant(id); }
  };
  const bouge = e => { if (!depart || !svgRef.current) return; const { X, Y } = coordSvg(svgRef.current, e); setPointeur({ x: X, y: Y, pour: depart }); };
  const visibles = montage.filter(c => !cachees.includes(c.id));
  const ordre = [...visibles.filter(c => c.type !== 'fil'), ...visibles.filter(c => c.type === 'fil')];
  const dep = depart ? xyDe(depart, G) : null;
  return (
    <svg ref={svgRef} className="sans-zoom" viewBox={`0 0 ${G.W} ${G.H}`} width="100%" role="img" aria-label={aria}
      style={{ display: 'block', margin: '0 auto', maxWidth: etroit ? 520 : 800, touchAction: 'manipulation', userSelect: 'none', cursor: onTrou || onComposant ? 'pointer' : 'default' }}
      onPointerDown={appui} onPointerMove={bouge}>
      <defs>
        <linearGradient id="aa-pcb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b8f9a"/><stop offset="1" stopColor="#06707a"/></linearGradient>
        <linearGradient id="aa-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
        <linearGradient id="aa-plaque" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset="1" stopColor="#f1f5f9"/></linearGradient>
        <linearGradient id="aa-res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5e1b8"/><stop offset="1" stopColor="#d9b77c"/></linearGradient>
        <radialGradient id="aa-halo"><stop offset="0" stopColor="#fecaca" stopOpacity="1"/><stop offset="0.45" stopColor="#f87171" stopOpacity="0.55"/><stop offset="1" stopColor="#ef4444" stopOpacity="0"/></radialGradient>
        <radialGradient id="aa-haloVert"><stop offset="0" stopColor="#bbf7d0"/><stop offset="1" stopColor="#4ade80" stopOpacity="0"/></radialGradient>
        <radialGradient id="aa-chaud"><stop offset="0" stopColor="#fb923c" stopOpacity="0.8"/><stop offset="1" stopColor="#f97316" stopOpacity="0"/></radialGradient>
      </defs>
      <style>{`.aa-pulse { animation: aa-pulse 1.4s ease-in-out infinite; } @keyframes aa-pulse { 50% { opacity: .15; } } @media (prefers-reduced-motion: reduce) { .aa-pulse { animation: none; } }`}</style>
      <rect x={0} y={0} width={G.W} height={G.H} fill="#f8fafc" rx={14}/>
      <Carte G={G} ev={ev} t={t} cibles={setC} hautes={setH} txrx={txrx}/>
      {plaque && <Plaque G={G} hautes={setH} cibles={setC}/>}
      {ordre.map(c => {
        const dessin = (() => {
        const props = { c, G, sel: selection === c.id, cible: setC.has(c.id) };
        if (c.type === 'fil') return <Fil key={c.id} {...props}/>;
        if (c.type === 'res') return <Resistance key={c.id} {...props}/>;
        if (c.type === 'led') return <Led key={c.id} {...props} etat={ledsEtat[c.id] ? ledsEtat[c.id].etat : 'eteinte'} I={ledsEtat[c.id] ? ledsEtat[c.id].I : 0} t={t} force={ledsEtat[c.id] ? ledsEtat[c.id].force : undefined}/>;
        if (c.type === 'ctn') return <Ctn key={c.id} {...props} chauffe={chauffe}/>;
        if (c.type === 'pot') return <Potentiometre key={c.id} {...props}/>;
        if (c.type === 'ldr') return <Photoresistance key={c.id} {...props}/>;
        return null;
        })();
        // « estompes » (pages « Guidez-moi ») : les pièces déjà posées passent en gris, seule la nouvelle reste en couleur
        return estompes.includes(c.id) ? <g key={c.id} style={{ filter: 'grayscale(1)', opacity: 0.42 }}>{dessin}</g> : dessin;
      })}
      {dep && <g>
        <circle cx={dep.x} cy={dep.y} r={10} fill="none" stroke="#0ea5e9" strokeWidth={3}/>
        {pointeur && pointeur.pour === depart && <path d={chemin(dep, { ...pointeur, dir: -1, surPlaque: true })} fill="none" stroke="#0ea5e9" strokeWidth={4} strokeDasharray="7 6" strokeLinecap="round"/>}
      </g>}
    </svg>);
}

// ---------- écran de l'ordinateur : logiciel simplifié, inspiré de l'IDE Arduino ----------
export function Ordinateur({ ev, t, lit = 'A0', moniteur = true, titre = 'Logiciel Arduino (vue simplifiée)', lireAvant = null }) {
  const port = !!ev.port;
  const k = Math.floor(t / 500);
  const lignes = [];
  // les 6 derniers messages (un toutes les 500 ms) ; lireAvant(dt) donne la valeur lue dt millisecondes plus tôt
  if (port && moniteur) for (let i = Math.max(0, k - 5); i <= k; i++) {
    const l = ev.lectures && ev.lectures[lit];
    const N = lireAvant ? lireAvant((k - i) * 500 + (t % 500)) : !l ? null : l.flottant ? M.lectureFlottante(i * 500) : l.N;
    lignes.push(`${lit} = ${N == null ? '?' : N}`);
  }
  return (
    <div role="group" aria-label="Écran de l’ordinateur relié à la carte" style={{ borderRadius: 12, border: '2px solid #334155', background: '#0f172a', overflow: 'hidden', fontSize: 14 }}>
      <div style={{ background: '#1e293b', color: '#e2e8f0', padding: '6px 10px', fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span aria-hidden="true" style={{ display: 'inline-flex', gap: 4 }}>{['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 9, height: 9, borderRadius: 9, background: c, display: 'inline-block' }}/>)}</span>
        <span>{titre}</span>
      </div>
      <div style={{ background: '#e2e8f0', color: '#0f172a', padding: '6px 10px', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span><strong>Carte :</strong> Arduino Uno</span>
        <span><strong>Port :</strong> {port ? <span style={{ color: '#15803d', fontWeight: 700 }}>COM3 (Arduino Uno)</span> : <span style={{ color: '#b91c1c', fontWeight: 700 }}>aucun port trouvé</span>}</span>
      </div>
      {moniteur && <div style={{ padding: '8px 10px', minHeight: 132, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: '#a7f3d0', lineHeight: 1.45 }} aria-live="off">
        <div style={{ color: '#94a3b8', fontSize: 12.5, marginBottom: 4 }}>Moniteur série · 9600 bauds</div>
        {port ? lignes.map((l, i) => <div key={i} style={{ opacity: 0.45 + 0.55 * (i + 1) / lignes.length }}>{l}</div>)
          : <div style={{ color: '#fca5a5', fontFamily: 'system-ui, sans-serif' }}>La carte n’est plus vue par l’ordinateur : aucun message ne peut arriver.</div>}
      </div>}
    </div>);
}
