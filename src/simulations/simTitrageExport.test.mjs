// Tests de l'export du simulateur de titrages vers le tableur : node src/simulations/simTitrageExport.test.mjs
import { feuille, texteTabule, tableau, LIGNES_MESURES, lireMesuresCollees } from './simTitrageExport.js';
import { reprendreMesuresArduino, CLE_ARDUINO } from '../passerelleArduino.js';
import { depuisFeuilles, ajouterFeuilles, classeurVide } from './tableurClasseur.js';
import { calculer } from './tableurCalculs.js';
import { calculerGraphique } from './tableurGraphiques.js';
import { idsRanges, COURANTS, ONGLETS } from './simTitrageRayons.js';
import { encoderTitrage, decoderTitrage, EXEMPLES, etatExemple } from './simTitrageExemples.js';
import { REACTIFS, reactif } from './simChimie.js';

let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const p = { becher: [{ id: 'phosphorique-0', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };

const t = tableau(p, 25, { pas: 0.1 });
ok(t.lignes.length === 251, `251 lignes pour 25 mL au pas de 0,1 (${t.lignes.length})`);
ok(t.titres[0] === 'V (mL)' && t.titres[1] === 'pH simulé', 'titres');
ok(t.titres.includes('% H₂PO₄⁻') && t.titres.includes('% PO₄³⁻'), 'colonnes des espèces');
ok(Math.abs(t.lignes[250][0] - 25) < 1e-9, 'dernier volume 25 mL');
ok(tableau(p, 25, { pas: 0.5, derivee: false, especes: false }).titres.length === 2, 'colonnes au choix');

const fe = feuille(p, 25, { pas: 0.1 }, '17/12/2026');
ok(fe.c.A1.startsWith('Simulation') && fe.c.A2.startsWith('Bécher') && fe.c.A4.startsWith('Hypothèses'), 'en-tête lisible');
ok(fe.c.A5.includes('Martell'), 'source des constantes écrite');
ok(fe.c.A9 === '0' && fe.c.A10 === '0,1', 'volumes en virgule décimale');

// dépôt → reprise par le tableur (même chemin que la page Arduino)
const stock = new Map(); const st = { getItem: k => stock.get(k) ?? null, setItem: (k, v) => stock.set(k, v), removeItem: k => stock.delete(k) };
st.setItem(CLE_ARDUINO, JSON.stringify({ v: 1, t: Date.now(), titre: 'Titrage simulé', source: 'simulation', feuilles: [fe] }));
const r = reprendreMesuresArduino(st);
ok(r && r.source === 'simulation' && r.feuilles.length === 1, 'reprise du dépôt');
ok(r.feuilles[0].gx && r.feuilles[0].gx.length === 1 && r.feuilles[0].gx[0].s.length === 2, 'graphique transporté');
ok(r.feuilles[0].f.A8 && r.feuilles[0].f.A8.b === 1, 'mise en forme transportée');
ok(!stock.has(CLE_ARDUINO), 'dépôt effacé après lecture');
ok(r.feuilles[0].nl >= 8 + LIGNES_MESURES, 'assez de lignes pour coller les mesures');

// dans un classeur vide puis à côté d'un onglet existant
const cl = depuisFeuilles(r.feuilles);
const o = cl.o[cl.ordre[0]];
ok(o.gx && o.gx.length === 1, 'graphique dans le classeur');
const base = classeurVide(); base.o[base.ordre[0]].c = { A1: 'V (mL)', B1: 'pH', A2: '0', B2: '2,1' };
const r2 = ajouterFeuilles(base, r.feuilles);
ok(r2.cl.ordre.length === 2 && r2.cl.o[r2.cl.ordre[0]].c.B2 === '2,1', 'onglet ajouté, mesures existantes gardées');
ok(r2.cl.o[r2.cl.ordre[1]].gx, 'graphique dans l’onglet ajouté');

// le graphique : courbe simulée tracée, mesures vides puis collées
let res = calculer(o.c, null, 'simulation'), g = calculerGraphique(o.gx[0], res);
ok(g.series[0].s.x.length === 251, `courbe simulée : ${g.series[0].s.x.length} points`);
ok(g.series[1].s.x.length === 0 && g.series[1].propre, 'série des mesures vide au départ, abscisse propre');
const colV = o.gx[0].s[1].px[0], colP = o.gx[0].s[1].p[0], c2 = { ...o.c };
[[0, 2.2], [2, 2.5], [4.9, 3.9], [5.2, 5.6], [8, 6.9]].forEach(([v, ph], i) => { c2[`${colV}${9 + i}`] = String(v).replace('.', ','); c2[`${colP}${9 + i}`] = String(ph).replace('.', ','); });
res = calculer(c2, null, 'simulation'); g = calculerGraphique(o.gx[0], res);
ok(g.series[1].s.x.length === 5 && g.series[1].s.y[3] === 5.6, 'mesures collées : 5 points sur le graphique');
ok(g.series[0].cy.nom.startsWith('pH simulé') && g.series[1].cy.nom.startsWith('pH mesuré'), 'noms des courbes');

// texte à tabulations
const tx = texteTabule(p, 25, { pas: 1 }, '17/12/2026').split('\n');
ok(tx[7].split('\t')[0] === 'V (mL)' && tx.length === 8 + 26, 'texte : en-tête, titres, 26 lignes');
ok(tx[8].split('\t')[1].includes(','), 'texte : virgule décimale');

// conductimétrie
const pc = { becher: [{ id: 'hcl', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } };
const fs = feuille(pc, 4, { pas: 0.1, grandeur: 'sigma' }, '17/12/2026');
ok(fs.c.A1.includes('conductimétrique') && fs.c.A4.includes('Kohlrausch') && fs.c.A5.includes('Vanýsek'), 'conductimétrie : en-tête');
ok(fs.c.C8 === 'σ simulée (mS/cm)', 'colonne σ : ' + fs.c.C8);
ok(fs.gx[0].s[0].p.startsWith('C8') && fs.gx[0].ty === 'σ (mS/cm)', 'graphique sur σ');
ok(Object.values(fs.c).includes('σ mesurée (mS/cm)'), 'colonne σ mesurée');
const tC = tableau(pc, 4, { pas: 1, sigma: true, corrige: true, derivee: false, especes: false });
ok(tC.titres[2].startsWith('σ corrigée') && Math.abs(tC.lignes[4][2] - tC.lignes[4][2]) === 0, 'σ corrigée de la dilution');
const tS = tableau(pc, 4, { pas: 1, sigma: true, derivee: false, especes: false });
ok(Math.abs(tC.lignes[4][2] - tS.lignes[4][2] * 104 / 100) < 1e-12, 'facteur (V0 + Veau + V) / (V0 + Veau)');
const fcit = feuille({ becher: [{ id: 'citrique-0', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } }, 10, { grandeur: 'sigma' });
ok(!Object.values(fcit.c).some(v => String(v).startsWith('σ')), 'sans λ connue : pas de colonne σ (rien d’inventé)');

// potentiométrie et pX
const pf = { becher: [{ id: 'selmohr', c: 0.1 }, { id: 'h2so4', c: 0.5 }], V0: 10, Veau: 0, burette: { id: 'kmno4', c: 0.02 } };
const fE = feuille(pf, 20, { pas: 0.1, grandeur: 'E', electrode: 'pt', ref: 'ecs' }, '17/12/2026');
ok(fE.c.A1.includes('potentiométrique') && fE.c.A4.includes('Nernst') && fE.c.A5.includes('Harvey'), 'potentiométrie : en-tête');
const colE = Object.entries(fE.c).find(([a, v]) => a.endsWith('8') && String(v).startsWith('E simulé'));
ok(colE && colE[1].includes('ECS'), 'colonne E par rapport à l’ECS');
ok(!fE.c[colE[0].replace('8', '9')] && fE.c[colE[0].replace('8', '10')], 'E non défini à 0 mL (cellule vide), défini ensuite');
ok(Object.values(fE.c).includes('E mesuré / ECS (V)') && fE.gx[0].ty === 'E / ECS (V)', 'colonne et axe des mesures de E');
const e50 = Number(fE.c[colE[0].replace('8', String(9 + 50))].replace(',', '.'));
ok(Math.abs(e50 - (0.771 - 0.2444)) < 0.005, `E à la demi-équivalence / ECS : ${e50}`);
const pa = { becher: [{ id: 'nacl', c: 0.01 }], V0: 20, Veau: 0, burette: { id: 'agno3', c: 0.02 } };
const fx = feuille(pa, 20, { pas: 0.5, grandeur: 'pX', px: 'Ag' }, '17/12/2026');
ok(Object.values(fx.c).includes('pAg simulé') && Object.values(fx.c).includes('pAg mesuré') && fx.gx[0].ty === 'pAg', 'pAg : colonne, mesures, axe');
ok(Object.values(fx.c).some(v => v === '% AgCl(s)'), 'répartition : précipité AgCl');
const fx2 = feuille(pa, 20, { pas: 0.5, grandeur: 'pX', px: 'Ag', exclus: ['AgCl'] });
ok(!Object.values(fx2.c).some(v => v === '% AgCl(s)') && fx2.c.A4.includes('exclus'), 'précipité exclu : écrit dans l’en-tête');

{ // pH imposé : mention dans l'en-tête
  const pp = { becher: [{ id: 'selmohr', c: 0.1 }], V0: 10, Veau: 50, burette: { id: 'kmno4', c: 0.02 }, pHFixe: 1 };
  const txt = texteTabule(pp, 25, { pas: 1, grandeur: 'E', electrode: 'pt', ref: 'ecs' }, '17/12/2026');
  ok(txt.includes('pH imposé à 1 par un tampon idéal') && txt.includes('tampon idéal (pH constant'), 'export : pH imposé mentionné dans l’en-tête');
}
{ // bibliothèque rangée : chaque réactif est rangé au moins une fois, aucun identifiant inconnu, pas de groupe vide
  const r = idsRanges();
  ok(REACTIFS.every(x => r.has(x.id)), 'tous les réactifs sont rangés : ' + REACTIFS.filter(x => !r.has(x.id)).map(x => x.id).join(' '));
  ok([...r, ...COURANTS].every(id => reactif(id)), 'identifiants rangés connus');
  ok(ONGLETS.every(o => o.rayons.every(ra => ra.groupes.length && ra.groupes.every(g => g.ids.length))), 'aucun rayon ni groupe vide');
}
{ // lien de partage : aller-retour exact, lien abîmé ou espèce inconnue refusés
  const E = { ...etatExemple(EXEMPLES.find(x => x.id === 'durete')), derivee: true, indic: 'bbt' };
  const t = encoderTitrage(E), o = decoderTitrage(t, id => !!reactif(id));
  ok(o && JSON.stringify(o.becher) === JSON.stringify(E.becher) && o.px === 'Mg' && o.grandeur === 'pX' && JSON.stringify(o.exclus) === JSON.stringify(['MgOH2']) && o.indic === 'bbt' && o.derivee === undefined, 'lien de partage : aller-retour (indicateur compris, affichage non)');
  ok(/^[A-Za-z0-9_-]+$/.test(t) && t.length < 600, `lien de partage : ${t.length} caractères sûrs dans une adresse`);
  ok(decoderTitrage('abc', id => !!reactif(id)) === null && decoderTitrage(encoderTitrage({ ...E, becher: [{ id: 'inconnu', c: '1' }] }), id => !!reactif(id)) === null, 'lien abîmé ou espèce inconnue refusés');
}
{ // dosage en retour : le lien de partage garde le réactif en excès ; la feuille l'écrit
  const e = etatExemple(EXEMPLES.find(x => x.id === 'retour-calcium')), d = decoderTitrage(encoderTitrage(e), id => !!reactif(id));
  ok(d && d.exces && d.exces.id === 'edta-4' && d.exces.V === '20', 'lien de partage : réactif en excès gardé');
  const ex = EXEMPLES.find(x => x.id === 'retour-calcium');
  ok(JSON.stringify(feuille(ex.p, 25, {})).includes('en excès'), 'feuille du tableur : réactif en excès écrit');
}
{ // mesures collées : tableur français (tabulation, virgule), titres ignorés, point-virgule, « 1.5,7.2 », mV convertis
  const a = lireMesuresCollees('V (mL)\tpH\n0\t2,90\n1,5\t3,62\n\n2;4,01\n3.5,4.4', 'pH');
  ok(a.pts.length === 4 && a.pts[1].V === 1.5 && a.pts[1].y === 3.62 && a.pts[3].y === 4.4 && !a.conversion, 'mesures collées : 4 points lus, titres ignorés');
  const b = lireMesuresCollees('0 420\n5 455\n10 900', 'E');
  ok(b.pts.length === 3 && Math.abs(b.pts[0].y - 0.42) < 1e-9 && b.conversion, 'mesures en mV converties en V');
  ok(lireMesuresCollees('', 'pH').pts.length === 0 && lireMesuresCollees('bonjour', 'pH').pts.length === 0, 'texte vide ou sans nombre : aucun point');
  ok(!lireMesuresCollees('0 0,45\n5 0,5', 'E').conversion, 'mesures déjà en V : pas de conversion');
}
console.log(`${n - ko} / ${n} vérifications réussies`);
if (ko) process.exit(1);
