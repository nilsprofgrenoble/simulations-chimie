// Exercices ANA (prévoir sans calculer), VAL (plausible ?) et S'APP (repérer les données utiles) de la simulation 229 « Éclairement et distance à la source » (TSTL, PCM, Énergie et ondes).
// Préfixe d'identifiants : pve- ; domaine : « Panneau photovoltaïque : éclairement et distance à la source ». Branchés dans AtelierAnalyserBanque.js, AtelierValiderBanque.js et AtelierDonneesBanque.js ; les familles REA sont dans AtelierRealiserBanque.jsx.
// Capacités visées (jamais affichées) : relation entre flux énergétique et éclairement (E = frac(Φ|S)) ; effectuer le bilan énergétique d'un panneau photovoltaïque ; estimer un rendement. Aucune situation du Moodle : valeurs inventées.
const DOM = 'Panneau photovoltaïque : éclairement et distance à la source';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

// ───────────── ANA : prévoir sans calculer ─────────────
export const PVE_ANA = [
  { id: 'pve-ana-double', domaine: DOM, titre: 'Un capteur deux fois plus loin',
    enonce: 'Une petite source lumineuse émet un flux constant de façon uniforme dans toutes les directions. Un capteur d’éclairement est placé à 40 cm de la source, face à elle. On l’éloigne à 80 cm, sans rien changer d’autre.', q: 'Comment évolue l’éclairement mesuré par le capteur ?', options: [
      V('il est divisé par 4', 'La même puissance se répartit sur une sphère dont la surface 4πd² est 4 fois plus grande quand d double.'),
      F('il est divisé par 2', 'Erreur : croire E inversement proportionnel à d. Comment la surface d’une sphère dépend-elle de son rayon ?'),
      F('il est multiplié par 2', 'Erreur : croire qu’un chemin plus long apporte plus de lumière. Plus loin, la lumière est plus étalée.'),
      F('il ne change pas', 'Erreur : oublier que le flux émis, constant, se répartit sur une surface qui a grandi.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le flux se répartit sur une sphère dont l’aire est proportionnelle à d²', 'E = frac(Φ|4πd²) ; d doublée, aire × 4.'),
      F('le flux émis par la source diminue quand on s’éloigne d’elle, donc E diminue', 'Erreur : la source émet le même flux ; c’est sa répartition qui change.'),
      F('l’éclairement est inversement proportionnel à la distance', 'Erreur : il l’est au carré de la distance.'),
    ] } },
  { id: 'pve-ana-flux', domaine: DOM, titre: 'Une source deux fois plus puissante',
    enonce: 'Un panneau photovoltaïque est placé à 60 cm d’une petite source lumineuse qui émet de façon uniforme dans toutes les directions. On remplace la source par une autre, de même taille, dont le flux lumineux émis est deux fois plus grand. Le panneau ne bouge pas.', q: 'Comment évolue l’éclairement reçu par le panneau ?', options: [
      V('il est multiplié par 2', 'E = frac(Φ|4πd²) : à distance fixée, E est proportionnel au flux émis Φ.'),
      F('il est multiplié par 4', 'Erreur : mettre le flux au carré. Le carré porte sur la distance, pas sur le flux.'),
      F('il ne change pas', 'Erreur : croire que seule la distance fixe l’éclairement.'),
      F('il est divisé par 2', 'Erreur : croire qu’une source plus forte étale la lumière davantage.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à distance fixée, l’éclairement est proportionnel au flux', 'Même sphère, deux fois plus de puissance qui la traverse.'),
      F('l’éclairement dépend du carré du flux émis', 'Erreur : confondre avec la dépendance en d².'),
      F('l’éclairement ne dépend que de la distance à la source, pas du flux', 'Erreur : il dépend aussi du flux de la source.'),
    ] } },
  { id: 'pve-ana-surface', domaine: DOM, titre: 'Un panneau trois fois plus grand',
    enonce: 'Deux panneaux, le second trois fois plus grand (surfaces S et 3 × S), sont placés l’un après l’autre exactement à la même distance d’une même source lumineuse, face à elle. La distance est grande devant la taille des panneaux.', q: 'Que deviennent l’éclairement et la puissance lumineuse reçue avec le grand panneau ?', options: [
      V('éclairement inchangé, puissance reçue triplée', 'Plum = E × S : avec E inchangé, une surface triple reçoit une puissance triple.'),
      F('l’éclairement est triplé, la puissance lumineuse reçue aussi', 'Erreur : croire que l’éclairement dépend de la taille du panneau. C’est une puissance par mètre carré.'),
      F('l’éclairement est divisé par 3', 'Erreur : croire que la lumière se répartit sur le panneau. La lumière reçue par mètre carré est la même.'),
      F('l’éclairement et la puissance reçue sont les mêmes', 'Erreur : confondre éclairement (par m²) et puissance reçue (sur toute la surface).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('E ne dépend que de la source et de la distance ; la puissance reçue est E × S', 'E ne change pas, S triple.'),
      F('un panneau plus grand rapproche la surface de la source, donc E augmente', 'Erreur : la distance n’a pas changé.'),
      F('la puissance reçue ne dépend pas de la surface du panneau', 'Erreur : Plum = E × S.'),
    ] } },
];

// ───────────── VAL : plausible ? ─────────────
export const PVE_VAL = [
  P({ id: 'pve-val-correct', domaine: DOM, niveau: 1, titre: 'Éclairement à 1,5 m d’une source de 200 W', plausible: true,
    enonce: 'Une source lumineuse ponctuelle émet un flux de 200 W de façon uniforme dans toutes les directions. Un élève place un capteur à 1,5 m de la source, face à elle, et lit un éclairement de 7,0 W/m².',
    reperes: [['Éclairement du Soleil en plein jour', '≈ 1 000 W/m²'], ['Aire d’une sphère de rayon 1 m', '≈ 12,6 m²']],
    estimation: { q: 'Quel ordre de grandeur d’éclairement attend-on à cette distance ?', aide: 'La source répartit 200 W sur une sphère de rayon 1,5 m, soit environ 30 m².', conclusion: 'L’éclairement lu (7,0 W/m²) correspond à l’ordre de grandeur attendu : il est plausible.', options: [
      V('de l’ordre de 7 W/m²', '200 W répartis sur environ 30 m² : environ 7 W/m².'),
      F('de l’ordre de 130 W/m²', 'Erreur : diviser 200 W par la distance (1,5 m) au lieu de la surface de la sphère.'),
      F('de l’ordre de 0,1 W/m²', 'Ce serait 70 fois trop faible : 200 W sur 30 m² donnent plusieurs W/m².'),
    ] },
    ver: '4πd² = 4π × 1,5² ≈ 28,3 m² ; E = frac(200|28,3) ≈ 7,1 W/m². La valeur lue (7,0 W/m²) est cohérente avec le calcul : elle est plausible.',
    q2: 'On rapproche le capteur à 0,75 m, c’est-à-dire deux fois plus près. Que devient l’éclairement ?',
    options: [
      V('il est multiplié par 4, soit environ 28 W/m²', 'La distance est divisée par 2 : la surface de la sphère est divisée par 4, donc E est multiplié par 4.'),
      F('il est multiplié par 2, soit environ 14 W/m²', 'Erreur : croire E inversement proportionnel à d, et non à d².'),
      F('il ne change pas, car le flux émis par la source reste le même', 'Erreur : oublier que le flux se répartit alors sur une sphère plus petite.'),
    ] }),
  P({ id: 'pve-val-loi', domaine: DOM, niveau: 2, titre: 'Éclairement à trois distances différentes', plausible: false,
    enonce: 'Un élève mesure l’éclairement d’une même source ponctuelle, sans changer son orientation. À 1,0 m il lit 8,0 W/m². À 3,0 m il lit 2,7 W/m². Il conclut : « l’éclairement est inversement proportionnel à la distance ».',
    reperes: [['Source ponctuelle', 'émet de façon identique dans toutes les directions']],
    estimation: { q: 'Quel éclairement attend-on à 3,0 m, trois fois plus loin ?', aide: 'Comparez les surfaces de deux sphères, de rayons 1,0 m et 3,0 m.', conclusion: 'La valeur lue (2,7 W/m²) est environ 3 fois supérieure à celle attendue (0,9 W/m²) : elle n’est pas plausible pour une source ponctuelle.', options: [
      V('environ 0,9 W/m², soit 9 fois moins', 'La sphère de rayon 3 m a une aire 9 fois plus grande que celle de rayon 1 m.'),
      F('environ 2,7 W/m², soit 3 fois moins', 'Erreur : confondre le rapport des distances et le rapport des aires.'),
      F('environ 24 W/m², soit 3 fois plus', 'Erreur : croire que l’éclairement augmente quand on s’éloigne.'),
    ] },
    ver: 'Pour une source ponctuelle, E est inversement proportionnel au carré de d : en passant de 1,0 m à 3,0 m, E est divisé par 3² = 9, soit environ 0,89 W/m². La valeur 2,7 W/m² correspondrait à une division par 3 seulement.',
    q2: 'Quelle erreur de mesure explique le mieux l’écart ?',
    options: [
      V('de la lumière parasite (jour, murs) s’ajoute à celle de la source', 'Un éclairement trop grand à longue distance trahit souvent de la lumière parasite : lumière du jour, murs et plafond qui réfléchissent.'),
      F('la loi en 1/d² ne s’applique pas à la lumière, seulement au son', 'Erreur : cette loi vient de la géométrie (aire de la sphère) ; elle vaut pour toute puissance émise uniformément.'),
      F('le capteur mesure une puissance en watts, donc il n’y a pas de loi en 1/d²', 'Erreur : le capteur donne un éclairement en W/m², qui suit bien la loi pour une source ponctuelle.'),
    ] }),
];

// ───────────── S'APP : repérer les données utiles ─────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const virg = (x, d) => Number(x).toFixed(d).replace('.', ',');
export const PVE_SAPP = [
  {
    id: 'pve-sapp-eclair', domaine: DOM, titre: 'Éclairement à une distance de la source', noms: ['Surface de la sphère', 'Éclairement'],
    gen: () => ({ phi: tire([100, 150, 200, 300, 500]), d: tire([0.5, 0.8, 1.0, 1.2, 1.5, 2.0]), V: tire([6, 12, 24]) }),
    build: epure((p, q) => {
      const tokens = {
        phi: tok(`${p.phi} W`, 'Flux lumineux émis par la source', p.phi, 'W'),
        d: tok(`${virg(p.d, 1)} m`, 'Distance entre la source et le capteur', p.d, 'm'),
        V: tok(`${p.V} V`, 'Tension d’alimentation de la source', p.V, 'V'),
        T: tok('25 °C', 'Température de la salle', 25, '°C'),
      };
      const debut = ['Une source lumineuse ponctuelle, alimentée sous ', T('V'), ', émet un flux lumineux de ', T('phi'), ' de façon uniforme dans toutes les directions. Un capteur est placé à ', T('d'), ' de la source, face à elle, dans une salle à ', T('T'), '. '];
      if (q === 0) return { tokens, derivees: ['surface d’une sphère = 4π d²'], texte: [...debut, 'Quelle est la surface de la sphère sur laquelle la lumière est répartie au niveau du capteur ?'], utiles: ['d'],
        raisons: { phi: 'Le flux sert à calculer l’éclairement, pas la surface de la sphère.', V: 'La tension d’alimentation ne sert pas dans ce calcul.', T: 'La température de la salle ne sert pas dans ce calcul.' },
        cherche: { bonne: 'La surface de la sphère de rayon d (en m²)', faux: ['L’éclairement au niveau du capteur (en W/m²)', 'Le volume de la sphère (en m³)', 'La puissance consommée par la source (en W)'] },
        manque: null, solution: { txt: 'surface = 4π d²', val: 4 * Math.PI * p.d ** 2, u: 'm²' } };
      return { tokens, derivees: ['surface de la sphère = 4π d²', 'éclairement : E = frac(Φ|surface de la sphère)'], texte: [...debut, 'Quel est l’éclairement au niveau du capteur ?'], utiles: ['phi', 'd'],
        raisons: { V: 'La tension d’alimentation ne donne pas le flux lumineux émis, qui est donné.', T: 'La température de la salle ne sert pas dans ce calcul.' },
        cherche: { bonne: 'L’éclairement au niveau du capteur (en W/m²)', faux: ['La surface de la sphère (en m²)', 'La puissance électrique consommée (en W)', 'La puissance lumineuse reçue par un panneau (en W)'] },
        manque: null, solution: { txt: 'E = frac(Φ|4π d²)', val: p.phi / (4 * Math.PI * p.d ** 2), u: 'W/m²' } };
    }),
  },
  {
    id: 'pve-sapp-panneau', schema: () => ({ type: 'panneauSoleil' }), domaine: DOM, titre: 'Puissance fournie par un panneau éclairé', noms: ['Puissance lumineuse reçue', 'Puissance électrique fournie'],
    gen: () => ({ phi: tire([200, 300, 400, 500]), d: tire([0.4, 0.5, 0.6, 0.8, 1.0]), S: tire([25, 37.5, 50, 75]), eta: tire([12, 14, 15, 16, 18]), L: tire([0.8, 1.0, 1.2]) }),
    build: epure((p, q) => {
      const tokens = {
        phi: tok(`${p.phi} W`, 'Flux lumineux émis par la source', p.phi, 'W'),
        d: tok(`${virg(p.d, 1)} m`, 'Distance entre la source et le panneau', p.d, 'm'),
        S: tok(`${virg(p.S, p.S % 1 ? 1 : 0)} cm²`, 'Surface du panneau', p.S, 'cm²'),
        eta: tok(`${p.eta} %`, 'Rendement du panneau', p.eta, '%'),
        L: tok(`${virg(p.L, 1)} m`, 'Longueur du banc sur lequel est posé le panneau', p.L, 'm'),
        T: tok('25 °C', 'Température de la salle', 25, '°C'),
      };
      const debut = ['Une source lumineuse ponctuelle émet un flux de ', T('phi'), ' de façon uniforme dans toutes les directions. Un panneau photovoltaïque de surface ', T('S'), ' et de rendement ', T('eta'), ' est posé sur un banc de ', T('L'), ' de long dans une salle à ', T('T'), ', face à la source, à ', T('d'), ' d’elle. '];
      if (q === 0) return { tokens, derivees: ['S en m² : S = frac(valeur en cm²|10 000)', 'éclairement : E = frac(Φ|4π d²) ; Plum = E × S'], texte: [...debut, 'Quelle puissance lumineuse le panneau reçoit-il ?'], utiles: ['phi', 'd', 'S'],
        raisons: { eta: 'Le rendement sert à la puissance électrique fournie, pas à la puissance lumineuse reçue.', L: 'La longueur du banc ne sert pas dans ce calcul.', T: 'La température de la salle ne sert pas dans ce calcul.' },
        cherche: { bonne: 'La puissance lumineuse reçue par le panneau (en W)', faux: ['La puissance électrique fournie par le panneau (en W)', 'L’éclairement au niveau du panneau (en W/m²)', 'La part du flux émis qui n’atteint pas le panneau (en %)'] },
        manque: null, solution: { txt: 'Plum = frac(Φ|4π d²) × S, avec S en m²', val: p.phi / (4 * Math.PI * p.d ** 2) * p.S / 1e4, u: 'W' } };
      return { tokens, derivees: ['S en m² : S = frac(valeur en cm²|10 000)', 'rendement en nombre décimal : η = frac(valeur en %|100)', 'Plum = frac(Φ|4π d²) × S ; Pél = η × Plum'], texte: [...debut, 'Quelle puissance électrique le panneau fournit-il ?'], utiles: ['phi', 'd', 'S', 'eta'],
        raisons: { L: 'La longueur du banc ne sert pas dans ce calcul.', T: 'La température de la salle ne sert pas dans ce calcul.' },
        cherche: { bonne: 'La puissance électrique fournie par le panneau (en W)', faux: ['La puissance lumineuse reçue par le panneau (en W)', 'La puissance perdue par le panneau (en W)', 'L’éclairement au niveau du panneau (en W/m²)'] },
        manque: null, solution: { txt: 'Pél = frac(η × Φ|4π d²) × S, avec S en m² et η en nombre décimal', val: p.eta / 100 * p.phi / (4 * Math.PI * p.d ** 2) * p.S / 1e4, u: 'W' } };
    }),
  },
];
