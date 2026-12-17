// ════════════════════════════════════════════════════════════════════════════
//  CAHIER DE PROJET (TSTL) : appels à la base (supabase/66-cahier-projet.sql) et passage entre le format de la base et celui du site.
//  Toutes les fonctions vérifient les droits côté serveur (professeur de la classe, ou membre du groupe).
// ════════════════════════════════════════════════════════════════════════════
import { rest } from './serveur';

const rpc = (nom, corps = {}) => rest(`rpc/${nom}`, { method: 'POST', corps });

// Demande : base → site (le site utilise dateManip, comme la maquette et la fiche à imprimer)
export const demandeDuServeur = d => ({
  id: d.id, seance: d.seance, titre: d.titre || '', objectifs: d.objectifs || '', dateManip: d.date_manip || '', heure: d.heure || '',
  matiere: d.matiere || 'CHIMIE', verrerie: Array.isArray(d.verrerie) ? d.verrerie : [], solutions: Array.isArray(d.solutions) ? d.solutions : [],
  dessin: d.dessin || null, statut: d.statut, motif: d.motif || '', envoyee_le: d.envoyee_le, decidee_le: d.decidee_le, imprimee_le: d.imprimee_le,
  cree_le: d.cree_le, numero: d.numero, classe: d.classe,
});
// Date du jour (heure de Paris) au format AAAA-MM-JJ
export const aujourdhui = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
// Date d'un horodatage (heure de Paris) au format AAAA-MM-JJ
export const jourDe = t => (t ? new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }) : '');

export const PROJET = {
  // professeur
  groupes: classe => rpc('projet_groupes_prof', { p_classe: classe }),
  creerGroupe: (classe, numero, membres, thematique = '') => rpc('projet_groupe_creer', { p_classe: classe, p_numero: numero, p_membres: membres, p_thematique: thematique }),
  membres: (groupe, membres) => rpc('projet_groupe_membres', { p_groupe: groupe, p_membres: membres }),
  reglages: (groupe, numero, nbSeances) => rpc('projet_groupe_reglages', { p_groupe: groupe, p_numero: numero, p_nb_seances: nbSeances }),
  supprimerGroupe: groupe => rpc('projet_groupe_supprimer', { p_groupe: groupe }),
  retour: (groupe, n, texte) => rpc('projet_retour', { p_groupe: groupe, p_n: n, p_retour: texte }),
  demandesClasse: async (classe, du = null, au = null) => ((await rpc('projet_demandes_prof', { p_classe: classe, p_du: du, p_au: au })) || []).map(demandeDuServeur),
  decider: (id, statut, motif = null) => rpc('projet_demande_decider', { p_id: id, p_statut: statut, p_motif: motif }),
  imprimees: ids => rpc('projet_demandes_imprimees', { p_ids: ids }),
  // élève (et professeur pour la lecture du cahier)
  mesGroupes: () => rpc('projet_mes_groupes'),
  cahier: async groupe => {
    const c = await rpc('projet_cahier', { p_groupe: groupe });
    return c && { ...c, demandes: (c.demandes || []).map(demandeDuServeur) };
  },
  garde: (groupe, thematique, problematique, maj) => rpc('projet_garde', { p_groupe: groupe, p_thematique: thematique, p_problematique: problematique, p_maj: maj }),
  seance: (groupe, n, s, maj) => rpc('projet_seance_enregistrer', {
    p_groupe: groupe, p_n: n, p_date: s.date || null, p_objectifs: s.objectifs || '', p_travail: s.travail || '', p_sources: s.sources || '',
    p_ia: !!s.ia, p_ia_verifie: !!s.ia_verifie, p_pense: s.pense || '', p_maj: maj || null }),
  enregistrerDemande: (groupe, d, envoyer) => rpc('projet_demande_enregistrer', {
    p_groupe: groupe, p_id: d.id || null, p_seance: d.seance || null, p_titre: d.titre, p_objectifs: d.objectifs, p_date: d.dateManip || null,
    p_heure: d.heure, p_matiere: d.matiere, p_verrerie: d.verrerie, p_solutions: d.solutions, p_dessin: d.dessin || null, p_envoyer: !!envoyer }),
  images: (groupe, n = null) => rpc('projet_images', { p_groupe: groupe, p_n: n }),
  imageAjouter: (groupe, n, image, legende = '', dessin = null) => rpc('projet_image_ajouter', { p_groupe: groupe, p_n: n, p_image: image, p_legende: legende, p_dessin: dessin }),
  schemaModifier: (id, image, dessin) => rpc('projet_schema_modifier', { p_id: id, p_image: image, p_dessin: dessin }),
  imageLegende: (id, legende) => rpc('projet_image_legende', { p_id: id, p_legende: legende }),
  imageSupprimer: id => rpc('projet_image_supprimer', { p_id: id }),
  // documents du projet (supabase/76) : des documents ordinaires de « Mes documents », partagés avec tout le groupe
  documents: groupe => rpc('projet_documents', { p_groupe: groupe }),
  docLier: (groupe, espace, n = null) => rpc('projet_doc_lier', { p_groupe: groupe, p_espace: espace, p_n: n }),
  docRetirer: (groupe, espace) => rpc('projet_doc_retirer', { p_groupe: groupe, p_espace: espace }),
  reprendre: id => rpc('projet_demande_reprendre', { p_id: id }),
  supprimerDemande: id => rpc('projet_demande_supprimer', { p_id: id }),
};

// Ouvrir un cahier depuis une autre page (« Mes classes › Projets » ou la carte de l'espace élève).
// option : 'retour' = ouvrir sur la première séance qui attend un retour du professeur.
export const PAGE_CAHIER = 403;
export function ouvrirCahier(naviguer, groupe, option = '') {
  try { window.sessionStorage.setItem('projet-groupe', groupe); window.sessionStorage.setItem('projet-option', option); } catch { /* sans mémoire : la page propose la liste */ }
  naviguer(PAGE_CAHIER);
}
export function groupeDemande() {
  try { const g = window.sessionStorage.getItem('projet-groupe'); return g || null; } catch { return null; }
}
// L'option demandée à l'ouverture, lue une seule fois
export function optionOuverture() {
  try { const o = window.sessionStorage.getItem('projet-option') || ''; window.sessionStorage.removeItem('projet-option'); return o; } catch { return ''; }
}
