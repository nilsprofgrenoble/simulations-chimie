/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 428 « Lumière : spectre électromagnétique, sources et photons » (première STL, PCM).
import * as M from "./oem1Modele";

export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#7e22ce' };
const stl = (max = 480, fond = 'white') => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: fond, borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700, halo = 'white' }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={halo ? { paintOrder: 'stroke', stroke: halo, strokeWidth: 3, strokeLinejoin: 'round' } : undefined}>{children}</text>;
const Fl = ({ x1, y1, x2, y2, c = COUL.txt2, w = 2 }) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L; return <g><line x1={x1} y1={y1} x2={x2 - ux * 8} y2={y2 - uy * 8} stroke={c} strokeWidth={w} /><path d={`M ${x2} ${y2} L ${x2 - ux * 9 - uy * 5} ${y2 - uy * 9 + ux * 5} L ${x2 - ux * 9 + uy * 5} ${y2 - uy * 9 - ux * 5} Z`} fill={c} /></g>; };
// ondulation (photon ou onde) entre deux points
const ondul = (x1, y1, x2, y2, n = 5, a = 6) => { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; return Array.from({ length: 81 }, (_, i) => { const s = i / 80 * L, o = a * Math.sin(s / L * n * 2 * Math.PI); return `${i ? 'L' : 'M'} ${(x1 + ux * s - uy * o).toFixed(1)} ${(y1 + uy * s + ux * o).toFixed(1)}`; }).join(' '); };
const couleurRaie = l => (l < 400 ? '#7c3aed' : l > 800 ? '#7f1d1d' : M.couleurLam(l));

/** Le Soleil et la Terre séparés par le vide : la lumière s'y propage. */
export function SoleilTerre({ d = false, label }) {
  return (
    <svg viewBox="0 0 480 170" style={stl(480, '#0f172a')} role="img" aria-label={label || `Le Soleil à gauche, la Terre à droite ; entre les deux, le vide de l’espace, que la lumière traverse${d ? ' sur 1,50 × 10¹¹ m' : ''}.`}>
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 97) % 470 + 6} cy={(i * 53) % 160 + 5} r={i % 3 ? 1 : 1.6} fill="#cbd5e1" opacity="0.7" />)}
      <defs><radialGradient id="oem1-sol"><stop offset="0" stopColor="#fef9c3" /><stop offset="0.6" stopColor="#facc15" /><stop offset="1" stopColor="#f59e0b" /></radialGradient>
        <radialGradient id="oem1-ter" cx="0.35" cy="0.35"><stop offset="0" stopColor="#93c5fd" /><stop offset="1" stopColor="#1d4ed8" /></radialGradient></defs>
      <circle cx="40" cy="80" r="52" fill="url(#oem1-sol)" />
      <circle cx="440" cy="80" r="20" fill="url(#oem1-ter)" /><path d="M 430 70 q 8 -4 12 4 q -2 8 -10 6 z M 444 86 q 6 2 4 8 q -6 0 -6 -6 z" fill="#16a34a" opacity="0.85" />
      <path d={ondul(100, 80, 410, 80, 9, 9)} fill="none" stroke="#fde047" strokeWidth="2.6" className="oem1-onde" />
      <Fl x1={386} y1={80} x2={414} y2={80} c="#fde047" />
      <T x={250} y={36} s={15} c="#e2e8f0" halo={false}>vide de l’espace</T>
      {d ? <g><line x1="40" x2="440" y1="138" y2="138" stroke="#94a3b8" /><line x1="40" x2="40" y1="132" y2="144" stroke="#94a3b8" /><line x1="440" x2="440" y1="132" y2="144" stroke="#94a3b8" /><T x={240} y={160} s={14} c="#e2e8f0" halo={false} w={600}>d = 1,50 × 10¹¹ m</T></g>
        : <T x={250} y={140} s={13.5} c="#cbd5e1" halo={false} w={600}>la lumière du Soleil nous parvient</T>}
      <T x={40} y={162} s={13} c="#fde68a" halo={false}>Soleil</T><T x={440} y={124} s={13} c="#bfdbfe" halo={false}>Terre</T>
    </svg>);
}

/** Spectre des ondes électromagnétiques (échelle logarithmique des longueurs d'onde) avec zoom sur le visible. */
export function SpectreEM({ lam = null, noms = true, label }) {
  const x0 = 20, x1 = 460, L0 = -13, L1 = 3, X = lg => x0 + (lg - L0) / (L1 - L0) * (x1 - x0);
  const seg = M.DOMAINES.map(d => ({ ...d, a: X(Math.max(L0, d.min > 0 ? Math.log10(d.min) : L0)), b: X(Math.min(L1, Number.isFinite(d.max) ? Math.log10(d.max) : L1)) }));
  const court = { gamma: 'gamma', x: 'rayons X', uv: 'UV', visible: '', ir: 'IR', mo: 'micro-ondes', radio: 'radio' };
  const vx0 = 60, vx1 = 420, V = l => vx0 + (l - 380) / 420 * (vx1 - vx0);
  const xl = lam ? X(Math.log10(lam)) : null;
  return (
    <svg viewBox="0 -4 480 218" style={stl(480)} role="img" aria-label={label || `Spectre des ondes électromagnétiques, des rayons gamma (petites longueurs d’onde, grande fréquence) aux ondes radio ; le visible va d’environ 400 à 800 nm${lam ? ` ; repère : λ = ${M.lamTexte(lam)}` : ''}.`}>
      <defs><linearGradient id="oem1-arc" x1="0" x2="1">{Array.from({ length: 22 }, (_, i) => <stop key={i} offset={i / 21} stopColor={M.couleurLam(380 + i * 20)} />)}</linearGradient></defs>
      {seg.map(s => <g key={s.id}><rect x={s.a} y={34} width={Math.max(0, s.b - s.a)} height={34} fill={s.id === 'visible' ? 'url(#oem1-arc)' : s.coul} opacity={s.id === 'visible' ? 1 : 0.22} stroke="white" />
        {noms && court[s.id] && <T x={(s.a + s.b) / 2} y={56} s={13} c={COUL.txt}>{court[s.id]}</T>}</g>)}
      {[-12, -9, -6, -3, 0, 3].map(k => <g key={k}><line x1={X(k)} x2={X(k)} y1={68} y2={75} stroke="#475569" /><T x={X(k)} y={90} s={13} c={COUL.txt2} w={600}>{k === 0 ? '1' : `10${String(k).split('').map(ch => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 6: '⁶', 9: '⁹' })[ch]).join('')}`}</T></g>)}
      <T x={466} y={106} s={13} c={COUL.txt2} a="end" w={600}>λ dans le vide (m)</T>
      <Fl x1={460} y1={24} x2={20} y2={24} c={COUL.violet} w={1.6} /><T x={270} y={14} s={12.5} c={COUL.violet} w={600}>vers la gauche : f et énergie du photon plus grandes</T>
      {/* zoom sur le visible */}
      <path d={`M ${X(Math.log10(4e-7))} 68 L ${vx0} 128 M ${X(Math.log10(8e-7))} 68 L ${vx1} 128`} stroke="#94a3b8" strokeDasharray="3 3" fill="none" />
      <rect x={vx0} y={128} width={vx1 - vx0} height={26} fill="url(#oem1-arc)" rx="3" />
      {[400, 500, 600, 700, 800].map(l => <g key={l}><line x1={V(l)} x2={V(l)} y1={154} y2={160} stroke="#475569" /><T x={V(l)} y={175} s={13} c={COUL.txt2} w={600}>{l}</T></g>)}
      <T x={vx1 + 20} y={175} s={13} c={COUL.txt2} a="start" w={600}>nm</T><T x={240} y={200} s={13} c={COUL.txt2} w={600}>visible : environ 400 nm (violet) à 800 nm (rouge)</T>
      {xl != null && <g><path d={`M ${xl} 32 l -7 -11 l 14 0 z`} fill={COUL.orange} /><line x1={xl} x2={xl} y1={32} y2={70} stroke={COUL.orange} strokeWidth="2.5" /></g>}
    </svg>);
}

/** Bande spectrale entre 380 et 800 nm : spectre d'émission d'une source ou spectre d'absorption d'une solution éclairée en lumière blanche. */
export function Bande({ src = null, sol = null, raies = null, titre, label, graduer = true }) {
  const x0 = 26, x1 = 436, X = l => x0 + (l - 380) / 420 * (x1 - x0);
  const pts = Array.from({ length: 211 }, (_, i) => 380 + i * 2);
  const I = l => (raies ? Math.min(1, raies.reduce((a, r) => a + Math.exp(-((l - r) ** 2) / 2.4), 0)) : src ? M.intensite(src, l) : sol ? M.transmission(sol, l) : 1);
  const h0 = titre ? 26 : 6;
  return (
    <svg viewBox={`0 0 480 ${h0 + (graduer ? 74 : 50)}`} style={stl(480)} role="img" aria-label={label || (src ? `Spectre de la lumière émise par : ${src.nom}${src.type === 'raies' ? ' — quelques raies colorées sur fond noir' : ' — bande colorée continue'}.` : sol ? `Spectre de la lumière blanche après la traversée d’une solution de ${sol.nom} : une bande sombre où la lumière est absorbée.` : 'Spectre de la lumière blanche, continu du violet au rouge.')}>
      {titre && <T x={240} y={18} s={14}>{titre}</T>}
      <rect x={x0} y={h0} width={x1 - x0} height={40} fill="#000" rx="3" />
      {pts.map(l => { const v = I(l); return v > 0.01 ? <rect key={l} x={X(l)} y={h0} width={(x1 - x0) / 210 + 0.6} height={40} fill={M.couleurLam(l)} opacity={Math.min(1, v)} /> : null; })}
      {graduer && [400, 500, 600, 700, 800].map(l => <g key={l}><line x1={X(l)} x2={X(l)} y1={h0 + 40} y2={h0 + 46} stroke="#475569" /><T x={X(l)} y={h0 + 62} s={13} c={COUL.txt2} w={600}>{l}</T></g>)}
      {graduer && <T x={454} y={h0 + 62} s={13} c={COUL.txt2} a="start" w={600}>nm</T>}
    </svg>);
}

/** Courbe d'intensité lumineuse en fonction de λ (émission) ou de lumière transmise (absorption). */
export function Courbe({ src = null, sol = null, label }) {
  const x0 = 50, x1 = 460, y0 = 150, y1 = 22, X = l => x0 + (l - 380) / 420 * (x1 - x0), Y = v => y0 - v * (y0 - y1);
  const pts = Array.from({ length: 211 }, (_, i) => 380 + i * 2), f = l => (src ? M.intensite(src, l) : M.transmission(sol, l));
  const d = pts.map((l, i) => `${i ? 'L' : 'M'} ${X(l).toFixed(1)} ${Y(f(l)).toFixed(1)}`).join(' ');
  return (
    <svg viewBox="0 0 480 186" style={stl(480)} role="img" aria-label={label || (src ? `Courbe d’intensité de la lumière émise par ${src.nom} en fonction de la longueur d’onde.` : `Lumière transmise par la solution de ${sol.nom} en fonction de la longueur d’onde : creux vers ${sol.max} nm.`)}>
      <defs><linearGradient id="oem1-arc2" x1="0" x2="1">{Array.from({ length: 22 }, (_, i) => <stop key={i} offset={i / 21} stopColor={M.couleurLam(380 + i * 20)} />)}</linearGradient>
        <clipPath id={`oem1-sous-${src ? src.id : sol.id}`}><path d={`${d} L ${X(800)} ${y0} L ${X(380)} ${y0} Z`} /></clipPath></defs>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="url(#oem1-arc2)" opacity="0.55" clipPath={`url(#oem1-sous-${src ? src.id : sol.id})`} />
      <path d={d} fill="none" stroke={COUL.txt} strokeWidth="2.2" />
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke="#475569" /><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke="#475569" />
      {[400, 500, 600, 700, 800].map(l => <g key={l}><line x1={X(l)} x2={X(l)} y1={y0} y2={y0 + 5} stroke="#475569" /><T x={X(l)} y={y0 + 20} s={13} c={COUL.txt2} w={600}>{l}</T></g>)}
      <T x={472} y={y0 + 34} s={13} c={COUL.txt2} a="end" w={600}>λ (nm)</T>
      <T x={x0 + 6} y={14} s={13} c={COUL.txt2} a="start" w={600}>{src ? 'intensité émise (relative)' : 'lumière transmise (relative)'}</T>
    </svg>);
}

/** Diagramme des niveaux d'énergie de l'atome de potassium, avec une transition éventuelle (émission ou absorption). */
export function Niveaux({ sel = null, mode = 'emission', valeurs = true, photon = true, label }) {
  const yB = 238, yH = 40, Y = E => yB - E / 3.2 * (yB - yH), xa = 70, xb = 270;
  // étiquettes écartées d'au moins 17 unités (niveaux 3 et 4 très proches)
  const lab = []; [...M.NIVEAUX].sort((a, b) => a.E - b.E).forEach(n => { let y = Y(n.E); if (lab.length && lab[lab.length - 1].y - y < 17) y = lab[lab.length - 1].y - 17; lab.push({ n: n.n, y, E: n.E }); });
  const tr = sel ? M.transition(sel[0], sel[1]) : null;
  const xt = sel ? 110 + 30 * (Math.max(0, M.TRANSITIONS.findIndex(([h, b]) => h === sel[0] && b === sel[1])) % 4) : 0;
  const cR = tr ? couleurRaie(tr.lamNm) : '#000';
  return (
    <svg viewBox="0 -22 420 292" style={stl(420)} role="img" aria-label={label || `Niveaux d’énergie de l’atome de potassium : E₁ = 0 eV (fondamental), E₂ = 1,61 eV, E₃ = 2,61 eV, E₄ = 2,67 eV, E₅ = 3,06 eV${tr ? ` ; ${mode === 'emission' ? 'émission' : 'absorption'} d’un photon entre E${sel[1]} et E${sel[0]}` : ''}.`}>
      <T x={170} y={22} s={13.5}>énergie de l’atome</T><Fl x1={30} y1={yB + 4} x2={30} y2={30} c={COUL.txt2} />
      {M.NIVEAUX.map(n => <line key={n.n} x1={xa} x2={xb} y1={Y(n.E)} y2={Y(n.E)} stroke={n.n === 1 ? COUL.txt : COUL.bleu} strokeWidth={n.n === 1 ? 3 : 2.2} />)}
      {lab.map(l => <g key={l.n}>{Math.abs(l.y - Y(l.E)) > 1 && <line x1={xb} x2={xb + 10} y1={Y(l.E)} y2={l.y - 4} stroke="#94a3b8" />}
        <T x={xb + 12} y={l.y} s={13.5} a="start" c={l.n === 1 ? COUL.txt : COUL.bleu}>{`E${'₁₂₃₄₅'[l.n - 1]}${valeurs ? ` = ${M.nbf(l.E, 2)} eV` : ''}`}</T></g>)}
      <T x={xb + 12} y={Y(0) + 18} s={12.5} a="start" c={COUL.txt2} w={600}>état fondamental</T>
      {tr && <g>
        {mode === 'emission' ? <Fl x1={xt} y1={Y(niveauE(sel[0]))} x2={xt} y2={Y(niveauE(sel[1]))} c={COUL.orange} w={3} /> : <Fl x1={xt} y1={Y(niveauE(sel[1]))} x2={xt} y2={Y(niveauE(sel[0]))} c={COUL.bleu} w={3} />}
        {photon && <g>{mode === 'emission'
          ? <><path d={ondul(xt + 8, (Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2, xt + 70, (Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2 + 30, 4, 5)} fill="none" stroke={cR} strokeWidth="3" /><Fl x1={xt + 62} y1={(Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2 + 26} x2={xt + 76} y2={(Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2 + 33} c={cR} /></>
          : <><path d={ondul(xt - 72, (Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2 + 30, xt - 10, (Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2, 4, 5)} fill="none" stroke={cR} strokeWidth="3" /><Fl x1={xt - 20} y1={(Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2 + 5} x2={xt - 8} y2={(Y(niveauE(sel[0])) + Y(niveauE(sel[1]))) / 2} c={cR} /></>}</g>}
      </g>}
    </svg>);
}
const niveauE = n => M.niveau(n).E;

// ---------- cartes « À retenir » ----------
export function CarteOEM() {
  return (
    <svg viewBox="0 0 300 206" style={cs} role="img" aria-label="Onde électromagnétique : elle se propage aussi dans le vide, à la célérité c = 3,00 × 10⁸ m/s ; longueur d’onde λ = c divisé par f.">
      <T x={150} y={20} s={14}>onde électromagnétique</T>
      <path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'} ${20 + i * 4.3} ${76 - 22 * Math.sin(i / 60 * 4 * Math.PI)}`).join(' ')} fill="none" stroke={COUL.violet} strokeWidth="2.6" />
      <Fl x1={20} y1={112} x2={149} y2={112} c={COUL.orange} /><Fl x1={149} y1={112} x2={20} y2={112} c={COUL.orange} /><T x={85} y={130} s={13} c={COUL.orange}>λ</T>
      <T x={150} y={156} s={13} w={600}>se propage aussi dans le vide</T>
      <T x={150} y={176} s={13.5} c={COUL.bleu}>c = 3,00 × 10⁸ m/s</T><T x={150} y={196} s={13.5} c={COUL.bleu}>λ = c divisé par f</T>
    </svg>);
}
export function CarteSpectreEM() {
  const D = [['γ', '#7c3aed'], ['X', '#6366f1'], ['UV', '#a855f7'], ['vis.', null], ['IR', '#dc2626'], ['micro-ondes', '#ea580c'], ['radio', '#b45309']];
  return (
    <svg viewBox="0 0 300 200" style={cs} role="img" aria-label="Domaines du spectre électromagnétique, des rayons gamma aux ondes radio : quand la longueur d’onde augmente, la fréquence et l’énergie du photon diminuent ; visible de 400 à 800 nm.">
      <defs><linearGradient id="oem1-arc3" x1="0" x2="1">{Array.from({ length: 12 }, (_, i) => <stop key={i} offset={i / 11} stopColor={M.couleurLam(400 + i * 36)} />)}</linearGradient></defs>
      <T x={150} y={20} s={14}>spectre électromagnétique</T>
      {D.map(([n, c], i) => <g key={n}><rect x={12 + i * 40} y={40} width={38} height={34} rx="4" fill={c || 'url(#oem1-arc3)'} opacity={c ? 0.3 : 1} />{n === 'micro-ondes' ? <><T x={31 + i * 40} y={55} s={11}>micro-</T><T x={31 + i * 40} y={69} s={11}>ondes</T></> : <T x={31 + i * 40} y={63} s={12.5}>{n}</T>}</g>)}
      <Fl x1={20} y1={96} x2={282} y2={96} c={COUL.txt2} /><T x={150} y={116} s={12.5} c={COUL.txt2} w={600}>λ de plus en plus grande</T>
      <Fl x1={282} y1={134} x2={20} y2={134} c={COUL.violet} /><T x={150} y={154} s={12.5} c={COUL.violet} w={600}>f et énergie du photon plus grandes</T>
      <T x={150} y={184} s={13} w={600}>visible : 400 nm à 800 nm</T>
    </svg>);
}
export function CarteSpectres() {
  const B = (y, t, f) => <g><rect x="110" y={y} width="176" height="26" fill="#000" rx="3" />{Array.from({ length: 88 }, (_, i) => { const l = 400 + i * 4.6, v = f(l); return v > 0.02 ? <rect key={i} x={110 + i * 2} y={y} width="2.4" height="26" fill={M.couleurLam(l)} opacity={v} /> : null; })}<T x={102} y={y + 18} s={12.5} a="end">{t}</T></g>;
  return (
    <svg viewBox="0 0 300 190" style={cs} role="img" aria-label="Trois spectres : continu (corps chaud et dense, toutes les couleurs), de raies d’émission (gaz excité, raies colorées sur fond noir), d’absorption (raies ou bandes noires sur fond coloré).">
      <T x={150} y={20} s={14}>trois types de spectres</T>
      {B(36, 'continu', () => 1)}<T x={198} y={78} s={11.5} c={COUL.txt2} w={600}>corps chaud et dense</T>
      {B(88, 'raies d’émission', l => ([470, 512, 640].some(r => Math.abs(l - r) < 3) ? 1 : 0))}<T x={198} y={130} s={11.5} c={COUL.txt2} w={600}>gaz excité (lampe spectrale)</T>
      {B(140, 'absorption', l => ([470, 512, 640].some(r => Math.abs(l - r) < 3) ? 0 : 1))}<T x={198} y={182} s={11.5} c={COUL.txt2} w={600}>raies noires aux mêmes places</T>
    </svg>);
}
export function CartePhoton() {
  return (
    <svg viewBox="0 0 300 196" style={cs} role="img" aria-label="Le photon : la lumière est aussi un flux de photons ; énergie E = h × f, avec h = 6,63 × 10⁻³⁴ J·s ; 1 eV = 1,60 × 10⁻¹⁹ J.">
      <T x={150} y={20} s={14}>le photon, grain de lumière</T>
      {[0, 1, 2].map(i => <g key={i}><path d={ondul(30 + i * 86, 60, 100 + i * 86, 60, 3, 7)} fill="none" stroke={['#dc2626', '#16a34a', '#7c3aed'][i]} strokeWidth="2.6" /></g>)}
      <T x={150} y={98} s={12.5} c={COUL.txt2} w={600}>rouge → vert → violet : f et E augmentent</T>
      <T x={150} y={130} s={16} c={COUL.bleu}>E = h × f</T>
      <T x={150} y={156} s={12.5} w={600}>h = 6,63 × 10⁻³⁴ J·s ; E en J, f en Hz</T>
      <T x={150} y={180} s={12.5} w={600}>1 eV = 1,60 × 10⁻¹⁹ J</T>
    </svg>);
}
export function CarteNiveaux() {
  return (
    <svg viewBox="0 0 300 200" style={cs} role="img" aria-label="Niveaux d’énergie quantifiés : en passant d’un niveau haut à un niveau bas, l’atome émet un photon d’énergie égale à la différence ; il absorbe un photon de même énergie pour monter ; λ = h × c divisé par ΔE.">
      <T x={150} y={20} s={14}>niveaux d’énergie quantifiés</T>
      {[[56, 'émission', COUL.orange, true], [166, 'absorption', COUL.bleu, false]].map(([x, n, c, em]) => <g key={n}>
        <line x1={x - 30} x2={x + 50} y1={56} y2={56} stroke={COUL.bleu} strokeWidth="2.2" /><line x1={x - 30} x2={x + 50} y1={130} y2={130} stroke={COUL.txt} strokeWidth="3" />
        {em ? <Fl x1={x} y1={58} x2={x} y2={128} c={c} w={3} /> : <Fl x1={x} y1={128} x2={x} y2={58} c={c} w={3} />}
        <path d={em ? ondul(x + 8, 92, x + 52, 112, 3, 4) : ondul(x - 44, 112, x - 6, 92, 3, 4)} fill="none" stroke="#16a34a" strokeWidth="2.4" />
        <T x={x + 10} y={152} s={12.5} c={c}>{n}</T></g>)}
      <T x={292} y={60} s={12.5} c={COUL.bleu} a="end">E haut</T><T x={292} y={134} s={12.5} a="end">E bas</T>
      <T x={150} y={180} s={13} c={COUL.bleu}>E photon = ΔE ; λ = h c divisé par ΔE</T>
    </svg>);
}
