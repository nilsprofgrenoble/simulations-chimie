// Modèle pur de la simulation 331 « Grandeurs photométriques : l’œil, le lumen et le lux » (TSTL, SPCL, Ondes, séquence 6).
// Une source monochromatique de longueur d’onde λ envoie un flux énergétique φén (en W) sur une surface d’aire S.
//  - Éclairement énergétique : Eén = φén / S (W/m²). Éclairement lumineux : Elum = φlum / S (lux = lm/m²).
//  - Flux lumineux : φlum = φén × K × V(λ), K = 683 lm/W (vision diurne, cônes) ou 1700 lm/W (vision nocturne, bâtonnets) ; V(λ) = efficacité lumineuse relative.
// Les courbes V(λ) (photopique, cônes) et V′(λ) (scotopique, bâtonnets) sont les courbes normalisées de la CIE, interpolées linéairement entre les points tabulés.
export const K_DIURNE = 683, K_NOCTURNE = 1700;
export const LAM_MIN = 350, LAM_MAX = 1000; // plage des sources (nm)
// Vision diurne (cônes), V(λ) ; points (λ en nm, valeur)
const PHOTOPIQUE = [[380, 0.00004], [390, 0.00012], [400, 0.0004], [410, 0.0012], [420, 0.004], [430, 0.0116], [440, 0.023], [450, 0.038], [460, 0.06], [470, 0.091], [480, 0.139], [490, 0.208], [500, 0.323], [510, 0.503], [520, 0.71], [530, 0.862], [540, 0.954], [550, 0.995], [555, 1], [560, 0.995], [570, 0.952], [580, 0.87], [590, 0.757], [600, 0.631], [610, 0.503], [620, 0.381], [630, 0.265], [640, 0.175], [650, 0.107], [660, 0.061], [670, 0.032], [680, 0.017], [690, 0.0082], [700, 0.0041], [710, 0.0021], [720, 0.00105], [730, 0.00052], [740, 0.00025], [750, 0.00012], [760, 0.00006], [770, 0.00003], [780, 0.000015]];
// Vision nocturne (bâtonnets), V′(λ)
const SCOTOPIQUE = [[380, 0.0006], [390, 0.0022], [400, 0.0093], [410, 0.0348], [420, 0.0966], [430, 0.1998], [440, 0.328], [450, 0.455], [460, 0.567], [470, 0.676], [480, 0.793], [490, 0.904], [500, 0.982], [507, 1], [510, 0.997], [520, 0.935], [530, 0.811], [540, 0.65], [550, 0.481], [560, 0.3288], [570, 0.2076], [580, 0.1212], [590, 0.0655], [600, 0.0332], [610, 0.0159], [620, 0.0074], [630, 0.0033], [640, 0.0015], [650, 0.00068], [660, 0.00031], [670, 0.00015], [680, 0.00007], [690, 0.00004], [700, 0.00002], [720, 0.000005], [740, 0.0000013], [780, 0.0000001]];
function interp(tab, nm) {
  if (nm < tab[0][0] || nm > tab[tab.length - 1][0]) return 0;
  let i = 0; while (i < tab.length - 2 && tab[i + 1][0] < nm) i++;
  const [x0, y0] = tab[i], [x1, y1] = tab[i + 1]; return y0 + (y1 - y0) * (nm - x0) / (x1 - x0);
}
export const V = (nm, vision = 'diurne') => interp(vision === 'diurne' ? PHOTOPIQUE : SCOTOPIQUE, nm);
export const K = vision => (vision === 'diurne' ? K_DIURNE : K_NOCTURNE);
export const phiLum = (phiEn, nm, vision = 'diurne') => phiEn * K(vision) * V(nm, vision);
export const eclairementEn = (phiEn, S) => phiEn / S;
export const eclairementLum = (phiEn, nm, S, vision = 'diurne') => phiLum(phiEn, nm, vision) / S;
export const maxCourbe = vision => (vision === 'diurne' ? 555 : 507);
// Couleur d’une longueur d’onde (nm) ; null hors de 380–780 nm
export function couleurNm(nm) {
  if (nm < 380 || nm > 780) return null; let r = 0, g = 0, b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else { r = 1; }
  const f = nm < 420 ? 0.35 + 0.65 * (nm - 380) / 40 : nm > 700 ? 0.35 + 0.65 * (780 - nm) / 80 : 1;
  return [Math.round(255 * r * f), Math.round(255 * g * f), Math.round(255 * b * f)];
}
export const domaineNm = nm => (nm < 380 ? 'ultraviolet' : nm <= 780 ? 'visible' : 'infrarouge');
// Luminosité perçue (0 à 1) d’une surface d’éclairement lumineux E (lux) : échelle logarithmique (la perception est compressive)
export const percu = E => Math.max(0, Math.min(1, Math.log10(1 + E) / 4.7));
// Défi 1 : égaler les éclairements lumineux de deux lampes
export const COMBOS_EGALER = [{ lA: 555, pA: 1, lB: 600 }, { lA: 555, pA: 1, lB: 620 }, { lA: 555, pA: 0.5, lB: 650 }, { lA: 510, pA: 1, lB: 620 }, { lA: 520, pA: 1, lB: 600 }, { lA: 540, pA: 1, lB: 610 }];
export const TOL_EGALER = 0.1, P_MIN = 0.1, P_MAX = 6;
export const puissanceEgale = (c, vision = 'diurne') => c.pA * V(c.lA, vision) / V(c.lB, vision);
export function tirageEgaler() { const c = COMBOS_EGALER[Math.floor(Math.random() * COMBOS_EGALER.length)]; return { ...c, pB: puissanceEgale(c), cle: Math.random() }; }
export function diagEgaler(d, pB) {
  const r = pB / d.pB;
  if (Math.abs(r - 1) <= TOL_EGALER) return { ok: true, msg: '' };
  if (Math.abs(pB / d.pA - 1) <= 0.06) return { ok: false, msg: 'Même puissance ne veut pas dire même éclairement lumineux : l’œil n’a pas la même sensibilité aux deux couleurs. Comparez V(λ) pour les deux longueurs d’onde.' };
  if (Math.abs(pB / (d.pA * V(d.lB) / V(d.lA)) - 1) <= 0.1) return { ok: false, msg: 'Vous avez inversé le rapport des efficacités : la lampe la moins bien vue par l’œil doit recevoir la plus grande puissance.' };
  return { ok: false, msg: r > 1 ? 'La lampe B paraît plus lumineuse que la lampe A : diminuez sa puissance.' : 'La lampe B paraît moins lumineuse que la lampe A : augmentez sa puissance.' };
}
// Défi 2 : lire V(λ) sur la courbe puis calculer le flux lumineux
export const LAMBDAS_FLUX = [500, 520, 540, 580, 600, 620], PUISSANCES_FLUX = [0.5, 2, 5];
export const TOL_FLUX = 0.15;
export function tirageFlux() { const lam = LAMBDAS_FLUX[Math.floor(Math.random() * LAMBDAS_FLUX.length)], phi = PUISSANCES_FLUX[Math.floor(Math.random() * PUISSANCES_FLUX.length)]; return { lam, phi, V: V(lam), phlum: phiLum(phi, lam), cle: Math.random() }; }
export function diagFlux(d, saisie) {
  const x = parseFloat(String(saisie).replace(',', '.').replace(/\s/g, ''));
  if (!isFinite(x) || x <= 0) return { ok: false, msg: 'Écrivez le flux lumineux en lumens.' };
  if (Math.abs(x / d.phlum - 1) <= TOL_FLUX) return { ok: true, msg: '' };
  if (Math.abs(x / (d.phi * K_DIURNE) - 1) <= 0.06) return { ok: false, msg: 'Vous avez oublié l’efficacité lumineuse relative V(λ) : le flux lumineux est φén × K × V(λ), pas φén × K.' };
  if (Math.abs(x / (d.phi * d.V) - 1) <= 0.1) return { ok: false, msg: 'Vous avez oublié le facteur K = 683 lm/W : le flux lumineux est φén × K × V(λ).' };
  if (Math.abs(x / (d.phi * K_NOCTURNE * d.V) - 1) <= 0.1) return { ok: false, msg: 'K = 1 700 lm/W est la valeur de la vision nocturne : ici, on est en vision diurne (K = 683 lm/W).' };
  return { ok: false, msg: x > d.phlum ? 'Votre flux lumineux est trop grand : relisez V(λ) sur la courbe de vision diurne, au niveau de la longueur d’onde marquée.' : 'Votre flux lumineux est trop petit : relisez V(λ) sur la courbe de vision diurne, au niveau de la longueur d’onde marquée.' };
}
