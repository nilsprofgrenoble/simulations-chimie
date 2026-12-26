// Vue — simulation « Courbes d'écoulement et de viscosité : lire un rhéogramme » (BTS MDC, formulation).
// Modèle pur : rheoCourbesModele.js ; test : rheoCourbesModele.test.mjs ; exercices : BanqueRheologieBTS.js.
// Parcours guidé progressif (au plus trois zones d'information à l'écran), exploration allégée, défi « fluide mystère ».
// Données des peintures A et B : mesures réelles de Nils (viscosimètre Lamy RM 100+, système de mesure MS-R3, rampe aller-retour).

import { useEffect, useMemo, useRef, useState } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { Formule, cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, LigneMesure, fmt, lireNombre, proche, accepte, diagnostiquer, VoirCorrection, IndiceDefi, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { copierFigure } from "../copieGraphique";
import { compacterSvg } from "../compteRendu";
import { puces } from "./Travail";
import { lireMesuresRheo, lignesDeFeuille, pointsMes, ajusterMesHB } from "./rheoMesures";
import { lireFichier, analyserCSV, EXTENSIONS } from "./tableurImport";
import { Graphe, Legende, FCisaillement, FViscosimetre, FTroisComportements, FSeuil, FSeuilBas, FBoucle } from "./RheoCourbesGraphes";
import {
  PRODUITS, COULEURS, GAMMAS_PEINTURES, PEINTURES_MESUREES, tauHB, etaHB, typeDe, nomDuType, TYPES, rampe, tauMesure, tauRheometre, GAMMAS_RHEO, SEUIL_B_LU,
  ajusterHB, ecartRelatif, tirerFluideMystere, ordreOptions, gradientsLog,
} from "./rheoCourbesModele";
import { Banc, ComparaisonModeles, FPlaqueDonnees, FSeuilImpose, FExtrapole } from "./SeuilScene";
import { BANC, MODELES, AJUSTEMENTS, ajusterModele } from "./seuilModele";
import { Seg } from "./exploAnim";
import { PariDessine } from "../PariDessine";
import { analyserPariViscosite } from "../pariModele";

const SIM_ID = 217;
declarerDefis(SIM_ID, [["principal", "Le fluide mystère"]]);

const NB = " ";
const GD = <mover><mi>γ</mi><mo>˙</mo></mover>;
const FLUIDES = { ...PRODUITS, mystere: { nom: "Fluide X", tau0: 20, K: 1.5, n: 0.55, type: "plastique-non-ideal", thixo: 0 } };
const GRILLE_LIN = Array.from({ length: 61 }, (_, i) => i * 5); // 0 … 300 s⁻¹
// Borne « ronde » juste au-dessus de x : 1, 2, 2,5 ou 5 × 10ⁿ (15,75 → 20 ; 160 → 200)
const arrondiHaut = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x))); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((v) => v >= x - 1e-9); };
const GRILLE_LOG = gradientsLog(0.001, 1000, 90);
const V = (s) => avecIndices(s);

// ---------- pari dessiné : viscosité (Pa·s) du shampooing selon le gradient ; il se place avant l'étape « pseudoplastique » ----------
const ETAPE_PARI = 3;
const etaPari = (g) => etaHB(Math.max(g, 1), PRODUITS.shampooing);
const TXT_PARI = {
  allure: ["L’allure", { juste: "La viscosité chute vite au début, puis de moins en moins.", droite: "la viscosité ne diminue pas régulièrement : elle chute vite au début, puis de moins en moins.", inverse: "la chute est la plus forte au début, puis elle ralentit.", monte: "quand on le cisaille plus fort, le shampooing devient moins visqueux : la courbe descend." }],
  fin: ["La fin", { juste: "Même très cisaillé, le shampooing reste un peu visqueux.", zero: "la viscosité ne tombe pas à zéro : le shampooing reste un peu visqueux." }],
};
const retoursPari = t => analyserPariViscosite(t, { xMax: 300, yMax: 3 }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT_PARI[c.cle][0], txt: TXT_PARI[c.cle][1][c.code] }));
const sig3 = (x) => String(+x.toPrecision(3)).replace(".", ",");

// ---------------------------------------------------------------------------
// Courbes d'un fluide du modèle (contrainte en Pa, viscosité en mPa·s)
// ---------------------------------------------------------------------------
function courbesModele(p, log, bas = false) {
  const grille = (log ? GRILLE_LOG : GRILLE_LIN).filter((g) => log && !bas ? g >= 0.1 : true);
  const tau = grille.map((g) => [g, tauHB(g, p)]);
  const eta = grille.filter((g) => g >= (log ? 0.1 : 1)).map((g) => [g, etaHB(g, p) * 1000]);
  return { tau, eta };
}

function CurseurGradient({ i, setI }) {
  const g = GAMMAS_PEINTURES[i];
  return (
    <div style={{ marginTop: 8 }}>
      <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>
        Gradient de vitesse γ̇ = <span style={{ color: KIT.txt }}>{g}{NB}s⁻¹</span>
        <input type="range" min={0} max={GAMMAS_PEINTURES.length - 1} step={1} value={i} onChange={(e) => setI(parseInt(e.target.value, 10))}
          aria-label="Gradient de vitesse" style={{ width: "100%", accentColor: "#0284c7", display: "block", minHeight: 30 }} />
      </label>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panneau « fluide du modèle » : une courbe d'écoulement, puis la courbe de viscosité quand l'étape s'en sert.
// ---------------------------------------------------------------------------
function PanneauFluide({ ids, sel, setSel, gi, setGi, viscosite, anonyme = false, mesureEta = true }) {
  const id = ids.includes(sel) ? sel : ids[0];
  const p = FLUIDES[id];
  const c = useMemo(() => courbesModele(p, false), [p]);
  const g = GAMMAS_PEINTURES[gi];
  const col = COULEURS[id] || COULEURS.mystere;
  return (
    <div>
      {ids.length > 1 && (
        <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: KIT.txt2, marginBottom: 6 }}>
          Produit étudié
          <select value={id} onChange={(e) => setSel(e.target.value)} aria-label="Produit étudié"
            style={{ display: "block", width: "100%", minHeight: 42, fontSize: 16, padding: "6px 8px", borderRadius: 10, border: `1px solid ${KIT.bord}`, marginTop: 2 }}>
            {ids.map((k) => <option key={k} value={k}>{FLUIDES[k].nom}</option>)}
          </select>
        </label>
      )}
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2, color: KIT.txt }}>{anonyme ? "Courbe d’écoulement du fluide X" : `Courbe d’écoulement : ${p.nom}`}</div>
      <Graphe aria={`Courbe d'écoulement, contrainte en fonction du gradient, ${p.nom}`} series={[{ pts: c.tau, c: col }]}
        x0={0} x1={300} xTitre="γ̇ (s⁻¹)" yTitre="τ (Pa)" reperes={[{ x: g, y: tauHB(g, p), c: col }]} />
      {viscosite && (
        <>
          <div style={{ fontWeight: 700, fontSize: 14, margin: "10px 0 2px", color: KIT.txt }}>Courbe de viscosité</div>
          <Graphe aria={`Courbe de viscosité, viscosité en fonction du gradient, ${p.nom}`} series={[{ pts: c.eta, c: col }]}
            x0={0} x1={300} xTitre="γ̇ (s⁻¹)" yTitre="η (mPa·s)" reperes={[{ x: g, y: etaHB(g, p) * 1000, c: col }]} />
        </>
      )}
      <CurseurGradient i={gi} setI={setGi} />
      <LigneMesure nom="γ̇" valeur={`${g}${NB}s⁻¹`} />
      <LigneMesure nom="τ" valeur={`${fmt(tauHB(g, p), 1)}${NB}Pa`} couleur={col} />
      {mesureEta && <LigneMesure nom="η" valeur={`${fmt(etaHB(g, p) * 1000, 0)}${NB}mPa·s`} couleur={col} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panneau « peintures mesurées » : données réelles, échelle logarithmique, boucle aller-retour.
// ---------------------------------------------------------------------------
function donneesPeintures(avecRetour) {
  const tau = {}, eta = {};
  ["A", "B"].forEach((k) => {
    ["aller", "retour"].forEach((sens) => {
      tau[k + sens] = GAMMAS_PEINTURES.map((g, i) => [g, (PEINTURES_MESUREES[k][sens][i] / 1000) * g]);
      eta[k + sens] = GAMMAS_PEINTURES.map((g, i) => [g, PEINTURES_MESUREES[k][sens][i]]);
    });
  });
  return { tau, eta, avecRetour };
}
function SeriesPeintures(d, avecRetour) {
  const s = [];
  ["A", "B"].forEach((k) => {
    s.push({ pts: d[k + "aller"], c: COULEURS[k], marq: true });
    if (avecRetour) s.push({ pts: d[k + "retour"], c: COULEURS[k], marq: true, tirets: true });
  });
  return s;
}


// ---------------------------------------------------------------------------
// Panneau « rhéomètre » : mesures réelles du viscosimètre (γ̇ ≥ 1 s⁻¹) + points SIMULÉS aux très bas gradients.
// ---------------------------------------------------------------------------
const TAU_RHEO = { A: tauRheometre("A"), B: tauRheometre("B") };
const nombreFr = (x, d = 1) => x.toFixed(d).replace(".", ",");
function PanneauRheometre({ avecA }) {
  const cles = avecA ? ["A", "B"] : ["B"];
  const sTau = [], sEta = [];
  cles.forEach((k) => {
    const reel = GAMMAS_PEINTURES.map((g, i) => [g, (PEINTURES_MESUREES[k].aller[i] / 1000) * g]);
    const sim = GAMMAS_RHEO.map((g, i) => [g, TAU_RHEO[k][i]]);
    sTau.push({ pts: reel, c: COULEURS[k], marq: true }, { pts: sim, c: COULEURS[k], marq: true, tirets: true });
    sEta.push({ pts: reel.map(([g, t]) => [g, t / g]), c: COULEURS[k], marq: true }, { pts: sim.map(([g, t]) => [g, t / g]), c: COULEURS[k], marq: true, tirets: true });
  });
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2, color: KIT.txt }}>Courbe d’écoulement aux très bas gradients (échelle logarithmique en γ̇)</div>
      <Graphe aria="Courbe d'écoulement des peintures aux très bas gradients : contrainte en fonction du gradient, échelle logarithmique en gradient" series={sTau}
        xLog x0={0.001} x1={10} y0={0} y1={60} xTitre="γ̇ (s⁻¹)" yTitre="τ (Pa)" />
      <div style={{ fontWeight: 700, fontSize: 14, margin: "10px 0 2px", color: KIT.txt }}>Courbe de viscosité (échelles logarithmiques)</div>
      <Graphe aria="Courbe de viscosité des peintures aux très bas gradients : viscosité en fonction du gradient, échelles logarithmiques" series={sEta}
        xLog yLog x0={0.001} x1={1000} y0={0.1} y1={100000} xTitre="γ̇ (s⁻¹)" yTitre="η (Pa·s)" />
      <Legende items={[
        ...cles.map((k) => ({ c: COULEURS[k], nom: `Peinture ${k} : viscosimètre (mesures réelles)` })),
        ...cles.map((k) => ({ c: COULEURS[k], nom: `Peinture ${k} : rhéomètre (points simulés)`, tirets: true })),
      ]} />
    </div>
  );
}

function PanneauPeintures({ retour, logX, setLogX, logY, setLogY, avecLog }) {
  const dt = useMemo(() => donneesPeintures(retour).tau, [retour]);
  const de = useMemo(() => donneesPeintures(retour).eta, [retour]);
  const xr = logX ? { x0: 1, x1: 1000 } : { x0: 0, x1: 300 };
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2, color: KIT.txt }}>Courbes d’écoulement des peintures A et B</div>
      <Graphe aria="Courbes d'écoulement mesurées des peintures A et B : contrainte en fonction du gradient" series={SeriesPeintures(dt, retour)}
        xLog={logX} {...xr} xTitre="γ̇ (s⁻¹)" yTitre="τ (Pa)" />
      <div style={{ fontWeight: 700, fontSize: 14, margin: "10px 0 2px", color: KIT.txt }}>Courbes de viscosité des peintures A et B</div>
      <Graphe aria="Courbes de viscosité mesurées des peintures A et B : viscosité en fonction du gradient" series={SeriesPeintures(de, retour)}
        xLog={logX} yLog={logY} {...xr} xTitre="γ̇ (s⁻¹)" yTitre="η (mPa·s)" />
      <Legende items={[
        { c: COULEURS.A, nom: "Peinture A (aller)" }, { c: COULEURS.B, nom: "Peinture B (aller)" },
        ...(retour ? [{ c: COULEURS.A, nom: "A (retour)", tirets: true }, { c: COULEURS.B, nom: "B (retour)", tirets: true }] : []),
      ]} />
      {avecLog && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
          <button type="button" style={stylePetitBouton(logX, "#334155")} aria-pressed={logX} onClick={() => setLogX(!logX)}>γ̇ en échelle logarithmique</button>
          <button type="button" style={stylePetitBouton(logY, "#334155")} aria-pressed={logY} onClick={() => setLogY(!logY)}>η en échelle logarithmique</button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hypothèses de travail (visibles en exploration, en défi et à la fin du parcours)
// ---------------------------------------------------------------------------
function Hypotheses() {
  return (
    <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>
      {puces(
        <>Le modèle des courbes est celui de <strong>Herschel-Bulkley</strong> : τ = τ₀ + K·γ̇<sup>n</sup>. Il décrit les produits <em>stationnaires</em> (on attend que la mesure se stabilise à chaque palier). Les valeurs des produits (glycérol, shampooing, boue…) sont des ordres de grandeur illustratifs, pas des données de fabricant.</>,
        <>Écoulement <strong>laminaire et homogène</strong>, sans glissement sur les parois, <strong>température constante</strong> : la viscosité d’un produit réel dépend aussi de la température.</>,
        <>Le <strong>seuil d’écoulement est apparent</strong> : un produit réel garde une viscosité très grande, mais finie, sous le seuil. Sa valeur dépend de la technique de mesure et des gradients atteints ; avec le viscosimètre seul (pas sous 1 s⁻¹), elle ne peut être qu’<strong>extrapolée</strong> vers γ̇ → 0 ; aux très bas gradients, on la lit sur un <strong>palier</strong> de contrainte.</>,
        <>La <strong>thixotropie</strong> est décrite par un seul paramètre de structure (destruction proportionnelle à γ̇, reconstruction lente au repos) : une représentation simple, qui reproduit la boucle aller-retour sans prétendre décrire tous les produits.</>,
        <>Les mesures des peintures A et B sont <strong>réelles</strong> (viscosimètre Lamy RM 100+, système de mesure MS-R3, température ambiante ≈ 22,5 °C), à raison d’une mesure par palier de 2 s : aucune incertitude n’est annoncée, les écarts de quelques pour cent ne sont pas interprétés.</>,
        <>Les points de <strong>rhéomètre</strong> (γ̇ de 0,001 à 0,5 s⁻¹) sont <strong>simulés</strong> : inventés à partir d’un modèle cohérent avec les mesures réelles, avec un petit bruit. Ils illustrent ce que donnerait un rhéomètre ; ce ne sont pas des mesures.</>,
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Largeur disponible : deux colonnes dès 760 px.
function useLargeur() {
  const ref = useRef(null);
  const [etroit, setEtroit] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => setEtroit(el.clientWidth < 760)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, etroit];
}

// Tableau des seuils donnés par quatre modèles sur la branche choisie (mêmes points).
function SeuilsParModele({ g, t, vu, onVoir }) {
  const res = useMemo(() => MODELES.map((m) => ({ m, a: g.length >= 4 ? ajusterModele(m.id, g, t) : null })), [g, t]);
  return (
    <div>
      <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14, fontVariantNumeric: "tabular-nums" }}>
        <thead><tr>{["Modèle", "Seuil (Pa)", "Écart (Pa)"].map((h) => <th key={h} style={{ textAlign: "left", padding: "4px 6px", borderBottom: `1px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
        <tbody>{res.map(({ m, a }) => (
          <tr key={m.id} style={{ background: vu === m.id ? "#f1f5f9" : "transparent" }}>
            <td style={{ padding: "4px 6px" }}><button type="button" disabled={!a} onClick={() => onVoir(m.id)} aria-pressed={vu === m.id} style={{ ...stylePetitBouton(false, m.c), color: m.c, borderColor: vu === m.id ? m.c : KIT.bord, borderWidth: 2, minHeight: 36, textAlign: "left" }}>{m.nom}</button></td>
            <td style={{ padding: "4px 6px", fontWeight: 700 }}>{!a ? "échec" : a.seuil < 0.5 ? "aucun" : fmt(a.seuil, a.seuil < 10 ? 1 : 0)}</td>
            <td style={{ padding: "4px 6px" }}>{a ? fmt(a.ecart, a.ecart < 10 ? 1 : 0) : ""}</td>
          </tr>))}</tbody>
      </table>
      <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>Touche un modèle pour le tracer. « Écart » : distance moyenne entre la courbe et les points. Le seuil est extrapolé jusqu’à γ̇ = 0 : il change avec le modèle. « Aucun » : ce modèle arrive à zéro (ou en dessous) en γ̇ = 0.</div>
    </div>
  );
}

// Exploration libre : un produit du modèle ou une peinture mesurée, avec ses réglages repliés.
// ---------------------------------------------------------------------------
const PRODUITS_EXPLO = { ...PRODUITS, creme: { nom: "Crème thixotrope (données simulées)", tau0: 8, K: 4, n: 0.5, thixo: 0.45 } };
const NOMS_PRODUITS = { ...Object.fromEntries(Object.entries(PRODUITS_EXPLO).map(([k, v]) => [k, v.nom.includes("simulées") ? v.nom : v.nom + " (données simulées)"])), A: "Peinture A (mesures réelles)", B: "Peinture B (mesures réelles)", mes: "Mes mesures (fichier du viscosimètre)" };
const BRUIT_V = [0.008, -0.01, 0.006, -0.007, 0.01, -0.009, 0.005, -0.006, 0.007, -0.005];
const BRUIT_R = [0.012, -0.015, 0.009, -0.011, 0.014, -0.008, 0.01, -0.012, 0.006];
const MODELE_DEPART = { tau0: 0, K: 0.1, n: 1, thixo: 0 };

// Points de mesure du produit choisi : mesures réelles (peintures) ou mesures simulées d'un produit modèle, avec un léger bruit.
function mesuresExplo(prod, rheo, mes, traitMes) {
  if (prod === "mes") return pointsMes(mes, traitMes);
  const peinture = prod === "A" || prod === "B";
  let g = GAMMAS_PEINTURES, aller, retour;
  if (peinture) {
    aller = tauMesure(prod, "aller"); retour = tauMesure(prod, "retour");
    if (rheo) { g = [...GAMMAS_RHEO, ...g]; aller = [...TAU_RHEO[prod], ...aller]; retour = [...GAMMAS_RHEO.map(() => null), ...retour]; }
  } else {
    const q = PRODUITS_EXPLO[prod];
    const r = rampe(q);
    aller = r.aller.map((t, i) => t * (1 + BRUIT_V[i]));
    retour = r.retour.map((t, i) => t * (1 + BRUIT_V[(i + 4) % 10]));
    if (rheo) { g = [...GAMMAS_RHEO, ...g]; aller = [...GAMMAS_RHEO.map((x, i) => tauHB(x, q) * (1 + BRUIT_R[i])), ...aller]; retour = [...GAMMAS_RHEO.map(() => null), ...retour]; }
  }
  return { g, aller, retour };
}

function Exploration() {
  const [prod, setProd] = useState("mes");
  const [pMod, setPMod] = useState({ ...MODELE_DEPART });
  const pts = true;
  const [mod, setMod] = useState(false);
  const [vue, setVue] = useState("tau");
  const [boucle, setBoucle] = useState(true);
  const [rheo, setRheo] = useState(false);
  const [logX, setLogX] = useState(false);
  const [logY, setLogY] = useState(false);
  const [gi, setGi] = useState(4);
  const [ouvEssayer, setOuvEssayer] = useState(false);
  const [ouvRetenir, setOuvRetenir] = useState(false);
  const [mes, setMes] = useEtatPersistant("rheo-mes-mesures", null);
  const [traitMes, setTraitMes] = useEtatPersistant("rheo-mes-traitement", "palier");   // « palier » : un point par palier ; « toutes » : chaque mesure
  const [ouvTableMes, setOuvTableMes] = useState(false);
  const [ajMes, setAjMes] = useState(null);   // dernier ajustement sur mes mesures (avec incertitudes), tant que les réglages n'ont pas bougé
  const [branche, setBranche] = useState("aller");
  const [exportMsg, setExportMsg] = useState(""), [secours, setSecours] = useState("");
  const [modeleVu, setModeleVu] = useState("hb");
  const [ouvExport, setOuvExport] = useState(false);
  const [refEx, etroitEx] = useLargeur();
  const refGraphe = useRef(null), minuteur = useRef(null);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  const [msgMes, setMsgMes] = useState(""), [colle, setColle] = useState(""), [ouvColle, setOuvColle] = useState(false);
  const estMes = prod === "mes";
  const peinture = prod === "A" || prod === "B" || estMes;
  const aRetour = estMes ? !!(mes && mes.nRetour > 0) : peinture || PRODUITS_EXPLO[prod].thixo > 0;
  const changer = (k) => { setProd(k); setPMod({ ...MODELE_DEPART }); setGi(0); setBoucle(k === "mes"); setBranche("aller"); if (k === "mes") setRheo(false); };
  const charger = (r, nom) => {
    if (r.erreur) { setMsgMes(r.erreur); return; }
    setMes({ ...r, nom }); setGi(0); setPMod({ ...MODELE_DEPART }); setBranche("aller"); setBoucle(r.nRetour > 0);
    setMsgMes(`${nom} : ${r.nAller} points à l’aller${r.nRetour ? `, ${r.nRetour} au retour` : ""}${r.nMesures > r.nAller + r.nRetour ? ` sur ${r.nMesures} mesures lues` : ""}${r.ignores ? ` (${r.ignores} ligne${r.ignores > 1 ? "s" : ""} ignorée${r.ignores > 1 ? "s" : ""})` : ""}.`);
  };
  const ouvrirFichier = async (ev) => {
    const fi = ev.target.files && ev.target.files[0]; ev.target.value = ""; if (!fi) return;
    try { const lu = await lireFichier(fi); const f = lu.feuilles.find((x) => Object.keys(x.c || {}).length) || lu.feuilles[0]; charger(lireMesuresRheo(lignesDeFeuille(f)), fi.name); }
    catch (e) { setMsgMes(e.message || "Ce fichier n’a pas pu être lu."); }
  };

  const toutesMes = estMes && traitMes === "toutes" && !!(mes && mes.brutes);
  const m = useMemo(() => mesuresExplo(prod, rheo, mes, traitMes), [prod, rheo, mes, traitMes]);
  const vide = m.g.length === 0;
  const i = Math.min(gi, m.g.length - 1);
  const logXe = logX || rheo;
  const logYe = logY || (rheo && vue === "eta");
  const col = COULEURS[prod] || COULEURS.mystere;
  const f = (t, x) => (vue === "tau" ? t : (t / x) * 1000);
  const serie = (tab, extra) => ({ pts: m.g.map((x, k) => [x, tab[k]]).filter((q) => q[1] != null).map(([x, t]) => [x, f(t, x)]), pointsSeuls: true, marq: true, ...extra });
  const series = [];
  if (pts) {
    series.push(serie(m.aller, { c: col }));
    if (boucle && aRetour) series.push(serie(m.retour, { c: "#ea580c", tirets: true }));
  }
  // Un point par palier : les mesures écartées restent visibles, en gris, pour qu'on voie ce que la simulation n'utilise pas
  const ecartees = estMes && !toutesMes && mes && mes.brutes ? mes.brutes.filter((b) => !b.retenue && (b.sens === "aller" || (boucle && aRetour))) : [];
  if (pts && ecartees.length) series.unshift({ pts: ecartees.map((b) => [b.g, f(b.t, b.g)]), pointsSeuls: true, marq: true, creux: true, r: 3.5, c: "#94a3b8" });
  // L'échelle verticale suit les POINTS mesurés : un modèle mal réglé sort du cadre au lieu d'écraser les points.
  const vals = [];
  m.g.forEach((x, k) => [m.aller[k], m.retour[k]].forEach((t) => { if (t != null && t > 0) vals.push(f(t, x)); }));
  const vmax = vals.length ? Math.max(...vals) : 100, vmin = vals.length ? Math.min(...vals) : 1;
  const yr = vue === "eta" && logYe ? { y0: Math.pow(10, Math.floor(Math.log10(vmin))), y1: Math.pow(10, Math.ceil(Math.log10(vmax))) } : { y0: 0, y1: vmax * 1.1 };
  const gmax = vide ? 300 : Math.max(...m.g);
  // Mes mesures : l'axe s'arrête juste au-dessus du gradient maximal (un viscosimètre peut ne pas dépasser 15 s⁻¹)
  const x1Lin = estMes && !vide ? arrondiHaut(gmax * 1.05) : gmax > 300 ? Math.ceil(gmax / 100) * 100 : 300;
  const xr = logXe ? { x0: rheo ? 0.001 : 0.1, x1: 1000 } : { x0: 0, x1: x1Lin };
  const grille = logXe ? gradientsLog(rheo ? 0.001 : 0.1, 1000, 90) : x1Lin === 300 ? GRILLE_LIN : Array.from({ length: 121 }, (_, k) => (k * x1Lin) / 120);
  if (mod) series.push({ pts: grille.filter((x) => x > 0).map((x) => [x, f(tauHB(x, pMod), x)]), c: COULEURS.modele, tirets: true, ep: 2.6 });
  const tauBr = branche === "retour" && aRetour ? m.retour : m.aller;
  const [gBr, tBr] = useMemo(() => [m.g.filter((x, k) => tauBr[k] != null && tauBr[k] > 0), tauBr.filter((t) => t != null && t > 0)], [m, tauBr]);
  const vu2 = useMemo(() => (!mod && modeleVu && gBr.length >= 4 ? ajusterModele(modeleVu, gBr, tBr) : null), [mod, modeleVu, gBr, tBr]);
  if (vu2) series.push({ pts: grille.filter((x) => x > 0).map((x) => [x, f(vu2.f(x), x)]), c: MODELES.find((q) => q.id === modeleVu).c, ep: 2.6 });
  const ecart = mod && gBr.length ? ecartRelatif(gBr, tBr, pMod) : null;
  const ajuster = () => {
    const tmin = Math.min(...tBr), opts = tmin > 40 ? { t0max: 0.98 * tmin, pas: Math.max(0.01, 0.98 * tmin / 160) } : {};
    const a = estMes ? ajusterMesHB(gBr, tBr) : ajusterHB(gBr, tBr, opts);   // mes mesures : même calcul que le tableur
    if (!a) return;
    const p = { tau0: Number(a.tau0.toPrecision(3)), K: Number(a.K.toPrecision(3)), n: +a.n.toFixed(2), thixo: 0 };
    setPMod(p);
    setAjMes(estMes && (a.u || a.rejete) ? { ...a, p, cle: `${mes && mes.nom}|${traitMes}|${branche}` } : null);
  };
  const xi = vide ? 1 : m.g[i], ti = vide ? 0 : (m.aller[i] ?? m.retour[i]);
  const brI = toutesMes && !vide ? mes.brutes[i] : null;
  const repere = vide ? [] : [{ x: xi, y: f(ti, xi), c: col }];
  const maj = (cle) => (v) => setPMod((q) => ({ ...q, [cle]: v }));
  const curseur = (nom, v, fn, min, max, pas, aide) => (
    <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: KIT.txt2, fontWeight: 700 }}>
      {nom} <span style={{ color: KIT.txt }}>{fmt(v, pas < 0.1 ? 2 : 1)}</span>
      <input type="range" min={min} max={max} step={pas} value={v} onChange={(e) => fn(parseFloat(e.target.value))} aria-label={nom}
        style={{ width: "100%", display: "block", minHeight: 30, accentColor: "#0284c7" }} />
      <span style={{ fontWeight: 400, fontSize: 13 }}>{aide}</span>
    </label>
  );
  // K varie sur plusieurs ordres de grandeur (0,001 à 50 Pa·sⁿ ; jusqu'à 1 000 pour mes mesures : dentifrice, pâtes…) : curseur à graduation logarithmique + saisie directe
  const KMIN = 0.001, KMAX = estMes ? 1000 : 50, posK = (K) => Math.log10(Math.min(KMAX, Math.max(KMIN, K)) / KMIN) / Math.log10(KMAX / KMIN);
  const curseurK = (K, fn) => (
    <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: KIT.txt2, fontWeight: 700 }}>
      Consistance K (Pa·sⁿ) <span style={{ color: KIT.txt }}>{sig3(K)}</span>
      <input type="range" min={0} max={1} step={0.002} value={posK(K)} aria-label="Consistance K, échelle logarithmique" aria-valuetext={`${sig3(K)} Pa·s puissance n`}
        onChange={(e) => fn(Number((KMIN * Math.pow(KMAX / KMIN, parseFloat(e.target.value))).toPrecision(3)))} style={{ width: "100%", display: "block", minHeight: 30, accentColor: "#0284c7" }} />
      <span style={{ display: "flex", justifyContent: "space-between", fontWeight: 400, fontSize: 12.5 }}>{(estMes ? ["0,001", "0,01", "0,1", "1", "10", "100", "1 000"] : ["0,001", "0,01", "0,1", "1", "10", "50"]).map((t) => <span key={t}>{t}</span>)}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 400, fontSize: 13, marginTop: 4 }}>Valeur précise :
        <input inputMode="decimal" key={K} defaultValue={sig3(K)} aria-label="Consistance K, valeur précise" onBlur={(e) => { const v = lireNombre(e.target.value); if (v > 0) fn(Math.min(KMAX, Math.max(KMIN, v))); }}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} style={{ width: 90, minHeight: 34, fontSize: 15, padding: "2px 6px", borderRadius: 8, border: `1px solid ${KIT.bord}` }} /></span>
      <span style={{ fontWeight: 400, fontSize: 13 }}>Plus K est grand, plus le produit est épais. Le curseur est gradué en puissances de 10 : les petites valeurs se règlent aussi finement que les grandes.</span>
    </label>
  );
  const legende = [
    ...(pts ? [{ c: col, nom: peinture ? "Points mesurés (aller)" : "Points mesurés (simulés)" }] : []),
    ...(pts && boucle && aRetour ? [{ c: "#ea580c", nom: "Points au retour", tirets: true }] : []),
    ...(pts && ecartees.length ? [{ c: "#94a3b8", nom: "Mesures non utilisées (un point par palier)", tirets: true }] : []),
    ...(mod ? [{ c: COULEURS.modele, nom: "Courbe du modèle", tirets: true }] : []),
    ...(vu2 ? [{ c: MODELES.find((q) => q.id === modeleVu).c, nom: MODELES.find((q) => q.id === modeleVu).nom }] : []),
  ];
  const eqT0 = fmt(pMod.tau0, 1), eqK = sig3(pMod.K), eqN = fmt(pMod.n, 2);
  const eqTexte = `τ = ${eqT0} + ${eqK}·γ̇^${eqN}`;
  const eqHtml = <span style={{ whiteSpace: "nowrap" }}>τ = {eqT0} + {eqK}·γ̇<sup style={{ marginLeft: 5 }}>{eqN}</sup></span>;
  const nomProduit = estMes ? (mes && mes.nom ? `Mes mesures (${mes.nom})` : "Mes mesures") : NOMS_PRODUITS[prod];
  const nombre = (v, cs = 4) => (v == null || !Number.isFinite(v) ? "" : String(+v.toPrecision(cs)).replace(".", ","));
  const tableauTSV = () => {
    const avecR = aRetour, avecM = mod;
    const tete = ["γ̇ (s⁻¹)", avecR ? "τ aller (Pa)" : "τ (Pa)", ...(avecR ? ["τ retour (Pa)"] : []), avecR ? "η aller (mPa·s)" : "η (mPa·s)", ...(avecR ? ["η retour (mPa·s)"] : []), ...(avecM ? ["τ modèle (Pa)"] : [])];
    const lignes = m.g.map((x, k) => [nombre(x), nombre(m.aller[k]), ...(avecR ? [nombre(m.retour[k])] : []), nombre(m.aller[k] != null ? m.aller[k] / x * 1000 : null), ...(avecR ? [nombre(m.retour[k] != null ? m.retour[k] / x * 1000 : null)] : []), ...(avecM ? [nombre(tauHB(x, pMod), 3)] : [])].join("\t"));
    return [tete.join("\t"), ...lignes].join("\n");
  };
  const montrerExport = (texte) => { setExportMsg(texte); clearTimeout(minuteur.current); minuteur.current = setTimeout(() => setExportMsg(""), 8000); };
  const copierTexte = async (texte, ok) => {
    try { await navigator.clipboard.writeText(texte); montrerExport(ok); setSecours(""); }
    catch { setSecours(texte); montrerExport("Copie automatique impossible dans ce navigateur : sélectionne le texte ci-dessous puis Ctrl+C."); }
  };
  const copierGraphe = async () => {
    const svg = refGraphe.current && refGraphe.current.querySelector("svg");
    if (!svg) return;
    const ns = "http://www.w3.org/2000/svg", cl = svg.cloneNode(true);
    cl.querySelectorAll("[data-repere]").forEach((n) => n.remove());
    const [, , w, h] = (cl.getAttribute("viewBox") || "0 0 480 290").split(/\s+/).map(Number);
    const lignesPied = legende.length + (mod ? 1 : 0) + 1;
    const h2 = h + 10 + lignesPied * 22;
    cl.setAttribute("viewBox", `0 0 ${w} ${h2}`); cl.setAttribute("width", String(w)); cl.setAttribute("height", String(h2)); cl.removeAttribute("style"); cl.setAttribute("font-family", "Arial, Helvetica, sans-serif");
    const fond = document.createElementNS(ns, "rect"); fond.setAttribute("x", "0"); fond.setAttribute("y", "0"); fond.setAttribute("width", String(w)); fond.setAttribute("height", String(h2)); fond.setAttribute("fill", "#fff");
    cl.insertBefore(fond, cl.firstChild);
    let y = h + 22;
    const texte = (t, x, gras, coul = "#0f172a") => { const e = document.createElementNS(ns, "text"); e.setAttribute("x", String(x)); e.setAttribute("y", String(y)); e.setAttribute("font-size", "15"); e.setAttribute("font-family", "sans-serif"); e.setAttribute("fill", coul); if (gras) e.setAttribute("font-weight", "700"); e.textContent = t; cl.appendChild(e); return e; };
    texte(nomProduit, 16, true);
    for (const it of legende) {
      y += 22;
      const l = document.createElementNS(ns, "line"); l.setAttribute("x1", "18"); l.setAttribute("x2", "48"); l.setAttribute("y1", String(y - 5)); l.setAttribute("y2", String(y - 5)); l.setAttribute("stroke", it.c); l.setAttribute("stroke-width", "3"); if (it.tirets) l.setAttribute("stroke-dasharray", "6 4"); cl.appendChild(l);
      texte(it.nom, 56, false);
    }
    if (mod) {
      y += 22;
      const e = texte(`Modèle : τ = ${eqT0} + ${eqK}·γ̇`, 16, true, "#15803d");
      const sup = document.createElementNS(ns, "tspan"); sup.setAttribute("dy", "-7"); sup.setAttribute("dx", "6"); sup.setAttribute("font-size", "11"); sup.textContent = eqN; e.appendChild(sup);
      const fin = document.createElementNS(ns, "tspan"); fin.setAttribute("dy", "7"); fin.setAttribute("font-weight", "400"); fin.textContent = "  (τ en Pa, γ̇ en s⁻¹)"; e.appendChild(fin);
    }
    const nom = `${vue === "tau" ? "Courbe d’écoulement" : "Courbe de viscosité"} – ${nomProduit}`;
    const ok = await copierFigure({ k: "img", svg: compacterSvg(new XMLSerializer().serializeToString(cl)) }, nom);
    montrerExport(ok ? "Graphique copié (avec sa légende et l’équation du modèle). Colle-le (Ctrl+V) dans ton compte rendu, Word, LibreOffice ou Google Docs." : "Copie impossible dans ce navigateur : fais une capture d’écran du graphique.");
  };
  const etat = (actif) => ({ ...stylePetitBouton(actif, "#0f766e"), minHeight: 38 });
  const carte = { background: "#fff", border: `1px solid ${KIT.bord}`, borderRadius: 16, padding: "12px 14px", boxShadow: "0 1px 3px rgba(15,23,42,.06)" };
  const titreCarte = { fontWeight: 800, fontSize: 15.5, color: KIT.txt, marginBottom: 8 };
  const puce = (actif, fn, texte) => (
    <button type="button" aria-pressed={actif} onClick={fn} style={{ ...stylePetitBouton(false, "#0f766e"), minHeight: 36, borderRadius: 999, borderColor: actif ? "#0f766e" : KIT.bord, background: actif ? "#ccfbf1" : "#fff", color: actif ? "#115e59" : KIT.txt2 }}>{actif ? "✓ " : ""}{texte}</button>
  );
  const sansFichier = estMes && !mes;
  const boutonFichier = (texte, plein) => (
    <label style={{ ...styleBouton(plein, "#0f766e"), display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", minHeight: plein ? 46 : 36, boxSizing: "border-box" }}><Pic n="upload" />{texte}
      <input type="file" accept={EXTENSIONS} onChange={ouvrirFichier} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} aria-label="Choisir le fichier de mesures du Lamy RM 100+" /></label>
  );
  const tuile = (nom, valeur, couleur) => (
    <div style={{ background: KIT.fond, border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: "6px 8px", textAlign: "center", minWidth: 0 }}>
      <div style={{ fontSize: 13, color: KIT.txt2, fontWeight: 700 }}>{nom}</div>
      <div style={{ fontSize: etroitEx ? 13.5 : 16, fontWeight: 800, color: couleur || KIT.txt, whiteSpace: "nowrap" }}>{valeur}</div>
    </div>
  );
  return (
    <div ref={refEx}>
      <div style={{ ...carte, marginBottom: 12 }}>
        <div role="group" aria-label="Origine des mesures" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, background: "#e2e8f0", borderRadius: 14, padding: 4 }}>
          {[[true, "Mon fichier"], [false, "Un exemple"]].map(([v, l]) => (
            <button key={l} type="button" aria-pressed={estMes === v} onClick={() => { if (estMes !== v) changer(v ? "mes" : "shampooing"); }}
              style={{ minHeight: 40, border: "none", borderRadius: 11, cursor: "pointer", fontWeight: 800, fontSize: 14.5, background: estMes === v ? "#fff" : "transparent", color: estMes === v ? "#0f766e" : KIT.txt2, boxShadow: estMes === v ? "0 1px 3px rgba(15,23,42,.18)" : "none" }}>{l}</button>
          ))}
        </div>
        {!estMes && (
          <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: KIT.txt2, marginTop: 10 }}>
            Produit étudié
            <select value={prod} onChange={(e) => changer(e.target.value)} aria-label="Produit étudié"
              style={{ display: "block", width: "100%", minHeight: 42, fontSize: 16, padding: "6px 8px", borderRadius: 10, border: `1px solid ${KIT.bord}`, marginTop: 2, background: "#fff" }}>
              {Object.entries(NOMS_PRODUITS).filter(([k]) => k !== "mes").map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
          </label>
        )}
        {sansFichier && (
          <div style={{ marginTop: 10, border: "2px dashed #5eead4", background: "#f0fdfa", borderRadius: 14, padding: "18px 12px", textAlign: "center" }}>
            <div style={{ fontWeight: 800, fontSize: 17, color: KIT.txt, marginBottom: 10 }}>Charge tes mesures du Lamy RM 100+</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              {boutonFichier("Choisir le fichier", true)}
              <button type="button" style={{ ...styleBouton(false, "#334155"), minHeight: 46 }} aria-expanded={ouvColle} onClick={() => setOuvColle((o) => !o)}>Coller un tableau</button>
            </div>
            <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 10, lineHeight: 1.5 }}>Fichier .xlsx, .ods ou .csv avec une colonne « Gradient » (s⁻¹) et une colonne « Contrainte » ou « Tau » (Pa). L’aller et le retour sont séparés automatiquement.</div>
          </div>
        )}
        {estMes && mes && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 10 }}>
            <div style={{ flex: "1 1 220px", fontSize: 14, color: KIT.txt }}><strong>{mes.nom}</strong><br />{mes.nAller} points à l’aller{mes.nRetour ? `, ${mes.nRetour} au retour` : ""} (Lamy RM 100+)</div>
            {boutonFichier("Changer de fichier", false)}
            <button type="button" style={{ ...stylePetitBouton(false, "#334155"), minHeight: 36 }} aria-expanded={ouvColle} onClick={() => setOuvColle((o) => !o)}>Coller un tableau</button>
            <button type="button" style={{ ...stylePetitBouton(false, "#b45309"), minHeight: 36, color: "#b45309" }} onClick={() => { setMes(null); setMsgMes(""); }}>Effacer</button>
          </div>
        )}
        {estMes && ouvColle && <div style={{ marginTop: 8 }}>
          <textarea value={colle} onChange={(e) => setColle(e.target.value)} rows={6} aria-label="Tableau collé : gradient puis contrainte" placeholder={"Gradient\tContrainte\n1\t18,3\n2\t25,1\n…"}
            style={{ width: "100%", boxSizing: "border-box", fontFamily: "ui-monospace, monospace", fontSize: 14, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: 6 }} />
          <button type="button" style={{ ...styleBouton(true, "#0f766e"), marginTop: 4 }} disabled={!colle.trim()} onClick={() => { charger(lireMesuresRheo(analyserCSV(colle).lignes), "Tableau collé"); setOuvColle(false); }}>Lire le tableau</button>
        </div>}
        {estMes && msgMes && (!mes || msgMes.includes("ignor")) && <div role="status" style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: mes ? "#166534" : "#b45309" }}>{msgMes}</div>}
          {estMes && mes && mes.brutes && mes.nMesures > mes.nAller + mes.nRetour && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${KIT.bord}` }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Le viscosimètre a fait plusieurs mesures à certains gradients. Points utilisés :</div>
              <div role="group" aria-label="Points utilisés pour le graphique et le modèle" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button type="button" style={etat(!toutesMes)} aria-pressed={!toutesMes} onClick={() => { setTraitMes("palier"); setGi(0); }}>Un point par palier ({mes.nAller + mes.nRetour} points)</button>
                <button type="button" style={etat(toutesMes)} aria-pressed={toutesMes} onClick={() => { setTraitMes("toutes"); setGi(0); }}>Toutes les mesures ({mes.nMesures} points)</button>
              </div>
              <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>
                {toutesMes
                  ? <>Chaque ligne du fichier est un point, comme dans un tableur. L’<strong>aller</strong> va jusqu’à la première mesure au gradient maximal (ligne {mes.brutes.filter((b) => b.sens === "aller").slice(-1)[0].ligne}) ; toutes les mesures suivantes forment le <strong>retour</strong>. Les mesures pas encore stabilisées comptent autant que les autres.</>
                  : <>Pour chaque gradient, on garde la <strong>dernière</strong> mesure du palier, la plus stabilisée ; les autres restent visibles en gris mais ne comptent pas dans le modèle. Au gradient maximal, la première mesure termine l’aller et la dernière commence le retour.</>}
                {" "}Pour retrouver le même résultat dans le tableur, il faut lui donner <strong>les mêmes points</strong> : bouton « Copier le tableau de valeurs » (encadré « Récupérer mes résultats »), ou repère les lignes dans la liste ci-dessous.
              </div>
              <button type="button" style={{ ...stylePetitBouton, marginTop: 6 }} aria-expanded={ouvTableMes} onClick={() => setOuvTableMes((o) => !o)}>{ouvTableMes ? "Masquer" : "Voir"} les {mes.nMesures} mesures lues</button>
              {ouvTableMes && (
                <div style={{ maxHeight: 320, overflowY: "auto", marginTop: 6, border: `1px solid ${KIT.bord}`, borderRadius: 8 }}>
                  <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13.5, fontVariantNumeric: "tabular-nums" }}>
                    <thead><tr>{["Ligne du fichier", "γ̇ (s⁻¹)", "τ (Pa)", "Branche", "Un point par palier"].map((h) => <th key={h} style={{ position: "sticky", top: 0, background: "#f1f5f9", padding: "4px 8px", borderBottom: `1px solid ${KIT.bord}`, textAlign: "left" }}>{h}</th>)}</tr></thead>
                    <tbody>{mes.brutes.map((b, k) => (
                      <tr key={k} style={{ color: b.retenue ? KIT.txt : "#64748b", background: b.sens === "retour" ? "#fff7ed" : "transparent" }}>
                        <td style={{ padding: "2px 8px" }}>{b.ligne}</td><td style={{ padding: "2px 8px" }}>{nombre(b.g)}</td><td style={{ padding: "2px 8px" }}>{nombre(b.t)}</td>
                        <td style={{ padding: "2px 8px" }}>{b.sens}</td><td style={{ padding: "2px 8px" }}>{b.retenue ? "✓ utilisée" : "non utilisée"}</td>
                      </tr>))}</tbody>
                  </table>
                </div>)}
            </div>
          )}
      </div>

      {!sansFichier && !vide && (
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: etroitEx ? "minmax(0, 1fr)" : "minmax(0, 3fr) minmax(0, 2fr)", alignItems: "start" }}>
        <div style={carte}>
          <div role="group" aria-label="Courbe affichée" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <button type="button" style={etat(vue === "tau")} aria-pressed={vue === "tau"} onClick={() => setVue("tau")}>Écoulement : τ(γ̇)</button>
            <button type="button" style={etat(vue === "eta")} aria-pressed={vue === "eta"} onClick={() => setVue("eta")}>Viscosité : η(γ̇)</button>
          </div>
          <div ref={refGraphe}><Graphe aria={vue === "tau" ? "Courbe d'écoulement : contrainte en fonction du gradient, points de mesure et modèle" : "Courbe de viscosité : viscosité en fonction du gradient, points de mesure et modèle"}
            series={series} xLog={logXe} yLog={vue === "eta" && logYe} {...xr} {...yr} xTitre="γ̇ (s⁻¹)" yTitre={vue === "tau" ? "τ (Pa)" : "η (mPa·s)"} reperes={repere} maxWidth={640} /></div>
          <Legende items={legende} />
          <div role="group" aria-label="Options du graphique" style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
            {aRetour && puce(boucle, () => setBoucle(!boucle), "Retour")}
            {puce(logXe, () => setLogX(!logX), "γ̇ en log")}
            {vue === "eta" && puce(logYe, () => setLogY(!logY), "η en log")}
            {!estMes && puce(rheo, () => { setRheo(!rheo); setGi(0); }, "Rhéomètre (points simulés)")}
          </div>
          <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: KIT.txt2, marginTop: 10 }}>
            {brI ? `Mesure ${i + 1} sur ${m.g.length} (ligne ${brI.ligne}, ${brI.sens})` : `Lire le point ${i + 1} sur ${m.g.length}`}
            <input type="range" min={0} max={m.g.length - 1} step={1} value={i} onChange={(e) => setGi(parseInt(e.target.value, 10))} aria-label="Choisir un point de mesure"
              style={{ width: "100%", display: "block", minHeight: 30, accentColor: "#0f766e" }} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            {tuile("γ̇", `${String(+xi.toPrecision(3)).replace(".", ",")}${NB}s⁻¹`)}
            {tuile("τ", `${fmt(ti, ti < 10 ? 2 : 1)}${NB}Pa`, col)}
            {tuile("η = τ / γ̇", `${fmt((ti / xi) * 1000, 0)}${NB}mPa·s`, col)}
          </div>
        </div>

        <div>
          <div style={{ ...carte, marginBottom: 8 }}>
            <div style={titreCarte}>Modéliser</div>
            <div role="group" aria-label="Façon de modéliser" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
              <button type="button" style={etat(!mod)} aria-pressed={!mod} onClick={() => setMod(false)}>Comparer les seuils</button>
              <button type="button" style={etat(mod)} aria-pressed={mod} onClick={() => setMod(true)}>Ajuster à la main</button>
            </div>
            {aRetour && <div role="group" aria-label="Branche de la rampe sur laquelle appliquer le modèle" style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>Sur :</span>
              {puce(branche === "aller", () => setBranche("aller"), "l’aller (seuil statique)")}
              {puce(branche === "retour", () => { setBranche("retour"); setBoucle(true); }, "le retour (seuil dynamique)")}
            </div>}
            {!mod ? <SeuilsParModele g={gBr} t={tBr} vu={modeleVu} onVoir={(id) => setModeleVu(modeleVu === id ? null : id)} /> : (
              <div>
                <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 8 }}>τ = τ₀ + K·γ̇<sup>n</sup> : règle les trois curseurs pour que la courbe passe au plus près des points.</div>
          {curseur(branche === "retour" && aRetour ? "Seuil d’écoulement dynamique τ₀ (Pa)" : "Seuil d’écoulement τ₀ (Pa)", pMod.tau0, maj("tau0"), 0, Math.max(40, Math.ceil((vide ? 40 : Math.min(...tBr.length ? tBr : [40])) / 10) * 10), 0.5, "Contrainte à dépasser pour que le produit coule. 0 : pas de seuil.")}
          {curseurK(pMod.K, maj("K"))}
          {curseur("Indice n (sans unité)", pMod.n, maj("n"), 0.3, 1.6, 0.01, "n = 1 : newtonien · n < 1 : rhéofluidifiant · n > 1 : rhéoépaississant.")}
          <div data-equation-modele style={{ fontSize: 16, fontWeight: 700, color: KIT.txt, background: "#f0fdf4", border: "1.5px solid #86efac", borderRadius: 8, padding: "6px 10px", margin: "2px 0 8px" }}>
            Équation du modèle : {eqHtml}
            <span style={{ display: "block", fontSize: 13, fontWeight: 400, color: KIT.txt2 }}>τ en Pa, γ̇ en s⁻¹, K en Pa·sⁿ.</span>
          </div>
          <div style={{ fontSize: 14, padding: "5px 0", borderBottom: `1px dashed ${KIT.bord}` }}><span style={{ color: KIT.txt2, fontWeight: 600 }}>Comportement du modèle : </span><strong>{nomDuType(typeDe(pMod))}</strong></div>
          {ecart != null && <LigneMesure nom="Écart moyen modèle / points" valeur={ecart > 1 ? "plus de 100 %" : `${fmt(ecart * 100, 1)}${NB}%`} couleur={ecart < 0.05 ? "#15803d" : "#b45309"} />}
          <button type="button" style={{ ...styleBouton(false, "#16a34a"), marginTop: 6 }} onClick={ajuster} disabled={!gBr.length}>
            Ajuster automatiquement sur {branche === "retour" && aRetour ? "le retour" : "l’aller"}
          </button>
          {ajMes && ajMes.cle === `${mes && mes.nom}|${traitMes}|${branche}` && ajMes.p.tau0 === pMod.tau0 && ajMes.p.K === pMod.K && ajMes.p.n === pMod.n && (
            <div role="status" style={{ fontSize: 13.5, color: KIT.txt, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "6px 8px", marginTop: 6, lineHeight: 1.55 }}>
              {ajMes.rejete ? <>Les moindres carrés (le calcul du tableur) donnent ici τ₀ = {sig3(ajMes.rejete.tau0)} Pa{ajMes.rejete.tau0 < 0 ? ", une contrainte seuil négative, physiquement impossible" : ""}. La simulation affiche donc le meilleur modèle avec τ₀ ≥ 0, ce qui explique un écart avec le tableur. Un τ₀ instable est le signe que les mesures ne permettent pas de déterminer le seuil : essaie l’autre choix de points.</> : <>
Ajusté sur {gBr.length} points par <strong>moindres carrés</strong>, le même calcul que le modèle libre du tableur (a + b·x^c) :
              τ₀ = {sig3(ajMes.tau0)} ± {String(+ajMes.u.tau0.toPrecision(2)).replace(".", ",")} Pa ; K = {sig3(ajMes.K)} ± {String(+ajMes.u.K.toPrecision(2)).replace(".", ",")} Pa·sⁿ ; n = {fmt(ajMes.n, 3)} ± {String(+ajMes.u.n.toPrecision(2)).replace(".", ",")}.
              {ajMes.u.tau0 > 0.2 * ajMes.tau0 && <> L’incertitude sur τ₀ est grande : τ₀, K et n se compensent, et changer les points utilisés peut beaucoup déplacer τ₀ sans presque changer la courbe.</>}
              </>}
            </div>)}
          <details style={{ marginTop: 8 }}>
            <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 700, color: "#7c2d12", minHeight: 32 }}>Peut-on se fier à ce seuil ?</summary>
          {aRetour && mod && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>
            τ₀ ajusté sur l’<strong>aller</strong> : seuil d’écoulement <strong>statique</strong> (produit au repos) ; sur le <strong>retour</strong> : seuil <strong>dynamique</strong> (structure en partie détruite). Le seuil est extrapolé hors des mesures : il dépend beaucoup du modèle et des gradients mesurés, et peut sortir à 0 si les mesures commencent trop haut.</div>}
          <div role="note" style={{ fontSize: 13.5, color: "#7c2d12", background: "#fff7ed", border: "1.5px solid #fdba74", borderRadius: 8, padding: "6px 8px", marginTop: 6, lineHeight: 1.5 }}>
            <strong>Démarche illustrative.</strong> Avec un viscosimètre comme le Lamy RM 100+ (gradients ≥ 1 s⁻¹), déterminer un seuil d’écoulement n’a qu’une visée pédagogique : on extrapole un modèle bien en dessous des mesures. Seul un <strong>rhéomètre</strong>, qui explore les très bas gradients (jusqu’à 0,001 s⁻¹) ou impose une contrainte, mesure vraiment un seuil.</div>
          <div style={{ fontSize: 13, color: "#92400e", marginTop: 6 }}>Hors référentiel : l’ajustement d’un modèle sur des mesures (Herschel-Bulkley) prolonge le programme, qui demande d’identifier le comportement sur le rhéogramme.</div>
          </details>
              </div>
            )}
          </div>
      {!vide && (
        <Section titre="Récupérer mes résultats" ouvert={ouvExport} onBascule={() => setOuvExport((o) => !o)}>
        <div data-export-rheo>
          <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6, lineHeight: 1.5 }}>Copie, puis colle (Ctrl+V) dans ton tableur (celui du site, Excel, LibreOffice) ou dans ton compte rendu.</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button type="button" style={styleBouton(false, "#0f766e")} onClick={() => copierTexte(tableauTSV(), `Tableau copié : ${m.g.length} lignes (γ̇, τ, η${aRetour ? " à l’aller et au retour" : ""}${mod ? ", τ du modèle" : ""}). Colle-le dans la cellule A1 de ton tableur.`)}>Copier le tableau de valeurs</button>
            <button type="button" style={styleBouton(false, "#0f766e")} onClick={copierGraphe}>Copier le graphique</button>
            {mod && <button type="button" style={styleBouton(false, "#15803d")} onClick={() => copierTexte(`${eqTexte}  (τ en Pa, γ̇ en s⁻¹, K en Pa·s^n)`, "Équation copiée.")}>Copier l’équation du modèle</button>}
          </div>
          {exportMsg && <div role="status" style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: "#166534" }}>{exportMsg}</div>}
          {secours && <textarea readOnly value={secours} rows={6} aria-label="Texte à copier à la main" onFocus={(e) => e.target.select()} style={{ width: "100%", boxSizing: "border-box", marginTop: 6, fontFamily: "ui-monospace, monospace", fontSize: 13, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: 6 }} />}
          {!mod && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6 }}>Choisis « Ajuster à la main » pour ajouter son équation au graphique et la colonne du modèle au tableau.</div>}
        </div>
        </Section>
      )}

      <Section titre="À essayer" ouvert={ouvEssayer} onBascule={() => setOuvEssayer((o) => !o)}>
        {puces(
          "Choisis le glycérol puis « Ajuster à la main » : place la courbe sur les points. Quelles valeurs de τ₀ et de n obtiens-tu ? Que conclus-tu ?",
          "Pour la boue de forage (un exemple), active « Rhéomètre » sous le graphique pour descendre à 0,001 s⁻¹ : que fait τ quand γ̇ devient très petit ? Que vaut le seuil ?",
          "Choisis la peinture B puis « Ajuster automatiquement » : quelle valeur de τ₀ obtiens-tu avec, puis sans les points du rhéomètre ? Et pour la peinture A ?",
          "Pour la crème thixotrope, active l’aller-retour : à γ̇ = 1 s⁻¹, de quel pourcentage la viscosité baisse-t-elle au retour ?",
        )}
      </Section>
      <Section titre="À retenir" ouvert={ouvRetenir} onBascule={() => setOuvRetenir((o) => !o)}>
        <FTroisComportements />
        {puces(
          <>Un fluide <strong>newtonien</strong> a une viscosité constante ; un fluide <strong>plastique</strong> ne s’écoule qu’au-delà d’une <strong>contrainte seuil</strong> τ₀ ; un fluide <strong>pseudoplastique</strong> devient plus fluide quand γ̇ augmente ; un fluide <strong>thixotrope</strong> a une courbe retour sous la courbe aller.</>,
          <>η = {avecIndices('frac(τ|γ)')}̇ : sur la courbe d’écoulement, c’est la pente de la droite qui joint l’origine au point.</>,
        )}
      </Section>
        </div>
      </div>
      )}
    </div>
  );
}

// Exploration : d'abord le banc qu'on manipule, puis les mesures (fichier du viscosimètre) et les modèles.
function ExplorationOnglets() {
  const [onglet, setOnglet] = useState("banc");
  const [banc, setBanc] = useState({ id: "dentifrice", tau: 0, max: {}, gam: 3 });
  const [quoi, setQuoi] = useState("tau");
  const [ouvEssayer, setOuvEssayer] = useState(false);
  const [ref, etroit] = useLargeur();
  return (
    <div ref={ref} style={{ marginTop: 10 }}>
      <div role="group" aria-label="Partie de l’exploration" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {[["banc", "Pousser le fluide"], ["mesures", "Mes mesures et modèles"]].map(([k, l]) => <button key={k} type="button" aria-pressed={onglet === k} onClick={() => setOnglet(k)} style={{ ...styleBouton(onglet === k, "#0f766e"), minHeight: 42 }}>{l}</button>)}
      </div>
      {onglet === "banc" ? (
        <div style={{ maxWidth: etroit ? 560 : undefined, margin: "0 auto" }}>
          <Seg label="Ce que j’impose" valeur={quoi} options={[["tau", "La contrainte τ (je pousse)"], ["gamma", "Le gradient γ̇ (Lamy RM 100+)"]]} onChange={setQuoi} />
          <div style={{ marginTop: 8 }}><Banc etat={banc} maj={setBanc} produits={["dentifrice", "miel", "ketchup"]} mode={quoi} duo /></div>
          <Section titre="À essayer" ouvert={ouvEssayer} onBascule={() => setOuvEssayer((o) => !o)}>
            {puces(
              "Trouve à 5 Pa près la contrainte à partir de laquelle le dentifrice coule. Recommence avec le ketchup.",
              "Passe du miel au dentifrice sans changer de méthode : lequel coule à 50 Pa ?",
              "Impose le gradient avec le dentifrice : peux-tu obtenir une contrainte de 80 Pa ? Pourquoi ?",
            )}
          </Section>
        </div>
      ) : <Exploration />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Défi : « fluide mystère » tiré au hasard
// ---------------------------------------------------------------------------
const RAISON_TYPE = {
  newtonien: "La courbe de montée est une droite qui passe par l’origine : τ est proportionnel à γ̇, la viscosité est constante.",
  "plastique-ideal": "La courbe de montée est une droite qui ne passe pas par l’origine : il faut dépasser un seuil τ₀ pour que le fluide s’écoule, puis τ croît proportionnellement à γ̇.",
  "plastique-non-ideal": "La courbe de montée ne passe pas par l’origine (seuil) et s’incurve vers le bas : η diminue quand γ̇ augmente.",
  pseudoplastique: "La courbe de montée passe par l’origine et s’incurve vers le bas : η diminue quand γ̇ augmente, sans seuil.",
  rheoepaississant: "La courbe de montée passe par l’origine et s’incurve vers le haut : η augmente quand γ̇ augmente.",
};
function VoletDefi({ onValide }) {
  const nouveau = () => ({ f: tirerFluideMystere(), permut: Math.floor(Math.random() * 5) });
  const [t, setT] = useState(nouveau);
  const { f } = t;
  const [qType, setQType] = useState(null);
  const [qThixo, setQThixo] = useState(null);
  const [saisie, setSaisie] = useState("");
  const [verifie, setVerifie] = useState(false);
  const types = useMemo(() => ordreOptions(TYPES.map((x) => x.id), f.type, t.permut), [f, t.permut]);
  const optionsThixo = ["Oui : retour sous l’aller", "Non : courbes superposées"];
  const bonneThixo = f.thixotrope ? 0 : 1;
  const justes = {
    type: qType === types.bonne,
    thixo: qThixo === bonneThixo,
    eta: accepte(lireNombre(saisie), saisie, f.etaVraie, 0.05),
  };
  const tous = justes.type && justes.thixo && justes.eta;
  const reinit = () => { setT(nouveau()); setQType(null); setQThixo(null); setSaisie(""); setVerifie(false); };
  const serieA = f.gammas.map((g, i) => [g, f.aller[i]]);
  const serieR = f.gammas.map((g, i) => [g, f.retour[i]]);
  const bloc = (cle, q, options, val, set, bonne, indice) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{q}</div>
      {options.map((o, i) => (
        <button key={i} type="button" style={{ ...stylePetitBouton(val === i, verifie && i === bonne ? "#15803d" : "#64748b"), display: "block", width: "100%", textAlign: "left", marginBottom: 4, minHeight: 36 }}
          onClick={() => { set(i); setVerifie(false); }}>
          {verifie && i === bonne ? "✓ " : val === i && verifie ? "✗ " : ""}{o}
        </button>
      ))}
      {verifie && <div style={{ fontSize: 13.5, color: justes[cle] ? "#15803d" : "#b91c1c" }}>{justes[cle] ? "Bien vu !" : `La bonne réponse est signalée en vert. ${cle === "type" ? RAISON_TYPE[f.type] : f.thixotrope ? "Ici le retour passe nettement sous l’aller : la structure détruite à la montée ne se reforme pas aussitôt, le fluide est thixotrope." : "Ici le retour se superpose à l’aller : la structure se reforme aussi vite qu’elle se détruit, le fluide n’est pas thixotrope."}`}</div>}
      <IndiceDefi cache={verifie && justes[cle]}>{indice}</IndiceDefi>
    </div>
  );
  return (
    <div style={styleBoite}>
      <div style={{ fontWeight: 600 }}>Un fluide mystère vient d’être mesuré au viscosimètre : montée de γ̇ puis descente</div>
      <Graphe aria="Courbe d'écoulement du fluide mystère : contrainte en fonction du gradient, à la montée et à la descente"
        series={[{ pts: serieA, c: "#0f172a", marq: true }, { pts: serieR, c: "#ea580c", marq: true, tirets: true }]}
        x0={0} x1={300} xTitre="γ̇ (s⁻¹)" yTitre="τ (Pa)" />
      <Legende items={[{ c: "#0f172a", nom: "montée de γ̇ (aller)" }, { c: "#ea580c", nom: "descente de γ̇ (retour)", tirets: true }]} />
      <table style={{ borderCollapse: "collapse", margin: "8px auto", fontSize: 13.5 }}>
        <tbody>
          <tr>{["γ̇ (s⁻¹)", "τ aller (Pa)", "τ retour (Pa)"].map((h) => <th key={h} style={{ border: `1px solid ${KIT.bord}`, padding: "3px 8px", background: "#f1f5f9" }}>{h}</th>)}</tr>
          {f.gammas.map((g, i) => (
            <tr key={g}>
              <td style={{ border: `1px solid ${KIT.bord}`, padding: "3px 8px", textAlign: "center", fontWeight: 700 }}>{g}</td>
              <td style={{ border: `1px solid ${KIT.bord}`, padding: "3px 8px", textAlign: "center" }}>{sig3(f.aller[i])}</td>
              <td style={{ border: `1px solid ${KIT.bord}`, padding: "3px 8px", textAlign: "center" }}>{sig3(f.retour[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" style={{ ...styleBouton(false), marginTop: 4 }} onClick={reinit}><Pic n="refresh" />Nouveau fluide</button>
      <div style={{ marginTop: 10 }}>
        {bloc("type", "Quel est le comportement de ce fluide ?", types.options.map(nomDuType), qType, setQType, types.bonne,
          "Regarde la courbe de montée : passe-t-elle par l’origine ? Est-ce une droite ? Sinon, s’incurve-t-elle vers le bas (η diminue) ou vers le haut (η augmente) ?")}
        {bloc("thixo", "Ce fluide est-il thixotrope ?", optionsThixo, qThixo, setQThixo, bonneThixo,
          "Compare, pour un même γ̇, la contrainte à la montée et à la descente : un fluide thixotrope donne un retour nettement sous l’aller.")}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Calculer la viscosité du fluide à γ̇ = {f.gq}{NB}s⁻¹ (valeur de la montée), en Pa·s</div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <input value={saisie} onChange={(e) => { setSaisie(e.target.value); setVerifie(false); }} inputMode="decimal" aria-label="Viscosité en pascal-seconde"
              placeholder="Réponse" style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #cbd5e1", width: 140, fontSize: 16 }} />
            <span style={{ fontSize: 13, color: KIT.txt2 }}>Pa·s, 2 chiffres significatifs</span>
          </div>
          {verifie && <div style={{ fontSize: 13.5, color: justes.eta ? "#15803d" : "#b91c1c" }}>{justes.eta ? "Bien vu !" : diagnostiquer(saisie, f.etaVraie, { tol: 0.05, pieges: [[f.etaVraie * 1000, "Votre valeur est en mPa·s : la réponse est demandée en Pa·s (1 Pa·s = 1 000 mPa·s)."], [1 / f.etaVraie, "Vous avez calculé γ̇ ÷ τ : la viscosité est η = τ ÷ γ̇."], ...f.gammas.filter((g) => g !== f.gq).map((g) => [f.aller[f.gammas.indexOf(g)] / g, `Vous avez pris la ligne γ̇ = ${g} s⁻¹ : il faut lire τ pour γ̇ = ${f.gq} s⁻¹.`]), [f.retour[f.gammas.indexOf(f.gq)] / f.gq, "Vous avez lu τ à la descente : la consigne demande la valeur de la montée."]] })}</div>}
          {verifie && !justes.eta && <VoirCorrection>η = τ ÷ γ̇ = {fmt(f.aller[f.gammas.indexOf(f.gq)], 3)} Pa ÷ {f.gq}{NB}s⁻¹ = <b>{fmt(f.etaVraie, 2)}{NB}Pa·s</b> (τ lu à la montée dans le tableau).</VoirCorrection>}
          <IndiceDefi cache={verifie && justes.eta}>
            η = τ / γ̇ : lis τ à la montée dans le tableau pour ce gradient, divise par γ̇. Une réponse à 5 % près est acceptée (arrondi à 2 chiffres significatifs).
          </IndiceDefi>
        </div>
      </div>
      <button type="button" style={styleBouton(true, "#16a34a")} onClick={() => { setVerifie(true); onValide(tous); }}>✓ Vérifier</button>
      <div style={{ marginTop: 8, fontSize: 14, color: KIT.txt }}>
        {verifie ? (tous ? <><Pic n="party"/>Trois réponses exactes : ce fluide n’a plus de secret pour toi.</> : `Score : ${Object.values(justes).filter(Boolean).length} / 3. Relance un nouveau fluide pour retenter.`)
          : "Réponds aux trois questions, puis vérifie."}
      </div>
    </div>
  );
}

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: 'rheo-courbes-pari',
  xMax: 300,
  yMax: 3,
  pasX: 100,
  pasY: 1,
  unX: 's⁻¹',
  nomY: 'η',
  unY: 'Pa·s',
  nomX: 'gradient de vitesse (s⁻¹)',
  reference: etaPari,
  retours: retoursPari,
  libelleLancer: 'Lancer la mesure',
  nomReference: 'les mesures',
  lecture: (g, y) => `${fmt(g, 0)}${NB}s⁻¹ · ${fmt(y, 2)}${NB}Pa·s`,
  conclusion: 'Ce comportement a un nom : c’est l’étape suivante.',
  indice: <>Un shampooing au repos tient dans la main. Quand on le frotte vite, résiste-t-il plus ou moins ? Peut-il devenir aussi fluide que l’air ?</>,
};

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------
export function SimulationRheoCourbes() {
  const [mode, setMode] = useState(() => modeOuverture("rheo-courbes-v1"));
  useSignalerMode(mode);
  const [suiviDefi, noterDefi] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant("rheo-courbes-v1", { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [parcBrut, setParc] = useEtatPersistant("rheo-courbes-parc", 1), parc = parcBrut === 2 ? 2 : 1;
  const [pari, setPari] = useEtatPersistant("rheo-courbes-pari", { t: null, revele: false });
  const [guide1, setGuide1] = useEtatPersistant("rheo-seuil-v1", { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [banc, setBanc] = useState({ id: "miel", tau: 0, max: {}, gam: 3 });
  const [choix, setChoix] = useState(["hb"]);
  const [gi, setGi] = useState(2);
  const [fluide, setFluide] = useState("glycerol");
  const [giX, setGiX] = useState(4);
  const [gdVisco, setGdVisco] = useState(100);
  const [logX, setLogX] = useState(false);
  const [logY, setLogY] = useState(false);
  const [ouvHyp, setOuvHyp] = useState(false);
  // Sur téléphone, la consigne passe avant le graphique : l’élève lit la question puis regarde.
  const [etroit, setEtroit] = useState(() => typeof window !== "undefined" && window.innerWidth < 720);
  useEffect(() => {
    const maj = () => setEtroit(window.innerWidth < 720);
    window.addEventListener("resize", maj);
    return () => window.removeEventListener("resize", maj);
  }, []);

  const etapes = [
    {
      titre: "Gradient, contrainte, viscosité",
      texte: <>
        {V("Un fluide est cisaillé entre un plan fixe et un plan mobile de surface S, tiré par une force tangentielle vec(F) qui lui donne la vitesse vec(v). Les couches de fluide glissent les unes sur les autres. ")}
        On définit le <strong>gradient de vitesse</strong> γ̇ (en s⁻¹), la <strong>contrainte de cisaillement</strong> τ (en Pa) et la <strong>viscosité dynamique</strong> η (en Pa·s). Un viscosimètre mesure, pour une huile, τ = 25{NB}Pa pour un gradient γ̇ = 2,0{NB}s⁻¹.
      </>,
      tache: {
        type: "num", q: "Viscosité dynamique η de cette huile", unite: "mPa·s", vrai: 12500, tol: 0.05, affiche: (v) => fmt(v, 0), cs: 3,
        calcul: () => ["η = frac(τ|γ̇) = 25 Pa ÷ 2,0 s⁻¹ = 12,5 Pa·s.", "Conversion : 1 Pa·s = 1 000 mPa·s, donc η = 12 500 mPa·s."],
        pieges: [[12.5, "C’est la bonne valeur, mais en Pa·s. Convertissez en mPa·s : 1 Pa·s = 1 000 mPa·s."], [0.08, "Vous avez divisé γ̇ par τ. La viscosité est τ divisée par γ̇."]],
        expl: <>η = {avecIndices('frac(τ|γ)')}̇ = {avecIndices('frac(25|2,0)')} = 12,5 Pa·s = 12 500 mPa·s.</>,
        indice: "η = frac(τ|γ̇), avec τ en Pa et γ̇ en s⁻¹ : le résultat est en Pa·s. Puis 1 Pa·s = 1 000 mPa·s.",
      },
    },
    {
      titre: "Le viscosimètre",
      retenirTitre: "Gradient, contrainte et viscosité",
      retenir: <>
        <FCisaillement maxWidth={300} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
          <Formule>{GD}<mo>=</mo><mfrac><mi>v</mi><mi>e</mi></mfrac><mspace width="1em" /><mi>τ</mi><mo>=</mo><mfrac><mi>F</mi><mi>S</mi></mfrac><mspace width="1em" /><mi>η</mi><mo>=</mo><mfrac><mi>τ</mi>{GD}</mfrac></Formule>
        </div>
        {puces(<>γ̇ en <strong>s⁻¹</strong>, τ en <strong>Pa</strong>, η en <strong>Pa·s</strong> (1 Pa·s = 1 000 mPa·s).</>, <>La <strong>viscosité cinématique</strong> ν = {avecIndices('frac(η|ρ)')} s’exprime en m²·s⁻¹ (ρ : masse volumique).</>)}
      </>,
      texte: "Dans un viscosimètre rotatif comme le viscosimètre Lamy RM 100+, le moteur fait tourner le mobile (ici une ancre plongée dans l’échantillon) : la vitesse de rotation N fixe le gradient γ̇. Le capteur mesure ce qu’il faut fournir pour maintenir cette rotation. L’appareil affiche lui-même le résultat : aucune conversion à faire à la main. Déplace le curseur de gradient.",
      tache: {
        type: "qcm", q: "Pour obtenir la contrainte τ, quelle grandeur le viscosimètre mesure-t-il ?",
        options: ["Le couple exercé sur le mobile", "La température de l’échantillon", "La masse volumique du fluide", "La durée d’un tour du mobile"], bonne: 0,
        indice: "Le moteur impose N, donc γ̇. Il reste à mesurer ce que le fluide oppose à la rotation du mobile : un effet de force, donc de moment de force.",
        expl: <>Le fluide freine le mobile : le capteur mesure le <strong>couple</strong> C nécessaire pour maintenir la rotation, et on en déduit τ. C’est le principe de la viscosimétrie rotative (viscosimètre Lamy RM 100+).</>,
      },
    },
    {
      titre: "Un fluide newtonien",
      texte: "Voici la courbe d’écoulement τ(γ̇) du glycérol, un liquide pur. Déplace le curseur de gradient et regarde la contrainte τ et la viscosité η dans les mesures.",
      tache: {
        type: "qcm", q: "Sur sa courbe d’écoulement, comment se reconnaît un fluide newtonien ?",
        options: ["Une droite qui passe par l’origine", "Une droite qui part du haut du graphique", "Une courbe qui s’incurve vers le bas", "Une courbe qui s’incurve vers le haut"], bonne: 0,
        indice: "Lis η pour γ̇ = 4 s⁻¹ puis γ̇ = 80 s⁻¹ : change-t-elle ? Que dire alors du rapport frac(τ|γ̇) ?",
        expl: <>Pour le glycérol, η reste égale à 1 400 mPa·s quel que soit γ̇ : τ = η × γ̇ est proportionnelle à γ̇. La courbe d’écoulement est une <strong>droite passant par l’origine</strong>, de pente η : c’est le comportement <strong>newtonien</strong>.</>,
      },
    },
    {
      titre: "Votre pari sur la viscosité",
      texte: "Tu secoues un flacon de shampooing, ou tu l’étales de plus en plus vite : le gradient de vitesse augmente. Avant de voir les mesures, dessine comment sa viscosité η évolue quand le gradient γ̇ passe de 0 à 300 s⁻¹.",
      tache: { type: "action", ok: !!pari.revele, consigne: pari.revele ? "✓ Ton pari est comparé aux mesures." : "Trace ton pari sur le graphique, puis lance la mesure" },
    },
    {
      titre: "Un fluide pseudoplastique",
      texte: "Sélectionne maintenant le shampooing et compare avec le glycérol. La courbe de viscosité η(γ̇) apparaît sous la courbe d’écoulement.",
      tache: {
        type: "qcm", q: "Quand γ̇ augmente, comment varie la viscosité du shampooing ?",
        options: ["Elle diminue : la courbe d’écoulement s’incurve", "Elle reste constante : la courbe est une droite", "Elle augmente : la courbe s’incurve vers le haut", "Elle diminue, mais la courbe reste une droite"], bonne: 0,
        indice: "Lis η pour γ̇ = 1 s⁻¹ puis pour γ̇ = 300 s⁻¹. Compare la pente de la courbe d’écoulement près de l’origine et plus loin.",
        expl: <>La viscosité du shampooing chute quand γ̇ augmente : il est <strong>pseudoplastique</strong> (on dit aussi <strong>rhéofluidifiant</strong>). La pente de la courbe d’écoulement, c’est la viscosité : elle diminue, donc la courbe s’incurve vers le bas.</>,
      },
    },
    {
      titre: "Un fluide rhéoépaississant",
      texte: "La fécule de maïs mélangée à l’eau fait l’inverse du shampooing. Sélectionne-la et regarde ses deux courbes.",
      tache: {
        type: "qcm", q: "Quel comportement montre la fécule de maïs dans l’eau ?",
        options: ["Rhéoépaississant : η augmente avec γ̇", "Pseudoplastique : η diminue quand γ̇ augmente", "Newtonien : η ne dépend pas du gradient γ̇", "Plastique idéal : τ₀ > 0 et η constante"], bonne: 0,
        indice: "Lis η à γ̇ = 4 s⁻¹ puis à γ̇ = 300 s⁻¹ : dans quel sens varie-t-elle ?",
        expl: <>La viscosité augmente avec γ̇ : la courbe d’écoulement s’incurve vers le haut. C’est un fluide <strong>rhéoépaississant</strong>.</>,
      },
    },
    {
      titre: "La contrainte seuil",
      retenirTitre: "Newtonien, pseudoplastique, rhéoépaississant",
      retenir: <>
        <FTroisComportements />
        {puces(<>Newtonien : <strong>droite par l’origine</strong>, η constante (glycérol, eau).</>, <>Pseudoplastique : la pente de τ(γ̇), donc η, <strong>diminue</strong> quand γ̇ monte (shampooing, peinture).</>, <>Rhéoépaississant : η <strong>augmente</strong> avec γ̇ (fécule de maïs dans l’eau).</>)}
      </>,
      texte: "Une boue de forage ne coule que si on la pousse assez fort. Sélectionne-la et regarde où sa courbe d’écoulement coupe l’axe des τ.",
      tache: {
        type: "qcm", q: "Que représente l’ordonnée à l’origine τ₀ de la courbe d’écoulement de la boue ?",
        options: ["Le seuil : en dessous, le produit ne s’écoule pas", "Une contrainte maximale : au-dessus, le produit casse", "La viscosité du produit lorsque γ̇ tend vers zéro", "Le gradient à partir duquel le produit s’écoule"], bonne: 0,
        indice: "La courbe démarre à τ₀ pour γ̇ = 0 : que se passe-t-il si la contrainte appliquée est plus petite que τ₀ ?",
        expl: <>τ₀ est la <strong>contrainte seuil</strong> : tant que τ reste inférieure, le produit se comporte comme un solide et ne s’écoule pas. Cette courbe est une droite décalée : c’est un fluide <strong>plastique idéal</strong> (modèle de Bingham).</>,
      },
    },
    {
      titre: "Identifier un comportement",
      retenirTitre: "Les fluides à seuil",
      retenir: <>
        <FSeuil />
        {puces(<><strong>Plastique idéal</strong> : une droite qui ne passe pas par l’origine (seuil τ₀, puis viscosité constante).</>, <><strong>Plastique non idéal</strong> : un seuil τ₀, puis une courbe qui s’incurve (η diminue quand γ̇ augmente).</>, <>Sous le seuil, le produit ne coule pas : c’est lui qui fait tenir un ketchup ou une peinture sur un mur.</>)}
      </>,
      texte: "Voici les deux courbes d’un fluide X dont on ignore tout. Utilise ce que tu viens de voir : forme de la courbe d’écoulement, ordonnée à l’origine, évolution de la viscosité.",
      tache: {
        type: "qcm", q: "Quel est le comportement du fluide X ?",
        options: TYPES.map((t) => t.nom), bonne: 2,
        indice: "Deux questions : la courbe d’écoulement part-elle de l’origine ? est-ce une droite ? La courbe de viscosité, elle, diminue-t-elle ?",
        expl: <>La courbe d’écoulement <strong>ne passe pas par l’origine</strong> (seuil τ₀ ≈ 20 Pa) et <strong>s’incurve</strong>, et η diminue quand γ̇ augmente : plastique non idéal (rhéofluidifiant à seuil).</>,
      },
    },
    {
      titre: "Deux peintures mesurées",
      texte: "Voici de vraies mesures faites au viscosimètre sur deux peintures murales blanches, vendues pour le même usage mais à des prix très différents : gradient de 1 à 300 s⁻¹ (courbe « aller »). Compare-les, puis teste l’échelle logarithmique en γ̇ et en η. Pour la peinture B, on lit η(1 s⁻¹) = 28 000 mPa·s et η(300 s⁻¹) = 816 mPa·s.",
      tache: {
        type: "num", q: "Rapport frac(η(1 s⁻¹)|η(300 s⁻¹)) de la peinture B", unite: "(sans unité)", vrai: 28000 / 816, tol: 0.05, affiche: (v) => fmt(v, 1), cs: 2,
        calcul: () => ["Données lues : η(1 s⁻¹) = 28 000 mPa·s et η(300 s⁻¹) = 816 mPa·s (même unité, le rapport n’a pas d’unité).", `Rapport = 28 000 ÷ 816 ≈ ${fmt(28000 / 816, 1)}.`],
        pieges: [[816 / 28000, "Vous avez inversé le rapport : il faut η à 1 s⁻¹ divisée par η à 300 s⁻¹."]],
        expl: <>La viscosité de la peinture B est divisée par environ 34 entre 1 et 300 s⁻¹ (pour la A, par environ 21) : les deux peintures sont <strong>rhéofluidifiantes</strong>. La courbe de B ne part pas de l’origine : un <em>seuil apparent</em> de l’ordre de 14 Pa (extrapolé : à confirmer aux très bas gradients, à l’étape suivante) en ferait un plastique non idéal, alors que celui de A est faible.</>,
        indice: "Lis les deux viscosités dans l’énoncé : « η(1 s⁻¹) = 28 000 mPa·s et η(300 s⁻¹) = 816 mPa·s ». Un rapport de deux grandeurs de même unité n’a pas d’unité.",
      },
    },
    {
      titre: "Descendre sous 1 s⁻¹ : le rhéomètre",
      texte: <>
        Le viscosimètre Lamy RM 100+ utilisé pour ces mesures ne descend pas sous 1 s⁻¹, alors qu’un <strong>rhéomètre</strong> peut aller jusqu’à 0,001 s⁻¹. Pour voir ce qui se passe aux très bas gradients, on complète les mesures réelles par des points de rhéomètre <strong>simulés</strong> (inventés, en tirets), cohérents avec elles. Pour la peinture B, la contrainte vaut {nombreFr(TAU_RHEO.B[0])}{NB}Pa à 0,001{NB}s⁻¹, {nombreFr(TAU_RHEO.B[1])}{NB}Pa à 0,002{NB}s⁻¹ et {nombreFr(TAU_RHEO.B[2])}{NB}Pa à 0,005{NB}s⁻¹.
      </>,
      tache: {
        type: "num", q: "Palier de contrainte de la peinture B quand γ̇ tend vers 0 (moyenne des trois valeurs données)", unite: "Pa", vrai: SEUIL_B_LU, tol: 0.06, affiche: (v) => fmt(v, 1), cs: 3,
        calcul: () => [`Moyenne = (${nombreFr(TAU_RHEO.B[0])} + ${nombreFr(TAU_RHEO.B[1])} + ${nombreFr(TAU_RHEO.B[2])}) ÷ 3 = ${nombreFr(SEUIL_B_LU)} Pa.`, "Ce palier, de l’ordre de 14 Pa, est le seuil d’écoulement apparent τ₀ de la peinture B (un modèle ajusté donne une valeur voisine, 13,5 Pa : la lecture directe du palier est un peu supérieure)."],
        pieges: [[TAU_RHEO.B[0] + TAU_RHEO.B[1] + TAU_RHEO.B[2], "Vous avez additionné les trois valeurs : divisez par 3 pour la moyenne."], [0, "La contrainte ne tend pas vers zéro : la courbe reste sur un palier."]],
        expl: <>Aux très bas gradients, la contrainte de B ne tend <strong>pas vers 0</strong> : elle reste sur un <strong>palier d’environ {fmt(SEUIL_B_LU, 0)}{NB}Pa</strong>. C’est la <strong>contrainte seuil</strong> apparente τ₀ : en dessous, la peinture ne coule pas, ce qui l’empêche de couler sur le mur ou de sédimenter dans le pot. Avec le seul viscosimètre, on ne pouvait que l’<em>extrapoler</em> : des seuils de 10 à 15 Pa ajustent aussi bien les mesures à γ̇ ≥ 1 s⁻¹.</>,
        indice: "Additionne les trois contraintes, puis divise par 3. Le résultat est en Pa.",
      },
    },
    {
      titre: "Seuil ou pas ?",
      retenirTitre: "Lire un seuil d’écoulement",
      retenir: <>
        <FSeuilBas />
        {puces(<>Un <strong>seuil</strong> se lit aux <strong>très bas gradients</strong> : la contrainte cesse de baisser et reste sur un <strong>palier τ₀</strong>.</>, <>Sans seuil, τ tend vers <strong>0</strong> quand γ̇ tend vers 0.</>, <>Un viscosimètre qui ne descend pas sous 1 s⁻¹ ne donne qu’un seuil <strong>extrapolé</strong> ; un rhéomètre le <strong>mesure</strong>.</>)}
      </>,
      texte: <>La peinture A est maintenant tracée aussi : ses points de rhéomètre sont inventés comme ceux de B. Aux très bas gradients, sa contrainte vaut {nombreFr(TAU_RHEO.A[0], 2)}{NB}Pa à 0,001{NB}s⁻¹, {nombreFr(TAU_RHEO.A[1], 2)}{NB}Pa à 0,002{NB}s⁻¹ et {nombreFr(TAU_RHEO.A[2], 2)}{NB}Pa à 0,005{NB}s⁻¹. Regarde aussi la courbe de viscosité.</>,
      tache: {
        type: "qcm", q: "Que peut-on dire de la peinture A aux très bas gradients ?",
        options: ["Sa contrainte tend vers 0 : pas de seuil d’écoulement", "Sa contrainte garde un palier non nul : elle a un seuil de 15 Pa", "Sa viscosité reste constante sur toute la plage de γ̇ mesurée", "Elle a le même seuil que la peinture B, car les deux sont rhéofluidifiantes"], bonne: 0,
        indice: "Compare la peinture A à la B : que vaut τ pour A quand γ̇ devient très petit ? Reste-t-elle sur un palier ?",
        expl: <>Pour A, τ continue de diminuer avec γ̇ et tend vers <strong>0</strong> : pas de seuil, et sa viscosité tend vers un palier aux très bas gradients. Pour B, la viscosité <strong>augmente sans limite</strong> quand γ̇ diminue (courbe de pente −1 en échelles logarithmiques : η = {avecIndices('frac(τ₀|γ)')}̇) : c’est la signature d’un seuil.</>,
      },
    },
    {
      titre: "La boucle aller-retour",
      texte: "Après la montée de γ̇ jusqu’à 300 s⁻¹, on l’a redescendu jusqu’à 1 s⁻¹ (courbe « retour », en tirets, avec des points creux). Compare l’aller et le retour pour chaque peinture.",
      tache: {
        type: "qcm", q: "Les courbes aller et retour ne sont pas superposées. Comment l’interpréter ?",
        options: ["Thixotrope : la structure se reconstruit lentement", "Rhéoépaississant : le cisaillement augmente la viscosité", "Thixotrope : la peinture sèche pendant la mesure", "Newtonien : la viscosité dépend de l’échantillon"], bonne: 0,
        indice: "Au retour, la viscosité est plus faible qu’à l’aller pour le même γ̇ : la peinture « se souvient » du cisaillement subi. Que s’est-il passé dans sa structure ?",
        expl: <>Le cisaillement fort détruit la structure du produit ; elle ne se reconstruit pas instantanément. Au retour, la viscosité est donc plus faible qu’à l’aller : le comportement est <strong>thixotrope</strong>. Une peinture qui sèche donnerait une viscosité plus grande, pas plus petite.</>,
      },
    },
    {
      titre: "Mesurer l’écart",
      retenirTitre: "Thixotropie",
      retenir: <>
        <FBoucle />
        {puces(<>Un fluide <strong>thixotrope</strong> : sa viscosité baisse sous cisaillement et ne revient que <strong>lentement</strong> au repos.</>, <>Sur le rhéogramme : la courbe <strong>retour passe sous la courbe aller</strong>.</>)}
      </>,
      texte: "Pour la peinture B, à γ̇ = 1 s⁻¹ : η = 28 000 mPa·s à l’aller et η = 20 300 mPa·s au retour. Quantifie l’écart.",
      tache: {
        type: "num", q: "Perte relative de viscosité de la peinture B à 1 s⁻¹ (retour par rapport à l’aller)", unite: "%", vrai: ((28000 - 20300) / 28000) * 100, tol: 0.05, affiche: (v) => fmt(v, 1), cs: 2,
        calcul: () => ["Perte = (η aller − η retour) ÷ η aller = (28 000 − 20 300) ÷ 28 000 = 7 700 ÷ 28 000 ≈ 0,275.", "En pourcentage : 27,5 %."],
        pieges: [[0.275, "Vous avez donné la fraction ; multipliez par 100 pour l’exprimer en %."], [72.5, "C’est le rapport η retour / η aller. La perte est ce qui manque : 100 % moins cette valeur."]],
        expl: <>La viscosité à 1 s⁻¹ a baissé d’environ 27 % au retour : la structure détruite par le cisaillement n’est pas encore reconstruite. Pour la peinture A, la perte est plus faible (environ 17 %).</>,
        indice: "Perte relative = (η aller − η retour) ÷ η aller. Exprime-la en pourcentage.",
      },
    },
    {
      titre: "Le bilan",
      texte: <>
        Tu sais lire un rhéogramme. Retiens les <strong>deux courbes</strong> et leur lien : η = {avecIndices('frac(τ|γ)')}̇.
        {puces(
          <>Sur la courbe d’écoulement : droite par l’origine, newtonien ; courbe qui s’incurve vers le bas, pseudoplastique ; vers le haut, rhéoépaississant.</>,
          <>Une courbe qui ne part pas de l’origine : fluide plastique (idéal si la courbe est droite, non idéal sinon).</>,
          <>Aux très bas gradients, un seuil se lit sur un palier de contrainte (τ ne tend pas vers 0).</>,
          <>Aller et retour non superposés : thixotrope.</>,
        )}
        Passe à l’exploration pour ajuster un modèle sur les mesures des peintures, ou au défi pour identifier un fluide mystère.
      </>,
    },
  ];

  // Parcours 1 : « pousser et regarder » (contrainte imposée, puis viscosimètre, puis extrapolation)
  const qe = AJUSTEMENTS.expo.q, y0e = Math.round(qe.a), Ae = Math.round(qe.b), ke = sig3(qe.c);
  const aCoule = (banc.max?.dentifrice || 0) > BANC.dentifrice.tau0;
  const etapesPousser = [
    {
      titre: "Pousser un fluide",
      texte: <>Une couche de miel est prise entre deux plaques. Tu <strong>pousses</strong> la plaque du haut : la <strong>contrainte</strong> τ dit à quel point tu pousses (en pascals, Pa). Le miel répond en coulant : le <strong>gradient de vitesse</strong> γ̇ dit à quelle vitesse ses couches glissent les unes sur les autres (en s⁻¹). Fais glisser le rond rouge ou le curseur.</>,
      tache: {
        type: "qcm", q: "Tu pousses deux fois plus fort sur le miel. Que devient le gradient de vitesse ?",
        options: ["Il double", "Il ne change pas", "Il est divisé par deux", "Il devient nul"], bonne: 0,
        indice: "Note γ̇ pour τ = 100 Pa, puis pour τ = 200 Pa.",
        expl: <>Pour le miel, γ̇ est proportionnel à τ : deux fois plus de contrainte, des couches qui glissent deux fois plus vite.</>,
      },
    },
    {
      titre: "La contrainte : une force par unité de surface",
      texte: <>On tire la plaque, de surface S = 0,020{NB}m², avec une force F = 4,0{NB}N. La contrainte est τ = {avecIndices('frac(F|S)')}.</>,
      tache: {
        type: "num", q: "Contrainte τ appliquée au fluide", unite: "Pa", vrai: 200, tol: 0.02, cs: 2, affiche: (v) => fmt(v, 0),
        calcul: () => ["τ = frac(F|S) = frac(4,0 N|0,020 m²) = 200 Pa."],
        pieges: [[0.08, "Vous avez multiplié F par S : la contrainte est la force divisée par la surface."], [0.005, "Vous avez divisé S par F."]],
        expl: <>τ = 200{NB}Pa : c’est « ce qu’on fait » au fluide.</>,
        indice: "Une force en newtons divisée par une surface en mètres carrés donne des pascals.",
      },
    },
    {
      titre: "Le gradient : à quelle vitesse les couches glissent",
      texte: <>La plaque du haut avance à la vitesse v = 4,0{NB}mm·s⁻¹. La couche de fluide a une épaisseur e = 2,0{NB}mm. La plaque du bas ne bouge pas. Le gradient de vitesse est γ̇ = {avecIndices('frac(v|e)')}.</>,
      tache: {
        type: "num", q: "Gradient de vitesse γ̇ dans le fluide", unite: "s⁻¹", vrai: 2, tol: 0.02, cs: 2, affiche: (v) => fmt(v, 1),
        calcul: () => ["γ̇ = frac(v|e) = frac(4,0 mm·s⁻¹|2,0 mm) = 2,0 s⁻¹ (les millimètres se simplifient)."],
        pieges: [[8, "Vous avez multiplié v par e : le gradient est la vitesse divisée par l’épaisseur."], [0.5, "Vous avez divisé e par v."]],
        expl: <>γ̇ = 2,0{NB}s⁻¹ : c’est « ce que fait » le fluide. S’il ne coule pas, γ̇ = 0.</>,
        indice: "v et e sont tous les deux en millimètres : le résultat est en s⁻¹.",
      },
    },
    {
      titre: "Et maintenant du dentifrice",
      retenirTitre: "Contrainte et gradient",
      retenir: <>
        <FCisaillement maxWidth={300} />
        <div style={{ display: "flex", justifyContent: "center" }}><Formule><mi>τ</mi><mo>=</mo><mfrac><mi>F</mi><mi>S</mi></mfrac><mspace width="1em" />{GD}<mo>=</mo><mfrac><mi>v</mi><mi>e</mi></mfrac></Formule></div>
        {puces(<>τ (Pa) : à quel point on <strong>pousse</strong>. γ̇ (s⁻¹) : à quelle vitesse les couches <strong>glissent</strong>.</>)}
      </>,
      texte: "Même expérience avec du dentifrice. Pousse de plus en plus fort, en partant de zéro, et surveille le trait noir et la plaque.",
      tache: { type: "action", ok: aCoule, label: "Pousser à 150 Pa", faire: () => setBanc((e) => ({ ...e, id: "dentifrice", tau: 150, max: { ...e.max, dentifrice: Math.max(150, e.max?.dentifrice || 0) } })), consigne: "Augmente la contrainte jusqu’à ce que le dentifrice se mette à couler." },
    },
    {
      titre: "Pousser sans que ça coule",
      texte: "Reviens en arrière et applique au dentifrice une contrainte de 80 Pa : tu pousses bel et bien.",
      tache: {
        type: "qcm", q: "Que vaut le gradient de vitesse quand on pousse le dentifrice à 80 Pa ?",
        options: ["Zéro : il ne coule pas", "La moitié de celui obtenu à 160 Pa", "Il est très grand", "On ne peut pas pousser sans le faire couler"], bonne: 0,
        indice: "Règle τ sur 80 Pa et lis γ̇ en bas de la scène.",
        expl: <>γ̇ = 0 : le dentifrice se déforme un peu, comme un solide mou, puis plus rien ne bouge. Il ne coule qu’au-delà de sa <strong>contrainte seuil</strong> τ₀, ici 120{NB}Pa.</>,
      },
    },
    {
      titre: "Toute une plage au repos",
      texte: "Regarde la courbe d’écoulement que tu as dessinée : le trait rouge rassemble tout ce que tu as essayé sans que rien ne coule.",
      tache: {
        type: "qcm", q: "Sur la courbe d’écoulement, où se trouvent les contraintes qui ne font pas couler le dentifrice ?",
        options: ["Sur l’axe des τ, de 0 à τ₀", "En un seul point, à l’origine", "Sur l’axe des γ̇, avant le premier point", "Sur la courbe, après le seuil"], bonne: 0,
        indice: "Pas d’écoulement : que vaut γ̇ ? Où placer un point dont l’abscisse vaut zéro ?",
        expl: <>Toutes ces contraintes donnent γ̇ = 0 : elles s’empilent sur l’axe vertical, de 0 à τ₀.</>,
      },
    },
    {
      titre: "Épais ne veut pas dire « à seuil »",
      retenirTitre: "La contrainte seuil",
      retenir: <>
        <FSeuilImpose />
        {puces(<>Sous la <strong>contrainte seuil</strong> τ₀, le produit ne coule pas : γ̇ = 0.</>, <>Au-delà de τ₀, il coule.</>)}
      </>,
      texte: "Le miel est très visqueux. Pousse-le à peine (10 Pa), puis compare avec le dentifrice poussé de la même façon.",
      tache: {
        type: "qcm", q: "Lequel de ces deux produits possède une contrainte seuil ?",
        options: ["Le dentifrice seulement", "Le miel seulement, car il est très épais", "Les deux, car ils sont épais", "Aucun : tout finit par couler de la même façon"], bonne: 0,
        indice: "À 10 Pa, lequel a un gradient de vitesse différent de zéro, même petit ?",
        expl: <>Le miel coule, lentement, dès la plus faible poussée : il est visqueux mais <strong>sans seuil</strong>. Le dentifrice, lui, reste en place sur la brosse.</>,
      },
    },
    {
      titre: "Au viscosimètre, c’est l’inverse",
      texte: "L’appareil du TP, le viscosimètre Lamy RM 100+, ne pousse pas pour voir : il impose le gradient γ̇, donc il force le produit à couler, et il mesure la contrainte nécessaire. Fais varier γ̇.",
      tache: {
        type: "qcm", q: "Avec un gradient imposé d’au moins 1 s⁻¹, que voit-on des contraintes situées entre 0 et τ₀ ?",
        options: ["Rien : aucun point n’est mesuré là", "Tous les points, sur l’axe des τ", "Un seul point, exactement à τ₀", "Les points, mais avec un gradient négatif"], bonne: 0,
        indice: "Le produit est-il jamais au repos pendant la mesure ?",
        expl: <>L’appareil fait toujours couler le produit : la zone « au repos » n’apparaît jamais. La courbe est juste, mais il lui manque son début. Le seuil ne peut qu’être <strong>extrapolé</strong>.</>,
      },
    },
    {
      titre: "Prolonger la courbe jusqu’à l’axe",
      texte: <>Pour retrouver le seuil, on ajuste un modèle sur les points mesurés et on le prolonge jusqu’à γ̇ = 0. Un tableur propose par exemple une exponentielle : τ = {y0e} − {Ae}·e<sup>−{ke}·γ̇</sup> (τ en Pa). Affiche-la.</>,
      tache: {
        type: "num", q: "Seuil donné par ce modèle exponentiel", unite: "Pa", vrai: y0e - Ae, tol: 0.03, cs: 3, affiche: (v) => fmt(v, 0),
        calcul: () => [`Le seuil est la valeur du modèle pour γ̇ = 0. Or e⁰ = 1.`, `τ₀ = ${y0e} − ${Ae} × 1 = ${y0e - Ae} Pa.`],
        pieges: [[y0e, "Vous avez lu y₀ seul : c’est la valeur vers laquelle le modèle tend aux grands gradients. Calculez τ pour γ̇ = 0."], [y0e + Ae, "Attention au signe : on retranche A."]],
        expl: <>Le seuil est l’<strong>ordonnée à l’origine</strong> du modèle, c’est-à-dire sa valeur en γ̇ = 0 ({y0e - Ae}{NB}Pa), et non le premier nombre de la formule.</>,
        indice: "Remplace γ̇ par 0 dans la formule. Que vaut e⁰ ?",
      },
    },
    {
      titre: "Quatre modèles, quatre seuils ?",
      texte: "Affiche les quatre modèles sur les mêmes points et compare les seuils qu’ils donnent.",
      tache: {
        type: "qcm", q: "Que doit-on écrire dans un compte rendu ?",
        options: ["Un seuil apparent, extrapolé, avec le nom du modèle", "Le plus grand des quatre seuils, sans préciser", "La moyenne des quatre, au dixième de pascal près", "Aucun seuil : un modèle n’a pas le droit d’en donner un"], bonne: 0,
        indice: "Les modèles passent presque tous près des points, mais que valent leurs seuils ?",
        expl: <>Les seuils vont d’environ {fmt(Math.min(...MODELES.map((m) => AJUSTEMENTS[m.id].seuil)), 0)} à {fmt(Math.max(...MODELES.map((m) => AJUSTEMENTS[m.id].seuil)), 0)}{NB}Pa selon le modèle : il n’y a pas de mesure dans la zone où ils se séparent. On annonce un ordre de grandeur et le modèle utilisé.</>,
      },
    },
    {
      titre: "Le bilan",
      retenirTitre: "Lire un seuil au viscosimètre",
      retenir: <>
        <FExtrapole />
        {puces(<>Au viscosimètre, le seuil est <strong>extrapolé</strong> : c’est la valeur du modèle en γ̇ = 0.</>, <>Il <strong>dépend du modèle</strong> : on le précise.</>)}
      </>,
      texte: <>Pour savoir si un produit a un seuil, on <strong>impose la contrainte</strong> et on regarde s’il coule. Le viscosimètre impose le gradient : il ne donne qu’un seuil extrapolé. Passe au parcours 2 pour lire les autres rhéogrammes.</>,
    },
  ];
  const liste = parc === 1 ? etapesPousser : etapes;
  const etatP = parc === 1 ? guide1 : guide;

  const dernier = liste.length - 1;
  const finParcours = !!(etatP.reussies && etatP.reussies[dernier - 1]) || etatP.etape >= dernier;
  const fin = etatP.etape < dernier ? null : parc === 1
    ? <button type="button" style={styleBouton(true, "#16a34a")} onClick={() => setParc(2)}>Parcours 2 : lire un rhéogramme <Pic n="play"/></button>
    : <button type="button" style={styleBouton(true, "#16a34a")} onClick={() => setMode("explore")}>Passer à l’exploration <Pic n="play"/></button>;

  const panneauPousser = () => {
    const e = Math.min(guide1.etape, etapesPousser.length - 1);
    if (e === 1) return <FPlaqueDonnees quoi="tau" />;
    if (e === 2) return <FPlaqueDonnees quoi="gamma" />;
    if (e === 8 || e === 9) return <ComparaisonModeles choix={choix} setChoix={setChoix} valeurs={e === 9} />;
    const produits = e === 0 ? ["miel"] : e === 6 || e === 10 ? ["miel", "dentifrice"] : ["dentifrice"];
    return <Banc etat={banc} maj={setBanc} produits={produits} mode={e === 7 ? "gamma" : "tau"} courbe={e >= 3} />;
  };

  const panneauGuide = () => {
    const rang = Math.min(guide.etape, etapes.length - 1);
    if (rang === ETAPE_PARI) return (
      <div style={styleBoite}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Comment la viscosité va-t-elle évoluer ?</div>
        <PariDessine {...PARI} etat={pari} setEtat={setPari}/>
      </div>
    );
    const e = rang > ETAPE_PARI ? rang - 1 : rang; // les panneaux restent numérotés sans l'étape du pari
    if (e === 0) return <FCisaillement />;
    if (e === 1) return (
      <div>
        <FViscosimetre rot={gdVisco / 300} />
        <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>
          Gradient de vitesse réglé : γ̇ = <span style={{ color: KIT.txt }}>{gdVisco}{NB}s⁻¹</span>
          <input type="range" min={10} max={300} step={10} value={gdVisco} onChange={(ev) => setGdVisco(parseInt(ev.target.value, 10))} aria-label="Gradient de vitesse"
            style={{ width: "100%", display: "block", minHeight: 30, accentColor: "#0284c7" }} />
        </label>
        <LigneMesure nom="τ et η" valeur="affichés par l’appareil" />
      </div>
    );
    if (e >= 2 && e <= 5) {
      const ids = e === 2 ? ["glycerol"] : e === 3 ? ["glycerol", "shampooing"] : e === 4 ? ["glycerol", "shampooing", "fecule"] : ["glycerol", "shampooing", "fecule", "boue"];
      return <PanneauFluide ids={ids} sel={fluide} setSel={setFluide} gi={gi} setGi={setGi} viscosite={e >= 3} />;
    }
    if (e === 6) return <PanneauFluide ids={["mystere"]} sel="mystere" setSel={() => {}} gi={giX} setGi={setGiX} viscosite anonyme mesureEta={false} />;
    if (e === 8 || e === 9) return <PanneauRheometre avecA={e >= 9} />;
    return <PanneauPeintures retour={e >= 10} logX={logX} setLogX={setLogX} logY={logY} setLogY={setLogY} avecLog={e >= 7} />;
  };

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 21 }}>Courbes d’écoulement et de viscosité : lire un rhéogramme</h2>
        <BoutonsModes mode={mode} setMode={setMode} />
      </div>

      {mode === "guide" && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "flex-start", marginTop: 10 }}>
          <div style={{ flex: "2 1 420px", minWidth: 280, order: etroit ? 2 : 1 }}>{parc === 1 ? panneauPousser() : panneauGuide()}</div>
          <div style={{ flex: "1 1 300px", minWidth: 280, display: "flex", flexDirection: "column", gap: 10, order: etroit ? 1 : 2 }}>
            <div role="group" aria-label="Choix du parcours" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              {["1. Pousser et regarder", "2. Lire un rhéogramme"].map((l, k) => <button key={l} type="button" onClick={() => setParc(k + 1)} aria-pressed={parc === k + 1} style={{ ...stylePetitBouton(parc === k + 1, "#b45309"), minHeight: 40 }}>{l}</button>)}
            </div>
            <CarteParcours key={parc} rang={parc} total={2} etapes={liste} etat={etatP} setEtat={parc === 1 ? setGuide1 : setGuide} fin={fin} />
          </div>
        </div>
      )}

      {mode === "explore" && <ExplorationOnglets />}

      {mode === "defi" && (
        <div style={{ ...styleBoite, marginTop: 10 }}>
          <VoletDefi onValide={(ok) => noterDefi(ok)} />
          <SuiviDefi cle={`${SIM_ID}:defi.principal`} etat={suiviDefi} />
        </div>
      )}

      {(mode !== "guide" || finParcours) && (
        <div style={{ ...styleBoite, marginTop: 12 }}>
          <Section titre="Hypothèses de travail" ouvert={ouvHyp} onBascule={() => setOuvHyp((o) => !o)}>
            <Hypotheses />
          </Section>
        </div>
      )}
    </div>
  );
}
