// node src/simulations/vapModele.test.mjs — tests du modèle de la simulation 445 (entraînement à la vapeur, pression réduite)
import * as M from './vapModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const pres = (a, b, e) => Math.abs(a - b) <= e;

// températures d'ébullition sous 1,013 bar (valeurs de référence)
ok(pres(M.teb('eau'), 100.0, 0.2), `eau ${M.teb('eau')}`);
ok(pres(M.teb('toluene'), 110.6, 0.5), 'toluène');
ok(pres(M.teb('chlorobenzene'), 131.7, 0.6), 'chlorobenzène');
ok(pres(M.teb('octane'), 125.7, 0.6), 'octane');
ok(pres(M.teb('ethanol'), 78.3, 0.5), 'éthanol');
// eau à 40 °C : P* ≈ 74 mbar ; eau sous 74 mbar : 40 °C
ok(pres(M.psat('eau', 40) * 1000, 73.8, 1), 'P*(eau, 40 °C)');
// hétéroazéotropes avec l'eau (littérature 84,1 ; 90,2 ; 89,6 °C)
ok(pres(M.tHetero('toluene'), 84.1, 0.6), `toluène-eau ${M.tHetero('toluene')}`);
ok(pres(M.tHetero('chlorobenzene'), 90.2, 1.0), 'chlorobenzène-eau');
ok(pres(M.tHetero('octane'), 89.6, 0.6), 'octane-eau');
// distillat toluène-eau ≈ 80 % de toluène en masse (littérature : environ 80 %)
ok(pres(M.vapeurH('toluene').wOrg, 0.80, 0.02), `w toluène ${M.vapeurH('toluene').wOrg}`);
// la température d'ébullition du mélange est inférieure aux deux températures d'ébullition, à toute pression
for (const org of M.ORGANIQUES) for (const P of [0.07, 0.1, 0.2, 0.5, 1.01325]) {
  const H = M.vapeurH(org, P);
  ok(H.T < M.teb('eau', P) && H.T < M.teb(org, P), `T_H < Teb ${org} ${P}`);
  ok(pres(H.pe + H.po, P, 1e-6), 'somme des pressions');
  const d = M.diagramme(org, P);
  ok(pres(d.gauche[0].y, H.y, 1e-6) && pres(d.droite[0].y, H.y, 1e-6), 'les deux courbes se rejoignent au point H');
  ok(pres(d.gauche.at(-1).y, 0, 1e-6) && pres(d.droite.at(-1).y, 1, 1e-6), 'extrémités 0 et 1');
  for (let i = 1; i < d.gauche.length; i++) ok(d.gauche[i].y <= d.gauche[i - 1].y + 1e-12 && d.droite[i].y >= d.droite[i - 1].y - 1e-12, 'monotonie');
}
// Teb croît avec P
for (const id of ['eau', 'toluene', 'ethanol']) for (let P = 0.07; P < 1; P += 0.05) ok(M.teb(id, P + 0.05) > M.teb(id, P), `Teb croissant ${id}`);
// domaines
ok(M.domaine('toluene', M.P0, 0.5, 70) === 'deux liquides non miscibles', 'sous le palier');
ok(M.domaine('toluene', M.P0, 0.5, 120) === 'vapeur seule', 'au-dessus');
ok(M.domaine('toluene', M.P0, 0.05, 95) === 'vapeur et eau liquide', 'côté eau');
// distillation : palier puis montée ; masses conservées ; jamais négatives
for (const org of M.ORGANIQUES) for (const contenu of ['mel', 'eau', 'org']) for (const P of [0.07, 0.3, M.P0]) {
  const s = M.distiller({ org, P, contenu });
  const im0 = s.images[0];
  for (const im of s.images) { ok(im.me >= 0 && im.mo >= 0, 'masses ≥ 0'); ok(pres(im.me + im.mo + im.de + im.dO, im0.me + im0.mo, 1e-6), 'conservation'); }
  if (contenu === 'mel') {
    const premier = s.images[1];
    ok(pres(premier.T, s.H.T, 1e-9), 'palier');
    ok(pres(premier.dO / (premier.dO + premier.de), s.H.wOrg, 1e-6), 'composition du distillat');
  }
}
const s = M.distiller({ org: 'toluene' });
const fin = s.images.filter(im => !im.vide).at(-1);
ok(pres(fin.T, M.teb('eau'), 1e-6), 'après épuisement du toluène : 100 °C');
// défis
const rnd = M.mulberry32(3);
for (let i = 0; i < 3000; i++) {
  const d = M.tirageTeb(rnd); ok(Number.isFinite(d.vrai) && d.vrai > 20 && d.vrai < 140, `Teb défi ${d.id} ${d.P} ${d.vrai}`);
  const e = M.tirageEntr(rnd); ok(Number.isFinite(e.vrai) && e.vrai > 0, 'entraînement fini');
}
console.log(`${n - ko} / ${n} vérifications réussies`);
if (ko) process.exit(1);
