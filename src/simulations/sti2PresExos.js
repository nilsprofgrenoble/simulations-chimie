// Exercices de terminale STI2D, chapitre « Énergie mécanique » (pression). Préfixe : sti2pres-.
// Ils accompagnent la simulation 500 ; les S'APP ne calculent jamais.
import { STI2ROT_DOM } from './sti2RotExos.js';
export const STI2PRES_DOM = STI2ROT_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2PRES_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Pres', vue, titre, ...plus });

export const STI2PRES_SIT = [
  { id: 'sti2pres-sapp-neige', domaine: STI2PRES_DOM, niveau: 1, titre: 'La randonnée dans la neige',
    construire: () => ({
      enonce: 'Un randonneur de 1,80 m, qui pèse 750 N avec son sac, s’enfonce dans la neige. Ses chaussures ont une surface d’appui de 0,040 m². Il veut savoir quelle surface de raquettes il lui faut pour moins s’enfoncer.',
      schema: dessin('appui', 'Une personne sur la neige', { F: 750, S: 0.04 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche le randonneur ?', aide: 'La question porte sur les raquettes.',
          o: [F('Son poids avec le sac', 'Il est déjà donné.'), V('La surface des raquettes', 'Pour réduire la pression.'), F('La hauteur de la neige', 'Elle n’est pas demandée.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Elle n’intervient pas dans la pression.',
          o: [F('Le poids de 750 N', 'C’est la force pressante.'), F('La surface de 0,040 m²', 'Elle permet de comparer.'), V('La taille de 1,80 m', 'Elle ne change rien à la pression.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que veut dire « s’enfoncer moins » ?', aide: 'Pensez à p = F divisée par S.',
          o: [V('Exercer une pression plus faible', 'À poids égal, il faut plus de surface.'), F('Avoir un poids plus faible', 'Le poids ne change pas.'), F('Marcher plus vite sur la neige', 'La vitesse ne joue pas ici.')] },
      ] }) },
  { id: 'sti2pres-sapp-lac', domaine: STI2PRES_DOM, niveau: 1, titre: 'La montre de plongée',
    construire: () => ({
      enonce: 'Une montre est annoncée étanche jusqu’à 3 bar de pression relative. Sa propriétaire veut plonger à 15 m dans un lac de 2 km de long. Elle se demande si la montre tiendra.',
      schema: dessin('cuve', 'Un capteur en profondeur', { h: 15 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il connaître pour répondre ?', aide: 'La montre est limitée par une pression.',
          o: [V('La pression à 15 m', 'On la compare à 3 bar.'), F('La température de l’eau', 'Elle n’est pas la limite.'), F('La longueur du lac', 'Elle ne change pas la pression.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'La pression ne dépend pas de l’étendue de l’eau.',
          o: [F('La profondeur de 15 m', 'C’est h dans la relation.'), V('La longueur de 2 km', 'La pression ne dépend que de la profondeur.'), F('La limite de 3 bar', 'C’est la comparaison à faire.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que signifie « 3 bar de pression relative » ?', aide: 'Relative veut dire par rapport à l’air.',
          o: [F('3 bar en comptant l’air', 'Ce serait la pression absolue.'), F('3 bar au fond du lac', 'La limite est un réglage de la montre.'), V('3 bar en plus de l’air', 'C’est l’écart avec l’atmosphère.')] },
      ] }) },
];

export const STI2PRES_ANA = [
  { id: 'sti2pres-ana-surface', domaine: STI2PRES_DOM, titre: 'Des skis plus larges',
    enonce: 'La surface d’appui d’un skieur est doublée, avec le même poids.',
    schema: dessin('appui', 'Une personne sur la neige', { appui: 'skis' }),
    q: 'Que devient la pression sur la neige ?', options: [
      F('Elle est multipliée par 2', 'La surface est au dénominateur.'), V('Elle est divisée par deux', 'p = F divisée par S.'), F('Elle reste égale', 'La surface d’appui a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que le poids du skieur est divisé par deux', 'Le poids est le même.'), F('parce que la neige devient deux fois plus dure', 'La neige ne change pas.'), V('parce qu’à force égale, p varie comme 1 sur S', 'Surface doublée, pression divisée par 2.')] } },
  { id: 'sti2pres-ana-profondeur', domaine: STI2PRES_DOM, titre: 'Deux fois plus profond',
    enonce: 'Un plongeur passe de 5 m à 10 m de profondeur dans le même lac.',
    schema: dessin('cuve', 'Un capteur dans l’eau', { h: 10 }),
    q: 'Que devient la pression relative ?', options: [
      V('Elle est doublée', 'Δp = ρ g h, avec h doublée.'), F('Elle reste pareille', 'La hauteur a changé.'), F('Elle est triplée', 'La hauteur est doublée.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’eau devient plus dense au fond', 'Elle est incompressible.'), V('parce que la pression relative est proportionnelle à h', 'Δp = ρ × g × h.'), F('parce que le plongeur grossit', 'Sa surface ne change pas.')] } },
  { id: 'sti2pres-ana-forme', domaine: STI2PRES_DOM, titre: 'Un récipient élargi',
    enonce: 'On remplace une cuve étroite par une cuve qui contient dix fois plus d’eau, avec la même hauteur d’eau.',
    schema: dessin('cuve', 'Une cuve évasée', { h: 10, forme: 'evasee' }),
    q: 'Que devient la pression au fond ?', options: [
      F('Elle est bien plus grande', 'Le volume ne compte pas.'), F('Elle chute', 'La hauteur est la même.'), V('Elle ne change pas', 'Seule la hauteur compte.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce que la pression dépend de la hauteur d’eau', 'Δp = ρ × g × h.'), F('parce que les deux cuves ont le même volume', 'Le volume diffère.'), F('parce que la masse d’eau reste la même', 'Elle est différente.')] } },
  { id: 'sti2pres-ana-liquide', domaine: STI2PRES_DOM, titre: 'De l’huile à la place de l’eau',
    enonce: 'L’eau d’une cuve est remplacée par de l’huile, moins dense, avec la même hauteur.',
    schema: dessin('cuve', 'Une cuve d’huile', { h: 10, liquide: 'huile' }),
    q: 'Que devient la pression relative au fond ?', options: [
      V('Elle diminue', 'ρ est plus petit.'), F('Elle augmente', 'L’huile est moins dense.'), F('Elle ne change pas', 'ρ intervient.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que l’huile monte plus haut', 'La hauteur est la même.'), F('parce que la pression atmosphérique baisse aussi', 'Elle ne change pas.'), V('parce que Δp est proportionnelle à ρ', 'Moins dense, moins de pression.')] } },
];

export const STI2PRES_VAL = [
  P({ id: 'sti2pres-val-neige', titre: 'La pression d’un marcheur', plausible: true,
    enonce: 'Une personne de 700 N marche avec des chaussures de 0,035 m² d’appui. Un élève annonce 20 000 Pa.',
    schema: dessin('appui', 'Une personne', { appui: 'chaussures' }),
    reperes: [['La pression atmosphérique', '100 000 Pa'], ['Des skis', 'quelques milliers de Pa']],
    estimation: { q: 'Quel ordre de grandeur pour la pression ?', aide: 'p = F divisée par S.', conclusion: '700 divisés par 0,035 donnent 20 000 Pa.', options: [
      F('Environ 25 Pa', 'Les valeurs ont été multipliées.'), F('Environ 2 000 000 Pa', 'La surface est trop petite.'), V('Environ 20 000 Pa', '700 sur 0,035.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Comment réduire cette pression sans changer de poids ?',
    options: [
      V('en augmentant la surface d’appui', 'p diminue quand S augmente.'), F('en marchant plus vite sur la neige', 'La vitesse n’intervient pas.'), F('en portant des chaussures plus lourdes', 'Le poids augmenterait.')] }),
  P({ id: 'sti2pres-val-piscine', titre: 'La pression au fond d’une piscine', plausible: false,
    enonce: 'Au fond d’une piscine de 3 m, un élève annonce une pression relative de 30 bar.',
    schema: dessin('cuve', 'Un capteur au fond', { h: 3 }),
    reperes: [['10 m d’eau', 'environ 1 bar'], ['Un pneu de voiture', 'environ 2 bar']],
    estimation: { q: 'Quelle pression relative peut-on attendre ?', aide: 'Environ 1 bar tous les 10 m.', conclusion: '3 m d’eau donnent environ 0,3 bar.', options: [
      F('Environ 3,0 bar', 'Il faudrait 30 m.'), V('Environ 0,3 bar', '3 m sur 10 m.'), F('Environ 30 bar', 'Il faudrait 300 m.')] },
    ver: 'La valeur annoncée est bien trop grande.',
    q2: 'Quelle erreur peut donner ce résultat ?',
    options: [
      F('il a confondu la pression et la masse volumique de l’eau', 'La relation est autre.'), F('il a oublié de tenir compte de la pression de l’air', 'Cela ne change pas 100 fois.'), V('il a compté 10 bar par mètre d’eau', 'C’est 1 bar pour 10 m.')] }),
  P({ id: 'sti2pres-val-manometre', titre: 'Le manomètre qui affiche zéro', plausible: false,
    enonce: 'Un pneu à plat est posé à l’air libre. Un élève affirme que sa pression absolue vaut 0 bar.',
    schema: dessin('manometre', 'Le manomètre du pneu', { bar: 0 }),
    reperes: [['L’air au niveau de la mer', 'environ 1 bar'], ['Le vide', '0 bar en pression absolue']],
    estimation: { q: 'Quelle pression absolue y a-t-il dans ce pneu ?', aide: 'L’air y est encore présent.', conclusion: 'L’air à l’intérieur est à la pression de l’atmosphère, environ 1 bar.', options: [
      V('Environ 1 bar', 'La pression de l’air.'), F('Environ 0 bar', 'Ce serait le vide.'), F('Environ 10 bar', 'Un pneu à plat n’est pas gonflé.')] },
    ver: 'L’affirmation est fausse : la pression absolue n’est pas nulle.',
    q2: 'Quelle erreur commet cet élève ?',
    options: [
      F('il prend la pression du pneu pour celle de la route', 'La route n’intervient pas.'), F('il pense que le pneu contient un vide parfait', 'Un pneu à plat contient de l’air.'), V('il confond pression relative et absolue', 'La relative vaut 0, pas l’absolue.')] }),
];
