import { BoutonMail } from "../contact";
import { Pic } from "../Pictos";
import { nomsSim } from "../suivi";
import { cheminSimulation } from "../slugs";
import "./APropos.css";
import "./PourEnseignants.css";
import imgDirect from "../assets/direct-en-une-minute.webp";
import imgDirectFixe from "../assets/direct-en-une-minute-fixe.webp";

// ====================================================
//  PAGE 105 — POUR LES ENSEIGNANTS (hors menu : ouverte depuis le pied de page et l'accueil ; adresse propre /sim/105-pour-les-enseignants/)
//  But : lever la peur du premier pas. Un collègue doit comprendre en 30 secondes ce qu'il peut faire SANS rien configurer,
//  puis découvrir (seulement ensuite) le compte enseignant, qui est facultatif.
//  Habillage de « À propos » (APropos.css) + quelques styles propres (PourEnseignants.css).
// ====================================================

// Une simulation d'exemple par niveau : (identifiant, niveau affiché, ce que l'élève y fait). Le titre vient de App.jsx (nomsSim).
const EXEMPLES = [
  { id: 61, niveau: '2GT · Seconde', texte: 'Dissoudre, peser, remplir une fiole jaugée : le protocole se reconstitue étape par étape.' },
  { id: 2, niveau: '1G · Première spé PC', texte: 'Un titrage direct à conduire soi-même : équivalence, volume versé, concentration.' },
  { id: 8, niveau: 'TSTL · Terminale STL', texte: 'Un capteur de lumière Arduino : photorésistance, conditionneur, convertisseur et algorithme de contrôle.' },
  { id: 11, niveau: 'Post-bac · BTS MDC / IUT', texte: 'Concevoir la gamme d’étalonnage, exploiter la droite (résidus, limites de détection) et doser un échantillon.' },
];

export function SimulationPourEnseignants({ naviguer }) {
  const base = import.meta.env.BASE_URL;
  // vrai lien (adresse propre, explorable par les moteurs de recherche) qui navigue sans recharger la page
  const lien = id => ({ href: cheminSimulation(id, nomsSim[id] || '', base), onClick: e => { e.preventDefault(); naviguer(id); } });
  // page « Mon compte » (n° 39) : on y trouve la connexion et l'inscription libre des enseignants
  const lienCompte = { href: `${base}?sim=39`, onClick: e => { e.preventDefault(); naviguer(39); } };
  // essai public des Questions en direct (n° 349, sans adresse propre : comme « Mon compte », on passe par ?sim=)
  const lienEssai = { href: `${base}?sim=349`, onClick: e => { e.preventDefault(); naviguer(349); } };
  // essai public des devoirs (n° 357, même principe)
  const lienEssaiDevoirs = { href: `${base}?sim=357`, onClick: e => { e.preventDefault(); naviguer(357); } };
  // essai public « créer sa classe » (n° 359)
  const lienEssaiClasse = { href: `${base}?sim=359`, onClick: e => { e.preventDefault(); naviguer(359); } };
  // essai public du tableur (n° 400)
  const lienEssaiTableur = { href: `${base}?sim=400`, onClick: e => { e.preventDefault(); naviguer(400); } };
  // essai public du TP à rendre (n° 358)
  const lienEssaiTP = { href: `${base}?sim=358`, onClick: e => { e.preventDefault(); naviguer(358); } };
  return (
    <div className="ap">

      {/* 1 · En-tête : une phrase, deux voies (sans compte / avec un compte) */}
      <section className="pe-hero" aria-labelledby="pe-titre">
        <span className="ap-etiquette">Pour les enseignants</span>
        <h1 id="pe-titre">Vos élèves manipulent, <mark>vous gardez la main.</mark></h1>
        <p>La Paillasse virtuelle est un site gratuit de simulations de chimie et de physique, conçu par un professeur pour ses classes. Pour l’essayer : <b>un lien, une simulation, trente secondes.</b> Pas d’inscription, pas d’installation, rien à configurer.</p>
        <div className="pe-voies">
          <section className="pe-voie" aria-labelledby="pe-voie-1">
            <span className="pe-voie-etiq">Élèves sans compte · dès demain</span>
            <h2 id="pe-voie-1">Simulations, exercices et questions en direct</h2>
            <p>Vos élèves travaillent avec un lien ou un code, sur leur téléphone ou l’ordinateur de la salle, sans compte. Pour lancer une séance en direct, votre compte enseignant gratuit suffit.</p>
            <div className="pe-actions">
              <a className="ap-bouton" data-essai-hero {...lienEssai}>Essayer une séance en direct (2 min)</a>
              <a className="ap-bouton pe-sec" {...lien(2)}>Essayer une simulation</a>
            </div>
          </section>
          <section className="pe-voie pe-voie-compte" aria-labelledby="pe-voie-2">
            <span className="pe-voie-etiq">Avec un compte · gratuit</span>
            <h2 id="pe-voie-2">Classes, devoirs, TP et suivi</h2>
            <p>Vous créez vos classes, vous donnez du travail et vous voyez qui l’a fait. Seul ou avec toute l’équipe de la classe.</p>
            <div className="pe-actions">
              <a className="ap-bouton" href="#avec-classe" data-voir-classe>Voir ce qu’on fait avec une classe</a>
              <a className="ap-bouton pe-sec" {...lienCompte}>Créer mon compte enseignant</a>
            </div>
          </section>
        </div>
      </section>

      <aside className="pe-arduino" data-arduino-debutant>
        <div>
          <b>Jamais utilisé Arduino ? Commencez ici, sans carte.</b>
          <p>Quatre courtes simulations pour câbler, téléverser et lire un programme sans rien casser, avant de brancher une vraie carte devant vos élèves. Un parcours pour vous, un autre pour eux (1STL, TSTL).</p>
        </div>
        <a className="ap-bouton" href={`${base}arduino.html`}>Commencer sans carte</a>
      </aside>

      {/* 2 · Sans compte */}
      <div className="ap-titre-section" id="sans-compte"><h2>Sans compte : en classe, c’est simple</h2></div>
      <div className="ap-grille">
        <section className="ap-carte">
          <span className="pe-num" aria-hidden="true">1</span>
          <h3>Un lien ou un code</h3>
          <p>Vous donnez l’adresse d’une simulation, ou le code court d’un exercice (du type ANA23) que l’élève saisit sur la page d’accueil. Ça fonctionne sur téléphone, tablette et ordinateur.</p>
        </section>
        <section className="ap-carte">
          <span className="pe-num" aria-hidden="true">2</span>
          <h3>Trois façons de travailler</h3>
          <p>Chaque simulation propose un parcours guidé pour entrer dans le sujet pas à pas, une exploration libre pour manipuler et se tromper sans risque, puis un défi pour vérifier qu’on a compris.</p>
        </section>
        <section className="ap-carte">
          <span className="pe-num" aria-hidden="true">3</span>
          <h3>Pas de compte pour s’entraîner</h3>
          <p>Un élève peut faire les simulations et les exercices sans rien créer : sa progression est mémorisée sur son appareil. Un compte (un identifiant que vous lui donnez, sans nom ni adresse mail) ne sert que pour les devoirs, le suivi de classe et les Questions en direct avec étoiles.</p>
          <p data-remise-a-niveau>Un élève peut aussi <b>se remettre à niveau seul</b> : « <a href={`${base}?sim=38`} onClick={e => { e.preventDefault(); naviguer(38); }}>Je m’entraîne</a> » le mène au chapitre voulu, avec ses simulations et ses exercices, chacun portant un code (SAPP, ANA, REA, VAL) que vous pouvez noter sur une fiche.</p>
        </section>
      </div>

      <section className="pe-direct" aria-labelledby="pe-direct-titre">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={imgDirectFixe} />
          <img src={imgDirect} width="880" height="608" loading="lazy" alt="Une séance de questions en direct, pas à pas : Mes classes et l’onglet Questions en direct, le code affiché en grand au tableau, les élèves qui rejoignent, la question avec le nombre de réponses, la correction, puis le top 5 de la séance. Classe et élèves imaginaires." />
        </picture>
        <div>
          <h2 id="pe-direct-titre">Questions en direct : une séance en une minute</h2>
          <p>Vous posez une question à toute la classe, les élèves répondent sur leur téléphone, et vous projetez les résultats au tableau <b>sans aucun nom</b>. En fin de séance, un top 5 s’affiche avec des numéros (« Élève 7 ») ou le pseudo choisi par les élèves qui ont un compte.</p>
          <ul className="pe-liste">
            <li><b>Avec un code</b> affiché au tableau : le plus rapide, rien à écrire (choisissez vos questions en 2 minutes, ou laissez-nous en tirer 5 sur ce que vous avez déjà traité), <b>aucun compte pour les élèves</b> (votre compte enseignant, gratuit, suffit pour lancer la séance).</li>
            <li><b>Avec leur identifiant</b> (une fiche à imprimer, deux minutes en début de cours) : les élèves gagnent des étoiles et des conseils.</li>
          </ul>
          <a className="ap-bouton" {...lienEssai}>Essayer une séance (2 minutes)</a>
          <small className="pe-note">Vous choisissez votre chapitre, une classe fictive de 30 élèves répond (et vous êtes l’un d’eux) : rien n’est enregistré.</small>
        </div>
      </section>

      <p className="pe-intro" data-carte-lien>La Paillasse est déjà utilisée dans plusieurs établissements : <a {...lien(110)}>voir la carte des établissements</a>.</p>

      <div className="ap-titre-section"><h2>Un exemple par niveau</h2></div>
      <nav className="pe-niveaux" aria-label="Exemples de simulations">
        {EXEMPLES.map(e => (
          <a key={e.id} {...lien(e.id)}>
            <b>{e.niveau}</b>
            <span>{nomsSim[e.id] || `Simulation ${e.id}`}</span>
            <small>{e.texte}</small>
          </a>
        ))}
      </nav>


      <p className="pe-intro" data-essai-tableur-intro>Envie de voir d’abord l’outil de travail des élèves ? <a data-essai-tableur-lien {...lienEssaiTableur}>Découvrir le tableur</a> : mesures, graphique, modèle et envoi au compte rendu, en 5 étapes, sans compte.</p>

      {/* 3 · Avec une classe : un parcours, chaque étape a son essai de 2 minutes */}
      <div className="ap-titre-section" id="avec-classe"><h2>Avec une classe : essayez chaque étape en 2 minutes</h2></div>
      <p className="pe-intro">Chaque essai ouvre le vrai site avec une classe imaginaire de 30 élèves : rien n’est créé, rien n’est enregistré, pas besoin de compte.</p>
      <ol className="pe-parcours" aria-label="Les étapes avec une classe">
        <li className="ap-carte">
          <span className="pe-num" aria-hidden="true">1</span>
          <h3>Créer sa classe</h3>
          <p>Le site fabrique les comptes élèves (un identifiant, aucun nom) et vous imprimez des fiches à distribuer, avec mot de passe et QR code de connexion.</p>
          <a className="ap-bouton" data-essai-classe-lien {...lienEssaiClasse}>Essayer (2 min)</a>
        </li>
        <li className="ap-carte">
          <span className="pe-num" aria-hidden="true">2</span>
          <h3>Donner un devoir, voir qui l’a fait</h3>
          <p>Un bouton « Donner en devoir » apparaît en haut des simulations : une liste d’exercices et de simulations, une date limite. Le suivi montre qui a travaillé, les exercices ratés par plusieurs élèves (de quoi préparer une reprise) et les élèves à relancer.</p>
          <a className="ap-bouton" data-essai-devoirs-lien {...lienEssaiDevoirs}>Essayer (2 min)</a>
        </li>
        <li className="ap-carte">
          <span className="pe-num" aria-hidden="true">3</span>
          <h3>Donner un TP à rendre</h3>
          <p>Un tableur pour les mesures et un compte rendu à compléter, une copie par élève (ou par binôme). L’élève y ajoute ses courbes en un clic et rend ; vous corrigez copie par copie, avec un commentaire et un niveau.</p>
          <a className="ap-bouton" data-essai-tp-lien {...lienEssaiTP}>Essayer (3 min)</a>
        </li>
        <li className="ap-carte">
          <span className="pe-num" aria-hidden="true">4</span>
          <h3>Corriger par compétences</h3>
          <p>Trajectoire est un outil à part pour corriger vos copies par compétences et générer des fiches de remédiation liées aux exercices du site.</p>
          <a className="ap-bouton pe-sec" href={`${base}trajectoire.html`}>Découvrir Trajectoire</a>
        </li>
      </ol>

      {/* 4 · Partage entre collègues : le meilleur moteur d'adoption (de collègue à collègue, dans le même lycée) */}
      <section className="pe-equipe" id="equipe" aria-labelledby="pe-equipe-titre" data-pe-equipe>
        <svg className="pe-equipe-schema" viewBox="0 0 300 220" role="img" aria-label="Une seule classe au centre, quatre professeurs autour, les mêmes élèves pour tous.">
          <g stroke="#9fb7d3" strokeWidth="2" strokeDasharray="5 5">
            <line x1="150" y1="110" x2="58" y2="40"/><line x1="150" y1="110" x2="242" y2="40"/><line x1="150" y1="110" x2="58" y2="180"/><line x1="150" y1="110" x2="242" y2="180"/>
          </g>
          <rect x="95" y="78" width="110" height="64" rx="16" fill="#0b4f94"/>
          <text x="150" y="104" textAnchor="middle" fill="#fff" style={{ font: "800 17px 'Outfit', sans-serif" }}>TSTL 1</text>
          <text x="150" y="126" textAnchor="middle" fill="#dbe8f7" style={{ font: '600 12.5px Inter, sans-serif' }}>mêmes élèves</text>
          {[[58, 40, 'Ondes'], [242, 40, 'SP'], [58, 180, 'CDD'], [242, 180, 'PCM']].map(([x, y, t]) => (
            <g key={t}>
              <circle cx={x} cy={y} r="27" fill="#fff4dd" stroke="#f5a31a" strokeWidth="2.5"/>
              <text x={x} y={y + 5} textAnchor="middle" fill="#8a4b00" style={{ font: "800 14px 'Outfit', sans-serif" }}>{t}</text>
            </g>))}
        </svg>
        <div>
          <span className="pe-pastille">STL · BTS</span>
          <h2 id="pe-equipe-titre">Toute l’équipe sur la même classe</h2>
          <p>En STL, les professeurs d’une classe (ondes, systèmes et procédés, chimie et développement durable, PCM) suivent les mêmes élèves avec les mêmes comptes. En BTS, cours et TP ensemble. <b>Les élèves n’ont qu’un identifiant</b>, quel que soit le nombre de professeurs.</p>
          <ul className="pe-liste">
            <li>Vous invitez un collègue avec son adresse : il voit la classe, ses élèves et leurs résultats, donne ses devoirs, choisit son chapitre en cours et lance ses questions en direct. Il peut inviter les autres à son tour.</li>
            <li>Chaque devoir dit quel professeur l’a donné, et les élèves voient la liste de leurs professeurs sur le site.</li>
            <li>Pas encore de compte ? Il reçoit un mail d’invitation de votre part et crée le sien en deux minutes avec son adresse académique.</li>
            <li>Seul le professeur qui a créé la classe peut la supprimer, la renommer ou retirer un collègue ; il peut aussi la passer à un collègue (départ, changement de service).</li>
          </ul>
          <a className="ap-bouton" data-essai-equipe-lien {...lienEssaiClasse}>Essayer : créer et partager une classe (2 min)</a>
        </div>
      </section>

      <section className="pe-compte" id="pe-compte" aria-labelledby="pe-compte-titre">
        <div>
          <span className="pe-pastille">Compte enseignant · gratuit</span>
          <h2 id="pe-compte-titre">Créez votre compte en deux minutes</h2>
          <p>Avec votre adresse académique, sans attendre ma réponse : classes, comptes élèves, devoirs et suivi de la progression.</p>
          <a className="ap-bouton" {...lienCompte}>Créer mon compte enseignant</a>
        </div>
        <ol className="pe-etapes" aria-label="Les trois étapes">
          <li><span className="pe-num" aria-hidden="true">1</span><span>Vous indiquez votre nom et votre adresse académique (prenom.nom@ac-…).</span></li>
          <li><span className="pe-num" aria-hidden="true">2</span><span>Vous recevez tout de suite un mail avec un lien.</span></li>
          <li><span className="pe-num" aria-hidden="true">3</span><span>Vous choisissez votre mot de passe : c’est fini, vous êtes connecté·e.</span></li>
        </ol>
      </section>

      <div className="ap-titre-section"><h2>Une question, un coup de main</h2></div>
      <div className="ap-grille pe-deux">
        <section className="ap-carte">
          <h3>Pas d’adresse académique ?</h3>
          <p>Le compte est ouvert aux enseignants qui ont une adresse académique (ac-…). Si ce n’est pas votre cas, ou si le mail n’arrive pas, écrivez-moi en deux lignes (établissement, discipline) : je vous ouvre un compte à la main.</p>
          <BoutonMail libelle={<><Pic n="mail"/>Me demander un compte</>} sujet="Demande de compte enseignant — Paillasse virtuelle" couleur="#0b4f94" plein
            corps={'Bonjour,\n\nJe suis enseignant·e (établissement : …, discipline : …) et je souhaite un compte pour moi et mes classes.\n\nMerci !'} />
        </section>
        <section className="ap-carte">
          <h3>Un coup de main</h3>
          <p>Vous hésitez, ou vous voulez une simulation adaptée à votre séquence ? Écrivez-moi : je préfère un message « je ne comprends pas » à un site qu’on n’ose pas ouvrir.</p>
          <BoutonMail libelle={<><Pic n="mail"/>Me poser une question</>} sujet="Question d'enseignant — Paillasse virtuelle" couleur="#0b4f94" plein />
        </section>
        <section className="ap-carte">
          <h3>Utilisation libre</h3>
          <p>Vous pouvez utiliser le site avec vos élèves et en partager les liens sans demander d’autorisation. Il suffit de citer l’auteur (Nils Aronssohn, lycée Argouges, Grenoble). Les conditions détaillées sont dans la page « À propos ».</p>
        </section>
      </div>

    </div>
  );
}
