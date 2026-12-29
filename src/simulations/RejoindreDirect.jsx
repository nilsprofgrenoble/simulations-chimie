import { useState, useEffect, useRef, useMemo, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { Calculatrice } from "../Calculatrice";
import { PariDirectEleve } from "../PariDirectCharge";
import { Panneau, STYLE_ANIM_DIRECT } from "./BandeauDirect";
import { ClassementDirect } from "./ClassementDirect";
import { rejoindreAvecCode, questionCouranteInvite, repondreInvite, codeLisible } from "./direct";
import { chapitreDe, ouvrirChapitre } from "../chapitres";
import { memoriserQuestion, lireMemo, changerDeSeance, nettoyerMemoDirect, questionsRatees } from "./memoDirect";
import { apparier, chapitreDominant, choisirEncore, indexBanque, questionRejeuMemo, questionRejeuBanque } from "./rejeuDirect";
import { RejeuDirect } from "./RejeuDirect";
import { bilanProgres } from "./progresDirect";
import { BilanInteractif } from "./BilanInteractif";
import { lireInter } from "../verdictEleve";
const CristalFin = lazy(() => import('../Cristal').then(m => ({ default: m.CristalFin })));

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 352 — « REJOINDRE UNE SÉANCE » (paillasse-virtuelle.fr/direct), ouverte à tous, SANS compte (supabase/51).
//  L'élève tape le code affiché au tableau (ou scanne le QR code : le code est déjà rempli). Il reçoit un numéro
//  (« Élève 7 ») et un jeton secret gardé par ce navigateur, pour retrouver sa place s'il recharge la page.
//  Aucun nom, aucun pseudo n'est demandé. Pas d'étoiles ni de conseils : ils exigent un compte.
//  Fin de séance (P1, 16 déc. 2026) : l'élève peut continuer seul, sur son téléphone et sans rien envoyer : refaire ses questions
//  ratées, encore quelques questions des mêmes points du programme, ou les exercices du chapitre. Les questions corrigées sont gardées
//  sur le téléphone jusqu'au soir (memoDirect.js) ; la banque de questions n'est chargée qu'au clic (rejeuDirect.js, RejeuDirect.jsx).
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

// Les questions à choix en une phrase ; sans « réussi 0 », et en disant que rien n'est noté quand aucune n'est juste.
const phraseQcm = f => `Questions à choix : tu as répondu à ${f.nb_repondues} sur ${f.nb_questions}${f.nb_justes > 0 ? `, dont ${f.nb_justes} juste${f.nb_justes > 1 ? 's' : ''}.` : '. Aucune juste cette fois : ce n’est pas noté.'}`;
const grosBouton = (plein, couleur) => ({ ...styleBouton(plein, couleur), minHeight: 52, fontSize: 16, width: '100%', borderRadius: 16 });

function Fin({ fin, cle, jeton, onAutre }) {
  // Questions corrigées gardées sur ce téléphone pendant la séance (absentes en navigation privée : alors ni « ratées » ni « encore »)
  const memo = useMemo(() => { const m = lireMemo(); return m && m.cle === cle ? m : null; }, [cle]);
  const ratees = useMemo(() => questionsRatees(memo), [memo]);
  const inter = useMemo(() => lireInter(cle), [cle]);
  const toutJuste = fin.nb_questions > 0 && fin.nb_justes === fin.nb_questions;
  const [ecran, setEcran] = useState(null), [occupe, setOccupe] = useState(false), [note, setNote] = useState('');
  const [phrase, setPhrase] = useState(null);   // « 4 sur 5. La dernière fois sur ce chapitre : 2 sur 5. » : seulement si c'est mieux ou égal (progresDirect.js)
  const [resolu, setResolu] = useState(null), [epuise, setEpuise] = useState(false), [offertes, setOffertes] = useState(() => new Set());
  const banque = useRef(null);

  // Retrouve les questions de la séance dans la banque (par leur énoncé) : leur chapitre et leurs points du programme. Questions écrites à la main : pas dans la banque.
  // Le morceau de code « directBanque » (~1 Mo) est de toute façon déjà téléchargé à l'ouverture de /direct/ (il partage son fichier avec le code de correction
  // de BandeauDirect) ; l'import dynamique ne coûte donc rien de plus. S'il devenait un fichier à part, il ne serait chargé qu'ici, à la fin de la séance.
  const charger = () => {
    if (!banque.current) {
      banque.current = import('./directBanque').then(B => {
        const appariees = apparier(memo.questions, indexBanque(B.BANQUE_DIRECT, B.separerDonnee), B.BANQUE_DIRECT, memo.titre);
        const chapitre = chapitreDominant(appariees, id => !!chapitreDe(id));
        setResolu({ horsBanque: appariees.length === 0, chapitre });
        if (chapitre) setPhrase(bilanProgres({ chapitre, cle, justes: fin.nb_justes, total: fin.nb_questions }));
        return { B, appariees, chapitre };
      }).catch(e => { banque.current = null; throw e; });
    }
    return banque.current;
  };
  useEffect(() => { if (memo && memo.questions.length) charger().catch(() => {}); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const lancer = async travail => {
    setNote(''); setOccupe(true);
    try { await travail(); }
    catch { setNote('Impossible de charger les questions. Vérifie ta connexion et réessaie.'); }
    setOccupe(false);
  };

  const rejouerRatees = () => lancer(async () => {
    let r = null;
    if (ratees.some(q => q.type === 'num')) { try { r = await charger(); } catch { r = null; } }   // tolérance exacte des calculs ; à défaut 2 %
    const bqDe = new Map((r?.appariees || []).map(a => [a.mq.id, a.bq]));
    setEcran({ n: Date.now(), genre: 'ratees', questions: ratees.map(mq => questionRejeuMemo(mq, bqDe.get(mq.id))) });
  });
  const encore = () => lancer(async () => {
    const r = await charger();
    const res = choisirEncore(r.B.BANQUE_DIRECT, r.appariees, { offertes });
    if (!res.questions.length) { setEpuise(true); setNote('Tu as fait le tour des questions de ces points du programme.'); return; }
    setOffertes(o => new Set([...o, ...res.questions.map(q => `${q.chapitre}/${q.id}`)]));
    setEcran({ n: Date.now(), genre: 'encore', questions: res.questions.map(bq => questionRejeuBanque(bq, r.B.versQuestion)) });
  });
  const exercices = () => lancer(async () => {
    const r = await charger();
    if (r.chapitre) ouvrirChapitre(r.chapitre);
  });

  if (ecran) return <RejeuDirect key={ecran.n} questions={ecran.questions} etiquette={ecran.genre === 'ratees' ? 'À REFAIRE' : 'ENCORE'} onTerminer={() => setEcran(null)} />;

  // Boutons 2 et 3 : seulement si les questions de la séance viennent de la banque (sinon on ne saurait pas quoi proposer) et s'il reste des questions / un chapitre
  const peutContinuer = !!memo && memo.questions.length > 0;
  const bancaire = !!resolu && !resolu.horsBanque;
  const montrerEncore = bancaire && !epuise;
  const montrerChapitre = bancaire && !!resolu.chapitre;
  return (
    <section data-direct-fin role="dialog" aria-label="Bilan de la séance" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: 'linear-gradient(180deg,#14532d 0,#15803d 190px,#f1f5f9 190px)', overflow: 'auto', padding: 'calc(18px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 12 }}>
        <b style={{ color: '#fff', fontSize: 15 }}>Séance terminée · {fin.titre}</b>
        <div style={{ color: '#fff', marginBottom: 14 }}>
          <div style={{ fontSize: 22, fontWeight: 800 }}><Pic n="party"/> Merci, élève {fin.numero} !</div>
          {fin.nb_questions > 0 && <div data-fin-qcm style={{ fontSize: 15.5, opacity: .95 }}>{phraseQcm(fin)}</div>}
          {!fin.nb_questions && inter.length > 0 && <div style={{ fontSize: 15.5, opacity: .95 }}>Voici ce que tu as fait aujourd’hui.</div>}
          {phrase && <div data-progres style={{ fontSize: 15.5, fontWeight: 800, marginTop: 4 }}>{phrase}</div>}
        </div>
        {inter.length > 0 && <BilanInteractif liste={inter}/>}
        <Suspense fallback={null}><CristalFin jeton={jeton} eleve /></Suspense>
        {(fin.classement?.length > 0 || !inter.length) && <div style={{ background: '#fff', borderRadius: 16, padding: '12px 14px' }}>
          {fin.classement?.length ? <ClassementDirect lignes={fin.classement} /> : <span style={{ color: '#475569' }}>Pas de classement pour cette séance.</span>}
        </div>}
        <p style={{ margin: 0, color: '#334155', fontSize: 14.5, lineHeight: 1.5 }}>Sans compte, rien n’est gardé à ton nom : tes réponses sont effacées une heure après la séance (pour les activités, ton professeur garde seulement celles de la classe, mélangées et sans nom). Avec un compte donné par ton professeur, tu gagnerais des étoiles et des conseils pour retravailler.</p>
        <div data-fin-suite style={{ display: 'grid', gap: 10, marginTop: 4 }}>
          {ratees.length > 0 && <button type="button" data-rejouer-ratees disabled={occupe} onClick={rejouerRatees} style={grosBouton(true, ACCENT)}>Rejouer mes questions ratées ({ratees.length})</button>}
          {toutJuste && <div data-tout-juste style={{ background: '#dcfce7', color: '#14532d', fontWeight: 800, borderRadius: 16, padding: '13px 16px', textAlign: 'center', fontSize: 16 }}><Pic n="party"/> Tout juste, bravo !</div>}
          {montrerEncore && <button type="button" data-encore-questions disabled={occupe} onClick={encore} style={grosBouton(true, '#15803d')}>{occupe ? 'Chargement…' : 'Encore quelques questions'}</button>}
          {montrerChapitre && <button type="button" data-exercices-chapitre disabled={occupe} onClick={exercices} style={grosBouton(false, ACCENT)}>Les exercices de ce chapitre</button>}
          {note && <div role="status" style={{ color: '#475569', fontSize: 14, textAlign: 'center' }}>{note}</div>}
          {peutContinuer && <div style={{ color: '#64748b', fontSize: 13, textAlign: 'center', lineHeight: 1.45 }}>Tes questions restent sur ton téléphone jusqu’à ce soir pour que tu puisses les refaire. Elles ne sont envoyées à personne.</div>}
          <button type="button" onClick={onAutre} style={grosBouton(false, '#475569')}>Rejoindre une autre séance</button>
        </div>
      </div>
    </section>);
}

// L'écran est posé sur toute la page (au-dessus de l'en-tête du site), comme l'écran des élèves connectés.
export function SimulationRejoindreDirect() {
  return createPortal(<Rejoindre />, document.body);
}

function Rejoindre() {
  const [place, setPlace] = useState(() => { const p = lirePlace(), c = codeDeLAdresse(); return p && (!c || c === p.code) ? p : null; });
  const [data, setData] = useState(null), [ferme, setFerme] = useState(null), [message, setMessage] = useState('');
  const rafraichir = useRef(() => {});
  useEffect(() => { nettoyerMemoDirect(); }, []);       // une entrée périmée de la veille est effacée dès qu'on ouvre cette page

  useEffect(() => {
    if (!place) return undefined;
    let vivant = true, timer = null, enCours = false;
    const cle = place.jeton.slice(0, 8), gardees = new Set();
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
          // Question corrigée : gardée sur ce téléphone seulement (une fois par question) pour la refaire après la séance
          const qc = d?.question;
          if (qc?.etat === 'corrigee') { const sig = `${qc.id}|${JSON.stringify(qc.ma_reponse)}`; if (!gardees.has(sig)) { gardees.add(sig); memoriserQuestion({ cle, titre: d.titre, numero: d.numero }, qc); } }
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

  const rejoint = p => { ecrirePlace(p); changerDeSeance(p.jeton.slice(0, 8)); setMessage(''); setData(null); setPlace(p); };
  const autre = () => { ecrirePlace(null); setPlace(null); setData(null); setMessage(''); };

  if (!place) return <Saisie codeInitial={codeLisible(codeDeLAdresse())} message={message} onRejoint={rejoint} />;
  if (data?.fin) return <Fin fin={data} jeton={place.jeton} cle={place.jeton.slice(0, 8)} onAutre={autre} />;
  const q = data?.question;
  const attente = !q || (q.etat === 'corrigee' && ferme === q.id);
  // Calculatrice au-dessus de l'écran plein écran pendant une question (elle reste montée : même historique d'une question à l'autre)
  return <>
    <PariDirectEleve jeton={place.jeton} />
    {attente ? <Attente place={place} titre={data?.titre || place.titre} /> : <Panneau key={q.id} q={q} rafraichir={() => rafraichir.current()} onFermer={() => setFerme(q.id)} repondreFn={(id, rep) => repondreInvite(place.jeton, id, rep)} />}
    <Calculatrice activeId={attente ? 0 : 1} placement="haut" />
  </>;
}
