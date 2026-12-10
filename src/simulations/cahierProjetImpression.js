// ═══════════════════════════════════════════════════════════════════════════
//  « TOUT LE CAHIER » : le cahier d'un groupe en une seule page à lire (écran) ou à imprimer / enregistrer en PDF (impression).
//  Un seul gabarit HTML sert aux deux. Tout texte d'élève est échappé ; une image n'est insérée que si c'est bien un JPEG en base64.
// ═══════════════════════════════════════════════════════════════════════════
import { dateFr, STATUTS } from './cahierProjet.js';

const echapper = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const IMAGE_SURE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const jourDe = t => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(t || '')); return m ? m[1] : ''; };

export const STYLE_CAHIER = `
  .cp-doc { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.45; color: #111; }
  .cp-doc h1 { font-size: 19pt; margin: 0 0 2px; color: #0b4f94; line-height: 1.15; }
  .cp-doc h2 { font-size: 13pt; margin: 0 0 4px; color: #0b4f94; border-bottom: 1.5px solid #f59e0b; padding-bottom: 2px; }
  .cp-doc h3 { font-size: 11.5pt; margin: 14px 0 4px; color: #0b4f94; }
  .cp-doc .cp-garde { border-top: 6px solid #0b4f94; border-bottom: 3px solid #f59e0b; background: #eef4fb; padding: 10px 14px; margin-bottom: 14px; border-radius: 0 0 10px 10px; }
  .cp-doc .cp-meta { font-size: 10pt; color: #334155; }
  .cp-doc .cp-seance { margin: 0 0 18px; }
  .cp-doc .cp-etiq { font-weight: 700; font-size: 10pt; color: #475569; margin-top: 8px; }
  .cp-doc .cp-texte { white-space: pre-wrap; }
  .cp-doc .cp-vide { color: #64748b; font-style: italic; }
  .cp-doc .cp-retour { margin-top: 8px; padding: 6px 10px; background: #eff6ff; border-left: 3px solid #0b4f94; }
  .cp-doc .cp-ia { margin-top: 6px; font-size: 10pt; }
  .cp-doc .cp-images { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .cp-doc figure { margin: 0; width: 8.4cm; max-width: 100%; break-inside: avoid; }
  .cp-doc figure img { width: 100%; height: auto; display: block; border: 1px solid #cbd5e1; }
  .cp-doc figcaption { font-size: 9.5pt; color: #334155; }
  .cp-doc table { border-collapse: collapse; width: 100%; }
  .cp-doc th, .cp-doc td { border: 1px solid #94a3b8; padding: 2px 8px; text-align: left; font-size: 10pt; }
  .cp-doc th { background: #e2e8f0; }
`;
export const STYLE_IMPRESSION_CAHIER = `
  @page { size: A4; margin: 1.6cm; }
  body { max-width: none; margin: 0; padding: 0; }
  .cp-doc .cp-seance { break-inside: auto; }
  .cp-doc h2 { break-after: avoid; }
  .cp-doc .cp-garde { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

const champ = (libelle, texte) => (texte && String(texte).trim() ? `<div class="cp-etiq">${echapper(libelle)}</div><div class="cp-texte">${echapper(texte)}</div>` : '');

// cahier : réponse du serveur (projet_cahier) ; images : [{ n, legende, image }] ; nom(pseudo) : nom à afficher (prénom du carnet pour le professeur)
export function cahierHtml({ cahier, images = [], nom = x => x, imprimeLe = '' }) {
  const parSeance = new Map();
  images.filter(i => IMAGE_SURE.test(i.image || '')).forEach(i => parSeance.set(i.n, [...(parSeance.get(i.n) || []), i]));
  const seances = cahier.seances.filter(s => s.travail || s.objectifs || s.pense || s.sources || parSeance.has(s.n));
  const seancesHtml = seances.map(s => {
    const imgs = parSeance.get(s.n) || [];
    return `<section class="cp-seance" data-cp-seance="${s.n}">
      <h2>Séance ${s.n}${s.date ? ` · ${echapper(dateFr(s.date))}` : ''}</h2>
      ${s.par ? `<div class="cp-meta">Dernière modification par ${echapper(nom(s.par))}</div>` : ''}
      ${champ('Objectifs de la séance', s.objectifs)}${champ('Ce que nous avons fait', s.travail)}${champ('Sources et outils utilisés', s.sources)}
      ${s.ia ? `<div class="cp-ia">Une IA a été utilisée${s.ia_verifie ? ' ; ses réponses ont été vérifiées dans une source fiable.' : ' ; <b>ses réponses n’ont pas été vérifiées</b>.'}</div>` : ''}
      ${imgs.length ? `<div class="cp-images">${imgs.map(i => `<figure><img src="${i.image}" alt="${echapper(i.legende || 'Photo de la séance')}">${i.legende ? `<figcaption>${echapper(i.legende)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
      ${champ('Pense-bête pour la prochaine séance', s.pense)}
      ${s.retour ? `<div class="cp-retour"><b>Retour du professeur${s.retour_le ? ` (${echapper(dateFr(jourDe(s.retour_le)))})` : ''} :</b> ${echapper(s.retour)}</div>` : ''}
    </section>`;
  }).join('');
  const demandes = (cahier.demandes || []).filter(d => d.statut !== 'brouillon');
  const demandesHtml = demandes.length
    ? `<h2>Demandes de matériel</h2><table><thead><tr><th>Manipulation</th><th>Séance</th><th>Date</th><th>État</th></tr></thead><tbody>${demandes.map(d =>
      `<tr><td>${echapper(d.titre)}</td><td>${d.seance ? echapper(d.seance) : ''}</td><td>${echapper(dateFr(d.dateManip))}</td><td>${echapper(STATUTS[d.statut] || d.statut)}</td></tr>`).join('')}</tbody></table>`
    : '';
  return `<div class="cp-doc" data-cp-doc>
    <div class="cp-garde">
      <div class="cp-meta">Cahier de projet numérique · ${echapper(cahier.classe)} · groupe ${echapper(cahier.numero)}</div>
      <h1>${echapper(cahier.thematique) || '<span class="cp-vide">Thématique pas encore écrite</span>'}</h1>
      <div><b>Problématique :</b> ${cahier.problematique ? echapper(cahier.problematique) : '<span class="cp-vide">pas encore écrite</span>'}</div>
      <div class="cp-meta">Élèves : ${cahier.membres.map(m => echapper(nom(m))).join(', ')}${imprimeLe ? ` · imprimé le ${echapper(imprimeLe)}` : ''}</div>
    </div>
    ${seancesHtml || '<p class="cp-vide">Aucune séance écrite pour l’instant.</p>'}
    ${demandesHtml}
  </div>`;
}
