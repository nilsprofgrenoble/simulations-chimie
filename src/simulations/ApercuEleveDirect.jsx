import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { styleBouton } from "../commun";
import { TexteDirect, CorrectionDirect, DonneeDirect } from "./TexteDirect";
import { FigureDirect } from "./DirectFigures";
import { LETTRES, ecrireNombre } from "./direct";
import { Panneau } from "./BandeauDirect";
import { CarteEnonce, CaseReponse } from "./EcranEnonce";

// ═══════════════════════════════════════════════════════════════════════════
//  « Voir comme les élèves » : aperçu d'une question telle qu'elle apparaîtra (écran du professeur seulement, rien n'est envoyé).
//  Deux vues : « Au tableau » (même disposition que la projection, ramenée à une largeur de 1 280 px) et « Sur le téléphone »
//  (le vrai panneau de l'élève, en mode simulé). Réglages : question ouverte ou correction, formule montrée ou masquée.
//  Les questions viennent soit d'une séance (lignes de la base), soit de la banque (après `versQuestion`).
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', VERT = '#15803d', GRIS = '#475569';
const LARGEUR_TABLEAU = 1280;

function Segment({ valeur, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'inline-flex', borderRadius: 12, overflow: 'hidden', border: `2px solid ${ACCENT}` }}>
      {options.map(([v, lib]) => (
        <button key={v} type="button" aria-pressed={valeur === v} onClick={() => onChange(v)}
          style={{ padding: '7px 14px', font: 'inherit', fontWeight: 800, fontSize: 14.5, cursor: 'pointer', border: 'none', background: valeur === v ? ACCENT : '#fff', color: valeur === v ? '#fff' : ACCENT }}>{lib}</button>))}
    </div>);
}

// Vue « tableau » : mêmes éléments que la projection (énoncé, formule si montrée, schéma, propositions), sans les commandes ni le compteur de réponses
function VueTableau({ q, corrigee, formule }) {
  const gros = q.figure ? 34 : 46, choix = q.figure ? 31 : 38;
  const donnee = (formule || corrigee) && q.donnee;
  return (
    <div data-apercu-tableau style={{ width: LARGEUR_TABLEAU, minHeight: 720, boxSizing: 'border-box', background: '#fff', color: '#0f172a', padding: '56px 64px', display: 'flex', flexDirection: 'column', gap: 28, justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: q.figure ? '1fr 1fr' : '1fr', gap: 36, alignItems: 'start' }}>
        {q.figure
          ? <div style={{ fontSize: gros, fontWeight: 800, lineHeight: 1.3 }}><TexteDirect t={q.enonce} />{donnee && <DonneeDirect t={q.donnee} />}</div>
          : <CarteEnonce taille={gros}><TexteDirect t={q.enonce} />{donnee && <DonneeDirect t={q.donnee} />}</CarteEnonce>}
        {q.figure && <FigureDirect cle={q.figure} largeurMax={620} />}
      </div>
      {q.type === 'qcm' && (
        <div style={{ display: 'grid', gap: 14 }}>
          {q.choix.map((c, i) => {
            const bonne = corrigee && i === q.bonne;
            return (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', alignItems: 'center', gap: 12, lineHeight: 1.3, fontSize: choix, padding: '10px 16px', border: `3px solid ${bonne ? VERT : '#cbd5e1'}`, background: bonne ? '#dcfce7' : '#fff', borderRadius: 18 }}>
                <b style={{ color: bonne ? VERT : ACCENT, fontSize: '1.2em', textAlign: 'center' }}>{LETTRES[i]}</b><span><TexteDirect t={c} />{bonne ? ' ✓' : ''}</span>
              </div>);
          })}
        </div>)}
      {q.type === 'num' && !corrigee && <CaseReponse unite={q.unite} taille={40} />}
      {q.type === 'num' && corrigee && <p data-reponse-attendue style={{ fontSize: 40, margin: 0, fontWeight: 800, color: VERT, background: '#dcfce7', border: `4px solid ${VERT}`, borderRadius: 22, padding: '14px 26px', alignSelf: 'flex-start' }}>Réponse attendue : {ecrireNombre(q.attendue)}{q.unite ? ` ${q.unite}` : ''} ✓</p>}
      {corrigee && q.explication && <div style={{ fontSize: 30, background: '#f1f5f9', borderRadius: 16, padding: '16px 22px' }}><CorrectionDirect t={q.explication} /></div>}
    </div>);
}

export function ApercuEleveDirect({ liste, debut = 0, onFermer, note }) {
  const [i, setI] = useState(Math.min(Math.max(0, debut), Math.max(0, liste.length - 1)));
  const q = liste[i];
  const [vue, setVue] = useState('tableau'), [etat, setEtat] = useState('ouverte'), [formule, setFormule] = useState(!!q?.donnee_visible), [ma, setMa] = useState(null);
  const [largeur, setLargeur] = useState(() => (typeof window === 'undefined' ? 1280 : window.innerWidth));
  useEffect(() => { const f = () => setLargeur(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const aller = j => { if (j < 0 || j >= liste.length) return; setI(j); setFormule(!!liste[j].donnee_visible); setMa(null); };
  useEffect(() => {
    const f = e => {
      if (e.target?.closest?.('input, textarea, select')) return;
      if (e.key === 'Escape') onFermer();
      else if (e.key === 'ArrowLeft') aller(i - 1);
      else if (e.key === 'ArrowRight') aller(i + 1);
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });
  if (!q) return null;
  const corrigee = etat === 'corrigee';
  const zoom = Math.min(1, (largeur - 48) / LARGEUR_TABLEAU);
  // Question telle que le serveur la renvoie à l'élève : la formule n'est transmise que si elle est montrée ou à la correction
  const reponseExemple = q.type === 'qcm' ? { choix: q.bonne } : { valeur: q.attendue };
  const pourEleve = { ...q, id: 'apercu', etat, donnee: formule || corrigee ? q.donnee : null, ma_reponse: corrigee ? (ma || reponseExemple) : ma, juste: corrigee ? (ma ? undefined : true) : undefined };
  if (corrigee && ma) {
    pourEleve.juste = q.type === 'qcm' ? ma.choix === q.bonne : Math.abs(ma.valeur - q.attendue) <= Math.abs(q.attendue) * (q.tol_rel || 0.02);
  }
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Aperçu de la question comme les élèves la verront" data-apercu-eleve
      style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#e2e8f0', color: '#0f172a', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 3, background: '#fff', borderBottom: '1px solid #cbd5e1', padding: '10px 16px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <button type="button" onClick={() => aller(i - 1)} disabled={i === 0} aria-label="Question précédente" style={styleBouton(false, GRIS)}>←</button>
        <b style={{ color: GRIS }}>Question {i + 1} / {liste.length}</b>
        <button type="button" onClick={() => aller(i + 1)} disabled={i === liste.length - 1} aria-label="Question suivante" style={styleBouton(false, GRIS)}>→</button>
        <Segment valeur={vue} onChange={setVue} label="Écran à afficher" options={[['tableau', 'Au tableau'], ['telephone', 'Sur le téléphone']]} />
        <Segment valeur={etat} onChange={setEtat} label="Moment de la question" options={[['ouverte', 'Question ouverte'], ['corrigee', 'Correction']]} />
        {q.donnee
          ? <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontWeight: 700 }}><input type="checkbox" checked={formule || corrigee} disabled={corrigee} onChange={e => setFormule(e.target.checked)} style={{ width: 18, height: 18, accentColor: ACCENT }} />Formule montrée</label>
          : <span style={{ color: GRIS, fontSize: 14 }}>Pas de formule pour cette question</span>}
        <span style={{ flex: 1 }} />
        <button type="button" onClick={onFermer} style={styleBouton(true, ACCENT)}>Fermer (Échap)</button>
      </div>
      <div style={{ padding: '8px 24px 0', fontSize: 14, color: GRIS }}>
        Aperçu visible de vous seul : rien n’est envoyé aux élèves.{q.donnee && !corrigee && !formule ? ' La formule est masquée : vous la montrerez en un clic pendant la séance (touche F à la projection).' : ''}{corrigee ? ' À la correction, la formule est toujours affichée.' : ''}{note ? ` ${note}` : ''}
      </div>
      <div style={{ flex: 1, padding: '12px 24px 28px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        {vue === 'tableau'
          ? <div style={{ zoom, boxShadow: '0 4px 24px rgba(15,23,42,.25)', border: '1px solid #94a3b8', borderRadius: 6, overflow: 'hidden' }}><VueTableau q={q} corrigee={corrigee} formule={formule} /></div>
          : (
            <div>
              <div style={{ width: 390, height: 'min(760px, calc(100vh - 190px))', minHeight: 420, boxSizing: 'content-box', border: '10px solid #0f172a', borderRadius: 34, overflow: 'hidden', background: '#0f172a', display: 'flex', flexDirection: 'column' }}>
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}><Panneau q={pourEleve} simule={rep => setMa(rep)} rafraichir={async () => {}} onFermer={() => setEtat('ouverte')} /></div>
              </div>
              <p style={{ textAlign: 'center', color: GRIS, fontSize: 13.5, margin: '8px 0 0', maxWidth: 410 }}>
                {corrigee ? 'Exemple d’un élève ayant répondu juste (vous pouvez aussi toucher une réponse avant de passer à la correction).' : 'Vous pouvez toucher une proposition ou saisir un nombre pour voir la réaction de l’écran ; rien n’est enregistré.'}
              </p>
            </div>)}
      </div>
    </div>, document.body);
}
