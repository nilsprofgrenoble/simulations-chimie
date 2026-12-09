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
ok(svg.includes('<polygon') && svg.includes('stop-color="#c084fc"'), 'pointe de flèche et solution colorée dessinées');
ok(Object.values(VERRERIE).every(v => v.contour && v.nom && v.ratio && v.hauteur && v.cat && (!v.int || (v.ny && v.n0 >= 0))), 'matériel complet (catégorie, taille, intérieur et niveau)');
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
ok(['pipette', 'ampoule', 'refrigerant', 'potence', 'agitateur'].every(k => VERRERIE[k]) && dessinVersSvg({ k: 'dessin', w: 300, h: 300, el: [{ t: 'verre', v: 'potence', x: 0, y: 0, w: 60, h: 100, r: '#bfdbfe' }] }).includes('fill="#374151"'), 'matériel de montage (potence dessinée : tige, noix, pince)');
const dn = dessinSur({ k: 'dessin', w: 300, h: 300, el: [{ t: 'verre', v: 'becher', x: 0, y: 0, w: 85, h: 100, r: '#bfdbfe', n: 0.3, rot: 30, fx: 1 }, { t: 'verre', v: 'becher', x: 0, y: 0, w: 85, h: 100, n: 7, rot: 900 }] });
ok(dn.el[0].n === 0.3 && dn.el[0].rot === 30 && dn.el[0].fx === 1 && dn.el[1].n === 1 && dn.el[1].rot === 180, 'niveau de liquide (0 à 1), rotation (±180°), retournement');
const sv = dessinVersSvg(dn); ok(sv.includes('clip-path="url(#lq0)"') && sv.includes('rotate(30') && sv.includes('scale(-1 1)'), 'liquide coupé à son niveau, rotation et retournement dessinés');
const { formuleChimique } = await import('./texteDessin.js');
ok(formuleChimique('SO4^2- + Cu(OH)2') === 'SO₄²⁻ + Cu(OH)₂' && formuleChimique('V = 25 cm3') === 'V = 25 cm3' && formuleChimique('Fe^3+') === 'Fe³⁺', 'formules chimiques (indices, charges), unités inchangées');
{
  // liquide d'une pièce penchée : surface horizontale, même volume que droite
  const { niveauLiquide, aplatir } = await import('./texteDessin.js');
  const b = { t: 'verre', v: 'becher', x: 100, y: 100, w: 85, h: 100, n: 0.4 }, droit = niveauLiquide(b), penche = niveauLiquide({ ...b, rot: 25 });
  const aire = (m, c) => { let a = 0; for (const p of m) { const o = []; for (let k = 0; k < p.length; k++) { const P = p[k], Q = p[(k + 1) % p.length]; if (P[1] >= c) o.push(P); if ((P[1] >= c) !== (Q[1] >= c)) { const u = (c - P[1]) / (Q[1] - P[1]); o.push([P[0] + u * (Q[0] - P[0]), c]); } } let s = 0; for (let k = 0; k < o.length; k++) s += o[k][0] * o[(k + 1) % o.length][1] - o[(k + 1) % o.length][0] * o[k][1]; a += Math.abs(s) / 2; } return a; };
  ok(Math.abs(aire(penche.mondes, penche.c) - aire(droit.mondes, droit.c)) / aire(droit.mondes, droit.c) < 0.01, 'liquide penché : même volume que droit');
  const v20 = niveauLiquide({ ...b, rot: 20 }), v75 = niveauLiquide({ ...b, n: 0.6, rot: 75 });
  ok(!v20.verse && v75.verse && v75.verse.sens === 1, 'bécher penché : le liquide ne déborde pas à 20°, il se renverse par le bord à 75°');
  ok(aire(v75.mondes, v75.c) < aire(droit.mondes, droit.c), 'bécher renversé : il reste moins de liquide');
  ok(!niveauLiquide({ t: 'verre', v: 'ampouleCoulee', x: 0, y: 0, w: 34, h: 100, n: 0.5, rot: 120 }).verse, 'ampoule de coulée bouchée : rien ne se renverse');
  ok(aplatir(VERRERIE.ballon.int).length === 1 && aplatir(VERRERIE.ballon.int)[0].length > 30, 'intérieur du ballon aplati en polygone');
}
console.log(`texteDessin : ${n} vérifications réussies`);
{
  const { MONTAGES, fabriquerMontage } = await import('./texteMontages.js');
  const { ancresMonde: am, emboiter } = await import('./texteDessin.js');
  for (const [k, nom] of MONTAGES) {
    const el = fabriquerMontage(k), d = dessinSur({ k: 'dessin', w: 1500, h: 1100, el });
    assert.ok(d && d.el.length === el.length, `montage ${nom} : tous les éléments valides`);
  }
  const t = fabriquerMontage('titrage'), bu = t.find(e => e.v === 'burette'), er = t.find(e => e.v === 'erlenmeyer'), po = t.find(e => e.v === 'potence');
  const pointe = am(bu).find(a => a.k === 'pointe'), col = am(er).find(a => a.k === 'col'), pince = am(po).find(a => a.k === 'pince'), tenue = am(bu).find(a => a.k === 'tenue');
  assert.ok(Math.abs(pointe.x - col.x) < 0.5 && Math.abs(pince.x - tenue.x) < 0.5 && Math.abs(pince.y - tenue.y) < 0.5, 'titrage : pointe de la burette dans le col, burette tenue par la pince');
  const b2 = { ...bu, x: bu.x + 9, y: bu.y - 5 }, e2 = emboiter(b2, [er], 16);
  assert.ok(e2 && Math.abs(e2.dx + 9) < 1, 'emboîtement : une burette approchée revient dans le col');
  console.log(`montages : ${MONTAGES.length} vérifiés, emboîtement vérifié`);
}
