// Exercices créés par l'audit de remédiation (décembre 2026), chapitre par chapitre, pour combler une capacité exigible sans exercice.
// Chaque exercice vise UNE erreur d'élève nommée ci-dessous et se rattache à UNE capacité du programme, citée mot pour mot.
// Jamais écrits d'après le modèle caché d'une simulation : situation propre au site, valeurs inventées.
import { presenter } from './presenter.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const NB = s => s.replace(/(\d) (°C|s|mL|g|mV|V|%|g\/mL|g·mL⁻¹|mV\/°C)/g, '$1 $2');

export const AUD_ANA = [
  // TSTL · Signaux : « Choisir un ensemble capteur conditionneur en fonction du cahier des charges. »
  // Erreur visée : retenir le capteur le plus sensible ou le plus rapide sans vérifier que l'étendue de mesure couvre toute la plage à surveiller.
  { id: 'aud-ana-choisir-capteur', domaine: 'Transmission de signaux numériques', titre: 'Choisir le capteur d’une salle de culture',
    ...presenter({
      contexte: NB('Une salle de culture doit être surveillée entre 15 °C et 35 °C. Le capteur de température sera relié à un CAN qui lit de 0 à 5 V. Cahier des charges : l’étendue de mesure doit contenir toute la plage de 15 °C à 35 °C, et le temps de réponse doit être inférieur à 10 s.'),
      liste: [
        ['Capteur A', NB('étendue de mesure de 0 à 100 °C ; sensibilité 40 mV/°C ; temps de réponse 4 s')],
        ['Capteur B', NB('étendue de mesure de 20 à 80 °C ; sensibilité 80 mV/°C ; temps de réponse 2 s')],
        ['Capteur C', NB('étendue de mesure de 0 à 100 °C ; sensibilité 40 mV/°C ; temps de réponse 45 s')],
      ],
      question: 'Quel capteur faut-il retenir ?',
    }),
    q: 'Quel capteur faut-il retenir ?',
    options: [
      V('le capteur A', 'Seul A respecte les deux critères : son étendue (0 à 100 °C) contient 15 °C à 35 °C et son temps de réponse (4 s) est inférieur à 10 s.'),
      F('le capteur B, le plus sensible et le plus rapide', 'B est le plus sensible et le plus rapide, mais son étendue commence à 20 °C : il ne mesure pas les températures entre 15 °C et 20 °C. Un critère du cahier des charges n’est pas respecté.'),
      F('le capteur C, dont l’étendue couvre toute la plage', 'L’étendue de C convient, mais son temps de réponse de 45 s dépasse largement les 10 s demandés : le capteur suivrait trop lentement la température.'),
      F('n’importe lequel : la sensibilité seule décide du choix', 'La sensibilité n’est qu’une caractéristique parmi d’autres : le choix se fait en vérifiant chaque critère du cahier des charges.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on vérifie chaque critère du cahier des charges', 'On compare chaque capteur à l’étendue demandée puis au temps de réponse demandé : A passe les deux tests, B échoue sur l’étendue, C sur le temps de réponse.'),
      F('le plus sensible est le plus précis', 'Une grande sensibilité ne sert à rien si la plage à surveiller sort de l’étendue de mesure.'),
      F('le temps de réponse n’intervient pas dans le choix : seule l’étendue de mesure compte vraiment', 'Le cahier des charges fixe aussi un temps de réponse : un capteur trop lent ne suit pas les variations de température.'),
    ] } },

  // TSTL · Mesure : « Exploiter la dispersion de séries de mesures indépendantes pour comparer plusieurs protocoles de mesure d’une grandeur physique en termes de justesse et de fidélité. »
  // Erreur visée : confondre justesse et fidélité (croire que le protocole le moins dispersé est aussi le plus juste).
  { id: 'aud-ana-justesse-fidelite', domaine: 'Mesure et incertitudes', titre: 'Deux protocoles pour une masse volumique : justesse et fidélité',
    ...presenter({
      contexte: NB('Deux protocoles sont comparés pour mesurer la masse volumique d’une huile, dont la valeur de référence est 0,915 g/mL (supposée exacte). Chaque protocole est répété 10 fois, de façon indépendante, dans les mêmes conditions.'),
      liste: [
        ['Protocole 1 (éprouvette)', NB('moyenne 0,918 g/mL ; écart-type des 10 mesures 0,025 g/mL')],
        ['Protocole 2 (pycnomètre)', NB('moyenne 0,932 g/mL ; écart-type des 10 mesures 0,002 g/mL')],
      ],
      question: 'Comment qualifier chaque protocole ?',
    }),
    q: 'Comment qualifier chaque protocole ?',
    options: [
      V('le protocole 1 est juste mais peu fidèle ; le protocole 2 est fidèle mais pas juste', 'Protocole 1 : moyenne très proche de la référence (juste), mais mesures très dispersées (peu fidèle). Protocole 2 : mesures très groupées (fidèle), mais centrées loin de la référence (pas juste).'),
      F('le protocole 2 est meilleur sur les deux plans, car ses mesures sont les moins dispersées', 'Une faible dispersion décrit la fidélité, pas la justesse : la moyenne du protocole 2 reste loin de la référence.'),
      F('le protocole 1 est juste, donc aussi fidèle', 'Une moyenne proche de la référence n’empêche pas des mesures très dispersées : la fidélité se lit sur l’écart-type, pas sur la moyenne.'),
      F('le protocole 1 est fidèle mais pas juste ; le protocole 2 est juste mais peu fidèle', 'C’est l’inverse : la fidélité se lit sur la dispersion (écart-type), la justesse sur l’écart entre la moyenne et la référence.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('justesse : moyenne proche de la référence ; fidélité : faible dispersion', 'Deux questions différentes : la moyenne est-elle proche de la référence (justesse) ? les mesures se ressemblent-elles entre elles (fidélité) ?'),
      F('même chose : la dispersion', 'La dispersion ne dit rien sur la position de la moyenne par rapport à la référence.'),
      F('la fidélité compare la moyenne à la référence ; la justesse décrit la dispersion des mesures', 'C’est l’inverse : la justesse concerne l’écart à la référence, la fidélité la dispersion.'),
    ] } },

  // TSTL · Mesure : « Identifier le matériel adapté à la précision attendue. »
  // Erreur visée : choisir le matériel d'après sa capacité ou sa commodité, sans comparer sa tolérance à la précision demandée.
  { id: 'aud-ana-materiel-precision', domaine: 'Mesure et incertitudes', titre: 'Prélever 10,0 mL à 1 % près : quel matériel ?',
    ...presenter({
      contexte: NB('On veut prélever 10,0 mL d’une solution avec une tolérance d’au plus 1 % de ce volume, soit 0,1 mL. Trois instruments du laboratoire sont proposés, avec la tolérance donnée par leur fabricant.'),
      liste: [
        ['Pipette jaugée de 10,0 mL', NB('tolérance ± 0,02 mL')],
        ['Éprouvette graduée de 25 mL', NB('tolérance ± 0,25 mL')],
        ['Bécher gradué de 50 mL', NB('tolérance ± 2,5 mL')],
      ],
      question: 'Quel instrument convient ?',
    }),
    q: 'Quel instrument convient ?',
    options: [
      V('la pipette jaugée de 10,0 mL', 'Seule la pipette (± 0,02 mL) respecte la tolérance de 0,1 mL demandée.'),
      F('l’éprouvette de 25 mL', 'Son rôle est de mesurer un volume, mais sa tolérance de ± 0,25 mL dépasse les 0,1 mL demandés.'),
      F('le bécher gradué, le plus pratique pour verser', 'Le bécher est le moins précis des trois : ± 2,5 mL, soit 25 % du volume voulu.'),
      F('les trois conviennent, la tolérance importe peu pour 10 mL', 'Les tolérances sont très différentes : seule l’une d’elles est inférieure à 0,1 mL.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on compare chaque tolérance à celle demandée', 'Le bon matériel est celui dont la tolérance est inférieure ou égale à la précision attendue.'),
      F('le plus gros est le plus précis', 'La précision dépend du type d’instrument et de sa fabrication, pas de sa taille : le bécher est le plus grand et le moins précis.'),
      F('un instrument gradué est plus précis qu’un instrument jaugé', 'C’est l’inverse : une verrerie jaugée (un seul trait) est plus précise qu’une verrerie graduée.'),
    ] } },
  // TSTL · Régulation : « Mesurer les critères de performance en boucle fermée [...] : l’écart statique, le temps de réponse à 5 % et la valeur du premier dépassement. »
  // Erreur visée : lire les trois critères sur un relevé en confondant maximum et valeur finale, première entrée dans la bande et entrée définitive, dépassement rapporté à la consigne ou à la variation totale.
  { id: 'aud-ana-lire-criteres', domaine: 'Régulation', titre: 'Lire les trois critères sur un relevé après un échelon de consigne',
    ...presenter({
      contexte: NB('Un four est régulé en proportionnel. À t = 0, la consigne passe de 40 °C à 50 °C. On relève la température, qui se stabilise ensuite. Conventions : écart statique = consigne − valeur stabilisée ; temps de réponse à 5 % = instant après lequel la mesure reste dans ± 5 % de la variation totale (variation totale = valeur stabilisée − valeur initiale) autour de la valeur stabilisée ; premier dépassement = (maximum − valeur stabilisée) en % de la variation totale.'),
      liste: [
        ['t (min)', '0 ; 1 ; 2 ; 3 ; 4 ; 5 ; 6 ; 7 ; 8 ; 10 ; 15'],
        ['T (°C)', '40,0 ; 45,5 ; 49,0 ; 50,1 ; 50,2 ; 49,9 ; 49,7 ; 49,3 ; 49,1 ; 49,0 ; 49,0'],
      ],
      question: 'Quelles valeurs lit-on pour les trois critères ?',
    }),
    q: 'Quelles valeurs lit-on pour les trois critères ?',
    options: [
      V('écart statique 1,0 K ; t5 % = 7 min ; premier dépassement 13 %', 'La valeur stabilisée est 49,0 °C : écart statique 50 − 49 = 1,0 K. Bande à ± 5 % de 9,0 °C, soit 48,55 à 49,45 °C : la mesure y reste à partir de 7 min. Dépassement : (50,2 − 49,0) / 9,0 ≈ 13 %.'),
      F('écart statique 1,0 K ; t5 % = 2 min ; premier dépassement 13 %', 'À 2 min la mesure entre dans la bande, puis en ressort (50,1 °C, 50,2 °C, 49,7 °C). Le temps de réponse est l’instant après lequel elle y reste : 7 min.'),
      F('écart statique 1,0 K ; t5 % = 7 min ; premier dépassement 2,4 %', 'Le dépassement de 1,2 °C est ici rapporté à la consigne (50 °C). Il se rapporte à la variation totale (9,0 °C) : environ 13 %.'),
      F('écart statique 0,2 K ; t5 % = 7 min ; premier dépassement 13 %', 'Ici l’écart est calculé avec le maximum (50,2 °C) : c’est le dépassement. L’écart statique se calcule avec la valeur stabilisée : 49,0 °C, donc 1,0 K.'),
    ],
    justification: { q: 'Quelle valeur sert de référence pour ces lectures ?', options: [
      V('la valeur stabilisée, pour les trois critères', 'La bande à ± 5 %, le dépassement et l’écart statique se lisent par rapport à la valeur atteinte en régime permanent, pas par rapport au maximum.'),
      F('le maximum atteint par la courbe, car c’est la valeur la plus visible sur le relevé', 'Le maximum sert seulement à mesurer le dépassement. Les deux autres critères partent de la valeur stabilisée.'),
      F('la consigne, car c’est elle que le régulateur cherche à atteindre dans tous les cas', 'En régulation proportionnelle la mesure ne rejoint pas la consigne : l’écart statique est justement l’écart qui subsiste.'),
    ] } },
];
