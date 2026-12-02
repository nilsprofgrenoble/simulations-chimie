// ═══════════════════════════════════════════════════════════════════════════
//  SÉANCE D'ESSAI des « Questions en direct » : un faux serveur local, sans élève ni base de données.
//  L'enseignant utilise la VRAIE interface (mêmes boutons, même projection, même classement), mais les réponses
//  viennent d'élèves fictifs qui répondent peu à peu. Rien n'est enregistré, rien n'est envoyé.
//  Même API que ./direct.js (les fonctions utilisées par QuestionsDirectProf).
// ═══════════════════════════════════════════════════════════════════════════
import { BANQUE_DIRECT, versQuestion } from './directBanque.js';
import { estJuste } from './directCalculs.js';

// Taille de la classe fictive : par défaut une vraie classe (30) ; l'enseignant la règle avant de lancer (un enseignant de 36 élèves doit retrouver sa situation)
export const NB_ELEVES_ESSAI = 30;
export const TAILLES_CLASSE_ESSAI = [12, 24, 30, 36];
export const elevesFictifs = (n = NB_ELEVES_ESSAI) => Array.from({ length: n }, (_, i) => ({ user_id: `essai-${i + 1}`, identifiant: `eleve${String(i + 1).padStart(2, '0')}` }));
export const ELEVES_FICTIFS = elevesFictifs();

// Trois questions qualitatives faciles (banque 2GT), sans schéma ni calcul : de quoi parcourir tout le déroulé en 2 minutes.
// L'enseignant les pioche lui-même à l'étape « Choisir » : la banque de l'essai est limitée à ces trois questions.
export const CHAPITRE_ESSAI = '2gt-microscopique';
export const IDENTIFIANTS_ESSAI = ['g2m-entite', 'g2m-molecule', 'ql-g2m-mole'];
export const questionsEssai = () => {
  const B = BANQUE_DIRECT[CHAPITRE_ESSAI];
  return IDENTIFIANTS_ESSAI.map(id => B.questions.find(q => q.id === id)).filter(Boolean).map(q => versQuestion(q));
};

// Pseudos fictifs du classement final (indices dans les listes du site) ; l'élève n° 3 reste « Élève anonyme », comme en vrai quand le pseudo n'est pas visible
const PSEUDOS = [[0, 0], [5, 5], null, [9, 9], [11, 11], [19, 19], [3, 7], [7, 2], [2, 12], [13, 4], [6, 15], [8, 1]];

// Pseudos des 12 premiers élèves : choisis à la main ; au-delà : tirés à pas fixe dans les listes du site (156 adjectifs, 164 noms)
const pseudoFictif = i => (i < PSEUDOS.length ? PSEUDOS[i] : [(i * 13 + 7) % 150, (i * 17 + 11) % 160]);

export function creerApiEssai({ alea = Math.random, nb = NB_ELEVES_ESSAI } = {}) {
  const eleves = elevesFictifs(nb);
  let seance = null, ordreMaj = 1;
  const questions = [], reponses = new Map(), minuteurs = new Map();
  const horloge = () => ordreMaj++;
  const copie = q => ({ ...q });
  const arreterQuestion = qid => { (minuteurs.get(qid) || []).forEach(clearTimeout); minuteurs.delete(qid); };

  // Les élèves fictifs (30 par défaut) répondent entre 0,6 s et 7 s après l'ouverture ; environ 2 sur 3 donnent la bonne réponse
  const lancerReponses = q => {
    const deja = reponses.get(q.id) || [];
    reponses.set(q.id, deja);
    const reste = eleves.filter(e => !deja.some(r => r.user_id === e.user_id));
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
      if (corps.etat === 'ouverte') lancerReponses(q);
      if (corps.etat === 'fermee' || corps.etat === 'corrigee') arreterQuestion(q.id);
      return copie(q);
    },
    supprimerQuestion: async id => { const i = questions.findIndex(x => x.id === id); if (i >= 0) { arreterQuestion(id); questions.splice(i, 1); } },
    reponsesDe: async qid => (reponses.get(qid) || []).map(({ user_id, choix, valeur, maj }) => ({ user_id, choix, valeur, maj })),
    // Même forme que la fonction du serveur : rang, pseudo (adj, nom), nombre de bonnes réponses, temps cumulé sur les bonnes réponses
    classementDe: async () => {
      const lignes = eleves.map((e, i) => {
        let nb_justes = 0, temps = 0, nb_questions = 0;
        for (const q of questions) {
          const r = (reponses.get(q.id) || []).find(x => x.user_id === e.user_id);
          if (!r) continue;
          nb_questions += 1;
          if (estJuste(q, r)) { nb_justes += 1; temps += r.t || 0; }
        }
        return { i, nb_justes, nb_questions, temps: Math.round(temps * 10) / 10 };
      }).filter(l => l.nb_questions > 0).sort((a, b) => b.nb_justes - a.nb_justes || a.temps - b.temps).slice(0, 5);
      return lignes.map((l, k) => ({ rang: k + 1, adj: pseudoFictif(l.i) ? pseudoFictif(l.i)[0] : null, nom: pseudoFictif(l.i) ? pseudoFictif(l.i)[1] : null, nb_justes: l.nb_justes, nb_questions: questions.length, temps: l.temps }));
    },
    arreter: () => { for (const qid of [...minuteurs.keys()]) arreterQuestion(qid); },
  };
  return api;
}
