import { useState, useMemo, useRef, useEffect, lazy, Suspense } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { EtapesIllustrees } from "./EssaiParcours";
import { dessinVersSvg } from "./texteDessin";
import { imprimerPage, MSG_FENETRE_BLOQUEE } from "../impression";
import { STYLE_FICHE, STYLE_IMPRESSION_FICHE, fichesHtml } from "./cahierProjetFiche";
import {
  NB_SEANCES, DELAI_ALERTE_JOURS, DATE_DEMANDE_ESSAI, STATUTS, GROUPE_ESSAI, SEANCES_ESSAI, DEMANDE_ESSAI, AUTRES_GROUPES_ESSAI,
  joursAvant, demandeTardive, dateFr, demandeValide, produitsASurveiller, lignesUtiles,
} from "./cahierProjet";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 402 — MAQUETTE « CAHIER DE PROJET » (TSTL), hors menu, ouverte à tous, sans compte, rien n'est enregistré.
//  Quatre temps : le cahier du groupe → la demande de matériel (avec schéma dessiné ou photo importée) → la validation par l'enseignant
//  (avec les produits à surveiller et l'avertissement « demande tardive ») → la fiche papier (recto/verso) remise aux techniciennes.
//  Le site ne connaît aucun nom d'élève : « Noms et prénoms » reste à écrire à la main sur la fiche imprimée.
// ═══════════════════════════════════════════════════════════════════════════
const EditeurDessin = lazy(() => import("./EditeurDessin"));
const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d', ORANGE = '#f5a31a', ROUGE = '#b91c1c';
const titreStyle = { fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '-0.01em', color: '#0c1a2e', margin: 0, lineHeight: 1.2 };
const grosBouton = (couleur = ACCENT) => ({ ...styleBouton(true, couleur), fontSize: 17, padding: '12px 22px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 8 });
const lien = { background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 'inherit', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' };
const champ = { padding: '8px 10px', fontSize: 15, borderRadius: 10, border: `1px solid ${KIT.bord}`, background: '#fff', boxSizing: 'border-box', maxWidth: '100%', fontFamily: 'inherit' };
const carte = { background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 16, padding: '14px 16px' };
const g = t => `«\u00a0${t}\u00a0»`;
const urlSvg = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
const TEMPS = [['cahier', 'Le cahier'], ['demande', 'La demande'], ['validation', 'La validation'], ['fiche', 'La fiche papier']];

function Pastille({ couleur, fond, children, ...r }) {
  return <span {...r} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 10px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, color: couleur, background: fond, whiteSpace: 'nowrap' }}>{children}</span>;
}

function Consigne({ etape, texte, action }) {
  const t = TEMPS.findIndex(([c]) => c === etape);
  return (
    <div data-consigne-cahier aria-live="polite" style={{ display: 'grid', gap: 10, margin: '0 0 16px', padding: '12px 16px', background: '#eaf2fb', borderRadius: 16 }}>
      <ol aria-label="Les quatre temps de l’essai" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 13.5, fontWeight: 700 }}>
        {TEMPS.map(([cle, lib], i) => (
          <li key={cle} aria-current={i === t ? 'step' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 11px 3px 4px', borderRadius: 999, background: i === t ? ACCENT : i < t ? '#dcfce7' : '#fff', color: i === t ? '#fff' : i < t ? VERT : GRIS }}>
            <span style={{ width: 20, height: 20, lineHeight: 1, borderRadius: '50%', display: 'grid', placeItems: 'center', background: i === t ? '#fff' : 'transparent', color: i === t ? ACCENT : 'inherit', fontSize: 12 }}>{i < t ? <Pic n="check" t={14} /> : i + 1}</span>{lib}
          </li>))}
      </ol>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <p style={{ flex: '1 1 320px', display: 'flex', gap: 10, alignItems: 'flex-start', margin: 0, fontSize: 15.5, lineHeight: 1.5, color: KIT.txt, fontWeight: 600 }}>
          <span style={{ color: ACCENT, flex: 'none', marginTop: 1 }}><Pic n="bulb" t={22} /></span><span>{texte}</span></p>
        {action && <button type="button" data-action-cahier onClick={action.fn} style={{ ...grosBouton(action.couleur || ACCENT), fontSize: 16, padding: '10px 18px' }}>{action.lib}</button>}
      </div>
    </div>);
}

function Ecran({ qui, titre, children }) {
  return (
    <section data-ecran-cahier={qui} style={{ background: '#f6f9fc', border: `1px solid ${KIT.bord}`, borderRadius: 16, boxShadow: '0 10px 28px rgba(15,23,42,.10)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 14px', background: '#fff', borderBottom: `1px solid ${KIT.bord}`, fontSize: 13, color: GRIS, fontWeight: 700 }}>
        <Pic n={qui === 'prof' ? 'laptop' : 'users'} t={18} />{qui === 'prof' ? 'Votre écran' : 'L’écran du groupe 7'}<span style={{ fontWeight: 500 }}>· {titre}</span>
      </div>
      <div style={{ padding: 'clamp(10px, 2vw, 18px)' }}>{children}</div>
    </section>);
}

// ── 1. Le cahier du groupe ─────────────────────────────────────────────────
const RETOUR_SEANCE_2 = 'Bonne comparaison des solvants. Précisez la source de chaque protocole et vérifiez les quantités avec la fiche de sécurité avant de les recopier.';

function Cahier({ onDemande }) {
  const [n, setN] = useState(4);
  const [obj, setObj] = useState(SEANCES_ESSAI[3].objectifs), [travail, setTravail] = useState(''), [sources, setSources] = useState(''), [ia, setIa] = useState(false), [pense, setPense] = useState('');
  const s = SEANCES_ESSAI.find(x => x.n === n);
  const enCours = n === 4;
  const etat = k => (SEANCES_ESSAI.find(x => x.n === k)?.etat) || 'avenir';
  const area = (valeur, set, libelle, aide, lecture, rows = 4) => (
    <label style={{ display: 'grid', gap: 4, fontSize: 14, fontWeight: 700, color: KIT.txt }}>{libelle}
      {aide && <span style={{ fontWeight: 500, color: GRIS, fontSize: 13, lineHeight: 1.4 }}>{aide}</span>}
      <textarea value={valeur} onChange={e => set(e.target.value)} readOnly={lecture} rows={rows} style={{ ...champ, fontWeight: 400, lineHeight: 1.5, resize: 'vertical', background: lecture ? '#f1f5f9' : '#fff' }} /></label>);
  return (
    <div data-cahier-groupe style={{ display: 'grid', gap: 14 }}>
      <div style={{ ...carte, display: 'grid', gap: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: GRIS }}>Cahier de projet numérique 2026-2027 · {GROUPE_ESSAI.classe} · groupe {GROUPE_ESSAI.numero}</div>
        <h2 style={{ ...titreStyle, fontSize: 20 }}>{GROUPE_ESSAI.thematique}</h2>
        <p style={{ margin: 0, fontSize: 14.5, color: KIT.txt, lineHeight: 1.5 }}><b>Problématique&nbsp;:</b> {GROUPE_ESSAI.problematique}</p>
      </div>
      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', alignItems: 'start' }}>
        <nav aria-label="Sommaire des séances" data-sommaire style={{ ...carte, display: 'grid', gap: 4 }}>
          <b style={{ fontSize: 14, color: '#0c1a2e' }}>Sommaire</b>
          <div style={{ display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))' }}>
            {Array.from({ length: NB_SEANCES }, (_, i) => i + 1).map(k => {
              const e = etat(k), actif = k === n, ouvrable = e !== 'avenir';
              return (
                <button key={k} type="button" data-seance={k} disabled={!ouvrable} aria-current={actif ? 'true' : undefined} onClick={() => setN(k)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, textAlign: 'left', padding: '6px 8px', borderRadius: 10, font: 'inherit', fontSize: 13.5, fontWeight: 700, cursor: ouvrable ? 'pointer' : 'default',
                    border: `1.5px solid ${actif ? ACCENT : 'transparent'}`, background: actif ? '#eaf2fb' : '#fff', color: ouvrable ? KIT.txt : '#94a3b8' }}>
                  <span style={{ width: 20, height: 20, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 11.5, flex: 'none', background: e === 'faite' ? '#dcfce7' : e === 'encours' ? '#fff4dd' : '#f1f5f9', color: e === 'faite' ? VERT : e === 'encours' ? '#8a4b00' : '#94a3b8' }}>{e === 'faite' ? <Pic n="check" t={13} /> : k}</span>
                  Séance {k}</button>);
            })}
          </div>
        </nav>
        <article data-seance-ouverte={n} style={{ ...carte, display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <h3 style={{ ...titreStyle, fontSize: 19 }}>Séance {n}</h3><span style={{ color: GRIS, fontSize: 14 }}>{dateFr(s.date)}</span>
            {enCours ? <Pastille couleur="#8a4b00" fond="#fff4dd">en cours</Pastille> : <Pastille couleur={VERT} fond="#dcfce7">terminée</Pastille>}
          </div>
          {n === 2 && <div data-retour-prof style={{ display: 'flex', gap: 8, padding: '8px 12px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, fontSize: 14, color: KIT.txt, lineHeight: 1.45 }}><span style={{ color: ACCENT, flex: 'none' }}><Pic n="chat" t={20} /></span><span><b>Retour de votre professeur&nbsp;:</b> {RETOUR_SEANCE_2}</span></div>}
          {enCours && <div style={{ padding: '6px 10px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, fontSize: 13.5, color: '#14532d' }}>Les objectifs ont été préremplis avec le pense-bête de la séance 3.</div>}
          {area(enCours ? obj : s.objectifs, setObj, 'Objectifs de la séance', null, !enCours, 2)}
          {area(enCours ? travail : s.travail, setTravail, 'Ce que nous avons fait', 'Avec vos mots\u00a0: recherches, expériences, résultats, schémas, décisions (par exemple un changement de sujet).', !enCours, 5)}
          {area(enCours ? sources : s.sources, setSources, 'Sources et outils utilisés', 'D’où viennent vos informations\u00a0? Un texte copié tel quel doit être cité, entre guillemets.', !enCours, 2)}
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: KIT.txt }}>
            <input type="checkbox" checked={enCours ? ia : s.ia} disabled={!enCours} onChange={e => setIa(e.target.checked)} /> <span>Nous avons utilisé une IA&nbsp;: <b>nous avons vérifié ses réponses</b> dans une source fiable.</span></label>
          {area(enCours ? pense : s.pense, setPense, 'Pense-bête pour la prochaine séance', 'Il deviendra l’objectif de la séance suivante.', !enCours, 2)}
          {enCours && (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', paddingTop: 4, borderTop: `1px dashed ${KIT.bord}` }}>
              <button type="button" data-demander-materiel onClick={onDemande} className="cp-halo" style={{ ...grosBouton(VERT), justifyContent: 'center' }}><Pic n="flask" style={{ '--ia': '#86efac' }} />Demander du matériel pour une manipulation</button>
              <span style={{ fontSize: 13.5, color: GRIS }}>La demande s’ouvre dans ce cahier, déjà reliée à cette séance.</span>
            </div>)}
        </article>
      </div>
    </div>);
}

// ── 2. La demande de matériel ──────────────────────────────────────────────
function ListeLignes({ titre, aide, lignes, set, colonnes, vide }) {
  const maj = (i, cle, v) => set(lignes.map((l, k) => (k === i ? { ...l, [cle]: v } : l)));
  return (
    <fieldset style={{ ...carte, display: 'grid', gap: 8, margin: 0 }}>
      <legend style={{ fontWeight: 800, fontSize: 15, color: '#0c1a2e', padding: '0 6px' }}>{titre}</legend>
      <span style={{ fontSize: 13, color: GRIS }}>{aide}</span>
      {lignes.map((l, i) => (
        <div key={i} data-ligne={titre} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 6, alignItems: 'start', paddingBottom: 8, borderBottom: i < lignes.length - 1 ? `1px dashed ${KIT.bord}` : 'none' }}>
          <div style={{ display: 'grid', gap: 6, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))' }}>
            {colonnes.map(([cle, lib]) => <input key={cle} aria-label={`${lib}, ligne ${i + 1}`} placeholder={lib} value={l[cle]} onChange={e => maj(i, cle, e.target.value)} style={{ ...champ, width: '100%' }} />)}
          </div>
          <button type="button" aria-label={`Retirer la ligne ${i + 1}`} onClick={() => set(lignes.filter((_, k) => k !== i))} style={{ ...styleBouton(false), padding: '9px 10px', display: 'grid', placeItems: 'center' }}><Pic n="trash" t={16} /></button>
        </div>))}
      <div><button type="button" data-ajouter-ligne onClick={() => set([...lignes, vide])} style={{ ...styleBouton(false, ACCENT), color: ACCENT, display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="plus" t={16} />Ajouter une ligne</button></div>
    </fieldset>);
}

function Demande({ d, setD, dessin, setDessin, onEnvoyer }) {
  const [edition, setEdition] = useState(false);
  const valide = demandeValide(d), jours = joursAvant(d.dateManip), tardive = demandeTardive(d.dateManip);
  const svgUrl = useMemo(() => (dessin ? urlSvg(dessinVersSvg(dessin)) : ''), [dessin]);
  const set = cle => v => setD({ ...d, [cle]: v });
  const txt = (cle, libelle, extra = {}) => (
    <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700, color: KIT.txt }}>{libelle}
      <input value={d[cle]} onChange={e => set(cle)(e.target.value)} style={{ ...champ, fontWeight: 400 }} {...extra} /></label>);
  return (
    <form data-formulaire-demande onSubmit={e => { e.preventDefault(); if (valide) onEnvoyer(); }} style={{ display: 'grid', gap: 12 }}>
      <div style={{ ...carte, display: 'grid', gap: 10 }}>
        <h3 style={{ ...titreStyle, fontSize: 18 }}>Fiche de demande de matériel</h3>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
          <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Date de la manipulation
            <input type="date" data-date-manip value={d.dateManip} onChange={e => set('dateManip')(e.target.value)} style={{ ...champ, fontWeight: 400 }} /></label>
          {txt('heure', 'Heure')}
          <div style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Matière concernée
            <div style={{ display: 'flex', gap: 14, paddingTop: 7, fontWeight: 400 }}>
              {['PHYSIQUE', 'CHIMIE'].map(m => <label key={m} style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><input type="radio" name="matiere" checked={d.matiere === m} onChange={() => set('matiere')(m)} />{m}</label>)}
            </div></div>
        </div>
        <div style={{ fontSize: 13.5, color: GRIS }}>Date de la demande&nbsp;: <b>{dateFr(DATE_DEMANDE_ESSAI)}</b> (automatique). Noms et prénoms&nbsp;: à écrire à la main sur la fiche imprimée.</div>
        {tardive && <div data-alerte-tardive role="status" style={{ display: 'flex', gap: 8, padding: '8px 12px', background: '#fff4dd', border: '1px solid #fcd34d', borderRadius: 12, fontSize: 14, color: '#78350f', lineHeight: 1.45 }}>
          <span style={{ flex: 'none' }}><Pic n="warn" t={20} /></span>
          <span><b>Demande tardive.</b> La manipulation est {jours !== null && jours < 0 ? 'déjà passée' : `dans ${jours} jour${jours > 1 ? 's' : ''}`} : les techniciennes ont besoin d’au moins {DELAI_ALERTE_JOURS} jours. Vous pouvez envoyer la demande, mais elle sera signalée.</span></div>}
        {txt('titre', 'Titre de la manipulation')}
        <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Objectifs
          <textarea value={d.objectifs} onChange={e => set('objectifs')(e.target.value)} rows={2} style={{ ...champ, fontWeight: 400, resize: 'vertical' }} /></label>
      </div>
      <ListeLignes titre="Matériel et verrerie" aide="Précisez les volumes et la quantité souhaitée. Exemple&nbsp;: pipette 20 mL (×3), spatule métallique (×1)."
        lignes={d.verrerie} set={set('verrerie')} colonnes={[['nom', 'Article', 3], ['volume', 'Volume', 1.2], ['quantite', 'Quantité', 0.9]]} vide={{ nom: '', volume: '', quantite: '' }} />
      <ListeLignes titre="Solutions et solides demandés" aide="Précisez les quantités et, pour une solution, la concentration. Exemple&nbsp;: solution d’hydroxyde de sodium Na⁺, HO⁻ (aq) à C = 0,1 mol·L⁻¹ — environ 500 mL."
        lignes={d.solutions} set={set('solutions')} colonnes={[['nom', 'Produit', 3], ['conc', 'Concentration', 1.2], ['quantite', 'Quantité', 1.2]]} vide={{ nom: '', conc: '', quantite: '' }} />
      <div style={{ ...carte, display: 'grid', gap: 8 }}>
        <b style={{ fontSize: 15, color: '#0c1a2e' }}>Schéma descriptif de la manipulation <span style={{ fontWeight: 500, color: GRIS }}>(imprimé au dos de la fiche)</span></b>
        {dessin
          ? <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}><img data-apercu-dessin src={svgUrl} alt="Schéma de la manipulation" style={{ maxWidth: '100%', maxHeight: 260, border: `1px solid ${KIT.bord}`, borderRadius: 10, background: '#fff' }} />
            <span style={{ display: 'flex', gap: 14 }}><button type="button" onClick={() => setEdition(true)} style={lien}>Modifier le dessin</button><button type="button" onClick={() => setDessin(null)} style={{ ...lien, color: ROUGE }}>Retirer</button></span></div>
          : <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
            <button type="button" data-dessiner-schema onClick={() => setEdition(true)} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 8, alignItems: 'center' }}><Pic n="pencil" t={18} style={{ '--ia': '#ffc857' }} />Dessiner le schéma</button>
            <span style={{ fontSize: 13, color: GRIS }}>L’éditeur de schémas du compte rendu s’ouvre : matériel de laboratoire à glisser, flèches, légendes. Pour une photo de votre dessin sur papier, utilisez le bouton {g('Image')} de l’éditeur.</span></div>}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="submit" data-envoyer-demande disabled={!valide} className={valide ? 'cp-halo' : ''} style={{ ...grosBouton(VERT), opacity: valide ? 1 : 0.5, cursor: valide ? 'pointer' : 'default' }}>Envoyer la demande à mon professeur</button>
        {!valide && <span style={{ fontSize: 13.5, color: GRIS }}>Il faut un titre, une date, et au moins un article ou un produit (chaque ligne commencée doit être complète).</span>}
      </div>
      {edition && <Suspense fallback={<div role="status" style={{ padding: 20, textAlign: 'center' }}>Ouverture de l’éditeur…</div>}>
        <EditeurDessin initial={dessin} onValider={f => { setDessin(f); setEdition(false); }} onAnnuler={() => setEdition(false)} /></Suspense>}
    </form>);
}

// ── 3. La validation par l'enseignant ──────────────────────────────────────
function Validation({ d, dessin, statut, motif, setMotif, onDecider }) {
  const tardive = demandeTardive(d.dateManip), jours = joursAvant(d.dateManip), prod = produitsASurveiller(lignesUtiles.solutions(d));
  const svgUrl = useMemo(() => (dessin ? urlSvg(dessinVersSvg(dessin)) : ''), [dessin]);
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <section data-grille-groupes style={{ ...carte, display: 'grid', gap: 8 }}>
        <b style={{ fontSize: 15, color: '#0c1a2e' }}>Mes groupes de TSTL 1</b>
        <div style={{ display: 'grid', gap: 6 }}>
          {[...AUTRES_GROUPES_ESSAI, { numero: GROUPE_ESSAI.numero, theme: GROUPE_ESSAI.thematique, faites: 3, retour: 0, demande: true }].map(x => (
            <div key={x.numero} style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,1fr) 120px auto', gap: 10, alignItems: 'center', fontSize: 14 }}>
              <b>Groupe {x.numero}</b><span style={{ color: GRIS, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.theme}</span>
              <span role="img" aria-label={`${x.faites} séances sur ${NB_SEANCES}`} style={{ height: 8, borderRadius: 4, background: '#e2e8f0', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${(x.faites / NB_SEANCES) * 100}%`, background: ACCENT }} /></span>
              <span style={{ display: 'flex', gap: 6 }}>{x.retour > 0 && <Pastille couleur={ACCENT} fond="#eaf2fb">{x.retour} retour{x.retour > 1 ? 's' : ''} à faire</Pastille>}{x.demande && <Pastille couleur="#8a4b00" fond="#fff4dd" data-pastille-demande>1 demande</Pastille>}</span>
            </div>))}
        </div>
      </section>
      <section data-demande-a-valider style={{ ...carte, display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <h3 style={{ ...titreStyle, fontSize: 18 }}>Groupe {GROUPE_ESSAI.numero} · {d.titre}</h3>
          <Pastille couleur={statut === 'validee' ? VERT : statut === 'refusee' ? ROUGE : '#8a4b00'} fond={statut === 'validee' ? '#dcfce7' : statut === 'refusee' ? '#fee2e2' : '#fff4dd'} data-statut-demande={statut}>{STATUTS[statut]}</Pastille>
          {tardive && <Pastille couleur="#78350f" fond="#fff4dd" data-pastille-tardive><Pic n="warn" t={14} />Demande tardive</Pastille>}
        </div>
        <div style={{ fontSize: 14, color: GRIS }}>Manipulation le <b>{dateFr(d.dateManip)}</b> à {d.heure || '—'} · {d.matiere === 'PHYSIQUE' ? 'Physique' : 'Chimie'}{jours !== null && <> · dans {jours} jour{jours > 1 ? 's' : ''}</>}</div>
        {d.objectifs && <p style={{ margin: 0, fontSize: 14.5, color: KIT.txt }}>{d.objectifs}</p>}
        {prod.length > 0 && <div data-produits-a-surveiller style={{ display: 'grid', gap: 4, padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, fontSize: 14, color: '#7f1d1d' }}>
          <b style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Pic n="warn" t={18} />À vérifier avant de valider</b>
          {prod.map(p => <span key={p.nom}>{p.nom} : {p.texte}.</span>)}</div>}
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
          <div><b style={{ fontSize: 14 }}>Verrerie</b><ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14, lineHeight: 1.5 }}>{lignesUtiles.verrerie(d).map((l, i) => <li key={i}>{l.nom}{l.volume ? ` ${l.volume}` : ''} (×{l.quantite})</li>)}</ul></div>
          <div><b style={{ fontSize: 14 }}>Solutions et solides</b><ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14, lineHeight: 1.5 }}>{lignesUtiles.solutions(d).map((l, i) => <li key={i}>{l.nom}{l.conc ? ` à ${l.conc}` : ''} — {l.quantite}</li>)}</ul></div>
        </div>
        {dessin ? <img src={svgUrl} alt="Schéma de la manipulation" style={{ maxWidth: '100%', maxHeight: 220, justifySelf: 'start', border: `1px solid ${KIT.bord}`, borderRadius: 10, background: '#fff' }} /> : <div style={{ fontSize: 13.5, color: GRIS }}>Pas de schéma joint.</div>}
        {statut === 'envoyee'
          ? <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', paddingTop: 6, borderTop: `1px dashed ${KIT.bord}` }}>
            <button type="button" data-valider-demande onClick={() => onDecider('validee')} className="cp-halo" style={{ ...grosBouton(VERT), fontSize: 16, padding: '10px 18px' }}><Pic n="check" t={18} />Valider</button>
            <input aria-label="Mot pour le groupe en cas de refus" placeholder="Mot pour le groupe (en cas de refus)" value={motif} onChange={e => setMotif(e.target.value)} style={{ ...champ, flex: '1 1 220px' }} />
            <button type="button" data-refuser-demande onClick={() => onDecider('refusee')} style={{ ...styleBouton(false, ROUGE), color: ROUGE }}>Refuser</button>
          </div>
          : <div data-decision-prise style={{ fontSize: 14.5, color: KIT.txt }}>{statut === 'validee' ? 'Le groupe voit « Validée » dans son cahier. La fiche est prête à imprimer pour les techniciennes.' : <>Le groupe voit « Refusée » avec votre mot{motif.trim() ? <> : <i>{g(motif.trim())}</i></> : ''}, et peut corriger puis renvoyer sa demande.</>}</div>}
      </section>
    </div>);
}

// ── 4. La fiche papier (recto : champs, verso : schéma) : même HTML pour l'aperçu et pour l'impression ───────────────────────────────
const PX_A4 = 794;   // 210 mm à 96 ppp
function Apercu({ d, dessin }) {
  const ref = useRef(null), [l, setL] = useState(PX_A4);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const maj = () => setL(el.getBoundingClientRect().width);
    maj();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', maj); return () => window.removeEventListener('resize', maj); }
    const ro = new ResizeObserver(maj); ro.observe(el); return () => ro.disconnect();
  }, []);
  const html = useMemo(() => fichesHtml([{ d, dessin, groupe: GROUPE_ESSAI }]), [d, dessin]);
  const zoom = Math.max(0.3, Math.min(1, (l - 4) / PX_A4));
  return (
    <div ref={ref} data-feuilles style={{ width: '100%', minWidth: 0, overflow: 'hidden', display: 'grid', justifyItems: 'center' }}>
      <style>{STYLE_FICHE}{'.cp-apercu .fiche { box-shadow: 0 6px 18px rgba(15,23,42,.14); border: 1px solid #cbd5e1; margin-bottom: 14px; }'}</style>
      <div className="cp-apercu" style={{ zoom }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>);
}

const STYLE = `
@keyframes cp-halo { 0%, 100% { box-shadow: 0 0 0 0 rgba(245,163,26,.0), 0 0 0 3px #f5a31a; } 50% { box-shadow: 0 0 0 9px rgba(245,163,26,.28), 0 0 0 3px #f5a31a; } }
.cp-halo { animation: cp-halo 1.6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .cp-halo { animation: none !important; } }
`;

// ── La scène ───────────────────────────────────────────────────────────────
function Scene({ onFin }) {
  const [etape, setEtape] = useState('cahier');
  const [d, setD] = useState(DEMANDE_ESSAI), [dessin, setDessin] = useState(null);
  const [statut, setStatut] = useState('envoyee'), [motif, setMotif] = useState(''), [bloque, setBloque] = useState(false);
  const haut = useRef(null);
  useEffect(() => { try { haut.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* sans défilement */ } }, [etape]);
  const decider = s => { setStatut(s); };
  const consignes = {
    cahier: { texte: <>Voici le cahier d’un groupe, avec ses 15 séances, remplacé par un outil du site. Parcourez le sommaire, lisez le retour du professeur à la séance 2, puis, dans la séance 4, cliquez sur {g('Demander du matériel')}.</> },
    demande: { texte: <>C’est votre fiche de demande de matériel, devenue un formulaire. Les lignes sont préremplies pour l’exemple&nbsp;: modifiez la date de manipulation pour voir l’avertissement {g('demande tardive')}, dessinez un schéma, puis envoyez.</> },
    validation: statut === 'envoyee'
      ? { texte: <>Voici ce que vous voyez&nbsp;: vos groupes d’un coup d’œil, et la demande du groupe 7, avec les produits à vérifier. Cliquez sur {g('Valider')} (ou {g('Refuser')}).</> }
      : { texte: statut === 'validee' ? <>La demande est validée. Il ne reste qu’à imprimer la fiche pour les techniciennes.</> : <>La demande est refusée : le groupe corrigera dans son cahier. Pour voir la suite, revenez en arrière et validez.</>,
        action: statut === 'validee' ? { lib: <>Voir la fiche à imprimer <Pic n="next" /></>, fn: () => setEtape('fiche') } : { lib: 'Revenir à la validation', fn: () => setStatut('envoyee'), couleur: ORANGE } },
    fiche: { texte: <>Voilà la fiche, au format de votre fiche actuelle&nbsp;: recto avec les champs, verso avec le schéma. Les techniciennes n’ont pas besoin du site&nbsp;: vous imprimez et vous donnez la feuille. « Noms et prénoms » reste à écrire à la main.</>,
      action: { lib: 'Terminer l’essai', fn: onFin, couleur: VERT } },
  };
  const c = consignes[etape];
  return (
    <div className="cp-scene">
      <style>{STYLE}</style>
      <div ref={haut} style={{ scrollMarginTop: 80 }}><Consigne etape={etape} {...c} /></div>
      {etape === 'cahier' && <Ecran qui="groupe" titre="Cahier de projet"><Cahier onDemande={() => setEtape('demande')} /></Ecran>}
      {etape === 'demande' && <Ecran qui="groupe" titre="Séance 4 › Demande de matériel"><Demande d={d} setD={setD} dessin={dessin} setDessin={setDessin} onEnvoyer={() => { setStatut('envoyee'); setEtape('validation'); }} /></Ecran>}
      {etape === 'validation' && <Ecran qui="prof" titre="Mes groupes › Demandes de matériel"><Validation d={d} dessin={dessin} statut={statut} motif={motif} setMotif={setMotif} onDecider={decider} /></Ecran>}
      {etape === 'fiche' && <Ecran qui="prof" titre="Fiche à imprimer (aperçu)">
        <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" data-imprimer-fiche onClick={() => { if (!imprimerPage({ titre: `Demande de matériel - groupe ${GROUPE_ESSAI.numero}`, corps: fichesHtml([{ d, dessin, groupe: GROUPE_ESSAI }]), styleSup: STYLE_IMPRESSION_FICHE })) setBloque(true); }} className="cp-halo" style={grosBouton()}><Pic n="printer" style={{ '--ia': '#ffc857' }} />Imprimer la fiche (recto-verso)</button>
            <span style={{ fontSize: 13.5, color: GRIS }}>Dans la vraie version, un second bouton imprimera d’un coup toutes les demandes validées pour un jour donné.</span></div>
          {bloque && <div role="alert" style={{ color: ROUGE, fontSize: 14, fontWeight: 700 }}>{MSG_FENETRE_BLOQUEE}</div>}
          <Apercu d={d} dessin={dessin} /></div></Ecran>}
    </div>);
}

// ── Accueil et fin ─────────────────────────────────────────────────────────
function Accueil({ onCommencer }) {
  return (
    <section data-accueil-cahier style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #fef3c7 0%, #f8fafc 60%)', border: `1px solid ${KIT.bord}`, borderRadius: 22 }}>
      <p style={{ margin: 0, fontSize: 16.5, color: KIT.txt, lineHeight: 1.6, maxWidth: 760 }}><b>Maquette du cahier de projet numérique des groupes de TSTL.</b> Elle remplace le document de groupe de Google Classroom et y intègre la fiche de demande de matériel. Rien n’est enregistré&nbsp;: vous parcourez un exemple, pour dire ce qu’il faut changer avant la vraie version.</p>
      <EtapesIllustrees numerotees etapes={[
        { icone: 'book', titre: 'Le cahier du groupe', texte: '15 séances prêtes, sommaire, pense-bête, sources, retours du professeur.' },
        { icone: 'flask', titre: 'La demande de matériel', texte: 'Le formulaire, avec schéma dessiné ou photo, et l’avertissement « demande tardive ».' },
        { icone: 'check', titre: 'La validation', texte: 'Vos groupes d’un coup d’œil ; vous validez ou refusez la demande.' },
        { icone: 'printer', titre: 'La fiche papier', texte: 'Recto-verso, pour les techniciennes, qui n’utilisent pas le site.' },
      ]} />
      <div><button type="button" data-commencer-essai-cahier onClick={onCommencer} style={{ ...grosBouton(), justifyContent: 'center' }}><Pic n="play" style={{ '--ia': '#ffc857' }} />Commencer la maquette</button></div>
    </section>);
}

function Fin({ onRefaire }) {
  useEffect(() => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* sans défilement */ } }, []);
  return (
    <section data-bravo-cahier role="status" style={{ display: 'grid', gap: 14, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #f0fdf4 0%, #f8fafc 65%)', border: '2px solid #86efac', borderRadius: 22 }}>
      <h2 style={{ ...titreStyle, fontSize: 'clamp(20px, 3vw, 26px)', color: '#14532d' }}>Maquette terminée</h2>
      <p style={{ margin: 0, fontSize: 15.5, color: KIT.txt, lineHeight: 1.55 }}>Dites ce qu’il faut changer&nbsp;: champs, vocabulaire, présentation de la fiche, délai d’alerte ({DELAI_ALERTE_JOURS} jours pour l’instant). La suite&nbsp;: la base de données et les droits, puis l’interface réelle.</p>
      <div><button type="button" data-refaire-cahier onClick={onRefaire} style={lien}>Refaire la maquette</button></div>
    </section>);
}

export function SimulationEssaiCahierProjet({ naviguer }) {
  const [phase, setPhase] = useState('accueil'), [partie, setPartie] = useState(0);
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto' }} data-essai-cahier-projet>
      {phase === 'accueil' && <Accueil onCommencer={() => { setPartie(p => p + 1); setPhase('scene'); }} />}
      {phase === 'scene' && <>
        <div data-bandeau-cahier role="status" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', margin: '0 0 8px', padding: '6px 8px 6px 12px', background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: 12, color: '#78350f', fontSize: 14 }}>
          <span style={{ flex: '1 1 220px' }}><b>Maquette</b> · groupe imaginaire · rien n’est enregistré</span>
          <button type="button" onClick={() => naviguer(105)} style={{ ...lien, color: '#78350f', fontSize: 14 }}>Quitter la maquette</button>
        </div>
        <Scene key={partie} onFin={() => setPhase('fin')} />
      </>}
      {phase === 'fin' && <Fin onRefaire={() => setPhase('accueil')} />}
    </div>);
}
