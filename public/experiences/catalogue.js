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
    prof: {
      materiel: [
        'Une carte Arduino avec son Base Shield et un câble USB',
        'Un module relais (Grove) sur la sortie D7',
        'Une thermistance et une résistance r de 10 kΩ (pont diviseur lu sur l’entrée A0)',
        'Une lampe 12 V 25 W et son alimentation 12 V, placées dans une enceinte isolante',
        'Facultatif (perturbation) : un ventilateur placé à distance fixe, la même pour tous les postes',
        'Un ordinateur avec Chrome ou Edge par poste'
      ],
      cablage: [
        'Pont diviseur : la résistance r de 10 kΩ puis la thermistance (dans l’enceinte) ; la tension est lue sur A0.',
        'Relais : commande sur D7 ; l’alimentation 12 V arrive sur la borne C du relais et la lampe est branchée entre la borne NO et le moins de l’alimentation.',
        'Le schéma ci-dessus suit la même disposition ; les alimentations de la carte et du pont diviseur n’y sont pas dessinées.'
      ],
      aModifier: 'Programme A : la ligne Temperature_consigne (33,5 °C au départ). Programme B : les lignes Seuil_bas (32 °C) et Seuil_haut (35 °C).',
      pieges: [
        'Les seuils doivent rester entre 5 °C et 45 °C : au-delà, le programme coupe le chauffage (sécurité en cas de capteur débranché) et la page affiche « température anormale ».',
        'Programme B : Seuil_bas doit être inférieur à Seuil_haut (la carte l’écrit sinon dans la fenêtre des messages).',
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
