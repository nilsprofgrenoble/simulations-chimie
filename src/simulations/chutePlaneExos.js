// Exercices ANA, VAL et S'APP de la simulation 269 « Chute libre plane ». Préfixe : clp-.
// Capacités visées (jamais affichées) : deuxième loi de Newton appliquée à un projectile ; lois horaires de la chute libre ; sommet, hauteur maximale, portée ; effet de l'angle et de la masse.
const DOM = 'Chute libre plane';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CLP_ANA = [
  { id: 'clp-ana-acc', domaine: DOM, titre: 'L’accélération d’un projectile au sommet',
    enonce: 'Un projectile est lancé du sol, obliquement vers le haut. On néglige l’air : seul son poids agit. On compare son accélération juste après le lancement à son accélération à l’instant où il atteint le point le plus haut de sa trajectoire.', q: 'Comment se compare l’accélération au sommet à celle du lancement ?', options: [
      F('elle est nulle au sommet, car le projectile ne monte plus', 'La vitesse verticale est nulle un instant, mais elle continue de varier : a n’est pas nulle.'),
      V('elle est la même : verticale, dirigée vers le bas, de valeur g', 'Le poids ne change pas au cours du vol : a = g à chaque instant, y compris au sommet.'),
      F('elle est plus petite au sommet, car le projectile y est plus lent', 'L’accélération ne dépend pas de la valeur de la vitesse mais de la somme des forces, ici le poids seul.'),
      F('elle est horizontale au sommet, dans le sens du mouvement du projectile', 'Aucune force horizontale ne s’exerce : aₓ = 0.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la seule force est le poids, constant : ΣF = m g donne a = g tout au long du vol', 'Tant que l’air est négligé, la somme des forces est le poids, quel que soit l’instant.'),
      F('au sommet la vitesse verticale est nulle, donc plus aucune force ne s’exerce verticalement', 'Le poids s’exerce en permanence ; c’est la vitesse qui s’annule un instant, pas la force.'),
      F('l’accélération est proportionnelle à la vitesse : elle diminue quand le projectile ralentit', 'a = frac(ΣF|m) ne dépend pas de la vitesse (sans frottement) mais de la somme des forces.'),
    ] } },
  { id: 'clp-ana-vitesse', domaine: DOM, titre: 'La vitesse au sommet et au départ',
    enonce: 'Un projectile est lancé du sol avec une vitesse de 20 m/s, inclinée de 40° au-dessus de l’horizontale. On néglige l’air. On compare la valeur de sa vitesse au sommet de la trajectoire à celle du départ.', q: 'Au sommet, la valeur de la vitesse est :', options: [
      F('égale à 20 m/s, car la vitesse ne change pas du tout pendant le vol', 'Seule la composante horizontale reste constante : la vitesse totale varie.'),
      F('nulle, car le projectile s’arrête un instant', 'Seule la composante verticale s’annule : vₓ n’est pas nulle.'),
      V('plus petite que 20 m/s : il reste seulement vₓ', 'Au sommet vᵧ = 0 et vₓ = v₀ cos α < v₀ : la vitesse est horizontale et plus petite qu’au départ.'),
      F('plus grande que 20 m/s, car le projectile a pris de l’élan en montant', 'Pendant la montée le poids ralentit le projectile : sa vitesse diminue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('tout le vecteur vitesse s’annule au sommet, comme pour une balle lancée droit vers le haut', 'Cela vaut pour un lancer vertical. Ici le projectile garde une vitesse horizontale, que rien ne ralentit.'),
      V('seule la composante verticale s’annule, la composante horizontale reste constante', 'aₓ = 0 : vₓ = v₀ cos α est conservée tout au long du vol ; vᵧ s’annule au sommet.'),
      F('le poids est sans effet sur la vitesse d’un projectile lancé obliquement', 'Le poids ralentit la montée : vᵧ diminue de g chaque seconde.'),
    ] } },
  { id: 'clp-ana-angle', domaine: DOM, titre: 'Deux tirs d’angles complémentaires',
    enonce: 'On lance un projectile du sol avec la même vitesse initiale deux fois, d’abord avec un angle de 30°, puis avec un angle de 60° au-dessus de l’horizontale. On néglige l’air.', q: 'Comparée à celle du tir à 30°, la portée du tir à 60° est :', options: [
      F('plus grande, car l’angle est plus grand', 'La portée est maximale à 45° : au-delà, elle diminue.'),
      F('plus petite, car le projectile monte plus haut', 'Les angles complémentaires 30° et 60° donnent la même portée.'),
      V('la même, mais le projectile monte plus haut', 'D = frac(v₀² sin(2α)|g) : sin 60° = sin 120°, donc même portée ; v₀ᵧ est plus grande à 60°, donc H aussi.'),
      F('la même, et la hauteur atteinte est aussi la même', 'La hauteur dépend de v₀ᵧ = v₀ sin α : elle est plus grande à 60°.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('à 60° le projectile monte plus haut, donc il va forcément plus loin que sous 30°', 'Monter plus haut allonge la durée du vol mais réduit la vitesse horizontale : la portée dépend du produit des deux.'),
      V('à 60° vₓ est plus petite mais le vol dure plus longtemps : les deux effets se compensent', 'vₓ = v₀ cos α et durée = frac(2 v₀ sin α|g) : le produit sin α cos α est le même pour 30° et 60°.'),
      F('à 60° la vitesse horizontale est plus grande, donc la portée l’est forcément aussi', 'vₓ = v₀ cos α est plus petite à 60° (0,5 v₀) qu’à 30° (0,87 v₀).'),
    ] } },
  { id: 'clp-ana-double', domaine: DOM, titre: 'Une vitesse initiale doublée',
    enonce: 'Un projectile est lancé du sol avec une vitesse initiale donnée, inclinée de 45°. On refait le tir avec le même angle, mais une vitesse initiale deux fois plus grande. On néglige l’air.', q: 'La hauteur maximale atteinte est :', options: [
      F('multipliée par 2, comme la vitesse initiale', 'H dépend du carré de la vitesse verticale : le facteur est 4.'),
      F('la même, car le poids ne change pas', 'Le poids est le même, mais le projectile part plus vite vers le haut : il monte plus haut.'),
      V('multipliée par 4 : H = frac((v₀ sin α)²|2 g)', 'H est proportionnelle à v₀ᵧ², donc à v₀² : doubler v₀ multiplie H par 4.'),
      F('multipliée par 8, car v₀ intervient au cube', 'H varie comme v₀², pas comme v₀³.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la composante verticale double, et la hauteur varie comme le carré de cette composante', 'v₀ᵧ → 2 v₀ᵧ, donc H → 4 H.'),
      F('la hauteur est proportionnelle à la vitesse initiale, donc elle double aussi', 'La hauteur dépend du carré de la vitesse verticale (relation frac(v₀ᵧ²|2 g)).'),
      F('le projectile met deux fois plus de temps à monter, donc il monte deux fois plus haut', 'La durée de la montée double, mais la vitesse moyenne aussi : la hauteur est multipliée par 2 × 2 = 4.'),
    ] } },
];

export const CLP_VAL = [
  P({ id: 'clp-val-hauteur', domaine: DOM, niveau: 1, titre: 'Hauteur maximale : le facteur 2 oublié', plausible: false,
    enonce: 'Un projectile est lancé du sol avec une vitesse de 20 m/s, inclinée de 30° au-dessus de l’horizontale (chute libre, g = 9,8 m/s²). Un élève écrit : « v₀ᵧ = 20 × sin 30° = 10 m/s ; H = frac(v₀ᵧ²|g) = frac(10²|9,8) = 10 m. »',
    reperes: [['Un immeuble de 2 étages', 'environ 6 m de haut'], ['Un immeuble de 4 étages', 'environ 12 m de haut']],
    estimation: { q: 'Le projectile part à 20 m/s, mais incliné de 30° : seule la moitié de sa vitesse (10 m/s) est dirigée vers le haut. À quelle hauteur monte-t-il à peu près ?', aide: 'Une balle lancée droit vers le haut à 10 m/s (36 km/h) monte-t-elle plus haut qu’un immeuble de 2 étages ?', conclusion: 'Avec une vitesse verticale de 10 m/s, le projectile monte d’environ 5 m, moins qu’un immeuble de 2 étages. L’annonce de 10 m, double de cette valeur, n’est pas plausible.', options: [
      F('environ 10 m, à peu près la hauteur d’un immeuble de 3 étages', 'Il faudrait une vitesse verticale d’environ 14 m/s pour monter de 10 m : ici elle n’est que de 10 m/s.'),
      V('environ 5 m, un peu moins qu’un immeuble de 2 étages', 'Une vitesse verticale de 10 m/s fait monter d’environ 5 m : frac(10²|2 × 9,8) ≈ 5,1 m.'),
      F('environ 20 m, bien plus haut qu’un immeuble de 6 étages', 'Cela exigerait une vitesse verticale d’environ 20 m/s, c’est-à-dire un tir vertical à 20 m/s.'),
    ] },
    ver: 'H = frac(v₀ᵧ²|2 g) = frac(100|19,6) = 5,1 m. L’élève a oublié le facteur 2 : sa valeur est le double de la bonne.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû utiliser v₀ cos α à la place de v₀ sin α', 'La hauteur dépend de la composante verticale : le sinus est le bon choix.'),
      V('il a oublié le facteur 2 : H = frac(v₀ᵧ²|2 g) ≈ 5,1 m', 'Au sommet vᵧ = 0 : H = frac(v₀ᵧ²|2 g), soit environ 5,1 m.'),
      F('il aurait dû multiplier v₀ᵧ² par g au lieu de diviser', 'La hauteur diminue quand g augmente : on divise.'),
    ] }),
  P({ id: 'clp-val-portee', domaine: DOM, niveau: 2, titre: 'Portée d’un tir à 45°', plausible: true,
    enonce: 'Un projectile est lancé du sol avec une vitesse de 15 m/s, inclinée de 45° (chute libre, g = 9,8 m/s²). Un élève écrit : « vₓ = v₀ᵧ = 15 × cos 45° ≈ 10,6 m/s ; t_S = frac(v₀ᵧ|g) ≈ 1,08 s ; la durée du vol est 2 t_S ≈ 2,16 s ; D = vₓ × 2 t_S ≈ 23 m. »',
    reperes: [['Un terrain de basket', 'environ 28 m de long'], ['Une salle de classe', 'environ 8 m de long']],
    estimation: { q: 'À vitesse donnée, un tir à 45° est celui qui porte le plus loin. Une balle lancée ainsi à 15 m/s, soit 54 km/h : retombe-t-elle plutôt à quelques mètres, à une vingtaine de mètres ou à plusieurs centaines de mètres ?', aide: 'Compare avec la longueur d’un terrain de basket (28 m) : un lancer à 54 km/h dépasse-t-il vraiment plusieurs terrains ?', conclusion: 'La balle retombe à une vingtaine de mètres, un peu moins qu’un terrain de basket : 23 m est plausible.', options: [
      F('à quelques mètres, comme la longueur d’une salle de classe ordinaire', 'À 54 km/h et à 45°, la balle vole plus de 2 s, ce qui fait bien plus que quelques mètres.'),
      V('à une vingtaine de mètres, un peu moins qu’un terrain de basket', 'Environ 2 s de vol à une vitesse horizontale d’environ 10 m/s : une vingtaine de mètres.'),
      F('à plusieurs centaines de mètres', 'Une balle lancée à la main ne porte pas aussi loin : il faudrait une vitesse de plus de 50 m/s.'),
    ] },
    ver: 'D = frac(v₀² sin(2α)|g) = frac(225|9,8) ≈ 23 m : le raisonnement et le résultat sont corrects.',
    q2: 'Pourquoi la durée du vol vaut-elle 2 t_S ?',
    options: [
      F('parce que la vitesse horizontale double pendant la descente', 'La vitesse horizontale reste constante pendant tout le vol.'),
      F('parce que l’accélération double quand le projectile redescend', 'L’accélération vaut g tout au long du vol, à la montée comme à la descente.'),
      V('parce que la descente dure autant que la montée', 'Le projectile retombe à la hauteur de départ : montée et descente sont symétriques.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const RAD = Math.PI / 180, G = 9.8;
export const CLP_SAPP = [
  {
    id: 'clp-sapp-sommet', domaine: DOM, titre: 'Un projectile lancé du sol : durée de la montée et hauteur maximale', noms: ['Durée de la montée', 'Hauteur maximale'],
    gen: () => ({ v0: tire([12, 15, 18, 20, 25]), a: tire([30, 40, 50, 60]), m: tire([0.5, 1.0, 2.0]) }),
    build: epure((p, q) => {
      const fr = x => String(x).replace('.', ',');
      const tokens = {
        v0: tok(`${p.v0} m/s`, 'Vitesse initiale', p.v0, 'm/s'), a: tok(`${p.a}°`, 'Angle de tir', p.a, '°'), m: tok(`${fr(p.m.toFixed(1))} kg`, 'Masse du projectile', p.m, 'kg'), g: tok('9,8 m/s²', 'Intensité de la pesanteur', G, 'm/s²'),
        D: tok(`${Math.round(p.v0 * p.v0 * Math.sin(2 * p.a * RAD) / G)} m`, 'Distance de retombée', Math.round(p.v0 * p.v0 * Math.sin(2 * p.a * RAD) / G), 'm'),
      };
      const debut = ['Un projectile de masse ', T('m'), ' est lancé du sol avec une vitesse initiale de ', T('v0'), ', inclinée de ', T('a'), ' au-dessus de l’horizontale ; il retombe à ', T('D'), ' du point de lancement. On néglige l’air ; g = ', T('g'), '. '];
      const vy0 = p.v0 * Math.sin(p.a * RAD);
      if (q === 0) return { tokens, derivees: ['v₀ᵧ = v₀ sin α', 't_S = frac(v₀ᵧ|g)'], texte: [...debut, 'Quelle est la durée de la montée jusqu’au sommet, en s ?'], utiles: ['v0', 'a', 'g'],
        raisons: { m: 'La masse ne change pas la trajectoire en chute libre : elle ne sert pas ici.', D: 'La distance de retombée ne sert pas : la durée de la montée ne dépend que de la composante verticale de la vitesse.' },
        cherche: { bonne: 'La durée de la montée jusqu’au sommet (en s)', faux: ['La hauteur maximale atteinte (en m)', 'La portée du tir (en m)', 'La vitesse au sommet (en m/s)'] },
        manque: null, solution: { txt: 't_S = frac(v₀ sin α|g)', val: vy0 / G, u: 's' } };
      return { tokens, derivees: ['v₀ᵧ = v₀ sin α', 'H = frac(v₀ᵧ²|2 g)'], texte: [...debut, 'Quelle est la hauteur maximale atteinte, en m ?'], utiles: ['v0', 'a', 'g'],
        raisons: { m: 'La masse ne change pas la trajectoire en chute libre : elle ne sert pas ici.', D: 'La distance de retombée ne sert pas : la hauteur maximale ne dépend que de la composante verticale de la vitesse.' },
        cherche: { bonne: 'La hauteur maximale atteinte (en m)', faux: ['La durée de la montée (en s)', 'La portée du tir (en m)', 'Le poids du projectile (en N)'] },
        manque: null, solution: { txt: 'H = frac((v₀ sin α)²|2 g)', val: vy0 ** 2 / (2 * G), u: 'm' } };
    }),
  },
  {
    id: 'clp-sapp-portee', domaine: DOM, titre: 'Un projectile lancé du sol : durée du vol et portée', noms: ['Durée du vol', 'Portée du tir'],
    gen: () => ({ v0: tire([12, 15, 18, 20, 25]), a: tire([30, 40, 50, 60]), m: tire([0.5, 1.0, 2.0]) }),
    build: epure((p, q) => {
      const fr = x => String(x).replace('.', ',');
      const tokens = {
        v0: tok(`${p.v0} m/s`, 'Vitesse initiale', p.v0, 'm/s'), a: tok(`${p.a}°`, 'Angle de tir', p.a, '°'), m: tok(`${fr(p.m.toFixed(1))} kg`, 'Masse du projectile', p.m, 'kg'), g: tok('9,8 m/s²', 'Intensité de la pesanteur', G, 'm/s²'),
        E0: tok(`${Math.round(0.5 * p.m * p.v0 * p.v0)} J`, 'Énergie cinétique au lancement', Math.round(0.5 * p.m * p.v0 * p.v0), 'J'),
      };
      const debut = ['Un projectile de masse ', T('m'), ' est lancé du sol avec une vitesse initiale de ', T('v0'), ', inclinée de ', T('a'), ' au-dessus de l’horizontale ; son énergie cinétique au lancement vaut ', T('E0'), '. Il retombe au sol. On néglige l’air ; g = ', T('g'), '. '];
      const vy0 = p.v0 * Math.sin(p.a * RAD), vx = p.v0 * Math.cos(p.a * RAD), tv = 2 * vy0 / G;
      if (q === 0) return { tokens, derivees: ['v₀ᵧ = v₀ sin α', 't_S = frac(v₀ᵧ|g)', 'durée du vol = 2 t_S'], texte: [...debut, 'Quelle est la durée du vol, en s ?'], utiles: ['v0', 'a', 'g'],
        raisons: { m: 'La masse ne change pas la trajectoire en chute libre : elle ne sert pas ici.', E0: 'L’énergie cinétique au lancement ne sert pas : la vitesse initiale est déjà donnée.' },
        cherche: { bonne: 'La durée du vol, du lancer à la retombée (en s)', faux: ['La durée de la montée seule (en s)', 'La portée du tir (en m)', 'La hauteur maximale atteinte (en m)'] },
        manque: null, solution: { txt: 'durée du vol = frac(2 v₀ sin α|g)', val: tv, u: 's' } };
      return { tokens, derivees: ['vₓ = v₀ cos α', 'durée du vol = frac(2 v₀ sin α|g)', 'D = vₓ × durée du vol'], texte: [...debut, 'Quelle est la portée du tir, en m ?'], utiles: ['v0', 'a', 'g'],
        raisons: { m: 'La masse ne change pas la trajectoire en chute libre : elle ne sert pas ici.', E0: 'L’énergie cinétique au lancement ne sert pas : la vitesse initiale est déjà donnée.' },
        cherche: { bonne: 'La portée du tir (en m)', faux: ['La hauteur maximale atteinte (en m)', 'La durée du vol (en s)', 'La vitesse horizontale (en m/s)'] },
        manque: null, solution: { txt: 'D = frac(v₀ cos α × 2 v₀ sin α|g)', val: vx * tv, u: 'm' } };
    }),
  },
];
