import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { Pic } from '../Pictos';
import { getSession, estProf, useSession } from "../serveur";
import { API, COURS, MODES, NOM_OUTIL } from "../grapheurClasse";
import { aller } from "../ouvertureFenetre";
import { dateHeure, enRetard, versChampDate, depuisChampDate } from "../devoirsClasse";
import { etatEleve, LIBELLE_ETAT, COULEUR_ETAT, resumeEleves, etatCopie, cibles, publiable, FILTRES, filtrer } from "../coursDevoirs";
import "./Grapheur.css";
import "./MaClasse.css";

// ====================================================
//  MA CLASSE (professeur) : des devoirs « à la Google Classroom », en mieux (supabase/43-classe-devoirs.sql).
//  • À gauche, mes classes ; au centre, les devoirs de la classe (brouillons et publiés) sous forme de cartes.
//  • Un devoir : titre, consigne, date limite, élèves (toute la classe ou quelques-uns) et des documents pris dans « Mes documents »,
//    chacun avec son mode : lecture seule (toujours à jour), une copie par élève, ou modifiable par tous.
//  • « Travaux des élèves » : un tableau élève × document, l'ouverture d'une copie en direct, un retour (commentaire + niveau) et « renvoyer pour correction ».
//  Hypothèses : rien n'est visible des élèves tant que le devoir n'est pas publié ; le niveau est un texte libre (« A », « 14/20 », « Acquis »).
// ====================================================
const Visionneuse = lazy(() => import('./GrapheurEleveProf').then(m => ({ default: m.Visionneuse })));
const OUTILS = ['tableur', 'texte', 'grapheur'], ICONE = { grapheur: 'chartup', tableur: 'calc', texte: 'pencil' };
const ICONE_MODE = { lecture: 'eye', copie: 'user', commun: 'users' };
const CLE_CLASSE = 'ma-classe-courante-v1';
const lireCle = () => { try { return localStorage.getItem(CLE_CLASSE); } catch { return null; } };
const ecrireCle = v => { try { localStorage.setItem(CLE_CLASSE, v); } catch { /* stockage indisponible */ } };
const message = e => (e && e.message) || 'Action impossible pour le moment : réessayez dans un instant.';

function Pastille({ etat }) {
  return <span className="mc-pastille" style={{ color: COULEUR_ETAT[etat], borderColor: COULEUR_ETAT[etat] }}>{LIBELLE_ETAT[etat]}</span>;
}

// ── Liste des devoirs d'une classe ─────────────────────────────────────────
function ListeDevoirs({ classe, ouvrir }) {
  const [devoirs, setDevoirs] = useState(undefined), [erreur, setErreur] = useState('');
  const supprimer = async d => {
    if (!window.confirm(`Supprimer le devoir « ${d.titre} » ? Les copies des élèves restent dans leurs comptes, mais le devoir disparaît.`)) return;
    setErreur('');
    try { await COURS.supprimer(d.id); setDevoirs(l => (l || []).filter(x => x.id !== d.id)); } catch (e) { setErreur(message(e)); }
  };
  useEffect(() => {
    let vivant = true;
    COURS.devoirs(classe.id).then(d => { if (vivant) { setDevoirs(d || []); setErreur(''); } }).catch(e => { if (vivant) { setDevoirs([]); setErreur(message(e)); } });
    return () => { vivant = false; };
  }, [classe.id]);
  return <div data-liste-devoirs="1">
    <div className="mc-entete-liste">
      <h3 style={{ margin: 0 }}>{classe.nom}</h3>
      <button onClick={() => ouvrir(null)} className="mc-bouton-principal" data-nouveau-devoir="1"><Pic n="plus"/>Nouveau devoir</button>
    </div>
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
    {devoirs === undefined && <div className="gr-note">Chargement…</div>}
    {devoirs && devoirs.length === 0 && !erreur && <div className="mc-vide">
      <p><b>Aucun devoir pour cette classe.</b></p>
      <p className="gr-note">« Nouveau devoir » : donnez un titre et une consigne, ajoutez des documents de « Mes documents » en choisissant pour chacun « lecture seule », « une copie par élève » ou « modifiable par tous », puis publiez.</p>
    </div>}
    {devoirs && devoirs.length > 0 && <ul className="mc-cartes">{devoirs.map(d => {
      const brouillon = !d.publie_le, retard = d.echeance && new Date(d.echeance) < new Date();
      return <li key={d.id}>
        <button className={`mc-carte${brouillon ? ' mc-brouillon' : ''}`} onClick={() => ouvrir(d.id)} data-devoir={d.id}>
          <span className="mc-carte-haut">
            <b className="mc-carte-titre">{d.titre}</b>
            {brouillon ? <span className="mc-etiquette">Brouillon</span> : <span className="mc-compteur" title="Rendus / élèves concernés">{d.rendus}/{d.eleves} rendu{d.rendus > 1 ? 's' : ''}</span>}
          </span>
          <span className="mc-carte-meta">
            {d.echeance ? <span style={{ color: retard && !brouillon ? '#b91c1c' : undefined }}><Pic n="calendar"/>{dateHeure(d.echeance)}</span> : <span>Sans date limite</span>}
            <span>· {d.toute_classe ? 'toute la classe' : `${d.eleves} élève${d.eleves > 1 ? 's' : ''}`}</span>
            {!brouillon && typeof d.commences === 'number' && <span data-commences="1" title="Élèves qui ont ouvert au moins un document du devoir">· commencé par {d.commences}/{d.eleves}</span>}
            {d.corriges > 0 && <span>· {d.corriges} corrigé{d.corriges > 1 ? 's' : ''}</span>}
          </span>
          {d.docs.length > 0 && <span className="mc-carte-docs">{d.docs.map(x => <span key={x.id} className="mc-mini-doc" title={MODES[x.mode].nom}><Pic n={ICONE[x.outil]}/> {x.titre} <span aria-hidden="true"><Pic n={ICONE_MODE[x.mode]}/></span></span>)}</span>}
        </button>
        <div className="mc-actions-carte">
          <button onClick={() => ouvrir(d.id)} className="mc-lien" data-modifier-devoir={d.id}><Pic n="pencil"/>Modifier</button>
          <button onClick={() => supprimer(d)} className="mc-lien mc-rouge" data-supprimer-carte={d.id} aria-label={`Supprimer le devoir ${d.titre}`}><Pic n="trash"/>Supprimer</button>
        </div>
      </li>;
    })}</ul>}
  </div>;
}

// ── Choisir un document à ajouter (mes documents, tous outils) ────────────
function ChoixDocument({ dejaLa, ajouter, fermer }) {
  const [docs, setDocs] = useState(undefined), [mode, setMode] = useState('copie'), [filtre, setFiltre] = useState('');
  useEffect(() => {
    let vivant = true;
    Promise.all(OUTILS.map(o => Promise.resolve(API.documents(o)).then(l => (l || []).filter(f => f.moi_proprio && !f.devoir).map(f => ({ ...f, outil: o }))).catch(() => [])))
      .then(t => { if (vivant) setDocs(t.flat().sort((a, b) => new Date(b.maj) - new Date(a.maj))); });
    return () => { vivant = false; };
  }, []);
  const visibles = (docs || []).filter(f => f.titre.toLowerCase().includes(filtre.trim().toLowerCase()));
  return <div className="mc-choix" role="dialog" aria-label="Ajouter un document" data-choix-document="1">
    <div className="mc-choix-haut"><b>Ajouter un de mes documents</b><button onClick={fermer} className="mc-x" aria-label="Fermer">×</button></div>
    <ChoixMode mode={mode} setMode={setMode} nom="mode-ajout"/>
    <input type="search" value={filtre} onChange={e => setFiltre(e.target.value)} placeholder="Rechercher un document…" className="mc-champ" aria-label="Rechercher un document"/>
    {docs === undefined && <div className="gr-note">Chargement de vos documents…</div>}
    {docs && docs.length === 0 && <p className="gr-note">Vous n’avez encore aucun document : créez-le d’abord dans le Tableur, le Texte ou le Grapheur, puis revenez ici.</p>}
    <ul className="mc-choix-liste">{visibles.map(f => {
      const pris = dejaLa.includes(f.id);
      return <li key={f.id}><button disabled={pris} onClick={() => ajouter(f, mode)} data-choisir={f.id}>
        <span aria-hidden="true"><Pic n={ICONE[f.outil]}/></span> <b>{f.titre}</b> <span className="gr-note">{NOM_OUTIL[f.outil]} · {new Date(f.maj).toLocaleDateString('fr-FR')}{pris ? ' · déjà dans le devoir' : ''}</span>
      </button></li>;
    })}</ul>
  </div>;
}

// Trois pastilles de mode + la phrase d'aide du mode choisi
function ChoixMode({ mode, setMode, nom, verrou }) {
  return <div className="mc-modes" role="radiogroup" aria-label="Ce que font les élèves avec ce document">
    {Object.entries(MODES).map(([k, m]) => <label key={k} className={`mc-mode${mode === k ? ' mc-mode-actif' : ''}${verrou && mode !== k ? ' mc-mode-off' : ''}`} title={m.aide}>
      <input type="radio" name={nom} value={k} checked={mode === k} disabled={verrou && mode !== k} onChange={() => setMode(k)}/>
      <span aria-hidden="true"><Pic n={ICONE_MODE[k]}/></span> {m.nom}
    </label>)}
    <span className="mc-aide">{MODES[mode].aide}{verrou ? ' (des élèves y travaillent déjà : mode figé)' : ''}</span>
  </div>;
}

// ── Fiche d'un devoir : préparation + travaux des élèves ───────────────────
function FicheDevoir({ classe, idInitial, retour }) {
  const [id, setId] = useState(idInitial), [detail, setDetail] = useState(null), [eleves, setEleves] = useState(null);
  const [f, setF] = useState({ titre: '', consigne: '', echeance: '', toute: true, choisis: [] }), [modifie, setModifie] = useState(false);
  const [onglet, setOnglet] = useState('devoir'), [choix, setChoix] = useState(false), [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState(''), [info, setInfo] = useState('');
  const charger = useCallback(async (cle = id) => {
    if (!cle) return;
    try {
      const d = await COURS.detail(cle);
      if (!d) { setErreur('Ce devoir n’existe plus.'); return; }
      setDetail(d);
      return d;
    } catch (e) { setErreur(message(e)); }
  }, [id]);
  useEffect(() => {
    let vivant = true;
    COURS.eleves(classe.id).then(l => { if (vivant) setEleves(l || []); }).catch(() => { if (vivant) setEleves([]); });
    if (idInitial) COURS.detail(idInitial).then(d => {
      if (!vivant || !d) return;
      setDetail(d);
      setF({ titre: d.titre, consigne: d.consigne || '', echeance: versChampDate(d.echeance), toute: !d.cibles, choisis: d.cibles || [] });
      if (d.publie_le) setOnglet('travaux');
    }).catch(e => { if (vivant) setErreur(message(e)); });
    return () => { vivant = false; };
  }, [classe.id, idInitial]);
  const maj = (k, v) => { setF(x => ({ ...x, [k]: v })); setModifie(true); };
  const agir = async (fn, ok) => {
    setErreur(''); setInfo(''); setOccupe(true);
    try { const r = await fn(); if (ok) setInfo(ok); return r; } catch (e) { setErreur(message(e)); return undefined; } finally { setOccupe(false); }
  };
  // enregistre la préparation (crée le devoir la première fois) ; renvoie l'identifiant
  const sauver = async () => {
    if (!f.titre.trim()) { setErreur('Donnez un titre au devoir.'); return null; }
    if (!f.toute && f.choisis.length === 0) { setErreur('Cochez au moins un élève (ou choisissez « toute la classe »).'); return null; }
    const c = cibles(f.toute, f.choisis), ech = depuisChampDate(f.echeance);
    let cle = id;
    if (!cle) { cle = await COURS.creer(classe.id, f.titre.trim(), f.consigne, ech, c); setId(cle); }
    else await COURS.modifier(cle, f.titre.trim(), f.consigne, ech, c);
    setModifie(false);
    await charger(cle);
    return cle;
  };
  const enregistrer = () => agir(sauver, 'Enregistré.');
  const ajouter = (doc, mode) => agir(async () => { const cle = await sauver(); if (!cle) return; await COURS.docAjouter(cle, doc.id, mode); setChoix(false); await charger(cle); }, `« ${doc.titre} » ajouté.`);
  const changerMode = (x, mode) => agir(async () => { await COURS.docMode(x.id, mode); await charger(); });
  const retirerDoc = x => { if (window.confirm(`Retirer « ${x.titre} » du devoir ?${x.mode === 'copie' ? ' Les copies déjà commencées restent dans les comptes des élèves.' : ''}`)) agir(async () => { await COURS.docRetirer(x.id); await charger(); }); };
  const monter = (i, sens) => agir(async () => { const ids = detail.docs.map(x => x.id); const j = i + sens; [ids[i], ids[j]] = [ids[j], ids[i]]; await COURS.docOrdre(id, ids); await charger(); });
  const publier = () => agir(async () => {
    if (!publiable(f.consigne, detail?.docs)) throw new Error('Ajoutez une consigne ou au moins un document avant de publier.');
    const cle = await sauver(); if (!cle) return;
    await COURS.publier(cle, true); await charger(cle); setOnglet('travaux');
  }, 'Devoir publié : les élèves concernés le voient.');
  const depublier = () => agir(async () => { await COURS.publier(id, false); await charger(); setOnglet('devoir'); }, 'Le devoir est redevenu un brouillon (les élèves ne le voient plus).');
  const supprimer = () => { if (window.confirm(`Supprimer le devoir « ${f.titre} » ? Les copies des élèves restent dans leurs comptes, mais le devoir disparaît.`)) agir(async () => { await COURS.supprimer(id); retour(); }); };
  const quitter = () => { if (!modifie || window.confirm('Des modifications ne sont pas enregistrées. Quitter quand même ?')) retour(); };

  const publie = !!detail?.publie_le, docs = detail?.docs || [];
  const verrou = x => !!x.commun || (detail?.eleves || []).some(e => e.copies && e.copies[x.id]);
  return <div className="mc-fiche" data-fiche-devoir={id || 'nouveau'}>
    <div className="mc-fiche-haut">
      <button onClick={quitter} className="mc-lien" data-retour-classe="1"><Pic n="chevron" style={{ transform: 'rotate(90deg)' }}/>{classe.nom}</button>
      <span className={publie ? 'mc-etat-publie' : 'mc-etiquette'}>{publie ? `Publié le ${dateHeure(detail.publie_le)}` : 'Brouillon'}</span>
      <span style={{ flex: 1 }}/>
      {id && <button onClick={supprimer} disabled={occupe} className="mc-bouton mc-rouge" data-supprimer-haut="1"><Pic n="trash"/>Supprimer ce devoir</button>}
    </div>
    {id && <div className="mc-onglets" role="tablist">
      <button role="tab" aria-selected={onglet === 'devoir'} onClick={() => setOnglet('devoir')} className={onglet === 'devoir' ? 'mc-onglet-actif' : ''}>Devoir</button>
      <button role="tab" aria-selected={onglet === 'travaux'} onClick={() => setOnglet('travaux')} className={onglet === 'travaux' ? 'mc-onglet-actif' : ''} data-onglet-travaux="1">
        Travaux des élèves{detail?.eleves ? ` (${resumeEleves(detail.eleves).rendu + resumeEleves(detail.eleves).corrige}/${detail.eleves.length})` : ''}</button>
    </div>}
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
    {info && <div className="gr-statut" role="status"><Pic n="ok"/>{info}</div>}

    {onglet === 'devoir' && <div className="mc-prep">
      <label className="mc-etiquette-champ">Titre
        <input value={f.titre} onChange={e => maj('titre', e.target.value)} maxLength={120} className="mc-champ mc-titre" placeholder="Ex. : TP titrage — exploitation" data-champ-titre="1"/></label>
      <label className="mc-etiquette-champ"><span>Consigne <span className="gr-note">(facultative)</span></span>
        <textarea value={f.consigne} onChange={e => maj('consigne', e.target.value)} maxLength={4000} rows={4} className="mc-champ" placeholder="Ce que les élèves doivent faire…" data-champ-consigne="1"/></label>
      <div className="mc-ligne">
        <label className="mc-etiquette-champ"><span>Date limite <span className="gr-note">(facultative)</span></span>
          <input type="datetime-local" value={f.echeance} onChange={e => maj('echeance', e.target.value)} className="mc-champ" data-champ-echeance="1"/></label>
        <fieldset className="mc-pour">
          <legend>Pour</legend>
          <label><input type="radio" name="pour" checked={f.toute} onChange={() => maj('toute', true)}/> Toute la classe{eleves ? ` (${eleves.length})` : ''}</label>
          <label><input type="radio" name="pour" checked={!f.toute} onChange={() => maj('toute', false)} data-certains="1"/> Certains élèves{!f.toute ? ` (${f.choisis.length})` : ''}</label>
        </fieldset>
      </div>
      {!f.toute && <div className="mc-eleves" data-liste-eleves="1">
        <div className="gr-ligne-btn">
          <button onClick={() => maj('choisis', (eleves || []).map(e => e.eleve))} className="mc-lien">Tout cocher</button>
          <button onClick={() => maj('choisis', [])} className="mc-lien">Tout décocher</button></div>
        {(eleves || []).length === 0 ? <p className="gr-note">Aucun élève dans cette classe.</p> :
          <div className="mc-cases">{eleves.map(e => <label key={e.eleve}><input type="checkbox" checked={f.choisis.includes(e.eleve)} data-eleve={e.identifiant}
            onChange={ev => maj('choisis', ev.target.checked ? [...f.choisis, e.eleve] : f.choisis.filter(x => x !== e.eleve))}/> {e.identifiant}</label>)}</div>}
      </div>}

      <h4 className="mc-sous-titre">Documents <span className="gr-note">({docs.length}/10)</span></h4>
      {docs.length === 0 && <p className="gr-note">Aucun document : le devoir peut n’être qu’une consigne, ou contenir jusqu’à 10 documents de « Mes documents ».</p>}
      <ul className="mc-docs">{docs.map((x, i) => <li key={x.id} className="mc-doc" data-doc={x.id}>
        <div className="mc-doc-haut">
          <span aria-hidden="true" className="mc-doc-icone"><Pic n={ICONE[x.outil]}/></span>
          <b className="mc-doc-titre">{x.titre}</b>
          <span className="gr-note">{NOM_OUTIL[x.outil]}{!x.source_existe ? ' · document d’origine supprimé (version enregistrée)' : ''}</span>
          <span className="mc-doc-actions">
            {(x.commun || x.source) && <button onClick={() => aller(x.outil, x.commun || x.source)} className="mc-lien" title={x.commun ? 'Ouvrir le document commun (celui que modifient les élèves)' : 'Ouvrir et modifier mon document'}>Ouvrir{x.commun ? ' le commun' : ''}</button>}
            <button onClick={() => monter(i, -1)} disabled={i === 0 || occupe} className="mc-lien" aria-label={`Monter ${x.titre}`}><Pic n="chevron" style={{ transform: 'rotate(180deg)', margin: 0 }}/></button>
            <button onClick={() => monter(i, 1)} disabled={i === docs.length - 1 || occupe} className="mc-lien" aria-label={`Descendre ${x.titre}`}><Pic n="chevron" style={{ transform: 'rotate(0deg)', margin: 0 }}/></button>
            <button onClick={() => retirerDoc(x)} className="mc-lien mc-rouge" aria-label={`Retirer ${x.titre}`}>Retirer</button>
          </span>
        </div>
        <ChoixMode mode={x.mode} setMode={m => changerMode(x, m)} nom={`mode-${x.id}`} verrou={verrou(x)}/>
      </li>)}</ul>
      {docs.length < 10 && !choix && <button onClick={() => setChoix(true)} className="mc-ajouter" data-ajouter-doc="1"><Pic n="plus"/>Ajouter un document</button>}
      {choix && <ChoixDocument dejaLa={docs.map(x => x.source)} ajouter={ajouter} fermer={() => setChoix(false)}/>}

      <div className="mc-barre-actions">
        <button onClick={enregistrer} disabled={occupe} className="mc-bouton" data-enregistrer="1">{modifie ? 'Enregistrer' : 'Enregistré'}</button>
        {!publie && <button onClick={publier} disabled={occupe} className="mc-bouton-principal" data-publier="1">Publier pour les élèves</button>}
        {publie && modifie && <span className="gr-note">Les élèves verront les changements dès l’enregistrement.</span>}
        <span style={{ flex: 1 }}/>
        {publie && <button onClick={depublier} disabled={occupe} className="mc-lien">Repasser en brouillon</button>}
      </div>
    </div>}

    {onglet === 'travaux' && detail && <Travaux detail={detail} recharger={() => charger()}/>}
  </div>;
}

// ── Travaux des élèves : tableau élève × document, copie ouverte, retour ───
function Travaux({ detail, recharger }) {
  const [filtre, setFiltre] = useState('tous'), [vue, setVue] = useState(null), [retourDe, setRetourDe] = useState(null);
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) recharger(); }, 15000); return () => clearInterval(t); }, [recharger]);
  const copies = detail.docs.filter(x => x.mode === 'copie'), autres = detail.docs.filter(x => x.mode !== 'copie');
  const r = resumeEleves(detail.eleves), visibles = filtrer(detail.eleves, filtre);
  if (!detail.publie_le) return <div className="mc-vide"><p>Le devoir est encore un brouillon : publiez-le pour que les élèves le reçoivent.</p></div>;
  const ouverte = vue && detail.eleves.find(e => e.eleve === vue.eleve);
  return <div className="mc-travaux" data-travaux="1">
    <div className="mc-resume">
      <span><b>{r.rendu}</b> à corriger</span><span><b>{r.corrige}</b> corrigé{r.corrige > 1 ? 's' : ''}</span>
      <span><b>{r.en_cours + r.ouvert}</b> en cours</span><span><b>{r.afaire}</b> pas commencé{r.afaire > 1 ? 's' : ''}</span>
      {r.renvoye > 0 && <span><b>{r.renvoye}</b> renvoyé{r.renvoye > 1 ? 's' : ''}</span>}
      <span style={{ flex: 1 }}/>
      <select value={filtre} onChange={e => setFiltre(e.target.value)} className="gr-select" aria-label="Filtrer les élèves">{Object.entries(FILTRES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <button onClick={recharger} className="mc-lien"><Pic n="refresh"/>Actualiser</button>
    </div>
    {autres.length > 0 && <p className="gr-note">{autres.map(x => <span key={x.id}><Pic n={ICONE_MODE[x.mode]}/> {x.titre} ({MODES[x.mode].nom.toLowerCase()}){x.mode === 'commun' && x.commun ? <> — <button onClick={() => aller(x.outil, x.commun)} className="mc-lien">ouvrir</button></> : ''} </span>)}</p>}
    <div className="mc-tableau" role="region" aria-label="Travaux des élèves" tabIndex={0}>
      <table>
        <thead><tr><th>Élève</th><th>État</th>{copies.map(x => <th key={x.id} title={x.titre}><Pic n={ICONE[x.outil]}/> {x.titre}</th>)}<th>Niveau</th><th></th></tr></thead>
        <tbody>{visibles.map(e => {
          const st = etatEleve(e), retard = enRetard({ echeance: detail.echeance, rendu_le: e.rendu_le }) && st !== 'corrige';
          return <tr key={e.eleve} data-ligne-eleve={e.identifiant}>
            <td><b>{e.identifiant}</b></td>
            <td><Pastille etat={st}/>{retard && <span className="mc-retard"> en retard</span>}{e.rendu_le && <div className="gr-note">rendu le {dateHeure(e.rendu_le)}</div>}</td>
            {copies.map(x => {
              const c = e.copies && e.copies[x.id], ec = etatCopie(c), actif = vue && vue.copie === c?.id;
              return <td key={x.id}>{ec === 'aucune' ? <span className="gr-note">—</span> :
                <button onClick={() => setVue(actif ? null : { eleve: e.eleve, copie: c.id, outil: x.outil, identifiant: e.identifiant })} className={`mc-case-copie${actif ? ' mc-case-active' : ''}`} data-voir-copie={c.id}>
                  {actif ? 'Fermer' : ec === 'modifiee' ? `Voir · ${dateHeure(c.maj)}` : 'Ouverte, intacte'}</button>}</td>;
            })}
            <td>{e.niveau || ''}</td>
            <td><button onClick={() => setRetourDe(retourDe === e.eleve ? null : e.eleve)} className="mc-lien" data-retour-eleve={e.identifiant}>{e.retour_le ? 'Modifier le retour' : 'Retour'}</button></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    {retourDe && <FormRetour key={retourDe} devoir={detail.id} eleve={detail.eleves.find(e => e.eleve === retourDe)} fermer={() => setRetourDe(null)} apres={recharger}/>}
    {vue && ouverte && <div className="mc-visionneuse">
      <div className="gr-ligne-btn"><b>Copie de {vue.identifiant}</b><button onClick={() => setRetourDe(vue.eleve)} className="mc-lien">Faire un retour</button><button onClick={() => setVue(null)} className="mc-lien">Fermer</button></div>
      <Suspense fallback={<div className="gr-note">Chargement de la copie…</div>}><Visionneuse key={vue.copie} id={vue.copie} identifiant={vue.identifiant} outil={vue.outil} surRetour={recharger}/></Suspense>
    </div>}
  </div>;
}

function FormRetour({ devoir, eleve, fermer, apres }) {
  const [texte, setTexte] = useState(eleve.retour || ''), [niveau, setNiveau] = useState(eleve.niveau || ''), [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState('');
  const envoyer = async renvoyer => {
    setOccupe(true); setErreur('');
    try { await COURS.retour(devoir, eleve.eleve, texte, niveau, renvoyer); await apres(); fermer(); } catch (e) { setErreur(message(e)); } finally { setOccupe(false); }
  };
  return <div className="mc-retour" data-form-retour={eleve.identifiant}>
    <b>Retour pour {eleve.identifiant}</b>
    <textarea value={texte} onChange={e => setTexte(e.target.value)} maxLength={1000} rows={3} className="mc-champ" placeholder="Commentaire pour l’élève…" aria-label="Commentaire"/>
    <div className="gr-ligne-btn">
      <label>Niveau <input value={niveau} onChange={e => setNiveau(e.target.value)} maxLength={20} className="mc-champ mc-niveau" placeholder="A, 14/20…" aria-label="Niveau"/></label>
      <button onClick={() => envoyer(false)} disabled={occupe} className="mc-bouton-principal" data-envoyer-retour="1">Envoyer le retour</button>
      <button onClick={() => envoyer(true)} disabled={occupe} className="mc-bouton" title="L’élève peut de nouveau modifier ses copies puis rendre">Renvoyer pour correction</button>
      <button onClick={fermer} className="mc-lien">Annuler</button>
    </div>
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
  </div>;
}

// ── Page ───────────────────────────────────────────────────────────────────
export function SimulationMaClasse() {
  const session = useSession(), prof = estProf(session);
  const [classes, setClasses] = useState(undefined), [classeId, setClasseId] = useState(lireCle()), [vue, setVue] = useState(null);   // vue : null (liste) | { id } (fiche)
  const [cle, setCle] = useState(0);
  useEffect(() => {
    let vivant = true;
    if (!prof) return undefined;
    API.mesClasses().then(c => { if (vivant) setClasses(c || []); }).catch(() => { if (vivant) setClasses(null); });
    return () => { vivant = false; };
  }, [prof]);
  if (!getSession() || !prof) return <div className="gr-racine mc-racine"><div className="gr-vide">« Ma classe » est réservé aux professeurs connectés.</div></div>;
  if (classes === undefined) return <div className="gr-racine mc-racine"><div className="gr-vide">Chargement…</div></div>;
  if (classes === null) return <div className="gr-racine mc-racine"><div className="gr-avert">Vos classes ne sont pas disponibles pour le moment.</div></div>;
  if (classes.length === 0) return <div className="gr-racine mc-racine"><div className="gr-vide">Aucune classe : créez d’abord une classe dans votre espace professeur.</div></div>;
  const classe = classes.find(c => c.id === classeId) || classes[0];
  const choisir = c => { setClasseId(c.id); ecrireCle(c.id); setVue(null); };
  return <div className="gr-racine mc-racine" data-ma-classe="1">
    <h2 className="mc-titre-page"><Pic n="board" t={26}/> Ma classe</h2>
    <div className="mc-cadre">
      <nav className="mc-classes" aria-label="Mes classes">{classes.map(c => <button key={c.id} onClick={() => choisir(c)} className={c.id === classe.id ? 'mc-classe-active' : ''} aria-current={c.id === classe.id ? 'page' : undefined} data-classe={c.id}>{c.nom}</button>)}</nav>
      <main className="mc-centre">
        {vue ? <FicheDevoir key={`${classe.id}:${vue.id || 'nouveau'}`} classe={classe} idInitial={vue.id} retour={() => { setVue(null); setCle(k => k + 1); }}/>
          : <ListeDevoirs key={`${classe.id}:${cle}`} classe={classe} ouvrir={id => setVue({ id })}/>}
      </main>
    </div>
  </div>;
}
