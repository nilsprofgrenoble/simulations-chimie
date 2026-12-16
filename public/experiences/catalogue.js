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
    evenements: ['porte ouverte', 'porte refermée', 'ventilateur allumé', 'ventilateur éteint', 'enceinte couverte']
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
