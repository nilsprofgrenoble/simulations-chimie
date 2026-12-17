// ════════════════════════════════════════════════════════════════════════════
//  TRAITEMENT DE TEXTE : modèle du document et nettoyage (page 325).
//  Un document est une suite de BLOCS (paragraphes) : { ordre: [id…], b: { id: { t, al?, h } } }
//    t  = 'p' (texte), 'h1' 'h2' 'h3' (titres), 'ul' (puce), 'ol' (liste numérotée) ;  al = 'c' centré, 'd' droite, 'j' justifié (absent = gauche) ;
//    h  = contenu du paragraphe en HTML très restreint : <b> <i> <u> <sub> <sup> <br> et <span style="color:#rrggbb;background-color:#rrggbb;font-size:Npt"> (tailles de TAILLES_TEXTE),
//         et les équations <span class="tx-eq" data-eq="CODE"></span> (vides : leur dessin est refait à partir du code contrôlé, texteEquation.js).
//  Pourquoi par blocs : deux élèves qui modifient des paragraphes différents voient leurs modifications fusionnées (grapheurFusion.js, champ par champ).
//  Sécurité : le document d'un camarade ou d'un élève est affiché chez un autre élève ou chez le professeur ; tout contenu est donc RECONSTRUIT
//  à partir d'une liste blanche de balises (jamais injecté tel quel) avant d'être mis à l'écran.
//  La partie DOM (lireDom, rendreDans) est testée dans le navigateur ; la partie sans DOM (compter, texteBrut, versHtml…) par texteDoc.test.mjs.
// ════════════════════════════════════════════════════════════════════════════
import { dessinSur, dessinVersSvg } from './texteDessin.js';
import { estImageDoc, srcAffichable, demanderImages } from './texteImagesDoc.js';
import { fusionsSures, carteFusions } from './texteTableau.js';
import { decoderEq, encoderEq, eqVersHtml, eqVersTexte, remplacerEqHtml, eqEnTexte, CSS_EQ } from './texteEquation.js';
export const TYPES = ['p', 'h1', 'h2', 'h3', 'ul', 'ol'];
export const ALIGNEMENTS = ['c', 'd', 'j'];
export const BLOCS_MAX = 800;
// Figures (bloc t:'fig') : f = { k:'tab', rows:[[texte…]…], ent:bool, leg? } (tableau : venu du tableur ou saisi ici, modifiable par le panneau « Tableau »),
// Toute figure peut avoir fl:'g' ou 'd' (placée à côté du texte, comme l'habillage de Word ; absent : pleine ligne).
//  { k:'img', svg:'<svg…>', leg? } (graphique du grapheur) ou { k:'photo', src:'data:image/jpeg;base64,…', leg? } (image importée, réduite sur l'appareil avant d'être gardée).
// Tout est re-contrôlé (taille, forme) ; une image SVG n'est jamais injectée dans la page : elle n'est affichée que dans un <img> (aucun script ne s'y exécute).
export const SVG_MAX = 200000;
export const PHOTO_MAX = 110000;   // taille maximale (caractères) d'une image importée, après réduction
const RE_PHOTO = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
// Origine d'une figure ajoutée depuis le tableur ou le grapheur (compteRendu.js) : { o: outil, d: document, s: onglet, z: zone, g: graphique, e: empreinte des données }
const ID_SUR = /^[\w:-]{1,60}$/;
function srcSure(x) {
  if (!x || typeof x !== 'object' || !['tableur', 'grapheur'].includes(x.o) || !ID_SUR.test(String(x.d || ''))) return null;
  const s = { o: x.o, d: String(x.d) };
  for (const k of ['s', 'z', 'g', 'e', 't']) if (x[k] != null && ID_SUR.test(String(x[k]))) s[k] = String(x[k]);
  return s;
}
export function figSure(f) {
  const r = figSure0(f);
  if (r && f.src) { const s = srcSure(f.src); if (s) r.src = s; }
  if (r && r.k !== 'saut' && (f.fl === 'g' || f.fl === 'd')) r.fl = f.fl;   // fl : figure placée à gauche ou à droite, le texte (et les autres figures) se placent à côté
  return r;
}
function figSure0(f) {
  if (!f || typeof f !== 'object') return null;
  if (f.k === 'saut') return { k: 'saut', leg: '' };   // saut de page : la suite commence sur une nouvelle page à l'impression
  const leg = typeof f.leg === 'string' ? f.leg.slice(0, 120) : '';
  if (f.k === 'tab' && Array.isArray(f.rows)) {
    const rows0 = f.rows.slice(0, 60).map(r => (Array.isArray(r) ? r : []).slice(0, 12).map(c => String(c ?? '').slice(0, 200)));   // 200 caractères par case (une case fusionnée peut contenir une phrase)
    if (!rows0.length) return null;   // un tableau vide est permis (il se remplit dans la page)
    const nc = Math.max(1, ...rows0.map(r => r.length)), rows = rows0.map(r => (r.length < nc ? [...r, ...Array(nc - r.length).fill('')] : r));
    const mg = fusionsSures(f.mg, rows.length, nc);   // cases fusionnées : [ligne, colonne, nb de lignes, nb de colonnes]
    return { k: 'tab', rows, ent: !!f.ent, leg, ...presentationSure(f, rows.length, nc), ...(mg.length ? { mg } : {}) };
  }
  // lw (facultatif) : largeur de l'image en % de la largeur du texte, réglée en tirant le coin de l'image (absent : taille naturelle, au plus la largeur du texte)
  const lw = Number(f.lw), taille = Number.isFinite(lw) && lw >= LARGEUR_IMAGE_MIN && lw <= 100 ? { lw: Math.round(lw * 10) / 10 } : {};
  if (f.k === 'photo' && typeof f.src === 'string' && ((f.src.length <= PHOTO_MAX && RE_PHOTO.test(f.src)) || estImageDoc(f.src))) return { k: 'photo', src: f.src, leg, ...taille };   // image gardée dans le document, ou rangée à part (img:…)
  if (f.k === 'img' && typeof f.svg === 'string' && /^<svg[\s>]/.test(f.svg) && f.svg.length <= SVG_MAX) return { k: 'img', svg: f.svg, leg, ...taille };
  if (f.k === 'dessin') { const d = dessinSur(f); return d ? { ...d, leg, ...taille } : null; }   // dessin fait dans le compte rendu (texteDessin.js)
  return null;
}
// Présentation d'un tableau (toutes facultatives ; absentes = tableau « automatique », comme avant) :
//  w  = largeur de chaque colonne en % de la largeur du texte (réglée en tirant le bord d'une colonne dans la page) ;
//  fs = taille du texte du tableau en points ; ca = alignement de chaque colonne ('g' gauche, 'c' centre, 'd' droite) ;
//  bo = bordures ('h' : lignes horizontales seulement, 'n' : aucune ; absent : grille) ;
//  mg = cases fusionnées (texteTableau.js) ;
//  st = mise en forme de cases : { 'ligne,colonne': { b, i, u, fg, bg } } (gras, italique, souligné, couleur du texte, couleur de fond).
export const TAILLES_TABLEAU = [8, 9, 10, 11, 12, 14, 16];
export const LARGEUR_COL_MIN = 3;   // % de la largeur du texte
export const LARGEUR_IMAGE_MIN = 10;   // % de la largeur du texte
function presentationSure(f, nl, nc) {
  const r = {};
  if (Array.isArray(f.w) && f.w.length === nc && f.w.every(x => Number.isFinite(Number(x)) && Number(x) >= LARGEUR_COL_MIN - 0.05 && Number(x) <= 100)) r.w = f.w.map(x => Math.round(Number(x) * 10) / 10);
  if (TAILLES_TABLEAU.includes(Number(f.fs))) r.fs = Number(f.fs);
  if (typeof f.ca === 'string' && f.ca.length === nc && /^[gcd]+$/.test(f.ca)) r.ca = f.ca;
  if (f.bo === 'h' || f.bo === 'n') r.bo = f.bo;
  if (f.st && typeof f.st === 'object' && !Array.isArray(f.st)) {
    const st = {};
    for (const [k, v] of Object.entries(f.st).slice(0, 800)) {
      const m = /^(\d{1,2}),(\d{1,2})$/.exec(k);
      if (!m || Number(m[1]) >= nl || Number(m[2]) >= nc || !v || typeof v !== 'object') continue;
      const x = {}, fg = couleurSure(v.fg), bg = couleurSure(v.bg);
      if (v.b) x.b = 1; if (v.i) x.i = 1; if (v.u) x.u = 1; if (fg) x.fg = fg; if (bg && bg !== '#ffffff') x.bg = bg;
      if (Object.keys(x).length) st[`${Number(m[1])},${Number(m[2])}`] = x;
    }
    if (Object.keys(st).length) r.st = st;
  }
  return r;
}
const ALIGN_CSS = { g: 'left', c: 'center', d: 'right' };
// style (CSS) d'une case du tableau : alignement de sa colonne, puis sa mise en forme propre
export function styleCaseTableau(f, i, j) {
  const s = [], x = (f.st && f.st[`${i},${j}`]) || {};
  if (f.ca) s.push(`text-align:${ALIGN_CSS[f.ca[j]] || 'right'}`);
  if (x.b) s.push('font-weight:700'); else if (f.ent && i === 0 && f.bo) s.push('font-weight:700');
  if (x.i) s.push('font-style:italic');
  if (x.u) s.push('text-decoration:underline');
  if (x.fg) s.push(`color:${x.fg}`);
  if (x.bg) s.push(`background:${x.bg}`);
  return s.join(';');
}
// largeurs effectives (en %) : ramenées à 100 % au plus
export function largeursTableau(f) {
  if (!f.w) return null;
  const somme = f.w.reduce((a, b) => a + b, 0), k = somme > 100 ? 100 / somme : 1;
  return { total: Math.round(somme * k * 10) / 10, cols: f.w.map(x => Math.round(x * k * 100) / 100) };
}
// Un graphique du tableur n'a qu'un viewBox (pas de width/height) : dans une image, il n'a alors pas de taille propre et s'affichait
// vide (largeur 0) dans le compte rendu. On lui donne la taille de son viewBox (l'image reste réductible par max-width).
export function avecTaille(svg) {
  const m = /^<svg\b([^>]*)>/.exec(String(svg || ''));
  if (!m || /\swidth\s*=/.test(m[1])) return svg;
  const vb = /viewBox\s*=\s*"\s*[-\d.eE]+[\s,]+[-\d.eE]+[\s,]+([\d.eE]+)[\s,]+([\d.eE]+)\s*"/.exec(m[1]);
  return vb ? svg.replace(/^<svg\b/, `<svg width="${vb[1]}" height="${vb[2]}"`) : svg;
}
export const urlSvg = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avecTaille(svg));
function construireFig(doc, el, f) {
  if (f.fl) el.classList.add('tx-fl', 'tx-fl-' + f.fl);
  if (f.k === 'saut') {
    el.classList.add('tx-saut');
    const t = doc.createElement('span'); t.className = 'tx-saut-txt'; t.textContent = 'Saut de page : la suite commence sur une nouvelle page'; el.appendChild(t);
    const x = doc.createElement('button'); x.type = 'button'; x.className = 'tx-fig-sup'; x.setAttribute('aria-label', 'Supprimer ce saut de page'); x.title = 'Supprimer ce saut de page'; x.textContent = '✕'; el.appendChild(x);
    return;
  }
  if (f.k === 'img' || f.k === 'photo' || f.k === 'dessin') {   // image dans un cadre, avec une poignée au coin pour la redimensionner
    const cad = doc.createElement('span'); cad.className = 'tx-img-cadre';
    const i = doc.createElement('img'); i.src = f.k === 'img' ? urlSvg(f.svg) : f.k === 'dessin' ? urlSvg(dessinVersSvg(f)) : srcAffichable(f.src);
    if (f.k === 'photo' && estImageDoc(f.src)) i.setAttribute('data-img-doc', f.src);   // image rangée à part : son lien est demandé au serveur si besoin
    i.alt = f.leg || ({ img: 'Graphique', photo: 'Image', dessin: 'Dessin' })[f.k]; i.className = 'tx-img' + (f.k === 'dessin' ? ' tx-dessin' : ''); i.draggable = false;
    if (f.k === 'dessin' && !f.lw) i.style.width = Math.min(100, Math.round(f.w / 6.5)) + 'cqi';   // taille par défaut : 650 unités du dessin = toute la largeur du texte
    if (f.lw) i.style.width = f.lw + 'cqi';
    const p = doc.createElement('span'); p.className = 'tx-img-poignee'; p.title = 'Tirer pour agrandir ou réduire l’image (double-clic : taille d’origine)'; p.setAttribute('aria-hidden', 'true');
    cad.appendChild(i); cad.appendChild(p); el.appendChild(cad);
  }
  else {
    const t = doc.createElement('table'); t.className = 'tx-tab' + (f.bo ? ' tx-tab-' + f.bo : '');
    if (f.fs) t.style.fontSize = f.fs + 'pt';
    const lg = largeursTableau(f);
    if (lg) {   // largeurs en unités du conteneur (cqi : % de la largeur du texte de la page)
      t.style.tableLayout = 'fixed'; t.style.width = lg.total + 'cqi';
      const cg = doc.createElement('colgroup'); lg.cols.forEach(x => { const c = doc.createElement('col'); c.style.width = x + 'cqi'; cg.appendChild(c); }); t.appendChild(cg);
    }
    const tb = doc.createElement('tbody');
    const fu = carteFusions(f.mg);   // data-c : colonne de la case (sert à tirer le bord d'une colonne quand des cases sont fusionnées)
    f.rows.forEach((r, k) => { const tr = doc.createElement('tr'); r.forEach((c, j) => {
      if (fu.cache.has(`${k},${j}`)) return;
      const td = doc.createElement(f.ent && k === 0 ? 'th' : 'td'); td.textContent = c; td.setAttribute('data-c', j);
      const sp = fu.debut[`${k},${j}`]; if (sp) { if (sp[0] > 1) td.rowSpan = sp[0]; if (sp[1] > 1) td.colSpan = sp[1]; }
      const st = styleCaseTableau(f, k, j); if (st) td.setAttribute('style', st); tr.appendChild(td); }); tb.appendChild(tr); });
    t.appendChild(tb);
    el.appendChild(t);
  }
  if (f.leg) { const l = doc.createElement('div'); l.className = 'tx-leg'; l.textContent = f.leg; el.appendChild(l); }
  if (f.k === 'dessin') { const m = doc.createElement('button'); m.type = 'button'; m.className = 'tx-fig-mod'; m.setAttribute('aria-label', 'Modifier ce dessin'); m.title = 'Modifier ce dessin (ou double-clic sur le dessin)'; m.textContent = '✎'; el.appendChild(m); }
  if (f.src && f.src.d && f.src.o === 'tableur') {   // figure venue du tableur : lien vers son document d'origine (le grapheur a été retiré)
    const o = doc.createElement('button'); o.type = 'button'; o.className = 'tx-fig-src'; o.setAttribute('data-src-doc', f.src.d); o.setAttribute('data-src-outil', f.src.o);
    o.textContent = 'Ouvrir le tableur d’origine'; el.appendChild(o);
  }
  const c = doc.createElement('button'); c.type = 'button'; c.className = 'tx-fig-cote' + (f.fl ? ' tx-on' : '');
  const libCote = f.fl === 'g' ? '◨ Mettre à droite' : f.fl === 'd' ? '▭ Pleine ligne' : '◧ Texte à côté';   // le bouton dit ce qu'il va faire
  c.setAttribute('aria-label', libCote.slice(2)); c.textContent = libCote;
  c.title = f.fl === 'g' ? 'Figure à gauche du texte : cliquer pour la mettre à droite' : f.fl === 'd' ? 'Figure à droite du texte : cliquer pour la remettre sur toute la ligne' : 'Mettre la figure à gauche et écrire à côté d’elle (cliquer encore : à droite, puis pleine ligne). Deux figures côte à côte : placez-les toutes les deux à gauche.';
  el.appendChild(c);
  const x = doc.createElement('button'); x.type = 'button'; x.className = 'tx-fig-sup'; x.setAttribute('aria-label', 'Supprimer cette figure'); x.title = 'Supprimer cette figure'; x.textContent = '✕'; el.appendChild(x);
}
const BALISES_BLOC = new Set(['DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'LI', 'BLOCKQUOTE', 'PRE']);
const SEL_BLOC = 'div,p,h1,h2,h3,h4,li,blockquote,pre,ul,ol';

let compteur = 0;
export const nouvelId = () => 'b' + Date.now().toString(36) + (compteur++).toString(36) + Math.floor(Math.random() * 1296).toString(36);
export const videDoc = () => { const id = nouvelId(); return { ordre: [id], b: { [id]: { t: 'p', h: '' } } }; };
export function depuisBlocs(liste) {
  const ordre = [], b = {};
  liste.forEach(([t, h, al]) => { const id = nouvelId(); ordre.push(id); b[id] = al ? { t, al, h } : { t, h }; });
  return { ordre, b };
}
export const docValide = e => !!e && Array.isArray(e.ordre) && e.b && typeof e.b === 'object' && e.ordre.length > 0;
export const estVide = e => !docValide(e) || e.ordre.every(id => e.b[id]?.t !== 'fig' && !(e.b[id]?.h || '').replace(/<br\s*\/?>/g, '').trim());

// ── Couleurs acceptées (texte et surlignage) ─────────────────────────────────
function couleurSure(v) {
  if (!v) return '';
  v = String(v).trim().toLowerCase();
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(v);
  if (m) return m[1].length === 3 ? '#' + m[1].split('').map(c => c + c).join('') : v;
  m = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/.exec(v);
  if (m) {
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return '';   // transparent
    return '#' + [m[1], m[2], m[3]].map(n => Math.min(255, Number(n)).toString(16).padStart(2, '0')).join('');
  }
  return '';
}
// Tailles de texte proposées (en points ; le texte normal fait 12 pt) ; une autre taille, collée ou venue d'ailleurs, n'est pas gardée
export const TAILLES_TEXTE = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28];
function taillePt(v) { const m = /^\s*(\d{1,2}(?:\.\d+)?)pt\s*$/.exec(v || ''); const n = m ? Math.round(Number(m[1])) : 0; return TAILLES_TEXTE.includes(n) ? n : 0; }
const cssMot = (style, nom) => { const m = new RegExp('(?:^|;)\\s*' + nom + '\\s*:\\s*([^;]+)', 'i').exec(style || ''); return m ? m[1] : ''; };

// ── Nettoyage d'un contenu en ligne : copie dans « dst » (liste blanche) ─────
// Mise en forme portée par UN élément : sa balise (b, i, u, sub, sup) ET son style CSS. Chrome et Safari posent souvent le style sur la balise
// elle-même (<sub style="font-weight:bold">, <b style="color:red">) quand on combine plusieurs mises en forme : lire seulement la balise (ou seulement
// le style d'un <span>) faisait perdre la mise en forme à l'enregistrement, alors qu'elle restait visible à l'écran jusqu'au rechargement.
// Un style explicite l'emporte sur la balise (<b style="font-weight:normal"> n'est pas en gras).
function formatsDe(n) {
  const tag = n.tagName, st = tag === 'FONT' ? '' : n.getAttribute('style') || '';
  const poids = cssMot(st, 'font-weight').trim(), pente = cssMot(st, 'font-style').trim(), deco = (cssMot(st, 'text-decoration') + ' ' + cssMot(st, 'text-decoration-line')).trim();   // Chrome écrit « text-decoration-line » (et non « text-decoration »)
  const va = cssMot(st, 'vertical-align').trim();   // indice / exposant collés ou produits par le navigateur
  return {
    fg: couleurSure(tag === 'FONT' ? n.getAttribute('color') : cssMot(st, 'color')),
    bg: couleurSure(cssMot(st, 'background-color') || cssMot(st, 'background')),
    pt: taillePt(cssMot(st, 'font-size')),
    sub: va === 'sub' || (tag === 'SUB' && va !== 'baseline'), sup: va === 'super' || (tag === 'SUP' && va !== 'baseline'),
    gras: /^(normal|bold|[1-9]00)$/.test(poids) ? /^(bold|[6-9]00)$/.test(poids) : tag === 'B' || tag === 'STRONG',
    ital: /^(normal|italic|oblique)$/.test(pente) ? pente === 'italic' : tag === 'I' || tag === 'EM',
    sou: deco ? /underline/.test(deco) : tag === 'U',
  };
}
const TAGS_FORMAT = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'SUB', 'SUP', 'FONT', 'SPAN']);
function copierEnLigne(src, dst, doc) {
  src.childNodes.forEach(n => {
    if (n.nodeType === 3) { dst.appendChild(doc.createTextNode([...n.data].filter(c => { const k = c.charCodeAt(0); return k > 31 || k === 9 || k === 10 || k === 13; }).join(''))); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE' || tag === 'NOSCRIPT' || tag === 'IFRAME' || tag === 'OBJECT') return;   // contenu jamais gardé
    if (tag === 'BR') { dst.appendChild(doc.createElement('br')); return; }
    if (tag === 'SPAN' && n.hasAttribute('data-eq')) {   // équation : seul son code (contrôlé) est gardé, jamais son contenu
      const t = decoderEq(n.getAttribute('data-eq'));
      if (t) { const e = doc.createElement('span'); e.className = 'tx-eq'; e.setAttribute('data-eq', encoderEq(t)); dst.appendChild(e); }
      return;
    }
    if (TAGS_FORMAT.has(tag)) {
      const { fg, bg, pt, sub, sup, gras, ital, sou } = formatsDe(n);
      let tete = null, queue = null;
      const empiler = el => { if (!tete) { tete = queue = el; } else { queue.appendChild(el); queue = el; } };
      if (fg || bg || pt) { const s = doc.createElement('span'); s.setAttribute('style', (fg ? `color:${fg};` : '') + (bg ? `background-color:${bg};` : '') + (pt ? `font-size:${pt}pt;` : '')); empiler(s); }
      if (sub && !sup) empiler(doc.createElement('sub')); else if (sup) empiler(doc.createElement('sup'));
      if (gras) empiler(doc.createElement('b'));
      if (ital) empiler(doc.createElement('i'));
      if (sou) empiler(doc.createElement('u'));
      if (tete) { copierEnLigne(n, queue, doc); dst.appendChild(tete); } else copierEnLigne(n, dst, doc);
      return;
    }
    copierEnLigne(n, dst, doc);   // balise inconnue : on garde seulement son texte
  });
}
// html (texte stocké ou collé) → html propre. « template » est inerte : aucun script, aucune image n'est chargé.
export function nettoyerHtml(h) {
  const doc = document, t = doc.createElement('template');
  t.innerHTML = String(h || '');
  const sortie = doc.createElement('div');
  copierEnLigne(t.content, sortie, doc);
  return suiteSansBrFinal(sortie);
}
function suiteSansBrFinal(div) {
  while (div.lastChild && div.lastChild.nodeName === 'BR') div.removeChild(div.lastChild);
  return div.innerHTML;
}

// Dessine les équations d'un morceau de page (rangées vides dans le document) : contenu non modifiable au clavier, refait à partir du code contrôlé.
// Un clic sur l'équation la rouvre dans l'éditeur d'équations (Texte.jsx).
export function remplirEquations(racine) {
  racine.querySelectorAll('span[data-eq]').forEach(x => {
    if (x.parentElement && x.parentElement.closest('span[data-eq]')) return;
    const code = x.getAttribute('data-eq'), t = decoderEq(code);
    if (!t) { x.remove(); return; }
    if (x.getAttribute('contenteditable') !== 'false') x.setAttribute('contenteditable', 'false');
    // dessin déjà fait et intact ? (« Effacer la mise en forme » ou le gras du navigateur peuvent l'abîmer : il est alors refait)
    if (x.getAttribute('data-rendu') === code && x.firstChild && x.innerHTML === x.eqRendu) return;
    x.className = 'tx-eq'; x.setAttribute('data-rendu', code); x.removeAttribute('style');
    x.setAttribute('role', 'img'); x.setAttribute('aria-label', 'Équation : ' + eqVersTexte(t)); x.title = 'Cliquer pour modifier l’équation';
    x.innerHTML = eqVersHtml(t);   // construit à partir des jetons contrôlés, tous les caractères échappés
    x.eqRendu = x.innerHTML;
  });
}

// ── DOM → document ───────────────────────────────────────────────────────────
// Parcourt le contenu éditable, reconstruit les blocs (identifiants uniques, types valides, contenu nettoyé). Corrige sur place les identifiants
// en double (Entrée recopie les attributs du paragraphe) pour ne pas changer d'identifiant à chaque frappe.
export function lireDom(racine, prec = null) {
  const doc = racine.ownerDocument, vus = new Set(), blocs = [];
  let cour = null;
  const fermer = () => { cour = null; };
  const ouvrir = (el, typeDefaut) => {
    let id = el && el.getAttribute && el.getAttribute('data-id'), t = el && el.getAttribute && el.getAttribute('data-t'), al = (el && el.getAttribute && el.getAttribute('data-al')) || '';
    const tag = el ? el.tagName : '';
    const double = !id || vus.has(id);
    if (!TYPES.includes(t)) t = tag === 'H1' ? 'h1' : tag === 'H2' ? 'h2' : (tag === 'H3' || tag === 'H4') ? 'h3' : typeDefaut || 'p';
    if (double) { if (/^h[123]$/.test(t)) t = 'p'; id = nouvelId(); }
    if (!ALIGNEMENTS.includes(al)) al = '';
    vus.add(id);
    cour = { id, t, al, el, v: !double && !!el && el.getAttribute && el.getAttribute('data-v') === '1', frag: doc.createElement('div') };
    blocs.push(cour);
  };
  const visiter = (n, typeListe) => {
    if (n.nodeType === 3) { if (!cour) ouvrir(null); cour.frag.appendChild(doc.createTextNode(n.data)); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (tag === 'DIV' && n.getAttribute('data-t') === 'fig') {   // figure : on reprend celle du document (elle ne se modifie pas dans le texte)
      fermer(); const id = n.getAttribute('data-id'), p = prec && prec.b && prec.b[id];
      if (p && p.t === 'fig' && !vus.has(id)) { vus.add(id); blocs.push({ id, fig: p.f, v: n.getAttribute('data-v') === '1' }); }
      return;
    }
    if (tag === 'UL' || tag === 'OL') { fermer(); n.childNodes.forEach(c => visiter(c, tag === 'UL' ? 'ul' : 'ol')); fermer(); return; }
    if (BALISES_BLOC.has(tag)) {
      fermer();
      if (n.querySelector(SEL_BLOC)) { n.childNodes.forEach(c => visiter(c, typeListe)); fermer(); return; }   // bloc qui contient d'autres blocs : on ne garde que les enfants
      ouvrir(n, tag === 'LI' ? (typeListe || 'ul') : null);
      copierEnLigne(n, cour.frag, doc);
      fermer(); return;
    }
    if (n.querySelector && n.querySelector(SEL_BLOC)) { n.childNodes.forEach(c => visiter(c, typeListe)); return; }
    if (!cour) ouvrir(null);
    const tmp = doc.createElement('div'); tmp.appendChild(n.cloneNode(true)); copierEnLigne(tmp, cour.frag, doc);
  };
  racine.childNodes.forEach(c => visiter(c, null));
  if (!blocs.length) { ouvrir(null); }
  const ordre = [], b = {};
  blocs.slice(0, BLOCS_MAX).forEach(x => {
    if (x.fig) { ordre.push(x.id); b[x.id] = x.v ? { t: 'fig', f: x.fig, v: 1 } : { t: 'fig', f: x.fig }; return; }
    const h = suiteSansBrFinal(x.frag);
    ordre.push(x.id); b[x.id] = x.al ? { t: x.t, al: x.al, h } : { t: x.t, h };
    if (x.v) b[x.id].v = 1;
    if (x.el && x.el.parentNode === racine && x.el.tagName === 'DIV') {   // correction sur place (identifiant, type)
      if (x.el.getAttribute('data-id') !== x.id) x.el.setAttribute('data-id', x.id);
      if (x.el.getAttribute('data-t') !== x.t) x.el.setAttribute('data-t', x.t);
    }
  });
  return { ordre, b };
}
// Le contenu éditable correspond-il exactement à la structure du document ? (un bloc = un DIV de premier niveau)
export function domConforme(racine, etat) {
  const f = racine.children;
  if (f.length !== etat.ordre.length || racine.childNodes.length !== f.length) return false;
  return etat.ordre.every((id, i) => f[i].tagName === 'DIV' && f[i].getAttribute('data-id') === id && f[i].getAttribute('data-t') === etat.b[id].t && (f[i].getAttribute('data-al') || '') === (etat.b[id].al || ''));
}

// ── document → DOM ───────────────────────────────────────────────────────────
// verrou : vue élève d'un modèle de compte rendu, les parties imposées (v: 1) ne sont pas modifiables
export function rendreDans(racine, etat, verrou = false) {
  const doc = racine.ownerDocument, frag = doc.createDocumentFragment();
  etat.ordre.forEach(id => {
    const bl = etat.b[id] || { t: 'p', h: '' }, el = doc.createElement('div'), fig = bl.t === 'fig' ? figSure(bl.f) : null;
    if (fig) { el.className = 'tx-b tx-fig'; el.setAttribute('data-id', id); el.setAttribute('data-t', 'fig'); el.setAttribute('contenteditable', 'false'); if (bl.v) el.setAttribute('data-v', '1'); construireFig(doc, el, fig); frag.appendChild(el); return; }
    el.className = 'tx-b'; el.setAttribute('data-id', id); el.setAttribute('data-t', TYPES.includes(bl.t) ? bl.t : 'p');
    if (ALIGNEMENTS.includes(bl.al)) el.setAttribute('data-al', bl.al);
    if (bl.v) { el.setAttribute('data-v', '1'); if (verrou) el.setAttribute('contenteditable', 'false'); }
    const t = doc.createElement('template'); t.innerHTML = nettoyerHtml(bl.h);
    el.appendChild(t.content);
    remplirEquations(el);
    if (!el.firstChild) el.appendChild(doc.createElement('br'));
    frag.appendChild(el);
  });
  racine.replaceChildren(frag);
  demanderImages(racine);   // images rangées à part dont le lien n'est pas encore connu
}
// Nettoie un document venu du serveur (jamais confiance) : types, alignements, contenu, nombre de blocs.
export function assainirDoc(e) {
  if (!docValide(e)) return videDoc();
  const ordre = [], b = {};
  e.ordre.slice(0, BLOCS_MAX).forEach(id => {
    if (typeof id !== 'string' || b[id] || !e.b[id] || typeof e.b[id] !== 'object') return;
    const x = e.b[id];
    if (x.t === 'fig') { const f = figSure(x.f); if (f) { ordre.push(id); b[id] = x.v ? { t: 'fig', f, v: 1 } : { t: 'fig', f }; } return; }
    const t = TYPES.includes(x.t) ? x.t : 'p', al = ALIGNEMENTS.includes(x.al) ? x.al : '';
    const h = typeof x.h === 'string' ? nettoyerHtml(x.h) : '';
    ordre.push(id); b[id] = al ? { t, al, h } : { t, h };
    if (x.v) b[id].v = 1;
  });
  return ordre.length ? { ordre, b } : videDoc();
}

// ── Position du curseur (pour ne pas le perdre quand un camarade modifie le document) ──
function decalage(racine, bloc, noeud, off) {
  const r = racine.ownerDocument.createRange(); r.selectNodeContents(bloc); r.setEnd(noeud, off); return r.toString().length;
}
export function lireSelection(racine) {
  const s = racine.ownerDocument.defaultView.getSelection();
  if (!s || !s.rangeCount || !racine.contains(s.anchorNode) || !racine.contains(s.focusNode)) return null;
  const pt = (n, off) => { let e = n.nodeType === 1 ? n : n.parentNode; while (e && e.parentNode !== racine) e = e.parentNode; return e && e.getAttribute ? { id: e.getAttribute('data-id'), off: decalage(racine, e, n, off) } : null; };
  const a = pt(s.anchorNode, s.anchorOffset), f = pt(s.focusNode, s.focusOffset);
  return a && f ? { a, f } : null;
}
export function poserSelection(racine, pos) {
  if (!pos) return;
  const doc = racine.ownerDocument, s = doc.defaultView.getSelection();
  const cherche = p => {
    const el = [...racine.children].find(c => c.getAttribute('data-id') === p.id) || racine.lastElementChild;
    if (!el || el.getAttribute('data-t') === 'fig') return null;
    const w = doc.createTreeWalker(el, 4); let reste = p.off, n;
    while ((n = w.nextNode())) { if (reste <= n.data.length) return [n, reste]; reste -= n.data.length; }
    return [el, el.childNodes.length && el.lastChild.nodeName === 'BR' ? el.childNodes.length - 1 : el.childNodes.length];
  };
  const a = cherche(pos.a), f = cherche(pos.f);
  if (a && f) { try { s.setBaseAndExtent(a[0], a[1], f[0], f[1]); } catch { /* sélection impossible : on laisse */ } }
}

// ── Sans DOM : statistiques et exports ───────────────────────────────────────
const entites = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': ' ', '&quot;': '"', '&#39;': "'" };
export const enTexteBrut = h => eqEnTexte(h).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|nbsp|quot|#39);/g, m => entites[m]);
export function texteBrut(e) {
  if (!docValide(e)) return '';
  let n = 0;
  return e.ordre.map(id => {
    const bl = e.b[id] || {};
    if (bl.t === 'fig') { const f = figSure(bl.f); return !f ? '' : f.k === 'img' ? '[Graphique]' : f.k === 'photo' ? '[Image]' : f.k === 'dessin' ? '[Dessin]' : f.k === 'saut' ? '' : f.rows.map(r => r.map(c => c.replace(/\n/g, ' ')).join('\t')).join('\n'); }
    const t = enTexteBrut(bl.h);
    n = bl.t === 'ol' ? n + 1 : 0;
    return bl.t === 'ul' ? '• ' + t : bl.t === 'ol' ? n + '. ' + t : t;
  }).join('\n');
}
export function compter(e) {
  const t = docValide(e) ? e.ordre.map(id => enTexteBrut(e.b[id]?.h)).join('\n') : '';
  const mots = (t.match(/[^\s]+/g) || []).length;
  return { mots, caracteres: t.replace(/\n/g, '').length };
}
const STYLE_IMPR = 'body{font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.45;max-width:17cm;margin:1.5cm auto;color:#111}h1{font-size:20pt;margin:.6em 0 .3em}h2{font-size:16pt;margin:.6em 0 .3em}h3{font-size:13pt;margin:.6em 0 .3em}p{margin:.2em 0}ul,ol{margin:.2em 0;padding-left:1.6em;display:flow-root}h1,h2,h3{break-after:avoid}.fig-bloc,table.fig,img{break-inside:avoid}';
// Nombre de blocs côte à côte pour un long tableau imprimé (jusqu'à 18 lignes : un seul bloc)
export const blocsTableau = n => (n <= 18 ? 1 : n <= 36 ? 2 : n <= 80 ? 3 : 4);
// ids : chaque bloc porte son identifiant (data-id) : sert à repérer où tombent les fins de page (texteMiseEnPage.js)
// word : export Word (.doc) : les équations y sont écrites en ligne, (a+b)/c, avec exposants et indices (Word n'affiche pas les fractions empilées du site)
export function versHtml(e, titre = 'Document', { decouper = false, ids = false, word = false } = {}) {
  if (!docValide(e)) return '';
  const di = id => (ids ? ` data-id="${String(id).replace(/[^\w-]/g, '')}"` : '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const al = { c: 'center', d: 'right', j: 'justify' };
  let corps = '', liste = null, flotte = false;   // flotte : une figure à côté du texte est ouverte (les figures pleine ligne et les sauts la « libèrent »)
  const fermerListe = () => { if (liste) { corps += `</${liste}>`; liste = null; } };
  e.ordre.forEach(id => {
    if (e.b[id] && e.b[id].t === 'fig') {
      const f = figSure(e.b[id].f); fermerListe(); if (!f) return;
      if (flotte && !f.fl) { corps += '<div style="clear:both"></div>'; flotte = false; }
      if (f.k === 'saut') { corps += `<div class="saut-page" style="break-before:page;page-break-before:always"${di(id)}></div>`; return; }
      if (f.fl) {   // à côté du texte : le cadre flotte ; la largeur (image ou tableau) est portée par le cadre, l'image la remplit
        const lg0 = f.k === 'tab' ? largeursTableau(f) : null, wf = f.k === 'tab' ? (lg0 ? lg0.total : 0) : (f.lw || (f.k === 'dessin' ? Math.min(100, Math.round(f.w / 6.5)) : 0));
        corps += `<div class="fig-bloc fig-${f.fl}" style="float:${f.fl === 'g' ? 'left' : 'right'};${wf ? `width:${Math.min(85, wf)}%;` : ''}max-width:85%;margin:${f.fl === 'g' ? '0 4mm 2mm 0' : '0 0 2mm 4mm'}"${di(id)}>`; flotte = true;
      }
      else if (ids) corps += `<div class="fig-bloc"${di(id)}>`;
      const leg = f.leg ? `<p style="text-align:center;font-size:10pt"><i>${esc(f.leg)}</i></p>` : '';
      const lw = f.fl ? 'width:100%;' : f.lw ? `width:${f.lw}%;` : '';
      if (f.k === 'img') corps += `<p style="text-align:center"><img src="${urlSvg(f.svg)}" alt="Graphique" style="${lw}max-width:100%"></p>${leg}`;
      else if (f.k === 'photo') corps += `<p style="text-align:center"><img src="${srcAffichable(f.src)}"${estImageDoc(f.src) ? ` data-img-doc="${f.src}"` : ''} alt="Image" style="${lw}max-width:100%"></p>${leg}`;
      else if (f.k === 'dessin') corps += `<p style="text-align:center"><img src="${urlSvg(dessinVersSvg(f))}" alt="Dessin" style="${lw || `width:${Math.min(100, Math.round(f.w / 6.5))}%;`}max-width:100%"></p>${leg}`;
      else {
        // rows : [[indice de ligne d'origine, cellules]…] (l'indice sert à retrouver la mise en forme des cases)
        const table = (rows, avecLargeurs) => {
          const lg = avecLargeurs ? largeursTableau(f) : null, cl = 'fig' + (f.bo ? ' fig-' + f.bo : '');
          const kf = f.fl && lg ? 100 / lg.total : 1;   // dans un cadre à côté du texte, le tableau remplit le cadre (qui porte déjà sa largeur)
          const stT = [lg ? `width:${f.fl ? 100 : lg.total}%;table-layout:fixed` : '', f.fs ? `font-size:${f.fs}pt` : ''].filter(Boolean).join(';');
          const cg = lg ? `<colgroup>${lg.cols.map(x => `<col style="width:${Math.round(x * kf * 100) / 100}%">`).join('')}</colgroup>` : '';
          return `<table class="${cl}"${stT ? ` style="${stT}"` : ''}>${cg}${rows.map(([k, r]) => `<tr>${r.map((c, j) => { if (fu.cache.has(`${k},${j}`)) return ''; const b = f.ent && k === 0 ? 'th' : 'td', st = styleCaseTableau(f, k, j), sp = fu.debut[`${k},${j}`], span = sp ? `${sp[0] > 1 ? ` rowspan="${sp[0]}"` : ''}${sp[1] > 1 ? ` colspan="${sp[1]}"` : ''}` : ''; return `<${b}${span}${st ? ` style="${st}"` : ''}>${esc(c).replace(/\n/g, '<br>')}</${b}>`; }).join('')}</tr>`).join('')}</table>`;
        };
        const tous = f.rows.map((r, k) => [k, r]), fu = carteFusions(f.mg);
        const lignes = f.ent ? tous.slice(1) : tous, enteteTab = f.ent ? tous[0] : null, n = decouper && !f.fl && !f.mg ? blocsTableau(lignes.length) : 1;   // un tableau à cases fusionnées n'est jamais coupé en blocs
        if (n <= 1) corps += `${table(tous, true)}${leg}`;
        else {   // long tableau : plusieurs blocs de colonnes côte à côte, l'en-tête est répété (la page n'est pas remplie par une seule colonne de chiffres)
          const taille = Math.ceil(lignes.length / n), parts = [];
          for (let i = 0; i < lignes.length; i += taille) { parts.push(table((enteteTab ? [enteteTab] : []).concat(lignes.slice(i, i + taille)), false)); }
          corps += `<div class="cr-blocs">${parts.join('')}</div>${leg}`;
        }
      }
      if (ids || f.fl) corps += '</div>';
      return;
    }
    const bl = e.b[id] || { t: 'p', h: '' }, st = bl.al ? ` style="text-align:${al[bl.al]}"` : '', h = remplacerEqHtml(bl.h, word) || '<br>';
    if (bl.t === 'ul' || bl.t === 'ol') { if (liste !== bl.t) { fermerListe(); corps += `<${bl.t}>`; liste = bl.t; } corps += `<li${st}${di(id)}>${h}</li>`; return; }
    fermerListe();
    const tag = /^h[123]$/.test(bl.t) ? bl.t : 'p';
    corps += `<${tag}${st}${di(id)}>${h}</${tag}>`;
  });
  fermerListe();
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(titre)}</title><style>${STYLE_IMPR}${CSS_EQ}table.fig{border-collapse:collapse;margin:8px auto}table.fig td,table.fig th{height:1.5em;min-width:2.5em;border:1px solid #444;padding:3px 9px;text-align:right;overflow-wrap:anywhere}table.fig th{background:#eee}table.fig-h td,table.fig-h th,table.fig-n td,table.fig-n th{border:0;background:none}table.fig-h{border-top:1.5px solid #111;border-bottom:1.5px solid #111}table.fig-h tr+tr td{border-top:1px solid #bbb}table.fig-h th,table.fig-n th{border-bottom:1px solid #111}</style></head><body>${corps}</body></html>`;
}

// ── Parties imposées d'un modèle de compte rendu (v: 1) ─────────────────────
// Côté élève, une modification ne peut ni changer, ni supprimer, ni créer une partie imposée : on remet celles de l'ancien document
// (contenu et place : juste après le bloc qui les précédait), et on retire le drapeau des blocs qui ne l'avaient pas.
export function garderImposes(av, ap) {
  if (!av || !ap || !Array.isArray(av.ordre) || !Array.isArray(ap.ordre) || !av.b || !ap.b) return ap;
  const imposes = av.ordre.filter(id => av.b[id] && av.b[id].v);
  const b = { ...ap.b };
  let change = false;
  for (const id of Object.keys(b)) if (b[id] && b[id].v && !(av.b[id] && av.b[id].v)) { const { v, ...reste } = b[id]; void v; b[id] = reste; change = true; }
  if (!imposes.length) return change ? { ...ap, b } : ap;
  const ordre = [...ap.ordre];
  imposes.forEach(id => {
    if (JSON.stringify(b[id]) !== JSON.stringify(av.b[id])) { b[id] = av.b[id]; change = true; }
    if (ordre.includes(id)) return;
    change = true;
    const i = av.ordre.indexOf(id);
    let k = -1;
    for (let j = i - 1; j >= 0; j--) { const q = ordre.indexOf(av.ordre[j]); if (q >= 0) { k = q; break; } }
    ordre.splice(k + 1, 0, id);
  });
  return change ? { ...ap, ordre, b } : ap;
}
// Vue élève : une ligne libre (paragraphe vide) avant chaque titre imposé qui suit une partie imposée, et à la fin,
// pour que l'élève puisse toujours écrire sous une consigne.
export function ajouterZonesLibres(e) {
  if (!e || !Array.isArray(e.ordre) || !e.ordre.some(id => e.b[id] && e.b[id].v)) return e;
  const ordre = [], b = { ...e.b }, libre = () => { const id = nouvelId(); b[id] = { t: 'p', h: '' }; ordre.push(id); };
  e.ordre.forEach((id, i) => {
    const x = e.b[id], prec = i > 0 && e.b[e.ordre[i - 1]];
    if (x && x.v && /^h[123]$/.test(x.t) && prec && prec.v) libre();
    ordre.push(id);
  });
  const dernier = e.b[e.ordre[e.ordre.length - 1]];
  if (dernier && dernier.v) libre();
  return ordre.length === e.ordre.length ? e : { ...e, ordre, b };
}
