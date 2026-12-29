// node src/cartes/detecter.test.mjs : des cartes dessinées (tournées, inclinées, floues, bruitées, petites) puis relues.
import assert from 'node:assert';
import { lireCartes, bitsDeCarte, NB_CARTES_MAX, creerFiltre } from './detecter.js';

let graine = 7;
const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;

// Image grise unie, puis chaque carte : marqueur dans sa marge blanche, tourné d'un angle (°, sens des aiguilles à l'écran) et un peu en perspective
function scene(w, h, cartes, { bruit = 0, flou = false, fond = 150 } = {}) {
  const g = new Float32Array(w * h).fill(fond);
  for (const { numero, x, y, cote, angle = 0, fuite = 0 } of cartes) {
    const bits = bitsDeCarte(numero), a = angle * Math.PI / 180, R = Math.ceil(cote * 1.2);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const px = Math.round(x) + i, py = Math.round(y) + j;
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      let somme = 0, n = 0;
      for (const [dx, dy] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
        const X = i + dx - .5, Y = j + dy - .5;
        let u = (X * Math.cos(a) + Y * Math.sin(a)) / cote, v = (-X * Math.sin(a) + Y * Math.cos(a)) / cote;
        const k = 1 + fuite * v; u /= k; v /= k;
        if (Math.abs(u) > .66 || Math.abs(v) > .66) continue;
        let c = 235;
        if (Math.abs(u) < .5 && Math.abs(v) < .5) {
          const col = Math.floor((u + .5) * 8), lig = Math.floor((v + .5) * 8);
          c = col >= 1 && col <= 6 && lig >= 1 && lig <= 6 && bits[(lig - 1) * 6 + col - 1] === '1' ? 225 : 25;
        }
        somme += c; n++;
      }
      if (n) g[py * w + px] = (somme + g[py * w + px] * (4 - n)) / 4;
    }
  }
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = g[y * w + x];
    if (flou && x && y && x < w - 1 && y < h - 1) { v = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v += g[(y + j) * w + x + i] / 9; }
    v += (alea() - .5) * bruit;
    data.set([v, v, v, 255], (y * w + x) * 4);
  }
  return { width: w, height: h, data };
}

// Les 50 cartes, les 4 lettres : tête en haut = A, côté droit (B) en haut = tournée de -90° à l'écran, etc.
const ANGLE = [0, -90, 180, 90];
let lues = 0;
for (let lettre = 0; lettre < 4; lettre++) {
  const cartes = Array.from({ length: NB_CARTES_MAX }, (_, i) => ({ numero: i + 1, x: 80 + (i % 10) * 130, y: 80 + Math.floor(i / 10) * 130, cote: 64, angle: ANGLE[lettre] + (alea() - .5) * 40, fuite: (alea() - .5) * .3 }));
  const r = lireCartes(scene(1330, 690, cartes, { bruit: 30, flou: true }));
  for (const c of r) assert.equal(c.lettre, lettre, `carte ${c.numero} : lettre ${c.lettre} au lieu de ${lettre}`);
  lues += r.length;
}
console.log(`cartes inclinées, floues et bruitées : ${lues} / ${4 * NB_CARTES_MAX} lues, aucune lettre fausse`);
assert.ok(lues >= 4 * NB_CARTES_MAX - 4);

// Petites cartes (classe vue de loin)
for (const cote of [20, 26, 32]) {
  const r = lireCartes(scene(900, 500, Array.from({ length: 20 }, (_, i) => ({ numero: i + 1, x: 60 + (i % 5) * 170, y: 60 + Math.floor(i / 5) * 120, cote, angle: (alea() - .5) * 20 })), { bruit: 16, flou: true }));
  console.log(`marqueur de ${cote} px : ${r.length} / 20`);
  if (cote >= 26) assert.ok(r.length >= 19);
}

// Aucune carte inventée dans un fond chargé (rectangles et grain au hasard)
let fausses = 0;
for (let t = 0; t < 30; t++) {
  const img = scene(800, 450, [], { bruit: 120 });
  for (let k = 0; k < 120; k++) {
    const x0 = alea() * 760, y0 = alea() * 420, s = 6 + alea() * 40, v = alea() < .5 ? 15 : 240;
    for (let y = y0 | 0; y < Math.min(450, y0 + s); y++) for (let x = x0 | 0; x < Math.min(800, x0 + s); x++) img.data.set([v, v, v, 255], (y * 800 + x) * 4);
  }
  fausses += lireCartes(img).length;
}
assert.equal(fausses, 0);
console.log('30 fonds chargés : aucune fausse carte');

// En vidéo une réponse doit être vue deux fois ; en photo, une lecture nette suffit
const f = creerFiltre(), c = { numero: 3, lettre: 1, ecart: 0 };
assert.equal(f([c]).length, 0); assert.equal(f([c]).length, 1);
assert.equal(f([{ ...c, lettre: 2 }]).length, 0);
assert.equal(creerFiltre()([c], { photo: true }).length, 1);
console.log('OK');
