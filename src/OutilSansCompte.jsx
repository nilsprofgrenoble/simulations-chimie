import "./OutilSansCompte.css";
import { IconeFichier } from "./IconeFichier";
import { Pic } from "./Pictos";
import outilGif from "./assets/accueil/outil.gif";
import outilJpg from "./assets/accueil/outil.jpg";

// ============================================================
//  Page courte affichée quand un visiteur sans compte ouvre un outil de travail sur ses mesures
//  (grapheur, tableur, texte, mes documents). Avant : retour muet à l'accueil.
//  Les documents sont enregistrés sur le site : sans compte, rien ne serait conservé. D'où l'explication
//  et l'aperçu en images (l'essai en direct n'existe pas : un document sans compte serait perdu).
// ============================================================
const OUTILS = {
  124: { type: 'grapheur', apercu: true, titre: 'Le grapheur', phrase: 'Tracer ses mesures et en discuter le modèle.',
    points: ['Saisir ou importer ses mesures et tracer le nuage de points.', 'Ajuster un modèle (droite, courbe) et regarder les écarts avec les mesures.', 'Discuter les hypothèses du modèle avant de conclure.'] },
  324: { type: 'tableur', apercu: true, titre: 'Le tableur', phrase: 'Saisir ses mesures, calculer, tracer.',
    points: ['Saisir ses mesures dans un classeur et calculer avec des formules.', 'Tracer des graphiques à partir du tableau.', 'Retrouver son classeur d’un appareil à l’autre.'] },
  325: { type: 'texte', titre: 'Le traitement de texte', phrase: 'Rédiger son compte rendu avec ses graphiques.',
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
          <img className="osc-anim" src={outilGif} alt={`Aperçu animé : des mesures dans le tableur, le graphique, puis deux modèles et leur intersection`} loading="lazy" />
          <img className="osc-fixe" src={outilJpg} alt="" loading="lazy" />
          <figcaption>Aperçu : mesures dans le tableur, graphique, modèles (avec un compte).</figcaption>
        </figure>
        )}
      </div>
    </section>
  );
}
