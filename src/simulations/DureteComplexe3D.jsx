// Sim 431 : complexe ion métallique–EDTA en 3D, à faire tourner au doigt ou à la souris.
// Même moteur que le modèle moléculaire des sims 155 et 421 (geometrieScenes.jsx, Vue3D) : dessin SVG, projection orthographique
// (rotation autour de y puis de x), tri des éléments par profondeur, glisser pour tourner, flèches, « Vue de départ ».
// Modèle simplifié et idéalisé : voir dureteComplexeModele.js.
import { useState, useRef, useEffect, useId } from "react";
import { KIT, stylePetitBouton } from "../commun";
import { complexeEDTA, IONS } from "./dureteComplexeModele";

const RAD = Math.PI / 180;
function projeter(p, ry, rx) {                       // identique à geometrieScenes.jsx
  const cy = Math.cos(ry * RAD), sy = Math.sin(ry * RAD), cx = Math.cos(rx * RAD), sx = Math.sin(rx * RAD);
  const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
  return { x: x1, y: p[1] * cx - z1 * sx, z: p[1] * sx + z1 * cx };
}
const MODELE = complexeEDTA();
const COUL = { M: '#8b5cf6', N: '#3b82f6', O: '#ef4444', C: '#64748b' };
const RAY = { N: 0.27, O: 0.25, C: 0.2 };
const VIOLET = '#7c3aed';
const VUE0 = { ry: 44, rx: -36 };                    // vue presque selon un axe d'ordre 3 de l'octaèdre : les 6 liaisons forment une étoile

/** ion : 'Ca' ou 'Mg' ; choixIon : affiche les boutons Ca²⁺ / Mg²⁺ ; h : hauteur du dessin (unités SVG, largeur 340). */
export function Complexe3D({ ion: ion0 = 'Ca', choixIon = false, h = 300, maxWidth = 420 }) {
  const uid = useId().replace(/:/g, '');
  const [vue, setVue] = useState(VUE0);
  const [ion, setIon] = useState(ion0);
  const [squelette, setSquelette] = useState(true);
  const [tourne, setTourne] = useState(false);
  const drag = useRef(null);
  const reduit = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (!tourne || reduit) return undefined;
    const id = setInterval(() => setVue(v => ({ ...v, ry: v.ry + 1.5 })), 40);
    return () => clearInterval(id);
  }, [tourne, reduit]);

  const W = 340, cx0 = W / 2, cy0 = h / 2, S = Math.min(70, (h / 2 - 12) / 2.35);
  const I = IONS[ion];
  const pr = p => { const q = projeter(p, vue.ry, vue.rx); return { x: cx0 + S * q.x, y: cy0 - S * q.y, z: q.z }; };
  const vis = MODELE.atomes.map((a, i) => i === 0 || squelette || a.role === 'donneur');
  const P = MODELE.atomes.map(a => pr(a.p));
  const rayon = (a, p) => S * (a.s === 'M' ? I.rayon : RAY[a.s]) * (1 + p.z * 0.06);
  const elems = [];
  // liaisons de coordination (ion → 6 donneurs) : violet, pointillés
  MODELE.coord.forEach(i => {
    const a = P[0], b = P[i];
    elems.push({ z: Math.min(a.z, b.z) - 0.02, el: <line key={`c${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={VIOLET} strokeWidth="3.2" strokeDasharray="6 4" strokeLinecap="round"/> });
  });
  // liaisons covalentes du squelette
  if (squelette) MODELE.liaisons.forEach(([i, j, o], k) => {
    const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    const decal = o === 2 ? [-3, 3] : [0];
    elems.push({ z: Math.min(a.z, b.z) - 0.01, el: <g key={`l${k}`}>{decal.map((d, t) => <line key={t} x1={a.x + nx * d} y1={a.y + ny * d} x2={b.x + nx * d} y2={b.y + ny * d} stroke="#94a3b8" strokeWidth={o === 2 ? 3 : 5} strokeLinecap="round"/>)}</g> });
  });
  // atomes
  MODELE.atomes.forEach((a, i) => {
    if (!vis[i]) return;
    const p = P[i], r = rayon(a, p);
    const txt = a.s === 'M' ? I.nom : a.s;
    const fs = a.s === 'M' ? Math.max(13, Math.min(20, r * 0.62)) : Math.max(13, Math.min(17, r * 0.95));
    elems.push({ z: p.z, el: <g key={`a${i}`}>
      <circle cx={p.x} cy={p.y} r={r} fill={`url(#g${uid}${a.s})`} stroke={a.s === 'M' ? '#5b21b6' : '#1e293b'} strokeWidth={a.s === 'M' ? 2 : 1.2}/>
      {a.s !== 'C' && <text x={p.x} y={p.y + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#fff" stroke="#0f172a" strokeWidth="2.2" strokeOpacity="0.45" paintOrder="stroke" style={{ pointerEvents: 'none' }}>{txt}</text>}
    </g> });
  });
  elems.sort((a, b) => a.z - b.z);
  const gradients = Object.entries(COUL).map(([s, c]) => <radialGradient key={s} id={`g${uid}${s}`} cx="35%" cy="32%" r="75%"><stop offset="0%" stopColor="#fff" stopOpacity="0.85"/><stop offset="45%" stopColor={c}/><stop offset="100%" stopColor={c}/></radialGradient>);
  const bouger = f => { setTourne(false); setVue(v => f(v)); };
  const bt = { ...stylePetitBouton(false, '#334155'), minWidth: 44, minHeight: 42, fontSize: 16, padding: '4px 10px' };
  const pastille = (c, t) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><span style={{ width: 14, height: 14, borderRadius: 7, background: c, display: 'inline-block', border: '1px solid #1e293b' }}/>{t}</span>;
  const aria = `Modèle 3D simplifié du complexe ${I.complexe} : l’ion ${I.nom} au centre, entouré par la molécule d’EDTA qui s’y lie par six atomes, deux atomes d’azote et quatre atomes d’oxygène, placés aux sommets d’un octaèdre. ${squelette ? 'Le squelette carboné de l’EDTA est dessiné.' : 'Seuls l’ion et les six atomes liés sont dessinés.'} Faites glisser pour tourner.`;
  return (
    <div style={{ maxWidth, margin: '0 auto' }}>
      {choixIon && <div role="group" aria-label="Ion central" style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 6 }}>
        {Object.entries(IONS).map(([k, v]) => <button key={k} onClick={() => setIon(k)} aria-pressed={ion === k} style={{ ...stylePetitBouton(ion === k, VIOLET), minHeight: 42, fontSize: 15 }}>{v.complexe} (ion {v.nom})</button>)}
      </div>}
      <svg className="sans-zoom" viewBox={`0 0 ${W} ${h}`} role="img" aria-label={aria} tabIndex={0} width="100%"
        style={{ display: 'block', background: '#fff', borderRadius: 12, border: `1px solid ${KIT.bord}`, touchAction: 'pan-y', cursor: 'grab' }}
        onPointerDown={e => { setTourne(false); drag.current = { x: e.clientX, y: e.clientY, ry: vue.ry, rx: vue.rx }; e.currentTarget.setPointerCapture?.(e.pointerId); }}
        onPointerMove={e => { const d = drag.current; if (!d) return; setVue({ ry: d.ry + (e.clientX - d.x) * 0.7, rx: e.pointerType === 'mouse' ? Math.max(-85, Math.min(85, d.rx + (e.clientY - d.y) * 0.7)) : d.rx }); }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onKeyDown={e => { if (e.key === 'ArrowLeft') bouger(v => ({ ...v, ry: v.ry - 15 })); else if (e.key === 'ArrowRight') bouger(v => ({ ...v, ry: v.ry + 15 })); else if (e.key === 'ArrowUp') bouger(v => ({ ...v, rx: Math.max(-85, v.rx - 15) })); else if (e.key === 'ArrowDown') bouger(v => ({ ...v, rx: Math.min(85, v.rx + 15) })); }}>
        <defs>{gradients}</defs>
        {elems.map(e => e.el)}
        <text x="12" y="24" fontSize="17" fontWeight="800" fill={KIT.txt}>{I.complexe}</text>
      </svg>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 6 }} role="group" aria-label="Tourner le complexe">
        <button style={bt} aria-label="Tourner vers la gauche" onClick={() => bouger(v => ({ ...v, ry: v.ry - 25 }))}>◀</button>
        <button style={bt} aria-label="Tourner vers la droite" onClick={() => bouger(v => ({ ...v, ry: v.ry + 25 }))}>▶</button>
        <button style={bt} aria-label="Basculer vers le haut" onClick={() => bouger(v => ({ ...v, rx: Math.max(-85, v.rx - 25) }))}>▲</button>
        <button style={bt} aria-label="Basculer vers le bas" onClick={() => bouger(v => ({ ...v, rx: Math.min(85, v.rx + 25) }))}>▼</button>
        {!reduit && <button style={{ ...bt, fontSize: 14 }} aria-pressed={tourne} onClick={() => setTourne(t => !t)}>{tourne ? '⏸ Arrêter' : '⟳ Tourner seul'}</button>}
        <button style={{ ...bt, fontSize: 14 }} onClick={() => { setTourne(false); setVue(VUE0); }}>Vue de départ</button>
      </div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 6 }}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14.5, color: KIT.txt, minHeight: 40 }}><input type="checkbox" checked={squelette} onChange={() => setSquelette(s => !s)}/>Montrer le squelette de l’EDTA</label>
      </div>
      <div style={{ display: 'flex', gap: '4px 14px', flexWrap: 'wrap', justifyContent: 'center', fontSize: 14.5, color: KIT.txt, marginTop: 4 }}>
        {pastille(COUL.M, `ion ${I.nom}`)}{pastille(COUL.N, 'azote N')}{pastille(COUL.O, 'oxygène O')}{squelette && pastille(COUL.C, 'carbone C')}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><svg width="26" height="8" aria-hidden="true"><line x1="1" y1="4" x2="25" y2="4" stroke={VIOLET} strokeWidth="3" strokeDasharray="6 4"/></svg>liaison avec l’ion</span>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center', marginTop: 4, lineHeight: 1.45 }}>Faites glisser le modèle (ou utilisez les flèches) pour le voir sous tous les angles. Modèle simplifié : géométrie idéalisée (octaèdre), atomes d’hydrogène non dessinés.</div>
    </div>);
}
