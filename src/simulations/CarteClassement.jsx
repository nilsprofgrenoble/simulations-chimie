import { useState, useEffect } from "react";
import { rest, useSession } from "../serveur";
import { Pic, Emo } from "../Pictos";
import { pseudo, propositions } from "../classe";

// ═══════════════════════════════════════════════════════════════════════════
//  « CARTE CLASSEMENT » (espace élève, onglet « Aujourd'hui ») : invitation à entrer dans le classement de la classe (ouvert par
//  défaut, script 48) ou dans le classement public (établissement indiqué par le professeur).
//  Affichée seulement si un classement est ouvert, que l'élève n'est dans aucun des deux
//  et ne l'a pas écartée (« Non merci », mémorisé sur cet appareil).
//  15 déc. : quand le classement de la classe est ouvert, l'élève choisit son pseudo EN UN CLIC sur la carte (trois propositions,
//  « D'autres idées ») : ce clic vaut accord pour « Montrer mon pseudo dans ma classe », dit en toutes lettres avant le clic,
//  et il peut se retirer à tout moment dans « Ma classe ». Un pseudo déjà choisi mais caché : un bouton pour le montrer.
//  23 déc. : une fois l'élève dans le classement de sa classe, la carte CartePublic lui propose le classement public, UNE seule
//  visite (mémorisée sur cet appareil, par compte). Rien n'est publié sans son clic sur « Oui, j'apparais ».
//  apercu : true = aperçu élève du professeur (exemple fixe, rien n'est lu ni écrit).
//  onChange : appelé après un enregistrement (pour relire le classement de la classe).
// ═══════════════════════════════════════════════════════════════════════════
const CLE_MASQUEE = 'carte-classement-masquee';
const lireMasquee = () => { try { return window.localStorage.getItem(CLE_MASQUEE) === '1'; } catch { return false; } };

// Propose le classement public : montrée pendant une seule visite (ou jusqu'à « Non merci »), jamais cochée d'office.
const lireStock = (s, c) => { try { return window[s].getItem(c); } catch { return null; } };
const ecrireStock = (s, c) => { try { window[s].setItem(c, '1'); } catch { /* sans mémorisation */ } };
function CartePublic({ id, etab, classe, ouvert }) {
  const cle = `carte-classement-public-${id}`;
  const [cachee, setCachee] = useState(() => !!lireStock('localStorage', cle) && !lireStock('sessionStorage', cle));
  const [occupe, setOccupe] = useState(false), [msg, setMsg] = useState(''), [fait, setFait] = useState(false);
  useEffect(() => { if (!cachee) { ecrireStock('localStorage', cle); ecrireStock('sessionStorage', cle); } }, [cachee, cle]);
  if (cachee) return null;
  const entrer = async () => {
    setOccupe(true); setMsg('');
    try { await rest(`pseudos?user_id=eq.${id}`, { method: 'PATCH', corps: { classement: true } }); setFait(true); }
    catch { setMsg('Impossible d’enregistrer pour le moment. Réessaie dans un instant.'); }
    setOccupe(false);
  };
  const refuser = () => { try { window.sessionStorage.removeItem(cle); } catch { /* sans effet */ } setCachee(true); };
  const style = { textAlign: 'left', background: '#fff7ed', border: '1.5px solid #fdba74', borderRadius: 18, padding: '14px 16px', margin: '12px 0' };
  if (fait) return (
    <section data-carte-classement-public role="status" style={{ ...style, background: '#f0fdf4', borderColor: '#86efac' }}>
      <b>C’est fait !</b> Tu apparais dans le classement public dès que tu as réussi un exercice. Tu peux décocher quand tu veux, dans « Ma classe ».
    </section>);
  return (
    <section data-carte-classement-public aria-label="Le classement public" style={style}>
      <h3 style={{ margin: '0 0 4px', font: '800 18px Outfit, Inter, sans-serif', color: '#7c2d12' }}><Pic n="medal"/>Et avec les autres lycées ?</h3>
      <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.5, color: '#1e293b' }}>
        {ouvert ? 'Tu es dans le classement de ta classe. ' : ''}Tu peux aussi apparaître dans le classement public : tout le monde sur Internet verra ton pseudo, « {etab} », « {classe} » et tes scores. Tu peux décocher quand tu veux, dans « Ma classe ». En cas de doute, demande à ton professeur ou à tes parents.
      </p>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="ee-cta" disabled={occupe} onClick={entrer}>Oui, j’apparais</button>
        <button type="button" onClick={refuser}
          style={{ border: 'none', background: 'none', padding: '8px 4px', font: 'inherit', fontWeight: 700, fontSize: 14, color: '#475569', textDecoration: 'underline', cursor: 'pointer' }}>Non merci</button>
      </div>
      {msg && <div role="alert" style={{ marginTop: 8, fontSize: 14, color: '#b91c1c', fontWeight: 600 }}>{msg}</div>}
    </section>);
}

export function CarteClassement({ allerChoisir, apercu = false, version = 0, onChange }) {
  const sess = useSession();
  const [etat, setEtat] = useState(apercu ? { pseudo: false, classement: false, visible: false, ouvert: true, etab: 'Ton établissement', exclu: false } : null);
  const [masquee, setMasquee] = useState(lireMasquee);
  const [idees, setIdees] = useState(() => propositions(3)), [occupe, setOccupe] = useState(false), [msg, setMsg] = useState(''), [fait, setFait] = useState(null);

  useEffect(() => {
    if (apercu) return undefined;
    let vivant = true;
    (async () => {
      try {
        const [p, c] = await Promise.all([
          rest('pseudos?select=adj,nom,visible,classement,exclu').catch(() => rest('pseudos?select=adj,nom')),
          rest('classes?select=nom,etablissement,classement_classe').catch(() => rest('classes?select=nom,etablissement')),
        ]);
        if (vivant) setEtat({ pseudo: !!p[0], classement: !!p[0]?.classement, visible: !!p[0]?.visible, exclu: !!p[0]?.exclu, etab: (c[0]?.etablissement || '').trim(), classe: c[0]?.nom || '', ouvert: !!c[0]?.classement_classe });
      } catch { if (vivant) setEtat(null); }                    // scripts SQL absents ou réseau coupé : on n'affiche rien
    })();
    return () => { vivant = false; };
  }, [apercu, sess?.user?.id, version]);

  // Déjà dans le classement de la classe (pseudo montré), lycée indiqué, pas encore dans le public : on le propose (accord explicite)
  if (!fait && etat && etat.pseudo && etat.visible && etat.etab && !etat.classement && !etat.exclu && !apercu) {
    return <CartePublic id={sess?.user?.id} etab={etat.etab} classe={etat.classe} ouvert={etat.ouvert} />;
  }
  if (!fait && (!etat || (!etat.etab && !etat.ouvert) || etat.classement || etat.visible || etat.exclu || (masquee && !apercu))) return null;
  const apres = () => { onChange?.(); };
  const choisir = async (adj, nom) => {                      // un clic = choisir ce pseudo ET le montrer dans la classe (dit sur la carte)
    const p = pseudo(adj, nom);
    if (apercu) { setFait({ texte: p.texte, icone: p.icone }); return; }
    setOccupe(true); setMsg('');
    try {
      await rest('pseudos', { method: 'POST', corps: { adj, nom, visible: true } });
      setFait({ texte: p.texte, icone: p.icone }); apres();
    } catch (e) {
      setMsg(e.statut === 409 ? 'Ce pseudo vient d’être pris dans ta classe : choisis-en un autre.' : 'Impossible d’enregistrer pour le moment. Réessaie dans un instant.');
      setIdees(propositions(3));
    }
    setOccupe(false);
  };
  const montrer = async () => {                               // pseudo déjà choisi mais caché : le montrer dans la classe
    if (apercu) { setFait({ texte: 'ton pseudo', icone: null }); return; }
    setOccupe(true); setMsg('');
    try {
      const mon = await rest('pseudos?select=adj,nom'), m = mon[0];
      await rest(`pseudos?user_id=eq.${sess?.user?.id}`, { method: 'PATCH', corps: { visible: true } });
      const p = m ? pseudo(m.adj, m.nom) : null;
      setFait({ texte: p ? p.texte : 'ton pseudo', icone: p ? p.icone : null }); apres();
    } catch { setMsg('Impossible d’enregistrer pour le moment. Réessaie dans un instant.'); }
    setOccupe(false);
  };
  if (fait) {
    return (
      <section data-carte-classement data-carte-classement-fait aria-label="Le classement"
        style={{ textAlign: 'left', background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 18, padding: '14px 16px', margin: '12px 0' }}>
        <h3 style={{ margin: '0 0 4px', font: '800 18px Outfit, Inter, sans-serif', color: '#14532d' }}><Pic n="medal"/>C’est fait !</h3>
        <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.5, color: '#1e293b' }}>
          {fait.icone ? <span aria-hidden="true"><Emo e={fait.icone}/></span> : null}<b>{fait.texte}</b> est dans le classement de ta classe dès que tu as réussi un exercice. Tu peux changer de pseudo ou te retirer quand tu veux, dans l’onglet « Ma classe ».
        </p>
        <button type="button" className="ee-cta" onClick={allerChoisir}>Voir mon classement ▶</button>
      </section>);
  }
  const refuser = () => { try { window.localStorage.setItem(CLE_MASQUEE, '1'); } catch { /* stockage indisponible : masquée pour cette visite seulement */ } setMasquee(true); };
  const unClic = etat.ouvert && !etat.pseudo;                 // classement de la classe ouvert, pas encore de pseudo : choix sur la carte
  const montrerSeul = etat.ouvert && etat.pseudo && !etat.visible;
  const accord = 'Seuls les élèves de ta classe et ton professeur voient ton pseudo (jamais ton nom). Tu peux te retirer quand tu veux, dans « Ma classe ».';
  if (unClic || montrerSeul) {
    return (
      <section data-carte-classement data-carte-un-clic aria-label="Le classement"
        style={{ textAlign: 'left', background: '#fff7ed', border: '1.5px solid #fdba74', borderRadius: 18, padding: '14px 16px', margin: '12px 0' }}>
        <h3 style={{ margin: '0 0 4px', font: '800 18px Outfit, Inter, sans-serif', color: '#7c2d12' }}><Pic n="medal"/>{unClic ? 'Choisis ton pseudo et entre dans le classement de ta classe' : 'Entre dans le classement de ta classe'}</h3>
        <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.5, color: '#1e293b' }}>
          {unClic ? 'Un clic sur un pseudo : tu apparais dans le classement de ta classe avec tes exercices et défis réussis. ' : 'Tu as déjà un pseudo, mais il est caché. Un clic et tes exercices et défis réussis comptent dans le classement de ta classe. '}{accord}
        </p>
        {unClic ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0 0 8px' }}>
            {idees.map(([a, n]) => { const p = pseudo(a, n); return (
              <button key={`${a}-${n}`} type="button" disabled={occupe} onClick={() => choisir(a, n)}
                style={{ border: '2px solid #cbd5e1', background: '#fff', borderRadius: 999, padding: '9px 16px', font: '700 15px inherit', fontFamily: 'inherit', cursor: occupe ? 'default' : 'pointer', color: '#0c1a2e', minHeight: 44 }}>
                <span aria-hidden="true"><Emo e={p.icone}/></span>{p.texte}</button>); })}
          </div>) : null}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          {montrerSeul && <button type="button" className="ee-cta" disabled={occupe} onClick={montrer}>Montrer mon pseudo dans ma classe</button>}
          {unClic && <button type="button" disabled={occupe} onClick={() => setIdees(propositions(3))}
            style={{ border: 'none', background: 'none', padding: '8px 4px', font: 'inherit', fontWeight: 800, fontSize: 14, color: '#0b4f94', textDecoration: 'underline', cursor: 'pointer' }}>D’autres idées</button>}
          <button type="button" onClick={allerChoisir}
            style={{ border: 'none', background: 'none', padding: '8px 4px', font: 'inherit', fontWeight: 700, fontSize: 14, color: '#475569', textDecoration: 'underline', cursor: 'pointer' }}>{unClic ? 'Plus de choix' : 'Voir les réglages'}</button>
          <button type="button" onClick={refuser}
            style={{ border: 'none', background: 'none', padding: '8px 4px', font: 'inherit', fontWeight: 700, fontSize: 14, color: '#475569', textDecoration: 'underline', cursor: 'pointer' }}>Non merci</button>
        </div>
        {msg && <div role="alert" style={{ marginTop: 8, fontSize: 14, color: '#b91c1c', fontWeight: 600 }}>{msg}</div>}
      </section>);
  }
  return (
    <section data-carte-classement aria-label="Le classement"
      style={{ textAlign: 'left', background: '#fff7ed', border: '1.5px solid #fdba74', borderRadius: 18, padding: '14px 16px', margin: '12px 0' }}>
      <h3 style={{ margin: '0 0 4px', font: '800 18px Outfit, Inter, sans-serif', color: '#7c2d12' }}><Pic n="medal"/>{etat.ouvert ? 'Entre dans le classement de ta classe' : 'Entre dans le classement'}</h3>
      <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.5, color: '#1e293b' }}>
        {etat.pseudo ? 'Il te reste une case à cocher.' : 'Choisis un pseudo dans une liste (jamais ton nom).'}
        {' '}{etat.ouvert ? 'Tes exercices et défis réussis comptent alors dans le classement, que seuls les élèves de ta classe voient.' : 'Tes exercices et défis réussis comptent alors dans le classement.'} C’est ton choix : tu peux décocher quand tu veux.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="ee-cta" onClick={allerChoisir}>{etat.pseudo ? 'Voir la case ▶' : 'Choisir mon pseudo ▶'}</button>
        <button type="button" onClick={refuser}
          style={{ border: 'none', background: 'none', padding: '8px 4px', font: 'inherit', fontWeight: 700, fontSize: 14, color: '#475569', textDecoration: 'underline', cursor: 'pointer' }}>Non merci</button>
      </div>
    </section>);
}
