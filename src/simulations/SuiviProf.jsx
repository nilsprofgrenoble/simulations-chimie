import { useState, useEffect, useMemo, useCallback, Fragment, lazy, Suspense } from "react";
import { JeuxProf } from "./JeuxEscape";

import { cardStyle, KIT, styleBouton, stylePetitBouton, styleBoite } from "../commun";
import { useSession, estProf, deconnexion, rest, toutLire, fonctionComptes } from "../serveur";
import { agreger, etiquettes, formatDuree, formatDate, TableauTempsSimulations, MotDePasse } from "./Compte";
import { ACCENT, ACCENT_CLAIR } from "../theme";
import { estSimulation, estDefi, etiquettesDefis, tempsParSimulation, MODES } from "../suivi";
import { tousLesExercices } from "./Entrainement";
import { DevoirsProf } from "./DevoirsProf";
import { QuestionsDirectProf } from "./QuestionsDirectProf";
import { CarteDefis, MonParcours, RubanPalier } from "./DefisProf";
import { useDefisProf, noterEvenement } from "../defisProfServeur";
import { AReprendreProf } from "./AReprendreProf";
import { chapitresDe } from "../chapitres";
import { SyntheseProf } from "./SyntheseProf";
import { ChapitreClasse } from "./ChapitreClasse";
import { PartageClasse } from "./PartageClasse";
import { EtablissementClasse } from "./EtablissementClasse";
import { OuvrirClassement } from "./OuvrirClassement";
import { synchroniserClesValides } from "../syncCles";
import { ComptesProf, ClassesAdmin, SignalementsAdmin } from "./ComptesProf";
import { ApercuEleve } from "./ApercuEleve";
import { GuideProf, GuideEleveProf, BoutonsGuideEleve } from "./GuideProf";
import { Pic } from "../Pictos";
import { ElevesProf } from "./ElevesProf";
import { COURS } from "../grapheurClasse";

// La fiche d'un devoir de TP (documents, élèves, travaux, groupes) vient de l'ancienne page « Ma classe » : elle est chargée à la demande
const FicheDevoirTP = lazy(() => import("./MaClasse").then(m => ({ default: m.FicheDevoir })));

const ROSE = ACCENT;   // une seule couleur d'action sur tout le site (voir ../theme.js)
const DETAILS = ['exos', 'defis', 'sims'];
// « TSTL 1 » → « tstl1 » (2 à 12 lettres minuscules ou chiffres, sans accent ni espace)
const prefixeDe = nom => nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
const th = { padding: '5px 8px', textAlign: 'left', color: KIT.txt2, fontWeight: 700, whiteSpace: 'nowrap' };
const td = { padding: '5px 8px', verticalAlign: 'top' };
const champ = { padding: '7px 9px', fontSize: 14, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box' };
const mediane = t => { if (!t.length) return 0; const s = [...t].sort((a, b) => a - b), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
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
    <div>Identifiant : <b>${echapperHtml(c.identifiant)}</b></div><div>Mot de passe : <b>${echapperHtml(c.mot_de_passe)}</b></div>
    <div class="s">Scanne le QR code (l’identifiant est déjà rempli) ou va sur ${echapperHtml(base)}<br>puis « Se connecter ». À garder pour toi, ne le donne à personne.</div></div></div>`).join('');
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Identifiants ${echapperHtml(classe)}</title>
    <style>body{font-family:Arial,sans-serif;margin:12mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
    .f{border:1px dashed #555;padding:5mm;font-size:12pt;line-height:1.6;break-inside:avoid;display:flex;gap:4mm;align-items:center}.q{width:26mm;flex:none}.q svg{width:100%;height:auto;display:block}.c{flex:1}
    .t{font-weight:bold;font-size:10.5pt;margin-bottom:2mm;color:#333}.s{font-size:8.5pt;color:#444;margin-top:2mm;line-height:1.4}
    b{font-family:monospace;font-size:13pt}</style><div class="g">${fiches}</div>`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}

function Comptes({ classe, comptes, onFermer }) {
  const avecMdp = comptes.filter(c => c.mot_de_passe), echecs = comptes.filter(c => c.erreur);
  const copier = () => navigator.clipboard?.writeText(avecMdp.map(c => `${c.identifiant}\t${c.mot_de_passe}`).join('\n'));
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(12,26,46,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
    <div role="dialog" aria-modal="true" aria-label="Mots de passe des élèves" style={{ ...styleBoite, border: '2px solid #f59e0b', background: '#fffbeb', maxWidth: 560, width: '100%', maxHeight: '88vh', overflowY: 'auto', margin: 0 }}>
      <div style={{ fontWeight: 800, color: '#92400e', marginBottom: 6 }}><Pic n="warn"/>Mots de passe affichés une seule fois : imprimez ou copiez-les maintenant.</div>
      <table style={{ borderCollapse: 'collapse', fontSize: 14, marginBottom: 8 }}><tbody>
        {comptes.map(c => <tr key={c.identifiant}><td style={td}><b>{c.identifiant}</b></td>
          <td style={{ ...td, fontFamily: 'monospace' }}>{c.mot_de_passe || <span style={{ color: '#b91c1c' }}><Pic n="ko"/>{c.erreur}</span>}</td></tr>)}
      </tbody></table>
      {!!echecs.length && <div style={{ color: '#b91c1c', fontSize: 13, marginBottom: 6 }}>Certains comptes n’ont pas pu être créés : relancez l’ajout d’élèves pour compléter.</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => imprimerFiches(classe, comptes)} style={styleBouton(true, '#16a34a')}>🖨️ Imprimer les fiches</button>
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
}

const css = `
  .sp { max-width: 1100px; margin: 0 auto; text-align: left; }
  /* En-tête : le nom de la classe en titre, un menu discret pour le reste */
  .sp-tete-page { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin: 4px 0 6px; }
  .sp-select { appearance: none; -webkit-appearance: none; border: 1px solid #d5dfeb; border-radius: 999px; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%230c1a2e' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 14px center; padding: 8px 36px 8px 16px; font: 800 18px Outfit, Inter, system-ui, sans-serif; color: #0c1a2e; max-width: 100%; cursor: pointer; }
  .sp-select:hover { border-color: #0b4f94; }
  .sp-menu { position: relative; margin-left: auto; height: 38px; }
  .sp-menu > summary { list-style: none; cursor: pointer; border: 1px solid #d5dfeb; background: #fff; border-radius: 999px; height: 38px; box-sizing: border-box; padding: 0 16px; font: 700 14px Inter, system-ui, sans-serif; color: #0c1a2e; display: inline-flex; align-items: center; gap: 6px; }
  .sp-menu > summary::-webkit-details-marker { display: none; }
  .sp-menu > summary:hover { border-color: #0b4f94; }
  .sp-menu[open] > summary { border-color: #0b4f94; }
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
  @media (max-width: 480px) { .sp-onglets { gap: 2px 18px; } .sp-onglet { font-size: 14.5px; } .sp-menu { margin-left: 0; } }
`;



// Lien vers Trajectoire (appli locale de correction par compétences) depuis l'espace enseignant
function TrajectoireProf() {
  return (
    <div data-trajectoire-prof style={{ ...styleBoite, margin: '10px 0', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <span style={{ fontWeight: 800 }}>📝 Trajectoire</span>
      <span style={{ fontSize: 13.5, color: '#475569', flex: '1 1 260px' }}>Corriger vos copies par compétences et générer des fiches de remédiation liées aux exercices du site.</span>
      <a href={`${import.meta.env.BASE_URL}trajectoire.html`} style={{ ...styleBouton(true, '#be185d'), textDecoration: 'none', display: 'inline-block' }}>Ouvrir Trajectoire</a>
    </div>);
}

// Accès des enseignants à toutes les fiches de révision (page « Mes fiches », espace enseignant)
function FichesProf({ naviguer }) {
  return (
    <div data-fiches-prof style={{ ...styleBoite, margin: '10px 0', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <span style={{ fontWeight: 800 }}>📇 Fiches de révision</span>
      <span style={{ fontSize: 13.5, color: '#475569', flex: '1 1 260px' }}>Consulter et imprimer les fiches de toutes les simulations.</span>
      <button onClick={() => naviguer(103)} style={styleBouton(true, '#be185d')}>Ouvrir les fiches</button>
    </div>);
}

export function SimulationSuiviProf({ naviguer }) {
  const sess = useSession();
  const prof = estProf(sess);
  const [classes, setClasses] = useState([]), [classeId, setClasseId] = useState('');
  const [eleves, setEleves] = useState([]), [lignes, setLignes] = useState([]);
  // « Donner en devoir » (bouton en haut d'une simulation) dépose un devoir à pré-remplir : on ouvre directement l'onglet Devoirs
  const [presetInit] = useState(() => { try { const v = window.sessionStorage.getItem('devoir-preset'); window.sessionStorage.removeItem('devoir-preset'); return v ? JSON.parse(v) : null; } catch { return null; } });
  // Bouton « Questions en direct » d'une page de chapitre : on arrive directement sur l'onglet, banque du chapitre ouverte
  const [directInit] = useState(() => { try { const v = window.sessionStorage.getItem('direct-preset'); window.sessionStorage.removeItem('direct-preset'); return v || null; } catch { return null; } });
  // retour depuis « Essayer comme un élève » : on rouvre la classe et le devoir en préparation
  const [retourInit] = useState(() => { try { const v = window.sessionStorage.getItem('retour-devoir'); window.sessionStorage.removeItem('retour-devoir'); return v ? JSON.parse(v) : null; } catch { return null; } });
  const [onglet, setOnglet] = useState(presetInit || retourInit ? 'devoirs' : directInit ? 'direct' : 'synthese'), [ouvert, setOuvert] = useState(null);
  const [tpDevoirs, setTpDevoirs] = useState([]), [ficheTP, setFicheTP] = useState(retourInit && retourInit.devoir ? { id: retourInit.devoir } : null), [filtreDev, setFiltreDev] = useState('tous'), [versionTP, setVersionTP] = useState(0);   // devoirs de TP de la classe ; ficheTP : { id } ouverte (id null : nouveau)
  const [msg, setMsg] = useState(''), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false), [bandeauMasque, setBandeauMasque] = useState(false);
  const [comptes, setComptes] = useState(null), [formClasse, setFormClasse] = useState(false);
  const [siteDispo, setSiteDispo] = useState(false), [etabDispo, setEtabDispo] = useState(false), [vieDispo, setVieDispo] = useState(true), [classDispo, setClassDispo] = useState(false), [chapDispo, setChapDispo] = useState(true), [apercu, setApercu] = useState(false), [preset, setPreset] = useState(presetInit);
  const [nc, setNc] = useState({ nom: '', prefixe: '', nombre: 30, site: 'paillasse' }), [prefixeSaisi, setPrefixeSaisi] = useState(false), [ajout, setAjout] = useState(5), [exosTous, setExosTous] = useState(false);
  useEffect(() => {
    let vivant = true;
    if (!prof || !classeId) return undefined;
    Promise.resolve(COURS.devoirs(classeId)).then(d => { if (vivant) setTpDevoirs(Array.isArray(d) ? d : []); }).catch(() => { if (vivant) setTpDevoirs([]); });   // serveur sans les devoirs de TP : on n'affiche rien
    return () => { vivant = false; };
  }, [prof, classeId, versionTP]);
  const etq = useMemo(() => etiquettes(), []), exos = useMemo(() => tousLesExercices(), []), defis = useMemo(() => etiquettesDefis(), []);

  const chargerClasses = useCallback(async (choisir) => {
    let c;
    try { c = await rest('classes?select=id,nom,prefixe,prof_id,vie_classe,chapitres&order=cree_le'); setVieDispo(true); setChapDispo(true); }
    catch {
      setChapDispo(false);                                                                          // supabase/07-chapitre-et-ciblage.sql pas encore appliqué
      try { c = await rest('classes?select=id,nom,prefixe,prof_id,vie_classe&order=cree_le'); setVieDispo(true); }
      catch { c = await rest('classes?select=id,nom,prefixe,prof_id&order=cree_le'); setVieDispo(false); }   // supabase/05-vie-de-classe.sql pas encore appliqué
    }
    // « site » de la classe (supabase/11-energy-at-school.sql) : lecture facultative, sans ce script on garde « paillasse »
    try { const sites = await rest('classes?select=id,site'); c = c.map(x => ({ ...x, site: sites.find(t => t.id === x.id)?.site || 'paillasse' })); setSiteDispo(true); } catch { setSiteDispo(false); }
    // « établissement » de la classe (supabase/13-classement.sql) : lecture facultative
    try { const et = await rest('classes?select=id,etablissement'); c = c.map(x => ({ ...x, etablissement: et.find(t => t.id === x.id)?.etablissement || '' })); setEtabDispo(true); } catch { setEtabDispo(false); }
    // « classement_classe » (supabase/48-classement-de-classe.sql) : ouvert par défaut ; lecture facultative
    try { const cc = await rest('classes?select=id,classement_classe'); c = c.map(x => ({ ...x, classement_classe: cc.find(t => t.id === x.id)?.classement_classe !== false })); setClassDispo(true); } catch { setClassDispo(false); }
    setClasses(c);
    setClasseId(cur => choisir || (!cur && retourInit && c.some(x => x.id === retourInit.classe) ? retourInit.classe : c.some(x => x.id === cur) ? cur : c[0]?.id || ''));
  }, [retourInit]);
  const chargerClasse = useCallback(async id => {
    if (!id) { setEleves([]); setLignes([]); return; }
    const el = await rest(`eleves?select=user_id,identifiant&classe_id=eq.${id}&order=identifiant`);
    setEleves(el);
    setLignes(el.length ? await toutLire(`activites?select=user_id,cle,reussi,essais,corrections_vues,duree_s,maj&user_id=in.(${el.map(e => e.user_id).join(',')})`) : []);
  }, []);
  const proteger = useCallback(async f => { setErreur(''); setOccupe(true); try { await f(); } catch (e) { setErreur(e.message); } setOccupe(false); }, []);

  useEffect(() => { if (prof) proteger(() => chargerClasses()); }, [prof, proteger, chargerClasses]);
  useEffect(() => { if (prof) proteger(() => chargerClasse(classeId)); }, [prof, classeId, proteger, chargerClasse]);
  // met à jour la liste des exercices valides du classement public (supabase/14-classement-durci.sql) : sans bruit, une fois par visite
  useEffect(() => { if (prof) synchroniserClesValides([...exos.map(e => e.cle), ...defis.map(d => d.cle)]); }, [prof, exos, defis]);

  // Défis et paliers de l'enseignant (supabase/50) : silencieux si le serveur ne sait pas répondre
  const [parcours, setParcours] = useState(false);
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
  const parEleve = new Map(eleves.map(e => [e.user_id, agreger(lignes.filter(l => l.user_id === e.user_id && !estSimulation(l.cle) && !estDefi(l.cle)))]));
  const parEleveTout = new Map(eleves.map(e => [e.user_id, agreger(lignes.filter(l => l.user_id === e.user_id && !estSimulation(l.cle)))]));
  const parEleveDefis = new Map(eleves.map(e => [e.user_id, agreger(lignes.filter(l => l.user_id === e.user_id && estDefi(l.cle)))]));

  const creerClasse = e => {
    e.preventDefault();
    proteger(async () => {
      const r = await fonctionComptes('creer_classe', { nom: nc.nom, prefixe: nc.prefixe, nombre: Number(nc.nombre), ...(energy ? { site: nc.site } : {}) });
      await chargerClasses(r.classe.id); setComptes({ classe: r.classe.nom, liste: r.comptes }); setFormClasse(false); setNc({ nom: '', prefixe: '', nombre: 30, site: 'paillasse' }); setPrefixeSaisi(false);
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
  const basculerVie = actif => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { vie_classe: actif } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, vie_classe: actif } : c)));
    setMsg(actif ? 'Vie de classe activée : les élèves voient l’objectif collectif et les prouesses.' : 'Vie de classe désactivée.');
  });
  const basculerClassement = actif => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { classement_classe: actif } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, classement_classe: actif } : c)));
    setMsg(actif ? 'Classement de la classe ouvert : seuls les élèves de la classe le voient.' : 'Classement de la classe fermé.');
  });
  const enregistrerEtab = etablissement => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { etablissement: etablissement || null } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, etablissement } : c)));
    setMsg(etablissement ? `Établissement enregistré : « ${etablissement} ». Les élèves de cette classe qui l’ont choisi peuvent apparaître dans le classement public.` : 'Établissement effacé : plus aucun élève de cette classe n’apparaît dans le classement public.');
  });
  // Bandeau « Ouvrir le classement » : indique l'établissement de la classe affichée (et, si le professeur le veut, de ses autres classes qui n'en ont pas)
  const ouvrirClassement = (etablissement, aussi) => proteger(async () => {
    const ids = [classeId, ...(aussi ? autresSansEtab.map(c => c.id) : [])];
    await rest(`classes?id=in.(${ids.join(',')})`, { method: 'PATCH', corps: { etablissement } });
    setClasses(cs => cs.map(c => (ids.includes(c.id) ? { ...c, etablissement } : c)));
    setMsg(`Classement ouvert${ids.length > 1 ? ` pour ${ids.length} classes` : ''} : « ${etablissement} ». Chaque élève choisit maintenant son pseudo et coche, s’il le souhaite, « Apparaître dans le classement public » (onglet « Ma classe » de son espace).`);
  });
  const choisirSite = site => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { site } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, site } : c)));
    setMsg(site === 'energy' ? 'Classe réservée à Energy@School : ses élèves se connectent sur le site Energy@School.' : site === 'deux' ? 'Classe sur les deux sites : ses élèves se connectent, avec les mêmes identifiants, sur Energy@School et sur la Paillasse virtuelle.' : 'Classe de la Paillasse virtuelle.');
  });
  const choisirChapitres = liste => proteger(async () => {
    await rest(`classes?id=eq.${classeId}`, { method: 'PATCH', corps: { chapitres: liste } });
    setClasses(cs => cs.map(c => (c.id === classeId ? { ...c, chapitres: liste } : c)));
    setMsg(liste.length ? `Chapitre en cours : ${chapitresDe(liste).map(c => c.label).join(' · ')}. Les élèves de la classe le voient dans « Je m’entraîne ».` : 'Aucun chapitre en cours : les élèves voient la liste complète.');
  });
  const ouvrir = o => { setPreset(null); setOnglet(o); };
  const mesClasses = classes.filter(c => !c.prof_id || !moiId || c.prof_id === moiId);        // les miennes (pas celles où je suis co-professeur)
  const autresSansEtab = mesClasses.filter(c => c.id !== classeId && !(c.etablissement || '').trim());
  const etabSuggere = (mesClasses.find(c => (c.etablissement || '').trim())?.etablissement || '').trim();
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

  // Vue par exercice
  const parExo = exos.map(x => {
    const lignesX = eleves.map(e => parEleve.get(e.user_id).get(x.cle)).filter(Boolean);
    return { ...x, travailles: lignesX.length, reussis: lignesX.filter(a => a.reussi).length,
      essaisMoy: lignesX.length ? lignesX.reduce((t, a) => t + a.essais, 0) / lignesX.length : 0,
      vues: lignesX.filter(a => a.vues > 0).length, tempsMed: mediane(lignesX.map(a => a.duree)) };
  });
  // Vue par défi de simulation
  const parDefi = defis.map(x => {
    const lignesX = eleves.map(e => parEleveDefis.get(e.user_id).get(x.cle)).filter(Boolean);
    return { ...x, travailles: lignesX.length, reussis: lignesX.filter(a => a.reussi).length,
      essaisMoy: lignesX.length ? lignesX.reduce((t, a) => t + a.essais, 0) / lignesX.length : 0,
      vues: lignesX.filter(a => a.vues > 0).length, tempsMed: mediane(lignesX.map(a => a.duree)),
      qui: eleves.map(e => ({ id: e.identifiant, a: parEleveDefis.get(e.user_id).get(x.cle) })).filter(o => o.a) };
  });

  const sansCorrection = (id, oui) => { setErreur(''); Promise.resolve(COURS.sansCorrection(id, oui)).then(() => setVersionTP(v => v + 1)).catch(e => setErreur(e.message)); };
  // « Y aller » des défis : un onglet, l'aperçu élève, la création de classe, une simulation ou l'essai des questions en direct
  const allerDefi = cible => {
    setParcours(false);
    if (cible === 'apercu') setApercu(true);
    else if (cible === 'nouvelle-classe') setFormClasse(true);
    else if (cible === 'simulations') naviguer(1);
    else if (cible === 'direct-essai') { try { window.sessionStorage.setItem('direct-essai-auto', '1'); } catch { /* sans mémoire : on ouvre simplement l'onglet */ } ouvrir('direct'); }
    else if (cible.startsWith('onglet:')) { setFicheTP(null); ouvrir(cible.slice(7)); }
  };
  const ouvrirDevoirs = (o, idTP) => { if (o === 'devoirs' && idTP) { setFicheTP({ id: idTP }); } else if (o === 'devoirs') { setFicheTP(null); } ouvrir(o); };

  const ongletsListe = [
    { id: 'synthese', label: 'Accueil', icone: 'home' },
    { id: 'devoirs', label: 'Devoirs', icone: 'pin' },
    { id: 'eleves', label: `Élèves (${eleves.length})`, icone: 'users' },
    { id: 'stats', label: 'Statistiques', icone: 'chartup' },
    { id: 'reglages', label: 'Réglages', icone: 'gear' },
  ];
  // « Questions en direct » se lance depuis Devoirs, « Mon compte » depuis le menu à côté du nom : leurs onglets ne sont plus dans la barre
  const actif = DETAILS.includes(onglet) ? 'stats' : onglet === 'reprendre' ? 'synthese' : onglet === 'direct' ? 'devoirs' : onglet === 'compte' ? 'reglages' : onglet;
  const choisirOnglet = id => ouvrir(id === 'stats' ? (DETAILS.includes(onglet) ? onglet : 'exos') : id);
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
        <h3>👤 Mon compte</h3>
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
        <select className="sp-select" aria-label="Classe" value={classeId} onChange={e => { setClasseId(e.target.value); setOuvert(null); setMsg(''); }}>
          {!classes.length && <option value="">Aucune classe</option>}
          {classes.map(c => <option key={c.id} value={c.id}>{c.nom}{moiId && c.prof_id && c.prof_id !== moiId ? ' · partagée' : ''}</option>)}
        </select>
        <details className="sp-menu" data-menu-classe>
          <summary>Plus d’actions ▾</summary>
          <div className="sp-menu-liste">
            {!invite && <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setFormClasse(v => !v); }} disabled={occupe} data-nouvelle-classe><Pic n="plus"/>Nouvelle classe</button>}
            <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setApercu(true); }} data-voir-eleve><Pic n="eye"/>Voir comme un élève</button>
            {defisProf && <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setParcours(true); }} data-mon-parcours-menu><Pic n="trophy"/>Mon parcours</button>}
            <button onClick={e => { e.currentTarget.closest('details').removeAttribute('open'); setFicheTP(null); ouvrir('compte'); }} data-mon-compte><Pic n="user"/>Mon compte</button>
          </div>
        </details>
      </div>

      {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 600, margin: '10px 2px' }}><Pic n="ko"/>{erreur}</div>}
      {msg && <div role="status" style={{ color: '#15803d', fontWeight: 600, margin: '10px 2px' }}><Pic n="ok"/>{msg}</div>}
      {comptes && <div style={{ margin: '10px 0' }}><Comptes classe={comptes.classe} comptes={comptes.liste} onFermer={() => setComptes(null)} /></div>}
      {defisProf && <div style={{ marginTop: 10 }}><RubanPalier defis={defisProf} />{parcours && <MonParcours defis={defisProf} onAller={allerDefi} onFermer={() => setParcours(false)} />}</div>}


      {invite && !classes.length && !occupe && <p data-bienvenue-invite style={{ fontSize: 16, color: KIT.txt, margin: '10px 0 0' }}>👋 <b>Bienvenue !</b> Aucune classe n’est partagée avec vous pour l’instant. Dès que l’administrateur du site vous en partagera une, elle apparaîtra ici : vous pourrez suivre vos élèves et leur donner des devoirs.</p>}
      {!invite && !classes.length && !occupe && <p data-bienvenue style={{ fontSize: 16, color: KIT.txt, margin: '10px 0 0' }}>👋 <b>Bienvenue !</b> Mettons en route votre première classe : donnez-lui un nom, c’est tout ce qu’il faut pour commencer.</p>}
      {!invite && !classes.length && <GuideProf ouvertParDefaut />}


      {!invite && (formClasse || (!classes.length && !occupe)) && (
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
          <button type="submit" style={styleBouton(true, '#16a34a')} disabled={occupe || !nc.nom.trim() || !nc.prefixe.trim()}>Créer la classe et les comptes</button>
          <div style={{ fontSize: 12.5, color: KIT.txt2, flexBasis: '100%' }}>Les identifiants seront <b>{nc.prefixe || 'tstl1'}-01, {nc.prefixe || 'tstl1'}-02…</b> (préfixe : 2 à 12 lettres minuscules ou chiffres, sans espace ni accent).
            Aucun nom d’élève n’est saisi ici : gardez vous-même la correspondance identifiant ↔ élève.</div>
        </form>)}


      {!classe && <>{carteMonCompte}<FichesProf naviguer={naviguer} /><TrajectoireProf /><JeuxProf naviguer={naviguer} /></>}

      {classe && (
        <>
          <div className="sp-onglets" role="tablist" aria-label="Suivi de la classe" onKeyDown={clavier}>
            {ongletsListe.map(o => (
              <button key={o.id} id={`sp-onglet-${o.id}`} type="button" role="tab" className="sp-onglet" aria-selected={actif === o.id} aria-controls="sp-panneau"
                tabIndex={actif === o.id ? 0 : -1} onClick={() => choisirOnglet(o.id)}><Pic n={o.icone}/>{o.label}</button>))}
          </div>
                    {onglet === 'direct' && <QuestionsDirectProf key={classe.id} classe={classe} eleves={eleves} chapitre={directInit || undefined} />}
          {onglet === 'reprendre' && <p style={{ margin: '0 2px 12px' }}><button onClick={() => ouvrir('synthese')} style={{ background: 'none', border: 0, padding: 0, color: '#0b4f94', fontWeight: 800, fontSize: 15, cursor: 'pointer', textDecoration: 'underline' }}>← Retour à la vue d’ensemble</button></p>}
          {actif === 'stats' && (
            <div style={{ display: 'flex', gap: 6, margin: '0 0 12px', flexWrap: 'wrap', alignItems: 'center', fontSize: 13.5, color: KIT.txt2 }}>
              Afficher :
              <button onClick={() => ouvrir('exos')} style={stylePetitBouton(onglet === 'exos', '#475569')}>Exercices travaillés</button>
              <button onClick={() => ouvrir('defis')} style={stylePetitBouton(onglet === 'defis', '#475569')}>Défis des simulations</button>
              <button onClick={() => ouvrir('sims')} style={stylePetitBouton(onglet === 'sims', '#475569')}>Temps par simulation</button>
            </div>)}

          {onglet === 'synthese' && defisProf && !parcours && <CarteDefis defis={defisProf} onAller={allerDefi} onParcours={() => setParcours(true)} />}
          {onglet === 'synthese' && etabDispo && !bandeauMasque && !(classe.etablissement || '').trim() && (
            <OuvrirClassement key={classe.id} classe={classe} suggestion={etabSuggere} autres={autresSansEtab} occupe={occupe} onOuvrir={ouvrirClassement} onPlusTard={() => setBandeauMasque(true)} />)}

          <div id="sp-panneau" role="tabpanel" aria-labelledby={`sp-onglet-${actif}`}>
          {onglet === 'synthese' && <SyntheseProf classe={classe} eleves={eleves} lignes={lignes} allerA={ouvrirDevoirs} onApercu={() => setApercu(true)} tp={tpDevoirs} sansCorrection={sansCorrection} />}
          {onglet === 'devoirs' && (ficheTP
            ? <Suspense fallback={<div style={{ color: KIT.txt2 }}>Chargement…</div>}><FicheDevoirTP key={`${classe.id}:${ficheTP.id || 'nouveau'}`} classe={classe} idInitial={ficheTP.id} retour={() => { setFicheTP(null); setVersionTP(v => v + 1); }} /></Suspense>
            : <>
              <DevoirsProf key={`${classe.id}|${(classe.chapitres || []).join()}|${preset ? JSON.stringify(preset) : ''}`} classe={classe} eleves={eleves} lignes={lignes} preset={preset} tp={tpDevoirs} ouvrirTP={id => setFicheTP({ id })} filtre={filtreDev} sansCorrection={sansCorrection}
                barre={<div role="group" aria-label="Type de devoir" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {[['tous', 'Tous'], ['sim', 'Simulations'], ['tp', 'TP à rendre']].map(([v, n]) => (
                  <button key={v} type="button" aria-pressed={filtreDev === v} data-filtre-devoirs={v} onClick={() => setFiltreDev(v)} className="sp-filtre">{n}</button>))}
                <button type="button" onClick={() => ouvrir('direct')} data-lancer-direct className="sp-filtre">Question en direct</button>
                </div>} />
            </>)}
          {onglet === 'reprendre' && <AReprendreProf eleves={eleves} lignes={lignes} naviguer={naviguer} onDevoir={p => { setPreset(p); setOnglet('devoirs'); }} />}
          {onglet === 'eleves' && <ElevesProf onApercu={setApercu} classe={classe} eleves={eleves} lignes={lignes} exos={exos} defis={defis} etq={etq} proprio={proprio} onReinitialiser={reinitialiser} onSupprimer={supprimerEleve} />}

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
                    {vieDispo && past('sp-vie', 'trophy', 'Vie de classe', classe.vie_classe ? 'Activée' : 'Désactivée', classe.vie_classe ? 'ok' : '')}
                    {classDispo && past('sp-classement', 'trophy', 'Classement de la classe', classe.classement_classe ? 'Ouvert' : 'Fermé', classe.classement_classe ? 'ok' : '')}
                    {etabDispo && past('sp-etab', 'medal', 'Classement public', etab ? `Ouvert · ${etab}` : 'Fermé : établissement à indiquer', etab ? 'ok' : 'att')}
                    {siteDispo && (energy || (classe.site && classe.site !== 'paillasse')) && past('sp-site', 'globe', 'Site des élèves', site)}
                    {past('sp-partage', 'link', 'Partage', 'Collègues de la classe')}
                  </div>);
              })()}

              <section className="sp-carte" id="sp-eleves">
                <div className="sp-tete"><span className="sp-puce"><Pic n="users"/></span><div>
                  <h3>Élèves et comptes</h3>
                  <p className="sp-sous">{invite ? 'Téléchargez les résultats de la classe. Pour ajouter un élève, demandez à l’administrateur du site.' : 'Ajoutez des comptes si un élève arrive en cours d’année, ou téléchargez les résultats de la classe.'}</p>
                </div></div>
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
                </details>

                <div className="sp-bloc" id="sp-vie">
                  <h4><Pic n="trophy"/>Vie de classe</h4>
                  <p className="sp-sous">Un objectif collectif de la semaine et des « prouesses », sans classement. Les pseudos viennent d’une liste fixe, et chaque élève décide s’il apparaît.</p>
                  {vieDispo ? (
                    <label className="sp-opt">
                      <input type="checkbox" checked={!!classe.vie_classe} disabled={occupe} onChange={e => basculerVie(e.target.checked)} />
                      <span><b>{classe.vie_classe ? 'Vie de classe activée' : 'Activer la vie de classe'}</b><small>Désactivée par défaut. Les élèves de « {classe.nom} » la voient dans l’onglet « Ma classe ».</small></span>
                    </label>
                  ) : (
                    <div className="sp-opt desactive"><span><b>Pas encore disponible</b><small>À activer en exécutant <code>supabase/05-vie-de-classe.sql</code> dans Supabase (SQL Editor → Run).</small></span></div>
                  )}
                  {classDispo && (
                    <label className="sp-opt" id="sp-classement">
                      <input type="checkbox" checked={!!classe.classement_classe} disabled={occupe} onChange={e => basculerClassement(e.target.checked)} />
                      <span><b>{classe.classement_classe ? 'Classement de la classe ouvert' : 'Classement de la classe fermé'}</b><small>Ouvert par défaut, sans rien à régler. Seuls les élèves de « {classe.nom} » (et vous) le voient, et seulement ceux qui ont choisi de montrer leur pseudo dans la classe. Décochez pour le fermer.</small></span>
                    </label>
                  )}
                </div>

                <div className="sp-bloc" id="sp-etab">
                  <h4><Pic n="medal"/>Établissement et classement public</h4>
                  <EtablissementClasse key={`${classe.id}|${classe.etablissement || ''}`} classe={classe} dispo={etabDispo} occupe={occupe} onEnregistrer={enregistrerEtab} />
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
                  <p className="sp-sous">Un collègue ayant un compte professeur peut suivre la classe avec vous.</p>
                </div></div>
                <PartageClasse classe={classe} proprio={proprio} occupe={occupe} proteger={proteger} setMsg={setMsg} onQuitte={async () => { setClasseId(''); await chargerClasses(); }} />
              </section>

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

          {onglet === 'sims' && (
            <div>
              <p style={{ fontSize: 13.5, color: KIT.txt2, margin: '4px 0 8px' }}>Temps actif cumulé de la classe ({eleves.length} élèves) sur chaque simulation, par mode. Cliquez sur un élève ci-dessous pour son détail.</p>
              <TableauTempsSimulations lignes={lignes} />
              <h4 style={{ margin: '14px 0 6px' }}>Par élève</h4>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
                  <thead><tr><th style={th}>Identifiant</th><th style={th}>Total</th>{MODES.map(([k, l]) => <th key={k} style={th}>{l}</th>)}</tr></thead>
                  <tbody>{eleves.map(e => {
                    const t = tempsParSimulation(lignes.filter(l => l.user_id === e.user_id)), som = k => t.reduce((x, a) => x + a[k], 0);
                    return (<tr key={e.user_id} style={{ borderTop: `1px solid ${KIT.bord}` }}><td style={td}><b>{e.identifiant}</b></td><td style={td}>{formatDuree(som('total'))}</td>
                      {MODES.map(([k]) => <td key={k} style={td}>{som(k) ? formatDuree(som(k)) : '—'}</td>)}</tr>);
                  })}</tbody>
                </table>
              </div>
            </div>)}

          {onglet === 'defis' && (
            <div style={{ overflowX: 'auto' }}>
              <p style={{ fontSize: 13.5, color: KIT.txt2, margin: '4px 0 8px' }}>Défis des simulations : essais = clics sur « Vérifier » ; « solution vue » = l’élève a affiché la solution après un échec. Cliquez sur un défi pour voir chaque élève.</p>
              <table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
                <thead><tr><th style={th}>Défi</th><th style={th}>Réussi par</th><th style={th}>Tenté par</th><th style={th}>Essais (moyenne)</th><th style={th}>Ont vu la solution</th><th style={th}>Temps (médiane)</th></tr></thead>
                <tbody>{parDefi.map(x => (
                  <Fragment key={x.cle}>
                    <tr style={{ borderTop: `1px solid ${KIT.bord}`, opacity: x.travailles ? 1 : 0.5, cursor: x.travailles ? 'pointer' : 'default', background: ouvert === x.cle ? ACCENT_CLAIR : 'transparent' }}
                      onClick={() => x.travailles && setOuvert(ouvert === x.cle ? null : x.cle)}>
                      <td style={td}>{x.titre}</td><td style={td}>{x.reussis} / {eleves.length}</td><td style={td}>{x.travailles}</td>
                      <td style={td}>{x.travailles ? x.essaisMoy.toFixed(1).replace('.', ',') : '—'}</td><td style={td}>{x.travailles ? x.vues : '—'}</td>
                      <td style={td}>{x.travailles ? formatDuree(x.tempsMed) : '—'}</td></tr>
                    {ouvert === x.cle && (
                      <tr><td colSpan={6} style={{ padding: '4px 8px 10px 24px', background: ACCENT_CLAIR }}>
                        <table style={{ borderCollapse: 'collapse', fontSize: 13 }}><tbody>{x.qui.map(({ id, a }) => (
                          <tr key={id}><td style={td}>{a.reussi ? '✅' : '⬜'}</td><td style={td}><b>{id}</b></td>
                            <td style={td}>{a.essais} essai{a.essais > 1 ? 's' : ''}</td><td style={td}>{a.vues ? 'solution vue' : ''}</td>
                            <td style={td}>{formatDuree(a.duree)}</td><td style={td}>{formatDate(a.derniere)}</td></tr>))}</tbody></table>
                      </td></tr>)}
                  </Fragment>))}</tbody>
              </table>
              {!defis.length && <div style={{ color: KIT.txt2, padding: 8 }}>Aucune simulation n’a encore de défi suivi.</div>}
            </div>)}

          {onglet === 'exos' && (() => {
            const faits = parExo.filter(x => x.travailles > 0).sort((p, q) => (p.reussis / p.travailles) - (q.reussis / q.travailles) || q.travailles - p.travailles);
            const jamais = parExo.length - faits.length, liste = exosTous ? [...faits, ...parExo.filter(x => !x.travailles)] : faits;
            return (
              <div>
                {faits.length === 0 && <div style={{ ...styleBoite, fontSize: 14 }}>Aucun exercice n’a encore été travaillé par cette classe. Les résultats apparaîtront ici dès que les élèves s’entraîneront.</div>}
                {faits.length > 0 && <p style={{ margin: '0 2px 10px', fontSize: 13.5, color: KIT.txt2 }}>Triés du plus difficile (le moins réussi) au plus facile. Seuls les exercices travaillés par au moins un élève sont listés.</p>}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
                    <thead><tr><th style={th}>Exercice</th><th style={th}>Réussite</th><th style={th}>Réussi par</th><th style={th}>Travaillé par</th><th style={th}>Essais (moy.)</th><th style={th}>Correction vue</th><th style={th}>Temps (méd.)</th></tr></thead>
                    <tbody>{liste.map(x => { const pct = x.travailles ? Math.round(100 * x.reussis / x.travailles) : null; return (
                      <tr key={x.cle} style={{ borderTop: `1px solid ${KIT.bord}`, opacity: x.travailles ? 1 : 0.5 }}>
                        <td style={td}><b>{x.comp}</b> {x.titre}</td>
                        <td style={{ ...td, minWidth: 90 }}>{pct === null ? '—' : <><div style={{ height: 8, borderRadius: 4, background: '#e2e8f0' }}><div style={{ width: `${pct}%`, height: 8, borderRadius: 4, background: pct >= 70 ? '#16a34a' : pct >= 40 ? '#f5a31a' : '#dc2626' }} /></div><span style={{ fontSize: 12 }}>{pct} %</span></>}</td>
                        <td style={td}>{x.reussis} / {eleves.length}</td><td style={td}>{x.travailles}</td>
                        <td style={td}>{x.travailles ? x.essaisMoy.toFixed(1).replace('.', ',') : '—'}</td><td style={td}>{x.travailles ? x.vues : '—'}</td>
                        <td style={td}>{x.travailles ? formatDuree(x.tempsMed) : '—'}</td></tr>); })}</tbody>
                  </table>
                </div>
                {jamais > 0 && <p style={{ margin: '10px 2px', fontSize: 13.5, color: KIT.txt2 }}>{exosTous ? '' : `${jamais} exercice${jamais > 1 ? 's' : ''} du catalogue pas encore travaillé${jamais > 1 ? 's' : ''} (masqué${jamais > 1 ? 's' : ''}). `}<button onClick={() => setExosTous(t => !t)} style={{ background: 'none', border: 0, padding: 0, color: '#0b4f94', fontWeight: 800, cursor: 'pointer', textDecoration: 'underline', font: 'inherit' }}>{exosTous ? 'Masquer les exercices non travaillés' : 'Les afficher quand même'}</button></p>}
              </div>);
          })()}
          </div>
        </>)}
    </div>
  );
}
