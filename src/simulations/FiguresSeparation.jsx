/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL (cristallisation, distillation, contrôle) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo, becher } from './figuresBriques';

const Buchner = () => (
  <Cadre hauteur={210} titre="Filtration sur Büchner : entonnoir, fiole à vide reliée à une trompe à eau.">
    <path d="M160,20 H280 L265,75 H175 Z" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><path d="M180,62 h80" stroke={MUR} strokeDasharray="5 4" strokeWidth="3" />{[195, 215, 235, 248].map(x => <rect key={x} x={x - 5} y="50" width="10" height="10" fill="#fff" stroke={MUR} />)}
    <path d="M205,75 V100 L150,190 H290 L235,100 V75" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><path d="M169,160 H271 L290,190 H150 Z" fill={EAU} /><path d="M248,120 H350" stroke={MUR} strokeWidth="8" /><Fleche x1={350} y1={120} x2={420} y2={120} c={BLEU} e={6} />
    <Texte x={385} y={100} taille={17} gras>trompe à eau</Texte><Texte x={90} y={50} taille={17} gras>cristaux</Texte><Texte x={90} y={175} taille={17} gras>filtrat</Texte>
  </Cadre>);
const Colonne = () => (
  <Cadre hauteur={250} titre="Distillation fractionnée : ballon chauffé, colonne, réfrigérant, distillat ; une partie du liquide redescend dans la colonne.">
    <circle cx="140" cy="200" r="42" fill={EAU} stroke={MUR} strokeWidth="3" /><rect x="120" y="40" width="40" height="120" fill="#f8fafc" stroke={MUR} strokeWidth="3" />{[60, 82, 104, 126, 148].map(y => <path key={y} d={`M122,${y} l36,-8`} stroke={MUR} strokeWidth="2" />)}
    <path d="M160,45 L300,105" stroke={MUR} strokeWidth="16" /><path d="M160,45 L300,105" stroke="#e0f2fe" strokeWidth="10" /><path d="M300,105 v45" stroke={MUR} strokeWidth="4" /><path d="M275,150 V205 H325 V150" fill="none" stroke={MUR} strokeWidth="3" /><rect x="277" y="180" width="46" height="23" fill={EAU} />
    <Fleche x1={108} y1={150} x2={108} y2={60} c={COTE} e={5} /><Fleche x1={174} y1={60} x2={174} y2={150} c={BLEU} e={5} /><Texte x={60} y={100} taille={16} gras c={COTE}>vapeur</Texte><Texte x={215} y={150} taille={16} gras c={BLEU}>reflux</Texte><Texte x={300} y={228} taille={17} gras>distillat</Texte><Texte x={70} y={235} taille={17} gras>ballon</Texte>
  </Cadre>);
const Aimant = ({ x = 150, y = 60 }) => <g><rect x={x} y={y} width="70" height="40" fill="#ef4444" stroke={MUR} /><rect x={x + 70} y={y} width="70" height="40" fill="#60a5fa" stroke={MUR} /><Texte x={x + 35} y={y + 28} taille={22} gras c="#fff">N</Texte><Texte x={x + 105} y={y + 28} taille={22} gras c="#fff">S</Texte></g>;
const Teslametre = () => (
  <Cadre hauteur={150} titre="Un aimant et une sonde reliée à un appareil de mesure inconnu."><Aimant x={60} /><path d="M225,80 H300" stroke={MUR} strokeWidth="6" /><rect x="300" y="45" width="100" height="70" rx="10" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><Texte x={350} y={90} taille={32} gras>?</Texte><Texte x={350} y={140} taille={16} gras>appareil</Texte></Cadre>);
const Pas = ({ titre, texte, sous }) => (
  <Cadre hauteur={190} titre={titre}>
    <circle cx="90" cy="90" r="70" fill="#f1f5f9" stroke={MUR} strokeWidth="3" />{[[90, 35], [145, 90], [90, 145], [35, 90]].map(([x, y]) => <rect key={x + '-' + y} x={x - 13} y={y - 13} width="26" height="26" fill="#fdba74" stroke={MUR} strokeWidth="2" />)}<rect x="76" y="65" width="28" height="50" rx="10" fill="#94a3b8" stroke={MUR} strokeWidth="2" /><Texte x={90} y={182} taille={16} gras>moteur pas à pas</Texte>
    {texte.map((t, i) => <Texte key={t} x={305} y={60 + 34 * i} taille={20} gras>{t}</Texte>)}{sous && <Texte x={305} y={165} taille={18} c={COTE}>{sous}</Texte>}
  </Cadre>);
const pas = (titre, texte, sous) => function Fig() { return <Pas titre={titre} texte={texte} sous={sous} />; };

export const DESSINS_SEPARATION = {
  'se-evap': becher('On évapore une partie de l’eau d’une solution de sulfate de cuivre.', 'solution de sulfate de cuivre', { chauffe: true }),
  'se-evap500': transfo('Une solution de 500 g à 10 % en masse, concentrée jusqu’à 25 %.', '500 g à 10 %', '25 %', 'on évapore de l’eau'),
  'se-sursat': becher('Une solution dite sursaturée.', 'solution sursaturée ?'),
  'se-refroid': becher('Une solution saturée chaude que l’on refroidit ; la solubilité diminue avec la température.', 'saturée, chaude au départ', { froid: true }),
  'se-nacl': ligne('La solubilité du chlorure de sodium varie très peu avec la température.', 'NaCl : solubilité presque constante', 'comment l’obtenir en cristaux ?'),
  'se-vitesse': cartes('Deux refroidissements : lent et rapide.', [['lent', 'cristaux ?'], ['rapide', 'cristaux ?']], 24),
  'se-nh4cl': ligne('Solubilité du chlorure d’ammonium à 60 °C : 55,2 g pour 100 g d’eau.', 'NH₄Cl à 60 °C', 's = 55,2 g pour 100 g d’eau'),
  'se-cristaux': transfo('200 g d’eau saturée en chlorure d’ammonium, refroidie de 60 à 0 °C.', '60 °C : s = 55,2 g', '0 °C : s = 29,4 g', '200 g d’eau (solubilités pour 100 g d’eau)'),
  'se-rendement': ligne('Masse attendue 51,6 g, masse obtenue 46 g.', 'attendu : 51,6 g', 'pesé : 46 g'),
  'se-rdt-max': transfo('Solution saturée refroidie de 60 à 0 °C.', '60 °C : 55,2 g', '0 °C : 29,4 g', 'solubilités pour 100 g d’eau'),
  'se-eaux-meres': becher('Des cristaux dans une solution refroidie.', 'cristaux et eaux-mères', { cristaux: true }),
  'se-recrist': becher('Un solide impur que l’on veut recristalliser.', 'solide impur + solvant', { cristaux: true }),
  'se-solvant': cartes('Comportement du solvant à chaud et à froid.', [['à chaud', 'solubilité ?'], ['à froid', 'solubilité ?']], 22),
  'se-buchner': Buchner,
  'se-sechage': cartes('Pesées successives d’un solide qui sèche à l’étuve.', [['solide humide', 'à l’étuve'], ['pesées', 'successives'], ['sec ?', 'quel critère']]),
  'se-mol': ligne('2,0 moles d’éthanol et 3,0 moles d’eau.', 'éthanol 2,0 mol · eau 3,0 mol'),
  'se-masse': ligne('46 g d’éthanol et 54 g d’eau.', 'éthanol 46 g · eau 54 g'),
  'se-conv': ligne('46 g d’éthanol et 54 g d’eau ; masses molaires 46 et 18 g par mole.', 'éthanol 46 g · eau 54 g', 'M = 46 g·mol⁻¹ · M = 18 g·mol⁻¹'),
  'se-somme': ligne('Un mélange binaire A et B.', 'x_A + x_B = ?'),
  'se-courbe': ligne('La courbe d’ébullition d’un diagramme isobare.', 'diagramme isobare', 'courbe d’ébullition : que donne-t-elle ?'),
  'se-bulle': becher('Un mélange liquide binaire qui commence à bouillir.', 'mélange binaire sans azéotrope', { chauffe: true }),
  'se-enrichi': transfo('Liquide de fraction 0,20 en éthanol, première vapeur 0,52.', 'liquide x = 0,20', 'vapeur y = 0,52', 'fractions molaires en éthanol'),
  'se-azeo': ligne('Un azéotrope est à définir.', 'azéotrope ?'),
  'se-azeo96': transfo('Mélange à 40 % massique d’éthanol distillé ; azéotrope à environ 96 %.', 'mélange 40 %', 'tête : ?', 'azéotrope eau-éthanol vers 96 % massique'),
  'se-residu': transfo('Même distillation : nature du résidu.', 'mélange 40 %', 'résidu : ?', 'azéotrope vers 96 % massique'),
  'se-sans-azeo': ligne('Mélange binaire sans azéotrope, colonne très efficace.', 'binaire sans azéotrope', 'colonne très efficace'),
  'se-deux': cartes('Distillation simple et distillation fractionnée.', [['simple', 'différence ?'], ['fractionnée', 'différence ?']], 22),
  'se-colonne': Colonne,
  'se-pression': ligne('Distillation sous pression réduite.', 'P < 1 atm', 'pourquoi ?'),
  'se-hydro': cartes('Hydrodistillation : eau et huile essentielle non miscibles, chauffées ensemble.', [['huile', 'essentielle'], ['eau', 'non miscibles'], ['on chauffe', 'ensemble']]),
  'se-distillat': ligne('80 mL de distillat de masse volumique 0,79 g par millilitre.', 'V = 80 mL', 'ρ = 0,79 g·mL⁻¹'),
  'se-rdt-dist': ligne('400 g de mélange à 15 % en masse d’éthanol ; on récupère 51 g.', '400 g à 15 % d’éthanol', 'récupéré : 51 g'),
  'se-ponce': becher('Des grains de pierre ponce dans un ballon à distiller.', 'pierre ponce dans le ballon', { chauffe: true, cristaux: true }),
  'se-purete': ligne('Contrôle de la pureté d’un distillat.', 'distillat : est-il pur ?'),
  'se-bilan-dist': transfo('Le rendement d’une distillation est inférieur à 100 %.', 'mélange', 'distillat', 'rendement < 100 %'),
  'se-incubateur': ligne('Un incubateur maintenu à 37 degrés.', 'incubateur à 37 °C'),
  'se-exo': becher('Une réaction exothermique dans un réacteur.', 'réaction exothermique', { couleur: '#fdba74' }),
  'se-sources': cartes('Quatre objets : morceau de cuivre sans courant, aimant, bobine parcourue par un courant, Terre.', [['cuivre', 'sans courant'], ['aimant', 'permanent'], ['bobine', 'avec courant'], ['Terre', '']]),
  'se-terre': ligne('Champ magnétique terrestre : ordre de grandeur à trouver.', 'champ magnétique terrestre', 'B ≈ ?'),
  'se-classer': cartes('Trois sources de champ magnétique à classer : Terre, aimant de réfrigérateur, IRM.', [['Terre', ''], ['aimant de frigo', ''], ['IRM', '']]),
  'se-rapport': ligne('Bobine 5,0 mT ; Terre 50 µT.', 'bobine : 5,0 mT', 'Terre : 50 µT'),
  'se-teslametre': Teslametre,
  'se-pas-interet': pas('Un moteur pas à pas sert à contrôler une position.', ['contrôler', 'une position']),
  'se-pas-90': pas('Moteur de 1,8 degré par pas ; tourner de 90 degrés.', ['1,8° par pas', 'tourner de 90°'], 'nombre de pas ?'),
  'se-pas-vitesse': pas('Moteur de 200 pas par tour recevant 500 impulsions par seconde.', ['200 pas par tour', '500 impulsions/s'], 'vitesse ?'),
  'se-pas-perdus': pas('Un moteur pas à pas entraîne une charge trop lourde.', ['charge trop lourde'], 'que se passe-t-il ?'),
  'se-driver': transfo('Une sortie de microcontrôleur et un moteur pas à pas.', 'microcontrôleur', 'moteur', 'pas de branchement direct'),
  'se-pas-rapide': pas('Piloter le moteur pour qu’il tourne plus vite.', ['tourner', 'plus vite ?'], 'programme'),
};
