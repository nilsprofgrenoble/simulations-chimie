// Schémas de l'outil « Plan de mélange » : triangle, relief, effet d'un constituant, mélange de deux constituants
import { useId, useMemo, useRef, useState } from 'react';
import { versXY, versFractions, segmentsIso } from './planMelangeModele.js';
import { etendue, parcours, cellules, COUL, L3, pc } from './planMelangeOutilModele.js';
import { fmt, graduations, teinte, court, ENCRE, GRIS } from './planOutilFormat.js';

const C0 = 316, OX = 62, OY = 332;
const xy = z => { const p = versXY(z); return [OX + C0 * p.px, OY - C0 * p.py]; };
const pts = L => L.map(z => xy(z).map(v => v.toFixed(1)).join(',')).join(' ');
const S3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

const CARTE = cellules(30), FINE = cellules(44);

// dom : domaine { L, s } ; les graduations donnent les proportions réelles. f : réponse prévue (carte et isoréponses).
// zone : z => vrai si le cahier des charges est respecté. limites : [{ f, niveau, texte, coul }]
export function Triangle({ noms, dom, f, essais = [], valeurs, point, onPoint, zone, limites = [], chemin, alt, carte = true }) {
  const ref = useRef(null), tient = useRef(false);
  const e = useMemo(() => (f ? etendue(f) : null), [f]);
  const plat = !e || e.max - e.min < 1e-9 * Math.max(1, Math.abs(e.max));
  const niveaux = useMemo(() => (plat ? [] : graduations(e.min, e.max, 6).filter(v => v > e.min && v < e.max)), [e, plat]);
  const isos = useMemo(() => niveaux.map(nv => ({ nv, segs: segmentsIso(f, nv, 44) })), [f, niveaux]);
  const fond = useMemo(() => f && carte && !plat && CARTE.map((c, i) => { const q = teinte((f(c.c) - e.min) / (e.max - e.min)); return <polygon key={i} points={pts(c.t)} fill={q} stroke={q} strokeWidth=".7" />; }), [f, carte, plat, e]);
  const vert = useMemo(() => zone && FINE.map((c, i) => { const q = zone(c.c) ? '#8fdcaa' : '#e6ebf2'; return <polygon key={i} points={pts(c.t)} fill={q} stroke={q} strokeWidth=".7" />; }), [zone]);
  const lire = ev => {
    const r = ref.current.getBoundingClientRect(), k = 440 / r.width;
    const z = versFractions(((ev.clientX - r.left) * k - OX) / C0, (OY - (ev.clientY - r.top) * k) / C0).map(v => Math.max(0, v)), s = z.reduce((a, b) => a + b, 0) || 1;
    onPoint(z.map(v => v / s));
  };
  const obstacles = [...essais.map(q => xy(q.z)), ...(point ? [xy(point)] : [])];
  const etiquettes = [];
  const placer = segs => {   // étiquette loin des essais, des bords et des autres étiquettes
    let best = null, d0 = -1;
    segs.forEach(([a]) => { const q = xy(a), d = Math.min(60, 300 * Math.min(...a), ...obstacles.map(o => Math.hypot(o[0] - q[0], o[1] - q[1])), ...etiquettes.map(o => Math.hypot(o[0] - q[0], o[1] - q[1]))); if (d > d0) { d0 = d; best = q; } });
    if (best) etiquettes.push(best);
    return d0 > 12 ? best : null;
  };
  return (
    <svg ref={ref} viewBox="0 0 440 410" className={`pm-triangle${onPoint ? ' touche' : ''}`} role="img" aria-label={alt || `Triangle de mélange : ${noms[0]} en haut, ${noms[1]} en bas à gauche, ${noms[2]} en bas à droite`}
      onPointerDown={onPoint ? ev => { tient.current = true; ev.currentTarget.setPointerCapture(ev.pointerId); lire(ev); } : undefined}
      onPointerMove={onPoint ? ev => { if (tient.current) lire(ev); } : undefined} onPointerUp={() => { tient.current = false; }} onPointerCancel={() => { tient.current = false; }}>
      <polygon points={pts(S3)} fill="#f8fbff" />
      {fond}{vert}
      {[.2, .4, .6, .8].map(t => <g key={t} stroke={f && carte ? '#fff' : '#cbd5e1'} strokeOpacity={f && carte ? .35 : 1} strokeWidth="1">
        {[[[t, 1 - t, 0], [t, 0, 1 - t]], [[1 - t, t, 0], [0, t, 1 - t]], [[1 - t, 0, t], [0, 1 - t, t]]].map(([a, b], i) => { const p = xy(a), q = xy(b); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />; })}</g>)}
      <polygon points={pts(S3)} fill="none" stroke={ENCRE} strokeWidth="2.4" strokeLinejoin="round" />
      {!point && [.2, .4, .6, .8].map(t => <g key={t} fontSize="14" fontWeight="700">
        {[[[t, 1 - t, 0], -8, 4, 'end'], [[0, t, 1 - t], 0, 18, 'middle'], [[1 - t, 0, t], 8, 4, 'start']].map(([z, dx, dy, a], i) => { const p = xy(z); return <text key={i} x={p[0] + dx} y={p[1] + dy} textAnchor={a} fill={COUL[i]}>{pc(dom.L[i] + dom.s * t)}</text>; })}</g>)}
      {/* sommets */}
      {[[220, 17, 'middle'], [4, 380, 'start'], [436, 380, 'end']].map(([x, y, a], i) => <g key={i} textAnchor={a} fill={COUL[i]}>
        <text x={x} y={y} fontSize="17" fontWeight="800">{L3[i]} : {court(noms[i], i ? 20 : 38)}</text>
        <text x={x} y={y + 18} fontSize="14" fontWeight="700">{pc(dom.L[i] + dom.s)} % au sommet</text></g>)}
      {isos.map(({ nv, segs }) => <g key={nv}>{segs.map(([a, b], i) => { const p = xy(a), q = xy(b); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={ENCRE} strokeWidth="1.5" strokeLinecap="round" />; })}</g>)}
      {isos.map(({ nv, segs }) => { const q = placer(segs); return q && <text key={nv} x={q[0]} y={q[1] + 4.5} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={ENCRE} stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">{fmt(nv)}</text>; })}
      {limites.map((l, k) => { const segs = segmentsIso(l.f, l.niveau, 44), q = placer(segs); return <g key={k}>{segs.map(([a, b], i) => { const p = xy(a), r = xy(b); return <line key={i} x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} stroke={l.coul} strokeWidth="3" strokeLinecap="round" />; })}
        {q && <text x={Math.max(110, Math.min(330, q[0]))} y={q[1] - 6} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={l.coul} stroke="#fff" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">{l.texte}</text>}</g>; })}
      {chemin && (() => { const p = xy(chemin[0]), q = xy(chemin[1]); return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={ENCRE} strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />; })()}
      {essais.map(q => { const p = xy(q.z), v = valeurs?.[q.n - 1]; return <g key={q.n}><circle cx={p[0]} cy={p[1]} r={f ? 9 : 13} fill="#fff" stroke={ENCRE} strokeWidth="2" /><text x={p[0]} y={p[1] + (f ? 4 : 5)} textAnchor="middle" fontSize={f ? 11 : 14} fontWeight="800" fill={ENCRE}>{q.n}</text>
        {v != null && <text x={p[0]} y={p[1] + 27} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0b4f94" stroke="#fff" strokeWidth="3.5" paintOrder="stroke">{fmt(v)}</text>}</g>; })}
      {point && (() => {
        const [a, b, c] = point, p = xy(point), bouts = [[a, 1 - a, 0], [0, b, 1 - b], [1 - c, 0, c]];
        return <g>
          {bouts.map((z, i) => { const q = xy(z); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#fff" strokeWidth="5" opacity=".8" />; })}
          {bouts.map((z, i) => { const q = xy(z), d = [[-28, 0], [0, 16], [28, 0]][i]; return <g key={i}><line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={COUL[i]} strokeWidth="2.6" strokeDasharray="6 4" />
            <rect x={q[0] + d[0] - 28} y={q[1] + d[1] - 11} width="56" height="22" rx="11" fill={COUL[i]} /><text x={q[0] + d[0]} y={q[1] + d[1] + 4.5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{pc(dom.L[i] + dom.s * point[i])} %</text></g>; })}
          <circle cx={p[0]} cy={p[1]} r="17" fill="#fdba74" opacity=".35" /><circle cx={p[0]} cy={p[1]} r="10" fill="#f97316" stroke="#fff" strokeWidth="3" /></g>;
      })()}
    </svg>);
}

// Place du triangle étudié dans le triangle complet (0 à 100 %)
export function Situation({ dom }) {
  const g = S3.map(z => z.map((v, i) => dom.L[i] + dom.s * v)), q = z => { const p = versXY(z); return [14 + 112 * p.px, 110 - 112 * p.py]; };
  return (
    <svg viewBox="0 0 140 132" className="pm-situation" role="img" aria-label="Le triangle étudié, replacé dans le triangle complet de 0 à 100 %">
      <polygon points={S3.map(z => q(z).join(',')).join(' ')} fill="#fff" stroke="#94a3b8" strokeWidth="1.6" />
      <polygon points={g.map(z => q(z).join(',')).join(' ')} fill="#fdba74" stroke="#c2410c" strokeWidth="2" />
      {[[70, 9], [8, 126], [132, 126]].map(([x, y], i) => <text key={i} x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="800" fill={COUL[i]}>{L3[i]}</text>)}
    </svg>);
}

// Surface de réponse au-dessus du triangle, à faire tourner au doigt
const MAILLE = cellules(18);
export function Relief({ f, noms, essais, valeurs, unite, ecrit = fmt }) {
  const [a, setA] = useState(-25), depart = useRef(null);
  const e = useMemo(() => etendue(f), [f]), mn = Math.min(e.min, ...valeurs), mx = Math.max(e.max, ...valeurs), r = a * Math.PI / 180;
  const proj = (z, v) => { const p = versXY(z), x = p.px - .5, y = p.py - .2887, X = x * Math.cos(r) - y * Math.sin(r), Y = x * Math.sin(r) + y * Math.cos(r); return { x: 220 + 270 * X, y: 290 - 120 * Y - (v == null ? 0 : 20 + 165 * (v - mn) / (mx - mn || 1)), d: Y }; };
  const P = L => L.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const faces = MAILLE.map(c => ({ p: c.t.map(z => proj(z, f(z))), d: proj(c.c).d, v: f(c.c) })).sort((u, w) => w.d - u.d);
  return (
    <div>
      <svg viewBox="0 0 440 400" className="po-relief" role="img" aria-label="Relief de la réponse prévue au-dessus du triangle de mélange"
        onPointerDown={ev => { depart.current = [ev.clientX, a]; ev.currentTarget.setPointerCapture(ev.pointerId); }} onPointerMove={ev => { if (depart.current) setA(Math.max(-180, Math.min(180, depart.current[1] + (ev.clientX - depart.current[0]) * .6))); }} onPointerUp={() => { depart.current = null; }} onPointerCancel={() => { depart.current = null; }}>
        <polygon points={P(S3.map(z => proj(z)))} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
        {S3.map((z, i) => { const u = proj(z), w = proj(z, f(z)); return <line key={i} x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke="#94a3b8" strokeDasharray="4 4" />; })}
        {faces.map((c, i) => <polygon key={i} points={P(c.p)} fill={teinte((c.v - mn) / (mx - mn || 1))} stroke="#0f172a" strokeOpacity=".16" strokeWidth=".7" />)}
        {essais.map((q, i) => { const u = proj(q.z, valeurs[i]), w = proj(q.z, f(q.z)); return <g key={q.n}><line x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke="#b91c1c" strokeWidth="2" /><circle cx={u.x} cy={u.y} r="5.5" fill="#f97316" stroke="#fff" strokeWidth="1.8" /></g>; })}
        {S3.map((z, i) => { const u = proj(z), x = 220 + (u.x - 220) * 1.06, bas = u.d > 0.15 ? Math.min(...faces.flatMap(c => c.p).filter(p => Math.abs(p.x - x) < 75).map(p => p.y)) - 14 : u.y + 20; return <text key={i} x={Math.max(56, Math.min(384, x))} y={bas} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={COUL[i]} stroke="#fff" strokeWidth="4" paintOrder="stroke">{L3[i]} : {court(noms[i], 14)}</text>; })}
      </svg>
      <label className="champ">Tourner<input type="range" min="-180" max="180" value={a} onChange={ev => setA(Number(ev.target.value))} /></label>
      <p className="po-aide">Plus c’est haut et foncé, plus la réponse prévue est grande : de {ecrit(e.min)} à {ecrit(e.max)}{unite}. Boules orange : vos mesures.</p>
    </div>);
}

// Trois courbes : la réponse quand un constituant va de son minimum à son maximum, les deux autres à parts égales
export function Profils({ f, noms, i, t, unite }) {
  const N = 40, T = Array.from({ length: N + 1 }, (_, k) => k / N), C = [0, 1, 2].map(j => T.map(u => f(parcours(j, u))));
  const tous = C.flat(), mn = Math.min(...tous), mx = Math.max(...tous), m = (mx - mn || 1) * .08, px = u => 54 + u * 330, py = v => 250 - (v - mn + m) / (mx - mn + 2 * m || 1) * 225;
  return (
    <svg viewBox="0 0 400 300" className="po-graphe" role="img" aria-label={`Réponse prévue${unite} quand la part d’un constituant augmente`}>
      {graduations(mn - m, mx + m).map(v => <g key={v}><line x1="54" x2="384" y1={py(v)} y2={py(v)} stroke="#e2e8f0" /><text x="48" y={py(v) + 4} textAnchor="end" fontSize="13.5" fill={GRIS}>{fmt(v)}</text></g>)}
      <line x1="54" x2="384" y1="250" y2="250" stroke="#94a3b8" />
      {[0, 1, 2].filter(j => j !== i).concat(i).map(j => <path key={j} d={C[j].map((v, k) => `${k ? 'L' : 'M'}${px(T[k]).toFixed(1)} ${py(v).toFixed(1)}`).join('')} fill="none" stroke={COUL[j]} strokeWidth={j === i ? 4.5 : 2} opacity={j === i ? 1 : .35} strokeLinecap="round" />)}
      {[0, 1, 2].map(j => j !== i && <text key={j} x="392" y={py(C[j][N]) + 4} textAnchor="end" fontSize="14.5" fontWeight="800" fill={COUL[j]} stroke="#fff" strokeWidth="3" paintOrder="stroke">{L3[j]}</text>)}
      <circle cx={px(t)} cy={py(f(parcours(i, t)))} r="8" fill="#f97316" stroke="#fff" strokeWidth="2.5" />
      <text x="54" y="270" fontSize="13.5" fontWeight="700" fill={ENCRE}>part minimale</text><text x="384" y="270" textAnchor="end" fontSize="13.5" fontWeight="700" fill={ENCRE}>part maximale</text>
      <text x="219" y="292" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={COUL[i]}>{L3[i]} : {court(noms[i], 30)}</text>
    </svg>);
}

// D'un constituant à l'autre, le long d'un côté du triangle : moyenne attendue (tirets) et réponse du modèle
export function Paire({ f, i, j, noms, unite, points, ecrit = fmt }) {
  const id = useId().replace(/:/g, ''), N = 40, z = u => [0, 1, 2].map(k => (k === i ? 1 - u : k === j ? u : 0));
  const C = Array.from({ length: N + 1 }, (_, k) => f(z(k / N))), a = C[0], b = C[N], M = (a + b) / 2, P = f(z(.5));
  const tous = [...C, a, b, ...points.map(p => p.v)], mn = Math.min(...tous), mx = Math.max(...tous), m = (mx - mn || 1) * .14, px = u => 54 + u * 330, py = v => 246 - (v - mn + m) / (mx - mn + 2 * m || 1) * 226;
  const grand = Math.abs(py(P) - py(M)) > 14;
  return (
    <svg viewBox="0 0 400 300" className="po-graphe" role="img" aria-label={`Réponse prévue entre ${noms[i]} et ${noms[j]}`}>
      <defs><linearGradient id={id}><stop offset="0" stopColor={COUL[i]} /><stop offset="1" stopColor={COUL[j]} /></linearGradient></defs>
      {graduations(mn - m, mx + m).map(v => <g key={v}><line x1="54" x2="384" y1={py(v)} y2={py(v)} stroke="#e2e8f0" /><text x="48" y={py(v) + 4} textAnchor="end" fontSize="13.5" fill={GRIS}>{fmt(v)}</text></g>)}
      <path d={`${C.map((v, k) => `${k ? 'L' : 'M'}${px(k / N).toFixed(1)} ${py(v).toFixed(1)}`).join('')}Z`} fill="#fdba74" opacity=".35" />
      <line x1={px(0)} y1={py(a)} x2={px(1)} y2={py(b)} stroke={GRIS} strokeWidth="2.5" strokeDasharray="7 5" />
      <path d={C.map((v, k) => `${k ? 'L' : 'M'}${px(k / N).toFixed(1)} ${py(v).toFixed(1)}`).join('')} fill="none" stroke={ENCRE} strokeWidth="4" strokeLinecap="round" />
      {grand && <g stroke="#c2410c" strokeWidth="3" fill="none" strokeLinecap="round"><line x1={px(.5)} x2={px(.5)} y1={py(M)} y2={py(P)} /><path d={`M${px(.5) - 6} ${py(P) + (P > M ? 8 : -8)}L${px(.5)} ${py(P)}L${px(.5) + 6} ${py(P) + (P > M ? 8 : -8)}`} /></g>}
      {points.map((p, k) => <circle key={k} cx={px(p.u)} cy={py(p.v)} r="5.5" fill="#f97316" stroke="#fff" strokeWidth="2" />)}
      {grand && <text x={px(.5) + 12} y={(py(M) + py(P)) / 2 + 5} fontSize="14" fontWeight="800" fill="#9a3412" stroke="#fff" strokeWidth="4" paintOrder="stroke">{P > M ? '+' : ''}{ecrit(P - M)}{unite}</text>}
      <rect x="54" y="254" width="330" height="8" rx="4" fill={`url(#${id})`} />
      <text x="54" y="282" fontSize="14.5" fontWeight="800" fill={COUL[i]}>{L3[i]} : {court(noms[i], 18)}</text><text x="384" y="282" textAnchor="end" fontSize="14.5" fontWeight="800" fill={COUL[j]}>{L3[j]} : {court(noms[j], 18)}</text>
    </svg>);
}

// Un verre rempli des trois constituants, selon leurs parts réelles
export function Verre({ x }) {
  let y = 112;
  return (
    <svg viewBox="0 0 90 124" className="pm-verre" aria-hidden="true">
      <clipPath id="pm-clip"><path d="M13 8L21 108Q22 114 29 114H61Q68 114 69 108L77 8Z" /></clipPath>
      <g clipPath="url(#pm-clip)">{[2, 1, 0].map(i => { const h = 92 * x[i]; y -= h; return <rect key={i} className="pm-couche" x="0" y={y} width="90" height={h + 3} fill={COUL[i]} opacity=".85" />; })}</g>
      <path d="M13 8L21 108Q22 114 29 114H61Q68 114 69 108L77 8" fill="none" stroke={ENCRE} strokeWidth="3" strokeLinecap="round" />
    </svg>);
}

// Le modèle écrit en toutes lettres ; z quand des minimums sont imposés, x sinon
export function Equation({ A, dom }) {
  const v = dom.s < 1 - 1e-9 ? 'z' : 'x';
  return <>Ŷ = {A.coefs.map((b, k) => <span key={k}>{k ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')}{fmt(Math.abs(b))}{A.coef[k].t.map(i => <span key={i} style={{ color: COUL[i] }}>·<em>{v}</em><sub>{L3[i]}</sub></span>)}</span>)}</>;
}
