// Filet de sécurité d'une PARTIE de page : si elle plante à l'affichage, le reste de la page reste utilisable
// (avant : toute la page était remplacée par « Oups… », et personne n'était prévenu).
// Le plantage est signalé automatiquement à l'administrateur (signalements, motif « bug », message « [automatique] … »).
// Ce qui est envoyé : la page (adresse), le message d'erreur et l'endroit du code, le navigateur. Jamais le contenu du document ni le compte de l'élève.
// Plafonds : un même plantage n'est signalé qu'une fois par jour et par appareil, 3 signalements automatiques au plus par jour et par appareil
// (le serveur a ses propres plafonds pour tout le site : supabase/58).
import { Component } from "react";
import { signalerPlantage } from "./signalerPlantage";

// discret : en cas de plantage, la partie disparaît simplement (aides, bandeaux) ; secours : ce qui s'affiche à la place (sinon un message)
// cle : quand elle change (autre document…), on réessaie d'afficher la partie
export class FiletSecurite extends Component {
  constructor(p) { super(p); this.state = { erreur: null }; }
  static getDerivedStateFromError(erreur) { return { erreur }; }
  componentDidCatch(erreur, info) { signalerPlantage(erreur, info, this.props.zone); }
  componentDidUpdate(prec) { if (this.state.erreur && prec.cle !== this.props.cle) this.setState({ erreur: null }); }
  render() {
    if (!this.state.erreur) return this.props.children;
    if (this.props.discret) return null;
    if (this.props.secours) return this.props.secours;
    return <div role="alert" className="gr-avert" data-filet>
      Cette partie de la page n’a pas pu s’afficher (le problème a été signalé automatiquement). Le reste de la page fonctionne.{" "}
      <button type="button" onClick={() => this.setState({ erreur: null })} style={{ fontWeight: 700 }}>Réessayer</button>
    </div>;
  }
}
