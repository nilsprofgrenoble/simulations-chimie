// Exercices ANA, VAL et S'APP de la simulation 455 « Extraction solide-liquide et chromatographie sur colonne » (BTS Métiers de la chimie, Synthèse).
// Préfixe : sxc-. Le REA est la famille « sxc-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? », texte exact) :
//   [PROT] « Proposer, à l’aide de données physicochimiques, un protocole d’extraction d’une espèce chimique issue de la nature ou présente dans un mélange obtenu au laboratoire. »
//   [BIL]  « Réaliser le bilan de matière d’un procédé d’extraction. »
//   [SOLV] « Choisir la nature et la quantité d’un solvant d’extraction en minimisant les impacts environnementaux. »
//   [COL]  « En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole : […] de séparation par chromatographie sur colonne. »
//   [METH] « Choisir la méthode de purification la plus adaptée pour une espèce chimique donnée. »
// Situations FICTIVES ; ordres d’élution sur silice (β-carotène avant chlorophylles, ferrocène avant acétylferrocène) réels.
import { presenter } from './presenter.js';

const DOM = 'Extraction solide-liquide et chromatographie sur colonne';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const SXC_ANA = [
  // [PROT] broyage.
  { id: 'sxc-ana-broyage', domaine: DOM, titre: 'Amandes entières ou broyées',
    ...presenter({ contexte: 'On extrait l’huile de 20 g d’amandes au Soxhlet, avec le même solvant et le même nombre de cycles : une fois avec des amandes entières, une fois avec des amandes broyées.' }),
    q: 'Quelle extraction récupère le plus d’huile ?', options: [
      F('Celle des amandes entières, qui gardent mieux l’huile', 'L’huile y reste au contraire enfermée.'),
      V('Celle des amandes broyées', 'Plus de surface de contact : le solvant atteint plus vite l’huile.'),
      F('Les deux donnent la même masse d’huile', 'Le broyage change la vitesse d’extraction.'),
      F('On ne peut rien prévoir sans connaître la température de la pièce', 'Le broyage suffit à conclure.'),
    ],
    justification: { q: 'Qu’est-ce que le broyage augmente ?', options: [
      V('La surface de contact avec le solvant', 'Et il raccourcit le chemin de l’huile.'),
      F('La teneur en huile des amandes', 'Elle ne change pas.'),
      F('La température d’ébullition du solvant', 'Sans rapport.'),
    ] } },

  // [SOLV] choix du solvant (curcumine).
  { id: 'sxc-ana-curcuma', domaine: DOM, titre: 'Extraire le colorant du curcuma',
    ...presenter({ contexte: 'La curcumine, colorant jaune du curcuma, est très peu soluble dans l’eau et dans l’heptane, soluble dans l’éthanol et dans le dichlorométhane. Le dichlorométhane est suspecté d’être cancérogène ; l’éthanol est inflammable.' }),
    q: 'Quel solvant choisir pour l’extraire de la poudre de curcuma ?', options: [
      F('L’eau, le solvant le plus sûr de la liste', 'La curcumine y est très peu soluble.'),
      F('L’heptane', 'La curcumine y est très peu soluble.'),
      F('Le dichlorométhane, qui dissout bien la curcumine', 'Il dissout bien, mais il faut éviter un solvant suspecté d’être cancérogène.'),
      V('L’éthanol', 'Il dissout la curcumine et présente le moins de danger grave.'),
    ],
    justification: { q: 'Quelle précaution prendre avec l’éthanol chaud ?', options: [
      F('Le chauffer directement à la flamme pour aller plus vite', 'Il est inflammable.'),
      V('Chauffer au chauffe-ballon, réfrigérant en place', 'Pas de flamme, pas de vapeurs qui s’échappent.'),
      F('Boucher le montage', 'Un montage chauffé ne doit jamais être fermé.'),
    ] } },

  // [COL] ordre d’élution réel.
  { id: 'sxc-ana-epinard', domaine: DOM, titre: 'Les pigments de l’épinard sur colonne',
    ...presenter({ contexte: 'Un extrait d’épinard contient du β-carotène (orange, hydrocarbure très peu polaire) et des chlorophylles (vertes, plus polaires). On les sépare sur une colonne de silice, en éluant d’abord avec un éluant peu polaire.' }),
    q: 'Quelle bande sort la première de la colonne ?', options: [
      V('La bande orange du β-carotène', 'Peu polaire, il est peu retenu par la silice polaire.'),
      F('La bande verte des chlorophylles', 'Plus polaires, elles sont davantage retenues.'),
      F('Les deux en même temps', 'Leurs polarités sont différentes.'),
      F('Aucune tant qu’on n’a pas chauffé la colonne', 'La colonne fonctionne à température ambiante.'),
    ],
    justification: { q: 'Comment faire sortir ensuite les chlorophylles plus vite ?', options: [
      F('Utiliser un éluant encore moins polaire', 'Elles descendraient encore plus lentement.'),
      V('Augmenter la polarité de l’éluant', 'Elles sont moins retenues par la silice.'),
      F('Ajouter de la silice', 'Elles seraient retenues plus longtemps.'),
    ] } },

  // [COL] éluant trop faible.
  { id: 'sxc-ana-lent', domaine: DOM, titre: 'Une bande qui ne descend pas',
    ...presenter({ contexte: 'Sur une colonne de silice éluée à l’heptane pur, une bande jaune reste presque immobile en haut de la colonne après 100 mL d’éluant. En CCM avec l’heptane, ce composé a un Rf de 0,03.' }),
    q: 'Que faire ?', options: [
      F('Continuer avec l’heptane pur, la bande finira par sortir', 'Il faudrait des litres d’éluant.'),
      F('Passer à un éluant moins polaire que l’heptane', 'La bande serait encore plus retenue.'),
      V('Passer à un éluant plus polaire, choisi par CCM', 'Par exemple un mélange avec de l’acétate d’éthyle donnant un Rf de 0,2 à 0,35.'),
      F('Recommencer avec deux fois plus de silice', 'La bande serait encore plus longue à sortir.'),
    ],
    justification: { q: 'Que signifie un Rf de 0,03 ?', options: [
      V('Le composé est très retenu par la silice', 'Il migre très peu.'),
      F('Le composé n’est presque pas retenu par la silice', 'C’est l’inverse.'),
      F('Le composé est absent', 'Il est visible : il est présent.'),
    ] } },

  // [METH] choisir la méthode.
  { id: 'sxc-ana-methode', domaine: DOM, titre: 'Purifier un mélange de deux liquides',
    ...presenter({ contexte: 'Un mélange de 50 mL contient de l’acétone (Teb 56 °C) et de l’acide éthanoïque (Teb 118 °C), deux liquides miscibles.' }),
    q: 'Quelle méthode choisir pour les séparer ?', options: [
      F('La recristallisation', 'Elle purifie un solide.'),
      F('La chromatographie sur colonne', 'Possible en petite quantité, mais coûteuse en solvant pour 50 mL de liquides.'),
      V('La distillation fractionnée', 'Les températures d’ébullition sont très éloignées.'),
      F('L’extraction solide-liquide', 'Il n’y a pas de solide.'),
    ],
    justification: { q: 'Quelle donnée a guidé ce choix ?', options: [
      V('Les températures d’ébullition', 'Plus de 60 °C d’écart.'),
      F('Les couleurs des deux liquides', 'Les deux sont incolores.'),
      F('Les masses molaires des deux espèces', 'C’est la volatilité qui compte.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const SXC_VAL = [
  P({ id: 'sxc-val-teneur', domaine: DOM, niveau: 1, titre: 'Des graines à 238 % d’huile ?', plausible: false,
    ...presenter({ contexte: 'Extraction de 20,0 g de graines au Soxhlet : on récupère 8,4 g d’huile.', suite: 'Un élève écrit : « w = 20,0 divisé par 8,4 = 2,38, soit 238 % d’huile ».' }),
    reperes: [['m graines', '20,0 g'], ['m huile', '8,4 g']],
    estimation: { q: 'Une teneur en huile est forcément…', aide: 'L’huile fait partie des graines.', conclusion: 'w = 8,4 divisé par 20,0 = 0,42, soit 42 % : l’élève a inversé le rapport.', options: [
      V('inférieure à 100 %', 'L’huile ne peut pas peser plus que les graines.'),
      F('supérieure à 100 %', 'Impossible.'),
      F('égale à 100 %', 'Les graines ne sont pas que de l’huile.'),
    ] },
    ver: 'Une teneur supérieure à 100 % est impossible : w = 42 %.',
    q2: 'Quelle est l’erreur ?',
    options: [
      V('Le rapport est inversé', 'w = m huile divisée par m graines.'),
      F('Il fallait multiplier les masses', 'C’est un rapport.'),
      F('Il fallait convertir en kg', 'Le rapport est sans unité.'),
    ] }),

  P({ id: 'sxc-val-amandes', domaine: DOM, niveau: 1, titre: 'Des amandes à 49 % d’huile ?', plausible: true,
    ...presenter({ contexte: 'Extraction au Soxhlet de 15,0 g d’amandes broyées à l’heptane, 8 cycles. Après évaporation complète du solvant, l’huile pèse 7,35 g. Les tables donnent environ 50 % d’huile pour l’amande.', suite: 'Le compte rendu indique : « teneur : 49 % ».' }),
    reperes: [['m huile', '7,35 g'], ['m amandes', '15,0 g']],
    estimation: { q: '7,35 g sur 15,0 g, c’est environ…', aide: 'La moitié de 15 vaut 7,5.', conclusion: '7,35 divisé par 15,0 = 0,49 : 49 %, juste un peu sous la valeur des tables (extraction presque complète).', options: [
      V('la moitié', 'Un peu moins.'),
      F('le quart', 'Ce serait 3,75 g.'),
      F('le double', 'Impossible.'),
    ] },
    ver: 'Le résultat est plausible : 49 %, proche de la valeur des tables.',
    q2: 'Pourquoi trouve-t-on un peu moins que les tables ?',
    options: [
      F('Le solvant n’était pas assez bien évaporé du ballon', 'On trouverait alors plus, pas moins.'),
      V('L’extraction n’est jamais tout à fait complète', 'Un peu d’huile reste dans le solide et sur la verrerie.'),
      F('Les amandes ont absorbé du solvant', 'Il s’évapore au séchage.'),
    ] }),

  P({ id: 'sxc-val-ordre', domaine: DOM, niveau: 1, titre: 'L’acétylferrocène sort le premier ?', plausible: false,
    ...presenter({ contexte: 'Un mélange de ferrocène (peu polaire) et d’acétylferrocène (plus polaire, groupe C=O) est déposé sur une colonne de silice éluée à l’heptane.', suite: 'Un élève prévoit : « l’acétylferrocène sort en premier, il est plus lourd ».' }),
    reperes: [['phase stationnaire', 'silice (polaire)'], ['éluant', 'heptane (apolaire)']],
    estimation: { q: 'Sur la silice, le composé le plus retenu est…', aide: 'La silice est polaire.', conclusion: 'Le plus polaire, l’acétylferrocène, est le plus retenu : il sort après le ferrocène.', options: [
      V('le plus polaire', 'Les interactions avec la silice sont plus fortes.'),
      F('le moins polaire', 'C’est l’inverse.'),
      F('le plus léger', 'Ce n’est pas la masse qui compte ici.'),
    ] },
    ver: 'Le ferrocène, moins polaire, sort le premier.',
    q2: 'Que regarder pour prévoir l’ordre de sortie ?',
    options: [
      V('Les Rf en CCM sur silice avec le même éluant', 'Le plus grand Rf sort le premier.'),
      F('Les masses molaires des deux composés', 'Elles ne décident pas de l’ordre.'),
      F('Les couleurs des deux bandes visibles sur la colonne', 'Elles aident à voir, pas à prévoir.'),
    ] }),

  P({ id: 'sxc-val-fraction', domaine: DOM, niveau: 2, titre: 'Réunir une fraction à deux taches ?', plausible: false,
    ...presenter({ contexte: 'Après une colonne, la CCM des fractions montre : tubes 4 à 7 une tache orange ; tube 8 une tache orange et une rouge ; tubes 9 à 13 une tache rouge.', suite: 'Pour « ne rien perdre », un élève réunit les tubes 8 à 13 pour obtenir le composé rouge pur.' }),
    reperes: [['tube 8', 'deux taches'], ['tubes 9 à 13', 'une tache rouge']],
    estimation: { q: 'Le tube 8 contient…', aide: 'Comptez les taches.', conclusion: 'Le tube 8 contient les deux composés : l’ajouter rend le composé rouge impur.', options: [
      V('les deux composés', 'Deux taches.'),
      F('le composé rouge seul', 'Il y a aussi une tache orange.'),
      F('aucun composé', 'Il y a deux taches.'),
    ] },
    ver: 'Il ne faut réunir que les tubes 9 à 13 ; le tube 8 peut être remis sur une petite colonne.',
    q2: 'Que faire du tube 8 ?',
    options: [
      F('Le jeter dans l’évier', 'Jamais : déchets organiques.'),
      V('Le garder à part ou le repasser sur colonne', 'On évite de polluer les fractions pures.'),
      F('L’ajouter aux tubes 4 à 7 qui contiennent le composé orange', 'Le composé orange deviendrait impur.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const virg = v => String(v).replace('.', ',');

export const SXC_SAPP = [
  {
    id: 'sxc-sapp-donnees', domaine: DOM, titre: 'Extraction au Soxhlet : choisir les données utiles', noms: ['Teneur en huile', 'Part restant dans le solide'],
    gen: () => ({ mg: tire([15.0, 20.0, 25.0]), vide: tire([108.42, 112.35, 120.10]), mh: tire([6.3, 8.4, 9.9]), Vs: tire([150, 200]), Teb: tire([81, 98]), duree: tire([3, 4]), f: tire([0.5, 0.6]), n: tire([3, 4, 5]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const plein = Math.round((p.vide + p.mh) * 100) / 100;
        const tokens = {
          mg: tok(`${virg(p.mg.toFixed(1))} g`, 'Masse de graines dans la cartouche', p.mg, 'g'), vide: tok(`${virg(p.vide.toFixed(2))} g`, 'Masse du ballon vide', p.vide, 'g'),
          plein: tok(`${virg(plein.toFixed(2))} g`, 'Masse du ballon avec l’huile', plein, 'g'), Vs: tok(`${p.Vs} mL`, 'Volume de solvant', p.Vs, 'mL'),
          Teb: tok(`${p.Teb} °C`, 'Température d’ébullition du solvant', p.Teb, '°C'), duree: tok(`${p.duree} h`, 'Durée de l’extraction', p.duree, 'h'),
        };
        const texte = ['On place ', T('mg'), ' de graines broyées dans la cartouche et ', T('Vs'), ' de solvant (Teb ', T('Teb'), ') dans le ballon, qui pèse ', T('vide'), ' à vide. Après ', T('duree'), ' d’extraction et évaporation du solvant, le ballon pèse ', T('plein'), '. Quelle est la teneur en huile des graines ?'];
        return { tokens, derivees: ['m huile = ballon avec l’huile − ballon vide'], texte, utiles: ['mg', 'vide', 'plein'],
          raisons: { Vs: 'Le volume de solvant ne sert pas au bilan : le solvant est évaporé.', Teb: 'La température d’ébullition sert à choisir le chauffage et l’évaporation, pas au calcul.', duree: 'La durée doit être notée dans le compte rendu, mais n’entre pas dans le calcul.' },
          cherche: { bonne: 'La teneur en huile w des graines (%)', faux: ['La masse de solvant récupérée', 'Le nombre de cycles', 'La masse volumique de l’huile'] }, manque: null,
          solution: { txt: 'w = frac(m huile|m graines)', val: 100 * p.mh / p.mg, u: '%' } };
      }
      const tokens = {
        f: tok(`${Math.round(p.f * 100)} %`, 'Part de l’huile restante extraite à chaque cycle', p.f, ''), n: tok(`${p.n} cycles`, 'Nombre de cycles', p.n, ''),
        Vs: tok(`${p.Vs} mL`, 'Volume de solvant', p.Vs, 'mL'), Teb: tok(`${p.Teb} °C`, 'Température d’ébullition du solvant', p.Teb, '°C'), mg: tok(`${virg(p.mg.toFixed(1))} g`, 'Masse de graines', p.mg, 'g'),
      };
      const texte = ['On extrait ', T('mg'), ' de graines avec ', T('Vs'), ' de solvant (Teb ', T('Teb'), '). Chaque cycle extrait ', T('f'), ' de l’huile qui reste dans les graines. On arrête après ', T('n'), '. Quelle part de l’huile reste dans les graines ?'];
      return { tokens, derivees: ['part restante après un cycle = 1 − f'], texte, utiles: ['f', 'n'],
        raisons: { Vs: 'Le volume de solvant ne change pas la part extraite par cycle dans ce modèle.', Teb: 'La température d’ébullition ne sert pas ici.', mg: 'La question porte sur une part : la masse de graines n’est pas utile.' },
        cherche: { bonne: 'La part de l’huile restant dans les graines (%)', faux: ['La masse d’huile extraite', 'La durée d’un cycle', 'La teneur en huile des graines'] }, manque: null,
        solution: { txt: 'part restante = (1 − f)ⁿ', val: 100 * (1 - p.f) ** p.n, u: '%' } };
    }),
  },
];
