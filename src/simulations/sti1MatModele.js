// Sim 494 (1re STI2D) : propriétés des matériaux. Modèle pur, testé par sti1MatModele.test.mjs.
// Capacités (BO, 1re STI2D, « Propriétés des matériaux et organisation de la matière ») : familles (métaux et alliages, organiques, minéraux,
// composites) ; tests d'identification (densité, aimant, combustion, corrosion…) ; propriétés électriques, thermiques, mécaniques, optiques,
// magnétiques ; choix selon un cahier des charges ; résistivité, résistance thermique surfacique, indice de réfraction ; cycle de vie et recyclage.
// Lewis, molécules organiques, masse molaire, concentration et étiquettes CLP : sims 154, 102, 152, 153 et 360, rattachées au chapitre.
export const NB = '\u00a0';
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance10 = n => `10${String(n).split('').map(c => SUP[c] ?? c).join('')}`;
export const nbf = (v, d) => (d === undefined ? String(Number(v.toPrecision(6))) : Number(v).toFixed(d)).replace('.', ',');
export function sci(x, cs = 2) { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}${puissance10(Number(e))}`; }

export const densite = (m, v) => m / v;                       // g/cm³
export const resistance = (rho, L, S) => rho * L / S;         // Ω, avec S en m²
export const rSurfacique = (e, lam) => e / lam;               // m²·K/W
export const indice = (i1, i2) => Math.sin(i1 * Math.PI / 180) / Math.sin(i2 * Math.PI / 180);
export const refraction = (i1, n) => Math.asin(Math.sin(i1 * Math.PI / 180) / n) * 180 / Math.PI;

export const FAMILLES = {
  metal: { nom: 'métal ou alliage', c: '#64748b' },
  organique: { nom: 'organique', c: '#15803d' },
  mineral: { nom: 'minéral', c: '#0369a1' },
  composite: { nom: 'composite', c: '#7c3aed' },
};
// rho : densité (g/cm³) ; res : résistivité (Ω·m, null = isolant) ; lam : conductivité thermique (W·m⁻¹·K⁻¹) ; aimant ; flotte (dans l'eau) ; brule
export const MATERIAUX = {
  alu: { nom: 'aluminium', fam: 'metal', rho: 2.7, res: 2.8e-8, lam: 237, aimant: false, brule: false, solide: true, transparent: false, recyclage: 'très bien recyclé : environ 95 % d’énergie économisée par rapport au métal neuf' },
  acier: { nom: 'acier', fam: 'metal', rho: 7.8, res: 1.5e-7, lam: 50, aimant: true, brule: false, solide: true, transparent: false, recyclage: 'trié à l’aimant puis refondu, autant de fois que voulu' },
  cuivre: { nom: 'cuivre', fam: 'metal', rho: 8.96, res: 1.7e-8, lam: 400, aimant: false, brule: false, solide: true, transparent: false, recyclage: 'recherché et refondu (câbles, tuyaux)' },
  verre: { nom: 'verre', fam: 'mineral', rho: 2.5, res: null, lam: 1.0, aimant: false, brule: false, solide: false, transparent: true, recyclage: 'refondu à l’infini sans perte de qualité' },
  pe: { nom: 'polyéthylène (PE)', fam: 'organique', rho: 0.95, res: null, lam: 0.4, aimant: false, brule: true, solide: false, transparent: false, recyclage: 'recyclé en partie, trié selon le type de plastique' },
  pvc: { nom: 'PVC', fam: 'organique', rho: 1.38, res: null, lam: 0.17, aimant: false, brule: true, solide: false, transparent: false, recyclage: 'recyclage limité ; sa combustion dégage des gaz corrosifs' },
  bois: { nom: 'bois de chêne', fam: 'organique', rho: 0.7, res: null, lam: 0.16, aimant: false, brule: true, solide: false, transparent: false, recyclage: 'réutilisé en panneaux ou brûlé pour se chauffer' },
  cfrp: { nom: 'fibre de carbone et résine', fam: 'composite', rho: 1.6, res: 1e-4, lam: 5, aimant: false, brule: true, solide: true, transparent: false, recyclage: 'difficile à recycler : fibres et résine sont liées' },
};
export const flotte = m => MATERIAUX[m].rho < 1;
export const conducteur = m => MATERIAUX[m].res !== null && MATERIAUX[m].res < 1e-3;

// Cahier des charges : liste de critères, chacun un test sur la fiche
export const CRITERES = {
  leger: { nom: 'léger (densité sous 3)', ok: m => m.rho < 3 },
  solide: { nom: 'résiste aux chocs', ok: m => m.solide },
  conducteur: { nom: 'conduit l’électricité', ok: (m, k) => conducteur(k) },
  isolantElec: { nom: 'isolant électrique', ok: m => m.res === null },
  conducteurTh: { nom: 'conduit bien la chaleur', ok: m => m.lam >= 40 },
  isolantTh: { nom: 'isolant thermique', ok: m => m.lam < 1 },
  transparent: { nom: 'transparent', ok: m => m.transparent },
  magnetique: { nom: 'attiré par un aimant', ok: m => m.aimant },
  ininflammable: { nom: 'ne brûle pas', ok: m => !m.brule },
};
export const conviennent = liste => Object.keys(MATERIAUX).filter(k => liste.every(c => CRITERES[c].ok(MATERIAUX[k], k)));
// Situations de choix : une seule réponse possible parmi les matériaux proposés
export const CAHIERS = [
  { nom: 'le fil d’un câble électrique', criteres: ['conducteur', 'ininflammable'], parmi: ['cuivre', 'verre', 'pvc', 'bois'] },
  { nom: 'la gaine autour d’un fil électrique', criteres: ['isolantElec', 'isolantTh'], parmi: ['cuivre', 'pvc', 'acier', 'alu'] },
  { nom: 'le fond d’une casserole', criteres: ['conducteurTh', 'ininflammable'], parmi: ['bois', 'pe', 'alu', 'verre'] },
  { nom: 'le manche d’une casserole', criteres: ['isolantTh'], parmi: ['cuivre', 'bois', 'acier', 'alu'] },
  { nom: 'le cadre d’un vélo de course', criteres: ['leger', 'solide'], parmi: ['acier', 'pe', 'cfrp', 'bois'] },
  { nom: 'la vitre d’un four', criteres: ['transparent', 'ininflammable'], parmi: ['verre', 'pe', 'pvc', 'cfrp'] },
  { nom: 'des ailettes pour évacuer la chaleur d’un processeur', criteres: ['conducteurTh', 'leger'], parmi: ['alu', 'cuivre', 'acier', 'pvc'] },
];

// ── Défis ──
const tire = (l, prev) => { let x; do x = l[Math.floor(Math.random() * l.length)]; while (l.length > 1 && x === prev); return x; };
export const DENSITES_DEFI = ['alu', 'acier', 'cuivre', 'verre', 'pvc', 'pe'];
export function tirageDefi(genre, prev) {
  if (genre === 'densite') { const k = tire(DENSITES_DEFI, prev && prev.k), v = tire([20, 50, 100, 200]); return { genre, k, v, m: Math.round(MATERIAUX[k].rho * v * 10) / 10, vrai: k }; }
  if (genre === 'thermique') { const [nom, lam] = tire([['laine de verre', 0.04], ['polystyrène', 0.038], ['bois', 0.16], ['béton', 1.75], ['brique creuse', 0.5]]), e = tire([5, 8, 10, 14, 20]); return { genre, nom, lam, e, vrai: rSurfacique(e / 100, lam) }; }
  if (genre === 'electrique') { const k = tire(['cuivre', 'alu', 'acier']), L = tire([5, 10, 20, 50]), S = tire([0.5, 1, 1.5, 2.5]); return { genre, k, L, S, vrai: resistance(MATERIAUX[k].res, L, S * 1e-6) }; }
  const c = tire(CAHIERS, prev && prev.c); return { genre: 'choix', c, vrai: c.parmi.filter(k => c.criteres.every(x => CRITERES[x].ok(MATERIAUX[k], k))) };
}
