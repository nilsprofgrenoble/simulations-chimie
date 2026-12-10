// Exercices ANA, VAL et S'APP de la simulation 361 « La fiche de données de sécurité (FDS) » (1re STL, SPCL). Préfixe : fds-.
// Capacités visées (jamais affichées) : relever sur une FDS les données relatives à la toxicité (DL50, CL50, VLEP) ; analyser les consignes de sécurité d’un produit.
import * as M from './fdsModele.js';
const DOM = 'La fiche de données de sécurité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const FDS_ANA = [
  { id: 'fds-ana-rubrique', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Où chercher les premiers secours ?',
    enonce: 'Un solvant est renversé sur la main d’un élève. L’enseignant lit la conduite à tenir dans la fiche de données de sécurité (FDS). Mais l’accident change : au lieu d’une projection sur la peau, un camarade vient d’avaler quelques gouttes du même solvant.', q: 'Que consulte-t-il dans la FDS pour l’ingestion ?', options: [
      F('la rubrique 13 pour l’ingestion, la rubrique 4 seulement pour la peau', 'La rubrique 13 explique comment éliminer le produit comme déchet : elle ne donne aucune conduite à tenir après un accident.'),
      F('la rubrique 9 : l’état physique du solvant décide du geste', 'La rubrique 9 donne l’état, la température d’ébullition, le point d’éclair : pas de conduite à tenir.'),
      V('la même rubrique 4, pour chaque voie d’exposition', 'La rubrique 4 (premiers secours) donne la conduite à tenir selon la voie : inhalation, peau, yeux, ingestion.'),
      F('la rubrique 14, qui concerne les accidents de transport', 'La rubrique 14 concerne le transport du produit, pas les premiers secours.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('une rubrique différente correspond à chaque type d’accident ou de danger', 'Les 16 rubriques sont rangées par thème, pas par accident : les premiers secours sont dans une seule rubrique.'),
      V('la FDS range les premiers secours dans une seule rubrique, par voie d’exposition', 'On retrouve donc dans la rubrique 4 les consignes pour la peau, les yeux, l’inhalation et l’ingestion.'),
      F('seule l’étiquette du flacon donne la conduite à tenir, pas la FDS ni ses rubriques', 'L’étiquette donne des conseils P, mais le détail des premiers secours se lit dans la rubrique 4 de la FDS.'),
    ] } },
  { id: 'fds-ana-vlep', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Une mesure dans l’air respecte-t-elle la VLEP ?',
    enonce: 'La rubrique 8 d’un solvant donne une VLEP sur 8 heures de 50 ppm et une VLEP à court terme (15 minutes) de 100 ppm. Dans un atelier, la concentration moyenne sur 8 heures est de 30 ppm, mais pendant 15 minutes, lors d’un transvasement, elle augmente jusqu’à 80 ppm.', q: 'Que conclure ?', options: [
      F('la VLEP est dépassée, car 80 ppm dépasse 50 ppm', '80 ppm est une mesure sur 15 minutes : elle se compare à la VLEP à court terme (100 ppm), pas à celle sur 8 heures.'),
      F('seule la moyenne sur 8 heures compte : le pic de 80 ppm n’est pas à comparer à une limite', 'Le pic de 15 minutes a sa propre limite, la VLEP à court terme : il faut aussi la respecter.'),
      F('la VLEP est dépassée, car 30 ppm et 80 ppm font ensemble 110 ppm, au-dessus de 100 ppm', 'On n’additionne pas une moyenne sur 8 heures et un pic de 15 minutes : ce sont deux mesures différentes.'),
      V('les deux limites sont respectées', 'La moyenne sur 8 heures (30 ppm) est inférieure à 50 ppm, et le pic de 15 minutes (80 ppm) est inférieur à 100 ppm.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('toute valeur mesurée se compare à la plus petite des deux limites, 50 ppm, quelle que soit sa durée', 'La limite dépend de la durée de la mesure : 50 ppm pour une moyenne sur 8 heures, 100 ppm pour une exposition de 15 minutes.'),
      V('chaque mesure se compare à sa propre limite : la moyenne sur 8 h à la VLEP 8 h, le pic à la VLEP court terme', 'La VLEP sur 8 heures et la VLEP à court terme portent sur des durées d’exposition différentes.'),
      F('la VLEP à court terme n’est qu’une indication, la limite réglementaire est celle sur 8 heures', 'Les deux valeurs sont des limites : la valeur à court terme évite des expositions brèves trop fortes.'),
    ] } },
  { id: 'fds-ana-masse', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Une DL50 pour un animal plus lourd',
    enonce: 'Une DL50 est donnée en milligrammes de produit par kilogramme de masse de l’animal (mg/kg). Pour un rat de masse m, la masse de produit qui correspond à la DL50 est notée M₁. On refait la comparaison avec un rat deux fois plus lourd, de masse 2m.', q: 'Que devient la masse de produit correspondant à la DL50 ?', options: [
      F('elle ne change pas : la DL50 est une constante', 'La constante est la dose par kilogramme (mg/kg), pas la masse totale de produit.'),
      F('elle est divisée par deux', 'Un animal plus lourd reçoit davantage de produit pour la même dose par kilogramme.'),
      V('elle est multipliée par deux', 'La dose est proportionnelle à la masse de l’animal : à mg/kg constant, 2m reçoit deux fois plus de produit.'),
      F('elle est multipliée par quatre', 'La masse de produit est proportionnelle à la masse de l’animal, pas à son carré.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('la DL50 est une masse fixe de produit, quelle que soit la masse de l’animal testé', 'La DL50 s’exprime en mg par kg : c’est la dose rapportée à la masse de l’animal qui reste fixe.'),
      V('la DL50 est une dose par kg : la masse de produit est proportionnelle à celle de l’animal', 'masse de produit = DL50 × masse de l’animal : si la masse de l’animal double, celle du produit double.'),
      F('plus un animal est lourd, plus il est sensible au produit toxique', 'La DL50 ramène la dose à la masse de l’animal : à dose par kilogramme égale, l’effet est comparable.'),
    ] } },
  // ex-ANA fds-ana-dl50 (comparer deux DL50, même erreur que VAL fds-val-dl50) et fds-ana-eliminer (numéro de rubrique d’élimination, même erreur que VAL fds-val-evier) supprimés.
];

export const FDS_VAL = [
  P({ id: 'fds-val-dl50', schema: { type: 'fdsSchema' }, domaine: DOM, niveau: 2, titre: 'Comparer deux DL50', plausible: true,
    enonce: 'Un élève lit deux rubriques 11 : DL50 = 1 200 mg/kg pour le produit A et DL50 = 4 500 mg/kg pour le produit B (même voie, même espèce). Il affirme : « A est plus toxique que B : il suffit d’une plus petite dose pour atteindre la DL50. »',
    reperes: [['Masse d’un rat de laboratoire', '≈ 250 g']],
    estimation: { q: 'Quelle masse de chaque produit, ingérée par un rat de 250 g, correspond à sa DL50 ?', aide: 'Masse = DL50 × masse de l’animal, avec la masse en kg : 0,25 kg.', conclusion: 'Il faut environ 300 mg de A mais environ 1 100 mg de B pour atteindre la DL50 : A est plus toxique. L’affirmation est plausible.', options: [
      V('environ 300 mg pour A et environ 1 100 mg pour B', '1 200 × 0,25 = 300 mg ; 4 500 × 0,25 = 1 125 mg : il faut moins de A que de B.'),
      F('environ 4,8 mg pour A et 18 mg pour B', 'Ce résultat vient d’une division par 250 : la masse de produit se calcule en multipliant la DL50 par la masse de l’animal en kg.'),
      F('environ 300 g pour A et environ 1 100 g pour B', 'La masse de l’animal doit être convertie en kg (0,25 kg) : on obtient des mg, pas des g.'),
    ] },
    ver: 'Une DL50 est la dose qui tue la moitié des animaux. Il faut moins de produit A (1 200 mg/kg) que de produit B (4 500 mg/kg) pour l’atteindre : A est plus toxique.',
    q2: 'Quel produit est le plus toxique par ingestion, et pourquoi ?',
    options: [
      V('le produit A, dont la DL50 est la plus petite', 'Une dose plus faible suffit à tuer la moitié des animaux.'),
      F('le produit B, dont la DL50 est la plus grande', 'Une grande DL50 correspond à un produit moins toxique : il faut en ingérer davantage.'),
      F('on ne peut pas comparer deux DL50', 'Pour la même voie et la même espèce, la comparaison est possible.'),
    ] }),
  P({ id: 'fds-val-vlep', schema: { type: 'fdsSchema' }, domaine: DOM, niveau: 2, titre: 'Comparer des ppm et des mg/m³', plausible: true,
    enonce: 'La rubrique 8 d’un solvant donne une VLEP sur 8 heures de 50 ppm, soit 178 mg/m³. Une mesure dans l’atelier donne 120 mg/m³. Un élève écrit : « 120 mg/m³ est inférieur à 178 mg/m³, la même limite dans la même unité : la VLEP n’est pas dépassée. »',
    reperes: [['VLEP à court terme du même solvant', '100 ppm (15 minutes)']],
    estimation: { q: 'Quel pourcentage de la VLEP sur 8 heures la mesure représente-t-elle, quand on compare dans la même unité ?', aide: 'Compare 120 mg/m³ à la limite exprimée en mg/m³, pas à celle en ppm.', conclusion: 'La mesure représente environ 67 % de la VLEP : elle n’est pas dépassée. L’affirmation est plausible.', options: [
      V('environ 70 % : 120 sur 178', 'frac(120|178) ≈ 0,67, soit environ 67 % : sous la limite.'),
      F('environ 240 % : 120 sur 50', 'Ce rapport compare des mg/m³ à des ppm : deux unités différentes, il n’a pas de sens.'),
      F('environ 30 % : 50 sur 178', 'Ce rapport compare la limite en ppm à la limite en mg/m³ : il ne s’agit pas de la mesure.'),
    ] },
    ver: 'La même limite s’écrit 50 ppm ou 178 mg/m³. Dans la même unité, 120 mg/m³ est inférieur à 178 mg/m³ : la VLEP n’est pas dépassée.',
    q2: 'Pourquoi ne faut-il pas comparer 120 à 50 ?',
    options: [
      V('les deux nombres sont exprimés dans des unités différentes : mg/m³ et ppm', 'On compare une mesure à la limite écrite dans la même unité qu’elle.'),
      F('50 ppm est la limite à court terme, pas celle sur 8 heures', 'Le texte précise que 50 ppm est bien la VLEP sur 8 heures.'),
      F('on compare toujours la mesure à la plus grande des deux valeurs de la fiche', 'Les deux valeurs de la fiche expriment la même limite : le choix dépend de l’unité de la mesure, pas de la taille du nombre.'),
    ] }),
  P({ id: 'fds-val-evier', schema: { type: 'fdsSchema' }, domaine: DOM, niveau: 2, titre: 'Dangereux ou pas pour l’évier ?', plausible: false,
    enonce: 'Un élève lit la rubrique 2 d’un solvant : « Attention, mention H336 (somnolence, vertiges) ». Il en conclut : « Ce produit n’est pas dangereux pour l’environnement, je peux en verser 20 mL dans l’évier. »',
    reperes: [['Mentions H2xx, H3xx, H4xx', 'dangers physiques, pour la santé, pour l’environnement'], ['Rubrique de l’élimination', 'rubrique 13'], ['Rubrique des effets sur la nature', 'rubrique 12']],
    estimation: { q: 'À quelle série de dangers la mention H336 appartient-elle, et que dit-elle de l’effet du produit sur l’eau ?', aide: 'Regarde le premier chiffre de H336 et compare-le aux séries H2xx, H3xx, H4xx des repères.', conclusion: 'H336 est une mention H3xx : elle concerne la santé et ne dit rien de l’effet sur l’eau. L’affirmation de l’élève n’est pas plausible.', options: [
      V('série H3xx (santé) : elle ne dit rien de l’effet sur l’eau', 'H336 décrit somnolence et vertiges, un effet sur la santé : pour l’eau, il faut lire H4xx ou la rubrique 12.'),
      F('série H4xx (environnement) : le produit est sans danger pour l’eau', 'Les mentions H4xx concernent l’environnement : H336 est une mention H3xx.'),
      F('série H2xx (dangers physiques) : le produit n’est ni inflammable ni polluant', 'Les mentions H2xx décrivent des dangers physiques comme l’inflammabilité : H336 décrit des vertiges.'),
    ] },
    ver: 'La mention H336 concerne la santé, pas l’environnement. Pour éliminer un produit, il faut lire la rubrique 13 (et la rubrique 12 pour son effet sur le milieu aquatique) : un reste de solvant se met dans la filière de déchets prévue, pas à l’évier.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il passe d’une mention de santé à l’environnement', 'H336 ne renseigne pas sur l’élimination : il faut lire la rubrique 13 (et 12 pour l’effet sur l’eau).'),
      F('il croit que le solvant n’a aucune mention de danger sur sa fiche', 'L’élève lit bien la mention H336 : l’erreur est dans la conclusion qu’il en tire.'),
      F('il pense que la rubrique 13 de la FDS concerne le transport du produit', 'L’élève ne parle pas de la rubrique 13 : c’est d’ailleurs celle qu’il faudrait lire pour l’élimination.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const nb = x => String(x).replace('.', ',');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const mil = n => NBSP(M.fmt(n));
export const FDS_SAPP = [
  { id: 'fds-sapp-vlep', schema: () => ({ type: 'fdsSchema' }), domaine: DOM, titre: 'Comparer une mesure d’air à la VLEP', noms: ['Pourcentage de la VLEP 8 h', 'Écart avec la VLEP 8 h'],
    gen: () => { const k = tire(M.VLEP_PRODUITS), v8 = M.FDS[k].vlep.h8[0]; return { k, v8, vct: M.FDS[k].vlep.ct[0], f: tire([0.2, 0.4, 0.5, 0.6, 0.8]), V0: tire([150, 300, 500]), n: tire([3, 4, 6]) }; },
    build: epure((p, q) => {
      const c = Math.round(p.v8 * p.f * 10) / 10;
      const tokens = { v8: tok(`${p.v8} ppm`, 'VLEP sur 8 heures (rubrique 8)', p.v8, 'ppm'), vct: tok(`${mil(p.vct)} ppm`, 'VLEP à court terme, 15 minutes (rubrique 8)', p.vct, 'ppm'), c: tok(`${nb(c)} ppm`, 'Concentration moyenne mesurée sur 8 heures', c, 'ppm'),
        V0: tok(`${p.V0} m³`, 'Volume de l’atelier', p.V0, 'm³'), n: tok(`${p.n} mesures`, 'Nombre de mesures effectuées', p.n, '') };
      const intro = ['La fiche de données de sécurité du ', M.nomF(p.k).toLowerCase(), ' indique une VLEP sur 8 heures de ', T('v8'), ' et une VLEP à court terme de ', T('vct'), '. Dans un atelier de ', T('V0'), ', ', T('n'), ' donnent une concentration moyenne de ', T('c'), ' sur 8 heures. '];
      const rais = { V0: 'Le volume de l’atelier n’intervient pas dans la comparaison des concentrations.', n: 'Le nombre de mesures n’intervient pas : on utilise leur moyenne, déjà donnée.', vct: 'La limite à court terme concerne une exposition de 15 minutes, pas une moyenne sur 8 heures.' };
      return q === 0
        ? { tokens, derivees: ['pourcentage = frac(concentration mesurée|VLEP 8 h) × 100'], texte: [...intro, 'Quel pourcentage de la VLEP sur 8 heures la concentration mesurée représente-t-elle ?'], utiles: ['c', 'v8'], raisons: rais,
          cherche: { bonne: 'Le pourcentage de la VLEP 8 h atteint par la mesure', faux: ['La concentration limite à court terme', 'Le nombre de ppm de dépassement', 'La masse de solvant dans l’atelier'] }, manque: null, solution: { txt: 'p = frac(c|VLEP 8 h) × 100', val: Math.round(c / p.v8 * 1000) / 10, u: '%' } }
        : { tokens, derivees: ['écart = VLEP − concentration mesurée'], texte: [...intro, 'De combien de ppm la concentration moyenne mesurée est-elle inférieure à la VLEP sur 8 heures ?'], utiles: ['c', 'v8'], raisons: rais,
          cherche: { bonne: 'L’écart entre la VLEP 8 h et la mesure (en ppm)', faux: ['Le pourcentage de la VLEP atteint', 'La concentration limite à court terme', 'La concentration en mg/m³'] }, manque: null, solution: { txt: 'écart = VLEP 8 h − c', val: Math.round((p.v8 - c) * 10) / 10, u: 'ppm' } };
    }) },
  // ex-S'APP fds-sapp-dose supprimé (essai de toxicité sur un lot d’animaux : situation artificielle, calcul intermédiaire à saisir).
];
