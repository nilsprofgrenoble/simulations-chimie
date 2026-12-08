// Exercices ANA, VAL et S'APP de la simulation 319 « Mésomérie : délocaliser un doublet » (terminale STL, SPCL, Chimie et développement durable). Préfixe : meso-.
// Capacité visée (jamais affichée) : identifier les formes mésomères de molécules ou d'ions simples en exploitant des schémas de Lewis fournis.
import * as M from './mesModele.js';
const DOM = 'Mésomérie';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const MESO_ANA = [
  { id: 'meso-ana-carbonate', domaine: DOM, titre: 'Charge moyenne dans l’ion carbonate',
    enonce: 'L’ion carbonate CO₃²⁻ possède trois formes mésomères équivalentes : dans chacune, la double liaison C=O est sur un oxygène différent et les deux autres oxygènes portent une charge −.', q: 'Quelle est la charge moyenne de chaque atome d’oxygène dans la structure réelle ?', options: [
      F('−1 : chaque oxygène porte exactement une charge −1', 'Dans une écriture, un oxygène a une charge 0 : la charge moyenne est plus petite en valeur absolue.'),
      F('−2 : toute la charge est portée par un seul oxygène', 'Dans l’hybride, la charge n’est pas portée par un seul atome : elle est répartie.'),
      F('0 : les charges se compensent', 'Les charges −1 des oxygènes ne sont pas compensées : la charge de l’ion reste −2.'),
      V('−2/3 : charge −2 répartie sur trois oxygènes', 'Chaque oxygène porte −1, −1 et 0 dans les trois écritures : la moyenne vaut −2/3.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la charge est répartie sur les trois oxygènes équivalents', 'Dans l’hybride, −2 est partagée en trois : −2/3 par oxygène.'),
      F('la charge reste sur un seul oxygène, toujours le même', 'Les trois écritures sont équivalentes : aucun oxygène n’est privilégié.'),
      F('la charge de l’ion est annulée par la double liaison C=O', 'La charge totale de l’ion reste −2 : elle est délocalisée, pas supprimée.'),
    ] } },
  { id: 'meso-ana-enolate', domaine: DOM, titre: 'Forme la plus probable d’un ion énolate',
    enonce: 'L’ion énolate s’écrit CH₂=CH–O⁻ ou ⁻CH₂–CH=O. On passe de l’une à l’autre en déplaçant un doublet : la charge − est sur l’oxygène dans la première forme, sur un carbone dans la seconde.', q: 'Quelle écriture contribue le plus à la structure réelle ?', options: [
      F('celle où la charge − est sur le carbone, car le carbone est plus petit', 'Le carbone est moins électronégatif que l’oxygène : il porte moins volontiers une charge −.'),
      F('les deux contribuent exactement autant, car elles ont une seule charge', 'Les deux écritures ont une charge, mais pas sur le même atome : leurs poids diffèrent.'),
      V('celle où la charge − est sur l’oxygène', 'La charge − est mieux placée sur l’atome le plus électronégatif : c’est l’écriture la plus probable.'),
      F('aucune : un énolate n’a pas de forme mésomère', 'Un déplacement de doublet permet de passer d’une écriture à l’autre : ce sont deux formes mésomères.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’oxygène est plus électronégatif que le carbone', 'Il stabilise mieux la charge − : cette forme pèse plus dans l’hybride.'),
      F('le carbone est plus petit que l’oxygène', 'La taille n’est pas le critère ici : c’est l’électronégativité.'),
      F('les deux atomes portent la même charge dans les deux formes', 'Dans chaque forme, la charge − est sur un atome différent.'),
    ] } },
];

export const MESO_VAL = [
  P({ id: 'meso-val-octet', domaine: DOM, niveau: 2, titre: 'Une écriture du nitrate proposée par un élève', plausible: false,
    enonce: 'Un élève écrit pour l’ion nitrate NO₃⁻ une forme où l’atome d’azote porte deux doubles liaisons N=O et une liaison simple N–O, sans doublet non liant. Il affirme : « c’est une forme mésomère, car j’ai seulement déplacé des doublets ».',
    reperes: [['Atome d’azote', '2 doubles liaisons + 1 liaison simple'], ['Doublets non liants sur N', '0']],
    estimation: { q: 'Combien de doublets liants au maximum autour de l’azote, qui respecte l’octet ?', aide: 'L’octet correspond à 8 électrons.', conclusion: 'L’azote en aurait 5 (2 doubles + 1 simple), au-delà de l’octet : l’écriture de l’élève n’est pas plausible.', options: [
      V('4 doublets, soit 8 électrons', 'L’octet : 8 électrons, soit 4 doublets.'),
      F('5 doublets, soit 10 électrons', 'Ce serait dépasser l’octet.'),
      F('6 doublets, soit 12 électrons', 'Le deuxième période ne dépasse pas l’octet.'),
    ] },
    ver: 'L’azote serait entouré de 2 × 2 + 1 = 5 doublets liants, soit 10 électrons : il dépasse l’octet. Une forme mésomère respecte l’octet de C, N, O.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a déplacé un atome d’oxygène au lieu de doublets', 'Dans cette écriture, les atomes sont à leur place : l’erreur est ailleurs.'),
      V('N dépasse l’octet (5 doublets)', 'N ne peut avoir que 4 doublets autour de lui : 2 doubles + 1 simple font 5 doublets.'),
      F('il n’a pas respecté la charge totale de l’ion', 'La charge totale peut être conservée : le défaut est l’octet de l’azote.'),
    ] }),
  P({ id: 'meso-val-probable', domaine: DOM, niveau: 2, titre: 'Quelle forme de l’éthanamide domine ?', plausible: true,
    enonce: 'Une élève compare deux écritures de l’éthanamide CH₃CONH₂ : l’une sans charge formelle, l’autre avec une charge + sur N et une charge − sur O. Elle annonce : « la plus probable est celle sans charge, car séparer des charges demande de l’énergie ».',
    reperes: [['Électronégativité', 'C : 2,6 ; N : 3,0 ; O : 3,4']],
    estimation: { q: 'Séparer une charge + et une charge − demande-t-il de l’énergie ?', aide: 'Pensez à deux charges opposées qui s’attirent.', conclusion: 'Éloigner des charges opposées coûte de l’énergie : l’affirmation de l’élève est plausible.', options: [
      V('oui : on éloigne des charges qui s’attirent', 'Il faut fournir de l’énergie pour les séparer.'),
      F('non : cela libère toujours de l’énergie', 'Les charges opposées s’attirent : les séparer coûte de l’énergie.'),
      F('non : les charges ne jouent aucun rôle', 'Les charges formelles influencent la stabilité de l’écriture.'),
    ] },
    ver: 'Séparer des charges coûte de l’énergie : la forme sans charge est la plus probable. Le raisonnement de l’élève est correct.',
    q2: 'Quel jugement est correct ?',
    options: [
      V('Cohérent : la forme la moins chargée contribue le plus', 'Les charges séparées sont défavorables.'),
      F('Pas cohérent : la forme avec le plus de charges domine', 'Plus de charges séparées signifie moins de stabilité.'),
      F('Pas cohérent : les deux écritures contribuent toujours autant', 'Ici elles ne sont pas équivalentes : l’une est neutre, l’autre a des charges séparées.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbf = M.nbf;
const IONS_E = [
  { nom: 'nitrate NO₃⁻', centre: 'azote', e: 5, nO: 3, q: 1 }, { nom: 'carbonate CO₃²⁻', centre: 'carbone', e: 4, nO: 3, q: 2 }, { nom: 'nitrite NO₂⁻', centre: 'azote', e: 5, nO: 2, q: 1 },
];
const ESP_D = [
  { nom: 'l’ion éthanoate', nO: 2, qO: 1, nF: 2 }, { nom: 'l’ion carbonate', nO: 3, qO: 2, nF: 3 }, { nom: 'l’ion nitrate', nO: 3, qO: 2, nF: 3 },
];
export const MESO_SAPP = [
  {
    id: 'meso-sapp-electrons', masquees: [0, 1], domaine: DOM, titre: 'Nombre d’électrons d’un ion pour dessiner ses formes de Lewis', noms: ['Nombre total d’électrons de valence', 'Nombre de doublets à placer'],
    gen: () => ({ ...tire(IONS_E), Mm: tire([46, 62, 60, 61]) }),
    build: epure((p, q) => {
      const tot = p.e + 6 * p.nO + p.q;
      const tokens = {
        e: tok(`${p.e} électrons de valence`, `Électrons de valence de l’atome central (${p.centre})`, p.e, ''), eO: tok('6 électrons de valence', 'Électrons de valence d’un atome d’oxygène', 6, ''), nO: tok(`${p.nO} atomes d’oxygène`, 'Nombre d’atomes d’oxygène', p.nO, ''),
        c: tok(`${p.q} charge${p.q > 1 ? 's' : ''} négative${p.q > 1 ? 's' : ''}`, 'Charge de l’ion (électrons en plus)', p.q, ''), Mm: tok(`${p.Mm} g/mol`, 'Masse molaire de l’ion', p.Mm, 'g/mol'), temp: tok('25 °C', 'Température de la solution', 25, '°C'),
      };
      const raisons = { Mm: 'La masse molaire ne sert pas à compter des électrons.', temp: 'La température ne change pas le nombre d’électrons de valence.' };
      return q === 0
        ? { tokens, derivees: ['n = e(centre) + nO × 6 + charge'], texte: ['On veut écrire les formes de Lewis de l’ion ', p.nom, ' à ', T('temp'), ' (', T('Mm'), '). Il est formé d’un atome central ', p.centre, ' (', T('e'), ') et de ', T('nO'), ' (', T('eO'), ' chacun). L’ion porte ', T('c'), ' en excès. Combien d’électrons de valence faut-il placer en tout ?'], utiles: ['e', 'eO', 'nO', 'c'],
          raisons, cherche: { bonne: 'Le nombre total d’électrons de valence de l’ion', faux: ['Le nombre de doublets à placer', 'La charge de l’ion', 'Le nombre d’atomes'] }, manque: null, solution: { txt: 'e(centre) + nO × 6 + charge', val: tot, u: '' } }
        : { tokens, derivees: ['n = e(centre) + nO × 6 + charge', 'doublets = frac(n|2)'], texte: ['On veut écrire les formes de Lewis de l’ion ', p.nom, ' à ', T('temp'), ' (', T('Mm'), '). Il est formé d’un atome central ', p.centre, ' (', T('e'), ') et de ', T('nO'), ' (', T('eO'), ' chacun). L’ion porte ', T('c'), ' en excès. Combien de doublets (liants et non liants) faut-il placer en tout ?'], utiles: ['e', 'eO', 'nO', 'c'],
          raisons, cherche: { bonne: 'Le nombre total de doublets à placer', faux: ['Le nombre total d’électrons de valence', 'La charge de l’ion', 'Le nombre de liaisons'] }, manque: null, solution: { txt: 'frac(e(centre) + nO × 6 + charge|2)', val: tot / 2, u: '' } };
    }),
  },
  {
    id: 'meso-sapp-hybride', masquees: [0, 1], domaine: DOM, titre: 'Charge et liaison moyennes dans un hybride', noms: ['Valeur absolue de la charge moyenne d’un oxygène', 'Ordre moyen d’une liaison'],
    gen: () => ({ ...tire(ESP_D), V: tire([50, 100, 250]) }),
    build: epure((p, q) => {
      const tokens = {
        nO: tok(`${p.nO} atomes d’oxygène équivalents`, 'Nombre d’atomes d’oxygène équivalents', p.nO, ''), qO: tok(`${p.qO} charge${p.qO > 1 ? 's' : ''} − au total sur les oxygènes dans une écriture`, 'Charge totale portée par les oxygènes dans une écriture', p.qO, ''),
        nF: tok(`${p.nF} écritures équivalentes`, 'Nombre de formes mésomères équivalentes', p.nF, ''), simple: tok(`simple dans ${p.nF - 1} écriture${p.nF > 2 ? 's' : ''}`, 'Ordre de la liaison : simple', p.nF - 1, ''), dbl: tok('double dans 1 écriture', 'Ordre de la liaison : double', 1, ''),
        V: tok(`${p.V} mL`, 'Volume de la solution', p.V, 'mL'),
      };
      const raisons = { V: 'Le volume de solution n’intervient pas dans la charge ou l’ordre de liaison d’un seul ion.', nF: 'Le nombre d’écritures n’intervient pas ici : la charge moyenne se calcule sur les atomes d’oxygène.' };
      const raisons1 = { V: raisons.V, qO: 'La charge des oxygènes ne sert pas à calculer l’ordre moyen.' };
      return q === 0
        ? { tokens, derivees: ['∣charge moyenne∣ = frac(charge totale sur O|nombre de O)'], texte: ['On étudie ', p.nom, ' dans ', T('V'), ' de solution. Il possède ', T('nF'), ' avec ', T('nO'), '. Dans chaque écriture, il y a ', T('qO'), '. Quelle est la valeur absolue de la charge moyenne portée par chaque atome d’oxygène dans l’hybride (en unité de charge élémentaire) ?'], utiles: ['nO', 'qO'],
          raisons, cherche: { bonne: 'La valeur absolue de la charge moyenne d’un oxygène', faux: ['La charge totale de l’ion', 'Le nombre d’écritures', 'Le nombre d’atomes d’oxygène'] }, manque: null, solution: { txt: 'frac(qO|nO)', val: p.qO / p.nO, u: 'e' } }
        : { tokens, derivees: ['ordre moyen = frac(somme des ordres|nombre d’écritures)'], texte: ['On étudie ', p.nom, ' dans ', T('V'), ' de solution. Il possède ', T('nF'), '. Dans chaque écriture, il y a ', T('qO'), '. La liaison C–O étudiée est ', T('simple'), ' et ', T('dbl'), '. Quel est l’ordre moyen de cette liaison dans l’hybride ?'], utiles: ['nF', 'simple', 'dbl'],
          raisons: raisons1, cherche: { bonne: 'L’ordre moyen de la liaison', faux: ['Le nombre d’écritures', 'La charge de l’oxygène', 'La longueur de la liaison'] }, manque: null, solution: { txt: 'frac(simple × 1 + 1 × 2|nombre d’écritures)', val: ((p.nF - 1) + 2) / p.nF, u: '' } };
    }),
  },
];
void nbf;
