// Tests de la partie sans DOM de texteDoc.js (la partie DOM est vérifiée dans le navigateur)
import assert from 'node:assert/strict';
import { figSure, assainirDoc, depuisBlocs, videDoc, docValide, estVide, enTexteBrut, texteBrut, compter, versHtml, nouvelId } from './texteDoc.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const d = depuisBlocs([['h1', 'Titre'], ['p', 'Un <b>mot</b> &amp; deux'], ['ul', 'a'], ['ul', 'b', 'c'], ['ol', 'un'], ['ol', 'deux'], ['p', 'fin']]);
ok(docValide(d) && d.ordre.length === 7, 'document de 7 blocs');
ok(new Set(d.ordre).size === 7 && new Set([nouvelId(), nouvelId(), nouvelId()]).size === 3, 'identifiants uniques');
ok(estVide(videDoc()) && !estVide(d), 'document vide / non vide');
ok(enTexteBrut('Un <b>mot</b> &amp; deux<br>fin') === 'Un mot & deux\nfin', 'texte brut d’un paragraphe');
ok(texteBrut(d) === 'Titre\nUn mot & deux\n• a\n• b\n1. un\n2. deux\nfin', 'texte brut du document (puces, numéros qui repartent de 1)');
const c = compter(d); ok(c.mots === 10 && c.caracteres > 20, `comptage des mots (${c.mots})`);
const h = versHtml(d, 'T<'); ok(h.includes('<h1>Titre</h1>') && h.includes('<ul><li>a</li><li style="text-align:center">b</li></ul>') && h.includes('<ol><li>un</li><li>deux</li></ol>') && h.includes('<title>T&lt;</title>'), 'export HTML : listes regroupées, alignement, titre échappé');
ok(!docValide(null) && !docValide({ ordre: [], b: {} }) && !docValide({ ordre: ['a'] }), 'documents invalides refusés');
// fusion de deux élèves : paragraphes différents → les deux modifications sont gardées ; même paragraphe → la plus récente (la mienne) l'emporte
const { fusionner } = await import('../grapheurFusion.js');
const base = depuisBlocs([['p', 'un'], ['p', 'deux']]), [i1, i2] = base.ordre;
const moi = structuredClone(base), lui = structuredClone(base);
moi.b[i1].h = 'un MODIFIÉ par moi'; lui.b[i2].h = 'deux modifié par lui';
const f = fusionner(base, moi, lui);
ok(f.b[i1].h === 'un MODIFIÉ par moi' && f.b[i2].h === 'deux modifié par lui' && f.ordre.length === 2, 'fusion : paragraphes différents, tout est gardé');
const lui2 = structuredClone(base); lui2.b[i1].h = 'version de lui';
ok(fusionner(base, moi, lui2).b[i1].h === 'un MODIFIÉ par moi', 'fusion : même paragraphe, la modification la plus récente l’emporte');
const lui3 = structuredClone(base), id3 = 'nouv'; lui3.ordre.push(id3); lui3.b[id3] = { t: 'p', h: 'ajouté par lui' };
const f3 = fusionner(base, moi, lui3); ok(f3.ordre.length === 3 && f3.b[i1].h === 'un MODIFIÉ par moi' && f3.b[id3].h === 'ajouté par lui', 'fusion : paragraphe ajouté par l’autre + ma modification');
// ── figures (tableau du tableur, graphique du grapheur) ──
ok(figSure({ k: 'tab', rows: [['x', 'y'], ['1', '2']], ent: true }).rows.length === 2 && figSure({ k: 'tab', rows: [[''], ['']] }).rows.length === 2 && figSure({ k: 'tab', rows: [] }) === null && figSure({ k: 'tab' }) === null, 'figSure : tableau valide / vide / absent');
ok(figSure({ k: 'img', svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' }) && figSure({ k: 'img', svg: '<script>alert(1)</script>' }) === null && figSure({ k: 'img', svg: '<svg>' + 'x'.repeat(100000) }) === null && figSure({ k: 'autre' }) === null, 'figSure : svg seulement, taille limitée, types inconnus refusés');
ok(figSure({ k: 'tab', rows: Array.from({ length: 100 }, () => Array(30).fill('a'.repeat(200))) }).rows.length === 60 && figSure({ k: 'tab', rows: Array.from({ length: 100 }, () => Array(30).fill('a'.repeat(200))) }).rows[0].length === 12, 'figSure : 60 lignes × 12 colonnes, 60 caractères par cellule');
const dF = depuisBlocs([['p', 'Avant']]); const idF = nouvelId(); dF.ordre.push(idF); dF.b[idF] = { t: 'fig', f: { k: 'tab', rows: [['t', 'U'], ['0', '6,0']], ent: true, leg: 'Mesures' } };
ok(!estVide(depuisBlocs([['p', '']]).ordre ? { ordre: [idF], b: { [idF]: dF.b[idF] } } : null), 'une figure compte comme du contenu');
ok(assainirDoc({ ordre: [idF, 'mauvais'], b: { [idF]: dF.b[idF], mauvais: { t: 'fig', f: { k: 'img', svg: 'pas du svg' } } } }).ordre.length === 1, 'assainirDoc : figure invalide supprimée');
ok(texteBrut(dF) === 'Avant\nt\tU\n0\t6,0', 'texteBrut : tableau en lignes');
ok(/<table class="fig"><tr><th>t<\/th><th>U<\/th><\/tr><tr><td>0<\/td><td>6,0<\/td><\/tr><\/table>/.test(versHtml(dF)) && /Mesures/.test(versHtml(dF)), 'versHtml : tableau avec en-tête et légende');
const dI = { ordre: ['i'], b: { i: { t: 'fig', f: { k: 'img', svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' } } } }; ok(/<img src="data:image\/svg\+xml/.test(versHtml(dI)) && texteBrut(dI) === '[Graphique]', 'versHtml / texteBrut : graphique');
const PIX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
ok(figSure({ k: 'photo', src: PIX, leg: 'Dosage' }) && figSure({ k: 'photo', src: 'data:image/svg+xml;base64,AAAA' }) === null && figSure({ k: 'photo', src: 'https://x.fr/a.png' }) === null && figSure({ k: 'photo', src: PIX + 'x'.repeat(80000) }) === null && figSure({ k: 'photo', src: 'data:image/png;base64,AA" onerror="x' }) === null, 'figSure : image importée = data JPEG/PNG de taille limitée, rien d’autre (pas d’URL, pas de SVG, pas d’injection)');
const dP = { ordre: ['p'], b: { p: { t: 'fig', f: { k: 'photo', src: PIX, leg: 'Montage' } } } };
ok(versHtml(dP).includes('<img src="' + PIX + '"') && texteBrut(dP) === '[Image]' && versHtml(dP).includes('Montage'), 'versHtml / texteBrut : image importée');
ok(versHtml({ ordre: ['a'], b: { a: { t: 'p', h: 'H<sub>2</sub>O et m<sup>2</sup>' } } }).includes('H<sub>2</sub>O et m<sup>2</sup>') && enTexteBrut('H<sub>2</sub>O') === 'H2O', 'indices et exposants conservés à l’export, absents du texte brut');
// présentation d'un tableau : largeurs des colonnes, taille du texte, alignement, bordures, mise en forme des cases
const fP = figSure({ k: 'tab', rows: [['V (mL)', 'σ'], ['0', '1,21', 'x']], ent: true, w: [20, 15, 10], fs: 9, ca: 'gcd', bo: 'h', st: { '0,1': { b: 1, fg: '#DC2626' }, '1,0': { bg: 'red' }, '9,0': { b: 1 }, '1,1': { i: 1, fg: 'url(x)' } } });
ok(fP.rows[0].length === 3 && fP.w.join() === '20,15,10' && fP.fs === 9 && fP.ca === 'gcd' && fP.bo === 'h', 'figSure : lignes complétées, largeurs, taille, alignement, bordures gardés');
ok(JSON.stringify(fP.st) === '{"0,1":{"b":1,"fg":"#dc2626"},"1,1":{"i":1}}', 'figSure : mise en forme des cases filtrée (couleurs sûres, cases hors du tableau retirées)');
const fM = figSure({ k: 'tab', rows: [['a', 'b']], w: [50], fs: 13, ca: 'cx', bo: 'z', st: [1] });
ok(!fM.w && !fM.fs && !fM.ca && !fM.bo && !fM.st, 'figSure : présentation invalide ignorée (le tableau reste)');
const hP = versHtml({ ordre: ['t'], b: { t: { t: 'fig', f: { k: 'tab', rows: [['a', 'b'], ['1', '2']], ent: true, w: [80, 40], fs: 10, ca: 'cd', st: { '1,0': { b: 1 } } } } } });
ok(hP.includes('<table class="fig" style="width:100%;table-layout:fixed;font-size:10pt"><colgroup><col style="width:66.67%"><col style="width:33.33%"></colgroup>') && hP.includes('<td style="text-align:center;font-weight:700">1</td>') && hP.includes('<th style="text-align:right">b</th>'), 'versHtml : largeurs ramenées à 100 %, taille, alignement et gras imprimés');
ok(figSure({ k: 'photo', src: PIX, lw: 45.26 }).lw === 45.3 && !('lw' in figSure({ k: 'photo', src: PIX, lw: 300 })) && versHtml({ ordre: ['p'], b: { p: { t: 'fig', f: { k: 'photo', src: PIX, lw: 40 } } } }).includes('style="width:40%;max-width:100%"'), 'image : largeur réglée gardée (10 à 100 %), imprimée');
// saut de page : gardé par assainirDoc, imprimé comme une coupure de page ; identifiants de blocs pour repérer les fins de page
const dS = { ordre: ['a', 's', 'c'], b: { a: { t: 'p', h: 'Avant' }, s: { t: 'fig', f: { k: 'saut', leg: 'x' } }, c: { t: 'ul', h: 'après' } } };
ok(figSure({ k: 'saut', leg: 'x' }).k === 'saut' && figSure({ k: 'saut' }).leg === '', 'figSure : saut de page conservé');
ok(/<p>Avant<\/p><div class="saut-page" style="break-before:page;page-break-before:always"><\/div><ul><li>après<\/li><\/ul>/.test(versHtml(dS)), 'versHtml : saut de page');
ok(/<p data-id="a">Avant<\/p><div class="saut-page"[^>]*data-id="s"><\/div><ul><li data-id="c">après/.test(versHtml(dS, 'T', { ids: true })) && /<div class="fig-bloc" data-id="i">/.test(versHtml(dI, 'T', { ids: true })), 'versHtml : identifiants des blocs (option ids)');
ok(!/data-id/.test(versHtml(dS)), 'sans option : pas d’identifiant'); ok(texteBrut(dS) === 'Avant\n\n• après', 'texteBrut : saut de page = ligne vide');
// figure à côté du texte (fl : 'g' ou 'd') : gardée pour image, dessin et tableau ; une autre valeur est ignorée ; jamais pour un saut de page
const tabF = { k: 'tab', rows: [['x', 'y'], ['1', '2']], ent: true };
ok(figSure({ ...tabF, fl: 'g' }).fl === 'g' && figSure({ ...tabF, fl: 'd' }).fl === 'd' && !('fl' in figSure({ ...tabF, fl: 'x' })) && !('fl' in figSure({ ...tabF, fl: '' })), 'figSure : figure à côté du texte (gauche / droite), valeur invalide ignorée');
ok(!('fl' in figSure({ k: 'saut', fl: 'g' })), 'figSure : un saut de page ne flotte pas');
const dFl = { ordre: ['t', 'f', 'p', 's', 'q'], b: { t: { t: 'p', h: 'Avant' }, f: { t: 'fig', f: { ...tabF, fl: 'g' } }, p: { t: 'p', h: 'À côté' }, s: { t: 'fig', f: { k: 'saut' } }, q: { t: 'p', h: 'Après' } } };
const hF = versHtml(dFl);
ok(/<div class="fig-bloc fig-g" style="float:left;[^"]*max-width:85%[^"]*"><table class="fig/.test(hF) && hF.indexOf('float:left') < hF.indexOf('À côté') && /<p>À côté<\/p><div style="clear:both"><\/div><div class="saut-page"/.test(hF), 'versHtml : figure flottante à gauche, libérée avant un saut de page');
console.log(`texteDoc : ${n} vérifications réussies`);
