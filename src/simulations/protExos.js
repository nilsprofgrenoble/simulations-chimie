// Exercices ANA, VAL et S'APP de la simulation 450 « Protéger un support : rayonnements UV, eau et corrosion » (BTS Métiers de la chimie, Formulation).
// Préfixe : psup- (prot- est déjà pris par la sécurité 1STL). Le REA est la famille « psup-calcul » d'AtelierRealiserBanque.jsx.
// Capacités visées (référentiel BTS MC, « Comment adapter la protection aux différents supports ? », texte exact) :
//   [DEF] « Identifier les défauts liés à une protection insuffisante. »
//   [CHO] « Expliquer le choix d’une méthode de protection en fonction du problème. » / « … en fonction du problème à résoudre. »
//   notions : « Photo-oxydation : mécanisme radicalaire » ; « Photoprotection : absorbants UV, anti-oxydants » ; « Hydrolyse, fragilisation mécanique, corrosion,
//   déshydratation » ; « Protection : imperméabilisation, additifs anticorrosion (inhibiteurs, pigments anticorrosion), agents humectants et émollients ».
// Situations FICTIVES ; mécanismes et tendances : manuel de formulation (Antzoulatos, Éduscol, chap. 9), notions seulement.
import { presenter } from './presenter.js';

const DOM = 'Protéger un support : UV, eau et corrosion';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const NB = ' ';

// ───────────────────────────── ANA ─────────────────────────────
export const PSUP_ANA = [
  // [CHO] photoprotection : surface d'un vernis de carrosserie.
  { id: 'psup-ana-carrosserie', domaine: DOM, titre: 'Garder le brillant d’un vernis de carrosserie',
    ...presenter({ contexte: 'Un vernis de carrosserie incolore contient un absorbant UV. Après trois étés, la carrosserie (sous le vernis) n’a pas changé de teinte, mais le vernis a perdu son brillant et sa surface est microfissurée.' }),
    q: 'Quel additif ajouter au vernis ?', options: [
      F('Davantage du même absorbant UV', 'Même plus concentré, il protège mal la surface : l’épaisseur traversée y est presque nulle.'),
      V('Un capteur de radicaux (HALS)', 'Il bloque la propagation radicalaire, y compris à la surface du vernis.'),
      F('Un pigment anticorrosion', 'Il protège le métal, pas la surface du vernis contre les UV.'),
      F('Un hydrofuge siliconé', 'Le défaut vient des UV, pas de l’eau.'),
    ],
    justification: { q: 'Pourquoi l’absorbant seul ne suffit-il pas ?', options: [
      F('Il est détruit par les UV en quelques jours', 'Un absorbant UV n’est pas consommé : il rend l’énergie sous forme de chaleur.'),
      V('Près de la surface, A ≈ 0', 'A = ε × ℓ × c : quand ℓ tend vers 0, presque tous les UV sont encore là.'),
      F('Il absorbe la lumière visible', 'Il est choisi pour absorber les UV et rester incolore.'),
    ] } },

  // [CHO] pigment blanc : anatase ou rutile.
  { id: 'psup-ana-anatase', domaine: DOM, titre: 'Quel TiO₂ pour une peinture de façade ?',
    ...presenter({ contexte: 'Un fabricant hésite entre deux dioxydes de titane pour une peinture de façade blanche : un TiO₂ anatase, prévu pour les peintures d’intérieur, et un TiO₂ rutile enrobé d’alumine.' }),
    q: 'Lequel choisir pour l’extérieur ?', options: [
      F('L’anatase, plus blanc', 'L’anatase catalyse la photo-oxydation du liant : en extérieur, la peinture farine vite.'),
      F('Indifférent : le TiO₂ ne joue aucun rôle face aux UV', 'Le TiO₂ peut accélérer la photo-oxydation selon sa forme.'),
      V('Le rutile enrobé', 'Il est bien moins actif vis-à-vis de la photo-oxydation, surtout enrobé.'),
    ],
    justification: { q: 'Quel défaut l’anatase provoquerait-il en extérieur ?', options: [
      V('Un farinage rapide', 'La surface du liant est détruite, les pigments se détachent en poudre.'),
      F('Une rouille sous le film', 'La rouille vient de l’eau et du métal, pas du pigment blanc.'),
      F('Des efflorescences', 'Ce sont des sels apportés par l’eau dans un support minéral.'),
    ] } },

  // [CHO] imperméabiliser en laissant respirer (bois).
  { id: 'psup-ana-lasure', domaine: DOM, titre: 'Protéger un bardage en bois de la pluie',
    ...presenter({ contexte: 'Pour un bardage en bois exposé à la pluie, on hésite entre un vernis filmogène parfaitement étanche à l’eau et à la vapeur, et une lasure microporeuse : étanche à l’eau liquide, mais perméable à la vapeur d’eau.' }),
    q: 'Quel produit choisir ?', options: [
      F('Le vernis étanche, qui bloque toute l’eau', 'L’humidité du bois ne pourrait plus sortir : le film cloquerait et s’écaillerait.'),
      V('La lasure microporeuse', 'Elle arrête la pluie et laisse sortir la vapeur d’eau du bois.'),
      F('Aucun : le bois n’a pas besoin d’être protégé de l’eau', 'L’eau fait gonfler, fendre et pourrir le bois.'),
    ],
    justification: { q: 'Pourquoi le bois doit-il « respirer » ?', options: [
      F('Pour que le vernis sèche plus vite', 'Il ne s’agit pas du séchage du produit.'),
      F('Parce que le bois a besoin de l’oxygène de l’air', 'C’est l’eau qui doit pouvoir sortir.'),
      V('Il échange sans cesse de l’eau avec l’air', 'Sa teneur en eau suit l’humidité ambiante : la vapeur doit pouvoir s’échapper.'),
    ] } },

  // [CHO] additifs anticorrosion : protection sacrificielle.
  { id: 'psup-ana-zinc', domaine: DOM, titre: 'Une peinture riche en zinc sur un pont',
    ...presenter({ contexte: 'La charpente en acier d’un pont est protégée par une peinture primaire très chargée en poudre de zinc métallique. Le zinc est moins noble que le fer.' }),
    q: 'Comment cette peinture protège-t-elle l’acier, même là où il est rayé ?', options: [
      V('Le zinc s’oxyde à la place du fer', 'Il joue le rôle d’anode et le fer celui de cathode : c’est une protection sacrificielle, comme la galvanisation.'),
      F('Le zinc forme un film étanche à l’eau', 'Ce n’est pas une barrière : le zinc agit électrochimiquement.'),
      F('Le zinc absorbe les UV', 'Le problème est la corrosion, pas les UV.'),
      F('Le zinc rend l’acier plus noble', 'L’acier ne change pas de nature ; c’est le zinc qui se sacrifie.'),
    ],
    justification: { q: 'Pourquoi faut-il beaucoup de poudre de zinc ?', options: [
      F('Pour que la peinture soit plus brillante', 'Le brillant n’est pas recherché pour un primaire.'),
      V('Pour assurer un contact électrique', 'Les particules doivent se toucher entre elles et toucher l’acier.'),
      F('Pour diminuer le prix de la peinture', 'La poudre de zinc n’est pas une charge bon marché.'),
    ] } },

  // [DEF] hydrolyse, fragilisation mécanique.
  { id: 'psup-ana-hydrolyse', domaine: DOM, titre: 'Deux plastiques dans une étuve humide',
    ...presenter({ contexte: 'On place dans une étuve à 70 °C et 95 % d’humidité deux éprouvettes : l’une en polyéthylène (chaîne carbonée, –CH₂–CH₂–), l’autre en poly(téréphtalate d’éthylène), un polyester. Après un mois, on fait un essai de choc.' }),
    q: 'Laquelle sera la plus fragilisée ?', options: [
      F('Le polyéthylène, plus sensible à la chaleur', 'Sa chaîne carbonée n’a pas de fonction hydrolysable.'),
      V('Le polyester', 'Ses fonctions ester sont hydrolysées : les chaînes sont coupées.'),
      F('Aucune : l’eau ne réagit pas avec les polymères', 'L’eau hydrolyse les esters et les amides, surtout à chaud.'),
    ],
    justification: { q: 'Pourquoi des chaînes plus courtes fragilisent-elles le matériau ?', options: [
      V('Elles sont moins enchevêtrées', 'Le matériau résiste moins aux chocs et à la traction.'),
      F('Elles absorbent plus d’UV', 'Il n’y a pas d’UV dans l’étuve.'),
      F('Elles rendent le polymère conducteur', 'Aucun rapport avec la conduction électrique.'),
    ] } },

  // [CHO] déshydratation : humectants et émollients.
  { id: 'psup-ana-creme', domaine: DOM, titre: 'Formuler une crème pour peau très sèche',
    ...presenter({ contexte: 'Une crème pour peau très sèche contient de l’eau, du glycérol, de l’huile d’amande douce et des céramides. On veut renforcer l’effet contre la perte d’eau, en particulier la nuit.' }),
    q: 'Quel ingrédient ajouter ?', options: [
      F('Un absorbant UV en plus', 'Il protège du soleil, pas de la perte d’eau.'),
      F('Davantage d’eau dans la formule', 'Une crème n’apporte pas vraiment d’eau à la peau : il faut l’aider à garder la sienne.'),
      V('Un occlusif comme la vaseline', 'Il forme sur la peau un film qui freine l’évaporation.'),
      F('Un pigment anticorrosion', 'Il n’a pas sa place dans un cosmétique.'),
    ],
    justification: { q: 'Quel est le rôle des céramides déjà présents ?', options: [
      F('Capter l’eau comme le glycérol', 'Ce sont des lipides : ils ne captent pas l’eau.'),
      V('Émollients : ils comblent les espaces', 'Ils réparent la barrière entre les cellules de surface.'),
      F('Conserver la crème contre les microbes', 'Ce n’est pas un conservateur.'),
    ] } },
];

// ───────────────────────────── VAL ─────────────────────────────
export const PSUP_VAL = [
  // [CHO] absorbant UV et surface.
  P({ id: 'psup-val-dose', domaine: DOM, niveau: 1, titre: 'Doubler l’absorbant contre le farinage ?', plausible: false,
    ...presenter({ contexte: 'Une peinture blanche extérieure, qui contient 1 % d’absorbant UV et aucun capteur de radicaux, farine au bout de trois ans.', suite: 'Un technicien propose : « Doublons l’absorbant UV : le farinage disparaîtra. »' }),
    reperes: [['défaut', 'farinage (surface)'], ['protection actuelle', 'absorbant UV seul']],
    estimation: { q: 'Où se produit le farinage ?', aide: 'Poudre blanche, perte de brillant.', conclusion: 'À la surface du film, là où l’épaisseur traversée par les UV est presque nulle.', options: [
      V('À la surface du film', 'Le liant de surface est détruit.'),
      F('Contre le métal, sous le film', 'Ce serait de la corrosion.'),
      F('Au cœur du film', 'Le cœur est déjà protégé par l’absorbant.'),
    ] },
    ver: 'Doubler l’absorbant renforce surtout la protection en profondeur : à la surface, A = ε × ℓ × c reste presque nulle. Il faut un capteur de radicaux (HALS), éventuellement un TiO₂ rutile enrobé.',
    q2: 'Que proposer à la place ?',
    options: [
      F('Une couche plus épaisse', 'La surface reste aussi exposée.'),
      V('Ajouter un HALS', 'Il bloque la photo-oxydation en surface.'),
      F('Un hydrofuge', 'Le défaut vient des UV.'),
    ] }),

  // [DEF] bois grisé sous vernis : absorbant UV.
  P({ id: 'psup-val-bois', domaine: DOM, niveau: 1, titre: 'Un absorbant UV pour un vernis bois ?', plausible: true,
    ...presenter({ contexte: 'Un vernis incolore sans absorbant UV laisse un bois extérieur griser en deux ans, puis s’écaille.', suite: 'Le formulateur conclut : « Ajouter un absorbant UV dans le vernis protégera le bois du grisaillement. »' }),
    reperes: [['défaut', 'bois gris sous le vernis'], ['vernis', 'incolore, ≈ 40 µm']],
    estimation: { q: 'Qu’est-ce qui atteint le bois ?', aide: 'Le vernis est incolore.', conclusion: 'Les UV traversent le vernis et dégradent la surface du bois.', options: [
      F('L’eau de pluie', 'Le bois serait gonflé, taché, pas gris uniformément.'),
      V('Les UV', 'Ils traversent le vernis incolore.'),
      F('Le dioxygène seul', 'Sans UV, l’oxydation du bois est très lente.'),
    ] },
    ver: 'Le bois est sous toute l’épaisseur du vernis : c’est le cas où l’absorbant UV est le plus efficace (Beer-Lambert). On y ajoute souvent un HALS pour protéger le vernis lui-même.',
    q2: 'Pourquoi le vernis s’écaillait-il ?',
    options: [
      V('Il n’accroche plus sur le bois dégradé', 'La surface du bois s’est dégradée sous le vernis.'),
      F('Il était beaucoup trop souple pour le bois', 'Le défaut vient du support.'),
      F('Il contenait trop d’absorbant', 'Il n’en contenait pas.'),
    ] }),

  // [CHO] effet barrière à une rayure.
  P({ id: 'psup-val-barriere', domaine: DOM, niveau: 2, titre: 'Les paillettes protègent la rayure ?', plausible: false,
    ...presenter({ contexte: 'Une peinture pour acier contient des charges lamellaires (paillettes de mica) mais aucun pigment anticorrosion. Les pièces seront installées au bord de la mer et souvent rayées.', suite: 'Un vendeur affirme : « Les paillettes protègent l’acier, même aux rayures. »' }),
    reperes: [['protection', 'charges lamellaires seules'], ['risque', 'rayures, air salin']],
    estimation: { q: 'Comment agissent les charges lamellaires ?', aide: 'Elles sont dans le film.', conclusion: 'Elles allongent le chemin de l’eau dans le film : c’est un effet barrière, qui disparaît là où le film est entaillé.', options: [
      V('Elles allongent le chemin de l’eau', 'C’est l’effet barrière.'),
      F('Elles s’oxydent à la place du fer de l’acier', 'C’est le rôle de la poudre de zinc.'),
      F('Elles absorbent les UV', 'Ce n’est pas leur rôle ici.'),
    ] },
    ver: 'À une rayure, l’acier est à nu : l’effet barrière ne sert plus. Il faut un pigment anticorrosion (phosphate de zinc, poudre de zinc) ou un inhibiteur, qui agissent sur le métal.',
    q2: 'Que faut-il ajouter ?',
    options: [
      F('Davantage de paillettes dans le film', 'Elles ne couvrent pas la rayure.'),
      F('Un absorbant UV dans la peinture', 'Le problème est la corrosion.'),
      V('Un pigment anticorrosion', 'Il protège le métal même à nu.'),
    ] }),

  // [DEF] efflorescences : défaut lié à l'eau.
  P({ id: 'psup-val-beton', domaine: DOM, niveau: 1, titre: 'Des traces blanches dues aux UV ?', plausible: false,
    ...presenter({ contexte: 'Un mur en béton non protégé se couvre de traces blanches sous les joints après chaque saison des pluies.', suite: 'Un élève propose : « Ce sont les UV qui blanchissent le béton : appliquons un vernis anti-UV. »' }),
    reperes: [['défaut', 'traces blanches sous les joints'], ['moment', 'après les pluies']],
    estimation: { q: 'D’où viennent ces traces blanches ?', aide: 'Elles apparaissent après les pluies, là où l’eau ruisselle.', conclusion: 'L’eau dissout des sels du béton, qui migrent et cristallisent en surface : ce sont des efflorescences.', options: [
      F('De la photo-oxydation du béton', 'Le béton est minéral : pas de photo-oxydation d’un liant organique.'),
      V('Des sels dissous par l’eau', 'Ils cristallisent en surface en séchant.'),
      F('Du farinage d’une peinture', 'Le mur n’est pas peint.'),
    ] },
    ver: 'Les efflorescences sont liées à l’eau, pas aux UV. Il faut imperméabiliser le béton par une imprégnation hydrofuge qui le laisse respirer.',
    q2: 'Quelle protection choisir ?',
    options: [
      V('Une imprégnation hydrofuge', 'Elle limite l’entrée de l’eau.'),
      F('Un HALS', 'Il agit contre les radicaux, pas contre l’eau.'),
      F('Une peinture totalement étanche', 'L’humidité du mur resterait piégée.'),
    ] }),
];

// ───────────────────────────── S'APP ─────────────────────────────
const tire = t => t[Math.floor(Math.random() * t.length)];
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: aff.replace(/ /g, NB), quoi, use: { val, u } });
const nbf = (v, d) => Number(v).toFixed(d).replace('.', ',');

export const PSUP_SAPP = [
  {
    id: 'psup-sapp-donnees', domaine: DOM, titre: 'Protection contre les UV : choisir les données utiles', noms: ['Absorbance d’un vernis anti-UV', 'Durée au soleil avec une crème solaire'],
    gen: () => ({ eps: tire([1.2, 1.6, 2.0]), l: tire([20, 30, 40]), c: tire([0.015, 0.020, 0.025]), rho: tire([1.05, 1.10]), sec: tire([6, 12, 24]), prix: tire([18, 25]),
      spf: tire([15, 30, 50]), t0: tire([10, 15, 20]), dose: tire([2]), uvi: tire([6, 8, 10]), vol: tire([50, 100, 200]), m: tire([30, 35]) }),
    build: epure((p, q) => {
      if (q === 0) {
        const tokens = {
          eps: tok(`${nbf(p.eps, 1)} × 10⁴ L·mol⁻¹·cm⁻¹`, 'Coefficient d’absorption molaire de l’absorbant à 340 nm', p.eps * 1e4, 'L·mol⁻¹·cm⁻¹'),
          l: tok(`${p.l} µm`, 'Épaisseur du film sec', p.l, 'µm'), c: tok(`${nbf(p.c, 3)} mol/L`, 'Concentration de l’absorbant dans le film sec', p.c, 'mol/L'),
          rho: tok(`${nbf(p.rho, 2)} g/mL`, 'Masse volumique du vernis', p.rho, 'g/mL'), sec: tok(`${p.sec} h`, 'Durée de séchage', p.sec, 'h'), prix: tok(`${p.prix} €/L`, 'Prix du vernis', p.prix, '€/L'),
        };
        const texte = ['Un vernis incolore de masse volumique ', T('rho'), ', vendu ', T('prix'), ', sèche en ', T('sec'), ' et donne un film sec de ', T('l'), '. Il contient un absorbant UV, à ', T('c'), ' dans le film sec ; son coefficient d’absorption molaire vaut ', T('eps'), ' à 340 nm. Quelle est l’absorbance du film à 340 nm ?'];
        return { tokens, derivees: ['épaisseur ℓ à convertir en cm'], texte, utiles: ['eps', 'l', 'c'],
          raisons: { rho: 'La masse volumique du vernis liquide n’intervient pas : la concentration dans le film est donnée.', sec: 'La durée de séchage n’intervient pas dans l’absorption des UV.', prix: 'Le prix n’intervient pas.' },
          cherche: { bonne: 'L’absorbance A du film (sans unité)', faux: ['La concentration de l’absorbant', 'L’épaisseur du film', 'La durée de vie du vernis'] }, manque: null,
          solution: { txt: 'A = ε × ℓ × c', val: p.eps * 1e4 * p.l * 1e-4 * p.c, u: '' } };
      }
      const tokens = {
        spf: tok(`${p.spf}`, 'Indice de protection (SPF) de la crème', p.spf, ''), t0: tok(`${p.t0} min`, 'Durée d’exposition qui donne un coup de soleil sans crème', p.t0, 'min'),
        dose: tok(`${p.dose} mg/cm²`, 'Quantité de crème appliquée', p.dose, 'mg/cm²'), uvi: tok(`${p.uvi}`, 'Indice UV du jour', p.uvi, ''), vol: tok(`${p.vol} mL`, 'Volume du flacon', p.vol, 'mL'), m: tok(`${p.m} °C`, 'Température de l’air', p.m, '°C'),
      };
      const texte = ['Un jour d’indice UV ', T('uvi'), ', avec ', T('m'), ' à l’ombre, une personne attrape un coup de soleil au bout de ', T('t0'), ' sans protection. Elle applique ', T('dose'), ' d’une crème d’indice ', T('spf'), ', vendue en flacon de ', T('vol'), '. On admet que l’indice multiplie la dose d’UVB nécessaire au coup de soleil. Au bout de combien de temps aura-t-elle un coup de soleil ?'];
      return { tokens, derivees: ['durée avec crème = indice × durée sans crème (même intensité du soleil)'], texte, utiles: ['spf', 't0', 'dose'],
        raisons: { uvi: 'L’indice UV du jour est déjà pris en compte dans la durée mesurée sans crème.', vol: 'Le volume du flacon n’intervient pas.', m: 'La température de l’air n’intervient pas.' },
        cherche: { bonne: 'La durée d’exposition avant un coup de soleil avec la crème', faux: ['L’indice de protection de la crème', 'La quantité de crème à appliquer', 'L’indice UV du jour'] }, manque: null,
        solution: { txt: 't = SPF × t₀ (crème appliquée à 2 mg/cm²)', val: p.spf * p.t0, u: 'min' } };
    }),
  },
];
