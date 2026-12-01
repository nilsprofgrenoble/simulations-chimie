import * as M from './tuyModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
const pres = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
ok(pres(M.f1De('ouvert', 0.5), 340) && pres(M.f1De('ferme', 0.5), 170), 'f1 ouvert / fermé');
for (const L of [0.2, 0.5, 1]) { ok(pres(M.f1De('ferme', L) * 2, M.f1De('ouvert', L)), 'fermé : octave sous l’ouvert'); for (const type of ['ouvert', 'ferme']) for (const h of M.rangsPossibles(type)) ok(pres(M.fMode(type, h, L) * M.lambdaMode(type, h, L), M.V_SON), 'v = λ f'); }
ok(M.rangsPossibles('ferme').join() === '1,3,5,7,9,11' && M.rangsPossibles('ouvert', 4).join() === '1,2,3,4', 'rangs');
// conditions aux limites : fermé = nœud en x = 0, ouvert = ventre en x = L ; ouvert : ventres aux deux bouts
for (const L of [0.3, 0.8]) for (const h of [1, 3, 5, 7]) { ok(Math.abs(M.amplitude('ferme', h, 0, L)) < 1e-12, 'nœud côté fermé'); ok(pres(Math.abs(M.amplitude('ferme', h, L, L)), 1), 'ventre côté ouvert'); }
for (const L of [0.3, 0.8]) for (let h = 1; h <= 6; h++) { ok(pres(Math.abs(M.amplitude('ouvert', h, 0, L)), 1) && pres(Math.abs(M.amplitude('ouvert', h, L, L)), 1), 'ventres aux deux extrémités'); }
// nœuds et ventres : positions où l’amplitude s’annule / est maximale ; nombres
for (const type of ['ouvert', 'ferme']) for (const h of M.rangsPossibles(type)) for (const L of [0.4, 0.9]) {
  for (const x of M.noeuds(type, h, L)) ok(Math.abs(M.amplitude(type, h, x, L)) < 1e-9, `nœud ${type} ${h}`);
  for (const x of M.ventres(type, h, L)) ok(pres(Math.abs(M.amplitude(type, h, x, L)), 1), `ventre ${type} ${h}`);
  ok(M.noeuds(type, h, L).length + M.ventres(type, h, L).length === (type === 'ouvert' ? 2 * h + 1 : h + 1), 'nombre de nœuds + ventres');
}
ok(M.spectre('ferme', 8).filter((a, i) => (i + 1) % 2 === 0).every(a => a === 0) && M.spectre('ouvert', 8).every(a => a > 0), 'spectre : impairs seulement pour le fermé');
for (const c of M.COMBOS_LONGUEUR) { ok(Math.abs(M.f1De(c.type, c.Lcm / 100) - c.f) < 0.5, `combo ${c.type} ${c.f}`); ok(c.Lcm >= 20 && c.Lcm <= 100, 'plage du curseur'); ok(M.diagLongueur(c, c.Lcm).ok && M.diagLongueur(c, c.Lcm * 1.05).ok && !M.diagLongueur(c, c.Lcm * 1.2).ok, 'tolérance'); }
for (let i = 0; i < 500; i++) { const t = M.tirageVentres(); ok(pres(M.fMode(t.type, t.h, t.L), t.f) && t.f <= 2000 && t.L <= M.REGLAGES.Lscene && t.L >= 0.2, `tirage ${t.type} ${t.h}`);
  ok(M.diagF1(t, String(t.f1)).ok && M.diagF1(t, String(t.f1 * 1.02)).ok && !M.diagF1(t, String(t.f)).ok && !M.diagF1(t, 'abc').ok, 'diagF1');
  ok(M.ventres(t.type, t.h, t.L).length === t.nv, 'nombre de ventres'); }
console.log(`tuyModele OK (${n} vérifications)`);
