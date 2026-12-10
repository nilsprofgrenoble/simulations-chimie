// Exercices ANA, VAL et S'APP de la simulation 328 « Corde vibrante : modes propres » (terminale STL, SPCL, Ondes, séquence 5). Préfixe : cvb-.
// Capacités visées (jamais affichées) : interpréter les modes propres avec le modèle des ondes stationnaires ; établir et exploiter la relation entre la longueur
// d’une corde et la fréquence de ses modes propres ; expliquer le principe des instruments à cordes ; caractériser un son par sa hauteur et son timbre.
// La relation v = √(T/μ) n’est jamais demandée : la célérité est toujours donnée ou seulement comparée qualitativement.
const DOM = 'Corde vibrante';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CVB_ANA = [
  { id: 'cvb-ana-lambda', schema: { type: 'cvbCorde', n: 3 }, domaine: DOM, titre: 'Du fondamental au mode à trois fuseaux',
    enonce: 'Une corde de longueur L est fixée à ses deux extrémités. Elle vibre d’abord sur son mode fondamental (un seul fuseau). On augmente la fréquence de l’excitation jusqu’à obtenir le mode à trois fuseaux.', q: 'Comment la longueur d’onde λ a-t-elle varié ?', options: [
      F('elle est divisée par 2', 'Le nombre de fuseaux est multiplié par 3 : λ est divisée par 3, pas par 2.'),
      V('elle est divisée par 3 : de 2L à frac(2L|3)', 'Un fuseau est une demi-longueur d’onde : λ = frac(2L|n), donc λ est divisée par 3 quand n passe de 1 à 3.'),
      F('elle ne change pas, car la longueur L de la corde est la même', 'La corde est la même, mais le nombre de fuseaux sur cette longueur change : λ change aussi.'),
      F('elle est multipliée par 3', 'Plus il y a de fuseaux, plus ils sont courts : λ diminue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('λ ne dépend que de la corde, donc de L, qui n’a pas changé entre les deux modes', 'λ dépend de L et du nombre de fuseaux : λ = frac(2L|n).'),
      V('un fuseau est une demi-longueur d’onde : n fuseaux sur L donnent λ = frac(2L|n)', 'Avec n = 3 au lieu de n = 1, λ est trois fois plus petite.'),
      F('en excitant plus fort, on augmente λ de façon proportionnelle à l’énergie', 'Exciter plus fort change l’amplitude, pas la longueur d’onde ; ici on a augmenté la fréquence, ce qui diminue λ.'),
    ] } },
  { id: 'cvb-ana-fine', schema: { type: 'cvbCorde', n: 1 }, domaine: DOM, titre: 'Quelle corde donne le son le plus aigu ?',
    enonce: 'Deux cordes de même longueur sont tendues avec la même tension : l’une est fine, l’autre plus grosse (de masse linéique plus grande). La célérité des ondes est plus grande sur la corde fine (relation donnée, non exigible).', q: 'Laquelle donne le mode fondamental le plus aigu ?', options: [
      F('la corde grosse, car elle a davantage de matière', 'La fréquence du fondamental augmente avec la célérité : la corde grosse a une célérité plus petite, donc un son plus grave.'),
      F('aucune : les deux cordes ont le même fondamental car L est la même', 'f₁ dépend aussi de la célérité v, qui diffère d’une corde à l’autre.'),
      V('la corde fine', 'f₁ = frac(v|2L) : à longueur égale, la corde où v est la plus grande (la corde fine) a le fondamental le plus aigu.'),
      F('les deux ont le même fondamental, seul le timbre change', 'Le fondamental change : c’est lui qui donne la hauteur du son.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la longueur d’onde du fondamental est 2L pour les deux cordes, donc la fréquence est la même', 'λ₁ = 2L est la même, mais f₁ = frac(v|λ₁) dépend aussi de la célérité, qui diffère.'),
      V('λ₁ = 2L est la même pour les deux cordes et f₁ = frac(v|2L) augmente avec la célérité v', 'La corde fine a la plus grande célérité, donc le fondamental le plus élevé.'),
      F('une corde plus lourde vibre plus vite, donc son son est plus aigu', 'Une corde plus lourde est plus difficile à mettre en mouvement : la célérité, donc la fréquence, diminue.'),
    ] } },
];

export const CVB_VAL = [
  P({ id: 'cvb-val-harmonique', schema: { type: 'cvbCorde', n: 3 }, domaine: DOM, niveau: 2, titre: 'Fréquence du mode à trois fuseaux', plausible: true,
    enonce: 'Une élève mesure la fréquence du mode fondamental d’une corde fixée à ses deux extrémités : f₁ = 120 Hz. Elle prévoit pour le mode à trois fuseaux : « chaque fuseau est plus court, donc la fréquence est triplée : f₃ = 360 Hz ».',
    reperes: [['Diapason', 'la₃ = 440 Hz'], ['Voix d’homme', 'note grave vers 100 Hz']],
    estimation: { q: 'Par rapport au fondamental, le mode à trois fuseaux est plus grave ou plus aigu. Quelle fréquence attend-on ?', aide: 'Plus il y a de fuseaux, plus la longueur d’onde est petite. À célérité fixée, que devient la fréquence ?', conclusion: 'Le mode à trois fuseaux est plus aigu, de l’ordre de 360 Hz : la prévision de l’élève est plausible.', options: [
      F('plus grave, de l’ordre de 40 Hz', 'Plus de fuseaux donnent une longueur d’onde plus courte, donc une fréquence plus grande.'),
      V('plus aigu, de l’ordre de 360 Hz', 'Trois fuseaux, c’est une longueur d’onde trois fois plus petite : la fréquence est trois fois plus grande.'),
      F('la même fréquence, 120 Hz', 'La fréquence change avec le nombre de fuseaux : λ n’est plus la même.'),
    ] },
    ver: 'Les fréquences des modes propres sont f_n = n × f₁ : f₃ = 3 × 120 Hz = 360 Hz. Plus il y a de fuseaux, plus la longueur d’onde est petite et plus la fréquence est grande.',
    q2: 'Pourquoi ce résultat est-il cohérent ?',
    options: [
      F('les fréquences des modes s’ajoutent : f₃ = f₁ + 3', 'Les fréquences ne s’ajoutent pas : f_n est un multiple de f₁, pas f₁ plus n.'),
      F('la fréquence diminue quand la longueur d’onde diminue', 'À célérité fixée, f = frac(v|λ) : une longueur d’onde plus petite donne une fréquence plus grande.'),
      V('λ est divisée par 3 : f est multipliée par 3', 'f_n = n × f₁ : le mode à trois fuseaux a une fréquence triple de celle du fondamental.'),
    ] }),
  P({ id: 'cvb-val-doigt', schema: { type: 'cvbCorde', n: 1, doigt: true }, domaine: DOM, niveau: 2, titre: 'Un doigt au milieu de la corde', plausible: false,
    enonce: 'Un élève joue un son de fréquence fondamentale 220 Hz sur une corde de guitare à vide. Il appuie ensuite son doigt au milieu de la corde, sans changer la tension, et affirme : « la partie qui vibre est deux fois plus courte, donc le fondamental passe à 110 Hz ».',
    reperes: [['Une octave plus haut', 'une note dont la fréquence est le double'], ['Diapason', 'la₃ = 440 Hz']],
    estimation: { q: 'Quelle fréquence du fondamental attend-on avec la corde raccourcie de moitié ?', aide: 'Un instrument à cordes joue plus aigu quand on raccourcit la corde avec le doigt. Dans quel rapport ?', conclusion: 'Corde deux fois plus courte : le son est plus aigu, de l’ordre de 440 Hz (une octave plus haut). La valeur annoncée, 110 Hz, n’est pas plausible.', options: [
      F('de l’ordre de 110 Hz', 'Une corde plus courte donne un son plus aigu, pas plus grave.'),
      F('220 Hz, inchangée, car la tension est la même', 'La tension est la même, mais la longueur qui vibre a changé : f₁ change.'),
      V('de l’ordre de 440 Hz', 'f₁ = frac(v|2L) : L divisée par 2, donc f₁ multipliée par 2.'),
    ] },
    ver: 'f₁ = frac(v|2L) est inversement proportionnelle à la longueur L. Si L est divisée par 2, f₁ est multipliée par 2 : elle passe à 440 Hz, une octave plus haut.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a oublié que f₁ varie en sens inverse de la longueur', 'Corde deux fois plus courte : fondamental deux fois plus élevé, 440 Hz.'),
      F('il aurait dû tenir compte de la tension, qui change quand on appuie', 'L’énoncé dit que la tension ne change pas : l’erreur est ailleurs.'),
      F('il pense que la fréquence d’une corde ne dépend pas de sa longueur', 'Il en tient bien compte, mais dans le mauvais sens.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const CVB_SAPP = [
  {
    id: 'cvb-sapp-fondamental', masquees: [0, 1], schema: () => ({ type: 'cvbCorde', n: 1 }), domaine: DOM, titre: 'Fondamental et modes d’une corde', noms: ['Fréquence du fondamental', 'Fréquence d’un mode propre'],
    gen: () => { for (;;) { const T = tire([60, 90, 120, 160]), mu = tire([0.8, 1.0, 1.5, 2.5, 4.0]), v = Math.round(Math.sqrt(T / (mu * 1e-3))); if (v >= 150 && v <= 450) return { L: tire([0.4, 0.5, 0.6, 0.8]), v, T, mu, n: tire([2, 3, 4]) }; } },
    build: epure((p, q) => {
      const tokens = {
        L: tok(`${nf(p.L, 2)} m`, 'Longueur de la corde', p.L, 'm'), v: tok(`${p.v} m/s`, 'Célérité des ondes sur la corde', p.v, 'm/s'), T: tok(`${p.T} N`, 'Tension de la corde', p.T, 'N'), n: tok(`${p.n}`, 'Nombre de fuseaux', p.n, ''),
        mu: tok(`${nf(p.mu, 1)} g/m`, 'Masse linéique de la corde', p.mu, 'g/m'),
      };
      const raisons = { T: 'La tension ne sert pas : la célérité est donnée.', mu: 'La masse linéique ne sert pas : la célérité est donnée.' };
      const debut = ['Une corde de longueur ', T('L'), ', de masse linéique ', T('mu'), ', est fixée à ses deux extrémités et tendue avec ', T('T'), '. La célérité des ondes sur cette corde est ', T('v'), '. '];
      const f1 = p.v / (2 * p.L);
      return q === 0
        ? { tokens, derivees: ['f₁ = frac(v|2L)'], texte: [...debut, 'Quelle est la fréquence f₁ du mode fondamental ?'], utiles: ['L', 'v'],
          raisons, cherche: { bonne: 'La fréquence du mode fondamental', faux: ['La longueur d’onde du fondamental', 'La tension de la corde', 'Le nombre de fuseaux'] }, manque: null, solution: { txt: 'frac(v|2 × L)', val: f1, u: 'Hz' } }
        : { tokens, derivees: ['f₁ = frac(v|2L)', 'fₙ = n × f₁'], texte: [...debut, 'La corde vibre sur le mode à ', T('n'), ' fuseaux. Quelle est la fréquence de ce mode ?'], utiles: ['L', 'v', 'n'],
          raisons, cherche: { bonne: 'La fréquence du mode à n fuseaux', faux: ['La fréquence du fondamental', 'La longueur d’onde de ce mode', 'La tension de la corde'] }, manque: null, solution: { txt: 'n × frac(v|2 × L)', val: p.n * f1, u: 'Hz' } };
    }),
  },
  {
    id: 'cvb-sapp-longueur', masquees: [0, 1], schema: () => ({ type: 'cvbCorde', n: 1, doigt: true }), domaine: DOM, titre: 'Longueur de corde pour une note donnée', noms: ['Longueur de la corde', 'Longueur d’onde du fondamental'],
    gen: () => { for (;;) { const T = tire([60, 90, 120, 160]), mu = tire([0.8, 1.0, 1.5, 2.5, 4.0]), v = Math.round(Math.sqrt(T / (mu * 1e-3))); if (v >= 150 && v <= 450) return { f: tire([250, 300, 400, 500]), v, mu, T }; } },
    build: epure((p, q) => {
      const tokens = {
        f: tok(`${p.f} Hz`, 'Fréquence du fondamental voulue', p.f, 'Hz'), v: tok(`${p.v} m/s`, 'Célérité des ondes sur la corde', p.v, 'm/s'), mu: tok(`${nf(p.mu, 1)} g/m`, 'Masse linéique', p.mu, 'g/m'), T: tok(`${p.T} N`, 'Tension de la corde', p.T, 'N'),
      };
      const raisons = { mu: 'La masse linéique ne sert pas : la célérité est donnée.', T: 'La tension ne sert pas : la célérité est donnée.' };
      const debut = ['Une corde, de masse linéique ', T('mu'), ' et tendue à ', T('T'), ', est le siège d’ondes de célérité ', T('v'), '. On veut qu’elle émette un mode fondamental de fréquence ', T('f'), '. '];
      return q === 0
        ? { tokens, derivees: ['L = frac(v|2 × f₁)'], texte: [...debut, 'Quelle longueur de corde faut-il (distance entre les deux extrémités fixes) ?'], utiles: ['v', 'f'],
          raisons, cherche: { bonne: 'La longueur de corde', faux: ['La longueur d’onde du fondamental', 'La tension de la corde', 'La période du fondamental'] }, manque: null, solution: { txt: 'frac(v|2 × f₁)', val: p.v / (2 * p.f), u: 'm' } }
        : { tokens, derivees: ['λ₁ = frac(v|f₁)'], texte: [...debut, 'Quelle est la longueur d’onde de ce mode fondamental ?'], utiles: ['v', 'f'],
          raisons, cherche: { bonne: 'La longueur d’onde du fondamental', faux: ['La longueur de la corde', 'La masse linéique', 'La fréquence du mode à deux fuseaux'] }, manque: null, solution: { txt: 'frac(v|f₁)', val: p.v / p.f, u: 'm' } };
    }),
  },
];
void T;
