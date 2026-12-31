// Exercices ANA (prévoir sans calculer, choisir la relation) et VAL (« ça paraît plausible ? ») créés pour combler les trous de six chapitres de TSTL (SPCL) :
// régulation, contrôle des systèmes, transferts thermiques, évaporation et cristallisation, distillation, « Des ondes pour observer » (résolution).
// Branchés dans AtelierAnalyserBanque.js (PREVOIR, RELATIONS) et AtelierValiderBanque.js (PLAUSIBLES). Chaque exercice vise UNE capacité exigible du programme de TSTL
// (voir src/sousThemes.tstl-b.js) ; les nombres sont recalculés par src/simulations/tstlBExos.test.mjs.

import { presenter } from './presenter.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = (o) => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────────────────────── ANA : prévoir sans calculer ─────────────────────────────
export const TSTLB_ANA = [
  // ── Régulation ──
  { id: 'reg-prev-grandeurs', domaine: 'Régulation', titre: 'Réglée, réglante, perturbatrice',
    ...presenter({ contexte: 'Un échangeur chauffe de l’eau avec de la vapeur. Un régulateur commande la vanne de vapeur pour maintenir la température de sortie de l’eau à 60 °C. Le débit d’eau à chauffer augmente brusquement, selon les besoins de l’atelier.', liste: [['Capteur', 'sonde à la sortie de l’eau'], ['Actionneur', 'vanne motorisée sur la vapeur']] }),
    q: 'Juste après cette augmentation, avant toute correction du régulateur, la température de sortie…', options: [
      V('diminue', 'La même puissance de vapeur doit chauffer davantage d’eau : la température de sortie baisse.'),
      F('augmente', 'Plus d’eau à chauffer avec la même puissance fait baisser la température, pas monter.'),
      F('reste égale à 60 °C', 'Le régulateur ne réagit qu’après avoir mesuré l’écart : avant sa correction, la température baisse.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Le débit d’eau est une perturbation : il écarte la grandeur réglée (la température) de sa consigne', 'Le régulateur agit sur la grandeur réglante, le débit de vapeur ; il ne commande pas le débit d’eau.'),
      F('Le débit d’eau est la grandeur réglante : le régulateur vient de le modifier', 'Le régulateur agit sur la vanne de vapeur, pas sur le débit d’eau, imposé par l’atelier.'),
      F('Le débit de vapeur est la grandeur réglée, que le régulateur cherche à maintenir', 'On maintient la température de sortie, qui est la grandeur réglée ; le débit de vapeur est la grandeur réglante.'),
    ] } },
  { id: 'reg-prev-boucle-capteur', domaine: 'Régulation', titre: 'Un capteur qui se dérègle',
    ...presenter({ contexte: 'La boucle du schéma régule la température d’un four. Le régulateur comporte une action intégrale : en régime permanent, il annule l’écart entre la consigne et la mesure. L’élément E se dérègle : il indique toujours 2 °C de moins que la température réelle du four. La consigne est de 80 °C et la boucle reste stable.', schema: { type: 'boucleRegul' } }),
    q: 'En régime permanent, la température réelle du four est…', options: [
      V('82 °C', 'La boucle ne connaît que la mesure : elle ajuste la puissance jusqu’à ce que la mesure vaille 80 °C. Comme le capteur indique 2 °C de moins que la réalité, le four est à 82 °C.'),
      F('80 °C', 'Ce serait vrai si le capteur était juste. Ici l’écart annulé par le régulateur est « consigne − mesure », et la mesure est fausse de 2 °C.'),
      F('78 °C', 'Sens de l’erreur inversé : le capteur indique moins que la réalité, donc le four est plus chaud que la mesure, pas plus froid.'),
      F('instable, sans valeur fixe', 'Un capteur décalé d’une valeur constante ne rend pas la boucle instable : il déplace seulement la valeur d’équilibre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('La boucle annule l’écart « consigne − mesure » : elle ne voit que la mesure, la température réelle est donc décalée', 'La température réelle vaut la mesure (80 °C) augmentée du décalage : 82 °C.'),
      F('L’action intégrale corrige aussi l’erreur du capteur de température : la température réelle égale alors exactement la consigne', 'Le régulateur ne connaît que la mesure : il ne peut pas détecter un capteur faux.'),
      F('Un capteur décalé rend la boucle instable', 'Un décalage constant déplace l’équilibre sans rendre la boucle instable.'),
    ] } },
  { id: 'reg-prev-point-fonct', domaine: 'Régulation', titre: 'Le point de fonctionnement se déplace',
    ...presenter({ contexte: 'Un four est régulé par un régulateur proportionnel seul : Y = K_p × (consigne − θ). Sa caractéristique statique est θ = θ_ext + 1,0 K·%⁻¹ × Y (Y en %).', liste: [['Consigne', '80 °C'], ['Gain du régulateur', 'K_p = 10 %·K⁻¹'], ['Température du local', 'passe de 20 °C à 0 °C']], suite: 'Le régime permanent est atteint (boucle stable), avant et après cette baisse.' }),
    q: 'La commande Y et l’écart statique (consigne − θ) ont…', options: [
      V('augmenté tous les deux', 'Avant : θ = 20 + Y et Y = 10 × (80 − θ) donnent Y ≈ 54,5 % et θ ≈ 74,5 °C, soit un écart d’environ 5,5 K. Après : θ = Y et Y = 10 × (80 − θ) donnent Y ≈ 72,7 % et θ ≈ 72,7 °C, soit un écart d’environ 7,3 K. Le four perd plus de chaleur, il faut plus de commande, et avec un régulateur P il n’y en a pas sans un écart plus grand.'),
      F('ne pas changé du tout', 'Ce serait le cas avec une action intégrale. Avec un régulateur proportionnel seul, la perturbation (le froid) déplace la caractéristique du four et donc le point de fonctionnement.'),
      F('augmenté pour Y, pas pour l’écart', 'Avec un régulateur P, Y = K_p × écart et K_p est fixé : si Y augmente (ici de 54,5 % à 72,7 %), l’écart augmente dans la même proportion.'),
      F('inchangé pour Y, accru pour l’écart', 'Y et l’écart sont proportionnels (Y = K_p × écart) : l’un ne peut pas rester fixe pendant que l’autre varie. Ici les deux augmentent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Le local plus froid fait perdre plus de chaleur : il faut plus de commande, donc, en P seul, davantage d’écart', 'Y = K_p × écart : la commande ne peut augmenter que si l’écart augmente.'),
      F('Le régulateur compense entièrement la perturbation en régime permanent : le point de fonctionnement ne bouge pas', 'Seule une action intégrale annule l’effet d’une perturbation constante.'),
      F('La commande augmente, mais l’écart reste le même', 'Y et l’écart sont proportionnels : l’un ne change pas sans l’autre.'),
    ] } },
  { id: 'reg-prev-tor-continue', domaine: 'Régulation', titre: 'Tout ou rien ou régulation continue ?',
    ...presenter({ contexte: 'Un même four est régulé d’abord par un thermostat tout ou rien (deux seuils de part et d’autre de 80 °C), puis par un régulateur PI correctement réglé (boucle stable). Les perturbations sont constantes ; on regarde l’enregistrement de la température une fois le régime établi.' }),
    q: 'On observe, sur l’enregistrement…', options: [
      V('des oscillations permanentes avec le TOR, une valeur constante avec le PI', 'Un régulateur TOR commute la puissance entre deux valeurs : la température monte jusqu’au seuil haut, puis redescend jusqu’au seuil bas, et ainsi de suite. Un PI bien réglé ajuste la puissance de façon continue et la température se fixe, sans écart.'),
      F('une valeur constante avec le TOR, des oscillations permanentes avec le PI', 'C’est l’inverse : le TOR provoque une oscillation entre ses deux seuils, alors qu’un PI bien réglé stabilise la température.'),
      F('des oscillations permanentes, de même amplitude, avec les deux régulateurs', 'Un PI correctement réglé ne fait pas osciller la température en régime établi : il ajuste la commande en continu.'),
      F('une valeur constante, exactement égale à la consigne, avec les deux régulateurs', 'Un TOR ne peut pas maintenir une valeur fixe : sa commande ne prend que deux valeurs, et la température passe d’un seuil à l’autre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Le TOR n’a que deux valeurs de commande : la température oscille entre deux seuils ; le PI ajuste sa commande', 'Un PI bien réglé fixe la température en régime établi.'),
      F('Un PI corrige sans cesse la commande : il fait toujours osciller la température autour de la consigne', 'Un PI correctement réglé se stabilise : l’oscillation permanente est propre au TOR.'),
      F('Les deux régulateurs maintiennent exactement la consigne, quelle que soit la perturbation', 'Le TOR ne peut pas maintenir une valeur fixe : sa commande ne prend que deux valeurs.'),
    ] } },
  { id: 'reg-prev-criteres', domaine: 'Régulation', titre: 'Précision, rapidité, stabilité : lequel se dégrade ?',
    ...presenter({ contexte: 'Un four régulé en proportionnel reçoit un échelon de consigne de 50 °C à 60 °C. On augmente le gain : on passe du réglage 1 au réglage 2.', liste: [['Réglage 1 (gain faible)', 'écart statique 1,8 K ; t₅ % = 40 s ; maximum 58,2 °C'], ['Réglage 2 (gain élevé)', 'écart statique 0,3 K ; t₅ % = 25 s ; maximum 60,9 °C']] }),
    q: 'En passant du réglage 1 au réglage 2, quel critère se dégrade ?', options: [
      V('la stabilité : un dépassement apparaît', 'Avec le réglage 1, la mesure monte jusqu’à 58,2 °C sans dépasser sa valeur finale. Avec le réglage 2, elle atteint 60,9 °C avant de redescendre vers 59,7 °C : un dépassement de 1,2 K apparaît, la boucle est moins stable. La précision (1,8 K puis 0,3 K) et la rapidité (40 s puis 25 s) sont meilleures.'),
      F('la précision : l’écart statique augmente', 'C’est l’inverse : l’écart statique passe de 1,8 K à 0,3 K, la boucle est plus précise.'),
      F('la rapidité : le temps de réponse à 5 % augmente', 'Le temps de réponse à 5 % passe de 40 s à 25 s : la boucle est plus rapide.'),
      F('aucun critère ne se dégrade, tout s’améliore', 'La précision et la rapidité s’améliorent, mais un gain élevé a un prix : la mesure dépasse maintenant sa valeur finale (60,9 °C), ce qui dégrade la stabilité.'),
    ],
    justification: { q: 'Quel indice du relevé le montre ?', options: [
      V('La valeur maximale (60,9 °C) dépasse la valeur finale', 'Un dépassement de la valeur finale est le signe d’une stabilité réduite.'),
      F('L’écart statique est plus faible (0,3 K)', 'Un écart plus faible est une amélioration de la précision, pas une dégradation.'),
      F('Le temps de réponse est plus court (25 s)', 'Un temps plus court est une amélioration de la rapidité, pas une dégradation.'),
    ] } },
  { id: 'reg-prev-pi-ecart', domaine: 'Régulation', titre: 'Ajouter une action intégrale',
    ...presenter({ contexte: 'Un four régulé par un régulateur proportionnel seul garde, en régime permanent, un écart statique de 2,0 K sous la consigne. On ajoute au régulateur une action intégrale (régulateur PI), sans changer le gain proportionnel. Les perturbations restent constantes et la boucle reste stable.' }),
    q: 'En régime permanent, avec le régulateur PI, l’écart statique est…', options: [
      V('nul', 'Le terme intégral continue de modifier la commande tant que l’écart n’est pas nul. En régime permanent, la commande est constante : l’écart est donc nul (si la commande n’est pas saturée).'),
      F('inférieur à 2,0 K mais non nul', 'L’action intégrale ne réduit pas l’écart « un peu » : elle l’annule, car elle agit tant qu’il en reste.'),
      F('égal à 2,0 K, comme avec le régulateur P', 'Avec le P seul, la commande est proportionnelle à l’écart, donc non nulle seulement s’il reste un écart. L’intégrale fournit cette commande sans écart.'),
      F('supérieur à 2,0 K, à cause du retard introduit', 'L’action intégrale ralentit la réponse et peut diminuer la stabilité, mais elle ne dégrade pas la précision en régime permanent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Tant que l’écart n’est pas nul, le terme intégral modifie la commande : en régime permanent, l’écart est nul', 'La commande est constante en régime permanent : l’écart ne peut être que nul.'),
      F('L’action intégrale réduit l’écart sans jamais l’annuler complètement, même en régime permanent', 'Elle agit tant qu’il reste un écart : elle l’annule.'),
      F('Le gain proportionnel n’a pas changé : l’écart ne peut donc pas changer non plus', 'L’action intégrale ajoute un effet que le P seul n’a pas : l’écart change.'),
    ] } },

  // ── Contrôle des systèmes ──
  { id: 'ctl-prev-necessite-incubateur', domaine: 'Contrôle des systèmes', titre: 'Pourquoi réguler un incubateur ?',
    ...presenter({ contexte: 'Un incubateur doit maintenir des cultures à 37,0 °C ± 0,5 °C. Sans régulation (chauffage à puissance fixe), un essai donne les relevés ci-dessous. Le local passe ensuite de 24 °C à 30 °C.', liste: [['Local à 18 °C', 'incubateur à 34 °C'], ['Local à 24 °C', 'incubateur à 40 °C']] }),
    q: 'Sans régulation, la température de l’incubateur passe à…', options: [
      V('environ 46 °C', 'Le local gagne 6 °C et l’incubateur aussi, comme les relevés le montrent (+ 6 °C pour 6 °C de local).'),
      F('environ 40 °C, comme avant', 'Les relevés montrent que la température de l’incubateur suit celle du local.'),
      F('environ 43 °C', 'Les relevés donnent 6 °C d’écart pour 6 °C de local, et non 3 °C.'),
      F('environ 37 °C, la température voulue', 'Rien ne ramène la température à 37 °C sans régulation : la puissance reste fixe.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('La température de l’incubateur suit celle du local : la tolérance de ± 0,5 °C n’est pas tenue', 'Une boucle de régulation mesure la température et ajuste la puissance pour compenser ces variations.'),
      F('Le chauffage à puissance fixe impose la température de l’enceinte : le local n’intervient pas du tout', 'Les relevés montrent le contraire : 34 °C avec un local à 18 °C, 40 °C avec un local à 24 °C.'),
      F('Une résistance plus puissante suffirait à garder 37 °C', 'Plus de puissance relèverait toutes les températures, mais l’incubateur suivrait encore celle du local.'),
    ] } },
  { id: 'ctl-prev-necessite-reacteur', domaine: 'Contrôle des systèmes', titre: 'Pourquoi automatiser le refroidissement d’un réacteur ?',
    ...presenter({ contexte: 'Dans un réacteur, une réaction exothermique fait monter la température de 15 °C en 5 minutes si le refroidissement n’est pas ajusté. Au-delà de 80 °C, une réaction parasite dangereuse s’amorce. Un opérateur règle à la main le débit d’eau de refroidissement, toutes les 30 minutes.', liste: [['Température à son passage', '65 °C']] }),
    q: 'Si le refroidissement devient insuffisant juste après son passage, la température atteint 80 °C en…', options: [
      V('environ 5 minutes, avant le passage', 'Il reste 15 °C à gagner, et la température monte de 15 °C en 5 minutes.'),
      F('environ 30 minutes, au passage suivant', 'La température monte de 15 °C en 5 minutes : la limite est atteinte bien plus tôt.'),
      F('environ 15 minutes', 'Ce serait une montée de 5 °C en 5 minutes, et non 15 °C.'),
      F('plus de 30 minutes, car l’opérateur surveille', 'L’opérateur ne passe que toutes les 30 minutes : entre-temps, rien n’agit.'),
    ],
    justification: { q: 'Pourquoi un contrôle automatique est-il justifié ?', options: [
      V('Il mesure et corrige en quelques secondes, bien avant la fin des 5 minutes', 'Un contrôle manuel toutes les 30 minutes peut laisser passer la limite de 80 °C.'),
      F('Il supprime le besoin d’eau de refroidissement pendant toute la durée de la réaction', 'Le refroidissement reste indispensable : le contrôle ajuste le débit, il ne le supprime pas.'),
      F('Il diminue l’énergie libérée par la réaction exothermique', 'La régulation n’agit que sur l’évacuation de la chaleur, pas sur l’énergie dégagée.'),
    ] } },
  { id: 'ctl-prev-sources-champ', domaine: 'Contrôle des systèmes', titre: 'Qui crée un champ magnétique ?',
    ...presenter({ contexte: 'Une boussole est placée à 2 cm d’un fil de cuivre parcouru par un courant continu de 2 A : son aiguille est déviée. On ouvre l’interrupteur : le courant passe de 2 A à 0.' }),
    q: 'Une fois le courant coupé, l’aiguille de la boussole…', options: [
      V('revient vers le nord, guidée par la Terre', 'Sans courant, le fil ne crée plus de champ : il ne reste que le champ de la Terre.'),
      F('reste déviée, car le fil est devenu un aimant', 'Le cuivre n’est pas un matériau qui s’aimante : il ne garde aucun champ.'),
      F('ne s’oriente plus, car il n’y a plus de champ', 'La Terre crée un champ magnétique en permanence : l’aiguille s’y oriente.'),
      F('tourne d’un demi-tour', 'Rien ne justifie un demi-tour : l’aiguille retourne vers le nord.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('C’est le courant qui créait le champ : sans lui, il ne reste que celui de la Terre', 'Un courant électrique crée un champ magnétique autour du fil (expérience d’Œrsted).'),
      F('Le cuivre garde le champ magnétique après le passage du courant', 'Le cuivre n’est pas ferromagnétique : il ne mémorise rien.'),
      F('L’aiguille ne s’oriente que grâce à un courant électrique dans la bobine, pas à la Terre', 'Un aimant ou la Terre suffisent à orienter l’aiguille.'),
    ] } },
  { id: 'ctl-prev-pas-principe', domaine: 'Contrôle des systèmes', titre: 'Principe du moteur pas à pas',
    ...presenter({ contexte: 'Un moteur pas à pas simplifié a un rotor en aimant permanent, entouré de quatre bobines fixes à 90° les unes des autres. Une seule bobine est alimentée à la fois, et crée un champ dirigé vers le centre. On passe de la bobine 1 à la bobine 2 (voisine, à 90°).' }),
    q: 'Le rotor…', options: [
      V('tourne d’un quart de tour', 'Le rotor s’aligne sur le champ de la bobine alimentée, qui a tourné de 90°.'),
      F('reste immobile, les deux bobines étant identiques', 'Les bobines sont identiques, mais leurs champs n’ont pas la même direction : le rotor suit le changement.'),
      F('tourne d’un demi-tour', 'Ce serait le cas en passant à la bobine opposée (à 180°), pas à la voisine.'),
      F('tourne d’un huitième de tour', 'Un huitième de tour exigerait un champ à 45° : ici les bobines sont à 90°.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('L’aimant du rotor s’oriente sur le champ présent : changer de bobine fait tourner ce champ', 'Chaque changement de bobine correspond à un pas.'),
      F('Les bobines tournent autour du rotor et l’entraînent dans leur mouvement', 'Les bobines sont fixes (stator) : seul le rotor tourne.'),
      F('Le courant passe de la bobine 1 à la bobine 2 en traversant le rotor aimanté', 'Aucun courant ne passe par le rotor, qui est un aimant : le champ agit à distance.'),
    ] } },
  // ── Transferts thermiques et machines thermiques ──
  { id: 'therm-prev-modes', domaine: 'Transferts thermiques', titre: 'Un thermos : quels transferts reste-t-il ?',
    ...presenter({ schema: { type: 'thermos' }, contexte: 'Un thermos est formé de deux parois de verre séparées par du vide. Les faces des parois tournées vers le vide sont recouvertes d’une couche d’argent qui réfléchit le rayonnement infrarouge.' }),
    q: 'On passe de l’air au vide entre les deux parois : quels transferts disparaissent ?', options: [
      V('la conduction et la convection, pas le rayonnement', 'La conduction et la convection ont besoin d’une matière pour transporter la chaleur. Le rayonnement, lui, se propage dans le vide : c’est pourquoi on réfléchit le rayonnement avec une couche d’argent.'),
      F('la conduction, la convection et le rayonnement', 'Le rayonnement traverse le vide (c’est ainsi que la chaleur du Soleil nous parvient) : le vide seul ne le supprime pas.'),
      F('seulement le rayonnement, grâce à la couche d’argent', 'Le vide supprime justement la conduction et la convection ; l’argent ne fait que réduire le rayonnement, sans le supprimer.'),
      F('seulement la convection, la conduction restant possible', 'Sans matière entre les parois, la conduction est supprimée aussi : elle ne subsiste que par le goulot de verre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la conduction et la convection ont besoin de matière, le rayonnement non', 'Le vide supprime le support matériel : seul le rayonnement subsiste, d’où la couche d’argent qui le réfléchit.'),
      F('le vide arrête toute forme de chaleur, y compris le rayonnement', 'Le rayonnement traverse le vide : c’est ainsi que la chaleur du Soleil nous parvient.'),
      F('la conduction n’a pas besoin de matière : elle se propage aussi dans le vide', 'La conduction se fait de proche en proche dans la matière : sans matière, pas de conduction.'),
    ] } },
  { id: 'therm-prev-contre-courant', domaine: 'Transferts thermiques', titre: 'Co-courant ou contre-courant ?',
    ...presenter({ schema: { type: 'montagesEchangeur' }, contexte: 'Dans un échangeur tubulaire, de l’eau chaude (qui entre à 80 °C) cède de la chaleur à de l’eau froide (qui entre à 15 °C). Les deux fluides ont même capacité thermique, l’échangeur est long et les pertes sont négligées.' }),
    q: 'Pour que l’eau froide puisse sortir plus chaude que l’eau chaude, il faut…', options: [
      V('un montage à contre-courant, avec un échangeur assez long', 'À contre-courant, l’eau froide qui sort rencontre l’eau chaude qui entre : elle peut se réchauffer jusqu’à une température proche de 80 °C, supérieure à celle de l’eau chaude à la sortie. Le second principe n’est pas violé : en chaque point, le fluide chaud est plus chaud que le fluide froid voisin.'),
      F('un montage à co-courant, avec un échangeur plus long', 'À co-courant, les deux fluides se rapprochent d’une température commune, que l’eau froide n’atteint jamais en la dépassant : sa sortie reste inférieure ou égale à celle de l’eau chaude, même avec un échangeur très long.'),
      F('un débit d’eau froide plus faible, quel que soit le montage', 'Le débit change les températures atteintes, mais à co-courant l’eau froide ne peut jamais sortir plus chaude que l’eau chaude, quels que soient les débits.'),
      F('rien : le second principe l’interdit dans tous les montages', 'Le second principe interdit un transfert spontané du froid vers le chaud en un point donné, pas la comparaison des températures de sortie : à contre-courant, ce résultat est possible.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à contre-courant, l’eau froide sort au contact de l’entrée chaude, la plus chaude : elle peut dépasser la sortie chaude', 'En chaque point, le fluide chaud reste plus chaud que le fluide froid voisin : le second principe est respecté.'),
      F('à co-courant, un échangeur assez long finit par inverser l’ordre des températures de sortie', 'À co-courant, les deux fluides tendent vers une même température sans la dépasser.'),
      F('c’est impossible dans tout échangeur : cela violerait le second principe de la thermodynamique', 'Le second principe porte sur le transfert en chaque point, pas sur la comparaison des températures de sortie.'),
    ] } },
  { id: 'therm-prev-cop-temperature', domaine: 'Machines thermiques', titre: 'Une pompe à chaleur par grand froid',
    ...presenter({ contexte: 'Une pompe à chaleur air–eau chauffe une maison avec une eau de chauffage à 35 °C. Elle prélève de la chaleur à l’air extérieur. En hiver, la température de l’air extérieur passe de 7 °C à −5 °C ; le circuit de chauffage reste à 35 °C.' }),
    q: 'Le coefficient de performance (COP) de la pompe à chaleur devient…', options: [
      V('plus faible : l’écart entre les deux sources augmente', 'Plus l’air extérieur est froid, plus la machine doit « remonter » la chaleur sur un grand écart de température : le compresseur consomme davantage pour une même chaleur fournie, donc le COP diminue. C’est une limite d’utilisation des pompes à chaleur.'),
      F('plus grand : l’air plus froid contient davantage de chaleur', 'Un air plus froid contient moins de chaleur prélevable, et surtout l’écart de température à franchir augmente : le COP diminue.'),
      F('inchangé : il ne dépend que de la qualité du compresseur', 'Le COP dépend aussi des températures des deux sources : à machine identique, il baisse quand l’écart entre elles grandit.'),
      F('nul : en dessous de 0 °C, plus aucune chaleur n’est prélevée', 'La machine fonctionne encore avec de l’air à −5 °C, mais son COP est plus faible ; il ne devient pas nul.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’écart entre les sources augmente : le compresseur fournit plus de travail pour la même chaleur utile', 'COP = frac(chaleur fournie|travail) : le travail augmente, le COP diminue.'),
      F('un air plus froid contient plus de chaleur à prélever pour le même travail', 'Un air plus froid contient moins de chaleur prélevable, et l’écart à franchir augmente.'),
      F('le COP ne dépend que de la qualité du compresseur, pas des températures de la source froide et de la source chaude', 'Il dépend aussi des températures des deux sources : à machine identique, il baisse quand l’écart augmente.'),
    ] } },

  // ── Évaporation et cristallisation ──
  { id: 'crist-prev-evaporation', domaine: 'Évaporation et cristallisation', titre: 'Concentrer un jus par évaporation',
    ...presenter({ contexte: 'Un jus sucré, non saturé, contient 10 % de sucre en masse. On le concentre dans un évaporateur en éliminant la moitié de sa masse sous forme de vapeur d’eau. Le sucre ne s’évapore pas et aucun cristal n’apparaît.' }),
    q: 'La fraction massique en sucre du jus concentré est…', options: [
      V('20 %', 'Pour 100 kg de jus, il y a 10 kg de sucre. Après évaporation de 50 kg, il reste 50 kg de jus et toujours 10 kg de sucre : frac(10|50) = 20 %.'),
      F('15 %', 'La fraction ne s’additionne pas : on ne peut pas ajouter 5 % à 10 %. Il faut diviser la masse de sucre (inchangée, 10 kg) par la nouvelle masse totale (50 kg).'),
      F('10 %', 'La fraction massique ne changerait pas si l’on retirait du jus entier ; ici on retire seulement de l’eau, donc le sucre se concentre.'),
      F('5 %', 'Ce serait le résultat d’une dilution (masse totale doublée), pas d’une évaporation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le sucre ne s’évapore pas : sa masse reste de 10 kg alors que la masse de jus est divisée par 2', 'La fraction massique est la masse de sucre rapportée à la masse totale : 10 kg pour 50 kg, soit 20 %.'),
      F('on retire la moitié de la masse, donc la teneur en sucre augmente de la moitié de 10 %, soit 15 %', 'Une fraction massique n’est pas une grandeur qu’on additionne : c’est le rapport 10 kg de sucre pour 50 kg de jus.'),
      F('seule de l’eau part, donc la teneur en sucre ne change pas', 'La masse de sucre est inchangée, mais la masse totale diminue : le sucre représente une plus grande part du jus.'),
    ] } },
  // ── Distillation ──
  { id: 'dist-prev-diag-premiere-bulle', domaine: 'Distillation', titre: 'Composition de la première bulle de vapeur',
    ...presenter({ contexte: 'Le diagramme isobare ci-dessous décrit l’équilibre liquide–vapeur de deux liquides miscibles (axe horizontal : fraction molaire du constituant le plus volatil). On chauffe lentement, à pression constante, un liquide de composition x₀ (verticale en pointillés), en partant du point P ; P, Q, R et S sont repérés sur le diagramme.', schema: { type: 'diagBinaire', x0: 0.3, points: true, apres: { ligne: true } } }),
    q: 'Quel point représente la composition de la première bulle de vapeur, au moment où le liquide commence à bouillir ?', options: [
      V('le point R', 'Le liquide commence à bouillir en Q, sur la courbe d’ébullition. La vapeur en équilibre se lit à la même température sur la courbe de rosée : c’est R, plus riche que le liquide en constituant volatil.'),
      F('le point Q', 'Q est le liquide qui commence à bouillir, pas la vapeur : la composition de la vapeur se lit sur la courbe de rosée.'),
      F('le point S', 'S est sur la courbe de rosée à la composition x₀ : c’est le point où la dernière goutte de liquide disparaît, à une température plus élevée que celle du début d’ébullition.'),
      F('le point P', 'P est le liquide avant chauffage, à une température inférieure à l’ébullition : il n’y a pas encore de vapeur.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à l’ébullition, la vapeur est plus riche en constituant volatil que le liquide : sa composition se lit sur la courbe de rosée', 'À une même température, la vapeur se lit sur la courbe de rosée (R), du côté du constituant volatil par rapport au liquide (Q).'),
      F('la première bulle a la même composition que le liquide dont elle sort, car rien n’a encore été séparé', 'Si c’était le cas, la distillation ne séparerait rien : la vapeur est enrichie en constituant volatil.'),
      F('la composition de la vapeur se lit sur la même courbe que celle du liquide, la courbe d’ébullition', 'Il y a deux courbes : la courbe d’ébullition pour le liquide, la courbe de rosée pour la vapeur.'),
    ] } },
  // ── Des ondes pour observer : résolution ──
  { id: 'obs-prev-resolution-lambda', schema: { type: 'microscope', lumiere: 'lumière bleue ou rouge' }, domaine: 'Microscope', titre: 'Résolution d’un microscope et couleur de la lumière',
    enonce: 'Le plus petit détail séparé par un microscope optique, limité par la diffraction, vaut d = 0,61 · frac(λ|ON), où ON est l’ouverture numérique de l’objectif. On observe le même échantillon avec le même objectif, d’abord en lumière rouge (λ = 650 nm), puis en lumière bleue (λ = 450 nm).',
    q: 'Avec la lumière bleue, le plus petit détail séparé est…', options: [
      F('plus grand : environ 1,4 fois celui de la lumière rouge', 'Rapport inversé : d est proportionnel à λ, donc plus petit quand λ diminue.'),
      F('identique : il ne dépend que de l’objectif', 'La résolution dépend aussi de la longueur d’onde, par la diffraction : d est proportionnel à λ.'),
      V('plus petit : environ 0,7 fois celui de la lumière rouge', 'd est proportionnel à λ : frac(450|650) ≈ 0,69. Une longueur d’onde plus courte donne une meilleure résolution (détails plus fins séparés).'),
      F('nul : en lumière bleue, tous les détails sont séparés', 'La diffraction impose toujours une limite : d reste de l’ordre de la demi-longueur d’onde divisée par l’ouverture numérique, jamais nul.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une longueur d’onde plus courte est plus diffractée : l’image est plus floue', 'Une longueur d’onde plus courte est moins diffractée : la tache de diffraction est plus petite.'),
      V('d est proportionnel à λ : une longueur d’onde plus courte donne un plus petit détail séparé', 'frac(450|650) ≈ 0,69 : environ 0,7 fois.'),
      F('la couleur de la lumière n’intervient que dans la luminosité, pas dans la résolution', 'La couleur fixe λ, qui intervient dans d = 0,61 · frac(λ|ON).'),
    ] } },
  { id: 'obs-prev-choix-objectif', domaine: 'Microscope', titre: 'Choisir un objectif d’après la fiche constructeur',
    ...presenter({ contexte: 'La fiche d’un microscope donne ses objectifs ci-dessous. On observe en lumière verte (λ = 550 nm) et on veut séparer deux détails distants de 0,55 µm. Le plus petit détail séparé vaut d = 0,61 · frac(λ|ON).', liste: [['Objectif ×10', 'ON = 0,25'], ['Objectif ×20', 'ON = 0,40'], ['Objectif ×40', 'ON = 0,65'], ['Objectif ×100 (immersion)', 'ON = 1,25']] }),
    q: 'Quel est l’objectif le moins grossissant qui convient ?', options: [
      F('l’objectif ×20', 'Avec ON = 0,40, d = frac(0,61 × 0,55|0,40) ≈ 0,84 µm : supérieur à 0,55 µm, les deux détails ne sont pas séparés.'),
      F('l’objectif ×10', 'Avec ON = 0,25, d ≈ 1,3 µm : très au-dessus de 0,55 µm.'),
      V('l’objectif ×40', 'Il faut d ≤ 0,55 µm. Comme λ = 0,55 µm, cela revient à frac(0,61|ON) ≤ 1, soit ON ≥ 0,61. Seuls les objectifs ×40 (0,65) et ×100 (1,25) conviennent : le moins grossissant est le ×40.'),
      F('l’objectif ×100', 'Il convient (d ≈ 0,27 µm), mais ce n’est pas le moins grossissant : le ×40 suffit déjà (d ≈ 0,52 µm).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('il suffit de prendre l’objectif au plus fort grossissement : il sépare toujours le mieux', 'On cherche le moins grossissant qui convient : plusieurs objectifs conviennent, mais le grossissement seul ne fixe pas la résolution.'),
      V('la résolution est fixée par l’ouverture numérique : il faut ON ≥ 0,61 et le ×40 est le premier à convenir', 'd diminue quand ON augmente : seuls les ON assez grands séparent 0,55 µm.'),
      F('d ne dépend pas de l’objectif, seulement de la lumière verte utilisée', 'd = 0,61 · frac(λ|ON) dépend de l’ouverture numérique de l’objectif.'),
    ] } },
  { id: 'obs-prev-lunette-diametre', domaine: 'Lunette astronomique', titre: 'Diamètre de l’objectif et résolution d’une lunette',
    enonce: 'Le plus petit angle séparable par une lunette, limité par la diffraction, vaut θ_min = frac(1,22 · λ|D), où D est le diamètre de l’objectif. Un astronome remplace l’objectif de sa lunette par un objectif de même longueur focale mais de diamètre deux fois plus grand, et observe à la même longueur d’onde.',
    q: 'Le plus petit angle séparable devient…', options: [
      F('deux fois plus grand : les détails sont moins bien séparés', 'Sens inversé : un objectif plus large diffracte moins la lumière, donc sépare de plus petits angles.'),
      F('quatre fois plus petit, car il dépend du carré de D, pas de D', 'La relation donnée est en 1/D, pas en 1/D² : le facteur est 2.'),
      V('deux fois plus petit : des détails plus fins sont séparés', 'θ_min est inversement proportionnel à D : si D double, θ_min est divisé par 2.'),
      F('inchangé : il ne dépend que de la longueur d’onde', 'D intervient aussi dans la relation : θ_min = frac(1,22 · λ|D).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('θ_min est inversement proportionnel à D : D double, θ_min est divisé par 2', 'Le même objectif plus large étale moins la lumière diffractée.'),
      F('un objectif plus large recueille plus de lumière : l’image est mieux séparée par sa seule luminosité', 'Plus de lumière rend l’image plus lumineuse, pas plus résolue : c’est la diffraction qui fixe θ_min.'),
      F('θ_min dépend de la longueur focale, qui n’a pas changé', 'La relation donnée ne fait intervenir ni la longueur focale ni le grossissement : seulement λ et D.'),
    ] } },
];

// ───────────────────────────── ANA : choisir la bonne relation ─────────────────────────────
export const TSTLB_REL = [
  { id: 'therm-rel-chaudiere', domaine: 'Transferts thermiques', titre: 'Débit de gaz d’une chaudière',
    enonce: 'Une chaudière au gaz doit transmettre 120 kW de puissance thermique à l’eau d’un circuit de chauffage. Son rendement est de 90 %. Le pouvoir calorifique inférieur (PCI) du gaz vaut 36 MJ·m⁻³. On cherche le débit volumique de gaz à brûler.',
    q: 'Quelle relation permet de répondre ?', options: [
      V('q_gaz = frac(P_utile|η × PCI)', 'La puissance utile est une fraction η de la puissance de combustion q_gaz × PCI : P_utile = η × q_gaz × PCI. Ici q_gaz = frac(120×10³|0,90 × 36×10⁶) ≈ 3,7×10⁻³ m³·s⁻¹, soit environ 13 m³·h⁻¹.'),
      F('q_gaz = frac(P_utile × (1 − η)|PCI)', 'Cette expression ne donnerait que la puissance perdue, convertie en débit de gaz, et non le débit nécessaire.'),
      F('q_gaz = frac(P_utile × η|PCI)', 'Multiplier par le rendement donne un débit trop faible : avec des pertes, il faut brûler plus de gaz que si le rendement était de 100 %, pas moins.'),
      F('q_gaz = frac(P_utile|PCI)', 'Juste seulement pour un rendement de 100 % : ici, 10 % de l’énergie du gaz est perdue, donc le débit est sous-estimé.'),
    ] },
  { id: 'therm-rel-dimensionner', domaine: 'Transferts thermiques', titre: 'Surface d’un échangeur à dimensionner',
    enonce: 'On veut dimensionner un échangeur eau–eau : il doit transférer une puissance thermique P de 80 kW. Le coefficient global d’échange U vaut 800 W·m⁻²·K⁻¹. L’écart de température moyen entre les deux fluides, calculé avec la formule fournie, est ΔT_ml = 25 K. On cherche la surface d’échange S.',
    q: 'Quelle relation permet de répondre ?', options: [
      V('S = frac(P|U × ΔT_ml)', 'La puissance échangée vaut P = U × S × ΔT_ml, d’où S = frac(P|U × ΔT_ml) = frac(80 000|800 × 25) = 4,0 m².'),
      F('S = P × U × ΔT_ml', 'Ce produit n’a pas la dimension d’une surface : S doit diminuer quand U ou ΔT_ml augmentent (échange plus efficace).'),
      F('S = U × ΔT_ml / P', 'C’est l’inverse de la bonne relation : cette expression donnerait une surface qui diminue quand la puissance à transférer augmente.'),
      F('S = frac(P|(U × (θ_ce − θ_fe)))', 'Ici θ_ce − θ_fe est l’écart entre les entrées des deux fluides. Ce n’est pas l’écart moyen ΔT_ml, seul à intervenir dans P = U × S × ΔT_ml.'),
    ] },
  { id: 'therm-ech-mesures', domaine: 'Transferts thermiques', titre: 'Protocole : quelles mesures sur un échangeur ?',
    enonce: 'Au laboratoire, de l’eau chaude cède de la chaleur à de l’eau froide dans un échangeur. On veut déterminer expérimentalement la puissance thermique reçue par l’eau froide.',
    q: 'Quelles mesures faut-il faire ?', options: [
      V('Le débit d’eau froide et ses températures d’entrée et de sortie', 'P = q_m × c × (θ_sortie − θ_entrée), avec c connu pour l’eau : trois mesures suffisent, en régime stationnaire.'),
      F('Les températures d’entrée des deux fluides et la surface d’échange', 'Les températures d’entrée ne disent pas de combien l’eau froide s’est échauffée.'),
      F('Le volume de l’échangeur et la température de sortie de l’eau froide', 'Le volume ne donne pas le débit, et il manque la température d’entrée.'),
      F('La température de la paroi et la durée de fonctionnement', 'Aucune de ces mesures ne donne la quantité d’eau chauffée ni son échauffement.'),
    ] },
  { id: 'dist-rel-fractions', domaine: 'Distillation', titre: 'Fraction molaire d’un mélange eau–éthanol',
    enonce: 'On mélange 100 g d’éthanol (M = 46 g·mol⁻¹) et 100 g d’eau (M = 18 g·mol⁻¹). On cherche la fraction molaire x de l’éthanol dans le mélange liquide.',
    q: 'Quelle relation permet de répondre ?', options: [
      V('x = frac(n_éthanol|n_éthanol + n_eau), avec n = frac(m|M)', 'La fraction molaire est la quantité de matière du constituant rapportée à la quantité totale : n_éthanol = frac(100|46) ≈ 2,2 mol ; n_eau = frac(100|18) ≈ 5,6 mol ; x ≈ 0,28.'),
      F('x = frac(m_éthanol|m_éthanol + m_eau), avec des masses en grammes', 'C’est la fraction massique (ici 0,50), pas la fraction molaire : elle ne tient pas compte des masses molaires, très différentes (46 et 18 g·mol⁻¹).'),
      F('x = frac(n_éthanol|n_eau)', 'C’est le rapport des quantités de matière de deux constituants (≈ 0,39), pas une fraction du total : une fraction vaut au plus 1.'),
      F('x = frac(M_éthanol|M_éthanol + M_eau)', 'Elle ne dépend que des masses molaires : elle donnerait la même valeur quelle que soit la composition du mélange.'),
    ] },
];

// ───────────────────────────── VAL : ça paraît plausible ? ─────────────────────────────
export const TSTLB_VAL = [
  // ── Régulation ──
  P({ id: 'reg-val-boucle-ouverte', domaine: 'Régulation', niveau: 2, titre: 'Un four sans régulation et une porte mal fermée', plausible: true,
    ...presenter({ contexte: 'Un four est chauffé à puissance constante, sans régulateur (boucle ouverte), en régime permanent.', liste: [['Puissance de chauffe', '1 200 W (fixe)'], ['Température du local', '20 °C'], ['Pertes par kelvin d’écart', '30 W·K⁻¹ porte fermée, 40 W·K⁻¹ porte mal fermée']], suite: 'Un élève annonce que le four, à 60 °C porte fermée, se stabilise à 50 °C porte mal fermée.' }),
    reperes: [['Boucle ouverte', 'la puissance de chauffe ne dépend pas de la température']],
    estimation: { q: 'Quand la porte est mal fermée, le four perd plus de chaleur à puissance de chauffe inchangée. Sa température de régime permanent…', aide: 'Pensez au bilan : la puissance de chauffe doit compenser les pertes. Les pertes par kelvin augmentent : que doit faire l’écart de température ?', conclusion: 'L’annonce (50 °C, au lieu de 60 °C) va dans le sens attendu : une perte plus forte fait baisser la température d’équilibre. Elle est plausible.', options: [
      F('reste identique, car la puissance de chauffe est la même qu’avant', 'La puissance de chauffe est la même, mais les pertes par kelvin augmentent : l’équilibre se déplace.'),
      V('diminue, car il faut un écart plus faible pour perdre autant de puissance', 'La puissance de chauffe est fixe : avec des pertes par kelvin plus grandes, l’équilibre est atteint pour un écart plus petit.'),
      F('augmente, car le four doit compenser la fuite', 'Sans régulateur, le four ne « compense » rien : la puissance de chauffe ne change pas.'),
    ] },
    ver: 'Porte fermée : 1 200 = 30 × (θ − 20) donne θ = 60 °C. Porte mal fermée : 1 200 = 40 × (θ − 20) donne θ = 50 °C. L’élève a raison : sans régulation, une perturbation (ici une fuite) déplace durablement la température. C’est ce qu’une boucle fermée sert à corriger.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Plausible : 1 200 = 40 × (θ − 20) donne 50 °C, sans correction', 'En boucle ouverte, la puissance reste à 1 200 W ; le four se stabilise là où les pertes la compensent.'),
      F('Pas plausible : le four doit revenir à 60 °C, sa température normale', 'Seule une boucle fermée (mesure, comparaison, correction) pourrait ramener la température à 60 °C. Ici la puissance de chauffe ne change pas.'),
      F('Pas plausible : des pertes plus fortes refroidissent le four jusqu’à 20 °C', 'Le chauffage de 1 200 W compense encore les pertes ; la température ne tombe pas à celle du local, elle se stabilise à 50 °C.'),
    ] }),
  P({ id: 'reg-val-point-fonct', domaine: 'Régulation', niveau: 2, titre: 'Le point de fonctionnement d’un four régulé en P', plausible: false,
    ...presenter({ contexte: 'Un four est régulé en proportionnel seul, en régime permanent.', liste: [['Consigne', '80 °C'], ['Régulateur P', 'Y = K_p × (consigne − θ), K_p = 10 %·K⁻¹'], ['Four (statique)', 'θ = 20 °C + 1,0 K·%⁻¹ × Y (Y en %)']], suite: 'Un élève lit sur la caractéristique du four qu’il faut Y = 60 % pour atteindre 80 °C, et en conclut que le point de fonctionnement est (80 °C ; 60 %).' }),
    reperes: [['Point de fonctionnement', 'point où θ et Y sont cohérents pour le four et pour le régulateur à la fois']],
    estimation: { q: 'Avec un régulateur P seul, la température de régime permanent est-elle exactement la consigne, ou légèrement en dessous ?', aide: 'Si θ valait exactement la consigne, quelle commande Y le régulateur P enverrait-il ?', conclusion: 'Un régulateur P seul laisse un écart statique non nul : la température annoncée (80 °C, égale à la consigne) n’est pas plausible.', options: [
      F('exactement la consigne, 80 °C', 'Si θ = 80 °C, l’écart est nul et le régulateur P envoie Y = 0 : le four refroidirait.'),
      V('légèrement en dessous de la consigne', 'Il faut un écart non nul pour que le régulateur P fournisse une commande : θ reste en dessous de 80 °C.'),
      F('au-dessus de la consigne, car la commande dépasse le nécessaire', 'Un régulateur P stable ne provoque pas de dépassement permanent : l’écart statique est de même signe que l’écart initial.'),
    ] },
    ver: 'Pour θ = 80 °C, le régulateur donne Y = 10 × (80 − 80) = 0 % et non 60 % : ce couple ne vérifie pas la loi du régulateur. Le point de fonctionnement est à l’intersection des deux caractéristiques : θ ≈ 74,5 °C et Y ≈ 54,5 %, avec un écart statique d’environ 5,5 K.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      V('Il a utilisé la caractéristique du four sans la loi du régulateur', 'Le point de fonctionnement doit vérifier les deux relations : la caractéristique du four et la loi du régulateur.'),
      F('Il a oublié de convertir les températures en kelvins avant de calculer', 'Un écart de température vaut la même chose en °C et en K : la conversion n’a aucun effet ici.'),
      F('Il a pris un gain K_p trop faible dans son calcul de la commande', 'Quel que soit K_p, un régulateur P donne Y = 0 lorsque θ est égale à la consigne : une commande de 60 % exige un écart non nul.'),
    ] }),
  P({ id: 'reg-val-pi-sature', domaine: 'Régulation', niveau: 3, titre: 'Un PI et une pompe trop petite', plausible: false,
    ...presenter({ contexte: 'Un réservoir est régulé en niveau par un régulateur PI (boucle stable en fonctionnement normal).', liste: [['Consigne de niveau', '2,00 m'], ['Débit maximal de la pompe', '60 m³·h⁻¹'], ['Soutirage', 'passe brusquement de 20 à 70 m³·h⁻¹, puis reste constant']], suite: 'Un élève affirme : « Le régulateur est un PI : après un temps assez long, le niveau sera revenu à 2,00 m. »' }),
    reperes: [['Pompe', 'débit de 0 (Y = 0 %) à 60 m³·h⁻¹ (Y = 100 %)']],
    estimation: { q: 'La pompe peut fournir 60 m³·h⁻¹ au plus et le soutirage vaut 70 m³·h⁻¹. Le niveau peut-il se stabiliser à 2,00 m ?', aide: 'Pour que le niveau reste constant, que doit valoir le débit de la pompe par rapport au soutirage ?', conclusion: 'La pompe fournit moins que le soutirage : le niveau ne peut pas revenir à 2,00 m. L’affirmation n’est pas plausible.', options: [
      F('oui, l’action intégrale compense tout écart', 'L’action intégrale agit sur la commande, mais la pompe ne peut pas dépasser 60 m³·h⁻¹.'),
      V('non, le débit de la pompe est inférieur au soutirage', 'Pour un niveau constant, il faudrait un débit de 70 m³·h⁻¹, supérieur au maximum de la pompe.'),
      F('oui, mais seulement après un temps très long', 'Aucun temps d’attente ne change le bilan : 60 m³·h⁻¹ entrants contre 70 m³·h⁻¹ sortants.'),
    ] },
    ver: 'Pour que le niveau se stabilise, la pompe devrait fournir 70 m³·h⁻¹. Or elle ne peut pas dépasser 60 m³·h⁻¹ : la commande reste bloquée à 100 % et le réservoir se vide de 10 m³·h⁻¹ en continu. L’action intégrale ne peut pas annuler l’écart quand la commande est saturée.',
    q2: 'Quelle erreur de raisonnement l’élève a-t-il faite ?',
    options: [
      V('Il a oublié que la pompe sature à 60 m³·h⁻¹', 'La pompe, saturée à 60 m³·h⁻¹, ne compense pas un soutirage de 70 : aucun terme intégral n’y change rien.'),
      F('Il a cru qu’un régulateur PI n’annule jamais l’écart statique', 'Faux : en régime permanent et si la commande reste dans ses limites, un PI annule l’écart statique. Ici, c’est la saturation qui l’empêche.'),
      F('Il a pensé que la commande peut dépasser 100 % pour compenser', 'Une commande est limitée à 100 % : la pompe a un débit maximal que l’on ne peut pas dépasser.'),
    ] }),
  // ── Transferts thermiques et machines thermiques ──
  P({ id: 'therm-val-isolant', domaine: 'Transferts thermiques', niveau: 1, titre: 'Classer des matériaux selon leur pouvoir isolant', plausible: false,
    ...presenter({ contexte: 'Un élève doit classer trois matériaux, du plus isolant au moins isolant, d’après leur conductivité thermique.', liste: [['Laine de verre', 'λ = 0,040 W·m⁻¹·K⁻¹'], ['Béton', 'λ = 1,4 W·m⁻¹·K⁻¹'], ['Acier', 'λ = 50 W·m⁻¹·K⁻¹']], suite: 'Il écrit : « Le meilleur isolant est l’acier, puis le béton, puis la laine de verre, car leur conductivité thermique est de plus en plus petite. »' }),
    reperes: [['Pull en laine ou duvet', 'isolants car ils emprisonnent de l’air immobile'], ['Poignée métallique d’une casserole sur le feu', 'brûlante : le métal conduit très bien la chaleur'], ['Air immobile', 'λ ≈ 0,026 W·m⁻¹·K⁻¹']],
    ver: 'Un bon isolant a une conductivité thermique faible : il laisse peu passer la chaleur. L’ordre correct est donc la laine de verre (0,040), puis le béton (1,4), puis l’acier (50), excellent conducteur et très mauvais isolant.',
    q2: 'Quelle erreur explique ce classement ?',
    options: [
      V('Il a pris une conductivité élevée pour celle d’un bon isolant', 'C’est l’inverse : plus λ est petit, plus le matériau est isolant.'),
      F('Il a comparé les matériaux à des épaisseurs différentes, sans le dire', 'Le classement par λ se fait à matériau seul : l’épaisseur n’intervient pas dans la comparaison de conductivités.'),
      F('Il a oublié de convertir les W en kW dans les valeurs de λ', 'Les trois valeurs sont dans la même unité : une conversion identique ne changerait pas l’ordre.'),
    ],
    estimation: { q: 'Quel classement attend-on, du plus isolant au moins isolant, pour la laine de verre, le béton et l’acier ?', aide: 'Un pull en laine isole-t-il mieux qu’une poignée métallique ?', conclusion: 'Le classement de l’élève est l’inverse de celui attendu : il n’est pas plausible.', options: [
      V('laine de verre, puis béton, puis acier', 'Un bon isolant conduit mal la chaleur : sa conductivité λ est petite (0,040 contre 1,4 et 50 W·m⁻¹·K⁻¹).'),
      F('acier, puis béton, puis laine de verre', 'C’est l’ordre inverse : l’acier est un excellent conducteur, donc un très mauvais isolant.'),
      F('béton, puis laine de verre, puis acier', 'La laine de verre, qui emprisonne de l’air immobile, est meilleure isolante que le béton.'),
    ] } }),
  P({ id: 'therm-val-chaudiere-debit', domaine: 'Transferts thermiques', niveau: 2, titre: 'Puissance d’une chaudière à vapeur', plausible: false,
    ...presenter({ contexte: 'Une chaudière industrielle produit de la vapeur d’eau à 100 °C, à partir d’eau liquide à 20 °C, avec un débit de 1,0 t·h⁻¹ (pertes négligées).', suite: 'Un élève calcule la puissance thermique que la chaudière doit transmettre à l’eau et trouve 93 kW.' }),
    reperes: [['Capacité thermique massique de l’eau liquide', 'c = 4,18 kJ·kg⁻¹·K⁻¹'], ['Énergie massique de vaporisation de l’eau à 100 °C', 'L_v = 2,26 MJ·kg⁻¹']],
    ver: 'Chauffer l’eau de 20 °C à 100 °C demande 0,278 × 4 180 × 80 ≈ 93 kW : c’est exactement le résultat de l’élève. Mais l’eau doit aussi être vaporisée : 0,278 × 2,26×10⁶ ≈ 628 kW. La puissance totale est d’environ 7,2×10² kW, près de huit fois plus.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      V('Il a oublié la vaporisation, après le chauffage de l’eau', 'Avec changement d’état, il faut ajouter q_m × L_v au terme q_m × c × Δθ.'),
      F('Il a oublié de convertir les tonnes en kilogrammes avant de calculer', 'Avec 1 000 kg·h⁻¹ correctement converti en 0,278 kg·s⁻¹, le chauffage seul donne bien 93 kW : la conversion est correcte.'),
      F('Il a utilisé L_v à la place de c dans son calcul de puissance', 'L_v à la place de c donnerait environ 630 kW, pas 93 kW.'),
    ],
    estimation: { q: 'Une chaudière produit de la vapeur à 100 °C à partir d’eau à 20 °C, avec un débit de 1,0 t·h⁻¹. Quel ordre de grandeur attend-on pour la puissance à transmettre à l’eau ?', aide: 'Que devient l’eau liquide en sortant de la chaudière ?', conclusion: '93 kW est environ huit fois plus petit que l’ordre de grandeur attendu : le résultat de l’élève n’est pas plausible.', options: [
      V('de l’ordre de 7×10² kW', 'Chauffer l’eau : ≈ 93 kW ; la vaporiser : ≈ 628 kW ; total ≈ 7,2×10² kW.'),
      F('de l’ordre de 90 kW', 'C’est la puissance pour chauffer l’eau jusqu’à 100 °C seulement : la vaporisation est omise.'),
      F('de l’ordre de 7×10⁵ kW', 'Ce serait mille fois trop : la tonne n’a pas été convertie en kilogrammes.'),
    ] } }),
  P({ id: 'therm-val-debit-gaz', domaine: 'Transferts thermiques', niveau: 2, titre: 'Débit de gaz d’une chaudière de maison', plausible: true,
    ...presenter({ contexte: 'La chaudière à gaz d’une maison transmet 24 kW à l’eau du chauffage, avec un rendement de 90 %. Le PCI du gaz vaut 36 MJ·m⁻³.', suite: 'Un élève calcule le débit de gaz à pleine puissance et trouve environ 2,7 m³·h⁻¹.' }),
    reperes: [['Chaudière de maison', 'quelques m³ de gaz par heure à pleine puissance'], ['1 m³ de gaz naturel', 'environ 10 kWh']],
    ver: 'q = frac(24×10³|0,90 × 36×10⁶) ≈ 7,4×10⁻⁴ m³·s⁻¹, soit 2,7 m³·h⁻¹. Ordre de grandeur : 1 m³ fournit environ 10 kWh, il en faut un peu moins de 3 par heure pour 24 kW.',
    q2: 'Comment le vérifier rapidement ?',
    options: [
      V('Près de 3 m³ à 10 kWh chacun : on retrouve bien 24 kW utiles', '2,7 × 10 kWh = 27 kWh libérés par heure, dont 90 % vont à l’eau : environ 24 kWh.'),
      F('En divisant simplement 24 par 36, on trouve 0,67 m³ par heure', 'Des kilowatts divisés par des mégajoules ne donnent pas des m³ par heure : les unités ne concordent pas.'),
      F('Le résultat doit être égal au débit trouvé avec un rendement de 100 %', 'Avec des pertes, il faut brûler plus de gaz pour la même puissance utile.'),
    ],
    estimation: { q: 'Une chaudière de 24 kW brûle du gaz naturel (environ 10 kWh par m³). Quel débit attend-on ?', aide: 'Combien de kWh faut-il en une heure ?', conclusion: 'Le résultat de l’élève est du bon ordre de grandeur.', options: [
      V('environ 3 m³ par heure', '24 kWh utiles en une heure, soit près de 27 kWh à brûler : un peu moins de 3 m³.'),
      F('environ 30 m³ par heure', 'Cela libérerait près de 300 kW : dix fois trop pour une maison.'),
      F('environ 0,3 m³ par heure', 'Cela ne libérerait que 3 kW : huit fois trop peu.'),
    ] } }),
  P({ id: 'therm-val-coef-u', domaine: 'Transferts thermiques', niveau: 2, titre: 'Coefficient U mesuré sur un échangeur', plausible: false,
    ...presenter({ contexte: 'Essai d’un échangeur eau–eau de surface 0,50 m² : l’eau froide, au débit de 12 L·min⁻¹, s’échauffe de 10 K. L’écart moyen vaut ΔT_ml = 25 K.', suite: 'Un élève trouve U = 4,0×10⁴ W·m⁻²·K⁻¹.' }),
    reperes: [['Échangeur eau–eau à plaques', 'U de quelques centaines à quelques milliers de W·m⁻²·K⁻¹'], ['Capacité thermique massique de l’eau', 'c = 4 180 J·kg⁻¹·K⁻¹']],
    ver: '12 L·min⁻¹ correspondent à 0,20 kg·s⁻¹. P = 0,20 × 4 180 × 10 ≈ 8,4 kW, puis U = frac(8 360|0,50 × 25) ≈ 6,7×10² W·m⁻²·K⁻¹. L’élève trouve 60 fois plus.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      V('Il a pris 12 kg·s⁻¹ au lieu de convertir les 12 L·min⁻¹', '12 L·min⁻¹ font 0,20 kg·s⁻¹ : le facteur 60 se retrouve sur la puissance puis sur U.'),
      F('Il a oublié de convertir les 10 K d’échauffement en degrés Celsius', 'Un écart de température a la même valeur en kelvins et en degrés Celsius.'),
      F('Il a divisé par la surface au lieu de la multiplier par U', 'U = P / (S × ΔT_ml) : la surface est bien au dénominateur.'),
    ],
    estimation: { q: 'Pour un échangeur eau–eau à plaques, quel ordre de grandeur attend-on pour U, en W·m⁻²·K⁻¹ ?', aide: 'Regardez les repères sur les échangeurs eau–eau.', conclusion: 'Le résultat de l’élève est environ soixante fois trop grand.', options: [
      V('quelques centaines à quelques milliers', 'C’est l’ordre de grandeur d’un échange entre deux liquides à travers une paroi métallique.'),
      F('quelques dizaines de milliers', 'Cette valeur est trop élevée pour un échange entre deux eaux dans un échangeur.'),
      F('quelques unités', 'Une valeur aussi faible correspondrait à une paroi très isolante.'),
    ] } }),
  P({ id: 'therm-val-echangeur-surface', domaine: 'Transferts thermiques', niveau: 1, titre: 'Surface d’échange d’un échangeur de 80 kW', plausible: false,
    ...presenter({ contexte: 'Un échangeur doit transférer 80 kW avec un coefficient global d’échange U = 800 W·m⁻²·K⁻¹ et un écart de température moyen de 25 K.', suite: 'Un élève calcule la surface d’échange S = frac(P|U × ΔT_ml) et trouve S = 4,0×10⁻³ m².' }),
    reperes: [['Surface d’un échangeur à plaques industriel', 'quelques mètres carrés'], ['Une feuille A4', '6×10⁻² m²'], ['Radiateur domestique', '1 à 2 m² d’échange pour 1 à 2 kW']],
    ver: '4,0×10⁻³ m² font 40 cm², moins qu’une feuille A4 : c’est absurde pour 80 kW. En convertissant 80 kW = 80 000 W, on obtient S = frac(80 000|800 × 25) = 4,0 m². L’élève a gardé la puissance en kW.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      V('Il a gardé la puissance en kW alors que U est en W·m⁻²·K⁻¹', 'Il manque un facteur 1 000 : 80 au lieu de 80 000 donne une surface 1 000 fois trop petite.'),
      F('Il a exprimé l’écart de température en °C au lieu de kelvins', 'Un écart de température a la même valeur en °C et en K : ce choix ne change rien.'),
      F('Il a multiplié P par U × ΔT_ml au lieu de diviser', 'Ce produit donnerait un résultat énorme (de l’ordre de 10⁹), pas 4,0×10⁻³ m².'),
    ],
    estimation: { q: 'Un échangeur doit transférer 80 kW avec U = 800 W·m⁻²·K⁻¹ et un écart de température moyen de 25 K. Quel ordre de grandeur attend-on pour sa surface d’échange ?', aide: 'Un radiateur domestique de 1 à 2 kW a une surface d’échange de l’ordre de 1 à 2 m².', options: [
      V('de l’ordre de 4 m²', 'S = frac(80 000|800 × 25) = 4 m² : la taille d’un échangeur à plaques industriel.'),
      F('de l’ordre de 4×10⁻³ m²', 'Ce serait 40 cm², moins qu’une feuille A4 : impossible pour 80 kW.'),
      F('de l’ordre de 4×10³ m²', 'Ce serait la surface d’un demi-terrain de football : bien trop pour 80 kW.'),
    ] } }),
  P({ id: 'therm-val-cop', domaine: 'Machines thermiques', niveau: 2, titre: 'Un COP de 3 : est-ce possible ?', plausible: true,
    ...presenter({ contexte: 'Une pompe à chaleur chauffe une maison. Pendant une heure, son compresseur consomme 2,0 kWh d’énergie électrique, et elle fournit 6,0 kWh d’énergie thermique au circuit de chauffage.', suite: 'Un élève calcule le coefficient de performance COP = frac(6,0|2,0) = 3,0.' }),
    reperes: [['Radiateur électrique à effet Joule', '1 kWh électrique donne 1 kWh de chaleur'], ['Pompe à chaleur air-eau', 'prélève une partie de son énergie à l’air extérieur']],
    ver: 'Le COP de 3,0 est dans l’ordre de grandeur habituel. La conservation de l’énergie est respectée : 6,0 = 2,0 + 4,0 ; les 4,0 kWh manquants sont prélevés à l’air extérieur (source froide). La machine ne crée pas d’énergie, elle la déplace.',
    q2: 'Quel raisonnement est correct ?',
    options: [
      V('Cohérent : 6,0 = 2,0 + 4,0, les 4,0 kWh manquants sont pris à l’air extérieur', 'Le premier principe s’applique : l’énergie reçue par la maison vient du compresseur et de la source froide.'),
      F('Pas cohérent : l’énergie fournie ne peut pas dépasser l’énergie consommée', 'Cela ne vaudrait que si la machine ne prélevait rien à l’extérieur. Une pompe à chaleur transfère aussi de la chaleur de la source froide.'),
      F('Pas cohérent : un COP vaut au plus 1, sinon l’énergie ne serait pas conservée', 'Pour une pompe à chaleur, le COP est supérieur à 1 : c’est ce qui la rend intéressante. La conservation de l’énergie est respectée avec la chaleur prélevée.'),
      F('Cohérent : la pompe à chaleur crée de l’énergie à partir de rien', 'Elle ne crée pas d’énergie : l’excédent vient de l’air extérieur.'),
    ],
    estimation: { q: 'Quel coefficient de performance attend-on pour une pompe à chaleur utilisée pour le chauffage d’une maison ?', aide: 'Un radiateur électrique fournit 1 kWh de chaleur pour 1 kWh consommé : et une pompe à chaleur ?', options: [
      V('de 2 à 5 environ', 'Pour 1 kWh électrique, elle fournit 2 à 5 kWh de chaleur, dont la plus grande part est prise à l’extérieur.'),
      F('entre 0 et 1', 'Un radiateur électrique a un rendement de 1 ; la pompe à chaleur fait mieux en déplaçant de la chaleur au lieu de la créer.'),
      F('entre 10 et 50', 'Le COP est limité par la différence de température entre les deux sources : des valeurs de 2 à 5 sont typiques.'),
    ] } }),

  // ── Évaporation et cristallisation ──
  P({ id: 'crist-val-evaporation-debit', domaine: 'Évaporation et cristallisation', niveau: 2, titre: 'Débit d’eau évaporée dans un évaporateur', plausible: false,
    ...presenter({ contexte: 'Un évaporateur concentre un jus sucré en continu, sans cristallisation.', liste: [['Jus entrant', '1 000 kg·h⁻¹, à 12 % de sucre en masse'], ['Concentré sortant', '60 % de sucre en masse']], suite: 'Un élève calcule le débit d’eau évaporée et trouve 200 kg·h⁻¹.' }),
    reperes: [['Hypothèses', 'régime permanent, sans cristallisation ; le sucre n’est pas entraîné dans la vapeur']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour le débit d’eau évaporée, sachant que 1 000 kg·h⁻¹ de jus entrent ?', conclusion: 'Le résultat annoncé (200 kg·h⁻¹) est 4 fois plus petit que l’ordre de grandeur attendu (800 kg·h⁻¹) : il n’est pas plausible.', options: [
      V('environ 800 kg·h⁻¹ : le sirop, 5 fois plus concentré, a une masse environ 5 fois plus petite', 'Le sucre se conserve : sirop à 60 % au lieu de 12 %, soit 5 fois plus concentré, donc 5 fois moins de masse (200 kg·h⁻¹) ; il part 800 kg·h⁻¹ de vapeur d’eau.'),
      F('environ 200 kg·h⁻¹, ce qui reste à la sortie', 'C’est le débit de sirop, pas celui de l’eau évaporée.'),
      F('environ 480 kg·h⁻¹, proportionnel à l’écart entre les teneurs (60 % − 12 %)', 'Les teneurs ne se soustraient pas : c’est le sucre, dont la masse se conserve, qui fixe le rapport des masses.'),
    ] },
    ver: 'Sucre : 0,12 × 1 000 = 120 kg·h⁻¹. Concentré : frac(120|0,60) = 200 kg·h⁻¹. Eau évaporée : 1 000 − 200 = 800 kg·h⁻¹. Le résultat de l’élève (200) est le débit de concentré, pas celui de l’eau évaporée.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      V('Il a donné le débit de concentré, pas celui de la vapeur d’eau', 'Le débit de concentré vaut bien 200 kg·h⁻¹ ; l’eau évaporée est la différence avec le débit d’entrée.'),
      F('Il a confondu les deux fractions massiques, 12 % et 60 %, en calculant', 'En les échangeant, il obtiendrait un concentré de 5 000 kg·h⁻¹, plus que ce qui entre : ce n’est pas son résultat.'),
      F('Il a calculé le débit de sucre à la place du débit d’eau évaporée', 'Le débit de sucre vaut 120 kg·h⁻¹, pas 200 kg·h⁻¹.'),
    ] }),

  // ── Distillation ──
  P({ id: 'dist-val-fractions', domaine: 'Distillation', niveau: 2, titre: 'Fraction molaire ou fraction massique ?', plausible: false,
    ...presenter({ contexte: 'On prépare un mélange eau–éthanol de 50 g d’éthanol et 50 g d’eau (50 % d’éthanol en masse). Le diagramme binaire disponible est tracé en fraction molaire.', suite: 'Un élève lit le diagramme à x = 0,50 pour déterminer la température d’ébullition de ce mélange.' }),
    reperes: [['Masses molaires', 'éthanol 46 g·mol⁻¹ ; eau 18 g·mol⁻¹']],
    estimation: { q: 'La fraction molaire de l’éthanol dans ce mélange à 50 % en masse est-elle plus petite, égale ou plus grande que 0,50 ?', conclusion: 'Une fraction molaire de 0,50 n’est pas plausible : on attend une valeur nettement plus petite.', options: [
      V('plus petite que 0,50 : à masse égale, l’éthanol (46 g·mol⁻¹) donne moins de moles que l’eau (18 g·mol⁻¹)', 'n = frac(m|M) : 50 g d’éthanol font environ 1,1 mol contre 2,8 mol pour 50 g d’eau. L’éthanol est minoritaire en quantité de matière.'),
      F('égale à 0,50 : mêmes masses, donc mêmes quantités de matière pour l’éthanol et pour l’eau', 'Même masse ne veut pas dire même quantité de matière : les masses molaires sont très différentes (46 et 18 g·mol⁻¹).'),
      F('plus grande que 0,50 : l’éthanol est le constituant le plus volatil du mélange', 'La volatilité ne joue aucun rôle dans le calcul d’une composition : seule compte la quantité de matière de chaque constituant.'),
    ] },
    ver: '50 g d’éthanol font 1,09 mol et 50 g d’eau font 2,78 mol : x = frac(1,09|3,87) ≈ 0,28. L’élève a pris la fraction massique (0,50) pour la fraction molaire. L’eau, plus légère par mole, est bien plus nombreuse en quantité de matière.',
    q2: 'Quelle erreur explique ce choix de x = 0,50 ?',
    options: [
      V('Il a confondu fraction massique et fraction molaire', 'Les deux fractions ne coïncident que si les masses molaires sont égales, ce qui n’est pas le cas.'),
      F('Il a oublié de convertir les grammes en kilogrammes', 'Un facteur 1 000 identique sur les deux masses disparaît dans une fraction : cela ne change pas x.'),
      F('Il a lu le diagramme avec la fraction molaire de l’eau', 'La fraction molaire de l’eau vaut ≈ 0,72, pas 0,50.'),
    ] }),

  // ── Des ondes pour observer : résolution ──
  P({ id: 'obs-val-resolution', domaine: 'Microscope', niveau: 2, titre: 'Le grossissement ne suffit pas à tout voir', plausible: false,
    ...presenter({ contexte: 'Un élève observe un échantillon avec un microscope optique : objectif ×100 à immersion (ON = 1,25), oculaire ×10, lumière verte (λ = 550 nm).', suite: 'Il annonce qu’avec un grossissement total de ×1 000, il distingue deux détails séparés de 50 nm.' }),
    reperes: [['Ordre de grandeur de la résolution d’un microscope optique', 'de l’ordre de 0,2 µm'], ['Longueur d’onde de la lumière visible', 'de 400 à 700 nm']],
    estimation: { q: 'Quel est l’ordre de grandeur du plus petit détail séparé par ce microscope ?', aide: 'La résolution est limitée par la diffraction : elle est de l’ordre de la longueur d’onde de la lumière, divisée par l’ouverture numérique. Elle ne dépend pas du grossissement.', conclusion: 'Le plus petit détail séparé est de l’ordre de 0,3 µm (270 nm) : deux détails distants de 50 nm ne peuvent pas être séparés.', options: [
      F('de l’ordre de 50 nm, grâce au grossissement ×1 000', 'Le grossissement agrandit l’image mais ne dépasse pas la limite de diffraction.'),
      V('de l’ordre de 0,3 µm, soit quelques centaines de nanomètres', 'Environ frac(0,61 × 550|1,25) ≈ 270 nm : de l’ordre de la longueur d’onde.'),
      F('de l’ordre de 5 µm, bien plus grossier', 'Ce serait bien moins bon que la limite de diffraction d’un tel objectif : la résolution atteint quelques centaines de nanomètres.'),
    ] },
    ver: 'd = frac(0,61 × 550|1,25) ≈ 270 nm : deux détails distants de 50 nm ne peuvent pas être séparés, quel que soit le grossissement. Un grossissement plus fort agrandit l’image mais ne permet pas de dépasser la limite imposée par la diffraction.',
    q2: 'Quelle erreur commet l’élève ?',
    options: [
      F('il a utilisé de la lumière verte : le rouge aurait donné une meilleure résolution', 'Le rouge est de plus grande longueur d’onde que le vert : d serait plus grand, donc moins bon.'),
      V('il confond grossissement et résolution : la limite est fixée par la diffraction', 'Au-delà de d ≈ 270 nm, l’image est plus grande mais n’est pas plus détaillée.'),
      F('il oublie que l’ouverture numérique n’intervient pas dans la résolution', 'Elle intervient : d = 0,61 · frac(λ|ON) diminue quand ON augmente.'),
    ] }),
  P({ id: 'obs-val-afm', domaine: 'Microscope', niveau: 1, titre: 'Microscope optique ou microscope à force atomique ?', plausible: false,
    ...presenter({ contexte: 'Un élève compare deux instruments : un microscope optique (pouvoir de résolution de l’ordre de 0,2 µm) et un microscope à force atomique, ou AFM (pouvoir de résolution de l’ordre du nanomètre).', suite: 'Il annonce que l’AFM distingue des détails environ un million de fois plus petits que ceux du microscope optique.' }),
    reperes: [['Conversions', '1 µm = 10³ nm ; 1 mm = 10⁶ nm'], ['Diamètre d’un atome', 'de l’ordre de 0,1 nm']],
    estimation: { q: 'Quel rapport attend-on entre la résolution du microscope optique et celle de l’AFM ?', aide: 'Exprimez 0,2 µm en nanomètres, puis comparez à 1 nm.', conclusion: 'Le rapport est de l’ordre de 200 : un facteur un million est invraisemblable.', options: [
      F('de l’ordre de 10⁶', 'Ce serait un facteur un million : il faudrait que le microscope optique ne sépare que des détails d’un millimètre.'),
      V('de l’ordre de 200', '0,2 µm = 200 nm, à comparer à 1 nm.'),
      F('de l’ordre de 5, l’AFM est à peine meilleur', 'L’AFM atteint le nanomètre, le microscope optique quelques centaines de nanomètres : le rapport est bien plus grand que 5.'),
    ] },
    ver: '0,2 µm = 200 nm : le rapport avec 1 nm est de l’ordre de 200, pas de 10⁶. Un facteur un million correspondrait à un microscope optique qui ne séparerait que des détails d’un millimètre.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('Il a inversé les deux instruments : l’AFM est moins résolvant', 'L’AFM est bien plus résolvant que le microscope optique : l’erreur est sur le facteur, pas sur le sens de la comparaison.'),
      F('Il a oublié que l’AFM utilise la lumière visible, limitée par la diffraction', 'Un AFM n’utilise pas la lumière : une pointe très fine balaie la surface, d’où son pouvoir de résolution bien meilleur.'),
      V('Il a mal converti : 0,2 µm vaut 200 nm, donc le rapport est voisin de 200', 'Le calcul correct est frac(200 nm|1 nm) = 200.'),
    ] }),
];
