/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from "react";
import { COURS } from "../grapheurClasse";
import { dateHeure, enRetard, etatDevoirEleve } from "../devoirsClasse";
import { Pic } from "../Pictos";
import { useRetourOnglet } from "../retourOnglet";
import { avancement, cleBase, niveauDeCle } from "../devoirs";
import { ouvrirOnglet, preparerOnglet, fermerOnglet } from "../ouvertureFenetre";
import { IconeFichier } from "../IconeFichier";
import { typeDe, nomType } from "../typesFichier";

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

// « Donné par … » sous le titre d'un devoir, quand la classe a plusieurs professeurs (audit UX, rang 25)
export function DonnePar({ nom }) {
  return nom ? <div data-donne-par style={{ fontSize: 13, color: '#475569', margin: '2px 0 0' }}>Donné par <b style={{ color: '#334155' }}>{nom}</b></div> : null;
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
export function urlActivite(it, niv) {
  const u = new URL(window.location.href);
  ['ex', 'chap', 'depuis', 'type', 'niv', 'ens', 'ch', 'st', 'dif'].forEach(k => u.searchParams.delete(k));
  u.searchParams.set('sim', String(it.atelier || it.sim));
  if (it.atelier && it.ex) u.searchParams.set('ex', it.ex);
  if (niv && it.atelier) u.searchParams.set('nivm', niv); else u.searchParams.delete('nivm');   // niveau imposé (exercices de montage)
  return u.toString();
}
// Document à ouvrir en premier quand l'élève reprend son TP : les mesures d'abord, puis le compte rendu
const RANG_OUTIL = { tableur: 0, grapheur: 0, texte: 1 };
function documentAReprendre(docs) {
  const aFaire = (docs || []).filter(x => x.mode !== 'lecture').sort((a, b) => (RANG_OUTIL[a.outil] ?? 2) - (RANG_OUTIL[b.outil] ?? 2));
  return aFaire.find(x => !x.commence) || aFaire[aFaire.length - 1] || (docs || [])[0] || null;
}
// ouvrir : remplace l'ouverture réelle d'un document (essai public du TP, page 358)
export function CarteTP({ d, naviguer, par, lignes, ouvrir = null, auteur = null }) {
  const st = etatDevoirEleve(d), retard = enRetard(d), fini = st === 'rendu' || st === 'corrige';
  const [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState('');
  const docs = Array.isArray(d.docs) ? d.docs : [], suite = documentAReprendre(docs), commence = docs.some(x => x.mode !== 'lecture' && x.commence);
  const ouvrirDoc = async x => {
    if (ouvrir) { ouvrir(x); return; }
    setErreur(''); setOccupe(true);
    const onglet = preparerOnglet();   // ouvert dès le clic (sinon bloqué par certains navigateurs), dirigé ensuite vers la copie
    try { const r = await COURS.ouvrir(x.id); if (r && r.espace) { ouvrirOnglet(x.outil, r.espace, onglet); setOccupe(false); return; } fermerOnglet(onglet); setErreur('Ce document n’est plus disponible.'); }
    catch (e) { fermerOnglet(onglet); setErreur(e.message || 'Impossible d’ouvrir ce document pour le moment.'); }
    setOccupe(false);
  };
  const cles = Array.isArray(d.cles) ? d.cles : [], a = cles.length && par ? avancement({ cles, cree_le: d.cree_le }, lignes || []) : null;
  return (
    <div className="dv-carte" data-devoir-tp="1" style={{ borderLeft: `5px solid ${fini ? '#16a34a' : retard ? '#fca5a5' : '#f5a31a'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', flex: 1, minWidth: 160 }}><Pic n={fini ? 'party' : 'pin'}/>{d.titre}</div>
        <Etiquette type="tp" />
      </div>
      <DonnePar nom={auteur} />
      <div style={{ color: '#475569', fontSize: 14, margin: '8px 0' }}>
        {LIBELLE_TP[st]}{d.echeance ? ` · à rendre pour le ${dateHeure(d.echeance)}${retard && !fini ? ' (en retard)' : ''}` : ''}
        {d.groupe && d.groupe.length > 0 ? ` · en groupe avec ${d.groupe.join(', ')}` : ''}
      </div>
      {a && <div data-activites-tp style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '4px 0 10px' }}>
        <div style={{ fontSize: 13, color: '#475569', fontWeight: 700 }}>Activités de simulation : {a.nb} sur {a.total} faite{a.nb > 1 ? 's' : ''}</div>
        {cles.map((cle, i) => { const it = par.get(cleBase(cle)), fait = a.faits[i]; return (
          <div key={cle} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, opacity: fait ? 0.7 : 1 }}>
            <span aria-label={fait ? 'fait' : 'à faire'}><Pic n={fait ? 'ok' : 'empty'}/></span>
            <span style={{ flex: 1, textDecoration: fait ? 'line-through' : 'none' }}>{it ? <><b style={{ color: '#64748b' }}>{it.comp === 'DÉFI' ? 'Défi' : it.comp === 'SIM' ? 'Simulation' : it.comp} ·</b> {it.titre}</> : <i>Activité introuvable</i>}</span>
            {it && !fait && <a className="dv-btn" href={urlActivite(it, niveauDeCle(cle))} target="_blank" rel="noopener noreferrer" data-ouvrir-activite style={{ textDecoration: 'none', display: 'inline-block' }}>{it.atelier ? 'Faire l’exercice' : 'Ouvrir la simulation'} ↗</a>}
          </div>); })}
      {cles.some((c, i) => par.get(cleBase(c)) && !a.faits[i]) && <div style={{ fontSize: 12.5, color: '#64748b' }}>Les activités s’ouvrent dans un nouvel onglet : tu peux revenir ici pour continuer ton TP.</div>}
      </div>}
      {docs.length > 0 && <div data-docs-tp style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '4px 0 10px' }}>
        {docs.map(x => <button key={x.id} type="button" disabled={occupe} onClick={() => ouvrirDoc(x)} data-ouvrir-doc-tp={x.id} className="dv-doc"><IconeFichier type={typeDe(x.outil, x.outil === 'texte' && x.mode !== 'lecture')} t={24}/><span>{x.titre}<small>{nomType(x.outil, x.outil === 'texte' && x.mode !== 'lecture')}{x.mode === 'lecture' ? ' · à lire' : ''}</small></span></button>)}
      </div>}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        {suite && !fini
          ? <button type="button" disabled={occupe} onClick={() => ouvrirDoc(suite)} data-ouvrir-tp="1" className="dv-btn dv-btn-gros">{commence ? 'Reprendre mon TP' : 'Commencer mon TP'} ▶</button>
          : <button type="button" onClick={() => naviguer(326)} data-ouvrir-tp="1" className="dv-btn dv-btn-gros">{fini ? 'Voir le TP' : 'Ouvrir le TP'} ▶</button>}
        {suite && !fini && <span className="dv-suite" data-suite-tp>Ouvre : {suite.titre}</span>}
        <button type="button" onClick={() => naviguer(326)} className="dv-lien" data-tous-docs>Tous mes documents</button>
      </div>
      {erreur && <div role="alert" style={{ color: '#b91c1c', fontSize: 13.5, marginTop: 6 }}>{erreur}</div>}
    </div>
  );
}
