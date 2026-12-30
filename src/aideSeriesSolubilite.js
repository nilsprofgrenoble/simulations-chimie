// « L'aide qui s'efface » : TSTL (SPCL, chimie), solubilité, K_s, précipitation et température. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner, sci, molL } from './aideOutils.js';

const SOLIDES = {
  AgCl: { nom: 'chlorure d’argent', M: 143.3, Ks: 1.8e-10, cation: 'Ag⁺', anion: 'Cl⁻', na: 1 },
  AgBr: { nom: 'bromure d’argent', M: 187.8, Ks: 5.0e-13, cation: 'Ag⁺', anion: 'Br⁻', na: 1 },
  BaSO4: { nom: 'sulfate de baryum', M: 233.4, Ks: 1.1e-10, cation: 'Ba²⁺', anion: 'SO₄²⁻', na: 1, f: 'BaSO₄' },
  CaCO3: { nom: 'carbonate de calcium', M: 100.1, Ks: 3.4e-9, cation: 'Ca²⁺', anion: 'CO₃²⁻', na: 1, f: 'CaCO₃' },
  PbI2: { nom: 'iodure de plomb', M: 461.0, Ks: 9.8e-9, cation: 'Pb²⁺', anion: 'I⁻', na: 2, f: 'PbI₂' },
  CaF2: { nom: 'fluorure de calcium', M: 78.1, Ks: 3.5e-11, cation: 'Ca²⁺', anion: 'F⁻', na: 2, f: 'CaF₂' },
  PbCl2: { nom: 'chlorure de plomb', M: 278.1, Ks: 1.7e-5, cation: 'Pb²⁺', anion: 'Cl⁻', na: 2, f: 'PbCl₂' },
};
const formuleDe = c => SOLIDES[c].f || c;
const deux = s => (s.na === 2 ? '2 ' : '');
const equation = c => { const s = SOLIDES[c]; return `${formuleDe(c)}(s) ⇌ ${s.cation} + ${deux(s)}${s.anion}`; };
const carre = na => (na === 2 ? '²' : '');
const expression = s => `K_s = [${s.cation}] × [${s.anion}]${carre(s.na)}`;

const ks = {
  id: 'ks', court: 'K_s', titre: 'Écrire la dissolution et K_s',
  cas: ['AgCl', 'PbI2', 'BaSO4', 'CaF2', 'CaCO3', 'PbCl2', 'AgBr'].map((c, k) => ({ c, k })),
  faire({ c, k }) {
    const s = SOLIDES[c], F = formuleDe(c), ions = `${s.cation} et ${deux(s)}${s.anion}`;
    const fauxIons = s.na === 2 ? `${s.cation} et 1 ${s.anion}` : `${s.cation} et 2 ${s.anion}`;
    const fauxEq = s.na === 2 ? `${F}(s) ⇌ ${s.cation} + ${s.anion}₂` : `${s.cation} + ${s.anion} ⇌ ${F}(s)`;
    const fauxEq2 = `${F}(aq) → ${F}(s)`;
    const exprs = s.na === 2
      ? [expression(s), `K_s = [${s.cation}] × [${s.anion}]`, `K_s = [${s.cation}] × 2 [${s.anion}]`]
      : [expression(s), `K_s = [${s.cation}] + [${s.anion}]`, `K_s = [${F}] / ([${s.cation}] × [${s.anion}])`];
    return {
      enonce: `${/^[aeiou]/.test(s.nom) ? 'L’' : 'Le '}${s.nom}, ${F}, est un solide ionique peu soluble dans l’eau. Écrivez sa dissolution et l’expression de son produit de solubilité K_s.`,
      schema: { type: 'becher', solide: F, depot: 'ions', textes: [['ions', ions, 'ions'], ['', expression(s), 'ks']] },
      lignes: [
        choix('ions', 'Les ions libérés', 'En se dissolvant, une entité du solide libère :', tourner([ions, fauxIons, `${F} seulement`], k), ions, 'La formule du solide doit être électriquement neutre : comptez les charges.'),
        choix('equation', 'L’équation de dissolution', 'L’équation de dissolution est :', tourner([equation(c), fauxEq, fauxEq2], k + 1), equation(c), 'Le solide est à gauche, les ions dissous à droite, avec leurs coefficients.'),
        choix('ks', 'L’expression de K_s', 'À l’équilibre, le produit de solubilité s’écrit :', tourner(exprs, k + 2), expression(s), 'Le solide n’apparaît pas ; chaque concentration est à la puissance de son coefficient.'),
        choix('dim', 'Ce qui change K_s', 'K_s change si l’on change :', tourner(['la température', 'la masse de solide au fond', 'le volume d’eau'], k), 'la température', 'K_s est une constante d’équilibre.'),
      ],
    };
  },
};

const qr = {
  id: 'qr', court: 'Précipité ?', titre: 'Un précipité va-t-il se former ?',
  cas: [['AgCl', 3, 3], ['BaSO4', 6, 6], ['CaCO3', 3, 4], ['AgBr', 7, 7], ['PbI2', 3, 3], ['AgCl', 6, 6], ['PbI2', 2, 2]].map(([c, a, b], k) => ({ c, a, b, k })),
  faire({ c, a, b, k }) {
    const s = SOLIDES[c], F = formuleDe(c), M = 10 ** -a, X = 10 ** -b, Q = M * X ** s.na, oui = Q > s.Ks;
    const conc = x => `${s.cation} : ${molL(x.M)} et ${s.anion} : ${molL(x.X)}`;
    const bon = conc({ M, X });
    return {
      enonce: `On mélange des volumes égaux d’une solution contenant ${s.cation} à ${molL(2 * M)} et d’une solution contenant ${s.anion} à ${molL(2 * X)}. Pour ${F}, K_s = ${sci(s.Ks)}. Se forme-t-il un précipité ?`,
      schema: { type: 'becher', solide: F, depot: oui ? 'fin' : null, textes: [['', `K_s = ${sci(s.Ks)}`, null], ['Q_r', sci(Q), 'qr'], ['', oui ? 'Q_r > K_s' : 'Q_r < K_s', 'comparer']] },
      lignes: [
        choix('dilution', 'Les concentrations après mélange', 'Juste après le mélange, les concentrations sont :', tourner([bon, conc({ M: 2 * M, X: 2 * X }), conc({ M: 4 * M, X: 4 * X })], k), bon, 'Le volume a doublé et la quantité de matière n’a pas changé.'),
        choix('qr', 'Le quotient de réaction', `Q_r = [${s.cation}] × [${s.anion}]${carre(s.na)} vaut :`, tourner([sci(Q), sci(Q * 2 ** (1 + s.na)), sci(s.na === 2 ? M * X : M + X)], k + 1), sci(Q), 'Utilisez les concentrations après mélange, chacune à la puissance de son coefficient.'),
        choix('comparer', 'La comparaison', `On compare Q_r à K_s = ${sci(s.Ks)} :`, ['Q_r > K_s', 'Q_r < K_s'], oui ? 'Q_r > K_s' : 'Q_r < K_s', 'Comparez d’abord les puissances de dix.'),
        choix('fin', 'La conclusion', 'Dans le bécher :', ['un précipité se forme', 'tout reste dissous'], oui ? 'un précipité se forme' : 'tout reste dissous', 'Le précipité apparaît quand il y a trop d’ions : Q_r plus grand que K_s.'),
      ],
    };
  },
};

const solubilite = {
  id: 'solubilite', court: 'Solubilité', titre: 'Calculer une solubilité à partir de K_s',
  cas: ['AgCl', 'BaSO4', 'CaF2', 'CaCO3', 'PbI2', 'AgBr', 'PbCl2'].map((c, k) => ({ c, k })),
  faire({ c, k }) {
    const s = SOLIDES[c], F = formuleDe(c), sol = s.na === 2 ? Math.cbrt(s.Ks / 4) : Math.sqrt(s.Ks), mg = arrondi(sol) * s.M * 1000, M = ecrire(s.M, 3, 4), texte = ecrire(mg, 2, 3);
    const rel = s.na === 2 ? 'K_s = 4 s³' : 'K_s = s²';
    return {
      enonce: `Pour ${/^[aeiou]/.test(s.nom) ? 'l’' : 'le '}${s.nom} ${F} : K_s = ${sci(s.Ks)} et M = ${M}${NB}g/mol. Calculez sa solubilité dans l’eau pure, puis sa solubilité massique en mg/L (on néglige les réactions acido-basiques des ions).`,
      schema: { type: 'becher', solide: F, depot: 'ion', textes: [['s', molL(sol), 's'], ['s massique', `${texte} mg/L`, 'massique']] },
      lignes: [
        choix('rel', 'La relation entre K_s et s', `On dissout s mol de ${F} par litre : ${equation(c)}. Alors :`, tourner(['K_s = s²', 'K_s = 4 s³', 'K_s = s'], k), rel, s.na === 2 ? `[${s.cation}] = s et [${s.anion}] = 2s, à reporter dans ${expression(s)}.` : `[${s.cation}] = s et [${s.anion}] = s.`),
        choix('s', 'La solubilité molaire', 'La solubilité s vaut :', tourner([molL(sol), molL(s.na === 2 ? Math.sqrt(s.Ks) : s.Ks / 2), molL(s.Ks)], k + 1), molL(sol), s.na === 2 ? 's est la racine cubique de K_s / 4.' : 's est la racine carrée de K_s.'),
        nombre('massique', 'La solubilité massique', { avant: `s massique = ${sci(sol)} × ${M} × 1000 =`, vrai: mg, texte, unite: 'mg/L', aide: `Multipliez s par M : vous obtenez des g/L, à convertir en mg/L (× 1000).`, pieges: [[mg / 1000, 'Ce résultat est en g/L : on demande des mg/L.']] }),
        choix('commun', 'Avec un ion déjà présent', `Dans une eau qui contient déjà des ions ${s.anion}, la solubilité est :`, ['plus grande', 'la même', 'plus petite'], 'plus petite', 'K_s ne change pas : s’il y a déjà beaucoup d’anions, il faut moins de cations.'),
      ],
    };
  },
};

const HYDROXYDES = {
  'Mg²⁺': { f: 'Mg(OH)₂', k: 2, Ks: 5.6e-12 }, 'Cu²⁺': { f: 'Cu(OH)₂', k: 2, Ks: 2.2e-20 }, 'Fe³⁺': { f: 'Fe(OH)₃', k: 3, Ks: 2.8e-39 },
  'Fe²⁺': { f: 'Fe(OH)₂', k: 2, Ks: 4.9e-17 }, 'Zn²⁺': { f: 'Zn(OH)₂', k: 2, Ks: 3.0e-17 }, 'Ni²⁺': { f: 'Ni(OH)₂', k: 2, Ks: 5.5e-16 }, 'Al³⁺': { f: 'Al(OH)₃', k: 3, Ks: 3.0e-34 },
};
const debut = (ion, c) => { const h = HYDROXYDES[ion], oh = (h.Ks / c) ** (1 / h.k); return { ...h, oh, pH: 14 + Math.log10(oh) }; };
const exposantDe = k => (k === 3 ? '³' : '²');

const ph = {
  id: 'ph', court: 'pH de précipitation', titre: 'À partir de quel pH l’hydroxyde précipite-t-il ?',
  cas: ['Mg²⁺', 'Cu²⁺', 'Fe³⁺', 'Fe²⁺', 'Zn²⁺', 'Ni²⁺', 'Al³⁺'].map((ion, k) => ({ ion, k })),
  faire({ ion, k }) {
    const c = 0.01, h = debut(ion, c), e = exposantDe(h.k), texte = h.pH.toFixed(2).replace('.', ',');
    const rel = `[HO⁻]${e} = K_s / [${ion}]`;
    return {
      enonce: `Une solution contient des ions ${ion} à ${molL(c)}. Pour ${h.f}, K_s = ${sci(h.Ks)}, et K_e = 1,0×10⁻¹⁴. On augmente le pH : à partir de quel pH (sans unité) le précipité apparaît-il ?`,
      schema: { type: 'axe', marques: [[h.pH, `pH = ${h.pH.toFixed(1).replace('.', ',')}`, 'ph']], zones: [[h.pH, 14, `${h.f}(s)`, 'sens']] },
      lignes: [
        choix('rel', 'La condition d’apparition', 'Quand le précipité apparaît, Q_r = K_s, donc :', tourner([rel, `[HO⁻] = K_s / [${ion}]`, `[HO⁻]${e} = K_s × [${ion}]`], k), rel, `K_s = [${ion}] × [HO⁻]${e} : isolez [HO⁻]${e}.`),
        choix('oh', 'La concentration en HO⁻', 'On en déduit [HO⁻] :', tourner([molL(h.oh), molL(h.Ks / c), molL(h.Ks ** (1 / h.k))], k + 1), molL(h.oh), `Divisez K_s par [${ion}], puis prenez la racine ${h.k === 3 ? 'cubique' : 'carrée'}.`),
        nombre('ph', 'Le pH de début de précipitation', { avant: `pH = 14 + log ${sci(h.oh)} =`, vrai: h.pH, texte, unite: 'sans unité', aide: 'pH = 14 + log [HO⁻] à 25 °C.', pieges: [[14 - h.pH, 'Vous avez calculé pOH : le pH vaut 14 − pOH.']] }),
        choix('sens', 'De quel côté ?', `Le précipité ${h.f} existe :`, ['au-dessus de ce pH', 'au-dessous de ce pH'], 'au-dessus de ce pH', 'Plus le pH est grand, plus il y a d’ions HO⁻.'),
      ],
    };
  },
};

const separer = {
  id: 'separer', court: 'Séparer', titre: 'Séparer deux cations en réglant le pH',
  // debutB : pH de début du second ; finA : pH où le premier est entièrement précipité (concentrations 1,0×10⁻² mol/L)
  cas: [['Fe³⁺', 'Mg²⁺'], ['Cu²⁺', 'Mg²⁺'], ['Fe³⁺', 'Ni²⁺'], ['Al³⁺', 'Mg²⁺'], ['Fe³⁺', 'Zn²⁺'], ['Cu²⁺', 'Ni²⁺'], ['Fe³⁺', 'Fe²⁺']].map(([A, B], k) => ({ A, B, k })),
  faire({ A, B, k }) {
    const a = debut(A, 0.01), b = debut(B, 0.01), finA = debut(A, 1e-5).pH;
    const v = x => x.toFixed(1).replace('.', ','), bas = Math.ceil(finA * 10) / 10, haut = Math.floor(b.pH * 10) / 10;
    const milieu = (bas + haut) / 2, choisi = v(milieu), trop = v(b.pH + 1.2), peu = v(Math.max(0.3, a.pH - 1));
    const zones = [[a.pH, 14, `${a.f}(s)`, 'premier'], [b.pH, 14, `${b.f}(s)`, 'reste']];
    const pieges = tourner([choisi, trop, peu], k);
    return {
      enonce: `Une solution contient des ions ${A} et ${B}, à ${molL(0.01)} chacun. ${a.f} commence à précipiter à pH ${v(a.pH)} et ${A} a disparu de la solution à pH ${v(finA)}. ${b.f} commence à précipiter à pH ${v(b.pH)}. Comment les séparer ?`,
      schema: { type: 'axe', marques: [[a.pH, `${A} ${v(a.pH)}`, null], [b.pH, `${B} ${v(b.pH)}`, null], [milieu, `pH ${choisi}`, 'choisir']], zones },
      lignes: [
        choix('premier', 'Qui précipite en premier ?', 'Quand on ajoute de la soude, précipite d’abord :', tourner([a.f, b.f], k), a.f, 'Le premier à précipiter est celui qui a le plus petit pH de début.'),
        choix('choisir', 'Le pH à choisir', 'Pour ne précipiter que lui, et entièrement, on règle le pH à :', pieges.map(x => `pH ${x}`), `pH ${choisi}`, `Il faut être après ${v(finA)} et avant ${v(b.pH)}.`),
        choix('reste', 'Après filtration', 'Le filtrat contient encore les ions :', tourner([B, A, `${A} et ${B}`], k + 1), B, 'Le solide retenu par le filtre a emporté le premier cation.'),
        choix('ensuite', 'Récupérer le second', `Pour faire précipiter ${B}, on doit ensuite :`, tourner(['augmenter le pH', 'diminuer le pH', 'ajouter de l’eau'], k + 2), 'augmenter le pH', `${b.f} apparaît au-dessus de pH ${v(b.pH)}.`),
      ],
    };
  },
};

// solubilités en g pour 100 g d'eau (valeurs arrondies de tables usuelles)
const recristalliser = {
  id: 'recristallisation', court: 'Recristallisation', titre: 'Recristalliser par refroidissement',
  cas: [
    { nom: 'nitrate de potassium', m: 90, sc: 169, sf: 32 }, { nom: 'nitrate de potassium', m: 50, sc: 110, sf: 21, Tc: 60, Tf: 10 },
    { nom: 'acide benzoïque', m: 5.0, sc: 6.8, sf: 0.29, Tc: 95 }, { nom: 'sulfate de cuivre pentahydraté', m: 70, sc: 84, sf: 32 },
    { nom: 'nitrate de potassium', m: 80, sc: 169, sf: 64, Tf: 40 }, { nom: 'acétanilide', m: 4.5, sc: 5.5, sf: 0.54, Tc: 100 }, { nom: 'nitrate de potassium', m: 100, sc: 110, sf: 32, Tc: 60 },
  ],
  faire({ nom, m, sc, sf, Tc = 80, Tf = 20 }) {
    const g = x => ecrire(x, 2, 3), eau = m / sc * 100, reste = sf * eau / 100, cristaux = arrondi(m - reste), rdt = cristaux / m * 100;
    return {
      enonce: `Solubilité ${/^[aeiou]/.test(nom) ? 'de l’' : 'du '}${nom} pour 100${NB}g d’eau : ${g(sc)}${NB}g à ${Tc}${NB}°C et ${g(sf)}${NB}g à ${Tf}${NB}°C. On veut recristalliser ${g(m)}${NB}g de ce solide : on le dissout dans le minimum d’eau à ${Tc}${NB}°C, puis on refroidit à ${Tf}${NB}°C. Donnez les masses en g et le rendement en %.`,
      schema: { type: 'recrist', Tc, Tf, sc, sf },
      lignes: [
        nombre('eau', 'La masse d’eau minimale', { avant: `m_eau = ${g(m)} × 100 / ${g(sc)} =`, vrai: eau, texte: g(eau), unite: 'g', aide: `Il faut 100 g d’eau pour ${g(sc)} g de solide à chaud : faites une proportion.`, pieges: [[m / sf * 100, 'Vous avez pris la solubilité à froid : on dissout à chaud.']] }),
        nombre('froid', 'Ce qui reste dissous à froid', { avant: `masse restée dissoute = ${g(sf)} × ${g(eau)} / 100 =`, vrai: reste, texte: g(reste), unite: 'g', aide: `À ${Tf} °C, 100 g d’eau gardent ${g(sf)} g : ramenez à votre masse d’eau.`, pieges: [[sf, 'C’est la valeur pour 100 g d’eau : vous en avez moins (ou plus).']] }),
        nombre('cristaux', 'La masse de cristaux', { avant: `m_cristaux = ${g(m)} − ${g(reste)} =`, vrai: cristaux, texte: g(cristaux), unite: 'g', aide: 'Ce qui ne peut plus rester dissous se dépose.' }),
        nombre('rdt', 'Le rendement', { avant: `rendement = ${g(cristaux)} / ${g(m)} × 100 =`, vrai: rdt, texte: g(rdt), unite: '%', aide: 'Masse récupérée divisée par masse introduite, fois 100.' }),
      ],
    };
  },
};

export const SOLUBILITE_TSTL = { id: 'tstl-solubilite', sur: 'TSTL · Solubilité et précipitation', familles: [ks, qr, solubilite, ph, separer, recristalliser] };
