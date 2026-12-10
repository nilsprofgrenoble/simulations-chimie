import { useState, useMemo, lazy, Suspense } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { dessinVersSvg } from "./texteDessin";
import { ACCENT, GRIS, VERT, ROUGE, champ, carte, lien, g } from "./cahierProjetStyle";
import { DELAI_ALERTE_JOURS, STATUTS, joursAvant, demandeTardive, dateFr, demandeValide, produitsASurveiller, lignesUtiles } from "./cahierProjet";

// ═══════════════════════════════════════════════════════════════════════════
//  DEMANDE DE MATÉRIEL (cahier de projet, TSTL) : formulaire du groupe, résumé, pastille d'état.
//  Le schéma passe par l'éditeur de dessin du compte rendu (matériel de laboratoire, montages, bouton « Image » pour une photo).
// ═══════════════════════════════════════════════════════════════════════════
const EditeurDessin = lazy(() => import("./EditeurDessin"));
const urlSvg = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export function Pastille({ couleur, fond, children, ...r }) {
  return <span {...r} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 10px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, color: couleur, background: fond, whiteSpace: 'nowrap' }}>{children}</span>;
}
const COULEURS_STATUT = { brouillon: ['#475569', '#f1f5f9'], envoyee: ['#8a4b00', '#fff4dd'], validee: [VERT, '#dcfce7'], refusee: [ROUGE, '#fee2e2'] };
export function PastilleStatut({ statut }) {
  const [c, f] = COULEURS_STATUT[statut] || COULEURS_STATUT.brouillon;
  return <Pastille couleur={c} fond={f} data-statut-demande={statut}>{statut === 'brouillon' ? 'Brouillon' : STATUTS[statut]}</Pastille>;
}
export const SchemaImage = ({ dessin, max = 240 }) => {
  const url = useMemo(() => (dessin ? urlSvg(dessinVersSvg(dessin)) : ''), [dessin]);
  return url ? <img src={url} alt="Schéma de la manipulation" style={{ maxWidth: '100%', maxHeight: max, justifySelf: 'start', border: `1px solid ${KIT.bord}`, borderRadius: 10, background: '#fff' }} /> : null;
};

function ListeLignes({ titre, aide, lignes, set, colonnes, vide, lecture }) {
  const maj = (i, cle, v) => set(lignes.map((l, k) => (k === i ? { ...l, [cle]: v } : l)));
  return (
    <fieldset style={{ ...carte, display: 'grid', gap: 8, margin: 0 }} disabled={lecture}>
      <legend style={{ fontWeight: 800, fontSize: 15, color: '#0c1a2e', padding: '0 6px' }}>{titre}</legend>
      <span style={{ fontSize: 13, color: GRIS }}>{aide}</span>
      {lignes.map((l, i) => (
        <div key={i} data-ligne={titre} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 6, alignItems: 'start', paddingBottom: 8, borderBottom: i < lignes.length - 1 ? `1px dashed ${KIT.bord}` : 'none' }}>
          <div style={{ display: 'grid', gap: 6, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))' }}>
            {colonnes.map(([cle, lib, exemple]) => (
              <label key={cle} style={{ display: 'grid', gap: 2, fontSize: 12.5, fontWeight: 700, color: GRIS }}>{lib}
                <input aria-label={`${lib}, ligne ${i + 1}`} placeholder={exemple || ''} value={l[cle] || ''} maxLength={cle === 'nom' ? 120 : 60} onChange={e => maj(i, cle, e.target.value)} style={{ ...champ, width: '100%', fontWeight: 400, color: KIT.txt }} /></label>))}
          </div>
          <button type="button" aria-label={`Retirer la ligne ${i + 1}`} onClick={() => set(lignes.filter((_, k) => k !== i))} style={{ ...styleBouton(false), padding: '9px 10px', display: 'grid', placeItems: 'center' }}><Pic n="trash" t={16} /></button>
        </div>))}
      {lignes.length < 40 && <div><button type="button" data-ajouter-ligne onClick={() => set([...lignes, vide])} style={{ ...styleBouton(false, ACCENT), color: ACCENT, display: 'inline-flex', gap: 6, alignItems: 'center' }}><Pic n="plus" t={16} />Ajouter une ligne</button></div>}
    </fieldset>);
}

// d : la demande (format du site) ; dateDemande : AAAA-MM-JJ (aujourd'hui pour un brouillon)
export function FormDemande({ d, setD, dateDemande, onEnregistrer, onAnnuler, occupe }) {
  const [edition, setEdition] = useState(false);
  const valide = demandeValide(d), jours = joursAvant(d.dateManip, dateDemande), tardive = demandeTardive(d.dateManip, dateDemande);
  const set = cle => v => setD({ ...d, [cle]: v });
  const verrerie = d.verrerie.length ? d.verrerie : [{ nom: '', volume: '', quantite: '' }];
  const solutions = d.solutions.length ? d.solutions : [{ nom: '', conc: '', quantite: '' }];
  return (
    <form data-formulaire-demande onSubmit={e => { e.preventDefault(); if (valide && !occupe) onEnregistrer(true); }} style={{ display: 'grid', gap: 12 }}>
      {d.statut === 'refusee' && d.motif && <div role="status" style={{ display: 'flex', gap: 8, padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, fontSize: 14, color: '#7f1d1d' }}><Pic n="chat" t={20} /><span><b>Demande refusée par ton professeur&nbsp;:</b> {d.motif} Corrige-la, puis renvoie-la.</span></div>}
      <div style={{ ...carte, display: 'grid', gap: 10 }}>
        <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 18, color: '#0c1a2e' }}>Fiche de demande de matériel</h3>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
          <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Date de la manipulation
            <input type="date" data-date-manip value={d.dateManip} onChange={e => set('dateManip')(e.target.value)} style={{ ...champ, fontWeight: 400 }} /></label>
          <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Heure
            <input value={d.heure} maxLength={20} placeholder="14h00" onChange={e => set('heure')(e.target.value)} style={{ ...champ, fontWeight: 400 }} /></label>
          <div style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Matière concernée
            <div style={{ display: 'flex', gap: 14, paddingTop: 7, fontWeight: 400 }}>
              {['PHYSIQUE', 'CHIMIE'].map(m => <label key={m} style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><input type="radio" name="matiere" checked={d.matiere === m} onChange={() => set('matiere')(m)} />{m}</label>)}
            </div></div>
        </div>
        <div style={{ fontSize: 13.5, color: GRIS }}>Date de la demande&nbsp;: <b>{dateFr(dateDemande)}</b> (automatique). Noms et prénoms&nbsp;: à écrire à la main sur la fiche imprimée.</div>
        {tardive && <div data-alerte-tardive role="status" style={{ display: 'flex', gap: 8, padding: '8px 12px', background: '#fff4dd', border: '1px solid #fcd34d', borderRadius: 12, fontSize: 14, color: '#78350f', lineHeight: 1.45 }}>
          <span style={{ flex: 'none' }}><Pic n="warn" t={20} /></span>
          <span><b>Demande tardive.</b> La manipulation est {jours !== null && jours < 0 ? 'déjà passée' : `dans ${jours} jour${jours > 1 ? 's' : ''}`} : il faut au moins {DELAI_ALERTE_JOURS} jours pour préparer le matériel. Tu peux envoyer la demande, mais elle sera signalée.</span></div>}
        <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Titre de la manipulation
          <input value={d.titre} maxLength={120} onChange={e => set('titre')(e.target.value)} style={{ ...champ, fontWeight: 400 }} /></label>
        <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Objectifs
          <textarea value={d.objectifs} maxLength={1000} onChange={e => set('objectifs')(e.target.value)} rows={2} style={{ ...champ, fontWeight: 400, resize: 'vertical' }} /></label>
      </div>
      <ListeLignes titre="Matériel et verrerie" aide="Précise les volumes et la quantité souhaitée. Exemple&nbsp;: pipette 20 mL (×3), spatule métallique (×1)."
        lignes={verrerie} set={set('verrerie')} colonnes={[['nom', 'Matériel', 'ex. : pipette jaugée'], ['volume', 'Volume ou taille', 'ex. : 20 mL'], ['quantite', 'Nombre', 'ex. : 3']]} vide={{ nom: '', volume: '', quantite: '' }} />
      <ListeLignes titre="Solutions et solides demandés" aide="Précise les quantités et, pour une solution, la concentration. Exemple&nbsp;: solution d’hydroxyde de sodium à C = 0,1 mol·L⁻¹, environ 500 mL."
        lignes={solutions} set={set('solutions')} colonnes={[['nom', 'Produit', 'ex. : hydroxyde de sodium'], ['conc', 'Concentration', 'ex. : 0,1 mol/L'], ['quantite', 'Quantité', 'ex. : 500 mL']]} vide={{ nom: '', conc: '', quantite: '' }} />
      <div style={{ ...carte, display: 'grid', gap: 8 }}>
        <b style={{ fontSize: 15, color: '#0c1a2e' }}>Schéma descriptif de la manipulation <span style={{ fontWeight: 500, color: GRIS }}>(imprimé au dos de la fiche)</span></b>
        {d.dessin
          ? <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}><SchemaImage dessin={d.dessin} max={260} />
            <span style={{ display: 'flex', gap: 14 }}><button type="button" onClick={() => setEdition(true)} style={lien}>Modifier le dessin</button><button type="button" onClick={() => set('dessin')(null)} style={{ ...lien, color: ROUGE }}>Retirer</button></span></div>
          : <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
            <button type="button" data-dessiner-schema onClick={() => setEdition(true)} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 8, alignItems: 'center' }}><Pic n="pencil" t={18} style={{ '--ia': '#ffc857' }} />Dessiner le schéma</button>
            <span style={{ fontSize: 13, color: GRIS }}>Matériel de laboratoire à glisser, montages tout faits, flèches, légendes. Pour une photo de ton schéma sur papier, utilise le bouton {g('Image')} de l’éditeur.</span></div>}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="submit" data-envoyer-demande disabled={!valide || occupe} style={{ ...styleBouton(true, VERT), fontSize: 16, padding: '11px 20px', opacity: valide && !occupe ? 1 : 0.5, cursor: valide && !occupe ? 'pointer' : 'default' }}>Envoyer la demande à mon professeur</button>
        <button type="button" data-brouillon-demande disabled={occupe} onClick={() => onEnregistrer(false)} style={styleBouton(false)}>Enregistrer le brouillon</button>
        {onAnnuler && <button type="button" onClick={onAnnuler} style={lien}>Fermer</button>}
        {!valide && <span style={{ fontSize: 13.5, color: GRIS, flexBasis: '100%' }}>Pour envoyer&nbsp;: un titre, une date, et au moins un article ou un produit (chaque ligne commencée doit être complète).</span>}
      </div>
      {edition && <Suspense fallback={<div role="status" style={{ padding: 20, textAlign: 'center' }}>Ouverture de l’éditeur…</div>}>
        <EditeurDessin initial={d.dessin} onValider={f => { set('dessin')(f); setEdition(false); }} onAnnuler={() => setEdition(false)} /></Suspense>}
    </form>);
}

// Résumé d'une demande (lecture) ; avecSecurite : rappel des produits à surveiller (enseignant)
export function ResumeDemande({ d, avecSecurite = false }) {
  const v = lignesUtiles.verrerie(d), s = lignesUtiles.solutions(d), prod = avecSecurite ? produitsASurveiller(s) : [];
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {d.objectifs && <p style={{ margin: 0, fontSize: 14.5, color: KIT.txt }}>{d.objectifs}</p>}
      {prod.length > 0 && <div data-produits-a-surveiller style={{ display: 'grid', gap: 4, padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, fontSize: 14, color: '#7f1d1d' }}>
        <b style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Pic n="warn" t={18} />À vérifier avant de valider</b>
        {prod.map(p => <span key={p.nom}>{p.nom} : {p.texte}.</span>)}</div>}
      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' }}>
        <div><b style={{ fontSize: 14 }}>Verrerie</b>{v.length ? <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14, lineHeight: 1.5 }}>{v.map((l, i) => <li key={i}>{l.nom}{l.volume ? ` ${l.volume}` : ''} (×{l.quantite})</li>)}</ul> : <div style={{ fontSize: 14, color: GRIS }}>Rien</div>}</div>
        <div><b style={{ fontSize: 14 }}>Solutions et solides</b>{s.length ? <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 14, lineHeight: 1.5 }}>{s.map((l, i) => <li key={i}>{l.nom}{l.conc ? ` à ${l.conc}` : ''} — {l.quantite}</li>)}</ul> : <div style={{ fontSize: 14, color: GRIS }}>Rien</div>}</div>
      </div>
      {d.dessin ? <SchemaImage dessin={d.dessin} max={220} /> : <div style={{ fontSize: 13.5, color: GRIS }}>Pas de schéma joint.</div>}
    </div>);
}
