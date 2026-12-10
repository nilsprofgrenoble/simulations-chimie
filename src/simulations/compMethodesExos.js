// Exercices ANA, VAL et S'APP de la simulation 398 « Comparer deux méthodes : analyse de variance et test de Fisher » (BTS Métiers de la Chimie, Analyse). Préfixe : cmp-.
// Capacités visées (jamais affichées) : comparer deux méthodes d’analyse ; exploiter une analyse de variance (Fexp, Ftable, degrés de liberté) ; conclure avec un risque de 5 % ;
// connaître les limites du test (hypothèses, non significatif ≠ équivalent). Situations propres au site : titrages fictifs d’une solution de permanganate.
import { fTable } from './compMethodesModele.js';
const DOM = 'Comparer deux méthodes : analyse de variance';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];

export const CMP_ANA = [
  { id: 'cmp-ana-dispersion', domaine: DOM, titre: 'Des titrages plus dispersés',
    enonce: 'On compare deux méthodes de titrage avec le test de Fisher. Les moyennes des deux méthodes sont écartées de 0,10 mmol/L. Un opérateur moins soigneux refait les titrages : l’écart entre les moyennes reste le même, mais la dispersion des résultats de chaque méthode double.', q: 'Que devient Fexp ?', options: [
      V('il diminue', 'Fexp compare l’écart entre méthodes à la dispersion : à écart égal, une dispersion plus grande donne un Fexp plus petit.'),
      F('il augmente, car il y a plus de variabilité', 'La variabilité qui augmente est celle du dénominateur (la dispersion) : le rapport diminue.'),
      F('il ne change pas, car l’écart entre les moyennes est le même', 'Fexp ne dépend pas que de l’écart : il le compare à la dispersion, qui a changé.'),
      F('il devient nul', 'Fexp serait nul seulement si les deux moyennes étaient identiques.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la dispersion est au dénominateur du rapport', 'Fexp est la variabilité entre méthodes sur la variabilité dans les méthodes (dispersion).'),
      F('la dispersion est au numérateur du rapport', 'Au numérateur se trouve l’écart entre les méthodes, pas la dispersion.'),
      F('le test ne tient pas compte de la dispersion', 'Au contraire : tout le principe du test est de comparer l’écart à la dispersion.'),
    ] } },
  { id: 'cmp-ana-essais', domaine: DOM, titre: 'Plus d’essais par méthode',
    enonce: 'Deux méthodes de titrage ont, en réalité, un écart de 0,10 mmol/L entre leurs valeurs moyennes, et chacune a la même dispersion. On passe de 5 à 20 titrages par méthode.', q: 'Que devient la probabilité de détecter cet écart avec le test de Fisher ?', options: [
      V('elle augmente', 'Avec plus d’essais, les moyennes sont mieux connues : un même écart devient plus visible devant la dispersion des moyennes.'),
      F('elle diminue, car il y a plus de résultats différents', 'Plus d’essais ne rend pas chaque titrage plus dispersé : cela précise les moyennes.'),
      F('elle ne change pas, car l’écart réel est le même', 'L’écart réel est le même, mais la capacité du test à le voir dépend du nombre d’essais.'),
      F('elle est égale à 5 % dans tous les cas', '5 % est le risque de fausse alarme quand il n’y a aucun écart, pas la probabilité de détecter un écart réel.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la moyenne de plus d’essais est moins dispersée', 'La dispersion d’une moyenne diminue quand le nombre d’essais augmente : le même écart se distingue mieux.'),
      F('le test devient moins exigeant quand n augmente', 'Le seuil de 5 % reste le même : c’est le rapport Fexp qui change.'),
      F('chaque titrage devient plus précis quand on en fait plus', 'La précision d’un titrage ne dépend pas du nombre de titrages faits ensuite.'),
    ] } },
  { id: 'cmp-ana-risque', domaine: DOM, titre: 'Un risque de 1 % au lieu de 5 %',
    enonce: 'Pour comparer deux méthodes, on décide d’être plus prudent : on conclut à un écart seulement si cet écart n’aurait que 1 % de chances d’apparaître par hasard (au lieu de 5 %). Les degrés de liberté ne changent pas.', q: 'Que devient la valeur de Ftable lue dans la table ?', options: [
      V('elle augmente', 'Pour avoir moins de fausses alarmes, le seuil est placé plus loin : il faut un Fexp plus grand pour conclure.'),
      F('elle diminue', 'Un seuil plus bas rendrait les conclusions d’écart plus faciles, donc plus de fausses alarmes.'),
      F('elle ne change pas, car elle ne dépend que des degrés de liberté', 'Elle dépend aussi du risque choisi : une autre table est utilisée pour 1 %.'),
      F('elle devient égale à 1', 'Ftable dépend du risque et des degrés de liberté et ne vaut pas 1 ici.'),
    ],
    justification: { q: 'Quelle conséquence a ce choix ?', options: [
      V('moins de fausses alarmes, mais plus d’écarts réels manqués', 'Un seuil plus exigeant protège des fausses alarmes mais détecte moins bien les écarts réels.'),
      F('plus de fausses alarmes et plus d’écarts détectés', 'Un seuil plus exigeant réduit les fausses alarmes.'),
      F('aucune conséquence sur les conclusions', 'Le seuil change les conclusions dans les cas limites.'),
    ] } },
];

export const CMP_VAL = [
  P({ id: 'cmp-val-equivalent', domaine: DOM, niveau: 2, titre: 'Fexp inférieur à Ftable : méthodes équivalentes ?', plausible: false,
    enonce: 'Deux méthodes de titrage sont comparées avec 3 titrages chacune. Le test donne Fexp = 2,1, inférieur à Ftable (ddl₁ = 1, ddl₂ = 4 ; Ftable = 7,71). Un élève écrit : « Les deux méthodes sont donc équivalentes. »',
    reperes: [['Titrages par méthode', '3 seulement'], ['Rôle du test', 'mettre un écart en évidence']],
    estimation: { q: 'Avec seulement 3 essais par méthode, un écart réel de quelques pour cent est-il facilement détecté ?', aide: 'Plus il y a d’essais, plus la moyenne de chaque méthode est précise.', conclusion: 'Avec 3 essais, le test est peu sensible : ne pas voir d’écart n’est pas la preuve qu’il n’y en a pas. L’affirmation n’est pas plausible.', options: [
      V('non : avec si peu d’essais, un écart réel peut passer inaperçu', 'Avec 3 essais par méthode, la moyenne est mal connue et le test manque souvent un écart réel.'),
      F('oui : le test détecte presque toujours un écart réel, même avec peu d’essais', 'Le test est d’autant plus sensible qu’il y a d’essais ; avec 3, il est peu sensible.'),
      F('oui, car Ftable est grand', 'Un Ftable grand rend au contraire la détection plus difficile.'),
    ] },
    ver: 'Fexp < Ftable signifie seulement qu’aucun écart n’est mis en évidence. Avec 3 essais par méthode, le test est peu puissant : ce n’est pas une preuve d’équivalence.',
    q2: 'Quelle conclusion l’élève aurait-il dû écrire ?',
    options: [
      V('aucun écart n’est mis en évidence avec ces essais', 'C’est ce que le test montre, rien de plus.'),
      F('les deux méthodes donnent exactement le même résultat', 'Deux moyennes ne sont jamais exactement égales : le test ne prouve pas l’égalité.'),
      F('le titrateur automatique est validé', 'La validation demande bien plus qu’un test non significatif (référence, dispersion, nombre d’essais).'),
    ] }),
  P({ id: 'cmp-val-ddl', domaine: DOM, niveau: 2, titre: 'Degrés de liberté de deux séries de 6 titrages', plausible: false,
    enonce: 'On compare 2 méthodes de titrage avec 6 titrages chacune (12 résultats en tout). Un élève lit la table de Fisher avec ddl₁ = 1 et ddl₂ = 11.',
    reperes: [['k (méthodes)', '2'], ['N (résultats au total)', '12']],
    estimation: { q: 'Combien vaut ddl₂ = N − k ?', aide: 'Retirez le nombre de méthodes k au nombre total de résultats N.', conclusion: 'ddl₂ = 12 − 2 = 10, pas 11. L’élève a retiré 1 au lieu de k.', options: [
      V('10', 'ddl₂ = N − k = 12 − 2 = 10.'),
      F('11', 'C’est N − 1 : il faut retirer le nombre de méthodes k = 2.'),
      F('6', 'C’est le nombre d’essais d’une méthode : ddl₂ compte tous les résultats.'),
    ] },
    ver: 'ddl₂ = N − k = 12 − 2 = 10. L’élève a calculé N − 1 = 11 : la valeur lue (ligne 11) n’est pas la bonne.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a retiré 1 à N au lieu de retirer le nombre de méthodes k', 'ddl₂ = N − k, ici 12 − 2 = 10.'),
      F('il a oublié de compter les 6 titrages de la seconde méthode dans N', 'N = 12 est bien le total des deux méthodes.'),
      F('ddl₁ aurait dû valoir 2', 'ddl₁ = k − 1 = 1 pour deux méthodes.'),
    ] }),
  P({ id: 'cmp-val-ddl-ok', domaine: DOM, niveau: 1, titre: 'Lire Ftable pour deux séries de 6 titrages', plausible: true,
    enonce: 'On compare 2 méthodes de titrage avec 6 titrages chacune. Un élève calcule ddl₁ = 1 et ddl₂ = 10, lit dans la table de Fisher (risque de 5 %) Ftable = 4,96 et le compare au Fexp donné par le test.',
    reperes: [['Table à 5 %, ddl₁ = 1', 'Ftable diminue quand ddl₂ augmente (5,32 pour 8, 4,96 pour 10, 4,75 pour 12)']],
    estimation: { q: 'Avec ddl₂ = 10, la valeur de Ftable doit-elle être entre celles lues pour ddl₂ = 8 (5,32) et ddl₂ = 12 (4,75) ?', aide: 'Ftable diminue régulièrement quand ddl₂ augmente.', conclusion: 'Oui : 4,96 est entre 4,75 et 5,32. La lecture est plausible.', options: [
      V('oui, entre 4,75 et 5,32', 'Ftable décroît avec ddl₂ : pour 10, entre les valeurs de 8 et de 12.'),
      F('non, elle devrait être supérieure à 5,32', 'Ce serait vrai pour ddl₂ inférieur à 8, pas pour 10.'),
      F('non, elle devrait être inférieure à 4,75', 'Ce serait vrai pour ddl₂ supérieur à 12.'),
    ] },
    ver: 'ddl₁ = k − 1 = 1 ; ddl₂ = N − k = 12 − 2 = 10 ; la table à 5 % donne Ftable = 4,96. La démarche est correcte.',
    q2: 'Comment l’élève a-t-il trouvé ddl₂ ?',
    options: [
      V('en retirant k = 2 au nombre total de résultats N = 12', 'ddl₂ = N − k = 10.'),
      F('en retirant 1 au nombre de titrages pour chaque méthode utilisée', '6 − 1 = 5 : ce n’est pas ddl₂.'),
      F('en doublant le nombre de titrages d’une méthode', '2 × 6 = 12 est N, pas ddl₂.'),
    ] }),
];

const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const NBSP = s => s.replace(/ /g, '\u00a0');
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const COMBOS = [[2, 4], [2, 5], [2, 6], [3, 4], [3, 5]];

export const CMP_SAPP = [
  {
    id: 'cmp-sapp-ddl', domaine: DOM, titre: 'Lire la table de Fisher pour comparer des méthodes', noms: ['Degrés de liberté ddl₂', 'Valeur de Ftable'],
    gen: () => { const [k, n] = tire(COMBOS); return { k, n, N: k * n, F: tire([2.3, 3.1, 6.8, 9.5, 14.2]), m: tire([4.98, 5.02, 5.05]) }; },
    build: epure((p, q) => {
      const tokens = {
        k: tok(`${p.k} méthodes`, 'Nombre de méthodes comparées', p.k, ''), n: tok(`${p.n} titrages`, 'Titrages par méthode', p.n, ''), N: tok(`${p.N} résultats`, 'Nombre total de résultats', p.N, ''),
        d1: tok(`${p.k - 1}`, 'Degrés de liberté ddl₁ = k − 1', p.k - 1, ''), d2: tok(`${p.N - p.k}`, 'Degrés de liberté ddl₂ = N − k', p.N - p.k, ''),
        F: tok(nbf(p.F, 1), 'Fexp donné par le test', p.F, ''), r: tok('5 %', 'Risque choisi', 5, '%'), m: tok(`${nbf(p.m, 2)} mmol/L`, 'Concentration moyenne trouvée', p.m, 'mmol/L'),
      };
      const raisons = { k: 'Le nombre de méthodes est déjà résumé dans ddl₁ et ddl₂.', F: 'Fexp sert à conclure, après la lecture de la table : il n’intervient pas dans le calcul des degrés de liberté.', m: 'La concentration trouvée ne sert pas à lire la table de Fisher.', n: 'Le nombre de titrages par méthode est déjà résumé par N.', r: 'Le risque de 5 % fixe la table utilisée, pas le calcul de ddl₂.' };
      return q === 0
        ? { tokens, derivees: ['ddl₂ = N − k'], texte: ['On compare ', T('k'), ' de titrage, avec ', T('n'), ' par méthode, soit ', T('N'), ' en tout. Le test donne Fexp = ', T('F'), '. Pour lire la table, on a besoin du nombre de degrés de liberté ddl₂. Quelle est sa valeur ?'], utiles: ['k', 'N'],
          raisons, cherche: { bonne: 'Les degrés de liberté ddl₂ (nombre sans unité)', faux: ['La concentration moyenne des méthodes', 'La valeur de Ftable', 'Le risque de fausse alarme'] }, manque: null, solution: { txt: 'ddl₂ = N − k', val: p.N - p.k, u: '' } }
        : { tokens, derivees: ['Ftable = lecture : colonne ddl₁, ligne ddl₂'], texte: ['On compare ', T('k'), ' de titrage avec ', T('n'), ' par méthode. Les degrés de liberté sont ddl₁ = ', T('d1'), ' et ddl₂ = ', T('d2'), '. Le test donne Fexp = ', T('F'), ' et on choisit un risque de ', T('r'), '. Quelle valeur de Ftable lit-on dans la table de Fisher ?'], utiles: ['d1', 'd2', 'r'],
          raisons, cherche: { bonne: 'Ftable : la valeur de la table à ddl₁ et ddl₂ (nombre sans unité)', faux: ['Fexp, donné par le test', 'Le nombre total de résultats N', 'La concentration moyenne trouvée'] }, manque: null, solution: { txt: 'Ftable : colonne ddl₁, ligne ddl₂ de la table à 5 %', val: fTable(p.k - 1, p.N - p.k), u: '' } };
    }),
  },
  {
    id: 'cmp-sapp-ecart', domaine: DOM, titre: 'Écart entre deux méthodes et écart à la référence', noms: ['Écart entre les deux méthodes', 'Écart relatif à la référence'],
    gen: () => { const ref = tire([4.00, 5.00, 8.00]), eA = tire([-0.02, 0.01, 0.015]), eB = tire([0.02, -0.015, 0.03]); return { ref, mA: Math.round(ref * (1 + eA) * 1000) / 1000, mB: Math.round(ref * (1 + eB) * 1000) / 1000, n: tire([5, 6]) }; },
    build: epure((p, q) => {
      const tokens = {
        mA: tok(`${nbf(p.mA, 3)} mmol/L`, 'Moyenne de la méthode manuelle', p.mA, 'mmol/L'), mB: tok(`${nbf(p.mB, 3)} mmol/L`, 'Moyenne de la méthode automatisée', p.mB, 'mmol/L'),
        ref: tok(`${nbf(p.ref, 2)} mmol/L`, 'Concentration de référence', p.ref, 'mmol/L'), n: tok(`${p.n} titrages`, 'Titrages par méthode', p.n, ''), r: tok('5 %', 'Risque choisi', 5, '%'),
      };
      const raisons = { n: 'Le nombre de titrages ne sert pas à calculer un écart de moyennes.', r: 'Le risque de 5 % sert à conclure avec le test, pas à calculer un écart.', ref: 'La concentration de référence ne sert pas à comparer les deux méthodes entre elles.' };
      return q === 0
        ? { tokens, derivees: ['écart = |moyenne A − moyenne B|'], texte: ['Deux méthodes de titrage, avec ', T('n'), ' chacune, donnent les moyennes ', T('mA'), ' (manuelle) et ', T('mB'), ' (automatisée). La concentration de référence est ', T('ref'), '. Quel est l’écart entre les deux méthodes ?'], utiles: ['mA', 'mB'],
          raisons, cherche: { bonne: 'L’écart entre les deux moyennes (en mmol/L)', faux: ['L’écart de la méthode manuelle à la référence', 'Le risque de fausse alarme', 'Le nombre total de titrages'] }, manque: null, solution: { txt: 'écart = |moyenne A − moyenne B|', val: Math.abs(p.mA - p.mB), u: 'mmol/L' } }
        : { tokens, derivees: ['écart relatif = frac(moyenne − référence|référence)'], texte: ['La méthode automatisée donne en moyenne ', T('mB'), ' pour une solution de concentration de référence ', T('ref'), '. La méthode manuelle donne ', T('mA'), '. Quel est l’écart relatif de la méthode automatisée à la référence, en % ?'], utiles: ['mB', 'ref'],
          raisons: { mA: 'La moyenne de la méthode manuelle ne sert pas pour l’écart de l’autre méthode à la référence.' }, cherche: { bonne: 'L’écart relatif de la méthode automatisée à la référence (en %)', faux: ['L’écart entre les deux méthodes', 'La valeur de Ftable', 'Le nombre de titrages par méthode'] }, manque: null, solution: { txt: 'écart relatif = frac(moyenne − référence|référence)', val: (p.mB - p.ref) / p.ref * 100, u: '%' } };
    }),
  },
];
