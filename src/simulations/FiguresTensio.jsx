/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct « Tensioactifs et émulsions » (BTS). Règle : les données sur le dessin, l'énoncé très court,
// gros caractères (téléphone), et le dessin ne donne jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const ROUGE = '#b91c1c', BLEU = '#1d4ed8', EAU = '#cfe6fb', TETE = '#38bdf8', QUEUE = '#64748b';

// une molécule de tensioactif : queue en zigzag et tête ronde (ou écrite)
const Queue = ({ x, y, n = 10, l = 18 }) => <path d={`M${x},${y} ` + Array.from({ length: n }, (_, i) => `L${x + (i + 1) * l},${y + (i % 2 ? 0 : -14)}`).join(' ')} fill="none" stroke={QUEUE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />;
const Molecule = ({ tete, ion, titre }) => (
  <Cadre hauteur={120} titre={titre}>
    <Queue x={30} y={66} n={10} l={17} />
    <rect x="200" y="28" width="150" height="68" rx="34" fill={TETE} stroke={MUR} strokeWidth="3" /><Texte x={275} y={70} taille={23} gras>{tete}</Texte>
    {ion && <Texte x={395} y={70} taille={23} gras c={GRIS}>{ion}</Texte>}
  </Cadre>);
const Sds = () => <Molecule titre="Molécule de SDS : une longue chaîne carbonée et une tête O S O 3 moins, avec un ion sodium à côté." tete="OSO₃⁻" ion="Na⁺" />;
const Ammonium = () => <Molecule titre="Une longue chaîne carbonée et une tête ammonium N plus CH3 trois fois, avec un ion chlorure à côté." tete="N⁺(CH₃)₃" ion="Cl⁻" />;
const Peg = () => <Molecule titre="Une longue chaîne carbonée et une tête polyéthylène glycol." tete="PEG" />;
const Savon = () => <Molecule titre="Un savon : longue chaîne carbonée et tête carboxylate, couple de pKa 4,8. La solution est à pH 2." tete="COO⁻" ion="pH = 2" />;
const Betaine = () => <Molecule titre="Une bétaïne : longue chaîne carbonée, une tête portant N plus et COO moins. La solution est à pH 1." tete="N⁺ … COO⁻" ion="pH = 1" />;

// tensioactif générique (« Montre du doigt » et questions)
function Amphiphile() {
  return (
    <Cadre largeur={480} hauteur={200} titre="Une molécule de tensioactif : une longue chaîne en zigzag et une boule à une extrémité.">
      <Queue x={50} y={112} n={12} l={24} /><circle cx="380" cy="105" r="50" fill={TETE} stroke={MUR} strokeWidth="4" />
    </Cadre>);
}

// becher où l'on ajoute du tensioactif au-delà de la CMC
function AuDelaCMC() {
  return (
    <Cadre hauteur={190} titre="Une solution qui contient déjà des micelles : on ajoute encore du tensioactif.">
      <path d="M90,30 V165 Q90,178 105,178 H335 Q350,178 350,165 V30" fill={EAU} stroke={MUR} strokeWidth="3" />
      {[[150, 100], [280, 120]].map(([x, y]) => <g key={x}>{Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <g key={i}><line x1={x + 26 * Math.cos(a)} y1={y + 26 * Math.sin(a)} x2={x + 6 * Math.cos(a)} y2={y + 6 * Math.sin(a)} stroke={QUEUE} strokeWidth="3.5" /><circle cx={x + 28 * Math.cos(a)} cy={y + 28 * Math.sin(a)} r="6" fill={TETE} stroke={MUR} /></g>; })}</g>)}
      {[[215, 70], [320, 62], [215, 150]].map(([x, y]) => <g key={x + y}><line x1={x} y1={y} x2={x - 22} y2={y + 6} stroke={QUEUE} strokeWidth="3.5" /><circle cx={x} cy={y} r="6" fill={TETE} stroke={MUR} /></g>)}
      <Fleche x1={220} y1={4} x2={220} y2={44} c={COTE} /><Texte x={232} y={22} anchor="start" taille={18} gras c={COTE}>+ tensioactif</Texte>
    </Cadre>);
}

// axes simples pour les courbes
const Axes = ({ nomX, nomY }) => <g><path d="M55,20 V185 H420" fill="none" stroke={MUR} strokeWidth="2.5" /><Texte x={410} y={212} anchor="end" taille={18}>{nomX}</Texte><Texte x={62} y={20} anchor="start" taille={18}>{nomY}</Texte></g>;
function Tensio() {
  return (
    <Cadre hauteur={222} titre="Courbe de la tension superficielle en fonction du logarithme de la concentration : elle descend puis devient presque horizontale.">
      <Axes nomX="log c" nomY="tension superficielle γ" />
      <path d="M62,45 C130,60 200,105 250,150 Q262,158 280,158 H415" fill="none" stroke={BLEU} strokeWidth="4.5" strokeLinecap="round" />
    </Cadre>);
}
function Sigma() {
  return (
    <Cadre hauteur={222} titre="Conductivité en fonction de la concentration : deux droites, avant la CMC sigma égale 80 c, après la CMC sigma égale 30 c plus 400.">
      <Axes nomX="c (mmol·L⁻¹)" nomY="conductivité σ" />
      <path d="M55,185 L190,80 L415,28" fill="none" stroke={BLEU} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M190,80 V185" stroke={GRIS} strokeDasharray="6 5" strokeWidth="2" /><Texte x={190} y={212} taille={19} gras c={COTE}>CMC ?</Texte>
      <Texte x={140} y={96} anchor="end" taille={17} gras>σ = 80,0 c</Texte><Texte x={250} y={94} anchor="start" taille={17} gras>σ = 30,0 c + 400</Texte>
    </Cadre>);
}

const Fiole = ({ titre, haut, bas, cherche }) => (
  <Cadre hauteur={220} titre={titre}>
    <path d="M140,20 H170 V85 Q215,110 215,150 Q215,192 155,192 Q95,192 95,150 Q95,110 140,85 Z" fill={EAU} stroke={MUR} strokeWidth="3" strokeLinejoin="round" />
    <path d="M132,62 H178" stroke={ROUGE} strokeWidth="3" />
    {haut.map((t, i) => <Texte key={t} x={240} y={60 + i * 34} anchor="start" taille={21} gras>{t}</Texte>)}
    <Texte x={240} y={70 + haut.length * 34} anchor="start" taille={25} gras c={COTE}>{cherche}</Texte>
    {bas && <Texte x={155} y={214} taille={18}>{bas}</Texte>}
  </Cadre>);
const Pesee = () => <Fiole titre="Fiole de 250 millilitres : solution de SDS à deux fois la CMC, CMC 8,2 millimoles par litre, masse molaire 288,4 grammes par mole." haut={['CMC = 8,2 mmol·L⁻¹', 'c = 2 × CMC', 'M = 288,4 g·mol⁻¹']} bas="V = 250 mL" cherche="m = ?" />;
const Micelles = () => <Fiole titre="Solution de SDS à 20,0 millimoles par litre, CMC 8,2 millimoles par litre." haut={['c = 20,0 mmol·L⁻¹', 'CMC = 8,2 mmol·L⁻¹']} bas="SDS" cherche="en micelles = ?" />;

// tubes de microémulsion et de sel
const Tube = ({ x, couches }) => {
  const h = 150 / couches.length;
  return <g>{couches.map(([c, t], i) => <g key={i}><rect x={x} y={25 + i * h} width="90" height={h} fill={c} /><Texte x={x + 100} y={25 + i * h + h / 2 + 6} anchor="start" taille={18} gras>{t}</Texte></g>)}<path d={`M${x},15 V165 Q${x},185 ${x + 20},185 H${x + 70} Q${x + 90},185 ${x + 90},165 V15`} fill="none" stroke={MUR} strokeWidth="3" /></g>;
};
function SelScan() {
  return (
    <Cadre hauteur={175} titre="On ajoute de plus en plus de sel, de 1 à 12 pour cent, à un mélange eau, toluène, SDS et butanol.">
      {[1, 4, 8, 12].map((v, i) => <g key={v}><path d={`M${30 + i * 105},20 V120 Q${30 + i * 105},140 ${55 + i * 105},140 Q${80 + i * 105},140 ${80 + i * 105},120 V20`} fill="#e0f2fe" stroke={MUR} strokeWidth="3" /><Texte x={55 + i * 105} y={168} taille={19} gras>{v} % NaCl</Texte></g>)}
      <Fleche x1={100} y1={72} x2={116} y2={72} /><Fleche x1={205} y1={72} x2={221} y2={72} /><Fleche x1={310} y1={72} x2={326} y2={72} />
    </Cadre>);
}
function SelDomaine() {
  const X = v => 40 + v * 30;
  return (
    <Cadre hauteur={120} titre="Axe de la salinité : le domaine Winsor III va de 4,0 à 8,0 pour cent de sel.">
      <path d="M40,70 H420" stroke={MUR} strokeWidth="3" />{[0, 2, 4, 6, 8, 10, 12].map(v => <g key={v}><path d={`M${X(v)},64 V76`} stroke={MUR} strokeWidth="2" /><Texte x={X(v)} y={98} taille={17}>{v}</Texte></g>)}
      <rect x={X(4)} y="46" width={X(8) - X(4)} height="18" rx="4" fill="#86efac" /><Texte x={X(6)} y={32} taille={19} gras>Winsor III</Texte><Texte x={420} y={118} anchor="end" taille={16} c={GRIS}>% NaCl</Texte>
    </Cadre>);
}

const HlbEchelle = () => (
  <Cadre hauteur={125} titre="Échelle du HLB de 0 à 20 : un tensioactif est placé à 4.">
    <path d="M30,60 H410" stroke={MUR} strokeWidth="4" />{[0, 5, 10, 15, 20].map(v => <g key={v}><path d={`M${30 + v * 19},52 V68`} stroke={MUR} strokeWidth="3" /><Texte x={30 + v * 19} y={92} taille={18}>{v}</Texte></g>)}
    <path d="M106,52 l-10,-22 h20 Z" fill={COTE} /><Texte x={106} y={22} taille={20} gras c={COTE}>HLB = 4</Texte><Texte x={220} y={118} taille={17} c={GRIS}>HLB</Texte>
  </Cadre>);

// deux ou trois « flacons » avec leurs HLB : on lit les données, on cherche une valeur
const Melange = ({ titre, gauche, droite, bas }) => (
  <Cadre hauteur={200} titre={titre}>
    {[[20, gauche, '#e9d5ff'], [240, droite, '#bbf7d0']].map(([x, [nom, a, b], c]) => <g key={nom}><rect x={x} y="20" width="180" height="120" rx="12" fill={c} stroke={MUR} strokeWidth="3" /><Texte x={x + 90} y={56} taille={21} gras>{nom}</Texte><Texte x={x + 90} y={94} taille={22} gras>{a}</Texte><Texte x={x + 90} y={126} taille={20}>{b}</Texte></g>)}
    <Texte x={220} y={88} taille={28} gras>+</Texte><Texte x={220} y={182} taille={22} gras c={COTE}>{bas}</Texte>
  </Cadre>);
const HlbMelange = () => <Melange titre="Mélange de 60 pour cent de Tween 80, HLB 15,0, et 40 pour cent de Span 80, HLB 4,3." gauche={['Tween 80', '60 %', 'HLB = 15,0']} droite={['Span 80', '40 %', 'HLB = 4,3']} bas="HLB du mélange = ?" />;
const HuilesMelange = () => <Melange titre="Phase huileuse : 70 pour cent d’huile A de RHLB 10 et 30 pour cent d’huile B de RHLB 6." gauche={['huile A', '70 %', 'RHLB = 10']} droite={['huile B', '30 %', 'RHLB = 6']} bas="RHLB = ?" />;
const HlbProportion = () => <Melange titre="On veut un HLB de 10,5 avec du Tween 80, HLB 15,0, et du Span 80, HLB 4,3." gauche={['Tween 80', '? %', 'HLB = 15,0']} droite={['Span 80', '', 'HLB = 4,3']} bas="HLB voulu = 10,5" />;
const HlbMasse = () => <Melange titre="Huile : 80 grammes. Émulsifiant : 5 pour cent de la masse d’huile, HLB 10,5, mélange de Tween 80 et Span 80." gauche={['Tween 80', '', 'HLB = 15,0']} droite={['Span 80', 'm = ?', 'HLB = 4,3']} bas="huile 80 g · 5 % · HLB 10,5" />;

// mousses
const bulles = (n, y0) => Array.from({ length: n }, (_, i) => <circle key={i} cx={20 + (i % 6) * 30 + (Math.floor(i / 6) % 2) * 15} cy={y0 - Math.floor(i / 6) * 26} r="15" fill="#fff" stroke={BLEU} strokeWidth="2" />);
const Eprouvette = ({ x, h, nom, val, sous }) => <g transform={`translate(${x} 0)`}><path d="M0,10 V150 Q0,165 15,165 H175 Q190,165 190,150 V10" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><rect x="3" y="130" width="184" height="32" fill={EAU} />{bulles(h * 6, 118)}<Texte x={95} y={190} taille={20} gras>{nom}</Texte><Texte x={95} y={214} taille={18}>{val}</Texte>{sous && <Texte x={95} y={236} taille={18}>{sous}</Texte>}</g>;
function EauPure() {
  return (
    <Cadre hauteur={130} titre="Une bulle d’eau pure : un film d’eau très fin, sans tensioactif.">
      <circle cx="220" cy="65" r="55" fill="none" stroke="#38bdf8" strokeWidth="6" /><Texte x={220} y={72} taille={20}>air</Texte><Texte x={330} y={70} taille={19} gras>eau pure</Texte>
    </Cadre>);
}
function Film() {
  return (
    <Cadre hauteur={175} titre="Un film d’eau entre deux bulles d’air, avec des molécules de tensioactif sur les deux faces du film.">
      <rect x="0" y="0" width="440" height="175" rx="12" fill="#f8fafc" /><rect x="30" y="55" width="380" height="65" fill={EAU} />
      {Array.from({ length: 11 }, (_, i) => 50 + i * 34).map(x => <g key={x}><line x1={x} y1="55" x2={x} y2="28" stroke={QUEUE} strokeWidth="4" /><circle cx={x} cy="60" r="8" fill={TETE} stroke={MUR} /><line x1={x} y1="120" x2={x} y2="147" stroke={QUEUE} strokeWidth="4" /><circle cx={x} cy="115" r="8" fill={TETE} stroke={MUR} /></g>)}
      <Texte x={220} y={94} taille={20} gras>film d’eau</Texte><Texte x={220} y={20} taille={18}>air</Texte><Texte x={220} y={168} taille={18}>air</Texte>
    </Cadre>);
}
function Antimousse() {
  return (
    <Cadre hauteur={150} titre="Une goutte de silicone, insoluble, se pose sur un film de mousse.">
      <rect x="20" y="85" width="400" height="34" fill={EAU} stroke={BLEU} strokeWidth="2" /><ellipse cx="220" cy="80" rx="34" ry="24" fill="#c4b5fd" stroke={MUR} strokeWidth="3" />
      <Fleche x1={220} y1={12} x2={220} y2={52} /><Texte x={232} y={32} anchor="start" taille={19} gras>silicone</Texte><Texte x={220} y={142} taille={18}>film de mousse</Texte>
    </Cadre>);
}
function RossMiles() {
  const col = (x, h, t, v) => <g><rect x={x} y={170 - h} width="100" height={h} fill="#fff" stroke={BLEU} strokeWidth="3" /><rect x={x} y="170" width="100" height="22" fill={EAU} /><Texte x={x + 50} y={170 - h - 8} taille={21} gras>{v}</Texte><Texte x={x + 50} y={214} taille={19}>{t}</Texte></g>;
  return (
    <Cadre hauteur={220} titre="Test de Ross-Miles : hauteur de mousse de 160 millimètres au départ, 120 millimètres après 5 minutes.">
      {col(80, 128, 't = 0', '160 mm')}{col(260, 96, 't = 5 min', '120 mm')}
    </Cadre>);
}
function DeuxMousses() {
  return (
    <Cadre hauteur={245} titre="Tensioactif A : 180 millimètres de mousse, perte 80 pour cent en 5 minutes. Tensioactif B : 100 millimètres, perte 10 pour cent.">
      <Eprouvette x={20} h={4} nom="A : 180 mm" val="5 min : − 80 %" /><Eprouvette x={230} h={2} nom="B : 100 mm" val="5 min : − 10 %" />
    </Cadre>);
}

// suspensions
const grains = (liste, signe) => liste.map(([x, y]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="24" fill="#fcd34d" stroke={MUR} strokeWidth="3" />{signe && <Texte x={x} y={y + 9} taille={28} gras>{signe}</Texte>}</g>);
const SuspensionSel = () => (
  <Cadre hauteur={175} titre="Particules chargées négativement dans l’eau : on ajoute beaucoup de sel.">
    <rect x="0" y="0" width="440" height="175" rx="12" fill={EAU} />{grains([[60, 60], [150, 120], [240, 55], [320, 125], [390, 60]], '−')}
    <Texte x={220} y={168} taille={20} gras c={COTE}>+ beaucoup de NaCl</Texte>
  </Cadre>);
const Iep = () => (
  <Cadre hauteur={150} titre="Une particule au point isoélectrique : charge de surface nulle.">
    <rect x="0" y="0" width="440" height="150" rx="12" fill={EAU} />{grains([[110, 75], [220, 75], [330, 75]], '0')}
    <Texte x={220} y={140} taille={20} gras>pH = point isoélectrique</Texte>
  </Cadre>);
function IepAxe() {
  const X = v => 30 + v * 27;
  return (
    <Cadre hauteur={120} titre="Axe de pH de 0 à 14 avec le point isoélectrique à 6,5 et la solution à pH 9.">
      <path d="M30,66 H410" stroke={MUR} strokeWidth="3" />{[0, 2, 4, 6, 8, 10, 12, 14].map(v => <g key={v}><path d={`M${X(v)},60 V72`} stroke={MUR} strokeWidth="2" /><Texte x={X(v)} y={94} taille={17}>{v}</Texte></g>)}
      <path d={`M${X(6.5)},66 l-9,-22 h18 Z`} fill={BLEU} /><Texte x={X(6.5)} y={32} taille={18} gras c={BLEU}>PIE 6,5</Texte>
      <circle cx={X(9)} cy="66" r="9" fill={COTE} /><Texte x={X(9) + 14} y={32} anchor="start" taille={18} gras c={COTE}>pH 9</Texte><Texte x={420} y={115} anchor="end" taille={16} c={GRIS}>pH</Texte>
    </Cadre>);
}
function Angle() {
  return (
    <Cadre hauteur={150} titre="Une goutte d’eau posée sur une poudre forme un angle de 130 degrés.">
      <path d="M20,115 H420" stroke={MUR} strokeWidth="6" />
      <path d="M170,115 C120,75 140,25 220,25 C300,25 320,75 270,115 Z" fill="#7dd3fc" stroke={BLEU} strokeWidth="3" />
      <path d="M170,115 L134,73" stroke={COTE} strokeWidth="3" /><path d="M200,115 A30,30 0 0 0 150,92" fill="none" stroke={COTE} strokeWidth="3" />
      <Texte x={92} y={64} taille={22} gras c={COTE}>θ = 130°</Texte><Texte x={220} y={142} taille={18}>poudre</Texte>
    </Cadre>);
}
const Poudre = ({ titre, amas }) => (
  <Cadre hauteur={165} titre={titre}>
    <path d="M90,15 V140 Q90,155 105,155 H335 Q350,155 350,140 V15" fill={EAU} stroke={MUR} strokeWidth="3" />
    {(amas ? [[150, 130], [168, 122], [186, 132], [160, 145], [178, 144], [260, 128], [278, 135], [270, 118], [290, 122], [255, 145]] : [[140, 40], [158, 36], [176, 42], [196, 38], [218, 36], [240, 42], [262, 38], [282, 40], [300, 36]]).map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill="#a16207" />)}
    <Texte x={364} y={amas ? 135 : 45} anchor="start" taille={18} gras>{amas ? 'amas' : 'poudre'}</Texte>
  </Cadre>);
const Flotte = () => <Poudre titre="Une poudre hydrophobe flotte à la surface de l’eau, sans se mouiller." />;
const Amas = () => <Poudre titre="Une poudre mouillée dont les grains se réagglomèrent et tombent en amas au fond." amas />;
function Granulo() {
  const cloche = (x, l, h, c) => <path d={`M${x - l},165 C${x - l / 2},165 ${x - l / 3},${165 - h} ${x},${165 - h} S${x + l / 2},165 ${x + l},165`} fill="none" stroke={c} strokeWidth="4.5" />;
  return (
    <Cadre hauteur={215} titre="Granulométrie d’une peinture avant et après dispersion : le D90 passe de 45 à 12 micromètres.">
      <path d="M40,20 V165 H420" fill="none" stroke={MUR} strokeWidth="2.5" />{cloche(300, 100, 90, GRIS)}{cloche(120, 70, 130, BLEU)}
      <Texte x={120} y={25} taille={18} gras c={BLEU}>après</Texte><Texte x={300} y={65} taille={18} gras c={GRIS}>avant</Texte>
      <Texte x={120} y={188} taille={18} c={BLEU}>D90 = 12 µm</Texte><Texte x={320} y={188} taille={18} c={GRIS}>D90 = 45 µm</Texte><Texte x={420} y={212} anchor="end" taille={16} c={GRIS}>taille des particules</Texte>
    </Cadre>);
}

export const DESSINS_TENSIO = {
  'tae-sds': Sds, 'tae-ammonium': Ammonium, 'tae-peg': Peg, 'tae-savon': Savon, 'tae-betaine': Betaine, 'tae-au-dela': AuDelaCMC,
  'tae-tensio': Tensio, 'tae-sigma': Sigma, 'tae-pesee': Pesee, 'tae-micelles': Micelles, 'tae-sel': SelScan,
  'tae-sel-domaine': SelDomaine, 'tae-hlb': HlbEchelle, 'tae-hlb-melange': HlbMelange, 'tae-huiles': HuilesMelange, 'tae-proportion': HlbProportion,
  'tae-masse': HlbMasse, 'tae-eau-pure': EauPure, 'tae-film': Film, 'tae-antimousse': Antimousse, 'tae-ross': RossMiles, 'tae-deux-mousses': DeuxMousses,
  'tae-suspension-sel': SuspensionSel, 'tae-iep': Iep, 'tae-iep-axe': IepAxe, 'tae-angle': Angle, 'tae-flotte': Flotte, 'tae-amas': Amas, 'tae-granulo': Granulo,
  'doigt-amphiphile': Amphiphile,
};
