/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from "react";
import { COURS } from "../grapheurClasse";
import { dateHeure, enRetard, etatDevoirEleve } from "../devoirsClasse";
import { Pic } from "../Pictos";
import { useRetourOnglet } from "../retourOnglet";
import { avancement } from "../devoirs";

// Devoirs de TP (documents à compléter, copies, travail en binôme) donnés depuis « Mes classes ».
// Ils s'affichent dans la même liste « À faire » que les devoirs de simulation (voir DevoirsEleve) ; l'ouverture et le rendu se font dans « Mes documents ».
export const LIBELLE_TP = { afaire: 'À faire', renvoye: 'Renvoyé pour correction', rendu: 'Rendu, en attente de correction', corrige: 'Corrigé' };

// Les devoirs de TP de l'élève (null pendant le chargement) ; apercu : liste fictive (aperçu du professeur)
export function useDevoirsTP(apercu) {
  const [liste, setListe] = useState(apercu ?? null), [relire, setRelire] = useState(0);
  useEffect(() => {
    if (apercu) return undefined;
    let vivant = true;
    Promise.resolve(COURS.mesDevoirs()).then(d => { if (vivant) setListe(Array.isArray(d) ? d : []); }).catch(() => { if (vivant) setListe(l => l ?? []); });
    return () => { vivant = false; };
  }, [apercu, relire]);
  useRetourOnglet(() => setRelire(n => n + 1), !apercu);
  return liste;
}

// Étiquette qui distingue la nature d'un devoir (même présentation côté élève et côté professeur)
export function Etiquette({ type, court = false }) {
  const tp = type === 'tp';
  return (
    <span data-etiquette={type} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 999, padding: '1px 9px', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
      background: tp ? '#fff4dd' : '#e6f0fb', color: tp ? '#8a4b00' : '#1e4f8f' }}>
      {tp ? 'TP à rendre' : 'Simulation'}{!court && <span style={{ fontWeight: 500 }}> · {tp ? 'corrigé par ton professeur' : 'corrigé automatiquement'}</span>}
    </span>
  );
}

// Adresse directe d'une activité (pour l'ouvrir dans un nouvel onglet)
function urlActivite(it) {
  const u = new URL(window.location.href);
  ['ex', 'chap', 'depuis', 'type', 'niv', 'ens', 'ch', 'st', 'dif'].forEach(k => u.searchParams.delete(k));
  u.searchParams.set('sim', String(it.atelier || it.sim));
  if (it.atelier && it.ex) u.searchParams.set('ex', it.ex);
  return u.toString();
}
export function CarteTP({ d, naviguer, par, lignes }) {
  const st = etatDevoirEleve(d), retard = enRetard(d), fini = st === 'rendu' || st === 'corrige';
  const cles = Array.isArray(d.cles) ? d.cles : [], a = cles.length && par ? avancement({ cles, cree_le: d.cree_le }, lignes || []) : null;
  return (
    <div className="dv-carte" data-devoir-tp="1" style={{ borderLeft: `5px solid ${fini ? '#16a34a' : retard ? '#fca5a5' : '#f5a31a'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', flex: 1, minWidth: 160 }}><Pic n={fini ? 'party' : 'pin'}/>{d.titre}</div>
        <Etiquette type="tp" />
      </div>
      <div style={{ color: '#475569', fontSize: 14, margin: '8px 0' }}>
        {LIBELLE_TP[st]}{d.echeance ? ` · à rendre pour le ${dateHeure(d.echeance)}${retard && !fini ? ' (en retard)' : ''}` : ''}
        {d.groupe && d.groupe.length > 0 ? ` · en groupe avec ${d.groupe.join(', ')}` : ''}
      </div>
      {a && <div data-activites-tp style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '4px 0 10px' }}>
        <div style={{ fontSize: 13, color: '#475569', fontWeight: 700 }}>Activités de simulation : {a.nb} sur {a.total} faite{a.nb > 1 ? 's' : ''}</div>
        {cles.map((cle, i) => { const it = par.get(cle), fait = a.faits[i]; return (
          <div key={cle} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, opacity: fait ? 0.7 : 1 }}>
            <span aria-label={fait ? 'fait' : 'à faire'}><Pic n={fait ? 'ok' : 'empty'}/></span>
            <span style={{ flex: 1, textDecoration: fait ? 'line-through' : 'none' }}>{it ? <><b style={{ color: '#64748b' }}>{it.comp === 'DÉFI' ? 'Défi' : it.comp === 'SIM' ? 'Simulation' : it.comp} ·</b> {it.titre}</> : <i>Activité introuvable</i>}</span>
            {it && !fait && <a className="dv-btn" href={urlActivite(it)} target="_blank" rel="noopener noreferrer" data-ouvrir-activite style={{ textDecoration: 'none', display: 'inline-block' }}>{it.atelier ? 'Faire l’exercice' : 'Ouvrir la simulation'} ↗</a>}
          </div>); })}
      {cles.some((c, i) => par.get(c) && !a.faits[i]) && <div style={{ fontSize: 12.5, color: '#64748b' }}>Les activités s’ouvrent dans un nouvel onglet : tu peux revenir ici pour continuer ton TP.</div>}
      </div>}
      <button type="button" onClick={() => naviguer(326)} data-ouvrir-tp="1" className="dv-btn">{fini ? 'Voir le TP' : 'Ouvrir le TP'} ▶</button>
    </div>
  );
}
