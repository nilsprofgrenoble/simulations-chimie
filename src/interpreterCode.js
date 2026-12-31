import { resoudreCode } from "./resoudreCode";

// Un seul champ pour tous les codes : 6 chiffres = séance de questions en direct ; lettres + chiffres (SIM132, ANA23, VAL181…) = simulation ou exercice.
// Renvoie { seance } (6 chiffres), { sim, ex } ou { erreur }.
export function interpreterCode(saisie, simulations) {
  const t = String(saisie || '').trim();
  if (!t) return { erreur: 'Tape un code : 6 chiffres pour une séance (123 456), ou des lettres et un numéro pour une simulation ou un exercice (SIM132, ANA23).' };
  if (/^[\d\s]+$/.test(t)) {
    const c = t.replace(/\s/g, '');
    return c.length === 6 ? { seance: c } : { erreur: `Un code de séance compte 6 chiffres (tu en as tapé ${c.length}). Pour une simulation ou un exercice, tape des lettres puis un numéro : SIM132, ANA23.` };
  }
  const r = resoudreCode(t, simulations);
  if (r) return { sim: r.sim, ex: r.ex };
  return { erreur: 'Ce code n’existe pas. Un code de séance a 6 chiffres (123 456) ; un code de simulation ou d’exercice s’écrit avec des lettres (SAPP, ANA, REA, VAL, SIM ou PAS) puis un numéro, par exemple SIM132 ou ANA23.' };
}

// Ouvre « Rejoindre une séance » avec le code déjà rempli (la page lit ?code=)
export function adresseSeance(code) {
  try { const u = new URL(window.location.href); u.search = ''; u.searchParams.set('sim', '352'); u.searchParams.set('code', code); window.history.replaceState(null, '', u.toString()); } catch { /* sans adresse */ }
}
