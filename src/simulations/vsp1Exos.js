// Exercices ANA, VAL et S'APP de la simulation 421 « De la structure aux propriétés » (première STL, PCM). Préfixe : vsp1-.
// Capacités visées (jamais affichées) : schéma de Lewis et VSEPR ; électronégativité et polarité ; liaisons intermoléculaires, énergies, températures de changement d'état.
// Situations propres au site : aucune activité, espèce d'activité ni valeur de la séquence 1 du Moodle PCM 1STL de Montpellier (liste interdite : claude/suivi_voieA_1STL_PCM.md).
export const VSP1_DOM = 'Structure, polarité et interactions';
const DOM = VSP1_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const VSP1_ANA = [
  { id: 'vsp1-ana-ocs', domaine: DOM, titre: 'Le sulfure de carbonyle',
    enonce: 'Le sulfure de carbonyle O=C=S est linéaire, comme le dioxyde de carbone. Électronégativités : C 2,5 ; O 3,5 ; S 2,6.', q: 'La molécule O=C=S est-elle polaire ?', options: [
      F('non, apolaire comme le dioxyde de carbone', 'Dans CO₂, les deux liaisons polarisées sont identiques et se compensent ; ici, les deux côtés sont différents.'),
      V('oui, les deux côtés ne sont pas équivalents', 'C=O est polarisée (Δχ = 1,0), C=S ne l’est pas (Δχ = 0,1) : G⁻ est du côté de O, G⁺ sur C.'),
      F('on ne peut rien dire sans connaître les angles', 'L’énoncé donne la géométrie : linéaire, angle de 180°.'),
    ],
    justification: { q: 'Sur quoi repose la réponse ?', options: [
      V('G⁺ (sur C) et G⁻ (vers O) sont distincts', 'La seule liaison polarisée est C=O : G⁻ est sur O, G⁺ sur C.'),
      F('une molécule linéaire est toujours apolaire', 'Une molécule linéaire peut être polaire si ses deux côtés diffèrent (comme HCl, diatomique).'),
      F('le soufre est plus électronégatif que l’oxygène', 'C’est l’inverse : χ(S) = 2,6 et χ(O) = 3,5.'),
    ] } },
  { id: 'vsp1-ana-hexanol', domaine: DOM, titre: 'Alcool ou alcane de même masse',
    enonce: 'L’hexan-1-ol (C₆H₁₄O, M = 102 g/mol) et l’heptane (C₇H₁₆, M = 100 g/mol) ont presque la même masse molaire. Seul l’hexan-1-ol possède un groupe O–H.', q: 'Lequel a la température d’ébullition la plus élevée ?', options: [
      F('l’heptane, qui a une chaîne plus longue', 'Un carbone de plus ne compense pas l’absence de liaisons hydrogène.'),
      F('ils ont la même, car même masse molaire', 'La masse ne suffit pas : la nature des interactions compte.'),
      V('l’hexan-1-ol, de loin', 'Valeurs des tables : 157 °C contre 98 °C.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’atome d’oxygène alourdit fortement la molécule', 'Les masses molaires sont presque égales.'),
      V('des liaisons hydrogène s’ajoutent à Van der Waals', 'Il faut rompre en plus des liaisons hydrogène (quelques dizaines de kJ/mol chacune) pour séparer les molécules.'),
      F('les liaisons covalentes O–H sont rompues à l’ébullition', 'L’ébullition sépare les molécules sans casser leurs liaisons covalentes.'),
    ] } },
  { id: 'vsp1-ana-pcl3', domaine: DOM, titre: 'La forme du trichlorure de phosphore',
    enonce: 'Le phosphore est dans la même colonne que l’azote : il a 5 électrons de valence. Dans PCl₃, il est lié à trois atomes de chlore par des liaisons simples.', q: 'Quelle forme prévoir pour PCl₃ ?', options: [
      F('trigonale plane, comme le méthanal', 'Le phosphore garde un doublet non liant : il y a quatre doublets autour de lui.'),
      V('pyramidale à base triangulaire', 'AX₃E, comme NF₃ ou NH₃.'),
      F('tétraédrique, comme le méthane', 'Le quatrième doublet est non liant : il ne compte pas dans la forme des atomes.'),
    ],
    justification: { q: 'Quel est le type VSEPR de PCl₃ ?', options: [
      F('AX₃, trois atomes de chlore liés au phosphore', 'Il manque le doublet non liant du phosphore : 5 − 3 = 2 électrons, soit un doublet.'),
      F('AX₄, quatre doublets autour du phosphore', 'Le type distingue les atomes liés (X) des doublets non liants (E).'),
      V('AX₃E, trois atomes liés et un doublet', 'Trois Cl liés à P, un doublet non liant sur P.'),
    ] } },
];

export const VSP1_VAL = [
  P({ id: 'vsp1-val-doublets', domaine: DOM, niveau: 1, titre: 'Les doublets du dichlorométhane', plausible: false,
    enonce: 'Un élève écrit que le schéma de Lewis du dichlorométhane CH₂Cl₂ compte 20 doublets.',
    reperes: [['Électrons de valence', 'C 4 ; H 1 ; Cl 7'], ['Un doublet', '2 électrons']],
    estimation: { q: 'Combien de doublets attend-on ?', aide: 'Additionnez les électrons de valence, puis divisez par 2.', conclusion: '4 + 2 × 1 + 2 × 7 = 20 électrons, soit 10 doublets : l’élève a compté des électrons.', options: [
      V('10 doublets', '20 électrons répartis en 10 doublets (4 liants, 6 non liants).'),
      F('20 doublets', 'C’est le nombre d’électrons.'),
      F('4 doublets', 'Ce sont seulement les doublets liants.'),
    ] },
    ver: 'Il y a 20 électrons de valence, donc 10 doublets : l’élève a confondu électrons et doublets.',
    q2: 'Quelle confusion l’élève a-t-il faite ?',
    options: [
      V('il a compté les électrons, pas les doublets', '20 électrons, divisés par 2 : 10 doublets.'),
      F('il a oublié les doublets non liants', 'Sans eux, il n’y aurait que 4 doublets.'),
      F('il a compté les atomes d’hydrogène deux fois', 'Cela ne donne pas 20.'),
    ] }),
  P({ id: 'vsp1-val-of2', domaine: DOM, niveau: 1, titre: 'Une molécule à deux liaisons', plausible: false,
    enonce: 'Le difluorure d’oxygène OF₂ : l’atome O, central, est lié à deux atomes F et porte deux doublets non liants. Un élève affirme : « deux liaisons, donc la molécule est linéaire ».',
    reperes: [['Type VSEPR', 'AXₙEₘ'], ['Doublets autour de O', '4']],
    estimation: { q: 'Quel est le type VSEPR de OF₂ ?', aide: 'n atomes liés, m doublets non liants sur l’atome central.', conclusion: 'AX₂E₂ : quatre doublets autour de O, géométrie coudée.', options: [
      F('AX₂, deux atomes liés', 'Il manque les deux doublets non liants de l’oxygène.'),
      V('AX₂E₂', 'Deux atomes F, deux doublets non liants sur O.'),
      F('AX₄, quatre doublets', 'Les doublets non liants (E) se distinguent des atomes liés (X).'),
    ] },
    ver: 'AX₂E₂ : les quatre doublets de O pointent vers un tétraèdre, la molécule est coudée (comme l’eau). Deux liaisons ne suffisent pas à conclure.',
    q2: 'Pourquoi l’affirmation est-elle fausse ?',
    options: [
      F('les liaisons O–F sont doubles', 'Ce sont des liaisons simples.'),
      V('les doublets non liants de O imposent une forme coudée', 'Seul AX₂ (sans doublet non liant) est linéaire.'),
      F('le fluor est bien plus électronégatif que l’oxygène central', 'C’est vrai, mais cela ne change pas la forme.'),
    ] }),
  P({ id: 'vsp1-val-dodecane', domaine: DOM, niveau: 2, titre: 'L’ébullition du dodécane', plausible: true,
    enonce: 'Une fiche de données indique que le dodécane, alcane linéaire C₁₂H₂₆, bout à 216 °C sous 1 bar.',
    reperes: [['Nonane C₉H₂₀', '151 °C'], ['Écart d’un alcane linéaire au suivant (vers C₉-C₁₂)', 'environ 20 à 25 °C']],
    estimation: { q: 'Quelle température attend-on pour C₁₂H₂₆ ?', aide: 'Trois carbones de plus que le nonane.', conclusion: '151 + 3 × 22 ≈ 217 °C : la valeur de la fiche est cohérente.', options: [
      F('environ 160 °C', 'Un seul pas de plus que le nonane : il y en a trois.'),
      V('environ 215 °C', '151 + 3 × 20 à 25 ≈ 211 à 226 °C.'),
      F('environ 400 °C', 'L’écart par carbone n’est pas aussi grand.'),
    ] },
    ver: 'Trois carbones de plus que le nonane (151 °C), à environ 22 °C par carbone : environ 217 °C. La valeur 216 °C est plausible.',
    q2: 'Sur quoi repose la conclusion ?',
    options: [
      V('la T éb augmente régulièrement avec la longueur de chaîne', 'Plus de contacts de Van der Waals à chaque carbone ajouté.'),
      F('les alcanes forment entre eux de fortes liaisons hydrogène', 'Aucun H n’y est lié à O, N ou F.'),
      F('la T éb double quand la chaîne double', 'L’augmentation n’est pas proportionnelle.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
// l'ammoniac liquide : polarité de la liaison N–H et force des liaisons hydrogène
export const VSP1_SAPP = [
  {
    id: 'vsp1-sapp-ammoniac', domaine: DOM, titre: 'L’ammoniac liquide, fluide frigorigène', noms: ['Polarisation de la liaison N–H', 'Liaison covalente et liaison hydrogène'],
    gen: () => ({ eH: tire([12, 13, 14, 16]), eNH: 391 }),
    build: epure((p, k) => {
      const tokens = {
        chiN: tok('3,0', 'Électronégativité de l’azote', 3.0, ''), chiH: tok('2,2', 'Électronégativité de l’hydrogène', 2.2, ''),
        eNH: tok('391 kJ/mol', 'Énergie de la liaison covalente N–H', p.eNH, 'kJ/mol'), eH: tok(`${p.eH} kJ/mol`, 'Énergie d’une liaison hydrogène entre deux molécules d’ammoniac', p.eH, 'kJ/mol'),
        teb: tok('−33 °C', 'Température d’ébullition de l’ammoniac', -33, '°C'), M: tok('17 g/mol', 'Masse molaire de l’ammoniac', 17, 'g/mol'),
      };
      const debut = ['L’ammoniac NH₃ (masse molaire ', T('M'), ') est un fluide frigorigène des grandes installations : il bout à ', T('teb'), ' sous 1 bar. Électronégativités : N ', T('chiN'), ', H ', T('chiH'), '. La liaison N–H a une énergie de ', T('eNH'), ' ; une liaison hydrogène entre deux molécules, environ ', T('eH'), '. '];
      return k === 0
        ? { tokens, derivees: ['Δχ = χ(N) − χ(H)'], texte: [...debut, 'De combien les électronégativités des atomes N et H diffèrent-elles ?'], utiles: ['chiN', 'chiH'],
          raisons: { M: 'La masse molaire ne sert pas à juger la polarisation d’une liaison.', teb: 'La température d’ébullition est une conséquence, pas une donnée du calcul.', eNH: 'L’énergie de liaison ne sert pas au calcul de Δχ.', eH: 'L’énergie de liaison hydrogène ne sert pas au calcul de Δχ.' },
          cherche: { bonne: 'La différence d’électronégativité Δχ', faux: ['L’énergie de la liaison N–H', 'La charge de l’atome d’azote', 'Le nombre de liaisons hydrogène'] }, manque: null, solution: { txt: 'Δχ = χ(N) − χ(H)', val: 0.8, u: '' } }
        : { tokens, derivees: ['rapport = frac(E(N–H)|E(liaison H))'], texte: [...debut, 'Combien de fois la liaison covalente N–H est-elle plus forte qu’une liaison hydrogène ?'], utiles: ['eNH', 'eH'],
          raisons: { M: 'La masse molaire n’intervient pas dans la comparaison.', teb: 'La température d’ébullition n’intervient pas dans le calcul.', chiN: 'Les électronégativités ne servent pas à comparer les énergies.', chiH: 'Les électronégativités ne servent pas à comparer les énergies.' },
          cherche: { bonne: 'Le rapport des deux énergies', faux: ['La différence des deux énergies', 'L’énergie pour vaporiser une mole', 'La différence d’électronégativité'] }, manque: null, solution: { txt: 'frac(E(N–H)|E(liaison H))', val: p.eNH / p.eH, u: '' } };
    }),
  },
];
