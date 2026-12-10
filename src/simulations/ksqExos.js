// Exercices ANA, VAL et S'APP de la simulation 309 « Dissoudre ou précipiter ? Qr, Ks et solution saturée » (terminale STL, SPCL, Chimie et développement durable). Préfixe : ksq-.
// Capacités visées (jamais affichées) : écrire l'équation de dissolution et l'expression de Ks ; comparer Qr à Ks pour prévoir l'évolution d'un système ; relier Ks et solubilité (mol/L, g/L).
// Valeurs de Ks : annexe « Solubility Products » d'OpenStax Chemistry 2e (modèle ksqModele.js).
import { SELS, solubilite, solubiliteGL, qr, apresMelange, sci, sup } from './ksqModele.js';
const DOM = 'Ks, quotient de réaction et solubilité';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const KSQ_ANA = [
  { id: 'ksq-ana-dilution', domaine: DOM, titre: 'Ajouter de l’eau',
    enonce: 'Une solution contient des ions Ca²⁺ et F⁻ sans précipité : Qr est inférieur à Ks pour CaF₂. On y ajoute de l’eau pure (sans autre changement).', q: 'Que devient Qr, et que se passe-t-il ?', options: [
      F('Qr augmente, donc un précipité peut apparaître', 'La dilution diminue les concentrations des ions, donc Qr.'),
      F('Qr ne change pas, il reste inférieur à Ks', 'La quantité d’ions est la même mais le volume augmente : les concentrations, donc Qr, diminuent.'),
      V('Qr diminue : toujours pas de précipité', 'L’ajout d’eau dilue les ions : les concentrations baissent et Qr aussi, il reste inférieur à Ks.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      F('l’eau pure apporte des ions qui rapprochent la solution de la saturation, donc Qr augmente', 'L’eau pure ne contient pas d’ions : elle ne peut que diluer ceux qui sont déjà là.'),
      F('Qr ne dépend que des quantités d’ions, qui ne changent pas', 'Qr s’écrit avec des concentrations : à quantité égale, un plus grand volume donne des concentrations plus faibles.'),
      V('Qr s’écrit avec les concentrations, qui baissent quand le volume augmente', 'Qr = [Ca²⁺] × [F⁻]² : chaque concentration diminue, donc Qr diminue aussi.'),
    ] } },
  { id: 'ksq-ana-comparer', domaine: DOM, titre: 'Comparer deux sels de même formule',
    enonce: 'Les sels SrCO₃ (Ks = 7×10⁻¹⁰) et CuI (Ks = 1,27×10⁻¹²) ont la même forme d’équation : SrCO₃(s) ⇌ Sr²⁺ + CO₃²⁻ et CuI(s) ⇌ Cu⁺ + I⁻.', q: 'Lequel des deux a la solubilité la plus grande dans l’eau ?', options: [
      F('CuI : son Ks est le plus petit', 'Un Ks plus petit correspond à une solubilité plus petite, pas plus grande.'),
      V('SrCO₃', 'Pour une même forme d’équation, s = √Ks : la solubilité et Ks varient dans le même sens.'),
      F('aucun : ils ont la même solubilité, car ils ont la même forme de formule', 'Leurs Ks diffèrent de plus de deux ordres de grandeur : les solubilités diffèrent.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('pour la même forme d’équation, Ks = s² : s croît avec Ks', 'Avec un cation et un anion de coefficients 1, Ks = s × s.'),
      F('un Ks petit signifie que le sel se dissout très facilement', 'C’est l’inverse : Ks petit signifie très peu de sel dissous à saturation.'),
      F('c’est la masse molaire du sel qui décide, pas Ks', 'La masse molaire sert à passer de mol/L à g/L ; elle ne change pas le classement en mol/L.'),
    ] } },
  { id: 'ksq-ana-equation', domaine: DOM, titre: 'Dissolution et expression de Ks',
    enonce: 'Le chlorure de plomb(II) PbCl₂ est un solide ionique peu soluble : il est formé d’ions Pb²⁺ et Cl⁻.', q: 'Quelle est l’équation de dissolution et l’expression de Ks associées ?', options: [
      V('PbCl₂(s) ⇌ Pb²⁺ + 2 Cl⁻ ; Ks = [Pb²⁺] × [Cl⁻]²', 'L’équation est ajustée (1 Pb²⁺ et 2 Cl⁻ pour un PbCl₂), et chaque concentration est élevée à son coefficient stœchiométrique. Le solide ne figure pas dans Ks.'),
      F('PbCl₂(s) ⇌ Pb²⁺ + 2 Cl⁻ ; Ks = [Pb²⁺] × 2 [Cl⁻]', 'Le coefficient 2 devient un exposant, pas un facteur multiplicatif : Ks = [Pb²⁺] × [Cl⁻]².'),
      F('PbCl₂(s) ⇌ Pb²⁺ + 2 Cl⁻ ; Ks = frac([Pb²⁺] × [Cl⁻]²|[PbCl₂])', 'Le solide n’intervient pas dans l’expression de Ks (son activité vaut 1).'),
      F('PbCl₂(s) ⇌ Pb²⁺ + Cl⁻ ; Ks = [Pb²⁺] × [Cl⁻]', 'L’équation n’est pas ajustée : la formule PbCl₂ contient deux ions chlorure.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('on écrit le produit des concentrations des ions élevées à leurs coefficients, sans le solide', 'C’est la règle générale de l’expression de Ks pour un sel peu soluble.'),
      F('on divise le produit des concentrations des ions par celle du solide, comme pour tout équilibre', 'Le solide n’apparaît pas dans l’expression de Ks.'),
      F('on multiplie chaque concentration par son coefficient stœchiométrique, sans mettre d’exposant', 'Le coefficient est un exposant, pas un facteur.'),
    ] } },
  { id: 'ksq-ana-equation-2', domaine: DOM, titre: 'Ks d’un phosphate',
    enonce: 'Le phosphate de calcium Ca₃(PO₄)₂ est un solide ionique peu soluble, formé d’ions Ca²⁺ et PO₄³⁻.', q: 'Quelle est l’expression de Ks associée à sa dissolution dans l’eau ?', options: [
      F('Ks = [Ca²⁺] × [PO₄³⁻] (sans exposants)', 'Cette écriture ignore les coefficients stœchiométriques de l’équation ajustée.'),
      F('Ks = [Ca²⁺]² × [PO₄³⁻]³', 'Les exposants sont inversés : 3 Ca²⁺ et 2 PO₄³⁻ pour un Ca₃(PO₄)₂.'),
      V('Ks = [Ca²⁺]³ × [PO₄³⁻]²', 'Ca₃(PO₄)₂(s) ⇌ 3 Ca²⁺ + 2 PO₄³⁻ : les coefficients 3 et 2 deviennent les exposants.'),
    ] },
];

export const KSQ_VAL = [
  P({ id: 'ksq-val-expression', domaine: DOM, niveau: 1, titre: 'Expression de Ks de Ag₂CO₃', plausible: false,
    enonce: 'Un élève écrit pour le carbonate d’argent : « Ag₂CO₃(s) ⇌ 2 Ag⁺ + CO₃²⁻, donc Ks = [Ag⁺] × [CO₃²⁻]. »',
    reperes: [['Équation de dissolution', 'Ag₂CO₃(s) ⇌ 2 Ag⁺ + CO₃²⁻'], ['Règle', 'les coefficients stœchiométriques deviennent des exposants dans Ks']],
    estimation: { q: 'Quand on dissout une mole de Ag₂CO₃, combien de moles d’ions Ag⁺ obtient-on ?', aide: 'Lisez le coefficient devant Ag⁺ dans l’équation.', conclusion: 'Il y a 2 Ag⁺ pour un Ag₂CO₃ : la concentration en Ag⁺ doit être élevée au carré dans Ks. L’expression de l’élève n’est pas correcte.', options: [
      F('une mole', 'La formule Ag₂CO₃ contient deux ions argent : on en obtient deux moles.'),
      V('deux moles', 'Le coefficient 2 de l’équation indique 2 Ag⁺ pour un Ag₂CO₃ dissous.'),
      F('on ne peut pas le savoir sans connaître Ks', 'Les proportions sont fixées par l’équation, pas par la valeur de Ks.'),
    ] },
    ver: 'L’équation est correcte, mais Ks = [Ag⁺]² × [CO₃²⁻] : le coefficient 2 de Ag⁺ devient un exposant.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a écrit l’équation de dissolution avec un mauvais sens', 'L’équation de l’élève est correcte et ajustée.'),
      V('il n’a pas tenu compte du coefficient 2 de Ag⁺ dans Ks', 'Chaque concentration est élevée à son coefficient stœchiométrique : [Ag⁺]².'),
      F('il aurait dû diviser par la concentration du solide', 'Le solide ne figure pas dans Ks.'),
    ] }),
  P({ id: 'ksq-val-comparer', domaine: DOM, niveau: 2, titre: 'Ks et solubilité de deux sels', plausible: false,
    enonce: 'Un élève compare Ag₂CO₃ (Ks = 8,1×10⁻¹²) et SrCO₃ (Ks = 7×10⁻¹⁰) : « Le Ks de Ag₂CO₃ est plus petit que celui de SrCO₃, donc Ag₂CO₃ est moins soluble que SrCO₃. »',
    reperes: [['Équation de dissolution de Ag₂CO₃', 'Ag₂CO₃(s) ⇌ 2 Ag⁺ + CO₃²⁻'], ['Équation de dissolution de SrCO₃', 'SrCO₃(s) ⇌ Sr²⁺ + CO₃²⁻']],
    estimation: { q: 'Avec Ks = 8,1×10⁻¹², la solubilité de Ag₂CO₃ est de l’ordre de 10⁻⁴ mol/L (4 s³ = Ks). Avec Ks = 7×10⁻¹⁰, celle de SrCO₃ est de l’ordre de 10⁻⁵ mol/L (s² = Ks). Quel sel est le plus soluble ?', aide: 'Comparez les solubilités s en mol/L, pas directement les valeurs de Ks.', conclusion: 'Ag₂CO₃ (environ 1×10⁻⁴ mol/L) est plus soluble que SrCO₃ (environ 3×10⁻⁵ mol/L) malgré son Ks plus petit : l’affirmation de l’élève n’est pas plausible.', options: [
      F('SrCO₃, car son Ks est le plus grand', 'On compare des Ks de formules différentes : cela ne suffit pas pour classer les solubilités.'),
      V('Ag₂CO₃, environ 5 fois plus soluble', 'Les solubilités s’obtiennent par 4 s³ = Ks et s² = Ks : s(Ag₂CO₃) ≈ 1×10⁻⁴ mol/L, s(SrCO₃) ≈ 3×10⁻⁵ mol/L.'),
      F('ils ont la même solubilité, puisque ce sont deux carbonates', 'Les Ks, et les solubilités, sont différents : la nature de l’anion ne suffit pas.'),
    ] },
    ver: 'Les formules diffèrent (Ag₂CO₃ : Ks = 4 s³ ; SrCO₃ : Ks = s²). s(Ag₂CO₃) = ∛(frac(8,1×10⁻¹²|4)) ≈ 1,3×10⁻⁴ mol/L, s(SrCO₃) = √(7×10⁻¹⁰) ≈ 2,6×10⁻⁵ mol/L : Ag₂CO₃ est environ cinq fois plus soluble.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a confondu Ks avec le quotient de réaction Qr', 'Ks et Qr sont bien distincts, mais l’élève n’a calculé aucun quotient : l’erreur est ailleurs.'),
      F('il pense qu’un Ks plus petit correspond à un sel plus soluble', 'Il raisonne dans le bon sens pour une même forme de formule : l’erreur vient de la comparaison de formules différentes.'),
      V('il compare des Ks de formules différentes', 'Avec des stœchiométries différentes, Ks et s ne se classent pas dans le même ordre.'),
    ] }),
  P({ id: 'ksq-val-dilution', domaine: DOM, niveau: 2, titre: 'Qr juste après un mélange', plausible: false,
    enonce: 'On mélange 20 mL d’une solution d’ions Ca²⁺ à 4,0×10⁻⁴ mol/L et 20 mL d’une solution d’ions F⁻ à 4,0×10⁻⁴ mol/L. Pour CaF₂, Ks = 4,0×10⁻¹¹. Un élève calcule : « Qr = [Ca²⁺] × [F⁻]² = 4,0×10⁻⁴ × (4,0×10⁻⁴)² = 6,4×10⁻¹¹, supérieur à Ks : un précipité se forme. »',
    reperes: [['Ordre de grandeur de Ks pour un sel peu soluble', 'de 10⁻⁹ à 10⁻¹⁶']],
    estimation: { q: 'Juste après le mélange, que valent à peu près les concentrations des ions Ca²⁺ et F⁻ ?', aide: 'Chaque solution est mélangée avec un volume égal d’une autre solution.', conclusion: 'Les concentrations sont divisées par deux (2,0×10⁻⁴ mol/L) : Qr est environ huit fois plus petit que le calcul de l’élève, sous Ks. L’affirmation n’est pas plausible.', options: [
      F('elles restent égales à 4,0×10⁻⁴ mol/L', 'Chaque solution est diluée par l’autre : la quantité d’ions est la même dans un volume deux fois plus grand.'),
      V('elles valent environ 2,0×10⁻⁴ mol/L', 'Le volume est doublé : chaque concentration est divisée par deux.'),
      F('elles valent environ 8,0×10⁻⁴ mol/L', 'Mélanger ne peut pas augmenter une concentration : les ions sont répartis dans un volume plus grand.'),
    ] },
    ver: 'Après le mélange, le volume est doublé : [Ca²⁺] = [F⁻] = 2,0×10⁻⁴ mol/L. Qr = 2,0×10⁻⁴ × (2,0×10⁻⁴)² = 8,0×10⁻¹² : inférieur à Ks (4,0×10⁻¹¹), il n’y a pas de précipité.',
    q2: 'Quelle erreur l’élève a-t-il faite ?',
    options: [
      F('il a oublié le carré sur [F⁻] dans l’expression de Qr', 'Le carré est bien présent dans son calcul : l’erreur porte sur les concentrations utilisées.'),
      V('il a utilisé les concentrations avant le mélange', 'Les concentrations de départ sont divisées par deux après mélange à volumes égaux.'),
      F('il a comparé Qr à Ks dans le mauvais sens pour conclure', 'Il a bien conclu qu’un précipité se forme quand Qr > Ks : l’erreur est dans la valeur de Qr.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const sc = x => NBSP(sci(x, 2));
const eq = s => `${s.f}(s) ⇌ ${s.a > 1 ? s.a + ' ' : ''}${s.cation} + ${s.b > 1 ? s.b + ' ' : ''}${s.anion}`;
export const KSQ_SAPP = [
  {
    id: 'ksq-sapp-melange', masquees: [0, 1], domaine: DOM, titre: 'Un mélange de deux solutions : concentrations et Qr', noms: ['Concentration d’un ion après mélange', 'Quotient de réaction Qr après mélange'],
    gen: () => ({ sel: tire(['SrCO3', 'CaF2']), c1: tire([2.0e-3, 4.0e-3, 6.0e-3, 8.0e-3]), V1: tire([10, 20, 30]), c2: tire([2.0e-3, 4.0e-3, 6.0e-3, 8.0e-3]), V2: tire([10, 20, 40]) }),
    build: epure((p, q) => {
      const s = SELS[p.sel], m = apresMelange(p.c1, p.V1, p.c2, p.V2), Q = qr(s, m.c1, m.c2);
      const tokens = {
        eq: tok(eq(s), 'Équation de dissolution du sel', 0, ''), Ks: tok(sc(s.Ks), 'Constante Ks du sel à 25 °C', s.Ks, ''),
        c1: tok(`${sc(p.c1)} mol/L`, `Concentration de la solution d’ions ${s.cation}`, p.c1, 'mol/L'), V1: tok(`${p.V1} mL`, `Volume de la solution d’ions ${s.cation}`, p.V1, 'mL'),
        c2: tok(`${sc(p.c2)} mol/L`, `Concentration de la solution d’ions ${s.anion}`, p.c2, 'mol/L'), th: tok('25 °C', 'Température du mélange', 25, '°C'), V2: tok(`${p.V2} mL`, `Volume de la solution d’ions ${s.anion}`, p.V2, 'mL'),
      };
      const debut = ['On mélange ', T('V1'), ' d’une solution d’ions ', s.cation, ' à ', T('c1'), ' et ', T('V2'), ' d’une solution d’ions ', s.anion, ' à ', T('c2'), '. Équation de dissolution : ', T('eq'), ', avec Ks = ', T('Ks'), ' à ', T('th'), '. '];
      if (q === 0) return { tokens, derivees: [`c (${s.cation}) après mélange = frac(c1 × V1|V1 + V2)`], texte: [...debut, 'Quelle est la concentration des ions ', s.cation, ' juste après le mélange, en mol/L ?'], utiles: ['c1', 'V1', 'V2'],
        raisons: { c2: `La concentration de l’autre solution ne sert pas pour les ions ${s.cation}.`, Ks: 'Ks ne sert pas à calculer une concentration après dilution : il sert ensuite à juger.', eq: 'L’équation n’intervient pas dans une dilution.', th: 'La température ne change pas le calcul d’une dilution.' },
        cherche: { bonne: `La concentration en ions ${s.cation} après mélange (en mol/L)`, faux: ['Le quotient de réaction Qr', 'La solubilité du sel (en mol/L)', 'La quantité d’ions du mélange (en mol)'] },
        manque: null, solution: { txt: `c (${s.cation}) = frac(c1 × V1|V1 + V2)`, val: m.c1, u: 'mol/L' } };
      return { tokens, derivees: [`c (${s.cation}) = frac(c1 × V1|V1 + V2)`, `c (${s.anion}) = frac(c2 × V2|V1 + V2)`, 'Qr = produit des concentrations à la puissance des coefficients'], texte: [...debut, 'Quel est le quotient de réaction Qr juste après le mélange ?'], utiles: ['c1', 'V1', 'c2', 'V2', 'eq'],
        raisons: { Ks: 'Ks sert ensuite à comparer Qr, pas à le calculer.', th: 'La température est celle de la table de Ks : elle n’intervient pas dans Qr.' },
        cherche: { bonne: 'Le quotient de réaction Qr juste après le mélange', faux: ['La solubilité du sel (en mol/L)', 'La constante Ks du sel', 'La masse de précipité formée (en g)'] },
        manque: null, solution: { txt: `Qr = [${s.cation}]${s.a > 1 ? sup(s.a) : ''} × [${s.anion}]${s.b > 1 ? sup(s.b) : ''}`, val: Q, u: '' } };
    }),
  },
  {
    id: 'ksq-sapp-solubilite', masquees: [0, 1], domaine: DOM, titre: 'De Ks à la solubilité, en mol/L puis en g/L', noms: ['Solubilité en mol/L', 'Solubilité en g/L'],
    gen: () => ({ sel: tire(['CuI', 'CaF2', 'Ag2CO3', 'SrCO3']) }),
    build: epure((p, q) => {
      const s = SELS[p.sel], so = solubilite(s), g = solubiliteGL(s);
      const tokens = {
        eq: tok(eq(s), 'Équation de dissolution du sel', 0, ''), Ks: tok(sc(s.Ks), 'Constante Ks du sel à 25 °C', s.Ks, ''), M: tok(`${String(s.M).replace('.', ',')} g/mol`, 'Masse molaire du sel', s.M, 'g/mol'), th: tok('25 °C', 'Température de la solution', 25, '°C'), V: tok('250 mL', 'Volume de solution saturée', 250, 'mL'),
      };
      const debut = ['On prépare ', T('V'), ' de solution saturée du sel ', s.f, ', qui se dissout selon ', T('eq'), ', avec Ks = ', T('Ks'), ' à ', T('th'), '. Masse molaire du sel : ', T('M'), '. '];
      if (q === 0) return { tokens, derivees: [`s : Ks = ${s.a === 1 && s.b === 1 ? 's²' : '4 s³'}`], texte: [...debut, 'Quelle est la solubilité s de ce sel, en mol/L ?'], utiles: ['eq', 'Ks'],
        raisons: { M: 'La masse molaire sert seulement à passer de mol/L à g/L.', th: 'La température est celle de la table de Ks : elle ne sert pas dans le calcul.', V: 'Une solubilité ne dépend pas du volume de solution préparé.' },
        cherche: { bonne: 'La solubilité s (en mol/L)', faux: ['La solubilité en g/L', 'La concentration saturée de l’ion le plus concentré (en mol/L)', 'Le quotient de réaction Qr'] },
        manque: null, solution: { txt: s.a === 1 && s.b === 1 ? 's = sqrt(Ks)' : 's = ∛(frac(Ks|4))', val: so, u: 'mol/L' } };
      return { tokens, derivees: [`s (mol/L) : Ks = ${s.a === 1 && s.b === 1 ? 's²' : '4 s³'}`, 's (g/L) = s (mol/L) × M'], texte: [...debut, 'Quelle est la solubilité s de ce sel, en g/L ?'], utiles: ['eq', 'Ks', 'M'],
        raisons: { th: 'La température est celle de la table de Ks : elle ne sert pas dans le calcul.', V: 'Une solubilité ne dépend pas du volume de solution préparé.' },
        cherche: { bonne: 'La solubilité en g/L', faux: ['La solubilité en mol/L', 'La masse de sel pour 100 mL de solution (en g)', 'La concentration massique de l’ion cation (en g/L)'] },
        manque: null, solution: { txt: 's (g/L) = s (mol/L) × M', val: g, u: 'g/L' } };
    }),
  },
];
