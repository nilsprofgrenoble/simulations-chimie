// Exercices ANA, VAL et S'APP de la simulation 426 « Forces et chute verticale » (première STL, PCM). Préfixe : int1-.
// Capacités visées (jamais affichées) : bilan de forces, principe d'inertie, Δv ≈ (ΣF/m)Δt, seconde loi de Newton ; poids et gravitation ;
// chute libre et effet des frottements ; énergie cinétique, travail, puissance moyenne.
// Situations propres au site : aucune activité ni valeur des séquences 7 à 9 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const INT1_DOM = 'Forces, chute verticale, énergie et puissance';
const DOM = INT1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const INT1_ANA = [
  { id: 'int1-ana-peniche', domaine: DOM, titre: 'Une péniche à vitesse constante',
    enonce: 'Une péniche avance en ligne droite à vitesse constante sur un canal. Son hélice exerce une force de propulsion ; l’eau exerce une force de frottement.', q: 'Comment se comparent ces deux forces ?', options: [
      F('la propulsion est plus grande, sinon la péniche reculerait', 'Une force plus grande ferait augmenter la vitesse.'),
      V('elles ont la même valeur', 'Mouvement rectiligne uniforme : les forces se compensent.'),
      F('le frottement est plus grand, puisque l’eau freine', 'La péniche ralentirait.'),
    ],
    justification: { q: 'Sur quelle loi repose la réponse ?', options: [
      V('le principe d’inertie', 'Vitesse constante en ligne droite ⇔ forces compensées.'),
      F('la loi de la gravitation', 'Elle concerne l’attraction entre masses.'),
      F('la conservation de la masse', 'Elle ne relie pas forces et mouvement.'),
    ] } },
  { id: 'int1-ana-masse', domaine: DOM, titre: 'Deux caisses poussées',
    enonce: 'On pousse pendant 2 s, avec la même force et sur le même sol sans frottement, deux caisses parties de l’arrêt : l’une de 20 kg, l’autre de 40 kg.', q: 'Laquelle gagne le plus de vitesse ?', options: [
      F('les deux gagnent la même vitesse', 'À force égale, la masse change la variation de vitesse.'),
      F('la caisse de 40 kg', 'Une masse plus grande s’oppose davantage au changement de vitesse.'),
      V('la caisse de 20 kg', 'Δv ≈ (ΣF divisé par m) × Δt : deux fois plus pour une masse deux fois plus petite.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le poids de la caisse légère la pousse en avant', 'Le poids est vertical : il n’agit pas horizontalement.'),
      V('Δv est inversement proportionnelle à la masse', 'À force et durée égales.'),
      F('la caisse lourde frotte forcément plus', 'Le sol est sans frottement ici.'),
    ] } },
  { id: 'int1-ana-papier', domaine: DOM, titre: 'Deux feuilles de papier',
    enonce: 'On lâche de la même hauteur deux feuilles identiques : l’une à plat, l’autre froissée en boule.', q: 'Laquelle touche le sol la première ?', options: [
      V('la feuille froissée en boule', 'Elle subit un frottement de l’air bien plus faible.'),
      F('la feuille à plat, plus large', 'Plus large, elle est davantage freinée par l’air.'),
      F('les deux en même temps, elles ont la même masse', 'Ce serait vrai dans le vide.'),
    ],
    justification: { q: 'Qu’est-ce qui diffère entre les deux chutes ?', options: [
      F('leur poids', 'Même masse, même poids.'),
      F('la poussée d’Archimède de l’air', 'Elle reste minuscule devant le poids dans les deux cas.'),
      V('la force de frottement de l’air', 'Elle dépend de la forme et de la surface présentée.'),
    ] } },
];

export const INT1_VAL = [
  P({ id: 'int1-val-poids', domaine: DOM, niveau: 1, titre: 'Le poids d’un sac', plausible: false,
    enonce: 'Sur une étiquette d’exercice, on lit : « ce sac de farine a un poids de 5 kg ».',
    reperes: [['Poids', 'une force, en newtons'], ['g', '9,8 N/kg']],
    estimation: { q: 'Quel est le poids d’un objet de masse 5 kg ?', aide: 'P = m × g.', conclusion: 'P ≈ 5 × 9,8 ≈ 49 N : 5 kg est sa masse.', options: [
      V('environ 49 N', 'P = m × g = 5 × 9,8 ≈ 49 N : le poids se mesure en newtons.'),
      F('environ 5 N', 'On a oublié de multiplier par g.'),
      F('exactement 5 kg', 'C’est une masse, pas une force.'),
    ] },
    ver: 'Pas plausible : 5 kg est une masse. Le poids, une force, vaut environ 49 N.',
    q2: 'Quelle confusion fait l’étiquette ?',
    options: [
      F('entre le poids et le volume du sac', 'Le volume ne s’exprime pas en kg.'),
      V('entre masse (kg) et poids (N)', 'Le poids vaut m × g.'),
      F('entre le poids et la densité', 'La densité est sans unité.'),
    ] }),
  P({ id: 'int1-val-balcon', domaine: DOM, niveau: 2, titre: 'Un pot de fleurs qui tombe', plausible: true,
    enonce: 'Un pot de fleurs tombe d’un balcon situé 5,0 m au-dessus du trottoir. On estime qu’il arrive au sol à environ 10 m/s.',
    reperes: [['Chute libre', 'z = ½ g t², v = g t'], ['g', '9,8 m/s²']],
    estimation: { q: 'Combien de temps dure la chute libre ?', aide: 't = racine de 2h divisé par g.', conclusion: 't ≈ 1,0 s, donc v ≈ 9,8 × 1,0 ≈ 10 m/s.', options: [
      F('environ 0,5 s', 'Ce serait une chute de 1,2 m environ.'),
      V('environ 1,0 s', '½ × 9,8 × 1,0² ≈ 4,9 m.'),
      F('environ 5 s', 'En 5 s, un objet tombe de plus de 100 m.'),
    ] },
    ver: 'Plausible : en chute libre, il tombe de 5,0 m en 1,0 s environ et atteint 9,9 m/s. Le frottement de l’air reste faible sur 5 m pour un pot lourd.',
    q2: 'Quelle hypothèse justifie le calcul ?',
    options: [
      V('le frottement de l’air est négligeable', 'Pot lourd et compact, chute courte.'),
      F('le pot n’a pas de poids pendant la chute', 'C’est son poids qui le fait tomber.'),
      F('la vitesse reste constante', 'En chute libre, elle augmente.'),
    ] }),
  P({ id: 'int1-val-cycliste', domaine: DOM, niveau: 1, titre: 'Un cycliste surpuissant', plausible: false,
    enonce: 'Un article affirme qu’un cycliste amateur fournit une puissance moyenne de 5 000 W pendant une heure de balade.',
    reperes: [['Cycliste amateur', '100 à 200 W en continu'], ['Sprint de champion', '1 500 à 2 000 W quelques secondes']],
    estimation: { q: 'Quelle énergie représenteraient 5 000 W pendant une heure ?', aide: 'W = 𝒫 × Δt, avec Δt = 3 600 s.', conclusion: '1,8 × 10⁷ J, bien au-delà de ce qu’un humain peut fournir en une heure.', options: [
      F('environ 1 400 J seulement', 'On divise au lieu de multiplier.'),
      F('environ 5 000 J en tout', 'La durée doit être en secondes.'),
      V('environ 1,8 × 10⁷ J', '5 000 × 3 600.'),
    ] },
    ver: 'Pas plausible : un cycliste amateur fournit 100 à 200 W en continu ; 5 000 W dépasse même le sprint d’un champion.',
    q2: 'Quel ordre de grandeur est réaliste pour une balade ?',
    options: [
      V('environ 100 W', 'Assez pour compenser frottements de l’air et de roulement.'),
      F('environ 10 W', 'C’est trop peu pour avancer à vélo.'),
      F('environ 100 000 W', 'C’est la puissance d’un moteur de voiture.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const f1 = x => x.toFixed(1).replace('.', ',');
// un kayakiste qui accélère puis garde sa vitesse
export const INT1_SAPP = [
  {
    id: 'int1-sapp-kayak', domaine: DOM, titre: 'Un kayakiste au départ d’une course', noms: ['Énergie cinétique atteinte', 'Puissance moyenne au départ'],
    gen: () => { const m = tire([90, 100, 110]), v = tire([3.0, 3.5, 4.0]), dt = tire([4, 5, 6]); return { m, v, dt }; },
    build: epure((p, k) => {
      const tokens = {
        m: tok(`${p.m} kg`, 'Masse du kayakiste avec son kayak', p.m, 'kg'), v: tok(`${f1(p.v)} m/s`, 'Vitesse atteinte', p.v, 'm/s'), dt: tok(`${p.dt} s`, 'Durée du départ', p.dt, 's'),
        L: tok('5,2 m', 'Longueur du kayak', 5.2, 'm'), T: tok('18 °C', 'Température de l’eau', 18, '°C'),
      };
      const raisons = { L: 'La longueur du kayak ne sert pas au calcul.', T: 'La température ne sert pas au calcul.' };
      const debut = ['Un kayakiste (', T('m'), ' avec son kayak de ', T('L'), ') part de l’arrêt et atteint ', T('v'), ' en ', T('dt'), ' sur une eau à ', T('T'), '. On néglige les frottements pendant le départ. '];
      return k === 0
        ? { tokens, derivees: ['Ec = ½ × m × v²'], texte: [...debut, 'Quelle énergie cinétique atteint-il ?'], utiles: ['m', 'v'], raisons: { ...raisons, dt: 'La durée ne sert pas à calculer l’énergie cinétique.' },
          cherche: { bonne: 'L’énergie cinétique (en J)', faux: ['La puissance moyenne', 'La vitesse', 'La force de frottement'] }, manque: null, solution: { txt: 'Ec = ½ × m × v²', val: p.m * p.v * p.v / 2, u: 'J' } }
        : { tokens, derivees: ['𝒫 = frac(½ × m × v²|Δt)'], texte: [...debut, 'Quelle puissance moyenne fournit-il pendant le départ ?'], utiles: ['m', 'v', 'dt'], raisons,
          cherche: { bonne: 'La puissance moyenne (en W)', faux: ['L’énergie cinétique', 'L’accélération', 'Le travail du poids'] }, manque: null, solution: { txt: '𝒫 = frac(½ × m × v²|Δt)', val: p.m * p.v * p.v / 2 / p.dt, u: 'W' } };
    }),
  },
];
