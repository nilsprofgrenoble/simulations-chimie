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
  // essai public du TP à rendre (n° 358)
  const lienEssaiTP = { href: `${base}?sim=358`, onClick: e => { e.preventDefault(); naviguer(358); } };
  return (
    <div className="ap">

      <section className="pe-hero" aria-labelledby="pe-titre">
        <span className="ap-etiquette">Pour les enseignants</span>
        <h1 id="pe-titre">Vos élèves manipulent, <mark>vous gardez la main.</mark></h1>
        <p>La Paillasse virtuelle est un site gratuit de simulations de chimie et de physique, conçu par un professeur pour ses classes. Pour l’essayer : <b>un lien, une simulation, trente secondes.</b> Pas d’inscription, pas d’installation, rien à configurer.</p>
        <a className="ap-bouton" data-essai-hero {...lienEssai}>Essayer une séance en direct (2 min)</a>
        <a className="ap-bouton" data-essai-devoirs-hero {...lienEssaiDevoirs}>Essayer les devoirs (2 min)</a>
        <a className="ap-bouton" data-essai-tp-hero {...lienEssaiTP}>Essayer un TP à rendre (3 min)</a>
        <a className="ap-bouton" {...lien(2)}>Essayer une simulation</a>
        <a className="ap-bouton" {...lienCompte}>Créer mon compte enseignant</a>
        <a className="ap-bouton" href={`${base}trajectoire.html`}>Corriger avec Trajectoire</a>
      </section>

      <div className="ap-titre-section"><h2>En classe, c’est simple</h2></div>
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
          <p>Un élève peut faire les simulations et les exercices sans rien créer : sa progression est mémorisée sur son appareil. Un compte (un identifiant que vous lui donnez, sans nom ni adresse mail) ne sert que pour les devoirs, le suivi de classe et les Questions en direct.</p>
        </section>
      </div>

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

      <div className="ap-titre-section"><h2>Questions en direct : une séance en une minute</h2></div>
      <section className="pe-direct" aria-label="Questions en direct">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={imgDirectFixe} />
          <img src={imgDirect} width="880" height="608" loading="lazy" alt="Séance de questions en direct : l’écran du professeur, la question ouverte aux élèves, la projection au tableau, la correction, puis le top 5 de la séance." />
        </picture>
        <div>
          <p>Vous posez une question à toute la classe, les élèves répondent sur leur téléphone, et vous projetez les résultats au tableau <b>sans aucun nom</b>. En fin de séance, un top 5 s’affiche avec des numéros (« Élève 7 ») ou, pour les élèves qui ont un compte, le pseudo qu’ils ont choisi.</p>
          <p>Pour une vraie séance, deux façons : vos élèves répondent <b>sans compte, avec un code</b> affiché au tableau (le plus rapide, rien à préparer), ou se connectent avec l’identifiant que vous leur remettez (une fiche à imprimer, deux minutes en début de cours) pour gagner étoiles et conseils. <b>Pour voir comment ça se passe, essayez tout de suite, sans compte :</b> vous choisissez votre chapitre, une classe fictive de 30 élèves répond (et vous êtes l’un d’eux), rien n’est enregistré.</p>
          <a className="ap-bouton" {...lienEssai}>Essayer une séance (2 minutes)</a>
        </div>
      </section>

      <div className="ap-titre-section" id="pe-suivi"><h2>Pour suivre vos classes (facultatif)</h2></div>
      <div className="ap-grille">
        <section className="ap-carte">
          <h3>Vos classes, vos élèves</h3>
          <p>Vous créez une classe, le site fabrique les comptes élèves, et vous imprimez des fiches à distribuer (identifiant, mot de passe et QR code de connexion).</p>
          <p><a className="ap-bouton" data-essai-classe-lien {...lienEssaiClasse}>Créer une classe imaginaire (2 min)</a></p>
        </section>
        <section className="ap-carte">
          <h3>Des devoirs en un clic</h3>
          <p>Un bouton « Donner en devoir » apparaît en haut des simulations : vous composez une liste d’exercices et de simulations avec une date limite, et vous voyez qui l’a fait.</p>
          <p><a className="ap-bouton" data-essai-devoirs-lien {...lienEssaiDevoirs}>Essayer avec une classe imaginaire (2 min)</a></p>
        </section>
        <section className="ap-carte">
          <h3>Des TP à rendre</h3>
          <p>Un tableur pour les mesures et un compte rendu à compléter, une copie par élève (ou par binôme). L’élève y ajoute ses courbes en un clic et rend ; vous corrigez copie par copie, avec un commentaire et un niveau.</p>
          <p><a className="ap-bouton" data-essai-tp-lien {...lienEssaiTP}>Essayer un TP à rendre (3 min)</a></p>
        </section>
        <section className="ap-carte">
          <h3>Ce qui a été raté</h3>
          <p>Le suivi montre qui a travaillé cette semaine, les exercices que plusieurs élèves ont ratés (de quoi préparer une reprise en classe) et les élèves à relancer.</p>
        </section>
      </div>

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
