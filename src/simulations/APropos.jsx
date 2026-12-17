import { BoutonMail } from "../contact";
import { Pic } from "../Pictos";
import "./APropos.css";

// ====================================================
//  PAGE 47 — À PROPOS ET CONTACT (hors menu : ouverte depuis le bas du menu et le pied de page)
//  Même habillage que l'accueil (cartes arrondies, Outfit, bleu #0b4f94, touche orange).
//  Quatre blocs : le projet, les personnes qui m'ont inspiré, les outils et données, l'info pratique.
// ====================================================
const lienExt = { color: '#0b4f94', fontWeight: 700 };

function Personne({ nom, role, children }) {
  return (
    <div className="ap-pers">
      <h4>{nom}</h4>
      <p className="ap-role">{role}</p>
      <p>{children}</p>
    </div>
  );
}

export function SimulationAPropos() {
  const base = import.meta.env.BASE_URL;
  return (
    <div className="ap">

      <section className="ap-hero" aria-labelledby="ap-titre">
        <img className="ap-photo" src={`${base}nils-aronssohn.webp`} alt="Nils Aronssohn" width="200" height="200" />
        <div>
          <span className="ap-etiquette">À propos</span>
          <h1 id="ap-titre">Derrière la <mark>Paillasse virtuelle</mark></h1>
          <h2>Pourquoi ce site ?</h2>
          <p>Je voulais que mes élèves puissent manipuler une expérience sans la verrerie : changer un paramètre, observer, recommencer. J’ai commencé par écrire ces simulations en Python, puis en HTML, jusqu’à obtenir le site actuel. Vous pouvez l’utiliser avec vos élèves et en partager les liens sans demander d’autorisation.</p>
          <h2>Qui se cache derrière ?</h2>
          <p>Je suis Nils Aronssohn, professeur de physique-chimie au lycée Argouges, à Grenoble. Je construis ce site pour mes élèves et je le partage avec les collègues qui souhaitent l’utiliser. Les sources et inspirations sont citées plus bas.</p>
          <a className="ap-bouton" href="https://fr.linkedin.com/in/nils-aronssohn" target="_blank" rel="noopener noreferrer">Mon profil LinkedIn ↗</a>
        </div>
      </section>

      <div className="ap-titre-section"><h2>Qui m’a inspiré</h2></div>
      <div className="ap-grille">
        <Personne nom="Marc-Olivier REULA" role="Enseignant en BTS Métiers de la Chimie, ENCPB (Paris)">
          Source d’inspiration ultime pour la conception de ce site. Il est le GOAT de ce qu’il est possible de faire avec un ordinateur.
        </Personne>
        <Personne nom="Xavier BATAILLE" role="Enseignant en BTS Métiers de la Chimie, ENCPB (Paris)">
          Le modèle de simulation CLHP en phase inverse est issu de ses travaux publiés sur RNChimie (2008). Ses relectures de plusieurs simulations du site m’ont été très précieuses.
        </Personne>
        <Personne nom="Jean LAMERENX" role="Enseignant en CPGE, lycée Louis-le-Grand (Paris)">
          Mon aventure dans le codage a commencé à son atelier Python des JIREC 2024. Les courbes i=f(E) du site sont parties du code qu’il y a partagé.
        </Personne>
      </div>

      <div className="ap-titre-section"><h2>Outils et données</h2></div>
      <div className="ap-grille">
        <Personne nom="Claude (Anthropic)" role="Assistant IA">
          Je développe l’ensemble des simulations par itérations successives en collaboration avec Claude.
        </Personne>
        <Personne nom="MassBank" role="Spectres de masse">
          Les spectres (ionisation électronique 70 eV) de la simulation « CPG couplée à la spectrométrie de masse » viennent de la base ouverte{' '}
          <a href="https://massbank.eu" target="_blank" rel="noopener noreferrer" style={lienExt}>MassBank</a> (Faculty of Engineering, University of Tokyo, <code>MSBNK-Fac_Eng_Univ_Tokyo-…</code>), sous licence{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" target="_blank" rel="noopener noreferrer" style={lienExt}>CC BY-NC-SA 4.0</a>. Je les ai simplifiés (pics principaux conservés) ; ils gardent leur licence d’origine.
        </Personne>
        <Personne nom="GL Sciences" role="Indices de rétention">
          Les indices de rétention de Kováts utilisés dans les simulations de CPG sont tirés des notes d’application GL Sciences GT063 (colonne apolaire InertCap 5) et GT065 (colonne polaire InertCap WAX), complétés par un modèle de rétention ajusté sur ces données.
        </Personne>
      </div>

      <div className="ap-titre-section"><h2>Infos pratiques</h2></div>
      <div className="ap-grille">
        <section className="ap-carte">
          <h3>Contact</h3>
          <p>Une erreur, une remarque, une idée de simulation, une question sur l’utilisation en classe ? Écrivez-moi.</p>
          <BoutonMail libelle={<><Pic n="mail"/>Écrire à l’auteur</>} sujet="Paillasse virtuelle — message" couleur="#0b4f94" plein />
        </section>
        <section className="ap-carte" data-mention-benevole>
          <h3>Un site personnel et bénévole</h3>
          <p>La Paillasse virtuelle est un site personnel, conçu et maintenu bénévolement par un enseignant de physique-chimie. Ce n’est pas un service officiel de l’Éducation nationale.</p>
          <p>Le site peut être momentanément indisponible, et une panne peut faire perdre le travail des derniers jours (devoirs, documents, progression) : gardez une copie de ce qui compte. La base est sauvegardée chaque semaine.</p>
        </section>
        <section className="ap-carte">
          <h3>Licence et réutilisation</h3>
          <p>© {new Date().getFullYear()} Nils Aronssohn. Le site et son contenu sont mis à disposition sous licence{' '}
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" target="_blank" rel="noopener noreferrer" style={lienExt}>CC BY-NC-SA 4.0</a> :
            vous pouvez les consulter, les utiliser, les partager et les adapter, y compris en classe, à condition de citer l’auteur (Nils Aronssohn, lycée Argouges, Grenoble), de faire un lien vers paillasse-virtuelle.fr et vers la licence, d’indiquer vos modifications et de diffuser vos versions sous la même licence. L’usage commercial n’est pas autorisé. Les données de tiers citées ci-dessus (spectres MassBank notamment) restent soumises à leur propre licence.</p>
        </section>
      </div>

      <section className="ap-donnees">
        <h3>Données personnelles</h3>
        <ul className="ap-resume">
          <li>Aucun nom ni adresse mail d’élève : un identifiant choisi par le professeur suffit, et le compte est facultatif.</li>
          <li>Ni cookie, ni publicité, ni service de statistiques, ni police ou bibliothèque extérieure : tout est hébergé sur le site lui-même.</li>
          <li>Chaque 1er septembre (à partir de 2027), les élèves des classes non conservées n’ont plus de classe : leur compte est gardé deux mois, puis supprimé le 31 octobre s’ils n’ont pas rejoint une nouvelle classe.</li>
        </ul>
        <div className="ap-donnees-grille">
          <div>
            <h4>Ce que le compte élève enregistre</h4>
            <p>Le compte est facultatif. Il enregistre le temps passé sur les simulations et les résultats aux exercices, et, pour les TP, les documents de travail et les copies rendues. Ces données sont visibles de l’élève et de son professeur, et ne sont pas notées.</p>
            <p>Le bouton « Un problème ? » reste utilisable sans compte, de façon anonyme. Un élève connecté peut y joindre son identifiant (case cochée par défaut, qu’il peut décocher) : seul l’administrateur du site le voit, uniquement pour le remercier une fois le signalement traité ; cette mention disparaît avec le compte, à la suppression du 1er septembre.</p>
          </div>
          <div>
            <h4>Classements</h4>
            <p>Un élève peut, s’il le choisit (case à cocher, décochée par défaut, modifiable à tout moment), apparaître dans le classement public du site : seuls s’affichent alors un pseudo tiré d’une liste (jamais un nom), le nom de son établissement, le nom de sa classe et ses scores.</p>
            <p>Le classement propre à une classe n’est visible que des élèves de cette classe et de leur professeur, et seulement pour ceux qui ont choisi de montrer leur pseudo à leur classe : soit en cochant la case dans « Ma classe », soit en cliquant sur un pseudo proposé sur la carte « Choisis ton pseudo », qui le dit en toutes lettres avant le clic. L’élève peut se retirer à tout moment. Les petits titres donnés après une séance de questions en direct (laurier, lièvre, tortue) sont calculés à partir des réponses de la séance, sans donnée de plus, et ne s’affichent que pour ces pseudos visibles, aux seuls élèves de la classe et à leur professeur. Lors d’une séance de questions en direct, le classement projeté en fin de séance n’affiche que les pseudos choisis ; un élève sans pseudo y apparaît comme « Élève anonyme ».</p>
          </div>
          <div>
            <h4>Durée de conservation</h4>
            <p>Chaque année, le <strong>1er septembre</strong> (à partir du 1er septembre 2027), les élèves des classes que leur professeur ne conserve pas sont retirés de leur classe. Leurs documents et copies rendus dans la classe, leur pseudo visible et l’adresse IP enregistrée par le service de connexion sont alors effacés. Leur compte est gardé <strong>sans classe jusqu’au 31 octobre</strong> (identifiant, mot de passe, résultats, étoiles et niveau) pour leur permettre de rejoindre leur nouvelle classe avec un code donné par leur professeur ; un élève qui n’a pas rejoint de classe à cette date voit son compte supprimé avec toutes ses données. Un élève peut télécharger son bilan à tout moment (Mon compte). Aucune donnée nouvelle n’est collectée : ni nom, ni adresse mail. Les professeurs sont prévenus par courriel en juin puis fin août.</p>
            <p>Une classe dont les comptes ont été supprimés reste dans « Mes classes », vide, avec les devoirs de son professeur. Les comptes et documents des enseignants ne sont pas concernés.</p>
          </div>
          <div>
            <h4>Exceptions et suppression à la demande</h4>
            <p>Un professeur peut conserver une classe une année de plus, par exemple pour suivre les mêmes élèves de Première en Terminale ; ce choix se fait classe par classe dans « Mes classes » et doit être renouvelé chaque année. Sont aussi gardées une seule fois : les classes créées depuis le 1er juillet (pour la rentrée) et, à leur première rentrée, les classes déclarées « sur deux ans » (BTS par exemple).</p>
            <p>À tout moment, le professeur peut supprimer un compte élève ou une classe entière (suppression définitive, qui efface les mêmes données).</p>
          </div>
          <div>
            <h4>Questions en direct, sans compte</h4>
            <p>Pour une séance « avec code », l’élève n’a pas besoin de compte : il tape le code affiché par son professeur et reçoit simplement un numéro (« Élève 3 »), sans nom, sans pseudo, sans adresse. Ses réponses ne servent qu’à la séance (affichage des résultats et classement du moment) et sont effacées automatiquement une heure après la fin de la séance. Aucun bilan nominatif n’est conservé pour ces élèves.</p>
            <p>Après une séance avec code, les questions de la séance restent sur le téléphone de l’élève jusqu’au soir pour qu’il puisse les refaire ; elles ne sont envoyées à personne.</p>
            <p>Avec ou sans compte, pour lui montrer ses progrès (« 4 sur 5, la dernière fois sur ce chapitre : 2 sur 5 »), le téléphone garde aussi, pour chaque chapitre, la date de la dernière séance et le score obtenu, pendant 60 jours au plus. Ces trois informations ne contiennent ni nom ni identifiant, ne sont envoyées à personne et ne servent qu’à l’élève, sur ce téléphone.</p>
          </div>
          <div>
            <h4>Adresses IP et hébergement</h4>
            <p>Le site ne se sert pas des adresses IP, mais, comme sur tout site, les prestataires techniques les voient au moment de la connexion :</p>
            <ul>
              <li>les pages sont servies par GitHub Pages (GitHub, société américaine), qui les garde dans ses journaux techniques ;</li>
              <li>les comptes et les données des élèves sont dans une base hébergée à Paris (Supabase), dont le service de connexion enregistre l’adresse IP de chaque session ouverte ; elle n’est visible ni des professeurs ni des élèves, et disparaît avec la suppression du compte ;</li>
              <li>le formulaire d’inscription des enseignants conserve l’adresse IP 48 heures au plus, pour limiter les abus, et les courriels d’inscription sont envoyés par Brevo (France).</li>
            </ul>
          </div>
          <div>
            <h4>Compte enseignant</h4>
            <p>Le compte enseignant enregistre, pour proposer des défis d’appropriation du site (« Mon parcours »), la date de première réalisation de quelques actions (voir le site comme un élève, imprimer les fiches de connexion, essayer les questions en direct…). Ce journal ne contient aucune donnée d’élève et n’est consulté qu’en nombre, pour savoir quelles fonctions les enseignants utilisent.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
