/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 422 « Molécules organiques » (première STL, PCM).
// Trois écritures d'une même molécule (développée, semi-développée, topologique), dessinées à partir du modèle org1Modele.js ;
// conformations du chloroéthane (Cram de deux carbones, rotation autour de la liaison C–C) ; cartes « À retenir ».
import * as O from "./org1Modele";
import * as C from "./chiraliteModele";
import { Cram as CramC } from "./ChiraliteSchema";

const RAD = Math.PI / 180;
export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#6d28d9', N: '#1d4ed8', O: '#b91c1c' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
const couleurEl = l => (/^(OH|HO|O)$/.test(l) ? COUL.O : /N/.test(l) ? COUL.N : COUL.txt);
const largeur = (l, f) => [...l].reduce((s, ch) => s + (/[₀-₉]/.test(ch) ? 0.45 : 0.62), 0) * f;

// ---------- placement sur une grille (développée et semi-développée) ----------
// carbone k (0 à n−1) en colonne 2k ; substituants au-dessus (ligne −1) ou en dessous (+1), alternés pour éviter les chevauchements ;
// groupes en bout de chaîne : à l'extérieur (colonne −1 ou 2n−1).
function placer(m) {
  const pl = [];
  for (let p = 1; p <= m.n; p++) {
    const k = p - 1, subs = m.subs.filter(s => s.pos === p), term = p === 1 || p === m.n, dehors = p === 1 ? -1 : 1;
    const vert = k % 2 === 0 ? [-1, 1] : [1, -1];
    const slots = term ? [{ dr: vert[0], dc: 0 }, { dr: 0, dc: dehors }, { dr: vert[1], dc: 0 }] : [{ dr: vert[0], dc: 0 }, { dr: vert[1], dc: 0 }];
    if (m.n === 1) slots.push({ dr: 0, dc: 1 });
    const ord = [...subs].sort((a, b) => (a.t === 'O' ? -1 : b.t === 'O' ? 1 : 0));
    // acide : =O vertical, –OH à l'extérieur
    const libres = [...slots], prises = [];
    ord.forEach(s => {
      let idx = 0;
      if (s.t === 'OH' && ord.some(u => u.t === 'O') && term) idx = libres.findIndex(x => x.dr === 0);
      if (idx < 0) idx = 0;
      prises.push({ s, slot: libres.splice(idx, 1)[0] });
    });
    pl.push({ p, k, prises, libres });
  }
  return pl;
}

function GrilleSvg({ nodes, liens, colW, rowH, aria, max = 480, surligne = null }) {
  const cols = nodes.map(n => n.c), rows = nodes.map(n => n.r);
  const c0 = Math.min(...cols), c1 = Math.max(...cols), r0 = Math.min(...rows), r1 = Math.max(...rows);
  const W = (c1 - c0 + 1) * colW + 16, H = (r1 - r0 + 1) * rowH + 12;
  const X = c => 8 + (c - c0 + 0.5) * colW, Y = r => 6 + (r - r0 + 0.5) * rowH, f = 19;
  const half = n => Math.max(9, largeur(n.l, f) / 2 + 3);
  const zone = surligne ? nodes.filter(n => surligne(n)) : [];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...stl(Math.min(max, W * 1.25)) }} role="img" aria-label={aria}>
      {zone.length > 0 && (() => { const xs = zone.map(n => X(n.c)), ys = zone.map(n => Y(n.r)); const x1 = Math.min(...xs) - 22, x2 = Math.max(...xs) + 22, y1 = Math.min(...ys) - 18, y2 = Math.max(...ys) + 18;
        return <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="12" fill="#fff7ed" stroke={COUL.orange} strokeWidth="2" strokeDasharray="6 4" />; })()}
      {liens.map(([a, b, o], i) => {
        const A = nodes[a], B = nodes[b], x1 = X(A.c), y1 = Y(A.r), x2 = X(B.c), y2 = Y(B.r), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        const ra = A.r === B.r ? half(A) : 12, rb = A.r === B.r ? half(B) : 12, nx = -uy, ny = ux;
        return (o === 2 ? [-3, 3] : [0]).map((dd, t) => <line key={`${i}${t}`} x1={x1 + ux * ra + nx * dd} y1={y1 + uy * ra + ny * dd} x2={x2 - ux * rb + nx * dd} y2={y2 - uy * rb + ny * dd} stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />);
      })}
      {nodes.map((n, i) => <text key={i} x={X(n.c)} y={Y(n.r) + f * 0.36} textAnchor="middle" fontSize={f} fontWeight="700" fill={couleurEl(n.l)}>{n.l}</text>)}
    </svg>);
}

/** Formule développée : toutes les liaisons, tous les atomes. */
export function Developpee({ m, aria, max = 480, surligneGroupe = false }) {
  const nodes = [], liens = [], add = (c, r, l, g = false) => { nodes.push({ c, r, l, g }); return nodes.length - 1; };
  const pl = placer(m), ic = [];
  pl.forEach(({ k }) => ic.push(add(2 * k, 0, 'C')));
  for (let k = 0; k + 1 < m.n; k++) liens.push([ic[k], ic[k + 1], 1]);
  pl.forEach(({ k, p, prises, libres }) => {
    const c = 2 * k;
    prises.forEach(({ s, slot }) => {
      const cc = c + slot.dc, rr = slot.dr, g = s.t !== 'CH3';
      if (s.t === 'CH3') { const j = add(cc, rr, 'C'); liens.push([ic[k], j, 1]); [[cc - 1, rr], [cc + 1, rr], [cc, rr + Math.sign(rr)]].forEach(([a, b]) => liens.push([j, add(a, b, 'H'), 1])); }
      else if (s.t === 'O') { const j = add(cc, rr, 'O', g); liens.push([ic[k], j, 2]); }
      else if (s.t === 'OH') { const j = add(cc, rr, 'O', g); liens.push([ic[k], j, 1]); const h = rr === 0 ? add(cc + slot.dc, 0, 'H', g) : add(cc, rr + Math.sign(rr), 'H', g); liens.push([j, h, 1]); }
      else if (s.t === 'NH2') { const j = add(cc, rr, 'N', g); liens.push([ic[k], j, 1]); const hs = rr === 0 ? [[cc + slot.dc, 0], [cc, -1]] : [[cc - 1, rr], [cc + 1, rr]]; hs.forEach(([a, b]) => liens.push([j, add(a, b, 'H', g), 1])); }
    });
    // Autant de H que le carbone en porte réellement (une double liaison C=O occupe un emplacement mais compte pour deux liaisons).
    libres.slice(0, O.hydrogenes(m, p)).forEach(slot => liens.push([ic[k], add(c + slot.dc, slot.dr, 'H'), 1]));
  });
  return <GrilleSvg nodes={nodes} liens={liens} colW={30} rowH={40} max={max} aria={aria || `Formule développée : ${O.semiLigne(m)}`} surligne={surligneGroupe ? n => n.g : null} />;
}

/** Formule semi-développée : liaisons C–H non dessinées. */
export function SemiDev({ m, aria, max = 480, surligneGroupe = false }) {
  const nodes = [], liens = [], add = (c, r, l, g = false) => { nodes.push({ c, r, l, g }); return nodes.length - 1; };
  const pl = placer(m), ic = [];
  const hx = h => (h === 0 ? 'C' : h === 1 ? 'CH' : `CH${O.indice(h)}`);
  pl.forEach(({ k, p }) => ic.push(add(2 * k, 0, hx(O.hydrogenes(m, p)))));
  for (let k = 0; k + 1 < m.n; k++) liens.push([ic[k], ic[k + 1], 1]);
  pl.forEach(({ k, prises }) => prises.forEach(({ s, slot }) => {
    const cc = 2 * k + slot.dc, rr = slot.dr, g = s.t !== 'CH3';
    const l = s.t === 'CH3' ? 'CH₃' : s.t === 'O' ? 'O' : s.t === 'NH2' ? (slot.dc < 0 ? 'H₂N' : 'NH₂') : (slot.dc < 0 ? 'HO' : 'OH');
    liens.push([ic[k], add(cc, rr, l, g), s.t === 'O' ? 2 : 1]);
  }));
  return <GrilleSvg nodes={nodes} liens={liens} colW={34} rowH={44} max={max} aria={aria || `Formule semi-développée : ${O.semiLigne(m)}`} surligne={surligneGroupe ? n => n.g : null} />;
}

/** Formule topologique : chaîne en zigzag, un sommet par carbone, atomes autres que C écrits. */
export function Topo({ m, aria, max = 420, L = 40, surligneGroupe = false, numeros = false }) {
  const c30 = Math.cos(30 * RAD) * L, pts = Array.from({ length: m.n }, (_, k) => [k * c30, k % 2 ? -L / 2 : 0]);
  const segs = [], labs = [];
  for (let k = 0; k + 1 < m.n; k++) segs.push({ a: pts[k], b: pts[k + 1], o: 1 });
  for (let p = 1; p <= m.n; p++) {
    const k = p - 1, subs = m.subs.filter(s => s.pos === p), [x, y] = pts[k], haut = k % 2 === 1;
    let dirs;
    if (m.n === 1) dirs = [0, 120, 240];
    else if (k === 0) dirs = [m.n > 1 ? 150 : 180, 270, 30];
    else if (k === m.n - 1) dirs = haut ? [30, 90, 270] : [330, 270, 90];
    else dirs = subs.length > 1 ? (haut ? [50, 130] : [230, 310]) : [haut ? 90 : 270];
    if (m.n > 1 && (k === 0 || k === m.n - 1)) {
      // Carbone terminal trigonal : le 1er groupe prolonge le zigzag (à 120° de la liaison C–C, le carbone reste un sommet visible), le 2e à 120° des deux autres.
      const nb = k === 0 ? pts[1] : pts[k - 1], angC = Math.atan2(-(nb[1] - y), nb[0] - x) / RAD;
      const v = k === 0 ? -1 : m.n, vx = v * c30, vy = (((v % 2) + 2) % 2) ? -L / 2 : 0;
      const zig = Math.atan2(-(vy - y), vx - x) / RAD;
      const ecart = d => Math.abs((((d % 360) + 540) % 360) - 180);
      const autre = ecart(zig - (angC - 120)) < 1 ? angC + 120 : angC - 120;
      dirs = [zig, autre];
    }
    const ord = [...subs].sort((a, b) => (a.t === 'O' ? -1 : b.t === 'O' ? 1 : 0));
    ord.forEach((s, i) => {
      const a = dirs[Math.min(i, dirs.length - 1)], ex = x + Math.cos(a * RAD) * L, ey = y - Math.sin(a * RAD) * L, g = s.t !== 'CH3';
      if (s.t === 'CH3') segs.push({ a: [x, y], b: [ex, ey], o: 1 });
      else { const l = s.t === 'O' ? 'O' : s.t === 'NH2' ? (Math.cos(a * RAD) < -0.3 ? 'H₂N' : 'NH₂') : (Math.cos(a * RAD) < -0.3 ? 'HO' : 'OH'); segs.push({ a: [x, y], b: [ex, ey], o: s.t === 'O' ? 2 : 1, lab: true, g }); labs.push({ x: ex, y: ey, l, g }); }
    });
  }
  const all = [...pts, ...labs.map(l => [l.x, l.y])], xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(...xs) - 26, y0 = Math.min(...ys) - 22, W = Math.max(...xs) - x0 + 26, H = Math.max(...ys) - y0 + (numeros ? 34 : 22);
  const f = 18;
  return (
    <svg viewBox={`${x0} ${y0} ${W} ${H}`} style={stl(Math.min(max, W * 1.6))} role="img" aria-label={aria || `Formule topologique de ${m.nom}`}>
      {surligneGroupe && labs.filter(l => l.g).map((l, i) => <circle key={`z${i}`} cx={l.x} cy={l.y} r="18" fill="#fff7ed" stroke={COUL.orange} strokeWidth="2" strokeDasharray="5 4" />)}
      {segs.map((s, i) => { const [x1, y1] = s.a, [x2, y2] = s.b, d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, r2 = s.lab ? 12 : 0, nx = -uy, ny = ux;
        return (s.o === 2 ? [-3.2, 3.2] : [0]).map((dd, t) => <line key={`${i}${t}`} x1={x1 + nx * dd} y1={y1 + ny * dd} x2={x2 - ux * r2 + nx * dd} y2={y2 - uy * r2 + ny * dd} stroke={COUL.txt} strokeWidth="2.6" strokeLinecap="round" />); })}
      {labs.map((l, i) => <text key={i} x={l.x} y={l.y + f * 0.36} textAnchor="middle" fontSize={f} fontWeight="700" fill={couleurEl(l.l)}>{l.l}</text>)}
      {numeros && pts.map(([x, y], k) => <text key={`n${k}`} x={x} y={y + (k % 2 ? -10 : 22)} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={COUL.txt2}>{k + 1}</text>)}
    </svg>);
}

// ---------- conformations du chloroéthane ----------
/** Représentation de Cram des deux carbones (axe C–C dans le plan), pour une rotation φ du carbone de droite. */
export function Conformation({ phi, label, energie = true, legende = true, fz = 1 }) {
  const c = O.conformation(phi), S = 62, ox = 180, oy = 118;
  const pr = p => [ox + (p[0] + 0.55 * p[2]) * S * 1.15, oy - (p[1] - 0.12 * p[2]) * S];   // projection oblique : la profondeur décale vers la droite
  const liaison = (a, b, z, k) => {
    const [x1, y1] = pr(a), [x2, y2] = pr(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, nx = -uy, ny = ux, sx = x1 + ux * 11, sy = y1 + uy * 11, ex = x2 - ux * 11, ey = y2 - uy * 11;
    if (z > 0.35) return <polygon key={k} points={`${sx},${sy} ${ex + nx * 6.5},${ey + ny * 6.5} ${ex - nx * 6.5},${ey - ny * 6.5}`} fill={COUL.txt} />;
    if (z < -0.35) return <g key={k}>{[0, 1, 2, 3, 4, 5].map(t => { const f2 = (t + 0.5) / 6, w = 1 + 5.5 * f2, px = sx + (ex - sx) * f2, py = sy + (ey - sy) * f2; return <line key={t} x1={px + nx * w} y1={py + ny * w} x2={px - nx * w} y2={py - ny * w} stroke={COUL.txt} strokeWidth="2.2" />; })}</g>;
    return <line key={k} x1={sx} y1={sy} x2={ex} y2={ey} stroke={COUL.txt} strokeWidth="2.6" strokeLinecap="round" />;
  };
  const groupes = [...c.gauche.map(g => ({ ...g, C: c.C1 })), ...c.droite.map(g => ({ ...g, C: c.C2 }))].sort((a, b) => a.p[2] - b.p[2]);
  const E = O.energieRel(phi), type = O.typeConformation(phi);
  const W = 480, gx = 340, gw = 120, gy = 54, gh = 110;
  return (
    <svg viewBox={`0 ${energie ? -24 : 0} ${energie ? W : 330} ${energie ? 258 : 230}`} style={stl(energie ? 480 : 330)} role="img" aria-label={label || `Chloroéthane en représentation de Cram, rotation de ${Math.round(phi)}° autour de la liaison C–C : conformation ${type}.`}>
      {liaison(c.C1, c.C2, 0, 'cc')}
      {groupes.map((g, i) => liaison(g.C, g.p, g.p[2], `g${i}`))}
      {groupes.map((g, i) => { const [x, y] = pr(g.p); return <text key={`t${i}`} x={x} y={y + 7} textAnchor="middle" fontSize={(g.s === 'Cl' ? 19 : 18) * fz} fontWeight="800" fill={g.s === 'Cl' ? COUL.vert : COUL.txt} opacity={g.p[2] < -0.35 ? 0.75 : 1}>{g.s}</text>; })}
      {[c.C1, c.C2].map((p, i) => { const [x, y] = pr(p); return <text key={`c${i}`} x={x} y={y + 7} textAnchor="middle" fontSize={20 * fz} fontWeight="800" fill={COUL.txt}>C</text>; })}
      {legende && <T x={180} y={222} s={14} c={type === 'décalée' ? COUL.vert : type === 'éclipsée' ? COUL.rouge : COUL.txt2}>conformation {type}</T>}
      {energie && <g>
        <T x={gx + gw / 2} y={36} s={15} c={COUL.txt2} w={600}>énergie</T>
        <rect x={gx} y={gy} width={gw} height={gh} fill="#f8fafc" stroke="#cbd5e1" />
        <polyline points={Array.from({ length: 73 }, (_, i) => `${gx + i * gw / 72},${gy + gh - O.energieRel(i * 5) * (gh - 10) - 4}`).join(' ')} fill="none" stroke={COUL.bleu} strokeWidth="2" />
        <circle cx={gx + ((phi % 360 + 360) % 360) / 360 * gw} cy={gy + gh - E * (gh - 10) - 4} r="6" fill={COUL.orange} />
        <T x={gx} y={gy + gh + 20} s={15} c={COUL.txt2} w={600} a="start">0°</T><T x={gx + gw} y={gy + gh + 20} s={15} c={COUL.txt2} w={600} a="end">360°</T>
        <T x={gx + gw / 2} y={gy + gh + 40} s={15} c={COUL.txt2} w={600}>rotation</T>
      </g>}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteEcritures() {
  const m = O.mol('pentan2ol');
  return (
    <svg viewBox="0 0 300 232" style={cs} role="img" aria-label="Trois écritures du pentan-2-ol : formule brute C₅H₁₂O, formule semi-développée CH₃–CH(OH)–CH₂–CH₂–CH₃ et formule topologique en zigzag, un sommet par carbone, OH écrit.">
      <T x={150} y={20} s={14}>une molécule, trois écritures</T>
      <T x={12} y={50} s={13} c={COUL.txt2} a="start" w={600}>brute</T><T x={110} y={50} s={15} a="start">C₅H₁₂O</T>
      <T x={12} y={86} s={13} c={COUL.txt2} a="start" w={600}>semi-dév.</T><T x={110} y={86} s={13.5} a="start">{O.semiLigne(m)}</T>
      <T x={12} y={140} s={13} c={COUL.txt2} a="start" w={600}>topologique</T>
      <g transform="translate(118 128) scale(0.9)">{[[0, 22], [33, 6], [66, 22], [99, 6], [132, 22]].map(([x, y], i, a) => i < a.length - 1 && <line key={i} x1={x} y1={y} x2={a[i + 1][0]} y2={a[i + 1][1]} stroke={COUL.txt} strokeWidth="2.6" strokeLinecap="round" />)}
        <line x1="33" y1="6" x2="33" y2="-22" stroke={COUL.txt} strokeWidth="2.6" /><text x="33" y="-28" textAnchor="middle" fontSize="17" fontWeight="700" fill={COUL.O}>OH</text></g>
      <rect x="10" y="168" width="280" height="54" rx="9" fill="#f8fafc" stroke="#cbd5e1" />
      <T x={150} y={190} s={12.5} c={COUL.txt} w={600}>topologique : un sommet = un C ;</T>
      <T x={150} y={209} s={12.5} c={COUL.txt} w={600}>les H des carbones ne sont pas écrits</T>
    </svg>);
}
export function CarteFamilles() {
  const L = [['alcool', '–OH', '-ol'], ['aldéhyde', '–CHO', '-al'], ['cétone', 'C=O interne', '-one'], ['acide carboxylique', '–COOH', '-oïque'], ['amine', '–NH₂', '-amine']];
  return (
    <svg viewBox="0 0 300 226" style={cs} role="img" aria-label="Familles et suffixes : alcool –OH (-ol), aldéhyde –CHO (-al), cétone C=O interne (-one), acide carboxylique –COOH (acide …-oïque), amine –NH₂ (-amine).">
      <T x={150} y={20} s={14}>groupe caractéristique → famille</T>
      {L.map(([f, g, s], i) => { const y = 38 + i * 37; return <g key={f}><rect x="6" y={y} width="288" height="32" rx="7" fill={i % 2 ? '#f8fafc' : '#fff'} stroke="#cbd5e1" />
        <T x={14} y={y + 21} s={13} c={COUL.orange} a="start">{g}</T><T x={106} y={y + 21} s={13} a="start">{f}</T>
        <T x={288} y={y + 21} s={11.5} c={COUL.txt2} a="end" w={600}>{s}</T></g>; })}
    </svg>);
}
export function CarteIsomeres() {
  return (
    <svg viewBox="0 0 300 226" style={cs} role="img" aria-label="Isomères : même formule brute, formules développées différentes. Isomères de chaîne : squelette différent. Isomères de position : le groupe change de place. Isomères de fonction : familles différentes.">
      <T x={150} y={20} s={14}>même formule brute, structures différentes</T>
      {[['chaîne', 'squelette carboné différent', 'butanal / 2-méthylpropanal', COUL.bleu], ['position', 'groupe à une autre place', 'pentan-2-one / pentan-3-one', '#0e7490'], ['fonction', 'familles différentes', 'butanal / butanone', COUL.orange]].map(([a, b, c, col], i) => { const y = 34 + i * 63;
        return <g key={a}><rect x="6" y={y} width="288" height="60" rx="9" fill="#fff" stroke={col} strokeWidth="1.5" /><T x={16} y={y + 18} s={13.5} c={col} a="start">isomères de {a}</T>
          <T x={16} y={y + 35} s={12} c={COUL.txt2} a="start" w={600}>{b}</T><T x={16} y={y + 52} s={12} c={COUL.txt} a="start" w={600}>ex. : {c}</T></g>; })}
    </svg>);
}
export function CarteConformations() {
  return (
    <svg viewBox="0 0 300 230" style={cs} role="img" aria-label="Conformations : par rotation autour d’une liaison simple, sans rupture de liaison, la molécule prend des formes différentes ; la conformation décalée est la plus stable, l’éclipsée la moins stable.">
      <T x={150} y={20} s={14}>rotation autour d’une liaison simple</T>
      <g transform="translate(-6 18) scale(0.47)"><Conformation phi={0} energie={false} legende={false} label="" fz={1.35} /></g>
      <g transform="translate(146 18) scale(0.47)"><Conformation phi={60} energie={false} legende={false} label="" fz={1.35} /></g>
      <T x={70} y={140} s={13} c={COUL.rouge}>éclipsée</T><T x={226} y={140} s={13} c={COUL.vert}>décalée</T>
      <rect x="10" y="150" width="280" height="70" rx="10" fill="#f0fdf4" stroke={COUL.vert} strokeWidth="1.5" />
      <T x={150} y={174} s={13.5} c={COUL.vert}>décalée : la plus stable</T>
      <T x={150} y={196} s={12.5} c={COUL.txt} w={600}>même molécule, aucune liaison rompue</T>
    </svg>);
}
export function CarteEnantiomeres() {
  const m = C.parId('lactique'), c = m.centres[0], aff = C.affDepuis(m, c, { A: 'CH₃', B: 'COOH', W: 'OH', D: 'H' });
  return (
    <div style={{ background: '#fff', borderRadius: 10, padding: 6, maxWidth: '100%', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: 14, color: COUL.txt }}>C* : quatre groupes différents</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, alignItems: 'end', borderBottom: '1px solid #e2e8f0' }}>
        <CramC mol={m} affs={[aff]} ariaLabel="Acide lactique en représentation de Cram" />
        <div style={{ borderLeft: `2px dashed ${COUL.bleu}` }}><CramC mol={m} affs={[aff]} miroir ariaLabel="Son image dans un miroir" /></div>
      </div>
      <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 700, color: COUL.orange, marginTop: 4 }}>images non superposables : deux énantiomères</div>
    </div>);
}
