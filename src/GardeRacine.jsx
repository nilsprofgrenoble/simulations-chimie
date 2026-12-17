// Filet de sécurité de toute l'application : si une page plante à l'affichage, on ne laisse plus une page blanche.
// Message simple + « Revenir à l'accueil » / « Recharger ». L'erreur est gardée (détail repliable) pour retrouver la cause.
// Cas particulier : un fichier du site introuvable parce qu'une nouvelle version vient d'être publiée → on recharge tout seul, une fois.
import { Component } from "react";
import { signalerPlantage } from "./signalerPlantage";

const CLE_RECHARGE = "garde-racine-rechargement";
const CLE_ERREUR = "derniere-erreur-site";
const ERREUR_DE_VERSION = /dynamically imported module|Importing a module script failed|Loading chunk|Failed to fetch dynamically/i;

export class GardeRacine extends Component {
  constructor(p) { super(p); this.state = { erreur: null }; }
  static getDerivedStateFromError(erreur) { return { erreur }; }
  componentDidCatch(erreur, info) {
    const texte = `${new Date().toISOString()} · ${window.location.href}\n${erreur?.stack || erreur}\n${info?.componentStack || ''}`.slice(0, 3000);
    try { window.localStorage.setItem(CLE_ERREUR, texte); } catch { /* sans mémorisation */ }
    signalerPlantage(erreur, info, "site");   // l'administrateur est prévenu (sauf nouvelle version publiée)
    try {
      if (ERREUR_DE_VERSION.test(String(erreur?.message || erreur)) && !window.sessionStorage.getItem(CLE_RECHARGE)) {
        window.sessionStorage.setItem(CLE_RECHARGE, "1");
        window.location.reload();
      }
    } catch { /* sans importance */ }
  }
  render() {
    if (!this.state.erreur) return this.props.children;
    const accueil = import.meta.env.BASE_URL || "/";
    let detail = "";
    try { detail = window.localStorage.getItem(CLE_ERREUR) || String(this.state.erreur); } catch { detail = String(this.state.erreur); }
    const bouton = (plein) => ({ padding: "10px 20px", fontSize: 16, fontWeight: 700, borderRadius: 10, cursor: "pointer", border: "2px solid #0b4f94", background: plein ? "#0b4f94" : "#fff", color: plein ? "#fff" : "#0b4f94" });
    return (
      <div role="alert" data-garde-racine style={{ maxWidth: 560, margin: "12vh auto", padding: "0 20px", textAlign: "center", fontFamily: "'Nunito', 'Segoe UI', sans-serif", color: "#1e293b" }}>
        <h1 style={{ fontSize: 24, margin: "0 0 10px" }}>Oups, cette page n’a pas pu s’afficher</h1>
        <p style={{ fontSize: 16, lineHeight: 1.5, margin: "0 0 20px" }}>Ce n’est pas de votre faute et rien n’est perdu. Revenez à l’accueil ou rechargez la page.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <a href={accueil} data-retour-accueil style={{ ...bouton(true), textDecoration: "none" }}>Revenir à l’accueil</a>
          <button type="button" onClick={() => window.location.reload()} style={bouton(false)}>Recharger la page</button>
        </div>
        <details style={{ marginTop: 28, textAlign: "left", fontSize: 13, color: "#475569" }}>
          <summary style={{ cursor: "pointer" }}>Détail technique (à transmettre si le problème se reproduit)</summary>
          <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", background: "#f1f5f9", padding: 10, borderRadius: 8, maxHeight: 220, overflow: "auto" }}>{detail}</pre>
        </details>
      </div>);
  }
}
