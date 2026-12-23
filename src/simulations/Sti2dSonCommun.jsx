/* eslint-disable react-refresh/only-export-components */
// Appareils communs aux simulations de son de STI2D (474, 475, puis les suivantes). Rien ici n'est propre à une simulation.
//   <Analyseur panneaux={[…]} etroit={…} spot={…}/> : boîtier dont l'écran empile un ou plusieurs panneaux.
//      Signal  : { type: 'signal', courbes: [{ f: t => u, couleur, ep, tirets, opacite }], tmax: 0.010 (s), pasT: 0.001, yMin, yMax, pas: 1, fin: 0.2, h: 120, nom, legende: [[texte, couleur]] }
//      Spectre : { type: 'spectre', raies: [{ f, a, couleur, nom, ombre, dx }], fMax: 1500, pasF: 250, finF: 50, aMax: 1.2, pas: 0.2, fin: 0.1, h: 130, nom, zone: [fMin, fMax], legende }
//         ombre : raie absente, en pointillé ; dx : décalage en pixels pour comparer deux raies de même fréquence ; zone : intervalle de fréquences transmis.
//      n : nombre de points calculés sur la courbe (360 par défaut ; plus pour un signal très bref).
//      Chaque panneau accepte sansAxe: true (pas de graduations en bas, pour empiler des courbes de même durée) et calque: ({ X, Y, x0, x1, y0, y1 }) => éléments SVG (poignées, flèches). plat : panneaux aplatis sur téléphone (par défaut s'il y en a deux). spot : instant (s) d'un point lumineux sur la première courbe de chaque signal.
//      Amplitudes en volts, jamais en décibels ici ; unité et nom d'axe : propriété nom.
//   <Sonometre texte unite/> : <g> de 92 × 190.
//   <HautParleur dep={-1…1}/> : <g> de 104 × 150, haut-parleur en coupe, dep = position de la membrane ; <Air f={t => …} t x0 x1 y0 y1 retard/> : tranches d'air poussées par la membrane.
//   <Ecoute sons={[{ id, nom, comps: [{ f, a, av }], gain, rythme, bruit, timbre }]}/> : boutons d'écoute, volume plafonné, arrêt en quittant l'étape (donner une key par étape). comps change : le son suit. bruit: true joue un bruit ; timbre: 'violon', 'flute'… ajoute l'attaque et le vibrato (PROFILS_AUDIO).
import { useEffect, useId, useRef, useState } from "react";
import { KIT, stylePetitBouton } from "../commun";
import { Pic } from "../Pictos";
import { useAudio } from "./useAudioSon";
import { nbf } from "./sti1SignauxModele";

const ENCRE = '#0f172a', ECRAN = '#0e2836';
export const COUL_RANG = ['#fb923c', '#facc15', '#38bdf8', '#f472b6', '#4ade80', '#c4b5fd'];   // indice 0 : composante continue ; puis rangs 1 à 5
const halo = { stroke: ECRAN, strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const suite = (a, b, pas) => { const l = []; for (let k = Math.ceil(a / pas - 1e-6); k * pas <= b + pas * 1e-6; k++) l.push(k * pas); return l; };
const dec = pas => (pas >= 1 ? 0 : pas >= 0.1 ? 1 : 2);
const multiple = (v, pas) => Math.abs(v / pas - Math.round(v / pas)) < 1e-6;

// ═════════════════════ ANALYSEUR : signal et spectre d'amplitude ═════════════════════
const W = 460, G = 50, D = 30, TITRE = 33, PIED = 42;
const pied = p => (p.sansAxe ? 10 : PIED);
// Sur téléphone, le site limite la hauteur du schéma collé en bas : deux panneaux y sont plus plats, pour que les textes restent lisibles.
const hauteurSeule = (p, etroit) => p.h ?? (p.type === 'signal' ? (etroit ? 118 : 132) : (etroit ? 126 : 144));
export function Analyseur({ panneaux, etroit = false, spot = null, marge, maxWidth = 540, plat = panneaux.length === 2, label, svgRef, gestes = {} }) {
  const id = useId().replace(/:/g, ''), haut = marge ?? (etroit ? 42 : 0);
  const hauteur = (p, e) => (e && plat ? Math.min(86, hauteurSeule(p, e)) : hauteurSeule(p, e));
  const pos = panneaux.reduce((l, p) => [...l, l[l.length - 1] + TITRE + hauteur(p, etroit) + pied(p) + 6], [8]), H = pos[pos.length - 1] + 2;
  const dessine = (p, i) => {
    const h = hauteur(p, etroit), y0 = pos[i] + TITRE, y1 = y0 + h, x0 = G, x1 = W - D, sig = p.type === 'signal';
    const xM = sig ? p.tmax : p.fMax, yMin = sig ? p.yMin : 0, yMax = sig ? p.yMax : p.aMax, pasX = sig ? p.pasT : p.pasF;
    const X = v => x0 + v / xM * (x1 - x0), Y = v => y1 - (v - yMin) / (yMax - yMin) * h;
    const xs = suite(0, xM, pasX), xf = p.finF ? suite(0, xM, p.finF) : p.finT ? suite(0, xM, p.finT) : [], ys = suite(yMin, yMax, p.pas), saut = h / (ys.length - 1) < 17 ? 2 : 1, yf = p.fin ? suite(yMin, yMax, p.fin) : [];
    const N = p.n || 360, pts = c => { let s = ''; for (let k = 0; k <= N; k++) { const u = c.f(xM * k / N); if (Number.isFinite(u)) s += `${X(xM * k / N).toFixed(1)},${Y(u).toFixed(1)} `; } return s; };
    const nomX = sig ? 'temps t (ms)' : 'fréquence f (Hz)', nomY = p.nom || (sig ? 'tension u (V)' : 'amplitude (V)');
    return (
      <g key={i}>
        <rect x="8" y={pos[i]} width={W - 16} height={TITRE + h + pied(p)} rx="8" fill="#0b1f2a"/>
        <rect x={x0} y={y0} width={x1 - x0} height={h} fill={ECRAN}/>
        {p.zone && <g><rect x={X(Math.min(xM, p.zone[0]))} y={y0} width={Math.max(0, X(Math.min(xM, p.zone[1])) - X(Math.min(xM, p.zone[0])))} height={h} fill="#22c55e" opacity="0.2"/>
          {p.zone.map(f => f <= xM && <line key={f} x1={X(f)} x2={X(f)} y1={y0} y2={y1} stroke="#4ade80" strokeWidth="2.4" strokeDasharray="7 4"/>)}</g>}
        {yf.map(v => <line key={`yf${v}`} x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#1f3f52" strokeWidth="0.8"/>)}
        {xf.map(v => <line key={`xf${v}`} x1={X(v)} x2={X(v)} y1={y0} y2={y1} stroke="#1f3f52" strokeWidth="0.8"/>)}
        {ys.map(v => <g key={`y${v}`}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke={sig && Math.abs(v) < 1e-9 ? '#a8c4d2' : '#4d7183'} strokeWidth={sig && Math.abs(v) < 1e-9 ? 1.6 : 1}/>
          <text x={x0 - 6} y={Y(v) + 5} textAnchor="end" fontSize="15" fill="#e2e8f0">{Math.round(v / p.pas) % saut ? '' : nbf(v, dec(p.pas))}</text></g>)}
        {xs.map(v => <g key={`x${v}`}><line x1={X(v)} x2={X(v)} y1={y0} y2={y1} stroke="#4d7183"/>
          <text x={X(v)} y={y1 + 18} textAnchor="middle" fontSize="15" fill="#e2e8f0">{p.sansAxe ? '' : sig ? nbf(v * 1000, multiple(pasX * 1000, 1) ? 0 : 1) : nbf(v, 0)}</text></g>)}
        <line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#cbd5e1" strokeWidth="1.6"/><line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#cbd5e1" strokeWidth="1.6"/>
        <clipPath id={`${id}${i}`}><rect x={x0} y={y0 - 1} width={x1 - x0} height={h + 2}/></clipPath>
        {sig && <g clipPath={`url(#${id}${i})`}>{p.courbes.map((c, k) => <polyline key={k} points={pts(c)} fill="none" stroke={c.couleur || '#f8fafc'} strokeWidth={c.ep || 3} strokeDasharray={c.tirets} opacity={c.opacite ?? 1} strokeLinejoin="round"/>)}</g>}
        {sig && spot !== null && spot <= p.tmax && <g><circle cx={X(spot)} cy={Y(p.courbes[0].f(spot))} r="9" fill="#fff" opacity="0.25"/><circle cx={X(spot)} cy={Y(p.courbes[0].f(spot))} r="4.5" fill="#fff"/></g>}
        {!sig && p.raies.map((r, k) => { const x = X(r.f) + (r.dx || 0), y = Y(Math.min(r.a, p.aMax)), c = r.couleur || '#facc15';
          return r.f > p.fMax + 1e-6 ? null : <g key={k} data-raie={r.f}>
            {r.ombre ? <rect x={x - 3.5} y={y} width="7" height={y1 - y} fill="none" stroke={c} strokeWidth="1.6" strokeDasharray="4 3" opacity="0.75"/> : <rect x={x - 3.5} y={y} width="7" height={Math.max(0, y1 - y)} rx="1.5" fill={c}/>}
            {r.nom && <text x={x + (r.f === 0 ? 8 : 0)} y={y - 7} textAnchor={r.f === 0 ? 'start' : 'middle'} fontSize="15" fontWeight="800" fill={c} {...halo}>{r.nom}</text>}</g>; })}
        {p.calque && p.calque({ X, Y, x0, x1, y0, y1 })}
        <text x="16" y={pos[i] + 20} fontSize="15.5" fontWeight="800" fill="#f8fafc">{nomY}</text>
        {p.legende && <text x={34 + nomY.length * 8.2} y={pos[i] + 20} fontSize="15" fontWeight="800">{p.legende.map(([n, c], k) => <tspan key={n} fill={c} dx={k ? 14 : 0}>{n}</tspan>)}</text>}
        <text x={x1} y={y1 + 36} textAnchor="end" fontSize="15" fontWeight="700" fill="#cbd5e1">{p.sansAxe ? '' : nomX}</text>
      </g>);
  };
  return (
    <svg ref={svgRef} viewBox={`0 ${-haut} ${W} ${H + haut}`} role="img" style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', touchAction: 'manipulation' }} {...gestes}
      aria-label={label || `Analyseur : ${panneaux.map(p => (p.type === 'signal' ? 'signal en fonction du temps' : `spectre d’amplitude, ${p.raies.filter(r => !r.ombre).length} raie(s)`)).join(' ; ')}.`}>
      <defs><linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient></defs>
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="13" fill={`url(#${id}c)`} stroke="#94a3b8" strokeWidth="1.5"/>
      {panneaux.map(dessine)}
    </svg>);
}

// ═════════════════════ HAUT-PARLEUR EN COUPE ET AIR ═════════════════════
export function HautParleur({ dep = 0 }) {
  const id = useId().replace(/:/g, ''), d = 6.5 * dep;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a16207"/><stop offset="1" stopColor="#713f12"/></linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset="0.5" stopColor="#e2e8f0"/><stop offset="1" stopColor="#64748b"/></linearGradient>
      </defs>
      {/* caisse en bois, ouverte devant la membrane */}
      <path d="M96,0 H8 Q0,0 0,8 V142 Q0,150 8,150 H96 V122 H88 V140 H10 V10 H88 V28 H96 Z" fill={`url(#${id}b)`} stroke="#422006" strokeWidth="1.5"/>
      <rect x="10" y="10" width="78" height="130" fill="#fef3c7"/>
      {/* armature et aimant, fixes */}
      <path d="M88,24 L50,48 M88,126 L50,102" stroke="#475569" strokeWidth="4"/>
      <rect x="16" y="46" width="34" height="20" rx="2" fill={`url(#${id}a)`} stroke="#334155" strokeWidth="1.2"/><rect x="16" y="84" width="34" height="20" rx="2" fill={`url(#${id}a)`} stroke="#334155" strokeWidth="1.2"/>
      <rect x="12" y="46" width="6" height="58" fill="#475569"/><rect x="18" y="70" width="28" height="10" fill="#64748b"/>
      {/* bobine et membrane, mobiles */}
      <g transform={`translate(${d.toFixed(2)} 0)`}>
        <path d="M34,68 H58 M34,82 H58" stroke="#c2410c" strokeWidth="3.5"/>
        <path d="M56,67 L86,34 M56,83 L86,116" stroke="#0f172a" strokeWidth="5" strokeLinecap="round"/><path d="M57,66 Q74,75 57,84" fill="#334155" stroke="#0f172a" strokeWidth="2"/>
      </g>
      {/* suspension souple */}
      <path d={`M92,26 Q${(96 + d / 2).toFixed(1)},24 ${(86 + d).toFixed(1)},34 M92,124 Q${(96 + d / 2).toFixed(1)},126 ${(86 + d).toFixed(1)},116`} fill="none" stroke="#1e293b" strokeWidth="4" strokeLinecap="round"/>
    </g>);
}
// Tranches d'air : chacune refait le mouvement de la membrane avec un retard (le son se propage)
export function Air({ f, t, x0, x1, y0, y1, retard, n = 15, amplitude = 6.5, couleur = '#0369a1' }) {
  return <g stroke={couleur} strokeWidth="2.6" strokeLinecap="round">{Array.from({ length: n }, (_, i) => { const p = i / (n - 1), x = x0 + p * (x1 - x0) + amplitude * (1 - 0.35 * p) * f(t - p * retard), m = 10 * p; return <line key={i} x1={x} x2={x} y1={y0 + 10 - m} y2={y1 - 10 + m} opacity={0.75 - 0.45 * p}/>; })}</g>;
}

// ═════════════════════ ÉCOUTE ═════════════════════
export function Ecoute({ sons, note = true, onJoue, nomVolume = 'Volume' }) {
  const audio = useAudio(), [id, setId] = useState(null), [vol, setVol] = useState(40);
  const actif = audio.joue ? sons.find(s => s.id === id) : null, etat = s => ({ comps: s.comps, gain: s.gain, rythme: s.rythme, bruit: !!s.bruit, vol, naturel: !!s.timbre, cle: s.timbre });
  const cle = actif ? JSON.stringify([actif.comps, actif.gain, actif.bruit, actif.timbre]) : '', { maj } = audio, ref = useRef(null);
  useEffect(() => { ref.current = actif ? etat(actif) : null; });
  useEffect(() => { if (ref.current) maj(ref.current); }, [cle, vol, maj]);
  const appuyer = s => { if (actif && actif.id === s.id) { audio.arreter(); setId(null); onJoue?.(null); } else { setId(s.id); audio.demarrer(etat(s)); onJoue?.(s.id); } };
  return (
    <div role="group" aria-label="Écoute" style={{ margin: '10px 0 4px', padding: '8px 10px', borderRadius: 12, border: `1px solid ${KIT.bord}`, background: '#eff6ff' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {sons.map(s => { const a = !!actif && actif.id === s.id; return <button key={s.id} type="button" aria-pressed={a} data-ecoute={s.id} onClick={() => appuyer(s)} style={{ ...stylePetitBouton(a, '#0369a1'), minHeight: 44, fontSize: 14.5 }}><Pic n="signal"/>{a ? 'Arrêter' : s.nom}</button>; })}
        <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, display: 'inline-flex', alignItems: 'center', gap: 6 }}>{nomVolume}
          <input type="range" min="10" max="100" step="10" value={vol} aria-label="Volume d’écoute" aria-valuetext={`${vol} pour cent`} onChange={ev => setVol(+ev.target.value)} style={{ width: 92, minHeight: 34 }}/></label>
      </div>
      {note && <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}>Casque conseillé, à volume modéré. Rien à écouter pour répondre : tout est aussi à l’écran.</div>}
      {audio.erreur && <div role="status" style={{ fontSize: 13.5, color: '#b91c1c', marginTop: 4 }}>{audio.erreur}</div>}
    </div>);
}
// ═════════════════════ SONOMÈTRE ═════════════════════
// <g> de 92 × 190 : bonnette en mousse sur le micro, boîtier, écran. texte : valeur affichée (chaîne) ; unite : « dB(A) » ou « dB ».
export function Sonometre({ texte, unite = 'dB(A)' }) {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1e293b"/><stop offset="0.4" stopColor="#475569"/><stop offset="1" stopColor="#0f172a"/></linearGradient>
        <radialGradient id={`${id}m`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#64748b"/><stop offset="1" stopColor="#111827"/></radialGradient>
      </defs>
      {/* micro : bonnette anti-vent */}
      <rect x="39" y="34" width="14" height="22" fill="#94a3b8" stroke="#334155"/>
      <circle cx="46" cy="21" r="20" fill={`url(#${id}m)`}/>
      {[[36, 14], [46, 9], [55, 17], [40, 25], [51, 29], [57, 27], [34, 26], [48, 19]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#94a3b8" opacity="0.7"/>)}
      {/* boîtier */}
      <path d="M14,52 H78 Q92,52 90,66 L84,178 Q83,190 70,190 H22 Q9,190 8,178 L2,66 Q0,52 14,52 Z" fill={`url(#${id}c)`} stroke="#020617" strokeWidth="1.5"/>
      <rect x="8" y="64" width="76" height="52" rx="5" fill="#d9f0dd" stroke="#0f172a" strokeWidth="1.5"/>
      <text x="46" y="92" textAnchor="middle" fontSize="23" fontWeight="800" fill={ENCRE} fontFamily="ui-monospace, monospace">{texte}</text>
      <text x="46" y="110" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>{unite}</text>
      {[[26, 136], [46, 136], [66, 136]].map(([x, y]) => <rect key={x} x={x - 8} y={y - 6} width="16" height="12" rx="4" fill="#94a3b8"/>)}
      <circle cx="46" cy="164" r="9" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.5"/>
    </g>);
}
export { ENCRE };
