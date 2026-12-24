// Exercices de terminale STI2D, chapitre « Énergie mécanique » (rotation). Préfixe : sti2rot-.
// Ils accompagnent la simulation 499 ; les S'APP ne calculent jamais.
export const STI2ROT_DOM = 'Rotation et pression (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2ROT_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Rot', vue, titre, ...plus });

export const STI2ROT_SIT = [
  { id: 'sti2rot-sapp-roue', domaine: STI2ROT_DOM, niveau: 1, titre: 'La roue de secours',
    construire: () => ({
      enonce: 'Sur le bord d’une route, une conductrice de 62 kg veut changer une roue. Le boulon est serré à 110 N·m et la clé mesure 30 cm. Elle se demande avec quelle force pousser.',
      schema: dessin('cle', 'La clé et le boulon', { d: 0.3, inconnue: true }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche la conductrice ?', aide: 'La question porte sur son effort.',
          o: [V('La force à exercer', 'C’est son effort sur la clé.'), F('Le moment serrant', 'Il est déjà donné.'), F('La longueur utile', 'Elle est déjà connue.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert à rien ?', aide: 'Elle n’apparaît pas dans la relation du moment.',
          o: [F('Les 110 N·m', 'C’est ce qu’il faut atteindre.'), V('La masse de 62 kg', 'Elle n’intervient pas ici.'), F('La longueur de 30 cm', 'C’est le bras de levier.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que représente la valeur 30 cm ?', aide: 'C’est la distance entre l’axe et la force.',
          o: [F('Le moment de la force', 'Un moment se mesure en N·m.'), F('La hauteur de la roue', 'Elle ne sert pas.'), V('Le bras de levier', 'La force est appliquée en bout de clé.')] },
      ] }) },
  { id: 'sti2rot-sapp-portail', domaine: STI2ROT_DOM, niveau: 1, titre: 'Le moteur du portail',
    construire: () => ({
      enonce: 'Un portail de 180 kg est entraîné par un moteur dont la courbe couple-vitesse est connue. Le portail demande un couple de 12 N·m pendant son mouvement. L’installateur veut connaître la vitesse du moteur en fonctionnement.',
      schema: dessin('caracteristique', 'Le moteur et sa charge', { Cr: 12, point: false }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche l’installateur ?', aide: 'La question porte sur la vitesse.',
          o: [F('Le couple maximal du moteur', 'Il n’est pas demandé.'), V('La vitesse du moteur chargé', 'En régime permanent.'), F('La masse totale du portail', 'Elle est déjà donnée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelles informations faut-il garder ?', aide: 'Il faut le moteur et ce qu’il entraîne.',
          o: [F('La masse de 180 kg à elle seule', 'Elle ne donne pas le couple.'), F('Le couple de 12 N·m à lui seul', 'Il manque le moteur.'), V('La courbe du moteur et les 12 N·m', 'On cherche leur croisement.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Comment trouver la vitesse sur le graphique ?', aide: 'Moteur et charge ont le même couple.',
          o: [V('Au croisement des deux courbes', 'C’est le point de fonctionnement.'), F('Au point le plus haut du moteur', 'C’est le moteur à l’arrêt.'), F('Au bout de l’axe des vitesses', 'C’est le moteur à vide.')] },
      ] }) },
];

export const STI2ROT_ANA = [
  { id: 'sti2rot-ana-poignee', domaine: STI2ROT_DOM, titre: 'La poignée près des gonds',
    enonce: 'On déplace la poignée d’une porte : sa distance aux gonds est divisée par deux. La force reste la même.',
    schema: dessin('cle', 'Une force au bout d’un bras', { F: 100, d: 0.4 }),
    q: 'Que devient le moment de la force ?', options: [
      F('Il est multiplié par deux', 'Le bras de levier a diminué.'), V('Il est divisé par deux', 'M = F × d, avec d réduit.'), F('Il reste le même', 'Le bras de levier a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que M est proportionnel au bras de levier', 'M = F × d, avec d divisé par 2.'), F('parce que la force diminue en même temps', 'La force est la même.'), F('parce que la porte devient plus lourde', 'Sa masse ne change pas.')] } },
  { id: 'sti2rot-ana-axe', domaine: STI2ROT_DOM, titre: 'Pousser dans l’axe',
    enonce: 'La direction d’une force appliquée au bout d’une clé passe de perpendiculaire à dirigée vers l’axe du boulon.',
    schema: dessin('cle', 'La clé et le boulon', { F: 150, d: 0.3 }),
    q: 'Que devient le moment de la force ?', options: [
      F('Il est au plus', 'C’est le cas perpendiculaire.'), F('Il ne change pas', 'La direction de la force compte.'), V('Il devient nul', 'La force passe par l’axe.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la force est nulle', 'La force existe toujours.'), V('parce que le bras de levier est nul', 'La droite de la force passe par l’axe.'), F('parce que la clé devient beaucoup plus courte', 'Sa longueur est la même.')] } },
  { id: 'sti2rot-ana-tambour', domaine: STI2ROT_DOM, titre: 'Un tambour plus gros',
    enonce: 'Sur un treuil, le rayon du tambour passe de 2 cm à 4 cm, et sa vitesse de rotation reste la même.',
    schema: dessin('treuil', 'Le treuil', { w: 75 }),
    q: 'Que devient la vitesse de la charge ?', options: [
      V('Elle est doublée', 'v = R × ω, avec R doublé.'), F('Elle tombe de moitié', 'R est multiplié par 2.'), F('Elle reste égale', 'R intervient dans la vitesse.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la vitesse de rotation est doublée', 'Elle est la même.'), F('parce que la charge s’allège', 'La charge ne change pas.'), V('parce que v est proportionnelle à R', 'À ω égal, v suit R.')] } },
  { id: 'sti2rot-ana-charge', domaine: STI2ROT_DOM, titre: 'Une charge plus lourde',
    enonce: 'Le couple résistant d’un treuil augmente, avec le même moteur.',
    schema: dessin('caracteristique', 'Le moteur et sa charge', { Cr: 16 }),
    q: 'Que devient la vitesse de rotation ?', options: [
      F('Elle augmente', 'La droite du moteur descend.'), V('Elle diminue', 'Le croisement se déplace vers la gauche.'), F('Rien ne change', 'Le point de fonctionnement change.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le moteur s’arrête aussitôt', 'Il continue de tourner.'), F('parce que la tension du réseau diminue', 'Elle ne change pas.'), V('parce que le couple moteur grandit quand ω baisse', 'La charge est plus grande.')] } },
];

export const STI2ROT_VAL = [
  P({ id: 'sti2rot-val-cle', titre: 'La clé d’un cycliste', plausible: true,
    enonce: 'Un cycliste pousse avec 100 N au bout d’une clé de 20 cm. Il annonce un moment de 20 N·m.',
    schema: dessin('cle', 'La clé', { F: 100, d: 0.2 }),
    reperes: [['Boulon de vélo', 'quelques dizaines de N·m'], ['Boulon de roue de voiture', 'environ 110 N·m']],
    estimation: { q: 'Quel ordre de grandeur pour ce moment ?', aide: 'La longueur doit être en mètres.', conclusion: '100 × 0,20 = 20 N·m.', options: [
      V('Environ 20 N·m', '100 N à 0,20 m.'), F('Environ 2 000 N·m', 'La longueur est restée en cm.'), F('Environ 0,002 N·m', 'La longueur a été divisée.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Pourquoi convertir les 20 cm en mètres ?',
    options: [
      F('pour obtenir un résultat en newtons', 'On cherche un moment.'), F('pour augmenter la force', 'La force ne change pas.'), V('pour obtenir un moment en N·m', 'N × m donne des N·m.')] }),
  P({ id: 'sti2rot-val-treuil', titre: 'Un treuil très rapide', plausible: false,
    enonce: 'Un treuil a un tambour de rayon 5 cm qui tourne à 20 rad/s. Un élève annonce 100 m/s pour la charge.',
    schema: dessin('treuil', 'Le treuil', { w: 20, R: 0.05 }),
    reperes: [['Ascenseur d’immeuble', 'environ 1 m/s'], ['Voiture sur autoroute', 'environ 36 m/s']],
    estimation: { q: 'Quelle vitesse peut-on attendre ?', aide: 'v = R × ω, avec R en mètres.', conclusion: '0,05 × 20 = 1 m/s.', options: [
      F('Environ 100 m/s', 'Le rayon est resté en cm.'), V('Environ 1 m/s', 'La charge monte à la vitesse d’un ascenseur.'), F('Environ 0,01 m/s', 'C’est beaucoup trop lent.')] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'Quelle erreur donne ce résultat ?',
    options: [
      V('il a gardé le rayon en centimètres', '5 × 20 = 100.'), F('il a divisé la vitesse de rotation par le rayon', 'Cela donnerait 4.'), F('il a confondu charge et moteur', 'Ce n’est pas la cause.')] }),
  P({ id: 'sti2rot-val-moteur', titre: 'La puissance d’un petit moteur', plausible: false,
    enonce: 'Un moteur de jouet fournit un couple de 0,02 N·m à 300 rad/s. Un élève annonce 15 000 W.',
    schema: dessin('treuil', 'Un moteur et son tambour', { w: 300, R: null }),
    reperes: [['Un jouet à piles', 'quelques watts'], ['Un aspirateur', 'environ 1 000 W']],
    estimation: { q: 'Quel ordre de grandeur pour la puissance ?', aide: 'P = C × ω.', conclusion: '0,02 × 300 = 6 W.', options: [
      F('Environ 900 W', 'C’est la puissance d’un aspirateur.'), F('Environ 1 W', 'La puissance serait trop faible.'), V('Environ 6 W', 'La puissance d’un jouet.')] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'Quelle erreur explique les 15 000 W ?',
    options: [
      F('il a ajouté une durée', 'Aucune durée n’est donnée.'), V('il a divisé ω par le couple', '300 divisé par 0,02 = 15 000.'), F('il a confondu watt et kilowatt', 'L’erreur est plus grande.')] }),
];
