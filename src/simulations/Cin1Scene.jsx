/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 424 « Cinétique : vitesse, temps de demi-réaction et catalyse » (première STL, PCM).
import * as M from "./cin1Modele";

export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#7e22ce' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
const pas = tMax => (tMax <= 300 ? 50 : tMax <= 900 ? 100 : tMax <= 1500 ? 250 : 500);

/**
 * Courbe de suivi : concentration du réactif (violet) et éventuellement du produit (bleu) en fonction du temps.
 * courbes : [{ k, couleur, nom }] ; tangenteA : date de la tangente (s) ; demi : repère t½ ; marque : date d'un point.
 */
export function Suivi({ courbes, tMax = 1200, produit = false, tangenteA = null, demi = false, marque = null, grilleFine = false, axeT = true, label, nomsCourbes = null }) {
  const W = 480, x0 = 64, x1 = 462, y0 = 30, y1 = 232, X = t => x0 + t / tMax * (x1 - x0), Y = c => y1 - c / 22 * (y1 - y0);
  const p = pas(tMax), graduT = Array.from({ length: Math.floor(tMax / p) + 1 }, (_, i) => i * p);
  const pts = (f, k) => Array.from({ length: 121 }, (_, i) => { const t = i / 120 * tMax; return `${X(t).toFixed(1)},${Y(f(t, k)).toFixed(1)}`; }).join(' ');
  const k0 = courbes[0].k, tg = tangenteA != null ? M.tangente(tangenteA, k0) : null;
  const tFinVis = tg ? Math.min(tg.tFin, tMax) : 0, cFinVis = tg ? tg.c + tg.pente * (tFinVis - tg.t0) : 0;
  const th = M.tDemi(k0);
  return (
    <svg viewBox={`0 0 ${W} 280`} style={stl(480)} role="img" aria-label={label || `Concentration du cristal violet en fonction du temps : elle part de 20 µmol·L⁻¹ et diminue de plus en plus lentement${produit ? ', tandis que celle du produit augmente' : ''}.`}>
      {(grilleFine ? [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22] : [0, 5, 10, 15, 20]).map(c => <line key={`g${c}`} x1={x0} x2={x1} y1={Y(c)} y2={Y(c)} stroke={c % 5 === 0 ? '#e2e8f0' : '#f1f5f9'} />)}
      {graduT.map(t => <line key={`v${t}`} x1={X(t)} x2={X(t)} y1={y0} y2={y1} stroke={grilleFine ? '#e2e8f0' : '#f1f5f9'} />)}
      {grilleFine && graduT.length > 1 && graduT.slice(0, -1).flatMap((t, i) => [1, 2, 3, 4].map(q => { const tq = t + q * (graduT[i + 1] - t) / 5; return <line key={`vf${i}-${q}`} x1={X(tq)} x2={X(tq)} y1={y0} y2={y1} stroke="#f1f5f9" />; }))}
      {[0, 5, 10, 15, 20].map(c => <text key={c} x={x0 - 8} y={Y(c) + 5} textAnchor="end" fontSize="14" fill={COUL.txt2}>{c}</text>)}
      {axeT && graduT.map(t => <text key={t} x={X(t)} y={y1 + 20} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{t}</text>)}
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      {courbes.map((cb, i) => <polyline key={i} points={pts(M.conc, cb.k)} fill="none" stroke={cb.couleur || COUL.violet} strokeWidth="3" strokeDasharray={i ? '7 5' : ''} />)}
      {produit && <polyline points={pts(M.produit, k0)} fill="none" stroke={COUL.bleu} strokeWidth="3" />}
      {nomsCourbes && nomsCourbes.map(([txt, c, x, y], i) => <T key={i} x={x} y={y} s={13.5} c={c} a="start">{txt}</T>)}
      {demi && th < tMax && <g><line x1={x0} x2={X(th)} y1={Y(10)} y2={Y(10)} stroke={COUL.orange} strokeDasharray="5 4" strokeWidth="1.6" /><line x1={X(th)} x2={X(th)} y1={Y(10)} y2={y1} stroke={COUL.orange} strokeDasharray="5 4" strokeWidth="1.6" /><T x={X(th) + 6} y={y1 - 8} s={14} c={COUL.orange} a="start">t½</T><T x={x0 + 6} y={Y(10) - 7} s={13} c={COUL.orange} a="start">c₀ / 2</T></g>}
      {tg && <g><line x1={X(tg.t0)} y1={Y(tg.c)} x2={X(tFinVis)} y2={Y(cFinVis)} stroke={COUL.rouge} strokeWidth="2.2" />{tg.t0 > 0 && <line x1={X(tg.t0) - (X(tFinVis) - X(tg.t0)) * 0.18} y1={Y(tg.c) - (Y(cFinVis) - Y(tg.c)) * 0.18} x2={X(tg.t0)} y2={Y(tg.c)} stroke={COUL.rouge} strokeWidth="2.2" />}
        <circle cx={X(tg.t0)} cy={Y(tg.c)} r="5.5" fill={COUL.rouge} />{tg.tFin <= tMax && <circle cx={X(tg.tFin)} cy={Y(0)} r="5" fill="white" stroke={COUL.rouge} strokeWidth="2" />}</g>}
      {marque != null && <circle cx={X(marque)} cy={Y(M.conc(marque, k0))} r="6" fill={COUL.orange} />}
      <text x={16} y={(y0 + y1) / 2} fontSize="13.5" fill={COUL.txt2} textAnchor="middle" transform={`rotate(-90 16 ${(y0 + y1) / 2})`}>c (µmol·L⁻¹)</text>
      <text x={(x0 + x1) / 2} y={272} fontSize="13.5" fill={COUL.txt2} textAnchor="middle">temps t (s)</text>
    </svg>);
}

/** Tableau de mesures (temps, concentration), mis en forme comme une feuille de tableur. */
export function Tableur({ tab, surligne = [], colV = false, label }) {
  const W = 480, n = tab.length, cw = (W - 120) / n;
  return (
    <svg viewBox={`0 0 480 ${colV ? 140 : 100}`} style={stl(480)} role="img" aria-label={label || `Tableau de mesures : temps toutes les ${tab[1][0]} s et concentration du cristal violet en µmol·L⁻¹.`}>
      {['t (s)', 'c (µmol·L⁻¹)', ...(colV ? ['v (µmol·L⁻¹·s⁻¹)'] : [])].map((h, r) => <g key={h}><rect x="4" y={10 + r * 42} width="112" height="40" fill="#e2e8f0" stroke="#94a3b8" /><text x="60" y={35 + r * 42} textAnchor="middle" fontSize={r === 2 ? 11 : 14} fontWeight="700" fill={COUL.txt}>{h}</text></g>)}
      {tab.map(([t, c], i) => <g key={t}>
        <rect x={116 + i * cw} y="10" width={cw} height="40" fill={surligne.includes(i) ? '#fef3c7' : 'white'} stroke="#94a3b8" /><text x={116 + i * cw + cw / 2} y="35" textAnchor="middle" fontSize="14" fill={COUL.txt}>{t}</text>
        <rect x={116 + i * cw} y="52" width={cw} height="40" fill={surligne.includes(i) ? '#fef3c7' : 'white'} stroke="#94a3b8" /><text x={116 + i * cw + cw / 2} y="77" textAnchor="middle" fontSize="14" fill={COUL.txt}>{M.nbf(c, c >= 10 ? 1 : 2)}</text>
      </g>)}
    </svg>);
}

/** Trois (ou quatre) tubes d'eau oxygénée : dégagement de dioxygène plus ou moins abondant selon le catalyseur. */
export function Tubes({ ids = ['aucun', 'fer', 'platine', 'catalase'], noms = true, label }) {
  const W = 480, n = ids.length, dx = W / n;
  return (
    <svg viewBox="0 -6 480 250" style={stl(480)} role="img" aria-label={label || `Tubes d’eau oxygénée : ${ids.map(id => `${M.cata(id).nom} : ${M.cata(id).kRel > 0.3 ? 'dégagement gazeux abondant' : M.cata(id).kRel > 0.05 ? 'dégagement modéré' : 'presque aucune bulle'}`).join(' ; ')}.`}>
      <style>{`@keyframes cin1b{0%{transform:translateY(0);opacity:.95}100%{transform:translateY(-120px);opacity:0}} .cin1-b{animation:cin1b linear infinite} @media (prefers-reduced-motion: reduce){.cin1-b{animation:none}}`}</style>
      {ids.map((id, i) => { const c = M.cata(id), cx = dx * i + dx / 2, nb = Math.round(c.kRel * 14);
        return <g key={id}>
          <rect x={cx - 24} y="40" width="48" height="150" rx="4" fill="#f8fafc" /><rect x={cx - 22} y="80" width="44" height="108" fill="#e0f2fe" />
          {id === 'fer' && <rect x={cx - 22} y="80" width="44" height="108" fill="#fde68a" opacity="0.55" />}
          {id === 'platine' && <><line x1={cx} y1="20" x2={cx} y2="178" stroke="#94a3b8" strokeWidth="3" /><path d={`M ${cx} 178 l -6 6 l 12 0 z`} fill="#94a3b8" /></>}
          {id === 'catalase' && <g>{[[-10, 176], [4, 180], [12, 172], [-2, 170]].map(([a, b], k) => <circle key={k} cx={cx + a} cy={b} r="5" fill="#fef3c7" stroke="#a16207" />)}</g>}
          {Array.from({ length: nb }, (_, k) => <circle key={k} className="cin1-b" cx={cx - 16 + (k * 7) % 32} cy={186 - (k % 3) * 4} r={2 + (k % 3)} fill="white" stroke="#0369a1" strokeWidth="1" style={{ animationDuration: `${1.4 + (k % 4) * 0.35}s`, animationDelay: `${-k * 0.23}s` }} />)}
          {c.kRel > 0.3 && <ellipse cx={cx} cy="80" rx="22" ry="6" fill="white" stroke="#bae6fd" />}
          <path d={`M ${cx - 24} 36 L ${cx - 24} 186 Q ${cx - 24} 200 ${cx} 200 Q ${cx + 24} 200 ${cx + 24} 186 L ${cx + 24} 36`} fill="none" stroke="#64748b" strokeWidth="2.5" />
          {noms && <T x={cx} y={222} s={12.5}>{['sans catalyseur', 'ions Fe³⁺', 'platine', 'catalase'][['aucun', 'fer', 'platine', 'catalase'].indexOf(id)]}</T>}
        </g>; })}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteVitesse() {
  const k = M.kDe(), x0 = 30, x1 = 290, y0 = 34, y1 = 160, X = t => x0 + t / 1000 * (x1 - x0), Y = c => y1 - c / 22 * (y1 - y0);
  const pts = Array.from({ length: 61 }, (_, i) => `${X(i / 60 * 1000)},${Y(M.conc(i / 60 * 1000, k))}`).join(' ');
  const tg = M.tangente(150, k);
  return (
    <svg viewBox="0 0 300 220" style={cs} role="img" aria-label="Vitesse de disparition d’un réactif : opposé du coefficient directeur de la tangente à la courbe c(t) à la date t ; elle diminue au cours du temps.">
      <T x={150} y={20} s={14}>la vitesse se lit sur la tangente</T>
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      <polyline points={pts} fill="none" stroke={COUL.violet} strokeWidth="3" />
      <line x1={X(150) - 30} y1={Y(tg.c) - 30 * (Y(0) - Y(tg.c)) / (X(tg.tFin) - X(150))} x2={X(tg.tFin)} y2={Y(0)} stroke={COUL.rouge} strokeWidth="2" /><circle cx={X(150)} cy={Y(tg.c)} r="4.5" fill={COUL.rouge} />
      <T x={x1 - 4} y={y1 + 14} s={12} c={COUL.txt2} a="end" w={600}>t</T><T x={x0 + 8} y={y0 + 4} s={12} c={COUL.txt2} a="start" w={600}>c(réactif)</T>
      <T x={150} y={186} s={12.5} w={600}>réactif : v = − pente (positive)</T>
      <T x={150} y={206} s={12.5} w={600}>produit : v = + pente</T>
    </svg>);
}
export function CarteTableur() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Au tableur : vitesse approchée de disparition à la date t égale à moins la variation de concentration entre t et t + Δt, divisée par Δt ; impossible pour la dernière ligne.">
      <T x={150} y={20} s={14}>au tableur : petits écarts</T>
      {[['t (s)', 'c', 'v'], ['0', 'c₀', 'v₀'], ['Δt', 'c₁', 'v₁'], ['…', '…', '—']].map((r, i) => r.map((x, j) => <g key={`${i}${j}`}><rect x={30 + j * 80} y={32 + i * 28} width="80" height="28" fill={i === 0 ? '#e2e8f0' : 'white'} stroke="#94a3b8" /><text x={70 + j * 80} y={51 + i * 28} textAnchor="middle" fontSize="13.5" fontWeight={i === 0 ? 700 : 500} fill={COUL.txt}>{x}</text></g>))}
      <T x={150} y={170} s={13} c={COUL.bleu} w={600}>v(t) ≈ − (c(t + Δt) − c(t)) divisé par Δt</T>
      <T x={150} y={194} s={12.5} w={600}>pas de valeur pour la dernière ligne</T>
    </svg>);
}
export function CarteDemi() {
  const k = M.kDe(), x0 = 30, x1 = 290, y0 = 34, y1 = 150, X = t => x0 + t / 1000 * (x1 - x0), Y = c => y1 - c / 22 * (y1 - y0), th = M.tDemi(k);
  const pts = Array.from({ length: 61 }, (_, i) => `${X(i / 60 * 1000)},${Y(M.conc(i / 60 * 1000, k))}`).join(' ');
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Temps de demi-réaction : durée au bout de laquelle la concentration du réactif limitant vaut la moitié de sa valeur initiale (ou celle du produit la moitié de sa valeur finale).">
      <T x={150} y={20} s={14}>temps de demi-réaction t½</T>
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      <polyline points={pts} fill="none" stroke={COUL.violet} strokeWidth="3" />
      <line x1={x0} x2={X(th)} y1={Y(10)} y2={Y(10)} stroke={COUL.orange} strokeDasharray="4 3" /><line x1={X(th)} x2={X(th)} y1={Y(10)} y2={y1} stroke={COUL.orange} strokeDasharray="4 3" />
      <T x={x0 + 4} y={Y(20) - 6} s={12.5} c={COUL.violet} a="start">c₀</T><T x={x0 + 4} y={Y(10) - 6} s={12.5} c={COUL.orange} a="start">c₀ / 2</T><T x={X(th)} y={y1 + 16} s={12.5} c={COUL.orange}>t½</T>
      <T x={150} y={190} s={12.5} w={600}>réactif limitant : c = c₀ / 2</T><T x={150} y={208} s={12.5} w={600}>produit : moitié de sa valeur finale</T>
    </svg>);
}
export function CarteFacteurs() {
  const k1 = M.kDe(), k2 = M.kDe(0.010, 40), x0 = 30, x1 = 290, y0 = 34, y1 = 150, X = t => x0 + t / 1000 * (x1 - x0), Y = c => y1 - c / 22 * (y1 - y0);
  const pts = k => Array.from({ length: 61 }, (_, i) => `${X(i / 60 * 1000)},${Y(M.conc(i / 60 * 1000, k))}`).join(' ');
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Facteurs cinétiques : une température plus élevée ou des réactifs plus concentrés rendent la réaction plus rapide (courbe qui descend plus vite).">
      <T x={150} y={20} s={14}>facteurs cinétiques</T>
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      <polyline points={pts(k1)} fill="none" stroke={COUL.violet} strokeWidth="3" /><polyline points={pts(k2)} fill="none" stroke={COUL.rouge} strokeWidth="3" strokeDasharray="7 4" />
      <T x={205} y={112} s={12.5} c={COUL.violet} a="start">référence</T><T x={104} y={62} s={12.5} c={COUL.rouge} a="start">plus chaud ou plus concentré</T>
      <T x={150} y={188} s={12.5} w={600}>T ↑ ou c(réactifs) ↑ : plus rapide</T><T x={150} y={206} s={12.5} w={600}>refroidir ou diluer : ralentir</T>
    </svg>);
}
export function CarteCatalyse() {
  return (
    <svg viewBox="0 0 300 224" style={cs} role="img" aria-label="Catalyseur : accélère la réaction, n’est ni consommé ni produit, absent de l’équation. Catalyse homogène : même phase que les réactifs ; hétérogène : phase différente ; enzymatique : le catalyseur est une enzyme.">
      <T x={150} y={20} s={14}>un catalyseur</T>
      <T x={150} y={44} s={12.5} w={600}>accélère, n’est pas consommé,</T><T x={150} y={62} s={12.5} w={600}>n’apparaît pas dans l’équation</T>
      {[['homogène', 'même phase', '#dbeafe', COUL.bleu], ['hétérogène', 'autre phase', '#e2e8f0', '#334155'], ['enzymatique', 'une enzyme', '#dcfce7', COUL.vert]].map(([a, b, f, c], i) => <g key={a}><rect x={8 + i * 96} y="80" width="90" height="74" rx="10" fill={f} stroke={c} /><T x={53 + i * 96} y={108} s={13} c={c}>{a}</T><T x={53 + i * 96} y={132} s={12} w={600}>{b}</T></g>)}
      <T x={150} y={182} s={12} c={COUL.txt2} w={600}>ex. : ions Fe³⁺ dissous · platine solide</T><T x={150} y={200} s={12} c={COUL.txt2} w={600}>· catalase (protéine)</T>
    </svg>);
}
