// Exercices ANA, VAL et S'APP de la simulation 311 « Précipitation sélective des hydroxydes selon le pH » (terminale STL, SPCL, Chimie et développement durable). Préfixe : hyd-.
// Capacités visées (jamais affichées) : écrire Ks d'un hydroxyde et calculer le pH de début de précipitation ; comparer des pH de précipitation pour séparer des cations ; effet de la concentration.
// Valeurs de Ks : annexe « Solubility Products » d'OpenStax Chemistry 2e (modèle hydModele.js). Cations : Cr(III), Ni(II), Mn(II), Mg(II).
import * as M from './hydModele.js';
const DOM = 'Précipitation des hydroxydes et pH';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });
const C = M.CATS;

export const HYD_ANA = [
  { id: 'hyd-ana-premier', domaine: DOM, titre: 'Quel hydroxyde précipite en premier ?',
    enonce: 'Une solution contient des ions Ni²⁺ et des ions Mn²⁺, chacun à 0,010 mol/L. On y ajoute peu à peu de la soude. Les deux hydroxydes ont la même forme, M(OH)₂, avec Ks(Ni(OH)₂) = 1,6×10⁻¹⁶ et Ks(Mn(OH)₂) = 2×10⁻¹³.', q: 'Lequel précipite en premier quand le pH augmente ?', options: [
      F('Mn(OH)₂, car son Ks est plus grand', 'Un Ks plus grand signifie un hydroxyde plus soluble : il faut davantage d’ions HO⁻ pour qu’il précipite.'),
      F('les deux en même temps, car ils ont la même formule', 'Les Ks diffèrent de trois ordres de grandeur : les pH de début de précipitation sont différents.'),
      V('Ni(OH)₂, car son Ks est le plus petit', 'Même forme et même concentration : le Ks le plus petit demande moins d’ions HO⁻, donc un pH plus bas.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('à même forme et même concentration, le plus petit Ks demande le moins de HO⁻', 'Ks = c × [HO⁻]² : [HO⁻] de début est proportionnel à la racine de Ks.'),
      F('le Ks le plus grand correspond au solide qui se forme le plus vite et en premier', 'Un Ks plus grand correspond à un solide plus soluble : il se forme plus tard, pas plus tôt.'),
      F('c’est le cation le plus lourd qui précipite le premier, quelle que soit la solution', 'La masse du cation n’intervient pas : seuls Ks et la concentration comptent.'),
    ] } },
  { id: 'hyd-ana-dilution', domaine: DOM, titre: 'Diluer la solution',
    enonce: 'Une solution d’ions Ni²⁺ à 0,010 mol/L commence à précipiter sous forme de Ni(OH)₂ à un pH donné quand on ajoute de la soude. On refait l’expérience avec la même solution diluée dix fois.', q: 'Comment évolue le pH de début de précipitation ?', options: [
      F('il diminue, car la solution est moins concentrée', 'Moins d’ions Ni²⁺ nécessitent plus d’ions HO⁻ pour atteindre Ks : le pH de début augmente.'),
      V('il augmente, car la concentration c diminue', 'Dans Ks = c × [HO⁻]², c diminue, donc [HO⁻] doit augmenter : le pH de début augmente.'),
      F('il ne change pas : Ks est une constante', 'Ks est constant, mais [HO⁻] de début dépend de la concentration c.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('Ks est une constante, donc rien ne change dans les conditions de précipitation', 'Ks est constant, mais c’est le produit c × [HO⁻]² qui doit l’atteindre : si c baisse, [HO⁻] doit monter.'),
      F('moins d’ions Ni²⁺ en solution : il en faut moins de HO⁻ pour précipiter dès le début', 'C’est l’inverse : avec moins de Ni²⁺, il faut davantage de HO⁻ pour atteindre Ks.'),
      V('c est plus petite, donc il faut plus d’ions HO⁻ en solution pour atteindre Ks', 'À Ks fixé, [HO⁻]² = frac(Ks|c) augmente quand c diminue.'),
    ] } },
  { id: 'hyd-ana-fenetre', domaine: DOM, titre: 'Séparer par le pH ?',
    enonce: 'Mn(OH)₂ n’est quasi totalement précipité (≤ 1,0×10⁻⁵ mol/L en ions Mn²⁺) qu’à partir de pH 10,2. Pour des ions Mg²⁺ à 0,010 mol/L, Mg(OH)₂ commence à précipiter dès pH 9,5. On ajoute de la soude peu à peu.', q: 'Peut-on séparer les ions Mn²⁺ et Mg²⁺ en jouant seulement sur le pH ?', options: [
      F('oui, à un pH légèrement supérieur à 10,2', 'À pH supérieur à 10,2, Mg(OH)₂ précipite déjà : les deux solides se mélangent.'),
      F('oui, à un pH nettement inférieur à 9,5', 'À pH inférieur à 9,5, Mn(OH)₂ est loin d’être totalement précipité : il reste des ions Mn²⁺ en solution.'),
      V('non, pas en jouant seulement sur le pH', 'Il n’existe aucun pH où Mn(OH)₂ est quasi total (≥ 10,2) et Mg(OH)₂ pas encore commencé (< 9,5).'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('les deux intervalles de pH de précipitation se chevauchent en partie', 'Entre 9,5 et 10,2, Mg(OH)₂ précipite déjà alors que Mn(OH)₂ ne l’est pas encore totalement.'),
      F('deux hydroxydes de même formule ne peuvent jamais être séparés', 'Ce n’est pas la formule qui décide, mais l’écart entre les pH de précipitation.'),
      F('il suffit que le pH de début de Mg(OH)₂ soit supérieur à celui de Mn(OH)₂', 'Il faut que Mg(OH)₂ commence à précipiter après la fin de précipitation de Mn(OH)₂, pas seulement après son début.'),
    ] } },
];

export const HYD_VAL = [
  P({ id: 'hyd-val-poh', domaine: DOM, niveau: 2, titre: 'pH de début de précipitation', plausible: false,
    enonce: 'On ajoute de la soude à une solution d’ions Mg²⁺ à 0,010 mol/L. Pour Mg(OH)₂, Ks = 8,9×10⁻¹². Un élève trouve [HO⁻] = 3,0×10⁻⁵ mol/L au début de la précipitation, puis calcule : « pH = −log (3,0×10⁻⁵) = 4,5. »',
    reperes: [['pH d’une solution de soude à 0,010 mol/L', 'environ 12'], ['pH de l’eau pure', '7']],
    estimation: { q: 'Quand on ajoute de la soude, une base, à une solution jusqu’à voir apparaître un précipité d’hydroxyde, le pH de la solution est-il plutôt :', aide: 'La soude apporte des ions HO⁻ : comment varie le pH quand on ajoute une base ?', conclusion: 'La solution est devenue basique : le pH attendu est supérieur à 7. Le résultat 4,5 n’est pas plausible.', options: [
      F('inférieur à 7, car on commence avec une solution acide', 'La soude ajoutée apporte des ions HO⁻ : elle fait monter le pH au-dessus de sa valeur initiale.'),
      V('supérieur à 7, car on ajoute une base : la soude', 'Un précipité de Mg(OH)₂ n’apparaît qu’avec beaucoup d’ions HO⁻ : le milieu est basique.'),
      F('exactement égal à 7, car le précipité est neutre', 'Le précipité est un solide : il ne fixe pas le pH de la solution.'),
    ] },
    ver: 'L’élève a calculé le pOH. Le pH vaut 14 − 4,5 = 9,5 (ou 14 + log [HO⁻]). Pour un hydroxyde de magnésium, le pH de début de précipitation est basique : le résultat 4,5 doit alerter.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a oublié le signe √ dans le calcul de [HO⁻] à partir de Ks', 'La concentration [HO⁻] donnée est déjà correcte : l’erreur est dans le passage à pH.'),
      F('il a oublié de diviser Ks par la concentration', 'La valeur de [HO⁻] donnée tient déjà compte de c : l’erreur est dans le calcul du pH.'),
      V('il a calculé le pOH et non le pH de la solution', 'Le calcul donne −log [HO⁻] = pOH : il reste à passer du pOH au pH.'),
    ] }),
  P({ id: 'hyd-val-racine', domaine: DOM, niveau: 1, titre: 'Début de précipitation de Cr(OH)₃', plausible: true,
    enonce: 'Pour des ions Cr³⁺ à 0,010 mol/L, un élève écrit : « Ks = [Cr³⁺] × [HO⁻]³ = 6,7×10⁻³¹, donc [HO⁻]³ = frac(Ks|c) = 6,7×10⁻²⁹, [HO⁻] = 4,1×10⁻¹⁰ mol/L, pH = 14 + log (4,1×10⁻¹⁰) = 4,6. »',
    reperes: [['pH de l’eau pure', '7'], ['Une puissance de 10 au cube', '(10⁻¹⁰)³ = 10⁻³⁰']],
    estimation: { q: 'Sachant que [HO⁻]³ vaut environ 7×10⁻²⁹, quel ordre de grandeur attend-on pour [HO⁻] ?', aide: 'Cherchez la puissance de 10 dont le cube est proche de 10⁻²⁸ ou 10⁻²⁹.', conclusion: '[HO⁻] est de l’ordre de 10⁻¹⁰ mol/L, soit un pH voisin de 4 à 5 : le résultat de l’élève est plausible.', options: [
      F('de l’ordre de 10⁻¹⁴ mol/L', 'Cela correspond à √ de 10⁻²⁹ au lieu de ∛.'),
      F('de l’ordre de 10⁻²⁹ mol/L', 'C’est la valeur de [HO⁻]³ : il reste à prendre ∛.'),
      V('de l’ordre de 10⁻¹⁰ mol/L', 'Le cube de 10⁻¹⁰ est 10⁻³⁰, voisin de 7×10⁻²⁹ : [HO⁻] est de l’ordre de 4×10⁻¹⁰ mol/L.'),
    ] },
    ver: 'Avec l’exposant 3, [HO⁻] = ∛(6,7×10⁻²⁹) ≈ 4,1×10⁻¹⁰ mol/L et pH = 14 + log (4,1×10⁻¹⁰) ≈ 4,6. Ce pH acide est normal : Cr(OH)₃ est si peu soluble que quelques 10⁻¹⁰ mol/L d’ions HO⁻ suffisent à le faire précipiter.',
    q2: 'Quelle propriété justifie ce résultat ?',
    options: [
      F('un hydroxyde précipite toujours en milieu basique, donc le pH devrait dépasser 7 pour tout hydroxyde', 'Pour un hydroxyde très peu soluble comme Cr(OH)₃, quelques 10⁻¹⁰ mol/L de HO⁻ suffisent : le pH reste acide.'),
      V('le signe ∛ convient, et peu de HO⁻ suffisent pour un hydroxyde si peu soluble', 'Ks = c × [HO⁻]³ avec un très petit Ks : [HO⁻] est très faible, donc le pH reste acide.'),
      F('le signe √ aurait donné la même valeur de [HO⁻] que le signe ∛', 'Les signes √ et ∛ donnent des résultats très différents (10⁻¹⁴ contre 10⁻¹⁰ mol/L).'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const sc = x => NBSP(M.sci(x, 2));
const eqH = cat => `${cat.solide}(s) ⇌ ${cat.ion} + ${cat.n} HO⁻`;
const CONCS_SAPP = [0.0010, 0.0050, 0.010, 0.050];
const nom = n => (n === 2 ? 'racine carrée' : 'racine cubique');
export const HYD_SAPP = [
  {
    id: 'hyd-sapp-seuil', masquees: [0, 1], schema: () => ({ type: 'becher', gauche: 'ions métalliques' }), domaine: DOM, titre: 'Début de précipitation d’un hydroxyde : [HO⁻] puis pH', noms: ['Concentration en HO⁻ de début de précipitation', 'pH de début de précipitation'],
    gen: () => ({ cat: tire(M.ORDRE), c: tire(CONCS_SAPP) }),
    build: epure((p, q) => {
      const cat = C[p.cat], oh = M.ohSeuil(cat, p.c), ph = M.phDe(oh);
      const tokens = {
        eq: tok(eqH(cat), 'Équation de dissolution de l’hydroxyde', 0, ''), Ks: tok(sc(cat.Ks), 'Constante Ks de l’hydroxyde à 25 °C', cat.Ks, ''), c: tok(`${sc(p.c)} mol/L`, `Concentration des ions ${cat.ion}`, p.c, 'mol/L'),
        Ke: tok('14', 'Valeur de pKe à 25 °C (pH + pOH)', 14, ''), V: tok('50 mL', 'Volume de solution', 50, 'mL'), oh: tok(`${sc(oh)} mol/L`, 'Concentration en HO⁻ au début de la précipitation', oh, 'mol/L'),
      };
      const debut = ['Une solution contient des ions ', cat.ion, ' à ', T('c'), '. On y ajoute de la soude. Équation de dissolution : ', T('eq'), ', avec Ks = ', T('Ks'), ' à 25 °C. '];
      if (q === 0) return { tokens, derivees: [`[HO⁻] de début : Ks = c × [HO⁻]${M.sup(cat.n)}`], texte: [...debut, 'Volume de solution : ', T('V'), ' ; pKe = ', T('Ke'), '. Quelle est la concentration en ions HO⁻ au début de la précipitation, en mol/L ?'], utiles: ['eq', 'Ks', 'c'],
        raisons: { Ke: 'pKe ne sert que pour passer de [HO⁻] au pH, pas pour trouver [HO⁻].', V: 'Le volume de solution ne change pas la concentration à laquelle la précipitation démarre.' },
        cherche: { bonne: 'La concentration en HO⁻ au début de la précipitation (en mol/L)', faux: ['Le pH de début de précipitation', 'La concentration restante en ions Mⁿ⁺ en fin de précipitation', 'La solubilité de l’hydroxyde dans l’eau pure'] },
        manque: null, solution: { txt: `[HO⁻] = ${nom(cat.n)} de frac(Ks|c)`, val: oh, u: 'mol/L' } };
      return { tokens, derivees: [`[HO⁻] = ${cat.n === 2 ? '√' : '∛'}frac(Ks|c)`, 'pH = 14 + log [HO⁻]'], texte: [...debut, 'La concentration en ions HO⁻ au début de la précipitation vaut ', T('oh'), '. Quel est le pH de début de précipitation ? (pH = 14 + log [HO⁻], pKe = ', T('Ke'), ')'], utiles: ['oh', 'Ke'],
        raisons: { eq: 'L’équation a servi à écrire [HO⁻] : elle ne sert plus pour le pH.', Ks: 'Ks a servi à calculer [HO⁻], donnée ici.', c: 'La concentration a servi à calculer [HO⁻], donnée ici.' },
        cherche: { bonne: 'Le pH de début de précipitation', faux: ['Le pOH de début de précipitation', 'La concentration en HO⁻ de fin de précipitation', 'Le pH de fin de précipitation'] },
        manque: null, solution: { txt: 'pH = 14 + log [HO⁻]', val: ph, u: '' } };
    }),
  },
  {
    id: 'hyd-sapp-fenetre', masquees: [0, 1], domaine: DOM, titre: 'Séparer deux cations par le pH : bornes de la fenêtre', noms: ['pH de fin de précipitation du premier hydroxyde', 'pH de début de précipitation du second hydroxyde'],
    gen: () => { for (let i = 0; i < 200; i++) { const a = tire(M.ORDRE), b = tire(M.ORDRE); if (a === b) continue; const cA = tire(CONCS_SAPP), cB = tire(CONCS_SAPP), w = M.fenetre(C[a], cA, C[b], cB); if (w.largeur >= 0.5) return { a, b, cA, cB }; } return { a: 'Cr', b: 'Ni', cA: 0.010, cB: 0.010 }; },
    build: epure((p, q) => {
      const w = M.fenetre(C[p.a], p.cA, C[p.b], p.cB), P1 = w.premier, S2 = w.second, c1 = w.cPremier, c2 = w.cSecond;
      const tokens = {
        eq1: tok(eqH(P1), 'Équation de dissolution du premier hydroxyde', 0, ''), Ks1: tok(sc(P1.Ks), `Constante Ks de ${P1.solide}`, P1.Ks, ''), c1: tok(`${sc(c1)} mol/L`, `Concentration des ions ${P1.ion}`, c1, 'mol/L'),
        eq2: tok(eqH(S2), 'Équation de dissolution du second hydroxyde', 0, ''), Ks2: tok(sc(S2.Ks), `Constante Ks de ${S2.solide}`, S2.Ks, ''), c2: tok(`${sc(c2)} mol/L`, `Concentration des ions ${S2.ion}`, c2, 'mol/L'),
        cf: tok(`${sc(M.C_FIN)} mol/L`, 'Concentration d’ions en fin de précipitation (quasi totale)', M.C_FIN, 'mol/L'),
      };
      const debut = ['À 25 °C, une solution contient des ions ', P1.ion, ' à ', T('c1'), ' et ', S2.ion, ' à ', T('c2'), '. Hydroxydes : ', T('eq1'), ' (Ks = ', T('Ks1'), ') et ', T('eq2'), ' (Ks = ', T('Ks2'), '). '];
      if (q === 0) return { tokens, derivees: [`[HO⁻] de fin : Ks = [${P1.ion}] × [HO⁻]${M.sup(P1.n)} avec [${P1.ion}] = 1,0×10⁻⁵ mol/L`, 'pH = 14 + log [HO⁻]'], texte: [...debut, 'Précipité quasi totalement : il reste ', T('cf'), ' d’ions. Quel est le pH de fin de précipitation de ', P1.solide, ' ?'], utiles: ['eq1', 'Ks1', 'cf'],
        raisons: { c1: 'La concentration de départ ne sert pas : la fin de précipitation est définie par la concentration restante donnée.', eq2: 'Le second hydroxyde sert pour l’autre borne de la fenêtre.', Ks2: 'Le Ks du second hydroxyde sert pour l’autre borne de la fenêtre.', c2: 'La concentration du second cation sert pour l’autre borne de la fenêtre.' },
        cherche: { bonne: `Le pH de fin de précipitation de ${P1.solide}`, faux: [`Le pH de début de précipitation de ${P1.solide}`, `Le pH de début de précipitation de ${S2.solide}`, 'La largeur de la fenêtre de séparation (en unités de pH)'] },
        manque: null, solution: { txt: `pH = 14 + log ${nom(P1.n)} de frac(Ks|1,0×10⁻⁵)`, val: M.phFin(P1), u: '' } };
      return { tokens, derivees: [`[HO⁻] de début de ${S2.solide} = ${S2.n === 2 ? '√' : '∛'}frac(Ks|c)`, 'pH = 14 + log [HO⁻]'], texte: [...debut, 'Quel est le pH de début de précipitation de ', S2.solide, ' ?'], utiles: ['eq2', 'Ks2', 'c2'],
        raisons: { eq1: 'Le premier hydroxyde donne l’autre borne de la fenêtre.', Ks1: 'Le Ks du premier hydroxyde donne l’autre borne de la fenêtre.', c1: 'La concentration du premier cation donne l’autre borne de la fenêtre.' },
        cherche: { bonne: `Le pH de début de précipitation de ${S2.solide}`, faux: [`Le pH de fin de précipitation de ${S2.solide}`, `Le pH de début de précipitation de ${P1.solide}`, 'La largeur de la fenêtre de séparation (en unités de pH)'] },
        manque: null, solution: { txt: `pH = 14 + log ${nom(S2.n)} de frac(Ks|c)`, val: M.phDebut(S2, c2), u: '' } };
    }),
  },
];
