// node src/simulations/numerique1Modele.test.mjs
import * as M from './numerique1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));

t(M.IMAGE.length === M.H && M.IMAGE.every(r => r.length === M.L), 'dimensions image');
for (const r of M.IMAGE) for (const p of r) t(p.every(v => Number.isInteger(v) && v >= 0 && v <= 255), 'composantes entières 0-255');
t(M.gris([255, 255, 255]) === 255 && M.gris([0, 0, 0]) === 0, 'gris extrêmes');
for (const b of [1, 2, 3, 4, 8]) {
  t(M.niveaux(b) === 2 ** b, 'niveaux');
  const vals = new Set(); for (let v = 0; v <= 255; v++) { const q = M.quantifie(v, b); vals.add(q); t(q >= 0 && q <= 255, 'quantif bornée'); t(M.code(v, b) >= 0 && M.code(v, b) <= 2 ** b - 1, 'code borné'); }
  t(vals.size === 2 ** b, `nombre de niveaux ${b} bits`);
}
t(M.quantifie(200, 8) === 200, '8 bits fidèle');
t(proche(M.tailleOctets(1920, 1080, 24), 6220800), 'taille full HD RVB');
t(proche(M.tailleOctets(1920, 1080, 8), 2073600), 'taille full HD gris');
t(proche(M.duree(6220800, 2e6), 24.8832), 'durée Bluetooth');
t(proche(M.debitDe(2e6, 4), 4e6), 'débit');
// défis
const rnd = (() => { let a = 11; return () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; })();
for (let k = 0; k < 3000; k++) {
  const d = M.tirageDefiTaille(rnd), v = M.tailleOctets(d.l, d.h, M.bitsParPixel(d.mode)) / 1e6;
  t(M.diagDefiTaille({ ...d, rep: String(v) }).ok, 'taille juste');
  t(M.diagDefiTaille({ ...d, rep: v.toFixed(2).replace('.', ',') }).ok || v < 0.5, `taille arrondie ${v}`);
  t(!M.diagDefiTaille({ ...d, rep: String(v * 8) }).ok, 'bits refusés');
  const e = M.tirageDefiDuree(rnd), tt = M.duree(e.o, M.mode(e.m).d);
  t(M.diagDefiDuree({ ...e, rep: String(tt) }).ok, 'durée juste');
  t(!M.diagDefiDuree({ ...e, rep: String(tt / 8) }).ok, 'oubli ×8 refusé');
  t(!M.diagDefiDuree({ ...e, rep: 'abc' }).ok, 'texte refusé');
}
t(M.dureeTexte(24.9) === '25 s' && M.debitTexte(5e9) === '5,0 Gbit/s', 'formats texte');
console.log(`numerique1Modele : ${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
