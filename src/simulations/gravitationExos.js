// Exercices ANA, VAL et S'APP de la simulation 266 « Gravitation et poids ». Préfixe : grv-.
// Capacités visées (jamais affichées) : force d'interaction gravitationnelle (même valeur, sens opposés, en 1/d²), poids P = m g, g = G M / R², différence masse / poids.
const DOM = 'Gravitation et poids';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const GRV_ANA = [
  { id: 'grv-ana-reciproque', domaine: DOM, titre: 'Un satellite plus massif',
    enonce: 'Un satellite de 500 kg tourne autour de la Terre. On le remplace par un satellite de 5 000 kg, placé à la même distance du centre de la Terre. On compare la force exercée par la Terre sur le satellite à celle exercée par le satellite sur la Terre. Relation fournie : F = G × mA × mB / d².', q: 'Que deviennent ces deux forces par rapport à celles du satellite de 500 kg ?', options: [
      F('la force sur le satellite est multipliée par 10, celle sur la Terre ne change pas', 'L’interaction est réciproque : la Terre et le satellite exercent l’un sur l’autre des forces de même valeur.'),
      F('la force sur le satellite est multipliée par 10, celle sur la Terre est divisée par 10', 'Les deux forces ont toujours la même valeur : elles varient de la même façon.'),
      V('elles sont toutes deux multipliées par 10, et restent égales en valeur', 'F = frac(G × m_A × m_B|d²) est proportionnelle à m_satellite : les deux forces, de même valeur, sont multipliées par 10.'),
      F('elles ne changent pas : la force ne dépend que de la masse de la Terre', 'La valeur de la force dépend du produit des deux masses : elle varie avec celle du satellite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la Terre est tellement massive qu’elle n’est pas affectée par le satellite', 'La Terre subit bien une force : de valeur égale à celle exercée sur le satellite, même si son effet sur elle est minuscule.'),
      V('les deux forces forment un couple de forces réciproques, de valeur frac(G × m_A × m_B|d²)', 'Elles ont la même valeur et des sens opposés ; la valeur est proportionnelle à chacune des masses.'),
      F('la force est plus grande sur le corps le plus léger, car il est plus facile à attirer', 'La valeur de la force est la même sur les deux corps : c’est l’accélération qui diffère, pas la force.'),
    ] } },
  { id: 'grv-ana-distance', domaine: DOM, titre: 'Trois fois plus loin',
    enonce: 'Deux astéroïdes s’attirent avec une force gravitationnelle de valeur F. On éloigne l’un de l’autre de façon à tripler la distance qui les sépare (les masses ne changent pas). Relation fournie : F = G × mA × mB / d².', q: 'Que devient la valeur de la force ?', options: [
      F('elle est divisée par 3 : F est inversement proportionnelle à d', 'La distance intervient au carré dans la formule.'),
      F('elle est multipliée par 3 : plus la distance est grande, plus F est grande', 'F diminue quand la distance augmente.'),
      V('elle est divisée par 9 : F varie en 1/d², donc elle devient un neuvième', 'F = frac(G × m_A × m_B|d²) : si d est multipliée par 3, F est divisée par 3² = 9.'),
      F('elle ne change pas : seules les masses comptent dans la formule', 'La distance d intervient dans la valeur de la force.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la distance est au carré au dénominateur : d × 3 donne d² × 9', 'F est proportionnelle à frac(1|d²) : multiplier d par 3 divise F par 9.'),
      F('la force est proportionnelle à la distance, donc elle est triplée', 'La force gravitationnelle diminue quand la distance augmente : elle n’est pas proportionnelle à d.'),
      F('les masses ne changent pas, donc la force ne change pas', 'La force dépend aussi de la distance entre les corps.'),
    ] } },
  { id: 'grv-ana-masse', domaine: DOM, titre: 'Une sonde sur Mars',
    enonce: 'Une sonde d’une masse de 300 kg est transportée de la Terre vers Mars, où l’intensité de pesanteur est plus petite que sur Terre.', q: 'Que deviennent la masse de la sonde et son poids ?', options: [
      F('masse plus petite, poids plus petit : il y a moins de gravité sur Mars', 'La masse est une propriété de l’objet, elle ne change pas avec le lieu.'),
      V('masse inchangée, poids plus petit : P = m × g avec g plus petit', 'La masse est la même partout ; le poids dépend de g.'),
      F('masse inchangée, poids inchangé : le poids est une propriété de la sonde', 'Le poids dépend de l’astre : P = m × g, et g change.'),
      F('masse plus grande, poids plus petit : la sonde a voyagé loin', 'La masse ne change pas au cours d’un voyage.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le poids et la masse sont la même grandeur exprimée dans deux unités différentes', 'La masse (en kg) mesure la quantité de matière ; le poids (en N) est une force : ce sont deux grandeurs différentes.'),
      F('sur Mars, la sonde contient moins de matière car il y a moins de gravité là-bas', 'La quantité de matière ne dépend pas du lieu : seule la force exercée par l’astre change.'),
      V('la masse est propre à la sonde ; le poids dépend de l’intensité de pesanteur g du lieu', 'P = m × g : m ne change pas, g est plus petit sur Mars.'),
    ] } },
  { id: 'grv-ana-altitude', domaine: DOM, titre: 'En orbite basse',
    enonce: 'Un satellite est en orbite à 400 km d’altitude, soit une distance au centre de la Terre un peu plus grande que le rayon terrestre (6 400 km). On compare l’intensité de pesanteur g à cette altitude et sur le sol. Relation fournie : g = G × M / d², où d est la distance au centre de la Terre.', q: 'Comment se comparent ces deux valeurs ?', options: [
      F('nulle à 400 km : le satellite est en apesanteur', 'La gravitation agit encore : l’apesanteur apparente vient du mouvement, pas de l’absence de g.'),
      F('exactement la même, car 400 km est très petit devant la Terre', 'La valeur est un peu plus petite : environ 89 % de la valeur au sol.'),
      V('un peu plus petite à 400 km, sans jamais être nulle là-haut', 'g = frac(G × M|(R + h)²) diminue légèrement quand h augmente, mais reste proche de 9,8 N/kg.'),
      F('plus grande à 400 km, car on est plus près du ciel', 'g diminue quand la distance au centre augmente.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('en orbite, plus rien n’attire le satellite : il flotte, soumis à aucune force', 'Le satellite est en chute libre autour de la Terre : l’attraction de la Terre est ce qui le garde en orbite.'),
      V('g = frac(G × M|d²) dépend de la distance d au centre de la Terre, plus grande à 400 km', 'd passe de 6 400 km à 6 800 km : g est multipliée par frac(6 400²|6 800²) ≈ 0,89.'),
      F('400 km est négligeable devant 6 400 km : g ne change pas du tout à cette altitude', 'L’écart est de 6 % sur la distance, mais le carré le double environ : g baisse d’environ 11 %.'),
    ] } },
];

export const GRV_VAL = [
  P({ id: 'grv-val-force', domaine: DOM, niveau: 1, titre: 'Force entre deux blocs : la distance au carré oubliée', plausible: false,
    enonce: 'Un élève calcule la force gravitationnelle entre deux blocs de 1 000 kg séparés de 2,0 m : « F = frac(G × m_A × m_B|d) = frac(6,67×10⁻¹¹ × 1 000 × 1 000|2,0) ≈ 3,3×10⁻⁵ N. »',
    reperes: [['Relation fournie', 'F = G × mA × mB / d²'], ['Poids d’un grain de sable de 1 mg', 'environ 10⁻⁵ N'], ['Constante de gravitation G', '6,67×10⁻¹¹ N·m²·kg⁻²']],
    estimation: { q: 'À 1,0 m de distance, la force entre les deux blocs vaudrait 6,7×10⁻⁵ N. On éloigne les blocs à 2,0 m. Quelle valeur attend-on à peu près ?', aide: 'La force gravitationnelle diminue plus vite que la distance n’augmente. Quand d est multipliée par 2, par quel nombre F est-elle divisée ?', conclusion: 'À 2,0 m, la force est divisée par 4 : environ 1,7×10⁻⁵ N. L’affirmation (3,3×10⁻⁵ N) est deux fois trop grande : elle n’est pas plausible.', options: [
      F('environ 3,3×10⁻⁵ N, deux fois moins', 'La force n’est pas inversement proportionnelle à d, mais à d² : doubler la distance la divise par 4.'),
      V('environ 1,7×10⁻⁵ N, quatre fois moins', 'F est proportionnelle à frac(1|d²) : d doublée, F divisée par 2² = 4.'),
      F('environ 6,7×10⁻⁵ N, la même', 'La force dépend de la distance : plus les blocs s’éloignent, moins elle est grande.'),
    ] },
    ver: 'La distance doit être au carré : F = frac(6,67×10⁻¹¹ × 10⁶|2,0²) ≈ 1,7×10⁻⁵ N. L’élève a divisé par d au lieu de d².',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié que la force dépend de la masse totale des deux blocs', 'La formule fait intervenir le produit m_A × m_B, déjà pris en compte.'),
      V('il a divisé par d et non par d² : F vaut 1,7×10⁻⁵ N environ', 'La formule contient d² : 2,0² = 4,0, d’où F ≈ 1,7×10⁻⁵ N.'),
      F('il aurait dû multiplier par la distance et non diviser', 'F diminue quand la distance augmente : on divise par d².'),
    ] }),
  P({ id: 'grv-val-poids', domaine: DOM, niveau: 2, titre: 'Un astronaute sur la Lune', plausible: true,
    enonce: 'Un élève écrit : « Un astronaute de masse 70 kg a sur la Terre un poids P = 70 × 9,8 ≈ 690 N. Sur la Lune, g = 1,6 N/kg : P = 70 × 1,6 = 112 N, soit six fois moins ; sa masse reste 70 kg. »',
    reperes: [['Un sac de 10 kg posé sur la Terre', 'pèse environ 100 N'], ['Pesanteur lunaire', 'environ six fois plus faible que sur Terre']],
    estimation: { q: 'Sur la Terre, l’astronaute pèse environ 690 N. Quel poids et quelle masse attend-on pour lui sur la Lune, où la pesanteur est six fois plus faible ?', aide: 'Quelle grandeur dépend de l’astre où l’on se trouve, et laquelle n’en dépend pas ?', conclusion: 'Le poids est six fois plus petit, environ 115 N ; la masse ne change pas : 70 kg. L’affirmation de l’élève est plausible.', options: [
      F('environ 115 N, et une masse d’environ 12 kg', 'La masse est la quantité de matière de l’astronaute : elle ne change pas avec le lieu.'),
      F('environ 690 N, car la masse est la même', 'Le poids dépend de la pesanteur du lieu : il est plus petit sur la Lune.'),
      V('environ 115 N, et une masse toujours de 70 kg', 'Le poids est divisé par 6 (P = m g), la masse reste la même.'),
    ] },
    ver: 'P_Terre = 686 N et P_Lune = 112 N : rapport 6,1. La masse ne change pas : le raisonnement est juste.',
    q2: 'Pourquoi la masse de l’astronaute reste-t-elle 70 kg sur la Lune ?',
    options: [
      F('parce que g est plus petit sur la Lune, donc la masse aussi', 'g agit sur le poids, pas sur la masse.'),
      V('c’est une propriété de l’astronaute, sans lien avec le lieu', 'La masse mesure la quantité de matière ; seul le poids dépend de g.'),
      F('parce que la masse se mesure en newtons comme le poids', 'La masse se mesure en kilogrammes ; le poids, en newtons.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const GC = 6.67e-11;
export const GRV_SAPP = [
  {
    id: 'grv-sapp-force', masquees: [0, 1], domaine: DOM, titre: 'Deux blocs qui s’attirent : valeur de la force', noms: ['Force gravitationnelle entre les deux blocs', 'Force si la distance est doublée'],
    gen: () => ({ m1: tire([500, 800, 1000, 1500]), m2: tire([500, 1000, 2000]), d: tire([1, 2, 3]), c: tire([20, 25, 30]) }),
    build: epure((p, q) => {
      const tokens = {
        m1: tok(`${p.m1} kg`, 'Masse du premier bloc', p.m1, 'kg'), m2: tok(`${p.m2} kg`, 'Masse du second bloc', p.m2, 'kg'),
        d: tok(`${p.d} m`, 'Distance entre les centres des blocs', p.d, 'm'), c: tok(`${p.c} °C`, 'Température du local', p.c, '°C'),
        g: tok('9,8 N/kg', 'Intensité de la pesanteur terrestre', 9.8, 'N/kg'),
      };
      const debut = ['Deux blocs de masses ', T('m1'), ' et ', T('m2'), ' sont séparés de ', T('d'), ' (centre à centre) dans un local à ', T('c'), ', où g = ', T('g'), '. G = 6,67×10⁻¹¹ N·m²·kg⁻². '];
      const F0 = GC * p.m1 * p.m2 / (p.d * p.d) * 1e6;
      if (q === 0) return { tokens, derivees: ['F = frac(G × m_A × m_B|d²)'], texte: [...debut, 'Quelle est la valeur de la force gravitationnelle entre les deux blocs, en µN ?'], utiles: ['m1', 'm2', 'd'],
        raisons: { c: 'La température du local n’intervient pas dans la force gravitationnelle.', g: 'g est l’intensité de pesanteur terrestre : elle ne sert pas à calculer la force d’attraction entre deux blocs.' },
        cherche: { bonne: 'La valeur de la force gravitationnelle (en µN)', faux: ['Le poids du premier bloc (en N)', 'L’intensité de pesanteur à la surface d’un bloc (en N/kg)', 'La masse totale des deux blocs (en kg)'] },
        manque: null, solution: { txt: 'F = frac(G × m_A × m_B|d²)', val: F0, u: 'µN' } };
      return { tokens, derivees: ['F′ = frac(G × m_A × m_B|(2 × d)²)', 'F′ = frac(F|4)'], texte: [...debut, 'On double la distance entre les blocs. Quelle est la nouvelle valeur de la force, en µN ?'], utiles: ['m1', 'm2', 'd'],
        raisons: { c: 'La température du local n’intervient pas dans la force gravitationnelle.', g: 'g est l’intensité de pesanteur terrestre : elle ne sert pas à calculer la force d’attraction entre deux blocs.' },
        cherche: { bonne: 'La valeur de la force après doublement de la distance (en µN)', faux: ['La valeur de la force avant le déplacement (en µN)', 'La variation de la distance (en m)', 'Le poids d’un bloc (en N)'] },
        manque: null, solution: { txt: 'F′ = frac(G × m_A × m_B|(2 × d)²)', val: F0 / 4, u: 'µN' } };
    }),
  },
  {
    id: 'grv-sapp-poids', masquees: [0, 1], domaine: DOM, titre: 'Planète inventée : intensité de pesanteur et poids', noms: ['Intensité de pesanteur à la surface', 'Poids de l’objet à la surface'],
    gen: () => { for (;;) { const M = tire([2, 3, 4, 5, 8]), R = tire([2, 3, 4, 5]), g = GC * M * 1e23 / (R * R * 1e12), rho = M * 1e23 / (4 / 3 * Math.PI * (R * 1e6) ** 3); if (g > 1.5 && rho >= 2500 && rho <= 8000) return { M, R, m: tire([40, 50, 60, 80]), h: tire([100, 200, 300]), rho: Math.round(rho / 100) * 100 }; } },
    build: epure((p, q) => {
      const tokens = {
        M: tok(`${p.M}×10²³ kg`, 'Masse de la planète', p.M * 1e23, 'kg'), R: tok(`${p.R}×10⁶ m`, 'Rayon de la planète', p.R * 1e6, 'm'),
        m: tok(`${p.m} kg`, 'Masse de l’objet', p.m, 'kg'), h: tok(`${p.h} km`, 'Altitude d’un satellite', p.h, 'km'),
        rho: tok(`${String(p.rho).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} kg/m³`, 'Masse volumique moyenne de la planète', p.rho, 'kg/m³'),
      };
      const debut = ['Une planète a pour masse ', T('M'), ' et pour rayon ', T('R'), '. Un objet de masse ', T('m'), ' est posé à sa surface ; un satellite orbite à ', T('h'), ' d’altitude. La masse volumique moyenne de la planète est ', T('rho'), '. G = 6,67×10⁻¹¹ N·m²·kg⁻². '];
      const g = GC * p.M * 1e23 / ((p.R * 1e6) ** 2);
      if (q === 0) return { tokens, derivees: ['g = frac(G × M|R²)'], texte: [...debut, 'Quelle est l’intensité de pesanteur à la surface de la planète, en N/kg ?'], utiles: ['M', 'R'],
        raisons: { m: 'La masse de l’objet n’intervient pas dans g.', h: 'L’altitude du satellite ne sert pas pour la surface.', rho: 'La masse volumique moyenne ne sert pas : la masse et le rayon sont déjà donnés.' },
        cherche: { bonne: 'L’intensité de pesanteur à la surface (en N/kg)', faux: ['Le poids de l’objet à la surface (en N)', 'L’intensité de pesanteur à l’altitude du satellite (en N/kg)', 'La force exercée par l’objet sur la planète (en N)'] },
        manque: null, solution: { txt: 'g = frac(G × M|R²)', val: g, u: 'N/kg' } };
      return { tokens, derivees: ['g = frac(G × M|R²)', 'P = m × g'], texte: [...debut, 'Quel est le poids de l’objet à la surface de la planète, en N ?'], utiles: ['M', 'R', 'm'],
        raisons: { h: 'L’altitude du satellite ne sert pas pour la surface.', rho: 'La masse volumique moyenne ne sert pas : la masse et le rayon sont déjà donnés.' },
        cherche: { bonne: 'Le poids de l’objet à la surface (en N)', faux: ['L’intensité de pesanteur à la surface (en N/kg)', 'La masse de l’objet sur Terre (en kg)', 'La force exercée par la planète sur le satellite (en N)'] },
        manque: null, solution: { txt: 'P = frac(m × G × M|R²)', val: p.m * g, u: 'N' } };
    }),
  },
];
