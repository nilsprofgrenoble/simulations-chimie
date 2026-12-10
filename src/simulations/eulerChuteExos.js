// Exercices ANA, VAL et S'APP de la simulation 271 « Chute avec frottement visqueux (2) : équation différentielle et méthode d'Euler ». Préfixe : eul-.
// Capacités visées (jamais affichées) : établir l'équation différentielle du mouvement ; en déduire v_lim et τ ; résoudre par la méthode d'Euler et discuter le pas.
const DOM = 'Équation différentielle et méthode d’Euler';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const EUL_ANA = [
  { id: 'eul-ana-poussee', domaine: DOM, titre: 'Effet de la poussée d’Archimède au départ',
    enonce: 'Un objet est lâché sans vitesse dans un fluide. Il subit son poids P, la poussée d’Archimède Π = m_f g (m_f : masse de fluide déplacé, plus petite que la masse m de l’objet) et un frottement f = k v. On compare l’accélération initiale à g.', q: 'À l’instant du lâcher, l’accélération de l’objet est :', options: [
      F('égale à g, car le frottement est nul au départ et que seul le poids agit', 'Le frottement est nul, mais la poussée d’Archimède agit déjà et diminue l’accélération.'),
      V('plus petite que g, car la poussée s’oppose au poids : a = g (1 − frac(m_f|m))', 'À t = 0, v = 0 donc f = 0 ; il reste P − Π = m g − m_f g, donc a = g (1 − frac(m_f|m)) < g.'),
      F('plus grande que g, car la poussée s’ajoute au poids de l’objet qui tombe', 'La poussée est dirigée vers le haut : elle retranche, elle n’ajoute pas.'),
      F('nulle, car la poussée équilibre le poids dès le départ de l’objet', 'Π = m_f g est plus petite que P = m g : le poids l’emporte et l’objet accélère.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le fluide freine l’objet dès qu’il y entre, comme tout frottement de contact', 'Le frottement k v est nul à t = 0 : c’est la poussée, indépendante de la vitesse, qui agit déjà.'),
      V('à t = 0 seuls comptent le poids et la poussée, qui retire une part du poids', 'ΣF = m g − m_f g = m a, donc a = g (1 − frac(m_f|m)).'),
      F('la poussée d’Archimède n’existe que quand l’objet est en mouvement dans le fluide', 'La poussée dépend de la masse de fluide déplacé, pas de la vitesse : elle agit dès l’immersion.'),
    ] } },
  { id: 'eul-ana-vlim', domaine: DOM, titre: 'Vitesse limite avec poussée d’Archimède',
    enonce: 'Dans un fluide donné (k fixé), un même objet de masse m déplace une masse de fluide m_f. En régime permanent, la vitesse est constante. On compare la vitesse limite réelle à celle que l’on calculerait en oubliant la poussée.', q: 'Par rapport au calcul qui oublie la poussée frac(m g|k), la vitesse limite réelle est :', options: [
      F('la même, car la poussée ne dépend pas de la vitesse', 'La poussée intervient dans le bilan des forces et fait diminuer le poids « apparent ».'),
      F('plus grande, car la poussée aide l’objet à descendre', 'La poussée est vers le haut : elle s’oppose à la descente.'),
      F('plus petite, mais seulement dans le régime transitoire', 'En régime permanent aussi : v_lim = frac((m − m_f) g|k).'),
      V('plus petite : v_lim = frac((m − m_f) g|k)', 'En régime permanent, P − Π − f = 0, soit k v_lim = (m − m_f) g : la poussée diminue v_lim.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le frottement doit seulement équilibrer le poids diminué de la poussée', 'k v_lim = P − Π : une force à équilibrer plus petite donne une vitesse limite plus petite.'),
      F('la poussée augmente avec la vitesse et finit par ralentir l’objet', 'La poussée d’Archimède ne dépend pas de la vitesse : elle est constante.'),
      F('la poussée s’ajoute au frottement, donc il faut moins de vitesse pour équilibrer le poids', 'La poussée diminue la force à équilibrer ; son effet est le même que celui d’un poids plus petit, mais elle ne « s’ajoute » pas à f = k v.'),
    ] } },
  { id: 'eul-ana-euler', domaine: DOM, titre: 'Un pas de la méthode d’Euler',
    enonce: 'On calcule la vitesse d’un objet qui chute avec frottement par la méthode d’Euler, avec un pas Δt = 0,10 s. À la date t_i, la vitesse vaut 2,0 m/s et l’accélération calculée vaut 3,0 m/s².', q: 'Que vaut la vitesse estimée à la date t_i + Δt ?', options: [
      F('0,30 m/s : l’accélération multipliée par le pas', 'On a calculé un accroissement de vitesse : il faut ajouter la vitesse déjà acquise.'),
      F('5,0 m/s : la vitesse plus l’accélération', 'L’accélération est en m/s² : on la multiplie par le pas Δt avant de l’ajouter à la vitesse.'),
      V('2,3 m/s : 2,0 + 3,0 × 0,10', 'Euler : v(i+1) = v_i + a_i × Δt, en supposant a_i constante pendant le pas.'),
      F('2,2 m/s : 2,0 + 2,0 × 0,10', 'On multiplie l’accélération (en m/s²) par Δt, pas la vitesse.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’accélération donne directement la vitesse à la date suivante, quel que soit le pas', 'L’accélération est la variation de vitesse par seconde : elle donne un accroissement de vitesse, à ajouter à la vitesse actuelle.'),
      V('on suppose l’accélération constante pendant le pas : v augmente de a_i × Δt', 'Sur un pas court, Δv ≈ a_i × Δt, à ajouter à la vitesse v_i.'),
      F('on garde l’accélération initiale a_0 pour tous les pas de la simulation', 'L’accélération change avec la vitesse : on la recalcule à chaque pas à partir de la vitesse du moment.'),
    ] } },
  { id: 'eul-ana-pas', domaine: DOM, titre: 'Le choix du pas',
    enonce: 'Pour une chute de constante de temps τ, on applique la méthode d’Euler avec un pas Δt = frac(τ|2). On refait le calcul avec un pas dix fois plus petit, Δt = frac(τ|20), et on compare chaque suite à la solution exacte.', q: 'Que prévoit-on pour l’écart avec la solution exacte, quand le pas est dix fois plus petit ?', options: [
      F('il augmente, car il y a davantage de calculs et donc davantage d’erreurs cumulées', 'Chaque pas est une meilleure approximation quand Δt est petit : l’écart total diminue malgré le plus grand nombre de pas.'),
      F('il disparaît complètement, car l’équation est simple et le pas très petit', 'Euler est une approximation : l’écart diminue avec Δt mais ne disparaît pas.'),
      V('il diminue : la suite se rapproche de la solution exacte, au prix de plus de calculs', 'Plus Δt est petit devant τ, meilleure est l’approximation « a constante pendant un pas ».'),
      F('il ne change pas : les deux suites partent de la même vitesse nulle à t = 0', 'Elles partent du même point mais s’écartent ensuite de façon différente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la méthode donne le résultat exact dès que le pas est assez petit, quelle que soit l’équation', 'L’approximation s’améliore sans devenir exacte : l’écart n’est nul que pour un pas nul.'),
      V('l’accélération varie pendant un pas : plus le pas est court, moins elle change et plus l’hypothèse est juste', 'Euler suppose a constante sur chaque pas : c’est d’autant moins faux que Δt est petit devant τ.'),
      F('plus de pas veut dire plus de mesures, donc un résultat plus précis, par simple accumulation', 'Il ne s’agit pas de mesures mais de calcul : c’est la durée courte de chaque pas qui améliore l’approximation.'),
    ] } },
];

export const EUL_VAL = [
  P({ id: 'eul-val-a0', domaine: DOM, niveau: 1, titre: 'Accélération au départ avec poussée', plausible: false,
    enonce: 'Un objet de masse 2,0 kg est lâché sans vitesse dans un fluide. Il déplace une masse de fluide m_f = 0,50 kg ; le frottement vaut f = k v avec k = 4,0 kg/s (g = 9,8 N/kg). Un élève écrit : « À t = 0, f = 0 donc l’accélération vaut g = 9,8 m/s². »',
    reperes: [['Un objet qui flotte dans l’eau', 'sa poussée équilibre son poids']],
    estimation: { q: 'À t = 0 le frottement est nul. L’objet pèse environ 20 N, et le fluide déplacé pèse environ 5 N. Quelle force reste-t-il pour accélérer l’objet, et l’accélération sera-t-elle égale à g ?', aide: 'La poussée d’Archimède est dirigée vers le haut : elle retire de la force vers le bas.', conclusion: 'Il reste environ 15 N vers le bas, soit environ les trois quarts du poids : l’accélération est inférieure à g, environ 7,4 m/s². L’affirmation « a = g » n’est pas plausible.', options: [
      F('environ 20 N : l’accélération vaut g, puisque le frottement est nul', 'Le frottement est nul, mais la poussée agit déjà : le poids n’est plus la seule force.'),
      V('environ 15 N : l’accélération est plus petite que g', 'Poids 20 N moins poussée 5 N : 15 N pour 2 kg, soit environ 7 m/s².'),
      F('environ 25 N : l’accélération est plus grande que g', 'La poussée est dirigée vers le haut : elle diminue la force vers le bas, elle ne s’y ajoute pas.'),
    ] },
    ver: 'À t = 0 le frottement est nul, mais la poussée Π = m_f g agit : A = g (1 − frac(m_f|m)) = 9,8 × (1 − 0,25) = 7,4 m/s².',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il oublie le frottement, qui n’est pas nul à t = 0 dès que l’objet est lâché', 'À t = 0, v = 0 donc f = k v = 0 : ce point est correct.'),
      V('il oublie la poussée d’Archimède : A = g (1 − frac(m_f|m)) ≈ 7,4 m/s²', 'Le frottement est nul à t = 0, mais la poussée retranche m_f g au poids.'),
      F('il doit ajouter la poussée au poids : A = g (1 + frac(m_f|m))', 'La poussée est dirigée vers le haut : elle diminue l’accélération.'),
    ] }),
  P({ id: 'eul-val-euler', domaine: DOM, niveau: 2, titre: 'Deux pas de la méthode d’Euler', plausible: false,
    enonce: 'Un objet de masse 2,0 kg est lâché sans vitesse dans un fluide (m_f = 0,40 kg, k = 4,0 kg/s, g = 9,8 N/kg). Un élève calcule : « A = 9,8 × (1 − frac(0,40|2,0)) = 7,84 m/s². Avec Δt = 0,20 s : v₁ = 0 + 7,84 × 0,20 = 1,57 m/s. Puis a₁ = 7,84 m/s² (même accélération), donc v₂ = 1,57 + 7,84 × 0,20 = 3,14 m/s. »',
    reperes: [['Constante de temps du fluide', 'τ = frac(m|k) = 0,50 s'], ['Un piéton qui marche', 'environ 1,5 m/s']],
    estimation: { q: 'Au premier pas, la vitesse passe de 0 à 1,57 m/s. Au second pas, le frottement k v n’est plus nul. L’accroissement de vitesse du second pas est-il plus grand, égal ou plus petit que celui du premier ?', aide: 'Quand la vitesse augmente, le frottement k v augmente : il retire une part de plus en plus grande de la force qui accélère l’objet.', conclusion: 'Le frottement n’est plus nul : l’accélération diminue, donc le deuxième accroissement de vitesse est plus petit que 1,57 m/s. Dans le calcul de l’élève, il est égal au premier : l’affirmation n’est pas plausible.', options: [
      F('plus grand : l’objet va déjà plus vite, donc il accélère davantage', 'Une vitesse plus grande ne donne pas une accélération plus grande : elle fait augmenter le frottement, qui s’oppose à l’accélération.'),
      F('égal : l’accélération vaut A à chaque pas', 'L’accélération A est celle du départ, quand le frottement est nul : elle ne reste pas constante.'),
      V('plus petit : le frottement k v est devenu non nul et retire de la force', 'a = A − frac(v|τ) diminue quand v augmente : l’objet accélère de moins en moins.'),
    ] },
    ver: 'À la date Δt, v₁ = 1,57 m/s ; le frottement k v₁ n’est plus nul. Avec τ = frac(m|k) = 0,50 s, a₁ = A − frac(v₁|τ) = 7,84 − 3,14 = 4,70 m/s², donc v₂ = 1,57 + 4,70 × 0,20 ≈ 2,5 m/s (et non 3,14 m/s).',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû diviser le pas Δt par deux dès le deuxième pas, quel que soit le frottement', 'Le pas reste constant dans la méthode d’Euler ; l’erreur est ailleurs.'),
      V('il a gardé l’accélération du départ au deuxième pas, sans le frottement apparu', 'À chaque pas on recalcule a = A − frac(v|τ) à partir de la vitesse du moment.'),
      F('il a oublié la poussée d’Archimède dans le calcul de A au deuxième pas', 'A = g (1 − frac(m_f|m)) tient bien compte de la poussée : l’erreur porte sur le deuxième pas.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const G = 9.8, fr = x => String(x).replace('.', ',');
// Petit objet (masse volumique de 2,5 à 8 fois celle du fluide) dans une cuve assez profonde pour que le régime permanent y soit atteint (4 v τ de chute).
const gen = () => { let p, vl, tau; do { p = { m: tire([0.10, 0.20, 0.25, 0.40]), mf: tire([0.02, 0.04, 0.05, 0.08]), k: tire([1, 2, 4]) }; vl = (p.m - p.mf) * G / p.k; tau = p.m / p.k; } while (p.m / p.mf < 2.5 || p.m / p.mf > 8 || tau < 0.1 || 1.3 * 4 * vl * tau > 12); p.H = Math.max(2, Math.ceil(1.3 * 4 * vl * tau)); p.V = Math.round(p.mf * 1000); return p; };
const genEuler = () => { let p; do { p = { ...gen(), dt: tire([0.05, 0.1, 0.2]) }; } while (p.dt > 0.6 * p.m / p.k); return p; };
const toks = p => ({
  m: tok(`${fr(p.m.toFixed(2))} kg`, 'Masse de l’objet', p.m, 'kg'), mf: tok(`${fr(p.mf.toFixed(2))} kg`, 'Masse de fluide déplacé', p.mf, 'kg'), k: tok(`${fr(p.k.toFixed(1))} kg/s`, 'Coefficient de frottement', p.k, 'kg/s'),
  g: tok('9,8 N/kg', 'Intensité de la pesanteur', G, 'N/kg'), H: tok(`${p.H} m`, 'Profondeur de la cuve', p.H, 'm'), dt: tok(`${fr((p.dt ?? 0.2).toFixed(2))} s`, 'Pas de la méthode d’Euler', p.dt ?? 0.2, 's'),
  V: tok(`${p.V} cm³`, 'Volume de l’objet', p.V, 'cm³'),
});
export const EUL_SAPP = [
  {
    id: 'eul-sapp-lim', masquees: [0, 1], domaine: DOM, titre: 'Un objet lâché dans un fluide : accélération initiale et vitesse limite', noms: ['Accélération initiale', 'Vitesse limite'],
    gen,
    build: epure((p, q) => {
      const tokens = toks(p);
      const debut = ['Un objet de masse ', T('m'), ' et de volume ', T('V'), ' est lâché sans vitesse dans une cuve de profondeur ', T('H'), ' remplie d’un fluide. Il déplace une masse de fluide ', T('mf'), ' ; le frottement vaut f = k v avec k = ', T('k'), ' ; g = ', T('g'), '. '];
      if (q === 0) return { tokens, derivees: ['A = g (1 − frac(m_f|m))'], texte: [...debut, 'Quelle est l’accélération de l’objet à l’instant du lâcher, en m/s² ?'], utiles: ['m', 'mf', 'g'],
        raisons: { H: 'La profondeur de la cuve ne sert pas ici.', k: 'À t = 0 la vitesse est nulle : le frottement f = k v est nul, k ne sert pas.', V: 'Le volume de l’objet est déjà pris en compte dans la masse de fluide déplacé.' },
        cherche: { bonne: 'L’accélération de l’objet à t = 0 (en m/s²)', faux: ['La vitesse limite de l’objet (en m/s)', 'La poussée d’Archimède (en N)', 'La constante de temps (en s)'] },
        manque: null, solution: { txt: 'A = g (1 − frac(m_f|m))', val: G * (1 - p.mf / p.m), u: 'm/s²' } };
      return { tokens, derivees: ['k v_lim = (m − m_f) g'], texte: [...debut, 'Quelle est la vitesse limite de l’objet, en m/s ?'], utiles: ['m', 'mf', 'k', 'g'],
        raisons: { H: 'La profondeur de la cuve ne sert pas pour la vitesse limite.', V: 'Le volume de l’objet est déjà pris en compte dans la masse de fluide déplacé.' },
        cherche: { bonne: 'La vitesse limite de l’objet (en m/s)', faux: ['La constante de temps (en s)', 'Le poids de l’objet (en N)', 'L’accélération initiale (en m/s²)'] },
        manque: null, solution: { txt: 'v_lim = frac((m − m_f) g|k)', val: (p.m - p.mf) * G / p.k, u: 'm/s' } };
    }),
  },
  {
    id: 'eul-sapp-euler', masquees: [0, 1], domaine: DOM, titre: 'Un objet lâché dans un fluide : méthode d’Euler', noms: ['Premier pas d’Euler', 'Deuxième pas d’Euler'],
    gen: genEuler,
    build: epure((p, q) => {
      const tokens = toks(p);
      const A = G * (1 - p.mf / p.m), tau = p.m / p.k, v1 = A * p.dt, a1 = A - v1 / tau;
      const debut = ['Un objet de masse ', T('m'), ' et de volume ', T('V'), ' est lâché sans vitesse dans une cuve de profondeur ', T('H'), ' remplie d’un fluide ; masse de fluide déplacé ', T('mf'), ', frottement f = k v avec k = ', T('k'), ', g = ', T('g'), '. On calcule la vitesse par la méthode d’Euler avec un pas Δt = ', T('dt'), '. '];
      if (q === 0) return { tokens, derivees: ['A = g (1 − frac(m_f|m))', 'v₁ = A Δt'], texte: [...debut, 'Quelle est la vitesse à la date t = Δt (premier pas), en m/s ?'], utiles: ['m', 'mf', 'g', 'dt'],
        raisons: { H: 'La profondeur de la cuve ne sert pas ici.', k: 'Au premier pas v = 0 : le frottement est nul, k ne sert pas.', V: 'Le volume de l’objet est déjà pris en compte dans la masse de fluide déplacée.' },
        cherche: { bonne: 'La vitesse à la date Δt (en m/s)', faux: ['La vitesse limite de l’objet (en m/s)', 'L’accélération initiale (en m/s²)', 'La constante de temps (en s)'] },
        manque: null, solution: { txt: 'v₁ = A × Δt', val: v1, u: 'm/s' } };
      return { tokens, derivees: ['A = g (1 − frac(m_f|m))', 'τ = frac(m|k)', 'a₁ = A − frac(v₁|τ)', 'v₂ = v₁ + a₁ Δt'], texte: [...debut, 'Quelle est la vitesse à la date t = 2 Δt (deuxième pas), en m/s ?'], utiles: ['m', 'mf', 'k', 'g', 'dt'],
        raisons: { H: 'La profondeur de la cuve ne sert pas ici.', V: 'Le volume de l’objet est déjà pris en compte dans la masse de fluide déplacée.' },
        cherche: { bonne: 'La vitesse à la date 2 Δt (en m/s)', faux: ['La vitesse à la date Δt (en m/s)', 'La vitesse limite de l’objet (en m/s)', 'L’accélération au deuxième pas (en m/s²)'] },
        manque: null, solution: { txt: 'v₂ = v₁ + a₁ Δt', val: v1 + a1 * p.dt, u: 'm/s' } };
    }),
  },
];
