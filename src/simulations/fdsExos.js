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
    enonce: 'Un élève avale quelques gouttes d’un solvant par accident. L’enseignant demande à un camarade de lire la conduite à tenir dans la fiche de données de sécurité du solvant.', q: 'Dans quelle rubrique de la FDS le camarade doit-il chercher ?', options: [
      F('la rubrique 13 : considérations relatives à l’élimination', 'La rubrique 13 explique comment éliminer le produit comme déchet, pas comment réagir après un accident.'),
      F('la rubrique 9 : propriétés physiques et chimiques', 'La rubrique 9 donne l’état, la température d’ébullition, le point d’éclair : pas de conduite à tenir.'),
      V('la rubrique 4 : premiers secours', 'La rubrique 4 indique que faire selon la voie d’exposition : inhalation, contact avec la peau ou les yeux, ingestion.'),
      F('la rubrique 14 : informations relatives au transport', 'La rubrique 14 concerne le transport du produit, pas les premiers secours.'),
    ] },
  { id: 'fds-ana-dl50', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Quel solvant est le plus toxique ?',
    enonce: 'Les rubriques 11 de deux solvants, A et B, indiquent la toxicité aiguë par ingestion chez le rat : DL50 = 1 200 mg/kg pour le solvant A et DL50 = 4 500 mg/kg pour le solvant B.', q: 'Que peut-on dire de la toxicité de A et de B par ingestion ?', options: [
      F('B est plus toxique : sa DL50 est la plus grande', 'Une grande DL50 signifie qu’il faut une grande dose pour tuer la moitié des animaux : B est moins toxique.'),
      V('A est plus toxique : il suffit d’une plus petite dose pour tuer la moitié des animaux', 'La plus petite DL50 désigne le produit le plus toxique, à voie et espèce identiques.'),
      F('A et B sont aussi toxiques : une DL50 ne permet pas de comparer', 'Pour la même voie et la même espèce, la DL50 permet de comparer des toxicités.'),
      F('on ne peut rien dire sans connaître la formule des deux solvants', 'Les deux valeurs de DL50 suffisent pour comparer ces toxicités.'),
    ] },
  { id: 'fds-ana-vlep', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Une mesure dans l’air respecte-t-elle la VLEP ?',
    enonce: 'La rubrique 8 d’un solvant donne une VLEP sur 8 heures de 50 ppm et une VLEP à court terme de 100 ppm. Dans un atelier, la concentration moyenne mesurée sur une journée de 8 heures est de 30 ppm.', q: 'Que conclure ?', options: [
      F('la VLEP est dépassée, car 30 ppm est supérieur à 0', 'La limite à comparer est 50 ppm : la moyenne mesurée est en dessous.'),
      F('la VLEP est dépassée, car il faut comparer à la moitié de 100 ppm', 'La limite sur 8 heures est donnée directement par la fiche : 50 ppm.'),
      V('la VLEP sur 8 h est respectée : 30 ppm est inférieur à 50 ppm', 'On compare une moyenne sur 8 heures à la VLEP sur 8 heures : 30 ppm < 50 ppm.'),
      F('la VLEP est respectée seulement si la valeur est inférieure à 100 ppm', '100 ppm est la limite à court terme (15 minutes), pas celle d’une moyenne sur 8 heures.'),
    ] },
  { id: 'fds-ana-masse', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Une DL50 pour un animal plus lourd',
    enonce: 'Une DL50 est donnée en milligrammes de produit par kilogramme de masse de l’animal (mg/kg). Un essai est fait sur un rat de masse m. On refait l’essai sur un rat de masse 2m.', q: 'Que devient la masse de produit correspondant à la DL50 pour le second rat ?', options: [
      F('elle ne change pas : la DL50 est une constante', 'La constante est la dose par kilogramme (mg/kg), pas la masse totale de produit.'),
      F('elle est divisée par deux', 'Un animal plus lourd reçoit davantage de produit pour la même dose par kilogramme.'),
      V('elle est multipliée par deux', 'La dose est proportionnelle à la masse de l’animal : à mg/kg constant, 2m reçoit deux fois plus de produit.'),
      F('elle est multipliée par quatre', 'La masse de produit est proportionnelle à la masse de l’animal, pas à son carré.'),
    ] },
  { id: 'fds-ana-eliminer', schema: { type: 'fdsSchema' }, domaine: DOM, titre: 'Que faire d’un reste de solvant ?',
    enonce: 'À la fin d’un TP, il reste 50 mL d’un solvant dans un bécher. Un élève veut savoir comment s’en débarrasser et lit la fiche de données de sécurité du solvant.', q: 'Quelle rubrique indique comment éliminer le produit ?', options: [
      F('la rubrique 12 : informations écologiques', 'La rubrique 12 décrit les effets du produit sur l’environnement ; elle ne donne pas la filière d’élimination.'),
      F('la rubrique 6 : mesures en cas de dispersion accidentelle', 'La rubrique 6 concerne un déversement accidentel, pas l’élimination d’un reste après un TP.'),
      V('la rubrique 13 : considérations relatives à l’élimination', 'La rubrique 13 indique comment éliminer le produit et son emballage (filière de déchets).'),
      F('la rubrique 1 : identification de la substance', 'La rubrique 1 identifie le produit et le fournisseur.'),
    ] },
];

export const FDS_VAL = [
  P({ id: 'fds-val-dl50', schema: { type: 'fdsSchema' }, domaine: DOM, niveau: 2, titre: 'Le nombre le plus grand', plausible: false,
    enonce: 'Un élève lit deux rubriques 11 : DL50 = 1 200 mg/kg pour le produit A et DL50 = 4 500 mg/kg pour le produit B (même voie, même espèce). Il affirme : « B a la plus grande DL50, donc B est le plus toxique. »',
    reperes: [['DL50 du produit A', '1 200 mg/kg'], ['DL50 du produit B', '4 500 mg/kg'], ['Sens de la comparaison', 'plus la DL50 est petite, plus le produit est toxique']],
    ver: 'Le raisonnement est inversé : une DL50 est la dose qui tue la moitié des animaux. Il faut plus de produit B (4 500 mg/kg) que de produit A (1 200 mg/kg) : A est plus toxique.',
    q2: 'Quel produit est le plus toxique par ingestion ?',
    options: [
      V('le produit A, dont la DL50 est la plus petite', 'Une dose plus faible suffit à tuer la moitié des animaux.'),
      F('le produit B, dont la DL50 est la plus grande', 'Une grande DL50 correspond à un produit moins toxique.'),
      F('on ne peut pas comparer deux DL50', 'Pour la même voie et la même espèce, la comparaison est possible.'),
    ] }),
  P({ id: 'fds-val-vlep', schema: { type: 'fdsSchema' }, domaine: DOM, niveau: 2, titre: 'Comparer des ppm et des mg/m³', plausible: false,
    enonce: 'La rubrique 8 d’un solvant donne une VLEP sur 8 heures de 50 ppm, soit 178 mg/m³. Une mesure dans l’atelier donne 120 mg/m³. Un élève écrit : « 120 est plus grand que 50, donc la VLEP est dépassée. »',
    reperes: [['VLEP 8 h', '50 ppm = 178 mg/m³'], ['Mesure', '120 mg/m³'], ['Règle', 'comparer deux valeurs exprimées dans la même unité']],
    ver: 'L’élève compare des mg/m³ à des ppm. Dans la même unité, 120 mg/m³ est inférieur à 178 mg/m³ : la VLEP n’est pas dépassée.',
    q2: 'Comment comparer correctement la mesure à la limite ?',
    options: [
      V('avec la même unité : 120 mg/m³ à 178 mg/m³', 'La limite a la même valeur dans les deux unités : on utilise celle de la mesure.'),
      F('en prenant la plus petite des deux limites, 50', '50 et 178 sont la même limite dans deux unités, pas deux limites différentes.'),
      F('en additionnant les deux valeurs de la fiche', 'Les deux valeurs de la fiche expriment la même limite : on ne les additionne pas.'),
    ] }),
  P({ id: 'fds-val-evier', schema: { type: 'fdsSchema' }, domaine: DOM, niveau: 2, titre: 'Dangereux ou pas pour l’évier ?', plausible: false,
    enonce: 'Un élève lit la rubrique 2 d’un solvant : « Attention, mention H336 (somnolence, vertiges) ». Il en conclut : « Ce produit n’est pas dangereux pour l’environnement, je peux en verser un reste dans l’évier. »',
    reperes: [['Mention H lue', 'H336 : danger pour la santé'], ['Rubrique de l’élimination', 'rubrique 13'], ['Rubrique des effets sur la nature', 'rubrique 12']],
    ver: 'La mention H336 concerne la santé, pas l’environnement. Pour éliminer un produit, il faut lire la rubrique 13 (et la rubrique 12 pour son effet sur le milieu aquatique) : un reste de solvant se met dans la filière de déchets prévue, pas à l’évier.',
    q2: 'Où l’élève doit-il chercher comment éliminer le reste ?',
    options: [
      V('dans la rubrique 13, relative à l’élimination', 'Elle indique la filière de déchets adaptée.'),
      F('dans la rubrique 2, avec les mentions H', 'La rubrique 2 décrit les dangers ; elle ne dit pas comment éliminer.'),
      F('dans la rubrique 14, relative au transport', 'La rubrique 14 concerne le transport du produit.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const nb = x => String(x).replace('.', ',');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const mil = n => NBSP(M.fmt(n));
export const FDS_SAPP = [
  { id: 'fds-sapp-vlep', schema: () => ({ type: 'fdsSchema' }), domaine: DOM, titre: 'Comparer une mesure d’air à la VLEP', noms: ['Pourcentage de la VLEP 8 h', 'Écart avec la VLEP 8 h'],
    gen: () => { const k = tire(M.VLEP_PRODUITS), v8 = M.FDS[k].vlep.h8[0]; return { k, v8, vct: M.FDS[k].vlep.ct[0], f: tire([0.2, 0.4, 0.5, 0.6, 0.8]), V0: tire([150, 300, 500]), n: tire([3, 4, 6]) }; },
    build: epure((p, q) => {
      const c = Math.round(p.v8 * p.f * 10) / 10;
      const tokens = { v8: tok(`${p.v8} ppm`, 'VLEP sur 8 heures (rubrique 8)', p.v8, 'ppm'), vct: tok(`${mil(p.vct)} ppm`, 'VLEP à court terme, 15 minutes (rubrique 8)', p.vct, 'ppm'), c: tok(`${nb(c)} ppm`, 'Concentration moyenne mesurée sur 8 heures', c, 'ppm'),
        V0: tok(`${p.V0} m³`, 'Volume de l’atelier', p.V0, 'm³'), n: tok(`${p.n} mesures`, 'Nombre de mesures effectuées', p.n, '') };
      const intro = ['La fiche de données de sécurité du ', M.nomF(p.k).toLowerCase(), ' indique une VLEP sur 8 heures de ', T('v8'), ' et une VLEP à court terme de ', T('vct'), '. Dans un atelier de ', T('V0'), ', ', T('n'), ' donnent une concentration moyenne de ', T('c'), ' sur 8 heures. '];
      const rais = { V0: 'Le volume de l’atelier n’intervient pas dans la comparaison des concentrations.', n: 'Le nombre de mesures n’intervient pas : on utilise leur moyenne, déjà donnée.', vct: 'La limite à court terme concerne une exposition de 15 minutes, pas une moyenne sur 8 heures.' };
      return q === 0
        ? { tokens, derivees: ['pourcentage = concentration mesurée ÷ VLEP × 100'], texte: [...intro, 'Quel pourcentage de la VLEP sur 8 heures la concentration mesurée représente-t-elle ?'], utiles: ['c', 'v8'], raisons: rais,
          cherche: { bonne: 'Le pourcentage de la VLEP 8 h atteint par la mesure', faux: ['La concentration limite à court terme', 'Le nombre de ppm de dépassement', 'La masse de solvant dans l’atelier'] }, manque: null, solution: { txt: 'p = frac(c|VLEP 8 h) × 100', val: Math.round(c / p.v8 * 1000) / 10, u: '%' } }
        : { tokens, derivees: ['écart = VLEP − concentration mesurée'], texte: [...intro, 'De combien de ppm la concentration moyenne mesurée est-elle inférieure à la VLEP sur 8 heures ?'], utiles: ['c', 'v8'], raisons: rais,
          cherche: { bonne: 'L’écart entre la VLEP 8 h et la mesure (en ppm)', faux: ['Le pourcentage de la VLEP atteint', 'La concentration limite à court terme', 'La concentration en mg/m³'] }, manque: null, solution: { txt: 'écart = VLEP 8 h − c', val: Math.round((p.v8 - c) * 10) / 10, u: 'ppm' } };
    }) },
  { id: 'fds-sapp-dose', schema: () => ({ type: 'fdsSchema' }), domaine: DOM, titre: 'Quelle masse de produit pour un essai de toxicité ?', noms: ['Masse correspondant à la DL50 pour un animal', 'Masse totale pour un lot d’animaux'],
    gen: () => ({ k: tire(M.COMPARABLES), m: tire([200, 250, 300, 350]), N: tire([5, 8, 10]), j: tire([7, 14]) }),
    build: epure((p, q) => {
      const D = M.FDS[p.k].dl50, mkg = p.m / 1000, dose = D * mkg;
      const tokens = { D: tok(`${mil(D)} mg/kg`, 'DL50 par ingestion chez le rat (rubrique 11)', D, 'mg/kg'), m: tok(`${p.m} g`, 'Masse d’un rat', p.m, 'g'), N: tok(`${p.N} rats`, 'Nombre de rats du lot', p.N, ''), j: tok(`${p.j} jours`, 'Durée d’observation', p.j, 'j') };
      const intro = ['La rubrique 11 de la FDS du ', M.nomF(p.k).toLowerCase(), ' donne une DL50 par ingestion de ', T('D'), ' chez le rat. Un lot de ', T('N'), ' pèse chacun ', T('m'), ' ; on les observe pendant ', T('j'), '. '];
      const rais = { j: 'La durée d’observation n’intervient pas dans le calcul de la dose.' };
      const der = { id: 'mkg', nom: 'Masse d’un rat en kilogrammes', expr: 'm = frac(m (en g)|1000)', val: mkg, u: 'kg' };
      return q === 0
        ? { tokens, derivees: [der], texte: [...intro, 'Quelle masse de produit correspond à la DL50 pour un seul rat ?'], utiles: ['D', 'm'], raisons: { ...rais, N: 'Le nombre de rats ne change pas la dose pour un seul animal.' },
          cherche: { bonne: 'La masse de produit correspondant à la DL50 pour un rat (en mg)', faux: ['La masse totale de produit pour tout le lot', 'La DL50 en g/kg', 'La masse d’un rat en milligrammes'] }, manque: null, solution: { txt: 'masse = DL50 × m (m en kg)', val: Math.round(dose * 100) / 100, u: 'mg' } }
        : { tokens, derivees: [der], texte: [...intro, 'Quelle masse de produit faut-il en tout pour recevoir la DL50 sur chacun des rats du lot ?'], utiles: ['D', 'm', 'N'], raisons: rais,
          cherche: { bonne: 'La masse totale de produit pour le lot (en mg)', faux: ['La masse de produit pour un seul rat', 'La masse totale du lot de rats', 'La DL50 du lot'] }, manque: null, solution: { txt: 'masse totale = N × DL50 × m (m en kg)', val: Math.round(p.N * dose * 100) / 100, u: 'mg' } };
    }) },
];
