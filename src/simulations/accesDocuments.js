// ═════════════════════════════════════════════════════════════════
//  « QUI A ACCÈS ? » (Mes documents du professeur), comme « Partager » dans Google Docs.
//  Un document de « Mes documents » ajouté à un devoir n'est pas partagé de la même façon selon le mode :
//   • Lecture seule : les élèves du devoir LISENT ce document-ci, toujours à jour.
//   • Une copie par élève : chaque élève (ou groupe) reçoit sa copie À SA PREMIÈRE OUVERTURE, faite à partir de ce document-ci
//     tel qu'il est à ce moment-là. Le document lui-même reste à vous seul.
//   • Modifiable par tous : à la publication, un document commun DISTINCT est créé pour le devoir ; les élèves modifient celui-là.
//  Hypothèse : tout est lu avec les fonctions déjà utilisées par « Ma classe » (classes, devoirs, détail d'un devoir) :
//  aucune donnée nouvelle côté serveur ; un devoir illisible est simplement ignoré.
// ═════════════════════════════════════════════════════════════════
import { API, COURS } from "../grapheurClasse";

// Renvoie { usages: { [idDocument]: [usage] }, communs: [usage] }
//   usage : { role: 'modele' | 'commun', mode, devoir, devoirTitre, classe, classeNom, publie, eleves: [identifiants], groupes, commun, titre, outil }
export async function chargerAcces() {
  const classes = (await API.mesClasses().catch(() => [])) || [];
  const listes = await Promise.all(classes.map(c => COURS.devoirs(c.id).then(l => (l || []).map(d => ({ ...d, classe: c }))).catch(() => [])));
  const devoirs = listes.flat().filter(d => (d.docs || []).length > 0);
  const details = await Promise.all(devoirs.map(d => COURS.detail(d.id).then(x => x && { ...x, classe: d.classe }).catch(() => null)));
  const usages = {}, communs = [];
  for (const d of details) {
    if (!d) continue;
    const eleves = (d.eleves || []).map(e => e.identifiant);
    const groupes = new Set((d.eleves || []).filter(e => e.groupe).map(e => e.groupe)).size;
    for (const x of d.docs || []) {
      const base = { mode: x.mode, devoir: d.id, devoirTitre: d.titre, classe: d.classe.id, classeNom: d.classe.nom, publie: !!d.publie_le, eleves, groupes, commun: x.commun || null, titre: x.titre, outil: x.outil };
      if (x.source && x.source_existe !== false) (usages[x.source] = usages[x.source] || []).push({ ...base, role: 'modele' });
      if (x.commun) communs.push({ ...base, role: 'commun', id: x.commun, modele: x.source_existe !== false ? x.source : null });
    }
  }
  return { usages, communs };
}

const liste = l => (l.length <= 6 ? l.join(', ') : `${l.slice(0, 5).join(', ')} et ${l.length - 5} autres`);
export const qui = u => (u.eleves.length ? `${u.eleves.length} élève${u.eleves.length > 1 ? 's' : ''} (${liste(u.eleves)})` : 'aucun élève pour le moment');

// Étiquette courte affichée sur la ligne du document
export function etiquette(us, membres = []) {
  if (us && us.some(u => u.mode === 'lecture' && u.publie)) return { texte: 'Lu par des élèves', ton: 'orange', aide: 'Des élèves lisent ce document tel quel (devoir en lecture seule) : vos modifications leur parviennent.' };
  if (us && us.length) return { texte: `Modèle de ${us.length > 1 ? `${us.length} devoirs` : 'devoir'}`, ton: 'bleu', aide: 'Ce document sert à fabriquer les copies ou le document commun d’un devoir. Les élèves ne le modifient pas.' };
  if (membres.length) return { texte: `Partagé avec ${membres.length}`, ton: 'vert', aide: `Partagé avec ${membres.join(', ')}` };
  return { texte: 'Vous seul', ton: 'gris', aide: 'Personne d’autre n’y a accès.' };
}

// Une phrase par devoir, pour le panneau « Qui a accès ? »
export function phrase(u) {
  const ou = `« ${u.devoirTitre} » (${u.classeNom})${u.publie ? '' : ', encore en brouillon'}`;
  if (u.mode === 'lecture') return { titre: ou, texte: `Lecture seule : ${qui(u)} ${u.publie ? 'lisent' : 'liront'} ce document-ci, toujours à jour. Ils ne peuvent pas le modifier. Vos modifications leur parviennent.` };
  if (u.mode === 'copie') return { titre: ou, texte: `Une copie par élève${u.groupes ? ' (ou par groupe)' : ''} : ${qui(u)}. Chacun reçoit sa propre copie quand il ouvre le devoir la première fois, faite à partir de ce document tel qu’il est à ce moment-là. Ce document-ci reste à vous seul : modifiez-le seulement pour les élèves qui ne l’ont pas encore ouvert.` };
  return { titre: ou, texte: `Modifiable par tous : ${qui(u)} travaillent sur un document commun créé pour ce devoir${u.publie ? '' : ' (il sera créé à la publication)'}, distinct de celui-ci. Ce document-ci reste à vous seul.` };
}

// Message avant de supprimer un document utilisé dans des devoirs
export function avertissementSuppression(f, us) {
  if (!us || !us.length) return null;
  const l = us.map(u => `• « ${u.devoirTitre} » (${u.classeNom}) : ${u.mode === 'lecture' ? 'les élèves le lisent ; ils verront la version enregistrée à la publication' : u.mode === 'copie' ? 'les copies déjà ouvertes ne changent pas ; les élèves qui ne l’ont pas encore ouvert recevront la version enregistrée à la publication' : 'le document commun des élèves ne change pas'}`).join('\n');
  return `« ${f.titre} » est utilisé dans ${us.length > 1 ? `${us.length} devoirs` : 'un devoir'} :\n${l}\n\nTant qu’il est dans la corbeille, « Dupliquer ce devoir » ne peut plus le recopier. Vous pourrez le restaurer pendant 30 jours : il retrouvera son dossier et ses devoirs.\n\nLe placer dans la corbeille ?`;
}
