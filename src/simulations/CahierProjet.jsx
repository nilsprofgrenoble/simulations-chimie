import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { useSession, estProf, estEleve } from "../serveur";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { imprimerPage, MSG_FENETRE_BLOQUEE, paginer, STYLE_COMPTE_RENDU, LOGO_SVG } from "../impression";
import { PROJET, ouvrirCahier, groupeDemande, optionOuverture, aujourdhui, jourDe } from "../projetServeur";
import { demandeTardive, dateFr } from "./cahierProjet";
import { fichesHtml, STYLE_IMPRESSION_FICHE } from "./cahierProjetFiche";
import { FormDemande, ResumeDemande, PastilleStatut, Pastille } from "./DemandeMateriel";
import { ImagesSeance } from "./ImagesSeance";
import { cahierHtml, seanceHtml, STYLE_CAHIER, STYLE_SEANCE, STYLE_IMPRESSION_CAHIER } from "./cahierProjetImpression";
import { DocumentsProjet, useDocumentsProjet } from "./DocumentsProjet";
import { champ, carte, lien, ACCENT, GRIS, VERT, ROUGE } from "./cahierProjetStyle";

// ═══════════════════════════════════════════════════════════════════════════
//  CAHIER DE PROJET (TSTL), version réelle (base : supabase/66-cahier-projet.sql).
//  • Page 403 « Cahier de projet » : le cahier d'un groupe. Les membres écrivent (page de garde, séances, demandes de matériel) ;
//    le professeur lit, laisse un retour par séance et décide des demandes.
//  • ProjetsProf : « Mes classes » › « Donner du travail » › « Cahiers de projet » (groupes, demandes à valider, impression des fiches d'un jour).
//  • CarteProjetEleve : carte « Mon cahier de projet » de l'espace élève (rien si l'élève n'a pas de groupe).
//  Aucun nom d'élève sur le serveur : les membres sont désignés par leur identifiant ; le professeur voit en plus les prénoms de son carnet (resté dans son navigateur).
// ═══════════════════════════════════════════════════════════════════════════
const titreStyle = { fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '-0.01em', color: '#0c1a2e', margin: 0, lineHeight: 1.2 };
const heure = t => (t ? new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '');
const pastilleBouton = { padding: 0, border: 'none', background: 'none', font: 'inherit', cursor: 'pointer' };
const demandeVide = seance => ({ id: null, seance, titre: '', objectifs: '', dateManip: '', heure: '', matiere: 'CHIMIE', verrerie: [], solutions: [], dessin: null, statut: 'brouillon', motif: '' });
const SEANCE_VIDE = { date: '', objectifs: '', travail: '', sources: '', ia: false, ia_verifie: false, pense: '' };
const memeSeance = (a, b) => ['date', 'objectifs', 'travail', 'sources', 'ia', 'ia_verifie', 'pense'].every(k => (a[k] ?? '') === (b[k] ?? ''));

function Erreur({ texte }) {
  return texte ? <div role="alert" style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, color: '#7f1d1d', fontSize: 14 }}>{texte}</div> : null;
}

// ── Impression des fiches validées ─────────────────────────────────────────
function imprimerFiches(demandes) {
  const corps = fichesHtml(demandes.map(d => ({ d, dessin: d.dessin, groupe: { classe: d.classe || '', numero: d.numero ?? '' }, dateDemande: jourDe(d.envoyee_le) || aujourdhui() })));
  const titre = demandes.length === 1 ? `Demande de matériel - groupe ${demandes[0].numero}` : `Demandes de matériel - ${dateFr(demandes[0].dateManip)}`;
  if (!imprimerPage({ titre, corps, styleSup: STYLE_IMPRESSION_FICHE })) return false;
  Promise.resolve(PROJET.imprimees(demandes.map(d => d.id))).catch(() => { /* simple repère, sans conséquence */ });
  return true;
}

// ── Décision du professeur sur une demande envoyée ─────────────────────────
function Decision({ d, onFait }) {
  const [motif, setMotif] = useState(''), [occupe, setOccupe] = useState(false), [err, setErr] = useState('');
  const decider = statut => {
    setOccupe(true); setErr('');
    PROJET.decider(d.id, statut, statut === 'refusee' ? motif : null).then(onFait).catch(e => setErr(e.message)).finally(() => setOccupe(false));
  };
  return (
    <div style={{ display: 'grid', gap: 8, paddingTop: 8, borderTop: `1px dashed ${KIT.bord}` }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-valider-demande disabled={occupe} onClick={() => decider('validee')} style={{ ...styleBouton(true, VERT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="check" t={16} />Valider</button>
        <input aria-label="Mot pour le groupe en cas de refus" placeholder="Mot pour le groupe (en cas de refus)" value={motif} maxLength={300} onChange={e => setMotif(e.target.value)} style={{ ...champ, flex: '1 1 220px' }} />
        <button type="button" data-refuser-demande disabled={occupe} onClick={() => decider('refusee')} style={{ ...styleBouton(false, ROUGE), color: ROUGE }}>Refuser</button>
      </div>
      <Erreur texte={err} />
    </div>);
}

function EnteteDemande({ d, avecGroupe }) {
  const tardive = d.statut !== 'brouillon' && demandeTardive(d.dateManip, jourDe(d.envoyee_le) || aujourdhui());
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <b style={{ fontSize: 15.5, color: '#0c1a2e' }}>{avecGroupe ? `Groupe ${d.numero} · ` : ''}{d.titre || 'Demande sans titre'}</b>
      <PastilleStatut statut={d.statut} />
      {tardive && <Pastille couleur="#78350f" fond="#fff4dd" data-pastille-tardive><Pic n="warn" t={14} />Demande tardive</Pastille>}
      {d.imprimee_le && <Pastille couleur={GRIS} fond="#f1f5f9"><Pic n="printer" t={14} />imprimée</Pastille>}
      <span style={{ fontSize: 13.5, color: GRIS }}>{d.dateManip ? `manipulation le ${dateFr(d.dateManip)}${d.heure ? ` à ${d.heure}` : ''}` : 'date à choisir'}{d.seance ? ` · séance ${d.seance}` : ''}</span>
    </div>);
}

// ═══════════════════════════════════════════════════════════════════════════
//  ONGLET « PROJETS » (professeur)
// ═══════════════════════════════════════════════════════════════════════════
function ChoixEleves({ eleves, choisis, setChoisis, pris }) {
  const carnet = useCarnet();
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {eleves.map(e => {
        const ailleurs = pris.get(e.user_id), coche = choisis.includes(e.user_id);
        return (
          <label key={e.user_id} title={ailleurs ? `Déjà dans le groupe ${ailleurs}` : undefined} style={{ display: 'inline-flex', gap: 5, alignItems: 'center', padding: '4px 9px', borderRadius: 999, fontSize: 13.5,
            border: `1px solid ${coche ? ACCENT : KIT.bord}`, background: coche ? '#eaf2fb' : '#fff', color: ailleurs ? '#94a3b8' : KIT.txt, cursor: ailleurs ? 'default' : 'pointer' }}>
            <input type="checkbox" disabled={!!ailleurs} checked={coche} onChange={ev => setChoisis(ev.target.checked ? [...choisis, e.user_id] : choisis.filter(x => x !== e.user_id))} />
            {nomAffiche(carnet, e.identifiant)}{ailleurs ? ` (gr. ${ailleurs})` : ''}</label>);
      })}
    </div>);
}

function LigneGroupe({ gr, eleves, pris, naviguer, onChange }) {
  const carnet = useCarnet();
  const [edition, setEdition] = useState(false), [choisis, setChoisis] = useState([]), [err, setErr] = useState(''), [occupe, setOccupe] = useState(false);
  const ouvrirEdition = () => { setChoisis(gr.membres.map(m => m.eleve)); setEdition(true); setErr(''); };
  const prisSaufMoi = useMemo(() => new Map([...pris].filter(([, n]) => n !== gr.numero)), [pris, gr.numero]);
  const enregistrer = () => { setOccupe(true); setErr(''); PROJET.membres(gr.id, choisis).then(() => { setEdition(false); onChange(); }).catch(e => setErr(e.message)).finally(() => setOccupe(false)); };
  const supprimer = () => {
    if (!window.confirm(`Supprimer le groupe ${gr.numero} ? Son cahier et ses demandes de matériel seront effacés définitivement.`)) return;
    PROJET.supprimerGroupe(gr.id).then(onChange).catch(e => setErr(e.message));
  };
  return (
    <div data-groupe-projet={gr.numero} style={{ ...carte, display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <b style={{ fontSize: 16, color: '#0c1a2e' }}>Groupe {gr.numero}</b>
        <span style={{ color: GRIS, fontSize: 14, flex: '1 1 160px', minWidth: 0 }}>{gr.thematique || <i>thématique pas encore écrite</i>}</span>
        <span role="img" aria-label={`${gr.ecrites} séances écrites sur ${gr.nb_seances}`} title={`${gr.ecrites} séances écrites sur ${gr.nb_seances}`} style={{ width: 110, height: 8, borderRadius: 4, background: '#e2e8f0', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${Math.min(100, (gr.ecrites / gr.nb_seances) * 100)}%`, background: ACCENT }} /></span>
        <span style={{ fontSize: 13, color: GRIS, whiteSpace: 'nowrap' }}>{gr.ecrites} séance{gr.ecrites > 1 ? 's' : ''} sur {gr.nb_seances}</span>
        {gr.retours > 0 && <button type="button" data-aller-retour={gr.numero} title="Ouvrir le cahier à la première séance à relire" onClick={() => ouvrirCahier(naviguer, gr.id, 'retour')} style={pastilleBouton}><Pastille couleur={ACCENT} fond="#eaf2fb">{gr.retours} retour{gr.retours > 1 ? 's' : ''} à faire&nbsp;›</Pastille></button>}
        {gr.demandes > 0 && <button type="button" data-aller-demandes={gr.numero} title="Aller aux demandes de matériel à valider" onClick={() => document.querySelector('[data-demandes-a-valider]')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} style={pastilleBouton}><Pastille couleur="#8a4b00" fond="#fff4dd">{gr.demandes} demande{gr.demandes > 1 ? 's' : ''} à valider&nbsp;›</Pastille></button>}
      </div>
      <div style={{ fontSize: 13.5, color: GRIS }}>Membres&nbsp;: {gr.membres.map(m => nomAffiche(carnet, m.identifiant)).join(', ')}</div>
      {edition
        ? <div style={{ display: 'grid', gap: 8 }}>
          <ChoixEleves eleves={eleves} choisis={choisis} setChoisis={setChoisis} pris={prisSaufMoi} />
          <div style={{ display: 'flex', gap: 10 }}><button type="button" disabled={occupe || !choisis.length} onClick={enregistrer} style={styleBouton(true, ACCENT)}>Enregistrer les membres</button><button type="button" onClick={() => setEdition(false)} style={lien}>Annuler</button></div></div>
        : <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" data-ouvrir-cahier={gr.numero} onClick={() => ouvrirCahier(naviguer, gr.id)} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="book" t={16} />Ouvrir le cahier</button>
          <button type="button" onClick={ouvrirEdition} style={lien}>Changer les membres</button>
          <button type="button" onClick={supprimer} style={{ ...lien, color: ROUGE }}>Supprimer le groupe</button></div>}
      <Erreur texte={err} />
    </div>);
}

function NouveauGroupe({ classe, eleves, pris, numeros, onFait }) {
  const prochain = useMemo(() => { let n = 1; while (numeros.includes(n)) n += 1; return n; }, [numeros]);
  const [ouvert, setOuvert] = useState(false), [numero, setNumero] = useState(prochain), [choisis, setChoisis] = useState([]), [err, setErr] = useState(''), [occupe, setOccupe] = useState(false);
  const creer = e => {
    e.preventDefault(); setOccupe(true); setErr('');
    PROJET.creerGroupe(classe.id, Number(numero), choisis).then(() => { setChoisis([]); setOuvert(false); onFait(); }).catch(x => setErr(x.message)).finally(() => setOccupe(false));
  };
  if (!ouvert) return <div><button type="button" data-nouveau-groupe onClick={() => setOuvert(true)} style={{ ...styleBouton(true, VERT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="plus" t={16} />Nouveau groupe de projet</button></div>;
  return (
    <form onSubmit={creer} data-form-groupe style={{ ...carte, display: 'grid', gap: 10 }}>
      <label style={{ fontSize: 14, fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center' }}>Numéro du groupe
        <input type="number" min={1} max={99} value={numero} onChange={e => setNumero(e.target.value)} style={{ ...champ, width: 80 }} /></label>
      <div style={{ fontSize: 14, fontWeight: 700 }}>Élèves du groupe <span style={{ fontWeight: 500, color: GRIS }}>(1 à 6 ; un élève n’est que dans un groupe de projet)</span></div>
      <ChoixEleves eleves={eleves} choisis={choisis} setChoisis={setChoisis} pris={pris} />
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button type="submit" data-creer-groupe disabled={occupe || !choisis.length || !(Number(numero) >= 1)} style={{ ...styleBouton(true, VERT), opacity: choisis.length ? 1 : 0.5 }}>Créer le groupe</button>
        <button type="button" onClick={() => setOuvert(false)} style={lien}>Annuler</button></div>
      <Erreur texte={err} />
    </form>);
}

export function ProjetsProf({ classe, eleves, naviguer }) {
  const [groupes, setGroupes] = useState(null), [demandes, setDemandes] = useState([]), [err, setErr] = useState(''), [bloque, setBloque] = useState(false), [anciennes, setAnciennes] = useState(false);
  const charger = useCallback(() => {
    Promise.all([PROJET.groupes(classe.id), PROJET.demandesClasse(classe.id)]).then(([gr, dm]) => { setErr(''); setGroupes(gr || []); setDemandes(dm); })
      .catch(e => { setGroupes([]); setErr(e.status === 404 ? 'Le cahier de projet n’est pas encore installé sur le serveur.' : e.message); });
  }, [classe.id]);
  useEffect(() => { charger(); }, [charger]);
  const pris = useMemo(() => new Map((groupes || []).flatMap(gr => gr.membres.map(m => [m.eleve, gr.numero]))), [groupes]);
  const aValider = demandes.filter(d => d.statut === 'envoyee');
  const auj = aujourdhui();
  const validees = demandes.filter(d => d.statut === 'validee' && (anciennes || !d.dateManip || d.dateManip >= auj));
  const parJour = useMemo(() => {
    const m = new Map();
    validees.forEach(d => { const k = d.dateManip || ''; m.set(k, [...(m.get(k) || []), d]); });
    return [...m.entries()].sort(([a], [b]) => (a || '9').localeCompare(b || '9'));
  }, [validees]);
  const nbAnciennes = demandes.filter(d => d.statut === 'validee' && d.dateManip && d.dateManip < auj).length;
  if (groupes === null) return <div role="status" style={{ color: KIT.txt2 }}>Chargement des projets…</div>;
  return (
    <div data-projets-prof style={{ display: 'grid', gap: 18 }}>
      <Erreur texte={err} />
      <section style={{ display: 'grid', gap: 10 }}>
        <h3 style={{ ...titreStyle, fontSize: 19 }}>Groupes de projet</h3>
        <p style={{ margin: 0, fontSize: 14, color: GRIS }}>Chaque groupe a un cahier de 15 séances que tous ses membres écrivent, et y fait ses demandes de matériel. Vous lisez, vous laissez un retour par séance, vous validez les demandes.</p>
        {groupes.length === 0 && <div style={{ fontSize: 14.5, color: GRIS }}>Aucun groupe pour l’instant.</div>}
        {groupes.map(gr => <LigneGroupe key={gr.id} gr={gr} eleves={eleves} pris={pris} naviguer={naviguer} onChange={charger} />)}
        {eleves.length > 0 && <NouveauGroupe key={groupes.map(x => x.numero).join()} classe={classe} eleves={eleves} pris={pris} numeros={groupes.map(x => x.numero)} onFait={charger} />}
      </section>

      <section data-demandes-a-valider style={{ display: 'grid', gap: 10 }}>
        <h3 style={{ ...titreStyle, fontSize: 19 }}>Demandes de matériel à valider {aValider.length > 0 && <Pastille couleur="#8a4b00" fond="#fff4dd">{aValider.length}</Pastille>}</h3>
        {aValider.length === 0 && <div style={{ fontSize: 14.5, color: GRIS }}>Aucune demande en attente.</div>}
        {aValider.map(d => (
          <div key={d.id} data-demande={d.id} style={{ ...carte, display: 'grid', gap: 10 }}>
            <EnteteDemande d={d} avecGroupe />
            <ResumeDemande d={d} avecSecurite />
            <Decision d={d} onFait={charger} />
          </div>))}
      </section>

      <section data-demandes-validees style={{ display: 'grid', gap: 10 }}>
        <h3 style={{ ...titreStyle, fontSize: 19 }}>Fiches à imprimer pour les techniciennes</h3>
        {bloque && <Erreur texte={MSG_FENETRE_BLOQUEE} />}
        {parJour.length === 0 && <div style={{ fontSize: 14.5, color: GRIS }}>Aucune demande validée à venir.</div>}
        {parJour.map(([jour, liste]) => (
          <div key={jour || 'sans'} data-jour={jour} style={{ ...carte, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <b style={{ fontSize: 15.5 }}>{jour ? `Manipulations du ${dateFr(jour)}` : 'Sans date'}</b>
              <button type="button" data-imprimer-jour={jour} onClick={() => { setBloque(!imprimerFiches(liste)); setTimeout(charger, 1500); }} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="printer" t={16} />Imprimer {liste.length > 1 ? `les ${liste.length} fiches` : 'la fiche'}</button>
            </div>
            {liste.map(d => (
              <div key={d.id} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 14 }}>
                <EnteteDemande d={d} avecGroupe />
                <button type="button" onClick={() => setBloque(!imprimerFiches([d]))} style={lien}>Imprimer seule</button>
              </div>))}
          </div>))}
        {nbAnciennes > 0 && <div><button type="button" onClick={() => setAnciennes(a => !a)} style={lien}>{anciennes ? 'Masquer' : 'Voir'} les {nbAnciennes} demande{nbAnciennes > 1 ? 's' : ''} des jours passés</button></div>}
      </section>
    </div>);
}

// ═══════════════════════════════════════════════════════════════════════════
//  CARTE DE L'ESPACE ÉLÈVE
// ═══════════════════════════════════════════════════════════════════════════
export function CarteProjetEleve({ naviguer }) {
  const [groupes, setGroupes] = useState([]);
  useEffect(() => { let vivant = true; PROJET.mesGroupes().then(r => { if (vivant) setGroupes(r || []); }).catch(() => { /* pas de cahier : rien à montrer */ }); return () => { vivant = false; }; }, []);
  if (!groupes.length) return null;
  return (
    <section data-carte-projet style={{ display: 'grid', gap: 8, margin: '0 0 14px' }}>
      {groupes.map(gr => (
        <button key={gr.id} type="button" data-ouvrir-mon-cahier onClick={() => ouvrirCahier(naviguer, gr.id)} style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', padding: '12px 14px', background: '#fff', border: `1.5px solid ${ACCENT}`, borderRadius: 16, cursor: 'pointer', font: 'inherit' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 40, borderRadius: 12, background: '#eaf2fb', color: ACCENT, display: 'grid', placeItems: 'center' }}><Pic n="book" t={24} /></span>
          <span style={{ flex: 1, minWidth: 0, lineHeight: 1.35 }}><b style={{ display: 'block', color: '#0c1a2e', fontSize: 15.5 }}>Mon cahier de projet · groupe {gr.numero}</b><span style={{ color: GRIS, fontSize: 13.5 }}>{gr.thematique || 'Thématique à écrire'} · {gr.classe}</span></span>
          <span style={{ color: ACCENT, fontWeight: 800 }}>Ouvrir ›</span>
        </button>))}
    </section>);
}

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 403 : LE CAHIER D'UN GROUPE
// ═══════════════════════════════════════════════════════════════════════════
function Garde({ cahier, peutEcrire, onEnregistre, nom }) {
  const [t, setT] = useState(cahier.thematique), [p, setP] = useState(cahier.problematique), [err, setErr] = useState(''), [ok, setOk] = useState(false), [occupe, setOccupe] = useState(false);
  // la page de garde s'écrit une fois : tant qu'elle est complète, elle se replie en quelques lignes (bouton « Modifier »)
  const [ouverte, setOuverte] = useState(!(cahier.thematique && cahier.problematique));
  const modifie = t !== cahier.thematique || p !== cahier.problematique;
  const enregistrer = () => { setOccupe(true); setErr(''); PROJET.garde(cahier.id, t, p, cahier.maj).then(() => { setOk(true); onEnregistre(); }).catch(e => setErr(e.message)).finally(() => setOccupe(false)); };
  const entete = <div style={{ fontSize: 13, fontWeight: 700, color: GRIS }}>Cahier de projet numérique · {cahier.classe} · groupe {cahier.numero} · {cahier.membres.map(nom).join(', ')}</div>;
  return (
    <div data-page-garde style={{ ...carte, display: 'grid', gap: 8 }}>
      {entete}
      {peutEcrire && ouverte
        ? <>
          <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Thématique du projet<input value={t} maxLength={200} onChange={e => { setT(e.target.value); setOk(false); }} style={{ ...champ, fontWeight: 400 }} /></label>
          <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Problématique<textarea value={p} maxLength={600} rows={2} onChange={e => { setP(e.target.value); setOk(false); }} style={{ ...champ, fontWeight: 400, resize: 'vertical' }} /></label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button type="button" disabled={!modifie || occupe} onClick={enregistrer} style={{ ...styleBouton(modifie, ACCENT), opacity: modifie ? 1 : 0.6 }}>Enregistrer la page de garde</button>
            {ok && !modifie && <span style={{ color: VERT, fontSize: 13.5, fontWeight: 700 }}>Enregistré</span>}</div>
          <Erreur texte={err} /></>
        : <>
          <h2 style={{ ...titreStyle, fontSize: 20 }}>{cahier.thematique || 'Thématique pas encore écrite'}</h2>
          <p style={{ margin: 0, fontSize: 14.5, color: KIT.txt, lineHeight: 1.5 }}><b>Problématique&nbsp;:</b> {cahier.problematique || <i>pas encore écrite</i>}</p>
          {peutEcrire && <div><button type="button" data-modifier-garde onClick={() => setOuverte(true)} style={lien}>Modifier la page de garde</button></div>}</>}
    </div>);
}

function Champ({ libelle, aide, valeur, set, lecture, rows = 3, max, data, refChamp, onCurseur }) {
  return (
    <label style={{ display: 'grid', gap: 4, fontSize: 14, fontWeight: 700, color: KIT.txt }}>{libelle}
      {aide && !lecture && <span style={{ fontWeight: 500, color: GRIS, fontSize: 13, lineHeight: 1.4 }}>{aide}</span>}
      {lecture
        ? <div data-lecture={data} style={{ fontWeight: 400, whiteSpace: 'pre-wrap', lineHeight: 1.5, padding: '8px 10px', background: '#f8fafc', borderRadius: 10, minHeight: 20, color: valeur ? KIT.txt : GRIS }}>{valeur || '—'}</div>
        : <textarea ref={refChamp} data-champ={data} value={valeur} maxLength={max} onChange={e => set(e.target.value)} onSelect={onCurseur} onBlur={onCurseur} rows={rows} style={{ ...champ, fontWeight: 400, lineHeight: 1.5, resize: 'vertical' }} />}
    </label>);
}

function Seance({ cahier, n, peutEcrire, prof, onRecharger, onImprimer }) {
  const serveur = cahier.seances.find(s => s.n === n);
  const precedente = cahier.seances.find(s => s.n === n - 1);
  const jour = aujourdhui();
  const ecrite = !!(serveur && (serveur.travail || serveur.objectifs || serveur.pense));
  // une séance pas encore écrite s'ouvre avec la date du jour déjà remplie
  const base = useMemo(() => (serveur
    ? { date: serveur.date || (peutEcrire && !ecrite ? jour : ''), objectifs: serveur.objectifs, travail: serveur.travail, sources: serveur.sources, ia: serveur.ia, ia_verifie: serveur.ia_verifie, pense: serveur.pense }
    : { ...SEANCE_VIDE, date: peutEcrire ? jour : '' }), [serveur, peutEcrire, ecrite, jour]);
  const [s, setS] = useState(base), [etat, setEtat] = useState(''), [err, setErr] = useState(''), [conflit, setConflit] = useState(null);
  // version lue : toujours renvoyée au serveur (une séance qui ne porte qu'un retour du professeur n'a pas d'auteur, le serveur l'accepte)
  const maj = useRef(serveur?.maj || null);
  const avant = useRef(base), envoye = useRef(null);
  const prerempli = !ecrite && !s.objectifs && precedente?.pense ? precedente.pense : '';
  // nouvelle version du serveur : on la prend, sauf si l'élève a continué d'écrire depuis (son texte est gardé et repartira)
  useEffect(() => {
    maj.current = serveur?.maj || null;
    setS(cur => (memeSeance(cur, avant.current) || (envoye.current && memeSeance(cur, envoye.current)) ? base : cur));
    avant.current = base;
  }, [base, serveur]);
  const modifie = !memeSeance(s, base);
  const enregistrer = useCallback(() => {
    if (!peutEcrire) return;
    const aEnvoyer = { ...s, date: s.date || aujourdhui(), objectifs: s.objectifs || prerempli };
    setEtat('enregistrement'); setErr(''); envoye.current = s;
    PROJET.seance(cahier.id, n, aEnvoyer, maj.current)
      .then(m => { maj.current = m; setEtat(`Enregistré à ${heure(m)}`); onRecharger(); })
      .catch(e => { setEtat(''); if (/camarade/.test(e.message)) { setConflit(aEnvoyer); onRecharger(); } else setErr(e.message); });
  }, [peutEcrire, s, prerempli, cahier.id, n, onRecharger]);
  // enregistrement automatique 4 s après la dernière frappe
  useEffect(() => {
    if (!peutEcrire || !modifie || conflit) return undefined;
    const t = setTimeout(enregistrer, 4000);
    return () => clearTimeout(t);
  }, [s, peutEcrire, modifie, conflit, enregistrer]);
  // changer de séance (ou quitter) avant l'enregistrement automatique ne perd rien : le texte en attente part au moment de partir
  const enAttente = useRef(null);
  useEffect(() => { enAttente.current = peutEcrire && modifie && !conflit ? { s: { ...s, date: s.date || aujourdhui(), objectifs: s.objectifs || prerempli }, maj: maj.current } : null; });
  useEffect(() => () => {
    const p = enAttente.current;
    if (p) PROJET.seance(cahier.id, n, p.s, p.maj).then(() => onRecharger()).catch(() => { /* le texte reste visible dans la séance si on revient */ });
  }, [cahier.id, n, onRecharger]);
  const set = k => v => { setS(x => ({ ...x, [k]: v })); setEtat(''); };
  const lecture = !peutEcrire;
  // « Citer dans le texte » : écrit « (figure k) » dans « Ce que nous avons fait », à la place du curseur (à la fin si le curseur n'a jamais été posé)
  const champTravail = useRef(null), curseur = useRef(null);
  const noterCurseur = () => { const t = champTravail.current; if (t) curseur.current = [t.selectionStart, t.selectionEnd]; };
  const citer = k => {
    const ref = `(figure ${k})`;
    setS(x => {
      const t = x.travail || '', [a, b] = curseur.current && curseur.current[1] <= t.length ? curseur.current : [t.length, t.length];
      const avant = t.slice(0, a), apres = t.slice(b);
      const sep = avant && !/[\s(]$/.test(avant) ? ' ' : '', fin = apres && !/^[\s.,;:)]/.test(apres) ? ' ' : '';
      const nv = `${avant}${sep}${ref}${fin}${apres}`;
      if (nv.length > 30000) return x;
      const pos = (avant + sep + ref).length;
      curseur.current = [pos, pos];
      setTimeout(() => { const el = champTravail.current; if (el) { el.focus(); el.setSelectionRange(pos, pos); } }, 0);
      return { ...x, travail: nv };
    });
    setEtat('');
  };
  return (
    <article data-seance-ouverte={n} style={{ ...carte, display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <h3 style={{ ...titreStyle, fontSize: 19 }}>Séance {n}</h3>
        {lecture ? <span style={{ color: GRIS, fontSize: 14 }}>{s.date ? dateFr(s.date) : ''}</span>
          : <input type="date" aria-label="Date de la séance" value={s.date} onChange={e => set('date')(e.target.value)} style={{ ...champ, padding: '4px 8px', fontSize: 14 }} />}
        {peutEcrire && <span data-etat-enregistrement style={{ fontSize: 13, color: modifie ? '#8a4b00' : VERT, fontWeight: 700 }}>{etat === 'enregistrement' ? 'Enregistrement…' : modifie ? 'Modifications non enregistrées' : etat}</span>}
        <button type="button" data-imprimer-seance onClick={() => { if (modifie) enregistrer(); onImprimer(n); }} title="Voir la séance mise en page, puis l’imprimer ou l’enregistrer en PDF" style={{ ...lien, marginLeft: 'auto', display: 'inline-flex', gap: 5, alignItems: 'center', textDecoration: 'none', fontSize: 14 }}><Pic n="printer" t={16} />Imprimer · PDF</button>
      </div>
      {conflit && (
        <div role="alert" data-conflit style={{ display: 'grid', gap: 6, padding: '10px 12px', background: '#fff4dd', border: '1px solid #fcd34d', borderRadius: 12, fontSize: 14, color: '#78350f' }}>
          <b>Un camarade a enregistré cette séance pendant que tu écrivais.</b>
          <span>Sa version est affichée ci-dessous. Ton texte n’a pas été perdu&nbsp;: le voici, copie ce qui manque dans la séance.</span>
          <textarea readOnly value={[conflit.objectifs, conflit.travail, conflit.sources, conflit.pense].filter(Boolean).join('\n\n')} rows={4} style={{ ...champ, background: '#fff' }} />
          <span style={{ display: 'flex', gap: 12 }}>
            <button type="button" onClick={() => { navigator.clipboard?.writeText([conflit.objectifs, conflit.travail, conflit.sources, conflit.pense].filter(Boolean).join('\n\n')).catch(() => {}); }} style={lien}>Copier mon texte</button>
            <button type="button" onClick={() => setConflit(null)} style={lien}>J’ai récupéré mon texte</button></span>
        </div>)}
      {serveur?.retour && <div data-retour-prof style={{ display: 'flex', gap: 8, padding: '8px 12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, fontSize: 14, color: KIT.txt, lineHeight: 1.45 }}><span style={{ color: ACCENT, flex: 'none' }}><Pic n="chat" t={20} /></span><span><b>Retour {prof ? 'que vous avez laissé' : 'de ton professeur'}{serveur.retour_le ? ` (${dateFr(jourDe(serveur.retour_le))})` : ''}&nbsp;:</b> {serveur.retour}</span></div>}
      {prerempli && peutEcrire && <div style={{ padding: '6px 10px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13.5, color: '#14532d' }}>Pense-bête de la séance {n - 1}&nbsp;: <b>{prerempli}</b> <button type="button" onClick={() => set('objectifs')(prerempli)} style={lien}>En faire les objectifs</button></div>}
      <Champ libelle="Objectifs de la séance" valeur={s.objectifs} set={set('objectifs')} lecture={lecture} rows={2} max={2000} data="objectifs" />
      <Champ libelle="Ce que nous avons fait" aide="Avec vos mots : recherches, expériences, mesures, résultats, décisions (par exemple un changement de sujet)." valeur={s.travail} set={set('travail')} lecture={lecture} rows={8} max={30000} data="travail" refChamp={champTravail} onCurseur={noterCurseur} />
      <ImagesSeance groupe={cahier.id} n={n} peutEcrire={peutEcrire} onCiter={citer} />
      <Champ libelle="Sources et outils utilisés" aide="D’où viennent vos informations ? Un texte copié tel quel doit être cité, entre guillemets." valeur={s.sources} set={set('sources')} lecture={lecture} rows={2} max={3000} data="sources" />
      <div style={{ display: 'grid', gap: 4, fontSize: 14, color: KIT.txt }}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" disabled={lecture} checked={s.ia} onChange={e => setS(x => ({ ...x, ia: e.target.checked, ia_verifie: e.target.checked && x.ia_verifie }))} /><span>Nous avons utilisé une IA</span></label>
        {s.ia && <label style={{ display: 'flex', gap: 8, alignItems: 'center', paddingLeft: 24 }}><input type="checkbox" disabled={lecture} checked={s.ia_verifie} onChange={e => set('ia_verifie')(e.target.checked)} /><span><b>Nous avons vérifié ses réponses</b> dans une source fiable (citée ci-dessus).</span></label>}
        {lecture && s.ia && !s.ia_verifie && <Pastille couleur="#78350f" fond="#fff4dd">IA utilisée, réponses non vérifiées</Pastille>}
      </div>
      <Champ libelle="Pense-bête pour la prochaine séance" aide="Il sera proposé comme objectif de la séance suivante." valeur={s.pense} set={set('pense')} lecture={lecture} rows={2} max={1000} data="pense" />
      {peutEcrire && <div><button type="button" data-enregistrer-seance disabled={!modifie || etat === 'enregistrement'} onClick={enregistrer} style={{ ...styleBouton(modifie, ACCENT), opacity: modifie ? 1 : 0.6 }}>Enregistrer</button></div>}
      <Erreur texte={err} />
      {prof && <RetourProf key={`${n}:${serveur?.retour_le || ''}`} cahier={cahier} n={n} actuel={serveur?.retour || ''} onFait={onRecharger} />}
    </article>);
}

function RetourProf({ cahier, n, actuel, onFait }) {
  const [t, setT] = useState(actuel), [err, setErr] = useState(''), [ok, setOk] = useState(false);
  const envoyer = () => { setErr(''); PROJET.retour(cahier.id, n, t).then(() => { setOk(true); onFait(); }).catch(e => setErr(e.message)); };
  return (
    <div data-retour-a-ecrire style={{ display: 'grid', gap: 6, paddingTop: 10, borderTop: `1px dashed ${KIT.bord}` }}>
      <label style={{ display: 'grid', gap: 4, fontSize: 14, fontWeight: 700 }}>Votre retour sur la séance {n} <span style={{ fontWeight: 500, color: GRIS, fontSize: 13 }}>(visible par le groupe)</span>
        <textarea value={t} maxLength={1500} rows={3} onChange={e => { setT(e.target.value); setOk(false); }} style={{ ...champ, fontWeight: 400, resize: 'vertical' }} /></label>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button type="button" data-envoyer-retour disabled={t === actuel} onClick={envoyer} style={{ ...styleBouton(t !== actuel, ACCENT), opacity: t !== actuel ? 1 : 0.6 }}>{t.trim() ? 'Enregistrer le retour' : 'Retirer le retour'}</button>
        {ok && <span style={{ color: VERT, fontSize: 13.5, fontWeight: 700 }}>Le groupe le verra à sa prochaine ouverture du cahier.</span>}</div>
      <Erreur texte={err} />
    </div>);
}

function Demandes({ cahier, peutEcrire, prof, seance, ouverte, setOuverte, onRecharger }) {
  const [occupe, setOccupe] = useState(false), [err, setErr] = useState(''), [bloque, setBloque] = useState(false), [message, setMessage] = useState('');
  const racine = useRef(null);
  const enregistrer = envoyer => {
    setOccupe(true); setErr('');
    PROJET.enregistrerDemande(cahier.id, ouverte, envoyer).then(id => {
      if (envoyer) {
        setOuverte(null);
        setMessage('Ta demande est envoyée à ton professeur. Tu la retrouves ci-dessous : son état passera à « Validée » ou « Refusée ».');
        setTimeout(() => racine.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      } else { setOuverte(o => ({ ...o, id })); setMessage(''); }
      onRecharger();
    }).catch(e => setErr(e.message)).finally(() => setOccupe(false));
  };
  const action = (f, id) => { setErr(''); f(id).then(onRecharger).catch(e => setErr(e.message)); };
  const liste = [...cahier.demandes].reverse();
  return (
    <section ref={racine} data-demandes-groupe style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <h3 style={{ ...titreStyle, fontSize: 19 }}>{ouverte ? 'Demande de matériel' : 'Demandes de matériel'}</h3>
        {peutEcrire && !ouverte && <button type="button" data-demander-materiel onClick={() => { setMessage(''); setOuverte(demandeVide(seance)); }} style={{ ...styleBouton(true, VERT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="flask" t={16} style={{ '--ia': '#86efac' }} />Nouvelle demande (séance {seance})</button>}
      </div>
      {message && !ouverte && <div role="status" data-demande-envoyee style={{ padding: '8px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, fontSize: 14, color: '#14532d' }}>{message}</div>}
      <Erreur texte={err} />
      {bloque && <Erreur texte={MSG_FENETRE_BLOQUEE} />}
      {ouverte && <FormDemande d={ouverte} setD={setOuverte} dateDemande={aujourdhui()} onEnregistrer={enregistrer} onAnnuler={() => setOuverte(null)} occupe={occupe} />}
      {!ouverte && liste.length === 0 && <div style={{ fontSize: 14.5, color: GRIS }}>Aucune demande pour l’instant.</div>}
      {!ouverte && liste.map(d => (
        <details key={d.id} data-demande={d.id} style={{ ...carte, display: 'grid', gap: 8 }} open={prof && d.statut === 'envoyee'}>
          <summary style={{ cursor: 'pointer', listStyle: 'none' }}><EnteteDemande d={d} /></summary>
          <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
            {d.statut === 'refusee' && d.motif && <div style={{ fontSize: 14, color: '#7f1d1d' }}><b>Motif du refus&nbsp;:</b> {d.motif}</div>}
            <ResumeDemande d={d} avecSecurite={prof} />
            {prof && d.statut === 'envoyee' && <Decision d={d} onFait={onRecharger} />}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {peutEcrire && ['brouillon', 'refusee'].includes(d.statut) && <button type="button" data-modifier-demande onClick={() => { setMessage(''); setOuverte({ ...d }); }} style={lien}>{d.statut === 'refusee' ? 'Corriger et renvoyer' : 'Continuer la demande'}</button>}
              {peutEcrire && d.statut === 'envoyee' && <button type="button" onClick={() => action(PROJET.reprendre, d.id)} style={lien}>Reprendre pour la modifier</button>}
              {peutEcrire && ['brouillon', 'refusee'].includes(d.statut) && <button type="button" onClick={() => { if (window.confirm('Supprimer cette demande ?')) action(PROJET.supprimerDemande, d.id); }} style={{ ...lien, color: ROUGE }}>Supprimer</button>}
              {prof && d.statut === 'validee' && <button type="button" onClick={() => setBloque(!imprimerFiches([{ ...d, numero: cahier.numero, classe: cahier.classe }]))} style={lien}>Imprimer la fiche</button>}
            </div>
          </div>
        </details>))}
    </section>);
}

// ── Une séance mise en page (comme un document de l'éditeur de texte) : aperçu à l'écran, puis impression ou PDF ─────────
// Les règles d'écran de l'en-tête reprennent celles du compte rendu imprimé (STYLE_COMPTE_RENDU), limitées à l'aperçu.
const STYLE_APERCU_SEANCE = `
  .cp-apercu .cr-tete { display: flex; align-items: center; gap: 16px; border-top: 6px solid #0b4f94; border-bottom: 3px solid #f59e0b; background: #eef4fb; padding: 10px 14px; margin: 0 0 14px; border-radius: 0 0 10px 10px; }
  .cp-apercu .cr-logo { height: 58px; width: auto; flex: none; }
  .cp-apercu .cr-tete-txt { flex: 1; min-width: 0; }
  .cp-apercu .cr-tete h1 { font-family: Calibri, Arial, sans-serif; font-size: 19pt; margin: 0 0 4px; color: #0b4f94; line-height: 1.15; }
  .cp-apercu .cr-infos { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 10pt; color: #1e293b; font-family: Calibri, Arial, sans-serif; }
  .cp-apercu .cr-infos i { font-style: normal; color: #64748b; margin-right: 4px; }
  @media (max-width: 520px) { .cp-apercu .cr-logo { height: 40px; } .cp-apercu .cr-tete h1 { font-size: 15pt; } }
`;
function SeanceApercu({ cahier, n, docs, nom, onFermer }) {
  const [images, setImages] = useState(null), [err, setErr] = useState(''), [bloque, setBloque] = useState(false);
  useEffect(() => {
    let vivant = true;
    PROJET.images(cahier.id, n).then(r => { if (vivant) setImages(r || []); }).catch(e => { if (vivant) { setImages([]); setErr(e.message); } });
    return () => { vivant = false; };
  }, [cahier.id, n]);
  const html = useMemo(() => (images === null ? '' : seanceHtml({ cahier, n, images, documents: docs || [], nom, nomsConnus: !!cahier.prof, logo: LOGO_SVG, imprimeLe: new Date().toLocaleDateString('fr-FR') })), [cahier, n, images, docs, nom]);
  const imprimer = () => setBloque(!imprimerPage({ titre: `Cahier de projet - groupe ${cahier.numero} - séance ${n}`, corps: paginer(`<style>${STYLE_CAHIER}${STYLE_SEANCE}</style>${html}`), styleSup: STYLE_COMPTE_RENDU }));
  return (
    <div data-apercu-seance={n} style={{ display: 'grid', gap: 12, maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-fermer-apercu onClick={onFermer} style={lien}>← Retour à la séance {n}</button>
        <button type="button" data-imprimer-apercu disabled={images === null} onClick={imprimer} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="printer" t={16} />Imprimer ou enregistrer en PDF</button>
      </div>
      <p style={{ margin: 0, fontSize: 13.5, color: GRIS }}>Pour un PDF&nbsp;: dans la fenêtre d’impression, choisis «&nbsp;Enregistrer au format PDF&nbsp;» comme imprimante.</p>
      <Erreur texte={err} />
      {bloque && <Erreur texte={MSG_FENETRE_BLOQUEE} />}
      {images === null
        ? <div role="status" style={{ color: KIT.txt2 }}>Mise en page de la séance…</div>
        : <div className="cp-apercu" style={{ ...carte, padding: 'clamp(12px, 3vw, 28px)' }}><style>{STYLE_APERCU_SEANCE + STYLE_CAHIER + STYLE_SEANCE}</style><div dangerouslySetInnerHTML={{ __html: html }} /></div>}
    </div>);
}

// ── Tout le cahier d'un coup : à lire (écran) ou à imprimer / enregistrer en PDF ───────────────────────────────
function CahierComplet({ cahier, nom, onFermer }) {
  const [images, setImages] = useState(null), [err, setErr] = useState(''), [bloque, setBloque] = useState(false);
  useEffect(() => {
    let vivant = true;
    PROJET.images(cahier.id).then(r => { if (vivant) setImages(r || []); }).catch(e => { if (vivant) { setImages([]); setErr(e.message); } });
    return () => { vivant = false; };
  }, [cahier.id]);
  const html = useMemo(() => (images === null ? '' : cahierHtml({ cahier, images, nom, imprimeLe: new Date().toLocaleDateString('fr-FR') })), [cahier, images, nom]);
  const imprimer = () => setBloque(!imprimerPage({ titre: `Cahier de projet - groupe ${cahier.numero}`, corps: `<style>${STYLE_CAHIER}</style>${html}`, styleSup: STYLE_IMPRESSION_CAHIER }));
  return (
    <div data-cahier-complet style={{ display: 'grid', gap: 12, maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-fermer-complet onClick={onFermer} style={lien}>← Retour au cahier</button>
        <button type="button" data-imprimer-cahier disabled={images === null} onClick={imprimer} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="printer" t={16} />Imprimer ou enregistrer en PDF</button>
      </div>
      <Erreur texte={err} />
      {bloque && <Erreur texte={MSG_FENETRE_BLOQUEE} />}
      {images === null
        ? <div role="status" style={{ color: KIT.txt2 }}>Préparation du cahier…</div>
        : <div style={{ ...carte, padding: 20 }}><style>{STYLE_CAHIER}</style><div dangerouslySetInnerHTML={{ __html: html }} /></div>}
    </div>);
}

const suivante = c => Math.min(c.nb_seances, (c.seances.filter(s => s.travail || s.objectifs).reduce((m, s) => Math.max(m, s.n), 0)) + 1);
const premiereARelire = c => c.seances.filter(s => (s.travail || s.objectifs) && (!s.retour_le || s.maj > s.retour_le)).map(s => s.n).sort((a, b) => a - b)[0];

function Cahier({ groupe, naviguer }) {
  const sess = useSession();
  const carnet = useCarnet();
  const prof = estProf(sess);
  const [option] = useState(() => optionOuverture());
  const [cahier, setCahier] = useState(null), [err, setErr] = useState(''), [n, setN] = useState(null), [ouverte, setOuverte] = useState(null), [complet, setComplet] = useState(false), [apercu, setApercu] = useState(null);
  const [docs, chargerDocs] = useDocumentsProjet(groupe);
  const charger = useCallback(() => {
    PROJET.cahier(groupe).then(c => {
      setCahier(c);
      // à l'ouverture : la séance à écrire (ou, pour le professeur venu pour un retour, la première séance à relire)
      setN(v => v ?? (option === 'retour' ? premiereARelire(c) : undefined) ?? suivante(c));
    }).catch(e => setErr(e.message));
  }, [groupe, option]);
  useEffect(() => { charger(); }, [charger]);
  const formulaire = !!ouverte;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [formulaire, complet, apercu]);
  if (err) return <div style={{ display: 'grid', gap: 10 }}><Erreur texte={err} /><div><button type="button" onClick={() => naviguer(prof ? 40 : 39)} style={lien}>Retour</button></div></div>;
  if (!cahier || n === null) return <div role="status" style={{ color: KIT.txt2 }}>Ouverture du cahier…</div>;
  const peutEcrire = !cahier.prof;
  const nom = x => (cahier.prof ? nomAffiche(carnet, x) : x);
  if (complet) return <CahierComplet cahier={cahier} nom={nom} onFermer={() => setComplet(false)} />;
  if (apercu) return <SeanceApercu cahier={cahier} n={apercu} docs={docs} nom={nom} onFermer={() => setApercu(null)} />;
  const aEcrire = suivante(cahier);
  const etat = k => {
    const s = cahier.seances.find(x => x.n === k);
    return { ecrite: !!(s && (s.travail || s.objectifs)), retour: !!s?.retour };
  };
  return (
    <div data-cahier-reel style={{ display: 'grid', gap: 14, maxWidth: 1180, margin: '0 auto' }}>
      {formulaire
        ? <div><button type="button" data-retour-cahier onClick={() => setOuverte(null)} style={lien}>← Retour au cahier (ta séance est déjà enregistrée)</button></div>
        : <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          {prof && <button type="button" onClick={() => naviguer(40)} style={lien}>← Mes classes</button>}
          <button type="button" data-voir-tout onClick={() => setComplet(true)} style={lien}>Voir tout le cahier · imprimer</button></div>}
      {/* la séance reste affichée (cachée) quand le formulaire de demande est ouvert : son enregistrement automatique continue */}
      <div style={{ display: formulaire ? 'none' : 'grid', gap: 14 }}>
        <Garde key={cahier.maj} cahier={cahier} peutEcrire={peutEcrire} onEnregistre={charger} nom={nom} />
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: 14 }}>
          <nav aria-label="Sommaire des séances" data-sommaire style={{ ...carte, display: 'grid', gap: 4 }}>
            <b style={{ fontSize: 14, color: '#0c1a2e' }}>Sommaire</b>
            <div style={{ display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(138px, 1fr))' }}>
              {Array.from({ length: cahier.nb_seances }, (_, i) => i + 1).map(k => {
                const e = etat(k), actif = k === n, prochaine = peutEcrire && k === aEcrire && !e.ecrite;
                return (
                  <button key={k} type="button" data-seance={k} aria-current={actif ? 'true' : undefined} onClick={() => setN(k)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, textAlign: 'left', padding: '6px 8px', borderRadius: 10, font: 'inherit', fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
                      border: `1.5px solid ${actif ? ACCENT : 'transparent'}`, background: actif ? '#eaf2fb' : '#fff', color: e.ecrite || actif || prochaine ? KIT.txt : '#94a3b8' }}>
                    <span style={{ width: 20, height: 20, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 11.5, flex: 'none', background: e.ecrite ? '#dcfce7' : '#f1f5f9', color: e.ecrite ? VERT : '#94a3b8' }}>{e.ecrite ? <Pic n="check" t={13} /> : k}</span>
                    Séance {k}{prochaine && <span data-prochaine style={{ fontSize: 11.5, color: VERT, fontWeight: 800 }}>à écrire</span>}{e.retour && <span title="Retour du professeur" style={{ color: ACCENT, display: 'grid' }}><Pic n="chat" t={14} /></span>}</button>);
              })}
            </div>
          </nav>
          <DocumentsProjet groupe={cahier.id} n={n} peutEcrire={peutEcrire} docs={docs} onChange={chargerDocs} />
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {peutEcrire && n !== aEcrire && <div><button type="button" data-aller-prochaine onClick={() => setN(aEcrire)} style={lien}>↩ Aller à la séance à écrire (séance {aEcrire})</button></div>}
            <Seance key={n} cahier={cahier} n={n} peutEcrire={peutEcrire} prof={cahier.prof} onRecharger={charger} onImprimer={setApercu} />
          </div>
        </div>
      </div>
      <Demandes cahier={cahier} peutEcrire={peutEcrire} prof={cahier.prof} seance={n} ouverte={ouverte} setOuverte={setOuverte} onRecharger={charger} />
    </div>);
}

export function SimulationCahierProjet({ naviguer }) {
  const sess = useSession();
  const [groupe, setGroupe] = useState(() => groupeDemande());
  const [mes, setMes] = useState(null);
  const eleve = estEleve(sess), prof = estProf(sess);
  useEffect(() => {
    if (!eleve || groupe) return undefined;
    let vivant = true;
    PROJET.mesGroupes().then(r => { if (!vivant) return; setMes(r || []); if ((r || []).length === 1) setGroupe(r[0].id); }).catch(() => setMes([]));
    return () => { vivant = false; };
  }, [eleve, groupe]);
  if (!sess) return <div style={{ ...carte, maxWidth: 560, margin: '0 auto', display: 'grid', gap: 10 }}><b>Connecte-toi pour ouvrir ton cahier de projet.</b><div><button type="button" onClick={() => naviguer(39)} style={styleBouton(true, ACCENT)}>Me connecter</button></div></div>;
  if (groupe) return <Cahier key={groupe} groupe={groupe} naviguer={naviguer} />;
  if (prof) return <div style={{ ...carte, maxWidth: 620, margin: '0 auto', display: 'grid', gap: 10 }}><b>Ouvrez un cahier depuis « Mes classes », onglet « Donner du travail », bouton « Cahiers de projet ».</b><div><button type="button" onClick={() => naviguer(40)} style={styleBouton(true, ACCENT)}>Mes classes</button></div></div>;
  if (mes === null) return <div role="status" style={{ color: KIT.txt2 }}>Chargement…</div>;
  if (!mes.length) return <div style={{ ...carte, maxWidth: 560, margin: '0 auto' }}>Tu n’as pas encore de groupe de projet : ton professeur le créera.</div>;
  return (
    <div style={{ maxWidth: 620, margin: '0 auto', display: 'grid', gap: 8 }}>
      <b>Choisis ton cahier&nbsp;:</b>
      {mes.map(gr => <button key={gr.id} type="button" onClick={() => setGroupe(gr.id)} style={{ ...carte, textAlign: 'left', cursor: 'pointer', font: 'inherit' }}>Groupe {gr.numero} · {gr.thematique || 'thématique à écrire'} · {gr.classe}</button>)}
    </div>);
}
