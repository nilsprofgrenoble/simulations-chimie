import { useEffect, useState } from "react";
import { COURS } from "../grapheurClasse";
import { dateHeure, enRetard, etatDevoirEleve } from "../devoirsClasse";
import { Pic } from "../Pictos";

// « Mes devoirs » : les devoirs de TP (documents à compléter, copies, travail en binôme) donnés depuis « Ma classe ».
// Ils s'affichent à côté des devoirs de simulation ; l'ouverture et le rendu se font dans « Mes documents ».
const LIBELLE = { afaire: 'À faire', renvoye: 'Renvoyé pour correction', rendu: 'Rendu', corrige: 'Corrigé' };
export function DevoirsTP({ naviguer, apercu }) {
  const [liste, setListe] = useState(apercu ?? null);
  useEffect(() => {
    if (apercu) return undefined;
    let vivant = true;
    Promise.resolve(COURS.mesDevoirs()).then(d => { if (vivant) setListe(Array.isArray(d) ? d : []); }).catch(() => { if (vivant) setListe([]); });
    return () => { vivant = false; };
  }, [apercu]);
  const aFaire = (liste || []).filter(d => ['afaire', 'renvoye'].includes(etatDevoirEleve(d)));
  if (!aFaire.length) return null;
  return (
    <section data-devoirs-tp="1" aria-label="Devoirs de TP à rendre" style={{ margin: '18px 0' }}>
      <h3 style={{ font: '800 22px Outfit, Inter, sans-serif', color: '#0c1a2e', margin: '0 0 10px' }}><Pic n="clipboard"/> TP à rendre <small style={{ fontSize: 14, color: '#64748b', fontWeight: 600 }}>· {aFaire.length}</small></h3>
      {aFaire.map(d => {
        const st = etatDevoirEleve(d), retard = enRetard(d);
        return (
          <div key={d.id} className="dv-carte" style={{ background: '#fff', border: '1px solid #d5dfeb', borderRadius: 22, padding: 18, marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: '8px 14px', alignItems: 'center' }}>
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{d.titre}</div>
              <div style={{ color: '#4a5b73', fontSize: 14.5 }}>
                {LIBELLE[st]}{d.echeance ? ` · à rendre pour le ${dateHeure(d.echeance)}${retard ? ' (en retard)' : ''}` : ''}
                {d.groupe && d.groupe.length > 0 ? ` · en groupe avec ${d.groupe.join(', ')}` : ''}
              </div>
            </div>
            <button type="button" onClick={() => naviguer(326)} data-ouvrir-tp="1" style={{ cursor: 'pointer', font: 'inherit', fontWeight: 800, color: '#3a2500', border: 'none', borderRadius: 12, padding: '10px 16px', background: '#f5a31a' }}>Ouvrir</button>
          </div>
        );
      })}
    </section>
  );
}
