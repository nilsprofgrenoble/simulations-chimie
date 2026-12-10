// Exercices ANA, VAL et S'APP de la simulation 310 « Radioactivité : désintégrations, loi de décroissance et activité » (TSTL, PCM, séquence 6). Préfixe : rpm-.
// Capacités visées (jamais affichées) : types de radioactivité et conservation, constante λ et demi-vie, loi de décroissance, activité en becquerels, protection.
// Situations originales : aucun des noyaux ni des situations des documents du cours.
import { LN2 } from './radPcmModele.js';
const DOM = 'Radioactivité : désintégrations, loi de décroissance et activité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RPM_ANA = [
  { id: 'rpm-ana-type', domaine: DOM, titre: 'Noyau fils d’un émetteur β⁻',
    enonce: 'Le phosphore 32, ³²₁₅P, est un émetteur β⁻ : un neutron de son noyau se transforme en proton et un électron est émis. Après la désintégration, un autre noyau remplace le phosphore 32.', q: 'Quel est ce noyau fils ?', options: [
      F('du silicium 32, ³²₁₄Si', 'Z diminuerait de 1 : ce serait une radioactivité β⁺, pas β⁻.'),
      F('de l’aluminium 28, ²⁸₁₃Al, avec un noyau d’hélium émis', 'Ce serait une désintégration α : A baisse de 4 et Z de 2.'),
      V('du soufre 32, ³²₁₆S', 'Un neutron devient un proton : A ne change pas et Z augmente de 1 (15 + 1 = 16, le soufre).'),
      F('du phosphore 31, ³¹₁₅P', 'Le noyau ne perd pas de nucléon en β⁻ : A reste égal à 32 et Z change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’électron émis emporte un nucléon : A diminue de 1 dans le noyau fils', 'Un électron n’est pas un nucléon : le nombre de nucléons A se conserve.'),
      V('A et la charge se conservent : Z augmente de 1 quand un neutron devient un proton', 'Conservation du nombre de nucléons (32 = 32 + 0) et de la charge (15 = 16 + (−1)).'),
      F('le noyau fils a le même Z, car seule l’énergie du noyau change dans la désintégration', 'Un neutron devient un proton : le numéro atomique change, donc l’élément chimique aussi.'),
    ] } },
  { id: 'rpm-ana-lambda', domaine: DOM, titre: 'Demi-vie courte, constante de désintégration grande',
    enonce: 'Deux échantillons contiennent au départ le même nombre de noyaux radioactifs : l’un de noyaux X, de demi-vie 2 h, l’autre de noyaux Y, de demi-vie 20 h. On compare leurs constantes de désintégration λ(X) et λ(Y).', q: 'Quelle constante est la plus grande, et dans quel rapport ?', options: [
      F('λ(X) est plus petite que λ(Y), car X disparaît plus vite', 'C’est l’inverse : un noyau qui disparaît vite a une grande probabilité de se désintégrer par seconde, donc un λ grand.'),
      F('λ(X) et λ(Y) sont égales, car les nombres de noyaux sont égaux', 'λ dépend du noyau, pas du nombre de noyaux : ici elle est liée à la demi-vie.'),
      V('λ(X) est environ 10 fois plus grande que λ(Y)', 'λ et t½ sont inversement proportionnelles : la demi-vie 10 fois plus courte correspond à un λ 10 fois plus grand.'),
      F('on ne peut pas comparer sans connaître le nombre de noyaux', 'La relation λ = frac(ln 2|t½) suffit pour comparer deux noyaux.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('λ et t½ varient dans le même sens : une demi-vie plus courte donne un λ plus petit', 'Le produit λ × t½ vaut ln 2 : si t½ diminue, λ augmente.'),
      V('λ × t½ = ln 2 est constant : λ varie en sens inverse de t½', 'Une demi-vie 10 fois plus courte donne un λ 10 fois plus grand.'),
      F('λ dépend du nombre de noyaux présents au départ', 'λ est une propriété du noyau : elle ne dépend pas du nombre de noyaux de l’échantillon.'),
    ] } },
  { id: 'rpm-ana-fraction', domaine: DOM, titre: 'Après plusieurs demi-vies',
    enonce: 'Un échantillon contient au départ N₀ noyaux radioactifs identiques, de demi-vie t½. On le laisse décroître pendant une durée égale à 3 t½, sans autre apport de noyaux radioactifs.', q: 'Le nombre de noyaux radioactifs est alors divisé par un facteur égal à :', options: [
      F('6', 'On a multiplié 2 par 3 : chaque demi-vie divise le reste par 2, ce qui donne 2 × 2 × 2, et non 2 × 3.'),
      F('3', 'Trois demi-vies ne divisent pas par 3 : chaque demi-vie divise par 2 le nombre restant.'),
      V('8', 'Chaque demi-vie divise N par 2 : frac(N₀|2), frac(N₀|4) puis frac(N₀|8).'),
      F('un facteur infini : il ne reste plus aucun noyau', 'Il reste toujours des noyaux : N décroît selon une exponentielle, sans jamais s’annuler en un temps fini.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('en 3 demi-vies, la moitié disparaît trois fois : 3 × frac(1|2) des noyaux disparaissent', 'On ne retire pas trois fois la moitié de N₀ : chaque demi-vie retire la moitié de ce qui reste.'),
      V('chaque demi-vie divise par 2 le nombre de noyaux qui reste : 2 × 2 × 2 = 8, soit 2³', 'La décroissance est exponentielle : les divisions par 2 se multiplient.'),
      F('la décroissance est linéaire : le nombre de noyaux diminue de la même quantité à chaque demi-vie', 'La quantité désintégrée diminue à chaque demi-vie (elle est proportionnelle au nombre de noyaux restants) : la décroissance n’est pas linéaire.'),
    ] } },
  { id: 'rpm-ana-protection', domaine: DOM, titre: 'Se protéger d’une source γ',
    enonce: 'Près d’une source scellée qui émet un rayonnement γ, un technicien s’abrite derrière une feuille d’aluminium de 2 mm. On remplace cet écran par une plaque de plomb de 2 cm, sans changer ni la distance ni la durée de l’intervention.', q: 'Que prévoit-on pour son exposition au rayonnement γ ?', options: [
      F('elle ne change pas : un écran, quel qu’il soit, arrête tout le rayonnement', 'Un écran n’arrête pas tous les rayonnements : l’aluminium laisse passer une grande partie du γ.'),
      F('elle augmente, car le plomb est plus dense et émet à son tour du rayonnement', 'Le plomb atténue le rayonnement γ : il ne l’amplifie pas.'),
      V('elle diminue fortement, sans jamais devenir nulle, même avec du plomb', 'Un écran dense et épais atténue beaucoup le rayonnement γ, mais ne l’arrête jamais complètement.'),
      F('elle devient nulle : le plomb arrête tout le rayonnement γ', 'Le rayonnement γ est atténué par l’écran, mais une fraction le traverse toujours.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une feuille d’aluminium arrête déjà tout le rayonnement γ : il n’y a plus rien à gagner', 'L’aluminium arrête les particules β mais pas le rayonnement γ, très pénétrant.'),
      V('le rayonnement γ est d’autant plus atténué que l’écran est dense et épais', 'Le plomb, dense et épais, absorbe beaucoup plus de rayonnement γ qu’une feuille mince d’aluminium.'),
      F('seule la distance à la source compte pour se protéger', 'La distance, la durée et l’écran jouent tous les trois sur l’exposition : l’écran est ici le seul facteur modifié.'),
    ] } },
];

export const RPM_VAL = [
  P({ id: 'rpm-val-lambda', domaine: DOM, niveau: 2, titre: 'Constante de désintégration d’un noyau', plausible: false,
    enonce: 'Un noyau radioactif a une demi-vie t½ = 5,0 h. Un élève écrit : « λ = frac(t½|ln 2) = frac(5,0|0,693) = 7,2 h⁻¹. »',
    reperes: [['Ordre de grandeur de ln 2', 'environ 0,7'], ['Une constante λ de 1 h⁻¹', 'environ 63 % des noyaux disparaissent en 1 h']],
    estimation: { q: 'Au bout de 5 h, la moitié des noyaux a disparu. Quel ordre de grandeur attend-on pour λ ?', aide: 'Si λ valait 1 h⁻¹, près des deux tiers des noyaux disparaîtraient en 1 h. Ici, la moitié met 5 h à disparaître : λ est plus petite ou plus grande que 1 h⁻¹ ?', conclusion: 'λ doit être de l’ordre de 0,1 h⁻¹ : une valeur de 7,2 h⁻¹ (la moitié des noyaux disparaîtrait en quelques minutes) n’est pas plausible.', options: [
      F('de l’ordre de 7 h⁻¹', 'Une telle valeur correspondrait à une demi-vie de l’ordre de 6 minutes, pas de 5 heures.'),
      V('de l’ordre de 0,1 h⁻¹', 'Une demi-vie de quelques heures correspond à un λ de l’ordre de un dixième par heure.'),
      F('de l’ordre de 10⁻⁶ h⁻¹', 'Une telle valeur correspondrait à une demi-vie de plusieurs dizaines d’années, pas de 5 heures.'),
    ] },
    ver: 'La relation est λ = frac(ln 2|t½) = frac(0,693|5,0) = 0,14 h⁻¹. Un résultat de 7,2 h⁻¹ signifierait que la moitié des noyaux disparaît en moins d’une dizaine de minutes, ce qui contredit une demi-vie de 5 h.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il doit exprimer λ en secondes et non en heures', 'Les deux unités sont possibles : le défaut vient de la relation, pas de l’unité.'),
      V('il a inversé la relation : λ = frac(ln 2|t½) et non frac(t½|ln 2)', 'En posant N(t½) = frac(N₀|2), on obtient λ t½ = ln 2, donc λ = frac(ln 2|t½) = 0,14 h⁻¹.'),
      F('il oublie de multiplier par le nombre initial de noyaux N₀', 'λ ne dépend pas de N₀ : c’est une propriété du noyau.'),
    ] }),
  P({ id: 'rpm-val-activite', domaine: DOM, niveau: 1, titre: 'Activité d’un échantillon', plausible: true,
    enonce: 'Un échantillon contient N = 3,0 × 10⁸ noyaux radioactifs de constante de désintégration λ = 2,0 × 10⁻⁵ s⁻¹. Un élève calcule : « A = λ N = 2,0 × 10⁻⁵ × 3,0 × 10⁸ = 6,0 × 10³ Bq. »',
    reperes: [['Activité naturelle du corps d’un adulte', 'de l’ordre de 10⁴ Bq'], ['Source médicale scellée', 'de l’ordre de 10⁶ à 10⁹ Bq']],
    estimation: { q: 'Chaque seconde, une fraction de l’ordre de 10⁻⁵ des 3 × 10⁸ noyaux se désintègre. Quel ordre de grandeur attend-on pour l’activité ?', aide: 'Multipliez les puissances de 10 : 10⁻⁵ × 10⁸.', conclusion: 'On attend quelques milliers de becquerels, comparable à l’activité du corps humain : le résultat de l’élève est plausible.', options: [
      F('de l’ordre de 10¹³ Bq, soit 3 × 10⁸ × 10⁵ désintégrations', 'Ce serait le résultat de la division frac(N|λ) : on a divisé au lieu de multiplier.'),
      F('de l’ordre de 10⁻¹³ Bq, une activité presque nulle', 'Une telle activité serait quasi nulle : on a mal compté les puissances de 10.'),
      V('de l’ordre de 10³ à 10⁴ Bq, soit quelques milliers', '10⁻⁵ × 3 × 10⁸ = 3 × 10³ : quelques milliers de désintégrations par seconde.'),
    ] },
    ver: 'Le calcul est correct : λ est en s⁻¹, donc A = λ N est en désintégrations par seconde, c’est-à-dire en becquerels : 6,0 × 10³ Bq.',
    q2: 'Pourquoi le résultat est-il bien exprimé en becquerels ?',
    options: [
      F('car N est exprimé en moles, et le becquerel est une quantité de matière', 'N est un nombre de noyaux ; le becquerel est une activité (par seconde), pas une quantité de matière.'),
      V('car λ est en s⁻¹ : A est un nombre de désintégrations par unité de temps', 'Le becquerel vaut 1 désintégration par seconde : avec λ en s⁻¹, A = λ N est en Bq.'),
      F('car le becquerel est l’unité de toutes les grandeurs de décroissance', 'La demi-vie s’exprime en unité de temps et λ en s⁻¹ : seul A se mesure en becquerels.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = (x, cs = 1) => { const [m, e] = Number(x).toExponential(cs).split('e'); return `${fr(m)} × 10${[...String(Number(e))].map(c => SUP[c]).join('')}`; };

export const RPM_SAPP = [
  {
    id: 'rpm-sapp-loi', masquees: [0, 1], domaine: DOM, titre: 'Un échantillon radioactif : λ et noyaux restants', noms: ['Constante de désintégration', 'Nombre de noyaux restants'],
    gen: () => { for (;;) { const p = { th: tire([4, 6, 8, 12, 24]), N0: tire([2.0e6, 5.0e6, 8.0e6]), t: tire([10, 15, 20, 30, 36]), T: tire([20, 37]), tp: tire([2, 3, 5]) }; if (Math.abs(p.t / p.th - Math.round(p.t / p.th)) > 0.1) return p; } },
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.th} h`, 'Demi-vie du noyau', p.th, 'h'), N0: tok(`${sci(p.N0, 1)} noyaux`, 'Nombre initial de noyaux', p.N0, ''), t: tok(`${p.t} h`, 'Durée écoulée', p.t, 'h'), T: tok(`${p.T} °C`, 'Température de l’échantillon', p.T, '°C'),
        tp: tok(`${p.tp} jours`, 'Délai entre la fabrication et le début de l’étude', p.tp, 'jours'),
      };
      const l = LN2 / p.th, N = p.N0 * Math.exp(-l * p.t);
      const debut = ['Un échantillon fabriqué ', T('tp'), ' plus tôt contient, au début de l’étude, ', T('N0'), ' radioactifs identiques, de demi-vie ', T('th'), '. Il est conservé à ', T('T'), ' pendant ', T('t'), ', sans apport de noyaux radioactifs. '];
      if (q === 0) return { tokens, derivees: ['λ = frac(ln 2|t½)'], texte: [...debut, 'Quelle est la constante de désintégration λ, en h⁻¹ ?'], utiles: ['th'],
        raisons: { N0: 'Le nombre initial de noyaux ne change pas λ : c’est une propriété du noyau.', t: 'La durée écoulée ne sert pas à calculer λ.', T: 'La température ne modifie pas la décroissance radioactive.', tp: 'Ce délai précède le début de l’étude : N₀ est déjà le nombre de noyaux à cet instant.' },
        cherche: { bonne: 'La constante de désintégration λ (en h⁻¹)', faux: ['Le nombre de noyaux restants', 'L’activité de l’échantillon (en Bq)', 'La durée pour que la moitié des noyaux disparaisse'] },
        manque: null, solution: { txt: 'λ = frac(ln 2|t½)', val: l, u: 'h⁻¹' } };
      return { tokens, derivees: ['λ = frac(ln 2|t½)', 'N(t) = N₀ e^(−λt)'], texte: [...debut, 'Combien reste-t-il de noyaux radioactifs à la fin de cette durée ?'], utiles: ['th', 'N0', 't'],
        raisons: { T: 'La température ne modifie pas la décroissance radioactive.', tp: 'Ce délai précède le début de l’étude : N₀ est déjà le nombre de noyaux à cet instant.' },
        cherche: { bonne: 'Le nombre de noyaux restants', faux: ['Le nombre de noyaux désintégrés', 'L’activité de l’échantillon (en Bq)', 'La constante de désintégration λ'] },
        manque: null, solution: { txt: 'N(t) = N₀ e^(−λt)', val: N, u: 'noyaux' } };
    }),
  },
  {
    id: 'rpm-sapp-activite', masquees: [0, 1], schema: () => ({ type: 'comptageRadio' }), domaine: DOM, titre: 'Un échantillon radioactif : activité et comptage', noms: ['Activité', 'Nombre de désintégrations comptées'],
    gen: () => ({ th: tire([2, 4, 6, 8, 12]), N: tire([2.0e9, 4.0e9, 6.0e9, 8.0e9]), dt: tire([30, 60, 120]), m: tire([1.0, 2.5, 5.0]), tp: tire([2, 3, 5]) }),
    build: epure((p, q) => {
      const tokens = {
        th: tok(`${p.th} h`, 'Demi-vie du noyau', p.th, 'h'), N: tok(`${sci(p.N, 1)} noyaux`, 'Nombre de noyaux radioactifs', p.N, ''), dt: tok(`${p.dt} s`, 'Durée de comptage', p.dt, 's'), m: tok(`${fr(p.m.toFixed(1))} g`, 'Masse de l’échantillon', p.m, 'g'),
        tp: tok(`${p.tp} jours`, 'Délai entre la préparation et le comptage', p.tp, 'jours'),
      };
      const l = LN2 / p.th / 3600, A = l * p.N, n = A * p.dt;
      const debut = ['Un échantillon de masse ', T('m'), ', préparé ', T('tp'), ' avant le comptage, contient ', T('N'), ' radioactifs identiques, de demi-vie ', T('th'), ' au moment du comptage. Un compteur idéal détecte toutes les désintégrations pendant ', T('dt'), ' ; on suppose l’activité constante. '];
      if (q === 0) return { tokens, derivees: ['λ = frac(ln 2|t½), en s⁻¹', 'A = λ N'], texte: [...debut, 'Quelle est l’activité A de l’échantillon, en Bq ?'], utiles: ['th', 'N'],
        raisons: { m: 'La masse de l’échantillon ne sert pas : on connaît déjà le nombre de noyaux.', dt: 'La durée de comptage servira pour le nombre de désintégrations comptées, pas pour l’activité.', tp: 'N est déjà le nombre de noyaux au moment du comptage : le délai passé est pris en compte.' },
        cherche: { bonne: 'L’activité de l’échantillon (en Bq)', faux: ['Le nombre de désintégrations comptées', 'La constante de désintégration λ (en h⁻¹)', 'Le nombre de noyaux restants après une demi-vie'] },
        manque: null, solution: { txt: 'A = λ N, avec λ en s⁻¹', val: A, u: 'Bq' } };
      return { tokens, derivees: ['λ = frac(ln 2|t½), en s⁻¹', 'A = λ N', 'n = A × Δt'], texte: [...debut, 'Combien de désintégrations le compteur enregistre-t-il ?'], utiles: ['th', 'N', 'dt'],
        raisons: { m: 'La masse de l’échantillon ne sert pas : on connaît déjà le nombre de noyaux.', tp: 'N est déjà le nombre de noyaux au moment du comptage : le délai passé est pris en compte.' },
        cherche: { bonne: 'Le nombre de désintégrations comptées', faux: ['L’activité de l’échantillon (en Bq)', 'Le nombre de noyaux restants', 'La demi-vie de l’échantillon'] },
        manque: null, solution: { txt: 'n = A × Δt', val: n, u: 'désintégrations' } };
    }),
  },
];
