import "./OutilSansCompte.css";
import { IconeFichier } from "./IconeFichier";
import { Pic } from "./Pictos";
import grapheurAnim from "./assets/mesures-tableur-grapheur.webp";
import grapheurFixe from "./assets/mesures-tableur-grapheur-fixe.webp";
import tableurAnim from "./assets/tableur-calcul.webp";
import tableurFixe from "./assets/tableur-calcul-fixe.webp";
import texteAnim from "./assets/texte-compte-rendu.webp";
import texteFixe from "./assets/texte-compte-rendu-fixe.webp";

// ============================================================
//  Page courte affichée quand un visiteur sans compte ouvre un outil de travail sur ses mesures
//  (grapheur, tableur, texte, mes documents). Avant : retour muet à l'accueil.
//  Les documents sont enregistrés sur le site : sans compte, rien ne serait conservé. D'où l'explication
//  et l'aperçu animé (l'essai en direct n'existe pas : un document sans compte serait perdu).
// ============================================================
const OUTILS = {
  124: { type: 'grapheur', apercu: { anim: grapheurAnim, fixe: grapheurFixe, w: 720, h: 326, alt: 'Aperçu animé : des mesures de loi d’Ohm saisies dans le tableur, les points qui apparaissent dans le graphique, puis la droite de modélisation', legende: 'Aperçu : des mesures, le graphique, la droite de modélisation (avec un compte).' }, titre: 'Le grapheur', phrase: 'Tracer ses mesures et en discuter le modèle.',
    points: ['Saisir ou importer ses mesures et tracer le nuage de points.', 'Ajuster un modèle (droite, courbe) et regarder les écarts avec les mesures.', 'Discuter les hypothèses du modèle avant de conclure.'] },
  324: { type: 'tableur', apercu: { anim: tableurAnim, fixe: tableurFixe, w: 720, h: 326, alt: 'Aperçu animé : la tension et l’intensité saisies dans le tableur, puis une colonne de puissance P = U × I calculée par une formule recopiée vers le bas', legende: 'Aperçu : une colonne calculée par une formule, recopiée vers le bas (avec un compte).' }, titre: 'Le tableur', phrase: 'Saisir ses mesures, calculer, tracer.',
    points: ['Saisir ses mesures dans un classeur et calculer avec des formules.', 'Tracer des graphiques à partir du tableau.', 'Retrouver son classeur d’un appareil à l’autre.'] },
  325: { type: 'texte', apercu: { anim: texteAnim, fixe: texteFixe, w: 720, h: 488, alt: 'Aperçu animé : un compte rendu de TP qui s’écrit (titre, objectif, commentaire), puis le graphique du tableur inséré dans le texte', legende: 'Aperçu : un compte rendu qui s’écrit, puis le graphique inséré (avec un compte).' }, titre: 'Le traitement de texte', phrase: 'Rédiger son compte rendu avec ses graphiques.',
    points: ['Écrire son compte rendu de TP.', 'Y insérer ses graphiques et ses tableaux.', 'Le retrouver d’un appareil à l’autre.'] },
  326: { type: 'cr', titre: 'Mes documents', phrase: 'Retrouver ses classeurs, graphiques et comptes rendus.',
    points: ['Tous ses documents au même endroit.', 'Les rouvrir d’un appareil à l’autre.', 'Les rendre à son enseignant quand il le demande.'] },
};

export function OutilSansCompte({ id, session, onStart }) {
  const o = OUTILS[id] || OUTILS[124];
  // Session présente mais profil pas encore chargé : on n'affiche pas l'explication à quelqu'un qui est en fait connecté
  if (session && !session.profil) return <p role="status" className="osc-attente">Chargement de votre compte…</p>;
  const versCompte = role => {
    try { const u = new URL(window.location.href); u.search = ''; u.searchParams.set('sim', '39'); if (role === 'prof') u.searchParams.set('profil', 'prof'); window.history.replaceState(null, '', u.toString()); } catch { /* sans adresse : le choix se fait sur la page */ }
    onStart(39);
  };
  return (
    <section className="osc" data-outil-sans-compte={id} aria-labelledby="osc-titre">
      <div className="osc-tete">
        <span aria-hidden="true" className="osc-ico"><IconeFichier type={o.type} t={56} /></span>
        <div>
          <span className="osc-etiquette">Outil avec un compte</span>
          <h1 id="osc-titre">{o.titre}</h1>
          <p className="osc-phrase">{o.phrase}</p>
        </div>
      </div>
      <div className="osc-corps">
        <div className="osc-texte">
          <ul>{o.points.map(p => <li key={p}><Pic n="ok" />{p}</li>)}</ul>
          <p className="osc-pourquoi"><b>Pourquoi un compte ?</b> Tes documents sont enregistrés sur le site pour que tu les retrouves et que ton enseignant puisse les relire. Sans compte, rien ne serait conservé.</p>
          <div className="osc-actions">
            <button type="button" className="osc-bouton" onClick={() => versCompte('eleve')} data-connexion-eleve>Je suis élève : me connecter</button>
            <button type="button" className="osc-bouton osc-clair" onClick={() => versCompte('prof')} data-connexion-prof>Je suis enseignant·e : me connecter ou créer mon compte</button>
          </div>
          <p className="osc-aussi">Sans compte, vous pouvez déjà <button type="button" onClick={() => onStart(349)}>essayer les questions en direct</button> ou <button type="button" onClick={() => onStart(357)}>donner un devoir</button>, ou <button type="button" onClick={() => onStart(0)}>revenir à l’accueil</button>.</p>
        </div>
        {o.apercu && (
        <figure className="osc-apercu">
          <img className="osc-anim" src={o.apercu.anim} width={o.apercu.w} height={o.apercu.h} alt={o.apercu.alt} loading="lazy" />
          <img className="osc-fixe" src={o.apercu.fixe} width={o.apercu.w} height={o.apercu.h} alt="" loading="lazy" />
          <figcaption>{o.apercu.legende}</figcaption>
        </figure>
        )}
      </div>
    </section>
  );
}
