// Exercices ANA, VAL et S'APP de la simulation 379 « Diagramme d'état, enthalpie de changement d'état et capacité thermique » (TSTL, PCM, séquence 12). Préfixe : ench-.
// Capacités visées (jamais affichées) : prévoir l'état physique d'un corps pur à T et p données ; définir une enthalpie de changement d'état et prévoir
// son signe ; citer et exploiter ΔH = m c ΔT pour une phase condensée. Situations originales (aucune espèce, valeur ni situation des documents du cours).
// Valeurs des tables arrondies : éthanol c = 2,44 kJ·kg⁻¹·K⁻¹, ébullition 78 °C, L(vap) ≈ 840 kJ·kg⁻¹ ; étain : fusion 232 °C ; huile alimentaire c ≈ 2,0 kJ·kg⁻¹·K⁻¹.
const DOM = 'Énergie chimique : changements d’état et capacité thermique';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ENCH_ANA = [
  { id: 'ench-ana-etat', domaine: DOM, titre: 'L’ammoniac à −50 °C',
    enonce: 'Sous 1 bar, l’ammoniac fond à −78 °C et bout à −33 °C. On le refroidit, toujours sous 1 bar, jusqu’à −50 °C.', q: 'Quel est l’état de l’ammoniac à −50 °C et 1 bar ?', options: [
      V('liquide, entre sa fusion et son ébullition', 'Sous 1 bar, entre la température de fusion (−78 °C) et la température d’ébullition (−33 °C), l’ammoniac est liquide.'),
      F('gazeux, car −50 °C est une température basse', 'Une température basse favorise au contraire les états condensés : sous −33 °C, l’ammoniac ne bout plus.'),
      F('solide, car il est en dessous de 0 °C', '0 °C est la température de fusion de l’eau, pas celle de l’ammoniac (−78 °C).'),
      F('liquide et gazeux à la fois', 'Les deux états coexistent seulement à la température d’ébullition, −33 °C sous 1 bar.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sous 1 bar, un corps pur est liquide entre sa température de fusion et sa température d’ébullition', 'Pour l’ammoniac : fusion à −78 °C, ébullition à −33 °C ; −50 °C est entre les deux.'),
      F('plus la température est basse, plus un corps pur est solide, quelle que soit la substance', 'Le passage à l’état solide se fait sous la température de fusion propre à chaque corps : −78 °C pour l’ammoniac.'),
      F('un corps pur est solide en dessous de 0 °C, quelle que soit la substance considérée', '0 °C est la température de fusion de l’eau, pas une valeur universelle.'),
    ] } },
  { id: 'ench-ana-givre', domaine: DOM, titre: 'Le givre qui disparaît',
    enonce: 'Par un matin froid et sec, le givre déposé sur une vitre disparaît peu à peu sans jamais former de gouttes d’eau liquide.', q: 'Quel est le signe de la variation d’enthalpie ΔH de l’eau pendant ce changement d’état ?', options: [
      V('positif : c’est une sublimation', 'Solide → gaz : les interactions entre molécules d’eau sont rompues, l’eau reçoit de l’énergie de l’extérieur, ΔH > 0.'),
      F('négatif : le givre se condense', 'La condensation est le passage gaz → solide, c’est le sens inverse.'),
      F('nul : la température ne change pas', 'Le changement d’état se fait à température constante, mais l’eau reçoit tout de même de l’énergie.'),
      F('négatif, car il fait froid dehors', 'Le signe dépend du sens du changement d’état, pas de la température extérieure.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le givre passe directement de solide à gaz : rompre les interactions entre molécules demande de l’énergie', 'Rompre des interactions coûte de l’énergie : l’eau en reçoit, ΔH > 0.'),
      F('le givre disparaît parce qu’il fait froid : l’eau cède de l’énergie en se solidifiant', 'Le froid n’est pas la cause : le givre part parce que l’eau reçoit de l’énergie de l’air.'),
      F('un changement d’état se fait à température constante, donc sans échange d’énergie avec l’extérieur', 'Pendant un changement d’état la température reste constante, mais l’énergie échangée n’est pas nulle.'),
    ] } },
  { id: 'ench-ana-etain', domaine: DOM, titre: 'Le palier de l’étain fondu',
    enonce: 'Un creuset contient de l’étain liquide que l’on laisse refroidir à l’air. Sa température baisse, puis reste égale à 232 °C pendant plusieurs minutes, avant de baisser à nouveau.', q: 'Que se passe-t-il pendant le palier à 232 °C ?', options: [
      V('il se solidifie et cède de l’énergie', 'Le palier de la courbe de refroidissement correspond à la solidification : des interactions se forment, l’étain cède de l’énergie, ΔH < 0, à température constante.'),
      F('il ne cède plus d’énergie à l’air', 'L’étain continue de céder de l’énergie : elle provient de la formation des interactions, pas d’une baisse de température.'),
      F('il fond, car il reçoit de l’énergie', 'L’étain refroidit : il cède de l’énergie, il ne peut pas fondre.'),
      F('il se vaporise à la surface du creuset', 'La vaporisation demanderait de l’énergie ; ici le liquide passe à l’état solide.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('pendant la solidification, la température reste constante : l’énergie cédée vient de la formation des interactions', 'L’étain cède de l’énergie à l’air tout en restant à 232 °C, tant qu’il reste du liquide.'),
      F('un palier de température signifie qu’il n’y a plus aucun échange d’énergie avec le milieu extérieur', 'Le palier signale un changement d’état : l’échange d’énergie continue, il ne modifie pas la température.'),
      F('un palier correspond toujours à une fusion, qui absorbe de l’énergie du milieu', 'L’étain refroidit : il cède de l’énergie, c’est une solidification et non une fusion.'),
    ] } },
  { id: 'ench-ana-huile', domaine: DOM, titre: 'Même énergie, deux liquides',
    enonce: 'On fournit la même énergie, sans changement d’état, à 1,0 kg d’eau (c = 4,18 kJ·kg⁻¹·K⁻¹) et à 1,0 kg d’huile alimentaire (c ≈ 2,0 kJ·kg⁻¹·K⁻¹), à partir de la même température.', q: 'Quel liquide s’échauffe le plus ?', options: [
      V('l’huile, environ deux fois plus que l’eau', 'ΔT = frac(ΔH|m c) : à ΔH et m égaux, ΔT est inversement proportionnelle à c ; c(huile) est environ la moitié de c(eau).'),
      F('l’eau, car sa capacité thermique est plus grande', 'Une grande capacité thermique signifie qu’il faut beaucoup d’énergie pour élever la température : l’eau s’échauffe moins.'),
      F('les deux autant, car la masse est la même', 'À masse égale, l’échauffement dépend encore de c.'),
      F('on ne peut pas savoir sans la durée de chauffage', 'L’énergie reçue est la même : la durée n’intervient pas dans ΔH = m c ΔT.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('ΔT = frac(ΔH|m c) : à énergie et masse égales, ΔT est inversement proportionnelle à c', 'c(huile) ≈ 2,0 contre 4,18 pour l’eau : ΔT(huile) ≈ 2 × ΔT(eau).'),
      F('une grande capacité thermique veut dire qu’on s’échauffe vite pour une même énergie', 'C’est l’inverse : plus c est grande, plus il faut d’énergie pour la même élévation de température.'),
      F('à masse égale, tous les liquides s’échauffent de la même façon avec la même énergie', 'La masse seule ne suffit pas : l’échauffement dépend aussi de la capacité thermique massique.'),
    ] } },
];

export const ENCH_VAL = [
  P({ id: 'ench-val-unite', domaine: DOM, niveau: 1, titre: 'Chauffer de l’éthanol', plausible: false,
    enonce: 'Un élève calcule l’énergie reçue par 250 g d’éthanol liquide chauffé de 20 °C à 60 °C (c = 2,44 kJ·kg⁻¹·K⁻¹) : « ΔH = m c ΔT = 250 × 2,44 × 40 = 24 400 kJ. »',
    reperes: [['Chauffer 1 kg d’eau de 1 K', 'environ 4,2 kJ'], ['Énergie d’une barre chocolatée de 50 g', 'environ 1 000 kJ']],
    ver: 'Le résultat n’est pas plausible : 24 400 kJ suffirait à chauffer environ 70 kg d’eau de 20 °C à 100 °C. La masse doit être en kg : ΔH = 0,250 × 2,44 × 40 = 24,4 kJ.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('la masse est en grammes, pas en kilogrammes', 'c est en kJ·kg⁻¹·K⁻¹ : il faut m = 0,250 kg, d’où un résultat 1000 fois plus petit.'),
      F('ΔT aurait dû être converti en kelvins (313 K)', 'Une variation de température a la même valeur en °C et en K : ΔT = 40 K.'),
      F('il fallait diviser par c au lieu de multiplier', 'La relation est bien ΔH = m · c · ΔT.'),
    ],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’énergie nécessaire à chauffer 250 g d’éthanol de 40 K ?', aide: 'Chauffer 1 kg d’eau de 1 K demande environ 4 kJ ; l’éthanol demande à peu près moitié moins.', conclusion: 'Le résultat de l’élève (24 400 kJ) est mille fois plus grand que l’ordre de grandeur attendu : il n’est pas plausible.', options: [
      V('de l’ordre de 25 kJ, soit 25 000 J', '0,250 kg × 2,44 kJ·kg⁻¹·K⁻¹ × 40 K ≈ 24 kJ : c’est comparable à ce qu’il faut pour chauffer 250 g d’eau de 25 K.'),
      F('de l’ordre de 25 000 kJ, soit 25 MJ', 'Ce serait mille fois trop : la masse a été laissée en grammes.'),
      F('de l’ordre de 0,25 kJ, soit 250 J', 'Ce serait cent fois trop peu : l’énergie pour chauffer d’un seul degré 1 kg d’eau est déjà d’environ 4 kJ.'),
    ] } }),
  P({ id: 'ench-val-paraffine', domaine: DOM, niveau: 2, titre: 'Une paraffine qui se solidifie', plausible: true,
    enonce: 'Un mur de stockage thermique contient 1,0 kg d’une paraffine qui fond à 28 °C (L(fusion) = 200 kJ·kg⁻¹). La nuit, la paraffine liquide se solidifie à 28 °C. Un élève écrit : « ΔH(solidification) = −200 kJ ».',
    reperes: [['Fusion de 1 kg de glace', 'environ 334 kJ'], ['Vaporisation de 1 kg d’eau', 'environ 2 260 kJ']],
    ver: 'Le résultat est plausible : ΔH = −m · L(fusion) = −1,0 × 200 = −200 kJ. La solidification est le changement inverse de la fusion : même valeur, signe opposé. Cette énergie est cédée à la pièce, qui se réchauffe.',
    q2: 'Pourquoi le signe est-il négatif ?',
    options: [
      V('elle cède de l’énergie à la pièce qui l’entoure', 'Liquide → solide : des interactions se forment, la paraffine cède de l’énergie à son environnement, ΔH < 0.'),
      F('parce qu’il fait plus froid la nuit', 'Le signe dépend du sens du changement d’état, pas de la température de la pièce.'),
      F('parce que la température de la paraffine baisse', 'Pendant la solidification, la température reste égale à 28 °C.'),
    ],
    estimation: { q: 'On solidifie 1,0 kg de la paraffine qui fond à 28 °C. Que peut-on attendre pour la valeur et le signe de ΔH ?', aide: 'Fondre demande de l’énergie ; que fait le changement inverse ?', options: [
      V('la valeur de la fusion avec le signe opposé : environ −200 kJ', 'Solidification = changement inverse de la fusion : même valeur, signe opposé.'),
      F('la même valeur et le même signe que la fusion : environ +200 kJ', 'La solidification cède de l’énergie : ΔH est négatif, contrairement à la fusion.'),
      F('une valeur proche de zéro : la température ne change pas', 'La température est constante pendant le palier, mais l’énergie échangée est importante : c’est L × m.'),
    ] } }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); const dedans = ([k]) => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dedans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dedans)) }; };
const fr = (x, d) => Number(x).toFixed(d).replace('.', ',');

export const ENCH_SAPP = [
  {
    id: 'ench-sapp-ethanol', masquees: [0, 1], domaine: DOM, titre: 'Chauffer puis vaporiser de l’éthanol', noms: ['Chauffage du liquide', 'Vaporisation'],
    gen: () => ({ m: tire([100, 150, 200, 250]), Ti: tire([15, 20, 25]), P: tire([150, 300]), rho: 0.789 }),
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${p.m} g`, 'Masse d’éthanol', p.m, 'g'), Ti: tok(`${p.Ti} °C`, 'Température initiale', p.Ti, '°C'), Teb: tok('78 °C', 'Température d’ébullition sous 1 bar', 78, '°C'),
        c: tok('2,44 kJ·kg⁻¹·K⁻¹', 'Capacité thermique massique de l’éthanol liquide', 2.44, 'kJ·kg⁻¹·K⁻¹'), L: tok('840 kJ·kg⁻¹', 'Énergie massique de vaporisation', 840, 'kJ·kg⁻¹'),
        P: tok(`${p.P} W`, 'Puissance du chauffe-ballon', p.P, 'W'), rho: tok('0,789 g/mL', 'Masse volumique de l’éthanol', 0.789, 'g/mL'),
      };
      const texte = ['Un chauffe-ballon de ', T('P'), ' chauffe ', T('m'), ' d’éthanol liquide (masse volumique ', T('rho'), ') à ', T('Ti'), '. Sous 1 bar, l’éthanol bout à ', T('Teb'), ' ; capacité thermique massique : ', T('c'), ' ; énergie massique de vaporisation : ', T('L'), '. On néglige les pertes. '];
      if (q === 0) return { tokens, derivees: ['ΔH = m · c · ΔT'], texte: [...texte, 'Quelle énergie faut-il fournir pour amener l’éthanol à sa température d’ébullition ?'], utiles: ['m', 'c', 'Ti', 'Teb'],
        raisons: { L: 'L’énergie de vaporisation sert seulement pendant l’ébullition.', P: 'La puissance donnerait une durée, pas l’énergie demandée.', rho: 'La masse est déjà connue : la masse volumique ne sert pas.' },
        cherche: { bonne: 'L’énergie pour amener le liquide à ébullition', faux: ['L’énergie pour vaporiser tout l’éthanol', 'La durée du chauffage', 'Le volume d’éthanol'] },
        manque: null, solution: { txt: 'ΔH = m · c · (T(éb) − T(i))', val: p.m / 1000 * 2.44 * (78 - p.Ti), u: 'kJ' } };
      return { tokens, derivees: ['ΔH = m · L(vaporisation)'], texte: [...texte, 'Quelle énergie faut-il fournir ensuite pour vaporiser tout l’éthanol à 78 °C ?'], utiles: ['m', 'L'],
        raisons: { c: 'Pendant l’ébullition la température ne change pas : c ne sert pas.', Ti: 'La température initiale ne compte plus une fois l’ébullition atteinte.', Teb: 'La température du palier ne sert pas au calcul de m · L.', P: 'La puissance donnerait une durée, pas l’énergie demandée.', rho: 'La masse est déjà connue : la masse volumique ne sert pas.' },
        cherche: { bonne: 'L’énergie pour vaporiser tout l’éthanol', faux: ['L’énergie pour amener le liquide à ébullition', 'La durée du palier d’ébullition', 'La masse d’éthanol'] },
        manque: null, solution: { txt: 'ΔH = m · L(vaporisation)', val: p.m / 1000 * 840, u: 'kJ' } };
    }),
  },
  {
    id: 'ench-sapp-paraffine', domaine: DOM, titre: 'Un mur qui stocke l’énergie', noms: ['Énergie stockée à la fusion', 'Échauffement du solide'],
    gen: () => ({ m: tire([2.0, 3.0, 5.0]), Ti: tire([16, 18, 20]), S: tire([1.2, 1.5]), rho: 0.88 }),
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${fr(p.m, 1)} kg`, 'Masse de paraffine', p.m, 'kg'), Tf: tok('28 °C', 'Température de fusion', 28, '°C'), Ti: tok(`${p.Ti} °C`, 'Température du mur le matin', p.Ti, '°C'),
        L: tok('200 kJ·kg⁻¹', 'Énergie massique de fusion', 200, 'kJ·kg⁻¹'), c: tok('2,1 kJ·kg⁻¹·K⁻¹', 'Capacité thermique massique de la paraffine solide', 2.1, 'kJ·kg⁻¹·K⁻¹'),
        S: tok(`${fr(p.S, 1)} m²`, 'Surface du panneau', p.S, 'm²'), rho: tok('0,88 kg/L', 'Masse volumique de la paraffine', 0.88, 'kg/L'),
      };
      const texte = ['Un panneau mural de ', T('S'), ' contient ', T('m'), ' de paraffine (masse volumique ', T('rho'), '), un matériau qui fond à ', T('Tf'), '. Le matin, la paraffine est solide à ', T('Ti'), '. Données : capacité thermique massique du solide ', T('c'), ' ; énergie massique de fusion ', T('L'), '. '];
      if (q === 0) return { tokens, derivees: ['ΔH = m · L(fusion)'], texte: [...texte, 'Quelle énergie la paraffine stocke-t-elle en fondant entièrement à 28 °C ?'], utiles: ['m', 'L'],
        raisons: { c: 'Pendant la fusion, la température ne change pas : c ne sert pas.', Ti: 'La température du matin concerne l’échauffement du solide, pas la fusion.', Tf: 'La température du palier ne sert pas au calcul de m · L.', S: 'La surface du panneau ne sert pas au calcul.', rho: 'La masse est déjà donnée.' },
        cherche: { bonne: 'L’énergie stockée pendant la fusion', faux: ['L’énergie pour échauffer le solide', 'La température atteinte le soir', 'Le volume de paraffine'] },
        manque: null, solution: { txt: 'ΔH = m · L(fusion)', val: p.m * 200, u: 'kJ' } };
      return { tokens, derivees: ['ΔH = m · c · ΔT'], texte: [...texte, 'Quelle énergie la paraffine solide reçoit-elle avant de commencer à fondre ?'], utiles: ['m', 'c', 'Ti', 'Tf'],
        raisons: { L: 'L’énergie de fusion intervient seulement pendant la fusion.', S: 'La surface du panneau ne sert pas au calcul.', rho: 'La masse est déjà donnée.' },
        cherche: { bonne: 'L’énergie pour échauffer le solide jusqu’à 28 °C', faux: ['L’énergie stockée pendant la fusion', 'L’énergie cédée la nuit', 'Le volume de paraffine'] },
        manque: null, solution: { txt: 'ΔH = m · c · (T(fusion) − T(i))', val: p.m * 2.1 * (28 - p.Ti), u: 'kJ' } };
    }),
  },
];
