// Exercices ANA, VAL et S'APP de la simulation 245 « Travail ou transfert thermique : classer les transferts d'énergie ». Préfixe : mtr-.
// Capacités visées (jamais affichées) : classer un transfert d'énergie (travail mécanique ou électrique, transfert thermique par conduction, convection, rayonnement) ; algébriser un transfert ; ΔEc = somme des travaux ; puissance d'un transfert.
const DOM = 'Travail ou transfert thermique : classer les transferts d’énergie';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const MTR_ANA = [
  { id: 'mtr-ana-posee', domaine: DOM, titre: 'Une pierre posée sur un plateau',
    enonce: 'Une pierre est posée sur un plateau immobile : le plateau exerce une force sur elle. On met ensuite le plateau en mouvement vers le haut, avec la pierre posée dessus. Le plateau exerce encore une force sur la pierre.', q: 'Quand on passe de l’immobilité à la montée du plateau, que devient le transfert d’énergie par travail du plateau vers la pierre ?', options: [
      V('nul à l’arrêt, positif en montée : la pierre se déplace et gagne de l’énergie', 'Un travail suppose que le point d’application de la force se déplace. Plateau immobile : W = 0 ; plateau qui monte : la force pousse dans le sens du déplacement, W > 0 pour la pierre.'),
      F('positif dans les deux cas : le plateau exerce une force dans les deux cas, donc il travaille', 'Une force qui s’exerce sans déplacement ne transfère aucune énergie par travail : avec le plateau immobile, W = 0.'),
      F('nul dans les deux cas : le plateau ne fait que soutenir la pierre', 'Quand le plateau monte, la pierre se déplace sous l’action de sa force : il y a un transfert par travail.'),
      F('négatif quand le plateau monte : le plateau fournit l’énergie', 'Le plateau cède de l’énergie à la pierre : pour la pierre, le travail reçu est positif.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('il y a travail seulement si le point d’application de la force se déplace', 'W = F × d × cos α : sans déplacement, W = 0, quelle que soit la force.'),
      F('il y a travail dès qu’une force s’exerce', 'Une force qui s’exerce sans déplacement (une table, un mur) ne transfère aucune énergie par travail.'),
      F('le travail dépend de la masse de la pierre, qui est la même dans les deux cas', 'La masse seule ne crée pas de transfert : sans déplacement, pas de travail.'),
    ] } },
  { id: 'mtr-ana-vide', domaine: DOM, titre: 'Un filament chauffé, puis le vide',
    enonce: 'Un filament très chaud, dans une enceinte remplie d’air, réchauffe la paroi de l’enceinte, qui n’est pas en contact avec lui. On fait ensuite le vide dans l’enceinte : le filament reste aussi chaud.', q: 'Après qu’on a fait le vide, quel transfert thermique du filament vers la paroi subsiste ?', options: [
      V('le rayonnement seul : il se propage sans matière', 'Conduction et convection ont besoin de matière entre le filament et la paroi ; le rayonnement se propage aussi dans le vide.'),
      F('la conduction seule : la chaleur se propage de proche en proche', 'Il n’y a plus de matière pour transmettre l’énergie de proche en proche.'),
      F('la convection seule : l’air chaud monte vers la paroi', 'Il n’y a plus d’air dans l’enceinte : plus de courant de convection.'),
      F('aucun : sans matière, il ne peut plus y avoir de transfert thermique', 'Le rayonnement existe dans le vide : c’est ainsi que l’énergie du Soleil arrive sur Terre.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le rayonnement n’a pas besoin de matière, la conduction et la convection en ont besoin', 'Le rayonnement est transporté par des ondes électromagnétiques, qui se propagent dans le vide.'),
      F('tout transfert thermique a besoin d’un support matériel pour se propager', 'Le rayonnement fait exception : il se propage dans le vide.'),
      F('la convection fonctionne dans le vide, car la chaleur monte naturellement vers le haut', 'La convection est un mouvement de fluide : sans fluide, il n’y a pas de convection.'),
    ] } },
  { id: 'mtr-ana-signe', domaine: DOM, titre: 'Un chariot freiné, puis poussé',
    enonce: 'Un chariot roule sur un sol horizontal. Dans un premier essai, une force de freinage fait diminuer la valeur de sa vitesse. Dans un second essai, une personne pousse le chariot dans le sens du mouvement : la valeur de sa vitesse augmente. On étudie le système « le chariot ».', q: 'Quels sont les signes du travail de la force de freinage et du travail de la poussée, pour le chariot ?', options: [
      V('négatif pour le freinage, positif pour la poussée', 'Le freinage fait perdre de l’énergie cinétique au chariot (W < 0) ; la poussée lui en fait gagner (W > 0).'),
      F('positif pour les deux, car une force s’exerce à chaque fois', 'Le signe dépend de l’effet sur le chariot : le freinage lui retire de l’énergie, son travail est négatif.'),
      F('positif pour le freinage (il fait chauffer), négatif pour la poussée', 'Signes inversés : le freinage fait diminuer l’énergie cinétique du chariot, donc W < 0.'),
      F('négatif pour les deux, car le chariot dépense de l’énergie pour avancer', 'La poussée lui fournit de l’énergie : son travail est positif.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('sur sol horizontal, ΔEc = somme des travaux : positif si Ec augmente, négatif si Ec diminue', 'Le poids et la réaction du sol ne travaillent pas : le travail de la force considérée est égal à la variation d’énergie cinétique.'),
      F('le signe du travail dépend de l’intensité de la force, pas de son sens par rapport au mouvement', 'Le signe dépend du sens de la force par rapport au déplacement, pas de son intensité.'),
      F('un travail est positif dès que la force fait chauffer quelque chose, même si elle freine', 'Le chauffage est un effet du frottement, pas le critère du signe : le travail se lit sur la variation d’énergie cinétique.'),
    ] } },
];

export const MTR_VAL = [
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); const dedans = ([k]) => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(dedans)), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(dedans)) }; };
const vir = x => String(Number(Number(x).toPrecision(3))).replace('.', ',');
const ec = (m, v) => 0.5 * m * v * v;
const genVit = () => { let v0, v1; do { v0 = tire([2, 3, 4, 5, 6]); v1 = tire([1, 2, 3, 4, 5, 6]); } while (v1 === v0); return { v0, v1 }; };
export const MTR_SAPP = [
  {
    id: 'mtr-sapp-chariot', masquees: [0, 1], domaine: DOM, titre: 'Chariot freiné ou poussé : travail algébrique et puissance', noms: ['Travail reçu par le chariot', 'Puissance du transfert par travail'],
    gen: () => { const vv = genVit(), dt = tire([2, 4, 5]); return { m: tire([1, 2, 4]), ...vv, dt, d: Math.round((vv.v0 + vv.v1) / 2 * dt * 10) / 10, T: tire([18, 20, 22]) }; },
    build: epure((p, q) => {
      const W = ec(p.m, p.v1) - ec(p.m, p.v0);
      const tokens = {
        m: tok(`${p.m} kg`, 'Masse du chariot', p.m, 'kg'),
        v0: tok(`${p.v0} m/s`, 'Vitesse au début', p.v0, 'm/s'),
        v1: tok(`${p.v1} m/s`, 'Vitesse à la fin', p.v1, 'm/s'),
        dt: tok(`${p.dt} s`, 'Durée de l’opération', p.dt, 's'),
        d: tok(`${String(p.d).replace('.', ',')} m`, 'Distance parcourue', p.d, 'm'),
        T: tok(`${p.T} °C`, 'Température du local', p.T, '°C'),
      };
      const debut = ['Un chariot de masse ', T('m'), ' roule, dans un local à ', T('T'), ', sur un sol horizontal : sa vitesse passe de ', T('v0'), ' à ', T('v1'), ' en ', T('dt'), ', sur ', T('d'), '. Seule une force horizontale fait varier sa vitesse. '];
      if (q === 0) return { tokens, derivees: ['ΔEc = somme des travaux', 'Ec = ½ × m × v²'], texte: [...debut, 'Quel est le travail reçu par le chariot, en joules (avec son signe) ?'], utiles: ['m', 'v0', 'v1'],
        raisons: { dt: 'La durée ne sert pas pour une énergie : elle servira pour la puissance.', d: 'La distance ne sert pas : on connaît les deux vitesses.', T: 'La température du local ne sert pas pour un transfert d’énergie par travail.' },
        cherche: { bonne: 'Le travail reçu par le chariot (en J, valeur algébrique)', faux: ['La puissance du transfert par travail (en W)', 'La force exercée sur le chariot (en N)', 'L’énergie cinétique initiale du chariot (en J)'] },
        manque: null, solution: { txt: 'W = ½ m v1² − ½ m v0²', val: W, u: 'J' } };
      return { tokens, derivees: ['ΔEc = somme des travaux', 'P = frac(∣W∣|Δt)'], texte: [...debut, 'Quelle est la puissance du transfert par travail, en watts ?'], utiles: ['m', 'v0', 'v1', 'dt'],
        raisons: { d: 'La distance ne sert pas : la puissance est une énergie divisée par une durée.', T: 'La température du local ne sert pas pour un transfert d’énergie par travail.' },
        cherche: { bonne: 'La puissance du transfert par travail (en W)', faux: ['Le travail reçu par le chariot (en J)', 'La force exercée sur le chariot (en N)', 'La variation de vitesse du chariot (en m/s)'] },
        manque: null, solution: { txt: 'P = frac(∣W∣|Δt)', val: Math.abs(W) / p.dt, u: 'W' } };
    }),
  },
  {
    id: 'mtr-sapp-depart', masquees: [0, 1], domaine: DOM, titre: 'Chariot lancé depuis l’arrêt : énergie reçue et puissance', noms: ['Énergie reçue par travail', 'Puissance du transfert par travail'],
    gen: () => { const v = tire([2, 3, 4, 5]), dt = tire([2, 3, 4, 5]); return { m: tire([1, 2, 3, 4]), v, dt, d: Math.round(v / 2 * dt * 10) / 10, T: tire([18, 20, 22]) }; },
    build: epure((p, q) => {
      const W = ec(p.m, p.v);
      const tokens = {
        m: tok(`${p.m} kg`, 'Masse du chariot', p.m, 'kg'),
        v: tok(`${p.v} m/s`, 'Vitesse atteinte', p.v, 'm/s'),
        dt: tok(`${p.dt} s`, 'Durée de la poussée', p.dt, 's'),
        d: tok(`${String(p.d).replace('.', ',')} m`, 'Distance parcourue pendant la poussée', p.d, 'm'),
        T: tok(`${p.T} °C`, 'Température du local', p.T, '°C'),
      };
      const debut = ['Dans un local à ', T('T'), ', une personne pousse un chariot de masse ', T('m'), ', initialement immobile, sur un sol horizontal, pendant ', T('dt'), ' (sur ', T('d'), '). Il atteint la vitesse ', T('v'), '. Seule la poussée fait varier sa vitesse. '];
      if (q === 0) return { tokens, derivees: ['ΔEc = somme des travaux, avec Ec initiale = 0', 'Ec = ½ × m × v²'], texte: [...debut, 'Quelle énergie le chariot reçoit-il par travail, en joules ?'], utiles: ['m', 'v'],
        raisons: { dt: 'La durée ne sert pas pour une énergie.', d: 'La distance ne sert pas : on utilise la vitesse atteinte.', T: 'La température du local ne sert pas pour un transfert d’énergie par travail.' },
        cherche: { bonne: 'L’énergie reçue par le chariot par travail (en J)', faux: ['La puissance de la poussée (en W)', 'La force de poussée (en N)', 'L’énergie cédée à l’air (en J)'] },
        manque: null, solution: { txt: 'W = ½ m v²', val: W, u: 'J' } };
      return { tokens, derivees: ['W = ½ m v² (départ à l’arrêt)', 'P = frac(∣W∣|Δt)'], texte: [...debut, 'Quelle est la puissance moyenne du transfert par travail, en watts ?'], utiles: ['m', 'v', 'dt'],
        raisons: { d: 'La distance ne sert pas : la puissance est une énergie divisée par une durée.', T: 'La température du local ne sert pas pour un transfert d’énergie par travail.' },
        cherche: { bonne: 'La puissance moyenne du transfert par travail (en W)', faux: ['L’énergie reçue par le chariot (en J)', 'La force de poussée (en N)', 'L’accélération du chariot (en m/s²)'] },
        manque: null, solution: { txt: 'P = frac(½ m v²|Δt)', val: W / p.dt, u: 'W' } };
    }),
  },
];
