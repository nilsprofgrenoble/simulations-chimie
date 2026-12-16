// Expériences connectées de la Paillasse virtuelle : une fiche par TP (lue par arduino-direct.html?tp=<id> et par experiences.html).
// Champs : titre, sousTitre, niveau, description (accueil), programmes [{ fichier (dans public/programmes/, sans .ino), nom }],
// cmd (boutons « code:Nom|… »), colonnes (« A;B »), montage et demo (clés de montages.js / du mode démo), evenements (suggestions de notes),
// codeDirect ('niveau' : carte « Le programme en direct »), etalonnage ({ programme, x, y } : tableau saisi par l'élève + droite modélisée).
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
        { nom: 'Grove Base Shield (v2)', ref: 'Seeed 103030000 · Gotronic 31243', lien: 'https://www.gotronic.fr/art-module-grove-base-shield-103030000-19068.htm', note: 'Se superpose à la carte Arduino (Uno R3 ou R4, Leonardo).' }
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
    etalonnage: { programme: 'Etalonnage_pression', x: { nom: 'Vpression', unite: 'V' }, y: { nom: 'h', unite: 'cm' } },
    evenements: ['robinet plus ouvert', 'robinet moins ouvert', 'robinet fermé', 'eau ajoutée', 'tube du capteur débranché']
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
    essaiPour: ['2', '3', '6'],   // commandes qui ouvrent un nouvel essai (titrages) ; 0, 1, 4, 5 ne touchent pas aux mesures
    fin: 'aucune',   // commandes envoyées sans fin de ligne (comme « Pas de fin de ligne » du moniteur série) : un \n en trop était lu par le programme (boucle, « Arrêter » sans effet)
    montage: 'titrateur',
    demo: 'titrateur',
    evenements: ['bulle dans le tuyau', 'ajout d’eau', 'agitation modifiée']
  }
};
