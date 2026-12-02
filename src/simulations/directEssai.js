// ═══════════════════════════════════════════════════════════════════════════
//  SÉANCE D'ESSAI des « Questions en direct » : un faux serveur local, sans élève ni base de données.
//  L'enseignant utilise la VRAIE interface (mêmes boutons, même projection, même classement), mais les réponses
//  viennent d'élèves fictifs qui répondent peu à peu. Rien n'est enregistré, rien n'est envoyé.
//  Même API que ./direct.js (les fonctions utilisées par QuestionsDirectProf).
// ═══════════════════════════════════════════════════════════════════════════
import { BANQUE_DIRECT, versQuestion } from './directBanque.js';
import { estJuste } from './directCalculs.js';
import { selectionExpress } from './directExpress.js';

// Taille de la classe fictive : une vraie classe (30)
export const NB_ELEVES_ESSAI = 30;

export const elevesFictifs = (n = NB_ELEVES_ESSAI) => Array.from({ length: n }, (_, i) => ({ user_id: `essai-${i + 1}`, identifiant: `Élève ${i + 1}` }));
export const ELEVES_FICTIFS = elevesFictifs();

// Trois questions par essai. Chapitre par défaut : trois questions qualitatives faciles choisies à la main (2GT), sans schéma ni calcul.
// Autre chapitre (celui de l'enseignant) : les trois premières de la sélection express (qualitatives d'abord, de la plus facile à la plus difficile).
export const CHAPITRE_ESSAI = '2gt-microscopique';
export const IDENTIFIANTS_ESSAI = ['g2m-entite', 'g2m-molecule', 'ql-g2m-mole'];
export const NB_QUESTIONS_ESSAI = 3;
export const questionsEssai = (chapitre = CHAPITRE_ESSAI) => {
  const B = BANQUE_DIRECT[chapitre] || BANQUE_DIRECT[CHAPITRE_ESSAI];
  const choisies = chapitre === CHAPITRE_ESSAI || !BANQUE_DIRECT[chapitre]
    ? IDENTIFIANTS_ESSAI.map(id => B.questions.find(q => q.id === id)).filter(Boolean)
    : selectionExpress(B, { n: NB_QUESTIONS_ESSAI });
  return choisies.map(q => versQuestion(q));
};

// L'élève 1, c'est l'enseignant : il répond lui-même sur le téléphone dessiné à côté du tableau. Les autres répondent seuls.
export const ID_VOUS = 'essai-1';

export function creerApiEssai({ alea = Math.random, nb = NB_ELEVES_ESSAI } = {}) {
  const eleves = elevesFictifs(nb);
  let seance = null, ordreMaj = 1;
  const questions = [], reponses = new Map(), minuteurs = new Map();
  const horloge = () => ordreMaj++;
  const copie = q => ({ ...q });
  const arreterQuestion = qid => { (minuteurs.get(qid) || []).forEach(clearTimeout); minuteurs.delete(qid); };

  // Les élèves fictifs (29 + l'enseignant) répondent entre 0,6 s et 7 s après l'ouverture ; environ 2 sur 3 donnent la bonne réponse
  const lancerReponses = q => {
    const deja = reponses.get(q.id) || [];
    reponses.set(q.id, deja);
    const reste = eleves.filter(e => e.user_id !== ID_VOUS && !deja.some(r => r.user_id === e.user_id));
    const probaJuste = 0.55 + alea() * 0.25;
    arreterQuestion(q.id);
    minuteurs.set(q.id, reste.map(e => setTimeout(() => {
      const juste = alea() < probaJuste;
      const rep = { user_id: e.user_id, maj: horloge(), t: 0.6 + alea() * 6.4 };
      if (q.type === 'qcm') {
        const autres = q.choix.map((_, i) => i).filter(i => i !== q.bonne);
        rep.choix = juste ? q.bonne : autres[Math.floor(alea() * autres.length)];
        rep.valeur = null;
      } else {
        rep.choix = null;
        rep.valeur = juste ? Number(q.attendue) : Number(q.attendue) * (alea() < 0.5 ? 0.1 : 10);
      }
      deja.push(rep);
    }, 600 + alea() * 6400)));
  };

  const api = {
    essai: true,
    seanceActive: async () => (seance && seance.active ? { ...seance } : null),
    seancesPreparees: async () => [],
    creerSeance: async (classeId, titre) => { seance = { id: 'essai', titre, cree_le: new Date().toISOString(), active: true, preparee: false }; questions.length = 0; reponses.clear(); return { ...seance }; },
    lancerSeance: async () => ({ ...seance }),
    majSeance: async (id, corps) => { seance = { ...seance, ...corps }; return { ...seance }; },
    supprimerSeance: async () => {},
    terminerSeance: async () => { if (seance) seance.active = false; questions.forEach(q => arreterQuestion(q.id)); },
    questionsDe: async () => questions.slice().sort((a, b) => a.ordre - b.ordre || a.maj - b.maj).map(copie),
    ajouterQuestion: async (seanceId, q) => { const row = { id: `q-essai-${questions.length + 1}-${horloge()}`, seance_id: seanceId, etat: 'prete', donnee_visible: false, tol_abs: null, maj: horloge(), ...q }; questions.push(row); return copie(row); },
    majQuestion: async (id, corps) => {
      const q = questions.find(x => x.id === id); if (!q) throw new Error('Question introuvable');
      Object.assign(q, corps, { maj: horloge() });
      if (corps.etat === 'ouverte') { q.ouverte_a = Date.now(); lancerReponses(q); }
      if (corps.etat === 'fermee' || corps.etat === 'corrigee') arreterQuestion(q.id);
      return copie(q);
    },
    supprimerQuestion: async id => { const i = questions.findIndex(x => x.id === id); if (i >= 0) { arreterQuestion(id); questions.splice(i, 1); } },
    // Réponse de l'élève 1 (l'enseignant, sur le téléphone dessiné) : comme un vrai élève, il peut changer d'avis tant que la question est ouverte
    repondreVous: async (qid, rep) => {
      const q = questions.find(x => x.id === qid); if (!q || q.etat !== 'ouverte') return false;
      const l = reponses.get(qid) || []; reponses.set(qid, l);
      const i = l.findIndex(r => r.user_id === ID_VOUS), t0 = q.ouverte_a ? (Date.now() - q.ouverte_a) / 1000 : 5;
      const row = { user_id: ID_VOUS, maj: horloge(), t: Math.max(0.5, t0), choix: rep.choix ?? null, valeur: rep.valeur ?? null };
      if (i >= 0) l[i] = row; else l.push(row);
      return true;
    },
    reponsesDe: async qid => (reponses.get(qid) || []).map(({ user_id, choix, valeur, maj }) => ({ user_id, choix, valeur, maj })),
    // Même forme que la fonction du serveur pour une séance avec code : rang, numéro (« Élève 7 »), bonnes réponses, temps cumulé sur les bonnes réponses
    classementDe: async () => {
      const lignes = eleves.map((e, i) => {
        let nb_justes = 0, temps = 0, nb = 0;
        for (const q of questions) {
          const r = (reponses.get(q.id) || []).find(x => x.user_id === e.user_id);
          if (!r) continue;
          nb += 1;
          if (estJuste(q, r)) { nb_justes += 1; temps += r.t || 0; }
        }
        return { numero: i + 1, nb_justes, nb, temps: Math.round(temps * 10) / 10 };
      }).filter(l => l.nb > 0).sort((a, b) => b.nb_justes - a.nb_justes || a.temps - b.temps).slice(0, 5);
      return lignes.map((l, k) => ({ rang: k + 1, numero: l.numero, nb_justes: l.nb_justes, nb_questions: questions.length, temps: l.temps }));
    },
    // Bilan de l'élève 1 (l'enseignant), comme l'écran de fin d'un élève
    bilanVous: () => {
      let nb_repondues = 0, nb_justes = 0;
      for (const q of questions) { const r = (reponses.get(q.id) || []).find(x => x.user_id === ID_VOUS); if (r) { nb_repondues += 1; if (estJuste(q, r)) nb_justes += 1; } }
      return { numero: 1, nb_repondues, nb_justes, nb_questions: questions.length };
    },
    arreter: () => { for (const qid of [...minuteurs.keys()]) arreterQuestion(qid); },
  };
  return api;
}
