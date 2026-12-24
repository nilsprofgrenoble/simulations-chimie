import { useState, useEffect, useRef } from "react";
import { ecouterReussite } from "./carnet";
import { getSession, estEleve, rest } from "./serveur";
import { pseudo, propositions } from "./classe";
import { Pic, Emo } from "./Pictos";

// ═══════════════════════════════════════════════════════════════════════════
//  « TES PREMIÈRES ÉTOILES » : fenêtre proposée UNE fois à l'élève connecté, à sa réussite, tant qu'il n'est dans aucun classement
//  (Nils, 24 déc. 2026). Il choisit un pseudo (jamais son nom) et entre dans le classement de sa classe. Le classement public est
//  une case à part, jamais cochée d'office : des mineurs, visibles de tout Internet. « Plus tard » : la fenêtre ne revient pas
//  (la carte de l'espace élève reste là).
// ═══════════════════════════════════════════════════════════════════════════
const cleVue = id => `fenetre-classement-${id}`;
const lire = c => { try { return window.localStorage.getItem(c); } catch { return '1'; } };   // stockage indisponible : on n'insiste pas
const noter = c => { try { window.localStorage.setItem(c, '1'); } catch { /* sans mémorisation */ } };
const DELAI_MS = 1800;                                                                       // le temps de lire « Bravo ! »

// p : ligne de « pseudos » (ou null) ; c : ligne de « classes ». null = rien à proposer.
function aProposer(p, c) {
  const ouvert = !!c?.classement_classe, etab = (c?.etablissement || '').trim();
  if (p?.exclu || p?.visible || p?.classement || (!ouvert && !etab)) return null;
  return { ouvert, etab, classe: c?.nom || '', mien: p ? { adj: p.adj, nom: p.nom } : null };
}

export default function FenetreClassement({ naviguer }) {
  const [etat, setEtat] = useState(null), [choix, setChoix] = useState(null), [idees, setIdees] = useState(() => propositions(3));
  const [aussi, setAussi] = useState(false), [occupe, setOccupe] = useState(false), [msg, setMsg] = useState(''), [fait, setFait] = useState(false);
  const enCours = useRef(false), boite = useRef(null);

  useEffect(() => {
    let minuteur = 0, vivant = true;
    const fin = ecouterReussite(i => {
      const sess = getSession(), id = sess?.user?.id;
      if (!i?.etoiles || !estEleve(sess) || !id || enCours.current || lire(cleVue(id))) return;
      enCours.current = true;
      minuteur = window.setTimeout(async () => {
        try {
          const [p, c] = await Promise.all([rest('pseudos?select=adj,nom,visible,classement,exclu'), rest('classes?select=nom,etablissement,classement_classe')]);
          const e = aProposer(p[0], c[0]);
          if (vivant && e && getSession()?.user?.id === id) { setEtat({ ...e, id, etoiles: i.etoiles }); setChoix(e.mien ? [e.mien.adj, e.mien.nom] : null); }
        } catch { /* réseau coupé ou scripts absents : une prochaine réussite réessaiera */ }
        enCours.current = false;
      }, DELAI_MS);
    });
    return () => { vivant = false; window.clearTimeout(minuteur); enCours.current = false; fin(); };
  }, []);

  useEffect(() => { if (etat) boite.current?.focus(); }, [etat]);
  if (!etat) return null;

  const fermer = () => { noter(cleVue(etat.id)); if (etat.etab) noter(`carte-classement-public-${etat.id}`); setEtat(null); setFait(false); };
  const partir = async () => {
    setOccupe(true); setMsg('');
    try {
      if (!etat.mien) await rest('pseudos', { method: 'POST', corps: { adj: choix[0], nom: choix[1], visible: etat.ouvert } });
      const champs = { ...(etat.mien && etat.ouvert ? { visible: true } : {}), ...(aussi ? { classement: true } : {}) };
      if (Object.keys(champs).length) await rest(`pseudos?user_id=eq.${etat.id}`, { method: 'PATCH', corps: champs });
      noter(cleVue(etat.id)); if (etat.etab) noter(`carte-classement-public-${etat.id}`);
      setFait(true);
    } catch (e) {
      setMsg(e.statut === 409 ? 'Ce pseudo vient d’être pris : choisis-en un autre.' : 'Impossible d’enregistrer pour le moment. Réessaie dans un instant.');
      if (e.statut === 409) { setChoix(null); setIdees(propositions(3)); }
    }
    setOccupe(false);
  };
  const lien = { border: 'none', background: 'none', padding: '10px 4px', font: 'inherit', fontWeight: 700, fontSize: 14, color: '#475569', textDecoration: 'underline', cursor: 'pointer' };
  const pret = !!choix && (etat.ouvert || aussi);
  const moi = choix && pseudo(choix[0], choix[1]);
  return (
    <div data-fenetre-classement style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(12,26,46,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <style>{`
        @keyframes fc-etoile { from { transform: scale(0) rotate(-120deg); } 70% { transform: scale(1.25) rotate(8deg); } to { transform: scale(1) rotate(0); } }
        .fc-etoile { display: inline-block; font-size: 44px; line-height: 1; color: #f5a31a; animation: fc-etoile .7s cubic-bezier(.2,.8,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .fc-etoile { animation: none; } }
      `}</style>
      <div ref={boite} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Entrer dans le classement" onKeyDown={e => e.key === 'Escape' && fermer()}
        style={{ background: '#fff', borderRadius: 24, padding: '18px 18px 12px', width: '100%', maxWidth: 420, maxHeight: '100%', overflowY: 'auto', textAlign: 'center', color: '#1e293b', fontSize: 14.5, lineHeight: 1.5, outline: 'none' }}>
        <div aria-hidden="true">{Array.from({ length: etat.etoiles }, (_, k) => <span key={k} className="fc-etoile" style={{ animationDelay: `${0.18 * k}s` }}>★</span>)}</div>
        {fait ? <>
          <h2 style={{ margin: '6px 0', font: '800 22px Outfit, Inter, sans-serif', color: '#14532d' }}>Tu es dans la course !</h2>
          <p style={{ margin: '0 0 14px' }}>{moi && <><Emo e={moi.icone}/><b>{moi.texte}</b> entre en piste. </>}Chaque exercice réussi te fait gagner des étoiles. Tu peux te retirer quand tu veux, dans « Ma classe ».</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" onClick={fermer} style={{ border: 'none', borderRadius: 14, padding: '11px 22px', font: '800 15px Inter, system-ui, sans-serif', background: '#f5a31a', color: '#3a2500', cursor: 'pointer' }}>Continuer à jouer</button>
            {naviguer && <button type="button" onClick={() => { fermer(); naviguer(39); }} style={lien}>Voir mon classement</button>}
          </div>
        </> : <>
          <h2 style={{ margin: '6px 0 4px', font: '800 22px Outfit, Inter, sans-serif', color: '#7c2d12' }}>Bravo, tu gagnes des étoiles !</h2>
          <p style={{ margin: '0 0 10px' }}>{etat.ouvert ? 'Défie ta classe' : 'Entre dans le classement'} {etat.mien ? 'avec ton pseudo.' : ': choisis ton nom de joueur.'}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {(etat.mien ? [[etat.mien.adj, etat.mien.nom]] : idees).map(([a, n]) => { const p = pseudo(a, n), oui = choix?.[0] === a && choix?.[1] === n; return (
              <button key={`${a}-${n}`} type="button" aria-pressed={oui} onClick={() => setChoix([a, n])}
                style={{ border: `2px solid ${oui ? '#0b4f94' : '#cbd5e1'}`, background: oui ? '#eaf2fb' : '#fff', borderRadius: 999, padding: '10px 16px', fontWeight: 700, fontSize: 15, fontFamily: 'inherit', color: '#0c1a2e', cursor: 'pointer', minHeight: 44 }}>
                <span aria-hidden="true"><Emo e={p.icone}/></span>{p.texte}</button>); })}
          </div>
          {!etat.mien && <button type="button" onClick={() => { setIdees(propositions(3)); setChoix(null); }} style={{ ...lien, color: '#0b4f94' }}>D’autres idées</button>}
          {etat.ouvert && <p style={{ margin: '8px 0', fontSize: 13, color: '#475569' }}>Ton pseudo (jamais ton nom) sera vu par ta classe et ton professeur.</p>}
          {etat.etab && <label style={{ display: 'flex', gap: 10, textAlign: 'left', alignItems: 'flex-start', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '10px 12px', margin: '8px 0', fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" data-aussi-public checked={aussi} onChange={e => setAussi(e.target.checked)} style={{ width: 20, height: 20, flex: 'none', marginTop: 2 }}/>
            <span><b>{etat.ouvert ? 'Aussi le classement public, contre les autres lycées' : 'Le classement public, contre les autres lycées'}.</b> Tout le monde sur Internet verra mon pseudo, « {etat.etab} », « {etat.classe} » et mes scores. En cas de doute, je demande à mon professeur ou à mes parents.</span>
          </label>}
          {msg && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, margin: '6px 0' }}>{msg}</div>}
          <button type="button" data-partir disabled={!pret || occupe} onClick={partir}
            style={{ width: '100%', border: 'none', borderRadius: 14, padding: '13px 16px', font: '800 16px Inter, system-ui, sans-serif', background: '#f5a31a', color: '#3a2500', cursor: pret ? 'pointer' : 'default', opacity: pret ? 1 : 0.5 }}>
            <Pic n="medal"/>C’est parti !</button>
          <button type="button" onClick={fermer} style={lien}>Plus tard</button>
        </>}
      </div>
    </div>);
}
