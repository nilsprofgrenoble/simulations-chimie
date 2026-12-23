// Mécanisme de l’addition de HBr en écriture classique (formules topologiques, flèches courbes).
import { FlecheCourbe } from "./MecaVue2D";

const NOIR = '#0f172a', BLEU = '#1d4ed8', VERT = '#15803d', BRUN = '#9a3412', VIOLET = '#7c3aed';
// Outils de placement des étiquettes autour des atomes d'un squelette
function outils(a) {
  const C = a.C;
  const voisins = id => a.liaisons.filter(([p, q]) => p === id || q === id).map(([p, q]) => (p === id ? q : p));
  // Directions libres autour d'un atome (éloignées des liaisons), de la plus dégagée à la moins dégagée
  const libres = id => {
    const [x, y] = C[id], angs = voisins(id).map(n => Math.atan2(C[n][1] - y, C[n][0] - x));
    const dist = (t, u) => Math.abs(((t - u + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    return Array.from({ length: 24 }, (_, k) => k * Math.PI / 12 - Math.PI)
            .map(t => { const c = Math.min(...angs.map(u => dist(t, u))); return { t, c: angs.length === 1 ? -Math.abs(c - 2.09) : c, haut: -Math.sin(t) }; }).sort((p, q) => (q.c - p.c) || (q.haut - p.haut));
  };
  const dehors = id => { const t = libres(id)[0].t; return [Math.cos(t), Math.sin(t)]; };
  const dirNum = id => {      // direction du numéro : libre aussi, mais à au moins 50° de celle de l'étiquette
    const t0 = libres(id)[0].t, ok = libres(id).find(d => Math.abs(Math.atan2(Math.sin(d.t - t0), Math.cos(d.t - t0))) > 0.87) || libres(id)[1];
    return [Math.cos(ok.t), Math.sin(ok.t)];
  };
  return { voisins, libres, dehors, dirNum };
}

const lisse = t => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
const seg = (u, a, b) => lisse((u - a) / (b - a));
const mixP = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const plus = (p, d, r) => [p[0] + d[0] * r, p[1] + d[1] * r];

export default function RegioPapier({ a, v, u, numC }) {
  const C = a.C, { dehors, dirNum } = outils(a), ids = Object.keys(C).map(k => (k === 'm' ? 'm' : +k));
  const dH = dehors(v.h), dC = dehors(v.c), Ch = C[v.h], Cc = C[v.c];
  const Hdep = plus(Ch, dH, 64), Hfin = plus(Ch, dH, 30);
  const Brdep = plus(Hdep, dH, 30), Brmid = plus(Cc, dC, 58), Brfin = plus(Cc, dC, 30);
  const H = mixP(Hdep, Hfin, seg(u, 0, 0.24));
  // Br part de H, s'écarte sur le côté (il ne traverse pas la zone où H se lie à C) puis rejoint la zone du carbocation
  const perp = [-dH[1], dH[0]], sgn = (perp[0] * (Brmid[0] - Brdep[0]) + perp[1] * (Brmid[1] - Brdep[1])) >= 0 ? 1 : -1;
  const Brvia = [Brdep[0] + perp[0] * sgn * 36 + dH[0] * 10, Brdep[1] + perp[1] * sgn * 36 + dH[1] * 10];
  let Br = mixP(Brdep, plus(Brdep, dH, 8), seg(u, 0, 0.2));
  Br = mixP(Br, Brvia, seg(u, 0.2, 0.34));
  Br = mixP(Br, Brmid, seg(u, 0.34, 0.5));
  Br = mixP(Br, Brfin, seg(u, 0.5, 0.78));
  const piOp = 1 - seg(u, 0.1, 0.45), hbr = 1 - seg(u, 0.15, 0.4), liaisonH = seg(u, 0.08, 0.28), liaisonBr = seg(u, 0.6, 0.82);
  const charge = seg(u, 0.3, 0.45) * (1 - seg(u, 0.7, 0.92));
  const brIon = seg(u, 0.4, 0.46) * (1 - seg(u, 0.7, 0.8));
  const pts = [...ids.map(i => C[i]), Hdep, Brdep, Brmid, Brvia];
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  const x0 = Math.min(...xs) - 40, x1 = Math.max(...xs) + 40, y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + 40;
  const [cx, cy] = C[v.c], ch = Ch;
  // flèches : étape 1 (π → H) puis étape 2 (doublet de Br⁻ → C⁺)
  const mid = [(C[a.db[0]][0] + C[a.db[1]][0]) / 2, (C[a.db[0]][1] + C[a.db[1]][1]) / 2];
  const f1 = u > 0.1 && u < 0.34, f2 = u > 0.48 && u < 0.66, dQ = dirNum(v.c);
  const trait = (p, q, op, tir, col = NOIR, cp = 11, cq = 11) => op > 0.02 && (() => {
    const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d) || 1, e = [d[0] / L, d[1] / L];
    return <line x1={p[0] + e[0] * cp} y1={p[1] + e[1] * cp} x2={q[0] - e[0] * cq} y2={q[1] - e[1] * cq} stroke={col} strokeWidth={2.2} strokeLinecap="round" strokeDasharray={tir ? '4 4' : undefined} opacity={op} />;
  })();
  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} role="img" aria-label={`Mécanisme de la voie ${v.cle === 'A' ? 1 : 2}, animation`} style={{ width: '100%', height: 215, display: 'block', margin: '0 auto' }}>
      {a.liaisons.map(([p, q], i) => {
        const [px, py] = C[p], [qx, qy] = C[q], ddx = qx - px, ddy = qy - py, d = Math.hypot(ddx, ddy), nx = -ddy / d * 3, ny = ddx / d * 3;
        const dbl = (p === a.db[0] && q === a.db[1]) || (q === a.db[0] && p === a.db[1]);
        return (<g key={i}>
          <line x1={px + (dbl ? nx : 0)} y1={py + (dbl ? ny : 0)} x2={qx + (dbl ? nx : 0)} y2={qy + (dbl ? ny : 0)} stroke={NOIR} strokeWidth={2.4} strokeLinecap="round" />
          {dbl && <line x1={px - nx} y1={py - ny} x2={qx - nx} y2={qy - ny} stroke={VIOLET} strokeWidth={2.4} strokeLinecap="round" opacity={piOp} />}
          {dbl && <line x1={px + nx} y1={py + ny} x2={qx + nx} y2={qy + ny} stroke={NOIR} strokeWidth={2.4} strokeLinecap="round" />}
        </g>);
      })}
      {trait(H, Br, hbr, u > 0.1)}
      {trait(ch, H, liaisonH, liaisonH < 0.98, VERT, 0, 11)}
      {trait(Cc, Br, liaisonBr, liaisonBr < 0.98, BRUN, 0, 11)}
      {charge > 0.02 && <g opacity={charge}><circle cx={cx + dQ[0] * 20} cy={cy + dQ[1] * 20} r={8} fill="white" stroke={BLEU} strokeWidth={1.8} /><text x={cx + dQ[0] * 20} y={cy + dQ[1] * 20 + 4.5} fontSize={14} fontWeight="700" textAnchor="middle" fill={BLEU}>+</text></g>}
      <text x={H[0]} y={H[1] + 5} fontSize={15} fontWeight="700" textAnchor="middle" fill={VERT}>H</text>
      <text x={Br[0]} y={Br[1] + 5} fontSize={16} fontWeight="700" textAnchor="middle" fill={BRUN}>Br{brIon > 0.5 && <tspan fontSize="11" dy="-7">−</tspan>}</text>
      {numC && ids.filter(i => i !== 'm' && !(charge > 0.3 && i === v.c)).map(i => { const [rx, ry] = dirNum(i); return <text key={i} x={C[i][0] + rx * 16} y={C[i][1] + ry * 16 + 4.5} fontSize={13} fontWeight="700" textAnchor="middle" fill={VIOLET}>{i}</text>; })}
      {f1 && <FlecheCourbe de={mid} vers={[H[0], H[1]]} courbe={dH[1] > 0 ? -1 : 1} couleur="#b91c1c" />}
      {f1 && <FlecheCourbe de={[(H[0] + Br[0]) / 2, (H[1] + Br[1]) / 2]} vers={[Br[0] - dH[0] * 2, Br[1] - dH[1] * 2]} courbe={dH[1] > 0 ? 1 : -1} couleur="#b91c1c" />}
      {brIon > 0.5 && [45, 135, 225, 315].map(g => { const t = g * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t); return <line key={g} x1={Br[0] + ux * 11} y1={Br[1] + 1 + uy * 11} x2={Br[0] + ux * 17} y2={Br[1] + 1 + uy * 17} stroke={BRUN} strokeWidth={2.4} strokeLinecap="round" />; })}
      {f2 && <FlecheCourbe de={[Br[0] + (Cc[0] - Br[0]) * 0.2, Br[1] + (Cc[1] - Br[1]) * 0.2]} vers={[Cc[0] + dC[0] * 14, Cc[1] + dC[1] * 14]} courbe={1} couleur="#b91c1c" />}
    </svg>);
}

