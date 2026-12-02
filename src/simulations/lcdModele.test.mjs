import * as M from './lcdModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
for (let P = 0; P < 180; P += 5) {
  const cr = M.chaine({ angleP: P, angleA: M.mod180(P + 90), rot: 90 }), ss = M.chaine({ angleP: P, angleA: M.mod180(P + 90), rot: 0 });
  ok(cr.statut === 'claire' && Math.abs(cr.I - 0.5) < 1e-9, `croisés sans tension claire P=${P}`); ok(ss.statut === 'sombre' && ss.I < 1e-9, `croisés sous tension sombre P=${P}`);
  const pa = M.chaine({ angleP: P, angleA: P, rot: 90 }), pt = M.chaine({ angleP: P, angleA: P, rot: 0 });
  ok(pa.statut === 'sombre', `parallèles sans tension sombre P=${P}`); ok(pt.statut === 'claire', `parallèles sous tension claire P=${P}`);
  ok(M.etatZone(P, P + 90, false) === 'claire' && M.etatZone(P, P + 90, true) === 'sombre', 'etatZone');
  ok(M.chaine({ angleP: P, angleA: 3, rot: 0, cristal: false }).sortie === M.mod180(P), 'sans cristal');
  const r = M.chaine({ angleP: P, angleA: M.mod180(P + 90), rot: 0, cristal: false }); ok(r.statut === 'sombre', 'filtres croisés sans cristal : extinction');
}
for (const d of Object.keys(M.CHIFFRES)) { ok(M.segmentsDe(d).every(s => M.SEGMENTS.includes(s)), 'segments valides ' + d); ok(new Set(M.segmentsDe(d)).size === M.nbSegments(d), 'sans doublon ' + d); }
ok(M.nbSegments(8) === 7 && M.nbSegments(1) === 2 && M.nbSegments(7) === 3, 'comptes');
ok(new Set(Object.values(M.CHIFFRES)).size === 10, 'chiffres distincts');
for (let k = 0; k < 500; k++) {
  const d = M.tirageDefiSeg(); ok(M.diagDefiSeg(d, M.segmentsDe(d.d)).ok, 'bonne réponse ' + d.d); ok(!M.diagDefiSeg(d, []).ok && !M.diagDefiSeg(d, M.SEGMENTS).ok || d.d === 8, 'refus');
  const a = M.tirageDefiAna(); ok(M.diagDefiAna(a, a.th).ok && M.diagDefiAna(a, a.th + 180).ok && M.diagDefiAna(a, a.th + 6).ok, 'ana ok'); ok(!M.diagDefiAna(a, a.th + 90).ok && !M.diagDefiAna(a, a.th + 20).ok, 'ana refus');
  ok(M.etatZone(a.th, a.th, false) === 'sombre', 'la bonne réponse rend la zone sans tension sombre');
}
console.log(`lcdModele OK (${n} vérifications)`);
