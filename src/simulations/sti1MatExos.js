// Exercices de première STI2D, chapitre « Propriétés des matériaux et organisation de la matière ». Préfixe : sti1mat-.
// Ils accompagnent la simulation 494 ; les S'APP ne calculent jamais.
export const STI1MAT_DOM = 'Matériaux et propriétés (1re STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI1MAT_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti1Mat', vue, titre, ...plus });

export const STI1MAT_SIT = [
  { id: 'sti1mat-sapp-recycleur', domaine: STI1MAT_DOM, niveau: 1, titre: 'La pièce du recycleur',
    construire: () => ({
      enonce: 'Un recycleur pèse une pièce métallique : 540 g. Plongée dans une éprouvette, elle fait monter l’eau de 200 mL à 400 mL. La pièce mesure 12 cm de long et vaut environ 3 €. Il veut savoir de quel métal elle est faite.',
      schema: dessin('balance', 'La pièce sur la balance', { k: 'alu', m: 540, v: 200 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur permettra d’identifier le métal ?', aide: 'Elle dépend de la matière, pas de la taille.',
          o: [F('La longueur de la pièce', 'Elle dépend de la forme, pas du métal.'), F('La valeur en euros', 'Le prix ne dit pas la matière.'), V('La masse volumique de la pièce', 'Elle caractérise le matériau.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut la matière présente et la place qu’elle occupe.',
          o: [F('La masse et la longueur', 'La longueur ne donne pas le volume.'), V('La masse et la montée de l’eau', 'La montée de l’eau donne le volume.'), F('La longueur et le prix', 'Aucune des deux ne sert.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que vaut le volume de la pièce ?', aide: 'Le niveau monte à cause de la pièce.',
          o: [F('V = 400 mL', 'C’est le niveau final, eau comprise.'), V('V = 400 mL − 200 mL = volume déplacé', 'La pièce a déplacé cette quantité d’eau.'), F('V = 12 cm', 'C’est une longueur, pas un volume.')] },
      ],
      retenir: ['Le volume d’un solide se lit par la montée de l’eau.', 'La masse volumique identifie le matériau.'],
    }) },
  { id: 'sti1mat-sapp-velo', domaine: STI1MAT_DOM, niveau: 1, titre: 'Le cahier des charges d’un vélo',
    construire: () => ({
      enonce: 'Un fabricant écrit : « Le cadre du vélo de course doit être léger, résister aux chocs et être peint en rouge. Le site de vente sera en ligne à partir de mars. » Une équipe doit proposer un matériau.',
      schema: dessin('choix', 'Les matériaux proposés', { parmi: ['acier', 'pe', 'cfrp', 'bois'] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que doit trouver l’équipe ?', aide: 'Relisez la dernière phrase.',
          o: [F('Le prix de vente du vélo', 'Il n’est pas demandé.'), V('Un matériau qui remplit les critères', 'C’est le choix de matériau.'), F('La date de la mise en vente', 'Elle est déjà donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quels critères concernent le matériau ?', aide: 'La peinture peut être ajoutée sur n’importe quel matériau.',
          o: [F('La couleur rouge et la légèreté', 'La couleur se règle avec la peinture.'), F('La date de mars et la légèreté', 'La date ne concerne pas la matière.'), V('La légèreté et la résistance aux chocs', 'Ce sont des propriétés du matériau.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que veut dire « léger » pour un matériau ?', aide: 'On compare à volume égal.',
          o: [F('Une grande masse volumique', 'Ce serait lourd.'), V('Une faible masse pour un volume donné', 'La masse volumique est petite.'), F('Une petite résistivité', 'Elle concerne le courant.')] },
      ],
      retenir: ['On lit les besoins avant de chercher le matériau.', '« Léger » veut dire peu dense.'],
    }) },
];

export const STI1MAT_ANA = [
  { id: 'sti1mat-ana-bloc', domaine: STI1MAT_DOM, titre: 'Deux blocs de même taille',
    enonce: 'On remplace un bloc d’aluminium par un bloc d’acier de même volume.',
    schema: dessin('test', 'Un échantillon testé', { k: 'acier', test: 'aimant' }),
    q: 'Que devient la masse du bloc ?', options: [
      F('Elle ne change pas', 'Les deux matériaux n’ont pas la même masse volumique.'), V('Elle augmente', 'L’acier est plus dense que l’aluminium.'), F('Elle diminue', 'C’est l’inverse.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’acier conduit mieux la chaleur', 'La conduction ne fixe pas la masse.'), V('parce que l’acier a une densité plus forte', 'À volume égal, il a plus de masse.'), F('parce que l’acier est attiré par l’aimant', 'L’aimant ne change pas la masse.')] } },
  { id: 'sti1mat-ana-fil', domaine: STI1MAT_DOM, titre: 'Un câble plus long',
    enonce: 'La longueur d’un câble de cuivre passe de 10 m à 20 m, avec la même section.',
    schema: dessin('fil', 'Le câble', { k: 'cuivre', L: 10, S: 1 }),
    q: 'Que devient la résistance du câble ?', options: [
      V('Elle est à peu près doublée', 'La résistance est proportionnelle à la longueur.'), F('Elle est divisée par deux', 'Plus long, le courant passe plus difficilement.'), F('Elle ne change pas', 'La longueur intervient.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la résistivité du cuivre double', 'La matière n’a pas changé.'), F('parce que la tension aux bornes double', 'La résistance ne dépend pas de la tension.'), V('parce que le courant parcourt deux fois plus', 'La résistance suit la longueur.')] } },
  { id: 'sti1mat-ana-laine', domaine: STI1MAT_DOM, titre: 'Isoler davantage',
    enonce: 'L’épaisseur de laine de verre d’un mur passe de 5 cm à 15 cm.',
    schema: dessin('paroi', 'Le mur isolé', { e: 5, lam: 0.04, nom: 'laine de verre' }),
    q: 'Que devient la résistance thermique surfacique de la couche ?', options: [
      F('Elle est divisée par trois', 'Elle augmente avec l’épaisseur.'), F('Elle ne change presque pas', 'L’épaisseur compte.'), V('Elle est triplée', 'R = e divisée par λ.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la conductivité de la laine triple', 'λ dépend du matériau seulement.'), V('parce que R est proportionnelle à e', 'À matériau égal, R est proportionnelle à e.'), F('parce que la température extérieure monte', 'Elle ne change pas la paroi.')] } },
  { id: 'sti1mat-ana-manche', domaine: STI1MAT_DOM, titre: 'Changer le manche',
    enonce: 'On remplace le manche en bois d’une casserole par un manche en aluminium.',
    schema: dessin('choix', 'Deux matériaux', { parmi: ['bois', 'alu'] }),
    q: 'Que devient le risque de brûlure à la main ?', options: [
      F('Il diminue', 'L’aluminium conduit la chaleur.'), V('Il augmente', 'La chaleur remonte dans le manche.'), F('Il reste le même qu’avant', 'Le matériau change la conduction.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’aluminium est plus léger que le bois', 'La masse ne compte pas ici.'), F('parce que le bois ne brûle pas au contact', 'Le bois peut brûler.'), V('parce que l’aluminium conduit bien la chaleur', 'La chaleur atteint vite la main.')] } },
];

export const STI1MAT_VAL = [
  P({ id: 'sti1mat-val-bloc', titre: 'Un bloc identifié', plausible: true,
    enonce: 'Un bloc de 27 g occupe 10 cm³. Un élève annonce une masse volumique de 2,7 g/cm³ et conclut que c’est de l’aluminium.',
    schema: dessin('balance', 'Le bloc sur la balance', { k: 'alu', m: 27, v: 10 }),
    reperes: [['Acier', 'environ 7,8 g/cm³'], ['Eau', 'environ 1 g/cm³']],
    estimation: { q: 'Quel ordre de grandeur pour la masse volumique ?', aide: 'Partagez la masse entre les centimètres cubes.', conclusion: '27 g divisés par 10 cm³ donnent 2,7 g/cm³.', options: [
      F('Environ 0,3 g/cm³', 'C’est le volume divisé par la masse.'), V('Environ 3 g/cm³', '27 sur 10 donne 2,7.'), F('Environ 30 g/cm³', 'C’est dix fois trop grand.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Pourquoi la masse volumique est-elle utile ici ?',
    options: [
      F('elle change avec la forme du bloc', 'Elle n’en dépend pas.'), F('elle mesure la résistance aux chocs', 'Ce n’est pas cette propriété.'), V('elle dépend du matériau et non de la taille', 'On la compare aux tables.')] }),
  P({ id: 'sti1mat-val-fil', titre: 'La résistance d’un câble', plausible: false,
    enonce: 'Un câble de cuivre de 10 m a une section de 1 mm². Un élève annonce une résistance de 170 Ω.',
    schema: dessin('fil', 'Le câble', { k: 'cuivre', L: 10, S: 1 }),
    reperes: [['Résistivité du cuivre', '1,7 × 10⁻⁸ Ω·m'], ['Fil électrique de maison', 'moins de 1 Ω']],
    estimation: { q: 'Quel ordre de grandeur pour la résistance ?', aide: 'Mettez la section en mètres carrés.', conclusion: '1,7 × 10⁻⁸ × 10 divisé par 10⁻⁶ donne 0,17 Ω.', options: [
      V('Environ 0,2 Ω', 'On obtient 0,17 Ω.'), F('Environ 2 Ω', 'C’est dix fois trop grand.'), F('Environ 200 Ω', 'C’est mille fois trop grand.')] },
    ver: 'La valeur annoncée est mille fois trop grande.',
    q2: 'Quelle erreur peut donner ce résultat ?',
    options: [
      F('il a pris la longueur du câble en kilomètres', 'Cela donnerait un résultat plus petit.'), V('il a pris 1 mm² pour 10⁻⁹ m² dans son calcul', '1 mm² vaut 10⁻⁶ m².'), F('il a multiplié la résistivité par la section', 'Le résultat serait minuscule.')] }),
  P({ id: 'sti1mat-val-laine', titre: 'La résistance d’un isolant', plausible: false,
    enonce: 'Une couche de 10 cm de laine de verre a une conductivité de 0,040 W·m⁻¹·K⁻¹. Un élève annonce une résistance thermique surfacique de 250 m²·K/W.',
    schema: dessin('paroi', 'La couche isolante', { e: 10, lam: 0.04, nom: 'laine de verre' }),
    reperes: [['Mur ancien', 'quelques dixièmes de m²·K/W'], ['Isolation de toit', 'environ 7 m²·K/W']],
    estimation: { q: 'Quel ordre de grandeur pour la résistance ?', aide: 'L’épaisseur doit être en mètres.', conclusion: '0,10 m divisé par 0,040 donne 2,5 m²·K/W.', options: [
      F('Environ 0,25 m²·K/W', 'C’est dix fois trop petit.'), F('Environ 25 m²·K/W', 'C’est dix fois trop grand.'), V('Environ 2,5 m²·K/W', '0,10 divisé par 0,040.')] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'Quelle erreur explique ce résultat ?',
    options: [
      F('il a confondu la conductivité et la température', 'La température n’intervient pas ici.'), F('il a divisé la conductivité par l’épaisseur', 'Le résultat serait inférieur à 1.'), V('il a pris l’épaisseur en centimètres', '10 divisé par 0,040 donne 250.')] }),
];
