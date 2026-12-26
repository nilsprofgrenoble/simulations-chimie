import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { Pic } from './Pictos';
import { rest, rpcPublic } from './serveur';
import { PariDessine } from './PariDessine';
import ParisClasse from './ParisClasse';
import { DoigtClasse, DoigtEleve, SchemaDoigt } from './DoigtDirect';
import { QUESTIONS_DOIGT, NIVEAUX_DOIGT, doigtDe } from './doigtListe';
import { PARIS, NIVEAUX_PARI, ENONCES, pariDe } from './pariListe';

// ====================================================
//  LE PARI EN DIRECT (supabase/87) : pendant une séance de questions en direct, le professeur lance un pari, les élèves dessinent
//  sur leur téléphone, le professeur projette les courbes superposées sans nom puis montre la vraie, qui apparaît aussi chez eux.
//  « Montre du doigt » (supabase/88) passe par les mêmes fonctions du serveur : sa clé finit par « -doigt » (écrans : DoigtDirect.jsx).
// ====================================================
const RYTHME = 2500;
const post = (nom, corps) => rest(`rpc/${nom}`, { method: 'POST', corps });

function useChargement(cle) {
  const [charge, setCharge] = useState({ cle: null, pari: null });
  useEffect(() => {
    let vivant = true;
    pariDe(cle)?.charger().then(pari => { if (vivant) setCharge({ cle, pari }); }).catch(() => {});
    return () => { vivant = false; };
  }, [cle]);
  return charge.cle === cle ? charge.pari : null;
}

// ---------- professeur ----------
function Ecran({ seanceId, id, cle, onFermer }) {
  const pari = useChargement(cle), doigt = doigtDe(cle);
  const lire = useCallback(async () => {
    const r = await post('direct_pari_traces', { p_seance: seanceId });
    return r && r.id === id ? { eleves: null, recus: r.recus, traces: r.traces, etat: r.etat } : { eleves: null, recus: 0, traces: [], etat: 'clos' };
  }, [seanceId, id]);
  const reveler = useCallback(v => post('direct_pari_changer', { p_pari: id, p_etat: v ? 'revele' : 'ouvert' }), [id]);
  if (doigt) return <DoigtClasse q={doigt} lire={lire} reveler={reveler} onFermer={onFermer}/>;
  if (!pari) return null;
  const { xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY, reference, retours, nomReference } = pari;
  return <ParisClasse cle={cle} axes={{ xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY }} reference={reference} retours={retours} nomReference={nomReference}
    direct={{ lire, reveler, enonce: ENONCES[cle] }} onFermer={onFermer}/>;
}

export function PariDirectProf({ seanceId }) {
  const [genre, setGenre] = useState('doigt'), [cle, setCle] = useState(''), [enCours, setEnCours] = useState(null), [ouvert, setOuvert] = useState(false), [exemple, setExemple] = useState(false), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  // un pari déjà lancé (page rechargée) : on le retrouve
  useEffect(() => {
    let vivant = true;
    post('direct_pari_traces', { p_seance: seanceId }).then(r => { if (vivant && r) setEnCours({ id: r.id, cle: r.cle }); }).catch(() => {});
    return () => { vivant = false; };
  }, [seanceId]);
  const lancer = async () => {
    setMsg(''); setOccupe(true);
    try { const id = await post('direct_pari_lancer', { p_seance: seanceId, p_cle: cle }); setEnCours({ id, cle }); setOuvert(true); }
    catch (e) { setMsg(e?.message || 'Activité non lancée, réessayez.'); }
    setOccupe(false);
  };
  const terminer = async () => {
    setOuvert(false);
    try { await post('direct_pari_changer', { p_pari: enCours.id, p_etat: 'clos' }); setEnCours(null); }
    catch (e) { setMsg(e?.message || 'L’activité n’a pas pu être terminée, réessayez.'); }
  };
  const doigt = doigtDe(cle), courant = enCours && (doigtDe(enCours.cle) || pariDe(enCours.cle)), fermer = useCallback(() => setOuvert(false), []), fermerExemple = useCallback(() => setExemple(false), []);
  const listes = genre === 'doigt' ? NIVEAUX_DOIGT.map(n => [n, QUESTIONS_DOIGT.filter(q => q.niveaux.includes(n))]) : NIVEAUX_PARI.map(n => [n, PARIS.filter(p => p.niveau === n)]);
  const style = { flex: '1 1 240px', minWidth: 0, minHeight: 44, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 8px' };
  return (
    <div data-pari-direct-prof style={{ border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '10px 12px', margin: '8px 0', display: 'grid', gap: 8 }}>
      <b style={{ fontSize: 15.5, color: KIT.txt }}><Pic n="pencil"/> Répondre par un geste</b>
      {enCours ? <>
        <span style={{ fontSize: 14, color: KIT.txt2 }}>En cours : {courant?.nom}. Les élèves le voient sur leur téléphone.</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setOuvert(true)} style={{ ...styleBouton(true, '#0b4f94'), minHeight: 44 }}>{doigtDe(enCours.cle) ? 'Voir les réponses' : 'Voir les courbes'}</button>
          <button type="button" onClick={terminer} style={{ ...styleBouton(false), minHeight: 44 }}>Terminer</button>
        </div>
      </> : <>
        <div role="group" aria-label="Type d’activité" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[['doigt', 'Montre du doigt'], ['pari', 'Pari dessiné']].map(([g, t]) => <button key={g} type="button" aria-pressed={genre === g} onClick={() => { setGenre(g); setCle(''); }} style={{ ...stylePetitBouton(genre === g, '#0b4f94'), minHeight: 44 }}>{t}</button>)}
        </div>
        <span style={{ fontSize: 14, color: KIT.txt2 }}>{genre === 'doigt' ? 'Les élèves touchent un endroit du schéma sur leur téléphone, vous projetez les points de la classe puis la réponse.' : 'Les élèves dessinent la courbe qu’ils prévoient, vous projetez toutes les courbes puis la vraie.'}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={cle} onChange={e => setCle(e.target.value)} aria-label={genre === 'doigt' ? 'Choisir une question' : 'Choisir un pari'} style={style}>
            <option value="">{genre === 'doigt' ? 'Choisir une question…' : 'Choisir un pari…'}</option>
            {listes.map(([n, l]) => <optgroup key={n} label={n}>{l.map(p => <option key={p.cle} value={p.cle}>{p.nom}</option>)}</optgroup>)}
          </select>
          <button type="button" onClick={lancer} disabled={!cle || occupe} style={{ ...styleBouton(true, cle ? '#15803d' : '#64748b'), minHeight: 44 }}>{genre === 'doigt' ? 'Lancer la question' : 'Lancer le pari'}</button>
        </div>
        {doigt && <div data-apercu-doigt style={{ display: 'grid', gap: 8 }}>
          <b style={{ fontSize: 15 }}>{doigt.question}</b>
          <SchemaDoigt key={doigt.cle} q={doigt} zones largeurMax={380}/>
          <span style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.45 }}>Réponse attendue en vert, que les élèves ne voient pas encore. {doigt.explication}</span>
          <button type="button" onClick={() => setExemple(true)} style={{ ...stylePetitBouton(false), minHeight: 44, justifySelf: 'start' }}>Voir un exemple avec des élèves fictifs</button>
        </div>}
      </>}
      {msg && <div role="alert" style={{ fontSize: 14, color: '#b91c1c' }}>{msg}</div>}
      {ouvert && enCours && <Ecran key={enCours.id} seanceId={seanceId} id={enCours.id} cle={enCours.cle} onFermer={fermer}/>}
      {exemple && doigt && <DoigtClasse q={doigt} exemple onFermer={fermerExemple}/>}
    </div>);
}

// ---------- élève (avec compte : jeton absent ; avec code : jeton) ----------
function Dessin({ q, jeton, apresEnvoi, onMasquer }) {
  const pari = useChargement(q.cle);
  const [etat, setEtat] = useState({ t: null, revele: false, premier: null }), [envoi, setEnvoi] = useState(false), [msg, setMsg] = useState('');
  const revele = q.etat === 'revele';
  const envoyer = async t => {
    setMsg(''); setEnvoi(true);
    try {
      const corps = { p_pari: q.id, p_trace: t.map(v => Math.round(v * 1000) / 1000), p_jeton: jeton || null };
      await (jeton ? rpcPublic('direct_pari_repondre', corps) : post('direct_pari_repondre', corps));
      navigator.vibrate?.(25); apresEnvoi();
    } catch (e) { setMsg(e?.message || 'Courbe non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  return createPortal(
    <section data-pari-direct role="dialog" aria-modal="true" aria-label="Pari en direct" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left', padding: '12px 12px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 13.5, letterSpacing: .6, color: '#b91c1c' }}>● PARI EN DIRECT</b>
          <button type="button" onClick={onMasquer} style={{ ...stylePetitBouton(false), minHeight: 40 }}>Revenir au site</button>
        </div>
        <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{ENONCES[q.cle]}</p>
        {pari && <PariDessine {...pari} cle={undefined} etat={etat} setEtat={setEtat} libelleLancer={q.envoye ? 'Renvoyer ma courbe' : 'Envoyer ma courbe'} conclusion={null}
          direct={{ revele, envoi, envoyer }}/>}
        <div role="status" style={{ fontSize: 15, fontWeight: 700, margin: '8px 0', color: msg ? '#b91c1c' : '#15803d' }}>
          {msg || (!revele && q.envoye ? '✓ Courbe envoyée. Regarde le tableau.' : '')}</div>
      </div>
    </section>, document.body);
}

export function PariDirectEleve({ jeton }) {
  const [q, setQ] = useState(null), [masque, setMasque] = useState(null);
  const [tic, setTic] = useState(0);
  useEffect(() => {
    let vivant = true, timer = null;
    const tour = async () => {
      let delai = RYTHME;
      if (!document.hidden) {
        try {
          const corps = { p_jeton: jeton || null };
          const r = await (jeton ? rpcPublic('direct_pari_courant', corps) : post('direct_pari_courant', corps));
          if (vivant) setQ(r || null);
        } catch (e) { delai = e?.statut === 404 ? 600000 : 6000; }
      }
      if (vivant) timer = setTimeout(tour, delai);
    };
    tour();
    return () => { vivant = false; clearTimeout(timer); };
  }, [jeton, tic]);
  const doigt = q && doigtDe(q.cle), cacher = () => setMasque(`${q.id}|${q.etat}`);
  if (!q || !(doigt || pariDe(q.cle)) || masque === `${q.id}|${q.etat}`) return null;
  if (doigt) {
    const envoyer = async p => {
      const corps = { p_pari: q.id, p_trace: p, p_jeton: jeton || null };
      await (jeton ? rpcPublic('direct_pari_repondre', corps) : post('direct_pari_repondre', corps));
      setTic(t => t + 1);
    };
    return <DoigtEleve key={q.id} q={doigt} revele={q.etat === 'revele'} envoye={q.envoye} envoyer={envoyer} onMasquer={cacher}/>;
  }
  return <Dessin key={q.id} q={q} jeton={jeton} apresEnvoi={() => setTic(t => t + 1)} onMasquer={cacher}/>;
}
