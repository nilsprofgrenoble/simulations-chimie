// Exercices ANA, VAL et S'APP de la simulation 451 « Longévité d’un produit formulé : conservateurs, challenge test et vieillissement » (BTS MC, Formulation).
// Préfixe : lgv-. Le REA est la famille « lgv-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Comment augmenter la longévité d’un produit formulé ? », texte exact) :
//   [PRO] « Expliquer le choix d’une méthode de protection selon le problème rencontré (bactéries, algues, moisissure). »
//   [MOD] « Décrire le mode d’action des conservateurs antimicrobiens (bactériostatique, bactéricide, fongistatique, fongicide). »
//   [BAC] « Mettre en œuvre une méthode de contrôle bactériologique d’un produit. »
//   [AOX] « Expliquer le mode d’action des agents antioxydants. »
//   [VIE] « Mettre en œuvre une méthode de contrôle du vieillissement. » ; [COR] « Évaluer la corrélation entre les deux méthodes de contrôle. »
//   [EXP] « Mettre en œuvre une démarche d’expertise. » ; « Distinguer les problèmes relevant de la formule de ceux relevant des conditions d’utilisation. »
// Situations FICTIVES ; notions du manuel de formulation (Antzoulatos, Éduscol, chap. 14). pKa : acide sorbique 4,76 ; acide benzoïque 4,20 (valeurs usuelles).
import { presenter } from './presenter.js';

const DOM = 'Longévité d’un produit formulé';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const LGV_ANA = [
  // [PRO] algues sur une façade.
  { id: 'lgv-ana-facade', domaine: DOM, titre: 'Une façade qui verdit',
    ...presenter({ contexte: 'Un enduit de façade en phase aqueuse est conservé en pot par un bactéricide. Deux ans après l’application, le mur exposé au nord se couvre de traces vertes.' }),
    q: 'Quel type de protection a manqué ?', options: [
      F('Un bactéricide bien plus concentré dans le pot de l’enduit', 'Les traces vertes ne sont pas des bactéries, et la protection en pot ne protège pas le film sur le mur.'),
      V('Un algicide qui reste actif dans le film sec', 'Les algues colonisent le film humide et ombragé : il faut un algicide durable dans le film.'),
      F('Un antioxydant comme la vitamine E', 'Il protège de l’oxydation, pas des algues.'),
      F('Un pH plus acide de l’enduit en pot', 'Les algues se développent sur le film, longtemps après.'),
    ],
    justification: { q: 'Pourquoi le mur nord est-il le plus touché ?', options: [
      V('Il reste humide et à l’ombre', 'L’eau favorise algues et moisissures.'),
      F('Il reçoit le plus d’UV de toute la maison', 'C’est la façade sud qui reçoit le plus de soleil.'),
      F('Il est le plus chaud', 'C’est le moins ensoleillé.'),
    ] } },

  // [MOD] acide organique et pH.
  { id: 'lgv-ana-benzoique', domaine: DOM, titre: 'L’acide benzoïque dans deux produits',
    ...presenter({ contexte: 'On utilise de l’acide benzoïque (pKa = 4,20) comme conservateur dans un sirop de fruits à pH 3,5 et dans une crème à pH 6,5.' }),
    q: 'Dans quel produit sera-t-il le plus efficace ?', options: [
      V('Dans le sirop à pH 3,5', 'pH < pKa : la forme non dissociée AH, la seule active, prédomine.'),
      F('Dans la crème à pH 6,5', 'pH > pKa : l’ion benzoate, inactif, prédomine.'),
      F('Autant dans les deux', 'Son efficacité dépend beaucoup du pH.'),
    ],
    justification: { q: 'Pourquoi seule la forme AH agit-elle ?', options: [
      F('Elle est beaucoup plus soluble dans l’eau', 'C’est l’ion qui est le plus soluble dans l’eau.'),
      V('Neutre, elle traverse la membrane', 'Puis elle libère ses ions H⁺ à l’intérieur de la cellule.'),
      F('Elle absorbe les UV', 'Aucun rapport avec l’action antimicrobienne.'),
    ] } },

  // [PRO] activité de l'eau.
  { id: 'lgv-ana-aw', domaine: DOM, titre: 'Un gel très riche en glycérol',
    ...presenter({ contexte: 'Un gel contient 40 % de glycérol dissous dans l’eau. Son activité de l’eau vaut aw = 0,88, contre 0,98 pour une lotion classique.' }),
    q: 'Quels germes risquent encore de s’y développer ?', options: [
      F('Les bactéries surtout', 'Elles ont besoin d’une activité de l’eau élevée : elles sont les premières freinées.'),
      V('Surtout levures et moisissures', 'Elles tolèrent une activité de l’eau plus basse que les bactéries.'),
      F('Aucun : le glycérol est un conservateur', 'Il rend l’eau moins disponible, mais ne tue pas les germes.'),
    ],
    justification: { q: 'Que mesure l’activité de l’eau ?', options: [
      V('L’eau disponible pour les microbes', 'L’eau liée aux solutés n’est plus utilisable.'),
      F('La masse d’eau du produit', 'Le gel contient beaucoup d’eau, mais peu d’eau disponible.'),
      F('Le pH du produit et son acidité', 'C’est une autre grandeur.'),
    ] } },

  // [AOX] vitamine C et vitamine E.
  { id: 'lgv-ana-vitec', domaine: DOM, titre: 'Vitamine E seule, ou avec la vitamine C ?',
    ...presenter({ contexte: 'Une huile de soin contient 0,1 % de vitamine E. Un formulateur propose d’ajouter un peu de vitamine C (sous une forme soluble dans la phase grasse).' }),
    q: 'Quel est l’intérêt de cet ajout ?', options: [
      F('La vitamine C tue les bactéries de l’huile', 'Ce n’est pas un conservateur antimicrobien.'),
      F('La vitamine C absorbe les UV', 'Ce n’est pas son rôle ici.'),
      V('Elle régénère la vitamine E consommée', 'La protection dure plus longtemps.'),
      F('Elle détruit les hydroperoxydes déjà formés', 'Un antioxydant n’efface pas les produits d’oxydation.'),
    ],
    justification: { q: 'Comment agit la vitamine E ?', options: [
      F('Elle piège les ions métalliques', 'C’est le rôle d’un chélatant (EDTA).'),
      V('Elle cède un H aux radicaux', 'Elle forme un radical stable qui arrête la chaîne.'),
      F('Elle empêche l’huile de geler', 'Aucun rapport.'),
    ] } },

  // [VIE] [COR] lumière et étuve.
  { id: 'lgv-ana-lumiere', domaine: DOM, titre: 'L’étuve et la vitrine',
    ...presenter({ contexte: 'Deux huiles A et B sont testées à l’étuve à 45 °C, dans le noir : B rancit deux fois plus vite que A. En magasin, dans des flacons transparents éclairés, c’est A qui rancit la première.' }),
    q: 'Que dire de la corrélation entre les deux méthodes ?', options: [
      V('Mauvaise : l’étuve néglige la lumière', 'Les deux méthodes ne classent pas les huiles dans le même ordre.'),
      F('Bonne : seule la température compte', 'La lumière accélère aussi l’oxydation.'),
      F('Bonne : l’étuve va plus vite', 'Aller plus vite ne suffit pas : il faut les mêmes défauts et le même classement.'),
    ],
    justification: { q: 'Que faire ?', options: [
      F('Monter l’étuve à 80 °C', 'On créerait d’autres défauts.'),
      V('Ajouter une exposition à la lumière', 'Le test reproduira la cause réelle.'),
      F('Supprimer le vieillissement naturel', 'C’est lui qui sert de référence.'),
    ] } },

  // [EXP] formule ou utilisation.
  { id: 'lgv-ana-expertise', domaine: DOM, titre: 'Une crème qui moisit chez un client',
    ...presenter({ contexte: 'Un client signale des moisissures dans un pot de crème ouvert depuis un mois. Le lot témoin conservé au laboratoire présente les mêmes moisissures, sans avoir jamais été ouvert.' }),
    q: 'Où chercher la cause ?', options: [
      F('Dans l’utilisation par le client', 'Le lot témoin, jamais ouvert, a le même défaut.'),
      V('Dans la formule ou la fabrication', 'Le défaut existe sans intervention du client.'),
      F('Nulle part : c’est normal pour une crème', 'Une crème conservée ne doit pas moisir.'),
    ],
    justification: { q: 'Quel contrôle faire ensuite ?', options: [
      V('Un dénombrement des germes', 'Puis vérifier le conservateur (pH, spectre) et l’hygiène.'),
      F('Une mesure de la viscosité', 'Elle ne renseigne pas sur la contamination.'),
      F('Un test de vieillissement à l’étuve', 'Le problème est microbiologique.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const LGV_VAL = [
  // [MOD] vocabulaire.
  P({ id: 'lgv-val-statique', domaine: DOM, niveau: 1, titre: 'Un bactériostatique qui tue ?', plausible: false,
    ...presenter({ contexte: 'Dans un challenge test, le nombre de bactéries reste à 10⁶ UFC/g de J0 à J28 avec un nouveau conservateur.', suite: 'Un élève conclut : « Ce conservateur est bactéricide. »' }),
    reperes: [['J0', '10⁶ UFC/g'], ['J28', '10⁶ UFC/g']],
    estimation: { q: 'Que deviennent les bactéries ?', aide: 'Comparez J0 et J28.', conclusion: 'Leur nombre ne change pas : elles ne se multiplient plus, mais ne sont pas tuées.', options: [
      F('Elles sont tuées', 'Leur nombre baisserait.'),
      V('Elles ne se multiplient plus', 'Le nombre reste constant.'),
      F('Elles se multiplient lentement', 'Le nombre augmenterait.'),
    ] },
    ver: 'Un nombre constant traduit une action bactériostatique : le conservateur empêche la multiplication sans tuer. Un bactéricide ferait baisser N.',
    q2: 'Le conservateur passe-t-il le challenge test ?',
    options: [
      V('Non : il faut une forte baisse', 'Le critère demande −2 log à J2, −3 log à J7.'),
      F('Oui : les bactéries ne se multiplient pas', 'Le critère exige une réduction.'),
      F('Oui, s’il est aussi fongicide', 'Le critère bactéries n’est pas respecté.'),
    ] }),

  // [BAC] dénombrement juste.
  P({ id: 'lgv-val-denombrement', domaine: DOM, niveau: 2, titre: 'Dénombrement : 3,2 × 10⁵ UFC/g ?', plausible: true,
    ...presenter({ contexte: 'On étale 0,1 mL de la dilution 10⁻³ d’un produit ; on compte 32 colonies.', suite: 'Le technicien note : N = 3,2 × 10⁵ UFC/g.' }),
    reperes: [['colonies', '32'], ['volume étalé', '0,1 mL'], ['dilution', '10⁻³']],
    estimation: { q: 'Par combien faut-il multiplier 32 ?', aide: 'N = n divisé par (V × f).', conclusion: '1 / (0,1 × 10⁻³) = 10⁴ : N = 32 × 10⁴ = 3,2 × 10⁵ UFC/g.', options: [
      F('par 10³', 'On oublierait le volume de 0,1 mL.'),
      V('par 10⁴', 'Facteur 10 pour 0,1 mL et 10³ pour la dilution.'),
      F('par 10⁵', 'Un facteur 10 en trop.'),
    ] },
    ver: 'N = frac(32|0,1 × 10⁻³) = 3,2 × 10⁵ UFC/g : la valeur notée est juste.',
    q2: 'Ce comptage est-il exploitable ?',
    options: [
      F('Non : il faut plus de 300 colonies', 'Au-delà de 300, on ne compte plus bien.'),
      V('Oui : entre 30 et 300 colonies', 'C’est la plage habituelle de comptage.'),
      F('Non : il faut une seule colonie', 'Un comptage trop faible est peu précis.'),
    ] }),

  // [COR] facteur d'accélération inversé.
  P({ id: 'lgv-val-af', domaine: DOM, niveau: 1, titre: 'Un facteur d’accélération de 0,25 ?', plausible: false,
    ...presenter({ contexte: 'Un vernis jaunit au même point en 24 semaines à l’extérieur et en 6 semaines dans l’enceinte de vieillissement.', suite: 'Un élève écrit : « AF = frac(6|24) = 0,25. »' }),
    reperes: [['t(nat)', '24 semaines'], ['t(acc)', '6 semaines']],
    estimation: { q: 'Le test accéléré va-t-il plus vite ou moins vite ?', aide: 'Comparez 6 et 24 semaines.', conclusion: 'Plus vite : le facteur d’accélération doit être supérieur à 1.', options: [
      V('Plus vite : AF > 1', 'L’enceinte met moins de temps.'),
      F('Moins vite : AF < 1', 'C’est l’inverse.'),
      F('Aussi vite : AF = 1', 'Les durées sont différentes.'),
    ] },
    ver: 'AF = frac(t(nat)|t(acc)) = frac(24|6) = 4 : l’élève a inversé le rapport.',
    q2: 'Que vaut AF ?',
    options: [
      F('18', 'C’est la différence, pas le rapport.'),
      F('0,25', 'C’est l’inverse.'),
      V('4', '24 divisé par 6.'),
    ] }),

  // [AOX] antioxydant trop tard.
  P({ id: 'lgv-val-rance', domaine: DOM, niveau: 2, titre: 'Sauver une huile déjà rance ?', plausible: false,
    ...presenter({ contexte: 'Un lot d’huile végétale sent déjà le rance (indice de peroxyde élevé, odeur d’aldéhydes).', suite: 'Un opérateur propose : « Ajoutons de la vitamine E : l’huile ne sentira plus le rance. »' }),
    reperes: [['état de l’huile', 'déjà oxydée'], ['proposition', 'ajouter un antioxydant']],
    estimation: { q: 'Quand un antioxydant agit-il ?', aide: 'Il arrête la réaction en chaîne.', conclusion: 'Avant l’oxydation : il la prévient, mais n’efface pas les produits déjà formés.', options: [
      V('Avant l’oxydation', 'Il bloque la formation des radicaux.'),
      F('Après l’oxydation', 'Il ne détruit pas les produits d’oxydation.'),
      F('À tout moment, de la même façon', 'Il n’agit pas sur ce qui est déjà formé.'),
    ] },
    ver: 'Les molécules odorantes sont déjà formées : la vitamine E ne les fera pas disparaître. L’antioxydant doit être ajouté dès la fabrication, avant que l’oxydation commence.',
    q2: 'Que faire de ce lot ?',
    options: [
      F('Le vendre en ajoutant de la vitamine E', 'Le défaut resterait.'),
      V('Le refuser ou le déclasser', 'Il n’est plus conforme.'),
      F('Le chauffer pour chasser l’odeur', 'La chaleur accélérerait encore l’oxydation.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const LGV_SAPP = [
  {
    id: 'lgv-sapp-donnees', domaine: DOM, titre: 'Conservation et vieillissement : choisir les données utiles', noms: ['Dénombrement des germes', 'Facteur d’accélération d’un vieillissement'],
    gen: () => ({ n: tire([42, 56, 73, 128]), k: tire([2, 3, 4]), V: tire([0.1, 1]), T: tire([30, 37]), h: tire([48, 72]), pot: tire([50, 100]), pH: tire([5, 5.5]),
      tNat: tire([36, 48, 52]), tAcc: tire([4, 6, 8]), Tn: tire([20, 25]), Ta: tire([40, 45]), m: tire([30, 50]), prix: tire([12, 18]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          n: tok(`${p.n} colonies`, 'Nombre de colonies comptées', p.n, ''), k: tok(`10⁻${['', '', '²', '³', '⁴'][p.k]}`, 'Dilution étalée sur la boîte', Math.pow(10, -p.k), ''),
          V: tok(`${String(p.V).replace('.', ',')} mL`, 'Volume étalé', p.V, 'mL'), T: tok(`${p.T} °C`, 'Température d’incubation', p.T, '°C'), h: tok(`${p.h} h`, 'Durée d’incubation', p.h, 'h'),
          pot: tok(`${p.pot} mL`, 'Volume du pot de crème', p.pot, 'mL'), pH: tok(`pH ${String(p.pH).replace('.', ',')}`, 'pH de la crème', p.pH, ''),
        };
        const texte = ['Une crème à ', T('pH'), ', vendue en pot de ', T('pot'), ', est contrôlée. On étale ', T('V'), ' de la dilution ', T('k'), ' sur une gélose, incubée ', T('h'), ' à ', T('T'), '. On compte ', T('n'), '. Combien de germes contient un gramme de crème ?'];
        return { tokens, derivees: ['N = frac(n|V × f), f : facteur de dilution'], texte, utiles: ['n', 'k', 'V'],
          raisons: { T: 'La température d’incubation est une condition de culture, pas une donnée du calcul.', h: 'La durée d’incubation est une condition de culture, pas une donnée du calcul.', pot: 'Le volume du pot ne change pas le nombre de germes par gramme.', pH: 'Le pH ne sert pas au calcul du dénombrement.' },
          cherche: { bonne: 'Le nombre de germes N par gramme (UFC/g)', faux: ['Le nombre de colonies sur la boîte', 'Le volume de crème analysé', 'La durée d’incubation'] }, manque: null,
          solution: { txt: 'N = frac(n|V × f)', val: p.n / (p.V * Math.pow(10, -p.k)), u: 'UFC/g' } };
      }
      const tokens = {
        tNat: tok(`${p.tNat} semaines`, 'Durée pour jaunir à l’extérieur (vieillissement naturel)', p.tNat, 'semaine'), tAcc: tok(`${p.tAcc} semaines`, 'Durée pour jaunir dans l’enceinte (vieillissement accéléré)', p.tAcc, 'semaine'),
        Tn: tok(`${p.Tn} °C`, 'Température moyenne à l’extérieur', p.Tn, '°C'), Ta: tok(`${p.Ta} °C`, 'Température de l’enceinte', p.Ta, '°C'),
        m: tok(`${p.m} µm`, 'Épaisseur du vernis', p.m, 'µm'), prix: tok(`${p.prix} €/L`, 'Prix du vernis', p.prix, '€/L'),
      };
      const texte = ['Un vernis de ', T('m'), ', vendu ', T('prix'), ', jaunit au même point en ', T('tNat'), ' à l’extérieur, vers ', T('Tn'), ', et en ', T('tAcc'), ' dans une enceinte à ', T('Ta'), '. Quel est le facteur d’accélération du test ?'];
      return { tokens, derivees: ['AF = frac(t(nat)|t(acc))'], texte, utiles: ['tNat', 'tAcc'],
        raisons: { Tn: 'Les températures expliquent l’accélération, mais AF se calcule avec les durées.', Ta: 'Les températures expliquent l’accélération, mais AF se calcule avec les durées.', m: 'L’épaisseur est la même dans les deux essais.', prix: 'Le prix n’intervient pas.' },
        cherche: { bonne: 'Le facteur d’accélération AF (sans unité)', faux: ['La durée de vie du vernis', 'L’écart de température entre les deux essais', 'La vitesse de jaunissement'] }, manque: null,
        solution: { txt: 'AF = frac(t(nat)|t(acc))', val: p.tNat / p.tAcc, u: '' } };
    }),
  },
];
