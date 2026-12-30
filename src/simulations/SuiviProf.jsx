import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { JeuxProf } from "./JeuxEscape";

import { cardStyle, KIT, styleBouton, stylePetitBouton, styleBoite } from "../commun";
import { useSession, estProf, deconnexion, rest, toutLire, fonctionComptes } from "../serveur";
import { agreger, etiquettes, MotDePasse } from "./Compte";
import { ACCENT, ACCENT_CLAIR } from "../theme";
import { estSimulation, estDefi, etiquettesDefis, tempsParSimulation, MODES } from "../suivi";
import { tousLesExercices } from "./Entrainement";
import { DevoirsProf } from "./DevoirsProf";
import { QuestionsDirectProf } from "./QuestionsDirectProf";
import { CarteCristal } from '../Cristal';
import { SeanceRecue } from "./SeanceRecue";
import { MonParcours } from "./DefisProf";
import { useDefisProf, noterEvenement } from "../defisProfServeur";
import { AReprendreProf } from "./AReprendreProf";
import { StatsExosProf, StatsSimsProf, StatsDefisProf } from "./StatsExosProf";
import { chapitresDe } from "../chapitres";
import { SyntheseProf } from "./SyntheseProf";
import { ChapitreClasse } from "./ChapitreClasse";
import { PartageClasse, EquipeClasse } from "./PartageClasse";
import { EtablissementClasse } from "./EtablissementClasse";
import { OuvrirClassement } from "./OuvrirClassement";
import { DemarrageClasse } from "./DemarrageClasse";
import { suivreNouvelleClasse, noterFichesDistribuees } from "../demarrageClasse";
import { ChampEtablissement } from "./ChampEtablissement";
import { fusionnerEtabs, etabCanonique, uaiDuNom } from "./etablissements";
import { EncartEngagement } from "./EncartEngagement";
import { synchroniserClesValides } from "../syncCles";
import { CLES_AIDE } from "../aideEtoiles";
import { PasAPasProf } from "./PasAPasProf";
import { ComptesProf, ClassesAdmin, SignalementsAdmin } from "./ComptesProf";
import { ApercuEleve } from "./ApercuEleve";
import { GuideProf, GuideEleveProf, BoutonsGuideEleve } from "./GuideProf";
import { Pic } from "../Pictos";
import { premiereSeanceDemandee, oublierPremiereSeance } from "./directEtapes";
import { ElevesProf } from "./ElevesProf";
import { useGroupes, membresDe } from "../groupesClasse";
import { ChoixGroupe } from "./GroupesClasse";
import { definirPseudos, carnet, useCarnet, ecrireCarnet, prenomDe, repartirNoms } from "../carnetEleves";
import { pseudo as pseudoTexte, pseudoValide } from "../classe";
import { ElevesRejoignent } from "./ElevesRejoignent";
import { COURS } from "../grapheurClasse";

// La fiche d'un devoir de TP (documents, élèves, travaux, groupes) vient de l'ancienne page « Ma classe » : elle est chargée à la demande
const FicheDevoirTP = lazy(() => import("./MaClasse").then(m => ({ default: m.FicheDevoir })));
const ProjetsProf = lazy(() => import("./CahierProjet").then(m => ({ default: m.ProjetsProf })));

const ROSE = ACCENT;   // une seule couleur d'action sur tout le site (voir ../theme.js)
const IdeesProf = lazy(() => import('./IdeesProf'));
const DETAILS = ['idees', 'exos', 'defis', 'sims', 'aide'];
// « TSTL 1 » → « tstl1 » (2 à 12 lettres minuscules ou chiffres, sans accent ni espace)
const prefixeDe = nom => nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
// Purge annuelle des comptes élèves (supabase/52-classes-conservees.sql) : chaque 1er septembre, à partir de 2027.
// Même calcul que public.prochaine_purge() côté serveur (heure de Paris).
function prochainePurge(maintenant = new Date()) {
  const [a, m] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant).split('-').map(Number);
  return Math.max(2027, m < 9 ? a : a + 1);
}
// Classe épargnée d'office à la purge de l'année « an » (mêmes règles que la purge, étape 2) :
// créée depuis le 1er juillet (classe de la rentrée), ou « classe sur deux ans » à sa première purge.
function gardeeDOffice(c, an) {
  const cree = (c.cree_le || '').slice(0, 10);
  if (c.jamais_purgee) return true;
  if (!cree) return false;
  return cree >= `${an}-07-01` || (!!c.deux_ans && cree >= `${an - 1}-07-01`);
}
const estGardee = (c, an) => c.conservee_purge === an || gardeeDOffice(c, an);
// Période où l'on rappelle la purge sur l'accueil de « Mes classes » : du 15 juin au 31 août
function periodeRappelPurge(maintenant = new Date()) {
  const [, m, j] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant).split('-').map(Number);
  return (m === 6 && j >= 15) || m === 7 || m === 8;
}
const td = { padding: '5px 8px', verticalAlign: 'top' };
const champ = { padding: '7px 9px', fontSize: 14, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box' };
const echapperHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Case de tableur : une valeur qui commence par = + - @ serait exécutée comme une formule par Excel ou LibreOffice
// (les clés d'exercices sont écrites par le navigateur de l'élève : on ne leur fait pas confiance).
const csvCase = v => {
  let s = typeof v === 'number' ? String(v) : String(v ?? '');
  if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function telecharger(nom, texte) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + texte], { type: 'text/csv;charset=utf-8' }));
  a.download = nom; document.body.appendChild(a); a.click(); a.remove();
}
// Fiches à imprimer : une par élève (identifiant + mot de passe + QR code qui ouvre la connexion avec l'identifiant rempli), à découper et distribuer
async function imprimerFiches(classe, comptes) {
  noterEvenement('imprimer_fiches');
  const w = window.open('', '_blank');        // ouvert tout de suite (avant l'attente) pour ne pas être bloqué par le navigateur
  if (!w) { alert('Le navigateur a bloqué la fenêtre d’impression : autorisez les fenêtres surgissantes pour ce site, puis recommencez.'); return; }
  const base = window.location.origin + import.meta.env.BASE_URL;
  let qrcode = null;
  try { qrcode = (await import('qrcode-generator')).default; } catch { /* sans QR : la fiche reste utilisable */ }
  const qr = id => { if (!qrcode) return ''; const q = qrcode(0, 'M'); q.addData(`${base}?sim=39&id=${encodeURIComponent(id)}`); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); };
  const fiches = comptes.filter(c => c.mot_de_passe).map(c => `
    <div class="f"><div class="q">${qr(c.identifiant)}</div><div class="c"><div class="t">Simulations de chimie — ${echapperHtml(classe)}</div>
    ${prenomDe(carnet(), c.identifiant) ? `<div>${echapperHtml(prenomDe(carnet(), c.identifiant))}</div>` : ''}<div>Identifiant : <b>${echapperHtml(c.identifiant)}</b></div><div>Mot de passe : <b>${echapperHtml(c.mot_de_passe)}</b></div>
    <div class="s">Scanne le QR code (l’identifiant est déjà rempli) ou va sur ${echapperHtml(base)}<br>puis « Se connecter ». À garder pour toi, ne le donne à personne.</div></div></div>`).join('');
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Identifiants ${echapperHtml(classe)}</title>
    <style>body{font-family:Arial,sans-serif;margin:12mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
    .f{border:1px dashed #555;padding:5mm;font-size:12pt;line-height:1.6;break-inside:avoid;display:flex;gap:4mm;align-items:center}.q{width:26mm;flex:none}.q svg{width:100%;height:auto;display:block}.c{flex:1}
    .t{font-weight:bold;font-size:10.5pt;margin-bottom:2mm;color:#333}.s{font-size:8.5pt;color:#444;margin-top:2mm;line-height:1.4}
    b{font-family:monospace;font-size:13pt}</style><div class="g">${fiches}</div>`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}

// integre : dans une page (essai public) au lieu d'une fenêtre qui recouvre l'écran ; surImprimer : remplace l'impression réelle
export function Comptes({ classe, comptes, onFermer, premiere = false, integre = false, surImprimer = null, onDistribue = null }) {
  const avecMdp = comptes.filter(c => c.mot_de_passe), echecs = comptes.filter(c => c.erreur);
  // Prénoms saisis à côté des identifiants : ils vont dans le carnet de prénoms (ce navigateur seulement).
  // Dans l'essai public (integre), les comptes sont imaginaires : rien n'est écrit sur l'ordinateur.
  const enregistres = useCarnet(), [essaiNoms, setEssaiNoms] = useState({}), [liste, setListe] = useState('');
  const nomDe = id => (integre ? essaiNoms[id.toLowerCase()] || '' : prenomDe(enregistres, id));
  const noter = noms => (integre ? setEssaiNoms(v => ({ ...v, ...noms })) : ecrireCarnet({ ...carnet(), ...noms }));
  const [saisie, setSaisie] = useState({});   // texte en cours de frappe : le carnet retire les espaces de fin, pas le champ
  const ecrire = (id, v) => { setSaisie(x => ({ ...x, [id]: v })); noter({ [id.toLowerCase()]: v }); };
  const coller = () => { const noms = repartirNoms(liste, avecMdp.map(c => c.identifiant)); if (!Object.keys(noms).length) return; setSaisie({}); noter(noms); setListe(''); };
  const copier = () => { onDistribue?.(); navigator.clipboard?.writeText(avecMdp.map(c => [c.identifiant, c.mot_de_passe, nomDe(c.identifiant)].filter(Boolean).join('\t')).join('\n')); };
  const fenetre = (
    <div style={integre ? undefined : { position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(12,26,46,.6)', fontFamily: 'Nunito, Inter, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
    <div role={integre ? 'region' : 'dialog'} aria-modal={integre ? undefined : 'true'} aria-label="Mots de passe des élèves" style={{ ...styleBoite, border: '2px solid #f59e0b', background: '#fffbeb', maxWidth: 560, width: '100%', ...(integre ? {} : { maxHeight: '88vh', overflowY: 'auto' }), margin: 0 }}>
      {premiere && <ol data-assistant-classe style={{ display: 'flex', gap: 6, flexWrap: 'wrap', listStyle: 'none', margin: '0 0 10px', padding: 0, fontSize: 13.5, fontWeight: 700 }}>
        {[['✓ Classe créée', '#166534'], ['2 · Noter les prénoms et distribuer les fiches', '#92400e']].map(([t, c]) => <li key={t} style={{ color: c }}>{t}{t[0] === '✓' ? ' ›' : ''}</li>)}
      </ol>}
      <div style={{ fontWeight: 800, color: '#92400e', marginBottom: 6 }}><Pic n="warn"/>Mots de passe affichés une seule fois : imprimez ou copiez-les maintenant.</div>
      <div data-noms-creation style={{ background: '#eef6ee', border: '2px solid #16a34a', borderRadius: 12, padding: '10px 12px', margin: '0 0 8px', color: '#0c1a2e', fontSize: 14, lineHeight: 1.5 }}>
        <div style={{ fontWeight: 800, fontSize: 16 }}><Pic n="users"/> Mettez des prénoms sur ces identifiants</div>
        <div>Vous retrouverez vos élèves par leur prénom dans tout votre espace, et il sera imprimé sur leur fiche. Les prénoms restent <b>sur cet ordinateur</b> : le site ne les reçoit jamais.</div>
        <details style={{ marginTop: 6 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 800, color: '#14532d' }}>Coller toute la liste de la classe d’un coup</summary>
          <p style={{ margin: '6px 0 4px', fontSize: 13 }}>Un élève par ligne, dans l’ordre voulu (par exemple la colonne des noms d’un tableur).</p>
          <textarea value={liste} onChange={e => setListe(e.target.value)} rows={4} aria-label="Liste de la classe" data-noms-liste style={{ ...champ, width: '100%' }} />
          <button type="button" onClick={coller} disabled={!liste.trim()} data-noms-remplir style={styleBouton(true, '#16a34a')}>Remplir les prénoms</button>
        </details>
      </div>
      <div style={{ maxHeight: integre ? 230 : 'max(150px, 27vh)', overflowY: 'auto', marginBottom: 8 }} tabIndex={0}>
      <table style={{ borderCollapse: 'collapse', fontSize: 14, width: '100%' }}>
        <thead><tr style={{ textAlign: 'left', fontSize: 12.5, color: '#475569' }}><th style={td}>Identifiant</th><th style={td}>Mot de passe</th><th style={td}>Prénom (facultatif)</th></tr></thead><tbody>
        {comptes.map(c => <tr key={c.identifiant}><td style={{ ...td, whiteSpace: 'nowrap' }}><b>{c.identifiant}</b></td>
          <td style={{ ...td, fontFamily: 'monospace' }}>{c.mot_de_passe || <span style={{ color: '#b91c1c' }}><Pic n="ko"/>{c.erreur}</span>}</td>
          <td style={{ ...td, padding: '2px 4px', width: '45%' }}><input value={saisie[c.identifiant] ?? nomDe(c.identifiant)} onChange={e => ecrire(c.identifiant, e.target.value)} maxLength={40} aria-label={`Prénom de ${c.identifiant}`} data-nom-creation={c.identifiant} placeholder="Prénom" style={{ ...champ, width: '100%', minWidth: 80, background: '#fff' }} /></td></tr>)}
      </tbody></table>
      </div>
      {!!echecs.length && <div style={{ color: '#b91c1c', fontSize: 13, marginBottom: 6 }}>Certains comptes n’ont pas pu être créés : relancez l’ajout d’élèves pour compléter.</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => { onDistribue?.(); (surImprimer || imprimerFiches)(classe, comptes); }} data-imprimer-fiches style={styleBouton(true, '#16a34a')}><Pic n="printer"/> Imprimer les fiches</button>
        <button onClick={copier} style={styleBouton(false, '#475569')}><Pic n="clipboard"/>Copier (tableur)</button>
        <button onClick={onFermer} style={styleBouton(false, '#475569')}>J’ai noté les mots de passe, fermer</button>
      </div>
      <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #fde68a', fontSize: 13.5, color: '#92400e' }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}><Pic n="book"/>À distribuer avec les fiches : le guide de prise en main pour les élèves</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><BoutonsGuideEleve taille="petit" /></div>
      </div>
    </div>
    </div>
  );
  // Hors de la page (document.body) : sinon l'en-tête du site cache le haut de la fenêtre
  return integre ? fenetre : createPortal(fenetre, document.body);
}

const css = `
  .sp { max-width: 1100px; margin: 0 auto; text-align: left; }
  /* En-tête : le nom de la classe en titre, un menu discret pour le reste */
  .sp-tete-page { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin: 4px 0 6px; }
  .sp-equipe { display: inline-flex; align-items: center; gap: 8px; }
  .sp-initiales { display: inline-flex; }
  .sp-initiales > span { width: 32px; height: 32px; margin-left: -7px; border-radius: 50%; border: 2px solid #fff; background: #fff4dd; color: #8a4b00; display: grid; place-items: center; font: 800 12.5px Inter, system-ui, sans-serif; }
  .sp-initiales > span:first-child { margin-left: 0; }
  .sp-initiales > span.moi { background: #dce9f7; color: #0b4f94; }
  .sp-inviter { display: inline-flex; align-items: center; gap: 6px; border: 1.5px solid #0b4f94; background: #fff; color: #0b4f94; border-radius: 999px; padding: 7px 14px; font: 700 14.5px Inter, system-ui, sans-serif; cursor: pointer; white-space: nowrap; }
  .sp-inviter:hover, .sp-inviter[aria-expanded="true"] { background: #eef4fb; }
  .sp-inviter:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; }
  .sp-equipe-panneau { flex-basis: 100%; order: 5; background: #fff; border: 1.5px solid #0b4f94; border-radius: 16px; padding: 12px 14px; }
  .sp-equipe-panneau > div[data-partage] { margin: 8px 0 0 !important; border: 0 !important; padding: 0 !important; background: none !important; }
  .sp-select { appearance: none; -webkit-appearance: none; border: 1px solid #d5dfeb; border-radius: 999px; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%230c1a2e' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 14px center; padding: 8px 36px 8px 16px; font: 800 18px Outfit, Inter, system-ui, sans-serif; color: #0c1a2e; max-width: 100%; cursor: pointer; }
  .sp-select:hover { border-color: #0b4f94; }
  .sp-menu { position: relative; margin-left: auto; height: 40px; }
  .sp-menu > summary { list-style: none; cursor: pointer; border: 2px solid #0b4f94; background: #eef4fb; border-radius: 999px; height: 40px; box-sizing: border-box; padding: 0 16px; font: 800 15px Inter, system-ui, sans-serif; color: #0b4f94; display: inline-flex; align-items: center; gap: 8px; }
  .sp-menu > summary::-webkit-details-marker { display: none; }
  .sp-menu > summary:hover { background: #e1ecf8; }
  .sp-menu[open] > summary { background: #0b4f94; color: #fff; }
  .sp-menu-liste { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; min-width: 230px; background: #fff; border: 1px solid #d5dfeb; border-radius: 16px; padding: 6px; box-shadow: 0 10px 30px rgba(12,26,46,.12); display: flex; flex-direction: column; }
  .sp-menu-liste button { text-align: left; border: 0; background: transparent; border-radius: 10px; padding: 10px 12px; font: 600 14.5px Inter, system-ui, sans-serif; color: #0c1a2e; cursor: pointer; display: flex; align-items: center; gap: 8px; }
  .sp-menu-liste button:hover { background: #eef4fb; }
  /* Onglets : texte souligné, comme la barre du site */
  .sp-onglets { display: flex; gap: 4px 26px; flex-wrap: wrap; margin: 14px 0 18px; border-bottom: 1px solid #d5dfeb; }
  .sp-onglet { border: 0; background: transparent; color: #4a5b73; padding: 10px 2px 12px; margin-bottom: -1px; border-bottom: 3px solid transparent; font: 700 15.5px Inter, system-ui, sans-serif; cursor: pointer; }
  .sp-onglet .ic { display: none; }
  .sp-onglet:hover { color: #0c1a2e; }
  .sp-onglet[aria-selected="true"] { color: #0c1a2e; border-bottom-color: #0b4f94; font-weight: 800; }
  .sp-onglet:focus-visible, .sp-menu summary:focus-visible, .sp-select:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; border-radius: 6px; }
  .sp-filtre { border: 1px solid #d5dfeb; background: #fff; color: #4a5b73; border-radius: 999px; padding: 6px 14px; font: 700 13.5px Inter, system-ui, sans-serif; cursor: pointer; }
  .sp-filtre:hover { border-color: #0b4f94; color: #0c1a2e; }
  .sp-filtre[aria-pressed="true"] { background: #0c1a2e; border-color: #0c1a2e; color: #fff; }
  .sp-carte { background: #fff; border: 1px solid #e3eaf3; border-radius: 18px; padding: 18px 20px; margin-bottom: 12px; }
  .sp-carte > h3 { margin: 0 0 4px; font: 800 18px Outfit, Inter, sans-serif; color: #0c1a2e; }
  .sp-carte > .sp-sous { margin: 0 0 12px; color: #4a5b73; font-size: 14px; }
  .sp-danger { border-color: #fecaca; }
  .sp-tete { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 12px; }
  .sp-tete h3 { margin: 0 0 2px; font: 800 18px Outfit, Inter, sans-serif; color: #0c1a2e; }
  .sp-tete .sp-sous { margin: 0; color: #4a5b73; font-size: 14px; line-height: 1.45; }
  .sp-puce { flex: none; width: 38px; height: 38px; border-radius: 12px; background: #eef4fb; color: #0b4f94; display: flex; align-items: center; justify-content: center; }
  .sp-puce .ic { width: 22px; height: 22px; margin: 0; }
  .sp-danger .sp-puce { background: #fee2e2; color: #b91c1c; }
  .sp-resume { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin: 0 0 14px; }
  .sp-past { display: flex; gap: 10px; align-items: flex-start; text-align: left; border: 1px solid #e3eaf3; background: #fff; border-radius: 16px; padding: 12px 14px; cursor: pointer; font-family: inherit; color: #0c1a2e; }
  .sp-past:hover { border-color: #0b4f94; }
  .sp-past:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; }
  .sp-past .ic { width: 22px; height: 22px; margin: 1px 0 0; color: #0b4f94; }
  .sp-past small { display: block; font: 700 12px Inter, system-ui, sans-serif; letter-spacing: .06em; text-transform: uppercase; color: #4a5b73; }
  .sp-past b { display: block; font: 800 15px Inter, system-ui, sans-serif; margin-top: 1px; overflow-wrap: anywhere; }
  .sp-past.ok { background: #f3faf6; border-color: #cbe9d8; }
  .sp-past.ok .ic { color: #15803d; }
  .sp-past.att { background: #fffaf0; border-color: #f6dfb4; }
  .sp-past.att .ic { color: #b45309; }
  .sp-bloc { padding: 14px 0 0; margin-top: 14px; border-top: 1px solid #e3eaf3; }
  .sp-bloc:first-of-type { border-top: 0; padding-top: 0; margin-top: 0; }
  .sp-bloc > h4 { margin: 0 0 4px; display: flex; align-items: center; gap: 8px; font: 800 16px Outfit, Inter, sans-serif; color: #0c1a2e; }
  .sp-bloc > h4 .ic { width: 20px; height: 20px; margin: 0; color: #0b4f94; }
  .sp-bloc > .sp-sous { margin: 0 0 10px; color: #4a5b73; font-size: 13.5px; line-height: 1.5; }
  .sp-opt { display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; border-radius: 14px; background: #f5f8fc; cursor: pointer; margin-bottom: 8px; }
  .sp-opt:has(input:checked) { background: #e6f4f1; }
  .sp-opt input { margin-top: 3px; width: 20px; height: 20px; accent-color: #0b4f94; flex: none; }
  .sp-opt b { display: block; font-size: 14.5px; color: #0c1a2e; }
  .sp-opt small { display: block; color: #4a5b73; font-size: 13.5px; margin-top: 2px; line-height: 1.45; }
  .sp-opt.desactive { opacity: .6; cursor: default; }
  .sp-repli > summary { list-style: none; cursor: pointer; display: flex; align-items: center; }
  .sp-repli > summary::-webkit-details-marker { display: none; }
  .sp-repli > summary h4 { margin: 0; flex: 1; }
  .sp-repli > summary h4 small { font: 500 13px Inter, system-ui, sans-serif; color: #64748b; margin-left: 4px; }
  .sp-repli > summary::after { content: '▾'; color: #64748b; }
  .sp-repli[open] > summary::after { transform: rotate(180deg); }
  .sp-repli[open] > summary { margin-bottom: 8px; }
  .sp-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .sp-cta { border: 0; border-radius: 12px; padding: 10px 16px; font: 800 14.5px Inter, system-ui, sans-serif; cursor: pointer; color: #3a2500; background: #f5a31a; }
  .sp-cta:hover { background: #ffb83d; }
  .sp-sec { border: 1px solid #d5dfeb; border-radius: 12px; padding: 10px 16px; font: 700 14.5px Inter, system-ui, sans-serif; cursor: pointer; color: #0c1a2e; background: #fff; }
  .sp-sec:hover { border-color: #0b4f94; }
  .sp-cta:focus-visible, .sp-sec:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; }
  .sp-onglet.sp-direct { color: #0b4f94; display: inline-flex; align-items: center; }
  .sp-onglet.sp-direct .ic { display: inline-block; }
  /* Carte « Questions en direct » de l'accueil de la classe */
  .sp-cdirect { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin: 0 0 12px; padding: 14px 18px; background: #fff; border: 2px solid #0b4f94; border-radius: 18px; }
  .sp-cdirect .sp-puce { width: 46px; height: 46px; border-radius: 14px; }
  .sp-cdirect .sp-puce .ic { width: 28px; height: 28px; }
  .sp-cdirect h3 { margin: 0; font: 800 18px Outfit, Inter, sans-serif; color: #0c1a2e; }
  .sp-cdirect p { margin: 2px 0 0; color: #4a5b73; font-size: 14px; line-height: 1.45; }
  .sp-lien { background: none; border: 0; padding: 0; color: #0b4f94; font: 700 14px Inter, system-ui, sans-serif; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
  .sp-mode { display: inline-flex; gap: 4px; padding: 4px; margin: 0 0 12px; background: #eef2f7; border-radius: 999px; flex-wrap: wrap; }
  .sp-mode button { border: 0; background: transparent; border-radius: 999px; padding: 7px 14px; font: 700 14px Inter, system-ui, sans-serif; color: #4a5b73; cursor: pointer; }
  .sp-mode button[aria-pressed="true"] { background: #fff; color: #0c1a2e; box-shadow: 0 1px 3px rgba(12,26,46,.15); }
  .sp-mode button:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; }
  .sp-sep { width: 1px; height: 22px; background: #d5dfeb; margin: 0 4px; }
  @media (max-width: 480px) { .sp-menu { margin-left: 0; } .sp-menu-liste { right: 0; left: auto; min-width: min(250px, calc(100vw - 32px)); } }
  /* Téléphone : le menu du compte se réduit à côté de la classe ; les onglets deviennent une grille de 3 × 2 cases à pictogramme */
  @media (max-width: 560px) {
    .sp-tete-page { flex-wrap: wrap; row-gap: 8px; }
    .sp-select { flex: 1 1 0; min-width: 0; }
    .sp-equipe { order: 4; flex-basis: 100%; }
    .sp-menu > summary { padding: 0 12px; }
    .sp-menu > summary .sp-menu-txt { display: none; }
    .sp-onglets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; border-bottom: 0; margin: 12px 0 16px; }
    .sp-onglet { display: flex !important; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-align: center; margin: 0; padding: 8px 4px; min-height: 58px; border: 1px solid #d5dfeb; border-radius: 12px; background: #fff; font-size: 13px; line-height: 1.2; }
    .sp-onglet .ic { display: block; width: 22px; height: 22px; margin: 0; }
    .sp-onglet[aria-selected="true"] { border: 2px solid #0b4f94; background: #eef4fb; }
    .sp-mode { display: grid; grid-template-columns: 1fr 1fr; border-radius: 14px; width: 100%; box-sizing: border-box; }
    .sp-mode button { border-radius: 10px; font-size: 13px; padding: 8px 6px; }
  }
`;



// Lien vers Trajectoire (appli locale de correction par compétences) depuis l'espace enseignant
function TrajectoireProf() {
  return (
    <div data-trajectoire-prof style={{ ...styleBoite, margin: '10px 0', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <span style={{ fontWeight: 800 }}><Pic n="pencil"/> Corriger mes copies (Trajectoire)</span>
      <span style={{ fontSize: 13.5, color: '#475569', flex: '1 1 260px' }}>Corriger vos copies par compétences et générer des fiches de remédiation liées aux exercices du site.</span>
      <a href={`${import.meta.env.BASE_URL}trajectoire.html`} style={{ ...styleBouton(true, '#be185d'), textDecoration: 'none', display: 'inline-block' }}>Ouvrir Trajectoire</a>
    </div>);
}

// Accès des enseignants à toutes les fiches de révision (page « Mes fiches », espace enseignant)
// Premiers pas d'un enseignant sans classe : les quatre essais publics (vrais écrans, classe imaginaire, rien n'est enregistré), plutôt qu'un guide en texte
const ESSAIS_PROF = [
  { id: 359, titre: 'Créer ma classe', texte: 'Les comptes élèves, les fiches de connexion et le QR code.', pic: 'users' },
  { id: 357, titre: 'Donner un devoir', texte: 'Le donner, voir qui l’a fait, relancer les élèves en difficulté.', pic: 'pin' },
  { id: 349, titre: 'Questions en direct', texte: 'Une séance projetée au tableau, réponses sur téléphone.', pic: 'projector' },
  { id: 400, titre: 'Le tableur', texte: 'Mesures, graphique, modèle, envoi au compte rendu : le vrai tableur, en 5 étapes.', pic: 'table' },
  { id: 358, titre: 'TP à rendre', texte: 'Un compte rendu à compléter, la copie de l’élève, votre retour.', pic: 'book' },
];
function EssaisProf({ naviguer, onFermer }) {
  return (
    <section data-essais-prof aria-label="Essayer avant de se lancer" style={{ margin: '14px 0 6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 16.5, color: KIT.txt }}>{onFermer ? 'Essayer avec une classe fictive' : 'Pas encore sûr·e ? Essayez d’abord, en 2 minutes'}</div>
        {onFermer && <button type="button" data-fermer-essais onClick={onFermer} style={stylePetitBouton(false, KIT.txt)}>Fermer</button>}
      </div>
      <div className="sp-sous" style={{ margin: '2px 0 10px' }}>Une classe imaginaire, les vrais écrans, rien n’est enregistré.</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
        {ESSAIS_PROF.map(e => (
          <div key={e.id} data-essai-prof={e.id} style={{ ...styleBoite, margin: 0, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
            <b style={{ fontSize: 15.5 }}><Pic n={e.pic}/> {e.titre}</b>
            <span style={{ fontSize: 13.5, color: '#475569', flex: 1 }}>{e.texte}</span>
            <button type="button" onClick={() => naviguer(e.id)} style={styleBouton(false, '#0b4f94')}>Essayer</button>
          </div>))}
      </div>
    </section>);
}

function FichesProf({ naviguer }) {
  return (
    <div data-fiches-prof style={{ ...styleBoite, margin: '10px 0', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <span style={{ fontWeight: 800 }}><Pic n="cards"/> Fiches de révision</span>
      <span style={{ fontSize: 13.5, color: '#475569', flex: '1 1 260px' }}>Consulter et imprimer les fiches de toutes les simulations.</span>
      <button onClick={() => naviguer(103)} style={styleBouton(true, '#be185d')}>Ouvrir les fiches</button>
    </div>);
}

// Fin d'année : conserver la classe une année de plus (sinon ses élèves en sont retirés le 1er septembre, leur compte étant gardé jusqu'au 31 octobre : supabase/81)
function ConserverClasse({ classe, classes, an, occupe, onConserver, onDeuxAns, naviguer }) {
  const office = gardeeDOffice(classe, an);
  const oui = classe.conservee_purge === an || office;
  const restantes = classes.filter(c => !estGardee(c, an));
  return (
    <section className="sp-carte" id="sp-conserver" data-conserver-classe>
      <div className="sp-tete"><span className="sp-puce"><Pic n="calendar"/></span><div>
        <h3>Fin d’année : garder la classe ?</h3>
        <p className="sp-sous">Le <b>1er septembre {an}</b>, les élèves des classes que vous ne conservez pas sont retirés de leur classe : leur compte est <b>gardé jusqu’au 31 octobre</b> (identifiant, mot de passe, étoiles, niveau), le temps de rejoindre leur nouvelle classe avec un code. Leurs documents et copies rendus dans la classe sont supprimés ; sans nouvelle classe au 31 octobre, le compte est supprimé. Vos devoirs et vos documents d’enseignant ne sont jamais supprimés.</p>
        <p className="sp-sous" data-fin-annee-prof style={{ marginTop: 6 }}><b>Avant les vacances :</b> rappelez à vos élèves de <b>noter leur identifiant et leur mot de passe</b>, et de télécharger leur bilan (Mon compte › Télécharger mon bilan). Vous pouvez aussi télécharger les résultats de la classe si vous le souhaitez.</p>
      </div></div>
      <div style={{ padding: '12px 14px', borderRadius: 14, background: oui ? '#e6f4f1' : '#f5f8fc', fontSize: 14.5, lineHeight: 1.5 }}>
        {office
          ? <p style={{ margin: 0 }}><Pic n="ok"/> <b>« {classe.nom} » est conservée automatiquement</b> à la rentrée {an} : {classe.jamais_purgee ? 'classe d’essai, jamais vidée.' : classe.deux_ans && (classe.cree_le || '').slice(0, 10) < `${an}-07-01` ? 'classe sur deux ans, dans sa première année. Ses comptes seront supprimés à la fin du cycle, sauf si vous la conservez à nouveau.' : 'classe créée pour cette rentrée.'}</p>
          : oui
          ? <p style={{ margin: 0 }}><Pic n="ok"/> <b>« {classe.nom} » est conservée</b> : ses élèves restent dans la classe, avec leur compte et leurs résultats, à la rentrée {an}. À renouveler l’an prochain si vous les suivez encore.</p>
          : <p style={{ margin: 0 }}><b>« {classe.nom} » n’est pas conservée</b> : le 1er septembre {an}, ses élèves seront retirés de la classe (leur compte est gardé jusqu’au 31 octobre). Conservez-la si vous suivez ces élèves l’an prochain (par exemple de 1re en Terminale).</p>}
        <div className="sp-actions" style={{ marginTop: 10 }}>
          {office ? null : oui
            ? <button type="button" data-ne-plus-conserver onClick={() => onConserver([classe.id], false)} disabled={occupe} style={styleBouton(false, '#475569')}>Ne plus conserver cette classe</button>
            : <button type="button" data-conserver onClick={() => onConserver([classe.id], true)} disabled={occupe} style={styleBouton(true, ROSE)}><Pic n="ok"/>Conserver cette classe une année de plus</button>}
          {restantes.length > 1 && <button type="button" data-tout-conserver onClick={() => onConserver(restantes.map(c => c.id), true)} disabled={occupe} style={styleBouton(false, '#475569')}>Tout conserver ({restantes.length} classes)</button>}
        </div>
      </div>
      <label className="sp-opt" style={{ marginTop: 10, marginBottom: 0 }}>
        <input type="checkbox" data-deux-ans checked={!!classe.deux_ans} disabled={occupe} onChange={e => onDeuxAns(e.target.checked)} />
        <span><b>Classe sur deux ans (BTS…)</b><small>Ses élèves restent dans la classe à la première rentrée, puis sont retirés à la fin du cycle (compte gardé jusqu’au 31 octobre).</small></span>
      </label>
      <p className="sp-sous" style={{ margin: '8px 0 0', fontSize: 13 }}>Le choix vaut pour une rentrée seulement. Un courriel vous le rappellera en juin et fin août. <button type="button" onClick={() => naviguer(47)} style={{ background: 'none', border: 0, padding: 0, color: '#0b4f94', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', font: 'inherit' }}>Données personnelles</button></p>
    </section>);
}

// Carte « Questions en direct » en tête de l'accueil de la classe : l'outil le plus utilisé, à un clic
const sansPicto = t => String(t || '').replace(/^[^\p{L}\p{N}]+/u, '');
function CarteDirectAccueil({ classe, onPreparer, onCode }) {
  const chap = chapitresDe(classe.chapitres || [])[0];
  return (
    <section className="sp-cdirect" data-carte-direct aria-label="Questions en direct">
      <span className="sp-puce" aria-hidden="true"><Pic n="direct"/></span>
      <div style={{ flex: '1 1 260px', minWidth: 0 }}>
        <h3>Questions en direct</h3>
        <p>{chap ? <>Chapitre en cours : <b style={{ color: '#0c1a2e' }}>{sansPicto(chap.label)}</b>. 5 questions prêtes, une par point du programme.</> : 'Une question projetée, les élèves répondent sur leur téléphone, vous voyez les réponses arriver.'}</p>
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" data-preparer-direct onClick={onPreparer} style={styleBouton(true, '#0b4f94')}>Préparer la séance</button>
        <button type="button" className="sp-lien" data-direct-code-accueil onClick={onCode}>Avec un code (sans compte)</button>
      </div>
    </section>);
}

// Rappel sur l'accueil de « Mes classes », du 15 juin au 31 août
function RappelPurge({ classes, an, onReglages }) {
  const non = classes.filter(c => !estGardee(c, an));
  return (
    <div data-rappel-purge style={{ ...styleBoite, margin: '0 0 12px', border: '2px solid #b45309', background: '#fffaf0' }}>
      <b style={{ fontWeight: 800, fontSize: 16 }}><Pic n="calendar"/> Le 1er septembre {an}, les élèves de ces classes seront retirés de leur classe</b>
      <p style={{ margin: '6px 0 8px', fontSize: 14.5 }}>Classes non conservées : {non.map(c => c.nom).join(' · ')}. Leur compte est gardé jusqu’au 31 octobre pour qu’ils rejoignent leur nouvelle classe. Si vous suivez certains de ces élèves l’an prochain, conservez leur classe.</p>
      <button type="button" onClick={onReglages} style={styleBouton(true, ROSE)}>Choisir les classes à conserver</button>
    </div>);
}

// Arrivée depuis Energy@School (« Créer ma classe » : ?sim=40&energy=classe) : la demande est gardée dans l'onglet,
// pour survivre au passage par la page de connexion ; le formulaire s'ouvre alors sur « Les deux sites ».
const CLE_DEMANDE_ENERGY = 'energy-classe-demandee';
function lireDemandeEnergy() {
  try {
    const u = new URL(window.location.href);
    if (u.searchParams.get('energy') === 'classe') {
      window.sessionStorage.setItem(CLE_DEMANDE_ENERGY, '1');
      u.searchParams.delete('energy'); window.history.replaceState(null, '', u.toString());
    }
    return window.sessionStorage.getItem(CLE_DEMANDE_ENERGY) === '1' ? 'demande' : null;
  } catch { return null; }
}
const oublierDemandeEnergy = () => { try { window.sessionStorage.removeItem(CLE_DEMANDE_ENERGY); } catch { /* indisponible */ } };
const MAIL_ACCES_ENERGY = `mailto:nils.aronssohn@ac-grenoble.fr?subject=${encodeURIComponent('Energy@School : accès enseignant')}`;

export function SimulationSuiviProf({ naviguer }) {
  const sess = useSession();
  const prof = estProf(sess);
  const [demandeEnergy, setDemandeEnergy] = useState(lireDemandeEnergy);   // null | 'demande' | 'cree'
  const [classes, setClasses] = useState([]), [classeId, setClasseId] = useState('');
  const [classesLues, setClassesLues] = useState(false);   // vrai dès que le serveur a répondu : évite d'afficher « Aucune classe » / le guide de bienvenue pendant le chargement
  const [groupeStats, setGroupeStats] = useState('');
  const [eleves, setEleves] = useState([]), [lignes, setLignes] = useState([]), [aVerifier, setAVerifier] = useState([]);
  // « Donner en devoir » (bouton en haut d'une simulation) dépose un devoir à pré-remplir : on ouvre directement l'onglet Devoirs
  const [presetInit] = useState(() => { try { const v = window.sessionStorage.getItem('devoir-preset'); window.sessionStorage.removeItem('devoir-preset'); return v ? JSON.parse(v) : null; } catch { return null; } });
  // Bouton « Questions en direct » d'une page de chapitre : on arrive directement sur l'onglet, banque du chapitre ouverte
  const [directInit] = useState(() => { try { const v = window.sessionStorage.getItem('direct-preset'); window.sessionStorage.removeItem('direct-preset'); return v || null; } catch { return null; } });
  // retour depuis « Essayer comme un élève » : on rouvre la classe et le devoir en préparation
  const [retourInit] = useState(() => { try { const v = JSON.parse(window.sessionStorage.getItem('retour-devoir') || 'null'); return v && (!v.t || Date.now() - v.t < 6 * 3600e3) ? v : null; } catch { return null; } });
  // « Donner en TP » depuis un tableur / texte / grapheur : nouveau TP avec ce document proposé
  const [tpInit] = useState(() => { try { const v = window.sessionStorage.getItem('tp-nouveau-v1'); window.sessionStorage.removeItem('tp-nouveau-v1'); return v ? JSON.parse(v) : null; } catch { return null; } });
  const [onglet, setOnglet] = useState(presetInit || retourInit || tpInit ? 'devoirs' : directInit || new URLSearchParams(window.location.search).has('quiz') ? 'direct' : 'synthese'), [, setOuvert] = useState(null);
  const [preparee, setPreparee] = useState(null);   // séance préparée depuis « Idées des élèves » : ouverte à l'arrivée
  const [groupes] = useGroupes(DETAILS.includes(onglet) ? classeId : null);   // demi-groupes : filtre des résultats
  const [tpDevoirs, setTpDevoirs] = useState([]), [ficheTP, setFicheTP] = useState(retourInit && retourInit.devoir ? { id: retourInit.devoir } : tpInit ? { id: null, doc: tpInit.id ? tpInit : null } : null), [filtreDev, setFiltreDev] = useState('tous'), [versionTP, setVersionTP] = useState(0);   // devoirs de TP de la classe ; ficheTP : { id } ouverte (id null : nouveau)
  const classeFiche = ficheTP && ficheTP.id ? classeId : '';
  useEffect(() => {   // le devoir ouvert est mémorisé : après un rechargement de la page (ou « Essayer comme un élève »), on le retrouve
    try { if (classeFiche) window.sessionStorage.setItem('retour-devoir', JSON.stringify({ classe: classeFiche, devoir: ficheTP.id, t: Date.now() })); else if (!(ficheTP && ficheTP.id)) window.sessionStorage.removeItem('retour-devoir'); } catch { /* sans mémoire */ }
  }, [classeFiche, ficheTP]);
  const [msg, setMsg] = useState(''), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false), [bandeauMasque, setBandeauMasque] = useState(false);
  const [comptes, setComptes] = useState(null), [formClasse, setFormClasse] = useState(false);
  const [conservDispo, setConservDispo] = useState(false), [etabsServeur, setEtabsServeur] = useState([]);
  const [ncUai, setNcUai] = useState('');
  const [siteDispo, setSiteDispo] = useState(false), [etabDispo, setEtabDispo] = useState(false), [classDispo, setClassDispo] = useState(false), [chapDispo, setChapDispo] = useState(true), [apercu, setApercu] = useState(false), [preset, setPreset] = useState(presetInit);
  const [nc, setNc] = useState({ nom: '', prefixe: '', nombre: 30, site: demandeEnergy ? 'deux' : 'paillasse', deuxAns: false }), [prefixeSaisi, setPrefixeSaisi] = useState(false), [ajout, setAjout] = useState(5);
  useEffect(() => {
    let vivant = true;
    if (!prof || !classeId) return undefined;
    Promise.resolve(COURS.devoirs(classeId)).then(d => { if (vivant) setTpDevoirs(Array.isArray(d) ? d : []); }).catch(() => { if (vivant) setTpDevoirs([]); });   // serveur sans les devoirs de TP : on n'affiche rien
    return () => { vivant = false; };
  }, [prof, classeId, versionTP]);
  const etq = useMemo(() => etiquettes(), []), exos = useMemo(() => tousLesExercices(), []), defis = useMemo(() => etiquettesDefis(), []);

  const chargerClasses = useCallback(async (choisir) => {
    let c;
    // Invitations reçues (supabase/72) : à la première visite, le collègue invité rejoint les classes (adresse confirmée seulement)
    try {
      const rejointes = await rest('rpc/accepter_invitations', { method: 'POST', corps: {} });
      if (Array.isArray(rejointes) && rejointes.length) setMsg(`Bienvenue : vous faites maintenant partie de ${rejointes.map(r => `la classe « ${r.classe} » (invitation de ${r.invite_par})`).join(', ')}.`);
    } catch { /* script 72 absent : rien à faire */ }
    try { c = await rest('classes?select=id,nom,prefixe,prof_id,chapitres&order=cree_le'); setChapDispo(true); }
    catch { c = await rest('classes?select=id,nom,prefixe,prof_id&order=cree_le'); setChapDispo(false); }   // supabase/07 pas encore appliqué
    // « site » de la classe (supabase/11-energy-at-school.sql) : lecture facultative, sans ce script on garde « paillasse »
    try { const sites = await rest('classes?select=id,site'); c = c.map(x => ({ ...x, site: sites.find(t => t.id === x.id)?.site || 'paillasse' })); setSiteDispo(true); } catch { setSiteDispo(false); }
    // « établissement » de la classe (supabase/13-classement.sql) : lecture facultative
    try {
      let et;
      try { et = await rest('classes?select=id,etablissement,etablissement_uai'); } catch { et = await rest('classes?select=id,etablissement'); }   // etablissement_uai : supabase/83
      c = c.map(x => { const t = et.find(y => y.id === x.id) || {}; return { ...x, etablissement: t.etablissement || '', etablissement_uai: t.etablissement_uai || '' }; }); setEtabDispo(true);
    } catch { setEtabDispo(false); }
    // Établissements déjà utilisés par les collègues (supabase/82-etablissements-connus.sql) : proposés à la saisie ; liste vide sans ce script
    try { const l = await rest('rpc/etablissements_connus', { method: 'POST', corps: {} }); setEtabsServeur(Array.isArray(l) ? l : []); } catch { setEtabsServeur([]); }
    // « classement_classe » (supabase/48-classement-de-classe.sql) : ouvert par défaut ; lecture facultative
    try { const cc = await rest('classes?select=id,classement_classe'); c = c.map(x => ({ ...x, classement_classe: cc.find(t => t.id === x.id)?.classement_classe !== false })); setClassDispo(true); } catch { setClassDispo(false); }
    // « conservee_purge » (supabase/52-classes-conservees.sql) : lecture facultative
    try { const cp = await rest('classes?select=id,conservee_purge,deux_ans,cree_le,jamais_purgee'); c = c.map(x => { const t = cp.find(y => y.id === x.id) || {}; return { ...x, conservee_purge: t.conservee_purge ?? null, deux_ans: !!t.deux_ans, cree_le: t.cree_le || '', jamais_purgee: !!t.jamais_purgee }; }); setConservDispo(true); } catch { setConservDispo(false); }
    // Chapitre en cours : chaque professeur a le sien (supabase/73) ; classes.chapitres est la réunion, vue par les élèves
    try {
      const miens = await rest('classes_chapitres_prof?select=classe_id,chapitres');
      c = c.map(x => ({ ...x, chapitresEquipe: x.chapitres || [], chapitres: miens.find(m => m.classe_id === x.id)?.chapitres || [] }));
    } catch { /* script 73 absent : un seul chapitre par classe, comme avant */ }
    setClasses(c); setClassesLues(true);
    setClasseId(cur => choisir || (!cur && retourInit && c.some(x => x.id === retourInit.classe) ? retourInit.classe : c.some(x => x.id === cur) ? cur : c[0]?.id || ''));
  }, [retourInit]);
  const chargerClasse = useCallback(async id => {
    if (!id) { setEleves([]); setLignes([]); setAVerifier([]); definirPseudos({}); return; }
    const el = await rest(`eleves?select=user_id,identifiant&classe_id=eq.${id}&order=identifiant`);
    setEleves(el);
    // Pseudos choisis par les élèves : affichés à côté de l'identifiant (et du prénom du carnet) ; lecture facultative, sans bruit si elle échoue
    try {
      const ps = await rest(`pseudos?select=user_id,adj,nom&classe_id=eq.${id}`);
      const idDe = new Map(el.map(e => [e.user_id, e.identifiant]));
      definirPseudos(Object.fromEntries(ps.filter(p => idDe.has(p.user_id) && pseudoValide(p.adj, p.nom)).map(p => [idDe.get(p.user_id), pseudoTexte(p.adj, p.nom).texte])));
    } catch { definirPseudos({}); }
    setLignes(el.length ? await toutLire(`activites?select=user_id,cle,reussi,essais,corrections_vues,duree_s,maj&user_id=in.(${el.map(e => e.user_id).join(',')})`) : []);
    // Réussites « à vérifier » repérées par la base (supabase/61) : lecture facultative, sans bruit si le serveur ne sait pas répondre
    try { setAVerifier(el.length ? await toutLire(`activites?select=id,user_id,cle,maj,a_verifier&reussi=is.true&a_verifier=not.is.null&user_id=in.(${el.map(e => e.user_id).join(',')})`) : []); }
    catch { setAVerifier([]); }
  }, []);
  const proteger = useCallback(async f => { setErreur(''); setOccupe(true); try { await f(); } catch (e) { setErreur(e.message); } setOccupe(false); }, []);

  useEffect(() => { if (prof) proteger(() => chargerClasses().finally(() => setClassesLues(true))); }, [prof, proteger, chargerClasses]);
  useEffect(() => { if (prof) proteger(() => chargerClasse(classeId)); }, [prof, classeId, proteger, chargerClasse]);
  useEffect(() => () => definirPseudos({}), []);   // les pseudos ne restent jamais en mémoire hors de « Mes classes »
  // met à jour la liste des exercices valides du classement public (supabase/14-classement-durci.sql) : sans bruit, une fois par visite
  useEffect(() => { if (prof) synchroniserClesValides([...exos.map(e => e.cle), ...defis.map(d => d.cle), ...CLES_AIDE]); }, [prof, exos, defis]);

  // Défis et paliers de l'enseignant (supabase/50) : silencieux si le serveur ne sait pas répondre
  const [parcours, setParcours] = useState(false);
  const [essais, setEssais] = useState(false);
  const [directCode, setDirectCode] = useState(false);   // onglet Questions en direct : séance avec la classe, ou avec un code (élèves sans compte)
  // séance avec code, sans classe (supabase/51) : élèves sans compte. Ouverte d'emblée quand on arrive de l'essai (« préparer ma séance »)
  const [seanceCode, setSeanceCode] = useState(() => premiereSeanceDemandee());
  // arrivée depuis « Questions interactives » sans aucune classe : la séance avec code s'ouvre d'office
  const [codeDoffice, setCodeDoffice] = useState(false);
  if (!codeDoffice && (directInit === 'interactives' || new URLSearchParams(window.location.search).has('quiz')) && classesLues && !classes.length) { setCodeDoffice(true); setSeanceCode(true); }
  useEffect(() => { if (seanceCode) oublierPremiereSeance(); }, [seanceCode]);
  const { etat: defisProf, recharger: rechargerDefis } = useDefisProf(prof);
  useEffect(() => { if (prof && apercu) noterEvenement('voir_eleve'); }, [prof, apercu]);
  useEffect(() => { if (prof && onglet === 'reprendre') noterEvenement('a_reprendre'); }, [prof, onglet]);
  useEffect(() => { if (prof && onglet === 'synthese') rechargerDefis(); }, [prof, onglet, classeId, rechargerDefis]);

  if (!prof) {
    return (
      <div style={{ ...cardStyle, maxWidth: 700, margin: '0 auto' }}>
        <p>Cette page est réservée aux professeurs connectés.</p>
        <button onClick={() => naviguer(39)} style={styleBouton(true, ROSE)}>Aller à la connexion</button>
      </div>);
  }

  if (apercu) {
    return (
      <div style={{ ...cardStyle, maxWidth: 1100, margin: '0 auto' }}>
        <ApercuEleve naviguer={naviguer} onFermer={() => setApercu(false)} classe={classes.find(c => c.id === classeId)} eleves={eleves} eleveInitial={typeof apercu === 'string' ? apercu : undefined} />
      </div>);
  }

  const classe = classes.find(c => c.id === classeId);
  const energy = !!sess.profil.energy;   // energy : accès à Energy@School (accordé par l'administrateur)
  const invite = !!sess.profil.invite;   // compte invité (supabase/16-profs-invites.sql) : ni création de classe, ni création de comptes élèves
  const moiId = sess.user?.id, proprio = !classe?.prof_id || !moiId || classe.prof_id === moiId;   // co-professeur : ni suppression, ni partage (09-partage-classe.sql)
  // exercices « je m'entraîne » seuls (pour les compteurs), et exercices + défis des simulations (pour le détail et l'export)
  const notables = lignes.filter(l => l.reussi || !String(l.cle).startsWith('0:aide.'));
  const parEleve = new Map(eleves.map(e => [e.user_id, agreger(notables.filter(l => l.user_id === e.user_id && !estSimulation(l.cle) && !estDefi(l.cle)))]));
  const parEleveTout = new Map(eleves.map(e => [e.user_id, agreger(notables.filter(l => l.user_id === e.user_id && !estSimulation(l.cle)))]));
  const parEleveDefis = new Map(eleves.map(e => [e.user_id, agreger(lignes.filter(l => l.user_id === e.user_id && estDefi(l.cle)))]));

  const creerClasse = e => {
    e.preventDefault();
    proteger(async () => {
      const r = await fonctionComptes('creer_classe', { nom: nc.nom, prefixe: nc.prefixe, nombre: Number(nc.nombre), ...(energy ? { site: nc.site } : {}) });
      const etabNouv = etabDispo ? etabCanonique(nc.etab === undefined ? etabSuggere : nc.etab, etabsConnus) : '';
      const uaiNouv = nc.etab === undefined ? uaiSuggere : ncUai;
      if (etabNouv.length >= 2 && etabNouv.length <= 60) { try { await rest(`classes?id=eq.${r.classe.id}`, { method: 'PATCH', corps: { etablissement: etabNouv, ...(uaiNouv ? { etablissement_uai: uaiNouv } : {}) } }); } catch { /* indiquable ensuite dans Réglages */ } }
      if (nc.deuxAns && conservDispo) { try { await rest(`classes?id=eq.${r.classe.id}`, { method: 'PATCH', corps: { deux_ans: true } }); } catch { /* réglage modifiable ensuite dans Réglages */ } }
      if (demandeEnergy && nc.site !== 'paillasse') { setDemandeEnergy('cree'); oublierDemandeEnergy(); }
      suivreNouvelleClasse(r.classe.id); await chargerClasses(r.classe.id); setComptes({ id: r.classe.id, classe: r.classe.nom, liste: r.comptes, premiere: true }); setFormClasse(false); setNc({ nom: '', prefixe: '', nombre: 30, site: 'paillasse', deuxAns: false, etab: undefined }); setNcUai(''); setPrefixeSaisi(false);
    });
  };
  const ajouter = () => proteger(async () => {
    const r = await fonctionComptes('ajouter_eleves', { classe_id: classeId, nombre: Number(ajout) });
    setComptes({ classe: classe.nom, liste: r.comptes }); await chargerClasse(classeId);
  });
  const reinitialiser = id => {
    if (!window.confirm(`Générer un nouveau mot de passe pour ${id} ? L’ancien ne fonctionnera plus.`)) return;
    proteger(async () => { const r = await fonctionComptes('reinitialiser', { identifiant: id }); setComptes({ classe: classe.nom, liste: r.comptes }); });
  };
  const supprimerEleve = id => {
    if (!window.confirm(`Supprimer le compte ${id} et toutes ses données ? Cette action est définitive.`)) return;
    proteger(async () => { await fonctionComptes('supprimer_eleve', { identifiant: id }); await chargerClasse(classeId); setMsg(`${id} supprimé.`); });
  };
  const retirerEleve = (userId, id) => {
    if (!window.confirm(`Retirer ${id} de la classe ? Son compte n’est pas supprimé : il garde ses étoiles et son niveau, et pourra rejoindre une autre classe. Ses documents et sa participation à la classe sont effacés.`)) return;
    proteger(async () => { await rest('rpc/retirer_de_la_classe', { method: 'POST', corps: { e: userId } }); await chargerClasse(classeId); setMsg(`${id} est retiré de la classe.`); });
  };
  // Renommer : seul le nom affiché change ; le préfixe, donc les identifiants des élèves, reste le même
  const renommerClasse = e => {
    e.preventDefault();
    const nom = e.target.elements.nom.value.trim();
    if (!nom || nom === classe.nom) return;
    proteger(async () => {
      await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { nom } });
      setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, nom } : c)));
      setMsg(`Classe renommée « ${nom} ». Les identifiants des élèves ne changent pas.`);
    });
  };
  const basculerClassement = actif => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { classement_classe: actif } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, classement_classe: actif } : c)));
    setMsg(actif ? 'Classement de la classe ouvert : seuls les élèves de la classe le voient.' : 'Classement de la classe fermé.');
  });
  const enregistrerEtab = (etablissement, uai) => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { etablissement: etablissement || null, ...(uai || classe.etablissement_uai ? { etablissement_uai: uai || null } : {}) } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, etablissement, etablissement_uai: uai || '' } : c)));
    setMsg(etablissement ? `Établissement enregistré : « ${etablissement} ». Les élèves de cette classe qui l’ont choisi peuvent apparaître dans le classement public.` : 'Établissement effacé : plus aucun élève de cette classe n’apparaît dans le classement public.');
  });
  // Bandeau « Ouvrir le classement » : indique l'établissement de la classe affichée (et, si le professeur le veut, de ses autres classes qui n'en ont pas)
  const ouvrirClassement = (etablissement, aussi, uai) => proteger(async () => {
    const ids = [classeId, ...(aussi ? autresSansEtab.map(c => c.id) : [])];
    await rest(`classes?id=in.(${ids.join(',')})`, { method: 'PATCH', corps: { etablissement, ...(uai ? { etablissement_uai: uai } : {}) } });
    setClasses(cs => cs.map(c => (ids.includes(c.id) ? { ...c, etablissement, ...(uai ? { etablissement_uai: uai } : {}) } : c)));
    setMsg(`Classement ouvert${ids.length > 1 ? ` pour ${ids.length} classes` : ''} : « ${etablissement} ». Chaque élève choisit maintenant son pseudo et coche, s’il le souhaite, « Apparaître dans le classement public » (onglet « Ma classe » de son espace).`);
  });
  const anPurge = prochainePurge();
  const conserver = (ids, oui) => proteger(async () => {
    if (!ids.length) return;
    await rest(`classes?id=in.(${ids.join(',')})`, { method: 'PATCH', corps: { conservee_purge: oui ? anPurge : null } });
    setClasses(cs => cs.map(c => (ids.includes(c.id) ? { ...c, conservee_purge: oui ? anPurge : null } : c)));
    setMsg(oui
      ? (ids.length > 1 ? `${ids.length} classes conservées : leurs élèves ne seront pas retirés de leur classe le 1er septembre ${anPurge}.` : `« ${classes.find(c => c.id === ids[0])?.nom} » est conservée : ses élèves ne seront pas retirés de la classe le 1er septembre ${anPurge}.`)
      : `« ${classes.find(c => c.id === ids[0])?.nom} » n’est plus conservée : ses élèves seront retirés de la classe le 1er septembre ${anPurge} (compte gardé jusqu’au 31 octobre).`);
  });
  const basculerDeuxAns = oui => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { deux_ans: oui } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, deux_ans: oui } : c)));
    setMsg(oui ? `« ${classe.nom} » est une classe sur deux ans.` : `« ${classe.nom} » n’est plus une classe sur deux ans.`);
  });
  const choisirSite = site => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { site } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, site } : c)));
    setMsg(site === 'energy' ? 'Classe réservée à Energy@School : ses élèves se connectent sur le site Energy@School.' : site === 'deux' ? 'Classe sur les deux sites : ses élèves se connectent, avec les mêmes identifiants, sur Energy@School et sur la Paillasse virtuelle.' : 'Classe de la Paillasse virtuelle.');
  });
  const choisirChapitres = liste => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { chapitres: liste } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, chapitres: liste } : c)));
    setMsg(liste.length ? `Votre chapitre en cours : ${chapitresDe(liste).map(c => c.label).join(' · ')}. Les élèves de la classe le voient dans « Je m’entraîne ».` : 'Aucun chapitre en cours pour vous.');
  });
  const ouvrir = o => { setPreset(null); setOnglet(o); };
  const mesClasses = classes.filter(c => !c.prof_id || !moiId || c.prof_id === moiId);        // les miennes (pas celles où je suis co-professeur)
  const autresSansEtab = mesClasses.filter(c => c.id !== classeId && !(c.etablissement || '').trim());
  const etabsConnus = fusionnerEtabs(mesClasses.map(c => c.etablissement), etabsServeur);   // mes établissements d'abord, puis ceux des collègues
  const etabSuggere = (mesClasses.find(c => (c.etablissement || '').trim())?.etablissement || '').trim();
  const uaiSuggere = uaiDuNom(mesClasses, etabSuggere);
  const supprimerClasse = () => {
    const saisie = window.prompt(`Supprimer la classe « ${classe.nom} », ses ${eleves.length} comptes et toutes leurs données ? Définitif.\nPour confirmer, tapez le préfixe : ${classe.prefixe}`);
    if (saisie !== classe.prefixe) return;
    proteger(async () => { await fonctionComptes('supprimer_classe', { classe_id: classeId }); setClasseId(''); await chargerClasses(); setMsg('Classe supprimée.'); });
  };
  const exporter = () => {
    const en = ['identifiant', 'exercice', 'compétence', 'titre', 'réussi', 'essais', 'corrections vues', 'temps (s)', 'séances', 'dernière activité'];
    const rows = [];
    eleves.forEach(e => parEleveTout.get(e.user_id).forEach(a => rows.push([e.identifiant, a.cle, etq[a.cle]?.comp || '', etq[a.cle]?.titre || '', a.reussi ? 'oui' : 'non', a.essais, a.vues, a.duree, a.seances, a.derniere])));
    eleves.forEach(e => tempsParSimulation(lignes.filter(l => l.user_id === e.user_id)).forEach(a => rows.push([e.identifiant, `simulation ${a.id}`, 'simulation', a.nom, '', '', '', a.total, '', `guidé ${a.guide} s ; exploration ${a.explore} s ; défi ${a.defi} s`])));
    telecharger(`suivi-${classe.prefixe}.csv`, [en, ...rows].map(r => r.map(csvCase).join(';')).join('\n'));
  };

  const sansCorrection = (id, oui) => { setErreur(''); Promise.resolve(COURS.sansCorrection(id, oui)).then(() => setVersionTP(v => v + 1)).catch(e => setErreur(e.message)); };

  const ouvrirDevoirs = (o, idTP) => { if (o === 'devoirs' && idTP) { setFicheTP({ id: idTP }); } else if (o === 'devoirs') { setFicheTP(null); } ouvrir(o); };

  // Refonte du 10 déc. 2026 : Questions en direct en 2e onglet ; « Projets » (cahiers de projet) rangé dans « Donner du travail » ;
  // « Mon compte » s'ouvre depuis le menu à côté du nom de la classe
  const ongletsListe = [
    { id: 'synthese', label: 'Accueil', icone: 'home' },
    { id: 'direct', label: 'Questions en direct', icone: 'direct', cls: 'sp-direct' },
    { id: 'devoirs', label: 'Donner du travail', icone: 'pin' },
    { id: 'eleves', label: `Élèves (${eleves.length})`, icone: 'users' },
    { id: 'stats', label: 'Résultats', icone: 'chartup' },
    { id: 'reglages', label: 'Réglages', icone: 'gear' },
  ];
  const actif = DETAILS.includes(onglet) ? 'stats' : onglet === 'reprendre' ? 'synthese' : onglet === 'projets' ? 'devoirs' : onglet === 'compte' ? 'reglages' : onglet;
  const groupeChoisi = groupes?.find(g => g.id === groupeStats);
  const elevesStats = groupeChoisi ? membresDe(groupeChoisi, eleves) : eleves;
  const lignesStats = groupeChoisi ? lignes.filter(l => new Set(groupeChoisi.membres).has(l.user_id)) : lignes;
  const ouvrirDirect = code => { setDirectCode(!!code); setFicheTP(null); ouvrir('direct'); };
  const dejaLanceServeur = !!(defisProf && defisProf.faits.includes('direct_lance'));
  const choisirOnglet = id => (setPreparee(null), ouvrir(id === 'stats' ? (DETAILS.includes(onglet) ? onglet : 'idees') : id));
  const clavier = e => {
    const k = ongletsListe.findIndex(o => o.id === actif), pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const sv = ongletsListe[(k + pas + ongletsListe.length) % ongletsListe.length];
    choisirOnglet(sv.id);
    document.getElementById(`sp-onglet-${sv.id}`)?.focus();
  };
  const carteMonCompte = (
      <section className="sp-carte" data-compte aria-label="Mon compte">
        <h3><Pic n="user"/> Mon compte</h3>
        <p className="sp-sous">Connecté·e : <b>{sess.profil.nom}</b></p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <MotDePasse />
          <button onClick={deconnexion} style={{ ...styleBouton(false, '#475569'), fontSize: 14 }}>Se déconnecter</button>
        </div>
        {sess.profil.admin && <div style={{ marginTop: 12 }}><ComptesProf occupe={occupe} proteger={proteger} setMsg={setMsg} /><ClassesAdmin occupe={occupe} proteger={proteger} setMsg={setMsg} onChange={() => chargerClasses()} /><SignalementsAdmin occupe={occupe} proteger={proteger} setMsg={setMsg} /></div>}
      </section>);
  const carteCompte = (
    <>
      {carteMonCompte}
      <GuideProf ouvertParDefaut={false} />
      <GuideEleveProf />
      <FichesProf naviguer={naviguer} /><TrajectoireProf />
      <JeuxProf naviguer={naviguer} />
    </>);

  return (
    <div className="sp">
      <style>{css}</style>
      <div className="sp-tete-page" aria-label="Classe">
        <select className="sp-select" aria-label="Classe" value={classeId} disabled={onglet === 'devoirs' && !!(ficheTP && ficheTP.id)} title={onglet === 'devoirs' && ficheTP && ficheTP.id ? 'Pour changer de classe, fermez d’abord le devoir (bouton « Retour »).' : undefined} onChange={e => { setClasseId(e.target.value); setOuvert(null); setMsg(''); }}>
          {!classes.length && <option value="">{classesLues ? 'Aucune classe' : 'Chargement…'}</option>}
          {classes.map(c => <option key={c.id} value={c.id}>{c.nom}{moiId && c.prof_id && c.prof_id !== moiId ? ' · partagée' : ''}</option>)}
        </select>
        {classe && <EquipeClasse key={classe.id} classe={classe} proprio={proprio} occupe={occupe} proteger={proteger} setMsg={setMsg} onQuitte={async garder => { if (!garder) setClasseId(''); await chargerClasses(); }} />}
        <details className="sp-menu" data-menu-classe>
          <summary aria-label="Mon compte et outils"><Pic n="user"/><span className="sp-menu-txt">Mon compte et outils</span> <span aria-hidden="true">▾</span></summary>
          <div className="sp-menu-liste">
            {!invite && <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setFormClasse(v => !v); }} disabled={occupe} data-nouvelle-classe><Pic n="plus"/>Nouvelle classe</button>}
            {!classe && <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setSeanceCode(true); }} data-seance-code-menu><Pic n="projector"/>Questions en direct avec un code (sans compte élève)</button>}
            <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setApercu(true); }} data-voir-eleve><Pic n="eye"/>Voir comme un élève</button>
            <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setEssais(v => !v); }} data-essais-menu><Pic n="eye"/>Essayer avec une classe fictive</button>
            {defisProf && <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setParcours(true); }} data-mon-parcours-menu><Pic n="book"/>Prise en main du site</button>}
            <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setFicheTP(null); ouvrir('compte'); }} data-mon-compte><Pic n="user"/>Mon compte</button>
          </div>
        </details>
      </div>

      {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 600, margin: '10px 2px' }}><Pic n="ko"/>{erreur}</div>}
      {msg && <div role="status" style={{ color: '#15803d', fontWeight: 600, margin: '10px 2px' }}><Pic n="ok"/>{msg}</div>}
      {comptes && <div style={{ margin: '10px 0' }}><Comptes classe={comptes.classe} comptes={comptes.liste} onFermer={() => setComptes(null)} premiere={comptes.premiere} onDistribue={comptes.premiere ? () => noterFichesDistribuees(comptes.id) : null} /></div>}
      {seanceCode && (
        <section data-seance-code style={{ margin: '12px 0 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
            <b style={{ fontSize: 17 }}>Questions en direct</b>
            <button type="button" onClick={() => setSeanceCode(false)} style={stylePetitBouton(false, KIT.txt)}>Fermer</button>
          </div>
          <QuestionsDirectProf classe={{ id: null, nom: 'Séance avec code' }} eleves={[]} />
        </section>)}
      {!seanceCode && classesLues && !classes.length && <div data-proposer-code style={{ ...styleBoite, margin: '12px 0 0', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', border: '2px solid #0b4f94' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 48, height: 48, borderRadius: 14, background: '#eaf2fb', color: '#0b4f94', display: 'grid', placeItems: 'center' }}><Pic n="qr" t={30}/></span>
        <span style={{ flex: '1 1 240px', fontSize: 15, lineHeight: 1.5 }}><b>Envie d’essayer tout de suite avec vos élèves ?</b> Lancez une séance de questions en direct avec un code : ils répondent sur leur téléphone, sans compte ni classe à créer.</span>
        <button type="button" data-seance-code onClick={() => setSeanceCode(true)} style={styleBouton(true, '#0b4f94')}>Séance avec code</button>
      </div>}
      {essais && classes.length > 0 && <EssaisProf naviguer={naviguer} onFermer={() => setEssais(false)} />}
      {defisProf && <div style={{ marginTop: 10 }}>{parcours && <MonParcours defis={defisProf} onFermer={() => setParcours(false)} naviguer={naviguer} />}</div>}


      {invite && !classes.length && classesLues && !occupe && <p data-bienvenue-invite style={{ fontSize: 16, color: KIT.txt, margin: '10px 0 0' }}><Pic n="hand"/> <b>Bienvenue !</b> Aucune classe n’est partagée avec vous pour l’instant. Dès que l’administrateur du site vous en partagera une, elle apparaîtra ici : vous pourrez suivre vos élèves et leur donner des devoirs.</p>}
      {!seanceCode && !invite && !classes.length && classesLues && !occupe && <p data-bienvenue style={{ fontSize: 16, color: KIT.txt, margin: '10px 0 0' }}><Pic n="hand"/> <b>Bienvenue !</b> Mettons en route votre première classe : donnez-lui un nom, c’est tout ce qu’il faut pour commencer.</p>}


      {!invite && <SeanceRecue />}
      {demandeEnergy && !invite && (
        <div data-demande-energy role="status" style={{ ...styleBoite, margin: '12px 0 0', border: '2px solid #ea580c', background: '#fff7ed', display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap', fontSize: 15, lineHeight: 1.5 }}>
          <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 40, borderRadius: 12, background: '#ea580c', color: '#fff', display: 'grid', placeItems: 'center' }}><Pic n="bolt" t={24}/></span>
          <span style={{ flex: '1 1 260px' }}>
            {demandeEnergy === 'cree'
              ? <><b>Votre classe Energy@School est créée.</b> Imprimez les identifiants ci-dessus, puis revenez sur votre espace : l’étape « Créer ma classe » est cochée et l’avancement de vos élèves s’y affichera.{' '}
                <a href="https://energy.paillasse-virtuelle.fr/?atelier=enseignant" style={{ color: '#c2410c', fontWeight: 800 }}>Retour à ma journée Energy@School ›</a></>
              : sess.profil.energy
                ? <><b>Classe pour Energy@School.</b> « Les deux sites » est déjà choisi : vos élèves auront les mêmes identifiants sur Energy@School et sur la Paillasse virtuelle. Donnez un nom à la classe, puis « Créer la classe et les comptes ».
                  {classes.length > 0 && <> Cette classe existe déjà ici ? Ouvrez plutôt l’onglet « Réglages » de la classe et choisissez « Les deux sites ».</>}</>
                : <><b>Votre accès Energy@School n’est pas encore ouvert</b> : sans lui, la classe ne peut être créée que pour la Paillasse. Nils Aronssohn l’ouvre en quelques minutes.{' '}
                  <a href={MAIL_ACCES_ENERGY} style={{ color: '#c2410c', fontWeight: 800 }}>Demander l’accès par mail</a></>}
          </span>
          <button type="button" onClick={() => { setDemandeEnergy(null); oublierDemandeEnergy(); }} style={stylePetitBouton(false, KIT.txt)} aria-label="Masquer ce message">Masquer</button>
        </div>)}
      {!invite && (formClasse || (demandeEnergy === 'demande' && sess.profil.energy && classesLues) || (!seanceCode && !classes.length && classesLues && !occupe)) && (
        <form onSubmit={creerClasse} style={{ ...styleBoite, margin: '14px 0 0', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Nom de la classe<br />
            <input value={nc.nom} onChange={e => setNc({ ...nc, nom: e.target.value, prefixe: prefixeSaisi ? nc.prefixe : prefixeDe(e.target.value) })} placeholder="TSTL 1" style={champ} aria-label="Nom de la classe" /></label>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Préfixe des identifiants<br />
            <input value={nc.prefixe} onChange={e => { setPrefixeSaisi(true); setNc({ ...nc, prefixe: e.target.value.toLowerCase() }); }} placeholder="tstl1" style={champ} aria-label="Préfixe" /></label>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Nombre d’élèves<br />
            <input type="number" min={1} max={40} value={nc.nombre} onChange={e => setNc({ ...nc, nombre: e.target.value })} style={{ ...champ, width: 80 }} aria-label="Nombre d’élèves" /></label>
          {energy && (
            <label style={{ fontSize: 13, fontWeight: 700 }}>Site des élèves<br />
              <select value={nc.site} onChange={e => setNc({ ...nc, site: e.target.value })} style={champ} aria-label="Site des élèves">
                <option value="paillasse">Paillasse virtuelle seulement</option>
                <option value="energy">Energy@School seulement</option>
                <option value="deux">Les deux sites</option>
              </select></label>)}
          {etabDispo && (
            <label style={{ fontSize: 13, fontWeight: 700 }}>Établissement <span style={{ fontWeight: 400, color: KIT.txt2 }}>(facultatif)</span><br />
              <ChampEtablissement id="etab-creation" valeur={nc.etab === undefined ? etabSuggere : nc.etab} uai={nc.etab === undefined ? uaiSuggere : ncUai} onChange={(v, u) => { setNc({ ...nc, etab: v }); setNcUai(u); }} connus={etabsConnus} miennes={mesClasses} /></label>)}
          {conservDispo && (
            <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', gap: 6, alignItems: 'center', minHeight: 36 }}>
              <input type="checkbox" data-deux-ans-creation checked={nc.deuxAns} onChange={e => setNc({ ...nc, deuxAns: e.target.checked })} style={{ width: 18, height: 18, accentColor: '#0b4f94' }} />
              Classe sur deux ans (BTS…)</label>)}
          <button type="submit" style={styleBouton(true, '#16a34a')} disabled={occupe || !nc.nom.trim() || !nc.prefixe.trim()}>Créer la classe et les comptes</button>
          <div style={{ fontSize: 12.5, color: KIT.txt2, flexBasis: '100%' }}>Les identifiants seront <b>{nc.prefixe || 'tstl1'}-01, {nc.prefixe || 'tstl1'}-02…</b> (préfixe : 2 à 12 lettres minuscules ou chiffres, sans espace ni accent).
            Aucun nom d’élève n’est saisi ici : gardez vous-même la correspondance identifiant ↔ élève.
            {etabDispo && <> <b>Établissement</b> : choisissez le vôtre dans la liste, ou tapez-le s’il n’y figure pas. Il sert au <b>classement public</b> : un élève n’y apparaît que s’il coche lui-même la case, sous un pseudo, avec cet établissement et le nom de la classe. Laissé vide, aucun élève de la classe n’y apparaît. Choisi dans l’annuaire, l’établissement figure aussi, avec sa commune seulement, sur la carte publique des établissements qui utilisent le site.</>}</div>
          <div data-avertir-doublon style={{ flexBasis: '100%', display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13.5, lineHeight: 1.5, color: '#7a4a00', background: '#fff8ea', border: '1px solid #f2d9a6', borderRadius: 10, padding: '8px 10px' }}>
            <Pic n="users"/><span><b>Un collègue a peut-être déjà créé cette classe ?</b> Demandez-lui plutôt de vous inviter (bouton « Inviter un collègue », à côté du nom de la classe) : les élèves n’auront qu’un identifiant pour tous leurs professeurs.</span></div>
        </form>)}
      {!seanceCode && !invite && !classes.length && classesLues && <><EssaisProf naviguer={naviguer} /><GuideProf /></>}


      {!classe && !classesLues && <p data-chargement-classes role="status" style={{ color: KIT.txt2, fontSize: 16, margin: '18px 2px' }}>Chargement de vos classes…</p>}
      {/* Pendant une séance avec code, rien d'autre sur la page */}
      {!classe && classesLues && !seanceCode && <>{carteMonCompte}<FichesProf naviguer={naviguer} /><TrajectoireProf /><JeuxProf naviguer={naviguer} /></>}

      {classe && (
        <>
          <div className="sp-onglets" role="tablist" aria-label="Suivi de la classe" onKeyDown={clavier}>
            {ongletsListe.map(o => (
              <button key={o.id} id={`sp-onglet-${o.id}`} type="button" role="tab" className={`sp-onglet${o.cls ? ` ${o.cls}` : ''}`} aria-selected={actif === o.id} aria-controls="sp-panneau"
                tabIndex={actif === o.id ? 0 : -1} onClick={() => choisirOnglet(o.id)}><Pic n={o.icone}/>{o.label}</button>))}
          </div>
          {onglet === 'direct' && (
            <div data-onglet-direct>
              <div className="sp-mode" role="group" aria-label="Avec qui faire la séance">
                <button type="button" aria-pressed={!directCode} data-direct-mode="classe" onClick={() => setDirectCode(false)}>Élèves de « {classe.nom} » (avec compte)</button>
                <button type="button" aria-pressed={directCode} data-direct-mode="code" onClick={() => setDirectCode(true)}>Avec un code (sans compte)</button>
              </div>
              {directCode
                ? <QuestionsDirectProf key="code" classe={{ id: null, nom: 'Séance avec code', chapitres: classe.chapitres || [] }} eleves={[]} />
                : <QuestionsDirectProf key={classe.id} classe={classe} eleves={eleves} classes={classes} chapitre={directInit || undefined} dejaLanceServeur={dejaLanceServeur} ouvrirId={preparee} />}
            </div>)}
          {onglet === 'reprendre' && <p style={{ margin: '0 2px 12px' }}><button onClick={() => ouvrir('synthese')} style={{ background: 'none', border: 0, padding: 0, color: '#0b4f94', fontWeight: 800, fontSize: 15, cursor: 'pointer', textDecoration: 'underline' }}>← Retour à la vue d’ensemble</button></p>}
          {actif === 'stats' && onglet !== 'idees' && <p data-resultats-aide style={{ margin: '0 2px 10px', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Les résultats de toute la classe, exercice par exercice. Pour suivre un élève en particulier : onglet <button type="button" className="sp-lien" onClick={() => ouvrir('eleves')}>Élèves</button>.</p>}
          {actif === 'stats' && (
            <div style={{ display: 'flex', gap: 6, margin: '0 0 12px', flexWrap: 'wrap', alignItems: 'center', fontSize: 13.5, color: KIT.txt2 }}>
              Afficher :
              <button data-voir-idees onClick={() => ouvrir('idees')} style={stylePetitBouton(onglet === 'idees', '#475569')}>Idées des élèves</button>
              <button onClick={() => ouvrir('exos')} style={stylePetitBouton(onglet === 'exos', '#475569')}>Exercices par chapitre</button>
              <button onClick={() => ouvrir('defis')} style={stylePetitBouton(onglet === 'defis', '#475569')}>Défis des simulations</button>
              <button onClick={() => ouvrir('sims')} style={stylePetitBouton(onglet === 'sims', '#475569')}>Temps sur les simulations</button>
              <button data-voir-aide onClick={() => ouvrir('aide')} style={stylePetitBouton(onglet === 'aide', '#475569')}>Pas à pas</button>
            </div>)}
          {onglet === 'idees' && <Suspense fallback={null}><IdeesProf key={classe.id} classeId={classe.id} onPrepare={s => { setPreparee(s.id); ouvrirDirect(false); }}/></Suspense>}
          {actif === 'stats' && onglet !== 'idees' && groupes?.length > 0 && <div style={{ margin: '0 0 12px' }}><ChoixGroupe groupes={groupes} eleves={eleves} valeur={groupeChoisi?.id} onChoisir={g => setGroupeStats(g?.id || '')} tous="Toute la classe" libelle="Élèves :"/></div>}

          {onglet === 'synthese' && conservDispo && periodeRappelPurge() && classes.some(c => !estGardee(c, anPurge)) && (
            <RappelPurge classes={classes} an={anPurge} onReglages={() => { ouvrir('reglages'); setTimeout(() => document.getElementById('sp-conserver')?.scrollIntoView({ block: 'start' }), 50); }} />)}
          {onglet === 'synthese' && <EncartEngagement key={`eng-${classe.id}`} classe={classe} occupe={occupe} onOuvrir={() => basculerClassement(true)} />}
          {onglet === 'synthese' && <DemarrageClasse key={`dem-${classe.id}`} classe={classe} eleves={eleves} directFait={dejaLanceServeur} onDirect={() => ouvrirDirect(false)} onEleves={() => ouvrir('eleves')} />}
          {onglet === 'synthese' && etabDispo && !bandeauMasque && !(classe.etablissement || '').trim() && (
            <OuvrirClassement key={classe.id} classe={classe} suggestion={etabSuggere} autres={autresSansEtab} occupe={occupe} onOuvrir={ouvrirClassement} connus={etabsConnus} miennes={mesClasses} onPlusTard={() => setBandeauMasque(true)} />)}

          <div id="sp-panneau" role="tabpanel" aria-labelledby={`sp-onglet-${actif}`}>
          {onglet === 'synthese' && <CarteCristal key={`cri-${classe.id}`} classeId={classe.id} prof />}
          {onglet === 'synthese' && <SyntheseProf classe={classe} eleves={eleves} lignes={lignes} allerA={ouvrirDevoirs} onApercu={() => setApercu(true)} tp={tpDevoirs} sansCorrection={sansCorrection}
            carteDirect={<CarteDirectAccueil classe={classe} onPreparer={() => ouvrirDirect(false)} onCode={() => ouvrirDirect(true)} />} />}
          {onglet === 'devoirs' && (ficheTP
            ? <Suspense fallback={<div style={{ color: KIT.txt2 }}>Chargement…</div>}><FicheDevoirTP key={`${classe.id}:${ficheTP.id || 'nouveau'}`} classe={classe} idInitial={ficheTP.id} docInitial={ficheTP.doc} retour={() => { setFicheTP(null); setVersionTP(v => v + 1); }} /></Suspense>
            : <>
              <DevoirsProf key={`${classe.id}|${(classe.chapitres || []).join()}|${preset ? JSON.stringify(preset) : ''}`} classe={classe} eleves={eleves} lignes={lignes} preset={preset} tp={tpDevoirs} ouvrirTP={id => setFicheTP({ id })} supprimerTP={d => { if (window.confirm(`Supprimer le devoir « ${d.titre} » ?${d.publie_le ? ' Il est publié : les élèves ne le verront plus.' : ''} Les copies des élèves restent dans leurs comptes.`)) proteger(async () => { await COURS.supprimer(d.id); setVersionTP(v => v + 1); setMsg('Devoir supprimé.'); }); }} filtre={filtreDev} sansCorrection={sansCorrection}
                barre={fermer => <div role="group" aria-label="Type de devoir" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {[['tous', 'Tous'], ['sim', 'Simulations'], ['tp', 'TP à rendre']].map(([v, n]) => (
                  <button key={v} type="button" aria-pressed={filtreDev === v} data-filtre-devoirs={v} onClick={() => { setFiltreDev(v); fermer(); }} className="sp-filtre">{n}</button>))}
                <span className="sp-sep" aria-hidden="true" />
                <button type="button" onClick={() => { fermer(); ouvrir('projets'); }} data-cahiers-projet className="sp-filtre"><Pic n="book"/>Cahiers de projet</button>
                </div>} />
            </>)}
          {onglet === 'projets' && <p style={{ margin: '0 2px 12px' }}><button type="button" className="sp-lien" data-retour-devoirs onClick={() => ouvrir('devoirs')}>← Tous les devoirs</button></p>}
          {onglet === 'projets' && <Suspense fallback={<div style={{ color: KIT.txt2 }}>Chargement…</div>}><ProjetsProf key={classe.id} classe={classe} eleves={eleves} naviguer={naviguer} /></Suspense>}
          {onglet === 'reprendre' && <AReprendreProf eleves={eleves} lignes={lignes} naviguer={naviguer} onDevoir={p => { setPreset(p); setOnglet('devoirs'); }} />}
          {onglet === 'eleves' && proprio && <ElevesRejoignent key={`rej-${classe.id}`} classe={classe} onChange={() => chargerClasse(classeId)} />}
          {onglet === 'eleves' && <ElevesProf onApercu={setApercu} classe={classe} eleves={eleves} lignes={lignes} aVerifier={aVerifier} exos={exos} defis={defis} etq={etq} proprio={proprio} onReinitialiser={reinitialiser} onSupprimer={supprimerEleve} onRetirer={retirerEleve} />}

          {onglet === 'reglages' && (
            <div data-reglages>
              {(() => {
                const nbChap = (classe.chapitres || []).length, etab = (classe.etablissement || '').trim();
                const site = classe.site === 'energy' ? 'Energy@School' : classe.site === 'deux' ? 'Les deux sites' : 'Paillasse virtuelle';
                const aller = id => () => { const el = document.getElementById(id); if (el && el.tagName === 'DETAILS') el.open = true; el?.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
                const past = (id, icone, titre, valeur, etat) => <button key={id} type="button" className={`sp-past${etat ? ` ${etat}` : ''}`} onClick={aller(id)}><Pic n={icone}/><span><small>{titre}</small><b>{valeur}</b></span></button>;
                return (
                  <div className="sp-resume" data-reglages-resume role="group" aria-label="État des réglages de la classe">
                    {past('sp-eleves', 'users', 'Comptes élèves', `${eleves.length} élève${eleves.length > 1 ? 's' : ''}`)}
                    {chapDispo && past('sp-chapitres', 'book', 'Chapitre en cours', nbChap ? `${nbChap} choisi${nbChap > 1 ? 's' : ''}` : 'Aucun : liste complète', nbChap ? 'ok' : '')}
                    {classDispo && past('sp-classement', 'trophy', 'Classement de la classe', classe.classement_classe ? 'Ouvert' : 'Fermé', classe.classement_classe ? 'ok' : '')}
                    {etabDispo && past('sp-etab', 'medal', 'Classement entre lycées', etab ? `Ouvert · ${etab}` : 'Fermé : établissement à indiquer', etab ? 'ok' : 'att')}
                    {siteDispo && (energy || (classe.site && classe.site !== 'paillasse')) && past('sp-site', 'globe', 'Site des élèves', site)}
                    {past('sp-partage', 'link', 'Partage', 'Collègues de la classe')}
                    {conservDispo && past('sp-conserver', 'calendar', `Rentrée ${anPurge}`, estGardee(classe, anPurge) ? 'Classe conservée' : `Comptes supprimés le 1er sept.`, estGardee(classe, anPurge) ? 'ok' : '')}
                  </div>);
              })()}

              <section className="sp-carte" id="sp-eleves">
                <div className="sp-tete"><span className="sp-puce"><Pic n="users"/></span><div>
                  <h3>Élèves et comptes</h3>
                  <p className="sp-sous">{invite ? 'Téléchargez les résultats de la classe. Pour ajouter un élève, demandez à l’administrateur du site.' : 'Ajoutez des comptes si un élève arrive en cours d’année, ou téléchargez les résultats de la classe.'}</p>
                </div></div>
                {proprio && (
                  <form key={`${classe.id}|${classe.nom}`} data-renommer-classe onSubmit={renommerClasse} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid #e3eaf3' }}>
                    <label style={{ fontSize: 14, color: KIT.txt2 }}>Nom de la classe :{' '}
                      <input name="nom" defaultValue={classe.nom} maxLength={40} required aria-label="Nom de la classe" style={{ ...champ, width: 200, maxWidth: '100%' }} /></label>
                    <button type="submit" style={styleBouton(false, '#0b4f94')} disabled={occupe}>Renommer</button>
                    <span className="sp-sous" style={{ flex: '1 1 100%', margin: 0, fontSize: 13 }}>Les identifiants et les mots de passe des élèves ne changent pas.</span>
                  </form>)}
                <div className="sp-actions">
                  {!invite && <label style={{ fontSize: 14, color: KIT.txt2 }}>Nombre de nouveaux élèves :{' '}
                    <input type="number" min={1} max={40} value={ajout} onChange={e => setAjout(e.target.value)} style={{ ...champ, width: 64 }} aria-label="Nombre d’élèves à ajouter" /></label>}
                  {!invite && <button onClick={ajouter} style={styleBouton(true, '#16a34a')} disabled={occupe || !(Number(ajout) >= 1)}><Pic n="plus"/>Créer {Number(ajout) >= 1 ? Number(ajout) : ''} compte{Number(ajout) > 1 ? 's' : ''} élève</button>}
                  <button onClick={exporter} style={styleBouton(false, '#475569')}><Pic n="download"/>Télécharger les résultats (CSV)</button>
                </div>
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #e3eaf3' }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="book"/>Guide de prise en main à donner aux élèves</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><BoutonsGuideEleve /></div>
                </div>
              </section>

              <section className="sp-carte">
                <div className="sp-tete"><span className="sp-puce"><Pic n="eye"/></span><div>
                  <h3>Ce que voient les élèves de « {classe.nom} »</h3>
                  <p className="sp-sous">Ces réglages sont modifiables à tout moment, sans effet sur les résultats.</p>
                </div></div>

                <details className="sp-bloc sp-repli" id="sp-chapitres" data-chapitres-repli>
                  <summary><h4><Pic n="book"/>Chapitre en cours <small>{(classe.chapitres || []).length ? `${classe.chapitres.length} choisi${classe.chapitres.length > 1 ? 's' : ''}` : 'aucun : liste complète'}</small></h4></summary>
                  <ChapitreClasse classe={classe} dispo={chapDispo} occupe={occupe} onChoix={choisirChapitres} />
                  {(() => { const autres = chapitresDe((classe.chapitresEquipe || []).filter(k => !(classe.chapitres || []).includes(k))); return autres.length > 0 && (
                    <p className="sp-sous" data-chapitres-equipe style={{ marginTop: 8 }}>Chaque professeur de la classe choisit le sien. Les élèves voient aussi ceux de vos collègues : {autres.map(c => c.label).join(' · ')}.</p>); })()}
                </details>

                {classDispo && <div className="sp-bloc" id="sp-classement">
                  <h4><Pic n="trophy"/>Classement de la classe</h4>
                    <label className="sp-opt">
                      <input type="checkbox" checked={!!classe.classement_classe} disabled={occupe} onChange={e => basculerClassement(e.target.checked)} />
                      <span><b>{classe.classement_classe ? 'Classement de la classe ouvert' : 'Classement de la classe fermé'}</b><small>Ouvert par défaut, sans rien à régler. Seuls les élèves de « {classe.nom} » (et vous) le voient, et seulement ceux qui ont choisi de montrer leur pseudo dans la classe. Décochez pour le fermer.</small></span>
                    </label>
                </div>}

                <div className="sp-bloc" id="sp-etab">
                  <h4><Pic n="medal"/>Classement entre tous les lycées</h4>
                  <EtablissementClasse miennes={mesClasses} key={`${classe.id}|${classe.etablissement || ''}`} classe={classe} dispo={etabDispo} occupe={occupe} onEnregistrer={enregistrerEtab} connus={etabsConnus} />
                </div>
              </section>

              {siteDispo && (energy || (classe.site && classe.site !== 'paillasse')) && (
              <section className="sp-carte" id="sp-site">
                <div className="sp-tete"><span className="sp-puce"><Pic n="globe"/></span><div>
                  <h3>Site des élèves</h3>
                  <p className="sp-sous">Sur quel(s) site(s) les élèves de « {classe.nom} » se connectent. Les comptes sont les mêmes sur les deux sites.</p>
                </div></div>
                <label className="sp-opt"><input type="radio" name="site-classe" checked={classe.site === 'paillasse' || !classe.site} disabled={occupe} onChange={() => choisirSite('paillasse')} style={{ accentColor: '#0b4f94' }} /><span><b>Paillasse virtuelle seulement</b></span></label>
                <label className={`sp-opt${energy ? '' : ' desactive'}`}><input type="radio" name="site-classe" checked={classe.site === 'energy'} disabled={occupe || !energy} onChange={() => choisirSite('energy')} style={{ accentColor: '#ea580c' }} /><span><b>Energy@School seulement</b></span></label>
                <label className={`sp-opt${energy ? '' : ' desactive'}`}><input type="radio" name="site-classe" checked={classe.site === 'deux'} disabled={occupe || !energy} onChange={() => choisirSite('deux')} style={{ accentColor: '#7c3aed' }} /><span><b>Les deux sites</b></span></label>
                {!energy && <p className="sp-sous" style={{ margin: '4px 0 0' }}>Votre compte n’est plus autorisé à utiliser Energy@School : vous pouvez seulement revenir à la Paillasse. Demandez l’accès à l’administrateur du site.</p>}
                <p className="sp-sous" style={{ margin: '8px 0 0', fontSize: 13 }}>Le suivi de l’avancement Energy@School se consulte sur le site Energy@School (avec votre compte professeur).</p>
              </section>
              )}

              <section className="sp-carte" id="sp-partage">
                <div className="sp-tete"><span className="sp-puce"><Pic n="link"/></span><div>
                  <h3>Partager la classe avec un collègue</h3>
                  <p className="sp-sous">Toute l’équipe sur la même classe : chaque professeur invite ses collègues (un mail part s’ils n’ont pas encore de compte).</p>
                </div></div>
                <PartageClasse classe={classe} proprio={proprio} occupe={occupe} proteger={proteger} setMsg={setMsg} onQuitte={async garder => { if (!garder) setClasseId(''); await chargerClasses(); }} />
              </section>

              {conservDispo && (
                <ConserverClasse classe={classe} classes={classes} an={anPurge} occupe={occupe} onConserver={conserver} onDeuxAns={basculerDeuxAns} naviguer={naviguer} />)}

              {proprio && (
                <section className="sp-carte sp-danger">
                  <div className="sp-tete"><span className="sp-puce"><Pic n="trash"/></span><div>
                    <h3>Supprimer la classe</h3>
                    <p className="sp-sous">Efface la classe, ses comptes élèves et toutes leurs données. Définitif.</p>
                  </div></div>
                  <button onClick={supprimerClasse} style={styleBouton(false, '#b91c1c')} disabled={occupe}><Pic n="trash"/>Supprimer « {classe.nom} »</button>
                </section>)}
            </div>)}

          {onglet === 'compte' && carteCompte}

          {onglet === 'sims' && <StatsSimsProf key={`${classe.id}|${groupeStats}`} eleves={elevesStats} lignes={lignesStats} />}
          {onglet === 'aide' && <PasAPasProf key={`${classe.id}|${groupeStats}`} eleves={elevesStats} lignes={lignesStats} chapitresEnCours={classe.chapitres || []} />}
          {onglet === 'defis' && <StatsDefisProf key={`${classe.id}|${groupeStats}`} eleves={elevesStats} parEleveDefis={parEleveDefis} defis={defis} />}

          {onglet === 'exos' && <StatsExosProf key={`${classe.id}|${groupeStats}`} eleves={elevesStats} parEleve={parEleve} exos={exos} chapitresEnCours={classe.chapitres || []} naviguer={naviguer} onDevoir={p => { setPreset(p); setOnglet('devoirs'); }} />}
          </div>
        </>)}
    </div>
  );
}
