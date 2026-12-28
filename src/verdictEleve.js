// ====================================================
//  Ce que l'élève lit après une question interactive : avait-il juste, et est-ce grave. Calculé sur son téléphone, à partir de la réponse
//  qu'il a envoyée (mêmes codages que le tableau). La séance avec code garde ces réponses sur le téléphone jusqu'au soir, pour le bilan
//  de fin ; rien de plus n'est envoyé au serveur. Test : node src/verdictEleve.test.mjs
// ====================================================
import * as D from './directModele.js';
import * as M from './invisibleModele.js';
import * as T from './tpRateModele.js';
import * as R from './robotModele.js';
import * as C from './chargeModele.js';
import * as E from './encoreModele.js';
import { decoderSelon, lireSelon } from './selonModele.js';
import { finDeJournee } from './simulations/memoDirect.js';

const PAS_GRAVE = 'Ce n’est pas grave : ces questions piègent beaucoup de monde, et ce n’est pas noté.';
export const ETATS = {
  juste: { titre: 'Tu avais juste.', court: 'Juste', fond: '#dcfce7', bord: '#15803d', texte: 'Bravo. Garde la raison en tête : c’est elle qui compte.' },
  presque: { titre: 'Presque.', court: 'Presque', fond: '#fef9c3', bord: '#ca8a04', texte: PAS_GRAVE },
  pasencore: { titre: 'Pas encore, et ce n’est pas grave.', court: 'Pas encore', fond: '#ffedd5', bord: '#c2410c', texte: 'Ces questions piègent beaucoup de monde : c’est pour cela qu’on les pose. Ce n’est pas noté.' },
  avant: { titre: 'Réponse bien reçue.', court: 'Envoyé', fond: '#eff6ff', bord: '#0b4f94', texte: 'Ni juste ni faux aujourd’hui : on reprend ces idées à la fin du chapitre.' },
  rien: { titre: 'Tu n’as pas répondu à celle-ci.', court: 'Sans réponse', fond: '#f1f5f9', bord: '#64748b', texte: 'Regarde la correction : rien n’est noté.' },
};
const justes = (n, nom, total) => `${n === 0 ? `Aucune ${nom} juste` : `${n} ${nom}${n > 1 ? 's' : ''} juste${n > 1 ? 's' : ''}`} sur ${total}.`;
const selonNote = (bon, total, presque) => (bon === total ? 'juste' : bon >= presque ? 'presque' : 'pasencore');

/** Juge la réponse envoyée (le couple de nombres). null : activité sans verdict (« Montre du doigt », pari dessiné). */
export function verdict(a, point) {
  if (!a?.type) return null;
  if (a.type === 'bilan' && a.moment === 'avant') return point ? { etat: 'avant' } : null;
  if (!point) return { etat: 'rien' };
  if (a.type === 'selon') { const l = lireSelon(a, decoderSelon(a, point)); return { etat: l.code === 'juste' ? 'juste' : l.code === 'fragile' ? 'presque' : 'pasencore', detail: l.code === 'fragile' ? 'Bon schéma, mais pas la bonne raison.' : null, retenir: a.garder }; }
  if (a.type === 'encore') { const n = E.decoderEncore(a, point).filter((v, i) => v === a.items[i].v).length; return { etat: selonNote(n, a.items.length, a.items.length - 2), detail: justes(n, 'situation', a.items.length), retenir: a.garder }; }
  if (a.type === 'bilan') {
    const rep = E.decoderBilan(a, point), n = rep.filter(c => c === 0).length;
    return { etat: selonNote(n, a.sujets.length, a.sujets.length - 1), detail: justes(n, 'réponse', a.sujets.length),
      retenir: a.sujets.some((_, i) => rep[i] !== 0) ? a.sujets.filter((_, i) => rep[i] !== 0).map(s => `${s.apres.q.replace(/…$/, '')}… ${s.apres.ok}.`) : null };
  }
  if (a.type === 'rate') return { etat: D.jugerRate(a, D.decoderRate(a, point)).erreur ? 'juste' : 'pasencore', retenir: T.erreurDe(a.jeu, a.jeu.dossiers[a.k][0]).geste };
  if (a.type === 'invisible') return { etat: M.reussi(M.juger(a.D, a.moment.ajouts, D.decoderCompo(a.D, point))) ? 'juste' : 'pasencore', retenir: a.D.regle };
  if (a.type === 'robot') return { etat: R.juger(a.P, R.decoderProgramme(a.P, point)).ok ? 'juste' : 'pasencore' };
  if (a.type === 'charge') return { etat: C.reussi(a.charges, C.decoderReperes(point, a)) ? 'juste' : 'pasencore' };
  return null;
}

// ---------- ce que le téléphone garde de la séance, jusqu'au soir ----------
export const CLE_INTER = 'paillasse-direct-inter';
const stockage = () => { try { return globalThis.localStorage || null; } catch { return null; } };
export function lireInter(cle, maintenant = Date.now(), st = stockage()) {
  try {
    const m = JSON.parse(st.getItem(CLE_INTER) || 'null');
    if (m && maintenant > m.expire) { st.removeItem(CLE_INTER); return []; }
    return m && m.cle === cle && Array.isArray(m.liste) ? m.liste : [];
  } catch { return []; }
}
/** Ajoute ou met à jour une question de la séance ; sans point, une réponse déjà gardée n'est pas effacée. */
export function garderInter(cle, { id, activite, point = null, px }, maintenant = Date.now(), st = stockage()) {
  if (!cle || !id || !st) return;
  const liste = lireInter(cle, maintenant, st), i = liste.findIndex(x => x.id === id);
  const ligne = { id, activite, point, ...(px ? { px } : {}), t: maintenant };   // px : point touché en pixels du schéma, pour « Montre du doigt »
  if (i < 0) liste.push(ligne); else if (point) liste[i] = ligne;
  try { st.setItem(CLE_INTER, JSON.stringify({ cle, expire: finDeJournee(maintenant), liste: liste.slice(-40) })); } catch { /* stockage refusé : pas de bilan détaillé */ }
}
export const oublierInter = (st = stockage()) => { try { st.removeItem(CLE_INTER); } catch { /* stockage refusé */ } };
export const pointDe = (cle, id) => lireInter(cle).find(x => x.id === id)?.point || null;
