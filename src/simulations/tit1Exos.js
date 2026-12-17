// Exercices ANA, VAL et S'APP de la simulation 411 « Titrage direct : équivalence, courbe pH-métrique et choix de la méthode » (première STL, SPCL). Préfixe : tit1-.
// Capacités visées (jamais affichées) : définir l'équivalence ; concentrations au cours du dosage ; concentration d'une solution inconnue ; V_E et pKa sur une courbe pH-métrique ; comparer pH-mètre et indicateur coloré (type A).
// Situations propres au site : aucune situation, espèce d'activité ni valeur de la séquence 6 du Moodle « CDD 1ère » de Montpellier (liste interdite : claude/suivi_voieB_1STL.md).
export const TIT1_DOM = 'Titrage direct : équivalence et courbe pH-métrique';
const DOM = TIT1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const TIT1_ANA = [
  { id: 'tit1-ana-soude', domaine: DOM, titre: 'Une soude deux fois plus concentrée',
    enonce: 'On titre une même prise d’essai d’acide par la soude. Le premier jour, avec une soude à 0,050 mol/L, on trouve V_E = 16,4 mL. Le lendemain, on utilise une soude à 0,10 mol/L.', q: 'Quel volume à l’équivalence peut-on prévoir ?', options: [
      F('environ 33 mL : il faut plus de soude', 'Une soude plus concentrée apporte plus d’ions HO⁻ par millilitre : il en faut moins.'),
      V('environ 8 mL, la moitié', 'La quantité d’acide est la même ; chaque millilitre apporte deux fois plus d’ions HO⁻.'),
      F('16,4 mL : V_E ne dépend que de l’acide titré', 'V_E dépend aussi de la concentration du titrant.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le pH à l’équivalence est divisé par deux', 'Le pH n’intervient pas dans la relation à l’équivalence.'),
      F('la réaction est deux fois plus rapide', 'La vitesse ne change pas la quantité de soude nécessaire.'),
      V('C_B × V_E reste égal à la quantité d’acide', 'Si C_B double, V_E est divisé par deux.'),
    ] } },
  { id: 'tit1-ana-eau', domaine: DOM, titre: 'De l’eau ajoutée dans l’erlenmeyer',
    enonce: 'Pour que la sonde du pH-mètre soit bien immergée, un technicien ajoute 30 mL d’eau distillée à la prise d’essai avant de titrer.', q: 'Que devient le volume à l’équivalence ?', options: [
      F('il augmente, car la solution est plus diluée', 'L’eau dilue l’acide sans changer sa quantité.'),
      F('il diminue, car l’eau neutralise une partie de l’acide', 'L’eau ne réagit pas avec la soude ajoutée.'),
      V('il ne change pas', 'La quantité d’acide à titrer est la même.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      V('V_E dépend de la quantité d’acide, pas du volume', 'À l’équivalence, n(HO⁻) versée = n(acide) initiale.'),
      F('l’eau distillée a un pH de 7 qui compense l’acide', 'Ajouter de l’eau ne consomme pas d’acide.'),
      F('le pH-mètre mesure toujours le même volume', 'Le pH-mètre mesure un pH, pas un volume.'),
    ] } },
  { id: 'tit1-ana-phE', domaine: DOM, titre: 'Le pH à l’équivalence',
    enonce: 'On titre par la soude, d’une part un acide fort, d’autre part un acide faible de même concentration.', q: 'Pour l’acide faible, comment est le pH à l’équivalence ?', options: [
      F('égal à 7, comme pour tout titrage', 'Le pH vaut 7 à l’équivalence seulement pour un acide fort titré par une base forte.'),
      V('supérieur à 7', 'À l’équivalence, la solution contient la base conjuguée A⁻, une base faible.'),
      F('inférieur à 7, car l’acide est faible', 'Tout l’acide a été consommé à l’équivalence.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('il reste de l’acide faible à l’équivalence', 'À l’équivalence, l’acide est entièrement consommé.'),
      F('la soude est en excès à l’équivalence', 'Il n’y a pas d’excès à l’équivalence : proportions stœchiométriques.'),
      V('la base A⁻ formée rend la solution basique', 'A⁻ capte un peu les protons de l’eau.'),
    ] } },
  { id: 'tit1-ana-indic', domaine: DOM, titre: 'Un indicateur mal choisi',
    enonce: 'Le pH à l’équivalence d’un titrage vaut 8,6 et le saut de pH va de 7 à 11 environ. Un élève utilise un indicateur dont la zone de virage va de 4,2 à 6,2.', q: 'Comment sera son volume à l’équivalence ?', options: [
      V('trop petit : le virage a lieu avant l’équivalence', 'La zone 4,2 à 6,2 est atteinte avant le saut de pH.'),
      F('juste, car tout indicateur change de couleur à l’équivalence', 'Un indicateur change de couleur dans sa zone de virage, pas à l’équivalence.'),
      F('trop grand : le virage a lieu après l’équivalence', 'La zone est en dessous du saut, donc avant.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('le virage dépend de la quantité d’indicateur', 'Il dépend de la zone de virage de l’indicateur.'),
      V('la zone de virage n’est pas dans le saut de pH', 'Elle doit contenir le pH à l’équivalence ou être dans le saut.'),
      F('un indicateur ne sert que pour un acide fort', 'On peut titrer un acide faible avec un indicateur bien choisi.'),
    ] } },
];

export const TIT1_VAL = [
  P({ id: 'tit1-val-ve', domaine: DOM, niveau: 1, titre: 'Un volume à l’équivalence étonnant', plausible: false,
    enonce: 'On titre 20,0 mL d’une solution d’acide méthanoïque d’environ 0,05 mol/L par une soude à 0,100 mol/L. Un élève annonce V_E = 1,0 mL.',
    reperes: [['Relation à l’équivalence', 'C_A × V_A = C_B × V_E'], ['Capacité de la burette', '25 mL']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour V_E ?', aide: 'V_E = C_A × V_A divisé par C_B.', conclusion: 'On attend environ 10 mL : 1,0 mL est dix fois trop petit.', options: [
      V('environ 10 mL', 'frac(0,05 × 20,0|0,100) = 10 mL.'),
      F('environ 1 mL', 'Ce serait le cas avec une soude dix fois plus concentrée.'),
      F('environ 40 mL', 'Il faudrait une soude à 0,025 mol/L, quatre fois moins concentrée que l’acide.'),
    ] },
    ver: 'V_E ≈ frac(0,05 × 20,0|0,100) ≈ 10 mL. La valeur 1,0 mL n’est pas plausible : virage repéré bien trop tôt, ou lecture fausse de la burette.',
    q2: 'Quelle erreur peut expliquer cette valeur ?',
    options: [
      F('la soude a été versée trop lentement', 'La vitesse d’ajout ne change pas le volume nécessaire.'),
      V('un virage repéré bien trop tôt, ou une lecture fausse', 'Par exemple un indicateur qui vire en milieu acide.'),
      F('l’acide méthanoïque est un acide faible, mal titré par la soude', 'Un acide faible se titre très bien par la soude : V_E serait voisin de 10 mL.'),
    ] }),
  P({ id: 'tit1-val-pka', domaine: DOM, niveau: 2, titre: 'Un pKa lu au mauvais endroit', plausible: false,
    enonce: 'Après le titrage d’un acide faible par la soude (V_E = 12,0 mL), un élève lit le pH à 12,0 mL, trouve 8,5 et annonce : « le pKa du couple vaut 8,5 ».',
    reperes: [['pKa usuels des acides carboxyliques', 'entre 3 et 5 environ'], ['Demi-équivalence', 'V_E divisé par 2']],
    estimation: { q: 'À quel volume faut-il lire le pH pour estimer le pKa ?', aide: 'À la demi-équivalence, il y a autant d’acide que de base conjuguée.', conclusion: 'Il faut lire à 6,0 mL ; à 12,0 mL on lit le pH à l’équivalence.', options: [
      F('à 12,0 mL, le volume à l’équivalence', 'À l’équivalence, il ne reste plus d’acide AH.'),
      V('à 6,0 mL, la demi-équivalence', 'Là, [AH] = [A⁻] et pH ≈ pKa.'),
      F('à 0 mL, avant tout ajout', 'Le pH initial dépend aussi de la concentration.'),
    ] },
    ver: 'Le pH à l’équivalence n’est pas le pKa : c’est à la demi-équivalence (6,0 mL) que pH ≈ pKa. La valeur 8,5 n’est pas plausible pour un acide carboxylique.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a lu le pH à V_E au lieu de V_E/2', 'À V_E/2 : [AH] = [A⁻], donc pH ≈ pKa.'),
      F('il aurait dû lire le maximum de la dérivée', 'La dérivée donne V_E, pas le pKa.'),
      F('le pKa ne peut pas se lire sur une courbe de titrage', 'On l’estime à la demi-équivalence.'),
    ] }),
  P({ id: 'tit1-val-u', domaine: DOM, niveau: 2, titre: 'L’incertitude d’une série', plausible: true,
    enonce: 'Neuf binômes titrent la même solution au pH-mètre. Le tableur donne V̄ = 14,62 mL et s = 0,06 mL. Le professeur écrit : « u(V̄) = 0,02 mL ».',
    reperes: [['Incertitude-type de type A', 'u(V̄) = frac(s|√n)'], ['Nombre de valeurs', 'n = 9']],
    estimation: { q: 'Que vaut frac(s|√n) ici ?', aide: '√9 = 3.', conclusion: 'frac(0,06|3) = 0,02 mL : c’est cohérent.', options: [
      F('0,06 mL', 'C’est s : il faut diviser par √n.'),
      V('0,02 mL', '0,06 divisé par 3.'),
      F('0,007 mL', 'C’est s divisé par n, pas par √n.'),
    ] },
    ver: 'u(V̄) = frac(0,06|√9) = 0,02 mL : la valeur est plausible. Le résultat s’écrit V̄ = 14,62 mL avec u(V̄) = 0,02 mL.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      F('une incertitude est toujours le tiers de l’écart-type', 'Le facteur 3 vient de √9 : il change avec n.'),
      F('u ne peut pas être plus petite que la graduation de la burette', 'La moyenne de plusieurs valeurs est mieux connue qu’une lecture isolée.'),
      V('u(V̄) = frac(s|√n) avec n = 9 valeurs', 'La moyenne de 9 valeurs est 3 fois mieux connue qu’une valeur seule.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const f2 = (v, d) => v.toFixed(d).replace('.', ',');
export const TIT1_SAPP = [
  // titrage d'une solution d'ammoniac de nettoyage par l'acide chlorhydrique
  {
    id: 'tit1-sapp-ammoniac', domaine: DOM, titre: 'L’ammoniac d’un produit de nettoyage', noms: ['Concentration de la solution d’ammoniac', 'Quantité d’ammoniac titrée'],
    gen: () => { let Ca, Vb, C, VE; do { Ca = tire([0.100, 0.0500]); Vb = tire([10.0, 20.0]); C = tire([0.0400, 0.0600, 0.0800]); VE = C * Vb / Ca; } while (VE > 24); return { Ca, Vb, C, VE }; },
    build: epure((p, k) => {
      const tokens = {
        Ca: tok(`${f2(p.Ca, p.Ca < 0.1 ? 4 : 3)} mol/L`, 'Concentration de l’acide chlorhydrique (titrant)', p.Ca, 'mol/L'), Vb: tok(`${f2(p.Vb, 1)} mL`, 'Volume de la prise d’essai', p.Vb, 'mL'),
        VE: tok(`${f2(p.VE, 1)} mL`, 'Volume à l’équivalence', p.VE, 'mL'), pH: tok('pH = 5,5', 'pH à l’équivalence', 5.5, ''), eau: tok('40 mL', 'Volume d’eau distillée ajouté', 40, 'mL'),
      };
      const raisons = { pH: 'Le pH à l’équivalence sert à choisir un indicateur, pas à calculer la concentration.', eau: 'L’eau ajoutée ne change pas la quantité d’ammoniac.' };
      const debut = ['On titre une prise d’essai de ', T('Vb'), ' d’une solution d’ammoniac NH₃ (diluée à partir d’un produit de nettoyage) par une solution d’acide chlorhydrique de concentration ', T('Ca'), '. On ajoute ', T('eau'), ' d’eau distillée pour immerger la sonde. Réaction support (totale) : NH₃ + H₃O⁺ → NH₄⁺ + H₂O. On trouve un volume versé à l’équivalence de ', T('VE'), ' ; le pH-mètre indique ', T('pH'), ' à l’équivalence. '];
      return k === 0
        ? { tokens, derivees: ['C_A = frac(C_B × V_E|V_A)'], texte: [...debut, 'Quelle est la concentration de la solution d’ammoniac titrée ?'], utiles: ['Ca', 'VE', 'Vb'], raisons,
          cherche: { bonne: 'La concentration en ammoniac (mol/L)', faux: ['Le pH à l’équivalence', 'La concentration de l’acide chlorhydrique', 'Le volume d’eau ajouté'] }, manque: null, solution: { txt: 'C = frac(C_B × V_E|V)', val: p.C, u: 'mol/L' } }
        : { tokens, derivees: ['n = C_B × V_E'], texte: [...debut, 'Quelle quantité d’ammoniac contenait la prise d’essai ?'], utiles: ['Ca', 'VE'], raisons: { ...raisons, Vb: 'À l’équivalence, n(NH₃) = n(H₃O⁺) versée : le volume de la prise d’essai n’est pas nécessaire.' },
          cherche: { bonne: 'La quantité d’ammoniac (mmol)', faux: ['La concentration de l’ammoniac', 'La quantité d’ions NH₄⁺ à la fin', 'Le volume à l’équivalence'] }, manque: null, solution: { txt: 'n = C_B × V_E', val: p.Ca * p.VE, u: 'mmol' } };
    }),
  },
  // comparer deux méthodes : incertitude de type A d'une série de volumes équivalents
  {
    id: 'tit1-sapp-serie', domaine: DOM, titre: 'Le contrôle d’un lot de nettoyant acide', noms: ['Incertitude-type de la moyenne', 'Concentration moyenne de l’acide'],
    gen: () => { const n = tire([8, 9, 10, 12]), s = tire([0.05, 0.08, 0.12, 0.15]), Vm = tire([11.35, 12.80, 13.45, 14.10]); return { n, s, Vm, u: s / Math.sqrt(n), C: 0.100 * Vm / 10.0 }; },
    build: epure((p, k) => {
      const tokens = {
        n: tok(`${p.n} binômes`, 'Nombre de valeurs de la série', p.n, ''), s: tok(`s = ${f2(p.s, 2)} mL`, 'Écart-type expérimental de la série', p.s, 'mL'),
        Vm: tok(`V̄ = ${f2(p.Vm, 2)} mL`, 'Volume équivalent moyen', p.Vm, 'mL'), Cb: tok('0,100 mol/L', 'Concentration de la soude', 0.1, 'mol/L'),
        Va: tok('10,0 mL', 'Volume de la prise d’essai', 10, 'mL'), lot: tok('lot n° 27', 'Numéro du lot', 27, ''),
      };
      const raisons = { lot: 'Le numéro du lot n’intervient dans aucun calcul.' };
      const debut = ['Pour contrôler le ', T('lot'), ' d’un nettoyant acide, ', T('n'), ' titrent chacun ', T('Va'), ' de solution diluée par la soude à ', T('Cb'), ', au pH-mètre. Le tableur donne ', T('Vm'), ' et ', T('s'), '. '];
      return k === 0
        ? { tokens, derivees: ['u(V̄) = frac(s|√n)'], texte: [...debut, 'Quelle est l’incertitude-type de type A sur le volume moyen ?'], utiles: ['s', 'n'], raisons: { ...raisons, Vm: 'u(V̄) se calcule à partir de s et de n seulement.', Cb: 'La concentration de la soude ne sert pas à l’incertitude sur V̄.', Va: 'Le volume de la prise d’essai ne sert pas ici.' },
          cherche: { bonne: 'L’incertitude-type u(V̄) (mL)', faux: ['L’écart-type s', 'Le volume moyen', 'La concentration de l’acide'] }, manque: null, solution: { txt: 'u(V̄) = frac(s|√n)', val: p.u, u: 'mL' } }
        : { tokens, derivees: ['C_A = frac(C_B × V̄|V_A)'], texte: [...debut, 'Quelle est la concentration de l’acide dans la solution diluée (réaction 1 pour 1) ?'], utiles: ['Cb', 'Vm', 'Va'], raisons: { ...raisons, s: 'L’écart-type sert à l’incertitude, pas à la valeur de la concentration.', n: 'Le nombre de binômes ne change pas la valeur moyenne.' },
          cherche: { bonne: 'La concentration de l’acide (mol/L)', faux: ['L’incertitude-type', 'La concentration de la soude', 'Le volume moyen'] }, manque: null, solution: { txt: 'C_A = frac(C_B × V̄|V_A)', val: p.C, u: 'mol/L' } };
    }),
  },
];
