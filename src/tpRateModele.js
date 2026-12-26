// ====================================================
//  MODÈLE DU « TP RATÉ » : la courbe d'un groupe est anormale, l'élève rejoue la manipulation avec une erreur et cherche celle qui la reproduit.
//  Un JEU = une manipulation (axes, courbe normale), ses ERREURS (chacune avec quatre tailles au plus) et ses DOSSIERS (une erreur, une taille).
//  calcul(o) : x → y, où o = {} pour la manipulation réussie, ou les effets d'une erreur (err.effet(taille)).
//  Aucune dépendance à React : tout est vérifié par tpRateModele.test.mjs, en particulier que chaque dossier n'a qu'une seule solution.
// ====================================================
import { pH } from './simulations/acidesBasesModele.js';
import { sigmaTitrage } from './simulations/conductimetrieModele.js';

export const nb = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
const N = '\u00a0';
const pc = t => `${Math.round(t * 100)}${N}%`;

// ---------- titrage pH-métrique d'un acide faible par la soude (volumes en mL, concentrations en mol/L) ----------
// o.bulle : volume lu mais non versé, au début ; o.dil : part d'eau dans la soude ; o.pip : part d'eau dans la prise d'essai ; o.dec : décalage du pH-mètre ; o.eau : eau ajoutée
export const courbePH = ({ Ca, Va, Cb, pKa, eau }) => (o = {}) => {
  const n = Ca * Va * (1 - (o.pip || 0)), cb = Cb * (1 - (o.dil || 0)), V0 = Va + (o.eau ?? eau);
  return V => { const v = Math.max(0, V - (o.bulle || 0)), Vt = V0 + v; return pH({ C: n / Vt, pKas: [pKa], cb: cb * v / Vt }) + (o.dec || 0); };
};
// ---------- titrage potentiométrique du fer(II) par le cérium(IV) : potentiel de la solution, en volts ----------
// Conservation des électrons échangés, relation de Nernst avec 0,06 V ; TRACE : part de fer(III) toujours présente dans une solution de fer(II)
export const E_FE = 0.68, E_CE = 1.44, E_REF = 0.24, TRACE = 0.01;
export const courbeE = ({ Ca, Va, Cb }) => (o = {}) => {
  const n0 = Ca * Va, n = n0 * (1 + TRACE), ox0 = n0 * (TRACE + (o.oxy || 0)), cb = Cb * (1 - (o.dil || 0));
  return V => {
    const ce = cb * Math.max(0, V - (o.bulle || 0));
    let a = 0, b = 2;
    for (let i = 0; i < 60; i++) {
      const E = (a + b) / 2, fe3 = n / (1 + 10 ** ((E_FE - E) / 0.06)), ce3 = ce / (1 + 10 ** ((E - E_CE) / 0.06));
      if (fe3 - ox0 > ce3) b = E; else a = E;
    }
    return (a + b) / 2 - (o.ref || 0);
  };
};
// ---------- droite d'étalonnage au spectrophotomètre (concentration en mg/L) ----------
// o.a0 : absorbance ajoutée partout ; o.mere : solide perdu ; o.fiole, o.doigt : un seul étalon touché (C = CIBLE) ; o.par : part de lumière parasite
export const CIBLE = 60;
export const courbeA = ({ k }) => (o = {}) => C => {
  const seul = Math.abs(C - CIBLE) < 1e-9;
  const A = k * C * (1 - (o.mere || 0)) * (seul ? 1 - (o.fiole || 0) : 1), s = o.par || 0;
  return -Math.log10((10 ** -A + s) / (1 + s)) + (o.a0 || 0) + (seul ? o.doigt || 0 : 0);
};

// Abscisse où la courbe monte le plus vite (équivalence d'un titrage)
export function volumeSaut(f, xMax) {
  let m = -Infinity, x = 0;
  for (let i = 0; i < xMax * 20; i++) { const d = f((i + 1) / 20) - f(i / 20); if (d > m + 1e-9) { m = d; x = (i + 0.5) / 20; } }
  return x;
}
const moyenne = (f, a, b) => { let s = 0; for (let i = 0; i <= 20; i++) s += f(a + (b - a) * i / 20); return s / 21; };

// ---------- repères comparés entre l'essai de l'élève et la courbe du groupe ----------
// mesure(f) : un nombre ; tol : écart en dessous duquel les deux courbes sont confondues à l'œil ; plus / moins : ce que l'élève voit si son essai est au-dessus / en dessous
const reperesTitrage = (xMax, yTol, yNom) => [
  { nom: 'Le début', mesure: f => moyenne(f, 0.5, 3), tol: yTol, plus: `votre ${yNom} est trop haut.`, moins: `votre ${yNom} est trop bas.` },
  { nom: 'Le saut', mesure: f => volumeSaut(f, xMax), tol: 0.12, plus: 'votre saut arrive trop tard.', moins: 'votre saut arrive trop tôt.' },
  { nom: 'La fin', mesure: f => moyenne(f, xMax - 3, xMax), tol: yTol, plus: `votre ${yNom} est trop haut.`, moins: `votre ${yNom} est trop bas.` },
];
const REPERES_DROITE = [
  { nom: 'Le point à 0 mg/L', mesure: f => f(0), tol: 0.03, plus: 'votre point est trop haut.', moins: 'votre point est trop bas.' },
  { nom: `Le point à ${CIBLE} mg/L`, mesure: f => f(CIBLE), tol: 0.03, plus: 'votre point est trop haut.', moins: 'votre point est trop bas.' },
  { nom: 'Le point à 100 mg/L', mesure: f => f(100), tol: 0.03, plus: 'votre point est trop haut.', moins: 'votre point est trop bas.' },
];
export const comparer = (jeu, essai, groupe) => jeu.reperes.map(r => {
  const d = r.mesure(essai) - r.mesure(groupe), ok = Math.abs(d) <= r.tol;
  return { nom: r.nom, ok, txt: ok ? 'c’est bon.' : d > 0 ? r.plus : r.moins };
});

// ---------- questions posées une fois l'erreur trouvée ----------
const Q_CONC = quoi => ({ q: `Que vaut alors la concentration ${quoi} trouvée par ce groupe ?`, options: ['Elle est trop petite', 'Elle est juste', 'Elle est trop grande'] });

// ---------- erreurs des titrages ----------
const TAILLES_DIL = [0.1, 0.15, 0.2, 0.25];
const bulle = quoi => ({ id: 'bulle', dessin: 'bulle', nom: 'Bulle d’air sous le robinet de la burette', tailles: [0.5, 1, 1.5, 2], effet: t => ({ bulle: t }), reglage: 'Volume de la bulle', dire: t => `${nb(t)}${N}mL`,
  ...Q_CONC(quoi), bonne: 2,
  aide: 'Le volume lu à l’équivalence est-il plus grand ou plus petit que le volume vraiment versé ?',
  expl: 'Au premier ajout, la bulle s’échappe : le niveau baisse dans la burette, mais ce volume n’arrive pas dans le bécher. Toute la courbe est décalée vers la droite, et la concentration calculée est trop grande.',
  geste: 'Avant de régler le zéro, ouvrir le robinet en grand pour chasser la bulle.' });
const burette = (quoi, titrant, autre) => ({ id: 'burette', dessin: 'burette', nom: 'Burette rincée à l’eau, mais pas avec le titrant', tailles: TAILLES_DIL, effet: t => ({ dil: t }), reglage: 'Part d’eau dans la burette', dire: pc,
  ...Q_CONC(quoi), bonne: 2,
  aide: `${titrant} est diluée : en faut-il plus ou moins pour atteindre l’équivalence ?`,
  expl: `L’eau restée dans la burette dilue le titrant. Il faut en verser plus : la courbe est étirée vers la droite. Le calcul utilise la concentration de l’étiquette, donc le résultat est trop grand. ${autre}`,
  geste: 'Rincer la burette à l’eau distillée, puis avec le titrant.' });
const erreursPH = quoi => [
  burette(quoi, 'La soude', 'Un bécher rincé avec la solution à titrer donnerait presque la même courbe : pour trancher, on refait le titrage.'),
  { id: 'pipette', dessin: 'pipette', nom: 'Pipette rincée à l’eau, mais pas avec la solution à titrer', tailles: TAILLES_DIL, effet: t => ({ pip: t }), reglage: 'Part d’eau dans la prise d’essai', dire: pc,
    ...Q_CONC(quoi), bonne: 0,
    aide: 'Il y a moins d’acide dans le bécher : le volume à l’équivalence est-il plus grand ou plus petit ?',
    expl: 'L’eau restée dans la pipette dilue la prise d’essai : il y a moins d’acide dans le bécher. L’équivalence arrive plus tôt, et la concentration calculée est trop petite.',
    geste: 'Rincer la pipette jaugée à l’eau distillée, puis avec la solution à prélever.' },
  bulle(quoi),
  { id: 'ph', dessin: 'ph', nom: 'pH-mètre mal étalonné', tailles: [-1, -0.5, 0.5, 1], effet: t => ({ dec: t }), reglage: 'Décalage du pH-mètre', dire: t => `${t > 0 ? '+' : ''}${nb(t)}`,
    q: 'Quel résultat de ce groupe est faux ?', options: ['Le volume à l’équivalence', 'La concentration de l’acide', 'Le pKa lu à la demi-équivalence'], bonne: 2,
    aide: 'Le saut a-t-il changé de place ? Le pH lu est-il exact ?',
    expl: 'Toutes les valeurs de pH sont décalées de la même façon. Le saut reste à sa place : le volume à l’équivalence et la concentration sont justes. Un pKa lu sur cette courbe serait faux.',
    geste: 'Étalonner le pH-mètre avec deux solutions tampons avant de commencer.' },
  { id: 'eau', dessin: 'eau', nom: 'Trop d’eau ajoutée dans le bécher', tailles: [80, 150, 300], effet: t => ({ eau: t }), reglage: 'Eau ajoutée', dire: t => `${t}${N}mL`,
    ...Q_CONC(quoi), bonne: 1,
    aide: 'L’eau ajoutée change-t-elle la quantité d’acide présente dans le bécher ?',
    expl: 'L’eau ne change pas la quantité d’acide : l’équivalence reste à la même place, et la concentration trouvée est juste. Le saut est seulement moins haut, donc un peu moins facile à repérer.',
    geste: 'Ajouter juste assez d’eau pour que la sonde soit immergée. Ce volume n’a pas besoin d’être précis.' },
];
const jeuPH = ({ cle, acide, quoi, p, xMax, dossiers }) => ({ cle, type: 'courbe', xMax, yMax: 14, pasX: 5, pasY: 2, nomX: 'volume de soude lu sur la burette (mL)', nomY: 'pH', pas: 0.5,
  calcul: courbePH(p), reperes: reperesTitrage(xMax, 0.1, 'pH'), erreurs: erreursPH(quoi), dossiers, VE: p.Ca * p.Va / p.Cb, uSaut: 'V_E',
  situation: `On titre ${nb(p.Va)}${N}mL d’${acide} par la soude, en suivant le pH.`,
  hypotheses: [`Données : prise d’essai de ${nb(p.Va)}${N}mL, acide à ${nb(p.Ca, 3)}${N}mol/L, soude à ${nb(p.Cb, 3)}${N}mol/L, ${p.eau}${N}mL d’eau ajoutée, pKa = ${nb(p.pKa)}. Situation inventée.`,
    'pH calculé à 25 °C pour des solutions diluées ; volumes additifs.',
    'Une seule erreur à la fois. Le pH-mètre mal étalonné décale toutes les valeurs du même écart.'] });

export const JEU_1STL = jeuPH({ cle: 'tit1-tp-rate-v1', acide: 'acide méthanoïque', quoi: 'de l’acide', xMax: 20, p: { Ca: 0.1, Va: 10, Cb: 0.1, pKa: 3.8, eau: 40 },
  dossiers: [['bulle', 3], ['ph', 3], ['pipette', 2], ['eau', 2], ['burette', 2]] });
export const JEU_TSTL = jeuPH({ cle: 'ab-tp-rate-v1', acide: 'acide éthanoïque', quoi: 'de l’acide', xMax: 20, p: { Ca: 0.06, Va: 20, Cb: 0.1, pKa: 4.8, eau: 30 },
  dossiers: [['pipette', 3], ['eau', 1], ['burette', 2], ['ph', 0], ['bulle', 2]] });

const P_FE = { Ca: 0.05, Va: 20, Cb: 0.1 };
export const JEU_BTS_POT = { cle: 'electro-tp-rate-v1', type: 'courbe', xMax: 20, yMax: 1.6, pasX: 5, pasY: 0.5, nomX: 'volume de cérium(IV) lu sur la burette (mL)', nomY: 'E', unY: 'V', pas: 0.5, VE: P_FE.Ca * P_FE.Va / P_FE.Cb,
  calcul: courbeE(P_FE), reperes: reperesTitrage(20, 0.02, 'potentiel'),
  situation: `On titre ${nb(P_FE.Va)}${N}mL d’une solution de fer(II) par le cérium(IV), en suivant le potentiel E de la solution : Ce⁴⁺ + Fe²⁺ → Ce³⁺ + Fe³⁺.`,
  erreurs: [
    burette('en fer(II)', 'La solution de cérium(IV)', ''),
    { id: 'oxy', dessin: 'oxy', nom: 'Solution de fer(II) restée longtemps à l’air', tailles: TAILLES_DIL, effet: t => ({ oxy: t }), reglage: 'Part de fer(II) déjà oxydé', dire: pc,
      ...Q_CONC('en fer(II)'), bonne: 0,
      aide: 'Reste-t-il autant de fer(II) à titrer ?',
      expl: 'Le dioxygène de l’air a oxydé une partie du fer(II) en fer(III), que le cérium(IV) ne titre pas. L’équivalence arrive plus tôt : la concentration trouvée est trop petite par rapport à la solution préparée. Une pipette rincée seulement à l’eau donnerait presque la même courbe : pour trancher, on titre une solution fraîche.',
      geste: 'Préparer la solution de fer(II) en milieu acide, juste avant le titrage.' },
    { id: 'ref', dessin: 'ref', nom: 'Potentiel de l’électrode de référence oublié', tailles: [E_REF], effet: t => ({ ref: t }), reglage: null, dire: () => '',
      ...Q_CONC('en fer(II)'), bonne: 1,
      aide: 'Le saut a-t-il changé de place ?',
      expl: `Le voltmètre affiche la différence entre le potentiel de la solution et celui de l’électrode de référence. Ce groupe a tracé la valeur affichée sans ajouter ${nb(E_REF, 2)}${N}V : la courbe est décalée vers le bas. Le saut reste à sa place, donc la concentration est juste. Un potentiel standard lu sur cette courbe serait faux.`,
      geste: 'Ajouter le potentiel de l’électrode de référence à la valeur affichée, ou écrire sur l’axe la référence utilisée.' },
    bulle('en fer(II)'),
    { id: 'eau', dessin: 'eau', nom: 'Trop d’eau ajoutée dans le bécher', tailles: [80, 150, 300], effet: () => ({}), reglage: 'Eau ajoutée', dire: t => `${t}${N}mL`, sansEffet: 'Votre courbe se confond avec celle des autres groupes : ici, l’eau ne change ni l’équivalence, ni les rapports de concentrations dont dépend le potentiel.' },
  ],
  dossiers: [['ref', 0], ['bulle', 3], ['oxy', 2], ['burette', 2]],
  hypotheses: [`Données : prise d’essai de ${nb(P_FE.Va)}${N}mL, fer(II) à ${nb(P_FE.Ca, 3)}${N}mol/L, cérium(IV) à ${nb(P_FE.Cb, 3)}${N}mol/L. Situation inventée.`,
    `Potentiels par rapport à l’électrode standard à hydrogène, en milieu acide sulfurique : ${nb(E_FE, 2)}${N}V pour Fe³⁺ / Fe²⁺ et ${nb(E_CE, 2)}${N}V pour Ce⁴⁺ / Ce³⁺ ; électrode de référence au calomel saturé, ${nb(E_REF, 2)}${N}V.`,
    'La solution de fer(II) contient toujours un peu de fer(III) : 1 % ici. On suppose que l’eau ajoutée ne modifie pas l’acidité au point de changer ces potentiels.',
    'Une seule erreur à la fois.'] };

export const JEU_BTS_ETAL = { cle: 'dosage-tp-rate-v1', type: 'points', xs: [0, 20, 40, 60, 80, 100], xMax: 105, yMax: 2, pasX: 20, pasY: 0.5, nomX: 'concentration en permanganate (mg/L)', nomY: 'absorbance',
  calcul: courbeA({ k: 0.0152 }), reperes: REPERES_DROITE,
  situation: 'On prépare cinq étalons de permanganate de potassium et un blanc, puis on mesure leur absorbance pour tracer la droite d’étalonnage.',
  erreurs: [
    { id: 'fiole', dessin: 'fiole', nom: `Fiole de l’étalon à ${CIBLE} mg/L complétée au-dessus du trait`, tailles: [0.1, 0.15, 0.2, 0.25], effet: t => ({ fiole: t }), reglage: 'Baisse de la concentration', dire: pc,
      q: 'Que doit faire ce groupe ?', options: ['Garder ce point : la droite passera au milieu', 'Refaire cet étalon, puis le mesurer de nouveau', 'Changer toutes les concentrations de la gamme'], bonne: 1,
      aide: 'Combien d’étalons sont touchés par l’erreur ?',
      expl: 'Il y a trop d’eau dans cette fiole : l’étalon est moins concentré que prévu et son point passe sous la droite. Les autres points sont bons, il suffit de refaire cet étalon. Garder le point fausserait la droite.',
      geste: 'Finir de compléter la fiole goutte à goutte, l’œil à la hauteur du trait de jauge.' },
    { id: 'blanc', dessin: 'blanc', nom: 'Zéro fait sans cuve, au lieu du blanc', tailles: [0.1, 0.15, 0.2, 0.25], effet: t => ({ a0: t }), reglage: 'Absorbance ajoutée à chaque mesure', dire: t => nb(t, 2),
      q: 'L’échantillon est mesuré dans les mêmes conditions. Avec quelle relation ce groupe trouve-t-il la bonne concentration ?', options: ['A = k × C, avec la pente des autres groupes', 'Aucune : toutes les mesures sont perdues', 'Sa propre droite, avec son ordonnée à l’origine'], bonne: 2,
      aide: 'La même absorbance est ajoutée aux étalons et à l’échantillon.',
      expl: 'La cuve et le solvant arrêtent un peu de lumière. Sans blanc, cette absorbance s’ajoute à toutes les mesures : la droite garde sa pente mais ne passe plus par l’origine. L’échantillon a le même décalage, donc la droite du groupe avec son ordonnée à l’origine reste utilisable.',
      geste: 'Faire le zéro avec une cuve identique, remplie du solvant.' },
    { id: 'doigt', dessin: 'doigt', nom: `Trace de doigt sur la cuve de l’étalon à ${CIBLE} mg/L`, tailles: [0.1, 0.15, 0.2, 0.25], effet: t => ({ doigt: t }), reglage: 'Absorbance due à la trace', dire: t => nb(t, 2),
      q: 'Que doit faire ce groupe ?', options: ['Essuyer la cuve, puis refaire cette mesure', 'Préparer de nouveau toute la gamme', 'Soustraire la même valeur à tous les points'], bonne: 0,
      aide: 'La solution de cet étalon est-elle en cause ?',
      expl: 'La trace arrête une partie de la lumière : cette absorbance est trop grande et le point passe au-dessus de la droite. La solution est bonne, il suffit d’essuyer la cuve et de mesurer de nouveau.',
      geste: 'Tenir la cuve par ses faces striées et essuyer les faces traversées par la lumière.' },
    { id: 'mere', dessin: 'mere', nom: 'Solide resté dans la coupelle en préparant la solution mère', tailles: [0.1, 0.15, 0.2, 0.25], effet: t => ({ mere: t }), reglage: 'Part du solide perdue', dire: pc,
      q: 'Avec cette droite, que vaut la concentration trouvée pour un échantillon ?', options: ['Elle est trop petite', 'Elle est juste', 'Elle est trop grande'], bonne: 2,
      aide: 'Pour une même absorbance, comparez la concentration lue sur la droite du groupe et sur celle des autres.',
      expl: 'Tous les étalons sont moins concentrés que ce qui est écrit : la droite passe par l’origine, mais sa pente est trop faible. Pour une même absorbance, on lit donc une concentration trop grande. Une mauvaise longueur d’onde donnerait aussi une pente plus faible : pour trancher, on vérifie ce réglage, puis on mesure un étalon de contrôle préparé à part.',
      geste: 'Rincer la coupelle et l’entonnoir au-dessus de la fiole, plusieurs fois.' },
    { id: 'par', dessin: 'par', nom: 'Couvercle du spectrophotomètre mal fermé', tailles: [0.01, 0.02, 0.04, 0.06], effet: t => ({ par: t }), reglage: 'Lumière parasite', dire: pc,
      q: 'Quelles mesures sont les plus fausses ?', options: ['Celles des solutions les plus concentrées', 'Celles des solutions les plus diluées', 'Toutes, avec le même écart'], bonne: 0,
      aide: 'Regardez où la courbe s’écarte de celle des autres groupes.',
      expl: 'De la lumière extérieure arrive sur le détecteur. Une solution concentrée laisse passer très peu de lumière : la lumière parasite compte alors beaucoup, et l’absorbance mesurée est trop petite. La courbe se couche pour les fortes concentrations.',
      geste: 'Fermer le couvercle avant chaque mesure, et garder des absorbances modérées.' },
  ],
  dossiers: [['doigt', 2], ['blanc', 3], ['mere', 3], ['par', 2], ['fiole', 2]],
  hypotheses: ['Loi de Beer-Lambert avec une pente de 0,0152 L/mg, cuve de 1 cm. Situation inventée.',
    'Lumière parasite : une part constante de la lumière envoyée atteint le détecteur, aussi pendant le réglage du zéro.',
    'Une seule erreur à la fois.'] };

// ---------- titrage conductimétrique de l'acide chlorhydrique par la soude (σ en mS/m) ----------
// o.cell : facteur appliqué à toutes les valeurs affichées (conductimètre mal étalonné) ; o.eau : eau ajoutée en tout avant le titrage
const P_COND = { cA: 0.05, VA: 20, cB: 0.1, eau: 180 };
export const courbeSigma = ({ cA, VA, cB, eau }) => (o = {}) => V => (o.cell || 1) * sigmaTitrage({ analyte: 'hcl', cA: cA * (1 - (o.pip || 0)), VA, cB: cB * (1 - (o.dil || 0)), Vinit: VA + (o.eau ?? eau), VB: Math.max(0, V - (o.bulle || 0)) });
// Volume où la conductivité est la plus faible (équivalence)
export function volumeCreux(f, xMax) {
  let m = Infinity, x = 0;
  for (let i = 0; i <= xMax * 20; i++) { const y = f(i / 20); if (y < m - 1e-9) { m = y; x = i / 20; } }
  return x;
}
const ALU = 'conductivité';
export const JEU_TG_COND = { cle: 'conductimetrie-tp-rate-v1', type: 'courbe', xMax: 20, yMax: 300, pasX: 5, pasY: 50, nomX: 'volume de soude lu sur la burette (mL)', nomY: 'σ', unY: 'mS/m', pas: 1, VE: P_COND.cA * P_COND.VA / P_COND.cB,
  calcul: courbeSigma(P_COND),
  reperes: [
    { nom: 'Le début', mesure: f => moyenne(f, 0.5, 3), tol: 5, plus: `votre ${ALU} est trop haute.`, moins: `votre ${ALU} est trop basse.` },
    { nom: 'Le minimum', mesure: f => volumeCreux(f, 20), tol: 0.2, plus: 'votre minimum arrive trop tard.', moins: 'votre minimum arrive trop tôt.' },
    { nom: 'La fin', mesure: f => moyenne(f, 17, 20), tol: 5, plus: `votre ${ALU} est trop haute.`, moins: `votre ${ALU} est trop basse.` },
  ],
  situation: `On titre ${nb(P_COND.VA)}${N}mL d’acide chlorhydrique par la soude, en suivant la conductivité σ de la solution.`,
  erreurs: [
    burette('de l’acide', 'La soude', ''),
    { id: 'pipette', dessin: 'pipette', nom: 'Pipette rincée à l’eau, mais pas avec la solution à titrer', tailles: TAILLES_DIL, effet: t => ({ pip: t }), reglage: 'Part d’eau dans la prise d’essai', dire: pc,
      ...Q_CONC('de l’acide'), bonne: 0,
      aide: 'Il y a moins d’acide dans le bécher : le volume à l’équivalence est-il plus grand ou plus petit ?',
      expl: 'L’eau restée dans la pipette dilue la prise d’essai : il y a moins d’acide dans le bécher. La courbe part plus bas, le minimum arrive plus tôt, et la concentration calculée est trop petite.',
      geste: 'Rincer la pipette jaugée à l’eau distillée, puis avec la solution à prélever.' },
    bulle('de l’acide'),
    { id: 'eau', dessin: 'eau', nom: 'Trop d’eau ajoutée dans le bécher', tailles: [80, 150, 300], effet: t => ({ eau: P_COND.eau + t }), reglage: 'Eau ajoutée en trop', dire: t => `${t}${N}mL`,
      ...Q_CONC('de l’acide'), bonne: 1,
      aide: 'L’eau ajoutée change-t-elle la quantité d’acide présente dans le bécher ?',
      expl: 'Les ions sont plus dilués : toutes les conductivités sont plus faibles et la courbe est aplatie. La quantité d’acide n’a pas changé, donc le minimum reste à sa place et la concentration trouvée est juste.',
      geste: 'Mesurer l’eau ajoutée avec une éprouvette : la même pour tous les groupes si l’on veut comparer les courbes.' },
    { id: 'cell', dessin: 'cell', nom: 'Conductimètre mal étalonné', tailles: [1.1, 1.2, 1.3], effet: t => ({ cell: t }), reglage: 'Valeurs affichées trop grandes de', dire: t => pc(t - 1),
      ...Q_CONC('de l’acide'), bonne: 1,
      aide: 'Le minimum a-t-il changé de place ?',
      expl: 'Toutes les valeurs sont multipliées par le même nombre. Le minimum reste à sa place : le volume à l’équivalence et la concentration sont justes. Une valeur de σ lue sur cette courbe serait fausse.',
      geste: 'Étalonner le conductimètre avec une solution de chlorure de potassium de conductivité connue.' },
  ],
  dossiers: [['bulle', 3], ['eau', 1], ['pipette', 2], ['cell', 1], ['burette', 2]],
  hypotheses: [`Données : prise d’essai de ${nb(P_COND.VA)}${N}mL, acide chlorhydrique à ${nb(P_COND.cA, 3)}${N}mol/L, soude à ${nb(P_COND.cB, 3)}${N}mol/L, ${P_COND.eau}${N}mL d’eau ajoutée. Situation inventée.`,
    'Loi de Kohlrausch à 25 °C, volumes additifs.', 'Une seule erreur à la fois.'] };

export const JEUX = [JEU_1STL, JEU_TSTL, JEU_TG_COND, JEU_BTS_POT, JEU_BTS_ETAL];
export const erreurDe = (jeu, id) => jeu.erreurs.find(e => e.id === id);
export const courbeDe = (jeu, id, t) => { const e = erreurDe(jeu, id); return jeu.calcul(e.effet(e.tailles[t])); };
// Points mesurés par le groupe : la vraie courbe, avec une petite dispersion de lecture (toujours la même pour un dossier)
export function mesures(jeu, k) {
  const [id, t] = jeu.dossiers[k], f = courbeDe(jeu, id, t), xs = jeu.xs || Array.from({ length: jeu.xMax / jeu.pas + 1 }, (_, i) => i * jeu.pas);
  return xs.map((x, i) => [x, f(x) + jeu.yMax * 0.0025 * Math.sin(i * 7.3 + k * 2.1)]);
}
