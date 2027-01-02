import { cheminSimulation, cheminChapitre, chapDeLUrl } from "../slugs";
import { clicInterne } from "../liens";
import { useState, useMemo, useEffect, lazy, Suspense } from "react";
import { cardStyle, KIT, stylePetitBouton, styleBoite, lireProgression, Etoiles, useEtatPersistant } from "../commun";
import { etoilesSeance } from "../carnet";
import { etoilesAide } from "../aideEtoiles";
import Indices from "../Indices";
import { PuceCode } from "../CodeExo";
import { EXOS, ETAPES_REA, NB_DIRECT } from "virtual:index-exos";
import { typeDe, rangParcours, ETAPES } from "./realiserParcours";
import { useSession, estEleve, estProf, toutLire, rest } from "../serveur";
import { exosDuChapitre, exosAuDela, exosCalcul, exosReaDuChapitre, exosPageChapitre, prochainExercice, avancementChapitre } from "../chapitre";
import { estAuDela } from "../auDela";
import { repartir } from "../sousThemes";
import { DOMAINES_CACHES, domaineCache, NIVEAUX_CHAPITRES, CHAPITRES, SIMS_HORS_MENU, OUTILS_DE_CHAPITRE, chapitresDuNiveau, chapitreDe, chapitresDe, domainesDe, allerChapitre } from "../chapitres";
import { nomsSim } from "../suivi";
import { ENSEIGNEMENTS, chapitresDe as chapitresNiveauEns } from "../parcoursCommun";
import { exosDeSim } from "../exosDeSim";
import { Pic } from "../Pictos";
import { CHAPITRES_AIDE } from "../aideChapitres";
const VignettesMontages = lazy(() => import("./VignettesMontages"));
const interactif = nom => lazy(() => import("../CatalogueInteractif").then(m => ({ default: m[nom] })));
const EncartAide = lazy(() => import('../EncartAide'));
const EncartDemonter = lazy(() => import('../Demonter').then(m => ({ default: m.EncartDemonter })));
const EncartObjet = lazy(() => import('../Objets').then(m => ({ default: m.EncartObjet })));
const CHAPITRES_OBJETS = ['tstl-spectroscopies', 'tstl-solubilite', 'tstl-acides-bases', 'tstl-conductivite', 'tstl-oxydoreduction', 'tstl-synthese-organique', 'tstl-fluides', 'tstl-electrolyse', 'tstl-ondes-stationnaires', 'tstl-ondes-rayonnement', 'tstl-thermique', 'tstl-machines', 'tstl-ondes-oscillateurs', 'tstl-ondes', 'tstl-ondes-refraction', 'tstl-ondes-observer', 'tstl-ondes-telescope', 'tstl-ondes-transmission', 'tstl-ondes-stockage', 'tstl-mesure', 'tstl-signaux', 'tstl-controle', 'tstl-regulation', 'tstl-distillation', 'tstl-cristallisation', 'tstl-pcm-structure-spatiale', 'tstl-pcm-reactions-acido-basiques', 'tstl-pcm-oxydoreduction', 'tstl-pcm-cinetique', 'tstl-pcm-radioactivite', 'tstl-pcm-mouvements', 'tstl-pcm-energie', 'tstl-pcm-energie-mecanique', 'tstl-pcm-energie-chimique', 'tstl-pcm-energie-electrique', 'tstl-pcm-energie-ondes', '2gt-mesure', '2gt-solutions', '2gt-microscopique', '2gt-transformation-physique', '2gt-transformation-chimique', '2gt-transformation-nucleaire', '2gt-mouvement', '2gt-forces', '2gt-son', '2gt-lumiere', '2gt-circuits']; // les mêmes que `chap` dans OBJETS (src/Objets.jsx)
// Chapitres de lycée reliés à un produit à déformuler (mêmes clés que LIENS dans demonter/produits.js)
const CHAPITRES_LYCEE_DEMONTER = ['2gt-solutions', '1g-cohesion', '1g-couleurs', 'tstl-acides-bases', 'tstl-oxydoreduction', 'tstl-solubilite'];
const InteractifChapitre = interactif("InteractifChapitre"), PuceInteractif = interactif("PuceInteractif"), PiedInteractif = interactif("PiedInteractif"), EncartSelon = interactif("EncartSelon");
import { useSimsValidees, PastilleFaite } from "../simsValidees";
import { jeuOuvert } from "./jeuxVisibles";
import { JEUX_CATALOGUE } from "./jeuxCatalogue";
import { apercuSim } from "../apercusSims";
import { symboles } from "../symboles";
import Rail from "../Rail";

const ROSE = '#0b4f94';   // bleu Blocs (ancien rose)
const ORANGE_B = '#f5a31a', TEAL_B = '#2cc4ae', BORD_B = '#d5dfeb', TITRE_B = "'Outfit', 'Inter', sans-serif";
const TRANSVERSAL = 'Tous thèmes (transversal)';

// Les quatre compétences, dans l'ordre conseillé
const COMPETENCES = [
  { code: "S'APP", nom: "S’approprier", couleur: '#3f78a8', dispo: true,
    but: "Comprendre ce qui est demandé : repérer les données utiles, les associer aux symboles et aux unités, lire un graphique.",
    ateliers: [{ id: 34, nom: 'Travailler S’APP' }],
    types: 'Trois sortes d’exercices : repérer les données d’un énoncé · comprendre une situation pas à pas · lire un graphique.' },
  { code: 'ANA', nom: 'Analyser', couleur: '#1f7a72', dispo: true,
    but: "Construire la démarche : ce que l’on cherche, quelles relations, quelles hypothèses, dans quel ordre calculer, et prévoir sans calculer.",
    ateliers: [{ id: 37, nom: 'Analyser un problème' }] },
  { code: 'REA', nom: 'Réaliser', couleur: '#357f54', dispo: true,
    but: "Mener le calcul sans se tromper : unités et conversions, isoler une grandeur, chiffres significatifs, calculatrice.",
    ateliers: [{ id: 36, nom: 'Réaliser un calcul' }] },
  { code: 'VAL', nom: 'Valider', couleur: '#b45a1f', dispo: true,
    but: "Juger son résultat : ordre de grandeur, unité, cohérence physique, incertitude.", ateliers: [{ id: 77, nom: 'Valider un résultat' }] },
];

// Tous les exercices, avec leur clé de progression (voir noterReussite dans les ateliers)
export function tousLesExercices() {      // index calculé à la construction (src/indexExos.source.js) : les banques ne sont pas téléchargées
  return DOMAINES_CACHES.size ? EXOS.filter(e => !domaineCache(e.domaine)) : EXOS.slice();   // thèmes d'un niveau en préparation (src/niveauxBrouillon.js) : cachés hors administrateur
}

// Chapitre(s) en cours de la classe de l'élève (supabase/07) ; en cas d'erreur ou si le script n'est pas lancé : aucun chapitre
const lireChapitres = classeId => rest(`classes?select=chapitres&id=eq.${classeId}`)
  .then(r => (r[0]?.chapitres || []).filter(c => chapitreDe(c))).catch(() => []);

// Présentation de la page « Je m'entraîne » et des pages de chapitre : pensée pour le téléphone d'abord (cibles de 44 px au moins, une colonne, détail qui s'ouvre sous la carte touchée)
const CSS_EN = `
  .en { --bleu:#0b4f94; --teal:#2cc4ae; --bord:#d5dfeb; --txt:#0f172a; --txt2:#475569; }
  .en-titre { margin:0; display:flex; align-items:center; gap:8px; font:800 clamp(24px,6vw,30px)/1.15 Outfit,Inter,sans-serif; letter-spacing:-.01em; color:#0c1a2e; }
  .en-sous { margin:4px 0 0; color:var(--txt2); font-size:15px; line-height:1.5; }
  .en-compte { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; margin:14px 0 4px; padding:10px 14px; border-radius:18px; background:#eef4fb; font-size:13.5px; color:var(--txt); }
  .en-lien { min-height:40px; padding:0 16px; border-radius:999px; border:2px solid var(--bleu); background:#fff; color:var(--bleu); font:800 14px Inter,system-ui,sans-serif; cursor:pointer; margin-left:auto; display:inline-flex; align-items:center; gap:6px; }
  .en-lien.plein { background:var(--bleu); color:#fff; margin-left:0; }
  .en-aide { margin:4px 0 0; font-size:14px; color:var(--txt2); line-height:1.55; }
  .en-aide > summary { cursor:pointer; padding:10px 0; min-height:24px; font-weight:700; color:var(--bleu); }
  .en-etape { margin:20px 0 8px; font:800 13px Inter,system-ui,sans-serif; letter-spacing:.06em; text-transform:uppercase; color:var(--txt2); }
  .en-niveaux { display:flex; flex-wrap:wrap; gap:8px; }
  .en-menu { display:none; width:100%; min-height:52px; padding:0 14px; border-radius:14px; border:2px solid var(--bord); background:#fff; color:var(--txt); font:700 16px Inter,system-ui,sans-serif; }
  @media (max-width:640px) { .en-niveaux.avec-menu { display:none; } .en-menu { display:block; } }
  .en-conseil { border:1px solid var(--bord); border-left:5px solid #f59e0b; border-radius:12px; background:#fffaf0; }
  .en-niv { flex:1 1 76px; min-height:48px; padding:0 14px; border-radius:16px; border:2px solid var(--bord); background:#fff; color:var(--txt); font:800 16px Inter,system-ui,sans-serif; cursor:pointer; }
  .en-niv[aria-pressed="true"] { background:var(--bleu); border-color:var(--bleu); color:#fff; box-shadow:0 4px 12px rgba(11,79,148,.25); }
  .en-niv.tous { flex:1 1 100%; min-height:40px; font-size:14px; font-weight:700; border-style:dashed; color:var(--txt2); }
  .en-niv.tous[aria-pressed="true"] { color:#fff; }
  .en-invite { display:flex; gap:10px; align-items:center; margin:12px 0; padding:14px 16px; border-radius:20px; background:#fff7e6; border:1px solid #f3d9a4; color:#5b3b00; font-size:14.5px; line-height:1.45; }
  .en-modes { display:flex; gap:4px; padding:4px; margin:20px 0 4px; background:#e8eef6; border-radius:18px; }
  .en-mode { flex:1; min-height:48px; padding:0 6px; white-space:nowrap; border:none; border-radius:14px; background:transparent; color:var(--txt2); font:800 14.5px Inter,system-ui,sans-serif; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:4px; }
  @media (max-width:420px) { .en-mode .ic { display:none; } }
  .en-mode[aria-selected="true"] { background:#fff; color:var(--bleu); box-shadow:0 2px 8px rgba(15,23,42,.12); }
  .en-grille { display:flex; flex-direction:column; gap:8px; margin:10px 0; max-width:760px; }
  .en-detail { grid-column:1 / -1; min-width:0; }
  @media (max-width:600px) { .en-detail > section { padding:10px 2px !important; border:none !important; margin:4px 0 10px !important; } }
  .en-chap { box-sizing:border-box; text-decoration:none; scroll-margin-top:84px; display:flex; align-items:center; gap:12px; width:100%; min-height:64px; padding:12px 14px; text-align:left; border-radius:12px; border:1px solid var(--bord); border-left:5px solid #9db8d6; background:#fff; color:var(--txt); font:inherit; cursor:pointer; }
  .en-chap:hover { border-color:#9db8d6; }
  .en-chap:focus-visible, .en-niv:focus-visible, .en-mode:focus-visible, .en-exo:focus-visible, .en-cta:focus-visible, .en-sim:focus-visible, .en-chip:focus-visible, .en-lien:focus-visible { outline:3px solid var(--bleu); outline-offset:2px; }
  .en-chap[data-ouvert] { border-color:var(--bleu); border-left-color:var(--bleu); background:#f3f8fd; }
  .en-chap[data-en-cours] { border-left-color:var(--teal); }
  .en-chap-tuile { flex:none; width:48px; height:48px; border-radius:16px; background:#eaf2fb; color:var(--bleu); display:flex; align-items:center; justify-content:center; }
  .en-chap[data-ouvert] .en-chap-tuile { background:var(--bleu); color:#fff; }
  .en-chap-corps { flex:1; min-width:0; display:flex; flex-direction:column; gap:5px; }
  .en-chap-badge { align-self:flex-start; padding:2px 9px; border-radius:999px; background:#dcf5f0; color:#1f6f66; font:800 11px Inter,system-ui,sans-serif; letter-spacing:.05em; text-transform:uppercase; }
  .en-chap-titre { font:800 16px/1.3 Outfit,Inter,sans-serif; color:var(--bleu); }
  .en-chap-stats { font-size:12.5px; color:var(--txt2); }
  .en-barre { display:block; height:6px; border-radius:4px; background:#e6edf5; overflow:hidden; }
  .en-barre > span { display:block; height:100%; border-radius:4px; background:var(--teal); }
  .en-exo { display:flex; align-items:center; gap:10px; width:100%; min-height:56px; padding:10px 12px; text-align:left; border:1px solid var(--bord); border-radius:16px; background:#fff; color:var(--txt); font:inherit; cursor:pointer; }
  .en-exo[data-fait] { background:#f1fbf8; border-color:#bfe8df; }
  .en-exo-corps { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
  .en-exo-tete { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; }
  .en-pastille { padding:2px 8px; border-radius:999px; color:#fff; font:800 11px Inter,system-ui,sans-serif; letter-spacing:.03em; }
  .en-exo-theme { font-size:11.5px; color:var(--txt2); }
  .en-exo-titre { font-size:14px; line-height:1.35; }
  .en-exo-etat { flex:none; min-width:30px; display:flex; align-items:center; justify-content:flex-end; }
  .en-st { display:flex; align-items:center; gap:12px; width:100%; min-height:64px; padding:12px 14px; text-align:left; border:1px solid var(--bord); border-radius:16px; background:#fff; color:var(--txt); font:inherit; cursor:pointer; }
  .en-st:hover { border-color:#9db8d6; background:#f6f9fd; }
  .en-st:focus-visible { outline:3px solid var(--bleu); outline-offset:2px; }
  .en-st[data-fait] { background:#f1fbf8; border-color:#bfe8df; }
  .en-st-nom { font:800 15.5px/1.3 Outfit,Inter,sans-serif; }
  .en-st-cap { font-size:13px; line-height:1.4; color:var(--txt2); }
  .en-st-grille { display:grid; grid-template-columns:1fr; gap:8px; max-width:760px; }
  .en-lignes { display:flex; flex-direction:column; gap:8px; max-width:760px; }
  .en-ligne { display:flex; align-items:center; gap:12px; width:100%; min-height:72px; padding:12px 14px; text-align:left; border:1px solid var(--bord); border-left:5px solid var(--c); border-radius:12px; background:#fff; color:var(--txt); font:inherit; cursor:pointer; }
  .en-ligne:hover { background:#f6f9fd; }
  .en-ligne:focus-visible { outline:3px solid var(--bleu); outline-offset:2px; }
  .en-ligne-nom { font:800 16px/1.3 Outfit,Inter,sans-serif; color:var(--c); }
  .en-reco { margin-left:8px; padding:1px 8px; border-radius:999px; background:#fff3d6; border:1px solid #f1c46b; color:#7a4b00; font:700 11.5px Inter,sans-serif; }
  .en-retour { background:none; border:none; padding:8px 0; min-height:44px; color:var(--bleu); font:700 14px Inter,sans-serif; cursor:pointer; text-decoration:underline; }
  .en-sim { display:inline-flex; align-items:center; gap:8px; min-height:44px; padding:8px 16px; border:none; border-radius:999px; background:var(--bleu); color:#fff; font:700 14px Inter,system-ui,sans-serif; text-align:left; cursor:pointer; }
  .en-sims { display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:12px; }
  @media (max-width:640px) { .en-sims { grid-template-columns:repeat(auto-fill,minmax(136px,1fr)); } }
  /* Les simulations du chapitre défilent sur une lame : grande vignette, titre lisible, pas de case vide */
  .en-sims.en-lame { display:flex; gap:12px; overflow-x:auto; scroll-snap-type:x proximity; padding:2px 2px 10px; margin:0 -2px; }
  .en-lame > .en-simcarte { flex:1 0 212px; max-width:380px; scroll-snap-align:start; }
  .en-lame > .en-simcarte:only-child { max-width:560px; }
  .en sub { line-height:0; font-size:.72em; }
  @media (max-width:640px) {
    .en-lame > .en-simcarte { flex:0 0 min(82%,300px); }
    .en-lame > .en-simcarte:only-child { flex:1 1 100%; }
    .en section[data-chapitre] { border:none !important; padding:0 !important; margin-top:8px !important; }
  }
  .en-simcarte { text-decoration:none; box-sizing:border-box; display:flex; flex-direction:column; padding:0; overflow:hidden; text-align:left; border:1px solid var(--bord); border-radius:12px; background:#fff; color:var(--txt); font:inherit; cursor:pointer; transition:border-color .12s, box-shadow .12s; }
  .en-sims > .en-simcarte:only-child { grid-column:1/-1; max-width:560px; }
  .en-sims > .en-simcarte:only-child .en-simcarte-nom { font-size:16px; }
  @media (min-width:641px) { .en-sims > .en-simcarte:only-child { flex-direction:row; } .en-sims > .en-simcarte:only-child .en-simcarte-img { flex:0 0 46%; border-bottom:0; border-right:1px solid var(--bord); } .en-sims > .en-simcarte:only-child .en-simcarte-nom { flex:1; } }
  .en-simcarte:hover { border-color:#9db8d6; box-shadow:0 4px 14px rgba(11,79,148,.12); }
  .en-simcarte:focus-visible { outline:3px solid var(--bleu); outline-offset:2px; }
  .en-simcarte-img { display:flex; align-items:center; justify-content:center; aspect-ratio:16/10; background:#eef3f9; border-bottom:1px solid var(--bord); color:#7a93b3; }
  .en-simcarte-img img { width:100%; height:100%; object-fit:cover; display:block; }
  .en-simcarte-img .fixe { display:none; }
  @media (prefers-reduced-motion:reduce) { .en-simcarte-img .anim { display:none; } .en-simcarte-img .fixe { display:block; } }
  .en-simcarte-nom { flex:1; display:flex; align-items:flex-start; justify-content:space-between; gap:8px; padding:10px 12px; font:800 14.5px/1.3 Outfit,Inter,sans-serif; color:var(--bleu); }
  .en-simcarte-nom > :last-child:not(:first-child) { flex:none; line-height:19px; }
  .en-chips { display:flex; gap:8px; overflow-x:auto; padding:2px 4px 8px; margin:0 -4px; }
  .en-chip { flex:none; min-height:40px; padding:0 14px; border-radius:999px; border:2px solid var(--bord); background:#fff; color:var(--txt); font:700 13.5px Inter,system-ui,sans-serif; white-space:nowrap; cursor:pointer; }
  .en-chip[aria-pressed="true"] { background:var(--bleu); border-color:var(--bleu); color:#fff; }
  .en-tous { margin-top:10px; padding:2px 14px 12px; border:1px solid var(--bord); border-radius:18px; background:#fff; }
  .en-tous > summary { min-height:48px; display:flex; align-items:center; cursor:pointer; font-weight:800; color:var(--txt); }
  .en-matiere { border:1px solid var(--bord); border-radius:16px; background:#f6f9fd; margin:0 0 8px; padding:0 10px; }
  .en-matiere > summary { cursor:pointer; min-height:52px; padding:14px 4px 8px; font:800 16.5px Outfit,Inter,sans-serif; color:var(--bleu); }
  .en-matiere > summary small { display:block; font:600 12.5px Inter,system-ui,sans-serif; color:var(--txt2); margin-left:18px; }
  .en-matiere[open] { padding-bottom:10px; }
  .en-themes { display:flex; flex-direction:column; gap:8px; margin:0 0 8px; }
  @media (min-width:900px) { .en-themes { display:grid; grid-template-columns:1fr 1fr; } .en-theme { display:flex; flex-direction:column; } .en-theme[data-ouvert], .en-theme:only-child { grid-column:1/-1; } .en-themes .en-theme-tete { flex:1 0 auto; align-items:flex-start; } .en-theme-fleche { align-self:center; } .en-theme > [data-pied-interactif] { align-self:flex-start; } .en-lame > .en-simcarte:only-child .en-simcarte-nom { align-items:center; } }
  .en-theme { border:1px solid var(--bord); border-left:5px solid #9db8d6; border-radius:12px; background:#fff; scroll-margin-top:84px; }
  .en-theme[data-ouvert] { border-left-color:var(--bleu); }
  .en-theme-tete { display:flex; align-items:center; gap:10px; width:100%; min-height:64px; padding:12px 14px; text-align:left; border:none; border-radius:12px; background:transparent; color:var(--txt); font:inherit; cursor:pointer; }
  .en-theme-tete:hover { background:#f6f9fd; }
  .en-theme-tete:focus-visible { outline:3px solid var(--bleu); outline-offset:2px; }
  .en-theme-corps { flex:1; min-width:0; display:flex; flex-direction:column; gap:4px; }
  .en-theme-nom { font:800 16px/1.3 Outfit,Inter,sans-serif; color:var(--bleu); }
  .en-theme-cap { font-size:13px; line-height:1.4; color:var(--txt2); }
  .en-theme:not([data-ouvert]) .en-theme-cap { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
  .en-theme-pied { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; font-size:12.5px; color:var(--txt2); }
  .en-theme-fleche { flex:none; color:var(--txt2); font-size:24px; line-height:1; transition:transform .2s; }
  .en-theme[data-ouvert] .en-theme-fleche { transform:rotate(90deg); }
  .en-theme-liste { display:flex; flex-direction:column; gap:4px; padding:0 10px 10px; }
  @media (max-width:600px) { .en-theme-liste { padding:0 6px 8px; } }
  .en-repli { cursor:pointer; min-height:44px; box-sizing:border-box; padding:11px 0; font-size:13.5px; line-height:1.5; font-weight:700; color:var(--txt); }
  .en-repli > span { font-weight:600; color:var(--txt2); }
  .en-pied { margin:18px 0 0; font-size:12px; line-height:1.5; color:var(--txt2); }
  .en-pied button { background:none; border:none; padding:6px 0; color:var(--txt2); text-decoration:underline; cursor:pointer; font-size:12px; }
`;
const CssEntrainement = () => <style>{CSS_EN}</style>;

function LigneExo({ e, prog, etoiles, ouvrir, montrerTheme }) {
  const c = COMPETENCES.find(x => x.code === e.comp) || { couleur: ROSE };
  const fait = !!prog[e.cle];
  return (
    <button type="button" className="en-exo" data-cle={e.cle} data-fait={fait || undefined} onClick={() => ouvrir(e)}>
      <span className="en-exo-corps">
        <span className="en-exo-tete"><span className="en-pastille" style={{ background: c.couleur }}>{e.comp}</span><PuceCode cle={`${e.atelier}:${e.ex}`} />{montrerTheme && <span className="en-exo-theme">{e.domaine}</span>}</span>
        <span className="en-exo-titre">{e.titre}{estAuDela(e.cle) && <span data-au-dela style={{ marginLeft: 8, padding: '0 6px', borderRadius: 6, background: '#fef3c7', border: '1px solid #f59e0b', color: '#92400e', fontSize: 11.5, fontWeight: 700, whiteSpace: 'nowrap' }}><Pic n="rocket"/> Au-delà du programme</span>}</span>
      </span>
      <span className="en-exo-etat">{etoiles[e.cle] ? <Etoiles n={etoiles[e.cle]} /> : fait ? <PastilleFaite taille={24} /> : <Pic n="empty" t={24} style={{ margin: 0 }} />}</span>
    </button>);
}

// Calculs d'un chapitre en parcours : 1) isoler avec des lettres, 2) convertir, 3) calcul complet ; le reste est replié
function ParcoursReaChapitre({ exos, prog, etoiles, ouvrir }) {
  const lies = exos.map(e => ({ e, ...(ETAPES_REA[e.ex] || { etape: 0, phrase: '' }) }));
  const avec = lies.filter(x => x.etape).sort((a, b) => rangParcours(a.e.ex) - rangParcours(b.e.ex)), reste = lies.filter(x => !x.etape);
  if (!avec.length) return <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{exos.map(e => <LigneExo key={e.cle} e={e} prog={prog} etoiles={etoiles} ouvrir={ouvrir} />)}</div>;
  const premier = avec.find(x => !prog[x.e.cle]);
  return (
    <div data-parcours-etapes>
      {ETAPES.filter(et => avec.some(x => x.etape === et.n)).map((et, k) => {
        const its = avec.filter(x => x.etape === et.n);
        return (
          <div key={et.n} style={{ margin: '0 0 12px' }}>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: KIT.txt }}><span style={{ color: '#357f54' }}>Étape {k + 1}</span> · {et.nom}</div>
            <div style={{ fontSize: 13, color: KIT.txt2, margin: '0 0 6px' }}>{et.sous}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {its.map(x => <div key={x.e.cle}>
                {premier === x && <div data-commence-ici style={{ fontSize: 12, fontWeight: 800, color: '#357f54', textTransform: 'uppercase', letterSpacing: 0.4, margin: '2px 0' }}>Commence ici</div>}
                <LigneExo e={{ ...x.e, titre: <Indices t={x.phrase || x.e.titre} /> }} prog={prog} etoiles={etoiles} ouvrir={ouvrir} />
              </div>)}
            </div>
          </div>);
      })}
      {reste.length > 0 && <details data-pour-sentrainer>
        <summary style={{ cursor: 'pointer', fontSize: 13.5, fontWeight: 700, color: KIT.txt, minHeight: 44, display: 'flex', alignItems: 'center' }}>▸ Pour s’entraîner encore ({reste.length})</summary>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{reste.map(x => <LigneExo key={x.e.cle} e={{ ...x.e, titre: <Indices t={x.e.titre} /> }} prog={prog} etoiles={etoiles} ouvrir={ouvrir} />)}</div>
      </details>}
    </div>);
}

// Les étoiles de « l'aide qui s'efface » s'ajoutent à celles des exercices du chapitre
const avecAide = (chap, av, eleve, etoilesSrv) => {
  if (!CHAPITRES_AIDE[chap]) return av;
  const notes = etoilesAide(chap, eleve, etoilesSrv);
  return { ...av, etoiles: av.etoiles + notes.reduce((t, n) => t + n, 0), max: av.max + 3 * notes.length };
};

// Carte d'un chapitre : pictogramme, titre, avancement en étoiles, badge « chapitre en cours » si le professeur l'a choisi
function CarteChapitre({ c, ouvert, enCours, av, onClick }) {
  const pct = av.max ? (100 * av.etoiles) / av.max : 0;
  const titre = (c.label || '').replace(/^[^\p{L}\p{N}]+/u, '');   // sans l'émoji de tête : certains appareils l'affichent en case vide
  return (
    <a href={cheminChapitre(c.id, import.meta.env.BASE_URL)} className="en-chap" data-chapitre-id={c.id} data-ouvert={ouvert || undefined} data-en-cours={enCours || undefined} onClick={clicInterne(onClick)}>
      <span className="en-chap-corps">
        {enCours && <span className="en-chap-badge">Chapitre en cours</span>}
        <span className="en-chap-titre">{titre}</span>
        <span className="en-chap-stats">
          {av.total > 0 ? `${av.total} exercice${av.total > 1 ? 's' : ''} · ${av.reussis} réussi${av.reussis > 1 ? 's' : ''}` : 'Simulations seulement (pas encore d’exercice)'}
        </span>
        {av.total > 0 && <span className="en-barre" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>}
      </span>
      <span aria-hidden="true" style={{ color: KIT.txt2, fontSize: 24, lineHeight: 1, transform: ouvert ? 'rotate(90deg)' : 'none', transition: 'transform .2s' }}>›</span>
    </a>);
}

// Progression de l'élève (appareil + serveur) et chapitres choisis par son professeur : partagé par « Je m'entraîne » et les pages de chapitre
function useProgressionEleve() {
  const [progLocale, setProg] = useState(lireProgression);
  const sess = useSession();
  const eleve = estEleve(sess), identifiantUtilisateur = sess?.user?.id;
  const [serveur, setServeur] = useState({});
  const [etoilesSrv, setEtoilesSrv] = useState({});
  useEffect(() => {          // un élève connecté retrouve ses réussites, d'où qu'il les ait faites
    let actif = true;
    if (!eleve) { setServeur({}); setEtoilesSrv({}); return undefined; }
    toutLire('activites?select=cle,reussi,essais,corrections_vues').then(l => {
      if (!actif) return;
      const ok = {}, et = {};
      l.forEach(x => { const e = etoilesSeance(x); if (e > (et[x.cle] || 0)) et[x.cle] = e; if (x.reussi) ok[x.cle] = true; });
      setServeur(ok); setEtoilesSrv(et);
    }).catch(() => {});
    return () => { actif = false; };
  }, [eleve, identifiantUtilisateur]);
  const classeId = eleve ? sess.profil.classe_id : null;
  const [chapitres, setChapitres] = useState([]);
  useEffect(() => {
    if (!classeId) return undefined;
    let actif = true;
    lireChapitres(classeId).then(c => { if (actif) setChapitres(c); });
    return () => { actif = false; };
  }, [classeId]);
  const chapActifs = useMemo(() => (classeId ? chapitres : []), [classeId, chapitres]);
  const chapsEnCours = useMemo(() => chapitresDe(chapActifs), [chapActifs]);
  // Élève connecté : seules comptent les réussites de SON compte (la mémoire de l'appareil appartient à celui qui s'en est servi avant, pas au compte)
  const prog = eleve ? { ...serveur } : { ...progLocale, ...serveur };
  const etoilesDe = cle => etoilesSrv[cle] ?? (prog[cle] ? 3 : 0);
  const nbFaits = l => l.filter(e => prog[e.cle]).length;
  const [, setTourAide] = useState(0);   // étoiles de « l'aide qui s'efface » : relire la page après une réussite
  const noterEtoiles = (cle, n) => { if (n) setEtoilesSrv(x => ({ ...x, [cle]: Math.max(n, x[cle] || 0) })); else setTourAide(x => x + 1); };
  return { sess, eleve, prog, setProg, etoilesSrv, noterEtoiles, etoilesDe, nbFaits, chapsEnCours, idsEnCours: chapsEnCours.map(c => c.id) };
}

// ── Page d'un chapitre : LE chemin principal (Je m'entraîne, menu Simulations, onglet Exercices d'une simulation, fil d'Ariane d'un exercice y mènent tous) ──
// Ordre : simulations → filtre par compétence → thèmes (dépliés sur place, exercices directement, badge et code sur chaque ligne) → les 3 étapes REA du chapitre
// → au-delà du programme → « Pour t'aider à calculer » (replié, calculs valables pour tous les chapitres).
const ORDRE_BADGES = ["S'APP", 'ANA', 'REA', 'VAL'];
const trierParComp = L => [...L].sort((a, b) => ORDRE_BADGES.indexOf(a.comp) - ORDRE_BADGES.indexOf(b.comp));

// Indication laissée par le fil d'Ariane d'un exercice (voir ParcoursCompetence.jsx) : le thème ou les calculs REA à montrer en arrivant sur la page du chapitre
function lireFocusChapitre(chapId) {
  try {
    const f = JSON.parse(window.sessionStorage.getItem('chapitre-focus') || 'null');
    window.sessionStorage.removeItem('chapitre-focus');
    return f && f.chap === chapId ? f : null;
  } catch { return null; }
}

// Un thème du chapitre : un bouton qui déplie ses exercices sur place (plus de page intermédiaire « Quelle compétence ? »)
function BlocTheme({ id, titre, capacite, exos, tous, ouvert, basculer, prog, etoiles, etoilesDe, ouvrir, lieSim, pied }) {
  const av = avancementChapitre(tous, etoilesDe), fini = av.total > 0 && av.reussis === av.total;
  const comps = ORDRE_BADGES.filter(code => exos.some(e => e.comp === code));
  return (
    <div data-theme-id={id} className="en-theme" data-ouvert={ouvert || undefined}>
      <button type="button" className="en-theme-tete" aria-expanded={ouvert} onClick={basculer}>
        <span className="en-theme-corps">
          <span className="en-theme-nom">{symboles(titre)}{fini && <span style={{ marginLeft: 6 }}><PastilleFaite taille={18} /></span>}</span>
          {capacite && <span className="en-theme-cap">{symboles(capacite)}</span>}
          <span className="en-theme-pied">
            {comps.map(code => <span key={code} className="en-pastille" style={{ background: COMPETENCES.find(x => x.code === code).couleur }}>{code}</span>)}
            <span>{exos.length} exercice{exos.length > 1 ? 's' : ''} · {av.reussis} réussi{av.reussis > 1 ? 's' : ''}{exos.length !== tous.length ? ` (sur ${tous.length} au total)` : ''}</span>
            {lieSim && <span className="en-reco">lié à ta simulation</span>}
          </span>
        </span>
        <span aria-hidden="true" className="en-theme-fleche">›</span>
      </button>
      {pied}
      {ouvert && <div className="en-theme-liste">{trierParComp(exos).map(e => <LigneExo key={e.cle} e={e} prog={prog} etoiles={etoiles} ouvrir={ouvrir} />)}</div>}
    </div>);
}

function DetailChapitre({ c, exos, ctx, naviguer, sansTitre, depuis }) {
  const { eleve, prog, etoilesSrv, etoilesDe, nbFaits, idsEnCours } = ctx;
  // Exercice propre à une liste de chapitres (ex. « Isoler une grandeur ») : on ouvre la version de CE chapitre (niveau et chapitre dans l'adresse)
  // où = thème de l'exercice (ou « rea ») : retenu pour que le retour à la page (fil d'Ariane, bouton « précédent ») redéplie ce thème
  const ouvrir = (e, ou) => {
    try { if (ou) window.sessionStorage.setItem('chapitre-focus', JSON.stringify({ chap: c.id, ...(ou === 'rea' ? { rea: true } : { st: ou }) })); } catch { /* sans mémorisation */ }
    naviguer(e.atelier, e.ex);
    // Toujours dire de quel chapitre on vient : « exercice suivant » doit rester dans ce chapitre, donc dans le programme du niveau
    if (e.ex) { try { const u = new URL(window.location.href); if (e.chapitres) u.searchParams.set('type', typeDe({ id: e.ex })); u.searchParams.set('niv', c.niveau); u.searchParams.set('ch', c.id); window.history.replaceState(null, '', u.toString()); } catch { /* adresse non modifiable */ } }
  };
  const exosChap = exosDuChapitre(exos, c), exosRea = exosReaDuChapitre(exos, c);
  const simsListees = c.sims.filter(id => !SIMS_HORS_MENU.has(id) && !OUTILS_DE_CHAPITRE.has(id));
  const outilsListes = c.sims.filter(id => OUTILS_DE_CHAPITRE.has(id));   // les jumelles de TP (435, 492) s’ouvrent depuis leur page Arduino
  const exosPage = exosPageChapitre(exos, c), av = avecAide(c.id, avancementChapitre(exosPage, etoilesDe), eleve, etoilesSrv), conseil = exosPage.length ? prochainExercice(exosPage, etoilesDe) : null;
  const enCours = idsEnCours.includes(c.id);
  const validees = useSimsValidees(c.id);
  const profil = useSession()?.profil, admin = !!profil?.admin, prof = profil?.role === 'prof';
  const { themes, autres } = repartir(exosChap, c.id);
  const auDela = exosAuDela(exos, c);
  // Calculs valables pour tous les chapitres (conversions, chiffres significatifs, calculatrice…) : ceux qui ne sont rattachés à aucun chapitre
  const aidesCalcul = useMemo(() => { const ici = new Set(exosRea.map(e => e.cle)); return exosCalcul(exos).filter(e => !ici.has(e.cle) && e.domaine === TRANSVERSAL && !e.chapitres); }, [exos, exosRea]);
  const [aideOuverte, setAideOuverte] = useState(false);
  // Arrivée par l'onglet « Exercices » d'une simulation : les thèmes qui contiennent ses exercices sont dépliés ; arrivée par le fil d'Ariane d'un exercice : son thème (ou les calculs REA)
  const liesSim = useMemo(() => (depuis ? new Set(exosDeSim(exos, depuis).map(e => e.cle)) : null), [exos, depuis]);
  const themesSim = liesSim ? themes.filter(t => t.exos.some(e => liesSim.has(e.cle))).map(t => t.st.id) : [];
  const [focus] = useState(() => lireFocusChapitre(c.id));
  const [ouverts, setOuverts] = useState(() => new Set([...themesSim, ...(focus && focus.st ? [focus.st] : [])]));
  const basculer = id => setOuverts(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const [filtre, setFiltre] = useState('toutes');
  const [reaOuvert, setReaOuvert] = useState(() => !!(focus && focus.rea));   // calculs REA repliés au départ, sauf arrivée depuis un exercice REA
  const choisirFiltre = f => { setFiltre(f); if (f === 'REA') setReaOuvert(true); };
  const interactives = filtre === 'interactives';
  const parFiltre = L => (filtre === 'toutes' ? L : L.filter(e => e.comp === filtre));
  useEffect(() => {          // on amène à l'écran le thème déplié (ou les calculs REA) au lieu de laisser l'élève les chercher
    const cible = focus && focus.rea ? '[data-realiser-chapitre]' : themesSim[0] ? `[data-theme-id="${themesSim[0]}"]` : focus && focus.st ? `[data-theme-id="${focus.st}"]` : null;
    if (!cible) return undefined;
    const t = setTimeout(() => document.querySelector(cible)?.scrollIntoView({ block: 'start' }), 120);
    return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  // Carte d'une simulation : petite animation (image fixe si l'appareil réduit les animations), sinon pictogramme
  const boutonSim = id => {
    const ap = apercuSim(id), nom = nomsSim[id] || `Simulation ${id}`;
    return (
      <a key={id} href={cheminSimulation(id, nom, import.meta.env.BASE_URL)} data-sim={id} className="en-simcarte" onClick={clicInterne(() => naviguer(id))}>
        <span className="en-simcarte-img">
          {ap ? <><img className="anim" src={ap.gif} alt="" loading="lazy" /><img className="fixe" src={ap.jpg} alt="" loading="lazy" /></> : <Pic n="testtube" t={40} style={{ margin: 0 }} />}
        </span>
        <span className="en-simcarte-nom"><span>{symboles(nom)}</span>{validees.has(String(id)) ? <PastilleFaite taille={18} /> : <span aria-hidden="true" style={{ fontSize: 12 }}><Pic n="play"/></span>}</span>
      </a>);
  };
  const listesCompetences = L0 => ['S\'APP', 'ANA', 'VAL'].map(code => {
    const L = L0.filter(e => e.comp === code);
    const cc = COMPETENCES.find(x => x.code === code);
    return L.length === 0 ? null : (
      <div key={code} style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: cc.couleur, margin: '10px 0 6px', fontFamily: TITRE_B }}>{code} · {cc.nom} <span style={{ fontWeight: 600, color: KIT.txt2 }}>({nbFaits(L)} / {L.length} réussis)</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{L.map(e => <LigneExo key={e.cle} e={e} prog={prog} etoiles={etoilesSrv} ouvrir={ouvrir} />)}</div>
      </div>);
  });
  const compsPage = ORDRE_BADGES.map(code => ({ code, n: exosPage.filter(e => e.comp === code).length })).filter(x => x.n > 0);
  const voirRea = (filtre === 'toutes' || filtre === 'REA') && exosRea.length > 0;
  const prochainRea = [...exosRea].sort((a, b) => (ETAPES_REA[a.ex]?.etape || 9) - (ETAPES_REA[b.ex]?.etape || 9) || rangParcours(a.ex) - rangParcours(b.ex)).find(e => !prog[e.cle]) || exosRea[0];
  const VERT_REA = COMPETENCES.find(x => x.code === 'REA').couleur;
  const nomSim = depuis ? (nomsSim[depuis] || `la simulation ${depuis}`) : '';
  const themeSimNoms = themes.filter(t => themesSim.includes(t.st.id)).map(t => `« ${t.st.nom} »`);
  return (
    <section data-chapitre style={{ margin: '14px 0 18px', padding: '18px 18px', border: `1px solid ${BORD_B}`, borderRadius: 26, background: 'white' }}>
      {!sansTitre && <h3 style={{ margin: '0 0 4px', color: ROSE, fontFamily: TITRE_B }}><Pic n="book"/>{c.label}</h3>}
      <div data-compte-chapitre={exosPage.length} style={{ fontSize: 13, color: KIT.txt2, marginBottom: 8 }}>
        {enCours ? 'Chapitre choisi par ton professeur. ' : ''}{exosPage.length > 0 ? `${exosPage.length} exercice${exosPage.length > 1 ? 's' : ''} · ${av.reussis} réussi${av.reussis > 1 ? 's' : ''} · ${av.etoiles} ★ sur ${av.max}` : c.id === 'bts-produits' ? 'Choisissez un produit : ils sont classés par famille.' : 'Pas encore d’exercice de remédiation sur ce chapitre : commence par les simulations.'}
      </div>
      {depuis && (
        <div data-venu-de-sim={depuis} className="en-conseil" style={{ padding: '12px 14px', margin: '0 0 12px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ flex: '1 1 240px', fontSize: 14, color: KIT.txt, lineHeight: 1.45 }}>
            Tu viens de « {nomSim} ». {themeSimNoms.length ? <>Ses exercices sont dans {themeSimNoms.length > 1 ? 'les thèmes' : 'le thème'} {themeSimNoms.join(', ')}, déplié{themeSimNoms.length > 1 ? 's' : ''} plus bas.</> : <>Voici tous les exercices du chapitre.</>}
          </span>
          <button type="button" onClick={() => naviguer(depuis)} style={{ ...stylePetitBouton(false), whiteSpace: 'nowrap' }}>← Retour à la simulation</button>
        </div>)}
      <Suspense fallback={null}><EncartSelon chap={c.id} prof={prof} naviguer={naviguer} /></Suspense>
      {((c.niveau === 'BTS' && c.rubrique === 'Formulation') || CHAPITRES_LYCEE_DEMONTER.includes(c.id)) && <Suspense fallback={null}><EncartDemonter key={c.id} chap={c.id} /></Suspense>}
      {CHAPITRES_OBJETS.includes(c.id) && <Suspense fallback={null}><EncartObjet key={c.id} chap={c.id} /></Suspense>}
      {simsListees.length > 0 && (
        <div data-sims-chapitre style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, margin: '0 0 8px', fontFamily: TITRE_B }}><Pic n="testtube"/>Les simulations du chapitre{simsListees.length > 1 && <span style={{ fontWeight: 600, color: KIT.txt2 }}> · {simsListees.length - (c.simsAudela || []).length}</span>}</div>
          <Rail className="en-sims en-lame" nom="Simulations">{simsListees.filter(id => !(c.simsAudela || []).includes(id)).map(boutonSim)}</Rail>
          {(c.simsAudela || []).length > 0 && <details data-sims-plus-loin style={{ marginTop: 8 }}>
            <summary className="en-repli"><Pic n="rocket"/>Pour aller plus loin : {c.simsAudela.length} simulation{c.simsAudela.length > 1 ? 's' : ''} d’application</summary>
            <Rail className="en-sims en-lame" nom="Simulations d’application">{c.simsAudela.map(boutonSim)}</Rail>
          </details>}
        </div>)}
      {outilsListes.length > 0 && (
        <div data-outils-chapitre style={{ margin: '4px 0 14px' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, fontFamily: TITRE_B }}><Pic n="wrench"/>Les outils du chapitre</div>
          <div style={{ fontSize: 13, color: KIT.txt2, margin: '0 0 8px' }}>Pour exploiter vos propres mesures, par exemple en TP.</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{outilsListes.map(id => { const nom = nomsSim[id] || `Outil ${id}`; return (
            <a key={id} href={cheminSimulation(id, nom, import.meta.env.BASE_URL)} data-outil={id} className="en-simcarte" onClick={clicInterne(() => naviguer(id))} style={{ flex: '1 1 240px', maxWidth: 380 }}>
              <span className="en-simcarte-nom" style={{ alignItems: 'center', minHeight: 48 }}><span><Pic n={id === 606 ? 'drops' : 'cube'}/> {nom}</span><span aria-hidden="true">›</span></span>
            </a>); })}</div>
        </div>)}
      {c.sims.length === 0 && exosChap.some(e => e.montage) && (
        <div data-montages-chap style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, margin: '0 0 8px', fontFamily: TITRE_B }}><Pic n="testtube"/>Les montages du chapitre</div>
          <Suspense fallback={<div className="en-sims" style={{ minHeight: 120 }}/>}><VignettesMontages exos={exosChap.filter(e => e.montage)} prog={prog} ouvrir={ouvrir}/></Suspense>
        </div>)}
      {(c.jeux || []).filter(id => jeuOuvert(id, admin)).map(id => { const j = JEUX_CATALOGUE[id]; return j && (
        <div key={id} data-jeu-chapitre={id} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', margin: '0 0 14px', padding: '12px 14px', borderRadius: 20, border: `1.5px solid ${j.couleur}`, background: '#fff8ec' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: 48, height: 48, borderRadius: 16, background: j.couleur, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>{j.icone}</span>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: '#92400e', letterSpacing: 0.5 }}><Pic n="gamepad"/> JOUER POUR S’ENTRAÎNER</div>
            <div style={{ fontWeight: 800, color: KIT.txt, fontSize: 16, fontFamily: TITRE_B }}>{j.nom}</div>
            <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.45 }}>{j.accroche} <i>({j.savoir})</i></div>
          </div>
          <button onClick={() => naviguer(id)} style={{ background: ORANGE_B, color: '#1b2b3a', border: 'none', borderRadius: 999, padding: '10px 20px', fontWeight: 800, fontSize: 15, cursor: 'pointer' }}>Jouer <Pic n="play"/></button>
        </div>); })}
      {av.etoiles > 0 && <div style={{ height: 10, borderRadius: 5, background: '#e6edf5', marginBottom: 14 }} role="progressbar" aria-valuemin={0} aria-valuemax={av.max} aria-valuenow={av.etoiles} aria-label="Étoiles gagnées dans le chapitre">
        <div style={{ height: 10, borderRadius: 5, background: TEAL_B, width: `${av.max ? (100 * av.etoiles) / av.max : 0}%` }} />
      </div>}
      {exosPage.length > 0 && !conseil && (
        <div style={{ ...styleBoite, background: '#ecfaf7', border: `1px solid ${TEAL_B}`, borderRadius: 22, marginBottom: 12 }}><Pic n="party"/><b>Tout le chapitre est réussi avec 3 étoiles !</b> Passe à un autre chapitre, ou refais un exercice pour t’entraîner.</div>
      )}
      {CHAPITRES_AIDE[c.id] && <Suspense fallback={null}><EncartAide key={c.id} chap={c.id} eleve={eleve} etoilesSrv={etoilesSrv} noterEtoiles={ctx.noterEtoiles} /></Suspense>}
      {exosPage.length > 0 && <>
        <div style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, margin: '4px 0 6px', fontFamily: TITRE_B }}>Les exercices du chapitre</div>
        {<div className="en-chips" role="group" aria-label="Montrer une seule compétence ou les questions interactives" data-filtre-competence>
          <button type="button" className="en-chip" aria-pressed={filtre === 'toutes'} onClick={() => choisirFiltre('toutes')}>Toutes · {exosPage.length}</button>
          <Suspense fallback={null}><PuceInteractif chap={c.id} active={interactives} onClick={() => choisirFiltre('interactives')} /></Suspense>
          {compsPage.map(x => <button key={x.code} type="button" className="en-chip" data-filtre={x.code} aria-pressed={filtre === x.code} onClick={() => choisirFiltre(x.code)}>{x.code} · {x.n}</button>)}
        </div>}
      </>}
      {(interactives || !exosPage.length) && <Suspense fallback={null}><InteractifChapitre chap={c.id} prof={prof} /></Suspense>}
      {voirRea && !interactives && <div data-bloc-rea style={{ margin: '4px 0 14px', padding: '8px 12px 10px', borderRadius: 20, border: `2px solid ${VERT_REA}`, background: '#f1f9f4' }}>
        {!reaOuvert && <div style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, padding: '4px 0 2px', lineHeight: 1.5, fontFamily: TITRE_B }}><span className="en-pastille" style={{ background: VERT_REA, marginRight: 6 }}>REA</span>Réaliser : les calculs de ce chapitre</div>}
        {!reaOuvert && prochainRea && <div style={{ margin: '6px 0 2px' }}><LigneExo e={{ ...prochainRea, titre: <Indices t={ETAPES_REA[prochainRea.ex]?.phrase || prochainRea.titre} /> }} prog={prog} etoiles={etoilesSrv} ouvrir={e => ouvrir(e, 'rea')} /></div>}
        <details data-realiser-chapitre open={reaOuvert} onToggle={ev => setReaOuvert(ev.currentTarget.open)} style={{ scrollMarginTop: 84 }}>
          <summary style={{ cursor: 'pointer', fontSize: reaOuvert ? 15 : 14, fontWeight: 800, color: reaOuvert ? KIT.txt : VERT_REA, minHeight: 44, padding: '10px 0 4px', lineHeight: 1.5, fontFamily: TITRE_B }}>{reaOuvert
            ? <><span className="en-pastille" style={{ background: VERT_REA, marginRight: 6 }}>REA</span>Réaliser : les calculs de ce chapitre</>
            : <>Voir les {exosRea.length} calculs</>} <span style={{ fontWeight: 600, fontSize: 13.5, color: KIT.txt2, marginLeft: 4, whiteSpace: 'nowrap' }}>{nbFaits(exosRea)} / {exosRea.length} réussis</span></summary>
          <div style={{ fontSize: 13, color: KIT.txt2, margin: '4px 0 8px' }}>On isole la grandeur avec des lettres, on convertit les unités, puis on calcule.</div>
          <ParcoursReaChapitre exos={exosRea} prog={prog} etoiles={etoilesSrv} ouvrir={e => ouvrir(e, 'rea')} />
        </details>
      </div>}
      {interactives ? null : themes.length > 0 ? (
        <div data-sous-themes className="en-themes">
          {themes.map(t => { const L = parFiltre(t.exos); return L.length > 0 && (
            <BlocTheme key={t.st.id} id={t.st.id} titre={t.st.nom} capacite={t.st.capacite} exos={L} tous={t.exos} ouvert={ouverts.has(t.st.id)} basculer={() => basculer(t.st.id)}
              prog={prog} etoiles={etoilesSrv} etoilesDe={etoilesDe} ouvrir={e => ouvrir(e, t.st.id)} lieSim={themesSim.includes(t.st.id)} pied={<Suspense fallback={null}><PiedInteractif chap={c.id} sousTheme={t.st.id} prof={prof} /></Suspense>} />); })}
          {parFiltre(autres).length > 0 &&
            <BlocTheme id="autres" titre="Autres exercices du chapitre" exos={parFiltre(autres)} tous={autres} ouvert={ouverts.has('autres')} basculer={() => basculer('autres')}
              prog={prog} etoiles={etoilesSrv} etoilesDe={etoilesDe} ouvrir={e => ouvrir(e, 'autres')} />}
        </div>)
        : <div data-liste-chapitre>{listesCompetences(parFiltre(exosChap))}</div>}
      {parFiltre(auDela).length > 0 && <details data-au-dela-bloc style={{ marginTop: 6 }}>
        <summary className="en-repli"><Pic n="rocket"/> Pour aller plus loin : au-delà du programme ({parFiltre(auDela).length})</summary>
        <div style={{ fontSize: 13, color: KIT.txt2, margin: '4px 0 8px' }}>Ces exercices dépassent le programme de ton niveau. Ils ne comptent pas dans l’avancement du chapitre : ils sont là si tu veux aller plus loin.</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{parFiltre(auDela).map(e => <LigneExo key={e.cle} e={e} prog={prog} etoiles={etoilesSrv} ouvrir={ouvrir} />)}</div>
      </details>}
      {exosPage.length > 0 && aidesCalcul.length > 0 && (filtre === 'toutes' || filtre === 'REA') && <details data-aide-calcul style={{ marginTop: 6 }} onToggle={ev => setAideOuverte(ev.currentTarget.open)}>
        <summary className="en-repli"><Pic n="abacus"/>Pour t’aider à calculer : conversions, chiffres significatifs, calculatrice <span>({aidesCalcul.length}, valables pour tous les chapitres)</span></summary>
        {aideOuverte && <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>{aidesCalcul.map(e => <LigneExo key={e.cle} e={e} prog={prog} etoiles={etoilesSrv} ouvrir={ouvrir} />)}</div>}
      </details>}
    </section>);
}

// Page d'accueil d'un chapitre (?sim=82&chap=<id>) : ses simulations, puis ses exercices de remédiation rangés par compétence.
// Sans chapitre dans l'adresse (ou chapitre inconnu) : la liste des chapitres de tous les niveaux.
export function SimulationChapitre({ naviguer }) {
  const ctx = useProgressionEleve();
  const session = useSession();
  const exos = useMemo(() => tousLesExercices(), []);
  const idChap = (() => { try { return chapDeLUrl(); } catch { return null; } })();
  const c = chapitreDe(idChap);
  const niveau = c && NIVEAUX_CHAPITRES.find(n => n.key === c.niveau);
  const aller = id => allerChapitre(naviguer, id);
  const depuis = (() => { try { const v = parseInt(new URLSearchParams(window.location.search).get('depuis')); return c && c.sims.includes(v) ? v : null; } catch { return null; } })();
  const cartes = l => (
    <div data-chapitres className="en-grille">
      {l.map(x => <CarteChapitre key={x.id} c={x} ouvert={false} enCours={ctx.idsEnCours.includes(x.id)} av={avancementChapitre(exosPageChapitre(exos, x), ctx.etoilesDe)} onClick={() => aller(x.id)} />)}
    </div>);
  return (
    <div className="en" style={{ ...cardStyle, maxWidth: 1000, margin: '0 auto' }} data-page-chapitre={c?.id || 'index'}>
      <CssEntrainement />
      <div style={{ fontSize: 13, color: KIT.txt2 }}>
        <button onClick={() => naviguer(38)} style={{ background: 'none', border: 'none', padding: 0, color: ROSE, textDecoration: 'underline', cursor: 'pointer', fontSize: 13 }}>Je m’entraîne</button>
        {c && <> › {niveau?.label}</>}
      </div>
      {c ? (
        <>
          {c && NB_DIRECT[c.id] && session?.profil?.role === 'prof' && (
            <div data-questions-direct style={{ margin: '10px 0', padding: '10px 14px', border: `1px solid ${KIT.bord}`, borderRadius: 14, background: '#f8fafc', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ flex: '1 1 260px', fontSize: 14, color: KIT.txt }}><b>Questions en direct</b> : {NB_DIRECT[c.id]} questions courtes prêtes pour ce chapitre, à poser à la classe et à projeter.</span>
              <button type="button" onClick={() => { try { window.sessionStorage.setItem('direct-preset', c.id); } catch { /* sans mémorisation : l'onglet s'ouvre sans la banque dépliée */ } naviguer(40); }} style={{ padding: '8px 16px', borderRadius: 999, border: 'none', background: '#0b4f94', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>Ouvrir les questions en direct</button>
            </div>)}
          <DetailChapitre key={`${c.id}:${depuis || ''}`} c={c} exos={exos} ctx={ctx} naviguer={naviguer} sansTitre depuis={depuis} />
        </>
      ) : (
        <>
          <h2 style={{ margin: '4px 0 0', color: ROSE, fontFamily: TITRE_B, fontSize: 28, lineHeight: 1.2 }}>Choisir un chapitre</h2>
          <p style={{ color: KIT.txt2, fontSize: 14 }}>Chaque chapitre rassemble ses simulations et ses exercices d’entraînement.</p>
          {NIVEAUX_CHAPITRES.map(n => <div key={n.key}><div style={{ fontSize: 14, fontWeight: 800, color: KIT.txt, margin: '12px 0 0' }}>{n.label}</div>{cartes(chapitresDuNiveau(n.key))}</div>)}
        </>)}
    </div>);
}

export function SimulationEntrainement({ naviguer }) {
  const [niveauChoisi, setNiveauChoisi] = useEtatPersistant('entrainement-niveau-v1', null);
  const [ens, setEns] = useEtatPersistant('entrainement-ens-v1', '');                       // enseignement (TSTL : PCM ou une partie de SPCL) ; vide = tous
  const ctx = useProgressionEleve();
  const { sess, eleve, setProg, etoilesDe, nbFaits, chapsEnCours, idsEnCours } = ctx;
  const exos = useMemo(() => tousLesExercices(), []);
  const effacer = () => {
    if (!window.confirm('Effacer la progression mémorisée sur cet appareil ?')) return;
    try { window.localStorage.removeItem('progression-ateliers-v1'); } catch { /* indisponible */ }
    setProg({});
  };

  // Niveau : le choix de l'élève, sinon celui du chapitre en cours de sa classe, sinon rien (on lui demande)
  const niveauValide = NIVEAUX_CHAPITRES.some(n => n.key === niveauChoisi) || niveauChoisi === 'tous';
  const niveau = (niveauValide && niveauChoisi) || chapsEnCours[0]?.niveau || null;
  const enseignements = ENSEIGNEMENTS[niveau] || [];
  const ensValide = enseignements.some(e => e.key === ens) ? ens : '';
  const chapsNiveau = niveau === 'tous' ? CHAPITRES : niveau ? chapitresNiveauEns(niveau, ensValide) : [];
  // Même liste (et même nombre d'exercices) que la page du chapitre, où mène chaque carte
  const exosDe = c => exosPageChapitre(exos, c);

  // Exercices du niveau, pour les compteurs des quatre compétences (lien discret en bas de page)
  const exosN = (() => {
    if (!niveau || niveau === 'tous') return exos;
    const ds = domainesDe(chapitresNiveauEns(niveau, ensValide));
    return exos.filter(e => e.domaine === TRANSVERSAL || ds.includes(e.domaine));
  })();
  const nomNiveau = NIVEAUX_CHAPITRES.find(n => n.key === niveau)?.label;

  // Les cartes de chapitres : chacune ouvre LA page du chapitre (la même que depuis le menu Simulations ou l'onglet Exercices d'une simulation)
  const cartes = l => (
    <div data-chapitres className="en-grille">
      {l.map(c => <CarteChapitre key={c.id} c={c} ouvert={false} enCours={idsEnCours.includes(c.id)} av={avancementChapitre(exosDe(c), etoilesDe)}
        onClick={() => { allerChapitre(naviguer, c.id); window.scrollTo({ top: 0 }); }} />)}
    </div>);

  return (
    <div className="en" style={{ ...cardStyle, maxWidth: 1000, margin: '0 auto' }}>
      <CssEntrainement />
      <p className="en-sous" style={{ marginTop: 0 }}>Choisis ton chapitre : des simulations pour comprendre, des exercices pour t’entraîner.</p>

      <div data-compte className="en-compte">
        {eleve ? <><Pic n="users"/><span>Connecté·e : <b>{sess.profil.identifiant}</b>. Ta progression te suit d’un appareil à l’autre.</span></>
          : estProf(sess) ? <><Pic n="users"/><span>Connecté : <b>{sess.profil.nom}</b> (professeur : rien n’est enregistré quand vous faites les exercices).</span></>
            : <span>Sans compte, ta progression reste sur cet appareil. Avec le compte donné par ton professeur, elle te suit partout.</span>}
        <button type="button" className="en-lien" onClick={() => naviguer(39)}>{sess?.profil ? 'Mon compte' : 'Se connecter'}</button>
        {estProf(sess) && <button type="button" className="en-lien plein" onClick={() => naviguer(40)}><Pic n="bars"/>Mes classes</button>}
      </div>

      <details className="en-aide">
        <summary>Comment ça marche ?</summary>
        <p style={{ margin: '0 0 6px' }}>
          Chaque exercice travaille <b>une</b> compétence de la démarche scientifique. L’ordre conseillé suit celle d’un problème :
          <b> s’approprier → analyser → réaliser → valider</b>. Tu peux commencer par n’importe quelle compétence, mais si tu hésites, suis cet ordre.
        </p>
      </details>

      <section data-niveaux>
        <h3 className="en-etape">1 · Je suis en…</h3>
        <select className="en-menu" aria-label="Mon niveau" data-menu-niveau value={niveau || ''} onChange={ev => { if (ev.target.value) { setNiveauChoisi(ev.target.value); setEns(''); } }}>
          {!niveau && <option value="">Choisis ton niveau…</option>}
          {NIVEAUX_CHAPITRES.map(n => <option key={n.key} value={n.key}>{n.label}</option>)}
          <option value="tous">Tous les niveaux</option>
        </select>
        <div role="group" aria-label="Mon niveau" className="en-niveaux avec-menu">
          {NIVEAUX_CHAPITRES.map(n => <button key={n.key} type="button" className="en-niv" data-niveau={n.key} aria-pressed={niveau === n.key} onClick={() => { setNiveauChoisi(n.key); setEns(''); }}>{n.label}</button>)}
          <button type="button" className="en-niv tous" data-niveau="tous" aria-pressed={niveau === 'tous'} onClick={() => { setNiveauChoisi('tous'); setEns(''); }}>Voir tous les niveaux</button>
        </div>
        {enseignements.length > 0 && (
          <div data-enseignements>
            <h4 className="en-etape" style={{ margin: '14px 0 6px' }}>Mon enseignement</h4>
            <select className="en-menu" aria-label="Mon enseignement" data-menu-ens value={ensValide} onChange={ev => { setEns(ev.target.value); }}>
              <option value="">Tous</option>
              {enseignements.map(e => <option key={e.key} value={e.key}>{e.label}</option>)}
            </select>
            <div role="group" aria-label="Mon enseignement" className="en-niveaux avec-menu">
              <button type="button" className="en-niv" data-ens="tous" aria-pressed={!ensValide} onClick={() => { setEns(''); }}>Tous</button>
              {enseignements.map(e => <button key={e.key} type="button" className="en-niv" data-ens={e.key} aria-pressed={ensValide === e.key} onClick={() => { setEns(e.key); }}>{e.label}</button>)}
            </div>
          </div>)}
      </section>

      {!niveau && <div data-choix-niveau className="en-invite"><Pic n="arrow" t={22} />Choisis ton niveau : tu verras les chapitres de ton année et les exercices qui vont avec.</div>}

      {niveau && (
        <>
          <h3 className="en-etape">2 · Je choisis mon chapitre</h3>
          <section data-chapitres-niveau>
            <p className="en-sous" style={{ fontSize: 14 }}>Touche un chapitre : sa page rassemble ses simulations et tous ses exercices, rangés par thème, avec la compétence et le code de chacun.</p>
            {niveau === 'tous'
              ? NIVEAUX_CHAPITRES.map(n => <div key={n.key}><h4 className="en-etape" style={{ margin: '16px 0 0' }}>{n.label}</h4>{cartes(chapitresDuNiveau(n.key))}</div>)
              : enseignements.length > 0 && !ensValide
                ? enseignements.map(e => { const l = chapsNiveau.filter(c => c.rubrique === e.rubrique); return l.length > 0 && (   // une matière par bloc replié : on choisit la matière, puis le chapitre
                  <details key={e.key} data-matiere={e.key} className="en-matiere" open={l.some(c => idsEnCours.includes(c.id)) || undefined}>
                    <summary>{e.label} <small>{l.length} chapitre{l.length > 1 ? 's' : ''}{l.some(c => idsEnCours.includes(c.id)) ? ' · en cours dans ta classe' : ''}</small></summary>
                    {cartes(l)}</details>); })
                : cartes(chapsNiveau)}
          </section>
          {/* Les quatre pages par compétence restent accessibles (liens, codes, devoirs) : un lien discret, replié, au lieu d'un onglet */}
          <details data-par-competence className="en-tous" style={{ marginTop: 16 }}>
            <summary>Travailler une seule compétence sur tout {niveau !== 'tous' ? `le niveau ${nomNiveau}` : 'le site'}</summary>
            <p className="en-sous" style={{ fontSize: 13.5, margin: '0 0 8px' }}>Sur la page d’un chapitre, les boutons S’APP, ANA, REA et VAL font la même chose pour ce seul chapitre.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {COMPETENCES.map(cc => { const mes = exosN.filter(e => e.comp === cc.code), nb = nbFaits(mes); return (
                <button key={cc.code} type="button" data-comp={cc.code} className="en-chip" style={{ borderColor: cc.couleur, color: cc.couleur }} onClick={() => naviguer(cc.ateliers[0].id)}>{cc.code} · {cc.nom} ({nb} / {mes.length})</button>); })}
            </div>
          </details>
        </>)}

      <p className="en-pied">
        {eleve ? 'Connecté·e : tes résultats (réussite, essais, temps) sont enregistrés sur le serveur et visibles de toi et de ton professeur.'
          : 'Ta progression est mémorisée uniquement sur cet appareil et dans ce navigateur : elle n’est envoyée à personne.'}
        {' '}<button type="button" onClick={effacer}>Effacer la progression mémorisée sur cet appareil</button>
      </p>
    </div>
  );
}
