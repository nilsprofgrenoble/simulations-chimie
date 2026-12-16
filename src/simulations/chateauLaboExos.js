// Exercices ANA, VAL et S'APP de la simulation 435 « Le château d'eau du labo : modèle et mesure » (terminale STL, SPCL, Systèmes et procédés).
// Préfixe : chl-. Les REA sont les familles « chl-calcul-debit » et « chl-calcul-equilibre » d'AtelierRealiserBanque.jsx.
// Les chiffres sont donnés dans les énoncés, jamais tirés du modèle caché de la simulation (leçon de SAPP919).
// Capacités exigibles visées (programme de SPCL de terminale STL, texte du BO) :
//   [DEBIT]  « Exprimer la relation entre le débit volumique d’un fluide et sa vitesse d’écoulement. » et
//            « Exploiter la conservation du débit pour des écoulements permanents incompressibles. » (transport des fluides : le niveau monte de Q/S par seconde)
//   [BERN]   « Exploiter le théorème de Bernoulli pour un fluide incompressible. » (la vidange par un robinet en est une conséquence, donnée comme relation)
//   [TOR]    « Tracer et exploiter l’évolution temporelle des grandeurs utiles pour des régulations TOR à un seuil et à deux seuils de basculement fixés. »
//   [NIVEAU] capacité expérimentale « Concevoir et mettre en œuvre un protocole pour estimer la hauteur de liquide dans un réservoir. »
import { presenter } from './presenter.js';

const DOM = 'Château d’eau : modèle et mesure';
const NB = ' ';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const CTX = `Au laboratoire, un château d’eau miniature : une cuve de section constante est remplie par une pompe et se vide par un robinet placé en bas. Un capteur de pression étalonné donne la hauteur d’eau h au-dessus du robinet ; une carte Arduino commande la pompe en tout ou rien.`;

// ───────────────────────────── ANA : prévoir sans calculer ─────────────────────────────
export const CHL_ANA = [
  // [DEBIT] Erreur visée : « même pompe, même vitesse de montée » quelle que soit la section.
  { id: 'chl-ana-section', domaine: DOM, titre: 'Une cuve deux fois plus large',
    ...presenter({ contexte: `${CTX} Robinet fermé, la pompe remplit la cuve A. On remplace la cuve A par une cuve B de même hauteur, mais de section deux fois plus grande ; la pompe et son débit ne changent pas.` }),
    q: 'Dans la cuve B, le niveau monte…', options: [
      F('aussi vite que dans la cuve A, car la pompe est la même', 'Le débit est le même, mais il se répartit sur une surface deux fois plus grande.'),
      V('deux fois moins vite que dans la cuve A', 'Chaque seconde, le même volume entre ; étalé sur une section double, il fait monter le niveau deux fois moins.'),
      F('deux fois plus vite qu’en A', 'Une section plus grande demande plus d’eau pour monter d’un centimètre.'),
      F('quatre fois moins vite, car la section est une surface', 'La section est doublée (pas ses dimensions) : le niveau monte deux fois moins vite.'),
    ],
    justification: { q: 'Quelle écriture le montre ?', options: [
      F('Q_p = frac(S|v), où v est la vitesse de montée du niveau', 'Un débit est une section multipliée par une vitesse, pas divisée.'),
      V('Q_p = S·v, où v est la vitesse de la surface', 'v = frac(Δh|Δt) = frac(Q_p|S) : à Q_p fixé, v est inversement proportionnelle à S.'),
      F('Q_p = v seul : la section ne compte pas pour un débit', 'Un débit volumique s’exprime en mL/s : il faut une section pour passer d’une vitesse à un débit.'),
    ] } },

  // [BERN] Erreur visée : « la vidange se fait en droite », donc la seconde moitié dure autant que la première.
  { id: 'chl-ana-vidange', domaine: DOM, titre: 'La seconde moitié de la vidange',
    ...presenter({ contexte: `${CTX} La pompe est arrêtée, on ouvre le robinet : la cuve se vide. Le niveau passe de 20${NB}cm à 10${NB}cm en une durée t₁, puis de 10${NB}cm à 0${NB}cm (au niveau du robinet) en une durée t₂.` }),
    q: 'Comment se compare t₂ à t₁ ?', options: [
      F('t₂ = t₁ : autant d’eau dans chaque moitié', 'Les volumes sont égaux, mais l’eau ne sort pas au même débit dans les deux moitiés.'),
      F('t₂ < t₁ : il reste moins d’eau, elle part plus vite', 'Il reste moins d’eau au-dessus du robinet : elle sort moins vite, pas plus vite.'),
      V('t₂ > t₁ : la vidange ralentit en fin de course', 'Moins il y a d’eau au-dessus du robinet, plus elle sort lentement : la seconde moitié dure plus longtemps.'),
      F('On ne peut rien prévoir sans connaître la section', 'La section change les durées, mais pas leur ordre : la vidange ralentit toujours.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Le capteur de pression mesure moins bien les petites hauteurs d’eau', 'Le capteur n’agit pas sur la vidange.'),
      V('L’eau sort plus vite quand la hauteur d’eau est grande', 'D’après le théorème de Bernoulli, l’eau sort d’autant plus vite que la hauteur d’eau est grande : le débit de sortie diminue pendant la vidange.'),
      F('Le robinet se referme tout seul', 'Le robinet garde la même ouverture ; c’est la hauteur d’eau qui change.'),
    ] } },

  // [BERN][DEBIT] Erreur visée : « avec la pompe en marche, le niveau monte toujours » ou « le robinet plus ouvert vide la cuve ».
  { id: 'chl-ana-equilibre', domaine: DOM, titre: 'Ouvrir davantage le robinet',
    ...presenter({ contexte: `${CTX} Sans régulation : la pompe tourne en continu et le robinet est ouvert. Le niveau s’est stabilisé à 16${NB}cm. On ouvre alors un peu plus le robinet, sans toucher à la pompe.` }),
    q: 'Que va faire le niveau ?', options: [
      F('Descendre jusqu’à ce que la cuve soit vide', 'La pompe tourne toujours : quand le niveau baisse, le débit de sortie diminue, jusqu’à égaler à nouveau celui de la pompe.'),
      V('Descendre, puis se stabiliser plus bas qu’avant', 'Le niveau baisse jusqu’à ce que le débit de sortie redevienne égal au débit de la pompe : ce nouvel équilibre est plus bas.'),
      F('Rester à 16 cm, car le débit de la pompe n’a pas changé', 'Juste après l’ouverture, il sort plus d’eau qu’il n’en entre : le niveau ne peut pas rester le même.'),
      F('Monter, car le robinet ouvert aspire l’eau de la pompe', 'Le robinet laisse sortir l’eau : il ne fait pas monter le niveau.'),
    ],
    justification: { q: 'Quand le niveau est-il stable ?', options: [
      V('Quand il sort autant d’eau qu’il en entre', 'Alors S·frac(dh|dt) = Q_p − Q_s = 0 : le niveau ne varie plus.'),
      F('Quand la pompe s’arrête enfin de tourner', 'Ici la pompe ne s’arrête jamais : il n’y a pas de régulation.'),
      F('Quand la cuve est pleine jusqu’au bord du haut', 'Le robinet reste ouvert ; l’équilibre vient de l’égalité des débits.'),
    ] } },

  // [TOR] Erreur visée : écarter les seuils ne change que l’amplitude, ou rend les cycles plus courts.
  { id: 'chl-ana-seuils', domaine: DOM, titre: 'Écarter les seuils du château d’eau',
    ...presenter({ contexte: `${CTX} Régulation à deux seuils, robinet ouvert : la pompe démarre quand h passe sous 10${NB}cm et s’arrête quand h dépasse 20${NB}cm. Une montée dure environ 3${NB}min et une descente environ 5${NB}min. On change les seuils pour 8 et 22${NB}cm, sans toucher au robinet.` }),
    q: 'Que deviennent les cycles ?', options: [
      F('Plus courts, car la pompe tourne plus souvent', 'Il faut plus d’eau pour aller d’un seuil à l’autre : chaque phase dure plus longtemps.'),
      F('Identiques : la durée d’un cycle ne dépend que de la pompe', 'La durée d’une phase dépend du volume à remplir ou à vider entre les deux seuils.'),
      V('Plus longs : la pompe démarre moins souvent par heure', 'Le niveau doit parcourir 14 cm au lieu de 10 : montées et descentes durent plus longtemps, donc moins de mises en marche.'),
      F('La montée et la descente durent désormais le même temps', 'Montée et descente n’ont pas les mêmes débits nets : leurs durées restent différentes.'),
    ],
    justification: { q: 'Pourquoi la montée et la descente n’ont-elles pas la même durée ?', options: [
      F('La pompe ralentit en haut', 'On suppose le débit de la pompe constant ; la raison est ailleurs.'),
      V('Montée : gain Q_p − Q_s ; descente : perte Q_s', 'Le robinet reste ouvert pendant la montée : le débit net de remplissage est Q_p − Q_s.'),
      F('Parce que le capteur est plus lent dans un sens que dans l’autre', 'Le capteur n’explique pas des écarts de plusieurs minutes.'),
    ] } },
];

// ───────────────────────────── VAL : juger une conclusion ─────────────────────────────
export const CHL_VAL = [
  // [DEBIT] Erreur visée : confondre la vitesse de montée du niveau (cm/s) et le débit (mL/s).
  P({ id: 'chl-val-debit', domaine: DOM, niveau: 2, titre: 'Le débit d’une pompe de TP', plausible: false,
    ...presenter({ contexte: `${CTX} Robinet fermé, la pompe remplit la cuve de section S = 400${NB}cm² : h passe de 4,0${NB}cm à 16,0${NB}cm en 150${NB}s.`,
      suite: `Un élève écrit : « Q_p = frac(16,0 − 4,0|150) = 0,08${NB}mL/s. »` }),
    reperes: [['Section', `400${NB}cm²`], ['Montée', `12,0${NB}cm en 150${NB}s`]],
    estimation: { q: 'Quel volume d’eau la pompe a-t-elle envoyé dans la cuve pendant ces 150 s ?', aide: 'Volume d’un pavé droit : section × hauteur (1 cm³ = 1 mL).', conclusion: `400 × 12 = 4 800${NB}mL, soit près de 5${NB}L en deux minutes et demie : le débit est de quelques dizaines de mL/s, pas 0,08${NB}mL/s.`, options: [
      F('12 mL, la montée du niveau', 'C’est la montée du niveau en centimètres, pas un volume.'),
      V('4 800 mL, soit 4,8 L', '400 cm² × 12 cm = 4 800 cm³ = 4 800 mL.'),
      F('400 mL, le volume par centimètre', 'C’est le volume pour une montée de 1 cm seulement.'),
    ] },
    ver: `Volume envoyé : 400${NB}cm² × 12,0${NB}cm = 4 800${NB}mL en 150${NB}s. Q_p = frac(4 800|150) = 32${NB}mL/s. L’élève a calculé frac(Δh|Δt) = 0,08${NB}cm/s : c’est la vitesse de montée du niveau, pas un débit.`,
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('Il a oublié de multiplier par la section S de la cuve', 'frac(Δh|Δt) est une vitesse (cm/s) ; le débit est Q_p = S·frac(Δh|Δt).'),
      F('Il aurait dû diviser par la section au lieu de multiplier', 'Il n’a ni multiplié ni divisé par S : il faut multiplier.'),
      F('Il a seulement mal converti les secondes en minutes', 'Le problème n’est pas l’unité de temps : il manque un facteur 400.'),
    ] }),

  // [TOR][BERN] Erreur visée : croire qu'une régulation à deux seuils oscille toujours.
  P({ id: 'chl-val-tor', domaine: DOM, niveau: 2, titre: 'Une régulation qui ne coupe jamais la pompe ?', plausible: false,
    ...presenter({ contexte: `${CTX} Essai sans régulation, robinet ouvert : pompe en continu, le niveau s’est stabilisé à 18${NB}cm. On garde le même robinet et on programme une régulation à deux seuils, 10 et 22${NB}cm.`,
      suite: '« La pompe va s’arrêter à 22 cm, puis repartir à 10 cm : le niveau oscillera entre les deux seuils. »' }),
    reperes: [['Niveau stable, pompe en continu', `18${NB}cm`], ['Seuil haut', `22${NB}cm`]],
    estimation: { q: 'Pompe en marche, robinet ouvert, le niveau peut-il dépasser 18 cm ?', aide: 'Que vaut le débit de sortie quand le niveau atteint 18 cm ?', conclusion: `À 18${NB}cm, le robinet laisse sortir autant d’eau que la pompe en apporte : le niveau ne peut pas monter plus haut, donc il n’atteint jamais 22${NB}cm.`, options: [
      F('Oui, s’il part de plus bas, il prend de l’élan', 'Le niveau d’une cuve n’a pas d’élan : il monte tant que le débit d’entrée dépasse celui de sortie.'),
      V('Non : à 18 cm, il sort autant qu’il entre', 'C’est la hauteur d’équilibre : au-dessus, il sortirait plus d’eau qu’il n’en entre.'),
      F('Oui, car la pompe reste en marche tout le temps', 'La pompe était déjà en marche lors de l’essai sans régulation, et le niveau s’est arrêté à 18 cm.'),
    ] },
    ver: `Le niveau monte jusqu’à 18${NB}cm, hauteur d’équilibre où le débit de sortie égale le débit de la pompe, puis s’y stabilise. Il n’atteint jamais le seuil haut de 22${NB}cm : la pompe ne s’arrête jamais. Pour qu’elle oscille, il faut un seuil haut sous 18${NB}cm, ou fermer un peu le robinet.`,
    q2: 'Quelle condition l’élève a-t-il oublié de vérifier ?',
    options: [
      F('Que le seuil bas soit plus petit que le seuil haut', 'C’est le cas ici (10 < 22 cm) : le problème est ailleurs.'),
      V('Que la hauteur d’équilibre dépasse bien le seuil haut', 'Sinon le niveau se fige à l’équilibre sous le seuil haut, pompe toujours en marche.'),
      F('Que la pompe soit assez lente pour ne pas dépasser 22 cm', 'Une pompe plus lente abaisserait encore l’équilibre.'),
    ] }),
];

// ───────────────────────────── S'APP : choisir les données utiles ─────────────────────────────
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const CHL_SAPP = [
  {
    id: 'chl-sapp-pompe', domaine: DOM, titre: 'Château d’eau : choisir les données du débit', noms: ['Débit de la pompe Q_p', 'Durée pour atteindre le seuil haut'],
    gen: () => {
      const L = tire([20, 25, 30]), l = tire([16, 20]), S = L * l, Qp = tire([25, 30, 35, 40]), t1 = tire([10, 20, 30]);
      const h1 = tire([2.0, 3.0, 4.0]), dt = tire([90, 120, 150]), h2 = Math.round((h1 + Qp * dt / S) * 10) / 10;
      return { L, l, h1, h2, t1, t2: t1 + dt, haut: Math.ceil(h2 + 4), H: 32, U: tire([0.62, 0.85, 1.04]) };
    },
    build: epure((p, q) => {
      const S = p.L * p.l, Qp = S * (p.h2 - p.h1) / (p.t2 - p.t1), duree = S * (p.haut - p.h2) / Qp;
      const tokens = {
        L: tok(`${p.L} cm`, 'Longueur intérieure de la cuve', p.L, 'cm'), l: tok(`${p.l} cm`, 'Largeur intérieure de la cuve', p.l, 'cm'),
        H: tok(`${p.H} cm`, 'Hauteur de la cuve', p.H, 'cm'), U: tok(`${nbf(p.U, 2)} V`, 'Tension du capteur au premier instant', p.U, 'V'),
        h1: tok(`${nbf(p.h1, 1)} cm`, 'Hauteur d’eau au premier instant', p.h1, 'cm'), t1: tok(`${p.t1} s`, 'Premier instant', p.t1, 's'),
        h2: tok(`${nbf(p.h2, 1)} cm`, 'Hauteur d’eau au second instant', p.h2, 'cm'), t2: tok(`${p.t2} s`, 'Second instant', p.t2, 's'),
        haut: tok(`${p.haut} cm`, 'Seuil haut du programme', p.haut, 'cm'),
      };
      const raisons = { H: 'La hauteur de la cuve ne dit pas à quelle vitesse elle se remplit.', U: 'La tension du capteur a déjà servi à calculer h : on utilise directement les hauteurs.' };
      const texte = ['Une cuve en forme de pavé droit, de longueur ', T('L'), ', de largeur ', T('l'), ' et de hauteur ', T('H'), ', est remplie par une pompe, robinet fermé. Le capteur indique ', T('U'), ' et la carte calcule une hauteur d’eau de ', T('h1'), ' à l’instant ', T('t1'), ', puis ', T('h2'), ' à l’instant ', T('t2'), '. La pompe s’arrêtera quand h dépassera le seuil haut, ', T('haut'), '.'];
      return q === 0
        ? { tokens, derivees: ['S = L·l', 'Q_p = S·frac(Δh|Δt)'], texte: [...texte, ' Quel est le débit de la pompe ?'], utiles: ['L', 'l', 'h1', 'h2', 't1', 't2'], raisons: { ...raisons, haut: 'Le seuil haut ne sert pas à mesurer le débit.' },
          cherche: { bonne: 'Le débit de la pompe Q_p (mL/s)', faux: ['La vitesse de montée du niveau (cm/s)', 'Le volume de la cuve (L)', 'La durée du remplissage complet'] }, manque: null, solution: { txt: 'Q_p = S·frac(Δh|Δt), avec S = L·l (Δh : montée entre les deux instants, Δt : durée)', val: Qp, u: 'mL/s' } }
        : { tokens, derivees: ['S = L·l', 'Q_p = S·frac(Δh|Δt)', 'Δt = frac(S·Δh|Q_p)'], texte: [...texte, ' Combien de temps après le second instant la pompe s’arrêtera-t-elle ?'], utiles: ['L', 'l', 'h1', 'h2', 't1', 't2', 'haut'], raisons,
          cherche: { bonne: 'La durée pour aller de h₂ au seuil haut (s)', faux: ['Le débit de la pompe Q_p', 'La durée pour remplir toute la cuve', 'La hauteur d’eau au seuil haut'] }, manque: null, solution: { txt: 'Q_p = S·frac(Δh|Δt) d’abord, puis Δt = frac(S·Δh|Q_p) avec Δh la montée qui reste jusqu’au seuil haut', val: duree, u: 's' } };
    }),
  },
  {
    id: 'chl-sapp-equilibre', domaine: DOM, titre: 'Château d’eau : choisir les données de l’équilibre', noms: ['Réglage du robinet k', 'Hauteur d’équilibre'],
    gen: () => {
      const h = tire([9, 16, 25]), k = tire([7, 8, 9]), Qs = k * Math.sqrt(h), Qp = tire([24, 28, 32]);
      return { h, k, Qs, Qp, S: tire([300, 400, 500]), theta: tire([18, 20, 22]), haut: tire([20, 24]) };
    },
    build: epure((p, q) => {
      const k = p.Qs / Math.sqrt(p.h), heq = (p.Qp / k) ** 2;
      const tokens = {
        Qp: tok(`${p.Qp} mL/s`, 'Débit de la pompe', p.Qp, 'mL/s'), Qs: tok(`${nbf(p.Qs, 1)} mL/s`, 'Débit sortant mesuré pendant une vidange', p.Qs, 'mL/s'),
        h: tok(`${p.h} cm`, 'Hauteur d’eau au-dessus du robinet à cet instant', p.h, 'cm'), S: tok(`${p.S} cm²`, 'Section de la cuve', p.S, 'cm²'),
        theta: tok(`${p.theta} °C`, 'Température de l’eau', p.theta, '°C'), haut: tok(`${p.haut} cm`, 'Seuil haut du programme', p.haut, 'cm'),
      };
      const raisons = { S: 'L’équilibre ne dépend pas de la section : elle change seulement la durée pour l’atteindre.', theta: 'La température de l’eau n’intervient pas dans le modèle de vidange.', haut: 'Le seuil haut sert à juger la régulation, pas à calculer k ni l’équilibre.' };
      const texte = ['Une cuve de section ', T('S'), ' est vidée par un robinet ; le débit sortant suit Q_s = k·√h, où h est la hauteur d’eau au-dessus du robinet. Pendant une vidange seule, on a mesuré un débit sortant de ', T('Qs'), ' quand h valait ', T('h'), '. La pompe débite ', T('Qp'), ', l’eau est à ', T('theta'), ' et le seuil haut du programme est ', T('haut'), '.'];
      return q === 0
        ? { tokens, derivees: ['Q_s = k·√h'], texte: [...texte, ' Quel est le réglage k du robinet ?'], utiles: ['Qs', 'h'], raisons: { ...raisons, Qp: 'Le débit de la pompe n’intervient pas dans une vidange seule.' },
          cherche: { bonne: 'Le réglage du robinet k (mL·s⁻¹·cm⁻¹ᐟ²)', faux: ['Le débit de la pompe Q_p', 'La hauteur d’équilibre h_éq', 'La vitesse de sortie de l’eau'] }, manque: null, solution: { txt: 'k = frac(Q_s|√h)', val: k, u: 'mL·s⁻¹·cm⁻¹ᐟ²' } }
        : { tokens, derivees: ['Q_s = k·√h', 'h_éq = frac(Q_p²|k²)'], texte: [...texte, ' Pompe en continu et robinet ouvert, à quelle hauteur le niveau se stabilise-t-il ?'], utiles: ['Qs', 'h', 'Qp'], raisons,
          cherche: { bonne: 'La hauteur d’équilibre h_éq (cm)', faux: ['Le réglage du robinet k', 'Le débit sortant Q_s', 'La hauteur de la cuve'] }, manque: null, solution: { txt: 'h_éq = frac(Q_p²|k²), avec k = frac(Q_s|√h)', val: heq, u: 'cm' } };
    }),
  },
];
