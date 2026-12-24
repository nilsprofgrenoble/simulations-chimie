// Exercices de terminale STI2D, chapitre « Énergie électrique ». Préfixe : sti2res-.
// Ils accompagnent la simulation 497 ; les S'APP ne calculent jamais.
export const STI2RES_DOM = 'Transport et protection électriques (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2RES_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Res', vue, titre, ...plus });

export const STI2RES_SIT = [
  { id: 'sti2res-sapp-ferme', domaine: STI2RES_DOM, niveau: 1, titre: 'La ferme au bout de la vallée',
    construire: () => ({
      enonce: 'Une ferme de 120 ha est située à 3 km de la route. Une ligne sous 400 V lui apporte 12 kW. L’agriculteur trouve que les fils chauffent et veut savoir quelle puissance se perd dans la ligne.',
      schema: dessin('reseau', 'Du réseau à l’utilisateur'),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur l’agriculteur cherche-t-il ?', aide: 'La question porte sur ce qui chauffe les fils.',
          o: [V('La puissance perdue dans les fils', 'Elle échauffe la ligne sans servir.'), F('La puissance utile à la ferme', 'Elle est déjà connue.'), F('La tension à la sortie de la prise', 'Elle n’est pas demandée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert à rien ici ?', aide: 'Cherchez ce qui n’a aucun lien avec le courant ni avec les fils.',
          o: [F('La tension de 400 V', 'Elle fixe le courant dans la ligne.'), V('La surface de 120 ha', 'La surface n’intervient pas.'), F('La puissance de 12 kW', 'Elle fixe aussi le courant.')] },
        { id: 'traduire', titre: 'La traduction', q: 'De quoi faut-il encore disposer pour conclure ?', aide: 'Les pertes dépendent du courant et de la ligne.',
          o: [F('La masse des poteaux', 'Elle n’intervient pas.'), F('L’heure de la traite', 'Elle ne change pas le calcul.'), V('La résistance des fils', 'Les pertes valent R × I².')] },
      ] }) },
  { id: 'sti2res-sapp-rasoir', domaine: STI2RES_DOM, niveau: 1, titre: 'La prise rasoir',
    construire: () => ({
      enonce: 'La prise rasoir d’une salle de bains de 6 m² fournit 230 V pour un rasoir de 15 W. Elle contient un transformateur. Un parent veut savoir pourquoi cette prise est plus sûre qu’une prise ordinaire.',
      schema: dessin('transfo', 'Le transformateur de la prise', { U1: 230, U2: 230 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche à comprendre le parent ?', aide: 'La question porte sur la sécurité.',
          o: [F('La puissance du rasoir', 'Elle est déjà donnée.'), F('La tension de la prise', 'Elle vaut 230 V.'), V('Le rôle du transformateur', 'C’est lui qui isole la prise.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à répondre ?', aide: 'Elle décrit seulement la pièce.',
          o: [V('La surface de 6 m²', 'Elle ne change rien à l’isolation.'), F('La présence d’un transformateur', 'C’est l’information essentielle.'), F('La prise contient 230 V', 'La tension reste dangereuse.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que signifie « isolation galvanique » ?', aide: 'Regardez comment les deux côtés sont liés.',
          o: [F('La tension est divisée par deux', 'Ici la tension ne change pas.'), V('Aucun fil ne relie les deux côtés', 'La prise est séparée du réseau.'), F('Le courant est rendu continu', 'Le transformateur garde l’alternatif.')] },
      ] }) },
];

export const STI2RES_ANA = [
  { id: 'sti2res-ana-tension', domaine: STI2RES_DOM, titre: 'Une ligne sous plus haute tension',
    enonce: 'Pour une même puissance transportée, la tension de la ligne passe de 400 V à 20 000 V, avec les mêmes fils.',
    schema: dessin('reseau', 'Le transport de l’électricité'),
    q: 'Que deviennent les pertes dans les fils ?', options: [
      F('Elles augmentent', 'Le courant diminue.'), V('Elles diminuent fortement', 'Moins de courant, pertes en I².'), F('Elles ne changent presque pas', 'Le courant a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la résistance des fils devient plus petite', 'La résistance des fils est la même.'), F('parce que la puissance transportée diminue', 'Elle est la même.'), V('parce que l’intensité diminue et les pertes valent R × I²', 'I = P divisée par U × k.')] } },
  { id: 'sti2res-ana-facteur', domaine: STI2RES_DOM, titre: 'Un facteur de puissance médiocre',
    enonce: 'Dans un atelier, le facteur de puissance passe de 1 à 0,5, pour la même puissance active et la même tension.',
    schema: dessin('reseau', 'L’atelier au bout de la ligne'),
    q: 'Que devient le courant dans la ligne ?', options: [
      V('Il est doublé', 'I = P divisée par U × k.'), F('Il est divisé par deux', 'k est au dénominateur.'), F('Il reste le même', 'k intervient dans I.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension du réseau est divisée par deux', 'La tension est imposée.'), V('parce que k divisé par 2 oblige à doubler I', 'La puissance active reste la même.'), F('parce que la résistance des fils est doublée', 'Les fils sont les mêmes.')] } },
  { id: 'sti2res-ana-continu', domaine: STI2RES_DOM, titre: 'Une pile sur un transformateur',
    enonce: 'On remplace la tension alternative de 230 V à l’entrée d’un transformateur par une tension continue.',
    schema: dessin('transfo', 'Le transformateur', { mesures: false }),
    q: 'Que devient la tension à la sortie ?', options: [
      F('Elle est doublée', 'Aucun effet de ce genre.'), F('Elle reste la même qu’en alternatif', 'Le continu n’est pas transmis.'), V('Elle devient nulle', 'Le transformateur ne transmet pas le continu.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que le transformateur fonctionne en alternatif', 'Sans variation, rien n’est transmis.'), F('parce que les deux enroulements sont reliés par un fil', 'Aucun fil ne les relie.'), F('parce que la puissance d’une pile est infinie', 'Une pile a une puissance limitée.')] } },
  { id: 'sti2res-ana-longueur', domaine: STI2RES_DOM, titre: 'Une ligne plus longue',
    enonce: 'La longueur des fils d’une ligne est multipliée par deux, ce qui augmente leur résistance. Le courant ne change pas.',
    schema: dessin('ligne', 'La ligne et le refuge', { U: 2300, I: 'inchangé', pertes: null }),
    q: 'Que deviennent les pertes dans les fils ?', options: [
      F('Elles ne changent pas', 'La résistance a changé.'), V('Elles sont doublées', 'P = R × I², avec R doublée.'), F('Elles sont multipliées par 4', 'C’est I qui est au carré.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension de la ligne est doublée', 'La tension ne change pas.'), F('parce que la longueur est élevée au carré', 'Seule I est au carré.'), V('parce que les pertes sont proportionnelles à R', 'À courant égal, P suit R.')] } },
];

export const STI2RES_VAL = [
  P({ id: 'sti2res-val-chargeur', titre: 'Le rapport d’un chargeur', plausible: true,
    enonce: 'Le bloc d’un chargeur reçoit 230 V et son transformateur fournit 12 V. Un élève annonce un rapport de transformation de 0,05.',
    schema: dessin('transfo', 'Le chargeur', { U1: 230, U2: 12 }),
    reperes: [['Un abaisseur', 'un rapport inférieur à 1'], ['Un élévateur', 'un rapport supérieur à 1']],
    estimation: { q: 'Quel ordre de grandeur pour ce rapport ?', aide: 'Divisez la sortie par l’entrée.', conclusion: '12 divisés par 230 valent environ 0,05.', options: [
      V('Environ 0,05', '12 V pour 230 V.'), F('Environ 20', 'Entrée et sortie ont été inversées.'), F('Environ 0,005', 'C’est dix fois trop peu.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Que montre un rapport inférieur à 1 ?',
    options: [
      F('que la puissance de sortie est plus grande', 'Aucun appareil ne crée d’énergie.'), V('que la tension est abaissée', 'U₂ est plus petite que U₁.'), F('que la tension est élevée', 'C’est le contraire.')] }),
  P({ id: 'sti2res-val-rendement', titre: 'Un transformateur miracle', plausible: false,
    enonce: 'Un élève mesure 46 W à l’entrée et 50 W à la sortie d’un transformateur et annonce un rendement de 109 %.',
    schema: dessin('transfo', 'Le banc de mesure', { mesures: false }),
    reperes: [['Un rendement', 'toujours inférieur à 100 %'], ['Un transformateur courant', 'souvent au-dessus de 90 %']],
    estimation: { q: 'Quel rendement peut-on attendre ?', aide: 'Un appareil ne fournit pas plus qu’il ne reçoit.', conclusion: 'Le rendement d’un transformateur est inférieur à 100 %.', options: [
      F('Environ deux fois 100 %', 'C’est impossible.'), V('Un peu moins de 100 %', 'Il y a toujours des pertes.'), F('Environ 5 %', 'Un transformateur est bien meilleur.')] },
    ver: 'La valeur annoncée n’est pas possible.',
    q2: 'Quelle erreur peut donner ce résultat ?',
    options: [
      F('il a oublié de mesurer la tension des deux enroulements', 'Le rendement utilise les puissances.'), F('il a utilisé un courant continu à la place', 'Aucune puissance ne serait transmise.'), V('il a inversé les deux puissances', '50 divisés par 46 donnent 109 %.')] }),
  P({ id: 'sti2res-val-pertes', titre: 'Des pertes dans un câble', plausible: false,
    enonce: 'Des fils de résistance 0,50 Ω sont traversés par 40 A. Un élève annonce 20 W de pertes.',
    schema: dessin('ligne', 'La ligne et le refuge', { U: 230, I: '40 A', pertes: null }),
    reperes: [['Un radiateur d’appoint', 'environ 1 000 W'], ['Une ampoule LED', 'quelques watts']],
    estimation: { q: 'Quel ordre de grandeur pour les pertes ?', aide: 'L’intensité est élevée au carré.', conclusion: '0,50 × 40² donne 800 W.', options: [
      F('Environ 20 W', 'Le carré a été oublié.'), F('Environ 80 000 W', 'C’est beaucoup trop.'), V('Environ 800 W', '0,50 × 1 600.')] },
    ver: 'La valeur annoncée est bien trop faible.',
    q2: 'Quelle erreur explique les 20 W ?',
    options: [
      V('il a oublié le carré de l’intensité', '0,50 × 40 = 20.'), F('il a multiplié la résistance par la tension du réseau', 'La tension n’intervient pas ici.'), F('il a divisé la puissance par la résistance', 'Le calcul ne donnerait pas 20 W.')] }),
];
