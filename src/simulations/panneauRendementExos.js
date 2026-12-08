// Exercices ANA (prévoir sans calculer), VAL (plausible ?) et S'APP (repérer les données utiles) de la simulation 228 « Rendement d'un panneau photovoltaïque : bilan et facteurs limitants » (TSTL, PCM, Énergie et ondes).
// Préfixe d'identifiants : pvr- ; domaine : « Panneau photovoltaïque : rendement et bilan énergétique ». Branchés dans AtelierAnalyserBanque.js, AtelierValiderBanque.js et AtelierDonneesBanque.js ; les familles REA sont dans AtelierRealiserBanque.jsx.
// Capacités visées (jamais affichées) : relation entre flux énergétique et éclairement (Φ = E × S) ; estimer le rendement d'un panneau photovoltaïque à partir de données fournies et identifier les facteurs limitants ; bilan énergétique d'un panneau.
// Aucune situation du Moodle : valeurs inventées pour ces exercices.
const DOM = 'Panneau photovoltaïque : rendement et bilan énergétique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const PVR_ANA = [
  { id: 'pvr-ana-surface', domaine: DOM, titre: 'Un panneau de surface double',
    enonce: 'Deux panneaux photovoltaïques, fabriqués avec les mêmes cellules, sont éclairés de la même façon sous 800 W/m². Le deuxième a une surface deux fois plus grande que le premier. Les deux fonctionnent à leur puissance maximale.', q: 'Que deviennent la puissance lumineuse reçue et le rendement avec le deuxième panneau ?', options: [
      V('la puissance lumineuse reçue double, le rendement reste le même', 'Plum = E × S double avec S ; la puissance électrique double aussi, donc le rapport ne change pas.'),
      F('la puissance lumineuse reçue et le rendement doublent tous deux', 'Erreur : croire que le rendement suit la taille. Le rendement est un rapport de deux puissances.'),
      F('la puissance lumineuse reçue double, le rendement est divisé par 2', 'Erreur : oublier que la puissance électrique double elle aussi, avec des cellules identiques.'),
      F('la puissance lumineuse reçue est la même, car l’éclairement est le même', 'Erreur : confondre éclairement (par m²) et puissance reçue (sur toute la surface).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Plum = E × S double avec S, et Pél double aussi : leur rapport est inchangé', 'Mêmes cellules, même éclairement : même rendement.'),
      F('un panneau plus grand convertit mieux la lumière', 'Erreur : le rendement dépend de la technologie des cellules, pas de la taille du panneau.'),
      F('l’éclairement est une puissance, donc il double avec la surface', 'Erreur : l’éclairement est une puissance par unité de surface ; il est le même ici.'),
    ] } },
  { id: 'pvr-ana-eclair', domaine: DOM, titre: 'Moins de lumière sur le même panneau',
    enonce: 'Un panneau photovoltaïque est éclairé sous 1000 W/m², puis on réduit l’éclairement à 500 W/m². La température est la même. Dans les deux cas, la résistance branchée est choisie pour obtenir la puissance électrique maximale.', q: 'Comment évoluent la puissance électrique fournie et le rendement ?', options: [
      V('la puissance électrique baisse de moitié, le rendement varie peu', 'Pél maximale est à peu près proportionnelle à la lumière reçue : le rapport varie peu.'),
      F('la puissance électrique et le rendement sont divisés par 2', 'Erreur : oublier que Plum est divisée par 2 aussi. Le rendement est un rapport.'),
      F('la puissance électrique ne change pas, le rendement double', 'Erreur : croire que le panneau fournit la même électricité avec moins de lumière.'),
      F('la puissance électrique est divisée par 4, le rendement par 2', 'Erreur : faire intervenir un carré, alors que Pél varie à peu près comme l’éclairement.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Pél et Plum sont toutes deux à peu près divisées par 2 : leur rapport varie peu', 'Le rendement η = frac(Pél|Plum).'),
      F('le rendement est la puissance électrique fournie, il est donc divisé par 2', 'Erreur : le rendement est un rapport sans unité, pas une puissance.'),
      F('quand il y a moins de lumière, chaque cellule convertit beaucoup mieux', 'Erreur : le rendement varie peu avec l’éclairement dans ce domaine.'),
    ] } },
  { id: 'pvr-ana-charge', domaine: DOM, titre: 'Une charge trop grande',
    enonce: 'Un panneau photovoltaïque est éclairé sous 600 W/m². Il alimente une résistance choisie pour obtenir sa puissance maximale. On remplace cette résistance par une résistance beaucoup plus grande, sans changer l’éclairement.', q: 'Que deviennent la puissance lumineuse reçue et le rendement ?', options: [
      V('la lumière reçue ne change pas, le rendement baisse fortement', 'Plum = E × S ne dépend pas de la résistance. Le courant devient faible : Pél = U × I diminue.'),
      F('la lumière reçue diminue, le rendement ne change pas', 'Erreur : croire que la charge électrique agit sur la lumière reçue. De quoi dépend Plum ?'),
      F('la lumière reçue et le rendement ne changent pas, car E est constant', 'Erreur : oublier que le rendement dépend aussi de Pél, donc du point de fonctionnement.'),
      F('le rendement augmente, car la tension du panneau est plus grande', 'Erreur : ne regarder que la tension. Pél est le produit U × I, et I a beaucoup changé.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('avec une charge trop grande, le courant chute : U × I diminue alors que Plum est inchangée', 'Hors du point de puissance maximale, Pél diminue.'),
      F('une charge plus grande absorbe plus de lumière', 'Erreur : une résistance électrique ne reçoit pas de lumière.'),
      F('le panneau fournit toujours la même puissance, quelle que soit la charge', 'Erreur : la puissance fournie dépend de la charge branchée.'),
    ] } },
];

// ───────────── VAL : plausible ? ─────────────
export const PVR_VAL = [
  P({ id: 'pvr-val-sup100', domaine: DOM, niveau: 1, titre: 'Un rendement supérieur à 100 %', plausible: false,
    enonce: 'Un élève éclaire un panneau photovoltaïque de 25 cm² sous 800 W/m². Il mesure, à la meilleure résistance, une puissance électrique fournie de 2,6 W. Il en déduit : « le panneau fonctionne avec un rendement de 130 % ».',
    reperes: [['Rendement des panneaux au silicium du commerce', '≈ 15 à 25 %'], ['1 cm²', '10⁻⁴ m²']],
    estimation: { q: 'Quelle puissance électrique maximale attend-on d’un tel panneau ?', aide: 'Calculez d’abord la puissance lumineuse reçue (surface en m²), puis appliquez le rendement d’un panneau courant.', conclusion: 'La puissance annoncée (2,6 W) est plus de cinq fois supérieure à l’ordre de grandeur attendu (0,3 à 0,5 W) : elle n’est pas plausible.', options: [
      V('de l’ordre de 0,3 à 0,5 W', 'Le panneau reçoit environ 2 W de lumière : de 15 à 25 % de 2 W.'),
      F('de l’ordre de 2,6 W', 'Ce serait plus que la lumière reçue : aucun panneau ne fournit plus d’énergie qu’il n’en reçoit.'),
      F('de l’ordre de 0,03 W', 'Ce serait un rendement de 1,5 % : bien trop faible pour un panneau courant.'),
    ] },
    ver: 'La lumière reçue est Plum = 800 × 0,0025 = 2,0 W. Une puissance électrique de 2,6 W dépasserait la puissance reçue : le rendement serait de 130 %, impossible. La mesure ou le calcul est faux.',
    q2: 'Quelle est la cause d’erreur la plus probable ?',
    options: [
      V('la surface est restée en cm², ou la mesure de U × I est incorrecte', 'Un rendement supérieur à 100 % signale une erreur de calcul ou de mesure (surface en cm² non convertie, courant en mA…) : l’énergie ne peut pas être créée.'),
      F('le panneau fonctionne bien : un bon panneau dépasse parfois 100 %', 'Aucun panneau n’a un rendement supérieur à 100 % : il fournirait plus d’énergie qu’il n’en reçoit.'),
      F('l’éclairement a augmenté pendant la mesure, ce qui fait monter le rendement', 'Si l’éclairement augmente, Plum augmente aussi : le rapport reste inférieur à 100 %.'),
    ] }),
  P({ id: 'pvr-val-eta', domaine: DOM, niveau: 2, titre: 'Rendement mesuré sur un panneau de laboratoire', plausible: true,
    enonce: 'Un panneau de 37,5 cm² est éclairé sous 1000 W/m². À la résistance qui donne la puissance maximale, un voltmètre indique U = 3,1 V et un ampèremètre I = 187 mA. L’élève calcule un rendement d’environ 15 %.',
    reperes: [['Rendement des panneaux au silicium du commerce', '≈ 15 à 25 %'], ['Rendement des meilleures cellules en laboratoire', '< 50 %']],
    estimation: { q: 'Quel ordre de grandeur de rendement attend-on pour un panneau au silicium qui fonctionne bien ?', aide: 'Comparez avec les rendements usuels des panneaux du commerce.', conclusion: 'Le rendement annoncé (15 %) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      V('de l’ordre de 15 à 25 %', 'C’est la gamme des panneaux au silicium courants.'),
      F('de l’ordre de 80 à 90 %', 'Aucun panneau n’approche ces valeurs ; l’essentiel de la lumière est perdu, surtout en chaleur.'),
      F('de l’ordre de 1 à 2 %', 'Ce serait un panneau quasi inutilisable, très loin des valeurs courantes.'),
    ] },
    ver: 'Plum = 1000 × 0,00375 = 3,75 W ; Pél = 3,1 × 0,187 ≈ 0,58 W ; η = frac(0,58|3,75) ≈ 0,155, soit environ 15 %. Cette valeur est plausible pour un panneau au silicium.',
    q2: 'Quelle part de la lumière reçue est alors perdue ?',
    options: [
      V('environ 85 % de la lumière reçue, surtout en chaleur', 'pertes = Plum − Pél ≈ 3,75 − 0,58 ≈ 3,17 W, soit environ 85 %.'),
      F('environ 15 %, c’est la valeur du rendement', 'Erreur : prendre la part convertie pour la part perdue.'),
      F('aucune, car le rendement est faible mais l’énergie est conservée', 'Erreur : confondre conservation de l’énergie et absence de pertes. L’énergie part sous forme de chaleur.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const virg = (x, d) => Number(x).toFixed(d).replace('.', ',');
export const PVR_SAPP = [
  {
    id: 'pvr-sapp-rendement', domaine: DOM, titre: 'Rendement d’un panneau éclairé', noms: ['Puissance lumineuse reçue', 'Rendement du panneau'],
    gen: () => {
      const S = tire([25, 37.5, 50]), E = tire([600, 800, 1000]), Pl = E * S / 1e4, U = tire([1.6, 2.2, 2.8, 3.1, 3.4, 3.8]);
      const I = Math.max(20, Math.round(tire([0.08, 0.1, 0.12, 0.14, 0.16, 0.18]) * Pl * 1000 / U));
      return { S, E, U, I, U0: Math.round((U + tire([0.4, 0.5, 0.6])) * 10) / 10 };
    },
    build: epure((p, q) => {
      const tokens = {
        S: tok(`${virg(p.S, p.S % 1 ? 1 : 0)} cm²`, 'Surface du panneau', p.S, 'cm²'),
        E: tok(`${p.E} W/m²`, 'Éclairement du panneau', p.E, 'W/m²'),
        U: tok(`${virg(p.U, 1)} V`, 'Tension aux bornes du panneau', p.U, 'V'),
        I: tok(`${p.I} mA`, 'Intensité du courant dans le circuit', p.I, 'mA'),
        T: tok('25 °C', 'Température du panneau', 25, '°C'),
        U0: tok(`${virg(p.U0, 1)} V`, 'Tension à vide du panneau', p.U0, 'V'),
      };
      const debut = ['Un panneau photovoltaïque de surface ', T('S'), ', maintenu à ', T('T'), ', de tension à vide ', T('U0'), ', est éclairé avec ', T('E'), '. Il alimente une résistance : un voltmètre indique ', T('U'), ' aux bornes du panneau et un ampèremètre indique ', T('I'), '. '];
      if (q === 0) return { tokens, derivees: ['S en m² : S = frac(valeur en cm²|10 000)'], texte: [...debut, 'Quelle puissance lumineuse le panneau reçoit-il ?'], utiles: ['S', 'E'],
        raisons: { U: 'La tension sert à la puissance électrique fournie, pas à la lumière reçue.', I: 'L’intensité sert à la puissance électrique fournie, pas à la lumière reçue.', T: 'La température ne sert pas dans ce calcul.', U0: 'La tension à vide n’intervient pas dans la lumière reçue.' },
        cherche: { bonne: 'La puissance lumineuse reçue par le panneau (en W)', faux: ['La puissance électrique fournie par le panneau (en W)', 'Le rendement du panneau (en %)', 'L’énergie reçue pendant une heure (en Wh)'] },
        manque: null, solution: { txt: 'Plum = E × S, avec S en m²', val: p.E * p.S / 1e4, u: 'W' } };
      return { tokens, derivees: ['S en m² : S = frac(valeur en cm²|10 000)', 'I en ampères : I = frac(valeur en mA|1000)', 'Plum = E × S ; Pél = U × I'], texte: [...debut, 'Quel est le rendement du panneau ?'], utiles: ['S', 'E', 'U', 'I'],
        raisons: { T: 'La température ne sert pas dans le calcul à partir des mesures.', U0: 'La tension à vide n’est pas celle du panneau qui débite : on utilise la tension mesurée sous charge.' },
        cherche: { bonne: 'Le rendement du panneau (en %)', faux: ['La puissance électrique fournie (en W)', 'La puissance perdue (en W)', 'La résistance de la charge (en Ω)'] },
        manque: null, solution: { txt: 'η = frac(U × I|E × S), avec I en A et S en m²', val: 100 * (p.U * p.I / 1000) / (p.E * p.S / 1e4), u: '%' } };
    }),
  },
  {
    id: 'pvr-sapp-dimension', masquees: [0, 1], domaine: DOM, titre: 'Dimensionner un panneau', noms: ['Puissance lumineuse à recevoir', 'Surface du panneau'],
    gen: () => ({ Pel: tire([1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0]), eta: tire([12, 14, 15, 16, 18]), E: tire([600, 700, 800, 900, 1000]), Tc: tire([20, 25, 30]), Ua: tire([5, 6, 9, 12]) }),
    build: epure((p, q) => {
      const tokens = {
        Pel: tok(`${virg(p.Pel, 1)} W`, 'Puissance électrique voulue', p.Pel, 'W'),
        eta: tok(`${p.eta} %`, 'Rendement du panneau', p.eta, '%'),
        E: tok(`${p.E} W/m²`, 'Éclairement', p.E, 'W/m²'),
        T: tok(`${p.Tc} °C`, 'Température ambiante', p.Tc, '°C'),
        Ua: tok(`${p.Ua} V`, 'Tension d’alimentation de l’appareil', p.Ua, 'V'),
      };
      const debut = ['On veut alimenter un appareil qui demande une puissance électrique de ', T('Pel'), ' sous ', T('Ua'), ', avec un panneau photovoltaïque de rendement ', T('eta'), '. Le panneau sera éclairé avec ', T('E'), ', la température ambiante étant de ', T('T'), '. '];
      if (q === 0) return { tokens, derivees: ['rendement en nombre décimal : η = frac(valeur en %|100)'], texte: [...debut, 'Quelle puissance lumineuse le panneau doit-il recevoir ?'], utiles: ['Pel', 'eta'],
        raisons: { E: 'L’éclairement sert à trouver la surface, pas la puissance lumineuse à recevoir.', T: 'La température ambiante ne sert pas dans ce calcul.', Ua: 'La tension de l’appareil ne sert pas : la puissance électrique voulue est déjà donnée.' },
        cherche: { bonne: 'La puissance lumineuse à recevoir (en W)', faux: ['La surface du panneau (en cm²)', 'La puissance perdue (en W)', 'L’éclairement nécessaire (en W/m²)'] },
        manque: null, solution: { txt: 'Plum = frac(Pél|η), avec η en nombre décimal', val: p.Pel / (p.eta / 100), u: 'W' } };
      return { tokens, derivees: ['rendement en nombre décimal : η = frac(valeur en %|100)', 'Plum = frac(Pél|η)'], texte: [...debut, 'Quelle surface faut-il donner au panneau ?'], utiles: ['Pel', 'eta', 'E'],
        raisons: { T: 'La température ambiante ne sert pas dans ce calcul.', Ua: 'La tension de l’appareil ne sert pas : la puissance électrique voulue est déjà donnée.' },
        cherche: { bonne: 'La surface du panneau (en cm²)', faux: ['La puissance lumineuse à recevoir (en W)', 'La puissance perdue (en W)', 'Le nombre de cellules du panneau'] },
        manque: null, solution: { txt: 'S = frac(Plum|E) = frac(Pél|η × E), puis conversion en cm²', val: 1e4 * p.Pel / (p.eta / 100) / p.E, u: 'cm²' } };
    }),
  },
];
