import { lireOuverture, effacerOuverture, ouvrirOnglet, lireCopie } from "../ouvertureFenetre";
import { useState, useRef, useMemo, useEffect, useLayoutEffect, useCallback, lazy, Suspense } from "react";
import { fusionDe, estCouverte, maitreDe, etendrePlage, fusionner, separer, plageFusionnee, spans } from "./tableurFusion";
import { Menu, Item, Titre, Bt, ControleZoom } from "./menusOutils";
import { IcAlign, IcRetour, IcFusion, IcBordures, IcRemplissage, IcTexte } from "./iconesTableur";
import { useZoom, useMoletteZoom, PALIERS_ZOOM } from "./zoomOutils";
import { cardStyle, useEtatPersistant, stylePetitBouton } from "../commun";
import { useSession, estEleve, estProf } from "../serveur";
import { BarreEspaces } from "./GrapheurClasse";
import { useEspacePartage, useSauvegardePrincipal, useDocumentCourant, API, NOM_CONTENU } from "../grapheurClasse";
import {
  calculer, calculerClasseur, cleFeuille, adresse, nomColonne, indiceColonne, translaterFormule, affichage, bornesPlage, enTexte, enValeurs, decouperColle, formaterNombre, notationScientifique,
  LIGNES_MAX, COLONNES_MAX, NOMS_FONCTIONS, AIDE_FONCTIONS,
} from "./tableurCalculs";
import { trierPlage, colonneCalculee, GRANDEURS_CALCULEES, AVEC_X, FENETRES, HYPOTHESES_CALCULEES, OPS_APERCU } from "./tableurOutils";
import { insererSupprimer } from "./tableurInsertion";
import { imprimerPage, enteteImpression, MSG_FENETRE_BLOQUEE, echapper } from "../impression";
import { lireFichier, EXTENSIONS } from "./tableurImport";
import { TAILLE_MAX } from "../grapheurClasse";
import * as K from "./tableurClasseur";
import { deposerFigure, demanderInsertionAuto, effacerInsertionAuto } from "../passerelle";
import { ObjetGraphique, EditeurGraphique, lignesResultats, ApercuCalcul } from "./TableurGraphiques";
import { referencesFormule, cellulesCitees } from "./tableurRefs";
import { graphiqueDepuisSelection, graphiqueDepuisZones, calculerGraphique, colonneDe, SERIES_MAX, MODELES_GRAPHIQUE, lirePlage, COULEURS_SERIES } from "./tableurGraphiques";
const NOM_MODELE_TABLEUR = Object.fromEntries(MODELES_GRAPHIQUE);
import { SVG_MAX } from "./texteDoc";
import { ecrire as ecrireNb, ecrireAvecIncertitude } from "./grapheurModele";
import { parametres, Residus } from "./Grapheur";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { useHistorique, surToucheHistorique, texteEnregistrement } from "../historique";
import { CadreDevoir } from "./DevoirsClasse";
import { CompteRenduProvider, BoutonsCompteRendu } from "./CompteRendu";
import { copierFigure } from "../copieGraphique";
import { useCompteRendu } from "./compteRenduContexte";
import { empreinte, compacterSvg } from "../compteRendu";
import { BarreHistorique, usePlaceDocument, usePlaceMenus, MenuDocContenu } from "../HistoriqueBarre";
import { createPortal } from "react-dom";
import "./Grapheur.css";
import "./Tableur.css";
import { Emo, Pic } from '../Pictos';
import { FiletSecurite } from '../FiletSecurite';
import { useIconeOnglet } from "../iconeOnglet";
import { reprendreMesuresArduino } from "../passerelleArduino";

// ====================================================
//  TABLEUR (page 324 : réservé à l'administrateur pour l'instant, menu « Outils »)
//  Une feuille de calcul pour les lycéens : cellules libres (nombres, texte, formules =A1*B1, =SOMME(B2:B9), =PENTE(y;x)…), recopie des formules,
//  copier-coller depuis un autre tableur, envoi de colonnes vers le grapheur. Moteur : tableurCalculs.js (testé).
//  Comme le grapheur : « Mon tableur » est enregistré dans le compte de l'élève (visible de son professeur, en lecture seule) et peut être partagé
//  et modifié en direct avec des camarades de la même classe (grapheurClasse.js, supabase/34-grapheur-classe.sql).
//  Hypothèses : voir l'aide (priorités, vide = 0, ECARTYPE expérimental, régression non pondérée…) et l'en-tête de tableurCalculs.js.
// ====================================================

const CLE_OUTIL = 'tableur-outil-v1';
const NB_CELLULES_MAX = 6000, LONG_CELLULE_MAX = 300;
const LARGEUR_MIN = 16, LARGEUR_MAX = 400;   // largeur totale d'une colonne (pixels, bordures comprises) ; en dessous de LARGEUR_MIN en tirant la poignée : la colonne est masquée (valeur -1)
const HAUTEUR_MIN = 10, HAUTEUR_MAX = 300;   // hauteur d'une ligne (pixels) ; en dessous de HAUTEUR_MIN : la ligne est masquée (valeur -1)
const TAILLES_CELLULE = [10, 11, 12, 14, 16, 18, 20, 24, 28];   // taille du texte d'une cellule (px ; 14 = normale) : format « ts »
const vide = () => ({ c: {}, f: {}, nl: 30, nc: 8, cs: 0 });

const PALETTE_TEXTE = ['#0f172a', '#b91c1c', '#c2410c', '#a16207', '#15803d', '#0f766e', '#1d4ed8', '#7c3aed', '#be185d', '#64748b'];
const PALETTE_FOND = ['#fef9c3', '#fee2e2', '#ffedd5', '#dcfce7', '#ccfbf1', '#dbeafe', '#ede9fe', '#fce7f3', '#e2e8f0', '#ffffff'];
const TRAIT = '#0f172a';
const COTES = { h: 'inset 0 1.5px 0 0 ' + TRAIT, b: 'inset 0 -1.5px 0 0 ' + TRAIT, g: 'inset 1.5px 0 0 0 ' + TRAIT, d: 'inset -1.5px 0 0 0 ' + TRAIT };
const ombre = bd => (bd ? [...bd].map(k => COTES[k]).filter(Boolean).join(', ') : undefined);
const nbDecimales = t => { const m = /[,.](\d+)/.exec(String(t).replace(/×10.*$/, '')); return m ? m[1].length : 0; };

// Menu déroulant de la barre de mise en forme (se referme après un choix)
function Deroulant({ etiquette, titre, children }) {
  const [ouvert, setOuvert] = useState(false);
  return <span className="tb-der">
    <button type="button" onClick={() => setOuvert(o => !o)} aria-expanded={ouvert} aria-haspopup="true" title={titre} aria-label={titre} style={stylePetitBouton(ouvert, '#475569')}>{etiquette} ▾</button>
    {ouvert && <div className="tb-der-pan" onClick={() => setOuvert(false)}>{children}</div>}
  </span>;
}
const Pastilles = ({ couleurs, onChoix, titre }) => <div className="tb-pastilles" role="group" aria-label={titre}>
  {couleurs.map(c => <button type="button" key={c} className="tb-pastille" style={{ background: c }} aria-label={`${titre} ${c}`} title={c} onClick={() => onChoix(c)}/>)}
</div>;

// ── Aides de saisie ────────────────────────────────────────────────────────────────────────────

function cellulesUtilisees(c) { return Object.keys(c).length; }

// ── Classeur à plusieurs onglets : l'état (etat / setEtat) vient de l'extérieur (navigateur, compte, fenêtre partagée, copie lue par le professeur).
//    Ce composant gère les onglets (tableurClasseur.js) et confie l'onglet affiché à FeuilleCorps, qui travaille comme avant sur une seule feuille. ──
export function TableurCorps({ etat, setEtat: setEtatExt, entete = null, statutSauvegarde = null }) {
  const h = useHistorique(etat, setEtatExt), setEtat = h.set;
  const cl = useMemo(() => K.normaliser(etat), [etat]);
  const [choix, setChoix] = useState(null), [msgOnglet, setMsgOnglet] = useState(''), [note, setNote] = useState('');   // note : bilan d'import, gardé ici car la feuille affichée est recréée quand on change d'onglet
  const actifId = cl.o[choix] ? choix : cl.ordre[0];
  const vue = useMemo(() => K.vueDe(cl, actifId), [cl, actifId]);
  const setVue = useCallback(f => setEtat(e => {
    const c = K.normaliser(e), id = c.o[actifId] ? actifId : c.ordre[0];
    return K.ecrireVue(c, id, f(K.vueDe(c, id)));
  }), [setEtat, actifId]);
  const liste = useMemo(() => K.liste(cl), [cl]);
  const classeur = useMemo(() => { const m = {}; liste.forEach(x => { m[cleFeuille(x.nom)] = x.c; }); return m; }, [liste]);
  const ecrire = (r, id) => { if (r.erreur) { setMsgOnglet(r.erreur); return; } setMsgOnglet(''); h.etape(() => setEtat(() => r.cl)); if (id !== undefined) setChoix(id); };
  const surOnglet = {
    ajouter: () => { const r = K.ajouterOnglet(cl); ecrire(r, r.id); },
    dupliquer: () => { const r = K.dupliquerOnglet(cl, actifId); ecrire(r, r.id); },
    renommer: () => {
      const nouveau = window.prompt('Nom de l’onglet :', cl.o[actifId].nom); if (nouveau === null) return;
      const r = K.renommerOnglet(cl, actifId, nouveau); ecrire(r);
    },
    supprimer: () => {
      if (cl.ordre.length <= 1) { setMsgOnglet('Un classeur garde au moins un onglet.'); return; }
      if (!window.confirm(`Supprimer l’onglet « ${cl.o[actifId].nom} » et son contenu ? Les formules des autres onglets qui le citent afficheront #REF!. (Vous pourrez annuler avec « ↶ Annuler ».)`)) return;
      const k = cl.ordre.indexOf(actifId), r = K.supprimerOnglet(cl, actifId); ecrire(r, r.cl.ordre[Math.min(k, r.cl.ordre.length - 1)]);
    },
    deplacer: d => { setMsgOnglet(''); h.etape(() => setEtat(() => K.deplacerOnglet(cl, actifId, d))); },
  };
  // import d'un fichier : feuilles = [{ nom, c, f, nl, nc }], mode 'remplacer' (tout le classeur) ou 'ajouter' (nouveaux onglets à la suite)
  const importerClasseur = (feuilles, mode) => {
    let suivant, premier, perdues = 0;
    if (mode === 'remplacer') { suivant = K.depuisFeuilles(feuilles, 0); premier = suivant.ordre[0]; perdues = Math.max(0, feuilles.length - K.ONGLETS_MAX); }
    else { const r = K.ajouterFeuilles(cl, feuilles); suivant = r.cl; premier = r.premier; perdues = r.perdues; }
    h.etape(() => setEtat(() => suivant)); setChoix(premier || suivant.ordre[0]); setMsgOnglet('');
    return { perdues, trop: JSON.stringify(suivant).length > TAILLE_MAX };
  };
  // mesures envoyées par la page « Mesures Arduino en direct » : un onglet par essai (dans un classeur vide, elles remplacent la feuille blanche), une seule fois
  useEffect(() => {
    const t = setTimeout(() => {   // différé : le dépôt est lu une seule fois, même si l'effet est rejoué
      const m = reprendreMesuresArduino(); if (!m) return;
      const r = importerClasseur(m.feuilles, K.estVideClasseur(cl) ? 'remplacer' : 'ajouter');
      setNote((m.source === 'simulation' ? 'Simulation de titrage reprise' : 'Mesures de la carte Arduino reprises') + ` : ${m.feuilles.length} onglet${m.feuilles.length > 1 ? 's' : ''}${m.titre ? ' (' + m.titre + ')' : ''}.` + (r.perdues ? ` ${r.perdues} essai${r.perdues > 1 ? 's' : ''} en trop n’${r.perdues > 1 ? 'ont' : 'a'} pas pu être repris (12 onglets au plus).` : ''));
    }, 0);
    return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const barreOnglets = <div className="tb-onglets" role="tablist" aria-label="Onglets du classeur">
    <div className="tb-onglets-liste">
      {liste.map(x => <button key={x.id} role="tab" aria-selected={x.id === actifId} className={'tb-onglet' + (x.id === actifId ? ' tb-onglet-actif' : '')} onClick={() => { setMsgOnglet(''); setChoix(x.id); }} title={x.nom}>{x.nom}</button>)}
      <button className="tb-onglet tb-onglet-plus" onClick={surOnglet.ajouter} aria-label="Ajouter un onglet" title="Ajouter un onglet"><Pic n="plus"/></button>
    </div>
    <div className="tb-onglets-actions">
      <button onClick={surOnglet.renommer} className="tb-pb" title="Renommer l’onglet affiché" aria-label="Renommer l’onglet"><Pic n="pencil"/><span className="tb-lib">Renommer</span></button>
      <button onClick={surOnglet.dupliquer} className="tb-pb" title="Dupliquer l’onglet affiché" aria-label="Dupliquer l’onglet"><Pic n="cards"/><span className="tb-lib">Dupliquer</span></button>
      <button onClick={() => surOnglet.deplacer(-1)} disabled={cl.ordre[0] === actifId} className="tb-pb" aria-label="Déplacer l’onglet à gauche" title="Déplacer à gauche"><Pic n="chevron" style={{ transform: 'rotate(90deg)', margin: 0 }}/></button>
      <button onClick={() => surOnglet.deplacer(1)} disabled={cl.ordre[cl.ordre.length - 1] === actifId} className="tb-pb" aria-label="Déplacer l’onglet à droite" title="Déplacer à droite"><Pic n="chevron" style={{ transform: 'rotate(-90deg)', margin: 0 }}/></button>
      <button onClick={surOnglet.supprimer} disabled={cl.ordre.length <= 1} className="tb-pb tb-pb-rouge" title="Supprimer l’onglet affiché" aria-label="Supprimer l’onglet"><Pic n="trash"/><span className="tb-lib">Supprimer</span></button>
    </div>
    {msgOnglet && <div className="tb-avert" role="alert" onClick={() => setMsgOnglet('')}><Pic n="warn"/>{msgOnglet}</div>}
  </div>;
  return <div onKeyDown={ev => surToucheHistorique(h, ev)}><FeuilleCorps key={actifId} ongletId={actifId} h={h} etat={vue} setEtat={setVue} entete={<>{entete}<BarreHistorique h={h} statut={statutSauvegarde}/></>} classeur={classeur} courant={cleFeuille(cl.o[actifId].nom)} etape={h.etape}
    liste={liste} note={note} setNote={setNote} barreOnglets={barreOnglets} importerClasseur={importerClasseur} classeurVide={K.estVideClasseur(cl)}/></div>;
}

function FeuilleCorps({ ongletId, h, etat, setEtat, etape = null, entete = null, classeur, courant, liste, note, setNote, barreOnglets, importerClasseur, classeurVide }) {
  const cells = useMemo(() => etat.c || {}, [etat.c]);
  const nl = Math.min(LIGNES_MAX, Math.max(1, etat.nl || 30)), nc = Math.min(COLONNES_MAX, Math.max(1, etat.nc || 8)), cs = etat.cs || 0;
  const formats = useMemo(() => etat.f || {}, [etat.f]);
  const res = useMemo(() => calculer(cells, classeur, courant), [cells, classeur, courant]);
  const [selB, setSel] = useState({ c: 0, l: 0 }), [ancreB, setAncre] = useState({ c: 0, l: 0 });
  const fusions = useMemo(() => etat.m || [], [etat.m]);   // cellules fusionnées [[c1,l1,c2,l2]…]
  const sel = useMemo(() => maitreDe(fusions, selB.c, selB.l), [selB, fusions]), ancre = useMemo(() => maitreDe(fusions, ancreB.c, ancreB.l), [ancreB, fusions]);
  const [edit, setEdit] = useState(null);         // { c, l, texte, source: 'cellule' | 'barre' }
  const [aide, setAide] = useState(false), [msg, setMsg] = useState(''), [plein, setPlein] = useState(false), [sansOutils, setSansOutils] = useState(false), [toast, setToast] = useState(null), [edG, setEdG] = useState(null), [selG, setSelG] = useState(null), [choixG, setChoixG] = useState(null), [bornesG, setBornesG] = useState(null);   // plein : la feuille occupe tout l'écran
  const docOnglet = !!usePlaceDocument();   // onglet « document » : Annuler / Rétablir en icônes dans la barre de menus
  const [panneau, setPanneau] = useState(null), [triCol, setTriCol] = useState(0), [triDecroit, setTriDecroit] = useState(false), [triEnt, setTriEnt] = useState(true), [fnFiltre, setFnFiltre] = useState('');
  const [redim, setRedim] = useState(null);   // { c, w } pendant le glissement de la poignée d'une colonne
  const barreRef = useRef(null);
  const basculerPlein = () => { if (!plein) setSansOutils(true); setPlein(!plein); };   // en grand écran : la feuille seule (les outils de mise en forme se rouvrent avec 🎨)   // sur téléphone, on entre en plein écran sans la barre de mise en forme
  const zoom = useZoom('zoom-tableur-v1');
  const [remplissage, setRemplissage] = useState(null);   // { cible: {c,l} } pendant le glissement de la poignée
  const [plus, setPlus] = useState([]);   // plages ajoutées à la sélection avec Ctrl (plusieurs colonnes non voisines, comme dans Google Sheets)
  const racine = useRef(null), glisse = useRef(false), presse = useRef(null), valeursSeules = useRef(false), editRef = useRef(null), rempRef = useRef(null), editCourant = useRef(null);
  useMoletteZoom(racine, zoom);
  const plage = useMemo(() => etendrePlage(fusions, bornesPlage(ancre, sel)), [fusions, ancre, sel]);
  const largeurs = useMemo(() => etat.w || {}, [etat.w]), gel = !!etat.g;
  const hauteurs = useMemo(() => etat.h || {}, [etat.h]);
  const [redimL, setRedimL] = useState(null);   // { l, h } pendant le glissement de la poignée d'une ligne
  const valeurC = c => (redim && redim.c === c ? redim.w : largeurs[c]), valeurL = l => (redimL && redimL.l === l ? redimL.h : hauteurs[l]);
  const masqueeC = c => Number.isFinite(valeurC(c)) && valeurC(c) < 0, masqueeL = l => Number.isFinite(valeurL(l)) && valeurL(l) < 0;   // colonne / ligne masquée (réduite jusqu'à disparaître)
  const largeurDe = c => (Number.isFinite(valeurC(c)) && valeurC(c) >= 0 ? Math.min(LARGEUR_MAX, Math.max(LARGEUR_MIN, valeurC(c))) : null);
  const hauteurDe = l => (Number.isFinite(valeurL(l)) && valeurL(l) >= 0 ? Math.min(HAUTEUR_MAX, Math.max(HAUTEUR_MIN, valeurL(l))) : null);
  const lgReelle = c => (masqueeC(c) ? 0 : largeurDe(c) || 100);   // largeur vraiment affichée (0 si masquée)
  const styleLargeur = c => { const w = largeurDe(c); return w && !masqueeC(c) ? { width: w, minWidth: w, maxWidth: w, boxSizing: 'border-box' } : undefined; };
  const discret = f => (etape ? etape(f) : f());   // action ponctuelle : une étape à part dans « annuler »
  const poserLargeur = (cols, px) => discret(() => setEtat(e => { const w = { ...(e.w || {}) }; for (const c of cols) { if (px) w[c] = px; else delete w[c]; } return { ...e, w }; }));
  const colsSelection = () => Array.from({ length: plage.c2 - plage.c1 + 1 }, (_, i) => plage.c1 + i);
  const ligsSelection = () => Array.from({ length: plage.l2 - plage.l1 + 1 }, (_, i) => plage.l1 + i);
  const poserHauteur = (lignes, px) => discret(() => setEtat(e => { const hh = { ...(e.h || {}) }; for (const l of lignes) { if (px) hh[l] = px; else delete hh[l]; } return { ...e, h: Object.keys(hh).length ? hh : undefined }; }));
  // colonnes / lignes masquées voisines (réaffichées par les petites flèches des en-têtes)
  const afficherMasquees = (axe, i) => discret(() => setEtat(e => {
    const cle = axe === 'c' ? 'w' : 'h', tab = { ...(e[cle] || {}) }, masq = k => Number.isFinite(tab[k]) && tab[k] < 0;
    let a = i, b = i; while (masq(a - 1)) a--; while (masq(b + 1)) b++;
    for (let k = a; k <= b; k++) delete tab[k];
    return { ...e, [cle]: Object.keys(tab).length || axe === 'c' ? tab : undefined };
  }));
  const demarrerRedimL = (ev, l) => {
    ev.preventDefault(); ev.stopPropagation();
    const y0 = ev.clientY, h0 = Math.round(ev.currentTarget.parentElement.getBoundingClientRect().height / zoom.z), lignes = l >= plage.l1 && l <= plage.l2 ? ligsSelection() : [l];
    let dernier = h0;
    const bouge = e => { const brut = h0 + (e.clientY - y0) / zoom.z; dernier = brut < HAUTEUR_MIN ? -1 : Math.round(Math.min(HAUTEUR_MAX, brut)); setRedimL({ l, h: dernier }); };
    const fin = () => { window.removeEventListener('pointermove', bouge); window.removeEventListener('pointerup', fin); setRedimL(null); if (dernier !== h0) poserHauteur(lignes, dernier); };
    window.addEventListener('pointermove', bouge); window.addEventListener('pointerup', fin);
  };
  const demarrerRedim = (ev, c) => {
    ev.preventDefault(); ev.stopPropagation();
    const x0 = ev.clientX, w0 = Math.round(ev.currentTarget.parentElement.getBoundingClientRect().width / zoom.z), cols = c >= plage.c1 && c <= plage.c2 ? colsSelection() : [c];
    let dernier = w0;
    const bouge = e => { const brut = w0 + (e.clientX - x0) / zoom.z; dernier = brut < LARGEUR_MIN ? -1 : Math.round(Math.min(LARGEUR_MAX, brut)); setRedim({ c, w: dernier }); };
    const fin = () => { window.removeEventListener('pointermove', bouge); window.removeEventListener('pointerup', fin); setRedim(null); if (dernier !== w0) poserLargeur(cols, dernier); };
    window.addEventListener('pointermove', bouge); window.addEventListener('pointerup', fin);
  };
  // hauteur de l'en-tête (ligne figée) : relue quand elle change (zoom, police), et non plus à chaque affichage — la lire à chaque lettre tapée
  // forçait le navigateur à recalculer toute la feuille (17/12/2026)
  useLayoutEffect(() => {
    const r = racine.current, th = r && r.querySelector('thead th'); if (!th) return undefined;
    const poser = () => r.style.setProperty('--tb-entete-h', th.offsetHeight + 'px');
    poser();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(poser); ro.observe(th);
    return () => ro.disconnect();
  }, [zoom.z]);
  const brut = (c, l) => cells[adresse(c, l)] ?? '';
  // cellules citées par la formule en cours de saisie, ou par la cellule-formule sélectionnée : surlignées chacune d'une couleur
  const texteFormule = edit ? edit.texte : (plage.c1 === plage.c2 && plage.l1 === plage.l2 ? brut(sel.c, sel.l) : '');
  const refs = useMemo(() => referencesFormule(texteFormule), [texteFormule]);
  const citees = useMemo(() => cellulesCitees(refs), [refs]);
  const maj = f => setEtat(e => f({ ...e, c: { ...(e.c || {}) } }));

  // ── écriture ──
  const poser = (e, c, l, texte) => {
    const t = String(texte).slice(0, LONG_CELLULE_MAX), a = adresse(c, l);
    if (t.trim() === '') delete e.c[a]; else e.c[a] = t.trim();
    return e;
  };
  const etendre = (e, c, l) => { if (l + 1 > (e.nl || 30)) e.nl = Math.min(LIGNES_MAX, l + 1); if (c + 1 > (e.nc || 8)) e.nc = Math.min(COLONNES_MAX, c + 1); };
  const valider = (texte, c = sel.c, l = sel.l) => {
    const dejaLa = cells[adresse(c, l)] !== undefined;
    if (!dejaLa && String(texte).trim() !== '' && cellulesUtilisees(cells) >= NB_CELLULES_MAX) { setMsg(`La feuille est limitée à ${NB_CELLULES_MAX} cellules remplies.`); setEdit(null); return; }
    maj(e => poser(e, c, l, texte)); setEdit(null);
  };
  const effacerPlage = () => { maj(e => { for (const p of [...plus, plage]) for (let l = p.l1; l <= p.l2; l++) for (let c = p.c1; c <= p.c2; c++) delete e.c[adresse(c, l)]; return e; }); };   // toutes les plages choisies (Ctrl + clic comprises)

  // ── déplacement ──
  const sauter = (i, depuis, max, masquee) => { const sens = i >= depuis ? 1 : -1; let k = Math.max(0, Math.min(max, i)); while (k >= 0 && k <= max && masquee(k)) k += sens; return k < 0 || k > max ? depuis : k; };   // la sélection ne s'arrête pas sur une ligne / colonne masquée
  const aller = (c, l, etendreSel = false) => {
    const cc = sauter(c, sel.c, nc - 1, masqueeC), ll = sauter(l, sel.l, nl - 1, masqueeL);
    setSel({ c: cc, l: ll }); if (!etendreSel) { setAncre({ c: cc, l: ll }); setPlus(p => (p.length ? [] : p)); }
  };
  const fusionnerSel = () => {
    const exacte = fusions.some(z => z[0] === plage.c1 && z[1] === plage.l1 && z[2] === plage.c2 && z[3] === plage.l2);
    if (exacte) { maj(e => { e.m = separer(e.m || [], plage); if (!e.m.length) delete e.m; return e; }); return; }
    if (plage.c1 === plage.c2 && plage.l1 === plage.l2) { setMsg('Sélectionnez au moins deux cellules voisines à fusionner.'); return; }
    maj(e => {
      e.m = fusionner(e.m || [], plage);
      const q = etendrePlage(e.m, plage);
      for (let l = q.l1; l <= q.l2; l++) for (let c = q.c1; c <= q.c2; c++) if (c !== q.c1 || l !== q.l1) delete e.c[adresse(c, l)];   // seul le contenu de la cellule en haut à gauche est gardé
      return e;
    });
    setMsg('');
  };
  const commencer = (c, l, texte, source = 'cellule', saisie = false) => setEdit({ c, l, texte, source, saisie });   // saisie : on a tapé directement dans la cellule (les flèches valident et passent à la voisine, comme dans Excel)

  // ── tri, assistant de fonctions ──
  const zoneUtilisee = () => { let c2 = 0, l2 = 0; for (const a of Object.keys(cells)) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (m) { c2 = Math.max(c2, indiceColonne(m[1])); l2 = Math.max(l2, Number(m[2]) - 1); } } return { c1: 0, l1: 0, c2, l2 }; };
  const zoneTri = () => (plage.l2 > plage.l1 ? plage : zoneUtilisee());
  // ── Grandeur calculée (reprise du grapheur) : dérivée, intégrale, lissage… dans une nouvelle colonne de formules ──
  const [gc, setGc] = useState({ op: 'derivee', y: 1, x: 0, n: 5 });
  const colonnesRemplies = () => { const cs = new Set(); for (const a of Object.keys(cells)) { const m = /^([A-Z]+)\d+$/.exec(a); if (m) cs.add(indiceColonne(m[1])); } return [...cs].sort((p, q) => p - q); };
  // En-tête d'une colonne : la case de texte juste au-dessus de son premier nombre (les mesures ne commencent pas forcément à la ligne 1 :
  // titre du TP, consignes ou lignes vides au-dessus). tete = -1 s'il n'y a pas de texte juste au-dessus ; premier = -1 si la colonne n'a aucun nombre.
  const teteDe = c => {
    for (let l = 0; l < nl; l++) {
      const r = res[adresse(c, l)];
      if (r && !r.e && typeof r.v === 'number') { const t = l > 0 ? res[adresse(c, l - 1)] : null; return { tete: t && !t.e && typeof t.v === 'string' && t.v.trim() ? l - 1 : -1, premier: l }; }
    }
    return { tete: -1, premier: -1 };
  };
  const titreDe = c => { const { tete } = teteDe(c); return tete >= 0 ? String(res[adresse(c, tete)].v).trim() : null; };
  // première ligne de calcul pour deux colonnes (y et x) : sous l'en-tête le plus bas des deux, sinon au premier nombre
  const debutCalcul = (...cols) => Math.max(0, ...cols.map(c => { const t = teteDe(c); return t.tete >= 0 ? t.tete + 1 : Math.max(0, t.premier); }));
  const nomCourt = c => { const t = titreDe(c); return t ? t.replace(/\s*\(.*\)\s*$/, '') || nomColonne(c) : nomColonne(c); };
  const uniteDe = c => { const t = titreDe(c), m = t && /\(([^()]*)\)\s*$/.exec(t); return m ? m[1].trim() : ''; };
  // colonnes remplies de la feuille, désignées par leur titre (menus déroulants des axes de l'éditeur de graphique)
  const colonnesFeuille = useMemo(() => {
    const L = [];
    for (let c = 0; c < nc; c++) {
      let der = -1;
      for (let l = 0; l < nl; l++) { const r = res[adresse(c, l)]; if (r && !r.e && r.v !== '' && r.v != null) der = l; }
      const t = teteDe(c);
      if (t.premier < 0 || der < t.premier) continue;
      const debut = t.tete >= 0 ? t.tete : Math.max(0, t.premier - 1);   // plage lue « en-tête compris » : sans en-tête, elle part de la ligne au-dessus du premier nombre
      if (t.tete < 0 && t.premier === 0) continue;   // pas de ligne au-dessus pour l'en-tête : choisir cette colonne dans le tableau
      const nom = t.tete >= 0 ? String(res[adresse(c, t.tete)].v).trim() : `colonne ${nomColonne(c)}`;
      L.push({ plage: `${nomColonne(c)}${debut + 1}:${nomColonne(c)}${der + 1}`, nom });
    }
    return L;
  }, [res, nc, nl]);   // eslint-disable-line react-hooks/exhaustive-deps
  const ouvrirCalculee = () => { const cs = colonnesRemplies(); setGc(g => ({ ...g, y: cs.includes(sel.c) && (sel.c !== cs[0] || cs.length < 2) ? sel.c : cs[1] ?? cs[0] ?? 0, x: cs[0] ?? 0 })); setPanneau('calculee'); };
  const creerCalculee = () => {
    const titre = titreDe(gc.y) !== null || titreDe(gc.x) !== null, l1 = debutCalcul(gc.y, AVEC_X.includes(gc.op) ? gc.x : gc.y);
    let l2 = -1; for (let l = l1; l < LIGNES_MAX; l++) { const r = res[adresse(gc.y, l)]; if (r && typeof r.v === 'number' && !r.e) l2 = l; }
    if (l2 < l1 + 1) { setMsg('La colonne choisie pour y ne contient pas au moins deux nombres.'); return; }
    const cs = colonnesRemplies(), dest = (cs.length ? Math.max(...cs) : -1) + 1;
    if (dest >= COLONNES_MAX) { setMsg('Plus de colonne libre à droite : supprimez une colonne d’abord.'); return; }
    const f = colonneCalculee({ op: gc.op, y: gc.y, x: gc.x, l1, l2, dest, n: gc.n, nomY: nomCourt(gc.y), nomX: nomCourt(gc.x), uniteY: uniteDe(gc.y), uniteX: AVEC_X.includes(gc.op) ? uniteDe(gc.x) : '', ligneTitre: titre });
    discret(() => maj(e => { for (const [a, t] of Object.entries(f)) e.c[a] = t; etendre(e, dest, l2); return e; }));
    setAncre({ c: dest, l: 0 }); setSel({ c: dest, l: l2 }); setPanneau(null);
    setMsg(`Colonne ${nomColonne(dest)} créée : formules recopiées de la ligne ${l1 + 1} à la ligne ${l2 + 1} (cliquez sur une cellule pour lire sa formule).`);
  };
  const ouvrirTri = () => {
    if (panneau === 'tri') { setPanneau(null); return; }
    const z = zoneTri(), texteSeul = c => { const t = cells[adresse(c, z.l1)]; return t !== undefined && t !== '' && Number.isNaN(Number(String(t).replace(',', '.'))) && String(t)[0] !== '='; };
    const nombreDessous = c => { const t = cells[adresse(c, z.l1 + 1)]; return t !== undefined && t !== '' && !Number.isNaN(Number(String(t).replace(',', '.'))); };
    let ent = false; for (let c = z.c1; c <= z.c2; c++) if (texteSeul(c) && nombreDessous(c)) ent = true;
    setTriEnt(ent); setTriCol(sel.c >= z.c1 && sel.c <= z.c2 ? sel.c : z.c1); setTriDecroit(false); setPanneau('tri');
  };
  const appliquerTri = () => {
    const z = zoneTri();
    if (plageFusionnee(fusions, z)) { setMsg('Le tri est impossible : la zone contient des cellules fusionnées. Séparez-les d’abord (bouton « Fusionner / séparer »).'); return; }
    const r = trierPlage({ cells, formats }, res, z, triCol, !triDecroit, triEnt);
    if (!r.change) { setMsg('Rien à trier : les lignes sont déjà dans cet ordre.'); return; }
    setMsg(''); discret(() => setEtat(e => ({ ...e, c: r.cells, f: r.formats }))); setPanneau(null);
    setNote && setNote(`Zone ${adresse(z.c1, z.l1)}:${adresse(z.c2, z.l2)} triée selon la colonne ${nomColonne(triCol)} (${triDecroit ? 'décroissant' : 'croissant'}).`);
  };
  const insererFonction = nom => {
    const t = (nom === 'PI' ? 'PI()' : nom + '(');
    const base = edit && edit.texte.trim()[0] === '=' ? edit.texte : '=';
    setEdit(e => ({ c: e ? e.c : sel.c, l: e ? e.l : sel.l, source: 'barre', texte: base + t }));
    setTimeout(() => barreRef.current && barreRef.current.focus(), 0);
  };

  // ── recopie ──
  const recopier = useCallback((p, cible, direction) => {
    maj(e => {
      e.f = { ...(e.f || {}) };
      const suivre = (cs_, ls, c, l) => { const src = e.f[adresse(cs_, ls)]; if (src) e.f[adresse(c, l)] = { ...src }; else delete e.f[adresse(c, l)]; };
      if (direction === 'bas') {
        const h = p.l2 - p.l1 + 1, fin = Math.min(cible.l, LIGNES_MAX - 1);
        for (let l = p.l2 + 1; l <= fin; l++) for (let c = p.c1; c <= p.c2; c++) { const s = p.l1 + ((l - p.l2 - 1) % h); poser(e, c, l, translaterFormule(e.c[adresse(c, s)] ?? '', 0, l - s)); suivre(c, s, c, l); }
        etendre(e, p.c2, fin);
      } else if (direction === 'haut') {   // la plage est recopiée vers le haut (comme vers le bas, mais en remontant)
        const h = p.l2 - p.l1 + 1, fin = Math.max(cible.l, 0);
        for (let l = p.l1 - 1; l >= fin; l--) for (let c = p.c1; c <= p.c2; c++) { const s = p.l1 + ((((l - p.l1) % h) + h) % h); poser(e, c, l, translaterFormule(e.c[adresse(c, s)] ?? '', 0, l - s)); suivre(c, s, c, l); }
      } else if (direction === 'gauche') {
        const w = p.c2 - p.c1 + 1, fin = Math.max(cible.c, 0);
        for (let c = p.c1 - 1; c >= fin; c--) for (let l = p.l1; l <= p.l2; l++) { const s = p.c1 + ((((c - p.c1) % w) + w) % w); poser(e, c, l, translaterFormule(e.c[adresse(s, l)] ?? '', c - s, 0)); suivre(s, l, c, l); }
      } else {
        const w = p.c2 - p.c1 + 1, fin = Math.min(cible.c, COLONNES_MAX - 1);
        for (let c = p.c2 + 1; c <= fin; c++) for (let l = p.l1; l <= p.l2; l++) { const s = p.c1 + ((c - p.c2 - 1) % w); poser(e, c, l, translaterFormule(e.c[adresse(s, l)] ?? '', c - s, 0)); suivre(s, l, c, l); }
        etendre(e, fin, p.l2);
      }
      return e;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setEtat]);
  const recopierBas = () => {   // Ctrl+D : la première ligne de la sélection est copiée vers le bas jusqu'à la fin de la sélection
    if (plage.l2 === plage.l1) { setMsg('Sélectionnez la cellule à recopier et les cellules situées en dessous, puis recopiez vers le bas.'); return; }
    recopier({ ...plage, l2: plage.l1 }, { c: plage.c2, l: plage.l2 }, 'bas');
  };
  const recopierHaut = () => {   // la dernière ligne de la sélection est copiée vers le haut jusqu'au début de la sélection
    if (plage.l2 === plage.l1) { setMsg('Sélectionnez la cellule à recopier et les cellules situées au-dessus, puis recopiez vers le haut.'); return; }
    recopier({ ...plage, l1: plage.l2 }, { c: plage.c1, l: plage.l1 }, 'haut');
  };
  const recopierGauche = () => {
    if (plage.c2 === plage.c1) { setMsg('Sélectionnez la cellule à recopier et les cellules situées à sa gauche, puis recopiez vers la gauche.'); return; }
    recopier({ ...plage, c1: plage.c2 }, { c: plage.c1, l: plage.l1 }, 'gauche');
  };
  const recopierDroite = () => {
    if (plage.c2 === plage.c1) { setMsg('Sélectionnez la cellule à recopier et les cellules situées à sa droite, puis recopiez vers la droite.'); return; }
    recopier({ ...plage, c2: plage.c1 }, { c: plage.c2, l: plage.l2 }, 'droite');
  };

  // ── souris ──
  useEffect(() => {
    const fin = () => {
      glisse.current = false;
      const r = rempRef.current; rempRef.current = null;
      if (r) {
        const p = bornesPlage(ancre, sel), dl = r.cible.l - p.l2, dc = r.cible.c - p.c2, dh = p.l1 - r.cible.l, dg = p.c1 - r.cible.c, m = Math.max(dl, dc, dh, dg);
        if (m > 0 && dl === m) { recopier(p, { c: p.c2, l: r.cible.l }, 'bas'); setAncre({ c: p.c1, l: p.l1 }); setSel({ c: p.c2, l: Math.min(r.cible.l, LIGNES_MAX - 1) }); }
        else if (m > 0 && dc === m) { recopier(p, { c: r.cible.c, l: p.l2 }, 'droite'); setAncre({ c: p.c1, l: p.l1 }); setSel({ c: Math.min(r.cible.c, COLONNES_MAX - 1), l: p.l2 }); }
        else if (m > 0 && dh === m) { recopier(p, { c: p.c1, l: r.cible.l }, 'haut'); setAncre({ c: p.c1, l: Math.max(r.cible.l, 0) }); setSel({ c: p.c2, l: p.l2 }); }
        else if (m > 0) { recopier(p, { c: r.cible.c, l: p.l1 }, 'gauche'); setAncre({ c: Math.max(r.cible.c, 0), l: p.l1 }); setSel({ c: p.c2, l: p.l2 }); }
        setRemplissage(null);
      }
    };
    window.addEventListener('mouseup', fin);
    return () => window.removeEventListener('mouseup', fin);
  }, [ancre, sel, recopier]);
  // Sélection à la souris : si le pointeur touche le bas (ou le haut) de l'écran, ou sort de la feuille, la page puis la feuille défilent toutes seules
  useEffect(() => {
    let pos = null, minuteur = null, feuille = null;
    const bouge = ev => { pos = { x: ev.clientX, y: ev.clientY }; };
    const defilable = el => { while (el && el !== document.body && el !== document.documentElement) { const cs = getComputedStyle(el); if ((el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(cs.overflowY)) || (el.scrollWidth > el.clientWidth + 2 && /(auto|scroll)/.test(cs.overflowX))) return el; el = el.parentElement; } return null; };
    const tic = () => {
      if ((!glisse.current && !rempRef.current) || !pos) return;
      const marge = 56, h = window.innerHeight, w = window.innerWidth, pas = d => Math.max(6, Math.min(28, Math.round(d / 2)));
      if (pos.y > h - marge) window.scrollBy(0, pas(pos.y - (h - marge)));
      else if (pos.y < marge) window.scrollBy(0, -pas(marge - pos.y));
      let x = Math.min(Math.max(pos.x, 2), w - 2), y = Math.min(Math.max(pos.y, 2), h - 2);
      if (feuille && feuille.isConnected) {   // la feuille a sa propre barre de défilement : on la fait avancer tant que le pointeur est près ou au-delà de son bord
        const r = feuille.getBoundingClientRect();
        if (pos.y > r.bottom - 24) feuille.scrollTop += pas(pos.y - (r.bottom - 24)); else if (pos.y < r.top + 24) feuille.scrollTop -= pas(r.top + 24 - pos.y);
        if (pos.x > r.right - 24) feuille.scrollLeft += pas(pos.x - (r.right - 24)); else if (pos.x < r.left + 24) feuille.scrollLeft -= pas(r.left + 24 - pos.x);
        x = Math.min(Math.max(x, r.left + 30), r.right - 6); y = Math.min(Math.max(y, r.top + 30), r.bottom - 6);   // la case visée reste dans la feuille
      }
      const el = document.elementFromPoint(x, y), zone = el && el.closest && el.closest('td[data-tl]');
      if (zone && rempRef.current) { const c = Number(zone.getAttribute('data-tc')), l = Number(zone.getAttribute('data-tl')), cb = rempRef.current.cible; if (cb.c !== c || cb.l !== l) { rempRef.current = { cible: { c, l } }; setRemplissage(rempRef.current); } }
      else if (zone) setSel(s => { const c = Number(zone.getAttribute('data-tc')), l = Number(zone.getAttribute('data-tl')); return s && s.c === c && s.l === l ? s : { c, l }; });
    };
    const demarre = ev => { const td = ev.target && ev.target.closest && ev.target.closest('td[data-tl]'); if (!td) return; feuille = defilable(td.parentElement); if (!minuteur) minuteur = setInterval(tic, 40); };
    window.addEventListener('mousemove', bouge); window.addEventListener('mousedown', demarre, true);
    return () => { window.removeEventListener('mousemove', bouge); window.removeEventListener('mousedown', demarre, true); clearInterval(minuteur); };
  }, []);
  // Écran tactile : pas de glisser pour sélectionner une zone → bouton « Étendre la sélection » (touchez la 1re case, activez, touchez la dernière)
  const [modeZone, setModeZone] = useState(false);
  const [tactile] = useState(() => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 760));
  const surMousedown = (ev, c, l) => {
    if (ev.button !== 0) return;
    if (edit && edit.source === 'cellule' && edit.c === c && edit.l === l && ev.target.closest && ev.target.closest('.tb-cc-cel')) return;   // clic DANS le champ en cours de saisie : on place le curseur, on ne quitte pas l'édition
    setSelG(null);
    if (edit) {
      const finit = /[=+\-*/^(;:%&<>,]$/.test(edit.texte.trim()) && edit.texte.trim()[0] === '=';
      if (finit) { ev.preventDefault(); setEdit(e => ({ ...e, texte: e.texte + adresse(c, l) })); return; }   // on pointe une cellule dans la formule
      valider(edit.texte, edit.c, edit.l);
    }
    if (ev.shiftKey || (modeZone && ancre)) setSel({ c, l });   // Maj, ou « Étendre » activé au doigt : la case touchée devient le coin opposé de la zone
    else if (ev.ctrlKey || ev.metaKey) { setPlus(p => [...p, plage]); setSel({ c, l }); setAncre({ c, l }); glisse.current = true; }   // Ctrl : on ajoute une plage à la sélection
    else { if (plus.length) setPlus([]); setSel({ c, l }); setAncre({ c, l }); glisse.current = true; }
    racine.current?.focus();
  };
  const surEnter = (c, l) => { if (rempRef.current) { rempRef.current = { cible: { c, l } }; setRemplissage(rempRef.current); } else if (glisse.current) setSel({ c, l }); };

  // ── clavier (hors édition) ──
  const surClavier = ev => {
    if (edit) return;
    if (ev.target !== racine.current) return;
    const maj_ = ev.shiftKey, ctrl = ev.ctrlKey || ev.metaKey;
    const k = ev.key;
    const dep = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
    if (dep) { ev.preventDefault(); const z = fusionDe(fusions, sel.c, sel.l); aller((dep[0] > 0 && z ? z[2] : sel.c) + dep[0], (dep[1] > 0 && z ? z[3] : sel.l) + dep[1], maj_); return; }
    if (k === 'Tab') { ev.preventDefault(); const z = fusionDe(fusions, sel.c, sel.l); aller((!maj_ && z ? z[2] : sel.c) + (maj_ ? -1 : 1), sel.l); return; }
    if (k === 'Enter' || k === 'F2') { ev.preventDefault(); if (k === 'F2' || !maj_) commencer(sel.c, sel.l, brut(sel.c, sel.l)); else aller(sel.c, sel.l - 1); return; }
    if (k === 'Escape' && plus.length) { ev.preventDefault(); setPlus([]); return; }
    if (k === 'Delete' || k === 'Backspace') { ev.preventDefault(); effacerPlage(); return; }
    if (ctrl && maj_ && (k === 'v' || k === 'V')) { valeursSeules.current = true; setTimeout(() => { valeursSeules.current = false; }, 1500); return; }   // le navigateur déclenche ensuite le collage
    if (ctrl && (k === 'e' || k === 'E')) { ev.preventDefault(); fixer('al', formatActif('al') === 'c' ? null : 'c'); return; }   // Ctrl+E ou Ctrl+Maj+E : centrer
    if (ctrl && maj_ && (k === 'l' || k === 'L')) { ev.preventDefault(); fixer('al', 'g'); return; }
    if (ctrl && maj_ && (k === 'r' || k === 'R')) { ev.preventDefault(); fixer('al', 'd'); return; }
    if (ctrl && ev.altKey && (k === '=' || k === '+')) { ev.preventDefault(); insSup('l', 'avant'); return; }      // Ctrl+Alt+= : insérer des lignes
    if (ctrl && ev.altKey && k === '-') { ev.preventDefault(); insSup('l', 'suppr'); return; }     // Ctrl+Alt+- : supprimer les lignes
    if (ctrl && k === ' ') { ev.preventDefault(); setAncre({ c: plage.c1, l: 0 }); setSel({ c: plage.c2, l: nl - 1 }); return; }   // Ctrl+Espace : colonne entière
    if (maj_ && !ctrl && k === ' ' && !edit) { ev.preventDefault(); setAncre({ c: 0, l: plage.l1 }); setSel({ c: nc - 1, l: plage.l2 }); return; }   // Maj+Espace : ligne entière
    if (k === 'ContextMenu' || (maj_ && k === 'F10')) { ev.preventDefault(); const r = racine.current?.getBoundingClientRect(); setMenuCtx({ x: (r?.left || 0) + 80, y: (r?.top || 0) + 80 }); return; }
    if (ctrl && (k === 'd' || k === 'D')) { ev.preventDefault(); recopierBas(); return; }
    if (ctrl && (k === 'r' || k === 'R')) { ev.preventDefault(); recopierDroite(); return; }
    if (ctrl && (k === 'b' || k === 'B')) { ev.preventDefault(); basculer('b'); return; }
    if (ctrl && (k === 'i' || k === 'I')) { ev.preventDefault(); basculer('i'); return; }
    if (ctrl && (k === 'u' || k === 'U')) { ev.preventDefault(); basculer('u'); return; }
    if (ctrl && (k === 'a' || k === 'A')) { ev.preventDefault(); setAncre({ c: 0, l: 0 }); setSel({ c: nc - 1, l: nl - 1 }); return; }
    if (!ctrl && !ev.altKey && k.length === 1) { ev.preventDefault(); commencer(sel.c, sel.l, k, 'cellule', true); }
  };
  const copier = ev => {
    if (edit || (ev.target.tagName === 'INPUT')) return;
    // un graphique est sélectionné (cadre bleu) : Ctrl+C copie le GRAPHIQUE (à coller dans le compte rendu, Word, Google Docs…)
    const gC = selG ? graphiques.find(x => x.id === selG) : null;
    if (gC) { copierGraphique(gC, ev); return; }
    // Vers l'extérieur (simulation, autre logiciel) : les VALEURS calculées ; en interne : les formules (gardées dans presse)
    const formules = enTexte(cells, plage), t = enValeurs(cells, res, plage); ev.clipboardData.setData('text/plain', t); ev.preventDefault();
    // aussi en tableau HTML (valeurs affichées et mise en forme) : collé dans le compte rendu, Word ou Google Docs, il arrive en vrai tableau
    try {
      const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      let h = '<table>';
      for (let l = plage.l1; l <= plage.l2; l++) {
        h += '<tr>';
        for (let c = plage.c1; c <= plage.c2; c++) {
          const a = adresse(c, l), f = formats[a] || {}, st = [];
          if (f.b) st.push('font-weight:700'); if (f.i) st.push('font-style:italic'); if (f.u) st.push('text-decoration:underline'); if (f.fg) st.push(`color:${f.fg}`); if (f.bg) st.push(`background-color:${f.bg}`); if (f.al) st.push(`text-align:${{ g: 'left', c: 'center', d: 'right' }[f.al]}`);
          h += `<td${st.length ? ` style="${st.join(';')}"` : ''}>${esc(res[a] ? texteDe(a, res[a]) : '')}</td>`;
        }
        h += '</tr>';
      }
      ev.clipboardData.setData('text/html', h + '</table>');
    } catch { /* texte seul */ }
    const fm = []; for (let l = plage.l1; l <= plage.l2; l++) { const r = []; for (let c = plage.c1; c <= plage.c2; c++) r.push(formats[adresse(c, l)] || null); fm.push(r); }
    presse.current = { texte: t, formules, c1: plage.c1, l1: plage.l1, fm };
  };
  const couper = ev => { if (edit || ev.target.tagName === 'INPUT') return; copier(ev); effacerPlage(); };
  const coller = ev => {
    if (edit || ev.target.tagName === 'INPUT') return;
    const t = ev.clipboardData.getData('text/plain'); if (!t) return; ev.preventDefault();
    const seulesValeurs = valeursSeules.current; valeursSeules.current = false;   // Ctrl+Maj+V : collage spécial « valeurs seules »
    collerTexte(t, seulesValeurs);
  };
  const collerTexte = (t, seulesValeurs) => {
    const interne = !seulesValeurs && presse.current && presse.current.texte === t.replace(/\n$/, '') ? presse.current : null;
    const grille = decouperColle(interne ? interne.formules : t);
    const c0 = plage.c1, l0 = plage.l1;
    if (c0 + Math.max(...grille.map(r => r.length)) > COLONNES_MAX || l0 + grille.length > LIGNES_MAX) setMsg('Une partie des données collées dépasse la taille maximale de la feuille (26 colonnes, 1000 lignes) : elle est ignorée.');
    maj(e => {
      e.f = { ...(e.f || {}) };
      grille.forEach((r, i) => r.forEach((x, j) => {
        const c = c0 + j, l = l0 + i; if (c >= COLONNES_MAX || l >= LIGNES_MAX) return;
        const texte = interne ? translaterFormule(x, c0 - interne.c1, l0 - interne.l1) : x;
        if (interne) { const f0 = interne.fm[i]?.[j]; e.f = e.f || {}; if (f0) e.f[adresse(c, l)] = { ...f0 }; else delete e.f[adresse(c, l)]; }
        if (!(e.c[adresse(c, l)] === undefined && cellulesUtilisees(e.c) >= NB_CELLULES_MAX)) poser(e, c, l, texte);
      }));
      etendre(e, Math.min(COLONNES_MAX - 1, c0 + Math.max(...grille.map(r => r.length)) - 1), Math.min(LIGNES_MAX - 1, l0 + grille.length - 1));
      return e;
    });
    setAncre({ c: c0, l: l0 }); setSel({ c: Math.min(COLONNES_MAX - 1, c0 + Math.max(...grille.map(r => r.length)) - 1), l: Math.min(LIGNES_MAX - 1, l0 + grille.length - 1) });
  };

  // ── insérer / supprimer des lignes ou des colonnes (autant que la sélection en compte) ──
  const insSup = (axe, ou) => {
    const nL = plage.l2 - plage.l1 + 1, nC = plage.c2 - plage.c1 + 1, n = axe === 'l' ? nL : nC;
    const pos = axe === 'l' ? (ou === 'apres' ? plage.l2 + 1 : plage.l1) : (ou === 'apres' ? plage.c2 + 1 : plage.c1);
    if (ou === 'suppr') {
      if (axe === 'l' && n >= nl) { setMsg('Impossible de supprimer toutes les lignes de la feuille.'); return; }
      if (axe === 'c' && n >= nc) { setMsg('Impossible de supprimer toutes les colonnes de la feuille.'); return; }
    } else {
      const lim = axe === 'l' ? LIGNES_MAX : COLONNES_MAX, dim = axe === 'l' ? nl : nc;
      if (dim + n > lim) { setMsg(`La feuille est limitée à ${lim} ${axe === 'l' ? 'lignes' : 'colonnes'} : supprimez-en d’abord.`); return; }
    }
    discret(() => setEtat(e => insererSupprimer({ ...e, nl: e.nl ?? nl, nc: e.nc ?? nc }, axe, pos, ou === 'suppr' ? -n : n)));
    if (ou === 'apres') { if (axe === 'l') { setAncre({ c: plage.c1, l: plage.l2 + 1 }); setSel({ c: plage.c2, l: plage.l2 + n }); } else { setAncre({ c: plage.c2 + 1, l: plage.l1 }); setSel({ c: plage.c2 + n, l: plage.l2 }); } }
    setMenuCtx(null);
  };
  const [menuCtx, setMenuCtx] = useState(null);
  useEffect(() => {
    if (!menuCtx) return undefined;
    const fermer = ev => { if (ev.type === 'keydown' && ev.key !== 'Escape') return; if (ev.target?.closest?.('[data-menu-contextuel]')) return; setMenuCtx(null); };
    document.addEventListener('mousedown', fermer); document.addEventListener('keydown', fermer); window.addEventListener('scroll', fermer, true);
    return () => { document.removeEventListener('mousedown', fermer); document.removeEventListener('keydown', fermer); window.removeEventListener('scroll', fermer, true); };
  }, [menuCtx]);
  const collerDepuisMenu = async seulesValeurs => {
    setMenuCtx(null);
    try { const t = await navigator.clipboard.readText(); if (t) collerTexte(t, seulesValeurs); }
    catch { setMsg(`Le navigateur n’autorise pas le collage depuis ce menu : utilisez ${seulesValeurs ? 'Ctrl+Maj+V' : 'Ctrl+V'} (Cmd sur Mac).`); }
  };
  const copierDepuisMenu = async couperAussi => {
    setMenuCtx(null);
    const formules = enTexte(cells, plage), t = enValeurs(cells, res, plage);
    const fm = []; for (let l = plage.l1; l <= plage.l2; l++) { const r = []; for (let c = plage.c1; c <= plage.c2; c++) r.push(formats[adresse(c, l)] || null); fm.push(r); }
    try { await navigator.clipboard.writeText(t); presse.current = { texte: t, formules, c1: plage.c1, l1: plage.l1, fm }; if (couperAussi) effacerPlage(); }
    catch { setMsg(`Le navigateur n’autorise pas la copie depuis ce menu : utilisez ${couperAussi ? 'Ctrl+X' : 'Ctrl+C'}.`); }
  };

  // ── mise en forme (appliquée à toute la plage sélectionnée) ──
  const formatActif = cle => formats[adresse(sel.c, sel.l)]?.[cle];
  const appliquer = fn => {
    maj(e => {
      const f = { ...(e.f || {}) };
      for (let l = plage.l1; l <= plage.l2; l++) for (let c = plage.c1; c <= plage.c2; c++) {
        const a = adresse(c, l), n = fn(f[a] ? { ...f[a] } : {}, c, l, a);
        if (n && Object.keys(n).length) f[a] = n; else delete f[a];
      }
      e.f = f; return e;
    });
    racine.current?.focus();
  };
  const basculer = cle => { const actif = !!formatActif(cle); appliquer(o => { if (actif) delete o[cle]; else o[cle] = 1; return o; }); };
  const modeDebordement = mode => appliquer(o => { delete o.r; delete o.t; if (mode === 'renvoi') o.r = 1; if (mode === 'tronque') o.t = 1; return o; });
  const fixer = (cle, valeur) => appliquer(o => { if (valeur === null || valeur === undefined) delete o[cle]; else o[cle] = valeur; return o; });
  const bordures = mode => appliquer((o, c, l) => {
    let bd = o.bd || '';
    const ajouter = k => { if (!bd.includes(k)) bd += k; };
    if (mode === 'aucune') bd = '';
    else if (mode === 'toutes') bd = 'hbgd';
    else if (mode === 'exterieur') { if (l === plage.l1) ajouter('h'); if (l === plage.l2) ajouter('b'); if (c === plage.c1) ajouter('g'); if (c === plage.c2) ajouter('d'); }
    else if (mode === 'haut') { if (l === plage.l1) ajouter('h'); } else if (mode === 'bas') { if (l === plage.l2) ajouter('b'); }
    else if (mode === 'gauche') { if (c === plage.c1) ajouter('g'); } else if (mode === 'droite') { if (c === plage.c2) ajouter('d'); }
    if (bd) o.bd = bd; else delete o.bd;
    return o;
  });
  const decimales = delta => appliquer((o, c, l, a) => {
    const r = res[a]; if (!r || r.e || typeof r.v !== 'number') return o;
    const base = o.d !== undefined ? o.d : nbDecimales(texteDe(a, r));
    o.d = Math.max(0, Math.min(10, base + delta)); return o;
  });
  const enTableau = () => appliquer((o, c, l) => { o.bd = 'hbgd'; if (l === plage.l1 && plage.l2 > plage.l1) { o.b = 1; o.bg = '#dbeafe'; o.al = 'c'; } return o; });
  const effacerFormat = () => appliquer(() => null);

  // ── texte affiché d'une cellule ──
  const texteDe = (a, r, cel = cells, fmt = formats) => {
    if (!r) return '';
    const f = fmt[a];
    if (typeof r.v === 'number' && !r.e && f && f.d !== undefined) return r.v.toFixed(f.d).replace('.', ',').replace(/^-/, '−');
    if (cs === 0 && typeof r.v === 'number' && !r.e && cel[a] && cel[a][0] !== '=') { const sci = notationScientifique(cel[a]); if (sci) return sci.replace(/^-/, '−'); }
    if (cs === 0 && typeof r.v === 'number' && !r.e && cel[a] && cel[a][0] !== '=') return String(cel[a]).trim().replace(/\./g, ',').replace(/^-/, '−');
    return affichage(r, cs);
  };

  // ── édition dans la cellule ──
  useEffect(() => { editCourant.current = edit; }, [edit]);
  useEffect(() => {
    if (!plein) return undefined;
    const f = ev => { if (ev.key === 'Escape' && !editCourant.current) setPlein(false); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [plein]);
  useEffect(() => { if (edit?.source === 'cellule') editRef.current?.focus(); }, [edit?.c, edit?.l, edit?.source]);
  useEffect(() => { if (!edit) racine.current?.focus({ preventScroll: true }); }, [edit]);
  const clavierEdition = ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); const { c, l } = edit; valider(edit.texte, c, l); aller(c, l + (ev.shiftKey ? -1 : 1)); }
    else if (ev.key === 'Tab') { ev.preventDefault(); const { c, l } = edit; valider(edit.texte, c, l); aller(c + (ev.shiftKey ? -1 : 1), l); }
    else if (ev.key === 'Escape') { ev.preventDefault(); setEdit(null); }
    else if (edit.source === 'cellule' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !edit.texte.startsWith('=')) {
      // flèches : valider la cellule et passer à la voisine (haut / bas toujours ; gauche / droite quand on vient de taper la valeur, sinon elles déplacent le curseur dans le texte)
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key];
      if (d && (d[0] === 0 || edit.saisie)) { ev.preventDefault(); const { c, l } = edit; valider(edit.texte, c, l); aller(c + d[0], l + d[1]); }
    }
  };

  // ── barre de formule ──
  const contenuBarre = edit ? edit.texte : brut(sel.c, sel.l);

  // ── dimensions ──
  const ajouterLignes = () => maj(e => { e.nl = Math.min(LIGNES_MAX, (e.nl || 30) + 20); return e; });
  const ajouterColonne = () => maj(e => { e.nc = Math.min(COLONNES_MAX, (e.nc || 8) + 1); return e; });
  // ── import d'un fichier (Excel, LibreOffice, CSV) : voir tableurImport.js ──
  const [impo, setImpo] = useState(null), [occupeImport, setOccupeImport] = useState(false);
  const fichierRef = useRef(null);
  const appliquerImport = (feuillesChoisies, format, avertissements, mode) => {
    if (mode === 'remplacer' && !classeurVide && !window.confirm('Remplacer tout le contenu actuel du classeur par celui du fichier ? (Vous pourrez annuler avec « ↶ Annuler ».)')) return;
    const { perdues, trop } = importerClasseur(feuillesChoisies.map(x => ({ nom: x.nom, c: x.c, f: x.f, nl: x.nl, nc: x.nc, w: x.w, m: x.m })), mode);
    setSel({ c: 0, l: 0 }); setAncre({ c: 0, l: 0 }); setImpo(null); setMsg('');
    const somme = k => feuillesChoisies.reduce((t, x) => t + x.info[k], 0), pl = n => (n > 1 ? 's' : '');
    const bilan = [feuillesChoisies.length === 1
      ? `Importé (${format}) : feuille « ${feuillesChoisies[0].nom} », ${feuillesChoisies[0].info.lignes} ligne${pl(feuillesChoisies[0].info.lignes)} × ${feuillesChoisies[0].info.colonnes} colonne${pl(feuillesChoisies[0].info.colonnes)}`
      : `Importé (${format}) : ${feuillesChoisies.length} onglets (${feuillesChoisies.map(x => `« ${x.nom} »`).join(', ')})`];
    if (somme('formulesGardees')) bilan.push(`${somme('formulesGardees')} formule${pl(somme('formulesGardees'))} conservée${pl(somme('formulesGardees'))}`);
    if (somme('formulesEnValeurs')) bilan.push(`${somme('formulesEnValeurs')} formule${pl(somme('formulesEnValeurs'))} que le tableur ne sait pas calculer (ou qui donnaient un autre résultat) remplacée${pl(somme('formulesEnValeurs'))} par leur valeur`);
    const av = [...avertissements];
    if (perdues) av.push(`Un classeur est limité à ${K.ONGLETS_MAX} onglets : ${perdues} onglet${pl(perdues)} du fichier n’${perdues > 1 ? 'ont' : 'a'} pas été repris.`);
    if (trop) av.push('Le classeur devient très volumineux : il risque de ne plus pouvoir être enregistré dans votre compte. Supprimez des onglets ou des données inutiles.');
    setNote(bilan.join(' · ') + '.' + (av.length ? ' ⚠ ' + av.join(' ') : ''));
  };
  const importer = async fichier => {
    if (!fichier) return;
    setMsg(''); setNote(''); setOccupeImport(true);
    try {
      const lu = await lireFichier(fichier);
      if (lu.feuilles.length > 1 || !classeurVide) setImpo({ ...lu, choix: 'toutes', mode: classeurVide ? 'remplacer' : 'ajouter' }); else appliquerImport(lu.feuilles, lu.format, lu.avertissements, 'remplacer');
    } catch (e) { setMsg(e.message || 'Ce fichier n’a pas pu être lu.'); }
    setOccupeImport(false);
  };
  const toutEffacer = () => { if (window.confirm('Effacer toute la feuille affichée, graphiques compris ? (Les autres onglets ne sont pas touchés ; « Annuler » rétablit.)')) setEtat(() => vide()); };

  // ── envoi vers le grapheur ──
  // Zone sélectionnée → tableau à insérer dans le traitement de texte (passerelle.js) ; la première ligne est un en-tête si elle ne contient que du texte
  // Zone de travail pour le grapheur et le rapport : la sélection s'il y en a une (plusieurs cellules), sinon toute la zone remplie
  const zoneUtile = () => {
    if (plage.c2 > plage.c1 || plage.l2 > plage.l1) return plage;
    let c2 = -1, l2 = -1;
    for (const a of Object.keys(cells)) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (!m) continue; c2 = Math.max(c2, indiceColonne(m[1])); l2 = Math.max(l2, Number(m[2]) - 1); }
    return c2 < 0 ? null : { c1: 0, l1: 0, c2, l2 };
  };
  // Zone → lignes d'un tableau de texte (la première ligne est un en-tête si elle ne contient que du texte)
  const lignesZone = p => {
    const rows = [];
    for (let l = p.l1; l <= p.l2; l++) { const r = []; for (let c = p.c1; c <= p.c2; c++) { const a = adresse(c, l); r.push(res[a] ? texteDe(a, res[a]) : ''); } rows.push(r); }
    let ent = rows.length > 1;
    for (let c = p.c1; c <= p.c2; c++) { const a = adresse(c, p.l1); if (brut(c, p.l1) === '' || typeof res[a]?.v === 'number' || res[a]?.e) ent = false; }
    // mise en forme reprise dans le compte rendu : gras, italique, souligné, couleurs des cases ; alignement d'une colonne quand toutes ses cases remplies ont le même
    const st = {}, al = [];
    for (let l = p.l1; l <= p.l2; l++) for (let c = p.c1; c <= p.c2; c++) {
      const f = formats[adresse(c, l)]; if (!f) continue;
      const x = {}; if (f.b) x.b = 1; if (f.i) x.i = 1; if (f.u) x.u = 1; if (f.fg) x.fg = f.fg; if (f.bg) x.bg = f.bg;
      if (Object.keys(x).length) st[`${l - p.l1},${c - p.c1}`] = x;
    }
    for (let c = p.c1; c <= p.c2; c++) {
      const vus = new Set();
      for (let l = p.l1 + (ent ? 1 : 0); l <= p.l2; l++) if (brut(c, l) !== '') vus.add((formats[adresse(c, l)] || {}).al || '');
      al.push(vus.size === 1 ? [...vus][0] || 'c' : 'c');
    }
    const r = { rows, ent, ca: al.join('') };
    if (Object.keys(st).length) r.st = st;
    return r;
  };
  const cr = useCompteRendu();
  const versRapport = () => {
    const gSel = cr && selG ? graphiques.find(x => x.id === selG) : null;
    if (gSel) { actionGraphique(gSel, 'rapport'); return; }   // un graphique est sélectionné : c'est lui qu'on ajoute
    const p = zoneUtile();
    if (!p) { setMsg(cr ? 'Le tableau est vide : il n’y a rien à ajouter au compte rendu.' : 'Le tableau est vide : il n’y a rien à envoyer au compte rendu.'); return; }
    if ((p.l2 - p.l1 + 1) > 60 || (p.c2 - p.c1 + 1) > 12) { setMsg('Un tableau inséré dans le texte est limité à 60 lignes et 12 colonnes : sélectionnez une zone plus petite.'); return; }
    const t = lignesZone(p), { rows, ent } = t, z = `${adresse(p.c1, p.l1)}:${adresse(p.c2, p.l2)}`;
    const nom = ent ? `Tableau : ${rows[0].filter(Boolean).join(', ')}` : `Tableau ${z}`;
    if (cr) { setMsg(''); cr.ajouter({ f: { k: 'tab', ...t }, src: { s: ongletId, z, e: empreinte(JSON.stringify(rows)) }, nom }); return; }
    const q = deposerFigure({ k: 'tab', ...t }, `Tableau ${z}`);
    if (!q.ok) { setMsg(q.raison === 'vide' ? 'La zone sélectionnée est vide.' : 'Impossible de garder le tableau pour le compte rendu (stockage du navigateur indisponible).'); return; }
    setMsg(''); setNote('');
    demanderInsertionAuto(q.id); if (ouvrirOnglet('texte', null)) effacerInsertionAuto();   // le traitement de texte s'ouvre (nouvel onglet, qui a reçu la demande) et pose le tableau à la fin du document
  };
  // ── Graphiques posés sur la feuille (comme dans Google Sheets) ; données et calculs : tableurGraphiques.js ──
  const graphiques = useMemo(() => etat.gx || [], [etat.gx]);
  const calcs = useMemo(() => Object.fromEntries(graphiques.map(g => [g.id, calculerGraphique(g, res)])), [graphiques, res]);
  const gEdite = graphiques.find(g => g.id === edG) || null;
  const majG = (id, p) => setEtat(e => ({ ...e, gx: (e.gx || []).map(g => (g.id === id ? { ...g, ...(typeof p === 'function' ? p(g) : p) } : g)) }));
  const fermerEditeur = () => { setEdG(null); setChoixG(null); setBornesG(null); };
  // Vue d'analyse (ordinateur) : le graphique en cours de modification s'affiche EN GRAND à côté du tableau, avec son éditeur dessous :
  // données, courbe, modèle et résidus sur un seul écran (demande de Nils : fusion du grapheur dans le tableur)
  const [vueAnalyse, setVueAnalyse] = useEtatPersistant('tableur-vue-analyse-v1', true);
  const [ecranLarge, setEcranLarge] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1100);
  useEffect(() => { const f = () => setEcranLarge(window.innerWidth >= 1100); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const lateralRef = useRef(null), [largeLat, setLargeLat] = useState(560);
  // largeur du panneau de l'éditeur de graphique, réglable en tirant son bord gauche (mémorisée sur cet appareil) ; null = largeur par défaut
  const [largPanneau, setLargPanneau] = useState(() => { try { const v = Number(window.localStorage.getItem('tableur-largeur-panneau-v1')); return v >= 320 ? v : null; } catch { return null; } });
  // panneaux d'outils (grandeur calculée, fonctions, tri…) : largeur réglable elle aussi, mémorisée à part (ils sont plus étroits par défaut)
  const [largOutil, setLargOutil] = useState(() => { try { const v = Number(window.localStorage.getItem('tableur-largeur-outil-v1')); return v >= 320 ? v : null; } catch { return null; } });
  const outilLarge = !!(panneau && ecranLarge);
  const cleLarg = outilLarge ? 'tableur-largeur-outil-v1' : 'tableur-largeur-panneau-v1', setLarg = outilLarge ? setLargOutil : setLargPanneau, larg = outilLarge ? largOutil : (gEdite && !panneau ? largPanneau : null);
  const tirerPanneau = ev => {
    const el = lateralRef.current, zone = el && el.parentElement && el.parentElement.parentElement; if (!el || !zone) return;
    ev.preventDefault(); ev.stopPropagation();
    const droite = el.getBoundingClientRect().right, maxi = Math.max(360, zone.getBoundingClientRect().width - 280);
    let w = null;
    const bouger = e => { w = Math.round(Math.min(maxi, Math.max(320, droite - e.clientX))); setLarg(w); };
    const fin = () => { window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', fin); try { if (w) window.localStorage.setItem(cleLarg, String(w)); } catch { /* sans mémorisation */ } };
    window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', fin);
  };
  const docke = !!(gEdite && !panneau && (vueAnalyse || !ecranLarge));   // sur téléphone, le graphique suit toujours ses réglages (sinon le panneau le cache)
  useEffect(() => {
    if (!docke || !lateralRef.current || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setLargeLat(Math.round(e.contentRect.width))); ro.observe(lateralRef.current); return () => ro.disconnect();
  }, [docke]);
  const insererGraphique = () => {
    setMsg(''); setToast(null); setPanneau(null);
    const zones = [...plus, plage], multi = plus.length > 0;   // Ctrl + clic : colonnes non voisines, dans l'ordre choisi (la 1re sert d'abscisse)
    let z = multi ? { c1: Math.min(...zones.map(q => q.c1)), l1: Math.min(...zones.map(q => q.l1)), c2: Math.max(...zones.map(q => q.c2)), l2: Math.max(...zones.map(q => q.l2)) } : (plage.c2 > plage.c1 || plage.l2 > plage.l1) ? plage : zoneUtile();
    const auto = !multi && z !== plage;
    if (z && auto) {   // rien de sélectionné : toute la zone remplie, mais à partir des en-têtes (un titre ou des lignes au-dessus des mesures ne sont pas des en-têtes)
      const debuts = []; for (let c = z.c1; c <= z.c2; c++) { const t = teteDe(c); if (t.premier >= 0) debuts.push(t.tete >= 0 ? t.tete : t.premier); }
      if (debuts.length) z = { ...z, l1: Math.min(...debuts) };
    }
    let pos = { x: 60, y: 40 };
    const zoneEl = racine.current;
    if (zoneEl && z) {   // à droite des données, comme dans Google Sheets
      const cDroite = Math.max(z.c2, zoneUtilisee().c2) + 1;   // à droite de toutes les données, pour ne pas les cacher
      const td = zoneEl.querySelector(`td[aria-label="${adresse(Math.min(nc - 1, cDroite), z.l1)}"]`), zr = zoneEl.getBoundingClientRect();
      if (td) { const r = td.getBoundingClientRect(); pos = { x: Math.max(0, Math.round((r.left - zr.left + zoneEl.scrollLeft) / zoom.z + 12)), y: Math.max(0, Math.round((r.top - zr.top + zoneEl.scrollTop) / zoom.z)) }; }
    }
    const g = multi ? graphiqueDepuisZones(zones, res, pos) : z ? graphiqueDepuisSelection(z, res, pos, { auto }) : graphiqueDepuisSelection({ c1: 0, l1: 0, c2: 0, l2: 0 }, {}, pos);
    if (zoneEl && zoneEl.clientWidth < 560) { g.w = Math.max(240, Math.round(zoneEl.clientWidth / zoom.z - 56)); g.h = Math.max(200, Math.round(g.w * 0.75)); }   // petit écran : le graphique tient dans la largeur
    discret(() => setEtat(e => ({ ...e, gx: [...(e.gx || []), g] })));
    setPlus([]); setSelG(g.id); setEdG(g.id); setBornesG(null);
    setTimeout(() => { const el = racine.current && racine.current.querySelector(`[data-tb-graphique="${g.id}"]`); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 60);
    setChoixG(!g.px ? 'x' : !g.s.length ? 'nouvelle' : null);
  };
  // Choix d'une plage dans le tableau (bouton ▦ de l'éditeur) : appliqué au lâcher d'un cliqué-glissé
  const appliquerChoix = z => {
    if (!gEdite || !choixG && choixG !== 0) return;
    if (z.c1 === z.c2 && z.l1 === z.l2) return;   // un simple clic ne choisit rien
    const cols = Array.from({ length: z.c2 - z.c1 + 1 }, (_, i) => colonneDe(z, z.c1 + i));
    majG(gEdite.id, g => {
      let px = g.px, se = [...(g.s || [])], reste = cols;
      if (choixG === 'u') { if (se[0]) se[0] = { ...se[0], pu: cols[0] }; return { px, s: se }; }   // colonne des incertitudes de la 1re série
      if (choixG === 'x') { px = cols[0]; reste = cols.slice(1); }
      else if (typeof choixG === 'number' && se[choixG]) { se[choixG] = { ...se[choixG], p: cols[0] }; reste = cols.slice(1); }
      else if (String(choixG).startsWith('x:')) { const k = Number(choixG.slice(2)); if (se[k]) se[k] = { ...se[k], px: cols[0], ms: (se[k].ms || []).map(m => ({ ...m, bmin: '', bmax: '' })) }; return { px, s: se }; }   // abscisse propre d'une série
      // « Tracer une autre grandeur » avec deux colonnes dont la première a la même unité que l'axe horizontal (ex. t2 (s) puis A2) :
      // c'est l'abscisse propre de la nouvelle courbe, pas une courbe de plus (deux essais relevés à des instants différents)
      const indice = q => { const m = /^\$?([A-Z]+)/.exec(q || ''); return m ? [...m[1]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : -1; };
      const ux = g.ent && px ? uniteDe(indice(px)) : '';
      if (choixG === 'nouvelle' && reste.length >= 2 && ux && uniteDe(indice(reste[0])) === ux) {
        se = [...se, ...reste.slice(1).map(p => ({ p, px: reste[0], axe: 'g', ms: [] }))].slice(0, SERIES_MAX);
        return { px, s: se };
      }
      se = [...se, ...reste.map(p => ({ p, axe: 'g', ms: [] }))].slice(0, SERIES_MAX);
      return { px, s: se };
    });
    setChoixG(choixG === 'x' && !(gEdite.s || []).length && cols.length === 1 ? 'nouvelle' : null);
  };
  const plageRef = useRef(plage), choixRef = useRef(null);
  useEffect(() => { plageRef.current = plage; choixRef.current = appliquerChoix; });
  const enChoix = choixG !== null && !!gEdite;
  // Colonnes utilisées par le graphique en cours de réglage : marquées « abscisse » / « ordonnée » / « incertitude » dans l'en-tête du tableau
  const rolesCol = useMemo(() => {
    const r = {}; if (!gEdite) return r;
    const poser = (pl, t, couleur) => { const z = lirePlage(pl); if (z && z.c1 === z.c2 && !r[z.c1]) r[z.c1] = { t, couleur }; };
    poser(gEdite.px, 'abscisse', '#d9730d');
    (gEdite.s || []).forEach((x, k) => { poser(x.p, (gEdite.s || []).length > 1 ? `ordonnée ${k + 1}` : 'ordonnée', COULEURS_SERIES[k % COULEURS_SERIES.length]); if (x.px) poser(x.px, `abscisse ${k + 1}`, '#d9730d'); });
    if (gEdite.s && gEdite.s[0] && gEdite.s[0].pu) poser(gEdite.s[0].pu, 'incertitude', '#64748b');
    return r;
  }, [gEdite]);
  useEffect(() => {
    if (!enChoix) return undefined;
    let debut = false;
    const bas = e => { debut = !!(e.target.closest && e.target.closest('.tb-table')); };
    const haut = () => { if (!debut) return; debut = false; setTimeout(() => choixRef.current && choixRef.current(plageRef.current), 40); };
    window.addEventListener('pointerdown', bas, true); window.addEventListener('pointerup', haut, true);
    return () => { window.removeEventListener('pointerdown', bas, true); window.removeEventListener('pointerup', haut, true); };
  }, [enChoix]);
  // Bornes d'un modèle posées au graphique : deux clics (début, fin)
  const attenteBorne = useRef(null);
  // Point de mesure touché sur le graphique : sa cellule (colonne de la grandeur, même ligne) est sélectionnée et montrée dans le tableau
  const colonneSerie = (g, k) => { const c = calcs[g.id], sr = c && c.series[k]; return sr && sr.cy ? sr.cy.col : null; };
  const montrerPoint = (g, k, l) => {
    const c = colonneSerie(g, k); if (c == null) return;
    setSel({ c, l }); setAncre({ c, l }); setPlus([]);
    setTimeout(() => { const td = racine.current && racine.current.querySelector(`td[aria-label="${adresse(c, l)}"]`); if (td && td.scrollIntoView) td.scrollIntoView({ block: 'center', inline: 'nearest' }); }, 0);
  };
  const exclurePoint = (g, k, l, v) => majG(g.id, e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ex: v ? [...new Set([...(x.ex || []), l])] : (x.ex || []).filter(q => q !== l) } : x)) }));
  const effacerPoint = (g, k, l) => { const c = colonneSerie(g, k); if (c != null) maj(e => { delete e.c[adresse(c, l)]; return e; }); };
  // Bornes du modèle en cours de réglage (bouton « Régler sur le graphique ») : deux poignées à faire glisser ; sans bornes, les extrémités des données
  const poigneesDe = g => {
    if (!bornesG || edG !== g.id) return null;
    const [k, j] = bornesG.split(':').map(Number), c = calcs[g.id], sr = c && c.series[k], t = sr && sr.modeles[j];
    if (!sr || !sr.s.x.length || !t) return null;
    const xs = sr.s.x, lo = isFinite(t.pl.lo) ? t.pl.lo : Math.min(...xs), hi = isFinite(t.pl.hi) ? t.pl.hi : Math.max(...xs);
    return { lo, hi, couleur: sr.axe === 'd' ? sr.couleur : t.couleur,
      onChange: (a, b) => majG(g.id, e => ({ s: e.s.map((x, q) => (q === k ? { ...x, ms: (x.ms || []).map((m, r) => (r === j ? { ...m, bmin: ecrireNb(a, 4), bmax: ecrireNb(b, 4) } : m)) } : x)) })) };
  };
  const poserBorne = (g, xv) => {
    if (!bornesG) return;
    const [k, j] = bornesG.split(':').map(Number);
    const ecrireB = (bmin, bmax) => majG(g.id, e => ({ s: e.s.map((x, a) => (a === k ? { ...x, ms: (x.ms || []).map((m, b) => (b === j ? { ...m, bmin, bmax } : m)) } : x)) }));
    if (attenteBorne.current == null) { attenteBorne.current = xv; ecrireB(ecrireNb(xv, 4), ''); }
    else { const a = attenteBorne.current; attenteBorne.current = null; ecrireB(ecrireNb(Math.min(a, xv), 4), ecrireNb(Math.max(a, xv), 4)); setBornesG(null); }
  };
  useEffect(() => { attenteBorne.current = null; }, [bornesG]);
  // Empreinte des données d'un graphique (sans sa position sur la feuille) : sert au tiroir du compte rendu pour proposer « Mettre à jour »
  const empreinteGraphique = g => { const c = calcs[g.id]; return empreinte(JSON.stringify([{ ...g, x: 0, y: 0 }, c && !c.vide ? c.series.map(sr => [sr.cy && sr.cy.nom, sr.s.x, sr.s.y]) : null])); };
  const svgGraphique = id => { const el = zoneOutil().querySelector(`[data-tb-graphique="${id}"] svg`); const t = el ? new XMLSerializer().serializeToString(el) : ''; return t ? compacterSvg(t) : ''; };
  useEffect(() => {
    if (!cr) return;
    cr.verifier(src => {
      if (src.o !== 'tableur' || src.s !== ongletId) return null;   // autre onglet : on ne sait pas
      if (src.z) {
        const m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(src.z); if (!m) return null;
        const p = { c1: indiceColonne(m[1]), l1: Number(m[2]) - 1, c2: indiceColonne(m[3]), l2: Number(m[4]) - 1 };
        const t = lignesZone(p);
        return { e: empreinte(JSON.stringify(t.rows)), fabriquer: () => ({ k: 'tab', ...t }) };
      }
      if (src.g) {
        const g = graphiques.find(x => x.id === src.g); if (!g) return { absent: true };
        if (calcs[g.id]?.vide) return null;
        return { e: empreinteGraphique(g), fabriquer: () => { const svg = svgGraphique(g.id); return svg && svg.length <= SVG_MAX ? { k: 'img', svg } : null; } };
      }
      return null;
    });
  });
  // tout l'outil (feuille et panneau latéral) : le graphique de la vue d'analyse est dans le panneau, pas dans la feuille
  const zoneOutil = () => (racine.current && (racine.current.closest('.tb-racine') || racine.current.parentElement)) || document;
  const actionGraphique = async (g, action) => {
    const calc = calcs[g.id];
    if (action === 'supprimer') {
      discret(() => setEtat(e => ({ ...e, gx: (e.gx || []).filter(x => x.id !== g.id) })));
      if (edG === g.id) fermerEditeur(); setSelG(null); racine.current && racine.current.focus();
      return;
    }
    if (calc.vide) { setMsg('Ce graphique n’a pas encore de données : choisissez l’axe X et une série dans l’éditeur.'); return; }
    // écarts au modèle (graphique des résidus) ou résultats d'un modèle (tableau) : action « rapport-ecarts:k:j » / « rapport-resultats:k:j »
    const mr = /^rapport-(ecarts|resultats):(\d+):(\d+)$/.exec(action);
    if (mr) {
      const [, quoi, k, j] = mr, sr = calc.series[Number(k)], t = sr && sr.modeles[Number(j)];
      if (!t || !t.m) { setMsg('Ce modèle n’a pas de résultat (pas assez de points).'); return; }
      const nomM = `${NOM_MODELE_TABLEUR[t.id] || t.id} de ${sr.cy.nom} en fonction de ${sr.cx.nom}`;
      if (quoi === 'ecarts') {
        // graphique des écarts dessiné hors de la vue (il n'a pas besoin d'être ouvert à l'écran)
        let texte = '';
        try {
          const div = document.createElement('div'), root = createRoot(div);
          flushSync(() => root.render(<Residus s={sr.s} r={sr.s.x.map((xx, i) => sr.s.y[i] - t.m.f(xx))} dedans={t.pl.dedans} sr={t.m.sr} cx={sr.cx} cy={sr.cy} logx={!!g.logx}/>));
          const el = div.querySelector('svg'); texte = el ? new XMLSerializer().serializeToString(el) : ''; root.unmount();
        } catch { texte = ''; }
        if (!texte) { setMsg('Le graphique des écarts n’a pas pu être préparé.'); return; }
        const f = { k: 'img', svg: compacterSvg(texte) }, nom = `Écarts au modèle (${nomM})`;
        if (cr) { cr.ajouter({ f, src: { s: ongletId }, nom }); return; }
        const q = deposerFigure(f, nom); if (!q.ok) { setMsg('Impossible de garder la figure (stockage du navigateur indisponible).'); return; }
        demanderInsertionAuto(q.id); if (ouvrirOnglet('texte', null)) effacerInsertionAuto(); return;
      }
      const { liste } = parametres(t.id, t.m, sr.cx, sr.cy), ui = sr.cy.unite ? ' ' + sr.cy.unite : '';
      const rows = [['Résultat', `Valeur (incertitude-type)`], ...liste.map(p => [p.nom, t.m.ddl === 0 ? `${ecrireNb(p.val, 4)}${p.unite ? ' ' + p.unite : ''}` : ecrireAvecIncertitude(p.val, p.u, p.unite)]),
        ...(t.id !== 'proportionnel' && isFinite(t.m.r2) ? [['R²', ecrireNb(t.m.r2, 5)]] : []), ...(t.m.ddl > 0 ? [['s (dispersion autour du modèle)', `${ecrireNb(t.m.sr, 2)}${ui}`]] : []),
        ['Points utilisés', `${t.pl.sous.x.length} sur ${sr.s.x.length}`]];
      if (cr) { cr.ajouter({ f: { k: 'tab', rows, ent: true }, src: { s: ongletId }, nom: `Résultats : ${nomM}` }); return; }
      setMsg('Choisissez d’abord un compte rendu : menu « Fichier › Envoyer vers un compte rendu… ».'); return;
    }
    if (action === 'copier') { copierGraphique(g, null); return; }
    if (action === 'rapport') {
      const svg = zoneOutil().querySelector(`[data-tb-graphique="${g.id}"] svg`);
      const texte = svg ? new XMLSerializer().serializeToString(svg) : '';
      if (!texte) return;
      if (texte.length > SVG_MAX) { setMsg('Ce graphique est trop détaillé pour être inséré dans le texte.'); return; }
      const nomG = g.titre || `${calc.series.filter(x => x.cy).map(x => x.cy.nom).join(', ')} = f(${calc.cx.nom})`;
      if (cr) { cr.ajouter({ f: { k: 'img', svg: compacterSvg(texte) }, src: { s: ongletId, g: g.id, e: empreinteGraphique(g) }, nom: nomG }); return; }
      const q = deposerFigure({ k: 'img', svg: texte }, g.titre || `Graphique ${nomG}`);
      if (!q.ok) { setMsg('Impossible de garder le graphique (stockage du navigateur indisponible).'); return; }
      demanderInsertionAuto(q.id); if (ouvrirOnglet('texte', null)) effacerInsertionAuto();   // le traitement de texte s'ouvre (nouvel onglet) et pose le graphique à la fin du document
      return;
    }
    if (action === 'imprimer') {
      const svg = racine.current && racine.current.querySelector(`[data-tb-graphique="${g.id}"] svg`);
      if (!svg) return;
      const titre = g.titre || 'Graphique';
      const lignes = lignesResultats(g, calc).map(l => `<div style="color:${l.couleur};${l.fort ? 'font-weight:700' : ''}">${echapper(l.texte)}</div>`).join('');
      const ok = imprimerPage({ titre, corps: `${enteteImpression(titre)}<div class="imp-graphique">${new XMLSerializer().serializeToString(svg)}</div><div class="imp-bloc imp-note">${lignes}</div>` });
      if (!ok) setMsg(MSG_FENETRE_BLOQUEE);
      return;
    }
  };
  // Copier un graphique (Ctrl+C sur le graphique sélectionné, ou menu « Copier ») : collé (Ctrl+V) dans le compte rendu, il redevient une figure
  const copierGraphique = (g, ev) => {
    const calc = calcs[g.id];
    if (!calc || calc.vide) { if (ev) ev.preventDefault(); setMsg('Ce graphique n’a pas encore de données : il n’y a rien à copier.'); return; }
    const svg = zoneOutil().querySelector(`[data-tb-graphique="${g.id}"] svg`);
    const texte = svg ? new XMLSerializer().serializeToString(svg) : '';
    if (!texte || texte.length > SVG_MAX) { if (ev) ev.preventDefault(); setMsg(texte ? 'Ce graphique est trop détaillé pour être copié.' : 'Graphique introuvable : réessayez.'); return; }
    const nomG = g.titre || `${calc.series.filter(x => x.cy).map(x => x.cy.nom).join(', ')} = f(${calc.cx.nom})`;
    setMsg('');
    copierFigure({ k: 'img', svg: compacterSvg(texte) }, nomG, ev).then(ok => {
      if (!ok) { setMsg('Copie impossible dans ce navigateur : utilisez le bouton « Ajouter au compte rendu ».'); return; }
      const t = { copie: true, texte: 'Graphique copié. Dans ton compte rendu, clique où tu veux le placer puis fais Ctrl+V (coller).' };
      setToast(t); setTimeout(() => setToast(x => (x === t ? null : x)), 7000);
    });
  };
  // Impression : la zone utilisée (cellules remplies ou mises en forme), avec la mise en forme ; sans quadrillage, comme dans un vrai tableur
  const imprimer = () => {
    const BORD = { h: 'top', b: 'bottom', g: 'left', d: 'right' };
    const resTous = calculerClasseur(liste), parties = [];
    for (const x of liste) {
      const cel = x.c || {}, fmt = x.f || {}, rx = resTous[cleFeuille(x.nom)];
      let dl = -1, dc = -1;
      for (const a of [...Object.keys(cel), ...Object.keys(fmt)]) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (!m) continue; const c = indiceColonne(m[1]), l = Number(m[2]) - 1; if (cel[a] === undefined && !fmt[a]?.bg && !fmt[a]?.bd) continue; dl = Math.max(dl, l); dc = Math.max(dc, c); }
      if (dl < 0) continue;
      const mx = x.m || [];
      for (const z of mx) if (z[0] <= dc && z[1] <= dl) { dc = Math.max(dc, z[2]); dl = Math.max(dl, z[3]); }
      let t = '<table class="imp-feuille"><tbody>';
      for (let l = 0; l <= dl; l++) {
        if (x.h?.[l] < 0) continue;
        t += '<tr' + (x.h?.[l] > 0 ? ` style="height:${Math.round(x.h[l] * 0.75)}pt"` : '') + '>';
        for (let c = 0; c <= dc; c++) {
          if (estCouverte(mx, c, l) || x.w?.[c] < 0) continue;
          const zf = fusionDe(mx, c, l), sp = zf ? spans(zf) : null;
          const a = adresse(c, l), r = rx[a], fo0 = fmt[a] || {};
          const fo = zf ? { ...fo0, bd: [...new Set([...(fo0.bd || '').split('').filter(k => k === 'h' || k === 'g'), ...(fmt[adresse(c, zf[3])]?.bd?.includes('b') || fo0.bd?.includes('b') ? ['b'] : []), ...(fmt[adresse(zf[2], l)]?.bd?.includes('d') || fo0.bd?.includes('d') ? ['d'] : [])])].join('') } : fo0;
          const st = [];
          if (fo.bg) st.push(`background:${fo.bg}`);
          if (fo.bd) [...fo.bd].forEach(k => BORD[k] && st.push(`border-${BORD[k]}:1.5px solid #0f172a`));
          const al = r?.e ? 'right' : fo.al ? { g: 'left', c: 'center', d: 'right' }[fo.al] : typeof r?.v === 'number' ? 'right' : 'left';
          st.push(`text-align:${al}`);
          if (fo.b) st.push('font-weight:700'); if (fo.ts) st.push(`font-size:${Math.round(fo.ts * 0.75 * 10) / 10}pt`); if (fo.i) st.push('font-style:italic'); if (fo.u) st.push('text-decoration:underline'); if (fo.fg) st.push(`color:${fo.fg}`); if (fo.r) st.push('white-space:normal', 'overflow-wrap:anywhere'); else if (fo.t) st.push('overflow:hidden', 'max-width:' + (x.w?.[c] > 0 ? x.w[c] : 100) + 'px');
          const lg = Number.isFinite(x.w?.[c]) && x.w[c] >= 0 ? Math.round(Math.min(LARGEUR_MAX, Math.max(LARGEUR_MIN, x.w[c]))) : null;   // largeur de colonne réglée dans la feuille
          if (lg && !zf) st.push(`width:${lg}px`, `min-width:${lg}px`, `max-width:${lg}px`, 'overflow:hidden', 'text-overflow:ellipsis');
          t += `<td${sp ? ` colspan="${sp.colSpan}" rowspan="${sp.rowSpan}"` : ''} style="${st.join(';')}">${echapper(texteDe(a, r, cel, fmt))}</td>`;
        }
        t += '</tr>';
      }
      parties.push({ nom: x.nom, html: t + '</tbody></table>' });
    }
    if (!parties.length) { setMsg(liste.length > 1 ? 'Le classeur est vide : rien à imprimer.' : 'La feuille est vide : rien à imprimer.'); return; }
    // graphiques de l'onglet affiché (ceux des autres onglets ne sont pas dessinés à l'écran)
    const figs = racine.current ? [...racine.current.querySelectorAll('[data-tb-graphique]')].map(n => {
      const svg = n.querySelector('svg'); if (!svg) return '';
      const t = n.querySelector('.tb-graph-titre'), r = [...n.querySelectorAll('.tb-graph-res div')].map(d => `<div>${echapper(d.textContent)}</div>`).join('');
      return `<div class="imp-graph">${t ? `<p><b>${echapper(t.textContent)}</b></p>` : ''}${new XMLSerializer().serializeToString(svg)}${r ? `<div class="imp-graph-res">${r}</div>` : ''}</div>`;
    }).filter(Boolean) : [];
    if (figs.length) parties.push({ nom: 'Graphiques', html: figs.join('') });
    const corps = parties.map((q, k) => (liste.length > 1 ? `<h2 class="imp-onglet"${k ? ' style="page-break-before:always"' : ''}>${echapper(q.nom)}</h2>` : '') + q.html).join('');
    const ok = imprimerPage({ titre: 'Tableur', corps: `${enteteImpression('Tableur')}${corps}`,
      styleSup: '.imp-feuille{border-collapse:collapse} .imp-feuille td{min-width:2.2cm;padding:2px 7px;font-size:10.5pt;height:1.35em;border:0;white-space:nowrap} .imp-onglet{font-size:13pt;margin:14px 0 6px} .imp-graph{margin:14px 0;page-break-inside:avoid} .imp-graph svg{max-width:16cm;height:auto} .imp-graph-res{font-size:9.5pt}' });
    if (!ok) setMsg(MSG_FENETRE_BLOQUEE);
  };
  const telechargerCSV = () => {
    let dernierL = 0, dernierC = 0;
    for (const a of Object.keys(cells)) { const m = /^([A-Z]+)(\d+)$/.exec(a); if (!m) continue; dernierL = Math.max(dernierL, Number(m[2])); dernierC = Math.max(dernierC, m[1].length === 1 ? m[1].charCodeAt(0) - 64 : 26 + 1); }
    const L = [];
    for (let l = 0; l < dernierL; l++) { const r = []; for (let c = 0; c < dernierC; c++) { const x = res[adresse(c, l)]; r.push(x ? (x.e ? x.e : typeof x.v === 'number' ? formaterNombre(x.v, 0).replace('−', '-') : `"${String(x.v).replace(/"/g, '""')}"`) : ''); } L.push(r.join(';')); }
    const blob = new Blob(['﻿' + L.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'tableur.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  // ── rendu ──
  const enPlage = (c, l) => (c >= plage.c1 && c <= plage.c2 && l >= plage.l1 && l <= plage.l2) || plus.some(z => c >= z.c1 && c <= z.c2 && l >= z.l1 && l <= z.l2);
  const apercu = remplissage ? (() => {
    const cb = remplissage.cible, dl = cb.l - plage.l2, dc = cb.c - plage.c2, dh = plage.l1 - cb.l, dg = plage.c1 - cb.c, m = Math.max(dl, dc, dh, dg);
    if (m <= 0) return null;
    if (dl === m) return { c1: plage.c1, c2: plage.c2, l1: plage.l2 + 1, l2: cb.l };
    if (dc === m) return { c1: plage.c2 + 1, c2: cb.c, l1: plage.l1, l2: plage.l2 };
    if (dh === m) return { c1: plage.c1, c2: plage.c2, l1: cb.l, l2: plage.l1 - 1 };
    return { c1: cb.c, c2: plage.c1 - 1, l1: plage.l1, l2: plage.l2 };
  })() : null;
  const enApercu = (c, l) => apercu && c >= apercu.c1 && c <= apercu.c2 && l >= apercu.l1 && l <= apercu.l2;
  const rSel = res[adresse(sel.c, sel.l)];
  const selTexte = plage.c1 === plage.c2 && plage.l1 === plage.l2 ? adresse(sel.c, sel.l) : `${adresse(plage.c1, plage.l1)}:${adresse(plage.c2, plage.l2)}`;

  const menusPlace = usePlaceMenus();
  const menus = (
      <div className="tb-menus" role="menubar" aria-label="Menus du tableur">
        <Menu nom="Fichier" icone="📁" aide="Importer, exporter, imprimer">
          <MenuDocContenu/>
          <Item ic="📂" t={occupeImport ? 'Lecture du fichier…' : 'Importer un fichier (Excel, LibreOffice, CSV)…'} off={occupeImport} onClick={() => fichierRef.current && fichierRef.current.click()}/>
          <Item ic="⬇" t="Télécharger en CSV" onClick={telechargerCSV}/>
          {cr ? !cr.lie && <Item ic="📄" t="Envoyer vers un compte rendu…" titre="Choisir (ou créer) le document Texte où ajouter tableaux et graphiques ; le bouton « Ajouter au compte rendu » apparaît ensuite" onClick={() => cr.basculer(true)}/>
            : <Item ic="📄" t="Copier vers un document Texte" titre="Ouvre l’outil Texte et y place le tableau (ou la zone sélectionnée)" onClick={versRapport}/>}
          <Item ic="🖨" t="Imprimer / PDF" onClick={imprimer}/>
          <Titre t="Cet onglet"/>
          <Item ic="🗑" t="Vider cet onglet" onClick={toutEffacer}/>
        </Menu>
        <Menu nom="Insertion" icone="➕" aide="Lignes, colonnes, fonctions">
          <Item ic="📊" t="Graphique (à partir de la sélection)" onClick={insererGraphique}/>
          <Item ic="∂" t="Grandeur calculée (dérivée, intégrale, lissage…)" onClick={ouvrirCalculee}/>
          <Item ic="ƒx" t="Fonctions (liste expliquée)" onClick={() => setPanneau(p => (p === 'fonctions' ? null : 'fonctions'))}/>
          <Item ic="↧" t="Ajouter 20 lignes" off={nl >= LIGNES_MAX} onClick={ajouterLignes}/>
          <Item ic="↦" t="Ajouter une colonne" off={nc >= COLONNES_MAX} onClick={ajouterColonne}/>
        </Menu>
        <Menu nom="Données" icone="📊" aide="Trier, recopier, figer">
          <Item ic="↕" t="Trier la sélection…" onClick={ouvrirTri}/>
          <Item t="Figer la 1re ligne" coche={gel} onClick={() => discret(() => setEtat(e => ({ ...e, g: e.g ? 0 : 1 })))}/>
          <Titre t="Recopier"/>
          <Item ic="↓" t="Vers le bas" kb="Ctrl+D" onClick={recopierBas}/>
          <Item ic="→" t="Vers la droite" kb="Ctrl+R" onClick={recopierDroite}/>
          <Item ic="↑" t="Vers le haut" onClick={recopierHaut}/>
          <Item ic="←" t="Vers la gauche" onClick={recopierGauche}/>
          <Titre t="Sélection"/>
          <Item ic="⌫" t="Effacer le contenu" kb="Suppr" onClick={effacerPlage}/>
        </Menu>
        <Menu nom="Affichage" icone="👁" aide="Chiffres significatifs, largeur des colonnes, plein écran">
          <Item ic={plein ? '⤡' : '⛶'} t={plein ? 'Quitter le plein écran' : 'Plein écran'} kb="Échap" onClick={basculerPlein}/>
          {plein && <Item t="Masquer les outils de mise en forme" coche={sansOutils} onClick={() => setSansOutils(v => !v)}/>}
          <Titre t="Zoom"/>
          <Item ic="🔍+" t="Zoom avant" off={zoom.z >= PALIERS_ZOOM[PALIERS_ZOOM.length - 1]} onClick={zoom.plus}/>
          <Item ic="🔍−" t="Zoom arrière" off={zoom.z <= PALIERS_ZOOM[0]} onClick={zoom.moins}/>
          <Item t="Taille normale (100 %)" coche={zoom.z === 1} onClick={zoom.init}/>
          <Titre t="Chiffres significatifs affichés"/>
          {[0, 2, 3, 4, 5, 6].map(n => <Item key={n} t={n === 0 ? 'Automatique' : `${n} chiffres significatifs`} coche={cs === n} onClick={() => setEtat(e => ({ ...e, cs: n }))}/>)}
          <Titre t="Largeur des colonnes sélectionnées"/>
          {[['Étroite', 60], ['Normale', 0], ['Large', 160], ['Très large', 240]].map(([t, v]) => <Item key={t} ic="↔" t={t} onClick={() => poserLargeur(colsSelection(), v)}/>)}
          <Item ic="◂▸" t="Masquer ces colonnes" onClick={() => poserLargeur(colsSelection(), -1)}/>
          <Titre t="Hauteur des lignes sélectionnées"/>
          {[['Basse', 18], ['Normale', 0], ['Haute', 44], ['Très haute', 72]].map(([t, v]) => <Item key={t} ic="↕" t={t} onClick={() => poserHauteur(ligsSelection(), v)}/>)}
          <Item ic="▴▾" t="Masquer ces lignes" onClick={() => poserHauteur(ligsSelection(), -1)}/>
        </Menu>
        {(plein || docOnglet) && <><Bt titre="Annuler (Ctrl+Z)" on={h.annuler} off={!h.peutAnnuler}><Pic n="undo"/></Bt><Bt titre="Rétablir (Ctrl+Y)" on={h.retablir} off={!h.peutRetablir}><Pic n="redo"/></Bt></>}
        <input ref={fichierRef} type="file" accept={EXTENSIONS} hidden aria-label="Choisir un fichier Excel, LibreOffice ou CSV" onChange={ev => { const x = ev.target.files && ev.target.files[0]; ev.target.value = ''; importer(x); }}/>
      </div>
  );
  // Débordement du texte : un texte plus long que sa cellule passe sur les cellules vides voisines (à droite s'il est aligné à gauche,
  // à gauche s'il est aligné à droite, des deux côtés s'il est centré). Pas de débordement pour un nombre, un renvoi à la ligne ou l'option « Tronquer ».
  const debords = { cases: {}, lignes: {} };
  for (let l = 0; l < nl; l++) for (let c = 0; c < nc; c++) {
    const a = adresse(c, l), r = res[a], fo = formats[a];
    if (!r || r.e || typeof r.v === 'number' || (fo && (fo.r || fo.t)) || masqueeC(c) || masqueeL(l) || fusionDe(fusions, c, l) || estCouverte(fusions, c, l)) continue;
    if (edit && edit.c === c && edit.l === l && edit.source === 'cellule') continue;
    const t = texteDe(a, r); if (t === '') continue;
    const propre = lgReelle(c), besoin = t.length * 7.8 * ((fo && fo.ts) || 14) / 14 + 12, manque = besoin - propre;
    if (manque <= 0) continue;
    const libre = k => !estCouverte(fusions, k, l) && !fusionDe(fusions, k, l) && !cells[adresse(k, l)] && !formats[adresse(k, l)]?.bg;
    const al = (fo && fo.al) || 'g';
    const aller_ = (sens, voulu) => { let k = c, cumul = 0; while (cumul < voulu && k + sens >= 0 && k + sens < nc && libre(k + sens)) { k += sens; cumul += lgReelle(k); } return { k, cumul }; };
    let droite = { k: c, cumul: 0 }, gauche = { k: c, cumul: 0 };
    if (al === 'g') droite = aller_(1, manque);
    else if (al === 'd') gauche = aller_(-1, manque);
    else { gauche = aller_(-1, manque / 2); droite = aller_(1, manque - gauche.cumul); if (droite.cumul < manque - gauche.cumul) gauche = aller_(-1, manque - droite.cumul); }
    if (gauche.k === c && droite.k === c) continue;
    debords.cases[`${c},${l}`] = { g: gauche.cumul, d: droite.cumul, al: { g: 'left', c: 'center', d: 'right' }[al] };
    (debords.lignes[l] = debords.lignes[l] || []).push({ de: gauche.k, a: droite.k });
  }

  return (
    <div className={'gr-racine tb-racine' + (plein ? ' tb-plein' + (sansOutils ? ' tb-sansoutils' : '') : '')} style={{ ...cardStyle, textAlign: 'left' }}>
      <div className="mo-entete">{entete}</div>
      <div className="mo-barres">
      {menusPlace ? createPortal(menus, menusPlace) : menus}
      <div className="tb-format" role="toolbar" aria-label="Mise en forme" onMouseDown={ev => { if (!['SELECT', 'INPUT'].includes(ev.target.tagName)) ev.preventDefault(); }}>
        <Bt titre="Gras (Ctrl+B)" on={() => basculer('b')} actif={!!formatActif('b')} style={{ fontWeight: 900 }}>G</Bt>
        <Bt titre="Italique (Ctrl+I)" on={() => basculer('i')} actif={!!formatActif('i')} style={{ fontStyle: 'italic', fontFamily: 'serif' }}>I</Bt>
        <Bt titre="Souligné (Ctrl+U)" on={() => basculer('u')} actif={!!formatActif('u')} style={{ textDecoration: 'underline' }}>S</Bt>
        <select className="gr-select tb-taille" value={formatActif('ts') || 14} onChange={ev => { const v = Number(ev.target.value); fixer('ts', v === 14 ? null : v); }} aria-label="Taille du texte des cellules sélectionnées" title="Taille du texte des cellules sélectionnées (14 = normale)" data-taille-cellule>
          {TAILLES_CELLULE.map(n => <option key={n} value={n}>{n}</option>)}</select>
        <span className="tb-sep"/>
        {[['g', 'Aligner à gauche'], ['c', 'Centrer'], ['d', 'Aligner à droite']].map(([k, t]) => <Bt key={k} titre={t} on={() => fixer('al', formatActif('al') === k ? null : k)} actif={formatActif('al') === k}><IcAlign k={k}/></Bt>)}
        <Deroulant etiquette={<IcRetour/>} titre="Texte trop long pour la cellule : dépasser, renvoyer à la ligne ou tronquer">
          <div className="tb-liste">
            {[['depasse', 'Dépasser', 'le texte déborde sur les cellules vides voisines'], ['renvoi', 'Renvoyer à la ligne', 'le texte passe sur plusieurs lignes'], ['tronque', 'Tronquer', 'le texte est coupé au bord de la cellule']].map(([k, t, d]) =>
              <button type="button" key={k} onClick={() => modeDebordement(k)} title={d}>{(formatActif('r') ? 'renvoi' : formatActif('t') ? 'tronque' : 'depasse') === k ? '✓ ' : '\u2003'}{t}</button>)}
          </div>
        </Deroulant>
        <Bt titre={fusions.some(z => z[0] === plage.c1 && z[1] === plage.l1 && z[2] === plage.c2 && z[3] === plage.l2) ? 'Séparer les cellules fusionnées' : 'Fusionner les cellules sélectionnées'} on={fusionnerSel} actif={fusions.some(z => z[0] === plage.c1 && z[1] === plage.l1 && z[2] === plage.c2 && z[3] === plage.l2)}><IcFusion separer={fusions.some(z => z[0] === plage.c1 && z[1] === plage.l1 && z[2] === plage.c2 && z[3] === plage.l2)}/></Bt>
        <span className="tb-sep"/>
        <Deroulant etiquette={<IcTexte couleur={formatActif('fg') || '#0f172a'}/>} titre="Couleur du texte">
          <Pastilles couleurs={PALETTE_TEXTE} titre="Couleur du texte" onChoix={c => fixer('fg', c === '#0f172a' ? null : c)}/>
        </Deroulant>
        <Deroulant etiquette={<IcRemplissage couleur={formatActif('bg') || '#fef9c3'}/>} titre="Couleur de fond">
          <Pastilles couleurs={PALETTE_FOND} titre="Couleur de fond" onChoix={c => fixer('bg', c === '#ffffff' ? null : c)}/>
        </Deroulant>
        <Deroulant etiquette={<IcBordures/>} titre="Bordures">
          <div className="tb-liste">
            {[['toutes', 'Toutes les bordures'], ['exterieur', 'Bordure extérieure'], ['haut', 'Bord supérieur'], ['bas', 'Bord inférieur'], ['gauche', 'Bord gauche'], ['droite', 'Bord droit'], ['aucune', 'Aucune bordure']].map(([k, t]) =>
              <button type="button" key={k} onClick={() => bordures(k)}>{t}</button>)}
          </div>
        </Deroulant>
        <span className="tb-sep"/>
        <Bt titre="Moins de décimales" on={() => decimales(-1)}>,0←</Bt>
        <Bt titre="Plus de décimales" on={() => decimales(1)}>,00→</Bt>
        <span className="tb-sep"/>
        <Bt titre="Mettre en tableau : bordures partout, première ligne en gras sur fond bleu" on={enTableau}><Pic n="table"/> Tableau</Bt>
        <Bt titre="Effacer la mise en forme de la sélection (le contenu reste)" on={effacerFormat}><Pic n="x"/> Format</Bt>
      </div>
      <span className="mo-saut" aria-hidden="true"/>
      <div className="mo-droite">
        <button type="button" className="tb-action" onClick={insererGraphique} title="Insérer un graphique à partir des cellules sélectionnées (en-têtes compris)"><Pic n="chartup"/> <span className="tb-lib">Graphique</span></button>
        {tactile && <button type="button" className={'tb-action' + (modeZone ? ' tb-action-on' : '')} aria-pressed={modeZone} onClick={() => setModeZone(m => !m)} data-etendre-selection title="Pour sélectionner plusieurs cases au doigt : touchez la première case, activez ce bouton, puis touchez la dernière case"><Pic n="table"/> <span className="tb-lib">{modeZone ? 'Touchez la dernière case' : 'Étendre la sélection'}</span></button>}
        {cr && <BoutonsCompteRendu onAjouter={versRapport} titre="Ajouter le graphique sélectionné, ou la zone sélectionnée (ou tout le tableau), au compte rendu, sans quitter le tableur"/>}
        <ControleZoom zoom={zoom}/>
        <button type="button" className="tb-bt tb-plein-btn" onClick={basculerPlein} aria-pressed={plein} data-plein-ecran="1" title={plein ? 'Revenir à l’affichage normal (Échap)' : 'Plein écran : travailler en grand, sans rien d’autre (Échap pour revenir)'} aria-label={plein ? 'Quitter le plein écran' : 'Plein écran'}><Pic n={plein ? 'shrink' : 'expand'}/></button>
        <button type="button" className={'tb-bt' + (aide ? ' tb-bt-on' : '')} aria-expanded={aide} onClick={() => setAide(a => !a)} title="Aide du tableur" aria-label="Aide">?</button>
      </div>
      </div>
      {aide && <div className="gr-aide">
        <p><strong>Saisir</strong> : cliquez sur une cellule et tapez (Entrée valide et descend, Tab va à droite, Échap annule, F2 modifie). Une cellule qui commence par <code>=</code> est une formule : <code>=A1*B1</code>, <code>=(A2-A3)/A3</code>. En écrivant une formule, un clic sur une autre cellule en insère l’adresse.</p>
        <p><strong>Fonctions</strong> (arguments séparés par <code>;</code>) : {NOMS_FONCTIONS.map(n => n.toLowerCase() === 'pi' ? 'PI()' : n).join(', ')}. Plages : <code>=SOMME(B2:B9)</code>. Les noms anglais d’Excel (SUM, AVERAGE, STDEV, SLOPE…) fonctionnent aussi.</p>
        <p><strong>Conditions et textes</strong> : <code>=SI(B2&gt;=10;"reçu";"à revoir")</code>, comparaisons <code>= &lt;&gt; &lt; &gt; &lt;= &gt;=</code>, textes entre guillemets, <code>&amp;</code> pour coller des textes (<code>="Moyenne : "&amp;C10</code>), <code>NB.SI</code>, <code>SOMME.SI</code>, <code>SIERREUR</code>. Le bouton « ƒx Fonctions » liste toutes les fonctions avec leur explication. <strong>Trier</strong> déplace les lignes entières d’une zone ; <strong>Figer la 1re ligne</strong> garde les en-têtes visibles ; la largeur d’une colonne se règle en tirant le bord de son en-tête (ou par le menu « Largeur de colonne »).</p>
        <p><strong>Recopier</strong> : sélectionnez la cellule et celles du dessous, puis menu « Données › Recopier vers le bas » (Ctrl+D) ; ou tirez le petit carré en bas à droite de la sélection, vers le bas, le haut, la droite ou la gauche. Les références se décalent (<code>A2</code> devient <code>A3</code>) ; <code>$A$2</code> reste fixe.</p>
        <p><strong>Importer un fichier</strong> : menu « Fichier › Importer un fichier » (ou glisser le fichier sur la feuille) : Excel (.xlsx), LibreOffice (.ods) ou CSV, depuis l’ordinateur ou depuis votre Drive (le sélecteur de fichiers de l’appareil y donne accès). Pour un Google Sheet : « Fichier › Télécharger › Microsoft Excel (.xlsx) » d’abord. Les formules que le tableur sait calculer sont conservées, les autres deviennent leur valeur ; les graphiques et les images ne sont pas repris. Si le fichier a plusieurs onglets, ils sont tous importés (au choix : en remplacement du classeur, ou ajoutés à la suite).</p>
        <p><strong>Onglets</strong> : sous la feuille, un onglet par feuille (12 au plus) ; boutons pour ajouter, renommer, dupliquer, déplacer, supprimer. Une formule peut citer un autre onglet : <code>=Mesures!B2</code>, <code>=SOMME('Mes données'!A1:A9)</code> (à taper : le clic sur une cellule n’insère que les cellules de l’onglet affiché). Renommer un onglet met à jour les formules ; supprimer un onglet donne <code>#REF!</code> aux formules qui le citaient. L’impression imprime tous les onglets ; le CSV exporte l’onglet affiché ; « Charger un exemple » et « Vider cet onglet » ne touchent que l’onglet affiché.</p>
        <p><strong>Copier-coller</strong> : Ctrl+C / Ctrl+V entre cellules, ou depuis Excel, LibreOffice, Google Sheets, un fichier CSV. Dans la feuille, les formules sont recopiées (et décalées) ; collées ailleurs (dans une simulation, un traitement de texte…), ce sont les <strong>valeurs calculées</strong>. Ctrl+Maj+V : collage spécial « valeurs seules » dans la feuille.</p>
        <p><strong>Clic droit</strong> sur une cellule : couper, copier, coller, collage spécial, insérer ou supprimer des lignes et des colonnes (autant que la sélection en compte ; les formules suivent). Raccourcis : Ctrl+Alt+= insère des lignes, Ctrl+Alt+− les supprime, Ctrl+E centre, Ctrl+Maj+L / Ctrl+Maj+R alignent à gauche / à droite, Ctrl+Espace sélectionne la colonne, Maj+Espace la ligne.</p>
        <p><strong>Hypothèses du calcul</strong> : −2^2 vaut −4 (priorités des mathématiques, pas celles d’Excel) ; une cellule vide compte pour 0 dans <code>=A1+1</code> mais est ignorée par <code>SOMME</code>, <code>MOYENNE</code>… ; <code>ECARTYPE</code> est l’écart-type expérimental (diviseur n−1) et <code>ECARTYPEP</code> celui d’une population (diviseur n) ; <code>PENTE</code>, <code>ORDONNEE</code> et <code>COEFDETERM</code> sont des moindres carrés ordinaires, sans pondération ; angles en radians ; <code>LOG</code> décimal, <code>LN</code> népérien.</p>
        <p><strong>Chiffres significatifs</strong> : les nombres que vous saisissez s’affichent tels que vous les avez écrits (0,050 reste 0,050) ; le menu « Affichage » impose un nombre de chiffres significatifs aux résultats et aux nombres saisis, sans toucher aux calculs, qui gardent toute la précision. Ce n’est pas un arrondi du résultat : c’est à vous de choisir le nombre de chiffres significatifs adapté à l’incertitude.</p>
        <p><strong>Mise en forme</strong> : sélectionnez des cellules puis utilisez la barre au-dessus de la feuille : gras (Ctrl+B), italique (Ctrl+I), souligné (Ctrl+U), alignement, texte trop long (menu ↵ : dépasser sur les cellules vides voisines, renvoyer à la ligne ou tronquer), fusion de cellules (⊞ : sélectionnez plusieurs cellules voisines ; recliquez pour séparer ; seul le contenu de la première cellule est gardé), couleur du texte et du fond, bordures, nombre de décimales affichées. « Mettre en tableau » trace les bordures et met la première ligne en valeur. Les colonnes et les lignes se redimensionnent en tirant le trait de leur en-tête ; en tirant jusqu'au bout, elles sont masquées (de petites flèches dans l'en-tête permettent de les réafficher). La mise en forme ne change jamais les valeurs ni les calculs. Elle suit les cellules quand vous recopiez ou copiez-collez dans la feuille, mais pas vers un autre logiciel.</p>
        <p><strong>Compte rendu</strong> : dans un TP qui prévoit un compte rendu, le bouton « Ajouter au compte rendu » de la barre y place la zone sélectionnée ou le graphique sélectionné. Hors TP, il n’apparaît qu’après avoir choisi un compte rendu (menu « Fichier › Envoyer vers un compte rendu… »). Limite : 60 lignes × 12 colonnes.</p>
        <p><strong>Graphique</strong> : sélectionnez vos colonnes (les noms des grandeurs en première ligne, par exemple « C (mmol/L) ») puis bouton « Graphique ». Pour des colonnes qui ne se touchent pas, cliquez sur la lettre de la première colonne puis, en gardant la touche Ctrl enfoncée, sur celles des autres (la première sert d’abscisse). Le graphique se pose sur la feuille : déplacez-le, agrandissez-le par ses poignées ; double-clic pour le modifier. L’onglet « Modéliser » de l’éditeur ajuste des modèles (droites, exponentielles…) et donne l’intersection de deux droites (dosage conductimétrique).</p>
        <p><strong>Tout sur un écran</strong> (ordinateur) : quand vous modifiez un graphique, il s’affiche en grand à côté du tableau, avec ses réglages dessous (« Graphique à côté du tableau » ; « Sur la feuille » pour le laisser posé). Le Plein écran donne encore plus de place. Dans « 3 · Modèle », limitez le modèle à une partie des points (début, fin) ; « Écarts au modèle » trace les <strong>résidus</strong>. <strong>Barres d’incertitude</strong> : dans « 1 · Données », choisissez la colonne des incertitudes de la première grandeur.</p>
        <p><strong>Grandeur calculée</strong> (menu Insertion) : dérivée, dérivée seconde, intégrale, somme cumulée, lissages (moyenne glissante, médiane glissante, Savitzky-Golay), écart à la moyenne, 1/y, ln, log. Le tableur crée une nouvelle colonne de formules, lisibles cellule par cellule ; les hypothèses de chaque calcul sont écrites dans le panneau.</p>
      </div>}
      <div className="tb-ancre"><aside ref={lateralRef} className={'tb-lateral' + (panneau || gEdite || toast ? ' tb-lateral-ouvert' : '') + (enChoix ? ' tb-lateral-choix' : '') + (gEdite && !panneau ? ' tb-lateral-large' : '') + (docke ? ' tb-lateral-analyse' : '')} aria-label="Panneau latéral" style={larg ? { width: larg, minWidth: 0 } : undefined}>
        {((gEdite && !panneau) || outilLarge) && <div className="tb-lat-poignee" onPointerDown={tirerPanneau} onDoubleClick={() => { setLarg(null); try { window.localStorage.removeItem(cleLarg); } catch { /* rien */ } }}
          role="separator" aria-orientation="vertical" aria-label="Largeur du panneau" title="Tirer pour élargir ou rétrécir le panneau (double-clic : largeur par défaut)"/>}
        {(panneau || gEdite || toast) && <button type="button" className="tb-lat-x" aria-label="Fermer le panneau" title="Fermer" onClick={() => { setPanneau(null); fermerEditeur(); setToast(null); }}><Pic n="x"/></button>}
      {panneau === 'fonctions' && <div className="gr-panneau-partage" data-panneau-fonctions="1">
        <div className="gr-ligne-btn"><input className="gr-in" aria-label="Chercher une fonction" placeholder="Chercher (ex. moyenne, si, racine)…" value={fnFiltre} onChange={ev => setFnFiltre(ev.target.value)} style={{ flex: '1 1 14em' }}/>
          <span className="gr-note">Cliquez sur une fonction pour l’écrire dans la cellule sélectionnée.</span></div>
        <div className="tb-fonctions" role="list">
          {Object.entries(AIDE_FONCTIONS).filter(([n, [cat, syn, ex]]) => !fnFiltre.trim() || `${n} ${cat} ${syn} ${ex}`.toLowerCase().includes(fnFiltre.trim().toLowerCase())).map(([n, [cat, syn, ex]]) =>
            <button type="button" role="listitem" key={n} className="tb-fonction" onClick={() => insererFonction(n)} title={`Insérer ${n}`}><b>{syn}</b><span className="gr-note">{cat} — {ex}</span></button>)}
        </div>
      </div>}
      {panneau === 'calculee' && (() => { const cs = colonnesRemplies(), opt = cs.map(c => <option key={c} value={c}>{nomColonne(c)}{titreDe(c) ? ` : ${titreDe(c)}` : ''}</option>); const avecX = AVEC_X.includes(gc.op), fen = FENETRES[gc.op];
        return <div className="gr-panneau-partage" data-panneau-calculee="1">
          <p className="gr-note"><b>Grandeur calculée</b> : le tableur crée une nouvelle colonne de <b>formules</b>, que vous pouvez lire et modifier cellule par cellule.</p>
          <label className="tb-ge-champ">Calcul<select className="gr-select" value={gc.op} onChange={ev => { const op = ev.target.value, f = FENETRES[op]; setGc(g => ({ ...g, op, n: f && !f[0].includes(g.n) ? f[1] : g.n })); }} aria-label="Calcul">{GRANDEURS_CALCULEES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label className="tb-ge-champ">Grandeur y<select className="gr-select" value={gc.y} onChange={ev => setGc(g => ({ ...g, y: Number(ev.target.value) }))} aria-label="Colonne de y">{opt}</select></label>
          {(avecX || OPS_APERCU.includes(gc.op)) && <label className="tb-ge-champ">Grandeur x {avecX ? '(rangée par valeurs croissantes)' : '(sert seulement à l’aperçu)'}<select className="gr-select" value={gc.x} onChange={ev => setGc(g => ({ ...g, x: Number(ev.target.value) }))} aria-label="Colonne de x">{opt}</select></label>}
          {fen && <label className="tb-ge-champ">Nombre de points de la fenêtre de lissage<select className="gr-select" value={fen[0].includes(gc.n) ? gc.n : fen[1]} onChange={ev => setGc(g => ({ ...g, n: Number(ev.target.value) }))} aria-label="Nombre de points">{fen[0].map(k => <option key={k} value={k}>{k}</option>)}</select></label>}
          {OPS_APERCU.includes(gc.op) && (() => {   // aperçu du résultat, avant de créer la colonne
            const l1 = debutCalcul(gc.y, gc.x), nb = (c, l) => { const r = res[adresse(c, l)]; return r && !r.e && typeof r.v === 'number' ? r.v : NaN; };
            let l2 = -1; for (let l = l1; l < LIGNES_MAX; l++) if (Number.isFinite(nb(gc.y, l))) l2 = l;
            const ls = l2 >= l1 ? Array.from({ length: l2 - l1 + 1 }, (_, i) => l1 + i) : [];
            const xs = ls.map(l => nb(gc.x, l)), ys = ls.map(l => nb(gc.y, l)), ok = ls.map((_, i) => Number.isFinite(xs[i]) && Number.isFinite(ys[i]));
            return <ApercuCalcul op={gc.op} n={fen && fen[0].includes(gc.n) ? gc.n : fen ? fen[1] : 5} x={xs.filter((_, i) => ok[i])} y={ys.filter((_, i) => ok[i])}
              cx={{ nom: nomCourt(gc.x), unite: uniteDe(gc.x) }} cy={{ nom: nomCourt(gc.y), unite: uniteDe(gc.y) }} largeur={Math.max(280, (larg || 330) - 34)}/>;
          })()}
          <p className="gr-note" data-hypotheses-calculee="1"><b>Hypothèses du calcul</b> : {HYPOTHESES_CALCULEES[gc.op] || 'Une formule par ligne, sur la colonne y.'}</p>
          <div className="gr-ligne-btn"><button type="button" onClick={creerCalculee} disabled={!cs.length} style={stylePetitBouton(true, '#7c3aed')}>Créer la colonne</button>
            <button type="button" onClick={() => setPanneau(null)} style={stylePetitBouton(false, '#475569')}>Annuler</button></div>
        </div>; })()}
      {panneau === 'tri' && (() => { const z = zoneTri(); return <div className="gr-panneau-partage" data-panneau-tri="1">
        <p className="gr-note">Zone triée : <b>{adresse(z.c1, z.l1)}:{adresse(z.c2, z.l2)}</b>{plage.l2 > plage.l1 ? ' (votre sélection)' : ' (toute la zone remplie : sélectionnez plusieurs lignes pour en trier seulement une partie)'}. Les lignes se déplacent entières.</p>
        <div className="gr-ligne-btn">
          <label className="gr-courbe-champ">Selon la colonne <select className="gr-select" value={triCol} onChange={ev => setTriCol(Number(ev.target.value))} aria-label="Colonne de tri">
            {Array.from({ length: z.c2 - z.c1 + 1 }, (_, i) => z.c1 + i).map(c => <option key={c} value={c}>{nomColonne(c)}</option>)}</select></label>
          <label className="gr-courbe-champ">Ordre <select className="gr-select" value={triDecroit ? 'desc' : 'asc'} onChange={ev => setTriDecroit(ev.target.value === 'desc')} aria-label="Ordre du tri"><option value="asc">Croissant (A→Z, 1→9)</option><option value="desc">Décroissant (Z→A, 9→1)</option></select></label>
          <label className="gr-note"><input type="checkbox" checked={triEnt} onChange={ev => setTriEnt(ev.target.checked)}/> la première ligne est un en-tête (elle reste en place)</label>
          <button type="button" onClick={appliquerTri} style={stylePetitBouton(true, '#7c3aed')}><Pic n="sort"/>Trier</button>
          <button type="button" onClick={() => setPanneau(null)} style={stylePetitBouton(false, '#475569')}>Annuler</button>
        </div>
        <p className="gr-note">Nombres avant textes ; cellules vides à la fin. Les formules suivent leur ligne ; vérifiez celles qui citent une autre ligne de la zone.</p>
      </div>; })()}
      {docke && (() => { const k = graphiques.findIndex(x => x.id === gEdite.id); return <div className={bornesG ? "tb-graph-dock tb-graph-dock-bornes" : "tb-graph-dock"}>
        <ObjetGraphique integre largeur={Math.max(320, largeLat - 4)} hauteur={Math.max(250, Math.min(420, Math.round(largeLat * 0.6), Math.round(window.innerHeight * 0.36)))} g={gEdite} calc={calcs[gEdite.id]} z={1} gid={100 + k} choisi edite bornes={!!bornesG} poignees={poigneesDe(gEdite)}
          onChoisir={() => {}} onGeo={geo => majG(gEdite.id, geo)} onModifier={() => {}} onAction={a => actionGraphique(gEdite, a)} onPoser={xv => poserBorne(gEdite, xv)}
          onPoint={(k, l) => montrerPoint(gEdite, k, l)} onExclure={(k, l, v) => exclurePoint(gEdite, k, l, v)} onEffacer={(k, l) => effacerPoint(gEdite, k, l)}/>
      </div>; })()}
      {gEdite && !panneau && <EditeurGraphique key={gEdite.id} g={gEdite} calc={calcs[gEdite.id]} colonnes={colonnesFeuille} maj={p => majG(gEdite.id, p)} choix={choixG} setChoix={setChoixG} bornesCible={bornesG} setBornesCible={setBornesG} onAction={a => actionGraphique(gEdite, a)}
        vue={{ large: ecranLarge, analyse: vueAnalyse, basculer: v => { setVueAnalyse(v); if (!v) { const id = gEdite && gEdite.id; setTimeout(() => { const el = racine.current && racine.current.querySelector(`[data-tb-graphique="${id}"]`); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'center' }); }, 60); } } }}/>}
      {toast && <div className="tb-toast" role="status"><span><Pic n="ok"/> {toast.texte}</span>{toast.action && <button type="button" onClick={toast.action.fn}>{toast.action.label}</button>}<button type="button" onClick={() => setToast(null)} aria-label="Fermer"><Pic n="x"/></button></div>}
      </aside></div>
      <div className="tb-formule">
        <span className="tb-adresse" aria-label="Cellule sélectionnée">{selTexte}</span>
        <span className="tb-fx" aria-hidden="true">fx</span>
        <ChampColore inputRef={barreRef} classe="gr-in tb-champ" cadre="tb-cc-barre" texte={contenuBarre} refs={refs} aria-label="Contenu de la cellule" value={contenuBarre} spellCheck={false} autoComplete="off"
          onFocus={() => { if (!edit) commencer(sel.c, sel.l, brut(sel.c, sel.l), 'barre'); }}
          onChange={ev => setEdit(e => ({ ...(e || { c: sel.c, l: sel.l }), texte: ev.target.value, source: e?.source || 'barre' }))}
          onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === 'Tab' || ev.key === 'Escape') clavierEdition(ev); }}/>
        {plein && <button type="button" className={'tb-bt' + (sansOutils ? ' tb-bt-on' : '')} onClick={() => setSansOutils(v => !v)} aria-pressed={sansOutils} title="Masquer ou afficher la barre de mise en forme" aria-label="Masquer la mise en forme"><Pic n="palette"/></button>}
      </div>
      {impo && <div className="gr-panneau-partage" role="dialog" aria-label="Importer le fichier">
        <p className="gr-note">Fichier {impo.format} : {impo.feuilles.length} feuille{impo.feuilles.length > 1 ? 's' : ''}.</p>
        <div className="gr-ligne-btn">
          {impo.feuilles.length > 1 && <select className="gr-select" aria-label="Feuilles à importer" value={impo.choix} onChange={ev => setImpo(i => ({ ...i, choix: ev.target.value }))}>
            <option value="toutes">Toutes les feuilles ({impo.feuilles.length} onglets)</option>
            {impo.feuilles.map((x, k) => <option key={k} value={k}>Seulement « {x.nom} » ({x.info.lignes} × {x.info.colonnes})</option>)}</select>}
          {!classeurVide && <select className="gr-select" aria-label="Où placer les feuilles importées" value={impo.mode} onChange={ev => setImpo(i => ({ ...i, mode: ev.target.value }))}>
            <option value="ajouter">Ajouter comme nouveaux onglets (rien n’est effacé)</option>
            <option value="remplacer">Remplacer tout le classeur actuel</option></select>}
          <button onClick={() => appliquerImport(impo.choix === 'toutes' ? impo.feuilles : [impo.feuilles[Number(impo.choix)]], impo.format, impo.avertissements, impo.mode)} style={stylePetitBouton(true, '#15803d')}>Importer</button>
          <button onClick={() => setImpo(null)} style={stylePetitBouton(false, '#475569')}>Annuler</button></div>
      </div>}
      {menuCtx && (() => {
        const nL = plage.l2 - plage.l1 + 1, nC = plage.c2 - plage.c1 + 1, sL = nL > 1 ? `${nL} lignes` : '1 ligne', sC = nC > 1 ? `${nC} colonnes` : '1 colonne';
        const lignesTxt = nL > 1 ? `${plage.l1 + 1} à ${plage.l2 + 1}` : `${plage.l1 + 1}`, colsTxt = nC > 1 ? `${nomColonne(plage.c1)} à ${nomColonne(plage.c2)}` : nomColonne(plage.c1);
        const it = (t, f, raccourci) => <button type="button" role="menuitem" className="tb-ctx-item" onClick={f}><span>{t}</span>{raccourci && <span className="tb-ctx-raccourci">{raccourci}</span>}</button>;
        const x = Math.min(menuCtx.x, window.innerWidth - 290), y = Math.min(menuCtx.y, window.innerHeight - 470);
        return <div role="menu" aria-label="Actions sur la sélection" data-menu-contextuel="1" className="tb-ctx" style={{ left: Math.max(4, x), top: Math.max(4, y) }}>
          {it('Couper', () => copierDepuisMenu(true), 'Ctrl+X')}{it('Copier', () => copierDepuisMenu(false), 'Ctrl+C')}
          {it('Coller', () => collerDepuisMenu(false), 'Ctrl+V')}{it('Collage spécial : valeurs seules', () => collerDepuisMenu(true), 'Ctrl+Maj+V')}
          <div className="tb-ctx-sep"/>
          {it(`Insérer ${sL} au-dessus`, () => insSup('l', 'avant'), 'Ctrl+Alt+=')}{it(`Insérer ${sL} en dessous`, () => insSup('l', 'apres'))}
          {it(`Supprimer la ligne ${lignesTxt}`.replace('la ligne', nL > 1 ? 'les lignes' : 'la ligne'), () => insSup('l', 'suppr'), 'Ctrl+Alt+−')}
          {it(`Masquer la ligne ${lignesTxt}`.replace('la ligne', nL > 1 ? 'les lignes' : 'la ligne'), () => { setMenuCtx(null); poserHauteur(ligsSelection(), -1); })}
          <div className="tb-ctx-sep"/>
          {it(`Insérer ${sC} à gauche`, () => insSup('c', 'avant'))}{it(`Insérer ${sC} à droite`, () => insSup('c', 'apres'))}
          {it(`Supprimer la colonne ${colsTxt}`.replace('la colonne', nC > 1 ? 'les colonnes' : 'la colonne'), () => insSup('c', 'suppr'))}
          {it(`Masquer la colonne ${colsTxt}`.replace('la colonne', nC > 1 ? 'les colonnes' : 'la colonne'), () => { setMenuCtx(null); poserLargeur(colsSelection(), -1); })}
          <div className="tb-ctx-sep"/>
          {it('Effacer le contenu', () => { setMenuCtx(null); effacerPlage(); }, 'Suppr')}
        </div>;
      })()}
      <div className={'tb-zone' + (gel ? ' tb-gel' : '') + (gEdite || panneau ? ' tb-decale' : '') + (docke ? ' tb-decale-analyse' : '')} ref={racine} style={larg ? { '--lat-w': `${larg}px` } : undefined} tabIndex={0} role="grid" aria-label="Feuille de calcul" aria-rowcount={nl} aria-colcount={nc}
        onDragOver={ev => { if (ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')) ev.preventDefault(); }}
        onDrop={ev => { const x = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]; if (x) { ev.preventDefault(); importer(x); } }}
        onKeyDown={surClavier} onCopy={copier} onCut={couper} onPaste={coller} onContextMenu={ev => { if (edit || ev.target.closest('.tb-objets') || !ev.target.closest('td, th')) return; ev.preventDefault(); const td = ev.target.closest('td[data-tc]'); if (td) { const c = Number(td.dataset.tc), l = Number(td.dataset.tl); if (!(c >= plage.c1 && c <= plage.c2 && l >= plage.l1 && l <= plage.l2)) { setAncre({ c, l }); setSel({ c, l }); } }
          else { const hc = ev.target.closest('th[data-tcol]'), hl = ev.target.closest('th[data-tlig]');   // clic droit sur un en-tête : la colonne (ou la ligne) est sélectionnée en entier
            if (hc) { const c = Number(hc.dataset.tcol); if (!(c >= plage.c1 && c <= plage.c2 && plage.l1 === 0 && plage.l2 === nl - 1)) { setAncre({ c, l: 0 }); setSel({ c, l: nl - 1 }); } }
            else if (hl) { const l = Number(hl.dataset.tlig); if (!(l >= plage.l1 && l <= plage.l2 && plage.c1 === 0 && plage.c2 === nc - 1)) { setAncre({ c: 0, l }); setSel({ c: nc - 1, l }); } } }
          setMenuCtx({ x: ev.clientX, y: ev.clientY }); }} onDoubleClick={() => { if (!edit) commencer(sel.c, sel.l, brut(sel.c, sel.l)); }}>
        <div className={'tb-objets' + (enChoix ? ' tb-objets-transparents' : '')} style={zoom.z !== 1 ? { zoom: zoom.z } : undefined}>
          {graphiques.map((g, k) => docke && g.id === gEdite.id ? <div key={g.id} className="tb-graph-fantome" style={{ left: g.x, top: g.y, width: g.w, height: g.h }} aria-hidden="true">Graphique affiché à droite</div> : <ObjetGraphique key={g.id} g={g} calc={calcs[g.id]} z={zoom.z} gid={100 + k} choisi={selG === g.id} edite={edG === g.id} bornes={edG === g.id && !!bornesG} poignees={poigneesDe(g)}
            onChoisir={() => { setSelG(g.id); if (edG && edG !== g.id) { setEdG(g.id); setChoixG(null); setBornesG(null); } }} onGeo={geo => majG(g.id, geo)}
            onModifier={() => { setSelG(g.id); setEdG(g.id); setPanneau(null); setChoixG(null); setBornesG(null); }} onAction={a => actionGraphique(g, a)} onPoser={xv => poserBorne(g, xv)}/>)}
        </div>
        <table className="tb-table" style={zoom.z !== 1 ? { zoom: zoom.z } : undefined}>
          <thead><tr>
            <th className="tb-coin" onClick={() => { setAncre({ c: 0, l: 0 }); setSel({ c: nc - 1, l: nl - 1 }); }} title="Tout sélectionner"/>
            {Array.from({ length: nc }, (_, c) => <th key={c} data-tcol={c} className={'tb-entete' + ((c >= plage.c1 && c <= plage.c2) || plus.some(z => c >= z.c1 && c <= z.c2) ? ' tb-entete-sel' : '') + (masqueeC(c) ? ' tb-col-masquee' : '')} style={styleLargeur(c)} onClick={ev => { if (ev.shiftKey) setSel({ c, l: nl - 1 }); else { if (ev.ctrlKey || ev.metaKey) setPlus(p => [...p, plage]); else if (plus.length) setPlus([]); setAncre({ c, l: 0 }); setSel({ c, l: nl - 1 }); } }} title="Cliquer pour sélectionner la colonne (Ctrl + clic : en ajouter d’autres)">{nomColonne(c)}{!masqueeC(c) && c + 1 < nc && masqueeC(c + 1) && <button type="button" className="tb-demasque tb-demasque-d" onClick={ev => { ev.stopPropagation(); afficherMasquees('c', c + 1); }} onMouseDown={ev => ev.stopPropagation()} title="Afficher les colonnes masquées" aria-label="Afficher les colonnes masquées à droite">◂▸</button>}{!masqueeC(c) && c > 0 && masqueeC(c - 1) && <button type="button" className="tb-demasque tb-demasque-g" onClick={ev => { ev.stopPropagation(); afficherMasquees('c', c - 1); }} onMouseDown={ev => ev.stopPropagation()} title="Afficher les colonnes masquées" aria-label="Afficher les colonnes masquées à gauche">◂▸</button>}{rolesCol[c] && <span className="tb-role" style={{ background: rolesCol[c].couleur }} data-role-col={rolesCol[c].t}>{rolesCol[c].t}</span>}
              <span className="tb-poignee-col" onPointerDown={ev => demarrerRedim(ev, c)} onClick={ev => ev.stopPropagation()} onDoubleClick={ev => { ev.stopPropagation(); poserLargeur([c], 0); }} role="separator" aria-label={`Largeur de la colonne ${nomColonne(c)}`} title="Tirer pour changer la largeur (double-clic : largeur normale)"/></th>)}
          </tr></thead>
          <tbody>
            {Array.from({ length: nl }, (_, l) => <tr key={l} className={masqueeL(l) ? 'tb-lig-masquee' : hauteurDe(l) ? 'tb-lig-fixe' : undefined} style={hauteurDe(l) && !masqueeL(l) ? { '--tb-h': hauteurDe(l) + 'px' } : undefined}>
              <th data-tlig={l} className={'tb-entete tb-num' + (l >= plage.l1 && l <= plage.l2 ? ' tb-entete-sel' : '')} onClick={() => { setAncre({ c: 0, l }); setSel({ c: nc - 1, l }); }}>{l + 1}
                {!masqueeL(l) && l + 1 < nl && masqueeL(l + 1) && <button type="button" className="tb-demasque tb-demasque-b" onClick={ev => { ev.stopPropagation(); afficherMasquees('l', l + 1); }} onMouseDown={ev => ev.stopPropagation()} title="Afficher les lignes masquées" aria-label="Afficher les lignes masquées en dessous">▴▾</button>}
                {!masqueeL(l) && l > 0 && masqueeL(l - 1) && <button type="button" className="tb-demasque tb-demasque-h" onClick={ev => { ev.stopPropagation(); afficherMasquees('l', l - 1); }} onMouseDown={ev => ev.stopPropagation()} title="Afficher les lignes masquées" aria-label="Afficher les lignes masquées au-dessus">▴▾</button>}
                <span className="tb-poignee-lig" onPointerDown={ev => demarrerRedimL(ev, l)} onClick={ev => ev.stopPropagation()} onDoubleClick={ev => { ev.stopPropagation(); poserHauteur([l], 0); }} role="separator" aria-label={`Hauteur de la ligne ${l + 1}`} title="Tirer pour changer la hauteur, jusqu'à masquer la ligne (double-clic : hauteur normale)"/></th>
              {Array.from({ length: nc }, (_, c) => {
                if (estCouverte(fusions, c, l)) return null;
                const zf = fusionDe(fusions, c, l), sp = zf ? spans(zf) : null;
                const a = adresse(c, l), r = res[a], actif = sel.c === c && sel.l === l, enEdition = edit && edit.c === c && edit.l === l && edit.source === 'cellule';
                const ci = citees.get(`${c},${l}`);
                const classes = ['tb-cel', ci ? `tb-ref${ci.h ? ' tb-ref-h' : ''}${ci.b ? ' tb-ref-b' : ''}${ci.g ? ' tb-ref-g' : ''}${ci.d ? ' tb-ref-d' : ''}` : '', enPlage(c, l) ? 'tb-dans' : '', actif ? 'tb-actif' : '', enApercu(c, l) ? 'tb-apercu' : '', r?.e ? 'tb-err' : typeof r?.v === 'number' ? 'tb-nombre' : ''].join(' ');
                const derniere = c === plage.c2 && l === plage.l2 && !edit && !plus.length;
                const fo0 = formats[a];
                // fusion : les traits du bord bas et du bord droit viennent des cellules du bord de la zone
                const fo = zf && fo0 ? { ...fo0, bd: [...new Set([...(fo0.bd || '').split('').filter(k => k === 'h' || k === 'g'), ...(formats[adresse(c, zf[3])]?.bd?.includes('b') || fo0.bd?.includes('b') ? ['b'] : []), ...(formats[adresse(zf[2], l)]?.bd?.includes('d') || fo0.bd?.includes('d') ? ['d'] : [])])].join('') } : fo0;
                // un trait commun à deux cellules voisines n'est dessiné qu'une fois (sinon il paraît deux fois plus épais)
                const bdVu = fo?.bd ? [...fo.bd].filter(k => !(k === 'h' && l > 0 && formats[adresse(c, l - 1)]?.bd?.includes('b')) && !(k === 'g' && c > 0 && formats[adresse(c - 1, l)]?.bd?.includes('d'))).join('') : '';
                const styleTd = { ...(fo ? { background: fo.bg, boxShadow: ombre(bdVu) } : null), ...(zf ? { minWidth: 0, maxWidth: 'none', width: 'auto' } : styleLargeur(c)), ...(ci ? { '--refc': ci.couleur } : null) };
                const deb = debords.cases[`${c},${l}`];   // texte qui dépasse de sa cellule sur les cellules vides voisines (comme un tableur classique)
                const sousDebord = debords.lignes[l] && debords.lignes[l].some(z => c >= z.de && c < z.a);   // quadrillage vertical masqué sous le texte qui dépasse
                const styleDebord = deb ? { marginLeft: -deb.g, width: lgReelle(c) + deb.g + deb.d - 12, textAlign: deb.al, pointerEvents: 'none' } : null;
                const styleSpan = styleDebord && !(fo && !r?.e) ? styleDebord : fo && !r?.e ? { fontWeight: fo.b ? 700 : undefined, fontSize: fo.ts || undefined, lineHeight: fo.ts ? 1.25 : undefined, fontStyle: fo.i ? 'italic' : undefined, textDecoration: fo.u ? 'underline' : undefined, color: fo.fg, textAlign: { g: 'left', c: 'center', d: 'right' }[fo.al], ...(fo.r ? { whiteSpace: 'normal', overflowWrap: 'anywhere', textOverflow: 'clip' } : fo.t ? { textOverflow: 'clip' } : null), ...styleDebord } : undefined;
                return <td key={c} role="gridcell" data-tc={c} data-tl={l} {...(sp || {})} aria-selected={enPlage(c, l)} aria-label={a} style={{ ...(deb ? { ...styleTd, overflow: 'visible' } : styleTd), ...(sousDebord ? { borderRightColor: 'transparent' } : null) }} className={classes + (enEdition ? ' tb-en-edition' : '') + (masqueeC(c) ? ' tb-col-masquee' : '')} title={r?.e ? `${r.e} : ${r.d}` : (cells[a] && cells[a][0] === '=' ? cells[a] : undefined)}
                  onMouseDown={ev => surMousedown(ev, c, l)} onMouseEnter={ev => { if (ev.buttons === 1) surEnter(c, l); }}>
                  {enEdition
                    ? <ChampColore inputRef={editRef} classe="tb-saisie" cadre="tb-cc-cel" styleCadre={{ minWidth: Math.min(520, Math.max(150, edit.texte.length * 9 + 24)) }} texte={edit.texte} refs={refs} value={edit.texte} spellCheck={false} autoComplete="off" onChange={ev => setEdit(e => ({ ...e, texte: ev.target.value }))} onKeyDown={clavierEdition}
                      onMouseDown={() => setEdit(e => (e && e.saisie ? { ...e, saisie: false } : e))}
                        onBlur={() => { const e = editCourant.current; if (e && e.c === c && e.l === l && e.source === 'cellule') valider(e.texte, c, l); }}/>
                    : <span style={styleSpan}>{texteDe(a, r)}</span>}
                  {derniere && <span className="tb-poignee" onMouseDown={ev => { ev.stopPropagation(); ev.preventDefault(); rempRef.current = { cible: { c, l } }; setRemplissage(rempRef.current); }} title="Tirer pour recopier"/>}
                </td>;
              })}
            </tr>)}
          </tbody>
        </table>
      </div>
      {barreOnglets}
      <div className="tb-etat" aria-live="polite">
        {msg ? <span className="tb-avert" role="alert" onClick={() => setMsg('')}><Pic n="warn"/> {msg} (cliquer pour fermer)</span>
          : note ? <span className="gr-note" role="status" onClick={() => setNote('')} title="Cliquer pour fermer"><Pic n="ok"/> {note}</span>
          : plus.length ? <span className="gr-note" role="status">Sélection multiple : {[...plus, plage].map(q => q.c1 === q.c2 ? nomColonne(q.c1) : `${nomColonne(q.c1)}–${nomColonne(q.c2)}`).join(', ')}. Le bouton « Graphique » les trace (la 1re colonne sert d’abscisse) ; Échap pour annuler.</span>
          : rSel?.e ? <span className="tb-avert"><b>{rSel.e}</b> — {rSel.d}</span> : null}
      </div>
      <p className="gr-note tb-pied">{cellulesUtilisees(cells)} cellule{cellulesUtilisees(cells) > 1 ? 's' : ''} remplie{cellulesUtilisees(cells) > 1 ? 's' : ''} · {nl} lignes × {nc} colonnes</p>
    </div>
  );
}

// Fenêtre personnelle : état gardé dans le navigateur ; pour un élève connecté, copie automatique dans son compte
function TableurLocal({ eleve, onOuvrir }) {
  const [etat, setEtat] = useEtatPersistant(CLE_OUTIL, vide());
  const statut = useSauvegardePrincipal(etat, eleve, 'tableur');
  useIconeOnglet('tableur');
  return <TableurCorps etat={etat} setEtat={setEtat} statutSauvegarde={texteEnregistrement(eleve, statut)} entete={eleve ? <>
    <BarreEspaces etatCourant={etat} courant={null} onOuvrir={onOuvrir} outil="tableur"/>
  </> : null}/>;
}
function TableurPartage({ id, onOuvrir }) {
  const { etat, setEtat, meta, statut, etranger } = useEspacePartage(id, 'tableur');
  useIconeOnglet('tableur');
  useEffect(() => { if (statut === 'inaccessible') onOuvrir(null); }, [statut, onOuvrir]);   // document supprimé ou accès retiré : on rouvre le dernier document disponible
  const barre = <><BarreEspaces etatCourant={etat} etatVide={vide()} courant={id} meta={meta} statut={statut} onOuvrir={onOuvrir} outil="tableur"/></>;
  if (etranger) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-avert" role="alert" data-doc-etranger>Ce document est {NOM_CONTENU[etranger] || 'un document d’un autre outil'}, pas une feuille du tableur : il ne peut pas être ouvert ni modifié ici. <button type="button" onClick={() => onOuvrir(null)} style={{ fontWeight: 700 }}>Ouvrir ma feuille du tableur</button></div></div>;
  if (!etat) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-vide">{statut === 'chargement' ? 'Ouverture de la feuille…' : 'Cette feuille n’est pas disponible.'}</div></div>;
  const secours = <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-avert" role="alert" data-filet>La feuille n’a pas pu s’afficher (le problème a été signalé automatiquement). Rechargez la page ; si cela recommence, « Versions précédentes » (chronomètre, en haut) permet de revenir à une version antérieure.</div></div>;
  return <CompteRenduProvider meta={meta} sourceId={id} outil="tableur"><CadreDevoir meta={meta} statut={statut} outil="tableur"><FiletSecurite zone="tableur" secours={secours}><TableurCorps etat={etat} setEtat={setEtat} entete={barre}/></FiletSecurite></CadreDevoir></CompteRenduProvider>;
}
const CopieEleve = lazy(() => import('./GrapheurEleveProf').then(m => ({ default: m.CopieEleveOnglet })));
// Copie d'un élève ouverte par son professeur dans un nouvel onglet (?copie=…) : lecture seule, suivi en direct
export function SimulationTableur() {
  const [copie] = useState(() => lireCopie());
  if (copie) return <Suspense fallback={<div className="gr-vide">Chargement de la copie…</div>}><CopieEleve id={copie} outil="tableur"/></Suspense>;
  return <DocumentTableur/>;
}
function DocumentTableur() {
  const session = useSession(), eleve = estEleve(session), prof = estProf(session), connecte = eleve || prof;
  const [demande] = useState(() => lireOuverture());   // document demandé depuis « Mes documents » (sinon null : on rouvre le dernier utilisé)
  useEffect(() => { effacerOuverture(); }, []);
  const { id, ouvrir, indispo } = useDocumentCourant('tableur', connecte, demande, CLE_OUTIL, vide);
  if (connecte && !indispo) return id ? <TableurPartage key={id} id={id} onOuvrir={ouvrir}/> : <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Ouverture de votre document…</div></div>;
  return <TableurLocal eleve={eleve} onOuvrir={ouvrir}/>;
}

// Champ de saisie d'une formule dont chaque référence (B2, A1:A10…) est écrite de la couleur de ses cellules sur la feuille :
// un calque coloré est posé derrière le champ, dont le texte devient transparent (le curseur et la sélection restent ceux du champ).
function ChampColore({ inputRef, classe, cadre, styleCadre, texte, refs, ...props }) {
  const miroir = useRef(null);
  const interne = useRef(null);
  const ref = inputRef || interne;
  const colore = refs && refs.length > 0 && typeof texte === 'string';
  const sync = () => { if (miroir.current && ref.current) miroir.current.scrollLeft = ref.current.scrollLeft; };
  useEffect(sync);
  let seg = null;
  if (colore) {
    seg = []; let p = 0;
    [...refs].sort((a, b) => a.debut - b.debut).forEach((r, k) => {
      if (r.debut > p) seg.push(<span key={'t' + k}>{texte.slice(p, r.debut)}</span>);
      seg.push(<span key={k} style={{ color: r.couleur, fontWeight: 800 }}>{texte.slice(r.debut, r.fin)}</span>);
      p = r.fin;
    });
    if (p < texte.length) seg.push(<span key="fin">{texte.slice(p)}</span>);
  }
  return (
    <span className={'tb-cc ' + cadre} style={styleCadre}>
      {colore && <span ref={miroir} className={classe + ' tb-cc-m'} aria-hidden="true" data-formule-coloree="1">{seg}</span>}
      <input ref={ref} className={classe + (colore ? ' tb-cc-i' : '')} {...props} onScroll={sync} onKeyUp={e => { sync(); if (props.onKeyUp) props.onKeyUp(e); }} onSelect={sync}/>
    </span>
  );
}
