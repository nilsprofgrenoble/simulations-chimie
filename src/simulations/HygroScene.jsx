/* eslint-disable react-refresh/only-export-components */
// Scènes de la simulation 373 « Étalonner un capteur » : banc d'étalonnage (bocaux de solutions saturées, sonde d'humidité, voltmètre)
// et courbe d'étalonnage U = f(HR). Dessin pur : l'état vient de Hygro.jsx, les calculs de hygroModele.js.
import { useState, useEffect, useRef } from "react";
import * as H from "./hygroModele";
import { reduitMouvement } from "./hookHorloge";

const nb = H.nbf, NB = H.NB;
const TXT = '#0f172a', GRIS = '#475569', ORANGE = '#ea580c', BLEU = '#2563eb', VERT = '#15803d', VIOLET = '#7c3aed';
const halo = { stroke: '#ffffff', strokeWidth: 3.5, paintOrder: 'stroke' };

export const StyleHygro = () => (
  <style>{`
    @media (prefers-reduced-motion: no-preference) {
      .hy-fondu { animation: hy-f .45s ease-out; } @keyframes hy-f { from { opacity: 0; transform: translateY(-14px); } to { opacity: 1; transform: none; } }
      .hy-goutte { animation: hy-g 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes hy-g { 0%, 100% { transform: translateY(0); opacity: .55; } 50% { transform: translateY(-5px); opacity: .95; } }
      .hy-pulse { animation: hy-p 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes hy-p { 0%, 100% { transform: scale(1); opacity: .85; } 50% { transform: scale(1.35); opacity: .3; } }
    }
    .hy-place { cursor: pointer; outline: none; } .hy-place:focus-visible .hy-cadre { stroke: #0f172a; stroke-width: 3; }
  `}</style>);

// Valeur affichée par le voltmètre : elle rejoint la valeur d'équilibre en quelques secondes (l'air du bocal et la sonde se mettent à l'équilibre).
// Elle part de la valeur précédente (la sonde vient d'un autre bocal), au début de celle de l'air de la pièce.
export function useStabilise(cible, tau = 0.5) {
  const [v, setV] = useState(() => H.tension(40));
  const vRef = useRef(H.tension(40));
  useEffect(() => {
    if (cible == null) return undefined;
    const v0 = reduitMouvement() ? cible : vRef.current, t0 = performance.now();
    let raf = 0;
    const pas = now => {
      let x = cible + (v0 - cible) * Math.exp(-(now - t0) / 1000 / tau);
      if (Math.abs(x - cible) < 0.0004) x = cible;
      vRef.current = x; setV(x);
      if (x !== cible) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [cible, tau]);
  return [cible == null ? null : v, cible != null && Math.abs(v - cible) < 0.0005];
}

// ---------- banc ----------
// places : [{ id, f (formule), hr (référence, ou null pour un air inconnu), nom }] ; cible : id de la place où se trouve la sonde
export function BancHygro({ places, cible, onChoisir, uAff, stable, aria, invite = false }) {
  const n = places.length, W = 384, pas = W / n, X = i => 8 + (i + 0.5) * pas;
  const serre = pas < 58, w = Math.min(40, pas - 12), dy = serre ? 36 : 0;
  const iC = places.findIndex(p => p.id === cible), xc = iC >= 0 ? X(iC) : null;
  const touche = (ev, id) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onChoisir && onChoisir(id); } };
  return (
    <svg viewBox={`0 0 400 ${268 + dy}`} width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto', userSelect: 'none' }}>
      <defs>
        <linearGradient id="hy-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.5" stopColor="#f8fafc"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
        <linearGradient id="hy-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#93c5fd"/><stop offset="1" stopColor="#60a5fa"/></linearGradient>
        <linearGradient id="hy-boitier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a"/><stop offset="1" stopColor="#f59e0b"/></linearGradient>
        <filter id="hy-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.2"/></filter>
      </defs>
      <rect x="0" y="0" width="400" height={268 + dy} rx="14" fill="#f8fafc"/>
      <rect x="0" y="138" width="400" height="6" fill="#d6d3d1"/>
      {/* rail de la sonde */}
      <rect x="6" y="14" width="388" height="7" rx="3" fill="#cbd5e1" stroke="#94a3b8"/>
      {places.map((p, i) => {
        const x = X(i), choisi = p.id === cible, air = p.hr == null;
        return (
          <g key={p.id} className="hy-place" role="button" tabIndex={0} aria-pressed={choisi} aria-label={air ? `${p.nom} : humidité inconnue` : `Bocal de ${p.nom} : humidité de référence ${nb(p.hr, 1)} %`}
            onClick={() => onChoisir && onChoisir(p.id)} onKeyDown={ev => touche(ev, p.id)}>
            <rect x={x - pas / 2 + 2} y="26" width={pas - 4} height={serre ? 192 : 156} fill="transparent"/>
            {air ? <g>
              {/* une fenêtre : l'air de la pièce */}
              <rect className="hy-cadre" x={x - w / 2} y="56" width={w} height="78" rx="4" fill="#e0f2fe" stroke={choisi ? ORANGE : '#64748b'} strokeWidth={choisi ? 2.6 : 1.6}/>
              <line x1={x} x2={x} y1="56" y2="134" stroke="#64748b" strokeWidth="1.4"/><line x1={x - w / 2} x2={x + w / 2} y1="95" y2="95" stroke="#64748b" strokeWidth="1.4"/>
              <circle cx={x - w / 4} cy="74" r="4" fill="#fbbf24"/>
            </g> : <g filter="url(#hy-ombre)">
              <rect x={x - w / 2 - 2} y="52" width={w + 4} height="8" rx="2" fill="#334155"/>
              <rect className="hy-cadre" x={x - w / 2} y="59" width={w} height="76" rx="7" fill="url(#hy-verre)" stroke={choisi ? ORANGE : '#64748b'} strokeWidth={choisi ? 2.6 : 1.4} opacity="0.95"/>
              <rect x={x - w / 2 + 2} y="114" width={w - 4} height="19" rx="5" fill="url(#hy-sol)" opacity="0.85"/>
              {[-0.3, -0.05, 0.22].map((k, j) => <polygon key={j} points={`${x + k * w - 4},132 ${x + k * w},${121 + j * 2} ${x + k * w + 4},132`} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8"/>)}
              <circle className="hy-goutte" style={{ animationDelay: `${-i * 0.4}s` }} cx={x + w / 4} cy="104" r="1.8" fill="#60a5fa"/>
            </g>}
            <text x={x} y={serre && i % 2 ? 194 : 158} textAnchor="middle" fontSize="13" fontWeight="800" fill={choisi ? ORANGE : TXT}>{air ? 'air' : p.f}</text>
            <text x={x} y={serre && i % 2 ? 210 : 174} textAnchor="middle" fontSize="13" fontWeight="700" fill={air ? GRIS : BLEU}>{air ? 'HR ?' : `${nb(p.hr, 1)} %`}</text>
          </g>);
      })}
      {/* sonde dans le bocal choisi, câble le long du rail jusqu'au voltmètre */}
      {xc != null && <g key={cible} className="hy-fondu" pointerEvents="none">
        <rect x={xc - 6} y="10" width="12" height="14" rx="3" fill="#475569"/>
        <line x1={xc} x2={xc} y1="24" y2="72" stroke="#111827" strokeWidth="2.4"/>
        <rect x={xc - 5} y="72" width="10" height="22" rx="3" fill="#e5e7eb" stroke="#475569" strokeWidth="1.2"/>
        {[76, 80, 84, 88].map(y => <line key={y} x1={xc - 3} x2={xc + 3} y1={y} y2={y} stroke="#64748b" strokeWidth="1"/>)}
      </g>}
      <path d={`M ${xc != null ? xc + 6 : 380} 17 H 392 V ${200 + dy} H 384`} fill="none" stroke="#111827" strokeWidth="2.4" opacity="0.85"/>
      {/* voltmètre et température */}
      <g transform={`translate(0 ${dy})`}><g filter="url(#hy-ombre)"><rect x="244" y="196" width="140" height="64" rx="11" fill="url(#hy-boitier)" stroke="#92400e" strokeWidth="1.4"/></g>
      <text x="314" y="213" textAnchor="middle" fontSize="13" fontWeight="800" fill={TXT}>voltmètre</text>
      <rect x="254" y="219" width="120" height="34" rx="5" fill="#1f2937"/>
      <text x="314" y="243" textAnchor="middle" fontSize="20" fontWeight="700" fontFamily="ui-monospace, monospace" fill={stable ? '#bef264' : '#fde68a'}>{uAff == null ? '— V' : `${nb(uAff, 3)} V`}</text>
      <text x="12" y="216" fontSize="13" fontWeight="700" fill={GRIS}>étalons à 25 °C</text>
      {uAff != null && <text x="12" y="240" fontSize="13" fontWeight="800" fill={stable ? VERT : ORANGE}>{stable ? '✓ mesure stable' : '… équilibre en cours'}</text>}
      {invite && <text x="12" y="258" fontSize="12.5" fill={GRIS}>touchez un bocal pour y placer la sonde</text>}</g>
    </svg>);
}

// ---------- courbe d'étalonnage U = f(HR) ----------
const GX0 = 54, GX1 = 386, GY0 = 254, GY1 = 22, UMAX = 4.5;
export function GrapheHygro({ points = [], modele = null, gamme = null, modele2 = null, gamme2 = null, courant = null, lectureU = null, reel = false, plage = null, aria }) {
  const X = h => GX0 + h / 100 * (GX1 - GX0), Y = u => GY0 - u / UMAX * (GY0 - GY1);
  const grad = [];
  for (let h = 0; h <= 100; h += 10) grad.push(<line key={`x${h}`} x1={X(h)} x2={X(h)} y1={GY1} y2={GY0} stroke={h % 20 ? '#eef2f7' : '#cbd5e1'}/>);
  for (let k = 0; k <= UMAX * 4; k++) grad.push(<line key={`y${k}`} x1={GX0} x2={GX1} y1={Y(k / 4)} y2={Y(k / 4)} stroke={k % 4 ? '#eef2f7' : '#cbd5e1'}/>);
  const ligne = (m, g, c, k) => (<g key={k}>
    <line x1={X(0)} x2={X(100)} y1={Y(m.b)} y2={Y(m.a * 100 + m.b)} stroke={c} strokeWidth="2" strokeDasharray="6 5" opacity="0.7"/>
    {g && <line x1={X(g[0])} x2={X(g[1])} y1={Y(m.a * g[0] + m.b)} y2={Y(m.a * g[1] + m.b)} stroke={c} strokeWidth="3.2" strokeLinecap="round"/>}
  </g>);
  const courbe = () => { const p = []; for (let h = 0; h <= 100; h += 1) p.push(`${X(h).toFixed(1)},${Y(H.tension(h)).toFixed(1)}`); return p.join(' '); };
  return (
    <svg viewBox="0 0 400 292" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 14 }}>
      <defs><clipPath id="hy-zone"><rect x={GX0} y={GY1} width={GX1 - GX0} height={GY0 - GY1}/></clipPath></defs>
      {grad}
      {gamme && <rect x={X(gamme[0])} y={GY1} width={X(gamme[1]) - X(gamme[0])} height={GY0 - GY1} fill={VERT} opacity="0.09"/>}
      {plage && <rect x={X(plage[0])} y={GY1} width={X(plage[1]) - X(plage[0])} height={GY0 - GY1} fill={ORANGE} opacity="0.13"/>}
      {gamme2 && <rect x={X(gamme2[0])} y={GY1} width={X(gamme2[1]) - X(gamme2[0])} height={GY0 - GY1} fill={VIOLET} opacity="0.08"/>}
      <line x1={GX0} y1={GY0} x2={GX1 + 4} y2={GY0} stroke={TXT} strokeWidth="1.8"/><line x1={GX0} y1={GY0} x2={GX0} y2={GY1 - 6} stroke={TXT} strokeWidth="1.8"/>
      {[0, 20, 40, 60, 80, 100].map(h => <text key={h} x={X(h)} y={GY0 + 17} textAnchor="middle" fontSize="14" fill={TXT}>{h}</text>)}
      {[0, 1, 2, 3, 4].map(k => <text key={k} x={GX0 - 7} y={Y(k) + 5} textAnchor="end" fontSize="14" fill={TXT}>{k}</text>)}
      <text x={GX1} y={GY0 + 34} textAnchor="end" fontSize="14.5" fontWeight="800" fill={TXT}>HR (%)</text>
      <text x={GX0 + 8} y={GY1 - 6} fontSize="14.5" fontWeight="800" fill={TXT}>U (V)</text>
      <g clipPath="url(#hy-zone)">
        {reel && <polyline points={courbe()} fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="2 4"/>}
        {modele && ligne(modele, gamme, BLEU, 'm1')}
        {modele2 && ligne(modele2, gamme2, VIOLET, 'm2')}
        {lectureU != null && modele && <line x1={GX0} x2={X(H.hrDeU(lectureU.m || modele, lectureU.u))} y1={Y(lectureU.u)} y2={Y(lectureU.u)} stroke={ORANGE} strokeWidth="2.4" strokeDasharray="6 4"/>}
        {points.map((q, i) => <circle key={i} cx={X(q.x)} cy={Y(q.y)} r="5" fill={q.hors ? '#fff' : '#fff'} stroke={q.hors ? VIOLET : BLEU} strokeWidth="2.4"/>)}
        {courant && <g><circle className="hy-pulse" cx={X(courant.x)} cy={Y(courant.y)} r="9" fill="none" stroke={ORANGE} strokeWidth="2"/><circle cx={X(courant.x)} cy={Y(courant.y)} r="5" fill={ORANGE}/></g>}
      </g>
      {lectureU != null && <text x={GX0 + 6} y={Y(lectureU.u) - 7} fontSize="14" fontWeight="800" fill={ORANGE} {...halo}>{`U = ${nb(lectureU.u, 2)}${NB}V`}</text>}
      {plage && <text x={(X(plage[0]) + X(plage[1])) / 2} y={GY1 + 18} textAnchor="middle" fontSize="13" fontWeight="800" fill={ORANGE} {...halo}>à mesurer</text>}
      {gamme && <text x={(X(gamme[0]) + X(gamme[1])) / 2} y={GY0 - 10} textAnchor="middle" fontSize="13" fontWeight="800" fill={VERT} {...halo}>gamme des étalons</text>}
    </svg>);
}
