import * as M0 from "./typeReactionModele"; // la scène sert aussi à la simulation 355 (prop modele)

// Scène de la simulation 354 : une réaction en formules topologiques. Liaisons cassées (rouge, tirets) et formées (vert), sites δ+ / δ−, flèches courbes de doublet (substitution et acide-base).
// Les doublets non liants sont dessinés par un trait collé à l’atome ; une charge est dans un petit cercle.
const GRIS = '#475569', ROUGE = '#dc2626', VERT = '#15803d', BLEU = '#0369a1', ORANGE = '#c2410c', VIOLET = '#6d28d9', NOIR = '#1e293b';
const bboxDe = (mols, k) => { const a = mols[k].atoms; const xs = a.map(p => p[1]), ys = a.map(p => p[2]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const estLab = p => p[0] !== 'C';
const txt = p => (p[3] && p[3].lab) || p[0];
// direction des liaisons d’un atome (angles en degrés, y vers le bas)
const dirs = (m, i) => m.bonds.filter(b => b[0] === i || b[1] === i).map(b => { const j = b[0] === i ? b[1] : b[0]; return (Math.atan2(m.atoms[j][2] - m.atoms[i][2], m.atoms[j][1] - m.atoms[i][1]) * 180) / Math.PI; });
const ecart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
function anglesLP(m, i, n) {
  const p = m.atoms[i], oc = p[3] && p[3].pos === 'ion' ? [] : dirs(m, i); const cand = Array.from({ length: 24 }, (_, k) => k * 15 - 180), res = [];
  const fixes = p[3] && p[3].pos === 'ion' ? (n >= 4 ? [-90, 90, 0, 180] : [-90, 90, 0]) : null; if (fixes) return fixes.slice(0, n);
  for (let k = 0; k < n; k++) { let best = null, bs = -1; for (const c of cand) { const s = Math.min(...[...oc, ...res].map(d => ecart(c, d)), 180); if (s > bs) { bs = s; best = c; } } res.push(best); }
  return res;
}
export function SceneReaction({ reaction, modele = M0, etroit = false, anim = true, liaisons = false, sites = false, fleches = false, noms = true, aria }) {
  const M = modele, bbox = k => bboxDe(M.MOLS, k);
  const R = { cassees: {}, formees: {}, ...M.REACTIONS[reaction] }, W = etroit ? 360 : 800;
  const ks = [...R.reactifs, ...R.produits], seul = R.produits.length === 0;
  const largeurs = k => bbox(k).x1 - bbox(k).x0 + 1.4;
  const somme = l => l.reduce((s, k) => s + largeurs(k), 0);
  let S, H, place = {}, y0r, y0p;
  if (!etroit) {
    const nPlus = R.reactifs.length - 1 + Math.max(0, R.produits.length - 1), S1 = (W - 150 - 34 * nPlus - 40) / (somme(R.reactifs) + somme(R.produits));
    S = Math.min(46, S1); const hm = Math.max(...ks.map(k => bbox(k).y1 - bbox(k).y0)); H = Math.max(230, hm * S + 150); const cy = H / 2 + 8;
    let x = seul ? (W - (somme(R.reactifs) * S + 34 * (R.reactifs.length - 1))) / 2 : 20; const poser = (l, plus) => l.forEach((k, i) => { const b = bbox(k); place[k] = { ox: x + 0.7 * S - b.x0 * S, oy: cy - ((b.y0 + b.y1) / 2) * S }; x += largeurs(k) * S; if (i < l.length - 1) { plus.push([x + 17, cy]); x += 34; } });
    const plus = []; poser(R.reactifs, plus); const xa0 = x + 12; x += 150 - 12 + 12; poser(R.produits, plus); place.__ = { plus, xa0, xa1: xa0 + 100, cy };
  } else {
    const nr = R.reactifs.length - 1, np = Math.max(0, R.produits.length - 1), Sr = (W - 20 - 30 * nr) / somme(R.reactifs), Sp = seul ? 99 : (W - 20 - 30 * np) / somme(R.produits);
    S = Math.min(34, Sr, Sp); const hr = Math.max(...R.reactifs.map(k => bbox(k).y1 - bbox(k).y0)), hp = Math.max(0, ...R.produits.map(k => bbox(k).y1 - bbox(k).y0));
    y0r = (seul ? 40 : 70) + (hr * S) / 2 + 14; const yf = y0r + (hr * S) / 2 + 46; y0p = yf + 50 + (hp * S) / 2; H = seul ? y0r + (hr * S) / 2 + 40 : y0p + (hp * S) / 2 + 48;
    const plus = []; const ligne = (l, cy) => { const tot = somme(l) * S + 30 * (l.length - 1); let x = (W - tot) / 2; l.forEach((k, i) => { const b = bbox(k); place[k] = { ox: x + 0.7 * S - b.x0 * S, oy: cy - ((b.y0 + b.y1) / 2) * S }; x += largeurs(k) * S; if (i < l.length - 1) { plus.push([x + 15, cy]); x += 30; } }); };
    ligne(R.reactifs, y0r); ligne(R.produits, y0p); place.__ = { plus, yf, cy: y0r };
  }
  const pt = (k, i) => { const a = M.MOLS[k].atoms[i]; return [place[k].ox + a[1] * S, place[k].oy + a[2] * S]; };
  const dessineMol = k => {
    const m = M.MOLS[k], el = [], casse = (R.cassees[k] || []), forme = (R.formees[k] || []); const estReactif = R.reactifs.includes(k);
    m.bonds.forEach((b, bi) => {
      let [x1, y1] = pt(k, b[0]), [x2, y2] = pt(k, b[1]); const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const g1 = estLab(m.atoms[b[0]]) ? 11 : 0, g2 = estLab(m.atoms[b[1]]) ? 11 : 0; x1 += ux * g1; y1 += uy * g1; x2 -= ux * g2; y2 -= uy * g2;
      const marq = liaisons && (estReactif ? casse.includes(bi) : forme.includes(bi)), col = marq ? (estReactif ? ROUGE : VERT) : NOIR, nx = -uy * 3.2, ny = ux * 3.2;
      const trait = (ox, oy, key) => <line key={key} x1={x1 + ox} y1={y1 + oy} x2={x2 + ox} y2={y2 + oy} stroke={col} strokeWidth={marq ? 3.2 : 2.2} strokeLinecap="round" strokeDasharray={marq && estReactif ? '5 4' : undefined}>
        {marq && anim && <animate attributeName="opacity" values="1;0.35;1" dur="1.4s" repeatCount="indefinite"/>}</line>;
      if (b[2] === 2) { el.push(trait(nx, ny, `a${bi}`), trait(-nx, -ny, `b${bi}`)); } else el.push(trait(0, 0, `a${bi}`));
    });
    m.atoms.forEach((p, i) => {
      const [x, y] = pt(k, i), o = p[3] || {}; if (!estLab(p) && !o.q) return;
      const t = txt(p), fs = etroit ? 13 : 15; const sansLettre = p[0] === 'C' && !o.lab;
      if (!sansLettre) el.push(<text key={`t${i}`} x={x} y={y + 5} textAnchor="middle" fontSize={fs} fontWeight="800" fill={NOIR} stroke="#fff" strokeWidth="4" paintOrder="stroke">{t}</text>);
      if (o.lp) anglesLP(m, i, o.lp).forEach((a, j) => { const r = o.pos === 'ion' ? (t.length > 1 ? 15 : 14) : 14, dx = o.pos === 'ion' && t.length > 1 ? 4 : 0, cx = x + dx + Math.cos((a * Math.PI) / 180) * r, cy = y + Math.sin((a * Math.PI) / 180) * r, tx = -Math.sin((a * Math.PI) / 180) * 4.2, ty = Math.cos((a * Math.PI) / 180) * 4.2;
        el.push(<line key={`l${i}${j}`} x1={cx - tx} y1={cy - ty} x2={cx + tx} y2={cy + ty} stroke={NOIR} strokeWidth="2.2" strokeLinecap="round"/>); });
      if (o.q) { const cx = x + (sansLettre ? 11 : t.length > 1 ? 18 : 14), cy = y - (sansLettre ? 12 : 15); el.push(<g key={`q${i}`}><circle cx={cx} cy={cy} r="6.5" fill="#fff" stroke={NOIR} strokeWidth="1.4"/><line x1={cx - 3.2} x2={cx + 3.2} y1={cy} y2={cy} stroke={NOIR} strokeWidth="1.6" strokeLinecap="round"/>{o.q > 0 && <line x1={cx} x2={cx} y1={cy - 3.2} y2={cy + 3.2} stroke={NOIR} strokeWidth="1.6" strokeLinecap="round"/>}</g>); }
    });
    return <g key={k}>{el}</g>;
  };
  const badge = (x, y, s, c, key) => <g key={key}><rect x={x - 17} y={y - 10} width="34" height="19" rx="9.5" fill={c} opacity="0.95"/><text x={x} y={y + 4} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#fff">{s}</text></g>;
  const marques = [];
  if (sites && R.elec) {
    const [ke, ie] = R.elec, [xe, ye] = pt(ke, ie), [kn, inn] = R.nuc, [xn, yn] = pt(kn, inn);
    marques.push(badge(xe + (R.type === 'ab' ? 6 : 0), ye + (R.type === 'ab' ? -26 : 26), 'δ+', ORANGE, 'e'));
    if (R.partant) { const [xp, yp] = pt(...R.partant); marques.push(badge(xp, yp - 28, 'δ−', BLEU, 'p')); }
    marques.push(<text key="en" x={xe + (R.type === 'ab' ? 6 : 0)} y={ye + (R.type === 'ab' ? -42 : 46)} textAnchor="middle" fontSize={etroit ? 11.5 : 12.5} fontWeight="800" fill={ORANGE}>site électrophile</text>);
    marques.push(<text key="nn" x={xn} y={yn + 44} textAnchor="middle" fontSize={etroit ? 11.5 : 12.5} fontWeight="800" fill={BLEU}>nucléophile</text>);
  }
  const fl = (x1, y1, x2, y2, dc, c, key, delai) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, cx = mx + (-dy / L) * dc, cy = my + (dx / L) * dc;
    const ex = x2 - cx, ey = y2 - cy, El = Math.hypot(ex, ey) || 1, ux = ex / El, uy = ey / El, tx = x2 - ux * 2, ty = y2 - uy * 2;
    return <g key={key}><path d={`M${x1} ${y1} Q${cx} ${cy} ${tx} ${ty}`} fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={anim ? 1 : 0}>
      {anim && <animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.1s" begin={`${delai}s`} fill="freeze"/>}</path>
      <polygon points={`${x2},${y2} ${x2 - ux * 10 - uy * 5},${y2 - uy * 10 + ux * 5} ${x2 - ux * 10 + uy * 5},${y2 - uy * 10 - ux * 5}`} fill={c} opacity={anim ? 0 : 1}>{anim && <animate attributeName="opacity" from="0" to="1" dur="0.2s" begin={`${delai + 0.9}s`} fill="freeze"/>}</polygon></g>;
  };
  const arcs = [];
  const ext = ([k, i, dx = 0, dy = 0, j]) => { const [x, y] = pt(k, i); if (j === undefined) return [x + dx, y + dy]; const [x2, y2] = pt(k, j); return [(x + x2) / 2 + dx, (y + y2) / 2 + dy]; };
  if (fleches && R.fleches) R.fleches.forEach((f, n) => { const [xa, ya] = ext(f.de), [xb, yb] = ext(f.a); arcs.push(fl(xa, ya, xb, yb, f.dc ?? -30, VIOLET, `g${n}`, 0.2 + 0.8 * n)); });
  if (fleches && (R.type === 'sub' || R.type === 'ab')) {
    const [kn, inn] = R.nuc, [xn, yn] = pt(kn, inn);
    if (R.type === 'sub') {
      const [xc, yc] = pt(...R.elec), [xb, yb2] = pt(...R.partant);
      arcs.push(fl(xn + 18, yn - 6, xc - 4, yc - 12, -34, VIOLET, 'f1', 0.2), fl((xc + xb) / 2, (yc + yb2) / 2 - 8, xb - 10, yb2 - 8, -26, VIOLET, 'f2', 1.0));
    } else {
      const [xo, yo] = pt('acide', 3), [xc, yc] = pt('acide', 1);
      arcs.push(fl(xn + 18, yn - 6, xo - 10, yo - 4, -34, VIOLET, 'f1', 0.2), fl(xo + 3, yo - 14, xc - 4, yc - 12, 28, VIOLET, 'f2', 1.0));
    }
  }
  const sg = (x, y, s, key) => <text key={key} x={x} y={y + 7} textAnchor="middle" fontSize="22" fontWeight="800" fill={GRIS}>{s}</text>;
  const P = place.__; const flecheCentre = !etroit
    ? <g><line x1={P.xa0} x2={P.xa1 - 6} y1={P.cy} y2={P.cy} stroke={GRIS} strokeWidth="3" strokeLinecap="round"/><polygon points={`${P.xa1},${P.cy} ${P.xa1 - 11},${P.cy - 6} ${P.xa1 - 11},${P.cy + 6}`} fill={GRIS}/>{R.double && <polygon points={`${P.xa0 - 6},${P.cy} ${P.xa0 + 5},${P.cy - 6} ${P.xa0 + 5},${P.cy + 6}`} fill={GRIS}/>}{R.cat && <text x={(P.xa0 + P.xa1) / 2} y={P.cy - 12} textAnchor="middle" fontSize="13" fill={GRIS}>{R.cat}</text>}</g>
    : <g><line x1={W / 2} x2={W / 2} y1={P.yf - 18} y2={P.yf + 20} stroke={GRIS} strokeWidth="3" strokeLinecap="round"/><polygon points={`${W / 2},${P.yf + 28} ${W / 2 - 6},${P.yf + 17} ${W / 2 + 6},${P.yf + 17}`} fill={GRIS}/>{R.double && <polygon points={`${W / 2},${P.yf - 26} ${W / 2 - 6},${P.yf - 15} ${W / 2 + 6},${P.yf - 15}`} fill={GRIS}/>}{R.cat && <text x={W / 2 + 14} y={P.yf + 6} fontSize="12.5" fill={GRIS}>{R.cat}</text>}</g>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ background: '#f8fafc', display: 'block', width: '100%', maxWidth: etroit ? 380 : 760, margin: '0 auto', overflow: 'hidden' }}>
      {noms && <text x={14} y={24} fontSize={etroit ? 12.5 : 14} fontWeight="700" fill={GRIS}>{R.reactifs.map(k => M.MOLS[k].nom).join(` ${R.sep || '+'} `)}</text>}
      {R.reactifs.map(dessineMol)}{R.produits.map(dessineMol)}
      {P.plus.map(([x, y], i) => sg(x, y, R.sep || '+', `p${i}`))}{!seul && flecheCentre}{marques}{arcs}
    </svg>);
}
