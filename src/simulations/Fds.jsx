import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useRef } from "react";
import { useEtroit } from "./exploAnim";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./fdsModele";
import { SvgFdsCarte, SvgDl50Carte, SvgVlepCarte } from "./FdsSchemas";
import { Picto } from "./EtiquetteSchemas";
import { PRODUITS as PE, HTXT } from "./etiquetteModele";
const COUL_RUB = M.COUL_RUB;

// ====================================================
// SIM 361 — « La fiche de données de sécurité (FDS) » (première STL, SPCL, Chimie et développement durable : sécurité au laboratoire).
//  Idées : (1) la FDS a 16 rubriques, regroupées en cinq familles ; (2) on sait dans quelle rubrique chercher (dangers, secours, protection, toxicologie, élimination) ;
//  (3) DL50 : dose qui tue 50 % des animaux d’essai, en mg/kg ; plus elle est petite, plus le produit est toxique (même voie, même espèce) ; CL50 par inhalation ;
//  (4) VLEP : concentration limite dans l’air, moyenne sur 8 h et court terme sur 15 min, en ppm ou en mg/m³ (deux unités pour la même limite).
//  Capacités visées (jamais affichées à l’élève) : relever sur une FDS les données relatives à la toxicité ; analyser les consignes de sécurité.
//  Modèle : fdsModele.js. Valeurs de toxicité : ordres de grandeur d’après des fiches usuelles, annoncés dans les hypothèses.
// ====================================================
const ROUGE = '#b91c1c';
const SIM_ID = 361, CLE_GUIDE = 'fds-guide-v1';
declarerDefis(SIM_ID, [['rubrique', 'Trouver la bonne rubrique'], ['toxicite', 'Comparer deux toxicités']]);
const IDS = ['fds', 'danger', 'protection', 'tox', 'dl50', 'compare', 'voie', 'vlep', 'conclure', 'unites', 'env', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const DEF = {
  fds: { k: 'ethanol' }, danger: { k: 'dcm', rub: 2, focus: [2] }, protection: { k: 'methanol' }, tox: { k: 'dcm', rub: 11, focus: [11] }, dl50: { k: 'dcm', rub: 11, focus: [11] },
  compare: { comp: ['acetone', 'dcm'] }, voie: { k: 'dcm', rub: 11, focus: [11] }, vlep: { k: 'methanol', rub: 8, focus: [8] }, conclure: { k: 'dcm', rub: 8, focus: [8] },
  unites: { k: 'dcm', rub: 8, focus: [8] }, env: { k: 'cyclohexane', rub: 12, focus: [12, 13] },
};

// ---------- la fiche : seize rubriques, une seule ouverte à la fois ----------
// Échelle de toxicité : position de la DL50 du produit parmi les autres fiches (échelle logarithmique)
function EchelleDl50({ k }) {
  const val = M.FDS[k].dl50, tous = M.IDFDS.filter(x => M.FDS[x].dl50), L = v => 16 + (Math.log10(v) - 2.8) / (4.2 - 2.8) * 268;
  if (!val) return null;
  return (
    <svg role="img" aria-label={`Échelle de toxicité : la DL50 de ce produit est ${M.fmt(val)} mg/kg ; plus la DL50 est petite, plus le produit est toxique.`} viewBox="0 0 300 74" width="100%" style={{ display: 'block', maxWidth: 300, marginTop: 8 }}>
      <defs><linearGradient id="fd-ech" x1="0" x2="1"><stop offset="0" stopColor="#b91c1c"/><stop offset="0.5" stopColor="#f59e0b"/><stop offset="1" stopColor="#15803d"/></linearGradient></defs>
      <rect x="16" y="30" width="268" height="10" rx="5" fill="url(#fd-ech)"/>
      {tous.map(x => <circle key={x} cx={L(M.FDS[x].dl50)} cy="35" r={x === k ? 0 : 4} fill="#fff" stroke="#334155" strokeWidth="1.5"/>)}
      <circle cx={L(val)} cy="35" r="8" fill="#fff" stroke="#111827" strokeWidth="3"/>
      <text x={Math.min(Math.max(L(val), 40), 260)} y="22" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#111827">ce produit : {M.fmt(val)} mg/kg</text>
      <text x="16" y="62" fontSize="12.5" fontWeight="700" fill="#b91c1c">très toxique</text><text x="284" y="62" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#15803d">peu toxique</text>
    </svg>);
}
function ContenuRubrique({ k, n }) {
  const lignes = M.contenu(k, n);
  if (n === 2) {
    const P = PE[k];
    return (<div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '2px 0 6px' }}>{P.pictos.map(g => <Picto key={g} g={g} taille={64}/>)}</div>
      <div><span style={{ color: KIT.txt2 }}>Mention d’avertissement : </span><strong style={{ color: ROUGE }}>{P.mention}</strong></div>
      {P.h.map(h => <div key={h} style={{ marginTop: 3 }}><strong>{h.replace(/\+/g, ' + ')}</strong> <span>{HTXT[h][0]}</span></div>)}
    </div>);
  }
  return (<div>
    {lignes.map(([l, v], i) => <div key={i} style={{ marginTop: 3 }}>{l && <span style={{ color: KIT.txt2 }}>{l} : </span>}<strong style={{ fontWeight: 600 }}>{v}</strong></div>)}
    {n === 11 && <EchelleDl50 k={k}/>}
  </div>);
}
function Fiche({ k, rub, onRub, focus = [], ping = 0, large = false }) {
  const ouverte = rub || 0;
  const panneau = n => {
    const [, titre, trouve] = M.RUBRIQUES[n - 1];
    return (
      <div role="region" aria-label={`Contenu de la rubrique ${n}`} style={{ margin: large ? 0 : '2px 0 4px 6px', padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #fcd34d', fontSize: 14, lineHeight: 1.55, color: KIT.txt }}>
        <div style={{ fontWeight: 700 }}>Rubrique {n} : {titre}</div>
        <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '2px 0 6px', fontStyle: 'italic' }}>{M.QUESTION_RUB[n - 1]}</div>
        {M.DETAILLEES.includes(n)
          ? <ContenuRubrique k={k} n={n}/>
          : <div><span style={{ color: KIT.txt2 }}>On y trouve : </span>{trouve}.<div style={{ fontSize: 13, color: KIT.txt2, marginTop: 3 }}>Rubrique non détaillée dans cette simulation.</div></div>}
        {M.LIRE[n] && <div style={{ marginTop: 8, padding: '6px 8px', borderRadius: 6, background: '#ecfeff', border: '1px solid #67e8f9', fontSize: 13.5 }}><strong>Pour bien lire : </strong>{M.LIRE[n]}</div>}
      </div>);
  };
  const liste = M.RUBRIQUES.map(([n, titre, , fam]) => {
    const sel = ouverte === n, foc = focus.includes(n) || ping === n, c = COUL_RUB[fam], entete = n === 1 || M.RUBRIQUES[n - 2][3] !== fam;
    return (
      <div key={n} style={{ margin: '3px 0' }}>
        {entete && <div style={{ fontSize: 13, fontWeight: 800, color: c, margin: '8px 0 2px' }}>{M.FAMILLES_RUB[fam]}</div>}
        <button type="button" onClick={() => onRub(sel ? 0 : n)} aria-expanded={sel} aria-label={`Rubrique ${n} : ${titre}`}
          style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', minHeight: 40, textAlign: 'left', padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${sel ? c : '#e2e8f0'}`, borderLeft: `6px solid ${c}`,
            background: sel ? '#fff7ed' : '#fff', cursor: 'pointer', fontSize: 14, color: KIT.txt, outline: foc && !sel ? '2.5px dashed #f59e0b' : 'none', outlineOffset: 1 }}>
          <strong style={{ flex: '0 0 auto', minWidth: 22, color: c }}>{n}</strong><span style={{ flex: 1 }}>{M.courtRub(n)}</span><span aria-hidden style={{ color: KIT.txt2 }}>{large ? (sel ? '◀' : '▶') : (sel ? '▲' : '▼')}</span></button>
        {sel && !large && panneau(n)}
      </div>);
  });
  return (
    <div style={{ border: '3px solid #111827', borderRadius: 10, background: '#fff', padding: 8, maxWidth: large ? 900 : 640, margin: '0 auto' }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: KIT.txt2, letterSpacing: 0.4 }}>FICHE DE DONNÉES DE SÉCURITÉ</div>
      <div style={{ fontSize: 16, color: KIT.txt, margin: '2px 0 6px' }}><strong>{M.nomF(k)}</strong> <span style={{ color: KIT.txt2 }}>· {M.formF(k)}</span></div>
      {large
        ? <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.3fr)', gap: 14, alignItems: 'start' }}>
            <div>{liste}</div>
            <div style={{ position: 'sticky', top: 70, marginTop: 8 }}>{ouverte ? panneau(ouverte) : <div style={{ padding: '14px 12px', borderRadius: 8, border: '1.5px dashed #cbd5e1', color: KIT.txt2, fontSize: 14, lineHeight: 1.5 }}>Choisissez une rubrique dans la liste : son contenu s’affiche ici.</div>}</div>
          </div>
        : liste}
    </div>);
}

// ---------- extraits comparés : rubrique 11 de deux produits ----------
function Extraits({ ks }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, maxWidth: 640, margin: '0 auto' }}>
      {ks.map(k => (
        <div key={k} style={{ border: '3px solid #111827', borderRadius: 10, background: '#fff', padding: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: KIT.txt2 }}>FDS · rubrique 11</div>
          <div style={{ fontSize: 15, margin: '2px 0 4px', color: KIT.txt }}><strong>{M.nomF(k)}</strong> <span style={{ color: KIT.txt2 }}>· {M.formF(k)}</span></div>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{M.contenu(k, 11).map(([l, v]) => <div key={l}><span style={{ color: KIT.txt2 }}>{l} : </span><strong style={{ fontWeight: 600 }}>{v}</strong></div>)}</div>
        </div>))}
    </div>);
}

function PanneauFiche({ cfg, complet = false }) {
  const [k, setK] = useState(cfg.k), [rub, setRub] = useState(cfg.rub || 0), [sit, setSit] = useState(''), [ping, setPing] = useState(0);
  const racine = useRef(null), etroit = useEtroit(racine, 760);
  const choisirSit = v => {
    setSit(v);
    if (v === '') { setPing(0); return; }
    const n = M.SITUATIONS[Number(v)][1]; setRub(n); setPing(n);
    setTimeout(() => { const el = racine.current && racine.current.querySelector(`[aria-label="Contenu de la rubrique ${n}"]`); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 80);
  };
  const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
  const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      {complet && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, marginBottom: 10 }}>
        <div><label htmlFor="fd-k" style={lab}>1. Quelle fiche ?</label>
          <select id="fd-k" value={k} onChange={e => setK(e.target.value)} style={sty}>{M.IDFDS.map(x => <option key={x} value={x}>{M.nomF(x)} ({M.formF(x)})</option>)}</select></div>
        <div><label htmlFor="fd-sit" style={lab}>2. Vous cherchez une information : laquelle ?</label>
          <select id="fd-sit" value={sit} onChange={e => choisirSit(e.target.value)} style={sty}><option value="">Choisir une situation…</option>{M.SITUATIONS.map(([q], i) => <option key={q} value={i}>{q}</option>)}</select></div>
      </div>}
      {complet && sit !== '' && <div role="status" aria-live="polite" style={{ marginBottom: 8, fontSize: 14, fontWeight: 700, color: '#92400e' }}>→ Cherchez dans la rubrique {M.SITUATIONS[Number(sit)][1]} : {M.titreRub(M.SITUATIONS[Number(sit)][1]).toLowerCase()}.</div>}
      {complet && sit === '' && <div style={{ marginBottom: 8, fontSize: 13.5, color: KIT.txt2 }}>3. Ouvrez les rubriques de la fiche pour lire leur contenu. La couleur indique la famille de la rubrique.</div>}
      <Fiche k={k} rub={rub} onRub={n => { setRub(n); setPing(0); }} focus={cfg.focus} ping={ping} large={!etroit}/>
    </div>);
}

// ---------- convertisseur ppm ↔ mg/m³ (exploration seulement) ----------
function Convertisseur() {
  const [k, setK] = useState('dcm'), [ppm, setPpm] = useState(50);
  const Mm = M.MASSE_MOLAIRE[k], mg = M.ppmEnMg(ppm, Mm);
  const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
  return (
    <div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une même concentration dans l’air peut s’écrire en <strong>ppm</strong> (volume de gaz pour un million de volumes d’air) ou en <strong>mg/m³</strong> (masse de gaz par mètre cube d’air). Le passage de l’une à l’autre dépend de la masse molaire du gaz.</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
        <div><label htmlFor="cv-k" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Gaz ou vapeur</label>
          <select id="cv-k" value={k} onChange={e => setK(e.target.value)} style={sty}>{Object.keys(M.MASSE_MOLAIRE).map(x => <option key={x} value={x}>{M.nomF(x)}</option>)}</select></div>
        <div><label htmlFor="cv-ppm" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Concentration : {ppm} ppm</label>
          <input id="cv-ppm" type="range" min="1" max="1000" step="1" value={ppm} onChange={e => setPpm(Number(e.target.value))} style={{ width: '100%', minHeight: 44 }}/></div></div>
      <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
        <strong>{ppm} ppm</strong> de {M.nomF(k).toLowerCase()} (M = {String(Mm).replace('.', ',')} g/mol) correspondent à environ <strong>{Math.round(mg * 10) / 10 >= 100 ? Math.round(mg) : String(Math.round(mg * 10) / 10).replace('.', ',')} mg/m³</strong>.
        <div style={{ fontSize: 13, color: KIT.txt2 }}>Calcul : mg/m³ = ppm × M ÷ 24,0 (volume molaire d’un gaz à 20 °C sous 1 atm : 24,0 L/mol).</div></div>
    </div>);
}

export function SimulationFds() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('rubrique');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, conv: false, comp: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'fds', titre: 'Un document en seize rubriques',
      texte: <>La <strong>fiche de données de sécurité</strong> (<strong>FDS</strong>) accompagne chaque produit chimique : le fournisseur la rédige selon un plan imposé de <strong>16 rubriques</strong>, toujours dans le même ordre. Voici la fiche de l’éthanol : ouvrez les rubriques pour voir ce qu’elles contiennent. Cherchez celle qui dit quoi faire après une projection dans l’œil ou une ingestion.</>,
      tache: { type: 'qcm', q: 'Dans quelle rubrique trouve-t-on la conduite à tenir en cas d’accident (projection, ingestion…) ?', options: ['rubrique 4 : premiers secours', 'rubrique 9 : propriétés physiques et chimiques', 'rubrique 13 : élimination', 'rubrique 3 : composition'], bonne: 0,
        expl: 'La rubrique 4, « Premiers secours », indique que faire selon la voie d’exposition : inhalation, peau, yeux ou ingestion.', indice: 'Cherchez le mot « secours » dans les titres courts des rubriques.' } },
    { id: 'danger', titre: 'Les dangers du produit',
      texte: <>La rubrique <strong>2</strong>, « Identification des dangers », reprend ce que vous savez lire sur l’étiquette : le classement, les pictogrammes, la <strong>mention d’avertissement</strong> et les mentions H. Voici la fiche du dichlorométhane, déjà ouverte à la rubrique 2.</>,
      tache: { type: 'qcm', q: 'Quelle mention d’avertissement porte le dichlorométhane dans la rubrique 2 ?', options: ['Danger', 'Précaution', 'Attention', 'Vigilance'], bonne: 2,
        expl: 'La rubrique 2 indique « Attention » : le danger (H351, susceptible de provoquer le cancer) est moins immédiat que ceux des produits marqués « Danger ».', indice: 'Lisez la première ligne du contenu de la rubrique 2.' } },
    { id: 'protection', titre: 'Se protéger',
      texte: <>Avant de manipuler un produit, on cherche comment se protéger. La FDS du méthanol est ouverte : parcourez les rubriques <strong>7</strong> (manipulation et stockage) et <strong>8</strong> (contrôles de l’exposition et protection individuelle).</>,
      tache: { type: 'qcm', q: 'Dans quelle rubrique trouve-t-on les équipements de protection individuelle (gants, lunettes) à porter ?', options: ['rubrique 8 : protection individuelle', 'rubrique 4 : mesures de premiers secours', 'rubrique 12 : écologie', 'rubrique 14 : informations de transport'], bonne: 0,
        expl: 'La rubrique 8 donne les valeurs limites d’exposition et la protection individuelle. La rubrique 7 donne plutôt les précautions de manipulation et le stockage.', indice: 'Le titre court de la rubrique contient les mots « protection individuelle ».' } },
    { id: 'tox', titre: 'La toxicité : la rubrique 11', retenirTitre: 'À retenir : la FDS', retenir: <><SvgFdsCarte/><ul style={ULS}><li>Seize rubriques, toujours dans le même ordre : 1 à 3 identifier, 4 à 8 agir.</li></ul></>,
      texte: <>La <strong>toxicité</strong> d’un produit se lit dans la rubrique <strong>11</strong>, « Informations toxicologiques ». Pour la toxicité aiguë par ingestion, on y relève la <strong>DL50</strong>. Voici la fiche du dichlorométhane, ouverte à cette rubrique.</>,
      tache: { type: 'qcm', q: 'Quelle est la DL50 par voie orale du dichlorométhane indiquée dans la rubrique 11 ?', options: ['50 ppm sur 8 h', '178 mg/m³ sur 8 h', '1 600 mg/kg', 'n° CAS 75-09-2'], bonne: 2,
        expl: 'La rubrique 11 donne DL50 = 1 600 mg/kg (rat). 50 ppm et 178 mg/m³ sont des valeurs limites d’exposition (rubrique 8) ; 75-09-2 est le numéro CAS (rubrique 3).', indice: 'Une DL50 s’exprime en milligrammes par kilogramme (mg/kg).' } },
    { id: 'dl50', titre: 'Que veut dire DL50 ?',
      texte: <>La <strong>DL50</strong> est la <em>dose létale 50</em> : la dose de produit qui provoque la mort de <strong>50 %</strong> des animaux d’un lot d’essai. Elle s’exprime en milligrammes de produit <strong>par kilogramme</strong> de masse de l’animal. Ici, l’essai a été réalisé sur des rats, par ingestion.</>,
      tache: { type: 'qcm', q: 'Que signifie « DL50 = 1 600 mg/kg » ?', options: ['1 600 mg de produit par kg d’animal tuent la moitié des animaux', '1 600 mg de produit par litre d’air tuent tous les animaux exposés', '1 600 animaux sur 1 000 sont tués par une dose quelconque du produit', 'le produit est dangereux à partir de 1 600 kg dans le laboratoire'], bonne: 0,
        expl: 'La dose est rapportée à la masse de l’animal (mg/kg) : un animal deux fois plus lourd reçoit une dose deux fois plus grande pour le même effet.', indice: 'Regardez l’unité : mg de produit divisés par kg de masse corporelle.' } },
    { id: 'compare', titre: 'Comparer deux toxicités',
      texte: <>On compare deux produits d’après leur DL50 par ingestion chez le rat. Voici la rubrique 11 de l’acétone (propanone) et du dichlorométhane. Une <strong>petite</strong> DL50 signifie qu’une <strong>petite</strong> dose suffit à tuer la moitié des animaux.</>,
      tache: { type: 'qcm', q: 'Quel produit est le plus toxique par ingestion ?', options: ['l’acétone, car sa DL50 est la plus grande des deux', 'le dichlorométhane, car sa DL50 est la plus petite', 'ils sont aussi toxiques, la DL50 ne permet aucune comparaison', 'le dichlorométhane, car son nom est plus long et plus complexe'], bonne: 1,
        expl: 'La DL50 du dichlorométhane (1 600 mg/kg) est plus petite que celle de l’acétone (5 800 mg/kg) : il faut moins de produit pour tuer la moitié des animaux. La comparaison est valable pour la même voie et la même espèce.', indice: 'Plus la dose qui suffit est petite, plus le produit est toxique.' } },
    { id: 'voie', titre: 'DL50 ou CL50 ?', retenirTitre: 'À retenir : la DL50', retenir: <><SvgDl50Carte/><ul style={ULS}><li>DL50 petite : produit très toxique. CL50 : par inhalation.</li></ul></>,
      texte: <>La toxicité dépend de la <strong>voie d’exposition</strong> : ingestion, contact avec la peau, inhalation. Par ingestion, on donne une <strong>DL50</strong> (une dose, en mg/kg). Par inhalation, on donne une <strong>CL50</strong> (<em>concentration létale 50</em>) : la concentration de produit dans l’air qui tue la moitié des animaux pendant une durée donnée.</>,
      tache: { type: 'qcm', q: 'Pour quelle voie d’exposition donne-t-on une CL50 ?', options: ['l’inhalation', 'l’ingestion', 'le contact avec la peau', 'la projection dans les yeux'], bonne: 0,
        expl: 'La CL50 est une concentration dans l’air : elle concerne l’inhalation. La DL50 est une dose, donnée par ingestion ou par contact cutané.', indice: 'La CL50 est une concentration, le produit est dans l’air respiré.' } },
    { id: 'vlep', titre: 'Les valeurs limites d’exposition',
      texte: <>Dans l’air d’un laboratoire ou d’un atelier, on limite la concentration de produits dangereux. La rubrique <strong>8</strong> donne des <strong>VLEP</strong> : valeurs limites d’exposition professionnelle. Il y en a deux : une <strong>moyenne sur 8 heures</strong> (journée de travail) et une limite <strong>à court terme</strong> sur 15 minutes. Voici celles du méthanol.</>,
      tache: { type: 'qcm', q: 'Quelle est la VLEP (moyenne sur 8 h) du méthanol ?', options: ['200 ppm', '1 000 ppm', '260 ppm', '15 ppm'], bonne: 0,
        expl: 'VLEP 8 h : 200 ppm, soit 260 mg/m³. 1 000 ppm est la valeur à court terme (15 min) ; 260 est en mg/m³, pas en ppm.', indice: 'Cherchez la ligne « moyenne sur 8 h » et lisez la valeur exprimée en ppm.' } },
    { id: 'conclure', titre: 'Respecte-t-on la limite ?',
      texte: <>Une mesure dans l’air d’un atelier donne en moyenne <strong>65 ppm</strong> de dichlorométhane sur une journée de <strong>8 heures</strong>. Comparez cette moyenne à la VLEP de la rubrique 8 du dichlorométhane.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', options: ['la limite est dépassée : mieux ventiler ou travailler sous hotte', 'la limite est respectée, car 65 est inférieur à 100 : aucune action', 'la limite est respectée, car 65 mg/m³ est inférieur à 178 mg/m³', 'on ne peut rien conclure tant que l’on ne connaît pas la DL50'], bonne: 0,
        expl: 'La moyenne sur 8 h (65 ppm) dépasse la VLEP 8 h (50 ppm). La valeur de 100 ppm est la limite à court terme (15 min), qui ne concerne pas une moyenne sur la journée.', indice: 'Comparez deux valeurs de même type : une moyenne sur 8 h et une VLEP sur 8 h, toutes deux en ppm.' } },
    { id: 'unites', titre: 'ppm ou mg/m³ ?',
      texte: <>La rubrique 8 du dichlorométhane donne la VLEP sur 8 h sous deux formes : <strong>50 ppm</strong> et <strong>178 mg/m³</strong>. Ces deux unités mesurent la concentration dans l’air : l’une par un rapport de volumes (ppm), l’autre par une masse par volume d’air (mg/m³).</>,
      tache: { type: 'qcm', q: 'Que représentent ces deux valeurs ?', options: ['la même limite exprimée avec deux unités', 'deux limites différentes, il faut respecter la plus petite', 'une limite pour l’eau et une limite pour l’air', 'une limite à 8 h et une limite à court terme'], bonne: 0,
        expl: '50 ppm et 178 mg/m³ sont la même limite : on les compare à une mesure exprimée dans la même unité.', indice: 'La valeur 8 h est une seule limite ; seule l’unité change.' } },
    { id: 'env', titre: 'Environnement et élimination', retenirTitre: 'À retenir : la VLEP', retenir: <><SvgVlepCarte/><ul style={ULS}><li>VLEP : 8 h (moyenne) et court terme (15 min). ppm et mg/m³ : même limite.</li></ul></>,
      texte: <>Un produit qui reste dangereux après usage ne se jette pas à l’évier. La rubrique <strong>12</strong> décrit ses effets sur l’environnement (ici, pour le cyclohexane, très toxique pour les organismes aquatiques). Une autre rubrique dit comment l’éliminer : trouvez-la en ouvrant les rubriques.</>,
      tache: { type: 'qcm', q: 'Dans quelle rubrique lit-on comment éliminer le produit et son emballage ?', options: ['rubrique 13 : élimination', 'rubrique 12 : écologie', 'rubrique 15 : réglementation', 'rubrique 6 : dispersion accidentelle'], bonne: 0,
        expl: 'La rubrique 13, « Considérations relatives à l’élimination », indique la filière de traitement des déchets. La rubrique 12 décrit les effets sur l’environnement.', indice: 'Le mot à chercher dans le titre court est « élimination ».' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez <strong>retrouver une information</strong> dans une FDS : dangers (rubrique 2), secours (4), protection et limites d’exposition (8), toxicité (11), environnement et élimination (12 et 13). Vous savez lire une <strong>DL50</strong> (petite : très toxique), une <strong>CL50</strong> et une <strong>VLEP</strong> (8 h ou court terme, ppm ou mg/m³). Essayez maintenant l’exploration avec six fiches, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'rubrique' ? { genre: 'rubrique', d: M.tirageRubrique(), rep: null, verifie: false } : { genre: 'toxicite', d: M.tirageToxicite(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const verifier = () => {
    if (defi.rep === null || defi.rep === '') return;
    const r = defi.genre === 'rubrique' ? M.diagRubrique(defi.d, Number(defi.rep)) : M.diagToxicite(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'rubrique' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const aRep = defi && defi.rep !== null && defi.rep !== '';
  const voletDefi = defi && (() => {
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="fd-verif" onClick={verifier} disabled={!aRep} style={{ ...styleBouton(true, '#15803d'), opacity: aRep ? 1 : 0.5 }}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ ' : '✗ '}{defi.msg}</div>;
    const d = defi.d;
    if (defi.genre === 'rubrique') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : trouver la bonne rubrique</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Dans quelle rubrique de la FDS cherchez-vous <strong>{d.q}</strong> ?</div>
        <div style={{ display: 'grid', gap: 6 }}>{d.opts.map(o => <button key={o} type="button" onClick={() => setDefi(x => ({ ...x, rep: String(o), verifie: false, corr: false }))} aria-pressed={defi.rep === String(o)} style={{ ...stylePetitBouton(defi.rep === String(o), ROUGE), minHeight: 44, textAlign: 'left', justifyContent: 'flex-start' }}>rubrique {o} : {M.titreRub(o).toLowerCase()}</button>)}</div>
        <IndiceDefi cache={false}>Rappel des familles : 1 à 3 identifier le produit, 4 à 8 agir (secours, incendie, dispersion, stockage, protection), 9 et 10 propriétés, 11 à 13 toxicologie, écologie et élimination, 14 à 16 transport et textes.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>La rubrique {d.bonne} s’intitule « {M.titreRub(d.bonne)} » : on y trouve {M.RUBRIQUES[d.bonne - 1][2]}.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : comparer deux toxicités</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Voici la rubrique 11 de deux fiches. Quel produit est le plus toxique par ingestion ?</div>
      <Extraits ks={[d.a, d.b]}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{[d.a, d.b].map(k => <button key={k} type="button" onClick={() => setDefi(x => ({ ...x, rep: k, verifie: false, corr: false }))} aria-pressed={defi.rep === k} style={{ ...stylePetitBouton(defi.rep === k, ROUGE), minHeight: 44 }}>{M.nomF(k)}</button>)}</div>
      <IndiceDefi cache={false}>Comparez les deux DL50 : la plus petite correspond au produit le plus toxique (même voie, même espèce).</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.nomF(d.bonne)} : DL50 = {M.fmt(M.FDS[d.bonne].dl50)} mg/kg ; {M.nomF(d.bonne === d.a ? d.b : d.a)} : DL50 = {M.fmt(M.FDS[d.bonne === d.a ? d.b : d.a].dl50)} mg/kg. La plus petite DL50 désigne le produit le plus toxique.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Valeurs</strong> : les DL50 et les VLEP sont des ordres de grandeur d’après des fiches usuelles. Une vraie FDS peut donner d’autres valeurs selon le fournisseur et la date : lire toujours la fiche du flacon utilisé.</li>
      <li><strong>DL50</strong> : elle dépend de l’espèce (ici le rat), de la voie (ici l’ingestion) et du protocole d’essai. On ne compare que des DL50 de même voie et de même espèce. Le méthanol en est un exemple : sa DL50 chez le rat est élevée, alors qu’il est très toxique pour l’être humain.</li>
      <li><strong>Pas de DL50 ne veut pas dire sans danger</strong> : certaines fiches ne donnent pas toutes les valeurs, et la toxicité à long terme (cancer, organes) ne se lit pas sur la DL50.</li>
      <li><strong>VLEP</strong> : valeurs indicatives de la réglementation française ; la valeur à court terme (15 minutes) est plus haute que la moyenne sur 8 heures. Certaines fiches de cette simulation ne reprennent pas de VLEP.</li>
      <li><strong>Conversion ppm et mg/m³</strong> : calculée pour un gaz à 20 °C sous 1 atm (volume molaire de 24,0 L/mol) ; les valeurs des fiches sont arrondies.</li>
      <li><strong>Rubriques</strong> : seules dix rubriques sont détaillées ; les autres montrent seulement ce qu’on y trouve.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Dans la rubrique 11, quel produit a la plus petite DL50 ? Lequel a la plus grande ?</li>
        <li>Pour quels produits la rubrique 8 donne-t-elle une VLEP ? Que faut-il faire quand elle manque ?</li>
        <li>Comparez la rubrique 2 et la rubrique 7 d’une même fiche : qu’ont-elles en commun avec l’étiquette ?</li>
        <li>Avec le convertisseur, que devient la VLEP 8 h du dichlorométhane en mg/m³ ? Comparez avec la valeur de la fiche.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Une FDS a 16 rubriques toujours dans le même ordre : 1 à 3 identifier, 4 à 8 agir, 9 et 10 propriétés, 11 à 13 effets et élimination, 14 à 16 transport et textes.</li>
        <li>Rubrique 2 : dangers (comme l’étiquette). Rubrique 4 : secours. Rubrique 8 : VLEP et protection. Rubrique 11 : toxicité. Rubrique 13 : élimination.</li>
        <li>DL50 en mg/kg : plus elle est petite, plus le produit est toxique (même voie, même espèce). CL50 : par inhalation.</li>
        <li>VLEP : moyenne sur 8 h ou court terme (15 min), en ppm ou en mg/m³ (même limite).</li>
      </ul>)}
    </Section>);
  const tableauComp = (
    <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 14, width: '100%', color: KIT.txt }}>
      <thead><tr>{['Produit', 'DL50 orale (rat)', 'VLEP 8 h'].map(h => <th key={h} style={{ textAlign: 'left', padding: '4px 8px', borderBottom: `2px solid ${KIT.bord}`, fontSize: 13.5 }}>{h}</th>)}</tr></thead>
      <tbody>{M.IDFDS.map(k => <tr key={k}><td style={{ padding: '4px 8px', borderBottom: `1px solid ${KIT.bord}` }}>{M.nomF(k)}</td><td style={{ padding: '4px 8px', borderBottom: `1px solid ${KIT.bord}` }}>{M.FDS[k].dl50 ? `${M.fmt(M.FDS[k].dl50)} mg/kg` : 'non reprise'}</td><td style={{ padding: '4px 8px', borderBottom: `1px solid ${KIT.bord}` }}>{M.FDS[k].vlep ? M.vlepTexte(M.FDS[k].vlep.h8) : 'non reprise'}</td></tr>)}</tbody></table></div>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .fd-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .fd-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .fd-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .fd-in { animation: fd-fondu 0.35s ease-out; } @keyframes fd-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>La fiche de données de sécurité</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Les 16 rubriques d’une FDS : où trouver les dangers, les secours, la protection, la toxicité (DL50, CL50) et les valeurs limites d’exposition (VLEP).</div>
      {!enExplore && <div className={`fd-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'rubrique' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['rubrique', 'Trouver la bonne rubrique'], ['toxicite', 'Comparer deux toxicités']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="fd-in" key="scene">{cfg.comp ? <Extraits ks={cfg.comp}/> : <PanneauFiche key={idE} cfg={cfg}/>}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauFiche cfg={{ k: 'dcm' }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>
          <Section titre="Comparer les six produits" ouvert={ouv.comp} onBascule={() => setOuv(o => ({ ...o, comp: !o.comp }))}>{indicesProfond(tableauComp)}</Section>
          <Section titre="Convertir ppm et mg/m³" ouvert={ouv.conv} onBascule={() => setOuv(o => ({ ...o, conv: !o.conv }))}>{indicesProfond(<Convertisseur/>)}</Section>
          {aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
