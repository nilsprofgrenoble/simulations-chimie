// Exercices ANA, VAL et S'APP de la simulation 373 « Étalonner un capteur : courbe d'étalonnage et gamme adaptée » (première STL, SPCL, Instrumentation). Préfixe : eta1-.
// Capacités visées (jamais affichées) : tracer et exploiter une courbe d'étalonnage ; vérifier que la gamme d'étalonnage est adaptée à la mesure ;
// discuter de la validité d'un résultat (écart à la référence et incertitude-type) ; identifier des sources d'erreurs.
// Situations propres au site (pas de photodiode, de thermocouple, de masses étalons, de Pt100, de transmetteur de température ni de diiode : liste interdite du Moodle).
const DOM = 'Étalonner un capteur ou une chaîne de mesure';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

export const ETA1_ANA = [
  { id: 'eta1-ana-etalon', domaine: DOM, titre: 'Les solutions tampons d’un pH-mètre',
    enonce: 'Avant une séance de TP, on étalonne un pH-mètre en plongeant son électrode dans des solutions tampons dont le pH, à 25 °C, est indiqué sur le flacon (4,00 ; 7,00 ; 10,00).', q: 'Quel rôle jouent ces solutions tampons ?', options: [
      F('elles nettoient l’électrode entre deux mesures de la séance', 'Le rinçage se fait à l’eau distillée ; les tampons servent à autre chose.'),
      V('ce sont des étalons : leur pH de référence est connu', 'On relève la tension de l’électrode pour chaque tampon : on établit la relation entre la tension et le pH.'),
      F('elles rendent l’électrode plus sensible aux ions oxonium', 'Elles ne modifient pas la sensibilité de l’électrode : elles servent de référence.'),
      F('elles remplacent l’électrode quand celle-ci est usée', 'Une solution ne remplace pas un capteur.'),
    ] },
  { id: 'eta1-ana-gamme', domaine: DOM, titre: 'Un pH-mètre étalonné avec deux tampons acides',
    enonce: 'Un pH-mètre est étalonné avec les tampons de pH 4,00 et 7,00. On l’utilise ensuite pour mesurer le pH d’un produit d’entretien et l’appareil affiche environ 10.', q: 'Que penser de cette mesure ?', options: [
      F('elle est fiable, car le pH-mètre a bien été étalonné', 'Il a été étalonné entre 4 et 7 seulement : 10 est en dehors de la gamme.'),
      F('elle est fausse : un pH-mètre ne mesure jamais au-delà de 7', 'Un pH-mètre mesure de 0 à 14 ; le problème est la gamme d’étalonnage.'),
      F('elle est fiable, car un tampon de pH 4 suffit à l’étalonnage', 'Un seul point ne fixe pas une droite.'),
      V('douteuse : il faut étalonner avec les tampons 7 et 10', 'La valeur est hors de la gamme d’étalonnage (4 à 7) : on étalonne avec des tampons qui encadrent la mesure.'),
    ] },
  { id: 'eta1-ana-plusieurs', domaine: DOM, titre: 'Combien d’étalons ?',
    enonce: 'Un élève propose d’étalonner un capteur de niveau d’eau avec une seule cuve de hauteur d’eau connue, en mesurant la tension de sortie du capteur.', q: 'Pourquoi cet étalonnage est-il insuffisant ?', options: [
      V('un seul point ne fixe pas la relation entre la sortie et l’entrée', 'Il faut au moins deux points pour une droite, et davantage pour vérifier qu’elle en est une.'),
      F('une cuve d’eau ne peut pas servir d’étalon de hauteur pour un capteur', 'Une hauteur d’eau connue peut tout à fait servir d’étalon.'),
      F('il faudrait mesurer la tension plusieurs fois dans cette même cuve', 'Répéter la mesure réduit la dispersion, mais ne donne toujours qu’un point.'),
      F('le capteur doit d’abord être étalonné par son constructeur', 'L’étalonnage se refait sur le capteur réellement utilisé.'),
    ] },
  { id: 'eta1-ana-equilibre', domaine: DOM, titre: 'Une tension notée trop tôt',
    enonce: 'Pendant l’étalonnage d’un capteur d’humidité, la sonde passe d’un bocal sec à un bocal très humide, que l’on referme. L’air du bocal met une à plusieurs heures à retrouver son humidité d’équilibre, et la tension du capteur monte lentement. Un élève la note au bout de cinq minutes.', q: 'Quel est l’effet sur ce point de la courbe d’étalonnage ?', options: [
      F('aucun : la tension se lit dès que la sonde est dans le bocal', 'L’air du bocal, ouvert puis refermé, et la sonde mettent longtemps à revenir à l’équilibre.'),
      F('la tension notée est trop grande, au-dessus de sa valeur stable', 'La tension monte vers sa valeur stable : elle est encore en dessous.'),
      V('la tension notée est trop faible : le point est sous la courbe', 'La tension n’a pas fini de monter : il faut attendre l’équilibre (souvent plusieurs heures), sinon c’est une source d’erreur.'),
      F('la tension est juste, mais l’humidité du bocal a baissé', 'C’est la sonde qui n’est pas à l’équilibre, pas l’étalon qui change.'),
    ] },
];

export const ETA1_VAL = [
  P({ id: 'eta1-val-extrapol', domaine: DOM, niveau: 2, titre: 'Une concentration en dioxygène extrapolée', plausible: false,
    enonce: 'Un capteur de dioxygène dissous a été étalonné à 20 °C en deux points : une solution sans dioxygène (0 mg/L) et une eau saturée en air (9,1 mg/L). Dans un bassin d’algues en plein soleil, l’eau est sursaturée ; un élève prolonge la droite d’étalonnage et annonce, sans réserve, 14 mg/L.',
    reperes: [['Étalons', '0 et 9,1 mg/L (à 20 °C)'], ['Valeur annoncée', '14 mg/L']],
    ver: 'Une eau sursaturée peut bien dépasser 9 mg/L, mais 14 mg/L est au-delà du plus grand étalon (9,1 mg/L) : la valeur est obtenue par extrapolation, sans preuve que la caractéristique reste affine. Il faudrait vérifier le capteur avec un étalon plus concentré avant d’annoncer ce résultat sans réserve.',
    q2: 'Pourquoi cette annonce n’est-elle pas plausible ?',
    options: [
      V('14 mg/L est hors de la gamme : c’est une extrapolation', 'Le modèle n’est établi qu’entre 0 et 9 mg/L.'),
      F('l’eau ne peut jamais contenir plus de 9 mg/L de dioxygène', 'Une eau sursaturée (photosynthèse) peut dépasser la saturation : le problème vient de la gamme d’étalonnage.'),
      F('il aurait fallu ajouter des étalons entre 0 et 9,1 mg/L', 'Ajouter des étalons dans la même gamme ne la prolonge pas.'),
    ] }),
  P({ id: 'eta1-val-valide', domaine: DOM, niveau: 2, titre: 'Un étalonnage validé', plausible: true,
    enonce: 'Après l’étalonnage d’un capteur de niveau avec cinq étalons, on recalcule la hauteur de chaque étalon avec le modèle. Les écarts à la référence vont de 0,2 à 0,7 cm ; l’incertitude-type sur la hauteur due au voltmètre vaut u(h) = 0,8 cm. Un technicien conclut que l’étalonnage est validé.',
    reperes: [['Écarts ER', '0,2 à 0,7 cm'], ['u(h)', '0,8 cm']],
    ver: 'Tous les écarts sont inférieurs à l’incertitude-type : le modèle retrouve les étalons à la précision attendue. La conclusion est plausible.',
    q2: 'Sur quoi repose cette conclusion ?',
    options: [
      F('sur le nombre d’étalons, cinq, qui suffit toujours à valider un étalonnage', 'Le nombre d’étalons ne suffit pas : il faut comparer les écarts à u(h).'),
      V('tous les écarts aux étalons sont inférieurs à u(h)', 'C’est le critère de validation : ER ≤ u(h) pour chaque étalon.'),
      F('sur le fait que les écarts sont tous positifs, donc dans le même sens', 'On compare la valeur absolue des écarts à l’incertitude-type.'),
    ] }),
  P({ id: 'eta1-val-inverse', domaine: DOM, niveau: 2, titre: 'Lire une mesure avec le modèle', plausible: false,
    enonce: 'L’étalonnage d’un capteur de niveau donne U = 0,40 × h + 0,20 (h en m, U en V), établi de 1 à 9 m. Le capteur délivre U = 2,20 V. Un élève calcule h = 0,40 × 2,20 + 0,20 = 1,08 m.',
    reperes: [['Modèle', 'U = 0,40 × h + 0,20'], ['U mesurée', '2,20 V']],
    ver: 'On connaît U et on cherche h : h = frac(U − 0,20|0,40) = frac(2,00|0,40) = 5,0 m. L’élève a appliqué la relation à l’envers, comme si h était la sortie.',
    q2: 'Quelle est l’erreur ?',
    options: [
      F('il aurait dû convertir la tension en millivolts', 'Les unités du modèle sont respectées ; l’erreur est ailleurs.'),
      F('le modèle ne s’applique pas, car 2,20 V est hors de la gamme', 'h = 5,0 m est bien dans la gamme 1 à 9 m.'),
      V('il a appliqué le modèle à l’envers : il fallait isoler h', 'h = frac(U − 0,20|0,40) = 5,0 m.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// pH-mètre : U (mV) = a × pH + b, a négatif (≈ −57 mV/pH), b ≈ 400 mV
export const ETA1_SAPP = [
  {
    id: 'eta1-sapp-ph', domaine: DOM, titre: 'Mesurer un pH avec l’étalonnage', noms: ['pH de l’échantillon', 'Incertitude-type sur le pH'],
    gen: () => { const a = tire([-55, -56, -57, -58]), b = tire([395, 400, 405, 410]), ph = tire([4.5, 5.0, 5.5, 6.0, 6.5, 8.0, 8.5, 9.0]); return { a, b, ph, u: Math.round(a * ph + b), uU: tire([1, 2]), T: tire([20, 22, 25]) }; },
    build: epure((p, q) => {
      const tokens = {
        a: tok(`${nbf(p.a, 0)} mV par unité de pH`, 'Coefficient directeur du modèle', p.a, 'mV'), b: tok(`${p.b} mV`, 'Ordonnée à l’origine du modèle', p.b, 'mV'),
        u: tok(`${p.u} mV`, 'Tension mesurée dans l’échantillon', p.u, 'mV'), uU: tok(`${p.uU} mV`, 'Incertitude-type sur la tension', p.uU, 'mV'),
        T: tok(`${p.T} °C`, 'Température de l’échantillon', p.T, '°C'), g: tok('4,00 à 10,00', 'Gamme des tampons d’étalonnage', 10, ''),
      };
      const raisons = { T: 'On suppose l’étalonnage fait à la même température : elle n’intervient pas dans le calcul.', g: 'La gamme permet de vérifier que la mesure est fiable, mais ne sert pas au calcul.' };
      return q === 0
        ? { tokens, derivees: ['pH = frac(U − b|a)'], texte: ['Un pH-mètre est étalonné avec trois tampons (pH ', T('g'), '). Le tableur donne U = a × pH + b avec a = ', T('a'), ' et b = ', T('b'), '. Dans un échantillon à ', T('T'), ', la tension mesurée vaut ', T('u'), ', avec une incertitude-type de ', T('uU'), '. Quel est le pH de l’échantillon ?'], utiles: ['a', 'b', 'u'],
          raisons: { ...raisons, uU: 'L’incertitude-type sur la tension sert à calculer u(pH), pas le pH lui-même.' }, cherche: { bonne: 'Le pH de l’échantillon', faux: ['L’incertitude-type sur le pH', 'La tension mesurée dans l’échantillon', 'Le pH des tampons d’étalonnage'] }, manque: null, solution: { txt: 'pH = frac(U − b|a)', val: (p.u - p.b) / p.a, u: '' } }
        : { tokens, derivees: ['u(pH) = frac(u(U)|sensibilité)'], texte: ['Un pH-mètre est étalonné avec trois tampons (pH ', T('g'), '). Le tableur donne U = a × pH + b avec a = ', T('a'), ' et b = ', T('b'), '. Dans un échantillon à ', T('T'), ', la tension mesurée vaut ', T('u'), ', avec une incertitude-type de ', T('uU'), '. Quelle est l’incertitude-type sur le pH ?'], utiles: ['a', 'uU'],
          raisons: { ...raisons, u: 'La valeur de la tension ne change pas u(pH) dans le domaine affine.', b: 'L’ordonnée à l’origine n’intervient pas dans u(pH).' }, cherche: { bonne: 'L’incertitude-type sur le pH', faux: ['Le pH de l’échantillon', 'La sensibilité de l’électrode', 'L’incertitude-type sur la tension'] }, manque: null, solution: { txt: 'u(pH) = frac(u(U)|sensibilité en valeur absolue)', val: p.uU / Math.abs(p.a), u: '' } };
    }),
  },
  {
    id: 'eta1-sapp-ecart', domaine: DOM, titre: 'Vérifier l’étalonnage sur un étalon', noms: ['Humidité calculée pour l’étalon', 'Écart à la référence'],
    gen: () => { const a = tire([0.0290, 0.0300, 0.0310, 0.0320]), b = tire([0.750, 0.800, 0.850]), s = tire([[32.8, 'chlorure de magnésium'], [52.9, 'nitrate de magnésium'], [75.3, 'chlorure de sodium']]), d = tire([-0.012, -0.008, 0.007, 0.011]); return { a, b, hr: s[0], sel: s[1], u: Math.round((a * s[0] + b + d) * 1000) / 1000 }; },
    build: epure((p, q) => {
      const tokens = {
        a: tok(`${nbf(p.a, 4)} V/%`, 'Coefficient directeur du modèle', p.a, 'V/%'), b: tok(`${nbf(p.b, 3)} V`, 'Ordonnée à l’origine du modèle', p.b, 'V'),
        hr: tok(`${nbf(p.hr, 1)} %`, 'Humidité de référence de l’étalon', p.hr, '%'), u: tok(`${nbf(p.u, 3)} V`, 'Tension notée pour l’étalon', p.u, 'V'),
        t: tok('25 °C', 'Température des étalons', 25, '°C'), n: tok('cinq', 'Nombre d’étalons utilisés', 5, ''),
      };
      const hc = (p.u - p.b) / p.a;
      const raisons = { t: 'La température fixe l’humidité de l’étalon, déjà donnée ; elle n’intervient pas dans le calcul.', n: 'Le nombre d’étalons ne change pas le calcul pour cet étalon.' };
      return q === 0
        ? { tokens, derivees: ['HR = frac(U − b|a)'], texte: ['Un capteur d’humidité est étalonné à ', T('t'), ' avec ', T('n'), ' étalons ; le tableur donne U = a × HR + b avec a = ', T('a'), ' et b = ', T('b'), '. Pour l’étalon de ', p.sel, ', d’humidité de référence ', T('hr'), ', la tension notée vaut ', T('u'), '. Quelle humidité le modèle donne-t-il pour cet étalon ?'], utiles: ['a', 'b', 'u'],
          raisons: { ...raisons, hr: 'L’humidité de référence sert à calculer l’écart, pas l’humidité calculée.' }, cherche: { bonne: 'L’humidité calculée par le modèle pour cet étalon (en %)', faux: ['L’humidité de référence de l’étalon', 'L’écart entre référence et calcul', 'La tension notée pour l’étalon'] }, manque: null, solution: { txt: 'HR(calculée) = frac(U − b|a)', val: hc, u: '%' } }
        : { tokens, derivees: ['HR(calculée) = frac(U − b|a)', 'ER = |HR(référence) − HR(calculée)|'], texte: ['Un capteur d’humidité est étalonné à ', T('t'), ' avec ', T('n'), ' étalons ; le tableur donne U = a × HR + b avec a = ', T('a'), ' et b = ', T('b'), '. Pour l’étalon de ', p.sel, ', d’humidité de référence ', T('hr'), ', la tension notée vaut ', T('u'), '. Quel est l’écart entre l’humidité de référence et l’humidité calculée ?'], utiles: ['a', 'b', 'u', 'hr'],
          raisons, cherche: { bonne: 'L’écart ER entre référence et valeur calculée (en %)', faux: ['L’humidité calculée par le modèle', 'L’incertitude-type sur l’humidité', 'La sensibilité du capteur'] }, manque: null, solution: { txt: 'ER = |HR(référence) − frac(U − b|a)|', val: Math.abs(p.hr - hc), u: '%' } };
    }),
  },
];
