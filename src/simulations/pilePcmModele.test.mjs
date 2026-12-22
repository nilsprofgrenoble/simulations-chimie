import * as M from './pilePcmModele.js';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 8) console.log('ÉCHEC', m); } };
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
// exemple du parcours : Cu²⁺ limitant, n(e⁻) = 0,010 mol, Q = 965 C, 193 000 s
const e = M.autonomie('zn', 'cu', M.EX.nIon, M.EX.nMet, M.EX.i);
ok(e.limitant === 'ion' && near(e.ne, 0.010) && near(e.Q, 965) && near(e.dt, 193000), 'exemple du parcours');
ok(near(2.0 / M.METAUX.zn.M, M.EX.nMet, 0.02), 'lame de zinc de 2,0 g'); ok(M.AA.cap / M.AA.i === 10, 'pile AA : 10 h');
ok(M.tensionLue('zn', 'cu', 'd') === 1.10 && M.tensionLue('zn', 'cu', 'g') === -1.10, 'Daniell 1,10 V');
// équations équilibrées en atomes et en charge
const ch = s => { const m = s.match(/([²³]?)([⁺⁻])$/); return m ? (m[2] === '⁺' ? 1 : -1) * ({ '²': 2, '³': 3 }[m[1]] || 1) : 0; };
const bil = c => c.reduce((o, [k, x]) => { const el = x.replace(/[²³⁺⁻]/g, ''); if (el !== 'e') o[el] = (o[el] || 0) + k; o.q += k * ch(x); return o; }, { q: 0 });
for (const a of M.ORDRE) {
  for (const q of [M.oxydation(a), M.reduction(a)]) ok(JSON.stringify(Object.entries(bil(q.g)).sort()) === JSON.stringify(Object.entries(bil(q.d)).sort()), 'demi-équation ' + a);
  for (const b of M.ORDRE) if (a !== b) {
    const { moins, plus } = M.poles(a, b), q = M.bilan(moins, plus);
    ok(JSON.stringify(Object.entries(bil(q.g)).sort()) === JSON.stringify(Object.entries(bil(q.d)).sort()), 'bilan ' + a + b);
    ok(M.tensionLue(a, b, 'g') === -M.tensionLue(a, b, 'd') && M.tensionVide(a, b) > 0, 'signes ' + a + b);
  }
}
for (let i = 0; i < 4000; i++) {
  const d = M.defiAutonomie(), r = M.reste(d, d.moins, d.plus, d.nIon, d.nMet, 1);
  ok(near(d.Q, Math.min(d.neIon, d.neMet) * 96500) && near(d.dt * d.i, d.Q), 'Q et durée'); ok(Math.max(d.neIon, d.neMet) / d.ne >= 1.5, 'limitant net');
  ok(near(Math.min(r.nIon, r.nMet), 0) && r.nIon >= 0 && r.nMet >= 0, 'un réactif épuisé'); ok(d.dt > 1e4 && d.dt < 4e6, 'durée plausible ' + d.dt);
  const p = M.defiPolarite(); ok(p.cotePlus !== p.coteMoins && p.lu !== 0 && (p.lu > 0) === (p.borneV === p.cotePlus), 'signe lu');
}
console.log(bad ? `${bad} échec(s) sur ${n}` : `OK : ${n} vérifications`); process.exit(bad ? 1 : 0);
