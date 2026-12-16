/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 413 « Identifier une espèce : tests d'ions, témoins, température d'ébullition et masse volumique » (première STL, SPCL).
import * as M from "./idt1Modele";
import { FormuleSvg } from "../svgFrac";

const nb = M.nbf;
export const COUL = { txt: '#0f172a', txt2: '#475569', grille: '#e2e8f0', a: '#0369a1', or: '#ea580c', vert: '#15803d' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
const estEtroit = () => typeof window !== 'undefined' && window.innerWidth < 600;
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;

const teinte = S => (S.ions.cu >= 1e-3 ? '#bae6fd' : S.ions.fe3 >= 1e-3 ? '#fde68a' : S.ions.fe2 >= 1e-3 ? '#d9f99d' : '#e0f2fe');
// grains de précipité, positions fixes
const GRAINS = (() => { let s = 0.37; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; }; return Array.from({ length: 40 }, () => [R(), R()]); })();

// Un tube à essais : sol (solution), reac (réactif ajouté ou null)
function Tube({ x, S, reac, titre, sousTitre, f, neutre }) {
  const pr = reac ? M.tester(S, reac) : [], y0 = 60, h = 170, w = 46, liq = y0 + 70;
  return <g>
    <rect x={x} y={y0} width={w} height={h} rx="0" fill="#fff" opacity="0.6" />
    <path d={`M ${x} ${y0} L ${x} ${y0 + h - 23} A 23 23 0 0 0 ${x + w} ${y0 + h - 23} L ${x + w} ${y0}`} fill="none" stroke={COUL.txt} strokeWidth="2.2" />
    <path d={`M ${x + 1.5} ${liq} L ${x + 1.5} ${y0 + h - 23} A 21.5 21.5 0 0 0 ${x + w - 1.5} ${y0 + h - 23} L ${x + w - 1.5} ${liq} Z`} fill={neutre ? '#e0f2fe' : teinte(S)} />
    {pr.map((p, k) => <g key={p.ion} className={reac ? 'idt1-chute' : ''}>
      <path d={`M ${x + 2} ${liq + 10} L ${x + 2} ${y0 + h - 23} A 21 21 0 0 0 ${x + w - 2} ${y0 + h - 23} L ${x + w - 2} ${liq + 10} Z`} fill={p.coul === '#ffffff' || p.coul === '#f8fafc' ? '#f1f5f9' : p.coul} opacity={p.coul === '#ffffff' || p.coul === '#f8fafc' ? 0.75 + 0.2 * p.abondance : 0.25 + 0.35 * p.abondance} />
      {GRAINS.slice(0, Math.round(12 + 26 * p.abondance)).map(([a, b], i) => <circle key={i} cx={x + 6 + a * (w - 12)} cy={y0 + h - 6 - b * (30 + 30 * p.abondance) - k * 6} r="2.6" fill={p.coul} stroke={p.coul === '#ffffff' || p.coul === '#f8fafc' ? '#475569' : 'none'} strokeWidth="0.9" />)}
    </g>)}
    <line x1={x + 6} y1={y0 + 4} x2={x + 6} y2={y0 + h - 30} stroke="#fff" strokeWidth="3" opacity="0.7" />
    <ellipse cx={x + w / 2} cy={y0} rx={w / 2 + 3} ry="4" fill="none" stroke={COUL.txt} strokeWidth="2" />
    <T x={x + w / 2} y={y0 + h + 24} s={13.5 * f}>{titre}</T>
    {sousTitre && <T x={x + w / 2} y={y0 + h + 42} s={12 * f} c={COUL.txt2} w={600}>{sousTitre}</T>}
    <T x={x + w / 2} y={y0 - 12} s={12 * f} c={pr.length ? COUL.vert : COUL.txt2} w={700}>{!reac ? '' : pr.length ? 'précipité' : 'rien'}</T>
  </g>;
}
// tubes : [{ sol, titre, sousTitre }] ; reac : réactif ajouté dans tous (ou null)
export function Tubes({ tubes, reac = null, label }) {
  const f = estEtroit() ? 1.25 : 1, n = tubes.length, W = 480, pasX = W / n;
  return (
    <svg viewBox="0 0 480 300" style={stl(480)} role="img" aria-label={label || `Tubes à essais${reac ? ` après ajout de ${M.reactif(reac).nom}` : ''} : ${tubes.map(t => `${t.titre} ${reac ? (M.tester(t.sol, reac).length ? 'précipité' : 'pas de précipité') : ''}`).join(', ')}.`}>
      <rect x="0" y="236" width="480" height="10" fill="#cbd5e1" />
      {reac && <T x={240} y={24} s={14 * f} c={COUL.a}>réactif ajouté : {M.reactif(reac).nom}</T>}
      {tubes.map((t, k) => <Tube key={k} x={pasX * k + pasX / 2 - 23} S={typeof t.sol === 'string' ? M.solution(t.sol) : t.sol} reac={reac} titre={t.titre} sousTitre={t.sousTitre} f={f} neutre={t.neutre} />)}
    </svg>);
}

// Banque de données des tests (HTML)
export function BanqueTests({ cache = false }) {
  const td = { padding: '4px 6px', borderTop: '1px solid #e2e8f0', fontSize: 13.5, lineHeight: 1.35 };
  return <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 480, margin: '6px auto', background: '#fff' }}>
    <caption style={{ fontSize: 13.5, fontWeight: 700, color: COUL.txt2, padding: 4 }}>Banque de données : tests de reconnaissance</caption>
    <thead><tr style={{ background: '#f1f5f9' }}><th style={td}>ion</th><th style={td}>réactif</th><th style={td}>observation</th></tr></thead>
    <tbody>{M.IONS.map(i => <tr key={i.id}><td style={{ ...td, fontWeight: 700, whiteSpace: 'nowrap' }}>{i.f}</td><td style={td}>{cache && i.id === 'cl' ? '?' : M.reactif(i.reactif).nom}</td><td style={td}><span style={{ display: 'inline-block', width: 11, height: 11, borderRadius: 6, background: i.coul, border: '1px solid #94a3b8', marginRight: 5 }} />{i.obs}</td></tr>)}</tbody>
  </table></div>;
}

// Courbe de chauffage T = f(t)
export function Chauffage({ pts, tFin = 600, Tmax = 110, repere = null, label }) {
  const e = estEtroit() ? 1.3 : 1, x0 = 56, x1 = 462, y0 = 226, y1 = 22;
  const X = t => x0 + (x1 - x0) * t / tFin, Y = q => y0 - (y0 - y1) * (q - 10) / (Tmax - 10);
  return (
    <svg viewBox="0 0 480 280" style={stl(480)} role="img" aria-label={label || 'Température du liquide en fonction du temps de chauffage.'}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#f8fafc" stroke="#cbd5e1" />
      {[20, 40, 60, 80, 100].filter(q => q <= Tmax).map(q => <g key={q}><line x1={x0} x2={x1} y1={Y(q)} y2={Y(q)} stroke={COUL.grille} /><text x={x0 - 6} y={Y(q) + 4} fontSize={12 * e} textAnchor="end" fill={COUL.txt2}>{q}</text></g>)}
      {Array.from({ length: 50 }, (_, k) => k * 2 + 10).filter(q => q <= Tmax && q % 20).map(q => <line key={q} x1={x0} x2={x0 + 6} y1={Y(q)} y2={Y(q)} stroke={COUL.txt2} />)}
      {[0, 100, 200, 300, 400, 500, 600].filter(t => t <= tFin).map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={y1} y2={y0} stroke={COUL.grille} /><text x={X(t)} y={y0 + 20} fontSize={12 * e} textAnchor="middle" fill={COUL.txt2}>{t}</text></g>)}
      <T x={x0 - 4} y={y1 - 6} s={13 * e} a="start" c={COUL.or}>θ (°C)</T>
      <T x={x1} y={y0 + 42} s={12.5 * e} a="end" c={COUL.txt2} w={600}>durée de chauffage t (s)</T>
      {pts.length > 1 && <polyline points={pts.map(([t, q]) => `${X(t)},${Y(q)}`).join(' ')} fill="none" stroke={COUL.or} strokeWidth="2" opacity="0.6" />}
      {pts.map(([t, q]) => <circle key={t} cx={X(t)} cy={Y(q)} r="3.4" fill={COUL.or} />)}
      {repere != null && <g><line x1={x0} x2={x1} y1={Y(repere)} y2={Y(repere)} stroke={COUL.vert} strokeWidth="2" strokeDasharray="6 4" /><T x={x0 + 8} y={Y(repere) - 8} s={13 * e} a="start" c={COUL.vert}>palier</T></g>}
    </svg>);
}

// Pesée : balance et fiole jaugée
export function Pesee({ m = null, plein = false, tare = false, label }) {
  const f = estEtroit() ? 1.25 : 1;
  return (
    <svg viewBox="0 0 480 240" style={stl(440)} role="img" aria-label={label || `Balance${m != null ? ` affichant ${nb(m, 2)} g` : ''}, fiole jaugée de 10,0 mL ${plein ? 'remplie jusqu’au trait de jauge' : 'vide'}.`}>
      <rect x="120" y="170" width="240" height="44" rx="8" fill="#e2e8f0" stroke={COUL.txt2} strokeWidth="1.6" />
      <rect x="150" y="160" width="180" height="12" rx="4" fill="#94a3b8" />
      <rect x="276" y="180" width="70" height="26" rx="4" fill="#0f172a" />
      <text x="341" y="199" fontSize="15" fontWeight="700" textAnchor="end" fill="#86efac" fontFamily="ui-monospace, monospace">{m == null ? '—' : nb(m, 2)}</text>
      <T x={360} y={232} s={12 * f} c={COUL.txt2} w={600}>{tare ? 'tare faite' : 'g'}</T>
      {/* fiole jaugée */}
      <path d="M 232 40 L 232 96 Q 194 112 194 132 Q 194 160 240 160 Q 286 160 286 132 Q 286 112 248 96 L 248 40" fill="#fff" stroke={COUL.txt} strokeWidth="2.2" />
      {plein && <path d="M 233 66 L 233 97 Q 196 112 196 132 Q 196 158 240 158 Q 284 158 284 132 Q 284 112 247 97 L 247 66 Z" fill="#e0f2fe" />}
      <line x1="228" x2="252" y1="66" y2="66" stroke={COUL.txt} strokeWidth="2" />
      <rect x="228" y="30" width="24" height="12" rx="3" fill="#cbd5e1" stroke={COUL.txt} />
      <T x={300} y={62} s={13 * f} a="start" c={COUL.txt2} w={600}>trait de jauge</T>
      <T x={300} y={84} s={13 * f} a="start" c={COUL.txt}>V = 10,0 mL</T>
      <T x={120} y={120} s={13 * f} a="end" c={COUL.txt2} w={600}>{plein ? 'liquide inconnu' : 'fiole vide et sèche'}</T>
    </svg>);
}

// ---------- cartes « À retenir » ----------
export function CarteTest() {
  return (
    <svg viewBox="0 0 300 176" style={cs} role="img" aria-label="Test de reconnaissance d’un ion : on ajoute quelques gouttes d’un réactif ; un précipité de couleur caractéristique signale l’ion. On compare à une banque de données.">
      <path d="M 40 30 L 40 128 A 18 18 0 0 0 76 128 L 76 30" fill="#e0f2fe" stroke={COUL.txt} strokeWidth="2" />
      {GRAINS.slice(0, 22).map(([a, b], i) => <circle key={i} cx={46 + a * 24} cy={138 - b * 26} r="2.6" fill="#38bdf8" />)}
      <circle cx="58" cy="16" r="5" fill="#94a3b8" /><T x={70} y={20} s={12.5} a="start" c={COUL.txt2} w={600}>réactif</T>
      <T x={92} y={70} s={13.5} a="start">ion + réactif</T>
      <T x={92} y={92} s={13.5} a="start" c={COUL.vert}>→ précipité coloré</T>
      <rect x="92" y="108" width="202" height="44" rx="8" fill="#f0fdf4" stroke="#15803d" />
      <T x={193} y={126} s={12.5} w={600}>Cu²⁺ + soude : bleu</T><T x={193} y={144} s={12.5} w={600}>Cl⁻ + nitrate d’argent : blanc</T>
      <T x={150} y={172} s={12.5} c={COUL.txt2} w={600}>observation comparée à une banque de données</T>
    </svg>);
}
export function CarteTemoin() {
  const tube = (x, coul, grains, t1, t2) => <g>
    <path d={`M ${x} 30 L ${x} 112 A 16 16 0 0 0 ${x + 32} 112 L ${x + 32} 30`} fill="#e0f2fe" stroke={COUL.txt} strokeWidth="2" />
    {grains && GRAINS.slice(0, 18).map(([a, b], i) => <circle key={i} cx={x + 5 + a * 22} cy={122 - b * 22} r="2.4" fill={coul} stroke="#475569" strokeWidth="0.9" />)}
    <T x={x + 16} y={150} s={12.5}>{t1}</T><T x={x + 16} y={166} s={11.5} c={COUL.txt2} w={600}>{t2}</T></g>;
  return (
    <svg viewBox="0 0 300 180" style={cs} role="img" aria-label="Trois tubes avec le même réactif : l’échantillon ; un témoin négatif (eau distillée, pas de précipité : le réactif seul ne réagit pas) ; un témoin positif (solution contenant l’ion, précipité : le test fonctionne).">
      {tube(22, '#ffffff', true, 'échantillon', 'précipité ?')}
      {tube(132, '#ffffff', false, 'témoin −', 'eau distillée')}
      {tube(242, '#ffffff', true, 'témoin +', 'ion connu')}
      <T x={150} y={18} s={12.5} c={COUL.a}>même réactif dans les trois tubes</T>
    </svg>);
}
export function CarteEbullition() {
  return (
    <svg viewBox="0 0 300 176" style={cs} role="img" aria-label="Chauffage d’un liquide pur : la température monte puis reste constante pendant l’ébullition ; la température du palier est la température d’ébullition, caractéristique de l’espèce (à pression donnée).">
      <line x1="30" x2="290" y1="134" y2="134" stroke={COUL.txt2} /><line x1="30" x2="30" y1="16" y2="134" stroke={COUL.txt2} />
      <path d="M 30 124 Q 90 60 140 52 L 286 52" fill="none" stroke={COUL.or} strokeWidth="2.8" />
      <line x1="30" x2="286" y1="52" y2="52" stroke={COUL.vert} strokeDasharray="5 4" />
      <T x={210} y={44} s={13} c={COUL.vert}>palier : θ éb</T>
      <T x={36} y={22} s={12.5} a="start" c={COUL.or}>θ</T><T x={288} y={150} s={12} a="end" c={COUL.txt2} w={600}>t</T>
      <T x={150} y={170} s={12.5} w={600}>espèce pure : température constante</T>
    </svg>);
}
export function CarteMasseVol() {
  return (
    <svg viewBox="0 0 300 160" style={cs} role="img" aria-label="Masse volumique : rho égale m divisé par V. On pèse un volume connu de liquide (fiole jaugée) ; on compare à une table, avec l’incertitude.">
      <path d="M 52 20 L 52 58 Q 26 70 26 86 Q 26 106 58 106 Q 90 106 90 86 Q 90 70 64 58 L 64 20" fill="#e0f2fe" stroke={COUL.txt} strokeWidth="2" />
      <line x1="48" x2="68" y1="36" y2="36" stroke={COUL.txt} strokeWidth="2" />
      <rect x="18" y="108" width="80" height="14" rx="4" fill="#94a3b8" />
      <FormuleSvg x={196} y={62} s={20} w={700} parts={['ρ = ', { h: 'm', b: 'V' }]} />
      <T x={196} y={104} s={12.5} c={COUL.txt2} w={600}>m : pesée ; V : fiole jaugée</T>
      <T x={150} y={148} s={12.5} w={600}>comparer à une table, avec l’incertitude</T>
    </svg>);
}
