// Modèle de la simulation 355 « Réactivité des alcools » (1re STL, SPCL, Chimie et développement durable : réactions de synthèse).
// Capacités : déterminer la formule des produits de la déshydratation d’un alcool ; interpréter un mécanisme fourni pour la transformation d’un alcool et écrire l’équation correspondante ; repérer un catalyseur.
// On réutilise les molécules et le moteur de dessin de la simulation 354 (formules topologiques). Mécanisme : alcool tertiaire, en trois étapes (protonation, départ de l’eau, perte de H⁺).
import { MOLS as M354, fr, M_AT } from './typeReactionModele.js';
export { fr, M_AT };
const R3 = 0.87;
const zig = (n, y0 = 0) => Array.from({ length: n }, (_, i) => ['C', R3 * i, y0 + (i % 2 ? 0 : 0.5)]);
const Z3 = zig(3), Z5 = zig(5);
const chaine = n => Array.from({ length: n - 1 }, (_, i) => [i, i + 1, 1]);
// squelette « croix » de la famille du 2-méthylbutan-2-ol : carbone 0 au centre, voisins en haut, en bas, à gauche et à droite (puis CH₃ terminal)
const croix = (haut, q = 0) => [['C', 0, 0, q ? { q } : {}], ...(haut ? [haut] : []), ['C', 0, 1], ['C', -1, 0], ['C', 1, 0], ['C', 1.87, -0.5]];
export const MOLS = {
  ...M354,
  hplus: { nom: 'ion H⁺', sd: 'H⁺', f: { H: 1 }, q: 1, atoms: [['H', 0, 0, { q: 1, pos: 'ion' }]], bonds: [] },
  hbr: { nom: 'bromure d’hydrogène', sd: 'HBr', f: { H: 1, Br: 1 }, q: 0, atoms: [['H', 0, 0.2], ['Br', 1, 0.2, { lp: 3 }]], bonds: [[0, 1, 1]] },
  propan2ol: { nom: 'propan-2-ol', sd: 'CH₃CH(OH)CH₃', f: { C: 3, H: 8, O: 1 }, q: 0, atoms: [...Z3, ['O', Z3[1][1] === 0 ? Z3[1][0] : 0, -1, { lab: 'OH', lp: 2 }]], bonds: [...chaine(3), [1, 3, 1]] },
  pent2ene: { nom: 'pent-2-ène', sd: 'CH₃CH=CHCH₂CH₃', f: { C: 5, H: 10 }, q: 0, atoms: Z5, bonds: [[0, 1, 1], [1, 2, 2], [2, 3, 1], [3, 4, 1]] },
  mbuoh: { nom: '2-méthylbutan-2-ol', sd: 'CH₃CH₂C(OH)(CH₃)₂', f: { C: 5, H: 12, O: 1 }, q: 0, atoms: croix(['O', 0, -1, { lab: 'OH', lp: 2 }]), bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [4, 5, 1]] },
  mbuohp: { nom: 'alcool protoné', sd: '(CH₃)₂C(OH₂)⁺CH₂CH₃', f: { C: 5, H: 13, O: 1 }, q: 1, atoms: croix(['O', 0, -1, { lab: 'OH₂', q: 1, lp: 1 }]), bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [4, 5, 1]] },
  mbuc: { nom: 'carbocation', sd: '(CH₃)₂C⁺CH₂CH₃', f: { C: 5, H: 11 }, q: 1, atoms: [...croix(null, 1), ['H', 1, 1, { lab: 'H' }]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [3, 4, 1], [3, 5, 1]] },
  mbut2ene: { nom: '2-méthylbut-2-ène', sd: '(CH₃)₂C=CHCH₃', f: { C: 5, H: 10 }, q: 0, atoms: croix(null), bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 2], [3, 4, 1]] },
  mbut1ene: { nom: '2-méthylbut-1-ène', sd: 'CH₂=C(CH₃)CH₂CH₃', f: { C: 5, H: 10 }, q: 0, atoms: croix(null), bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [3, 4, 1]] },
  mbubr: { nom: '2-bromo-2-méthylbutane', sd: 'CH₃CH₂C(Br)(CH₃)₂', f: { C: 5, H: 11, Br: 1 }, q: 0, atoms: croix(['Br', 0, -1, { lp: 3 }]), bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [4, 5, 1]] },
};
// mécanisme : chaque étape est une « réaction » que la scène sait dessiner ; fleches : de / a = [molécule, atome, dx, dy, (atome2 pour le milieu d’une liaison)]
export const REACTIONS = {
  // bilans
  g1: { type: 'eli', reactifs: ['propan2ol'], produits: ['propene', 'h2o'], cat: 'H⁺', bilan: 'Le propan-2-ol perd H₂O : un seul alcène, le propène.' },
  g2: { type: 'eli', reactifs: ['pentanol'], produits: ['pent2ene', 'h2o'], cat: 'H⁺', bilan: 'Les deux carbones voisins de C–OH sont équivalents : un seul alcène, le pent-2-ène.' },
  g3: { type: 'eli', reactifs: ['cyclohexanol'], produits: ['cyclohexene', 'h2o'], cat: 'H⁺', bilan: 'Le cyclohexanol perd H₂O et donne le cyclohexène.' },
  g4: { type: 'eli', reactifs: ['mbuoh'], produits: ['mbut2ene', 'h2o'], cat: 'H⁺', bilan: 'Le H part du CH₂ voisin : on obtient le 2-méthylbut-2-ène.' },
  g5: { type: 'eli', reactifs: ['mbuoh'], produits: ['mbut1ene', 'h2o'], cat: 'H⁺', bilan: 'Le H part d’un CH₃ voisin : on obtient le 2-méthylbut-1-ène.' },
  g6: { type: 'sub', reactifs: ['mbuoh', 'hbr'], produits: ['mbubr', 'h2o'], cat: '', bilan: 'Le groupe OH est remplacé par Br : substitution (HBr est un réactif).' },
  // mécanisme de la déshydratation
  d1: { type: 'meca', reactifs: ['mbuoh', 'hplus'], produits: ['mbuohp'], titre: 'Étape 1 : protonation', cat: '', bilan: 'Un doublet de l’oxygène capte H⁺ : l’alcool est protoné.', fleches: [{ de: ['mbuoh', 1, -2, -15], a: ['hplus', 0, -4, -12], dc: -40 }] },
  d2: { type: 'meca', reactifs: ['mbuohp'], produits: ['mbuc', 'h2o'], titre: 'Étape 2 : départ de l’eau', cat: '', bilan: 'La liaison C–O se rompt : l’eau part et il reste un carbocation.', fleches: [{ de: ['mbuohp', 0, -4, 8, 1], a: ['mbuohp', 1, -22, 4], dc: -14 }] },
  d3: { type: 'meca', reactifs: ['mbuc'], produits: ['mbut2ene', 'hplus'], titre: 'Étape 3 : perte de H⁺', cat: '', bilan: 'Le doublet de la liaison C–H forme C=C : H⁺ est libéré.', fleches: [{ de: ['mbuc', 3, 7, 22], a: ['mbuc', 3, -16, -9], dc: 16 }] },
  // substitution : même départ, puis attaque de Br⁻
  s1: { type: 'meca', reactifs: ['mbuoh', 'hbr'], produits: ['mbuohp', 'bromure'], titre: 'Étape 1 : protonation par HBr', cat: '', bilan: 'HBr cède H⁺ à l’oxygène : on obtient l’alcool protoné et Br⁻.', fleches: [{ de: ['mbuoh', 1, -2, -15], a: ['hbr', 0, -4, -12], dc: -40 }, { de: ['hbr', 0, 2, -6, 1], a: ['hbr', 1, -14, -15], dc: -14 }] },
  s3: { type: 'meca', reactifs: ['mbuc', 'bromure'], produits: ['mbubr'], titre: 'Étape 3 : attaque de Br⁻', cat: '', bilan: 'Br⁻ (nucléophile) se lie au carbocation (site électrophile).', fleches: [{ de: ['bromure', 0, -4, -16], a: ['mbuc', 0, -9, -13], dc: 34 }] },
};
export const IDR = Object.keys(REACTIONS);
// vues d’un alcool seul (défi) : pas de produit dessiné
Object.keys({ propan2ol: 1, pentanol: 1, cyclohexanol: 1, mbuoh: 1 }).forEach(a => { REACTIONS['v_' + a] = { type: 'meca', reactifs: [a], produits: [] }; });
export const BILANS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
export const MECAS = { desh: { nom: 'déshydratation', etapes: ['d1', 'd2', 'd3'] }, subst: { nom: 'substitution par HBr', etapes: ['s1', 'd2', 's3'] } };
export const equation = r => `${REACTIONS[r].reactifs.map(k => MOLS[k].sd).join(' + ')} → ${REACTIONS[r].produits.map(k => MOLS[k].sd).join(' + ')}`;
const bilanAtomes = ks => { const t = {}; let q = 0; ks.forEach(k => { for (const [e, n] of Object.entries(MOLS[k].f)) t[e] = (t[e] || 0) + n; q += MOLS[k].q; }); return { t, q }; };
export const equilibre = r => { const a = bilanAtomes(REACTIONS[r].reactifs), b = bilanAtomes(REACTIONS[r].produits); return a.q === b.q && Object.keys({ ...a.t, ...b.t }).every(e => (a.t[e] || 0) === (b.t[e] || 0)); };
export const masseM = k => Object.entries(MOLS[k].f).reduce((s, [e, n]) => s + n * M_AT[e], 0);
// formule brute d’un alcool CnH(2n+2)O saturé acyclique : l’alcène a un H₂O de moins
export const formuleAlcene = k => { const f = { ...MOLS[k].f }; f.H -= 2; f.O -= 1; return f; };
export const brute = f => ['C', 'H', 'O', 'Br'].filter(e => f[e]).map(e => e + (f[e] > 1 ? String(f[e]).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('') : '')).join('');
// alcools du défi « formule » : alcène(s) possible(s), nombre d’alcènes de squelette différent
export const ALCOOLS = {
  propan2ol: { alcenes: ['propene'], n: 1, why: 'les deux carbones voisins de C–OH sont équivalents (deux CH₃)' },
  pentanol: { alcenes: ['pent2ene'], n: 1, why: 'les deux carbones voisins de C–OH sont équivalents (deux CH₂)' },
  cyclohexanol: { alcenes: ['cyclohexene'], n: 1, why: 'les deux carbones voisins de C–OH sont équivalents (deux CH₂ du cycle)' },
  mbuoh: { alcenes: ['mbut2ene', 'mbut1ene'], n: 2, why: 'les carbones voisins sont de deux sortes : CH₂ (donne le but-2-ène) et CH₃ (donne le but-1-ène)' },
};
export const IDA = Object.keys(ALCOOLS);
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => [...t].sort(() => Math.random() - 0.5);
export const tirageFormule = () => { const a = tire(IDA); return { a, opts: melange(optsFormule(a)) }; };
export const diagFormule = (d, rep) => {
  const A = ALCOOLS[d.a], f = brute(formuleAlcene(d.a)), bonF = rep.f === f, bonN = rep.n === A.n;
  const msg = (bonF && bonN) ? `Correct : ${MOLS[d.a].nom} perd H₂O et donne ${f}, avec ${A.n} alcène${A.n > 1 ? 's' : ''} possible${A.n > 1 ? 's' : ''}.`
    : !bonF ? `La formule de l’alcène est celle de l’alcool moins H₂O : ${f}.` : `Il y a ${A.n} alcène${A.n > 1 ? 's' : ''} possible${A.n > 1 ? 's' : ''} : ${A.why}.`;
  return { ok: bonF && bonN, msg };
};
export const optsFormule = a => { const f = formuleAlcene(a), cand = [brute(f), brute({ ...f, H: f.H + 2 }), brute({ ...f, H: f.H - 2 }), brute(MOLS[a].f)]; return [...new Set(cand)]; };
// défi « rôles » : classer les espèces d’un mécanisme
export const ROLES = ['réactif', 'catalyseur', 'intermédiaire', 'produit'];
export const ESPECES = {
  desh: [['mbuoh', 'réactif'], ['hplus', 'catalyseur'], ['mbuohp', 'intermédiaire'], ['mbuc', 'intermédiaire'], ['mbut2ene', 'produit'], ['h2o', 'produit']],
  subst: [['mbuoh', 'réactif'], ['hbr', 'réactif'], ['mbuohp', 'intermédiaire'], ['bromure', 'intermédiaire'], ['mbuc', 'intermédiaire'], ['mbubr', 'produit'], ['h2o', 'produit']],
};
export const tirageRoles = () => { const m = tire(['desh', 'subst']); return { m, esp: melange(ESPECES[m].map(([k]) => k)), rep: {} }; };
export const diagRoles = d => { const att = Object.fromEntries(ESPECES[d.m]); const faux = d.esp.filter(k => d.rep[k] !== att[k]); const vide = d.esp.some(k => !d.rep[k]);
  if (vide) return { ok: false, msg: 'Choisissez un rôle pour chaque espèce.' };
  if (!faux.length) return { ok: true, msg: 'Correct : un catalyseur est consommé puis régénéré ; un intermédiaire est formé puis consommé ; un réactif disparaît, un produit apparaît.' };
  const k = faux[0]; return { ok: false, msg: `${MOLS[k].nom} : revoyez son rôle. ${att[k] === 'catalyseur' ? 'Consommé à l’étape 1 puis régénéré à l’étape 3 : c’est un catalyseur.' : att[k] === 'intermédiaire' ? 'Formé dans une étape, consommé dans la suivante : c’est un intermédiaire.' : att[k] === 'réactif' ? 'Présent au début et totalement consommé : c’est un réactif.' : 'Apparaît dans le bilan : c’est un produit.'}` }; };
