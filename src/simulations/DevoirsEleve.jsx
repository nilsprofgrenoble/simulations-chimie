/* eslint-disable react-refresh/only-export-components */
import { useRetourOnglet } from "../retourOnglet";
import { useState, useEffect, useMemo } from "react";
import { rest } from "../serveur";
import { catalogueDevoirs } from "./catalogue";
import { trierPourEleve, infoEcheance, finEcheance, estCleSim, detailSim, cleBase, retenirNiveauImpose } from "../devoirs";
import { etapesDevoir, fenetreEtapes } from "../profil";
import { ACCENT } from "../theme";
import { Pic } from "../Pictos";
import { CarteTP, Etiquette, useDevoirsTP, DonnePar } from "./DevoirsTP";
import { useMesProfesseurs, auteurDevoir } from "../equipeClasse";
import { etatDevoirEleve } from "../devoirsClasse";
import { estParcours } from "../parcoursDS";
import { CarteParcours } from "./ParcoursDS";

// ═══════════════════════════════════════════════════════════════════════════
//  « À FAIRE POUR LA CLASSE » (tout en haut de l'espace élève) : les devoirs assignés par le professeur.
//  « Fait » = réussi après la création du devoir (voir ../devoirs.js). Rien ne s'affiche s'il n'y a aucun devoir
//  ou si le serveur n'a pas encore reçu supabase/06-devoirs.sql.
// ═══════════════════════════════════════════════════════════════════════════
const TONS = {
  retard: { fond: '#fee2e2', bord: '#fca5a5', texte: '#991b1b' },
  urgent: { fond: '#ffedd5', bord: '#fdba74', texte: '#9a3412' },
  ok: { fond: '#dcfce7', bord: '#86efac', texte: '#166534' },
  aucune: { fond: '#f1f5f9', bord: '#cbd5e1', texte: '#475569' },
};

// « Parcours guidé : 1 parcours sur 2 · défi à réussir » : où en est l'élève sur une simulation du devoir
// Où en est l'élève dans le parcours guidé (jusqu'au bilan, pour chaque parcours de la simulation)
const libelleParcours = (faits, total) => (faits > 0 && total > 1 ? `${faits} parcours sur ${total}` : 'à terminer (jusqu’au bilan)');
function etatSim(lignes, cle, depuis) {
  const x = detailSim(lignes || [], cle, depuis);
  return `Parcours guidé : ${x.guideOk ? 'fait' : libelleParcours(x.parcoursFaits, x.parcoursTotal)}${x.defis.length ? ` · défi : ${x.defiOk ? 'réussi' : 'à réussir'}` : ''}`;
}

function CarteDevoir({ d, a, par, naviguer, maintenant, lignes, auteur }) {
  const info = infoEcheance(d.echeance, maintenant, a.termine), ton = TONS[info.ton];
  const frac = a.total ? a.nb / a.total : 0;
  const fin = finEcheance(d.echeance);
  return (
    <div className="dv-carte" style={{ borderLeft: `5px solid ${a.termine ? '#16a34a' : ton.bord}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', flex: 1, minWidth: 160 }}><Pic n={a.termine ? 'party' : 'pin'}/>{d.titre}</div>
        <Etiquette type="sim" court />
        <span className="dv-puce" style={{ background: ton.fond, border: `1px solid ${ton.bord}`, color: ton.texte }}>
          {fin ? `${fin.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} · ` : ''}{info.texte}</span>
      </div>
      <DonnePar nom={auteur} />
      <div className="dv-barre" role="progressbar" aria-valuemin={0} aria-valuemax={a.total} aria-valuenow={a.nb} aria-label="Avancement du devoir">
        <i style={{ width: `${Math.max(frac * 100, a.nb ? 6 : 0)}%`, background: a.termine ? '#3a8a5a' : '#2a9d8f' }} /></div>
      <div style={{ fontSize: 13, color: '#475569', margin: '4px 0 8px' }}>
        {a.termine ? 'Devoir terminé, bravo !' : <><b>{a.nb}</b> sur {a.total} fait{a.nb > 1 ? 's' : ''}{a.nb === 0 ? ' : à toi de jouer' : ''}</>}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {/* Ordre d'affichage : d'abord les simulations (parcours guidé), puis les exercices et les défis, dans l'ordre choisi par le professeur */}
        {d.cles.map((cle, i) => ({ cle, i })).sort((x, y) => (estCleSim(y.cle) ? 1 : 0) - (estCleSim(x.cle) ? 1 : 0) || x.i - y.i).map(({ cle, i }) => { const it = par.get(cleBase(cle)), fait = a.faits[i]; return (
          <div key={cle} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, opacity: fait ? 0.7 : 1 }}>
            <span aria-label={fait ? 'fait' : 'à faire'} style={{ fontSize: 17 }}><Pic n={fait ? 'ok' : 'empty'}/></span>
            <span style={{ flex: 1, textDecoration: fait ? 'line-through' : 'none', color: '#1e293b' }}>
              {it ? <><b style={{ color: '#64748b' }}>{it.comp === 'DÉFI' ? 'Défi' : it.comp === 'SIM' ? 'Simulation' : motComp(it.comp)} ·</b> {it.titre}</> : <i>Exercice introuvable (retiré du site ?)</i>}
              {it && estCleSim(cle) && !fait && <span data-etat-sim style={{ display: 'block', fontSize: 12.5, color: '#64748b', textDecoration: 'none' }}>{etatSim(lignes, cle, d.cree_le)}</span>}</span>
            {it && !fait && <button className="dv-btn" onClick={() => { retenirNiveauImpose(it, cle); return it.atelier ? naviguer(it.atelier, it.ex, true) : naviguer(it.sim); }}>Y aller <Pic n="play"/></button>}
          </div>); })}
      </div>
    </div>);
}

// Version « pas à pas » (profil par étapes) : on ne montre que l'étape en cours ; les suivantes se débloquent une à une.
function CarteDevoirPasAPas({ d, a, par, naviguer, maintenant, lignes, auteur }) {
  const info = infoEcheance(d.echeance, maintenant, a.termine), ton = TONS[info.ton], fin = finEcheance(d.echeance);
  const etapes = etapesDevoir(d, lignes || []), { faites, visibles, verrouillees } = fenetreEtapes(etapes);
  const titreDe = cle => par.get(cleBase(cle))?.titre;
  const nomSim = e => par.get(`sim:${e.sim}`)?.titre || `Simulation ${e.sim}`;
  const aller = e => {
    if (e.type === 'defi' && !e.unique) { try { window.sessionStorage.setItem('mode-demande', JSON.stringify({ mode: 'explore', t: Date.now() })); } catch { /* sans mémorisation, la simulation s'ouvre comme d'habitude */ } }   // le défi se lance depuis la simulation : on évite le parcours guidé
    if (e.type === 'guide' || (e.type === 'defi' && !e.unique)) return naviguer(Number(e.sim));
    const it = par.get(cleBase(e.cle));
    retenirNiveauImpose(it, e.cle);
    return it?.atelier ? naviguer(it.atelier, it.ex, true) : naviguer(it?.sim ?? Number(e.sim));
  };
  const frac = etapes.length ? faites.length / etapes.length : 0;
  const libelle = e => (e.type === 'guide' ? <><b>Parcours guidé</b> · {nomSim(e)}<span data-etat-sim style={{ display: 'block', fontSize: 12.5, color: '#64748b' }}>
        {e.parcoursFaits > 0 && e.parcoursTotal > 1 ? `${e.parcoursFaits} parcours terminé${e.parcoursFaits > 1 ? 's' : ''} sur ${e.parcoursTotal}` : 'Suis les étapes'} : va jusqu’au bilan de chaque parcours</span></>
    : e.type === 'defi' ? <><b>Défi</b> · {e.unique ? titreDe(e.cle) || e.cle : nomSim(e)}<span style={{ display: 'block', fontSize: 12.5, color: '#64748b' }}>Ouvre l’onglet « Défi » de la simulation et réussis-en un.</span></>
      : <>{par.get(cleBase(e.cle)) ? <><b style={{ color: '#64748b' }}>{motComp(par.get(cleBase(e.cle)).comp)} ·</b> {par.get(cleBase(e.cle)).titre}</> : <i>Exercice introuvable (retiré du site ?)</i>}</>);
  return (
    <div className="dv-carte" data-pas-a-pas style={{ borderLeft: `5px solid ${a.termine ? '#16a34a' : ton.bord}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', flex: 1, minWidth: 160 }}><Pic n={a.termine ? 'party' : 'pin'}/>{d.titre}</div>
        <Etiquette type="sim" court />
        <span className="dv-puce" style={{ background: ton.fond, border: `1px solid ${ton.bord}`, color: ton.texte }}>
          {fin ? `${fin.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} · ` : ''}{info.texte}</span>
      </div>
      <DonnePar nom={auteur} />
      <div className="dv-barre" role="progressbar" aria-valuemin={0} aria-valuemax={etapes.length} aria-valuenow={faites.length} aria-label="Avancement du devoir">
        <i style={{ width: `${Math.max(frac * 100, faites.length ? 6 : 0)}%`, background: a.termine ? '#3a8a5a' : ACCENT }} /></div>
      <div style={{ fontSize: 13, color: '#475569', margin: '4px 0 8px' }}>
        {a.termine ? 'Devoir terminé, bravo !' : <>Étape <b>{Math.min(faites.length + 1, etapes.length)}</b> sur {etapes.length}</>}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {visibles.map(e => (
          <div key={e.cle + e.type} data-etape-courante style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 16, padding: '10px 12px' }}>
            <span aria-hidden="true" style={{ fontSize: 20 }}><Pic n={e.type === 'guide' ? 'compass' : e.type === 'defi' ? 'target' : 'pencil'} t={22}/></span>
            <span style={{ flex: 1, color: '#1e293b' }}>{libelle(e)}</span>
            <button className="dv-btn" onClick={() => aller(e)}>{e.type === 'guide' ? (e.guideS > 0 ? 'Continuer ▶' : 'Commencer ▶') : 'Y aller ▶'}</button>
          </div>))}
        {verrouillees > 0 && <div data-etapes-verrouillees style={{ fontSize: 13.5, color: '#64748b', padding: '2px 4px' }}><Pic n="lock"/>{verrouillees} étape{verrouillees > 1 ? 's' : ''} à débloquer, une fois celle-ci faite.</div>}
      </div>
    </div>);
}

// devoirsApercu : liste fictive (aperçu élève du professeur) : rien n'est lu sur le serveur.
// Les devoirs de l'élève (null pendant le chargement) ; devoirsApercu : liste fictive, rien n'est lu sur le serveur
// mots entiers à la place des codes S'APP / ANA / REA / VAL
const MOTS_COMP = { "S'APP": 'S’approprier', 'S’APP': 'S’approprier', ANA: 'Analyser', REA: 'Réaliser', VAL: 'Valider' };
const motComp = c => MOTS_COMP[c] || c;

export function useDevoirs(devoirsApercu) {
  const [devoirs, setDevoirs] = useState(devoirsApercu ?? null), [relire, setRelire] = useState(0);
  useEffect(() => {
    if (devoirsApercu) return undefined;
    let vivant = true;
    rest('devoirs?select=id,titre,cles,echeance,cree_le,prof_id&order=cree_le.desc')
      .catch(() => rest('devoirs?select=id,titre,cles,echeance,cree_le&order=cree_le.desc'))     // sans supabase/71 : pas d'auteur
      .then(d => { if (vivant) setDevoirs(Array.isArray(d) ? d : []); })
      .catch(() => { if (vivant) setDevoirs(l => l ?? []); });          // SQL pas encore appliqué, réseau coupé… : on n'affiche rien
    return () => { vivant = false; };
  }, [devoirsApercu, relire]);
  useRetourOnglet(() => setRelire(n => n + 1), !devoirsApercu);
  return devoirs;
}

// devoirsListe : devoirs déjà chargés par le parent (sinon la liste est lue ici) ; pasAPas : affichage par étapes (profil par étapes)
// tp : devoirs de TP déjà chargés par le parent (sinon lus ici) : ils sont mêlés aux devoirs de simulation, triés par échéance, avec une étiquette qui dit la nature de chaque devoir.
// sansSim : n'affiche que les devoirs de TP (élève qui n'a pas encore fait sa première simulation).
export function DevoirsEleve({ lignes, naviguer, devoirsApercu, devoirsListe, tp: tpListe, tpApercu, pasAPas = false, max = Infinity, sansSim = false, ouvrirTP = null }) {
  const lus = useDevoirs(devoirsListe ? [] : devoirsApercu);
  const tpLus = useDevoirsTP(tpListe ? [] : tpApercu);
  const devoirs = devoirsListe ?? lus;
  const tp = useMemo(() => tpListe ?? tpLus ?? [], [tpListe, tpLus]);
  const Carte = pasAPas ? CarteDevoirPasAPas : CarteDevoir;
  // Plusieurs professeurs dans la classe : chaque devoir dit qui l'a donné (rien dans l'aperçu du professeur)
  const profs = useMesProfesseurs(!devoirsApercu && !tpApercu), equipe = profs.length >= 2;
  const auteur = d => (equipe ? auteurDevoir(d, profs) : null);
  const par = useMemo(() => new Map(catalogueDevoirs().map(i => [i.cle, i])), []);
  const maintenant = useMemo(() => new Date(), []);
  // la préparation d'un contrôle (trois parcours) s'affiche dès la première visite, même avant toute simulation
  const listeSim = useMemo(() => trierPourEleve((devoirs || []).filter(d => !sansSim || estParcours(d)), lignes || []), [devoirs, lignes, sansSim]);
  // Liste unique : rang (à faire avec échéance, à faire sans échéance, terminés), puis échéance, puis création
  const liste = useMemo(() => {
    const ms = x => (x ? new Date(x).getTime() : 0);
    const tous = [
      ...listeSim.map(({ d, a }) => ({ nature: 'sim', d, a, fini: a.termine, fin: finEcheance(d.echeance) || 0, cree: ms(d.cree_le) })),
      ...tp.map(d => ({ nature: 'tp', d, fini: ['rendu', 'corrige'].includes(etatDevoirEleve(d)), fin: d.echeance ? new Date(d.echeance).getTime() : 0, cree: ms(d.cree_le) })),
    ];
    const rang = x => (x.fini ? 3 : x.fin ? 0 : 1);
    return tous.sort((x, y) => rang(x) - rang(y) || x.fin - y.fin || y.cree - x.cree);
  }, [listeSim, tp]);
  if (!liste.length) return null;
  const ouverts = liste.filter(x => !x.fini), finis = liste.filter(x => x.fini).slice(0, 5);
  const rendre = x => (x.nature === 'tp'
    ? <CarteTP key={`tp${x.d.id}`} d={x.d} naviguer={naviguer} par={par} lignes={lignes} ouvrir={ouvrirTP} auteur={auteur(x.d)} />
    : estParcours(x.d)
      ? <CarteParcours key={x.d.id} d={x.d} par={par} naviguer={naviguer} maintenant={maintenant} lignes={lignes} auteur={auteur(x.d)} />
      : <Carte key={x.d.id} d={x.d} a={x.a} par={par} naviguer={naviguer} maintenant={maintenant} lignes={lignes} auteur={auteur(x.d)} />);
  return (
    <section className="dv" aria-label="Mes devoirs" data-devoirs-unifies>
      <style>{`
        .dv { margin: 12px 0 6px; }
        .dv h3 { margin: 0 0 8px; font-size: 18px; font-weight: 800; color: #0f172a; display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
        .dv h3 small { font-size: 13px; font-weight: 600; color: #64748b; }
        .dv-carte { background: #fff; border: 1px solid #e3eaf3; border-radius: 18px; padding: 16px 18px; margin-bottom: 10px; overflow-wrap: anywhere; }
        .dv-puce { border-radius: 999px; padding: 3px 11px; font-size: 13px; font-weight: 700; white-space: nowrap; }
        .dv-barre { height: 9px; border-radius: 6px; background: #e2e8f0; overflow: hidden; margin-top: 10px; }
        .dv-barre > i { display: block; height: 100%; border-radius: 6px; transition: width 1s cubic-bezier(.2,.8,.2,1); }
        .dv-btn-gros { font-size: 15px; padding: 11px 20px; }
        .dv-doc { display: inline-flex; align-items: center; gap: 8px; border: 1.5px solid #cfdcec; background: #fff; border-radius: 12px; padding: 6px 12px 6px 8px; cursor: pointer; font: 700 14px Inter, system-ui, sans-serif; color: #0c1a2e; text-align: left; min-height: 44px; max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
        .dv-doc > span { min-width: 0; }
        .dv-doc small { display: block; font: 500 12px Inter, sans-serif; color: #64748b; }
        .dv-doc:hover:not(:disabled) { background: #eef4fb; border-color: #0b4f94; }
        .dv-suite { font-size: 13px; color: #64748b; }
        .dv-lien { border: 0; background: none; color: #0b4f94; font: 700 13.5px Inter, sans-serif; cursor: pointer; text-decoration: underline; padding: 6px 4px; }
        .dv-btn { cursor: pointer; font: inherit; font-size: 13px; font-weight: 800; color: #3a2500; border: none; border-radius: 12px; padding: 8px 14px; background: #f5a31a; }
        @media (prefers-reduced-motion: reduce) { .dv *, .dv *::before, .dv *::after { transition: none !important; } }
      `}</style>
      {ouverts.length > 0 && <h3 style={{ font: '800 20px Outfit, Inter, sans-serif', letterSpacing: '-.01em', color: '#0c1a2e', margin: '6px 0 10px' }}><Pic n="pin"/>{pasAPas ? 'Mes devoirs' : 'À faire pour la classe'} <small>{ouverts.length} devoir{ouverts.length > 1 ? 's' : ''} de {equipe ? 'tes professeurs' : 'ton professeur'}</small></h3>}
      {ouverts.slice(0, max).map(rendre)}
      {ouverts.length > max && (
        <details data-autres-devoirs style={{ marginBottom: 8 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#334155', fontSize: 14.5 }}>Voir les {ouverts.length - max} autre{ouverts.length - max > 1 ? 's' : ''} devoir{ouverts.length - max > 1 ? 's' : ''}</summary>
          <div style={{ marginTop: 8 }}>{ouverts.slice(max).map(rendre)}</div>
        </details>)}
      {ouverts.length === 0 && <p data-rien-a-faire style={{ margin: '6px 0 10px', fontSize: 15.5, fontWeight: 700, color: '#166534' }}><Pic n="party"/>Rien à faire pour l’instant : tout est fait, bravo !</p>}
      {finis.length > 0 && (
        <details data-devoirs-termines style={{ marginBottom: 6 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#166534', fontSize: 14.5 }}><Pic n="ok"/>Devoirs terminés ({finis.length})</summary>
          <div style={{ marginTop: 8 }}>{finis.map(rendre)}</div>
        </details>)}
    </section>);
}
