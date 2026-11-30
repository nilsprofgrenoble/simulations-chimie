import { useState, useEffect, useCallback } from "react";
import { getSession, estEleve } from "../serveur";
import { API, texteStatut, TAILLE_MAX } from "../grapheurClasse";
import { stylePetitBouton } from "../commun";

// ── Barre du haut (élève) : choisir sa fenêtre, partager, inviter ──
export function BarreEspaces({ etatCourant, courant, meta, statut, onOuvrir, outil = 'grapheur' }) {
  const nom = outil === 'tableur' ? 'tableur' : 'grapheur';
  const [liste, setListe] = useState(null), [camarades, setCamarades] = useState([]);
  const [panneau, setPanneau] = useState(false), [titre, setTitre] = useState(''), [choix, setChoix] = useState(''), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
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
