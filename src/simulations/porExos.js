// Exercices ANA, VAL et S'APP de la simulation 339 « Porteuse et sélection d’une station » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : por-.
// Capacités visées (jamais affichées) : expliquer le rôle d’une porteuse ; relier la sélection d’une station à un filtre passe-bande accordé ; calculer f0 = 1/(2π√LC) et la bande passante ; choisir Q selon la largeur du signal.
import * as M from './porModele.js';
const DOM = 'Porteuse et sélection d’une station';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const POR_ANA = [
  { id: 'por-ana-modul', schema: { type: 'porSchema', type2: 'modul' }, domaine: DOM, titre: 'Moduler avec un son deux fois plus aigu',
    enonce: 'Une porteuse de fréquence 900 kHz est modulée en amplitude par un son de fréquence 1 kHz. On double la fréquence du son, sans changer son amplitude.', q: 'Que devient le signal modulé ?', options: [
      V('la porteuse reste à 900 kHz ; son enveloppe oscille deux fois plus vite', 'L’amplitude de la porteuse suit le message : l’enveloppe varie à 2 kHz au lieu de 1 kHz.'),
      F('la fréquence de la porteuse passe à 1 800 kHz', 'Erreur : croire que le message modifie la fréquence de la porteuse. Dans une modulation d’amplitude, qu’est-ce qui varie ?'),
      F('la porteuse passe à 902 kHz, la fréquence du son s’ajoutant', 'Erreur : ajouter les deux fréquences. Le message ne décale pas la porteuse, il module son amplitude.'),
      F('le signal modulé ne change pas, seule la porteuse transporte l’information', 'Erreur : oublier que l’information est dans la variation de l’enveloppe, donc dans le message.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le message fait varier l’amplitude de la porteuse, dont la fréquence est fixée', 'L’enveloppe reproduit le message : si le message double de fréquence, l’enveloppe aussi.'),
      F('le message se superpose à la porteuse et décale sa fréquence au rythme du signal', 'Erreur : confondre modulation d’amplitude et modulation de fréquence.'),
      F('la porteuse est supprimée dès qu’elle est modulée par le message sonore', 'Erreur : la porteuse subsiste, c’est elle qui transporte le signal jusqu’au récepteur.'),
    ] } },
  { id: 'por-ana-accord', schema: { type: 'porSchema', type2: 'rlc' }, domaine: DOM, titre: 'Accorder un circuit un peu plus haut',
    enonce: 'Un circuit RLC série est accordé sur une station. On veut maintenant recevoir une station de fréquence plus élevée, en changeant seulement le condensateur variable.', q: 'Comment faut-il modifier la capacité C ?', options: [
      F('l’augmenter : f₀ croît avec C', 'Erreur : croire que f₀ varie comme C. Que donne la formule de f₀ quand C augmente ?'),
      F('la laisser telle quelle : seule L fixe la fréquence d’accord', 'Erreur : oublier que C intervient autant que L dans f₀.'),
      F('la rendre nulle pour supprimer la contrainte d’accord', 'Erreur : avec C = 0, la formule n’a plus de sens ; le circuit n’est plus un filtre accordé.'),
      V('la diminuer : f₀ varie en sens inverse de √C', 'f₀ = frac(1|2π √(LC)) : plus C est petit, plus f₀ est grand.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('f₀ est inversement proportionnelle à √(LC) : elle augmente quand C diminue', 'f₀ = frac(1|2π √(LC)).'),
      F('f₀ est proportionnelle à C : pour monter en fréquence, il faut un C plus grand', 'Erreur : inverser le sens de la dépendance.'),
      F('la fréquence d’accord est fixée par la résistance du circuit', 'Erreur : R fixe la largeur de bande, pas la fréquence d’accord.'),
    ] } },
  { id: 'por-ana-bande', schema: { type: 'porSchema', type2: 'spectre' }, domaine: DOM, titre: 'Une bande passante plus étroite',
    enonce: 'Un circuit accordé sur une station a une fréquence d’accord f₀ et un facteur de qualité Q. On remplace le résistor par un résistor de plus faible résistance, ce qui augmente Q sans changer f₀.', q: 'Que devient la bande passante Δf = frac(f₀|Q) ?', options: [
      F('elle s’élargit, car le circuit « laisse passer » plus de fréquences', 'Erreur : relier la bande à la quantité de signal reçue. Que devient Δf quand Q augmente ?'),
      V('elle se resserre, car Q augmente alors que f₀ ne change pas', 'Q plus grand donne Δf plus petit : le filtre est plus sélectif.'),
      F('elle ne change pas, car f₀ n’a pas changé', 'Erreur : oublier que Δf dépend aussi de Q.'),
      F('elle se décale vers les hautes fréquences', 'Erreur : confondre largeur de la bande et position f₀, qui est inchangée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('Δf = frac(f₀|Q) : f₀ ne change pas et Q augmente, donc Δf diminue', 'Dénominateur plus grand, quotient plus petit.'),
      F('une résistance plus faible dissipe moins, donc le circuit laisse passer plus de fréquences', 'Erreur : une dissipation plus faible rend la résonance plus aiguë, pas plus large.'),
      F('la bande passante ne dépend que de f₀', 'Erreur : elle dépend aussi de Q.'),
    ] } },
  { id: 'por-ana-voisine', schema: { type: 'porSchema', type2: 'spectre' }, domaine: DOM, titre: 'Station voisine et sélectivité',
    enonce: 'Un récepteur accordé sur une station A capte aussi une station B dont la fréquence est proche. On veut mieux éliminer B tout en recevant A, en changeant seulement le facteur de qualité Q du circuit.', q: 'Quelle modification de Q va dans ce sens ?', options: [
      F('diminuer Q, car un filtre peu sélectif élimine mieux B', 'Erreur : confondre peu sélectif et plus sélectif. Que devient la bande quand Q diminue ?'),
      F('ne pas toucher à Q : seule f₀ compte pour éliminer B', 'Erreur : oublier que Q fixe la largeur de la bande autour de f₀.'),
      V('augmenter Q, car un filtre sélectif élimine mieux B', 'Un Q plus grand resserre la bande autour de A : B, hors de la bande, est plus atténuée.'),
      F('diminuer Q pour élargir la bande et mieux recevoir A', 'Erreur : une bande plus large laisse aussi passer davantage B.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('un Q plus grand resserre la bande passante autour de f₀', 'Δf = frac(f₀|Q) diminue : B, en dehors de la bande, est plus atténuée.'),
      F('un Q plus grand déplace la fréquence d’accord, loin de B', 'Erreur : Q ne modifie pas f₀.'),
      F('un Q plus grand amplifie la station A et supprime B', 'Erreur : Q ne supprime rien ; il rend le filtre plus sélectif.'),
    ] } },
];

export const POR_VAL = [
  P({ id: 'por-val-accord', schema: { type: 'porSchema', type2: 'rlc' }, domaine: DOM, niveau: 2, titre: 'Une fréquence d’accord sans 2π', plausible: false,
    enonce: 'Un élève calcule la fréquence d’accord d’un circuit avec L = 220 µH et C = 150 pF. Il écrit f₀ = frac(1|√(LC)) = 5,5×10⁶ Hz et conclut que le circuit reçoit des stations vers 5,5 MHz.',
    reperes: [['Bande des ondes moyennes (radio AM)', '≈ 0,5 à 1,6 MHz'], ['Ordre de grandeur de LC', '3×10⁻¹⁴ s²']],
    estimation: { q: 'Quelle fréquence d’accord attend-on pour ce circuit ?', aide: 'Estimez √(LC) ≈ 2×10⁻⁷ s, puis la fréquence, sans oublier qu’une fréquence est une pulsation divisée par un facteur.', conclusion: 'La valeur annoncée (5,5 MHz) est plus de 6 fois supérieure à l’ordre de grandeur attendu (moins de 1 MHz) : elle n’est pas plausible.', options: [
      V('un peu moins de 1 MHz, soit quelques centaines de kHz', 'frac(1|2π × 2×10⁻⁷) ≈ 8×10⁵ Hz.'),
      F('plusieurs MHz, vers 5 MHz (cinq millions de hertz environ)', 'Cette valeur est celle de la pulsation propre en rad/s : il manque encore une division par 2π pour obtenir la fréquence.'),
      F('de l’ordre de 10 kHz, soit dix mille hertz environ', 'Ce serait 80 fois trop petit : l’ordre de grandeur de LC donne des centaines de kHz.'),
    ] },
    ver: 'La formule de l’accord contient le facteur 2π : f₀ = frac(1|2π √(LC)) ≈ 8,8×10⁵ Hz, soit environ 876 kHz. Sans le 2π, on obtient une pulsation (en rad/s), non une fréquence.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a utilisé des microhenrys au lieu de millihenrys dans le calcul', 'La conversion de µH en H est correcte : l’écart vient de la formule.'),
      V('il a oublié le facteur 2π dans la formule de la fréquence', 'Sans 2π, frac(1|√(LC)) est la pulsation propre en rad/s.'),
      F('il aurait dû utiliser la résistance R dans la formule', 'La fréquence d’accord ne dépend pas de R : R fixe seulement la largeur de bande (Q).'),
    ] }),
  P({ id: 'por-val-bande', schema: { type: 'porSchema', type2: 'spectre' }, domaine: DOM, niveau: 2, titre: 'Un facteur de qualité adapté à une station', plausible: true,
    enonce: 'On veut recevoir une station d’amplitude modulée dont la porteuse est à 900 kHz et dont le signal occupe 6,0 kHz de largeur (message jusqu’à 3,0 kHz). Un élève choisit un circuit de facteur de qualité Q = 100, soit une bande passante de 9,0 kHz, et juge ce choix adapté.',
    reperes: [['Stations d’ondes moyennes voisines', 'espacées d’environ 9 à 10 kHz']],
    estimation: { q: 'Quelle largeur de bande passante faut-il pour recevoir correctement cette station ?', aide: 'La bande doit laisser passer tout le signal sans en couper les bords, mais pas beaucoup plus, pour écarter les stations voisines.', conclusion: 'La bande annoncée (9,0 kHz) est légèrement supérieure à la largeur du signal (6,0 kHz) : le choix est plausible.', options: [
      V('un peu plus large que le signal, de l’ordre de 6 à 10 kHz', 'Le signal passe en entier et les stations voisines sont atténuées.'),
      F('très inférieure à 6 kHz, pour être le plus sélectif possible', 'Erreur : une bande trop étroite coupe les bords du signal et déforme le son.'),
      F('de l’ordre de 900 kHz, comme la porteuse', 'Erreur : confondre largeur de bande et fréquence d’accord.'),
    ] },
    ver: 'Δf = frac(f₀|Q) = frac(900 kHz|100) = 9,0 kHz. C’est un peu plus que les 6,0 kHz du signal : le son n’est pas déformé et les stations voisines, à environ 9 kHz, sont atténuées.',
    q2: 'Pourquoi ce choix est-il bon ?',
    options: [
      V('la bande dépasse un peu la largeur du signal, sans le couper', 'Δf = 9,0 kHz pour un signal de 6,0 kHz.'),
      F('un Q aussi élevé que possible est toujours préférable', 'Erreur : un Q trop élevé donnerait une bande plus étroite que le signal, donc un son déformé.'),
      F('la bande passante n’a pas d’importance pour une station d’amplitude modulée', 'Erreur : une bande trop étroite coupe les composantes du message.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbr = (x, d) => M.fr(x, d);
export const POR_SAPP = [
  {
    id: 'por-sapp-accord', masquees: [0, 1], schema: () => ({ type: 'porSchema', type2: 'rlc' }), domaine: DOM, titre: 'Fréquence d’accord et capacité pour une station', noms: ['Fréquence d’accord', 'Capacité pour une station'],
    gen: () => { const L = tire([180, 220, 270, 330, 390]), Cp = tire([100, 120, 150, 180, 220]), fs = tire([700, 810, 900, 1000, 1100]), R = tire([8, 12, 15]);
      return { L, Cp, fs, R, f0: M.f0(L * 1e-6, Cp * 1e-12) / 1e3, Cs: M.capaPour(fs * 1e3, L * 1e-6) * 1e12 }; },
    build: epure((p, q) => {
      const tokens = {
        L: tok(`${p.L} µH`, 'Inductance de la bobine', p.L, 'µH'), Cp: tok(`${p.Cp} pF`, 'Capacité du condensateur', p.Cp, 'pF'),
        R: tok(`${p.R} Ω`, 'Résistance du circuit', p.R, 'Ω'), fs: tok(`${p.fs} kHz`, 'Fréquence de la station à recevoir', p.fs, 'kHz'),
      };
      return q === 0
        ? { tokens, derivees: ['f₀ = frac(1|2π √(LC))'], texte: ['Un récepteur utilise un circuit RLC série avec une bobine de ', T('L'), ', un condensateur de ', T('Cp'), ' et un résistor de ', T('R'), '. Une station émet à ', T('fs'), '. Quelle est la fréquence d’accord du circuit ?'], utiles: ['L', 'Cp'],
          raisons: { R: 'La résistance fixe la largeur de la bande passante, pas la fréquence d’accord.', fs: 'La fréquence de la station sert à vérifier l’accord, pas à calculer f₀ avec L et C.' }, cherche: { bonne: 'La fréquence d’accord du circuit', faux: ['La bande passante du circuit', 'La capacité à régler pour la station', 'Le facteur de qualité du circuit'] }, manque: null, solution: { txt: 'frac(1|2π √(L × C))', val: p.f0, u: 'kHz' } }
        : { tokens, derivees: ['C = frac(1|4π² f² L)'], texte: ['Un récepteur utilise un circuit RLC série avec une bobine de ', T('L'), ', un condensateur réglable et un résistor de ', T('R'), '. On veut recevoir une station qui émet à ', T('fs'), ' (le condensateur actuel est de ', T('Cp'), '). Quelle capacité faut-il régler ?'], utiles: ['L', 'fs'],
          raisons: { R: 'La résistance fixe la largeur de la bande passante, pas la fréquence d’accord.', Cp: 'La capacité actuelle est celle d’un autre réglage : on cherche la nouvelle valeur.' }, cherche: { bonne: 'La capacité à régler pour accorder le circuit sur la station', faux: ['La fréquence d’accord actuelle', 'La bande passante du circuit', 'La résistance à utiliser'] }, manque: null, solution: { txt: 'frac(1|4π² f² L)', val: p.Cs, u: 'pF' } };
    }),
  },
  {
    id: 'por-sapp-bande', schema: () => ({ type: 'porSchema', type2: 'spectre' }), domaine: DOM, titre: 'Bande passante et rejet d’une station voisine', noms: ['Bande passante du circuit', 'Rapport des amplitudes à la voisine'],
    gen: () => { const f0 = tire([810, 900, 1008, 1215]), Q = tire([50, 80, 100, 150]), ecart = tire([15, 20, 25, 30]), fm = tire([2.5, 3, 4]), Rc = tire([6, 10, 15]); const fb = f0 + ecart; return { f0, Q, ecart, fb, fm, Rc, df: f0 / Q, h: M.H(fb, f0, Q) }; },
    build: epure((p, q) => {
      const tokens = {
        f0: tok(`${p.f0} kHz`, 'Fréquence d’accord', p.f0, 'kHz'), Q: tok(`${p.Q}`, 'Facteur de qualité', p.Q, ''),
        fb: tok(`${p.fb} kHz`, 'Fréquence de la station voisine', p.fb, 'kHz'), fm: tok(`${nbr(p.fm, 1)} kHz`, 'Fréquence maximale du message', p.fm, 'kHz'), Rc: tok(`${p.Rc} Ω`, 'Résistance du circuit', p.Rc, 'Ω'),
      };
      return q === 0
        ? { tokens, derivees: ['Δf = frac(f₀|Q)'], texte: ['Un circuit accordé sur ', T('f0'), ' a un facteur de qualité de ', T('Q'), '. Une station voisine émet à ', T('fb'), ' et le message de la station reçue va jusqu’à ', T('fm'), '. Quelle est la bande passante du circuit ?'], utiles: ['f0', 'Q'],
          raisons: { fb: 'La fréquence de la station voisine sert à son atténuation, pas à la bande passante.', fm: 'La fréquence du message sert à choisir Q, pas à calculer la bande passante.' }, cherche: { bonne: 'La bande passante du circuit', faux: ['La largeur du signal modulé', 'La fréquence d’accord', 'L’atténuation de la station voisine'] }, manque: null, solution: { txt: 'frac(f₀|Q)', val: p.df, u: 'kHz' } }
        : { tokens, derivees: ['H = frac(1|√(1 + Q² (frac(f|f₀) − frac(f₀|f))²))'], texte: ['Un circuit accordé sur ', T('f0'), ' a un facteur de qualité de ', T('Q'), '. Une station voisine émet à ', T('fb'), ' et le message de la station reçue va jusqu’à ', T('fm'), '. Quel est le rapport entre l’amplitude de la voisine et celle de la station reçue, à la sortie ? Le résistor du circuit vaut ', T('Rc'), '.'], utiles: ['f0', 'Q', 'fb'],
          raisons: { Rc: 'La résistance est déjà prise en compte dans le facteur de qualité Q, qui est donné.', fm: 'La fréquence du message n’intervient pas dans l’atténuation d’une fréquence donnée.' }, cherche: { bonne: 'Le rapport des amplitudes de la station voisine et de la station reçue', faux: ['La bande passante du circuit', 'La largeur du signal modulé', 'Le facteur de qualité nécessaire'] }, manque: null, solution: { txt: 'H(f)', val: p.h, u: '' } };
    }),
  },
];
