// Tests du solveur général du simulateur de titrages : node src/simulations/simTitrageG.test.mjs
import * as G from './simTitrageG.js';
import * as M from './simTitrageModele.js';
import { REACTIFS, chargeReactif, ESPECES_SOL, SOLIDES, SOURCES_CHIMIE, COMPOSANTS } from './simChimie.js';
import { SOURCES } from './simTitrageCatalogue.js';
import { EXEMPLES, etatExemple } from './simTitrageExemples.js';
import { couleurSolution } from './simTitrageCouleurs.js';
import { indicateur, teintePoint, bandeau, zoneVirage, formesNET } from './simTitrageIndicateurs.js';

let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const pr = (x, y, t, m) => ok(Math.abs(x - y) <= t, `${m} : ${x} au lieu de ${y}`);
const tousOk = (pts, m) => ok(pts.every(q => q.ok), `${m} : ${pts.filter(q => !q.ok).length} points non convergés`);
const saut = (pts, val) => { let k = -1, dk = -1; for (let i = 1; i < pts.length - 1; i++) { const d = Math.abs(val(pts[i + 1]) - val(pts[i - 1])); if (Number.isFinite(d) && d > dk) { k = i; dk = d; } } return k < 0 ? NaN : pts[k].V; };

// ── catalogue ──
for (const r of REACTIFS) ok(Math.abs(chargeReactif(r)) < 1e-12, `réactif non neutre : ${r.id}`);
ok(new Set(REACTIFS.map(r => r.id)).size === REACTIFS.length, 'identifiants des réactifs uniques');
ok(new Set(ESPECES_SOL.map(r => r.id)).size === ESPECES_SOL.length, 'identifiants des espèces uniques');
for (const e of ESPECES_SOL) ok(e.src === 'DEF' || SOURCES_CHIMIE[e.src] || SOURCES[e.src], `source de ${e.id}`);
for (const s of SOLIDES) ok(Object.keys(s.st).every(c => COMPOSANTS.has(c)) && Number.isFinite(s.logKs), `précipité ${s.id}`);
ok(REACTIFS.length > 200, `réactifs : ${REACTIFS.length}`);

// ── acide-base : accord avec le solveur déjà publié (pH à 1e-6 près) ──
const ab = [['acetique-0', 'naoh'], ['phosphorique-0', 'naoh'], ['citrique-0', 'naoh'], ['ammonium-1', 'hcl'], ['carbonique-2', 'hcl'], ['glycine-0', 'naoh'],
  ['edta-4', 'naoh'], ['h2so4', 'naoh'], ['oxalique-0', 'koh'], ['ethylenediamine-2', 'hno3'], ['phtalique-1', 'naoh'], ['trichloroacetique-0', 'naoh']];
for (const [a, b] of ab) {
  const p = { becher: [{ id: a, c: 0.05 }], V0: 10, Veau: 40, burette: { id: b, c: 0.1 } };
  const pts = G.courbe(p, 25, 100); let m = 0;
  pts.forEach(q => { m = Math.max(m, Math.abs(q.pH - M.pHTitrage(p, q.V))); });
  ok(m < 1e-6, `${a} par ${b} : écart ${m}`); tousOk(pts, `${a} par ${b}`);
}
const mel = { becher: [{ id: 'hcl', c: 0.05 }, { id: 'acetique-0', c: 0.05 }, { id: 'ammonium-0', c: 0.02 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
let mm = 0; G.courbe(mel, 25, 100).forEach(q => { mm = Math.max(mm, Math.abs(q.pH - M.pHTitrage(mel, q.V))); }); ok(mm < 1e-6, `mélange : écart ${mm}`);
// conductivité : accord avec le modèle acide-base
const hclS = { becher: [{ id: 'hcl', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'naoh', c: 0.1 } };
const s1 = G.courbe(hclS, 4, 40), s0 = M.courbe(hclS, 4, 40, { sigma: true });
ok(s1.every((q, i) => Math.abs(q.sigma - s0[i].sigma) < 1e-9), 'conductivité : accord avec le modèle acide-base');

// ── oxydoréduction ──
const fe = { becher: [{ id: 'feso4', c: 0.1 }, { id: 'h2so4', c: 1 }], V0: 10, Veau: 0, burette: { id: 'cerium4', c: 0.1 } };
const cf = G.courbe(fe, 20, 200); tousOk(cf, 'Fe²⁺ par Ce⁴⁺');
ok(cf[0].Ept === null, 'potentiel non défini avant tout ajout d’oxydant');
pr(cf[50].Ept, 0.771, 0.002, 'Fe²⁺/Ce⁴⁺ : E = E°(Fe) à la demi-équivalence');
pr(cf[100].Ept, (0.771 + 1.72) / 2, 0.003, 'Fe²⁺/Ce⁴⁺ : E = moyenne des E° à l’équivalence');
pr(cf[200].Ept, 1.72, 0.002, 'Fe²⁺/Ce⁴⁺ : E = E°(Ce) au double de l’équivalence');
pr(saut(cf, q => q.Ept ?? NaN), 10, 0.15, 'Fe²⁺/Ce⁴⁺ : saut à 10 mL');
const mn = { becher: [{ id: 'selmohr', c: 0.1 }, { id: 'h2so4', c: 0.5 }], V0: 10, Veau: 0, burette: { id: 'kmno4', c: 0.02 } };
const SANS_MNO2 = { exclus: ['MnO2'] };   // comme sur la page : MnO₂ décoché d'office (réaction lente en milieu acide)
const cm = G.courbe(mn, 20, 200, SANS_MNO2); tousOk(cm, 'Fe²⁺ par MnO₄⁻');
pr(saut(cm, q => q.Ept ?? NaN), 10, 0.15, 'sel de Mohr par KMnO₄ : saut à 10 mL (5 Fe²⁺ pour 1 MnO₄⁻)');
pr(cm[50].Ept, 0.771, 0.003, 'sel de Mohr par KMnO₄ : E°(Fe) à la demi-équivalence');
const cr = { becher: [{ id: 'feso4', c: 0.06 }, { id: 'h2so4', c: 1 }], V0: 10, Veau: 0, burette: { id: 'k2cr2o7', c: 0.01 } };
pr(saut(G.courbe(cr, 20, 200), q => q.Ept ?? NaN), 10, 0.15, 'Fe²⁺ par Cr₂O₇²⁻ : saut à 10 mL (6 Fe²⁺ pour 1 Cr₂O₇²⁻)');
const io = { becher: [{ id: 'diiode', c: 0.01 }, { id: 'ki', c: 0.1 }], V0: 10, Veau: 0, burette: { id: 'thiosulfate-2', c: 0.02 } };
const ci = G.courbe(io, 20, 200); tousOk(ci, 'I₃⁻ par S₂O₃²⁻');
pr(saut(ci, q => q.Ept ?? NaN), 10, 0.15, 'I₃⁻ par S₂O₃²⁻ : saut à 10 mL (2 S₂O₃²⁻ pour 1 I₃⁻)');

// ── précipitation ──
const ag = { becher: [{ id: 'nacl', c: 0.01 }, { id: 'chromate-2', c: 0.001 }], V0: 20, Veau: 0, burette: { id: 'agno3', c: 0.02 } };
const ca = G.courbe(ag, 20, 400); tousOk(ca, 'Cl⁻ par Ag⁺');
pr(-ca[200].libres.Ag, 9.74 / 2, 0.02, 'Cl⁻ par Ag⁺ : pAg = pKs/2 à l’équivalence');
pr(ca[200].Eag, 0.7996 - 0.05916 * 9.74 / 2, 0.002, 'électrode d’argent à l’équivalence');
const premierChromate = ca.find(q => q.solides.Ag2CrO4).V;
ok(premierChromate > 10 && premierChromate < 10.3, `Mohr : chromate d’argent juste après l’équivalence (${premierChromate} mL)`);
ok(ca[100].solides.AgCl > 0 && !ca[100].solides.Ag2CrO4, 'Mohr : AgCl seul avant l’équivalence');
const ci2 = G.courbe({ becher: [{ id: 'nacl', c: 0.01 }, { id: 'ki', c: 0.01 }], V0: 20, Veau: 0, burette: { id: 'agno3', c: 0.02 } }, 30, 300);
tousOk(ci2, 'I⁻ puis Cl⁻ par Ag⁺');
ok(ci2[50].solides.AgI && !ci2[50].solides.AgCl && ci2[150].solides.AgCl, 'précipitations successives : AgI d’abord, puis AgCl');
const vo = G.courbe({ becher: [{ id: 'agno3', c: 0.01 }, { id: 'alunfer', c: 0.005 }, { id: 'hno3', c: 0.5 }], V0: 20, Veau: 0, burette: { id: 'thiocyanate-1', c: 0.02 } }, 20, 200);
tousOk(vo, 'Volhard');
const rouge = vo.find(q => (q.conc.FeSCN || 0) > 6e-6);   // seuil de couleur usuel de FeSCN²⁺ (ordre de grandeur)
ok(rouge && rouge.V > 9.9 && rouge.V < 10.4, `Volhard : FeSCN²⁺ visible juste après l’équivalence (${rouge && rouge.V} mL)`);
const sigAg = G.courbe({ becher: [{ id: 'nacl', c: 0.01 }], V0: 20, Veau: 80, burette: { id: 'agno3', c: 0.1 } }, 4, 40);
ok(sigAg[0].sigma > sigAg[20].sigma && sigAg[40].sigma > sigAg[20].sigma * 1.2, 'conductimétrie Cl⁻ par Ag⁺ : pente faible puis forte');

// ── complexation ──
const ed = { becher: [{ id: 'cacl2', c: 0.01 }, { id: 'ammonium-0', c: 0.1 }, { id: 'ammonium-1', c: 0.5 }], V0: 20, Veau: 0, burette: { id: 'edta-4', c: 0.01 } };
const ce = G.courbe(ed, 30, 300); tousOk(ce, 'Ca²⁺ par EDTA');
pr(saut(ce, q => -q.libres.Ca), 20, 0.2, 'Ca²⁺ par EDTA : saut de pCa à 20 mL');
ok(-ce[200].libres.Ca > 5.5 && -ce[200].libres.Ca < 7, `pCa à l’équivalence : ${-ce[200].libres.Ca}`);
const mg = { becher: [{ id: 'mgcl2', c: 0.01 }, { id: 'ammonium-0', c: 0.1 }, { id: 'ammonium-1', c: 0.5 }], V0: 20, Veau: 0, burette: { id: 'edta-4', c: 0.01 } };
ok(G.courbe(mg, 30, 60)[10].solides.MgOH2 > 0, 'Mg²⁺ à pH 10 : Mg(OH)₂ prévu si on l’autorise');
ok(!G.courbe(mg, 30, 60, { exclus: ['MgOH2'] })[10].solides.MgOH2, 'précipité désactivé par l’utilisateur');
const cu = G.pointUnique({ becher: [{ id: 'cuso4', c: 0.01 }, { id: 'ammonium-1', c: 0.5 }, { id: 'ammonium-0', c: 0.5 }], V0: 20, Veau: 0, burette: { id: 'naoh', c: 0.1 } }, 0);
const rep = G.repartitionPoint(cu);
pr(rep.Cu.reduce((t, x) => t + x.pct, 0), 100, 1e-6, 'conservation du cuivre (somme des %)');
ok(rep.Cu.find(x => x.f === 'Cu(NH₃)₄²⁺').pct > 90, 'Cu²⁺ dans un tampon ammoniacal : surtout Cu(NH₃)₄²⁺, pas de Cu(OH)₂');
// conservation dans un cas avec précipité
for (const q of [ca[100], ca[300], ce[100]]) for (const [c, parts] of Object.entries(G.repartitionPoint(q))) pr(parts.reduce((t, x) => t + x.pct, 0), 100, 1e-6, `conservation de ${c} à ${q.V} mL`);

// ── pH imposé (tampon idéal) ──
const edF = { becher: [{ id: 'cacl2', c: 0.01 }], V0: 20, Veau: 0, burette: { id: 'edta-4', c: 0.01 }, pHFixe: 10 };
const ceF = G.courbe(edF, 30, 300); tousOk(ceF, 'Ca²⁺ par EDTA à pH imposé');
ok(ceF.every(q => q.pH === 10), 'pH imposé : constant tout au long du titrage');
{ const pk = [0.0, 1.5, 2.0, 2.66, 6.16, 10.24], h = 1e-10; let S = 0, t = 1; const ts = [1]; for (let i = 5; i >= 0; i--) { t *= 10 ** pk[i] * h; ts.push(t); } S = ts.reduce((a, b) => a + b, 0);
  const lKp = 10.69 + Math.log10(1 / S), C = 0.01 * 20 / 40;
  pr(-ceF[200].libres.Ca, (lKp - Math.log10(C)) / 2, 0.02, 'pCa à l’équivalence = ½(log K′ + pC), constante conditionnelle à pH 10'); }
const mnF = G.courbe({ becher: [{ id: 'selmohr', c: 0.1 }], V0: 10, Veau: 0, burette: { id: 'kmno4', c: 0.02 }, pHFixe: 1 }, 20, 200, SANS_MNO2);
tousOk(mnF, 'Fe²⁺ par MnO₄⁻ à pH 1 imposé');
const mnF2 = G.courbe({ becher: [{ id: 'selmohr', c: 0.1 }], V0: 10, Veau: 0, burette: { id: 'kmno4', c: 0.02 }, pHFixe: 2 }, 20, 200, SANS_MNO2);
pr(mnF[150].Ept - mnF2[150].Ept, 8 * 0.05916 / 5, 0.002, 'MnO₄⁻ après l’équivalence : E baisse de 8×0,0592/5 V par unité de pH');

// ── rapidité ──
const t0 = Date.now(); G.courbe(ag, 25, 500); G.courbe(mn, 20, 500, SANS_MNO2);
ok(Date.now() - t0 < 2000, `rapidité : ${Date.now() - t0} ms pour 1 000 points`);

// ── relecture du 17 déc. ──
{ // G1 : plus de Fe(OH)₃ dissous ; Fe³⁺ 1e-4 mol/L à pH ≈ 11 : presque tout le fer précipite
  ok(!ESPECES_SOL.some(e => e.id === 'Fe3OH_3'), 'Fe(OH)₃ dissous retiré');
  const p = { becher: [{ id: 'feno3', c: 1e-4 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
  const q = G.pointUnique(p, 0.6);
  const dissous = Object.entries(q.conc).filter(([id]) => id === 'Fe3' || id.startsWith('Fe3OH')).reduce((t, [, c]) => t + c, 0);
  ok(q.ok && q.pH > 10.5 && dissous < 1e-8, `fer(III) dissous à pH ${q.pH?.toFixed(2)} : ${dissous}`);
}
{ // C7 : PbO(s) se forme quand on verse de la soude sur Pb²⁺
  ok(SOLIDES.some(x => x.id === 'PbO' && x.pKs === 15.1), 'PbO(s) présent, pKs 15,1');
  const p = { becher: [{ id: 'pbno3', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
  ok((G.pointUnique(p, 1).solides.PbO || 0) > 0, 'PbO(s) à mi-titrage du plomb');
}
// ── grande bibliothèque (17 déc.) ──
{ // MnO₂ : en milieu acide, s'il est autorisé, MnO₄⁻ est réduit en MnO₂ (3 e⁻) : équivalence à 5/3 × 10 mL
  const c = G.courbe(mn, 25, 250); pr(saut(c, q => q.Ept ?? NaN), 50 / 3, 0.2, 'sel de Mohr par KMnO₄ avec MnO₂ autorisé : équivalence à 16,7 mL');
}
{ // ferrocyanure par Ce⁴⁺ : E à la demi-équivalence = 0,356 V
  const p = { becher: [{ id: 'ferrocyanure', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'cerium4', c: 0.01 } };
  const q = G.pointUnique(p, 5); pr(q.Ept, 0.356, 0.005, 'Fe(CN)₆⁴⁻ par Ce⁴⁺ : E(½ éq.) = E°(Fe(CN)₆³⁻/Fe(CN)₆⁴⁻)');
  const c = G.courbe(p, 15, 150); tousOk(c, 'ferrocyanure par Ce⁴⁺'); pr(saut(c, q => q.Ept ?? NaN), 10, 0.15, 'ferrocyanure par Ce⁴⁺ : saut à 10 mL');
}
{ // iodométrie du cuivre : Cu²⁺ + excès d'I⁻ → CuI(s) + I₃⁻, titré par le thiosulfate ; 1 S₂O₃²⁻ par Cu²⁺
  const p = { becher: [{ id: 'cuso4', c: 0.05 }, { id: 'ki', c: 0.5 }, { id: 'acetique-0', c: 0.5 }], V0: 10, Veau: 40, burette: { id: 'thiosulfate-2', c: 0.05 } };
  const q0 = G.pointUnique(p, 0); ok((q0.solides.CuI || 0) > 0.9 * 0.05 * 10 / 50 && q0.conc.I3 > 0, `CuI(s) et I₃⁻ formés avant le titrage (${q0.solides.CuI}, ${q0.conc.I3})`);
  const c = G.courbe(p, 15, 150); tousOk(c, 'iodométrie du cuivre'); pr(saut(c, q => q.Ept ?? NaN), 10, 0.2, 'iodométrie du cuivre : saut à 10 mL');
}
{ // ferroïne : E° du couple
  const p = { becher: [{ id: 'feso4', c: 0.001 }, { id: 'phenanthroline-1', c: 0.01 }, { id: 'h2so4', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'cerium4', c: 0.001 } };
  const q = G.pointUnique(p, 5); pr(q.Ept, 1.147 + 0.05916 * Math.log10(q.conc.Fe3_phenanthroline_3 / q.conc.Fe2_phenanthroline_3), 0.002, 'ferroïne : Nernst sur le couple Fe(phen)₃³⁺/Fe(phen)₃²⁺ (E° = 1,147 V)');
}
{ // complexes Ag : thiosulfate dissout AgBr ; argent-ammoniac inchangé
  const p = { becher: [{ id: 'agno3', c: 0.01 }, { id: 'kbr', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'thiosulfate-2', c: 0.1 } };
  ok((G.pointUnique(p, 0).solides.AgBr || 0) > 0 && !(G.pointUnique(p, 5).solides.AgBr > 0), 'AgBr dissous par un excès de thiosulfate');
}
{ // aluminium : Al(OH)₃ précipite à la soude ; complexation par le fluorure
  const p = { becher: [{ id: 'alno3', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } };
  ok((G.pointUnique(p, 2).solides.AlOH3 || 0) > 0, 'Al(OH)₃(s) en milieu basique');
  const pf = { becher: [{ id: 'alno3', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'hf-1', c: 0.1 } };
  const q = G.pointUnique(pf, 10); ok(q.ok && Object.keys(q.conc).some(k => k.startsWith('Al_hf_')), 'complexes fluorés de l’aluminium');
}
{ // sulfures : CuS précipite même en milieu acide
  const p = { becher: [{ id: 'cuso4', c: 0.01 }, { id: 'hcl', c: 0.1 }], V0: 10, Veau: 40, burette: { id: 'h2s-2', c: 0.01 } };
  ok((G.pointUnique(p, 5).solides.CuS || 0) > 0, 'CuS(s) en milieu acide');
}
// ── titrages classiques : chaque exemple converge et ses sauts tombent aux volumes attendus ──
for (const ex of EXEMPLES) {
  const exclus = [...(ex.exclus || []), ...Object.keys(G.exclusParDefaut(ex.p))];
  const nPts = 500, pts = G.courbe(ex.p, ex.Vb, nPts, { exclus });
  tousOk(pts, `exemple ${ex.id}`);
  const val = ex.grandeur === 'pH' ? q => q.pH : ex.grandeur === 'pX' ? q => -q.libres[ex.px] : ex.grandeur === 'sigma' ? q => q.sigma : ex.electrode === 'ag' ? q => q.Eag : q => q.Ept;
  const y = pts.map(q => val(q) ?? NaN);
  // pentes (pH, E, pX) ou ruptures de pente (σ) : pics de la dérivée première ou seconde
  const d = y.map((_, i) => (i && i < y.length - 1 ? Math.abs(ex.grandeur === 'sigma' ? y[i + 1] - 2 * y[i] + y[i - 1] : y[i + 1] - y[i - 1]) : 0)).map(x => (Number.isFinite(x) ? x : 0));
  const pics = [];
  for (let i = 2; i < d.length - 2; i++) if (d[i] >= d[i - 1] && d[i] > d[i + 1] && d[i] >= d[i - 2] && d[i] > d[i + 2]) pics.push([d[i], pts[i].V]);
  pics.sort((a, b) => b[0] - a[0]);
  const trouves = pics.slice(0, ex.Ve.length).map(z => z[1]).sort((a, b) => a - b);
  ok(trouves.length === ex.Ve.length && ex.Ve.every((v, k) => Math.abs(trouves[k] - v) <= 0.25), `exemple ${ex.id} : sauts ${trouves.map(v => v.toFixed(2)).join(' ; ')} au lieu de ${ex.Ve.join(' ; ')}`);
  ok(etatExemple(ex).becher.length === ex.p.becher.length, `état de l’exemple ${ex.id}`);
}
// ── indicateurs colorés : le virage (moitié des deux teintes) tombe près de l'équivalence ──
{
  const virage = (ex, lo, hi) => {
    const e = EXEMPLES.find(x => x.id === ex), ind = indicateur(e.indic), exclus = [...(e.exclus || []), ...Object.keys(G.exclusParDefaut(e.p))];
    const pts = G.courbe(e.p, e.Vb, 500, { exclus }), t = pts.map(q => teintePoint(ind, q));
    const k = t.findIndex((x, i) => i > 0 && x.f != null && t[i - 1].f != null && (t[i - 1].f - 0.5) * (x.f - 0.5) <= 0 && x.f !== t[i - 1].f);
    const V = k > 0 ? pts[k].V : NaN; ok(V >= lo && V <= hi, `virage de ${ind.nom} (${ex}) à ${V} mL, attendu entre ${lo} et ${hi}`);
    ok(bandeau(ind, pts).couleurs?.length === pts.length, `bandeau de teinte (${ex})`);
    return { V, t, pts };
  };
  virage('hcl-naoh', 9.95, 10.05);            // BBT : saut très raide
  virage('ethanoique-naoh', 9.9, 10.05);      // phénolphtaléine
  virage('ammoniac-hcl', 9.9, 10.1);          // rouge de méthyle
  virage('fer-cerium', 9.95, 10.05);          // ferroïne
  virage('durete', 14.7, 15.05);              // NET : virage quand Mg²⁺ est complexé
  virage('mohr', 10.0, 10.3);                 // Ag₂CrO₄ juste après l'équivalence
  virage('retour-ammoniac', 9.8, 10.2);      // dosage en retour : rouge de méthyle à la fin de l'excès d'acide
  virage('retour-calcium', 9.9, 10.3);       // dosage en retour : NET rouge dès que Mg²⁺ est en excès
  const ca = virage('calcium-edta', 0, 9.5);  // Ca²⁺ seul : virage bien avant l'équivalence (CaIn⁻ trop faible)
  ok(ca.V < 9.5, 'calmagite avec Ca²⁺ seul : virage prématuré (d’où l’ajout de Mg²⁺)');
  // zones sur l'axe : rédox converti dans la référence ECS ; complexo en pMg
  const z = zoneVirage(indicateur('ferroine'), 'E', { refE: 0.2444, electrode: 'pt' }); pr(z.lo, 1.147 - 0.05916 - 0.2444, 1e-9, 'zone de la ferroïne par rapport à l’ECS');
  pr(zoneVirage(indicateur('calmagite'), 'pX', { px: 'Mg' }).lo, Math.log10(4.9e5) - 1, 1e-9, 'zone de la calmagite en pMg');
  { // NET : Ca²⁺ seul → virage prématuré ; constante conditionnelle et formes libres selon le pH
    const e = EXEMPLES.find(x => x.id === 'calcium-edta'), I = indicateur('net'), pts = G.courbe(e.p, 25, 500);
    const t = pts.map(q => teintePoint(I, q)), k = t.findIndex((x, i) => i && (t[i - 1].f - 0.5) * (x.f - 0.5) <= 0 && x.f !== t[i - 1].f);
    ok(pts[k].V < 9.6, `NET avec Ca²⁺ seul : virage prématuré (${pts[k].V} mL)`);
    const a = formesNET(I, 10); pr(a.reduce((x, y) => x + y, 0), 1, 1e-12, 'NET : somme des formes'); ok(a[2] > 0.9, 'NET libre bleu (HIn²⁻) à pH 10');
    pr(zoneVirage(I, 'pX', { px: 'Mg', pH: 10 }).lo, 7.0 + Math.log10(a[3]) - 1, 1e-9, 'zone du NET en pMg à pH 10 (constante conditionnelle)');
  }
  ok(teintePoint(indicateur('calmagite'), { ok: true, pH: 7, libres: {}, conc: {}, solides: {} }).absent, 'calmagite hors pH 10 : pas de teinte');
}
// ── titrages en sens inverse : un oxydant seul dans le bécher (potentiel non défini au départ) ──
for (const [b, t, Ve] of [['k2cr2o7', 'selmohr', 12], ['cerium4', 'feso4', 2], ['kmno4', 'feso4', 10]]) {
  const p = { becher: [{ id: b, c: 0.01 }, { id: 'h2so4', c: 1 }], V0: 10, Veau: 40, burette: { id: t, c: 0.05 } };
  const c = G.courbe(p, 25, 250, { exclus: ['MnO2'] }); tousOk(c, `${b} dans le bécher, ${t} dans la burette`);
  pr(saut(c, q => q.Ept ?? NaN), Ve, 0.25, `${b} titré par ${t} : saut`);
}
{ // teintes du schéma : permanganate en excès violet (rouge et bleu > vert) ; solution incolore blanche
  const q = G.pointUnique({ becher: [{ id: 'kmno4', c: 0.001 }], V0: 10, Veau: 0, burette: { id: 'naoh', c: 0.1 } }, 0);
  const h = couleurSolution(q).fond, [r, g, bl] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  ok(r > g + 20 && bl > g + 20, `permanganate violet (${h})`);
  ok(couleurSolution(G.pointUnique({ becher: [{ id: 'nacl', c: 0.01 }], V0: 10, Veau: 0, burette: { id: 'naoh', c: 0.1 } }, 0)).fond === '#ffffff', 'NaCl incolore');
}
// ── potentiels formels (Harvey 16.13) : remplacent E° du fer et du cérium dans le milieu choisi ──
for (const [m, eFe, eCe] of [['h2so4', 0.68, 1.44], ['hcl', 0.70, 1.28], ['hclo4', 0.767, 1.70], ['hno3', 0.746, 1.61], ['h3po4', 0.44, 1.72]]) {
  const c = G.courbe({ ...fe, milieu: m }, 20, 200); tousOk(c, `Fe²⁺/Ce⁴⁺ en ${m}`);
  pr(c[50].Ept, eFe, 0.003, `${m} : E = E°′(Fe) à la demi-équivalence`);
  pr(c[200].Ept, eCe, 0.003, `${m} : E = ${eCe === 1.72 ? 'E°(Ce) gardé (pas de E°′)' : 'E°′(Ce)'} au double de l’équivalence`);
  pr(saut(c, q => q.Ept ?? NaN), 10, 0.15, `${m} : saut toujours à 10 mL`);
}
{ // milieu inconnu = E° ; le permanganate (pas de E°′ dans la table) n'est pas touché
  const c = G.courbe({ ...fe, milieu: 'zzz' }, 20, 200); pr(c[50].Ept, 0.771, 0.002, 'milieu inconnu : E° gardé');
  const pm = { becher: [{ id: 'selmohr', c: 0.1 }, { id: 'h2so4', c: 1 }], V0: 10, Veau: 0, burette: { id: 'kmno4', c: 0.02 } };
  const a = G.courbe(pm, 20, 200, { exclus: ['MnO2'] }), b = G.courbe({ ...pm, milieu: 'h2so4' }, 20, 200, { exclus: ['MnO2'] });
  pr(b[150].Ept - a[150].Ept, 0, 0.002, 'permanganate en excès : potentiel inchangé par le milieu');
  pr(a[50].Ept - b[50].Ept, 0.771 - 0.68, 0.003, 'sel de Mohr : palier du fer abaissé de 0,091 V en H₂SO₄');
  ok(!indicateur('dpas') && !indicateur('dpa') && !indicateur('methylene') && !indicateur('indigo'), 'indicateurs rédox à deux électrons retirés (2e relecture)');
}
// ── bibliothèque CRC (17 déc. soir) : vitamine C et aspirine par la soude ──
for (const [id, pKa] of [['ascorbique-0', 4.04], ['acetylsalicylique-0', 3.48]]) {
  const c = G.courbe({ becher: [{ id, c: 0.01 }], V0: 20, Veau: 30, burette: { id: 'naoh', c: 0.02 } }, 20, 400); tousOk(c, `${id} par la soude`);
  pr(saut(c, q => q.pH), 10, 0.2, `${id} : un seul saut à 10 mL`);
  ok(c[100].pH > pKa - 0.1 && c[100].pH < pKa + 0.5, `${id} : pH proche du pKa à la demi-équivalence (${c[100].pH.toFixed(2)})`);
}
{ const c = G.courbe({ becher: [{ id: 'piperazine-2', c: 0.01 }], V0: 20, Veau: 30, burette: { id: 'hcl', c: 0.02 } }, 25, 500); tousOk(c, 'pipérazine par HCl');
  pr(c[100].pH, 9.73, 0.1, 'pipérazine : pH = pKa₂ à la 1re demi-équivalence'); }
{ // 3e relecture : en milieu HCl, pas de double compte avec les complexes chloro du fer(III)
  const c = G.courbe({ becher: [{ id: 'feso4', c: 0.1 }, { id: 'hcl', c: 1 }], V0: 10, Veau: 0, burette: { id: 'cerium4', c: 0.1 }, milieu: 'hcl' }, 20, 200);
  pr(c[50].Ept, 0.70, 0.003, 'HCl 1 mol/L (acide dans le bécher) : E = E°′(Fe) = 0,70 V à la demi-équivalence');
  pr(c[200].Ept, 1.28, 0.003, 'HCl 1 mol/L : E = E°′(Ce) = 1,28 V au double');
  ok(!G.especesDuMilieu('hcl').some(s => s.id.startsWith('FeCl')) && G.especesDuMilieu('h2so4').some(s => s.id.startsWith('FeCl')), 'complexes FeCl retirés seulement en milieu HCl');
}
{ // vitamine C + diiode : oxydation supposée totale (pas de constante) ; direct et en retour
  const d = G.courbe({ becher: [{ id: 'ascorbique-0', c: 0.01 }], V0: 20, Veau: 20, burette: { id: 'diiode', c: 0.01 } }, 25, 250); tousOk(d, 'vitamine C par le diiode');
  ok(d.filter(q => q.V < 19.8).every(q => q.Ept == null) && d.filter(q => q.V > 20.2).every(q => q.Ept != null), 'vitamine C par I₃⁻ : potentiel défini seulement après l’équivalence (20 mL)');
  const T = G.totaux({ becher: [{ id: 'ascorbique-1', c: 0.01 }], V0: 10, Veau: 0, exces: { id: 'diiode', c: 0.02, V: 10 }, burette: { id: 'naoh', c: 0.1 } }, 0);
  ok(!T.ascorbique && Math.abs(T.e + 2 * 0.005) < 1e-12, 'ascorbate : 2 e⁻ cédés par mole, excès d’oxydant conservé');
  ok(G.ascorbiqueOxyde({ becher: [{ id: 'ascorbique-0', c: 0.01 }], burette: { id: 'kmno4', c: 0.02 } }) && G.ascorbiqueNonModelise({ becher: [{ id: 'ascorbique-0', c: 0.01 }], burette: { id: 'fecl3', c: 0.02 } }), 'vitamine C : oxydant pris en charge / fer(III) signalé');
}
console.log(`${n - ko} / ${n} vérifications réussies`);
if (ko) process.exit(1);
