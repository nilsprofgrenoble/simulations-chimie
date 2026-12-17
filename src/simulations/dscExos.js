// Exercices ANA, VAL et S'APP de la simulation 437 « Thermogramme DSC » (BTS Métiers de la chimie, Synthèse : les polymères).
// Préfixe : dsc-. Simulation qualitative : pas de REA (le calcul du chapitre viendra avec la polymérisation : degré de polymérisation).
// Capacités exigibles visées (référentiel BTS MC, S6 Synthèse, « Les polymères », texte exact) :
//   [DSC] « Analyser un thermogramme (DSC) pour déterminer une température de transition vitreuse. »
//   [REL] « Relier les propriétés macroscopiques d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné »
//   notions : « Classification des polymères : thermoplastiques amorphe, semi-cristallin » ; « Propriétés thermomécaniques : température de transition vitreuse, température de fusion ».
// Valeurs (ordres de grandeur, chauffe à 10 °C/min) : celles de dscModele.js (sources indiquées dans ce fichier).
import { presenter } from './presenter.js';

const DOM = 'Polymères : thermogramme DSC';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const DSC = 'On analyse un polymère par DSC (analyse calorimétrique différentielle) : on le chauffe à 10 °C/min et on enregistre la différence de flux thermique φ avec un creuset de référence vide.';

// ───────────────────────────── ANA ─────────────────────────────
export const DSC_ANA = [
  // [DSC] Erreur visée : chercher un pic de fusion sur un polymère amorphe / confondre saut et pic.
  { id: 'dsc-ana-amorphe', domaine: DOM, titre: 'Un thermogramme sans pic',
    ...presenter({ contexte: `${DSC} Le thermogramme ci-dessous (phénomènes endothermiques vers le haut) montre un seul saut de la ligne de base, vers 100 °C, et aucun pic jusqu’à 200 °C.`,
      schema: { type: 'dsc', poly: 'ps', nomCache: true, titre: 'Polymère inconnu' } }),
    q: 'Que peut-on prévoir sur l’organisation des chaînes de ce polymère ?', options: [
      F('Il est semi-cristallin : le saut est sa fusion', 'Une fusion donne un pic, pas un saut de la ligne de base.'),
      V('Il est amorphe : pas de zones cristallines', 'Sans zones cristallines, il n’y a ni fusion ni cristallisation : seule la transition vitreuse apparaît.'),
      F('Il est réticulé, car il ne fond pas', 'Le thermogramme ne permet pas de conclure à une réticulation : un polymère amorphe linéaire ne montre pas de pic de fusion non plus.'),
      F('On ne peut rien dire sans connaître sa masse molaire', 'L’absence de pic de fusion suffit ici à prévoir l’absence de zones cristallines.'),
    ],
    justification: { q: 'Que traduit le saut vers 100 °C ?', options: [
      V('La transition vitreuse des zones amorphes', 'Au-dessus de T_g, le polymère passe de l’état vitreux à l’état caoutchouteux.'),
      F('La fusion des cristaux, qui absorbe de l’énergie', 'Une fusion est un pic endothermique.'),
      F('L’évaporation de l’eau de l’échantillon', 'Une évaporation donnerait un pic endothermique, pas un saut.'),
    ] } },

  // [REL] Erreur visée : croire qu'un plastifiant « renforce » le polymère ou ne change pas T_g.
  { id: 'dsc-ana-plastifiant', domaine: DOM, titre: 'Ajouter un plastifiant au PVC',
    ...presenter({ contexte: `${DSC} On compare un PVC rigide et le même PVC auquel on a ajouté un plastifiant, une petite molécule (un phtalate) qui s’insère entre les chaînes.`,
      schema: { type: 'dsc', poly: 'pvc-0', titre: 'PVC rigide (sans plastifiant)' } }),
    q: 'Comment évolue la température de transition vitreuse T_g quand on ajoute le plastifiant ?', options: [
      F('Elle augmente : le PVC devient plus rigide et plus cassant', 'C’est l’inverse : le plastifiant assouplit le PVC.'),
      F('Elle ne change pas : seule la couleur change', 'Le plastifiant modifie la mobilité des chaînes, donc T_g.'),
      V('Elle diminue : le PVC se ramollit à plus basse température', 'Les chaînes glissent plus facilement : il faut moins d’énergie pour qu’elles deviennent mobiles.'),
      F('Elle disparaît : le PVC devient cristallin', 'Un plastifiant ne crée pas de cristaux.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Le plastifiant crée des liaisons covalentes entre les chaînes', 'Ce serait une réticulation, qui rigidifie au lieu d’assouplir.'),
      V('Il écarte les chaînes et facilite leur glissement', 'Tout ce qui facilite le déplacement des chaînes abaisse T_g.'),
      F('Il allonge les chaînes du PVC en se fixant à leurs extrémités', 'Le plastifiant est une petite molécule ajoutée : il ne modifie pas les chaînes.'),
    ] } },

  // [DSC] Erreur visée : croire que la cristallisation pendant la chauffe ne dépend pas de l'histoire thermique.
  { id: 'dsc-ana-trempe', domaine: DOM, titre: 'Un PET refroidi très vite',
    ...presenter({ contexte: `${DSC} Un échantillon de PET, polymère capable de cristalliser, a été refroidi lentement : il contient déjà beaucoup de zones cristallines. Un second échantillon a été refroidi très vite (trempé) : ses chaînes n’ont pas eu le temps de s’organiser.`,
      schema: { type: 'dsc', poly: 'pet-l', titre: 'PET refroidi lentement' } }),
    q: 'Que verra-t-on de plus sur le thermogramme du PET trempé, entre sa T_g et sa fusion ?', options: [
      F('Rien de plus : les deux thermogrammes sont alors tout à fait identiques', 'L’histoire thermique change l’organisation des chaînes, donc le thermogramme.'),
      F('Un deuxième saut de la ligne de base, plus haut en température', 'Il n’y a qu’une transition vitreuse.'),
      F('Un second pic endothermique de fusion, en plus du premier, vers 250 °C', 'Les deux fondent vers la même température : il n’y a qu’un pic de fusion.'),
      V('Un pic exothermique : des chaînes cristallisent pendant la chauffe', 'Au-dessus de T_g, les chaînes du PET trempé deviennent mobiles et s’organisent en zones cristallines : cela libère de l’énergie.'),
    ],
    justification: { q: 'Et le saut de T_g du PET trempé, comparé à celui du PET refroidi lentement ?', options: [
      V('Il est plus grand : il y a plus de zones amorphes', 'La transition vitreuse ne concerne que les zones amorphes.'),
      F('Il est plus petit : il y a moins de zones amorphes', 'Le PET trempé est presque entièrement amorphe.'),
      F('Il est le même : il ne dépend que de la nature du polymère', 'Sa hauteur dépend de la part de zones amorphes.'),
    ] } },

  // [REL] Erreur visée : croire qu'au-dessus de T_g un semi-cristallin coule ; relier T_g, T_f et usage.
  { id: 'dsc-ana-pp', domaine: DOM, titre: 'Une boîte en polypropylène à 20 °C',
    ...presenter({ contexte: `${DSC} Pour un polypropylène (PP) semi-cristallin, on lit T_g ≈ −10 °C et une fusion vers 165 °C. On l’utilise pour une boîte alimentaire, à 20 °C.`,
      schema: { type: 'dsc', poly: 'pp', titre: 'Polypropylène (PP)' } }),
    q: 'Comment se comporte la boîte à 20 °C ?', options: [
      F('Elle est cassante comme du verre, car on est au-dessus de T_g', 'Au-dessus de T_g, les zones amorphes sont caoutchouteuses, pas vitreuses.'),
      V('Solide et un peu souple : les cristaux la tiennent', 'Entre T_g et T_f, les cristaux tiennent la pièce et les zones amorphes, mobiles, lui donnent de la souplesse.'),
      F('Elle coule, car on est au-dessus de sa température T_g', 'Le PP ne coule qu’au-dessus de sa fusion, vers 165 °C.'),
      F('Elle est liquide, car le PP est un élastomère', 'Le PP est un thermoplastique semi-cristallin.'),
    ],
    justification: { q: 'Jusqu’à quelle température la boîte garde-t-elle sa forme ?', options: [
      F('Jusqu’à −10 °C, sa température de transition vitreuse T_g', 'À T_g, seules les zones amorphes changent d’état : les cristaux tiennent encore.'),
      F('Sans limite de température, car un polymère ne fond jamais', 'Les zones cristallines fondent à T_f.'),
      V('À peu près jusqu’à l’approche de sa fusion, vers 165 °C', 'En pratique on garde une marge : le PP se ramollit avant de fondre.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const DSC_VAL = [
  // [DSC] Erreur visée : lire T_g au sommet d'un pic.
  P({ id: 'dsc-val-pic', domaine: DOM, niveau: 1, titre: 'T_g lue au sommet du grand pic', plausible: false,
    ...presenter({ contexte: `${DSC} Voici le thermogramme d’un PET trempé (phénomènes endothermiques vers le haut).`,
      suite: 'Un élève écrit : « La température de transition vitreuse du PET est T_g ≈ 250 °C, au sommet du grand pic. »',
      schema: { type: 'dsc', poly: 'pet-t', titre: 'PET trempé' } }),
    reperes: [['Chauffe', '10 °C/min'], ['Sens', 'endothermique vers le haut']],
    estimation: { q: 'Sous quelle forme une transition vitreuse apparaît-elle sur un thermogramme ?', aide: 'Pensez à ce qui change à T_g : la mobilité des chaînes et la capacité thermique.', conclusion: 'Une transition vitreuse est un saut de la ligne de base. Le grand pic vers le haut, vers 250 °C, est la fusion.', options: [
      F('Un grand pic dans le sens « endo »', 'Un pic endothermique est une fusion.'),
      V('Un saut de la ligne de base', 'La capacité thermique change : la ligne de base se décale.'),
      F('Un pic dans le sens opposé à « endo »', 'Un pic exothermique est une cristallisation.'),
    ] },
    ver: 'Le grand pic vers le haut, vers 250 °C, est la fusion des zones cristallines (T_f). La transition vitreuse est le saut de la ligne de base vers 78 °C : T_g ≈ 78 °C.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('Il a confondu la fusion (pic) et la transition vitreuse (saut)', 'T_g se lit sur le saut de la ligne de base, à mi-hauteur.'),
      F('Il a mal lu l’axe des températures, gradué tous les 50 °C', 'Le pic est bien vers 250 °C : c’est son interprétation qui est fausse.'),
      F('Il aurait dû prendre le sommet du pic vers le bas, vers 135 °C environ', 'Ce pic exothermique est la cristallisation, pas la transition vitreuse.'),
    ] }),

  // [DSC] Lecture juste à mi-hauteur.
  P({ id: 'dsc-val-mihauteur', domaine: DOM, niveau: 1, titre: 'T_g du polystyrène lue à mi-hauteur', plausible: true,
    ...presenter({ contexte: `${DSC} Le thermogramme d’un polystyrène (PS) amorphe montre un saut de la ligne de base qui commence vers 92 °C et se termine vers 108 °C.`,
      suite: 'Un élève trace les deux lignes de base, avant et après le saut, puis la droite à mi-hauteur. Il écrit : « T_g ≈ 100 °C. »',
      schema: { type: 'dsc', poly: 'ps', titre: 'Polystyrène (PS)' } }),
    reperes: [['Début du saut', '≈ 92 °C'], ['Fin du saut', '≈ 108 °C']],
    estimation: { q: 'Où se trouve la mi-hauteur du saut, à peu près ?', aide: 'Le saut est à peu près symétrique : la mi-hauteur est vers le milieu.', conclusion: 'Vers le milieu du saut, entre 92 et 108 °C, soit vers 100 °C : la valeur de l’élève est cohérente.', options: [
      F('Vers 92 °C, au début du saut', 'C’est le début du saut.'),
      V('Vers 100 °C', 'C’est à peu près le milieu du saut.'),
      F('Vers 108 °C, à la fin du saut', 'C’est la fin du saut.'),
    ] },
    ver: 'La méthode est la bonne (tangentes avant et après, droite à mi-hauteur) et la valeur, environ 100 °C, est au milieu du saut : c’est la T_g usuelle du PS.',
    q2: 'Que faut-il préciser en donnant ce résultat ?',
    options: [
      F('La masse de l’échantillon pesé, qui fixe la valeur de T_g', 'La masse change la hauteur du saut, pas sa température.'),
      V('La méthode de lecture (mi-hauteur) et la vitesse de chauffe', 'T_g dépend un peu de la convention de lecture et de la vitesse de chauffe.'),
      F('Rien : T_g est une valeur exacte, comme une température de fusion d’un corps pur', 'La transition vitreuse s’étale sur plusieurs degrés : il faut une convention.'),
    ] }),

  // [DSC] Erreur visée : oublier de lire le sens « endo ».
  P({ id: 'dsc-val-sens', domaine: DOM, niveau: 2, titre: 'Un pic vers le bas : cristallisation ?', plausible: false,
    ...presenter({ contexte: `${DSC} Sur le logiciel de cet appareil, les phénomènes endothermiques sont dessinés vers le bas (flèche « endo » vers le bas). Le thermogramme d’un polypropylène montre un petit saut vers −10 °C et un grand pic vers le bas vers 165 °C.`,
      suite: 'Un élève écrit : « Le pic vers le bas à 165 °C est une cristallisation, car un pic vers le bas est toujours exothermique. »',
      schema: { type: 'dsc', poly: 'pp', endoHaut: false, titre: 'Polypropylène (PP), endo vers le bas' } }),
    reperes: [['Sens', 'endothermique vers le bas'], ['Pic', '≈ 165 °C']],
    estimation: { q: 'Sur ce thermogramme, un pic vers le bas correspond à quoi ?', aide: 'Lisez la flèche « endo ».', conclusion: 'Ici, endothermique = vers le bas : le pic à 165 °C est endothermique. C’est la fusion du PP.', options: [
      V('À un phénomène endothermique', 'La flèche « endo » pointe vers le bas.'),
      F('À un phénomène exothermique', 'C’est vrai seulement si l’endothermique est dessiné vers le haut.'),
      F('À une transition vitreuse du polymère', 'Une transition vitreuse est un saut, pas un pic.'),
    ] },
    ver: 'Le sens des pics dépend de l’appareil. Ici, l’endothermique est vers le bas : le pic à 165 °C est la fusion des zones cristallines du PP.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('Il a mal lu la température du pic sur l’axe des abscisses', 'La température est bien lue ; c’est l’interprétation qui est fausse.'),
      F('Le PP ne peut pas cristalliser, car c’est un polymère amorphe', 'Le PP isotactique est semi-cristallin.'),
      V('Il n’a pas lu le sens « endo » indiqué sur le thermogramme', 'Il faut toujours lire la convention avant d’interpréter un pic.'),
    ] }),
];

// ───────────────────────────── S'APP (situations) ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const CAHIERS = [
  { objet: 'un gobelet pour boissons chaudes, qui doit rester rigide à 90 °C', T: 90, bon: 'PS', raison: 'seul le PS a une T_g supérieure à 90 °C' },
  { objet: 'un capot d’appareil électrique, qui doit rester rigide à 70 °C', T: 70, bon: 'PVC rigide', raison: 'le PVC rigide (T_g ≈ 76 °C) convient, avec une marge faible ; le PS aussi, mais il est le plus cher' },
];
export const DSC_SIT = [
  {
    id: 'dsc-sapp-fiche', domaine: DOM, niveau: 2, titre: 'Polymères amorphes : choisir avec une fiche de données DSC',
    construire: () => {
      const c = tire(CAHIERS);
      const deux = c.bon === 'PVC rigide';
      return {
        enonce: `Un laboratoire doit choisir un polymère amorphe pour ${c.objet}. On dispose de la fiche de données ci-dessous (températures mesurées par DSC à 10 °C/min).`,
        tableau: { entetes: ['Polymère (amorphe)', 'T_g', 'Masse volumique', 'Prix indicatif'], lignes: [['PS', '≈ 100 °C', '1,05 g/mL', '€€'], ['PVC rigide', '≈ 76 °C', '1,40 g/mL', '€'], ['PVC plastifié (30 % de DEHP)', '≈ 4 °C', '1,25 g/mL', '€']] },
        etapes: [
          { id: 'quoi', titre: 'Ce qu’il faut comparer', q: 'Pour savoir si un polymère amorphe reste rigide à la température d’usage, que faut-il comparer ?',
            aide: 'En dessous de quelle température un polymère amorphe est-il vitreux, donc rigide ?',
            o: [V('Sa T_g et la température d’usage', 'Un polymère amorphe est vitreux, rigide, en dessous de T_g.'),
              F('Sa masse volumique et celle de l’eau', 'La masse volumique ne renseigne pas sur la rigidité à chaud.'),
              F('Son prix et la température d’usage', 'Le prix compte pour choisir entre deux polymères qui conviennent, pas pour savoir s’il reste rigide.')] },
          { id: 'donnees', titre: 'Les données utiles', q: 'Quelle colonne du tableau faut-il utiliser en premier ?',
            aide: 'Quelle grandeur dit à partir de quelle température le polymère devient souple ?',
            o: [F('La masse volumique', 'Elle ne dit rien du passage vitreux → caoutchouteux.'), V('La colonne T_g', 'C’est la température à partir de laquelle le polymère amorphe devient caoutchouteux.'), F('Le prix indicatif', 'Il sert seulement à départager.')] },
          { id: 'concl', titre: 'La conclusion', q: `Quel polymère choisir pour ${c.objet} ?`, aide: `Gardez les polymères dont T_g est au-dessus de ${c.T} °C, puis départagez par le prix.`,
            o: deux ? [V('Le PVC rigide', `Le PS et le PVC rigide ont une T_g au-dessus de ${c.T} °C ; le PVC rigide est le moins cher, mais la marge est faible (6 °C) : un essai s’impose.`),
              F('Le PVC plastifié', 'Sa T_g (≈ 4 °C) est bien en dessous : il est souple.'), F('Aucun ne convient', `Le PS et le PVC rigide ont une T_g au-dessus de ${c.T} °C.`)]
              : [V('Le PS', `${c.raison}. La marge reste faible (10 °C) : un essai s’impose.`), F('Le PVC rigide', 'Sa T_g (≈ 76 °C) est sous 90 °C : il serait caoutchouteux, donc il se déformerait.'), F('Le PVC plastifié', 'Sa T_g (≈ 4 °C) est bien en dessous : il est souple.')] },
        ],
        retenir: ['Un polymère amorphe est vitreux (rigide) en dessous de T_g et caoutchouteux (souple) au-dessus : on compare T_g à la température d’usage, avec une marge.'],
      };
    },
  },
  {
    id: 'dsc-sapp-lecture', domaine: DOM, niveau: 1, titre: 'Thermogramme DSC : par quoi commencer la lecture ?',
    construire: () => {
      const bas = Math.random() < 0.5;
      return {
        enonce: `Un technicien reçoit le thermogramme d’un échantillon de PET (chauffe à 10 °C/min). Le logiciel indique « endo ${bas ? '↓' : '↑'} » en haut à gauche. Il doit donner la température de transition vitreuse du PET.`,
        schema: { type: 'dsc', poly: 'pet-t', endoHaut: !bas, titre: 'Thermogramme reçu (PET)' },
        etapes: [
          { id: 'sens', titre: 'Le sens des pics', q: 'Que signifie l’indication « endo ' + (bas ? '↓' : '↑') + ' » ?',
            aide: 'Endothermique : l’échantillon absorbe de l’énergie.',
            o: [V(`Les phénomènes endothermiques sont dessinés ${bas ? 'vers le bas' : 'vers le haut'}`, 'Le sens dépend de l’appareil : on le lit avant tout.'),
              F('La température diminue pendant toute la durée de l’analyse', 'L’analyse est une chauffe : la température augmente.'),
              F('L’échantillon perd de la masse pendant la chauffe', 'La DSC mesure un flux thermique, pas une masse.')] },
          { id: 'quoi', titre: 'Ce qu’il cherche', q: 'Sur quel motif de la courbe lit-on la température de transition vitreuse ?',
            aide: 'Pensez à la forme : pic ou saut ?',
            o: [F('Le sommet du grand pic, le plus visible de la courbe', 'Le grand pic endothermique est la fusion.'), V('Le saut de la ligne de base, à basse température', 'T_g se lit sur ce saut, à mi-hauteur entre les deux lignes de base.'), F('Le pic dans le sens opposé à « endo »', 'C’est la cristallisation (exothermique).')] },
          { id: 'methode', titre: 'La méthode', q: 'Comment donner une seule valeur de T_g ?',
            aide: 'Le saut s’étale sur plusieurs degrés.',
            o: [F('Prendre la température du début du saut, là où la courbe commence à monter', 'C’est une autre convention (début du saut) : il faut alors la préciser ; la convention usuelle est la mi-hauteur.'), F('Prendre la température du sommet du pic le plus haut', 'Un sommet de pic n’est pas une transition vitreuse.'), V('Tracer les lignes de base avant et après, puis lire à mi-hauteur', 'C’est la méthode des tangentes.')] },
        ],
        retenir: ['Lire un thermogramme : d’abord le sens « endo », puis reconnaître le saut (T_g), le pic exothermique (cristallisation) et le pic endothermique (fusion). T_g se lit à mi-hauteur entre les deux lignes de base.'],
      };
    },
  },
];
