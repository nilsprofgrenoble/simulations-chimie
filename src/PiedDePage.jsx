import { ecrireAuAuteur } from "./contact";
import { TEXTE2, ACCENT } from "./theme";
import { nomsSim } from "./suivi";
import { cheminSimulation, cheminChapitres } from "./slugs";
import { clicInterne } from "./liens";
import { ouvrirSignalement } from "./signalement";
import { Pic } from "./Pictos";

// Pied de page : présent en bas de toutes les pages du site (compact, sur fond clair).
const lien = { color: TEXTE2, textDecoration: 'none', background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit', fontSize: 13.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', minHeight: 28 };

export function PiedDePage({ naviguer, energyUrl }) {
  const aller = id => e => { e.preventDefault(); naviguer(id); };
  return (
    <footer style={{ background: '#ffffff', borderTop: '1px solid #d5dfeb', color: '#475569', padding: '12px 16px 64px', /* marge basse : les boutons flottants « Un problème ? » et « Calculatrice » ne cachent pas le texte */
      marginTop: 24, fontFamily: "'Nunito', 'Segoe UI', sans-serif", textAlign: 'center',
      /* fond blanc et filet étendus à toute la largeur de l'écran (sans créer de barre de défilement horizontale) */
      boxShadow: '0 0 0 100vmax #ffffff, 0 -1px 0 100vmax #d5dfeb', clipPath: 'inset(-1px -100vmax 0 -100vmax)' }}>
      <nav aria-label="Liens du pied de page" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '4px 20px' }}>
        <a href="?" onClick={aller(0)} style={lien}>Accueil</a>
        <a href={cheminSimulation(105, nomsSim[105] || '', import.meta.env.BASE_URL)} onClick={aller(105)} style={lien}>Pour les enseignants</a>
        <a href={`${import.meta.env.BASE_URL}trajectoire.html`} style={lien}>Trajectoire (correction)</a>
        <a href="?sim=47" onClick={aller(47)} style={lien}>À propos</a>
        <button type="button" onClick={() => ecrireAuAuteur('Paillasse virtuelle — message')} style={lien}>Contact</button>
        <button type="button" onClick={ouvrirSignalement} style={lien}><Pic n="flag"/>Signaler un problème</button>
        <a href="?sim=38" onClick={aller(38)} style={lien}>S’entraîner</a>
        <a href={cheminChapitres(import.meta.env.BASE_URL)} onClick={clicInterne(() => naviguer(82))} style={lien}>Tous les chapitres</a>
        <a href="?sim=104" onClick={aller(104)} style={lien}><Pic n="medal"/>Classement</a>
        <a href={cheminSimulation(110, nomsSim[110] || '', import.meta.env.BASE_URL)} onClick={aller(110)} style={lien}><Pic n="pin"/>Les établissements</a>
        <a href="?sim=39" onClick={aller(39)} style={lien}>Mon compte</a>
        <a href={energyUrl} style={lien}>Energy@School ↗</a>
        <a href="?sim=47" onClick={aller(47)} style={lien}>Données personnelles</a>
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" target="_blank" rel="noopener noreferrer" style={{ ...lien, color: ACCENT }}>Licence CC BY-NC-SA 4.0 ↗</a>
      </nav>
      <div style={{ marginTop: 6, fontSize: 12, lineHeight: 1.5 }}>
        © {new Date().getFullYear()} Nils Aronssohn · Paillasse virtuelle · réutilisation et adaptation libres, avec citation, hors usage commercial
      </div>
      <div style={{ marginTop: 2, fontSize: 12, lineHeight: 1.5 }}>
        Lecture sonore des parcours guidés : voix de synthèse Piper « siwis » (licence CC BY 4.0).
      </div>
      <div style={{ marginTop: 2, fontSize: 12, lineHeight: 1.5 }}>
        Animations, simulations (TP virtuels) et exercices corrigés de physique-chimie, de la Seconde au BTS.
      </div>
      <div data-mention-benevole style={{ marginTop: 2, fontSize: 12, lineHeight: 1.5 }}>
        Site personnel, conçu bénévolement par un enseignant : ce n’est pas un service officiel de l’Éducation nationale.{' '}
        <a href="?sim=47" onClick={aller(47)} style={{ color: '#475569', textDecoration: 'underline' }}>En savoir plus</a>
      </div>
    </footer>
  );
}
