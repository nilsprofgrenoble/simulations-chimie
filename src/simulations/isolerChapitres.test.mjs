// Test du moteur « Isoler une grandeur » par chapitre (node src/simulations/isolerChapitres.test.mjs)
import assert from 'node:assert/strict';
import { SPECS, creerFormule, lireSpec, isoler, aIsoler } from './isolerChapitres.js';
const melange = t => [...t].sort(() => Math.random() - 0.5);
const alea = (a, b, cs = 3) => Number((a + Math.random() * (b - a)).toPrecision(cs));
const csDe = x => String(x).replace(/^0\.0*|\./g, '').replace(/e.*/, '').length || 1;
const nb = (x, cs) => String(Number(x.toPrecision(cs))).replace('.', ',');
const H = { melange, alea, nb, csDe };
let n = 0;
// quelques expressions attendues
const f1 = creerFormule('U = R·I | U V ; R Ω 10 1000 ; I A 0.05 2', H);
assert.equal(f1.iso.find(i => i.cible === 'R').bonne, 'R = frac(U|I)'); n++;
assert.equal(f1.iso.find(i => i.cible === 'U').bonne, 'U = R·I'); n++;
const f2 = creerFormule('E = m·v²/2 | E J ; m kg 0.1 50 ; v m·s⁻¹ 1 30', H);
assert.equal(f2.iso.find(i => i.cible === 'm').bonne, 'm = frac(2·E|v²)'); n++;
assert.equal(f2.iso.find(i => i.cible === 'v').bonne, 'v = sqrt(frac(2·E|m))'); n++;
const f3 = creerFormule('N = 16·t_R²/w² | N - ; t_R min 2 20 ; w min 0.1 1', H);
assert.equal(f3.iso.find(i => i.cible === 'w').bonne, 'w = sqrt(frac(16·t_R²|N))'); n++;
// avec conversions : la donnée affichée × facteur = valeur utilisée
const fc = creerFormule('P = U·I | P W ; U V 1.5 12 ; I A 0.05 2', H).iso[0].gen(true);
assert.ok(fc.conversions.length >= 1 && fc.conversions.every(c => Math.abs(c.v * c.f - fc.si[c.sym]) < 1e-9 * Math.abs(fc.si[c.sym]))); n++;
// toutes les relations : exposants cohérents, bonne unique, valeurs cohérentes avec l'énoncé
let nbRel = 0, nbIso = 0;
for (const [ch, liste] of Object.entries(SPECS)) for (const s of liste) {
  const f = creerFormule(s, H), spec = lireSpec(s); nbRel++;
  assert.ok(f.iso.length >= 2, `${ch} : ${s} : au moins deux grandeurs isolables`);
  assert.ok(aIsoler(f).length >= 1, `${ch} : ${s} : au moins une grandeur à isoler`);
  assert.ok(aIsoler(f).every(i => i.cible !== spec.gauche), `${ch} : ${s} : la grandeur demandée ne doit pas être déjà isolée à gauche du « = »`);
  for (const it of f.iso) {
    nbIso++;
    assert.equal(new Set([it.bonne, ...it.faux]).size, 3, `${ch} : ${s} → ${it.cible} : 3 propositions distinctes (${it.bonne} | ${it.faux})`);
    for (let k = 0; k < 200; k++) {
      const g = it.gen(k % 2 === 1);
      assert.ok(isFinite(g.vrai) && g.vrai !== 0, `${ch} : ${s} → ${it.cible} : réponse finie non nulle`);
      assert.ok(!/NaN|undefined|Infinity/.test(g.calc), `${ch} : ${it.cible} calc ${g.calc}`);
      // refaire le calcul depuis l'énoncé : on relit les données affichées et on applique la relation de départ
      const v = { ...g.si }; v[it.cible] = g.vrai;
      for (const j of spec.ordre) if (/^(\d+(?:[.,]\d+)?|π|ln2)$/.test(j)) v[j] = j === 'π' ? Math.PI : j === 'ln2' ? Math.LN2 : Number(j.replace(',', '.'));
      const droite = spec.ordre.slice(1).reduce((a, j) => a * Math.pow(v[j], spec.p[j]), 1);
      assert.ok(Math.abs(droite - v[spec.gauche]) <= 0.004 * Math.abs(v[spec.gauche]) + 1e-15, `${ch} : ${s} → ${it.cible} : relation non vérifiée (${droite} ≠ ${v[spec.gauche]})`);
    }
  }
}
console.log(`OK : ${nbRel} relations, ${nbIso} grandeurs isolables, ${Object.keys(SPECS).length} chapitres, ${n} contrôles ciblés`);
