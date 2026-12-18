// Exercices ANA, VAL et S'APP de la simulation 457 « Préparer une solution au laboratoire » (BTS Métiers de la chimie, Analyse, « Doser »).
// Préfixe : psol-. Pas de REA (règle de Nils du 18 déc. : peu de calculs ou très simples).
// Capacités visées (référentiel BTS MC, texte exact) :
//   [CHX]  « Choisir les méthodes, le matériel et les produits adéquats pour préparer une solution de caractéristiques données (solution étalon, solution de concentration donnée respectant le cahier des charges). »
//   [INEX] « Distinguer les instruments de verrerie In et Ex. »
//   [PREP] « Préparer une solution de concentration donnée par dissolution ou dilution en consignant le protocole retenu dans un cahier de laboratoire. »
//   [CONC] « Déterminer la valeur d’une concentration molaire ou massique, le pourcentage massique ou volumique d’une espèce chimique dissoute. »
//   [ALT]  « Associer un écart significatif entre concentration mesurée et concentration affichée à l’altération d’une solution ou du produit utilisé pour la préparer. » ; « Citer des solutions courantes de conservation limitée dans le temps (soude, permanganate, eau de Javel, eau oxygénée…). »
//   [TIT]  « Effectuer la programmation d'un titrateur (pH-métrie et potentiométrie). »
// Situations FICTIVES ; tolérances de classe A, HCl à 37 % (d = 1,19), M(KHP) = 204,22 g/mol réels.
import { presenter } from './presenter.js';

const DOM = 'Préparer une solution : verrerie, produits, conservation';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const PSOL_ANA = [
  // [INEX]
  { id: 'psol-ana-inex', domaine: DOM, titre: 'Délivrer 20,00 mL : fiole ou pipette ?',
    ...presenter({ contexte: 'On veut verser exactement 20,00 mL d’une solution dans un erlenmeyer. On dispose d’une fiole jaugée de 20 mL (marquée In) et d’une pipette jaugée de 20 mL (marquée Ex), toutes deux de classe A.' }),
    q: 'Quel instrument choisir ?', options: [
      F('La fiole jaugée, remplie au trait puis vidée', 'Elle contient 20 mL, mais en la vidant un film reste sur sa paroi : elle délivre moins.'),
      V('La pipette jaugée de 20 mL (Ex)', 'Elle est étalonnée pour délivrer 20 mL.'),
      F('Les deux donnent le même volume versé', 'Non : l’une contient, l’autre délivre.'),
      F('Aucune : il faut une éprouvette', 'L’éprouvette est bien moins précise.'),
    ],
    justification: { q: 'Que signifie « In » sur la fiole ?', options: [
      V('Elle contient le volume indiqué au trait', 'Pour délivrer, on utilise de la verrerie Ex.'),
      F('Elle est réservée à l’intérieur de la hotte', 'Sans rapport.'),
      F('Elle est plus précise que la verrerie Ex', 'Ce n’est pas ce que dit l’inscription.'),
    ] } },

  // [CHX] étalon primaire.
  { id: 'psol-ana-etalon', domaine: DOM, titre: 'Un étalon pour titrer un acide',
    ...presenter({ contexte: 'Pour connaître précisément la concentration d’une solution d’acide chlorhydrique, on veut la titrer par une solution étalon préparée par pesée. Au laboratoire : pastilles d’hydroxyde de sodium, ammoniaque à 28 %, carbonate de sodium anhydre (séché à l’étuve), hydrogénocarbonate de sodium humide.' }),
    q: 'Quel produit choisir pour préparer la solution étalon ?', options: [
      F('Les pastilles d’hydroxyde de sodium', 'Elles absorbent l’eau et le CO₂ de l’air : leur masse ne correspond pas à une quantité connue.'),
      F('L’ammoniaque concentrée à 28 %', 'Elle perd de l’ammoniac : son titre n’est pas sûr.'),
      F('L’hydrogénocarbonate de sodium humide', 'L’eau fausse la masse pesée.'),
      V('Le carbonate de sodium anhydre, séché', 'Pur et stable une fois séché : c’est un étalon primaire classique.'),
    ],
    justification: { q: 'Qu’est-ce qu’un étalon primaire ?', options: [
      V('Un solide pur, stable, non hygroscopique', 'Sa masse pesée donne une quantité de matière exacte.'),
      F('La solution la plus concentrée du laboratoire', 'Sans rapport.'),
      F('Une solution déjà titrée par le fournisseur', 'C’est une solution titrée, pas un étalon primaire.'),
    ] } },

  // [CHX] eau.
  { id: 'psol-ana-eau', domaine: DOM, titre: 'Une solution étalon de conductivité',
    ...presenter({ contexte: 'On prépare une solution étalon de chlorure de potassium pour étalonner un conductimètre. Un élève utilise de l’eau du robinet au lieu d’eau permutée.' }),
    q: 'Que prévoit-on pour la conductivité de sa solution ?', options: [
      F('Elle est plus faible que prévu', 'Les ions de l’eau du robinet s’ajoutent : elle augmente.'),
      F('Elle est exactement celle de l’étalon', 'L’eau du robinet apporte ses propres ions.'),
      V('Elle est plus grande que prévu', 'Les ions de l’eau du robinet conduisent aussi le courant.'),
      F('Elle est nulle', 'Les ions K⁺ et Cl⁻ conduisent le courant.'),
    ],
    justification: { q: 'Quelle eau choisir ?', options: [
      V('Une eau permutée ou distillée', 'Elle n’apporte presque pas d’ions.'),
      F('Une eau minérale peu minéralisée', 'Elle contient encore des ions.'),
      F('Une eau du robinet bouillie', 'L’ébullition ne retire pas les ions dissous.'),
    ] } },

  // [ALT] Javel.
  { id: 'psol-ana-javel', domaine: DOM, titre: 'Deux flacons d’eau de Javel',
    ...presenter({ contexte: 'Deux flacons identiques d’eau de Javel à 2,6 % de chlore actif sont ouverts le même jour. L’un est rangé dans une armoire fraîche et sombre, l’autre près d’une fenêtre ensoleillée, à côté d’un radiateur. On les titre deux mois plus tard.' }),
    q: 'Que prévoit-on ?', options: [
      V('Le flacon au chaud a perdu plus de chlore', 'La décomposition de l’hypochlorite est accélérée par la chaleur et la lumière.'),
      F('Les deux flacons ont exactement le même titre', 'Les conditions de stockage comptent.'),
      F('Le flacon au frais a perdu plus de chlore actif', 'C’est l’inverse.'),
      F('Les deux ont gardé 2,6 % : la Javel est stable', 'Elle se conserve mal.'),
    ],
    justification: { q: 'Que faire avant d’utiliser une eau de Javel ancienne pour un dosage ?', options: [
      V('La retitrer avant usage', 'Son titre a pu baisser.'),
      F('Se fier au titre de l’étiquette', 'Le titre de l’étiquette n’est plus garanti.'),
      F('La diluer de moitié avant usage', 'Sans rapport.'),
    ] } },

  // [TIT] stabilité.
  { id: 'psol-ana-stabilite', domaine: DOM, titre: 'Un critère de stabilité très strict',
    ...presenter({ contexte: 'Sur un titrateur, un élève règle le critère de stabilité à 0,01 mV/min (dérive maximale avant chaque ajout), au lieu des 0,5 mV/min conseillés par la notice pour son électrode.' }),
    q: 'Que prévoit-on ?', options: [
      F('Le titrage sera plus rapide', 'L’appareil attendra plus longtemps à chaque ajout.'),
      F('Le volume à l’équivalence sera doublé', 'La stabilité ne change pas la stœchiométrie.'),
      F('Le pH-mètre n’aura plus besoin d’étalonnage', 'Sans rapport.'),
      V('Le titrage sera très long, parfois bloqué', 'Le signal d’une électrode dérive toujours un peu : le critère n’est presque jamais atteint.'),
    ],
    justification: { q: 'D’où vient la bonne valeur du critère ?', options: [
      V('De la notice de l’électrode et du titrateur', 'On suit la procédure fournie.'),
      F('De la résolution de l’afficheur du titrateur', 'Sans rapport direct.'),
      F('Du volume maximal de la burette à piston', 'Sans rapport.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const PSOL_VAL = [
  P({ id: 'psol-val-titre', domaine: DOM, niveau: 1, titre: 'Un acide commercial à 0,012 mol/L ?', plausible: false,
    ...presenter({ contexte: 'Étiquette : acide chlorhydrique 37' + NB + '% en masse, densité 1,19, M(HCl) = 36,46' + NB + 'g/mol.', suite: 'Un élève calcule : « c = 0,37 × 1,19 divisé par 36,46 = 0,0121' + NB + 'mol/L ».' }),
    reperes: [['acide du commerce', 'très concentré'], ['1 L de solution', 'pèse environ 1 190 g']],
    estimation: { q: 'Un acide concentré du commerce a une concentration de l’ordre de…', aide: 'Plus de 400 g de HCl par litre.', conclusion: '440 g/L divisé par 36,46 g/mol ≈ 12 mol/L : l’élève a oublié le facteur 1 000.', options: [
      V('quelques dizaines de mol/L au plus', 'Environ 12 mol/L.'),
      F('quelques centièmes de mol/L', 'Ce serait une solution très diluée.'),
      F('quelques milliers de mol/L', 'Impossible.'),
    ] },
    ver: 'Pas plausible : c ≈ 12 mol/L ; il manque le facteur 1 000 (masse d’un litre en grammes).',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('Il a oublié qu’un litre pèse d × 1 000 g', 'La densité n’est pas une masse en grammes par litre.'),
      F('Le titre massique devait s’écrire 37', 'Il s’écrit 0,37.'),
      F('Il fallait multiplier par la masse molaire', 'On divise par M.'),
    ] }),

  P({ id: 'psol-val-pipette', domaine: DOM, niveau: 1, titre: '25,00 mL à 0,03 mL près ?', plausible: true,
    ...presenter({ contexte: 'Une pipette jaugée de 25 mL, classe A, porte l’inscription « Ex 20' + NB + '°C ± 0,03' + NB + 'mL ». Elle est propre, rincée avec la solution à prélever, et utilisée à 21' + NB + '°C.', suite: 'Le cahier de laboratoire indique : « volume prélevé : 25,00' + NB + 'mL (tolérance ± 0,03' + NB + 'mL) ».' }),
    reperes: [['classe A', '± 0,03 mL'], ['température', 'proche de 20 °C']],
    estimation: { q: 'La tolérance relative de cette pipette est d’environ…', aide: '0,03 sur 25.', conclusion: 'Environ 0,1 % : écrire 25,00 mL avec cette tolérance est cohérent.', options: [
      V('0,1 %', '0,03 divisé par 25 = 0,0012.'),
      F('3 %', 'Beaucoup trop.'),
      F('0,001 %', 'Beaucoup trop peu.'),
    ] },
    ver: 'Plausible : une pipette jaugée de classe A, bien utilisée, délivre 25,00 mL à ± 0,03 mL.',
    q2: 'Quelle précaution assure ce résultat ?',
    options: [
      V('La rincer avec la solution à prélever', 'Et ne pas souffler la dernière goutte : elle délivre alors le volume prévu.'),
      F('La rincer à l’eau distillée juste avant de prélever', 'L’eau restante diluerait la solution prélevée.'),
      F('Souffler la dernière goutte pour tout récupérer', 'La goutte est prévue par l’étalonnage Ex.'),
    ] }),

  P({ id: 'psol-val-kmno4', domaine: DOM, niveau: 2, titre: 'Un permanganate de six mois', plausible: false,
    ...presenter({ contexte: 'Une solution de permanganate de potassium étiquetée 0,0200' + NB + 'mol/L a été préparée il y a six mois et rangée dans un flacon incolore sur l’étagère, à la lumière. Un dépôt brun est visible au fond.', suite: 'Un élève utilise 0,0200' + NB + 'mol/L dans son calcul de dosage, sans retitrer la solution.' }),
    reperes: [['dépôt brun', 'MnO₂'], ['stockage', 'six mois, à la lumière']],
    estimation: { q: 'Le dépôt brun signale…', aide: 'MnO₂ provient de la décomposition des ions permanganate.', conclusion: 'Une partie du permanganate s’est décomposée : la concentration réelle est plus faible que 0,0200 mol/L.', options: [
      V('une perte de permanganate', 'Sa concentration a baissé.'),
      F('une solution plus concentrée', 'Non.'),
      F('une simple poussière', 'C’est du dioxyde de manganèse.'),
    ] },
    ver: 'Pas plausible : la solution s’est altérée ; il faut la filtrer et la retitrer (par exemple par l’acide oxalique ou le sel de Mohr) avant usage.',
    q2: 'Comment conserver une solution de permanganate ?',
    options: [
      V('En flacon brun, à l’abri de la lumière', 'Et la retitrer régulièrement : la lumière accélère sa décomposition.'),
      F('En flacon incolore, bien éclairé pour surveiller sa couleur', 'C’est ce qui la décompose.'),
      F('Au soleil, pour éviter toute moisissure', 'Non.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const virg = v => String(v).replace('.', ',');

export const PSOL_SAPP = [
  {
    id: 'psol-sapp-donnees', domaine: DOM, titre: 'Préparer une solution : choisir les données utiles', noms: ['Solution étalon pesée', 'Acide du commerce'],
    gen: () => ({ m: tire([1.0236, 1.0198, 2.0417]), V: tire([100, 200]), T: tire([20, 21, 22]), lot: tire(['A3312', 'B0457']), w: tire([0.37, 0.36]), d: tire([1.19, 1.18]), Vfl: tire([1, 2.5]), prix: tire([18, 24]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          m: tok(`${virg(p.m.toFixed(4))} g`, 'Masse de KHP pesée', p.m, 'g'), V: tok(`${p.V},0 mL`, 'Volume de la fiole jaugée', p.V, 'mL'),
          M: tok('204,22 g/mol', 'Masse molaire du KHP', 204.22, 'g/mol'), T: tok(`${p.T} °C`, 'Température de la salle', p.T, '°C'), lot: tok(p.lot, 'Numéro de lot du KHP', 0, ''),
        };
        const texte = ['On pèse ', T('m'), ' d’hydrogénophtalate de potassium (KHP, lot ', T('lot'), ', masse molaire ', T('M'), '), qu’on dissout dans une fiole jaugée de ', T('V'), ' à ', T('T'), '. Quelle est la concentration de la solution étalon ?'];
        return { tokens, derivees: ['V en L'], texte, utiles: ['m', 'M', 'V'],
          raisons: { T: 'La température doit être proche de celle d’étalonnage de la fiole (20 °C) ; elle n’entre pas dans le calcul.', lot: 'Le numéro de lot est noté dans le cahier de laboratoire (traçabilité), pas dans le calcul.' },
          cherche: { bonne: 'La concentration c de la solution étalon (mol/L)', faux: ['La masse de KHP à peser', 'La pureté du KHP', 'Le volume de soude versé'] }, manque: null,
          solution: { txt: 'c = frac(m|M × V)', val: p.m / (204.22 * p.V / 1000), u: 'mol/L' } };
      }
      const tokens = {
        w: tok(`${Math.round(p.w * 100)} %`, 'Titre massique', p.w, ''), d: tok(virg(p.d.toFixed(2)), 'Densité', p.d, ''), M: tok('36,46 g/mol', 'Masse molaire de HCl', 36.46, 'g/mol'),
        Vfl: tok(`${virg(p.Vfl)} L`, 'Volume du flacon', p.Vfl, 'L'), prix: tok(`${p.prix} €`, 'Prix du flacon', p.prix, '€'),
      };
      const texte = ['Un flacon de ', T('Vfl'), ' d’acide chlorhydrique (', T('prix'), ') indique : titre massique ', T('w'), ', densité ', T('d'), ' ; M(HCl) = ', T('M'), '. Quelle est la concentration en quantité de matière de cet acide ?'];
      return { tokens, derivees: ['masse d’un litre = d × 1 000 g'], texte, utiles: ['w', 'd', 'M'],
        raisons: { Vfl: 'La concentration ne dépend pas du volume du flacon.', prix: 'Le prix ne sert pas au calcul.' },
        cherche: { bonne: 'La concentration c de l’acide (mol/L)', faux: ['La masse du flacon', 'Le volume d’acide à prélever', 'Le pH de l’acide'] }, manque: null,
        solution: { txt: 'c = frac(w × d × 1000|M)', val: p.w * p.d * 1000 / 36.46, u: 'mol/L' } };
    }),
  },
];
