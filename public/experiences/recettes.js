// « Guidez-moi » : les recettes (une grandeur = une entrée ici + un programme dans public/programmes/ + ses dessins).
// Pour ajouter une grandeur : 1) une entrée dans RECETTES ; 2) son .ino ; 3) node scripts/arduino-direct/dessins_recettes.mjs ;
// 4) son essai (juger) et le test test_recettes.mjs. Les pièces et fils de « cablage » sont dans l'ordre des écrans.
// cablage : { piece: { id, type: 'res' | 'ctn' | 'pot' | 'fil', a, b, R?, couleur? }, titre, texte, pourquoi } (trous : voir arduinoAtelierModele.js)
// Utilisé par la page (window.Recettes) et par Node (module.exports) pour les tests et les dessins.
/* global module */
(function (racine) {
  'use strict';

  const virgule = (x, n) => x.toFixed(n).replace('.', ',');
  const mediane = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

  const RECETTES = [
    {
      id: 'temperature', nom: 'Une température', capteur: 'avec une thermistance CTN de 10 kΩ', duree: '5 fils et composants à placer',
      programme: 'Mesure_temperature', colonne: { nom: 'T', unite: '°C' }, decimales: 1,
      titre: 'Mesure d’une température', sousTitre: 'Thermistance CTN et carte Arduino',
      materiel: [
        'Une carte Arduino Uno (ou compatible) et son câble USB',
        'Une plaque d’essai (plaque à trous, sans soudure)',
        'Une thermistance CTN de 10 kΩ',
        'Une résistance de 10 kΩ (anneaux marron, noir, orange)',
        '3 fils avec une pointe à chaque bout (mâle/mâle)'
      ],
      cablage: [
        { piece: { id: 'r', type: 'res', R: 10000, a: 'd5', b: 'd9' }, titre: 'Posez la résistance de 10 kΩ', texte: 'Elle n’a pas de sens : les deux pattes sont interchangeables.',
          pourquoi: 'La carte ne sait lire qu’une tension. La résistance et la thermistance forment un pont diviseur : il transforme une résistance qui change avec la température en une tension qui change.' },
        { piece: { id: 'ctn', type: 'ctn', a: 'b3', b: 'b5' }, titre: 'Posez la thermistance CTN', texte: 'Elle n’a pas de sens non plus. Une patte rejoint la colonne de la résistance.',
          pourquoi: 'La CTN est le capteur : sa résistance diminue quand la température augmente. Les 5 trous d’une même colonne sont reliés entre eux sous la plaque : les deux pièces se touchent donc par la colonne 5.' },
        { piece: { id: 'f5v', type: 'fil', couleur: 'rouge', a: 'P:5V', b: 'a3' }, titre: 'Fil rouge : de « 5V » à la CTN', texte: 'La carte doit être débranchée de l’ordinateur pendant le câblage.',
          pourquoi: 'La broche 5V alimente le pont diviseur.' },
        { piece: { id: 'fa0', type: 'fil', couleur: 'jaune', a: 'P:A0', b: 'a5' }, titre: 'Fil jaune : de « A0 » au point du milieu', texte: 'C’est le fil qui apporte la mesure à la carte.',
          pourquoi: 'A0 est une entrée analogique : elle lit la tension aux bornes de la résistance et la transforme en un nombre de 0 à 1023.' },
        { piece: { id: 'fgnd', type: 'fil', couleur: 'noir', a: 'P:GND', b: 'a9' }, titre: 'Fil noir : de « GND » à la résistance', texte: 'Dernier fil : le montage est complet.',
          pourquoi: 'GND est la masse, le 0 V. Il ferme le circuit.' }
      ],
      vigilance: 'Câbler carte débranchée. Ne pas plonger la CTN nue dans un liquide. La formule de température vient de l’étalonnage de la CTN du lycée Argouges : avec une autre CTN, écart possible de quelques degrés.',
      avertissement: 'La température vient de l’étalonnage d’une CTN de 10 kΩ précise : avec la vôtre, elle peut s’écarter de quelques degrés. Comparez une fois à un thermomètre.',
      geste: 'Pincez la CTN entre deux doigts : la valeur doit monter.',
      // valeurs : toutes les températures reçues
      juger(valeurs) {
        const T = mediane(valeurs.slice(-3));
        if (T < -50) return { etat: 'non', valeur: T, texte: 'La carte ne « voit » pas la CTN. Vérifiez le fil rouge (5V) et les deux pattes de la CTN : enfoncez-les bien.' };
        if (T > 80) return { etat: 'non', valeur: T, texte: 'La mesure est bloquée en haut. Vérifiez la résistance et le fil noir (GND).' };
        if (T < 5 || T > 40) return { etat: 'non', valeur: T, texte: virgule(T, 1) + ' °C, c’est étrange pour une salle. Vérifiez que le fil jaune va bien de A0 à la colonne 5.' };
        const bas = Math.min(...valeurs.slice(-60).filter(v => v > 5 && v < 40));
        if (valeurs[valeurs.length - 1] - bas >= 1) return { etat: 'ok', valeur: valeurs[valeurs.length - 1], texte: virgule(valeurs[valeurs.length - 1], 1) + ' °C : la valeur monte quand vous chauffez la CTN. Tout marche.' };
        return { etat: 'action', valeur: T, texte: '« ' + virgule(T, 1) + ' °C » : ça ressemble à la pièce ? Pincez la CTN entre deux doigts : la valeur doit monter.' };
      }
    },
    {
      id: 'tension', nom: 'Une tension', capteur: 'réglée avec un potentiomètre (0 à 5 V)', duree: '4 fils et composants à placer',
      programme: 'Mesure_tension', colonne: { nom: 'U', unite: 'V' }, decimales: 2,
      titre: 'Mesure d’une tension', sousTitre: 'Potentiomètre et carte Arduino',
      materiel: [
        'Une carte Arduino Uno (ou compatible) et son câble USB',
        'Une plaque d’essai (plaque à trous, sans soudure)',
        'Un potentiomètre (10 kΩ par exemple)',
        '3 fils avec une pointe à chaque bout (mâle/mâle)'
      ],
      cablage: [
        { piece: { id: 'pot', type: 'pot', a: 'e4', b: 'e6', c: 'f5' }, titre: 'Posez le potentiomètre à cheval sur la rainure', texte: 'Deux pattes d’un côté (ligne e, colonnes 4 et 6), la patte seule en face (ligne f, colonne 5). Si la patte seule est vers vous ou loin de vous, c’est pareil : c’est elle qui va en f5. Si le vôtre est plus gros, gardez chaque fil dans la colonne et la moitié de plaque de sa patte.',
          pourquoi: 'Un potentiomètre est un pont diviseur réglable : en tournant le bouton, on choisit la tension de la patte du milieu.' },
        { piece: { id: 'f5v', type: 'fil', couleur: 'rouge', a: 'P:5V', b: 'b4' }, titre: 'Fil rouge : de « 5V » à la patte de la colonne 4', texte: 'La carte doit être débranchée de l’ordinateur pendant le câblage.',
          pourquoi: 'La broche 5V alimente le potentiomètre.' },
        { piece: { id: 'fgnd', type: 'fil', couleur: 'noir', a: 'P:GND', b: 'b6' }, titre: 'Fil noir : de « GND » à la patte de la colonne 6', texte: 'La patte du milieu reste libre pour le moment.',
          pourquoi: 'GND est la masse, le 0 V. Il ferme le circuit.' },
        { piece: { id: 'fa0', type: 'fil', couleur: 'jaune', a: 'P:A0', b: 'i5' }, titre: 'Fil jaune : de « A0 » à la patte seule', texte: 'Sous la rainure, dans la colonne 5. C’est le fil qui apporte la mesure. Le montage est complet.',
          pourquoi: 'A0 est une entrée analogique : elle lit la tension et la transforme en un nombre de 0 à 1023. Jamais plus de 5 V sur cette entrée.' }
      ],
      vigilance: 'Câbler carte débranchée. Jamais plus de 5 V (ni de tension négative) sur l’entrée A0.',
      avertissement: '',
      geste: 'Tournez le bouton d’un bout à l’autre.',
      juger(valeurs) {
        const v = valeurs[valeurs.length - 1], r = valeurs.slice(-60);
        if (Math.max(...r) - Math.min(...r) >= 1) return { etat: 'ok', valeur: v, texte: virgule(v, 2) + ' V : la valeur suit le bouton. Tout marche.' };
        return { etat: 'action', valeur: v, texte: '« ' + virgule(v, 2) + ' V ». Tournez le bouton d’un bout à l’autre : la valeur doit changer. Si elle ne bouge pas, vérifiez le fil jaune (patte du milieu).' };
      }
    }
    ,
    {
      id: 'lumiere', nom: 'La lumière', capteur: 'avec une photorésistance (mesure une tension, pas des lux)', duree: '5 fils et composants à placer',
      programme: 'Mesure_lumiere', colonne: { nom: 'U lumière', unite: 'V' }, decimales: 2,
      titre: 'Mesure de la lumière', sousTitre: 'Photorésistance et carte Arduino',
      materiel: [
        'Une carte Arduino Uno (ou compatible) et son câble USB',
        'Une plaque d’essai (plaque à trous, sans soudure)',
        'Une photorésistance (LDR)',
        'Une résistance de 10 kΩ (anneaux marron, noir, orange)',
        '3 fils avec une pointe à chaque bout (mâle/mâle)'
      ],
      cablage: [
        { piece: { id: 'r', type: 'res', R: 10000, a: 'd5', b: 'd9' }, titre: 'Posez la résistance de 10 kΩ', texte: 'Elle n’a pas de sens : les deux pattes sont interchangeables.',
          pourquoi: 'La carte ne sait lire qu’une tension. La résistance et la photorésistance forment un pont diviseur : il transforme une résistance qui change avec la lumière en une tension qui change.' },
        { piece: { id: 'ldr', type: 'ldr', a: 'b3', b: 'b5' }, titre: 'Posez la photorésistance', texte: 'Elle n’a pas de sens non plus. Une patte rejoint la colonne de la résistance.',
          pourquoi: 'La photorésistance est le capteur : sa résistance diminue quand elle reçoit plus de lumière. Les 5 trous d’une même colonne sont reliés entre eux sous la plaque.' },
        { piece: { id: 'f5v', type: 'fil', couleur: 'rouge', a: 'P:5V', b: 'a3' }, titre: 'Fil rouge : de « 5V » à la photorésistance', texte: 'La carte doit être débranchée de l’ordinateur pendant le câblage.',
          pourquoi: 'La broche 5V alimente le pont diviseur.' },
        { piece: { id: 'fa0', type: 'fil', couleur: 'jaune', a: 'P:A0', b: 'a5' }, titre: 'Fil jaune : de « A0 » au point du milieu', texte: 'C’est le fil qui apporte la mesure à la carte.',
          pourquoi: 'A0 est une entrée analogique : elle lit la tension aux bornes de la résistance. Plus il y a de lumière, plus cette tension est grande.' },
        { piece: { id: 'fgnd', type: 'fil', couleur: 'noir', a: 'P:GND', b: 'a9' }, titre: 'Fil noir : de « GND » à la résistance', texte: 'Dernier fil : le montage est complet.',
          pourquoi: 'GND est la masse, le 0 V. Il ferme le circuit.' }
      ],
      vigilance: 'Câbler carte débranchée. La tension mesurée croît avec l’éclairement mais n’est pas proportionnelle : ce n’est pas une mesure en lux (capteur non étalonné).',
      avertissement: 'On mesure une tension qui monte avec la lumière, pas un éclairement en lux : la photorésistance n’est pas étalonnée et la relation n’est pas proportionnelle.',
      geste: 'Couvrez la photorésistance avec la main : la valeur doit baisser.',
      juger(valeurs) {
        const v = valeurs[valeurs.length - 1], r = valeurs.slice(-60), m = mediane(valeurs.slice(-3));
        if (m < 0.02) return { etat: 'non', valeur: v, texte: 'La carte ne reçoit rien. Vérifiez le fil rouge (5V) et les deux pattes de la photorésistance.' };
        if (m > 4.98) return { etat: 'non', valeur: v, texte: 'La mesure est bloquée en haut. Vérifiez la résistance et le fil noir (GND).' };
        if (Math.max(...r) - Math.min(...r) >= 0.5) return { etat: 'ok', valeur: v, texte: virgule(v, 2) + ' V : la valeur change avec la lumière. Tout marche.' };
        return { etat: 'action', valeur: v, texte: '« ' + virgule(v, 2) + ' V ». Couvrez la photorésistance avec la main : la valeur doit baisser. Si elle ne bouge pas, vérifiez le fil jaune.' };
      }
    }
  ];

  // Les trois feux de l'essai. o : { branchee, muette (rien reçu depuis 6 s), titres : « a;b », nbColonnes, illisible, valeurs : grandeur mesurée }
  function essai(recette, o) {
    const attente = texte => ({ etat: 'attente', texte });
    const carte = attente('Branchez la carte avec son câble USB, puis cliquez sur « Brancher la carte ».');
    const prog = attente('En attente de la carte.'), valeur = attente('En attente du programme.');
    const feux = { carte, programme: prog, valeur };
    if (!o.branchee) return feux;
    if (o.illisible) {
      feux.carte = { etat: 'ok', texte: 'Carte trouvée.' };
      feux.programme = { etat: 'non', texte: 'La carte envoie des caractères bizarres : c’est sans doute un autre programme. Renvoyez celui de l’étape précédente.' };
      return feux;
    }
    if (!o.nbColonnes && o.texteSeul) {
      feux.carte = { etat: 'ok', texte: 'Carte trouvée.' };
      feux.programme = { etat: 'non', texte: 'La carte envoie autre chose : elle a sans doute gardé un ancien programme. Renvoyez celui de l’étape précédente.' };
      return feux;
    }
    if (!o.nbColonnes) {
      feux.carte = o.muette ? { etat: 'non', texte: 'La carte est branchée mais n’envoie rien. Le logiciel Arduino a-t-il bien écrit « Téléversement terminé » ?' } : attente('Carte branchée, elle démarre…');
      return feux;
    }
    feux.carte = { etat: 'ok', texte: 'Carte trouvée.' };
    const attendu = recette.colonne.nom + ' (' + recette.colonne.unite + ')';
    const titres = String(o.titres || '').split(';').map(s => s.trim()).filter(Boolean);
    if (o.nbColonnes !== 2 || (titres.length && titres[1] !== attendu)) {
      feux.programme = { etat: 'non', texte: 'La carte envoie autre chose : elle a sans doute gardé un ancien programme. Renvoyez celui de l’étape précédente.' };
      return feux;
    }
    feux.programme = { etat: 'ok', texte: 'Programme reconnu.' };
    if (o.valeurs.length >= 3) feux.valeur = recette.juger(o.valeurs);
    else feux.valeur = attente('Premières mesures en cours…');
    return feux;
  }

  // brouillon de l'assistant « J'ai mon montage » : la dernière partie (noms, part des élèves, lien) est la même
  function brouillon(recette, programme) {
    const M = recette.cablage.map((e, i) => (i + 1) + '. ' + e.titre).join(' ; ');
    return {
      titre: recette.titre, sousTitre: recette.sousTitre,
      colonnes: [{ nom: 't', unite: 's', masquee: false }, { nom: recette.colonne.nom, unite: recette.colonne.unite, masquee: false }],
      matos: recette.materiel.join(' ; '), cablage: M, vigilance: recette.vigilance, programme: programme || ''
    };
  }

  const API = { RECETTES, essai, brouillon };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.Recettes = API;
})(typeof window !== 'undefined' ? window : globalThis);
