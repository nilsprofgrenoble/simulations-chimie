import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { useSession } from "../serveur";
import { IconeFichier } from "../IconeFichier";
import { FicheDevoir } from "./MaClasse";
import { DevoirsEleve } from "./DevoirsEleve";
import { EtapesIllustrees, BandeauEssai } from "./EssaiParcours";
import {
  NB_ELEVES_ESSAI_TP, NUM_SUIVI_TP, ELEVE_SUIVI_TP, DOC_MESURES, DOC_CR, ID_DEVOIR_TP, PARTIES_CR, MESURES_TP, TEXTE_ELEVE_TP,
  virgule, creerCoursEssai, devoirDeLEleve, bilanTP,
} from "./tpEssai";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 358 — ESSAI PUBLIC DU TP À RENDRE (hors menu, ouverte à tous, sans compte).
//  Même principe que les essais des questions en direct et des devoirs : deux écrans côte à côte.
//   · « Votre écran » : la VRAIE fiche de devoir de « Mes classes » (préparation, travaux des élèves, retour), branchée sur un faux serveur ;
//   · « L'ordinateur de l'élève 7 » : son vrai « Mes devoirs », puis son tableur et son compte rendu, redessinés et simplifiés
//     (le vrai tableur a besoin d'un compte : ici, les mesures sont déjà saisies).
//  Trois temps : publier le TP → l'élève ajoute sa courbe au compte rendu en un clic et rend → le professeur corrige.
//  Classe imaginaire de 30 élèves, rien n'est enregistré ni envoyé (tpEssai.js).
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d', VIOLET = '#7e3ff2', ORANGE = '#f5a31a';
const titreStyle = { fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '-0.01em', color: '#0c1a2e', margin: 0, lineHeight: 1.2 };
const grosBouton = (couleur = ACCENT) => ({ ...styleBouton(true, couleur), fontSize: 17.5, padding: '14px 26px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 8 });
const lien = { background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 'inherit', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' };
const g = t => `«\u00a0${t}\u00a0»`;
const N = NUM_SUIVI_TP;

function useLargeur(ref) {
  const [l, setL] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const maj = () => setL(el.getBoundingClientRect().width);
    maj();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', maj); return () => window.removeEventListener('resize', maj); }
    const ro = new ResizeObserver(maj); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return l;
}

// ── La courbe pH = f(V) de l'élève (mêmes mesures que le tableur) ───────────
function CourbeTitrage({ largeur = 320 }) {
  const W = 320, H = 220, l = 38, r = 12, t = 12, b = 36;
  const x = v => l + (v / 20) * (W - l - r), y = p => t + (1 - p / 14) * (H - t - b);
  const pts = MESURES_TP.map(([v, p]) => `${x(v).toFixed(1)},${y(p).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={largeur} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Courbe pH en fonction du volume de soude versé : le pH monte lentement de 2,9 à 6,6 jusqu’à 14 mL, saute vers 15 mL, puis se stabilise vers 11,8.">
      <rect x={l} y={t} width={W - l - r} height={H - t - b} fill="#fff" stroke="#cbd5e1" />
      {[0, 2, 4, 6, 8, 10, 12, 14].map(p => <g key={p}><line x1={l} x2={W - r} y1={y(p)} y2={y(p)} stroke="#eef2f7" /><text x={l - 6} y={y(p) + 4} fontSize="11" textAnchor="end" fill="#475569">{p}</text></g>)}
      {[0, 5, 10, 15, 20].map(v => <g key={v}><line x1={x(v)} x2={x(v)} y1={t} y2={H - b} stroke="#eef2f7" /><text x={x(v)} y={H - b + 15} fontSize="11" textAnchor="middle" fill="#475569">{v}</text></g>)}
      <polyline points={pts} fill="none" stroke="#1d4ed8" strokeWidth="2" />
      {MESURES_TP.map(([v, p]) => <circle key={v} cx={x(v)} cy={y(p)} r="3.2" fill="#1d4ed8" />)}
      <text x={(l + W - r) / 2} y={H - 4} fontSize="12" textAnchor="middle" fill="#0f172a" fontWeight="700">V (mL)</text>
      <text x={12} y={(t + H - b) / 2} fontSize="12" textAnchor="middle" fill="#0f172a" fontWeight="700" transform={`rotate(-90 12 ${(t + H - b) / 2})`}>pH</text>
    </svg>);
}

function TableauMesures({ compact = false }) {
  const c = { border: '1px solid #d6dde6', padding: compact ? '2px 8px' : '3px 10px', textAlign: 'right', fontSize: 13, fontVariantNumeric: 'tabular-nums' };
  const e = { ...c, background: '#f1f5f9', color: '#64748b', textAlign: 'center', fontWeight: 700, fontSize: 11.5, padding: '2px 6px' };
  return (
    <table aria-label="Mesures : volume de soude versé et pH" style={{ borderCollapse: 'collapse', background: '#fff' }}>
      <thead><tr><th style={e} aria-hidden="true"></th><th style={e}>A</th><th style={e}>B</th></tr></thead>
      <tbody>
        <tr><td style={e}>1</td><td style={{ ...c, fontWeight: 700, textAlign: 'left' }}>V (mL)</td><td style={{ ...c, fontWeight: 700, textAlign: 'left' }}>pH</td></tr>
        {MESURES_TP.map(([v, p], i) => <tr key={v}><td style={e}>{i + 2}</td><td style={c}>{virgule(v)}</td><td style={c}>{virgule(p.toFixed(1))}</td></tr>)}
      </tbody>
    </table>);
}

// ── L'ordinateur de l'élève : barre des documents du TP (comme sur le site) ──
function BarreTP({ vue, onVue, figures }) {
  const pastille = (cle, n, type, nom) => {
    const ici = vue === cle;
    return <button type="button" onClick={() => onVue(cle)} aria-current={ici ? 'page' : undefined} data-doc-tp-essai={cle}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: `1.5px solid ${ici ? ACCENT : '#cfdcec'}`, background: ici ? '#eaf2fb' : '#fff', borderRadius: 999, padding: '3px 10px 3px 4px', font: '700 12.5px Inter, sans-serif', color: '#0c1a2e', cursor: 'pointer' }}>
      <span style={{ width: 20, height: 20, borderRadius: '50%', background: ici ? ACCENT : '#e2e8f0', color: ici ? '#fff' : GRIS, display: 'grid', placeItems: 'center', fontSize: 11.5 }}>{n}</span>
      <IconeFichier type={type} t={16} />{nom}{cle === 'cr' && figures > 0 ? <span style={{ color: VIOLET }}> · {figures} figure</span> : null}</button>;
  };
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', padding: '7px 10px', background: '#fff', borderBottom: `1px solid ${KIT.bord}` }}>
      <button type="button" onClick={() => onVue('devoirs')} style={{ ...lien, fontSize: 12.5, textDecoration: 'none' }} data-retour-devoirs-essai>← Mes devoirs</button>
      <span style={{ flex: 1 }} />
      {pastille('tableur', 1, 'tableur', 'Mes mesures')}
      {pastille('cr', 2, 'cr', 'Compte rendu')}
    </div>);
}

function Toast({ texte, onAnnuler, place }) {
  return (
    <div role="status" data-toast-cr style={{ position: 'absolute', left: 12, bottom: 12, width: 'max-content', maxWidth: place, display: 'flex', gap: 12, alignItems: 'center', background: '#0c1a2e', color: '#fff', borderRadius: 12, padding: '9px 14px', fontSize: 13.5, boxShadow: '0 10px 24px rgba(15,23,42,.3)', zIndex: 3 }}>
      <span>{texte}</span>{onAnnuler && <button type="button" onClick={onAnnuler} style={{ ...lien, color: '#ffc857' }}>Annuler</button>}
    </div>);
}

// Le tableur de l'élève : ses mesures et son graphique, et le bouton « Au compte rendu »
function TableurEleve({ figure, tiroir, onAjouter, onTiroir, onRediger, onAnnuler, toast, etroit }) {
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: '8px 10px', background: '#f8fafc', borderBottom: `1px solid ${KIT.bord}` }}>
        <IconeFichier type="tableur" t={22} /><b style={{ fontSize: 14, color: '#0c1a2e', flex: 1, minWidth: 120 }}>Mes mesures (titrage)</b>
        <button type="button" onClick={onAjouter} data-au-cr style={{ ...styleBouton(true, ORANGE), color: '#3a2500', fontSize: 13.5, padding: '7px 12px', borderRadius: 10 }}>＋ Au compte rendu</button>
        <button type="button" onClick={onTiroir} aria-pressed={tiroir} title="Mon compte rendu" data-volet-cr style={{ border: `1.5px solid ${VIOLET}`, background: tiroir ? '#f3e8ff' : '#fff', color: VIOLET, borderRadius: 10, padding: '6px 10px', font: '700 13px Inter, sans-serif', cursor: 'pointer', display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <IconeFichier type="cr" t={16} />{figure ? 1 : 0}</button>
      </div>
      <div style={{ display: 'flex', gap: 14, padding: 12, flexWrap: etroit ? 'wrap' : 'nowrap', alignItems: 'flex-start', minHeight: 330, background: '#fbfcfe' }}>
        <TableauMesures compact />
        <figure data-graphique-eleve style={{ margin: 0, flex: '1 1 220px', minWidth: 0, border: `2px solid ${ACCENT}`, borderRadius: 8, padding: 6, background: '#fff' }}>
          <figcaption style={{ fontSize: 12.5, fontWeight: 700, color: ACCENT, margin: '0 0 2px 4px' }}>Graphique sélectionné · pH = f(V)</figcaption>
          <CourbeTitrage />
        </figure>
      </div>
      {tiroir && <Tiroir figure={figure} onRediger={onRediger} onFermer={onTiroir} etroit={etroit} />}
      {toast && <Toast texte={toast} onAnnuler={onAnnuler} place={tiroir && !etroit ? 'calc(100% - 290px)' : 'calc(100% - 24px)'} />}
    </div>);
}

// Le volet « Mon compte rendu » : le plan, et la figure rangée dans sa partie
function Tiroir({ figure, onRediger, onFermer, etroit }) {
  return (
    <aside data-tiroir-cr aria-label="Mon compte rendu" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: etroit ? '100%' : 250, background: '#fff', borderLeft: `1px solid ${KIT.bord}`, boxShadow: '-8px 0 22px rgba(15,23,42,.12)', display: 'flex', flexDirection: 'column', zIndex: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px', borderBottom: `1px solid ${KIT.bord}` }}>
        <IconeFichier type="cr" t={20} /><b style={{ flex: 1, fontSize: 14 }}>Mon compte rendu</b>
        <button type="button" onClick={onFermer} aria-label="Fermer le volet" style={{ ...lien, textDecoration: 'none', color: GRIS }}><Pic n="x" /></button>
      </div>
      <ol style={{ listStyle: 'none', margin: 0, padding: '6px 10px', flex: 1, overflowY: 'auto', display: 'grid', gap: 6, alignContent: 'start' }}>
        {PARTIES_CR.map(p => (
          <li key={p} style={{ fontSize: 13 }}>
            <b style={{ color: '#0c1a2e' }}>{p}</b>
            {p === 'Exploitation' && figure
              ? <div data-figure-rangee style={{ marginTop: 4, padding: 4, border: `2px solid ${VIOLET}`, borderRadius: 8, background: '#faf5ff' }}><CourbeTitrage largeur={210} /><div style={{ fontSize: 11.5, color: VIOLET, fontWeight: 700 }}>Figure 1 · pH = f(V) · liée à « Mes mesures »</div></div>
              : <div style={{ color: GRIS, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p === 'Exploitation' ? 'Aucune figure pour l’instant' : TEXTE_ELEVE_TP[p]}</div>}
          </li>))}
      </ol>
      <div style={{ padding: 10, borderTop: `1px solid ${KIT.bord}` }}>
        <button type="button" onClick={onRediger} data-rediger style={{ ...styleBouton(true, '#0c3a6b'), width: '100%', fontSize: 14, padding: '9px 12px', borderRadius: 10 }}>Rédiger ▶</button>
      </div>
    </aside>);
}

// Le compte rendu (document Texte) : vu par l'élève, ou dans la copie ouverte par le professeur
export function CompteRenduTP({ figure, onRendre, lecture = false, avert = null, note = null }) {
  return (
    <div data-cr-essai style={{ padding: lecture ? '4px 2px' : '12px 14px 16px', background: '#fff' }}>
      {!lecture && <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><IconeFichier type="cr" t={22} /><b style={{ fontSize: 14, flex: 1 }}>Compte rendu · Titrage d’un vinaigre</b></div>}
      {note && <div className="gr-note" style={{ marginBottom: 6 }}>{note}</div>}
      <div style={{ border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '6px 14px 10px', fontSize: 14, lineHeight: 1.5, color: '#0f172a' }}>
        {PARTIES_CR.map(p => (
          <section key={p}>
            <h4 style={{ margin: '8px 0 2px', fontSize: 15, color: '#0c3a6b' }}>{p}</h4>
            {p === 'Exploitation' && figure && <figure style={{ margin: '4px 0' }}><CourbeTitrage largeur={300} /><figcaption style={{ fontSize: 12, color: GRIS }}>Figure 1 · pH = f(V)</figcaption></figure>}
            <p style={{ margin: 0 }}>{TEXTE_ELEVE_TP[p]}</p>
          </section>))}
      </div>
      {!lecture && (avert
        ? <div role="alert" data-controle-rendu style={{ marginTop: 10, padding: 10, borderRadius: 10, background: '#fff7ed', border: '1px solid #fdba74', fontSize: 13.5 }}>
            <b>Avant de rendre :</b> ton compte rendu ne contient aucun tableau ni graphique.
            <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={avert.corriger} style={{ ...styleBouton(true, ACCENT), fontSize: 13.5, padding: '7px 12px' }}>Retourner à mes mesures</button>
              <button type="button" onClick={avert.quandMeme} style={lien}>Rendre quand même</button>
            </div></div>
        : <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}><button type="button" onClick={onRendre} data-rendre-tp style={{ ...styleBouton(true, VERT), fontSize: 15, padding: '9px 16px', borderRadius: 12 }}>Rendre mon TP</button></div>)}
    </div>);
}

// Ce que voit le professeur en ouvrant une copie (à la place de la visionneuse réelle)
function creerVueCopie(onVueSuivi, figureSuivi) {
  return function VueCopie({ id, identifiant }) {
    const [eleve, docId] = String(id).split('|'), suivi = eleve === ELEVE_SUIVI_TP;
    useEffect(() => { if (suivi && docId === DOC_CR) onVueSuivi(); }, [suivi, docId]);
    if (docId === DOC_MESURES) return <div data-vue-copie={id} style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start', padding: 6 }}><TableauMesures compact /><div style={{ flex: '1 1 220px' }}><CourbeTitrage /></div></div>;
    return <div data-vue-copie={id}><CompteRenduTP lecture figure={suivi ? figureSuivi : true} note={suivi ? null : `Copie imaginaire de ${identifiant} : dans l’essai, seule la copie de l’élève ${N} est celle que vous avez fabriquée.`} /></div>;
  };
}

// ── Accueil ────────────────────────────────────────────────────────────────
function AccueilTP({ onCommencer, autre }) {
  return (
    <section data-accueil-essai-tp style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #f3e8ff 0%, #f8fafc 60%)', border: `1px solid ${KIT.bord}`, borderRadius: 22 }}>
      <div>
        <p style={{ margin: 0, fontSize: 16.5, color: KIT.txt, lineHeight: 1.6, maxWidth: 720 }}><b>Découvrir comment donner un TP à rendre : du tableur de l’élève au compte rendu corrigé.</b> Vous êtes le professeur d’une classe imaginaire de {NB_ELEVES_ESSAI_TP} élèves, qui ont titré un vinaigre en TP. Vous publiez le TP, vous jouez l’élève {N} qui ajoute sa courbe à son compte rendu et le rend, puis vous corrigez sa copie. Trois minutes, rien n’est enregistré.</p>
      </div>
      <EtapesIllustrees numerotees etapes={[
        { icone: 'file', titre: 'Vous publiez le TP', texte: 'Un tableur pour les mesures et un compte rendu à compléter : chaque élève reçoit sa copie.' },
        { icone: 'chartup', titre: 'L’élève rend son compte rendu', texte: 'Sa courbe passe du tableur au compte rendu en un clic, rangée dans la bonne partie.' },
        { icone: 'pencil', titre: 'Vous corrigez', texte: 'Copie par copie, avec un commentaire et un niveau, sans rien ramasser.' },
      ]} />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-commencer-essai-tp onClick={onCommencer} style={{ ...grosBouton(), flex: '1 1 240px', maxWidth: 340, justifyContent: 'center' }}><Pic n="play" style={{ '--ia': '#ffc857' }} />Commencer l’essai</button>
        {autre && <span style={{ fontSize: 14.5, color: GRIS }}>{autre.texte} <button type="button" onClick={autre.fn} style={lien}>{autre.lib}</button></span>}
      </div>
    </section>);
}

// ── Pendant l'essai : où on en est, quoi faire ─────────────────────────────
const TEMPS = [['publier', 'Publier'], ['eleve', 'L’élève rend'], ['corriger', 'Corriger']];
const tempsDe = etape => (etape === 'donner' ? 0 : ['publie', 'tableur', 'tiroir', 'cr', 'rendu'].includes(etape) ? 1 : 2);
const COTE_ELEVE = ['publie', 'tableur', 'tiroir', 'cr', 'termine'];

function Consigne({ etape, texte, action }) {
  const t = tempsDe(etape);
  return (
    <div data-consigne-tp aria-live="polite" style={{ display: 'grid', gap: 10, margin: '0 0 16px', padding: '12px 16px', background: '#eaf2fb', borderRadius: 16 }}>
      <ol aria-label="Les trois temps de l’essai" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 13.5, fontWeight: 700 }}>
        {TEMPS.map(([cle, lib], i) => (
          <li key={cle} aria-current={i === t ? 'step' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 11px 3px 4px', borderRadius: 999, background: i === t ? ACCENT : i < t ? '#dcfce7' : '#fff', color: i === t ? '#fff' : i < t ? VERT : GRIS }}>
            <span style={{ width: 20, height: 20, lineHeight: 1, borderRadius: '50%', display: 'grid', placeItems: 'center', background: i === t ? '#fff' : 'transparent', color: i === t ? ACCENT : 'inherit', fontSize: 12 }}>{i < t || etape === 'termine' ? <Pic n="check" t={14} /> : i + 1}</span>{lib}
          </li>))}
      </ol>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <p style={{ flex: '1 1 320px', display: 'flex', gap: 10, alignItems: 'flex-start', margin: 0, fontSize: 15.5, lineHeight: 1.5, color: KIT.txt, fontWeight: 600 }}>
          <span style={{ color: ACCENT, flex: 'none', marginTop: 1 }}><Pic n="bulb" t={22} /></span><span>{texte}</span></p>
        {action && <button type="button" data-action-tp onClick={action.fn} style={{ ...grosBouton(action.couleur || ACCENT), fontSize: 16.5, padding: '11px 20px' }}>{action.lib}</button>}
      </div>
    </div>);
}

function Titre({ icone, titre, sous, actif }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
      <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 40, borderRadius: 12, background: actif ? ACCENT : '#eaf2fb', color: actif ? '#fff' : ACCENT, display: 'grid', placeItems: 'center' }}><Pic n={icone} t={24} /></span>
      <span style={{ lineHeight: 1.3 }}><b style={{ display: 'block', fontSize: 16, color: '#0c1a2e' }}>{titre}{actif && <span style={{ marginLeft: 8, fontSize: 12, color: '#8a4b00', background: '#fff4dd', borderRadius: 999, padding: '1px 8px' }}>à vous</span>}</b><span style={{ fontSize: 13.5, color: GRIS }}>{sous}</span></span>
    </div>);
}

function Fenetre({ titre, children, halo, data }) {
  return (
    <div {...data} className={halo} style={{ background: '#f6f9fc', border: `1px solid ${KIT.bord}`, borderRadius: 16, boxShadow: '0 10px 28px rgba(15,23,42,.10)', overflow: 'hidden' }}>
      <div aria-hidden="true" style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '8px 12px', background: '#fff', borderBottom: `1px solid ${KIT.bord}` }}>
        {['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
        <span style={{ marginLeft: 8, fontSize: 12.5, color: GRIS, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titre}</span>
      </div>
      {children}
    </div>);
}

// Halo sur l'élément à cliquer ; tableau des travaux limité en hauteur (la copie ouverte reste proche)
const STYLE = `
@keyframes et-halo { 0%, 100% { box-shadow: 0 0 0 0 rgba(245,163,26,.0), 0 0 0 3px #f5a31a; } 50% { box-shadow: 0 0 0 9px rgba(245,163,26,.28), 0 0 0 3px #f5a31a; } }
.et-h-publier [data-publier], .et-h-commencer [data-ouvrir-tp], .et-h-ajouter [data-au-cr], .et-h-rediger [data-rediger], .et-h-rendre [data-rendre-tp],
.et-h-voir [data-ligne-eleve="Élève ${N}"] td:nth-child(4) [data-voir-copie],
.et-h-retour:not(:has([data-form-retour])) .mc-visionneuse .gr-ligne-btn > button:first-of-type,
.et-h-retour [data-envoyer-retour] { animation: et-halo 1.6s ease-in-out infinite; }
.et-prof .mc-tableau { max-height: 330px; overflow: auto; }
.et-prof .mc-tableau th { position: sticky; top: 0; z-index: 1; }
.et-prof .mc-tableau tr[data-ligne-eleve="Élève ${N}"] td { background: #fffbeb; }
.et-prof .mc-fiche { max-width: none; }
.et-pc .dv-carte { padding: 12px 12px; border-radius: 14px; }
.et-pc .dv h3 { font-size: 17px !important; }
@media (prefers-reduced-motion: reduce) { .et-scene * { animation: none !important; } }
`;

function SceneTP({ onFin }) {
  const [srv] = useState(() => creerCoursEssai());
  const [etape, setEtape] = useState('donner');
  const [devoir, setDevoir] = useState(() => srv.etat());
  const [rafraichir, setRafraichir] = useState(0);
  const [vueEleve, setVueEleve] = useState('devoirs'), [figure, setFigure] = useState(false), [tiroir, setTiroir] = useState(false);
  const [toast, setToast] = useState(''), [avert, setAvert] = useState(false);
  const ref = useRef(null), haut = useRef(null), l = useLargeur(ref);
  const large = l >= 900;
  const classe = useMemo(() => ({ id: 'essai-tp', nom: 'Classe d’essai' }), []);

  // Le faux serveur prévient la scène : publication, retour du professeur, travail des élèves
  useEffect(() => srv.ecouter((quoi, info) => {
    setDevoir(srv.etat());
    if (quoi === 'eleve' || quoi === 'avancer') setRafraichir(n => n + 1);
    if (quoi === 'publier' && info) setEtape(e => (e === 'donner' ? 'publie' : e));
    if (quoi === 'retour' && info.eleve === ELEVE_SUIVI_TP) { setVueEleve('devoirs'); setEtape('termine'); }
  }), [srv]);
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 6000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { try { haut.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* sans défilement */ } }, [etape]);
  // Le tableau des travaux défile seul jusqu'à la ligne de l'élève suivi (elle reste sous les yeux du professeur)
  useEffect(() => {
    const t = setTimeout(() => {
      const row = ref.current?.querySelector(`.et-prof [data-ligne-eleve="Élève ${N}"]`), boite = row?.closest('.mc-tableau');
      if (row && boite) { boite.scrollTop = Math.max(0, row.offsetTop - 44); boite.scrollLeft = 0; }
    }, 120);
    return () => clearTimeout(t);
  }, [etape, rafraichir]);

  const publie = !!devoir.publie_le;
  const dEleve = useMemo(() => devoirDeLEleve(devoir), [devoir]);
  const suivi = devoir.eleves.find(e => e.eleve === ELEVE_SUIVI_TP);

  // ── gestes de l'élève 7 ──
  const ouvrirDoc = x => {
    if (!suivi.copies[DOC_MESURES]) { srv.ouvrirEleve(ELEVE_SUIVI_TP); srv.modifierEleve(ELEVE_SUIVI_TP, DOC_MESURES); }   // ses mesures sont saisies pendant la séance
    setVueEleve(x.outil === 'texte' ? 'cr' : 'tableur');
    setEtape(e => (e === 'publie' ? (x.outil === 'texte' ? 'cr' : 'tableur') : e));
  };
  const ajouter = () => {
    if (!figure) { setFigure(true); srv.modifierEleve(ELEVE_SUIVI_TP, DOC_CR); }
    setTiroir(true); setToast(`Graphique ajouté dans ${g('Exploitation')}`);
    setEtape(e => (e === 'tableur' ? 'tiroir' : e));
  };
  const annuler = () => { setFigure(false); setToast(''); setEtape(e => (e === 'tiroir' ? 'tableur' : e)); };
  const rediger = () => { setTiroir(false); setVueEleve('cr'); setEtape(e => (['tiroir', 'tableur'].includes(e) ? 'cr' : e)); };
  const rendre = (quandMeme = false) => {
    if (!figure && !quandMeme) { setAvert(true); return; }
    setAvert(false); srv.rendreEleve(ELEVE_SUIVI_TP); setVueEleve('devoirs'); setEtape('rendu');
  };
  const changerVue = v => { setTiroir(false); setVueEleve(v); if (v !== 'devoirs' && !suivi.copies[DOC_MESURES]) srv.ouvrirEleve(ELEVE_SUIVI_TP); };

  // ── côté professeur ──
  const lendemain = () => { srv.avancer(1); setEtape('corriger'); };
  const vueSuivie = useCallback(() => setEtape(e => (e === 'corriger' ? 'retour' : e)), []);
  const Vue = useMemo(() => creerVueCopie(vueSuivie, figure), [vueSuivie, figure]);
  // « Faire un retour » ouvre le formulaire au-dessus de la copie : on l'amène sous les yeux
  const surClicProf = e => {
    if (e.target.closest && e.target.closest('.mc-visionneuse .gr-ligne-btn')) setTimeout(() => { try { document.querySelector('.et-prof [data-form-retour]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch { /* rien */ } }, 80);
  };

  const b = bilanTP(devoir);
  const consignes = {
    donner: { texte: <>Le TP est prêt : la consigne, la date limite, et deux documents en {g('Une copie par élève')} : le tableur des mesures et le compte rendu à compléter. Cliquez sur {g('Publier pour les élèves')} en bas de la fiche.</> },
    publie: { texte: <>Publié : chaque élève a reçu le TP et ses propres copies. À vous de jouer l’élève {N} : sur son ordinateur, cliquez sur {g('Commencer mon TP')}.</> },
    tableur: { texte: <>L’élève {N} a saisi ses mesures et tracé sa courbe dans le tableur. Son compte rendu (onglet {g('2 Compte rendu')}) est encore vide : aucune courbe. Pour l’y ajouter, restez sur l’onglet {g('1 Mes mesures')} et cliquez sur {g('＋ Au compte rendu')}. Sur votre écran, sa ligne est passée à {g('En cours')}.</> },
    tiroir: { texte: <>La courbe s’est rangée toute seule dans la partie {g('Exploitation')} de son compte rendu, et reste liée à ses mesures. Cliquez sur {g('Rédiger')}.</> },
    cr: { texte: <>Il a écrit ses phrases autour de la courbe. Cliquez sur {g('Rendre mon TP')}.</> },
    rendu: { texte: <>C’est rendu : sur votre écran, l’élève {N} est passé à {g('Rendu')}, et sa copie ne peut plus être modifiée. Les autres élèves finissent le leur…</>, action: { lib: <>Le lendemain soir <Pic n="next" /></>, fn: lendemain } },
    corriger: { texte: <>Le lendemain soir : <b>{b.rendu} copies à corriger</b>, {b.en_cours + b.ouvert} en cours, {b.afaire} pas commencées. Dans la ligne de l’élève {N} (surlignée), cliquez sur {g('Voir')} dans la colonne du compte rendu.</> },
    retour: { texte: <>Sa copie s’ouvre sous le tableau, courbe comprise. Cliquez sur {g('Faire un retour')} : un commentaire est proposé, modifiez-le si vous voulez, ajoutez un niveau (A, 14/20…), puis {g('Envoyer le retour')}.</> },
    termine: { texte: <>L’élève {N} voit votre retour dans {g('Mes devoirs')}. Une copie à reprendre ? {g('Renvoyer pour correction')} la lui rouvre.</>, action: { lib: 'Terminer l’essai', fn: onFin, couleur: VERT } },
  };
  const haloProf = { donner: 'et-h-publier', corriger: 'et-h-voir', retour: 'et-h-retour' }[etape] || '';
  const haloEleve = { publie: 'et-h-commencer', tableur: 'et-h-ajouter', tiroir: 'et-h-rediger', cr: 'et-h-rendre' }[etape] || '';
  const coteEleve = COTE_ELEVE.includes(etape);

  const gauche = (
    <div style={{ minWidth: 0 }}>
      <Titre icone="laptop" titre="Votre écran" sous={publie ? 'Mes classes › Classe d’essai › TP › Travaux des élèves' : 'Mes classes › Classe d’essai › Nouveau TP'} actif={!coteEleve && etape !== 'rendu'} />
      <Fenetre titre="Mes classes › Classe d’essai" halo={`et-prof ${haloProf}`} data={{ 'data-ecran-prof-tp': true }}>
        <div style={{ padding: large ? 14 : 8 }} onClickCapture={surClicProf}>
          <FicheDevoir classe={classe} idInitial={ID_DEVOIR_TP} retour={() => {}} cours={srv} essai rafraichir={rafraichir} Vue={Vue} />
        </div>
      </Fenetre>
    </div>);
  const titreEleve = vueEleve === 'tableur' ? 'Tableur · Mes mesures (titrage)' : vueEleve === 'cr' ? 'Texte · Compte rendu' : 'Mes devoirs';
  const droite = (
    <div style={{ minWidth: 0, position: large ? 'sticky' : 'static', top: 16 }}>
      <Titre icone="user" titre={`L’ordinateur de l’élève ${N}`} sous={titreEleve} actif={coteEleve && etape !== 'termine'} />
      <Fenetre titre={`Élève ${N} · ${titreEleve}`} halo={`et-pc ${haloEleve}`} data={{ 'data-ecran-eleve-tp': vueEleve }}>
        {vueEleve !== 'devoirs' && <BarreTP vue={vueEleve} onVue={changerVue} figures={figure ? 1 : 0} />}
        {vueEleve === 'devoirs' && <div style={{ padding: '4px 12px 12px', minHeight: 300 }}>
          {publie
            ? <><DevoirsEleve lignes={[]} naviguer={() => {}} devoirsListe={[]} tp={[dEleve]} ouvrirTP={ouvrirDoc} />
                {dEleve.retour_le && <div className="gr-devoir-retour" role="status" data-retour-eleve-tp style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5 }}><b>Retour de votre professeur{dEleve.niveau ? ` : ${dEleve.niveau}` : ''}</b><div style={{ whiteSpace: 'pre-wrap' }}>{dEleve.retour}</div></div>}</>
            : <div data-pc-vide style={{ textAlign: 'center', color: GRIS, padding: '80px 16px 0', fontSize: 15, lineHeight: 1.5 }}><Pic n="ok" t={34} /><div style={{ marginTop: 10, fontWeight: 700, color: KIT.txt }}>Rien à faire pour l’instant</div><div>Les devoirs et les TP de ton professeur arriveront ici.</div></div>}
        </div>}
        {vueEleve === 'tableur' && <TableurEleve figure={figure} tiroir={tiroir} onAjouter={ajouter} onTiroir={() => setTiroir(t => !t)} onRediger={rediger} onAnnuler={figure && etape === 'tiroir' ? annuler : null} toast={toast} etroit={!large && l < 560} />}
        {vueEleve === 'cr' && (dEleve.rendu_le
          ? <CompteRenduTP lecture figure={figure} note="TP rendu : ton compte rendu ne peut plus être modifié." />
          : <CompteRenduTP figure={figure} onRendre={() => rendre()} avert={avert ? { corriger: () => { setAvert(false); changerVue('tableur'); }, quandMeme: () => rendre(true) } : null} />)}
      </Fenetre>
    </div>);
  return (
    <div ref={ref} className="et-scene">
      <style>{STYLE}</style>
      <div ref={haut} style={{ scrollMarginTop: 80 }}><Consigne etape={etape} {...consignes[etape]} /></div>
      <div data-scene-tp={large ? 'large' : 'etroite'} style={{ display: 'grid', gridTemplateColumns: large ? (coteEleve && etape !== 'termine' ? 'minmax(0, 1fr) minmax(0, 1.15fr)' : 'minmax(0, 1.6fr) minmax(0, 1fr)') : 'minmax(0, 1fr)', gap: large ? 24 : 22, alignItems: 'start' }}>
        {large || !coteEleve ? <>{gauche}{droite}</> : <>{droite}{gauche}</>}
      </div>
    </div>);
}

// ── Fin : bravo, ce qu'on peut faire de plus, et comment le faire avec sa classe ──
function FinTP({ prof, onVraie, onRefaire, onDevoirs }) {
  useEffect(() => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* sans défilement */ } }, []);
  const plus = [
    ['users', 'En binôme ou en groupe', 'Une copie par groupe, un commentaire commun, un niveau pour chacun.'],
    ['file', 'Trois façons de donner un document', 'Lecture seule, une copie par élève, ou un document commun que tous modifient.'],
    ['chartup', 'Tableur, grapheur, compte rendu', 'Tableaux et graphiques passent au compte rendu en un clic ; si les mesures changent, il le signale.'],
    ['check', 'Un contrôle avant de rendre', 'Compte rendu vide, sans figure, données modifiées : l’élève est prévenu avant de rendre.'],
  ];
  return (
    <section data-bravo-essai-tp role="status" style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #f0fdf4 0%, #f8fafc 65%)', border: '2px solid #86efac', borderRadius: 22 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', background: VERT, color: '#fff', display: 'grid', placeItems: 'center' }}><Pic n="check" t={30} style={{ strokeWidth: 2.6 }} /></span>
        <div>
          <h2 style={{ ...titreStyle, fontSize: 'clamp(21px, 3vw, 28px)', color: '#14532d' }}>Bravo : TP publié, rendu et corrigé</h2>
          <p style={{ margin: '4px 0 0', fontSize: 15.5, color: KIT.txt }}>Avec votre classe, c’est la même chose, sans une feuille à ramasser.</p>
        </div>
      </div>
      <div data-plus-tp style={{ display: 'grid', gap: 10, padding: '14px 16px', background: '#fff', border: '1px solid #bbf7d0', borderRadius: 16 }}>
        <div style={{ ...titreStyle, fontSize: 17 }}>Et aussi</div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {plus.map(([ic, titre, texte]) => (
            <div key={titre} style={{ display: 'flex', gap: 10, padding: '8px 10px', background: '#f8fafc', borderRadius: 12 }}>
              <span aria-hidden="true" style={{ color: ACCENT, flex: 'none', marginTop: 2 }}><Pic n={ic} t={22} /></span>
              <span style={{ lineHeight: 1.4 }}><b style={{ display: 'block', color: KIT.txt, fontSize: 14.5 }}>{titre}</b><span style={{ fontSize: 13.5, color: GRIS }}>{texte}</span></span>
            </div>))}
        </div>
      </div>
      <EtapesIllustrees numerotees etapes={[
        { icone: 'userplus', titre: prof ? 'Votre compte est prêt' : 'Créez votre compte', texte: prof ? 'Vous êtes connecté comme enseignant.' : 'Deux minutes, avec votre adresse académique. Gratuit.', fait: prof },
        { icone: 'users', titre: 'Créez votre classe', texte: 'Le site fabrique les comptes élèves ; vous imprimez les fiches de connexion (identifiant et QR code).' },
        { icone: 'file', titre: 'Préparez votre TP', texte: 'Ouvrez un tableur ou un texte dans « Mes documents », puis « Donner en TP ».' },
      ]} />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-vraie-classe-tp onClick={onVraie} style={{ ...grosBouton(VERT), flex: '1 1 260px', maxWidth: 440, justifyContent: 'center' }}><Pic n={prof ? 'users' : 'userplus'} style={{ '--ia': '#86efac' }} />{prof ? 'Ouvrir mes classes' : 'Créer mon compte enseignant'}</button>
        <button type="button" data-refaire-essai-tp onClick={onRefaire} style={lien}>Refaire l’essai</button>
        <button type="button" onClick={onDevoirs} style={lien}>Essayer aussi les devoirs</button>
      </div>
    </section>);
}

export function SimulationEssaiTP({ naviguer }) {
  const sess = useSession();
  const prof = sess?.profil?.role === 'prof';
  const [phase, setPhase] = useState('accueil'), [partie, setPartie] = useState(0);
  const versVraie = () => naviguer(prof ? 40 : 39);
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto' }} data-essai-tp>
      {phase === 'accueil' && <AccueilTP onCommencer={() => { setPartie(p => p + 1); setPhase('scene'); }}
        autre={prof ? { texte: 'Déjà prêt\u00a0?', lib: 'Ouvrir mes classes', fn: versVraie } : { texte: 'Déjà convaincu\u00a0?', lib: 'Créer mon compte enseignant', fn: versVraie }} />}
      {phase === 'scene' && <>
        <BandeauEssai nbEleves={NB_ELEVES_ESSAI_TP} onQuitter={() => naviguer(prof ? 40 : 105)} />
        <SceneTP key={partie} onFin={() => setPhase('fin')} />
      </>}
      {phase === 'fin' && <FinTP prof={prof} onVraie={versVraie} onRefaire={() => setPhase('accueil')} onDevoirs={() => naviguer(357)} />}
    </div>);
}
