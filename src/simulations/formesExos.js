// Exercices ANA, VAL et S'APP de la simulation 243 « Formes d'énergie stockée : cinétique, potentielle, interne ». Préfixe : frm-.
// Capacités visées (jamais affichées) : identifier les formes d'énergie stockée (cinétique, potentielle, interne) ; Ec = ½mv² ; énergie totale Etot = Ec + Ep + U ; changement de forme et conservation de l'énergie.
const DOM = 'Formes d’énergie stockée : cinétique, potentielle, interne';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const FRM_ANA = [
  { id: 'frm-ana-sommet', domaine: DOM, titre: 'Une pierre lancée vers le haut',
    enonce: 'Une pierre est lancée verticalement vers le haut, avec une vitesse non nulle, depuis le sol. On néglige les frottements. Au sommet de sa trajectoire, sa vitesse est nulle un bref instant.', q: 'Entre le départ et le sommet, comment varient l’énergie cinétique Ec et l’énergie potentielle Ep ?', options: [
      V('Ec est nulle et Ep est plus grande : l’énergie a changé de forme', 'Sans frottement, U ne varie pas : l’énergie cinétique perdue est gagnée en énergie potentielle. Au sommet, v = 0 donc Ec = 0.'),
      F('Ec est maximale et Ep nulle, car la pierre est tout en haut', 'Au sommet la vitesse est nulle, donc Ec = 0 ; c’est l’énergie potentielle qui est la plus grande.'),
      F('Ec et Ep sont toutes les deux nulles, car la pierre s’arrête un instant', 'La pierre est en hauteur : elle stocke de l’énergie potentielle. L’énergie ne disparaît pas, elle change de forme.'),
      F('Ec et Ep ont augmenté, car la pierre est montée', 'Ec a diminué (la pierre a ralenti). Ce que Ec perd, Ep le gagne.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sans frottement, U ne varie pas : ce que Ec perd, Ep le gagne', 'Etot = Ec + Ep + U est constante et U ne varie pas : la baisse de Ec est compensée par la hausse de Ep.'),
      F('la pierre s’arrête un instant, donc toute son énergie disparaît', 'L’énergie ne disparaît pas : elle est stockée sous forme potentielle tant que la pierre est en hauteur.'),
      F('Ec et Ep ne dépendent que de la masse, qui ne change pas', 'Ec dépend aussi de la vitesse et Ep de l’altitude : elles varient pendant le mouvement.'),
    ] } },
  { id: 'frm-ana-vitesse', domaine: DOM, titre: 'Un chariot qui accélère',
    enonce: 'Un chariot de masse constante roule sur une voie horizontale. Sa vitesse est multipliée par 3.', q: 'Que devient son énergie cinétique ?', options: [
      V('elle est multipliée par 9, car Ec dépend de v²', 'Ec = ½ m v² : si v est multipliée par 3, v² est multipliée par 9 et Ec aussi.'),
      F('elle est multipliée par 3, comme la vitesse', 'Ec n’est pas proportionnelle à v mais à v² : le facteur est 3² = 9.'),
      F('elle est multipliée par 6, car il faut doubler le facteur ½', 'Le facteur ½ est une constante ; il ne change pas le rapport. Le rapport est 3² = 9.'),
      F('elle ne change pas, car la masse du chariot ne change pas', 'Ec dépend de la masse et de la vitesse : la vitesse change, donc Ec aussi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Ec est proportionnelle à v² : v multipliée par 3 donne Ec multipliée par 3² = 9', 'Ec = ½ m v² : le carré de 3 vaut 9.'),
      F('Ec est proportionnelle à v : v multipliée par 3 donne Ec multipliée par 3', 'Erreur classique : oublier le carré de la vitesse dans Ec = ½ m v².'),
      F('Ec ne dépend que de la masse, qui ne change pas', 'Ec dépend de la masse ET de la vitesse : ici la vitesse change.'),
    ] } },
  { id: 'frm-ana-frottement', schema: { type: 'mobile', objet: 'patineur', sol: 'glace' }, domaine: DOM, titre: 'Deux patineurs qui s’arrêtent',
    enonce: 'Deux patineurs de même masse partent à la même vitesse. Le premier s’arrête après 40 m sur une glace lisse ; le second, sur une glace rugueuse, s’arrête quatre fois moins loin, après 10 m. Pour chacun, on étudie le système « patineur, glace et air », qui n’échange rien d’autre.', q: 'Comment se comparent les énergies internes gagnées par les deux systèmes ?', options: [
      V('elles sont égales : chaque patineur perd toute la même énergie cinétique', 'Même Ec au départ, Ec nulle à l’arrêt, et aucun autre échange : ΔU = Ec initiale pour les deux systèmes.'),
      F('elle est plus grande pour le second, car les frottements y sont plus forts', 'Des frottements plus forts raccourcissent la distance, mais l’énergie à dissiper reste la même : c’est l’Ec initiale.'),
      F('elle est plus grande pour le premier, car il glisse plus longtemps', 'La durée ou la distance de glisse ne changent pas l’énergie à dissiper : c’est toujours l’Ec initiale.'),
      F('elle est nulle pour les deux : l’énergie cinétique perdue disparaît', 'L’énergie ne disparaît pas : l’énergie cinétique perdue devient de l’énergie interne.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Etot = Ec + Ep + U est constante pour ce système : ΔU = −ΔEc, et ΔEc est la même pour les deux', 'Les deux patineurs perdent la même énergie cinétique initiale (le sol est horizontal : Ep constante).'),
      F('plus la force de frottement est grande, plus l’énergie dissipée est grande', 'Le travail d’une force vaut F × d : une force plus grande agit sur une distance plus courte, le produit reste égal à Ec initiale.'),
      F('plus la distance parcourue est grande, plus l’énergie dissipée est grande', 'Même raisonnement : une distance plus longue correspond à une force de frottement plus faible, le produit F × d reste égal à Ec initiale.'),
    ] } },
];

export const FRM_VAL = [
  P({ id: 'frm-val-bilan', domaine: DOM, niveau: 1, titre: 'Un chariot qui s’arrête par frottement', plausible: true,
    enonce: 'Un chariot de masse 4,0 kg roule sur un sol horizontal à 3,0 m/s puis s’arrête à cause des frottements. Un élève calcule Ec = ½ × 4,0 × 3,0² = 18 J et en déduit que l’énergie interne du chariot et du sol a augmenté de 18 J.',
    reperes: [['Cycliste de 80 kg à 6 m/s', 'Ec ≈ 1,4×10³ J'], ['Balle de tennis (58 g) à 30 m/s', 'Ec ≈ 26 J']],
    ver: 'Ec = ½ m v² = ½ × 4,0 × 3,0² = 18 J. Le sol est horizontal (Ep constante) et le système {chariot, sol} n’échange rien : l’énergie cinétique perdue devient de l’énergie interne, ΔU = +18 J. L’élève a raison.',
    q2: 'Si le chariot ne ralentissait que jusqu’à 1,5 m/s, de combien l’énergie interne augmenterait-elle ?',
    options: [
      V('de 13,5 J : Ec passe de 18 J à 4,5 J en fin de course', 'À 1,5 m/s, Ec = ½ × 4,0 × 1,5² = 4,5 J. ΔU = 18 − 4,5 = 13,5 J.'),
      F('de 9 J, car la vitesse est divisée par deux donc l’énergie aussi', 'Ec dépend de v² : diviser v par 2 divise Ec par 4 (18 → 4,5 J), donc ΔU = 13,5 J.'),
      F('de 4,5 J, qui est l’énergie cinétique restante', '4,5 J est l’énergie cinétique qui reste ; l’énergie interne gagnée est la différence avec les 18 J du départ.'),
    ],
    estimation: { q: 'Un chariot de 4,0 kg roule à 3,0 m/s. Quel ordre de grandeur attend-on pour son énergie cinétique ?', aide: 'Ec = ½ m v² : calculez d’abord v², puis multipliez par la masse et par ½.', options: [
      V('de l’ordre de 20 J', 'Ec = ½ × 4,0 × 3,0² = 18 J, soit environ 20 J.'),
      F('de l’ordre de 40 J', 'Ce serait m v² = 36 J : le facteur ½ a été oublié.'),
      F('de l’ordre de 6 J', 'Ce serait ½ m v = 6 J : la vitesse n’a pas été élevée au carré.'),
    ] } }),
  P({ id: 'frm-val-chute', domaine: DOM, niveau: 2, titre: 'L’énergie au départ d’une chute', plausible: false,
    enonce: 'Une bille est lâchée sans vitesse ; on néglige les frottements. À un instant de sa chute, elle stocke Ec = 6 J et Ep = 4 J. Un élève affirme : « L’énergie se conserve, donc au départ la bille stockait Ep = 4 J. »',
    reperes: [['Une bille qui tombe', 'elle va de plus en plus vite'], ['Chute sans frottement', 'l’énergie interne ne varie pas']],
    ver: 'Sans frottement, Ec + Ep est constante : 6 + 4 = 10 J. Au départ la vitesse est nulle, donc Ec = 0 et Ep = 10 J, pas 4 J. L’énergie se conserve, mais c’est l’énergie totale qui est constante, pas Ep. Le raisonnement de l’élève n’est pas plausible.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a cru que Ep se conserve seule, alors que c’est Ec + Ep', 'C’est la somme Ec + Ep (avec U constante) qui est conservée : Ep a diminué pendant la chute parce que Ec a augmenté.'),
      F('il a oublié que l’énergie interne de la bille augmente pendant la chute', 'Sans frottement, U ne varie pas : l’erreur n’est pas là, elle porte sur Ep.'),
      F('il a confondu énergie cinétique et énergie potentielle', 'Les deux formes sont bien distinguées ; l’erreur est d’avoir supposé que Ep ne change pas.'),
    ],
    estimation: { q: 'La bille est lâchée sans vitesse. À un instant de sa chute, elle stocke Ec = 6 J et Ep = 4 J. Quel ordre de grandeur attend-on pour son énergie potentielle au départ ?', aide: 'Au départ la bille est immobile : que vaut alors Ec ?', conclusion: 'Au départ, Ep vaut environ 10 J, pas 4 J : l’affirmation de l’élève n’est pas plausible.', options: [
      V('de l’ordre de 10 J : Ec + Ep est constante et Ec est nulle au départ', 'Sans frottement, Ec + Ep = 10 J à tout instant ; au départ Ec = 0, donc Ep = 10 J.'),
      F('de l’ordre de 4 J : l’énergie potentielle ne change pas', 'Ep diminue pendant la chute : elle est convertie en énergie cinétique.'),
      F('de l’ordre de 6 J : c’est l’énergie cinétique gagnée', '6 J est l’énergie cinétique à cet instant, pas l’énergie potentielle du départ.'),
    ] } }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); const dedans = ([k]) => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dedans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dedans)) }; };
const vir = x => String(Number(Number(x).toPrecision(3))).replace('.', ',');
export const FRM_SAPP = [
  {
    id: 'frm-sapp-glisse', schema: () => ({ type: 'mobile', objet: 'bloc', sol: 'sol' }), domaine: DOM, titre: 'Bloc qui ralentit sur un sol horizontal : énergie cinétique et énergie interne', noms: ['Énergie cinétique initiale', 'Énergie interne gagnée'],
    gen: () => { let v0, v1; do { v0 = tire([3, 4, 5, 6]); v1 = tire([1, 2, 3]); } while (v1 >= v0); const dt = tire([1.5, 2.0, 3.0]); return { m: tire([1.0, 2.0, 3.0, 4.0]), v0, v1, d: Math.round((v0 + v1) / 2 * dt * 10) / 10, dt }; },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${vir(p.m)} kg`, 'Masse du bloc', p.m, 'kg'),
        v0: tok(`${p.v0} m/s`, 'Vitesse initiale du bloc', p.v0, 'm/s'),
        v1: tok(`${p.v1} m/s`, 'Vitesse finale du bloc', p.v1, 'm/s'),
        d: tok(`${vir(p.d)} m`, 'Distance parcourue pendant le ralentissement', p.d, 'm'),
        dt: tok(`${vir(p.dt)} s`, 'Durée du ralentissement', p.dt, 's'),
      };
      const debut = ['Un bloc de masse ', T('m'), ' glisse sur un sol horizontal. Sa vitesse passe de ', T('v0'), ' à ', T('v1'), ' en parcourant ', T('d'), ', pendant ', T('dt'), '. '];
      if (q === 0) return { tokens, derivees: ['Ec = ½ × m × v²'], texte: [...debut, 'Quelle est l’énergie cinétique du bloc au départ, en joules ?'], utiles: ['m', 'v0'],
        raisons: { v1: 'La vitesse finale ne sert pas pour l’énergie au départ.', d: 'La distance ne sert pas : l’énergie cinétique dépend de la masse et de la vitesse.', dt: 'La durée ne sert pas pour une énergie cinétique.' },
        cherche: { bonne: 'L’énergie cinétique du bloc au départ (en J)', faux: ['L’énergie interne gagnée par le bloc et le sol (en J)', 'L’énergie cinétique du bloc à la fin (en J)', 'La puissance perdue par le bloc (en W)'] },
        manque: null, solution: { txt: 'Ec = ½ m v0²', val: 0.5 * p.m * p.v0 ** 2, u: 'J' } };
      return { tokens, derivees: ['Ec = ½ × m × v²', 'ΔU = Ec initiale − Ec finale (Ep constante)'], texte: [...debut, 'Quelle est l’énergie interne gagnée par le bloc et le sol, en joules ?'], utiles: ['m', 'v0', 'v1'],
        raisons: { d: 'La distance ne sert pas : on connaît déjà les deux vitesses.', dt: 'La durée ne sert pas pour une énergie.' },
        cherche: { bonne: 'L’énergie interne gagnée par le bloc et le sol (en J)', faux: ['L’énergie cinétique du bloc au départ (en J)', 'L’énergie cinétique restante du bloc (en J)', 'La puissance perdue par le bloc (en W)'] },
        manque: null, solution: { txt: 'ΔU = ½ m v0² − ½ m v1²', val: 0.5 * p.m * (p.v0 ** 2 - p.v1 ** 2), u: 'J' } };
    }),
  },
  {
    id: 'frm-sapp-chute', masquees: [0, 1], domaine: DOM, titre: 'Bille en chute libre : énergie cinétique et vitesse', noms: ['Énergie cinétique à l’instant considéré', 'Vitesse à l’instant considéré'],
    gen: () => { let m, H, dt, Ep0, Ep1; const s3 = x => Number(x.toPrecision(3)); do { m = tire([0.2, 0.5, 1.0, 2.0]); H = tire([1.0, 1.5, 2.0]); dt = tire([0.2, 0.3, 0.4]); Ep0 = s3(m * 9.8 * H); Ep1 = s3(m * 9.8 * (H - 0.5 * 9.8 * dt * dt)); } while (Ep1 < 0.2 * Ep0 || Ep0 - Ep1 < 0.1 * Ep0); return { m, Ep0, Ep1, dt, H }; },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${vir(p.m)} kg`, 'Masse de la bille', p.m, 'kg'),
        Ep0: tok(`${vir(p.Ep0)} J`, 'Énergie potentielle au départ', p.Ep0, 'J'),
        Ep1: tok(`${vir(p.Ep1)} J`, 'Énergie potentielle à l’instant considéré', p.Ep1, 'J'),
        dt: tok(`${vir(p.dt)} s`, 'Durée écoulée depuis le lâcher', p.dt, 's'),
        H: tok(`${vir(p.H)} m`, 'Hauteur de lâcher', p.H, 'm'),
      };
      const debut = ['Une bille de masse ', T('m'), ' est lâchée sans vitesse de ', T('H'), ' de hauteur. Elle stocke ', T('Ep0'), ' d’énergie potentielle au départ ; ', T('dt'), ' plus tard, elle en stocke ', T('Ep1'), '. On néglige les frottements. '];
      if (q === 0) return { tokens, derivees: ['Ec + Ep reste constante (U ne varie pas) ; Ec = 0 au départ', 'Ec = Ep départ − Ep instant'], texte: [...debut, 'Quelle est son énergie cinétique à cet instant, en joules ?'], utiles: ['Ep0', 'Ep1'],
        raisons: { m: 'La masse ne sert pas pour ce bilan d’énergie : elle servira pour la vitesse.', dt: 'La durée ne sert pas : on utilise un bilan d’énergie.', H: 'La hauteur ne sert pas : les énergies sont déjà données.' },
        cherche: { bonne: 'L’énergie cinétique de la bille à cet instant (en J)', faux: ['La vitesse de la bille à cet instant (en m/s)', 'L’énergie interne gagnée par la bille (en J)', 'L’énergie potentielle perdue depuis le départ (en J)'] },
        manque: null, solution: { txt: 'Ec = Ep0 − Ep1', val: p.Ep0 - p.Ep1, u: 'J' } };
      return { tokens, derivees: ['Ec = Ep départ − Ep instant', 'v = sqrt(frac(2 × Ec|m))'], texte: [...debut, 'Quelle est sa vitesse à cet instant, en m/s ?'], utiles: ['m', 'Ep0', 'Ep1'],
        raisons: { dt: 'La durée ne sert pas : la vitesse se déduit de l’énergie cinétique.', H: 'La hauteur ne sert pas : les énergies sont déjà données.' },
        cherche: { bonne: 'La vitesse de la bille à cet instant (en m/s)', faux: ['L’énergie cinétique de la bille à cet instant (en J)', 'La hauteur de la bille à cet instant (en m)', 'L’accélération de la bille (en m/s²)'] },
        manque: null, solution: { txt: 'v = sqrt(frac(2 Ec|m))', val: Math.sqrt(2 * (p.Ep0 - p.Ep1) / p.m), u: 'm/s' } };
    }),
  },
];
