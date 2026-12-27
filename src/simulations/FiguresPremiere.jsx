/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de 1re générale (chimie) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo, becher } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
// molécule : atomes [x, y, symbole], liaisons [i, j, ordre]
const mol = (titre, atomes, liaisons, legende) => function Fig() {
  return <Cadre hauteur={170} titre={titre}>{liaisons.map(([i, j, n = 1]) => { const [x1, y1] = atomes[i], [x2, y2] = atomes[j], L = Math.hypot(x2 - x1, y2 - y1), dx = -(y2 - y1) / L * 5, dy = (x2 - x1) / L * 5; return (n === 2 ? [-1, 1] : [0]).map(k => <path key={`${i}-${j}-${k}`} d={`M${x1 + k * dx},${y1 + k * dy} L${x2 + k * dx},${y2 + k * dy}`} stroke={MUR} strokeWidth="3.5" />); })}{atomes.map(([x, y, s]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="19" fill={s === 'H' ? '#f1f5f9' : s === 'O' ? '#fecaca' : s === 'N' ? '#bfdbfe' : s === 'Cl' ? '#bbf7d0' : '#d6d3d1'} stroke={MUR} strokeWidth="2" /><Texte x={x} y={y + 7} taille={19} gras>{s}</Texte></g>)}<Texte x={220} y={162} taille={17} gras>{legende}</Texte></Cadre>;
};

export const DESSINS_PREMIERE = {
  // structure des entités
  'pg-oxygene': d('Atome d’oxygène, Z = 8.', 'oxygène : Z = 8'),
  'pg-h2o': mol('Molécule d’eau, atomes reliés.', [[220, 40, 'O'], [150, 105, 'H'], [290, 105, 'H']], [[0, 1], [0, 2]], 'H₂O'),
  'pg-co2': d('Dioxyde de carbone CO₂.', 'CO₂ : liaisons entre C et O ?'),
  'pg-nh3': d('Ammoniac NH₃.', 'NH₃', 'un azote et trois hydrogènes'),
  'pg-nh4': transfo('NH₃ capte un proton et donne NH₄⁺.', 'NH₃ + H⁺', 'NH₄⁺'),
  'pg-cl': transfo('Le chlore devient l’ion chlorure.', 'Cl : 7 e⁻', 'Cl⁻', 'électrons de valence'),
  'pg-hplus': d('Ion hydrogène H⁺.', 'H⁺ : schéma de Lewis ?'),
  'pg-ch4': mol('Molécule de méthane.', [[220, 80, 'C'], [140, 40, 'H'], [300, 40, 'H'], [140, 120, 'H'], [300, 120, 'H']], [[0, 1], [0, 2], [0, 3], [0, 4]], 'CH₄'),
  'pg-hcl': mol('Molécule de chlorure d’hydrogène.', [[160, 80, 'H'], [280, 80, 'Cl']], [[0, 1]], 'H–Cl'),
  'pg-liaisons': cartes('Quatre liaisons : H–H, H–Cl, O–H, C=O.', [['H–H', ''], ['H–Cl', ''], ['O–H', ''], ['C=O', '']], 26),
  'pg-co2-mol': mol('Dioxyde de carbone, linéaire.', [[110, 80, 'O'], [220, 80, 'C'], [330, 80, 'O']], [[0, 1, 2], [1, 2, 2]], 'CO₂ linéaire'),
  // cohésion
  'pg-sel': d('Chlorure de sodium solide, fusion à 801 °C.', 'NaCl(s) : fusion à 801 °C'),
  'pg-eau-ch4': cartes('Eau liquide et méthane gazeux à 20 °C.', [['eau 18 g·mol⁻¹', 'liquide'], ['méthane 16 g·mol⁻¹', 'gaz']], 17),
  'pg-apolaire': cartes('Deux molécules apolaires.', [['molécule', 'apolaire'], ['molécule', 'apolaire']], 22),
  'pg-dissout': becher('Un cristal de chlorure de sodium dans l’eau.', 'NaCl dans l’eau', { cristaux: true, couleur: EAU }),
  'pg-solvat': function Solv() { return <Cadre hauteur={170} titre="Un ion chlorure entouré de molécules d’eau."><circle cx="220" cy="80" r="26" fill="#bbf7d0" stroke={MUR} strokeWidth="2" /><Texte x={220} y={88} taille={20} gras>Cl⁻</Texte>{[[130, 40], [310, 40], [130, 125], [310, 125]].map(([x, y]) => <g key={`${x}-${y}`}><ellipse cx={x} cy={y} rx="28" ry="20" fill={EAU} stroke={MUR} strokeDasharray="4 3" /><Texte x={x} y={y + 6} taille={16} gras>H₂O</Texte></g>)}<Texte x={220} y={165} taille={17} gras>orientation ?</Texte></Cadre>; },
  'pg-cacl2': d('Dissolution du chlorure de calcium.', 'CaCl₂(s) dans l’eau'),
  'pg-cacl2-n': d('0,10 mol de CaCl₂ dans 500 mL.', '0,10 mol de CaCl₂ · V = 500 mL', 'CaCl₂(s) → Ca²⁺ + 2 Cl⁻'),
  'pg-huile': function Hu() { return <Cadre hauteur={160} titre="De l’huile et de l’eau dans un bécher."><rect x="160" y="40" width="120" height="30" fill="#fde047" /><rect x="160" y="70" width="120" height="60" fill={EAU} /><path d="M160,20 V130 H280 V20" fill="none" stroke={MUR} strokeWidth="3" /><Texte x={320} y={62} taille={17} gras anchor="start">huile</Texte><Texte x={320} y={105} taille={17} gras anchor="start">eau</Texte><Texte x={220} y={155} taille={17} gras>non miscibles</Texte></Cadre>; },
  'pg-diiode': cartes('Le diiode apolaire et plusieurs solvants.', [['I₂', 'apolaire'], ['solvant', '?']], 24),
  'pg-extracteur': cartes('Solvant extracteur : critères.', [['solvant', 'd’origine'], ['solvant', 'extracteur'], ['espèce', 'à extraire']], 19),
  'pg-savon': function Sav() { return <Cadre hauteur={120} titre="Une entité de savon : une tête et une longue chaîne carbonée."><circle cx="90" cy="55" r="22" fill="#fca5a5" stroke={MUR} strokeWidth="2" /><path d="M112,55 l22,-18 l22,18 l22,-18 l22,18 l22,-18 l22,18 l22,-18 l22,18 l22,-18 l22,18" fill="none" stroke={MUR} strokeWidth="4" /><Texte x={220} y={108} taille={17} gras>une entité de savon</Texte></Cadre>; },
  'pg-stearate': d('6,12 g de stéarate de sodium, M = 306.', 'm = 6,12 g · M = 306 g·mol⁻¹'),
  'pg-micelle': d('Une micelle autour d’une goutte de graisse.', 'micelle autour d’une goutte de graisse'),
  'pg-tache': d('Une tache de graisse lavée à l’eau.', 'tache de graisse + eau'),
  // combustions
  'pg-alcane': d('Combustion complète d’un alcane.', 'alcane + O₂ → ?', 'combustion complète'),
  'pg-ch4-comb': d('Combustion complète du méthane.', 'CH₄ + O₂ → ?', 'combustion complète'),
  'pg-ethanol': d('Combustion complète de l’éthanol.', 'C₂H₆O + O₂ → ?', 'combustion complète'),
  'pg-exo': d('Énergie molaire de réaction négative.', 'ΔE < 0'),
  'pg-liens': cartes('Rupture 3000 kJ/mol, formation 3800 kJ/mol.', [['ruptures', '3 000 kJ·mol⁻¹'], ['formations', '3 800 kJ·mol⁻¹']], 22),
  'pg-ecart': cartes('Énergie estimée et énergie de référence.', [['estimation', 'liaisons'], ['valeur', 'de référence']], 22),
  'pg-pc': d('Méthane : 800 kJ/mol, M = 16 g/mol.', '800 kJ·mol⁻¹ · M = 16 g·mol⁻¹'),
  'pg-combustibles': cartes('Deux combustibles de masses molaires différentes.', [['combustible A', 'M petite'], ['combustible B', 'M grande']], 20),
  'pg-chauffage': d('Appareil de chauffage mal ventilé.', 'chauffage mal ventilé', 'combustion incomplète'),
  'pg-durable': cartes('Pistes pour le développement durable.', [['biomasse', ''], ['charbon', ''], ['déchets', '']], 22),
  // évolution
  'pg-mm': d('La masse molaire d’une espèce.', 'M (g·mol⁻¹)'),
  'pg-eau9': d('On pèse 9,0 g d’eau.', 'm = 9,0 g d’eau', 'M(H₂O) = 18 g·mol⁻¹'),
  'pg-gaz': d('2 mol de gaz à 20 °C et 1 bar.', '2 mol de gaz · Vm = 24 L·mol⁻¹'),
  'pg-dil-q': transfo('Une dilution.', 'solution mère', 'solution fille', 'on ajoute de l’eau'),
  'pg-ox': d('Un oxydant dans un couple.', 'Ox / Red', 'que fait l’oxydant ?'),
  'pg-fe': d('Couple Fe³⁺ / Fe²⁺.', 'Fe³⁺ / Fe²⁺'),
  'pg-limitant': cartes('Deux réactifs introduits.', [['réactif A', 'introduit'], ['réactif B', 'introduit']], 22),
  'pg-xmax': d('2 H₂ + O₂ donne 2 H₂O, 4,0 mol et 3,0 mol.', '2 H₂ + O₂ → 2 H₂O', 'n(H₂) = 4,0 mol · n(O₂) = 3,0 mol'),
  'pg-beer': d('Loi de Beer-Lambert.', 'A et concentration c ?'),
  // organique
  'pg-propanol': mol('Propan-1-ol.', [[110, 80, 'C'], [200, 80, 'C'], [290, 80, 'C'], [365, 80, 'O']], [[0, 1], [1, 2], [2, 3]], 'CH₃–CH₂–CH₂–OH'),
  'pg-isomeres': cartes('Propan-1-ol et propan-2-ol, même formule brute.', [['propan-1-ol', 'C₃H₈O'], ['propan-2-ol', 'C₃H₈O']], 22),
  'pg-alcool': d('Le groupe caractéristique d’un alcool.', 'alcool : quel groupe ?'),
  'pg-carbonyles': cartes('Aldéhyde et cétone.', [['aldéhyde', ''], ['cétone', '']], 26),
  'pg-acides': cartes('Quatre formules.', [['CH₃COOH', ''], ['CH₃CH₂OH', ''], ['CH₃CHO', ''], ['CH₃COCH₃', '']], 15),
  'pg-butanol': d('CH₃–CH₂–CH₂–CH₂–OH.', 'CH₃–CH₂–CH₂–CH₂–OH'),
  'pg-methylpropanol': d('2-méthylpropan-2-ol.', '2-méthylpropan-2-ol'),
  'pg-ir': d('Bande large vers 3300 dans un spectre IR.', 'bande large vers 3 300 cm⁻¹', 'spectre IR d’un alcool'),
  // synthèse
  'pg-etapes': cartes('Étapes d’une synthèse, dans le désordre.', [['analyse', ''], ['isolement', ''], ['transfor-', 'mation'], ['purifi-', 'cation']], 17),
  'pg-reflux': becher('Montage à reflux sous réfrigérant.', 'chauffage à reflux', { chauffe: true, couleur: '#fde68a' }),
  'pg-solide': becher('Un produit solide peu soluble dans un liquide.', 'solide peu soluble dans le liquide', { cristaux: true }),
  'pg-solvant': cartes('Solvant de recristallisation.', [['à chaud', 'solubilité ?'], ['à froid', 'solubilité ?']], 22),
  'pg-rincage': becher('Des cristaux rincés au solvant froid.', 'rinçage au solvant froid', { cristaux: true, couleur: EAU }),
  'pg-rdt': cartes('Masse maximale 5,0 g, obtenue 3,5 g.', [['maximum', '5,0 g'], ['obtenu', '3,5 g']], 24),
  'pg-rdt60': d('Rendement 60 %.', 'rendement : 60 %'),
  'pg-ccm': cartes('CCM : produit synthétisé et référence, une tache au même niveau.', [['synthétisé', 'une tache'], ['référence', 'même niveau']], 20),
  'pg-fusion': cartes('Fusion de 110 à 118 °C, référence 122 °C.', [['mesurée', '110 à 118 °C'], ['référence', '122 °C']], 22),
  'pg-niveaux': function Niv() { return <Cadre hauteur={200} titre="Diagramme d’énergie d’une combustion : deux niveaux A et B."><path d="M60,20 V180" stroke={MUR} strokeWidth="3" /><Texte x={38} y={30} taille={18} gras>E</Texte><path d="M110,55 H240" stroke={BLEU} strokeWidth="6" /><Texte x={175} y={42} taille={18} gras>niveau A</Texte><path d="M270,155 H400" stroke={BLEU} strokeWidth="6" /><Texte x={335} y={142} taille={18} gras>niveau B</Texte></Cadre>; },
};
