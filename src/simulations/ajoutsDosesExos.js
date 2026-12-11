// Exercices ANA, VAL et S'APP de la simulation 399 « Ajouts dosés avec une électrode spécifique » (BTS Métiers de la Chimie, Analyse). Préfixe : ajd-.
// Capacités visées (jamais affichées) : exploiter une série d’ajouts dosés (dilution corrigée, pente = 1/C₀, ordonnée de contrôle) ; justifier le choix des ajouts dosés
// face à un effet de matrice ; connaître leur limite (espèce non détectée, hydrolyse) ; tampon TISAB, pH de travail. Situations propres au site : dentifrices fictifs.
const DOM = 'Ajouts dosés avec une électrode spécifique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',');
const tire = t => t[Math.floor(Math.random() * t.length)];

export const AJD_ANA = [
  { id: 'ajd-ana-pente', domaine: DOM, titre: 'Doubler la concentration en fluorure',
    enonce: 'Une électrode spécifique aux ions fluorure a une pente de −58 mV par décade à 20 °C. On dose un dentifrice dissous, en milieu tamponné. Un ajout d’étalon fait exactement doubler la concentration en F⁻ dans le bécher.', q: 'Que devient le potentiel E ?', options: [
      V('il diminue d’environ 17 mV', 'ΔE = S × log 2 = −58 × 0,30 ≈ −17 mV : la pente est négative pour un anion et un doublement vaut 0,30 décade.'),
      F('il diminue d’environ 58 mV', '58 mV correspond à une concentration multipliée par 10, pas par 2.'),
      F('il augmente d’environ 17 mV', 'Le sens est inversé : pour un anion, E diminue quand la concentration augmente.'),
      F('il ne change pas, car l’électrode est spécifique', 'Spécifique signifie que l’électrode répond à F⁻ seul ; elle répond bien aux variations de [F⁻].'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('E varie avec le logarithme de [F⁻], avec une pente négative', 'Loi de Nernst : E = K + S·log[F⁻], avec S ≈ −58 mV par décade pour un anion.'),
      F('E varie proportionnellement à [F⁻], avec une pente positive', 'La réponse est logarithmique, pas proportionnelle : doubler [F⁻] ne double pas E.'),
      F('E dépend uniquement du volume de l’échantillon dosé, pas de la concentration en fluorure', 'E dépend de l’activité de F⁻ ; le volume n’intervient que par la dilution.'),
    ] } },
  { id: 'ajd-ana-matrice', domaine: DOM, titre: 'Un dentifrice qui piège une partie du fluorure',
    enonce: 'Un dentifrice contient des ions qui complexent 30 % du fluorure : l’électrode ne voit que 70 % de F⁻, qu’il provienne de l’échantillon ou d’un ajout d’étalon dans le même bécher. On dose ce dentifrice par étalonnage externe (étalons dans l’eau avec tampon) et par ajouts dosés.', q: 'Quel résultat se rapproche de la teneur réelle ?', options: [
      V('les ajouts dosés ; l’étalonnage externe donne une valeur trop basse', 'Le piégeage est proportionnel : il agit pareillement sur F⁻ de l’échantillon et sur F⁻ ajouté, donc la droite des ajouts le corrige. L’étalonnage externe ne le voit pas.'),
      F('l’étalonnage externe ; les ajouts dosés donnent une valeur trop basse', 'C’est l’inverse : les étalons de l’étalonnage externe ne sont pas dans la matrice.'),
      F('les deux, car l’électrode est spécifique', 'Spécifique à F⁻ ne protège pas d’un piégeage de F⁻ par la matrice.'),
      F('aucun des deux, car le fluorure piégé ne peut jamais être dosé', 'Le piégeage proportionnel est corrigé par les ajouts dosés, puisque la matrice est la même à tous les points.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('tous les points des ajouts sont dans la même matrice que l’échantillon', 'Chaque point est mesuré dans le même milieu : la proportion de F⁻ piégé se retrouve à tous les points.'),
      F('les ajouts dosés détruisent le complexe piégeant le fluorure', 'Les ajouts ne détruisent rien : ils tiennent compte du piégeage.'),
      F('les ajouts dosés utilisent une électrode différente de celle de l’échantillon', 'L’électrode est la même.'),
    ] } },
  { id: 'ajd-ana-mfp', domaine: DOM, titre: 'Du fluor que l’électrode ne voit pas',
    enonce: 'Un dentifrice annoncé à 2 500 ppm de fluor contient du monofluorophosphate de sodium (MFP), dont le fluor est lié au phosphore, pour 40 % du fluor total. On le dose par ajouts dosés, sans traitement préalable : on trouve environ 1 500 ppm.', q: 'Que faut-il faire pour doser tout le fluor ?', options: [
      V('libérer F⁻ du MFP par hydrolyse acide avant la mesure', 'L’hydrolyse acide transforme le MFP en F⁻ détectable ; il faut ensuite neutraliser et ajouter le tampon.'),
      F('ajouter davantage d’étalon dans le bécher pour augmenter le signal', 'Ajouter de l’étalon ne révèle pas l’espèce que l’électrode ne voit pas.'),
      F('utiliser plus de points dans la droite pour mieux déterminer la pente', 'Plus de points précisent la pente mais ne changent pas la forme de fluor détectée.'),
      F('baisser la température du bécher pour stabiliser la mesure', 'La température modifie la pente S, pas la forme chimique du fluor.'),
    ],
    justification: { q: 'Quelle précaution de sécurité accompagne cette hydrolyse ?', options: [
      V('travailler sous hotte, en verrerie plastique, car HF peut se former', 'L’acidification libère HF, toxique et attaquant le verre ; on le neutralise avant la mesure.'),
      F('aucune : l’hydrolyse est sans risque, les acides dilués sont inoffensifs', 'L’acidité et HF imposent des précautions.'),
      F('chauffer à reflux dans un ballon en verre pour accélérer l’hydrolyse', 'HF attaque le verre : le plastique est de rigueur.'),
    ] } },
  { id: 'ajd-ana-ph', domaine: DOM, titre: 'Le pH du bécher',
    enonce: 'On dose le fluorure d’un dentifrice avec une électrode spécifique. Par erreur, le tampon n’a pas été ajouté et le pH de la solution vaut 2,5.', q: 'Que va-t-il se passer ?', options: [
      V('une partie de F⁻ devient HF, que l’électrode ne voit pas : la teneur trouvée est trop basse', 'En milieu très acide, F⁻ capte H⁺ pour donner HF : la concentration en F⁻ libre diminue.'),
      F('l’électrode mesure mieux, car l’acide augmente sa sensibilité à F⁻ et accélère sa réponse à chaque ajout', 'Aucun gain : l’acide fait disparaître une partie de F⁻.'),
      F('rien, car l’électrode est spécifique à F⁻ et ne dépend donc pas du pH de la solution', 'Spécifique ne dispense pas de maîtriser le pH.'),
      F('la teneur trouvée est trop haute, car l’acide libère du fluor supplémentaire', 'Le fluor transformé en HF n’est plus détecté : le résultat est trop bas.'),
    ],
    justification: { q: 'Pourquoi utilise-t-on un tampon pour travailler entre pH 5 et 8 ?', options: [
      V('pour éviter HF (acide) et l’interférence de OH⁻ (base)', 'En deçà de pH 5 environ, HF se forme ; au-delà de pH 8, OH⁻ perturbe la réponse.'),
      F('pour que la pente S devienne positive et que l’électrode réponde plus vite', 'La pente d’une électrode à F⁻ reste négative.'),
      F('pour dissoudre le dentifrice et ses composants insolubles', 'Le tampon fixe le pH et la force ionique, il ne dissout pas le dentifrice.'),
    ] } },
];

export const AJD_VAL = [
  P({ id: 'ajd-val-ordonnee', domaine: DOM, niveau: 2, titre: 'Une ordonnée à l’origine de 14 mL', plausible: false,
    enonce: 'Dans une série d’ajouts dosés, le volume de l’échantillon plus tampon vaut Vtot,i = 20 mL. Un élève trace y = (Vtot,i + Vet) × 10^(ΔE/S) en fonction de x et trouve une droite d’ordonnée à l’origine 14 mL. Il écrit : « Les points sont bien alignés (r² = 0,999), donc mon résultat est bon. »',
    reperes: [['Vtot,i', '20 mL'], ['Ordonnée à l’origine trouvée', '14 mL']],
    estimation: { q: 'Au point Vet = 0, que valent x et y ?', aide: 'x = 0 ; y = (Vtot,i + 0) × 10^0.', conclusion: 'À Vet = 0, y = Vtot,i = 20 mL : l’ordonnée à l’origine attendue est voisine de 20 mL, pas de 14 mL.', options: [
      V('x = 0 et y = 20 mL', 'Sans ajout, ΔE = 0 et y = Vtot,i.'),
      F('x = 0 et y = 0 (aucun ajout)', 'y vaut Vtot,i au premier point, pas 0.'),
      F('x = 20 et y = 0', 'x est proportionnel à Vet : il est nul au premier point.'),
    ] },
    ver: 'L’ordonnée à l’origine doit valoir à peu près Vtot,i (20 mL). Un écart de 30 % signale un problème (pente S fausse, dérive de E, erreur de volume). Un r² proche de 1 ne prouve pas que le résultat est juste.',
    q2: 'Quelle vérification s’impose ?',
    options: [
      V('vérifier la pente S (étalonnage du jour) et les volumes ajoutés', 'Une pente S fausse décale toute la droite et déforme l’ordonnée.'),
      F('rien, car r² est supérieur à 0,99 : les points sont bien alignés sur la droite', 'r² mesure l’alignement des points, pas la justesse du résultat.'),
      F('ajouter un point à Vet = 0', 'Le point Vet = 0 est déjà là : y vaut Vtot,i à ce point par définition.'),
    ] }),
  P({ id: 'ajd-val-mfp', domaine: DOM, niveau: 2, titre: 'Les ajouts dosés corrigent-ils tout ?', plausible: false,
    enonce: 'Un dentifrice est annoncé à 2 500 ppm de fluor (dont 40 % sous forme de monofluorophosphate). Un élève le dose par ajouts dosés, sans hydrolyse, et trouve 1 500 ppm. Il écrit : « Les ajouts dosés corrigent toute la matrice, mon résultat est donc exact ; l’étiquette est fausse. »',
    reperes: [['Étiquette', '2 500 ppm'], ['Résultat par ajouts', '1 500 ppm'], ['Fluor sous forme MFP', '40 %']],
    estimation: { q: 'Quelle teneur verrait l’électrode si seul le fluor libre (60 %) était détecté ?', aide: '60 % de 2 500 ppm.', conclusion: '0,60 × 2 500 = 1 500 ppm : le résultat correspond exactement au fluor libre. Le MFP n’est pas dosé.', options: [
      V('1 500 ppm', '0,60 × 2 500 ppm = 1 500 ppm.'),
      F('1 000 ppm', 'C’est la part du fluor sous forme MFP (40 %), pas du fluor libre.'),
      F('2 500 ppm', 'Ce serait la teneur totale, MFP compris.'),
    ] },
    ver: 'Les ajouts corrigent un effet de matrice proportionnel, pas une espèce que l’électrode ne voit pas. Le résultat dose le fluor libre ; le MFP exige une hydrolyse acide préalable.',
    q2: 'Quelle conclusion l’élève aurait-il dû écrire ?',
    options: [
      V('seul le fluor libre est dosé : il faut hydrolyser le MFP avant de conclure', 'La méthode ne voit pas le MFP : on ne peut pas dire que l’étiquette est fausse.'),
      F('l’étiquette est fausse, car deux méthodes différentes donnent le même résultat de 1 500 ppm', 'Les deux méthodes manquent la même espèce : leur accord ne prouve rien sur l’étiquette.'),
      F('la droite est mal tracée : il faut refaire les ajouts avec un autre étalon', 'La droite peut être parfaite ; c’est l’espèce dosée qui est incomplète.'),
    ] }),
  P({ id: 'ajd-val-teneur', domaine: DOM, niveau: 1, titre: 'Calculer la teneur d’un dentifrice', plausible: true,
    enonce: 'Un dentifrice annoncé à 1 450 ppm est dissous (0,70 g de pâte dans une fiole de 100 mL). Les ajouts dosés donnent une concentration de fluorure dans la fiole C₀ = 10,3 mg/L. Un élève calcule : teneur = frac(10,3 × 0,100|0,70 × 10⁻³) ≈ 1 470 mg/kg.',
    reperes: [['Masse de pâte', '0,70 g = 0,70 × 10⁻³ kg'], ['Volume de la fiole', '100 mL = 0,100 L']],
    estimation: { q: 'Quelle concentration C₀ correspondrait exactement à l’étiquette (1 450 ppm) ?', aide: 'C₀ = frac(teneur × masse (en kg)|volume (en L)).', conclusion: 'C₀ = frac(1 450 × 0,70 × 10⁻³|0,100) = 10,15 mg/L : la valeur trouvée (10,3) est à 1,5 % de cette valeur. Le résultat est plausible.', options: [
      V('environ 10,2 mg/L', '1 450 mg/kg × 0,70 × 10⁻³ kg = 1,015 mg dans 0,100 L, soit 10,15 mg/L.'),
      F('environ 1 015 mg/L', 'Ce serait oublier le facteur 100 : 1,015 mg dans 0,100 L donne 10,15 mg/L.'),
      F('environ 101 mg/L', 'La masse de pâte est de 0,70 g, soit 0,70 × 10⁻³ kg.'),
    ] },
    ver: 'Les conversions sont correctes (g en kg, mL en L) et le résultat, à 1,5 % de l’étiquette, est compatible avec l’incertitude typique de la méthode (quelques %).',
    q2: 'Pourquoi l’écart de 1,5 % à l’étiquette est-il acceptable ?',
    options: [
      V('il est plus petit que l’incertitude typique de la méthode (quelques %)', 'Un écart plus petit que l’incertitude ne permet pas de conclure à une différence.'),
      F('parce que la méthode est exacte, donc elle ne peut pas s’écarter de l’étiquette', 'Aucune mesure n’est exacte : on compare l’écart à l’incertitude.'),
      F('parce que 1,5 % est toujours acceptable', 'L’acceptabilité dépend de l’incertitude du dosage, pas d’un pourcentage fixe.'),
    ] }),
];

const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const NBSP = s => s.replace(/ /g, ' ');
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });

export const AJD_SAPP = [
  {
    id: 'ajd-sapp-teneur', domaine: DOM, titre: 'De la pente de la droite à la teneur du dentifrice', noms: ['Concentration C₀ de la fiole', 'Teneur du dentifrice'],
    gen: () => { const teneur = tire([1000, 1200, 1450, 1500]), m = tire([0.5, 0.6, 0.7, 0.8]), c0 = teneur * m / 100, a = Math.round(1 / c0 * 1e5) / 1e5; return { a, m, V: 100, T: tire([18, 20, 22]) }; },
    build: epure((p, q) => {
      const c0 = 1 / p.a, ten = c0 * p.V / 1000 / (p.m * 1e-3);
      const tokens = {
        a: tok(`${nbf(p.a, 5)} mL/µg`, 'Pente de la droite des ajouts', p.a, 'mL/µg'), m: tok(`${nbf(p.m, 2)} g`, 'Masse de pâte dissoute', p.m, 'g'), V: tok('100 mL', 'Volume de la fiole', p.V, 'mL'),
        T: tok(`${p.T} °C`, 'Température du bécher', p.T, '°C'), c0: tok(`${nbf(c0, 2)} mg/L`, 'Concentration C₀ de la fiole', c0, 'mg/L'),
      };
      const raisons = { T: 'La température intervient dans la pente S de l’électrode, pas dans la lecture de C₀ ou de la teneur.', m: 'La masse de pâte sert à passer de la fiole au dentifrice, pas à lire C₀.', V: 'Le volume de la fiole sert à passer de C₀ à la masse de fluorure, pas à calculer C₀.' };
      return q === 0
        ? { tokens, derivees: ['C₀ = frac(1|a)'], texte: ['Une série d’ajouts dosés donne une droite de pente ', T('a'), '. On a dissous ', T('m'), ' de dentifrice dans une fiole de ', T('V'), ', le bécher étant à ', T('T'), '. Quelle est la concentration C₀ en fluorure de la fiole ?'], utiles: ['a'],
          raisons, cherche: { bonne: 'La concentration C₀ de la fiole (en mg/L)', faux: ['La teneur du dentifrice en mg/kg', 'La pente S de l’électrode', 'La masse de fluorure ajoutée'] }, manque: null, solution: { txt: 'C₀ = frac(1|a)', val: c0, u: 'mg/L' } }
        : { tokens, derivees: ['teneur = frac(C₀ × V|m)'], texte: ['La fiole de ', T('V'), ' contient du fluorure à la concentration C₀ = ', T('c0'), ', pour ', T('m'), ' de dentifrice dissous (',  T('T'), '). Quelle est la teneur en fluorure du dentifrice, en mg par kg de pâte ?'], utiles: ['c0', 'm', 'V'],
          raisons: { T: raisons.T }, cherche: { bonne: 'La teneur du dentifrice en mg de F⁻ par kg de pâte', faux: ['La concentration C₀ de la fiole', 'La pente de la droite', 'La masse de pâte en kg'] }, manque: null, solution: { txt: 'teneur = frac(C₀ × V|m) avec V en L et m en kg', val: ten, u: 'mg/kg' } };
    }),
  },
];
