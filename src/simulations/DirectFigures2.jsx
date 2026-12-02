/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 2ᵉ série (voir DirectFigures.jsx pour les règles).
//  Règle d'or : le schéma montre la situation et les données de l'énoncé, jamais la réponse.
//  Animations : discrètes (classe « dfa »), coupées si le système demande moins de mouvement.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, TXT, COTE, GRIS, EAU, Texte, Fleche, Cadre, CSS_ANIM } from './figuresCommun';

const BLEU = '#2563eb', VERT = '#16a34a', VIOLET = '#7c3aed', ROUGE = '#dc2626';
const Rond = ({ x, y, lettre }) => <g><circle cx={x} cy={y} r="13" fill="#fff" stroke={MUR} strokeWidth="2.5" /><Texte x={x} y={y + 5.5} gras taille={15}>{lettre}</Texte></g>;
const Axes = ({ x0, x1, y0, y1 }) => <g stroke={MUR} strokeWidth="3" strokeLinecap="round"><line x1={x0} y1={y0} x2={x1} y2={y0} /><line x1={x0} y1={y0} x2={x0} y2={y1} /></g>;
// Trait qui se dessine tout seul (une fois) : la longueur est donnée à la louche, le tracé est complet si l'animation est coupée
const Trace = ({ d, points, c = COTE, l = 800, w = 3.5, retard = 0 }) => {
  const props = { fill: 'none', stroke: c, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round', className: 'dfa', style: { strokeDasharray: l, strokeDashoffset: 0, animation: `dfa-trace 1.6s ease-out ${retard}s both` } };
  return d ? <path d={d} {...props} /> : <polyline points={points} {...props} />;
};
const TRACE_CSS = `@keyframes dfa-trace { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } } ${CSS_ANIM}`;

// ── Chromatographie sur couche mince ───────────────────────────────────────
function CcmPlaque() {
  // 25 px par cm : dépôt à 240, tache à 2,0 cm (190), front à 8,0 cm (40)
  return (
    <Cadre hauteur={290} titre="Plaque de chromatographie sur couche mince après élution. Ligne de dépôt en bas, front de l’éluant à 8,0 cm de la ligne de dépôt, une tache à 2,0 cm de la ligne de dépôt.">
      <rect x="150" y="20" width="140" height="240" rx="4" fill="#f8fafc" stroke={MUR} strokeWidth="3" />
      <line x1="150" y1="240" x2="290" y2="240" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4" /><Texte x={142} y={245} anchor="end" c={GRIS} taille={14}>dépôt</Texte>
      <line x1="150" y1="40" x2="290" y2="40" stroke={BLEU} strokeWidth="2.5" /><Texte x={142} y={45} anchor="end" c={BLEU} taille={14}>front</Texte>
      <ellipse cx="220" cy="190" rx="17" ry="12" fill="#a855f7" opacity="0.85" /><circle cx="220" cy="240" r="3.5" fill={MUR} />
      <Fleche x1={322} y1={240} x2={322} y2={40} double /><Texte x={334} y={146} anchor="start" c={COTE} gras>8,0 cm</Texte>
      <Fleche x1={172} y1={240} x2={172} y2={190} double /><Texte x={182} y={226} anchor="start" c={COTE} gras taille={14}>2,0 cm</Texte>
      <Texte x={220} y={282} c={GRIS} taille={13}>plaque après élution</Texte>
    </Cadre>);
}
function CcmComparaison() {
  return (
    <Cadre hauteur={290} titre="Plaque de chromatographie après élution. Deux dépôts : l’espèce naturelle à gauche et l’espèce synthétisée à droite. Chacun donne une seule tache, à la même hauteur sur la plaque.">
      <rect x="100" y="20" width="240" height="225" rx="4" fill="#f8fafc" stroke={MUR} strokeWidth="3" />
      <line x1="100" y1="205" x2="340" y2="205" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4" />
      <line x1="100" y1="45" x2="340" y2="45" stroke={BLEU} strokeWidth="2.5" />
      <line x1="125" y1="130" x2="315" y2="130" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 5" />
      {[170, 270].map(x => <g key={x}><circle cx={x} cy="205" r="3.5" fill={MUR} /><ellipse cx={x} cy="130" rx="17" ry="12" fill="#a855f7" opacity="0.85" /></g>)}
      <Texte x={170} y={268} gras>naturelle</Texte><Texte x={270} y={268} gras>synthétisée</Texte>
      <Texte x={345} y={50} anchor="start" c={BLEU} taille={14}>front</Texte>
    </Cadre>);
}

// ── Changement d'état : courbe de chauffage avec palier ────────────────────
function PalierEbullition() {
  const y = T => 200 - (T - 20) * 1.6;
  return (
    <Cadre hauteur={250} titre="Température d’un liquide chauffé en fonction du temps : elle augmente jusqu’à 100 degrés Celsius puis reste constante, formant un palier, pendant l’ébullition.">
      <style>{TRACE_CSS}</style>
      <Axes x0={60} x1={420} y0={200} y1={28} />
      <line x1="56" y1={y(100)} x2="400" y2={y(100)} stroke="#94a3b8" strokeWidth="2" strokeDasharray="7 5" />
      <Texte x={50} y={y(100) + 5} anchor="end">100</Texte><Texte x={50} y={205} anchor="end">20</Texte>
      <Texte x={64} y={22} anchor="start" c={GRIS} taille={13}>T (°C)</Texte><Texte x={420} y={226} anchor="end" c={GRIS} taille={13}>temps (min)</Texte>
      <Trace points={`60,200 200,${y(100)} 400,${y(100)}`} />
    </Cadre>);
}

// ── Montage à reflux ────────────────────────────────────────────────────────
function RefluxMontage() {
  return (
    <Cadre hauteur={340} titre="Montage de chauffage à reflux : un chauffe-ballon, un ballon contenant le mélange réactionnel, surmonté d’un réfrigérant vertical à eau. Deux tuyaux d’eau, repérés A en haut et B en bas, sont fixés sur le réfrigérant.">
      <style>{`@keyframes dfa-bulle { 0% { transform: translateY(0); opacity: 0.9; } 100% { transform: translateY(-34px); opacity: 0; } } .dfa-b { animation: dfa-bulle 2.2s ease-in infinite; } ${CSS_ANIM} @media (prefers-reduced-motion: reduce) { .dfa-b { animation: none; } }`}</style>
      <rect x="120" y="282" width="140" height="42" rx="8" fill="#475569" /><Texte x={190} y={309} c="#fff" taille={14}>chauffe-ballon</Texte>
      <circle cx="190" cy="236" r="48" fill="#fff" stroke={MUR} strokeWidth="4" />
      <path d="M144,246 a48,48 0 0 0 92,0 z" fill={EAU} />
      {[[172, 262, 0], [198, 268, 0.7], [214, 258, 1.4]].map(([x, y, r], i) => <circle key={i} className="dfa-b" cx={x} cy={y} r="4" fill="#fff" stroke="#60a5fa" strokeWidth="1.5" style={{ animationDelay: `${r}s` }} />)}
      <rect x="178" y="150" width="24" height="42" fill="#fff" stroke={MUR} strokeWidth="4" />
      <rect x="157" y="40" width="66" height="118" rx="4" fill={EAU} stroke={MUR} strokeWidth="4" />
      <rect x="179" y="30" width="22" height="134" fill="#fff" stroke={MUR} strokeWidth="3" />
      <line x1="223" y1="62" x2="285" y2="62" stroke={MUR} strokeWidth="9" strokeLinecap="round" /><line x1="223" y1="62" x2="285" y2="62" stroke={EAU} strokeWidth="4" strokeLinecap="round" />
      <line x1="157" y1="138" x2="95" y2="138" stroke={MUR} strokeWidth="9" strokeLinecap="round" /><line x1="157" y1="138" x2="95" y2="138" stroke={EAU} strokeWidth="4" strokeLinecap="round" />
      <Rond x={300} y={62} lettre="A" /><Rond x={80} y={138} lettre="B" />
      <Texte x={236} y={104} anchor="start" c={GRIS} taille={14}>réfrigérant</Texte>
      <Texte x={256} y={228} anchor="start" c={GRIS} taille={14}>ballon</Texte>
    </Cadre>);
}

// ── Position en fonction du temps ───────────────────────────────────────────
function GrapheXT() {
  const X = t => 50 + t * 44, Y = x => 210 - x * 9, f = t => 2 * t + 0.15 * (t - 2) * (t - 6);
  const pts = []; for (let t = 0; t <= 8; t += 0.2) pts.push(`${X(t).toFixed(1)},${Y(f(t)).toFixed(1)}`);
  return (
    <Cadre hauteur={260} titre="Graphique de la position x en mètres d’un mobile en fonction du temps t en secondes. Deux points sont repérés : x = 4,0 mètres à t = 2,0 secondes et x = 12 mètres à t = 6,0 secondes.">
      <style>{TRACE_CSS}</style>
      <Axes x0={50} x1={420} y0={210} y1={28} />
      {[0, 2, 4, 6, 8].map(t => <g key={t}><line x1={X(t)} y1="210" x2={X(t)} y2="216" stroke={MUR} strokeWidth="2" /><Texte x={X(t)} y={234} c={GRIS} taille={13}>{t}</Texte></g>)}
      {[0, 5, 10, 15].map(x => <g key={x}><line x1="44" y1={Y(x)} x2="50" y2={Y(x)} stroke={MUR} strokeWidth="2" /><Texte x={38} y={Y(x) + 5} anchor="end" c={GRIS} taille={13}>{x}</Texte></g>)}
      <Texte x={236} y={254} c={GRIS} taille={13}>t (s)</Texte><Texte x={56} y={22} anchor="start" c={GRIS} taille={13}>x (m)</Texte>
      <Trace points={pts.join(' ')} />
      {[[2, 4], [6, 12]].map(([t, x]) => <g key={t}>
        <line x1={X(t)} y1="210" x2={X(t)} y2={Y(x)} stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" /><line x1="50" y1={Y(x)} x2={X(t)} y2={Y(x)} stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />
        <circle cx={X(t)} cy={Y(x)} r="6" fill={ROUGE} stroke="#fff" strokeWidth="1.5" />
        <Texte x={X(t)} y={196} c={ROUGE} gras taille={14}>{t}</Texte><Texte x={72} y={Y(x) - 6} c={ROUGE} gras taille={14}>{x}</Texte></g>)}
    </Cadre>);
}

// ── Diagramme de distribution d'un diacide ──────────────────────────────────
function DistributionDiacide() {
  const X = ph => 50 + ph * 52, Y = a => 210 - a * 170, ka1 = 10 ** -1.2, ka2 = 10 ** -4.2;
  const al = ph => { const h = 10 ** -ph, D = h * h + ka1 * h + ka1 * ka2; return [h * h / D, ka1 * h / D, ka1 * ka2 / D]; };
  const c = [[], [], []]; for (let ph = 0; ph <= 7.001; ph += 0.1) al(ph).forEach((a, i) => c[i].push(`${X(ph).toFixed(1)},${Y(a).toFixed(1)}`));
  return (
    <Cadre hauteur={270} titre="Diagramme de distribution d’un diacide H₂A en fonction du pH : la proportion de H₂A décroît quand le pH augmente, celle de HA⁻ passe par un maximum, celle de A²⁻ croît. Les courbes se croisent en deux points.">
      <style>{TRACE_CSS}</style>
      <Axes x0={50} x1={420} y0={210} y1={28} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(p => <g key={p}><line x1={X(p)} y1="210" x2={X(p)} y2="216" stroke={MUR} strokeWidth="2" /><Texte x={X(p)} y={234} c={GRIS} taille={13}>{p}</Texte></g>)}
      {[0, 0.5, 1].map(a => <g key={a}><line x1="44" y1={Y(a)} x2="50" y2={Y(a)} stroke={MUR} strokeWidth="2" /><Texte x={38} y={Y(a) + 5} anchor="end" c={GRIS} taille={13}>{String(a).replace('.', ',')}</Texte></g>)}
      <Texte x={236} y={262} c={GRIS} taille={13}>pH</Texte><Texte x={56} y={22} anchor="start" c={GRIS} taille={13}>proportion de l’espèce</Texte>
      <Trace points={c[0].join(' ')} c={BLEU} /><Trace points={c[1].join(' ')} c={COTE} retard={0.2} /><Trace points={c[2].join(' ')} c={VERT} retard={0.4} />
      <Texte x={X(0.45)} y={Y(0.93)} c={BLEU} gras>H₂A</Texte><Texte x={X(3.2)} y={Y(0.93)} c={COTE} gras>HA⁻</Texte><Texte x={X(6.4)} y={Y(0.8)} c={VERT} gras>A²⁻</Texte>
      {[[1.2, 0], [4.2, 1]].map(([p, k]) => <circle key={p} cx={X(p)} cy={Y(al(p)[k])} r="5.5" fill="#fff" stroke={MUR} strokeWidth="2.5" />)}
    </Cadre>);
}

// ── Diagramme de chromaticité xy (CIE 1931) ─────────────────────────────────
const LOCUS = [[380, .1741, .0050], [460, .1440, .0297], [470, .1241, .0578], [480, .0913, .1327], [490, .0454, .2950], [500, .0082, .5384], [510, .0139, .7502], [520, .0743, .8338], [530, .1547, .8059], [540, .2296, .7543], [550, .3016, .6923], [560, .3731, .6245], [570, .4441, .5547], [580, .5125, .4866], [590, .5752, .4242], [600, .6270, .3725], [610, .6658, .3340], [620, .6915, .3083], [640, .7190, .2809], [700, .7347, .2653]];
const GX = x => 62 + x * 500, GY = y => 384 - y * 400;
function XyChromaticite() {
  const contour = LOCUS.map(([, x, y]) => `${GX(x).toFixed(1)},${GY(y).toFixed(1)}`).join(' ');
  const W = [0.3127, 0.3290], C = [0.46, 0.36];
  return (
    <Cadre largeur={470} hauteur={410} titre="Diagramme de chromaticité xy : le contour en forme de fer à cheval est gradué en longueurs d’onde de 460 à 620 nanomètres, fermé en bas par la droite des pourpres. Le point W, blanc de référence, est près du centre ; le point C est une couleur orangée située à droite de W.">
      <defs>
        <clipPath id="dfa-xy-clip"><polygon points={contour} /></clipPath>
        <filter id="dfa-xy-flou" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      <polygon points={contour} fill="#f1f5f9" />
      <g clipPath="url(#dfa-xy-clip)"><g filter="url(#dfa-xy-flou)">
        {[[.15, .06, 80, '#3b5bff'], [.06, .55, 100, '#10b981'], [.25, .72, 80, '#65d12b'], [.46, .5, 70, '#fde047'], [.65, .32, 80, '#f97316'], [.7, .28, 50, '#ef4444'], [.31, .33, 95, '#ffffff'], [.2, .25, 55, '#38bdf8']].map(([x, y, r, c], i) => <circle key={i} cx={GX(x)} cy={GY(y)} r={r} fill={c} opacity={0.88} />)}
      </g></g>
      <polygon points={contour} fill="none" stroke={MUR} strokeWidth="3" strokeLinejoin="round" />
      <g stroke="#94a3b8" strokeWidth="1.5"><line x1="62" y1="384" x2="440" y2="384" /><line x1="62" y1="384" x2="62" y2="30" /></g>
      {[0.2, 0.4, 0.6].map(v => <g key={v}><Texte x={GX(v)} y={404} c={GRIS} taille={13}>{String(v).replace('.', ',')}</Texte><line x1={GX(v)} y1="384" x2={GX(v)} y2="389" stroke="#94a3b8" strokeWidth="1.5" /></g>)}
      {[0.2, 0.4, 0.6, 0.8].map(v => <Texte key={v} x={54} y={GY(v) + 5} anchor="end" c={GRIS} taille={13}>{String(v).replace('.', ',')}</Texte>)}
      <Texte x={436} y={376} anchor="end" c={GRIS} taille={13} gras>x</Texte><Texte x={70} y={38} anchor="start" c={GRIS} taille={13} gras>y</Texte>
      {[[480, -1, -.2], [500, -1, 0], [520, -.6, -.8], [540, 0, -1], [560, .6, -.8], [580, 1, -.5], [600, 1, -.1], [620, 1, .3]].map(([nm, dx, dy]) => {
        const p = LOCUS.find(l => l[0] === nm); const x = GX(p[1]), y = GY(p[2]);
        return <g key={nm}><circle cx={x} cy={y} r="3.2" fill={MUR} /><Texte x={x + dx * 26} y={y + dy * 18 + 5} anchor={dx > 0.3 ? 'start' : dx < -0.3 ? 'end' : 'middle'} c={TXT} taille={13}>{nm}</Texte></g>;
      })}
      <Texte x={GX(.7)} y={GY(.2)} anchor="start" c={GRIS} taille={12}>nm</Texte>
      <circle cx={GX(W[0])} cy={GY(W[1])} r="7" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={GX(W[0]) - 14} y={GY(W[1]) + 18} gras>W</Texte>
      <circle cx={GX(C[0])} cy={GY(C[1])} r="7" fill={COTE} stroke="#fff" strokeWidth="2" /><Texte x={GX(C[0]) + 6} y={GY(C[1]) + 24} gras c={COTE}>C</Texte>
    </Cadre>);
}

// ── Lignes de champ électrique de deux charges opposées ─────────────────────
function ChampLignes() {
  const P = [150, 150], N = [290, 150];
  const champ = (x, y) => { const f = ([cx, cy], q) => { const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy, r3 = r2 * Math.sqrt(r2); return [q * dx / r3, q * dy / r3]; }; const a = f(P, 1), b = f(N, -1); return [a[0] + b[0], a[1] + b[1]]; };
  const lignes = [];
  for (let k = 0; k < 14; k++) {
    const th = (k / 14) * 2 * Math.PI + 0.22; let x = P[0] + 17 * Math.cos(th), y = P[1] + 17 * Math.sin(th); const pts = [[x, y]];
    for (let i = 0; i < 700; i++) {
      const [ex, ey] = champ(x, y), n = Math.hypot(ex, ey) || 1; x += 3 * ex / n; y += 3 * ey / n; pts.push([x, y]);
      if (Math.hypot(x - N[0], y - N[1]) < 17 || x < 8 || x > 432 || y < 8 || y > 292) break;
    }
    lignes.push(pts);
  }
  const fl = pts => { const i = Math.floor(pts.length * 0.5), a = pts[i - 1], b = pts[i + 1] || pts[i], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return <polygon points="0,0 -11,-5 -11,5" fill={BLEU} transform={`translate(${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}) rotate(${ang.toFixed(1)})`} />; };
  return (
    <Cadre hauteur={300} titre="Carte de lignes de champ électrique de deux charges opposées : une charge positive à gauche, une charge négative à droite. Les lignes partent de la charge positive et arrivent sur la charge négative. Trois points sont repérés : A près de la charge positive, B entre les deux charges, C loin au-dessus.">
      {lignes.map((pts, i) => <g key={i}><polyline points={pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')} fill="none" stroke={BLEU} strokeWidth="2" />{fl(pts)}</g>)}
      <circle cx={P[0]} cy={P[1]} r="17" fill="#fecaca" stroke={ROUGE} strokeWidth="3" /><Texte x={P[0]} y={P[1] + 8} taille={26} gras c={ROUGE}>+</Texte>
      <circle cx={N[0]} cy={N[1]} r="17" fill="#bfdbfe" stroke={BLEU} strokeWidth="3" /><Texte x={N[0]} y={N[1] + 8} taille={26} gras c={BLEU}>−</Texte>
      {[['A', 112, 150], ['B', 220, 150], ['C', 232, 64]].map(([l, x, y]) => <g key={l}><circle cx={x} cy={y} r="5" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={x} y={y - 12} gras>{l}</Texte></g>)}
    </Cadre>);
}

// ── Proton entre deux plaques chargées ──────────────────────────────────────
function ChampProton() {
  return (
    <Cadre hauteur={240} titre="Deux plaques parallèles verticales : la plaque de gauche est chargée positivement, celle de droite négativement. Entre elles, un champ électrostatique uniforme E dirigé vers la droite. Un proton, de charge positive, est placé au milieu.">
      <rect x="92" y="28" width="12" height="184" rx="3" fill="#fecaca" stroke={ROUGE} strokeWidth="2.5" /><rect x="336" y="28" width="12" height="184" rx="3" fill="#bfdbfe" stroke={BLEU} strokeWidth="2.5" />
      {[48, 84, 120, 156, 192].map(y => <g key={y}><Texte x={78} y={y + 6} c={ROUGE} gras taille={20}>+</Texte><Texte x={362} y={y + 6} c={BLEU} gras taille={22}>−</Texte></g>)}
      {[50, 85, 155, 190].map(y => <Fleche key={y} x1={116} y1={y} x2={324} y2={y} c="#64748b" l={10} />)}
      <Texte x={220} y={72} gras c="#475569">E</Texte>
      <circle cx="220" cy="120" r="17" fill="#fecaca" stroke={ROUGE} strokeWidth="3" /><Texte x={220} y={128} taille={22} gras c={ROUGE}>+</Texte>
      <Texte x={246} y={126} anchor="start" c={TXT} taille={14}>proton</Texte>
    </Cadre>);
}

// ── Pendule lâché d'une hauteur h ───────────────────────────────────────────
function PenduleHauteur() {
  const O = [220, 28], L = 190, th = 40 * Math.PI / 180, bx = O[0] - L * Math.sin(th), by = O[1] + L * Math.cos(th), bas = O[1] + L;
  return (
    <Cadre hauteur={270} titre="Pendule simple sans frottement : une bille au bout d’un fil, lâchée sans vitesse d’une position sur le côté, située à une hauteur h au-dessus du point le plus bas de sa trajectoire.">
      <style>{`@keyframes dfa-swing { from { transform: rotate(40deg); } to { transform: rotate(-40deg); } } .dfa-p { transform-origin: ${O[0]}px ${O[1]}px; transform: rotate(40deg); animation: dfa-swing 2.4s ease-in-out infinite alternate; } ${CSS_ANIM} @media (prefers-reduced-motion: reduce) { .dfa-p { animation: none; } }`}</style>
      <line x1="150" y1={O[1]} x2="290" y2={O[1]} stroke={MUR} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${bx},${by} A${L},${L} 0 0 0 ${O[0] + L * Math.sin(th)},${by}`} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
      <line x1={bx - 38} y1={bas} x2={O[0] + 60} y2={bas} stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
      <Fleche x1={bx - 26} y1={bas} x2={bx - 26} y2={by} c={COTE} double /><Texte x={bx - 38} y={(bas + by) / 2 + 6} anchor="end" c={COTE} gras taille={18}>h</Texte>
      <g className="dfa dfa-p"><line x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] + L} stroke={MUR} strokeWidth="2.5" /><circle cx={O[0]} cy={O[1] + L} r="15" fill="#f59e0b" stroke={MUR} strokeWidth="3" /></g>
      <circle cx={O[0]} cy={O[1]} r="5" fill={MUR} />
    </Cadre>);
}

// ── Seringue : compression d'un gaz ─────────────────────────────────────────
function Seringue() {
  const part = (i, x0, w, y0, h) => [x0 + 8 + (((i * 37) % 100) / 100) * (w - 16), y0 + 8 + (((i * 61) % 100) / 100) * (h - 16)];
  const dessin = (y0, V, etiquette) => {
    const x0 = 100, w = V * 4.1;
    return <g>
      <rect x={x0 - 30} y={y0 + 17} width="30" height="16" fill="#e2e8f0" stroke={MUR} strokeWidth="2.5" />
      <rect x={x0} y={y0} width="250" height="50" fill="#fff" stroke={MUR} strokeWidth="3.5" />
      <rect x={x0} y={y0 + 2} width={w} height="46" fill="#e0f2fe" />
      {Array.from({ length: 14 }, (_, i) => { const [x, y] = part(i, x0, w, y0 + 2, 46); return <circle key={i} cx={x} cy={y} r="3.4" fill="#0369a1" />; })}
      <rect x={x0 + w} y={y0 + 2} width="9" height="46" fill={MUR} /><line x1={x0 + w + 9} y1={y0 + 25} x2={x0 + 262} y2={y0 + 25} stroke={MUR} strokeWidth="5" /><rect x={x0 + 262} y={y0 + 8} width="9" height="34" rx="3" fill={MUR} />
      <Texte x={x0 + 125} y={y0 - 10} gras>{etiquette}</Texte>
    </g>;
  };
  return (
    <Cadre hauteur={250} titre="Deux schémas d’une seringue contenant de l’air. Au-dessus, avant : volume 60 millilitres. En dessous, après avoir enfoncé le piston : volume 20 millilitres, avec les mêmes particules dans un volume plus petit. La pression finale est inconnue.">
      {dessin(40, 60, 'avant : V₁ = 60 mL · P₁ = 1,0×10⁵ Pa')}
      <Fleche x1={210} y1={102} x2={210} y2={136} c={COTE} l={10} /><Texte x={226} y={125} anchor="start" c={COTE} taille={14}>on enfonce le piston, T constante</Texte>
      {dessin(176, 20, 'après : V₂ = 20 mL · P₂ = ?')}
    </Cadre>);
}

// ── Caractéristique d'un générateur ─────────────────────────────────────────
function CaracteristiqueUI() {
  const pts = [[0.4, 0], [1.2, 0.06], [2.1, -0.05], [3.0, 0.05], [3.9, -0.04], [4.8, 0.03]];
  const X = i => 70 + i * 62, Y = u => 40 + (u) * 22;
  return (
    <Cadre hauteur={250} titre="Caractéristique d’une source : tension U en ordonnée en fonction de l’intensité I en abscisse. Les points mesurés s’alignent sur une droite décroissante, tracée à travers eux.">
      <style>{TRACE_CSS}</style>
      <Axes x0={70} x1={410} y0={210} y1={28} />
      <Texte x={236} y={242} c={GRIS} taille={14}>intensité I (A)</Texte><Texte x={76} y={22} anchor="start" c={GRIS} taille={14}>tension U (V)</Texte>
      <Trace points={`70,${Y(1)} 380,${Y(6.4)}`} c={COTE} />
      {pts.map(([i, e], k) => <circle key={k} cx={X(i)} cy={Y(1 + (i / 5) * 5.4 + e * 3)} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.5" />)}
    </Cadre>);
}

export const DESSINS_2 = {
  'ccm-plaque': CcmPlaque, 'ccm-comparaison': CcmComparaison, 'palier-ebullition': PalierEbullition, 'reflux-montage': RefluxMontage,
  'graphe-x-t': GrapheXT, 'distribution-diacide': DistributionDiacide, 'xy-chromaticite': XyChromaticite,
  'champ-lignes': ChampLignes, 'champ-proton': ChampProton, 'pendule-hauteur': PenduleHauteur, seringue: Seringue, 'caracteristique-ui': CaracteristiqueUI,
};
