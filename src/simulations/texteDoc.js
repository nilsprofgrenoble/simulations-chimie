// ════════════════════════════════════════════════════════════════════════════
//  TRAITEMENT DE TEXTE : modèle du document et nettoyage (page 325).
//  Un document est une suite de BLOCS (paragraphes) : { ordre: [id…], b: { id: { t, al?, h } } }
//    t  = 'p' (texte), 'h1' 'h2' 'h3' (titres), 'ul' (puce), 'ol' (liste numérotée) ;  al = 'c' centré, 'd' droite, 'j' justifié (absent = gauche) ;
//    h  = contenu du paragraphe en HTML très restreint : <b> <i> <u> <sub> <sup> <br> et <span style="color:#rrggbb;background-color:#rrggbb">.
//  Pourquoi par blocs : deux élèves qui modifient des paragraphes différents voient leurs modifications fusionnées (grapheurFusion.js, champ par champ).
//  Sécurité : le document d'un camarade ou d'un élève est affiché chez un autre élève ou chez le professeur ; tout contenu est donc RECONSTRUIT
//  à partir d'une liste blanche de balises (jamais injecté tel quel) avant d'être mis à l'écran.
//  La partie DOM (lireDom, rendreDans) est testée dans le navigateur ; la partie sans DOM (compter, texteBrut, versHtml…) par texteDoc.test.mjs.
// ════════════════════════════════════════════════════════════════════════════
export const TYPES = ['p', 'h1', 'h2', 'h3', 'ul', 'ol'];
export const ALIGNEMENTS = ['c', 'd', 'j'];
export const BLOCS_MAX = 800;
// Figures (bloc t:'fig') : f = { k:'tab', rows:[[texte…]…], ent:bool, leg? } (tableau : venu du tableur ou saisi ici, modifiable par le panneau « Tableau »),
//  { k:'img', svg:'<svg…>', leg? } (graphique du grapheur) ou { k:'photo', src:'data:image/jpeg;base64,…', leg? } (image importée, réduite sur l'appareil avant d'être gardée).
// Tout est re-contrôlé (taille, forme) ; une image SVG n'est jamais injectée dans la page : elle n'est affichée que dans un <img> (aucun script ne s'y exécute).
export const SVG_MAX = 90000;
export const PHOTO_MAX = 70000;   // taille maximale (caractères) d'une image importée, après réduction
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
  return r;
}
function figSure0(f) {
  if (!f || typeof f !== 'object') return null;
  if (f.k === 'saut') return { k: 'saut', leg: '' };   // saut de page : la suite commence sur une nouvelle page à l'impression
  const leg = typeof f.leg === 'string' ? f.leg.slice(0, 120) : '';
  if (f.k === 'tab' && Array.isArray(f.rows)) {
    const rows = f.rows.slice(0, 60).map(r => (Array.isArray(r) ? r : []).slice(0, 12).map(c => String(c ?? '').slice(0, 60)));
    return rows.some(r => r.some(c => c !== '')) ? { k: 'tab', rows, ent: !!f.ent, leg } : null;
  }
  if (f.k === 'photo' && typeof f.src === 'string' && f.src.length <= PHOTO_MAX && RE_PHOTO.test(f.src)) return { k: 'photo', src: f.src, leg };
  if (f.k === 'img' && typeof f.svg === 'string' && /^<svg[\s>]/.test(f.svg) && f.svg.length <= SVG_MAX) return { k: 'img', svg: f.svg, leg };
  return null;
}
export const urlSvg = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
function construireFig(doc, el, f) {
  if (f.k === 'saut') {
    el.classList.add('tx-saut');
    const t = doc.createElement('span'); t.className = 'tx-saut-txt'; t.textContent = 'Saut de page : la suite commence sur une nouvelle page'; el.appendChild(t);
    const x = doc.createElement('button'); x.type = 'button'; x.className = 'tx-fig-sup'; x.setAttribute('aria-label', 'Supprimer ce saut de page'); x.title = 'Supprimer ce saut de page'; x.textContent = '✕'; el.appendChild(x);
    return;
  }
  if (f.k === 'img') { const i = doc.createElement('img'); i.src = urlSvg(f.svg); i.alt = f.leg || 'Graphique'; i.className = 'tx-img'; el.appendChild(i); }
  else if (f.k === 'photo') { const i = doc.createElement('img'); i.src = f.src; i.alt = f.leg || 'Image'; i.className = 'tx-img'; el.appendChild(i); }
  else {
    const t = doc.createElement('table'); t.className = 'tx-tab';
    f.rows.forEach((r, k) => { const tr = doc.createElement('tr'); r.forEach(c => { const td = doc.createElement(f.ent && k === 0 ? 'th' : 'td'); td.textContent = c; tr.appendChild(td); }); t.appendChild(tr); });
    el.appendChild(t);
  }
  if (f.leg) { const l = doc.createElement('div'); l.className = 'tx-leg'; l.textContent = f.leg; el.appendChild(l); }
  if (f.k === 'tab') { const m = doc.createElement('button'); m.type = 'button'; m.className = 'tx-fig-mod'; m.setAttribute('aria-label', 'Modifier ce tableau'); m.title = 'Modifier ce tableau'; m.textContent = '✎'; el.appendChild(m); }
  if (f.src && f.src.d && (f.src.o === 'tableur' || f.src.o === 'grapheur')) {   // figure venue du tableur ou du grapheur : lien vers son document d'origine
    const o = doc.createElement('button'); o.type = 'button'; o.className = 'tx-fig-src'; o.setAttribute('data-src-doc', f.src.d); o.setAttribute('data-src-outil', f.src.o);
    o.textContent = f.src.o === 'grapheur' ? 'Ouvrir le grapheur d’origine' : 'Ouvrir le tableur d’origine'; el.appendChild(o);
  }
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
const cssMot = (style, nom) => { const m = new RegExp('(?:^|;)\\s*' + nom + '\\s*:\\s*([^;]+)', 'i').exec(style || ''); return m ? m[1] : ''; };

// ── Nettoyage d'un contenu en ligne : copie dans « dst » (liste blanche) ─────
function copierEnLigne(src, dst, doc) {
  src.childNodes.forEach(n => {
    if (n.nodeType === 3) { dst.appendChild(doc.createTextNode([...n.data].filter(c => { const k = c.charCodeAt(0); return k > 31 || k === 9 || k === 10 || k === 13; }).join(''))); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE' || tag === 'NOSCRIPT' || tag === 'IFRAME' || tag === 'OBJECT') return;   // contenu jamais gardé
    let cible = null;
    if (tag === 'BR') { dst.appendChild(doc.createElement('br')); return; }
    if (tag === 'B' || tag === 'STRONG') cible = doc.createElement('b');
    else if (tag === 'I' || tag === 'EM') cible = doc.createElement('i');
    else if (tag === 'U') cible = doc.createElement('u');
    else if (tag === 'SUB') cible = doc.createElement('sub');   // indices et exposants (H₂O, m², mol·L⁻¹)
    else if (tag === 'SUP') cible = doc.createElement('sup');
    else if (tag === 'FONT' || tag === 'SPAN') {
      const st = tag === 'SPAN' ? n.getAttribute('style') || '' : '';
      const fg = couleurSure(tag === 'FONT' ? n.getAttribute('color') : cssMot(st, 'color'));
      const bg = couleurSure(cssMot(st, 'background-color') || cssMot(st, 'background'));
      const va = cssMot(st, 'vertical-align').trim();   // indice / exposant collés ou produits par le navigateur
      const gras = /^(bold|[6-9]00)$/.test(cssMot(st, 'font-weight').trim()), ital = /italic/.test(cssMot(st, 'font-style')), sou = /underline/.test(cssMot(st, 'text-decoration'));
      let tete = null, queue = null;
      const empiler = el => { if (!tete) { tete = queue = el; } else { queue.appendChild(el); queue = el; } };
      if (fg || bg) { const s = doc.createElement('span'); s.setAttribute('style', (fg ? `color:${fg};` : '') + (bg ? `background-color:${bg};` : '')); empiler(s); }
      if (va === 'sub') empiler(doc.createElement('sub')); else if (va === 'super') empiler(doc.createElement('sup'));
      if (gras) empiler(doc.createElement('b'));
      if (ital) empiler(doc.createElement('i'));
      if (sou) empiler(doc.createElement('u'));
      if (tete) { copierEnLigne(n, queue, doc); dst.appendChild(tete); } else copierEnLigne(n, dst, doc);
      return;
    }
    if (cible) { copierEnLigne(n, cible, doc); dst.appendChild(cible); } else copierEnLigne(n, dst, doc);   // balise inconnue : on garde seulement son texte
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
    cour = { id, t, al, el, frag: doc.createElement('div') };
    blocs.push(cour);
  };
  const visiter = (n, typeListe) => {
    if (n.nodeType === 3) { if (!cour) ouvrir(null); cour.frag.appendChild(doc.createTextNode(n.data)); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (tag === 'DIV' && n.getAttribute('data-t') === 'fig') {   // figure : on reprend celle du document (elle ne se modifie pas dans le texte)
      fermer(); const id = n.getAttribute('data-id'), p = prec && prec.b && prec.b[id];
      if (p && p.t === 'fig' && !vus.has(id)) { vus.add(id); blocs.push({ id, fig: p.f }); }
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
    if (x.fig) { ordre.push(x.id); b[x.id] = { t: 'fig', f: x.fig }; return; }
    const h = suiteSansBrFinal(x.frag);
    ordre.push(x.id); b[x.id] = x.al ? { t: x.t, al: x.al, h } : { t: x.t, h };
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
export function rendreDans(racine, etat) {
  const doc = racine.ownerDocument, frag = doc.createDocumentFragment();
  etat.ordre.forEach(id => {
    const bl = etat.b[id] || { t: 'p', h: '' }, el = doc.createElement('div'), fig = bl.t === 'fig' ? figSure(bl.f) : null;
    if (fig) { el.className = 'tx-b tx-fig'; el.setAttribute('data-id', id); el.setAttribute('data-t', 'fig'); el.setAttribute('contenteditable', 'false'); construireFig(doc, el, fig); frag.appendChild(el); return; }
    el.className = 'tx-b'; el.setAttribute('data-id', id); el.setAttribute('data-t', TYPES.includes(bl.t) ? bl.t : 'p');
    if (ALIGNEMENTS.includes(bl.al)) el.setAttribute('data-al', bl.al);
    const t = doc.createElement('template'); t.innerHTML = nettoyerHtml(bl.h);
    el.appendChild(t.content);
    if (!el.firstChild) el.appendChild(doc.createElement('br'));
    frag.appendChild(el);
  });
  racine.replaceChildren(frag);
}
// Nettoie un document venu du serveur (jamais confiance) : types, alignements, contenu, nombre de blocs.
export function assainirDoc(e) {
  if (!docValide(e)) return videDoc();
  const ordre = [], b = {};
  e.ordre.slice(0, BLOCS_MAX).forEach(id => {
    if (typeof id !== 'string' || b[id] || !e.b[id] || typeof e.b[id] !== 'object') return;
    const x = e.b[id];
    if (x.t === 'fig') { const f = figSure(x.f); if (f) { ordre.push(id); b[id] = { t: 'fig', f }; } return; }
    const t = TYPES.includes(x.t) ? x.t : 'p', al = ALIGNEMENTS.includes(x.al) ? x.al : '';
    const h = typeof x.h === 'string' ? nettoyerHtml(x.h) : '';
    ordre.push(id); b[id] = al ? { t, al, h } : { t, h };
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
export const enTexteBrut = h => String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|nbsp|quot|#39);/g, m => entites[m]);
export function texteBrut(e) {
  if (!docValide(e)) return '';
  let n = 0;
  return e.ordre.map(id => {
    const bl = e.b[id] || {};
    if (bl.t === 'fig') { const f = figSure(bl.f); return !f ? '' : f.k === 'img' ? '[Graphique]' : f.k === 'photo' ? '[Image]' : f.k === 'saut' ? '' : f.rows.map(r => r.join('\t')).join('\n'); }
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
const STYLE_IMPR = 'body{font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.45;max-width:17cm;margin:1.5cm auto;color:#111}h1{font-size:20pt;margin:.6em 0 .3em}h2{font-size:16pt;margin:.6em 0 .3em}h3{font-size:13pt;margin:.6em 0 .3em}p{margin:.2em 0}ul,ol{margin:.2em 0;padding-left:1.6em}h1,h2,h3{break-after:avoid}.fig-bloc,table.fig,img{break-inside:avoid}';
// Nombre de blocs côte à côte pour un long tableau imprimé (jusqu'à 18 lignes : un seul bloc)
export const blocsTableau = n => (n <= 18 ? 1 : n <= 36 ? 2 : n <= 80 ? 3 : 4);
// ids : chaque bloc porte son identifiant (data-id) : sert à repérer où tombent les fins de page (texteMiseEnPage.js)
export function versHtml(e, titre = 'Document', { decouper = false, ids = false } = {}) {
  if (!docValide(e)) return '';
  const di = id => (ids ? ` data-id="${String(id).replace(/[^\w-]/g, '')}"` : '');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const al = { c: 'center', d: 'right', j: 'justify' };
  let corps = '', liste = null;
  const fermerListe = () => { if (liste) { corps += `</${liste}>`; liste = null; } };
  e.ordre.forEach(id => {
    if (e.b[id] && e.b[id].t === 'fig') {
      const f = figSure(e.b[id].f); fermerListe(); if (!f) return;
      if (f.k === 'saut') { corps += `<div class="saut-page" style="break-before:page;page-break-before:always"${di(id)}></div>`; return; }
      if (ids) corps += `<div class="fig-bloc"${di(id)}>`;
      const leg = f.leg ? `<p style="text-align:center;font-size:10pt"><i>${esc(f.leg)}</i></p>` : '';
      if (f.k === 'img') corps += `<p style="text-align:center"><img src="${urlSvg(f.svg)}" alt="Graphique" style="max-width:100%"></p>${leg}`;
      else if (f.k === 'photo') corps += `<p style="text-align:center"><img src="${f.src}" alt="Image" style="max-width:100%"></p>${leg}`;
      else {
        const table = rows => `<table class="fig">${rows.map((r, k) => `<tr>${r.map(c => `<${f.ent && k === 0 ? 'th' : 'td'}>${esc(c)}</${f.ent && k === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table>`;
        const lignes = f.ent ? f.rows.slice(1) : f.rows, enteteTab = f.ent ? f.rows[0] : null, n = decouper ? blocsTableau(lignes.length) : 1;
        if (n <= 1) corps += `${table(f.rows)}${leg}`;
        else {   // long tableau : plusieurs blocs de colonnes côte à côte, l'en-tête est répété (la page n'est pas remplie par une seule colonne de chiffres)
          const taille = Math.ceil(lignes.length / n), parts = [];
          for (let i = 0; i < lignes.length; i += taille) { parts.push(table((enteteTab ? [enteteTab] : []).concat(lignes.slice(i, i + taille)))); }
          corps += `<div class="cr-blocs">${parts.join('')}</div>${leg}`;
        }
      }
      if (ids) corps += '</div>';
      return;
    }
    const bl = e.b[id] || { t: 'p', h: '' }, st = bl.al ? ` style="text-align:${al[bl.al]}"` : '', h = bl.h || '<br>';
    if (bl.t === 'ul' || bl.t === 'ol') { if (liste !== bl.t) { fermerListe(); corps += `<${bl.t}>`; liste = bl.t; } corps += `<li${st}${di(id)}>${h}</li>`; return; }
    fermerListe();
    const tag = /^h[123]$/.test(bl.t) ? bl.t : 'p';
    corps += `<${tag}${st}${di(id)}>${h}</${tag}>`;
  });
  fermerListe();
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(titre)}</title><style>${STYLE_IMPR}table.fig{border-collapse:collapse;margin:8px auto}table.fig td,table.fig th{border:1px solid #444;padding:3px 9px;text-align:right}table.fig th{background:#eee}</style></head><body>${corps}</body></html>`;
}
