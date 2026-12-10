// Exercices ANA, VAL et S'APP de la simulation 364 « Quel procédé choisir ? » (1re STL, SPCL). Préfixe : vproc-.
// Capacité visée (jamais affichée) : appliquer les principes de la chimie verte pour choisir parmi différents procédés de synthèse ou d’analyse (impacts environnemental, économique et social).
const DOM = 'Quel procédé choisir ?';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'vprocSchema' };

export const VPROC_ANA = [
  // ex-ANA vproc-ana-hierarchie (ordre de préférence à recopier), vproc-ana-analyse (même logique que vproc-ana-petit et vproc-val-spectro)
  // et ex-VAL vproc-val-toujours (affirmation vague « toujours ») supprimés.
  { id: 'vproc-ana-petit', schema: S, domaine: DOM, titre: 'Un appareil à distiller, selon le volume',
    enonce: 'Un laboratoire envisage d’acheter un appareil de distillation (300 € par an) pour réutiliser tout son solvant usagé au lieu d’acheter du solvant neuf à 2 € par kg. Son activité s’étend : sa consommation passe de 30 kg à 600 kg de solvant par an.', q: 'Que devient l’intérêt économique de l’appareil quand la consommation passe de 30 kg à 600 kg par an ?', options: [
      F('il reste non rentable : l’appareil coûte toujours plus cher que le solvant neuf', 'À 600 kg par an, l’achat de solvant neuf coûte 1 200 €, bien plus que les 300 € de l’appareil.'),
      V('il devient rentable', 'À 30 kg, l’achat évité (60 €) ne paie pas l’appareil (300 €) ; à 600 kg, il atteint 1 200 € et dépasse 300 €.'),
      F('il devient moins intéressant, car il y a plus de solvant à distiller', 'Plus de solvant à distiller, c’est plus de solvant neuf évité : l’économie augmente, alors que le prix de l’appareil ne change pas.'),
      F('il ne change pas : le prix de l’appareil ne dépend pas de la quantité', 'Le prix de l’appareil est fixe, mais l’économie réalisée, elle, dépend de la quantité de solvant réutilisée.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('le coût de l’appareil augmente avec la masse de solvant qu’il distille chaque année', 'Le texte donne un coût annuel fixe : seul l’achat évité de solvant neuf augmente avec la masse.'),
      V('l’économie d’achat croît avec la masse, alors que le coût de l’appareil est fixe', '2 € par kg réutilisé : 60 € à 30 kg, 1 200 € à 600 kg, à comparer à 300 € par an.'),
      F('seul l’effet sur l’environnement compte pour choisir, pas le coût de l’appareil', 'Le choix d’un procédé tient compte des impacts économiques autant que de l’environnement et du social.'),
    ] } },
  { id: 'vproc-ana-sale', schema: S, domaine: DOM, titre: 'Un solvant très sali',
    enonce: 'Un fût d’acétone usagée passe de 5 % à 45 % d’eau et de résidus. À ce taux, la distillation ne donne plus un solvant assez pur pour être réutilisé. Le conseil de direction donne la priorité à l’environnement.', q: 'Quelle voie retenir pour ce fût devenu très sali ?', options: [
      F('distiller quand même pour récupérer un peu de solvant', 'Le distillat ne serait pas réutilisable : la voie est impossible ici.'),
      F('incinérer sans récupérer la chaleur', 'C’est le dernier recours : on émet le CO₂ sans rien récupérer.'),
      F('diluer et jeter à l’évier', 'Un solvant organique ne va jamais à l’évier.'),
      V('brûler en récupérant la chaleur', 'C’est la meilleure voie restante : la chaleur récupérée remplace un combustible.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('plus un solvant est sali, plus il faut le distiller longtemps pour le récupérer entièrement', 'À 45 % d’eau et de résidus, la distillation ne donne plus un solvant assez pur, même en insistant.'),
      V('la réutilisation est impossible : des voies restantes, la récupération de chaleur évite le plus d’impacts', 'Brûler avec récupération de chaleur remplace un combustible ; incinérer sans récupération perd cette chaleur.'),
      F('avec 45 % d’eau, le solvant est dilué et peut donc aller à l’évier sans danger', 'Un solvant dilué reste un déchet dangereux : la dilution ne le rend pas rejetable.'),
    ] } },
];

export const VPROC_VAL = [
  P({ id: 'vproc-val-co2', schema: S, domaine: DOM, niveau: 2, titre: 'Brûler sans émettre ?', plausible: false,
    enonce: 'Un laboratoire brûle 1,0 kg d’éthanoate d’éthyle usagé (C₄H₈O₂, M = 88 g/mol) en récupérant la chaleur produite. Un élève affirme : « La récupération de chaleur supprime les émissions de CO₂ de cette combustion. »',
    reperes: [['Équation de combustion', 'C₄H₈O₂ + 5 O₂ → 4 CO₂ + 4 H₂O'], ['Masse molaire du CO₂', '44 g/mol']],
    estimation: { q: 'Quelle masse de CO₂ la combustion de 1,0 kg de ce solvant émet-elle environ ?', aide: 'n(solvant) = frac(1 000|88) ≈ 11 mol ; chaque molécule donne 4 CO₂ ; m(CO₂) = n(CO₂) × 44 g/mol.', conclusion: 'La combustion émet environ 2 kg de CO₂ par kg de solvant, que la chaleur soit récupérée ou non : l’affirmation de l’élève n’est pas plausible.', options: [
      V('environ 2 kg (11 mol de solvant, 4 CO₂ par molécule)', '11,4 mol × 4 = 45 mol de CO₂, soit environ 2,0 kg.'),
      F('aucune : si la chaleur est récupérée, il n’y a plus de combustion polluante', 'La combustion a bien lieu et son équation ne change pas : le carbone du solvant devient du CO₂.'),
      F('environ 0,5 kg', 'Cela correspond à une seule molécule de CO₂ par molécule de solvant : chaque molécule contient 4 atomes de carbone, donc donne 4 CO₂.'),
    ] },
    ver: 'Le carbone du solvant devient du CO₂, que la chaleur soit récupérée ou non (environ 2 kg de CO₂ par kg de solvant). La récupération évite seulement le CO₂ du gaz qu’on aurait brûlé à la place : le bilan diminue, il ne s’annule pas.',
    q2: 'Quelle est l’erreur de l’élève, et que permet vraiment la récupération de chaleur ?',
    options: [
      V('il croit que récupérer la chaleur supprime le CO₂ ; elle évite le CO₂ du gaz remplacé', 'Le bilan baisse sans s’annuler : le CO₂ du solvant est émis dans tous les cas.'),
      F('il croit que le solvant brûlé reste réutilisable ; la chaleur ne sert à rien', 'Un solvant brûlé est détruit, et la chaleur récupérée sert à remplacer un combustible.'),
      F('il oublie que la combustion produit aussi de l’eau, et c’est elle qu’il faut récupérer', 'L’eau formée n’est pas un polluant : le sujet porte sur le CO₂.'),
    ] }),
  P({ id: 'vproc-val-spectro', schema: S, domaine: DOM, niveau: 2, titre: '100 dosages par semaine', plausible: true,
    enonce: 'Pour 100 dosages par semaine sur une année scolaire, un technicien affirme : « La spectrophotométrie sera moins chère et produira moins de déchets que le titrage, malgré l’appareil à 400 € par an. » Réactifs : 0,40 € par dosage (titrage) contre 0,10 € ; déchets : 50 mL contre 5 mL par dosage.',
    reperes: [['Une année scolaire', 'environ 36 semaines de cours']],
    estimation: { q: 'Sur une année scolaire, quelle économie de réactifs la spectrophotométrie apporte-t-elle, à comparer aux 400 € de l’appareil ?', aide: 'Nombre de dosages de l’année = 100 × nombre de semaines. Économie par dosage : 0,40 € − 0,10 €.', conclusion: 'L’économie de réactifs (environ 1 080 €) dépasse le coût de l’appareil (400 €), et les déchets sont dix fois moins nombreux par dosage : l’affirmation est plausible.', options: [
      V('environ 1 000 €, plus que les 400 € de l’appareil', '100 × 36 = 3 600 dosages ; 3 600 × (0,40 − 0,10) = 1 080 € d’économie de réactifs.'),
      F('environ 100 €, moins que les 400 € de l’appareil', 'Ce serait 10 fois trop peu : 3 600 dosages × 0,30 € font environ 1 000 €, pas 100 €.'),
      F('environ 36 €, très peu par rapport à l’appareil', 'Il s’agit de 3 600 dosages et non de 36 : l’économie est de l’ordre de 1 000 €.'),
    ] },
    ver: 'L’économie de réactifs, environ 1 080 € par an, dépasse le prix de l’appareil ; la spectrophotométrie produit aussi dix fois moins de déchets par dosage. L’affirmation est plausible.',
    q2: 'Pourquoi l’appareil devient-il rentable ici ?',
    options: [
      V('son prix est fixe et réparti sur beaucoup de dosages', 'L’économie par dosage s’accumule : 0,30 € × 3 600 dosages.'),
      F('le spectrophotomètre devient gratuit au-delà de 50 dosages par semaine', 'Son prix ne change pas : c’est l’économie cumulée qui le rembourse.'),
      F('le titrage devient plus cher par dosage quand on en fait beaucoup', 'Son coût par dosage reste le même, 0,40 € : c’est le nombre de dosages qui fait la différence.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
// Ne garde que les données (et les raisons) qui figurent dans le texte de l'étape : pas de raison orpheline.
const epure = f => (p, q) => { const b = f(p, q); const dans = k => b.texte.some(t => t && t.t === k); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => dans(k))), raisons: Object.fromEntries(Object.entries(b.raisons || {}).filter(([k]) => dans(k))) }; };
const vf = v => String(v).replace('.', ',');
export const VPROC_SAPP = [
  { id: 'vproc-sapp-solvant', schema: () => S, domaine: DOM, titre: 'Régénérer un solvant usagé', noms: ['Masse de solvant récupérée par an', 'Masse de solvant neuf à acheter par an'],
    gen: () => ({ m: tire([100, 150, 200, 300, 400]), r: tire([60, 70, 80, 90]), p: tire([2, 3, 4]), t: tire([4, 6, 8]) }),
    build: epure((p, q) => {
      const R = p.m * p.r / 100;
      const tokens = { m: tok(`${p.m} kg`, 'Masse de solvant utilisé, puis usagé, par an', p.m, 'kg'), r: tok(`${p.r} %`, 'Part de la masse usagée récupérée par distillation', p.r, '%'), p: tok(`${p.p} € par kg`, 'Prix du solvant neuf', p.p, '€/kg'), t: tok(`${p.t} h`, 'Durée d’une distillation', p.t, 'h') };
      const intro = ['Un laboratoire utilise ', T('m'), ' de solvant par an et le régénère par distillation (une opération dure ', T('t'), ') : ', T('r'), ' de la masse usagée est récupérée. Le solvant neuf coûte ', T('p'), '. Chaque année, il achète du solvant neuf pour compenser ce qui n’est pas récupéré. '];
      const rais = { t: 'La durée d’une distillation n’intervient pas dans les masses.', p: 'Le prix n’intervient pas dans une masse.' };
      return q === 0
        ? { tokens, derivees: ['masse récupérée = masse usagée × frac(part récupérée|100)'], texte: [...intro, 'Quelle masse de solvant récupère-t-il par an ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse de solvant récupérée par an (en kg)', faux: ['La masse de solvant neuf à acheter (en kg)', 'Le coût du solvant neuf (en €)', 'La durée totale de distillation (en h)'] }, manque: null, solution: { txt: `m × ${vf(p.r / 100)}`, val: R, u: 'kg' } }
        : { tokens, derivees: ['masse à acheter = masse utilisée − masse récupérée'], texte: [...intro, 'Quelle masse de solvant neuf doit-il acheter par an ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse de solvant neuf à acheter par an (en kg)', faux: ['La masse de solvant récupérée (en kg)', 'Le coût du solvant neuf (en €)', 'La masse de solvant usagé (en kg)'] }, manque: null, solution: { txt: `m − m × ${vf(p.r / 100)}`, val: p.m - R, u: 'kg' } };
    }) },
  { id: 'vproc-sapp-analyse', schema: () => S, domaine: DOM, titre: 'Les déchets d’un titrage', noms: ['Volume de déchets du titrage par semaine', 'Coût des réactifs du titrage par semaine'],
    gen: () => ({ N: tire([10, 20, 30, 40]), v: tire([40, 50, 60]), c: tire([0.3, 0.4, 0.5]), t: tire([8, 10, 12]) }),
    build: epure((p, q) => {
      const tokens = { N: tok(`${p.N} échantillons`, 'Nombre d’échantillons par semaine', p.N, ''), v: tok(`${p.v} mL`, 'Volume de déchets par titrage', p.v, 'mL'), c: tok(`${vf(p.c)} €`, 'Coût des réactifs par titrage', p.c, '€'), t: tok(`${p.t} min`, 'Durée d’un titrage', p.t, 'min') };
      const intro = ['Un laboratoire dose ', T('N'), ' par semaine par titrage colorimétrique. Chaque titrage dure ', T('t'), ', produit ', T('v'), ' de déchets aqueux et consomme ', T('c'), ' de réactifs. '];
      const rais = { t: 'La durée d’un titrage n’intervient pas ici.' };
      return q === 0
        ? { tokens, derivees: ['volume de déchets = nombre de titrages × volume par titrage'], texte: [...intro, 'Quel volume de déchets produit-il par semaine ?'], utiles: ['N', 'v'], raisons: { ...rais, c: 'Le coût des réactifs n’intervient pas dans le volume de déchets.' },
          cherche: { bonne: 'Le volume de déchets par semaine (en mL)', faux: ['Le coût des réactifs par semaine (en €)', 'La durée totale des titrages (en min)', 'Le volume d’un seul titrage (en mL)'] }, manque: null, solution: { txt: 'N × v', val: p.N * p.v, u: 'mL' } }
        : { tokens, derivees: ['coût des réactifs = nombre de titrages × coût par titrage'], texte: [...intro, 'Quel est le coût des réactifs par semaine ?'], utiles: ['N', 'c'], raisons: { ...rais, v: 'Le volume de déchets n’intervient pas dans le coût des réactifs.' },
          cherche: { bonne: 'Le coût des réactifs par semaine (en €)', faux: ['Le volume de déchets par semaine (en mL)', 'La durée totale des titrages (en min)', 'Le coût d’un seul titrage (en €)'] }, manque: null, solution: { txt: 'N × c', val: p.N * p.c, u: '€' } };
    }) },
];
