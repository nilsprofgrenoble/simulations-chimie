/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 411 « Titrage direct : équivalence, courbe pH-métrique et choix de la méthode » (première STL, SPCL).
// Courbe pH = f(V) tracée au fil des ajouts (points de mesure), dérivée dpH/dV facultative, repères de lecture ; histogrammes de deux séries.
import * as M from "./tit1Modele";
import { FormuleSvg } from "../svgFrac";

const NB = M.NB, nb = M.nbf;
export const COUL = { ph: '#0369a1', der: '#ea580c', eq: '#15803d', txt: '#0f172a', txt2: '#475569', grille: '#e2e8f0', ind: '#be185d', bleu: '#1d4ed8' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
const estEtroit = () => typeof window !== 'undefined' && window.innerWidth < 600;
// lettre avec indice dans un texte SVG (V_E, C_A…) : petite lettre décalée vers le bas
export const I = ({ b, i, s = 15 }) => <>{b}<tspan fontSize={s * 0.72} dy={s * 0.25}>{i}</tspan><tspan dy={-s * 0.25}>{'\u200b'}</tspan></>;
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;

// ---------- courbe pH-métrique ----------
// p : paramètres du titrage ; Vb : volume versé (les points s'arrêtent là) ; der : dérivée ; repere : { V, pH, texte } ; zone : indicateur (bande de virage)
export function CourbePH({ p, Vb = M.VMAX, der = false, resserrer = true, reperes = [], zone = null, pas = 0.5, label, etroit = estEtroit(), cacheAxeV = false }) {
  const W = 480, H = 320, x0 = 58, x1 = 462, y0 = 268, y1 = 22;
  const X = v => x0 + (x1 - x0) * v / M.VMAX, Y = q => y0 - (y0 - y1) * q / 14;
  const fin = Math.max(0, Math.min(M.VMAX, Vb));
  // points de mesure : tous les « pas » mL, resserrés autour de l'équivalence (comme on le fait au laboratoire)
  const VE = M.volumeEquivalence(p);
  const vs = []; for (let v = 0; v <= fin + 1e-9; v += pas) vs.push(Math.round(v * 100) / 100);
  if (resserrer && Number.isFinite(VE)) for (let v = VE - 1; v <= VE + 1 + 1e-9; v += 0.1) { const w = Math.round(v * 100) / 100; if (w >= 0 && w <= fin + 1e-9 && !vs.some(u => Math.abs(u - w) < 0.04)) vs.push(w); }
  vs.sort((a, b) => a - b);
  const pts = vs.map(v => [v, M.pH({ ...p, Vb: v })]);
  const d = der && pts.length > 2 ? M.derivee(pts) : [];
  const dmax = d.reduce((m, q) => Math.max(m, q[1]), 0) || 1;
  const Yd = q => y0 - (y0 - y1) * 0.92 * q / dmax;
  const fs = etroit ? 19 : 16;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={stl(480)} role="img" aria-label={label || `Courbe du pH en fonction du volume de soude versé, de 0 à ${nb(fin, 1)} mL${der ? ', avec la dérivée' : ''}.`}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#f8fafc" stroke="#cbd5e1" />
      {zone && zone.a != null && <g>
        <rect x={x0} y={Y(zone.b)} width={x1 - x0} height={Y(zone.a) - Y(zone.b)} fill={zone.cb} opacity="0.22" />
        <T x={x0 + 8} y={Y(zone.b) - 5} s={fs - 3} a="start" c={COUL.ind}>{zone.nom}</T>
      </g>}
      {[0, 2, 4, 6, 8, 10, 12, 14].map(q => <g key={q}><line x1={x0} x2={x1} y1={Y(q)} y2={Y(q)} stroke={COUL.grille} /><text x={x0 - 8} y={Y(q) + 5} fontSize={fs - 2} textAnchor="end" fill={COUL.txt2}>{q}</text></g>)}
      {[0, 5, 10, 15, 20, 25].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={y0} y2={y1} stroke={COUL.grille} />{!cacheAxeV && <text x={X(v)} y={y0 + 20} fontSize={fs - 2} textAnchor="middle" fill={COUL.txt2}>{v}</text>}</g>)}
      {!cacheAxeV && [...Array(26).keys()].filter(v => v % 5).map(v => <line key={v} x1={X(v)} x2={X(v)} y1={y0} y2={y0 - 6} stroke={COUL.txt2} />)}
      <T x={x0 - 6} y={y1 - 6} s={fs - 2} a="start" c={COUL.ph}>pH</T>
      <T x={x1} y={y0 + 44} s={fs - 2} a="end" c={COUL.txt2} w={600}>{cacheAxeV ? 'volume de soude versé' : 'volume de soude versé V (mL)'}</T>
      {d.length > 0 && <g>
        <polyline points={d.map(([v, q]) => `${X(v)},${Yd(q)}`).join(' ')} fill="none" stroke={COUL.der} strokeWidth="2.2" strokeDasharray="6 3" />
        {Number.isFinite(VE) && VE <= 16 ? <T x={X(VE) + 10} y={y0 - 22} s={fs - 3} a="start" c={COUL.der}>dérivée dpH/dV</T> : <T x={x0 + 8} y={y0 - 22} s={fs - 3} a="start" c={COUL.der}>dérivée dpH/dV</T>}
      </g>}
      {pts.length > 1 && <polyline points={pts.map(([v, q]) => `${X(v)},${Y(q)}`).join(' ')} fill="none" stroke={COUL.ph} strokeWidth="1.6" opacity="0.55" />}
      {pts.map(([v, q]) => <circle key={v} cx={X(v)} cy={Y(q)} r="3.4" fill={COUL.ph} />)}
      {reperes.map((r, i) => <g key={i}>
        {r.V != null && <line x1={X(r.V)} x2={X(r.V)} y1={y0} y2={r.pH != null ? Y(r.pH) : y1} stroke={r.c || COUL.eq} strokeWidth="2" strokeDasharray="5 4" />}
        {r.pH != null && <line x1={x0} x2={r.V != null ? X(r.V) : x1} y1={Y(r.pH)} y2={Y(r.pH)} stroke={r.c || COUL.eq} strokeWidth="2" strokeDasharray="5 4" />}
        {r.texte && <T x={r.V != null ? X(r.V) + 6 : x0 + 6} y={r.pH != null ? Y(r.pH) - 8 : y1 + 40} s={fs - 2} a="start" c={r.c || COUL.eq}>{r.texte}</T>}
      </g>)}
      {fin > 0 && pts.length > 0 && <circle cx={X(pts[pts.length - 1][0])} cy={Y(pts[pts.length - 1][1])} r="7" fill="none" stroke="#ea580c" strokeWidth="2.5" />}
    </svg>);
}

// ---------- tableau des quantités (mmol) ----------
const td = { padding: '5px 6px', borderTop: '1px solid #e2e8f0', textAlign: 'center', fontSize: 14.5 };
export function TableauQuantites({ q, a, cache = [] }) {
  const v = (k, x) => (cache.includes(k) ? (k === 'AH' ? 'inconnue' : '?') : nb(x, 2));
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 460, margin: '4px auto', background: '#fff', borderRadius: 8 }}>
        <caption style={{ fontSize: 13.5, fontWeight: 700, color: COUL.txt2, padding: 4 }}>Quantités de matière dans l’erlenmeyer (en mmol)</caption>
        <thead><tr style={{ background: '#f1f5f9' }}>
          <th style={td}>{a.AH}</th><th style={td}>HO⁻</th><th style={td}>{a.A}</th><th style={td}>Na⁺</th></tr></thead>
        <tbody><tr>
          <td style={{ ...td, color: '#b91c1c', fontWeight: 700 }}>{v('AH', q.AH)}</td>
          <td style={{ ...td, color: COUL.bleu, fontWeight: 700 }}>{v('OH', q.OH)}</td>
          <td style={{ ...td, color: '#7c3aed', fontWeight: 700 }}>{v('A', q.A)}</td>
          <td style={{ ...td, color: COUL.txt2 }}>{v('Na', q.Na)}</td></tr></tbody>
      </table>
    </div>);
}

// ---------- barres des quantités : réactif titré et réactif titrant versé ----------
export function BarresQuantites({ q, label, sansValeurs = false }) {
  const W = 480, H = 150, max = Math.max(q.n0, q.nB, 0.001) * 1.1, L = 300, f = estEtroit() ? 19 : 15;
  const barre = (y, val, c, nom) => <g>
    <T x={150} y={y + 19} s={f} a="end" w={600}>{nom}</T>
    <rect x={160} y={y} width={L} height={26} rx="6" fill="#f1f5f9" />
    <rect x={160} y={y} width={L * val / max} height={26} rx="6" fill={c} />
    {!sansValeurs && <T x={166 + L * val / max} y={y + 19} s={f} a={val / max > 0.75 ? 'end' : 'start'} c={COUL.txt}>{nb(val, 2)}{NB}mmol</T>}</g>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={stl(480)} role="img" aria-label={label || 'Quantités de matière dans l’erlenmeyer.'}>
      {barre(16, q.AH, '#fca5a5', 'acide restant')}
      {barre(60, q.A, '#c4b5fd', 'produit formé')}
      {barre(104, q.OH, '#93c5fd', 'HO⁻ en excès')}
    </svg>);
}

// ---------- histogrammes de deux séries ----------
export function Histogrammes({ s1, s2, n1 = 'pH-mètre', n2 = 'indicateur coloré', moyennes = false, label }) {
  const e = estEtroit() ? 1.3 : 1, W = 480, H = 330, x0 = 40, x1 = 460, lo = 14.75, hi = 15.5, pas = 0.05;
  const X = v => x0 + (x1 - x0) * (v - lo) / (hi - lo);
  const bins = xs => { const c = {}; for (const v of xs) { const k = Math.round((v - lo) / pas); c[k] = (c[k] || 0) + 1; } return c; };
  const bloc = (xs, yb, coul, nom) => {
    const c = bins(xs), mx = Math.max(...Object.values(c)), h = 92 / Math.max(mx, 4), m = M.moyenne(xs);
    return <g>
      <T x={x0} y={yb - 104} s={e * 15} a="start" c={coul}>{nom}</T>
      <line x1={x0} x2={x1} y1={yb} y2={yb} stroke={COUL.txt2} />
      {Object.entries(c).map(([k, n]) => { const v = lo + Number(k) * pas; return <rect key={k} x={X(v) - 11} y={yb - n * h} width="22" height={n * h} fill={coul} opacity="0.8" stroke="#fff" />; })}
      {[1, 2, 3, 4].map(n => n <= mx && <text key={n} x={x0 - 6} y={yb - n * h + 5} fontSize={13 * e} textAnchor="end" fill={COUL.txt2}>{n}</text>)}
      {moyennes && <g><line x1={X(m)} x2={X(m)} y1={yb + 2} y2={yb - 100} stroke={COUL.txt} strokeWidth="2" strokeDasharray="5 3" /><T x={X(m) + 5} y={yb - 86} s={e * 13.5} a="start">moyenne</T></g>}
    </g>;
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={stl(480)} role="img" aria-label={label || `Histogrammes des volumes équivalents : ${n1} et ${n2}.`}>
      {bloc(s1, 130, COUL.ph, `${n1} : 10 binômes`)}
      {bloc(s2, 272, COUL.ind, `${n2} : 10 binômes`)}
      {[14.8, 15.0, 15.2, 15.4].map(v => <text key={v} x={X(v)} y={294} fontSize={14 * e} textAnchor="middle" fill={COUL.txt2}>{nb(v, 1)}</text>)}
      <T x={x1} y={318} s={e * 14} a="end" c={COUL.txt2} w={600}>volume équivalent (mL)</T>
    </svg>);
}

// ---------- cartes « À retenir » ----------
export function CarteTitrage() {
  return (
    <svg viewBox="0 0 300 212" style={cs} role="img" aria-label="Titrage : l’espèce titrante, de concentration connue, est dans la burette ; l’espèce titrée, en quantité inconnue, dans l’erlenmeyer avec une prise d’essai à la pipette jaugée. Réaction support : totale, rapide, unique.">
      <rect x="44" y="14" width="14" height="96" rx="2" fill="#dbeafe" stroke={COUL.txt} strokeWidth="1.5" />
      <path d="M 44 110 L 49 122 L 53 122 L 58 110 Z" fill="#dbeafe" stroke={COUL.txt} strokeWidth="1.5" />
      <path d="M 34 140 L 34 154 L 14 192 Q 12 198 20 198 L 82 198 Q 90 198 88 192 L 68 154 L 68 140" fill="#fef3c7" stroke={COUL.txt} strokeWidth="1.8" />
      <T x={78} y={32} s={14} a="start" c={COUL.bleu}>titrant : C connue</T>
      <T x={78} y={52} s={13} a="start" c={COUL.txt2} w={600}>burette graduée</T>
      <T x={98} y={168} s={14} a="start" c="#b45309">titré : n inconnue</T>
      <T x={98} y={188} s={13} a="start" c={COUL.txt2} w={600}>prise d’essai à la pipette jaugée</T>
      <rect x="138" y="72" width="156" height="66" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={216} y={96} s={14} c="#15803d">réaction support</T>
      <T x={216} y={122} s={13.5} w={600}>totale, rapide, unique</T>
    </svg>);
}
export function CarteEquivalence() {
  const X = v => 30 + v * 12, Y = n => 168 - n * 60;
  return (
    <svg viewBox="0 0 300 226" style={cs} role="img" aria-label="Avant l’équivalence, l’ion hydroxyde versé est entièrement consommé et l’acide reste en excès ; à l’équivalence, les deux réactifs ont été introduits en proportions stœchiométriques et sont tous deux consommés ; après, l’ion hydroxyde est en excès. Pour une réaction mole à mole : C titré × V prise = C titrant × V équivalence.">
      <line x1="30" x2="282" y1="168" y2="168" stroke={COUL.txt2} />
      <polyline points={`${X(0)},${Y(2)} ${X(10)},${Y(0)} ${X(20)},${Y(0)}`} fill="none" stroke="#dc2626" strokeWidth="3" />
      <polyline points={`${X(0)},${Y(0)} ${X(10)},${Y(0)} ${X(20)},${Y(2)}`} fill="none" stroke={COUL.bleu} strokeWidth="3" strokeDasharray="7 4" />
      <line x1={X(10)} x2={X(10)} y1="40" y2="174" stroke="#15803d" strokeWidth="2" strokeDasharray="4 3" />
      <T x={X(10)} y={188} s={13} c="#15803d">équivalence</T>
      <T x={30} y={24} s={13} a="start" c="#b91c1c">acide restant</T>
      <T x={282} y={24} s={13} a="end" c={COUL.bleu}>HO⁻ en excès</T>
      <T x={282} y={164} s={12.5} a="end" c={COUL.txt2} w={600}>volume versé</T>
      <rect x="6" y="194" width="288" height="28" rx="8" fill="#f0fdf4" stroke="#15803d" />
      <T x={150} y={213} s={14} c={COUL.txt}><I b="C" i="A" s={14} /> × <I b="V" i="A" s={14} /> = <I b="C" i="B" s={14} /> × <I b="V" i="E" s={14} /> (1 pour 1)</T>
    </svg>);
}
export function CarteCourbe() {
  const p = { Ca: 0.15, Va: 10, Cb: 0.1, pKa: 4.6 };
  const X = v => 26 + v * 10.4, Y = q => 176 - q * 11.5;
  const pts = M.courbe(p, 25, 0.25).map(([v, q]) => `${X(v)},${Y(q)}`).join(' ');
  return (
    <svg viewBox="0 0 300 218" style={cs} role="img" aria-label="Courbe pH-métrique : un saut de pH à l’équivalence ; le volume équivalent est au maximum de la dérivée (ou au milieu du saut). À la demi-équivalence, pour un acide faible, le pH est voisin du pKa.">
      <line x1="26" x2="290" y1="176" y2="176" stroke={COUL.txt2} /><line x1="26" x2="26" y1="14" y2="176" stroke={COUL.txt2} />
      <T x={30} y={22} s={13} a="start" c={COUL.ph}>pH</T>
      <polyline points={pts} fill="none" stroke={COUL.ph} strokeWidth="2.6" />
      <line x1={X(15)} x2={X(15)} y1="40" y2="176" stroke="#15803d" strokeWidth="2" strokeDasharray="4 3" />
      <T x={X(15) - 6} y={40} s={13} a="end" c="#15803d">saut : dérivée maximale</T>
      <line x1={X(7.5)} x2={X(7.5)} y1={Y(4.6)} y2="176" stroke={COUL.der} strokeWidth="2" strokeDasharray="4 3" />
      <line x1="26" x2={X(7.5)} y1={Y(4.6)} y2={Y(4.6)} stroke={COUL.der} strokeWidth="2" strokeDasharray="4 3" />
      <T x={30} y={Y(4.6) - 8} s={13} a="start" c={COUL.der}>pH ≈ pKa</T>
      <T x={X(7.5)} y={194} s={12.5} c={COUL.der}><I b="V" i="E" s={12.5} />/2</T><T x={X(15)} y={194} s={12.5} c="#15803d"><I b="V" i="E" s={12.5} /></T>
      <T x={150} y={214} s={13} c={COUL.txt2} w={600}>acide faible titré par une base forte</T>
    </svg>);
}
export function CarteMethodes() {
  const barres = (x0, hs, c) => hs.map((h, i) => <rect key={i} x={x0 + i * 16} y={86 - h} width="14" height={h} fill={c} opacity="0.85" />);
  return (
    <svg viewBox="0 0 300 206" style={cs} role="img" aria-label="Comparer deux méthodes avec des séries de mesures : la plus fidèle a l’écart-type s le plus petit. Incertitude-type de la moyenne, type A : u égale s divisé par racine de n. Deux résultats sont compatibles si leurs intervalles moyenne plus ou moins 2 u se recouvrent.">
      <T x={75} y={20} s={13.5} c={COUL.ph}>pH-mètre</T><T x={225} y={20} s={13.5} c={COUL.ind}>indicateur</T>
      {barres(51, [10, 40, 52, 20], COUL.ph)}
      {barres(169, [8, 18, 28, 30, 22, 12], COUL.ind)}
      <line x1="20" x2="135" y1="86" y2="86" stroke={COUL.txt2} /><line x1="160" x2="280" y1="86" y2="86" stroke={COUL.txt2} />
      <T x={75} y={106} s={12.5} c={COUL.txt2} w={600}>s petit : plus fidèle</T><T x={225} y={106} s={12.5} c={COUL.txt2} w={600}>s grand : moins fidèle</T>
      <rect x="6" y="118" width="288" height="82" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={138} s={13} c={COUL.txt2} w={600}>type A (série de n valeurs)</T>
      <FormuleSvg x={150} y={170} s={16} w={700} parts={['u(V̄) = ', { h: 's', b: '√n' }]} />
      <T x={150} y={193} s={12.5} c={COUL.txt2} w={600}>résultat : V̄ et u, mêmes décimales</T>
    </svg>);
}
