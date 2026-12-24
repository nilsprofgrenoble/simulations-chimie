// Exercices de la simulation 490 « Acides, bases et pH » (Tle STI2D). Préfixe : sti2acb-.
// Un objet réel, différent du fil du parcours ; les S'APP ne calculent jamais.
// Capacités (BO, annexe 2, terminale STI2D ; jamais affichées à l'élève) :
//   [COUPLE] donneur et accepteur de proton, identifier dans un couple   [PH] relation entre pH et [H₃O⁺]
//   [DIL] sens d'évolution du pH lors d'une dilution ; préparer par dilution   [EQ] équation d'une réaction acide-base
export const STI2ACB_DOM = 'Acides, bases et pH (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2ACB_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Acb', vue, titre, ...plus });

export const STI2ACB_SIT = [
  // [PH] [DIL]
  { id: 'sti2acb-sapp-piscine', domaine: STI2ACB_DOM, niveau: 1, titre: 'La notice d’un produit pour piscine',
    construire: () => ({
      enonce: 'Une notice indique : « pH conseillé : 7,0 à 7,4. Volume du bassin : 45 m³. pH mesuré ce matin : 7,9. Eau à 26 °C. Le produit correcteur est acide, en bidon de 5 L. » On veut savoir si l’eau doit être corrigée et dans quel sens.',
      schema: dessin('piscine', 'La piscine à traiter'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on ?', aide: 'On compare à la plage conseillée.',
          o: [V('Le sens de variation du pH', 'Comparé à la plage de la notice.'), F('La masse d’un bidon, en kg', 'Elle n’est pas demandée.'), F('La température, en degrés', 'Elle est donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'Il faut la mesure et la plage.',
          o: [F('45 m³ et 26 °C', 'Le volume ne dit pas le sens.'), V('7,9 et la plage 7,0 à 7,4', 'Mesure et référence.'), F('7,9 et le bidon de 5 L', 'La taille du bidon ne dit pas le sens.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment noter la mesure ?', aide: 'Le pH n’a pas d’unité.',
          o: [F('pH = 7,9 mol/L', 'Le pH n’a pas d’unité.'), F('pH = 26', '26 est la température.'), V('pH = 7,9', 'Valeur sans unité.')] },
      ],
      retenir: ['Le pH n’a pas d’unité.', 'On compare la mesure à la plage conseillée.'],
    }) },
  // [COUPLE] [EQ]
  { id: 'sti2acb-sapp-atelier', domaine: STI2ACB_DOM, niveau: 1, titre: 'Les rejets d’un atelier',
    construire: () => ({
      enonce: 'Un atelier doit neutraliser une eau de lavage contenant de la soude, donc des ions HO⁻. Fiche : « On ajoute un acide. Couples : H₃O⁺ / H₂O et H₂O / HO⁻. Débit : 200 L par heure. Bac de 500 L. » On veut écrire l’équation.',
      schema: dessin('bechers', 'Avant et après traitement', { textes: ['A : eau de lavage', 'B : eau traitée'] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il identifier ?', aide: 'La réaction échange un proton.',
          o: [F('Le débit, en litres par heure', 'Il ne sert pas à l’équation.'), V('L’acide et la base qui réagissent', 'Ils donnent l’équation.'), F('Le volume du bac, en litres', 'Il ne sert pas à l’équation.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles données faut-il garder ?', aide: 'L’équation vient des couples et de la base présente.',
          o: [F('Le débit et le volume du bac', 'Ce sont des données de dimensionnement.'), F('Les couples et les 500 L', 'Le volume n’intervient pas.'), V('Les couples et la présence d’ions HO⁻', 'Ils donnent réactifs et produits.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Quelle espèce est la base à noter ?', aide: 'La base capte un proton.',
          o: [V('HO⁻', 'L’ion hydroxyde, base de H₂O / HO⁻.'), F('H₃O⁺', 'C’est un acide.'), F('H₂O du couple H₃O⁺ / H₂O', 'Ici elle est produite.')] },
      ],
      retenir: ['Une base capte un proton.', 'Le débit n’entre pas dans l’équation.'],
    }) },
];

export const STI2ACB_ANA = [
  // [PH]
  { id: 'sti2acb-ana-deux', domaine: STI2ACB_DOM, titre: 'Deux eaux',
    enonce: 'Après un rejet industriel, le pH d’une eau passe de 5 à 3.',
    schema: dessin('bechers', 'Les deux eaux', { textes: ['A : pH = 3', 'B : pH = 5'] }),
    q: 'Que devient la concentration en ions oxonium ?', options: [
      F('Elle est multipliée par 2', 'Le pH ne varie pas en proportion.'), F('Elle est divisée par 100', 'Le pH baisse : le milieu s’acidifie.'), V('Elle est multipliée par 100', 'Deux unités de pH, soit dix fois dix.')],
    justification: { q: 'Pourquoi ?', options: [
      V('chaque unité de pH correspond à un facteur dix', 'Deux unités font un facteur cent.'), F('le pH et la concentration baissent toujours ensemble', 'Quand le pH baisse, la concentration monte.'), F('les deux pH diffèrent de 2, donc deux fois plus', 'L’échelle du pH n’est pas linéaire.')] } },
  // [DIL]
  { id: 'sti2acb-ana-dilution', domaine: STI2ACB_DOM, titre: 'Diluer un déboucheur',
    enonce: 'Un reste de déboucheur à la soude, de pH 13, est dilué avec beaucoup d’eau.',
    schema: dessin('echelle', 'L’échelle de pH', { textes: ['solution de départ : pH 13'] }),
    q: 'Comment évolue le pH ?', options: [
      V('Il descend en direction de 7', 'La dilution rapproche le pH de 7.'),
      F('Il monte encore, en direction de 14', 'Ajouter de l’eau ne rend pas plus basique.'),
      F('Il reste égal à 13', 'La concentration change.'),
    ],
    justification: { q: 'Peut-il devenir inférieur à 7 ?', options: [
      F('oui, si l’on ajoute assez d’eau pure', 'L’eau pure n’apporte pas d’excès d’ions oxonium.'),
      V('non, l’eau pure ne la rend pas acide', 'Le pH se rapproche de 7 sans le dépasser.'),
      F('oui, car la soude finit par se transformer', 'La dilution n’est pas une réaction.'),
    ] } },
  // [COUPLE]
  { id: 'sti2acb-ana-couple', domaine: STI2ACB_DOM, titre: 'Lire un couple',
    enonce: 'On ajoute de la soude à des ions HCO₃⁻, de base conjuguée CO₃²⁻ : les ions HO⁻ prennent un proton à HCO₃⁻.',
    schema: dessin('echelle', 'Le couple', { textes: ['couple : HCO₃⁻ / CO₃²⁻'] }),
    q: 'Que devient la quantité de CO₃²⁻ ?', options: [
      F('Elle diminue', 'La réaction en fabrique.'), V('Elle augmente', 'HCO₃⁻ perd un proton et devient CO₃²⁻.'), F('Elle ne change pas', 'Un transfert de proton la modifie.')],
    justification: { q: 'Pourquoi ?', options: [
      F('CO₃²⁻ a cédé son dernier proton à la soude ajoutée', 'La soude prend le proton à HCO₃⁻.'), F('la soude apporte des ions carbonate', 'La soude apporte des ions HO⁻.'), V('HCO₃⁻ cède un proton et devient sa base', 'CO₃²⁻ est la base conjuguée.')] } },
  // [EQ]
  { id: 'sti2acb-ana-gaz', domaine: STI2ACB_DOM, titre: 'Une effervescence',
    enonce: 'On ajoute du vinaigre sur de la poudre à lever, qui contient des ions HCO₃⁻, tant qu’il en reste.',
    schema: dessin('bechers', 'Le mélange', { textes: ['A : vinaigre', 'B : poudre dans l’eau'] }),
    q: 'Que devient la quantité de gaz formé ?', options: [
      V('Elle augmente', 'Plus d’acide réagit avec la base restante.'), F('Elle diminue', 'Ajouter du réactif ne détruit pas le gaz.'), F('Elle ne change pas', 'Il reste de la base à faire réagir.')],
    justification: { q: 'Quel est le rôle de HCO₃⁻ ?', options: [
      F('c’est un acide : il donne un proton', 'Face au vinaigre, il en reçoit un.'), V('c’est une base : il capte un proton', 'Il forme alors le dioxyde de carbone dissous.'), F('c’est un spectateur : il ne réagit pas', 'Les bulles viennent de cet ion.')] } },
];

export const STI2ACB_VAL = [
  // [PH]
  P({ id: 'sti2acb-val-conc', titre: 'La concentration d’un soda', plausible: false,
    enonce: 'Un soda a un pH de 3,0. Un élève annonce : « [H₃O⁺] = 3,0 mol/L ».',
    schema: dessin('echelle', 'L’échelle de pH', { textes: ['pH = 3,0', 'annoncé : [H₃O⁺] = 3,0 mol/L'] }),
    reperes: [['Acide chlorhydrique concentré', 'environ 10 mol/L'], ['Eau pure à 25 °C', '10⁻⁷ mol/L d’ions oxonium']],
    estimation: { q: 'Quel ordre de grandeur attendre ?', aide: 'Calculez 10 puissance moins 3.', conclusion: '10⁻³ mol/L, soit 0,001 mol/L.', options: [
      F('10³ mol/L', 'Il manque le signe moins.'),
      F('3 mol/L', 'Le pH n’est pas la concentration.'),
      V('10⁻³ mol/L', 'C’est 10 puissance moins pH.'),
    ] },
    ver: 'La concentration vaut 1,0 × 10⁻³ mol/L, et non 3,0 mol/L.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('Il a recopié le pH comme concentration', 'Il fallait calculer 10 puissance moins pH.'),
      F('Il a oublié de convertir des millilitres', 'Aucun volume n’intervient.'),
      F('Il a confondu un acide et une base', 'La question porte sur la concentration.'),
    ] }),
  // [DIL]
  P({ id: 'sti2acb-val-dilue', titre: 'Une dilution de citron', plausible: false,
    enonce: 'Du jus de citron a un pH de 2,3. Un élève annonce qu’après une forte dilution avec de l’eau, son pH vaut 9.',
    schema: dessin('echelle', 'L’échelle de pH', { textes: ['départ : pH 2,3', 'annoncé après dilution : pH 9'] }),
    reperes: [['Eau pure', 'pH 7 à 25 °C'], ['Eau du robinet', 'pH entre 6,5 et 9']],
    estimation: { q: 'Entre quelles valeurs doit être le pH après dilution ?', aide: 'L’eau pure a un pH de 7.', conclusion: 'Le pH monte mais reste au plus égal à 7.', options: [
      F('entre 7 et 14', 'La solution deviendrait basique avec de l’eau.'),
      V('entre 2,3 et 7', 'Il se rapproche de 7 sans le dépasser.'),
      F('entre 0 et 2,3', 'La solution deviendrait plus acide.'),
    ] },
    ver: 'Un pH de 9 est impossible en ajoutant seulement de l’eau.',
    q2: 'Quelle erreur cette annonce révèle-t-elle ?',
    options: [F('Croire qu’une dilution fait baisser le pH', 'Ici le pH annoncé monte.'), F('Croire qu’une dilution ne change pas le pH', 'Ici le pH change beaucoup.'), V('Croire qu’on peut dépasser la neutralité', 'L’eau ne rend pas un acide basique.')] }),
  // [PH]
  P({ id: 'sti2acb-val-mer', titre: 'L’océan s’acidifie', plausible: true,
    enonce: 'Un article affirme : « le pH moyen de l’eau de mer est passé d’environ 8,2 à 8,1, soit à peu près un quart d’ions oxonium en plus ».',
    schema: dessin('lac', 'La mer et l’atmosphère', { textes: ['avant : pH 8,2', 'aujourd’hui : pH 8,1'] }),
    reperes: [['pH 8,2', '[H₃O⁺] = 6,3 × 10⁻⁹ mol/L'], ['pH 8,1', '[H₃O⁺] = 7,9 × 10⁻⁹ mol/L']],
    estimation: { q: 'Par combien la concentration est-elle multipliée ?', aide: 'Divisez la nouvelle concentration par l’ancienne.', conclusion: '7,9 divisé par 6,3 donne environ 1,26.', options: [
      F('environ 0,8', 'La concentration augmente quand le pH diminue.'),
      F('environ 10', 'Ce serait pour un point entier de pH.'),
      V('environ 1,25', 'Soit un quart en plus.'),
    ] },
    ver: 'L’article est plausible : environ 26 % d’ions oxonium en plus.',
    q2: 'Quelle précision ajouter ?',
    options: [
      V('L’eau de mer reste basique malgré tout', 'Son pH est toujours supérieur à 7.'),
      F('L’eau de mer est devenue franchement acide', 'Un pH de 8,1 est basique.'),
      F('Le pH ne peut pas varier dans un océan', 'Le dioxyde de carbone dissous le fait varier.'),
    ] }),
];
