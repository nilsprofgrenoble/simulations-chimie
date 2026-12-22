// Contrôle du modèle de la sim 467 : node src/simulations/sti1ChaleurModele.test.mjs
import * as M from './sti1ChaleurModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; if (ko < 20) console.error('✗ ' + m); } };
const pres = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
// Valeurs du parcours guidé (recalculées à la main)
ok(pres(M.deltaU(0.2, M.C_EAU, 20, 0), -16720), 'ΔU boisson');
ok(pres(M.chaleurFusion(0.03), 10020), 'fonte 30 g');
const a = M.melange({ mb: 0.2, tb: 20, mg: 0.03 });
ok(a.etat === 'tout' && Math.abs(a.tf - 6.968) < 0.005, 'tf 30 g ' + a.tf);
const b = M.melange({ mb: 0.2, tb: 20, mg: 0.08 });
ok(b.etat === 'partiel' && b.tf === 0 && Math.abs(b.mFondue - 0.05006) < 1e-4, 'partiel 80 g');
// Sur toute la plage des réglages : jamais de gel, énergie conservée, courbes cohérentes
const [mb0, mb1] = M.BORNES.mb, [tb0, tb1] = M.BORNES.tb;
for (let mb = mb0; mb <= mb1 + 1e-9; mb += 0.025) for (let tb = tb0; tb <= tb1; tb++) for (let k = M.BORNES.n[0]; k <= M.BORNES.n[1]; k++) for (let tg = M.BORNES.tg[0]; tg <= 0; tg += 2) {
  const x = M.melange({ mb, tb, mg: k * M.BORNES.mGlacon, tg });
  ok(x.etat !== 'gel', `gel ${mb} ${tb} ${k} ${tg}`);
  // bilan : énergie cédée par la boisson = énergie reçue par la glace puis l'eau de fonte
  const recu = x.mg * M.C_GLACE * (0 - tg) + x.mFondue * M.L_FUS + x.mFondue * M.C_EAU * Math.max(x.tf, 0);
  ok(pres(x.transfert, recu, 1e-9), 'bilan');
  const fin = M.instant(x, x.transfert);
  ok(pres(fin.tBoisson, x.tf, 1e-6) || Math.abs(fin.tBoisson - x.tf) < 1e-6, 'fin boisson');
  if (x.etat === 'tout') ok(Math.abs(fin.tGlace - x.tf) < 1e-6 && fin.fraction > 0.999999, 'fin eau de fonte');
  let prevB = Infinity, prevG = -Infinity, prevF = -1;
  for (let i = 0; i <= 20; i++) { const s = M.instant(x, x.transfert * i / 20); ok(s.tBoisson <= prevB + 1e-9 && s.tGlace >= prevG - 1e-9 && s.fondue >= prevF - 1e-12 && s.tBoisson >= s.tGlace - 1e-6, 'monotonie'); prevB = s.tBoisson; prevG = s.tGlace; prevF = s.fondue; }
}
let g = 0; const r = () => ((g = (g * 9301 + 49297) % 233280) / 233280);
for (let i = 0; i < 2000; i++) { const t = M.tirageEtat(r), m = M.tirageMasse(r); ok(t.etat !== 'gel' && Math.abs(t.dispo - t.fonte) > 0.1 * t.fonte, 'défi état'); ok(m.etat === 'partiel' && m.mRestante >= 0.01, 'défi m'); }
console.log(ko ? `✗ ${ko} échec(s) sur ${n}` : `✓ ${n} vérifications`);
process.exit(ko ? 1 : 0);
