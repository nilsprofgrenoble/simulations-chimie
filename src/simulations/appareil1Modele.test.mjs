// node src/simulations/appareil1Modele.test.mjs
import * as M from './appareil1Modele.js';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m); } };
const proche = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));

t(proche(M.sImage(2000, 50), 2000 * 50 / 1950), 'conj 2 m');
t(M.sImage(M.INF, 50) === 50, 'infini');
for (const f of [4, 18, 28, 35, 50, 85, 135, 200]) for (let L = f * 1.2; L < 1e6; L *= 1.37) {
  const s = M.sImage(L, f);
  t(proche(1 / s + 1 / L, 1 / f, 1e-9), `conj ${f} ${L}`);
  t(proche(M.lNet(s, f), L, 1e-6), 'inverse');
  t(M.tache(L, f, 4, s) < 1e-9, 'tache nulle au point');
  for (const N of M.SERIE_N) for (const pix of [1.6, 3.9, 6]) {
    const p = M.profondeur(L, f, N, pix);
    t(p.proche < L && (p.loin > L) && p.proche > f, `pdc encadre ${f} ${L} ${N}`);
    if (p.loin < M.INF) t(proche(M.tache(p.loin, f, N, s), pix / 1000, 1e-6), `limite loin ${f} ${L} ${N}`);
    t(proche(M.tache(p.proche, f, N, s), pix / 1000, 1e-6) || p.proche <= f * 1.0001, `limite proche ${f} ${L} ${N}`);
  }
}
// plus N grand, plus grande profondeur de champ ; plus grand photorécepteur, plus grande pdc ; plus grande focale, plus petite pdc (même mise au point)
for (const f of [28, 50, 105]) {
  let prev = 0;
  for (const N of M.SERIE_N) { const p = M.profondeur(3000, f, N, 4); const v = p.loin >= M.INF ? 1e12 : p.pdc; t(v >= prev, `pdc croît avec N ${f} ${N}`); prev = v; }
  t(M.profondeur(3000, f, 4, 8).pdc >= M.profondeur(3000, f, 4, 4).pdc, 'pixel plus grand');
}
t(M.profondeur(3000, 105, 4, 4).pdc < M.profondeur(3000, 50, 4, 4).pdc, 'focale longue, pdc courte');
// angle de champ
t(proche(M.deg(M.angleChamp(36, 50)), 39.5978, 1e-4), 'angle 50 mm plein format');
t(M.angleChamp(36, 200) < M.angleChamp(36, 50), 'zoom réduit le champ');
t(M.angleChamp(23.5, 50) < M.angleChamp(36, 50), 'petit capteur, petit champ');
// exposition
t(proche(M.eclairementRel(4) / M.eclairementRel(8), 4), 'N doublé, éclairement ÷ 4');
t(Math.abs(M.ecartIL(1 / 125, 8)) < 1e-9, 'référence');
t(Math.abs(M.ecartIL(1 / 250, 5.6)) < 0.05, 'équivalence 1/250 f/5,6');
// pixels
t(proche(M.pixelUm(M.capteur('plein')), 6), 'pixel plein format');
t(proche(M.pixelUm(M.capteur('tel')), 1.6), 'pixel téléphone');
// sténopé
t(proche(M.stenoTaille(2000, 10000, 100), 20), 'sténopé taille');
t(M.stenoFlou(1, 5000, 100) > 1, 'sténopé flou > trou');
// défis
const rnd = (() => { let a = 7; return () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; })();
for (let k = 0; k < 2000; k++) {
  const d = M.tirageDefiPoint(rnd), s = M.sImage(d.L, d.f);
  t(M.diagDefiPoint({ ...d, rep: String(s) }).ok, 'défi point juste');
  t(M.diagDefiPoint({ ...d, rep: s.toFixed(1).replace('.', ',') }).ok, 'défi point arrondi 0,1 mm');
  t(!M.diagDefiPoint({ ...d, rep: String(d.f) }).ok, 'défi point : f′ refusé');
  t(!M.diagDefiPoint({ ...d, rep: 'x' }).ok, 'défi point : texte refusé');
  const e = M.tirageDefiExpo(rnd);
  // il existe une solution parmi les crans proposés
  let sol = false;
  for (const N of M.SERIE_N) for (const tt of M.SERIE_T) if (M.diagDefiExpo({ ...e, N, t: tt }).ok) sol = true;
  t(sol, `défi expo soluble ${e.f} ${e.proche} ${e.loin}`);
  t(!M.diagDefiExpo(e).ok, 'défi expo : réglage initial faux');
}
console.log(`appareil1Modele : ${ok} réussis, ${ko} échecs`);
if (ko) process.exit(1);
