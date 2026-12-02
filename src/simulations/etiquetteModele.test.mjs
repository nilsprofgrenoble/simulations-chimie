import * as M from './etiquetteModele.js';
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC', m); process.exitCode = 1; } };
ok(M.IDP.length === 9, 'neuf pictogrammes');
for (const [c, [t, g]] of Object.entries(M.HTXT)) { ok(t.endsWith('.') && M.PICTOS[g], `H ${c}`); const s = M.serieH(c); ok([2, 3, 4].includes(s), `série H ${c}`); }
for (const [c, t] of Object.entries(M.PTXT)) { ok(t.length > 10 && M.FAMILLES_P[M.serieP(c)], `P ${c}`); }
for (const [k, p] of Object.entries(M.PRODUITS)) {
  ok(JSON.stringify(M.hPictos(p.h)) === JSON.stringify([...p.pictos].sort()), `pictogrammes de ${k} = ceux des mentions H (${M.hPictos(p.h)} / ${p.pictos})`);
  p.h.forEach(h => ok(M.HTXT[h], `H connu ${k} ${h}`)); p.p.forEach(c => ok(M.PTXT[c], `P connu ${k} ${c}`));
  ok(['Danger', 'Attention'].includes(p.mention), `mention ${k}`);
  // règles de la mention : Danger si une mention grave (inflammable cat. 1-2, comburant, corrosion cutanée, toxique, aspiration, organes)
  const grave = p.h.some(h => ['H220', 'H225', 'H270', 'H272', 'H304', 'H314', 'H370', 'H301+H311+H331'].includes(h));
  ok(grave === (p.mention === 'Danger'), `mention ${k} : ${p.mention}`);
  // conseils de stockage : un produit inflammable (H220, H225) porte un conseil P210 ; un comburant solide (H272) P220
  if (p.h.some(h => h === 'H225' || h === 'H220' || h === 'H226')) ok(p.p.includes('P210'), `P210 ${k}`);
  if (p.h.some(h => h === 'H272' || h === 'H270')) ok(p.p.includes('P220'), `P220 ${k}`);
  if (p.h.includes('H410')) ok(p.p.includes('P273'), `P273 ${k}`);
  if (p.h.includes('H314')) ok(p.p.includes('P280') && p.p.includes('P305+P351+P338'), `P280 et rinçage ${k}`);
  ok(M.sousClef(k) === p.pictos.includes('GHS06'), `sous clef ${k}`);
}
// stockage
for (const [a, b] of M.PAIRES_STOCK) { ok(M.incompat(a, b) === M.incompat(b, a), `symétrie ${a} ${b}`); }
ok(M.incompat('ethanol', 'kmno4') === 'oxy' && M.incompat('hcl', 'soude') === 'acbase' && M.incompat('ethanol', 'acetone') === null && M.incompat('hcl', 'ethac') === null, 'règles de stockage');
ok(M.incompat('h2', 'o2') === 'oxy' && M.incompat('kmno4', 'agno3') === null, 'gaz et comburants');
const nb = { oxy: 0, acbase: 0, aucune: 0 }; for (const [a, b] of M.PAIRES_STOCK) nb[M.incompat(a, b) || 'aucune']++;
ok(nb.oxy >= 3 && nb.acbase >= 2 && nb.aucune >= 3, 'paires variées');
const N = Number(process.env.TIRAGES_N || 500);
for (let i = 0; i < N; i++) {
  const d = M.tiragePicto(); ok(d.opts.length === 4 && new Set(d.opts).size === 4 && d.opts.includes(d.bonne), 'options picto');
  ok(M.diagPicto(d, d.bonne).ok && !M.diagPicto(d, d.opts.find(x => x !== d.bonne)).ok, 'diag picto'); ok(M.PRODUITS[d.k].pictos.includes(d.g), 'picto du produit');
  const s = M.tirageStockage(); ok(s.opts.length === 3 && s.opts.includes(s.bonne), 'options stockage'); ok(M.diagStockage(s, s.bonne).ok && !M.diagStockage(s, s.opts.find(x => x !== s.bonne)).ok, 'diag stockage');
  ok(s.a !== s.b, 'deux produits');
}
console.log(`etiquetteModele OK (${n} vérifications)`);
