// Exercices ANA, VAL et S'APP de la simulation 414 « Lentille mince : images, focométrie et loupe » (première STL, SPCL, Image). Préfixe : lent1-.
// Capacités visées (jamais affichées) : prévoir graphiquement position et taille d'une image ; relation de conjugaison et grandissement ;
// autocollimation ; méthode de Bessel et incertitude de type A ; comparer deux méthodes ; image virtuelle d'une loupe ; condition de projection.
// Situations propres au site : aucune situation des documents Moodle de la séquence 5 (liste interdite : claude/plan_1STL_image.md).
export const LENT1_DOM = 'Lentille mince et focométrie';
const DOM = LENT1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const LENT1_ANA = [
  { id: 'lent1-ana-eloigner', domaine: DOM, titre: 'Photographier un objet de plus en plus loin',
    enonce: 'Une lentille convergente forme sur un écran l’image nette d’une maquette. On éloigne la maquette de la lentille, puis on refait la mise au point.', q: 'Comment évolue l’image ?', options: [
      F('elle s’éloigne et grandit', 'C’est l’inverse : plus l’objet s’éloigne, plus l’image se rapproche de F′.'),
      V('elle se rapproche de F′ et rapetisse', 'Objet de plus en plus loin : l’image tend vers le plan focal image et sa taille diminue.'),
      F('elle reste au même endroit mais rapetisse', 'La position de l’image change aussi : il faut refaire la mise au point.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('γ devient plus grand', 'Au contraire : |γ| diminue quand l’objet s’éloigne.'),
      F('la lentille devient moins convergente au loin', 'Quand |bar(OA)| augmente, bar(OA′) diminue : |γ| diminue.'),
      V('au loin, frac(1|bar(OA)) tend vers 0', 'Alors frac(1|bar(OA′)) tend vers frac(1|f′) : l’image tend vers F′, et |γ| = |frac(bar(OA′)|bar(OA))| diminue.'),
    ] } },
  { id: 'lent1-ana-miroir', domaine: DOM, titre: 'Autocollimation : déplacer le miroir',
    enonce: 'L’autocollimation est réglée : l’image revient nette dans le plan de l’objet. On recule alors le miroir plan de quelques centimètres, sans toucher au reste.', q: 'Que devient l’image dans le plan de l’objet ?', options: [
      V('elle reste nette', 'Entre la lentille et le miroir, le faisceau est parallèle à l’axe : la position du miroir ne compte pas.'),
      F('elle devient floue', 'Elle le deviendrait si le faisceau n’était pas parallèle, c’est-à-dire si l’objet n’était pas au foyer.'),
      F('elle double de taille', 'Le miroir plan ne grossit pas l’image.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le miroir plan donne toujours une image nette', 'Le miroir seul ne suffit pas : c’est la lentille qui doit refocaliser.'),
      F('rien ne change jamais', 'Si l’objet n’était pas au foyer, reculer le miroir changerait l’image.'),
      V('un faisceau parallèle reste parallèle', 'Le faisceau revient parallèle quelle que soit la distance au miroir, et la lentille le refocalise en F.'),
    ] } },
  { id: 'lent1-ana-bessel', domaine: DOM, titre: 'Méthode de Bessel avec un banc trop court',
    enonce: 'On veut appliquer la méthode de Bessel à une lentille de distance focale voisine de 20 cm. Le banc ne permet de séparer l’objet et l’écran que de 70 cm.', q: 'Que va-t-on observer en déplaçant la lentille ?', options: [
      F('deux positions nettes, très proches', 'Il faudrait D au moins égal à 4 f′ = 80 cm.'),
      F('une seule position nette, au milieu', 'C’est le cas limite D = 4 f′ exactement.'),
      V('aucune position nette', 'Avec D < 4 f′, aucune position de la lentille ne forme d’image nette sur l’écran.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il faut D ≥ 4 f′, soit ici 80 cm', 'La plus petite distance objet-image réelle vaut 4 f′.'),
      F('la lentille est trop convergente pour un écran', 'Une lentille convergente projette une image si l’objet est avant F.'),
      F('il faut d > D', 'd est toujours plus petit que D.'),
    ] } },
  { id: 'lent1-ana-loupe', domaine: DOM, titre: 'Une loupe qu’on éloigne',
    enonce: 'On lit un petit texte avec une loupe de distance focale 8 cm, tenue à 4 cm du texte. On éloigne peu à peu la loupe, jusqu’à 6 cm du texte.', q: 'Comment évoluent la position et la taille bar(A′B′) de l’image ?', options: [
      F('elle devient renversée', 'Tant que le texte reste entre F et la loupe, l’image est droite.'),
      V('elle reste droite et grossit', 'En s’approchant de F, l’image virtuelle s’éloigne et grandit.'),
      F('elle reste droite et rapetisse', 'C’est l’inverse quand on approche le texte du foyer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('γ diminue', 'Pour une image virtuelle, |γ| augmente quand l’objet approche du foyer.'),
      V('|bar(OA′)| croît plus vite que |bar(OA)|', 'Avec la conjugaison : bar(OA) = −4 cm donne γ = 2 ; bar(OA) = −6 cm donne γ = 4.'),
      F('une loupe ne grossit que si elle est collée', 'La loupe grossit tant que l’objet est entre F et la lentille.'),
    ] } },
];

export const LENT1_VAL = [
  P({ id: 'lent1-val-projecteur', domaine: DOM, niveau: 2, titre: 'Un petit projecteur', plausible: true,
    enonce: 'Un club fabrique un projecteur : une lentille de 5,0 cm de distance focale projette une petite image de 1,0 cm sur un mur à 2,0 m. Un élève affirme : « l’image sur le mur mesurera environ 40 cm ».',
    reperes: [['Distance focale', '5,0 cm'], ['Lentille-mur', '2,0 m']],
    estimation: { q: 'Que vaut à peu près bar(OA) quand bar(OA′) = 200 cm et f′ = 5 cm ?', aide: 'Quand l’image est très loin, l’objet est presque au foyer F.', conclusion: 'bar(OA) ≈ −5,1 cm, donc |γ| = frac(200|5,1) ≈ 39 : une image d’environ 39 cm.', options: [
      V('un peu plus de 5 cm devant la lentille', 'Image très lointaine : objet juste avant F.'),
      F('environ 1 m devant la lentille', 'Il faudrait alors |γ| ≈ 2.'),
      F('exactement 2 m devant la lentille, comme le mur', 'Ce serait γ = −1, une image de même taille.'),
    ] },
    ver: 'frac(1|bar(OA)) = frac(1|bar(OA′)) − frac(1|f′) = frac(1|200) − frac(1|5) = −0,195 cm⁻¹, bar(OA) ≈ −5,13 cm ; γ = frac(200|−5,13) ≈ −39. L’image mesure environ 39 cm : l’affirmation est plausible.',
    q2: 'Comment le justifier ?',
    options: [
      F('γ = frac(f′|bar(OA′)), soit environ 0,025', 'Ce n’est pas une expression du grandissement.'),
      V('|γ| = |frac(bar(OA′)|bar(OA))| ≈ 39', 'Avec bar(OA) ≈ −5,13 cm tiré de la conjugaison.'),
      F('γ = bar(OA′) − bar(OA)', 'Le grandissement est un quotient, sans unité.'),
    ] }),
  P({ id: 'lent1-val-virtuelle', domaine: DOM, niveau: 1, titre: 'Projeter l’image d’une loupe', plausible: false,
    enonce: 'Un élève tient une loupe à 3 cm d’un timbre ; sa distance focale vaut 10 cm. Il affirme : « en plaçant une feuille de papier à la bonne distance derrière la loupe, j’y verrai le timbre agrandi ».',
    reperes: [['Distance focale', '10 cm'], ['Distance timbre-loupe', '3 cm']],
    estimation: { q: 'Où est le timbre par rapport au foyer objet F de la loupe ?', aide: 'Comparez 3 cm et f′ = 10 cm.', conclusion: 'Le timbre est entre F et la loupe : l’image est virtuelle.', options: [
      F('avant F, plus loin que 10 cm', 'Il n’est qu’à 3 cm de la loupe.'),
      V('entre F et la loupe', 'À 3 cm, il est plus proche de la loupe que F (10 cm).'),
      F('exactement en F', 'Il faudrait 10 cm.'),
    ] },
    ver: 'Le timbre est entre F et la loupe : les rayons sortent divergents et ne se croisent pas après la loupe. L’image est virtuelle : on la voit à l’œil, mais on ne peut pas la recueillir sur une feuille.',
    q2: 'Quelle erreur commet l’élève ?',
    options: [
      F('il faudrait une feuille noire', 'La couleur de l’écran ne crée pas d’image.'),
      F('il faudrait placer la feuille avant la loupe', 'L’image virtuelle n’est pas « réelle » non plus de ce côté-là.'),
      V('il croit qu’une image virtuelle se projette', 'Une image virtuelle n’est que le point d’où semblent venir les rayons.'),
    ] }),
  P({ id: 'lent1-val-typea', domaine: DOM, niveau: 2, titre: 'L’incertitude d’une série d’autocollimations', plausible: false,
    enonce: 'Après 10 autocollimations d’une même lentille, un groupe trouve une moyenne de 15,2 cm et un écart-type expérimental de 0,30 cm. Il écrit : « f′ = (15,2 ± 0,9) cm ».',
    reperes: [['Écart-type', '0,30 cm'], ['Nombre de mesures', '10']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour u(f′) = frac(s|√N) ?', aide: '√10 ≈ 3,2.', conclusion: 'u(f′) ≈ frac(0,30|3,2) ≈ 0,09 cm : environ 0,1 cm, pas 0,9 cm.', options: [
      V('environ 0,1 cm', '0,30 divisé par 3,2.'),
      F('environ 0,3 cm', 'C’est l’écart-type d’une seule mesure.'),
      F('environ 1 cm', 'Ce serait trois fois l’écart-type : bien trop grand.'),
    ] },
    ver: 'u(f′) = frac(s|√N) = frac(0,30|√10) ≈ 0,09 cm. Le groupe a multiplié s par 3 au lieu de diviser par √10 : on écrirait f′ = 15,2 cm avec u(f′) = 0,1 cm.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      V('u(f′) = frac(s|√N) ≈ 0,09 cm', 'L’incertitude sur la moyenne est plus petite que la dispersion d’une mesure.'),
      F('une autocollimation est toujours exacte', 'Les 10 valeurs ne sont pas égales : la mesure est incertaine.'),
      F('il faut au moins 100 mesures', 'Dix mesures suffisent pour une évaluation de type A.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
export const LENT1_SAPP = [
  {
    id: 'lent1-sapp-diapo', domaine: DOM, titre: 'Projeter une diapositive', noms: ['Position de l’image', 'Grandissement'],
    gen: () => { const f = tire([8, 10, 12, 15]), d = tire([1.5, 1.6, 1.8]) * f; const OA = -Math.round(d * 10) / 10, OAp = (OA * f) / (OA + f); return { f, OA, OAp, g: OAp / OA, h: tire([2.4, 3.6]) }; },
    build: epure((p, k) => {
      const tokens = {
        f: tok(`${String(p.f).replace('.', ',')} cm`, 'Distance focale de l’objectif', p.f, 'cm'), 'bar(OA)': tok(`${String(-p.OA).replace('.', ',')} cm`, 'Distance entre la diapositive et l’objectif', -p.OA, 'cm'),
        h: tok(`${String(p.h).replace('.', ',')} cm`, 'Largeur de la diapositive', p.h, 'cm'), P: tok('250 W', 'Puissance de la lampe', 250, 'W'),
      };
      const raisons = { P: 'La puissance de la lampe change la luminosité, pas la position de l’image.', h: 'La largeur de la diapositive ne sert pas à placer l’image.' };
      const debut = ['Un vieux projecteur éclaire une diapositive de largeur ', T('h'), ' avec une lampe de ', T('P'), '. Son objectif est assimilé à une lentille convergente de distance focale ', T('f'), ', placée à ', T('bar(OA)'), ' de la diapositive. '];
      return k === 0
        ? { tokens, derivees: ['frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA))'], texte: [...debut, 'À quelle distance de l’objectif faut-il placer l’écran ?'], utiles: ['f', 'bar(OA)'], raisons,
          cherche: { bonne: 'La position bar(OA′) de l’image (en cm)', faux: ['La distance focale', 'La largeur de l’image', 'La distance diapositive-objectif'] }, manque: null, solution: { txt: 'frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA))', val: p.OAp, u: 'cm' } }
        : { tokens, derivees: ['γ = frac(bar(OA′)|bar(OA))'], texte: [...debut, 'Quel est le grandissement γ du projecteur ?'], utiles: ['f', 'bar(OA)'], raisons,
          cherche: { bonne: 'Le grandissement γ (sans unité)', faux: ['La position de l’écran', 'La largeur de la diapositive', 'La puissance reçue par l’écran'] }, manque: null, solution: { txt: 'γ = frac(bar(OA′)|bar(OA))', val: p.g, u: '' } };
    }),
  },
];
