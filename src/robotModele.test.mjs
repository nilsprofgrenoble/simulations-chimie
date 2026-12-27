// node src/robotModele.test.mjs
import assert from 'node:assert/strict';
import * as R from './robotModele.js';
const arrondi = t => t.map(v => Math.round(v * 1e6) / 1e6);
for (const P of Object.values(R.PROTOCOLES)) {
  const cartes = R.cartesDe(P); assert.equal(cartes.length, 10);
  assert(R.juger(P, P.bon).ok, P.cle); assert(!R.juger(P, P.bon).conseil);
  // sans l'une des cartes du bon protocole, il manque quelque chose (sauf le remplissage aux trois quarts d'une dilution, seulement conseillé)
  for (const c of P.bon) { const j = R.juger(P, P.bon.filter(x => x !== c)); if (c === 'eau' || (P.forme === 'dilution' && c === 'agiter')) assert(j.ok && j.conseil); else if (c === 'verser') assert(j.ok); /* rincer entraîne tout le solide : juste aussi */ else assert(!j.ok && j.fautes.length, `${P.cle} sans ${c}`); }
  assert(!R.juger(P, P.panne).ok); assert(!R.juger(P, []).ok);
  const l = R.reussis(P); assert(l.length); 
  for (const p of l) {
    assert(p.indexOf('retourner') > p.indexOf('boucher') && p.indexOf('boucher') > p.indexOf('completer'));
    if (P.forme === 'dilution') assert(p.indexOf('becher') < p.indexOf('rincerPipette') && p.indexOf('rincerPipette') < p.indexOf('prelever') && p.indexOf('prelever') < p.indexOf('vider') && p.indexOf('vider') < p.indexOf('completer') && !p.includes('rincerFiole'));
    else assert(p.indexOf('tarer') < p.indexOf('peser') && p.indexOf('peser') < p.indexOf('rincer') && p.indexOf('rincer') < p.indexOf('completer') && p.indexOf('agiter') < p.indexOf('completer'), p.join('>'));
  }
  console.log(P.cle, l.length, 'programmes réussis');
  // au hasard : jamais de NaN, une faute est toujours expliquée, le codage rend le même programme
  for (let i = 0; i < 30000; i++) {
    const p = [...cartes].sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 11)), j = R.juger(P, p);
    const e = R.executer(P, p).at(-1)?.etat; if (e) for (const v of [e.vol, e.n, e.mix, e.solide]) assert(Number.isFinite(v) && v >= 0);
    assert(j.ok || j.fautes.length, p.join('>')); for (const f of j.fautes) assert(R.FAUTES[f], f);
    assert.deepEqual(R.decoderProgramme(P, arrondi(R.coderProgramme(P, p))), p);
  }
}
for (const a of R.ROBOTS) { const b = R.bilanRobot(a, R.exemplesRobot(a)); assert(b.total === 24 && b.reussis > 0 && b.reussis < 24 && b.programmes[0].ok && b.fautes.length); }
console.log('robotModele : OK');
