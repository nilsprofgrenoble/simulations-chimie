// ════════════════════════════════════════════════════════════════════════════
//  IMPORT D'UN FICHIER DANS LE TABLEUR : Excel (.xlsx, .xlsm), LibreOffice (.ods), texte séparé (.csv, .tsv, .txt).
//  Un Google Sheet s'importe après « Fichier › Télécharger › Microsoft Excel (.xlsx) » (ou .csv), depuis le Drive ou l'ordinateur.
//  Tout se passe dans le navigateur : le fichier n'est envoyé nulle part. Les bibliothèques de lecture (exceljs, jszip) ne sont chargées qu'à ce moment.
//  Ce qui est repris : valeurs, formules (seulement celles que le tableur sait calculer ET qui redonnent le même résultat que dans le fichier ;
//  sinon la valeur calculée est gardée), gras / italique / souligné, couleurs du texte et du fond, alignement, bordures, nombre de décimales (xlsx).
//  Ce qui ne l'est pas : graphiques, images, formats conditionnels, validation de données, références vers un AUTRE fichier,
//  mise en forme des fichiers .ods et des csv, ancien format .xls (à réenregistrer en .xlsx).
//  Plusieurs onglets : tous sont lus (12 au plus) ; les formules d'un onglet vers un autre sont conservées.
//  Limites du tableur : 1000 lignes × 26 colonnes, 15000 cellules par onglet, 300 caractères par cellule : le surplus est ignoré (et signalé).
//  Partie sans bibliothèque (analyserCSV, convertirFormule, assembler) testée par tableurImport.test.mjs.
// ════════════════════════════════════════════════════════════════════════════
import { nettoyer } from './tableurFusion.js';
import { calculer, calculerClasseur, cleFeuille, refFeuille, problemeNomOnglet, adresse, indiceColonne, LIGNES_MAX, COLONNES_MAX, NOM_ONGLET_MAX } from './tableurCalculs.js';

export const EXTENSIONS = '.xlsx,.xlsm,.ods,.csv,.tsv,.txt';
export const TAILLE_FICHIER_MAX = 8 * 1024 * 1024;
const CELLULES_MAX = 15000, LONG_CELLULE_MAX = 300;

// ── Texte séparé (CSV) ───────────────────────────────────────────────────────
// Séparateur : celui (parmi ; , tabulation |) qui donne le même nombre de colonnes sur les premières lignes (guillemets respectés).
export function decouper(texte, sep) {
  const lignes = []; let ligne = [], champ = '', guill = false;
  for (let i = 0; i < texte.length; i++) {
    const ch = texte[i];
    if (guill) {
      if (ch === '"') { if (texte[i + 1] === '"') { champ += '"'; i++; } else guill = false; } else champ += ch;
    } else if (ch === '"' && champ === '') guill = true;
    else if (ch === sep) { ligne.push(champ); champ = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && texte[i + 1] === '\n') i++; ligne.push(champ); lignes.push(ligne); ligne = []; champ = ''; }
    else champ += ch;
  }
  if (champ !== '' || ligne.length) { ligne.push(champ); lignes.push(ligne); }
  return lignes;
}
export function analyserCSV(texte, sepImpose = null) {
  const t0 = String(texte), t = t0.charCodeAt(0) === 0xfeff ? t0.slice(1) : t0;   // marque d'ordre des octets (BOM) en tête des csv Excel
  let sep = sepImpose;
  if (!sep) {
    let meilleur = null;
    for (const s of [';', '\t', ',', '|']) {
      const tab = decouper(t.split(/\r\n|\r|\n/).slice(0, 12).join('\n'), s).filter(l => l.length > 0 && !(l.length === 1 && l[0] === ''));
      const n = tab.length ? tab.map(l => l.length) : [1];
      const k = Math.max(...n), reguliere = n.filter(x => x === k).length / n.length;
      const score = k > 1 ? reguliere * 10 + Math.min(k, 8) / 10 : 0;
      if (score > 0 && (!meilleur || score > meilleur.score)) meilleur = { s, score };
    }
    sep = meilleur ? meilleur.s : ';';
  }
  return { lignes: decouper(t, sep).map(l => l.map(x => x.trim())), separateur: sep };
}
export function decoderTexte(octets) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(octets); } catch { return new TextDecoder('windows-1252').decode(octets); }
}

// ── Nombres et formules ──────────────────────────────────────────────────────
export const nombreEnTexte = n => (Number.isFinite(n) ? String(Number(n.toPrecision(12))).replace('.', ',') : '');
// Formule Excel / LibreOffice → écriture du tableur (séparateur d'arguments « ; »). Les chaînes entre guillemets sont laissées telles quelles.
export function convertirFormule(f) {
  let s = String(f).replace(/^=/, '').trim(), sortie = '', guill = false;
  s = s.replace(/^of:=?/, '').replace(/\[\$?('(?:[^']|'')+'|[^.\]:'[]+)\.(\$?[A-Z]+\$?\d+)(?::\.?(\$?[A-Z]+\$?\d+))?\]/g,   // autre feuille LibreOffice [$Feuille2.A1:.B2]
    (m, nom, a, b) => refFeuille(nom[0] === "'" ? nom.slice(1, -1).replace(/''/g, "'") : nom) + '!' + (b ? `${a}:${b}` : a)).replace(/\[\.?(\$?[A-Z]+\$?\d+)(?::\.?(\$?[A-Z]+\$?\d+))?\]/g, (m, a, b) => (b ? `${a}:${b}` : a));   // références LibreOffice [.A1:.B2]
  for (const ch of s) {
    if (ch === '"') guill = !guill;
    sortie += !guill && ch === ',' ? ';' : ch;
  }
  return '=' + sortie;
}
const argb = c => {
  const v = c && typeof c.argb === 'string' ? c.argb : '';
  const m = /^(?:[0-9a-fA-F]{2})?([0-9a-fA-F]{6})$/.exec(v);
  return m ? '#' + m[1].toLowerCase() : '';
};
// Bordure « invisible » : Google Sheets met une bordure blanche sur toutes les cellules pour cacher le quadrillage
const blanc = c => { const v = c && typeof c.argb === 'string' ? c.argb.slice(-6).toLowerCase() : ''; return v === 'ffffff' || (c && c.theme === 0 && !c.tint); };
const traitVisible = b => !!(b && b.style && !blanc(b.color));
// Largeur Excel (en caractères) → pixels du tableur
const pixelsDe = w => Math.round(Math.min(400, Math.max(40, w * 7 + 5)));
const decimalesDe = fmt => { const m = /^[#,0 ]*0\.(0+)[^%]*$/.exec(String(fmt || '')); return m ? m[1].length : null; };

// Une feuille lue (lireFichier) → texte séparé par des tabulations, prêt à être analysé comme un collage (grapheur) ; formules : valeur calculée
export function feuilleVersTexte(f) {
  const L = [], res = Object.values(f.c).some(t => t[0] === '=') ? calculer(f.c) : {};
  for (let l = 0; l < f.info.lignes; l++) {
    const r = [];
    for (let c = 0; c < f.info.colonnes; c++) {
      const a = adresse(c, l), t = f.c[a];
      const x = t !== undefined && t[0] === '=' ? (f.cache && f.cache[a] !== undefined && f.cache[a] !== null ? f.cache[a] : res[a] && !res[a].e ? res[a].v : '') : null;
      const v = t === undefined ? '' : x === null ? t : typeof x === 'number' ? nombreEnTexte(x) : String(x);
      r.push(String(v).replace(/[\t\n\r]+/g, ' '));
    }
    L.push(r.join('\t'));
  }
  return L.join('\n');
}

// ── Assemblage : cellules brutes → état du tableur ───────────────────────────
// brutes : { a: 'A1', v: valeur (nombre | texte | booléen | null), formule?: string, fmt?: { b, i, u, fg, bg, al, bd, d } }[] (lignes et colonnes à partir de 0 dans { l, c })
// Prépare UNE feuille (sans vérifier les formules : voir verifierFormules, qui regarde tout le classeur)
export function preparer(brutes, avertir = () => {}) {
  const c = {}, f = {}, cache = {};
  let n = 0, tronque = false, longues = 0, derL = -1, derC = -1, cellulesPerdues = 0;
  for (const x of brutes) {
    if (x.l >= LIGNES_MAX || x.c >= COLONNES_MAX) { if (x.v !== null && x.v !== '' && x.v !== undefined || x.formule) { tronque = true; cellulesPerdues++; } continue; }
    const a = adresse(x.c, x.l);
    let texte = '';
    if (x.formule) { texte = convertirFormule(x.formule); cache[a] = x.v; }
    else if (typeof x.v === 'number') texte = nombreEnTexte(x.v);
    else if (typeof x.v === 'boolean') texte = x.v ? 'VRAI' : 'FAUX';
    else if (x.v !== null && x.v !== undefined) texte = String(x.v).trim();
    if (texte.length > LONG_CELLULE_MAX) { texte = texte.slice(0, LONG_CELLULE_MAX); longues++; }
    if (texte !== '') { if (n >= CELLULES_MAX) { tronque = true; cellulesPerdues++; continue; } c[a] = texte; n++; derL = Math.max(derL, x.l); derC = Math.max(derC, x.c); }
    if (x.fmt && Object.keys(x.fmt).length) { f[a] = x.fmt; derL = Math.max(derL, x.l); derC = Math.max(derC, x.c); }
  }
  if (tronque) avertir(`Le tableur est limité à ${LIGNES_MAX} lignes × ${COLONNES_MAX} colonnes et ${CELLULES_MAX} cellules par onglet : ${cellulesPerdues} cellule${cellulesPerdues > 1 ? 's' : ''} du fichier ne sont pas reprises.`);
  if (longues) avertir(`${longues} texte${longues > 1 ? 's' : ''} trop long${longues > 1 ? 's ont' : ' a'} été raccourci${longues > 1 ? 's' : ''} à ${LONG_CELLULE_MAX} caractères.`);
  return { c, f, cache, nl: Math.min(LIGNES_MAX, Math.max(30, derL + 6)), nc: Math.min(COLONNES_MAX, Math.max(8, derC + 2)), cs: 0, info: { lignes: derL + 1, colonnes: derC + 1, formulesGardees: 0, formulesEnValeurs: 0 } };
}
// Nom d'onglet acceptable : caractères interdits remplacés, longueur limitée, noms rendus uniques
export function nomsUniques(feuilles) {
  const pris = [];
  for (const x of feuilles) {
    let b = String(x.nom || 'Feuille').replace(/[[\]:*?/\\!]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NOM_ONGLET_MAX) || 'Feuille', n = b;
    for (let k = 2; problemeNomOnglet(n, pris); k++) n = b.slice(0, NOM_ONGLET_MAX - String(k).length - 1) + ' ' + k;
    x.nom = n; pris.push(n);
  }
  return feuilles;
}
// Formules : on ne garde que celles que le tableur calcule et qui redonnent le résultat du fichier. Vérification sur TOUT le classeur
// (une formule peut citer un autre onglet). Modifie les feuilles en place et renseigne info.formulesGardees / formulesEnValeurs.
export function verifierFormules(feuilles) {
  nomsUniques(feuilles);
  const valeurDe = v => (typeof v === 'number' ? nombreEnTexte(v) : typeof v === 'boolean' ? (v ? 'VRAI' : 'FAUX') : v === null || v === undefined ? '' : String(v));
  const refsDe = formule => {   // cellules citées (plages développées, onglet compris) : pour distinguer une formule fausse d'une formule qui dépend d'une formule fausse
    const sortie = new Set(); let m; const re = /(?:('(?:[^']|'')+'|[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ_0-9.]*)!)?\$?([A-Z]{1,2})\$?(\d+)(?::\$?([A-Z]{1,2})\$?(\d+))?/g;
    while ((m = re.exec(formule))) {
      const nom = m[1] ? cleFeuille(m[1][0] === "'" ? m[1].slice(1, -1).replace(/''/g, "'") : m[1]) : '';
      const c1 = indiceColonne(m[2]), l1 = Number(m[3]) - 1, c2 = m[4] ? indiceColonne(m[4]) : c1, l2 = m[5] ? Number(m[5]) - 1 : l1;
      for (let l = Math.min(l1, l2); l <= Math.max(l1, l2) && l < LIGNES_MAX; l++) for (let k = Math.min(c1, c2); k <= Math.max(c1, c2) && k < COLONNES_MAX; k++) sortie.add(nom + '|' + adresse(k, l));
    }
    return sortie;
  };
  const verifier = () => {
    const res = calculerClasseur(feuilles), mauvaises = new Map();   // 'onglet|adresse' → { x, a }
    for (const x of feuilles) for (const a of Object.keys(x.cache)) {
      if (!x.c[a] || x.c[a][0] !== '=') continue;
      const r = res[cleFeuille(x.nom)][a], att = x.cache[a];
      let bon;
      if (!r || r.e) bon = false;
      else if (att === null || att === undefined) bon = true;     // pas de résultat enregistré dans le fichier : on garde si le calcul aboutit
      else if (typeof att === 'number') bon = typeof r.v === 'number' && Math.abs(r.v - att) <= 1e-9 * Math.max(1, Math.abs(att));
      else bon = String(r.v) === String(att);
      if (!bon) mauvaises.set(cleFeuille(x.nom) + '|' + a, { x, a });
    }
    const remplacer = ({ x, a }) => { const v = valeurDe(x.cache[a]); if (v === '') delete x.c[a]; else x.c[a] = v; };
    // on remplace d'abord les formules fausses « à elles seules » ; celles qui dépendent d'une formule fausse sont revues au tour suivant
    let change = false;
    for (const [cle, m] of mauvaises) {
      const ici = cleFeuille(m.x.nom);
      if ([...refsDe(m.x.c[m.a])].some(r => { const k = r.startsWith('|') ? ici + r : r; return k !== cle && mauvaises.has(k); })) continue;
      remplacer(m); change = true;
    }
    if (!change) for (const m of mauvaises.values()) { remplacer(m); change = true; }   // cycle : on remplace tout
    return change;
  };
  for (let k = 0; k < 30 && verifier(); k++);   // une formule remplacée par sa valeur peut en « réparer » une autre : on recommence
  for (const x of feuilles) {
    let g = 0, v = 0;
    for (const a of Object.keys(x.cache)) { if (x.c[a] && x.c[a][0] === '=') g++; else v++; }
    x.info.formulesGardees = g; x.info.formulesEnValeurs = v; delete x.cache;
  }
  return feuilles;
}
// Une seule feuille (utilisé par les tests et les CSV)
export function assembler(brutes, avertir = () => {}) { return verifierFormules([{ nom: 'Feuille', ...preparer(brutes, avertir) }])[0]; }

// ── Lecture des fichiers ─────────────────────────────────────────────────────
const feuilleTexte = (nom, lignes, avertir) => {
  const brutes = [];
  lignes.forEach((l, i) => l.forEach((x, j) => { if (x !== '') brutes.push({ l: i, c: j, v: x }); }));
  return { nom, ...preparer(brutes, avertir) };
};
async function lireXlsx(buffer, avertir) {
  const mod = await import('exceljs'), ExcelJS = mod.default || mod;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const feuilles = [];
  wb.eachSheet(ws => {
    if (ws.state && ws.state !== 'visible') return;
    const brutes = [];
    ws.eachRow({ includeEmpty: false }, (row, r) => {
      row.eachCell({ includeEmpty: true }, (cell, cNum) => {
        const fusionnee = cell.type === ExcelJS.ValueType.Merge;
        let v = fusionnee ? null : cell.value, formule = null;
        if (v && typeof v === 'object' && !(v instanceof Date)) {
          if ('formula' in v || 'sharedFormula' in v) { formule = v.formula || cell.formula || null; v = 'result' in v ? v.result : null; if (v && typeof v === 'object' && 'error' in v) v = null; }
          else if (Array.isArray(v.richText)) v = v.richText.map(t => t.text).join('');
          else if ('text' in v) v = v.text;
          else if ('error' in v) v = null;
          else v = null;
        }
        if (v instanceof Date) v = `${String(v.getUTCDate()).padStart(2, '0')}/${String(v.getUTCMonth() + 1).padStart(2, '0')}/${v.getUTCFullYear()}`;
        const fmt = {};
        const fo = cell.font || {};
        if (fo.bold) fmt.b = 1; if (fo.italic) fmt.i = 1; if (fo.underline) fmt.u = 1;
        const fg = argb(fo.color); if (fg && fg !== '#000000') fmt.fg = fg;
        const fi = cell.fill;
        if (fi && fi.type === 'pattern' && fi.pattern === 'solid') { const bg = argb(fi.fgColor); if (bg && bg !== '#ffffff') fmt.bg = bg; }
        const al = cell.alignment && cell.alignment.horizontal;
        if (al === 'left' || al === 'center' || al === 'right') fmt.al = { left: 'g', center: 'c', right: 'd' }[al];
        if (cell.alignment && cell.alignment.wrapText) fmt.r = 1;
        const bo = cell.border || {};
        const bd = (traitVisible(bo.top) ? 'h' : '') + (traitVisible(bo.bottom) ? 'b' : '') + (traitVisible(bo.left) ? 'g' : '') + (traitVisible(bo.right) ? 'd' : '');
        if (bd) fmt.bd = bd;
        const d = decimalesDe(cell.numFmt); if (d !== null && typeof v === 'number') fmt.d = d;
        if ((v === null || v === undefined || v === '') && !formule && !Object.keys(fmt).length) return;
        brutes.push({ l: r - 1, c: cNum - 1, v: v === undefined ? null : v, formule, fmt });
      });
    });
    // cellules fusionnées : la couleur de fond de la 1re cellule est étendue à toute la zone
    const fusions = (ws.model && ws.model.merges) || [];
    for (const z of fusions) {
      const m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(z); if (!m) continue;
      const col = t => [...t].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const [c1, l1, c2, l2] = [col(m[1]), Number(m[2]) - 1, col(m[3]), Number(m[4]) - 1];
      const maitre = brutes.find(x => x.l === l1 && x.c === c1), bg = maitre && maitre.fmt && maitre.fmt.bg;
      if (!bg) continue;
      for (let l = l1; l <= l2; l++) for (let c = c1; c <= c2; c++) {
        if (l === l1 && c === c1) continue;
        const x = brutes.find(y => y.l === l && y.c === c);
        if (x) x.fmt = { ...(x.fmt || {}), bg }; else brutes.push({ l, c, v: null, formule: null, fmt: { bg } });
      }
    }
    const feuille = { nom: ws.name, ...preparer(brutes, avertir) };
    // largeurs de colonnes réglées dans le fichier (seulement celles qui ont du contenu ou une mise en forme)
    const w = {};
    for (let c = 0; c < feuille.nc; c++) { const col = ws.getColumn(c + 1); if (col.width && col.width > 0 && col.width !== 8.43) { const px = pixelsDe(col.width); if (Math.abs(px - 100) > 6) w[c] = px; } }
    if (Object.keys(w).length) feuille.w = w;
    const m = [];
    for (const z of fusions) {
      const r = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(z); if (!r) continue;
      const col = t => [...t].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      m.push([col(r[1]), Number(r[2]) - 1, col(r[3]), Number(r[4]) - 1]);
    }
    const bonnes = nettoyer(m, COLONNES_MAX, LIGNES_MAX);
    if (bonnes.length) feuille.m = bonnes;
    if (bonnes.length < fusions.length) avertir(`${fusions.length - bonnes.length} zone${fusions.length - bonnes.length > 1 ? 's' : ''} de cellules fusionnées dépasse${fusions.length - bonnes.length > 1 ? 'nt' : ''} la taille du tableur : elle${fusions.length - bonnes.length > 1 ? 's ne sont' : ' n’est'} pas reprise${fusions.length - bonnes.length > 1 ? 's' : ''}.`);
    feuilles.push(feuille);
  });
  return feuilles;
}
async function lireOds(buffer, avertir) {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(buffer);
  const entree = zip.file('content.xml'); if (!entree) throw new Error('Fichier LibreOffice illisible (content.xml absent).');
  const xml = new DOMParser().parseFromString(await entree.async('string'), 'application/xml');
  if (xml.querySelector('parsererror')) throw new Error('Fichier LibreOffice illisible.');
  const feuilles = [], NS_T = 'urn:oasis:names:tc:opendocument:xmlns:table:1.0', NS_O = 'urn:oasis:names:tc:opendocument:xmlns:office:1.0', NS_X = 'urn:oasis:names:tc:opendocument:xmlns:text:1.0';
  const att = (el, ns, nom) => el.getAttributeNS(ns, nom);
  [...xml.getElementsByTagNameNS(NS_T, 'table')].forEach(tab => {
    const brutes = []; let l = 0;
    for (const ligne of [...tab.children].filter(e => e.localName === 'table-row' || e.localName === 'table-header-rows' || e.localName === 'table-row-group').flatMap(e => (e.localName === 'table-row' ? [e] : [...e.getElementsByTagNameNS(NS_T, 'table-row')]))) {
      const repL = Math.min(Number(att(ligne, NS_T, 'number-rows-repeated') || 1), LIGNES_MAX + 1); let k = 0; const cellules = [];
      for (const cel of [...ligne.children].filter(e => e.localName === 'table-cell' || e.localName === 'covered-table-cell')) {
        const repC = Math.min(Number(att(cel, NS_T, 'number-columns-repeated') || 1), COLONNES_MAX + 1);
        const type = att(cel, NS_O, 'value-type'); let v = null;
        if (cel.localName === 'table-cell' && type) {
          if (type === 'float' || type === 'percentage' || type === 'currency') v = Number(att(cel, NS_O, 'value'));
          else if (type === 'boolean') v = att(cel, NS_O, 'boolean-value') === 'true';
          else if (type === 'date') { const d = (att(cel, NS_O, 'date-value') || '').slice(0, 10).split('-'); v = d.length === 3 ? `${d[2]}/${d[1]}/${d[0]}` : null; }
          else v = [...cel.getElementsByTagNameNS(NS_X, 'p')].map(p => p.textContent).join('\n');
        }
        const formule = cel.localName === 'table-cell' ? att(cel, NS_T, 'formula') : null;
        if (v !== null || formule) for (let j = 0; j < repC; j++) cellules.push({ c: k + j, v, formule });
        k += repC;
      }
      if (cellules.length) for (let r = 0; r < repL; r++) cellules.forEach(x => brutes.push({ l: l + r, ...x }));
      l += repL;
    }
    feuilles.push({ nom: att(tab, NS_T, 'name') || 'Feuille', ...preparer(brutes, avertir) });
  });
  return feuilles;
}

// fichier : File du navigateur (ou objet { name, arrayBuffer() }). Renvoie { feuilles: [{ nom, c, f, nl, nc, cs, info }], avertissements, format }
export async function lireFichier(fichier) {
  const nom = String(fichier.name || ''), ext = (/\.([^.]+)$/.exec(nom) || [])[1]?.toLowerCase() || '';
  if (fichier.size > TAILLE_FICHIER_MAX) throw new Error(`Ce fichier est trop gros (plus de ${TAILLE_FICHIER_MAX / 1048576} Mo) pour le tableur.`);
  const buffer = await fichier.arrayBuffer(), octets = new Uint8Array(buffer), avertissements = [];
  const avertir = m => { if (!avertissements.includes(m)) avertissements.push(m); };
  const zip = octets[0] === 0x50 && octets[1] === 0x4b, ole = octets[0] === 0xd0 && octets[1] === 0xcf && octets[2] === 0x11;
  if (ole || ext === 'xls') throw new Error('Ce fichier est au très ancien format Excel (.xls). Ouvrez-le dans Excel ou LibreOffice et enregistrez-le en .xlsx, puis importez-le.');
  if (ext === 'gsheet' || ext === 'gdoc') throw new Error('Un raccourci Google (.gsheet) ne contient pas les données. Dans Google Sheets : Fichier › Télécharger › Microsoft Excel (.xlsx), puis importez ce fichier.');
  let feuilles, format;
  if (zip) {
    const JSZip = (await import('jszip')).default, z = await JSZip.loadAsync(buffer);
    if (z.file('xl/workbook.xml')) { format = 'Excel'; feuilles = await lireXlsx(buffer, avertir); }
    else if (z.file('content.xml')) { format = 'LibreOffice'; feuilles = await lireOds(buffer, avertir); avertir('Fichier LibreOffice : valeurs et formules reprises, mais pas la mise en forme.'); }
    else throw new Error('Format de fichier non reconnu : choisissez un fichier Excel (.xlsx), LibreOffice (.ods) ou CSV.');
  } else if (['csv', 'tsv', 'txt', ''].includes(ext) || !zip) {
    format = 'texte'; const { lignes, separateur } = analyserCSV(decoderTexte(octets), ext === 'tsv' ? '\t' : null);
    feuilles = [feuilleTexte('Données', lignes, avertir)];
    if (lignes.length && separateur) format = `texte (séparateur « ${separateur === '\t' ? 'tabulation' : separateur} »)`;
  }
  feuilles = (feuilles || []).filter(x => x.info.lignes > 0);
  if (!feuilles.length) throw new Error('Ce fichier ne contient aucune donnée.');
  verifierFormules(feuilles);
  return { feuilles, avertissements, format };
}
