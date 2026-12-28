// ====================================================
//  « LE TP RATÉ » ET « DESSINE L'INVISIBLE » EN DIRECT. Aucun changement de base : une réponse tient dans les deux nombres
//  entre 0 et 1 que le serveur accepte pour les clés finissant par « -doigt » (supabase/88).
//  TP raté : [erreur choisie, taille réglée]. Invisible : le nombre de chaque espèce (6 au plus).
//  Robot obéissant : les cartes du programme. Charge cachée : la case de chaque repère. Selon vous : schéma, raison et hésitation.
//  Test : node src/directModele.test.mjs
// ====================================================
import * as T from './tpRateModele.js';
import * as M from './invisibleModele.js';
import * as S from './invisibleSituations.js';
import { ROBOTS } from './robotModele.js';
import { CHARGES } from './chargeModele.js';
import { SELON } from './selonModele.js';
import { ENCORE, BILANS } from './encoreModele.js';

const RATES = [
  { jeu: T.JEU_TG_COND, niveaux: ['TG'], nom: 'Titrage conductimétrique' },
  { jeu: T.JEU_1STL, niveaux: ['1STL'], nom: 'Titrage d’un acide faible' },
  { jeu: T.JEU_TSTL, niveaux: ['TSTL'], nom: 'Titrage pH-métrique' },
  { jeu: T.JEU_BTS_POT, niveaux: ['BTS'], nom: 'Fer(II) par cérium(IV)' },
  { jeu: T.JEU_BTS_ETAL, niveaux: ['1G', 'BTS'], nom: 'Dosage par étalonnage' },
];
const INVISIBLES = [
  { cle: 'conductimetrie', D: S.INVISIBLE_CONDUCTIMETRIE, niveaux: ['TG'], nom: 'Acide chlorhydrique et soude' },
  { cle: 'acide-faible', D: S.INVISIBLE_ACIDE_FAIBLE, niveaux: ['1STL', 'TSTL'], nom: 'Acide méthanoïque et soude' },
  { cle: 'precipitation', D: S.INVISIBLE_PRECIPITATION, niveaux: ['TSTL'], nom: 'Précipitation du chlorure d’argent' },
  { cle: 'diiode', D: S.INVISIBLE_DIIODE, niveaux: ['1G'], nom: 'Diiode et thiosulfate' },
  { cle: 'acide-oxalique', D: S.INVISIBLE_OXALIQUE, niveaux: ['TSTL'], nom: 'Acide oxalique et soude' },
  { cle: 'fer-permanganate', D: S.INVISIBLE_FER_PERMANGANATE, niveaux: ['TSTL', 'BTS'], nom: 'Fer(II) et permanganate' },
];

const NIVEAUX_ROBOT = { dilution: ['2GT', '1G', '1STL', 'TSTI2D', 'BTS'], dilution5: ['2GT', '1G', '1STL', 'TSTI2D', 'BTS'], dissolution: ['2GT', '1G', '1STL', 'BTS'] };

export const ACTIVITES_SIM = [
  ...INVISIBLES.flatMap(s => s.D.moments.map(m => ({ cle: `invisible-${s.cle}-${m.cle}-doigt`, type: 'invisible', niveaux: s.niveaux, nom: `${s.nom} : ${m.titre.toLowerCase()}`, D: s.D, moment: m }))),
  ...RATES.flatMap(r => r.jeu.dossiers.map((_, k) => ({ cle: `rate-${r.jeu.cle}-${k}-doigt`, type: 'rate', niveaux: r.niveaux, nom: `${r.nom} : groupe ${'ABCDEFGH'[k]}`, jeu: r.jeu, k }))),
  ...ROBOTS.map(a => ({ ...a, niveaux: NIVEAUX_ROBOT[a.P.cle] })),
  ...CHARGES.map(a => ({ ...a, niveaux: ['1G'] })),
  ...SELON.map(a => Object.assign(a, { niveaux: a.niveaux || ['2GT'] })),
  ...ENCORE,
  ...BILANS,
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
// deux nombres : 2 espèces chacun (jusqu'à 4 espèces), sinon 3
const parMot = D => (Object.keys(D.especes).length > 4 ? 3 : 2);
export function coderCompo(D, c) {
  const k = Object.keys(D.especes), n = parMot(D), mot = m => (k.slice(m * n, (m + 1) * n).reduce((s, e, i) => s + Math.min(20, c[e] || 0) * BASE ** i, 0) + 0.5) / BASE ** n;
  return [mot(0), mot(1)];
}
export function decoderCompo(D, t) {
  const n = parMot(D), chiffres = t.flatMap(v => { const m = rang(v, BASE ** n); return Array.from({ length: n }, (_, i) => Math.floor(m / BASE ** i) % BASE); });
  return Object.fromEntries(Object.keys(D.especes).map((k, i) => [k, chiffres[i]]));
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
  const sans = (...e) => ({ ...juste, ...Object.fromEntries(e.map(x => [x, 0])) });
  const variantes = [juste, juste, juste, sans(k[1], k[2]), { ...a.D.depart, ...M.verses(a.D, a.moment.ajouts) }, sans(k[2])];
  return Array.from({ length: 24 }, (_, n) => coderCompo(a.D, variantes[(n * 5) % variantes.length]));
};
