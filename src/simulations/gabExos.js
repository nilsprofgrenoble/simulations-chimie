// Exercices ANA, VAL et S'APP de la simulation 317 « Choisir un filtre : spectre, bande passante et gabarit » (terminale STL, SPCL, Systèmes et procédés). Préfixe : gab-.
// Capacités visées (jamais affichées) : proposer un gabarit de filtre pour répondre à un cahier des charges ; exploiter le spectre d'un signal ; caractériser un filtre.
import * as M from './filtreModele.js';
const DOM = 'Filtrage et amplification de tension';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const GAB_ANA = [
  { id: 'gab-ana-spectre', domaine: DOM, titre: 'Compter les raies d’un spectre',
    enonce: 'Un signal est formé d’une sinusoïde de fréquence 200 Hz, à laquelle on ajoute une sinusoïde de fréquence 3 kHz (sans composante continue).', q: 'Que montre le spectre du signal obtenu ?', options: [
      V('deux raies, l’une à 200 Hz et l’autre à 3 kHz', 'Chaque sinusoïde donne sa propre raie, placée à sa fréquence.'),
      F('une seule raie, placée à 3,2 kHz', 'Les fréquences ne s’additionnent pas : chaque sinusoïde garde sa fréquence et sa raie.'),
      F('une seule raie, à 200 Hz, la plus basse fréquence', 'Les deux sinusoïdes sont présentes : le spectre contient les deux raies.'),
      F('trois raies, dont une à 0 Hz', 'Une raie à 0 Hz n’existe que s’il y a une composante continue, ce qui n’est pas le cas ici.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('chaque sinusoïde apporte une raie à sa fréquence, et il n’y a pas de composante continue', 'Un spectre représente chaque sinusoïde du signal par une raie placée à sa fréquence.'),
      F('les fréquences s’additionnent : on obtient une seule raie à 3,2 kHz, somme des deux fréquences', 'Erreur : additionner les fréquences. Ce sont les signaux qui s’additionnent, chacun gardant sa fréquence.'),
      F('un spectre ne montre que la sinusoïde de plus basse fréquence, les autres sont masquées', 'Erreur : ne retenir que la plus basse fréquence. Toutes les sinusoïdes présentes apparaissent sur le spectre.'),
    ] } },
  { id: 'gab-ana-continu', domaine: DOM, titre: 'La composante continue dans le spectre',
    enonce: 'Un signal oscille autour d’une valeur moyenne de 2 V : on lui a ajouté une tension continue de 2 V.', q: 'Comment cette composante continue apparaît-elle dans le spectre ?', options: [
      V('par une raie à 0 Hz, de hauteur égale à la valeur moyenne', 'Une tension constante a une fréquence nulle : c’est la raie à 0 Hz.'),
      F('par une raie à la fréquence la plus élevée du signal', 'La composante continue ne varie pas : sa fréquence est nulle, pas la plus élevée.'),
      F('elle n’apparaît pas : le spectre ne montre que les sinusoïdes', 'Le spectre montre aussi la composante continue, sous forme d’une raie à 0 Hz.'),
      F('par une raie à 2 Hz, car la valeur moyenne est 2 V', 'La position d’une raie est une fréquence ; la valeur de 2 V donne sa hauteur, pas sa position.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('une tension constante ne varie pas : sa fréquence est nulle, d’où une raie à 0 Hz de hauteur égale à la moyenne', 'La composante continue est la raie à 0 Hz.'),
      F('la valeur de 2 V est une fréquence : la raie est à 2 Hz, de hauteur nulle', 'Erreur : confondre abscisse et hauteur. La fréquence se lit sur l’axe horizontal, la tension (hauteur) sur l’axe vertical.'),
      F('un spectre ne représente que des signaux qui oscillent : une tension constante n’y figure donc pas du tout, faute de fréquence', 'Erreur : oublier la composante continue. Elle est bien présente sur le spectre, à 0 Hz.'),
    ] } },
  { id: 'gab-ana-type', domaine: DOM, titre: 'Choisir le type de filtre',
    enonce: 'Un capteur donne une sinusoïde utile de fréquence 2 kHz. Un parasite à 50 Hz, venant du secteur, s’ajoute au signal. On veut garder la raie utile et supprimer le parasite.', q: 'Quel type de filtre faut-il utiliser ?', options: [
      V('un passe-haut', 'Le parasite est plus grave que la raie utile : on garde les hautes fréquences et on supprime les basses.'),
      F('un passe-bas', 'Un passe-bas garderait le parasite de 50 Hz et supprimerait la raie utile de 2 kHz.'),
      F('un coupe-bande centré sur 2 kHz', 'Il supprimerait justement la raie utile qu’on veut garder.'),
      F('un passe-bande centré sur 50 Hz', 'Il garderait le parasite et supprimerait la raie utile.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le parasite (50 Hz) est plus bas que la raie utile (2 kHz) : on supprime les basses fréquences, on garde les hautes', 'Un passe-haut transmet les fréquences au-dessus de sa coupure, par exemple 500 Hz.'),
      F('ce sont les basses fréquences qu’on veut garder : un passe-bas convient, il laisse passer les plus basses', 'Erreur : inverser les rôles. Le parasite est la basse fréquence ; un passe-bas le garderait et supprimerait la raie utile de 2 kHz.'),
      F('pour supprimer une fréquence, on centre le filtre sur cette fréquence, quel que soit son type', 'Erreur : confondre « centré sur » et « autour de ». Centrer un passe-bande sur 50 Hz garderait justement le parasite.'),
    ] } },
  { id: 'gab-ana-cascade', domaine: DOM, titre: 'Associer deux filtres en cascade',
    enonce: 'À un filtre passe-haut de fréquence de coupure 200 Hz, on ajoute à la suite un filtre passe-bas de fréquence de coupure 5 kHz.', q: 'Quel filtre obtient-on ?', options: [
      V('un passe-bande, qui garde les fréquences entre 200 Hz et 5 kHz', 'Le passe-haut supprime les fréquences inférieures à 200 Hz, le passe-bas celles qui dépassent 5 kHz : il reste la bande entre les deux.'),
      F('un coupe-bande, qui supprime les fréquences entre 200 Hz et 5 kHz', 'Dans cette association, ce sont les fréquences hors de la bande qui sont supprimées.'),
      F('un passe-bas de fréquence de coupure 5 kHz', 'Le passe-haut supprime aussi les basses fréquences : ce n’est pas un passe-bas.'),
      F('un passe-haut de fréquence de coupure 200 Hz', 'Le passe-bas supprime aussi les hautes fréquences : ce n’est pas un passe-haut.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le passe-haut supprime les fréquences inférieures à 200 Hz, le passe-bas celles supérieures à 5 kHz : il reste la bande entre les deux', 'Les deux filtres agissent l’un après l’autre : le signal doit passer dans les deux.'),
      F('deux filtres qui coupent chacun une zone coupent la zone située entre les deux, donc il ne reste que les bords', 'Erreur : confondre passe-bande et coupe-bande. Ici ce sont les zones hors de la bande qui sont coupées.'),
      F('seul le dernier filtre agit : on obtient un passe-bas, le passe-haut placé avant étant inutile', 'Erreur : croire que le second filtre annule le premier. Le signal traverse les deux : les effets se cumulent.'),
    ] } },
];

export const GAB_VAL = [
  P({ id: 'gab-val-cascade', domaine: DOM, niveau: 2, titre: 'Facteur d’amplification d’une cascade', plausible: true,
    enonce: 'À une fréquence donnée, un filtre passe-haut seul a un facteur d’amplification A₁ = 0,80 et un filtre passe-bas seul A₂ = 0,50. On les place en cascade pour faire un passe-bande, avec un montage suiveur entre les deux : le second filtre ne perturbe donc pas le premier. Un élève écrit : « A = A₁ × A₂ = 0,40 ».',
    reperes: [['Composants', 'filtres passifs, suiveur entre les deux']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour le facteur d’amplification A du passe-bande ?', aide: 'Le signal traverse successivement les deux filtres : chacun n’en garde qu’une fraction.', conclusion: 'Le résultat annoncé (0,40) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      V('plus petit que chacun des deux facteurs, de l’ordre de 0,4', 'Le signal garde 80 % de son amplitude dans le premier filtre, puis 50 % de ce qui reste dans le second : 0,8 × 0,5 = 0,4.'),
      F('de l’ordre de 1,3 : les effets des deux filtres s’additionnent', 'Erreur : additionner les facteurs. Un filtre passif ne peut pas amplifier : le résultat reste inférieur à 1.'),
      F('de l’ordre de 0,65 : la moyenne des deux filtres', 'Erreur : faire la moyenne. Le signal est atténué deux fois de suite, il n’est pas atténué en moyenne.'),
    ] },
    ver: 'En cascade, les facteurs d’amplification se multiplient : A = A₁ × A₂ = 0,40, à condition que le second filtre ne perturbe pas le premier (ici grâce au suiveur). Ce résultat est inférieur à chacun des deux facteurs, comme attendu pour des filtres passifs.',
    q2: 'Quel raisonnement justifie ce résultat ?',
    options: [
      V('les deux filtres agissent l’un après l’autre : A = 0,80 × 0,50 = 0,40', 'Le signal traverse les deux filtres : les facteurs se multiplient. Chaque filtre multiplie l’amplitude par son facteur : le résultat est plus petit que chacun des deux.'),
      F('on retient le plus petit des deux facteurs de la chaîne de filtres : A = 0,50', 'Erreur : ignorer l’autre filtre. Les deux agissent successivement, le premier atténue aussi.'),
      F('on additionne les facteurs : A = 1,30, le passe-bande amplifie', 'Erreur : additionner. Un filtre passif n’amplifie jamais : A ≤ 1.'),
    ] }),
  P({ id: 'gab-val-gabarit', domaine: DOM, niveau: 2, titre: 'Un gabarit trop exigeant', plausible: false,
    enonce: 'Un technicien utilise un passe-bas RC du premier ordre de fréquence de coupure 1 kHz. Il doit garder une raie utile à 800 Hz (il faut A ≥ 0,9) et supprimer un parasite à 1,2 kHz (il faut A ≤ 0,1). Il affirme que ce filtre convient.',
    reperes: [['Hypothèse', 'filtre RC passif du premier ordre : A diminue progressivement autour de fc']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour A à 1,2 kHz avec fc = 1 kHz ?', aide: 'La fréquence de 1,2 kHz est à peine au-dessus de fc : la courbe a-t-elle déjà beaucoup chuté ?', conclusion: 'À 1,2 kHz, A reste de l’ordre de 0,6, bien au-dessus de 0,1 : le parasite n’est pas assez atténué, l’affirmation n’est pas plausible.', options: [
      V('de l’ordre de 0,6 : on est à peine au-dessus de fc', 'Un filtre du premier ordre atténue progressivement : juste au-dessus de fc, A est encore voisin de 0,7.'),
      F('inférieur à 0,1 : le parasite est entièrement supprimé par le filtre', 'Il faut se placer environ 10 fois au-dessus de fc pour atteindre A ≈ 0,1 avec un filtre du premier ordre.'),
      F('nul : au-delà de fc, plus rien ne passe', 'Erreur : croire à une coupure brutale. La courbe A(f) d’un tel filtre décroît progressivement.'),
    ] },
    ver: 'Avec un filtre du premier ordre, A diminue lentement autour de fc : à 800 Hz A ≈ 0,78 (< 0,9) et à 1,2 kHz A ≈ 0,64 (> 0,1). Il faut des fréquences beaucoup plus éloignées (facteur 20 environ), ou un filtre d’ordre supérieur.',
    q2: 'Quelle erreur commet le technicien ?',
    options: [
      V('il croit qu’un filtre du premier ordre sépare nettement deux fréquences voisines', 'La courbe A(f) de ce filtre est trop progressive : elle ne peut pas passer de 0,9 à 0,1 sur un si petit intervalle.'),
      F('il a choisi un passe-bas alors qu’il aurait fallu un passe-haut pour garder la raie utile', 'Le parasite est plus aigu que la raie utile : un passe-bas est le bon type.'),
      F('il a réglé fc sur 1 kHz alors qu’elle devrait être égale à la fréquence du parasite', 'À fc, A vaut déjà 0,7 : le parasite ne serait pas supprimé.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const g2 = v => M.nbf(v, 2);
const sig2 = v => Number(v.toPrecision(2));
const hz = v => (v >= 1000 ? `${M.nbf(v / 1000, v >= 10000 ? 0 : 1)} kHz` : `${Math.round(v)} Hz`);
const epure2 = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
export const GAB_SAPP = [
  {
    id: 'gab-sapp-raies', domaine: DOM, titre: 'Amplitude des raies de sortie d’un filtre', noms: ['Amplitude de la raie utile en sortie', 'Amplitude de la raie parasite en sortie'],
    gen: () => ({ a1: tire([1, 1.5, 2, 2.5, 3]), A1: tire([0.9, 0.95, 0.98]), a2: tire([0.5, 1, 1.5, 2]), A2: tire([0.05, 0.1, 0.2]), f1: tire([200, 500, 1000]), f2: tire([20000, 50000]) }),
    build: epure((p, q) => {
      const s1 = p.a1 * p.A1, s2 = p.a2 * p.A2;
      const tokens = {
        f1: tok(`${p.f1} Hz`, 'Fréquence de la raie utile', p.f1, 'Hz'), a1: tok(`${M.nbf(p.a1, 1)} V`, 'Amplitude de la raie utile à l’entrée', p.a1, 'V'), A1: tok(`${g2(p.A1)}`, 'Facteur d’amplification à la fréquence de la raie utile', p.A1, ''),
        f2: tok(`${p.f2 / 1000} kHz`, 'Fréquence du parasite', p.f2, 'Hz'), a2: tok(`${M.nbf(p.a2, 1)} V`, 'Amplitude du parasite à l’entrée', p.a2, 'V'), A2: tok(`${g2(p.A2)}`, 'Facteur d’amplification à la fréquence du parasite', p.A2, ''),
      };
      const texte = ['Le spectre d’un signal a une raie utile à ', T('f1'), ', d’amplitude ', T('a1'), ', et un parasite à ', T('f2'), ', d’amplitude ', T('a2'), '. Un filtre passe-bas a un facteur d’amplification A = ', T('A1'), ' à la fréquence de la raie utile et A = ', T('A2'), ' à celle du parasite. ',
        q === 0 ? 'Quelle est l’amplitude de la raie utile à la sortie du filtre ?' : 'Quelle est l’amplitude du parasite à la sortie du filtre ?'];
      return q === 0 ? { tokens, derivees: ['Raie de sortie = A × raie d’entrée'], texte, utiles: ['a1', 'A1'],
        raisons: { f1: 'La fréquence situe la raie sur le spectre mais ne sert pas au calcul.', f2: 'Le parasite ne concerne pas cette question.', a2: 'Le parasite ne concerne pas cette question.', A2: 'Ce facteur d’amplification concerne le parasite, pas la raie utile.' },
        cherche: { bonne: 'L’amplitude de la raie utile à la sortie (en V)', faux: ['L’amplitude du parasite à la sortie', 'Le facteur d’amplification du filtre', 'La fréquence de coupure du filtre'] }, manque: null, solution: { txt: 'a₁ × A₁', val: s1, u: 'V' } }
        : { tokens, derivees: ['Raie de sortie = A × raie d’entrée'], texte, utiles: ['a2', 'A2'],
        raisons: { f1: 'La fréquence situe la raie sur le spectre mais ne sert pas au calcul.', f2: 'La fréquence situe la raie sur le spectre mais ne sert pas au calcul.', a1: 'La raie utile ne concerne pas cette question.', A1: 'Ce facteur d’amplification concerne la raie utile, pas le parasite.' },
        cherche: { bonne: 'L’amplitude du parasite à la sortie (en V)', faux: ['L’amplitude de la raie utile à la sortie', 'Le facteur d’amplification du filtre', 'La fréquence de coupure du filtre'] }, manque: null, solution: { txt: 'a₂ × A₂', val: s2, u: 'V' } };
    }),
  },
  {
    id: 'gab-sapp-cascade', domaine: DOM, titre: 'Passe-bande obtenu en cascade', noms: ['Facteur d’amplification du passe-bande', 'Amplitude de la sortie du passe-bande'],
    gen: () => ({ A1: tire([0.9, 0.95, 0.8]), A2: tire([0.9, 0.95, 0.85]), ue: tire([1, 1.5, 2, 3]), f: tire([1000, 2000, 5000]) }),
    build: epure2((p, q) => {
      const A = p.A1 * p.A2, us = A * p.ue;
      const fc1 = sig2(p.f * Math.sqrt(1 / (p.A1 * p.A1) - 1)), fc2 = sig2(p.f / Math.sqrt(1 / (p.A2 * p.A2) - 1));     // premier ordre : A cohérent avec f et fc
      const tokens = { f: tok(`${p.f / 1000} kHz`, 'Fréquence du signal', p.f, 'Hz'), A1: tok(g2(p.A1), 'Facteur d’amplification du passe-haut', p.A1, ''), A2: tok(g2(p.A2), 'Facteur d’amplification du passe-bas', p.A2, ''), ue: tok(`${M.nbf(p.ue, 1)} V`, 'Amplitude de la tension d’entrée', p.ue, 'V'),
        fc1: tok(hz(fc1), 'Fréquence de coupure du passe-haut', fc1, 'Hz'), fc2: tok(hz(fc2), 'Fréquence de coupure du passe-bas', fc2, 'Hz') };
      const rfc = 'Les fréquences de coupure situent les deux filtres : les facteurs d’amplification à la fréquence du signal sont déjà donnés.';
      const debut = ['Un passe-bande est obtenu en plaçant en cascade un passe-haut (fc = ', T('fc1'), ') et un passe-bas (fc = ', T('fc2'), '), séparés par un montage suiveur. À ', T('f'), ', le passe-haut seul a A₁ = ', T('A1'), ' et le passe-bas seul A₂ = ', T('A2'), '. '];
      return q === 0 ? { tokens, derivees: ['A = A₁ × A₂'], texte: [...debut, 'Quel est le facteur d’amplification du passe-bande à cette fréquence ?'], utiles: ['A1', 'A2'],
        raisons: { f: 'La fréquence précise où A₁ et A₂ ont été relevés ; elle ne sert pas au calcul.', fc1: rfc, fc2: rfc },
        cherche: { bonne: 'Le facteur d’amplification du passe-bande (sans unité)', faux: ['L’amplitude de la sortie', 'La somme des deux facteurs d’amplification', 'La fréquence de coupure du passe-bande'] }, manque: null, solution: { txt: 'A = A₁ × A₂', val: A, u: '' } }
        : { tokens, derivees: ['A = A₁ × A₂', 'Us,max = A × Ue,max'], texte: [...debut, 'On applique une tension sinusoïdale d’amplitude Ue,max = ', T('ue'), '. Quelle est l’amplitude de la tension de sortie ?'], utiles: ['A1', 'A2', 'ue'],
        raisons: { f: 'La fréquence précise où A₁ et A₂ ont été relevés ; elle ne sert pas au calcul.', fc1: rfc, fc2: rfc },
        cherche: { bonne: 'L’amplitude de la sortie du passe-bande (en V)', faux: ['Le facteur d’amplification du passe-bande', 'La somme des deux amplitudes de sortie', 'La fréquence de coupure du passe-bande'] }, manque: null, solution: { txt: 'Us,max = A₁ × A₂ × Ue,max', val: us, u: 'V' } };
    }),
  },
];
