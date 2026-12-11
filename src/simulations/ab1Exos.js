// Exercices ANA, VAL et S'APP de la simulation 419 « Acides et bases en solution aqueuse » (première STL, PCM). Préfixe : ab1-.
// Capacités visées (jamais affichées) : pH = −log[H₃O⁺] ; dilution ; acide ou base fort ou faible ; Ke et pH de l'eau pure ; prédominance ; propriétés d'une solution tampon.
// Situations propres au site : aucune situation, espèce d'activité ni valeur de la séquence 3 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const AB1_DOM = 'Acides et bases : pH, force, pKa et tampon';
const DOM = AB1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const AB1_ANA = [
  { id: 'ab1-ana-dilution', domaine: DOM, titre: 'Diluer cent fois un acide fort',
    enonce: 'Une solution d’acide nitrique a un pH de 2,0. On en prélève 1,0 mL que l’on complète à 100 mL avec de l’eau distillée.', q: 'Quel pH peut-on prévoir pour la solution diluée ?', options: [
      F('0,0 : le pH diminue', 'Diluer diminue [H₃O⁺] : le pH ne peut pas diminuer.'),
      F('7,0 : la solution devient neutre', 'Une solution acide diluée reste acide : son pH se rapproche de 7 sans l’atteindre ici.'),
      V('4,0 : le pH augmente de 2', '[H₃O⁺] est divisée par 100 : le pH augmente de 2.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le pH est proportionnel à la concentration de l’acide', 'Le pH est le logarithme (au signe près) de [H₃O⁺], pas une grandeur proportionnelle.'),
      V('[H₃O⁺] divisée par 100 : pH plus grand de 2', '−log (frac([H₃O⁺]|100)) = −log [H₃O⁺] + 2.'),
      F('l’eau ajoutée neutralise une partie de l’acide', 'L’eau dilue l’acide sans le neutraliser : la solution reste acide.'),
    ] } },
  { id: 'ab1-ana-force', domaine: DOM, titre: 'Deux acides, une même concentration',
    enonce: 'Deux solutions A et B d’acides différents ont la même concentration apportée, 2,0 × 10⁻² mol/L. On mesure pH = 1,7 pour A et pH = 2,9 pour B.', q: 'Lequel des deux acides est faible ?', options: [
      F('l’acide A, le plus acide des deux', 'pH = 1,7 = −log (2,0 × 10⁻²) : [H₃O⁺] = C, la réaction de A avec l’eau est totale.'),
      V('l’acide B, de pH 2,9', 'pH = 2,9, plus grand que −log C = 1,7 : seule une partie de B a réagi avec l’eau.'),
      F('les deux', 'A donne exactement le pH prévu pour une réaction totale.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      V('un acide fort donnerait pH = −log C = 1,7 : B a moins réagi', 'Si [H₃O⁺] < C, l’acide n’a pas cédé tous ses protons.'),
      F('le pH le plus grand correspond à l’acide le plus concentré des deux', 'Les deux concentrations sont égales.'),
      F('un acide faible a toujours un pH supérieur à 2,5, quelle que soit C', 'Le pH dépend aussi de la concentration : il n’y a pas de seuil fixe.'),
    ] } },
  { id: 'ab1-ana-predominance', domaine: DOM, titre: 'L’acide lactique d’un yaourt',
    enonce: 'Un yaourt contient de l’acide lactique, du couple acide lactique / ion lactate (pKa = 3,9). Son pH mesuré est 4,5.', q: 'Quelle forme du couple prédomine dans ce yaourt ?', options: [
      F('l’acide lactique', 'Il prédominerait pour un pH inférieur à 3,9.'),
      F('les deux en concentrations égales', 'Ce serait le cas à pH = pKa = 3,9.'),
      V('l’ion lactate, la forme basique', 'pH = 4,5 > pKa = 3,9 : la forme basique prédomine.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le yaourt est acide, donc la forme acide prédomine', 'Une solution acide peut contenir surtout la forme basique d’un couple : seul compte le pH par rapport au pKa.'),
      V('le pH est supérieur au pKa du couple', 'À droite du pKa sur le diagramme de prédominance : forme basique.'),
      F('l’ion lactate est une base forte', 'C’est une base faible ; la prédominance se lit en comparant pH et pKa.'),
    ] } },
  { id: 'ab1-ana-tampon', domaine: DOM, titre: 'Un tampon de biochimie',
    enonce: 'On ajoute 0,5 mL de soude concentrée, d’une part à 50 mL d’eau distillée, d’autre part à 50 mL d’un tampon de pH 7,4 préparé avec un couple de pKa 7,2.', q: 'Dans quel bécher le pH varie-t-il le plus ?', options: [
      V('dans l’eau distillée', 'Rien ne consomme les ions HO⁻ ajoutés : le pH monte de plusieurs unités.'),
      F('dans le tampon', 'La forme acide du tampon consomme les ions HO⁻ ajoutés : son pH varie peu.'),
      F('autant dans les deux béchers', 'Le tampon contient une espèce qui réagit avec la base ajoutée ; l’eau non.'),
    ],
    justification: { q: 'Quelle propriété est en jeu ?', options: [
      F('une solution tampon a toujours un pH égal à 7, comme l’eau pure', 'Son pH est voisin du pKa du couple, ici 7,2 environ.'),
      F('la soude ne réagit pas avec les espèces du tampon', 'Au contraire : elle réagit avec la forme acide du tampon.'),
      V('un tampon résiste aux ajouts modérés de base ou d’acide', 'C’est la propriété qui définit une solution tampon.'),
    ] } },
];

export const AB1_VAL = [
  P({ id: 'ab1-val-signe', domaine: DOM, niveau: 1, titre: 'Un pH négatif ?', plausible: false,
    enonce: 'Une solution de vinaigre dilué contient [H₃O⁺] = 5,0 × 10⁻⁴ mol/L. Un élève écrit : « pH = −3,3 ».',
    reperes: [['Échelle de pH des solutions aqueuses usuelles', '0 à 14'], ['Solution acide', 'pH inférieur à 7']],
    estimation: { q: 'Entre quelles valeurs le pH doit-il se trouver ?', aide: 'pH = −log [H₃O⁺] ; [H₃O⁺] est comprise entre 10⁻⁴ et 10⁻³ mol/L.', conclusion: 'Le pH est compris entre 3 et 4 : −3,3 a le mauvais signe.', options: [
      V('entre 3 et 4, positif', '−log (10⁻⁴) = 4 et −log (10⁻³) = 3.'),
      F('entre −4 et −3, négatif', 'C’est oublier le signe moins de la définition.'),
      F('entre 7 et 8 environ', 'La solution est acide : pH inférieur à 7.'),
    ] },
    ver: 'pH = −log (5,0 × 10⁻⁴) ≈ 3,3 : l’élève a calculé log [H₃O⁺] au lieu de −log [H₃O⁺].',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      F('il a confondu g/L et mol/L', 'La concentration est bien en mol/L : l’erreur porte sur le calcul.'),
      V('il a oublié le signe moins de la définition', 'log (5,0 × 10⁻⁴) ≈ −3,3, donc pH ≈ 3,3.'),
      F('le pH d’un vinaigre est toujours négatif, c’est normal', 'Un pH négatif n’existe que pour des acides forts très concentrés, pas pour un vinaigre dilué.'),
    ] }),
  P({ id: 'ab1-val-eau', domaine: DOM, niveau: 1, titre: 'Les ions de l’eau pure', plausible: true,
    enonce: 'Un technicien affirme : « dans l’eau pure à 25 °C, il y a des ions H₃O⁺ et HO⁻, chacun à 1,0 × 10⁻⁷ mol/L ».',
    reperes: [['Ke à 25 °C', '1,0 × 10⁻¹⁴'], ['Autoprotolyse', '2 H₂O ⇄ H₃O⁺ + HO⁻']],
    estimation: { q: 'Que vaut [H₃O⁺] × [HO⁻] avec ces valeurs ?', aide: 'Multipliez les deux concentrations.', conclusion: '1,0 × 10⁻⁷ × 1,0 × 10⁻⁷ = 1,0 × 10⁻¹⁴ = Ke : c’est cohérent.', options: [
      F('1,0 × 10⁻⁷, comme chacun des ions', 'On multiplie deux puissances de 10 : les exposants s’ajoutent.'),
      V('1,0 × 10⁻¹⁴', '10⁻⁷ × 10⁻⁷ = 10⁻¹⁴.'),
      F('2,0 × 10⁻⁷, la somme des deux', 'C’est la somme, pas le produit.'),
    ] },
    ver: 'L’autoprotolyse donne autant d’ions H₃O⁺ que d’ions HO⁻, et leur produit vaut Ke = 1,0 × 10⁻¹⁴ : chacun vaut 1,0 × 10⁻⁷ mol/L, et pH = 7,0.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      F('l’eau pure ne contient aucun ion : l’affirmation est fausse', 'L’autoprotolyse produit quelques ions H₃O⁺ et HO⁻.'),
      F('[H₃O⁺] + [HO⁻] = Ke, donc chacun vaut la moitié', 'Ke est un produit de concentrations, pas une somme.'),
      V('[H₃O⁺] = [HO⁻] et [H₃O⁺] × [HO⁻] = Ke = 1,0 × 10⁻¹⁴', 'Donc [H₃O⁺]² = 1,0 × 10⁻¹⁴.'),
    ] }),
  P({ id: 'ab1-val-dilution-base', domaine: DOM, niveau: 2, titre: 'Une base diluée plus basique ?', plausible: false,
    enonce: 'Un élève dilue 10 fois une solution de potasse de pH 12,4. Il note : « après dilution, pH = 13,4 ».',
    reperes: [['Effet d’une dilution', 'le pH se rapproche de 7'], ['Potasse', 'base forte']],
    estimation: { q: 'Quel pH attend-on après la dilution ?', aide: 'Diluer 10 fois une base forte divise [HO⁻] par 10.', conclusion: 'On attend 11,4 : le pH d’une solution basique diminue quand on la dilue.', options: [
      F('13,4 : il augmente', 'Le pH s’éloignerait de 7 : impossible par dilution.'),
      V('11,4 : il diminue', '[HO⁻] divisée par 10 : le pH baisse d’une unité.'),
      F('7,0 : il devient neutre', 'Une seule dilution par 10 ne rend pas la solution neutre.'),
    ] },
    ver: 'Diluer rapproche le pH de 7 : 12,4 devient 11,4. La valeur 13,4 n’est pas plausible.',
    q2: 'D’où peut venir l’erreur ?',
    options: [
      V('il a appliqué à une base la règle des acides', 'Pour un acide, diluer fait monter le pH ; pour une base, le faire baisser.'),
      F('la potasse est une base faible, dont le pH monte quand on dilue', 'C’est une base forte ; de toute façon, une dilution rapproche le pH de 7.'),
      F('le pH-mètre n’était pas étalonné avant la mesure', 'Un défaut d’étalonnage donne quelques dixièmes d’erreur, pas une unité dans le mauvais sens.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const sciTxt = v => { const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(1).replace('.', ',')} × 10^(${e})`; };
// pH d'une solution à partir de [H₃O⁺], puis [HO⁻] par Ke
export const AB1_SAPP = [
  {
    id: 'ab1-sapp-ph', domaine: DOM, titre: 'Un bain de rinçage acide de pièces métalliques', noms: ['pH du bain', 'Concentration en ions hydroxyde'],
    gen: () => { const m = tire([2.0, 2.5, 4.0, 5.0, 8.0]), n = tire([3, 4]), h = m * 10 ** -n; return { m, n, h, V: tire([2, 5]), T: 25, pH: -Math.log10(h), oh: 1e-14 / h }; },
    build: epure((p, k) => {
      const tokens = {
        h: tok(`[H₃O⁺] = ${sciTxt(p.h)} mol/L`, 'Concentration en ions oxonium', p.h, 'mol/L'), V: tok(`${p.V} L`, 'Volume du bain', p.V, 'L'),
        T: tok('25 °C', 'Température du bain', 25, '°C'), Ke: tok('Ke = 1,0 × 10^(−14)', 'Constante d’autoprotolyse de l’eau à 25 °C', 1e-14, ''),
        cuve: tok('30 cm', 'Longueur de la cuve', 30, 'cm'),
      };
      const raisons = { V: 'Le pH ne dépend pas du volume du bain, seulement de la concentration.', cuve: 'La taille de la cuve n’intervient pas.', T: 'La température indique seulement que Ke vaut 1,0 × 10^(−14) : elle n’entre pas dans le calcul.' };
      const debut = ['Une cuve de ', T('cuve'), ' de long contient ', T('V'), ' d’une solution acide de rinçage, à ', T('T'), '. L’analyse donne ', T('h'), '. On rappelle que ', T('Ke'), '. '];
      return k === 0
        ? { tokens, derivees: ['pH = −log [H₃O⁺]'], texte: [...debut, 'Quel est le pH du bain ?'], utiles: ['h'], raisons: { ...raisons, Ke: 'Ke ne sert pas à calculer le pH à partir de [H₃O⁺].' },
          cherche: { bonne: 'Le pH du bain', faux: ['La concentration en ions oxonium', 'La quantité d’acide dans la cuve', 'La constante Ke'] }, manque: null, solution: { txt: 'pH = −log [H₃O⁺]', val: p.pH, u: '' } }
        : { tokens, derivees: ['[HO⁻] = frac(Ke|[H₃O⁺])'], texte: [...debut, 'Quelle est la concentration en ions hydroxyde HO⁻ dans le bain ?'], utiles: ['h', 'Ke'], raisons,
          cherche: { bonne: 'La concentration [HO⁻] (en mol/L)', faux: ['Le pH du bain', 'La concentration en ions oxonium', 'La quantité d’ions HO⁻ dans la cuve'] }, manque: null, solution: { txt: '[HO⁻] = frac(Ke|[H₃O⁺])', val: p.oh, u: 'mol/L' } };
    }),
  },
];
