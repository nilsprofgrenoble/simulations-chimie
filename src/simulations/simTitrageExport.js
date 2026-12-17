// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — EXPORT VERS LE TABLEUR
//  Une feuille « Simulation » au format du tableur de la Paillasse (cellules, mises en forme, largeurs, graphique) :
//   lignes 1 à 6 : titre, bécher, burette, hypothèses, sources, date ;
//   ligne 8      : titres des colonnes avec unités ; puis une ligne par volume.
//   Colonnes : V (mL), pH simulé, [dpH/dV], [% de chaque forme], puis deux colonnes VIDES « V mesuré (mL) » et « pH mesuré »,
//   déjà reliées au graphique : l'élève y colle son dosage, les deux courbes se superposent.
//  Rien n'est ajusté, aucun volume équivalent ni pKa n'est calculé.
//  Le même contenu sert à « Copier le tableau » (texte à tabulations, pour n'importe quel tableur).
//  Dépôt : même chemin que la page Arduino (passerelleArduino.js, clé CLE_ARDUINO), relu par le tableur à son ouverture.
// ════════════════════════════════════════════════════════════════════════════
import { courbe, systemesTitrage } from './simTitrageModele.js';
import { espece, systeme, formuleForme, SOURCES } from './simTitrageCatalogue.js';

export const HYPOTHESES = '25 °C ; activités assimilées aux concentrations ; volumes additifs ; réactions acide-base instantanées ; pas de CO₂ de l’air ; ions Na⁺, K⁺, Cl⁻, NO₃⁻ spectateurs ; pH-mètre et burette idéaux.';
const L_TETE = 8;   // ligne des titres de colonnes
export const LIGNES_MESURES = 300;   // place réservée aux mesures collées par l'élève

const virgule = (x, cs = 6) => (Number.isFinite(x) ? String(Number(x.toPrecision(cs))).replace('.', ',') : '');
const nb = x => String(x).replace('.', ',');
// Arrondis : V tel quel ; pH à 0,001 près (un pH-mètre lit 0,01) ; dérivée à 4 chiffres significatifs ; % à 0,01 près (en dessous : 0)
const fixe = (x, d) => (Number.isFinite(x) ? String(Number(x.toFixed(d))).replace('.', ',') : '');
export const cellule = (v, titre) => (titre === 'V (mL)' ? virgule(v) : titre === 'pH simulé' ? fixe(v, 3) : titre.startsWith('%') ? fixe(v, 2) : virgule(v, 4));
const col = j => String.fromCharCode(65 + j);
export const decrireEspece = (x, V0) => { const e = espece(x.id); return e ? `${e.nom} (${e.formule}) à ${nb(x.c)} mol/L` + (V0 != null ? '' : '') : x.id; };
export function resumeBecher(p) {
  const l = p.becher.filter(x => espece(x.id)).map(x => decrireEspece(x));
  return `${nb(p.V0)} mL de solution contenant ${l.join(' + ') || '(rien)'}` + (p.Veau ? ` ; eau ajoutée : ${nb(p.Veau)} mL` : '');
}
export const resumeBurette = (p, Vmax) => `${decrireEspece(p.burette)} (burette de ${nb(Vmax)} mL)`;

// Tableau des valeurs : { titres: [...], lignes: [[...]] } ; options : { pas (mL), derivee, especes }
export function tableau(p, Vmax, { pas = 0.1, derivee = true, especes = true } = {}) {
  const n = Math.max(1, Math.round(Vmax / pas)), pts = courbe(p, n * pas, n), ids = especes ? systemesTitrage(p) : [];
  const formes = ids.flatMap(id => systeme(id).pKas.map((_, k) => k).concat(systeme(id).pKas.length).map(k => ({ id, k, t: `% ${formuleForme(systeme(id), k)}` })));
  const titres = ['V (mL)', 'pH simulé', ...(derivee ? ['dpH/dV simulée (mL⁻¹)'] : []), ...formes.map(f => f.t)];
  const lignes = pts.map(q => [Number((q.V).toFixed(6)), q.pH, ...(derivee ? [q.d] : []), ...formes.map(f => q.pct[f.id][f.k])]);
  return { titres, lignes };
}

const entete = (p, Vmax, date) => [
  'Simulation d’un titrage pH-métrique (Paillasse virtuelle, simulateur de titrages)',
  `Bécher : ${resumeBecher(p)}`,
  `Burette : ${resumeBurette(p, Vmax)}`,
  `Hypothèses du modèle : ${HYPOTHESES}`,
  `Constantes (pKa) : ${[...new Set(systemesTitrage(p).map(id => SOURCES[systeme(id).src]))].join(' ; ') || 'aucune (acides et bases forts)'}`,
  `Simulé le ${date}. Collez vos mesures dans les colonnes « V mesuré » et « pH mesuré » : elles s’ajoutent au graphique.`,
];

// Feuille du tableur : { nom, c, f, nl, nc, w, gx }
export function feuille(p, Vmax, opts = {}, date = new Date().toLocaleDateString('fr-FR')) {
  const { titres, lignes } = tableau(p, Vmax, opts), c = {}, f = {};
  entete(p, Vmax, date).forEach((t, i) => { c[`A${i + 1}`] = t; f[`A${i + 1}`] = i === 0 ? { b: 1 } : { i: 1, fg: '#475569' }; });
  titres.forEach((t, j) => { c[`${col(j)}${L_TETE}`] = t; f[`${col(j)}${L_TETE}`] = { b: 1, bg: '#dbeafe', al: 'c' }; });
  lignes.forEach((r, i) => r.forEach((v, j) => { c[`${col(j)}${L_TETE + 1 + i}`] = cellule(v, titres[j]); }));
  const jm = titres.length + 1;   // une colonne vide de séparation, puis les mesures
  c[`${col(jm)}${L_TETE}`] = 'V mesuré (mL)'; c[`${col(jm + 1)}${L_TETE}`] = 'pH mesuré';
  for (const j of [jm, jm + 1]) f[`${col(j)}${L_TETE}`] = { b: 1, bg: '#fef3c7', al: 'c' };
  const der = L_TETE + lignes.length, derM = L_TETE + LIGNES_MESURES;
  const w = {}; for (let j = 0; j < jm + 2; j++) w[j] = j >= jm ? 124 : j === jm - 1 ? 40 : 104;
  const gx = [{ id: 'gsim', x: (jm + 2) * 104 + 24, y: L_TETE * 24, w: 520, h: 360, type: 'nuage', pts: false, ent: true,
    px: `A${L_TETE}:A${der}`,
    s: [{ p: `B${L_TETE}:B${der}`, axe: 'g', ms: [], type: 'segments' }, { p: `${col(jm + 1)}${L_TETE}:${col(jm + 1)}${derM}`, px: `${col(jm)}${L_TETE}:${col(jm)}${derM}`, axe: 'g', ms: [] }],
    titre: 'pH simulé (trait) et pH mesuré (points)', tx: 'V (mL)', ty: 'pH', res: false }];
  return { nom: 'Simulation', c, f, nl: Math.max(der, derM) + 2, nc: Math.max(jm + 2, 8), w, gx };
}

// Texte à tabulations (« Copier le tableau ») : en-tête puis tableau, virgule décimale
export function texteTabule(p, Vmax, opts = {}, date = new Date().toLocaleDateString('fr-FR')) {
  const { titres, lignes } = tableau(p, Vmax, opts);
  return [...entete(p, Vmax, date), '', titres.join('\t'), ...lignes.map(r => r.map((v, j) => cellule(v, titres[j])).join('\t'))].join('\n');
}
