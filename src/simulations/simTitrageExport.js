// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — EXPORT VERS LE TABLEUR
//  Une feuille « Simulation » au format du tableur de la Paillasse (cellules, mises en forme, largeurs, graphique) :
//   lignes 1 à 6 : titre, bécher, burette, hypothèses, sources, date ; ligne 8 : titres des colonnes avec unités ; puis une ligne par volume.
//   Colonnes : V (mL), pH simulé, [σ], [E], [pX], [dpH/dV], [% des espèces], puis deux colonnes VIDES « V mesuré (mL) » et « … mesuré »,
//   déjà reliées au graphique : l'élève y colle son dosage, les deux courbes se superposent.
//  Rien n'est ajusté, aucun volume équivalent ni pKa n'est calculé. Le même contenu sert à « Copier le tableau ».
//  Dépôt : même chemin que la page Arduino (passerelleArduino.js, clé CLE_ARDUINO), relu par le tableur à son ouverture.
// ════════════════════════════════════════════════════════════════════════════
import { courbe, repartitionPoint, HYPOTHESES_FORMELS, HYPOTHESES_RETOUR, HYPOTHESES_ASCORBIQUE, ascorbiqueOxyde, volumeInitial } from './simTitrageG.js';
import { reactif, COMPOSANTS, REFERENCES, SOURCES_CHIMIE, espSol, MILIEUX } from './simChimie.js';
import { SOURCES, SOURCES_LAMBDA } from './simTitrageCatalogue.js';

export const HYPOTHESES = '25 °C ; activités assimilées aux concentrations ; volumes additifs ; équilibres atteints instantanément (précipitations comprises) ; pas de CO₂ de l’air ; eau ni oxydée ni réduite ; pH-mètre, électrodes et burette idéaux.';
export const HYPOTHESES_TAMPON = 'pH imposé : tampon idéal (pH constant pendant tout le titrage, pouvoir tampon infini) ; les ions du tampon ne participent à aucun autre équilibre et ne sont pas comptés dans la conductivité.';
export const HYPOTHESES_SIGMA = 'Conductivité : loi de Kohlrausch avec les conductivités ioniques molaires limites (dilution infinie, 25 °C) ; au-delà de quelques mmol/L la conductivité réelle est plus faible.';
export const HYPOTHESES_E = 'Potentiels : relation de Nernst avec les potentiels standard E°, sauf si un milieu est choisi à l’étape « Bécher » (potentiels formels du fer et du cérium seulement). Sans potentiel formel, en milieu sulfurique ou chlorhydrique, le vrai potentiel d’un couple peut différer de la simulation jusqu’à 0,4 V environ.';
const L_TETE = 8;
export const LIGNES_MESURES = 300;

const virgule = (x, cs = 6) => (Number.isFinite(x) ? String(Number(x.toPrecision(cs))).replace('.', ',') : '');
const nb = x => String(x).replace('.', ',');
const fixe = (x, d) => (Number.isFinite(x) ? String(Number(x.toFixed(d))).replace('.', ',') : '');
const col = j => String.fromCharCode(65 + j);
// Arrondis : V tel quel ; pH et pX à 0,001 ; E à 0,1 mV ; dérivée et σ à 4 chiffres significatifs ; % à 0,01 près
export const cellule = (v, titre) => (titre === 'V (mL)' ? virgule(v) : /^p[A-Z]/.test(titre) ? fixe(v, 3) : titre.startsWith('E ') ? fixe(v, 4) : titre.startsWith('%') ? fixe(v, 2) : virgule(v, 4));
export const titreSigma = corrige => (corrige ? 'σ corrigée de la dilution simulée (mS/cm)' : 'σ simulée (mS/cm)');
export const sigmaAffichee = (p, q, corrige) => (q.sigma == null ? null : corrige ? q.sigma * (volumeInitial(p) + q.V) / volumeInitial(p) : q.sigma);
export const reference = id => REFERENCES.find(r => r.id === id) || REFERENCES[0];
export const potentiel = (q, electrode, ref) => { const E = electrode === 'ag' ? q.Eag : q.Ept; return E == null ? null : E - reference(ref).E; };
export const sigleRef = ref => ({ esh: 'ESH', ecs: 'ECS', agcl: 'Ag/AgCl', mss: 'ESM' })[ref] || 'ESH';   // ESM : électrode au sulfate mercureux
export const titreE = (electrode, ref) => `E simulé, électrode ${electrode === 'ag' ? 'd’argent' : 'de platine'} / ${sigleRef(ref)} (V)`;
export const nomPX = c => `p${(COMPOSANTS.get(c)?.f || c).replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, '')}`;

const descr = x => { const r = reactif(x.id); return r ? `${r.nom} (${r.formule}) à ${nb(x.c)} mol/L` : x.id; };
export const resumeBecher = p => `${nb(p.V0)} mL de solution contenant ${p.becher.filter(x => reactif(x.id)).map(descr).join(' + ') || '(rien)'}` + (p.Veau ? ` ; eau ajoutée : ${nb(p.Veau)} mL` : '') + (p.exces && reactif(p.exces.id) ? ` ; réactif ajouté en excès (dosage en retour) : ${nb(p.exces.V)} mL de ${descr(p.exces)}` : '') + (p.pHFixe != null ? ` ; pH imposé à ${nb(p.pHFixe)} par un tampon idéal` : '') + (MILIEUX.find(m => m.id === p.milieu) ? ` ; potentiels formels du milieu ${MILIEUX.find(m => m.id === p.milieu).nom}` : '');
export const resumeBurette = (p, Vmax) => `${descr(p.burette)} (burette de ${nb(Vmax)} mL)`;

// Formes à montrer pour la répartition : espèces et précipités qui dépassent 0,5 % d'un composant quelque part sur la courbe
export function formesVisibles(pts) {
  const m = new Map();
  for (const q of pts) for (const [c, parts] of Object.entries(q.rep || repartitionPoint(q))) for (const x of parts) if (x.pct > 0.5) {
    const k = `${c}|${x.id}`; if (!m.has(k)) m.set(k, { c, id: x.id, f: x.f, solide: !!x.solide });
  }
  const parC = new Map(); for (const v of m.values()) parC.set(v.c, (parC.get(v.c) || 0) + 1);   // un ion spectateur (une seule forme) n'apporte rien
  return [...m.values()].filter(v => parC.get(v.c) > 1);
}
export const pctForme = (q, fo) => { const x = (q.rep || repartitionPoint(q))[fo.c]?.find(y => y.id === fo.id); return x ? x.pct : 0; };

// Sources des constantes utilisées
export function sourcesUtilisees(pts, { sigma = false, E = false } = {}) {
  const s = new Set();
  for (const q of [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]].filter(Boolean)) for (const id of Object.keys(q.conc)) { const e = espSol(id); if (e && e.src !== 'DEF') s.add(e.src); }
  if (pts.some(q => Object.keys(q.solides).length)) s.add('KS');
  const t = [...s].map(k => SOURCES_CHIMIE[k] || SOURCES[k]).filter(Boolean);
  if (sigma) t.push('conductivités ioniques molaires : ' + Object.values(SOURCES_LAMBDA).join(' ; '));
  if (E) t.push('électrodes de référence : ' + SOURCES_CHIMIE.REF);
  return t;
}

// opts : { pas, derivee, especes, sigma, corrige, grandeur: 'pH'|'sigma'|'E'|'pX', electrode, ref, px, exclus }
export function tableau(p, Vmax, opts = {}) {
  const { pas = 0.1, derivee = true, especes = true, sigma = false, corrige = false, grandeur = 'pH', electrode = 'pt', ref = 'esh', px = null, exclus = [] } = opts;
  const n = Math.max(1, Math.round(Vmax / pas)), pts = courbe(p, n * pas, n, { exclus });
  pts.forEach(q => { q.rep = repartitionPoint(q); });
  const avecSigma = (sigma || grandeur === 'sigma') && !pts.manquants.length;
  const avecE = grandeur === 'E' && pts.some(q => potentiel(q, electrode, ref) != null);
  const avecPX = grandeur === 'pX' && !!px && pts.some(q => q.libres[px] != null);
  const formes = especes ? formesVisibles(pts) : [];
  const titres = ['V (mL)', 'pH simulé', ...(avecSigma ? [titreSigma(corrige)] : []), ...(avecE ? [titreE(electrode, ref)] : []), ...(avecPX ? [`${nomPX(px)} simulé`] : []),
    ...(derivee ? ['dpH/dV simulée (mL⁻¹)'] : []), ...formes.map(f => `% ${f.f}`)];
  const lignes = pts.map(q => [Number(q.V.toFixed(6)), q.pH, ...(avecSigma ? [sigmaAffichee(p, q, corrige)] : []), ...(avecE ? [potentiel(q, electrode, ref)] : []),
    ...(avecPX ? [q.libres[px] != null ? -q.libres[px] : null] : []), ...(derivee ? [q.d] : []), ...formes.map(f => pctForme(q, f))]);
  return { titres, lignes, avecSigma, avecE, avecPX, pts };
}
function colonneSuivie(t, opts) {
  const g = opts.grandeur || 'pH';
  if (g === 'sigma' && t.avecSigma) return { j: t.titres.findIndex(x => x.startsWith('σ')), mes: 'σ mesurée (mS/cm)', axe: 'σ (mS/cm)', nom: 'conductimétrique' };
  if (g === 'E' && t.avecE) return { j: t.titres.findIndex(x => x.startsWith('E ')), mes: `E mesuré / ${sigleRef(opts.ref)} (V)`, axe: `E / ${sigleRef(opts.ref)} (V)`, nom: 'potentiométrique' };
  if (g === 'pX' && t.avecPX) return { j: t.titres.findIndex(x => /^p[A-Z]/.test(x) && x !== 'pH simulé'), mes: `${nomPX(opts.px)} mesuré`, axe: nomPX(opts.px), nom: `suivi par ${nomPX(opts.px)}` };
  return { j: 1, mes: 'pH mesuré', axe: 'pH', nom: 'pH-métrique' };
}
const entete = (p, Vmax, date, t, opts, cs) => [
  `Simulation d’un titrage ${cs.nom} (Paillasse virtuelle, simulateur de titrages)`,
  `Bécher : ${resumeBecher(p)}`,
  `Burette : ${resumeBurette(p, Vmax)}`,
  `Hypothèses du modèle : ${HYPOTHESES}${p.pHFixe != null ? ' ' + HYPOTHESES_TAMPON : ''}${p.exces ? ' ' + HYPOTHESES_RETOUR : ''}${ascorbiqueOxyde(p) ? ' ' + HYPOTHESES_ASCORBIQUE : ''}${MILIEUX.find(m => m.id === p.milieu) ? ' ' + HYPOTHESES_FORMELS(MILIEUX.find(m => m.id === p.milieu)) : ''}${t.avecSigma ? ' ' + HYPOTHESES_SIGMA : ''}${t.avecE ? ' ' + HYPOTHESES_E : ''}${(opts.exclus || []).length ? ` Précipités exclus du calcul : ${opts.exclus.join(', ')}.` : ''}`,
  `Constantes : ${sourcesUtilisees(t.pts, { sigma: t.avecSigma, E: t.avecE }).join(' ; ') || SOURCES.DEF}`,
  `Simulé le ${date}. Collez vos mesures dans les colonnes « V mesuré » et « ${cs.mes} » : elles s’ajoutent au graphique.`,
];

// Feuille du tableur : { nom, c, f, nl, nc, w, gx }
export function feuille(p, Vmax, opts = {}, date = new Date().toLocaleDateString('fr-FR')) {
  const t = tableau(p, Vmax, opts), { titres, lignes } = t, c = {}, f = {}, cs = colonneSuivie(t, opts);
  entete(p, Vmax, date, t, opts, cs).forEach((x, i) => { c[`A${i + 1}`] = x; f[`A${i + 1}`] = i === 0 ? { b: 1 } : { i: 1, fg: '#475569' }; });
  titres.forEach((x, j) => { c[`${col(j)}${L_TETE}`] = x; f[`${col(j)}${L_TETE}`] = { b: 1, bg: '#dbeafe', al: 'c' }; });
  lignes.forEach((r, i) => r.forEach((v, j) => { const s = cellule(v, titres[j]); if (s !== '') c[`${col(j)}${L_TETE + 1 + i}`] = s; }));
  const jm = titres.length + 1;
  c[`${col(jm)}${L_TETE}`] = 'V mesuré (mL)'; c[`${col(jm + 1)}${L_TETE}`] = cs.mes;
  for (const j of [jm, jm + 1]) f[`${col(j)}${L_TETE}`] = { b: 1, bg: '#fef3c7', al: 'c' };
  const der = L_TETE + lignes.length, derM = L_TETE + LIGNES_MESURES;
  const w = {}; for (let j = 0; j < jm + 2; j++) w[j] = j >= jm ? 124 : j === jm - 1 ? 40 : 104;
  const gx = [{ id: 'gsim', x: (jm + 2) * 104 + 24, y: L_TETE * 24, w: 520, h: 360, type: 'nuage', pts: false, ent: true,
    px: `A${L_TETE}:A${der}`,
    s: [{ p: `${col(cs.j)}${L_TETE}:${col(cs.j)}${der}`, axe: 'g', ms: [], type: 'segments' }, { p: `${col(jm + 1)}${L_TETE}:${col(jm + 1)}${derM}`, px: `${col(jm)}${L_TETE}:${col(jm)}${derM}`, axe: 'g', ms: [] }],
    titre: 'Simulation (trait) et mesures (points)', tx: 'V (mL)', ty: cs.axe, res: false }];
  return { nom: 'Simulation', c, f, nl: Math.max(der, derM) + 2, nc: Math.max(jm + 2, 8), w, gx };
}

// Texte à tabulations (« Copier le tableau »)
export function texteTabule(p, Vmax, opts = {}, date = new Date().toLocaleDateString('fr-FR')) {
  const t = tableau(p, Vmax, opts), cs = colonneSuivie(t, opts);
  return [...entete(p, Vmax, date, t, opts, cs), '', t.titres.join('\t'), ...t.lignes.map(r => r.map((v, j) => cellule(v, t.titres[j])).join('\t'))].join('\n');
}

// Mesures collées par l'élève (tableur, logiciel d'acquisition) : deux colonnes V (mL) et valeur ; lignes de titres ignorées
export function lireMesuresCollees(texte, grandeur) {
  const pts = [];
  for (const ligne of String(texte || '').split(/\r?\n/)) {
    let parts = ligne.trim().split(/\t|;|\s{1,}/).filter(Boolean);
    if (parts.length === 1 && /^-?[\d.]+,-?[\d.]+$/.test(parts[0])) parts = parts[0].split(',');   // « 1.5,7.2 » (séparateur virgule)
    if (parts.length < 2) continue;
    const V = Number(parts[0].replace(',', '.')), y = Number(parts[1].replace(',', '.'));
    if (Number.isFinite(V) && Number.isFinite(y) && V >= 0) pts.push({ V, y });
  }
  pts.sort((a, b) => a.V - b.V);
  let conversion = '';
  if (grandeur === 'E' && pts.length) { const med = [...pts.map(q => Math.abs(q.y))].sort((a, b) => a - b)[Math.floor(pts.length / 2)];
    if (med > 5) { pts.forEach(q => { q.y /= 1000; }); conversion = 'valeurs lues en mV, converties en V'; } }
  return { pts, conversion };
}
