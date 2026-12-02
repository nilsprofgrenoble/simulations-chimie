import { QuestionsDirectProf } from "./QuestionsDirectProf";
import { useSession } from "../serveur";
import { KIT } from "../commun";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 349 — ESSAI PUBLIC DES « QUESTIONS EN DIRECT » (hors menu, ouverte à tous, sans compte).
//  Un collègue découvre le déroulé complet avec la VRAIE interface (classe fictive, rien n'est envoyé ni enregistré).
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
      ? 'Vous venez de mener une séance complète, de « Lancer » à « Terminer ». Pour une vraie séance : « Mes classes », onglet Devoirs, « Question en direct ». Vos élèves se connectent avec leur identifiant, ou, sans compte, avec le code de la séance (case « Ouvrir aussi avec un code », ou « Séance avec code » dans « Mon compte et outils »).'
      : 'Vous venez de mener une séance complète, de « Lancer » à « Terminer ». Pour la faire avec votre classe : créez votre compte enseignant (2 minutes, adresse académique), puis lancez une « Séance avec code » : vos élèves tapent le code sur leur téléphone et répondent sans compte, comme les élèves fictifs de l’essai. Pour leur donner étoiles et conseils, ajoutez ensuite votre classe et remettez à chaque élève son identifiant.',
  };
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <p style={{ margin: '0 0 12px', color: KIT.txt, fontSize: 15.5, lineHeight: 1.55 }}>
        Une séance complète avec <b>une classe fictive</b> (30 élèves par défaut ; vous pouvez choisir 12, 24 ou 36 avant de lancer), sans compte et sans rien enregistrer : vous posez une question, les réponses arrivent, vous projetez, vous corrigez, puis le classement s’affiche.
      </p>
      <QuestionsDirectProf classe={CLASSE_ESSAI} eleves={[]} essaiPublic={essaiPublic} />
    </div>
  );
}
