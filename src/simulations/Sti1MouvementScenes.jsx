// Scènes et schémas de la simulation 468 « Le mouvement d'un véhicule » (première STI2D) : le tramway sur sa voie,
// les graphiques x(t), v(t), a(t) (avec poignées en exploration), schémas des cartes et des exercices.
import { useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { nbf, nbc, NB, position, vitesse, acceleration, echellesTrajet } from "./sti1MouvementModele";

const ORANGE = '#ea580c', ROUGE = '#dc2626', BLEU = '#2563eb', VERT = '#15803d', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto' };

export const StyleMouvement = () => (
  <style>{`
    .mv-poignee { cursor: grab; touch-action: none; outline: none; } .mv-poignee:active { cursor: grabbing; }
    .mv-poignee:focus-visible .mv-anneau { stroke: #0f172a; stroke-width: 3.5; }
    @media (max-width: 700px) { [data-scene-haut]:has(.mv-double) { max-height: 46vh; } }
    @media (prefers-reduced-motion: no-preference) {
      .mv-pulse { animation: mv-u 1.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      @keyframes mv-u { 0%, 100% { transform: scale(1); opacity: .5; } 50% { transform: scale(1.45); opacity: .12; } }
    }
  `}</style>);

// ══════════════════════════════════════════════════════════════════
//  LE TRAMWAY. vue « quai » : le décor est fixe, le tramway avance. vue « tram » : le tramway reste au centre, le décor défile.
//  Le point orange est le point suivi (position x). Longueur du tramway non à l'échelle.
//  traces : montre les trajectoires de deux points de la caisse et d'un point d'une roue (translation).
// ══════════════════════════════════════════════════════════════════
export function SceneTram({ T, t, vue = 'quai', etroit, fleche = true, traces = false }) {
  const W = etroit ? 440 : 620, H = 172, s = etroit ? 17 : 14;
  const x = position(T, t), v = vitesse(T, t);
  const L = etroit ? 112 : 128, g = 16 + L / 2, d = W - 16 - L / 2;
  const ech = (d - g) / T.x3;                                   // px par mètre
  const centre = vue === 'quai' ? g + x * ech : W / 2;
  const X = m => vue === 'quai' ? g + m * ech : W / 2 + (m - x) * ech * 1.6;
  const pas = T.x3 > 500 ? 200 : T.x3 > 200 ? 100 : T.x3 > 80 ? 40 : 10;
  const reperes = [];
  for (let m = vue === 'quai' ? 0 : -400; m <= T.x3 + 400; m += pas) reperes.push(m);
  const rail = 130, roue = 11, angle = (x * ech / roue) * 180 / Math.PI;
  const lg = centre - L / 2;
  const station = (m, nom) => (
    <g key={nom}>
      <rect x={X(m) - 34} y={rail - 6} width="68" height="12" fill="#cbd5e1" stroke="#94a3b8"/>
      <line x1={X(m) + 36} x2={X(m) + 36} y1={rail - 6} y2={rail - 66} stroke="#64748b" strokeWidth="3"/>
      <rect x={X(m) + 36 - 12} y={rail - 82} width="24" height="20" rx="4" fill="#0369a1"/>
      <text x={X(m) + 36} y={rail - 67} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{nom}</text>
    </g>);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" style={{ ...SVG, maxWidth: W, borderRadius: 14, background: '#f0f9ff' }}
      aria-label={`Tramway vu ${vue === 'quai' ? 'du quai : il avance entre les stations A et B' : 'du tramway : il reste au centre et le quai défile vers l’arrière'}.`}>
      <rect x="0" y={rail + 6} width={W} height={H - rail - 6} fill="#d6d3d1"/>
      {station(0, 'A')}{station(T.x3, 'B')}
      <line x1="0" x2={W} y1={rail + 6} y2={rail + 6} stroke="#57534e" strokeWidth="3"/>
      {reperes.map(m => { const px = X(m); return px < -20 || px > W + 20 ? null : <g key={m}><line x1={px} x2={px} y1={rail + 8} y2={rail + 17} stroke="#57534e" strokeWidth="2"/>
        {m >= 0 && <text x={Math.min(Math.max(px, 22), W - 24)} y={H - 6} textAnchor="middle" fontSize={s * 0.82} fill={ENCRE}>{m}{NB}m</text>}</g>; })}
      {/* caisse */}
      <g>
        <line x1={centre - 14} y1={rail - 62} x2={centre + 2} y2={rail - 80} stroke="#475569" strokeWidth="2.5"/>
        <line x1={centre + 2} y1={rail - 80} x2={centre + 16} y2={rail - 62} stroke="#475569" strokeWidth="2.5"/>
        <rect x={lg} y={rail - 62} width={L} height="48" rx="13" fill="#0f766e" stroke="#134e4a" strokeWidth="2"/>
        {[0, 1, 2, 3].map(i => <rect key={i} x={lg + 8 + i * (L - 16) / 4 + 2} y={rail - 54} width={(L - 16) / 4 - 4} height="19" rx="4" fill="#e0f2fe"/>)}
        {/* un passager assis */}
        <circle cx={lg + 8 + (L - 16) / 8} cy={rail - 46} r="4.5" fill="#92400e"/>
        <path d={`M${lg + (L - 16) / 8},${rail - 35} q8,-14 16,0 z`} fill="#b91c1c"/>
        {[lg + 24, lg + L - 24].map((cx, i) => (
          <g key={i} transform={`translate(${cx} ${rail - roue + 5}) rotate(${angle % 360})`}>
            <circle r={roue} fill="#334155" stroke="#0f172a" strokeWidth="2"/>
            <line x1={-roue + 3} x2={roue - 3} stroke="#cbd5e1" strokeWidth="2.2"/><line y1={-roue + 3} y2={roue - 3} stroke="#cbd5e1" strokeWidth="2.2"/>
            {traces && i === 1 && <circle cx={roue - 3} cy="0" r="3.6" fill={VIOLET} stroke="#fff"/>}
          </g>))}
        <circle cx={centre} cy={rail - 24} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
      </g>
      {traces && (() => {
        const x0 = g, pts = [], rx = lg + L - 24, ry = rail - roue + 5;
        for (let m = 0; m <= x + 1e-9; m += Math.max(0.5, T.x3 / 800)) { const a = m * ech / roue; pts.push(`${(x0 + m * ech - L / 2 + L - 24 + (roue - 3) * Math.cos(a)).toFixed(1)},${(ry + (roue - 3) * Math.sin(a)).toFixed(1)}`); }
        return <g>
          <line x1={x0 - L / 2 + 8} x2={lg + 8} y1={rail - 58} y2={rail - 58} stroke={ROUGE} strokeWidth="3"/>
          <line x1={x0} x2={centre} y1={rail - 24} y2={rail - 24} stroke={ORANGE} strokeWidth="3" strokeDasharray="7 4"/>
          <circle cx={lg + 8} cy={rail - 58} r="5" fill={ROUGE} stroke="#fff"/>
          {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={VIOLET} strokeWidth="2"/>}
          <circle cx={rx + (roue - 3) * Math.cos(x * ech / roue)} cy={ry + (roue - 3) * Math.sin(x * ech / roue)} r="3.6" fill={VIOLET} stroke="#fff"/>
        </g>;
      })()}
      {fleche && v > 0.2 && <g>
        <line x1={centre + L / 2 - 4} x2={centre + L / 2 - 4 + v * (etroit ? 3 : 4)} y1={rail - 74} y2={rail - 74} stroke={VERT} strokeWidth="4"/>
        <path d={`M${centre + L / 2 - 4 + v * (etroit ? 3 : 4) + 10},${rail - 74} l-11,-7 v14 z`} fill={VERT}/>
      </g>}
      <text x={W / 2} y={s + 6} textAnchor="middle" fontSize={s} fontWeight="800" fill={ENCRE} {...lisible}>{vue === 'quai' ? 'vu depuis le quai' : 'vu depuis le tramway'}</text>
      {traces && <text x={W / 2} y={2 * s + 12} textAnchor="middle" fontSize={s * 0.85} fontWeight="700" {...lisible}><tspan fill={ROUGE}>● toit</tspan><tspan fill={ORANGE} dx="8">● centre</tspan><tspan fill={VIOLET} dx="8">● bord d’une roue</tspan></text>}
    </svg>);
}

// ══════════════════════════════════════════════════════════════════
//  GRAPHIQUE d'une grandeur en fonction du temps : x(t), v(t) ou a(t)
// ══════════════════════════════════════════════════════════════════
const liste = (a, b, p) => { const l = []; for (let k = 0; a + k * p <= b + 1e-9; k++) l.push(Math.round((a + k * p) * 1000) / 1000); return l; };

const AXES = {
  x: { titre: 'position x (m)', coul: BLEU, f: position },
  v: { titre: 'vitesse v (m/s)', coul: VERT, f: vitesse },
  a: { titre: 'accélération a (m/s²)', coul: VIOLET, f: acceleration },
};
// q : 'x' | 'v' | 'a' ; t : la courbe est tracée jusqu'à t ; points : [{t, nom}] ; secante : [ta, tb, {triangle}] ; tangente : instant ;
// aire : liste de [ta, tb, couleur] ; poignees : [{id, t, v, nom, valeur, agir(dt, dv), touche}] ; curseur : trait vertical
export function Graphe({ q, T, t = T.t3, etroit, ech, points = [], secante, tangente, aire, poignees, curseur, bas = false, invite, titre }) {
  const ref = useRef(null), geste = useRef(null);
  const E = ech || echellesTrajet(T), Y0 = E[q], A = AXES[q];
  const W = etroit ? 440 : 620, H = etroit ? (bas ? 246 : 346) : (bas ? 200 : 300), s = etroit ? 17 : 14;
  const g = etroit ? 46 : 52, dr = 16, h = etroit ? 62 : 34, b = 38;   // au téléphone : marge haute pour le bouton « agrandir »
  const X = u => g + u / E.t.max * (W - g - dr), Y = y => H - b - (y - Y0.min0) / (Y0.max - Y0.min0) * (H - h - b);
  const dec = Y0.maj < 1 ? 1 : 0;
  const courbe = () => {
    if (q === 'a') {   // paliers
      const bornes = [0, T.t1, T.t2, T.t3], vals = [T.a1, 0, T.a3];
      return vals.map((v, i) => { const a = bornes[i], c = Math.min(bornes[i + 1], t); return c > a ? <line key={i} x1={X(a)} x2={X(c)} y1={Y(v)} y2={Y(v)} stroke={A.coul} strokeWidth="4" strokeLinecap="round"/> : null; });
    }
    const us = [...new Set([...liste(0, t, T.t3 / 160), ...[T.t1, T.t2].filter(u => u < t), t])].sort((a, c) => a - c);
    return <polyline points={us.map(u => `${X(u).toFixed(1)},${Y(A.f(T, u)).toFixed(1)}`).join(' ')} fill="none" stroke={A.coul} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>;
  };
  const surface = (ta, tb, coul) => {
    if (t <= ta) return null;
    const fin = Math.min(tb, t), us = [...liste(ta, fin, Math.max(0.2, (tb - ta) / 60)), fin];
    return <polygon key={ta} points={`${X(ta)},${Y(0)} ${us.map(u => `${X(u)},${Y(vitesse(T, u))}`).join(' ')} ${X(fin)},${Y(0)}`} fill={coul} opacity="0.28"/>;
  };
  const bouge = ev => {
    if (!geste.current || !ref.current) return;
    const p = coordSvg(ref.current, ev);
    geste.current.agir((p.X - g) / (W - g - dr) * E.t.max, Y0.min0 + (H - b - p.Y) / (H - h - b) * (Y0.max - Y0.min0));
  };
  const fin = () => { geste.current = null; };
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={titre || `Graphique : ${A.titre} en fonction du temps en secondes.`}
      style={{ ...SVG, maxWidth: W, background: '#fff', borderRadius: 14, border: `1px solid ${KIT.bord}`, userSelect: 'none' }}
      onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin}>
      {liste(0, E.t.max, E.t.min).map(u => <line key={`x${u}`} x1={X(u)} x2={X(u)} y1={h} y2={H - b} stroke={u % E.t.maj === 0 ? '#cbd5e1' : '#e8eef5'} strokeWidth="1.2"/>)}
      {liste(Y0.min0, Y0.max, Y0.min).map(y => <line key={`y${y}`} x1={g} x2={W - dr} y1={Y(y)} y2={Y(y)} stroke="#e8eef5" strokeWidth="1.2"/>)}
      {liste(Y0.min0, Y0.max, Y0.maj).map(y => <g key={y}><line x1={g} x2={W - dr} y1={Y(y)} y2={Y(y)} stroke={y === 0 && Y0.min0 < 0 ? '#64748b' : '#b6c2d1'} strokeWidth="1.4"/>
        <text x={g - 6} y={Y(y) + 5} textAnchor="end" fontSize={s * 0.85} fill={GRIS}>{nbf(y, dec)}</text></g>)}
      {liste(0, E.t.max, E.t.maj).map(u => <text key={u} x={X(u)} y={H - b + s + 2} textAnchor="middle" fontSize={s * 0.85} fill={GRIS}>{u}</text>)}
      <line x1={g} x2={g} y1={h - 4} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/><line x1={g} x2={W - dr} y1={H - b} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/>
      <text x={etroit ? 60 : 10} y={s + 5} fontSize={s} fontWeight="800" fill={A.coul}>{A.titre}</text>
      <text x={W - dr} y={H - 5} textAnchor="end" fontSize={s * 0.9} fontWeight="700" fill={ENCRE}>temps t (s)</text>
      {q === 'v' && aire && aire.map(([ta, tb, c]) => surface(ta, tb, c))}
      {t > 0 && courbe()}
      {secante && (() => {
        const [ta, tb, o = {}] = secante, ya = A.f(T, ta), yb = A.f(T, tb), p = (yb - ya) / (tb - ta);
        const d1 = o.longue ? Math.max(0, ta - 2.5) : ta, d2 = o.longue ? tb + 2.5 : tb;
        return <g>
          <line x1={X(d1)} y1={Y(ya + p * (d1 - ta))} x2={X(d2)} y2={Y(ya + p * (d2 - ta))} stroke={ORANGE} strokeWidth="2.5"/>
          {o.triangle && <path d={`M${X(ta)},${Y(ya)} L${X(tb)},${Y(ya)} L${X(tb)},${Y(yb)}`} fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/>}
        </g>;
      })()}
      {tangente != null && (() => {
        const p = vitesse(T, tangente), y = position(T, tangente), du = E.t.max * 0.11;
        const a = Math.max(0, tangente - du), c = Math.min(E.t.max, tangente + du);
        return <g><line x1={X(a)} y1={Y(y + p * (a - tangente))} x2={X(c)} y2={Y(y + p * (c - tangente))} stroke={ORANGE} strokeWidth="3"/><circle cx={X(tangente)} cy={Y(y)} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/></g>;
      })()}
      {curseur != null && <line x1={X(curseur)} x2={X(curseur)} y1={h} y2={H - b} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3"/>}
      {curseur != null && q !== 'a' && <circle cx={X(curseur)} cy={Y(A.f(T, curseur))} r="6" fill={A.coul} stroke="#fff" strokeWidth="2"/>}
      {points.map(p => { const y = A.f(T, p.t); return <g key={p.nom}><circle cx={X(p.t)} cy={Y(y)} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
        <text x={X(p.t) - 9} y={Y(y) - 8} textAnchor="end" fontSize={s} fontWeight="800" fill={ORANGE} {...lisible}>{p.nom}</text></g>; })}
      {poignees && poignees.map(p => (
        <g key={p.id} className="mv-poignee xa-poignee" role="slider" tabIndex={0} aria-label={p.nom} aria-valuenow={p.valeur} aria-valuetext={p.texte}
          onPointerDown={ev => { ev.preventDefault(); ref.current.setPointerCapture?.(ev.pointerId); geste.current = p; }}
          onKeyDown={ev => { const dx = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0, dy = ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowDown' ? -1 : 0; if (dx || dy) { ev.preventDefault(); p.touche(dx, dy); } }}>
          {invite && p.id === 'p1' && <circle cx={X(p.t)} cy={Y(p.v)} r="18" fill={ORANGE} className="mv-pulse"/>}
          <circle cx={X(p.t)} cy={Y(p.v)} r="24" fill="transparent"/>
          <circle className="mv-anneau" cx={X(p.t)} cy={Y(p.v)} r="11" fill="#fff" stroke={ORANGE} strokeWidth="4"/>
          <circle cx={X(p.t)} cy={Y(p.v)} r="3.5" fill={ORANGE}/>
        </g>))}
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const Axes = ({ y = 'v', bas = 120 }) => <g><line x1="30" x2="30" y1="14" y2={bas} stroke={ENCRE} strokeWidth="1.6"/><line x1="30" x2="286" y1={bas} y2={bas} stroke={ENCRE} strokeWidth="1.6"/><text x="14" y="22" fontSize="14" fontWeight="700" fill={ENCRE}>{y}</text><text x="284" y={bas + 17} textAnchor="end" fontSize="13" fill={ENCRE}>t</text></g>;

export const SvgCarteTranslation = () => (
  <Carte label="Un solide en translation : deux de ses points décrivent des trajectoires identiques." h={120}>
    {[20, 190].map((x, i) => <g key={x}><rect x={x} y="34" width="90" height="46" rx="9" fill={i ? '#0f766e' : 'none'} stroke="#0f766e" strokeWidth="2" strokeDasharray={i ? undefined : '6 4'}/></g>)}
    <line x1="34" x2="204" y1="44" y2="44" stroke={ROUGE} strokeWidth="3"/><line x1="65" x2="235" y1="62" y2="62" stroke={ORANGE} strokeWidth="3"/>
    <circle cx="204" cy="44" r="5" fill={ROUGE} stroke="#fff"/><circle cx="235" cy="62" r="5" fill={ORANGE} stroke="#fff"/>
    <text x="150" y="106" textAnchor="middle" fontSize="14" fontWeight="700" fill={ENCRE}>mêmes trajectoires : un point suffit</text>
  </Carte>);
export const SvgCarteMoyenne = () => (
  <Carte label="Vitesse moyenne entre A et B : pente du segment qui joint les deux points de la courbe de position.">
    <Axes y="x"/>
    <path d="M30,120 Q150,115 270,24" fill="none" stroke={BLEU} strokeWidth="3"/>
    <line x1="99" y1="106" x2="229" y2="52" stroke={ORANGE} strokeWidth="2.5"/>
    <path d="M99,106 H229 V52" fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4"/>
    <circle cx="99" cy="106" r="4.5" fill={ORANGE}/><circle cx="229" cy="52" r="4.5" fill={ORANGE}/>
    <text x="92" y="100" textAnchor="end" fontSize="14" fontWeight="700" fill={ORANGE}>A</text><text x="222" y="46" textAnchor="end" fontSize="14" fontWeight="700" fill={ORANGE}>B</text>
    <text x="164" y="137" textAnchor="middle" fontSize="13" fill={ORANGE}>Δt</text><text x="238" y="84" fontSize="13" fill={ORANGE}>Δx</text>
  </Carte>);
export const SvgCarteDerivee = () => (
  <Carte label="Vitesse à un instant : pente de la tangente à la courbe de position.">
    <Axes y="x"/>
    <path d="M30,120 Q150,115 270,24" fill="none" stroke={BLEU} strokeWidth="3"/>
    <line x1="92" y1="128" x2="236" y2="56" stroke={ORANGE} strokeWidth="2.5"/>
    <circle cx="154" cy="97" r="5" fill={ORANGE} stroke="#fff"/>
    <text x="112" y="60" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGE}>tangente</text>
    <text x="170" y="139" textAnchor="middle" fontSize="13" fill={ENCRE}>pente de la tangente = v</text>
  </Carte>);
export const SvgCarteAccel = () => (
  <Carte label="Courbe de vitesse : montée, mouvement accéléré, a positive ; palier, mouvement uniforme, a nulle ; descente, mouvement ralenti, a négative.">
    <Axes y="v"/>
    <polyline points="30,120 95,40 190,40 280,120" fill="none" stroke={VERT} strokeWidth="3.5" strokeLinejoin="round"/>
    <text x="70" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill={VIOLET}>a &gt; 0</text>
    <text x="142" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill={VIOLET}>a = 0</text>
    <text x="244" y="56" textAnchor="middle" fontSize="13" fontWeight="700" fill={VIOLET}>a &lt; 0</text>
    <text x="68" y="139" textAnchor="middle" fontSize="12.5" fill={ENCRE}>accéléré</text><text x="142" y="139" textAnchor="middle" fontSize="12.5" fill={ENCRE}>uniforme</text><text x="228" y="139" textAnchor="middle" fontSize="12.5" fill={ENCRE}>ralenti</text>
  </Carte>);
export const SvgCarteAire = () => (
  <Carte label="La distance parcourue est l’aire sous la courbe de vitesse : un rectangle à vitesse constante, un triangle pendant le freinage.">
    <Axes y="v"/>
    <rect x="50" y="42" width="130" height="78" fill={VERT} opacity="0.25"/>
    <polygon points="180,120 180,42 270,120" fill={ORANGE} opacity="0.3"/>
    <polyline points="50,42 180,42 270,120" fill="none" stroke={VERT} strokeWidth="3.5"/>
    <text x="115" y="86" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>v × Δt</text>
    <text x="207" y="108" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ENCRE}>moitié</text>
    <text x="150" y="139" textAnchor="middle" fontSize="13" fill={ENCRE}>aire = distance parcourue</text>
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type:'sti1Mvt', variante:'graphe', titre, y:'v (m/s)', pts:[[t,y]…], tMax, yMax, tPas, yPas, tMin?, yMin?, lisse? }
// { type:'sti1Mvt', variante:'objet', titre, objet:'ascenseur'|'roue'|'train'|'voiture'|'tapis'|'trottinette', lignes:[…] }
export function SchemaSti1Mvt(s) {
  if (s.variante === 'graphe') {
    const { tMax, yMax, tPas, yPas, tMin = tPas / 2, yMin = yPas / 2 } = s;
    const W = 320, H = 252, g = 40, dr = 14, h = 64, b = 34;
    const X = u => g + u / tMax * (W - g - dr), Y = y => H - b - y / yMax * (H - h - b);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${s.titre} : graphique de ${s.y} en fonction du temps.`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: `1px solid ${KIT.bord}` }}>
        <text x={W / 2} y="17" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ENCRE}>{s.titre}</text>
        <text x="54" y="44" fontSize="13" fontWeight="700" fill={ENCRE}>{s.y}</text>
        {liste(0, tMax, tMin).map(u => <line key={`x${u}`} x1={X(u)} x2={X(u)} y1={h} y2={H - b} stroke="#e8eef5"/>)}
        {liste(0, yMax, yMin).map(y => <line key={`y${y}`} x1={g} x2={W - dr} y1={Y(y)} y2={Y(y)} stroke="#e8eef5"/>)}
        {liste(0, tMax, tPas).map(u => <g key={u}><line x1={X(u)} x2={X(u)} y1={h} y2={H - b} stroke="#cbd5e1"/><text x={X(u)} y={H - b + 14} textAnchor="middle" fontSize="12" fill={GRIS}>{nbc(u)}</text></g>)}
        {liste(0, yMax, yPas).map(y => <g key={y}><line x1={g} x2={W - dr} y1={Y(y)} y2={Y(y)} stroke="#cbd5e1"/><text x={g - 5} y={Y(y) + 4} textAnchor="end" fontSize="12" fill={GRIS}>{nbc(y)}</text></g>)}
        <line x1={g} x2={g} y1={h - 4} y2={H - b} stroke={ENCRE} strokeWidth="1.5"/><line x1={g} x2={W - dr} y1={H - b} y2={H - b} stroke={ENCRE} strokeWidth="1.5"/>
        <text x={W - dr} y={H - 6} textAnchor="end" fontSize="12.5" fontWeight="700" fill={ENCRE}>t (s)</text>
        <polyline points={s.pts.map(([u, y]) => `${X(u)},${Y(y)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      </svg>);
  }
  const dessin = {
    ascenseur: <g><rect x="118" y="30" width="84" height="120" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2"/><line x1="160" x2="160" y1="30" y2="70" stroke={ENCRE} strokeWidth="2"/><rect x="132" y="70" width="56" height="62" rx="4" fill="#cbd5e1" stroke={GRIS} strokeWidth="2"/><circle cx="160" cy="90" r="7" fill="#92400e"/><rect x="152" y="98" width="16" height="30" rx="6" fill="#b91c1c"/></g>,
    roue: <g><circle cx="160" cy="92" r="56" fill="none" stroke="#64748b" strokeWidth="3"/>{[0, 60, 120, 180, 240, 300].map(a => { const x = 160 + 56 * Math.cos(a * Math.PI / 180), y = 92 + 56 * Math.sin(a * Math.PI / 180); return <g key={a}><line x1="160" y1="92" x2={x} y2={y} stroke="#94a3b8" strokeWidth="1.5"/><line x1={x} x2={x} y1={y} y2={y + 6} stroke={ENCRE}/><rect x={x - 10} y={y + 6} width="20" height="14" rx="3" fill="#0f766e"/></g>; })}<path d="M160,92 L136,156 M160,92 L184,156" stroke="#475569" strokeWidth="4" fill="none"/></g>,
    train: <g><path d="M40,118 V84 Q40,70 60,70 H230 Q270,76 284,118 Z" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/>{[0, 1, 2, 3, 4].map(i => <rect key={i} x={56 + i * 36} y="82" width="24" height="16" rx="3" fill="#0369a1"/>)}{[76, 112, 208, 244].map(x => <circle key={x} cx={x} cy="124" r="9" fill="#334155"/>)}<line x1="20" x2="300" y1="135" y2="135" stroke="#57534e" strokeWidth="3"/></g>,
    voiture: <g><path d="M70,118 V98 L100,94 L126,70 H194 L224,94 L254,100 V118 Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2"/><path d="M132,76 H158 V93 H114 Z M164,76 H190 L210,93 H164 Z" fill="#e0f2fe"/>{[108, 218].map(x => <circle key={x} cx={x} cy="120" r="15" fill="#334155" stroke={ENCRE} strokeWidth="2"/>)}<line x1="20" x2="300" y1="136" y2="136" stroke="#57534e" strokeWidth="3"/></g>,
    trottinette: <g><circle cx="152" cy="46" r="10" fill="#92400e"/><rect x="142" y="57" width="20" height="40" rx="7" fill="#1d4ed8"/><path d="M148,95 L142,122 M157,95 L162,122" stroke="#334155" strokeWidth="6" fill="none"/><path d="M160,66 L196,72" stroke="#1d4ed8" strokeWidth="5" fill="none"/><path d="M122,126 H190 L204,62 M192,66 L212,70" stroke={ENCRE} strokeWidth="5" fill="none"/>{[120, 196].map(x => <circle key={x} cx={x} cy="132" r="9" fill="#334155" stroke={ENCRE} strokeWidth="2"/>)}<line x1="20" x2="300" y1="143" y2="143" stroke="#57534e" strokeWidth="3"/></g>,
    tapis: <g><rect x="40" y="118" width="240" height="18" rx="9" fill="#475569"/>{[58, 262].map(x => <circle key={x} cx={x} cy="127" r="7" fill="#cbd5e1"/>)}<circle cx="130" cy="66" r="10" fill="#92400e"/><rect x="120" y="77" width="20" height="40" rx="7" fill="#1d4ed8"/><rect x="146" y="92" width="26" height="26" rx="4" fill="#b45309"/><path d="M196,100 h50 l-10,-7 m10,7 l-10,7" stroke={VERT} strokeWidth="3" fill="none"/></g>,
  }[s.objet];
  return (
    <svg viewBox={`0 0 320 ${168 + s.lignes.length * 18}`} role="img" aria-label={`${s.titre} : ${s.lignes.join(' ; ')}`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 12, border: `1px solid ${KIT.bord}` }}>
      <text x="160" y="19" textAnchor="middle" fontSize="14" fontWeight="800" fill={ENCRE}>{s.titre}</text>
      {dessin}
      {s.lignes.map((l, i) => <text key={l} x="160" y={175 + i * 18} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={ENCRE}>{l}</text>)}
    </svg>);
}
