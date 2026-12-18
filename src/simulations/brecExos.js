// Exercices ANA, VAL et S'APP de la simulation 447 « Recristallisation : choisir le solvant et purifier » (BTS Métiers de la chimie, Synthèse).
// Préfixe : brec-. Le REA est la famille « brec-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, texte exact) :
//   [SOL] « Recenser les données physicochimiques d’un solvant afin de choisir celui qui est le mieux adapté à : […] - la purification d’une espèce chimique ; »
//   [PRE] « Choisir des conditions expérimentales pour isoler une espèce chimique par précipitation. »
//   [ENV] « Adapter la nature et la quantité d’un solvant pour minimiser les impacts environnementaux. »
//   [REC] « En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole : […] - de recristallisation ; »
//   [IND] « Adapter un protocole de purification d’un solide pour proposer une opération de cristallisation à l’échelle industrielle. » (notion « Cristallisation : contrôle du refroidissement et de l’agitation »)
//   [PUR] « Choisir et mettre en œuvre une ou plusieurs technique(s) d’analyse pour : […] - contrôler la pureté du produit synthétisé. »
// Valeurs : acide benzoïque (solubilités tabulées, fusion 122 °C, voir brecModele.js) ; produit P et amine : situations FICTIVES.
import { presenter } from './presenter.js';
import { sol, vMin } from './brecModele.js';

const DOM = 'Recristallisation : choisir le solvant et purifier';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';
const nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

// ───────────────────────────── ANA ─────────────────────────────
export const BREC_ANA = [
  // [SOL] Erreur visée : choisir le solvant qui dissout le mieux.
  { id: 'brec-ana-solvant', domaine: DOM, titre: 'Trois solvants pour un même solide',
    ...presenter({ contexte: 'Un solide P (valeurs fictives) doit être recristallisé. Solubilités de P : dans l’eau, 0,5 g/L à 20 °C et 30 g/L à 100 °C ; dans l’éthanol, 150 g/L à 20 °C et 400 g/L à 78 °C ; dans le cyclohexane, 0,1 g/L à 20 °C et 0,8 g/L à 80 °C.' }),
    q: 'Quel solvant choisir ?', options: [
      F('L’éthanol, qui dissout le mieux le solide', 'Il dissout aussi beaucoup P à froid : une grande partie resterait dissoute.'),
      V('L’eau', 'Peu soluble à froid, assez soluble à chaud : P recristallise presque entièrement en refroidissant.'),
      F('Le cyclohexane, où P est très peu soluble', 'Même à chaud, il faudrait plus d’un litre de cyclohexane par gramme de P.'),
    ],
    justification: { q: 'Quel critère utiliser ?', options: [
      V('Un grand écart de solubilité entre chaud et froid', 'On dissout à chaud dans peu de solvant et on récupère le solide à froid.'),
      F('La solubilité la plus grande possible à froid', 'On perdrait le produit dans l’eau mère.'),
      F('La température d’ébullition la plus basse possible', 'Elle compte pour la sécurité et le séchage, mais pas en premier.'),
    ] } },

  // [PRE] Erreur visée : acidifier pour faire précipiter une base.
  { id: 'brec-ana-amine', domaine: DOM, titre: 'Faire précipiter une amine',
    ...presenter({ contexte: 'Une amine R–NH₂ (situation fictive) est peu soluble dans l’eau ; sa forme acide conjuguée R–NH₃⁺ (pKA = 9,3) y est très soluble. Après la synthèse, l’amine est en solution aqueuse acide, sous forme R–NH₃⁺.' }),
    q: 'Comment l’isoler par précipitation ?', options: [
      F('Acidifier jusqu’à pH 1 avec de l’acide chlorhydrique', 'R–NH₃⁺ reste majoritaire et dissous.'),
      F('Amener le pH exactement à 9,3, la valeur du pKA', 'À pH = pKA, la moitié reste sous forme R–NH₃⁺, dissoute.'),
      V('Monter à pH 12 (soude), puis refroidir', 'À pH > pKA + 2, R–NH₂ prédomine et précipite ; le froid diminue sa solubilité.'),
      F('Chauffer à reflux sans changer le pH', 'Chauffer augmente la solubilité et ne change pas la forme prédominante.'),
    ],
    justification: { q: 'Quelle forme faut-il faire prédominer ?', options: [
      V('La forme la moins soluble, ici R–NH₂', 'Elle prédomine quand pH > pKA.'),
      F('La forme chargée R–NH₃⁺ de l’amine', 'C’est elle qui est très soluble.'),
      F('Les deux formes à égalité, à pH = pKA', 'La moitié resterait dissoute.'),
    ] } },

  // [ENV] Erreur visée : « beaucoup de solvant, c’est plus sûr ».
  { id: 'brec-ana-volume', domaine: DOM, titre: 'Trois fois plus d’eau',
    ...presenter({ contexte: 'Pour recristalliser 4,5 g d’acide benzoïque, le volume minimal d’eau bouillante est d’environ 80 mL. Un élève utilise 240 mL « pour être sûr que tout se dissolve », puis refroidit à 0 °C (solubilité 1,7 g/L).' }),
    q: 'Quelles conséquences ?', options: [
      V('Moins de cristaux et plus de solvant à traiter', 'Trois fois plus d’acide reste dissous à 0 °C (0,41 g au lieu de 0,14 g), et 160 mL de solvant en plus deviennent un déchet.'),
      F('Aucune, la masse d’acide est la même', 'La masse perdue est proportionnelle au volume.'),
      F('Des cristaux plus purs et un meilleur rendement', 'Le rendement baisse.'),
      F('L’acide ne recristallise plus du tout', 'Il recristallise, mais en moindre quantité.'),
    ],
    justification: { q: 'Quelle relation justifie la réponse ?', options: [
      F('m = s × V, avec la solubilité à chaud', 'C’est à froid que la masse reste dissoute.'),
      V('masse perdue = s(à froid) × V', 'Elle est proportionnelle au volume de solvant.'),
      F('V = frac(m|s(à froid))', 'Ce serait le volume pour tout dissoudre à froid.'),
    ] } },

  // [REC] Erreur visée : sauter la filtration à chaud.
  { id: 'brec-ana-filtration', domaine: DOM, titre: 'Sans filtration à chaud',
    ...presenter({ contexte: 'Le brut contient des grains insolubles dans l’eau, même bouillante. Un élève dissout le brut à chaud puis refroidit directement, sans filtrer à chaud.' }),
    q: 'Que contiendra son produit final ?', options: [
      F('Seulement des cristaux purs d’acide benzoïque', 'Les grains insolubles restent mêlés aux cristaux.'),
      V('Les cristaux et les grains insolubles', 'Rien ne les a retirés : ils sont recueillis avec les cristaux sur le büchner.'),
      F('Seulement les grains insolubles', 'Les cristaux se forment quand même au refroidissement.'),
    ],
    justification: { q: 'Comment le voir au banc Kofler ?', options: [
      F('Le produit fond à 122 °C, nettement', 'C’est la fusion d’un produit pur.'),
      V('La fusion commence plus bas et s’étale', 'Les impuretés abaissent et élargissent la fusion.'),
      F('Le produit ne fond plus du tout sur le banc', 'L’acide benzoïque fond toujours, les grains restent solides à côté.'),
    ] } },

  // [IND] Erreur visée : refroidir brutalement une cuve industrielle.
  { id: 'brec-ana-cuve', domaine: DOM, titre: 'Une cuve refroidie trop vite',
    ...presenter({ contexte: 'Dans un cristalliseur industriel agité à double enveloppe, on a envoyé d’un coup le fluide le plus froid et agité au maximum. On obtient des cristaux très fins, la filtration est très lente et le produit est moins pur que d’habitude.' }),
    q: 'Que modifier au prochain lot ?', options: [
      F('Encore plus d’agitation pour éviter les fins', 'Une agitation trop forte brise les cristaux.'),
      F('Supprimer l’agitation', 'La température ne serait plus homogène et des croûtes se formeraient aux parois.'),
      V('Rampe lente, agitation modérée', 'Peu de germes qui grossissent : de gros cristaux, faciles à filtrer et plus purs.'),
      F('Ajouter plus de solvant', 'Cela baisse le rendement sans régler la taille des cristaux.'),
    ],
    justification: { q: 'Pourquoi les cristaux fins sont-ils moins purs ?', options: [
      V('Ils piègent plus d’eau mère impure', 'Grande surface et inclusions.'),
      F('Ils contiennent une autre espèce chimique', 'C’est la même espèce, avec de l’eau mère piégée.'),
      F('Ils fondent à plus haute température', 'Les impuretés abaissent la température de fusion.'),
    ] } },

  // [REC] Erreur visée : laver à l’eau chaude.
  { id: 'brec-ana-lavage', domaine: DOM, titre: 'Laver les cristaux',
    ...presenter({ contexte: `Après essorage sur büchner, on lave 4,3 g de cristaux d’acide benzoïque avec 10 mL d’eau. Solubilité : ${nbf(sol(0), 1)} g/L à 0 °C ; ${nbf(sol(80), 0)} g/L à 80 °C.` }),
    q: 'Quelle eau utiliser ?', options: [
      V('De l’eau glacée', '10 mL à 0 °C ne dissolvent au plus que 0,02 g d’acide, tout en chassant l’eau mère.'),
      F('De l’eau à 80 °C, qui rince mieux', 'Elle dissoudrait jusqu’à 0,26 g d’acide.'),
      F('De l’eau mère', 'Elle contient justement les impuretés à éliminer.'),
    ],
    justification: { q: 'Quel est le rôle du lavage ?', options: [
      F('Dissoudre les petits cristaux', 'On veut garder tous les cristaux.'),
      V('Chasser l’eau mère', 'Elle contient les impuretés solubles.'),
      F('Refroidir le büchner', 'Ce n’est pas son rôle.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const BREC_VAL = [
  // [REC] Rendement correct.
  P({ id: 'brec-val-ok', domaine: DOM, niveau: 1, titre: 'Un rendement de 94 %', plausible: true,
    ...presenter({ contexte: '5,0 g d’acide benzoïque sont dissous dans 90 mL d’eau bouillante, puis la solution est refroidie à 18 °C (solubilité 2,7 g/L).', suite: 'Un élève prévoit : « 0,24 g reste dissous ; on peut espérer au mieux 4,76 g de cristaux, soit un rendement de 95 %. » Il obtient 4,7 g de cristaux secs.' }),
    reperes: [['s(18 °C)', '2,7 g/L'], ['V', '90 mL']],
    estimation: { q: 'La masse restée dissoute est-elle de l’ordre de…', aide: 'm = s × V avec V en litres.', conclusion: '2,7 × 0,090 ≈ 0,24 g : la prévision est juste, et 4,7 g (94 %) est un peu sous le maximum de 95 %, comme attendu.', options: [
      V('quelques dixièmes de gramme', '2,7 × 0,090 ≈ 0,24 g.'),
      F('quelques grammes', 'Le volume est de 0,090 L seulement.'),
      F('quelques milligrammes seulement', 'C’est 100 fois trop peu.'),
    ] },
    ver: 'Masse perdue : 0,24 g ; maximum : 4,76 g (95 %). En obtenir 4,7 g, soit 94 %, est cohérent : quelques pertes de manipulation s’ajoutent.',
    q2: 'Pourquoi obtient-on un peu moins que le maximum prévu ?',
    options: [
      F('Parce que l’acide se décompose à 100 °C', 'Il ne se décompose pas à cette température.'),
      V('Des pertes : filtration, transvasements, lavage', 'Le calcul ne compte que l’acide resté dissous.'),
      F('Parce que la solubilité augmente au refroidissement', 'Elle diminue.'),
    ] }),

  // [PUR] Rendement supérieur à 100 %.
  P({ id: 'brec-val-plus100', domaine: DOM, niveau: 1, titre: 'Un rendement de 108 % ?', plausible: false,
    ...presenter({ contexte: 'On recristallise 4,50 g d’acide benzoïque. Juste après l’essorage sur büchner, on pèse les cristaux.', suite: 'Un élève pèse 4,86 g et annonce un rendement de 108 %.' }),
    reperes: [['acide de départ', '4,50 g'], ['masse pesée', '4,86 g']],
    estimation: { q: 'Peut-on récupérer plus d’acide qu’on n’en a mis ?', aide: 'La matière se conserve.', conclusion: 'Non : au mieux 4,50 g. L’excès vient d’autre chose que l’acide.', options: [
      F('Oui, si la recristallisation est très bonne', 'On ne crée pas d’acide.'),
      V('Non, 100 % au plus', 'La masse d’acide ne peut pas augmenter.'),
      F('Oui, grâce au lavage', 'Le lavage enlève de la matière, il n’en ajoute pas.'),
    ] },
    ver: 'Un rendement supérieur à 100 % est impossible : les cristaux pesés sont encore humides (eau mère, eau de lavage). Il faut les sécher jusqu’à masse constante avant de peser.',
    q2: 'Que faire ?',
    options: [
      V('Sécher puis repeser', 'L’eau retenue fausse la masse.'),
      F('Recommencer avec moins d’eau', 'Le volume d’eau n’explique pas un rendement de plus de 100 %.'),
      F('Annoncer 100 %', 'Ce serait masquer l’erreur de pesée.'),
    ] }),

  // [REC] Volume en litres pris pour des mL.
  P({ id: 'brec-val-unite', domaine: DOM, niveau: 1, titre: 'Dissoudre 4,5 g dans 0,08 mL ?', plausible: false,
    ...presenter({ contexte: 'Solubilité de l’acide benzoïque dans l’eau : 56 g/L à 100 °C. On veut dissoudre 4,5 g d’acide dans le volume minimal d’eau bouillante.', suite: 'Un élève écrit : « V = frac(4,5|56) = 0,080 mL. »' }),
    reperes: [['m', '4,5 g'], ['s(100 °C)', '56 g/L']],
    estimation: { q: '0,080 mL, c’est environ…', aide: 'Une goutte vaut environ 0,05 mL.', conclusion: 'Deux gouttes : impossible d’y dissoudre 4,5 g. Le résultat est en litres : 0,080 L = 80 mL.', options: [
      V('deux gouttes', 'Bien trop peu pour 4,5 g de solide.'),
      F('un grand bécher', 'Un bécher contient des centaines de mL.'),
      F('une éprouvette de 100 mL pleine', 'Ce serait 100 mL.'),
    ] },
    ver: 'Avec s en g/L, frac(m|s) donne un volume en litres : 0,080 L, soit 80 mL.',
    q2: 'Quelle est l’erreur ?',
    options: [
      F('Il fallait multiplier m par s', 'm × s n’est pas un volume.'),
      V('Le résultat est en L, pas en mL', 'Des grammes divisés par des grammes par litre donnent des litres.'),
      F('Il fallait prendre la solubilité à froid', 'On dissout à chaud.'),
    ] }),

  // [PUR] Fusion large annoncée « pure ».
  P({ id: 'brec-val-fusion', domaine: DOM, niveau: 2, titre: 'Un produit pur qui fond entre 112 et 118 °C ?', plausible: false,
    ...presenter({ contexte: 'L’acide benzoïque pur fond à 122 °C. Après recristallisation, un élève dépose ses cristaux secs sur le banc Kofler : ils commencent à fondre vers 112 °C et sont entièrement fondus à 118 °C.', suite: 'Il conclut : « Mon produit est pur, puisqu’il fond. »' }),
    reperes: [['fusion observée', '112 à 118 °C'], ['valeur des tables', '122 °C']],
    estimation: { q: 'Un solide pur fond…', aide: 'Comparez la netteté et la valeur.', conclusion: 'Nettement, à sa valeur des tables : une fusion large et plus basse signale des impuretés.', options: [
      V('à une température nette, celle des tables', 'Sur un intervalle de 1 à 2 °C environ.'),
      F('sur un large intervalle', 'C’est le signe d’un mélange.'),
      F('à une température plus basse que celle des tables', 'Les impuretés abaissent la fusion.'),
    ] },
    ver: 'Fondre ne prouve pas la pureté : une fusion qui commence 10 °C trop bas et s’étale sur 6 °C montre que le produit est encore impur (ou humide). Il faut sécher, puis éventuellement recristalliser à nouveau.',
    q2: 'Que proposer ?',
    options: [
      F('Annoncer le produit pur', 'Les mesures disent le contraire.'),
      F('Chauffer le banc Kofler plus fort', 'Le banc a un gradient fixe ; la mesure ne dépend pas de cela.'),
      V('Sécher, puis recristalliser', 'Puis remesurer la température de fusion.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });

export const BREC_SAPP = [
  {
    id: 'brec-sapp-donnees', domaine: DOM, titre: 'Recristallisation : choisir les données utiles', noms: ['Volume minimal d’eau bouillante', 'Masse d’acide perdue dans l’eau mère'],
    gen: () => ({ m: tire([3.0, 4.5, 6.0]), brut: tire([5.5, 6.5, 7.0]), V: tire([90, 120, 150]), Tf: tire([0, 18, 25]), fus: 122, M: 122.1, eb: 100 }),
    build: epure((p, q) => {
      const sh = sol(100), sf = sol(p.Tf);
      const tokens = {
        m: tok(`${nbf(p.m, 1)} g`, 'Masse d’acide benzoïque dans le brut', p.m, 'g'), brut: tok(`${nbf(p.brut, 1)} g`, 'Masse du brut', p.brut, 'g'),
        sh: tok(`${nbf(sh, 0)} g/L`, 'Solubilité dans l’eau à 100 °C', sh, 'g/L'), sf: tok(`${nbf(sf, sf < 10 ? 1 : 0)} g/L`, `Solubilité dans l’eau à ${p.Tf} °C`, sf, 'g/L'),
        fus: tok('122 °C', 'Température de fusion de l’acide benzoïque', 122, '°C'), M: tok('122,1 g/mol', 'Masse molaire de l’acide benzoïque', 122.1, 'g/mol'),
        V: tok(`${p.V} mL`, 'Volume d’eau utilisé', p.V / 1000, 'L'), Tf: tok(`${p.Tf} °C`, 'Température finale', p.Tf, '°C'),
      };
      if (q === 0) {
        const texte = ['Un brut de ', T('brut'), ' contient ', T('m'), ' d’acide benzoïque (masse molaire ', T('M'), ', fusion à ', T('fus'), '). Solubilité de l’acide dans l’eau : ', T('sh'), ' et ', T('sf'), '. On veut recristalliser l’acide dans l’eau. Quel volume minimal d’eau bouillante faut-il pour le dissoudre ?'];
        return { tokens, derivees: ['à chaud, tout l’acide doit être dissous : m = s × V'], texte, utiles: ['m', 'sh'],
          raisons: { brut: 'Seul l’acide benzoïque doit être dissous : les impuretés insolubles seront filtrées.', M: 'La masse molaire ne sert pas : la solubilité est en g/L.', fus: 'La température de fusion sert au contrôle de pureté, pas au volume.', sf: 'La solubilité à froid sert pour la masse perdue, pas pour dissoudre.' },
          cherche: { bonne: 'Le volume minimal d’eau bouillante (L ou mL)', faux: ['La masse de cristaux obtenue', 'Le rendement de la recristallisation', 'La température de fusion du produit'] }, manque: null,
          solution: { txt: 'V = frac(m|s(100 °C))', val: vMin(p.m, 100), u: 'mL' } };
      }
      const texte = ['On a dissous ', T('m'), ' d’acide benzoïque (fusion à ', T('fus'), ') dans ', T('V'), ' d’eau bouillante, puis refroidi la solution à ', T('Tf'), '. Solubilité de l’acide dans l’eau : ', T('sh'), ' et ', T('sf'), '. Quelle masse d’acide reste dissoute dans l’eau mère ?'];
      return { tokens, derivees: ['à froid, l’eau mère est saturée : m = s × V'], texte, utiles: ['V', 'sf'],
        raisons: { m: 'La masse d’acide de départ ne fixe pas ce qui reste dissous : c’est la solubilité à froid et le volume.', sh: 'C’est la solubilité à froid qui compte pour l’eau mère.', fus: 'La température de fusion sert au contrôle de pureté.', Tf: 'Elle est déjà prise en compte dans la solubilité donnée à cette température.' },
        cherche: { bonne: 'La masse d’acide restée dissoute (g)', faux: ['La masse de cristaux', 'Le volume minimal d’eau', 'La solubilité à 100 °C'] }, manque: null,
        solution: { txt: 'm = s(à froid) × V', val: sf * p.V / 1000, u: 'g' } };
    }),
  },
];
