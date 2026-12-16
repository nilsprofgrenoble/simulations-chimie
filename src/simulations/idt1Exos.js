// Exercices ANA, VAL et S'APP de la simulation 413 « Identifier une espèce : tests d'ions, témoins, température d'ébullition et masse volumique » (première STL, SPCL). Préfixe : idt1-.
// Capacités visées (jamais affichées) : utiliser une banque de données pour exploiter une analyse qualitative d'ions ; détecter un ion, choisir un témoin ; évaluer une température de changement d'état et une masse volumique.
// Situations propres au site : aucune situation, espèce d'activité ni valeur de la séquence 4 du Moodle « CDD 1ère » de Montpellier (liste interdite : claude/suivi_voieB_1STL.md).
export const IDT1_DOM = 'Identifier une espèce : tests, témoins, propriétés physiques';
const DOM = IDT1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const IDT1_ANA = [
  { id: 'idt1-ana-soude', domaine: DOM, titre: 'Trois couleurs avec la soude',
    enonce: 'On ajoute quelques gouttes de soude à une solution inconnue : il se forme un précipité vert. Banque de données : Cu²⁺ donne un précipité bleu, Fe²⁺ vert, Fe³⁺ rouille.', q: 'Quel ion la solution contient-elle ?', options: [
      F('l’ion cuivre(II)', 'Il donnerait un précipité bleu.'),
      V('l’ion fer(II)', 'Précipité vert avec la soude.'),
      F('l’ion fer(III)', 'Il donnerait un précipité rouille.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('la soude ne réagit qu’avec les ions fer, jamais avec le cuivre', 'Elle réagit aussi avec les ions cuivre(II).'),
      V('la couleur du précipité, comparée à la banque', 'Chaque ion donne une couleur caractéristique.'),
      F('la couleur de la soude ajoutée', 'La soude est incolore.'),
    ] } },
  { id: 'idt1-ana-temoin', domaine: DOM, titre: 'Un précipité dans le témoin',
    enonce: 'On teste une eau avec le nitrate d’argent : précipité blanc. Dans le tube témoin d’eau distillée, avec le même réactif et la même pipette, il se forme aussi un léger précipité blanc.', q: 'Que conclure ?', options: [
      F('l’eau contient des ions chlorure, c’est certain', 'Le témoin négatif montre un problème : le test n’est pas fiable.'),
      F('l’eau distillée du laboratoire contient beaucoup d’ions chlorure', 'L’eau distillée ne doit pas en contenir.'),
      V('le test n’est pas concluant : verrerie ou réactif à vérifier', 'Un témoin négatif ne doit rien donner.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('le témoin négatif devait rester limpide', 'Sinon, le précipité peut venir de la verrerie ou du réactif.'),
      F('le nitrate d’argent réagit toujours avec l’eau', 'Il ne réagit pas avec l’eau pure.'),
      F('un témoin négatif doit toujours donner un précipité', 'C’est le rôle du témoin positif.'),
    ] } },
  { id: 'idt1-ana-palier', domaine: DOM, titre: 'Un palier qui n’en est pas un',
    enonce: 'On chauffe un liquide : la température monte, puis continue de monter lentement pendant l’ébullition, de 76 à 84 °C.', q: 'Que peut-on en déduire ?', options: [
      F('c’est une espèce pure de θéb 80 °C', 'Une espèce pure bout à température constante.'),
      V('c’est probablement un mélange', 'La température d’un mélange varie pendant l’ébullition.'),
      F('le thermomètre est forcément faux', 'Un thermomètre faux donnerait quand même un palier.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('un liquide pur n’a pas de température d’ébullition', 'Il en a une, constante sous pression donnée.'),
      F('la température monte toujours pendant une ébullition', 'Pas pour une espèce pure : il y a un palier.'),
      V('une espèce pure bout à température constante', 'L’absence de palier signale un mélange.'),
    ] } },
  { id: 'idt1-ana-rho', domaine: DOM, titre: 'Flotte ou coule ?',
    enonce: 'On verse avec précaution du cyclohexane (ρ = 0,78 g/mL, non miscible à l’eau) dans un tube contenant de l’eau (ρ = 1,00 g/mL).', q: 'Où se place le cyclohexane ?', options: [
      V('au-dessus de l’eau', 'Le liquide le moins dense surnage.'),
      F('au fond du tube', 'Seul un liquide plus dense que l’eau coule.'),
      F('il se mélange à l’eau', 'Il n’est pas miscible à l’eau.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('sa température d’ébullition est plus basse', 'La position dépend de la masse volumique.'),
      V('sa masse volumique est plus petite que celle de l’eau', '0,78 g/mL contre 1,00 g/mL.'),
      F('il est plus visqueux que l’eau, donc il remonte lentement', 'La viscosité ne fixe pas la position des phases.'),
    ] } },
];

export const IDT1_VAL = [
  P({ id: 'idt1-val-absence', domaine: DOM, niveau: 1, titre: 'Pas de précipité, pas d’ion ?', plausible: false,
    enonce: 'Après un test au chlorure de baryum sans précipité, un élève écrit : « cette eau ne contient aucun ion sulfate ».',
    reperes: [['Test au chlorure de baryum', 'précipité blanc si SO₄²⁻'], ['Limite de détection', 'concentration en dessous de laquelle rien n’est visible']],
    estimation: { q: 'Que montre exactement l’absence de précipité ?', aide: 'Un précipité très peu abondant peut être invisible.', conclusion: 'La concentration en ions sulfate est inférieure à la limite de détection, pas forcément nulle.', options: [
      F('qu’il n’y a aucun ion sulfate', 'Il peut y en avoir trop peu pour être vu.'),
      V('que leur concentration est sous la limite de détection', 'C’est tout ce que le test permet de dire.'),
      F('que le réactif est périmé et ne réagit plus avec les ions', 'Un témoin positif permettrait de le vérifier.'),
    ] },
    ver: 'Un test qualitatif ne prouve pas une absence totale : on conclut seulement que la concentration en ions sulfate est inférieure à la limite de détection du test.',
    q2: 'Que fallait-il écrire ?',
    options: [
      F('« l’eau contient des ions sulfate en faible quantité »', 'Rien ne permet de l’affirmer non plus.'),
      V('« ions sulfate non détectés par ce test »', 'C’est la conclusion qui respecte la limite de détection.'),
      F('« le test est faux »', 'Un témoin positif permettrait de vérifier le test.'),
    ] }),
  P({ id: 'idt1-val-rho', domaine: DOM, niveau: 1, titre: 'Une masse volumique trop grande', plausible: false,
    enonce: 'Un élève pèse une fiole jaugée de 25,0 mL : vide 21,30 g, pleine d’éthanol 41,04 g. Il annonce ρ = 1,64 g/mL.',
    reperes: [['Masse volumique de l’éthanol (table)', '0,789 g/mL'], ['Masse volumique', 'ρ = frac(m|V)']],
    estimation: { q: 'Quelle est la masse d’éthanol ?', aide: 'Fiole pleine moins fiole vide.', conclusion: 'm = 19,74 g, donc ρ = frac(19,74|25,0) ≈ 0,790 g/mL.', options: [
      F('41,04 g', 'C’est la masse de la fiole pleine.'),
      V('19,74 g', '41,04 − 21,30.'),
      F('21,30 g', 'C’est la masse de la fiole vide.'),
    ] },
    ver: 'ρ = frac(41,04|25,0) ≈ 1,64 g/mL utilise la masse de la fiole pleine : il faut retirer la fiole vide. On trouve 0,790 g/mL, compatible avec l’éthanol.',
    q2: 'Quelle erreur a été commise ?',
    options: [
      V('il n’a pas retiré la masse de la fiole vide', 'La masse du liquide est la différence des deux pesées.'),
      F('il a divisé par le mauvais volume', 'Le volume, 25,0 mL, est le bon.'),
      F('l’éthanol est plus dense que l’eau', 'Sa masse volumique, 0,789 g/mL, est plus petite.'),
    ] }),
  P({ id: 'idt1-val-teb', domaine: DOM, niveau: 2, titre: 'Une eau qui bout à 92 °C', plausible: true,
    enonce: 'Dans un refuge de montagne, à 2400 m d’altitude, un élève mesure la température d’ébullition de l’eau distillée : 92 °C.',
    reperes: [['θéb de l’eau sous 1 bar', '100 °C'], ['Pression à 2400 m', 'environ 0,75 bar']],
    estimation: { q: 'Comment varie θéb quand la pression baisse ?', aide: 'Pensez à la cuisson des pâtes en altitude.', conclusion: 'La température d’ébullition diminue quand la pression diminue.', options: [
      F('elle augmente', 'C’est l’inverse : une cocotte-minute, sous pression, bout au-dessus de 100 °C.'),
      V('elle diminue', 'L’eau bout vers 92 °C à cette altitude.'),
      F('elle ne dépend pas de la pression', 'Une table donne θéb sous une pression précise.'),
    ] },
    ver: 'La température d’ébullition dépend de la pression : sous 0,75 bar environ, l’eau bout vers 92 °C. La mesure est plausible.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      F('l’eau distillée bout toujours à 100 °C', 'Seulement sous 1 bar.'),
      F('le thermomètre se dérègle en altitude, à cause du froid', 'Rien ne l’indique.'),
      V('θéb dépend de la pression, plus faible en altitude', 'Une table indique toujours la pression.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const f2 = (v, d) => v.toFixed(d).replace('.', ',');
export const IDT1_SAPP = [
  // masse volumique d'un solvant récupéré
  {
    id: 'idt1-sapp-solvant', domaine: DOM, titre: 'Un solvant de nettoyage récupéré', noms: ['Masse du liquide', 'Masse volumique du liquide'],
    gen: () => { const m0 = tire([18.42, 20.15, 22.67]), [rho, teb] = tire([[0.784, 56], [0.792, 65], [0.805, 80]]), V = tire([10.0, 25.0]); const m = rho * V; return { m0, m1: Math.round((m0 + m) * 100) / 100, V, rho, teb }; },
    build: epure((p, k) => {
      const m = p.m1 - p.m0;
      const tokens = {
        m0: tok(`${f2(p.m0, 2)} g`, 'Masse de la fiole vide', p.m0, 'g'), m1: tok(`${f2(p.m1, 2)} g`, 'Masse de la fiole pleine', p.m1, 'g'),
        V: tok(`${f2(p.V, 1)} mL`, 'Volume de la fiole jaugée', p.V, 'mL'), T: tok('20 °C', 'Température du laboratoire', 20, '°C'), teb: tok(`environ ${p.teb} °C`, 'Température d’ébullition estimée', p.teb, '°C'),
      };
      const raisons = { T: 'La température indique seulement les conditions de la mesure.', teb: 'La température d’ébullition est une autre propriété : elle ne sert pas à ce calcul.' };
      const debut = ['Un atelier récupère un solvant de nettoyage dont l’étiquette est illisible ; il bout à ', T('teb'), '. Au laboratoire, à ', T('T'), ', une fiole jaugée de ', T('V'), ' pèse ', T('m0'), ' vide et sèche, et ', T('m1'), ' remplie de solvant jusqu’au trait de jauge. '];
      return k === 0
        ? { tokens, derivees: ['m = m₂ − m₁ (m₁ : fiole vide, m₂ : fiole pleine)'], texte: [...debut, 'Quelle est la masse du solvant contenu dans la fiole ?'], utiles: ['m0', 'm1'], raisons: { ...raisons, V: 'Le volume ne sert pas à calculer la masse du solvant.' },
          cherche: { bonne: 'La masse du solvant (g)', faux: ['La masse volumique', 'La masse de la fiole pleine', 'Le volume de la fiole'] }, manque: null, solution: { txt: 'm = m₂ − m₁', val: m, u: 'g' } }
        : { tokens, derivees: ['m₁ : fiole vide, m₂ : fiole pleine, ρ = frac(m₂ − m₁|V)'], texte: [...debut, 'Quelle est la masse volumique du solvant ?'], utiles: ['m0', 'm1', 'V'], raisons,
          cherche: { bonne: 'La masse volumique (g/mL)', faux: ['La masse du solvant', 'La température d’ébullition', 'Le volume'] }, manque: null, solution: { txt: 'ρ = frac(m₂ − m₁|V)', val: m / p.V, u: 'g/mL' } };
    }),
  },
  // température d'ébullition lue et écart à la table
  {
    id: 'idt1-sapp-ebullition', domaine: DOM, titre: 'Un palier d’ébullition', noms: ['Écart à la valeur de la table', 'Écart relatif en pourcentage'],
    gen: () => { const L = tire([['méthanol', 65], ['propanone', 56], ['cyclohexane', 81]]), d = tire([-1.5, -1, 1, 2]); return { nom: L[0], teb: L[1], lu: L[1] + d }; },
    build: epure((p, k) => {
      const tokens = {
        lu: tok(`${f2(p.lu, 1)} °C`, 'Température du palier lue', p.lu, '°C'), teb: tok(`${p.teb} °C`, 'Température d’ébullition de la table', p.teb, '°C'),
        t: tok('7 min', 'Durée du palier', 7, 'min'), V: tok('50 mL', 'Volume de liquide chauffé', 50, 'mL'), P: tok('1 bar', 'Pression', 1, 'bar'),
      };
      const raisons = { t: 'La durée du palier dépend de la quantité chauffée, pas de l’espèce.', V: 'Le volume chauffé ne change pas la température du palier.', P: 'La pression précise les conditions : elle est la même que dans la table.' };
      const debut = ['On chauffe ', T('V'), ' de ', p.nom, ' sous ', T('P'), '. La température reste à ', T('lu'), ' pendant ', T('t'), '. La table indique ', T('teb'), '. '];
      return k === 0
        ? { tokens, derivees: ['θ : valeur lue, θ₀ : valeur de la table, δ = |θ − θ₀|'], texte: [...debut, 'Quel est l’écart entre la valeur lue et la valeur de la table ?'], utiles: ['lu', 'teb'], raisons,
          cherche: { bonne: 'L’écart (en °C)', faux: ['La durée du palier', 'La température de la table', 'Le volume chauffé'] }, manque: null, solution: { txt: 'θ : valeur lue, θ₀ : valeur de la table, δ = |θ − θ₀|', val: Math.abs(p.lu - p.teb), u: '°C' } }
        : { tokens, derivees: ['θ : valeur lue, θ₀ : valeur de la table, δ = |θ − θ₀|', 'δ = |θ − θ₀| ; écart relatif = frac(δ|θ₀) × 100'], texte: [...debut, 'Quel est l’écart relatif, en pourcentage, à la valeur de la table ?'], utiles: ['lu', 'teb'], raisons,
          cherche: { bonne: 'L’écart relatif (%)', faux: ['L’écart en °C', 'La durée du palier', 'La pression'] }, manque: null, solution: { txt: 'δ = |θ − θ₀| ; écart relatif = frac(δ|θ₀) × 100', val: Math.abs(p.lu - p.teb) / p.teb * 100, u: '%' } };
    }),
  },
];
