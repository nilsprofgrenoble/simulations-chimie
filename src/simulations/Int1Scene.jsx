/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 426 « Forces et chute verticale : lois de Newton, frottements, puissance » (première STL, PCM).
import { useState, useEffect, useRef } from "react";
import * as M from "./int1Modele";

export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#7e22ce', gris: '#475569' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
/** Vecteur force de (x1, y1) à (x2, y2), nom fléché placé à (nx, ny). */
export function Vec({ x1, y1, x2, y2, c, nom, nx, ny, w = 3.4 }) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return null;
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * 11, by = y2 - uy * 11;
  return <g><line x1={x1} y1={y1} x2={bx} y2={by} stroke={c} strokeWidth={w} /><path d={`M ${x2} ${y2} L ${bx - uy * 6.5} ${by + ux * 6.5} L ${bx + uy * 6.5} ${by - ux * 6.5} Z`} fill={c} />
    {nom && <g><text x={nx} y={ny} textAnchor="middle" fontSize="16" fontWeight="800" fontStyle="italic" fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3 }}>{nom}</text><line x1={nx - 6} x2={nx + 6} y1={ny - 15} y2={ny - 15} stroke={c} strokeWidth="1.4" /><path d={`M ${nx + 8} ${ny - 15} l -4 -2.5 l 0 5 z`} fill={c} /></g>}</g>;
}

const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgX = (ev) => { const el = ev.currentTarget, pt = el.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(el.getScreenCTM().inverse()).x; };

/** Chariot de supermarché vu de côté, avec les forces (échelle : echelleH pixels par newton pour les forces horizontales). */
// sol : décalage (px) du carrelage et des rayons qui défilent quand le chariot avance. onF / onf : poignées pour tirer les flèches au doigt.
export function Chariot({ F = 50, f = 20, m = 30, v = 0, forces = ['P', 'R', 'F', 'f'], echelleH = 1.6, label, noms = true, valeurP = false, sol = null, onF = null, onf = null }) {
  const cx = 230, cy = 140, P = m * M.G;
  const hP = 70, kh = echelleH, d = sol || 0;
  const prise = useRef(null);
  const tirer = ev => {
    const x = svgX(ev), pas = (val, max) => Math.max(0, Math.min(max, Math.round(val / 5) * 5));
    if (prise.current === 'F') onF(pas((x - cx) / kh, 100)); else if (prise.current === 'f') onf(pas((cx - x) / kh, 60));
  };
  const saisir = qui => ev => { ev.stopPropagation(); prise.current = qui; ev.currentTarget.ownerSVGElement.setPointerCapture(ev.pointerId); };
  const nbColis = Math.max(1, Math.round(m / 10));
  const roue = x => <g key={x} transform={`translate(${x} 187)`}><circle r="10" fill="#1f2937" /><circle r="5.5" fill="#cbd5e1" /><g transform={`rotate(${d * 5.7})`}><path d="M -5.5 0 H 5.5 M 0 -5.5 V 5.5" stroke="#475569" strokeWidth="1.6" /></g></g>;
  return (
    <svg viewBox="0 -4 480 232" style={{ ...stl(480), ...(onF ? { touchAction: 'pan-y' } : {}) }} className="sans-zoom" role="img"
      onPointerMove={onF ? ev => { if (prise.current) tirer(ev); } : undefined} onPointerUp={() => { prise.current = null; }} onPointerCancel={() => { prise.current = null; }}
      aria-label={label || `Chariot de ${m} kg sur un sol horizontal : poids et réaction du sol verticaux${forces.includes('F') ? `, poussée de ${M.nbf(F, 0)} N vers la droite` : ''}${forces.includes('f') ? `, frottement de ${M.nbf(f, 0)} N vers la gauche` : ''}.`}>
      {/* le magasin : mur, rayons qui défilent, carrelage */}
      <rect x="0" y="-4" width="480" height="202" fill="#fefce8" />
      <g opacity="0.55">{Array.from({ length: 6 }, (_, i) => { const x = ((i * 110 - d * 0.5) % 660 + 660) % 660 - 110; return <g key={i} transform={`translate(${x} 0)`}>
        <rect x="6" y="50" width="92" height="146" fill="#e7e5e4" />
        {[92, 140].map((y, k) => <g key={y}>{[0, 1, 2, 3].map(j => <rect key={j} x={12 + j * 21} y={y - 26 - ((i + j + k) % 3) * 5} width="16" height={26 + ((i + j + k) % 3) * 5} rx="3" fill={['#fca5a5', '#93c5fd', '#fcd34d', '#86efac'][(i + j + 2 * k) % 4]} />)}<rect x="6" y={y} width="92" height="5" fill="#a8a29e" /></g>)}
      </g>; })}</g>
      <rect x="0" y="196" width="480" height="36" fill="#e2e8f0" /><line x1="0" x2="480" y1="196" y2="196" stroke="#94a3b8" strokeWidth="2" />
      {Array.from({ length: 10 }, (_, i) => { const x = ((i * 56 - d) % 560 + 560) % 560 - 40; return <line key={i} x1={x} x2={x - 20} y1="197" y2="228" stroke="#cbd5e1" strokeWidth="2" />; })}
      {/* le client qui pousse */}
      {F > 0 && forces.includes('F') && <g transform={`translate(${d ? Math.sin(d / 9) * 1.5 : 0} 0)`}>
        <ellipse cx="118" cy="197" rx="34" ry="4" fill="#0f172a" opacity="0.15" />
        <path d={`M 118 146 L ${104 - Math.sin(d / 14) * 12} 172 L ${96 - Math.sin(d / 14) * 20} 195 M 118 146 L ${126 + Math.sin(d / 14) * 12} 172 L ${124 + Math.sin(d / 14) * 20} 195`} fill="none" stroke="#334155" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 118 146 L 133 106" stroke="#0f766e" strokeWidth="20" strokeLinecap="round" />
        <path d="M 132 110 L 146 126 L 161 100" fill="none" stroke="#e0a47c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="140" cy="84" r="13" fill="#e0a47c" /><path d="M 127 84 a 13 13 0 0 1 25 -6 q -12 -2 -18 10 z" fill="#57341f" />
      </g>}
      {/* chariot et ses colis (un colis pour environ 10 kg) */}
      <ellipse cx="236" cy="197" rx="80" ry="4" fill="#0f172a" opacity="0.15" />
      {Array.from({ length: nbColis }, (_, i) => <rect key={i} x={188 + (i % 3) * 32 + (i >= 3 ? 8 : 0)} y={128 - Math.floor(i / 3) * 27} width="30" height="27" rx="3" fill={['#fdba74', '#93c5fd', '#fca5a5', '#86efac'][i % 4]} stroke="#78716c" strokeWidth="1.5" />)}
      <path d="M 176 92 L 306 92 L 290 160 L 188 160 Z" fill="#f8fafc" fillOpacity="0.45" stroke="#64748b" strokeWidth="3.5" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1={192 + i * 20} y1="94" x2={198 + i * 17} y2="158" stroke="#94a3b8" strokeWidth="1.4" />)}
      <line x1="178" y1="114" x2="301" y2="114" stroke="#94a3b8" strokeWidth="1.4" /><line x1="184" y1="138" x2="295" y2="138" stroke="#94a3b8" strokeWidth="1.4" />
      <path d="M 176 92 L 158 98 M 188 160 L 194 178 L 290 178 M 290 160 L 286 178" fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="160" cy="98" r="4" fill="#dc2626" />
      {roue(196)}{roue(286)}
      <circle cx={cx} cy={cy} r="5" fill={COUL.txt} />
      {forces.includes('P') && <Vec x1={cx} y1={cy} x2={cx} y2={cy + hP} c={COUL.bleu} nom={noms ? 'P' : null} nx={cx - 18} ny={cy + hP - 4} />}
      {forces.includes('R') && <Vec x1={cx} y1={cy} x2={cx} y2={cy - hP} c={COUL.vert} nom={noms ? 'R' : null} nx={cx - 18} ny={cy - hP + 16} />}
      {forces.includes('F') && F > 0 && <Vec x1={cx} y1={cy} x2={cx + F * kh} y2={cy} c={COUL.orange} w={4.4} nom={noms ? 'F' : null} nx={cx + F * kh / 2 + 14} ny={cy - 10} />}
      {forces.includes('f') && f > 0 && <Vec x1={cx} y1={cy} x2={cx - f * kh} y2={cy} c={COUL.rouge} w={4.4} nom={noms ? 'f' : null} nx={cx - f * kh / 2 - 8} ny={cy - 10} />}
      {onF && [['F', cx + Math.max(F * kh, 14), COUL.orange], ['f', cx - Math.max(f * kh, 14), COUL.rouge]].map(([k, x, c]) => <g key={k} style={{ cursor: 'ew-resize', touchAction: 'none' }} onPointerDown={saisir(k)}>
        <circle cx={x} cy={cy} r="22" fill="transparent" /><circle cx={x} cy={cy} r="10" fill="#fff" fillOpacity="0.55" stroke={c} strokeWidth="2.5" strokeDasharray="4 3" /></g>)}
      {v > 0 && <g><Vec x1={340} y1={30} x2={340 + Math.min(110, v * 30)} y2={30} c="#334155" w={2.4} /><T x={340} y={20} s={13} c={COUL.txt2} a="start">sens du mouvement</T></g>}
      {valeurP && <T x={466} y={222} s={13} c={COUL.txt2} a="end" w={600}>P ≈ {M.nbf(P, 0)} N (non à l’échelle)</T>}
    </svg>);
}

/** Colonne de chute verticale (axe Oz vers le bas) : objet, forces P, Π, f, à la date t. */
// descente (0 à 1) : la bille descend (fraction de la hauteur affichée) ; traces : positions passées ; temoin : seconde colonne, la même chute dans le vide.
export function Colonne({ objet = 'bille', milieu = 'vide', t = 0.5, pts = null, label, noms = true, k = 1, descente = null, traces = [], tMin = 0.05, temoin = null, onLacher = null }) {
  const o = M.OBJETS[objet], mi = M.MILIEUX[milieu], tab = pts || M.chute(o, mi, Math.max(tMin, t));
  const last = tab[tab.length - 1], v = last[1];
  const fo = M.forcesChute(o, mi, v), ref = fo.P;
  const L = p => Math.max(0, Math.min(90, 70 * p / ref * k));
  const fond = milieu === 'huile' ? '#fde68a' : milieu === 'air' ? '#e0f2fe' : '#eef2ff';
  const yHaut = 78, yBas = 262, borne = d => yHaut + Math.max(0, Math.min(1, d)) * (yBas - yHaut), x = 190, y = descente == null ? 150 : borne(descente);
  const rB = objet === 'balle' ? 22 : objet === 'bille' ? 13 : 8;
  const couleur = objet === 'balle' ? '#facc15' : objet === 'bille' ? '#94a3b8' : '#7dd3fc';
  const boule = (bx, by) => <g><circle cx={bx} cy={by} r={rB} fill={couleur} stroke="#334155" strokeWidth="1.5" /><ellipse cx={bx - rB * 0.35} cy={by - rB * 0.4} rx={rB * 0.3} ry={rB * 0.2} fill="#fff" opacity="0.85" /></g>;
  const tube = (tx, w, teinte, nom) => <g>
    <rect x={tx} y="46" width={w} height="282" rx="14" fill={teinte} stroke="#64748b" strokeWidth="2.5" />
    <rect x={tx + 7} y="56" width="7" height="260" rx="3.5" fill="#fff" opacity="0.7" />
    <rect x={tx - 8} y="40" width={w + 16} height="10" rx="4" fill="#475569" /><rect x={tx - 10} y="326" width={w + 20} height="14" rx="4" fill="#475569" />
    <T x={tx + w / 2} y={28} s={14}>{nom}</T>
  </g>;
  return (
    <svg viewBox="0 0 480 352" style={{ ...stl(480), ...(onLacher ? { cursor: 'pointer' } : {}) }} className="sans-zoom" role="img" onClick={onLacher || undefined}
      aria-label={label || `${o.nom} en chute dans ${milieu === 'vide' ? 'le vide' : milieu === 'air' ? 'l’air' : 'l’huile'} : poids vers le bas${fo.f > 0 ? ', frottement vers le haut' : ''}, vitesse ${M.nbf(v, v < 1 ? 3 : 1)} mètres par seconde.`}>
      {tube(120, 140, fond, mi.nom)}
      {milieu === 'huile' && [[150, 290, 3], [232, 240, 4], [222, 110, 2.5], [160, 170, 2]].map(([bx, by, r]) => <circle key={by} cx={bx} cy={by} r={r} fill="none" stroke="#b45309" opacity="0.55" />)}
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1="246" x2={i % 2 ? 254 : 260} y1={yHaut + i * (yBas - yHaut) / 8} y2={yHaut + i * (yBas - yHaut) / 8} stroke="#475569" strokeWidth="1.3" />)}
      {temoin != null && <g>{tube(14, 76, '#eef2ff', 'témoin : vide')}{boule(52, borne(temoin))}</g>}
      <line x1="288" y1="60" x2="288" y2="286" stroke="#64748b" strokeWidth="2" /><path d="M 288 294 l -6 -12 l 12 0 z" fill="#64748b" /><T x={300} y={296} s={15} c={COUL.txt2} a="start">z</T>
      {traces.map((dd, i) => <circle key={i} cx={x} cy={borne(dd)} r={rB} fill="none" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 3" />)}
      {boule(x, y)}
      <Vec x1={x} y1={y} x2={x} y2={y + L(fo.P)} c={COUL.bleu} nom={noms ? 'P' : null} nx={x - 20} ny={y + L(fo.P) - 2} />
      {fo.Pi > ref * 0.08 && <Vec x1={x - 6} y1={y} x2={x - 6} y2={y - L(fo.Pi)} c={COUL.violet} nom={noms ? 'Π' : null} nx={x - 26} ny={y - L(fo.Pi) + 14} />}
      {fo.f > ref * 0.01 && <Vec x1={x + 6} y1={y} x2={x + 6} y2={y - L(fo.f)} c={COUL.rouge} nom={noms ? 'f' : null} nx={x + 26} ny={y - L(fo.f) + 14} />}
      <rect x="326" y="120" width="140" height="62" rx="10" fill="#f8fafc" stroke="#cbd5e1" />
      <T x={396} y={145} s={15}>v = {M.nbf(v, v < 1 ? 3 : 1)} m/s</T>
      <T x={396} y={169} s={15} c={COUL.txt2}>t = {M.nbf(last[0], last[0] > 0 && last[0] < 0.1 ? 4 : 2)} s</T>
      {onLacher && <T x={396} y={212} s={13} c={COUL.txt2} w={600}>touchez la colonne</T>}
    </svg>);
}

/** Graphe v(t) générique avec plusieurs courbes [{ pts: [[t, v]], couleur, tirets, nom }] */
// couper : la courbe s'arrête au bord haut du cadre (au lieu d'y rester collée, ce qui ferait croire à une vitesse constante).
// point : { t, v, couleur, dv } point représentatif à la date t, avec ses lignes de rappel vers les axes.
export function GrapheV({ courbes, tMax, vMax, tPas = 0.5, vPas = 5, label, yNom = 'v (m/s)', couper = false, point = null }) {
  const dec = p => (p >= 1 - 1e-9 ? 0 : p >= 0.1 - 1e-9 ? 1 : p >= 0.01 - 1e-9 ? 2 : 3);
  const x0 = dec(vPas) >= 3 ? 70 : 58, x1 = 462, y0 = 22, y1 = 214, X = t => x0 + t / tMax * (x1 - x0), Y = v => y1 - Math.min(v, vMax * 1.03) / vMax * (y1 - y0);
  const garde = pts => { if (!couper) return pts; const i = pts.findIndex(p => p[1] > vMax); if (i < 0) return pts; if (i === 0) return []; const [ta, va] = pts[i - 1], [tb, vb] = pts[i]; return [...pts.slice(0, i), [ta + (vMax - va) / (vb - va) * (tb - ta), vMax]]; };
  const sort = couper && courbes.some(c => c.pts.some(p => p[1] > vMax));
  const pt = point && point.v <= vMax * 1.0001 ? point : null;
  return (
    <svg viewBox="0 0 480 262" style={stl(480)} role="img" aria-label={label || 'Vitesse en fonction du temps.'}>
      {Array.from({ length: Math.floor(vMax / vPas + 1e-9) + 1 }, (_, i) => i * vPas).map(v => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" /><text x={x0 - 8} y={Y(v) + 5} textAnchor="end" fontSize="14" fill={COUL.txt2}>{M.nbf(v, dec(vPas))}</text></g>)}
      {Array.from({ length: Math.floor(tMax / tPas + 1e-9) + 1 }, (_, i) => i * tPas).map(t => <text key={t} x={X(t)} y={y1 + 20} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{M.nbf(t, dec(tPas))}</text>)}
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      {courbes.map((c, i) => <g key={i}><polyline points={garde(c.pts.filter((_, k) => k % Math.max(1, Math.floor(c.pts.length / 300)) === 0 || k === c.pts.length - 1)).map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke={c.couleur} strokeWidth="3" strokeDasharray={c.tirets ? '7 5' : ''} />
        {c.nom && <T x={c.nx} y={c.ny} s={13} c={c.couleur} a="start">{c.nom}</T>}</g>)}
      {sort && <T x={x1 - 4} y={y1 - 8} s={12.5} c={COUL.txt2} a="end" w={600}>au-delà de {M.nbf(vMax, dec(vPas))} m/s : hors du cadre</T>}
      {pt && <g>
        <line x1={X(pt.t)} x2={X(pt.t)} y1={Y(pt.v)} y2={y1} stroke={pt.couleur} strokeWidth="1.4" strokeDasharray="4 3" />
        <line x1={x0} x2={X(pt.t)} y1={Y(pt.v)} y2={Y(pt.v)} stroke={pt.couleur} strokeWidth="1.4" strokeDasharray="4 3" />
        <circle cx={X(pt.t)} cy={Y(pt.v)} r="7" fill="white" stroke={pt.couleur} strokeWidth="3" />
        <T x={X(pt.t) > x1 - 130 ? X(pt.t) - 12 : X(pt.t) + 12} y={Math.max(Y(pt.v) - 12, y0 + 14)} s={13} c={pt.couleur} a={X(pt.t) > x1 - 130 ? 'end' : 'start'}>v = {M.nbf(pt.v, pt.dv ?? 1)} m/s</T>
      </g>}
      <text x={16} y={(y0 + y1) / 2} fontSize="13.5" fill={COUL.txt2} textAnchor="middle" transform={`rotate(-90 16 ${(y0 + y1) / 2})`}>{yNom}</text>
      <text x={(x0 + x1) / 2} y={254} fontSize="13.5" fill={COUL.txt2} textAnchor="middle">temps t (s)</text>
    </svg>);
}

/** Cycliste sur une route : roues, pédales et paysage bougent d’autant plus vite que v est grand ; force de frottement et énergie cinétique. */
export function Cycliste({ v = 5, m = 80, f = 15, label, ec = true }) {
  const E = M.ec(m, v), hE = Math.min(140, E / 6000 * 140);
  const [d, setD] = useState(0), vit = useRef(v);
  useEffect(() => { vit.current = v; }, [v]);
  useEffect(() => {
    if (calme()) return undefined;
    let id, avant = null;
    const pas = now => { const dt = avant === null ? 0 : Math.min(0.05, (now - avant) / 1000); avant = now; setD(x => (x + dt * vit.current * 26) % 100000); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, []);
  const a = d / 24, ped = s => [160 + 15 * Math.cos(a + s), 150 + 15 * Math.sin(a + s)];
  const jambe = s => { const [px, py] = ped(s), hx = 148, hy = 98, dx = px - hx, dy = py - hy, D = Math.hypot(dx, dy), l = 36, h = Math.sqrt(Math.max(0, l * l - D * D / 4)); return `M ${hx} ${hy} L ${hx + dx / 2 + h * dy / D} ${hy + dy / 2 - h * dx / D} L ${px} ${py}`; };
  const roue = x => <g transform={`translate(${x} 150)`}><circle r="28" fill="none" stroke="#1f2937" strokeWidth="5" /><g transform={`rotate(${a * 57.3 * 1.6})`}>{[0, 45, 90, 135].map(r => <line key={r} x1="-25" x2="25" y1="0" y2="0" stroke="#94a3b8" strokeWidth="1.3" transform={`rotate(${r})`} />)}</g><circle r="4" fill="#475569" /></g>;
  return (
    <svg viewBox="0 0 480 220" style={stl(480)} role="img" aria-label={label || `Cycliste de ${m} kg avec son vélo à ${M.nbf(v, 1)} m/s${ec ? ` : énergie cinétique ${M.nbf(E, 0)} J` : ''} ; frottement de l’air ${M.nbf(f, 0)} N opposé au mouvement.`}>
      <rect x="0" y="0" width="480" height="178" fill="#e0f2fe" /><circle cx="300" cy="42" r="15" fill="#fde68a" />
      {Array.from({ length: 5 }, (_, i) => { const x = ((i * 140 - d * 0.25) % 700 + 700) % 700 - 140; return <path key={i} d={`M ${x} 178 q 70 -78 140 0 z`} fill="#bbf7d0" />; })}
      {Array.from({ length: 5 }, (_, i) => { const x = ((i * 130 - d * 0.6) % 650 + 650) % 650 - 60; return <g key={i}><rect x={x - 3} y="140" width="6" height="38" fill="#92400e" /><circle cx={x} cy="130" r="18" fill="#4ade80" /></g>; })}
      <rect x="0" y="178" width="480" height="42" fill="#64748b" />
      {Array.from({ length: 11 }, (_, i) => { const x = ((i * 52 - d) % 572 + 572) % 572 - 52; return <rect key={i} x={x} y="197" width="26" height="4" fill="#f8fafc" />; })}
      <ellipse cx="165" cy="180" rx="85" ry="5" fill="#0f172a" opacity="0.2" />
      {roue(108)}{roue(222)}
      <path d={jambe(Math.PI)} fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 108 150 L 150 106 L 204 106 L 160 150 Z M 150 106 L 160 150 M 204 106 L 222 150 M 204 106 L 208 90 H 218 M 150 106 L 146 98 H 156" fill="none" stroke={COUL.bleu} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="160" cy="150" r="9" fill="none" stroke="#334155" strokeWidth="2.5" />
      <path d={jambe(0)} fill="none" stroke="#1f2937" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
      {[0, Math.PI].map(s => <rect key={s} x={ped(s)[0] - 7} y={ped(s)[1] - 2.5} width="14" height="5" rx="2" fill="#0f172a" />)}
      <path d="M 149 96 L 182 66" stroke="#ea580c" strokeWidth="15" strokeLinecap="round" />
      <path d="M 179 70 L 192 86 L 214 90" fill="none" stroke="#e0a47c" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="193" cy="52" r="11" fill="#e0a47c" /><path d="M 179 51 a 14 13 0 0 1 28 -4 l -12 3 z" fill="#1d4ed8" />
      {v > 4 && [70, 100, 130].map((y, i) => <line key={y} x1={80 - i * 8} x2={80 - i * 8 - Math.min(50, v * 4)} y1={y} y2={y} stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />)}
      {f > 0 && <Vec x1={180} y1={22} x2={180 - Math.min(120, f * 4)} y2={22} c={COUL.rouge} w={4} nom="f" nx={180 - Math.min(120, f * 4) - 14} ny={28} />}
      <T x={250} y={26} s={14} c={COUL.txt2} a="start">v = {M.nbf(v, 1)} m/s</T>
      {ec && <><rect x="398" y="24" width="40" height="142" rx="6" fill="#fff" stroke="#94a3b8" strokeWidth="1.5" /><rect x="401" y={163 - hE} width="34" height={hE} rx="4" fill={COUL.orange} />
        <rect x="356" y="184" width="122" height="28" rx="8" fill="#fff" /><T x={417} y={203} s={14} c={COUL.orange}>Ec = {M.nbf(E, 0)} J</T></>}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteInertie() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Principe d’inertie : si les forces se compensent, le système est immobile ou en mouvement rectiligne uniforme, et réciproquement.">
      <T x={150} y={20} s={14}>forces qui se compensent</T>
      <circle cx="150" cy="96" r="5" fill={COUL.txt} />
      <Vec x1={150} y1={96} x2={150} y2={150} c={COUL.bleu} nom={null} /><Vec x1={150} y1={96} x2={150} y2={42} c={COUL.vert} nom={null} />
      <Vec x1={150} y1={96} x2={214} y2={96} c={COUL.orange} nom={null} /><Vec x1={150} y1={96} x2={86} y2={96} c={COUL.rouge} nom={null} />
      <T x={150} y={176} s={12.5} w={600}>somme des forces nulle ⇔</T><T x={150} y={198} s={12.5} w={600}>repos ou mouvement rectiligne uniforme</T>
    </svg>);
}
export function CarteNewton() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Deuxième loi de Newton : la somme des forces vaut m × a ; sur une courte durée, la variation de vitesse vaut environ la somme des forces divisée par la masse, multipliée par Δt, dans le sens de la somme des forces.">
      <T x={150} y={20} s={14}>2ᵉ loi de Newton</T>
      <T x={150} y={60} s={17} c={COUL.bleu}>ΣF = m × a</T>
      <T x={150} y={98} s={14} c={COUL.orange} w={600}>Δv ≈ (ΣF divisé par m) × Δt</T>
      <Vec x1={60} y1={140} x2={140} y2={140} c={COUL.orange} nom={null} /><T x={100} y={130} s={12} c={COUL.orange}>ΣF</T>
      <Vec x1={170} y1={140} x2={250} y2={140} c="#334155" nom={null} /><T x={210} y={130} s={12} c="#334155">Δv</T>
      <T x={150} y={184} s={12.5} w={600}>Δv a le sens de la somme des forces</T><T x={150} y={204} s={12} c={COUL.txt2} w={600}>(référentiel terrestre, supposé galiléen)</T>
    </svg>);
}
export function CarteChute() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Chute libre : seul le poids agit, a = g ; lâché sans vitesse, v = g t et z = ½ g t², quelle que soit la masse.">
      <T x={150} y={20} s={14}>chute libre (seul le poids)</T>
      <T x={150} y={56} s={15} c={COUL.bleu}>a = g ≈ 9,8 m/s²</T>
      <T x={150} y={86} s={15} c={COUL.bleu}>v = g × t</T>
      <T x={150} y={116} s={15} c={COUL.bleu}>z = ½ × g × t²</T>
      <T x={150} y={156} s={12.5} w={600}>axe Oz vers le bas, lâché sans vitesse</T>
      <T x={150} y={180} s={12.5} w={600}>ne dépend pas de la masse</T>
    </svg>);
}
export function CarteLimite() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Chute avec frottement : le frottement augmente avec la vitesse ; quand poids, poussée d’Archimède et frottement se compensent, la vitesse devient constante (vitesse limite).">
      <T x={150} y={20} s={14}>vitesse limite</T>
      <line x1="30" x2="290" y1="150" y2="150" stroke="#64748b" /><line x1="30" x2="30" y1="34" y2="150" stroke="#64748b" />
      <line x1="30" y1="150" x2="140" y2="40" stroke={COUL.bleu} strokeWidth="2" strokeDasharray="6 4" /><path d="M 30 150 Q 112 72 180 66 L 290 66" fill="none" stroke={COUL.violet} strokeWidth="3" />
      <T x={110} y={46} s={12} c={COUL.bleu} a="end">chute libre</T><T x={200} y={58} s={12} c={COUL.violet} a="start">v limite</T>
      <T x={150} y={180} s={12.5} w={600}>P = Π + f : forces compensées</T><T x={150} y={200} s={12.5} w={600}>la vitesse ne change plus</T>
    </svg>);
}
export function CarteEnergie() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Énergie cinétique : Ec = ½ m v² ; la variation d’énergie cinétique égale la somme des travaux des forces ; puissance moyenne 𝒫 : travail divisé par la durée ; à vitesse constante, 𝒫 = f × v.">
      <T x={150} y={22} s={14}>énergie et puissance</T>
      <T x={150} y={56} s={15} c={COUL.orange}>Ec = ½ × m × v²</T>
      <T x={150} y={88} s={14} c={COUL.txt} w={600}>ΔEc = somme des travaux W</T>
      <T x={150} y={118} s={14} c={COUL.txt} w={600}>W = F × AB × cos α</T>
      <T x={150} y={150} s={14} c={COUL.bleu} w={600}>𝒫 = W divisé par Δt (en watts)</T>
      <T x={150} y={182} s={13} c={COUL.rouge} w={600}>vitesse constante : 𝒫 = f × v</T>
    </svg>);
}
