// Exercices ANA (prévoir sans calculer), VAL (plausible ?) et S'APP (repérer les données utiles) de la simulation 200 « L'œil réduit » (2GT).
// Préfixe d'identifiants : oeil2gt- ; domaine : « L’œil réduit (2GT) ». Branchés dans AtelierAnalyserBanque.js, AtelierValiderBanque.js et AtelierDonneesBanque.js.
// Toutes les questions sont adossées aux capacités du programme (œil réduit, image réelle, Thalès, grandissement géométrique) ; aucune relation de conjugaison.
import * as OM from './oeilReduit2gtModele.js';

const DOM = 'L’œil réduit (2GT)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const OEIL2GT_ANA = [
  { id: 'oeil2gt-ana-distance', domaine: DOM, titre: 'Un poteau trois fois plus loin',
    enonce: 'Un œil normal regarde un poteau à 20 m : son image nette sur la rétine mesure environ 3,4 mm. Le poteau est ensuite regardé à 60 m, trois fois plus loin. La rétine reste à 17 mm de la lentille.', q: 'La hauteur de l’image sur la rétine devient…', options: [
      V('environ 1,1 mm, trois fois plus petite', 'A′B′ = frac(AB × OA′|OA) : AB et OA′ ne changent pas, OA est multiplié par 3 : A′B′ est divisée par 3, frac(3,4|3) ≈ 1,1 mm.'),
      F('environ 10 mm, trois fois plus grande', 'On pense que l’image grandit quand le nombre « trois fois » apparaît : une image d’un objet plus éloigné n’est pas plus grande.'),
      F('toujours 3,4 mm, car la rétine ne bouge pas', 'On pense que la position de la rétine fixe la taille de l’image : la taille dépend aussi de l’objet et de sa distance.'),
      F('environ 0,38 mm, neuf fois plus petite', 'On met la distance au carré : la proportion est la même que celle de la distance, sans carré.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('la hauteur de l’image est inversement proportionnelle à la distance de l’objet', 'Dans frac(A′B′|AB) = frac(OA′|OA), OA est multiplié par 3 alors que AB et OA′ ne changent pas : A′B′ est divisée par 3.'),
      F('la hauteur de l’image ne dépend que de la distance entre la lentille et la rétine', 'La distance OA′ intervient, mais aussi la taille de l’objet et sa distance.'),
      F('la hauteur de l’image est proportionnelle au carré de la distance', 'La relation de Thalès est une proportion simple, sans carré.'),
    ] } },
  { id: 'oeil2gt-ana-proche', domaine: DOM, titre: 'Du lointain au téléphone',
    enonce: 'Jade regarde un arbre très loin : l’image est nette sur sa rétine. Elle passe à son téléphone, à 30 cm. Un instant, son cristallin garde exactement la même forme.', q: 'À ce moment, l’image du téléphone sur la rétine est…', options: [
      V('floue : rayons rejoints derrière la rétine', 'Le cristallin est réglé pour les objets lointains. Pour un objet proche, les rayons se coupent plus loin que la rétine : ils font une tache sur la rétine.'),
      F('nette, exactement comme celle de l’arbre lointain', 'On pense que la netteté ne dépend pas de la distance de l’objet : avec le même cristallin, elle en dépend.'),
      F('floue : les rayons se rejoignent devant la rétine', 'On se trompe sur le sens du décalage : l’image d’un objet proche ne se forme pas plus près de la lentille que celle d’un objet lointain.'),
      F('nette, mais plus petite', 'On mélange la taille de l’image et sa netteté : ce n’est pas la taille qui est en cause.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('plus l’objet est proche, plus l’image se forme loin de la lentille : elle dépasse la rétine', 'Avec le même cristallin, l’image d’un objet proche se forme plus loin que la rétine, qui ne reçoit qu’une tache.'),
      F('la rétine s’éloigne du cristallin quand on regarde de près, ce qui allonge l’œil', 'Dans l’œil réduit, la rétine est fixe : c’est le cristallin qui change de forme.'),
      F('un objet proche donne la même image qu’un objet lointain, à la même distance', 'La position de l’image dépend de celle de l’objet : ce n’est pas la même.'),
    ] } },
  { id: 'oeil2gt-ana-bombe', domaine: DOM, titre: 'Le cristallin qui regarde de près',
    enonce: 'Un élève qui regardait le tableau, à 6 m, rapproche son regard d’un livre à 30 cm. Son image reste nette sur la rétine, qui est à 17 mm de la lentille.', q: 'Que se passe-t-il dans son œil ?', options: [
      V('le cristallin se bombe et sa distance focale f′ diminue', 'Pour ramener l’image d’un objet proche sur la rétine, la lentille doit dévier plus fort les rayons : le cristallin se bombe, f′ diminue.'),
      F('le cristallin s’aplatit et sa distance focale f′ augmente', 'On inverse le sens : une lentille plus aplatie dévie moins les rayons.'),
      F('la rétine s’éloigne du cristallin', 'On déplace la mauvaise pièce : dans l’œil réduit, la rétine est fixe.'),
      F('rien ne change, l’œil est toujours réglé pareil', 'On pense que l’œil n’a pas besoin de se régler : sans réglage, l’image d’un objet proche serait floue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('pour un objet proche, il faut dévier les rayons plus fort : f′ plus courte', 'Une lentille plus bombée dévie plus fort les rayons et a une distance focale plus courte.'),
      F('un objet proche demande une lentille moins convergente, donc f′ plus grande', 'On associe « proche » à « moins fort » : c’est l’inverse.'),
      F('la rétine se déplace vers l’avant pour suivre l’image de l’objet proche', 'La rétine est fixe : c’est le cristallin qui s’adapte.'),
    ] } },
  { id: 'oeil2gt-ana-deux-arbres', domaine: DOM, titre: 'Deux arbres de tailles différentes',
    enonce: 'Un œil normal regarde deux arbres alignés avec lui. Le premier mesure 6 m et se trouve à 50 m ; le second mesure 12 m, deux fois plus haut, et se trouve à 100 m, deux fois plus loin.', q: 'Comparez les hauteurs des deux images sur la rétine.', options: [
      V('les deux images ont exactement la même hauteur', 'A′B′ = frac(AB × OA′|OA). Les deux rapports frac(AB|OA) valent frac(6|50) = frac(12|100) = 0,12 : les images sont identiques, environ 2,0 mm.'),
      F('l’image du second arbre est deux fois plus grande', 'On ne retient que la taille de l’arbre : sa distance joue aussi.'),
      F('l’image du second arbre est deux fois plus petite', 'On ne retient que la distance : la taille de l’arbre joue aussi.'),
      F('l’image du premier arbre est quatre fois plus grande', 'On multiplie les deux effets au lieu de les opposer.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’arbre double de taille et de distance : les deux effets se compensent', 'Le rapport frac(AB|OA) ne change pas, donc A′B′ non plus.'),
      F('l’image ne dépend que de la taille de l’arbre, pas de sa distance', 'La distance de l’arbre intervient aussi dans la hauteur de l’image.'),
      F('l’image ne dépend que de la distance de l’arbre, pas de sa taille', 'La taille de l’arbre intervient aussi dans la hauteur de l’image.'),
    ] } },
];

// ───────────── VAL : plausible ? ─────────────
export const OEIL2GT_VAL = [
  P({ id: 'oeil2gt-val-image-arbre', domaine: DOM, niveau: 1, titre: 'L’image d’un arbre sur la rétine', plausible: false,
    enonce: 'Un élève calcule la hauteur de l’image sur la rétine d’un arbre de 6,0 m à 50 m, avec OA′ = 17 mm : « A′B′ = frac(6 000 × 17|50) = 2 040 mm ».',
    reperes: [['Taille d’un œil', 'environ 24 mm de long']],
    estimation: { q: 'L’image d’un arbre de 6 m doit tenir dans l’œil. Quel ordre de grandeur attend-on pour sa hauteur ?', aide: 'Comparez avec la taille de l’œil, et pensez que l’image est bien plus petite que l’arbre.', conclusion: 'L’image doit mesurer quelques millimètres : 2 040 mm, plus de 2 m, ne tiendrait pas dans l’œil. Le résultat n’est pas plausible.', options: [
      V('quelques millimètres', 'L’image doit tenir dans un œil de 24 mm : elle mesure quelques millimètres au plus.'),
      F('de l’ordre du mètre', 'Un œil mesure environ 24 mm : une image d’un mètre n’y tiendrait pas.'),
      F('moins d’un centième de millimètre', 'Une image aussi minuscule ne serait pas visible : l’arbre est loin mais pas à ce point.'),
    ] },
    ver: 'Une image de 2 040 mm (plus de 2 m) ne tiendrait pas dans un œil de 24 mm. Il faut convertir OA en mm : A′B′ = frac(6 000 × 17|50 000) ≈ 2,0 mm.',
    q2: 'Quelle erreur explique le mieux son résultat ?',
    options: [
      V('il n’a pas converti 50 m en mm', 'AB est en mm mais OA reste en m : les longueurs ne sont pas dans la même unité, le résultat est 1 000 fois trop grand.'),
      F('il a pris un mauvais OA′', 'OA′ = 17 mm est bien la distance de la lentille à la rétine : l’erreur vient des unités.'),
      F('il a oublié que l’image est renversée', 'Le sens de l’image n’influence pas sa hauteur : l’erreur vient de la conversion des unités.'),
    ] }),
  P({ id: 'oeil2gt-val-image-droite', domaine: DOM, niveau: 1, titre: 'Une bougie à l’endroit sur la rétine', plausible: false,
    enonce: 'Léa dessine un œil réduit et l’image d’une bougie, flamme en haut : « l’image sur la rétine est réelle et à l’endroit, comme la bougie ».',
    reperes: [['Rétine', 'joue le rôle d’un écran dans l’œil réduit']],
    estimation: { q: 'La flamme est au-dessus de l’axe de l’œil. Où se forme la flamme de l’image sur la rétine ?', aide: 'Suivez le rayon qui part de la flamme et traverse le centre de la lentille sans être dévié.', conclusion: 'Le rayon qui passe par O continue tout droit et arrive sous l’axe : la flamme de l’image est en bas, le dessin de Léa n’est pas plausible.', options: [
      V('au-dessous de l’axe', 'Le rayon qui monte vers O continue tout droit : il arrive sous l’axe, de l’autre côté de la lentille.'),
      F('au-dessus de l’axe', 'Ce serait le cas si le rayon par O était dévié vers le haut : il continue tout droit.'),
      F('sur l’axe', 'La flamme est loin de l’axe : son image ne peut pas être dessus.'),
    ] },
    ver: 'Le rayon issu de la flamme monte vers O, passe par O sans être dévié et arrive sous l’axe : l’image sur la rétine est renversée. Le cerveau la remet à l’endroit.',
    q2: 'Quelle est l’erreur de Léa ?',
    options: [
      V('elle confond image sur la rétine et perception', 'Le cerveau redresse l’image, mais l’image réelle formée sur la rétine est renversée.'),
      F('une image réelle ne peut pas se former sur la rétine', 'La rétine joue le rôle d’un écran : c’est bien là que l’image réelle se forme.'),
      F('l’image devrait être plus grande que la bougie', 'L’image est plus petite que la bougie : le défaut du dessin est son sens, pas sa taille.'),
    ] }),
  P({ id: 'oeil2gt-val-bougie-taille', domaine: DOM, niveau: 2, titre: 'L’image d’une bougie à 25 cm', plausible: true,
    enonce: 'Une bougie de 4,0 cm est à 25 cm d’un œil normal, qui accommode : l’image est nette. Un élève trouve : « A′B′ ≈ 2,7 mm, renversée ».',
    reperes: [['Pour se repérer', 'la rétine est à environ 17 mm du cristallin']],
    estimation: { q: 'La bougie est environ 15 fois plus loin du cristallin que la rétine (250 mm contre 17 mm). Que peut-on attendre de son image ?', aide: 'Les tailles sont dans le même rapport que les distances.', conclusion: 'L’image doit être environ 15 fois plus petite que la bougie, soit quelques millimètres : 2,7 mm est plausible.', options: [
      V('environ 15 fois plus petite que la bougie, soit quelques millimètres', '40 mm divisés par 15 donnent environ 2,7 mm.'),
      F('plus grande que la bougie, puisque la bougie est proche de l’œil', 'On croit qu’un objet proche donne une grande image : ici la rétine est bien plus près de la lentille que la bougie.'),
      F('de la même taille que la bougie : l’œil ne modifie pas les tailles', 'Les deux distances sont très différentes : les tailles le sont aussi.'),
    ] },
    ver: 'frac(40 × 17|250) ≈ 2,7 mm : l’image est environ 15 fois plus petite que la bougie, et renversée. Le résultat est cohérent.',
    q2: 'Pourquoi ce résultat est-il vraisemblable ?',
    options: [
      V('l’objet est bien plus loin que la rétine : image petite', 'OA = 250 mm est bien plus grand que OA′ = 17 mm : le rapport frac(OA′|OA) est petit, donc l’image est petite.'),
      F('l’image d’un objet proche est toujours plus grande que l’objet', 'Avec la rétine à 17 mm et l’objet à 250 mm, le rapport est inférieur à 1 : l’image est plus petite.'),
      F('une image sur la rétine mesure toujours environ 3 mm', 'La hauteur dépend de l’objet et de sa distance : 2,7 mm n’est pas une valeur universelle.'),
    ] }),
  P({ id: 'oeil2gt-val-nette-loin', domaine: DOM, niveau: 1, titre: 'Un arbre lointain est-il net au repos ?', plausible: true,
    enonce: 'Un élève affirme : « avec un œil normal et un cristallin au repos, l’image d’un arbre à 200 m est nette sur la rétine, même si l’arbre est très loin ».',
    reperes: [['Œil normal au repos', 'rétine à 17 mm du cristallin, distance focale f′ = 17,0 mm']],
    estimation: { q: 'Pour un arbre à 200 m, comment les rayons arrivent-ils sur l’œil, et où se coupent-ils ?', aide: 'Pour un objet très loin, les rayons venant d’un même point sont presque parallèles entre eux.', conclusion: 'Les rayons sont presque parallèles à l’axe : ils se coupent au foyer image, sur la rétine. L’affirmation de l’élève est plausible.', options: [
      V('presque parallèles à l’axe : ils se coupent sur la rétine', 'Les rayons parallèles à l’axe se coupent en F′, situé sur la rétine au repos : l’image est nette.'),
      F('très inclinés sur l’axe : ils se coupent derrière la rétine', 'Ce serait le cas d’un objet proche, pas d’un objet très lointain.'),
      F('très inclinés sur l’axe : ils se coupent devant la rétine', 'Un objet lointain ne donne pas des rayons très inclinés.'),
    ] },
    ver: 'Pour un objet très éloigné, les rayons arrivent presque parallèles et se coupent en F′, qui est sur la rétine au repos : l’image est nette. C’est de près que l’image devient floue sans accommodation.',
    q2: 'Quelle propriété justifie ce résultat ?',
    options: [
      V('les rayons d’un objet lointain se coupent sur la rétine', 'Sans accommodation, l’œil normal voit net les objets très lointains.'),
      F('un objet lointain donne toujours une image floue', 'On pense que « loin » veut dire « flou » : au repos, c’est l’inverse pour l’œil normal.'),
      F('l’image d’un objet lointain se forme toujours devant la rétine', 'Elle se forme sur la rétine : le foyer image y est situé.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const NB = s => s.replace(/ /g, '\u00a0');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NB(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
export const OEIL2GT_SAPP = [
  {
    id: 'oeil2gt-sapp-arbre', domaine: DOM, titre: 'Un arbre vu par l’œil réduit', noms: ['Hauteur de l’image de l’arbre sur la rétine', 'Distance de l’arbre à l’œil'],
    gen: () => { let AB, D; do { AB = tire([4.0, 5.0, 6.0, 8.0, 10.0]); D = tire([30, 40, 50, 60, 80, 100]); } while (AB / D > 0.16); return { AB, D, Ap: Number((AB * 17 / D).toPrecision(2)), hOeil: tire([23, 24, 25]), pup: tire([3, 4, 5]) }; },
    build: epure((p, q) => {
      const tokens = {
        AB: tok(`${fr(p.AB.toFixed(1))} m`, 'Hauteur de l’arbre', p.AB * 1000, 'mm'),
        D: tok(`${p.D} m`, 'Distance de l’arbre à l’œil', p.D * 1000, 'mm'),
        OAp: tok('17 mm', 'Distance de la lentille à la rétine', 17, 'mm'),
        Ap: tok(`${fr(p.Ap)} mm`, 'Hauteur de l’image sur la rétine', p.Ap, 'mm'),
        hOeil: tok(`${p.hOeil} mm`, 'Longueur totale de l’œil', p.hOeil, 'mm'),
        pup: tok(`${p.pup} mm`, 'Diamètre de la pupille', p.pup, 'mm'),
      };
      const raisons = { hOeil: 'La longueur totale de l’œil ne sert pas : on utilise la distance de la lentille à la rétine, OA′ = 17 mm.', pup: 'Le diamètre de la pupille ne change pas la hauteur de l’image : seule compte la règle de Thalès.' };
      const debut = ['Un œil normal est modélisé par une lentille convergente et un écran. Sa longueur totale est ', T('hOeil'), ' et sa pupille mesure ', T('pup'), '. '];
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'La rétine est à ', T('OAp'), ' de la lentille. Il regarde un arbre de ', T('AB'), ', situé à ', T('D'), ', et l’image est nette. Quelle est la hauteur de l’image sur la rétine ?'], utiles: ['AB', 'D', 'OAp'], raisons,
        cherche: { bonne: 'La hauteur de l’image sur la rétine (en mm)', faux: ['La distance entre l’arbre et son image (en m)', 'La hauteur de la pupille nécessaire (en mm)', 'La longueur de l’œil qui donne une image nette (en mm)'] },
        manque: null, solution: { txt: 'Thalès : A′B′ = frac(AB × OA′|OA), avec AB et OA dans la même unité', val: p.AB * 17 / p.D, u: 'mm' } };
      return { tokens, derivees: [], texte: [...debut, 'La rétine est à ', T('OAp'), ' de la lentille. Un arbre est vu nettement : son image sur la rétine mesure ', T('Ap'), ' et l’arbre mesure ', T('AB'), '. À quelle distance de l’œil se trouve-t-il ?'], utiles: ['AB', 'Ap', 'OAp'], raisons,
        cherche: { bonne: 'La distance de l’arbre à l’œil (en m)', faux: ['La hauteur de l’image sur la rétine (en mm)', 'La distance focale du cristallin (en mm)', 'La largeur de la pupille (en mm)'] },
        manque: null, solution: { txt: 'Thalès : OA = frac(AB × OA′|A′B′) (m), avec A′B′ et OA′ en mm', val: p.D, u: 'm' } };
    }),
  },
  {
    id: 'oeil2gt-sapp-bougie', domaine: DOM, titre: 'Une bougie vue de près', noms: ['Hauteur de l’image de la bougie', 'Hauteur de la bougie'],
    gen: () => { let D, AB; do { D = tire([250, 300, 400, 600]); AB = tire([30, 40, 50, 60]); } while (AB / D > 0.16); return { D, AB, Ap: Number((AB * 17 / D).toPrecision(2)), f: Number(OM.focaleNette(D).toFixed(1)), pup: tire([3, 4, 5]) }; },
    build: epure((p, q) => {
      const tokens = {
        AB: tok(`${p.AB} mm`, 'Hauteur de la bougie', p.AB, 'mm'),
        D: tok(`${p.D / 10} cm`, 'Distance de la bougie à la lentille', p.D, 'mm'),
        OAp: tok('17 mm', 'Distance de la lentille à la rétine', 17, 'mm'),
        Ap: tok(`${fr(p.Ap)} mm`, 'Hauteur de l’image sur la rétine', p.Ap, 'mm'),
        f: tok(`${fr(p.f)} mm`, 'Distance focale du cristallin accommodé', p.f, 'mm'),
        pup: tok(`${p.pup} mm`, 'Diamètre de la pupille', p.pup, 'mm'),
      };
      const raisons = { f: 'La distance focale du cristallin sert à rendre l’image nette, pas à calculer sa hauteur : ici l’image est déjà nette, on utilise OA′ = 17 mm.', pup: 'Le diamètre de la pupille ne change pas la hauteur de l’image.' };
      const debut = ['Un élève regarde une bougie avec un œil normal qui accommode : le cristallin a une distance focale ', T('f'), ' et la pupille mesure ', T('pup'), '. L’image est nette sur la rétine, à ', T('OAp'), ' de la lentille. '];
      if (q === 0) return { tokens, derivees: [], texte: [...debut, 'La bougie mesure ', T('AB'), ' et se trouve à ', T('D'), ' de la lentille. Quelle est la hauteur de l’image sur la rétine ?'], utiles: ['AB', 'D', 'OAp'], raisons,
        cherche: { bonne: 'La hauteur de l’image sur la rétine (en mm)', faux: [`La distance focale nécessaire à ${p.D / 10}\u00a0cm (en mm)`, 'Le diamètre de la tache floue (en mm)', 'La distance de la bougie à son image (en cm)'] },
        manque: null, solution: { txt: 'Thalès : A′B′ = frac(AB × OA′|OA), avec la distance convertie en mm', val: p.AB * 17 / p.D, u: 'mm' } };
      return { tokens, derivees: [], texte: [...debut, 'L’image de la bougie mesure ', T('Ap'), ' et la bougie est à ', T('D'), ' de la lentille. Quelle est la hauteur de la bougie ?'], utiles: ['Ap', 'D', 'OAp'], raisons,
        cherche: { bonne: 'La hauteur de la bougie (en mm)', faux: ['La hauteur de l’image sur la rétine (en mm)', 'La distance entre la rétine et la lentille (en mm)', 'La distance focale du cristallin au repos (en mm)'] },
        manque: null, solution: { txt: 'Thalès : AB = frac(A′B′ × OA|OA′), avec la distance convertie en mm', val: p.AB, u: 'mm' } };
    }),
  },
];
