import { lireOuverture, effacerOuverture, lireCopie, ouvrirOnglet, ouvrirCopie } from "../ouvertureFenetre";
import { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback, lazy, Suspense } from "react";
import { Menu, Item, Titre, Bt, ControleZoom } from "./menusOutils";
import { useZoom, useMoletteZoom, PALIERS_ZOOM } from "./zoomOutils";
import { cardStyle, useEtatPersistant, stylePetitBouton } from "../commun";
import { useSession, estEleve, estProf } from "../serveur";
import { BarreEspaces } from "./GrapheurClasse";
import { useEspacePartage, useSauvegardePrincipal, useDocumentCourant, TAILLE_MAX, NOM_CONTENU } from "../grapheurClasse";
import { chiffresSignificatifs, rectSel, casesDuRect, fusionsTouchees, fusionner, separer, inserer as insererTab, supprimer as supprimerTab } from "./texteTableau";
import { figDeTableau, celluleCouvrante, offsetDans, placerDans, texteCase } from "./texteTableauPage";
import { lireDom, rendreDans, domConforme, assainirDoc, garderImposes, ajouterZonesLibres, lireSelection, poserSelection, videDoc, depuisBlocs, estVide, compter, texteBrut, versHtml, nouvelId, urlSvg, TAILLES_TEXTE, TAILLES_TABLEAU, LARGEUR_COL_MIN, LARGEUR_IMAGE_MIN, figSure, enTexteBrut } from "./texteDoc";
import { preparerImage, resoudreImagesHtml, rangerImageAPart } from "./texteImagesReseau";   // images rangées à part (utilisateur connecté) ; branche aussi l'affichage de leurs liens
import { srcAffichable, estImageDoc } from "./texteImagesDoc";
import { remplirEquations } from "./texteDoc";
import { decoderEq, encoderEq, eqVersTexte, eqVersHtml, depuisLineaire, CSS_EQ } from "./texteEquation";
import { PanneauEquation } from "./TexteEquationPanneau";
import EditeurDessin from "./EditeurDessin";
import { lireFigures, retirerFigure, lireInsertionAuto, effacerInsertionAuto } from "../passerelle";
import { aller as allerOutil } from "../ouvertureFenetre";
import { imprimerPage, enteteCompteRendu, paginer, STYLE_COMPTE_RENDU, MSG_FENETRE_BLOQUEE } from "../impression";
import { mesurerPages, caractere } from "./texteMiseEnPage";
import { assainirMp, cssMiseEnPage, pageDe, COULEURS_MEP } from "../miseEnPage";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { relectureScientifique, CONVENTIONS_RELECTURE } from "../relectureScientifique";
import { LOGO_SVG } from "../impression";
const TexteMiseEnPagePanneau = lazy(() => import("./TexteMiseEnPagePanneau"));
import { useHistorique, surToucheHistorique, texteEnregistrement } from "../historique";
import { CadreDevoir } from "./DevoirsClasse";
import { BandeauMesures, AlerteDonnees } from "./CompteRenduAide";
import { figureCollee } from "../copieGraphique";
const PlanCompteRendu = lazy(() => import("./PlanCompteRendu"));
import { EtatEnregistrement, usePlaceMenus, MenuDocContenu } from "../HistoriqueBarre";
import { createPortal } from "react-dom";
import { FiletSecurite } from "../FiletSecurite";
import "./Grapheur.css";
import "./Texte.css";
import { Emo, Pic } from '../Pictos';
import { useIconeOnglet, typeDocument } from "../iconeOnglet";

// ====================================================
//  TRAITEMENT DE TEXTE (page 325 : réservé à l'administrateur pour l'instant, menu « Outils »)
//  Un traitement de texte rudimentaire pour les lycéens : titres, gras / italique / souligné, couleur et surlignage, listes à puces ou numérotées,
//  alignement, annuler / rétablir, modèle de compte rendu, impression (PDF) et téléchargement (Word, texte brut).
//  Comme le grapheur et le tableur : « Mon document » est enregistré dans le compte de l'élève (visible de son professeur, en lecture seule) et peut
//  être partagé et modifié en direct avec des camarades de la même classe (grapheurClasse.js, supabase/35-grapheur-texte.sql).
//  Indices / exposants, symboles et unités, tableaux simples saisis ici, images importées (réduites sur l'appareil), figures venues du tableur et du grapheur.
//  Modèle du document et nettoyage : texteDoc.js. Équations (fractions, exposants, indices, racines) : texteEquation.js et TexteEquationPanneau.jsx. Collage : mise en forme gardée après nettoyage (coller), tableaux et images collés repris.
// ====================================================
const CLE_OUTIL = 'texte-outil-v1';
const LARGEUR_COTE = 42;   // largeur (% de la page) d'une image mise à côté du texte la première fois
const COULEURS_TEXTE = [['Noir', '#111827'], ['Gris', '#64748b'], ['Marron', '#78350f'], ['Rouge', '#dc2626'], ['Orange', '#ea580c'], ['Jaune foncé', '#a16207'],
  ['Vert', '#15803d'], ['Turquoise', '#0f766e'], ['Bleu ciel', '#0284c7'], ['Bleu', '#1d4ed8'], ['Violet', '#7c3aed'], ['Rose', '#db2777']];
const COULEURS_SURLIGNE = [['Jaune', '#fef08a'], ['Jaune vif', '#fde047'], ['Orange clair', '#fed7aa'], ['Rouge clair', '#fecaca'], ['Rose', '#fbcfe8'], ['Violet clair', '#ddd6fe'],
  ['Bleu clair', '#bfdbfe'], ['Turquoise clair', '#99f6e4'], ['Vert clair', '#bbf7d0'], ['Vert vif', '#86efac'], ['Gris clair', '#e2e8f0'], ['Aucun surlignage', 'transparent']];
const SYMBOLES = [
  ['Lettres grecques', ['α', 'β', 'γ', 'δ', 'Δ', 'ε', 'θ', 'λ', 'μ', 'ν', 'π', 'ρ', 'σ', 'τ', 'φ', 'ω', 'Ω']],
  ['Signes', ['±', '×', '÷', '·', '≈', '≠', '≤', '≥', '→', '⇌', '⇄', '∞', '√', '°', '%', '‰', 'µ']],
  ['Exposants et indices', ['⁻¹', '⁻²', '²', '³', '⁺', '⁻', '₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉']],
  ['Unités courantes', ['mol·L⁻¹', 'g·mol⁻¹', 'g·L⁻¹', 'mol·L⁻¹·s⁻¹', 'm·s⁻¹', 'm·s⁻²', 'mS·cm⁻¹', 'kJ·mol⁻¹', 'J·K⁻¹·mol⁻¹', '°C', 'µmol', 'mmol']],
];
// Mise en forme d'un tableau (panneau « Tableau ») : couleurs proposées pour le texte et le fond des cases
const COULEURS_CASE = [['Noir', '#111827'], ['Rouge', '#dc2626'], ['Vert', '#15803d'], ['Bleu', '#1d4ed8'], ['Violet', '#7c3aed']];
const FONDS_CASE = [['Gris clair', '#e5e7eb'], ['Bleu clair', '#dbeafe'], ['Vert clair', '#dcfce7'], ['Jaune', '#fef9c3'], ['Rose', '#fce7f3']];
const BORDURES = [['', 'Grille (toutes les bordures)'], ['h', 'Lignes horizontales seulement'], ['n', 'Sans bordure']];
const STYLES = [['p', 'Texte normal'], ['h1', 'Titre 1'], ['h2', 'Titre 2'], ['h3', 'Titre 3'], ['ul', 'Liste à puces'], ['ol', 'Liste numérotée']];

const COULEURS_AUTEURS = ['#2563eb', '#db2777', '#16a34a', '#ea580c', '#7c3aed', '#0891b2'];
const MODELES = {
  tp: { nom: 'Compte rendu de TP', doc: () => depuisBlocs([
    ['h1', 'Titre du TP', 'c'], ['p', 'Nom, prénom, classe, date'],
    ['h2', 'Objectif'], ['p', 'Que cherche-t-on à déterminer ou à vérifier ?'],
    ['h2', 'Matériel et protocole'], ['ol', 'Première étape du protocole'], ['ol', 'Deuxième étape'],
    ['h2', 'Résultats'], ['p', 'Tableau de mesures, graphique, valeurs calculées avec leur incertitude et leur unité.'],
    ['h2', 'Hypothèses et limites'], ['ul', 'Quelles hypothèses ont été faites (mesures indépendantes, modèle linéaire, loi normale…) ?'], ['ul', 'Sont-elles raisonnables ici ? Comment le vérifier ?'],
    ['h2', 'Conclusion'], ['p', 'Réponse à la question posée, en comparant le résultat à une valeur de référence si elle existe.'],
  ]) },
};
const AIDE = [
  'Dessin (menu « Insertion ») : formes, flèches, texte, crayon et verrerie de laboratoire (bécher, burette…). ✎ ou double-clic sur un dessin pour le reprendre.',
  'Coller (Ctrl+V) depuis Word, Google Docs, une page web ou un autre document garde les titres, listes, gras, italique, couleurs et tableaux ; une capture d’écran ou une image copiée est collée comme image. Ctrl+Maj+V colle le texte seul.',
  'Images : tirez le coin bas-droit d’une image pour l’agrandir ou la réduire (double-clic sur ce coin : taille d’origine).',
  'Écrivez directement dans la page. Les raccourcis habituels fonctionnent : Ctrl+B (gras), Ctrl+I (italique), Ctrl+U (souligné), Ctrl+Z (annuler), Ctrl+Y (rétablir).',
  'Pour changer le style d’un paragraphe (titre, liste…), placez le curseur dedans ; pour plusieurs paragraphes, sélectionnez-les.',
  'Indices et exposants : sélectionnez le texte puis x₂ ou x² (H₂O, m², mol·L⁻¹). « Insertion › Symboles et unités » insère lettres grecques, flèches, ± × ° et unités courantes.',
  'Taille du texte : sélectionnez le texte puis choisissez sa taille (en points ; le texte normal fait 12 pt).',
  'Tableau : Insertion → Tableau en pose un vide. Cliquez dans une case pour écrire (flèches : case voisine ; Tabulation : case suivante ; après la dernière, une ligne s’ajoute ; Entrée : à la ligne ; Échap : sortir). Taille du texte, gras, couleurs et alignement : barre d’outils du haut, comme pour le texte. Tirez le bord d’une colonne pour l’élargir.',
  'Barre « Tableau » (au-dessus du tableau) : ajouter ou supprimer des lignes et des colonnes, Fusionner / Séparer, bordures, légende. Plusieurs cases : glissez de l’une à l’autre, ou Maj + clic sur la dernière (Suppr les vide toutes d’un coup) (sur tablette : « Choisir plusieurs cases », puis touchez la dernière).',
  'Image, dessin ou tableau à côté du texte : le bouton à droite de la figure la place à gauche du texte, puis à droite, puis en pleine ligne. Deux figures placées à gauche se mettent côte à côte ; tirez le coin d’une image pour régler la largeur de la colonne de texte qui reste.',
  'Menu « Insertion » : un graphique ou un tableau préparé dans le tableur (dans le tableur, bouton « Au compte rendu »), un tableau simple à saisir ici (✎ pour le modifier ensuite), une image (photo ou schéma, réduite automatiquement), un dessin, un saut de page, des symboles et unités.',
  'Équation (bouton « Équation » ou Insertion › Équation) : vraies fractions, exposants, indices et racines. Au clavier : / fraction, ^ exposant, _ indice, flèches pour se déplacer, Entrée pour valider. Cliquez sur une équation pour la modifier.',
  'Transformer un texte en équation : sélectionnez par exemple « c = n / V » ou « (a + b) / 2 », puis cliquez sur « Équation » : les / deviennent de vraies barres de fraction.',
  'Le document est enregistré automatiquement dans votre compte (votre professeur peut le lire). Un document partagé est modifié en direct : si deux personnes écrivent dans le même paragraphe au même moment, la modification la plus récente est gardée ; des paragraphes différents se combinent.',
];

const HTML_ICONE_EQ = { __html: eqVersHtml(['FO', 'a', 'FS', 'b', 'FC']) };   // icône du bouton « Équation » (calculée une fois)
const telecharger = (nom, contenu, mime) => {
  const url = URL.createObjectURL(new Blob([contenu], { type: mime + ';charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
};

// quatre traits de longueurs différentes selon l'alignement
function IconeAlignement({ al }) {
  const lignes = [[0, 14], [3, 10], [6, 14], [9, 8]].map(([y, l]) => {
    const x = al === 'c' ? (14 - l) / 2 : al === 'd' ? 14 - l : 0;
    return <line key={y} x1={x} x2={al === 'j' ? 14 : x + l} y1={y + 1.5} y2={y + 1.5} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>;
  });
  return <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style={{ display: 'block' }}>{lignes}</svg>;
}

// ── L'éditeur : l'état (etat / setEtat) vient de l'extérieur (navigateur, compte, fenêtre partagée, copie lue par le professeur) ──
// lecture : document en lecture seule (proposé par le professeur) : on peut le lire, sélectionner son texte et le copier, mais ni le modifier ni utiliser les outils
export function TexteCorps({ etat, setEtat: setEtatExt, entete = null, statutSauvegarde = null, infoImpression = null, lecture = false, vueProf = false }) {
  const h = useHistorique(etat, setEtatExt), hSet = h.set;
  const session = useSession(), moi = estEleve(session) ? session.profil.identifiant : null;
  const verrou = !!moi && !lecture;   // élève : les parties imposées du modèle de compte rendu (v: 1) ne se modifient pas
  // la mise en page (« mp ») et les auteurs des paragraphes (« au ») suivent le document : une modification du texte qui ne les mentionne pas les garde.
  // Auteurs : un élève qui modifie un paragraphe en devient l'auteur (hypothèse : « dernière personne à l'avoir modifié »).
  const setEtat = useCallback(f => hSet(av => {
    let ap = typeof f === 'function' ? f(av) : f;
    if (!ap || ap === av || !av) return ap;
    if (moi && !lecture) ap = garderImposes(av, ap);   // élève : les parties imposées du modèle ne changent pas
    if (av.mp !== undefined && ap.mp === undefined) ap = { ...ap, mp: av.mp };
    if ((av.au || moi) && ap.au === undefined && ap.b) {
      const au = {}, ancien = av.au || {}, avB = av.b || {};
      for (const id of ap.ordre || []) {
        const x = ap.b[id], y = avB[id];
        const change = !y || x.t !== y.t || x.h !== y.h || x.al !== y.al || (x.t === 'fig' && JSON.stringify(x.f) !== JSON.stringify(y.f));
        if (change && moi && (x.t === 'fig' || (x.h || '').replace(/<br\s*\/?>/g, '').trim())) au[id] = moi; else if (ancien[id]) au[id] = ancien[id];
      }
      if (Object.keys(au).length) ap = { ...ap, au };
    }
    return ap;
  }), [hSet, moi, lecture]);
  const racine = useRef(null), dernier = useRef(''), conteneur = useRef(null), figsVues = useRef(null), surbrillance = useRef(null);
  const [barre, setBarre] = useState({ t: 'p', al: '', b: false, i: false, u: false, sub: false, sup: false, pt: 0 });
  const zoom = useZoom('zoom-texte-v1'), cadre = useRef(null);
  useMoletteZoom(cadre, zoom);
  const [msg, setMsg] = useState(''), [ok, setOk] = useState(''), [aide, setAide] = useState(false), [plein, setPlein] = useState(false);
  const doc = useMemo(() => (etat && etat.ordre ? etat : videDoc()), [etat]), reel = !!(etat && etat.ordre);
  const docRef = useRef(doc);
  useLayoutEffect(() => { docRef.current = doc; }, [doc]);
  const [panneau, setPanneau] = useState(null);   // figures à insérer : { cible: id du bloc après lequel insérer, liste, legs }
  const [outilIns, setOutilIns] = useState(null);   // « symboles » | { type:'tab', cible, remplace, rows, ent, leg } | { type:'photo', cible, src, leg }
  const fichierImage = useRef(null);
  const [dessin, setDessin] = useState(null);   // éditeur de dessin ouvert : { cible, remplace, f }
  const [eqEd, setEqEd] = useState(null);   // éditeur d'équation ouvert : { t: jetons, remp: équation de la page à remplacer, conversion: texte sélectionné transformé }
  const plageEq = useRef(null);   // endroit de la page où l'équation sera insérée (gardé : le curseur passe dans l'éditeur d'équation)

  // document → écran (seulement si le document a changé ailleurs que dans la page : camarade, modèle, professeur…)
  useLayoutEffect(() => {
    const el = racine.current; if (!el) return;
    const json = JSON.stringify({ ordre: doc.ordre, b: doc.b });   // la mise en page ne change pas le texte affiché
    if (json === dernier.current) return;
    const propre = assainirDoc(doc), pos = lireSelection(el);
    rendreDans(el, verrou ? ajouterZonesLibres(propre) : propre, verrou); dernier.current = JSON.stringify(propre);
    if (document.activeElement === el) poserSelection(el, pos);
    // figure arrivée d'ailleurs (« Au compte rendu » depuis le tableur, camarade) ou demandée par « Voir dans le compte rendu » :
    // on la montre (défilement + surbrillance), pour que l'élève voie OÙ elle a été rangée
    const figs = propre.ordre.filter(id => propre.b[id].t === 'fig'), avant = reel ? figsVues.current : null;
    figsVues.current = reel ? new Set(figs) : null;
    let voir = null;
    try { const v = JSON.parse(window.localStorage.getItem('cr-voir-v1') || 'null'); if (v && v.fig && figs.includes(v.fig) && Date.now() - (v.t || 0) < 10 * 60e3) { voir = v.fig; window.localStorage.removeItem('cr-voir-v1'); } } catch { /* rien */ }
    const nouvelles = avant ? figs.filter(id => !avant.has(id) && propre.b[id].f && propre.b[id].f.src) : [];   // venues de « Au compte rendu » (tableur, grapheur)
    const cibleVue = voir || nouvelles[nouvelles.length - 1];
    // la page peut être redessinée juste après (document relu) : la surbrillance est reposée tant qu'elle n'est pas finie
    const sb = surbrillance.current;
    if (!cibleVue && sb && Date.now() < sb.fin) { const x = el.querySelector(`:scope > [data-id="${sb.id}"]`); if (x) x.classList.add('tx-arrivee-fixe'); }
    if (cibleVue) {
      const bl = el.querySelector(`:scope > [data-id="${cibleVue}"]`);
      if (bl) {
        surbrillance.current = { id: cibleVue, fin: Date.now() + 4000 };
        bl.classList.add('tx-arrivee');
        setTimeout(() => { const x = racine.current && racine.current.querySelector(`:scope > [data-id="${cibleVue}"]`); if (x) x.classList.remove('tx-arrivee', 'tx-arrivee-fixe'); }, 4000);
        if (bl.scrollIntoView) bl.scrollIntoView({ block: 'center', behavior: 'smooth' });
        if (!voir) { setMsg(''); setOk(`${propre.b[cibleVue].f.k === 'tab' ? 'Tableau ajouté' : 'Graphique ajouté'} depuis tes mesures : le voici, en surbrillance.`); }
      }
    }
  }, [doc, verrou, reel]);

  // écran → document
  const pousser = useCallback(() => {
    const el = racine.current; if (!el || lecture) return;
    remplirEquations(el);   // équation arrivée sans son dessin (collage, glisser) : dessinée
    let e = lireDom(el, docRef.current);
    if (!domConforme(el, e)) { const pos = lireSelection(el); rendreDans(el, e, verrou); poserSelection(el, pos); }
    const json = JSON.stringify(e);
    if (json === dernier.current) return;
    dernier.current = json; setEtat(e);
  }, [setEtat, lecture, verrou]);

  // en lecture seule : barres d'outils et en-tête figés (hors d'atteinte du clavier et de la souris), seule la page reste sélectionnable
  useLayoutEffect(() => {
    const r = conteneur.current; if (!r) return;
    [...r.children].forEach(c => { if (lecture && !c.classList.contains('tx-page-cadre')) c.setAttribute('inert', ''); else c.removeAttribute('inert'); });
  });

  // état de la barre d'outils selon la position du curseur
  useEffect(() => {
    if (!plein) return undefined;
    const f = ev => { if (ev.key === 'Escape') setPlein(false); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [plein]);
  useEffect(() => {
    const maj = () => {
      const el = racine.current, s = window.getSelection();
      if (!el || !s || !s.anchorNode || !el.contains(s.anchorNode)) return;
      let n = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode; while (n && n.parentNode !== el) n = n.parentNode;
      // taille du texte : celle posée sur le texte (span en points), sinon 12 pt pour un paragraphe ordinaire (0 : titre, taille propre au style)
      let pt = 0;
      let e0 = s.anchorNode; if (e0.nodeType === 1 && e0.childNodes[s.anchorOffset]) e0 = e0.childNodes[s.anchorOffset]; if (e0.nodeType !== 1) e0 = e0.parentNode;
      for (let e = e0; e && e !== n && e !== el; e = e.parentNode) { const m = /^(\d+)pt$/.exec(e.style?.fontSize || ''); if (m) { pt = Number(m[1]); break; } }
      const t = n?.getAttribute?.('data-t') || 'p';
      if (!pt && !/^h[123]$/.test(t)) pt = 12;
      setBarre({ t, al: n?.getAttribute?.('data-al') || '', b: document.queryCommandState('bold'), i: document.queryCommandState('italic'), u: document.queryCommandState('underline'), sub: document.queryCommandState('subscript'), sup: document.queryCommandState('superscript'), pt });
    };
    document.addEventListener('selectionchange', maj);
    return () => document.removeEventListener('selectionchange', maj);
  }, []);

  const blocsChoisis = () => {
    const el = racine.current, s = window.getSelection();
    if (!el || !s || !s.rangeCount || !el.contains(s.anchorNode)) return [];
    const r = s.getRangeAt(0);
    return [...el.children].filter(c => r.intersectsNode(c) || c.contains(s.anchorNode));
  };
  const commande = (cmd, val) => { racine.current.focus(); document.execCommand('styleWithCSS', false, !/^(sub|super)script$/.test(cmd)); document.execCommand(cmd, false, val); pousser(); };
  const styleBloc = t => { blocsChoisis().forEach(c => c.setAttribute('data-t', t)); pousser(); setBarre(b => ({ ...b, t })); };
  const aligner = al => { blocsChoisis().forEach(c => { if (al) c.setAttribute('data-al', al); else c.removeAttribute('data-al'); }); pousser(); setBarre(b => ({ ...b, al })); };
  const toutEffacer = () => { commande('removeFormat'); };
  // Professeur : parties imposées du modèle (titres, consignes, figures) que l'élève ne pourra ni modifier ni supprimer
  const imposer = mode => {
    const el = racine.current; if (!el) return;
    const cibles = mode === 'titres' ? [...el.querySelectorAll(':scope > [data-t="h1"], :scope > [data-t="h2"], :scope > [data-t="h3"]')]
      : mode === 'rien' ? [...el.querySelectorAll(':scope > [data-v]')] : blocsChoisis();
    if (!cibles.length) { setOk(''); setMsg(mode === 'sel' ? 'Placez le curseur dans le paragraphe à imposer, ou sélectionnez plusieurs paragraphes (une figure : sélectionnez autour d’elle).' : mode === 'titres' ? 'Ce document n’a pas encore de titre.' : ''); return; }
    const poser = mode === 'titres' ? true : mode === 'rien' ? false : !cibles.every(c => c.getAttribute('data-v') === '1');
    cibles.forEach(c => { if (poser) c.setAttribute('data-v', '1'); else c.removeAttribute('data-v'); });
    pousser(); setMsg('');
    setOk(poser ? `${cibles.length} partie${cibles.length > 1 ? 's' : ''} imposée${cibles.length > 1 ? 's' : ''} : dans les copies des élèves, ${cibles.length > 1 ? 'elles ne pourront être' : 'elle ne pourra être'} ni modifiée${cibles.length > 1 ? 's' : ''} ni supprimée${cibles.length > 1 ? 's' : ''}.` : 'Ces parties ne sont plus imposées.');
  };
  // Taille du texte sélectionné : le navigateur pose <font size="7"> sur la sélection, que l'on remplace par un span en points (seule forme gardée, texteDoc.js)
  const poserTaille = pt => {
    const el = racine.current, s = window.getSelection();
    if (!el || !s || !s.rangeCount || !el.contains(s.anchorNode)) return;
    if (s.isCollapsed) { setMsg('Sélectionnez d’abord le texte dont vous voulez changer la taille.'); return; }
    setMsg(''); el.focus();
    document.execCommand('styleWithCSS', false, false);
    document.execCommand('fontSize', false, '7');
    const poses = [];
    el.querySelectorAll('font[size="7"], span[style*="xxx-large"]').forEach(f => {
      f.querySelectorAll('span').forEach(x => { if (x.style.fontSize) { x.style.fontSize = ''; if (!x.getAttribute('style')) x.replaceWith(...x.childNodes); } });
      if (pt === 12) { const enfants = [...f.childNodes]; f.replaceWith(...enfants); poses.push(...enfants); return; }
      const sp = document.createElement('span'); sp.style.fontSize = pt + 'pt'; sp.append(...f.childNodes); f.replaceWith(sp); poses.push(sp);
    });
    if (poses.length) { try { const r = document.createRange(); r.setStartBefore(poses[0]); r.setEndAfter(poses[poses.length - 1]); s.removeAllRanges(); s.addRange(r); } catch { /* sélection perdue : sans gravité */ } }
    pousser(); setBarre(b => ({ ...b, pt }));
  };

  const touche = ev => {
    if (lecture) return;   // lecture seule : seules les touches de sélection et de copie du navigateur servent
    if (surToucheHistorique(h, ev, true)) { pousser(); return; }
    const ca = caseActive.current; if (ca && ca.td && ca.td.contains(ev.target)) { toucheCase(ev, ca); return; }
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); pousser(); insererSaut(); return; }   // Ctrl+Entrée : saut de page (comme dans Word)
    if (ev.key === 'Enter' && !ev.shiftKey) {   // Entrée dans une puce vide : on sort de la liste
      const c = blocsChoisis()[0];
      if (c && /^(ul|ol)$/.test(c.getAttribute('data-t')) && !c.textContent.trim()) { ev.preventDefault(); c.setAttribute('data-t', 'p'); pousser(); }
    }
  };
  // ── Coller : depuis Word, Google Docs, LibreOffice, une page web, un autre document du site, le tableur ──
  // Ce qui est gardé : paragraphes, titres, listes, gras / italique / souligné, indices / exposants, couleurs ; les tableaux deviennent des tableaux
  // du document ; une image seule (capture d'écran, image copiée) devient une image du document. Tout est nettoyé (liste blanche, texteDoc.js).
  const JETON = '\u2063';   // marque invisible de la place d'un tableau collé, le temps de relire la page
  const collerHtml = html => {
    const t = document.createElement('template'); t.innerHTML = html;
    const fr = t.content;
    fr.querySelectorAll('img, script, style, iframe, object, embed, video, audio, link, meta, svg, title, head, noscript, template').forEach(x => x.remove());
    fr.querySelectorAll('[data-t="fig"]').forEach(x => { if (!x.querySelector('table')) x.remove(); });   // image ou saut copiés depuis un document du site : non repris
    const figs = [];
    [...fr.querySelectorAll('table')].filter(tb => !tb.parentElement || !tb.parentElement.closest('table')).forEach(tb => {
      // grille : une case fusionnée (colspan / rowspan) occupe plusieurs places ; pos = place de chaque case dans la grille
      const occ = new Set(), pos = new Map(), mg = [], grille = [];
      [...tb.rows].forEach((r, i) => { let j = 0; [...r.cells].forEach(c => {
        while (occ.has(`${i},${j}`)) j++;
        const h = Math.max(1, Math.min(60, c.rowSpan || 1)), l = Math.max(1, Math.min(12, c.colSpan || 1));
        for (let a = i; a < i + h; a++) for (let b = j; b < j + l; b++) occ.add(`${a},${b}`);
        (grille[i] = grille[i] || [])[j] = c.textContent.replace(/\s+/g, ' ').trim(); pos.set(c, [i, j]);
        if (h * l > 1) mg.push([i, j, h, l]);
        j += l;
      }); });
      const ncP = Math.max(1, ...[...occ].map(k => Number(k.split(',')[1]) + 1)), nlP = Math.max(tb.rows.length, ...[...occ].map(k => Number(k.split(',')[0]) + 1));
      const rows = Array.from({ length: nlP }, (_, i) => Array.from({ length: ncP }, (_, j) => (grille[i] && grille[i][j]) || ''));
      const nombre = c => /^[-−+]?\d+([.,]\d+)?([eE][-−+]?\d+)?$/.test(c.replace(/\s/g, ''));
      const ent = rows.length > 1 && ([...tb.rows[0].cells].every(c => c.tagName === 'TH') || !!tb.tHead || (rows[0].every(c => c && !nombre(c)) && rows.slice(1).some(r => r.some(nombre))));
      // mise en forme des cases gardée (gras, italique, souligné, couleurs) : collé depuis le tableur du site, Excel ou Google Sheets
      const st = {};
      [...tb.rows].forEach(r => [...r.cells].forEach(c => {
        const [i, j] = pos.get(c), css = c.style, x = {}, gras = c.querySelector('b, strong') && c.textContent.trim() === c.querySelector('b, strong').textContent.trim();
        if (gras || /^(bold|[6-9]00)$/.test(css.fontWeight)) x.b = 1; if (/italic/.test(css.fontStyle)) x.i = 1; if (/underline/.test(css.textDecoration)) x.u = 1;
        if (css.color) x.fg = css.color; if (css.backgroundColor) x.bg = css.backgroundColor;
        if (Object.keys(x).length) st[`${i},${j}`] = x;
      }));
      const f = figSure({ k: 'tab', rows, ent, st, mg });
      const pl = document.createElement('div');
      if (f) { pl.textContent = JETON + 'T' + figs.length + JETON; figs.push(f); }
      tb.replaceWith(pl);
    });
    fr.querySelectorAll('[data-t="fig"]').forEach(x => { const j = x.textContent.match(new RegExp(JETON + 'T\\d+' + JETON)); const d = document.createElement('div'); d.textContent = j ? j[0] : ''; x.replaceWith(d); });
    // Google Docs entoure tout d'un <b style="font-weight:normal"> ; Word et Docs fixent partout taille, police et noir : on ne garde que la vraie mise en forme
    fr.querySelectorAll('b, strong').forEach(x => { if (/font-weight\s*:\s*(normal|[1-5]00)\b/i.test(x.getAttribute('style') || '')) { const sp = document.createElement('span'); sp.setAttribute('style', x.getAttribute('style')); sp.append(...x.childNodes); x.replaceWith(sp); } });
    fr.querySelectorAll('[style]').forEach(x => { x.style.fontSize = ''; const c = (x.style.color || '').replace(/\s/g, ''); if (/^(#000(000)?|rgb\(0,0,0\)|black|windowtext)$/i.test(c)) x.style.color = ''; if (/^(#fff(fff)?|rgb\(255,255,255\)|white|transparent)$/i.test((x.style.backgroundColor || '').replace(/\s/g, ''))) x.style.backgroundColor = ''; });
    fr.querySelectorAll('font[size]').forEach(x => x.removeAttribute('size'));
    fr.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(x => { x.setAttribute('data-id', nouvelId()); x.setAttribute('data-t', /^H[12]$/.test(x.tagName) ? x.tagName.toLowerCase() : 'h3'); });   // titres collés gardés comme titres
    fr.querySelectorAll('[data-id]:not(h1, h2, h3, h4, h5, h6)').forEach(x => x.setAttribute('data-id', nouvelId()));   // copié depuis un document du site : nouveaux identifiants
    const zone = document.createElement('div'); zone.appendChild(fr);
    const e = lireDom(zone, null);
    const blocs = e.ordre.map(id => e.b[id]).filter((x, k, l) => x.t === 'fig' || (x.h || '').trim() || (k > 0 && k < l.length - 1));
    if (!blocs.length && !figs.length) return false;
    const al = { c: ' data-al="c"', d: ' data-al="d"', j: ' data-al="j"' };
    const morceau = blocs.length === 1 && blocs[0].t === 'p' && !figs.length ? blocs[0].h
      : blocs.map(x => `<div class="tx-b" data-id="${nouvelId()}" data-t="${x.t}"${al[x.al] || ''}>${x.h || '<br>'}</div>`).join('');
    let morceauRendu = morceau;
    if (morceau.includes('data-eq=')) { const tpl = document.createElement('template'); tpl.innerHTML = morceau; remplirEquations(tpl.content); morceauRendu = tpl.innerHTML; }   // équations collées : dessinées avant d'entrer dans la page
    document.execCommand('insertHTML', false, morceauRendu);
    remplirEquations(racine.current);
    // relecture de la page : les marques deviennent les tableaux collés (placés après leur paragraphe)
    const el = racine.current; let d = lireDom(el, docRef.current);
    if (figs.length) {
      const ordre = [], b = {};
      d.ordre.forEach(id => {
        const x = d.b[id], re = new RegExp(JETON + 'T(\\d+)' + JETON, 'g'), trouves = x.t !== 'fig' ? [...(x.h || '').matchAll(re)].map(m => Number(m[1])) : [];
        if (!trouves.length) { ordre.push(id); b[id] = x; return; }
        const h = x.h.replace(re, '').replace(/^(<br>)+|(<br>)+$/g, '');
        if (enTexteBrut(h).trim()) { ordre.push(id); b[id] = { ...x, h }; }
        trouves.forEach(k => { if (figs[k]) { const n = nouvelId(); ordre.push(n); b[n] = { t: 'fig', f: figs[k] }; } });
      });
      if (!ordre.length || b[ordre[ordre.length - 1]].t === 'fig') { const n = nouvelId(); ordre.push(n); b[n] = { t: 'p', h: '' }; }
      d = { ordre, b };
    }
    if (JSON.stringify(d).length > TAILLE_MAX) { setMsg('Ce qui est collé rendrait le document trop volumineux pour être enregistré.'); rendreDans(el, assainirDoc(docRef.current), verrou); return true; }
    if (figs.length) { const pos = lireSelection(el); rendreDans(el, d, verrou); poserSelection(el, pos); }
    dernier.current = JSON.stringify(d); setEtat(d);
    return true;
  };
  const coller = ev => {
    if (lecture) return;
    const dt = ev.clipboardData || window.clipboardData; if (!dt) return;
    ev.preventDefault();
    const ca = caseActive.current;
    if (ca && ca.td && ca.td.contains(ev.target)) { document.execCommand('insertText', false, (dt.getData('text/plain') || '').replace(/\r\n?/g, '\n').replace(/\t/g, ' ')); return; }   // dans une case : texte seul
    const html = dt.getData('text/html') || '', txt = (dt.getData('text/plain') || '').replace(/\r\n?/g, '\n');
    const image = [...(dt.files || [])].find(f => /^image\//.test(f.type)) || [...(dt.items || [])].map(i => (i.kind === 'file' && /^image\//.test(i.type) ? i.getAsFile() : null)).find(Boolean);
    setMsg('');
    // graphique copié dans le tableur du site (Ctrl+C) : il redevient une figure, placée sous le paragraphe du curseur
    const figSite = html && figureCollee(html), fSite = figSite && figSure(figSite);
    if (fSite) { if (poserFigure(fSite, curseurCible(), null)) setOk('Graphique collé. Tirez son coin (en bas à droite) pour l’agrandir ou le réduire.'); return; }
    try { if (html.trim() && collerHtml(html)) return; } catch { /* collage riche impossible : on colle le texte seul */ }
    // texte en colonnes (tabulations), venu d'un tableur sans tableau HTML : un tableau du document
    const lignesTab = txt.replace(/\n+$/, '').split('\n');
    if (lignesTab.length >= 2 && lignesTab.every(l => l.includes('\t'))) {
      const rows = lignesTab.map(l => l.split('\t').map(c => c.trim())), f = figSure({ k: 'tab', rows, ent: rows[0].every(c => c && !/^[-−+]?\d+([.,]\d+)?$/.test(c)) });
      if (f && poserFigure(f, curseurCible(), null)) return;
    }
    if (txt) { document.execCommand('insertText', false, txt); pousser(); return; }
    if (image) {   // capture d'écran ou image copiée : elle est réduite puis insérée après le paragraphe du curseur
      const cible = curseurCible();
      setOk('Image en cours d’ajout…');
      preparerImage(image).then(src => { if (poserFigure({ k: 'photo', src }, cible, null)) setOk('Image collée. Tirez son coin (en bas à droite) pour l’agrandir ou la réduire.'); })
        .catch(e => setMsg(e.message || 'Image impossible à coller.'));
      return;
    }
    setMsg('Rien à coller : le presse-papiers ne contient ni texte ni image.');
  };
  const inserer = k => {
    if (!k || !MODELES[k]) return;
    if (!estVide(doc) && !window.confirm('Remplacer le contenu actuel du document par ce modèle ? (Vous pourrez annuler avec ↶.)')) return;
    h.etape(() => setEtat(MODELES[k].doc()));
  };
  // figures venues du tableur ou du grapheur (passerelle.js)
  const ouvrirFigures = () => {
    const b = blocsChoisis(), dernier = b[b.length - 1];
    setPanneau(p => (p ? null : { cible: dernier ? dernier.getAttribute('data-id') : null, liste: lireFigures(), legs: {} }));
  };
  const insererFigure = x => {
    const cur = assainirDoc(doc), idN = nouvelId(), ordre = [...cur.ordre], b = { ...cur.b }, leg = (panneau.legs[x.id] || '').trim();
    b[idN] = { t: 'fig', f: { ...x.f, leg } };
    let k = panneau.cible ? ordre.indexOf(panneau.cible) : -1; if (k < 0) k = ordre.length - 1;
    ordre.splice(k + 1, 0, idN);
    if (k + 1 === ordre.length - 1) { const idP = nouvelId(); ordre.push(idP); b[idP] = { t: 'p', h: '' }; }
    const suivant = { ordre, b };
    if (JSON.stringify(suivant).length > TAILLE_MAX) { setMsg('Cette figure rendrait le document trop volumineux pour être enregistré : insérez-en une plus petite.'); return; }
    setMsg(''); h.etape(() => setEtat(suivant)); setPanneau(null);
  };
  // pose (ou remplace) une figure dans le document ; contrôle la taille totale
  const poserFigure = (f, cible, remplace) => {
    const cur = assainirDoc(docRef.current), ordre = [...cur.ordre], b = { ...cur.b };
    let idF = remplace;
    if (remplace && b[remplace]) b[remplace] = { t: 'fig', f };
    else {
      const idN = nouvelId(); b[idN] = { t: 'fig', f }; idF = idN;
      let k = cible ? ordre.indexOf(cible) : -1; if (k < 0) k = ordre.length - 1;
      ordre.splice(k + 1, 0, idN);
      if (k + 1 === ordre.length - 1) { const idP = nouvelId(); ordre.push(idP); b[idP] = { t: 'p', h: '' }; }
    }
    const suivant = { ordre, b };
    if (JSON.stringify(suivant).length > TAILLE_MAX) { setMsg('Cet ajout rendrait le document trop volumineux pour être enregistré : retirez une image ou un tableau, ou prenez-en un plus petit.'); return false; }
    setMsg(''); h.etape(() => setEtat(suivant)); return idF;   // identifiant de la figure posée (vrai)
  };
  // arrivée par « Insérer dans mon rapport » (tableur, grapheur) : la figure déposée est posée à la fin du document, une seule fois
  const autoFait = useRef(false);
  useEffect(() => {
    if (autoFait.current) return;
    const id = lireInsertionAuto(); if (!id) return;
    autoFait.current = true; effacerInsertionAuto();
    const x = lireFigures().find(y => y.id === id); if (!x) return;
    if (poserFigure(x.f, null, null)) { setMsg(''); setOk(x.f.k === 'img' ? 'Le graphique a été ajouté à la fin de votre document. Vous pouvez écrire autour, ou le retirer avec la croix.' : 'Le tableau a été ajouté à la fin de votre document. Vous pouvez écrire autour, ou le retirer avec la croix.'); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const curseurCible = () => { const b = blocsChoisis(), d = b[b.length - 1]; return d ? d.getAttribute('data-id') : null; };
  const insererSaut = () => { if (poserFigure({ k: 'saut' }, curseurCible(), null)) setOk(''); };
  // Panneau « Tableau » : contenu, puis présentation (largeurs w, taille fs, alignement ca, bordures bo, mise en forme des cases st : voir texteDoc.js)
  // Insertion d'un tableau : 3 × 3 cases vides (1re ligne en en-tête), posé dans la page ; on écrit tout de suite dans la première case
  const ouvrirTableau = () => {
    const f = figSure({ k: 'tab', rows: [['', '', ''], ['', '', ''], ['', '', '']], ent: true, ca: 'ccc' });
    const id = f && poserFigure(f, curseurCible(), null);
    if (id) { caseActive.current = { td: null, id, i: 0, j: 0, off: 0 }; setTabEdit({ id, sel: { i: 0, j: 0, i2: 0, j2: 0 } }); }
  };
  // ── Largeur des colonnes d'un tableau : on tire le bord d'une colonne directement dans la page ──
  const redim = useRef(null), survolTab = useRef(null);
  const bordColonne = ev => {
    if (lecture || !ev.target.closest) return null;
    const cel = ev.target.closest('.tx-tab td, .tx-tab th'); if (!cel || !racine.current || !racine.current.contains(cel)) return null;
    const r = cel.getBoundingClientRect(), marge = ev.pointerType === 'touch' ? 12 : 6, c0 = Number(cel.getAttribute('data-c') ?? [...cel.parentElement.children].indexOf(cel)), j = c0 + (cel.colSpan || 1) - 1;   // case fusionnée : son bord droit est celui de sa dernière colonne
    if (Math.abs(ev.clientX - r.right) <= marge) return { table: cel.closest('table'), j };
    if (c0 > 0 && Math.abs(ev.clientX - r.left) <= marge) return { table: cel.closest('table'), j: c0 - 1 };
    return null;
  };
  const largeurTexte = () => {   // largeur du texte de la page, à l'échelle de l'écran (zoom compris)
    const el = racine.current, cs = window.getComputedStyle(el), z = el.getBoundingClientRect().width / (el.offsetWidth || 1);
    return (el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * z;
  };
  const poserLargeursDom = (table, pcts) => {
    let cg = table.querySelector('colgroup');
    if (!cg) { cg = document.createElement('colgroup'); pcts.forEach(() => cg.appendChild(document.createElement('col'))); table.insertBefore(cg, table.firstChild); }
    [...cg.children].forEach((c, k) => { c.style.width = pcts[k] + 'cqi'; });
    table.style.tableLayout = 'fixed'; table.style.width = pcts.reduce((a, b) => a + b, 0) + 'cqi';
  };
  // largeur affichée de chaque colonne : d'après une case non fusionnée de la colonne (sinon la case fusionnée partagée également)
  const largeursColonnes = table => {
    const nc = Math.max(...[...table.rows].map(tr => [...tr.cells].reduce((s, c) => s + (c.colSpan || 1), 0))), l = Array(nc).fill(0), large = Array(nc).fill(0);
    [...table.rows].forEach(tr => [...tr.cells].forEach(c => { const j = Number(c.getAttribute('data-c')), n = c.colSpan || 1, w = c.getBoundingClientRect().width;
      if (n === 1 && !l[j]) l[j] = w; else for (let k = j; k < j + n && k < nc; k++) if (!large[k]) large[k] = w / n; }));
    return l.map((x, k) => x || large[k] || 30);
  };
  const figureDe = table => { const bl = table.closest('[data-id]'), id = bl && bl.getAttribute('data-id'), x = id && assainirDoc(docRef.current).b[id]; return x && x.f && x.f.k === 'tab' ? { id, f: x.f } : null; };
  const survolPage = ev => {
    if (redim.current) return;
    const b = bordColonne(ev), t = b ? b.table : null;
    if (survolTab.current && survolTab.current !== t) survolTab.current.classList.remove('tx-tab-redim');
    if (t) t.classList.add('tx-tab-redim');
    survolTab.current = t;
  };
  // ── Taille d'une image : on tire la poignée de son coin bas-droit (largeur en % du texte, la hauteur suit) ──
  const figureImage = el => { const bl = el.closest('[data-id]'), id = bl && bl.getAttribute('data-id'), x = id && assainirDoc(docRef.current).b[id]; return x && x.f && ['img', 'photo', 'dessin'].includes(x.f.k) ? { id, f: x.f } : null; };
  const tirerImage = ev => {
    const p = ev.target.closest && ev.target.closest('.tx-img-poignee'); if (!p || lecture || ev.button > 0) return false;
    const img = p.parentElement && p.parentElement.querySelector('img'), fig = img && figureImage(img); if (!fig) return true;
    ev.preventDefault(); ev.stopPropagation();
    const texteW = largeurTexte(), w0 = img.getBoundingClientRect().width, x0 = ev.clientX;
    if (!(texteW > 0)) return true;
    let pct = Math.round(w0 / texteW * 1000) / 10;
    document.body.classList.add('tx-img-en-cours');
    const bouger = e => { pct = Math.round(Math.max(LARGEUR_IMAGE_MIN, Math.min(img.closest('.tx-fl') ? 80 : 100, (w0 + e.clientX - x0) / texteW * 100)) * 10) / 10; img.style.width = pct + 'cqi'; };
    const lacher = () => {
      window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', lacher); window.removeEventListener('pointercancel', lacher);
      document.body.classList.remove('tx-img-en-cours');
      if (fig.f.lw && Math.abs(fig.f.lw - pct) < 0.3) return;
      poserFigure({ ...fig.f, lw: pct }, null, fig.id);
    };
    window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', lacher); window.addEventListener('pointercancel', lacher);
    return true;
  };
  // ── Tableau modifié directement dans la page : clic dans une case pour écrire ; Maj + clic, glisser ou « Étendre » pour choisir plusieurs cases ;
  //    barre « Tableau » au-dessus de la page (lignes, colonnes, fusion, gras…). La case en cours devient une petite zone de texte (contenteditable
  //    « plaintext-only ») dans la figure, qui reste non modifiable par ailleurs. Chaque frappe met à jour les données du tableau sans réafficher la page.
  const caseActive = useRef(null);   // { td, id, i, j, off } : case en cours de saisie (off : position du curseur, pour la retrouver après un réaffichage)
  const [tabEdit, setTabEdit] = useState(null);   // { id, sel: { i, j, i2, j2 }, etendre } : tableau dont la barre est affichée
  const tabEditRef = useRef(null), bandeTab = useRef(null), garderDefil = useRef(null);
  useLayoutEffect(() => { tabEditRef.current = tabEdit; });
  const celluleDe = el => {
    const td = el && el.closest && el.closest('.tx-tab td, .tx-tab th'); if (!td || !racine.current || !racine.current.contains(td)) return null;
    const fig = td.closest('.tx-fig'); if (!fig || (verrou && fig.getAttribute('data-v') === '1')) return null;   // partie imposée du modèle : pas modifiable
    return { td, id: fig.getAttribute('data-id'), i: td.parentElement.rowIndex, j: Number(td.getAttribute('data-c')) };
  };
  const desactiverCase = () => { const c = caseActive.current; if (c && c.td) c.td.removeAttribute('contenteditable'); caseActive.current = null; };
  const activerCase = (td, id, i, j, off = null) => {
    if (caseActive.current && caseActive.current.td && caseActive.current.td !== td) caseActive.current.td.removeAttribute('contenteditable');
    td.setAttribute('contenteditable', 'plaintext-only');
    caseActive.current = { td, id, i, j, off };
    if (off !== null) { td.focus({ preventScroll: true }); placerDans(td, off); }
  };
  const fermerTabDirect = () => { desactiverCase(); setTabEdit(null); };
  // frappe dans une case : seules les données du tableau changent (la page n'est pas réaffichée, le curseur reste en place)
  const saisieCase = ev => {
    const c = caseActive.current; if (!c || !c.td || ev.target !== c.td) return false;
    const x = figDeTableau(docRef.current, c.id); if (!x) return true;
    const t = texteCase(c.td), rows = x.f.rows.map((r, a) => (a === c.i ? r.map((v, b) => (b === c.j ? t : v)) : r));
    const f = { ...x.f, rows }; delete f.src;   // données modifiées ici : le tableau ne suit plus le tableur
    const cur = docRef.current, ap = { ...cur, b: { ...cur.b, [c.id]: { ...x, f } } };
    if (JSON.stringify(ap).length > TAILLE_MAX) { setMsg('Le document est trop volumineux : ce texte ne peut pas être enregistré.'); return true; }
    dernier.current = JSON.stringify({ ordre: ap.ordre, b: ap.b }); docRef.current = ap; setEtat(ap);
    return true;
  };
  // action de la barre « Tableau » (texteTableau.js) : le tableau est réaffiché, la case choisie redevient active
  const actionTab = op => {
    const te = tabEditRef.current; if (!te) return;
    const x = figDeTableau(docRef.current, te.id); if (!x) return;
    const f = x.f, nc = f.rows[0].length, o = { rows: f.rows, st: f.st || {}, mg: f.mg || [], ca: (f.ca || 'd'.repeat(nc)).padEnd(nc, 'd'), w: f.w || null, sel: te.sel };
    const res = op(o); if (!res || !Object.keys(res).length) return;
    const n = { ...o, ...res };
    if (n.rows.length > 30 || n.rows[0].length > 12) { setMsg('Un tableau a au plus 30 lignes et 12 colonnes.'); return; }
    const g = { ...f, rows: n.rows, st: n.st, mg: n.mg, ca: n.ca, w: n.w };
    for (const k of ['fs', 'bo', 'ent', 'leg']) if (k in res) g[k] = res[k];   // réglages de tout le tableau
    if (!g.fs) delete g.fs; if (!g.bo) delete g.bo; if (!g.leg) delete g.leg;
    if (!g.w) delete g.w; if (!Object.keys(g.st).length) delete g.st; if (!g.mg.length) delete g.mg; if (!/[gc]/.test(g.ca)) delete g.ca;
    if (JSON.stringify(n.rows) !== JSON.stringify(f.rows)) delete g.src;
    const fig = figSure(g); if (!fig) return;
    const s = rectSel({ mg: fig.mg || [], sel: n.sel }), un = s.a === s.c && s.b === s.d && n.sel.i === (n.sel.i2 ?? n.sel.i) && n.sel.j === (n.sel.j2 ?? n.sel.j);
    const cd = cadre.current; garderDefil.current = { y: window.scrollY, c: cd ? cd.scrollTop : 0 };   // la page ne doit pas sauter après le réaffichage
    if (poserFigure(fig, null, te.id)) {
      setTabEdit({ id: te.id, sel: n.sel });
      const garder = un || op === fusionner;   // une seule case (ou la case fusionnée) : on peut continuer à y écrire
      if (garder) caseActive.current = { td: null, id: te.id, i: s.a, j: s.b, off: null }; else desactiverCase();
    }
  };
  const colorerCases = (cle, val) => o => {
    const st = { ...o.st };
    casesDuRect(rectSel(o)).forEach(k => { const x = { ...(st[k] || {}) }; if (val) x[cle] = val; else delete x[cle]; if (Object.keys(x).length) st[k] = x; else delete st[k]; });
    return { st };
  };
  const alignerColonnes = a => o => { const r = rectSel(o), ca = o.ca.split(''); for (let j = r.b; j <= r.d; j++) ca[j] = a; return { ca: ca.join('') }; };
  const basculerCases = cle => o => {
    const st = { ...o.st }, cs = casesDuRect(rectSel(o)), on = !cs.every(k => st[k] && st[k][cle]);
    cs.forEach(k => { const x = { ...(st[k] || {}) }; if (on) x[cle] = 1; else delete x[cle]; if (Object.keys(x).length) st[k] = x; else delete st[k]; });
    return { st };
  };
  const appuiCase = ev => {
    if (lecture || ev.button > 0) return;
    const c = celluleDe(ev.target);
    if (!c) { if (tabEditRef.current || caseActive.current) fermerTabDirect(); return; }
    const te = tabEditRef.current;
    if (te && te.id === c.id && (ev.shiftKey || te.etendre)) {   // étendre la sélection jusqu'à cette case
      ev.preventDefault(); desactiverCase(); window.getSelection().removeAllRanges();
      setTabEdit({ id: c.id, sel: { ...te.sel, i2: c.i, j2: c.j } }); return;
    }
    activerCase(c.td, c.id, c.i, c.j);
    setTabEdit({ id: c.id, sel: { i: c.i, j: c.j, i2: c.i, j2: c.j } });
    const bouger = e => {   // glisser d'une case à l'autre : plusieurs cases choisies
      const d = celluleDe(document.elementFromPoint(e.clientX, e.clientY)); if (!d || d.id !== c.id) return;
      setTabEdit(s => { if (!s || s.id !== c.id || (s.sel.i2 === d.i && s.sel.j2 === d.j)) return s; return { ...s, sel: { ...s.sel, i2: d.i, j2: d.j } }; });
      if (d.td !== c.td && caseActive.current) { desactiverCase(); window.getSelection().removeAllRanges(); }
    };
    const fin = () => { window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', fin); window.removeEventListener('pointercancel', fin); };
    window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', fin); window.addEventListener('pointercancel', fin);
    const px = ev.clientX, py = ev.clientY;   // le curseur va là où on a cliqué (la case n'était pas encore modifiable au moment du clic)
    setTimeout(() => {
      const a = caseActive.current; if (!a || a.td !== c.td) return;
      if (document.activeElement !== c.td) c.td.focus({ preventScroll: true });
      const p = document.caretRangeFromPoint ? document.caretRangeFromPoint(px, py) : null, q = !p && document.caretPositionFromPoint ? document.caretPositionFromPoint(px, py) : null;
      const n = p ? p.startContainer : q && q.offsetNode, o = p ? p.startOffset : q && q.offset;
      if (n && c.td.contains(n)) { const r = document.createRange(); r.setStart(n, o); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
      else placerDans(c.td, c.td.textContent.length);
    }, 0);
  };
  // Plusieurs cases choisies (aucune n'est en cours de saisie) : Suppr / Retour arrière vident toutes les cases choisies d'un coup ; les flèches déplacent
  // la sélection (Maj + flèche l'agrandit). Renvoie true si la touche a été utilisée.
  const toucheSelectionCases = ev => {
    const te = tabEditRef.current, x = te && figDeTableau(docRef.current, te.id); if (!x) return false;
    if (surToucheHistorique(h, ev, true)) { pousser(); return true; }   // Ctrl+Z / Ctrl+Y marchent aussi quand plusieurs cases sont choisies
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return false;
    if (ev.key === 'Delete' || ev.key === 'Backspace') {
      ev.preventDefault();
      actionTab(o => { const r = rectSel(o); return { rows: o.rows.map((l, a) => l.map((v, b) => (a >= r.a && a <= r.c && b >= r.b && b <= r.d ? '' : v))) }; });
      return true;
    }
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key];
    if (!d) return false;
    ev.preventDefault();
    const nl = x.f.rows.length, nc = x.f.rows[0].length, s = te.sel, i2 = s.i2 ?? s.i, j2 = s.j2 ?? s.j;
    const ni = Math.max(0, Math.min(nl - 1, i2 + d[0])), nj = Math.max(0, Math.min(nc - 1, j2 + d[1]));
    if (ev.shiftKey) { setTabEdit({ id: te.id, sel: { ...s, i2: ni, j2: nj } }); return true; }
    const td = celluleCouvrante(racine.current, te.id, ni, nj), c = td && celluleDe(td);
    if (c) { activerCase(c.td, c.id, c.i, c.j, texteCase(c.td).length); setTabEdit({ id: c.id, sel: { i: c.i, j: c.j, i2: c.i, j2: c.j } }); }
    return true;
  };
  // Après un glissé sur plusieurs cases, aucun élément de la page n'a le focus : la touche est donc écoutée sur tout le document
  const toucheSelRef = useRef(null); toucheSelRef.current = toucheSelectionCases;
  useEffect(() => {
    const f = ev => {
      if (ev.defaultPrevented || !tabEditRef.current || (caseActive.current && caseActive.current.td)) return;
      const a = document.activeElement; if (a && a !== document.body && !(racine.current && racine.current.contains(a))) return;   // un champ ou un bouton ailleurs a le focus : on ne touche à rien
      toucheSelRef.current(ev);
    };
    document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f);
  }, []);
  const toucheCase = (ev, c) => {
    if (ev.key === 'Escape') { ev.preventDefault(); const td = c.td; fermerTabDirect(); td.blur(); return; }
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); return; }
    if ((ev.key === 'Home' || ev.key === 'End') && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); placerDans(c.td, ev.key === 'Home' ? 0 : texteCase(c.td).length); return; }   // sans cela, le curseur sortirait de la case
    const raccourci = (ev.ctrlKey || ev.metaKey) && !ev.altKey && { b: 'b', i: 'i', u: 'u' }[ev.key.toLowerCase()];
    if (raccourci) { ev.preventDefault(); actionTab(basculerCases(raccourci)); return; }
    if ((ev.key === 'a' || ev.key === 'A') && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); const r = document.createRange(); r.selectNodeContents(c.td); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); return; }
    const fl = { ArrowUp: 'h', ArrowDown: 'b', ArrowLeft: 'g', ArrowRight: 'd' }[ev.key];
    if (fl && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {   // flèches : on passe à la case voisine quand le curseur est au bord du texte de la case
      const sel = window.getSelection(), t = texteCase(c.td), off = offsetDans(c.td), ligne = t.slice(0, off ?? 0);
      if (off !== null && sel && sel.isCollapsed) {
        const dans = (fl === 'g' && off === 0) || (fl === 'd' && off >= t.length) || (fl === 'h' && !ligne.includes('\n')) || (fl === 'b' && !t.slice(off).includes('\n'));
        if (dans) {
          const tr = c.td.parentElement, j0 = Number(c.td.getAttribute('data-c')), i0 = tr.rowIndex;
          let cible = null, pos = 0;
          if (fl === 'h' || fl === 'b') { cible = celluleCouvrante(racine.current, c.id, fl === 'h' ? i0 - 1 : i0 + (c.td.rowSpan || 1), j0); if (cible) pos = Math.min(off, texteCase(cible).length); }
          else { const cases = [...c.td.closest('table').querySelectorAll('td, th')], v = cases[cases.indexOf(c.td) + (fl === 'g' ? -1 : 1)]; if (v) { cible = v; pos = fl === 'g' ? texteCase(v).length : 0; } }
          const d = cible && celluleDe(cible);
          if (d) { ev.preventDefault(); activerCase(d.td, d.id, d.i, d.j, pos); setTabEdit({ id: d.id, sel: { i: d.i, j: d.j, i2: d.i, j2: d.j } }); }
        }
      }
      return;
    }
    if (ev.key !== 'Tab') return;
    ev.preventDefault();   // Tabulation : case suivante (Maj : précédente) ; après la dernière case, une ligne est ajoutée
    const cases = [...c.td.closest('table').querySelectorAll('td, th')], k = cases.indexOf(c.td), suiv = cases[k + (ev.shiftKey ? -1 : 1)];
    if (suiv) { const d = celluleDe(suiv); if (d) { activerCase(d.td, d.id, d.i, d.j, d.td.textContent.length); setTabEdit({ id: d.id, sel: { i: d.i, j: d.j, i2: d.i, j2: d.j } }); } return; }
    if (ev.shiftKey) return;
    const x = figDeTableau(docRef.current, c.id); if (!x || x.f.rows.length >= 30) return;
    tabEditRef.current = { id: c.id, sel: { i: c.i, j: c.j, i2: c.i, j2: c.j } };
    actionTab(o => { const r = insererTab(o, 0, o.rows.length); return { ...r, sel: { i: o.rows.length, j: 0, i2: o.rows.length, j2: 0 } }; });
  };
  // après chaque affichage : la case en cours est retrouvée (si la page a été réaffichée) et les cases choisies sont surlignées
  useLayoutEffect(() => {
    const el = racine.current; if (!el) return;
    const c = caseActive.current;
    if (c && (!c.td || !c.td.isConnected)) {
      const td = celluleCouvrante(el, c.id, c.i, c.j);
      if (td) activerCase(td, c.id, Number(td.parentElement.rowIndex), Number(td.getAttribute('data-c')), c.off ?? td.textContent.length); else caseActive.current = null;
    }
    const gd = garderDefil.current; garderDefil.current = null;
    if (gd) { if (Math.abs(window.scrollY - gd.y) > 1) window.scrollTo(window.scrollX, gd.y); if (cadre.current && Math.abs(cadre.current.scrollTop - gd.c) > 1) cadre.current.scrollTop = gd.c; }
    el.querySelectorAll('.tx-case-sel').forEach(x => x.classList.remove('tx-case-sel'));
    const te = tabEdit, x = te && figDeTableau(doc, te.id);
    if (!x) return;
    const fig = el.querySelector(`.tx-fig[data-id="${CSS.escape(te.id)}"]`); if (!fig) return;
    const bd = bandeTab.current, cd = cadre.current;   // barre « Tableau » juste au-dessus du tableau (en dessous s'il n'y a pas la place)
    if (bd && cd) {
      const fr = (fig.querySelector('table') || fig).getBoundingClientRect(), cr = cd.getBoundingClientRect(), pr = el.getBoundingClientRect();
      let top = fr.top - cr.top + cd.scrollTop - bd.offsetHeight - 6;
      if (fr.top - bd.offsetHeight - 6 < Math.max(0, cr.top)) top = fr.bottom - cr.top + cd.scrollTop + 6;
      bd.style.top = Math.round(top) + 'px'; bd.style.left = Math.round(Math.max(4, pr.left - cr.left)) + 'px'; bd.style.maxWidth = Math.round(Math.max(260, pr.width)) + 'px';
    }
    const r = rectSel({ mg: x.f.mg || [], sel: te.sel }); if (r.a === r.c && r.b === r.d) return;
    fig.querySelectorAll('.tx-tab td, .tx-tab th').forEach(td => { const i = td.parentElement.rowIndex, j = Number(td.getAttribute('data-c')); if (i >= r.a && i <= r.c && j >= r.b && j <= r.d) td.classList.add('tx-case-sel'); });
  });
  useEffect(() => {
    const sel = () => { const c = caseActive.current; if (!c || !c.td || !c.td.isConnected) return; const o = offsetDans(c.td); if (o !== null) c.off = o; };
    const dehors = ev => {   // clic hors de la page et de la barre « Tableau » : on quitte le tableau
      if (!tabEditRef.current && !caseActive.current) return;
      const t = ev.target; if (t && t.closest && (t.closest('[data-tab-direct]') || t.closest('.mo-barre-format') || (racine.current && racine.current.contains(t)))) return;
      const c = caseActive.current; if (c && c.td) c.td.removeAttribute('contenteditable'); caseActive.current = null; setTabEdit(null);
    };
    document.addEventListener('selectionchange', sel); document.addEventListener('pointerdown', dehors, true);
    return () => { document.removeEventListener('selectionchange', sel); document.removeEventListener('pointerdown', dehors, true); };
  }, []);
  const appuiPage = ev => {
    if (tirerImage(ev)) return;
    const b = bordColonne(ev); if (!b) { appuiCase(ev); return; }
    if (ev.button > 0) return;
    const fig = figureDe(b.table); if (!fig) return;
    ev.preventDefault(); ev.stopPropagation();
    const larg = largeursColonnes(b.table), texteW = largeurTexte();
    if (!(texteW > 0)) return;
    const min = texteW * LARGEUR_COL_MIN / 100;
    const pcts = l => l.map(x => Math.round(x / texteW * 1000) / 10);
    redim.current = { ...fig, j: b.j, x0: ev.clientX, larg, texteW, table: b.table, fin: pcts(larg) };
    document.body.classList.add('tx-redim-en-cours');
    const bouger = e => {
      const r = redim.current; if (!r) return;
      const l = [...r.larg], autres = l.reduce((a, x) => a + x, 0) - l[r.j];
      l[r.j] = Math.max(min, Math.min(r.texteW - autres, r.larg[r.j] + e.clientX - r.x0));
      r.fin = pcts(l); poserLargeursDom(r.table, r.fin);
    };
    const lacher = () => {
      window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', lacher); window.removeEventListener('pointercancel', lacher);
      document.body.classList.remove('tx-redim-en-cours');
      const r = redim.current; redim.current = null; if (!r) return;
      if (Math.abs(r.fin[r.j] - pcts(r.larg)[r.j]) < 0.3 && r.f.w) return;   // simple clic sur le bord
      poserFigure({ ...r.f, w: r.fin.map(x => Math.max(LARGEUR_COL_MIN, x)) }, null, r.id);
    };
    window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', lacher); window.addEventListener('pointercancel', lacher);
  };
  const ouvrirDessin = () => { setOutilIns(null); setPanneau(null); setDessin({ cible: curseurCible(), remplace: null, f: null }); };
  const validerDessin = f => {
    const d = dessin; if (!d) return;
    const ancien = d.remplace && assainirDoc(docRef.current).b[d.remplace];
    const g = { ...f, leg: ancien && ancien.f ? ancien.f.leg || '' : '' };
    if (ancien && ancien.f && ancien.f.lw) g.lw = ancien.f.lw;
    if (poserFigure(g, d.cible, d.remplace)) { setDessin(null); setOk(d.remplace ? 'Dessin modifié.' : 'Dessin ajouté. Tirez son coin pour l’agrandir ou le réduire ; ✎ pour le modifier.'); }
  };
  const doubleClicPage = ev => {
    const figD = !lecture && ev.target.closest && ev.target.closest('.tx-fig');
    if (figD && !ev.target.closest('.tx-img-poignee')) { const id = figD.getAttribute('data-id'), x = assainirDoc(docRef.current).b[id]; if (x && x.f && x.f.k === 'dessin') { ev.preventDefault(); setDessin({ cible: null, remplace: id, f: x.f }); return; } }   // double-clic sur le bord d'une colonne : le tableau reprend des largeurs automatiques ; sur la poignée d'une image : taille d'origine
    const p = !lecture && ev.target.closest && ev.target.closest('.tx-img-poignee');
    if (p) { const fi = figureImage(p); if (fi && fi.f.lw) { ev.preventDefault(); const f = { ...fi.f }; delete f.lw; poserFigure(f, null, fi.id); } return; }
    const b = bordColonne(ev); if (!b) return;
    const fig = figureDe(b.table); if (!fig || !fig.f.w) return;
    ev.preventDefault(); const f = { ...fig.f }; delete f.w; poserFigure(f, null, fig.id);
  };
  const ouvrirImage = () => { setMsg(''); fichierImage.current && fichierImage.current.click(); };
  const imageChoisie = async ev => {
    const fichier = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!fichier) return;
    const cible = curseurCible();
    try { setMsg('Préparation de l’image…'); const src = await preparerImage(fichier); setMsg(''); setOutilIns({ type: 'photo', cible, src, leg: '' }); }
    catch (e) { setMsg(e.message || 'Image impossible à importer.'); }
  };
  const validerImage = () => { if (poserFigure({ k: 'photo', src: outilIns.src, leg: outilIns.leg.trim() }, outilIns.cible, null)) setOutilIns(null); };
  const insererSymbole = t => { racine.current.focus(); document.execCommand('insertText', false, t); pousser(); };
  // ── Équations ──
  const blocDe = n => { const el = racine.current; let e = n && (n.nodeType === 1 ? n : n.parentNode); while (e && e.parentNode !== el) e = e.parentNode; return e && e.parentNode === el ? e : null; };
  // texte sélectionné → forme linéaire (indices et exposants du texte gardés : H₂O, m²), puis jetons d'équation
  const lineaireDe = n => {
    if (n.nodeType === 3) return n.data.replace(/\u200b/g, '');
    if (n.nodeType !== 1 && n.nodeType !== 11) return '';
    if (n.nodeType === 1 && n.hasAttribute('data-eq')) { const t = decoderEq(n.getAttribute('data-eq')); return t ? eqVersTexte(t) : ''; }
    if (n.nodeName === 'BR') return ' ';
    const k = [...n.childNodes].map(lineaireDe).join(''), va = n.style ? n.style.verticalAlign : '';
    if (n.nodeName === 'SUB' || va === 'sub') return k ? `_(${k})` : '';
    if (n.nodeName === 'SUP' || va === 'super') return k ? `^(${k})` : '';
    return k;
  };
  const ouvrirEquation = (remp = null) => {
    if (lecture) return;
    const el = racine.current; if (!el) return;
    setOutilIns(null); setMsg('');
    if (remp) { plageEq.current = null; setEqEd({ t: decoderEq(remp.getAttribute('data-eq')) || [], remp, cle: Date.now() }); return; }
    const s = window.getSelection();
    let r = s && s.rangeCount && el.contains(s.getRangeAt(0).startContainer) && el.contains(s.getRangeAt(0).endContainer) ? s.getRangeAt(0).cloneRange() : null;
    const bA = r && blocDe(r.startContainer), bB = r && blocDe(r.endContainer);
    if (r && (!bA || bA.getAttribute('data-t') === 'fig' || bA.getAttribute('contenteditable') === 'false')) { setMsg('Placez le curseur dans le texte (pas dans un tableau, une figure ou une partie imposée) avant d’insérer une équation.'); return; }
    let t = [];
    if (r && !r.collapsed) {
      const lin = bA === bB ? lineaireDe(r.cloneContents()).replace(/\s+/g, ' ').trim() : '';
      if (lin && lin.length <= 200) t = depuisLineaire(lin); else r.collapse(false);   // sélection sur plusieurs paragraphes ou trop longue : on insère après
    }
    plageEq.current = r;
    setEqEd({ t, remp: null, conversion: t.length > 0, cle: Date.now() });
  };
  // curseur juste après l'équation (on peut continuer d'écrire)
  const curseurApres = x => { const el = racine.current; if (!el || !x.parentNode) return; el.focus({ preventScroll: true }); const r = document.createRange(); r.setStartAfter(x); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
  const validerEquation = t => {
    const el = racine.current, ed = eqEd; setEqEd(null);
    if (!el || !ed) return;
    h.etape(() => {
      if (ed.remp && el.contains(ed.remp)) {
        if (!t.length) ed.remp.remove();
        else { ed.remp.setAttribute('data-eq', encoderEq(t)); remplirEquations(ed.remp.parentNode); curseurApres(ed.remp); }
      } else if (t.length) {
        const sp = document.createElement('span'); sp.setAttribute('data-eq', encoderEq(t));
        let r = plageEq.current;
        if (!r || !el.contains(r.startContainer)) {   // pas de curseur dans la page : à la fin du dernier paragraphe de texte
          const b = [...el.children].reverse().find(c => c.getAttribute('data-t') !== 'fig' && c.getAttribute('contenteditable') !== 'false');
          if (!b) { setMsg('Aucun paragraphe où placer l’équation.'); return; }
          r = document.createRange(); r.selectNodeContents(b); r.collapse(false);
          if (b.lastChild && b.lastChild.nodeName === 'BR') r.setStartBefore(b.lastChild);
        }
        r.deleteContents();
        // jamais dans un indice, un exposant ou une autre équation : juste après
        for (let a = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode; a && a !== el && a.parentNode !== el; a = a.parentNode) if (/^(SUB|SUP)$/.test(a.nodeName) || (a.hasAttribute && a.hasAttribute('data-eq'))) { r.setStartAfter(a); r.collapse(true); }
        r.insertNode(sp);
        remplirEquations(sp.parentNode);
        curseurApres(sp);
      }
      pousser();
    });
  };
  // Annuler : retour dans la page, là où était le curseur (la sélection est gardée)
  const fermerEquation = () => {
    const ed = eqEd, el = racine.current; setEqEd(null);
    if (!el) return;
    el.focus({ preventScroll: true });
    const r = ed && ed.remp && el.contains(ed.remp) ? null : plageEq.current;
    if (ed && ed.remp && el.contains(ed.remp)) curseurApres(ed.remp);
    else if (r && el.contains(r.startContainer)) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
  };
  const supprimerEquation = () => { const ed = eqEd; setEqEd(null); if (ed && ed.remp && racine.current && racine.current.contains(ed.remp)) h.etape(() => { ed.remp.remove(); pousser(); }); };
  // tant que l'éditeur est ouvert, un clic ailleurs dans la page déplace l'endroit d'insertion
  useEffect(() => {
    if (!eqEd || eqEd.remp) return undefined;
    const f = () => { const el = racine.current, s = window.getSelection(); if (el && s && s.rangeCount && el.contains(s.getRangeAt(0).startContainer)) plageEq.current = s.getRangeAt(0).cloneRange(); };
    document.addEventListener('selectionchange', f); return () => document.removeEventListener('selectionchange', f);
  }, [eqEd]);
  const surClicPage = ev => {   // croix d'une figure
    if (lecture) return;
    const eqEl = ev.target.closest && ev.target.closest('span[data-eq]');
    if (eqEl && racine.current && racine.current.contains(eqEl)) {   // équation : on la rouvre dans l'éditeur (sauf dans une partie imposée)
      const bl = blocDe(eqEl);
      if (bl && bl.getAttribute('contenteditable') !== 'false') ouvrirEquation(eqEl);
      return;
    }
    const srcBt = ev.target.closest && ev.target.closest('.tx-fig-src');
    if (srcBt) {   // document d'origine d'une figure : toujours dans un nouvel onglet (le compte rendu reste ouvert ici)
      const o = srcBt.getAttribute('data-src-outil'), d0 = srcBt.getAttribute('data-src-doc');
      if (vueProf) { ouvrirCopie(o, d0); return; }   // le professeur lit la copie d'un élève : le tableur de l'élève, en lecture seule
      if (!ouvrirOnglet(o, d0)) { try { const d = JSON.parse(window.sessionStorage.getItem('doc-ouvert-v1') || 'null'); if (d && d.id) window.localStorage.setItem('retour-rapport-v1', JSON.stringify({ ...d, t: Date.now() })); } catch { /* sans retour proposé */ } }
      return;
    }
    const cote = ev.target.closest && ev.target.closest('.tx-fig-cote');
    if (cote) {   // figure à côté du texte : pleine ligne → à gauche → à droite → pleine ligne
      const bl = cote.closest('[data-id]'), id = bl && bl.getAttribute('data-id'), cur = assainirDoc(doc), x = id && cur.b[id];
      if (x && x.t === 'fig' && x.f) {
        const fl = x.f.fl === 'g' ? 'd' : x.f.fl === 'd' ? '' : 'g', k = x.f.k;
        // première mise à côté d'une image large : on la réduit à environ la moitié de la page, pour que le texte ait une vraie colonne (l'élève peut ensuite la régler)
        const large = !x.f.fl && (k === 'img' || k === 'photo' || k === 'dessin') && (x.f.lw || (k === 'dessin' ? Math.min(100, Math.round(x.f.w / 6.5)) : 100)) > LARGEUR_COTE;
        const f = figSure({ ...x.f, fl, ...(large ? { lw: LARGEUR_COTE } : {}) }); if (f) h.etape(() => setEtat({ ordre: cur.ordre, b: { ...cur.b, [id]: x.v ? { t: 'fig', f, v: 1 } : { t: 'fig', f } } }));
        // le curseur passe dans le paragraphe qui suit la figure : on peut écrire à côté tout de suite
        if (f && fl) setTimeout(() => { try { const r = racine.current, fe = r && r.querySelector(`[data-id="${id}"]`), n = fe && fe.nextElementSibling; if (!n || n.getAttribute('data-t') === 'fig') return; r.focus({ preventScroll: true }); const rg = document.createRange(); rg.selectNodeContents(n); rg.collapse(false); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); } catch { /* le curseur reste où il était */ } }, 120); }
      return;
    }
    const mod = ev.target.closest && ev.target.closest('.tx-fig-mod');
    if (mod) { const bl = mod.closest('[data-id]'); if (bl) { const id = bl.getAttribute('data-id'), x = assainirDoc(doc).b[id]; if (x && x.f && x.f.k === 'dessin') setDessin({ cible: null, remplace: id, f: x.f }); } return; }
    const bt = ev.target.closest && ev.target.closest('.tx-fig-sup'), bloc = bt && bt.closest('[data-id]'), id = bloc && bloc.getAttribute('data-id');
    if (!id) return;
    const cur = assainirDoc(doc), ordre = cur.ordre.filter(i => i !== id), b = { ...cur.b }; delete b[id];
    h.etape(() => setEtat(ordre.length ? { ordre, b } : videDoc()));
  };
  // le document tel qu'il sera imprimé (ids : chaque bloc garde son identifiant, pour repérer les fins de page)
  const pourImpression = (d, ids = false) => {
    const titre = (infoImpression && infoImpression.titre) || 'Document';
    const h = versHtml(assainirDoc(d), titre, { decouper: true, ids }), corps = /<body>([\s\S]*)<\/body>/.exec(h)?.[1] || '', style = /<style>([\s\S]*?)<\/style>/.exec(h)?.[1] || '';
    const m = assainirMp(d && d.mp);
    return { titre, corps, mp: m, page: pageDe(m), style: style.replace(/body\{[^}]*\}/, ''), styleMp: cssMiseEnPage(m, LOGO_SVG), entete: enteteCompteRendu({ ...infoImpression, titre, mp: m }) };
  };
  const imprimer = () => {
    const x = pourImpression(doc);
    setMsg(imprimerPage({ titre: x.titre, corps: paginer(`${x.entete}${x.corps}`, x.mp), styleSup: x.style + STYLE_COMPTE_RENDU + x.styleMp }) ? '' : MSG_FENETRE_BLOQUEE);
  };
  // ── fins de page : le document est mis en page comme à l'impression (texteMiseEnPage.js), puis un trait pointillé marque chaque fin de page ──
  const [mise, setMise] = useState(null), [finsPage, setFinsPage] = useState([]), [panneauMep, setPanneauMep] = useState(false), [planOuvert, setPlanOuvert] = useState(false);
  // le panneau « Plan » se place sous les barres d'outils (sans cacher « Rendre mon TP » ni les boutons de la barre)
  const [hautPlan, setHautPlan] = useState(undefined);
  useLayoutEffect(() => {
    if (!planOuvert) return undefined;
    const placer = () => { const r = cadre.current && cadre.current.getBoundingClientRect(); setHautPlan(r ? Math.max(12, Math.min(r.top + 8, window.innerHeight - 260)) : undefined); };
    placer(); window.addEventListener('resize', placer); window.addEventListener('scroll', placer, true);
    return () => { window.removeEventListener('resize', placer); window.removeEventListener('scroll', placer, true); };
  }, [planOuvert]);
  const mp = useMemo(() => assainirMp(doc.mp), [doc.mp]), couleurMp = COULEURS_MEP[mp.c];
  const changerMp = m => h.etape(() => setEtat(av => ({ ...(av && av.ordre ? av : videDoc()), mp: m })));
  const titreDoc = (infoImpression && infoImpression.titre) || 'Document';
  // HTML de l'en-tête et de l'icône « Équation » : objets gardés d'un affichage à l'autre. Avec un nouvel objet à chaque affichage, React réécrit
  // ce HTML à chaque lettre tapée (le navigateur doit alors tout relire et recalculer) : c'était l'une des causes des ralentissements de la frappe.
  const cleEntete = JSON.stringify(infoImpression || {});
  const htmlEntete = useMemo(() => ({ __html: enteteCompteRendu({ ...JSON.parse(cleEntete), titre: titreDoc, mp }) }), [cleEntete, titreDoc, mp]);
  // Clic sur le titre du bandeau : on place le curseur dans le champ « Nom du document » de la barre du haut (le nom d'une copie de devoir est celui du devoir)
  const surClicTitre = ev => {
    if (lecture || !ev.target.closest('h1')) return;
    const champ = document.querySelector('input[aria-label^="Nom du"]');
    if (champ && !champ.disabled) { champ.scrollIntoView({ block: 'nearest' }); champ.focus(); champ.select(); }
    else setMsg('Le nom d’une copie de devoir est celui du devoir : il ne se modifie pas ici.');
  };
  // ── relecture scientifique (unités, incertitudes, chiffres significatifs, axes) : mise à jour pendant la frappe ; clic → le paragraphe concerné ──
  const [relecture, setRelecture] = useState(false);
  const remarquesSci = useMemo(() => (relecture ? relectureScientifique(doc) : []), [relecture, doc]);
  const allerBloc = id => {
    const el = id && racine.current && racine.current.querySelector(`[data-id="${id}"]`); if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('tx-repere'); setTimeout(() => el.classList.remove('tx-repere'), 1800);
  };
  // ── qui a écrit quoi (document de groupe) : une couleur par élève, sur le bord de chaque paragraphe ──
  const [quiEcrit, setQuiEcrit] = useState(false), carnet = useCarnet();
  const auteurs = useMemo(() => {
    const au = (doc && doc.au) || {}, par = new Map();
    for (const id of doc.ordre || []) {
      const a = au[id]; if (!a || !doc.b[id]) continue;
      const x = par.get(a) || { paragraphes: 0, mots: 0, figures: 0 };
      if (doc.b[id].t === 'fig') x.figures++; else { x.paragraphes++; x.mots += compter({ ordre: [id], b: { [id]: doc.b[id] } }).mots; }
      par.set(a, x);
    }
    return [...par.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr')).map(([nom, x], i) => ({ nom, ...x, couleur: COULEURS_AUTEURS[i % COULEURS_AUTEURS.length] }));
  }, [doc]);
  useLayoutEffect(() => {
    const r = racine.current; if (!r) return;
    const couleur = new Map(auteurs.map(a => [a.nom, a.couleur])), au = (doc && doc.au) || {};
    [...r.children].forEach(el => {
      const a = quiEcrit && au[el.getAttribute('data-id')];
      if (a) { el.setAttribute('data-auteur', a); el.style.setProperty('--tx-auteur', couleur.get(a) || '#94a3b8'); }
      else if (el.hasAttribute('data-auteur')) { el.removeAttribute('data-auteur'); el.style.removeProperty('--tx-auteur'); }
    });
  });
  const cleInfo = JSON.stringify(infoImpression || {}), pourImpressionRef = useRef(pourImpression);
  useLayoutEffect(() => { pourImpressionRef.current = pourImpression; });
  useEffect(() => {
    let annule = false;
    const t = setTimeout(() => {
      const x = pourImpressionRef.current(doc, true);
      mesurerPages({ ...x, style: x.style + x.styleMp }).then(r => { if (!annule) setMise(m => (JSON.stringify(m) === JSON.stringify(r) ? m : r)); });
    }, 600);
    return () => { annule = true; clearTimeout(t); };
  }, [doc, cleInfo]);
  const placerFins = useCallback(() => {
    const c = cadre.current, r = racine.current;
    if (!c || !r || !mise || !mise.marques.length) { setFinsPage(f => (f.length ? [] : f)); return; }
    const cr = c.getBoundingClientRect(), pr = r.getBoundingClientRect();
    const liste = mise.marques.map(m => {
      const el = [...r.children].find(e => e.getAttribute('data-id') === m.id); if (!el) return null;
      const er = el.getBoundingClientRect(); let y = er.top - 3;
      const ca = m.car > 0 ? caractere(el, m.car) : null;
      if (ca) {   // coupure dans le paragraphe : le trait passe au-dessus de la ligne où commence la page suivante
        const rg = document.createRange(); rg.setStart(ca.noeud, ca.decalage); rg.setEnd(ca.noeud, Math.min(ca.noeud.data.length, ca.decalage + 1));
        const q = [...rg.getClientRects()].find(z => z.height > 0); if (q) y = q.top - 2;
      } else if (m.frac > 0) {   // secours : coupure entre deux lignes, au prorata de la hauteur
        const rg = document.createRange(); rg.selectNodeContents(el);
        const hauts = [...new Set([...rg.getClientRects()].filter(q => q.height > 0).map(q => Math.round(q.top)))].sort((a, b) => a - b);
        const k = Math.min(hauts.length - 1, Math.max(1, Math.round(m.frac * hauts.length)));
        y = hauts.length > 1 ? hauts[k] - 2 : er.top + m.frac * er.height;
      }
      return { cle: m.id + ':' + m.page, page: m.page, top: Math.round(y - cr.top + c.scrollTop), left: Math.round(pr.left - cr.left + c.scrollLeft), width: Math.round(pr.width), dehors: cr.right - pr.right > 125 };
    }).filter(Boolean);
    setFinsPage(f => (JSON.stringify(f) === JSON.stringify(liste) ? f : liste));
  }, [mise]);
  // Traits « fin de la page » : replacés tout de suite quand la mise en page, le zoom ou le plein écran changent ; pendant la frappe, seulement
  // après une courte pause. Les replacer à chaque touche forçait le navigateur à recalculer toute la page (images comprises) à chaque lettre :
  // sur les ordinateurs lents du lycée, la frappe et la souris se figeaient (« Pages ne répondant pas », 17/12/2026).
  useLayoutEffect(() => { placerFins(); }, [placerFins, zoom.z, plein]);
  useEffect(() => { const t = setTimeout(placerFins, 400); return () => clearTimeout(t); }, [placerFins, doc]);
  useEffect(() => {
    const r = racine.current, c = cadre.current; if (!r || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => placerFins()); ro.observe(r); if (c) ro.observe(c);
    return () => ro.disconnect();
  }, [placerFins]);

  const { mots, caracteres } = compter(doc);
  const taille = JSON.stringify(doc).length, trop = taille > TAILLE_MAX * 0.9;
  const btn = (actif, c = '#1d4ed8') => stylePetitBouton(!!actif, c);

  const menusPlace = usePlaceMenus();
  const menus = (
      <div className="tb-menus tx-menus" role="menubar" aria-label="Menus du texte" onMouseDown={ev => { if (ev.target.tagName !== 'INPUT') ev.preventDefault(); }}>
        <Menu nom="Fichier" icone="📁" aide="Imprimer, télécharger, modèles de document">
          <MenuDocContenu/>
          <Item ic="🖨" t="Imprimer / PDF" onClick={imprimer}/>
          {!lecture && <Item ic="🎨" t="Mise en page (logo, en-tête, numéros de page)…" onClick={() => setPanneauMep(true)}/>}
          <Item ic="⬇" t="Télécharger en Word (.doc)" onClick={async () => telecharger('document.doc', await resoudreImagesHtml(versHtml(assainirDoc(doc), 'Document', { word: true }), { incorporer: true }), 'application/msword')}/>
          <Item ic="⬇" t="Télécharger en texte (.txt)" onClick={() => telecharger('document.txt', texteBrut(doc), 'text/plain')}/>
          <Titre t="Insérer un modèle de document"/>
          {Object.entries(MODELES).map(([k, m]) => <Item key={k} ic="▤" t={m.nom} onClick={() => inserer(k)}/>)}
        </Menu>
        <Menu nom="Insertion" icone="➕" aide="Graphique ou tableau du tableur, équation, tableau, image, dessin, saut de page, symboles">
          <Item ic="📈" t="Graphique ou tableau du tableur" onClick={() => { setOutilIns(null); ouvrirFigures(); }}/>
          <Item ic="½" t="Équation (fractions, exposants, indices)" onClick={() => ouvrirEquation()}/>
          <Item ic="Ω" t="Symboles et unités" onClick={() => { setEqEd(null); setOutilIns(o => (o === 'symboles' ? null : 'symboles')); }}/>
          <Item ic="▦" t="Tableau à saisir ici" onClick={ouvrirTableau}/>
          <Item ic="🖼" t="Image (photo, schéma)…" onClick={ouvrirImage}/>
          <Item ic="✏" t="Dessin (formes, flèches, verrerie…)" onClick={ouvrirDessin}/>
          <Item ic="⤓" t="Saut de page" kb="Ctrl+Entrée" onClick={insererSaut}/>
          
        </Menu>
        <Menu nom="Affichage" icone="👁" aide="Plein écran, zoom">
          <Item ic={plein ? '⤡' : '⛶'} t={plein ? 'Quitter le plein écran' : 'Plein écran'} kb="Échap" onClick={() => setPlein(p => !p)}/>
          <Titre t="Zoom"/>
          <Item ic="🔍+" t="Zoom avant" off={zoom.z >= PALIERS_ZOOM[PALIERS_ZOOM.length - 1]} onClick={zoom.plus}/>
          <Item ic="🔍−" t="Zoom arrière" off={zoom.z <= PALIERS_ZOOM[0]} onClick={zoom.moins}/>
          <Item t="Taille normale (100 %)" coche={zoom.z === 1} onClick={zoom.init}/>
          <Titre t="Vérifier"/>
          <Item ic="☰" t="Plan du document (renommer, déplacer les parties)" coche={planOuvert} onClick={() => setPlanOuvert(v => !v)}/>
          <Item ic="🔬" t="Relecture scientifique (unités, incertitudes…)" coche={relecture} onClick={() => setRelecture(v => !v)}/>
          {auteurs.length > 0 && <><Titre t="Travail de groupe"/><Item ic="👥" t="Qui a écrit quoi" coche={quiEcrit} onClick={() => setQuiEcrit(v => !v)}/></>}
        </Menu>
        {!moi && !lecture && <Menu nom="Modèle" icone="🔒" aide="Parties imposées aux élèves (titres, consignes)">
          <Titre t="Modèle de compte rendu"/>
          <Item ic="🔒" t="Imposer / libérer le paragraphe sélectionné" onClick={() => imposer('sel')}/>
          <Item ic="🔒" t="Imposer tous les titres" onClick={() => imposer('titres')}/>
          <Item ic="🔓" t="Ne plus rien imposer" onClick={() => imposer('rien')}/>
          <div className="gr-note tx-menu-note">Une partie imposée (cadenas dans la marge) ne peut être ni modifiée ni supprimée dans les copies des élèves. Les copies déjà distribuées ne changent pas.</div>
        </Menu>}
        <input ref={fichierImage} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={imageChoisie} hidden aria-label="Choisir une image à insérer" data-fichier-image="1"/>
      </div>
  );
  // tableau en cours de modification dans la page : la barre d'outils du haut agit sur les cases choisies
  const tabCtx = (() => {
    if (!tabEdit || lecture) return null;
    const x = figDeTableau(doc, tabEdit.id); if (!x) return null;
    const f = x.f, nc = f.rows[0].length, o = { rows: f.rows, st: f.st || {}, mg: f.mg || [], sel: tabEdit.sel }, r = rectSel(o), cs = casesDuRect(r), ca = (f.ca || 'd'.repeat(nc)).padEnd(nc, 'd');
    const als = new Set(); for (let j = r.b; j <= r.d; j++) als.add(ca[j]);
    return { f, o, r, cs, tous: k => cs.every(c => o.st[c] && o.st[c][k]), al: als.size === 1 ? [...als][0] : null };
  })();
  return (
    <div ref={conteneur} className={'gr-racine tx-racine' + (plein ? ' mo-plein' : '') + (planOuvert ? ' tx-avec-plan' : '') + (lecture ? ' tx-lecture' : '') + (eqEd ? ' tx-eq-ouvert' : '')} style={{ ...cardStyle, textAlign: 'left' }} data-traitement-texte="1" data-lecture-copiable={lecture ? '1' : undefined}>
      <div className="mo-entete">{entete}<EtatEnregistrement statut={statutSauvegarde}/></div>
      <div className="tx-sticky mo-barres">
      {menusPlace ? createPortal(menus, menusPlace) : menus}
      <div className="mo-barre-format" role="toolbar" aria-label="Mise en forme du texte" onMouseDown={ev => { if (ev.target.tagName !== 'SELECT' && ev.target.tagName !== 'OPTION') ev.preventDefault(); }}>
        <Bt titre="Annuler (Ctrl+Z)" on={h.annuler} off={!h.peutAnnuler}><Pic n="undo"/></Bt>
        <Bt titre="Rétablir (Ctrl+Y)" on={h.retablir} off={!h.peutRetablir}><Pic n="redo"/></Bt>
        <span className="tb-sep"/>
        <select aria-label="Style du paragraphe" disabled={!!tabCtx} value={barre.t} onChange={ev => { styleBloc(ev.target.value); }} className="gr-select tx-style">
          {STYLES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        {tabCtx ? <select aria-label="Taille du texte du tableau (en points)" title="Taille du texte de tout le tableau" value={tabCtx.f.fs || ''} onChange={ev => actionTab(() => ({ fs: Number(ev.target.value) || 0 }))} className="gr-select tx-taille" data-td-taille="1">
          <option value="">Taille auto</option>
          {TAILLES_TABLEAU.map(n => <option key={n} value={n}>{n} pt</option>)}</select>
        : <select aria-label="Taille du texte sélectionné (en points)" title="Taille du texte sélectionné (en points ; le texte normal fait 12 pt)" value={TAILLES_TEXTE.includes(barre.pt) ? barre.pt : ''} onChange={ev => { if (ev.target.value) poserTaille(Number(ev.target.value)); }} className="gr-select tx-taille">
          <option value="">Taille</option>
          {TAILLES_TEXTE.map(n => <option key={n} value={n}>{n} pt</option>)}</select>}
        <span className="tb-sep"/>
        <Bt titre="Gras (Ctrl+B)" on={() => (tabCtx ? actionTab(basculerCases('b')) : commande('bold'))} actif={tabCtx ? tabCtx.tous('b') : barre.b} style={{ fontWeight: 900 }}>G</Bt>
        <Bt titre="Italique (Ctrl+I)" on={() => (tabCtx ? actionTab(basculerCases('i')) : commande('italic'))} actif={tabCtx ? tabCtx.tous('i') : barre.i} style={{ fontStyle: 'italic' }}>I</Bt>
        <Bt titre="Souligné (Ctrl+U)" on={() => (tabCtx ? actionTab(basculerCases('u')) : commande('underline'))} actif={tabCtx ? tabCtx.tous('u') : barre.u} style={{ textDecoration: 'underline' }}>S</Bt>
        <Bt titre="Indice : petit chiffre en bas (H₂O)" on={() => commande('subscript')} off={!!tabCtx} actif={barre.sub}><span className="tx-ie" aria-label="Indice">x<span className="tx-ie-b tx-ie-bas">2</span></span></Bt>
        <Bt titre="Exposant : petit chiffre en haut (m², mol·L⁻¹)" on={() => commande('superscript')} off={!!tabCtx} actif={barre.sup}><span className="tx-ie" aria-label="Exposant">x<span className="tx-ie-b tx-ie-haut">2</span></span></Bt>
        <Bt titre="Équation : vraies fractions, exposants, indices (sélectionnez « a / b » pour le transformer)" on={() => ouvrirEquation()} off={!!tabCtx} actif={!!eqEd}><span className="tx-eq tx-eq-ico" aria-hidden="true" dangerouslySetInnerHTML={HTML_ICONE_EQ}/> Équation</Bt>
        <span className="tb-sep"/>
        <Menu compact nom={<span style={{ fontWeight: 800, borderBottom: '3px solid #dc2626' }}>A</span>} aide="Couleur du texte">
          <div className="tb-pastilles tx-pal" role="group" aria-label="Couleur du texte">{COULEURS_TEXTE.map(([n, c]) => <button type="button" key={c} onClick={() => (tabCtx ? actionTab(colorerCases('fg', c === '#111827' ? 0 : c)) : commande('foreColor', c))} aria-label={`Texte ${n.toLowerCase()}`} title={`Texte ${n.toLowerCase()}`} className="tb-pastille" style={{ background: c }}/>)}</div>
        </Menu>
        <Menu compact nom={<span className="tb-surligne"><Pic n="highlighter"/></span>} aide="Surlignage">
          <div className="tb-pastilles tx-pal" role="group" aria-label="Surlignage">{COULEURS_SURLIGNE.map(([n, c]) => <button type="button" key={n} onClick={() => (tabCtx ? actionTab(colorerCases('bg', n === 'Aucun surlignage' ? 0 : c)) : commande('hiliteColor', c))} aria-label={n === 'Aucun surlignage' ? n : `Surlignage ${n.toLowerCase()}`} title={n === 'Aucun surlignage' ? n : `Surlignage ${n.toLowerCase()}`} className="tb-pastille" style={{ background: c === 'transparent' ? 'repeating-linear-gradient(45deg,#fff,#fff 3px,#e2e8f0 3px,#e2e8f0 5px)' : c }}/>)}</div>
        </Menu>
        <span className="tb-sep"/>
        {[['', 'Aligné à gauche'], ['c', 'Centré'], ['d', 'Aligné à droite'], ['j', 'Justifié']].map(([k, n]) => <Bt key={k} titre={tabCtx && k !== 'j' ? n + ' (colonnes choisies)' : n} on={() => (tabCtx ? actionTab(alignerColonnes(k || 'g')) : aligner(k))} off={!!tabCtx && k === 'j'} actif={tabCtx ? tabCtx.al === (k || 'g') : barre.al === k}><IconeAlignement al={k}/></Bt>)}
        <span className="tb-sep"/>
        <Bt titre="Liste à puces" off={!!tabCtx} on={() => styleBloc(barre.t === 'ul' ? 'p' : 'ul')} actif={barre.t === 'ul'}>• Liste</Bt>
        <Bt titre="Liste numérotée" off={!!tabCtx} on={() => styleBloc(barre.t === 'ol' ? 'p' : 'ol')} actif={barre.t === 'ol'}>1. Liste</Bt>
        <span className="tb-sep"/>
        <Bt titre="Effacer la mise en forme du texte sélectionné" on={() => (tabCtx ? actionTab(q => { const st = { ...q.st }; casesDuRect(rectSel(q)).forEach(k => delete st[k]); return { st }; }) : toutEffacer())}><Pic n="x"/> Format</Bt>
      </div>
      <span className="mo-saut" aria-hidden="true"/>
      <div className="mo-droite">
        <span className="gr-note tx-compte" aria-live="polite" title={`${caracteres} caractères`}>{mots} mot{mots > 1 ? 's' : ''}{mise ? ` · ${mise.pages} page${mise.pages > 1 ? 's' : ''}` : ''}</span>
        <ControleZoom zoom={zoom}/>
        <button type="button" className={'tb-bt tx-plan-btn' + (planOuvert ? ' tb-bt-on' : '')} onClick={() => setPlanOuvert(v => !v)} aria-pressed={planOuvert} data-tx-plan-btn title="Plan du document : renommer, déplacer les parties, ajouter des sous-parties">☰ Plan</button>
        <button type="button" className="tb-bt tb-plein-btn" onClick={() => setPlein(p => !p)} aria-pressed={plein} data-plein-ecran="1" title={plein ? 'Revenir à l’affichage normal (Échap)' : 'Plein écran : travailler en grand, sans rien d’autre (Échap pour revenir)'} aria-label={plein ? 'Quitter le plein écran' : 'Plein écran'}><Pic n={plein ? 'shrink' : 'expand'}/></button>
        <button type="button" className={'tb-bt' + (aide ? ' tb-bt-on' : '')} aria-expanded={aide} onClick={() => setAide(a => !a)} title="Aide du texte" aria-label="Aide">?</button>
      </div>
      </div>
      <style>{CSS_EQ}</style>
      {eqEd && <PanneauEquation key={eqEd.cle} initial={eqEd.t} modification={!!eqEd.remp} conversion={!!eqEd.conversion} cible={eqEd.remp || plageEq.current} onValider={validerEquation} onSupprimer={supprimerEquation} onFermer={fermerEquation}/>}
      {outilIns === 'symboles' && <div className="tx-inserer" data-symboles="1" role="region" aria-label="Symboles et unités" onMouseDown={ev => ev.preventDefault()}>
        <div className="tx-inserer-tete"><b className="tx-inserer-titre-bloc">Symboles et unités</b>
          <button type="button" className="tx-inserer-x" onClick={() => setOutilIns(null)} aria-label="Fermer les symboles" title="Fermer">✕</button></div>
        {SYMBOLES.map(([nom, liste]) => <div key={nom} className="tx-symboles-ligne"><span className="gr-note">{nom}</span>
          {liste.map(t => <button key={t} onClick={() => insererSymbole(t)} style={btn(false, '#475569')} aria-label={`Insérer ${t}`}>{t}</button>)}</div>)}
      </div>}
      {outilIns && outilIns.type === 'photo' && <div className="tx-inserer" data-image-editeur="1" role="region" aria-label="Insérer une image">
        <div className="tx-inserer-ligne"><img src={srcAffichable(outilIns.src)} alt="Aperçu de l’image à insérer" style={{ maxHeight: 140, maxWidth: 260 }}/>
          <span className="gr-note">{estImageDoc(outilIns.src) ? 'Image enregistrée dans votre compte.' : `Image réduite : ${Math.round(outilIns.src.length / 1024)} Ko.`}</span>
          <input className="gr-in" aria-label="Légende de l’image (facultatif)" placeholder="Légende (facultatif)" maxLength={120} value={outilIns.leg} onChange={ev => setOutilIns(o => ({ ...o, leg: ev.target.value }))} style={{ minWidth: 200 }}/>
          <button onClick={validerImage} style={btn(true, '#7c3aed')}>Insérer ici</button>
          <button onClick={() => setOutilIns(null)} style={btn(false, '#475569')}>Annuler</button></div>
      </div>}
      {panneau && <div className="tx-inserer" data-inserer-figure="1" role="region" aria-label="Insérer un graphique ou un tableau">
        <div className="tx-inserer-titre-bloc">Vos graphiques et tableaux prêts à insérer <span className="gr-note">· cliquez sur « Insérer » : ils se placent après le paragraphe où se trouve votre curseur (ou à la fin).</span></div>
        {panneau.liste.length === 0 && <div className="tx-vide-fig" data-fig-vide="1">
          <p className="gr-note" style={{ margin: 0 }}>Rien n’est prêt pour le moment. Préparez-le dans un autre outil, puis revenez ici :</p>
          <div className="gr-ligne-btn">
            <button type="button" className="tx-ins-bt" onClick={() => allerOutil('tableur', null)}><Pic n="table"/> Aller au tableur (bouton « Au compte rendu »)</button>
          </div>
        </div>}
        {panneau.liste.map(x => <div key={x.id} className="tx-inserer-ligne tx-carte-fig">
          {x.f.k === 'img' ? <img src={urlSvg(x.f.svg)} alt="Aperçu du graphique"/> : <span className="gr-note tx-mini-tab">Tableau {x.f.rows.length} × {Math.max(...x.f.rows.map(r => r.length))}</span>}
          <span className="tx-nom-fig"><b>{x.nom}</b></span>
          <input className="gr-in" aria-label="Légende (facultatif)" placeholder="Légende (facultatif)" maxLength={120} value={panneau.legs[x.id] || ''} onChange={ev => setPanneau(p => ({ ...p, legs: { ...p.legs, [x.id]: ev.target.value } }))} style={{ minWidth: 160 }}/>
          <button onClick={() => insererFigure(x)} style={btn(true, '#0b4f94')}>Insérer</button>
          <button onClick={() => { retirerFigure(x.id); setPanneau(p => ({ ...p, liste: p.liste.filter(y => y.id !== x.id) })); }} style={btn(false, '#b91c1c')} title="Retirer de cette liste (le graphique reste dans le tableur)">Retirer</button>
        </div>)}
        <div className="gr-ligne-btn"><button onClick={() => setPanneau(null)} style={btn(false, '#475569')}>Fermer</button></div>
      </div>}
      {relecture && <div className="tx-relecture" data-relecture role="note">
        <div className="tx-relecture-tete"><b><Pic n={remarquesSci.length ? 'warn' : 'ok'}/> Relecture scientifique : {remarquesSci.length ? `${remarquesSci.length} point${remarquesSci.length > 1 ? 's' : ''} à vérifier` : 'rien à signaler'}</b>
          <button type="button" className="tx-auteurs-x" onClick={() => setRelecture(false)} aria-label="Fermer la relecture scientifique"><Pic n="x"/></button></div>
        {remarquesSci.length > 0 && <ul>{remarquesSci.map(r => <li key={r.cle} data-remarque-sci={r.cle}>{r.bloc ? <button type="button" className="tx-relecture-lien" onClick={() => allerBloc(r.bloc)} title="Aller à l’endroit concerné">{r.texte}</button> : r.texte}</li>)}</ul>}
        <span className="gr-note">{CONVENTIONS_RELECTURE}</span>
      </div>}
      {quiEcrit && auteurs.length > 0 && <div className="tx-auteurs" data-qui-ecrit role="note">
        <b>Qui a écrit quoi</b>
        {auteurs.map(a => <span key={a.nom} className="tx-auteur" style={{ '--tx-auteur': a.couleur }} data-auteur-legende={a.nom}><i aria-hidden="true"/>{nomAffiche(carnet, a.nom)} · {a.paragraphes} paragraphe{a.paragraphes > 1 ? 's' : ''}, {a.mots} mot{a.mots > 1 ? 's' : ''}{a.figures ? `, ${a.figures} figure${a.figures > 1 ? 's' : ''}` : ''}</span>)}
        <span className="gr-note">Chaque paragraphe est attribué au dernier élève qui l’a modifié.</span>
        <button type="button" className="tx-auteurs-x" onClick={() => setQuiEcrit(false)} aria-label="Masquer qui a écrit quoi"><Pic n="x"/></button>
      </div>}
      <div className="tx-page-cadre" ref={cadre} data-mep style={{ '--tx-c': couleurMp.c, '--tx-a': couleurMp.a, '--tx-fond': couleurMp.fond }}>
      {tabCtx && (() => {
        const { f, o, r, cs } = tabCtx, n = cs.length, nl = f.rows.length, nc = f.rows[0].length;
        const uneFusion = o.mg.some(([i, j, h2, l]) => i === r.a && j === r.b && i + h2 - 1 === r.c && j + l - 1 === r.d);
        const bt = (txt, titre, fn, off = false, extra = {}) => <button type="button" className="tx-td-bt" title={titre} aria-label={titre} disabled={off} onClick={fn} {...extra}>{txt}</button>;
        return <div ref={bandeTab} className="tx-tab-direct" role="toolbar" aria-label="Tableau" data-tab-direct="1" onMouseDown={ev => { if (!/^(INPUT|SELECT|OPTION|LABEL)$/.test(ev.target.tagName)) ev.preventDefault(); }}>
          <div className="tx-td-ligne">
            <span className="tx-td-nom"><b>Tableau</b> · {n === 1 || uneFusion ? `case L${r.a + 1} C${r.b + 1}${uneFusion ? ' (fusionnée)' : ''}` : `${n} cases choisies`}</span>
            {bt(tabEdit.etendre ? 'Touchez la dernière case…' : 'Choisir plusieurs cases', 'Choisir plusieurs cases : appuyez ici, puis touchez la dernière case (sur ordinateur : Maj + clic, ou glisser d’une case à l’autre)', () => setTabEdit(s => ({ ...s, etendre: !s.etendre })), false, { 'aria-pressed': !!tabEdit.etendre, className: 'tx-td-bt' + (tabEdit.etendre ? ' tx-on' : ''), 'data-td-etendre': 1 })}
            {bt('Fusionner', 'Réunir les cases choisies en une seule case', () => actionTab(fusionner), n < 2 || uneFusion, { 'data-td-fusionner': 1 })}
            {bt('Séparer', 'Redécouper la case fusionnée', () => actionTab(separer), !fusionsTouchees(o, r).length, { 'data-td-separer': 1 })}
            <span className="tx-td-groupe"><span className="tx-td-lab">Ligne</span>
              {bt('+ au-dessus', 'Ajouter une ligne au-dessus', () => actionTab(q => insererTab(q, 0, rectSel(q).a)), nl >= 30)}
              {bt('+ en dessous', 'Ajouter une ligne en dessous', () => actionTab(q => insererTab(q, 0, rectSel(q).c + 1)), nl >= 30, { 'data-td-ligne-dessous': 1 })}
              {bt('Supprimer', r.c > r.a ? 'Supprimer les lignes choisies' : 'Supprimer cette ligne', () => actionTab(q => { const y = rectSel(q); return supprimerTab(q, 0, y.a, y.c); }), r.c - r.a + 1 >= nl, { className: 'tx-td-bt tx-td-sup' })}</span>
            <span className="tx-td-groupe"><span className="tx-td-lab">Colonne</span>
              {bt('+ à gauche', 'Ajouter une colonne à gauche', () => actionTab(q => insererTab(q, 1, rectSel(q).b)), nc >= 12)}
              {bt('+ à droite', 'Ajouter une colonne à droite', () => actionTab(q => insererTab(q, 1, rectSel(q).d + 1)), nc >= 12)}
              {bt('Supprimer', r.d > r.b ? 'Supprimer les colonnes choisies' : 'Supprimer cette colonne', () => actionTab(q => { const y = rectSel(q); return supprimerTab(q, 1, y.b, y.d); }), r.d - r.b + 1 >= nc, { className: 'tx-td-bt tx-td-sup' })}</span>
            {bt('✕', 'Quitter le tableau (Échap)', fermerTabDirect, false, { className: 'tx-td-bt tx-td-fermer' })}
          </div>
          <div className="tx-td-ligne">
            <label className="tx-td-champ">Bordures <select className="gr-select" value={f.bo || ''} onChange={ev => actionTab(() => ({ bo: ev.target.value }))} data-td-bordures="1">{BORDURES.map(([k, nm]) => <option key={k} value={k}>{nm}</option>)}</select></label>
            <label className="tx-td-champ"><input type="checkbox" checked={!!f.ent} onChange={ev => actionTab(() => ({ ent: ev.target.checked }))}/> 1re ligne en titre</label>
            <label className="tx-td-champ">Légende <input key={tabEdit.id + '|' + (f.leg || '')} className="gr-in" defaultValue={f.leg || ''} maxLength={120} placeholder="facultatif" data-td-legende="1"
              onBlur={ev => { const v = ev.target.value.trim(); if (v !== (f.leg || '')) actionTab(() => ({ leg: v })); }} onKeyDown={ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } }}/></label>
            <label className="tx-td-champ">Chiffres significatifs <select className="gr-select" value="" onChange={ev => { const v = ev.target.value; if (!v) return; const tout = v[0] === 't'; actionTab(oo => chiffresSignificatifs(oo, Number(v.slice(1)), tout)); }} data-td-cs="1" title="Arrondit les nombres du tableau (jamais de zéro ajouté ; le texte et les unités ne changent pas)">
              <option value="">Réduire…</option>
              <optgroup label="Cases choisies">{[2, 3, 4, 5].map(n => <option key={'c' + n} value={'c' + n}>{n} chiffres significatifs</option>)}</optgroup>
              <optgroup label="Tout le tableau">{[2, 3, 4, 5].map(n => <option key={'t' + n} value={'t' + n}>{n} chiffres significatifs</option>)}</optgroup></select></label>
            {f.w && bt('Largeurs automatiques', 'Revenir à des colonnes de largeur automatique (pour élargir une colonne : tirez son bord dans le tableau)', () => actionTab(() => ({ w: null })))}
            <span className="tx-td-astuce">Taille du texte, gras, couleurs, alignement : barre d’outils du haut.</span>
          </div>
          {f.src && <div className="tx-td-avert">Ce tableau vient du tableur : changer le texte de ses cases ici coupe la mise à jour depuis le tableur.</div>}
        </div>; })()}
        {(mp.bandeau !== 'aucun' || mp.haut.trim()) && <div className="tx-mep-tete" data-mep-ecran style={zoom.z !== 1 ? { zoom: zoom.z } : undefined} onClick={surClicTitre} onDoubleClick={ev => { if (!lecture && !ev.target.closest('h1')) setPanneauMep(true); }} title={lecture ? undefined : 'Cliquez sur le titre pour le modifier ; double-clic ailleurs : mise en page'}>
          {mp.haut.trim() && <div className="tx-mep-haut">{mp.haut}</div>}
          <div dangerouslySetInnerHTML={htmlEntete}/></div>}
        <div ref={racine} className={'tx-page' + (verrou ? ' tx-verrou' : '')} style={zoom.z !== 1 ? { zoom: zoom.z } : undefined} contentEditable={!lecture} suppressContentEditableWarning spellCheck={!lecture} tabIndex={lecture ? 0 : undefined} aria-readonly={lecture ? 'true' : undefined} lang="fr" role="textbox" aria-multiline="true" aria-label={lecture ? 'Document en lecture seule : le texte peut être sélectionné et copié' : 'Document'}
          onInput={ev => { if (!saisieCase(ev)) pousser(); }} onClick={surClicPage} onKeyDown={touche} onPointerMove={survolPage} onPointerDown={appuiPage} onDoubleClick={doubleClicPage} onPointerLeave={() => { if (survolTab.current && !redim.current) { survolTab.current.classList.remove('tx-tab-redim'); survolTab.current = null; } }} onPaste={coller} onDrop={ev => ev.preventDefault()} onBlur={pousser}
          onFocus={() => { document.execCommand('defaultParagraphSeparator', false, 'div'); }}/>
        {finsPage.map(f => <div key={f.cle} className={'tx-fin-page' + (f.dehors ? ' tx-fin-dehors' : '')} data-fin-page={f.page} style={{ top: f.top, left: f.left, width: f.width }} aria-hidden="true"><span>fin de la page {f.page}</span></div>)}
      </div>
      {trop && <div className="gr-avert" role="alert"><Pic n="warn"/> Le document devient très long ({Math.round(taille / 1000)} ko) : au-delà de {Math.round(TAILLE_MAX / 1000)} ko, il ne peut plus être enregistré dans votre compte ni partagé. Enregistrez-en une copie (Word ou texte) et allégez-le.</div>}
      {ok && <div className="gr-note tx-ok" role="status" data-insere="1"><Pic n="ok"/> {ok} <button type="button" onClick={() => setOk('')} aria-label="Fermer le message"><Pic n="x"/></button></div>}
      {msg && <div className="gr-avert" role="alert"><Pic n="warn"/> {msg}</div>}
      {dessin && <EditeurDessin initial={dessin.f} onValider={validerDessin} onAnnuler={() => setDessin(null)}/>}
      {planOuvert && createPortal(<aside className="tx-plan-panneau" style={{ top: hautPlan, '--tx-plan-haut': hautPlan ? hautPlan + 'px' : undefined }} role="complementary" aria-label="Plan du document" data-tx-plan>
        <div className="tx-plan-tete"><b>Plan du document</b><button type="button" onClick={() => setPlanOuvert(false)} aria-label="Fermer le plan" className="tx-plan-x"><Pic n="x"/></button></div>
        <p className="tx-plan-aide">Touche un titre pour le renommer, le déplacer (avec son texte et ses figures) ou en faire une sous-partie.</p>
        <Suspense fallback={null}><PlanCompteRendu etat={doc} setEtat={setEtat} lecture={lecture} eleve={!!moi}/></Suspense>
      </aside>, document.body)}
      {panneauMep && <Suspense fallback={null}><TexteMiseEnPagePanneau mp={mp} changer={changerMp} fermer={() => setPanneauMep(false)} titre={titreDoc} info={infoImpression}/></Suspense>}
      {aide && <ul className="gr-note tx-aide">{AIDE.map((t, k) => <li key={k}>{t}</li>)}</ul>}
    </div>
  );
}

function TexteLocal({ eleve, onOuvrir }) {
  const [etat, setEtat] = useEtatPersistant(CLE_OUTIL, videDoc());
  const statut = useSauvegardePrincipal(etat, eleve, 'texte');
  useIconeOnglet('texte');
  return <TexteCorps etat={etat} setEtat={setEtat} statutSauvegarde={texteEnregistrement(eleve, statut)} entete={eleve ? <>
    <BarreEspaces etatCourant={etat} courant={null} onOuvrir={onOuvrir} outil="texte"/>
  </> : null}/>;
}
// Ce qui figure en en-tête du document imprimé : titre, devoir (s'il y en a un), auteur du document
// Le nom automatique (« Élève ») n'est donné que pour le document de quelqu'un d'autre (copie d'élève vue par le professeur) ou pour un devoir ;
// un document personnel n'affiche pas le nom de son auteur par défaut (il se règle dans Mise en page).
// Un professeur n'a jamais son propre nom ajouté d'office dans l'en-tête de ses documents (même rattachés à une classe) : il l'écrit dans Mise en page s'il le veut.
const infoPourImpression = (meta, prof = false) => meta ? { titre: meta.titre, devoir: meta.cours && meta.cours.titre, eleve: !meta.moi_proprio || (meta.cours && !prof) ? meta.proprietaire : '' } : null;
// Anciennes images gardées DANS le document (data:…) : rangées à part une par une à l'ouverture (élève ou professeur qui peut modifier
// le document), puis remplacées par leur adresse. Le document s'allège d'autant ; ses versions précédentes gardent les anciennes images.
// Chaque image n'est tentée qu'une fois par visite (hors ligne, plafond atteint : elle reste simplement dans le document).
function useRangementImages(etat, setEtat, actif) {
  const etatRef = useRef(etat), tentees = useRef(new Set()), enCours = useRef(false);
  useEffect(() => { etatRef.current = etat; });
  useEffect(() => {
    if (!actif || !etat || !Array.isArray(etat.ordre) || !etat.b || enCours.current) return;
    const anciennes = [...new Set(etat.ordre.map(i => etat.b[i]).filter(x => x && x.t === 'fig' && x.f && x.f.k === 'photo' && typeof x.f.src === 'string' && x.f.src.startsWith('data:image/')).map(x => x.f.src))]
      .filter(src => !tentees.current.has(src));
    if (!anciennes.length) return;
    enCours.current = true;
    (async () => {
      const rempl = new Map();
      for (const src of anciennes) { tentees.current.add(src); const n = await rangerImageAPart(src); if (n) rempl.set(src, n); }
      const cur = etatRef.current;
      if (!rempl.size || !cur || !cur.b) return;
      const b = { ...cur.b }; let change = false;
      cur.ordre.forEach(i => { const x = b[i]; if (x && x.t === 'fig' && x.f && rempl.has(x.f.src)) { b[i] = { ...x, f: { ...x.f, src: rempl.get(x.f.src) } }; change = true; } });
      if (change) setEtat({ ...cur, b });
    })().finally(() => { enCours.current = false; });
  }, [etat, setEtat, actif]);
}
function TextePartage({ id, onOuvrir }) {
  const profConnecte = estProf(useSession());
  const { etat, setEtat, meta, statut, etranger } = useEspacePartage(id, 'texte');
  useIconeOnglet(typeDocument('texte', meta));   // texte d'un devoir complété par les élèves : icône « compte rendu »
  useEffect(() => { if (statut === 'inaccessible') onOuvrir(null); }, [statut, onOuvrir]);   // document supprimé ou accès retiré : on rouvre le dernier document disponible
  useRangementImages(etat, setEtat, statut === 'ok' && !etranger && !(meta && meta.lecture_seule));
  const barre = <><BarreEspaces etatCourant={etat} etatVide={videDoc()} courant={id} meta={meta} statut={statut} onOuvrir={onOuvrir} outil="texte"/></>;
  if (etranger) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-avert" role="alert" data-doc-etranger><Pic n="warn"/> Ce document contient {NOM_CONTENU[etranger] || 'le contenu d’un autre outil'} au lieu du texte : il a sans doute été écrasé par erreur. Pour retrouver le texte, cliquez sur <b>Versions précédentes</b> (chronomètre, en haut) et restaurez la dernière version d’avant. Rien n’est enregistré ici en attendant.</div></div>;
  if (!etat) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-vide">{statut === 'chargement' ? 'Ouverture du document…' : 'Ce document n’est pas disponible.'}</div></div>;
  // filets de sécurité : une aide qui plante disparaît ; si l'éditeur plante, la barre (versions précédentes) reste là
  const secours = <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}>{barre}<div className="gr-avert" role="alert" data-filet>Le document n’a pas pu s’afficher (le problème a été signalé automatiquement). Rechargez la page ; si cela recommence, « Versions précédentes » (chronomètre, en haut) permet de revenir à une version antérieure.</div></div>;
  return <CadreDevoir meta={meta} statut={statut} outil="texte" lectureCopiable><><FiletSecurite discret zone="aide compte rendu"><BandeauMesures meta={meta}/></FiletSecurite>{!(meta && meta.lecture_seule) && <FiletSecurite discret zone="alerte données"><AlerteDonnees etat={etat} titreCR={meta && meta.titre} docId={id}/></FiletSecurite>}<FiletSecurite zone="traitement de texte" secours={secours}><TexteCorps etat={etat} setEtat={setEtat} entete={barre} infoImpression={infoPourImpression(meta, profConnecte)} lecture={!!(meta && meta.lecture_seule)}/></FiletSecurite></></CadreDevoir>;
}
const CopieEleve = lazy(() => import('./GrapheurEleveProf').then(m => ({ default: m.CopieEleveOnglet })));
// Copie d'un élève ouverte par son professeur dans un nouvel onglet (?copie=…) : lecture seule, suivi en direct
export function SimulationTexte() {
  const [copie] = useState(() => lireCopie());
  if (copie) return <Suspense fallback={<div className="gr-vide">Chargement de la copie…</div>}><CopieEleve id={copie} outil="texte"/></Suspense>;
  return <DocumentTexte/>;
}
function DocumentTexte() {
  const session = useSession(), eleve = estEleve(session), prof = estProf(session), connecte = eleve || prof;
  const [demande] = useState(() => lireOuverture());   // document demandé depuis « Mes documents » (sinon null : on rouvre le dernier utilisé)
  useEffect(() => { effacerOuverture(); }, []);
  const { id, ouvrir, indispo } = useDocumentCourant('texte', connecte, demande, CLE_OUTIL, videDoc);
  if (connecte && !indispo) return id ? <TextePartage key={id} id={id} onOuvrir={ouvrir}/> : <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Ouverture de votre document…</div></div>;
  return <TexteLocal eleve={eleve} onOuvrir={ouvrir}/>;
}
