// Exercices ANA, VAL et S'APP de la simulation 422 « Molécules organiques » (première STL, PCM). Préfixe : org1-.
// Capacités visées (jamais affichées) : formules et groupes caractéristiques ; nomenclature ; isomérie et conformations ; carbone asymétrique et énantiomérie.
// Situations propres au site : aucune activité, espèce d'activité ni valeur de la séquence 1 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const ORG1_DOM = 'Molécules organiques : formules, isomérie, énantiomérie';
const DOM = ORG1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const ORG1_ANA = [
  { id: 'org1-ana-hexanones', domaine: DOM, titre: 'Deux hexanones',
    enonce: 'L’hexan-2-one CH₃–CO–CH₂–CH₂–CH₂–CH₃ et l’hexan-3-one CH₃–CH₂–CO–CH₂–CH₂–CH₃ sont deux cétones.', q: 'Quelle relation existe entre ces deux molécules ?', options: [
      F('aucune : leurs formules brutes sont différentes', 'Toutes deux s’écrivent C₆H₁₂O.'),
      V('ce sont des isomères de position', 'Même chaîne, même famille ; seule la place du C=O change.'),
      F('ce sont deux conformations de la même molécule', 'Il faudrait rompre des liaisons pour déplacer le groupe C=O.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      F('les deux noms finissent par « -one »', 'Le suffixe indique la famille, pas la relation entre les deux molécules.'),
      F('les deux chaînes sont ramifiées de la même façon', 'Les deux chaînes sont linéaires : ce n’est pas ce qui les distingue.'),
      V('même formule brute, groupe à une autre place', 'C’est la définition de deux isomères de position.'),
    ] } },
  { id: 'org1-ana-chlorobutane', domaine: DOM, titre: 'Le 2-chlorobutane',
    enonce: 'Le 2-chlorobutane a pour formule semi-développée CH₃–CHCl–CH₂–CH₃.', q: 'Cette molécule est-elle chirale ?', options: [
      V('oui, elle possède un carbone asymétrique', 'Le carbone 2 porte H, Cl, CH₃ et CH₂–CH₃.'),
      F('non, le chlore est un atome et non un groupe', 'Un atome lié compte comme un groupe.'),
      F('non, CH₃ et CH₂–CH₃ sont deux groupes semblables', 'CH₃ et CH₂–CH₃ sont différents.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('toute molécule contenant un atome de chlore est chirale', 'Le chlorométhane CH₃Cl n’a pas de carbone asymétrique.'),
      V('le carbone 2 est lié à quatre groupes différents', 'Un seul carbone asymétrique : la molécule est chirale.'),
      F('la molécule a une double liaison', 'Elle n’a que des liaisons simples.'),
    ] } },
  { id: 'org1-ana-conformation', domaine: DOM, titre: 'Tourner sans casser',
    enonce: 'On fait tourner l’un des carbones du chloroéthane autour de la liaison C–C, de la conformation éclipsée à la conformation décalée.', q: 'Que devient la formule semi-développée ?', options: [
      F('elle change, car la forme dans l’espace change', 'La semi-développée ne décrit pas la forme dans l’espace.'),
      F('elle change, car on obtient un isomère', 'Une rotation sans rupture de liaison ne crée pas d’isomère.'),
      V('elle ne change pas : CH₃–CH₂Cl', 'Les atomes restent liés de la même façon.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('aucune liaison n’est rompue pendant la rotation', 'Les conformations sont des formes d’une même molécule.'),
      F('la rotation est trop lente pour changer la molécule', 'La rotation est au contraire très rapide à température ambiante.'),
      F('le chlore empêche la rotation', 'La rotation autour d’une liaison simple reste possible.'),
    ] } },
];

export const ORG1_VAL = [
  P({ id: 'org1-val-butanal', domaine: DOM, niveau: 1, titre: 'La formule brute du butanal', plausible: false,
    enonce: 'Un élève donne la formule brute C₄H₁₀O pour le butanal CH₃–CH₂–CH₂–CHO.',
    reperes: [['Un carbone', '4 liaisons'], ['Groupe CHO', 'un seul H sur ce carbone']],
    estimation: { q: 'Combien d’atomes H attend-on ?', aide: 'Comptez les H carbone par carbone.', conclusion: '3 + 2 + 2 + 1 = 8 : C₄H₈O. C₄H₁₀O est la formule d’un alcool ou d’un éther.', options: [
      V('8', 'CH₃ (3), CH₂ (2), CH₂ (2), CHO (1).'),
      F('10', 'Ce serait le cas sans double liaison C=O.'),
      F('4', 'C’est le nombre de carbones.'),
    ] },
    ver: 'Le butanal s’écrit C₄H₈O : la double liaison C=O « coûte » deux H par rapport à un alcool à 4 carbones.',
    q2: 'D’où peut venir l’erreur ?',
    options: [
      V('il a oublié la double liaison C=O en comptant les H', 'Sans elle, le dernier carbone porterait 3 H et non 1.'),
      F('il a compté l’atome d’oxygène comme un carbone de plus', 'Cela changerait le nombre de C, pas celui des H.'),
      F('il a recopié la formule brute de la butanone', 'La butanone s’écrit aussi C₄H₈O.'),
    ] }),
  P({ id: 'org1-val-nom', domaine: DOM, niveau: 2, titre: 'Un nom à vérifier', plausible: false,
    enonce: 'Un élève nomme « 2-méthylpentan-5-ol » la molécule CH₃–CH(CH₃)–CH₂–CH₂–CH₂–OH.',
    reperes: [['Règle', 'plus petit numéro pour le carbone qui porte –OH'], ['Chaîne la plus longue', '5 carbones']],
    estimation: { q: 'Quel numéro doit porter le carbone lié à –OH ?', aide: 'Numérotez depuis l’extrémité la plus proche du groupe –OH.', conclusion: 'Le carbone de –OH porte le numéro 1 ; le méthyle est alors sur le carbone 4 : 4-méthylpentan-1-ol.', options: [
      V('1', 'On numérote depuis le carbone qui porte –OH.'),
      F('5', 'Numérotation dans le mauvais sens.'),
      F('2', 'C’est la place du méthyle dans la numérotation de l’élève.'),
    ] },
    ver: 'Le nom correct est 4-méthylpentan-1-ol : on numérote pour que le carbone portant le groupe caractéristique ait le plus petit numéro.',
    q2: 'Quelle règle l’élève a-t-il oubliée ?',
    options: [
      F('choisir la chaîne la plus longue', 'Il a bien pris 5 carbones.'),
      V('donner le plus petit numéro au groupe –OH', 'Il a privilégié la ramification.'),
      F('écrire le bon suffixe -ol pour la famille alcool', 'Le suffixe est correct.'),
    ] }),
  P({ id: 'org1-val-carvone', domaine: DOM, niveau: 1, titre: 'Deux odeurs pour une formule', plausible: true,
    enonce: 'Un article affirme que les deux énantiomères de la carvone, de même formule développée, n’ont pas la même odeur : l’un sent la menthe verte, l’autre le carvi.',
    reperes: [['Énantiomères', 'images l’une de l’autre dans un miroir'], ['Récepteurs olfactifs', 'protéines chirales']],
    estimation: { q: 'Deux énantiomères ont-ils les mêmes propriétés biologiques ?', aide: 'Pensez à une main dans un gant.', conclusion: 'Non : les récepteurs du vivant sont chiraux et distinguent deux énantiomères.', options: [
      F('oui, toujours', 'Leurs propriétés physiques sont identiques, pas leurs effets biologiques.'),
      V('non, pas forcément', 'Un récepteur chiral reçoit différemment les deux énantiomères.'),
      F('ils n’en ont aucune', 'Ce sont des molécules odorantes.'),
    ] },
    ver: 'Plausible : deux énantiomères ont les mêmes propriétés physiques usuelles (températures de changement d’état, solubilité), mais des récepteurs olfactifs chiraux peuvent les percevoir différemment.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      V('les récepteurs du vivant sont eux-mêmes chiraux', 'Comme une main droite dans un gant gauche.'),
      F('les deux énantiomères ont des formules brutes différentes', 'Ils ont la même formule brute et la même formule développée.'),
      F('les deux énantiomères bouillent à des températures différentes', 'Leurs températures de changement d’état sont identiques.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const v3 = x => x.toPrecision(3).replace('.', ',');
// la leucine, acide α-aminé : quantité de matière et concentration d'une solution
export const ORG1_SAPP = [
  {
    id: 'org1-sapp-leucine', domaine: DOM, titre: 'Une solution de leucine pour un milieu de culture', noms: ['Quantité de leucine', 'Concentration de la solution'],
    gen: () => { const m = tire([0.524, 0.656, 0.787, 1.05]), V = tire([100, 250, 500]); return { m, V, M: 131.2, n: m / 131.2, c: m / 131.2 / (V / 1000) }; },
    build: epure((p, k) => {
      const tokens = {
        m: tok(`${v3(p.m)} g`, 'Masse de leucine pesée', p.m, 'g'), M: tok('131,2 g/mol', 'Masse molaire de la leucine', 131.2, 'g/mol'),
        V: tok(`${p.V},0 mL`, 'Volume de la fiole jaugée', p.V, 'mL'), f: tok('C₆H₁₃NO₂', 'Formule brute de la leucine', 0, ''), T: tok('37 °C', 'Température du milieu de culture', 37, '°C'),
      };
      const raisons = { f: 'La masse molaire est déjà donnée : la formule brute n’est pas nécessaire.', T: 'La température ne sert pas au calcul.', V: 'Le volume sert pour la concentration, pas pour la quantité pesée.' };
      const debut = ['La leucine, acide α-aminé de formule brute ', T('f'), ' (masse molaire ', T('M'), '), entre dans un milieu de culture cellulaire gardé à ', T('T'), '. On en pèse ', T('m'), ' que l’on dissout dans une fiole jaugée de ', T('V'), '. '];
      return k === 0
        ? { tokens, derivees: ['n = frac(m|M)'], texte: [...debut, 'Quelle quantité de leucine a-t-on pesée ?'], utiles: ['m', 'M'], raisons,
          cherche: { bonne: 'La quantité de matière n (en mol)', faux: ['La masse molaire', 'La concentration de la solution', 'Le nombre d’atomes de carbone'] }, manque: null, solution: { txt: 'n = frac(m|M)', val: p.n, u: 'mol' } }
        : { tokens, derivees: ['c = frac(m|M × V)'], texte: [...debut, 'Quelle est la concentration en quantité de matière de la leucine dans la solution ?'], utiles: ['m', 'M', 'V'], raisons: { f: raisons.f, T: raisons.T },
          cherche: { bonne: 'La concentration c (en mol/L)', faux: ['La quantité de matière pesée', 'La masse molaire', 'Le volume de la fiole'] }, manque: null, solution: { txt: 'c = frac(m|M × V)', val: p.c, u: 'mol/L' } };
    }),
  },
];
