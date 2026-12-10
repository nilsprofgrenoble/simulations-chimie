// Exercices ANA, VAL et S'APP de la simulation 416 « L'œil : voir net, accommoder, corriger » (première STL, SPCL, Image). Préfixe : oeil1-.
// Capacités visées (jamais affichées) : modèle optique simplifié de l'œil ; myopie et hypermétropie ; persistance rétinienne (applications, ordre de grandeur).
// Situations propres au site : aucune situation des documents Moodle de la séquence 3 (liste interdite : claude/plan_1STL_image.md).
export const OEIL1_DOM = 'L’œil : voir net et corriger';
const DOM = OEIL1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const OEIL1_ANA = [
  { id: 'oeil1-ana-accommodation', domaine: DOM, titre: 'Du tableau au cahier',
    enonce: 'Une élève sans défaut de vision regarde le tableau, à 6 m, puis baisse les yeux vers son cahier, à 35 cm. La distance entre son cristallin et sa rétine ne change pas.', q: 'Que devient la distance focale de son cristallin quand elle passe du tableau au cahier ?', options: [
      F('elle augmente', 'Une distance focale plus grande rendrait le cristallin moins convergent : l’image du cahier serait encore plus loin derrière la rétine.'),
      V('elle diminue', 'Le cristallin se bombe (accommodation) : plus convergent, il ramène l’image du cahier sur la rétine.'),
      F('elle ne change pas', 'Avec la même distance focale, l’image du cahier se formerait derrière la rétine : elle serait floue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('pour un objet proche, il faut un cristallin plus convergent pour que l’image reste sur la rétine', 'Les rayons d’un objet proche arrivent en s’écartant : il faut les faire converger plus fort.'),
      F('c’est la rétine qui se rapproche du cristallin', 'La distance cristallin-rétine est fixe : c’est le cristallin qui se déforme.'),
      F('la pupille se ferme, ce qui diminue la distance focale', 'La pupille règle la quantité de lumière, pas la distance focale.'),
    ] } },
  { id: 'oeil1-ana-myope-loin', domaine: DOM, titre: 'Un œil trop long regarde au loin',
    enonce: 'Dans le modèle de l’œil réduit, un œil a une rétine située un peu plus loin du cristallin que le foyer image F′ du cristallin au repos. Il regarde, sans effort, une étoile.', q: 'Où se forme l’image de l’étoile ?', options: [
      V('devant la rétine : il voit une tache floue', 'Les rayons parallèles convergent en F′, avant la rétine ; la rétine reçoit une tache.'),
      F('sur la rétine : il la voit nette', 'Elle serait sur la rétine seulement si F′ était sur la rétine.'),
      F('derrière la rétine : il la voit floue', 'Derrière la rétine, ce serait le cas d’un œil trop court.'),
    ],
    justification: { q: 'Quel défaut a cet œil ?', options: [
      V('il est myope : trop convergent pour sa longueur', 'Un œil trop long, avec un foyer devant la rétine, est myope : il voit mal de loin.'),
      F('il est hypermétrope : pas assez convergent', 'L’hypermétrope a son foyer derrière la rétine (œil trop court).'),
      F('il n’a aucun défaut : il suffit d’accommoder', 'Accommoder rendrait le cristallin encore plus convergent : l’image avancerait encore.'),
    ] } },
  { id: 'oeil1-ana-correction', domaine: DOM, titre: 'Choisir le verre d’un hypermétrope',
    enonce: 'Un adolescent hypermétrope doit accommoder même pour regarder au loin et ne voit pas net un livre à 25 cm. Un opticien lui propose une lentille de contact.', q: 'Quel type de lentille corrige ce défaut ?', options: [
      F('une lentille divergente', 'Elle rendrait l’ensemble moins convergent : l’image reculerait encore derrière la rétine.'),
      F('aucune : il suffit de plisser les yeux', 'Réduire l’ouverture rend la tache plus petite mais ne ramène pas l’image sur la rétine.'),
      V('une lentille convergente', 'Elle ajoute de la convergence : l’image revient sur la rétine sans effort au loin et à 25 cm avec effort.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('son œil n’est pas assez convergent pour sa longueur : on ajoute de la convergence', 'La vergence de la lentille s’ajoute à celle du cristallin.'),
      F('son œil est trop convergent : on en retire', 'C’est le cas du myope, pas de l’hypermétrope.'),
      F('une lentille convergente agrandit les objets', 'Le rôle de la lentille correctrice est de ramener l’image sur la rétine, pas de grossir.'),
    ] } },
  { id: 'oeil1-ana-persistance', domaine: DOM, titre: 'Une animation qui saccade',
    enonce: 'Un vieux panneau publicitaire affiche une animation à 8 images par seconde. La persistance rétinienne dure environ 50 ms.', q: 'Que voit un passant ?', options: [
      F('un mouvement parfaitement fluide', 'Il faudrait que les images se succèdent au moins toutes les 50 ms environ.'),
      V('un mouvement saccadé', 'Une image toutes les 125 ms : la sensation s’éteint entre deux images.'),
      F('une seule image fixe', 'Les images changent : le passant voit bien un mouvement, mais haché.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’intervalle entre deux images (125 ms) dépasse la durée de la persistance', 'frac(1|8) s = 0,125 s, plus long que 0,050 s.'),
      F('8 images par seconde, c’est plus que 50', 'On compare des durées : 125 ms entre deux images contre 50 ms de persistance.'),
      F('la persistance rétinienne ne joue que dans le noir', 'Elle joue toujours : c’est elle qui fond les images d’un film en mouvement.'),
    ] } },
];

export const OEIL1_VAL = [
  P({ id: 'oeil1-val-focale-repos', domaine: DOM, niveau: 1, titre: 'Distance focale de l’œil au repos', plausible: false,
    enonce: 'Un élève modélise l’œil par un œil réduit dont la rétine est à 1,7 cm du cristallin. Il écrit : « au repos, la distance focale du cristallin vaut 17 cm ».',
    reperes: [['Longueur d’un œil humain', 'environ 2,5 cm'], ['Distance cristallin-rétine', 'environ 1,7 cm']],
    estimation: { q: 'Quelle distance focale attend-on pour l’œil au repos ?', aide: 'Au repos, le foyer image d’un œil sans défaut est sur la rétine.', conclusion: 'La distance focale au repos est la distance cristallin-rétine, environ 1,7 cm : 17 cm est dix fois trop grand, plus grand que l’œil lui-même.', options: [
      V('environ 1,7 cm', 'Le foyer est sur la rétine : f′ = distance cristallin-rétine.'),
      F('environ 17 cm', 'Ce serait bien plus grand que l’œil : impossible.'),
      F('environ 1,7 mm', 'Le foyer serait juste derrière le cristallin, loin de la rétine.'),
    ] },
    ver: 'Au repos, F′ est sur la rétine : f′ = 1,7 cm = 17 mm. L’élève a confondu les millimètres et les centimètres.',
    q2: 'Quelle erreur a commise l’élève ?',
    options: [
      V('il a écrit 17 cm au lieu de 17 mm', 'f′ vaut 17 mm, soit 1,7 cm.'),
      F('il a pris la longueur totale de l’œil', 'L’œil mesure environ 2,5 cm : ce n’est pas la valeur annoncée.'),
      F('la distance focale au repos est nulle', 'Une lentille convergente a une distance focale positive : au repos, c’est 1,7 cm.'),
    ] }),
  P({ id: 'oeil1-val-pp-hyper', domaine: DOM, niveau: 2, titre: 'Le point proche d’un hypermétrope', plausible: false,
    enonce: 'Une fiche de dépistage indique, pour un enfant hypermétrope non corrigé : « voit net à partir de 12 cm ».',
    reperes: [['Punctum proximum d’un œil jeune sans défaut', 'environ 25 cm'], ['Œil hypermétrope', 'pas assez convergent, accommode même au loin']],
    estimation: { q: 'Où attend-on le point le plus proche vu net par un œil hypermétrope ?', aide: 'L’hypermétrope dépense déjà une partie de son accommodation pour voir loin : il lui en reste moins pour voir de près.', conclusion: 'Le point proche d’un hypermétrope est plus loin que celui d’un œil sans défaut : au-delà de 25 cm. 12 cm n’est pas plausible.', options: [
      V('plus loin que 25 cm', 'Il lui reste moins d’accommodation pour voir de près.'),
      F('plus près que 25 cm', 'C’est plutôt le cas d’un œil myope, trop convergent.'),
      F('exactement à 25 cm', 'Ce serait la valeur d’un œil sans défaut.'),
    ] },
    ver: 'Un œil hypermétrope voit mal de près : son punctum proximum est au-delà de 25 cm. Voir net dès 12 cm correspond plutôt à un œil myope.',
    q2: 'D’où peut venir l’erreur ?',
    options: [
      V('confusion avec un œil myope, qui voit net très près', 'Le myope, trop convergent, voit net plus près qu’un œil sans défaut.'),
      F('l’hypermétrope voit net plus près car il accommode davantage', 'Il accommode déjà pour voir loin : il lui reste moins d’effort pour voir près.'),
      F('le point proche ne dépend pas du défaut de l’œil', 'Il en dépend : c’est même un moyen de dépister le défaut.'),
    ] }),
  P({ id: 'oeil1-val-fps', domaine: DOM, niveau: 2, titre: 'Un jeu à 30 images par seconde', plausible: true,
    enonce: 'Un joueur affirme : « mon jeu affiche 30 images par seconde, et le mouvement me paraît fluide ».',
    reperes: [['Durée de la persistance rétinienne', 'environ 50 ms']],
    estimation: { q: 'Quelle durée sépare deux images à 30 images par seconde ?', aide: 'Durée entre deux images = frac(1|nombre d’images par seconde).', options: [
      V('environ 33 ms', 'frac(1|30) s ≈ 0,033 s = 33 ms.'),
      F('environ 300 ms', 'On a multiplié par 10 au lieu de diviser 1 s par 30.'),
      F('environ 3 ms', 'Erreur de puissance de 10 : 1 s divisée par 30 vaut 33 ms.'),
    ] },
    ver: 'Deux images sont séparées d’environ 33 ms, moins que la durée de la persistance rétinienne (50 ms) : la sensation ne s’interrompt pas, le mouvement paraît fluide.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      V('33 ms entre deux images, c’est moins que 50 ms de persistance', 'La sensation d’une image dure jusqu’à l’arrivée de la suivante.'),
      F('30 est plus grand que 20', 'C’est juste, mais encore faut-il savoir d’où vient le seuil de 20 images par seconde : de la persistance de 50 ms.'),
      F('les écrans n’affichent jamais d’images fixes', 'Un écran affiche bien une suite d’images fixes.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// durée entre deux images (T = 1 / f) puis fréquence minimale pour une animation fluide (1 / τ)
export const OEIL1_SAPP = [
  {
    id: 'oeil1-sapp-persistance', domaine: DOM, titre: 'Une animation sur une montre connectée', noms: ['Durée entre deux images', 'Fréquence minimale'],
    gen: () => { const f = tire([10, 12, 15, 24, 30]), tau = tire([40, 50]), diag = tire([3, 4]); return { f, tau, diag, T: 1000 / f, fmin: 1000 / tau }; },
    build: epure((p, k) => {
      const tokens = {
        f: tok(`${p.f} images par seconde`, 'Nombre d’images affichées chaque seconde', p.f, 'images/s'), tau: tok(`${p.tau} ms`, 'Durée de la persistance rétinienne (document)', p.tau, 'ms'),
        diag: tok(`${p.diag} cm`, 'Diagonale de l’écran', p.diag, 'cm'), bat: tok('300 mAh', 'Capacité de la batterie', 300, 'mAh'),
      };
      const raisons = { diag: 'La taille de l’écran n’intervient pas dans la durée entre deux images.', bat: 'La batterie n’a pas de lien avec la fluidité de l’animation.', tau: 'La durée de la persistance sert à juger si l’animation est fluide, pas à calculer la durée entre deux images.' };
      const debut = ['L’écran d’une montre connectée, de diagonale ', T('diag'), ', affiche une petite animation à ', T('f'), '. Sa batterie a une capacité de ', T('bat'), '. Un document indique que la persistance rétinienne dure environ ', T('tau'), '. '];
      return k === 0
        ? { tokens, derivees: ['T = frac(1|f)'], texte: [...debut, 'Combien de temps sépare deux images de l’animation ?'], utiles: ['f'], raisons,
          cherche: { bonne: 'La durée T entre deux images (en ms)', faux: ['La durée de la persistance rétinienne', 'Le nombre d’images par seconde', 'L’autonomie de la montre'] }, manque: null, solution: { txt: 'T = frac(1|f)', val: p.T, u: 'ms' } }
        : { tokens, derivees: ['f min = frac(1|τ)'], texte: [...debut, 'Combien d’images par seconde faudrait-il au minimum pour que l’animation paraisse fluide ?'], utiles: ['tau'], raisons: { ...raisons, f: 'Le nombre d’images actuel ne sert pas à calculer le minimum nécessaire : seule la persistance compte.' },
          cherche: { bonne: 'Le nombre minimal d’images par seconde', faux: ['La durée entre deux images', 'La durée de la persistance', 'Le nombre d’images actuel'] }, manque: null, solution: { txt: 'f min = frac(1|τ)', val: p.fmin, u: 'images/s' } };
    }),
  },
];
