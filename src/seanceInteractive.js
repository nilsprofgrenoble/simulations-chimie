// La liste des questions interactives choisies par l'enseignant pour sa séance en direct (page « Questions interactives », ?sim=601).
// Gardée sur son appareil seulement : rien de nouveau dans la base, chaque question se lance comme depuis le catalogue (PariDirect.jsx).
const CLE = 'pv-seance-interactive';
export function lireSeanceInteractive() {
  try {
    const v = JSON.parse(window.localStorage.getItem(CLE));
    if (v && Array.isArray(v.cles)) return { cles: v.cles, faites: Array.isArray(v.faites) ? v.faites : [] };
  } catch { /* sans mémoire */ }
  return { cles: [], faites: [] };
}
export function ecrireSeanceInteractive(liste) {
  try {
    if (liste.cles.length) window.localStorage.setItem(CLE, JSON.stringify(liste));
    else window.localStorage.removeItem(CLE);
  } catch { /* sans mémoire */ }
}
export const oublierSeanceInteractive = () => ecrireSeanceInteractive({ cles: [], faites: [] });

// Les activités réellement lancées pendant la séance en cours (liste choisie ou catalogue), pour l'écran de fin projeté.
const LANCEES = 'paillasse-direct-lancees';
export function lireLancees(seanceId) {
  try { const m = JSON.parse(window.sessionStorage.getItem(LANCEES) || 'null'); return m && m.id === seanceId && Array.isArray(m.cles) ? m.cles : []; } catch { return []; }
}
export function noterLancee(seanceId, cle) {
  const cles = lireLancees(seanceId);
  if (cles.includes(cle)) return;
  try { window.sessionStorage.setItem(LANCEES, JSON.stringify({ id: seanceId, cles: [...cles, cle] })); } catch { /* stockage refusé : pas de récapitulatif */ }
}
