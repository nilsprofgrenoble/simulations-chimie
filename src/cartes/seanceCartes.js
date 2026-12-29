// Une séance de questions en direct vue par les cartes : chaque carte prend la place d'un « élève sans compte » (supabase/51),
// numérotée dans l'ordre (carte 5 = « Élève 5 » si personne n'a rejoint avant). Aucune modification de la base.
import { rejoindreAvecCode, questionCouranteInvite, repondreInvite } from '../simulations/direct';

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
  // une seule arrivée à la fois : le serveur numérote dans l'ordre des arrivées
  const installer = (nombre, progres) => {
    file = file.catch(() => {}).then(async () => {
      for (let n = 1; n <= nombre; n++) {
        if (places[n]) continue;
        const p = await rejoindreAvecCode(code);
        places = { ...places, [n]: { jeton: p.jeton, numero: p.numero } }; ecrire(code, places); progres?.(n);
      }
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
  return { installer, etat, envoyer, places: () => places, oublier: n => { delete places[n]; ecrire(code, places); } };
}
