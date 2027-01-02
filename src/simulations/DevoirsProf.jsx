import { useState, useEffect, useMemo, useCallback } from "react";
import { useGroupes, membresDe } from '../groupesClasse';
import { ChoixGroupe } from './GroupesClasse';
import { KIT, styleBouton, styleBoite } from "../commun";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { rest, useSession } from "../serveur";
import { lireDevoirs } from "../devoirsServeur";
import { ORDRE_DOMAINES } from "./ordreDomaines";
import { catalogueDevoirs } from "./catalogue";
import { NIVEAUX_CHAPITRES, chapitresDuNiveau, chapitreDe } from "../chapitres";
import { MAX_EXOS, suiviClasse, infoEcheance, finEcheance, defisDeSim, nonReussisParAuMoinsUn, cleBase, niveauDeCle } from "../devoirs";
import ChoixNiveau, { nomNiveau } from "./ChoixNiveau";
import { Pic } from "../Pictos";
import CodeExo from "../CodeExo";
import { codeDe } from "../codeDe";
import { Etiquette, urlActivite } from "./DevoirsTP";
import { dateHeure } from "../devoirsClasse";
import { MenuContexte } from "./ExplorateurDocuments";
import { useProfsClasse, auteurDevoir, estMonDevoir } from "../equipeClasse";
import { estParcours } from "../parcoursDS";
import { SaisieParcours, lireParcours, SuiviParcours, DifficultesParcours, imprimerParcours, BoutonCahier } from "./ParcoursDS";
import { BilanDS } from "./BilanDS";
import ModeEmploiDS from "./ModeEmploiDS";

// ═══════════════════════════════════════════════════════════════════════════
//  ONGLET « DEVOIRS » du suivi professeur : créer un devoir pour la classe choisie (titre, exercices, date limite),
//  voir qui a fait quoi, supprimer. « Fait » = réussi après la création du devoir (voir ../devoirs.js).
//  Si le serveur n'a pas encore reçu supabase/06-devoirs.sql, l'onglet l'explique et ne casse rien.
// ═══════════════════════════════════════════════════════════════════════════
const ROSE = '#0b4f94';
const champ = { padding: '7px 9px', fontSize: 14, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box' };
const COULEURS = { retard: '#b91c1c', urgent: '#c2410c', ok: '#15803d', aucune: '#64748b' };

// Filtres de la liste : « tous », un chapitre du menu (ses simulations, ses défis et les exercices de son thème), un thème
// d'exercices, les calculs (REA, sans thème), les défis ou les simulations
const FILTRES_SPECIAUX = [['reussir', 'Calculs (REA, tous thèmes)'], ['defis', 'Défis des simulations'], ['sims', 'Toutes les simulations']];
const garde = (theme, i) => {
  if (theme === 'tous') return true;
  if (theme === 'reussir') return i.comp === 'REA';
  if (theme === 'defis') return i.comp === 'DÉFI';
  if (theme === 'sims') return i.comp === 'SIM';
  if (theme.startsWith('chap:')) {
    const c = chapitreDe(theme.slice(5));
    return !!c && ((i.sim != null && c.sims.includes(Number(i.sim))) || (i.comp !== 'REA' && i.domaine != null && c.domaines.includes(i.domaine)));
  }
  return i.domaine === theme;
};
const codeDeItem = i => codeDe(`${i.atelier}:${i.ex}`);
const codeSansEspace = i => (codeDeItem(i) || '').toLowerCase();
const nomComp = i => (i.comp === 'DÉFI' ? 'Défi' : i.comp === 'SIM' ? 'Simulation' : i.comp);
const noteSim = i => (defisDeSim(i.sim).length ? ' (parcours guidé + un défi réussi)' : ' (parcours guidé seulement : le site ne suit pas le défi de cette simulation)');

// preset (facultatif) : { titre, cles, eleves } pour pré-remplir le formulaire, par exemple depuis « À reprendre »
// tp / ouvrirTP / filtre (facultatifs) : les devoirs de TP de la classe sont mêlés à ceux de simulation dans une seule liste, triée par échéance, chacun avec son étiquette ;
// ouvrirTP(id) ouvre la fiche d'un devoir de TP (id null : nouveau) ; filtre : 'tous' | 'sim' | 'tp'.
// api (facultatif) : autre source des devoirs, avec les mêmes réponses (essai public des devoirs, voir devoirsEssai.js) : { lire, creer, supprimer }
// suiviOuvert : « Voir qui a fait quoi » déplié d'office
// simple : version allégée pour l'essai public (activités déjà choisies et affichées en liste, « pour qui » en une ligne, pas de bouton d'ouverture)
const API_SERVEUR = {
  lire: classeId => lireDevoirs(classeId),
  creer: corps => rest('devoirs', { method: 'POST', corps }),
  supprimer: id => rest(`devoirs?id=eq.${id}`, { method: 'DELETE' }),
};
export function DevoirsProf({ classe, eleves, lignes, preset, tp, ouvrirTP, supprimerTP, filtre = 'tous', barre, sansCorrection, api = API_SERVEUR, suiviOuvert = false, simple = false }) {
  const admin = !!useSession()?.profil?.admin;   // mode d’emploi « contrôle en 3 parcours » : administrateur seulement pour l’instant
  const [modeEmploi, setModeEmploi] = useState(false);
  const fermerModeEmploi = useCallback(() => setModeEmploi(false), []);
  const carnetD = useCarnet();
  const [devoirs, setDevoirs] = useState(null), [dispo, setDispo] = useState(true), [cible, setCible] = useState(true);
  const [titre, setTitre] = useState(preset?.titre || ''), [echeance, setEcheance] = useState(preset?.echeance || ''), [choix, setChoix] = useState(preset?.cles || []), [recherche, setRecherche] = useState('');
  const [theme, setTheme] = useState(preset?.theme || (preset ? 'tous' : classe.chapitres?.[0] && chapitreDe(classe.chapitres[0]) ? `chap:${classe.chapitres[0]}` : 'tous'));
  const [certains, setCertains] = useState(!!preset?.eleves?.length), [visés, setVisés] = useState(preset?.eleves || []);
  const [recherDev, setRecherDev] = useState(''), [tri, setTri] = useState('echeance'), [menu, setMenu] = useState(null);
  const [enParcours, setEnParcours] = useState(false), [texteParcours, setTexteParcours] = useState('');
  const lu = useMemo(() => (enParcours ? lireParcours(texteParcours) : null), [enParcours, texteParcours]);
  const [ouvert, setOuvert] = useState(!!preset), [erreur, setErreur] = useState(''), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false), [version, setVersion] = useState(0);
  const items = useMemo(() => catalogueDevoirs(), []);
  // Classe partagée : qui a donné quel devoir, et filtre « Les miens / Toute l'équipe » (audit UX, rang 25 ; rien dans les essais)
  const profs = useProfsClasse(classe.id, api === API_SERVEUR), equipe = profs.length >= 2;
  const [miens, setMiens] = useState(false);
  const qui = d => { if (!equipe) return null; const n = auteurDevoir(d, profs); return n ? (estMonDevoir(d, profs) ? 'donné par vous' : `donné par ${n}`) : null; };
  const par = useMemo(() => new Map(items.map(i => [i.cle, i])), [items]);

  useEffect(() => {
    let vivant = true;
    api.lire(classe.id).then(r => { if (vivant) { setDevoirs(r.liste); setDispo(r.dispo); setCible(r.cible); if (r.erreur) setErreur(r.erreur); } });
    return () => { vivant = false; };
  }, [classe.id, version, api]);

  const proteger = useCallback(async f => { setErreur(''); setMsg(''); setOccupe(true); try { await f(); } catch (e) { setErreur(e.message); } setOccupe(false); }, []);
  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return items.filter(i => garde(theme, i) && (!q || i.titre.toLowerCase().includes(q) || i.comp.toLowerCase().includes(q) || (i.atelier && codeSansEspace(i).includes(q.replace(/[\s'’]/g, '')))));
  }, [items, recherche, theme]);
  const cibles = certains && cible ? eleves.filter(e => visés.includes(e.user_id)) : eleves;
  const ajouter = liste => setChoix(c => [...c, ...liste.map(i => i.cle).filter(k => !c.includes(k))].slice(0, MAX_EXOS));
  const restants = useMemo(() => filtres.filter(i => i.comp !== 'REA'), [filtres]);
  const nonReussis = useMemo(() => nonReussisParAuMoinsUn(restants, cibles, lignes), [restants, cibles, lignes]);
  const bascule = cle => setChoix(c => (c.includes(cle) ? c.filter(x => x !== cle) : c.length < MAX_EXOS ? [...c, cle] : c));
  const [groupes] = useGroupes(api === API_SERVEUR ? classe.id : null);
  const groupeChoisi = groupes?.find(g => { const m = membresDe(g, eleves); return certains && m.length === visés.length && m.every(e => visés.includes(e.user_id)); })?.id;
  const basculeEleve = id => setVisés(v => (v.includes(id) ? v.filter(x => x !== id) : [...v, id]));
  const creer = e => {
    e.preventDefault();
    const cibles = certains && cible ? visés : null;
    proteger(async () => {
      await api.creer({ classe_id: classe.id, titre: titre.trim(), cles: lu ? lu.cles : choix, echeance: echeance || null, ...(cibles ? { eleves: cibles } : {}) });
      setTitre(''); setEcheance(''); setChoix([]); setTexteParcours(''); setEnParcours(false); setRecherche(''); setCertains(false); setVisés([]); setOuvert(false);
      setMsg(cibles ? `Devoir créé : ${cibles.length} élève${cibles.length > 1 ? 's le voient' : ' le voit'} dès la prochaine visite.` : 'Devoir créé : les élèves de la classe le voient dès leur prochaine visite.'); setVersion(v => v + 1);
    });
  };
  const supprimer = d => {
    if (!window.confirm(`Supprimer le devoir « ${d.titre} » ? Les élèves ne le verront plus (leurs résultats d’exercices ne sont pas touchés).`)) return;
    proteger(async () => { await api.supprimer(d.id); setMsg('Devoir supprimé.'); setVersion(v => v + 1); });
  };

  if (!dispo) {
    return <div style={{ ...styleBoite, fontSize: 14 }}><Pic n="pin"/><b>Devoirs</b> : disponibles après avoir exécuté <code>supabase/06-devoirs.sql</code> dans Supabase (SQL Editor → Run). Mode d’emploi dans <code>supabase/LISEZ-MOI.md</code>.</div>;
  }
  const maintenant = new Date();
  const ouvrirMenu = (e, items) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect(), clic = e.type === 'contextmenu';
    setMenu({ x: clic ? e.clientX : Math.max(8, r.right - 230), y: clic ? e.clientY : r.bottom, items });
  };
  const itemsTP = (d, brouillon) => [
    { t: 'Ouvrir', ic: 'external', on: () => ouvrirTP(d.id), cle: 'ouvrir' },
    sansCorrection && !brouillon && { t: d.sans_correction ? 'Me le rappeler' : 'Ne plus me le rappeler', ic: d.sans_correction ? 'bell' : 'eye', on: () => sansCorrection(d.id, !d.sans_correction), cle: 'rappel' },
    supprimerTP && '-',
    supprimerTP && { t: 'Supprimer', ic: 'trash', danger: true, on: () => supprimerTP(d), cle: 'supprimer' },
  ];
  const itemsSim = d => [
    estParcours(d) && { t: 'Imprimer la feuille des parcours', ic: 'printer', on: () => imprimerParcours(d, par), cle: 'imprimer' },
    { t: 'Supprimer', ic: 'trash', danger: true, on: () => supprimer(d), cle: 'supprimer' },
  ].filter(Boolean);
  const carteTP = d => {
    const brouillon = !d.publie_le, retard = d.echeance && new Date(d.echeance) < maintenant;
    const sa = Array.isArray(d.cles) && d.cles.length && !brouillon ? suiviClasse({ cles: d.cles, cree_le: d.cree_le }, eleves, lignes) : null;   // activités de simulation d'un devoir mixte
    const infos = [
      brouillon ? 'Brouillon' : `${d.rendus} / ${d.eleves} rendu${d.rendus > 1 ? 's' : ''}${d.corriges > 0 ? ` · ${d.corriges} corrigé${d.corriges > 1 ? 's' : ''}` : ''}`,
      d.echeance ? dateHeure(d.echeance) : 'Sans date limite',
      qui(d),
      Array.isArray(d.cles) && d.cles.length > 0 ? (sa ? `${sa.termines} / ${sa.effectif} ont fait les ${d.cles.length} activité${d.cles.length > 1 ? 's' : ''}` : `${d.cles.length} activité${d.cles.length > 1 ? 's' : ''} de simulation`) : null,
    ].filter(Boolean);
    return (
      <div key={`tp${d.id}`} className="dp-rang" data-devoir-tp-prof={d.id} onContextMenu={e => ouvrirMenu(e, itemsTP(d, brouillon))}>
        <div className="dp-haut">
          <b className="dp-titre">{d.titre}</b>
          <Etiquette type="tp" court />
          {d.sans_correction && <span className="dp-sans" data-sans-correction>sans correction</span>}
          <span style={{ flex: 1 }} />
          <button onClick={() => ouvrirTP(d.id)} data-ouvrir-devoir-tp={d.id} className="dp-lien">Ouvrir →</button>
          <button type="button" className="dp-plus" onClick={e => ouvrirMenu(e, itemsTP(d, brouillon))} aria-label={`Plus d’actions pour ${d.titre}`} title="Plus d’actions" data-plus-devoir={d.id}>⋮</button>
        </div>
        <div className="dp-meta" style={retard && !brouillon && !d.sans_correction ? { color: COULEURS.retard } : undefined}>{infos.join(' · ')}</div>
      </div>);
  };
  // Liste unique : échéances proches d'abord, devoirs sans date à la suite
  const ech = x => { const e = x.d.echeance; return e ? (x.nature === 'sim' ? (finEcheance(e) || new Date(e)).getTime() : new Date(e).getTime()) : Infinity; };
  const liste = [
    ...(filtre !== 'tp' ? (devoirs || []).map(d => ({ nature: 'sim', d })) : []),
    ...(filtre !== 'sim' ? (tp || []).map(d => ({ nature: 'tp', d })) : []),
  ].sort((a, b) => (ech(a) === ech(b) ? 0 : ech(a) < ech(b) ? -1 : 1));
  const sansAccent = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = sansAccent(recherDev.trim());
  const affichee = liste.filter(x => (!q || sansAccent(x.d.titre).includes(q)) && (!miens || estMonDevoir(x.d, profs)))
    .sort(tri === 'titre' ? (a, b) => a.d.titre.localeCompare(b.d.titre, 'fr') : tri === 'recent' ? (a, b) => new Date(b.d.cree_le || 0) - new Date(a.d.cree_le || 0) : () => 0);
  return (
    <div>
      {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 600, margin: '6px 0' }}><Pic n="ko"/>{erreur}</div>}
      {msg && <div role="status" style={{ color: '#15803d', fontWeight: 600, margin: '6px 0' }}><Pic n="ok"/>{msg}</div>}

      <style>{`
        .dp-barre { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 0 0 12px; }
        .sp-mode { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
        .sp-mode button { min-height: 40px; padding: 6px 14px; border-radius: 12px; border: 2px solid #cdd9e8; background: #fff; color: #0c1a2e; font: 700 14px Inter, system-ui, sans-serif; cursor: pointer; }
        .sp-mode button[aria-pressed="true"] { border-color: #0b4f94; background: #0b4f94; color: #fff; }
        .dp-nouveau { position: relative; margin-left: auto; }
        .dp-nouveau > summary { list-style: none; cursor: pointer; border: 0; border-radius: 12px; padding: 9px 16px; font: 800 14.5px Inter, system-ui, sans-serif; color: #3a2500; background: #f5a31a; display: inline-flex; align-items: center; gap: 6px; }
        .dp-nouveau > summary::-webkit-details-marker { display: none; }
        .dp-nouveau > summary:hover { background: #ffb83d; }
        .dp-nouveau-liste { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; min-width: 270px; background: #fff; border: 1px solid #d5dfeb; border-radius: 16px; padding: 6px; box-shadow: 0 10px 30px rgba(12,26,46,.12); display: flex; flex-direction: column; }
        .dp-nouveau-liste button { text-align: left; border: 0; background: transparent; border-radius: 10px; padding: 10px 12px; font: 700 14.5px Inter, system-ui, sans-serif; color: #0c1a2e; cursor: pointer; }
        .dp-nouveau-liste button small { display: block; font: 500 12.5px Inter, system-ui, sans-serif; color: #4a5b73; margin-top: 1px; }
        .dp-nouveau-liste button:hover { background: #eef4fb; }
        .dp-rang { background: #fff; border: 1px solid #e3eaf3; border-radius: 16px; padding: 12px 16px; margin-bottom: 8px; }
        .dp-haut { display: flex; gap: 6px 10px; align-items: center; flex-wrap: wrap; }
        .dp-titre { color: #0c1a2e; font-size: 15.5px; font-weight: 800; }
        .dp-meta { margin-top: 3px; font-size: 13px; color: #4a5b73; }
        .dp-lien { background: none; border: 0; padding: 0; color: #0b4f94; font: 700 13.5px Inter, system-ui, sans-serif; cursor: pointer; }
        .dp-lien:hover { text-decoration: underline; }
        .dp-discret { background: none; border: 0; padding: 0; color: #64748b; font: 600 12.5px Inter, system-ui, sans-serif; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        .dp-discret:hover { color: #0c1a2e; }
        .dp-plus { border: 0; background: transparent; border-radius: 999px; width: 34px; height: 34px; color: #475569; cursor: pointer; font: 700 20px/1 Inter, sans-serif; }
        .dp-plus:hover { background: rgba(15,23,42,.08); color: #0c1a2e; }
        .dp-outils { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 10px; }
        .dp-recherche { flex: 1 1 220px; min-height: 38px; border: 1px solid #cdd9e8; border-radius: 999px; padding: 0 14px; font: 500 14.5px Inter, system-ui, sans-serif; }
        .dp-tri { min-height: 38px; border: 1px solid #cdd9e8; border-radius: 999px; padding: 0 12px; background: #fff; font: 600 14px Inter, system-ui, sans-serif; color: #0c1a2e; }
        .dp-sans { font-size: 12px; font-weight: 600; color: #64748b; background: #f1f5f9; border-radius: 999px; padding: 1px 9px; }
      `}</style>
      {!simple && <div className="dp-barre">
        {typeof barre === 'function' ? barre(() => setOuvert(false)) : barre}
        {ouvrirTP
          ? <details className="dp-nouveau" data-nouveau-devoir>
            <summary><Pic n="plus"/>Nouveau devoir ▾</summary>
            <div className="dp-nouveau-liste">
              <button type="button" data-nouveau-sim="1" onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setEnParcours(false); setOuvert(true); }}>Devoir de simulation<small>Parcours et exercices, corrigés automatiquement</small></button>
              <button type="button" data-nouveau-parcours onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setEnParcours(true); setOuvert(true); }}>Préparer un contrôle (3 parcours)<small>Une liste d’exercices adaptée à chaque élève avant un DS</small></button>
              <button type="button" data-nouveau-tp="1" onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); ouvrirTP(null); }}>TP à rendre<small>Documents à compléter, corrigés par vous (ou pas)</small></button>
            </div>
          </details>
          : <><button type="button" data-nouveau-parcours onClick={() => { setEnParcours(true); setOuvert(true); }} style={{ ...styleBouton(false, '#0b4f94'), marginLeft: 'auto' }}>Préparer un contrôle (3 parcours)</button><button type="button" aria-expanded={ouvert} aria-controls="form-devoir" onClick={() => { setEnParcours(false); setOuvert(o => !o); }} data-nouveau-sim="1" style={styleBouton(true, '#0b4f94')}><Pic n="plus"/>Paramétrer un nouveau devoir</button></>}
        {admin && <button type="button" data-ouvrir-mode-emploi onClick={() => setModeEmploi(true)} title="Mode d’emploi : préparer un contrôle en 3 parcours" style={{ ...styleBouton(false, '#0b4f94'), display: 'inline-flex', alignItems: 'center', gap: 6 }}><Pic n="book"/>Comment préparer un contrôle ?</button>}
      </div>}
      {modeEmploi && <ModeEmploiDS fermer={fermerModeEmploi} />}
      {ouvert && <form id="form-devoir" onSubmit={creer} style={{ ...styleBoite, display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 10 }}>
        <div style={{ fontWeight: 800, color: KIT.txt }}>Nouveau devoir pour « {classe.nom} »</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label style={{ fontSize: 13, fontWeight: 700, flex: '1 1 240px' }}>Titre<br />
            <input value={titre} maxLength={80} onChange={e => setTitre(e.target.value)} placeholder="Révisions avant l’évaluation" style={{ ...champ, width: '100%' }} aria-label="Titre du devoir" /></label>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Date limite (facultative)<br />
            <input type="date" value={echeance} onChange={e => setEcheance(e.target.value)} style={champ} aria-label="Date limite" /></label>
        </div>
        {!simple && <div role="group" aria-label="Type de devoir" className="sp-mode" data-type-devoir>
          <button type="button" aria-pressed={!enParcours} onClick={() => setEnParcours(false)}>Une liste d’exercices</button>
          <button type="button" aria-pressed={enParcours} onClick={() => setEnParcours(true)} data-mode-parcours>Préparer un contrôle en 3 parcours</button>
        </div>}
        {enParcours ? <SaisieParcours texte={texteParcours} setTexte={setTexteParcours} classe={classe} /> : simple ? <div data-activites-simple>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Ce que les élèves devront faire ({choix.length} activité{choix.length > 1 ? "s" : ""})</div>
          <ol style={{ margin: 0, padding: '8px 12px 8px 30px', border: `1px solid ${KIT.bord}`, borderRadius: 8, background: '#fff', display: 'grid', gap: 4, fontSize: 14 }}>
            {choix.map(c => { const i = par.get(cleBase(c)); return i ? <li key={c}><b style={{ color: ROSE }}>{nomComp(i)}</b> · {i.titre}{niveauDeCle(c) && ` (niveau ${nomNiveau(c)})`}</li> : null; })}
          </ol>
        </div> : <>
        <div style={{ fontSize: 13, fontWeight: 700 }}>Exercices, défis et simulations ({choix.length} / {MAX_EXOS} choisis)</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={theme} onChange={e => setTheme(e.target.value)} aria-label="Thème" style={{ ...champ, flex: '0 1 380px' }}>
            <option value="tous">Tout le catalogue</option>
            {NIVEAUX_CHAPITRES.map(n => (
              <optgroup key={n.key} label={`Chapitres ${n.label}`}>
                {chapitresDuNiveau(n.key).map(c => <option key={c.id} value={`chap:${c.id}`}>{classe.chapitres?.includes(c.id) ? '★ ' : ''}{c.label}{classe.chapitres?.includes(c.id) ? ' (chapitre en cours)' : ''}</option>)}
              </optgroup>))}
            <optgroup label="Thèmes d’exercices">
              {ORDRE_DOMAINES.map(d => <option key={d} value={d}>{d}</option>)}
            </optgroup>
            <optgroup label="Autres">
              {FILTRES_SPECIAUX.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </optgroup>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" data-ajouter-tout style={styleBouton(false, '#475569')} disabled={restants.length === 0 || choix.length >= MAX_EXOS} onClick={() => ajouter(restants)}><Pic n="plus"/>Tout ajouter ({restants.length})</button>
          <button type="button" data-ajouter-non-reussis style={styleBouton(false, '#475569')} disabled={nonReussis.length === 0 || choix.length >= MAX_EXOS} onClick={() => ajouter(nonReussis)}><Pic n="plus"/>Seulement ce qui n’est pas réussi par tous ({nonReussis.length})</button>
          {choix.length > 0 && <button type="button" style={styleBouton(false, '#b91c1c')} onClick={() => setChoix([])}>Vider la sélection</button>}
          <span style={{ fontSize: 12.5, color: KIT.txt2 }}>S’applique à la liste affichée (calculs REA exclus), dans la limite de {MAX_EXOS}.</span>
        </div>
        <input value={recherche} onChange={e => setRecherche(e.target.value)} placeholder="Chercher (mot du titre, code comme VAL181, ANA101, SAPP15, ou ANA, REA, DÉFI…)" style={champ} aria-label="Chercher un exercice" />
        <div style={{ maxHeight: 380, overflowY: 'auto', border: `1px solid ${KIT.bord}`, borderRadius: 8, background: '#fff' }}>
          {filtres.length === 0 && <div style={{ padding: 10, fontSize: 13.5, color: KIT.txt2 }}>Aucun résultat.</div>}
          {filtres.map(i => { const coche = choix.includes(i.cle); return (
            <div key={i.cle} data-ligne-catalogue={i.cle} style={{ display: 'flex', alignItems: 'stretch', background: coche ? '#eaf2fb' : 'transparent', borderBottom: `1px solid ${KIT.bord}` }}>
              <label style={{ flex: 1, minWidth: 0, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '5px 9px', fontSize: 13.5, cursor: 'pointer' }}>
                <input type="checkbox" checked={coche} disabled={!coche && choix.length >= MAX_EXOS} onChange={() => bascule(i.cle)} style={{ marginTop: 3, accentColor: '#0b4f94' }} />
                <span><b style={{ color: ROSE }}>{nomComp(i)}</b> · {i.titre}{i.atelier && <CodeExo cle={`${i.atelier}:${i.ex}`} />}{i.comp === 'SIM' && <span style={{ color: KIT.txt2 }}>{noteSim(i)}</span>}</span>
              </label>
              <a href={urlActivite(i)} target="_blank" rel="noopener noreferrer" data-apercu-activite={i.cle}
                title={`Voir ${i.atelier ? 'cet exercice' : i.comp === 'DÉFI' ? 'cette simulation et son défi' : 'cette simulation'} dans un nouvel onglet, comme le verront les élèves`}
                aria-label={`Voir « ${i.titre} » dans un nouvel onglet`}
                style={{ flex: '0 0 auto', alignSelf: 'center', margin: '0 8px', padding: '3px 10px', borderRadius: 999, border: `1px solid ${KIT.bord}`, background: '#fff', color: ROSE, font: '700 12.5px Inter, system-ui, sans-serif', textDecoration: 'none', whiteSpace: 'nowrap' }}>Aperçu ↗</a>
            </div>); })}
        </div>
        {choix.length > 0 && <div style={{ fontSize: 13, color: KIT.txt2 }}>Choisis : {choix.map((c, n) => { const i = par.get(cleBase(c)); return (
          <span key={c}>{n > 0 && ' · '}{i?.titre || c}{i?.montage && <ChoixNiveau cle={c} onChange={k => setChoix(l => l.map(x => (x === c ? k : x)))}/>}{i && <> <a href={urlActivite(i)} target="_blank" rel="noopener noreferrer" data-apercu-choisi={c} title="Voir dans un nouvel onglet" aria-label={`Voir « ${i.titre} » dans un nouvel onglet`} style={{ color: ROSE, fontWeight: 700, textDecoration: 'none' }}>↗</a></>}</span>); })}</div>}
        </>}
        {simple ? <>
          <div data-pour-qui-simple style={{ fontSize: 14 }}>Pour : <b>{certains && cible ? `${visés.length} élèves choisis` : `toute la classe (${eleves.length})`}</b></div>
          <div style={{ fontSize: 12.5, color: KIT.txt2 }}>Un exercice compte comme <b>fait</b> s’il est <b>réussi après la création du devoir</b>.</div>
        </> : <>
        <div style={{ fontSize: 13, fontWeight: 700 }}>Pour qui ?</div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 14 }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="radio" name="pour-qui" checked={!certains} onChange={() => setCertains(false)} style={{ accentColor: '#0b4f94' }} />Toute la classe ({eleves.length})</label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', opacity: cible ? 1 : 0.55 }}><input type="radio" name="pour-qui" checked={certains && cible} disabled={!cible} onChange={() => setCertains(true)} style={{ accentColor: '#0b4f94' }} />Certains élèves seulement</label>
        </div>
        {cible && <ChoixGroupe groupes={groupes} eleves={eleves} valeur={groupeChoisi} onChoisir={(g, ids) => { setCertains(true); setVisés(ids); }} libelle="Ou un groupe :"/>}
        {!cible && <div style={{ fontSize: 12.5, color: KIT.txt2 }}>Cibler des élèves : disponible après avoir exécuté <code>supabase/07-chapitre-et-ciblage.sql</code> dans Supabase.</div>}
        {certains && cible && (
          <div role="group" aria-label="Élèves visés" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {eleves.map(e => { const on = visés.includes(e.user_id); return (
              <label key={e.user_id} style={{ display: 'inline-flex', gap: 5, alignItems: 'center', padding: '3px 9px', borderRadius: 999, border: `1px solid ${on ? ROSE : KIT.bord}`, background: on ? '#eaf2fb' : '#fff', fontSize: 13.5, cursor: 'pointer' }}>
                <input type="checkbox" checked={on} onChange={() => basculeEleve(e.user_id)} style={{ accentColor: '#0b4f94' }} />{nomAffiche(carnetD, e.identifiant)}
              </label>); })}
          </div>)}
        <div style={{ fontSize: 12.5, color: KIT.txt2 }}>Un exercice compte comme <b>fait</b> s’il est <b>réussi après la création du devoir</b> (un exercice réussi avant doit donc être refait : pratique pour des révisions). Une <b>simulation</b> compte comme <b>faite</b> quand l’élève a atteint le <b>bilan de chaque parcours guidé</b> de la simulation <b>et</b> un défi réussi quand le site suit les défis de la simulation (c’est le cas de certaines seulement ; pour les autres, le parcours guidé seul est vérifié) : c’est mesuré dans le navigateur de l’élève, donc une aide à l’organisation et non une preuve.</div>
        </>}
        <div><button type="submit" data-creer-devoir style={styleBouton(true, '#16a34a')} disabled={occupe || !titre.trim() || (lu ? lu.erreurs.length > 0 || lu.cles.length === 0 : choix.length === 0) || (certains && cible && visés.length === 0)}>Créer le devoir</button></div>
      </form>}

      {devoirs === null && <div style={{ color: KIT.txt2 }}>Chargement…</div>}
      {devoirs && !simple && liste.length >= 4 && <div className="dp-outils" data-outils-devoirs>
        <input type="search" value={recherDev} onChange={e => setRecherDev(e.target.value)} placeholder="Chercher un devoir…" aria-label="Chercher un devoir" data-recherche-devoirs className="dp-recherche"/>
        <select value={tri} onChange={e => setTri(e.target.value)} aria-label="Trier les devoirs" data-tri-devoirs className="dp-tri">
          <option value="echeance">Date limite proche d’abord</option><option value="recent">Plus récents d’abord</option><option value="titre">Titre (A → Z)</option></select>
      </div>}
      {devoirs && equipe && liste.length > 0 && <div className="sp-mode" role="group" aria-label="Devoirs de qui ?" data-filtre-equipe style={{ margin: '0 0 10px' }}>
        <button type="button" aria-pressed={!miens} onClick={() => setMiens(false)} data-equipe-tous>Toute l’équipe</button>
        <button type="button" aria-pressed={miens} onClick={() => setMiens(true)} data-equipe-miens>Les miens</button>
      </div>}
      {devoirs && miens && affichee.length === 0 && liste.length > 0 && <div style={{ ...styleBoite, fontSize: 14 }}>Vous n’avez pas encore donné de devoir à cette classe.</div>}
      {devoirs && q && affichee.length === 0 && liste.length > 0 && <div style={{ ...styleBoite, fontSize: 14 }}>Aucun devoir ne correspond à « {recherDev} ».</div>}
      {devoirs && liste.length === 0 && <div style={{ ...styleBoite, fontSize: 14 }}>{filtre === 'tous' ? 'Aucun devoir pour cette classe pour l’instant.' : 'Aucun devoir de ce type pour cette classe.'}</div>}
      {affichee.map(({ nature, d }) => {
        if (nature === 'tp') return carteTP(d);
        const s = suiviClasse(d, eleves, lignes), fin = finEcheance(d.echeance), info = infoEcheance(d.echeance, maintenant, false);
        return (
          <div key={d.id} className="dp-rang" data-devoir-sim-prof={d.id} onContextMenu={e => ouvrirMenu(e, itemsSim(d))}>
            <div className="dp-haut">
              <b className="dp-titre">{d.titre}{estParcours(d) && <span style={{ fontSize: 12.5, fontWeight: 700, color: KIT.txt2 }}> · 3 parcours</span>}{Array.isArray(d.eleves) && <span style={{ fontSize: 12.5, fontWeight: 700, color: KIT.txt2 }}> · <Pic n="users"/> ciblé : {d.eleves.length} élève{d.eleves.length > 1 ? 's' : ''}</span>}</b>
              <Etiquette type="sim" court />
              <span style={{ flex: 1 }} />
              <button type="button" className="dp-plus" onClick={e => ouvrirMenu(e, itemsSim(d))} disabled={occupe} aria-label={`Plus d’actions pour ${d.titre}`} title="Plus d’actions" data-plus-devoir={d.id}>⋮</button>
            </div>
            <div className="dp-meta"><span style={{ color: COULEURS[info.ton], fontWeight: 700 }}>{fin ? `${fin.toLocaleDateString('fr-FR')} · ` : ''}{info.texte}</span> · <b>{s.termines}</b> / {s.effectif} élève{s.effectif > 1 ? 's' : ''} ont {estParcours(d) ? 'fini le parcours C' : 'tout fait'}{qui(d) ? ` · ${qui(d)}` : ''}</div>
            <details style={{ marginTop: 6 }} open={suiviOuvert || undefined} data-suivi-devoir>
              <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#0b4f94' }}>Voir qui a fait quoi</summary>
              <div style={{ overflowX: 'auto', marginTop: 6, ...(simple ? { maxHeight: 280, overflowY: 'auto' } : {}) }}>
                {estParcours(d) ? <SuiviParcours d={d} eleves={s.parEleve.map(x => x.eleve)} lignes={lignes} carnet={carnetD} /> : <table style={{ borderCollapse: 'collapse', fontSize: 13.5 }}>
                  <thead><tr><th style={{ padding: '4px 8px', textAlign: 'left', color: KIT.txt2 }}>Élève</th>
                    {d.cles.map((c, i) => <th key={c} title={par.get(cleBase(c))?.titre || c} style={{ padding: '4px 8px', color: KIT.txt2 }}>{i + 1}</th>)}
                    <th style={{ padding: '4px 8px', color: KIT.txt2 }}>Total</th></tr></thead>
                  <tbody>{s.parEleve.map(x => (
                    <tr key={x.eleve.user_id} style={{ borderTop: `1px solid ${KIT.bord}` }}>
                      <td style={{ padding: '4px 8px', whiteSpace: 'nowrap' }}>{nomAffiche(carnetD, x.eleve.identifiant)}</td>
                      {x.faits.map((f, i) => <td key={i} style={{ padding: '4px 8px', textAlign: 'center' }}>{f ? <><Pic n="ok"/></> : '·'}</td>)}
                      <td style={{ padding: '4px 8px', textAlign: 'center', fontWeight: 700, color: x.termine ? '#15803d' : KIT.txt }}>{x.nb}/{x.total}</td>
                    </tr>))}</tbody>
                </table>}
              </div>
              {!estParcours(d) && <ol style={{ fontSize: 13, color: KIT.txt2, margin: '8px 0 0', paddingLeft: 20 }}>{d.cles.map(c => <li key={c}>{par.get(cleBase(c))?.titre || c}{niveauDeCle(c) && ` (niveau ${nomNiveau(c)})`}</li>)}</ol>}
            </details>
            {estParcours(d) && <details style={{ marginTop: 6 }} data-cahiers>
              <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#0b4f94' }}>Parcours sur papier (à photocopier ou à mettre en PDF)</summary>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>{['a', 'b', 'c'].map(p => <BoutonCahier key={p} d={d} p={p} par={par} />)}</div>
            </details>}
            {estParcours(d) && <details style={{ marginTop: 6 }} data-a-reprendre>
              <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#0b4f94' }}>À reprendre en classe avant le contrôle</summary>
              <DifficultesParcours d={d} eleves={s.parEleve.map(x => x.eleve)} lignes={lignes} carnet={carnetD} par={par} />
            </details>}
            {estParcours(d) && <details style={{ marginTop: 6 }} data-apres-ds>
              <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#0b4f94' }}>Après le DS : la préparation a-t-elle servi ?</summary>
              <BilanDS d={d} eleves={s.parEleve.map(x => x.eleve)} lignes={lignes} />
            </details>}
          </div>);
      })}
      {menu && <MenuContexte x={menu.x} y={menu.y} items={menu.items} fermer={() => setMenu(null)}/>}
    </div>);
}
