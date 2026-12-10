// Exercices ANA, VAL et S'APP de la simulation 251 « Lancer vers le haut et chute : courbes d'énergie ». Préfixe : lcv-.
// Capacités visées (jamais affichées) : Epp = m g z à une constante près ; Em = Ec + Epp ; conservation de Em sans frottement ; ΔEm = W(f) avec frottement ; lecture de courbes d'énergie.
const DOM = 'Lancer vers le haut et chute : courbes d’énergie';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const LCV_ANA = [
  { id: 'lcv-ana-ref', domaine: DOM, titre: 'Un autre choix pour z = 0',
    enonce: 'Une balle est lancée vers le haut depuis le sol. Un élève a calculé l’énergie potentielle de pesanteur Epp = m g z en prenant z = 0 au sol. Il refait ses calculs en déplaçant l’origine z = 0 de 3 m vers le haut, au niveau d’un toit. Il étudie le même vol.', q: 'Parmi ces grandeurs, laquelle garde la même valeur après ce changement d’origine ?', options: [
      F('la valeur de l’énergie potentielle au lancement', 'L’origine a changé : au lancement, Epp valait 0 pour la première origine et vaut − m g × 3 pour la seconde.'),
      F('la valeur de l’énergie mécanique au sommet de la trajectoire', 'Em = Ec + Epp contient Epp : elle est décalée de la même constante.'),
      V('la variation d’énergie potentielle entre deux instants du vol', 'Changer l’origine ajoute la même constante à Epp à tout instant : sa valeur change, pas sa variation. Epp est définie à une constante près.'),
      F('la valeur de l’énergie potentielle au sommet de la trajectoire', 'Avec la nouvelle origine, z au sommet n’est plus le même : la valeur de Epp change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('déplacer l’origine ajoute la même constante à Epp à chaque instant : les écarts ne changent pas', 'Epp = m g z + constante : ce qui a un sens physique (variation d’énergie, travail du poids) se calcule par différence.'),
      F('l’énergie potentielle est une grandeur absolue : son changement d’origine n’a aucun effet sur elle', 'Au contraire, la valeur de Epp dépend du choix de l’origine : seule sa variation en est indépendante.'),
      F('déplacer l’origine change la vitesse de la balle, donc Ec', 'L’origine des altitudes n’a aucune influence sur la vitesse de la balle ni sur son énergie cinétique.'),
    ] } },
  { id: 'lcv-ana-conserv', domaine: DOM, titre: 'La montée sans frottement',
    enonce: 'Une balle est lancée verticalement vers le haut. On néglige les frottements de l’air. On suit l’énergie cinétique Ec, l’énergie potentielle de pesanteur Epp et l’énergie mécanique Em = Ec + Epp entre le lancement et le sommet.', q: 'Pendant la montée, laquelle de ces grandeurs augmente, laquelle diminue, laquelle reste constante ?', options: [
      F('Ec diminue, Epp augmente, Em diminue aussi', 'Sans frottement, aucune force ne retire d’énergie mécanique : Em reste constante.'),
      V('Ec diminue, Epp augmente, Em reste constante', 'Le poids est la seule force qui travaille : il convertit de l’énergie cinétique en énergie potentielle, sans rien perdre. Em se conserve.'),
      F('Ec et Epp augmentent, Em augmente aussi', 'La balle ralentit en montant : son énergie cinétique diminue.'),
      F('Ec reste constante, Epp augmente, Em augmente', 'La vitesse diminue pendant la montée, donc Ec diminue.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le poids retire de l’énergie à la balle, comme le ferait un frottement', 'Le travail du poids est résistant à la montée, mais cette énergie est stockée en énergie potentielle, pas perdue : un frottement, lui, la dissipe.'),
      F('la balle a été lancée avec de l’énergie, qui s’épuise peu à peu en montant vers le sommet', 'L’énergie ne s’épuise pas : l’énergie cinétique perdue réapparaît en énergie potentielle.'),
      V('seul le poids travaille : l’énergie cinétique perdue devient énergie potentielle', 'ΔEm = W(forces autres que le poids) = 0 : la somme Ec + Epp ne change pas.'),
    ] } },
  { id: 'lcv-ana-frott', domaine: DOM, titre: 'Le retour avec frottement',
    enonce: 'Une balle est lancée vers le haut avec une vitesse v0, puis retombe jusqu’à son point de lancement. L’air exerce un frottement non négligeable sur la balle. On compare avec le même vol sans frottement.', q: 'Comment se compare l’énergie cinétique de la balle à son retour à celle du lancement ?', options: [
      V('plus petite : Em a diminué alors que Epp est inchangée', 'Au retour, l’altitude est la même qu’au lancement : seule Ec peut avoir changé, et elle a diminué de l’énergie dissipée par le frottement.'),
      F('identique : la balle revient à l’altitude de départ', 'Revenir à la même altitude conserve Epp, pas Ec : le frottement a retiré de l’énergie à la balle.'),
      F('plus grande : le poids a accéléré la balle à la descente', 'Le poids a accéléré la balle à la descente mais l’avait ralentie à la montée : sur le vol complet son travail est nul.'),
      F('nulle : la balle s’arrête en arrivant au sol', 'La balle arrive avec une vitesse non nulle (plus petite qu’au lancement).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le poids travaille davantage à la descente qu’à la montée, donc la balle revient plus vite', 'Montée et descente se font sur la même hauteur : les travaux du poids sont opposés, leur somme est nulle.'),
      V('le frottement a un travail résistant sur tout le vol, celui du poids est nul sur le vol complet', 'ΔEc = W(P) + W(f) = 0 + W(f) < 0 : l’énergie cinétique a diminué de |W(f)|.'),
      F('la balle perd de l’énergie potentielle pendant le vol, qu’elle ne retrouve pas', 'Elle revient à la même altitude : son énergie potentielle est la même qu’au lancement.'),
    ] } },
];

export const LCV_VAL = [
  P({ id: 'lcv-val-hmax', domaine: DOM, niveau: 1, titre: 'Hauteur atteinte par une balle lancée', plausible: false,
    enonce: 'Un élève lance une balle verticalement à 10 m/s, sans frottement. Il écrit : « Au sommet Ec = 0 et Em est constante, donc ½ m v0² = m g h, soit h = frac(v0²|2 g) = frac(100|2 × 0,98) ≈ 51 m. »',
    reperes: [['Un immeuble de 5 étages', 'environ 15 m de haut'], ['Intensité de la pesanteur g', '9,8 N/kg']],
    estimation: { q: 'Une balle lancée à la main à 36 km/h (10 m/s) : à quelle hauteur monte-t-elle à peu près ?', aide: 'Imagine la balle lancée devant un immeuble de 5 étages : monte-t-elle plus haut que lui ?', conclusion: 'Une balle lancée à 10 m/s monte d’environ 5 m. Les 51 m annoncés dépassent largement un immeuble de 15 étages : l’affirmation n’est pas plausible.', options: [
      F('environ 50 m, bien plus haut qu’un immeuble de 15 étages ordinaire', 'Une balle lancée à la main ne monte pas aussi haut : il faudrait une vitesse de l’ordre de 30 m/s, soit plus de 100 km/h.'),
      V('environ 5 m, à peu près la hauteur d’un immeuble de 2 étages', 'Avec g ≈ 10 N/kg, h ≈ frac(10²|2 × 10) = 5 m.'),
      F('environ 0,5 m, à peine plus haut que la main du lanceur', 'À 10 m/s la balle monte bien plus haut que la main : le mètre est largement dépassé.'),
    ] },
    ver: 'Le raisonnement est juste, mais g a été pris égal à 0,98 au lieu de 9,8 : h = frac(100|2 × 9,8) ≈ 5,1 m. Une balle lancée à la main à 10 m/s ne monte pas à 51 m. L’affirmation n’est pas plausible.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a oublié que l’énergie cinétique vaut ½ m v² et non m v²', 'Il a bien utilisé ½ m v0² = m g h.'),
      V('il a écrit g = 0,98 au lieu de 9,8 N/kg dans son calcul de h', 'Avec g = 9,8 N/kg : h = frac(100|19,6) ≈ 5,1 m.'),
      F('il a utilisé la conservation de Em alors qu’il y a un frottement', 'L’énoncé précise qu’on néglige les frottements : Em se conserve.'),
    ] }),
  P({ id: 'lcv-val-perte', domaine: DOM, niveau: 2, titre: 'Énergie perdue avec le frottement de l’air', plausible: true,
    enonce: 'Un élève mesure qu’une balle lancée vers le haut à 12 m/s revient à son point de départ à 10 m/s à cause du frottement de l’air. Il en conclut : « Son énergie mécanique a diminué d’environ 30 %. »',
    reperes: [['Balle de tennis frappée', 'vitesse de 10 à 30 m/s'], ['Au lancement et au retour', 'même altitude, donc même énergie potentielle']],
    estimation: { q: 'La vitesse passe de 12 à 10 m/s : elle baisse d’environ un sixième (17 %). De combien environ baisse l’énergie mécanique de la balle ?', aide: 'Au sol l’énergie potentielle est nulle : l’énergie mécanique est égale à l’énergie cinétique.', conclusion: 'Em = Ec baisse d’environ 30 %, davantage que la vitesse : l’affirmation de l’élève est plausible.', options: [
      F('d’environ 17 %, comme la vitesse, car E varie comme v', 'L’énergie cinétique ne varie pas comme la vitesse mais comme son carré : la baisse est plus forte.'),
      V('d’environ 30 %, davantage que la vitesse', 'Em = Ec = ½ m v² : frac(10²|12²) ≈ 0,69, soit une baisse d’environ 31 %.'),
      F('d’environ 8 %, la moitié, à cause du facteur ½ de l’énergie cinétique', 'Le facteur ½ est le même au lancement et au retour : il disparaît dans le rapport des deux énergies.'),
    ] },
    ver: 'Les altitudes de départ et d’arrivée sont les mêmes : Em est égale à Ec aux deux instants. Em passe de ½ m × 144 à ½ m × 100, soit frac(100|144) ≈ 69 % de sa valeur initiale : elle a diminué d’environ 31 %. L’élève a raison.',
    q2: 'Où est passée l’énergie mécanique perdue ?',
    options: [
      F('elle est devenue de l’énergie potentielle, car la balle est revenue au sol', 'Au sol, l’énergie potentielle est nulle, comme au lancement : elle n’a rien stocké.'),
      V('elle est transférée à l’air et à la balle (échauffement) par frottement', 'Le travail du frottement transfère de l’énergie à l’extérieur du système : l’énergie totale se conserve, mais pas l’énergie mécanique de la balle.'),
      F('elle a disparu : l’énergie n’est pas conservée avec un frottement', 'L’énergie totale se conserve toujours : l’énergie mécanique perdue réapparaît ailleurs, notamment sous forme thermique.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const G = 9.8;
const fmt = z => String(z).replace('.', ',');
export const LCV_SAPP = [
  {
    id: 'lcv-sapp-hauteur', domaine: DOM, titre: 'Balle lancée vers le haut : énergie au départ et altitude du sommet', noms: ['Énergie cinétique de la balle au lancement', 'Altitude maximale atteinte par la balle'],
    gen: () => { const v0 = tire([6, 8, 10, 12, 15]); return { m: tire([0.05, 0.10, 0.20, 0.50]), v0, tm: Math.round(v0 / G * 100) / 100 }; },
    build: epure((p, q) => {
      const tokens = {
        m: tok(`${fmt(p.m.toFixed(2))} kg`, 'Masse de la balle', p.m, 'kg'),
        v0: tok(`${p.v0} m/s`, 'Vitesse de lancement', p.v0, 'm/s'),
        tm: tok(`${fmt(p.tm)} s`, 'Durée de la montée', p.tm, 's'),
        g: tok('9,8 N/kg', 'Valeur du champ de pesanteur', G, 'N/kg'),
      };
      const debut = ['Une balle de masse ', T('m'), ' est lancée verticalement vers le haut, depuis le sol, à la vitesse ', T('v0'), '. Elle met ', T('tm'), ' pour atteindre son sommet. On néglige les frottements de l’air ; g = ', T('g'), '. '];
      if (q === 0) return { tokens, derivees: ['Ec = ½ × m × v²'], texte: [...debut, 'Quelle est l’énergie cinétique de la balle au lancement, en joules ?'], utiles: ['m', 'v0'],
        raisons: { g: 'g ne sert pas : l’énergie cinétique ne dépend que de la masse et de la vitesse.', tm: 'La durée de la montée ne sert pas pour une énergie cinétique.' },
        cherche: { bonne: 'L’énergie cinétique de la balle au lancement (en J)', faux: ['L’énergie potentielle de pesanteur au sommet (en J)', 'La force exercée par la main sur la balle (en N)', 'L’altitude maximale atteinte (en m)'] },
        manque: null, solution: { txt: 'Ec = ½ × m × v0²', val: 0.5 * p.m * p.v0 * p.v0, u: 'J' } };
      return { tokens, derivees: ['sans frottement, Em est constante', 'au sommet v = 0 donc Ec = 0', 'm × g × h = ½ × m × v0²'], texte: [...debut, 'Quelle est l’altitude maximale atteinte par la balle, en mètres ?'], utiles: ['v0', 'g'],
        raisons: { m: 'La masse se simplifie : m × g × h = ½ × m × v0² donne h = frac(v0²|2 g).', tm: 'La durée de la montée ne sert pas : l’énergie suffit.' },
        cherche: { bonne: 'L’altitude maximale atteinte par la balle (en m)', faux: ['La vitesse de la balle au retour au sol (en m/s)', 'L’énergie cinétique de la balle au sommet (en J)', 'Le travail du poids sur la montée (en J)'] },
        manque: null, solution: { txt: 'h = frac(v0²|2 × g)', val: p.v0 * p.v0 / (2 * G), u: 'm' } };
    }),
  },
  {
    id: 'lcv-sapp-frott', domaine: DOM, titre: 'Balle lancée avec frottement : énergie dissipée et force moyenne', noms: ['Énergie mécanique dissipée pendant le vol', 'Valeur moyenne de la force de frottement'],
    gen: () => { const m = tire([0.20, 0.30, 0.50]), v0 = tire([10, 12, 15]), f = tire([0.2, 0.3, 0.5]), h = 0.5 * m * v0 * v0 / (m * G + f), v1 = Math.sqrt(2 * (m * G - f) * h / m), tv = v0 / (G + f / m) + Math.sqrt(2 * h / (G - f / m)); return { m, v0, h: Math.round(h * 10) / 10, v1: Math.round(v1 * 10) / 10, tv: Math.round(tv * 10) / 10 }; },
    build: epure((p, q) => {
      const dE = 0.5 * p.m * (p.v0 * p.v0 - p.v1 * p.v1);
      const tokens = {
        m: tok(`${fmt(p.m.toFixed(2))} kg`, 'Masse de la balle', p.m, 'kg'),
        v0: tok(`${p.v0} m/s`, 'Vitesse de lancement', p.v0, 'm/s'),
        v1: tok(`${fmt(p.v1.toFixed(1))} m/s`, 'Vitesse au retour au sol', p.v1, 'm/s'),
        h: tok(`${fmt(p.h.toFixed(1))} m`, 'Altitude maximale atteinte', p.h, 'm'),
        tv: tok(`${fmt(p.tv.toFixed(1))} s`, 'Durée totale du vol', p.tv, 's'),
        d: tok('6,5 cm', 'Diamètre de la balle', 6.5, 'cm'),
      };
      const debut = ['Une balle de masse ', T('m'), ' et de diamètre ', T('d'), ' est lancée verticalement vers le haut depuis le sol, à ', T('v0'), '. Elle atteint l’altitude ', T('h'), ', puis retombe et touche le sol à ', T('v1'), ' après un vol de ', T('tv'), '. L’air exerce un frottement. '];
      if (q === 0) return { tokens, derivees: ['Em = Ec au sol (z = 0)', 'énergie dissipée = Em au lancement − Em au retour'], texte: [...debut, 'Quelle énergie mécanique le frottement a-t-il dissipée pendant tout le vol, en joules ?'], utiles: ['m', 'v0', 'v1'],
        raisons: { h: 'L’altitude maximale ne sert pas : au sol, Em = Ec aux deux instants, il suffit de comparer les vitesses.', tv: 'La durée du vol ne sert pas : l’énergie dissipée se déduit des vitesses, pas du temps.', d: 'Le diamètre de la balle ne sert pas : l’énergie dissipée se déduit de la masse et des vitesses.' },
        cherche: { bonne: 'L’énergie mécanique dissipée pendant tout le vol (en J)', faux: ['L’énergie potentielle de la balle au sommet (en J)', 'Le travail du poids sur le vol complet (en J)', 'La force de frottement à l’instant du lancement (en N)'] },
        manque: null, solution: { txt: 'ΔE = ½ × m × (v0² − v1²)', val: dE, u: 'J' } };
      return { tokens, derivees: ['énergie dissipée = |W(f)|', 'W(f) = − f × distance parcourue', 'distance parcourue = 2 × h'], texte: [...debut, 'Quelle est la valeur moyenne de la force de frottement, en newtons ?'], utiles: ['m', 'v0', 'v1', 'h'],
        raisons: { tv: 'La durée du vol ne sert pas : la force moyenne se déduit de l’énergie dissipée et de la distance parcourue.', d: 'Le diamètre de la balle ne sert pas : on cherche une force moyenne, déduite d’un bilan d’énergie.' },
        cherche: { bonne: 'La valeur moyenne de la force de frottement (en N)', faux: ['Le poids de la balle (en N)', 'La durée du vol (en s)', 'L’énergie dissipée pendant la montée seule (en J)'] },
        manque: null, solution: { txt: 'f = ½ × frac(m × (v0² − v1²)|2 × h)', val: dE / (2 * p.h), u: 'N' } };
    }),
  },
];
