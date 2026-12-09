// Tests du modèle de dessin (texteDessin.js) : contrôle des données, image SVG sûre
import assert from 'node:assert/strict';
import { dessinSur, dessinVersSvg, boite, simplifier, VERRERIE } from './texteDessin.js';
import { figSure, versHtml, texteBrut } from './texteDoc.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const d = dessinSur({ k: 'dessin', w: 400, h: 300, el: [
  { t: 'ligne', x1: 10, y1: 10, x2: 100, y2: 50, fl: 1, c: '#DC2626', e: 3 },
  { t: 'rect', x: 20, y: 20, w: 80, h: 40, r: '#bfdbfe' },
  { t: 'texte', x: 30, y: 30, txt: 'H₂O <script>alert(1)</script>', ts: 18 },
  { t: 'verre', v: 'becher', x: 200, y: 50, w: 100, h: 120, r: '#c084fc' },
  { t: 'trait', pts: [0, 0, 10, 10, 20, 5] },
  { t: 'verre', v: 'inconnu', x: 0, y: 0, w: 10, h: 10 },
  { t: 'image', src: 'https://x' },
  { t: 'rect', x: 0, y: 0, w: 10, h: 10, c: 'red;fill:url(javascript:1)' },
] });
ok(d && d.el.length === 6, 'éléments inconnus ou invalides retirés (verrerie inconnue, type inconnu)');
ok(d.el[0].c === '#dc2626' && d.el[0].fl === 1 && d.el[5].c === '#111827', 'couleurs contrôlées (#rrggbb, sinon noir)');
const svg = dessinVersSvg(d);
ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink') && !/<script/i.test(svg) && svg.includes('&lt;script&gt;') && !/javascript/.test(svg), 'image SVG : texte échappé, aucun script');
ok(svg.includes('<polygon') && svg.includes('fill="#c084fc"'), 'pointe de flèche et solution colorée dessinées');
ok(Object.values(VERRERIE).every(v => v.contour && typeof v.solution === 'string' && v.nom && v.ratio && v.hauteur), 'verrerie complète');
ok(dessinSur({ k: 'dessin', w: 400, h: 300, el: [] }) === null && dessinSur({ k: 'dessin', el: [{ t: 'texte', x: 0, y: 0, txt: '   ' }] }) === null, 'dessin vide refusé');
const b = boite({ t: 'trait', pts: [5, 10, 25, 4, 15, 30] }); ok(b.x === 5 && b.y === 4 && b.w === 20 && b.h === 26, 'boîte d’un tracé à main levée');
ok(simplifier([0, 0, 0.5, 0.5, 1, 1, 10, 10], 2).length === 4, 'tracé simplifié (points trop proches retirés)');
const f = figSure({ k: 'dessin', w: 400, h: 300, el: d.el, lw: 50, leg: 'Montage' });
ok(f && f.k === 'dessin' && f.lw === 50 && f.leg === 'Montage', 'figSure : dessin gardé, avec sa largeur et sa légende');
const doc = { ordre: ['a'], b: { a: { t: 'fig', f } } };
ok(versHtml(doc).includes('alt="Dessin" style="width:50%;') && texteBrut(doc) === '[Dessin]', 'dessin imprimé (image) et compté comme figure');
const PIX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const di = dessinSur({ k: 'dessin', w: 300, h: 200, el: [{ t: 'image', src: PIX, x: 0, y: 0, w: 50, h: 50 }, { t: 'image', src: 'https://x.fr/a.png', x: 0, y: 0, w: 5, h: 5 }, { t: 'image', src: 'data:image/svg+xml;base64,AAAA', x: 0, y: 0, w: 5, h: 5 }, ...Array(4).fill({ t: 'image', src: PIX, x: 0, y: 0, w: 5, h: 5 })] });
ok(di.el.length === 3 && dessinVersSvg(di).includes('<image href="data:image/png'), 'image dans un dessin : data JPEG/PNG seulement, 3 au plus');
ok(['pipette', 'ampoule', 'refrigerant', 'potence', 'agitateur'].every(k => VERRERIE[k]) && dessinVersSvg({ k: 'dessin', w: 300, h: 300, el: [{ t: 'verre', v: 'potence', x: 0, y: 0, w: 60, h: 100, r: '#bfdbfe' }] }).includes('<g transform'), 'matériel de montage (potence sans solution)');
console.log(`texteDessin : ${n} vérifications réussies`);
