/* eslint-disable react-refresh/only-export-components */
// Appareils de mesure communs aux simulations d'électricité de STI2D (472, puis les suivantes). Rien ici n'est propre à une simulation.
//   <Oscillo voies={[{ trace: tmax => [[t, u]…], cal: 5, nom: 'u(t)', couleur, zero: 0 }]} base={0.0005} etroit={…} …/>
//      écran de 10 divisions sur 8 ; cal : unité par division ; base : secondes par division ; zero : décalage du zéro de la voie, en divisions (positif : vers le haut).
//      unite de la voie : 'V' par défaut. spot : instant (s) où un point lumineux suit la voie 1 (null : aucun).
//      reperes : [{ v, nom, couleur, voie, cote }] lignes horizontales ; calque : ({ X, Y, x0, y0, dx, dy, L, Ht }) => éléments SVG posés sur l'écran (poignées, flèches).
//   <Multimetre position="dc" valeur={3} regler={p => …} etroit={…}/> : positions 'off', 'dc', 'ac', 'acdc' ; valeur : nombre à afficher (null : écran vide).
//      Seule la borne COM est nommée, comme le demande le programme.
import { useId } from "react";
import { KIT } from "../commun";

const NB = '\u00a0', ENCRE = '#0f172a';
const nombre = v => String(Number(v.toPrecision(3))).replace('.', ',').replace('-', '−');
export const texteTemps = s => (s < 0.9995e-4 ? `${nombre(s * 1e6)}${NB}µs` : s < 0.9995 ? `${nombre(s * 1e3)}${NB}ms` : `${nombre(s)}${NB}s`);
// Affichage à 3 chiffres significatifs, 2 décimales au plus, comme un multimètre
const lcd = v => { const a = Math.abs(v), d = a < 9.995 ? 2 : a < 99.95 ? 1 : 0; return (a < 0.005 ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−'); };
export const COULEURS_VOIES = ['#facc15', '#38bdf8'];

// ═════════════════════ OSCILLOSCOPE ═════════════════════
export function Oscillo({ voies, base, etroit = false, spot = null, reperes = [], calque, svgRef, gestes = {}, label, maxWidth = 540, marge }) {
  const id = useId().replace(/:/g, '');
  const dx = 40, dy = etroit ? 25 : 34, x0 = etroit ? 26 : 30, y0 = 14, L = 10 * dx, Ht = 8 * dy;
  const W = etroit ? L + 38 : L + 142, H = y0 + Ht + 44, haut = marge ?? (etroit ? 40 : 0);
  const v1 = voies[0], Yv = (v, voie = v1) => y0 + Ht / 2 - ((voie.zero || 0) + v / voie.cal) * dy, X = t => x0 + t / base * dx;
  const borne = y => Math.max(y0 - 2, Math.min(y0 + Ht + 2, y));
  const lignes = [];
  for (let i = 1; i < 50; i++) if (i % 5) lignes.push(<line key={`a${i}`} x1={x0 + i * dx / 5} x2={x0 + i * dx / 5} y1={y0} y2={y0 + Ht} stroke="#1e3a4c" strokeWidth="0.6"/>);
  for (let j = 1; j < 40; j++) if (j % 5) lignes.push(<line key={`b${j}`} x1={x0} x2={x0 + L} y1={y0 + j * dy / 5} y2={y0 + j * dy / 5} stroke="#1e3a4c" strokeWidth="0.6"/>);
  for (let i = 0; i <= 10; i++) lignes.push(<line key={`c${i}`} x1={x0 + i * dx} x2={x0 + i * dx} y1={y0} y2={y0 + Ht} stroke={i === 5 ? '#8fb3c4' : '#4d7183'} strokeWidth={i === 5 ? 1.5 : 1}/>);
  for (let j = 0; j <= 8; j++) lignes.push(<line key={`d${j}`} x1={x0} x2={x0 + L} y1={y0 + j * dy} y2={y0 + j * dy} stroke={j === 4 ? '#8fb3c4' : '#4d7183'} strokeWidth={j === 4 ? 1.5 : 1}/>);
  const tmax = 10 * base, pts = voies.map(v => v.trace(tmax));
  // hauteur du point lumineux : interpolation sur le tracé de la voie 1
  let ys = null;
  if (spot !== null) { const p = pts[0], i = p.findIndex(([t]) => t > spot); if (i > 0) { const [ta, ua] = p[i - 1], [tb, ub] = p[i]; ys = Yv(tb > ta ? ua + (ub - ua) * (spot - ta) / (tb - ta) : ub); } }
  const bouton = (cx, cy, r, a) => <g><circle cx={cx} cy={cy + 1.5} r={r + 1} fill="#64748b"/><circle cx={cx} cy={cy} r={r} fill={`url(#${id}b)`} stroke="#334155" strokeWidth="1.2"/><line x1={cx + Math.cos(a) * r * 0.35} y1={cy + Math.sin(a) * r * 0.35} x2={cx + Math.cos(a) * r * 0.85} y2={cy + Math.sin(a) * r * 0.85} stroke="#f8fafc" strokeWidth="3" strokeLinecap="round"/></g>;
  const px = x0 + L + 62;
  return (
    <svg ref={svgRef} viewBox={`0 ${-haut} ${W} ${H + haut}`} role="img" style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', touchAction: 'manipulation' }}
      aria-label={label || `Oscilloscope : ${voies.map((v, i) => `voie ${i + 1}, ${nombre(v.cal)} ${v.unite || 'V'} par division`).join(' ; ')} ; ${texteTemps(base)} par division.`} {...gestes}>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#64748b"/><stop offset="1" stopColor="#1e293b"/></linearGradient>
        <clipPath id={`${id}k`}><rect x={x0} y={y0} width={L} height={Ht}/></clipPath>
      </defs>
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="14" fill={`url(#${id}c)`} stroke="#94a3b8" strokeWidth="1.5"/>
      <rect x={x0 - 20} y={y0 - 6} width={L + 26} height={Ht + 40} rx="8" fill="#0b1f2a"/>
      <rect x={x0} y={y0} width={L} height={Ht} fill="#0e2836"/>
      {lignes}
      <g clipPath={`url(#${id}k)`}>
        {voies.map((v, i) => <polyline key={i} points={pts[i].map(([t, y]) => `${X(t).toFixed(1)},${borne(Yv(y, v)).toFixed(1)}`).join(' ')} fill="none" stroke={v.couleur || COULEURS_VOIES[i]} strokeWidth="3" strokeLinejoin="round"/>)}
      </g>
      {/* repère du zéro de chaque voie, dans la marge de gauche */}
      {voies.map((v, i) => <g key={i}><path d={`M${x0 - 11},${Yv(0, v) - 6} H${x0 - 6} L${x0},${Yv(0, v)} L${x0 - 6},${Yv(0, v) + 6} H${x0 - 11} Z`} fill={v.couleur || COULEURS_VOIES[i]}/></g>)}
      <text x={x0 + 5} y={Yv(0) - 5} fontSize="14" fontWeight="800" fill={v1.couleur || COULEURS_VOIES[0]} stroke="#0e2836" strokeWidth="4" paintOrder="stroke">0</text>
      {reperes.map((r, i) => { const y = Yv(r.v, voies[r.voie || 0]), droite = r.cote !== 'gauche'; return <g key={i}>
        <line x1={x0} x2={x0 + L} y1={y} y2={y} stroke={r.couleur} strokeWidth="2.4" strokeDasharray="9 6"/>
        <text x={droite ? x0 + L - 6 : x0 + 1.2 * dx} y={y + (r.dessous ? 17 : -6)} textAnchor={droite ? 'end' : 'start'} fontSize="15" fontWeight="800" fill={r.couleur} stroke="#0e2836" strokeWidth="5" paintOrder="stroke">{r.nom}</text></g>; })}
      {ys !== null && spot < tmax && <g><circle cx={X(spot)} cy={borne(ys)} r="9" fill="#fff" opacity="0.25"/><circle cx={X(spot)} cy={borne(ys)} r="4.5" fill="#fff"/></g>}
      {/* bandeau des réglages */}
      <g fontSize={etroit ? 16 : 15} fontWeight="800">
        {voies.map((v, i) => <text key={i} x={x0 + i * 150} y={y0 + Ht + 24} fill={v.couleur || COULEURS_VOIES[i]}>{v.nom ? `${v.nom} : ` : ''}{nombre(v.cal)}{NB}{v.unite || 'V'}/div</text>)}
        <text x={x0 + L} y={y0 + Ht + 24} textAnchor="end" fill="#e2e8f0">{texteTemps(base)}/div</text>
      </g>
      {!etroit && <g fontSize="12.5" fontWeight="700" fill={ENCRE} textAnchor="middle">
        {bouton(px, y0 + 36, 21, -0.9)}<text x={px} y={y0 + 76}>tension</text>
        {bouton(px, y0 + 122, 21, -2.2)}<text x={px} y={y0 + 162}>temps</text>
        {[[px - 22, 'voie 1'], [px + 22, voies.length > 1 ? 'voie 2' : 'COM']].map(([x, n], i) => <g key={n}><circle cx={x} cy={y0 + 208} r="13" fill="#94a3b8" stroke="#475569" strokeWidth="1.5"/><circle cx={x} cy={y0 + 208} r="7.5" fill={i && voies.length < 2 ? '#0f172a' : '#f8fafc'} stroke="#475569"/>{!(i && voies.length < 2) && <circle cx={x} cy={y0 + 208} r="2.5" fill="#b45309"/>}<text x={x} y={y0 + 238}>{n}</text></g>)}
      </g>}
      {calque && calque({ X, Y: Yv, x0, y0, dx, dy, L, Ht })}
    </svg>);
}

// ═════════════════════ MULTIMÈTRE À COMMUTATEUR ═════════════════════
const POS = { off: { x: 236, y: 154, a: 148, nom: 'arrêt' }, dc: { x: 236, y: 52, a: 212, nom: 'V DC' }, ac: { x: 408, y: 52, a: 328, nom: 'V AC' }, acdc: { x: 408, y: 154, a: 32, nom: 'V AC+DC' } };
const signeDC = (x, y, c) => <g stroke={c} strokeWidth="2.6"><line x1={x - 13} x2={x + 13} y1={y - 3} y2={y - 3}/><line x1={x - 13} x2={x + 13} y1={y + 4} y2={y + 4} strokeDasharray="6 4"/></g>;
const signeAC = (x, y, c) => <path d={`M${x - 13},${y} q6.5,-11 13,0 t13,0`} fill="none" stroke={c} strokeWidth="2.8" strokeLinecap="round"/>;
export function Multimetre({ position = 'off', valeur = null, unite = 'V', regler, etroit = false, surligne = false, maxWidth = 440, marge }) {
  const W = 470, H = 206, cx = 322, cy = 103, p = POS[position], haut = marge ?? (etroit ? 46 : 0), rad = p.a * Math.PI / 180, id = useId().replace(/:/g, '');
  const vide = position === 'off' || valeur === null;
  const choisir = k => (ev => { ev.preventDefault(); regler(k); });
  return (
    <svg viewBox={`0 ${-haut} ${W} ${H + haut}`} role={regler ? 'group' : 'img'} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto', touchAction: 'manipulation' }}
      aria-label={`Multimètre réglé sur ${p.nom}${vide ? '' : `, il affiche ${lcd(valeur)} ${unite}`}.`}>
      <defs><linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#475569"/><stop offset="1" stopColor="#1e293b"/></linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f8fafc"/><stop offset="1" stopColor="#94a3b8"/></linearGradient></defs>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="26" fill="#f59e0b" stroke="#b45309" strokeWidth="2"/>
      <rect x="13" y="12" width={W - 26} height={H - 24} rx="17" fill={`url(#${id}m)`}/>
      {/* écran */}
      <rect x="26" y="25" width="152" height="86" rx="8" fill="#0f172a"/><rect x="32" y="31" width="140" height="74" rx="4" fill={position === 'off' ? '#94a39a' : '#cfe3d4'}/>
      {!vide && <g fill="#14231a"><text x="146" y="90" textAnchor="end" fontSize="40" fontWeight="700" fontFamily="ui-monospace, Menlo, Consolas, monospace" letterSpacing="-1.5">{lcd(valeur)}</text><text x="151" y="90" fontSize="19" fontWeight="800">{unite}</text>
        <text x="39" y="48" fontSize="13.5" fontWeight="800">{p.nom.replace('V ', '')}</text></g>}
      {/* bornes : seule COM est nommée */}
      <g><circle cx="66" cy="146" r="14" fill="#0b1120" stroke="#94a3b8" strokeWidth="2.5"/><circle cx="66" cy="146" r="6" fill="#64748b"/><text x="66" y="182" textAnchor="middle" fontSize="16" fontWeight="800" fill="#f8fafc">COM</text>
        <circle cx="140" cy="146" r="14" fill="#991b1b" stroke="#fca5a5" strokeWidth="2.5"/><circle cx="140" cy="146" r="6" fill="#64748b"/></g>
      {/* commutateur */}
      {Object.entries(POS).map(([k, q]) => { const act = k === position, c = act ? ENCRE : '#e2e8f0';
        return (<g key={k} {...(regler ? { role: 'button', tabIndex: 0, 'aria-pressed': act, 'aria-label': `Régler sur ${q.nom}`, 'data-reglage': k, onClick: choisir(k), onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') choisir(k)(ev); }, style: { cursor: 'pointer' } } : {})}>
          <rect x={q.x - 42} y={q.y - 31} width="84" height="62" rx="10" fill={act ? '#fde68a' : '#ffffff14'} stroke={act ? '#f59e0b' : surligne ? '#fbbf24' : '#94a3b866'} strokeWidth={act || surligne ? 2.5 : 1.2}/>
          {k === 'off' ? <text x={q.x} y={q.y + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill={c}>arrêt</text> : <>
            <text x={q.x} y={q.y - 7} textAnchor="middle" fontSize={k === 'acdc' ? 16 : 18} fontWeight="800" fill={c}>{q.nom}</text>
            {k === 'dc' && signeDC(q.x, q.y + 13, c)}{k === 'ac' && signeAC(q.x, q.y + 13, c)}{k === 'acdc' && <>{signeAC(q.x - 19, q.y + 13, c)}{signeDC(q.x + 19, q.y + 13, c)}</>}</>}
        </g>); })}
      <circle cx={cx} cy={cy + 2} r="39" fill="#0b1120" opacity="0.5"/><circle cx={cx} cy={cy} r="37" fill={`url(#${id}r)`} stroke="#0f172a" strokeWidth="2"/>
      <line x1={cx - Math.cos(rad) * 24} y1={cy - Math.sin(rad) * 24} x2={cx + Math.cos(rad) * 24} y2={cy + Math.sin(rad) * 24} stroke="#334155" strokeWidth="15" strokeLinecap="round"/>
      <line x1={cx + Math.cos(rad) * 12} y1={cy + Math.sin(rad) * 12} x2={cx + Math.cos(rad) * 27} y2={cy + Math.sin(rad) * 27} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round"/>
    </svg>);
}

// Commutateur en boutons (téléphone, clavier) : mêmes positions que l'appareil dessiné
export const REGLAGES_MULTIMETRE = [['dc', 'V DC'], ['ac', 'V AC'], ['acdc', 'V AC+DC']];
export const BoutonsReglage = ({ position, regler }) => (
  <div role="group" aria-label="Commutateur du multimètre" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    {REGLAGES_MULTIMETRE.map(([k, n]) => <button key={k} type="button" data-commutateur={k} aria-pressed={position === k} onClick={() => regler(k)}
      style={{ minHeight: 44, padding: '6px 14px', borderRadius: 10, fontWeight: 800, fontSize: 15, cursor: 'pointer', border: `2px solid ${position === k ? '#b45309' : KIT.bord}`, background: position === k ? '#fde68a' : '#fff', color: KIT.txt }}>{n}</button>)}
  </div>);
