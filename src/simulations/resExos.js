// Exercices ANA, VAL et S'APP de la simulation 343 « Résolution d’un télescope : diffraction et diamètre de l’objectif » (terminale STL, SPCL, Ondes, séquence 15). Préfixe : res-.
// Capacités visées (jamais affichées) : diffraction par une ouverture circulaire θ = 1,22 λ / D ; critère de séparation de deux sources ; choix d’un instrument sur documentation (diamètre, longueur d’onde).
const DOM = 'Résolution d’un télescope';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RES_ANA = [
  { id: 'res-ana-diametre', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, titre: 'Doubler le diamètre du miroir',
    enonce: 'On remplace le miroir d’un télescope par un miroir de diamètre deux fois plus grand, la longueur d’onde observée restant la même.', q: 'Que devient le rayon angulaire θ de la tache de diffraction ?', options: [
      F('il est multiplié par 2', 'θ = 1,22 frac(λ|D) : D est au dénominateur, θ ne peut pas augmenter quand D augmente.'),
      F('il est multiplié par 4', 'Il n’y a pas de carré dans la loi : θ est inversement proportionnel à D.'),
      V('il est divisé par 2', 'θ est inversement proportionnel à D : si D double, θ est divisé par 2.'),
      F('il ne change pas : seule la longueur d’onde compte', 'θ = 1,22 frac(λ|D) dépend du diamètre de l’ouverture.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('un miroir plus grand étale plus la lumière : la tache grossit', 'Une ouverture plus grande diffracte moins : la tache est plus petite.'),
      V('θ = 1,22 frac(λ|D) est inversement proportionnel au diamètre D', 'D double, λ inchangée : θ est divisé par 2.'),
      F('la tache de diffraction ne dépend que de la qualité du miroir', 'Même un miroir parfait donne une tache de diffraction, dont la taille dépend de λ et de D.'),
    ] } },
  { id: 'res-ana-separation', schema: { type: 'resSchema', type2: 'deux' }, domaine: DOM, titre: 'Séparer deux étoiles voisines avec un petit miroir',
    enonce: 'Un télescope sépare tout juste deux étoiles de même éclat : leur écart angulaire α est un peu supérieur au rayon angulaire θ de la tache de diffraction. On le remplace par un télescope de diamètre deux fois plus petit, à la même longueur d’onde.', q: 'Que voit-on dans le plan image avec le petit télescope ?', options: [
      F('toujours deux taches distinctes, car les étoiles sont deux sources différentes', 'Les taches de diffraction s’élargissent avec un petit miroir et finissent par se recouvrir.'),
      V('une seule tache : les deux taches de diffraction se confondent', 'θ double : il devient supérieur à α, le critère de séparation n’est plus satisfait.'),
      F('deux taches plus petites, mais bien séparées', 'Un miroir plus petit diffracte davantage : les taches sont plus grandes, pas plus petites.'),
      F('une seule tache, plus étroite que celle d’une étoile seule', 'Les deux taches s’additionnent : on obtient une tache plus large, jamais plus étroite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('les deux étoiles restent des sources distinctes : elles se voient toujours séparées', 'Que les sources soient distinctes n’empêche pas leurs images de se recouvrir si θ dépasse α.'),
      V('θ = 1,22 frac(λ|D) double : il passe au-dessus de α, les deux taches se recouvrent', 'On ne sépare les deux astres que si α est au moins égal à θ.'),
      F('θ diminue avec le diamètre, donc les taches sont plus petites', 'θ augmente quand D diminue : θ est inversement proportionnel à D.'),
    ] } },
  { id: 'res-ana-infrarouge', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, titre: 'Observer dans l’infrarouge',
    enonce: 'On observe le même astre avec un même télescope, d’abord en lumière visible, puis dans l’infrarouge, de longueur d’onde plus grande.', q: 'Comment se compare la résolution angulaire dans l’infrarouge ?', options: [
      F('meilleure, car le rayonnement infrarouge traverse mieux l’instrument', 'La résolution est fixée par la diffraction : θ = 1,22 frac(λ|D), sans lien avec la transparence.'),
      F('identique, car le diamètre du miroir n’a pas changé', 'θ = 1,22 frac(λ|D) dépend aussi de λ : il augmente avec la longueur d’onde.'),
      F('meilleure, car θ est inversement proportionnel à λ', 'θ est proportionnel à λ et non inversement : plus λ est grande, plus la tache est large.'),
      V('moins bonne : la tache de diffraction est plus grande', 'θ est proportionnel à λ : une longueur d’onde plus grande donne une tache plus grande, donc une moins bonne séparation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une longueur d’onde plus grande contourne mieux les détails : on voit plus fin', 'La diffraction étale davantage l’image quand λ augmente : on voit moins fin.'),
      V('θ = 1,22 frac(λ|D) est proportionnel à λ : à D fixé, λ plus grande donne θ plus grand', 'La tache est plus large : deux astres proches se confondent plus facilement.'),
      F('la résolution ne dépend que du diamètre D, pas de la lumière', 'θ dépend de λ autant que de D.'),
    ] } },
];

export const RES_VAL = [
  P({ id: 'res-val-theta', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, niveau: 2, titre: 'Rayon de la tache de diffraction', plausible: false,
    enonce: 'Un télescope de diamètre D = 0,20 m observe une étoile en lumière de longueur d’onde λ = 550 nm. Un élève calcule θ = 1,22 × frac(0,20|550 × 10⁻⁹) et annonce θ = 4,4 × 10⁵ rad.',
    reperes: [['Tour complet', '2π, soit environ 6 rad'], ['Diamètre apparent de la Lune', 'environ 9 × 10⁻³ rad']],
    estimation: { q: 'Le rayon angulaire d’une tache de diffraction d’un télescope est un tout petit angle. Quel ordre de grandeur attend-on ici ?', aide: 'Comparez avec la Lune (9 × 10⁻³ rad) : un télescope doit séparer des détails bien plus petits que la Lune entière.', conclusion: 'On attend un angle de l’ordre de quelques microradians (10⁻⁶ rad). Une valeur de 4,4 × 10⁵ rad (des dizaines de milliers de tours) n’a pas de sens.', options: [
      F('de l’ordre de 10⁵ rad', 'Un tel angle dépasse largement un tour complet (6 rad) : il n’a pas de sens physique.'),
      V('de l’ordre de 10⁻⁶ rad', 'λ est de l’ordre du demi-micromètre et D de l’ordre de 0,1 m : le rapport est de l’ordre de quelques 10⁻⁶.'),
      F('de l’ordre de 10⁻¹² rad', 'Ce serait un angle bien plus petit que ce que permet la diffraction avec ces valeurs.'),
    ] },
    ver: 'La loi est θ = 1,22 frac(λ|D) = 3,4 × 10⁻⁶ rad. L’élève a inversé le rapport : un angle de plusieurs centaines de milliers de radians n’a pas de sens.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié de convertir D en nanomètres', 'La conversion à faire est celle de λ en mètres ; D est déjà en mètres.'),
      F('il a oublié que θ dépend aussi de la distance de l’étoile', 'La diffraction ne dépend pas de la distance de l’étoile, mais de λ et de D.'),
      V('il a calculé frac(D|λ) au lieu de frac(λ|D)', 'θ = 1,22 frac(λ|D) : la longueur d’onde est au numérateur.'),
    ] }),
  P({ id: 'res-val-oeil', schema: { type: 'resSchema', type2: 'deux' }, domaine: DOM, niveau: 2, titre: 'Séparer deux étoiles à l’œil nu', plausible: true,
    enonce: 'Deux étoiles sont séparées par un angle de 5,0 × 10⁻⁴ rad. Un élève affirme : « Je vois nettement deux étoiles distinctes à l’œil nu. »',
    reperes: [['Pouvoir séparateur de l’œil', 'environ 3 × 10⁻⁴ rad'], ['Diamètre apparent de la Lune', 'environ 9 × 10⁻³ rad']],
    estimation: { q: 'L’écart des deux étoiles est-il plus petit ou plus grand que le pouvoir séparateur de l’œil ? Que prévoit-on d’observer ?', aide: 'Comparez 5,0 × 10⁻⁴ rad et 3 × 10⁻⁴ rad.', conclusion: 'L’écart (5 × 10⁻⁴ rad) dépasse le pouvoir séparateur de l’œil (3 × 10⁻⁴ rad) : on voit deux étoiles. L’affirmation est plausible.', options: [
      F('un seul point lumineux', 'Les deux étoiles se confondraient si leur écart était inférieur au pouvoir séparateur de l’œil.'),
      V('deux points lumineux distincts', 'L’écart est supérieur au pouvoir séparateur : les deux images tombent sur des zones différentes de la rétine.'),
      F('deux points impossibles à distinguer de l’éclat', 'Le critère de séparation porte sur l’écart angulaire, pas sur l’éclat.'),
    ] },
    ver: 'L’œil sépare deux astres si α ≥ ε. Ici α = 5,0 × 10⁻⁴ rad est supérieur à ε ≈ 3 × 10⁻⁴ rad : les deux étoiles sont vues séparées.',
    q2: 'Pourquoi l’affirmation est-elle cohérente ?',
    options: [
      F('l’œil ne peut séparer que des astres d’éclat très différent', 'Le critère de séparation porte sur l’écart angulaire, pas sur l’éclat.'),
      V('α est supérieur au pouvoir séparateur de l’œil', 'α ≥ ε : les deux images ne se recouvrent pas sur la rétine.'),
      F('il faudrait que α soit inférieur à ε', 'C’est l’inverse : on sépare quand α est supérieur ou égal à ε.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const RES_SAPP = [
  {
    id: 'res-sapp-theta', schema: () => ({ type: 'resSchema', type2: 'airy' }), domaine: DOM, titre: 'Tache de diffraction d’un télescope', noms: ['Rayon angulaire de la tache de diffraction', 'Diamètre minimal du miroir'],
    gen: () => { const D = tire([0.10, 0.15, 0.20, 0.25, 0.30]), lam = tire([450, 550, 650]), al = tire([2, 3, 4, 5]), f = tire([800, 1000, 1200]); return { D, lam, al, f, D0: tire([5, 8, 10]), th: 1.22 * lam * 1e-9 / D * 1e6, Dm: 1.22 * lam * 1e-9 / (al * 1e-6) * 100 }; },
    build: epure((p, q) => {
      const tokens = {
        D: tok(`${(p.D * 100).toFixed(0)} cm`, 'Diamètre de l’ouverture du télescope (son miroir)', p.D * 100, 'cm'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'),
        al: tok(`${p.al} µrad`, 'Écart angulaire entre les deux étoiles', p.al, 'µrad'), f: tok(`${p.f} mm`, 'Distance focale du miroir', p.f, 'mm'),
        D0: tok(`${p.D0} cm`, 'Diamètre du télescope actuel', p.D0, 'cm'),
      };
      return q === 0
        ? { tokens, derivees: ['θ = 1,22 frac(λ|D)'], texte: ['Un télescope a un miroir de ', T('D'), ' de diamètre et de ', T('f'), ' de distance focale. Il observe une étoile double, séparée par ', T('al'), ', en lumière de longueur d’onde ', T('lam'), '. Quel est le rayon angulaire de la tache de diffraction ?'], utiles: ['D', 'lam'],
          raisons: { f: 'La distance focale ne change pas l’angle de diffraction : θ ne dépend que de λ et de D.', al: 'L’écart des deux étoiles ne fixe pas la taille de la tache : celle-ci ne dépend que de λ et de D.' }, cherche: { bonne: 'Le rayon angulaire de la tache de diffraction', faux: ['Le grossissement du télescope', 'La taille de l’image intermédiaire', 'L’écart angulaire entre deux astres'] }, manque: null, solution: { txt: 'θ = 1,22 frac(λ|D)', val: p.th, u: 'µrad' } }
        : { tokens, derivees: ['D = 1,22 frac(λ|α)'], texte: ['Un télescope actuel de ', T('D0'), ' de diamètre ne sépare pas deux étoiles distantes de ', T('al'), ', en lumière de longueur d’onde ', T('lam'), '. On le remplace par un télescope de ', T('f'), ' de distance focale. Quel diamètre minimal de miroir faut-il ?'], utiles: ['al', 'lam'],
          raisons: { f: 'La distance focale ne fixe pas la résolution : seul le diamètre compte.', D0: 'Le diamètre du télescope actuel ne fixe pas celui du nouveau : on cherche le diamètre qui permet de séparer les étoiles.' }, cherche: { bonne: 'Le diamètre minimal du miroir', faux: ['Le grossissement minimal du télescope', 'Le rayon de la tache de diffraction', 'La distance focale minimale du miroir'] }, manque: null, solution: { txt: 'D = 1,22 frac(λ|α)', val: p.Dm, u: 'cm' } };
    }),
  },
  {
    id: 'res-sapp-oeil', schema: () => ({ type: 'resSchema', type2: 'deux' }), domaine: DOM, titre: 'Séparer deux étoiles avec l’œil', noms: ['Grossissement minimal', 'Écart angulaire minimal séparable'],
    gen: () => { const al = tire([2, 4, 5, 6, 10]), D = tire([0.10, 0.15, 0.20, 0.30]), lam = tire([550, 650, 2200]), f1 = tire([800, 1000, 1200]); return { al, D, lam, f1, G: 300 / al, am: 1.22 * lam * 1e-9 / D * 1e6 }; },
    build: epure((p, q) => {
      const tokens = {
        al: tok(`${p.al} µrad`, 'Écart angulaire entre les deux étoiles', p.al, 'µrad'), D: tok(`${(p.D * 100).toFixed(0)} cm`, 'Diamètre de l’ouverture du télescope (son miroir)', p.D * 100, 'cm'),
        lam: tok(p.lam > 1000 ? `${(p.lam / 1000).toString().replace('.', ',')} µm` : `${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'), f1: tok(`${p.f1} mm`, 'Distance focale du miroir', p.f1, 'mm'),
        eps: tok('3 × 10⁻⁴ rad', 'Pouvoir séparateur de l’œil', 300, 'µrad'),
      };
      return q === 0
        ? { tokens, derivees: ['G = frac(ε|α)'], texte: ['Deux étoiles sont séparées par ', T('al'), '. Un télescope les sépare. L’œil a un pouvoir séparateur de ', T('eps'), '. Le miroir a ', T('D'), ' de diamètre et ', T('f1'), ' de distance focale. Quel grossissement minimal permet à l’œil de les voir séparées ?'], utiles: ['al', 'eps'],
          raisons: { D: 'Le diamètre fixe si le télescope sépare les étoiles, non le grossissement nécessaire à l’œil.', f1: 'La focale du miroir ne suffit pas : le grossissement dépend aussi de l’oculaire.' }, cherche: { bonne: 'Le grossissement minimal pour que l’œil sépare les deux étoiles', faux: ['Le diamètre minimal du miroir', 'Le rayon de la tache de diffraction', 'La distance focale de l’oculaire'] }, manque: null, solution: { txt: 'G = frac(ε|α)', val: p.G, u: '' } }
        : { tokens, derivees: ['θ = 1,22 frac(λ|D)'], texte: ['Un télescope de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale observe en lumière de longueur d’onde ', T('lam'), '. Deux étoiles voisines sont séparées par ', T('al'), '. Quel est le plus petit écart angulaire que ce télescope peut séparer ?'], utiles: ['D', 'lam'],
          raisons: { al: 'L’écart des deux étoiles étudiées ne fixe pas la limite de l’instrument.', f1: 'La focale ne détermine pas la limite de diffraction.' }, cherche: { bonne: 'Le plus petit écart angulaire séparable par le télescope', faux: ['Le grossissement minimal du télescope', 'Le diamètre minimal du miroir', 'Le pouvoir séparateur de l’œil'] }, manque: null, solution: { txt: 'θ = 1,22 frac(λ|D)', val: p.am, u: 'µrad' } };
    }),
  },
];
