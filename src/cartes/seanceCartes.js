// Une séance de questions en direct vue par les cartes : chaque carte prend la place d'un « élève sans compte » (supabase/51),
// à la première fois qu'on la lit. Aucune modification de la base.
import { rejoindreAvecCarte, questionCouranteInvite, repondreInvite, activiteCouranteInvite, repondreActiviteInvite } from '../simulations/direct';

const CLE = 'cartes-seance';
const lire = code => { try { const m = JSON.parse(localStorage.getItem(CLE)); return m?.code === code ? m.places : {}; } catch { return {}; } };
const ecrire = (code, places) => { try { localStorage.setItem(CLE, JSON.stringify({ code, places })); } catch { /* sans mémoire : les cartes rejoindront de nouveau */ } };

// Une seule instance par code : quitter puis recommencer ne doit pas faire arriver les cartes deux fois
const ouvertes = new Map();
export function ouvrirSeance(code) {
  if (!ouvertes.has(code)) ouvertes.set(code, creer(code));
  return ouvertes.get(code);
}
function creer(code) {
  let places = lire(code), file = Promise.resolve();
  // une seule arrivée à la fois : une carte lue deux fois de suite ne prend pas deux places
  const ajouter = n => {
    file = file.catch(() => {}).then(async () => {
      if (places[n]) return;
      const p = await rejoindreAvecCarte(code, Number(n));
      places = { ...places, [n]: { jeton: p.jeton, numero: p.numero } }; ecrire(code, places);
    });
    return file;
  };
  const etat = async () => {
    const [n, p] = Object.entries(places)[0] || [];
    if (!p) return null;
    const e = await questionCouranteInvite(p.jeton);
    if (e?.inconnu) { delete places[n]; ecrire(code, places); return null; }   // place retirée par le professeur : on en reprendra une
    return e;
  };
  const envoyer = (n, question, lettre) => repondreInvite(places[n].jeton, question, { choix: lettre });
  // activité lancée au tableau (« Avant », « Selon vous »…) : une seule réponse par carte, remplacée si elle change
  const activite = async () => { const [, p] = Object.entries(places)[0] || []; return p ? activiteCouranteInvite(p.jeton) : null; };
  const envoyerActivite = (n, pari, trace) => repondreActiviteInvite(places[n].jeton, pari, trace);
  return { ajouter, etat, envoyer, activite, envoyerActivite, places: () => places, oublier: n => { delete places[n]; ecrire(code, places); } };
}
