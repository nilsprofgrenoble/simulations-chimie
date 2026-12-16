// Exercices ANA, VAL et S'APP de la simulation 435 « Le château d'eau du labo : modèle et mesure » (terminale STL, SPCL, Systèmes et procédés).
// Préfixe : chl-. Les REA sont les familles « chl-calcul-debit » et « chl-calcul-cycle » d'AtelierRealiserBanque.jsx.
// Les chiffres sont donnés dans les énoncés, jamais tirés du modèle caché de la simulation (leçon de SAPP919).
// Capacités exigibles visées (programme de SPCL de terminale STL, texte du BO) :
//   [DEBIT]  « Exprimer la relation entre le débit volumique d’un fluide et sa vitesse d’écoulement. » et
//            « Exploiter la conservation du débit pour des écoulements permanents incompressibles. » (transport des fluides : le niveau monte de Q/S par seconde)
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

  // [TOR][DEBIT] Erreur visée : « ouvrir le robinet accélère tout » ou « ne change que la descente ».
  { id: 'chl-ana-robinet', domaine: DOM, titre: 'Ouvrir davantage le robinet',
    ...presenter({ contexte: `${CTX} Régulation à deux seuils, 19 et 20\u00a0cm. Une montée (pompe en marche) dure 9\u00a0s et une descente (pompe arrêtée) 9\u00a0s. On ouvre un peu plus le robinet, sans toucher à la pompe ni aux seuils.` }),
    q: 'Que deviennent les durées de montée et de descente ?', options: [
      F('Les deux durées diminuent, car l’eau circule plus vite', 'La descente accélère, mais la montée ralentit : la cuve gagne moins d’eau quand le robinet est plus ouvert.'),
      V('La montée dure plus longtemps, la descente moins', 'Pendant la montée, la cuve gagne Q_p − Q_s, qui diminue ; pendant la descente, elle perd Q_s, qui augmente.'),
      F('Seule la descente change ; la montée ne dépend que de la pompe', 'Le robinet reste ouvert pendant la montée : il retire de l’eau pendant que la pompe en ajoute.'),
      F('Rien ne change : ce sont les seuils qui fixent les durées', 'Les seuils fixent la hauteur à parcourir, pas la vitesse à laquelle le niveau la parcourt.'),
    ],
    justification: { q: 'Quelle écriture le montre ?', options: [
      V('Montée à frac(Q_p − Q_s|S), descente à frac(Q_s|S)', 'Q_s plus grand : la vitesse de montée diminue et celle de descente augmente.'),
      F('Montée et descente à frac(Q_p|S)', 'Pompe arrêtée, Q_p n’intervient pas ; pendant la montée, le robinet retire Q_s.'),
      F('Montée à frac(Q_p + Q_s|S) : le robinet ouvert s’ajoute à la pompe, descente à frac(Q_s|S)', 'Le robinet retire de l’eau : son débit se retranche pendant la montée.'),
    ] } },

  // [TOR] Erreur visée : « la carte coupe la pompe exactement au seuil ».
  { id: 'chl-ana-mesure', domaine: DOM, titre: 'Mesurer moins souvent',
    ...presenter({ contexte: `${CTX} Régulation à deux seuils, 19 et 20\u00a0cm. Le programme lit h toutes les 0,5\u00a0s ; le niveau dépasse alors chaque seuil d’environ 0,15\u00a0cm. On modifie le programme pour lire h toutes les 3\u00a0s seulement.`,
      code: 'delay(3000);   // au lieu de delay(500)' }),
    q: 'Que va faire le niveau ?', options: [
      F('Rester entre 19 et 20 cm, exactement comme avant', 'Entre deux lectures, la carte ne voit pas le niveau franchir le seuil : la pompe continue plus longtemps.'),
      F('Dépasser moins les seuils, car il y a moins de mesures bruitées', 'Moins de lectures, c’est une réaction plus tardive : le dépassement augmente.'),
      V('Dépasser davantage les seuils, des deux côtés', 'Jusqu’à 3 s peuvent s’écouler entre le passage du seuil et la lecture : la pompe continue (ou reste arrêtée) pendant ce temps.'),
      F('Ne plus jamais atteindre le seuil haut', 'Le niveau monte toujours tant que la pompe tourne : il atteint le seuil, puis le dépasse.'),
    ],
    justification: { q: 'De combien le niveau peut-il dépasser le seuil haut pendant une montée à 0,1 cm/s ?', options: [
      F('De 0,1 cm au plus, quelle que soit la durée entre deux lectures', 'Le dépassement grandit avec la durée entre deux lectures.'),
      V('D’environ 0,3 cm : 0,1 cm/s pendant au plus 3 s', 'Dépassement ≈ vitesse de montée × durée entre deux lectures, sans compter les vagues et le retard de la pompe.'),
      F('De 3 cm : la durée entre deux lectures, en secondes', 'Il faut multiplier par la vitesse de montée : 0,1 cm/s × 3 s.'),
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

  // [TOR] Erreur visée : la période réduite à la seule montée.
  P({ id: 'chl-val-periode', domaine: DOM, niveau: 2, titre: 'La période d’une régulation de niveau', plausible: false,
    ...presenter({ contexte: `${CTX} Seuils à 19 et 20\u00a0cm. Sur l’enregistrement, le niveau monte à 0,10\u00a0cm/s quand la pompe tourne et descend à 0,12\u00a0cm/s quand elle est arrêtée.`,
      suite: `Un élève prévoit : « La pompe redémarre toutes les frac(1 cm|0,10 cm/s) = 10\u00a0s. »` }),
    reperes: [['Écart des seuils', `1\u00a0cm`], ['Montée', `0,10\u00a0cm/s`], ['Descente', `0,12\u00a0cm/s`]],
    estimation: { q: 'Combien de temps dure une descente d’un seuil à l’autre ?', aide: 'Durée = hauteur parcourue divisée par la vitesse.', conclusion: 'Une descente dure environ 8 s : une période comprend une montée (10 s) et une descente (8 s), soit environ 18 s, pas 10 s.', options: [
      F('0,12 s, la vitesse de descente', 'C’est une vitesse en cm/s, pas une durée.'),
      V('Environ 8 s', 'frac(1 cm|0,12 cm/s) ≈ 8,3 s.'),
      F('Environ 12 s, comme la vitesse', 'Il faut diviser la hauteur par la vitesse : frac(1|0,12) ≈ 8,3 s.'),
    ] },
    ver: `Montée : frac(1|0,10) = 10\u00a0s ; descente : frac(1|0,12) ≈ 8\u00a0s. La pompe redémarre à chaque fin de descente : la période vaut environ 18\u00a0s. Sur un vrai poste, elle est même un peu plus longue, car le niveau dépasse un peu les seuils.`,
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      V('Il n’a compté que la montée, pas la descente', 'Une période contient une montée et une descente entre les deux seuils.'),
      F('Il a utilisé la vitesse de descente au lieu de celle de montée', 'Il a bien pris la vitesse de montée ; il lui manque la descente.'),
      F('Il aurait dû multiplier la hauteur par la vitesse', 'Une durée est une hauteur divisée par une vitesse : son calcul de la montée est juste.'),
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
    id: 'chl-sapp-cycle', domaine: DOM, titre: 'Château d’eau : choisir les données d’un cycle', noms: ['Débit qui sort par le robinet', 'Période de la régulation'],
    gen: () => {
      const vm = tire([0.08, 0.10, 0.12]), vd = tire([0.10, 0.12, 0.15]), bas = tire([18, 19]), ecart = tire([1, 2]);
      return { vm, vd, bas, haut: bas + ecart, S: tire([300, 400, 500]), U: tire([0.92, 1.05, 1.18]), d: 500 };
    },
    build: epure((p, q) => {
      const Qs = p.S * p.vd, Tper = (p.haut - p.bas) / p.vm + (p.haut - p.bas) / p.vd;
      const tokens = {
        vm: tok(`${nbf(p.vm, 2)} cm/s`, 'Vitesse de montée du niveau (pompe en marche)', p.vm, 'cm/s'), vd: tok(`${nbf(p.vd, 2)} cm/s`, 'Vitesse de descente du niveau (pompe arrêtée)', p.vd, 'cm/s'),
        bas: tok(`${p.bas} cm`, 'Seuil bas', p.bas, 'cm'), haut: tok(`${p.haut} cm`, 'Seuil haut', p.haut, 'cm'),
        S: tok(`${p.S} cm²`, 'Section de la cuve', p.S, 'cm²'), U: tok(`${nbf(p.U, 2)} V`, 'Tension du capteur au seuil bas', p.U, 'V'), d: tok(`${p.d} ms`, 'Durée entre deux lectures du capteur', p.d, 'ms'),
      };
      const raisons = { U: 'La tension du capteur a déjà servi à calculer h : on travaille avec les hauteurs.', d: 'La durée entre deux lectures explique les dépassements, mais n’entre pas dans ce calcul.' };
      const texte = ['Une cuve de section ', T('S'), ' est régulée en tout ou rien entre le seuil bas ', T('bas'), ' et le seuil haut ', T('haut'), ', robinet ouvert. Sur l’enregistrement, le niveau monte à ', T('vm'), ' pompe en marche et descend à ', T('vd'), ' pompe arrêtée. Au seuil bas, le capteur donne ', T('U'), ' ; la carte lit le capteur toutes les ', T('d'), '.'];
      return q === 0
        ? { tokens, derivees: ['Q_s = S·v'], texte: [...texte, ' Quel débit sort par le robinet ?'], utiles: ['S', 'vd'], raisons: { ...raisons, vm: 'Pompe en marche, le niveau gagne Q_p − Q_s : la vitesse de montée ne donne pas Q_s seul.', bas: 'Les seuils ne servent pas à calculer un débit.', haut: 'Les seuils ne servent pas à calculer un débit.' },
          cherche: { bonne: 'Le débit qui sort par le robinet Q_s (mL/s)', faux: ['Le débit de la pompe Q_p', 'La vitesse de descente du niveau', 'La durée d’une descente'] }, manque: null, solution: { txt: 'Q_s = S·v, avec v la vitesse de descente', val: Qs, u: 'mL/s' } }
        : { tokens, derivees: ['Δt = frac(Δh|v)'], texte: [...texte, ' Quelle est la période de la régulation (durée d’une montée et d’une descente) ?'], utiles: ['bas', 'haut', 'vm', 'vd'], raisons: { ...raisons, S: 'La période se calcule avec les vitesses du niveau : la section n’intervient pas.' },
          cherche: { bonne: 'La période T de la régulation (s)', faux: ['La durée d’une montée seule', 'Le débit de la pompe', 'La fréquence des lectures du capteur'] }, manque: null, solution: { txt: 'T = frac(Δh|v_m) + frac(Δh|v_d), avec Δh l’écart des seuils', val: Tper, u: 's' } };
    }),
  },
];
