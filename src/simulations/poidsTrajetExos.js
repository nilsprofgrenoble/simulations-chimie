// Exercices ANA, VAL et S'APP de la simulation 250 « Travail du poids : moteur, résistant ou nul selon le trajet ». Préfixe : pdt-.
// Capacités visées (jamais affichées) : signe du travail du poids selon le trajet ; travail nul d'une force perpendiculaire à la trajectoire ; indépendance du trajet ; travail du frottement ; théorème de l'énergie cinétique.
const DOM = 'Travail du poids : moteur, résistant ou nul selon le trajet';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const PDT_ANA = [
  { id: 'pdt-ana-monte', domaine: DOM, titre: 'Une bille qui monte puis redescend',
    enonce: 'Une bille est lancée vers le haut d’une rampe lisse. Elle monte de 0,5 m puis s’arrête un instant, avant de redescendre de 0,5 m jusqu’à son point de départ. Les frottements sont négligeables.', q: 'Entre la montée et la descente, que devient le signe du travail du poids ?', options: [
      F('moteur dans les deux cas, car le poids est toujours dirigé vers le bas', 'Le poids est bien toujours vers le bas, mais le signe du travail dépend de l’altitude : un poids qui s’oppose à la montée a un travail résistant.'),
      F('résistant dans les deux cas, car la bille revient à son point de départ', 'Les deux travaux sont opposés : ils ne peuvent pas avoir le même signe. Leur somme est nulle sur l’aller-retour.'),
      V('résistant à la montée, moteur à la descente', 'À la montée la bille gagne de l’altitude : W(P) = − m g × 0,5 < 0. À la descente elle en perd : W(P) = + m g × 0,5 > 0.'),
      F('nul à la montée, moteur à la descente', 'À la montée la bille s’élève : l’altitude varie, le travail du poids n’est pas nul.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le signe dépend du sens du déplacement sur la rampe, vers la droite ou vers la gauche', 'Le sens horizontal ne compte pas : pour le poids, seule la variation d’altitude fixe le signe du travail.'),
      V('le signe dépend de l’altitude : le poids est résistant si le système monte, moteur s’il descend', 'W(P) = m g (z départ − z arrivée) : positif si l’altitude diminue, négatif si elle augmente.'),
      F('le signe dépend de la vitesse : le poids est moteur quand la bille va vite', 'La valeur de la vitesse n’intervient pas dans le signe du travail du poids.'),
    ] } },
  { id: 'pdt-ana-boucle', domaine: DOM, titre: 'Deux boucles de suite sur un rail',
    enonce: 'Un chariot parcourt un rail comportant une descente puis une montée, et revient exactement à son point de départ : c’est une boucle. Il en fait une deuxième, identique, juste après. On néglige tout frottement.', q: 'Que vaut le travail du poids sur les deux boucles ensemble ?', options: [
      V('nul : l’altitude finale est égale à l’altitude initiale', 'Le travail du poids ne dépend que de la variation d’altitude. Départ et arrivée étant à la même altitude, il est nul, quel que soit le nombre de boucles.'),
      F('moteur : il double à chaque boucle, car le chariot descend à chaque fois', 'Chaque descente donne un travail moteur, mais chaque montée donne le travail opposé : tout se compense.'),
      F('résistant : la dernière portion de chaque boucle est une montée', 'Le signe se juge sur le trajet complet, pas sur la dernière portion.'),
      F('égal au double du travail d’une descente seule', 'Il faut ajouter aussi les montées, dont les travaux sont opposés : la somme est nulle.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le travail du poids augmente avec la distance parcourue, ici doublée', 'C’est le frottement dont le travail dépend de la distance parcourue ; celui du poids ne dépend que des altitudes de départ et d’arrivée.'),
      F('à chaque boucle le chariot ralentit, donc le poids ne travaille plus', 'Sans frottement le chariot ne ralentit pas d’une boucle à l’autre. Le travail est nul parce que l’altitude finale égale l’altitude initiale.'),
      V('le travail ne dépend que de l’altitude de départ et de celle d’arrivée, ici identiques', 'W(P) = m g (z départ − z arrivée) = 0 dès que le chariot revient à la même altitude.'),
    ] } },
  { id: 'pdt-ana-cercle', domaine: DOM, titre: 'Une balle qui tourne de plus en plus vite',
    enonce: 'Une balle attachée à une ficelle décrit un cercle horizontal à vitesse constante. On la fait tourner deux fois plus vite : la tension de la ficelle, toujours dirigée vers le centre du cercle, devient plus grande.', q: 'Sur un tour, que devient le travail de la tension de la ficelle ?', options: [
      F('il double : la tension est plus grande', 'Une tension plus grande ne suffit pas : une force perpendiculaire à la trajectoire ne travaille pas, quelle que soit sa valeur.'),
      V('il reste nul : la tension est toujours perpendiculaire à la trajectoire', 'À chaque instant la tension est perpendiculaire au déplacement : son travail est nul, même si sa valeur augmente.'),
      F('il devient résistant : la ficelle retient davantage la balle', 'Retenir la balle sur son cercle ne lui retire pas d’énergie cinétique : sa vitesse reste constante.'),
      F('il devient moteur : la tension entretient un mouvement plus rapide', 'La tension ne fait pas tourner la balle plus vite : elle ne fait que changer la direction de sa vitesse.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le travail d’une force est proportionnel à sa valeur', 'Le travail dépend aussi de l’angle entre la force et le déplacement : W = F × d × cos(α).'),
      V('la tension fait un angle de 90° avec le déplacement : F × d × cos(90°) = 0', 'Le produit scalaire d’une force perpendiculaire au déplacement est nul, quelle que soit la valeur de la force.'),
      F('la vitesse de la balle est constante, donc aucune force ne travaille', 'Le poids ou un frottement pourraient travailler même à vitesse constante : ici c’est l’angle de 90° de la tension qui l’annule.'),
    ] } },
  { id: 'pdt-ana-frott', domaine: DOM, titre: 'Un traîneau tiré sur un aller-retour deux fois plus long',
    enonce: 'Un traîneau glisse sur la neige et subit un frottement de valeur constante. Il fait un aller jusqu’à un piquet, puis revient au point de départ. On refait l’expérience en plaçant le piquet deux fois plus loin.', q: 'Que devient le travail de la force de frottement sur l’aller-retour ?', options: [
      F('il reste nul, comme celui du poids : le traîneau revient à son point de départ', 'Ce raisonnement vaut pour le poids, dont le travail dépend de l’altitude. Le frottement dépend de la distance parcourue.'),
      V('il double et reste résistant : il est proportionnel à la distance parcourue', 'W(f) = − f × (distance parcourue) : l’aller-retour est deux fois plus long, le travail est deux fois plus grand en valeur absolue.'),
      F('il est multiplié par 4 : la distance est doublée à l’aller et au retour', 'Il y a bien deux fois plus de distance en tout, pas quatre fois : W(f) est proportionnel à la distance, pas à son carré.'),
      F('il double mais devient moteur au retour, car le sens s’inverse', 'Le frottement s’inverse aussi avec le mouvement : il reste opposé au déplacement, donc résistant à l’aller comme au retour.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le frottement ne dépend que de la position finale du traîneau', 'C’est le poids qui ne dépend que des positions de départ et d’arrivée. Le frottement dépend du chemin suivi.'),
      V('la force de frottement a toujours un sens opposé au mouvement : son travail s’ajoute sur toute la distance', 'Chaque portion du trajet donne un travail négatif − f × d ; ils s’additionnent et ne se compensent jamais.'),
      F('le frottement est plus fort quand le trajet est long, donc le travail est multiplié par 4', 'La valeur de la force est constante (énoncé) ; seule la distance double.'),
    ] } },
];

export const PDT_VAL = [
  P({ id: 'pdt-val-signe', domaine: DOM, niveau: 1, titre: 'Un livre qui tombe d’une étagère', plausible: false,
    enonce: 'Un élève calcule : « Un livre de 0,50 kg tombe d’une étagère située à 1,5 m du sol. Le travail de son poids vaut W(P) = −7,4 J. »',
    reperes: [['Poids d’un objet de 1 kg', 'environ 10 N'], ['Intensité de la pesanteur g', '9,8 N/kg']],
    estimation: { q: 'Le livre perd 1,5 m d’altitude. Quel signe et quel ordre de grandeur attend-on pour le travail de son poids ?', aide: 'Un livre de 0,5 kg pèse environ 5 N. Le poids pousse-t-il le livre dans le sens de son déplacement ?', conclusion: 'On attend un travail positif d’environ + 7 J. La valeur absolue annoncée est bonne, mais son signe ne l’est pas : l’affirmation n’est pas plausible.', options: [
      F('négatif, d’environ 7 J : le poids est vers le bas, donc compté négatif', 'Le signe ne dépend pas de « vers le bas » en soi, mais de l’angle entre le poids et le déplacement.'),
      F('nul, car le livre finit immobile sur le sol', 'Le livre s’arrête à la fin mais le poids a travaillé pendant toute la chute : le travail se calcule sur le déplacement, pas sur l’état final.'),
      V('positif, d’environ 7 J : le poids est dans le sens du déplacement', 'Environ 5 N × 1,5 m ≈ 7 J, et le poids a le sens du déplacement : travail moteur, donc positif.'),
    ] },
    ver: 'Le livre descend : son poids est dans le sens du déplacement, son travail est moteur donc positif. La valeur absolue est correcte (0,50 × 9,8 × 1,5 ≈ 7,4 J) mais le signe est faux : W(P) = +7,4 J. L’affirmation n’est pas plausible.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il a mis un signe négatif alors que le livre perd de l’altitude', 'W(P) = m g (z départ − z arrivée) est positif quand le système descend.'),
      F('il a pris la mauvaise formule : il fallait multiplier par ½', 'Le facteur ½ concerne l’énergie cinétique, pas le travail du poids.'),
      F('il a oublié que le travail du poids dépend de la durée de la chute', 'Le travail du poids ne dépend que de la variation d’altitude.'),
    ] }),
  P({ id: 'pdt-val-chemin', domaine: DOM, niveau: 2, titre: 'Un détour qui fait gagner du travail ?', plausible: false,
    enonce: 'Un élève calcule : « Un chariot de 2,0 kg passe d’un point A à un point B situé 0,80 m plus bas, en suivant un rail lisse qui fait un long détour de 5,0 m. Le travail de son poids vaut W(P) = m × g × 5,0 = 2,0 × 9,8 × 5,0 = 98 J. »',
    reperes: [['Poids d’un objet de 2 kg', 'environ 20 N'], ['Rail', 'lisse, sans frottement']],
    estimation: { q: 'Le chariot pèse environ 20 N et descend de 0,80 m. Quel ordre de grandeur attend-on pour le travail de son poids ?', aide: 'Pour un poids, que compte-t-on : la distance parcourue sur le rail, ou seulement de combien le chariot a descendu ?', conclusion: 'On attend environ + 16 J (20 N × 0,80 m), quelle que soit la forme du rail. Annoncer 98 J, c’est utiliser la longueur du rail : l’affirmation n’est pas plausible.', options: [
      F('environ 100 J : 20 N sur les 5 m de rail', 'Le poids ne travaille pas sur toute la longueur du rail : seule la variation d’altitude compte, ici 0,80 m.'),
      V('environ 16 J : 20 N sur 0,80 m de dénivellation', 'W(P) = m g × (variation d’altitude) ne dépend pas de la forme du chemin.'),
      F('environ −16 J : le rail retient le chariot', 'Le chariot descend : le travail du poids est moteur, donc positif. Le rail est lisse et sa réaction ne travaille pas.'),
    ] },
    ver: 'Le travail du poids ne dépend que de l’altitude de départ et de celle d’arrivée, pas de la longueur du chemin : W(P) = m g × 0,80 = 2,0 × 9,8 × 0,80 ≈ 16 J. Les 98 J obtenus avec la longueur du rail ne sont pas plausibles.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû ajouter le travail du frottement du rail', 'Le rail est lisse : aucun frottement, et ce n’est pas ce qui explique l’écart avec 16 J.'),
      V('il a utilisé la longueur du rail à la place de la variation d’altitude', 'Dans W(P) = m g × (z départ − z arrivée), c’est la dénivellation de 0,80 m qui intervient, pas la longueur du chemin.'),
      F('il a oublié que le poids est de sens opposé au déplacement', 'Le chariot descend : le poids est dans le sens du déplacement et son travail est positif.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const G = 9.8;
const fmtZ = z => String(z).replace('.', ',');
export const PDT_SAPP = [
  {
    id: 'pdt-sapp-descente', masquees: [0, 1], domaine: DOM, titre: 'Chariot sur un rail : travail du poids et vitesse atteinte', noms: ['Travail du poids du chariot', 'Vitesse du chariot en bas du rail'],
    gen: () => { let zA, zB; do { zA = tire([0.8, 1.0, 1.2, 1.5, 2.0]); zB = tire([0, 0.2, 0.3, 0.4]); } while (zA - zB < 0.5); return { m: tire([1, 2, 3, 4]), zA, zB, zM: Math.round((zA + zB) * 50) / 100, L: tire([3, 4, 5, 6]) }; },
    build: epure((p, q) => {
      const W = p.m * G * (p.zA - p.zB);
      const tokens = {
        m: tok(`${p.m} kg`, 'Masse du chariot', p.m, 'kg'),
        zA: tok(`${fmtZ(p.zA)} m`, 'Altitude du point de départ', p.zA, 'm'),
        zB: tok(`${fmtZ(p.zB)} m`, 'Altitude du point d’arrivée', p.zB, 'm'),
        L: tok(`${p.L} m`, 'Longueur du rail entre les deux points', p.L, 'm'),
        zM: tok(`${fmtZ(p.zM)} m`, 'Altitude du sommet d’une bosse du rail', p.zM, 'm'),
        g: tok('9,8 N/kg', 'Valeur du champ de pesanteur', G, 'N/kg'),
      };
      const debut = ['Un chariot de masse ', T('m'), ' part sans vitesse d’un point situé à l’altitude ', T('zA'), ' et descend le long d’un rail jusqu’à un point d’altitude ', T('zB'), '. Le rail, long de ', T('L'), ', passe par une bosse dont le sommet est à l’altitude ', T('zM'), '. On néglige tout frottement ; g = ', T('g'), '. '];
      if (q === 0) return { tokens, derivees: ['W(P) = m × g × (z départ − z arrivée)'], texte: [...debut, 'Quel est le travail du poids du chariot sur ce trajet, en joules ?'], utiles: ['m', 'zA', 'zB', 'g'],
        raisons: { L: 'La longueur du rail ne sert pas : le travail du poids ne dépend que des altitudes de départ et d’arrivée.', zM: 'L’altitude de la bosse ne sert pas : seules comptent les altitudes de départ et d’arrivée, pas celles des points intermédiaires.' },
        cherche: { bonne: 'Le travail du poids du chariot (en J)', faux: ['La longueur de rail parcourue (en m)', 'La force exercée par le rail sur le chariot (en N)', 'L’altitude moyenne du chariot (en m)'] },
        manque: null, solution: { txt: 'W(P) = m × g × (zA − zB)', val: W, u: 'J' } };
      return { tokens, derivees: ['ΔEc = somme des travaux', 'Ec = ½ × m × v²', 'v = sqrt(frac(2 × W|m))'], texte: [...debut, 'Quelle est la vitesse du chariot en bas du rail, en m/s ?'], utiles: ['m', 'zA', 'zB', 'g'],
        raisons: { L: 'La longueur du rail ne sert pas : sans frottement, seul le travail du poids compte, et il ne dépend que des altitudes.', zM: 'L’altitude de la bosse ne sert pas : le travail du poids ne dépend que des altitudes de départ et d’arrivée.' },
        cherche: { bonne: 'La vitesse du chariot en bas du rail (en m/s)', faux: ['L’énergie cinétique du chariot au départ (en J)', 'Le temps de descente du chariot (en s)', 'La force exercée par le rail sur le chariot (en N)'] },
        manque: null, solution: { txt: 'v = sqrt(frac(2 × m × g × (zA − zB)|m))', val: Math.sqrt(2 * W / p.m), u: 'm/s' } };
    }),
  },
  {
    id: 'pdt-sapp-frott', masquees: [0, 1], domaine: DOM, titre: 'Palet avec frottement : travail du frottement et vitesse au retour', noms: ['Travail de la force de frottement', 'Vitesse du palet à son retour'],
    gen: () => { let o; do { o = { m: tire([0.5, 1, 2]), v0: tire([3, 4, 5, 6]), f: tire([0.5, 1, 2]), L: tire([1, 2, 3]), k: tire([100, 200, 400]), h: tire([0.8, 1.0, 1.2]) }; } while (o.v0 * o.v0 - 4 * o.f * o.L / o.m < 4); return o; },
    build: epure((p, q) => {
      const Wf = -2 * p.f * p.L, v2 = p.v0 * p.v0 + 2 * Wf / p.m;
      const tokens = {
        m: tok(`${fmtZ(p.m)} kg`, 'Masse du palet', p.m, 'kg'),
        v0: tok(`${p.v0} m/s`, 'Vitesse de lancement', p.v0, 'm/s'),
        f: tok(`${fmtZ(p.f)} N`, 'Valeur de la force de frottement', p.f, 'N'),
        L: tok(`${p.L} m`, 'Distance du point de lancement au butoir', p.L, 'm'),
        k: tok(`${p.k} N/m`, 'Raideur du ressort du butoir', p.k, 'N/m'),
        h: tok(`${fmtZ(p.h)} m`, 'Hauteur du rail au-dessus du sol', p.h, 'm'),
      };
      const debut = ['Un palet de masse ', T('m'), ' est lancé à la vitesse ', T('v0'), ' sur un rail horizontal, à ', T('h'), ' du sol. Il glisse jusqu’à un butoir à ressort de raideur ', T('k'), ', situé à ', T('L'), ', rebondit sans perte d’énergie et revient à son point de lancement. Un frottement constant ', T('f'), ' s’oppose au mouvement. '];
      if (q === 0) return { tokens, derivees: ['W(f) = − f × distance parcourue', 'distance parcourue = aller + retour'], texte: [...debut, 'Quel est le travail du frottement sur l’aller-retour, en joules ?'], utiles: ['f', 'L'],
        raisons: { m: 'La masse ne sert pas pour ce travail.', v0: 'La vitesse de lancement ne sert pas pour ce travail.', k: 'La raideur du butoir ne sert pas : le rebond se fait sans perte d’énergie.', h: 'La hauteur du rail ne sert pas : le rail est horizontal, le poids ne travaille pas.' },
        cherche: { bonne: 'Le travail de la force de frottement sur l’aller-retour (en J, avec son signe)', faux: ['Le travail du poids sur l’aller-retour (en J)', 'La distance totale parcourue par le palet (en m)', 'L’énergie cinétique du palet au lancement (en J)'] },
        manque: null, solution: { txt: 'W(f) = − f × 2L', val: Wf, u: 'J' } };
      return { tokens, derivees: ['ΔEc = somme des travaux', 'Ec = ½ × m × v²', 'travail du poids sur l’aller-retour = 0'], texte: [...debut, 'Quelle est la vitesse du palet à son retour, en m/s ?'], utiles: ['m', 'v0', 'f', 'L'],
        raisons: { k: 'La raideur du butoir ne sert pas : le rebond se fait sans perte d’énergie.', h: 'La hauteur du rail ne sert pas : le rail est horizontal, le travail du poids est nul.' },
        cherche: { bonne: 'La vitesse du palet au retour au point de lancement (en m/s)', faux: ['La durée de l’aller-retour (en s)', 'L’énergie cinétique perdue par le palet (en J)', 'La vitesse du palet au butoir (en m/s)'] },
        manque: null, solution: { txt: '½ m v² = ½ m v0² + W(f)', val: Math.sqrt(v2), u: 'm/s' } };
    }),
  },
];
