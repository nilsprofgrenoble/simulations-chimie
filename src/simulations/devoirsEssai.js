// ═══════════════════════════════════════════════════════════════════════════
//  ESSAI DES DEVOIRS (page 357) : logique pure, sans React ni réseau.
//  Une classe imaginaire de 30 élèves ; l'enseignant donne un vrai devoir dans la vraie interface, mais les devoirs
//  sont gardés en mémoire (faux serveur) et les résultats des élèves sont fabriqués, toujours les mêmes.
//  Scénario : donner → deux jours plus tard (qui a fait quoi) → ce qui coince (devoir de rattrapage ciblé).
// ═══════════════════════════════════════════════════════════════════════════
import { chapitreDe } from '../chapitres.js';

export const NB_ELEVES_ESSAI_DEVOIRS = 30;
export const ELEVES_ESSAI_DEVOIRS = Array.from({ length: NB_ELEVES_ESSAI_DEVOIRS }, (_, i) => ({ user_id: `essai-${i + 1}`, identifiant: `Élève ${i + 1}` }));
// L'élève dont on montre le téléphone : il fait partie de ceux qui ont eu du mal (il recevra donc le devoir de rattrapage)
export const ELEVE_SUIVI = 'essai-7';
export const CHAPITRE_ESSAI_DEVOIRS = '2gt-microscopique';

const MS_JOUR = 86400000;
const jourISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dansNJours = (n, maintenant = new Date()) => jourISO(new Date(maintenant.getTime() + n * MS_JOUR));

// Un élément du catalogue appartient-il au chapitre ? (même règle que le filtre « chapitre » du formulaire de devoir)
export function dansChapitre(chapitre, i) {
  const c = chapitreDe(chapitre);
  return !!c && ((i.sim != null && c.sims.includes(Number(i.sim))) || (i.comp !== 'REA' && i.comp !== 'DÉFI' && i.domaine != null && c.domaines.includes(i.domaine)));
}

// Trois activités du chapitre pour préremplir le devoir : une simulation (parcours guidé), puis deux exercices
// de compétences différentes (qualitatifs d'abord : S'APP, ANA, VAL ; un calcul REA seulement s'il n'y a rien d'autre).
// Toujours les mêmes pour un chapitre donné. items : catalogue des devoirs (catalogueDevoirs()).
export function activitesEssai(chapitre, items) {
  const du = items.filter(i => dansChapitre(chapitre, i));
  const sim = du.find(i => i.comp === 'SIM');
  const exos = [];
  for (const comp of ["S'APP", 'ANA', 'VAL', 'REA']) {
    const e = du.find(i => i.comp === comp && !exos.includes(i));
    if (e && exos.length < 2) exos.push(e);
  }
  for (const e of du) if (exos.length < 2 && e.comp !== 'SIM' && e.comp !== 'DÉFI' && !exos.includes(e)) exos.push(e);
  return [sim, ...exos].filter(Boolean).map(i => i.cle);
}

// Faux serveur des devoirs de simulation (mêmes réponses que src/devoirsServeur.js et l'API « devoirs »)
export function creerApiDevoirsEssai({ maintenant = () => new Date() } = {}) {
  const devoirs = [];
  let n = 0;
  const api = {
    lire: async () => ({ liste: devoirs.map(d => ({ ...d })), dispo: true, cible: true, erreur: '' }),
    creer: async corps => {
      const d = { id: `essai-devoir-${++n}`, titre: corps.titre, cles: [...corps.cles], echeance: corps.echeance || null, cree_le: maintenant().toISOString(), eleves: Array.isArray(corps.eleves) ? [...corps.eleves] : null };
      devoirs.unshift(d);
      return d;
    },
    supprimer: async id => { const k = devoirs.findIndex(d => d.id === id); if (k >= 0) devoirs.splice(k, 1); },
    tous: () => devoirs.map(d => ({ ...d })),
    // « Deux jours plus tard » : le devoir a été créé il y a deux jours, la date limite approche d'autant
    avancer: jours => {
      for (const d of devoirs) {
        d.cree_le = new Date(new Date(d.cree_le).getTime() - jours * MS_JOUR).toISOString();
        if (d.echeance) d.echeance = jourISO(new Date(new Date(`${d.echeance}T12:00:00`).getTime() - jours * MS_JOUR));
      }
    },
  };
  return api;
}

// Petit générateur pseudo-aléatoire à graine fixe : la même classe à chaque essai
function graine(s) { let x = s >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }

// Résultats fabriqués des 30 élèves sur le devoir « d » (clés : une simulation puis des exercices), deux jours après sa création.
//  • 4 élèves n'ont rien commencé ;
//  • 9 élèves ont eu du mal sur le DERNIER exercice (jamais réussi, réussi après la correction, ou après 3 essais ou plus),
//    dont l'élève suivi (ELEVE_SUIVI), qui n'a pas réussi cet exercice ;
//  • les autres ont tout fait, avec quelques variations ;
//  • 2 élèves ont commencé la simulation sans aller au bout du parcours guidé (3 min sur 5).
// defisDe : défis d'une simulation (les réussir fait partie de la simulation) ; maintenant : instant des résultats.
export const INACTIFS = ['essai-4', 'essai-13', 'essai-21', 'essai-28'];
export const EN_DIFFICULTE = ['essai-2', 'essai-7', 'essai-9', 'essai-11', 'essai-16', 'essai-19', 'essai-23', 'essai-26', 'essai-30'];
export const GUIDE_INACHEVE = ['essai-14', 'essai-25'];
export function resultatsEssai(d, eleves = ELEVES_ESSAI_DEVOIRS, { maintenant = new Date(), defisDe = () => [] } = {}) {
  const alea = graine(42), lignes = [];
  const quand = k => new Date(maintenant.getTime() - (k % 40) * 3600000 - 600000).toISOString();     // étalé sur les deux derniers jours
  const sims = d.cles.filter(c => c.startsWith('sim:')), exos = d.cles.filter(c => !c.startsWith('sim:'));
  const dur = exos[exos.length - 1];
  eleves.forEach((e, k) => {
    if (INACTIFS.includes(e.user_id)) return;
    const maj = quand(k * 7 + 3);
    for (const s of sims) {
      const id = s.slice(4), inacheve = GUIDE_INACHEVE.includes(e.user_id);
      lignes.push({ user_id: e.user_id, cle: `sim:${id}:guide`, reussi: !inacheve, duree_s: inacheve ? 190 : 330 + Math.floor(alea() * 300), essais: 1, corrections_vues: 0, maj });
      if (!inacheve) for (const k2 of defisDe(id)) lignes.push({ user_id: e.user_id, cle: k2, reussi: true, essais: 1, corrections_vues: 0, maj });
    }
    for (const x of exos) {
      if (x === dur && EN_DIFFICULTE.includes(e.user_id)) {
        const r = EN_DIFFICULTE.indexOf(e.user_id) % 3;          // 0 : jamais réussi ; 1 : réussi avec la correction ; 2 : réussi après 3 essais
        const bloque = e.user_id === ELEVE_SUIVI || r === 0;
        lignes.push({ user_id: e.user_id, cle: x, reussi: !bloque, essais: bloque ? 3 : r === 2 ? 3 : 2, corrections_vues: !bloque && r === 1 ? 1 : 0, maj });
      } else {
        const essais = alea() < 0.75 ? 1 : 2;
        lignes.push({ user_id: e.user_id, cle: x, reussi: true, essais, corrections_vues: 0, maj });
      }
    }
  });
  return lignes;
}
