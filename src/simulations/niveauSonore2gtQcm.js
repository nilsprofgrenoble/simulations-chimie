// QCM du parcours guidé de la simulation « Niveau sonore et dangers de l'exposition » (sim 192, 2GT).
// Fichier sans React : contrôlé par niveauSonore2gtQcm.test.mjs. bonne : indice de la bonne réponse dans options (ordre fixe).
export const QCM = {
  amplitude: {
    q: 'Quand le volume augmente, qu’est-ce qui change sur la courbe de l’écran ?', ordreFixe: true, bonne: 1,
    options: ['Ses vagues sont plus serrées', 'Ses vagues sont plus hautes', 'Ses vagues sont moins nombreuses sur l’écran'],
    expl: 'La courbe monte et descend davantage : son amplitude augmente. Le nombre de vagues ne change pas, donc la note reste la même.',
    indice: 'Faites glisser le bouton de volume du minimum au maximum, en regardant l’écran.' },
  deuxsources: {
    q: 'Que lira-t-on avec deux enceintes identiques ?', ordreFixe: true, bonne: 2,
    options: ['160 dB, car 80 + 80 = 160', '80 dB, comme avec une seule enceinte', 'Un peu plus de 80 dB'],
    expl: 'Le sonomètre affiche 83 dB. Le son est plus intense, mais le niveau n’augmente que de quelques décibels : les niveaux ne s’additionnent pas.',
    indice: 'Sur l’échelle, 160 dB serait bien au-dessus d’un avion au décollage. Est-ce possible avec deux enceintes ?' },
  dangers: {
    q: 'Marc a travaillé des années dans le bruit, sans protection. Même au repos, il n’entend plus les sons aigus. De quoi souffre-t-il ?', ordreFixe: true, bonne: 0,
    options: ['De surdité', 'De fatigue auditive', 'D’acouphènes, c’est-à-dire de sifflements'],
    expl: 'Sa perte d’audition est définitive : des cellules de l’oreille ont disparu, et elles ne repoussent pas. Une fatigue auditive disparaît après du repos.',
    indice: 'Touchez les trois boutons sous le dessin. Dans quel cas des cellules ont-elles disparu ?' },
  duree: {
    q: 'Quelle est la durée repère à 97 dB ?', ordreFixe: true, bonne: 1,
    options: ['1 h, comme à 94 dB', '30 min', '2 h, car on s’habitue au bruit'],
    expl: 'Chaque fois que le niveau monte de 3 dB, la durée repère est divisée par 2. À 100 dB, elle n’est plus que de 15 min.',
    indice: 'Comparez les durées à 85, 88, 91 et 94 dB : que deviennent-elles à chaque ligne ?' },
  smartphone: {
    q: 'Quelle conclusion peut-on écrire dans le compte rendu ?', ordreFixe: true, bonne: 2,
    options: ['Le niveau de la cantine est exactement 76 dB', 'La mesure est impossible, car les trois valeurs sont différentes', 'Le niveau est compris entre 71 et 81 dB environ'],
    expl: 'Le niveau dépend de l’endroit et change sans cesse. Un smartphone donne une bonne idée du niveau, à quelques décibels près.',
    indice: 'Mesurez aux trois endroits. La valeur est-elle la même partout ?' },
};
