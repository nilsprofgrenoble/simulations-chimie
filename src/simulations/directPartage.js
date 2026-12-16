// ═══════════════════════════════════════════════════════════════════════════
//  « Envoyer cette séance à un collègue » (P4, 16 déc. 2026).
//  Le site n'envoie rien : il prépare un lien et un message pour le courriel du professeur (mailto:).
//  Le lien ne contient que le chapitre et les identifiants de questions de la banque : jamais une question écrite à la main,
//  jamais un nom de classe, un élève ou une réponse. Il ouvre l'essai public sur ces mêmes questions.
//  Chez le collègue, les questions sont gardées dans son navigateur (localStorage) et proposées comme séance prête à sa première visite de « Mes classes ».
//  Fonctions pures, testées dans directPartage.test.mjs.
// ═══════════════════════════════════════════════════════════════════════════
import { enonceEnregistre } from './directDerniere.js';

export const MAX_QUESTIONS_LIEN = 20;
const SEP = '.';

// Questions d'une séance (rangées du serveur) → { chapitre, ids } des questions de la banque (le chapitre le plus présent) ; null s'il n'y en a aucune
export function identifiantsBanque(questionsSeance, BANQUE) {
  const index = new Map();
  for (const [chap, B] of Object.entries(BANQUE || {})) for (const q of B.questions || []) {
    const k = enonceEnregistre(q);
    if (!index.has(k)) index.set(k, []);
    index.get(k).push({ chap, q });
  }
  const trouvees = [];
  for (const row of questionsSeance || []) {
    const cands = (index.get(row.enonce) || []).filter(c => c.q.type === row.type);
    if (cands.length === 1) trouvees.push(cands[0]);
    else if (cands.length > 1) { const t = cands.filter(c => c.chap === row.chapitre); if (t.length) trouvees.push(t[0]); }
  }
  if (!trouvees.length) return null;
  const n = {};
  for (const t of trouvees) n[t.chap] = (n[t.chap] || 0) + 1;
  const chapitre = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  const ids = [...new Set(trouvees.filter(t => t.chap === chapitre).map(t => t.q.id))].slice(0, MAX_QUESTIONS_LIEN);
  return ids.length ? { chapitre, ids } : null;
}

// Lien vers l'essai public (page 349) : ?sim=349&dchap=chapitre&dq=id.id.id
export const lienPartage = (base, { chapitre, ids }) => `${base}?sim=349&dchap=${encodeURIComponent(chapitre)}&dq=${ids.map(encodeURIComponent).join(SEP)}`;

// Lecture d'un lien reçu : valide tout contre la banque (chapitre connu, questions du chapitre) ; null si rien d'exploitable
export function lirePartage(search, BANQUE) {
  try {
    const p = new URLSearchParams(search || '');
    const chapitre = p.get('dchap'), brut = p.get('dq');
    const B = BANQUE?.[chapitre];
    if (!B || !brut) return null;
    const connues = new Set(B.questions.map(q => q.id));
    const ids = [...new Set(brut.split(SEP).filter(id => connues.has(id)))].slice(0, MAX_QUESTIONS_LIEN);
    return ids.length ? { chapitre, ids } : null;
  } catch { return null; }
}

// Courriel prêt à écrire : rien n'est envoyé par le site
export function courrielPartage(nomClasse, lien) {
  const classe = (nomClasse || '').trim();
  const corps = `J’ai fait ça avec mes ${classe || 'élèves'}, essaie en 2 minutes, sans compte : ${lien}`;
  const sujet = 'Une séance de questions en direct à essayer';
  return { sujet, corps, href: `mailto:?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}` };
}

// ── Séance reçue, gardée dans le navigateur du collègue jusqu'à sa première visite de « Mes classes » ──
export const CLE_RECUE = 'paillasse-direct-recue';
const TRENTE_JOURS = 30 * 24 * 3600 * 1000;
const stockage = () => { try { return globalThis.localStorage || null; } catch { return null; } };
export function garderRecue({ chapitre, ids }, maintenant = Date.now(), st = stockage()) {
  if (!st || !chapitre || !ids?.length) return false;
  try { st.setItem(CLE_RECUE, JSON.stringify({ chapitre, ids, t: maintenant })); return true; } catch { return false; }
}
export function lireRecue(BANQUE, maintenant = Date.now(), st = stockage()) {
  if (!st) return null;
  try {
    const o = JSON.parse(st.getItem(CLE_RECUE) || 'null');
    if (!o || typeof o.chapitre !== 'string' || !Array.isArray(o.ids) || !(maintenant - o.t <= TRENTE_JOURS) || o.t > maintenant + 60000) { if (o !== null) effacerRecue(st); return null; }
    const B = BANQUE?.[o.chapitre];
    const connues = new Set((B?.questions || []).map(q => q.id));
    const ids = o.ids.filter(id => typeof id === 'string' && connues.has(id)).slice(0, MAX_QUESTIONS_LIEN);
    return ids.length ? { chapitre: o.chapitre, ids, t: o.t } : null;
  } catch { return null; }
}
export function effacerRecue(st = stockage()) { try { st?.removeItem(CLE_RECUE); } catch { /* stockage refusé */ } }
