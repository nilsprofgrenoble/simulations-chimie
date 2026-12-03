/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 4ᵉ série (lot 12 ; règles : voir DirectFigures.jsx).
//  Le dessin montre le montage et les données de l'énoncé, jamais la réponse.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, COTE, GRIS, EAU, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#2563eb', CUIVRE = '#c2733a';

// ── Pile ESH / cuivre, tension à vide mesurée ────────────────────────────────
function PileEshCu() {
  return (
    <Cadre hauteur={296} titre="Pile formée de l’électrode standard à hydrogène, à gauche, et d’une lame de cuivre plongée dans une solution d’ions Cu²⁺ à 1 mole par litre, à droite. L’électrode à hydrogène est une lame de platine dans une solution d’ions H⁺ à 1 mole par litre, sous une cloche où arrive du dihydrogène sous 1 bar. Un pont salin relie les deux béchers ; un voltmètre relié aux deux électrodes affiche 0,34 volt.">
      <path d="M40,120 L40,230 L170,230 L170,120" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <path d="M270,120 L270,230 L400,230 L400,120" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <rect x="42" y="150" width="126" height="78" fill={EAU} /><rect x="272" y="150" width="126" height="78" fill={EAU} />
      {/* cloche de l'ESH, arrivée de H₂, lame de platine */}
      <path d="M78,206 L78,70 Q78,62 86,62 L114,62 Q122,62 122,70 L122,206" fill="none" stroke={MUR} strokeWidth="2.5" />
      <path d="M78,84 L30,84" fill="none" stroke={MUR} strokeWidth="2.5" /><Fleche x1={34} y1={96} x2={72} y2={96} c={GRIS} l={6} />
      <Texte x={12} y={72} anchor="start" gras taille={13}>H₂ (1 bar)</Texte>
      <rect x="94" y="150" width="12" height="44" fill="#94a3b8" stroke={MUR} strokeWidth="2" /><line x1="100" y1="150" x2="100" y2="62" stroke={MUR} strokeWidth="2.5" />
      {[[88, 198], [112, 192], [90, 184], [111, 178]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="3" fill="#fff" stroke={GRIS} strokeWidth="1.2" />)}
      <Texte x={66} y={176} anchor="end" c={GRIS} taille={12}>Pt</Texte>
      {/* lame de cuivre */}
      <rect x="322" y="62" width="16" height="140" rx="3" fill={CUIVRE} stroke={MUR} strokeWidth="2.5" />
      {/* pont salin */}
      <path d="M150,212 L150,118 Q150,106 162,106 L278,106 Q290,106 290,118 L290,212" fill="none" stroke="#a16207" strokeWidth="14" strokeLinecap="round" opacity="0.45" />
      <Texte x={220} y={98} c={GRIS} taille={14}>pont salin</Texte>
      {/* voltmètre */}
      <path d="M100,62 L100,30 L196,30 M244,30 L330,30 L330,62" fill="none" stroke={MUR} strokeWidth="3" />
      <circle cx="220" cy="30" r="22" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={220} y={36} gras taille={17}>V</Texte>
      <rect x="250" y="44" width="62" height="26" rx="5" fill="#0f172a" /><Texte x={281} y={63} gras taille={15} c="#a7f3d0">0,34 V</Texte>
      <Texte x={105} y={252} gras taille={14}>électrode standard</Texte><Texte x={105} y={270} gras taille={14}>à hydrogène</Texte>
      <Texte x={335} y={252} gras taille={14}>Cu / Cu²⁺</Texte>
      <Texte x={105} y={289} c={GRIS} taille={13}>[H⁺] = 1 mol·L⁻¹</Texte><Texte x={335} y={270} c={GRIS} taille={13}>[Cu²⁺] = 1 mol·L⁻¹</Texte>
    </Cadre>);
}

// ── Cellule de conductimétrie : plaques de surface S, distance L ─────────────
function CelluleConductimetrie() {
  const plaque = x => <path d={`M${x},120 L${x + 26},104 L${x + 26},184 L${x},200 Z`} fill="#94a3b8" stroke={MUR} strokeWidth="2.5" strokeLinejoin="round" />;
  return (
    <Cadre hauteur={250} titre="Cellule de conductimétrie plongée dans une solution : deux plaques métalliques parallèles, de même surface S, placées face à face à la distance L l’une de l’autre. Elles sont reliées par des fils à un conductimètre.">
      <path d="M70,80 L70,236 L370,236 L370,80" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <rect x="72" y="96" width="296" height="138" fill={EAU} />
      {plaque(150)}{plaque(264)}
      <path d="M163,112 L163,44 L196,44 M244,44 L277,44 L277,104" fill="none" stroke={MUR} strokeWidth="2.5" />
      <rect x="196" y="28" width="48" height="32" rx="6" fill="#fff" stroke={MUR} strokeWidth="2.5" /><Texte x={220} y={50} gras taille={14}>σ</Texte>
      <Texte x={300} y={24} anchor="start" c={GRIS} taille={13}>conductimètre</Texte><path d="M298,22 L248,38" stroke={GRIS} strokeWidth="1.5" />
      <Fleche x1={178} y1={156} x2={262} y2={156} double /><Texte x={220} y={148} gras c={COTE}>L</Texte>
      <Texte x={118} y={160} gras c={COTE} anchor="end">S</Texte><path d="M122,155 L152,155" stroke={COTE} strokeWidth="2" />
      <Texte x={220} y={226} c={GRIS} taille={13}>solution</Texte>
    </Cadre>);
}

// ── Spectre en raies d'un signal et fréquence de coupure d'un passe-bas ─────
function SpectreDeuxRaies() {
  const X = f => 50 + f * 30;
  return (
    <Cadre hauteur={240} titre="Spectre du signal d’entrée : deux raies de même amplitude, à 1 kilohertz et à 10 kilohertz. Une droite verticale en pointillés marque la fréquence de coupure du filtre passe-bas, 2 kilohertz. Le spectre du signal de sortie n’est pas représenté.">
      <line x1="50" y1="190" x2="425" y2="190" stroke={MUR} strokeWidth="3" /><line x1="50" y1="190" x2="50" y2="30" stroke={MUR} strokeWidth="3" />
      <Texte x={56} y={24} anchor="start" c={GRIS} taille={13}>amplitude (signal d’entrée)</Texte>
      {[0, 2, 4, 6, 8, 10, 12].map(f => <g key={f}><line x1={X(f)} y1="190" x2={X(f)} y2="196" stroke={MUR} strokeWidth="2" /><Texte x={X(f)} y={212} taille={13}>{f}</Texte></g>)}
      <Texte x={240} y={234} c={GRIS} taille={13}>fréquence (kHz)</Texte>
      {[1, 10].map(f => <line key={f} x1={X(f)} y1="190" x2={X(f)} y2="70" stroke={BLEU} strokeWidth="6" strokeLinecap="round" />)}
      <line x1={X(2)} y1="194" x2={X(2)} y2="44" stroke={COTE} strokeWidth="2.5" strokeDasharray="7 5" />
      <Texte x={X(2) + 8} y={54} anchor="start" c={COTE} gras taille={14}>fréquence de coupure : 2 kHz</Texte>
    </Cadre>);
}

// ── Signal alternatif et plage d'entrée d'un CAN ─────────────────────────────
function CanPlage() {
  const Y = u => 155 - u * 22.5, pts = [];
  for (let t = 0; t <= 340; t += 4) pts.push(`${70 + t},${Y(Math.sin(t / 340 * 4 * Math.PI))}`);
  return (
    <Cadre hauteur={230} titre="Tension en fonction du temps : un signal sinusoïdal qui oscille entre moins 1 volt et plus 1 volt, autour de zéro. Une bande grisée représente la plage d’entrée du convertisseur, de 0 à 5 volts.">
      <rect x="70" y={Y(5)} width="345" height={Y(0) - Y(5)} fill="#e2e8f0" />
      <Texte x={242} y={Y(5) + 20} c={GRIS} gras taille={14}>plage d’entrée du CAN : 0 à 5 V</Texte>
      <line x1="70" y1={Y(0)} x2="425" y2={Y(0)} stroke={MUR} strokeWidth="2.5" /><line x1="70" y1="212" x2="70" y2="20" stroke={MUR} strokeWidth="3" />
      <Texte x={418} y={Y(0) + 20} c={GRIS} taille={13}>t</Texte><Texte x={76} y={18} anchor="start" c={GRIS} taille={13}>u (V)</Texte>
      {[-1, 0, 1, 5].map(u => <g key={u}><line x1="64" y1={Y(u)} x2="70" y2={Y(u)} stroke={MUR} strokeWidth="2" /><Texte x={58} y={Y(u) + 5} anchor="end" taille={13}>{u < 0 ? '−1' : u}</Texte></g>)}
      <line x1="70" y1={Y(-1)} x2="410" y2={Y(-1)} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3" strokeLinejoin="round" />
    </Cadre>);
}

// ── Deux représentations de Cram : coin plein et pointillés échangés ───────
function Cram({ cx, cy, haut, gauche, coin, tirets, nom }) {
  const coinBout = [cx + 58, cy + 22], tirBout = [cx + 20, cy + 62];
  const tirs = []; for (let k = 1; k <= 6; k++) { const f = k / 6.5, x = cx + (tirBout[0] - cx) * f, y = cy + (tirBout[1] - cy) * f, l = 2 + 7 * f; tirs.push(<line key={k} x1={x - l} y1={y + l * 0.32} x2={x + l} y2={y - l * 0.32} stroke={MUR} strokeWidth="2.2" />); }
  return (
    <g>
      <line x1={cx} y1={cy} x2={cx} y2={cy - 58} stroke={MUR} strokeWidth="3" /><line x1={cx} y1={cy} x2={cx - 52} y2={cy + 28} stroke={MUR} strokeWidth="3" />
      <polygon points={`${cx},${cy} ${coinBout[0]},${coinBout[1] - 7} ${coinBout[0] - 3},${coinBout[1] + 8}`} fill={MUR} />
      {tirs}
      <circle cx={cx} cy={cy} r="12" fill="#fff" /><Texte x={cx} y={cy + 6} gras taille={16}>C</Texte>
      <Texte x={cx} y={cy - 66} gras c={BLEU}>{haut}</Texte><Texte x={cx - 64} y={cy + 38} gras c={BLEU}>{gauche}</Texte>
      <Texte x={coinBout[0] + 14} y={coinBout[1] + 6} gras c={COTE}>{coin}</Texte><Texte x={tirBout[0] + 6} y={tirBout[1] + 22} gras c={COTE}>{tirets}</Texte>
      <Texte x={cx} y={cy + 112} gras taille={14}>{nom}</Texte>
    </g>);
}
function CramEchange() {
  return (
    <Cadre hauteur={240} titre="Deux représentations de Cram d’un même carbone portant quatre groupes différents a, b, c et d. Dans les deux dessins, a et b sont dans le plan de la feuille. Dans le dessin 1, c est sur la liaison en coin plein et d sur la liaison en pointillés ; dans le dessin 2, c et d sont échangés.">
      <Cram cx={120} cy={100} haut="a" gauche="b" coin="c" tirets="d" nom="dessin 1" />
      <Cram cx={320} cy={100} haut="a" gauche="b" coin="d" tirets="c" nom="dessin 2" />
      <Fleche x1={196} y1={60} x2={246} y2={60} c={GRIS} /><Texte x={221} y={44} c={GRIS} taille={13}>c ⇄ d</Texte>
    </Cadre>);
}

// ── Axe de pH : valeurs de pKa, domaines marqués « ? », pH de la solution éventuel ──
function AxePh({ pkas, ph, texte, titre }) {
  const X = p => 30 + p * 27, bornes = [0, ...pkas, 14], couleurs = pkas.length === 1 ? ['#fee2e2', '#dbeafe'] : ['#fee2e2', '#f1f5f9', '#dbeafe'];
  const nom = (k, p) => `pKa${pkas.length > 1 ? ['₁', '₂'][k] : ''} = ${String(p).replace('.', ',')}`;
  return (
    <Cadre hauteur={ph == null ? 170 : 210} titre={titre}>
      {bornes.slice(0, -1).map((a, k) => { const b = bornes[k + 1]; return <g key={k}><rect x={X(a) + 3} y="70" width={X(b) - X(a) - 6} height="40" rx="6" fill={couleurs[k]} /><Texte x={(X(a) + X(b)) / 2} y={98} gras taille={18} c={GRIS}>?</Texte></g>; })}
      <line x1="30" y1="130" x2="420" y2="130" stroke={MUR} strokeWidth="3" /><polygon points="428,130 416,124 416,136" fill={MUR} />
      <Texte x={426} y={156} gras taille={14}>pH</Texte>
      {[0, 2, 4, 6, 8, 10, 12, 14].filter(p => ph == null || Math.abs(p - ph) > 0.6).map(p => <g key={p}><line x1={X(p)} y1="126" x2={X(p)} y2="134" stroke={MUR} strokeWidth="2" /><Texte x={X(p)} y={150} c={GRIS} taille={12}>{p}</Texte></g>)}
      {pkas.map((p, k) => <g key={p}><line x1={X(p)} y1="62" x2={X(p)} y2="134" stroke={COTE} strokeWidth="2.5" /><Texte x={X(p)} y={52} gras c={COTE} taille={14}>{nom(k, p)}</Texte></g>)}
      {ph != null && <><circle cx={X(ph)} cy="130" r="7" fill={BLEU} stroke="#fff" strokeWidth="2" />
        <Fleche x1={X(ph)} y1={180} x2={X(ph)} y2={142} c={BLEU} l={7} /><Texte x={Math.min(Math.max(X(ph), 90), 350)} y={200} gras c={BLEU} taille={14}>{texte}</Texte></>}
    </Cadre>);
}
const AxePhCo2 = () => <AxePh pkas={[6.4, 10.3]} ph={8.1} texte="eau de mer : pH = 8,1" titre="Axe de pH gradué de 0 à 14. Deux valeurs sont repérées : pKa1 = 6,4 et pKa2 = 10,3. Elles délimitent trois domaines, chacun marqué d’un point d’interrogation. Le pH de l’eau de mer, 8,1, est repéré par un point." />;
const AxePhNh4 = () => <AxePh pkas={[9.2]} ph={7} texte="solution : pH = 7" titre="Axe de pH gradué de 0 à 14. La valeur pKa = 9,2 du couple NH4+ / NH3 sépare deux domaines, chacun marqué d’un point d’interrogation. Le pH de la solution, 7, est repéré par un point." />;
const AxePh487 = () => <AxePh pkas={[4.8]} ph={7} texte="solution : pH = 7" titre="Axe de pH gradué de 0 à 14. La valeur pKa = 4,8 sépare deux domaines, chacun marqué d’un point d’interrogation. Le pH de la solution, 7, est repéré par un point." />;
const AxePh48 = () => <AxePh pkas={[4.8]} titre="Axe de pH gradué de 0 à 14. La valeur pKa = 4,8 du couple RCOOH / RCOO− sépare deux domaines, chacun marqué d’un point d’interrogation." />;
const AxePhGlycine = () => <AxePh pkas={[2.4, 9.8]} ph={6} texte="solution : pH = 6" titre="Axe de pH gradué de 0 à 14. Deux valeurs sont repérées pour la glycine : pKa1 = 2,4 et pKa2 = 9,8. Elles délimitent trois domaines, chacun marqué d’un point d’interrogation. Le pH de la solution, 6, est repéré par un point." />;
const AxePhIndic = () => <AxePh pkas={[6.5]} ph={4} texte="solution : pH = 4" titre="Axe de pH gradué de 0 à 14. La valeur pKa = 6,5 de l’indicateur coloré sépare deux domaines, chacun marqué d’un point d’interrogation. Le pH de la solution, 4, est repéré par un point." />;

// ── Réponse d'une boucle fermée à un échelon de consigne ────────────────────
function ReponseEchelon() {
  const X = t => 60 + t * 35, Y = v => 200 - v * 140, pts = [];
  for (let t = 0; t <= 10; t += 0.1) pts.push(`${X(1 + t * 0.95)},${Y(0.85 * (1 - Math.exp(-t / 1.5) * Math.cos(1.6 * t)))}`);
  return (
    <Cadre hauteur={250} titre="Réponse d’une boucle de régulation fermée à un échelon de consigne. En pointillés, la consigne passe brusquement d’une valeur basse à une valeur haute. En trait plein, la mesure monte, dépasse sa valeur finale, oscille puis se stabilise. Aucune grandeur n’est repérée sur le graphique.">
      <line x1="60" y1="200" x2="425" y2="200" stroke={MUR} strokeWidth="3" /><line x1="60" y1="200" x2="60" y2="24" stroke={MUR} strokeWidth="3" />
      <Texte x={410} y={222} c={GRIS} taille={13}>temps</Texte><Texte x={66} y={20} anchor="start" c={GRIS} taille={13}>grandeur réglée</Texte>
      <path d={`M60,199 L${X(1)},199 L${X(1)},${Y(1)} L420,${Y(1)}`} fill="none" stroke={COTE} strokeWidth="2.5" strokeDasharray="8 5" />
      <polyline points={`60,200 ${pts.join(' ')}`} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round" />
      <Texte x={418} y={Y(1) - 10} anchor="end" gras c={COTE} taille={14}>consigne</Texte>
      <Texte x={418} y={Y(0.85) + 24} anchor="end" gras c={BLEU} taille={14}>mesure</Texte>
    </Cadre>);
}

// ── Courbe courant-potentiel avec palier ─────────────────────────────────────
function CourbeIEPalier() {
  const X = e => 60 + e * 350, Y = i => 200 - i * 140, pts = [];
  for (let e = 0; e <= 1; e += 0.01) pts.push(`${X(e)},${Y(0.9 / (1 + Math.exp(-(e - 0.42) / 0.045)))}`);
  return (
    <Cadre hauteur={240} titre="Courbe courant-potentiel d’une électrode : le courant i, en ordonnée, est nul aux faibles potentiels, croît rapidement, puis atteint un palier horizontal quand le potentiel E, en abscisse, augmente encore.">
      <line x1="60" y1="200" x2="425" y2="200" stroke={MUR} strokeWidth="3" /><line x1="60" y1="210" x2="60" y2="24" stroke={MUR} strokeWidth="3" />
      <Texte x={414} y={222} c={GRIS} taille={13}>E</Texte><Texte x={70} y={22} anchor="start" c={GRIS} taille={13}>i</Texte>
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={`M${X(0.62)},${Y(0.9) - 14} L${X(0.62)},${Y(0.9) - 22} L${X(1)},${Y(0.9) - 22} L${X(1)},${Y(0.9) - 14}`} fill="none" stroke={COTE} strokeWidth="2" />
      <Texte x={(X(0.62) + X(1)) / 2} y={Y(0.9) - 30} gras c={COTE} taille={14}>palier</Texte>
    </Cadre>);
}

// ── Profil énergétique à deux maxima ─────────────────────────────────────────
function ProfilIntermediaire() {
  return (
    <Cadre hauteur={240} titre="Profil énergétique d’une réaction : l’énergie, en ordonnée, monte jusqu’à un premier maximum, redescend vers un minimum noté M, remonte jusqu’à un second maximum puis redescend. L’avancement de la réaction est en abscisse.">
      <line x1="30" y1="210" x2="430" y2="210" stroke={MUR} strokeWidth="3" /><line x1="30" y1="20" x2="30" y2="210" stroke={MUR} strokeWidth="3" />
      <Texte x={38} y={20} anchor="start" c={GRIS} taille={13}>énergie</Texte><Texte x={370} y={230} c={GRIS} taille={13}>avancement</Texte>
      <path d="M45,150 L95,150 C135,150 135,50 165,50 C195,50 195,118 220,118 C245,118 250,72 280,72 C310,72 315,178 355,178 L415,178" fill="none" stroke={BLEU} strokeWidth="3.5" />
      <circle cx="220" cy="118" r="6" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={220} y={146} gras c={COTE}>M</Texte>
    </Cadre>);
}

// ── Diagramme de Perrin-Jablonski : absorption seule ─────────────────────────
function JablonskiAbsorption() {
  const niv = (y0, nom) => <g>
    <line x1="80" y1={y0} x2="300" y2={y0} stroke={MUR} strokeWidth="4" />
    {[1, 2, 3].map(k => <line key={k} x1="80" y1={y0 - 15 * k} x2="300" y2={y0 - 15 * k} stroke="#94a3b8" strokeWidth="1.8" />)}
    <Texte x={70} y={y0 + 5} anchor="end" gras>{nom}</Texte><Texte x={308} y={y0 + 5} anchor="start" c={GRIS} taille={12}>v = 0</Texte>
  </g>;
  return (
    <Cadre hauteur={240} titre="Diagramme de Perrin-Jablonski : l’état fondamental S0 et l’état excité S1, chacun avec ses niveaux de vibration. Une flèche d’absorption monte du niveau v = 0 de S0 vers un niveau de vibration élevé de S1. La suite est marquée d’un point d’interrogation.">
      {niv(220, 'S₀')}{niv(110, 'S₁')}
      <Fleche x1={140} y1={218} x2={140} y2={66} c={BLEU} /><Texte x={150} y={170} anchor="start" gras c={BLEU} taille={14}>absorption</Texte>
      <circle cx="140" cy="65" r="5" fill={COTE} /><Texte x={170} y={40} gras c={COTE} taille={20}>?</Texte><path d="M146,60 Q160,46 164,42" fill="none" stroke={COTE} strokeWidth="2" />
      <Texte x={360} y={150} c={GRIS} taille={12} anchor="middle">niveaux de</Texte><Texte x={360} y={166} c={GRIS} taille={12}>vibration</Texte>
    </Cadre>);
}

// ── Spectre IR d'une cétone (transmittance) ──────────────────────────────────
function SpectreIrCetone() {
  const bandes = [[1715, 28, 0.9], [2970, 30, 0.35], [2925, 25, 0.25], [1360, 20, 0.45], [1220, 22, 0.55], [1095, 15, 0.15], [530, 20, 0.3]];
  const pts = []; for (let k = 4000; k >= 600; k -= 5) { let d = 0.03; for (const [c, w, a] of bandes) d += a * Math.exp(-Math.pow((k - c) / w, 2)); pts.push(`${30 + (4000 - k) / 3400 * 380},${30 + 140 * Math.min(d, 0.95)}`); }
  return (
    <Cadre hauteur={250} titre="Spectre infrarouge d’un composé organique : transmittance en ordonnée, nombre d’onde de 4000 à 600 cm moins 1 en abscisse, décroissant de gauche à droite. Une bande fine et profonde apparaît vers 1715, des bandes fines moyennes vers 2950, 1360 et 1220 ; aucune bande large au-dessus de 3000.">
      <line x1="30" y1="30" x2="30" y2="180" stroke={MUR} strokeWidth="3" /><line x1="30" y1="30" x2="410" y2="30" stroke={MUR} strokeWidth="3" />
      {[4000, 3000, 2000, 1500, 1000].map(k => <g key={k}><line x1={30 + (4000 - k) / 3400 * 380} y1="30" x2={30 + (4000 - k) / 3400 * 380} y2="24" stroke={MUR} strokeWidth="2.5" /><Texte x={30 + (4000 - k) / 3400 * 380} y={16} taille={13}>{k}</Texte></g>)}
      <polyline points={pts.join(' ')} fill="none" stroke={COTE} strokeWidth="3" strokeLinejoin="round" />
      <Texte x={220} y={206} c={GRIS} taille={13}>nombre d’onde (cm⁻¹) — transmittance : 100 % en haut</Texte>
    </Cadre>);
}

// ── Chronophotographie courbe : vecteurs vitesse en M₂ et M₄ ─────────────────
function ChronoV2V4() {
  const cx = 220, cy = 262, R = 200, ind = ['₀', '₁', '₂', '₃', '₄', '₅', '₆'];
  const P = i => { const a = (210 + 20 * i) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a), a]; };
  const vec = (i, nom) => { const [x, y, a] = P(i), L = 56, tx = -Math.sin(a), ty = Math.cos(a), bx = x + L * tx, by = y + L * ty; return <g><Fleche x1={x} y1={y} x2={bx} y2={by} c={BLEU} /><Texte x={bx + 20 * Math.cos(a) - 6 * tx} y={by + 20 * Math.sin(a) + 5} gras c={BLEU}>{nom}</Texte></g>; };
  return (
    <Cadre hauteur={200} titre="Chronophotographie d’un mobile sur une trajectoire courbe : sept positions M0 à M6, relevées à intervalles de temps égaux. Les vecteurs vitesse v2 au point M2 et v4 au point M4 sont tracés, tangents à la trajectoire. Le vecteur variation de vitesse n’est pas tracé.">
      <path d={`M${P(-0.4)[0]},${P(-0.4)[1]} A${R},${R} 0 0 1 ${P(6.4)[0]},${P(6.4)[1]}`} fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 4" />
      {[0, 1, 2, 3, 4, 5, 6].map(i => { const [x, y, a] = P(i); return <g key={i}><circle cx={x} cy={y} r="6.5" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={cx + (R - 24) * Math.cos(a)} y={cy + (R - 24) * Math.sin(a) + 5} gras taille={13}>M{ind[i]}</Texte></g>; })}
      {vec(2, 'v₂')}{vec(4, 'v₄')}
    </Cadre>);
}

// ── Chronophotographie rectiligne avec échelle ───────────────────────────────
function ChronoEchelle() {
  const X = [40, 100, 160, 220, 280, 340], ind = ['₀', '₁', '₂', '₃', '₄', '₅'];
  return (
    <Cadre hauteur={210} titre="Chronophotographie d’un mobile sur une droite : positions successives séparées de 3,0 centimètres sur l’image, avec 0,040 seconde entre deux positions. Une barre d’échelle indique que 1 centimètre sur l’image correspond à 10 centimètres en réalité.">
      <line x1="20" y1="90" x2="420" y2="90" stroke={GRIS} strokeWidth="2" />
      {X.map((x, i) => <g key={i}><circle cx={x} cy="90" r="8" fill={COTE} stroke="#fff" strokeWidth="1.5" /><Texte x={x} y={70} gras taille={13}>M{ind[i]}</Texte></g>)}
      <Fleche x1={100} y1={118} x2={160} y2={118} double l={6} /><Texte x={130} y={140} gras c={COTE} taille={14}>3,0 cm</Texte>
      <Texte x={300} y={134} gras taille={14}>Δt = 0,040 s</Texte>
      <line x1="40" y1="180" x2="60" y2="180" stroke={MUR} strokeWidth="5" /><line x1="40" y1="173" x2="40" y2="187" stroke={MUR} strokeWidth="2" /><line x1="60" y1="173" x2="60" y2="187" stroke={MUR} strokeWidth="2" />
      <Texte x={70} y={185} anchor="start" taille={13}>échelle : 1 cm sur l’image ↔ 10 cm en réalité</Texte>
    </Cadre>);
}

export const DESSINS_4 = {
  'pile-esh-cu': PileEshCu, 'cellule-conductimetrie': CelluleConductimetrie, 'spectre-deux-raies': SpectreDeuxRaies, 'can-plage': CanPlage,
  'cram-echange': CramEchange, 'axe-ph-co2': AxePhCo2, 'axe-ph-nh4': AxePhNh4, 'axe-ph-48-7': AxePh487, 'axe-ph-48': AxePh48, 'axe-ph-glycine': AxePhGlycine, 'axe-ph-indic': AxePhIndic, 'reponse-echelon': ReponseEchelon, 'courbe-i-e-palier': CourbeIEPalier,
  'profil-intermediaire': ProfilIntermediaire, 'jablonski-absorption': JablonskiAbsorption, 'spectre-ir-cetone': SpectreIrCetone,
  'chrono-v2-v4': ChronoV2V4, 'chrono-echelle': ChronoEchelle,
};
