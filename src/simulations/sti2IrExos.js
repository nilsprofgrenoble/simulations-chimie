// Exercices de terminale STI2D « Ondes électromagnétiques » (TP transmission). Préfixe : sti2tpir-. Les S'APP ne calculent jamais.
export const STI2TPIR_DOM = 'TP transmission d’un message (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2TPIR_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, support) => ({ type: 'sti2Ir', titre, support });

export const STI2TPIR_SIT = [
  { id: 'sti2tpir-sapp-alarme', domaine: STI2TPIR_DOM, niveau: 1, titre: 'L’alarme de la cave',
    construire: () => ({
      enonce: 'Un capteur d’inondation est dans la cave. L’alarme est à l’étage, derrière deux planchers. Le capteur pèse 80 g et envoie un court message toutes les heures.',
      schema: dessin('La liaison', 'radio'),
      etapes: [
        { id: 'contrainte', titre: 'La contrainte', q: 'Quelle contrainte décide du support ?', aide: 'Les deux boîtiers ne se voient pas.',
          o: [V('Les planchers à traverser', 'Il faut un signal qui passe les obstacles.'), F('La couleur du capteur', 'Elle est sans effet.'), F('La masse de l’alarme', 'Elle est sans effet.')] },
        { id: 'support', titre: 'Le support', q: 'Quel support convient ?', aide: 'Il faut passer à travers.',
          o: [V('L’onde radio', 'Elle traverse murs et planchers.'), F('L’infrarouge', 'Un plancher l’arrête.'), F('Un faisceau lumineux visible', 'Arrêté aussi par le plancher.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à choisir ?', aide: 'On choisit le support selon le trajet.',
          o: [F('Les deux planchers', 'Ils décident du support.'), F('Le message court', 'Il indique un faible débit.'), V('La masse de 80 g', 'Elle ne change pas le trajet du signal.')] },
      ] }) },
  { id: 'sti2tpir-sapp-hopital', domaine: STI2TPIR_DOM, niveau: 1, titre: 'La salle d’imagerie',
    construire: () => ({
      enonce: 'Une salle d’imagerie médicale crée de forts champs magnétiques. Il faut transporter de grandes images vers un bureau à 40 m. La salle mesure 30 m².',
      schema: dessin('La liaison', 'fibre'),
      etapes: [
        { id: 'contrainte', titre: 'La contrainte', q: 'Quelle contrainte vient de la salle ?', aide: 'Les champs perturbent certains signaux.',
          o: [V('Éviter les perturbations électromagnétiques', 'Les champs forts perturbent fils et radio.'), F('Éviter la lumière du jour', 'Ce n’est pas le problème.'), F('Éviter le bruit des patients', 'Sans rapport avec la transmission.')] },
        { id: 'support', titre: 'Le support', q: 'Quel support convient le mieux ?', aide: 'La lumière n’est pas perturbée par les champs.',
          o: [V('La fibre optique', 'La lumière dans la fibre ignore ces champs.'), F('Un fil de cuivre nu', 'Il capte des parasites.'), F('Un module radio', 'Il serait perturbé.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au choix ?', aide: 'Le choix dépend de la distance, des champs et des images.',
          o: [F('La distance de 40 m', 'La liaison doit la couvrir.'), F('La taille des images', 'Elle impose un bon débit.'), V('La surface de 30 m²', 'Elle ne change pas la liaison.')] },
      ] }) },
];

export const STI2TPIR_ANA = [
  { id: 'sti2tpir-ana-ir', domaine: STI2TPIR_DOM, titre: 'La main devant la télécommande',
    enonce: 'Une main opaque se place devant la diode infrarouge d’une télécommande.',
    schema: dessin('La liaison infrarouge', 'infrarouge'),
    q: 'Le téléviseur :', options: [F('reçoit comme avant', 'La main arrête le faisceau.'), V('ne reçoit presque plus rien', 'L’infrarouge est arrêté par l’objet opaque.'), F('reçoit plus fort qu’avant', 'La main ne l’amplifie pas.')],
    justification: { q: 'Pourquoi la radio ferait-elle autrement ?', options: [
      F('les ondes radio sont des sons qui passent', 'Ce sont des ondes électromagnétiques.'), V('les ondes radio traversent mieux ce type d’objet', 'Leur grande longueur d’onde aide.'), F('les ondes radio se déplacent dix fois plus vite', 'Elles vont à la même célérité.')] } },
  { id: 'sti2tpir-ana-pli', domaine: STI2TPIR_DOM, titre: 'La fibre écrasée',
    enonce: 'Une fibre optique est pliée très serré.',
    schema: dessin('La fibre', 'fibre'),
    q: 'Le signal à la sortie :', options: [V('diminue fortement', 'La lumière s’échappe au coude.'), F('ne change pas', 'La réflexion totale est rompue.'), F('devient plus intense', 'Aucune énergie n’est ajoutée.')],
    justification: { q: 'Que se passe-t-il au coude ?', options: [
      F('la fibre devient un aimant qui retient la lumière', 'Une fibre n’aimante pas la lumière.'), F('la lumière change de couleur et disparaît', 'La couleur ne change pas.'), V('la lumière n’est plus totalement réfléchie', 'Elle sort dans la gaine.')] } },
  { id: 'sti2tpir-ana-loin', domaine: STI2TPIR_DOM, titre: 'La télécommande au loin',
    enonce: 'On éloigne l’émetteur infrarouge de 1 m à 10 m.',
    schema: dessin('La liaison infrarouge', 'infrarouge'),
    q: 'Le niveau reçu :', options: [F('reste identique', 'Le faisceau s’étale.'), F('augmente', 'Plus loin, c’est plus faible.'), V('devient beaucoup plus faible', 'La lumière s’étale avec la distance.')],
    justification: { q: 'Quelle conséquence ?', options: [
      V('le récepteur peut ne plus décoder le message', 'Sous le seuil, il est perdu.'), F('le message est lu deux fois plus vite', 'La distance ne change pas le débit.'), F('le code change avec la distance seule', 'Le code est fixé.')] } },
  { id: 'sti2tpir-ana-code', domaine: STI2TPIR_DOM, titre: 'Deux codes différents',
    enonce: 'L’émetteur code « 1011 » mais le récepteur attend un autre code.',
    schema: dessin('La liaison', 'radio'),
    q: 'Le récepteur :', options: [F('exécute quand même l’ordre', 'Il ne le reconnaît pas.'), V('reçoit le signal mais ne le comprend pas', 'Il lui faut le même code.'), F('ne reçoit aucun signal', 'Le signal arrive.')],
    justification: { q: 'Que doivent partager les deux ?', options: [
      F('la même pile électrique et le même boîtier', 'Ce n’est pas nécessaire.'), F('la même couleur et la même masse', 'Sans rapport.'), V('le même code pour les 0 et les 1', 'Sinon le message est illisible.')] } },
];

export const STI2TPIR_VAL = [
  P({ id: 'sti2tpir-val-ir', titre: 'L’infrarouge à travers un mur', plausible: false,
    enonce: 'Un élève dit qu’une télécommande infrarouge commande un appareil à travers un mur.',
    schema: dessin('La liaison infrarouge', 'infrarouge'),
    reperes: [['Mur', 'objet opaque'], ['Radio', 'traverse les cloisons']],
    estimation: { q: 'Que reçoit-on derrière un mur ?', aide: 'L’infrarouge ressemble à la lumière.', conclusion: 'Rien ne passe : le mur arrête l’infrarouge.', options: [
      V('Un signal nul', 'Le mur est opaque.'), F('Un signal plus fort', 'Le mur ne l’amplifie pas.'), F('Un signal intact', 'Le mur l’arrête.')] },
    ver: 'L’affirmation est fausse.',
    q2: 'Quel support employer à la place ?',
    options: [F('une lampe plus puissante, en lumière visible', 'Elle ne traverse pas non plus.'), V('une onde radio, qui traverse les cloisons', 'C’est le bon choix.'), F('un fil infrarouge, plus fin que l’air', 'Cela n’existe pas.')] }),
  P({ id: 'sti2tpir-val-t', titre: 'Quatre secondes', plausible: true,
    enonce: 'Un élève annonce 4 s pour envoyer 16 000 bits à 4 000 bit/s.',
    schema: dessin('La liaison', 'fibre'),
    reperes: [['Relation', 't = N divisé par D'], ['Unités', 'bits et bit/s']],
    estimation: { q: 'Que vaut 16 000 divisé par 4 000 ?', aide: 'Nombre de bits sur le débit.', conclusion: 'La durée est de 4 s.', options: [
      V('4 s', '16 000 sur 4 000.'), F('0,25 s', 'Le rapport est inversé.'), F('64 000 000 s', 'C’est un produit.')] },
    ver: 'La durée est plausible.',
    q2: 'Comment la réduire ?',
    options: [F('utiliser un fichier plus lourd à envoyer', 'La durée augmenterait.'), F('placer le récepteur plus loin du message', 'La durée ne baisse pas.'), V('augmenter le débit de la liaison', 'Plus de bits par seconde.')] }),
  P({ id: 'sti2tpir-val-l', titre: 'La longueur d’onde à 300 MHz', plausible: false,
    enonce: 'Pour 300 MHz, un élève annonce une longueur d’onde de 100 m.',
    schema: dessin('La liaison radio', 'radio'),
    reperes: [['Célérité', '3,0 × 10⁸ m/s'], ['Relation', 'λ = c divisé par f']],
    estimation: { q: 'Quelle longueur d’onde attendre ?', aide: '300 MHz = 3,0 × 10⁸ Hz.', conclusion: 'λ vaut 1 m.', options: [
      F('Environ 100 m', 'C’est la confusion MHz-Hz.'), F('Environ 1 mm', 'Ce serait 300 GHz.'), V('Environ 1 m', 'Une célérité divisée par 3,0 × 10⁸.')] },
    ver: 'La valeur est fausse.',
    q2: 'D’où peut venir l’erreur ?',
    options: [V('d’une mauvaise conversion des mégahertz', '1 MHz vaut 10⁶ Hz.'), F('d’un récepteur placé derrière un mur', 'La longueur d’onde n’en dépend pas.'), F('d’un message codé sur trop de bits', 'Le code ne change pas λ.')] }),
];
