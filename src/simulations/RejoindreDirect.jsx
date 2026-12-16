import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { Calculatrice } from "../Calculatrice";
import { Panneau, STYLE_ANIM_DIRECT } from "./BandeauDirect";
import { ClassementDirect } from "./ClassementDirect";
import { rejoindreAvecCode, questionCouranteInvite, repondreInvite, codeLisible } from "./direct";
import { chapitreDe, allerChapitre } from "../chapitres";
import { selectionExpress } from "./directExpress";
import { lireGardees, garderQuestion, ratees, indexerBanque, encoreQuestions } from "./directRejouer";
import { RejeuDirect } from "./RejeuDirect";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 352 — « REJOINDRE UNE SÉANCE » (paillasse-virtuelle.fr/direct), ouverte à tous, SANS compte (supabase/51).
//  L'élève tape le code affiché au tableau (ou scanne le QR code : le code est déjà rempli). Il reçoit un numéro
//  (« Élève 7 ») et un jeton secret gardé par ce navigateur, pour retrouver sa place s'il recharge la page.
//  Aucun nom, aucun pseudo n'est demandé. Pas d'étoiles ni de conseils : ils exigent un compte.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94';
const CLE = 'paillasse-direct-invite';
const lirePlace = () => { try { const v = JSON.parse(window.localStorage.getItem(CLE) || 'null'); return v && v.jeton ? v : null; } catch { return null; } };
const ecrirePlace = v => { try { if (v) window.localStorage.setItem(CLE, JSON.stringify(v)); else window.localStorage.removeItem(CLE); } catch { /* navigation privée : la place tient le temps de la page */ } };
const codeDeLAdresse = () => { try { return (new URLSearchParams(window.location.search).get('code') || '').replace(/\D/g, '').slice(0, 6); } catch { return ''; } };

const FOND = 'linear-gradient(165deg,#0b3a6e 0%,#0b1f3a 100%)';
const plein = { position: 'fixed', inset: 0, height: '100dvh', zIndex: 2500, background: FOND, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', overflowY: 'auto', padding: 'calc(24px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom))', boxSizing: 'border-box', textAlign: 'center' };

function Saisie({ codeInitial, message, onRejoint }) {
  const [code, setCode] = useState(codeInitial), [msg, setMsg] = useState(message || ''), [envoi, setEnvoi] = useState(false);
  const chiffres = code.replace(/\D/g, '');
  const valider = async e => {
    e.preventDefault();
    if (chiffres.length !== 6) { setMsg('Le code compte 6 chiffres.'); return; }
    setMsg(''); setEnvoi(true);
    try { const r = await rejoindreAvecCode(chiffres); onRejoint({ jeton: r.jeton, numero: r.numero, titre: r.titre, code: chiffres }); }
    catch (err) { setMsg(err?.message || 'Impossible de rejoindre la séance. Vérifie ta connexion.'); }
    setEnvoi(false);
  };
  return (
    <section data-rejoindre style={plein}>
      <form onSubmit={valider} style={{ margin: 'auto', width: '100%', maxWidth: 380, display: 'grid', gap: 16 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, justifySelf: 'center', background: 'rgba(255,255,255,.14)', borderRadius: 999, padding: '6px 14px', fontWeight: 800, fontSize: 13.5, letterSpacing: .6 }}>QUESTIONS EN DIRECT</div>
        <style>{'#code-seance{font-size:40px !important;min-height:0 !important}'}</style>
        <h1 style={{ fontSize: 28, margin: '4px 0 0', lineHeight: 1.2, color: '#fff' }}>Rejoindre la séance</h1>
        <label htmlFor="code-seance" style={{ fontSize: 17, opacity: .92 }}>Tape le code affiché au tableau</label>
        <input id="code-seance" value={code} onChange={e => setCode(e.target.value.replace(/[^\d ]/g, '').slice(0, 7))} inputMode="numeric" autoComplete="one-time-code" enterKeyHint="go" placeholder="123 456" aria-describedby="aide-code"
          style={{ width: '100%', boxSizing: 'border-box', textAlign: 'center', fontSize: 40, fontWeight: 900, letterSpacing: '0.12em', padding: '14px 10px', borderRadius: 18, border: '3px solid #93c5fd', color: '#0f172a', fontVariantNumeric: 'tabular-nums' }} />
        <button type="submit" disabled={envoi} style={{ minHeight: 58, borderRadius: 18, border: 'none', fontSize: 20, fontWeight: 800, cursor: 'pointer', background: chiffres.length === 6 ? '#fff' : 'rgba(255,255,255,.55)', color: '#0b3a6e' }}>{envoi ? 'Connexion…' : 'Rejoindre'}</button>
        {msg && <div role="alert" style={{ background: '#fee2e2', color: '#991b1b', fontWeight: 700, borderRadius: 14, padding: '10px 14px', textAlign: 'left' }}>{msg}</div>}
        <p id="aide-code" style={{ fontSize: 14, opacity: .8, margin: 0, lineHeight: 1.5 }}>Pas besoin de compte : tu apparais comme « Élève 1 », « Élève 2 »… Aucun nom n’est demandé, et tes réponses sont effacées après la séance.</p>
        <a href={import.meta.env.BASE_URL} style={{ color: 'rgba(255,255,255,.8)', fontSize: 14 }}>Aller sur le site de la Paillasse virtuelle</a>
      </form>
    </section>);
}

function Attente({ place, titre }) {
  return (
    <section data-direct-attente data-direct-immersif role="status" aria-live="polite" style={plein}>
      <style>{STYLE_ANIM_DIRECT}</style>
      <div style={{ margin: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.14)', borderRadius: 999, padding: '6px 14px', fontWeight: 800, fontSize: 13.5, letterSpacing: .6 }}>
          <span className="dir-pouls" style={{ width: 10, height: 10, borderRadius: 99, background: '#f87171', display: 'inline-block' }} />EN DIRECT
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, margin: '22px 0 8px', lineHeight: 1.25 }}>{titre}</div>
        <div style={{ fontSize: 18, opacity: .9 }}>La prochaine question arrive</div>
        <div aria-hidden="true" style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          {[0, 1, 2].map(k => <span key={k} className="dir-point" style={{ width: 12, height: 12, borderRadius: 99, background: '#fff', animationDelay: `${k * 0.2}s` }} />)}
        </div>
        <div data-numero style={{ marginTop: 26, background: 'rgba(255,255,255,.14)', borderRadius: 16, padding: '10px 18px', fontSize: 17 }}>Tu es <b style={{ fontSize: 22 }}>l’élève {place.numero}</b></div>
        <div style={{ fontSize: 15, opacity: .75, margin: '18px 0 0', maxWidth: 300 }}>Garde cette page ouverte et regarde le tableau.</div>
      </div>
    </section>);
}

// Une question de la banque → fiche prête pour RejeuDirect
const ficheDeBanque = (bq, versQuestion) => {
  const q = versQuestion(bq);
  return { id: `b-${bq.id}`, type: q.type, enonce: q.enonce, donnee: q.donnee, figure: q.figure, choix: q.choix ?? null, unite: q.unite ?? null, bonne: q.bonne ?? null, attendue: q.attendue ?? null, explication: q.explication, tol_rel: q.tol_rel };
};

function Fin({ fin, naviguer, onAutre }) {
  // Les questions de la séance gardées sur ce téléphone jusqu'au soir (rien n'est envoyé) : voir directRejouer.js
  const gardees = useMemo(() => lireGardees(), []);
  const [banque, setBanque] = useState(null), [jeu, setJeu] = useState(null), [reussies, setReussies] = useState(() => new Set()), [dejaVues, setDejaVues] = useState(() => new Set());
  // La banque (lourde) n'est chargée qu'ici, une fois la séance finie (jamais pendant la séance), et seulement si des questions sont gardées :
  // c'est elle qui dit si les questions viennent de la banque, donc si « Encore quelques questions » et « Les exercices du chapitre » ont un sens.
  useEffect(() => {
    if (!gardees?.questions?.length || navigator.connection?.saveData) return undefined;   // économiseur de données : on ne charge rien de plus
    let vivant = true;
    import('./directBanque').then(m => { if (vivant) setBanque(m); }).catch(() => {});
    return () => { vivant = false; };
  }, [gardees]);
  const index = useMemo(() => (banque ? indexerBanque(banque.BANQUE_DIRECT, banque.separerDonnee) : null), [banque]);
  const aRefaire = useMemo(() => (gardees ? ratees(gardees).filter(g => !reussies.has(g.id)) : []), [gardees, reussies]);
  const encore = useMemo(() => (banque && gardees ? encoreQuestions(banque.BANQUE_DIRECT, index, gardees.questions, { deja: dejaVues, selection: selectionExpress, separer: banque.separerDonnee, n: 0 }) : null), [banque, index, gardees, dejaVues]);
  const chap = encore?.chapitre ? chapitreDe(encore.chapitre) : null;
  const toutJuste = !!gardees?.questions?.length && ratees(gardees).length === 0 && fin.nb_justes === fin.nb_questions;

  const rejouerRatees = () => setJeu({ genre: 'ratees', etiquette: 'À REFAIRE', fiches: aRefaire.map(g => ({ ...g, tol_rel: index?.get(g.enonce)?.bq.tol_rel })) });
  const encoreUn = () => {
    const r = encoreQuestions(banque.BANQUE_DIRECT, index, gardees.questions, { deja: dejaVues, selection: selectionExpress, separer: banque.separerDonnee });
    if (r.questions.length) setJeu({ genre: 'encore', etiquette: 'ENCORE DES QUESTIONS', fiches: r.questions.map(bq => ficheDeBanque(bq, banque.versQuestion)), sources: r.questions });
  };
  const finJeu = res => {
    if (jeu?.genre === 'ratees') setReussies(s => new Set([...s, ...Object.entries(res).filter(([, ok]) => ok).map(([id]) => id)]));
    if (jeu?.genre === 'encore') setDejaVues(s => new Set([...s, ...jeu.sources.filter((_, k) => jeu.fiches[k].id in res).map(bq => banque.separerDonnee(bq.enonce).enonce)]));
    setJeu(null);
  };
  if (jeu) return <RejeuDirect fiches={jeu.fiches} etiquette={jeu.etiquette} onTerminer={finJeu} />;

  const suite = [];
  if (aRefaire.length) suite.push(<button key="r" type="button" data-rejouer-ratees onClick={rejouerRatees} style={{ ...styleBouton(true, ACCENT), width: '100%', minHeight: 52 }}>Rejouer mes questions ratées ({aRefaire.length})</button>);
  else if (toutJuste || (gardees?.questions?.length && ratees(gardees).length > 0)) suite.push(<div key="r" data-tout-juste style={{ background: '#dcfce7', color: '#14532d', borderRadius: 12, padding: '10px 14px', fontWeight: 800 }}>{toutJuste ? 'Tout juste, bravo !' : 'Tes questions ratées sont refaites, bravo !'}</div>);
  if (encore?.questions && encore.nbDisponibles > 0) suite.push(<button key="e" type="button" data-encore onClick={encoreUn} style={{ ...styleBouton(false, ACCENT), width: '100%', minHeight: 52 }}>Encore quelques questions</button>);
  if (chap && naviguer) suite.push(<button key="c" type="button" data-exercices-chapitre onClick={() => { ecrirePlace(null); allerChapitre(naviguer, chap.id); window.scrollTo?.({ top: 0 }); }} style={{ ...styleBouton(false, ACCENT), width: '100%', minHeight: 52 }}>Les exercices de ce chapitre</button>);

  return (
    <section data-direct-fin role="dialog" aria-label="Bilan de la séance" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: 'linear-gradient(180deg,#14532d 0,#15803d 190px,#f1f5f9 190px)', overflow: 'auto', padding: 'calc(18px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 12 }}>
        <b style={{ color: '#fff', fontSize: 15 }}>Séance terminée · {fin.titre}</b>
        <div style={{ color: '#fff', marginBottom: 14 }}>
          <div style={{ fontSize: 22, fontWeight: 800 }}><Pic n="party"/> Merci, élève {fin.numero} !</div>
          <div style={{ fontSize: 15.5, opacity: .95 }}>Tu as répondu à {fin.nb_repondues} question{fin.nb_repondues > 1 ? 's' : ''} sur {fin.nb_questions} et réussi {fin.nb_justes}.</div>
        </div>
        <div style={{ background: '#fff', borderRadius: 16, padding: '12px 14px' }}>
          {fin.classement?.length ? <ClassementDirect lignes={fin.classement} /> : <span style={{ color: '#475569' }}>Pas de classement pour cette séance.</span>}
        </div>
        {suite.length > 0 && (
          <div data-direct-suite style={{ background: '#fff', borderRadius: 16, padding: '12px 14px', display: 'grid', gap: 10 }}>
            <b style={{ fontSize: 16, color: '#0f172a' }}>Continue sur ton téléphone</b>
            {suite}
            <span style={{ color: '#475569', fontSize: 13 }}>Rien n’est envoyé à personne : tes questions restent sur ce téléphone jusqu’au soir.</span>
          </div>)}
        <p style={{ margin: 0, color: '#334155', fontSize: 14.5, lineHeight: 1.5 }}>Sans compte, tes réponses ne sont pas gardées : elles sont effacées une heure après la séance. Avec un compte donné par ton professeur, tu gagnerais des étoiles et des conseils pour retravailler.</p>
        <div><button type="button" onClick={onAutre} style={styleBouton(!suite.length, ACCENT)}>Rejoindre une autre séance</button></div>
      </div>
    </section>);
}

// L'écran est posé sur toute la page (au-dessus de l'en-tête du site), comme l'écran des élèves connectés.
export function SimulationRejoindreDirect({ naviguer }) {
  return createPortal(<Rejoindre naviguer={naviguer} />, document.body);
}

function Rejoindre({ naviguer }) {
  const [place, setPlace] = useState(() => { const p = lirePlace(), c = codeDeLAdresse(); return p && (!c || c === p.code) ? p : null; });
  const [data, setData] = useState(null), [ferme, setFerme] = useState(null), [message, setMessage] = useState('');
  const rafraichir = useRef(() => {}), gardeeCeTour = useRef(new Set());

  useEffect(() => {
    if (!place) return undefined;
    let vivant = true, timer = null, enCours = false;
    const tour = async () => {
      if (!vivant || enCours) return;
      enCours = true; clearTimeout(timer);
      let delai = 2500;
      if (!document.hidden) {
        try {
          const d = await questionCouranteInvite(place.jeton);
          if (!vivant) return;
          if (d?.inconnu) { ecrirePlace(null); setPlace(null); setData(null); setMessage('La séance est terminée ou ta place a expiré : retape le code affiché au tableau.'); enCours = false; return; }
          setData(d); if (d?.fin) delai = 30000;
          // une question reçue corrigée est gardée sur ce téléphone jusqu'au soir (pour la rejouer), une seule fois par question (directRejouer.js)
          const qc = d?.question;
          if (qc?.etat === 'corrigee' && !gardeeCeTour.current.has(qc.id)) { gardeeCeTour.current.add(qc.id); garderQuestion(qc, `${place.code}-${place.numero}`); }
        } catch { delai = 5000; }
      }
      enCours = false;
      if (vivant) timer = setTimeout(tour, delai);
    };
    rafraichir.current = tour;
    tour();
    const visible = () => { if (!document.hidden) tour(); };
    document.addEventListener('visibilitychange', visible);
    return () => { vivant = false; clearTimeout(timer); document.removeEventListener('visibilitychange', visible); };
  }, [place]);

  const rejoint = p => { ecrirePlace(p); setMessage(''); setData(null); setPlace(p); };
  const autre = () => { ecrirePlace(null); setPlace(null); setData(null); setMessage(''); };

  if (!place) return <Saisie codeInitial={codeLisible(codeDeLAdresse())} message={message} onRejoint={rejoint} />;
  if (data?.fin) return <Fin fin={data} naviguer={naviguer} onAutre={autre} />;
  const q = data?.question;
  const attente = !q || (q.etat === 'corrigee' && ferme === q.id);
  // Calculatrice au-dessus de l'écran plein écran pendant une question (elle reste montée : même historique d'une question à l'autre)
  return <>
    {attente ? <Attente place={place} titre={data?.titre || place.titre} /> : <Panneau key={q.id} q={q} rafraichir={() => rafraichir.current()} onFermer={() => setFerme(q.id)} repondreFn={(id, rep) => repondreInvite(place.jeton, id, rep)} />}
    <Calculatrice activeId={attente ? 0 : 1} placement="haut" />
  </>;
}
