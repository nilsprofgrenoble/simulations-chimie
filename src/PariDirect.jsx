import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { Pic } from './Pictos';
import { rest, rpcPublic } from './serveur';
import { PariDessine } from './PariDessine';
import { traceValide } from './pariModele';
import ParisClasse from './ParisClasse';
import { DoigtClasse, DoigtEleve, SchemaDoigt } from './DoigtDirect';
import { CodeContenu } from './simulations/CodeDirect';
import { useDimensions } from './useDimensions';
import { corrigeDoigt, corrigeSim } from './corrigeModele';
import CatalogueInteractif from './CatalogueInteractif';
import { ACTIVITES, TYPES } from './interactifListe';
import { lireSeanceInteractive, ecrireSeanceInteractive, noterLancee } from './seanceInteractive';
import { doigtDe } from './doigtListe';
import { activiteDe } from './directModele';
import { SimClasse, SimEleve } from './DirectSim';
import { verdict, garderInter, pointDe } from './verdictEleve';
import { Verdict } from './Verdict';
import { ENONCES, pariDe } from './pariListe';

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
    pariDe(cle)?.charger().then(p => { if (vivant) setCharge({ cle, pari: { ...p, retours: p.retoursDirect || p.retours } }); }).catch(() => {});
    return () => { vivant = false; };
  }, [cle]);
  return charge.cle === cle ? charge.pari : null;
}

// ---------- professeur ----------
// Juge les courbes pas encore jugées : un point si TOUS les traits sont réussis (supabase/90). Le verdict est posé par l'appareil du
// professeur, avec les mêmes critères que dans la simulation.
async function juger(id, cle) {
  const p = await pariDe(cle).charger(), retours = p.retoursDirect || p.retours;
  const courbes = await post('direct_pari_a_juger', { p_pari: id });
  if (!courbes?.length) return;
  const justes = [], faux = [];
  for (const t of courbes) (traceValide(t) && retours(t).every(r => r.ok) ? justes : faux).push(t);
  await post('direct_pari_juger', { p_pari: id, p_justes: justes, p_faux: faux });
}
function Juge({ id, cle, onEchec }) {
  useEffect(() => {
    let vivant = true, timer = null;
    const tour = async () => {
      try { await juger(id, cle); } catch { if (vivant) onEchec(); }
      if (vivant) timer = setTimeout(tour, RYTHME);
    };
    tour();
    return () => { vivant = false; clearTimeout(timer); };
  }, [id, cle, onEchec]);
  return null;
}

function Ecran({ seanceId, id, cle, onFermer, suite, classeNom, classeId, avecCartes }) {
  const pari = useChargement(cle), doigt = doigtDe(cle), sim = activiteDe(cle);
  const lire = useCallback(async () => {
    const r = await post('direct_pari_traces', { p_seance: seanceId });
    return r && r.id === id ? { eleves: null, recus: r.recus, traces: r.traces, etat: r.etat } : { eleves: null, recus: 0, traces: [], etat: 'clos' };
  }, [seanceId, id]);
  const reveler = useCallback(v => post('direct_pari_changer', { p_pari: id, p_etat: v ? 'revele' : 'ouvert' }), [id]);
  const lirePhrases = useCallback(async () => {   // supabase/92
    const r = await post('direct_phrases_lire', { p_seance: seanceId });
    return r && r.id === id ? r : { recues: 0, phrases: [] };
  }, [seanceId, id]);
  if (sim) return <SimClasse a={sim} lirePhrases={sim.type === 'selon' ? lirePhrases : undefined} {...(sim.type === 'bilan' ? { classeNom, classeId } : {})} {...(avecCartes && ['bilan', 'selon'].includes(sim.type) ? { avecCartes } : {})} memo={id} seance={seanceId} lire={lire} reveler={reveler} onFermer={onFermer} suite={suite}/>;
  if (doigt) return <DoigtClasse q={doigt} lire={lire} reveler={reveler} onFermer={onFermer} suite={suite}/>;
  if (!pari) return null;
  const { xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY, reference, retours, nomReference } = pari;
  return <ParisClasse cle={cle} axes={{ xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY }} reference={reference} retours={retours} nomReference={nomReference}
    direct={{ lire, reveler, enonce: ENONCES[cle] }} onFermer={onFermer} suite={suite}/>;
}

// Une activité d'une séance terminée (supabase/93) : le même écran qu'en classe, avec les réponses gardées sans nom, tout de suite montrées.
export function RevoirActivite({ cle, recus, traces, classeNom, classeId, seanceId, onFermer }) {
  const pari = useChargement(cle), doigt = doigtDe(cle), sim = activiteDe(cle);
  const lire = useCallback(async () => ({ eleves: null, recus, traces: traces || [], etat: 'revele' }), [recus, traces]);
  const rien = useCallback(async () => {}, []);
  if (sim) return <SimClasse a={sim} passe {...(sim.type === 'bilan' ? { classeNom, classeId, seance: seanceId } : {})} lire={lire} reveler={rien} onFermer={onFermer}/>;
  if (doigt) return <DoigtClasse passe q={doigt} lire={lire} reveler={rien} onFermer={onFermer}/>;
  if (!pari) return null;
  const { xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY, reference, retours, nomReference } = pari;
  return <ParisClasse cle={cle} axes={{ xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY }} reference={reference} retours={retours} nomReference={nomReference}
    direct={{ lire, reveler: rien, enonce: ENONCES[cle] }} onFermer={onFermer}/>;
}

// Envoie au serveur les zones justes de l'activité lancée, pour qu'elle compte au classement (supabase/89). Le serveur ne les montre
// jamais aux élèves et ne les enregistre qu'une fois. Pour un schéma, il faut d'abord ses dimensions : on le dessine hors de l'écran.
function Corrige({ id, cle, onEchec }) {
  const doigt = doigtDe(cle), sim = activiteDe(cle), [dim, boite] = useDimensions();
  const W = dim?.[0], H = dim?.[1];
  useEffect(() => {
    const corrige = sim ? corrigeSim(sim) : doigt && W ? corrigeDoigt(doigt, W, H) : null;
    if (corrige) post('direct_pari_corriger', { p_pari: id, p_corrige: corrige }).catch(onEchec);
  }, [id, sim, doigt, W, H, onEchec]);
  return doigt ? <div ref={boite} aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', visibility: 'hidden' }}><SchemaDoigt q={doigt}/></div> : null;
}

// code, nb : séance avec code (montré en grand avant la première question) ; seul : aucune question classique dans la séance
// depart(ouvrir) : la carte « passez au tableau » ; onClassement : terminer la séance ; onReste : nombre de questions choisies pas encore lancées
export function PariDirectProf({ seanceId, lanceurRef, seul, code, nb, depart, onClassement, onReste, classeNom, classeId }) {
  const [diapo, setDiapo] = useState(false);
  const [enCours, setEnCours] = useState(null), [ouvert, setOuvert] = useState(false), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  // les questions choisies sur la page « Questions interactives », à lancer une par une
  const [liste, setListe] = useState(lireSeanceInteractive);
  const choisies = liste.cles.map(c => ACTIVITES.find(a => a.cle === c)).filter(Boolean);
  const suivante = choisies.find(a => !liste.faites.includes(a.cle));
  const noterFaite = cle => setListe(l => {
    if (!l.cles.includes(cle) || l.faites.includes(cle)) return l;
    const n = { ...l, faites: [...l.faites, cle] }; ecrireSeanceInteractive(n); return n;
  });
  // un pari déjà lancé (page rechargée) : on le retrouve
  useEffect(() => {
    let vivant = true;
    post('direct_pari_traces', { p_seance: seanceId }).then(r => { if (vivant && r) setEnCours({ id: r.id, cle: r.cle }); }).catch(() => {});
    return () => { vivant = false; };
  }, [seanceId]);
  const sansClassement = useCallback(() => setMsg('Cette question ne comptera pas au classement (le serveur n’a pas reçu le corrigé).'), []);
  const reste = choisies.filter(a => !liste.faites.includes(a.cle)).length;
  useEffect(() => { onReste?.(reste); }, [reste, onReste]);
  const lancer = async (cle = suivante?.cle) => {   // sans clé : la suivante de la liste
    if (!cle) return;
    setMsg(''); setOccupe(true);
    const avant = enCours;
    try { const id = await post('direct_pari_lancer', { p_seance: seanceId, p_cle: cle }); setEnCours({ id, cle }); setOuvert(true); noterFaite(cle); noterLancee(seanceId, cle); if (avant && pariDe(avant.cle)) juger(avant.id, avant.cle).catch(() => {}); }
    catch (e) { setMsg(e?.message || 'Activité non lancée, réessayez.'); }
    setOccupe(false);
  };
  // La banque de questions (plus bas dans la page) peut lancer une activité : elle appelle lanceurRef.current(cle)
  useEffect(() => { if (lanceurRef) lanceurRef.current = lancer; });
  const terminer = async () => {
    setOuvert(false);
    try {
      await post('direct_pari_changer', { p_pari: enCours.id, p_etat: 'clos' });
      if (pariDe(enCours.cle)) await juger(enCours.id, enCours.cle).catch(sansClassement);
      setEnCours(null);
    }
    catch (e) { setMsg(e?.message || 'L’activité n’a pas pu être terminée, réessayez.'); }
  };
  const courant = enCours && (activiteDe(enCours.cle) || doigtDe(enCours.cle) || pariDe(enCours.cle)), fermer = useCallback(() => setOuvert(false), []);
  const rang = enCours ? choisies.findIndex(a => a.cle === enCours.cle) + 1 : 0;
  const suite = { rang, total: rang ? choisies.length : 0, onSuivante: suivante ? () => lancer(suivante.cle) : null,
    onClassement: onClassement ? async () => { await terminer(); onClassement(); } : null };
  const commencer = () => { if (code) setDiapo(true); else lancer(); };
  const pasCommence = seul && !enCours && choisies.length > 0 && !liste.faites.length;
  return (<>
    {pasCommence && depart?.(commencer)}
    {diapo && createPortal(
      <div data-diapo-code role="dialog" aria-modal="true" aria-label="Code de la séance" style={{ position: 'fixed', inset: 0, zIndex: 100002, background: '#fff', color: KIT.txt, overflowY: 'auto', padding: 20, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 }}>
        <CodeContenu code={code} nb={nb}/>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" data-ouvrir-premiere onClick={() => { setDiapo(false); lancer(); }} disabled={occupe} style={{ ...styleBouton(true, '#15803d'), minHeight: 50, fontSize: 18 }}>Ouvrir la question 1</button>
          <button type="button" onClick={() => setDiapo(false)} style={{ ...styleBouton(false), minHeight: 50 }}>Fermer</button>
        </div>
      </div>, document.body)}
    <div data-pari-direct-prof style={{ border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '10px 12px', margin: '8px 0', display: 'grid', gap: 8 }}>
      <b style={{ fontSize: 15.5, color: KIT.txt }}><Pic n="pencil"/> Questions interactives</b>
      {enCours && (pariDe(enCours.cle) ? <Juge key={enCours.id} id={enCours.id} cle={enCours.cle} onEchec={sansClassement}/>
        : <Corrige key={enCours.id} id={enCours.id} cle={enCours.cle} onEchec={sansClassement}/>)}
      {enCours && <>
        <span style={{ fontSize: 14, color: KIT.txt2 }}>En cours : {courant?.nom}. Les élèves la voient sur leur téléphone.</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setOuvert(true)} style={{ ...styleBouton(true, '#0b4f94'), minHeight: 44 }}>{pariDe(enCours.cle) ? 'Voir les courbes' : 'Voir les réponses'}</button>
          <button type="button" onClick={terminer} style={{ ...styleBouton(false), minHeight: 44 }}>Terminer</button>
        </div>
      </>}
      {choisies.length > 0 && <div data-liste-seance style={{ display: 'grid', gap: 6 }}>
        <span style={{ fontWeight: 800, fontSize: 14.5, color: KIT.txt }}>Vos questions choisies ({choisies.filter(a => liste.faites.includes(a.cle)).length} sur {choisies.length} lancées)</span>
        {suivante && !pasCommence && <button type="button" data-lancer-suivante onClick={() => lancer(suivante.cle)} disabled={occupe} style={{ ...styleBouton(true, '#15803d'), minHeight: 48 }}>Lancer la question suivante</button>}
        <ol style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 6 }}>
          {choisies.map(a => <li key={a.cle}>
            <span style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.4 }}><b>{a.nom.replace(/^\d\.\s*/, '')}</b><br/><span style={{ color: KIT.txt2 }}>{TYPES[a.type]}{liste.faites.includes(a.cle) ? ' · lancée' : ''}</span></span>
              <button type="button" onClick={() => lancer(a.cle)} disabled={occupe} style={{ ...stylePetitBouton(false), minHeight: 44, flex: 'none' }}>{liste.faites.includes(a.cle) ? 'Relancer' : 'Lancer'}</button>
            </span>
          </li>)}
        </ol>
      </div>}
      <details data-choisir-interactif>
        <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#0b4f94', fontSize: 15, minHeight: 44, display: 'flex', alignItems: 'center' }}>{enCours ? 'Lancer une autre question' : 'Choisir et lancer (montrer du doigt, dessiner une courbe…)'}</summary>
        <CatalogueInteractif onLancer={lancer} occupe={occupe}/>
      </details>
      {msg && <div role="alert" style={{ fontSize: 14, color: '#b91c1c' }}>{msg}</div>}
      {ouvert && enCours && <Ecran key={enCours.id} seanceId={seanceId} id={enCours.id} cle={enCours.cle} onFermer={fermer} suite={suite} classeNom={classeNom} classeId={classeId} avecCartes={!!code}/>}
    </div></>);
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
  // séance avec code : la question est notée sur le téléphone, pour le bilan de fin (avec compte : la clé est celle de la question)
  const seance = jeton ? jeton.slice(0, 8) : 'compte';
  useEffect(() => { if (q?.id && (activiteDe(q.cle) || doigtDe(q.cle) || pariDe(q.cle))) garderInter(seance, { id: q.id, activite: q.cle }); }, [seance, q?.id, q?.cle]);
  const doigt = q && doigtDe(q.cle), sim = q && activiteDe(q.cle), cacher = () => setMasque(`${q.id}|${q.etat}`);
  if (!q || !(sim || doigt || pariDe(q.cle)) || masque === `${q.id}|${q.etat}`) return null;
  if (doigt || sim) {
    const envoyer = async (p, px) => {
      const corps = { p_pari: q.id, p_trace: p, p_jeton: jeton || null };
      await (jeton ? rpcPublic('direct_pari_repondre', corps) : post('direct_pari_repondre', corps));
      garderInter(seance, { id: q.id, activite: q.cle, point: p, px });
      setTic(t => t + 1);
    };
    const ecrire = texte => {   // supabase/92 : la phrase de « Selon vous »
      const corps = { p_pari: q.id, p_texte: texte, p_jeton: jeton || null };
      return jeton ? rpcPublic('direct_phrase_ecrire', corps) : post('direct_phrase_ecrire', corps);
    };
    if (sim) return createPortal(
      <section data-sim-eleve role="dialog" aria-modal="true" aria-label="Question interactive" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left', padding: '12px 12px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <b style={{ fontSize: 15, color: '#b91c1c' }}>● {TYPES[sim.type]}</b>
            <button type="button" onClick={cacher} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Revenir au site</button>
          </div>
          {q.etat === 'revele' && sim.moment !== 'avant' && <Verdict v={verdict(sim, pointDe(seance, q.id))}/>}
          <SimEleve key={q.id} a={sim} revele={q.etat === 'revele'} envoye={q.envoye} envoyer={envoyer} ecrire={ecrire}/>
        </div>
      </section>, document.body);
    return <DoigtEleve key={q.id} q={doigt} revele={q.etat === 'revele'} envoye={q.envoye} envoyer={envoyer} onMasquer={cacher}/>;
  }
  return <Dessin key={q.id} q={q} jeton={jeton} apresEnvoi={() => setTic(t => t + 1)} onMasquer={cacher}/>;
}
