// node src/simulations/protoSynModele.test.mjs
import * as M from './protoSynModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
ok(Math.abs(M.n_AS - 0.0362) < 1e-9 && Math.abs(M.n_ANH - 0.0741) < 1e-9, 'quantités ' + M.n_AS + ' ' + M.n_ANH);
ok(M.n_AS < M.n_ANH, 'acide salicylique limitant (1 : 1)');
ok(Math.abs(M.ETA - 0.7513) < 0.002, 'rendement ' + M.ETA);
ok(Number.isNaN(M.rendement(1, 0, 180)) && Number.isNaN(M.rendement(-1, 1, 180)), 'pas de division par zéro ni de masse négative');
const base = M.atelier();
ok(base.eta < 1 && base.eta > 0.7 && base.pur && base.sec, 'atelier par défaut ' + base.eta);
ok(M.atelier({ sechage: 'incomplet' }).eta > 1, 'humide : > 100 %');
ok(M.atelier({ rincage: 'tiede' }).eta < base.eta && M.atelier({ recrist: 'exces' }).eta < M.atelier({ rincage: 'tiede' }).eta, 'pertes');
ok(!M.atelier({ recrist: 'sans' }).pur && M.atelier({ recrist: 'sans' }).ccm === 2, 'impur');
ok(Number.isFinite(M.atelier({ rincage: 'zzz' }).eta), 'choix inconnu sans NaN');
for (const s of M.SITUATIONS) ok(M.MONTAGES[s.m], 'situation ' + s.id);
ok(new Set(M.SITUATIONS.map(s => s.m)).size === M.ORDRE_MONTAGES.length, 'chaque montage a une situation');
ok(M.PROTOCOLE.length === M.ETAPES_ATELIER.length, 'protocole et atelier alignés');
// montages : construction complète dans l’ordre du plan, et dans un ordre « au hasard » compatible ; refus des intrus
const r = M.hasard(11);
for (const k of M.ORDRE_MONTAGES) {
  const P = M.planMontage(k);
  ok(P.ref.length === P.etapes.length, k + ' référence complète');
  ok(P.etapes.every(e => e.hote === null || e.hote < e.i), k + ' hôtes avant');
  for (let essai = 0; essai < 200; essai++) {
    let faites = [], tours = 0;
    while (faites.length < P.etapes.length && tours++ < 500) {
      const v = P.proposees[Math.floor(r() * P.proposees.length)];
      const res = M.essayer(P, faites, v);
      if (res.ok) { ok(!faites.includes(res.etape) && P.etapes[res.etape].v === v, k + ' étape valide'); faites = [...faites, res.etape]; }
      else ok(typeof res.raison === 'string' && res.raison.length > 10, k + ' raison ' + v);
    }
    ok(faites.length === P.etapes.length, k + ' montage terminé');
  }
  for (const v of Object.keys(P.intrus)) { const res = M.essayer(P, [], v); ok(!res.ok && res.raison.length > 20, k + ' intrus ' + v + ' : ' + res.raison); }
  ok(Object.keys(P.intrus).length >= 2, k + ' au moins deux intrus');
}
const vus = {}, places = [0, 0, 0, 0], causes = {};
for (let i = 0; i < 3000; i++) {
  const d = M.tirageMontage(r);
  ok(d.options.length === 4 && new Set(d.options).size === 4 && d.options.filter(o => o === d.bon).length === 1, 'défi montage options');
  ok(M.SITUATIONS.find(s => s.id === d.sit).m === d.bon, 'défi montage cohérent');
  places[d.options.indexOf(d.bon)]++; vus[d.sit] = 1;
  const e = M.tirageEcart(r); causes[e.cause] = 1;
  ok(e.options.length === 4 && e.options.includes(e.cause) && M.OBS[e.cause].length >= 2, 'défi écart');
  if (e.cause === 'humide') ok(e.eta > 1, 'humide > 100 % : ' + e.eta); else ok(e.eta < 0.95, 'autre cause < 95 %');
}
ok(Object.keys(vus).length === M.SITUATIONS.length && Object.keys(causes).length === 4, 'toutes les situations et causes tirées');
ok(Math.max(...places) < 0.3 * 3000, 'bonne réponse répartie ' + places);
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
