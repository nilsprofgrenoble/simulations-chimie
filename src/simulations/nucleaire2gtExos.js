// Exercices ANA (prévoir sans calculer), VAL (plausible ?) et S'APP (repérer les données utiles) de la simulation 203 « Transformation nucléaire : isotopes, Soleil et centrales » (2GT).
// Préfixe d'identifiants : nuc2gt- ; domaine : « Transformation nucléaire (2GT) ». Branchés dans AtelierAnalyserBanque.js, AtelierValiderBanque.js et AtelierDonneesBanque.js.
// Capacités : isotopes (même Z, A différents), nature physique / chimique / nucléaire, fusion (Soleil) et fission (centrale), chaîne énergétique. Aucune désintégration, demi-vie, ni E = mc².
import * as NM from './nucleaire2gtModele.js';

const DOM = 'Transformation nucléaire (2GT)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const NUC2GT_ANA = [
  { id: 'nuc2gt-ana-iso-carbone', domaine: DOM, titre: 'Un noyau de carbone 12 capte un neutron',
    enonce: 'On ajoute un neutron à un noyau de carbone 12 (6 protons, 6 neutrons) : le noyau le capte, sans rien perdre.', q: 'Que devient ce noyau ?', options: [
      V('du carbone 13 : le même élément, avec un nucléon de plus', 'Le nombre de protons reste 6 : c’est toujours du carbone. Le nombre de nucléons passe de 12 à 13 : le carbone 13 est un isotope du carbone 12.'),
      F('un noyau d’un autre élément, car son nombre de neutrons a changé', 'Ce n’est pas le nombre de neutrons qui fixe l’élément, mais le nombre de protons : il vaut toujours 6.'),
      F('toujours du carbone 12, car le noyau reste du carbone', 'Le noyau reste du carbone, mais il a un nucléon de plus : il compte 13 nucléons et non plus 12.'),
      F('un noyau d’azote, car un nucléon s’est ajouté', 'L’azote a 7 protons. Ici le nombre de protons ne change pas : un neutron ajouté ne fait pas changer d’élément.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('c’est le nombre de protons qui définit l’élément, et le neutron n’en ajoute pas', 'Le nombre de protons reste égal à 6 : l’élément ne change pas. Seul le nombre de neutrons, donc de nucléons, augmente.'),
      F('c’est le nombre de nucléons qui définit l’élément : un nucléon de plus donne un autre élément', 'Le nombre de nucléons peut varier pour un même élément : les isotopes ont des nombres de nucléons différents.'),
      F('un neutron ajouté se transforme toujours en proton dans le noyau', 'Un neutron capté reste un neutron : le nombre de protons ne change pas ici.'),
    ] } },
  { id: 'nuc2gt-ana-charbon', domaine: DOM, titre: 'Le charbon qui brûle',
    enonce: 'Un morceau de charbon (carbone) brûle dans le dioxygène et forme du dioxyde de carbone. La combustion libère beaucoup d’énergie.', q: 'Les noyaux de carbone vont-ils changer au cours de cette combustion ?', options: [
      V('non : on les retrouve, inchangés, dans le dioxyde de carbone', 'La combustion est une transformation chimique : les atomes se réarrangent en de nouvelles molécules, mais leurs noyaux restent les mêmes.'),
      F('oui : ils fusionnent avec les noyaux d’oxygène', 'Dans une fusion, des noyaux s’assemblent pour former un autre élément : ce n’est pas ce qui se passe dans une combustion.'),
      F('oui : ils se cassent en noyaux plus petits, car l’énergie libérée est grande', 'Une grande énergie libérée ne prouve pas que des noyaux changent : dans une combustion, les noyaux de carbone restent entiers.'),
      F('oui : ils deviennent des noyaux d’un autre élément, car le charbon disparaît', 'Le charbon disparaît, mais le carbone est conservé : on le retrouve dans le dioxyde de carbone.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une transformation chimique réarrange les atomes sans changer leurs noyaux', 'Les atomes C, O se retrouvent dans d’autres molécules : seul leur rangement change.'),
      F('plus une transformation libère d’énergie, plus les noyaux ont changé', 'L’énergie libérée ne dit pas si des noyaux changent : seule une transformation nucléaire les modifie.'),
      F('quand un corps disparaît, ses atomes disparaissent aussi', 'Le charbon disparaît en tant que corps, mais ses atomes de carbone sont conservés dans le dioxyde de carbone.'),
    ] } },
  { id: 'nuc2gt-ana-chaine', domaine: DOM, titre: 'Du réacteur au réseau électrique',
    enonce: 'Dans une centrale nucléaire, le réacteur chauffe de l’eau ; la vapeur fait tourner une turbine, qui entraîne un alternateur. Un incident coupe l’arrivée de vapeur sur la turbine, alors que le réacteur continue de chauffer l’eau.', q: 'Que prévoit-on pour l’électricité produite par l’alternateur ?', options: [
      V('elle s’arrête : l’alternateur n’est plus entraîné par la turbine', 'L’alternateur produit de l’électricité seulement quand la turbine le fait tourner. Sans vapeur, la turbine s’arrête, donc l’alternateur aussi.'),
      F('elle continue : l’énergie du réacteur arrive directement à l’alternateur', 'Le réacteur n’est pas relié à l’alternateur : l’énergie passe par l’eau chauffée, la vapeur puis la turbine.'),
      F('elle augmente : la vapeur non utilisée donne de l’énergie en plus', 'Sans vapeur sur la turbine, rien ne fait tourner l’alternateur : la vapeur non utilisée ne produit pas d’électricité.'),
      F('elle diminue de moitié : le réacteur entraîne aussi l’alternateur', 'Le réacteur ne fait pas tourner l’alternateur. Seule la turbine l’entraîne.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’énergie passe par la chaîne : réacteur, vapeur, turbine, alternateur', 'Chaque étape transmet l’énergie à la suivante : si la vapeur n’atteint plus la turbine, la chaîne est coupée avant l’alternateur.'),
      F('le réacteur convertit directement l’énergie de la fission en électricité', 'La fission chauffe l’eau : la conversion en électricité se fait plus loin, par l’alternateur.'),
      F('la vapeur sert surtout à refroidir le réacteur, pas à faire tourner une turbine', 'Dans la chaîne d’une centrale, la vapeur sert à faire tourner la turbine : c’est ce mouvement qui produit l’électricité.'),
    ] } },
];

// ───────────── VAL : plausible ? ─────────────
export const NUC2GT_VAL = [
  P({ id: 'nuc2gt-val-uranium', domaine: DOM, niveau: 1, titre: 'Les isotopes de l’uranium', plausible: false,
    enonce: 'Un élève affirme : « L’uranium 235 et l’uranium 238 sont des isotopes parce qu’ils ont le même nombre de nucléons ».',
    reperes: [['Élément uranium', 'numéro atomique Z = 92 (nombre de protons)']],
    estimation: { q: 'Pour l’uranium 235 et l’uranium 238, quel est le nombre de nucléons de chaque noyau, et quel est le nombre de protons ?', aide: 'Le nombre écrit après le nom de l’élément est le nombre de nucléons.', conclusion: 'Les deux noyaux n’ont pas le même nombre de nucléons (235 et 238) : l’affirmation de l’élève n’est pas plausible.', options: [
      V('235 et 238 nucléons ; 92 protons dans les deux noyaux', 'Le nom donne le nombre de nucléons : 235 pour l’un, 238 pour l’autre. Les deux sont de l’uranium : 92 protons chacun.'),
      F('235 nucléons pour les deux noyaux ; 92 et 95 protons', 'Le nombre de nucléons est donné par le nom : 235 et 238. Le nombre de protons est celui de l’uranium, 92, pour les deux.'),
      F('235 et 238 nucléons ; 92 et 95 protons', 'Deux noyaux du même élément ont le même nombre de protons, ici 92 : seul le nombre de neutrons diffère.'),
    ] },
    ver: 'Ce sont bien des isotopes, mais pour une autre raison : ils ont le même nombre de protons (Z = 92), donc le même élément, et des nombres de nucléons différents (235 et 238).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il prend « même A » au lieu de « même Z »', 'Des isotopes ont le même Z et des A différents ; ici A vaut 235 et 238, il n’est pas identique.'),
      F('il oublie qu’il faut le même nombre de neutrons', 'Des isotopes n’ont pas le même nombre de neutrons : c’est même ce qui les distingue.'),
      F('un A différent signifie un autre élément', 'Un A différent ne change pas l’élément : seul le nombre de protons Z le décide, et il vaut 92 pour les deux noyaux.'),
    ] }),
  P({ id: 'nuc2gt-val-soleil', domaine: DOM, niveau: 1, titre: 'Le Soleil et la combustion', plausible: false,
    enonce: 'Un élève écrit : « Le Soleil, formé à 75 % d’hydrogène, brille parce que cet hydrogène brûle dans le dioxygène. C’est une transformation chimique ».',
    reperes: [['Autres constituants du Soleil', 'de l’hélium (environ 25 %) et très peu d’éléments plus lourds']],
    estimation: { q: 'Pour brûler, l’hydrogène a besoin d’un autre corps. Lequel, et en trouve-t-on beaucoup dans le Soleil ?', aide: 'Pensez à la combustion du bois ou du gaz : que consomme-t-elle en plus du combustible ?', conclusion: 'Le Soleil ne contient presque pas de dioxygène : une combustion de l’hydrogène n’y est pas plausible.', options: [
      V('du dioxygène, qui est presque absent du Soleil', 'Une combustion consomme du dioxygène. Le Soleil est formé d’hydrogène et d’hélium, avec très peu de dioxygène.'),
      F('du dioxygène, très abondant dans le Soleil', 'Le Soleil est formé surtout d’hydrogène et d’hélium : le dioxygène y est presque absent.'),
      F('de l’hélium, qui est le deuxième gaz du Soleil', 'L’hélium ne réagit pas avec l’hydrogène dans une combustion : le corps qui manque est le dioxygène.'),
    ] },
    ver: 'Dans le cœur du Soleil, des noyaux d’hydrogène fusionnent en noyaux d’hélium : c’est une transformation nucléaire, et non une combustion.',
    q2: 'Quelle erreur explique le mieux son affirmation ?',
    options: [
      V('il prend la fusion de noyaux pour une combustion', 'Dans le Soleil, des noyaux d’hydrogène fusionnent en noyaux d’hélium : les noyaux changent, c’est une transformation nucléaire. Une combustion ne change pas les noyaux.'),
      F('il prend la fusion du Soleil pour un changement d’état de l’hydrogène', 'Aucune molécule ne change d’état ici : ce sont les noyaux qui sont modifiés.'),
      F('il croit que les noyaux d’hydrogène se cassent en noyaux plus petits', 'Dans le Soleil, de petits noyaux s’assemblent (fusion), ils ne se cassent pas.'),
    ] }),
  P({ id: 'nuc2gt-val-tritium', domaine: DOM, niveau: 2, titre: 'Le noyau de tritium', plausible: true,
    enonce: 'Un élève lit que le tritium est un isotope de l’hydrogène avec A = 3 et écrit : « un noyau de tritium contient 1 proton et 2 neutrons ».',
    reperes: [['Hydrogène', 'élément de numéro atomique Z = 1']],
    estimation: { q: 'Un noyau de tritium compte 3 nucléons. Combien contient-il de neutrons ?', aide: 'Les nucléons sont les protons et les neutrons ; le repère donne le nombre de protons de l’hydrogène.', conclusion: 'Le noyau compte bien 2 neutrons : l’affirmation de l’élève est plausible.', options: [
      V('2 neutrons', 'L’hydrogène a 1 proton : sur 3 nucléons, il reste 2 neutrons.'),
      F('3 neutrons', 'Les 3 nucléons comptent aussi le proton : il ne reste que 2 neutrons.'),
      F('1 neutron', 'Avec 1 proton sur 3 nucléons, il reste 2 neutrons, pas 1.'),
    ] },
    ver: 'Le tritium est un isotope de l’hydrogène : Z = 1. Avec A = 3, il reste 3 − 1 = 2 neutrons. L’affirmation est correcte.',
    q2: 'Pourquoi cette affirmation est-elle vraisemblable ?',
    options: [
      V('Z = 1 comme tout hydrogène et 3 − 1 = 2 neutrons', 'Les isotopes ont le même Z : un proton. Les 2 autres nucléons sont des neutrons.'),
      F('il a 3 neutrons, car son A vaut 3', 'A compte tous les nucléons, protons compris : avec 1 proton, il reste 2 neutrons.'),
      F('autant de neutrons que l’hydrogène 1, même élément', 'Des isotopes ont le même Z mais pas le même nombre de neutrons : c’est ce qui les distingue.'),
    ] }),
  P({ id: 'nuc2gt-val-centrale', domaine: DOM, niveau: 2, titre: 'Dans le réacteur d’une centrale', plausible: true,
    enonce: 'Un élève écrit : « Dans une centrale, des noyaux d’uranium 235 se cassent. L’énergie libérée chauffe de l’eau, qui devient de la vapeur ».',
    reperes: [['Taille des noyaux', 'de 1 nucléon (hydrogène) à plus de 200 nucléons (uranium)']],
    estimation: { q: 'Un neutron frappe un noyau d’uranium 235. Si le noyau se casse, quelle taille ont les noyaux obtenus ?', aide: 'Se casser veut dire se séparer en morceaux.', conclusion: 'Les noyaux obtenus sont plus petits que l’uranium : c’est bien un noyau qui se casse, la description est plausible.', options: [
      V('deux noyaux plus petits, d’environ 90 à 140 nucléons chacun', 'Le noyau d’uranium (235 nucléons) se sépare en deux morceaux : par exemple 94 et 140 nucléons, plus quelques neutrons.'),
      F('un noyau plus gros, de plus de 235 nucléons', 'Un noyau plus gros serait obtenu par assemblage (fusion) : un noyau qui se casse donne des noyaux plus petits.'),
      F('un noyau de 235 nucléons, identique à celui de départ', 'Si le noyau est identique, il ne s’est pas cassé : une fission donne des noyaux plus petits.'),
    ] },
    ver: 'C’est correct : la fission de l’uranium 235 libère de l’énergie, qui chauffe l’eau. La vapeur fait ensuite tourner une turbine.',
    q2: 'Pourquoi cette description est-elle vraisemblable ?',
    options: [
      V('une fission libère de l’énergie qui chauffe l’eau', 'Dans le réacteur, les noyaux d’uranium se cassent et l’énergie libérée est transférée à l’eau, qui devient de la vapeur.'),
      F('l’uranium brûle comme du charbon dans le réacteur', 'L’uranium ne brûle pas : ses noyaux se cassent, ce qui est une transformation nucléaire et non une combustion.'),
      F('les noyaux d’uranium s’assemblent en un noyau plus gros', 'Ce serait une fusion : dans une centrale, c’est la fission d’un gros noyau qui est utilisée.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff, quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const el = Z => ({ nom: NM.nomEl(Z), s: NM.sym(Z) });
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// liste de quatre noyaux dont 1 ou 2 isotopes de la cible, un noyau de même A (autre élément) quand il existe
const listeNoyaux = () => {
  for (let k = 0; k < 300; k++) {
    const Z = tire(NM.Z_LISTE.filter(z => z >= 3 && z <= 18 && NM.ISOTOPES[z].length >= 2)), A = tire(NM.ISOTOPES[Z]);
    const nb = tire([1, 1, 2]), bons = melange(NM.isotopesDe(Z).filter(n => n.A !== A)).slice(0, nb);
    const memeA = NM.Z_LISTE.filter(z => z !== Z && z >= 3 && z <= 18 && NM.ISOTOPES[z].includes(A)).map(z => NM.noyau(z, A));
    const autres = melange(NM.Z_LISTE.filter(z => z !== Z && z >= 3 && z <= 18)).map(z => NM.noyau(z, tire(NM.ISOTOPES[z])));
    const faux = [...(memeA.length ? [tire(memeA)] : []), ...autres.filter(n => n.A !== A)].slice(0, 4 - bons.length);
    if (bons.length < 1 || faux.length + bons.length < 4) continue;
    return { cible: NM.noyau(Z, A), liste: melange([...bons, ...faux]), n: bons.length };
  }
  throw new Error('liste impossible');
};
export const NUC2GT_SAPP = [
  {
    id: 'nuc2gt-sapp-liste', domaine: DOM, titre: 'Les isotopes dans une liste', noms: ['Nombre d’isotopes de la cible dans la liste', 'Nombre de noyaux d’un autre élément dans la liste'],
    gen: () => listeNoyaux(),
    build: epure((p, q) => {
      const tokens = { Zc: tok(`${p.cible.Z}`, 'Nombre de protons Z de la cible', p.cible.Z, 'protons'), Ac: tok(`${p.cible.A}`, 'Nombre de nucléons A de la cible', p.cible.A, 'nucléons') };
      p.liste.forEach((n, i) => { tokens[`Z${i}`] = tok(`${n.Z}`, `Nombre de protons Z du noyau ${i + 1}`, n.Z, 'protons'); tokens[`A${i}`] = tok(`${n.A}`, `Nombre de nucléons A du noyau ${i + 1}`, n.A, 'nucléons'); });
      const raisons = { Ac: 'Pour reconnaître des isotopes de la cible, c’est son Z qui compte : le A de la cible ne sert pas à décider de l’élément.' };
      p.liste.forEach((n, i) => { raisons[`A${i}`] = 'Le nombre de nucléons A ne dit pas de quel élément est le noyau : un même A peut correspondre à deux éléments différents. On regarde Z.'; });
      const texte = ['Un noyau cible est un noyau de ', el(p.cible.Z).nom, ', avec Z = ', T('Zc'), ' protons et A = ', T('Ac'), ' nucléons. Voici une liste de quatre noyaux. '];
      p.liste.forEach((n, i) => texte.push(`Noyau ${i + 1} : Z = `, T(`Z${i}`), ', A = ', T(`A${i}`), i < 3 ? ' ; ' : '. '));
      const utiles = ['Zc', ...p.liste.map((n, i) => `Z${i}`)], nIso = p.n;
      if (q === 0) return { tokens, derivees: [], texte: [...texte, 'Combien de noyaux de la liste sont des isotopes de la cible ?'], utiles, raisons,
        cherche: { bonne: 'Le nombre d’isotopes de la cible dans la liste', faux: ['Le nombre de nucléons de la cible en tout', 'Le nombre de noyaux de la liste qui ont le même A', 'La somme des nombres A de la liste'] },
        manque: null, solution: { txt: 'Des isotopes ont le même Z que la cible : on compte les noyaux de la liste dont Z est égal à celui de la cible', val: nIso, u: 'noyaux' } };
      return { tokens, derivees: [], texte: [...texte, 'Combien de noyaux de la liste sont d’un autre élément que la cible ?'], utiles, raisons,
        cherche: { bonne: 'Le nombre de noyaux d’un autre élément', faux: ['Le nombre de noyaux de même A que la cible', 'Le nombre de neutrons de la cible en tout', 'La différence entre les A de la liste'] },
        manque: null, solution: { txt: 'Un autre élément veut dire un autre Z : on compte les noyaux de la liste dont Z est différent de celui de la cible', val: 4 - nIso, u: 'noyaux' } };
    }),
  },
  {
    id: 'nuc2gt-sapp-fissions', domaine: DOM, titre: 'Les neutrons de plusieurs fissions', noms: ['Nombre total de neutrons libérés', 'Nombre de fissions'],
    gen: () => { const r = tire(['fissionSr', 'fissionKr']), n = NM.neutronsProduits(NM.REACTIONS[r]), k = tire([10, 20, 50, 100, 200]); return { r, n, k }; },
    build: epure((p, q) => {
      const rx = NM.REACTIONS[p.r], tot = p.k * p.n;
      const tokens = {
        n: tok(`${p.n}`, 'Neutrons libérés par une fission (lus après la flèche)', p.n, 'neutrons'),
        k: tok(`${p.k}`, 'Nombre de fissions identiques', p.k, 'fissions'),
        tot: tok(`${tot}`, 'Nombre total de neutrons libérés', tot, 'neutrons'),
        AU: tok('235', 'Nombre de nucléons de l’uranium 235', 235, 'nucléons'),
        ZU: tok('92', 'Nombre de protons de l’uranium', 92, 'protons'),
      };
      const raisons = { AU: 'Le nombre de nucléons de l’uranium ne dit pas combien de neutrons sont libérés : on le lit après la flèche.', ZU: 'Le nombre de protons de l’uranium ne dit pas combien de neutrons sont libérés par une fission.' };
      const debut = ['Une fission de l’uranium (', T('ZU'), ' protons, ', T('AU'), ' nucléons) s’écrit : ' + NM.reactionTexte(rx) + '. Après la flèche, le nombre de neutrons libérés par une fission est ', T('n'), '. '];
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'Dans un échantillon, ', T('k'), ' fissions identiques ont lieu. Combien de neutrons sont libérés en tout ?'], utiles: ['n', 'k'], raisons,
        cherche: { bonne: 'Le nombre total de neutrons libérés', faux: ['Le nombre de nucléons de tous les noyaux d’uranium', 'Le nombre de protons libérés par les fissions', 'Le nombre de fissions qui ont lieu'] },
        manque: null, solution: { txt: 'Total = nombre de fissions × neutrons libérés par fission', val: tot, u: 'neutrons' } };
      return { tokens, derivees: [], texte: [...debut, 'Au total, ', T('tot'), ' neutrons sont libérés par des fissions identiques. Combien de fissions ont eu lieu ?'], utiles: ['n', 'tot'], raisons,
        cherche: { bonne: 'Le nombre de fissions qui ont eu lieu', faux: ['Le nombre de noyaux d’uranium en tout', 'Le nombre de neutrons libérés par fission', 'Le nombre de neutrons reçus par l’uranium'] },
        manque: null, solution: { txt: 'Nombre de fissions = frac(neutrons libérés en tout|neutrons libérés par fission)', val: p.k, u: 'fissions' } };
    }),
  },
];
