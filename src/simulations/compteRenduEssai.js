import { API } from "../grapheurClasse";
import { aller } from "../ouvertureFenetre";
import { trame } from "../compteRendu";

// Essai « comme un élève » pour le professeur : un tableur d'exemple et son compte rendu, dans ses documents (sans compte élève).
export const lire = (cle, def) => { try { const v = JSON.parse(window.localStorage.getItem(cle) || 'null'); return v ?? def; } catch { return def; } };
export const ecrire = (cle, v) => { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
const MESURES = [[0, 2.9], [2, 3.9], [4, 4.3], [6, 4.6], [8, 4.8], [10, 5.1], [12, 5.4], [14, 5.9], [14.5, 6.2], [15, 8.6], [15.5, 11.0], [16, 11.3], [18, 11.8], [20, 12.0]];
function classeurExemple() {
  const c = { A1: 'V (mL)', B1: 'pH' };
  MESURES.forEach(([v, ph], i) => { c['A' + (i + 2)] = String(v).replace('.', ','); c['B' + (i + 2)] = String(ph).replace('.', ','); });
  return { o: { o1: { nom: 'Titrage', c, f: {}, nl: 30, nc: 8 } }, ordre: ['o1'], cs: 0 };
}
const existe = async (outil, id) => { try { return ((await API.documents(outil)) || []).some(d => d.id === id); } catch { return false; } };

// Prépare (ou retrouve) un tableur d'exemple et son compte rendu, puis ouvre le tableur
export async function lancerEssai() {
  let ids = lire('cr-essai-v1', null);
  if (!(ids && (await existe('tableur', ids.tab)) && (await existe('texte', ids.cr)))) {
    const tab = await API.creer('Exemple · Mes mesures (titrage)', classeurExemple(), 'tableur');
    const cr = await API.creer('Exemple · Compte rendu', trame(), 'texte');
    ids = { tab, cr }; ecrire('cr-essai-v1', ids);
  }
  const choix = lire('cr-choix-v1', {}); choix[ids.tab] = ids.cr; ecrire('cr-choix-v1', choix);
  try { window.localStorage.removeItem('cr-bulle-v1'); window.localStorage.removeItem('cr-vu-v1'); const o = JSON.parse(window.localStorage.getItem('cr-ouvert-v2') || '{}') || {}; delete o[ids.tab]; window.localStorage.setItem('cr-ouvert-v2', JSON.stringify(o)); } catch { /* rien */ }
  aller('tableur', ids.tab);
}

