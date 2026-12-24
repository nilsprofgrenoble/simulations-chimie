// Exercices de première STI2D, « Ondes sonores » (TP ultrasons). Préfixe : sti1tpus-. Les S'APP ne calculent jamais.
export const STI1TPUS_DOM = 'TP ultrasons et guide d’onde (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1TPUS_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, objet) => ({ type: 'sti1Us', titre, objet });

export const STI1TPUS_SIT = [
  { id: 'sti1tpus-sapp-recul', domaine: STI1TPUS_DOM, niveau: 1, titre: 'Le capteur de recul',
    construire: () => ({
      enonce: 'Un capteur de recul d’une voiture de 1 400 kg émet une salve ultrasonore à 40 kHz. L’écho sur un mur revient 6 ms plus tard. La célérité du son est de 340 m/s.',
      schema: dessin('Émetteur et récepteur', 'delai'),
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on connaître ?', aide: 'Le capteur prévient avant de toucher le mur.',
          o: [V('La distance au mur', 'C’est ce que le capteur doit afficher.'), F('La masse de la voiture', 'Elle est donnée et inutile.'), F('La fréquence du son', 'Elle est déjà connue.')] },
        { id: 'trajet', titre: 'Le trajet', q: 'Que fait la salve pendant les 6 ms ?', aide: 'Il y a un écho.',
          o: [F('Elle va seulement jusqu’au mur', 'L’écho doit aussi revenir.'), V('Elle fait l’aller et le retour', 'La distance au mur est la moitié.'), F('Elle reste dans le capteur', 'Elle se propage dans l’air.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas au calcul ?', aide: 'La distance vient de la célérité et du retard.',
          o: [F('Les 6 ms de retard', 'Elles donnent la durée du trajet.'), F('La célérité de 340 m/s', 'Elle relie durée et distance.'), V('La masse de 1 400 kg', 'Elle ne joue aucun rôle.')] },
      ] }) },
  { id: 'sti1tpus-sapp-parking', domaine: STI1TPUS_DOM, niveau: 1, titre: 'La cloison du studio',
    construire: () => ({
      enonce: 'Un studio de 30 m² doit moins résonner. On compare un panneau de mousse et un panneau de métal placés devant un émetteur, à 20 °C.',
      schema: dessin('Une plaque devant l’émetteur', 'obstacle'),
      etapes: [
        { id: 'phenomene', titre: 'Le phénomène voulu', q: 'Que doit faire le bon panneau ?', aide: 'La résonance vient des réflexions.',
          o: [V('Absorber le son', 'Il limite les réflexions.'), F('Réfléchir le son', 'La pièce résonnerait plus.'), F('Transmettre tout le son', 'Il ne servirait à rien ici.')] },
        { id: 'mesure', titre: 'La mesure', q: 'Que mesurer devant le panneau ?', aide: 'On veut savoir ce qui repart.',
          o: [F('La température du panneau', 'Elle n’est pas utile.'), V('L’amplitude réfléchie', 'Elle doit être faible.'), F('La masse du panneau', 'Elle ne dit rien du son.')] },
        { id: 'tri', titre: 'La donnée inutile', q: 'Quelle donnée ne sert pas à choisir ?', aide: 'Le choix dépend du matériau.',
          o: [F('La nature du panneau', 'C’est le critère.'), F('Le son renvoyé', 'C’est la mesure.'), V('La surface de 30 m²', 'Elle ne change pas le comportement du matériau.')] },
      ] }) },
];

export const STI1TPUS_ANA = [
  { id: 'sti1tpus-ana-distance', domaine: STI1TPUS_DOM, titre: 'Plus loin, plus tard',
    enonce: 'On double la distance entre l’émetteur et le récepteur d’ultrasons.',
    schema: dessin('Le montage', 'delai'),
    q: 'Le retard entre les deux salves :', options: [V('double aussi', 'La célérité ne change pas.'), F('reste le même', 'Le trajet est plus long.'), F('est divisé par deux', 'La salve met plus de temps.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la fréquence du son double aussi', 'La fréquence est fixée par l’émetteur.'), V('parce que la célérité reste la même dans l’air', 'La durée est proportionnelle à la distance.'), F('parce que l’amplitude reçue devient plus faible', 'L’amplitude ne fixe pas la durée.')] } },
  { id: 'sti1tpus-ana-dix', domaine: STI1TPUS_DOM, titre: 'Mesurer dix longueurs d’onde',
    enonce: 'On mesure la distance de 10 longueurs d’onde au lieu d’une seule.',
    schema: dessin('Le montage', 'delai'),
    q: 'La valeur de λ obtenue est :', options: [F('moins précise', 'L’erreur de lecture est partagée.'), V('plus précise', 'La même erreur est divisée par 10.'), F('forcément dix fois plus grande', 'On divise ensuite par 10.')],
    justification: { q: 'Quelle idée le montre ?', options: [
      F('la célérité du son augmente avec la distance', 'La célérité ne dépend pas de la distance.'), F('la fréquence devient dix fois plus faible', 'La fréquence est inchangée.'), V('l’incertitude de lecture est divisée par dix', 'La lecture porte sur dix fois plus.')] } },
  { id: 'sti1tpus-ana-metal', domaine: STI1TPUS_DOM, titre: 'Derrière le métal',
    enonce: 'Une plaque de métal est placée entre l’émetteur et le récepteur.',
    schema: dessin('La plaque', 'obstacle'),
    q: 'Le récepteur placé derrière reçoit :', options: [F('plus qu’avant', 'La plaque arrête l’onde.'), F('exactement autant', 'La plaque s’interpose.'), V('presque rien', 'Le métal réfléchit.')],
    justification: { q: 'Où retrouve-t-on l’onde ?', options: [
      V('du côté de l’émetteur, après réflexion', 'Elle repart vers l’arrière.'), F('dans le métal, qui la garde en réserve', 'Le métal ne stocke pas l’onde.'), F('au-delà du récepteur, plus loin encore', 'Elle ne traverse presque pas.')] } },
  { id: 'sti1tpus-ana-tube', domaine: STI1TPUS_DOM, titre: 'Un tube plus long',
    enonce: 'On compare le signal reçu à 80 cm avec un tube et sans tube.',
    schema: dessin('Le guide d’onde', 'tube'),
    q: 'Avec le tube, le signal reçu est :', options: [V('plus fort', 'L’onde ne s’étale pas.'), F('plus faible', 'Le tube concentre l’onde.'), F('toujours nul', 'L’onde passe dans l’air du tube.')],
    justification: { q: 'Quel autre objet joue ce rôle ?', options: [
      F('le microphone, pour les signaux électriques', 'C’est un capteur.'), V('la fibre optique, pour la lumière', 'Elle garde la lumière à l’intérieur.'), F('le haut-parleur, pour les courants faibles', 'C’est un émetteur.')] } },
];

export const STI1TPUS_VAL = [
  P({ id: 'sti1tpus-val-c', titre: 'Le son à 34 m/s', plausible: false,
    enonce: 'Un élève annonce une célérité du son dans l’air de 34 m/s.',
    schema: dessin('Le montage', 'delai'),
    reperes: [['Son dans l’air', 'environ 340 m/s'], ['Son dans l’eau', 'environ 1 500 m/s']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Un éclair se voit avant qu’on l’entende.', conclusion: 'La célérité est de quelques centaines de m/s.', options: [
      V('Environ 340 m/s', 'Valeur connue dans l’air.'), F('Environ 34 m/s', 'C’est la vitesse d’une voiture.'), F('Environ 3 × 10⁸ m/s', 'C’est la lumière.')] },
    ver: 'La valeur est dix fois trop faible.',
    q2: 'D’où peut venir l’erreur ?',
    options: [F('il a utilisé une fréquence trop basse', 'La célérité ne dépend pas de la fréquence.'), F('il a mis le récepteur à côté du tube', 'Cela change l’amplitude.'), V('il a mal converti les centimètres en mètres', '68 cm valent 0,68 m.')] }),
  P({ id: 'sti1tpus-val-lambda', titre: 'λ de 8,5 mm', plausible: true,
    enonce: 'À 40 kHz, un élève mesure une longueur d’onde de 8,5 mm.',
    schema: dessin('Le montage', 'delai'),
    reperes: [['Relation', 'λ = c divisé par f'], ['Célérité', '340 m/s']],
    estimation: { q: 'Que vaut 340 divisé par 40 000 ?', aide: 'Fréquence en hertz.', conclusion: '0,0085 m, soit 8,5 mm.', options: [
      F('8,5 m', 'Ce serait un son grave.'), V('8,5 mm', '340 sur 40 000.'), F('8,5 µm', 'Trop petit pour un son.')] },
    ver: 'La mesure est plausible.',
    q2: 'Comment la rendre plus précise ?',
    options: [V('mesurer dix longueurs d’onde puis diviser', 'La lecture est partagée.'), F('mesurer avec une règle moins graduée', 'Ce serait pire.'), F('augmenter la tension de l’émetteur', 'La longueur d’onde n’en dépend pas.')] }),
  P({ id: 'sti1tpus-val-echo', titre: 'Un mur à 2 m', plausible: false,
    enonce: 'Un écho revient 6 ms après l’émission. Un élève annonce un mur à 2,04 m.',
    schema: dessin('Le montage', 'delai'),
    reperes: [['Écho', 'aller puis retour'], ['Célérité', '340 m/s']],
    estimation: { q: 'Quelle distance pour le mur ?', aide: 'La distance totale est 340 × 0,006.', conclusion: 'La distance totale est 2,04 m, le mur à 1,02 m.', options: [
      F('Environ 4 m', 'Ce serait le double du trajet.'), F('Environ 2 m', 'C’est tout l’aller-retour.'), V('Environ 1 m', 'La moitié du trajet total.')] },
    ver: 'La distance est deux fois trop grande.',
    q2: 'Quelle étape a été oubliée ?',
    options: [F('la conversion de la fréquence en hertz', 'Elle ne sert pas ici.'), V('la division par deux pour l’aller-retour', 'L’écho fait deux trajets.'), F('la température de la pièce de mesure', 'Elle change peu la célérité.')] }),
];
