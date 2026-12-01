import { useState, useEffect } from "react";
import { rest, useSession } from "../serveur";
import { pseudo, pseudoValide, propositions } from "../classe";
import { Emo } from "../Pictos";
import { Pic } from "../Pictos";

// ═══════════════════════════════════════════════════════════════════════════
//  « PSEUDO RAPIDE » : sur l'écran d'une séance en direct (attente, fin de séance), l'élève choisit son pseudo (liste fixe) et décide
//  d'apparaître dans le top 5 de sa classe, sans quitter le jeu. Même table et mêmes règles que « Mon pseudo » (profil) :
//  la case « visible » = pseudo montré à la classe et au professeur (top 5 des séances, prouesses de la semaine). Éteinte par défaut.
//  Le classement public sur Internet n'est pas proposé ici : il reste dans le profil (engagement plus fort pour un mineur).
//    onChange : appelé après un enregistrement (la fin de séance recharge alors le top 5)
// ═══════════════════════════════════════════════════════════════════════════
const BLEU = '#0b4f94';

export function PseudoRapide({ onChange }) {
  const sess = useSession();
  const monId = sess?.user?.id;
  const [moi, setMoi] = useState(undefined);                 // undefined : chargement · null : pas encore de pseudo · false : indisponible
  const [version, setVersion] = useState(0), [idees, setIdees] = useState(() => propositions(4)), [change, setChange] = useState(false);
  const [occupe, setOccupe] = useState(false), [msg, setMsg] = useState('');

  useEffect(() => {
    let vivant = true;
    rest('pseudos?select=adj,nom,visible').then(p => { if (vivant) setMoi(p[0] || null); }).catch(() => { if (vivant) setMoi(false); });
    return () => { vivant = false; };
  }, [version]);

  if (moi === undefined || moi === false || !monId) return null;
  const monPseudo = moi && pseudoValide(moi.adj, moi.nom) ? pseudo(moi.adj, moi.nom) : null;
  const apres = () => { setVersion(v => v + 1); onChange?.(); };

  const choisir = async (adj, nom) => {
    setOccupe(true); setMsg('');
    try {
      if (moi) await rest(`pseudos?user_id=eq.${monId}`, { method: 'PATCH', corps: { adj, nom } });
      else await rest('pseudos', { method: 'POST', corps: { adj, nom, visible: false } });
      setChange(false); apres();
    } catch (e) {
      setMsg(e?.statut === 409 ? 'Ce pseudo vient d’être pris dans ta classe : choisis-en un autre.' : 'Impossible d’enregistrer pour le moment. Réessaie dans un instant.');
      setIdees(propositions(4));
    }
    setOccupe(false);
  };
  const basculer = async actif => {
    setMoi(m => ({ ...m, visible: actif }));                 // affichage immédiat, annulé si le serveur refuse
    setOccupe(true); setMsg('');
    try { await rest(`pseudos?user_id=eq.${monId}`, { method: 'PATCH', corps: { visible: actif } }); apres(); }
    catch { setMoi(m => ({ ...m, visible: !actif })); setMsg('Impossible d’enregistrer pour le moment. Réessaie dans un instant.'); }
    setOccupe(false);
  };

  const puce = { border: '2px solid #cbd5e1', background: '#f8fafc', borderRadius: 999, padding: '9px 14px', font: 'inherit', fontWeight: 700, fontSize: 15.5, cursor: 'pointer', color: '#0f172a', minHeight: 44 };
  const lien = { border: 'none', background: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: BLEU, textDecoration: 'underline', cursor: 'pointer', fontSize: 14 };
  return (
    <section data-pseudo-rapide aria-label="Mon pseudo et le top 5" style={{ background: '#fff', color: '#0f172a', borderRadius: 20, padding: '14px 16px', textAlign: 'left', boxShadow: '0 6px 22px rgba(0,0,0,.25)', width: '100%', maxWidth: 400, boxSizing: 'border-box' }}>
      <div style={{ fontWeight: 800, fontSize: 16, color: BLEU, marginBottom: 6 }}><Pic n="trophy"/> Le top 5 de la classe</div>
      {!monPseudo || change ? (
        <>
          <div style={{ fontSize: 14.5, marginBottom: 8 }}>{monPseudo ? 'Choisis un autre pseudo' : 'Choisis ton pseudo pour pouvoir apparaître au top 5'} (tiré d’une liste, jamais ton nom) :</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {idees.map(([a, n]) => { const p = pseudo(a, n); return <button key={`${a}-${n}`} type="button" disabled={occupe} onClick={() => choisir(a, n)} style={puce}><span aria-hidden="true"><Emo e={p.icone}/></span>{p.texte}</button>; })}
          </div>
          <div style={{ marginTop: 8, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setIdees(propositions(4))} style={lien}>D’autres idées</button>
            {monPseudo && <button type="button" onClick={() => setChange(false)} style={lien}>Garder mon pseudo</button>}
          </div>
        </>) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span aria-hidden="true" style={{ width: 42, height: 42, borderRadius: 13, background: '#f5a31a', display: 'grid', placeItems: 'center', fontSize: 23, flex: 'none', '--ia': '#fff' }}><Emo e={monPseudo.icone} t={26}/></span>
            <b style={{ fontSize: 18, flex: 1, minWidth: 0 }}>{monPseudo.texte}</b>
            <button type="button" onClick={() => { setIdees(propositions(4)); setChange(true); }} style={lien}>Changer</button>
          </div>
          <button type="button" role="switch" aria-checked={!!moi.visible} disabled={occupe} onClick={() => basculer(!moi.visible)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '10px 12px', minHeight: 56, borderRadius: 14, font: 'inherit', cursor: 'pointer', border: `2.5px solid ${moi.visible ? '#15803d' : '#cbd5e1'}`, background: moi.visible ? '#dcfce7' : '#f8fafc', color: '#0f172a' }}>
            <span aria-hidden="true" style={{ position: 'relative', width: 50, height: 28, borderRadius: 99, background: moi.visible ? '#15803d' : '#94a3b8', flex: 'none', transition: 'background .2s' }}>
              <span style={{ position: 'absolute', top: 3, left: moi.visible ? 25 : 3, width: 22, height: 22, borderRadius: 99, background: '#fff', transition: 'left .2s' }} />
            </span>
            <span style={{ fontWeight: 800, fontSize: 15.5, lineHeight: 1.3 }}>{moi.visible ? 'J’apparais au top 5 de ma classe' : 'Apparaître au top 5 de ma classe'}</span>
          </button>
          <div style={{ color: '#475569', fontSize: 13, marginTop: 8, lineHeight: 1.4 }}>Seuls les élèves de ta classe et ton professeur voient ton pseudo (jamais ton nom). Désactivé par défaut, tu peux le changer quand tu veux.</div>
        </>)}
      {msg && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, fontSize: 13.5, marginTop: 8 }}>{msg}</div>}
    </section>);
}
