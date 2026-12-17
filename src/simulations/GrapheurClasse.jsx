import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { usePlaceDocument, publierMenuDoc } from "../HistoriqueBarre";
import { Item, Titre } from "./menusOutils";
import { getSession, estEleve } from "../serveur";
import { API, texteStatut, TAILLE_MAX, NOM_OUTIL } from "../grapheurClasse";
import { stylePetitBouton } from "../commun";
import { Pic } from '../Pictos';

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
      <button disabled={occupe || !!bloque} title={bloque} onClick={() => restaurer(v)} style={{ ...stylePetitBouton(false, '#7c3aed'), marginLeft: 'auto' }}><Pic n="refresh"/> Restaurer</button>
    </li>)}</ul>}
    {msg && <div className="gr-statut" role="status">{msg}</div>}
  </div>;
}

// ── Barre « Document » : nom, enregistrement, ouvrir / nouveau / dupliquer / partager / supprimer ──
// Tout est enregistré automatiquement dans le compte (élève ou professeur) : on le retrouve sur n'importe quel appareil. Un élève peut le partager avec des camarades de sa classe.
function PublierMenuDoc({ contenu }) {
  useEffect(() => { publierMenuDoc(contenu); });
  useEffect(() => () => publierMenuDoc(null), []);
  return null;
}
let aFocaliser = null;   // document tout juste créé : son nom est sélectionné à l'ouverture pour être tapé directement
export function BarreEspaces({ etatCourant, etatVide, courant, meta, statut, onOuvrir, outil = 'grapheur' }) {
  const nom = NOM_OUTIL[outil] || 'grapheur';
  const eleve = estEleve(getSession());
  const [liste, setListe] = useState(null), [camarades, setCamarades] = useState([]);
  const [panneau, setPanneau] = useState(false), [versions, setVersions] = useState(false), [choix, setChoix] = useState(''), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  const [brouillon, setBrouillon] = useState(null), [surcharge, setSurcharge] = useState(null);
  const champNom = useRef(null);
  const place = usePlaceDocument();   // onglet « document » : la barre se range dans la barre fine du haut
  const charger = useCallback(async () => { try { setListe(await API.documents(outil)); } catch { setListe(null); } }, [outil]);
  useEffect(() => {
    // liste des documents (noms, partages) : relue toutes les 60 s et au retour sur l'onglet (avant : toutes les 20 s, dans chaque onglet ouvert)
    const t0 = setTimeout(charger, 0), t = setInterval(() => { if (!document.hidden) charger(); }, 60000);
    const retour = () => { if (!document.hidden) charger(); };
    document.addEventListener('visibilitychange', retour);
    return () => { clearTimeout(t0); clearInterval(t); document.removeEventListener('visibilitychange', retour); };
  }, [charger, courant]);
  useEffect(() => { if (panneau && eleve) API.camarades().then(setCamarades).catch(() => setCamarades([])); }, [panneau, eleve]);
  useEffect(() => { if (courant && aFocaliser === courant && champNom.current) { aFocaliser = null; champNom.current.focus(); champNom.current.select(); } }, [courant, meta]);
  // « Nouveau document » depuis Mes documents : l'outil s'ouvre et crée tout de suite un document vide du bon type
  useEffect(() => {
    if (liste === null || !etatVide) return;
    let dossier = null;
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.get('nouveau') === outil) {   // ouvert dans un nouvel onglet depuis Mes documents
        dossier = u.searchParams.get('dossier'); u.searchParams.delete('nouveau'); u.searchParams.delete('dossier'); window.history.replaceState(window.history.state, '', u.toString());
      } else {
        if (window.sessionStorage.getItem('nouveau-doc-v1') !== outil) return;
        window.sessionStorage.removeItem('nouveau-doc-v1'); dossier = window.sessionStorage.getItem('nouveau-doc-dossier-v1'); window.sessionStorage.removeItem('nouveau-doc-dossier-v1');
      }
    } catch { return; }
    API.creer('Sans titre', etatVide, outil).then(async id => {
      if (dossier && /^[0-9a-f-]{36}$/i.test(dossier)) { try { await API.deplacer(id, dossier); } catch { /* reste à la racine */ } }
      aFocaliser = id; charger(); onOuvrir(id);
    }).catch(() => { /* l'outil reste utilisable avec le document en cours */ });
  }, [liste]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (liste === null) return null;   // script SQL pas encore exécuté ou hors ligne : l'outil reste utilisable en local
  const moi = liste.find(x => x.id === courant);
  const devoir = !!(meta && (meta.devoir || meta.cours || meta.lecture_seule));   // copie de devoir ou document en lecture seule : ni renommer, ni partager, ni supprimer
  const peutRenommer = !!(meta && meta.moi_proprio && !devoir);
  const titre = brouillon ?? (surcharge && meta && surcharge.base === meta.titre ? surcharge.t : null) ?? (meta && meta.titre) ?? '';   // le nom tapé reste affiché tant que le serveur n'a pas renvoyé le nouveau
  const action = async f => { setMsg(''); setOccupe(true); try { await f(); } catch (e) { setMsg(e.message || 'Action impossible pour le moment.'); } setOccupe(false); };
  const valider = () => {
    const t = (brouillon ?? '').trim(); setBrouillon(null);
    if (!t || !meta || t === meta.titre) return;
    setSurcharge({ t, base: meta.titre });
    action(async () => { await API.renommer(courant, t); await charger(); });
  };
  const nouveau = () => action(async () => {
    const id = await API.creer('Sans titre', etatVide, outil);
    aFocaliser = id; await charger(); onOuvrir(id);
  });
  const dupliquer = () => action(async () => {
    if (etatCourant && JSON.stringify(etatCourant).length > TAILLE_MAX) throw new Error('Ce document est trop volumineux pour être dupliqué.');
    const id = await API.creer(`${(titre || 'Sans titre').slice(0, 50)} (copie)`, etatCourant, outil);
    aFocaliser = id; await charger(); onOuvrir(id);
  });
  const supprimer = () => {
    if (!window.confirm(`Supprimer « ${titre} » ? Cette action est définitive${moi && moi.membres.length ? ' et le document disparaît aussi pour les camarades invités' : ''}.`)) return;
    action(async () => { await API.supprimer(courant); await charger(); onOuvrir(null); });
  };
  const inviter = () => action(async () => { await API.inviter(courant, choix); setChoix(''); await charger(); });
  const panneauPartage = <div className="gr-panneau-partage">
        {moi && <p className="gr-note">Participants : {[moi.proprietaire, ...moi.membres].join(', ')}.{moi.moi_proprio ? ' Vous êtes propriétaire.' : ' Vous avez été invité(e) par ' + moi.proprietaire + '.'}</p>}
        <p className="gr-note">Les camarades invités modifient ce {nom} avec vous, en direct. Votre professeur peut aussi consulter vos documents.</p>
        {moi?.moi_proprio && <div className="gr-ligne-btn">
          <label className="gr-courbe-champ">Inviter
            <select value={choix} onChange={ev => setChoix(ev.target.value)} aria-label="Camarade à inviter">
              <option value="">— choisir un camarade de ma classe —</option>
              {camarades.map(c => <option key={c.identifiant} value={c.identifiant}>{c.identifiant}</option>)}</select></label>
          <button disabled={!choix || occupe} onClick={inviter} style={stylePetitBouton(false, '#15803d')}>Inviter</button>
        </div>}
        {moi?.moi_proprio && moi.membres.length > 0 && <div className="gr-ligne-btn">{moi.membres.map(m =>
          <button key={m} disabled={occupe} onClick={() => action(async () => { await API.retirer(courant, m); await charger(); })} style={stylePetitBouton(false, '#b45309')}>Retirer {m} ✕</button>)}</div>}
        {moi && !moi.moi_proprio && <div className="gr-ligne-btn"><button disabled={occupe} onClick={() => action(async () => { await API.retirer(courant); onOuvrir(null); await charger(); })} style={stylePetitBouton(false, '#b45309')}>Quitter ce document</button></div>}
        <p className="gr-note">Si deux personnes modifient la même cellule au même moment, la modification la plus récente est gardée.</p>
      </div>;
  const panneauVersions = <PanneauVersions id={courant} statut={statut} rendu={!!(meta && ((meta.devoir && meta.devoir.rendu_le) || (meta.cours && meta.cours.mode === 'copie' && meta.cours.rendu_le)))} nom={nom}/>;
  const champ = (classe, autres = {}) => <input ref={champNom} className={classe} aria-label={`Nom du ${nom}`} value={titre} maxLength={60} disabled={!peutRenommer || !courant}
    title={devoir ? 'Le nom d’une copie de devoir est celui du devoir' : (meta && !meta.moi_proprio ? 'Seul le propriétaire peut renommer' : 'Cliquer pour renommer')} {...autres}
    onFocus={() => setBrouillon(titre)} onChange={ev => setBrouillon(ev.target.value)} onBlur={valider} onKeyDown={ev => { if (ev.key === 'Enter') ev.currentTarget.blur(); if (ev.key === 'Escape') { setBrouillon(null); ev.currentTarget.blur(); } }}/>;
  const choixDoc = <select aria-label={`Ouvrir un autre ${nom}`} value={courant || ''} onChange={ev => { if (ev.target.value) onOuvrir(ev.target.value); }} className="gr-select">
    {!moi && courant && <option value={courant}>{titre || '…'}</option>}
    {liste.map(x => <option key={x.id} value={x.id}>{x.titre}{x.devoir ? ' (devoir)' : ''}{x.moi_proprio ? '' : ` — de ${x.proprietaire}`}{x.membres.length ? ' (partagé)' : ''}</option>)}
  </select>;

  // Onglet « document » (comme un document Google) : nom, état d'enregistrement et actions du document dans la barre fine du haut ;
  // les actions rares (ouvrir un autre document, nouveau, dupliquer, supprimer) sont rangées dans le menu « Document ».
  const contenuMenu = place ? <>
    <Item ic="➕" t={`Nouveau ${nom} vide`} off={occupe} onClick={nouveau}/>
    {courant && <Item ic="🗂" t="Dupliquer (créer une copie)" off={occupe || !etatCourant} onClick={dupliquer}/>}
    {courant && <Item ic="⏱" t="Versions précédentes" onClick={() => { setPanneau(false); setVersions(true); }}/>}
    {courant && eleve && !devoir && <Item ic="👥" t="Travailler avec des camarades" onClick={() => { setVersions(false); setPanneau(true); setMsg(''); }}/>}
    {courant && moi && moi.moi_proprio && !devoir && <Item ic="🗑" t={`Supprimer ce ${nom}`} off={occupe} onClick={supprimer}/>}
    {liste && liste.length > 0 && <><Titre t={`Ouvrir un autre ${nom}`}/>
      <div className="bd-liste-docs">{liste.filter(x => x.id !== courant).slice(0, 12).map(x => <Item key={x.id} ic="📄" t={`${x.titre || 'Sans titre'}${x.devoir ? ' (devoir)' : ''}${x.moi_proprio ? '' : ` — de ${x.proprietaire}`}${x.membres.length ? ' (partagé)' : ''}`} onClick={() => onOuvrir(x.id)}/>)}</div>
      </>}
    <div className="tb-menu-sep" role="separator"/>
  </> : null;
  if (place) {
    const fermerTout = () => { setVersions(false); setPanneau(false); };
    return createPortal(<div className="bd-doc" data-barre-espaces="1" data-barre-compacte="1">
      <PublierMenuDoc contenu={contenuMenu}/>
      {champ('bd-nom', { size: Math.max(8, Math.min(40, (titre || '').length + 1)) })}
      <span className="bd-statut" aria-live="polite" data-statut-doc="1" title="Enregistrement automatique dans votre compte : vous retrouvez vos documents sur tous vos appareils.">{texteStatut(statut)}</span>
      {courant && <button type="button" className={'bd-ic bd-pc' + (versions ? ' bd-ic-on' : '')} onClick={() => { const v = !versions; fermerTout(); setVersions(v); }} aria-expanded={versions} title="Versions précédentes (revenir en arrière)" aria-label="Versions précédentes"><Pic n="stopwatch"/></button>}
      {courant && eleve && !devoir && <button type="button" className={'bd-ic bd-pc' + (panneau ? ' bd-ic-on' : '')} onClick={() => { const v = !panneau; fermerTout(); setPanneau(v); setMsg(''); }} aria-expanded={panneau} title="Travailler à plusieurs, en direct, avec des camarades de la classe" aria-label="Camarades"><Pic n="users"/>{moi && moi.membres.length ? <span className="bd-nb">{moi.membres.length}</span> : null}</button>}
      {courant && versions && <div className="bd-pop bd-pop-large">{panneauVersions}</div>}
      {courant && panneau && eleve && <div className="bd-pop bd-pop-large">{panneauPartage}</div>}
      {msg && <div className="bd-pop gr-avert" role="alert"><Pic n="warn"/> {msg}</div>}
      {courant && statut === 'inaccessible' && <div className="bd-pop gr-avert">Vous n’avez plus accès à ce document. <button onClick={() => onOuvrir(null)} style={stylePetitBouton(true, '#1a7abf')}>Ouvrir mon dernier document</button></div>}
    </div>, place);
  }
  return (
    <div className="gr-espaces gr-doc-barre" data-barre-espaces="1">
      <label className="gr-courbe-champ">Nom du {nom}
        {champ('gr-in gr-doc-nom')}</label>
      <span className="gr-statut" aria-live="polite" data-statut-doc="1">{texteStatut(statut)}</span>
      <label className="gr-courbe-champ">Mes documents
        {choixDoc}</label>
      <button disabled={occupe} onClick={nouveau} style={stylePetitBouton(false, '#15803d')} title={`Créer un nouveau ${nom} vide (l’actuel reste enregistré)`}><Pic n="plus"/> Nouveau</button>
      {courant && <button disabled={occupe || !etatCourant} onClick={dupliquer} style={stylePetitBouton(false, '#475569')} title="Créer une copie de ce document, à modifier sans toucher à l’original"><Pic n="cards"/> Dupliquer</button>}
      {courant && eleve && !devoir && <button onClick={() => { setPanneau(p => !p); setMsg(''); }} aria-expanded={panneau} style={stylePetitBouton(panneau, '#1a7abf')} title="Travailler à plusieurs, en direct, avec des camarades de la classe">{moi && moi.membres.length ? <><Pic n="users"/>Camarades</> : <><Pic n="users"/>Partager</>}</button>}
      {courant && <button onClick={() => setVersions(v => !v)} aria-expanded={versions} style={stylePetitBouton(versions, '#7c3aed')} title="Revenir à une version précédente"><Pic n="stopwatch"/> Versions</button>}
      {courant && moi && moi.moi_proprio && !devoir && <button disabled={occupe} onClick={supprimer} style={stylePetitBouton(false, '#b91c1c')} title="Supprimer ce document"><Pic n="trash"/> Supprimer</button>}
      {courant && versions && panneauVersions}
      {courant && panneau && eleve && panneauPartage}
      {msg && <div className="gr-avert" role="alert" style={{ flexBasis: '100%' }}><Pic n="warn"/> {msg}</div>}
      {courant && statut === 'inaccessible' && <div className="gr-avert" style={{ flexBasis: '100%' }}>Vous n’avez plus accès à ce document. <button onClick={() => onOuvrir(null)} style={stylePetitBouton(true, '#1a7abf')}>Ouvrir mon dernier document</button></div>}
      <p className="gr-note" style={{ flexBasis: '100%', margin: 0 }}>Enregistrement automatique dans votre compte : vous retrouvez vos documents sur tous vos appareils.</p>
    </div>
  );
}
