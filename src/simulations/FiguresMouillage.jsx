/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct « Mouillage » (BTS) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', EAU = '#93c5fd', SOL = '#d6d3d1';
const Support = ({ y = 120, x = 30, l = 380, nom }) => <g><rect x={x} y={y} width={l} height="24" fill={SOL} stroke={MUR} strokeWidth="2" />{nom && <Texte x={x + l / 2} y={y + 46} taille={19} gras>{nom}</Texte>}</g>;
// calotte posée sur le support : angle de contact θ (degrés), demi-base a
const Calotte = ({ cx, y, a, theta, c = EAU }) => {
  const t = theta * Math.PI / 180, R = a / Math.sin(t);
  return <path d={`M${cx - a},${y} A${R},${R} 0 ${theta > 90 ? 1 : 0} 1 ${cx + a},${y} Z`} fill={c} stroke={MUR} strokeWidth="2.5" />;
};
const Etalee = () => (
  <Cadre hauteur={170} titre="Une goutte déposée sur un solide forme un film plat : angle de contact nul.">
    <rect x="70" y="108" width="300" height="12" fill={EAU} stroke={MUR} strokeWidth="2" /><Support nom="le film est plat : θ = 0°" />
    <path d="M220,20 C200,50 200,68 220,68 S240,50 220,20 Z" fill={EAU} stroke={MUR} strokeWidth="2" /><Fleche x1={220} y1={76} x2={220} y2={100} />
  </Cadre>);
const Eau = () => (
  <Cadre hauteur={180} titre="Une goutte d’eau pure à 20 degrés Celsius.">
    <path d="M220,15 C180,75 165,100 165,120 a55,55 0 0 0 110,0 C275,100 260,75 220,15 Z" fill={EAU} stroke={MUR} strokeWidth="3" />
    <Texte x={220} y={130} taille={20} gras>eau, 20 °C</Texte><Texte x={350} y={70} taille={28} gras c={COTE}>γ = ?</Texte>
  </Cadre>);
const Mesure = () => (
  <Cadre hauteur={180} titre="Une goutte posée sur un film, regardée de profil. L’angle de contact est à mesurer.">
    <Calotte cx={220} y={120} a={90} theta={65} /><Support nom="film" />
    <path d="M130,120 L172,30" stroke={COTE} strokeWidth="3" strokeDasharray="7 5" /><Texte x={170} y={108} taille={28} gras c={COTE}>θ ?</Texte>
  </Cadre>);
const Young = () => (
  <Cadre hauteur={180} titre="Goutte posée : gamma solide-vapeur vaut 40, gamma solide-liquide 16, gamma liquide-vapeur 30 millinewtons par mètre.">
    <Calotte cx={220} y={120} a={90} theta={37} /><Support />
    <Fleche x1={310} y1={120} x2={400} y2={120} e={4} /><Fleche x1={310} y1={120} x2={245} y2={120} e={4} c={BLEU} /><Fleche x1={310} y1={120} x2={262} y2={84} e={4} c={MUR} />
    <Texte x={368} y={106} taille={19} gras>γSV = 40</Texte><Texte x={255} y={168} taille={19} gras c={BLEU}>γSL = 16</Texte><Fleche x1={265} y1={150} x2={275} y2={126} c={BLEU} />
    <Texte x={300} y={70} taille={19} gras>γLV = 30</Texte><Texte x={30} y={30} taille={17} c={GRIS} anchor="start">en mN·m⁻¹</Texte>
  </Cadre>);
const Angle = ({ donnee, titre, theta }) => (
  <Cadre hauteur={180} titre={titre}>
    <Calotte cx={220} y={120} a={90} theta={theta} /><Support nom={donnee} />
  </Cadre>);
const Encre = () => <Angle theta={60} donnee="encre : γ = 30 mN·m⁻¹ · θ = 60°" titre="Une goutte d’encre de tension 30 millinewtons par mètre fait un angle de 60 degrés sur un film." />;
const Film = ({ titre, encre, gc }) => (
  <Cadre hauteur={180} titre={titre}>
    <path d="M220,12 C200,45 200,62 220,62 S240,45 220,12 Z" fill={EAU} stroke={MUR} strokeWidth="2" /><Fleche x1={220} y1={70} x2={220} y2={108} /><Support />
    <Texte x={250} y={40} anchor="start" taille={20} gras c={BLEU}>{encre}</Texte><Texte x={220} y={168} taille={20} gras>{gc}</Texte>
  </Cadre>);
const Ptfe = () => <Film titre="De l’eau, de tension 72, va être déposée sur du PTFE de tension critique 18 millinewtons par mètre." encre="eau : γ = 72" gc="PTFE : γc = 18 mN·m⁻¹" />;
const Encre36 = () => <Film titre="Une encre de tension 36 va être déposée sur un film de tension critique 31 millinewtons par mètre." encre="encre : γ = 36" gc="film : γc = 31 mN·m⁻¹" />;
const Tensio = () => (
  <Cadre hauteur={180} titre="Une goutte d’encre aqueuse sur un film, à laquelle on ajoute un tensioactif.">
    <Calotte cx={220} y={120} a={70} theta={105} /><Support nom="encre à l’eau sur un film" />
    <path d="M330,15 C318,35 318,47 330,47 S342,35 330,15 Z" fill="#fbbf24" stroke={MUR} strokeWidth="2" /><Fleche x1={318} y1={48} x2={275} y2={68} /><Texte x={370} y={72} taille={18} gras>+ tensioactif</Texte>
  </Cadre>);
const Corona = () => (
  <Cadre hauteur={180} titre="Un film plastique passe sous une décharge électrique : traitement corona.">
    <rect x="160" y="10" width="120" height="28" rx="6" fill={MUR} /><Texte x={220} y={30} taille={17} gras c="#fff">électrode</Texte>
    {[180, 210, 240, 270].map(x => <path key={x} d={`M${x},42 l-12,28 h10 l-12,42`} fill="none" stroke="#7c3aed" strokeWidth="3" />)}<Support nom="film plastique" />
  </Cadre>);
const Gras = () => (
  <Cadre hauteur={180} titre="Une surface couverte d’une pellicule grasse, avant peinture.">
    <rect x="30" y="112" width="380" height="8" fill="#fbbf24" /><Support nom="pièce à peindre" />
    <Texte x={220} y={75} taille={22} gras>pellicule de graisse</Texte><Fleche x1={220} y1={84} x2={220} y2={108} />
  </Cadre>);
// « Montre du doigt » : les trois frontières d'une goutte posée (air, liquide, solide)
const TroisFrontieres = () => (
  <Cadre hauteur={220} titre="Une goutte posée sur un solide, dans l’air. Trois frontières : air et liquide, liquide et solide, solide et air.">
    <Calotte cx={220} y={140} a={120} theta={70} /><Support y={140} />
    <Texte x={220} y={115} taille={20} gras>liquide</Texte><Texte x={60} y={50} taille={20} gras>air</Texte><Texte x={220} y={195} taille={20} gras>solide</Texte>
  </Cadre>);
const Zisman = () => (
  <Cadre hauteur={230} titre="Graphe de Zisman : le cosinus de l’angle de contact en fonction de la tension superficielle du liquide. Les points de mesure sont alignés.">
    <path d="M70,20 V190 H420" fill="none" stroke={MUR} strokeWidth="2.5" /><path d="M70,60 H420" stroke={GRIS} strokeDasharray="5 5" />
    <path d="M165,60 L390,160" stroke={BLEU} strokeWidth="3" />{[0.3, 0.55, 0.8, 1].map(k => <circle key={k} cx={165 + 225 * k} cy={60 + 100 * k} r="6" fill={COTE} />)}
    <Texte x={60} y={66} anchor="end" taille={19}>1</Texte><Texte x={60} y={28} anchor="end" taille={19} gras>cos θ</Texte><Texte x={420} y={218} anchor="end" taille={19} gras>γ du liquide</Texte>
  </Cadre>);

export const DESSINS_MOUILLAGE = {
  'mou-etalee': Etalee, 'mou-eau': Eau, 'mou-mesure': Mesure, 'mou-young': Young, 'mou-encre': Encre, 'mou-ptfe': Ptfe, 'mou-encre-film': Encre36,
  'mou-tensio': Tensio, 'mou-corona': Corona, 'mou-gras': Gras, 'doigt-frontieres': TroisFrontieres, 'doigt-zisman': Zisman,
};
