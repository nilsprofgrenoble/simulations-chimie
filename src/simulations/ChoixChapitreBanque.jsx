import { useState } from "react";
import { arbreBanque, filtrerArbre } from "./arbreBanque";
import { KIT } from "../commun";

// ═══════════════════════════════════════════════════════════════════════════
//  CHOIX DU CHAPITRE DANS LA BANQUE « QUESTIONS EN DIRECT » (côté professeur) : un arbre à trois étages plutôt qu'une liste plate.
//  Niveau (onglets) → rubrique (groupes repliables, celle du chapitre courant est dépliée) → [sous-rubrique] → chapitre.
//  On reprend la hiérarchie et l'ordre du menu du site (src/chapitres.js) ; seuls les chapitres qui ont une banque apparaissent.
//  Un champ de recherche (titre, rubrique, sous-thèmes) traverse tous les niveaux : il reste utilisable avec des dizaines de chapitres.
//    banque   : BANQUE_DIRECT        valeur : id du chapitre courant        onChoisir : id => void
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', GRIS = '#475569';
export function ChoixChapitreBanque({ banque, valeur, onChoisir, sansNombres = false }) {
  const arbre = arbreBanque(banque);
  const courant = banque[valeur];
  const nivCourant = arbre.find(n => n.rubriques.some(r => r.groupes.some(g => g.chapitres.some(c => c.id === valeur))))?.key || arbre[0]?.key;
  const [ouvert, setOuvert] = useState(false), [recherche, setRecherche] = useState(''), [niv, setNiv] = useState(nivCourant);
  const cherche = recherche.trim().length > 0;
  const vue = filtrerArbre(arbre, recherche);
  const affiches = cherche ? vue : vue.filter(n => n.key === niv);
  const nbQ = n => n.rubriques.reduce((s, r) => s + r.groupes.reduce((t, g) => t + g.chapitres.reduce((u, c) => u + c.nb, 0), 0), 0);
  const nbC = n => n.rubriques.reduce((s, r) => s + r.groupes.reduce((t, g) => t + g.chapitres.length, 0), 0);
  const choisir = id => { onChoisir(id); setOuvert(false); setRecherche(''); };
  const cheminCourant = (() => { const n = arbre.find(x => x.key === nivCourant); const r = n?.rubriques.find(x => x.groupes.some(g => g.chapitres.some(c => c.id === valeur))); return [n?.label, r?.nom].filter(Boolean).join(' › '); })();
  const bouton = { border: `1.5px solid ${KIT.bord}`, background: '#fff', borderRadius: 12, cursor: 'pointer', font: 'inherit' };

  return (
    <div data-choix-chapitre style={{ display: 'grid', gap: 8, flex: '1 1 100%' }}>
      <button type="button" onClick={() => { setNiv(nivCourant); setOuvert(o => !o); }} aria-expanded={ouvert}
        style={{ ...bouton, display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', padding: '8px 12px', border: `2px solid ${ACCENT}` }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', color: GRIS, fontSize: 12.5 }}>Chapitre · {cheminCourant}</span>
          <b style={{ fontSize: 16 }}>{courant?.titre}</b>
          {!sansNombres && <span style={{ color: GRIS, fontSize: 13.5 }}> · {courant?.questions.length} questions</span>}
        </span>
        <span style={{ color: ACCENT, fontWeight: 800, fontSize: 14, whiteSpace: 'nowrap' }}>{ouvert ? 'Fermer ▴' : 'Changer ▾'}</span>
      </button>

      {ouvert && (
        <div data-arbre-chapitres style={{ border: `1.5px solid ${KIT.bord}`, borderRadius: 14, background: '#fff', padding: 10, display: 'grid', gap: 8 }}>
          <input type="search" value={recherche} onChange={e => setRecherche(e.target.value)} placeholder="Rechercher : titrage, Hansen, tampon…" aria-label="Rechercher un chapitre ou un sujet"
            style={{ padding: '9px 12px', fontSize: 15, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, boxSizing: 'border-box', width: '100%' }} />
          {!cherche && arbre.length > 1 && (
            <div role="tablist" aria-label="Niveau" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {arbre.map(n => (
                <button key={n.key} type="button" role="tab" aria-selected={n.key === niv} onClick={() => setNiv(n.key)}
                  style={{ ...bouton, padding: '6px 12px', fontWeight: 800, fontSize: 14, background: n.key === niv ? ACCENT : '#fff', color: n.key === niv ? '#fff' : '#0f172a', borderColor: n.key === niv ? ACCENT : KIT.bord }}>
                  {n.label} <span style={{ fontWeight: 500, opacity: .85 }}>({nbC(n)})</span>
                </button>))}
            </div>)}
          <div style={{ display: 'grid', gap: 6, maxHeight: '56vh', overflowY: 'auto' }}>
            {!affiches.length && <div style={{ color: GRIS, padding: 8 }}>Aucun chapitre ne correspond à « {recherche} ».</div>}
            {affiches.map(n => (
              <div key={n.key} style={{ display: 'grid', gap: 6 }}>
                {cherche && <div style={{ fontWeight: 800, color: ACCENT, fontSize: 14 }}>{n.label}</div>}
                {n.rubriques.map(r => {
                  const contientCourant = r.groupes.some(g => g.chapitres.some(c => c.id === valeur));
                  const nc = r.groupes.reduce((s, g) => s + g.chapitres.length, 0), nq = r.groupes.reduce((s, g) => s + g.chapitres.reduce((t, c) => t + c.nb, 0), 0);
                  return (
                    <details key={`${n.key}-${r.nom}-${cherche ? 's' : 'n'}`} open={contientCourant || cherche} style={{ border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: '4px 10px', background: '#f8fafc' }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 14.5, padding: '6px 0' }}>{r.nom} <span style={{ color: GRIS, fontWeight: 500, fontSize: 13 }}>· {nc} chapitre{nc > 1 ? 's' : ''}{sansNombres ? '' : `, ${nq} questions`}</span></summary>
                      <div style={{ display: 'grid', gap: 4, paddingBottom: 8 }}>
                        {r.groupes.map(g => (
                          <div key={g.sous || '-'} style={{ display: 'grid', gap: 4 }}>
                            {g.sous && <div style={{ color: GRIS, fontSize: 12.5, fontWeight: 700, margin: '4px 0 0', textTransform: 'uppercase', letterSpacing: .3 }}>{g.sous}</div>}
                            {g.chapitres.map(c => (
                              <button key={c.id} type="button" onClick={() => choisir(c.id)} aria-current={c.id === valeur ? 'true' : undefined} data-chapitre-banque={c.id}
                                style={{ ...bouton, display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left', padding: '9px 12px', minHeight: 44, background: c.id === valeur ? '#dce9f7' : '#fff', borderColor: c.id === valeur ? ACCENT : KIT.bord }}>
                                <span style={{ flex: 1, minWidth: 0 }}>{c.id === valeur ? '✓ ' : ''}<b>{c.titre}</b></span>
                                {!sansNombres && <span style={{ color: GRIS, fontSize: 13, whiteSpace: 'nowrap' }}>{c.nb} q.</span>}
                              </button>))}
                          </div>))}
                      </div>
                    </details>);
                })}
              </div>))}
          </div>
          {!cherche && !sansNombres && <div style={{ color: GRIS, fontSize: 12.5 }}>{nbQ(vue.find(n => n.key === niv) || { rubriques: [] })} questions dans « {arbre.find(n => n.key === niv)?.label} ».</div>}
        </div>)}
    </div>);
}
