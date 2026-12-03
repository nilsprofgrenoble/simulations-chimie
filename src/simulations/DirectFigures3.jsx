/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 3ᵉ série (règles : voir DirectFigures.jsx).
//  Le dessin montre le montage et les données de l'énoncé, jamais la réponse.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, COTE, GRIS, EAU, Texte, Fleche, Paroi, Cadre } from './figuresCommun';

const BLEU = '#2563eb', VERT = '#16a34a';

// ── Pile à deux béchers : montage sans polarité ni sens indiqués (Zn/Ag ou métaux quelconques) ──
function PileDeuxBechers({ titre, gauche, droite, sousGauche, sousDroite, couleurs = ['#cbd5e1', '#e5e7eb'] }) {
  return (
    <Cadre hauteur={sousGauche ? 280 : 260} titre={titre}>
      <path d="M40,120 L40,230 L170,230 L170,120" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <path d="M270,120 L270,230 L400,230 L400,120" fill="none" stroke={MUR} strokeWidth="4" strokeLinejoin="round" />
      <rect x="42" y="150" width="126" height="78" fill={EAU} /><rect x="272" y="150" width="126" height="78" fill={EAU} />
      <rect x="92" y="62" width="16" height="140" rx="3" fill={couleurs[0]} stroke={MUR} strokeWidth="2.5" />
      <rect x="322" y="62" width="16" height="140" rx="3" fill={couleurs[1]} stroke={MUR} strokeWidth="2.5" />
      <path d="M100,62 L100,38 L330,38 L330,62" fill="none" stroke={MUR} strokeWidth="3" />
      <circle cx="215" cy="38" r="17" fill="#fef9c3" stroke={MUR} strokeWidth="3" /><path d="M204,27 L226,49 M226,27 L204,49" stroke={MUR} strokeWidth="2.5" />
      <path d="M140,200 L140,118 Q140,106 152,106 L288,106 Q300,106 300,118 L300,200" fill="none" stroke="#a16207" strokeWidth="14" strokeLinecap="round" opacity="0.45" />
      <Texte x={105} y={252} gras>{gauche}</Texte><Texte x={335} y={252} gras>{droite}</Texte>
      {sousGauche && <><Texte x={105} y={271} c={GRIS} taille={13}>{sousGauche}</Texte><Texte x={335} y={271} c={GRIS} taille={13}>{sousDroite}</Texte></>}
      <Texte x={220} y={98} c={GRIS} taille={14}>pont salin</Texte>
      <Texte x={215} y={16} c={GRIS} taille={14}>lampe</Texte>
    </Cadre>);
}
const PileZnAg = () => <PileDeuxBechers gauche="Zn / Zn²⁺" droite="Ag / Ag⁺" titre="Pile composée de deux béchers reliés par un pont salin. À gauche, une lame de zinc dans une solution contenant des ions Zn²⁺ ; à droite, une lame d’argent dans une solution contenant des ions Ag⁺. Les deux lames sont reliées par un fil qui passe par une lampe. Aucun sens de circulation n’est indiqué." />;
const PileGenerique = () => <PileDeuxBechers gauche="métal M₁" droite="métal M₂" sousGauche="dans une solution de ses ions" sousDroite="dans une solution de ses ions" couleurs={['#cbd5e1', '#fcd9b6']} titre="Pile composée de deux béchers reliés par un pont salin. Chaque bécher contient une lame de métal (M1 à gauche, M2 à droite) plongée dans une solution des ions de ce métal. Les deux lames sont reliées par un fil qui passe par une lampe. Aucune polarité ni aucun sens de circulation n’est indiqué." />;

// ── Réservoir régulé en niveau ───────────────────────────────────────────────
function ReservoirRegulation() {
  return (
    <Cadre hauteur={260} titre="Réservoir dont on règle le niveau. Une vanne sur la canalisation d’arrivée, en haut à gauche ; un capteur de niveau relié à un régulateur qui commande cette vanne ; une sortie de soutirage vers l’aval, en bas à droite, dont le débit dépend de l’utilisation.">
      <path d="M170,60 L170,230 L330,230 L330,60" fill="none" stroke={MUR} strokeWidth="5" strokeLinejoin="round" />
      <rect x="172" y="120" width="156" height="108" fill={EAU} /><path d="M172,120 Q210,112 250,120 T328,120" fill="none" stroke={BLEU} strokeWidth="3" />
      <path d="M30,70 L110,70" stroke={MUR} strokeWidth="12" strokeLinecap="round" /><path d="M110,70 L200,70" stroke={MUR} strokeWidth="12" strokeLinecap="round" />
      <path d="M72,70 m-14,-16 l28,32 M72,70 m14,-16 l-28,32" stroke={COTE} strokeWidth="3" strokeLinecap="round" />
      <Texte x={72} y={38} gras taille={14} c={COTE}>vanne</Texte><Texte x={150} y={52} c={GRIS} taille={14}>arrivée</Texte>
      <Fleche x1={110} y1={90} x2={150} y2={90} c={BLEU} />
      <path d="M330,200 L400,200" stroke={MUR} strokeWidth="12" strokeLinecap="round" /><Fleche x1={350} y1={226} x2={396} y2={226} c={BLEU} /><Texte x={372} y={176} c={GRIS} taille={14}>soutirage</Texte>
      <rect x="205" y="140" width="10" height="70" fill="#fff" stroke={VERT} strokeWidth="2.5" /><Texte x={209} y={132} c={VERT} gras taille={14}>capteur</Texte>
      <rect x="40" y="170" width="92" height="40" rx="8" fill="#fff" stroke={MUR} strokeWidth="2.5" /><Texte x={86} y={195} gras taille={14}>régulateur</Texte>
      <path d="M205,196 L132,192" stroke={VERT} strokeWidth="2.5" strokeDasharray="5 4" fill="none" /><path d="M86,170 L72,90" stroke={COTE} strokeWidth="2.5" strokeDasharray="5 4" fill="none" />
    </Cadre>);
}

// ── Looping : hauteur de départ h, rayon R ───────────────────────────────────
function LoopingChariot() {
  const cx = 300, cy = 150, R = 70, bas = cy + R;
  return (
    <Cadre hauteur={270} titre="Piste avec un looping circulaire de rayon R. Un chariot est lâché sans vitesse d’un point de hauteur h au-dessus du bas de la piste, descend une pente puis aborde le looping. Aucune valeur numérique n’est portée sur le schéma.">
      <path d={`M40,40 Q70,${bas - 20} 150,${bas} L${cx},${bas} A${R},${R} 0 1 1 ${cx},${cy - R} A${R},${R} 0 1 1 ${cx},${bas} L420,${bas}`} fill="none" stroke={MUR} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="40" cy="34" r="11" fill="#f59e0b" stroke={MUR} strokeWidth="2.5" />
      <Fleche x1={14} y1={46} x2={14} y2={bas - 2} double /><Texte x={28} y={140} anchor="start" gras c={COTE}>h</Texte>
      <line x1="14" y1={bas} x2="150" y2={bas} stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
      <Fleche x1={cx} y1={cy} x2={cx + R * 0.68} y2={cy - R * 0.68} c={GRIS} /><Point2 x={cx} y={cy} /><Texte x={cx + 14} y={cy + 4} anchor="start" gras taille={15}>R</Texte>
      <Texte x={cx} y={bas + 34} c={GRIS} taille={14}>looping</Texte>
    </Cadre>);
}
const Point2 = ({ x, y }) => <circle cx={x} cy={y} r="4" fill={GRIS} />;

// ── Évaporateur en continu ───────────────────────────────────────────────────
function EvaporateurBilan() {
  return (
    <Cadre hauteur={250} titre="Évaporateur en continu. Entrée : 2 000 kilogrammes par heure de solution à 8 % en masse de soluté. Sortie liquide : solution à 20 % en masse, débit inconnu. Sortie vapeur d’eau : débit d’eau évaporée inconnu.">
      <rect x="150" y="70" width="140" height="130" rx="18" fill="#fff" stroke={MUR} strokeWidth="4" /><rect x="152" y="140" width="136" height="58" rx="14" fill={EAU} />
      <path d="M180,168 q10,-10 20,0 t20,0 t20,0 t20,0" fill="none" stroke={BLEU} strokeWidth="2.5" /><path d="M175,205 L265,205 M180,213 L260,213" stroke={COTE} strokeWidth="3" strokeLinecap="round" />
      <Texte x={220} y={112} gras>évaporateur</Texte>
      <Fleche x1={20} y1={160} x2={146} y2={160} c={BLEU} /><Texte x={16} y={100} anchor="start" gras taille={14}>entrée</Texte><Texte x={16} y={118} anchor="start" gras taille={14}>2 000 kg·h⁻¹</Texte><Texte x={16} y={136} anchor="start" taille={14} c={GRIS}>solution à 8 %</Texte>
      <Fleche x1={220} y1={68} x2={220} y2={22} c={GRIS} /><Texte x={232} y={30} anchor="start" gras taille={14}>vapeur d’eau : ?</Texte>
      <Fleche x1={292} y1={186} x2={420} y2={186} c={BLEU} /><Texte x={300} y={216} anchor="start" gras taille={14}>solution à 20 %</Texte><Texte x={300} y={234} anchor="start" gras taille={14}>débit : ?</Texte>
    </Cadre>);
}

// ── Solubilité du chlorure d'ammonium : trois points mesurés ─────────────────
function SolubiliteNh4cl() {
  const X = t => 70 + t * 5.6, Y = s => 210 - s * 3.1;
  const pts = [[20, 37.2], [40, 45.8], [60, 55.2]];
  return (
    <Cadre hauteur={260} titre="Solubilité du chlorure d’ammonium pour 100 grammes d’eau en fonction de la température : 37,2 g à 20 degrés, 45,8 g à 40 degrés, 55,2 g à 60 degrés. Les trois points sont reliés par une courbe croissante.">
      <g stroke={MUR} strokeWidth="3" strokeLinecap="round"><line x1="70" y1="210" x2="420" y2="210" /><line x1="70" y1="210" x2="70" y2="26" /></g>
      <Texte x={245} y={250} c={GRIS} taille={14}>température (°C)</Texte><Texte x={76} y={20} anchor="start" c={GRIS} taille={14}>solubilité (g pour 100 g d’eau)</Texte>
      {[0, 20, 40, 60].map(t => <g key={t}><line x1={X(t)} y1="210" x2={X(t)} y2="216" stroke={MUR} strokeWidth="2" /><Texte x={X(t)} y={232} taille={14}>{t}</Texte></g>)}
      <polyline points={pts.map(([t, s]) => `${X(t)},${Y(s)}`).join(' ')} fill="none" stroke={COTE} strokeWidth="3" strokeLinejoin="round" />
      {pts.map(([t, s]) => <g key={t}><circle cx={X(t)} cy={Y(s)} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.5" /><Texte x={X(t) + 4} y={Y(s) - 14} gras taille={14}>{String(s).replace('.', ',')}</Texte></g>)}
    </Cadre>);
}

// ── Goutte d'huile dans l'eau (loi de Stokes) ───────────────────────────────
function StokesGoutte() {
  return (
    <Cadre hauteur={250} titre="Une goutte d’huile de rayon 5,0 micromètres et de masse volumique 900 kilogrammes par mètre cube, dans de l’eau de masse volumique 1 000 kilogrammes par mètre cube et de viscosité 1,0×10⁻³ pascal-seconde. La vitesse de la goutte est inconnue.">
      <rect x="30" y="20" width="380" height="210" rx="10" fill={EAU} stroke={MUR} strokeWidth="3" />
      <circle cx="120" cy="125" r="34" fill="#fde68a" stroke="#a16207" strokeWidth="3" /><Texte x={120} y={108} gras taille={14}>huile</Texte>
      <line x1="120" y1="125" x2="154" y2="125" stroke={COTE} strokeWidth="2.5" /><Texte x={122} y={178} c={COTE} gras taille={14}>r = 5,0 µm</Texte>
      <Texte x={190} y={70} anchor="start" gras taille={14}>goutte : ρ = 900 kg·m⁻³</Texte>
      <Texte x={190} y={110} anchor="start" gras taille={14}>eau : ρ = 1 000 kg·m⁻³</Texte>
      <Texte x={190} y={134} anchor="start" gras taille={14}>η = 1,0×10⁻³ Pa·s</Texte>
      <Texte x={190} y={186} anchor="start" gras taille={15} c={COTE}>vitesse de la goutte : v = ?</Texte>
    </Cadre>);
}

// ── Coalescence de huit gouttes ──────────────────────────────────────────────
function Coalescence8() {
  const g = [0, 1, 2, 3].flatMap(i => [[40 + 40 * i, 80], [40 + 40 * i, 120]]);
  return (
    <Cadre hauteur={230} titre="Huit gouttes identiques de diamètre 2,0 micromètres fusionnent en une seule goutte, dont le diamètre est inconnu. Le volume total d’huile est conservé.">
      {g.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="18" fill="#fde68a" stroke="#a16207" strokeWidth="2.5" />)}
      <Texte x={95} y={196} gras taille={14}>8 gouttes, d = 2,0 µm</Texte>
      <Fleche x1={192} y1={110} x2={262} y2={110} c={COTE} /><Texte x={227} y={94} c={COTE} gras taille={14}>fusion</Texte>
      <circle cx="355" cy="110" r="36" fill="#fde68a" stroke="#a16207" strokeWidth="3" />
      <Texte x={355} y={196} gras taille={14}>1 goutte, d = ?</Texte>
    </Cadre>);
}

// ── Film humide / film sec ───────────────────────────────────────────────────
function FilmHumideSec() {
  return (
    <Cadre hauteur={256} titre="Un film de peinture humide d’épaisseur 120 micromètres posé sur un support. Après séchage, le film sec a une épaisseur inconnue. L’extrait sec volumique du produit est de 45 %.">
      <rect x="30" y="170" width="380" height="30" fill="#cbd5e1" stroke={MUR} strokeWidth="3" /><Texte x={220} y={191} c={GRIS} taille={14}>support</Texte>
      <rect x="40" y="95" width="150" height="75" fill="#bfdbfe" stroke={BLEU} strokeWidth="3" /><Texte x={115} y={138} gras taille={14}>film humide</Texte>
      <Fleche x1={22} y1={96} x2={22} y2={168} double /><Texte x={30} y={70} anchor="start" gras taille={14} c={COTE}>120 µm</Texte>
      <Fleche x1={205} y1={132} x2={250} y2={132} c={COTE} /><Texte x={228} y={118} c={COTE} gras taille={14}>séchage</Texte>
      <rect x="265" y="134" width="150" height="36" fill="#bfdbfe" stroke={BLEU} strokeWidth="3" /><Texte x={340} y={122} gras taille={14}>film sec</Texte><Texte x={220} y={246} c={GRIS} taille={13}>schéma non à l’échelle</Texte>
      <Texte x={340} y={230} gras taille={14} c={COTE}>épaisseur sèche : ?</Texte>
      <Texte x={115} y={230} gras taille={14}>extrait sec volumique 45 %</Texte>
    </Cadre>);
}

// ── Source ponctuelle : deux distances ───────────────────────────────────────
function SourceDistance() {
  return (
    <Cadre hauteur={230} titre="Une source ponctuelle émet dans toutes les directions. On compare deux positions de l’observateur : l’une à la distance d de la source, l’autre à la distance 2d. Les rayons divergent en s’éloignant.">
      {[-10, -5, 0, 5, 10].map(a => { const r = a * Math.PI / 180; return <line key={a} x1="50" y1="90" x2={50 + 360 * Math.cos(r)} y2={90 + 360 * Math.sin(r)} stroke="#fbbf24" strokeWidth="2" opacity="0.7" />; })}
      <circle cx="50" cy="90" r="12" fill="#f59e0b" stroke={MUR} strokeWidth="3" /><Texte x={50} y={126} gras taille={14}>source</Texte>
      <line x1="200" y1="62" x2="200" y2="118" stroke={MUR} strokeWidth="5" /><line x1="350" y1="62" x2="350" y2="118" stroke={MUR} strokeWidth="5" />
      <Texte x={200} y={50} gras taille={14}>position 1</Texte><Texte x={350} y={50} gras taille={14}>position 2</Texte>
      <Fleche x1={52} y1={170} x2={198} y2={170} double /><Texte x={125} y={162} gras c={COTE}>d</Texte>
      <Fleche x1={52} y1={208} x2={348} y2={208} double /><Texte x={200} y={200} gras c={COTE}>2d</Texte>
    </Cadre>);
}

export const DESSINS_3 = { 'pile-zn-ag': PileZnAg, 'pile-generique': PileGenerique, 'reservoir-regulation': ReservoirRegulation, 'looping-chariot': LoopingChariot, 'evaporateur-bilan': EvaporateurBilan, 'solubilite-nh4cl': SolubiliteNh4cl, 'stokes-goutte': StokesGoutte, 'coalescence-8': Coalescence8, 'film-humide-sec': FilmHumideSec, 'source-distance': SourceDistance };
