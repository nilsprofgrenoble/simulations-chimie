// Test du modèle de la sim 384 (bain chauffé régulé) : loi statique, régulations P, PI et TOR, critères de performance, bornes du défi PI.
import * as M from './regulBainModele.js';
const ok = (c, m) => { if (!c) { console.log('ÉCHEC', m); process.exitCode = 1; } };
const proche = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} : ${a} au lieu de ${b}`);
proche(M.gain(4), 0.5, 1e-12, 'gain statique');
const pf = M.pointPF({ c: 45, Kp: 10, Ta: 20, k: 4 });
proche(pf.T, 245 / 6, 1e-9, 'T au point de fonctionnement'); proche(pf.ES, 45 - 245 / 6, 1e-9, 'écart statique');
// P : la valeur stabilisée de la simulation est celle de la loi statique
const rp = M.criteres(M.simuler({ mode: 'p', c0: 40, c1: 50, Kp: 10, duree: 3600 }));
proche(rp.Tf, M.pointPF({ c: 50, Kp: 10, Ta: 20, k: 4 }).T, 0.05, 'P : valeur stabilisée'); ok(rp.t5 != null && rp.t5 / 60 < 12, 'P : temps de réponse');
// PI : écart nul pour Ti raisonnable ; Ti petit : dépassement ; Ti grand : lent
const pi = Ti => M.criteres(M.simuler({ mode: 'pi', c0: 40, c1: 50, Kp: 10, Ti, duree: 3600 }));
proche(pi(400).ES, 0, 0.1, 'PI : écart nul'); ok(pi(150).D1 > 10, 'PI : Ti petit dépasse'); ok(pi(1400).t5 / 60 > pi(600).t5 / 60, 'PI : Ti grand ralentit');
ok(pi(400).D1 < 5 && pi(400).t5 / 60 < 12, 'PI Ti = 400 s : cahier des charges du défi');
// TOR : un seuil commute beaucoup plus que deux seuils ; la température oscille autour de la consigne
const tor = (b, h) => M.criteres(M.simuler({ mode: 'tor', c0: 40, c1: 50, bas: b, haut: h, duree: 3600 }));
ok(tor(50, 50).parHeure > 5 * tor(49, 51).parHeure, 'TOR : un seuil commute bien plus'); ok(tor(49, 51).Tmin < 50 && tor(49, 51).Tmax > 50, 'TOR : oscillation');
// perturbation : P garde un écart, PI revient à la consigne
const pert = mode => M.criteres(M.simuler({ mode, c0: 50, c1: 50, Ta0: 20, Ta1: 10, Kp: 10, Ti: 400, duree: 3600 }));
proche(pert('p').Tf, M.pointPF({ c: 50, Kp: 10, Ta: 10, k: 4 }).T, 0.05, 'P perturbé'); proche(pert('pi').Tf, 50, 0.2, 'PI perturbé');
// procédé seul : tend vers la loi statique
const o = M.simulerOuvert({ Y: 50, duree: 7200 });
proche(o.images[o.images.length - 1].T, M.tEq(50, 20, 4), 0.05, 'procédé seul');
if (!process.exitCode) console.log('regulBainModele : OK');
