// Courbes exactes des exercices « L'aide qui s'efface » (dessins et valeurs sortent des mêmes équations).
/** pH au volume V (mL) d'un titrage par la soude (cB, mol/L) de VA mL d'acide (cA). pKa null : acide fort. Électroneutralité, Ke = 1,0×10⁻¹⁴. */
export function phTitrage({ cA, VA, cB, pKa }, V) {
  const na = cB * V / (VA + V), c = cA * VA / (VA + V), Ka = pKa == null ? null : 10 ** -pKa;
  let bas = -15, haut = 1;                    // log [H₃O⁺], par dichotomie
  for (let i = 0; i < 60; i++) {
    const m = (bas + haut) / 2, h = 10 ** m;
    if (h + na - 1e-14 / h - (Ka == null ? c : c * Ka / (Ka + h)) > 0) haut = m; else bas = m;
  }
  return -(bas + haut) / 2;
}
