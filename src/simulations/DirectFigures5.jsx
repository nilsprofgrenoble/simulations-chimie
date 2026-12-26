/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 5ᵉ série (lot 14 ; règles : voir DirectFigures.jsx).
//  Rôle : faire comprendre la consigne (montrer l'objet ou la notion nommée), jamais donner la réponse.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, COTE, GRIS, EAU, Texte, Cadre } from './figuresCommun';

const BLEU = '#2563eb', ORANGE = '#ea580c', HUILE = '#fde68a';

// ── Cartes d'isoréponses (deux facteurs codés de −1 à +1) ───────────────────
const CX = x => 90 + (x + 1) * 125, CY = y => 248 - (y + 1) * 100;
function courbe(f, niveau) {
  // courbe de niveau f(x1, x2) = niveau, tracée colonne par colonne (f croissante en x2)
  const pts = [];
  for (let x = -1; x <= 1.0001; x += 0.02) {
    let lo = -3, hi = 3; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(x, m) < niveau) lo = m; else hi = m; }
    pts.push([CX(x), CY(lo)]);
  }
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
}
function Domaine({ id, children }) {
  return (<>
    <defs><clipPath id={id}><rect x={CX(-1)} y={CY(1)} width={CX(1) - CX(-1)} height={CY(-1) - CY(1)} /></clipPath></defs>
    <rect x={CX(-1)} y={CY(1)} width={CX(1) - CX(-1)} height={CY(-1) - CY(1)} fill="#f8fafc" stroke={MUR} strokeWidth="2.5" />
    <g clipPath={`url(#${id})`}>{children}</g>
    {[-1, 0, 1].map(v => <g key={v}><Texte x={CX(v)} y={CY(-1) + 18} taille={12} c={GRIS}>{v < 0 ? '−1' : v === 1 ? '+1' : '0'}</Texte><Texte x={CX(-1) - 8} y={CY(v) + 4} anchor="end" taille={12} c={GRIS}>{v < 0 ? '−1' : v === 1 ? '+1' : '0'}</Texte></g>)}
    <Texte x={CX(0)} y={CY(-1) + 36} c={GRIS} taille={13}>facteur 1 (codé)</Texte>
    <Texte x={CX(-1) - 30} y={CY(1) - 24} c={GRIS} taille={13} anchor="start">facteur 2 (codé)</Texte>
  </>);
}
const fVisco = (x, y) => y + 0.35 * Math.exp(2.3 * x);
function CarteIsoreponses() {
  const niveaux = [0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6], val = n => String(10 + n * 5).replace('.', ',');
  return (
    <Cadre hauteur={290} titre="Carte d’isoréponses pour deux facteurs codés de −1 à +1. Chaque courbe porte une valeur de la réponse, de 10 à 28. Les courbes sont espacées à gauche de la carte et très rapprochées dans le coin en haut à droite.">
      <Domaine id="iso-carte">
        {niveaux.map(n => <path key={n} d={courbe(fVisco, n)} fill="none" stroke={BLEU} strokeWidth="2.2" />)}
      </Domaine>
      {[0, 0.4, 0.8].map(n => <Texte key={n} x={CX(-1) + 6} y={CY(n - 0.035) - 5} anchor="start" gras taille={12} c={BLEU}>{val(n)}</Texte>)}
      {[1.2, 2.0].map(n => <Texte key={n} x={CX(Math.log((n - 1) / 0.35) / 2.3)} y={CY(1) - 6} gras taille={12} c={BLEU}>{val(n)}</Texte>)}
      <Texte x={CX(1) + 8} y={CY(0.9)} anchor="start" gras taille={12} c={BLEU}>… 28</Texte>
      <Texte x={CX(1) + 8} y={CY(0.2)} anchor="start" taille={12} c={GRIS}>valeurs de</Texte><Texte x={CX(1) + 8} y={CY(0.2) + 16} anchor="start" taille={12} c={GRIS}>la réponse</Texte>
    </Cadre>);
}
const fBrillant = (x, y) => y - 0.9 * x;
function CarteIsoreponsesDeux() {
  return (
    <Cadre hauteur={290} titre="Deux cartes d’isoréponses superposées, pour deux facteurs codés de −1 à +1. En bleu, les courbes de viscosité, dont la courbe 2 Pa·s en trait épais. En orange pointillé, les courbes de brillant, dont la courbe 60 en trait épais. Aucune zone n’est coloriée.">
      <Domaine id="iso-deux">
        {[0.4, 1.2, 2.0].map(n => <path key={n} d={courbe(fVisco, n)} fill="none" stroke={BLEU} strokeWidth={n === 1.2 ? 4 : 1.8} />)}
        {[-1, -0.4, 0.2].map(n => <path key={n} d={courbe(fBrillant, n)} fill="none" stroke={ORANGE} strokeWidth={n === -0.4 ? 4 : 1.8} strokeDasharray="7 5" />)}
      </Domaine>
      <Texte x={CX(1) + 8} y={CY(0.55)} anchor="start" gras taille={12} c={BLEU}>viscosité</Texte><Texte x={CX(1) + 8} y={CY(0.55) + 15} anchor="start" gras taille={12} c={BLEU}>2 Pa·s</Texte>
      <Texte x={CX(1) + 8} y={CY(-0.15)} anchor="start" gras taille={12} c={ORANGE}>brillant</Texte><Texte x={CX(1) + 8} y={CY(-0.15) + 15} anchor="start" gras taille={12} c={ORANGE}>60</Texte>
    </Cadre>);
}

// ── Diagrammes ternaires huile / eau / mélange actif ─────────────────────────
const TE = [100, 248], TH = [340, 248], TA = [220, 248 - 208];
const TP = (h, e, a) => [h * TH[0] + e * TE[0] + a * TA[0], h * TH[1] + e * TE[1] + a * TA[1]];
const dome = h => 0.3 * Math.sin(Math.PI * (h - 0.05) / 0.9);
function Triangle({ children, titre, hauteur = 280 }) {
  const zone = []; for (let h = 0.05; h <= 0.9501; h += 0.01) zone.push(TP(h, 1 - h - dome(h), dome(h)));
  return (
    <Cadre hauteur={hauteur} titre={titre}>
      <polygon points={[TE, TH, TA].map(p => p.join(',')).join(' ')} fill="#f8fafc" stroke={MUR} strokeWidth="3" strokeLinejoin="round" />
      {children(zone)}
      <Texte x={TE[0] - 6} y={TE[1] + 22} gras taille={14}>eau</Texte><Texte x={TH[0] + 6} y={TH[1] + 22} gras taille={14}>huile</Texte>
      <Texte x={TA[0]} y={TA[1] - 8} gras taille={14}>mélange actif</Texte>
    </Cadre>);
}
const Zone2Phases = ({ zone }) => <><polygon points={zone.map(p => p.join(',')).join(' ')} fill="#e2e8f0" stroke={GRIS} strokeWidth="2" /><Texte x={TP(0.5, 0.3, 0.2)[0]} y={TP(0.5, 0.3, 0.2)[1] + 4} c={GRIS} taille={12}>zone à deux phases</Texte></>;
function PointT({ h, a, nom, c = COTE, dy = -10 }) { const [x, y] = TP(h, 1 - h - a, a); return <g><circle cx={x} cy={y} r="5.5" fill={c} stroke="#fff" strokeWidth="1.5" /><Texte x={x} y={y + dy} gras c={c} taille={14}>{nom}</Texte></g>; }
function TernairePoint() {
  const [x, y] = TP(0.3, 0.2, 0.5);
  return (
    <Triangle titre="Diagramme ternaire huile, eau, mélange actif (sommets : eau en bas à gauche, huile en bas à droite, mélange actif en haut). Un point P représente un mélange à 30 % d’huile et 20 % d’eau en masse ; sa teneur en mélange actif est inconnue.">
      {() => <g className="hors-doigt"><circle cx={x} cy={y} r="6" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={x + 12} y={y - 8} anchor="start" gras c={COTE}>P</Texte>
        <Texte x={12} y={70} anchor="start" gras taille={13} c={COTE}>point P :</Texte><Texte x={12} y={90} anchor="start" taille={13}>huile 30 %</Texte><Texte x={12} y={108} anchor="start" taille={13}>eau 20 %</Texte><Texte x={12} y={126} anchor="start" taille={13} c={COTE} gras>mélange actif : ?</Texte></g>}
    </Triangle>);
}
function TernaireConjugaison() {
  const A = TP(0.098, 0.852, 0.05), B = TP(0.902, 0.048, 0.05);
  return (
    <Triangle titre="Diagramme ternaire huile, eau, mélange actif. Près du côté huile-eau, une zone grisée à deux phases. Une ligne de conjugaison traverse cette zone : elle passe par un point de mélange M et ses extrémités A et B sont sur la frontière de la zone.">
      {zone => <><Zone2Phases zone={zone} /><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={COTE} strokeWidth="3" />
        <PointT h={0.098} a={0.05} nom="A" /><PointT h={0.902} a={0.05} nom="B" /><PointT h={0.4} a={0.05} nom="M" c={BLEU} dy={22} />
        <Texte x={TP(0.66, 0.27, 0.07)[0]} y={TP(0.66, 0.27, 0.07)[1] - 4} c={COTE} gras taille={11}>ligne de conjugaison</Texte></>}
    </Triangle>);
}
function TernaireLevier() {
  return (
    <Triangle hauteur={296} titre="Diagramme ternaire huile, eau, mélange actif avec une zone à deux phases. Sur une ligne de conjugaison : la phase A à 10 % d’huile, le mélange global M à 40 % d’huile et la phase B à 90 % d’huile. La proportion de la phase B est inconnue.">
      {zone => { const A = TP(0.098, 0.852, 0.05), B = TP(0.902, 0.048, 0.05); return <><Zone2Phases zone={zone} /><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={COTE} strokeWidth="3" />
        <PointT h={0.098} a={0.05} nom="A" /><PointT h={0.902} a={0.05} nom="B" /><PointT h={0.4} a={0.05} nom="M" c={BLEU} dy={22} />
        <Texte x={220} y={290} taille={13}>huile : A 10 % ; M 40 % ; B 90 %</Texte></>; }}
    </Triangle>);
}

// ── Tubes de Winsor ──────────────────────────────────────────────────────────
function Tube({ x, couches, nom }) {
  const total = couches.reduce((s, c) => s + c[1], 0), hauts = couches.map(c => c[1] / total * 170), debuts = hauts.map((_, k) => 50 + hauts.slice(0, k).reduce((s, v) => s + v, 0));
  return (
    <g>
      {couches.map(([texte, , fond], k) => { const hh = hauts[k], y0 = debuts[k]; return <g key={k}><rect x={x - 38} y={y0} width="76" height={hh} fill={fond} /><Texte x={x + 50} y={y0 + hh / 2 + 5} anchor="start" taille={13}>{texte}</Texte></g>; })}
      <path d={`M${x - 38},40 L${x - 38},210 Q${x - 38},228 ${x},228 Q${x + 38},228 ${x + 38},210 L${x + 38},40`} fill="none" stroke={MUR} strokeWidth="3.5" />
      {nom && <Texte x={x} y={252} gras taille={14}>{nom}</Texte>}
    </g>);
}
const TubeWinsor3 = () => (
  <Cadre hauteur={250} titre="Tube à essais au repos contenant trois phases superposées : en haut une phase huile, au milieu une microémulsion, en bas une phase aqueuse.">
    <Tube x={150} couches={[['phase huile', 1, HUILE], ['microémulsion', 1.2, '#e9d5ff'], ['phase aqueuse', 1, EAU]]} />
  </Cadre>);
const TubeWinsor1 = () => (
  <Cadre hauteur={250} titre="Tube à essais au repos contenant deux phases : en haut un excès d’huile qui surnage, en bas une microémulsion huile dans eau.">
    <Tube x={150} couches={[['excès d’huile', 0.8, HUILE], ['microémulsion H/E', 1.6, '#dbeafe']]} />
  </Cadre>);

// ── Sphère de solubilité de Hansen ───────────────────────────────────────────
function Sphere({ titre, children, hauteur = 250 }) {
  return (
    <Cadre hauteur={hauteur} titre={titre}>
      <circle cx="200" cy="125" r="80" fill="#dcfce7" stroke="#15803d" strokeWidth="3" />
      <ellipse cx="200" cy="125" rx="80" ry="22" fill="none" stroke="#15803d" strokeWidth="1.5" strokeDasharray="5 4" />
      <circle cx="200" cy="125" r="5" fill="#15803d" /><Texte x={200} y={98} gras c="#15803d" taille={13}>polymère</Texte>
      <g stroke={GRIS} strokeWidth="2"><line x1="50" y1="226" x2="90" y2="226" /><line x1="50" y1="226" x2="50" y2="186" /><line x1="50" y1="226" x2="28" y2="242" /></g>
      <Texte x={98} y={230} anchor="start" c={GRIS} taille={12}>δD</Texte><Texte x={54} y={184} anchor="start" c={GRIS} taille={12}>δP</Texte><Texte x={24} y={232} anchor="end" c={GRIS} taille={12}>δH</Texte>
      <Texte x={200} y={228} c="#15803d" taille={13}>sphère de solubilité</Texte>
      {children}
    </Cadre>);
}
const Solvant = ({ x, y, nom }) => <g><circle cx={x} cy={y} r="7" fill={BLEU} stroke="#fff" strokeWidth="2" /><Texte x={x + 12} y={y + 5} anchor="start" gras c={BLEU} taille={14}>{nom}</Texte></g>;
const HansenDehors = () => (
  <Sphere titre="Représentation de la sphère de solubilité d’un polymère dans l’espace de Hansen (axes δD, δP, δH). Le point d’un solvant S est placé à l’extérieur de la sphère.">
    <Solvant x={330} y={70} nom="solvant S" />
  </Sphere>);
const HansenDeux = () => (
  <Sphere titre="Sphère de solubilité d’un polymère dans l’espace de Hansen. Deux solvants, S1 et S2, sont placés à l’extérieur de la sphère, de part et d’autre.">
    <Solvant x={70} y={60} nom="S₁" /><Solvant x={340} y={180} nom="S₂" />
  </Sphere>);
const HansenRed = () => (
  <Sphere titre="Sphère de solubilité du polymère P, de rayon R0 = 8,0 MPa½. Le point de l’acétone est à la distance Ra = 9,0 MPa½ du centre de la sphère. Le RED est inconnu.">
    <line x1="200" y1="125" x2="120" y2="125" stroke="#15803d" strokeWidth="2.5" /><Texte x={158} y={119} gras c="#15803d" taille={13}>R₀ = 8,0</Texte>
    <line x1="200" y1="125" x2={200 + 90 * 0.8} y2={125 - 90 * 0.6} stroke={BLEU} strokeWidth="2.5" strokeDasharray="6 4" />
    <Solvant x={200 + 90 * 0.8} y={125 - 90 * 0.6} nom="acétone" /><Texte x={300} y={110} anchor="start" gras c={BLEU} taille={13}>Ra = 9,0</Texte>
    <Texte x={420} y={240} anchor="end" c={GRIS} taille={12}>(en MPa½)</Texte>
  </Sphere>);

// ── Cartes de contrôle ───────────────────────────────────────────────────────
function CarteControle({ titre, points, valeurs, inconnue }) {
  const Y = k => 130 - k * 30; // k en nombre d'écarts-types
  const lignes = [[3, 'm + 3s', COTE], [2, 'm + 2s', ORANGE], [0, 'm', MUR], [-2, 'm − 2s', ORANGE], [-3, 'm − 3s', COTE]];
  return (
    <Cadre hauteur={250} titre={titre}>
      {lignes.map(([k, t, c]) => <g key={k}><line x1="70" y1={Y(k)} x2="350" y2={Y(k)} stroke={c} strokeWidth={k === 0 ? 2.5 : 2} strokeDasharray={k === 0 ? '' : '7 5'} />
        <Texte x={64} y={Y(k) + 5} anchor="end" taille={12} c={c} gras>{t}</Texte>
        {valeurs && valeurs[k] && <Texte x={356} y={Y(k) + 5} anchor="start" taille={12} c={c} gras>{valeurs[k]}</Texte>}
        {inconnue === k && <Texte x={356} y={Y(k) + 5} anchor="start" taille={13} c={c} gras>?</Texte>}</g>)}
      <Texte x={356} y={Y(3) - 12} anchor="start" taille={11} c={GRIS}>action</Texte><Texte x={356} y={Y(2) + 20} anchor="start" taille={11} c={GRIS}>surveillance</Texte>
      <polyline points={points.map((k, i) => `${86 + i * 20},${Y(k)}`).join(' ')} fill="none" stroke="#94a3b8" strokeWidth="1.5" />
      {points.map((k, i) => <circle key={i} cx={86 + i * 20} cy={Y(k)} r="4.5" fill={BLEU} />)}
      <line x1="70" y1="235" x2="350" y2="235" stroke={MUR} strokeWidth="2" /><Texte x={210} y={250} c={GRIS} taille={12}>contrôles successifs</Texte>
    </Cadre>);
}
const CarteControleAction = () => <CarteControle points={[0.3, -0.8, 1.1, -0.2, 0.6, -1.4, 0.2, 0.9, -0.5, 3.4, 0.1, -0.6, 0.4, -0.1]} titre="Carte de contrôle : ligne de la moyenne m, limites de surveillance m ± 2s et limites d’action m ± 3s. Les points des contrôles successifs restent autour de la moyenne, sauf un point qui dépasse la limite d’action supérieure." />;
const CarteControleSerie = () => <CarteControle points={[-0.6, 0.4, -1.1, 0.3, 0.7, 0.5, 1.0, 0.4, 1.3, 0.8, -0.4, -0.3, 0.2, -0.7]} titre="Carte de contrôle : moyenne m, limites de surveillance et d’action. Tous les points sont dans les limites ; sept points consécutifs, du quatrième au dixième, sont au-dessus de la moyenne." />;
const CarteControleLimite = () => <CarteControle points={[0.3, -0.8, 1.1, -0.2, 0.6, -1.4, 0.2, 0.9, -0.5, 0.1, -0.6, 0.4, -0.1, 0.5]} valeurs={{ 0: '10,00' }} inconnue={3} titre="Carte de contrôle de moyenne m = 10,00 mg/L et d’écart-type s = 0,05 mg/L. La valeur de la limite d’action supérieure m + 3s est inconnue." />;

// ── Gouttes : angle de contact ───────────────────────────────────────────────
function Goutte({ cx, base, a, theta }) {
  const t = theta * Math.PI / 180, R = a / Math.sin(t);
  return <path d={`M${cx - a},${base} A${R},${R} 0 ${theta > 90 ? 1 : 0} 1 ${cx + a},${base} Z`} fill="#bfdbfe" stroke={BLEU} strokeWidth="2.5" />;
}
function GouttesAngles() {
  const g = [[15, 46], [60, 34], [95, 28], [140, 22]];
  return (
    <Cadre hauteur={200} titre="Quatre gouttes d’un même liquide posées sur quatre films. Leurs angles de contact sont 15 degrés, 60 degrés, 95 degrés et 140 degrés.">
      {g.map(([th, a], i) => { const cx = 62 + i * 105; return <g key={th}><rect x={cx - 50} y="130" width="100" height="14" fill="#cbd5e1" stroke={MUR} strokeWidth="2" /><Goutte cx={cx} base={130} a={a} theta={th} />
        <Texte x={cx} y={170} gras c={COTE}>θ = {th}°</Texte><Texte x={cx} y={190} c={GRIS} taille={12}>film {i + 1}</Texte></g>; })}
    </Cadre>);
}
function GoutteEtalee() {
  return (
    <Cadre hauteur={180} titre="Une goutte déposée sur un solide (à gauche) s’étale complètement en un film mince (à droite) : l’angle de contact vaut 0 degré.">
      <rect x="20" y="110" width="170" height="16" fill="#cbd5e1" stroke={MUR} strokeWidth="2" /><Goutte cx={105} base={110} a={30} theta={70} /><Texte x={105} y={150} c={GRIS} taille={13}>goutte déposée</Texte>
      <path d="M200,95 L240,95" stroke={COTE} strokeWidth="2.5" /><polygon points="246,95 236,89 236,101" fill={COTE} />
      <rect x="255" y="110" width="170" height="16" fill="#cbd5e1" stroke={MUR} strokeWidth="2" /><rect x="258" y="105" width="164" height="5" rx="2" fill="#bfdbfe" stroke={BLEU} strokeWidth="1.5" />
      <Texte x={340} y={150} c={GRIS} taille={13}>après étalement</Texte><Texte x={340} y={80} gras c={COTE}>θ = 0°</Texte>
    </Cadre>);
}

// ── Régulation tout ou rien à deux seuils ────────────────────────────────────
function ToutOuRien() {
  const Y = T => 150 - (T - 60) * 22, pts = [], marche = [];
  let x = 70, haut = true;
  pts.push([x, Y(58)]);
  while (x < 400) { const dx = haut ? 48 : 96; const x2 = Math.min(x + dx, 410); const T2 = haut ? 58 + 4 * (x2 - x) / 48 : 62 - 4 * (x2 - x) / 96; marche.push([x, x2, haut]); pts.push([x2, Y(T2)]); x = x2; haut = !haut; }
  return (
    <Cadre hauteur={250} titre="Régulation tout ou rien à deux seuils, 58 et 62 degrés. La température monte quand le chauffage est allumé jusqu’au seuil haut, où il s’éteint ; elle descend alors jusqu’au seuil bas, où il se rallume. Sous la courbe, une bande indique l’état du chauffage. L’axe du temps n’est pas gradué.">
      <line x1="70" y1="25" x2="70" y2="200" stroke={MUR} strokeWidth="3" /><Texte x={76} y={22} anchor="start" c={GRIS} taille={13}>T (°C)</Texte>
      {[62, 58].map(T => <g key={T}><line x1="70" y1={Y(T)} x2="415" y2={Y(T)} stroke={COTE} strokeWidth="2" strokeDasharray="7 5" /><Texte x={62} y={Y(T) + 5} anchor="end" gras c={COTE} taille={13}>{T}</Texte></g>)}
      <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={BLEU} strokeWidth="3" strokeLinejoin="round" />
      {marche.map(([a, b, on], k) => <rect key={k} x={a} y="205" width={b - a} height="16" fill={on ? '#fca5a5' : '#e2e8f0'} stroke="#fff" />)}
      <Texte x={66} y={218} anchor="end" taille={11} c={GRIS}>chauffage</Texte>
      <Texte x={94} y={242} taille={11} c="#b91c1c">allumé</Texte><Texte x={166} y={242} taille={11} c={GRIS}>éteint</Texte><Texte x={405} y={242} anchor="end" c={GRIS} taille={12}>temps</Texte>
    </Cadre>);
}

// ── Carte 2D COSY ────────────────────────────────────────────────────────────
function CarteCosy() {
  const X = d => 330 - d * 42, Y = d => 262 - d * 42, sig = [1.2, 2.0, 4.1];
  const tache = (a, b, k) => <ellipse key={k} cx={X(a)} cy={Y(b)} rx="8" ry="8" fill="none" stroke={BLEU} strokeWidth="2" />;
  return (
    <Cadre hauteur={300} titre="Carte 2D COSY du proton : les deux axes sont des déplacements chimiques en ppm, avec le spectre à une dimension tracé au-dessus. On voit des taches sur la diagonale, une pour chaque signal, et deux taches symétriques en dehors de la diagonale.">
      <rect x={X(5)} y={Y(5)} width={X(0) - X(5)} height={Y(0) - Y(5)} fill="#f8fafc" stroke={MUR} strokeWidth="2.5" />
      <line x1={X(5)} y1={Y(5)} x2={X(0)} y2={Y(0)} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 4" />
      {sig.map((d, k) => tache(d, d, 'd' + k))}{tache(1.2, 4.1, 'h1')}{tache(4.1, 1.2, 'h2')}
      {sig.map(d => <line key={d} x1={X(d)} y1={Y(5) - 4} x2={X(d)} y2={Y(5) - (d === 2 ? 26 : 18)} stroke={COTE} strokeWidth="3" />)}
      {[0, 1, 2, 3, 4, 5].map(d => <g key={d}><Texte x={X(d)} y={Y(0) + 18} taille={12} c={GRIS}>{d}</Texte><Texte x={X(0) + 8} y={Y(d) + 4} anchor="start" taille={12} c={GRIS}>{d}</Texte></g>)}
      <Texte x={X(2.5)} y={Y(0) + 34} c={GRIS} taille={12}>δ (ppm)</Texte><Texte x={X(0) + 8} y={Y(5) - 8} anchor="start" c={GRIS} taille={12}>δ (ppm)</Texte>
    </Cadre>);
}

export const DESSINS_5 = {
  'isoreponses-carte': CarteIsoreponses, 'isoreponses-deux': CarteIsoreponsesDeux,
  'ternaire-point': TernairePoint, 'ternaire-conjugaison': TernaireConjugaison, 'ternaire-levier': TernaireLevier,
  'winsor-3': TubeWinsor3, 'winsor-1': TubeWinsor1,
  'hansen-dehors': HansenDehors, 'hansen-deux': HansenDeux, 'hansen-red': HansenRed,
  'controle-action': CarteControleAction, 'controle-serie': CarteControleSerie, 'controle-limite': CarteControleLimite,
  'gouttes-angles': GouttesAngles, 'goutte-etalee': GoutteEtalee, 'tout-ou-rien': ToutOuRien, 'carte-cosy': CarteCosy,
};
