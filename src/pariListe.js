// Tous les paris dessinés du site, pour le « pari en direct » (supabase/87). Chaque description (axes, vraie courbe, retours) reste
// dans sa simulation (export PARI) et n'est chargée qu'au besoin. Un nouveau pari s'ajoute ici : src/pariListe.test.mjs le vérifie.
const P = (cle, niveau, nom, charger) => ({ cle, niveau, nom, charger: () => charger().then(m => ({ ...m.PARI, conclusion: CONCLUSIONS[cle] })) });

const matiere = nom => () => import('./pariMatiere').then(m => ({ PARI: m[nom] }));
const mouvement = nom => () => import('./pariMouvement').then(m => ({ PARI: m[nom] }));
const signaux = nom => () => import('./pariSignaux').then(m => ({ PARI: m[nom] }));
const procede = nom => () => import('./pariProcede').then(m => ({ PARI: m[nom] }));
const thermique = nom => () => import('./pariThermique').then(m => ({ PARI: m[nom] }));

export const PARIS = [
  P('titrage-ph-tg-guide-v1-pari', 'TG', 'Titrage pH-métrique : la courbe du pH', () => import('./simulations/TitragePH')),
  P('conductimetrie-tg-guide-v1-pari', 'TG', 'Titrage conductimétrique : la conductivité', () => import('./simulations/Conductimetrie')),
  P('vitesse-ordre1-tg-guide-v1-pari', 'TG', 'Cinétique : la concentration du réactif', () => import('./simulations/VitesseOrdre1')),
  P('ab-titrage-guide-v1-pari', 'TSTL', 'Titrage d’un acide faible : la courbe du pH', () => import('./simulations/AcidesBases')),
  P('suivi-cinetique-guide-v1-pari', 'TSTL', 'Suivi cinétique : la décoloration d’un colorant', () => import('./simulations/SuiviCinetique')),
  P('titrage-precipitation-tstl-guide-v1-pari', 'TSTL', 'Titrage par précipitation : la conductivité', () => import('./simulations/TitragePrecipitation')),
  P('titrage-potentiometrique-tstl-guide-v1-pari', 'TSTL', 'Titrage potentiométrique : le potentiel', () => import('./simulations/TitragePotentiometrique')),
  P('tit1-guide-p1-pari', '1STL', 'Titrage direct : la courbe du pH', () => import('./simulations/Tit1')),
  P('cin1-guide-p1-pari', '1STL', 'Cinétique : la décoloration du cristal violet', () => import('./simulations/Cin1')),
  P('rheo-courbes-pari', 'BTS', 'Rhéologie : la viscosité d’un shampooing', () => import('./simulations/RheoCourbes')),
  P('tensioactifs-guide-v1-pari', 'BTS', 'Tensioactifs : la tension superficielle et la CMC', () => import('./simulations/Tensioactifs')),
  P('rmat-guide-v1-pari', 'BTS', 'Résistance mécanique : la courbe de traction', () => import('./simulations/ResistanceMecaBts')),
  P('bcin-guide-v1-pari', 'BTS', 'Suivi cinétique : la concentration en ions hydroxyde', () => import('./simulations/SuiviCinBts')),
  P('therm-mur-pari', 'TSTL', 'Paroi : la température à travers le mur', thermique('PARI_MUR')),
  P('therm-isolant-pari', 'TSTL', 'Isolation : la puissance perdue', thermique('PARI_ISOLANT')),
  P('therm-ebullition-pari', 'TSTL', 'Chauffer de l’eau jusqu’à l’ébullition', thermique('PARI_EAU')),
  P('therm-contre-pari', 'TSTL', 'Échangeur à contre-courant : le fluide froid', thermique('PARI_CONTRE')),
  P('matiere-sel-pari', '2GT', 'Solutions : la saturation en sel', matiere('PARI_SEL')),
  P('matiere-limitant-pari', '2GT', 'Réaction : le réactif limitant', matiere('PARI_LIMITANT')),
  P('etats-ebullition-pari', '2GT', 'Changements d’état : chauffer de l’eau', mouvement('PARI_EBULLITION')),
  P('mouvement-chute-pari', '2GT', 'Chute libre : la vitesse', mouvement('PARI_CHUTE')),
  P('circuit-ohm-pari', '2GT', 'Circuits : la caractéristique d’un résistor', signaux('PARI_OHM')),
  P('lumiere-refraction-pari', '2GT', 'Lumière : la réfraction dans le verre', signaux('PARI_REFRACTION')),
  P('fluide-pertes-pari', 'TSTL', 'Fluides : pertes de charge et débit', procede('PARI_PERTES')),
  P('procede-echelon-pari', 'TSTL', 'Régulation : la réponse à un échelon', procede('PARI_ECHELON')),
  P('procede-pas-pari', 'TSTL', 'Moteur pas à pas : vitesse et fréquence', procede('PARI_PAS')),
  P('tensio-sigma-pari', 'BTS', 'Tensioactifs : la conductivité et la CMC', () => import('./pariTensio')),
  P('solubilite-melange-pari', 'BTS', 'Solvants : δ d’un mélange', () => import('./pariSolubilite')),
  P('mouillage-zisman-pari', 'BTS', 'Mouillage : la droite de Zisman', () => import('./pariMouillage')),
  P('milieux-stokes-pari', 'BTS', 'Émulsions : la vitesse de crémage', () => import('./pariMilieux')),
  P('dsc-guide-v1-pari', 'BTS', 'DSC : le thermogramme d’un PET trempé', () => import('./simulations/Dsc')),
  P('itt3-v1-pari', 'BTS', 'Thixotropie : la viscosité pendant le test 3ITT', () => import('./simulations/Itt3')),
];
export const pariDe = cle => PARIS.find(p => p.cle === cle) || null;
export const NIVEAUX_PARI = [...new Set(PARIS.map(p => p.niveau))];

// Énoncé affiché aux élèves, qui n'ont pas le texte du parcours sous les yeux : il doit contenir TOUTES les données qui permettent de prévoir
// (quantités, concentrations, volumes), avec les mêmes valeurs que la simulation.
export const ENONCES = {
  'titrage-ph-tg-guide-v1-pari': 'L’erlenmeyer contient 1,60 mmol d’acide éthanoïque (acide faible). On y verse de 0 à 25 mL de soude à 0,100 mol/L. Dessinez le pH en fonction du volume de soude versé.',
  'conductimetrie-tg-guide-v1-pari': 'Le bécher contient 1,0 mmol d’acide chlorhydrique (H₃O⁺ + Cl⁻) dans 200 mL. On y verse de 0 à 20 mL de soude (Na⁺ + HO⁻) à 0,100 mol/L. Dessinez la conductivité en fonction du volume de soude versé.',
  'vitesse-ordre1-tg-guide-v1-pari': 'Un réactif, à 40 mmol/L au départ, se transforme peu à peu. La transformation est totale et presque terminée au bout de 20 min. Dessinez sa concentration en fonction du temps.',
  'ab-titrage-guide-v1-pari': 'On dose 20,0 mL d’acide éthanoïque (acide faible) à 5,0×10⁻² mol/L. On y verse de 0 à 25 mL de soude à 0,100 mol/L. Dessinez le pH en fonction du volume de soude versé.',
  'suivi-cinetique-guide-v1-pari': 'Un colorant bleu, à 10 µmol/L, est détruit par l’eau de Javel, introduite en grand excès. Au bout de 60 min, il est presque entièrement décoloré. Dessinez sa concentration en fonction du temps.',
  'titrage-precipitation-tstl-guide-v1-pari': 'Le bécher contient 0,80 mmol de chlorure de sodium (Na⁺ + Cl⁻) dans 200 mL ; sa conductivité vaut environ 50 mS·m⁻¹. On y verse de 0 à 25 mL de nitrate d’argent (Ag⁺ + NO₃⁻) à 5,0×10⁻² mol/L : AgCl précipite. Dessinez la conductivité.',
  'titrage-potentiometrique-tstl-guide-v1-pari': 'On dose 20,0 mL d’ions fer(II) à 5,0×10⁻² mol/L par des ions cérium(IV) à 8,0×10⁻² mol/L, de 0 à 25 mL. E°(Fe³⁺/Fe²⁺) = 0,77 V et E°(Ce⁴⁺/Ce³⁺) = 1,44 V. Avant tout ajout, E ≈ 0,61 V. Dessinez le potentiel E.',
  'tit1-guide-p1-pari': 'L’erlenmeyer contient 10,0 mL d’acide lactique (acide faible) à 0,150 mol/L. On y verse de 0 à 25 mL de soude à 0,100 mol/L. Dessinez le pH en fonction du volume de soude versé.',
  'cin1-guide-p1-pari': 'Le cristal violet, à 20 µmol/L, est décoloré par la soude, en large excès. Au bout de 800 s, la solution est presque incolore. Dessinez sa concentration en fonction du temps.',
  'rheo-courbes-pari': 'Un shampooing tient dans la main sans couler. On le frotte de plus en plus vite (le gradient de vitesse augmente). Dessinez sa viscosité en fonction du gradient de vitesse.',
  'tensioactifs-guide-v1-pari': 'On prépare des solutions d’un tensioactif, le SDS, de 0,01 à 100 mmol/L (échelle logarithmique). Sa CMC vaut environ 8 mmol/L. La tension superficielle de l’eau pure est notée 100. Dessinez la tension superficielle.',
  'rmat-guide-v1-pari': 'On étire une éprouvette de PVC rigide (celui des tuyaux) jusqu’à sa rupture, à 40 % d’allongement. Dessinez la contrainte en fonction de l’allongement.',
  'bcin-guide-v1-pari': 'Des ions hydroxyde, à 5,0 mmol/L au départ, saponifient un ester introduit en grand excès (0,100 mol/L). La transformation est presque terminée au bout de 400 s. Dessinez la concentration en ions hydroxyde.',
  'therm-mur-pari': 'Un mur : béton puis laine de verre. 20 °C à gauche, 0 °C à droite. Dessinez la température.',
  'therm-isolant-pari': 'Sans isolant, un mur perd 500 W. On ajoute de la laine de verre. Dessinez la puissance perdue.',
  'therm-ebullition-pari': 'On chauffe de l’eau à 20 °C. Elle bout au bout de 3 min, et on continue. Dessinez sa température.',
  'therm-contre-pari': 'Échangeur à contre-courant. Le fluide froid entre à droite, à 20 °C. Dessinez sa température.',
  'tensio-sigma-pari': 'On ajoute du SDS, un tensioactif ionique, de 0 à 20 mmol/L. Sa CMC est 8 mmol/L. Dessinez la conductivité.',
  'solubilite-melange-pari': 'On ajoute de l’acétone (δP = 10,4) dans du toluène (δP = 1,4). Dessinez δP du mélange selon le pourcentage d’acétone.',
  'mouillage-zisman-pari': 'Sur un film de γc = 30 mN/m, on dépose des liquides de plus en plus tendus. Dessinez cos θ selon la tension superficielle γ du liquide.',
  'matiere-sel-pari': 'On ajoute du sel dans 100 g d’eau à 20 °C (on dissout au plus environ 36 g). Dessinez la masse de sel dissoute selon la masse ajoutée.',
  'matiere-limitant-pari': 'On a 0,80 mol de O₂ : C + O₂ → CO₂. Dessinez la quantité de CO₂ formée selon la quantité de carbone introduite.',
  'etats-ebullition-pari': 'On chauffe de l’eau pure à 20 °C, à puissance constante. Elle commence à bouillir à 4 min (pression normale). Dessinez sa température au cours du temps.',
  'mouvement-chute-pari': 'On lâche une bille sans vitesse initiale (chute libre, g = 9,81 m/s²). Dessinez sa vitesse au cours du temps.',
  'circuit-ohm-pari': 'On fait varier l’intensité dans un résistor de 220 Ω. Dessinez la tension à ses bornes selon l’intensité.',
  'lumiere-refraction-pari': 'Un rayon passe de l’air (n₁ = 1,00) dans le verre (n₂ = 1,50). Dessinez l’angle réfracté selon l’angle d’incidence.',
  'fluide-pertes-pari': 'Une conduite en régime turbulent a 0,4 bar de pertes de charge à 2 L/s. Dessinez les pertes de charge selon le débit.',
  'procede-pas-pari': 'Moteur pas à pas de 200 pas par tour. Dessinez sa vitesse selon la fréquence des impulsions.',
  'procede-echelon-pari': 'Procédé du premier ordre, τ = 12 s : la température passe de 20 °C à une valeur finale de 70 °C. Dessinez sa température au cours du temps.',
  'milieux-stokes-pari': 'Des gouttes d’huile montent dans l’eau. Pour un rayon de 5 µm, la vitesse est d’environ 5 µm/s. Dessinez la vitesse selon le rayon.',
  'dsc-guide-v1-pari': 'On chauffe en DSC, jusqu’à 300 °C, un PET trempé : refroidi très vite, ses chaînes n’ont pas eu le temps de s’organiser en cristaux. Dessinez le thermogramme, en partant de la ligne de base.',
  'itt3-v1-pari': 'Une peinture est cisaillée à 1 s⁻¹ pendant 20 s, puis à 256 s⁻¹ pendant 20 s, puis de nouveau à 1 s⁻¹ pendant 80 s. Dessinez sa viscosité au cours du temps.',
};

// Phrase de fin hors du parcours (celle de la simulation annonce « l'étape suivante ») : elle dit comment on pouvait prévoir.
const CONCLUSIONS = {
  'titrage-ph-tg-guide-v1-pari': 'La place du saut se calcule : il faut verser autant d’ions HO⁻ qu’il y a d’acide, soit 1,60 mmol divisé par 0,100 mol/L = 16 mL.',
  'conductimetrie-tg-guide-v1-pari': 'La courbe change de pente à l’équivalence : 1,0 mmol divisé par 0,100 mol/L = 10 mL de soude.',
  'vitesse-ordre1-tg-guide-v1-pari': 'La disparition est rapide quand il reste beaucoup de réactif, puis de plus en plus lente.',
  'ab-titrage-guide-v1-pari': 'La place du saut se calcule : à l’équivalence, V = 20,0 × 0,050 divisé par 0,100 = 10 mL.',
  'suivi-cinetique-guide-v1-pari': 'La décoloration est rapide quand il reste beaucoup de colorant, puis de plus en plus lente.',
  'titrage-precipitation-tstl-guide-v1-pari': 'La pente change à l’équivalence : 0,80 mmol divisé par 0,050 mol/L = 16 mL de nitrate d’argent.',
  'titrage-potentiometrique-tstl-guide-v1-pari': 'Le saut de potentiel a lieu à l’équivalence : V = 20,0 × 0,050 divisé par 0,080 = 12,5 mL.',
  'tit1-guide-p1-pari': 'La place du saut se calcule : à l’équivalence, V = 10,0 × 0,150 divisé par 0,100 = 15 mL.',
  'cin1-guide-p1-pari': 'La décoloration est rapide quand il reste beaucoup de colorant, puis de plus en plus lente.',
  'rheo-courbes-pari': 'Plus on le cisaille, moins le shampooing résiste, sans devenir aussi fluide que l’eau pure.',
  'tensioactifs-guide-v1-pari': 'La cassure de la courbe donne la CMC.',
  'rmat-guide-v1-pari': 'La courbe monte très vite, passe par un maximum, puis redescend avant la rupture.',
  'bcin-guide-v1-pari': 'La disparition est rapide quand il reste beaucoup d’ions, puis de plus en plus lente.',
  'therm-mur-pari': 'Plus une couche résiste au transfert, plus la température y chute.',
  'therm-isolant-pari': 'La puissance perdue diminue vite au début, puis lentement, sans atteindre zéro.',
  'therm-ebullition-pari': 'Pendant un changement d’état, la température ne change pas.',
  'therm-contre-pari': 'À contre-courant, les fluides vont en sens opposés et le froid reste sous le chaud.',
  'tensio-sigma-pari': 'La pente diminue à la CMC : les micelles conduisent moins que les molécules libres.',
  'solubilite-melange-pari': 'Une droite entre les deux solvants purs.',
  'mouillage-zisman-pari': 'cos θ vaut 1 jusqu’à γc, puis diminue.',
  'matiere-sel-pari': 'La masse dissoute augmente puis plafonne à la saturation.',
  'matiere-limitant-pari': 'n(CO₂) augmente comme n(C), puis plafonne à 0,80 mol.',
  'etats-ebullition-pari': 'La température monte puis reste à 100 °C pendant l’ébullition.',
  'mouvement-chute-pari': 'La vitesse augmente régulièrement : une droite qui part de zéro.',
  'circuit-ohm-pari': 'Une droite qui passe par l’origine : U = R × I.',
  'lumiere-refraction-pari': 'i₂ reste plus petit que i₁ et la courbe s’infléchit.',
  'fluide-pertes-pari': 'Les pertes de charge augmentent comme le carré du débit.',
  'procede-pas-pari': 'Une droite : vitesse proportionnelle à la fréquence.',
  'procede-echelon-pari': 'Départ rapide, puis approche de 70 °C sans dépassement.',
  'milieux-stokes-pari': 'La vitesse est proportionnelle au carré du rayon.',
  'dsc-guide-v1-pari': 'Dans l’ordre : transition vitreuse, cristallisation, puis fusion.',
  'itt3-v1-pari': 'La structure est détruite vite, et se reforme lentement.',
};
