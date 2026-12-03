// Exercices ANA, VAL et S'APP de la simulation 364 « Quel procédé choisir ? » (1re STL, SPCL). Préfixe : vproc-.
// Capacité visée (jamais affichée) : appliquer les principes de la chimie verte pour choisir parmi différents procédés de synthèse ou d’analyse (impacts environnemental, économique et social).
const DOM = 'Quel procédé choisir ?';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const S = { type: 'vprocSchema' };

export const VPROC_ANA = [
  { id: 'vproc-ana-hierarchie', schema: S, domaine: DOM, titre: 'Un ordre de préférence',
    enonce: 'Un laboratoire produit chaque année un fût d’éthanol usagé, peu sali. Trois voies sont possibles : le distiller pour le réutiliser, le brûler dans un incinérateur qui récupère la chaleur, ou le faire incinérer sans récupération.', q: 'Pour l’environnement, dans quel ordre les préférer ?', options: [
      F('incinérer, puis brûler avec récupération, puis distiller', 'C’est l’ordre inverse : l’incinération sans récupération est le dernier recours.'),
      V('distiller, puis brûler avec récupération, puis incinérer', 'Réutiliser évite un déchet et la fabrication de solvant neuf ; récupérer la chaleur remplace un combustible ; incinérer sans rien récupérer vient en dernier.'),
      F('brûler avec récupération, puis distiller, puis incinérer', 'La distillation garde le solvant : elle passe avant sa combustion, même valorisée.'),
      F('les trois voies se valent, puisque le solvant usagé disparaît à chaque fois', 'En distillant, le solvant ne disparaît pas : on le réutilise.'),
    ] },
  { id: 'vproc-ana-petit', schema: S, domaine: DOM, titre: 'Un petit volume de solvant',
    enonce: 'Un laboratoire salit seulement 30 kg de solvant par an. Un appareil de distillation lui coûterait 300 € par an ; le solvant neuf coûte 2 € par kg ; la valorisation énergétique coûte 0,30 € par kg.', q: 'Que peut-on prévoir ?', options: [
      F('la distillation sur place sera la voie la moins chère', 'Avec 30 kg par an, l’économie d’achat (moins de 60 €) ne paie pas 300 € d’appareil.'),
      F('la distillation sera la plus chère et la plus émettrice de CO₂', 'Elle reste la moins émettrice : elle évite de fabriquer du solvant neuf et de brûler l’ancien.'),
      V('la distillation sera la plus chère mais la moins émettrice', 'Le coût fixe de l’appareil pèse sur un petit volume ; l’avantage environnemental, lui, demeure.'),
      F('le volume annuel de solvant ne change rien au choix de la voie', 'Le volume change le poids du coût fixe de l’appareil.'),
    ] },
  { id: 'vproc-ana-sale', schema: S, domaine: DOM, titre: 'Un solvant très sali',
    enonce: 'Un fût d’acétone usagée contient 45 % d’eau et de résidus. À ce taux, la distillation ne donne plus un solvant assez pur pour être réutilisé. Le conseil de direction donne la priorité à l’environnement.', q: 'Quelle voie retenir ?', options: [
      F('distiller quand même pour récupérer un peu de solvant', 'Le distillat ne serait pas réutilisable : la voie est impossible ici.'),
      F('incinérer sans récupérer la chaleur', 'C’est le dernier recours : on émet le CO₂ sans rien récupérer.'),
      F('diluer et jeter à l’évier', 'Un solvant organique ne va jamais à l’évier.'),
      V('brûler en récupérant la chaleur', 'C’est la meilleure voie restante : la chaleur récupérée remplace un combustible.'),
    ] },
  { id: 'vproc-ana-analyse', schema: S, domaine: DOM, titre: 'Beaucoup d’échantillons à doser',
    enonce: 'Un laboratoire de contrôle passe de 5 à 80 dosages par semaine. Le titrage colorimétrique consomme 20 mL de réactif et produit 50 mL de déchets par échantillon. La spectrophotométrie en consomme 4 mL et produit 5 mL par échantillon, mais l’appareil coûte 400 € par an.', q: 'Que devient le choix de la méthode ?', options: [
      V('la spectrophotométrie devient avantageuse', 'Plus il y a d’échantillons, plus l’économie de réactif et de déchets l’emporte sur le prix de l’appareil (principes 1 et 5).'),
      F('le titrage reste meilleur, car il ne demande pas d’appareil', 'Le prix de l’appareil est fixe ; le coût et les déchets du titrage augmentent avec chaque échantillon.'),
      F('les deux méthodes produisent autant de déchets', 'Le titrage produit dix fois plus de déchets par échantillon.'),
      F('le nombre d’échantillons ne change rien', 'Il change la part du coût fixe de l’appareil dans le coût par échantillon.'),
    ] },
];

export const VPROC_VAL = [
  P({ id: 'vproc-val-co2', schema: S, domaine: DOM, niveau: 2, titre: 'Brûler sans émettre ?', plausible: false,
    enonce: 'Un élève affirme : « Si on récupère la chaleur en brûlant le solvant usagé, la combustion n’émet plus de CO₂. »',
    reperes: [['Combustion de C₄H₈O₂', '4 CO₂ formés par molécule brûlée'], ['Chaleur récupérée', 'remplace du gaz naturel'], ['Bilan', 'le CO₂ du solvant est émis dans tous les cas']],
    ver: 'Le carbone du solvant devient du CO₂, que la chaleur soit récupérée ou non. La récupération évite seulement le CO₂ du gaz qu’on aurait brûlé à la place : le bilan diminue, il ne s’annule pas.',
    q2: 'Que permet vraiment la récupération de chaleur ?',
    options: [
      V('éviter le CO₂ du gaz remplacé', 'Le bilan baisse sans s’annuler.'),
      F('supprimer le CO₂ produit par le solvant', 'Le carbone du solvant est toujours transformé en CO₂.'),
      F('rendre le solvant réutilisable', 'Un solvant brûlé est détruit.'),
    ] }),
  P({ id: 'vproc-val-toujours', schema: S, domaine: DOM, niveau: 2, titre: 'Toujours régénérer ?', plausible: false,
    enonce: 'Une élève affirme : « La régénération d’un solvant par distillation est toujours le meilleur choix, quelles que soient les conditions. »',
    reperes: [['Petit volume', 'l’appareil coûte plus que l’économie d’achat'], ['Solvant très sali', 'distillat pas assez pur'], ['Solvant inflammable', 'distillation sur place : risque d’incendie']],
    ver: 'La régénération est souvent la meilleure pour l’environnement, mais elle peut être impossible (solvant trop sali), plus chère (petit volume) ou plus risquée (distillation d’un inflammable sur place). Le choix dépend des conditions et de la priorité.',
    q2: 'Qu’est-ce qui peut écarter la régénération ?',
    options: [
      V('un solvant trop sali, un petit volume, la sécurité', 'Chacune de ces conditions peut changer la décision.'),
      F('rien : elle gagne toujours sur tous les impacts à la fois', 'Elle peut perdre sur le coût et sur la sécurité.'),
      F('seulement le prix du solvant neuf, rien d’autre ne compte', 'La contamination et la sécurité comptent aussi.'),
    ] }),
  P({ id: 'vproc-val-spectro', schema: S, domaine: DOM, niveau: 2, titre: '100 dosages par semaine', plausible: true,
    enonce: 'Pour 100 dosages par semaine, un technicien affirme : « La spectrophotométrie coûtera moins cher et produira moins de déchets que le titrage colorimétrique, malgré les 400 € par an de l’appareil. » Le titrage coûte 0,40 € de réactifs par dosage, la spectrophotométrie 0,10 €.',
    reperes: [['Économie de réactif', '0,30 € par dosage'], ['Par an (36 semaines)', '3 600 dosages'], ['Économie annuelle', 'environ 1 000 €, plus que 400 €']],
    ver: 'L’économie de réactif, environ 1 000 € par an, dépasse le prix de l’appareil ; la spectrophotométrie produit aussi dix fois moins de déchets par dosage. L’affirmation est plausible.',
    q2: 'Pourquoi l’appareil devient-il rentable ici ?',
    options: [
      V('son prix est fixe et réparti sur beaucoup de dosages', 'L’économie par dosage s’accumule.'),
      F('le spectrophotomètre devient gratuit au-delà de 50 dosages', 'Son prix ne change pas.'),
      F('le titrage devient plus cher par dosage quand on en fait beaucoup', 'Son coût par dosage reste le même.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const vf = v => String(v).replace('.', ',');
export const VPROC_SAPP = [
  { id: 'vproc-sapp-solvant', schema: () => S, domaine: DOM, titre: 'Régénérer un solvant usagé', noms: ['Masse de solvant récupérée par an', 'Masse de solvant neuf à acheter par an'],
    gen: () => ({ m: tire([100, 150, 200, 300, 400]), r: tire([60, 70, 80, 90]), p: tire([2, 3, 4]), t: tire([4, 6, 8]) }),
    build: epure((p, q) => {
      const R = p.m * p.r / 100;
      const tokens = { m: tok(`${p.m} kg`, 'Masse de solvant usagé (et de solvant utilisé) par an', p.m, 'kg'), r: tok(`${p.r} %`, 'Part de la masse usagée récupérée par distillation', p.r, '%'), p: tok(`${p.p} € par kg`, 'Prix du solvant neuf', p.p, '€/kg'), t: tok(`${p.t} h`, 'Durée d’une distillation', p.t, 'h') };
      const intro = ['Un laboratoire utilise et salit ', T('m'), ' de solvant par an. Il le régénère par distillation : chaque opération dure ', T('t'), ', et la distillation récupère ', T('r'), ' de la masse de solvant usagé. Le solvant neuf coûte ', T('p'), '. Chaque année, le laboratoire a besoin d’autant de solvant qu’il en salit. '];
      const rais = { t: 'La durée d’une distillation n’intervient pas dans les masses.', p: 'Le prix n’intervient pas dans une masse.' };
      return q === 0
        ? { tokens, derivees: ['masse récupérée = masse usagée × part récupérée'], texte: [...intro, 'Quelle masse de solvant récupère-t-il par an ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse de solvant récupérée par an', faux: ['La masse de solvant neuf à acheter', 'Le coût du solvant neuf', 'La durée totale de distillation'] }, manque: null, solution: { txt: `m × ${vf(p.r / 100)}`, val: R, u: 'kg' } }
        : { tokens, derivees: ['masse à acheter = masse utilisée − masse récupérée'], texte: [...intro, 'Quelle masse de solvant neuf doit-il encore acheter par an ?'], utiles: ['m', 'r'], raisons: rais,
          cherche: { bonne: 'La masse de solvant neuf à acheter par an', faux: ['La masse de solvant récupérée', 'Le coût du solvant neuf', 'La masse de solvant usagé'] }, manque: null, solution: { txt: `m − m × ${vf(p.r / 100)}`, val: p.m - R, u: 'kg' } };
    }) },
  { id: 'vproc-sapp-analyse', schema: () => S, domaine: DOM, titre: 'Les déchets d’un titrage', noms: ['Volume de déchets du titrage par semaine', 'Coût des réactifs du titrage par semaine'],
    gen: () => ({ N: tire([10, 20, 30, 40]), v: tire([40, 50, 60]), c: tire([0.3, 0.4, 0.5]), t: tire([8, 10, 12]) }),
    build: epure((p, q) => {
      const tokens = { N: tok(`${p.N} échantillons`, 'Nombre d’échantillons par semaine', p.N, ''), v: tok(`${p.v} mL`, 'Volume de déchets par titrage', p.v, 'mL'), c: tok(`${vf(p.c)} €`, 'Coût des réactifs par titrage', p.c, '€'), t: tok(`${p.t} min`, 'Durée d’un titrage', p.t, 'min') };
      const intro = ['Un laboratoire dose ', T('N'), ' par semaine par titrage colorimétrique. Chaque titrage dure ', T('t'), ', produit ', T('v'), ' de déchets aqueux et consomme ', T('c'), ' de réactifs. '];
      const rais = { t: 'La durée d’un titrage n’intervient pas ici.' };
      return q === 0
        ? { tokens, derivees: ['volume de déchets = nombre de titrages × volume par titrage'], texte: [...intro, 'Quel volume de déchets produit-il par semaine ?'], utiles: ['N', 'v'], raisons: { ...rais, c: 'Le coût des réactifs n’intervient pas dans le volume de déchets.' },
          cherche: { bonne: 'Le volume de déchets par semaine', faux: ['Le coût des réactifs par semaine', 'La durée totale des titrages', 'Le volume d’un seul titrage'] }, manque: null, solution: { txt: 'N × v', val: p.N * p.v, u: 'mL' } }
        : { tokens, derivees: ['coût des réactifs = nombre de titrages × coût par titrage'], texte: [...intro, 'Quel est le coût des réactifs par semaine ?'], utiles: ['N', 'c'], raisons: { ...rais, v: 'Le volume de déchets n’intervient pas dans le coût des réactifs.' },
          cherche: { bonne: 'Le coût des réactifs par semaine', faux: ['Le volume de déchets par semaine', 'La durée totale des titrages', 'Le coût d’un seul titrage'] }, manque: null, solution: { txt: 'N × c', val: p.N * p.c, u: '€' } };
    }) },
];
