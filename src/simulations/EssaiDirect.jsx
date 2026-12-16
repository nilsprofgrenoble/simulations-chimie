import { useState, useEffect } from "react";
import { QuestionsDirectProf } from "./QuestionsDirectProf";
import { useSession } from "../serveur";
import { demanderPremiereSeance } from "./directEtapes";
import { BANQUE_DIRECT } from "./directBanque";
import { lirePartage, garderRecue } from "./directPartage";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 349 — ESSAI PUBLIC DES « QUESTIONS EN DIRECT » (hors menu, ouverte à tous, sans compte).
//  Scénario visé : un collègue essaie seul, chez lui, avec une classe imaginaire ; ça lui plaît ;
//  il crée son compte (2 minutes) et revient directement à la préparation de sa séance avec code.
//  L'accueil, le bandeau, les conseils et la fin de l'essai sont dans EssaiParcours.jsx.
// ═══════════════════════════════════════════════════════════════════════════
const CLASSE_ESSAI = { id: 'essai', nom: 'Classe d’essai' };

export function SimulationEssaiDirect({ naviguer }) {
  const sess = useSession();
  const prof = sess?.profil?.role === 'prof';
  // Lien d'un collègue (« Envoyer cette séance à un collègue ») : mêmes questions ; gardées dans ce navigateur pour être proposées à la première visite de « Mes classes »
  const [partage] = useState(() => lirePartage(window.location.search, BANQUE_DIRECT));
  useEffect(() => { if (partage) garderRecue(partage); }, [partage]);
  // « Faire avec ma classe » : un enseignant déjà inscrit va droit à sa séance avec code ;
  // sinon il crée son compte, et la page « Mon compte » le ramène ensuite à cette séance (voir demanderPremiereSeance)
  const versVraie = () => { demanderPremiereSeance(); naviguer(prof ? 40 : 39); };
  const essaiPublic = {
    prof,
    sortir: () => naviguer(prof ? 40 : 105),
    libQuitter: 'Quitter l’essai',
    versVraie,
    libVraie: partage ? (prof ? 'Préparer cette séance : elle vous attend' : 'Créer mon compte : cette séance vous attend') : prof ? 'Préparer ma séance avec code' : 'Créer mon compte et préparer ma séance',
    autre: prof
      ? { texte: 'Déjà prêt\u00a0?', lib: 'Préparer une vraie séance', fn: versVraie }
      : { texte: 'Déjà convaincu\u00a0?', lib: 'Créer mon compte enseignant', fn: versVraie },
  };
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <QuestionsDirectProf classe={CLASSE_ESSAI} eleves={[]} essaiPublic={essaiPublic} essaiPartage={partage || undefined} />
    </div>
  );
}
