/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 421 « De la structure aux propriétés » (première STL, PCM).
// Le modèle 3D, le schéma de Lewis plat et la représentation de Cram sont ceux de la sim 155 (geometrieScenes.jsx), réutilisés sans modification.
// Ici : formes mésomères (nitrate, carbonate) et leur hybride, liaisons hydrogène, températures d'ébullition, cartes « À retenir ».
import { useId } from "react";
import * as V from "./vsp1Modele";

const RAD = Math.PI / 180, MOINS = '−';
export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#6d28d9', gris: '#94a3b8' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
// doublet non liant : un trait collé à l'atome, perpendiculaire à la direction ang (degrés, 0 = droite, 90 = haut)
const Doublet = ({ x, y, ang, r = 16, l = 7, c = COUL.violet }) => { const ca = Math.cos(ang * RAD), sa = Math.sin(ang * RAD), px = x + ca * r, py = y - sa * r; return <line x1={px - sa * l} y1={py - ca * l} x2={px + sa * l} y2={py + ca * l} stroke={c} strokeWidth="3" strokeLinecap="round" />; };
const Charge = ({ x, y, t, c }) => <g><circle cx={x} cy={y} r="8.5" fill="#fff" stroke={c} strokeWidth="1.8" /><text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={c}>{t}</text></g>;

// ---------- une forme mésomère (ou l'hybride) d'un ion AO₃ ----------
// k : rang de l'atome O doublement lié (0 haut, 1 bas gauche, 2 bas droite) ; hybride : trois liaisons identiques.
// Flèches : doublet non liant de l'O(k+1) → liaison A–O(k+1) ; doublet π de A=O(k) → atome O(k) ; on obtient la forme k+1.
const ANGS = [90, 210, 330];
const pt = (x, y, a, r) => [x + Math.cos(a * RAD) * r, y - Math.sin(a * RAD) * r];
function FormeAO3({ cx, cy, A, k = 0, hybride = false, chargeA = null, fleches = false, s = 1, idFl = 'vspfl' }) {
  const R = 50 * s, els = [], fs = 21 * s;
  const O = ANGS.map(a => pt(cx, cy, a, R));
  ANGS.forEach((a, i) => {
    const [x, y] = O[i], ux = Math.cos(a * RAD), uy = -Math.sin(a * RAD), nx = -uy, ny = ux, r1 = 12 * s, r2 = 12 * s;
    const x1 = cx + ux * r1, y1 = cy + uy * r1, x2 = x - ux * r2, y2 = y - uy * r2, dbl = !hybride && i === k;
    if (hybride) {
      els.push(<line key={`b${i}`} x1={x1 + nx * 2.8} y1={y1 + ny * 2.8} x2={x2 + nx * 2.8} y2={y2 + ny * 2.8} stroke={COUL.txt} strokeWidth="2.4" strokeLinecap="round" />);
      els.push(<line key={`p${i}`} x1={x1 - nx * 2.8} y1={y1 - ny * 2.8} x2={x2 - nx * 2.8} y2={y2 - ny * 2.8} stroke={COUL.txt} strokeWidth="2.2" strokeDasharray="4 3" />);
    } else (dbl ? [-3.2, 3.2] : [0]).forEach((d, t) => els.push(<line key={`b${i}-${t}`} x1={x1 + nx * d} y1={y1 + ny * d} x2={x2 + nx * d} y2={y2 + ny * d} stroke={COUL.txt} strokeWidth="2.4" strokeLinecap="round" />));
    els.push(<text key={`o${i}`} x={x} y={y + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight="800" fill={COUL.txt}>O</text>);
    if (!hybride) {
      const dirs = dbl ? [a + 60, a - 60] : [a, a + 90, a - 90];
      dirs.forEach((d, t) => els.push(<Doublet key={`d${i}-${t}`} x={x} y={y} ang={d} r={15 * s} l={6 * s} />));
      if (!dbl) { const [qx, qy] = pt(x, y, a === 330 ? a - 45 : a + 45, 27 * s); els.push(<Charge key={`c${i}`} x={qx} y={qy} t={MOINS} c={COUL.rouge} />); }
    }
  });
  els.push(<text key="A" x={cx} y={cy + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight="800" fill={COUL.txt}>{A}</text>);
  if (!hybride && chargeA) { const [qx, qy] = pt(cx, cy, 30, 22 * s); els.push(<Charge key="cA" x={qx} y={qy} t={chargeA} c={COUL.bleu} />); }
  if (fleches && !hybride) {
    const j = (k + 1) % 3, aj = ANGS[j], sj = aj - 90, [xj, yj] = O[j];
    const p0 = pt(xj, yj, sj, 21 * s), mid = [(cx + xj) / 2, (cy + yj) / 2], p1 = pt(mid[0], mid[1], sj, 6), c1 = pt((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, sj, 22 * s);
    els.push(<path key="f1" d={`M ${p0[0]} ${p0[1]} Q ${c1[0]} ${c1[1]} ${p1[0]} ${p1[1]}`} fill="none" stroke={COUL.orange} strokeWidth="2.2" markerEnd={`url(#${idFl})`} />);
    const ak = ANGS[k], sk = ak - 90, [xk, yk] = O[k], mk = [(cx + xk) / 2, (cy + yk) / 2];
    const q0 = pt(mk[0], mk[1], sk, 6), q1 = pt(xk, yk, ak - 70, 17 * s), c2 = pt((q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2, sk, 20 * s);
    els.push(<path key="f2" d={`M ${q0[0]} ${q0[1]} Q ${c2[0]} ${c2[1]} ${q1[0]} ${q1[1]}`} fill="none" stroke={COUL.orange} strokeWidth="2.2" markerEnd={`url(#${idFl})`} />);
  }
  return <g>{els}</g>;
}
const DefsFl = ({ id }) => <defs><marker id={id} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={COUL.orange} /></marker></defs>;

/** Les trois formes mésomères d'un ion AO₃ (nitrate ou carbonate), avec ou sans l'hybride. */
export function Mesomerie({ ion = 'NO3', formes = 3, hybride = false, fleches = true, label }) {
  const A = ion === 'NO3' ? 'N' : 'C', chA = ion === 'NO3' ? '+' : null, nom = ion === 'NO3' ? 'ion nitrate NO₃⁻' : 'ion carbonate CO₃²⁻';
  const mk = 'fl' + useId().replace(/:/g, '');   // un identifiant de pointe par schéma : une carte repliée (largeur nulle) ne doit pas masquer les pointes des autres
  const n = Math.max(1, Math.min(3, formes)), W = 480, xs = n === 1 ? [240] : n === 2 ? [140, 340] : [82, 240, 398], sc = n === 1 ? 1.3 : 0.92;
  return (
    <svg viewBox={`0 -40 ${W} ${hybride ? 354 : 214}`} style={stl(480)} role="img" aria-label={label || `${n === 1 ? 'Une forme mésomère' : `${n} formes mésomères`} de l’${nom} : la double liaison et les charges négatives changent de place, les atomes restent fixes.${hybride ? ' En dessous, l’hybride : trois liaisons identiques.' : ''}`}>
      <DefsFl id={mk} />
      {xs.map((x, i) => <g key={i}><FormeAO3 cx={x} cy={n === 1 ? 100 : 96} A={A} k={i} chargeA={chA} fleches={fleches && (n === 1 || i < n - 1)} s={sc} idFl={mk} />
        {i < n - 1 && <text x={(x + xs[i + 1]) / 2} y={62} textAnchor="middle" fontSize="20" fontWeight="800" fill={COUL.orange}>⟷</text>}</g>)}
      <T x={240} y={6} s={14} c={COUL.txt2} w={600}>{n > 1 ? 'formes mésomères : seuls des doublets se déplacent' : 'une forme de Lewis'}</T>
      {hybride && <g><line x1="40" x2="440" y1="178" y2="178" stroke="#e2e8f0" />
        <FormeAO3 cx={240} cy={246} A={A} hybride s={0.95} />
        <T x={240} y={306} s={14} c={COUL.txt2} w={600}>hybride : trois liaisons identiques, 120° entre elles</T>
        <text x={330} y={210} fontSize="18" fontWeight="800" fill={COUL.rouge}>{ion === 'NO3' ? '−' : '2−'}</text>
        <path d="M 196 200 L 190 200 L 190 290 L 196 290 M 284 200 L 290 200 L 290 290 L 284 290" fill="none" stroke={COUL.txt} strokeWidth="2" /></g>}
    </svg>);
}

/** Molécules d'alcool (ou d'éther) en formule topologique simplifiée, avec les liaisons hydrogène possibles. */
export function LiaisonsH({ espece = 'butanol', montrer = true, label }) {
  const alc = espece === 'butanol' || espece === 'eau';
  const ligne = (k, x1, y1, x2, y2) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COUL.txt} strokeWidth="2.4" strokeLinecap="round" />;
  const mol = (x, y, sens, key, angD = null) => {
    const z = [[x, y], [x + 26 * sens, y - 15], [x + 52 * sens, y], [x + 78 * sens, y - 15]];
    const ox = x + 104 * sens, oy = y;
    if (alc) {
      // butan-1-ol : C–C–C–C–O–H (4 carbones)
      const els = z.slice(0, -1).map((p, i) => ligne(`${key}z${i}`, p[0], p[1], z[i + 1][0], z[i + 1][1]));
      els.push(ligne(`${key}co`, z[3][0], z[3][1], ox - 8 * sens, oy - 3));
      els.push(<text key={`${key}o`} x={ox} y={oy + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill={COUL.rouge}>O</text>);
      els.push(ligne(`${key}oh`, ox + 5 * sens, oy + 10, ox + 14 * sens, oy + 26));
      els.push(<text key={`${key}h`} x={ox + 20 * sens} y={oy + 42} textAnchor="middle" fontSize="18" fontWeight="800" fill={COUL.bleu}>H</text>);
      const [d1, d2] = angD || [90, sens > 0 ? 20 : 160];
      els.push(<Doublet key={`${key}d1`} x={ox} y={oy} ang={d1} r={15} l={6} />, <Doublet key={`${key}d2`} x={ox} y={oy} ang={d2} r={15} l={6} />);
      return { els, O: [ox, oy], H: [ox + 20 * sens, oy + 36] };
    }
    // éthoxyéthane : C–C–O–C–C (2 carbones de chaque côté de O, C₄H₁₀O)
    const els = [ligne(`${key}z2`, z[2][0], z[2][1], z[3][0], z[3][1]), ligne(`${key}co`, z[3][0], z[3][1], ox - 8 * sens, oy - 3)];
    els.push(<text key={`${key}o`} x={ox} y={oy + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill={COUL.rouge}>O</text>);
    els.push(ligne(`${key}oc`, ox + 8 * sens, oy - 3, ox + 30 * sens, oy - 15), ligne(`${key}cc`, ox + 30 * sens, oy - 15, ox + 56 * sens, oy));
    els.push(<Doublet key={`${key}d1`} x={ox} y={oy} ang={270} r={15} l={6} />, <Doublet key={`${key}d2`} x={ox} y={oy} ang={90} r={15} l={6} />);
    return { els, O: [ox, oy], H: null };
  };
  // butan-1-ol : la 2e molécule est retournée, son atome O sous le H de la 1re, un doublet non liant tourné vers ce H
  const angB = 125, a = mol(40, 70, 1, 'a'), b = alc ? mol(298, 140, -1, 'b', [angB, 195]) : mol(150, 150, 1, 'b');
  const hb = alc && montrer;
  const fin = alc ? [b.O[0] + Math.cos(angB * RAD) * 21, b.O[1] - Math.sin(angB * RAD) * 21] : null;
  return (
    <svg viewBox="0 0 480 210" style={stl(480)} role="img" aria-label={label || (alc ? 'Deux molécules de butan-1-ol : l’atome H du groupe O–H de l’une est attiré par un doublet non liant de l’atome O de l’autre (liaison hydrogène, en pointillés).' : 'Deux molécules d’éthoxyéthane : aucun atome H n’est lié à l’atome O, pas de liaison hydrogène entre elles.')}>
      {a.els}{b.els}
      {hb && <g><line x1={a.H[0] + 4} y1={a.H[1] + 6} x2={fin[0]} y2={fin[1]} stroke={COUL.orange} strokeWidth="2.6" strokeDasharray="5 4" />
        <T x={92} y={150} s={14} c={COUL.orange} a="middle">liaison hydrogène</T>
        <T x={a.H[0] - 22} y={a.H[1] + 14} s={13} c={COUL.bleu}>δ+</T><T x={b.O[0] + 22} y={b.O[1] + 26} s={13} c={COUL.rouge}>δ−</T></g>}
      {!alc && <T x={240} y={200} s={14} c={COUL.txt2} w={600}>aucun H lié à O : pas de liaison hydrogène</T>}
      {alc && <T x={240} y={204} s={13} c={COUL.txt2} w={600}>{montrer ? 'H lié à O, attiré par un doublet non liant d’un O voisin' : 'molécules de butan-1-ol'}</T>}
    </svg>);
}

/** Températures d'ébullition d'une série de corps purs (barres) ; cache : id dont la valeur est masquée. */
export function Ebullition({ serie = 'chaine', cache = null, label }) {
  const S = V.SERIES[serie], L = S.ids.map(V.corps), W = 480, H = 280, x0 = 56, y0 = 226, hmax = 180, tmax = 170, tmin = 0;
  const bw = Math.min(70, (W - x0 - 20) / L.length - 16), pas = (W - x0 - 20) / L.length;
  const y = t => y0 - (t - tmin) / (tmax - tmin) * hmax;
  return (
    <svg viewBox={`0 -8 ${W} ${H}`} style={stl(480)} role="img" aria-label={label || `${S.titre} : ${L.map(c => `${c.nom} ${c.id === cache ? 'valeur cachée' : `${V.nbf(c.teb, 1)} °C`}`).join(' ; ')}.`}>
      <T x={W / 2} y={10} s={15}>{S.titre}</T>
      {[0, 40, 80, 120, 160].map(t => <g key={t}><line x1={x0} x2={W - 14} y1={y(t)} y2={y(t)} stroke="#e2e8f0" /><text x={x0 - 8} y={y(t) + 5} textAnchor="end" fontSize="13" fill={COUL.txt2}>{t}</text></g>)}
      <text x={14} y={y(80)} fontSize="13" fill={COUL.txt2} transform={`rotate(-90 14 ${y(80)})`} textAnchor="middle">T éb (°C)</text>
      {L.map((c, i) => { const cx = x0 + pas * (i + 0.5), h = c.id === cache ? 0 : Math.max(2, y0 - y(c.teb)), col = c.liaisonH ? COUL.orange : c.famille === 'ramif' && c.ram ? '#0e7490' : COUL.bleu;
        return <g key={c.id}>
          {c.id === cache ? <rect x={cx - bw / 2} y={y0 - 60} width={bw} height={60} rx="5" fill="none" stroke={COUL.txt2} strokeDasharray="5 4" /> : <rect x={cx - bw / 2} y={y0 - h} width={bw} height={h} rx="5" fill={col} opacity="0.85" />}
          <T x={cx} y={c.id === cache ? y0 - 68 : y0 - h - 7} s={14}>{c.id === cache ? '?' : V.nbf(c.teb, 1)}</T>
          <T x={cx} y={y0 + 18} s={14} w={600}>{c.nom}</T>
          <T x={cx} y={y0 + 35} s={14} c={COUL.txt2} w={500}>{c.f}</T>
        </g>; })}
      <line x1={x0} x2={W - 14} y1={y0} y2={y0} stroke={COUL.txt} strokeWidth="1.5" />
    </svg>);
}

/** Échelle des énergies (kJ/mol, échelle logarithmique) : Van der Waals, liaison hydrogène, liaison covalente. */
export function Energies({ label }) {
  const W = 480, x = e => 40 + (Math.log10(e) - 0) / 3 * 400;
  const items = [[V.ENERGIES.vdw, 'Van der Waals', 'quelques kJ/mol', '#0e7490'], [V.ENERGIES.liaisonH, 'liaison hydrogène', 'quelques dizaines', COUL.orange], [V.ENERGIES.covalente, 'liaison covalente', 'quelques centaines', COUL.txt]];
  return (
    <svg viewBox="0 0 480 150" style={stl(480)} role="img" aria-label={label || 'Ordres de grandeur des énergies de liaison : Van der Waals quelques kJ/mol, liaison hydrogène quelques dizaines de kJ/mol, liaison covalente quelques centaines de kJ/mol.'}>
      <line x1={x(1)} x2={x(1000)} y1={96} y2={96} stroke={COUL.txt} strokeWidth="2" />
      {[1, 10, 100, 1000].map(e => <g key={e}><line x1={x(e)} x2={x(e)} y1={90} y2={102} stroke={COUL.txt} strokeWidth="1.5" /><text x={x(e)} y={120} textAnchor="middle" fontSize="13" fill={COUL.txt2}>{String(e).replace(/(\d)(\d{3})$/, '$1 $2')}</text></g>)}
      <text x={W / 2} y={142} textAnchor="middle" fontSize="13" fill={COUL.txt2}>énergie de liaison (kJ/mol, échelle logarithmique)</text>
      {items.map(([e, n, o, c], i) => <g key={n}><circle cx={x(e)} cy={96} r="8" fill={c} /><T x={x(e) + (i === 0 ? 8 : i === 1 ? -8 : 16)} y={34} s={14} c={c} a={i === 0 ? 'end' : i === 1 ? 'start' : 'middle'}>{n}</T><T x={x(e) + (i === 0 ? 8 : i === 1 ? -8 : 16)} y={54} s={12.5} c={COUL.txt2} w={600} a={i === 0 ? 'end' : i === 1 ? 'start' : 'middle'}>{o}</T><line x1={x(e)} x2={x(e)} y1={60} y2={86} stroke={c} strokeWidth="1.5" /></g>)}
    </svg>);
}

// ================= cartes « À retenir » =================
const MiniForme = ({ x, y, n, m, nom }) => {
  const d = { '20': [0, 180], '30': [90, 210, 330], '21': [210, 330], '40': [90, 210, 330, 270], '31': [200, 270, 340], '22': [220, 320] }[`${n}${m}`];
  const lp = { '21': [90], '31': [90], '22': [60, 120] }[`${n}${m}`] || [];
  return <g>
    {d.map((a, i) => { const tet = n + m === 4 && i === 3 && m === 0; return <line key={i} x1={x} y1={y} x2={x + Math.cos(a * RAD) * 22} y2={y - Math.sin(a * RAD) * (tet ? 18 : 22)} stroke={COUL.txt} strokeWidth="2.2" />; })}
    {d.map((a, i) => <circle key={`a${i}`} cx={x + Math.cos(a * RAD) * 22} cy={y - Math.sin(a * RAD) * 22} r="5" fill="#94a3b8" />)}
    <circle cx={x} cy={y} r="6" fill={COUL.txt} />
    {lp.map((a, i) => <ellipse key={`l${i}`} cx={x + Math.cos(a * RAD) * 16} cy={y - Math.sin(a * RAD) * 16} rx="8" ry="5" transform={`rotate(${-a} ${x + Math.cos(a * RAD) * 16} ${y - Math.sin(a * RAD) * 16})`} fill="#c4b5fd" stroke={COUL.violet} />)}
    <T x={x} y={y + 42} s={12.5} w={700}>{`AX${'₀₁₂₃₄'[n]}${m ? `E${m > 1 ? '₀₁₂₃₄'[m] : ''}` : ''}`}</T>
    <T x={x} y={y + 58} s={12} c={COUL.txt2} w={600}>{nom}</T>
  </g>;
};
export function CarteVSEPR() {
  return (
    <svg viewBox="0 0 300 232" style={cs} role="img" aria-label="Théorie VSEPR : les doublets autour de l’atome central s’écartent au maximum. AX₂ linéaire, AX₃ trigonale plane, AX₂E coudée, AX₄ tétraédrique, AX₃E pyramidale, AX₂E₂ coudée.">
      <T x={150} y={18} s={14}>les doublets s’écartent au maximum</T>
      <MiniForme x={50} y={62} n={2} m={0} nom="linéaire" /><MiniForme x={150} y={62} n={3} m={0} nom="trigonale plane" /><MiniForme x={250} y={62} n={2} m={1} nom="coudée" />
      <MiniForme x={50} y={164} n={4} m={0} nom="tétraédrique" /><MiniForme x={150} y={164} n={3} m={1} nom="pyramidale" /><MiniForme x={250} y={164} n={2} m={2} nom="coudée" />
    </svg>);
}
export function CarteMesomerie() {
  const mk = 'fl' + useId().replace(/:/g, '');
  return (
    <svg viewBox="0 -4 300 216" style={cs} role="img" aria-label="Mésomérie : plusieurs schémas de Lewis où seuls des doublets se déplacent (flèches courbes) ; l’entité réelle est l’hybride, ici trois liaisons identiques et une géométrie trigonale plane.">
      <DefsFl id={mk} />
      <g transform="translate(-10 -6) scale(0.62)"><FormeAO3 cx={120} cy={110} A="N" k={0} chargeA="+" fleches idFl={mk} /></g>
      <text x={150} y={70} textAnchor="middle" fontSize="20" fontWeight="800" fill={COUL.orange}>⟷</text>
      <g transform="translate(118 -6) scale(0.62)"><FormeAO3 cx={180} cy={110} A="N" k={1} chargeA="+" /></g>
      <T x={150} y={128} s={13.5}>atomes fixes, doublets déplacés</T>
      <rect x="10" y="142" width="280" height="62" rx="10" fill="#fff7ed" stroke={COUL.orange} strokeWidth="1.5" />
      <T x={150} y={166} s={14} c={COUL.orange}>hybride : liaisons toutes identiques</T>
      <T x={150} y={188} s={13} c={COUL.txt} w={600}>NO₃⁻ et CO₃²⁻ : AX₃, trigonales planes</T>
    </svg>);
}
export function CartePolarite() {
  return (
    <svg viewBox="0 0 300 226" style={cs} role="img" aria-label="Polarité : une liaison est polarisée si la différence d’électronégativité dépasse 0,4 ; l’atome le plus électronégatif porte δ−. Molécule polaire si G⁺ et G⁻ sont distincts, apolaire s’ils sont confondus.">
      <T x={150} y={20} s={14}>liaison polarisée si Δχ &gt; 0,4</T>
      <text x={90} y={60} fontSize="22" fontWeight="800" fill={COUL.txt} textAnchor="middle">H</text><line x1="104" x2="186" y1="53" y2="53" stroke={COUL.txt} strokeWidth="2.4" /><text x={204} y={60} fontSize="22" fontWeight="800" fill={COUL.txt} textAnchor="middle">O</text>
      <T x={90} y={36} s={14} c={COUL.bleu}>δ+</T><T x={204} y={36} s={14} c={COUL.rouge}>δ−</T>
      <T x={150} y={84} s={12.5} c={COUL.txt2} w={600}>δ− sur l’atome le plus électronégatif</T>
      <rect x="8" y="98" width="138" height="118" rx="10" fill="#fef2f2" stroke={COUL.rouge} strokeWidth="1.4" />
      <rect x="154" y="98" width="138" height="118" rx="10" fill="#eff6ff" stroke={COUL.bleu} strokeWidth="1.4" />
      <T x={77} y={118} s={13.5} c={COUL.rouge}>polaire</T><T x={223} y={118} s={13.5} c={COUL.bleu}>apolaire</T>
      <circle cx="58" cy="156" r="8" fill="#fff" stroke={COUL.rouge} strokeWidth="2" /><text x="58" y="161" textAnchor="middle" fontSize="13" fontWeight="800" fill={COUL.rouge}>−</text>
      <circle cx="98" cy="156" r="8" fill="#fff" stroke={COUL.bleu} strokeWidth="2" /><text x="98" y="161" textAnchor="middle" fontSize="13" fontWeight="800" fill={COUL.bleu}>+</text>
      <T x={77} y={196} s={12.5} c={COUL.txt} w={600}>G⁺ et G⁻ distincts</T>
      <circle cx="223" cy="156" r="10" fill="#fff" stroke={COUL.txt} strokeWidth="2.2" /><text x="223" y="161" textAnchor="middle" fontSize="13" fontWeight="800" fill={COUL.txt}>±</text>
      <T x={223} y={196} s={12.5} c={COUL.txt} w={600}>G⁺ et G⁻ confondus</T>
    </svg>);
}
export function CarteInteractions() {
  return (
    <svg viewBox="0 0 300 224" style={cs} role="img" aria-label="Interactions entre molécules : Van der Waals entre toutes les molécules, quelques kJ/mol ; liaison hydrogène entre un H lié à O, N ou F et un doublet non liant d’un atome très électronégatif voisin, quelques dizaines de kJ/mol ; liaison covalente, quelques centaines de kJ/mol.">
      <T x={150} y={20} s={14}>liaison hydrogène : O–H ··· O</T>
      <text x={60} y={62} fontSize="20" fontWeight="800" fill={COUL.rouge} textAnchor="middle">O</text><line x1="72" x2="108" y1="56" y2="56" stroke={COUL.txt} strokeWidth="2.4" /><text x={120} y={62} fontSize="20" fontWeight="800" fill={COUL.bleu} textAnchor="middle">H</text>
      <line x1="132" x2="178" y1="56" y2="56" stroke={COUL.orange} strokeWidth="2.6" strokeDasharray="5 5" />
      <text x={200} y={62} fontSize="20" fontWeight="800" fill={COUL.rouge} textAnchor="middle">O</text><Doublet x={200} y={55} ang={180} r={15} l={6} /><Doublet x={200} y={55} ang={90} r={15} l={6} />
      <T x={150} y={92} s={12.5} c={COUL.txt2} w={600}>H lié à O, N ou F ; doublet non liant voisin</T>
      {[['Van der Waals', 'quelques kJ/mol', '#0e7490', 124], ['liaison hydrogène', 'quelques dizaines', COUL.orange, 158], ['liaison covalente', 'quelques centaines', COUL.txt, 192]].map(([a, b, c, yy]) => <g key={a}>
        <rect x="10" y={yy - 18} width="280" height="28" rx="7" fill="#f8fafc" stroke={c} strokeWidth="1.3" /><T x={20} y={yy + 1} s={13} c={c} a="start">{a}</T><T x={282} y={yy + 1} s={12.5} c={COUL.txt} a="end" w={600}>{b}</T></g>)}
    </svg>);
}
export function CarteEbullition() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Température de changement d’état plus élevée si la chaîne est plus longue, si la molécule est moins ramifiée, et si les molécules forment des liaisons hydrogène.">
      <T x={150} y={20} s={14}>T éb plus élevée si…</T>
      {[['chaîne plus longue', 'plus de contacts Van der Waals', COUL.bleu, 58], ['molécule moins ramifiée', 'plus de surface de contact', '#0e7490', 112], ['liaisons hydrogène', 'interactions plus fortes', COUL.orange, 166]].map(([a, b, c, yy]) => <g key={a}>
        <rect x="10" y={yy - 24} width="280" height="46" rx="9" fill="#fff" stroke={c} strokeWidth="1.5" />
        <text x="30" y={yy + 2} fontSize="20" fontWeight="800" fill={c}>↑</text>
        <T x={52} y={yy - 3} s={14} c={c} a="start">{a}</T><T x={52} y={yy + 15} s={12.5} c={COUL.txt2} a="start" w={600}>{b}</T></g>)}
      <T x={150} y={206} s={12.5} c={COUL.txt} w={600}>plus d’énergie pour séparer les molécules</T>
    </svg>);
}
