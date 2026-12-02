import { nbf } from "./exploAnim";
import * as M from "./phmModele";

// Scène de la simulation 331 : une ou deux lampes monochromatiques éclairent une surface (paroi), et la courbe de sensibilité de l’œil V(λ) montre
// comment l’œil « voit » chaque longueur d’onde. Le nombre de points qui voyagent représente le flux énergétique (même pour l’invisible) ;
// la luminosité de la surface éclairée représente ce que perçoit l’œil (échelle logarithmique).
const COUL = { gris: '#475569', or: '#c2410c', bleu: '#1d4ed8', ink: '#0f172a' };
const geom = etroit => etroit
  ? { W: 420, H: 640, roomW: 420, roomH: 290, lx: 44, ya: 92, yb: 206, wallX: 326, px0: 58, px1: 402, pyTop: 352, pyBase: 548, F: 1.28 }
  : { W: 770, H: 340, roomW: 372, roomH: 340, lx: 46, ya: 100, yb: 232, wallX: 296, px0: 436, px1: 744, pyTop: 50, pyBase: 252, F: 1 };
const rvb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, f) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * f));
const nm2x = (nm, g) => g.px0 + (g.px1 - g.px0) * (nm - 350) / 650;
const y2y = (v, g) => g.pyBase - (g.pyBase - g.pyTop - 8) * v;

function Lampe({ x, y, nm, phi, nom, F, couleur }) {
  return <g>
    <rect x={x - 30} y={y - 15} width="26" height="30" rx="5" fill="#334155" stroke="#64748b" strokeWidth="1.5"/>
    <circle cx={x - 2} cy={y} r="14" fill={couleur ? rvb(couleur) : '#475569'} stroke="#e2e8f0" strokeWidth="2.2"/>
    <circle cx={x - 2} cy={y} r="14" fill="none" stroke={couleur ? rvb(couleur, 0.5) : 'none'} strokeWidth="8" opacity="0.5"/>
    <circle cx={x - 30} cy={y - 24} r={11 * F} fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5"/><text x={x - 30} y={y - 24 + 4.5 * F} textAnchor="middle" fontSize={13 * F} fontWeight="800" fill="#fff">{nom}</text>
    <text x={x - 20} y={y + 36 * F} fontSize={11.5 * F} fontWeight="700" fill="#e2e8f0">{`${nbf(nm, 0)} nm · ${nbf(phi, phi < 0.1 ? 3 : 2)} W`}</text>
  </g>;
}

export function ScenePhotometrie({ A, B = null, S = 0.5, vision = 'diurne', t = 0, etroit = false, aria, marqueurSansV = false, grille = false, courbeSeule = false }) {
  const g = geom(etroit), F = g.F, lampes = [A, B].filter(Boolean), noms = ['A', 'B'];
  const ys = B ? [g.ya, g.yb] : [(g.ya + g.yb) / 2];
  const hp = 40 + 34 * Math.min(2, S), actif = vision === 'diurne' ? '#c2410c' : '#1d4ed8', passif = vision === 'diurne' ? '#93c5fd' : '#fdba74';
  const courbe = v => { const pts = []; for (let nm = 380; nm <= 780; nm += 4) pts.push([nm2x(nm, g), y2y(M.V(nm, v), g)]); return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '); };
  const dAct = courbe(vision), dPas = courbe(vision === 'diurne' ? 'nocturne' : 'diurne');
  const stops = []; for (let nm = 380; nm <= 780; nm += 20) { const c = M.couleurNm(nm); stops.push(<stop key={nm} offset={(nm - 380) / 400} stopColor={rvb(c)}/>); }
  const pts = lampes.map((l, i) => {
    const E = M.eclairementLum(l.phi, l.nm, S, vision), pc = M.percu(E), c = M.couleurNm(l.nm), yc = ys[i];
    let patch = [31, 41, 55];
    if (pc > 0 && c) patch = vision === 'diurne' ? mix([31, 41, 55], c, 0.15 + 0.85 * pc) : mix([31, 41, 55], [Math.round(180 * pc + 20), Math.round(195 * pc + 25), Math.round(215 * pc + 30)], 1);
    return { l, E, pc, c, yc, patch };
  });
  const nPts = phi => Math.max(3, Math.min(16, Math.round(3 + 6 * Math.log10(1 + phi * 20))));
  return (
    <svg viewBox={`0 0 ${g.W} ${g.H}`} role="img" aria-label={aria} className="xa-svg" style={{ maxWidth: etroit ? 460 : 820, overflow: 'hidden' }}>
      <defs>
        <linearGradient id="phm-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f172a"/><stop offset="1" stopColor="#1e293b"/></linearGradient>
        <linearGradient id="phm-arc" x1="0" y1="0" x2="1" y2="0">{stops}</linearGradient>
        <filter id="phm-ombre" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.4"/></filter>
        <clipPath id="phm-aire"><path d={`${dAct} L${nm2x(780, g)},${g.pyBase} L${nm2x(380, g)},${g.pyBase} Z`}/></clipPath>
      </defs>
      {!courbeSeule && <g>
        <rect x="0" y="0" width={g.roomW} height={g.roomH} fill="url(#phm-fond)"/>
        <text x="12" y={16 * F} fontSize={12 * F} fontWeight="700" fill="#cbd5e1">{vision === 'diurne' ? 'Vision de jour (cônes)' : 'Vision de nuit (bâtonnets)'}</text>
        <rect x={g.wallX} y="0" width={g.roomW - g.wallX} height={g.roomH} fill="#273449"/>
        {pts.map(({ l, pc, c, yc, patch, E }, i) => {
          const x0 = g.lx, xp = g.wallX + 6, h2 = hp / 2, visible = !!c && pc > 0.002, n = nPts(l.phi);
          const dots = []; for (let k = 0; k < n; k++) { const s = (t * 0.45 + k / n) % 1, off = ((k * 0.37) % 1 - 0.5) * 2 * (0.15 + 0.85 * s) * h2 * 0.8, x = x0 + (xp - x0) * s, y = yc + off;
            dots.push(c ? <circle key={k} cx={x} cy={y} r={3.6 * (etroit ? 1.15 : 1)} fill={rvb(c)} stroke="#fff" strokeWidth="0.8" opacity={Math.min(1, 0.4 + s)}/> : <circle key={k} cx={x} cy={y} r={3 * (etroit ? 1.15 : 1)} fill="none" stroke={l.nm > 780 ? '#b45309' : '#7c3aed'} strokeWidth="1.5" strokeDasharray="2.2 1.8"/>); }
          return <g key={i}>
            <polygon points={`${x0},${yc - 5} ${xp},${yc - h2} ${xp},${yc + h2} ${x0},${yc + 5}`} fill={c ? rvb(c, 0.16) : 'rgba(148,163,184,0.08)'} stroke={c ? rvb(c, 0.35) : 'rgba(148,163,184,0.5)'} strokeWidth="1" strokeDasharray={c ? undefined : '4 4'}/>
            {dots}
            <rect x={xp} y={yc - h2} width={g.roomW - xp - 8} height={hp} rx="4" fill={rvb(patch)} stroke={visible ? rvb(mix(patch, [255, 255, 255], 0.5)) : '#475569'} strokeWidth="2" filter="url(#phm-ombre)"/>
            <Lampe x={x0} y={yc} nm={l.nm} phi={l.phi} nom={noms[i]} F={F} couleur={c}/>
            {!c && <text x={xp + (g.roomW - xp - 8) / 2} y={yc + 4 * F} textAnchor="middle" fontSize={11 * F} fill="#94a3b8">noir</text>}
            <title>{`Éclairement lumineux ${nbf(E, 0)} lux`}</title>
          </g>;
        })}
        <text x={g.roomW / 2} y={g.roomH - 10 * F} textAnchor="middle" fontSize={11.5 * F} fill="#cbd5e1">{`surface éclairée S = ${nbf(S, 2)} m²`}</text>
      </g>}
      {/* courbe de sensibilité de l’œil */}
      <rect x={courbeSeule ? 0 : etroit ? 0 : g.roomW} y={courbeSeule ? 0 : etroit ? g.roomH : 0} width={courbeSeule ? g.W : etroit ? g.W : g.W - g.roomW} height={courbeSeule ? g.H : etroit ? g.H - g.roomH : g.H} fill="#f8fafc"/>
      <rect x={g.px0} y={g.pyTop - 8} width={nm2x(380, g) - g.px0} height={g.pyBase - g.pyTop + 8} fill="#ede9fe" opacity="0.7"/>
      <rect x={nm2x(780, g)} y={g.pyTop - 8} width={g.px1 - nm2x(780, g)} height={g.pyBase - g.pyTop + 8} fill="#fef2f2" opacity="0.9"/>
      {(grille ? [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] : [0.5, 1]).map(v => <g key={v}><line x1={g.px0} x2={g.px1} y1={y2y(v, g)} y2={y2y(v, g)} stroke="#cbd5e1" strokeWidth={v === 0.5 || v === 1 ? 1.2 : 0.8} strokeDasharray={v === 0.5 || v === 1 ? undefined : '3 3'}/>
        {(!grille || v * 10 % 2 === 0 || v === 1) && <text x={g.px0 - 5} y={y2y(v, g) + 4} textAnchor="end" fontSize={11 * F} fill={COUL.gris}>{`${nbf(v * 100, 0)}`}</text>}</g>)}
      <line x1={g.px0} x2={g.px1 + 4} y1={g.pyBase} y2={g.pyBase} stroke="#334155" strokeWidth="1.8"/><line x1={g.px0} x2={g.px0} y1={g.pyTop - 8} y2={g.pyBase} stroke="#334155" strokeWidth="1.8"/>
      {(etroit ? [400, 600, 800, 1000] : [400, 500, 600, 700, 800, 900, 1000]).map(nm => <g key={nm}><line x1={nm2x(nm, g)} x2={nm2x(nm, g)} y1={g.pyBase} y2={g.pyBase + 6} stroke="#334155" strokeWidth="1.5"/><text x={nm2x(nm, g)} y={g.pyBase + 20 * F} textAnchor="middle" fontSize={11.5 * F} fill="#334155">{nm}</text></g>)}
      <text x={g.px1 + 4} y={g.pyBase + 38 * F} textAnchor="end" fontSize={12 * F} fill={COUL.gris}>longueur d’onde λ (nm)</text>
      <text x={g.px0 - 4} y={g.pyTop - 16} fontSize={12 * F} fontWeight="700" fill={COUL.gris}>V(λ) en %</text>
      <text x={(g.px0 + nm2x(380, g)) / 2 + 4} y={g.pyTop + 12 * F} textAnchor="middle" fontSize={10.5 * F} fill="#6d28d9">UV</text>
      <text x={(nm2x(780, g) + g.px1) / 2} y={g.pyTop + 12 * F} textAnchor="middle" fontSize={11 * F} fill="#b91c1c">infrarouge</text>
      <path d={dPas} fill="none" stroke={passif} strokeWidth="2.2" strokeDasharray="5 4"/>
      <rect x={nm2x(380, g)} y={g.pyTop - 8} width={nm2x(780, g) - nm2x(380, g)} height={g.pyBase - g.pyTop + 8} fill="url(#phm-arc)" opacity="0.35" clipPath="url(#phm-aire)"/>
      <path d={dAct} fill="none" stroke={actif} strokeWidth="3" strokeLinejoin="round"/>
      {lampes.map((l, i) => { const x = nm2x(l.nm, g), v = M.V(l.nm, vision), c = M.couleurNm(l.nm), col = c ? rvb(mix(c, [0, 0, 0], 0.25)) : '#64748b';
        return <g key={i}>
          <line x1={x} x2={x} y1={g.pyTop - 6} y2={g.pyBase} stroke={col} strokeWidth="2.2" strokeDasharray={marqueurSansV ? undefined : '5 3'}/>
          {!marqueurSansV && <circle cx={x} cy={y2y(v, g)} r="5.5" fill={col} stroke="#fff" strokeWidth="1.6"/>}
          <circle cx={x} cy={g.pyTop - 14} r={10 * F} fill="#0f172a"/><text x={x} y={g.pyTop - 14 + 4.5 * F} textAnchor="middle" fontSize={12.5 * F} fontWeight="800" fill="#fff">{noms[i]}</text>
        </g>; })}
      <text x={g.px1} y={g.pyTop + 30 * F} textAnchor="end" fontSize={12 * F} fontWeight="800" fill={actif}>{vision === 'diurne' ? 'cônes (jour)' : 'bâtonnets (nuit)'}</text>
      <text x={g.px1} y={g.pyTop + 46 * F} textAnchor="end" fontSize={11.5 * F} fill={passif === '#93c5fd' ? '#3b82f6' : '#ea580c'}>{vision === 'diurne' ? 'pointillés : bâtonnets (nuit)' : 'pointillés : cônes (jour)'}</text>
    </svg>);
}
