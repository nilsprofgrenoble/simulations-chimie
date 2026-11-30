import { useState, useEffect, useCallback } from "react";
import { getSession, estEleve } from "../serveur";
import { API, texteStatut, TAILLE_MAX, NOM_OUTIL } from "../grapheurClasse";
import { stylePetitBouton } from "../commun";

// Historique des versions d'une fenêtre partagée : liste des états précédents (une sauvegarde au plus toutes les 10 min) et restauration
function PanneauVersions({ id, statut, rendu, nom }) {
  const [liste, setListe] = useState(undefined), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  const charger = useCallback(async () => { try { setListe(await API.versionsListe(id)); } catch { setListe(null); } }, [id]);
  useEffect(() => { const t = setTimeout(charger, 0); return () => clearTimeout(t); }, [charger]);
  const restaurer = async v => {
    if (!window.confirm('Restaurer cette version ? Votre ' + nom + ' actuel est d’abord conservé dans la liste : vous pourrez y revenir.')) return;
    setMsg(''); setOccupe(true);
    try { await API.versionRestaurer(id, v.id); setMsg('Version restaurée.'); await charger(); } catch (e) { setMsg(e.message || 'Restauration impossible pour le moment.'); }
    setOccupe(false);
  };
  const bloque = rendu ? 'Copie rendue : annulez le rendu avant de restaurer.' : statut !== 'ok' ? 'Attendez la fin de l’enregistrement.' : '';
  return <div className="gr-panneau-partage" data-versions="1">
    <p className="gr-note">L’état de la fenêtre est conservé automatiquement au fil de votre travail (une sauvegarde au plus toutes les 10 minutes, les 20 dernières sont gardées). Restaurer remplace le contenu actuel pour tous les participants.</p>
    {liste === undefined && <div className="gr-note">Chargement…</div>}
    {liste === null && <div className="gr-avert">Historique indisponible : le script SQL 39 a-t-il été exécuté ?</div>}
    {liste && liste.length === 0 && <div className="gr-note">Pas encore de version enregistrée : elles apparaissent après vos premières modifications.</div>}
    {liste && liste.length > 0 && <ul className="gr-remarques">{liste.map(v => <li key={v.id}>
      <b className="gr-remarque-ancre">{new Date(v.cree_le).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</b>
      <span className="gr-note">{v.auteur ? `avant une modification de ${v.auteur} · ` : ''}{Math.max(1, Math.round(v.taille / 1024))} Ko</span>
      <button disabled={occupe || !!bloque} title={bloque} onClick={() => restaurer(v)} style={{ ...stylePetitBouton(false, '#7c3aed'), marginLeft: 'auto' }}>↺ Restaurer</button>
    </li>)}</ul>}
    {msg && <div className="gr-statut" role="status">{msg}</div>}
  </div>;
}

// ── Barre du haut (élève) : choisir sa fenêtre, partager, inviter ──
export function BarreEspaces({ etatCourant, courant, meta, statut, onOuvrir, outil = 'grapheur' }) {
  const nom = NOM_OUTIL[outil] || 'grapheur';
  const [liste, setListe] = useState(null), [camarades, setCamarades] = useState([]);
  const [panneau, setPanneau] = useState(false), [versions, setVersions] = useState(false), [titre, setTitre] = useState(''), [choix, setChoix] = useState(''), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  const charger = useCallback(async () => { try { setListe(await API.liste(outil)); } catch { setListe(null); } }, [outil]);
  useEffect(() => {
    const t0 = setTimeout(charger, 0), t = setInterval(() => { if (!document.hidden) charger(); }, 20000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [charger, courant]);
  useEffect(() => { if (panneau) API.camarades().then(setCamarades).catch(() => setCamarades([])); }, [panneau]);
  if (!estEleve(getSession()) || liste === null) return null;   // pas connecté en élève, ou script SQL pas encore exécuté : rien de plus
  const moi = liste.find(x => x.id === courant);
  const action = async f => { setMsg(''); setOccupe(true); try { await f(); } catch (e) { setMsg(e.message || 'Action impossible pour le moment.'); } setOccupe(false); };
  const partager = () => action(async () => {
    if (etatCourant && JSON.stringify(etatCourant).length > TAILLE_MAX) throw new Error('Cette fenêtre est trop volumineuse pour être partagée.');
    const nouvel = await API.creer(titre || 'Fenêtre partagée', etatCourant, outil);
    if (choix) await API.inviter(nouvel, choix);
    setTitre(''); setChoix(''); setPanneau(false); await charger(); onOuvrir(nouvel);
  });
  const inviter = () => action(async () => { await API.inviter(courant, choix); setChoix(''); await charger(); });
  return (
    <div className="gr-espaces" data-barre-espaces="1">
      <label className="gr-courbe-champ">Fenêtre
        <select aria-label="Choisir la fenêtre de calcul" value={courant || ''} onChange={ev => onOuvrir(ev.target.value || null)} className="gr-select">
          <option value="">Mon {nom} (enregistré dans mon compte)</option>
          {liste.map(x => <option key={x.id} value={x.id}>{x.titre}{x.moi_proprio ? '' : ` — de ${x.proprietaire}`}</option>)}
        </select></label>
      {courant && <span className="gr-statut" aria-live="polite">{texteStatut(statut)}</span>}
      <button onClick={() => { setPanneau(p => !p); setMsg(''); }} aria-expanded={panneau} style={stylePetitBouton(panneau, '#1a7abf')}>{courant ? '👥 Camarades' : '👥 Partager cette fenêtre'}</button>
      {courant && <button onClick={() => setVersions(v => !v)} aria-expanded={versions} style={stylePetitBouton(versions, '#7c3aed')} title="Revenir à une version précédente">🕘 Versions</button>}
      {courant && versions && <PanneauVersions id={courant} statut={statut} rendu={!!(meta && meta.devoir && meta.devoir.rendu_le)} nom={nom}/>}
      {panneau && <div className="gr-panneau-partage">
        {!courant && <>
          <p className="gr-note">Cela crée une <b>copie partagée</b> de votre fenêtre actuelle : vous et les camarades invités la modifiez ensemble, en direct. « Mon {nom} » reste à vous seul. Votre professeur peut voir les fenêtres partagées.</p>
          <label className="gr-courbe-champ">Titre <input className="gr-in" value={titre} maxLength={60} placeholder="ex. TP titrage" onChange={ev => setTitre(ev.target.value)}/></label>
        </>}
        {courant && moi && <p className="gr-note">Participants : {[moi.proprietaire, ...moi.membres].join(', ')}.{moi.moi_proprio ? '' : ' Vous avez été invité(e) par ' + moi.proprietaire + '.'}</p>}
        {(!courant || moi?.moi_proprio) && <div className="gr-ligne-btn">
          <label className="gr-courbe-champ">{courant ? 'Inviter' : 'Inviter (facultatif)'}
            <select value={choix} onChange={ev => setChoix(ev.target.value)} aria-label="Camarade à inviter">
              <option value="">— choisir un camarade de ma classe —</option>
              {camarades.map(c => <option key={c.identifiant} value={c.identifiant}>{c.identifiant}</option>)}</select></label>
          {courant && <button disabled={!choix || occupe} onClick={inviter} style={stylePetitBouton(false, '#15803d')}>Inviter</button>}
          {!courant && <button disabled={occupe} onClick={partager} style={stylePetitBouton(true, '#15803d')}>Créer la fenêtre partagée</button>}
        </div>}
        {courant && moi?.moi_proprio && moi.membres.length > 0 && <div className="gr-ligne-btn">{moi.membres.map(m =>
          <button key={m} disabled={occupe} onClick={() => action(async () => { await API.retirer(courant, m); await charger(); })} style={stylePetitBouton(false, '#b45309')}>Retirer {m} ✕</button>)}</div>}
        {courant && moi && !moi.moi_proprio && <div className="gr-ligne-btn"><button disabled={occupe} onClick={() => action(async () => { await API.retirer(courant); onOuvrir(null); await charger(); })} style={stylePetitBouton(false, '#b45309')}>Quitter cette fenêtre</button></div>}
        {courant && moi?.moi_proprio && <div className="gr-ligne-btn"><button disabled={occupe} onClick={() => { if (window.confirm('Supprimer cette fenêtre pour tout le monde ?')) action(async () => { await API.supprimer(courant); onOuvrir(null); await charger(); }); }} style={stylePetitBouton(false, '#b91c1c')}>🗑 Supprimer la fenêtre</button></div>}
        {courant && <p className="gr-note">Si deux personnes modifient la même cellule au même moment, la modification la plus récente est gardée.</p>}
        {msg && <div className="gr-avert" role="alert">⚠ {msg}</div>}
      </div>}
      {meta && courant && statut === 'inaccessible' && <div className="gr-avert">Vous n’avez plus accès à cette fenêtre.</div>}
    </div>
  );
}
