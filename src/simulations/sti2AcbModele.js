// Sim 490 (Tle STI2D) : acides, bases et pH. Modèle pur, testé par sti2AcbModele.test.mjs.
// Capacités (BO, annexe 2) : acide = donneur de proton, base = accepteur ; identifier dans un couple ; pH et [H₃O⁺] ;
// sens d'évolution du pH lors d'une dilution ; équation d'une réaction acide-base, couples donnés ; mesurer un pH ; diluer.
// Ni pKa ni solution tampon (hors programme).
export const NB = '\u00a0', KE = 1e-14;
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance10 = n => `10${String(n).split('').map(c => SUP[c] ?? c).join('')}`;
export const nbf = (v, d) => (d === undefined ? String(v) : Number(v).toFixed(d)).replace('.', ',');
export function sci(x, cs = 2) { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}${puissance10(Number(e))}`; }

export const concH = pH => 10 ** -pH;                          // mol/L
export const pHde = h => -Math.log10(h);
// pH après dilution d'un facteur F d'une solution de pH connu (acide fort ou base forte ; l'eau compte près de 7)
export function pHDilue(pH0, F) {
  const h0 = concH(pH0), c = (h0 - KE / h0) / F;               // c > 0 : acide ; c < 0 : base
  const h = c >= 0 ? (c + Math.sqrt(c * c + 4 * KE)) / 2 : KE / ((-c + Math.sqrt(c * c + 4 * KE)) / 2);
  return pHde(h);
}
export const nature = pH => (pH < 6.95 ? 'acide' : pH > 7.05 ? 'basique' : 'neutre');

export const LIQUIDES = {
  citron: { nom: 'jus de citron', pH: 2.3, c: '#fde047' },
  vinaigre: { nom: 'vinaigre', pH: 2.8, c: '#f5deb3' },
  acidepluie: { nom: 'pluie acide', pH: 4.2, c: '#cbd5e1' },
  pluie: { nom: 'pluie ordinaire', pH: 5.6, c: '#dbeafe' },
  eau: { nom: 'eau pure', pH: 7.0, c: '#bfdbfe' },
  mer: { nom: 'eau de mer', pH: 8.1, c: '#99f6e4' },
  savon: { nom: 'eau savonneuse', pH: 10.0, c: '#e9d5ff' },
  javel: { nom: 'eau de Javel diluée', pH: 11.5, c: '#d9f99d' },
  soude: { nom: 'déboucheur à la soude', pH: 13.0, c: '#fecdd3' },
};

// Couples acide / base : a = acide, b = base
export const COUPLES = {
  h3o: { a: 'H₃O⁺', b: 'H₂O' },
  eau: { a: 'H₂O', b: 'HO⁻' },
  eth: { a: 'CH₃COOH', b: 'CH₃COO⁻', nom: 'acide éthanoïque (vinaigre)' },
  hco3: { a: 'HCO₃⁻', b: 'CO₃²⁻', nom: 'ion carbonate (calcaire)' },
  co2: { a: 'CO₂,H₂O', b: 'HCO₃⁻', nom: 'ion hydrogénocarbonate' },
  nh4: { a: 'NH₄⁺', b: 'NH₃', nom: 'ammoniac' },
  no3: { a: 'HNO₃', b: 'NO₃⁻', nom: 'acide nitrique' },
};
export const nomCouple = k => `${COUPLES[k].a}${NB}/${NB}${COUPLES[k].b}`;
// Réaction de l'acide du couple x sur la base du couple y
export const equation = (x, y) => `${COUPLES[x].a} + ${COUPLES[y].b} → ${COUPLES[x].b} + ${COUPLES[y].a}`;
export const REACTIONS = {
  pluie: { x: 'no3', y: 'h3o', nom: 'formation d’une pluie acide' },
  lac: { x: 'h3o', y: 'hco3', nom: 'traitement d’un lac au calcaire' },
  tartre: { x: 'eth', y: 'hco3', nom: 'détartrage au vinaigre' },
  soude: { x: 'h3o', y: 'eau', nom: 'neutralisation d’un rejet de soude' },
  ammoniac: { x: 'h3o', y: 'nh4', nom: 'lavage d’un air chargé d’ammoniac' },
};

// Défis
const tire = t => t[Math.floor(Math.random() * t.length)];
export function tirageDefi(genre, ancien) {
  let d;
  do {
    if (genre === 'conc') { const pH = tire([2.4, 2.7, 3.1, 3.4, 3.8, 4.6, 5.2, 8.3, 9.4, 10.7]); d = { genre, pH, vrai: concH(pH) }; }
    else if (genre === 'ph') { const m = tire([1.0, 2.0, 3.2, 4.0, 5.0, 6.3, 7.9]), e = tire([-2, -3, -4, -5]), h = Number(`${m}e${e}`); d = { genre, m, e, vrai: pHde(h) }; }
    else { const k = tire(['eth', 'hco3', 'co2', 'nh4', 'no3', 'eau']), role = tire(['acide', 'base']); d = { genre, k, role, vrai: role === 'acide' ? COUPLES[k].a : COUPLES[k].b }; }
  } while (ancien && JSON.stringify(ancien) === JSON.stringify(d));
  return d;
}
