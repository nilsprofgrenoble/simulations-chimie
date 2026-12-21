// Ligne « Avant de commencer : 3 notions à vérifier › » sous le niveau, dans la barre de titre des simulations qui ont des prérequis
// (ou « Prêt pour cette simulation ✓ » quand toutes les notions sont cochées sur l'appareil ; « Et ensuite ? › » quand elle n'a que des suites).
// Elle ouvre la page du thème, sur la carte de la simulation, prérequis dépliés. Rien d'autre ne change dans la simulation.
// Visible du seul administrateur tant que THEMES_VISIBLES est false (src/simulations/themesVisibles.js) : le contrôle est dans App.jsx.
// Jamais affichée sur les pages (niveau COMPTE) ni sur les outils (niveau OUTIL, ex. le simulateur de titrages 436) : même contrôle dans App.jsx.
import { niveauxSim } from "./lectureSonore";
import { FICHES, ID_PAGE_THEME, prerequisDe, ensuiteDe, lireJeSais, nbAVerifier } from "./themes";

export default function LigneAvantCommencer({ id, naviguer }) {
  const f = FICHES[id];
  if (!f) return null;
  const aPre = prerequisDe(id, niveauxSim).length > 0;
  if (!aPre && ensuiteDe(id, niveauxSim).length === 0) return null;
  const n = aPre ? nbAVerifier(id, niveauxSim, lireJeSais()) : 0;
  const texte = aPre ? (n > 0 ? `Avant de commencer : ${n} notion${n > 1 ? 's' : ''} à vérifier` : 'Prêt pour cette simulation ✓') : 'Et ensuite ?';
  const adresse = `?sim=${ID_PAGE_THEME}&theme=${f.theme}&carte=${id}`;
  return (
    <a className="barre-titre-prerequis" href={adresse} data-avant-de-commencer
      onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); naviguer(ID_PAGE_THEME, undefined, false, false, { theme: f.theme, carte: String(id) }); window.scrollTo({ top: 0 }); }}
      style={{ display: 'flex', alignItems: 'center', minHeight: 44, margin: '-8px 0 -14px', fontFamily: "'Nunito', sans-serif", fontSize: 14, fontWeight: 800, lineHeight: 1.3, color: aPre && n === 0 ? '#14532d' : '#0b4f94', textDecoration: 'underline' }}>
      {texte} ›
    </a>);
}
