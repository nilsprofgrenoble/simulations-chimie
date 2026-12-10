// Exercices ANA, VAL et S'APP de la simulation 306 « RMN du proton : attribuer un spectre » (TSTL, SPCL, Chimie et développement durable). Préfixe : rmns-.
// Capacités visées (jamais affichées) : attribuer les signaux d'un spectre RMN aux protons d'une molécule donnée ; identifier ou confirmer une structure avec une banque de données (cas simples).
import { MOL } from './rmnStlModele.js';
const DOM = 'RMN du proton : attribuer et identifier';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RMNS_ANA = [
  { id: 'rmns-ana-signaux', domaine: DOM, titre: 'Compter les signaux : de l’éthyle au méthyle',
    enonce: 'On enregistre le spectre RMN ¹H de l’éthanoate d’éthyle CH₃–CO–O–CH₂–CH₃, puis on remplace le groupe éthyle par un groupe méthyle : éthanoate de méthyle CH₃–CO–O–CH₃.', q: 'Le nombre de signaux du spectre passe de :', options: [
      V('3 à 2, un signal par groupe de H équivalents', 'Éthanoate d’éthyle : CH₃CO, OCH₂ et CH₃ (3 groupes de H équivalents) ; éthanoate de méthyle : CH₃CO et OCH₃ (2 groupes).'),
      F('8 à 6, un signal par atome d’hydrogène', 'Des H équivalents donnent un seul signal : on ne compte pas un signal par H.'),
      F('4 à 3, un signal par atome de carbone', 'On compte des groupes de H équivalents, pas des atomes de carbone : le carbone du C=O ne porte aucun H.'),
      F('3 à 3, le remplacement ne change pas le nombre de signaux', 'Le remplacement supprime un groupe de H (le CH₂ de l’éthyle) : le nombre de groupes de H équivalents change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un signal correspond à un groupe de H équivalents, dans le même environnement', 'Les H qu’une symétrie ou un même environnement rendent équivalents sortent au même déplacement chimique : un seul signal.'),
      F('un signal correspond à un atome d’hydrogène, quel que soit son voisinage', 'Les trois H d’un CH₃ ont le même environnement : ils ne donnent pas trois signaux.'),
      F('un signal correspond à un atome de carbone de la molécule, qu’il porte ou non des H', 'Le spectre RMN ¹H renseigne sur les H, pas sur les carbones : un carbone sans H ne donne aucun signal.'),
    ] } },
  { id: 'rmns-ana-multiplicite', domaine: DOM, titre: 'Multiplicité du CH₂ central',
    enonce: 'Le 1,3-dichloropropane Cl–CH₂–CH₂–CH₂–Cl donne deux signaux. On s’intéresse à celui du CH₂ central (2 H). On applique la règle des (n + 1), valable lorsque les H voisins ont tous le même couplage avec le groupe.', q: 'Quelle est la multiplicité du signal du CH₂ central ?', options: [
      V('un quintuplet : il a 4 H voisins (2 + 2)', 'Chaque CH₂Cl voisin porte 2 H : n = 4, donc n + 1 = 5 raies.'),
      F('un triplet : il a 2 H voisins', 'Le groupe a un CH₂Cl de chaque côté : recomptez les H voisins.'),
      F('un singulet : ses deux H sont équivalents', 'Des H équivalents ne se couplent pas entre eux, mais ceux-ci ont des voisins : le signal n’est pas un singulet.'),
      F('un sextuplet : il compte 2 + 4 H voisins', 'Un groupe ne se compte pas lui-même ; seuls ses voisins comptent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('chacun des deux CH₂Cl voisins apporte 2 H : n = 4 et n + 1 = 5 raies', 'La multiplicité dépend du nombre total de H portés par les atomes de carbone voisins.'),
      F('seuls les 2 H du groupe lui-même comptent : n = 2 et n + 1 = 3 raies', 'Les H d’un groupe ne se couplent pas entre eux : on compte les H des voisins, pas ceux du groupe.'),
      F('les deux atomes de chlore comptent aussi comme voisins', 'Un atome de chlore ne porte pas de H : il ne provoque aucun couplage, il ne compte pas dans n.'),
    ] } },
  { id: 'rmns-ana-delta', domaine: DOM, titre: 'Le groupe de H le plus déblindé d’un ester',
    enonce: 'Le butanoate d’éthyle CH₃–CH₂–CH₂–CO–O–CH₂–CH₃ donne un spectre RMN ¹H de cinq signaux.', q: 'Quel groupe de H a le déplacement chimique δ le plus grand ?', options: [
      V('le CH₂ lié à l’atome d’oxygène (O–CH₂)', 'Un carbone lié à O est le plus appauvri en électrons : ses H ont un δ élevé (zone 3,3 à 4,4 ppm).'),
      F('le CH₂ voisin du groupe C=O', 'Ces H sont dans la zone 2,0 à 2,7 ppm : moins déblindés que ceux d’un carbone lié à O.'),
      F('le CH₃ au bout de la chaîne propyle', 'Éloigné des atomes électronégatifs, il a le δ le plus petit (vers 1 ppm).'),
      F('aucun : tous les H sont liés à du carbone, donc au même δ', 'Le δ dépend de l’environnement : la proximité d’un atome électronégatif le fait augmenter.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’oxygène, électronégatif, appauvrit en électrons le carbone voisin : ses H sont déblindés', 'Moins le noyau de H est entouré d’électrons, plus son δ est grand.'),
      F('plus un groupe de H est éloigné de l’oxygène, plus son δ est grand, car le blindage augmente', 'La variation est inverse : les H les plus éloignés des atomes électronégatifs ont les δ les plus petits.'),
      F('le δ augmente avec le nombre de H du groupe : le CH₃ (3 H) a le plus grand δ', 'Le nombre de H d’un groupe se lit sur l’intégration, pas sur le déplacement chimique.'),
    ] } },
  { id: 'rmns-ana-isomere', domaine: DOM, titre: 'Quel isomère ne donne qu’un signal ?',
    enonce: 'Trois isomères de formule brute C₃H₆Cl₂ : Cl–CH₂–CH₂–CH₂–Cl, CH₃–CCl₂–CH₃ et CHCl₂–CH₂–CH₃.', q: 'On compare leurs spectres RMN ¹H : lequel compte le moins de signaux (un seul) ?', options: [
      V('CH₃–CCl₂–CH₃ : ses six H sont équivalents par symétrie', 'Les deux CH₃ sont équivalents par symétrie et n’ont aucun H voisin : un singulet de 6 H.'),
      F('Cl–CH₂–CH₂–CH₂–Cl : tous ses H sont des H de CH₂', 'Deux groupes : les deux CH₂Cl (4 H) et le CH₂ central (2 H) donnent deux signaux.'),
      F('CHCl₂–CH₂–CH₃ : tous ses H se trouvent près de Cl', 'Trois groupes de H différents (1 H, 2 H, 3 H) donnent trois signaux.'),
      F('aucun : un spectre compte toujours au moins deux signaux', 'Une molécule symétrique peut ne donner qu’un seul signal.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('seule la molécule symétrique a tous ses H dans le même environnement chimique', 'Les deux CH₃ de CH₃–CCl₂–CH₃ sont échangés par symétrie : un seul groupe de H équivalents.'),
      F('les trois isomères ont la même formule brute, donc le même spectre de RMN', 'La formule brute ne dit pas comment les atomes sont liés : des isomères ont des spectres différents.'),
      F('le nombre de signaux est égal au nombre d’atomes de chlore de la molécule', 'Chaque isomère compte deux atomes de chlore, mais pas le même nombre de signaux : ce sont les groupes de H équivalents qui comptent.'),
    ] } },
];

export const RMNS_VAL = [
  P({ id: 'rmns-val-integration', domaine: DOM, niveau: 2, titre: 'Nombres de H déduits d’une intégration', plausible: false,
    enonce: 'Le spectre RMN ¹H d’un composé de formule brute C₄H₈O₂ présente trois signaux dont les paliers d’intégration mesurent 12 mm, 8 mm et 12 mm. Un élève conclut : « Les trois signaux correspondent à 6 H, 4 H et 6 H. »',
    reperes: [['Groupes courants', 'CH₃ : 3 H ; CH₂ : 2 H ; OH : 1 H']],
    estimation: { q: 'Quelle somme attend-on pour les nombres de H des trois signaux ?', aide: 'Tous les H de la molécule apparaissent sur le spectre : combien la formule brute en compte-t-elle ?', conclusion: 'L’élève trouve 16 H au total, le double des 8 H de la molécule : son résultat n’est pas plausible.', options: [
      V('8 H, le nombre d’atomes d’hydrogène de la molécule', 'Chaque H de la molécule contribue à un signal et un seul : la somme des signaux vaut le nombre total de H.'),
      F('16 H, le double du nombre d’atomes d’hydrogène de la formule', 'On ne peut pas observer plus de H que la molécule n’en contient.'),
      F('4 H, le nombre d’atomes de carbone de la formule brute', 'Le nombre de carbones n’a pas de lien avec le nombre de H observés sur le spectre.'),
    ] },
    ver: 'Hauteur totale : 32 mm ; nombre de H = frac(8 × 12|32) = 3, frac(8 × 8|32) = 2 et frac(8 × 12|32) = 3. Le total de l’élève (16 H) est le double de celui de la molécule.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('la somme de ses nombres de H (16) dépasse le nombre de H de la molécule (8)', 'Les nombres de H des signaux s’additionnent pour donner le nombre total de H de la formule brute : ici 8, soit 3 H, 2 H et 3 H.'),
      F('les hauteurs des paliers n’ont aucun lien avec le nombre de H des signaux observés', 'La hauteur d’un palier est proportionnelle au nombre de H du signal.'),
      F('il aurait dû diviser chaque hauteur par la plus grande hauteur (12 mm)', 'Diviser par la plus grande hauteur ne donne pas un nombre de H : il faut utiliser la hauteur totale et le nombre total de H.'),
    ] }),
  P({ id: 'rmns-val-attribution', domaine: DOM, niveau: 1, titre: 'Attribuer un singulet du propanoate de méthyle', plausible: true,
    enonce: 'Dans le propanoate de méthyle CH₃–CH₂–CO–O–CH₃, un élève attribue le singulet de 3 H à 3,67 ppm au CH₃ lié à l’oxygène : « 3 H, donc un CH₃ ; aucun H voisin, donc un singulet ; δ élevé, donc lié à O. »',
    reperes: [['δ d’un CH₃ au bout d’une chaîne carbonée', 'vers 0,9 ppm'], ['δ des H d’un noyau aromatique', 'vers 7 ppm']],
    estimation: { q: 'Dans quelle zone de déplacement chimique attend-on le signal d’un CH₃ lié à un atome d’oxygène ?', aide: 'L’oxygène attire les électrons : les H voisins sont déblindés, donc leur δ est plus grand que celui d’un CH₃ de bout de chaîne.', conclusion: 'Le δ annoncé (3,67 ppm) est dans la zone attendue pour un CH₃ lié à O : l’attribution est plausible.', options: [
      V('entre 3 et 4 ppm environ : zone des H déblindés par l’oxygène', 'Un CH₃ lié à O est déblindé par l’oxygène : on attend un δ de l’ordre de 3 à 4 ppm.'),
      F('vers 1 ppm, comme tous les CH₃', 'Cette zone est celle d’un CH₃ éloigné de tout atome électronégatif.'),
      F('vers 7 ppm, car l’oxygène déblinde très fortement', 'Cette zone est celle des H portés par un noyau aromatique, pas celle d’un CH₃.'),
    ] },
    ver: 'Le raisonnement est correct : le CH₃ lié à O n’a pas de H voisin (son voisin est l’oxygène), et δ est dans la zone d’un carbone lié à O.',
    q2: 'Pourquoi ce CH₃ donne-t-il un singulet ?',
    options: [
      V('son voisin est l’oxygène, qui ne porte aucun H à coupler', 'Sans H voisin, n = 0 : n + 1 = 1 raie.'),
      F('parce qu’un groupe CH₃ donne toujours un singulet, quel que soit son voisin', 'Un CH₃ voisin d’un CH₂ donne un triplet : la multiplicité dépend des voisins.'),
      F('parce que les trois H du CH₃ se couplent entre eux', 'Des H équivalents ne se couplent pas entre eux : ce n’est pas la cause du singulet.'),
    ] }),
];

// ---------- S'APP : intégration d'un spectre ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const A3 = ['acetateethyle', 'propanoatemethyle', 'methylbutanone', 'dimethylpentanone'].map(id => MOL[id]);
const gen = () => {
  const m = tire(A3), k = tire([4, 5, 6]), i = tire([0, 1, 2]);
  return { id: m.id, k, i, h: m.liste.map(x => Math.round(x.n * k * (1 + (Math.random() - 0.5) * 0.03) * 10) / 10) };
};
export const RMNS_SAPP = [
  {
    id: 'rmns-sapp-integration', masquees: [0, 1], domaine: DOM, titre: 'Un spectre RMN : nombre de H d’un signal', noms: ['Hauteur de palier pour 1 H', 'Nombre de H du signal'],
    gen,
    build: epure((p, q) => {
      const m = MOL[p.id], x = m.liste[p.i], H = p.h.reduce((s, v) => s + v, 0);
      const tokens = {
        N: tok(`${m.N} H au total`, 'Nombre total de H de la molécule', m.N, 'H'), nu: tok('400 MHz', 'Fréquence du spectromètre', 400, 'MHz'),
        h0: tok(`${fr(p.h[0].toFixed(1))} mm`, `Hauteur du palier du signal à ${fr(m.liste[0].d.toFixed(2))} ppm`, p.h[0], 'mm'),
        h1: tok(`${fr(p.h[1].toFixed(1))} mm`, `Hauteur du palier du signal à ${fr(m.liste[1].d.toFixed(2))} ppm`, p.h[1], 'mm'),
        h2: tok(`${fr(p.h[2].toFixed(1))} mm`, `Hauteur du palier du signal à ${fr(m.liste[2].d.toFixed(2))} ppm`, p.h[2], 'mm'),
        d: tok(`${fr(x.d.toFixed(2))} ppm`, 'Déplacement chimique du signal étudié', x.d, 'ppm'),
        d0: tok(`${fr(m.liste[0].d.toFixed(2))} ppm`, 'Déplacement chimique du premier signal', m.liste[0].d, 'ppm'),
      };
      const debut = ['Un composé de formule brute ', m.brute, ' (', T('N'), ') est étudié par RMN ¹H sur un spectromètre de ', T('nu'), '. Les trois paliers de la courbe d’intégration mesurent ', T('h0'), ', ', T('h1'), ' et ', T('h2'), ' (de la gauche vers la droite). '];
      const ht = ['h0', 'h1', 'h2'];
      if (q === 0) return { tokens, derivees: ['H = h₁ + h₂ + h₃', 'hauteur pour 1 H = frac(H|N)'], texte: [...debut, 'Le premier signal est à ', T('d0'), '. Quelle hauteur de palier correspond à 1 H, en mm par H ?'], utiles: ['N', ...ht],
        raisons: { nu: 'La fréquence du spectromètre ne sert pas à relier une hauteur de palier à un nombre de H.', d0: 'Le déplacement chimique repère un signal, il ne donne pas la hauteur correspondant à 1 H.' },
        cherche: { bonne: 'La hauteur de palier correspondant à 1 H (en mm par H)', faux: ['La hauteur totale des paliers (en mm)', 'Le nombre de H du premier signal', 'La multiplicité du premier signal'] },
        manque: null, solution: { txt: 'hauteur pour 1 H = frac(h₁ + h₂ + h₃|N)', val: H / m.N, u: 'mm/H' } };
      return { tokens, derivees: ['H = h₁ + h₂ + h₃', 'nombre de H = frac(N × h|H)'], texte: [...debut, 'Le signal étudié est celui à ', T('d'), ', de palier ', T('h' + p.i), '. Combien de H ce signal représente-t-il ?'], utiles: ['N', ...ht],
        raisons: { nu: 'La fréquence du spectromètre ne sert pas à compter les H.', d: 'Le déplacement chimique sert à repérer le signal, pas à compter ses H.' },
        cherche: { bonne: 'Le nombre de H du signal (nombre entier)', faux: ['La multiplicité du signal', 'Le type de proton d’après la banque de données', 'La hauteur totale des paliers (en mm)'] },
        manque: null, solution: { txt: 'nombre de H = frac(N × h|H)', val: x.n, u: 'H' } };
    }),
  },
];
