import { Pic } from "../Pictos";
import { useState, useEffect, useCallback } from "react";
import { KIT, styleBouton, styleBoite } from "../commun";
import { rest, fonctionComptes, useSession } from "../serveur";

const champ = { padding: '7px 9px', fontSize: 14, borderRadius: 8, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box' };

// Professeurs d'une classe (supabase/09, 72 et 74) :
//  • tout professeur de la classe invite un collègue : déjà inscrit → il rejoint la classe ; sans compte (adresse académique) →
//    bouton « Envoyer l'invitation » (clic explicite) : un mail dit qui invite et dans quelle classe ;
//  • le propriétaire seul retire un collègue, renomme ou supprime la classe, et peut la « passer » à un co-professeur ;
//  • un co-professeur peut quitter la classe.
// Sans le script 72 : repli sur l'ancien partage (fonction « comptes », propriétaire seulement).
export function PartageClasse({ classe, proprio, occupe, proteger, onQuitte, setMsg, onChange, autoFocus = false }) {
  const [profs, setProfs] = useState(null), [dispo, setDispo] = useState(true), [email, setEmail] = useState('');
  const [sansCompte, setSansCompte] = useState(null), [invitations, setInvitations] = useState([]), [v72, setV72] = useState(true);
  const sess = useSession();
  const charger = useCallback(async () => {
    try { setProfs(await rest('rpc/profs_classe', { method: 'POST', corps: { c: classe.id } })); setDispo(true); }
    catch { setDispo(false); }                       // supabase/09-partage-classe.sql pas encore appliqué
    try { setInvitations(await rest('rpc/mes_invitations', { method: 'POST', corps: { c: classe.id } })); setV72(true); }
    catch { setInvitations([]); setV72(false); }     // supabase/72 absent
    if (onChange) onChange();
  }, [classe.id, onChange]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setProfs(null); charger(); }, [charger]);

  if (!dispo) return (
    <div style={{ ...styleBoite, margin: '6px 0 8px', fontSize: 13.5 }}>
      <Pic n="users"/><b>Partager la classe avec un collègue</b> : disponible après avoir exécuté <code>supabase/09-partage-classe.sql</code> dans Supabase (SQL Editor → Run).
    </div>);

  const peutInviter = proprio || v72;
  const inviter = (e, envoyer = false) => {
    e?.preventDefault?.();
    const adresse = String((envoyer ? sansCompte?.email : email) || '').trim();
    if (!envoyer) setSansCompte(null);
    proteger(async () => {
      if (!v72) {                                     // ancien partage
        try { await fonctionComptes('partager', { classe_id: classe.id, email: adresse }); }
        catch (err) { if (err.statut === 404) { setSansCompte({ email: adresse, academique: false }); return; } throw err; }
        setEmail(''); await charger(); setMsg('Votre collègue fait maintenant partie de la classe : il la voit dans « Mes classes ».'); return;
      }
      const r = await rest('rpc/inviter_collegue', { method: 'POST', corps: { c: classe.id, e: adresse, envoyer } });
      if (r?.statut === 'sans_compte') { setSansCompte({ email: adresse, academique: !!r.academique }); return; }
      setEmail(''); setSansCompte(null); await charger(); setMsg(r?.message || 'C’est fait.');
    });
  };
  const annuler = i => proteger(async () => { await rest('rpc/annuler_invitation', { method: 'POST', corps: { i: i.id } }); await charger(); setMsg('Invitation annulée.'); });
  const retirer = p => {
    if (!window.confirm(`Retirer ${p.nom} de la classe « ${classe.nom} » ? Il ou elle ne la verra plus (les élèves et leurs données ne changent pas).`)) return;
    proteger(async () => { await fonctionComptes('retirer_prof', { classe_id: classe.id, prof_id: p.prof_id }); await charger(); setMsg(`${p.nom} n’a plus accès à la classe.`); });
  };
  const passer = p => {
    if (!window.confirm(`Passer la classe « ${classe.nom} » à ${p.nom} ?\n\n${p.nom} en devient propriétaire (renommer, supprimer, retirer un collègue, recevoir les mails de fin d’année). Vous restez co-professeur·e de la classe. Les élèves ne voient aucun changement.`)) return;
    proteger(async () => { const r = await rest('rpc/passer_classe', { method: 'POST', corps: { c: classe.id, nouveau: p.prof_id } }); await onQuitte(classe.id); setMsg(r?.message || 'Classe passée.'); });
  };
  const quitter = () => {
    if (!window.confirm(`Quitter la classe « ${classe.nom} » ? Vous ne la verrez plus ; un professeur de la classe pourra vous inviter de nouveau.`)) return;
    proteger(async () => { await fonctionComptes('quitter_classe', { classe_id: classe.id }); await onQuitte(); setMsg('Vous avez quitté la classe.'); });
  };
  const petit = { marginLeft: 8, padding: '2px 8px', fontSize: 12.5 };

  return (
    <div style={{ ...styleBoite, margin: '6px 0 8px', fontSize: 13.5 }} data-partage>
      <div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 4 }}><Pic n="users"/>Professeurs de la classe</div>
      {!profs && <span style={{ color: KIT.txt2 }}>Chargement…</span>}
      {profs && <ul style={{ margin: '0 0 6px', paddingLeft: 18, lineHeight: 1.9 }}>
        {profs.map(p => <li key={p.prof_id}>
          <b>{p.nom}</b>{p.moi ? ' (vous)' : ''} — {p.proprietaire ? 'propriétaire' : 'co-professeur·e'}
          {proprio && !p.proprietaire && v72 && <button onClick={() => passer(p)} disabled={occupe} data-passer-classe style={{ ...styleBouton(false, '#0b4f94'), ...petit }}>Lui passer la classe</button>}
          {proprio && !p.proprietaire && <button onClick={() => retirer(p)} disabled={occupe} style={{ ...styleBouton(false, '#b91c1c'), ...petit }}>Retirer</button>}
        </li>)}
        {invitations.map(i => <li key={i.id} data-invitation-attente style={{ color: KIT.txt2 }}>
          {i.email} — invité·e le {new Date(i.cree_le).toLocaleDateString('fr-FR')}, compte pas encore créé
          <button onClick={() => annuler(i)} disabled={occupe} style={{ ...styleBouton(false, '#475569'), ...petit }}>Annuler</button>
        </li>)}
      </ul>}
      {peutInviter && (
        <form onSubmit={inviter} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input type="email" value={email} onChange={e => { setEmail(e.target.value); setSansCompte(null); }} placeholder="adresse du collègue (prenom.nom@ac-…)" style={{ ...champ, flex: '1 1 240px', minWidth: 0 }} aria-label="Adresse email du collègue" autoFocus={autoFocus} data-email-collegue />
          <button type="submit" style={styleBouton(true, '#0b4f94')} disabled={occupe || !email.trim()} data-inviter-collegue>Inviter</button>
        </form>)}
      {peutInviter && !sansCompte && <div data-rien-ne-part style={{ margin: '8px 0 4px', lineHeight: 1.5 }}>
        <b>Rien ne part sans votre accord.</b>
        <ul style={{ margin: '2px 0 0', paddingLeft: 18 }}>
          <li>Votre collègue a déjà un compte : il rejoint la classe aussitôt, sans mail.</li>
          <li>Il n’a pas de compte : le site vous montre le mail d’invitation, qui ne part que si vous cliquez sur « Envoyer l’invitation ».</li>
        </ul>
        <ApercuMail nom={sess?.profil?.nom} classe={classe.nom} />
      </div>}
      {peutInviter && sansCompte && (v72 && sansCompte.academique
        ? <div data-envoyer-invitation role="status" style={{ margin: '8px 0', padding: '10px 12px', background: '#fff8ea', border: '1px solid #f2d9a6', borderRadius: 10, lineHeight: 1.5 }}>
            <b>{sansCompte.email}</b> n’a pas encore de compte enseignant. Le site peut lui envoyer <b>un mail d’invitation de votre part</b> (« {sess?.profil?.nom || 'Vous'} vous invite dans la classe « {classe.nom} » ») avec le lien pour créer son compte : il trouvera ensuite la classe dans « Mes classes ».
            <ApercuMail nom={sess?.profil?.nom} classe={classe.nom} />
            <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={e => inviter(e, true)} disabled={occupe} data-envoyer-invitation-bouton style={{ ...styleBouton(true, '#0b4f94'), display: 'inline-flex', alignItems: 'center', gap: 6 }}><Pic n="mail"/>Envoyer l’invitation</button>
              <button type="button" onClick={() => setSansCompte(null)} style={styleBouton(false, '#475569')}>Annuler</button>
            </div>
          </div>
        : <InviterParMail classe={classe} email={sansCompte.email} nom={sess?.profil?.nom || ''} />)}
      {!peutInviter && profs && <p data-demander-proprio style={{ margin: '0 0 8px' }}>Pour inviter un collègue, demandez-le à <b>{profs.find(p => p.proprietaire)?.nom || 'le propriétaire de la classe'}</b>, qui a créé la classe.</p>}
      {!proprio && (
        <button onClick={quitter} style={{ ...styleBouton(false, '#475569'), marginTop: 6 }} disabled={occupe}>Quitter cette classe</button>
      )}
      <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 10, lineHeight: 1.5 }} data-droits-classe>
        {proprio ? <>
          <div><b style={{ color: KIT.txt }}>Chaque professeur de la classe</b> : voit les élèves et leurs résultats · donne ses devoirs · choisit son chapitre en cours · ajoute des comptes élèves et réinitialise un mot de passe · invite un collègue.</div>
          <div style={{ marginTop: 4 }}><b style={{ color: KIT.txt }}>Vous seul·e</b> : renommer ou supprimer la classe · supprimer un compte élève · retirer un collègue · passer la classe à un collègue.</div>
        </> : <>
          <div><b style={{ color: KIT.txt }}>Vous pouvez</b> : voir les élèves et leurs résultats · donner vos devoirs · choisir votre chapitre en cours · ajouter des comptes élèves et réinitialiser un mot de passe · inviter un collègue.</div>
          <div style={{ marginTop: 4 }}><b style={{ color: KIT.txt }}>Seul·e le ou la propriétaire</b> : renommer ou supprimer la classe · supprimer un compte élève · retirer un collègue · passer la classe à un collègue.</div>
        </>}
      </div>
    </div>);
}

// Aperçu du mail d'invitation envoyé par le site (texte repris de supabase/72-invitations-classe.sql ; le lien réel figure dans le mail).
function ApercuMail({ nom, classe }) {
  const qui = nom || 'Un collègue';
  return (
    <details data-apercu-mail style={{ marginTop: 6 }}>
      <summary style={{ cursor: 'pointer', color: '#0b4f94', fontWeight: 600 }}>Voir le mail qui sera envoyé</summary>
      <div style={{ marginTop: 6, padding: '8px 10px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13, lineHeight: 1.5, color: KIT.txt }}>
        <div><b>Objet :</b> {qui} vous invite dans la classe « {classe} » sur la Paillasse virtuelle</div>
        <p style={{ margin: '6px 0' }}>Bonjour,</p>
        <p style={{ margin: '6px 0' }}>{qui} utilise la Paillasse virtuelle avec la classe « {classe} » et vous invite à la suivre avec lui ou elle : vous verrez les mêmes élèves (un seul identifiant pour eux) et leurs résultats, et vous pourrez leur donner vos devoirs et lancer vos questions en direct.</p>
        <ol style={{ margin: '6px 0', paddingLeft: 18 }}>
          <li>Créez votre compte enseignant avec CETTE adresse (gratuit, deux minutes) : <i>lien</i></li>
          <li>Cliquez sur le lien de confirmation que vous recevrez, choisissez votre mot de passe.</li>
          <li>Ouvrez « Mes classes » : la classe « {classe} » y est déjà.</li>
        </ol>
        <p style={{ margin: '6px 0 0' }}>Cette invitation est valable 14 jours. Si vous ne connaissez pas {nom || 'cette personne'}, ignorez ce message : sans action de votre part, rien n’est créé.</p>
      </div>
    </details>);
}

// Collègue sans compte : le professeur lui écrit lui-même, depuis sa propre messagerie (rien n'est envoyé par le site).
// Le message dit qui invite et dans quelle classe ; le lien mène à la création du compte enseignant.
function InviterParMail({ classe, email, nom }) {
  const lien = `${window.location.origin}${import.meta.env.BASE_URL}?sim=39`;
  const sujet = `Notre classe ${classe.nom} sur la Paillasse virtuelle`;
  const corps = `Bonjour,\n\nJ'utilise la Paillasse virtuelle avec la classe ${classe.nom} et je voudrais la partager avec toi : tu verrais les mêmes élèves (un seul identifiant pour eux), leurs résultats, et tu pourrais leur donner tes devoirs et lancer tes questions en direct.\n\n1. Crée ton compte enseignant (gratuit, deux minutes avec ton adresse académique) : ${lien}\n2. Dis-le-moi : je t'ajoute à la classe.\n\n${nom || ''}`;
  return (
    <div data-inviter-par-mail role="status" style={{ margin: '8px 0', padding: '10px 12px', background: '#fff8ea', border: '1px solid #f2d9a6', borderRadius: 10, lineHeight: 1.5 }}>
      <b>{email}</b> n’a pas encore de compte enseignant sur le site, et le site n’envoie d’invitation qu’aux adresses académiques. Écrivez-lui depuis votre messagerie : le message est prêt, avec le lien pour créer son compte. Dès qu’il l’a créé, invitez-le ici.
      <div style={{ marginTop: 8 }}><a data-mail-collegue href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`} style={{ ...styleBouton(true, '#0b4f94'), display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}><Pic n="mail"/>Écrire à mon collègue</a></div>
    </div>);
}

// En-tête de « Mes classes » : initiales des professeurs de la classe et bouton « Inviter un collègue » (audit UX, rang 24).
// Le panneau qui s'ouvre reprend PartageClasse (mêmes droits : seul le propriétaire invite pour l'instant).
const initiales = nom => String(nom || '?').trim().split(/[\s-]+/).filter(Boolean).map(m => m[0]).join('').slice(0, 2).toUpperCase() || '?';
export function EquipeClasse({ classe, proprio, occupe, proteger, setMsg, onQuitte }) {
  const [profs, setProfs] = useState(null), [ouvert, setOuvert] = useState(false);
  const lire = useCallback(() => { rest('rpc/profs_classe', { method: 'POST', corps: { c: classe.id } }).then(setProfs).catch(() => setProfs([])); }, [classe.id]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setProfs(null); setOuvert(false); lire(); }, [lire]);
  const liste = profs || [];
  const visibles = liste.slice(0, 4), reste = liste.length - visibles.length;
  return (
    <>
      <div className="sp-equipe" data-equipe-classe>
        {liste.length > 0 && <span className="sp-initiales" aria-label={`Professeurs de la classe : ${liste.map(p => p.nom).join(', ')}`} title={liste.map(p => `${p.nom}${p.proprietaire ? ' (propriétaire)' : ''}`).join('\n')}>
          {visibles.map(p => <span key={p.prof_id} aria-hidden="true" className={p.moi ? 'moi' : ''}>{initiales(p.nom)}</span>)}
          {reste > 0 && <span aria-hidden="true">+{reste}</span>}
        </span>}
        <button type="button" className="sp-inviter" aria-expanded={ouvert} onClick={() => setOuvert(v => !v)} data-inviter-ouvrir><Pic n="userplus"/>Inviter un collègue</button>
      </div>
      {ouvert && <div className="sp-equipe-panneau" data-equipe-panneau>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Une classe, une équipe : tous ses professeurs travaillent sur les mêmes comptes élèves. En STL par exemple : PCM, Ondes, CDD, Systèmes et procédés. En BTS : Synthèse, Analyse, Formulation.</span>
          <button type="button" onClick={() => setOuvert(false)} aria-label="Fermer" style={{ border: 0, background: 'none', fontSize: 22, lineHeight: 1, cursor: 'pointer', color: KIT.txt2 }}>×</button>
        </div>
        <PartageClasse key={classe.id} classe={classe} proprio={proprio} occupe={occupe} proteger={proteger} setMsg={setMsg} onQuitte={onQuitte} onChange={lire} autoFocus />
      </div>}
    </>);
}
