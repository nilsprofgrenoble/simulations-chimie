/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct « Solubilité et solvants » (BTS) : les données sur le dessin, jamais la réponse.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#1d4ed8', LIQ = '#cfe6fb';
const Flacon = ({ x, nom, c = LIQ }) => <g><rect x={x + 30} y="12" width="30" height="22" fill={MUR} /><rect x={x + 8} y="34" width="74" height="86" rx="10" fill="#fff" stroke={MUR} strokeWidth="3" /><rect x={x + 11} y="62" width="68" height="55" rx="7" fill={c} /><Texte x={x + 45} y={146} taille={18} gras>{nom}</Texte></g>;
const Quatre = ({ noms, titre }) => <Cadre hauteur={158} titre={titre}>{noms.map((n, i) => <Flacon key={n} x={10 + 107 * i} nom={n} />)}</Cadre>;
const SolvantsH = () => <Quatre noms={['eau', 'hexane', 'toluène', 'acétone']} titre="Quatre solvants : eau, hexane, toluène, acétone." />;
const SolvantsV = () => <Quatre noms={['acétone', 'xylène', 'butanol', 'eau']} titre="Quatre solvants : acétone, xylène, butan-1-ol, eau." />;
const Constituants = () => <Quatre noms={['eau', 'white-spirit', 'xylène', 'acétate']} titre="Quatre constituants : eau, white-spirit, xylène, acétate de butyle." />;
const RedQuatre = () => <Quatre noms={['RED 0,4', 'RED 0,9', 'RED 1,0', 'RED 1,3']} titre="Quatre solvants de RED 0,4 ; 0,9 ; 1,0 ; 1,3 vis-à-vis du même polymère." />;
const Trois = () => (
  <Cadre hauteur={110} titre="Les trois paramètres de Hansen d’un solvant, dont la signification est à trouver.">
    {['δD', 'δP', 'δH'].map((d, i) => <g key={d}><rect x={40 + 130 * i} y="15" width="100" height="80" rx="14" fill={LIQ} stroke={MUR} strokeWidth="3" /><Texte x={90 + 130 * i} y={52} taille={28} gras>{d}</Texte><Texte x={90 + 130 * i} y={84} taille={24} gras c={COTE}>?</Texte></g>)}
  </Cadre>);
const Sphere = ({ cx = 160, cy = 105, r = 85 }) => <g><circle cx={cx} cy={cy} r={r} fill="#dcfce7" stroke="#15803d" strokeWidth="3" /><circle cx={cx} cy={cy} r="5" fill={MUR} /><Texte x={cx} y={cy + 28} taille={18} gras>polymère</Texte></g>;
const Red = ({ v }) => (
  <Cadre hauteur={200} titre={`Sphère de solubilité d’un polymère et un solvant de RED ${v}. Sa position est à trouver.`}>
    <Sphere /><Texte x={345} y={80} taille={24} gras c={BLEU}>solvant</Texte><Texte x={345} y={115} taille={28} gras>RED = {v}</Texte><Texte x={345} y={155} taille={26} gras c={COTE}>où ?</Texte>
  </Cadre>);
const Red06 = () => <Red v="0,6" />;
const Red14 = () => <Red v="1,4" />;
const Tableau = ({ titre, lignes, pied }) => (
  <Cadre hauteur={pied ? 170 : 140} titre={titre}>
    {['δD', 'δP', 'δH'].map((d, i) => <Texte key={d} x={190 + 90 * i} y={32} taille={20} gras>{d}</Texte>)}
    {lignes.map(([nom, ...v], j) => <g key={nom}><rect x="20" y={48 + 44 * j} width="400" height="38" rx="8" fill={j ? '#dcfce7' : LIQ} /><Texte x={80} y={74 + 44 * j} taille={19} gras>{nom}</Texte>{v.map((t, i) => <Texte key={i} x={190 + 90 * i} y={74 + 44 * j} taille={20}>{t}</Texte>)}</g>)}
    {pied && <Texte x={220} y={162} taille={19} gras>{pied}</Texte>}
  </Cadre>);
const Acetone = () => <Tableau titre="Paramètres en MPa puissance un demi. Acétone : 15,5 ; 10,4 ; 7,0. Polymère P : 18,5 ; 4,0 ; 5,0." lignes={[['acétone', '15,5', '10,4', '7,0'], ['P', '18,5', '4,0', '5,0']]} />;
const Toluene = () => <Tableau titre="Toluène : 18,0 ; 1,4 ; 2,0. Polymère P : 18,5 ; 4,0 ; 5,0 ; rayon 8,0." lignes={[['toluène', '18,0', '1,4', '2,0'], ['P', '18,5', '4,0', '5,0']]} pied="rayon de la sphère de P : R₀ = 8,0" />;
const Melange = ({ a, b, titre }) => (
  <Cadre hauteur={175} titre={titre}>
    <Flacon x={60} nom={a[0]} /><Flacon x={290} nom={b[0]} c="#fde68a" /><Texte x={220} y={90} taille={32} gras>+</Texte>
    <Texte x={105} y={170} taille={20} gras>{a[1]}</Texte><Texte x={335} y={170} taille={20} gras>{b[1]}</Texte>
  </Cadre>);
const MelD = () => <Melange a={['toluène 60 %', 'δD = 18,0']} b={['acétone 40 %', 'δD = 15,5']} titre="Mélange de 60 % de toluène, delta D 18,0, et 40 % d’acétone, delta D 15,5." />;
const MelH = () => <Melange a={['toluène 70 %', 'δH = 2,0']} b={['éthanol 30 %', 'δH = 19,4']} titre="Mélange de 70 % de toluène, delta H 2,0, et 30 % d’éthanol, delta H 19,4." />;
const MelX = () => <Melange a={['toluène ?', 'δP = 1,4']} b={['acétone x = ?', 'δP = 10,4']} titre="Mélange de toluène, delta P 1,4, et d’une fraction x inconnue d’acétone, delta P 10,4 ; on veut delta P 5,0." />;
const Peinture = ({ titre, legende, haut = 14, children }) => (
  <Cadre hauteur={190} titre={titre}>
    <rect x="50" y="130" width="340" height="20" fill="#d6d3d1" stroke={MUR} strokeWidth="2" /><rect x="50" y={130 - haut} width="340" height={haut} fill="#60a5fa" />
    <Texte x={220} y={180} taille={20} gras>{legende}</Texte>{children}
  </Cadre>);
const vapeurs = [120, 220, 320].map(x => <Fleche key={x} x1={x} y1={105} x2={x} y2={50} c={GRIS} />);
const Sechage = () => <Peinture titre="Une peinture en phase solvant sèche : le solvant s’évapore." legende="le solvant s’évapore">{vapeurs}</Peinture>;
const Lourd = () => <Peinture titre="Peinture avec des solvants rapides et un peu de solvant lent." legende="rapides + un peu de lent">{vapeurs}<Texte x={220} y={35} taille={20} gras c={COTE}>rôle du lent ?</Texte></Peinture>;
const Rapide = () => <Peinture titre="Peinture ne contenant que des solvants très volatils." legende="solvants très volatils seulement">{vapeurs}<Texte x={220} y={35} taille={20} gras c={COTE}>défaut ?</Texte></Peinture>;
const Pot = ({ titre, lignes }) => (
  <Cadre hauteur={180} titre={titre}>
    <path d="M60,40 V165 H180 V40" fill="#93c5fd" stroke={MUR} strokeWidth="3" /><ellipse cx="120" cy="40" rx="60" ry="14" fill="#bfdbfe" stroke={MUR} strokeWidth="3" /><Texte x={120} y={110} taille={20} gras>peinture</Texte>
    {lignes.map((t, i) => <Texte key={t} x={210} y={70 + 36 * i} anchor="start" taille={20} gras>{t}</Texte>)}
  </Cadre>);
const Cov1 = () => <Pot titre="Peinture de masse volumique 1,25 kilogramme par litre, contenant 8,0 % en masse de solvant organique." lignes={['1,25 kg par litre', 'solvant organique :', '8,0 % en masse']} />;
const Reduire = () => <Pot titre="Une peinture contenant du solvant organique, dont on veut réduire le taux de COV." lignes={['solvant organique', '+ résine', '+ pigments']} />;
const Cov2 = () => {
  const parts = [['solvant', 12, '#fbbf24'], ['eau', 30, '#93c5fd'], ['résine', 40, '#d6d3d1'], ['pigments', 18, '#fca5a5']];
  let x = 20;
  return (
    <Cadre hauteur={140} titre="Pour 100 grammes de produit : 12 g de solvant organique, 30 g d’eau, 40 g de résine, 18 g de pigments. Masse volumique 1,30 kilogramme par litre.">
      {parts.map(([n, m, c]) => { const l = 4 * m, g = x; x += l; return <g key={n}><rect x={g} y="20" width={l} height="50" fill={c} stroke={MUR} strokeWidth="2" /><Texte x={g + l / 2} y={52} taille={18} gras>{m} g</Texte><Texte x={g + l / 2} y={92} taille={15}>{n}</Texte></g>; })}
      <Texte x={220} y={128} taille={19} gras>produit : 1,30 kg par litre</Texte>
    </Cadre>);
};
// « Montre du doigt » : une sphère et trois solvants (rien n'est dit sur leur qualité)
const Point = ({ x, y, n }) => <g><circle cx={x} cy={y} r="9" fill={BLEU} /><Texte x={x} y={y - 16} taille={22} gras c={BLEU}>{n}</Texte></g>;
const SpherePoints = () => (
  <Cadre hauteur={240} titre="Sphère de solubilité d’un polymère et trois solvants A, B et C : A près du centre, B près du bord à l’intérieur, C à l’extérieur.">
    <Sphere cx={170} cy={120} r={100} /><Point x={145} y={95} n="A" /><Point x={250} y={160} n="B" /><Point x={380} y={80} n="C" />
  </Cadre>);
// quatre courbes d'évaporation
const Evaporation = () => (
  <Cadre hauteur={250} titre="Masse de solvant restante au cours du temps pour trois solvants A, B et C : A diminue le plus vite, C le plus lentement.">
    <path d="M60,20 V210 H420" fill="none" stroke={MUR} strokeWidth="2.5" />
    <path d="M60,45 Q90,200 140,210" fill="none" stroke={COTE} strokeWidth="4" /><path d="M60,45 Q150,160 270,210" fill="none" stroke={BLEU} strokeWidth="4" /><path d="M60,45 Q260,80 410,150" fill="none" stroke="#15803d" strokeWidth="4" />
    <Texte x={105} y={185} taille={22} gras c={COTE}>A</Texte><Texte x={212} y={175} taille={22} gras c={BLEU}>B</Texte><Texte x={350} y={105} taille={22} gras c="#15803d">C</Texte>
    <Texte x={70} y={22} anchor="start" taille={18} gras>masse de solvant restante</Texte><Texte x={420} y={240} anchor="end" taille={18} gras>temps</Texte>
  </Cadre>);

export const DESSINS_SOLUBILITE = {
  'sol-trois': Trois, 'sol-solvants-h': SolvantsH, 'sol-acetone': Acetone, 'sol-toluene': Toluene, 'sol-red06': Red06, 'sol-red14': Red14, 'sol-red-quatre': RedQuatre,
  'sol-mel-d': MelD, 'sol-mel-h': MelH, 'sol-mel-x': MelX, 'sol-solvants-v': SolvantsV, 'sol-lourd': Lourd, 'sol-sechage': Sechage, 'sol-rapide': Rapide,
  'sol-cov1': Cov1, 'sol-cov2': Cov2, 'sol-constituants': Constituants, 'sol-reduire': Reduire,
  'doigt-sphere-points': SpherePoints, 'doigt-evaporation': Evaporation,
};
