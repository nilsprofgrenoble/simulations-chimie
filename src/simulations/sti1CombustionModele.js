// Modèle de la simulation 483 « Combustions : équation, CO₂ émis et énergie libérée » (1re STI2D). Fichier sans React, testé par sti1CombustionModele.test.mjs.
// Capacités (BO, annexe 2, première STI2D ; jamais affichées à l'élève) :
//   Énergie chimique : identifier le système chimique ; associer à une transformation exothermique une diminution de l'énergie du système ; identifier le combustible et le comburant ;
//     identifier l'apport d'énergie nécessaire pour initier une combustion et interpréter l'auto-entretien ; comparer les pouvoirs calorifiques (kJ/kg) ; citer les dangers, la prévention et la protection.
//   Combustions : citer des carburants fossiles et des agro-carburants, et l'impact de leur utilisation ; identifier les produits d'une combustion complète, écrire et exploiter l'équation (réactif limitant,
//     quantités de produits) ; combustion incomplète, produits indiqués ; reconnaître un alcane, un alcène, un alcool (groupe caractéristique et chaîne carbonée).
// Sources : pouvoirs calorifiques inférieurs (eau formée à l'état de vapeur) : méthane 50,0 ; propane 46,35 ; butane 45,74 ; éthanol 26,95 MJ/kg (Citizendium, « Heat of combustion »), arrondis au millier de kJ/kg.
//   Monoxyde de carbone : sante.gouv.fr, « Intoxications au monoxyde de carbone ». Triangle du feu : INRS, « Incendie sur le lieu de travail ». Bioéthanol (blé, maïs, betterave) : FranceAgriMer, fiche filière 2026.
// Hypothèses de l'exploration : le dioxygène disponible est réglé par l'aération. S'il en manque, il se forme CO et H₂O à la place d'une partie du CO₂ ; s'il en manque encore plus, une partie du combustible ne brûle pas.
//   Pas de suie (carbone solide) dans le calcul. Énergie : PC × masse brûlée, moins 283 kJ par mole de CO formée (énergie que libérerait la combustion de ce CO). La moitié de l'énergie chauffe l'eau.
export const NB = '\u00a0';
export const nbf = (v, d = 0) => { const [e, f] = Math.abs(v).toFixed(d).split('.'), g = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return `${v < 0 && Number(Math.abs(v).toFixed(d)) ? '−' : ''}${g}${f ? `,${f}` : ''}`; };

// h : nombre de H porté par chaque carbone ; dbl : la première liaison C–C est double ; ol : groupe –OH au bout de la chaîne ; pc : pouvoir calorifique (kJ/kg)
export const COMBUSTIBLES = {
  methane: { nom: 'méthane', le: 'le méthane', du: 'de méthane', brute: 'CH₄', semi: 'CH₄', h: [4], famille: 'alcane', pc: 50000, usage: 'gaz de ville' },
  propane: { nom: 'propane', le: 'le propane', du: 'de propane', brute: 'C₃H₈', semi: 'CH₃–CH₂–CH₃', h: [3, 2, 3], famille: 'alcane', pc: 46000, usage: 'bouteille de gaz' },
  butane: { nom: 'butane', le: 'le butane', du: 'de butane', brute: 'C₄H₁₀', semi: 'CH₃–CH₂–CH₂–CH₃', h: [3, 2, 2, 3], famille: 'alcane', pc: 46000, usage: 'cartouche de camping' },
  ethene: { nom: 'éthène', le: 'l’éthène', du: 'd’éthène', brute: 'C₂H₄', semi: 'CH₂=CH₂', h: [2, 2], dbl: true, famille: 'alcène' },
  propene: { nom: 'propène', le: 'le propène', du: 'de propène', brute: 'C₃H₆', semi: 'CH₂=CH–CH₃', h: [2, 1, 3], dbl: true, famille: 'alcène' },
  methanol: { nom: 'méthanol', le: 'le méthanol', du: 'de méthanol', brute: 'CH₄O', semi: 'CH₃–OH', h: [3], ol: true, famille: 'alcool' },
  ethanol: { nom: 'éthanol', le: 'l’éthanol', du: 'd’éthanol', brute: 'C₂H₆O', semi: 'CH₃–CH₂–OH', h: [3, 2], ol: true, famille: 'alcool', pc: 27000, usage: 'réchaud à alcool' },
};
export const MA = { C: 12, H: 1, O: 16 };
export const atomes = c => ({ C: c.h.length, H: c.h.reduce((s, x) => s + x, 0) + (c.ol ? 1 : 0), O: c.ol ? 1 : 0 });
export const masseMolaire = c => { const a = atomes(c); return a.C * MA.C + a.H * MA.H + a.O * MA.O; };
export const besoinO2 = c => { const a = atomes(c); return a.C + a.H / 4 - a.O / 2; };           // mol de O₂ par mol de combustible, combustion complète
// Plus petits coefficients entiers : combustible, O₂, CO₂, H₂O
export const coefficients = c => { const a = atomes(c), l = [1, besoinO2(c), a.C, a.H / 2], k = l.every(Number.isInteger) ? 1 : 2; return l.map(x => x * k); };
const AUTRES = { O2: { C: 0, H: 0, O: 2 }, CO2: { C: 1, H: 0, O: 2 }, H2O: { C: 0, H: 2, O: 1 }, CO: { C: 1, H: 0, O: 1 } };
export const FORMULE = { O2: 'O₂', CO2: 'CO₂', H2O: 'H₂O', CO: 'CO' };
// Nombre d'atomes de chaque côté ; carbone : 'CO2' (complète) ou 'CO' (incomplète)
export function compte(c, [k, o, x, w], carbone = 'CO2') {
  const a = atomes(c), s = e => [k * a[e] + o * AUTRES.O2[e], x * AUTRES[carbone][e] + w * AUTRES.H2O[e]];
  return { C: s('C'), H: s('H'), O: s('O') };
}
export const equilibree = (c, l, carbone) => l.every(n => n > 0) && Object.values(compte(c, l, carbone)).every(([g, d]) => g === d);
const k_ = n => (n === 1 ? '' : `${n}${NB}`);
export const equation = (c, l = coefficients(c), carbone = 'CO2') => `${k_(l[0])}${c.brute} + ${k_(l[1])}O₂ → ${k_(l[2])}${FORMULE[carbone]} + ${k_(l[3])}H₂O`;
export const INCOMPLETE = [2, 7, 6, 8];                                      // 2 C₃H₈ + 7 O₂ → 6 CO + 8 H₂O

// Mélange de n mol de combustible et o mol de O₂ : réactif limitant et bilan, combustion complète
export function melange(c, n, o) {
  const b = besoinO2(c), x = Math.min(n, o / b), a = atomes(c);
  return { limitant: Math.abs(n * b - o) < 1e-9 ? 'aucun' : n * b < o ? 'combustible' : 'O2', brule: x, reste: n - x, resteO2: o - x * b, CO2: x * a.C, H2O: x * a.H / 2 };
}
export const energie = (c, kg) => kg * c.pc;                                  // kJ
export const masseCO2 = (c, kg) => kg / masseMolaire(c) * atomes(c).C * 44;   // kg

// Exploration : masse m (g), air = dioxygène fourni, compté par rapport au besoin (1 : juste assez)
export const E_CO = 283, EAU = 2, T0 = 10, RENDEMENT = 0.5;
export function foyer(c, m, air) {
  const n = m / masseMolaire(c), b = besoinO2(c), a = atomes(c), seuil = (b - a.C / 2) / b;  // en dessous du seuil : tout le carbone donne CO et du combustible reste
  const part = air >= seuil ? 1 : air / seuil, brule = n * part, CO = air >= 1 ? 0 : air >= seuil ? 2 * (1 - air) * b * n : brule * a.C, CO2 = Math.max(0, brule * a.C - CO);
  const E = Math.max(0, m / 1000 * part * c.pc - E_CO * CO), T = T0 + 1000 * E * RENDEMENT / (EAU * 1000 * 4.18);
  return { n, seuil, part, CO, CO2, H2O: brule * a.H / 2, imbrule: m * (1 - part), E, T: Math.min(100, T), bout: T >= 100, complete: air >= 1, gCO: 28 * CO, gCO2: 44 * CO2 };
}

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length];
export const CAS_ENERGIE = [
  { txt: 'Un poêle brûle', id: 'ethanol', kg: 0.5 }, { txt: 'Un barbecue à gaz brûle', id: 'propane', kg: 0.3 }, { txt: 'Un réchaud de camping brûle', id: 'butane', kg: 0.2 }, { txt: 'Une chaudière brûle', id: 'methane', kg: 1.2 },
  { txt: 'Un four à pizza brûle', id: 'propane', kg: 1.5 }, { txt: 'Un réchaud de voilier brûle', id: 'ethanol', kg: 0.2 }, { txt: 'Une cuisinière brûle', id: 'methane', kg: 0.4 }, { txt: 'Un chauffage de terrasse brûle', id: 'butane', kg: 2.5 },
];
export function tirageDefi(genre, avant, r = Math.random) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'equation') d = { genre, id: tire(['methane', 'butane', 'ethene', 'propene', 'methanol', 'ethanol'], r) };
    else if (genre === 'energie') { const c = tire(CAS_ENERGIE, r), sens = tire(['E', 'm'], r), E = c.kg * COMBUSTIBLES[c.id].pc; d = { genre, ...c, sens, E, vrai: sens === 'E' ? E : c.kg }; }
    else { const id = tire(['methane', 'propane', 'ethanol'], r), b = besoinO2(COMBUSTIBLES[id]), n = tire([1, 2, 3, 4], r), x = tire([1, 2, 3, 4].filter(k => k !== n), r), o = x < n ? b * x : b * n + tire([1, 2, 3], r); const m = melange(COMBUSTIBLES[id], n, o); d = { genre, id, n, o, limitant: m.limitant, vrai: m.CO2 }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) break;
  }
  return d;
}
