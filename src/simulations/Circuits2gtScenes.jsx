/* eslint-disable react-refresh/only-export-components -- géométrie partagée avec la simulation */
// Scène de la simulation 68 « Circuits électriques : intensité et tension » (2GT) : la même table, en montage réel ou en schéma normalisé.
//  Objets manipulables : lampes (dévisser), ampèremètre (à glisser d'un repère à l'autre), pointes du voltmètre (à glisser d'une borne à l'autre), bouton du générateur.
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { pointsSurFil } from "./elecOutils";
import * as M from "./circuits2gtModele";

const { NB, nbf, DIPOLES } = M;
export const ROUGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#7b2d8e', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const reduit = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ══════════ Géométrie : mêmes coordonnées pour le montage et pour le schéma ══════════
const YH = 105, YB = 330, XG = 95, W = 680, H = 392;
export const GEO = {
  serie: {
    fils: [{ k: 'I', pts: [[XG, 218], [XG, YH], [555, YH], [555, YB], [XG, YB], [XG, 218]] }],
    L1: { x: 340, y: YH, h: true }, L2: { x: 555, y: 218, h: false },
    bornes: [['gp', XG, 170, 'P', 'borne + du générateur'], ['1a', 292, YH, 'P', 'borne gauche de L₁'], ['1b', 388, YH, 'M', 'borne droite de L₁'], ['2a', 555, 170, 'M', 'borne haute de L₂'], ['2b', 555, 266, 'N', 'borne basse de L₂'], ['gn', XG, 266, 'N', 'borne − du générateur']],
    places: [['a', 196, YH, 'I', 'entre le générateur et L₁'], ['b', 475, YH, 'I', 'entre L₁ et L₂'], ['c', 325, YB, 'I', 'entre L₂ et le générateur']],
    volt: [325, 228], sens: [[246, YH, 'd'], [555, 296, 'b'], [212, YB, 'g']],
    mailles: [[128, 158, 350, 144]], u: { UG: [XG, 'v'], U1: [340, 'h'], U2: [555, 'v'] },
  },
  derivation: {
    fils: [{ k: 'I', pts: [[335, YB], [XG, YB], [XG, YH], [335, YH]] }, { k: 'I1', pts: [[335, YH], [335, YB]] }, { k: 'I2', pts: [[335, YH], [555, YH], [555, YB], [335, YB]] }],
    L1: { x: 335, y: 248, h: false }, L2: { x: 555, y: 248, h: false },
    bornes: [['gp', XG, 170, 'P', 'borne + du générateur'], ['1a', 335, 200, 'P', 'borne haute de L₁'], ['1b', 335, 296, 'N', 'borne basse de L₁'], ['2a', 555, 200, 'P', 'borne haute de L₂'], ['2b', 555, 296, 'N', 'borne basse de L₂'], ['gn', XG, 266, 'N', 'borne − du générateur']],
    places: [['a', 215, YH, 'I', 'à la sortie du générateur'], ['b', 335, 152, 'I1', 'dans la branche de L₁'], ['c', 555, 152, 'I2', 'dans la branche de L₂']],
    volt: [215, 232], sens: [[150, YH, 'd'], [335, 312, 'b'], [555, 312, 'b'], [445, YH, 'd'], [215, YB, 'g']],
    mailles: [[128, 134, 160, 168], [128, 158, 350, 144]], u: { UG: [XG, 'v'], U1: [335, 'v'], U2: [555, 'v'] },
  },
};
const borne = (c, id) => GEO[c].bornes.find(b => b[0] === id) || GEO[c].bornes[0];
export const reseau = (c, id) => borne(c, id)[3];
export const bornesDe = { L1: ['1a', '1b'], L2: ['2a', '2b'], G: ['gp', 'gn'] };
// Le voltmètre est-il aux bornes du dipôle ? (les deux pointes de part et d'autre, dans un sens ou dans l'autre)
export const auxBornes = (c, v, d) => { const n = bornesDe[d].map(b => reseau(c, b)), a = [reseau(c, v.rouge), reseau(c, v.noir)]; return a[0] !== a[1] && n.includes(a[0]) && n.includes(a[1]); };

// Défilement des charges : chaque branche avance à une vitesse proportionnelle à son intensité (positions cumulées, donc sans saut quand on change un réglage)
export function useDefile(s) {
  const [d, setD] = useState({ I: 0, I1: 0, I2: 0 }), ref = useRef(s);
  useEffect(() => { ref.current = s; });
  useEffect(() => {
    if (reduit()) return undefined;
    let id, av = null;
    const pas = t => { const dt = av === null ? 0 : Math.min(0.05, (t - av) / 1000); av = t; const q = ref.current;
      setD(o => ({ I: o.I + dt * q.I * 0.22, I1: o.I1 + dt * q.I1 * 0.22, I2: o.I2 + dt * q.I2 * 0.22 })); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas); return () => cancelAnimationFrame(id);
  }, []);
  return d;
}

export const Pointe = ({ x, y, s, c, t = 9 }) => { const [ux, uy] = { d: [1, 0], g: [-1, 0], h: [0, -1], b: [0, 1] }[s];
  return <path d={`M${x + ux * t},${y + uy * t} L${x - ux * t - uy * t},${y - uy * t + ux * t} L${x - ux * t + uy * t},${y - uy * t - ux * t} Z`} fill={c} stroke="#fff" strokeWidth="1.5"/>; };

// ── Lampe sur son support, vue de face ; ecl : éclat de 0 à 1 ; dev : ampoule dévissée ──
export function LampeReelle({ x, y, h, ecl, dev, i0 }) {
  const r = 20;
  return (<g transform={`translate(${x} ${y})`}>
    {h ? <rect x="-48" y="-15" width="96" height="34" rx="8" fill="#334155" stroke="#1e293b" strokeWidth="1.5"/> : <rect x="-31" y="-48" width="62" height="96" rx="8" fill="#334155" stroke="#1e293b" strokeWidth="1.5"/>}
    <rect x="-13" y={h ? -14 : 4} width="26" height="18" rx="3" fill="#a8a29e" stroke="#57534e"/>
    <g transform={dev ? `translate(${h ? 30 : 52} ${h ? -40 : 0}) rotate(28)` : `translate(0 ${h ? 0 : 18})`} style={{ transition: 'transform .35s ease' }}>
      {!dev && ecl > 0.01 && <><circle cx="0" cy="-32" r={30 + 34 * ecl} fill="url(#ci2-halo)" opacity={0.25 + 0.75 * ecl}/></>}
      <rect x="-9" y="-16" width="18" height="17" rx="2" fill="#d6d3d1" stroke="#78716c"/>
      {[-12, -7, -2].map(v => <line key={v} x1="-9" x2="9" y1={v} y2={v + 2} stroke="#78716c" strokeWidth="1.4"/>)}
      <path d={`M-8,-15 C-9,-22 -${r},-24 -${r},-36 A${r},${r} 0 1 1 ${r},-36 C${r},-24 9,-22 8,-15 Z`} fill={ecl > 0.02 && !dev ? `rgba(253,224,71,${0.25 + 0.7 * ecl})` : 'rgba(226,240,250,0.85)'} stroke="#64748b" strokeWidth="1.8"/>
      <path d="M-4,-16 L-7,-34 L-3.5,-39 L0,-33 L3.5,-39 L7,-34 L4,-16" fill="none" stroke={dev || ecl < 0.01 ? '#57534e' : ecl < 0.2 ? '#dc2626' : ecl < 0.5 ? '#ea580c' : '#fff7ed'} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M-12,-42 A14,14 0 0 1 -3,-50" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8"/>
    </g>
    <text x={h ? 0 : 0} y={h ? 15 : 40} textAnchor="middle" fontSize="16.5" fontWeight="700" fill="#e2e8f0">{i0} mA</text>
  </g>);
}
// Trois premiers anneaux du code des couleurs (deux chiffres, puis la puissance de dix) ; le quatrième, doré, est la tolérance
const [NO, MA, RO, OR, JA, VE, BL, VI, GR, BC] = ['#111827', '#92400e', '#dc2626', '#f97316', '#facc15', '#16a34a', '#2563eb', '#7c3aed', '#6b7280', '#f8fafc'];
const BANDES = { 47: [JA, VI, NO], 68: [BL, GR, NO], 100: [MA, NO, MA], 120: [MA, RO, MA], 150: [MA, VE, MA], 180: [MA, GR, MA], 220: [RO, RO, MA], 270: [RO, VI, MA], 330: [OR, OR, MA], 390: [OR, BC, MA], 470: [JA, VI, MA], 560: [VE, BL, MA], 680: [BL, GR, MA], 1000: [MA, NO, RO] };
export function ResistorReel({ x, y, h, R, dev }) {
  const bandes = [...(BANDES[R] || BANDES[100]), '#d4a017'];
  return (<g transform={`translate(${x} ${y})`}>
    {h ? <rect x="-48" y="-22" width="96" height="44" rx="8" fill="#334155" stroke="#1e293b" strokeWidth="1.5"/> : <rect x="-31" y="-48" width="62" height="96" rx="8" fill="#334155" stroke="#1e293b" strokeWidth="1.5"/>}
    <g transform={`${dev ? (h ? 'translate(0 -48)' : 'translate(48 0)') : ''} ${h ? '' : 'rotate(90)'}`} style={{ transition: 'transform .35s ease' }}>
      <line x1="-38" x2="38" y1="0" y2="0" stroke="#cbd5e1" strokeWidth="3.5"/>
      <rect x="-26" y="-10" width="52" height="20" rx="9" fill="#e7cfa3" stroke="#a16207" strokeWidth="1.5"/>
      {bandes.map((c, i) => <rect key={i} x={[-17, -8, 1, 13][i]} y="-10" width="5" height="20" fill={c}/>)}
    </g></g>);
}
export const Generateur = ({ ug, angle }) => (<g>
  <rect x={XG - 52} y="172" width="104" height="92" rx="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" filter="url(#ci2-ombre)"/>
  <rect x={XG - 40} y="182" width="80" height="29" rx="4" fill="#0f172a"/><text x={XG} y="203" textAnchor="middle" fontSize="20" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#4ade80">{nbf(ug, 1)}{NB}V</text>
  <circle cx={XG} cy="238" r="18" fill="#475569" stroke="#1e293b" strokeWidth="2"/><line x1={XG} y1="238" x2={XG + 14 * Math.sin(angle)} y2={238 - 14 * Math.cos(angle)} stroke="#fff" strokeWidth="3.5" strokeLinecap="round"/>
</g>);

// ── Multimètre : boîtier, écran, bornes. fonction : 'A' ou 'V' ──
export function Multimetre({ x, y, lettre, texte, petit }) {
  const c = { A: ROUGE, V: BLEU }[lettre] || VIOLET, w = 100, hh = petit ? 62 : 74;
  return (<g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx="10" fill={c} stroke="#0f172a" strokeWidth="2" filter="url(#ci2-ombre)"/>
    <rect x={-w / 2 + 7} y={-hh / 2 + 7} width={w - 14} height="30" rx="4" fill="#e4eed3" stroke="#475569"/>
    <text x="0" y={-hh / 2 + 29} textAnchor="middle" fontSize={texte.length > 7 ? 16 : texte.length > 6 ? 18.5 : 20} fontWeight="800" fontFamily="ui-monospace, monospace" fill={ENCRE}>{texte}</text>
    <text x="0" y={hh / 2 - 7} textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">{lettre}</text>
    <circle cx={-w / 2 + 14} cy={hh / 2 - 13} r="5.5" fill="#dc2626" stroke="#fff" strokeWidth="1.5"/><circle cx={w / 2 - 14} cy={hh / 2 - 13} r="5.5" fill="#111827" stroke="#fff" strokeWidth="1.5"/>
  </g>);
}
export const Etiquette = ({ x, y, texte, c }) => { const w = texte.length * 11.6 + 14; return <g><rect x={x - w / 2} y={y - 16} width={w} height="29" rx="7" fill="#fff" stroke={c} strokeWidth="2.2"/><text x={x} y={y + 6} textAnchor="middle" fontSize="20" fontWeight="800" fill={c}>{texte}</text></g>; };

const NOMS = { UG: <>U<tspan fontSize="15" dy="4">G</tspan></>, U1: 'U₁', U2: 'U₂' };

// ══════════ La scène ══════════
// c : { circuit, ug, d1, d2, dev1, dev2 } ; vue : 'montage' | 'schema'
// amp : place de l'ampèremètre ('a' | 'b' | 'c') ou null ; volt : { rouge, noir } ou null ; montre : { sens, noeuds, maille, u, valU, places }
// fixes : appareils posés en plus, non manipulables (défis) : [{ place, texte }]
// on : { lampe(n), amp(place), volt({rouge,noir}), ug(v) } ; absent = non manipulable
export function SceneCircuit({ c, vue, etroit, amp = null, volt = null, montre = {}, fixes = [], on = {}, invite, texteVolt }) {
  const s = M.etat(c), g = GEO[c.circuit], def = useDefile(s), ref = useRef(null);
  const [glisse, setGlisse] = useState(null);       // { quoi: 'amp' | 'rouge' | 'noir' | 'ug', x, y }
  const reel = vue === 'montage', haut = etroit ? 44 : 0;
  const angle = ((c.ug - M.UG_MIN) / (M.UG_MAX - M.UG_MIN) - 0.5) * 4.7;
  const prendre = quoi => ev => { ev.preventDefault(); ev.stopPropagation(); ref.current.setPointerCapture?.(ev.pointerId); const p = coordSvg(ref.current, ev); setGlisse({ quoi, x: p.X, y: p.Y }); };
  const bouge = ev => {
    if (!glisse) return; const p = coordSvg(ref.current, ev);
    if (glisse.quoi === 'ug') { const a = Math.max(-2.35, Math.min(2.35, Math.atan2(p.X - XG, 238 - p.Y))); on.ug(M.borneUG(M.UG_MIN + (a / 4.7 + 0.5) * (M.UG_MAX - M.UG_MIN))); }
    setGlisse(o => o && { ...o, x: p.X, y: p.Y });
  };
  const proche = (l, x, y) => l.reduce((a, b) => (Math.hypot(b[1] - x, b[2] - y) < Math.hypot(a[1] - x, a[2] - y) ? b : a))[0];
  const lache = () => {
    if (!glisse) return; const { quoi, x, y } = glisse;
    if (quoi === 'amp') on.amp(proche(g.places, x, y));
    if (quoi === 'rouge' || quoi === 'noir') on.volt({ ...volt, [quoi]: proche(g.bornes, x, y) });
    setGlisse(null);
  };
  const cycle = (l, id, d) => l[(l.findIndex(b => b[0] === id) + d + l.length) % l.length][0];
  const clavier = (f) => ev => { const d = ['ArrowRight', 'ArrowDown'].includes(ev.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(ev.key) ? -1 : 0; if (d) { ev.preventDefault(); f(d); } };
  const mA = v => `${nbf(v, 0)}${NB}mA`;
  const place = id => g.places.find(p => p[0] === id);
  const pAmp = amp && (glisse?.quoi === 'amp' ? [0, glisse.x, glisse.y] : place(amp));
  const pt = q => (glisse?.quoi === q ? [glisse.x, glisse.y] : borne(c.circuit, volt[q]).slice(1, 3));
  const lu = volt ? M.lireVolt(s, c.ug, reseau(c.circuit, volt.rouge), reseau(c.circuit, volt.noir)) : 0;
  const luT = texteVolt || `${nbf(lu, 2)}${NB}V`;
  const occupe = [amp, ...fixes.map(f => f.place)];

  const dip = n => {
    const L = g[`L${n}`], d = c[`d${n}`], D = DIPOLES[d], dev = c[`dev${n}`], ecl = dev ? 0 : M.eclat(d, s[`U${n}`], s[`I${n}`]), nom = D.type === 'lampe' ? `L${'₁₂'[n - 1]}` : `R${'₁₂'[n - 1]}`;
    const clic = on.lampe && (() => on.lampe(n));
    // Nom du dipôle : dessous si le dipôle est horizontal, à gauche sinon
    const [tx, ty, anc] = L.h ? [L.x, L.y + 44, 'middle'] : [L.x - (reel ? 38 : 34), L.y + 7, 'end'];
    return (<g key={n} {...(clic ? { role: 'button', tabIndex: 0, 'aria-pressed': dev, 'aria-label': `${dev ? 'Remettre' : 'Retirer'} ${D.court} ${nom}`, onClick: clic, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); clic(); } }, className: 'ci2-clic' } : {})}>
      {clic && <rect x={L.x - 46} y={L.y - 52} width="92" height="104" fill="transparent"/>}
      {reel ? (D.type === 'lampe' ? <LampeReelle x={L.x} y={L.y} h={L.h} ecl={ecl} dev={dev} i0={D.i0}/> : <ResistorReel x={L.x} y={L.y} h={L.h} R={D.R} dev={dev}/>)
        : (<g transform={`translate(${L.x} ${L.y}) ${L.h ? '' : 'rotate(90)'}`}>
          <rect x="-30" y="-27" width="60" height="54" fill="#fff"/>
          {!dev && D.type === 'lampe' && ecl > 0.01 && <circle r={24 + 26 * ecl} fill="url(#ci2-halo)"/>}
          {dev ? <><circle cx="-30" cy="0" r="4.5" fill={ENCRE}/><circle cx="30" cy="0" r="4.5" fill={ENCRE}/></>
            : D.type === 'lampe' ? <><line x1="-31" x2="31" y1="0" y2="0" stroke={ENCRE} strokeWidth="3.2"/><circle r="23" fill={ecl > 0.01 ? `rgb(255,${Math.round(250 - 26 * ecl)},${Math.round(225 - 150 * ecl)})` : '#fff'} stroke={ENCRE} strokeWidth="3.2"/><path d="M-16.3,-16.3 L16.3,16.3 M-16.3,16.3 L16.3,-16.3" stroke={ENCRE} strokeWidth="3"/></>
              : <rect x="-31" y="-13" width="62" height="26" fill="#fff" stroke={ENCRE} strokeWidth="3.2"/>}
        </g>)}
      <text x={tx} y={ty} textAnchor={anc} fontSize="23" fontWeight="800" fill={ENCRE} {...lisible}>{nom}</text>
      {dev && <text x={L.h ? L.x : L.x - 38} y={L.h ? L.y + 66 : L.y + 28} textAnchor={anc} fontSize="16" fontWeight="800" fill="#b91c1c" {...lisible}>ouvert</text>}
      {clic && invite === 'lampe' && !c.dev1 && !c.dev2 && n === 1 && <circle className="xa-pulse" cx={L.x} cy={L.h ? L.y - 36 : L.y - 18} r="27" fill="none" stroke={ROUGE} strokeWidth="4"/>}
    </g>);
  };

  // Flèches-tension du schéma
  const fU = (k, nom, val) => { const [x, o] = g.u[k], t = val ? <>{nom} = {val}</> : nom;
    if (o === 'h') return <g key={k}><line x1={x + 46} x2={x - 36} y1={YH - 40} y2={YH - 40} stroke={BLEU} strokeWidth="3.2"/><Pointe x={x - 40} y={YH - 40} s="g" c={BLEU}/><text x={x} y={YH - 53} textAnchor="middle" fontSize="21" fontWeight="800" fill={BLEU} {...lisible}>{t}</text></g>;
    const y0 = k === 'UG' ? 218 : g[k === 'U1' ? 'L1' : 'L2'].y, xf = k === 'UG' ? x - 40 : x + 38;
    return <g key={k}><line x1={xf} x2={xf} y1={y0 + 46} y2={y0 - 34} stroke={BLEU} strokeWidth="3.2"/><Pointe x={xf} y={y0 - 38} s="h" c={BLEU}/>
      {k === 'UG' ? <text x={xf - 46} y={y0 + 74} fontSize="21" fontWeight="800" fill={BLEU} {...lisible}>{val ? <>{nom}<tspan x={xf - 46} dy="24">{val}</tspan></> : nom}</text>
        : <text x={xf + 10} y={val ? y0 - 4 : y0 + 7} fontSize="21" fontWeight="800" fill={BLEU} {...lisible}>{val ? <>{nom}<tspan x={xf + 10} dy="24">{val}</tspan></> : nom}</text>}</g>; };

  const cable = (q, coul) => { // cordon du voltmètre, de sa borne à la pointe
    const [x, y] = pt(q), [vx, vy] = g.volt, x0 = reel ? vx + (q === 'rouge' ? -36 : 36) : vx, y0 = reel ? vy + 24 : vy, mx = (x + x0) / 2, my = Math.max(y, y0) + (reel ? 34 : 0);
    return <path d={reel ? `M${x0},${y0} Q${mx},${Math.min(my, 356)} ${x},${y}` : `M${x0},${y0} L${x},${y}`} fill="none" stroke={coul} strokeWidth={reel ? 5 : 2.6} strokeLinecap="round" strokeDasharray={reel ? undefined : '8 5'} opacity="0.92"/>;
  };

  return (
    <svg ref={ref} viewBox={`0 ${-haut} ${W} ${H + haut}`} role="img" width="100%" onPointerMove={bouge} onPointerUp={lache} onPointerCancel={() => setGlisse(null)}
      aria-label={`${reel ? 'Montage' : 'Schéma'} : un générateur et deux dipôles ${c.circuit === 'serie' ? 'en série, dans une seule boucle' : 'en dérivation, sur deux branches'}${c.dev1 || c.dev2 ? ' ; une branche est ouverte' : ''}.`}
      style={{ display: 'block', margin: '0 auto', maxWidth: 620, borderRadius: 14, border: `1px solid ${KIT.bord}`, background: reel ? '#f3e9db' : '#fff', userSelect: 'none', WebkitUserSelect: 'none', transition: 'background .3s' }}>
      <defs>
        <radialGradient id="ci2-halo"><stop offset="0" stopColor="#fde047" stopOpacity="0.95"/><stop offset="0.45" stopColor="#fde047" stopOpacity="0.5"/><stop offset="1" stopColor="#fde047" stopOpacity="0"/></radialGradient>
        <filter id="ci2-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.28"/></filter>
      </defs>
      {reel && <g stroke="#e6d6bf" strokeWidth="2">{[40, 128, 216, 304].map(y => <line key={y} x1="0" x2={W} y1={y} y2={y}/>)}<path d="M150,40 V128 M470,128 V216 M250,216 V304 M560,304 V392 M90,304 V392 M420,-46 V40" /></g>}
      {montre.maille > 0 && (() => { const [x, y, w, h] = g.mailles[montre.maille - 1]; return <g><rect x={x} y={y} width={w} height={h} rx="12" fill={VIOLET} fillOpacity="0.07" stroke={VIOLET} strokeWidth="3.5" strokeDasharray="10 7"/>
        <text x={montre.maille === 2 ? x + w - 14 : x + 14} y={y + h - 14} textAnchor={montre.maille === 2 ? 'end' : 'start'} fontSize="20" fontWeight="800" fill={VIOLET} {...lisible}>{g.mailles.length > 1 ? `maille ${montre.maille}` : 'maille'}</text></g>; })()}
      {/* fils et charges */}
      {g.fils.map((f, i) => <polyline key={i} points={f.pts.map(p => p.join(',')).join(' ')} fill="none" stroke={reel ? '#1e3a5f' : ENCRE} strokeWidth={reel ? 9 : 3.2} strokeLinejoin="round" strokeLinecap="round"/>)}
      {reel && g.fils.map((f, i) => <polyline key={i} points={f.pts.map(p => p.join(',')).join(' ')} fill="none" stroke="#5b7fa8" strokeWidth="2.5" strokeLinejoin="round" transform="translate(-1 -2.4)" opacity="0.75"/>)}
      {g.fils.map((f, i) => s[f.k] > 0 && <g key={i}>{pointsSurFil(f.pts, 1, def[f.k], 26).map(([x, y], j) => <circle key={j} cx={x} cy={y} r="4.6" fill="#f59e0b" stroke={reel ? '#fff7ed' : '#fff'} strokeWidth="1"/>)}</g>)}
      {montre.noeuds && c.circuit === 'derivation' && [YH, YB].map(y => <g key={y}><circle cx="335" cy={y} r="8.5" fill={VIOLET} stroke="#fff" strokeWidth="2"/><text x="335" y={y === YH ? y - 17 : y + 31} textAnchor="middle" fontSize="19" fontWeight="800" fill={VIOLET} {...lisible}>nœud</text></g>)}
      {/* générateur */}
      {reel ? <Generateur ug={c.ug} angle={angle}/> : <g><circle cx={XG} cy="218" r="27" fill="#fff" stroke={ENCRE} strokeWidth="3.2"/><text x={XG} y="226" textAnchor="middle" fontSize="24" fontWeight="800" fill={ENCRE}>G</text></g>}
      <text x={XG + (reel ? 16 : 14)} y="162" fontSize="25" fontWeight="800" fill="#b91c1c" {...lisible}>+</text><text x={XG + (reel ? 16 : 14)} y={reel ? 291 : 283} fontSize="25" fontWeight="800" fill={ENCRE} {...lisible}>−</text>
      {reel && on.ug && <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Tension du générateur, en volts" aria-valuemin={M.UG_MIN} aria-valuemax={M.UG_MAX} aria-valuenow={c.ug} aria-valuetext={`${nbf(c.ug, 1)} V`}
        onPointerDown={prendre('ug')} onKeyDown={clavier(d => on.ug(M.borneUG(c.ug + d * M.UG_PAS)))}><circle cx={XG} cy="238" r="30" fill="transparent"/><circle className="xa-anneau" cx={XG} cy="238" r="22" fill="none" stroke={ROUGE} strokeWidth="2.5" strokeDasharray="5 4"/></g>}
      {dip(1)}{dip(2)}
      {montre.sens && s.I > 0 && g.sens.filter((_, i) => c.circuit === 'serie' || i < 3 || i === 4 || montre.sens === 'tout').map(([x, y, d], i) => <Pointe key={i} x={x} y={y} s={d} c={ROUGE} t={11}/>)}
      {!reel && montre.u && montre.u.map(k => fU(k, NOMS[k], montre.valU && montre.valU[k]))}
      {/* bornes en laiton */}
      {(reel || volt) && g.bornes.map(([id, x, y]) => <circle key={id} cx={x} cy={y} r={reel ? 7 : 5} fill={reel ? '#fbbf24' : ENCRE} stroke={reel ? '#92400e' : '#fff'} strokeWidth="1.8"/>)}
      {/* emplacements de l'ampèremètre */}
      {montre.places && g.places.filter(p => !occupe.includes(p[0])).map(([id, x, y, , nom]) => <g key={id} {...(on.amp ? { role: 'button', tabIndex: 0, 'aria-label': `Placer l’ampèremètre ${nom}`, onClick: () => on.amp(id), onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); on.amp(id); } }, className: 'ci2-clic' } : {})}>
        <circle cx={x} cy={y} r="40" fill="transparent"/>{invite === 'amp' && <circle className="xa-pulse" cx={x} cy={y} r="22" fill="none" stroke={ROUGE} strokeWidth="4"/>}<circle cx={x} cy={y} r="19" fill="#fff" fillOpacity="0.92" stroke={ROUGE} strokeWidth="3" strokeDasharray="6 4"/><text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill={ROUGE}>{id}</text></g>)}
      {/* appareils fixes des défis */}
      {fixes.map(f => { const p = place(f.place); return reel ? <Multimetre key={f.place} petit x={p[1]} y={p[2]} lettre="A" texte={f.texte}/> : <g key={f.place}><circle cx={p[1]} cy={p[2]} r="19" fill="#fff" stroke={ROUGE} strokeWidth="3.2"/><text x={p[1]} y={p[2] + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill={ROUGE}>A</text><Etiquette x={p[2] === 152 ? p[1] - 24 - (f.texte.length * 5.8 + 7) : p[1]} y={p[2] === 152 ? p[2] + 2 : p[2] - 38} texte={f.texte} c={ROUGE}/></g>; })}
      {/* ampèremètre */}
      {pAmp && (() => { const k = glisse?.quoi === 'amp' ? null : s[place(amp)[3]], t = k === null ? '···' : mA(k), hor = place(amp)[2] !== 152;
        return <g {...(on.amp ? { className: 'xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Ampèremètre : flèches pour changer d’emplacement', 'aria-valuemin': 1, 'aria-valuemax': 3, 'aria-valuenow': g.places.findIndex(p => p[0] === amp) + 1, 'aria-valuetext': `${place(amp)[4]} : ${t}`, onPointerDown: prendre('amp'), onKeyDown: clavier(d => on.amp(cycle(g.places, amp, d))) } : {})}>
          {reel ? <Multimetre petit x={pAmp[1]} y={pAmp[2]} lettre="A" texte={t}/> : <><circle cx={pAmp[1]} cy={pAmp[2]} r="21" fill="#fff" stroke={ROUGE} strokeWidth="3.4"/><text x={pAmp[1]} y={pAmp[2] + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={ROUGE}>A</text><Etiquette x={hor ? pAmp[1] : pAmp[1] - 72} y={hor ? pAmp[2] - 38 : pAmp[2] + 2} texte={t} c={ROUGE}/></>}
        </g>; })()}
      {/* voltmètre et ses deux pointes */}
      {volt && <g>{cable('noir', '#111827')}{cable('rouge', '#dc2626')}
        {reel ? <Multimetre x={g.volt[0]} y={g.volt[1]} lettre="V" texte={glisse && glisse.quoi !== 'amp' && glisse.quoi !== 'ug' ? '···' : luT}/> : <><circle cx={g.volt[0]} cy={g.volt[1]} r="21" fill="#fff" stroke={BLEU} strokeWidth="3.4"/><text x={g.volt[0]} y={g.volt[1] + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={BLEU}>V</text><Etiquette x={g.volt[0]} y={g.volt[1] + 42} texte={luT} c={BLEU}/></>}
        {['noir', 'rouge'].map(q => { const [x, y] = pt(q), dx = g.volt[0] > x ? 1 : -1, b = volt[q], coul = q === 'rouge' ? '#dc2626' : '#111827';
          return <g key={q} {...(on.volt ? { className: 'xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': `Pointe ${q === 'rouge' ? 'rouge (borne V)' : 'noire (borne COM)'} du voltmètre : flèches pour changer de borne`, 'aria-valuemin': 1, 'aria-valuemax': 6, 'aria-valuenow': g.bornes.findIndex(p => p[0] === b) + 1, 'aria-valuetext': borne(c.circuit, b)[4], onPointerDown: prendre(q), onKeyDown: clavier(d => on.volt({ ...volt, [q]: cycle(g.bornes, b, d) })) } : {})}>
            {on.volt && <circle cx={x} cy={y} r="42" fill="transparent"/>}
            {on.volt && invite === 'volt' && <circle className="xa-pulse" cx={x} cy={y} r="17" fill="none" stroke={coul} strokeWidth="3.5"/>}
            {reel ? <><line x1={x} y1={y} x2={x + dx * 7} y2={y + 9} stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round"/><circle cx={x} cy={y} r="9" fill={coul} stroke="#fff" strokeWidth="2.5"/></> : <circle cx={x} cy={y} r="8.5" fill={coul} stroke="#fff" strokeWidth="2.5"/>}
          </g>; })}</g>}
    </svg>);
}
export const StyleCircuit = () => <style>{`.ci2-clic { cursor: pointer; outline: none; } .ci2-clic:focus-visible > circle, .ci2-clic:focus-visible > rect:first-child { stroke: #0f172a; stroke-width: 3; }`}</style>;
