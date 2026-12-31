// Modèle de la chaudière (sim 605, TSTL) : puissance reçue par l'eau, puissance de combustion, débit de combustible.
export const C_EAU = 4180;      // J·kg⁻¹·K⁻¹
export const L_VAP = 2.26e6;    // J·kg⁻¹, à 100 °C sous pression atmosphérique
export const T_EB = 100;        // °C
// Pouvoirs calorifiques inférieurs : valeurs usuelles, données à l'élève (elles varient avec la composition)
export const COMBUSTIBLES = {
  gaz: { nom: 'Gaz naturel', pci: 36e6, unite: 'm³' },
  fioul: { nom: 'Fioul', pci: 42.6e6, unite: 'kg' },
  propane: { nom: 'Propane', pci: 46e6, unite: 'kg' },
  bois: { nom: 'Granulés de bois', pci: 17e6, unite: 'kg' },
};
// qmh : débit d'eau en kg/h ; te, ts : températures en °C ; vapeur : sortie en vapeur à 100 °C ; eta : rendement entre 0 et 1
export function chaudiere({ qmh, te, ts, vapeur, eta, comb }) {
  const qm = qmh / 3600;
  const P1 = qm * C_EAU * ((vapeur ? T_EB : ts) - te);
  const P2 = vapeur ? qm * L_VAP : 0;
  const P = P1 + P2;
  const Pcomb = P / eta;
  const q = Pcomb / COMBUSTIBLES[comb].pci;
  return { qm, P1, P2, P, Pcomb, pertes: Pcomb - P, q, qh: q * 3600 };
}
