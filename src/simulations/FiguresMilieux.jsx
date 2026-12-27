/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct « Milieux dispersés » (BTS) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', HUILE = '#fbbf24', EAU = '#cfe6fb', AIR = '#f8fafc';
const Goutte = ({ x, y, r = 14, c = HUILE }) => <circle cx={x} cy={y} r={r} fill={c} stroke={MUR} strokeWidth="2" />;
const SEMIS = [[70, 40], [150, 75], [235, 35], [310, 80], [380, 45], [95, 110], [200, 120], [275, 115], [360, 125]];
const Bain = ({ titre, fond, grains, r = 16, forme, noms, children }) => (
  <Cadre hauteur={190} titre={titre}>
    <rect x="30" y="10" width="380" height="140" rx="12" fill={fond} stroke={MUR} strokeWidth="3" />
    {SEMIS.map(([x, y]) => forme === 'carre' ? <rect key={x} x={x - 13} y={y - 13} width="26" height="26" fill={grains} stroke={MUR} strokeWidth="2" transform={`rotate(20 ${x} ${y})`} /> : <Goutte key={x} x={x} y={y} r={r} c={grains} />)}
    <Texte x={220} y={180} taille={20} gras>{noms}</Texte>{children}
  </Cadre>);
const Mousse = () => <Bain titre="Des bulles de gaz dans un liquide." fond={EAU} grains="#fff" r={22} noms="gaz (ronds) · liquide" />;
const Pigments = () => <Bain titre="Des grains solides dans un liquide." fond={EAU} grains="#b91c1c" forme="carre" noms="solide (carrés) · liquide" />;
const Brouillard = () => <Bain titre="Des gouttelettes d’eau dans l’air." fond={AIR} grains="#60a5fa" r={11} noms="eau (gouttes) · air" />;
const Creme = () => <Bain titre="Des gouttes d’huile dans de l’eau." fond={EAU} grains={HUILE} r={19} noms="huile (ronds) · eau" />;
const Polystyrene = () => <Bain titre="Des bulles de gaz dans un solide." fond="#d6d3d1" grains="#fff" r={20} noms="gaz (ronds) · solide" />;
const HE = () => <Bain titre="Une émulsion huile dans eau, notée H/E." fond={EAU} grains={HUILE} noms="émulsion H/E" />;

const Becher = ({ x, l = 110, h, fond, y0 = 160 }) => <g><rect x={x} y={y0 - h} width={l} height={h} fill={fond} /><path d={`M${x},30 V${y0} H${x + l} V30`} fill="none" stroke={MUR} strokeWidth="3" /></g>;
const Volumes = () => (
  <Cadre hauteur={200} titre="30 millilitres d’huile et 120 millilitres d’eau, que l’on émulsionne.">
    <Becher x={60} h={35} fond={HUILE} /><Becher x={270} h={100} fond={EAU} /><Texte x={220} y={105} taille={28} gras>+</Texte>
    <Texte x={115} y={190} taille={21} gras>huile 30 mL</Texte><Texte x={325} y={190} taille={21} gras>eau 120 mL</Texte>
  </Cadre>);
const Pesanteur = () => (
  <Cadre hauteur={210} titre="Une goutte d’huile de masse volumique 900 dans de l’eau de masse volumique 1000.">
    <rect x="80" y="10" width="200" height="190" fill={EAU} stroke={MUR} strokeWidth="3" /><Goutte x={180} y={105} r={30} />
    <Texte x={180} y={115} taille={28} gras>?</Texte><Fleche x1={180} y1={65} x2={180} y2={45} c={GRIS} /><Fleche x1={180} y1={145} x2={180} y2={170} c={GRIS} />
    <Texte x={292} y={80} anchor="start" taille={19} gras>huile 900</Texte><Texte x={292} y={130} anchor="start" taille={19} gras>eau 1000</Texte><Texte x={292} y={180} anchor="start" taille={15} c={GRIS}>kg·m⁻³</Texte>
  </Cadre>);
const Rayons = () => (
  <Cadre hauteur={180} titre="Deux gouttes : une de rayon r qui monte à la vitesse v, une de rayon r sur 2 dont la vitesse est inconnue.">
    <Goutte x={120} y={105} r={48} /><Goutte x={320} y={105} r={24} />
    <Fleche x1={120} y1={52} x2={120} y2={10} /><Texte x={145} y={34} taille={22} gras anchor="start">v</Texte><Fleche x1={143} y1={12} x2={162} y2={12} e={2} /><Fleche x1={320} y1={74} x2={320} y2={44} /><Texte x={345} y={60} taille={22} gras anchor="start" c={COTE}>?</Texte>
    <Texte x={120} y={176} taille={21} gras>rayon r</Texte><Texte x={320} y={176} taille={21} gras>rayon r/2</Texte>
  </Cadre>);
const Viscosites = () => (
  <Cadre hauteur={200} titre="Deux liquides : la viscosité du second est dix fois celle du premier. Une goutte monte dans chacun.">
    <Becher x={60} h={120} fond={EAU} /><Becher x={270} h={120} fond="#93c5fd" /><Goutte x={115} y={115} r={16} /><Goutte x={325} y={115} r={16} />
    <Fleche x1={115} y1={92} x2={115} y2={55} /><Texte x={140} y={72} taille={22} gras>v</Texte><Fleche x1={131} y1={50} x2={150} y2={50} e={2} /><Texte x={350} y={70} taille={22} gras c={COTE}>?</Texte>
    <Texte x={115} y={190} taille={21} gras>η</Texte><Texte x={325} y={190} taille={21} gras>10 η</Texte>
  </Cadre>);
const Vdw = () => (
  <Cadre hauteur={130} titre="Deux gouttes d’huile proches l’une de l’autre. Le sens de la force entre elles est à trouver.">
    <rect width="440" height="130" rx="12" fill={EAU} /><Goutte x={135} y={65} r={45} /><Goutte x={305} y={65} r={45} /><Texte x={220} y={76} taille={34} gras>?</Texte>
  </Cadre>);
const Dilution = () => (
  <Cadre hauteur={200} titre="Une goutte d’émulsion tombe dans l’eau et s’y disperse aussitôt.">
    <Becher x={130} l={180} h={100} fond={EAU} /><path d="M220,10 C205,32 205,45 220,45 S235,32 220,10 Z" fill="#fef3c7" stroke={MUR} strokeWidth="2" />
    {[[190, 100], [215, 120], [250, 95], [200, 140], [260, 135], [235, 105], [175, 125], [280, 112]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#f59e0b" />)}
    <Texte x={330} y={35} anchor="start" taille={18}>émulsion</Texte><Texte x={220} y={190} taille={20} gras>eau : elle se disperse</Texte>
  </Cadre>);
const Colorant = () => (
  <Cadre hauteur={200} titre="Un colorant soluble dans l’eau, déposé sur l’émulsion, colore toute la masse.">
    <Becher x={130} l={180} h={100} fond="#60a5fa" />{[[165, 90], [220, 120], [270, 90], [190, 140], [250, 142]].map(([x, y]) => <Goutte key={x} x={x} y={y} r={11} c="#e0e7ff" />)}
    <Fleche x1={220} y1={10} x2={220} y2={52} c={BLEU} /><Texte x={232} y={28} anchor="start" taille={18} gras c={BLEU}>colorant d’eau</Texte><Texte x={220} y={190} taille={20} gras>tout devient bleu</Texte>
  </Cadre>);
const Conduction = () => (
  <Cadre hauteur={200} titre="Deux électrodes plongent dans une émulsion : le courant passe bien, la lampe est allumée.">
    <Becher x={130} l={180} h={95} fond="#f1f5f9" /><path d="M175,120 V30 H200 M240,30 H265 V120" fill="none" stroke={MUR} strokeWidth="5" />
    <circle cx="220" cy="30" r="20" fill="#fde047" stroke={MUR} strokeWidth="3" />{[-50, -20, 20, 50].map(d => <path key={d} d={`M${220 + d},${30 - (60 - Math.abs(d)) / 4} l${d / 4},-4`} stroke="#eab308" strokeWidth="3" />)}
    <Texte x={220} y={190} taille={20} gras>le courant passe bien</Texte>
  </Cadre>);
const Fusion = () => (
  <Cadre hauteur={130} titre="Deux gouttes qui se touchent deviennent une seule goutte plus grosse.">
    <rect width="440" height="130" rx="12" fill={EAU} /><Goutte x={90} y={65} r={32} /><Goutte x={150} y={65} r={32} />
    <Fleche x1={205} y1={65} x2={265} y2={65} /><Goutte x={340} y={65} r={46} />
  </Cadre>);
const AMAS = [[80, 50], [106, 62], [88, 78], [114, 90], [118, 40]];
const Amas = () => (
  <Cadre hauteur={160} titre="Des gouttes regroupées en amas, qui se séparent après une agitation douce.">
    <rect width="440" height="130" rx="12" fill={EAU} />{AMAS.map(([x, y]) => <Goutte key={x} x={x} y={y} />)}
    <Fleche x1={170} y1={65} x2={260} y2={65} />{[[290, 30], [380, 45], [330, 75], [300, 105], [395, 100]].map(([x, y]) => <Goutte key={x} x={x} y={y} />)}
    <Texte x={215} y={152} taille={19} gras>agitation douce</Texte>
  </Cadre>);
const Granulo = () => {
  const cloche = (x, l, h, c) => <path d={`M${x - l},145 C${x - l / 2},145 ${x - l / 3},${145 - h} ${x},${145 - h} S${x + l / 2},145 ${x + l},145`} fill="none" stroke={c} strokeWidth="4.5" />;
  return (
    <Cadre hauteur={190} titre="Taille des gouttes : diamètre moyen 2 micromètres au départ, 6 micromètres un mois plus tard. Aucune séparation visible.">
      <path d="M40,15 V145 H420" fill="none" stroke={MUR} strokeWidth="2.5" />{cloche(120, 70, 115, GRIS)}{cloche(300, 100, 85, BLEU)}
      <Texte x={120} y={20} taille={18} gras c={GRIS}>jour 1</Texte><Texte x={300} y={50} taille={18} gras c={BLEU}>1 mois</Texte>
      <Texte x={120} y={170} taille={19}>2 µm</Texte><Texte x={300} y={170} taille={19}>6 µm</Texte><Texte x={420} y={188} anchor="end" taille={15} c={GRIS}>diamètre</Texte>
    </Cadre>);
};
const flacon = x => <path d={`M${x},15 V150 Q${x},165 ${x + 15},165 H${x + 115} Q${x + 130},165 ${x + 130},150 V15`} fill="none" stroke={MUR} strokeWidth="3" />;
const DeuxFlacons = () => (
  <Cadre hauteur={200} titre="Flacon A : les petites gouttes sont rassemblées en haut. Flacon B : des gouttes plus grosses sont réparties partout.">
    <rect x="70" y="30" width="130" height="135" fill={EAU} /><rect x="240" y="30" width="130" height="135" fill={EAU} />
    {Array.from({ length: 18 }, (_, i) => <Goutte key={i} x={83 + (i % 6) * 21} y={42 + Math.floor(i / 6) * 19} r={8} />)}
    {[[270, 60], [330, 80], [285, 125], [340, 138]].map(([x, y]) => <Goutte key={x} x={x} y={y} r={23} />)}
    {flacon(70)}{flacon(240)}<Texte x={135} y={192} taille={22} gras>A</Texte><Texte x={305} y={192} taille={22} gras>B</Texte>
  </Cadre>);
// trois flacons pour « Montre du doigt » : crémage, floculation, coalescence (rien n'est nommé)
function TroisFlacons() {
  const f = x => <path d={`M${x},20 V225 Q${x},240 ${x + 15},240 H${x + 105} Q${x + 120},240 ${x + 120},225 V20`} fill="none" stroke={MUR} strokeWidth="3" />;
  return (
    <Cadre largeur={480} hauteur={270} titre="Trois flacons d’émulsion vieillie. A : les gouttes sont tassées en haut. B : les gouttes forment des amas. C : une nappe d’huile surnage.">
      {[30, 180, 330].map(x => <rect key={x} x={x} y="50" width="120" height="190" fill={EAU} />)}
      {Array.from({ length: 24 }, (_, i) => <Goutte key={i} x={45 + (i % 6) * 18} y={62 + Math.floor(i / 6) * 18} r={8} />)}
      {[[210, 90], [260, 160], [215, 205]].map(([cx, cy]) => <g key={cy}>{[[0, 0], [16, 4], [8, 16], [-8, 14], [22, 19]].map(([dx, dy]) => <Goutte key={dx + '' + dy} x={cx + dx} y={cy + dy} r={9} />)}</g>)}
      <rect x="330" y="50" width="120" height="45" fill={HUILE} />{[[355, 140], [410, 175], [375, 210]].map(([x, y]) => <Goutte key={x} x={x} y={y} r={17} />)}
      {[30, 180, 330].map(x => <g key={x}>{f(x)}</g>)}
      <Texte x={90} y={265} taille={22} gras>A</Texte><Texte x={240} y={265} taille={22} gras>B</Texte><Texte x={390} y={265} taille={22} gras>C</Texte>
    </Cadre>);
}

export const DESSINS_MILIEUX = {
  'mdq-mousse': Mousse, 'mdq-pigments': Pigments, 'mdq-brouillard': Brouillard, 'mdq-creme': Creme, 'mdq-polystyrene': Polystyrene, 'mdq-he': HE,
  'mdq-volumes': Volumes, 'mdq-pesanteur': Pesanteur, 'mdq-rayons': Rayons, 'mdq-viscosites': Viscosites, 'mdq-vdw': Vdw, 'mdq-dilution': Dilution,
  'mdq-colorant': Colorant, 'mdq-conduction': Conduction, 'mdq-fusion': Fusion, 'mdq-amas': Amas, 'mdq-granulo': Granulo, 'mdq-deux-flacons': DeuxFlacons,
  'doigt-trois-flacons': TroisFlacons,
};
