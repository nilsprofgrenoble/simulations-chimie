// Exercices de première STL, biochimie-biologie, « Nutrition » (digestion de l’amidon par l’amylase). Préfixe : bbam-.
// Ils accompagnent la simulation 503 (niveau en préparation) ; qualitatifs : aucun calcul. Contextes et relevés inventés, plausibles.
import { plaque } from './bbAmylaseModele.js';
export const BBAM_DOM = 'Digestion enzymatique (1re STL biochimie-biologie)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: BBAM_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (titre, plus = {}) => ({ type: 'bbAmylase', titre, ...plus });
const X = c => plaque(10, c).map(p => p.X), VIDE = Array(6).fill(null);
const tube = (nom, ...textes) => ({ nom, textes });

export const BBAM_SIT = [
  { id: 'bbam-sapp-temoin', domaine: BBAM_DOM, niveau: 1, titre: 'Le tube témoin',
    construire: () => ({
      enonce: 'Inès veut montrer que l’amylase digère l’amidon. Elle prépare un tube A avec de l’empois d’amidon et de l’amylase, et un tube B avec de l’empois d’amidon et de l’eau. Les deux restent 15 min à 37 °C, puis elle teste chaque tube à l’eau iodée. Le tube B est rangé sur la gauche du portoir.',
      schema: dessin('Les deux tubes d’Inès', { vue: 'tubes', tubes: [tube('A', 'empois + amylase', '37 °C, 15 min'), tube('B', 'empois + eau', '37 °C, 15 min')] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'but', titre: 'Le but', q: 'Que cherche-t-elle à montrer ?', aide: 'Relisez la première phrase.',
          o: [F('Que l’eau iodée contient de l’amidon', 'L’eau iodée sert à repérer l’amidon.'), V('Que l’amylase digère l’amidon', 'C’est l’hypothèse testée.'), F('Que 37 °C est la meilleure température', 'Une seule température est utilisée.')] },
        { id: 'difference', titre: 'La différence', q: 'Qu’est-ce qui change entre A et B ?', aide: 'Comparez ce que contient chaque tube.',
          o: [V('La présence d’amylase', 'Le tube B reçoit de l’eau à la place.'), F('La durée passée au bain', '15 min pour les deux.'), F('La température du bain', '37 °C pour les deux.')] },
        { id: 'inutile', titre: 'Le tri', q: 'Quelle information ne sert à rien ici ?', aide: 'Laquelle ne change rien au résultat ?',
          o: [F('La durée de 15 min', 'Elle doit être la même pour comparer.'), F('L’eau versée dans le tube B à la place de l’amylase', 'Elle remplace l’amylase, à volume égal.'), V('La place du tube B sur le portoir', 'Elle n’agit pas sur la réaction.')] },
      ] }) },
  { id: 'bbam-sapp-plaque', domaine: BBAM_DOM, niveau: 1, titre: 'Lire un compte rendu',
    construire: () => ({
      enonce: 'Malo laisse agir de l’amylase sur de l’empois d’amidon, à 37 °C. Il teste une goutte à l’eau iodée. À 0 min, elle devient bleu-noir. À 4 min, elle devient violette. À 10 min, elle reste jaune, comme l’eau iodée seule.',
      schema: dessin('La plaque de Malo', { lignes: [{ nom: 'tube de Malo', X: X({}).map((x, i) => (i === 0 || i === 2 || i === 5 ? x : null)) }] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'revele', titre: 'Le réactif', q: 'Que révèle l’eau iodée ?', aide: 'Elle change de couleur au début, pas à la fin.',
          o: [F('L’amylase', 'L’amylase est présente du début à la fin.'), F('Le maltose', 'Il est présent à 10 min, et pourtant l’eau iodée reste jaune.'), V('L’amidon', 'Bleu-noir à 0 min, quand il est encore entier.')] },
        { id: 'debut', titre: 'Le départ', q: 'Pourquoi un prélèvement à 0 min ?', aide: 'Une évolution se juge par rapport à un départ.',
          o: [V('Pour connaître l’état de départ', 'On vérifie que l’amidon est bien là.'), F('Pour laisser au tube le temps de refroidir', 'Le tube est à 37 °C, il y reste.'), F('Pour activer l’amylase', 'Un prélèvement n’active rien.')] },
        { id: 'fin', titre: 'L’arrivée', q: 'Que signifie le jaune à 10 min ?', aide: 'À quoi le compare-t-il ?',
          o: [F('Qu’un colorant jaune s’est formé dans le tube', 'C’est la couleur de l’eau iodée seule.'), V('Que l’amidon n’est plus décelable', 'L’eau iodée garde sa couleur.'), F('Que l’amylase a disparu', 'L’eau iodée ne renseigne pas sur l’amylase.')] },
      ] }) },
  { id: 'bbam-sapp-protocole', domaine: BBAM_DOM, niveau: 1, titre: 'Un essai à six températures',
    construire: () => ({
      enonce: 'Un technicien étudie l’effet de la température sur une amylase. Il prépare six tubes identiques, à pH 6,8. Il en place un à 5 °C, un à 20 °C, un à 37 °C, un à 50 °C, un à 65 °C et un à 80 °C. Toutes les minutes, pendant 10 min, il teste une goutte de chaque tube à l’eau iodée. Il note le temps au bout duquel elle reste jaune.',
      schema: dessin('Trois des six tubes', { vue: 'tubes', tubes: [tube('1', '5 °C', 'pH 6,8'), tube('3', '37 °C', 'pH 6,8'), tube('6', '80 °C', 'pH 6,8')] }),
      schemaEnIndice: true,
      etapes: [
        { id: 'variable', titre: 'Ce qu’il fait varier', q: 'Quelle grandeur le technicien fait-il varier ?', aide: 'Elle est différente dans chaque tube.',
          o: [F('Le pH', 'Il vaut 6,8 partout.'), V('La température', 'De 5 à 80 °C.'), F('La durée du suivi', '10 min pour tous.')] },
        { id: 'fixe', titre: 'Ce qu’il garde fixe', q: 'Pourquoi garder le même pH partout ?', aide: 'Le pH agit aussi sur l’enzyme.',
          o: [V('Pour que seule la température explique les écarts', 'On ne change qu’une chose à la fois.'), F('Parce que le pH n’a aucun effet sur l’activité d’une enzyme', 'Il en a un, justement.'), F('Pour que l’eau iodée devienne jaune dans tous les tubes', 'La couleur est le résultat attendu, pas un réglage.')] },
        { id: 'question', titre: 'La question', q: 'Quelle grandeur pourra-t-il estimer ?', aide: 'Cherchez le tube devenu jaune en premier.',
          o: [F('Le pH optimal', 'Il faudrait faire varier le pH.'), F('La masse d’amidon de départ', 'Elle est la même dans les six tubes.'), V('La température optimale', 'Elle est proche de celle du tube devenu jaune en premier.')] },
      ] }) },
  { id: 'bbam-sapp-digestion', domaine: BBAM_DOM, niveau: 1, titre: 'Trois actions sur une bouchée',
    construire: () => ({
      enonce: 'Dans la bouche, les dents broient le pain, et l’amylase de la salive commence à couper l’amidon. Dans l’estomac, des contractions brassent les aliments. Le suc gastrique y apporte de l’acide chlorhydrique et une enzyme, la pepsine, qui coupe les protéines.',
      schema: dessin('Une molécule d’amidon', { vue: 'amidon' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'mecanique', titre: 'Action mécanique', q: 'Laquelle est une action mécanique ?', aide: 'Elle fait des morceaux plus petits, sans changer les molécules.',
          o: [F('L’action de la pepsine', 'Une enzyme coupe des molécules.'), F('L’action de l’acide chlorhydrique', 'C’est une action chimique.'), V('Le broyage par les dents', 'Les molécules restent les mêmes.')] },
        { id: 'enzymes', titre: 'Les enzymes', q: 'Quelles sont les deux enzymes du texte ?', aide: 'Chacune coupe une sorte de molécule.',
          o: [V('L’amylase et la pepsine', 'L’une pour l’amidon, l’autre pour les protéines.'), F('L’amylase et l’acide chlorhydrique', 'L’acide n’est pas une enzyme.'), F('La salive et le suc gastrique', 'Ce sont des liquides qui en contiennent.')] },
        { id: 'cible', titre: 'La cible', q: 'Quelle molécule du pain l’amylase coupe-t-elle ?', aide: 'Lisez ce qui se passe dans la bouche.',
          o: [F('Les protéines', 'C’est la cible de la pepsine.'), V('L’amidon', 'La digestion commence dans la bouche.'), F('L’acide chlorhydrique', 'Il vient de l’estomac.')] },
      ] }) },
  { id: 'bbam-sapp-courbe', domaine: BBAM_DOM, niveau: 1, titre: 'Comprendre une courbe d’activité',
    construire: () => ({
      enonce: 'La notice d’une amylase dit : « Activité mesurée à 37 °C pendant 10 min. pH optimal : 6,8. En dessous de pH 4, l’activité est presque nulle. » Une courbe l’accompagne ; elle donne l’activité en pourcentage du maximum.',
      schema: dessin('La courbe de la notice', { vue: 'courbe', genre: 'pH' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'axe', titre: 'L’axe horizontal', q: 'Que lit-on sur l’axe horizontal ?', aide: 'La notice parle d’un optimum de quelle grandeur ?',
          o: [F('La température', 'Elle est fixée à 37 °C.'), F('Le temps', 'La mesure dure toujours 10 min.'), V('Le pH', 'La notice donne un pH optimal.')] },
        { id: 'cent', titre: 'Les 100 %', q: 'Que veut dire « 100 % » ?', aide: '« en pourcentage du maximum ».',
          o: [F('Tout l’amidon a été digéré', 'La courbe parle d’activité, pas de quantité restante.'), V('L’activité la plus grande', 'Celle du pH optimal.'), F('Le pH vaut 100', 'Le pH se lit sur l’autre axe.')] },
        { id: 'fixe', titre: 'Les conditions', q: 'Quelles conditions sont les mêmes pour toutes les mesures ?', aide: 'Deux nombres sont donnés dès la première phrase.',
          o: [V('37 °C et 10 min', 'Seul le pH change.'), F('pH 6,8 et 10 min', 'Le pH varie d’une mesure à l’autre.'), F('pH 4 et 37 °C', 'Le pH varie d’une mesure à l’autre.')] },
      ] }) },
  { id: 'bbam-sapp-fehling', domaine: BBAM_DOM, niveau: 1, titre: 'Deux réactifs, deux questions',
    construire: () => ({
      enonce: 'Un tube contient de l’empois d’amidon et de l’amylase. Au début et à la fin, Sacha fait deux tests : à l’eau iodée, qui bleuit avec l’amidon ; à la liqueur de Fehling chauffée, qui donne un dépôt rouge brique avec les sucres réducteurs comme le maltose.',
      schema: dessin('Avant de chauffer la liqueur de Fehling', { vue: 'fehling' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'reste', titre: 'Le premier test', q: 'À quoi sert l’eau iodée ici ?', aide: 'Que devient-elle avec l’amidon ?',
          o: [V('À savoir s’il reste de l’amidon', 'Elle bleuit en sa présence.'), F('À savoir s’il y a du maltose', 'C’est le rôle de l’autre réactif.'), F('À arrêter l’action de l’amylase avant la fin', 'C’est un test, pas une étape de la digestion.')] },
        { id: 'apparait', titre: 'Le second test', q: 'À quoi sert la liqueur de Fehling ?', aide: 'Avec quels sucres réagit-elle ?',
          o: [F('À repérer l’amylase encore présente', 'Elle ne réagit pas avec l’enzyme dans ce test.'), F('À colorer l’amidon', 'Il ne donne pas de dépôt.'), V('À repérer les sucres réducteurs', 'Ceux qui se forment, comme le maltose.')] },
        { id: 'condition', titre: 'Une condition', q: 'Que ne faut-il pas oublier avec la liqueur de Fehling ?', aide: 'Un mot de l’énoncé.',
          o: [F('De la refroidir', 'C’est le contraire.'), V('De la chauffer', 'À froid, le dépôt ne se forme pas de façon visible.'), F('D’y ajouter de l’iode', 'Les deux tests sont séparés.')] },
      ] }) },
];

export const BBAM_ANA = [
  { id: 'bbam-ana-glace', domaine: BBAM_DOM, titre: 'Sortie de la glace',
    enonce: 'Un tube d’empois et d’amylase a passé 10 min dans la glace. On le place maintenant à 37 °C pendant 15 min.',
    schema: dessin('Le même tube, à deux moments', { vue: 'tubes', tubes: [tube('1', 'dans la glace', '10 min'), tube('1', 'puis à 37 °C', '15 min')] }),
    q: 'Que donnera l’eau iodée à la fin ?', options: [
      F('Elle deviendra bleu-noir', 'L’enzyme a retrouvé son activité.'), V('Elle restera jaune', 'L’amidon est digéré à 37 °C.'), F('Elle deviendra rouge brique', 'C’est la couleur du test de Fehling.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le froid a déplié puis replié l’enzyme', 'Rien ne montre un tel dépliage.'), F('parce que le froid a digéré l’amidon', 'C’est l’enzyme qui digère.'), V('parce que le froid ne fait que ralentir l’enzyme', 'Sa forme est restée intacte.')] } },
  { id: 'bbam-ana-bouillie', domaine: BBAM_DOM, titre: 'L’amylase bouillie',
    enonce: 'On fait bouillir une solution d’amylase pendant 5 min. On la refroidit, puis on l’ajoute à de l’empois d’amidon à 37 °C.',
    schema: dessin('L’enzyme avant l’ébullition', { vue: 'enzyme' }),
    q: 'Que se passe-t-il en 15 min ?', options: [
      V('Rien : l’amidon reste entier', 'L’enzyme a perdu son site actif.'), F('L’amidon est digéré comme d’habitude', 'Il faudrait une enzyme active.'), F('L’amidon est digéré plus vite', 'La chaleur a détruit l’activité.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’enzyme s’est évaporée', 'Une protéine ne s’évapore pas dans ces conditions.'), V('parce que la chaleur a déplié l’enzyme', 'Les liaisons faibles sont rompues.'), F('parce que la chaleur a coupé l’enzyme en acides aminés', 'La chaîne reste entière.')] } },
  { id: 'bbam-ana-estomac', domaine: BBAM_DOM, titre: 'L’amylase dans l’acide',
    enonce: 'On place de l’amylase salivaire et de l’empois à 37 °C dans une solution de pH 2, comme dans un estomac à jeun.',
    schema: dessin('L’activité selon le pH', { vue: 'courbe', genre: 'pH' }),
    q: 'Que devient l’amidon en 10 min ?', options: [
      F('Il est entièrement digéré', 'L’activité est presque nulle à ce pH.'), F('Il est digéré à moitié', 'Il faudrait un pH proche de 5.'), V('Il reste presque intact', 'L’enzyme ne travaille pas à pH 2.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que ce pH est trop loin de l’optimum', 'L’optimum est proche de 6,8.'), F('parce que 37 °C est une température trop basse', 'C’est celle du corps.'), F('parce que l’amidon n’existe pas en milieu acide', 'Il y est toujours présent.')] } },
  { id: 'bbam-ana-duree', domaine: BBAM_DOM, titre: 'Dix minutes ou deux heures',
    enonce: 'À 55 °C, une amylase digère l’amidon plus vite qu’à 37 °C pendant les dix premières minutes. On veut maintenant qu’elle travaille pendant deux heures.',
    schema: dessin('L’activité selon la température', { vue: 'courbe', genre: 'T' }),
    q: 'Quelle enzyme sera encore active après deux heures ?', options: [
      F('Celle du tube à 55 °C', 'Elle se dénature peu à peu.'), V('Celle du tube à 37 °C', 'Elle est moins rapide, mais elle dure.'), F('Aucune des deux', 'À 37 °C, elle reste active des heures.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce qu’une enzyme travaille mieux quand elle est lente', 'Lente ou rapide, elle fait la même coupure.'), F('parce que l’enzyme est consommée par la réaction', 'Elle ressort intacte de chaque coupure.'), V('parce qu’à 55 °C l’enzyme se dénature avec le temps', 'La perte augmente avec la durée.')] } },
  { id: 'bbam-ana-dose', domaine: BBAM_DOM, titre: 'Deux fois plus d’amylase',
    enonce: 'Deux tubes contiennent le même empois, à 37 °C et pH 6,8. Le tube 2 a reçu deux fois plus d’amylase que le tube 1, à volume total égal.',
    schema: dessin('Les deux tubes', { vue: 'tubes', tubes: [tube('1', 'amylase', '37 °C'), tube('2', '2 fois plus', '37 °C')] }),
    q: 'Dans lequel l’eau iodée restera-t-elle jaune en premier ?', options: [
      V('Dans le tube 2', 'Plus d’enzymes coupent en même temps.'), F('Dans le tube 1', 'Il a moins d’enzymes.'), F('Dans les deux à la fois', 'La quantité d’enzyme change la vitesse.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’amylase se transforme en maltose', 'Le maltose vient de l’amidon.'), V('parce que plus de coupures se font en même temps', 'Chaque enzyme enchaîne les siennes.'), F('parce que l’amylase ajoutée refroidit un peu le tube', 'Le bain impose la température.')] } },
  { id: 'bbam-ana-ramifie', domaine: BBAM_DOM, titre: 'Les morceaux ramifiés',
    enonce: 'L’amylase coupe les liaisons α(1→4) de l’amidon, mais pas les liaisons α(1→6) des ramifications. On la laisse agir longtemps, seule.',
    schema: dessin('Une molécule d’amidon', { vue: 'amidon' }),
    q: 'Que trouve-t-on à la fin ?', options: [
      F('Uniquement du glucose', 'L’amylase libère surtout du maltose, et les ramifications résistent.'), F('De longues chaînes d’amidon encore entières', 'Les liaisons α(1→4) ont été coupées.'), V('Du maltose et des fragments ramifiés', 'Et aussi du maltotriose et un peu de glucose.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’eau vient à manquer dans le tube', 'Elle est présente en très grand excès.'), V('parce que les liaisons α(1→6) résistent à l’amylase', 'Elles restent dans les petits fragments.'), F('parce que l’amylase colle les glucoses entre eux', 'Elle coupe, elle n’assemble pas ici.')] } },
];

export const BBAM_VAL = [
  P({ id: 'bbam-val-frigo', titre: 'Une nuit dans la glace', plausible: false,
    enonce: 'Une solution d’amylase, sans amidon, a passé la nuit dans la glace. Un élève écrit : « Elle est dénaturée. Elle ne digérera plus jamais l’amidon. »',
    schema: dessin('L’enzyme avant la nuit', { vue: 'enzyme' }),
    reperes: [['Dans la glace', 'enzyme très ralentie'], ['Dans l’eau bouillante', 'enzyme dépliée']],
    estimation: { q: 'Quel est l’effet de la glace sur l’enzyme ?', aide: 'Pensez à ce que fait l’enzyme une fois réchauffée.', conclusion: 'Réchauffée, l’enzyme reprend son activité.', options: [
      F('Elle la déplie peu à peu', 'C’est l’effet d’une forte chaleur.'), V('Elle la ralentit', 'Sa forme ne change pas.'), F('Elle la coupe', 'La chaîne reste entière.')] },
    ver: 'Le froid ralentit l’enzyme, il ne la dénature pas ici.',
    q2: 'Quel essai le montrerait ?',
    options: [
      V('l’ajouter à de l’empois à 37 °C et suivre l’amidon', 'Il serait digéré.'), F('la laisser une nuit de plus dans la glace, sans amidon', 'Sans amidon, on n’observe rien.'), F('la faire bouillir puis l’ajouter à de l’empois', 'Cette fois, elle serait dénaturée.')] }),
  P({ id: 'bbam-val-temoin', titre: 'Le tube qui prouve', plausible: true,
    enonce: 'Deux tubes d’empois restent 10 min à 37 °C. Avec de l’amylase, l’eau iodée finit par rester jaune. Avec de l’eau à la place, elle devient toujours bleu-noir. Une élève conclut : « C’est bien l’amylase qui a fait disparaître l’amidon. »',
    schema: dessin('Les deux plaques', { lignes: [{ nom: 'avec amylase', X: X({}) }, { nom: 'sans amylase', X: X({ enzyme: 'absente' }) }] }),
    reperes: [['Eau iodée et amidon', 'bleu-noir'], ['Eau iodée seule', 'jaune']],
    estimation: { q: 'Qu’est-ce qui diffère entre les deux tubes ?', aide: 'Lisez les noms des deux lignes.', conclusion: 'Un seul élément change : l’amylase.', options: [
      F('La température', '37 °C pour les deux.'), F('La durée', '10 min pour les deux.'), V('L’amylase', 'Présente dans un seul tube.')] },
    ver: 'Le témoin permet cette conclusion.',
    q2: 'Que faudrait-il ajouter pour montrer que des sucres se sont formés ?',
    options: [
      F('un second test à l’eau iodée, dans le même tube', 'Il ne renseigne que sur l’amidon.'), V('un test à la liqueur de Fehling, à chaud', 'Elle réagit avec les sucres réducteurs.'), F('une mesure de la température de chaque tube', 'Elle ne dit rien des sucres.')] }),
  P({ id: 'bbam-val-optimum', titre: 'Un optimum à 80 °C ?', plausible: false,
    enonce: 'Un groupe teste une amylase humaine et annonce : « Sa température optimale est de 80 °C. »',
    schema: dessin('Des tubes à trois températures', { vue: 'tubes', tubes: [tube('1', '20 °C'), tube('2', '40 °C'), tube('3', '80 °C')] }),
    reperes: [['Température du corps', '37 °C'], ['À 55 °C pendant 30 min', 'l’amylase humaine perd l’essentiel de son activité']],
    estimation: { q: 'Que devient cette enzyme à 80 °C ?', aide: 'Comparez avec ce qui se passe déjà à 55 °C.', conclusion: 'À 80 °C, elle ne travaille que quelques instants.', options: [
      V('Elle se dénature très vite', 'Déjà rapide à 55 °C.'), F('Elle travaille deux fois plus vite', 'Elle n’a plus de site actif.'), F('Elle reste intacte', 'Elle ne résiste pas à 55 °C.')] },
    ver: '80 °C est bien trop chaud pour cette amylase humaine.',
    q2: 'Quelle inversion expliquerait cette annonce ?',
    options: [
      F('ils ont ajouté beaucoup trop d’amidon dans tous les tubes', 'Cela ne désignerait pas 80 °C.'), F('ils ont mesuré le pH au lieu de la température', 'Un pH ne vaut pas 80.'), V('ils ont pris le tube resté bleu pour le tube digéré', 'Bleu-noir veut dire amidon intact.')] }),
  P({ id: 'bbam-val-sucre', titre: 'Le pain qui devient sucré', plausible: true,
    enonce: 'Quand on mâche longtemps du pain sans l’avaler, un léger goût sucré apparaît. Une élève l’explique : « L’amylase de ma salive forme du maltose. »',
    schema: dessin('L’amidon du pain', { vue: 'amidon' }),
    reperes: [['Amidon', 'pas de goût sucré'], ['Maltose', 'goût un peu sucré']],
    estimation: { q: 'Que devient l’amidon du pain dans la bouche ?', aide: 'La salive contient de l’amylase.', conclusion: 'Une partie de l’amidon est coupée en maltose.', options: [
      F('Il s’évapore', 'L’amidon est un solide, il ne s’évapore pas.'), V('Il est en partie coupé', 'L’amylase agit dès la bouche.'), F('Il ne change pas', 'L’amylase est déjà là.')] },
    ver: 'L’explication est cohérente.',
    q2: 'Pourquoi faut-il mâcher longtemps ?',
    options: [
      V('pour laisser à l’enzyme le temps d’agir', 'La réaction demande un peu de temps.'), F('pour que la bouche atteigne la bonne température', 'Elle est déjà proche de 37 °C.'), F('pour que les dents coupent les molécules d’amidon', 'Le broyage ne coupe pas les liaisons.')] }),
  P({ id: 'bbam-val-peptide', titre: 'Une protéine bouillie', plausible: false,
    enonce: 'Un élève écrit : « En bouillant quelques minutes, l’amylase s’est séparée en acides aminés, donc elle n’est plus une protéine. » Pourtant, le test du biuret, violet quand des acides aminés sont encore liés entre eux, est toujours positif.',
    schema: dessin('L’enzyme avant l’ébullition', { vue: 'enzyme' }),
    reperes: [['Liaisons faibles', 'rompues par la chaleur'], ['Liaisons entre acides aminés', 'solides, elles tiennent']],
    estimation: { q: 'Que montre la couleur violette ?', aide: 'Quand ce test est-il violet ?', conclusion: 'L’enzyme n’a pas été séparée en acides aminés.', options: [
      F('Il reste de l’amidon', 'Ce test ne le détecte pas.'), F('L’enzyme est encore active et digère l’amidon', 'Le test ne mesure pas l’activité.'), V('Il reste des acides aminés liés', 'Séparés, ils ne donneraient pas de violet.')] },
    ver: 'La dénaturation déplie la chaîne, elle ne la coupe pas.',
    q2: 'Comment corriger la phrase ?',
    options: [
      F('l’amylase s’est transformée en amidon', 'Ce sont deux familles de molécules différentes.'), V('l’amylase s’est dépliée et a perdu son site actif', 'C’est la dénaturation.'), F('l’amylase a seulement été ralentie par la chaleur', 'Elle ne repart pas au refroidissement.')] }),
  P({ id: 'bbam-val-trajet', titre: 'Après l’estomac', plausible: true,
    enonce: 'Un exposé affirme : « L’amylase de la salive est arrêtée dans l’estomac, mais la digestion de l’amidon reprend dans l’intestin grêle. »',
    schema: dessin('L’activité de l’amylase selon le pH', { vue: 'courbe', genre: 'pH' }),
    reperes: [['pH de l’estomac à jeun', 'de 1 à 3'], ['pH de l’intestin grêle', 'de 6 à 7,4']],
    estimation: { q: 'Dans quel organe le pH convient-il à une amylase ?', aide: 'Reportez les deux pH sur la courbe.', conclusion: 'Le pH de l’intestin grêle est proche de l’optimum.', options: [
      V('L’intestin grêle', 'De 6 à 7,4, près du sommet.'), F('L’estomac', 'Activité presque nulle.'), F('Aucun des deux', 'L’un des deux est proche de 6,8.')] },
    ver: 'L’affirmation est juste.',
    q2: 'D’où vient l’amylase qui agit dans l’intestin grêle ?',
    options: [
      F('des aliments eux-mêmes, une fois broyés par les dents', 'Elle vient du corps.'), F('de la paroi de l’estomac, comme l’acide', 'L’estomac ne fabrique pas d’amylase.'), V('du pancréas, qui la déverse dans l’intestin', 'C’est l’amylase pancréatique.')] }),
];
