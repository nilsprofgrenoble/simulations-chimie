// Exercices ANA, VAL et S'APP de la simulation 343 « Résolution d’un télescope : diffraction et diamètre de l’objectif » (terminale STL, SPCL, Ondes, séquence 15). Préfixe : res-.
// Capacités visées (jamais affichées) : diffraction par une ouverture circulaire θ = 1,22 λ / D ; critère de séparation de deux sources ; choix d’un instrument sur documentation (diamètre, longueur d’onde).
const DOM = 'Résolution d’un télescope';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const RES_ANA = [
  { id: 'res-ana-tache', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, titre: 'Image d’une étoile à travers un télescope',
    enonce: 'Une étoile, quasi ponctuelle, est observée avec un télescope. L’objectif est de diamètre D et la lumière est quasi monochromatique.', q: 'Que voit-on dans le plan où se forme l’image ?', options: [
      F('un point lumineux, car l’étoile est ponctuelle et le miroir est parfait', 'Même avec un miroir parfait, la diffraction par l’ouverture étale l’image : on obtient une tache.'),
      F('une tache d’autant plus grande que le diamètre D est grand', 'Plus l’ouverture est grande, moins la diffraction est marquée : la tache rétrécit quand D augmente.'),
      V('une tache de diffraction, plus petite si D augmente', 'La diffraction par l’ouverture circulaire donne une tache de rayon angulaire θ = 1,22 λ / D.'),
      F('une tache dont la taille ne dépend que de la longueur d’onde', 'θ = 1,22 λ / D dépend à la fois de λ et du diamètre D de l’ouverture.'),
    ] },
  { id: 'res-ana-diametre', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, titre: 'Doubler le diamètre du miroir',
    enonce: 'On remplace le miroir d’un télescope par un miroir de diamètre deux fois plus grand, la longueur d’onde observée restant la même.', q: 'Que devient le rayon angulaire θ de la tache de diffraction ?', options: [
      F('il est multiplié par 2', 'θ = 1,22 λ / D : D est au dénominateur, θ ne peut pas augmenter quand D augmente.'),
      F('il est multiplié par 4', 'Il n’y a pas de carré dans la loi : θ est inversement proportionnel à D.'),
      F('il ne change pas : seule la longueur d’onde compte', 'θ = 1,22 λ / D dépend du diamètre de l’ouverture.'),
      V('il est divisé par 2', 'θ est inversement proportionnel à D : si D double, θ est divisé par 2.'),
    ] },
  { id: 'res-ana-separation', schema: { type: 'resSchema', type2: 'deux' }, domaine: DOM, titre: 'Séparer deux étoiles voisines',
    enonce: 'Deux étoiles de même éclat sont séparées par un angle α. Le rayon angulaire de la tache de diffraction du télescope vaut θ, avec α < θ.', q: 'Que voit-on dans le plan image ?', options: [
      F('deux taches bien distinctes, car les étoiles sont deux sources différentes', 'Les deux taches de diffraction se recouvrent largement quand α < θ.'),
      F('une seule tache, plus étroite que celle d’une étoile seule', 'Les deux taches s’additionnent : on obtient une tache plus large et plus lumineuse, jamais plus étroite.'),
      V('une seule tache : les deux taches de diffraction se confondent', 'Pour α < θ, le critère de séparation n’est pas satisfait : on ne distingue pas les deux astres.'),
      F('deux taches séparées par des franges d’interférence', 'Deux étoiles sont des sources indépendantes : les intensités s’ajoutent, sans interférences.'),
    ] },
  { id: 'res-ana-infrarouge', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, titre: 'Observer dans l’infrarouge',
    enonce: 'On observe le même astre avec un même télescope, d’abord en lumière visible, puis dans l’infrarouge, de longueur d’onde plus grande.', q: 'Comment se compare la résolution angulaire dans l’infrarouge ?', options: [
      F('meilleure, car le rayonnement infrarouge traverse mieux l’instrument', 'La résolution est fixée par la diffraction : θ = 1,22 λ / D, sans lien avec la transparence.'),
      V('moins bonne : la tache de diffraction est plus grande', 'θ est proportionnel à λ : une longueur d’onde plus grande donne une tache plus grande, donc une moins bonne séparation.'),
      F('identique, car le diamètre du miroir n’a pas changé', 'θ = 1,22 λ / D dépend aussi de λ : il augmente avec la longueur d’onde.'),
      F('meilleure, car θ est inversement proportionnel à λ', 'θ est proportionnel à λ et non inversement : plus λ est grande, plus la tache est large.'),
    ] },
];

export const RES_VAL = [
  P({ id: 'res-val-theta', schema: { type: 'resSchema', type2: 'airy' }, domaine: DOM, niveau: 2, titre: 'Rayon de la tache de diffraction', plausible: false,
    enonce: 'Un télescope de diamètre D = 0,20 m observe une étoile en lumière de longueur d’onde λ = 550 nm. Un élève calcule θ = 1,22 × 0,20 / (550 × 10⁻⁹) et annonce θ = 4,4 × 10⁵ rad.',
    reperes: [['Diamètre', 'D = 0,20 m'], ['Longueur d’onde', 'λ = 550 nm'], ['Résultat annoncé', 'θ = 4,4 × 10⁵ rad']],
    ver: 'La loi est θ = 1,22 λ / D = 3,4 × 10⁻⁶ rad. L’élève a inversé le rapport : un angle de plusieurs centaines de milliers de radians n’a pas de sens.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a calculé D / λ au lieu de λ / D', 'θ = 1,22 λ / D : la longueur d’onde est au numérateur.'),
      F('il a oublié de convertir D en nanomètres', 'La conversion à faire est celle de λ en mètres ; D est déjà en mètres.'),
      F('il a oublié que θ dépend aussi de la distance de l’étoile', 'La diffraction ne dépend pas de la distance de l’étoile, mais de λ et de D.'),
    ] }),
  P({ id: 'res-val-oeil', schema: { type: 'resSchema', type2: 'deux' }, domaine: DOM, niveau: 2, titre: 'Séparer deux étoiles à l’œil nu', plausible: false,
    enonce: 'Deux étoiles sont séparées par un angle de 1,0 × 10⁻⁴ rad. Un élève affirme : « Mon œil, dont le pouvoir séparateur est de 3 × 10⁻⁴ rad, voit nettement deux étoiles distinctes. »',
    reperes: [['Écart angulaire', 'α = 1,0 × 10⁻⁴ rad'], ['Pouvoir séparateur de l’œil', 'ε = 3 × 10⁻⁴ rad']],
    ver: 'L’œil sépare deux astres si α ≥ ε. Ici α = 1 × 10⁻⁴ rad est inférieur à ε : les deux étoiles se confondent.',
    q2: 'Pourquoi l’affirmation est-elle fausse ?',
    options: [
      F('l’œil ne peut séparer que des astres d’éclat très différent', 'Le critère de séparation porte sur l’écart angulaire, pas sur l’éclat.'),
      F('il faudrait que α soit inférieur à ε', 'C’est l’inverse : on sépare quand α est supérieur ou égal à ε.'),
      V('α est inférieur au pouvoir séparateur de l’œil', 'α < ε : les deux images se recouvrent sur la rétine, on voit un seul point.'),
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
    gen: () => { const D = tire([0.10, 0.15, 0.20, 0.25, 0.30]), lam = tire([450, 550, 650]), al = tire([2, 3, 4, 5]), f = tire([800, 1000, 1200]); return { D, lam, al, f, th: 1.22 * lam * 1e-9 / D * 1e6, Dm: 1.22 * lam * 1e-9 / (al * 1e-6) * 100 }; },
    build: epure((p, q) => {
      const tokens = {
        D: tok(`${(p.D * 100).toFixed(0)} cm`, 'Diamètre du miroir', p.D * 100, 'cm'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'),
        al: tok(`${p.al} µrad`, 'Écart angulaire entre les deux étoiles', p.al, 'µrad'), f: tok(`${p.f} mm`, 'Distance focale du miroir', p.f, 'mm'),
      };
      return q === 0
        ? { tokens, derivees: ['θ = 1,22 frac(λ|D)'], texte: ['Un télescope a un miroir de ', T('D'), ' de diamètre et de ', T('f'), ' de distance focale. Il observe une étoile en lumière de longueur d’onde ', T('lam'), '. Quel est le rayon angulaire de la tache de diffraction ?'], utiles: ['D', 'lam'],
          raisons: { f: 'La distance focale ne change pas l’angle de diffraction : θ ne dépend que de λ et de D.' }, cherche: { bonne: 'Le rayon angulaire de la tache de diffraction', faux: ['Le grossissement du télescope', 'La taille de l’image intermédiaire', 'L’écart angulaire entre deux astres'] }, manque: null, solution: { txt: '1,22 frac(λ|D)', val: p.th, u: 'µrad' } }
        : { tokens, derivees: ['D = 1,22 frac(λ|α)'], texte: ['On veut séparer deux étoiles distantes de ', T('al'), ' en lumière de longueur d’onde ', T('lam'), ', avec un télescope de ', T('f'), ' de distance focale. Quel est le diamètre minimal du miroir ?'], utiles: ['al', 'lam'],
          raisons: { f: 'La distance focale ne fixe pas la résolution : seul le diamètre compte.' }, cherche: { bonne: 'Le diamètre minimal du miroir', faux: ['Le grossissement minimal du télescope', 'Le rayon de la tache de diffraction', 'La distance focale minimale du miroir'] }, manque: null, solution: { txt: '1,22 frac(λ|α)', val: p.Dm, u: 'cm' } };
    }),
  },
  {
    id: 'res-sapp-oeil', schema: () => ({ type: 'resSchema', type2: 'deux' }), domaine: DOM, titre: 'Séparer deux étoiles avec l’œil', noms: ['Grossissement minimal', 'Écart angulaire minimal séparable'],
    gen: () => { const al = tire([2, 4, 5, 6, 10]), D = tire([0.10, 0.15, 0.20, 0.30]), lam = tire([550, 650, 2200]), f1 = tire([800, 1000, 1200]); return { al, D, lam, f1, G: 300 / al, am: 1.22 * lam * 1e-9 / D * 1e6 }; },
    build: epure((p, q) => {
      const tokens = {
        al: tok(`${p.al} µrad`, 'Écart angulaire entre les deux étoiles', p.al, 'µrad'), D: tok(`${(p.D * 100).toFixed(0)} cm`, 'Diamètre du miroir', p.D * 100, 'cm'),
        lam: tok(p.lam > 1000 ? `${(p.lam / 1000).toString().replace('.', ',')} µm` : `${p.lam} nm`, 'Longueur d’onde de la lumière', p.lam, 'nm'), f1: tok(`${p.f1} mm`, 'Distance focale du miroir', p.f1, 'mm'),
        eps: tok('3 × 10⁻⁴ rad', 'Pouvoir séparateur de l’œil', 300, 'µrad'),
      };
      return q === 0
        ? { tokens, derivees: ['G = frac(ε|α)'], texte: ['Deux étoiles sont séparées par ', T('al'), '. Un télescope les sépare. L’œil a un pouvoir séparateur de ', T('eps'), '. Le miroir a ', T('D'), ' de diamètre et ', T('f1'), ' de distance focale. Quel grossissement minimal permet à l’œil de les voir séparées ?'], utiles: ['al', 'eps'],
          raisons: { D: 'Le diamètre fixe si le télescope sépare les étoiles, non le grossissement nécessaire à l’œil.', f1: 'La focale du miroir ne suffit pas : le grossissement dépend aussi de l’oculaire.' }, cherche: { bonne: 'Le grossissement minimal pour que l’œil sépare les deux étoiles', faux: ['Le diamètre minimal du miroir', 'Le rayon de la tache de diffraction', 'La distance focale de l’oculaire'] }, manque: null, solution: { txt: 'frac(ε|α)', val: p.G, u: '' } }
        : { tokens, derivees: ['θ = 1,22 frac(λ|D)'], texte: ['Un télescope de ', T('D'), ' de diamètre et de ', T('f1'), ' de distance focale observe en lumière de longueur d’onde ', T('lam'), '. Deux étoiles voisines sont séparées par ', T('al'), '. Quel est le plus petit écart angulaire que ce télescope peut séparer ?'], utiles: ['D', 'lam'],
          raisons: { al: 'L’écart des deux étoiles étudiées ne fixe pas la limite de l’instrument.', f1: 'La focale ne détermine pas la limite de diffraction.' }, cherche: { bonne: 'Le plus petit écart angulaire séparable par le télescope', faux: ['Le grossissement minimal du télescope', 'Le diamètre minimal du miroir', 'Le pouvoir séparateur de l’œil'] }, manque: null, solution: { txt: '1,22 frac(λ|D)', val: p.am, u: 'µrad' } };
    }),
  },
];
