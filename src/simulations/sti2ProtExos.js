// Exercices de terminale STI2D, chapitre « Énergie électrique ». Préfixe : sti2prot-.
// Ils accompagnent la simulation 498 ; les S'APP ne calculent jamais.
import { STI2RES_DOM } from './sti2ResExos.js';
export const STI2PROT_DOM = STI2RES_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2PROT_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Prot', vue, titre, ...plus });

export const STI2PROT_SIT = [
  { id: 'sti2prot-sapp-lavelinge', domaine: STI2PROT_DOM, niveau: 1, titre: 'La carcasse du lave-linge',
    construire: () => ({
      enonce: 'Dans une buanderie de 5 m², un fil abîmé touche la carcasse métallique d’un lave-linge de 2 kW. On veut savoir quel appareil du tableau coupe le courant si quelqu’un touche la machine.',
      schema: dessin('tableau', 'Le tableau de la maison', { liste: ['bouilloire'], fuite: 40, etat: null }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche-t-on à identifier ?', aide: 'La question porte sur la protection d’une personne.',
          o: [V('Le dispositif qui coupera', 'Celui qui protège une personne.'), F('La puissance de la machine', 'Elle est déjà donnée.'), F('La température de l’eau', 'Elle n’intervient pas.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas à répondre ?', aide: 'Elle décrit la pièce, pas le défaut.',
          o: [F('Le fil qui touche la carcasse', 'C’est le défaut à traiter.'), V('La surface de 5 m²', 'Elle ne change rien à la coupure.'), F('La personne qui touche la machine', 'C’est le danger à éviter.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que se passe-t-il pour le courant quand on touche ?', aide: 'Une partie du courant prend un autre chemin.',
          o: [F('Le courant du circuit devient nul', 'Le circuit reste alimenté.'), F('La tension du réseau double', 'La tension ne change pas.'), V('Du courant s’échappe vers la terre', 'C’est une fuite à travers la personne.')] },
      ] }) },
  { id: 'sti2prot-sapp-cuisine', domaine: STI2PROT_DOM, niveau: 1, titre: 'La prise multiple',
    construire: () => ({
      enonce: 'Un élève branche sur une même prise multiple une bouilloire de 2 300 W et un radiateur de 2 000 W, dans une cuisine de 10 m². Il veut savoir si le circuit, protégé à 16 A, peut tenir.',
      schema: dessin('tableau', 'Le tableau de la maison', { liste: ['bouilloire', 'radiateur'], etat: null }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Quelle grandeur faut-il comparer au calibre ?', aide: 'Le calibre est donné en ampères.',
          o: [F('La surface de la cuisine', 'Elle ne sert pas.'), V('L’intensité totale demandée', 'Elle se compare aux 16 A.'), F('La durée de chauffe de l’eau', 'Elle n’intervient pas.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ici ?', aide: 'Elle n’a rien à voir avec le courant.',
          o: [F('La puissance de 2 000 W', 'Elle donne une intensité.'), F('Le calibre de 16 A', 'C’est la limite à ne pas dépasser.'), V('La surface de 10 m²', 'Elle ne sert pas au raisonnement.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que signifie « calibre 16 A » ?', aide: 'Pensez à la coupure.',
          o: [V('Il coupe si l’intensité dépasse 16 A', 'C’est une limite de courant.'), F('Il coupe si la tension dépasse 16 V', 'La tension est de 230 V.'), F('Il fournit toujours 16 A aux appareils', 'Le courant dépend des appareils.')] },
      ] }) },
];

export const STI2PROT_ANA = [
  { id: 'sti2prot-ana-appareil', domaine: STI2PROT_DOM, titre: 'Un appareil de plus',
    enonce: 'Sur un circuit de prises, on branche un radiateur en plus d’une bouilloire : le courant augmente et dépasse le calibre du disjoncteur.',
    schema: dessin('tableau', 'Le circuit de prises', { liste: ['bouilloire', 'radiateur'], etat: null }),
    q: 'Que devient le circuit ?', options: [
      F('Il continue normalement', 'Le calibre est dépassé.'), V('Il est coupé', 'Le disjoncteur ouvre le circuit.'), F('Il double sa tension', 'La tension reste 230 V.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension devient trop faible', 'Elle ne change pas.'), F('parce que le différentiel détecte une fuite', 'Il n’y a pas de fuite ici.'), V('parce que les fils chaufferaient trop', 'Le disjoncteur protège les câbles.')] } },
  { id: 'sti2prot-ana-duree', domaine: STI2PROT_DOM, titre: 'Un contact qui dure',
    enonce: 'Un courant de 40 mA traverse une personne. La durée du contact passe de 0,1 s à 5 s.',
    schema: dessin('seuils', 'Les seuils publiés par l’INRS'),
    q: 'Que devient le danger ?', options: [
      V('Il augmente', 'La durée aggrave les effets.'), F('Il diminue', 'Le corps ne s’habitue pas.'), F('Il ne change pas', 'La durée compte autant que l’intensité.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension du réseau augmente avec le temps', 'Elle est fixe.'), V('parce que le cœur peut finir par fibriller', 'INRS : à partir de 40 mA pendant 5 s.'), F('parce que le courant devient continu', 'Il reste alternatif.')] } },
  { id: 'sti2prot-ana-isolant', domaine: STI2PROT_DOM, titre: 'Un fil dénudé',
    enonce: 'L’isolant d’un câble s’abîme : la résistance entre le conducteur et la personne qui le touche diminue fortement.',
    schema: dessin('tableau', 'Le circuit de la maison', { liste: ['lampe'], etat: null }),
    q: 'Que devient le courant qui traverse la personne ?', options: [
      F('Il diminue', 'Une résistance plus faible laisse passer plus.'), F('Il reste nul', 'Le contact est établi.'), V('Il augmente', 'À tension égale, moins de résistance, plus de courant.')],
    justification: { q: 'Pourquoi ?', options: [
      V('parce qu’à tension égale, R plus faible donne I plus grand', 'La loi d’Ohm : I = U divisée par R.'), F('parce que la puissance de la lampe augmente', 'La lampe ne change pas.'), F('parce que le disjoncteur laisse passer plus de courant', 'Le disjoncteur ne règle pas ce courant.')] } },
  { id: 'sti2prot-ana-calibre', domaine: STI2PROT_DOM, titre: 'Un fusible plus gros',
    enonce: 'Un fusible de 10 A est remplacé par un fusible de 32 A sur un circuit dont les fils supportent 16 A.',
    schema: dessin('tableau', 'Le circuit de prises', { liste: ['bouilloire', 'radiateur'], etat: null }),
    q: 'Que devient la protection des fils ?', options: [
      F('Elle est meilleure', 'Il coupe plus tard.'), V('Elle n’est plus assurée', 'Les fils peuvent chauffer avant qu’il coupe.'), F('Elle reste identique', 'Le calibre a changé.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que la tension des prises est alors triplée', 'Elle reste à 230 V.'), F('parce que les appareils consomment davantage', 'Ils consomment pareil.'), V('parce qu’il laisse passer jusqu’à 32 A dans des fils de 16 A', 'Il coupe trop tard.')] } },
];

export const STI2PROT_VAL = [
  P({ id: 'sti2prot-val-courant', titre: 'Le courant d’une bouilloire', plausible: true,
    enonce: 'Une bouilloire de 2 300 W fonctionne sous 230 V. Un élève annonce un courant de 10 A.',
    schema: dessin('tableau', 'La bouilloire sur le circuit', { liste: ['bouilloire'], etat: null }),
    reperes: [['Une lampe', 'moins de 1 A'], ['Un circuit de prises', 'protégé à 16 A']],
    estimation: { q: 'Quel ordre de grandeur pour ce courant ?', aide: 'Divisez la puissance par la tension.', conclusion: '2 300 W divisés par 230 V donnent 10 A.', options: [
      V('Environ 10 A', '2 300 pour 230.'), F('Environ 0,1 A', 'La division a été inversée.'), F('Environ 500 000 A', 'Les deux nombres ont été multipliés.')] },
    ver: 'La valeur annoncée est cohérente.',
    q2: 'Pourquoi un tel appareil peut-il faire disjoncter ?',
    options: [
      F('parce que sa puissance dépasse la tension du réseau', 'Des watts et des volts ne se comparent pas.'), V('parce qu’il prend déjà une grande part des 16 A', 'Il reste peu de marge.'), F('parce qu’il crée une fuite vers la terre', 'Un appareil en bon état ne fuit pas.')] }),
  P({ id: 'sti2prot-val-fusible', titre: 'Le fusible suffit-il ?', plausible: false,
    enonce: 'Un élève affirme : « un fusible de 16 A protège une personne, car il coupe avant qu’un courant de 40 mA devienne dangereux ».',
    schema: dessin('seuils', 'Les seuils publiés par l’INRS'),
    reperes: [['Un différentiel domestique', 'sensible à 30 mA'], ['Un fusible de prises', 'coupe au-dessus de 16 A']],
    estimation: { q: 'Que vaut 16 A en milliampères ?', aide: '1 A vaut 1 000 mA.', conclusion: '16 A valent 16 000 mA, soit 400 fois plus que 40 mA.', options: [
      F('16 mA', 'La conversion est fausse.'), V('16 000 mA', 'Bien au-delà de 40 mA.'), F('1 600 000 mA', 'Il y a un facteur 100 de trop.')] },
    ver: 'L’affirmation est fausse : le fusible ne coupe pas à 40 mA.',
    q2: 'Quelle erreur commet cet élève ?',
    options: [
      F('il confond le courant du circuit avec la tension de la prise', 'La tension n’est pas en cause.'), F('il oublie que le fusible est placé dans la machine', 'Il est au tableau.'), V('il croit que le fusible protège les personnes', 'C’est le rôle du différentiel.')] }),
  P({ id: 'sti2prot-val-multiprise', titre: 'La prise multiple surchargée', plausible: false,
    enonce: 'Une bouilloire de 10 A et un radiateur de 8,7 A sont sur un circuit de 16 A. Un élève annonce un courant total de 1,3 A.',
    schema: dessin('tableau', 'Le circuit de prises', { liste: ['bouilloire', 'radiateur'], etat: null }),
    reperes: [['Une lampe', 'moins de 1 A'], ['Calibre d’un circuit de prises', '16 A']],
    estimation: { q: 'Quel est l’ordre de grandeur du courant total ?', aide: 'Les courants des appareils s’ajoutent.', conclusion: '10 A + 8,7 A = 18,7 A, au-delà de 16 A.', options: [
      F('Environ 1 A', 'Les courants ont été soustraits.'), F('Environ 87 A', 'Les courants ont été multipliés.'), V('Environ 19 A', 'Il dépasse le calibre de 16 A.')] },
    ver: 'La valeur annoncée est bien trop faible.',
    q2: 'Quelle erreur explique les 1,3 A ?',
    options: [
      V('il a soustrait les deux courants', '10 − 8,7 = 1,3.'), F('il a divisé la puissance de chaque appareil par le calibre', 'Cela ne donne pas 1,3.'), F('il a oublié de brancher le radiateur', 'Il resterait 10 A.')] }),
];
