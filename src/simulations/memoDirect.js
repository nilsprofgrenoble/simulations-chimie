// ═══════════════════════════════════════════════════════════════════════════
//  MÉMO DE LA SÉANCE (élève SANS compte, page « Rejoindre une séance », P1 du 16 déc. 2026)
//  Pendant une séance avec code, chaque question qui arrive CORRIGÉE sur le téléphone est gardée sur ce téléphone
//  seulement (localStorage, une seule entrée), pour que l'élève puisse refaire ses questions ratées après la séance.
//  Rien n'est envoyé au serveur. L'entrée est effacée le soir même (23 h 59 au plus tard, et jamais plus de 24 h), et une
//  entrée périmée est effacée dès qu'on la lit (et au chargement du site, voir nettoyerMemoDirect).
//  Navigation privée ou stockage refusé : tout est silencieusement sans effet (les boutons de fin de séance n'apparaissent pas).
//  Fonctions pures, testées dans memoDirect.test.mjs (le stockage est injectable).
// ═══════════════════════════════════════════════════════════════════════════
export const CLE_MEMO = 'paillasse-direct-memo';
const MAX_QUESTIONS = 40;
const VINGT_QUATRE_H = 24 * 3600 * 1000;

const stockageParDefaut = () => { try { return globalThis.localStorage || null; } catch { return null; } };

// Fin de la journée locale (23 h 59 min 59 s) du moment donné
export const finDeJournee = maintenant => { const d = new Date(maintenant); d.setHours(23, 59, 59, 999); return d.getTime(); };

const efface = st => { try { st?.removeItem(CLE_MEMO); } catch { /* stockage refusé */ } };

// Lit l'entrée ; une entrée périmée ou illisible est effacée et la fonction rend null.
export function lireMemo(maintenant = Date.now(), st = stockageParDefaut()) {
  if (!st) return null;
  let m = null;
  try { m = JSON.parse(st.getItem(CLE_MEMO) || 'null'); } catch { efface(st); return null; }
  if (m === null) return null;
  const ok = m && typeof m === 'object' && Array.isArray(m.questions) && typeof m.cle === 'string'
    && Number.isFinite(m.expire) && Number.isFinite(m.cree) && maintenant <= m.expire && maintenant - m.cree <= VINGT_QUATRE_H && m.cree <= maintenant + 60000;
  if (!ok) { efface(st); return null; }
  return m;
}

export const effacerMemo = (st = stockageParDefaut()) => efface(st);
// Appelée au chargement du site : efface seulement ce qui est périmé (ou illisible)
export const nettoyerMemoDirect = (maintenant = Date.now(), st = stockageParDefaut()) => { lireMemo(maintenant, st); };

// Ce qu'on garde d'une question corrigée reçue du serveur (voir direct_courante_invite, supabase/51)
export function resumeQuestion(q) {
  const ma = !q.ma_reponse ? null : q.type === 'qcm' ? { choix: q.ma_reponse.choix } : { valeur: q.ma_reponse.valeur };
  return {
    id: q.id, type: q.type, enonce: q.enonce, donnee: q.donnee ?? null, choix: q.type === 'qcm' ? q.choix : null, unite: q.unite ?? null, figure: q.figure ?? null,
    bonne: q.type === 'qcm' ? q.bonne : null, attendue: q.type === 'num' ? q.attendue : null, explication: q.explication ?? null, ma,
    juste: q.juste === true ? true : q.juste === false ? false : null,
  };
}

// Ajoute (ou met à jour) une question corrigée. `seance` = { cle, titre, numero } ; `cle` identifie la séance (début du jeton de l'élève).
// Une autre séance remplace l'entrée. Rend true si l'écriture a réussi.
export function memoriserQuestion(seance, q, maintenant = Date.now(), st = stockageParDefaut()) {
  if (!st || !seance?.cle || !q || q.etat !== 'corrigee' || !q.id || (q.type !== 'qcm' && q.type !== 'num')) return false;
  try {
    const courant = lireMemo(maintenant, st);
    const m = courant && courant.cle === seance.cle ? courant : { cle: seance.cle, titre: seance.titre || '', numero: seance.numero ?? null, cree: maintenant, expire: finDeJournee(maintenant), questions: [] };
    const r = resumeQuestion(q), i = m.questions.findIndex(x => x.id === r.id);
    if (i >= 0) m.questions[i] = r; else m.questions.push(r);
    if (m.questions.length > MAX_QUESTIONS) m.questions = m.questions.slice(-MAX_QUESTIONS);
    st.setItem(CLE_MEMO, JSON.stringify(m));
    return true;
  } catch { return false; }          // navigation privée, stockage plein ou refusé
}

// Une autre séance commence : l'entrée de la précédente est effacée tout de suite
export function changerDeSeance(cle, maintenant = Date.now(), st = stockageParDefaut()) {
  const m = lireMemo(maintenant, st);
  if (m && m.cle !== cle) efface(st);
}

// Questions ratées ou restées sans réponse, dans l'ordre de la séance
export const questionsRatees = memo => (memo?.questions || []).filter(q => q.juste !== true);
