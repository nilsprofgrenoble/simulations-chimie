import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from "react";
import { useGroupes, membresDe } from '../groupesClasse';
import { ChoixGroupe } from './GroupesClasse';
import { Pic } from '../Pictos';
import { API, COURS, MODES, NOM_OUTIL } from "../grapheurClasse";
import { ouvrirOnglet, ouvrirCopie } from "../ouvertureFenetre";
import { trame, TRAME } from "../compteRendu";
import { lancerEssai } from "./compteRenduEssai";
import ChoixActivites from "./ChoixActivites";
import CarnetPrenoms from "./CarnetPrenoms";
import { useCarnet, nomAffiche, pseudoDe } from "../carnetEleves";
import { tirer, lettreDe } from "../tirageGroupes";
import { MenuContexte } from "./ExplorateurDocuments";
import { assainirMp, cssMiseEnPage, mpHabituelle } from "../miseEnPage";
import { IconeFichier } from "../IconeFichier";
import { typeDe, nomType } from "../typesFichier";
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
const VueSalle = lazy(() => import("./VueSalle"));
const Visionneuse = lazy(() => import('./GrapheurEleveProf').then(m => ({ default: m.Visionneuse })));
const OUTILS = ['tableur', 'texte'], ICONE = { grapheur: 'chartup', tableur: 'calc', texte: 'pencil' };
const ICONE_MODE = { lecture: 'eye', copie: 'user', commun: 'users' };
const message = e => (e && e.message) || 'Action impossible pour le moment : réessayez dans un instant.';

function ChoixDocument({ dejaLa, ajouter, fermer, occupe = false, erreur = '' }) {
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
    {erreur && <div className="gr-avert" role="alert" data-erreur-choix="1"><Pic n="warn"/>{erreur}</div>}
    {occupe && !erreur && <div className="gr-note" role="status">Ajout du document au devoir en cours…</div>}
    {docs === undefined && <div className="gr-note">Chargement de vos documents…</div>}
    {docs && docs.length === 0 && <p className="gr-note">Vous n’avez encore aucun document : créez-le d’abord dans le Tableur, le Texte ou le Grapheur, puis revenez ici.</p>}
    <ul className="mc-choix-liste">{visibles.map(f => {
      const pris = dejaLa.includes(f.id);
      return <li key={f.id}><button disabled={pris || occupe} onClick={() => ajouter(f, mode)} data-choisir={f.id}>
        <span aria-hidden="true"><IconeFichier type={typeDe(f.outil)} t={26}/></span> <b>{f.titre}</b> <span className="gr-note">{nomType(f.outil)} · {new Date(f.maj).toLocaleDateString('fr-FR')}{pris ? ' · déjà dans le devoir' : ''}</span>
      </button></li>;
    })}</ul>
  </div>;
}

// Trois pastilles de mode + la phrase d'aide du mode choisi
function ChoixMode({ mode, setMode, nom, verrou }) {
  // Deux choix usuels en vue ; « Modifiable par tous » (rarement voulu) est rangé dans « Autres options », ouvert si c'est le mode du document
  const choix = ([k, m]) => <label key={k} className={`mc-mode${mode === k ? ' mc-mode-actif' : ''}${verrou && mode !== k ? ' mc-mode-off' : ''}`} title={m.aide}>
    <input type="radio" name={nom} value={k} checked={mode === k} disabled={verrou && mode !== k} onChange={() => setMode(k)}/>
    <span aria-hidden="true"><Pic n={ICONE_MODE[k]}/></span> {m.nom}
  </label>;
  const entrees = Object.entries(MODES);
  return <div className="mc-modes" role="radiogroup" aria-label="Ce que font les élèves avec ce document">
    {entrees.filter(([k]) => k !== 'commun').map(choix)}
    {entrees.filter(([k]) => k === 'commun').map(e => <details key="autres" className="mc-autres-modes" data-autres-options open={mode === 'commun' || undefined} style={{ display: 'inline-block' }}>
      <summary style={{ cursor: 'pointer', fontSize: 13.5, padding: '6px 4px' }}>Autres options</summary>
      {choix(e)}
    </details>)}
    <span className="mc-aide">{MODES[mode].aide}{verrou ? ` (des élèves y travaillent déjà : mode figé${mode === 'copie' ? ' ; pour qu’un groupe partage une seule copie, onglet « Groupes »' : ''})` : ''}</span>
  </div>;
}

// ── Fiche d'un devoir : préparation + travaux des élèves ───────────────────
// ── Activités de simulation du devoir (devoir mixte) : parcours guidé, défis, exercices ─────────────
function Pastille({ etat }) {
  return <span className="mc-pastille" style={{ color: COULEUR_ETAT[etat], borderColor: COULEUR_ETAT[etat] }}>{LIBELLE_ETAT[etat]}</span>;
}

const MAX_CLES = 30;
// Tous les élèves du devoir (au moins 2) sont déjà dans le même groupe : ils partagent une seule copie
const unSeulGroupe = eleves => !!eleves && eleves.length >= 2 && eleves.every(e => e.groupe && e.groupe === eleves[0].groupe);
// Nom court : on retire les préfixes déjà ajoutés (« TP · », « Compte rendu · », « Exemple · »…) pour que les titres ne s'allongent pas à chaque essai
const titreCourt = t => { let x = String(t || '').trim(), avant; do { avant = x; x = x.replace(/^(TP|Compte rendu|Exemple|Copie)\s*[·:-]\s*/i, '').trim(); } while (x !== avant); return x; };
// essai (page 358) : faux serveur (cours), parties propres à un vrai compte masquées, rafraichir = relire le devoir, Vue = affichage d'une copie
export function FicheDevoir({ classe, idInitial, docInitial, retour, cours = COURS, essai = false, rafraichir = 0, Vue = null }) {
  const [id, setId] = useState(idInitial), [detail, setDetail] = useState(null), [eleves, setEleves] = useState(null);
  const [f, setF] = useState({ titre: docInitial && docInitial.titre ? `TP · ${titreCourt(docInitial.titre)}`.slice(0, 80) : '', consigne: '', echeance: '', toute: true, choisis: [], cles: [], sans: false, groupe: false }), [modifie, setModifie] = useState(false);
  const [onglet, setOnglet] = useState('devoir'), [choix, setChoix] = useState(false), [occupe, setOccupe] = useState(false), [carnetOuvert, setCarnetOuvert] = useState(false);
  const carnetP = useCarnet(), nom = idf => nomAffiche(carnetP, idf);
  const [groupes] = useGroupes(essai ? null : classe.id), elevesG = useMemo(() => (eleves || []).map(e => ({ user_id: e.eleve })), [eleves]);
  const [erreur, setErreur] = useState(''), [info, setInfo] = useState(''), [modeDoc, setModeDoc] = useState('copie');
  const charger = useCallback(async (cle = id) => {
    if (!cle) return;
    try {
      const d = await cours.detail(cle);
      if (!d) { setErreur('Ce devoir n’existe plus.'); return; }
      setDetail(d);
      return d;
    } catch (e) { setErreur(message(e)); }
  }, [id, cours]);
  useEffect(() => {
    let vivant = true;
    cours.eleves(classe.id).then(l => { if (vivant) setEleves(l || []); }).catch(() => { if (vivant) setEleves([]); });
    if (idInitial) cours.detail(idInitial).then(d => {
      if (!vivant || !d) return;
      setDetail(d);
      setF({ titre: d.titre, consigne: d.consigne || '', echeance: versChampDate(d.echeance), toute: !d.cibles, choisis: d.cibles || [], cles: d.cles || [], sans: !!d.sans_correction, groupe: unSeulGroupe(d.eleves) });
      if (d.publie_le) setOnglet('travaux');
    }).catch(e => { if (vivant) setErreur(message(e)); });
    return () => { vivant = false; };
  }, [classe.id, idInitial, cours]);
  useEffect(() => { if (rafraichir) charger(); }, [rafraichir, charger]);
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
    if (!cle) { cle = await cours.creer(classe.id, f.titre.trim(), f.consigne, ech, c); setId(cle); }
    else await cours.modifier(cle, f.titre.trim(), f.consigne, ech, c);
    await cours.cles(cle, f.cles);
    await cours.sansCorrection(cle, f.sans);
    // « ces élèves forment un seul groupe » : une seule copie pour eux, quel que soit le moment (avant ou après la publication)
    if (!essai && !f.toute && f.groupe && f.choisis.length >= 2 && f.choisis.length <= 5 && !(id && unSeulGroupe(detail?.eleves) && detail.eleves.length === f.choisis.length)) await cours.groupes(cle, [f.choisis], []);
    setModifie(false);
    await charger(cle);
    return cle;
  };
  const enregistrer = () => agir(sauver, 'Enregistré.');
  const ajouter = (doc, mode) => agir(async () => { const cle = await sauver(); if (!cle) return; await cours.docAjouter(cle, doc.id, mode); setChoix(false); await charger(cle); }, `« ${doc.titre} » ajouté.`);
  const changerMode = (x, mode) => agir(async () => { await cours.docMode(x.id, mode); await charger(); });
  const retirerDoc = x => { if (window.confirm(`Retirer « ${x.titre} » du devoir ?${x.mode === 'copie' ? ' Les copies déjà commencées restent dans les comptes des élèves.' : ''}`)) agir(async () => { await cours.docRetirer(x.id); await charger(); }); };
  const monter = (i, sens) => agir(async () => { const ids = detail.docs.map(x => x.id); const j = i + sens; [ids[i], ids[j]] = [ids[j], ids[i]]; await cours.docOrdre(id, ids); await charger(); });
  const publier = () => {
    // on prépare souvent le devoir pour « toute la classe » avant de choisir les groupes : dernière vérification avant que les élèves le voient
    if (f.toute && !essai && !window.confirm(`Ce devoir va être publié pour TOUTE la classe « ${classe.nom} ». Les élèves le verront tout de suite.\n\nSi vous voulez le donner à certains élèves seulement, annulez, choisissez-les puis publiez.\n\nPublier pour toute la classe ?`)) return undefined;
    return agir(async () => {
      if (!publiable(f.consigne, detail?.docs, f.cles)) throw new Error('Ajoutez une consigne, un document ou une activité avant de publier.');
      const cle = await sauver(); if (!cle) return;
      await cours.publier(cle, true); await charger(cle); setOnglet('travaux');
    }, 'Devoir publié : les élèves concernés le voient.');
  };
  const depublier = () => agir(async () => { await cours.publier(id, false); await charger(); setOnglet('devoir'); }, 'Le devoir est redevenu un brouillon (les élèves ne le voient plus).');
  const supprimer = () => { if (window.confirm(`Supprimer le devoir « ${f.titre} » ? Les copies des élèves restent dans leurs comptes, mais le devoir disparaît.`)) agir(async () => { await cours.supprimer(id); retour(); }); };
  // Nouveau devoir à partir de celui-ci : mêmes consigne, documents, modes et activités ; il reste à choisir les élèves (brouillon, rien n'est envoyé)
  const dupliquer = () => agir(async () => {
    if (modifie && !(await sauver())) return;
    const cle = await cours.creer(classe.id, `${f.titre} (copie)`.slice(0, 120), f.consigne, depuisChampDate(f.echeance), null);
    let perdus = 0;
    for (const x of (detail?.docs || [])) { if (x.source && x.source_existe) await cours.docAjouter(cle, x.source, x.mode); else perdus++; }
    if (f.cles.length) await cours.cles(cle, f.cles);
    if (f.sans) await cours.sansCorrection(cle, true);
    const d = await cours.detail(cle);
    setId(cle); setDetail(d); setOnglet('devoir'); setModifie(true);
    setF(x => ({ ...x, titre: d.titre, toute: false, choisis: [], groupe: false }));
    setInfo(`Copie du devoir créée (brouillon) : choisissez maintenant les élèves, puis publiez.${perdus ? ` ${perdus} document${perdus > 1 ? 's' : ''} d’origine supprimé${perdus > 1 ? 's' : ''} n’${perdus > 1 ? 'ont' : 'a'} pas été recopié${perdus > 1 ? 's' : ''}.` : ''}`);
  });
  // Un devoir par groupe : celui-ci devient le devoir du premier groupe, les autres en sont des copies (brouillons, ou publiés d'un coup)
  const creerGroupes = (tirage, publierTout) => agir(async () => {
    const cle = await sauver(); if (!cle) return;
    const d0 = await cours.detail(cle), ech = depuisChampDate(f.echeance);
    const base = f.titre.trim().replace(/\s*·\s*groupe\s+[A-Z]$/i, '');
    let perdus = 0;
    for (let i = 0; i < tirage.length; i++) {
      const membres = tirage[i], titre = `${base} · groupe ${lettreDe(i)}`.slice(0, 120);
      let c = cle;
      if (i === 0) await cours.modifier(c, titre, f.consigne, ech, cibles(false, membres));
      else {
        c = await cours.creer(classe.id, titre, f.consigne, ech, cibles(false, membres));
        for (const x of d0.docs) { if (x.source && x.source_existe) await cours.docAjouter(c, x.source, x.mode); else perdus++; }
        if (f.cles.length) await cours.cles(c, f.cles);
        if (f.sans) await cours.sansCorrection(c, true);
      }
      await cours.groupes(c, [membres], []);
      if (publierTout) await cours.publier(c, true);
    }
    setF(x => ({ ...x, titre: `${base} · groupe A`.slice(0, 120), choisis: tirage[0], toute: false, groupe: true }));
    await charger(cle);
    if (publierTout) setOnglet('travaux');
    setInfo(`${tirage.length} devoirs créés (groupes ${tirage.length === 2 ? 'A et B' : `A à ${lettreDe(tirage.length - 1)}`}), chacun avec ses élèves${publierTout ? ', déjà publiés' : ', en brouillon dans la liste des devoirs'}.${perdus ? ` ${perdus} document${perdus > 1 ? 's' : ''} d’origine supprimé${perdus > 1 ? 's' : ''} non recopié${perdus > 1 ? 's' : ''}.` : ''} Ce devoir-ci est celui du groupe A.`);
  });
  const quitter = () => { if (!modifie || window.confirm('Des modifications ne sont pas enregistrées. Quitter quand même ?')) retour(); };

  const publie = !!detail?.publie_le, docs = detail?.docs || [];
  const crDoc = docs.find(x => x.outil === 'texte' && x.mode !== 'lecture');   // le document Texte complété par les élèves sert de compte rendu
  const [partiesCR, setPartiesCR] = useState(TRAME.join(', '));
  const ajouterCR = () => agir(async () => {
    const cle = await sauver(); if (!cle) return;
    const titres = partiesCR.split(/[,;\n]/).map(t => t.trim()).filter(Boolean);
    const mpH = mpHabituelle(), idDoc = await API.creer(`Compte rendu · ${(titreCourt(f.titre) || 'TP').slice(0, 60)}`, mpH ? { ...trame(titres), mp: mpH } : trame(titres), 'texte');
    await cours.docAjouter(cle, idDoc, 'copie'); await charger(cle);
  }, 'Compte rendu ajouté : chaque élève reçoit sa copie.');
  const essayer = () => agir(async () => {
    const cle = (id && !modifie) ? id : await sauver();   // on enregistre d'abord le devoir, pour le retrouver au retour
    if (!cle) return;
    try { window.sessionStorage.setItem('retour-devoir', JSON.stringify({ classe: classe.id, devoir: cle })); } catch { /* sans mémoire : retour à la liste */ }
    await lancerEssai();
  }, '');
  const verrou = x => !!x.commun || (detail?.eleves || []).some(e => e.copies && e.copies[x.id]);
  // « Prêt à publier ? » : ce qu'il faut avoir vérifié avant d'envoyer le devoir aux élèves
  const controles = [
    { cle: 'titre', ok: !!f.titre.trim(), texte: f.titre.trim() ? 'Le devoir a un titre' : 'Donnez un titre au devoir' },
    { cle: 'contenu', ok: docs.length > 0 || f.cles.length > 0 || !!f.consigne.trim(), texte: docs.length > 0 || f.cles.length > 0 ? `${docs.length} document${docs.length > 1 ? 's' : ''} · ${f.cles.length} activité${f.cles.length > 1 ? 's' : ''} de simulation` : f.consigne.trim() ? 'Une consigne, sans document ni activité' : 'Ajoutez une consigne, un document ou une activité' },
    { cle: 'eleves', ok: f.toute ? !(eleves && eleves.length === 0) : f.choisis.length > 0, texte: f.toute ? `Pour toute la classe${eleves ? ` (${eleves.length})` : ''}` : f.choisis.length > 0 ? `Pour ${f.choisis.length} élève${f.choisis.length > 1 ? 's' : ''}` : 'Cochez au moins un élève' },
    { cle: 'date', ok: true, texte: f.echeance ? 'Date limite fixée' : 'Pas de date limite (facultative)' },
  ];
  return <div className="mc-fiche" data-fiche-devoir={id || 'nouveau'}>
    <div className="mc-fiche-haut">
      {!essai && <button onClick={quitter} className="mc-lien" data-retour-classe="1"><Pic n="chevron" style={{ transform: 'rotate(90deg)' }}/>{classe.nom}</button>}
      <span className={publie ? 'mc-etat-publie' : 'mc-etiquette'}>{publie ? `Publié le ${dateHeure(detail.publie_le)}` : 'Brouillon'}</span>
      <span style={{ flex: 1 }}/>
      {id && !essai && <button onClick={dupliquer} disabled={occupe} className="mc-bouton" data-dupliquer-devoir="1" title="Crée un nouveau devoir identique (consigne, documents, activités) : il ne reste qu’à choisir les élèves"><Pic n="cards"/>Dupliquer ce devoir</button>}
      {id && !essai && <button onClick={supprimer} disabled={occupe} className="mc-bouton mc-rouge" data-supprimer-haut="1"><Pic n="trash"/>Supprimer ce devoir</button>}
    </div>
    {!essai && <p className="mc-classe-cible" data-classe-cible>Ce devoir sera donné à la classe <b>{classe.nom}</b>{!id ? ' (pour une autre classe : fermez cette page et changez de classe en haut)' : ''}.</p>}
    {id && <div className="mc-onglets" role="tablist">
      <button role="tab" aria-selected={onglet === 'devoir'} onClick={() => setOnglet('devoir')} className={onglet === 'devoir' ? 'mc-onglet-actif' : ''}>Devoir</button>
      <button role="tab" aria-selected={onglet === 'travaux'} onClick={() => setOnglet('travaux')} className={onglet === 'travaux' ? 'mc-onglet-actif' : ''} data-onglet-travaux="1">
        Travaux des élèves{detail?.eleves ? ` (${resumeEleves(detail.eleves).rendu + resumeEleves(detail.eleves).corrige}/${detail.eleves.length})` : ''}</button>
      {publie && !essai && <button role="tab" aria-selected={onglet === 'salle'} onClick={() => setOnglet('salle')} className={onglet === 'salle' ? 'mc-onglet-actif' : ''} data-onglet-salle="1" title="Pendant la séance : où en est chaque groupe">Vue de salle</button>}
      {publie && !essai && docs.some(x => x.mode === 'copie') && <button role="tab" aria-selected={onglet === 'groupes'} onClick={() => setOnglet('groupes')} className={onglet === 'groupes' ? 'mc-onglet-actif' : ''} data-onglet-groupes="1">Groupes</button>}
    </div>}
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
    {info && <div className="gr-statut" role="status"><Pic n="ok"/>{info}</div>}

    {onglet === 'devoir' && <div className="mc-prep">
      <section className="mc-etape" data-etape-devoir="1" aria-labelledby="mc-e1">
      <h3 className="mc-etape-titre" id="mc-e1"><span className="mc-etape-n" aria-hidden="true">1</span>Consigne, date et élèves</h3>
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
          <ChoixGroupe groupes={groupes} eleves={elevesG} valeur={groupes?.find(g => { const m = membresDe(g, elevesG); return !f.toute && m.length === f.choisis.length && m.every(e => f.choisis.includes(e.user_id)); })?.id}
            onChoisir={(g, ids) => { maj('toute', false); maj('choisis', ids); }} libelle="Ou un groupe :"/>
        </fieldset>
      </div>
      {!f.toute && <div className="mc-eleves" data-liste-eleves="1">
        <div className="gr-ligne-btn">
          <button onClick={() => maj('choisis', (eleves || []).map(e => e.eleve))} className="mc-lien">Tout cocher</button>
          <button onClick={() => maj('choisis', [])} className="mc-lien">Tout décocher</button></div>
        {(eleves || []).length === 0 ? <p className="gr-note">Aucun élève dans cette classe.</p> :
          <div className="mc-cases">{eleves.map(e => <label key={e.eleve}><input type="checkbox" checked={f.choisis.includes(e.eleve)} data-eleve={e.identifiant}
            onChange={ev => maj('choisis', ev.target.checked ? [...f.choisis, e.eleve] : f.choisis.filter(x => x !== e.eleve))}/> {nom(e.identifiant)}</label>)}</div>}
        <div className="gr-ligne-btn"><button onClick={() => setCarnetOuvert(true)} className="mc-lien" data-ouvrir-carnet title="Un prénom à côté de chaque pseudo, visible de vous seul, enregistré sur cet ordinateur"><Pic n="users"/>Carnet de prénoms</button></div>
        {carnetOuvert && <CarnetPrenoms eleves={eleves || []} fermer={() => setCarnetOuvert(false)}/>}
      </div>}

      {!essai && !f.toute && f.choisis.length >= 2 && <label className="mc-sans" data-un-groupe>
        <input type="checkbox" checked={f.groupe} disabled={f.choisis.length > 5 || (!!detail && unSeulGroupe(detail.eleves) && detail.eleves.length === f.choisis.length)} onChange={e => maj('groupe', e.target.checked)}/>
        <span><b>Ces {f.choisis.length} élèves forment un seul groupe</b> <span className="gr-note">({f.choisis.length > 5 ? 'un groupe compte 5 élèves au plus' : detail && unSeulGroupe(detail.eleves) && detail.eleves.length === f.choisis.length ? 'groupe formé : pour le modifier, onglet « Groupes »' : 'ils partagent une seule copie de chaque document « une copie par élève », un seul rendu et un seul retour'})</span></span></label>}
      {!essai && !publie && !f.toute && f.choisis.length >= 4 && <RepartirGroupes eleves={eleves || []} choisis={f.choisis} occupe={occupe} creer={creerGroupes}/>}
      {!essai && <label className="mc-sans" data-sans-correction-fiche><input type="checkbox" checked={f.sans} onChange={e => maj('sans', e.target.checked)}/> <span><b>Je ne corrige pas ce devoir</b> <span className="gr-note">(il sert de support de TP : il ne sera plus dans mes copies à corriger ni dans mes devoirs en cours)</span></span></label>}
      </section>
      <section className="mc-etape" data-etape-devoir="2" aria-labelledby="mc-e2">
      <h3 className="mc-etape-titre" id="mc-e2"><span className="mc-etape-n" aria-hidden="true">2</span>Documents des élèves <span className="mc-compte-docs">{docs.length}/10</span></h3>
      {docs.length === 0 && <p className="gr-note">Aucun document : le devoir peut n’être qu’une consigne, ou contenir jusqu’à 10 documents de « Mes documents ».</p>}
      <ul className="mc-docs">{docs.map((x, i) => <li key={x.id} className="mc-doc" data-doc={x.id}>
        <div className="mc-doc-haut">
          <span className="mc-doc-n" aria-hidden="true">{i + 1}</span>
          <span aria-hidden="true" className="mc-doc-icone"><IconeFichier type={typeDe(x.outil, x === crDoc)} t={32}/></span>
          <b className="mc-doc-titre">{x.titre}</b>{x === crDoc && <span className="mc-cr-badge" data-cr-badge>Compte rendu</span>}
          <span className="gr-note">{NOM_OUTIL[x.outil]}{!x.source_existe ? ' · document d’origine supprimé (version enregistrée)' : ''}</span>
          {!essai && <span className="mc-doc-actions">
            {(x.commun || x.source) && <button onClick={() => ouvrirOnglet(x.outil, x.commun || x.source)} className="mc-lien" title={x.commun ? 'Ouvrir le document commun (celui que modifient les élèves)' : 'Ouvrir et modifier mon document'}>Ouvrir{x.commun ? ' le commun' : ''}</button>}
            <button onClick={() => monter(i, -1)} disabled={i === 0 || occupe} className="mc-lien" aria-label={`Monter ${x.titre}`}><Pic n="chevron" style={{ transform: 'rotate(180deg)', margin: 0 }}/></button>
            <button onClick={() => monter(i, 1)} disabled={i === docs.length - 1 || occupe} className="mc-lien" aria-label={`Descendre ${x.titre}`}><Pic n="chevron" style={{ transform: 'rotate(0deg)', margin: 0 }}/></button>
            <button onClick={() => retirerDoc(x)} className="mc-lien mc-rouge" aria-label={`Retirer ${x.titre}`}>Retirer</button>
          </span>}
        </div>
        <ChoixMode mode={x.mode} setMode={m => changerMode(x, m)} nom={`mode-${x.id}`} verrou={verrou(x)}/>
      </li>)}</ul>
      {crDoc
        ? <p className="gr-note mc-cr-note" data-cr-prevu><Pic n="file"/>Vos élèves complètent « {crDoc.titre} » : depuis le tableur, ils y ajoutent leurs tableaux et graphiques en un clic, dans les parties du document (ses titres). {crDoc.mode === 'copie' ? 'Chaque élève (ou chaque groupe) a sa copie.' : 'Le document est commun.'}</p>
        : docs.length < 10 && <div className="mc-cr-carte" data-cr-proposer>
          <div><b>Compte rendu à compléter</b> <span className="gr-note">· conseillé pour un TP</span></div>
          <p className="gr-note">Chaque élève reçoit sa copie. Depuis le tableur, il y ajoute ses tableaux et graphiques en un clic, rangés dans ces parties :</p>
          <div className="mc-cr-ligne">
            <input value={partiesCR} onChange={e => setPartiesCR(e.target.value)} aria-label="Parties du compte rendu, séparées par des virgules" data-cr-parties/>
            <button onClick={ajouterCR} disabled={occupe || !partiesCR.trim()} className="mc-bouton" data-cr-ajouter-devoir><Pic n="plus"/>Ajouter le compte rendu</button>
          </div>
          <p className="gr-note" data-cr-astuce-sous>Sous-partie : commencez son titre par un tiret (ex. : Étalonnage de la pompe, - Protocole, - Résultats, Dosage manuel). Les élèves peuvent ensuite renommer, déplacer et ajouter des parties.</p>
        </div>}
      {(crDoc || docs.length < 10) && <div className="mc-cr-aide" data-cr-aide>
        <div className="mc-cr-dire" data-cr-dire><Pic n="chat"/><span><b>À dire aux élèves :</b> « Faites vos mesures dans le tableur, puis cliquez sur <i>Au compte rendu</i>. »</span></div>
        {!essai && <button onClick={essayer} disabled={occupe} className="mc-bouton" data-cr-essayer title="Ouvre un tableur d’exemple et un compte rendu d’essai, dans tes documents"><Pic n="eye"/>Essayer comme un élève</button>}
      </div>}
      {docInitial && docInitial.id && !docs.some(x => x.source === docInitial.id) && <div className="mc-doc-propose" data-doc-propose>
        <b>Document que vous venez de quitter : « {docInitial.titre || 'Sans titre'} »</b>
        <ChoixMode mode={modeDoc} setMode={setModeDoc} nom="mode-propose"/>
        <button onClick={() => ajouter({ id: docInitial.id, titre: docInitial.titre || 'Sans titre' }, modeDoc)} disabled={occupe} className="mc-bouton-principal" data-ajouter-propose>Ajouter ce document au TP</button>
      </div>}
      {docs.length < 10 && !choix && !essai && <button onClick={() => setChoix(true)} className="mc-ajouter" data-ajouter-doc="1"><Pic n="plus"/>Ajouter un document</button>}
      {choix && <ChoixDocument dejaLa={docs.map(x => x.source)} ajouter={ajouter} fermer={() => setChoix(false)} occupe={occupe} erreur={erreur}/>}
      </section>
      {!essai && <section className="mc-etape" data-etape-devoir="3" aria-labelledby="mc-e3">
      <h3 className="mc-etape-titre" id="mc-e3"><span className="mc-etape-n" aria-hidden="true">3</span>Activités de simulation <span className="gr-note">(facultatif)</span></h3>
      <ChoixActivites cles={f.cles} setCles={c => maj('cles', c)} max={MAX_CLES}/>
      </section>}
      {!publie && <div className="mc-pret" data-pret-publier role="status" aria-label="Prêt à publier ?">
        <b>Prêt à publier ?</b>
        <ul>{controles.map(c => <li key={c.cle} className={c.ok ? 'mc-pret-ok' : 'mc-pret-non'} data-pret={c.cle} data-ok={c.ok ? '1' : '0'}><span aria-hidden="true">{c.ok ? '✓' : '!'}</span> {c.texte}</li>)}</ul>
      </div>}

      <div className="mc-barre-actions mc-barre-collee">
        <button onClick={enregistrer} disabled={occupe} className="mc-bouton" data-enregistrer="1">{modifie ? 'Enregistrer' : 'Enregistré'}</button>
        {!publie && <button onClick={publier} disabled={occupe} className="mc-bouton-principal" data-publier="1">Publier pour les élèves</button>}
        {publie && modifie && <span className="gr-note">Les élèves verront les changements dès l’enregistrement.</span>}
        <span style={{ flex: 1 }}/>
        {publie && !essai && <button onClick={depublier} disabled={occupe} className="mc-lien">Repasser en brouillon</button>}
      </div>
    </div>}

    {onglet === 'travaux' && detail && <Travaux detail={detail} recharger={() => charger()} cours={cours} Vue={Vue}/>}
    {onglet === 'salle' && detail && <Suspense fallback={<div className="gr-note">Chargement…</div>}><VueSalle classe={classe} devoir={detail}/></Suspense>}
    {onglet === 'groupes' && detail && <Groupes detail={detail} classe={classe} recharger={() => charger()}/>}
  </div>;
}


// ── Plusieurs groupes d'un coup : tirage au sort puis un devoir par groupe (mêmes documents, un tableur commun et un compte rendu par groupe) ───
function RepartirGroupes({ eleves, choisis, occupe, creer }) {
  const carnet = useCarnet(), [taille, setTaille] = useState(4), [tirage, setTirage] = useState(null), [pub, setPub] = useState(false);
  const idf = new Map(eleves.map(e => [e.eleve, e.identifiant]));
  const valide = !!tirage && tirage.flat().length === choisis.length && tirage.flat().every(x => choisis.includes(x));
  const lancer = () => setTirage(tirer(choisis, taille));
  const go = () => { if (!pub || window.confirm(`Publier tout de suite les ${tirage.length} devoirs ? Les élèves concernés les verront immédiatement.`)) creer(tirage, pub); };
  return <div className="mc-repartir" data-repartir>
    <div className="mc-repartir-haut"><b><Pic n="users"/>Former plusieurs groupes</b> <span className="gr-note">· {choisis.length} élèves cochés</span></div>
    <p className="gr-note">Le site tire au sort les groupes parmi les élèves cochés, puis crée <b>un devoir par groupe</b> : mêmes consigne et documents ; chaque groupe a son propre tableur commun et son propre compte rendu.</p>
    <div className="gr-ligne-btn">
      <label>Groupes de <select value={taille} onChange={e => { setTaille(+e.target.value); setTirage(null); }} className="gr-select" data-taille-groupe>{[2, 3, 4, 5].map(n => <option key={n} value={n}>{n} élèves</option>)}</select></label>
      <button onClick={lancer} disabled={occupe} className="mc-bouton" data-tirer><Pic n="puzzle"/>{valide ? 'Tirer à nouveau' : 'Tirer au sort'}</button>
    </div>
    {valide && <>
      <ul className="mc-tirage" data-tirage>{tirage.map((g, i) => <li key={i} data-tirage-groupe={lettreDe(i)}><b>Groupe {lettreDe(i)}</b> <span className="gr-note">({g.length})</span> : {g.map(x => nomAffiche(carnet, idf.get(x))).join(', ')}</li>)}</ul>
      <label className="mc-sans"><input type="checkbox" checked={pub} onChange={e => setPub(e.target.checked)} data-publier-tout/> <span>Publier tout de suite les {tirage.length} devoirs <span className="gr-note">(sinon ils restent en brouillon)</span></span></label>
      <div className="gr-ligne-btn"><button onClick={go} disabled={occupe} className="mc-bouton-principal" data-creer-groupes>Créer les {tirage.length} devoirs (un par groupe)</button><span className="gr-note">Rien n’est envoyé aux élèves tant que vous ne publiez pas.</span></div>
    </>}
  </div>;
}

function lettreGroupe(eleves, g) {
  const ids = [...new Set(eleves.filter(e => e.groupe).map(e => e.groupe))].sort();
  return String.fromCharCode(65 + Math.max(0, ids.indexOf(g)) % 26);
}

// ── Groupes : binômes / trinômes d'un devoir (une copie, un rendu, un retour par groupe) ───
function Groupes({ detail, classe, recharger }) {
  const depart = () => Object.fromEntries(detail.eleves.map(e => [e.eleve, e.groupe ? lettreGroupe(detail.eleves, e.groupe) : '']));
  const [aff, setAff] = useState(depart), [gardes, setGardes] = useState({}), [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState(''), [info, setInfo] = useState('');
  const [autres, setAutres] = useState(null), [source, setSource] = useState('');
  const copies = detail.docs.filter(x => x.mode === 'copie');
  const lettres = [...new Set(Object.values(aff).filter(Boolean))].sort();
  const avecCopie = e => !!e.copies && copies.some(x => e.copies[x.id] && e.copies[x.id].version > 1);
  const groupes = lettres.map(l => detail.eleves.filter(e => aff[e.eleve] === l));
  const conflits = groupes.map((m, i) => ({ l: lettres[i], m: m.filter(avecCopie) })).filter(c => c.m.length > 1);
  const trop = groupes.some(m => m.length > 5), seuls = groupes.some(m => m.length < 2);
  useEffect(() => { COURS.devoirs(classe.id).then(l => setAutres(l.filter(d => d.id !== detail.id))).catch(() => setAutres([])); }, [classe.id, detail.id]);
  const choisirGarde = (l, eleve) => setGardes(g => ({ ...g, [l]: eleve }));
  const reprendre = async () => {
    setErreur(''); setInfo('');
    try {
      const d = await COURS.detail(source), noms = new Map(d.eleves.map(e => [e.eleve, e.groupe]));
      const lettresSrc = [...new Set(d.eleves.filter(e => e.groupe).map(e => e.groupe))].sort();
      const nouv = {}; for (const e of detail.eleves) { const g = noms.get(e.eleve); nouv[e.eleve] = g ? String.fromCharCode(65 + lettresSrc.indexOf(g) % 26) : ''; }
      setAff(nouv); setInfo('Groupes repris : vérifiez puis enregistrez.');
    } catch (e) { setErreur(message(e)); }
  };
  const enregistrer = async () => {
    setOccupe(true); setErreur(''); setInfo('');
    try {
      const gs = groupes.filter(m => m.length >= 2).map(m => m.map(e => e.eleve));
      const gd = conflits.map(c => gardes[c.l] || [...c.m].sort((a, b) => Math.max(...Object.values(b.copies || {}).map(x => +new Date(x.maj))) - Math.max(...Object.values(a.copies || {}).map(x => +new Date(x.maj))))[0].eleve);
      const r = await COURS.groupes(detail.id, gs, gd);
      setInfo(`Groupes enregistrés (${r.groupes})${r.copies_fusionnees ? ` · ${r.copies_fusionnees} copie${r.copies_fusionnees > 1 ? 's' : ''} fusionnée${r.copies_fusionnees > 1 ? 's' : ''}` : ''}.`);
      await recharger();
    } catch (e) { setErreur(message(e)); } finally { setOccupe(false); }
  };
  const [taille, setTaille] = useState(4);
  const carnetG = useCarnet(), nomG = idf => nomAffiche(carnetG, idf);
  const tirageAuSort = () => {
    const libres = detail.eleves.filter(e => !e.rendu_le).map(e => e.eleve), t = tirer(libres, taille), nouv = { ...aff };
    for (const e of detail.eleves) if (!e.rendu_le) nouv[e.eleve] = '';
    t.forEach((g, i) => g.forEach(x => { nouv[x] = lettreDe(i); }));
    setAff(nouv); setInfo(`Tirage fait : ${t.length} groupe${t.length > 1 ? 's' : ''}. Vérifiez puis enregistrez (refaites un tirage si ça ne vous convient pas).`);
  };
  const options = ['', ...Array.from({ length: Math.min(26, Math.ceil(detail.eleves.length / 2) + 1) }, (_, i) => String.fromCharCode(65 + i))];
  return <div className="mc-groupes" data-groupes="1">
    <p className="gr-note">Formez des binômes ou trinômes (2 à 5 élèves) : chaque groupe partage <b>une seule copie</b>, un rendu et un retour. Vous pouvez modifier les groupes à tout moment, même après la publication.</p>
    <div className="gr-ligne-btn">
      <label>Tirage au sort : groupes de <select value={taille} onChange={e => setTaille(+e.target.value)} className="gr-select" data-taille-tirage>{[2, 3, 4, 5].map(n => <option key={n} value={n}>{n} élèves</option>)}</select></label>
      <button onClick={tirageAuSort} className="mc-bouton" data-tirage-au-sort><Pic n="puzzle"/>Tirer au sort</button>
    </div>
    {autres && autres.length > 0 && <div className="gr-ligne-btn">
      <select value={source} onChange={e => setSource(e.target.value)} className="gr-select" aria-label="Autre devoir" data-source-groupes="1"><option value="">Reprendre les groupes d’un autre devoir…</option>{autres.map(d => <option key={d.id} value={d.id}>{d.titre}</option>)}</select>
      <button onClick={reprendre} disabled={!source} className="mc-bouton" data-reprendre-groupes="1">Reprendre</button>
    </div>}
    <div className="mc-tableau"><table><thead><tr><th>Élève</th><th>Groupe</th><th>Copie déjà commencée</th></tr></thead>
      <tbody>{detail.eleves.map(e => <tr key={e.eleve} data-groupe-ligne={e.identifiant}>
        <td><b>{nomG(e.identifiant)}</b></td>
        <td><select value={aff[e.eleve] || ''} onChange={ev => setAff(a => ({ ...a, [e.eleve]: ev.target.value }))} className="gr-select" aria-label={`Groupe de ${e.identifiant}`} disabled={!!e.rendu_le}>
          {options.map(o => <option key={o} value={o}>{o ? `Groupe ${o}` : 'Seul'}</option>)}</select>{e.rendu_le && <span className="gr-note"> a rendu</span>}</td>
        <td>{avecCopie(e) ? 'oui' : <span className="gr-note">—</span>}</td>
      </tr>)}</tbody></table></div>
    {conflits.map(c => <div key={c.l} className="mc-retour" data-conflit-groupe={c.l}>
      <b>Groupe {c.l} : plusieurs copies sont déjà commencées. Laquelle garder ?</b>
      <div className="gr-note">Les autres restent consultables par le groupe (dans « Mes documents »), mais ne seront plus rendues.</div>
      {c.m.map(e => <label key={e.eleve}><input type="radio" name={`garde-${c.l}`} checked={(gardes[c.l] || c.m[0].eleve) === e.eleve} onChange={() => choisirGarde(c.l, e.eleve)}/> Copie de {nomG(e.identifiant)}</label>)}
    </div>)}
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
    {info && <div className="gr-statut" role="status"><Pic n="ok"/>{info}</div>}
    {(trop || seuls) && <div className="gr-avert" role="alert"><Pic n="warn"/>{trop ? 'Un groupe compte 5 élèves au plus.' : 'Un groupe doit compter au moins 2 élèves (les élèves seuls : choisissez « Seul »).'}</div>}
    <div className="gr-ligne-btn"><button onClick={enregistrer} disabled={occupe || trop || seuls} className="mc-bouton-principal" data-enregistrer-groupes="1">Enregistrer les groupes</button></div>
  </div>;
}

// ── Travaux des élèves : tableau élève × document, copie ouverte, retour ───
function Travaux({ detail, recharger, cours = COURS, Vue = null }) {
  const carnetT = useCarnet(), [rech, setRech] = useState(''), [tri, setTri] = useState('pseudo'), [menu, setMenu] = useState(null);
  const [filtre, setFiltre] = useState('tous'), [vue, setVue] = useState(null), [retourDe, setRetourDe] = useState(null), [impr, setImpr] = useState('');
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) recharger(); }, 15000); return () => clearInterval(t); }, [recharger]);
  const copies = detail.docs.filter(x => x.mode === 'copie'), autres = detail.docs.filter(x => x.mode !== 'copie');
  const r = resumeEleves(detail.eleves);
  const sansAccent = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), qE = sansAccent(rech.trim());
  const RANG = { rendu: 0, renvoye: 1, en_cours: 2, ouvert: 3, afaire: 4, corrige: 5 };
  const visibles = filtrer(detail.eleves, filtre).filter(e => !qE || sansAccent(`${e.identifiant} ${carnetT[e.identifiant.toLowerCase()] || ''} ${pseudoDe(carnetT, e.identifiant)}`).includes(qE))
    .sort(tri === 'etat' ? (a, b) => RANG[etatEleve(a)] - RANG[etatEleve(b)] : tri === 'prenom' ? (a, b) => (carnetT[a.identifiant.toLowerCase()] || a.identifiant).localeCompare(carnetT[b.identifiant.toLowerCase()] || b.identifiant, 'fr') : () => 0);
  const ouvrirMenu = (ev, e) => {
    ev.preventDefault();
    const r = ev.currentTarget.getBoundingClientRect(), clic = ev.type === 'contextmenu';
    const voir = x => { const c = e.copies && e.copies[x.id]; if (!c || etatCopie(c) === 'aucune') return null; return { t: `Voir : ${x.titre}`, ic: 'eye', cle: `voir-${x.id}`, on: () => setVue({ eleve: e.eleve, copie: c.id, outil: x.outil, identifiant: e.identifiant }) }; };
    const ouvrirEnOnglet = x => { const c = e.copies && e.copies[x.id]; if (Vue || !c || etatCopie(c) === 'aucune') return null; return { t: `Ouvrir dans un onglet : ${x.titre}`, ic: 'external', cle: `onglet-${x.id}`, on: () => ouvrirCopie(x.outil, c.id) }; };
    setMenu({ x: clic ? ev.clientX : Math.max(8, r.right - 260), y: clic ? ev.clientY : r.bottom, items: [
      { t: e.retour_le ? 'Modifier le retour' : 'Faire un retour', ic: 'chat', cle: 'retour', on: () => setRetourDe(e.eleve) },
      ...copies.map(voir), ...copies.map(ouvrirEnOnglet),
    ].filter(Boolean) });
  };
  if (!detail.publie_le) return <div className="mc-vide"><p>Le devoir est encore un brouillon : publiez-le pour que les élèves le reçoivent.</p></div>;
  const ouverte = vue && detail.eleves.find(e => e.eleve === vue.eleve);
  const docsCR = copies.filter(x => x.outil === 'texte' && x.mode !== 'lecture');
  // Tous les comptes rendus de la liste affichée, dans un seul document : une page de départ par élève, prêt à imprimer ou à enregistrer en PDF
  const imprimerTous = async () => {
    setImpr('Préparation…');
    try {
      const [{ versHtml, assainirDoc }, { imprimerPage, enteteCompteRendu, paginer, STYLE_COMPTE_RENDU, MSG_FENETRE_BLOQUEE, LOGO_SVG }] = await Promise.all([import('./texteDoc'), import('../impression')]);
      const pages = []; let style = '', mp1 = null;
      for (const e of visibles) for (const x of docsCR) {
        const c = e.copies && e.copies[x.id]; if (!c) continue;
        const rep = await API.lire(c.id); if (!rep || !rep.etat) continue;
        const h = versHtml(assainirDoc(rep.etat), x.titre, { decouper: true }), corps = /<body>([\s\S]*)<\/body>/.exec(h)?.[1] || '';
        style = style || /<style>([\s\S]*?)<\/style>/.exec(h)?.[1] || '';
        const mp = assainirMp(rep.etat.mp); mp1 = mp1 || mp;
        pages.push(`<section class="cr-copie">${enteteCompteRendu({ titre: titreCourt(x.titre) || 'Compte rendu', devoir: detail.titre, eleve: e.identifiant, mp })}${corps}</section>`);
      }
      if (!pages.length) { setImpr('Aucun compte rendu à imprimer pour cette liste d’élèves.'); return; }
      const { resoudreImagesHtml } = await import('./texteImagesReseau');   // images rangées à part : liens d'affichage
      const tout = await resoudreImagesHtml(pages.join(''));
      const ok = imprimerPage({ titre: `${detail.titre} · comptes rendus`, corps: paginer(tout, mp1), styleSup: style.replace(/body\{[^}]*\}/, '') + STYLE_COMPTE_RENDU + cssMiseEnPage(mp1, LOGO_SVG) + '.cr-copie{break-after:page}.cr-copie:last-child{break-after:auto}' });
      setImpr(ok ? `${pages.length} compte${pages.length > 1 ? 's' : ''} rendu${pages.length > 1 ? 's' : ''} envoyé${pages.length > 1 ? 's' : ''} à l’impression.` : MSG_FENETRE_BLOQUEE);
    } catch (err) { setImpr(message(err)); }
  };
  return <div className="mc-travaux" data-travaux="1">
    <div className="mc-resume">
      <span><b>{r.rendu}</b> à corriger</span><span><b>{r.corrige}</b> corrigé{r.corrige > 1 ? 's' : ''}</span>
      <span><b>{r.en_cours + r.ouvert}</b> en cours</span><span><b>{r.afaire}</b> pas commencé{r.afaire > 1 ? 's' : ''}</span>
      {r.renvoye > 0 && <span><b>{r.renvoye}</b> renvoyé{r.renvoye > 1 ? 's' : ''}</span>}
      <span style={{ flex: 1 }}/>
      {detail.eleves.length >= 6 && <input type="search" value={rech} onChange={e => setRech(e.target.value)} placeholder="Chercher un élève…" aria-label="Chercher un élève" className="mc-champ mc-recherche-eleve" data-recherche-eleve/>}
      {detail.eleves.length >= 3 && <select value={tri} onChange={e => setTri(e.target.value)} className="gr-select" aria-label="Trier les élèves" data-tri-eleves><option value="pseudo">Ordre de la classe</option><option value="etat">À corriger d’abord</option>{Object.keys(carnetT).length > 0 && <option value="prenom">Prénom (A → Z)</option>}</select>}
      <select value={filtre} onChange={e => setFiltre(e.target.value)} className="gr-select" aria-label="Filtrer les élèves">{Object.entries(FILTRES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      {docsCR.length > 0 && !Vue && <button onClick={imprimerTous} className="mc-lien" data-imprimer-tous title="Un seul document PDF ou papier avec le compte rendu de chaque élève de la liste, une page de départ par élève"><Pic n="printer"/>Imprimer les comptes rendus</button>}
      <button onClick={recharger} className="mc-lien"><Pic n="refresh"/>Actualiser</button>
    </div>
    {impr && <p className="gr-note" role="status" data-impr-etat>{impr}</p>}
    {autres.length > 0 && <div className="mc-communs" data-docs-communs>{autres.map(x => <div key={x.id} className="mc-commun">
      <IconeFichier type={typeDe(x.outil, false)} t={22}/>
      <span><b>{x.titre}</b><span className="gr-note"> · {x.mode === 'commun' ? 'un seul document pour toute la classe, modifiable par tous' : MODES[x.mode].nom.toLowerCase()}</span></span>
      {x.mode === 'commun' && x.commun && <button onClick={() => ouvrirOnglet(x.outil, x.commun)} className="mc-bouton" data-ouvrir-commun={x.commun}>Ouvrir <Pic n="external"/></button>}
    </div>)}</div>}
    <div className="mc-tableau" role="region" aria-label="Travaux des élèves" tabIndex={0}>
      <table>
        <thead><tr><th>Élève</th><th>État</th>{copies.map(x => <th key={x.id} title={x.titre}><IconeFichier type={typeDe(x.outil, x.outil === 'texte' && x.mode !== 'lecture')} t={20}/> {x.titre}<div className="gr-note mc-th-mode" data-mode-copie>une copie par élève (partagée au sein d’un groupe)</div></th>)}<th>Niveau</th><th></th></tr></thead>
        <tbody>{visibles.map(e => {
          const st = etatEleve(e), retard = enRetard({ echeance: detail.echeance, rendu_le: e.rendu_le }) && st !== 'corrige';
          return <tr key={e.eleve} data-ligne-eleve={e.identifiant} onContextMenu={ev => ouvrirMenu(ev, e)}>
            <td><b>{carnetT[e.identifiant.toLowerCase()] || e.identifiant}</b>{carnetT[e.identifiant.toLowerCase()] && <span className="gr-note"> ({e.identifiant})</span>}{pseudoDe(carnetT, e.identifiant) && <span className="gr-note" data-eleve-pseudo> · {pseudoDe(carnetT, e.identifiant)}</span>}{e.groupe && <span className="mc-groupe-pastille" data-groupe-lettre={lettreGroupe(detail.eleves, e.groupe)} title="Travaille en groupe"> · groupe {lettreGroupe(detail.eleves, e.groupe)}</span>}</td>
            <td><Pastille etat={st}/>{retard && <span className="mc-retard"> en retard</span>}{e.rendu_le && <div className="gr-note">rendu le {dateHeure(e.rendu_le)}</div>}</td>
            {copies.map(x => {
              const c = e.copies && e.copies[x.id], ec = etatCopie(c), actif = vue && vue.copie === c?.id;
              return <td key={x.id}>{ec === 'aucune' ? <span className="gr-note">—</span> :
                <span className="mc-case-voir">
                  <button onClick={() => (Vue ? setVue(actif ? null : { eleve: e.eleve, copie: c.id, outil: x.outil, identifiant: e.identifiant }) : ouvrirCopie(x.outil, c.id))} className={`mc-case-copie${Vue && actif ? ' mc-case-active' : ''}`} data-voir-copie={c.id} title="Ouvrir la copie de l’élève dans un nouvel onglet (lecture seule, suivie en direct)">
                    {Vue && actif ? 'Fermer' : ec === 'modifiee' ? `Voir · ${dateHeure(c.maj)}` : 'Ouverte, intacte'}{!Vue && <> <Pic n="external"/></>}</button>
                  {!Vue && <button onClick={() => setVue(actif ? null : { eleve: e.eleve, copie: c.id, outil: x.outil, identifiant: e.identifiant })} className={`mc-case-ici${actif ? ' mc-case-active' : ''}`} data-voir-ici={c.id} title={actif ? 'Fermer l’aperçu sous le tableau' : 'Aperçu sous le tableau, dans cette page'}>{actif ? 'Fermer' : 'aperçu ici'}</button>}
                </span>}</td>;
            })}
            <td>{e.niveau || ''}</td>
            <td className="mc-actions-ligne"><button onClick={() => setRetourDe(retourDe === e.eleve ? null : e.eleve)} className="mc-lien" data-retour-eleve={e.identifiant}>{e.retour_le ? 'Modifier le retour' : 'Retour'}</button>
              <button type="button" className="mc-plus" onClick={ev => ouvrirMenu(ev, e)} aria-label={`Plus d’actions pour ${e.identifiant}`} title="Plus d’actions" data-plus-eleve={e.identifiant}>⋮</button></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    {menu && <MenuContexte x={menu.x} y={menu.y} items={menu.items} fermer={() => setMenu(null)}/>}
    {retourDe && <FormRetour key={retourDe} cours={cours} devoir={detail.id} eleve={detail.eleves.find(e => e.eleve === retourDe)} tous={detail.eleves} fermer={() => setRetourDe(null)} apres={recharger}/>}
    {vue && ouverte && <div className="mc-visionneuse">
      <div className="gr-ligne-btn"><b>Copie de {nomAffiche(carnetT, vue.identifiant)}</b><button onClick={() => setRetourDe(vue.eleve)} className="mc-lien">Faire un retour</button><button onClick={() => setVue(null)} className="mc-lien">Fermer</button></div>
      {Vue ? <Vue key={vue.copie} id={vue.copie} identifiant={vue.identifiant} outil={vue.outil}/> : <Suspense fallback={<div className="gr-note">Chargement de la copie…</div>}><Visionneuse key={vue.copie} id={vue.copie} identifiant={vue.identifiant} outil={vue.outil} surRetour={recharger}/></Suspense>}
    </div>}
  </div>;
}

function FormRetour({ devoir, eleve, fermer, apres, tous = [], cours = COURS }) {
  const carnetR = useCarnet(), nomR = idf => nomAffiche(carnetR, idf);
  const camarades = eleve.groupe ? tous.filter(m => m.groupe === eleve.groupe && m.eleve !== eleve.eleve) : [];
  const [niveaux, setNiveaux] = useState(() => Object.fromEntries(camarades.map(m => [m.eleve, m.niveau || eleve.niveau || ''])));
  const [texte, setTexte] = useState(eleve.retour || ''), [niveau, setNiveau] = useState(eleve.niveau || ''), [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState('');
  const envoyer = async renvoyer => {
    setOccupe(true); setErreur('');
    try {
      await cours.retour(devoir, eleve.eleve, texte, niveau, renvoyer);
      for (const m of camarades) { const n = (niveaux[m.eleve] ?? niveau).trim(); if (n !== niveau.trim()) await cours.niveau(devoir, m.eleve, n); }
      await apres(); fermer();
    } catch (e) { setErreur(message(e)); } finally { setOccupe(false); }
  };
  return <div className="mc-retour" data-form-retour={eleve.identifiant}>
    <b>Retour pour {nomR(eleve.identifiant)}{camarades.length > 0 && <> et son groupe ({camarades.map(m => nomR(m.identifiant)).join(', ')})</>}</b>
    {camarades.length > 0 && <div className="gr-note">Le commentaire est commun au groupe ; vous pouvez ajuster le niveau de chacun.</div>}
    <textarea value={texte} onChange={e => setTexte(e.target.value)} maxLength={1000} rows={3} className="mc-champ" placeholder="Commentaire pour l’élève…" aria-label="Commentaire"/>
    <div className="gr-ligne-btn">
      <label>Niveau <input value={niveau} onChange={e => setNiveau(e.target.value)} maxLength={20} className="mc-champ mc-niveau" placeholder="A, 14/20…" aria-label="Niveau"/></label>
      {camarades.map(m => <label key={m.eleve}>Niveau de {nomR(m.identifiant)} <input value={niveaux[m.eleve] ?? ''} onChange={e => setNiveaux(v => ({ ...v, [m.eleve]: e.target.value }))} maxLength={20} className="mc-champ mc-niveau" placeholder={niveau || 'A, 14/20…'} aria-label={`Niveau de ${m.identifiant}`} data-niveau-camarade={m.identifiant}/></label>)}
      <button onClick={() => envoyer(false)} disabled={occupe} className="mc-bouton-principal" data-envoyer-retour="1">Envoyer le retour</button>
      <button onClick={() => envoyer(true)} disabled={occupe} className="mc-bouton" title="L’élève peut de nouveau modifier ses copies puis rendre">Renvoyer pour correction</button>
      <button onClick={fermer} className="mc-lien">Annuler</button>
    </div>
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
  </div>;
}
