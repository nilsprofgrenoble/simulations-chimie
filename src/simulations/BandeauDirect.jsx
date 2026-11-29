import { useState, useEffect, useRef } from "react";
import { useSession, estEleve } from "../serveur";
import { styleBouton, Etoiles } from "../commun";
import { rest } from "../serveur";
import { BoutonConseil } from "./SeancesDirectEleve";
import { TexteDirect, CorrectionDirect, DonneeDirect } from "./TexteDirect";
import { FigureDirect } from "./DirectFigures";
import { LETTRES, lireNombre, ecrireNombre, questionCourante, repondre, mesBilans, mesConseils, messageBilan, classementDe } from "./direct";
import { ClassementDirect } from "./ClassementDirect";

// ═══════════════════════════════════════════════════════════════════════════
//  « QUESTION EN DIRECT » côté élève (supabase/26-questions-direct.sql) : un panneau en bas de l'écran apparaît quand le
//  professeur ouvre une question dans la classe de l'élève. Il répond (QCM : grandes cartes ; numérique : un champ), peut
//  changer sa réponse tant que la question est ouverte, puis voit la correction quand le professeur l'affiche.
//  Le serveur n'envoie la bonne réponse qu'à la correction. Interrogation : toutes les 15 s sans séance, toutes les 2,5 s
//  pendant une séance, jamais quand l'onglet est caché. Aucun effet pour un visiteur, un professeur ou en dehors d'une séance.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', VERT = '#15803d', GRIS = '#475569';

function Repartition({ q }) {
  const total = Math.max(1, q.nb_reponses || 0);
  return (
    <div style={{ display: 'grid', gap: 6, margin: '10px 0' }} aria-label="Réponses de la classe">
      <b style={{ fontSize: 14 }}>Les réponses de la classe</b>
      {q.choix.map((c, i) => {
        const n = (q.repartition && q.repartition[String(i)]) || 0;
        return (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '24px 1fr 46px', gap: 8, alignItems: 'center', fontSize: 14 }}>
            <b style={{ color: i === q.bonne ? VERT : GRIS }}>{LETTRES[i]}</b>
            <div style={{ height: 12, background: '#e2e8f0', borderRadius: 8, overflow: 'hidden' }}><div style={{ height: '100%', width: `${(100 * n) / total}%`, background: i === q.bonne ? VERT : ACCENT }} /></div>
            <span>{Math.round((100 * n) / total)} %</span>
          </div>);
      })}
    </div>);
}

export function BandeauDirect({ naviguer }) {
  const sess = useSession();
  const eleve = estEleve(sess);
  const [data, setData] = useState(null), [ferme, setFerme] = useState(null), [fin, setFin] = useState(null);
  const rafraichir = useRef(() => {});

  useEffect(() => {
    if (!eleve) return undefined;
    let vivant = true, timer = null, enCours = false, arret = false, avait = false;
    const tour = async () => {
      if (!vivant || enCours || arret) return;
      enCours = true; clearTimeout(timer);
      let delai = 15000;
      if (!document.hidden) {
        try {
          const d = await questionCourante();
          if (vivant) {
            setData(d); delai = d?.seance ? 2500 : 15000;
            if (d?.seance) avait = true;
            else if (avait) {                                  // la séance vient d'être terminée : étoiles et conseils calculés par le serveur
              avait = false;
              setTimeout(async () => {
                try {
                  const [bs, cs] = await Promise.all([mesBilans(), mesConseils()]);
                  const b0 = bs[0];
                  if (vivant && b0 && Date.now() - new Date(b0.cree_le).getTime() < 10 * 60 * 1000) setFin({ bilan: b0, conseils: cs.filter(c => c.seance_id === b0.seance_id) });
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

  if (!eleve) return null;
  if (fin) return <FinSeance fin={fin} naviguer={naviguer} onFermer={() => setFin(null)} />;
  if (!data?.seance) return null;
  const q = data.question;
  if (!q) {
    return <div data-direct-attente role="status" style={{ position: 'fixed', left: 12, bottom: 12, zIndex: 2400, background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: 14, padding: '8px 12px', fontSize: 13.5, color: GRIS, boxShadow: '0 2px 10px rgba(15,23,42,.15)' }}>Séance en cours : {data.titre}. La prochaine question arrive.</div>;
  }
  if (q.etat === 'corrigee' && ferme === q.id) return null;
  // key : une nouvelle question repart d'un panneau déplié et d'un champ vide
  return <Panneau key={q.id} q={q} rafraichir={() => rafraichir.current()} onFermer={() => setFerme(q.id)} />;
}

// Panneau de la question sur le téléphone de l'élève. `simule` (aperçu du professeur) : fonction appelée à la place de l'envoi au serveur ; le panneau n'est alors pas collé au bas de l'écran.
export function Panneau({ q, rafraichir, onFermer, simule }) {
  const [reduit, setReduit] = useState(false), [saisie, setSaisie] = useState(''), [msg, setMsg] = useState(''), [envoi, setEnvoi] = useState(false);
  const envoyer = async rep => {
    if (simule) { simule(rep); return; }
    setMsg(''); setEnvoi(true);
    try { await repondre(q.id, rep); await rafraichir(); }
    catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  const envoyerNombre = e => {
    e.preventDefault();
    const v = lireNombre(saisie);
    if (v === null) return setMsg('Écris un nombre, par exemple 1,5 ou 1,5×10^-3.');
    envoyer({ valeur: v });
  };
  const ma = q.ma_reponse;
  const maTexte = !ma ? null : q.type === 'qcm' ? `${LETTRES[ma.choix]}` : `${ecrireNombre(ma.valeur)}${q.unite ? ` ${q.unite}` : ''}`;

  return (
    <section data-direct-eleve role="region" aria-live="polite" aria-label="Question en direct"
      style={{ ...(simule ? { position: 'relative', width: '100%' } : { position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 2500, maxHeight: reduit ? 'none' : '85vh', overflowY: 'auto' }), background: '#fff', borderTop: `4px solid ${ACCENT}`, boxShadow: '0 -6px 24px rgba(15,23,42,.25)', padding: '12px 16px calc(14px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
          <b style={{ color: ACCENT, fontSize: 14.5 }}>{q.etat === 'ouverte' ? 'Question en direct' : q.etat === 'fermee' ? 'Réponses closes' : 'Correction'}</b>
          {q.etat === 'ouverte' && <button type="button" onClick={() => setReduit(r => !r)} style={{ ...styleBouton(false, GRIS), padding: '4px 10px', fontSize: 13 }}>{reduit ? 'Agrandir' : 'Réduire'}</button>}
          {q.etat === 'corrigee' && <button type="button" onClick={onFermer} style={{ ...styleBouton(false, GRIS), padding: '4px 10px', fontSize: 13 }}>Fermer</button>}
        </div>
        {!(reduit && q.etat === 'ouverte') && (
          <>
            <div style={{ fontSize: 18, fontWeight: 700, margin: '8px 0 12px', lineHeight: 1.4 }}><TexteDirect t={q.enonce} /><DonneeDirect t={q.donnee} /></div>
            {q.figure && <FigureDirect cle={q.figure} largeurMax={360} style={{ margin: '0 0 12px' }} />}

            {q.etat === 'ouverte' && q.type === 'qcm' && (
              <div style={{ display: 'grid', gap: 8 }}>
                {q.choix.map((c, i) => {
                  const mien = ma && ma.choix === i;
                  return (
                    <button key={i} type="button" disabled={envoi} onClick={() => envoyer({ choix: i })} aria-pressed={!!mien}
                      style={{ display: 'grid', gridTemplateColumns: '34px 1fr', alignItems: 'center', gap: 8, textAlign: 'left', minHeight: 52, padding: '8px 12px', fontSize: 16.5, font: 'inherit', borderRadius: 14, cursor: 'pointer', border: `2.5px solid ${mien ? ACCENT : '#cbd5e1'}`, background: mien ? '#dce9f7' : '#fff', color: '#0f172a' }}>
                      <b style={{ fontSize: 20, color: ACCENT }}>{LETTRES[i]}</b><span><TexteDirect t={c} />{mien && <b style={{ marginLeft: 8, color: ACCENT }}>✓ choisie</b>}</span>
                    </button>);
                })}
              </div>)}

            {q.etat === 'ouverte' && q.type === 'num' && (
              <form onSubmit={envoyerNombre} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input value={saisie} onChange={e => setSaisie(e.target.value)} inputMode="decimal" autoComplete="off" aria-label="Ta réponse" placeholder={ma ? ecrireNombre(ma.valeur) : 'ta réponse'}
                  style={{ padding: '10px 12px', fontSize: 18, borderRadius: 12, border: '2px solid #94a3b8', width: 170, boxSizing: 'border-box' }} />
                {q.unite && <b style={{ fontSize: 17 }}>{q.unite}</b>}
                <button type="submit" disabled={envoi || !saisie.trim()} style={{ ...styleBouton(true, ACCENT), minHeight: 46 }}>{ma ? 'Changer ma réponse' : 'Envoyer'}</button>
              </form>)}

            {q.etat === 'ouverte' && (ma ? <p style={{ margin: '10px 0 0', color: VERT, fontWeight: 700 }}>Réponse envoyée ({maTexte}). Tu peux la changer tant que la question est ouverte.</p>
              : <p style={{ margin: '10px 0 0', color: GRIS, fontSize: 14 }}>{q.type === 'num' ? 'Écris ta valeur puis envoie-la.' : 'Touche ta réponse.'}</p>)}
            {q.etat === 'fermee' && <p style={{ margin: 0, color: GRIS }}>{ma ? `Ta réponse : ${maTexte}. ` : 'Tu n’as pas répondu. '}Attends la correction.</p>}

            {q.etat === 'corrigee' && (
              <>
                <p style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 800, color: q.juste ? VERT : q.juste === false ? '#b45309' : GRIS }}>
                  {q.juste ? 'Bravo, c’est juste.' : q.juste === false ? `Pas tout à fait (ta réponse : ${maTexte}).` : 'Tu n’as pas répondu à cette question.'}
                </p>
                <p style={{ margin: '0 0 6px' }}><b>Bonne réponse :</b> {q.type === 'qcm' ? <>{LETTRES[q.bonne]}. <TexteDirect t={q.choix[q.bonne]} /></> : `${ecrireNombre(q.attendue)}${q.unite ? ` ${q.unite}` : ''}`}</p>
                {q.explication && <div style={{ background: '#f1f5f9', borderRadius: 12, padding: '10px 14px', margin: '8px 0' }}><CorrectionDirect t={q.explication} /></div>}
                {q.type === 'qcm' && !simule && <Repartition q={q} />}
              </>)}
            {msg && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, marginTop: 8 }}>{msg}</div>}
          </>)}
      </div>
    </section>);
}

// ── Fin de séance : étoiles (règle bienveillante calculée par le serveur) et ce qu'il peut retravailler ──
function FinSeance({ fin, naviguer, onFermer }) {
  const { bilan, conseils } = fin;
  const [noms, setNoms] = useState({}), [reussis, setReussis] = useState(new Set()), [top, setTop] = useState([]);
  useEffect(() => { let v = true; classementDe(bilan.seance_id).then(l => { if (v) setTop(l); }).catch(() => {}); return () => { v = false; }; }, [bilan.seance_id]);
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
  const liste = conseils.filter(c => noms[c.id]);
  return (
    <section data-direct-fin role="dialog" aria-label="Bilan de la séance" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 2600, background: '#fff', borderTop: `4px solid ${VERT}`, boxShadow: '0 -6px 24px rgba(15,23,42,.25)', maxHeight: '88vh', overflow: 'auto', textAlign: 'left', padding: '14px 16px calc(16px + env(safe-area-inset-bottom))' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ color: VERT, fontSize: 15 }}>Séance terminée · {bilan.titre}</b>
          <button type="button" onClick={onFermer} style={{ ...styleBouton(false, GRIS), padding: '4px 10px', fontSize: 13 }}>Fermer</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {bilan.etoiles > 0 ? <span style={{ fontSize: 34 }}><Etoiles n={bilan.etoiles} /></span> : <span style={{ fontSize: 34 }} aria-hidden="true">🌱</span>}
          <div><div style={{ fontSize: 19, fontWeight: 800 }}>{messageBilan(bilan)}</div>
            <div style={{ color: GRIS, fontSize: 14.5 }}>Tu as répondu à {bilan.nb_repondues} question{bilan.nb_repondues > 1 ? 's' : ''} sur {bilan.nb_questions} et réussi {bilan.nb_justes}.{bilan.etoiles > 0 ? ` ${bilan.etoiles} étoile${bilan.etoiles > 1 ? 's' : ''} ajoutée${bilan.etoiles > 1 ? 's' : ''} à ton compte.` : ''}</div></div>
        </div>
        <ClassementDirect lignes={top} />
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
