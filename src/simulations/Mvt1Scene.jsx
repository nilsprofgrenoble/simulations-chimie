/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 425 « Décrire un mouvement rectiligne : vitesse, accélération, méthode d'Euler » (première STL, PCM).
import * as M from "./mvt1Modele";

export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#7e22ce' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
// flèche (vecteur) de (x1, y) vers (x2, y), avec flèche au-dessus du nom
export const Fleche = ({ x1, x2, y, c, nom, haut = true }) => {
  if (Math.abs(x2 - x1) < 2) return null;
  const s = Math.sign(x2 - x1);
  return <g><line x1={x1} y1={y} x2={x2 - s * 9} y2={y} stroke={c} strokeWidth="3.4" /><path d={`M ${x2} ${y} l ${-s * 12} -6.5 l 0 13 z`} fill={c} />
    {nom && <g><text x={(x1 + x2) / 2} y={haut ? y - 9 : y + 22} textAnchor="middle" fontSize="15" fontWeight="800" fill={c} fontStyle="italic">{nom}</text><line x1={(x1 + x2) / 2 - 5} x2={(x1 + x2) / 2 + 6} y1={haut ? y - 24 : y + 7} y2={haut ? y - 24 : y + 7} stroke={c} strokeWidth="1.4" /><path d={`M ${(x1 + x2) / 2 + 8} ${haut ? y - 24 : y + 7} l -4 -2.5 l 0 5 z`} fill={c} /></g>}</g>;
};
const Trottinette = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}>
  <rect x="-22" y="-4" width="40" height="6" rx="3" fill="#334155" /><line x1="16" y1="-2" x2="20" y2="-34" stroke="#334155" strokeWidth="3" /><line x1="13" y1="-34" x2="27" y2="-34" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
  <circle cx="-18" cy="6" r="6" fill="#0f172a" /><circle cx="18" cy="6" r="6" fill="#0f172a" /><circle cx="-18" cy="6" r="2" fill="#cbd5e1" /><circle cx="18" cy="6" r="2" fill="#cbd5e1" />
</g>;

// numéros d'images à écrire : les images repérées d'abord, puis les autres si elles ne chevauchent rien (écart ≥ 15 unités)
function etiquettes(xs, prio) {
  const pris = [];
  const libre = x => pris.every(p => Math.abs(xs[p] - x) >= 15);
  prio.forEach(i => { if (i < xs.length) pris.push(i); });
  xs.forEach((x, i) => { if (!pris.includes(i) && libre(x)) pris.push(i); });
  return pris;
}

/**
 * Piste rectiligne vue de côté : graduations en mètres, positions successives (chronophotographie) et trottinette à la date t.
 * pts : [[t, x], …] ; t : date courante ; vec : afficher vecteurs vitesse et accélération ; marque : indices de deux images à repérer.
 */
export function Piste({ m, pts = null, t = null, xMax = 48, vec = false, marque = null, numeros = false, label, axeVisible = true }) {
  const W = 480, x0 = 26, x1 = 458, X = x => x0 + x / xMax * (x1 - x0), yS = 120;
  const xs = t != null ? m.x(t) : null, vv = t != null ? m.v(t) : 0, aa = t != null ? m.a(t) : 0;
  const gr = xMax <= 15 ? 1 : xMax <= 30 ? 5 : 10;
  return (
    <svg viewBox="0 -8 480 196" style={stl(480)} role="img" aria-label={label || `Piste rectiligne graduée en mètres${pts ? ` avec ${pts.length} positions successives de la trottinette prises à intervalles réguliers` : ''}${t != null ? `, trottinette à ${M.nbf(xs, 1)} m` : ''}.`}>
      <rect x="0" y={yS + 12} width="480" height="40" fill="#e2e8f0" /><rect x="0" y={yS + 10} width="480" height="4" fill="#94a3b8" />
      {axeVisible && <g>{Array.from({ length: Math.floor(xMax / gr) + 1 }, (_, i) => i * gr).map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={yS + 14} y2={yS + 22} stroke="#475569" /><text x={X(v)} y={yS + 38} textAnchor="middle" fontSize="13.5" fill={COUL.txt2}>{v}</text></g>)}
        <T x={470} y={yS + 54} s={13} c={COUL.txt2} a="end" w={600}>x (m)</T></g>}
      {pts && pts.map(([, x], i) => <circle key={i} cx={X(x)} cy={yS + 2} r={marque && marque.includes(i) ? 6.5 : 4.5} fill={marque && marque.includes(i) ? COUL.orange : COUL.bleu} stroke="white" strokeWidth="1.5" />)}
      {pts && numeros && etiquettes(pts.map(([, x]) => X(x)), marque || []).map(i => <text key={`n${i}`} x={X(pts[i][1])} y={yS - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill={marque && marque.includes(i) ? COUL.orange : COUL.txt2}>{i}</text>)}
      {t != null && <Trottinette x={X(xs)} y={yS + 4 - 8} />}
      {t != null && vec && <g><Fleche x1={X(xs)} x2={X(xs) + vv * 12} y={40} c={COUL.vert} nom="v" />{aa !== 0 && <Fleche x1={X(xs)} x2={X(xs) + aa * 24} y={70} c={COUL.orange} nom="a" haut={false} />}</g>}
    </svg>);
}

/** Graphe générique y(t) : courbe, points, sécante, tangente, curseur. */
export function Graphe({ fn = null, pts = null, pts2 = null, tMax = 11, yMax = 50, yNom = 'x (m)', yPas = 10, tPas = 1, secante = null, tangente = null, curseur = null, label, escalier = false }) {
  const W = 480, x0 = 60, x1 = 462, y0 = 22, y1 = 214, X = t => x0 + t / tMax * (x1 - x0), Y = v => y1 - v / yMax * (y1 - y0);
  const cl = v => Math.min(Math.max(v, -yMax * 0.02), yMax * 1.04);
  const courbe = fn ? Array.from({ length: 221 }, (_, i) => { const t = i / 220 * tMax; return `${X(t).toFixed(1)},${Y(cl(fn(t))).toFixed(1)}`; }).join(' ') : '';
  return (
    <svg viewBox="0 0 480 262" style={stl(480)} role="img" aria-label={label || `Graphique de ${yNom} en fonction du temps.`}>
      {Array.from({ length: Math.floor(yMax / yPas) + 1 }, (_, i) => i * yPas).map(v => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" /><text x={x0 - 8} y={Y(v) + 5} textAnchor="end" fontSize="14" fill={COUL.txt2}>{M.nbf(v, v % 1 ? 1 : 0)}</text></g>)}
      {Array.from({ length: Math.floor(tMax / tPas + 1e-9) + 1 }, (_, i) => i * tPas).map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={y0} y2={y1} stroke="#f1f5f9" /><text x={X(t)} y={y1 + 20} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{M.nbf(t, t % 1 ? 1 : 0)}</text></g>)}
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      {fn && <polyline points={courbe} fill="none" stroke={COUL.violet} strokeWidth="3" />}
      {pts2 && <g>{escalier ? <polyline points={pts2.map(([t, v]) => `${X(t)},${Y(v)}`).join(' ')} fill="none" stroke={COUL.orange} strokeWidth="2" strokeDasharray="5 3" /> : null}{pts2.map(([t, v], i) => <rect key={i} x={X(t) - 4.5} y={Y(v) - 4.5} width="9" height="9" fill={COUL.orange} transform={`rotate(45 ${X(t)} ${Y(v)})`} />)}</g>}
      {pts && pts.map(([t, v], i) => <circle key={i} cx={X(t)} cy={Y(v)} r="4.5" fill={COUL.bleu} />)}
      {secante && <g><line x1={X(secante[0][0])} y1={Y(secante[0][1])} x2={X(secante[1][0])} y2={Y(secante[1][1])} stroke={COUL.bleu} strokeWidth="2.2" strokeDasharray="6 4" />{secante.map(([t, v], i) => <circle key={i} cx={X(t)} cy={Y(v)} r="5" fill="white" stroke={COUL.bleu} strokeWidth="2" />)}</g>}
      {tangente && <g><line x1={X(tangente[0][0])} y1={Y(tangente[0][1])} x2={X(tangente[1][0])} y2={Y(tangente[1][1])} stroke={COUL.rouge} strokeWidth="2.4" />{tangente.slice(2).map(([t, v], i) => <circle key={i} cx={X(t)} cy={Y(v)} r="5" fill={COUL.rouge} />)}</g>}
      {curseur != null && fn && <g><line x1={X(curseur)} x2={X(curseur)} y1={y0} y2={y1} stroke={COUL.orange} strokeDasharray="4 3" /><circle cx={X(curseur)} cy={Y(cl(fn(curseur)))} r="6" fill={COUL.orange} /></g>}
      <text x={16} y={(y0 + y1) / 2} fontSize="13.5" fill={COUL.txt2} textAnchor="middle" transform={`rotate(-90 16 ${(y0 + y1) / 2})`}>{yNom}</text>
      <text x={(x0 + x1) / 2} y={254} fontSize="13.5" fill={COUL.txt2} textAnchor="middle">temps t (s)</text>
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteReferentiel() {
  return (
    <svg viewBox="0 0 300 200" style={cs} role="img" aria-label="Le mouvement dépend du référentiel : le casque du conducteur est immobile dans le référentiel de la trottinette et en mouvement dans le référentiel terrestre.">
      <T x={150} y={20} s={14}>tout dépend du référentiel</T>
      <rect x="10" y="40" width="280" height="22" fill="#e2e8f0" /><Trottinette x={150} y={34} k={1.3} />
      <Fleche x1={120} x2={200} y={88} c={COUL.vert} nom="v" />
      <T x={150} y={136} s={12.5} w={600}>sol (terrestre) : le casque avance</T><T x={150} y={158} s={12.5} w={600}>trottinette : le casque est immobile</T>
      <T x={150} y={186} s={12} c={COUL.txt2} w={600}>position et vitesse dépendent du référentiel</T>
    </svg>);
}
export function CarteVitesse() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Vitesse moyenne entre deux dates : pente de la sécante ; vitesse à la date t : nombre dérivé, pente de la tangente, limite de la vitesse moyenne quand Δt tend vers 0.">
      <T x={150} y={20} s={14}>vitesse moyenne et vitesse à t</T>
      <line x1="30" x2="290" y1="150" y2="150" stroke="#64748b" /><line x1="30" x2="30" y1="32" y2="150" stroke="#64748b" />
      <path d="M 30 150 Q 160 150 280 40" fill="none" stroke={COUL.violet} strokeWidth="3" />
      <line x1="120" y1="139" x2="240" y2="74" stroke={COUL.bleu} strokeWidth="2" strokeDasharray="5 3" /><line x1="70" y1="151.7" x2="200" y2="112" stroke={COUL.rouge} strokeWidth="2" /><circle cx="120" cy="136.5" r="3" fill={COUL.rouge} />
      <T x={250} y={68} s={12} c={COUL.bleu} a="start">sécante</T><T x={204} y={126} s={12} c={COUL.rouge} a="start">tangente</T>
      <T x={150} y={178} s={12.5} w={600}>v(moy) = Δx divisé par Δt</T><T x={150} y={200} s={12.5} w={600}>v(t) = dx/dt : pente de la tangente</T>
    </svg>);
}
export function CarteAcceleration() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Accélération : a = dv/dt, en m/s² ; vecteur accélération dans le sens de la vitesse si elle augmente, en sens opposé si elle diminue, nul si le mouvement est rectiligne uniforme.">
      <T x={150} y={20} s={14}>a = dv/dt (m/s²)</T>
      {[['accélère', 1], ['uniforme', 0], ['ralentit', -1]].map(([n, s], i) => <g key={n}><T x={44} y={58 + i * 46} s={12.5} a="start" w={700} c={COUL.txt}>{n}</T>
        <Fleche x1={140} x2={220} y={52 + i * 46} c={COUL.vert} nom={null} />{s !== 0 ? <Fleche x1={180} x2={180 + s * 40} y={68 + i * 46} c={COUL.orange} nom={null} /> : <text x={180} y={74 + i * 46} fontSize="12" fill={COUL.orange} fontWeight="700" textAnchor="middle">a = 0</text>}</g>)}
      <T x={150} y={190} s={12} w={600}><tspan fill={COUL.vert}>vitesse</tspan> · <tspan fill={COUL.orange}>accélération</tspan></T>
    </svg>);
}
export function CarteEuler() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Méthode d’Euler : x(t + Δt) ≈ x(t) + v(t) × Δt, pas après pas ; plus le pas Δt est petit, plus les positions calculées sont proches des vraies.">
      <T x={150} y={20} s={14}>méthode d’Euler</T>
      <line x1="30" x2="290" y1="150" y2="150" stroke="#64748b" /><line x1="30" x2="30" y1="32" y2="150" stroke="#64748b" />
      <path d="M 30 150 Q 170 150 280 40" fill="none" stroke={COUL.violet} strokeWidth="3" />
      <polyline points="30,150 92,150 154,136 216,108 278,66" fill="none" stroke={COUL.orange} strokeWidth="2" strokeDasharray="5 3" />
      {[[30, 150], [92, 150], [154, 136], [216, 108], [278, 66]].map(([x, y], i) => <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill={COUL.orange} transform={`rotate(45 ${x} ${y})`} />)}
      <T x={150} y={176} s={12.5} c={COUL.bleu} w={600}>x(t + Δt) ≈ x(t) + v(t) × Δt</T><T x={150} y={198} s={12.5} w={600}>Δt plus petit : plus proche du réel</T>
    </svg>);
}
