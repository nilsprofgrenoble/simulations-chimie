/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 427 « Ondes mécaniques et son » (première STL, PCM).
import * as M from "./ond1Modele";

export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#7e22ce' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
const Fl = ({ x1, y1, x2, y2, c = COUL.txt2, w = 2 }) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L; return <g><line x1={x1} y1={y1} x2={x2 - ux * 8} y2={y2 - uy * 8} stroke={c} strokeWidth={w} /><path d={`M ${x2} ${y2} L ${x2 - ux * 9 - uy * 5} ${y2 - uy * 9 + ux * 5} L ${x2 - ux * 9 + uy * 5} ${y2 - uy * 9 - ux * 5} Z`} fill={c} /></g>; };

/**
 * Ola dans une tribune (onde transversale) : 30 spectateurs sur 60 m ; ils se lèvent au passage de la perturbation.
 * t : date (s) ; c : célérité (m/s) ; marques : abscisses (m) à repérer.
 */
export function Ola({ t = 2, c = 12, marques = [], suivi = null, label }) {
  const W = 480, x0 = 30, x1 = 450, X = x => x0 + x / 60 * (x1 - x0), base = 150;
  return (
    <svg viewBox="0 -6 480 220" style={stl(480)} role="img" aria-label={label || `Ola dans une tribune : la perturbation se trouve vers ${M.nbf(Math.min(60, c * t), 0)} m ; chaque spectateur se lève puis se rassoit sur place.`}>
      <rect x="0" y={base + 6} width={W} height="58" fill="#e2e8f0" />
      {[0, 10, 20, 30, 40, 50, 60].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={base + 8} y2={base + 16} stroke="#475569" /><text x={X(v)} y={base + 32} textAnchor="middle" fontSize="14.5" fill={COUL.txt2}>{v}</text></g>)}
      <T x={466} y={base + 50} s={14} c={COUL.txt2} a="end" w={600}>x (m)</T>
      {Array.from({ length: 30 }, (_, i) => { const x = 1 + i * 2, h = M.bosse(x, t, c, 6) * 46, cx = X(x), suiv = suivi != null && Math.abs(x - suivi) < 1;
        return <g key={i}><rect x={cx - 6} y={base - 30 - h} width="12" height={30 + h * 0.6} rx="5" fill={suiv ? '#fdba74' : '#93c5fd'} stroke="#1e3a8a" strokeWidth="1" /><circle cx={cx} cy={base - 40 - h} r="7" fill="#fde68a" stroke="#1e3a8a" />
          {h > 20 && <g><line x1={cx - 5} y1={base - 26 - h} x2={cx - 10} y2={base - 56 - h} stroke="#1e3a8a" strokeWidth="2.5" /><line x1={cx + 5} y1={base - 26 - h} x2={cx + 10} y2={base - 56 - h} stroke="#1e3a8a" strokeWidth="2.5" /></g>}</g>; })}
      {marques.map(([x, n], i) => <g key={i}><line x1={X(x)} x2={X(x)} y1={20} y2={base + 6} stroke={COUL.orange} strokeDasharray="4 3" /><T x={X(x)} y={16} s={14} c={COUL.orange}>{n}</T></g>)}
      <Fl x1={X(Math.min(46, c * t)) + 14} y1={14} x2={X(Math.min(46, c * t)) + 54} y2={14} c={COUL.rouge} /><T x={X(Math.min(46, c * t)) + 60} y={18} s={13.5} c={COUL.rouge} a="start">propagation</T>
    </svg>);
}

/** Tranche d'air traversée par un son (onde longitudinale) : couches de molécules comprimées puis détendues. */
export function Couches({ t = 0, f = 1, c = 40, label, compact = false, regle = false }) {
  const W = 480, n = 34, x0 = 36, dx = 12;
  const pos = Array.from({ length: n }, (_, i) => { const xr = i * dx; return x0 + xr + (regle ? 16 : 5) * M.sinus(xr, t, c, f); });
  const xf = x0 + Math.min(c * t, 400);   // front d'onde (vue à l'échelle)
  return (
    <svg viewBox={`0 ${regle ? -4 : 0} 480 ${compact ? 150 : regle ? 194 : 176}`} style={stl(480)} role="img" aria-label={label || 'Son dans l’air : les couches de molécules vibrent d’avant en arrière, dans la direction de propagation ; des zones comprimées (surpression) et détendues se déplacent sans transport de matière.'}>
      <rect x="8" y="30" width="26" height="90" rx="4" fill="#334155" /><path d="M 34 44 L 50 30 L 50 120 L 34 106 Z" fill="#64748b" />
      {pos.map((x, i) => Array.from({ length: 7 }, (_, j) => <circle key={`${i}-${j}`} cx={x + ((j * 7 + i * 3) % 5) - 2} cy={38 + j * 12} r="2.6" fill={i === 18 ? COUL.orange : '#1d4ed8'} opacity={i === 18 ? 1 : 0.75} />))}
      <Fl x1={150} y1={regle ? 158 : 140} x2={330} y2={regle ? 158 : 140} c={COUL.rouge} /><T x={240} y={compact ? 128 : regle ? 180 : 164} s={14} c={COUL.rouge}>propagation</T>
      {regle && t > 0 && c * t < 400 && <g><line x1={xf} x2={xf} y1={30} y2={116} stroke={COUL.rouge} strokeWidth="1.5" strokeDasharray="4 3" /><T x={Math.min(440, xf)} y={9} s={12.5} c={COUL.rouge} w={600}>front d’onde</T></g>}
      {regle && <g><line x1={x0} x2={x0 + 396} y1={124} y2={124} stroke="#64748b" strokeWidth="1.5" />{[0, 0.5, 1].map(u => <line key={u} x1={x0 + u * 396} x2={x0 + u * 396} y1={119} y2={129} stroke="#64748b" strokeWidth="1.5" />)}<T x={x0} y={142} s={13} c={COUL.txt2} w={600}>0</T><T x={x0 + 198} y={142} s={13} c={COUL.txt2} w={600}>0,5 m</T><T x={x0 + 396} y={142} s={13} c={COUL.txt2} w={600}>1 m</T></g>}
      {!compact && <T x={X18(pos)} y={22} s={13.5} c={COUL.orange}>une couche suivie</T>}
    </svg>);
}
const X18 = pos => Math.min(430, Math.max(60, pos[18]));

/** Enregistrement temporel (oscilloscope) en un point : sinusoïde de fréquence f, sur une fenêtre de durée tMax (s). */
export function Oscillo({ f = 500, tMax = 0.01, label, divT = 10 }) {
  const W = 480, x0 = 40, x1 = 460, y0 = 20, y1 = 180, X = t => x0 + t / tMax * (x1 - x0), Y = v => (y0 + y1) / 2 - v * 62;
  const pts = Array.from({ length: 401 }, (_, i) => { const t = i / 400 * tMax; return `${X(t).toFixed(1)},${Y(Math.sin(2 * Math.PI * f * t)).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox="0 0 480 214" style={stl(480)} role="img" aria-label={label || `Enregistrement d’un son pur en fonction du temps, sur ${M.nbf(tMax * 1000, 0)} ms (${divT} divisions).`}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#0f172a" rx="4" />
      {Array.from({ length: divT + 1 }, (_, i) => <line key={i} x1={x0 + i * (x1 - x0) / divT} x2={x0 + i * (x1 - x0) / divT} y1={y0} y2={y1} stroke="#334155" />)}
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={x0} x2={x1} y1={y0 + i * (y1 - y0) / 8} y2={y0 + i * (y1 - y0) / 8} stroke="#334155" />)}
      <polyline points={pts} fill="none" stroke="#facc15" strokeWidth="2.6" />
      <T x={(x0 + x1) / 2} y={204} s={14} c={COUL.txt2} w={600}>{tMax / divT < 1e-4 ? `1 division = ${M.nbf(tMax / divT * 1e6, 0)} µs` : `1 division = ${M.nbf(tMax / divT * 1000, tMax / divT * 1000 < 1 ? 2 : 1)} ms`}</T>
    </svg>);
}

/** Photographie de l'onde à un instant : élongation le long de l'axe x (m), longueur d'onde repérée. */
export function Instantane({ c = 343, f = 500, xMax = 3, t = 1, lam = true, label }) {
  const W = 480, x0 = 40, x1 = 460, ym = 96, X = x => x0 + x / xMax * (x1 - x0);
  const pts = Array.from({ length: 401 }, (_, i) => { const x = i / 400 * xMax; return `${X(x).toFixed(1)},${(ym - 50 * M.sinus(x, t, c, f)).toFixed(1)}`; }).join(' ');
  const l = c / f;
  const p0 = ((c * t) % l + l) % l;               // premier maximum
  // graduations de l'axe x : au plus 10 intervalles, pour que les nombres ne se chevauchent pas (ex. acier, λ de plusieurs dizaines de mètres)
  const pasX = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find(p => xMax / p <= 10 + 1e-9) || 100;
  const decX = pasX < 0.1 - 1e-9 ? 2 : pasX < 1 - 1e-9 ? 1 : 0;
  return (
    <svg viewBox="0 0 480 200" style={stl(480)} role="img" aria-label={label || `Photographie de l’onde à un instant : la même forme se répète tous les ${M.nbf(l, 2)} m (longueur d’onde).`}>
      <line x1={x0} x2={x1} y1={ym} y2={ym} stroke="#cbd5e1" />
      {Array.from({ length: Math.floor(xMax / pasX + 1e-9) + 1 }, (_, i) => i * pasX).map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={150} y2={156} stroke="#475569" /><text x={X(v)} y={172} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{M.nbf(v, decX)}</text></g>)}
      <line x1={x0} x2={x1} y1={150} y2={150} stroke="#475569" /><T x={466} y={190} s={14} c={COUL.txt2} a="end" w={600}>x (m)</T><T x={x0} y={56} s={13} c={COUL.txt2} a="start" w={600}>surpression</T>
      <polyline points={pts} fill="none" stroke={COUL.violet} strokeWidth="3" />
      {lam && p0 + l <= xMax && <g><line x1={X(p0)} x2={X(p0)} y1={40} y2={ym} stroke={COUL.orange} strokeDasharray="4 3" /><line x1={X(p0 + l)} x2={X(p0 + l)} y1={40} y2={ym} stroke={COUL.orange} strokeDasharray="4 3" />
        <Fl x1={X(p0) + 2} y1={34} x2={X(p0 + l)} y2={34} c={COUL.orange} /><Fl x1={X(p0 + l) - 2} y1={34} x2={X(p0)} y2={34} c={COUL.orange} /><T x={(X(p0) + X(p0 + l)) / 2} y={26} s={14} c={COUL.orange}>λ</T></g>}
    </svg>);
}

/** Sonar d'un bateau : émission, réflexion sur le fond, réception après un aller-retour. */
export function Sonar({ label }) {
  return (
    <svg viewBox="0 0 480 230" style={stl(480)} role="img" aria-label={label || 'Sonar : le bateau émet une salve d’ultrasons vers le fond, qui la renvoie ; le retard mesuré correspond à un aller et retour.'}>
      <rect x="0" y="40" width="480" height="160" fill="#bae6fd" /><rect x="0" y="196" width="480" height="34" fill="#a16207" opacity="0.6" />
      <path d="M 150 40 L 330 40 L 310 64 L 170 64 Z" fill="#334155" /><rect x="220" y="18" width="40" height="22" fill="#475569" />
      <Fl x1={228} y1={70} x2={228} y2={192} c={COUL.rouge} w={2.6} /><Fl x1={252} y1={192} x2={252} y2={70} c={COUL.vert} w={2.6} />
      <T x={218} y={140} s={14} c={COUL.rouge} a="end">aller</T><T x={262} y={140} s={14} c={COUL.vert} a="start">retour (écho)</T>
      <line x1="360" y1="64" x2="360" y2="196" stroke={COUL.txt2} /><line x1="352" y1="64" x2="368" y2="64" stroke={COUL.txt2} /><line x1="352" y1="196" x2="368" y2="196" stroke={COUL.txt2} />
      <T x={372} y={134} s={14} c={COUL.txt2} a="start">profondeur d</T>
    </svg>);
}

/** Échelle des niveaux sonores en dB avec zones de risque ; marque : niveau à repérer. */
export function EchelleDB({ marque = null, label }) {
  const x0 = 70, y0 = 20, y1 = 210, Y = L => y1 - L / 130 * (y1 - y0);
  return (
    <svg viewBox="0 0 480 228" style={stl(480)} role="img" aria-label={label || 'Échelle des niveaux sonores, de 0 à 130 dB : vert sans risque jusqu’à 80 dB, orange risque au-delà, rouge douleur à partir de 120 dB.'}>
      <rect x={x0} y={Y(80)} width="26" height={y1 - Y(80)} fill="#86efac" /><rect x={x0} y={Y(120)} width="26" height={Y(80) - Y(120)} fill="#fdba74" /><rect x={x0} y={Y(130)} width="26" height={Y(120) - Y(130)} fill="#fca5a5" />
      {[0, 20, 40, 60, 80, 100, 120].map(L => <g key={L}><line x1={x0 - 6} x2={x0} y1={Y(L)} y2={Y(L)} stroke="#475569" /><text x={x0 - 10} y={Y(L) + 5} textAnchor="end" fontSize="14.5" fill={COUL.txt2}>{L}</text></g>)}
      <T x={30} y={14} s={14} c={COUL.txt2} a="start" w={600}>L (dB)</T>
      {M.REPERES.map(r => <g key={r.nom}><line x1={x0 + 26} x2={x0 + 44} y1={Y(r.L)} y2={Y(r.L)} stroke="#94a3b8" /><T x={x0 + 50} y={Y(r.L) + 5} s={14} c={r.L >= 120 ? COUL.rouge : r.L >= 80 ? COUL.orange : COUL.txt} a="start" w={600}>{`${r.nom} · ${r.L} dB`}</T></g>)}
      {marque != null && <circle cx={x0 + 13} cy={Y(marque)} r="7" fill={COUL.bleu} stroke="white" strokeWidth="2" />}
    </svg>);
}

/** Audiogramme : seuil d'audition (perte en dB, vers le bas) en fonction de la fréquence (échelle logarithmique). */
export function Audiogramme({ courbes = ['normal'], label }) {
  const x0 = 64, x1 = 458, y0 = 30, y1 = 200, X = f => x0 + Math.log2(f / 125) / 6 * (x1 - x0), Y = p => y0 + p / 80 * (y1 - y0);
  const col = { normal: COUL.bleu, trauma: COUL.rouge };
  return (
    <svg viewBox="0 0 480 240" style={stl(480)} role="img" aria-label={label || 'Audiogramme : perte d’audition (en dB, vers le bas) en fonction de la fréquence, de 125 Hz à 8 000 Hz.'}>
      {[0, 20, 40, 60, 80].map(p => <g key={p}><line x1={x0} x2={x1} y1={Y(p)} y2={Y(p)} stroke="#e2e8f0" /><text x={x0 - 8} y={Y(p) + 5} textAnchor="end" fontSize="14.5" fill={COUL.txt2}>{p}</text></g>)}
      {M.FREQ_AUDIO.map(f => <g key={f}><line x1={X(f)} x2={X(f)} y1={y0} y2={y1} stroke="#f1f5f9" /><text x={X(f)} y={y1 + 18} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{f >= 1000 ? `${f / 1000} k` : f}</text></g>)}
      <rect x={x0} y={y0} width={x1 - x0} height={Y(20) - y0} fill="#dcfce7" opacity="0.5" /><T x={x1 - 4} y={Y(20) - 6} s={13.5} c={COUL.vert} a="end">audition normale</T>
      {courbes.map(k => <g key={k}><polyline points={M.FREQ_AUDIO.map((f, i) => `${X(f)},${Y(M.AUDIO[k][i])}`).join(' ')} fill="none" stroke={col[k]} strokeWidth="2.6" />{M.FREQ_AUDIO.map((f, i) => <circle key={f} cx={X(f)} cy={Y(M.AUDIO[k][i])} r="4.5" fill={col[k]} />)}</g>)}
      <T x={14} y={20} s={14} c={COUL.txt2} a="start" w={600}>perte (dB)</T>
      <text x={(x0 + x1) / 2} y={236} fontSize="14" fill={COUL.txt2} textAnchor="middle">fréquence (Hz, échelle logarithmique)</text>
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteOnde() {
  return (
    <svg viewBox="0 0 300 220" style={cs} role="img" aria-label="Onde mécanique : propagation d’une perturbation dans un milieu matériel sans transport de matière ; transversale si la déformation est perpendiculaire à la propagation, longitudinale si elle lui est parallèle.">
      <T x={150} y={20} s={14}>onde mécanique</T>
      <T x={150} y={42} s={12} c={COUL.txt2} w={600}>propagation sans transport de matière</T>
      <path d="M 20 96 L 90 96 Q 110 60 130 96 L 200 96" fill="none" stroke={COUL.bleu} strokeWidth="3" /><Fl x1={110} y1={92} x2={110} y2={62} c={COUL.orange} /><Fl x1={150} y1={110} x2={200} y2={110} c={COUL.rouge} />
      <T x={250} y={92} s={12.5} c={COUL.bleu}>transversale</T>
      {Array.from({ length: 18 }, (_, i) => <line key={i} x1={24 + i * 10 + (i > 6 && i < 11 ? -3 * (i - 6) + 6 : 0)} x2={24 + i * 10 + (i > 6 && i < 11 ? -3 * (i - 6) + 6 : 0)} y1="140" y2="168" stroke={COUL.bleu} strokeWidth="2" />)}
      <Fl x1={92} y1={180} x2={122} y2={180} c={COUL.orange} /><Fl x1={150} y1={180} x2={200} y2={180} c={COUL.rouge} />
      <T x={250} y={158} s={12.5} c={COUL.bleu}>longitudinale</T>
      <T x={150} y={208} s={11.5} c={COUL.txt2} w={600}><tspan fill={COUL.orange}>déformation</tspan> · <tspan fill={COUL.rouge}>propagation</tspan></T>
    </svg>);
}
export function CarteCelerite() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Célérité : distance divisée par retard ; son dans l’air environ 340 m/s, dans l’eau environ 1 500 m/s, dans l’acier environ 6 000 m/s ; pas de son dans le vide.">
      <T x={150} y={20} s={14}>célérité v = d divisé par τ</T>
      {[['air', 340, '340'], ['eau', 1500, '1 500'], ['acier', 6000, '6 000']].map(([n, v, txt], i) => { const w = 150 * v / 6000;   // barres proportionnelles aux célérités
        return <g key={n}><T x={20} y={60 + i * 34} s={13} a="start">{n}</T><rect x="64" y={48 + i * 34} width={w} height="16" rx="4" fill={COUL.bleu} opacity={0.4 + i * 0.25} /><T x={70 + w} y={61 + i * 34} s={12} a="start" w={600}>{`≈ ${txt} m/s`}</T></g>; })}
      <T x={150} y={172} s={12.5} w={600}>son : gaz &lt; liquide &lt; solide</T><T x={150} y={194} s={12.5} c={COUL.rouge} w={600}>pas de son dans le vide</T>
    </svg>);
}
export function CarteLambda() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Onde sinusoïdale : période T dans le temps, longueur d’onde λ dans l’espace ; λ = v × T = v divisé par f ; f = 1 divisé par T.">
      <T x={150} y={20} s={14}>double périodicité</T>
      <path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'} ${20 + i * 4.3} ${80 - 22 * Math.sin(i / 60 * 4 * Math.PI)}`).join(' ')} fill="none" stroke={COUL.violet} strokeWidth="2.6" />
      <Fl x1={20} y1={114} x2={149} y2={114} c={COUL.orange} /><Fl x1={149} y1={114} x2={20} y2={114} c={COUL.orange} /><T x={150} y={132} s={12} c={COUL.orange}>T (temps) ou λ (espace)</T>
      <T x={150} y={164} s={14} c={COUL.bleu}>λ = v × T = v divisé par f</T><T x={150} y={190} s={12.5} w={600}>f = 1 divisé par T, en hertz (Hz)</T>
    </svg>);
}
export function CarteSon() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Perception : la fréquence fixe la hauteur (grave ou aigu), le niveau sonore en dB le volume ; audible de 20 Hz à 20 kHz ; risque pour l’audition au-delà de 80 dB, douleur vers 120 dB.">
      <T x={150} y={20} s={14}>entendre un son</T>
      <rect x="20" y="40" width="260" height="22" rx="6" fill="#e0f2fe" /><T x={30} y={56} s={11.5} c={COUL.txt2} a="start" w={600}>infrasons</T><T x={150} y={56} s={12} c={COUL.bleu}>audible 20 Hz à 20 kHz</T><T x={272} y={56} s={11.5} c={COUL.txt2} a="end" w={600}>ultrasons</T>
      <T x={150} y={92} s={12.5} w={600}>fréquence ↑ : son plus aigu</T><T x={150} y={114} s={12.5} w={600}>niveau sonore L (dB) ↑ : son plus fort</T>
      <rect x="20" y="132" width="150" height="22" fill="#86efac" /><rect x="170" y="132" width="80" height="22" fill="#fdba74" /><rect x="250" y="132" width="30" height="22" fill="#fca5a5" />
      <T x={95} y={148} s={11.5} a="middle" w={600}>sans risque</T><T x={210} y={148} s={11.5} w={600}>80 dB</T><T x={265} y={148} s={11} w={600}>120</T>
      <T x={150} y={184} s={12} c={COUL.txt2} w={600}>se protéger : s’éloigner, limiter la durée, bouchons</T>
    </svg>);
}
