import { IconeFichier } from "./IconeFichier";
import { useEffect, useState } from "react";
import { API } from "./grapheurClasse";
import { estProf, useSession } from "./serveur";
import { demanderOuverture, IDS_OUTILS } from "./ouvertureFenetre";
import { ACCENT, ACCENT_CLAIR, TEXTE, TEXTE2, BORDURE } from "./theme";

// ============================================================
//  « MON ESPACE » : lanceur rapide des outils (tableur, grapheur, texte) et des documents récents.
//  Un clic sur un outil rouvre le dernier document de cet outil ; un clic sur un document récent l'ouvre directement.
//  Pas de rechargement de la page : on passe par la navigation interne du site.
//  Pour l'instant visible du seul administrateur (voir EnTete.jsx) ; à ouvrir ensuite aux comptes connectés.
// ============================================================
const OUTILS_ESPACE = [
  { cle: 'tableur',  nom: 'Tableur',  icone: '🧮', couleur: '#15803d', fond: '#dcfce7', desc: 'Mesures, formules, graphiques, modèles' },
  { cle: 'grapheur', nom: 'Grapheur', icone: '📈', couleur: '#1d4ed8', fond: '#dbeafe', desc: 'Anciens documents : ses outils sont maintenant dans le tableur' },
  { cle: 'texte',    nom: 'Texte',    icone: '📝', couleur: '#6d28d9', fond: '#ede9fe', desc: 'Titres, listes, impression' },
];
const parCle = Object.fromEntries(OUTILS_ESPACE.map(o => [o.cle, o]));

// Dernière liste connue : affichée tout de suite à la réouverture, puis rafraîchie
let derniere = null;
function useDocuments() {
  const [docs, setDocs] = useState(derniere);   // null : pas encore chargé
  useEffect(() => {
    let vivant = true;
    Promise.all(OUTILS_ESPACE.map(o => Promise.resolve(API.documents(o.cle)).then(l => (l || []).filter(f => !f.devoir).map(f => ({ ...f, outil: o.cle }))).catch(() => [])))
      .then(t => {
        const liste = t.flat().sort((a, b) => new Date(b.maj) - new Date(a.maj));
        derniere = liste;
        if (vivant) setDocs(liste);
      });
    return () => { vivant = false; };
  }, []);
  return docs;
}

function depuis(date) {
  const d = new Date(date), min = Math.round((Date.now() - d.getTime()) / 60000);
  if (!Number.isFinite(min) || min < 0) return '';
  if (min < 1) return 'à l’instant';
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  if (h < 48) return 'hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function EspaceOutils({ naviguer, fermer }) {
  const docs = useDocuments(), prof = estProf(useSession());
  const ouvrir = (outil, id) => { if (id) demanderOuverture(id); fermer(); naviguer(IDS_OUTILS[outil], undefined, false, true); };
  const recents = docs ? docs.slice(0, 6) : null;
  return (
    <div role="region" aria-label="Mon espace : outils et documents récents" data-espace="1"
      style={{ position: 'absolute', top: '100%', right: 'max(12px, calc((100% - 1920px) / 2 + clamp(16px, 2.5vw, 32px)))', width: 'min(780px, calc(100vw - 24px))', boxSizing: 'border-box',
        background: 'white', border: `1px solid ${BORDURE}`, borderTop: 'none', borderRadius: '0 0 18px 18px', boxShadow: '0 16px 36px rgba(15,23,42,.18)',
        padding: '16px 18px 14px', textAlign: 'left', maxHeight: 'calc(100vh - 70px)', overflowY: 'auto', fontFamily: "'Nunito', 'Segoe UI', sans-serif" }}>
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: ACCENT, marginBottom: 8 }}>Mes outils</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
        {OUTILS_ESPACE.map(o => {
          const dernier = docs && docs.find(f => f.outil === o.cle && f.moi_proprio);
          return (
            <button key={o.cle} onClick={() => ouvrir(o.cle, dernier ? dernier.id : null)} data-espace-outil={o.cle}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', minHeight: 64, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
                background: 'white', border: `2px solid ${o.fond}`, borderRadius: 14, color: TEXTE }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = o.couleur; e.currentTarget.style.background = o.fond; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = o.fond; e.currentTarget.style.background = 'white'; }}>
              <span aria-hidden="true" style={{ flexShrink: 0, width: 42, height: 42, borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><IconeFichier type={o.cle} t={40}/></span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'block', fontSize: 16, fontWeight: 800 }}>{o.nom}</span>
                <span style={{ display: 'block', fontSize: 12.5, color: TEXTE2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {docs === null ? o.desc : dernier ? `Reprendre « ${dernier.titre} »` : o.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: ACCENT, margin: '16px 0 6px' }}>Récents</div>
      {recents === null && [0, 1, 2].map(i => <div key={i} aria-hidden="true" style={{ height: 44, borderRadius: 10, background: '#eef2f7', marginBottom: 6 }} />)}
      {recents && recents.length === 0 && <p style={{ margin: '4px 0 6px', fontSize: 14, color: TEXTE2 }}>Aucun document pour le moment : choisissez un outil ci-dessus, il en crée un automatiquement.</p>}
      {recents && recents.length > 0 && <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {recents.map(f => {
          const o = parCle[f.outil];
          return (
            <li key={f.id}>
              <button onClick={() => ouvrir(f.outil, f.id)} data-espace-doc={f.id}
                style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 0, width: '100%', minHeight: 44, padding: '6px 8px', border: 'none', borderRadius: 10, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', color: TEXTE }}
                onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 30, height: 30, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><IconeFichier type={o.cle} t={28}/></span>
                <span style={{ minWidth: 0, flex: '1 1 220px', fontSize: 14.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.titre}</span>
                <span style={{ flexShrink: 0, fontSize: 12.5, color: TEXTE2, marginLeft: 'auto' }}>
                  {o.nom}{f.moi_proprio ? '' : ` · de ${f.proprietaire}`} · {depuis(f.maj)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${BORDURE}` }}>
        <button onClick={() => { fermer(); naviguer(326); }} data-espace-tous
          style={{ padding: '8px 14px', minHeight: 40, borderRadius: 999, border: `2px solid ${BORDURE}`, background: 'white', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 800, color: TEXTE }}>
          📂 Tous mes documents
        </button>
        {prof && <button onClick={() => { fermer(); naviguer(40); }} data-espace-classe
          style={{ padding: '8px 14px', minHeight: 40, borderRadius: 999, border: `2px solid ${BORDURE}`, background: 'white', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 800, color: TEXTE }}>
          🏫 Mes classes
        </button>}
        <span style={{ fontSize: 12, color: TEXTE2 }}>Échap pour fermer</span>
      </div>
    </div>
  );
}

// Bouton du bandeau : icône « grille » + « Mon espace » (icône seule sur petit écran)
export function BoutonEspace({ ouvert, surOutil, large, onClick }) {
  const actif = ouvert || surOutil;
  return (
    <button onClick={onClick} aria-expanded={ouvert} aria-haspopup="true" aria-label="Mon espace : outils et documents" title="Mon espace : outils et documents récents" data-bouton-espace
      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: large ? '6px 13px 6px 10px' : '6px 9px', minHeight: 36, borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 700,
        border: `2px solid ${actif ? ACCENT : BORDURE}`, background: actif ? ACCENT_CLAIR : 'white', color: TEXTE, flexShrink: 0 }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/>
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>
      </svg>
      {large && 'Mon espace'}
    </button>
  );
}
