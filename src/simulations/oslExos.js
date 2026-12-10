// Exercices ANA, VAL et S'APP de la simulation 321 « Oscillations libres : période, amortissement et régimes » (terminale STL, SPCL, Ondes, séquence 1). Préfixe : osl-.
// Capacités visées (jamais affichées) : identifier la grandeur vibratoire ; caractériser les oscillations libres (pseudopériodiques, critiques, apériodiques) ; période, fréquence, amplitude, pseudopériode, temps caractéristique d'amortissement.
const DOM = 'Oscillations libres';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OSL_ANA = [
  { id: 'osl-ana-frequence', schema: { type: 'oscPiston' }, domaine: DOM, titre: 'Un piston qui va plus vite',
    enonce: 'Un piston de petit moteur effectue 3 000 allers-retours par minute. Le moteur accélère : le piston effectue ensuite deux fois plus d’allers-retours par minute, soit 6 000.', q: 'Comment a évolué la période du mouvement du piston ?', options: [
      F('elle a doublé', 'Un mouvement deux fois plus rapide a une période plus courte, pas plus longue.'),
      V('elle a été divisée par 2', 'La période est la durée d’un aller-retour : avec deux fois plus d’allers-retours par minute, chacun dure deux fois moins longtemps.'),
      F('elle n’a pas changé, car c’est la fréquence qui change', 'La période est l’inverse de la fréquence : si la fréquence change, la période change aussi.'),
      F('elle a été divisée par 4', 'La période est inversement proportionnelle à la fréquence (et non à son carré) : le facteur est 2.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la période et la fréquence varient dans le même sens, donc T est aussi doublée', 'La période est l’inverse de la fréquence : elles varient en sens contraire.'),
      F('la période dépend de l’amplitude du mouvement, qui n’a pas changé ici', 'La période est la durée d’une oscillation : elle se déduit de la fréquence, pas de l’amplitude.'),
      V('la période est l’inverse de la fréquence : f est doublée, donc T est divisée par 2', 'T = frac(1|f) : à 50 Hz correspond 0,020 s, à 100 Hz 0,010 s.'),
    ] } },
  { id: 'osl-ana-resistance', schema: { type: 'oscRLC' }, domaine: DOM, titre: 'Résistance plus grande dans un circuit RLC',
    enonce: 'Un circuit RLC série est en régime pseudopériodique. On remplace sa résistance par une résistance plus grande, sans toucher à la bobine ni au condensateur, et le circuit reste pseudopériodique.', q: 'Que devient le temps caractéristique d’amortissement τ ?', options: [
      F('il augmente : les oscillations durent plus longtemps', 'Une résistance plus grande amortit davantage : les oscillations s’éteignent plus vite, donc τ diminue.'),
      F('il ne change pas, la résistance n’intervenant pas dans l’amortissement', 'La résistance est la cause de l’amortissement (énergie dissipée par effet Joule) : elle change τ.'),
      V('il diminue : l’amplitude décroît plus vite qu’avant', 'Plus la résistance est grande, plus l’amortissement est fort, donc plus τ est petit.'),
      F('il devient infini : le régime devient périodique', 'Un régime périodique correspond à une résistance nulle, pas à une résistance plus grande.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une résistance plus grande limite le courant : le circuit garde mieux son énergie et les oscillations durent plus longtemps', 'Une résistance plus grande dissipe plus d’énergie par effet Joule : le circuit perd plus vite son énergie.'),
      V('la résistance dissipe de l’énergie par effet Joule : plus elle est grande, plus l’énergie est perdue vite', 'L’amplitude diminue plus vite : τ est plus petit.'),
      F('la résistance ne joue que sur la fréquence des oscillations, pas sur leur durée', 'La résistance agit surtout sur l’amortissement, c’est-à-dire sur la durée des oscillations.'),
    ] } },
];

export const OSL_VAL = [
  P({ id: 'osl-val-pseudoperiode', schema: { type: 'oscRessort', amort: true }, domaine: DOM, niveau: 2, titre: 'Pseudopériode et période propre', plausible: true,
    enonce: 'Un oscillateur très faiblement amorti a une période propre T₀ = 0,50 s. Sur l’enregistrement de ses oscillations, un élève mesure une pseudopériode T = 0,51 s et dit : « c’est cohérent ».',
    reperes: [['Pseudopériode', 'durée entre deux maxima successifs de l’enregistrement'], ['Période propre', 'période des oscillations sans amortissement']],
    estimation: { q: 'Pour un amortissement très faible, quelle pseudopériode attend-on à peu près ?', aide: 'Un amortissement très faible modifie peu le mouvement : comparez la pseudopériode et la période propre.', conclusion: 'Avec un amortissement très faible, la pseudopériode est très voisine de la période propre : 0,51 s est plausible.', options: [
      F('environ 1,0 s, le double de T₀', 'Un facteur 2 supposerait un amortissement très fort.'),
      F('environ 0,25 s, plus courte que la période propre T₀', 'L’amortissement ne raccourcit pas la période : la pseudopériode est un peu plus grande que T₀.'),
      V('très voisine de 0,50 s, un peu supérieure', 'Avec un amortissement faible, les deux durées sont presque égales.'),
    ] },
    ver: 'Quand l’amortissement est faible, la pseudopériode est très voisine de la période propre (légèrement supérieure) : 0,51 s pour 0,50 s est cohérent.',
    q2: 'Pourquoi ce résultat est-il cohérent ?',
    options: [
      F('la pseudopériode est toujours exactement égale à la période propre', 'Elle est un peu supérieure à T₀ : l’égalité n’est exacte que sans amortissement.'),
      V('un amortissement faible change très peu la durée', 'La pseudopériode est légèrement supérieure à T₀, ici de 2 %.'),
      F('l’amortissement raccourcit la pseudopériode par rapport à T₀', 'L’amortissement allonge légèrement la pseudopériode : il ne la raccourcit pas.'),
    ] }),
  P({ id: 'osl-val-critique', schema: { type: 'oscRessort', amort: true }, domaine: DOM, niveau: 2, titre: 'Le régime critique oscille-t-il ?', plausible: false,
    enonce: 'Une élève écrit : « en régime critique, le système passe environ 5 fois par sa position d’équilibre avant de s’arrêter ».',
    reperes: [['Régime pseudopériodique', 'plusieurs passages par l’équilibre, amplitude décroissante'], ['Régime apériodique', 'retour lent à l’équilibre, sans aucun passage au-delà']],
    estimation: { q: 'Le régime critique se situe entre ces deux régimes. Combien de passages par l’équilibre attend-on ?', aide: 'Le régime critique est la limite entre le régime qui oscille et celui qui n’oscille pas.', conclusion: 'En régime critique, il n’y a aucune oscillation : le système ne dépasse pas l’équilibre. Cinq passages ne sont pas plausibles.', options: [
      F('environ 5, comme en régime pseudopériodique', 'Les passages répétés par l’équilibre définissent le régime pseudopériodique, pas le régime critique.'),
      V('aucun passage au-delà de l’équilibre : le retour est sans oscillation', 'Le régime critique est le plus court retour à l’équilibre sans oscillation.'),
      F('un nombre infini, car l’amortissement est parfait', 'Un nombre infini de passages correspondrait à un amortissement nul.'),
    ] },
    ver: 'En régime critique, il n’y a aucune oscillation : le système revient à l’équilibre le plus vite possible sans le dépasser. Ce sont les oscillations qui définissent le régime pseudopériodique.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('le régime critique oscille, mais avec une amplitude constante', 'Une amplitude constante serait un régime périodique, sans amortissement.'),
      F('le régime critique n’existe que pour les circuits électriques', 'Le régime critique existe aussi pour les oscillateurs mécaniques.'),
      V('le régime critique ne présente aucune oscillation', 'Le système revient à l’équilibre sans le dépasser : les oscillations sont propres au régime pseudopériodique.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const OSL_SAPP = [
  {
    id: 'osl-sapp-periode', masquees: [0, 1], schema: () => ({ type: 'oscRessort', courbe: 'mesure' }), domaine: DOM, titre: 'Période et fréquence d’un oscillateur à partir d’une mesure de durée', noms: ['Période', 'Fréquence'],
    gen: () => { const N = tire([8, 10, 12, 15, 20, 25]), dt = tire([6, 7.5, 9, 12, 15, 18, 24]); return { N, dt: N === dt ? dt + 3 : dt, m: tire([0.2, 0.5, 1]) }; },
    build: epure((p, q) => {
      const tokens = {
        N: tok(`${p.N} oscillations`, 'Nombre d’oscillations comptées', p.N, ''), dt: tok(`${nf(p.dt)} s`, 'Durée de la mesure', p.dt, 's'), m: tok(`${nf(p.m)} kg`, 'Masse de l’oscillateur', p.m, 'kg'), temp: tok('20 °C', 'Température de la salle', 20, '°C'),
      };
      const raisons = { m: 'La masse n’est pas nécessaire : la période se déduit directement de la mesure de durée.', temp: 'La température de la salle n’intervient pas dans le calcul d’une période mesurée.' };
      const debut = ['Un oscillateur de masse ', T('m'), ' est étudié dans une salle à ', T('temp'), '. On compte ', T('N'), ' en ', T('dt'), '. '];
      return q === 0
        ? { tokens, derivees: ['période = frac(durée|nombre d’oscillations)'], texte: [...debut, 'Quelle est la période de ses oscillations ?'], utiles: ['N', 'dt'],
          raisons, cherche: { bonne: 'La période des oscillations', faux: ['La fréquence des oscillations', 'L’amplitude des oscillations', 'La masse de l’oscillateur'] }, manque: null, solution: { txt: 'frac(durée|nombre d’oscillations)', val: p.dt / p.N, u: 's' } }
        : { tokens, derivees: ['fréquence = frac(nombre d’oscillations|durée)'], texte: [...debut, 'Quelle est la fréquence de ses oscillations ?'], utiles: ['N', 'dt'],
          raisons, cherche: { bonne: 'La fréquence des oscillations', faux: ['La période des oscillations', 'L’amplitude des oscillations', 'La masse de l’oscillateur'] }, manque: null, solution: { txt: 'frac(nombre d’oscillations|durée)', val: p.N / p.dt, u: 'Hz' } };
    }),
  },
  {
    id: 'osl-sapp-tau', schema: () => ({ type: 'oscRessort', amort: true, courbe: 'amortie' }), domaine: DOM, titre: 'Amplitude d’un oscillateur amorti à un instant donné', noms: ['Amplitude à l’instant τ', 'Amplitude à l’instant 2τ'],
    gen: () => ({ A0: tire([6, 8, 10, 12]), tau: tire([1.5, 2, 2.5, 3]), f: tire([0.8, 1.25, 2]) }),
    build: epure((p, q) => {
      const tokens = {
        A0: tok(`${nf(p.A0)} cm`, 'Amplitude initiale', p.A0, 'cm'), tau: tok(`${nf(p.tau)} s`, 'Temps caractéristique d’amortissement', p.tau, 's'), f: tok(`${nf(p.f, 2)} Hz`, 'Fréquence propre', p.f, 'Hz'), e: tok('e ≈ 2,72', 'Nombre e', 2.72, ''),
      };
      const raisons = { f: 'La fréquence propre ne sert pas à calculer l’amplitude à un multiple de τ.', tau: 'Ici, on exprime l’instant en nombre de τ : sa valeur en secondes ne sert pas.' };
      const debutFin = ['Un oscillateur de fréquence propre ', T('f'), ' est faiblement amorti : son amplitude décroît comme A(t) = A₀ · exp(−t/τ), avec une amplitude initiale ', T('A0'), ' et un temps caractéristique ', T('tau'), '. On donne ', T('e'), '. '];
      return q === 0
        ? { tokens, derivees: ['A(τ) = frac(A₀|e)'], texte: [...debutFin, 'Quelle est l’amplitude à l’instant t = τ ?'], utiles: ['A0', 'e'],
          raisons: { f: raisons.f, tau: raisons.tau }, cherche: { bonne: 'L’amplitude à l’instant t = τ', faux: ['L’amplitude à l’instant t = 2τ', 'L’amplitude initiale', 'La fréquence propre'] }, manque: null, solution: { txt: 'frac(A₀|e)', val: p.A0 / 2.72, u: 'cm' } }
        : { tokens, derivees: ['A(2τ) = frac(A₀|e²)'], texte: [...debutFin, 'Quelle est l’amplitude à l’instant t = 2τ ?'], utiles: ['A0', 'e'],
          raisons: { f: raisons.f, tau: raisons.tau }, cherche: { bonne: 'L’amplitude à l’instant t = 2τ', faux: ['L’amplitude à l’instant t = τ', 'L’amplitude initiale', 'La fréquence propre'] }, manque: null, solution: { txt: 'frac(A₀|e²)', val: p.A0 / (2.72 * 2.72), u: 'cm' } };
    }),
  },
];
void T;
