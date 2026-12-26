/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 2ᵉ série (voir DirectFigures.jsx pour les règles).
//  Règle d'or : le schéma montre la situation et les données de l'énoncé, jamais la réponse.
//  Animations : discrètes (classe « dfa »), coupées si le système demande moins de mouvement.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, TXT, COTE, GRIS, EAU, Texte, Fleche, Paroi, Cadre, CSS_ANIM } from './figuresCommun';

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

// ── Lancer horizontal depuis une table (animé) ──────────────────────────────
function LancerHorizontal() {
  const chemin = 'M150,100 Q265,100 380,230';
  return (
    <Cadre hauteur={290} titre="Une bille quitte le bord d’une table de hauteur h = 0,80 mètre avec une vitesse horizontale v₀ = 4,0 mètres par seconde, puis tombe sur le sol en suivant une trajectoire courbe. La distance horizontale parcourue, la portée, est inconnue.">
      <style>{`@keyframes dfa-lancer { from { offset-distance: 0%; } to { offset-distance: 100%; } } .dfa-l { offset-path: path("${chemin}"); offset-distance: 0%; animation: dfa-lancer 2.2s ease-in infinite; } ${CSS_ANIM}`}</style>
      <line x1="20" y1="230" x2="420" y2="230" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <rect x="40" y="104" width="112" height="10" rx="2" fill="#d6b98c" stroke={MUR} strokeWidth="2.5" /><rect x="48" y="114" width="9" height="116" fill="#d6b98c" stroke={MUR} strokeWidth="2" /><rect x="135" y="114" width="9" height="116" fill="#d6b98c" stroke={MUR} strokeWidth="2" />
      <path d={chemin} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="7 6" />
      <circle className="dfa dfa-l" cx="0" cy="0" r="9" fill="#f59e0b" stroke={MUR} strokeWidth="2.5" />
      <Fleche x1={160} y1={84} x2={214} y2={84} c={COTE} /><Texte x={218} y={76} anchor="start" c={COTE} gras taille={14}>v₀ = 4,0 m·s⁻¹</Texte>
      <Fleche x1={30} y1={114} x2={30} y2={230} double /><Texte x={100} y={176} gras taille={13} c={COTE}>h = 0,80 m</Texte>
      <Fleche x1={150} y1={254} x2={380} y2={254} double /><Texte x={265} y={276} gras c={COTE}>portée d = ?</Texte>
    </Cadre>);
}

// ── Mouvement circulaire : repère de Frenet ─────────────────────────────────
function MouvementCirculaire() {
  const C = [220, 140], R = 100, a = -40 * Math.PI / 180, M = [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)];
  const t = [-Math.sin(a), Math.cos(a)], n = [-Math.cos(a), -Math.sin(a)];
  const bout = (v, k) => [M[0] + v[0] * k, M[1] + v[1] * k];
  const vt = bout(t, 78), tt = bout(t, 46), nn = bout(n, 34);
  return (
    <Cadre hauteur={280} titre="Un point M décrit un cercle de centre O et de rayon R. Au point M sont représentés le vecteur vitesse, tangent au cercle, et les deux vecteurs du repère de Frenet : u t, tangent à la trajectoire, et u n, perpendiculaire à la trajectoire et dirigé vers le centre du cercle.">
      <circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke="#94a3b8" strokeWidth="2.5" />
      <line x1={C[0]} y1={C[1]} x2={M[0]} y2={M[1]} stroke={GRIS} strokeWidth="2" strokeDasharray="6 5" /><circle cx={C[0]} cy={C[1]} r="4" fill={MUR} /><Texte x={C[0] - 4} y={C[1] + 22} gras>O</Texte>
      <Texte x={(C[0] + M[0]) / 2 + 12} y={(C[1] + M[1]) / 2 + 26} anchor="start" c={GRIS} gras taille={16}>R</Texte>
      <Fleche x1={M[0]} y1={M[1]} x2={vt[0]} y2={vt[1]} c={COTE} /><Texte x={vt[0] + 12} y={vt[1] + 6} anchor="start" c={COTE} gras taille={17}>v</Texte>
      <Fleche x1={M[0]} y1={M[1]} x2={tt[0]} y2={tt[1]} c={BLEU} l={8} /><Texte x={tt[0] + 6} y={tt[1] - 14} anchor="start" c={BLEU} gras taille={15}>uₜ</Texte>
      <Fleche x1={M[0]} y1={M[1]} x2={nn[0]} y2={nn[1]} c={VERT} l={8} /><Texte x={nn[0] - 8} y={nn[1] - 4} anchor="end" c={VERT} gras taille={15}>uₙ</Texte>
      <circle cx={M[0]} cy={M[1]} r="7" fill={COTE} stroke="#fff" strokeWidth="2" /><Texte x={M[0] + 14} y={M[1] - 8} anchor="start" gras>M</Texte>
    </Cadre>);
}

// ── Particule chargée entre deux plaques (proton ou électron) ──────────────
function Plaques({ signe, nom }) {
  const pos = signe > 0;
  return (
    <Cadre hauteur={240} titre={`Deux plaques parallèles verticales : celle de gauche est chargée positivement, celle de droite négativement. Entre elles, un champ électrique uniforme E dirigé vers la droite. Un ${nom}, de charge ${pos ? 'positive' : 'négative'}, est placé au milieu.`}>
      <rect x="92" y="28" width="12" height="184" rx="3" fill="#fecaca" stroke={ROUGE} strokeWidth="2.5" /><rect x="336" y="28" width="12" height="184" rx="3" fill="#bfdbfe" stroke={BLEU} strokeWidth="2.5" />
      {[48, 84, 120, 156, 192].map(y => <g key={y}><Texte x={78} y={y + 6} c={ROUGE} gras taille={20}>+</Texte><Texte x={362} y={y + 6} c={BLEU} gras taille={22}>−</Texte></g>)}
      {[50, 85, 155, 190].map(y => <Fleche key={y} x1={116} y1={y} x2={324} y2={y} c="#64748b" l={10} />)}
      <Texte x={220} y={72} gras c="#475569">E</Texte>
      <circle cx="220" cy="120" r="17" fill={pos ? '#fecaca' : '#bfdbfe'} stroke={pos ? ROUGE : BLEU} strokeWidth="3" /><Texte x={220} y={129} taille={24} gras c={pos ? ROUGE : BLEU}>{pos ? '+' : '−'}</Texte>
      <Texte x={246} y={126} anchor="start" c={TXT} taille={14}>{nom}</Texte>
    </Cadre>);
}
const ChampProton = () => <Plaques signe={1} nom="proton" />;
const ChampElectron = () => <Plaques signe={-1} nom="électron" />;

// ── Réservoir qui se vide par un orifice (animé) ───────────────────────────
function JetTorricelli() {
  return (
    <Cadre hauteur={270} titre="Un grand réservoir ouvert, rempli d’eau, se vide par un petit orifice percé dans sa paroi latérale, à la profondeur h sous la surface libre. Un jet d’eau sort horizontalement puis retombe vers le sol.">
      <style>{`@keyframes dfa-jet { to { stroke-dashoffset: -36; } } .dfa-j { animation: dfa-jet 0.9s linear infinite; } ${CSS_ANIM}`}</style>
      <line x1="20" y1="242" x2="420" y2="242" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <rect x="62" y="64" width="158" height="164" fill={EAU} />
      <path d="M62,64 q19.75,-7 39.5,0 t39.5,0 t39.5,0 t39.5,0" fill="none" stroke="#0b4f94" strokeWidth="2.5" />
      <Paroi d="M62,30 L62,228 L220,228 L220,30" />
      <path d="M220,150 Q300,150 372,242" fill="none" stroke="#60a5fa" strokeWidth="7" strokeLinecap="round" strokeDasharray="22 14" className="dfa dfa-j" />
      <circle cx="220" cy="150" r="5" fill={COTE} stroke="#fff" strokeWidth="1.5" />
      <line x1="220" y1="64" x2="262" y2="64" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" /><line x1="220" y1="150" x2="262" y2="150" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
      <Fleche x1={254} y1={64} x2={254} y2={150} double /><Texte x={268} y={113} anchor="start" c={COTE} gras taille={18}>h</Texte>
      <Texte x={338} y={170} anchor="start" c={TXT} gras>v = ?</Texte>
      <Texte x={141} y={46} c={GRIS} taille={13}>air libre (P atm)</Texte>
    </Cadre>);
}

// ── Dispositif des fentes de Young ─────────────────────────────────────────
function YoungSchema() {
  const raies = []; for (let y = 34; y < 230; y += 3) raies.push(<rect key={y} x="372" y={y} width="22" height="3.2" fill="#dc2626" opacity={Math.cos(Math.PI * (y - 130) / 32) ** 2} />);
  return (
    <Cadre hauteur={270} titre="Dispositif des fentes de Young : un faisceau laser éclaire deux fentes distantes de b. Sur un écran placé à la distance D des fentes apparaissent des franges brillantes et sombres alternées ; l’interfrange i est la distance entre les centres de deux franges brillantes voisines.">
      <Fleche x1={16} y1={130} x2={92} y2={130} c="#ef4444" /><Texte x={56} y={116} c="#ef4444" taille={14} gras>laser</Texte>
      <path d="M140,118 L372,40 M140,118 L372,220 M140,142 L372,40 M140,142 L372,220" stroke="#fca5a5" strokeWidth="1.5" opacity="0.8" />
      <rect x="136" y="30" width="8" height="82" fill={MUR} /><rect x="136" y="124" width="8" height="12" fill={MUR} /><rect x="136" y="148" width="8" height="82" fill={MUR} />
      <rect x="368" y="30" width="30" height="200" fill="#0f172a" opacity="0.07" />{raies}
      <line x1="368" y1="30" x2="368" y2="230" stroke={MUR} strokeWidth="3" />
      <Fleche x1={118} y1={118} x2={118} y2={142} double l={6} /><Texte x={108} y={134} anchor="end" c={COTE} gras taille={16}>b</Texte>
      <Fleche x1={140} y1={248} x2={368} y2={248} double /><Texte x={254} y={266} c={COTE} gras taille={16}>D</Texte>
      <Fleche x1={414} y1={130} x2={414} y2={162} double l={6} /><Texte x={424} y={152} anchor="start" c={COTE} gras taille={16}>i</Texte>
    </Cadre>);
}

// ── Diffraction par une fente ──────────────────────────────────────────────
function DiffractionFente() {
  const prof = []; for (let y = -70; y <= 70; y += 2) { const u = y / 24, sinc = Math.abs(u) < 1e-6 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2; prof.push(`${(350 + 60 * sinc).toFixed(1)},${(130 + y).toFixed(1)}`); }
  return (
    <Cadre hauteur={260} titre="Diffraction d’un faisceau laser par une fente de largeur a. Le faisceau s’élargit après la fente ; sur l’écran, la tache centrale a une largeur L ; elle est vue depuis la fente sous un angle θ de part et d’autre de l’axe.">
      <Fleche x1={14} y1={130} x2={84} y2={130} c="#ef4444" /><Texte x={50} y={116} c="#ef4444" taille={14} gras>laser</Texte>
      <rect x="116" y="30" width="8" height="84" fill={MUR} /><rect x="116" y="146" width="8" height="84" fill={MUR} />
      <path d="M124,126 L350,60 L350,200 L124,134 Z" fill="#fecaca" opacity="0.7" />
      <line x1="124" y1="130" x2="350" y2="130" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
      <path d="M170,130 A46,46 0 0 0 164,108" fill="none" stroke={COTE} strokeWidth="2.5" /><Texte x={182} y={112} c={COTE} gras taille={16}>θ</Texte>
      <line x1="350" y1="20" x2="350" y2="240" stroke={MUR} strokeWidth="3" />
      <polyline points={prof.join(' ')} fill="none" stroke="#dc2626" strokeWidth="2.5" />
      <Fleche x1={338} y1={60} x2={338} y2={200} double l={7} /><Texte x={328} y={112} anchor="end" c={COTE} gras taille={16}>L</Texte>
      <Fleche x1={104} y1={116} x2={104} y2={144} double l={6} /><Texte x={96} y={134} anchor="end" c={COTE} gras taille={16}>a</Texte>
    </Cadre>);
}

// ── Effet photoélectrique (animé) ──────────────────────────────────────────
function EffetPhotoelectrique() {
  const onde = (x, y, k) => <path key={k} className="dfa dfa-ph" d={`M${x},${y} q6,-8 12,0 t12,0 t12,0 t12,0`} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: `${k * 0.45}s` }} />;
  return (
    <Cadre hauteur={250} titre="Une lumière de fréquence ν, représentée par des photons, éclaire une plaque métallique. On cherche à savoir si des électrons sont arrachés au métal.">
      <style>{`@keyframes dfa-ph { 0% { transform: translate(0,0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate(86px,58px); opacity: 0.2; } } .dfa-ph { animation: dfa-ph 1.8s ease-in infinite; } ${CSS_ANIM}`}</style>
      <rect x="150" y="172" width="240" height="40" rx="5" fill="#94a3b8" stroke={MUR} strokeWidth="3" /><Texte x={270} y={198} c="#fff" gras>plaque métallique</Texte>
      {[[40, 30, 0], [70, 58, 1], [110, 20, 2]].map(([x, y, k]) => onde(x, y, k))}
      <Texte x={56} y={118} anchor="start" c="#b45309" gras taille={16}>lumière de fréquence ν</Texte>
      <Texte x={270} y={146} c={GRIS} taille={15}>des électrons e⁻ sont-ils éjectés ?</Texte>
    </Cadre>);
}

// ── Formule topologique ────────────────────────────────────────────────────
function FormuleTopologique() {
  return (
    <Cadre hauteur={200} titre="Formule topologique d’une molécule : une ligne brisée en zigzag de cinq segments, terminée à droite par un groupe OH.">
      <polyline points="40,150 100,110 160,150 220,110 280,150 340,110" fill="none" stroke={MUR} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      <line x1="340" y1="110" x2="372" y2="86" stroke={MUR} strokeWidth="4.5" strokeLinecap="round" /><Texte x={392} y={90} gras taille={24}>OH</Texte>
      <Texte x={200} y={186} c={GRIS} taille={14}>formule topologique</Texte>
    </Cadre>);
}

// ── Premier principe : travail et transfert thermique ──────────────────────
function PremierPrincipe() {
  return (
    <Cadre hauteur={220} titre="Un système, un gaz, représenté par un rectangle. Il reçoit un travail W égal à plus 200 joules, flèche entrante à gauche, et cède un transfert thermique Q de 50 joules, flèche sortante à droite. La variation d’énergie interne ΔU est inconnue.">
      <rect x="150" y="50" width="140" height="110" rx="14" fill="#e0f2fe" stroke={MUR} strokeWidth="3.5" /><Texte x={220} y={96} gras taille={17}>gaz</Texte><Texte x={220} y={128} gras c={COTE} taille={17}>ΔU = ?</Texte>
      <Fleche x1={30} y1={105} x2={142} y2={105} c={VERT} l={12} /><Texte x={86} y={88} c={VERT} gras taille={16}>W = +200 J</Texte><Texte x={86} y={130} c={GRIS} taille={13}>travail reçu</Texte>
      <Fleche x1={298} y1={105} x2={410} y2={105} c={ROUGE} l={12} /><Texte x={354} y={88} c={ROUGE} gras taille={16}>Q cédé : 50 J</Texte><Texte x={354} y={130} c={GRIS} taille={13}>transfert thermique</Texte>
    </Cadre>);
}

// ── Lentille convergente : objet à 30 cm ───────────────────────────────────
function LentilleConjug() {
  const k = 5.5, O = 230, ax = 130;
  return (
    <Cadre hauteur={260} titre="Lentille mince convergente de distance focale 10 centimètres. Un objet AB est placé à 30 centimètres devant la lentille, sur l’axe optique. La position de l’image est inconnue.">
      <line x1="20" y1={ax} x2="425" y2={ax} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />
      <path d={`M${O},30 L${O},230`} stroke={MUR} strokeWidth="3.5" /><path d={`M${O - 9},46 L${O},28 L${O + 9},46 M${O - 9},214 L${O},232 L${O + 9},214`} fill="none" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <Fleche x1={O - 30 * k} y1={ax} x2={O - 30 * k} y2={ax - 56} c={COTE} /><Texte x={O - 30 * k} y={ax + 20} gras>A</Texte><Texte x={O - 30 * k} y={ax - 66} gras>B</Texte>
      {[[-10, 'F', 0], [10, 'F′', 0], [0, 'O', 14]].map(([d, l, dx]) => <g key={l}><circle cx={O + d * k} cy={ax} r="4.5" fill={MUR} /><Texte x={O + d * k + dx} y={ax + 20} gras>{l}</Texte></g>)}
      <Fleche x1={O} y1={196} x2={O - 30 * k} y2={196} double /><Texte x={O - 15 * k} y={190} c={COTE} gras taille={14}>OA = −30 cm</Texte>
      <Fleche x1={O} y1={216} x2={O + 10 * k} y2={216} double l={7} /><Texte x={O + 10 * k + 8} y={221} anchor="start" c={COTE} gras taille={14}>f′ = 10 cm</Texte>
      <Texte x={O + 105} y={90} gras c={COTE}>OA′ = ?</Texte>
      <Texte x={220} y={250} c={GRIS} taille={12}>schéma non à l’échelle verticalement</Texte>
    </Cadre>);
}

// ── Niveaux d'énergie d'un atome : émission d'un photon ────────────────────
function NiveauxEnergie() {
  return (
    <Cadre hauteur={250} titre="Diagramme de deux niveaux d’énergie d’un atome : un niveau à moins 1,5 électronvolt et un niveau plus bas à moins 3,4 électronvolts. L’atome passe du niveau supérieur au niveau inférieur en émettant un photon de longueur d’onde inconnue.">
      <style>{`@keyframes dfa-photon { 0%,100% { opacity: 0.55; } 50% { opacity: 1; } } .dfa-pho { animation: dfa-photon 1.4s ease-in-out infinite; } ${CSS_ANIM}`}</style>
      <line x1="60" y1="24" x2="60" y2="226" stroke={MUR} strokeWidth="3" /><Texte x={66} y={20} anchor="start" c={GRIS} taille={13}>E (eV)</Texte>
      <line x1="60" y1="70" x2="250" y2="70" stroke={MUR} strokeWidth="4" strokeLinecap="round" /><Texte x={258} y={76} anchor="start" gras>−1,5 eV</Texte>
      <line x1="60" y1="180" x2="250" y2="180" stroke={MUR} strokeWidth="4" strokeLinecap="round" /><Texte x={258} y={186} anchor="start" gras>−3,4 eV</Texte>
      <Fleche x1={110} y1={74} x2={110} y2={176} c={VERT} l={11} /><Texte x={120} y={168} anchor="start" c={VERT} gras taille={14}>transition</Texte>
      <path className="dfa dfa-pho" d="M150,82 q8,-12 16,0 t16,0 t16,0 t16,0 t16,0 t16,0" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" transform="rotate(32 150 82)" />
      <Texte x={300} y={134} anchor="start" c="#b45309" gras>photon émis : λ = ?</Texte>
    </Cadre>);
}

// ── Spectres de raies (émission, absorption) ───────────────────────────────
const couleurLambda = l => {
  let r = 0, g = 0, b = 0;
  if (l >= 380 && l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else if (l <= 750) { r = 1; }
  const f = l < 420 ? 0.35 + 0.65 * (l - 380) / 40 : l > 700 ? 0.35 + 0.65 * (750 - l) / 50 : 1;
  return `rgb(${Math.round(255 * r * f)},${Math.round(255 * g * f)},${Math.round(255 * b * f)})`;
};
const XL = l => 30 + (l - 380) * (380 / 370);
const RAIES_H = [410, 434, 486, 656];
function SpectreRaies({ absorption }) {
  const bandes = []; for (let l = 380; l < 750; l += 2) bandes.push(<rect key={l} x={XL(l)} y="30" width="2.6" height="96" fill={couleurLambda(l)} />);
  return (
    <Cadre hauteur={190} titre={absorption ? 'Spectre d’absorption : un fond coloré continu, du violet au rouge, traversé par quatre fines raies noires.' : 'Spectre d’émission : un fond noir sur lequel apparaissent quatre fines raies colorées, une violette, une bleue, une bleu-vert et une rouge.'}>
      {absorption ? <>{bandes}{RAIES_H.map(l => <rect key={l} x={XL(l) - 1.6} y="30" width="3.4" height="96" fill="#0f172a" />)}</>
        : <><rect x="30" y="30" width="380" height="96" fill="#0f172a" />{RAIES_H.map(l => <rect key={l} x={XL(l) - 1.8} y="30" width="3.6" height="96" fill={couleurLambda(l)} />)}</>}
      <rect x="30" y="30" width="380" height="96" fill="none" stroke={MUR} strokeWidth="2.5" />
      {[400, 500, 600, 700].map(l => <g key={l}><line x1={XL(l)} y1="126" x2={XL(l)} y2="134" stroke={MUR} strokeWidth="2" /><Texte x={XL(l)} y={152} c={GRIS} taille={13}>{l}</Texte></g>)}
      <Texte x={225} y={178} c={GRIS} taille={13}>λ (nm)</Texte>
    </Cadre>);
}
const SpectreEmission = () => <SpectreRaies absorption={false} />;
const SpectreAbsorption = () => <SpectreRaies absorption />;

// ── Lumière blanche à travers deux filtres ─────────────────────────────────
function FiltresJauneCyan() {
  return (
    <Cadre hauteur={220} titre="De la lumière blanche traverse successivement un filtre jaune puis un filtre cyan. Après le premier filtre, le faisceau est jaune ; la couleur du faisceau qui sort du second filtre est inconnue.">
      <rect x="20" y="85" width="105" height="40" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={72} y={110} gras taille={15}>blanche</Texte>
      <rect x="135" y="55" width="22" height="100" rx="3" fill="#fde047" stroke={MUR} strokeWidth="3" /><Texte x={146} y={178} gras taille={14}>filtre</Texte><Texte x={146} y={196} gras taille={14}>jaune</Texte>
      <rect x="157" y="85" width="85" height="40" fill="#fef08a" stroke={MUR} strokeWidth="3" /><Texte x={200} y={110} gras taille={15}>jaune</Texte>
      <rect x="252" y="55" width="22" height="100" rx="3" fill="#67e8f9" stroke={MUR} strokeWidth="3" /><Texte x={263} y={178} gras taille={14}>filtre</Texte><Texte x={263} y={196} gras taille={14}>cyan</Texte>
      <rect x="274" y="85" width="100" height="40" fill="#f1f5f9" stroke={MUR} strokeWidth="3" strokeDasharray="7 5" /><Texte x={324} y={113} gras taille={22} c={COTE}>?</Texte>
    </Cadre>);
}

// ── Cisaillement entre deux plaques (animé) ────────────────────────────────
function CisaillementPlaques() {
  return (
    <Cadre hauteur={230} titre="Un fluide est cisaillé entre deux plaques horizontales distantes de e = 2,0 millimètres. La plaque du haut avance vers la droite à la vitesse v = 0,50 mètre par seconde ; la plaque du bas est immobile. Le gradient de vitesse est inconnu.">
      <style>{`@keyframes dfa-cis { 0%,100% { transform: translateX(-10px); } 50% { transform: translateX(10px); } } .dfa-cis { animation: dfa-cis 2.4s ease-in-out infinite; } ${CSS_ANIM}`}</style>
      <rect x="70" y="92" width="300" height="56" fill="#fde68a" opacity="0.65" />
      {[0, 1, 2, 3].map(k => <Fleche key={k} x1={110 + k * 70} y1={100 + (3 - k) * 0 + 0} x2={110 + k * 70 + 14 + k * 11} y2={100} c="#b45309" l={7} />)}
      <rect x="70" y="148" width="300" height="16" fill="#94a3b8" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={190} c={GRIS} taille={14}>plaque fixe</Texte>
      <g className="dfa dfa-cis"><rect x="70" y="76" width="300" height="16" fill="#cbd5e1" stroke={MUR} strokeWidth="2.5" /><Fleche x1={236} y1={62} x2={330} y2={62} c={COTE} /><Texte x={284} y={50} c={COTE} gras taille={15}>v = 0,50 m·s⁻¹</Texte></g>
      <Fleche x1={58} y1={92} x2={58} y2={148} double l={7} /><Texte x={30} y={116} c={COTE} gras taille={15}>e =</Texte><Texte x={30} y={136} c={COTE} gras taille={15}>2,0 mm</Texte>
      <Texte x={386} y={125} anchor="start" gras c={COTE} taille={15}>γ̇ = ?</Texte>
    </Cadre>);
}

// ── Boucle d'hystérésis rhéologique ────────────────────────────────────────
function BoucleRheologie() {
  const aller = 'M60,200 C120,120 200,70 380,44', retour = 'M380,44 C250,76 150,148 60,200';
  return (
    <Cadre hauteur={250} titre="Courbe d’écoulement : contrainte de cisaillement en fonction du gradient de vitesse. Le gradient est d’abord augmenté, courbe aller, puis diminué, courbe retour. La courbe retour passe en dessous de la courbe aller.">
      <Axes x0={60} x1={410} y0={200} y1={20} />
      <Texte x={236} y={236} c={GRIS} taille={14}>gradient de vitesse γ̇</Texte><Texte x={24} y={116} c={GRIS} taille={14}>τ</Texte>
      <path d={aller} fill="none" stroke={BLEU} strokeWidth="4" strokeLinecap="round" /><path d={retour} fill="none" stroke={ROUGE} strokeWidth="4" strokeLinecap="round" />
      <Fleche x1={160} y1={104} x2={196} y2={80} c={BLEU} l={9} /><Fleche x1={250} y1={102} x2={206} y2={122} c={ROUGE} l={9} />
      <Texte x={190} y={64} c={BLEU} gras taille={15}>aller</Texte><Texte x={290} y={126} c={ROUGE} gras taille={15}>retour</Texte>
    </Cadre>);
}

// ── Courbe de réflectance ──────────────────────────────────────────────────
function CourbeReflectance() {
  const X = l => 70 + (l - 400) * (330 / 300), Y = r => 200 - r * 170;
  const pts = []; for (let l = 400; l <= 700; l += 5) { const r = 0.08 + 0.82 / (1 + Math.exp(-(l - 590) / 12)); pts.push(`${X(l).toFixed(1)},${Y(r).toFixed(1)}`); }
  return (
    <Cadre hauteur={250} titre="Courbe de réflectance d’un objet en fonction de la longueur d’onde, de 400 à 700 nanomètres : la réflectance est faible jusque vers 580 nanomètres, puis devient élevée entre 600 et 700 nanomètres.">
      <Axes x0={70} x1={410} y0={200} y1={20} />
      {[400, 500, 600, 700].map(l => <g key={l}><line x1={X(l)} y1="200" x2={X(l)} y2="207" stroke={MUR} strokeWidth="2" /><Texte x={X(l)} y={224} c={GRIS} taille={13}>{l}</Texte></g>)}
      {[0, 0.5, 1].map(r => <g key={r}><line x1="63" y1={Y(r)} x2="70" y2={Y(r)} stroke={MUR} strokeWidth="2" /><Texte x={58} y={Y(r) + 5} anchor="end" c={GRIS} taille={13}>{String(r).replace('.', ',')}</Texte></g>)}
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="4" strokeLinejoin="round" />
      <Texte x={240} y={246} c={GRIS} taille={13}>λ (nm)</Texte><Texte x={70} y={12} anchor="start" c={GRIS} taille={13}>réflectance</Texte>
    </Cadre>);
}

// ── Trajectoire parabolique (projectile lancé obliquement) ─────────────────
function TrajectoireParabole() {
  return (
    <Cadre hauteur={230} titre="Trajectoire parabolique d’un projectile lancé obliquement depuis le sol, au point O. Le point S est le sommet de la trajectoire, son point le plus haut. Le projectile retombe au sol à droite.">
      <line x1="20" y1="190" x2="420" y2="190" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <path d="M60,190 Q220,-10 380,190" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="8 6" />
      <circle cx="60" cy="190" r="6" fill={MUR} /><Texte x={60} y={212} gras>O</Texte>
      <circle cx="220" cy="90" r="9" fill="#f59e0b" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={68} gras taille={17}>S</Texte>
      <line x1="220" y1="99" x2="220" y2="190" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
    </Cadre>);
}

// ── Spectres de deux sources (continu, raies) ──────────────────────────────
function SpectresSources() {
  const bandes = []; for (let l = 380; l < 750; l += 2) bandes.push(<rect key={l} x={XL(l)} y="30" width="2.6" height="46" fill={couleurLambda(l)} />);
  return (
    <Cadre hauteur={250} titre="Deux spectres alignés sur la même échelle de longueurs d’onde. En haut, la lampe à incandescence : un spectre continu, du violet au rouge. En bas, le tube fluorescent : un fond noir avec quelques raies colorées.">
      <Texte x={30} y={22} anchor="start" gras taille={14}>lampe à incandescence</Texte>{bandes}<rect x="30" y="30" width="380" height="46" fill="none" stroke={MUR} strokeWidth="2.5" />
      <Texte x={30} y={112} anchor="start" gras taille={14}>tube fluorescent</Texte>
      <rect x="30" y="120" width="380" height="46" fill="#0f172a" />{[405, 436, 546, 578, 611].map(l => <rect key={l} x={XL(l) - 1.8} y="120" width="3.6" height="46" fill={couleurLambda(l)} />)}<rect x="30" y="120" width="380" height="46" fill="none" stroke={MUR} strokeWidth="2.5" />
      {[400, 500, 600, 700].map(l => <g key={l}><line x1={XL(l)} y1="166" x2={XL(l)} y2="174" stroke={MUR} strokeWidth="2" /><Texte x={XL(l)} y={192} c={GRIS} taille={13}>{l}</Texte></g>)}
      <Texte x={220} y={216} c={GRIS} taille={13}>λ (nm)</Texte>
    </Cadre>);
}

// ── Droites d'étalonnage (paramétrées) ─────────────────────────────────────
function Etalonnage({ pente, yMesure, xMax, yMax, xTicks, yTicks, xLab, yLab, xFmt, yFmt, yMesureTxt, titre }) {
  const X = x => 80 + (x / xMax) * 310, Y = y => 190 - (y / yMax) * 160;
  const xm = yMesure / pente;
  return (
    <Cadre hauteur={250} titre={titre}>
      <Axes x0={80} x1={410} y0={190} y1={20} />
      {xTicks.map(x => <g key={x}><line x1={X(x)} y1="190" x2={X(x)} y2="197" stroke={MUR} strokeWidth="2" /><Texte x={X(x)} y={214} c={GRIS} taille={13}>{xFmt(x)}</Texte></g>)}
      {yTicks.map(y => <g key={y}><line x1="73" y1={Y(y)} x2="80" y2={Y(y)} stroke={MUR} strokeWidth="2" /><Texte x={68} y={Y(y) + 5} anchor="end" c={GRIS} taille={13}>{yFmt(y)}</Texte></g>)}
      <line x1={X(0)} y1={Y(0)} x2={X(xMax)} y2={Y(pente * xMax)} stroke={BLEU} strokeWidth="4" strokeLinecap="round" />
      <line x1={X(0)} y1={Y(yMesure)} x2={X(xm)} y2={Y(yMesure)} stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" /><line x1={X(xm)} y1={Y(yMesure)} x2={X(xm)} y2="190" stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" />
      <circle cx={X(xm)} cy={Y(yMesure)} r="6" fill={COTE} stroke="#fff" strokeWidth="2" />
      <Texte x={88} y={Y(yMesure) - 8} anchor="start" c={COTE} gras taille={14}>{yMesureTxt}</Texte><Texte x={X(xm) + 10} y="176" anchor="start" c={COTE} gras taille={16}>c = ?</Texte>
      <Texte x={245} y={240} c={GRIS} taille={13}>{xLab}</Texte><Texte x={84} y={12} anchor="start" c={GRIS} taille={13}>{yLab}</Texte>
    </Cadre>);
}
const virg = v => String(v).replace('.', ',');
const EtalonnageSpectro = () => <Etalonnage pente={4200} yMesure={0.315} xMax={2.4e-4} yMax={1.05} xTicks={[0, 1e-4, 2e-4]} yTicks={[0, 0.5, 1]} xLab="c (mol·L⁻¹)" yLab="A" xFmt={x => x === 0 ? '0' : `${x / 1e-4}×10⁻⁴`} yFmt={virg} yMesureTxt="A = 0,315" titre="Droite d’étalonnage d’un colorant : l’absorbance A est proportionnelle à la concentration c, de 0 à 1 environ. Une solution a une absorbance mesurée de 0,315 ; sa concentration est à lire." />;
const EtalonnageKcl = () => <Etalonnage pente={15} yMesure={21} xMax={2.2} yMax={34} xTicks={[0, 1, 2]} yTicks={[0, 10, 20, 30]} xLab="c (mmol·L⁻¹)" yLab="σ (mS·m⁻¹)" xFmt={String} yFmt={String} yMesureTxt="σ = 21,0" titre="Droite d’étalonnage de solutions de chlorure de potassium : la conductivité σ est proportionnelle à la concentration c. La solution inconnue a une conductivité de 21,0 millisiemens par mètre ; sa concentration est à lire." />;
const EtalonnageSigma = () => <Etalonnage pente={10.6} yMesure={120} xMax={15} yMax={170} xTicks={[0, 5, 10, 15]} yTicks={[0, 50, 100, 150]} xLab="c (mmol·L⁻¹)" yLab="σ (mS·m⁻¹)" xFmt={String} yFmt={String} yMesureTxt="σ = 120" titre="Droite d’étalonnage : la conductivité σ est proportionnelle à la concentration c. Une solution a une conductivité de 120 millisiemens par mètre ; sa concentration est à lire." />;

// ── Courbe d'intégration RMN (trois paliers) ───────────────────────────────
function CourbeIntegration() {
  const u = 28, base = 200, paliers = [[70, 130, 2.0], [190, 250, 3.0], [310, 370, 1.0]];
  let h = 0; const d = [`M40,${base}`]; const cotes = [];
  paliers.forEach(([a, b, hp], k) => { d.push(`L${a},${base - h * u}`); const h2 = h + hp; d.push(`L${b},${base - h2 * u}`); cotes.push(<g key={k}><line x1={b + 8} y1={base - h * u} x2={b + 8} y2={base - h2 * u} stroke={COTE} strokeWidth="2.5" /><line x1={b + 3} y1={base - h * u} x2={b + 13} y2={base - h * u} stroke={COTE} strokeWidth="2" /><line x1={b + 3} y1={base - h2 * u} x2={b + 13} y2={base - h2 * u} stroke={COTE} strokeWidth="2" /><Texte x={b + 18} y={base - (h + hp / 2) * u + 5} anchor="start" c={COTE} gras taille={14}>{String(hp.toFixed(1)).replace('.', ',')} cm</Texte></g>); h = h2; });
  d.push(`L410,${base - h * u}`);
  return (
    <Cadre hauteur={250} titre="Courbe d’intégration d’un spectre RMN : trois paliers successifs de hauteurs 2,0 centimètres, 3,0 centimètres et 1,0 centimètre.">
      <path d={d.join(' ')} fill="none" stroke={BLEU} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <line x1="40" y1={base} x2="410" y2={base} stroke={MUR} strokeWidth="3" strokeLinecap="round" /><Texte x={225} y={226} c={GRIS} taille={13}>δ (ppm)</Texte>
      {cotes}
    </Cadre>);
}

// ── Chromatogramme avec étalon interne ─────────────────────────────────────
function ChromatogrammeEi() {
  const pic = (c, hau, l) => { const pts = []; for (let x = c - 40; x <= c + 40; x += 2) pts.push(`${x},${(190 - hau * Math.exp(-((x - c) ** 2) / (2 * l * l))).toFixed(1)}`); return pts.join(' '); };
  return (
    <Cadre hauteur={240} titre="Chromatogramme avec deux pics : le composé X, plus petit, et l’étalon interne, plus grand. Les aires de pics sont notées A X et A ei.">
      <polyline points={`40,190 ${pic(150, 70, 11)} 200,190 ${pic(300, 87.5, 11)} 360,190 410,190`} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round" />
      <line x1="40" y1="190" x2="410" y2="190" stroke={MUR} strokeWidth="3" strokeLinecap="round" /><Texte x={225} y={218} c={GRIS} taille={13}>temps de rétention</Texte>
      <Texte x={150} y={96} gras c={COTE} taille={15}>X (A_X)</Texte><Texte x={300} y={78} gras c={COTE} taille={15}>étalon interne (A_ei)</Texte>
    </Cadre>);
}

// ── Spectre de masse ───────────────────────────────────────────────────────
function SpectreMasse() {
  const X = m => 40 + (m - 30) * (370 / 60);
  const pics = [[39, 11], [50, 17], [51, 20], [52, 18], [77, 22], [78, 100], [79, 7]];
  return (
    <Cadre hauteur={250} titre="Spectre de masse : abondance relative en fonction du rapport m sur z. Le pic le plus intense est à m/z = 78, repéré comme pic moléculaire M plus point ; d’autres pics plus petits se trouvent à des valeurs inférieures.">
      <line x1="36" y1="200" x2="410" y2="200" stroke={MUR} strokeWidth="3" strokeLinecap="round" /><line x1="36" y1="200" x2="36" y2="24" stroke={MUR} strokeWidth="3" strokeLinecap="round" />
      {pics.map(([m, a]) => <line key={m} x1={X(m)} y1="200" x2={X(m)} y2={200 - a * 1.6} stroke={m === 78 ? COTE : BLEU} strokeWidth={m === 78 ? 5 : 4} />)}
      <Texte x={X(78)} y={32} c={COTE} gras taille={15}>M⁺• (m/z = 78)</Texte>
      {[40, 50, 60, 70, 80, 90].map(m => <g key={m}><line x1={X(m)} y1="200" x2={X(m)} y2="207" stroke={MUR} strokeWidth="2" /><Texte x={X(m)} y={224} c={GRIS} taille={13}>{m}</Texte></g>)}
      <Texte x={225} y={244} c={GRIS} taille={13}>m/z</Texte><Texte x={20} y={20} anchor="start" c={GRIS} taille={13}>abondance relative</Texte>
    </Cadre>);
}

// ── Courbe de défloculation d'un pigment ───────────────────────────────────
function CourbeDefloculation() {
  const X = t => 70 + t * 300, Y = v => 190 - v * 150;
  const pts = []; for (let t = 0.02; t <= 0.95; t += 0.03) pts.push(`${X(t).toFixed(1)},${Y(0.18 + 1.6 * (t - 0.8 * 0.5) ** 2 / 0.6).toFixed(1)}`);
  const xm = X(0.4);
  return (
    <Cadre hauteur={250} titre="Courbe de défloculation d’un pigment : la viscosité de la pâte diminue quand on ajoute du dispersant, passe par un minimum pour 0,80 gramme de dispersant pour 100 grammes de pigment, puis remonte.">
      <Axes x0={70} x1={420} y0={200} y1={20} />
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="4" strokeLinejoin="round" />
      <line x1={xm} y1="200" x2={xm} y2={Y(0.18)} stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" /><circle cx={xm} cy={Y(0.18)} r="6" fill={COTE} stroke="#fff" strokeWidth="2" />
      <Texte x={xm} y="222" c={COTE} gras taille={14}>0,80</Texte>
      <Texte x={245} y={244} c={GRIS} taille={13}>dispersant (g pour 100 g de pigment)</Texte><Texte x={76} y={14} anchor="start" c={GRIS} taille={13}>viscosité</Texte>
    </Cadre>);
}

// ── Diagramme ternaire : huile, eau, mélange actif ─────────────────────────
function TernaireDilution() {
  const H = [220, 30], E = [60, 200], A = [380, 200];
  return (
    <Cadre hauteur={250} titre="Diagramme ternaire dont les trois sommets sont l’eau en bas à gauche, le mélange actif en bas à droite et l’huile en haut. Un point P représente un mélange d’huile et d’eau sans mélange actif ; il est sur le côté entre les sommets huile et eau.">
      <polygon points={`${H} ${E} ${A}`.replace(/,/g, ',')} fill="#f8fafc" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <Texte x={H[0]} y={H[1] - 10} gras taille={16}>huile</Texte><Texte x={E[0] - 8} y={E[1] + 28} gras taille={16}>eau</Texte><Texte x={A[0] + 4} y={A[1] + 28} gras taille={16}>mélange actif</Texte>
      <circle cx={E[0] + (H[0] - E[0]) * 0.5} cy={E[1] + (H[1] - E[1]) * 0.5} r="8" fill={COTE} stroke="#fff" strokeWidth="2" />
      <Texte x={E[0] + (H[0] - E[0]) * 0.5 - 18} y={E[1] + (H[1] - E[1]) * 0.5 + 6} anchor="end" c={COTE} gras taille={17}>P</Texte>
    </Cadre>);
}

// ── Titrage conductimétrique d'un chlorure par les ions argent ─────────────
function TitrageAgCl() {
  const X = v => 70 + v * 10, Y = s => 200 - s;
  return (
    <Cadre hauteur={270} titre="Courbe de la conductivité σ en fonction du volume V de nitrate d’argent versé, pour le titrage d’une solution de chlorure de potassium. La courbe est formée de deux droites : la première, presque horizontale et légèrement décroissante, la seconde croissante ; elles se coupent à V égal 16,0 millilitres.">
      <Axes x0={70} x1={420} y0={200} y1={20} />
      <polyline points={`${X(0)},${Y(92)} ${X(16)},${Y(84)} ${X(30)},${Y(168)}`} fill="none" stroke={BLEU} strokeWidth="4" strokeLinejoin="round" />
      <line x1={X(16)} y1="200" x2={X(16)} y2={Y(84)} stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" /><circle cx={X(16)} cy={Y(84)} r="6" fill={COTE} stroke="#fff" strokeWidth="2" />
      <Texte x={X(16)} y="240" c={COTE} gras taille={14}>V_E = 16,0 mL</Texte>
      {[0, 10, 20, 30].map(v => <g key={v}><line x1={X(v)} y1="200" x2={X(v)} y2="205" stroke={MUR} strokeWidth="2" /><Texte x={X(v)} y={220} c={GRIS} taille={13}>{v}</Texte></g>)}
      <Texte x={365} y={236} c={GRIS} taille={13}>V (mL)</Texte><Texte x={76} y={14} anchor="start" c={GRIS} taille={13}>σ</Texte>
    </Cadre>);
}

// ── Courbe de titrage d'un acide faible : équivalence repérée ──────────────
function TitrageAcideFaible() {
  const X = v => 70 + v * 10, Y = ph => 200 - (ph - 2) * 14;
  const pts = []; for (let v = 0.5; v <= 30; v += 0.5) { const f = v / 18.4; const ph = f < 0.97 ? 4.8 + Math.log10(f / (1 - f)) : (f < 1.03 ? 4.8 + 1.5 + (f - 0.97) * 100 : 12 - 1 / (1 + (f - 1.03) * 12)); pts.push(`${X(v).toFixed(1)},${Y(Math.min(12.5, Math.max(2.4, ph))).toFixed(1)}`); }
  return (
    <Cadre hauteur={260} titre="Courbe de titrage pH en fonction du volume de soude versé pour un acide faible : le pH monte lentement, puis saute autour de l’équivalence, repérée à V_E = 18,4 millilitres.">
      <Axes x0={70} x1={420} y0={200} y1={20} />
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="4" strokeLinejoin="round" />
      <line x1={X(18.4)} y1="20" x2={X(18.4)} y2="200" stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" />
      <Texte x={X(18.4) + 8} y={44} anchor="start" c={COTE} gras taille={14}>V_E = 18,4 mL</Texte>
      {[0, 10, 20, 30].map(v => <g key={v}><line x1={X(v)} y1="200" x2={X(v)} y2="205" stroke={MUR} strokeWidth="2" /><Texte x={X(v)} y={220} c={GRIS} taille={13}>{v}</Texte></g>)}
      {[4, 8, 12].map(p => <g key={p}><line x1="63" y1={Y(p)} x2="70" y2={Y(p)} stroke={MUR} strokeWidth="2" /><Texte x={58} y={Y(p) + 5} anchor="end" c={GRIS} taille={13}>{p}</Texte></g>)}
      <Texte x={245} y={246} c={GRIS} taille={13}>V soude (mL)</Texte><Texte x={76} y={14} anchor="start" c={GRIS} taille={13}>pH</Texte>
    </Cadre>);
}

// ── Force représentée par une flèche, échelle des forces ────────────────────
function FlecheEchelle() {
  return (
    <Cadre hauteur={220} titre="Une caisse sur laquelle s’exerce une force représentée par une flèche de 3,0 centimètres. L’échelle des forces est indiquée : 1 centimètre représente 2,0 newtons. La valeur de la force est inconnue.">
      <line x1="20" y1="170" x2="420" y2="170" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <rect x="40" y="108" width="62" height="62" rx="4" fill="#d6b98c" stroke={MUR} strokeWidth="3" />
      <Fleche x1={102} y1={139} x2={252} y2={139} c={COTE} l={13} /><Texte x={177} y={124} c={COTE} gras taille={16}>F = ?</Texte>
      <line x1="102" y1="152" x2="102" y2="168" stroke="#94a3b8" strokeWidth="1.5" /><line x1="252" y1="152" x2="252" y2="168" stroke="#94a3b8" strokeWidth="1.5" />
      <Fleche x1={102} y1={160} x2={252} y2={160} double l={6} c={GRIS} /><Texte x={177} y={192} c={GRIS} gras taille={14}>3,0 cm</Texte>
      <rect x="290" y="56" width="120" height="60" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
      <Texte x={350} y={78} gras taille={14}>échelle</Texte>
      <Fleche x1={335} y1={92} x2={385} y2={92} double l={5} c={COTE} /><Texte x={350} y={110} gras taille={14} c={COTE}>1 cm ↔ 2,0 N</Texte>
    </Cadre>);
}

// ── Réflexion sur un miroir plan ───────────────────────────────────────────
function ReflexionMiroir() {
  const O = [220, 170], L = 140, a = 35 * Math.PI / 180;
  const A = [O[0] - L * Math.sin(a), O[1] - L * Math.cos(a)], B = [O[0] + L * Math.sin(a), O[1] - L * Math.cos(a)];
  const arc = (r, sg) => `M${O[0] + sg * r * Math.sin(a)},${O[1] - r * Math.cos(a)} A${r},${r} 0 0 ${sg > 0 ? 0 : 1} ${O[0]},${O[1] - r}`;
  return (
    <Cadre hauteur={230} titre="Un rayon lumineux arrive sur un miroir plan. La normale au miroir est tracée en pointillés. L’angle d’incidence, mesuré depuis la normale, vaut 35 degrés. Le rayon réfléchi repart de l’autre côté de la normale ; l’angle de réflexion est inconnu.">
      <line x1="60" y1={O[1]} x2="380" y2={O[1]} stroke={MUR} strokeWidth="5" strokeLinecap="round" />
      {[...Array(14)].map((_, k) => <line key={k} x1={72 + k * 23} y1={O[1] + 2} x2={62 + k * 23} y2={O[1] + 16} stroke="#94a3b8" strokeWidth="2.5" />)}
      <line x1={O[0]} y1={O[1]} x2={O[0]} y2="22" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" /><Texte x={O[0] + 8} y={26} anchor="start" c={GRIS} taille={13}>normale</Texte>
      <Fleche x1={A[0]} y1={A[1]} x2={O[0] - 6 * Math.sin(a)} y2={O[1] - 6 * Math.cos(a)} c="#d97706" l={12} />
      <Fleche x1={O[0] + 6 * Math.sin(a)} y1={O[1] - 6 * Math.cos(a)} x2={B[0]} y2={B[1]} c="#d97706" l={12} />
      <path d={arc(62, -1)} fill="none" stroke={COTE} strokeWidth="2.5" /><Texte x={150} y={112} anchor="end" c={COTE} gras taille={15}>i = 35°</Texte>
      <path d={arc(62, 1)} fill="none" stroke={BLEU} strokeWidth="2.5" /><Texte x={290} y={112} anchor="start" c={BLEU} gras taille={15}>r = ?</Texte>
    </Cadre>);
}

// ── Déplacement MM′ pendant Δt ─────────────────────────────────────────────
function DeplacementMM() {
  return (
    <Cadre hauteur={200} titre="Un point mobile passe de la position M à la position M prime pendant une durée Δt égale à 0,20 seconde. La distance entre M et M prime vaut 0,60 mètre.">
      <path d="M30,150 Q130,60 230,110 T410,70" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="7 6" />
      <circle cx="120" cy="87" r="8" fill={COTE} stroke="#fff" strokeWidth="2" /><Texte x={120} y={116} gras taille={17}>M</Texte>
      <circle cx="290" cy="105" r="8" fill={COTE} stroke="#fff" strokeWidth="2" /><Texte x={296} y={136} gras taille={17}>M′</Texte>
      <Fleche x1={128} y1={88} x2={282} y2={103} c={VERT} l={10} /><Texte x={200} y={66} c={VERT} gras taille={15}>MM′ = 0,60 m</Texte>
      <Texte x={220} y={176} c={GRIS} gras taille={15}>durée du trajet : Δt = 0,20 s</Texte>
    </Cadre>);
}

// ── Multimètre en calibre mA ───────────────────────────────────────────────
function MultimetreMa() {
  const cal = [['A', -60], ['mA', -20], ['µA', 20], ['V', 60]];
  return (
    <Cadre hauteur={280} titre="Un multimètre dont le sélecteur est placé sur le calibre mA (milliampères). L’écran affiche 250.">
      <rect x="130" y="16" width="180" height="250" rx="22" fill="#fbbf24" stroke={MUR} strokeWidth="4" />
      <rect x="150" y="34" width="140" height="62" rx="8" fill="#d1fae5" stroke={MUR} strokeWidth="3" /><text x="276" y="82" textAnchor="end" fontSize="46" fontWeight="800" fontFamily="ui-monospace, Menlo, monospace" fill="#0f172a">250</text>
      <circle cx="220" cy="180" r="48" fill="#1e293b" stroke={MUR} strokeWidth="3" />
      {cal.map(([l, d]) => { const r = d * Math.PI / 180 - Math.PI / 2, x = 220 + 68 * Math.cos(r), y = 180 + 68 * Math.sin(r), act = l === 'mA'; return <g key={l}><Texte x={x} y={y + 5} gras={act} c={act ? COTE : '#334155'} taille={act ? 17 : 14}>{l}</Texte></g>; })}
      <line x1="220" y1="180" x2={220 + 36 * Math.cos(-20 * Math.PI / 180 - Math.PI / 2)} y2={180 + 36 * Math.sin(-20 * Math.PI / 180 - Math.PI / 2)} stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" /><circle cx="220" cy="180" r="9" fill="#f8fafc" />
      <circle cx="184" cy="250" r="7" fill="#0f172a" /><circle cx="256" cy="250" r="7" fill={COTE} />
    </Cadre>);
}

// ── Deux histogrammes de même moyenne ──────────────────────────────────────
function HistogrammesAB() {
  const barres = (x0, haut, pas = 22) => haut.map((h, k) => <rect key={k} x={x0 + k * pas} y={170 - h} width={pas - 2} height={h} fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2" />);
  return (
    <Cadre hauteur={240} titre="Deux histogrammes de séries de mesures qui ont la même moyenne. Celui de la série A est étroit, resserré autour de la moyenne. Celui de la série B est large, plus étalé.">
      <Texte x={110} y={26} gras taille={17}>série A</Texte><Texte x={330} y={26} gras taille={17}>série B</Texte>
      <line x1="30" y1="170" x2="200" y2="170" stroke={MUR} strokeWidth="3" strokeLinecap="round" /><line x1="250" y1="170" x2="420" y2="170" stroke={MUR} strokeWidth="3" strokeLinecap="round" />
      {barres(82, [30, 100, 30])}{barres(250, [10, 20, 34, 46, 52, 46, 34, 20, 10], 19)}
      <line x1="115" y1="40" x2="115" y2="186" stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" /><line x1="335" y1="40" x2="335" y2="186" stroke={COTE} strokeWidth="2.5" strokeDasharray="6 5" />
      <Texte x={115} y={208} c={COTE} gras taille={14}>moyenne</Texte><Texte x={335} y={208} c={COTE} gras taille={14}>moyenne</Texte>
    </Cadre>);
}

// ── Huile et eau dans un bécher ────────────────────────────────────────────
function HuileEau() {
  return (
    <Cadre hauteur={250} titre="Un bécher contient de l’huile et de l’eau, qui ne se mélangent pas : on voit deux couches. L’huile, de masse volumique 0,92 gramme par millilitre, est au-dessus de l’eau, de masse volumique 1,00 gramme par millilitre.">
      <path d="M130,30 L140,220 L300,220 L310,30" fill="none" stroke={MUR} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M137,120 L140,214 L300,214 L303,120 Z" fill="#bfdbfe" /><path d="M132,50 L137,120 L303,120 L308,50 Z" fill="#fde68a" />
      <line x1="136" y1="120" x2="304" y2="120" stroke="#92400e" strokeWidth="2" strokeDasharray="5 4" />
      <Texte x={320} y={88} anchor="start" gras c="#92400e" taille={15}>huile</Texte><Texte x={320} y={106} anchor="start" c={GRIS} taille={12}>0,92 g·mL⁻¹</Texte>
      <Texte x={320} y={168} anchor="start" gras c="#1d4ed8" taille={15}>eau</Texte><Texte x={320} y={186} anchor="start" c={GRIS} taille={12}>1,00 g·mL⁻¹</Texte>
    </Cadre>);
}

// ── Force pressante sur une vitre ──────────────────────────────────────────
function VitrePression() {
  return (
    <Cadre hauteur={230} titre="Une vitre carrée de 0,50 mètre de côté, vue en perspective. L’air exerce sur elle une pression de 1,0 fois 10 puissance 5 pascals ; la force pressante, perpendiculaire à la vitre, est inconnue.">
      <polygon points="190,40 330,20 330,160 190,180" fill="#bae6fd" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" opacity="0.9" />
      {[[100, 70], [100, 110], [100, 150]].map(([x, y], k) => <Fleche key={k} x1={x} y1={y} x2={x + 74} y2={y - 8} c="#64748b" l={10} />)}
      <Texte x={78} y={196} c={GRIS} gras taille={14}>air : P = 1,0×10⁵ Pa</Texte>
      <Fleche x1={240} y1={100} x2={314} y2={92} c={COTE} l={12} /><Texte x={380} y={90} c={COTE} gras taille={16}>F = ?</Texte>
      <Fleche x1={190} y1={196} x2={330} y2={176} double l={6} c={GRIS} /><Texte x={290} y={212} c={GRIS} gras taille={14}>côté : 0,50 m</Texte>
    </Cadre>);
}

// ── Plongeur à 10 m ────────────────────────────────────────────────────────
function Plongeur10() {
  return (
    <Cadre hauteur={260} titre="Un plongeur est à 10 mètres de profondeur sous la surface de l’eau. L’eau a une masse volumique de 1 000 kilogrammes par mètre cube. La pression relative qu’il subit est inconnue.">
      <rect x="40" y="50" width="360" height="190" fill={EAU} /><path d="M40,50 q22.5,-8 45,0 t45,0 t45,0 t45,0 t45,0 t45,0 t45,0 t45,0" fill="none" stroke="#0b4f94" strokeWidth="3" />
      <Texte x={70} y={38} c={GRIS} taille={14} anchor="start">air</Texte>
      <circle cx="260" cy="200" r="13" fill="#fcd34d" stroke={MUR} strokeWidth="2.5" /><rect x="248" y="212" width="24" height="18" rx="6" fill="#1e293b" /><Texte x={300} y={206} anchor="start" gras taille={15}>plongeur</Texte>
      <line x1="110" y1="50" x2="236" y2="50" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
      <Fleche x1={110} y1={50} x2={110} y2={200} double /><Texte x={118} y={132} anchor="start" c={COTE} gras taille={17}>h = 10 m</Texte>
      <Texte x={330} y={150} c={COTE} gras taille={15}>P − P_atm = ?</Texte>
    </Cadre>);
}

// ── Deux charges ponctuelles ───────────────────────────────────────────────
function CoulombCharges() {
  return (
    <Cadre hauteur={190} titre="Deux charges électriques ponctuelles, q1 égale à 2,0 microcoulombs et q2 égale à 3,0 microcoulombs, sont distantes de 0,30 mètre. La force électrostatique entre elles est inconnue.">
      <circle cx="110" cy="80" r="22" fill="#fecaca" stroke={ROUGE} strokeWidth="3" /><Texte x={110} y={88} c={ROUGE} gras taille={24}>+</Texte><Texte x={110} y={124} gras taille={15}>q₁ = 2,0×10⁻⁶ C</Texte>
      <circle cx="330" cy="80" r="22" fill="#fecaca" stroke={ROUGE} strokeWidth="3" /><Texte x={330} y={88} c={ROUGE} gras taille={24}>+</Texte><Texte x={330} y={124} gras taille={15}>q₂ = 3,0×10⁻⁶ C</Texte>
      <Fleche x1={140} y1={80} x2={300} y2={80} double c={GRIS} /><Texte x={220} y={66} c={COTE} gras taille={16}>d = 0,30 m</Texte><Texte x={220} y={160} c={COTE} gras taille={16}>F = ?</Texte>
    </Cadre>);
}

// ── Deux masses ────────────────────────────────────────────────────────────
function GravitationMasses() {
  return (
    <Cadre hauteur={190} titre="Deux objets de masses 5,0 kilogrammes et 10 kilogrammes sont distants de 1,0 mètre. La force gravitationnelle entre eux est inconnue.">
      <circle cx="120" cy="80" r="32" fill="#cbd5e1" stroke={MUR} strokeWidth="3" /><Texte x={120} y={86} gras taille={15}>5,0 kg</Texte>
      <circle cx="320" cy="80" r="42" fill="#cbd5e1" stroke={MUR} strokeWidth="3" /><Texte x={320} y={86} gras taille={16}>10 kg</Texte>
      <Fleche x1={152} y1={140} x2={278} y2={140} double c={GRIS} /><Texte x={215} y={162} c={COTE} gras taille={16}>d = 1,0 m</Texte><Texte x={215} y={72} c={COTE} gras taille={16}>F = ?</Texte>
    </Cadre>);
}

// ── Pile réelle : f.é.m. et résistance interne ─────────────────────────────
function PileResistanceInterne() {
  return (
    <Cadre hauteur={240} titre="Modèle d’une pile réelle : une source idéale de force électromotrice E égale à 4,5 volts en série avec une résistance interne r égale à 1,5 ohm. La pile débite un courant I de 0,40 ampère dans un appareil. La tension U aux bornes de la pile est inconnue.">
      <rect x="40" y="40" width="190" height="130" rx="14" fill="#f8fafc" stroke={GRIS} strokeWidth="2.5" strokeDasharray="7 5" /><Texte x={135} y={32} c={GRIS} gras taille={14}>pile réelle</Texte>
      <line x1="40" y1="105" x2="70" y2="105" stroke={MUR} strokeWidth="3.5" /><line x1="70" y1="85" x2="70" y2="125" stroke={MUR} strokeWidth="4" /><line x1="84" y1="95" x2="84" y2="115" stroke={MUR} strokeWidth="9" /><line x1="84" y1="105" x2="112" y2="105" stroke={MUR} strokeWidth="3.5" />
      <Texte x={78} y={150} c={VERT} gras taille={15}>E = 4,5 V</Texte>
      <rect x="112" y="93" width="70" height="24" fill="#fff" stroke={MUR} strokeWidth="3.5" /><line x1="182" y1="105" x2="230" y2="105" stroke={MUR} strokeWidth="3.5" /><Texte x={147} y={82} c={GRIS} gras taille={15}>r = 1,5 Ω</Texte>
      <path d="M230,105 L300,105 L300,205 L40,205 L40,105" fill="none" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="266" y="125" width="68" height="48" rx="10" fill="#fef3c7" stroke={MUR} strokeWidth="3.5" /><Texte x={300} y={154} gras taille={13}>appareil</Texte>
      <Fleche x1={240} y1={192} x2={190} y2={192} c={COTE} l={9} /><Texte x={215} y={224} c={COTE} gras taille={15}>I = 0,40 A</Texte>
      <Fleche x1={352} y1={105} x2={352} y2={160} double l={7} c={BLEU} /><Texte x={364} y={138} anchor="start" c={BLEU} gras taille={16}>U = ?</Texte>
    </Cadre>);
}

// ── Valise tirée par une force inclinée ────────────────────────────────────
function TravailValise() {
  const a = 60 * Math.PI / 180;
  return (
    <Cadre hauteur={230} titre="Une valise est tirée sur 20 mètres le long du sol horizontal par une force de 50 newtons qui fait un angle de 60 degrés avec l’horizontale. Le travail de la force est inconnu.">
      <line x1="20" y1="170" x2="420" y2="170" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <rect x="60" y="120" width="70" height="50" rx="6" fill="#c7d2fe" stroke={MUR} strokeWidth="3" /><rect x="86" y="108" width="18" height="12" rx="3" fill="none" stroke={MUR} strokeWidth="3" />
      <Fleche x1={130} y1={140} x2={130 + 110 * Math.cos(a)} y2={140 - 110 * Math.sin(a)} c={COTE} l={11} /><Texte x={200} y={56} anchor="start" c={COTE} gras taille={16}>F = 50 N</Texte>
      <line x1="130" y1="140" x2="240" y2="140" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" /><path d="M170,140 A40,40 0 0 0 150,105" fill="none" stroke={BLEU} strokeWidth="2.5" /><Texte x={176} y={128} anchor="start" c={BLEU} gras taille={15}>60°</Texte>
      <Fleche x1={96} y1={198} x2={380} y2={198} double c={GRIS} /><Texte x={238} y={220} c={GRIS} gras taille={15}>déplacement : 20 m</Texte>
    </Cadre>);
}

// ── Skieur : énergie mécanique en haut et en bas ───────────────────────────
function PisteSkieur() {
  return (
    <Cadre hauteur={240} titre="Une piste de ski en pente. Le skieur a une énergie mécanique de 12 000 joules en haut de la piste et de 9 500 joules en bas. Le travail des forces non conservatives est inconnu.">
      <polygon points="30,60 400,200 30,200" fill="#e0f2fe" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="64" cy="48" r="11" fill="#f59e0b" stroke={MUR} strokeWidth="2.5" /><Texte x={170} y={52} anchor="start" c={VERT} gras taille={15}>haut : Em = 12 000 J</Texte>
      <circle cx="356" cy="188" r="11" fill="#f59e0b" stroke={MUR} strokeWidth="2.5" /><Texte x={410} y={226} anchor="end" c={ROUGE} gras taille={15}>bas : Em = 9 500 J</Texte>
      <Texte x={290} y={112} c={COTE} gras taille={15}>W(non conservatives) = ?</Texte>
    </Cadre>);
}

// ── CCM : tache et front à des distances données ───────────────────────────
function CcmCotes({ tache, front }) {
  const f = v => String(v.toFixed(1)).replace('.', ','), yT = 226 - tache * 25, yF = 226 - front * 25;
  return (
    <Cadre hauteur={280} titre={`Plaque de chromatographie sur couche mince après élution. Le front du solvant est à ${f(front)} centimètres de la ligne de dépôt ; une tache est à ${f(tache)} centimètres de la ligne de dépôt.`}>
      <rect x="150" y="30" width="140" height="220" rx="6" fill="#f8fafc" stroke={MUR} strokeWidth="3" />
      <line x1="150" y1="226" x2="290" y2="226" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" /><Texte x={156} y={220} anchor="start" c={GRIS} taille={13}>dépôt</Texte>
      <line x1="150" y1={yF} x2="290" y2={yF} stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" /><Texte x={156} y={yF < 60 ? yF + 17 : yF - 6} anchor="start" c={GRIS} taille={13}>front</Texte>
      <ellipse cx="220" cy={yT} rx="15" ry="11" fill="#f59e0b" stroke="#b45309" strokeWidth="2" /><Texte x={245} y={yT + 5} anchor="start" gras taille={13} c="#b45309">tache</Texte>
      <Fleche x1={120} y1={226} x2={120} y2={yT} double l={6} /><Texte x={112} y={(226 + yT) / 2 + 5} anchor="end" c={COTE} gras taille={14}>{f(tache)} cm</Texte>
      <Fleche x1={330} y1={226} x2={330} y2={yF} double l={6} /><Texte x={340} y={(226 + yF) / 2 + 5} anchor="start" c={COTE} gras taille={14}>{f(front)} cm</Texte>
      <Texte x={220} y={272} c={COTE} gras taille={16}>Rf = ?</Texte>
    </Cadre>);
}
const Ccm36 = () => <CcmCotes tache={3.0} front={6.0} />;
const Ccm366 = () => <CcmCotes tache={3.6} front={6.0} />;
const Ccm375 = () => <CcmCotes tache={3.0} front={7.5} />;

// ── Caisse qui glisse avec frottement ──────────────────────────────────────
function CaisseFrottement() {
  return (
    <Cadre hauteur={210} titre="Une caisse glisse vers la droite sur 5,0 mètres sur un sol rugueux. La force de frottement, constante, vaut 12 newtons et s’oppose au mouvement, donc dirigée vers la gauche.">
      <rect x="30" y="160" width="380" height="16" fill="#d6b98c" stroke={MUR} strokeWidth="3" />
      <rect x="150" y="106" width="64" height="54" rx="5" fill="#fde68a" stroke={MUR} strokeWidth="3" />
      <Fleche x1={150} y1={150} x2={96} y2={150} c={ROUGE} l={10} /><Texte x={118} y={134} c={ROUGE} gras taille={15}>f = 12 N</Texte>
      <Fleche x1={224} y1={134} x2={294} y2={134} c={GRIS} l={10} /><Texte x={224} y={120} anchor="start" c={GRIS} gras taille={13}>mouvement</Texte>
      <Fleche x1={150} y1={192} x2={380} y2={192} double c={GRIS} /><Texte x={265} y={208} c={COTE} gras taille={15}>5,0 m</Texte>
    </Cadre>);
}

// ── Chariot poussé par une force résultante ────────────────────────────────
function ChariotForce() {
  return (
    <Cadre hauteur={190} titre="Un chariot de masse 3,0 kilogrammes sur un rail horizontal sans frottement. Une force résultante de 12 newtons s’exerce sur lui, vers la droite. Son accélération est inconnue.">
      <line x1="20" y1="140" x2="420" y2="140" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <rect x="110" y="86" width="104" height="44" rx="6" fill="#bfdbfe" stroke={MUR} strokeWidth="3" /><circle cx="134" cy="134" r="9" fill="#94a3b8" stroke={MUR} strokeWidth="2.5" /><circle cx="190" cy="134" r="9" fill="#94a3b8" stroke={MUR} strokeWidth="2.5" />
      <Texte x={162} y={114} gras taille={16}>m = 3,0 kg</Texte>
      <Fleche x1={214} y1={108} x2={330} y2={108} c={COTE} l={12} /><Texte x={284} y={92} c={COTE} gras taille={16}>ΣF = 12 N</Texte>
      <Texte x={110} y={170} anchor="start" c={BLEU} gras taille={16}>a = ?</Texte>
    </Cadre>);
}

// ── Bille lâchée d'une hauteur h ───────────────────────────────────────────
function ChuteHauteur() {
  return (
    <Cadre hauteur={260} titre="Une bille est lâchée sans vitesse initiale d’une hauteur h égale à 1,8 mètre au-dessus du sol. Sa vitesse en arrivant au sol est inconnue.">
      <line x1="40" y1="230" x2="400" y2="230" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <circle cx="220" cy="46" r="13" fill="#f59e0b" stroke={MUR} strokeWidth="2.5" /><Texte x={250} y={42} anchor="start" c={GRIS} taille={14}>lâchée, v₀ = 0</Texte>
      <line x1="220" y1="62" x2="220" y2="214" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
      <circle cx="220" cy="217" r="9" fill="#fcd34d" stroke={MUR} strokeWidth="2" opacity="0.7" /><Fleche x1={300} y1={150} x2={300} y2={210} c={COTE} l={10} /><Texte x={312} y={186} anchor="start" c={COTE} gras taille={16}>v = ?</Texte>
      <Fleche x1={150} y1={46} x2={150} y2={230} double c={COTE} /><Texte x={140} y={146} anchor="end" c={COTE} gras taille={16}>h = 1,8 m</Texte>
    </Cadre>);
}

// ── Circuit RC ─────────────────────────────────────────────────────────────
function CircuitRcValeurs() {
  return (
    <Cadre hauteur={230} titre="Circuit RC : un générateur, un interrupteur, un résistor de résistance 10 kilohms et un condensateur de capacité 100 microfarads, en série. La constante de temps est inconnue.">
      <path d="M70,60 L130,60 M210,60 L300,60 L300,110 M300,150 L300,190 L70,190 L70,130 M70,92 L70,60" fill="none" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="70" cy="111" r="20" fill="#fff" stroke={MUR} strokeWidth="3.5" /><Texte x={70} y={118} gras taille={20}>G</Texte>
      <rect x="130" y="46" width="80" height="28" fill="#fff" stroke={MUR} strokeWidth="3.5" /><Texte x={170} y={36} c={COTE} gras taille={16}>R = 10 kΩ</Texte>
      <line x1="280" y1="110" x2="320" y2="110" stroke={MUR} strokeWidth="5" /><line x1="280" y1="150" x2="320" y2="150" stroke={MUR} strokeWidth="5" /><Texte x={334} y={136} anchor="start" c={COTE} gras taille={16}>C = 100 µF</Texte>
      <Texte x={200} y={214} c={BLEU} gras taille={16}>τ = ?</Texte>
    </Cadre>);
}

// ── Condensateur chargé sous une tension ───────────────────────────────────
function CondensateurCharge() {
  return (
    <Cadre hauteur={220} titre="Un condensateur de capacité 470 microfarads est relié à un générateur qui lui impose une tension de 5,0 volts. La charge portée par une armature est inconnue.">
      <path d="M60,60 L180,60 M260,60 L380,60 L380,170 L260,170 M180,170 L60,170 L60,60" fill="none" stroke="none" />
      <path d="M60,70 L190,70 M250,70 L380,70 L380,160 L250,160 M190,160 L60,160 L60,70" fill="none" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <line x1="190" y1="50" x2="190" y2="90" stroke={MUR} strokeWidth="6" /><line x1="250" y1="50" x2="250" y2="90" stroke={MUR} strokeWidth="6" />
      <Texte x={220} y={36} c={COTE} gras taille={16}>C = 470 µF</Texte>
      <Texte x={190} y={110} c={ROUGE} gras taille={20}>+q</Texte><Texte x={250} y={110} c={BLEU} gras taille={20}>−q</Texte>
      <Fleche x1={60} y1={86} x2={60} y2={148} double c={BLEU} l={7} /><Texte x={72} y={124} anchor="start" c={BLEU} gras taille={16}>u = 5,0 V</Texte>
      <Texte x={220} y={206} c={COTE} gras taille={16}>q = ?</Texte>
    </Cadre>);
}

// ── Gaz dans un cylindre à piston ──────────────────────────────────────────
function GazPiston() {
  return (
    <Cadre hauteur={230} titre="Un gaz est enfermé dans un cylindre fermé par un piston mobile. Sa pression est de 1,0 fois 10 puissance 5 pascals, son volume de 2,0 litres et sa température de 300 kelvins. La quantité de matière est inconnue.">
      <rect x="110" y="70" width="190" height="110" fill="#e0f2fe" /><path d="M110,50 L110,180 L300,180 L300,50" fill="none" stroke={MUR} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="104" y="58" width="202" height="14" rx="3" fill="#94a3b8" stroke={MUR} strokeWidth="3" /><line x1="205" y1="58" x2="205" y2="24" stroke={MUR} strokeWidth="5" strokeLinecap="round" />
      {[[140, 110], [200, 130], [250, 100], [170, 150], [270, 150], [230, 125]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="6" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.5" />)}
      <Texte x={205} y={202} gras taille={16}>gaz : P = 1,0×10⁵ Pa · V = 2,0 L · T = 300 K</Texte><Texte x={370} y={118} c={COTE} gras taille={16}>n = ?</Texte>
    </Cadre>);
}

// ── Lunette afocale : objectif et oculaire ─────────────────────────────────
function LunetteAfocale() {
  return (
    <Cadre hauteur={220} titre="Schéma d’une lunette astronomique : un objectif de distance focale 900 millimètres, à gauche, et un oculaire de distance focale 25 millimètres, à droite, sur le même axe. Le grossissement est inconnu.">
      <line x1="20" y1="100" x2="420" y2="100" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M90,30 L90,170" stroke={MUR} strokeWidth="4" /><path d="M80,48 L90,28 L100,48 M80,152 L90,172 L100,152" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <path d="M350,64 L350,136" stroke={MUR} strokeWidth="4" /><path d="M341,80 L350,62 L359,80 M341,120 L350,138 L359,120" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <Texte x={90} y={198} gras taille={15}>objectif</Texte><Texte x={90} y={216} c={COTE} gras taille={14}>f₁ = 900 mm</Texte>
      <Texte x={350} y={162} gras taille={15}>oculaire</Texte><Texte x={350} y={180} c={COTE} gras taille={14}>f₂ = 25 mm</Texte>
      <g className="hors-doigt"><Texte x={220} y={80} c={BLEU} gras taille={17}>G = ?</Texte></g>
    </Cadre>);
}

// ── Chauffage d'une masse d'eau ────────────────────────────────────────────
function ChauffageEau() {
  const beche = (x, c, t) => <g><path d={`M${x},60 L${x + 6},170 L${x + 96},170 L${x + 102},60`} fill="none" stroke={MUR} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d={`M${x + 3},96 L${x + 6},166 L${x + 96},166 L${x + 99},96 Z`} fill={c} /><Texte x={x + 51} y={44} gras taille={16}>{t}</Texte></g>;
  return (
    <Cadre hauteur={220} titre="Une masse d’eau de 0,50 kilogramme est chauffée : sa température passe de 20 degrés Celsius à 60 degrés Celsius. Le transfert thermique reçu est inconnu.">
      {beche(50, '#bfdbfe', '20 °C')}{beche(280, '#fecaca', '60 °C')}
      <Texte x={101} y={196} c={GRIS} taille={14}>m = 0,50 kg d’eau</Texte><Texte x={331} y={196} c={GRIS} taille={14}>m = 0,50 kg d’eau</Texte>
      <Fleche x1={170} y1={112} x2={268} y2={112} c={COTE} l={12} /><Texte x={219} y={98} c={COTE} gras taille={16}>Q = ?</Texte>
    </Cadre>);
}

// ── Conduite : diamètre et vitesse ─────────────────────────────────────────
function ConduiteDebit() {
  return (
    <Cadre hauteur={200} titre="Une conduite horizontale de diamètre intérieur 50 millimètres dans laquelle l’eau circule vers la droite à 1,5 mètre par seconde. Le débit volumique est inconnu.">
      <rect x="40" y="70" width="360" height="70" fill={EAU} /><line x1="40" y1="70" x2="400" y2="70" stroke={MUR} strokeWidth="6" strokeLinecap="round" /><line x1="40" y1="140" x2="400" y2="140" stroke={MUR} strokeWidth="6" strokeLinecap="round" />
      <Fleche x1={70} y1={105} x2={170} y2={105} c={BLEU} l={12} /><Texte x={120} y={92} c={BLEU} gras taille={16}>v = 1,5 m·s⁻¹</Texte>
      <Fleche x1={300} y1={70} x2={300} y2={140} double c={COTE} l={7} /><Texte x={312} y={110} anchor="start" c={COTE} gras taille={16}>d = 50 mm</Texte>
      <Texte x={220} y={180} c={COTE} gras taille={17}>q_V = ?</Texte>
    </Cadre>);
}

// ── Pont diviseur de tension ───────────────────────────────────────────────
function PontDiviseur() {
  return (
    <Cadre hauteur={260} titre="Pont diviseur de tension : une tension d’entrée Ue de 5,0 volts est appliquée à deux résistors en série, R1 de 10 kilohms puis R2 de 4,0 kilohms. La tension de sortie Us est prise aux bornes de R2 et est inconnue.">
      <path d="M130,30 L130,50 M130,90 L130,130 M130,170 L130,226" fill="none" stroke={MUR} strokeWidth="3.5" />
      <rect x="104" y="50" width="52" height="40" fill="#fff" stroke={MUR} strokeWidth="3.5" /><Texte x={170} y={76} anchor="start" gras taille={16}>R₁ = 10 kΩ</Texte>
      <rect x="104" y="130" width="52" height="40" fill="#fff" stroke={MUR} strokeWidth="3.5" /><Texte x={170} y={156} anchor="start" gras taille={16}>R₂ = 4,0 kΩ</Texte>
      <line x1="96" y1="30" x2="130" y2="30" stroke={MUR} strokeWidth="3" /><line x1="96" y1="226" x2="130" y2="226" stroke={MUR} strokeWidth="3" />
      <Fleche x1={96} y1={34} x2={96} y2={222} double c={BLEU} l={8} /><Texte x={88} y={132} anchor="end" c={BLEU} gras taille={14}>Ue = 5,0 V</Texte>
      <line x1="130" y1="110" x2="320" y2="110" stroke={MUR} strokeWidth="3" strokeDasharray="1 0" /><line x1="130" y1="226" x2="320" y2="226" stroke={MUR} strokeWidth="3" />
      <circle cx="130" cy="110" r="4.5" fill={MUR} />
      <Fleche x1={320} y1={114} x2={320} y2={222} double c={COTE} l={8} /><Texte x={332} y={174} anchor="start" c={COTE} gras taille={16}>Us = ?</Texte>
    </Cadre>);
}

// ── Capteur de température : deux points de la caractéristique ─────────────
function CaracteristiqueCapteur() {
  const X = t => 80 + (t - 10) * 8, Y = u => 200 - (u - 1.0) * 190;
  return (
    <Cadre hauteur={250} titre="Caractéristique d’un capteur de température : tension de sortie en fonction de la température. Deux points mesurés : 1,20 volt à 20 degrés Celsius et 1,80 volt à 50 degrés Celsius, reliés par une droite.">
      <Axes x0={80} x1={420} y0={200} y1={20} />
      <line x1={X(14)} y1={Y(1.08)} x2={X(54)} y2={Y(1.88)} stroke={BLEU} strokeWidth="4" strokeLinecap="round" />
      {[[20, 1.2], [50, 1.8]].map(([t, u]) => <g key={t}><line x1={X(t)} y1={Y(u)} x2={X(t)} y2="200" stroke={COTE} strokeWidth="2" strokeDasharray="5 4" /><line x1="80" y1={Y(u)} x2={X(t)} y2={Y(u)} stroke={COTE} strokeWidth="2" strokeDasharray="5 4" /><circle cx={X(t)} cy={Y(u)} r="6" fill={COTE} stroke="#fff" strokeWidth="2" /><Texte x={X(t)} y={218} c={COTE} gras taille={14}>{t} °C</Texte><Texte x={74} y={Y(u) + 5} anchor="end" c={COTE} gras taille={14}>{String(u.toFixed(2)).replace('.', ',')}</Texte></g>)}
      <Texte x={250} y={244} c={GRIS} taille={13}>température (°C)</Texte><Texte x={86} y={14} anchor="start" c={GRIS} taille={13}>U (V)</Texte>
    </Cadre>);
}

// ── Lunette astronomique : symboles seulement ──────────────────────────────
function LunetteSymboles() {
  return (
    <Cadre hauteur={200} titre="Schéma d’une lunette astronomique réglée pour un astre à l’infini : un objectif de distance focale f1 prime à gauche et un oculaire de distance focale f2 prime à droite, sur le même axe optique.">
      <line x1="20" y1="100" x2="420" y2="100" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M100,26 L100,174" stroke={MUR} strokeWidth="4" /><path d="M90,44 L100,24 L110,44 M90,156 L100,176 L110,156" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <path d="M330,60 L330,140" stroke={MUR} strokeWidth="4" /><path d="M321,76 L330,58 L339,76 M321,124 L330,142 L339,124" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <Texte x={100} y={196} gras taille={15}>objectif (f₁′)</Texte><Texte x={330} y={166} gras taille={15}>oculaire (f₂′)</Texte>
      <Fleche x1={20} y1={70} x2={80} y2={70} c="#d97706" l={10} /><Texte x={52} y={58} c="#b45309" taille={13}>astre à l’infini</Texte>
    </Cadre>);
}

// ── Masse accrochée à un ressort horizontal ────────────────────────────────
function RessortHorizontal() {
  const zig = []; for (let k = 0; k <= 10; k++) zig.push(`${60 + k * 17},${k === 0 || k === 10 ? 110 : 110 + (k % 2 ? -14 : 14)}`);
  return (
    <Cadre hauteur={220} titre="Une masse accrochée à un ressort de raideur k, posée sur un support horizontal. O est la position d’équilibre ; l’élongation x se mesure à partir de O, vers la droite.">
      <line x1="40" y1="140" x2="420" y2="140" stroke={MUR} strokeWidth="4" strokeLinecap="round" />
      <rect x="40" y="60" width="14" height="80" fill="#94a3b8" stroke={MUR} strokeWidth="3" />
      <polyline points={zig.join(' ')} fill="none" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" /><Texte x={150} y={80} c={COTE} gras taille={16}>ressort : k</Texte>
      <rect x="230" y="86" width="60" height="54" rx="6" fill="#c7d2fe" stroke={MUR} strokeWidth="3" /><Texte x={260} y={118} gras taille={17}>m</Texte>
      <line x1="230" y1="150" x2="230" y2="196" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" /><Texte x={230} y={214} gras c={GRIS} taille={15}>O</Texte>
      <Fleche x1={230} y1={176} x2={310} y2={176} c={BLEU} l={10} /><Texte x={272} y={170} c={BLEU} gras taille={15}>x</Texte>
    </Cadre>);
}

// ── Circuit LC ─────────────────────────────────────────────────────────────
function CircuitLc() {
  return (
    <Cadre hauteur={220} titre="Circuit LC : une bobine d’inductance 0,10 henry et un condensateur de capacité 10 microfarads montés en boucle.">
      <path d="M90,60 L130,60 M250,60 L330,60 L330,100 M330,140 L330,180 L90,180 L90,60" fill="none" stroke={MUR} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M130,60 q10,-26 20,0 q10,-26 20,0 q10,-26 20,0 q10,-26 20,0 q10,-26 20,0 q10,-26 20,0" fill="none" stroke={MUR} strokeWidth="4" /><Texte x={190} y={30} c={COTE} gras taille={16}>L = 0,10 H</Texte>
      <line x1="310" y1="100" x2="350" y2="100" stroke={MUR} strokeWidth="5" /><line x1="310" y1="140" x2="350" y2="140" stroke={MUR} strokeWidth="5" /><Texte x={206} y={206} c={COTE} gras taille={16}>C = 10 µF</Texte>
    </Cadre>);
}

// ── Maille cubique à faces centrées ────────────────────────────────────────
function MailleCfc() {
  const a = 150, dx = 64, dy = -46, X0 = 90, Y0 = 210;
  const P = (x, y, z) => [X0 + x * a + z * dx, Y0 - y * a + z * dy];
  const sommets = []; for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) sommets.push(P(x, y, z));
  const faces = [P(0.5, 0.5, 0), P(0.5, 0.5, 1), P(0, 0.5, 0.5), P(1, 0.5, 0.5), P(0.5, 0, 0.5), P(0.5, 1, 0.5)];
  const arete = (p, q, c = MUR, d) => <line key={`${p}-${q}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth="3" strokeDasharray={d} />;
  const A = P(0, 0, 0), B = P(1, 0, 0), C = P(1, 1, 0), D = P(0, 1, 0), E = P(0, 0, 1), F = P(1, 0, 1), G = P(1, 1, 1), H = P(0, 1, 1);
  return (
    <Cadre hauteur={270} titre="Maille cubique à faces centrées d’un cristal métallique, de paramètre de maille a : un atome à chacun des 8 sommets du cube et un atome au centre de chacune des 6 faces.">
      {[[A, B], [B, C], [C, D], [D, A], [A, E], [B, F], [C, G], [D, H], [E, F], [F, G], [G, H], [H, E]].map(([p, q]) => arete(p, q))}
      {faces.map((p, k) => <circle key={`f${k}`} cx={p[0]} cy={p[1]} r="15" fill="#fde68a" stroke="#b45309" strokeWidth="2.5" />)}
      {sommets.map((p, k) => <circle key={`s${k}`} cx={p[0]} cy={p[1]} r="12" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.5" />)}
      <Fleche x1={A[0]} y1={A[1] + 22} x2={B[0]} y2={B[1] + 22} double c={COTE} l={7} /><Texte x={(A[0] + B[0]) / 2} y={A[1] + 46} c={COTE} gras taille={18}>a</Texte>
      <Texte x={326} y={80} anchor="start" c="#1d4ed8" gras taille={13}>● sommet</Texte><Texte x={326} y={100} anchor="start" c="#b45309" gras taille={13}>● centre de face</Texte>
    </Cadre>);
}

// ── Chromatogramme CLHP : deux pics voisins ────────────────────────────────
function ChromatoResolution() {
  const X = t => 60 + (t - 3.2) * 150, base = 190;
  const pic = (t0, w, h) => { const sg = w / 4, pts = []; for (let t = t0 - w * 0.95; t <= t0 + w * 0.95; t += 0.01) pts.push(`${X(t).toFixed(1)},${(base - h * Math.exp(-((t - t0) ** 2) / (2 * sg * sg))).toFixed(1)}`); return pts; };
  return (
    <Cadre hauteur={250} titre="Chromatogramme de deux pics voisins : le premier à un temps de rétention de 4,00 minutes avec une largeur à la base de 0,40 minute, le second à 4,60 minutes avec une largeur à la base de 0,50 minute.">
      <line x1="40" y1={base} x2="420" y2={base} stroke={MUR} strokeWidth="3" strokeLinecap="round" />
      <polyline points={pic(4.0, 0.4, 100).join(' ')} fill="none" stroke={BLEU} strokeWidth="3.5" /><polyline points={pic(4.6, 0.5, 80).join(' ')} fill="none" stroke={ROUGE} strokeWidth="3.5" />
      <line x1={X(4.0)} y1={base} x2={X(4.0)} y2={base + 16} stroke={BLEU} strokeWidth="2" /><line x1={X(4.6)} y1={base} x2={X(4.6)} y2={base + 16} stroke={ROUGE} strokeWidth="2" />
      <Texte x={X(4.0)} y={base + 32} c={BLEU} gras taille={14}>t₁ = 4,00</Texte><Texte x={X(4.6)} y={base + 32} c={ROUGE} gras taille={14}>t₂ = 4,60</Texte>
      <Fleche x1={X(3.8)} y1={base - 14} x2={X(4.2)} y2={base - 14} double c={BLEU} l={5} /><Texte x={X(3.8) - 4} y={base - 22} anchor="end" c={BLEU} gras taille={13}>w₁ = 0,40</Texte>
      <Fleche x1={X(4.35)} y1={base - 4} x2={X(4.85)} y2={base - 4} double c={ROUGE} l={5} /><Texte x={X(4.85) + 6} y={base - 28} anchor="start" c={ROUGE} gras taille={13}>w₂ = 0,50</Texte>
      <Texte x={230} y={246} c={GRIS} taille={13}>temps (min)</Texte><g className="hors-doigt"><Texte x={230} y={26} c={COTE} gras taille={16}>Rs = ?</Texte></g>
    </Cadre>);
}

// ── Goutte sur un solide : loi de Young ────────────────────────────────────
function GouttYoung() {
  const O = [260, 170];
  return (
    <Cadre hauteur={240} titre="Une goutte de liquide posée sur un solide, vue de côté. Au point de contact entre le solide, le liquide et la vapeur, trois tensions interfaciales : γSV de 40 millinewtons par mètre, γSL de 16 et γLV de 30. L’angle de contact θ est à déterminer.">
      <rect x="40" y="170" width="380" height="50" fill="#e2e8f0" stroke={MUR} strokeWidth="3" /><Texte x={90} y={202} c={GRIS} taille={14}>solide</Texte>
      <path d={`M${O[0]},170 Q${O[0] + 80},${170 - 60} ${O[0] + 150},170 Z`} fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="3" />
      <circle cx={O[0]} cy={O[1]} r="5.5" fill={COTE} stroke="#fff" strokeWidth="2" />
      <Fleche x1={O[0]} y1={O[1]} x2={O[0] - 80} y2={O[1]} c={GRIS} l={10} /><Texte x={O[0] - 80} y={O[1] - 16} anchor="start" c={GRIS} gras taille={14}>γSV = 40</Texte>
      <Fleche x1={O[0]} y1={O[1]} x2={O[0] + 60} y2={O[1]} c={VERT} l={10} /><Texte x={O[0] + 40} y={O[1] + 22} anchor="start" c={VERT} gras taille={14}>γSL = 16</Texte>
      <Fleche x1={O[0]} y1={O[1]} x2={O[0] + 64} y2={O[1] - 48} c={COTE} l={10} /><Texte x={O[0] + 72} y={O[1] - 56} anchor="start" c={COTE} gras taille={14}>γLV = 30</Texte>
      <path d={`M${O[0] + 30},${O[1]} A30,30 0 0 0 ${O[0] + 24},${O[1] - 18}`} fill="none" stroke={BLEU} strokeWidth="2.5" /><Texte x={O[0] + 36} y={O[1] - 8} anchor="start" c={BLEU} gras taille={15}>θ = ?</Texte>
      <Texte x={110} y={64} c={GRIS} taille={13}>en mN·m⁻¹</Texte>
    </Cadre>);
}

export const DESSINS_2 = {
  'ccm-plaque': CcmPlaque, 'ccm-comparaison': CcmComparaison, 'palier-ebullition': PalierEbullition, 'reflux-montage': RefluxMontage,
  'graphe-x-t': GrapheXT, 'distribution-diacide': DistributionDiacide, 'xy-chromaticite': XyChromaticite,
  'champ-lignes': ChampLignes, 'champ-proton': ChampProton, 'champ-electron': ChampElectron, 'pendule-hauteur': PenduleHauteur, seringue: Seringue, 'caracteristique-ui': CaracteristiqueUI,
  'lancer-horizontal': LancerHorizontal, 'mouvement-circulaire': MouvementCirculaire, 'jet-torricelli': JetTorricelli, 'young-schema': YoungSchema, 'diffraction-fente': DiffractionFente,
  'effet-photoelectrique': EffetPhotoelectrique, 'formule-topologique': FormuleTopologique, 'premier-principe': PremierPrincipe, 'lentille-conjug': LentilleConjug, 'niveaux-energie': NiveauxEnergie,
  'spectre-emission': SpectreEmission, 'spectre-absorption': SpectreAbsorption, 'filtres-jaune-cyan': FiltresJauneCyan,
  'cisaillement-plaques': CisaillementPlaques, 'boucle-rheologie': BoucleRheologie, 'courbe-reflectance': CourbeReflectance, 'trajectoire-parabole': TrajectoireParabole, 'spectres-sources': SpectresSources,
  'etalonnage-spectro': EtalonnageSpectro, 'etalonnage-kcl': EtalonnageKcl, 'etalonnage-sigma': EtalonnageSigma, 'courbe-integration': CourbeIntegration, 'chromatogramme-ei': ChromatogrammeEi, 'spectre-masse': SpectreMasse,
  'courbe-defloculation': CourbeDefloculation, 'ternaire-dilution': TernaireDilution, 'titrage-agcl': TitrageAgCl, 'titrage-acide-faible': TitrageAcideFaible,
  'fleche-echelle': FlecheEchelle, 'reflexion-miroir': ReflexionMiroir, 'deplacement-mm': DeplacementMM, 'multimetre-ma': MultimetreMa, 'histogrammes-ab': HistogrammesAB, 'huile-eau': HuileEau,
  'vitre-pression': VitrePression, 'plongeur-10m': Plongeur10, 'coulomb-charges': CoulombCharges, 'gravitation-masses': GravitationMasses, 'pile-resistance-interne': PileResistanceInterne,
  'travail-valise': TravailValise, 'piste-skieur': PisteSkieur, 'ccm-3-6': Ccm36, 'ccm-3-75': Ccm375, 'caisse-frottement': CaisseFrottement,
  'chariot-force': ChariotForce, 'chute-hauteur': ChuteHauteur, 'circuit-rc-valeurs': CircuitRcValeurs, 'condensateur-charge': CondensateurCharge, 'gaz-piston': GazPiston, 'lunette-afocale': LunetteAfocale, 'chauffage-eau': ChauffageEau,
  'conduite-debit': ConduiteDebit, 'pont-diviseur': PontDiviseur, 'caracteristique-capteur': CaracteristiqueCapteur, 'lunette-symboles': LunetteSymboles, 'ressort-horizontal': RessortHorizontal, 'circuit-lc': CircuitLc,
  'ccm-3-6b': Ccm366, 'maille-cfc': MailleCfc, 'chromato-resolution': ChromatoResolution, 'goutte-young': GouttYoung,
};
