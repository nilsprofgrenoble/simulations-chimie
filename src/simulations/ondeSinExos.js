// Exercices ANA, VAL et S'APP de la simulation 383 « Onde progressive sinusoïdale : double périodicité, longueur d’onde et puissance » (TSTL, SPCL, Ondes, séquence 3). Préfixe : ondsi-.
// Capacités visées (jamais affichées) : caractériser une onde progressive sinusoïdale (fréquence, période, longueur d’onde, célérité, amplitude) ; distinguer
// périodicité spatiale et temporelle ; exploiter λ = v·T = v / f ; relier la puissance moyenne transportée et le carré de l’amplitude ; E = h f.
// Situations originales (hors documents du cours).
const DOM = 'Ondes progressives sinusoïdales';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ONDSI_ANA = [
  { id: 'ondsi-ana-photo', domaine: DOM, titre: 'Une photographie de la corde',
    enonce: 'Une longue corde est parcourue par une onde sinusoïdale. Sur une photographie prise à un instant précis, les crêtes successives sont régulièrement espacées de 30 cm. On ne dispose d’aucun film ni d’aucun enregistrement du mouvement d’un point.', q: 'Quelle grandeur la photographie seule permet-elle de déterminer ?', options: [
      V('la longueur d’onde, 30 cm', 'Un instantané montre la périodicité dans l’espace : la distance entre deux crêtes successives est la longueur d’onde.'),
      F('la période T de l’onde', 'La période est une durée : il faut suivre un point au cours du temps (film, capteur).'),
      F('la célérité de l’onde', 'La célérité demande aussi une durée (v = λ / T) : un instantané ne la donne pas.'),
      F('la fréquence de la source', 'La fréquence est l’inverse de la période, donc liée à l’évolution dans le temps.'),
    ] },
  { id: 'ondsi-ana-freq', domaine: DOM, titre: 'Doubler la fréquence',
    enonce: 'Une source impose une onde sinusoïdale à une corde tendue. La corde reste la même (même tension), mais on double la fréquence de la source.', q: 'Que devient la longueur d’onde ?', options: [
      V('elle est divisée par 2', 'La corde impose la célérité v, inchangée. Comme λ = frac(v|f), doubler f divise λ par 2.'),
      F('elle est multipliée par 2', 'C’est l’inverse : λ = frac(v|f) diminue quand f augmente.'),
      F('elle ne change pas, car la corde ne change pas', 'La corde impose v, pas λ : λ dépend aussi de la fréquence de la source.'),
      F('elle est divisée par 4', 'λ est inversement proportionnelle à f (et non à f²).'),
    ] },
  { id: 'ondsi-ana-milieu', domaine: DOM, titre: 'Du gaz au liquide',
    enonce: 'Un émetteur sonore, réglé sur une fréquence fixe, émet un son pur dans l’air, où la célérité du son est d’environ 340 m/s. On l’utilise ensuite dans l’eau sans toucher à son réglage : la célérité du son y est d’environ 1500 m/s.', q: 'Pour ce son, qu’est-ce qui change quand on passe de l’air à l’eau ?', options: [
      V('la longueur d’onde augmente ; la fréquence est la même', 'La fréquence est imposée par la source : elle ne change pas. La célérité augmente, donc λ = frac(v|f) augmente (environ 4 fois).'),
      F('la fréquence augmente ; la longueur d’onde est la même', 'C’est l’inverse : la source impose la fréquence, c’est λ qui s’adapte à la célérité.'),
      F('la fréquence et la longueur d’onde augmentent', 'La fréquence ne dépend que de la source, pas du milieu.'),
      F('rien ne change, c’est le même son', 'La célérité dépend du milieu : la longueur d’onde change.'),
    ] },
  { id: 'ondsi-ana-puissance', domaine: DOM, titre: 'Diviser l’amplitude',
    enonce: 'Une onde sinusoïdale sur une corde transporte une puissance moyenne P. Sans rien changer d’autre (même corde, même fréquence), on divise l’amplitude de l’onde par 3.', q: 'La puissance moyenne transportée devient :', options: [
      V('P divisée par 9', 'La puissance est proportionnelle au carré de l’amplitude : (frac(1|3))² = frac(1|9).'),
      F('P divisée par 3', 'Ce serait vrai si P était proportionnelle à A ; elle est proportionnelle à A².'),
      F('P divisée par 6', 'On ne retranche pas : la puissance varie comme le carré de l’amplitude.'),
      F('P inchangée, car la fréquence est la même', 'La fréquence est la même, mais l’amplitude intervient : P est proportionnelle à A².'),
    ] },
];

export const ONDSI_VAL = [
  P({ id: 'ondsi-val-puissance', domaine: DOM, niveau: 1, titre: 'Tripler l’amplitude', plausible: false,
    enonce: 'Sur une même corde et à la même fréquence, un élève mesure une puissance moyenne de 2,0 mW pour une amplitude de 1,0 cm. Il annonce : « avec une amplitude de 3,0 cm, la puissance moyenne sera de 6,0 mW ».',
    reperes: [['A₁', '1,0 cm'], ['P₁', '2,0 mW'], ['A₂', '3,0 cm']],
    ver: 'Le résultat n’est pas plausible : P est proportionnelle à A², donc P₂ = 2,0 × 3² = 18 mW et non 6,0 mW.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('il a pris P proportionnelle à A au lieu de A²', 'Le facteur est (A₂ / A₁)² = 9, et non 3.'),
      F('il aurait dû diviser par 3', 'Augmenter l’amplitude augmente la puissance.'),
      F('la fréquence a changé entre les deux mesures', 'L’énoncé précise que la fréquence est la même.'),
    ] }),
  P({ id: 'ondsi-val-ultrason', domaine: DOM, niveau: 2, titre: 'Longueur d’onde d’un ultrason', plausible: true,
    enonce: 'Un émetteur ultrasonore de fréquence 25 kHz fonctionne dans l’air, où la célérité du son est de 343 m/s. Un élève annonce une longueur d’onde de 1,4 cm.',
    reperes: [['f', '25 kHz = 25 000 Hz'], ['v', '343 m/s']],
    ver: 'Le résultat est plausible : λ = frac(v|f) = frac(343|25 000) = 0,0137 m, soit environ 1,4 cm.',
    q2: 'Pourquoi une longueur d’onde de l’ordre du centimètre est-elle cohérente ?',
    options: [
      V('une fréquence élevée donne une longueur d’onde courte', 'λ = frac(v|f) : avec une fréquence très grande, λ est très petite devant celle des sons audibles (de l’ordre du mètre).'),
      F('la célérité des ultrasons est plus petite que celle du son', 'La célérité est la même (343 m/s dans l’air) : c’est la fréquence qui diffère.'),
      F('la longueur d’onde ne dépend pas de la fréquence', 'Elle en dépend : λ = frac(v|f).'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = (x, d) => Number(x).toFixed(d).replace('.', ',').replace('-', '−');

export const ONDSI_SAPP = [
  {
    id: 'ondsi-sapp-hp', domaine: DOM, titre: 'Un haut-parleur et un microphone', noms: ['Longueur d’onde du son', 'Retard du signal'],
    gen: () => ({ f: tire([500, 800, 1000, 1250, 2000, 2500]), d: tire([1.20, 1.80, 2.40, 3.00, 4.50]), a: tire([12, 18, 25, 40]), w: tire([2, 5, 10]) }),
    build: epure((p, q) => {
      const tokens = {
        f: tok(`${p.f} Hz`, 'Fréquence du son', p.f, 'Hz'), v: tok('343 m/s', 'Célérité du son dans l’air', 343, 'm/s'), d: tok(`${fr(p.d, 2)} m`, 'Distance haut-parleur – microphone', p.d, 'm'),
        a: tok(`${p.a} mV`, 'Amplitude du signal du microphone', p.a, 'mV'), w: tok(`${p.w} W`, 'Puissance électrique du haut-parleur', p.w, 'W'),
      };
      const texte = ['Un haut-parleur émet un son pur de fréquence ', T('f'), ' dans l’air, où la célérité du son vaut ', T('v'), '. Il est alimenté avec une puissance électrique de ', T('w'), '. Un microphone placé à ', T('d'), ' du haut-parleur délivre un signal sinusoïdal d’amplitude ', T('a'), '. '];
      if (q === 0) return { tokens, derivees: ['λ = frac(v|f)'], texte: [...texte, 'Quelle est la longueur d’onde du son ?'], utiles: ['f', 'v'],
        raisons: { d: 'La distance ne sert pas à calculer la longueur d’onde.', a: 'L’amplitude du signal ne sert pas à calculer la longueur d’onde.', w: 'La puissance électrique ne sert pas au calcul.' },
        cherche: { bonne: 'La longueur d’onde du son', faux: ['La période du son', 'Le retard du signal', 'La puissance transportée'] },
        manque: null, solution: { txt: 'λ = frac(343|f)', val: 343 / p.f, u: 'm' } };
      return { tokens, derivees: ['retard = frac(d|v)'], texte: [...texte, 'Quel retard sépare l’émission du son et sa réception par le microphone ?'], utiles: ['d', 'v'],
        raisons: { f: 'La fréquence ne sert pas au calcul du retard.', a: 'L’amplitude du signal ne sert pas au calcul du retard.', w: 'La puissance électrique ne sert pas au calcul du retard.' },
        cherche: { bonne: 'Le retard du signal entre le haut-parleur et le microphone', faux: ['La longueur d’onde du son', 'La période du son', 'Le nombre de longueurs d’onde entre les deux'] },
        manque: null, solution: { txt: 'retard = frac(d|v)', val: p.d / 343 * 1000, u: 'ms' } };
    }),
  },
  {
    id: 'ondsi-sapp-laser', domaine: DOM, titre: 'Un pointeur laser vert', noms: ['Fréquence de la lumière', 'Énergie d’un photon'],
    gen: () => ({ lam: tire([505, 520, 532, 545]), p: tire([1, 5]), dia: tire([1, 2, 3]) }),
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde dans le vide', p.lam, 'nm'), c: tok('3,00 × 10⁸ m/s', 'Célérité de la lumière dans le vide', 3.00e8, 'm/s'), h: tok('6,63 × 10⁻³⁴ J·s', 'Constante de Planck', 6.63e-34, 'J·s'),
        p: tok(`${p.p} mW`, 'Puissance du faisceau', p.p, 'mW'), dia: tok(`${p.dia} mm`, 'Diamètre du faisceau', p.dia, 'mm'),
      };
      const texte = ['Un pointeur laser émet une lumière verte monochromatique de longueur d’onde ', T('lam'), ' dans le vide, avec une puissance de ', T('p'), ' ; le faisceau a un diamètre de ', T('dia'), '. On donne la célérité de la lumière dans le vide ', T('c'), ' et la constante de Planck ', T('h'), '. '];
      if (q === 0) return { tokens, derivees: ['f = frac(c|λ)'], texte: [...texte, 'Quelle est la fréquence de cette lumière ?'], utiles: ['lam', 'c'],
        raisons: { h: 'La constante de Planck sert à l’énergie, pas à la fréquence.', p: 'La puissance ne sert pas au calcul de la fréquence.', dia: 'Le diamètre du faisceau ne sert pas au calcul.' },
        cherche: { bonne: 'La fréquence de la lumière', faux: ['L’énergie d’un photon', 'La période de la lumière', 'Le nombre de photons émis par seconde'] },
        manque: null, solution: { txt: 'f = frac(3,00 × 10⁸|λ)', val: 3.00e8 / (p.lam * 1e-9) / 1e12, u: 'THz' } };
      return { tokens, derivees: ['f = frac(c|λ)', 'E = h · f'], texte: [...texte, 'Quelle est l’énergie d’un photon de cette lumière ?'], utiles: ['lam', 'c', 'h'],
        raisons: { p: 'La puissance du faisceau ne sert pas à l’énergie d’un seul photon.', dia: 'Le diamètre du faisceau ne sert pas au calcul.' },
        cherche: { bonne: 'L’énergie d’un photon', faux: ['La fréquence de la lumière', 'L’énergie émise par le laser en une seconde', 'Le nombre de photons émis par seconde'] },
        manque: null, solution: { txt: 'E = h · frac(c|λ)', val: 6.63e-34 * 3.00e8 / (p.lam * 1e-9) * 1e19, u: '× 10⁻¹⁹ J' } };
    }),
  },
];
