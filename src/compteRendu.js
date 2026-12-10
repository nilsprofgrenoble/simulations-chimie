// ═════════════════════════════════════════════════════════════════
//  COMPTE RENDU DE TP (sans React, testé par compteRendu.test.mjs)
//  Le compte rendu est un document du traitement de texte (texteDoc.js : { ordre: [id…], b: { id: bloc } }).
//  Depuis le tableur ou le grapheur, l'élève y ajoute un tableau, un graphique ou une phrase SANS quitter son outil :
//  le tiroir « Mon compte rendu » (simulations/CompteRendu.jsx) écrit directement dans ce document.
//  Les « parties » du compte rendu sont ses titres (h1, h2, h3) : une partie va de son titre jusqu'au titre suivant de même niveau ou plus haut.
//  Une figure ajoutée se place à la fin de la partie choisie, AVANT les lignes vides qui la terminent (elles restent pour écrire dessous),
//  et une ligne vide est ajoutée après elle si rien ne permet d'écrire juste en dessous (titre suivant, autre figure, fin du document).
// ═════════════════════════════════════════════════════════════════
import { nouvelId, enTexteBrut, docValide } from './simulations/texteDoc.js';

const NIVEAU = { h1: 1, h2: 2, h3: 3 };
export const estTitre = bl => !!bl && !!NIVEAU[bl.t];
const estLigneVide = bl => !!bl && bl.t === 'p' && !String(bl.h || '').replace(/<br\s*\/?>/gi, '').replace(/&nbsp;/g, ' ').trim();
export const FIN = 'fin';
const sur = doc => (docValide(doc) ? doc : { ordre: [], b: {} });

// Petite empreinte (djb2) : sert à savoir si les données d'une figure ont changé depuis son ajout
export function empreinte(texte) {
  let h = 5381; const s = String(texte);
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36) + s.length.toString(36);
}

// Parties du document : [{ id, titre, niveau, figures, lignes }]
export function parties(doc) {
  const d = sur(doc), liste = [];
  let cur = null;
  for (const id of d.ordre) {
    const bl = d.b[id]; if (!bl) continue;
    if (estTitre(bl)) { cur = { id, titre: enTexteBrut(bl.h).trim() || 'Partie sans titre', niveau: NIVEAU[bl.t], figures: 0, lignes: 0 }; liste.push(cur); continue; }
    if (!cur) continue;
    if (bl.t === 'fig') { if (!(bl.f && bl.f.k === 'saut')) cur.figures++; } else if (!estLigneVide(bl)) cur.lignes++;   // un saut de page n'est pas une figure
  }
  return liste;
}
export function titrePartie(doc, dest) {
  if (dest === FIN || !dest) return 'à la fin';
  const p = parties(doc).find(x => x.id === dest);
  return p ? `« ${p.titre} »` : 'à la fin';
}
// Destination encore valable ? (le titre a pu être supprimé dans le traitement de texte)
export const destValide = (doc, dest) => dest === FIN || parties(doc).some(x => x.id === dest);

// Partie proposée quand l'élève n'en a pas encore choisi : un tableau va dans « Mesures » (ou « Résultats », « Données »…),
// un graphique dans « Exploitation » (ou une partie qui parle de courbe, de graphique, de résultats…). Sinon : à la fin.
const MOTS = { tab: [/mesure/i, /r[ée]sultat/i, /donn[ée]e/i, /tableau/i, /exploitation/i], img: [/exploitation/i, /courbe/i, /graph/i, /r[ée]sultat/i, /mesure/i] };
export function partieConseillee(doc, k) {
  const ps = parties(doc);
  for (const re of MOTS[k] || MOTS.tab) { const p = ps.find(x => re.test(x.titre)); if (p) return p.id; }
  return FIN;
}

// Indice où insérer dans la partie choisie (ou à la fin)
function indiceInsertion(d, dest) {
  const ordre = d.ordre;
  let debut = 0, fin = ordre.length;
  const i = dest && dest !== FIN ? ordre.indexOf(dest) : -1;
  if (i >= 0 && estTitre(d.b[dest])) {
    const nv = NIVEAU[d.b[dest].t];
    debut = i + 1; fin = debut;
    while (fin < ordre.length && !(estTitre(d.b[ordre[fin]]) && NIVEAU[d.b[ordre[fin]].t] <= nv)) fin++;
  }
  let k = fin;
  while (k > debut && estLigneVide(d.b[ordre[k - 1]])) k--;
  return k;
}

// Insère des blocs dans la partie choisie. ids : identifiants imposés (pour rejouer la même insertion après une fusion).
// Renvoie { doc, ids } : ids = blocs ajoutés (le premier est le bloc principal), pour pouvoir annuler.
function insererBlocs(doc, dest, blocs, ids = null) {
  const d = sur(doc), ordre = [...d.ordre], b = { ...d.b };
  const k = indiceInsertion(d, dest);
  const nouveaux = blocs.map((bl, j) => { const id = (ids && ids[j]) || nouvelId(); b[id] = bl; return id; });
  ordre.splice(k, 0, ...nouveaux);
  const ajoutes = [...nouveaux];
  const apres = ordre[k + nouveaux.length], dernier = blocs[blocs.length - 1];
  if (dernier.t === 'fig' && (!apres || estTitre(b[apres]) || b[apres].t === 'fig')) {
    const idP = (ids && ids[nouveaux.length]) || nouvelId();
    ordre.splice(k + nouveaux.length, 0, idP); b[idP] = { t: 'p', h: '' }; ajoutes.push(idP);
  }
  return { doc: { ordre, b }, ids: ajoutes };
}
export const insererFigure = (doc, dest, f, ids = null) => insererBlocs(doc, dest, [{ t: 'fig', f }], ids);

export const echapper = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Phrase(s) tapée(s) dans le tiroir : une ligne = un paragraphe (texte brut, échappé)
export function insererTexte(doc, dest, texte, ids = null) {
  const lignes = String(texte || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 20).map(l => ({ t: 'p', h: echapper(l.slice(0, 2000)) }));
  if (!lignes.length) return { doc: sur(doc), ids: [] };
  return insererBlocs(doc, dest, lignes, ids);
}
// Nouvelle partie à la fin : un titre puis une ligne vide pour écrire (les lignes vides qui terminaient le document sont retirées)
export function ajouterPartie(doc, titre, ids = null) {
  const d = sur(doc), b = { ...d.b };
  let k = d.ordre.length;
  while (k > 0 && estLigneVide(b[d.ordre[k - 1]])) k--;
  for (const id of d.ordre.slice(k)) delete b[id];
  const t = (ids && ids[0]) || nouvelId(), p = (ids && ids[1]) || nouvelId();
  b[t] = { t: 'h2', h: echapper(String(titre || '').trim().slice(0, 120) || 'Nouvelle partie') };
  b[p] = { t: 'p', h: '' };
  return { doc: { ordre: [...d.ordre.slice(0, k), t, p], b }, ids: [t, p] };
}

export function retirer(doc, ids) {
  const d = sur(doc), out = new Set(ids || []);
  const ordre = d.ordre.filter(id => !out.has(id)), b = { ...d.b };
  for (const id of out) delete b[id];
  if (!ordre.length) { const p = nouvelId(); ordre.push(p); b[p] = { t: 'p', h: '' }; }
  return { ordre, b };
}
// Annuler un ajout : on retire le bloc principal (et les autres blocs ajoutés), sauf les lignes ajoutées que l'élève a déjà remplies
export function annulerAjout(doc, ids) {
  const d = sur(doc), liste = ids || [];
  return retirer(d, liste.filter((id, j) => j === 0 || !d.b[id] || d.b[id].t !== 'p' || estLigneVide(d.b[id])));
}
export function majFigure(doc, id, f) {
  const d = sur(doc);
  if (!d.b[id] || d.b[id].t !== 'fig') return d;
  return { ordre: d.ordre, b: { ...d.b, [id]: { t: 'fig', f } } };
}
export function deplacerFigure(doc, id, dest) {
  const d = sur(doc); if (!d.b[id]) return d;
  const sans = { ordre: d.ordre.filter(x => x !== id), b: d.b };
  const r = insererBlocs(sans, dest, [d.b[id]], [id]);
  return r.doc;
}

// Trame proposée par le professeur (ou à la création d'un compte rendu) : un titre par partie, une ligne vide sous chacun.
// Un titre qui commence par un tiret (« - Protocole ») est une sous-partie (h3) de la partie qui le précède.
export const TRAME = ['Objectif', 'Mesures', 'Exploitation', 'Conclusion'];
export function trame(titres = TRAME) {
  const ordre = [], b = {};
  const liste = (titres || []).map(t => String(t).trim()).filter(t => t.replace(/^[-–—]+/, '').trim()).slice(0, 30);
  for (const t0 of liste.length ? liste : TRAME) {
    const sous = /^[-–—]/.test(t0), t = t0.replace(/^[-–—]+/, '').trim();
    const a = nouvelId(), p = nouvelId();
    ordre.push(a, p); b[a] = { t: sous ? 'h3' : 'h2', h: echapper(t.slice(0, 120)) }; b[p] = { t: 'p', h: '' };
  }
  return { ordre, b };
}

// ── Modifier le PLAN du compte rendu (volet « Mon compte rendu » et panneau « Plan » du Texte) ──
// Une partie = son titre + tout ce qui suit jusqu'au prochain titre de même niveau ou plus haut (donc avec ses sous-parties).
// Ces opérations ne suppriment JAMAIS de texte ni de figure : elles déplacent des blocs ou changent un titre.
const niv = bl => NIVEAU[bl && bl.t] || 0;
export function bornesPartie(doc, id) {
  const d = sur(doc), i = d.ordre.indexOf(id);
  if (i < 0 || !estTitre(d.b[id])) return null;
  const nv = niv(d.b[id]);
  let j = i + 1;
  while (j < d.ordre.length && !(estTitre(d.b[d.ordre[j]]) && niv(d.b[d.ordre[j]]) <= nv)) j++;
  return [i, j];
}
// Numéros des titres (1, 1.1, 1.2, 2…) : les niveaux présents dans le document sont rangés (h2 seul → 1, 2, 3 ; h2 + h3 → 1, 1.1…)
export function numeros(doc) {
  const d = sur(doc), niveaux = [...new Set(d.ordre.map(id => niv(d.b[id])).filter(Boolean))].sort(), out = {}, c = [0, 0, 0];
  for (const id of d.ordre) {
    const n = niv(d.b[id]); if (!n) continue;
    const r = niveaux.indexOf(n); c[r]++; for (let k = r + 1; k < 3; k++) c[k] = 0;
    out[id] = c.slice(0, r + 1).map(x => x || 1).join('.');
  }
  return out;
}
const titreSur = t => echapper(String(t || '').replace(/\s+/g, ' ').trim().slice(0, 120));
export function renommerPartie(doc, id, titre) {
  const d = sur(doc), h = titreSur(titre);
  if (!h || !estTitre(d.b[id])) return d;
  return { ordre: d.ordre, b: { ...d.b, [id]: { ...d.b[id], h } } };
}
// Où irait la partie si on la montait (sens = -1) ou descendait (sens = +1) ? null : impossible
function nouvelOrdre(d, id, sens) {
  const bo = bornesPartie(d, id); if (!bo) return null;
  const [i, j] = bo, nv = niv(d.b[id]), o = d.ordre, S = o.slice(i, j);
  if (sens < 0) {
    let k = i - 1;
    while (k >= 0 && !(estTitre(d.b[o[k]]) && niv(d.b[o[k]]) <= nv)) k--;
    if (k < 0) return null;
    // titre plus haut juste au-dessus (sous-partie déjà la première de sa partie) : elle passe à la fin de la partie précédente, s'il y en a une
    if (niv(d.b[o[k]]) < nv && !o.slice(0, k).some(x => estTitre(d.b[x]))) return null;
    return [...o.slice(0, k), ...S, ...o.slice(k, i), ...o.slice(j)];
  }
  if (j >= o.length) return null;
  if (niv(d.b[o[j]]) === nv) { const [, j2] = bornesPartie(d, o[j]); return [...o.slice(0, i), ...o.slice(j, j2), ...S, ...o.slice(j2)]; }
  // partie de niveau plus haut juste en dessous : la sous-partie devient la première sous-partie de cette partie (après son introduction)
  let m = j + 1;
  while (m < o.length && !estTitre(d.b[o[m]])) m++;
  return [...o.slice(0, i), ...o.slice(j, m), ...S, ...o.slice(m)];
}
export const peutDeplacer = (doc, id, sens) => !!nouvelOrdre(sur(doc), id, sens);
export function deplacerPartie(doc, id, sens) {
  const d = sur(doc), o = nouvelOrdre(d, id, sens);
  return o ? { ordre: o, b: d.b } : d;
}
// Partie ↔ sous-partie (h2 ↔ h3 ; un titre h1 ne change pas)
export function changerNiveau(doc, id) {
  const d = sur(doc), bl = d.b[id];
  if (!bl || (bl.t !== 'h2' && bl.t !== 'h3')) return d;
  return { ordre: d.ordre, b: { ...d.b, [id]: { ...bl, t: bl.t === 'h2' ? 'h3' : 'h2' } } };
}
function insererTitreA(d, k, t, titre, ids) {
  const a = (ids && ids[0]) || nouvelId(), p = (ids && ids[1]) || nouvelId(), ordre = [...d.ordre];
  ordre.splice(k, 0, a, p);
  return { doc: { ordre, b: { ...d.b, [a]: { t, h: titreSur(titre) || (t === 'h3' ? 'Nouvelle sous-partie' : 'Nouvelle partie') }, [p]: { t: 'p', h: '' } } }, ids: [a, p] };
}
// Nouvelle sous-partie à la fin de la partie id (après ses sous-parties)
export function ajouterSousPartie(doc, id, titre, ids = null) {
  const d = sur(doc), bo = bornesPartie(d, id);
  if (!bo || d.b[id].t === 'h3') return { doc: d, ids: [] };
  return insererTitreA(d, bo[1], d.b[id].t === 'h1' ? 'h2' : 'h3', titre, ids);
}
// Nouvelle partie juste après la partie qui contient id (si id est une sous-partie : après toute sa partie)
export function ajouterPartieApres(doc, id, titre, ids = null) {
  const d = sur(doc); let cible = id;
  if (!estTitre(d.b[id])) return { doc: d, ids: [] };
  if (d.b[id].t === 'h3') { const i = d.ordre.indexOf(id); for (let k = i - 1; k >= 0; k--) { const x = d.b[d.ordre[k]]; if (estTitre(x) && niv(x) < 3) { cible = d.ordre[k]; break; } } }
  const bo = bornesPartie(d, cible);
  return insererTitreA(d, bo[1], d.b[cible].t === 'h3' ? 'h2' : d.b[cible].t, titre, ids);
}
// Supprimer un titre : SEUL le titre disparaît ; son texte et ses figures rejoignent la partie du dessus.
export function supprimerTitre(doc, id) {
  const d = sur(doc);
  return estTitre(d.b[id]) ? retirer(d, [id]) : d;
}
// La partie a-t-elle du contenu (texte, figure, sous-partie) ? Sert à demander confirmation avant de supprimer son titre.
export function partieRemplie(doc, id) {
  const d = sur(doc), bo = bornesPartie(d, id);
  return !!bo && d.ordre.slice(bo[0] + 1, bo[1]).some(x => !estLigneVide(d.b[x]));
}
// Titre de la partie au-dessus (celle qui récupère le contenu si l'on supprime ce titre)
export function titreAuDessus(doc, id) {
  const d = sur(doc), i = d.ordre.indexOf(id);
  for (let k = i - 1; k >= 0; k--) if (estTitre(d.b[d.ordre[k]])) return enTexteBrut(d.b[d.ordre[k]].h).trim() || 'Partie sans titre';
  return null;
}

// Allège un graphique SVG avant de le ranger dans le document (le document entier est limité en taille) :
// nombres à 2 décimales, blancs entre les balises supprimés. L'aspect ne change pas.
export const compacterSvg = svg => String(svg || '').replace(/(\d+\.\d{2})\d+/g, '$1').replace(/>\s+</g, '><');

// Résumé d'un compte rendu pour le tiroir : blocs dans l'ordre, regroupés par partie
// [{ id: titre | null, titre, niveau, blocs: [{ id, t, f?, texte? }] }]
export function apercu(doc) {
  const d = sur(doc), groupes = [];
  let cur = { id: null, titre: '', niveau: 0, blocs: [] }; groupes.push(cur);
  for (const id of d.ordre) {
    const bl = d.b[id]; if (!bl) continue;
    if (estTitre(bl)) { cur = { id, titre: enTexteBrut(bl.h).trim() || 'Partie sans titre', niveau: NIVEAU[bl.t], blocs: [] }; groupes.push(cur); continue; }
    if (bl.t === 'fig') { if (!(bl.f && bl.f.k === 'saut')) cur.blocs.push({ id, t: 'fig', f: bl.f }); }
    else if (!estLigneVide(bl)) cur.blocs.push({ id, t: 'p', texte: enTexteBrut(bl.h).trim() });
  }
  return groupes.filter(g => g.id !== null || g.blocs.length > 0);
}
