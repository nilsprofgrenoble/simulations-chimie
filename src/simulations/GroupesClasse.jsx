import { useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { Pic } from '../Pictos';
import { GROUPES, membresDe } from '../groupesClasse';
import { useCarnet, nomAffiche } from '../carnetEleves';

const BLEU = '#0b4f94';

/** Des pastilles pour choisir d'un coup un groupe. valeur : id du groupe choisi, ou null. */
export function ChoixGroupe({ groupes, eleves, valeur, onChoisir, tous, libelle = 'Groupe :' }) {
  if (!groupes?.length) return null;
  const pastille = (cle, texte, actif, fn) => <button key={cle} type="button" aria-pressed={actif} data-groupe={cle} onClick={fn}
    style={{ ...stylePetitBouton(actif, BLEU), minHeight: 40 }}>{texte}</button>;
  return (
    <div role="group" aria-label="Choisir un groupe" data-choix-groupe style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', fontSize: 14 }}>
      <b>{libelle}</b>
      {tous && pastille('tous', tous, !valeur, () => onChoisir(null))}
      {groupes.map(g => { const m = membresDe(g, eleves); return pastille(g.id, `${g.nom} (${m.length})`, valeur === g.id, () => onChoisir(g, m.map(e => e.user_id))); })}
    </div>);
}

/** Créer, modifier et supprimer les groupes d'une classe (onglet « Élèves »). */
export function GroupesClasse({ classe, eleves, groupes, recharger }) {
  const carnet = useCarnet();
  const [edition, setEdition] = useState(null), [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState('');
  if (!groupes) return null;
  const agir = async fn => {
    setOccupe(true); setErreur('');
    try { await fn(); setEdition(null); recharger(); } catch (e) { setErreur(e?.message || 'Action non enregistrée, réessayez.'); }
    setOccupe(false);
  };
  const basculer = id => setEdition(g => ({ ...g, membres: g.membres.includes(id) ? g.membres.filter(x => x !== id) : [...g.membres, id] }));
  const enregistrer = () => {
    const nom = edition.nom.trim(), membres = membresDe(edition, eleves).map(e => e.user_id);
    agir(() => (edition.id ? GROUPES.modifier(edition.id, nom, membres) : GROUPES.creer(classe.id, nom, membres)));
  };
  return (
    <section data-groupes style={{ border: `1px solid ${KIT.bord}`, borderRadius: 14, padding: '10px 14px', marginBottom: 12, background: '#fff' }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ flex: '1 1 260px', fontSize: 14 }}><Pic n="users"/> <b>Groupes de la classe</b><br/>
          <span style={{ fontSize: 13, color: KIT.txt2 }}>Demi-groupes ou groupes de TP. Chaque élève garde un seul compte.</span></span>
        {!edition && <button type="button" data-nouveau-groupe onClick={() => setEdition({ id: null, nom: '', membres: [] })} style={{ ...stylePetitBouton(false, BLEU), minHeight: 40 }}><Pic n="plus"/>Nouveau groupe</button>}
      </div>
      {!edition && groupes.length > 0 && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        {groupes.map(g => <button key={g.id} type="button" data-modifier-groupe onClick={() => setEdition({ ...g })} style={{ ...stylePetitBouton(false, '#475569'), minHeight: 40 }}>{g.nom} ({membresDe(g, eleves).length}) · modifier</button>)}
      </div>}
      {edition && <form onSubmit={e => { e.preventDefault(); enregistrer(); }} style={{ display: 'grid', gap: 8, marginTop: 10 }}>
        <label style={{ fontSize: 14, fontWeight: 700 }}>Nom du groupe{' '}
          <input value={edition.nom} maxLength={30} autoFocus placeholder="TP 1" onChange={e => setEdition({ ...edition, nom: e.target.value })} style={{ font: 'inherit', minHeight: 40, border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '4px 10px' }}/></label>
        <div role="group" aria-label="Élèves du groupe" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {eleves.map(e => { const on = edition.membres.includes(e.user_id); return (
            <label key={e.user_id} style={{ display: 'inline-flex', gap: 5, alignItems: 'center', minHeight: 36, padding: '3px 10px', borderRadius: 999, border: `1px solid ${on ? BLEU : KIT.bord}`, background: on ? '#eaf2fb' : '#fff', fontSize: 13.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={on} onChange={() => basculer(e.user_id)} style={{ accentColor: BLEU }}/>{nomAffiche(carnet, e.identifiant)}
            </label>); })}
        </div>
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontSize: 14 }}>{erreur}</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="submit" data-enregistrer-groupe disabled={occupe || !edition.nom.trim() || !membresDe(edition, eleves).length} style={styleBouton(true, '#16a34a')}>Enregistrer ({membresDe(edition, eleves).length} élèves)</button>
          <button type="button" onClick={() => { setEdition(null); setErreur(''); }} style={styleBouton(false, '#475569')}>Annuler</button>
          {edition.id && <button type="button" data-supprimer-groupe disabled={occupe} onClick={() => { if (window.confirm(`Supprimer le groupe « ${edition.nom} » ? Les comptes des élèves ne sont pas touchés.`)) agir(() => GROUPES.supprimer(edition.id)); }} style={styleBouton(false, '#b91c1c')}>Supprimer le groupe</button>}
        </div>
      </form>}
    </section>);
}
