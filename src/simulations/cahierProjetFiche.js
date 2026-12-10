// ════════════════════════════════════════════════════════════════════════════
//  FICHE DE DEMANDE DE MATÉRIEL À IMPRIMER (A4 : recto = champs, verso = schéma), pour les techniciennes qui n'utilisent pas le site.
//  Un seul gabarit HTML sert à l'aperçu à l'écran ET à l'impression : la feuille imprimée est exactement celle qu'on voit.
//  « Noms et prénoms » reste vide : le site ne connaît aucun nom d'élève, ils s'écrivent à la main.
// ════════════════════════════════════════════════════════════════════════════
import { echapper } from '../impression';
import { dessinVersSvg } from './texteDessin';
import { dateFr, DATE_DEMANDE_ESSAI, lignesUtiles } from './cahierProjet';

export const STYLE_FICHE = `
  .fiche { width: 210mm; height: 297mm; box-sizing: border-box; padding: 14mm 15mm; display: flex; flex-direction: column; gap: 3.5mm; background: #fff; color: #111;
    font-family: Arial, Helvetica, sans-serif; font-size: 11pt; line-height: 1.4; overflow: hidden; break-after: page; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .fiche:last-child { break-after: auto; page-break-after: auto; }
  .fiche .tete { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 0.7mm solid #111; padding-bottom: 1.5mm; }
  .fiche .tete b { font-size: 15pt; letter-spacing: .02em; }
  .fiche .tete span { font-size: 10pt; }
  .fiche .sous { font-size: 13pt; font-weight: 700; }
  .fiche .dates { display: flex; gap: 6mm; flex-wrap: wrap; }
  .fiche .ligne { border-bottom: 0.25mm solid #888; padding: 1mm 0.5mm; min-height: 6mm; }
  .fiche table { width: 100%; border-collapse: collapse; margin-top: 1mm; }
  .fiche th, .fiche td { border: 0.25mm solid #666; padding: 1mm 2mm; text-align: left; vertical-align: top; }
  .fiche th { background: #efefef; }
  .fiche .qte { width: 24mm; }
  .fiche .bas { margin-top: auto; display: grid; gap: 4mm; }
  .fiche .noms { border-bottom: 0.25mm solid #888; height: 11mm; }
  .fiche .case { display: inline-block; width: 3.2mm; height: 3.2mm; border: 0.4mm solid #111; margin: 0 1.5mm 0 3mm; vertical-align: -0.5mm; }
  .fiche .case.x { background: #111; }
  .fiche .sch { flex: 1; min-height: 0; border: 0.25mm dashed #888; display: grid; place-items: center; padding: 3mm; }
  .fiche .sch svg { width: 100%; height: 100%; }
  .fiche .vide { color: #777; font-style: italic; }
`;
// Pour la fenêtre d'impression : la feuille occupe toute la page (pas de marge, pas de largeur maximale)
export const STYLE_IMPRESSION_FICHE = `${STYLE_FICHE}
  @page { size: A4; margin: 0; }
  body { max-width: none !important; padding: 0 !important; margin: 0 !important; }
`;

const tableau = (entetes, lignes, classes = []) => `<table><thead><tr>${entetes.map((e, i) => `<th class="${classes[i] || ''}">${echapper(e)}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map((c, i) => `<td class="${classes[i] || ''}">${echapper(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

// Une demande → deux feuilles (recto, verso). groupe : { classe, numero }
export function ficheHtml(d, dessin, groupe, dateDemande = DATE_DEMANDE_ESSAI) {
  const v = lignesUtiles.verrerie(d), s = lignesUtiles.solutions(d);
  const svg = dessin ? dessinVersSvg(dessin) : '';
  const recto = `<section class="fiche" data-recto>
    <div class="tete"><b>PROJET PHYSIQUE-CHIMIE</b><span>${echapper(groupe.classe)} · groupe ${echapper(groupe.numero)}</span></div>
    <div class="sous">Fiche de demande de matériel</div>
    <div class="dates"><span>Date de la manipulation : <b>${echapper(dateFr(d.dateManip))}</b></span><span>Heure : <b>${echapper(d.heure)}</b></span><span>Date de la demande : <b>${echapper(dateFr(dateDemande))}</b></span></div>
    <div><b>Titre et objectifs de la manipulation :</b><div class="ligne">${echapper(d.titre)}</div><div class="ligne">${echapper(d.objectifs)}</div></div>
    <div><b>Matériel — verrerie</b> (volumes et quantités)${tableau(['Article', 'Volume', 'Quantité'], v.map(l => [l.nom, l.volume, l.quantite]), ['', '', 'qte'])}</div>
    <div><b>Solutions et solides demandés</b> (quantités et concentrations)${tableau(['Produit', 'Concentration', 'Quantité'], s.map(l => [l.nom, l.conc, l.quantite]))}</div>
    <div><i>Schéma descriptif de la manipulation au dos.</i></div>
    <div class="bas"><div>Noms et prénoms :<div class="noms"></div></div>
      <div>Classe : ${echapper(groupe.classe)} <span style="margin-left:8mm">Matière concernée :</span><span class="case${d.matiere === 'PHYSIQUE' ? ' x' : ''}"></span>PHYSIQUE<span class="case${d.matiere === 'CHIMIE' ? ' x' : ''}"></span>CHIMIE</div></div>
  </section>`;
  const verso = `<section class="fiche" data-verso>
    <div class="tete"><b>Schéma descriptif</b><span>${echapper(d.titre)}</span></div>
    <div class="sch">${svg || '<span class="vide">Pas de schéma joint</span>'}</div>
  </section>`;
  return recto + verso;
}
export const fichesHtml = liste => liste.map(x => ficheHtml(x.d, x.dessin, x.groupe, x.dateDemande)).join('');
