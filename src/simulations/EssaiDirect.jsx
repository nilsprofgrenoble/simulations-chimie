import { QuestionsDirectProf } from "./QuestionsDirectProf";
import { ELEVES_FICTIFS } from "./directEssai";
import { useSession } from "../serveur";
import { KIT } from "../commun";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 349 — ESSAI PUBLIC DES « QUESTIONS EN DIRECT » (hors menu, ouverte à tous, sans compte).
//  Un collègue découvre le déroulé complet avec la VRAIE interface (douze élèves fictifs, rien n'est envoyé ni enregistré).
//  À la fin, on lui propose de créer son compte enseignant (ou de rejoindre ses classes s'il est déjà connecté).
// ═══════════════════════════════════════════════════════════════════════════
const CLASSE_ESSAI = { id: 'essai', nom: 'Classe d’essai' };

export function SimulationEssaiDirect({ naviguer }) {
  const sess = useSession();
  const prof = sess?.profil?.role === 'prof';
  const essaiPublic = {
    sortir: () => naviguer(prof ? 40 : 39),
    libQuitter: prof ? 'Retour à mes classes' : 'Créer mon compte enseignant',
    libVraie: prof ? 'Ouvrir mes classes' : 'Créer mon compte enseignant',
    texteBravo: prof
      ? 'Vous venez de mener une séance complète, de « Lancer » à « Terminer ». Pour une vraie séance : « Mes classes », onglet Devoirs, « Question en direct ». Vos élèves se connectent avec leur identifiant.'
      : 'Vous venez de mener une séance complète, de « Lancer » à « Terminer ». Pour la faire avec votre classe : créez votre compte enseignant (2 minutes, adresse académique), ajoutez votre classe et remettez à chaque élève son identifiant. Les élèves se connectent sur leur téléphone et répondent comme vos douze élèves fictifs.',
  };
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <p style={{ margin: '0 0 12px', color: KIT.txt, fontSize: 15.5, lineHeight: 1.55 }}>
        Une séance complète avec <b>douze élèves fictifs</b>, sans compte et sans rien enregistrer : vous posez une question, les réponses arrivent, vous projetez, vous corrigez, puis le classement s’affiche.
      </p>
      <QuestionsDirectProf classe={CLASSE_ESSAI} eleves={ELEVES_FICTIFS} essaiPublic={essaiPublic} />
    </div>
  );
}
