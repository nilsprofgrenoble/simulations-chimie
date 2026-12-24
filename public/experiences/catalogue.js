// Expériences connectées de la Paillasse virtuelle : une fiche par TP (lue par arduino-direct.html?tp=<id> et par experiences.html).
// Champs : titre, sousTitre, niveau, description (accueil), programmes [{ fichier (dans public/programmes/, sans .ino), nom }],
// cmd (boutons « code:Nom|… »), colonnes (« A;B »), montage et demo (clés de montages.js / du mode démo), evenements (suggestions de notes),
// derivee (true : puce « Dérivée (axe de droite) » sur le graphique), codeDirect ('niveau' : carte « Le programme en direct »), modele ({ sim, libelle } : bouton « Comparer à un modèle »), etalonnage ({ programme, x, y } : tableau saisi par l'élève + droite modélisée).
// Pour ajouter un TP : une nouvelle fiche ici (+ un schéma dans montages.js si on veut le montage en direct). Les anciens liens à paramètres marchent toujours.
window.EXPERIENCES = {
  regulation: {
    titre: 'Régulation de température',
    sousTitre: 'Une enceinte chauffée par une lampe, commandée en tout ou rien par une carte Arduino',
    niveau: 'Terminale STL · SPCL',
    description: 'Un seuil ou deux seuils (hystérésis) : l’élève modifie la consigne dans le programme, voit en direct la température, les instants où la lampe chauffe, et compare les deux régulations.',
    programmes: [
      { fichier: 'RegulTemp_A', nom: 'Programme A · un seuil (sans hystérésis)' },
      { fichier: 'RegulTemp_B', nom: 'Programme B · deux seuils (avec hystérésis)' }
    ],
    montage: 'regulation',
    demo: 'regulation',
    modele: { sim: 492, libelle: 'Comparer à un modèle' },   // simulation 492 : les mesures y arrivent en direct
    evenements: ['porte ouverte', 'porte refermée', 'ventilateur allumé', 'ventilateur éteint', 'enceinte couverte'],
    // Fiche professeur (prof-experience.html?tp=regulation) : jamais de corrigé ici, la page est publique.
    // references : { nom, ref, lien, note } ; photos : { src, legende } (images dans public/experiences/img/)
    prof: {
      materiel: [
        'Une carte Arduino (type Uno) et son câble USB',
        '3 fils Arduino mâle/mâle et 2 fils Arduino mâle/femelle',
        'Un module relais Grove et son Base Shield (ou un autre relais)',
        'Une CTN de 10 kΩ, protégée si possible par des gaines rétractables',
        'Une résistance de 10 kΩ',
        'Une alimentation 12 V (l’alimentation noire réglable du lycée ne fournit pas assez de puissance, même réglée sur 12 V)',
        'Une enceinte plastique avec une ampoule 12 V à l’intérieur, et deux fils : un terminé comme un fil Arduino, l’autre par une fiche banane',
        'Un fil électrique avec un adaptateur pour l’alimentation 12 V (fiche banane amovible)',
        'Facultatif (perturbation) : un ventilateur placé à distance fixe, la même pour tous les postes',
        'Un ordinateur avec Chrome ou Edge par poste'
      ],
      references: [
        { nom: 'Module relais Grove', ref: 'Seeed 103020005 · Gotronic 31371', lien: 'https://www.gotronic.fr/art-module-relais-grove-103020005-19046.htm', note: 'Se branche sur une sortie digitale du Base Shield ; se ferme au niveau HIGH.' },
        { nom: 'Grove Base Shield (v2)', ref: 'Seeed 103030000 · Gotronic 31243', lien: 'https://www.gotronic.fr/art-module-grove-base-shield-103030000-19068.htm', note: 'Se superpose à la carte Arduino (Uno R3 ou R4, Leonardo).' },
        { nom: 'Thermistance CTN 10 kΩ', ref: 'CTN 10 kΩ (référence constructeur non précisée)' }
      ],
      cablage: [
        'Mesure : la CTN est branchée entre 5 V et l’entrée A0, la résistance r de 10 kΩ entre A0 et GND (la CTN est donc du côté 5 V).',
        'Commande : le module relais est branché sur la sortie digitale D7 du Base Shield.',
        'Puissance : le relais ferme le circuit entre l’alimentation 12 V et l’ampoule placée dans l’enceinte.'
      ],
      photos: [
        { src: 'experiences/img/regulation-montage-vue-dessus.jpg', legende: 'Le montage vu de dessus : carte Arduino avec son Base Shield et le relais, CTN, enceinte avec l’ampoule, alimentation 12 V.' },
        { src: 'experiences/img/regulation-relais-baseshield.png', legende: 'Le module relais Grove, relié à une sortie digitale du Base Shield superposé à la carte Arduino.' },
        { src: 'experiences/img/regulation-cablage-ctn.png', legende: 'Le pont diviseur de la mesure : CTN entre 5 V et A0, résistance r de 10 kΩ entre A0 et GND.' },
        { src: 'experiences/img/regulation-montage-arduino.jpg', legende: 'Un poste en place : la page de la Paillasse virtuelle s’affiche sur l’écran.' }
      ],
      aModifier: 'Programme A : la ligne Temperature_consigne (33,5 °C au départ). Programme B : les lignes Seuil_bas (32 °C) et Seuil_haut (35 °C).',
      pieges: [
        'Les seuils doivent rester entre 5 °C et 45 °C : au-delà, le programme coupe le chauffage (sécurité en cas de capteur débranché) et la page affiche « température anormale ».',
        'Programme B : Seuil_bas doit être inférieur à Seuil_haut (sinon la carte l’écrit dans la fenêtre des messages).',
        'Deux groupes à la suite : l’enceinte du second groupe démarre chaude. Aérer quelques minutes entre les deux, ou faire noter la température de départ.',
        'Chaque groupe clique sur « Nouvelle séance » en arrivant : les mesures précédentes sont mises de côté et restent récupérables dans « Réglages du professeur ».'
      ],
      deroule: [
        ['10 min', 'Contexte, lecture du schéma, « Nouvelle séance », grandeurs de la boucle (classe entière)'],
        ['15 min', 'Programme A (un seuil) : la montée en température est longue, les élèves complètent le schéma du relais et lisent le programme pendant l’attente'],
        ['25 min', 'Programme B (deux seuils) : prévoir la courbe au brouillon, puis la comparer à la mesure sur au moins deux cycles'],
        ['15 min', 'Influence des seuils : deux couples de seuils l’un après l’autre, sans nouvelle montée'],
        ['15 min', 'Perturbation (ventilateur ou porte), avec « Noter un événement »'],
        ['15 min', 'Cahier des charges, choix de seuils, bilan et dépôt des fichiers'],
        ['15 min', 'Marge']
      ],
      noteDeroule: 'Durées estimées à partir du modèle de la page (mode « Essayer sans carte »), à recaler avec la durée réelle de chauffe de votre enceinte.',
      corrige: 'Le corrigé n’est pas publié sur cette page, qui est accessible aux élèves : gardez-le dans votre document professeur.'
    }
  },
  chateau: {
    titre: 'Régulation de niveau : le château d’eau',
    sousTitre: 'Un réservoir rempli par une pompe, commandée en tout ou rien par une carte Arduino et un capteur de pression',
    niveau: 'Terminale STL · SPCL',
    description: 'L’élève étalonne le capteur de pression (il saisit lui-même h et V, trace et modélise), écrit l’équation et les seuils dans le programme, puis compare la régulation à un seuil et à deux seuils, en voyant en direct la partie du programme qui s’exécute.',
    programmes: [
      { fichier: 'Etalonnage_pression', nom: 'Programme 1 · étalonnage du capteur' },
      { fichier: 'Regulation_niveau', nom: 'Programme 2 · régulation tout ou rien' }
    ],
    montage: 'chateau',
    demo: 'chateau',
    codeDirect: 'niveau',
    debitPompe: true,   // carte « Débit de la pompe » : marche / arrêt chronométré (commandes 1, 0 et 2 du programme Regulation_niveau)
    essaiPour: ['2'],     // seule la reprise de la régulation ouvre un nouvel essai
    modele: { sim: 435, libelle: 'Comparer à un modèle' },   // bouton qui ouvre la simulation 435 : les mesures y arrivent en direct (experiences/modele-direct.js)
    etalonnage: { programme: 'Etalonnage_pression', x: { nom: 'Vpression', unite: 'V' }, y: { nom: 'h', unite: 'cm' } },
    evenements: ['robinet plus ouvert', 'robinet moins ouvert', 'robinet fermé', 'eau ajoutée', 'tube du capteur débranché'],
    prof: {
      materiel: [
        'Une carte Arduino et ses fils',
        'Un module relais Grove et son Base Shield (les modèles récents, comme pour la régulation de température)',
        'Un capteur de pression MPX5010DP, un tuyau transparent et des fils électriques le long du tuyau pour le rigidifier',
        'Un jerrican alimentaire de 15 L avec robinet (à la place du réservoir plastique des anciennes photos)',
        'Une pompe 12 V, posée dans une bassine',
        'Une alimentation 12 V, des fils et des fiches bananes',
        'Une éprouvette graduée pour étalonner le capteur (graduations tous les 5 cm)',
        'Une balance et un récipient vide, pour mesurer le débit de la pompe',
        'Un chronomètre'
      ],
      references: [
        { nom: 'Jerrican alimentaire 15 L avec robinet (Diall)', ref: 'Castorama', lien: 'https://www.castorama.fr/jerrican-alimentaire-15-l-diall-avec-robinet/3454975928437_CAFR.prd' },
        { nom: 'Module relais Grove', ref: 'Seeed 103020005 · Gotronic 31371', lien: 'https://www.gotronic.fr/art-module-relais-grove-103020005-19046.htm' },
        { nom: 'Grove Base Shield (v2)', ref: 'Seeed 103030000 · Gotronic 31243', lien: 'https://www.gotronic.fr/art-module-grove-base-shield-103030000-19068.htm' },
        { nom: 'Capteur de pression différentielle', ref: 'MPX5010DP' }
      ],
      cablage: [
        'Mesure : le capteur MPX5010DP est alimenté en 5 V ; sa tension de sortie est lue sur l’entrée A1. Son tuyau plonge au fond du réservoir.',
        'Commande : le module relais est branché sur la sortie digitale D6 du Base Shield ; il alimente la pompe 12 V.',
        'La pompe prélève l’eau de la bassine et remplit le jerrican.'
      ],
      aModifier: 'Programme 2 : les lignes Seuil_bas, Seuil_haut et l’équation de HauteurEau sont volontairement laissées vides, à remplir par les élèves : le programme ne compile pas tant qu’elles sont vides. Un seul seuil : mettre la même valeur aux deux seuils.',
      pieges: [
        'Sécurité du programme 2 : si la pompe tourne depuis 60 s sans que le niveau monte d’au moins 0,3 cm (tube du capteur débranché ou plié), la carte arrête tout jusqu’à l’appui sur RESET. Elle arrête aussi tout si la hauteur calculée sort de l’intervalle −2 à 30 cm.',
        'Le tuyau du capteur doit rester rigide et sans pli : c’est le rôle des fils électriques fixés le long du tuyau.',
        'L’étalonnage se fait avec le programme 1 : l’élève note la tension pour chaque profondeur de l’embout dans l’éprouvette, trace h = f(V) et modélise lui-même. La page ne prend aucun point à sa place.'
      ],
      corrige: 'Le corrigé n’est pas publié sur cette page, qui est accessible aux élèves : gardez-le dans votre document professeur.'
    }
  },
  titrateur: {
    titre: 'Titrateur automatique',
    sousTitre: 'Un titrage piloté par une carte Arduino : pompe, électrodes et courbe E = f(V)',
    niveau: 'BTS Métiers de la chimie',
    description: 'La carte verse la solution titrante avec une pompe et mesure la tension entre les électrodes : la courbe de titrage se trace en direct, prête pour le tableur.',
    programmes: [
      { fichier: 'Titrateur', nom: 'Programme du titrateur (version élève)' }
    ],
    cmd: "5:Tester l'électrode|1:Étalonnage de la pompe|2:Titrage classique|3:Titrage automatique (seuil Eeq)|6:Titrage automatique (dérivée)|4:Rinçage|0:Arrêter",
    colonnes: 'V (mL);E (V)',
    modele: { sim: 436, libelle: 'Comparer à la simulation' },   // ouvre le simulateur de titrages : les mesures y arrivent en direct (experiences/modele-direct.js)
    derivee: true,   // puce « Dérivée (axe de droite) » sur le graphique (courbe dérivée de la première courbe mesurée)
    essaiPour: ['2', '3', '6'],   // commandes qui ouvrent un nouvel essai (titrages) ; 0, 1, 4, 5 ne touchent pas aux mesures
    fin: 'aucune',   // commandes envoyées sans fin de ligne (comme « Pas de fin de ligne » du moniteur série) : un \n en trop était lu par le programme (boucle, « Arrêter » sans effet)
    montage: 'titrateur',
    demo: 'titrateur',
    evenements: ['bulle dans le tuyau', 'ajout d’eau', 'agitation modifiée'],
    prof: {
      materiel: [
        'Une carte Arduino et une platine d’essai (breadboard)',
        'Un module relais Grove et son Base Shield',
        'Une mini pompe péristaltique à moteur à courant continu',
        'Une alimentation continue variable pour le moteur de la pompe (en pratique 6 V ou 4,5 V)',
        '5 fils Arduino mâle/mâle, 2 fils mâle/femelle, 1 fil électrique rouge, 3 fils avec adaptateur (fiche banane amovible) et 4 pinces crocodiles',
        'Une électrode de platine et une électrode de référence, avec leurs fils à fiche banane, et un porte-électrode',
        'Un agitateur magnétique et son barreau, un bécher forme haute de 150 mL',
        'Un flacon de solution titrante (permanganate de potassium) et un bidon pour récupérer les déchets contenant du permanganate'
      ],
      references: [
        { nom: 'Module relais Grove', ref: 'Seeed 103020005 · Gotronic 31371', lien: 'https://www.gotronic.fr/art-module-relais-grove-103020005-19046.htm' },
        { nom: 'Grove Base Shield (v2)', ref: 'Seeed 103030000 · Gotronic 31243', lien: 'https://www.gotronic.fr/art-module-grove-base-shield-103030000-19068.htm' },
        { nom: 'Mini pompe péristaltique (moteur DC)', ref: 'Velleman VMA447 · Gotronic', lien: 'https://www.gotronic.fr/art-mini-pompe-peristaltique-vma447-31217.htm' }
      ],
      cablage: [
        'Commande : le module relais est branché sur la sortie digitale D7 du Base Shield ; il ferme le circuit entre l’alimentation variable (6 V ou 4,5 V) et le moteur de la pompe péristaltique.',
        'Mesure : l’électrode de platine est reliée à l’entrée analogique A0 (broche_electrode dans le programme).'
      ],
      aModifier: 'Les lignes marquées « À MODIFIER » : a (volume délivré par impulsion, à déterminer par l’étalonnage de la pompe), C1, V1, tension_equivalence et Veq_attendu.',
      pieges: [
        'L’étalonnage de la pompe se fait avec la commande 1 : 20 impulsions séparées de 10 s, la masse étant relevée après chaque impulsion (balance au 0,01 g).',
        'Le titrage s’arrête de lui-même à 20 mL versés (volume_max, sécurité). La commande 0 arrête la pompe et interrompt le programme en cours.',
        'Les commandes 3 et 6 sont des titrages automatiques : par seuil (Eeq) pour 3, par maximum de la dérivée dE/dV pour 6, qui n’a pas besoin de Eeq.',
        'Les déchets contenant du permanganate vont dans le bidon prévu à cet effet, pas à l’évier.'
      ],
      corrige: 'Le corrigé n’est pas publié sur cette page, qui est accessible aux élèves : gardez-le dans votre document professeur.'
    }
  },
  'titrateur-ph': {
    titre: 'Titrateur automatique pH-métrique',
    sousTitre: 'Un titrage acide-base piloté par une carte Arduino : pompe, sonde pH étalonnée par les élèves et courbe pH = f(V)',
    niveau: 'Projet · titrage acide-base',
    description: 'Le programme du titrateur, adapté à une sonde pH (module DFRobot) : l’élève étalonne la sonde avec deux solutions tampons de son choix et écrit l’étalonnage dans le programme ; la carte verse la solution titrante et la courbe pH = f(V) se trace en direct, prête pour le tableur.',
    programmes: [
      { fichier: 'Titrateur_pH', nom: 'Programme du titrateur pH-métrique (version élève)' }
    ],
    cmd: "5:Lire la sonde (étalonnage)|1:Étalonnage de la pompe|2:Titrage classique|3:Titrage automatique (seuil de pH)|6:Titrage automatique (dérivée)|4:Rinçage|0:Arrêter",
    colonnes: 'V (mL);pH',
    modele: { sim: 436, libelle: 'Comparer à la simulation' },   // simulateur de titrages, suivi pH-métrique
    derivee: true,   // puce « Dérivée (axe de droite) » sur le graphique (courbe dérivée de la première courbe mesurée)
    essaiPour: ['2', '3', '6'],
    fin: 'aucune',
    montage: 'titrateur-ph',
    demo: 'titrateur-ph',
    // carte « Étalonnage de la sonde pH » (experiences/etalonnage.js) : l'élève tape lui-même le pH de chaque tampon et la valeur N lue
    etalonnage: {
      programme: 'Titrateur_pH',
      titre: 'Étalonnage de la sonde pH',
      x: { nom: 'N', unite: '' },
      y: { nom: 'pH', unite: '' },
      axesVides: { x: 600, y: 14 },
      consigne: 'Pour chaque solution tampon : rincez la sonde, plongez-la dans le tampon, cliquez sur « Lire la sonde (étalonnage) » et attendez que <strong>N</strong> ne bouge plus (« La carte dit »). <strong>Notez vous-même</strong> le pH écrit sur le flacon et la valeur de N. Recopiez ensuite ces valeurs dans le programme (lignes pH_tampon et N_tampon), puis téléversez-le. Virgule ou point décimal.'
    },
    evenements: ['sonde rincée', 'bulle dans le tuyau', 'ajout d’eau', 'agitation modifiée'],
    prof: {
      materiel: [
        'Le montage du titrateur automatique (carte Arduino, module relais Grove et Base Shield, mini pompe péristaltique et son alimentation, agitateur magnétique, bécher forme haute de 150 mL)',
        'À la place des électrodes de platine et de référence : une électrode de pH combinée et le module « pH meter V1.1 » de DFRobot',
        'Deux solutions tampons (par exemple pH 4 et pH 7, ou pH 7 et pH 10, selon le titrage), une pissette d’eau distillée et du papier absorbant pour rincer la sonde',
        'Un flacon de solution titrante et un bidon de récupération des déchets'
      ],
      references: [
        { nom: 'Module pH DFRobot « Analog pH meter V1.1 » (électrode fournie)', ref: 'DFRobot SEN0161', lien: 'https://wiki.dfrobot.com/PH_meter_SKU__SEN0161_', note: 'Alimentation 5 V, mesure de 0 à 14 pH, ± 0,1 pH à 25 °C, temps de réponse inférieur ou égal à 1 min (fiche du constructeur).' },
        { nom: 'Module relais Grove', ref: 'Seeed 103020005 · Gotronic 31371', lien: 'https://www.gotronic.fr/art-module-relais-grove-103020005-19046.htm' },
        { nom: 'Grove Base Shield (v2)', ref: 'Seeed 103030000 · Gotronic 31243', lien: 'https://www.gotronic.fr/art-module-grove-base-shield-103030000-19068.htm' },
        { nom: 'Mini pompe péristaltique (moteur DC)', ref: 'Velleman VMA447 · Gotronic', lien: 'https://www.gotronic.fr/art-mini-pompe-peristaltique-vma447-31217.htm' }
      ],
      cablage: [
        'Commande : comme pour le titrateur automatique, le module relais est branché sur la sortie digitale D7 du Base Shield ; il ferme le circuit entre l’alimentation de la pompe et son moteur.',
        'Mesure : l’électrode de pH se visse sur la prise BNC du module pH ; le module est alimenté en 5 V par la carte et sa sortie analogique est reliée à l’entrée A0 (broche_sonde dans le programme).'
      ],
      aModifier: 'Les lignes marquées « À MODIFIER » : pH_tampon_1, N_tampon_1, pH_tampon_2, N_tampon_2 (étalonnage de la sonde), a (volume par impulsion, étalonnage de la pompe), C_titrant, V_prise, pH_equivalence, Veq_attendu et la ligne de calcul de C_titree.',
      pieges: [
        'Étalonnage de la sonde : la commande 5 affiche dix lectures de N (une par seconde) ; on recopie N quand il ne varie plus que de 1 ou 2 points. Deux tampons au choix (4 et 7, ou 7 et 10…) : on écrit le pH indiqué sur le flacon, à la température de la salle.',
        'Le programme fait l’étalonnage par le calcul (droite passant par les deux tampons) : on ne touche plus au potentiomètre de gain du module après l’étalonnage, sinon il faut le refaire. Au démarrage, la carte rappelle l’étalonnage et sa sensibilité ; le constructeur donne environ 58 points par unité de pH (pH = 3,5 × U dans son programme d’exemple), la carte prévient si l’écart est grand.',
        'Le pH est la moyenne de 18 lectures (20 lectures, la plus petite et la plus grande écartées), comme dans le programme d’exemple du constructeur (qui en prend 40).',
        'L’électrode de verre répond plus lentement que l’électrode de platine : la pause entre deux impulsions est de 1 s (4 s près de Veq_attendu). Si la courbe semble décalée vers les grands volumes, augmenter pause.',
        'Commande 3 (seuil) : le programme regarde le pH de départ pour savoir si le pH doit monter (base versée dans un acide) ou descendre (acide versé dans une base).',
        'Commande 6 (dérivée) : elle cherche le saut à partir de Veq_attendu − 2 mL et demande un saut d’au moins 2 unités de pH par mL (derivee_min) ; pour un titrage très dilué, baisser derivee_min. Avec un polyacide, elle s’arrête au premier saut cherché après Veq_attendu − 2 mL.',
        'Si la sonde est débranchée ou l’étalonnage faux (pH hors de −1 à 15), la carte arrête la pompe et l’écrit.',
        'Le titrage s’arrête de lui-même à 20 mL versés (volume_max, sécurité). La commande 0 arrête la pompe et interrompt le programme en cours.'
      ],
      corrige: 'Le corrigé n’est pas publié sur cette page, qui est accessible aux élèves : gardez-le dans votre document professeur.'
    }
  }
};
