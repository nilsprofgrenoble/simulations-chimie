// ====================================================
//  « LE TP RATÉ » ET « DESSINE L'INVISIBLE » EN DIRECT. Aucun changement de base : une réponse tient dans les deux nombres
//  entre 0 et 1 que le serveur accepte pour les clés finissant par « -doigt » (supabase/88).
//  TP raté : [erreur choisie, taille réglée]. Invisible : le nombre de chaque espèce (4 au plus), deux par nombre.
//  Test : node src/directModele.test.mjs
// ====================================================
import * as T from './tpRateModele.js';
import * as M from './invisibleModele.js';
import { INVISIBLE_CONDUCTIMETRIE } from './invisibleSituations.js';

const RATES = [
  { jeu: T.JEU_1STL, niveau: '1STL', nom: 'Titrage d’un acide faible' },
  { jeu: T.JEU_TSTL, niveau: 'TSTL', nom: 'Titrage pH-métrique' },
  { jeu: T.JEU_BTS_POT, niveau: 'BTS', nom: 'Fer(II) par cérium(IV)' },
  { jeu: T.JEU_BTS_ETAL, niveau: 'BTS', nom: 'Dosage par étalonnage' },
];
const INVISIBLES = [{ cle: 'conductimetrie', D: INVISIBLE_CONDUCTIMETRIE, niveau: 'TG', nom: 'Acide chlorhydrique et soude' }];

export const ACTIVITES_SIM = [
  ...INVISIBLES.flatMap(s => s.D.moments.map(m => ({ cle: `invisible-${s.cle}-${m.cle}-doigt`, type: 'invisible', niveaux: [s.niveau], nom: `${s.nom} : ${m.titre.toLowerCase()}`, D: s.D, moment: m }))),
  ...RATES.flatMap(r => r.jeu.dossiers.map((_, k) => ({ cle: `rate-${r.jeu.cle}-${k}-doigt`, type: 'rate', niveaux: [r.niveau], nom: `${r.nom} : groupe ${'ABCDEFGH'[k]}`, jeu: r.jeu, k }))),
];
export const activiteDe = cle => ACTIVITES_SIM.find(a => a.cle === cle);

const rang = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v * n)));
const paire = v => Array.isArray(v) && v.length === 2 && v.every(x => typeof x === 'number' && x >= 0 && x <= 1);
export const paires = traces => (traces || []).filter(paire);

// ---------- TP raté : reponse = { id, i } ----------
export function coderRate(a, { id, i }) {
  const n = a.jeu.erreurs.findIndex(e => e.id === id);
  return [(n + 0.5) / a.jeu.erreurs.length, (i + 0.5) / a.jeu.erreurs[n].tailles.length];
}
export function decoderRate(a, [x, y]) {
  const e = a.jeu.erreurs[rang(x, a.jeu.erreurs.length)];
  return { id: e.id, i: rang(y, e.tailles.length) };
}
// « exact » : la courbe rejouée se confond avec celle du groupe ; « erreur » : la bonne erreur, quelle que soit la taille
export function jugerRate(a, r) {
  const bonne = a.jeu.dossiers[a.k][0], erreur = r.id === bonne;
  return { erreur, exact: erreur && T.comparer(a.jeu, T.courbeDe(a.jeu, r.id, r.i), T.courbeDe(a.jeu, ...a.jeu.dossiers[a.k])).every(x => x.ok) };
}
export function bilanRate(a, traces) {
  const reps = paires(traces).map(t => decoderRate(a, t)), js = reps.map(r => jugerRate(a, r));
  return { total: reps.length, exact: js.filter(j => j.exact).length, bonneErreur: js.filter(j => j.erreur).length,
    choix: a.jeu.erreurs.map(e => ({ id: e.id, nom: e.nom, nb: reps.filter(r => r.id === e.id).length })) };
}
export const exemplesRate = a => Array.from({ length: 24 }, (_, n) => {
  const [id, t] = a.jeu.dossiers[a.k], autres = a.jeu.erreurs.filter(e => e.id !== id), e = autres[(n * 3) % autres.length];
  return coderRate(a, n % 5 < 3 ? { id, i: n % 10 === 2 ? (t + 1) % a.jeu.erreurs.find(x => x.id === id).tailles.length : t } : { id: e.id, i: n % e.tailles.length });
});

// ---------- dessine l'invisible : reponse = composition { espèce: nombre } ----------
const BASE = 21;                                    // de 0 à NB_PLACES = 20
export function coderCompo(D, c) {
  const v = Object.keys(D.especes).map(k => Math.min(20, c[k] || 0)), mot = (a = 0, b = 0) => (a + BASE * b + 0.5) / (BASE * BASE);
  return [mot(v[0], v[1]), mot(v[2], v[3])];
}
export function decoderCompo(D, [x, y]) {
  const n = [x, y].flatMap(v => { const m = rang(v, BASE * BASE); return [m % BASE, Math.floor(m / BASE)]; });
  return Object.fromEntries(Object.keys(D.especes).map((k, i) => [k, n[i]]));
}
export function bilanInvisible(a, traces) {
  const compos = paires(traces).map(t => decoderCompo(a.D, t)), js = compos.map(c => M.juger(a.D, a.moment.ajouts, c));
  const criteres = js.length ? js[0].map(j => ({ cle: j.cle, titre: M.TITRES[j.cle], nb: js.filter(l => l.find(x => x.cle === j.cle)?.ok).length })) : [];
  const groupes = new Map();
  compos.forEach((c, i) => { const id = JSON.stringify(c); const g = groupes.get(id) || { c, nb: 0, ok: M.reussi(js[i]) }; g.nb += 1; groupes.set(id, g); });
  return { total: compos.length, reussis: js.filter(M.reussi).length, criteres, beckers: [...groupes.values()].sort((x, y) => y.nb - x.nb) };
}
export const exemplesInvisible = a => {
  const juste = M.attendu(a.D, a.moment.ajouts), k = Object.keys(a.D.especes);
  const variantes = [juste, juste, juste, { ...juste, [k[1]]: 0, [k[2]]: 0 }, { ...a.D.depart, ...M.verses(a.D, a.moment.ajouts) }, { ...juste, [k[2]]: 0 }];
  return Array.from({ length: 24 }, (_, n) => coderCompo(a.D, variantes[(n * 5) % variantes.length]));
};
