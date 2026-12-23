// ════════════════════════════════════════════════════════════════════════════
//  TABLEUR — GRAPHIQUES POSÉS SUR LA FEUILLE (sans React, testé par tableurGraphiques.test.mjs)
//  Un graphique est rangé dans l'onglet (champ gx) :
//    { id, x, y, w, h,                  position et taille en pixels (zoom 100 %), par rapport au coin haut-gauche de la feuille
//      type: 'nuage' | 'segments' | 'lissee' | 'histogramme', pts (points visibles sur une courbe),
//      ent: true,                       la 1re ligne de chaque plage contient le nom de la grandeur (et son unité entre parenthèses)
//      px: 'A1:A12',                    plage de l'axe horizontal
//      s: [{ p: 'C1:C12', axe: 'g' | 'd', ms: [{ modele, bmin, bmax }], pu, px }],   séries (colonnes voisines ou non), chacune avec ses modèles ;
//                                       px (facultatif) : abscisse PROPRE à cette série (ex. deux cinétiques mesurées à des instants différents),
//                                       sinon la série suit l'abscisse commune g.px ; ex (facultatif) : lignes de la feuille des points
//                                       marqués « aberrants », exclus des modèles de la série (réversible)
//      titre, tx, ty (titres ; vides = automatiques), logx, logy, inter: ['0:0', '0:1'] (modèles croisés), res (résultats sous le graphique) }
//  Les séries sont associées à leur abscisse ligne par ligne, dans l'ordre des plages (comme dans Google Sheets) : la k-ième valeur de la série
//  va avec la k-ième valeur de son abscisse (commune, ou propre à la série).
// ════════════════════════════════════════════════════════════════════════════
import { ajusterLibre } from './modeleLibre.js';
import { analyserAdresse, adresse, nomColonne } from './tableurCalculs.js';
import { restreindre, ajuster, intersectionDroites } from './grapheurCalculs.js';
import { lireNombre } from './grapheurModele.js';

export const TYPES_GRAPHIQUE = [['nuage', 'Nuage de points'], ['segments', 'Courbe (points reliés)'], ['lissee', 'Courbe lissée'], ['histogramme', 'Colonnes (histogramme)']];
export const MODELES_GRAPHIQUE = [['proportionnel', 'Proportionnel'], ['affine', 'Affine (droite)'], ['parabole', 'Parabole'], ['exponentielle', 'Exponentielle'], ['exponentielle-asymptote', 'Expo. avec asymptote'], ['libre', 'Modèle libre (à écrire)']];
export const COULEURS_SERIES = ['#1d4ed8', '#0f766e', '#be185d', '#a16207', '#4338ca', '#b91c1c'];
export const COULEURS_MODELES_G = ['#d9730d', '#0891b2', '#7c3aed', '#be185d', '#15803d', '#b45309'];   // un modèle = une couleur (comme « modèle 1 » orange dans le grapheur)
export const SERIES_MAX = 6, MODELES_PAR_SERIE = 3;

// « A1:A12 » (ou « A1 ») → { c1, l1, c2, l2 } ; null si la plage est mal écrite
export function lirePlage(t) {
  const m = String(t || '').trim().replace(/\$/g, '').split(':');
  if (m.length > 2 || !m[0]) return null;
  const a = analyserAdresse(m[0]), b = m.length === 2 ? analyserAdresse(m[1]) : a;
  if (!a || !b) return null;
  return { c1: Math.min(a.c, b.c), l1: Math.min(a.l, b.l), c2: Math.max(a.c, b.c), l2: Math.max(a.l, b.l) };
}
export const ecrirePlage = z => (z.c1 === z.c2 && z.l1 === z.l2 ? adresse(z.c1, z.l1) : `${adresse(z.c1, z.l1)}:${adresse(z.c2, z.l2)}`);
// Une colonne d'une zone
export const colonneDe = (z, c) => ecrirePlage({ c1: c, l1: z.l1, c2: c, l2: z.l2 });

const estTexte = r => r && !r.e && r.v !== '' && r.v !== null && r.v !== undefined && typeof r.v !== 'number';
// « U (V) » → { nom: 'U', unite: 'V' }
export const nomEtUnite = t => { const m = /^(.*?)\s*\((.*)\)\s*$/.exec(String(t).trim()); return m ? { nom: m[1].trim(), unite: m[2].trim() } : { nom: String(t).trim(), unite: '' }; };

// La 1re ligne d'une zone sert-elle de noms ? (oui si elle est surtout du texte et qu'il reste des lignes en dessous)
export function enTetesProbables(z, res) {
  if (z.l2 <= z.l1) return false;
  let txt = 0, rem = 0;
  for (let c = z.c1; c <= z.c2; c++) { const r = res[adresse(c, z.l1)]; if (estTexte(r)) txt++; if (r && r.v !== '' && r.v !== undefined) rem++; }
  return txt >= 1 && txt * 2 >= rem;
}

// Une plage d'une colonne → { nom, unite, v: [nombres ou NaN], lignes: [indices] }
export function lireColonne(plage, res, ent) {
  const z = lirePlage(plage);
  if (!z) return null;
  const c = z.c1, l0 = z.l1 + (ent && z.l2 > z.l1 ? 1 : 0);
  const tete = ent && z.l2 > z.l1 ? res[adresse(c, z.l1)] : null;
  const { nom, unite } = tete && estTexte(tete) ? nomEtUnite(tete.v) : { nom: `Colonne ${nomColonne(c)}`, unite: '' };
  const v = [], lignes = [];
  for (let l = l0; l <= z.l2; l++) { const r = res[adresse(c, l)]; v.push(r && !r.e && typeof r.v === 'number' && Number.isFinite(r.v) ? r.v : NaN); lignes.push(l); }
  return { nom: nom || `Colonne ${nomColonne(c)}`, unite, v, lignes, col: c };
}

// Graphique créé à partir d'une sélection : 1re colonne de nombres en x, les suivantes en séries.
// auto (rien n'est sélectionné, toute la feuille est prise) : on ne superpose à la 1re série que les colonnes de même unité
// (ex. c1 et c2 en mol/L), pour ne pas mélanger des grandeurs différentes (ex. pH, volume moyen et dérivée)
export function graphiqueDepuisSelection(z, res, pos, { auto = false } = {}) {
  const ent = enTetesProbables(z, res);
  let cols = [];
  for (let c = z.c1; c <= z.c2; c++) { const k = lireColonne(colonneDe(z, c), res, ent); if (k && k.v.some(Number.isFinite)) cols.push(c); }
  if (auto && ent && cols.length > 2) {
    const unite = c => lireColonne(colonneDe(z, c), res, ent).unite, u = unite(cols[1]);
    cols = cols.filter((c, i) => i < 2 || (u !== '' && unite(c) === u));
  }
  const g = { id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), x: pos.x, y: pos.y, w: 460, h: 320, type: 'nuage', pts: true, ent,
    px: cols.length ? colonneDe(z, cols[0]) : '', s: cols.slice(1).map(c => ({ p: colonneDe(z, c), axe: 'g', ms: [] })), titre: '', tx: '', ty: '', res: true };
  return g;
}

// Graphique créé à partir de plusieurs zones (Ctrl + clic) : les colonnes sont prises dans l'ordre de la sélection, la 1re sert d'abscisse
export function graphiqueDepuisZones(zones, res, pos) {
  const cols = []; let ent = null;
  for (const z of zones) {
    const e = enTetesProbables(z, res); if (ent === null) ent = e;
    for (let c = z.c1; c <= z.c2; c++) { const p = colonneDe(z, c), k = lireColonne(p, res, e); if (k && k.v.some(Number.isFinite) && !cols.includes(p)) cols.push(p); }
  }
  return { id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), x: pos.x, y: pos.y, w: 460, h: 320, type: 'nuage', pts: true, ent: !!ent,
    px: cols[0] || '', s: cols.slice(1).map(p => ({ p, axe: 'g', ms: [] })), titre: '', tx: '', ty: '', res: true };
}

// Tout ce qu'il faut pour dessiner et exploiter un graphique : séries {x, y}, modèles ajustés, intersection
export function calculerGraphique(g, res) {
  const cx = g.px ? lireColonne(g.px, res, g.ent) : null;
  const series = (g.s || []).map((sr, k) => {
    const cy = lireColonne(sr.p, res, g.ent), cu = sr.pu ? lireColonne(sr.pu, res, g.ent) : null;   // pu : plage des incertitudes (barres d'incertitude, comme dans le grapheur)
    const propre = sr.px ? lireColonne(sr.px, res, g.ent) : null, cxs = propre || cx;   // abscisse propre à la série, sinon l'abscisse commune
    const x = [], y = [], u = [], lig = [];
    if (cxs && cy) for (let i = 0; i < Math.min(cxs.v.length, cy.v.length); i++) if (Number.isFinite(cxs.v[i]) && Number.isFinite(cy.v[i])) { x.push(cxs.v[i]); y.push(cy.v[i]); u.push(cu && Number.isFinite(cu.v[i]) ? Math.abs(cu.v[i]) : 0); lig.push(cy.lignes[i]); }
    const s = { x, y, u, lig };
    // points marqués « aberrants » (ex : numéros des lignes de la feuille) : toujours tracés, à part, mais exclus de tous les modèles de la série
    const ex = new Set((sr.ex || []).map(Number)), exclus = lig.map(l => ex.has(l));
    const modeles = (sr.ms || []).map((t, j) => {
      const pl0 = restreindre(s, lireNombre(t.bmin), lireNombre(t.bmax));
      const dedans = exclus.some(Boolean) ? pl0.dedans.map((d, i) => d && !exclus[i]) : pl0.dedans, pick = a => a.filter((_, i) => dedans[i]);
      const pl = dedans === pl0.dedans ? pl0 : { ...pl0, dedans, active: true, sous: { x: pick(x), y: pick(y), u: pick(u), lig: pick(lig) } };
      // modèle écrit par l'élève (t.expr, valeurs de départ t.dep) : ajustement itératif ; sinon les modèles prédéfinis
      const r = !t.modele || !pl.sous.x.length ? null : t.modele === 'libre' ? ajusterLibre(t.expr, pl.sous.x, pl.sous.y, t.dep || {}) : ajuster(t.modele, pl.sous.x, pl.sous.y);
      const m = r && !r.erreur ? r : null, erreur = r && r.erreur ? r.erreur : null;
      return { cle: `${k}:${j}`, k, j, id: t.modele, pl, m, erreur };
    });
    return { k, cy, cx: cxs, propre: !!propre, s, exclus, axe: sr.axe === 'd' ? 'd' : 'g', couleur: COULEURS_SERIES[k % COULEURS_SERIES.length], modeles, ok: !!cy };
  });
  const tous = series.flatMap(sr => sr.modeles);
  tous.forEach((t, i) => { t.couleur = COULEURS_MODELES_G[i % COULEURS_MODELES_G.length]; });
  const eligibles = series.filter(sr => sr.axe === 'g').flatMap(sr => sr.modeles).filter(t => t.m && ['proportionnel', 'affine'].includes(t.id)).map(t => t.cle);
  let inter = null, iA = null, iB = null;
  if (eligibles.length >= 2) {
    const choix = Array.isArray(g.inter) ? g.inter : [];
    iA = eligibles.includes(choix[0]) ? choix[0] : eligibles[0];
    iB = eligibles.includes(choix[1]) && choix[1] !== iA ? choix[1] : eligibles.find(c => c !== iA);
    const a = tous.find(t => t.cle === iA), b = tous.find(t => t.cle === iB);
    inter = { ...(intersectionDroites(a.m, b.m) || { parallele: true }), a, b };
  }
  return { cx, series, tous, eligibles, inter, iA, iB, vide: !cx || !series.some(sr => sr.s.x.length) };
}

// Données à envoyer au grapheur (format de son état) : x, puis chaque série ; modèles repris
export function versGrapheur(g, calc) {
  const { cx, series } = calc, ok = series.filter(sr => sr.cy);
  const pris = new Set(), nomSur = (n, i) => { let a = String(n || '').normalize('NFC').replace(/[^A-Za-zÀ-ÿΑ-Ωα-ω0-9_]/g, '_').replace(/^_+|_+$/g, ''); if (!a || !/^[A-Za-zÀ-ÿΑ-Ωα-ω_]/.test(a)) a = 'c' + (i + 1); let b = a, j = 2; while (pris.has(b)) b = a + j++; pris.add(b); return b; };
  // colonnes du grapheur : l'abscisse commune, chaque série, puis les abscisses propres à certaines séries (une seule fois chacune)
  const cols = [{ k: cx, plage: g.px }, ...ok.map(sr => ({ k: sr.cy }))], ixDe = new Map([[g.px, 0]]);
  ok.forEach(sr => { const p = g.s[sr.k].px; if (sr.propre && !ixDe.has(p)) { ixDe.set(p, cols.length); cols.push({ k: sr.cx, plage: p }); } });
  const colonnes = cols.map((c, i) => ({ nom: nomSur(c.k.nom, i), unite: c.k.unite }));
  const n = Math.max(...cols.map(c => c.k.v.length));
  const t = v => (Number.isFinite(v) ? String(v).replace('.', ',') : '');
  const lignes = [];
  for (let i = 0; i < n; i++) { const r = cols.map(c => t(c.k.v[i])); if (r.some(x => x !== '')) lignes.push(r); }
  const ixSerie = sr => (sr.propre ? ixDe.get(g.s[sr.k].px) : 0);
  const msDe = sr => (g.s[sr.k].ms || []).map(m => ({ modele: m.modele, bmin: m.bmin || '', bmax: m.bmax || '' }));
  const premier = ok[0] ? msDe(ok[0]) : [];
  const mode = g.type || 'nuage';
  return { colonnes, lignes, ix: ok[0] ? ixSerie(ok[0]) : 0, iy: 1, iu: -1, logx: !!g.logx, logy: !!g.logy, yEch: '', modeP: mode, ptsP: g.pts !== false,
    modele: premier[0] ? premier[0].modele : 'aucun', bmin: premier[0] ? premier[0].bmin : '', bmax: premier[0] ? premier[0].bmax : '', sup: premier.slice(1),
    courbes: ok.slice(1).map((sr, i) => { const ms = msDe(sr), ix = ixSerie(sr); return { iy: i + 2, place: sr.axe === 'd' ? 'd' : 'g', mode, pts: g.pts !== false, ...(ix !== (ok[0] ? ixSerie(ok[0]) : 0) ? { ix } : {}), ...(ms.length ? { mo: true, ms } : {}) }; }) };
}
