// ====================================================
// Atelier « Apprendre Arduino sans carte » : modèle électrique PUR (aucun dessin), commun aux simulations de la série
// (462 « Le montage », puis B « Brancher et téléverser », C « Lire et modifier le programme », D « Piloter la carte »).
//
// Ce que le modèle représente (hypothèses, rappelées dans le panneau d'hypothèses des simulations) :
//  - Carte Arduino Uno R3 alimentée par le câble USB (5 V). Broches : 5V, GND (trois broches reliées entre elles),
//    entrées analogiques A0 à A5 (CAN 10 bits, référence 5 V), broches numériques D0 à D13 (D0 et D1 servent à la liaison
//    avec l'ordinateur). Une broche numérique commandée en sortie est modélisée par une source de 5 V (HIGH) ou 0 V (LOW)
//    avec une résistance interne de 25 Ω (ordre de grandeur pour un microcontrôleur ATmega328P alimenté en 5 V) ;
//    au-delà de 40 mA, la notice de la carte dit que la broche risque d'être abîmée.
//  - Fusible réarmable de la carte sur l'USB : au-delà de 500 mA (court-circuit franc entre 5V et GND), il coupe
//    l'alimentation tant que le court-circuit est là ; la carte s'éteint (LED ON éteinte) et disparaît de l'ordinateur.
//  - Plaque d'essai : dans chaque moitié, les 5 trous d'une même colonne (a à e, ou f à j) sont reliés ; la coupure
//    centrale sépare les deux moitiés ; chaque rail (+ ou −) est relié sur toute sa longueur (vue partielle de 12 colonnes).
//  - Fils : résistance nulle. Résistances : idéales. LED rouge : seuil 2,0 V, résistance dynamique 15 Ω ; éteinte en
//    dessous du seuil ou en inverse (pas de claquage modélisé). Thermistance CTN : R = R25 × exp(B × (1/T − 1/298,15 K)),
//    R25 = 10 kΩ, B = 3 950 K (valeurs courantes d'une CTN de TP, données par les fabricants).
//  - Lecture analogique : N = partie entière de 1 024 × U / 5, plafonnée à 1 023 (comme analogRead sur une Uno).
//    Une entrée reliée à rien « flotte » : sa lecture change sans arrêt et ne veut rien dire.
// ====================================================

export const NCOL = 12;                                   // colonnes de la vue partielle de la plaque
export const RANGS_HAUT = ['a', 'b', 'c', 'd', 'e'];
export const RANGS_BAS = ['f', 'g', 'h', 'i', 'j'];
export const RAILS = ['h+', 'h-', 'b-', 'b+'];            // rails du haut (+ puis −) et du bas (− puis +)
export const V_ALIM = 5;
export const R_BROCHE = 25;                               // Ω, résistance interne d'une sortie numérique (ordre de grandeur)
export const I_MAX_BROCHE = 0.040;                        // A, limite donnée par la notice (40 mA par broche)
export const I_FUSIBLE = 0.5;                             // A, fusible réarmable sur l'USB
export const LED_VF = 2.0, LED_RD = 15;                   // LED rouge : seuil (V) et résistance dynamique (Ω)
export const LED_I_MAX = 0.030;                           // A, au-delà : la LED risque de griller
export const CTN_R25 = 10000, CTN_B = 3950;

// broches de la carte, dans l'ordre du dessin (en haut de gauche à droite, en bas de gauche à droite)
export const BROCHES_HAUT = ['AREF', 'GND3', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8', '|', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'];
export const BROCHES_BAS = ['IOREF', 'RESET', '3V3', '5V', 'GND', 'GND2', 'VIN', '|', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const PWM = new Set(['D3', 'D5', 'D6', 'D9', 'D10', 'D11']);
// broches qu'on peut câbler dans ces simulations (les autres sont dessinées mais inactives)
export const BROCHES_UTILES = new Set(['5V', 'GND', 'GND2', 'GND3', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5',
  'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13']);
export const etiquetteBroche = b => {
  if (b === 'GND' || b === 'GND2' || b === 'GND3') return 'GND';
  if (b === '3V3') return '3.3V';
  if (b === 'D1') return 'TX→1';
  if (b === 'D0') return 'RX←0';
  if (b[0] === 'D') return (PWM.has(b) ? '~' : '') + b.slice(1);
  return b;
};
export const nomBroche = b => {
  if (b === 'GND' || b === 'GND2' || b === 'GND3') return 'GND';
  if (b === '5V') return '5V';
  if (b[0] === 'A') return `l’entrée analogique ${b}`;
  if (b[0] === 'D') return `la broche numérique ${b.slice(1)}`;
  return b;
};
export const estAnalogique = b => /^A[0-5]$/.test(b);
export const estNumerique = b => /^D([0-9]|1[0-3])$/.test(b);

// ---------- positions : 'c3' (trou), 'h+5' (rail), 'P:A0' (broche) ----------
export const estBroche = pos => typeof pos === 'string' && pos.startsWith('P:');
export const brocheDe = pos => (estBroche(pos) ? pos.slice(2) : null);
export function lirePos(pos) {
  if (estBroche(pos)) return { type: 'broche', b: pos.slice(2) };
  const m = /^(h\+|h-|b-|b\+)(\d+)$/.exec(pos);
  if (m) return { type: 'rail', rail: m[1], col: Number(m[2]) };
  const t = /^([a-j])(\d+)$/.exec(pos);
  if (t) return { type: 'trou', rang: t[1], col: Number(t[2]), haut: RANGS_HAUT.includes(t[1]) };
  return null;
}
export const posValide = pos => {
  const p = lirePos(pos);
  if (!p) return false;
  if (p.type === 'broche') return BROCHES_HAUT.includes(p.b) || BROCHES_BAS.includes(p.b);
  return p.col >= 1 && p.col <= NCOL;
};
// conducteur (« bande ») d'une position : les trous d'une même bande sont reliés par la plaque
export function bandeDe(pos) {
  const p = lirePos(pos);
  if (!p) return null;
  if (p.type === 'broche') return (p.b === 'GND2' || p.b === 'GND3') ? 'GND' : p.b;
  if (p.type === 'rail') return `R${p.rail}`;
  return `${p.haut ? 'T' : 'B'}${p.col}`;
}
// tous les trous reliés à une position par la plaque elle-même (sans les fils)
export function trousRelies(pos) {
  const p = lirePos(pos);
  if (!p) return [];
  if (p.type === 'broche') return [pos];
  if (p.type === 'rail') return Array.from({ length: NCOL }, (_, i) => `${p.rail}${i + 1}`);
  return (p.haut ? RANGS_HAUT : RANGS_BAS).map(r => `${r}${p.col}`);
}
export const nomPos = pos => {
  const p = lirePos(pos);
  if (!p) return '?';
  if (p.type === 'broche') return nomBroche(p.b);
  if (p.type === 'rail') return `le rail ${p.rail[1] === '+' ? '+' : '−'} du ${p.rail[0] === 'h' ? 'haut' : 'bas'}`;
  return `le trou ${p.rang}${p.col}`;
};

// ---------- composants ----------
// { id, type: 'fil' | 'led' | 'res' | 'ctn', a, b, R? }  (LED : a = anode, patte longue ; b = cathode)
export const nomR = R => (R >= 1000 ? `${String(R / 1000).replace('.', ',')}\u00a0kΩ` : `${R}\u00a0Ω`);
export const R_DE = c => (c.type === 'res' ? c.R : null);
export const rCtn = T => CTN_R25 * Math.exp(CTN_B * (1 / (T + 273.15) - 1 / 298.15));

// union-find sur les bandes
function uf() {
  const p = new Map();
  const find = x => { if (!p.has(x)) p.set(x, x); let r = x; while (p.get(r) !== r) r = p.get(r); let y = x; while (p.get(y) !== r) { const n = p.get(y); p.set(y, r); y = n; } return r; };
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) p.set(ra, rb); };
  return { find, union };
}

// résolution linéaire (Gauss avec pivot partiel) ; renvoie null si singulier
function resoudre(A, y) {
  const n = y.length, M = A.map((r, i) => [...r, y[i]]);
  for (let k = 0; k < n; k++) {
    let piv = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[piv][k])) piv = i;
    if (Math.abs(M[piv][k]) < 1e-15) return null;
    [M[k], M[piv]] = [M[piv], M[k]];
    for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}

// ---------- programme déjà dans la carte ----------
// sorties : { D8: 'clignote' | 'haut' | 'bas' } ; lit : entrées analogiques envoyées à l'ordinateur ; periode en ms
export const PROGRAMME_DEMO = { nom: 'Clignote et mesure', sorties: { D8: 'clignote' }, lit: ['A0'], periode: 1000, envoi: 500 };
export const etatSortie = (mode, t, periode = 1000) => (mode === 'haut' ? 1 : mode === 'bas' ? 0 : (Math.floor(t / (periode / 2)) % 2 === 0 ? 1 : 0));

// ---------- évaluation du montage ----------
// montage : liste de composants ; opts : { T (°C) de la thermistance, t (ms), programme, sorties (forcer l'état : { D8: 1 }) }
export function evaluer(montage, opts = {}) {
  const T = opts.T ?? 20, t = opts.t ?? 0, prog = opts.programme || PROGRAMME_DEMO;
  const comps = (montage || []).filter(c => c && posValide(c.a) && posValide(c.b));
  const U = uf();
  ['5V', 'GND'].forEach(U.find);
  for (const c of comps) if (c.type === 'fil') U.union(bandeDe(c.a), bandeDe(c.b));
  const net = pos => U.find(bandeDe(pos));
  const N5 = net('P:5V'), N0 = net('P:GND');
  const alertes = [];

  // court-circuit franc 5V–GND : le fusible coupe tout
  if (N5 === N0) {
    return { alimentee: false, court: true, port: false, net, tension: () => null, leds: comps.filter(c => c.type === 'led').map(c => ({ id: c.id, I: 0, etat: 'eteinte' })),
      lectures: {}, alertes: [{ type: 'court', msg: 'Court-circuit entre 5V et GND : le fusible de la carte coupe l’alimentation.' }], sorties: {}, courantsBroches: {}, ledCarte: { ON: false, L: false } };
  }
  // sorties du programme
  const sorties = {};
  for (const [b, mode] of Object.entries(prog.sorties || {})) sorties[b] = opts.sorties && b in opts.sorties ? opts.sorties[b] : etatSortie(mode, t, prog.periode);

  // nœuds connus (sources idéales) et nœuds inconnus
  const connus = new Map([[N5, V_ALIM], [N0, 0]]);
  // une sortie numérique : source interne (nœud virtuel « src:Dx ») + 25 Ω vers la broche
  const elements = [];   // { p, q, g, vf? (LED : id) }
  for (const [b, v] of Object.entries(sorties)) {
    const src = `src:${b}`;
    connus.set(src, v ? V_ALIM : 0);
    elements.push({ p: src, q: net(`P:${b}`), g: 1 / R_BROCHE, broche: b });
  }
  const leds = comps.filter(c => c.type === 'led');
  for (const c of comps) {
    if (c.type === 'res') elements.push({ p: net(c.a), q: net(c.b), g: 1 / c.R, id: c.id });
    if (c.type === 'ctn') elements.push({ p: net(c.a), q: net(c.b), g: 1 / rCtn(T), id: c.id });
  }
  // itération sur l'état des LED (passante ou bloquée)
  let passantes = new Set(), sol = null;
  for (let it = 0; it < 12; it++) {
    const els = [...elements];
    for (const l of leds) if (passantes.has(l.id)) els.push({ p: net(l.a), q: net(l.b), g: 1 / LED_RD, vf: LED_VF, id: l.id, led: true });
    sol = resoudreReseau(els, connus);
    const nouv = new Set();
    for (const l of leds) {
      const va = sol.V(net(l.a)), vb = sol.V(net(l.b));
      if (va == null || vb == null) continue;
      if (passantes.has(l.id) ? (va - vb - LED_VF) / LED_RD > 1e-7 : va - vb > LED_VF + 1e-9) nouv.add(l.id);
    }
    const stable = nouv.size === passantes.size && [...nouv].every(x => passantes.has(x));
    passantes = nouv;
    if (stable) break;
  }
  const V = nm => sol.V(nm);
  const ledsRes = leds.map(l => {
    if (!passantes.has(l.id)) return { id: l.id, I: 0, etat: 'eteinte' };
    const I = Math.max(0, (V(net(l.a)) - V(net(l.b)) - LED_VF) / LED_RD);
    return { id: l.id, I, etat: I > LED_I_MAX ? 'trop' : 'allumee' };
  });
  ledsRes.filter(l => l.etat === 'trop').forEach(l => alertes.push({ type: 'led', id: l.id, msg: `Courant d’environ ${Math.round(l.I * 1000)} mA dans la LED : bien trop fort, elle risque de griller (il manque une résistance).` }));
  // courant dans chaque broche de sortie
  const courantsBroches = {};
  for (const e of elements.filter(x => x.broche)) {
    const vs = connus.get(e.p), vq = V(e.q);
    const I = vq == null ? 0 : (vs - vq) * e.g;
    courantsBroches[e.broche] = I;
    if (Math.abs(I) > I_MAX_BROCHE) alertes.push({ type: 'broche', broche: e.broche, msg: `Environ ${Math.round(Math.abs(I) * 1000)} mA dans la broche ${e.broche.slice(1)} : plus de 40 mA, la broche risque d’être abîmée.` });
  }
  // lectures analogiques
  const lectures = {};
  for (const b of prog.lit || []) {
    const v = V(net(`P:${b}`));
    if (v == null) lectures[b] = { flottant: true };
    else { const vv = Math.max(0, Math.min(V_ALIM, v)); lectures[b] = { V: vv, N: Math.min(1023, Math.floor(1024 * vv / V_ALIM + 1e-9)) }; }
  }
  // D0 / D1 câblées : la liaison avec l'ordinateur peut être perturbée
  for (const c of comps) for (const p of [c.a, c.b]) { const b = brocheDe(p); if (b === 'D0' || b === 'D1') { alertes.push({ type: 'serie', msg: 'Les broches 0 et 1 servent à la liaison avec l’ordinateur : un composant branché dessus peut gêner le téléversement et les messages.' }); break; } }
  return { alimentee: true, court: false, port: true, net, tension: pos => V(net(pos)), leds: ledsRes, lectures, alertes: dedoublonner(alertes), sorties, courantsBroches,
    ledCarte: { ON: true, L: (sorties.D13 ?? 0) === 1 } };
}
const dedoublonner = a => a.filter((x, i) => a.findIndex(y => y.msg === x.msg) === i);

// réseau résistif : connus = Map(nœud → tension) ; éléments { p, q, g, vf? } ; renvoie { V(nœud) | null si flottant }
function resoudreReseau(els, connus) {
  // nœuds reliés (par des éléments) à au moins un nœud connu
  const adj = new Map();
  const lier = (a, b) => { if (!adj.has(a)) adj.set(a, new Set()); if (!adj.has(b)) adj.set(b, new Set()); adj.get(a).add(b); adj.get(b).add(a); };
  for (const e of els) lier(e.p, e.q);
  const atteint = new Set([...connus.keys()]);
  const pile = [...connus.keys()];
  while (pile.length) { const x = pile.pop(); for (const y of adj.get(x) || []) if (!atteint.has(y)) { atteint.add(y); pile.push(y); } }
  const inconnus = [...atteint].filter(x => !connus.has(x));
  const idx = new Map(inconnus.map((x, i) => [x, i]));
  const n = inconnus.length;
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), y = new Array(n).fill(0);
  for (const e of els) {
    if (e.p === e.q) continue;
    const ip = idx.get(e.p), iq = idx.get(e.q);
    const vp = connus.get(e.p), vq = connus.get(e.q);
    const s = e.vf ? e.g * e.vf : 0;      // source de seuil de la LED (de p vers q)
    if (ip !== undefined) { A[ip][ip] += e.g; if (iq !== undefined) A[ip][iq] -= e.g; else if (vq !== undefined) y[ip] += e.g * vq; y[ip] += s; }
    if (iq !== undefined) { A[iq][iq] += e.g; if (ip !== undefined) A[iq][ip] -= e.g; else if (vp !== undefined) y[iq] += e.g * vp; y[iq] -= s; }
  }
  const x = n ? resoudre(A, y) : [];
  return { V: nm => (connus.has(nm) ? connus.get(nm) : idx.has(nm) && x ? x[idx.get(nm)] : null) };
}

// valeur « flottante » affichée par une entrée reliée à rien (pseudo-aléatoire, reproductible)
export function lectureFlottante(t, graine = 1) {
  const s = Math.sin((Math.floor(t / 500) + 1) * 12.9898 * graine) * 43758.5453;
  return Math.round(260 + 520 * (s - Math.floor(s)));
}

// ---------- montages de référence (parcours guidé, défi) ----------
// LED : D8 → colonne 1 ; résistance 220 Ω b1–b3 ; LED anode c3, cathode c4 ; colonne 4 → rail − ; GND → rail −.
// Pont diviseur : 5V → rail + ; rail + → colonne 7 ; CTN b7–b9 ; résistance 10 kΩ c9–c11 ; A0 → colonne 9 ; colonne 11 → rail −.
export const COMP = {
  r220: { id: 'r220', type: 'res', a: 'b1', b: 'b3', R: 220 },
  led: { id: 'led', type: 'led', a: 'c3', b: 'c4' },
  ctn: { id: 'ctn', type: 'ctn', a: 'b7', b: 'b9' },
  r10k: { id: 'r10k', type: 'res', a: 'c9', b: 'c11', R: 10000 },
  fD8: { id: 'fD8', type: 'fil', a: 'P:D8', b: 'a1', couleur: 'jaune' },
  fCath: { id: 'fCath', type: 'fil', a: 'a4', b: 'h-4', couleur: 'noir' },
  fGND: { id: 'fGND', type: 'fil', a: 'P:GND', b: 'h-1', couleur: 'noir' },
  f5V: { id: 'f5V', type: 'fil', a: 'P:5V', b: 'h+2', couleur: 'rouge' },
  fRail7: { id: 'fRail7', type: 'fil', a: 'h+7', b: 'a7', couleur: 'rouge' },
  fA0: { id: 'fA0', type: 'fil', a: 'P:A0', b: 'd9', couleur: 'vert' },
  f11: { id: 'f11', type: 'fil', a: 'a11', b: 'h-11', couleur: 'noir' },
};
export const MONTAGE_LED = ['r220', 'led', 'fD8', 'fCath', 'fGND'].map(k => COMP[k]);
export const MONTAGE_PONT = ['f5V', 'fRail7', 'ctn', 'r10k', 'fA0', 'f11'].map(k => COMP[k]);
export const MONTAGE_COMPLET = [...MONTAGE_LED, ...MONTAGE_PONT];

// ---------- pannes du défi « trouve la panne » ----------
// chaque panne : montage complet modifié + id de l'élément fautif + symptôme attendu + explication
export const PANNES = [
  { id: 'court', fautif: 'fCourt', titre: 'Un fil de trop',
    modif: m => [...m, { id: 'fCourt', type: 'fil', a: 'h+12', b: 'e11', couleur: 'orange' }],
    expl: 'Ce fil relie le rail + (5 V) à la colonne 11, qui est reliée au rail − (GND) par le fil noir : 5 V et GND sont reliés sans aucun composant entre eux, c’est un court-circuit. Le fusible de la carte coupe l’alimentation : la LED ON s’éteint et l’ordinateur ne voit plus la carte. Il suffit de retirer le fil : le fusible se réarme seul après quelques secondes.' },
  { id: 'ledInversee', fautif: 'led', titre: 'LED à l’envers',
    modif: m => m.map(c => (c.id === 'led' ? { ...c, a: 'c4', b: 'c3' } : c)),
    expl: 'La LED est montée à l’envers : sa patte longue (+) est du côté de GND. Une LED ne laisse passer le courant que dans un sens : elle reste éteinte. Il faut la retourner.' },
  { id: 'brocheD7', fautif: 'fD8', titre: 'Mauvaise broche',
    modif: m => m.map(c => (c.id === 'fD8' ? { ...c, a: 'P:D7' } : c)),
    expl: 'Le fil jaune part de la broche 7, alors que le programme commande la broche 8 : la LED n’est jamais alimentée. Il faut brancher le fil sur la broche 8.' },
  { id: 'resColonne', fautif: 'r220', titre: 'Résistance dans une seule colonne',
    modif: m => m.map(c => (c.id === 'r220' ? { ...c, a: 'b1', b: 'e1' } : c)),
    expl: 'Les deux pattes de la résistance sont dans la même colonne (b1 et e1) : la plaque les relie entre elles, la résistance ne relie la colonne 1 à rien d’autre. Rien n’arrive à la colonne 3 de la LED : elle reste éteinte. Il faut placer la résistance à cheval sur les colonnes 1 et 3.' },
  { id: 'sansResistance', fautif: 'fD8', titre: 'Fil qui évite la résistance',
    modif: m => m.map(c => (c.id === 'fD8' ? { ...c, b: 'a3' } : c)),
    expl: 'Le fil jaune arrive directement dans la colonne 3, celle de la patte + de la LED : le courant ne passe plus par la résistance. La LED reçoit bien trop de courant (environ 75 mA) : elle et la broche 8 risquent d’être abîmées. Il faut planter le fil dans la colonne 1.' },
  { id: 'a0Bas', fautif: 'fA0', titre: 'Fil dans l’autre moitié',
    modif: m => m.map(c => (c.id === 'fA0' ? { ...c, b: 'g9' } : c)),
    expl: 'Le fil vert de A0 est planté en g9, dans la moitié du bas : la coupure centrale le sépare de la colonne 9 du haut. A0 n’est reliée à rien : sa valeur change au hasard (elle « flotte »). Il faut planter le fil entre a9 et e9.' },
  { id: 'gndBas', fautif: 'fGND', titre: 'GND sur le mauvais rail',
    modif: m => m.map(c => (c.id === 'fGND' ? { ...c, b: 'b-1' } : c)),
    expl: 'Le fil de GND arrive sur le rail − du bas, alors que les composants sont reliés au rail − du haut. Rien n’est relié à GND : la LED reste éteinte et A0 lit 1 023 (5 V). Il faut brancher GND sur le rail − du haut.' },
  { id: 'ctnDecalee', fautif: 'ctn', titre: 'Thermistance décalée',
    modif: m => m.map(c => (c.id === 'ctn' ? { ...c, b: 'b8' } : c)),
    expl: 'Une patte de la thermistance est en b8 au lieu de b9 : elle n’est plus reliée à A0. A0 n’est reliée qu’à la résistance de 10 kΩ, donc à GND : la mesure reste à 0, quelle que soit la température. Il faut replacer la patte dans la colonne 9.' },
];
export const montagePanne = id => { const p = PANNES.find(x => x.id === id); return p ? p.modif(MONTAGE_COMPLET) : MONTAGE_COMPLET; };
export function tiragePanne(rnd = Math.random, eviter = null) {
  const liste = PANNES.filter(p => p.id !== eviter);
  return liste[Math.min(liste.length - 1, Math.floor(rnd() * liste.length))].id;
}
