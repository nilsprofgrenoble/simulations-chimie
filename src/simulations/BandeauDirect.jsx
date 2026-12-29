import { useState, useEffect, useRef, useMemo, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { useSession, estEleve } from "../serveur";
import { styleBouton, Etoiles } from "../commun";
import { rest } from "../serveur";
import { BoutonConseil } from "./SeancesDirectEleve";
import { BilanInteractif } from './BilanInteractif';
import { lireInter, oublierInter } from '../verdictEleve';
import { TexteDirect, CorrectionDirect, DonneeDirect } from "./TexteDirect";
import { FigureDirect } from "./DirectFigures";
import { LETTRES, COULEURS_LETTRES, lireNombre, ecrireNombre, questionCourante, repondre, mesBilans, mesConseils, messageBilan, classementDe, signalerPresence } from "./direct";
import { ClassementDirectTitres } from "./ClassementDirectTitres";
import { PseudoRapide } from "./PseudoRapide";
import { Pic } from "../Pictos";
import { Calculatrice } from "../Calculatrice";
import { PariDirectEleve } from "../PariDirectCharge";
import { chapitreDe } from "../chapitres";
import { bilanProgres } from "./progresDirect";
import { erreurDe } from "../ideesQcm";
const CristalFin = lazy(() => import('../Cristal').then(m => ({ default: m.CristalFin })));

// ═══════════════════════════════════════════════════════════════════════════
//  « QUESTION EN DIRECT » côté élève (supabase/26-questions-direct.sql) : un panneau en bas de l'écran apparaît quand le
//  professeur ouvre une question dans la classe de l'élève. Il répond (QCM : grandes cartes ; numérique : un champ), peut
//  changer sa réponse tant que la question est ouverte, puis voit la correction quand le professeur l'affiche.
//  Le serveur n'envoie la bonne réponse qu'à la correction. Interrogation : toutes les 15 s sans séance, toutes les 2,5 s
//  pendant une séance, jamais quand l'onglet est caché. Aucun effet pour un visiteur, un professeur ou en dehors d'une séance.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', VERT = '#15803d', GRIS = '#475569';

// Couleurs des lettres (jamais vert ni rouge : ils sont réservés à la correction) et animations (désactivées si l'élève a demandé moins de mouvement).
const STYLE_ANIM = `
@keyframes dirPouls{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.7)}}
@keyframes dirMonte{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes dirPop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.18);opacity:1}100%{transform:scale(1)}}
@keyframes dirPoint{0%,80%,100%{opacity:.25}40%{opacity:1}}
[data-direct-immersif] .dir-monte{animation:dirMonte .35s ease-out both}
[data-direct-immersif] .dir-pop{animation:dirPop .5s ease-out both}
[data-direct-immersif] .dir-pouls{animation:dirPouls 1.4s ease-in-out infinite}
[data-direct-immersif] .dir-point{animation:dirPoint 1.2s ease-in-out infinite}
[data-direct-immersif] button:active:not(:disabled){transform:scale(.98)}
@media (prefers-reduced-motion: reduce){[data-direct-immersif] *{animation:none !important;transition:none !important}}`;

// Bloque le défilement de l'appli derrière l'écran de la séance (pas dans l'aperçu du professeur).
function useVerrou(actif) {
  useEffect(() => {
    if (!actif) return undefined;
    const b = document.body, avant = b.style.overflow;
    b.style.overflow = 'hidden';
    return () => { b.style.overflow = avant; };
  }, [actif]);
}

export const STYLE_ANIM_DIRECT = STYLE_ANIM;
const COUCHE = simule => simule
  ? { position: 'relative', flex: 1, minHeight: 0, width: '100%' }
  : { position: 'fixed', inset: 0, height: '100dvh', zIndex: 2500 };

// Écran d'attente entre deux questions : plein écran, avec une sortie discrète (si l'enseignant oublie de terminer la séance).
function Attente({ titre, onMasquer }) {
  useVerrou(true);
  return (
    <section data-direct-attente data-direct-immersif role="status" aria-live="polite"
      style={{ ...COUCHE(false), background: 'linear-gradient(165deg,#0b3a6e 0%,#0b1f3a 100%)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', overflowY: 'auto', padding: 'calc(24px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <style>{STYLE_ANIM}</style>
      <div style={{ margin: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.14)', borderRadius: 999, padding: '6px 14px', fontWeight: 800, fontSize: 13.5, letterSpacing: .6 }}>
        <span className="dir-pouls" style={{ width: 10, height: 10, borderRadius: 99, background: '#f87171', display: 'inline-block' }} />EN DIRECT
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, margin: '22px 0 8px', lineHeight: 1.25 }}>{titre}</div>
      <div style={{ fontSize: 18, opacity: .9 }}>La prochaine question arrive</div>
      <div aria-hidden="true" style={{ display: 'flex', gap: 10, marginTop: 22 }}>
        {[0, 1, 2].map(k => <span key={k} className="dir-point" style={{ width: 12, height: 12, borderRadius: 99, background: '#fff', animationDelay: `${k * 0.2}s` }} />)}
      </div>
      <div style={{ fontSize: 15, opacity: .75, margin: '22px 0 18px', maxWidth: 300 }}>Garde ton téléphone ouvert et regarde le tableau. Si c’était la dernière question, ton bilan s’affichera ici dès que ton prof terminera la séance.</div>
      <PseudoRapide />
      <button type="button" onClick={onMasquer} style={{ marginTop: 26, background: 'transparent', color: 'rgba(255,255,255,.85)', border: '1.5px solid rgba(255,255,255,.4)', borderRadius: 14, padding: '9px 16px', fontSize: 14, cursor: 'pointer' }}>Revenir au site (jusqu’à la prochaine question)</button>
      </div>
    </section>);
}

export function BandeauDirect({ naviguer }) {
  const sess = useSession();
  const eleve = estEleve(sess);
  const [data, setData] = useState(null), [ferme, setFerme] = useState(null), [fin, setFin] = useState(null), [masque, setMasque] = useState(false), [vu, setVu] = useState(null);
  const rafraichir = useRef(() => {});
  const questionsVues = useRef(new Map());   // questions corrigées vues pendant la séance (pour retrouver le chapitre à la fin) ; jamais envoyées

  useEffect(() => {
    if (!eleve) return undefined;
    let vivant = true, timer = null, enCours = false, arret = false, avait = false, dernierSigne = 0;
    const tour = async () => {
      if (!vivant || enCours || arret) return;
      enCours = true; clearTimeout(timer);
      let delai = 15000;
      if (!document.hidden) {
        try {
          const d = await questionCourante();
          if (vivant) {
            setData(d); delai = d?.seance ? 2500 : 15000;
            if (d?.seance) {
              if (!avait) questionsVues.current = new Map();
              if (d.question?.etat === 'corrigee') questionsVues.current.set(d.question.id, { id: d.question.id, type: d.question.type, enonce: d.question.enonce, choix: d.question.choix ?? null });
              avait = true;
              // « je suis là » toutes les 10 s : l'enseignant ne compte dans le total que les élèves réellement connectés (supabase/69 ; sans effet si le script n'est pas installé)
              if (Date.now() - dernierSigne > 10000) { dernierSigne = Date.now(); signalerPresence().catch(() => {}); }
            }
            else if (avait) {                                  // la séance vient d'être terminée : étoiles et conseils calculés par le serveur
              avait = false;
              setTimeout(async () => {
                try {
                  const [bs, cs] = await Promise.all([mesBilans(), mesConseils()]);
                  const b0 = bs[0];
                  if (vivant && b0 && Date.now() - new Date(b0.cree_le).getTime() < 10 * 60 * 1000) setFin({ bilan: b0, conseils: cs.filter(c => c.seance_id === b0.seance_id), vues: [...questionsVues.current.values()] });
                } catch { /* pas de bilan : sans importance */ }
              }, 1500);
            }
          }
        }
        catch (e) { if (e?.statut === 404) arret = true; delai = 60000; }          // fonction pas encore installée : on s'arrête
      }
      enCours = false;
      if (vivant && !arret) timer = setTimeout(tour, delai);
    };
    rafraichir.current = tour;
    tour();
    const visible = () => { if (!document.hidden) tour(); };
    document.addEventListener('visibilitychange', visible);
    return () => { vivant = false; clearTimeout(timer); document.removeEventListener('visibilitychange', visible); };
  }, [eleve]);

  const cleEcran = data?.question?.id ?? 'attente';
  if (vu !== cleEcran) { setVu(cleEcran); setMasque(false); }   // l'écran réapparaît à la question suivante (ou au retour à l'attente)
  if (fin && data?.seance) setFin(null);          // une nouvelle séance commence : le bilan précédent ne doit jamais bloquer l'écran
  if (!eleve) return null;
  // posés sur toute la page : dans la colonne du site, ces écrans passaient sous l'en-tête, qui cachait « Fermer » et « Revenir au site »
  if (fin) return createPortal(<FinSeance fin={fin} naviguer={naviguer} onFermer={() => { oublierInter(); setFin(null); }} />, document.body);
  if (!data?.seance) return null;
  const q = data.question;
  if (masque) return <PariDirectEleve />;    // un pari s’affiche même si l’écran d’attente a été fermé
  const attente = !q || (q.etat === 'corrigee' && ferme === q.id);
  // La calculatrice reste montée (même historique d'une question à l'autre) et passe au-dessus de l'écran plein écran ; visible seulement pendant une question
  // key : une nouvelle question repart d'un écran vide
  return <>
    <PariDirectEleve />
    {createPortal(<>
    {attente ? <Attente titre={data.titre} onMasquer={() => setMasque(true)} /> : <Panneau key={q.id} q={q} rafraichir={() => rafraichir.current()} onFermer={() => setFerme(q.id)} onMasquer={() => setMasque(true)} />}
    <Calculatrice activeId={attente ? 0 : 1} placement="haut" />
    </>, document.body)}
  </>;
}

// Écran de la question sur le téléphone de l'élève : plein écran, immersif (rien de l'appli derrière).
// `simule` (aperçu du professeur) : fonction appelée à la place de l'envoi au serveur ; l'écran remplit alors le cadre du téléphone simulé.
// `etiquette` / `libSortie` (facultatifs) : écran de rejeu après la séance (pas « EN DIRECT ») ; sans effet pour les autres usages.
export function Panneau({ q, rafraichir, onFermer, onMasquer, simule, repondreFn, etiquette, libSortie }) {
  const [saisie, setSaisie] = useState(''), [msg, setMsg] = useState(''), [envoi, setEnvoi] = useState(false);
  useVerrou(!simule);
  const envoyer = async rep => {
    if (simule) { simule(rep); return; }
    setMsg(''); setEnvoi(true);
    try { await (repondreFn || repondre)(q.id, rep); navigator.vibrate?.(25); await rafraichir(); }
    catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  const envoyerNombre = e => {
    e.preventDefault();
    const v = lireNombre(saisie);
    if (v === null) return setMsg('Format non reconnu. Écris un nombre comme 1,5 ou, pour une puissance de 10, comme 1,5×10^-3 : touche le bouton « ×10ⁿ » pour l’écrire facilement.');
    envoyer({ valeur: v });
  };
  const ma = q.ma_reponse, ouverte = q.etat === 'ouverte', corrigee = q.etat === 'corrigee';
  const unite = q.unite ? ` ${q.unite}` : '';
  const maTexte = !ma ? null : q.type === 'qcm' ? `${LETTRES[ma.choix]}` : `${ecrireNombre(ma.valeur)}${unite}`;
  const total = Math.max(1, q.nb_reponses || 0);
  const fond = corrigee
    ? (q.juste ? 'linear-gradient(165deg,#15803d 0%,#14532d 100%)' : q.juste === false ? 'linear-gradient(165deg,#b45309 0%,#78350f 100%)' : 'linear-gradient(165deg,#475569 0%,#1e293b 100%)')
    : ouverte ? 'linear-gradient(165deg,#0b3a6e 0%,#0b1f3a 100%)' : 'linear-gradient(165deg,#334155 0%,#0f172a 100%)';
  const carte = { background: '#fff', color: '#0f172a', borderRadius: 22, padding: '16px 18px', boxShadow: '0 6px 22px rgba(0,0,0,.25)' };

  return (
    <section data-direct-eleve data-direct-immersif role="region" aria-live="polite" aria-label="Question en direct"
      style={{ ...COUCHE(simule), background: fond, color: '#fff', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', transition: 'background .4s' }}>
      <style>{STYLE_ANIM}</style>

      {/* En-tête : EN DIRECT + état + sortie discrète */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: `calc(10px + ${simule ? '0px' : 'env(safe-area-inset-top)'}) 14px 6px`, flex: '0 0 auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.16)', borderRadius: 999, padding: '5px 12px', fontWeight: 800, fontSize: 12.5, letterSpacing: .6 }}>
          <span className={ouverte && !etiquette ? 'dir-pouls' : undefined} style={{ width: 9, height: 9, borderRadius: 99, background: etiquette ? '#cbd5e1' : ouverte ? '#f87171' : '#cbd5e1', display: 'inline-block' }} />
          {etiquette || (ouverte ? 'EN DIRECT' : q.etat === 'fermee' ? 'RÉPONSES CLOSES' : 'CORRECTION')}
        </div>
        {!simule && onMasquer && <button type="button" onClick={onMasquer} aria-label={libSortie || 'Revenir au site'} style={{ background: 'transparent', color: 'rgba(255,255,255,.7)', border: 'none', fontSize: 13, padding: '6px 8px', cursor: 'pointer' }}>{libSortie || 'Revenir au site'} ✕</button>}
      </header>

      {/* Contenu défilant */}
      <main style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '8px 14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {corrigee && (
          <div className="dir-monte" style={{ textAlign: 'center', padding: '4px 0 2px' }}>
            <div className="dir-pop" aria-hidden="true" style={{ fontSize: 54, lineHeight: 1 }}>{q.juste ? <><Pic n="party"/></> : q.juste === false ? <><Pic n="dumbbell"/></> : <><Pic n="eye"/></>}</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>{q.juste ? 'Bravo, c’est juste !' : q.juste === false ? 'Pas tout à fait' : 'Pas de réponse cette fois'}</div>
            {q.juste === false && <div style={{ opacity: .92, fontSize: 16, marginTop: 2 }}>Ce n’est pas grave : regarde la correction, c’est comme ça qu’on progresse.</div>}
          </div>)}

        <div className="dir-monte" style={carte}>
          <div style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.45 }}><TexteDirect t={q.enonce} /><DonneeDirect t={q.donnee} /></div>
          {q.figure && <FigureDirect cle={q.figure} largeurMax={340} style={{ margin: '12px auto 0' }} />}
        </div>

        {q.type === 'qcm' && (
          <div role={ouverte ? 'group' : undefined} aria-label="Propositions" style={{ display: 'grid', gap: 10 }}>
            {q.choix.map((c, i) => {
              const mien = !!ma && ma.choix === i;
              const bonne = corrigee && i === q.bonne;
              const ratee = corrigee && mien && i !== q.bonne;
              const pc = corrigee && q.repartition ? Math.round((100 * ((q.repartition[String(i)]) || 0)) / total) : null;
              const bord = bonne ? '#22c55e' : ratee ? '#f59e0b' : mien ? '#fff' : 'transparent';
              return (
                <button key={i} type="button" disabled={envoi || !ouverte} onClick={() => envoyer({ choix: i })} aria-pressed={mien}
                  className="dir-monte" style={{ position: 'relative', overflow: 'hidden', display: 'grid', gridTemplateColumns: '44px 1fr auto', alignItems: 'center', gap: 12, textAlign: 'left', minHeight: 68, padding: '10px 14px', font: 'inherit', fontSize: 17, borderRadius: 18, cursor: ouverte ? 'pointer' : 'default', border: `4px solid ${bord}`, background: '#fff', color: '#0f172a', boxShadow: mien && ouverte ? '0 0 0 4px rgba(255,255,255,.35), 0 6px 18px rgba(0,0,0,.3)' : '0 3px 12px rgba(0,0,0,.22)', opacity: corrigee && !bonne && !mien ? .72 : 1, animationDelay: `${0.05 * i}s` }}>
                  {pc !== null && <span aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pc}%`, background: bonne ? 'rgba(34,197,94,.22)' : 'rgba(100,116,139,.16)' }} />}
                  <span style={{ position: 'relative', width: 40, height: 40, borderRadius: 12, background: COULEURS_LETTRES[i % COULEURS_LETTRES.length], color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 21 }}>{LETTRES[i]}</span>
                  <span style={{ position: 'relative', lineHeight: 1.35 }}><TexteDirect t={c} />
                    {mien && ouverte && <b style={{ display: 'block', color: COULEURS_LETTRES[i % COULEURS_LETTRES.length], fontSize: 14, marginTop: 2 }}>✓ Ta réponse</b>}
                    {mien && corrigee && <b style={{ display: 'block', color: bonne ? '#15803d' : '#b45309', fontSize: 14, marginTop: 2 }}>{bonne ? '✓ Ta réponse, bien joué' : 'Ta réponse'}</b>}
                  </span>
                  <span style={{ position: 'relative', textAlign: 'right', fontWeight: 800, fontSize: 15, color: bonne ? '#15803d' : '#475569' }}>
                    {bonne ? <span aria-label="Bonne réponse">✓{pc !== null ? ` ${pc} %` : ''}</span> : pc !== null ? `${pc} %` : ''}
                  </span>
                </button>);
            })}
          </div>)}

        {q.type === 'num' && ouverte && (
          <form onSubmit={envoyerNombre} className="dir-monte" style={{ ...carte, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
            <label style={{ fontWeight: 800, color: '#0b4f94', fontSize: 15 }} htmlFor="dir-saisie">Ta réponse</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input id="dir-saisie" value={saisie} onChange={e => setSaisie(e.target.value)} inputMode="decimal" autoComplete="off" enterKeyHint="send" placeholder={ma ? ecrireNombre(ma.valeur) : '0,00'}
                style={{ flex: 1, minWidth: 0, width: '100%', padding: '14px 14px', fontSize: 26, fontWeight: 700, borderRadius: 14, border: '3px solid #94a3b8', boxSizing: 'border-box', color: '#0f172a' }} />
              {q.unite && <b style={{ fontSize: 20, color: '#0f172a' }}>{q.unite}</b>}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setSaisie(x => (/×10\^/.test(x) ? x : `${x.trim()}×10^`))} aria-label="Ajouter × 10 puissance" style={{ minHeight: 44, borderRadius: 12, border: '2px solid #0b4f94', background: '#eff6ff', color: '#0b4f94', fontWeight: 800, fontSize: 17, padding: '0 14px', cursor: 'pointer' }}>×10ⁿ</button>
              <button type="button" onClick={() => setSaisie(x => (x.includes('^') ? x.replace(/\^(-?)/, (_, m) => (m ? '^' : '^-')) : x.startsWith('-') ? x.slice(1) : `-${x}`))} aria-label="Changer le signe" style={{ minHeight: 44, borderRadius: 12, border: '2px solid #0b4f94', background: '#eff6ff', color: '#0b4f94', fontWeight: 800, fontSize: 17, padding: '0 14px', cursor: 'pointer' }}>+ / −</button>
            </div>
            <button type="submit" disabled={envoi || !saisie.trim()} style={{ minHeight: 56, borderRadius: 16, border: 'none', fontSize: 18, fontWeight: 800, cursor: 'pointer', background: saisie.trim() ? '#0b4f94' : '#cbd5e1', color: '#fff' }}>{ma ? 'Changer ma réponse' : 'Envoyer'}</button>
            <div style={{ color: '#475569', fontSize: 13.5 }}>Écris 1,5 ou, en puissance de 10, 1,5×10^-3 (touche « ×10ⁿ » puis écris l’exposant, avec « + / − » pour le signe).</div>
          </form>)}

        {q.type === 'num' && !ouverte && (
          <div className="dir-monte" style={{ ...carte, display: 'grid', gap: 8 }}>
            <div><span style={{ color: '#475569', fontWeight: 700 }}>Ta réponse :</span> <b style={{ fontSize: 20 }}>{ma ? maTexte : '—'}</b></div>
            {corrigee && <div><span style={{ color: '#475569', fontWeight: 700 }}>Réponse attendue :</span> <b style={{ fontSize: 22, color: '#15803d' }}>{ecrireNombre(q.attendue)}{unite}</b></div>}
          </div>)}

        {corrigee && ma && erreurDe(q, ma.choix) && (
          <div data-ta-reponse className="dir-monte" style={{ ...carte, fontSize: 16, borderLeft: '6px solid #f59e0b' }}>
            <b style={{ color: '#b45309', display: 'block', marginBottom: 4 }}>Ta réponse {LETTRES[ma.choix]}</b>
            {erreurDe(q, ma.choix).texte}
          </div>)}
        {corrigee && q.explication && (
          <div className="dir-monte" style={{ ...carte, fontSize: 16 }}>
            <b style={{ color: '#0b4f94', display: 'block', marginBottom: 4 }}>La correction</b>
            <CorrectionDirect t={q.explication} />
          </div>)}
        {msg && <div role="alert" style={{ background: '#fee2e2', color: '#991b1b', fontWeight: 700, borderRadius: 14, padding: '10px 14px' }}>{msg}</div>}
      </main>

      {/* Pied : état de la réponse ou bouton Continuer */}
      <footer style={{ flex: '0 0 auto', padding: `10px 14px calc(12px + ${simule ? '0px' : 'env(safe-area-inset-bottom)'})`, background: 'rgba(0,0,0,.28)', textAlign: 'center' }}>
        {ouverte && (ma
          ? <div style={{ fontWeight: 800, fontSize: 16 }}>✓ Réponse envoyée ({maTexte})<div style={{ fontWeight: 400, fontSize: 13.5, opacity: .85 }}>Tu peux encore la changer tant que la question est ouverte.</div></div>
          : <div style={{ fontSize: 16, fontWeight: 700 }}>{q.type === 'num' ? 'Écris ta valeur puis envoie-la.' : 'Touche ta réponse.'}</div>)}
        {q.etat === 'fermee' && <div style={{ fontSize: 16 }}><b>{ma ? `Réponse enregistrée (${maTexte}).` : 'Tu n’as pas répondu.'}</b><div style={{ fontSize: 13.5, opacity: .85 }}>Regarde le tableau : la correction arrive.</div></div>}
        {corrigee && <button type="button" onClick={onFermer} style={{ width: '100%', minHeight: 54, borderRadius: 16, border: 'none', background: '#fff', color: '#0f172a', fontSize: 18, fontWeight: 800, cursor: 'pointer' }}>Continuer</button>}
      </footer>
    </section>);
}

// ── Fin de séance : étoiles (règle bienveillante calculée par le serveur) et ce qu'il peut retravailler ──
function FinSeance({ fin, naviguer, onFermer }) {
  const { bilan, conseils } = fin;
  const [noms, setNoms] = useState({}), [reussis, setReussis] = useState(new Set()), [top, setTop] = useState([]), [versionTop, setVersionTop] = useState(0);
  useEffect(() => { let v = true; classementDe(bilan.seance_id).then(l => { if (v) setTop(l); }).catch(() => {}); return () => { v = false; }; }, [bilan.seance_id, versionTop]);
  useEffect(() => { let v = true; rest('activites?select=cle&reussi=eq.true&limit=2000').then(l => { if (v) setReussis(new Set(l.map(x => x.cle))); }).catch(() => {}); return () => { v = false; }; }, []);
  useEffect(() => {
    let vivant = true;
    import('../sousThemes').then(m => {
      const o = {};
      conseils.forEach(c => { const st = m.sousThemesDe(c.chapitre).find(x => x.id === c.theme); if (st) o[c.id] = { nom: st.nom, capacite: st.capacite, st }; });
      if (vivant) setNoms(o);
    }).catch(() => {});
    return () => { vivant = false; };
  }, [conseils]);
  // Progrès : le chapitre de la séance se retrouve en comparant les questions vues à la banque (le serveur ne le donne pas) ; la phrase n'apparaît que si le résultat est meilleur ou égal
  const [phrase, setPhrase] = useState(null);
  useEffect(() => {
    let vivant = true;
    if (!fin.vues?.length || !(bilan.nb_questions > 0)) return undefined;
    Promise.all([import('./directBanque'), import('./rejeuDirect')]).then(([B, R]) => {
      const chap = R.chapitreDominant(R.apparier(fin.vues, R.indexBanque(B.BANQUE_DIRECT, B.separerDonnee), B.BANQUE_DIRECT, bilan.titre), id => !!chapitreDe(id));
      if (vivant && chap) setPhrase(bilanProgres({ chapitre: chap, cle: bilan.seance_id, justes: bilan.nb_justes, total: bilan.nb_questions }));
    }).catch(() => {});
    return () => { vivant = false; };
  }, [fin.vues, bilan]);
  const liste = conseils.filter(c => noms[c.id]);
  const inter = useMemo(() => lireInter('compte').filter(x => Date.now() - x.t < 2 * 3600e3), []);   // les activités de cette séance, notées sur ce téléphone
  return (
    <section data-direct-fin data-direct-immersif role="dialog" aria-label="Bilan de la séance" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: 'linear-gradient(180deg,#14532d 0,#15803d 190px,#f1f5f9 190px)', overflow: 'auto', textAlign: 'left', padding: 'calc(14px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, position: 'sticky', top: 0, zIndex: 3 }}>
          <b style={{ color: '#fff', fontSize: 15 }}>Séance terminée · {bilan.titre}</b>
          <button type="button" onClick={onFermer} style={{ ...styleBouton(false, GRIS), padding: '6px 14px', fontSize: 14 }}>Fermer</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', color: '#fff', marginBottom: 8 }}>
          {bilan.etoiles > 0 ? <span style={{ fontSize: 34 }}><Etoiles n={bilan.etoiles} /></span> : <span style={{ fontSize: 34 }} aria-hidden="true"><Pic n="sprout"/></span>}
          <div><div style={{ fontSize: 19, fontWeight: 800 }}>{bilan.nb_questions > 0 ? messageBilan(bilan) : 'Merci d’avoir participé !'}</div>
            {bilan.nb_questions > 0 && <div style={{ color: 'rgba(255,255,255,.92)', fontSize: 14.5 }}>Tu as répondu à {bilan.nb_repondues} question{bilan.nb_repondues > 1 ? 's' : ''} sur {bilan.nb_questions} et réussi {bilan.nb_justes}.{bilan.etoiles > 0 ? ` ${bilan.etoiles} étoile${bilan.etoiles > 1 ? 's' : ''} ajoutée${bilan.etoiles > 1 ? 's' : ''} à ton compte.` : ''}</div>}
            {phrase && <div data-progres style={{ color: '#fff', fontSize: 15.5, fontWeight: 800, marginTop: 2 }}>{phrase}</div>}</div>
        </div>
        {inter.length > 0 && <BilanInteractif liste={inter} />}
        <Suspense fallback={null}><CristalFin classeId={bilan.classe_id} seanceId={bilan.seance_id} eleve /></Suspense>
        <ClassementDirectTitres lignes={top} classeId={bilan.classe_id} seanceId={bilan.seance_id} />
        <div style={{ display: 'flex', justifyContent: 'center' }}><PseudoRapide onChange={() => setVersionTop(v => v + 1)} /></div>
        {liste.length > 0 && (
          <div data-direct-conseils style={{ background: '#f1f5f9', borderRadius: 14, padding: '10px 14px' }}>
            <b style={{ fontSize: 15 }}>Pour consolider, tu peux retravailler :</b>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20, display: 'grid', gap: 8 }}>
              {liste.map(c => (
                <li key={c.id}><b>{noms[c.id].nom}</b><div style={{ color: GRIS, fontSize: 13.5 }}>{noms[c.id].capacite}</div>
                  <BoutonConseil conseil={c} st={noms[c.id].st} reussis={reussis} naviguer={naviguer} apres={onFermer} />
                </li>))}
            </ul>
            <div style={{ color: GRIS, fontSize: 13, marginTop: 8 }}>Ces conseils restent dans ton profil.</div>
          </div>)}
        {naviguer && <div><button type="button" onClick={() => { onFermer(); naviguer(39); window.scrollTo?.({ top: 0 }); }} style={styleBouton(true, ACCENT)}>Voir dans mon profil</button></div>}
      </div>
    </section>);
}
