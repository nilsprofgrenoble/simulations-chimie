/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 423 « Dissoudre : solvants et solubilité » (première STL, PCM).
import * as D from "./dis1Modele";

const RAD = Math.PI / 180;
export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#6d28d9', eau: '#e0f2fe', huile: '#fef9c3' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;

// molécule d'eau : O (rouge) et deux H ; ang = direction (degrés) du côté O (0 = droite)
export const Eau = ({ x, y, ang = 0, k = 1 }) => {
  const r = 9 * k, oX = x, oY = y;
  const h = s => [oX + Math.cos((ang + 180 + s * 52) * RAD) * r * 1.25, oY - Math.sin((ang + 180 + s * 52) * RAD) * r * 1.25];
  const [h1x, h1y] = h(1), [h2x, h2y] = h(-1);
  return <g><circle cx={h1x} cy={h1y} r={5 * k} fill="#f8fafc" stroke="#64748b" strokeWidth="1" /><circle cx={h2x} cy={h2y} r={5 * k} fill="#f8fafc" stroke="#64748b" strokeWidth="1" /><circle cx={oX} cy={oY} r={7.5 * k} fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" /></g>;
};
// molécule de saccharose stylisée : un cycle à six sommets et un cycle à cinq sommets reliés par un O, groupes –OH
const poly = (x, y, n, r, a0) => Array.from({ length: n }, (_, k) => `${x + r * Math.cos((a0 + k * 360 / n) * RAD)},${y - r * Math.sin((a0 + k * 360 / n) * RAD)}`).join(' ');
const Sucre = ({ x, y }) => <g>
  <polygon points={poly(x - 17, y, 6, 12, 30)} fill="#dcfce7" stroke={COUL.vert} strokeWidth="2" /><polygon points={poly(x + 17, y, 5, 10.5, 90)} fill="#dcfce7" stroke={COUL.vert} strokeWidth="2" />
  <line x1={x - 6.6} y1={y - 6} x2={x + 7} y2={y - 3} stroke={COUL.vert} strokeWidth="2" />
  {[[x - 29, y - 13], [x - 29, y + 13], [x - 17, y + 19], [x + 28, y - 11], [x + 26, y + 15]].map(([a, c], k) => <circle key={k} cx={a} cy={c} r="3.2" fill="#ef4444" />)}
</g>;
const Ion = ({ x, y, t, ch, r = 15 }) => <g><circle cx={x} cy={y} r={r} fill={ch > 0 ? '#c7d2fe' : '#fde68a'} stroke="#475569" strokeWidth="1.3" /><text x={x} y={y + 5} textAnchor="middle" fontSize={t.length > 3 ? 13 : 14} fontWeight="800" fill={COUL.txt}>{t}</text></g>;

// petit générateur pseudo-aléatoire reproductible
const pseudo = graine => { let s = graine; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };

/** Bécher : dissolution (ions ou molécules dispersés, entourés de solvant) ou cristal intact au fond. */
export function Dissolution({ soluteId = 'kcl', solvantId = 'eau', hydrat = true, legende = true, label, t = 1 }) {
  const s = D.solute(soluteId), sv = D.solvant(solvantId), ok = D.sedissout(s, sv), R = pseudo(7);
  const W = 480, x0 = 110, x1 = 370, y0 = 40, y1 = 250, els = [];
  // positions des entités dissoutes
  if (ok) {
    // ordre de départ : cations et anions alternés (au prorata de la formule), pas tous les cations d'abord
    const ents = s.ionique ? s.ions.flatMap(([t, k, ch]) => Array.from({ length: k * 2 }, (_, j) => ({ t, ch, cle: (j + 0.5) / (k * 2) })))
      .sort((a, b) => a.cle - b.cle || b.ch - a.ch) : Array.from({ length: 4 }, () => ({ t: 'S', ch: 0 }));
    const pos = [[160, 100], [300, 90], [230, 160], [150, 205], [320, 200], [240, 85], [200, 125], [290, 150]];
    // animation (t de 0 à 1) : chaque entité quitte à son tour le solide au fond du bécher, puis les molécules d'eau viennent l'entourer
    // cristal de départ : réseau en damier, cations et anions alternés (2 rangées au fond du bécher)
    const nE = Math.min(8, ents.length), cols = nE <= 4 ? 2 : 4, slots = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) slots.push([c, r]);
    const pairs = slots.filter(([c, r]) => (c + r) % 2 === 0), impairs = slots.filter(([c, r]) => (c + r) % 2 === 1);
    const place = ents.slice(0, nE).map(e => (e.ch >= 0 ? (pairs.length ? pairs.shift() : impairs.shift()) : (impairs.length ? impairs.shift() : pairs.shift())));
    const x0c = 240 - (cols - 1) * 15;
    const cristal = (i, e) => (e.ch === 0 ? [168 + i * 48, 228] : [x0c + place[i][0] * 30, 228 - place[i][1] * 30]);
    const lisse = u => u * u * (3 - 2 * u);
    ents.slice(0, 8).forEach((e, i) => {
      const p = Math.max(0, Math.min(1, (t - i * 0.08) / 0.3)), q = lisse(p), [cx, cy] = cristal(i, e), [fx, fy] = pos[i];
      const x = cx + (fx - cx) * q, y = cy + (fy - cy) * q;
      const hy = Math.max(0, Math.min(1, (p - 0.45) / 0.55));   // apparition progressive de la couche d'eau
      if (hydrat && sv.id === 'eau' && hy > 0) [0, 90, 180, 270].forEach((a, j) => { const d = (e.t.length > 3 ? 34 : e.ch === 0 ? 44 : 31) * (1 + 1.2 * (1 - hy)), ex = x + Math.cos((a + 20 * i) * RAD) * d, ey = y - Math.sin((a + 20 * i) * RAD) * d;
        const dir = Math.atan2(-(y - ey), x - ex) / RAD; els.push(<g key={`w${i}${j}`} opacity={hy}><Eau x={ex} y={ey} ang={e.ch > 0 ? dir : e.ch < 0 ? dir + 128 : dir + 180 * (j % 2)} k={0.95} /></g>); });
      els.push(e.ch === 0 ? <Sucre key={`e${i}`} x={x} y={y} /> : <Ion key={`e${i}`} x={x} y={y} t={e.t} ch={e.ch} r={e.t.length > 3 ? 18 : 14} />);
    });
  } else {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const cx = 182 + j * 19 + (i % 2) * 9, cy = 238 - i * 16; const sIo = s.ionique ? (i + j) % 2 === 0 : true;
      els.push(<circle key={`c${i}${j}`} cx={cx} cy={cy} r="8.5" fill={s.ionique ? (sIo ? '#c7d2fe' : '#fde68a') : '#bbf7d0'} stroke="#475569" strokeWidth="1" />); }
    for (let k = 0; k < 6; k++) { const x = 135 + R() * 210, y = 70 + R() * 90; els.push(<path key={`h${k}`} d={`M ${x} ${y} l 9 -6 l 9 6 l 9 -6 l 9 6`} fill="none" stroke="#a16207" strokeWidth="2.2" strokeLinecap="round" />); }
  }
  return (
    <svg viewBox={`0 -10 ${W} 300`} style={stl(480)} role="img" aria-label={label || (ok ? `${s.nom} dans ${sv.nom} : le solide se disperse ; ${s.ionique ? 'les ions sont séparés et entourés de molécules d’eau, oxygène tourné vers les cations et hydrogènes vers les anions' : 'les molécules restent entières, entourées de solvant'}.` : `${s.nom} dans ${sv.nom} : le solide ne se dissout pas et reste au fond.`)}>
      <rect x={x0 + 3} y={y0 + 18} width={x1 - x0 - 6} height={y1 - y0 - 20} rx="6" fill={sv.id === 'eau' ? COUL.eau : COUL.huile} />
      {els}
      <path d={`M ${x0} ${y0} L ${x0} ${y1} Q ${x0} ${y1 + 12} ${x0 + 12} ${y1 + 12} L ${x1 - 12} ${y1 + 12} Q ${x1} ${y1 + 12} ${x1} ${y1} L ${x1} ${y0}`} fill="none" stroke="#64748b" strokeWidth="3" />
      <T x={240} y={8} s={15}>{s.f} · solvant : {sv.nom}</T>
      <T x={240} y={284} s={14} c={ok ? COUL.vert : COUL.rouge}>{ok && t < 1 ? 'dissolution en cours…' : ok ? (s.ionique ? 'dissous : ions dispersés et solvatés' : 'dissous : molécules entières dispersées') : 'non dissous : le solide reste au fond'}</T>
      {ok && s.ionique && hydrat && legende && sv.id === 'eau' && <g><T x={420} y={110} s={12.5} c={COUL.txt2} w={600}>O (δ−) vers</T><T x={420} y={126} s={12.5} c={COUL.txt2} w={600}>les cations</T><T x={420} y={170} s={12.5} c={COUL.txt2} w={600}>H (δ+) vers</T><T x={420} y={186} s={12.5} c={COUL.txt2} w={600}>les anions</T></g>}
    </svg>);
}

/** Courbe de solubilité du nitrate de potassium et point de fonctionnement. */
export function CourbeKNO3({ T: Tc = 20, m = null, VmL = 100, label }) {
  const W = 480, x0 = 62, x1 = 450, y0 = 30, y1 = 230, X = t => x0 + t / 80 * (x1 - x0), Y = s => y1 - s / 180 * (y1 - y0);
  const pts = Array.from({ length: 81 }, (_, t) => `${X(t)},${Y(D.sKNO3(t))}`).join(' ');
  const mm = m == null ? null : m * 100 / VmL;
  return (
    <svg viewBox={`0 0 ${W} 276`} style={stl(480)} role="img" aria-label={label || `Solubilité du nitrate de potassium en grammes pour 100 mL d’eau en fonction de la température, de 13 g à 0 °C à 169 g à 80 °C ; à ${Tc} °C : ${D.nbf(D.sKNO3(Tc), 1)} g.`}>
      {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180].map(s => <g key={s}><line x1={x0} x2={x1} y1={Y(s)} y2={Y(s)} stroke={s % 40 ? '#f1f5f9' : '#e2e8f0'} />{s % 40 === 0 && <text x={x0 - 8} y={Y(s) + 5} textAnchor="end" fontSize="14" fill={COUL.txt2}>{s}</text>}</g>)}
      {[0, 20, 40, 60, 80].map(t => <g key={t}><line x1={X(t)} x2={X(t)} y1={y0} y2={y1} stroke="#f1f5f9" /><text x={X(t)} y={y1 + 20} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{t}</text></g>)}
      <polygon points={`${pts} ${X(80)},${Y(0)} ${X(0)},${Y(0)}`} fill="#e0f2fe" opacity="0.6" />
      <polyline points={pts} fill="none" stroke={COUL.bleu} strokeWidth="3" />
      <T x={x0 + 8} y={y0 + 16} s={13.5} c={COUL.rouge} a="start">au-dessus de la courbe : saturée (dépôt)</T>
      <T x={x1 - 6} y={y1 - 10} s={13.5} c={COUL.bleu} a="end">en dessous : tout dissous</T>
      <text x={14} y={(y0 + y1) / 2} fontSize="13.5" fill={COUL.txt2} textAnchor="middle" transform={`rotate(-90 14 ${(y0 + y1) / 2})`}>s (g pour 100 mL d’eau)</text>
      <text x={(x0 + x1) / 2} y={270} fontSize="13.5" fill={COUL.txt2} textAnchor="middle">température (°C)</text>
      <line x1={X(Tc)} x2={X(Tc)} y1={y0} y2={y1} stroke={COUL.orange} strokeWidth="1.5" strokeDasharray="5 4" />
      <circle cx={X(Tc)} cy={Y(D.sKNO3(Tc))} r="6" fill={COUL.orange} />
      {mm != null && mm <= 180 && <g><rect x={X(Tc) - 6} y={Y(mm) - 6} width="12" height="12" fill={mm > D.sKNO3(Tc) ? COUL.rouge : COUL.vert} transform={`rotate(45 ${X(Tc)} ${Y(mm)})`} /></g>}
    </svg>);
}

/** Bécher de nitrate de potassium : solution et éventuel dépôt au fond. */
export function BecherKNO3({ m, VmL = 100, T: Tc = 20, voir = 'tout', titres = true, label }) {
  // voir : 'tout' (dépôt et masse), 'depot' (dépôt sans la masse), 'rien' (état caché : question en cours)
  const e0 = D.etat(m, VmL, Tc), e = voir === 'rien' ? { ...e0, depot: 0 } : e0, h = Math.min(60, e.depot / Math.max(1, m) * 60 + (e.depot > 0 ? 6 : 0));
  return (
    <svg viewBox="0 -10 300 250" style={stl(300)} role="img" aria-label={label || `${m} g de nitrate de potassium dans ${VmL} mL d’eau à ${Tc} °C${voir === 'rien' ? '' : ` : ${e.depot > 0 ? (voir === 'tout' ? `solution saturée, ${D.nbf(e.depot, 1)} g de solide au fond` : 'solution saturée, du solide reste au fond') : 'tout est dissous'}`}.`}>
      <rect x="63" y="60" width="174" height="140" rx="6" fill={COUL.eau} />
      {e.depot > 0 && <path d={`M 66 ${200 - h} Q 150 ${200 - h - 10} 234 ${200 - h} L 234 198 L 66 198 Z`} fill="#f8fafc" stroke="#94a3b8" />}
      {e.depot > 0 && Array.from({ length: 14 }, (_, i) => <rect key={i} x={74 + i * 11.5} y={200 - h + 6 + (i % 3) * 5} width="7" height="7" fill="#cbd5e1" transform={`rotate(${(i * 37) % 90} ${77 + i * 11.5} ${203 - h + (i % 3) * 5})`} />)}
      <path d="M 60 40 L 60 200 Q 60 212 72 212 L 228 212 Q 240 212 240 200 L 240 40" fill="none" stroke="#64748b" strokeWidth="3" />
      <rect x="250" y="50" width="12" height="150" rx="6" fill="#fff" stroke="#64748b" /><rect x="253" y={200 - Tc * 1.7} width="6" height={Tc * 1.7} fill="#ef4444" /><circle cx="256" cy="204" r="9" fill="#ef4444" />
      {titres && <T x={150} y={8} s={15}>{m} g dans {VmL} mL à {Tc} °C</T>}
      {titres && <T x={150} y={234} s={14} c={voir === 'rien' ? COUL.txt2 : e.depot > 0 ? COUL.rouge : COUL.vert}>{voir === 'rien' ? 'après agitation : que reste-t-il ?' : e.depot > 0 ? (voir === 'tout' ? `saturée : ${D.nbf(e.depot, 1)} g au fond` : 'saturée : du solide reste au fond') : 'non saturée : tout est dissous'}</T>}
    </svg>);
}

/** Solubilité de l'acide salicylique en fonction du pH (échelle logarithmique). */
export function CourbePH({ pH = 2, label }) {
  const W = 480, x0 = 62, x1 = 450, y0 = 34, y1 = 220, X = p => x0 + p / 8 * (x1 - x0), Y = s => y1 - Math.log10(s) / 3 * (y1 - y0);
  const pts = Array.from({ length: 81 }, (_, i) => `${X(i / 10)},${Y(D.sSali(i / 10))}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} 272`} style={stl(480)} role="img" aria-label={label || `Solubilité de l’acide salicylique en fonction du pH : environ 2 g/L tant que le pH est inférieur au pKa (3,0), puis elle augmente fortement quand la forme ion salicylate prédomine ; à pH ${D.nbf(pH, 1)} : ${D.nbf(D.sSali(pH), 1)} g/L.`}>
      <rect x={x0} y={y0} width={X(D.SALI.pKa) - x0} height={y1 - y0} fill="#fef3c7" opacity="0.6" /><rect x={X(D.SALI.pKa)} y={y0} width={x1 - X(D.SALI.pKa)} height={y1 - y0} fill="#dbeafe" opacity="0.6" />
      <T x={(x0 + X(D.SALI.pKa)) / 2} y={y0 + 18} s={14} c={COUL.orange}>forme acide</T><T x={(X(D.SALI.pKa) + x1) / 2} y={y0 + 18} s={14} c={COUL.bleu}>ion salicylate (chargé)</T>
      {[1, 10, 100].map(s => <g key={s}><line x1={x0} x2={x1} y1={Y(s)} y2={Y(s)} stroke="#e2e8f0" /><text x={x0 - 8} y={Y(s) + 5} textAnchor="end" fontSize="14" fill={COUL.txt2}>{s}</text></g>)}
      {[0, 2, 4, 6, 8].map(p => <text key={p} x={X(p)} y={y1 + 20} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{p}</text>)}
      <polyline points={pts} fill="none" stroke={COUL.violet} strokeWidth="3" />
      <line x1={X(pH)} x2={X(pH)} y1={y0} y2={y1} stroke={COUL.orange} strokeWidth="1.5" strokeDasharray="5 4" /><circle cx={X(pH)} cy={Y(D.sSali(pH))} r="6" fill={COUL.orange} />
      <text x={14} y={(y0 + y1) / 2} fontSize="13.5" fill={COUL.txt2} textAnchor="middle" transform={`rotate(-90 14 ${(y0 + y1) / 2})`}>s (g/L, échelle log)</text>
      <text x={(x0 + x1) / 2} y={262} fontSize="13.5" fill={COUL.txt2} textAnchor="middle">pH (pKa = 3,0)</text>
    </svg>);
}

/** Une molécule amphiphile : longue chaîne hydrophobe et tête ionique hydrophile. */
export function Amphiphile({ label, legendes = true }) {
  // ion laurate CH₃(CH₂)₁₀COO⁻ : 11 sommets de chaîne + le carbone du carboxylate = 12 carbones
  const pts = Array.from({ length: 11 }, (_, i) => [60 + i * 24, i % 2 ? 110 : 124]), C = [324, 110];
  return (
    <svg viewBox="0 30 480 158" style={stl(480)} role="img" aria-label={label || 'Ion laurate, molécule amphiphile : une longue chaîne carbonée, partie hydrophobe (lipophile), et une tête carboxylate COO⁻, partie hydrophile (lipophobe).'}>
      {legendes && <><rect x="48" y="92" width="262" height="48" rx="14" fill="#fef9c3" stroke="#a16207" strokeDasharray="5 4" /><rect x="314" y="58" width="112" height="96" rx="14" fill="#dbeafe" stroke={COUL.bleu} strokeDasharray="5 4" /></>}
      <polyline points={[...pts, C].map(p => p.join(',')).join(' ')} fill="none" stroke={COUL.txt} strokeWidth="2.6" strokeLinejoin="round" />
      <line x1={C[0]} y1={C[1]} x2={C[0] + 12} y2={C[1] - 26} stroke={COUL.txt} strokeWidth="2.4" /><line x1={C[0] + 5} y1={C[1] + 2} x2={C[0] + 17} y2={C[1] - 24} stroke={COUL.txt} strokeWidth="2.4" />
      <line x1={C[0]} y1={C[1]} x2={C[0] + 26} y2={C[1] + 14} stroke={COUL.txt} strokeWidth="2.6" />
      <text x={C[0] + 12} y={C[1] - 30} fontSize="17" fontWeight="800" fill={COUL.rouge}>O</text><text x={C[0] + 30} y={C[1] + 26} fontSize="17" fontWeight="800" fill={COUL.rouge}>O⁻</text>
      {legendes && <><T x={180} y={170} s={19} c="#a16207">queue hydrophobe</T><T x={372} y={176} s={19} c={COUL.bleu}>tête hydrophile</T></>}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteSolvants() {
  const bande = (y, h, fond, bord, titre, noms) => <g><rect x="8" y={y} width="284" height={h} rx="10" fill={fond} stroke={bord} /><T x={18} y={y + 20} s={13} c={bord} a="start">{titre}</T><T x={20} y={y + 40} s={12.5} w={600} a="start">{noms}</T></g>;
  return (
    <svg viewBox="0 0 300 246" style={cs} role="img" aria-label="Solvants polaires : eau, éthanol ; peu polaires, non miscibles à l’eau : éthanoate d’éthyle, dichlorométhane ; apolaires : heptane, toluène. Un soluté se dissout bien dans un solvant qui lui ressemble : ionique ou très polaire dans l’eau, apolaire dans un solvant apolaire.">
      <T x={150} y={20} s={14}>qui se ressemble s’assemble</T>
      {bande(32, 52, '#e0f2fe', COUL.bleu, 'polaires', 'eau, éthanol')}
      {bande(90, 52, '#f1f5f9', '#475569', 'peu polaires (non miscibles à l’eau)', 'éthanoate d’éthyle, dichlorométhane')}
      {bande(148, 52, '#fef9c3', '#a16207', 'apolaires', 'heptane, toluène, cyclo-alcanes')}
      <T x={150} y={222} s={12.5} c={COUL.txt} w={600}>ionique ou très polaire → eau</T>
      <T x={150} y={240} s={12.5} c={COUL.txt} w={600}>apolaire → solvant apolaire</T>
    </svg>);
}
export function CarteDissolution() {
  return (
    <svg viewBox="0 0 300 220" style={cs} role="img" aria-label="Dissolution d’un solide ionique dans l’eau : dispersion des ions, puis solvatation : chaque ion s’entoure de molécules d’eau orientées. Équation : K₂SO₄(s) → 2 K⁺(aq) + SO₄²⁻(aq).">
      <T x={150} y={20} s={14}>dispersion puis solvatation</T>
      <Ion x={90} y={86} t="K⁺" ch={1} />{[0, 90, 180, 270].map(a => { const x = 90 + Math.cos(a * RAD) * 30, y = 86 - Math.sin(a * RAD) * 30; return <Eau key={a} x={x} y={y} ang={Math.atan2(-(86 - y), 90 - x) / RAD} k={0.85} />; })}
      <Ion x={210} y={86} t="Cl⁻" ch={-1} />{[45, 135, 225, 315].map(a => { const x = 210 + Math.cos(a * RAD) * 30, y = 86 - Math.sin(a * RAD) * 30; return <Eau key={a} x={x} y={y} ang={Math.atan2(-(86 - y), 210 - x) / RAD + 128} k={0.85} />; })}
      <T x={90} y={136} s={12} c={COUL.txt2} w={600}>O (δ−) vers le cation</T><T x={210} y={136} s={12} c={COUL.txt2} w={600}>H (δ+) vers l’anion</T>
      <rect x="8" y="150" width="284" height="60" rx="10" fill="#f0fdf4" stroke={COUL.vert} />
      <T x={150} y={174} s={13.5} c={COUL.vert}>K₂SO₄(s) → 2 K⁺(aq) + SO₄²⁻(aq)</T>
      <T x={150} y={196} s={12.5} w={600}>bilan : [K⁺] = 2c ; [SO₄²⁻] = c</T>
    </svg>);
}
export function CarteSolubilite() {
  return (
    <svg viewBox="0 0 300 222" style={cs} role="img" aria-label="Solubilité : masse (ou quantité) maximale de soluté dissoute par litre de solution ; au-delà, la solution est saturée et du solide reste au fond. Elle augmente souvent avec la température.">
      <T x={150} y={20} s={14}>s : le maximum qui se dissout</T>
      <g transform="translate(-6 28) scale(0.5)"><BecherKNO3 m={20} VmL={100} T={20} titres={false} label="" /></g>
      <g transform="translate(146 28) scale(0.5)"><BecherKNO3 m={50} VmL={100} T={20} titres={false} label="" /></g>
      <T x={72} y={160} s={12.5} c={COUL.vert}>m &lt; s × V</T><T x={224} y={160} s={12.5} c={COUL.rouge}>m &gt; s × V : saturée</T>
      <rect x="8" y="170" width="284" height="44" rx="9" fill="#f8fafc" stroke="#cbd5e1" />
      <T x={150} y={188} s={12.5} w={600}>s massique (g/L) ; s molaire (mol/L)</T><T x={150} y={206} s={12.5} w={600}>s molaire = s massique divisée par M</T>
    </svg>);
}
export function CartePHT() {
  return (
    <svg viewBox="0 0 300 220" style={cs} role="img" aria-label="Influences : la solubilité augmente le plus souvent avec la température ; pour un acide peu soluble, elle augmente quand le pH dépasse le pKa car la forme ionique, chargée, est plus soluble dans l’eau.">
      <T x={150} y={20} s={14}>température et pH</T>
      <rect x="8" y="32" width="138" height="132" rx="10" fill="#fff" stroke={COUL.orange} /><rect x="154" y="32" width="138" height="132" rx="10" fill="#fff" stroke={COUL.violet} />
      <polyline points="22,146 50,138 78,124 106,100 132,64" fill="none" stroke={COUL.bleu} strokeWidth="3" /><T x={77} y={156} s={11.5} c={COUL.txt2} w={600}>T →</T>
      <polyline points="168,140 210,140 236,120 256,80 278,52" fill="none" stroke={COUL.violet} strokeWidth="3" /><line x1="226" x2="226" y1="64" y2="150" stroke={COUL.txt2} strokeDasharray="4 3" /><T x={226} y={158} s={11.5} c={COUL.txt2} w={600}>pKa · pH →</T>
      <T x={77} y={52} s={12.5} c={COUL.orange}>s ↑ avec T</T><T x={223} y={52} s={12} c={COUL.violet}>s ↑ si pH &gt; pKa</T>
      <T x={150} y={190} s={12.5} w={600}>forme ionique (chargée) :</T><T x={150} y={208} s={12.5} w={600}>bien plus soluble dans l’eau</T>
    </svg>);
}
export function CarteAmphiphile() {
  return (
    <div style={{ background: '#fff', borderRadius: 10, padding: 6, maxWidth: 340, margin: '0 auto' }}>
      <Amphiphile legendes label="Molécule amphiphile : queue hydrophobe (lipophile) et tête hydrophile (lipophobe)." />
      <div style={{ fontSize: 13, color: COUL.txt, textAlign: 'center', lineHeight: 1.5, fontWeight: 600 }}>hydrophile = lipophobe ; hydrophobe = lipophile ;<br />amphiphile = les deux parties à la fois</div>
    </div>);
}
