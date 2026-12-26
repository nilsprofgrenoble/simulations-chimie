// Tous les paris dessinés du site, pour le « pari en direct » (supabase/87). Chaque description (axes, vraie courbe, retours) reste
// dans sa simulation (export PARI) et n'est chargée qu'au besoin. Un nouveau pari s'ajoute ici : src/pariListe.test.mjs le vérifie.
const P = (cle, niveau, nom, charger) => ({ cle, niveau, nom, charger: () => charger().then(m => m.PARI) });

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
  P('dsc-guide-v1-pari', 'BTS', 'DSC : le thermogramme d’un PET trempé', () => import('./simulations/Dsc')),
  P('itt3-v1-pari', 'BTS', 'Thixotropie : la viscosité pendant le test 3ITT', () => import('./simulations/Itt3')),
];
export const pariDe = cle => PARIS.find(p => p.cle === cle) || null;
export const NIVEAUX_PARI = [...new Set(PARIS.map(p => p.niveau))];

// Énoncé affiché aux élèves, qui n'ont pas le texte du parcours sous les yeux.
export const ENONCES = {
  'titrage-ph-tg-guide-v1-pari': 'On verse de la soude dans une solution d’acide. Dessinez la courbe du pH en fonction du volume versé.',
  'conductimetrie-tg-guide-v1-pari': 'On verse de la soude dans une solution d’acide chlorhydrique. Dessinez la courbe de la conductivité.',
  'vitesse-ordre1-tg-guide-v1-pari': 'Un réactif, à 40 mmol/L au départ, réagit peu à peu. Dessinez sa concentration en fonction du temps.',
  'ab-titrage-guide-v1-pari': 'On verse de la soude dans une solution d’acide éthanoïque. Dessinez la courbe du pH.',
  'suivi-cinetique-guide-v1-pari': 'Un colorant bleu, à 10 µmol/L, se décolore. Dessinez sa concentration en fonction du temps.',
  'titrage-precipitation-tstl-guide-v1-pari': 'On verse du nitrate d’argent dans une solution de chlorure de sodium. Dessinez la conductivité.',
  'titrage-potentiometrique-tstl-guide-v1-pari': 'On verse des ions cérium(IV), oxydants, dans une solution d’ions fer(II). Dessinez le potentiel.',
  'tit1-guide-p1-pari': 'On verse de la soude dans une solution d’acide. Dessinez la courbe du pH.',
  'cin1-guide-p1-pari': 'Le cristal violet, à 20 µmol/L, se décolore avec la soude. Dessinez sa concentration en fonction du temps.',
  'rheo-courbes-pari': 'On frotte un shampooing de plus en plus vite. Dessinez sa viscosité.',
  'tensioactifs-guide-v1-pari': 'On ajoute un tensioactif, le SDS, dans l’eau. Dessinez la tension superficielle.',
  'rmat-guide-v1-pari': 'On étire une éprouvette de PVC rigide jusqu’à la rupture. Dessinez la contrainte en fonction de l’allongement.',
  'bcin-guide-v1-pari': 'Des ions hydroxyde, à 5 mmol/L au départ, sont consommés. Dessinez leur concentration en fonction du temps.',
  'dsc-guide-v1-pari': 'On chauffe un PET trempé (refroidi très vite) dans un appareil de DSC. Dessinez son thermogramme.',
  'itt3-v1-pari': 'Une peinture est cisaillée à 1 s⁻¹ pendant 20 s, puis à 256 s⁻¹ pendant 20 s, puis à 1 s⁻¹. Dessinez sa viscosité.',
};
