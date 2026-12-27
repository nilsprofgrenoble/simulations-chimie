// Schémas ajoutés pour les questions au doigt de BTS : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Cadre, cartes } from './figuresBriques';

const point = (x, y, nom) => <g key={nom}><circle cx={x} cy={y} r="8" fill={BLEU} /><Texte x={x + 18} y={y - 8} taille={18} gras>{nom}</Texte></g>;

export const DESSINS_BTS3 = {
  'bw-cpv': cartes('Deux peintures de même CPVC (45 %) : film A de CPV 30 %, film B de CPV 60 %.', [['film A', 'CPV 30 %'], ['film B', 'CPV 60 %']], 21),
  'bw-ternaire': function Ternaire() {
    return (
      <Cadre hauteur={260} titre="Diagramme ternaire de sommets A, B et C avec sept points.">
        <path d="M70,220 H370 L220,30 Z" fill="#f8fafc" stroke={MUR} strokeWidth="3" />
        {[[70, 220], [370, 220], [220, 30], [220, 220], [145, 125], [295, 125], [220, 157]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill="#fff" stroke={BLEU} strokeWidth="3" />)}
        <Texte x={45} y={240} taille={20} gras>A</Texte><Texte x={395} y={240} taille={20} gras>B</Texte><Texte x={255} y={30} taille={20} gras>C</Texte>
      </Cadre>);
  },
  'bw-ab': function PlanAB() {
    return (
      <Cadre hauteur={300} titre="Plan a* b* avec quatre points P, Q, R et S.">
        <path d="M80,150 H360 M220,20 V280" stroke={MUR} strokeWidth="2.5" />
        <Texte x={385} y={156} taille={18} gras>a*</Texte><Texte x={220} y={16} taille={18} gras>b*</Texte>
        <Texte x={110} y={172} taille={14} c={COTE}>a* &lt; 0</Texte><Texte x={330} y={172} taille={14} c={COTE}>a* &gt; 0</Texte>
        {point(145, 70, 'P')}{point(295, 70, 'Q')}{point(145, 230, 'R')}{point(295, 230, 'S')}
      </Cadre>);
  },
  'bw-face': function Face() {
    return (
      <Cadre hauteur={260} titre="Une face d’une maille cubique à faces centrées : quatre atomes aux sommets et un au centre.">
        <rect x="140" y="50" width="160" height="160" fill="none" stroke={MUR} strokeWidth="3" />
        {[[140, 50], [300, 50], [140, 210], [300, 210], [220, 130]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="24" fill={EAU} stroke={BLEU} strokeWidth="2.5" />)}
        <Texte x={220} y={250} taille={16}>une face de la maille CFC</Texte>
      </Cadre>);
  },
  'bw-nabh4': function Cetoester() {
    return (
      <Cadre hauteur={150} titre="Molécule CH3 CO CH2 COO C2H5.">
        <rect x="60" y="40" width="130" height="70" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" />
        <rect x="250" y="40" width="150" height="70" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" />
        <Texte x={125} y={83} taille={22} gras>CH₃–CO</Texte><Texte x={220} y={83} taille={22} gras>–CH₂–</Texte><Texte x={325} y={83} taille={22} gras>COOC₂H₅</Texte>
      </Cadre>);
  },
};
