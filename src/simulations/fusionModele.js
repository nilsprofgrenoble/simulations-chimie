// Modèle de la simulation 369 « Température de fusion et pureté » (1re STL, SPCL).
// Capacités visées (jamais affichées) : mesurer une température de fusion (banc Kofler, étalonnage, incertitude) ; commenter la pureté d'un produit à l'aide de sa température de fusion.
// Banc : gradient linéaire de température le long de la barre (de TMIN à TMAX). L'échelle lue est décalée de b par rapport à la température réelle (défaut d'étalonnage).
// Impureté (fraction massique w, modèle pédagogique linéaire) : fin de fusion Tf − 100 w ; début de fusion 1 + 200 w degrés plus bas. Corps pur : fusion en 0,4 °C.
export const TMIN = 50, TMAX = 250, U = 2;
export const Tx = x => TMIN + (TMAX - TMIN) * x;
export const xT = T => (T - TMIN) / (TMAX - TMIN);
export const ETALON = { nom: 'étalon E', Tf: 100 };
export const PRODUIT = { nom: 'produit P', Tf: 148 };
export const nb = (x, d = 1) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const plage = (Tf, w) => w <= 0 ? { debut: Tf - 0.4, fin: Tf } : { debut: Tf - 100 * w - (1 + 200 * w), fin: Tf - 100 * w };
// état d'un échantillon à la température locale T : 'solide', 'pateux', 'liquide'
export const etat = (Tf, w, T) => { const p = plage(Tf, w); return T < p.debut ? 'solide' : T < p.fin ? 'pateux' : 'liquide'; };
// compatibilité d'une mesure corrigée avec une valeur de référence, à ± U
export const compatible = (mes, ref) => Math.abs(mes - ref) <= U;
export const jugement = (lecDebut, lecFin, b, ref) => {
  const d = lecDebut - b, f = lecFin - b, etal = f - d;
  if (etal > 3 || !compatible(f, ref) && f < ref - U && etal > 2) return { k: 'impur', d, f };
  if (compatible(f, ref)) return { k: 'pur', d, f };
  return { k: 'autre', d, f };
};
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Défi 1 : corriger une lecture avec l'étalon
export function tirageCorrection() {
  const b = tire([-5, -4, -3, -2, 2, 3, 4, 5]), Tf = tire([118, 126, 133, 141, 157, 164, 172, 185]);
  return { b, Tf, lecEtalon: ETALON.Tf + b, lecProduit: Tf + b, options: melange([Tf, Tf + b, Tf + 2 * b, Tf - b]), bonne: Tf };
}
export const diagCorrection = (d, rep) => rep === d.bonne
  ? { ok: true, msg: `L'étalon, qui fond à 100 °C, est lu ${d.lecEtalon} °C : la lecture est décalée de ${d.b > 0 ? '+' : '−'}${Math.abs(d.b)} °C. Le produit lu ${d.lecProduit} °C fond en réalité à ${d.bonne} °C.` }
  : { ok: false, msg: `Le décalage du banc est donné par l'étalon : ${d.lecEtalon} − 100 = ${d.b > 0 ? '+' : '−'}${Math.abs(d.b)} °C. On le retire de la lecture du produit : ${d.lecProduit} ${d.b > 0 ? '−' : '+'} ${Math.abs(d.b)} = ${d.bonne} °C.` };
// Défi 2 : conclure
export const CONCLUS = { pur: 'Fusion nette, compatible avec le produit P pur', impur: 'Fusion étalée et abaissée : le produit est impur', autre: 'Fusion nette, mais pas à la valeur de P : ce n’est pas P' };
export function tirageConclusion() {
  const k = tire(['pur', 'impur', 'autre']), b = tire([-4, -3, -2, 2, 3, 4]), ref = PRODUIT.Tf;
  let Tf = ref, w = 0;
  if (k === 'impur') w = tire([0.02, 0.03, 0.04]); if (k === 'autre') Tf = ref + tire([-12, -9, 8, 11]);
  const p = plage(Tf, w), jit = k === 'pur' ? tire([-1, 0, 1]) : 0;
  return { k, b, Tf, w, lecDebut: Math.round(p.debut + b + jit), lecFin: Math.round(p.fin + b + jit), lecEtalon: ETALON.Tf + b, options: melange(Object.keys(CONCLUS)) };
}
export function diagConclusion(d, rep) {
  const dd = d.lecDebut - d.b, ff = d.lecFin - d.b;
  const base = `Après correction du décalage (${d.b > 0 ? '+' : '−'}${Math.abs(d.b)} °C), la fusion va de ${dd} à ${ff} °C ; la valeur de référence de P est ${PRODUIT.Tf} °C.`;
  const why = { pur: `${base} La fusion est nette (moins de 2 °C d'étalement) et la fin de fusion est à moins de ${U} °C de la référence : compatible avec P pur.`, impur: `${base} La fusion est étalée sur plusieurs degrés et la fin de fusion est sous la référence : une impureté abaisse et étale la fusion.`, autre: `${base} La fusion est nette, mais à une température éloignée de la référence (plus de ${U} °C) : c'est un autre corps pur.` };
  return { ok: rep === d.k, msg: why[d.k] };
}
