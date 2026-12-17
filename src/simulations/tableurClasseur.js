// ════════════════════════════════════════════════════════════════════════════
//  TABLEUR — CLASSEUR À PLUSIEURS ONGLETS (sans React, testé par tableurClasseur.test.mjs)
//  État enregistré : { o: { id: { nom, c, f, nl, nc, w?, g? } }, ordre: [id…], cs }   (c = cellules, f = mises en forme, nl / nc = lignes / colonnes affichées, cs = chiffres significatifs, w = largeurs de colonnes { indice: pixels }, h = hauteurs de lignes { indice: pixels } (valeur négative = colonne / ligne masquée), g = 1ʳᵉ ligne figée, m = cellules fusionnées [[c1,l1,c2,l2]…], gx = graphiques posés sur la feuille, voir tableurGraphiques.js)
//  Les onglets sont rangés par identifiant (et non dans un tableau) : quand deux élèves modifient des onglets différents d'une feuille partagée,
//  la fusion champ par champ (grapheurFusion.js) garde les deux modifications. L'onglet affiché n'est PAS dans l'état partagé : chacun regarde l'onglet qu'il veut.
//  Ancien format (un seul onglet : { c, f, nl, nc, cs }) : lu tel quel et converti en un classeur d'un onglet « Feuille 1 » (rien n'est perdu).
// ════════════════════════════════════════════════════════════════════════════
import { cleFeuille, problemeNomOnglet, renommerRefs, NOM_ONGLET_MAX } from './tableurCalculs.js';

export const ONGLETS_MAX = 12;
let compteur = 0;
export const nouvelIdOnglet = () => 'o' + Date.now().toString(36) + (compteur++).toString(36) + Math.floor(Math.random() * 1296).toString(36);
const ongletVide = nom => ({ nom, c: {}, f: {}, nl: 30, nc: 8 });

export function normaliser(etat) {
  if (etat && etat.o && Array.isArray(etat.ordre) && etat.ordre.some(id => etat.o[id])) {
    const ordre = etat.ordre.filter(id => etat.o[id]);
    return { o: etat.o, ordre, cs: etat.cs || 0 };
  }
  const id = 'o1';
  return { o: { [id]: { nom: 'Feuille 1', c: (etat && etat.c) || {}, f: (etat && etat.f) || {}, nl: (etat && etat.nl) || 30, nc: (etat && etat.nc) || 8 } }, ordre: [id], cs: (etat && etat.cs) || 0 };
}
export const classeurVide = () => normaliser(null);
export const noms = cl => cl.ordre.map(id => cl.o[id].nom);
export const liste = cl => cl.ordre.map(id => ({ id, ...cl.o[id] }));
export const vueDe = (cl, id) => { const x = cl.o[id] || cl.o[cl.ordre[0]]; return { c: x.c, f: x.f, nl: x.nl, nc: x.nc, cs: cl.cs, w: x.w, h: x.h, g: x.g, m: x.m, gx: x.gx }; };
// Écrit la vue d'un onglet (cellules, formats, dimensions) et les chiffres significatifs (communs à tout le classeur)
export const ecrireVue = (cl, id, v) => ({ ...cl, cs: v.cs ?? cl.cs, o: { ...cl.o, [id]: { ...cl.o[id], c: v.c || {}, f: v.f || {}, nl: v.nl || cl.o[id].nl, nc: v.nc || cl.o[id].nc, w: v.w, h: v.h, g: v.g, m: v.m, gx: v.gx } } });
export const ongletVideOu = x => !Object.keys(x.c || {}).length && !Object.keys(x.f || {}).length;
export const estVideClasseur = cl => cl.ordre.length === 1 && ongletVideOu(cl.o[cl.ordre[0]]);

// Premier nom libre « base », « base 2 », « base 3 »…
export function nomLibre(base, existants) {
  const pris = new Set(existants.map(cleFeuille));
  let b = String(base || 'Feuille').replace(/[[\]:*?/\\!]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NOM_ONGLET_MAX - 3) || 'Feuille';
  if (!pris.has(cleFeuille(b))) return b;
  for (let k = 2; ; k++) { const n = `${b} ${k}`; if (!pris.has(cleFeuille(n))) return n; }
}
export function ajouterOnglet(cl, nom) {
  if (cl.ordre.length >= ONGLETS_MAX) return { cl, erreur: `Un classeur est limité à ${ONGLETS_MAX} onglets.` };
  const id = nouvelIdOnglet();
  return { cl: { ...cl, o: { ...cl.o, [id]: ongletVide(nomLibre(nom || `Feuille ${cl.ordre.length + 1}`, noms(cl))) }, ordre: [...cl.ordre, id] }, id };
}
export function dupliquerOnglet(cl, id) {
  if (cl.ordre.length >= ONGLETS_MAX) return { cl, erreur: `Un classeur est limité à ${ONGLETS_MAX} onglets.` };
  const nid = nouvelIdOnglet(), src = cl.o[id], k = cl.ordre.indexOf(id);
  return { cl: { ...cl, o: { ...cl.o, [nid]: { ...src, nom: nomLibre(`${src.nom} (copie)`, noms(cl)), c: { ...src.c }, f: { ...src.f } } }, ordre: [...cl.ordre.slice(0, k + 1), nid, ...cl.ordre.slice(k + 1)] }, id: nid };
}
export function supprimerOnglet(cl, id) {
  if (cl.ordre.length <= 1) return { cl, erreur: 'Un classeur garde au moins un onglet.' };
  const o = { ...cl.o }; delete o[id];
  return { cl: { ...cl, o, ordre: cl.ordre.filter(x => x !== id) } };
}
// Renomme et met à jour, dans tous les onglets, les formules qui citaient l'ancien nom
export function renommerOnglet(cl, id, nouveau) {
  const t = String(nouveau).trim(), erreur = problemeNomOnglet(t, cl.ordre.filter(x => x !== id).map(x => cl.o[x].nom));
  if (erreur) return { cl, erreur };
  const ancien = cl.o[id].nom, o = {};
  for (const k of cl.ordre) {
    const x = cl.o[k]; let c = x.c;
    if (cleFeuille(ancien) !== cleFeuille(t)) { c = {}; for (const [a, v] of Object.entries(x.c)) c[a] = renommerRefs(v, ancien, t); }
    o[k] = { ...x, c, nom: k === id ? t : x.nom };
  }
  return { cl: { ...cl, o } };
}
export function deplacerOnglet(cl, id, delta) {
  const i = cl.ordre.indexOf(id), j = i + delta;
  if (i < 0 || j < 0 || j >= cl.ordre.length) return cl;
  const ordre = [...cl.ordre]; ordre.splice(i, 1); ordre.splice(j, 0, id);
  return { ...cl, ordre };
}
// Import : feuilles [{ nom, c, f, nl, nc }] → classeur (remplace tout) ou ajout à la suite (noms rendus uniques, au plus ONGLETS_MAX onglets)
export function depuisFeuilles(feuilles, cs = 0) {
  const o = {}, ordre = [];
  for (const x of feuilles.slice(0, ONGLETS_MAX)) { const id = nouvelIdOnglet(); o[id] = { nom: nomLibre(x.nom, ordre.map(i => o[i].nom)), c: x.c, f: x.f || {}, nl: x.nl, nc: x.nc, ...(x.w ? { w: x.w } : {}), ...(x.m && x.m.length ? { m: x.m } : {}), ...(Array.isArray(x.gx) && x.gx.length ? { gx: x.gx } : {}) }; ordre.push(id); }
  return { o, ordre, cs };
}
export function ajouterFeuilles(cl, feuilles) {
  let r = cl, perdues = 0, premier = null;
  for (const x of feuilles) {
    if (r.ordre.length >= ONGLETS_MAX) { perdues++; continue; }
    const id = nouvelIdOnglet(); if (!premier) premier = id;
    r = { ...r, o: { ...r.o, [id]: { nom: nomLibre(x.nom, noms(r)), c: x.c, f: x.f || {}, nl: x.nl, nc: x.nc, ...(x.w ? { w: x.w } : {}), ...(x.m && x.m.length ? { m: x.m } : {}), ...(Array.isArray(x.gx) && x.gx.length ? { gx: x.gx } : {}) } }, ordre: [...r.ordre, id] };
  }
  return { cl: r, perdues, premier };
}
