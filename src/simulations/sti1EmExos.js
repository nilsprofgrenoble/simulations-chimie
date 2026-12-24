// Exercices de première STI2D, chapitre « Ondes électromagnétiques ». Préfixe : sti1em-.
// Ils accompagnent la simulation 493 ; les S'APP ne calculent jamais.
// Capacités (BO, 1re STI2D ; jamais affichées à l'élève) : ordonner les domaines ; visible ; célérité ; sources ; laser ; risques.
export const STI1EM_DOM = 'Ondes électromagnétiques (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1EM_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Em', vue, titre, ...plus });

export const STI1EM_SIT = [
  { id: 'sti1em-sapp-telemetre', domaine: STI1EM_DOM, niveau: 1, titre: 'La fiche d’un télémètre',
    construire: () => ({
      enonce: 'La fiche d’un télémètre indique : « Longueur d’onde : 905 nm. Puissance : 1 mW. Divergence : 2 mrad. Alimentation : 9 V. Masse : 250 g. » Un géomètre vise un mur à 40 m et veut la largeur de la tache.',
      schema: dessin('laser', 'Le faisceau du télémètre', { d: 40, th: 2 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche le géomètre, et en quelle unité ?', aide: 'Lisez la dernière phrase.',
          o: [F('Une longueur d’onde, en nanomètres', 'Elle est donnée sur la fiche.'), V('Le diamètre de la tache, en mètres', 'C’est la largeur du faisceau sur le mur.'), F('Une puissance reçue, en watts', 'Aucune question sur la puissance.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'La largeur vient de l’écartement du faisceau et du chemin parcouru.',
          o: [F('La distance et la puissance', 'La puissance ne change pas la largeur.'), F('La longueur d’onde et la tension', 'La tension alimente seulement l’appareil.'), V('La distance et la divergence', 'Le faisceau s’écarte d’un angle au fil du trajet.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la divergence pour la suite ?', aide: 'Le radian est l’unité à utiliser.',
          o: [V('θ = 0,002 rad', '1 mrad vaut 0,001 rad.'), F('θ = 2 rad', 'Le préfixe milli a été oublié.'), F('θ = 0,2 rad', 'La conversion est fausse d’un facteur cent.')] },
      ],
      retenir: ['La divergence mesure l’écartement du faisceau.', '1 mrad vaut 0,001 rad.'],
    }) },
  { id: 'sti1em-sapp-wifi', domaine: STI1EM_DOM, niveau: 1, titre: 'La notice d’une box',
    construire: () => ({
      enonce: 'La notice d’une box indique : « Wi-Fi à 5 GHz. Puissance émise : 0,2 W. Portée en intérieur : 30 m. Masse : 400 g. » Une élève veut la longueur d’onde des ondes émises.',
      schema: dessin('spectre', 'L’échelle des ondes'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche l’élève, et en quelle unité ?', aide: 'Lisez la dernière phrase.',
          o: [F('Une fréquence, en hertz', 'Elle est donnée dans la notice.'), F('Une portée, en mètres', 'Elle est donnée aussi.'), V('Une longueur d’onde, en mètres', 'C’est la distance d’un motif de l’onde.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée de la notice faut-il garder ?', aide: 'La longueur d’onde dépend de la vitesse de l’onde et du nombre de motifs par seconde.',
          o: [F('La portée de 30 m', 'Ce n’est pas la longueur d’un motif.'), V('La fréquence de 5 GHz', 'Avec la célérité dans le vide, connue.'), F('La puissance de 0,2 W', 'Elle ne change pas la longueur d’onde.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment écrire la fréquence en hertz ?', aide: 'Giga veut dire un milliard.',
          o: [F('f = 5 × 10⁶ Hz', '10⁶ correspond à méga.'), V('f = 5 × 10⁹ Hz', 'Un gigahertz vaut un milliard de hertz.'), F('λ = 5 × 10⁹ Hz', 'λ est une longueur, pas une fréquence.')] },
      ],
      retenir: ['1 GHz = 10⁹ Hz.', 'La portée n’est pas la longueur d’onde.'],
    }) },
];

export const STI1EM_ANA = [
  { id: 'sti1em-ana-frequence', domaine: STI1EM_DOM, titre: 'Changer de station',
    enonce: 'Un récepteur de radio passe de la fréquence 100 MHz à la fréquence 200 MHz.',
    schema: dessin('spectre', 'Les ondes électromagnétiques'),
    q: 'Que devient la longueur d’onde reçue ?', options: [
      F('Elle est multipliée par deux', 'λ et f varient en sens contraire.'), V('Elle est divisée par deux', 'À célérité égale, deux fois plus de motifs par seconde.'), F('Elle ne change pas', 'La fréquence a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      V('les ondes vont toujours à la même vitesse', 'Dans le vide, c ne dépend pas de la fréquence.'), F('les hautes fréquences portent plus de puissance', 'La puissance n’intervient pas ici.'), F('l’onde va deux fois plus vite', 'La célérité reste c.')] } },
  { id: 'sti1em-ana-chauffe', domaine: STI1EM_DOM, titre: 'Un filament plus chaud',
    enonce: 'La température d’un filament de lampe passe de 2000 K à 3000 K.',
    schema: dessin('source', 'Une lampe à filament', { k: 'filament' }),
    q: 'Que devient le sommet du spectre émis ?', options: [
      F('Il va vers les grandes longueurs d’onde', 'C’est l’inverse.'), F('Il reste à la même longueur d’onde', 'Le sommet dépend de la température.'), V('Il se rapproche de la lumière visible', 'Le sommet va vers les courtes longueurs d’onde.')],
    justification: { q: 'Pourquoi ?', options: [
      F('une lampe plus chaude libère un autre gaz', 'Un filament n’est pas un gaz.'), V('plus chaud, un corps émet à λ plus courte', 'La couleur tire vers le bleu.'), F('la tension impose toujours la couleur', 'C’est la température qui compte.')] } },
  { id: 'sti1em-ana-distance', domaine: STI1EM_DOM, titre: 'Le mur recule',
    enonce: 'Un pointeur laser éclaire un mur situé à 10 m. On remplace ce mur par un autre placé à 20 m.',
    schema: dessin('laser', 'Un pointeur laser', { d: 10, th: 1 }),
    q: 'Que devient le diamètre de la tache ?', options: [
      V('Il est à peu près doublé', 'La divergence écarte le faisceau avec la distance.'), F('Il reste à peu près le même', 'Le faisceau s’écarte un peu.'), F('Il est divisé par deux', 'La tache grandit avec la distance.')],
    justification: { q: 'Pourquoi ?', options: [
      F('la puissance du laser est alors doublée', 'La puissance ne change pas.'), F('la longueur d’onde devient plus grande', 'Elle ne dépend pas de la distance.'), V('le faisceau s’écarte d’un angle constant', 'La tache grandit avec la distance.')] } },
  { id: 'sti1em-ana-uv', domaine: STI1EM_DOM, titre: 'Sous la lampe à billets',
    enonce: 'Dans un magasin, on remplace une lampe à DEL blanche par une lampe UV de même puissance pour contrôler les billets.',
    schema: dessin('source', 'La nouvelle lampe', { k: 'uv' }),
    q: 'Que devient le risque pour les yeux de qui fixe la lampe ?', options: [
      F('Il diminue', 'La lampe n’est pas plus sûre.'), V('Il augmente', 'Les ultraviolets peuvent abîmer l’œil.'), F('Il reste le même', 'Le type de rayonnement a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('l’œil voit les ultraviolets mieux que le bleu', 'Il ne les voit pas.'), F('une lampe UV ne chauffe jamais rien', 'La chaleur n’est pas la question.'), V('les UV abîment l’œil sans être bien vus', 'On ne se protège pas instinctivement.')] } },
];

export const STI1EM_VAL = [
  P({ id: 'sti1em-val-fm', titre: 'La longueur d’onde d’une radio', plausible: true,
    enonce: 'Une radio émet à 96 MHz. Un élève annonce que la longueur d’onde des ondes reçues vaut environ 3 m.',
    schema: dessin('spectre', 'Les ondes électromagnétiques'),
    reperes: [['Célérité dans le vide', '3,00 × 10⁸ m/s'], ['Préfixe méga', 'un million']],
    estimation: { q: 'Quel ordre de grandeur pour λ ?', aide: 'Divisez la célérité par la fréquence en hertz.', conclusion: '3,00 × 10⁸ divisé par 96 × 10⁶ donne environ 3,1 m.', options: [
      F('Environ 30 cm', 'C’est dix fois trop petit.'), V('Environ 3 m', '300 divisé par 96 donne 3,1.'), F('Environ 300 m', 'C’est cent fois trop grand.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Pourquoi la fréquence doit-elle être en hertz dans le calcul ?',
    options: [
      F('pour que l’onde aille plus vite', 'La célérité ne change pas.'), F('pour changer le domaine auquel appartient l’onde', 'La nature de l’onde reste la même.'), V('pour obtenir une longueur en mètres', 'Les unités doivent être compatibles.')] }),
  P({ id: 'sti1em-val-laser', titre: 'La tache d’un laser au loin', plausible: false,
    enonce: 'Un laser de divergence 1 mrad vise un mur situé à 100 m. Un élève annonce que la tache mesure 100 m de diamètre.',
    schema: dessin('laser', 'Un laser et un mur', { d: 100, th: 1 }),
    reperes: [['Préfixe milli', 'un millième'], ['Balle de tennis', 'environ 7 cm de large']],
    estimation: { q: 'Quel ordre de grandeur pour la tache ?', aide: 'La divergence est un angle très petit.', conclusion: '100 m × 0,001 rad = 0,10 m, soit 10 cm.', options: [
      F('Environ 1 cm', 'C’est dix fois trop petit.'), F('Environ 1 m', 'C’est dix fois trop grand.'), V('Environ 10 cm', '100 m × 0,001 rad donne 0,10 m.')] },
    ver: 'La tache annoncée est mille fois trop grande.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      V('il a pris 1 mrad pour 1 rad', 'Il a oublié le préfixe milli.'), F('il a divisé la distance par la divergence', 'Le résultat serait bien plus grand.'), F('il a pris la puissance pour la distance', 'La puissance n’est pas donnée.')] }),
  P({ id: 'sti1em-val-visible', titre: 'Une lumière à 1200 nm', plausible: false,
    enonce: 'Une source émet à 1200 nm. Un élève annonce qu’on la voit bien, comme une lumière rouge foncé.',
    schema: dessin('spectre', 'Les ondes électromagnétiques'),
    reperes: [['Arc-en-ciel', 'du violet au rouge'], ['Un nanomètre', '10⁻⁹ m']],
    estimation: { q: 'Dans quel domaine se trouve 1200 nm ?', aide: 'Comparez avec les limites du visible.', conclusion: 'Le visible s’arrête vers 800 nm : 1200 nm est dans l’infrarouge.', options: [
      F('Dans le rouge visible', 'Le rouge finit vers 800 nm.'), V('Dans l’infrarouge', 'La longueur d’onde dépasse 800 nm.'), F('Dans l’ultraviolet', 'L’ultraviolet est sous 400 nm.')] },
    ver: 'La lumière annoncée ne se voit pas.',
    q2: 'Quelle erreur l’élève fait-il ?',
    options: [
      F('il confond le nanomètre avec le mètre', 'La valeur est bien donnée en nanomètres.'), F('il prend la fréquence pour la longueur d’onde', 'La donnée est une longueur d’onde.'), V('il croit que le rouge dépasse 800 nm', 'Au-delà, c’est de l’infrarouge.')] }),
];
