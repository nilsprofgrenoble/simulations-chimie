// Exercices de première STI2D, chapitre « Énergie mécanique » (ressort et capteur). Préfixe : sti1res-.
// Ils accompagnent la simulation 502 ; les S'APP ne calculent jamais.
export const STI1RES_DOM = 'Énergie d’un ressort (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1RES_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, plus = {}) => ({ type: 'sti1Res', vue: 'banc', titre, ...plus });

export const STI1RES_SIT = [
  { id: 'sti1res-sapp-flipper', domaine: STI1RES_DOM, niveau: 1, titre: 'Le lanceur d’un jouet',
    construire: () => ({
      enonce: 'Le lanceur d’un jouet rouge est un ressort de raideur 120 N·m⁻¹. Une enfant le comprime de 5,0 cm pour lancer un petit chariot de 80 g. On veut connaître l’énergie que le ressort met en réserve.',
      schema: dessin('Un lanceur à ressort', { x: 0.05, montreX: true }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on ?', aide: 'La question parle de réserve.',
          o: [V('L’énergie potentielle élastique', 'Celle que garde le ressort comprimé.'), F('La force de l’enfant sur la table', 'Elle n’est pas demandée.'), F('La vitesse du chariot au départ', 'On ne la demande pas ici.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ici ?', aide: 'Le ressort comprimé n’a pas besoin du chariot.',
          o: [F('La raideur de 120 N·m⁻¹', 'Elle caractérise le ressort.'), V('La masse du chariot, 80 g', 'L’énergie du ressort n’en dépend pas.'), F('La compression de 5,0 cm', 'C’est x dans la relation.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la compression dans la formule ?', aide: 'Les unités du système international.',
          o: [F('x = 5,0 en centimètres', 'La raideur est en newtons par mètre.'), F('x = 0,50 m', 'La virgule est mal placée.'), V('x = 0,050 m', 'Des mètres avec des N·m⁻¹.')] },
      ] }) },
  { id: 'sti1res-sapp-capteur', domaine: STI1RES_DOM, niveau: 1, titre: 'Le capteur de vitesse',
    construire: () => ({
      enonce: 'Sur un banc de 1,5 m, un drapeau de 4,0 cm porté par un chariot de 300 g coupe le faisceau d’un capteur pendant 20 ms. On veut la vitesse du chariot à cet endroit.',
      schema: dessin('Un chariot devant le capteur', { vue: 'capteur' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que veut-on déterminer ?', aide: 'La question porte sur le chariot au capteur.',
          o: [F('La durée totale du trajet', 'Le capteur ne la mesure pas.'), V('La vitesse au passage', 'Distance du drapeau et durée de coupure.'), F('La force du ressort', 'Aucune donnée sur le ressort.')] },
        { id: 'tri', titre: 'Les données utiles', q: 'Quelles données servent ?', aide: 'Une vitesse est une distance divisée par une durée.',
          o: [F('1,5 m et 20 ms', 'La longueur du banc ne correspond pas à la coupure.'), F('300 g et 20 ms', 'La masse ne donne pas de distance.'), V('4,0 cm et 20 ms', 'Le drapeau avance de sa largeur pendant la coupure.')] },
        { id: 'traduire', titre: 'La relation', q: 'Quelle relation utiliser ?', aide: 'Distance parcourue pendant la coupure.',
          o: [V('v = d divisée par Δt', 'd est la largeur du drapeau.'), F('v = d multipliée par Δt', 'Les unités donneraient des m·s.'), F('v = Δt divisée par d', 'Ce serait une durée par mètre.')] },
      ] }) },
];

export const STI1RES_ANA = [
  { id: 'sti1res-ana-force', domaine: STI1RES_DOM, titre: 'Trois fois plus comprimé',
    enonce: 'On comprime un ressort trois fois plus qu’au premier essai.',
    schema: dessin('Le ressort comprimé'),
    q: 'Que devient la force qu’il exerce ?', options: [
      F('Elle est multipliée par 9', 'C’est l’énergie qui suit x².'), V('Elle est multipliée par 3', 'F = k × x, avec trois fois x.'), F('Elle est la même', 'La compression a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la raideur k triple avec la compression', 'k ne dépend que du ressort.'), F('parce que le chariot devient plus lourd', 'La masse ne change pas.'), V('parce que la force est proportionnelle à x', 'k reste le même.')] } },
  { id: 'sti1res-ana-energie', domaine: STI1RES_DOM, titre: 'L’énergie et la compression',
    enonce: 'La compression d’un même ressort passe de 4 cm à 8 cm.',
    schema: dessin('Le ressort comprimé'),
    q: 'Que devient l’énergie mise en réserve ?', options: [
      F('Elle double', 'La compression est au carré.'), V('Elle quadruple', 'Epe = ½ k x².'), F('Elle reste égale', 'La compression a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que Epe est proportionnelle à x au carré', '2 au carré vaut 4.'), F('parce que la raideur est multipliée par quatre', 'Le ressort est le même.'), F('parce que Epe est proportionnelle à x', 'C’est la force qui l’est.')] } },
  { id: 'sti1res-ana-masse', domaine: STI1RES_DOM, titre: 'Un chariot plus lourd',
    enonce: 'Même ressort, même compression, sans frottement, mais un chariot plus lourd.',
    schema: dessin('Un chariot à lancer'),
    q: 'Que devient sa vitesse ?', options: [
      V('Elle diminue', 'La même énergie pour plus de masse.'), F('Elle augmente', 'Il est plus difficile à lancer.'), F('Elle ne change pas', 'La masse intervient dans Ec.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le ressort donne moins d’énergie à un objet lourd', 'Sa réserve est la même.'), V('parce que la même énergie cinétique vaut ½ m v²', 'm plus grande, v plus petite.'), F('parce que le poids du chariot freine sur le plat', 'Le poids est perpendiculaire au mouvement.')] } },
  { id: 'sti1res-ana-frottement', domaine: STI1RES_DOM, titre: 'Une piste rugueuse',
    enonce: 'Le même lancement est fait sur une piste avec des frottements.',
    schema: dessin('Une piste rugueuse', { frottement: true }),
    q: 'Que devient l’énergie mécanique pendant le trajet ?', options: [
      F('Elle augmente', 'Les frottements ne fournissent rien.'), F('Elle reste constante', 'Ce serait sans frottement.'), V('Elle diminue', 'Une part chauffe la piste.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que les frottements font un travail résistant', 'L’énergie part en échauffement.'), F('parce que la masse du chariot diminue en route', 'La masse ne change pas.'), F('parce que le ressort reprend de l’énergie après', 'Le chariot l’a quitté.')] } },
];

export const STI1RES_VAL = [
  P({ id: 'sti1res-val-energie', titre: 'L’énergie d’un petit ressort', plausible: false,
    enonce: 'Un ressort de 200 N·m⁻¹ est comprimé de 10 cm. Un élève annonce une énergie de 10 000 J.',
    schema: dessin('Le ressort comprimé', { montreX: true }),
    reperes: [['Soulever 1 kg de 1 m', 'environ 10 J'], ['Une bouilloire pendant 1 s', 'environ 2 000 J']],
    estimation: { q: 'Quel ordre de grandeur ?', aide: 'Mettez x en mètres.', conclusion: '0,5 × 200 × 0,10² donne 1 J.', options: [
      V('Environ 1 J', 'x vaut 0,10 m.'), F('Environ 100 J', 'x n’est pas 1 m.'), F('Environ 10 000 J', 'C’est avec x en centimètres.')] },
    ver: 'La valeur est dix mille fois trop grande.',
    q2: 'Quelle erreur a été faite ?',
    options: [
      F('il a oublié de multiplier par la masse du chariot', 'La masse n’intervient pas.'), V('il a laissé x en centimètres dans la formule', '10 au carré au lieu de 0,10 au carré.'), F('il a pris la raideur pour une force en newtons', 'Le calcul resterait différent.')] }),
  P({ id: 'sti1res-val-vitesse', titre: 'La vitesse d’un chariot', plausible: true,
    enonce: 'Un drapeau de 5,0 cm coupe le faisceau pendant 25 ms. Un élève annonce 2,0 m·s⁻¹.',
    schema: dessin('Un chariot devant le capteur', { vue: 'capteur' }),
    reperes: [['La marche à pied', 'environ 1,5 m·s⁻¹'], ['Une voiture en ville', 'environ 14 m·s⁻¹']],
    estimation: { q: 'Quelle vitesse attend-on ?', aide: 'Distance en mètres, durée en secondes.', conclusion: '0,050 divisé par 0,025 donne 2,0 m·s⁻¹.', options: [
      V('Environ 2 m·s⁻¹', '0,050 sur 0,025.'), F('Environ 200 m·s⁻¹', 'La largeur serait en centimètres.'), F('Environ 0,002 m·s⁻¹', 'La durée serait en millisecondes.')] },
    ver: 'La valeur est cohérente.',
    q2: 'Comment rendre la mesure plus proche de la vitesse instantanée ?',
    options: [
      F('en plaçant le capteur plus loin du ressort', 'Cela ne change pas la durée de mesure.'), F('en augmentant la masse du chariot lancé', 'La masse ne change pas la méthode.'), V('en prenant un drapeau plus étroit', 'La durée de coupure est plus courte.')] }),
  P({ id: 'sti1res-val-frottement', titre: 'Un gain d’énergie ?', plausible: false,
    enonce: 'Sur une piste rugueuse, un élève mesure 1,0 J au départ et 1,3 J d’énergie cinétique au capteur.',
    schema: dessin('Une piste rugueuse', { frottement: true }),
    reperes: [['Sans frottement', 'Em se conserve'], ['Avec frottement', 'Em diminue']],
    estimation: { q: 'Au maximum, quelle énergie cinétique au capteur ?', aide: 'Le chariot n’a que la réserve du ressort.', conclusion: 'Au plus 1,0 J, moins les frottements.', options: [
      F('Environ 2 J', 'D’où viendrait le double ?'), F('Environ 1,3 J', 'Plus que la réserve de départ.'), V('Moins de 1 J', 'Une part est perdue en frottements.')] },
    ver: 'La mesure est impossible sur une piste horizontale.',
    q2: 'Quelle cause peut expliquer cette erreur ?',
    options: [
      F('les frottements ont donné de l’énergie au chariot', 'Ils en retirent.'), V('une mauvaise largeur de drapeau saisie', 'La vitesse calculée serait trop grande.'), F('le chariot a perdu de sa masse pendant le trajet', 'La masse ne varie pas.')] }),
];
