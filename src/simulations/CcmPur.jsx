import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import { Seg, useLecture } from "./exploAnim";
import * as M from "./ccmPurModele";
import { PlaqueScene } from "./CcmPurScene";
import { SvgPrincipeCcmCarte, SvgRfCarte, SvgEluantCarte, SvgPureteCarte } from "./CcmPurSchemas";

// ====================================================
// SIM 368 — « La CCM et la pureté d’un produit » (première STL, SPCL, Chimie et développement durable : synthèses chimiques, séparation et purification).
//  Idées : (1) la CCM sépare les espèces d’un mélange : l’éluant monte par capillarité sur la plaque de silice (polaire) ; (2) rapport frontal Rf = d / D ;
//  (3) l’éluant plus polaire entraîne davantage les espèces ; l’espèce polaire est retenue par la silice ; (4) comparaison avec des références ;
//  (5) une seule tache est compatible avec un produit pur mais ne le prouve pas : on change d’éluant.
//  Capacités visées (jamais affichées) : expliquer le principe de la CCM ; effectuer une CCM et interpréter les chromatogrammes ; commenter la pureté d’un produit à l’aide d’une CCM.
//  Modèle : ccmPurModele.js. Scène : CcmPurScene.jsx. Composés A, B, C fictifs, éluants arrondis, annoncés dans les hypothèses.
// ====================================================
const VIOLET = '#7e22ce';
const SIM_ID = 368, CLE_GUIDE = 'ccmpur-guide-v1';
declarerDefis(SIM_ID, [['eluant', 'Choisir l’éluant'], ['conclusion', 'Que conclure ?']]);
const IDS = ['principe', 'depot', 'migration', 'rf', 'eluant', 'silice', 'reference', 'purete', 'limite', 'fin'];
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const TFIN = 5;
const MEL = [{ nom: 'mélange', especes: ['A', 'B', 'C'] }];
const DEF = {
  principe: { lanes: MEL, eluant: 'h50', av: 0, etiquettes: ['plaque', 'depot'] },
  depot: { lanes: MEL, eluant: 'h50', av: 0, etiquettes: ['depot', 'eluant', 'cuve'] },
  migration: { lanes: MEL, eluant: 'h50', mig: true, etiquettes: ['depot', 'front', 'cuve'] },
  rf: { lanes: MEL, eluant: 'h50', av: 1, mesure: true, etiquettes: ['depot', 'front'] },
  eluant: { lanes: MEL, eluant: 'heptane', av: 1, ctrlEluant: true, etiquettes: ['depot', 'front'] },
  silice: { lanes: MEL, eluant: 'h50', av: 1, ctrlEluant: true, etiquettes: ['plaque'] },
  reference: { lanes: [{ nom: 'brut', especes: ['A', 'B'] }, { nom: 'réf. A', especes: ['A'] }, { nom: 'réf. B', especes: ['B'] }], eluant: 'h50', av: 1, etiquettes: [] },
  purete: { lanes: [{ nom: 'brut', especes: ['A'] }, { nom: 'réf. A', especes: ['A'] }], eluant: 'h50', av: 1, etiquettes: [] },
  limite: { lanes: [{ nom: 'brut', especes: ['A', 'B'] }, { nom: 'réf. A', especes: ['A'] }], eluant: 'acetone', av: 1, ctrlEluant: ['acetone', 'h50', 'h80'], etiquettes: [] },
  fin: { lanes: MEL, eluant: 'h50', av: 1, etiquettes: [] },
};
const nomEl = id => M.ELUANTS[id].nom;

function Panneau({ cfg, idE }) {
  const [eluant, setEluant] = useState(cfg.eluant), [sel, setSel] = useState({ lane: 0, espece: 'B' });
  const L = useLecture(TFIN, false);
  const av = cfg.mig ? L.t / TFIN : cfg.av;
  const liste = Array.isArray(cfg.ctrlEluant) ? cfg.ctrlEluant : M.ORDRE_ELUANTS;
  return (
    <div key={idE}>
      <PlaqueScene eluant={eluant} lanes={cfg.lanes} avance={av} etiquettes={cfg.etiquettes} mesure={cfg.mesure ? sel : null} focus={cfg.mesure ? sel : null}
        onSpot={cfg.mesure ? (lane, espece) => setSel({ lane, espece }) : null}/>
      {cfg.mig && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" onClick={L.demarrer} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}><Pic n="play"/>{L.touche ? 'Rejouer l’élution' : 'Lancer l’élution'}</button></div>}
      {cfg.mesure && <div style={{ ...lbl, marginTop: 8 }}>Cliquez sur une tache pour mesurer d et lire son rapport frontal.</div>}
      {cfg.ctrlEluant && <div style={{ marginTop: 8 }}><Seg label="Éluant" valeur={eluant} options={liste.map(s => [s, nomEl(s)])} onChange={setEluant}/></div>}
    </div>);
}

// ---------- exploration ----------
const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
const ECHANT = {
  mel: { nom: 'Un mélange de A, B et C', lanes: [{ nom: 'mélange', especes: ['A', 'B', 'C'] }, { nom: 'A', especes: ['A'] }, { nom: 'B', especes: ['B'] }, { nom: 'C', especes: ['C'] }] },
  impur: { nom: 'Un produit brut contenant A et B, avec la référence A', lanes: [{ nom: 'brut', especes: ['A', 'B'] }, { nom: 'réf. A', especes: ['A'] }] },
  pur: { nom: 'Un produit brut qui ne contient que A, avec la référence A', lanes: [{ nom: 'brut', especes: ['A'] }, { nom: 'réf. A', especes: ['A'] }] },
};
function Exploration() {
  const [el, setEl] = useState('h50'), [ech, setEch] = useState('mel'), [sel, setSel] = useState({ lane: 0, espece: 'A' });
  const L = useLecture(TFIN, true);
  const E = ECHANT[ech], av = L.t / TFIN;
  const lane = Math.min(sel.lane, E.lanes.length - 1), cible = E.lanes[lane].especes.includes(sel.espece) ? { lane, espece: sel.espece } : { lane, espece: E.lanes[lane].especes[0] };
  const q = M.qualite(['A', 'B', 'C'], el);
  return (
    <div>
      <style>{`.cc-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .cc-ex { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>La plaque de silice est dans la cuve : l’éluant monte et entraîne les espèces. Choisissez l’éluant et l’échantillon, lancez l’élution, puis cliquez sur une tache pour mesurer son rapport frontal.</div>
      <div className="cc-ex">
        <div>
          <PlaqueScene eluant={el} lanes={E.lanes} avance={av} etiquettes={['depot', 'front']} mesure={cible} focus={cible} onSpot={(l, e) => setSel({ lane: l, espece: e })}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" onClick={L.demarrer} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}><Pic n="play"/>Lancer l’élution</button>
            <button type="button" onClick={L.reset} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Remettre à zéro</button></div>
        </div>
        <div>
          <div style={{ display: 'grid', gap: 8, marginBottom: 10 }}>
            <div><label htmlFor="cc-e" style={lab}>Éluant</label>
              <select id="cc-e" value={el} onChange={ev => setEl(ev.target.value)} style={sty}>{M.ORDRE_ELUANTS.map(s => <option key={s} value={s}>{nomEl(s)}</option>)}</select></div>
            <div><label htmlFor="cc-p" style={lab}>Échantillon</label>
              <select id="cc-p" value={ech} onChange={ev => { setEch(ev.target.value); setSel({ lane: 0, espece: 'A' }); L.reset(); }} style={sty}>{Object.entries(ECHANT).map(([k, v]) => <option key={k} value={k}>{v.nom}</option>)}</select></div>
          </div>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <div style={{ fontWeight: 800, color: KIT.txt2, marginBottom: 2 }}>Rapports frontaux avec cet éluant</div>
            {['A', 'B', 'C'].map(c => <div key={c}>{c} ({M.COMPOSES[c].coulNom}) : Rf = <strong>{M.nb(M.RfDe(c, el), 2)}</strong></div>)}
            <div style={{ marginTop: 4, color: q.bien ? '#15803d' : KIT.txt2 }}>{q.bien ? 'Les trois espèces sont bien séparées.' : q.r[2] > 0.9 ? 'Les taches montent presque jusqu’au front : l’éluant est trop polaire.' : q.r[0] < 0.1 ? 'Les taches restent près de la ligne de dépôt : l’éluant est trop peu polaire.' : 'Deux taches sont trop proches pour être bien distinguées.'}</div>
          </div>
        </div>
      </div>
    </div>);
}

// ---------- défis : plaque montrée après vérification ----------
const POLAR = () => 'A est peu polaire, B moyennement polaire, C très polaire.';
export function SimulationCcmPur() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('eluant');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'principe', titre: 'Séparer les espèces d’un mélange',
      texte: <>La <strong>chromatographie sur couche mince</strong> (CCM) sépare les espèces d’un mélange. On dépose une goutte de l’échantillon sur une <strong>plaque</strong> recouverte de silice, puis on place la plaque dans une cuve contenant un peu de liquide, l’<strong>éluant</strong>. Ici, le mélange contient trois espèces colorées A, B et C, déposées au même endroit.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui fait monter l’éluant le long de la plaque ?', options: ['une pompe branchée sur la cuve qui aspire le liquide', 'le chauffage de la cuve, qui fait monter la vapeur', 'la capillarité dans la couche de silice', 'la gravité, qui tire le liquide vers le haut'], bonne: 2,
        expl: 'La silice est une couche poreuse : l’éluant y monte spontanément par capillarité, sans pompe ni chauffage, et entraîne les espèces avec lui.', indice: 'Pensez à un papier absorbant dont le bas trempe dans l’eau.' } },
    { id: 'depot', titre: 'Où faire le dépôt ?', retenirTitre: 'La CCM', retenir: <><SvgPrincipeCcmCarte/></>,
      texte: <>On trace au crayon, près du bas de la plaque, la <strong>ligne de dépôt</strong>, et on y dépose l’échantillon. On verse ensuite l’éluant dans la cuve, sur une faible hauteur.</>,
      tache: { type: 'qcm', q: 'Où doit être le niveau de l’éluant par rapport à la ligne de dépôt ?', options: ['sous la ligne de dépôt, pour ne pas dissoudre l’échantillon dans la cuve', 'au-dessus de la ligne de dépôt, pour que l’éluant recouvre l’échantillon', 'exactement au niveau de la ligne de dépôt', 'peu importe, l’éluant monte de toute façon'], bonne: 0,
        expl: 'Si le dépôt trempait dans l’éluant, il se dissoudrait dans la cuve et rien ne migrerait sur la plaque : l’éluant doit rester sous la ligne de dépôt.', indice: 'Où doit rester l’échantillon pour migrer sur la plaque ?' } },
    { id: 'migration', titre: 'L’élution',
      texte: <>On ferme la cuve et on lance l’<strong>élution</strong> : l’éluant monte, atteint la ligne de dépôt, puis entraîne les espèces. Elles ne montent pas toutes aussi vite. Cliquez sur « Lancer l’élution ». On sort la plaque quand le <strong>front de l’éluant</strong> approche du haut, et on le marque au crayon aussitôt.</>,
      tache: { type: 'qcm', q: 'Pourquoi ferme-t-on la cuve pendant l’élution ?', options: ['pour que l’éluant ne s’évapore pas : l’atmosphère de la cuve est saturée', 'pour que la plaque reste au chaud pendant la montée de l’éluant', 'pour que l’éluant monte plus vite que sous une atmosphère ouverte', 'pour empêcher la lumière d’atteindre les espèces colorées'], bonne: 0,
        expl: 'Dans une cuve fermée, l’air est saturé de vapeur d’éluant : l’éluant ne s’évapore pas de la plaque et le front monte régulièrement.', indice: 'Que fait un liquide volatil dans un récipient ouvert ?' } },
    { id: 'rf', titre: 'Le rapport frontal', 
      texte: <>La plaque est sortie : le front de l’éluant est à <strong>D</strong> de la ligne de dépôt, et chaque tache est à une distance <strong>d</strong> de cette ligne. Le <strong>rapport frontal</strong> d’une espèce, noté Rf, est le quotient de d par D. Cliquez sur les taches pour mesurer d et lire Rf.</>,
      tache: { type: 'qcm', q: 'Pourquoi le rapport frontal est-il toujours compris entre 0 et 1 ?', options: ['parce qu’on le divise toujours par une grandeur plus petite que lui', 'parce qu’une espèce ne peut pas dépasser le front : d < D', 'parce que Rf se mesure avec une unité particulière', 'parce que la plaque mesure toujours moins de 10 cm'], bonne: 1,
        expl: 'Les espèces sont entraînées par l’éluant : elles ne peuvent pas dépasser son front, donc d est inférieure ou égale à D. Rf est un rapport de deux longueurs, sans unité.', indice: 'Peut-on trouver une tache au-dessus du front ?' } },
    { id: 'eluant', titre: 'Le choix de l’éluant', retenirTitre: 'Rapport frontal', retenir: <><SvgRfCarte/></>,
      texte: <>L’éluant est un liquide de <strong>polarité</strong> variable. On commence avec l’heptane, un éluant très peu polaire, puis on le remplace par des éluants de plus en plus polaires avec le sélecteur. Regardez comment les taches se répartissent sur la plaque.</>,
      tache: { type: 'qcm', q: 'Avec l’heptane, les trois taches restent presque sur la ligne de dépôt. Que faire ?', options: ['utiliser un éluant encore moins polaire, comme le pentane ou l’hexane', 'prendre une plaque plus courte pour gagner du temps', 'utiliser un éluant plus polaire, qui entraîne les espèces', 'déposer moins d’échantillon sur la plaque'], bonne: 2,
        expl: 'Un éluant plus polaire entraîne davantage les espèces polaires : les taches montent plus haut et se répartissent mieux sur la plaque. S’il est trop polaire, elles montent toutes près du front.', indice: 'Comparez les éluants avec le sélecteur : que se passe-t-il quand sa polarité augmente ?' } },
    { id: 'silice', titre: 'Qui est retenu ?', retenirTitre: 'Choisir l’éluant', retenir: <><SvgEluantCarte/></>,
      texte: <>La silice est <strong>polaire</strong> : elle retient les espèces polaires. L’éluant, lui, les entraîne. Chaque espèce est donc partagée entre la plaque, qui la retient, et l’éluant, qui l’emporte. Ici, C est la plus polaire des trois espèces, et A la moins polaire.</>,
      tache: { type: 'qcm', q: 'Pourquoi C monte-t-elle moins haut que A, avec un même éluant ?', options: ['C est davantage retenue par la silice polaire', 'C est plus légère que A, donc moins entraînée', 'C est moins soluble dans tous les éluants possibles', 'C est déposée plus bas que A sur la plaque'], bonne: 0,
        expl: 'Les espèces polaires, comme C, sont retenues par la silice polaire : elles migrent peu, avec un Rf faible. Les espèces peu polaires, comme A, sont davantage entraînées par l’éluant.', indice: 'La silice est polaire : quelle espèce retient-elle le mieux ?' } },
    { id: 'reference', titre: 'Comparer avec des références',
      texte: <>Pour identifier les espèces d’un produit, on dépose à côté de lui des <strong>références</strong> : des espèces connues. Dans les mêmes conditions (même plaque, même éluant), une même espèce migre à la même hauteur. Voici un produit brut et deux références, A et B.</>,
      tache: { type: 'qcm', q: 'Que montre la voie du produit brut ?', options: ['qu’il est pur, car sa tache principale correspond à A', 'qu’il ne contient ni A ni B, car ses taches sont plus hautes', 'que A et B sont une même espèce, car elles migrent pareil', 'qu’il contient A et B : deux taches à la hauteur des références'], bonne: 3,
        expl: 'Chaque tache du brut est à la hauteur d’une référence : il contient A et B. Il n’est donc pas constitué d’une seule espèce.', indice: 'Comparez la hauteur de chaque tache du brut avec celle des références.' } },
    { id: 'purete', titre: 'Un produit pur ?',
      texte: <>On a obtenu A par une synthèse, puis on l’a purifié. On réalise une CCM du produit avec la référence A. Le chromatogramme ne montre qu’<strong>une seule tache</strong>, à la hauteur de la référence.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire du produit ?', options: ['il est certainement pur : aucune autre espèce n’existe dans le produit analysé', 'il contient seulement des impuretés, sans le produit attendu', 'une seule espèce détectée avec cet éluant : compatible avec un produit pur', 'ce n’est pas A, car la tache n’est pas au même endroit que celle de A'], bonne: 2,
        expl: 'Une seule tache à la hauteur de la référence est compatible avec un produit pur, mais ne le prouve pas.', indice: 'Peut-on être sûr qu’il n’y a rien d’autre sur la plaque ?' } },
    { id: 'limite', titre: 'Les limites de la CCM', retenirTitre: 'Lire une CCM', retenir: <><SvgPureteCarte/></>,
      texte: <>Un brut contient A et B, mais avec l’acétone leurs taches sont presque confondues. Changez d’éluant avec le sélecteur pour comparer. Deux espèces peuvent avoir des Rf proches, ou une impureté peut être trop peu abondante pour être vue.</>,
      tache: { type: 'qcm', q: 'Que faire pour mieux s’assurer de la pureté d’un produit ?', options: ['refaire la CCM sur la même plaque avec le même éluant, pour confirmer', 'mesurer la hauteur de la tache : plus elle est haute, plus le produit est pur', 'déposer l’échantillon plus bas sur la plaque, près du bord', 'refaire la CCM avec un autre éluant, puis mesurer la température de fusion'], bonne: 3,
        expl: 'Avec un autre éluant, deux espèces qui migraient ensemble peuvent se séparer. On ajoute d’autres contrôles, comme la température de fusion.', indice: 'Pour séparer deux taches voisines, que modifie-t-on ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>La <strong>CCM</strong> sépare les espèces d’un mélange : elles migrent plus ou moins haut selon leur polarité, celle de l’éluant et celle de la silice. Le <strong>rapport frontal</strong> Rf, quotient de d par D, caractérise une espèce dans des conditions données. Une tache unique est compatible avec un produit pur, sans le prouver : on change d’éluant et on contrôle autrement, par exemple par la température de fusion. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'eluant' ? { genre: 'eluant', d: M.tirageEluant(), rep: null, verifie: false } : { genre: 'conclusion', d: M.tirageConclusion(), rep: null, verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIOLET)}><Pic n="target"/>Défis</button>
    </span>);
  const repondre = r => setDefi(x => ({ ...x, rep: r, verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'eluant' ? M.diagEluant(defi.d, defi.rep) : M.diagConclusion(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'eluant' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button onClick={verifier} disabled={defi.rep == null} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Bravo. ${defi.msg}` : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'eluant') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir l’éluant</div>
        <div style={{ ...lbl, marginBottom: 8 }}>On veut séparer trois espèces A, B et C sur une plaque de silice. {POLAR()} Cliquez sur un éluant pour voir la plaque obtenue, puis choisissez celui qui sépare bien les trois taches. Un seul convient.</div>
        <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(s => <button key={s} type="button" onClick={() => repondre(s)} aria-pressed={defi.rep === s} style={{ ...stylePetitBouton(defi.rep === s, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{nomEl(s)[0].toUpperCase() + nomEl(s).slice(1)}</button>)}</div>
        {defi.rep && <PlaqueScene eluant={defi.rep} lanes={MEL} table={d.table} etiquettes={['depot', 'front']}/>}
        <IndiceDefi cache={false}>Un bon éluant place les trois taches à des hauteurs bien distinctes, sans qu’elles restent sur la ligne de dépôt ni qu’elles collent au front.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagEluant(d, defi.rep).msg}</div>}
      </div>);
    }
    const S = M.SCEN[d.k];
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : que conclure ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On a synthétisé le produit A. Voici la CCM du produit brut avec la référence A (éluant : {nomEl(d.el)}). Que peut-on conclure ?</div>
      <PlaqueScene eluant={d.el} lanes={S.lanes.map(([nom, especes]) => ({ nom, especes }))} etiquettes={['depot', 'front']}/>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.options.map(k => <button key={k} type="button" onClick={() => repondre(k)} aria-pressed={defi.rep === k} style={{ ...stylePetitBouton(defi.rep === k, '#0369a1'), minHeight: 44, textAlign: 'left' }}>{M.CONCLUS[k]}</button>)}</div>
      <IndiceDefi cache={false}>Comparez le nombre de taches du brut et leur hauteur avec celle de la référence A.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagConclusion(d, d.k).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Espèces fictives</strong> : A, B et C n’existent pas ; leurs polarités (de 0 à 1) sont des valeurs pédagogiques. Elles sont supposées colorées, donc visibles sans révélation (en vrai, on utilise souvent une lampe UV ou un révélateur).</li>
      <li><strong>Phase stationnaire</strong> : silice, polaire. Plaque de 6 cm, ligne de dépôt à 1 cm du bas, front arrêté à 5 cm : l’éluant parcourt D = 4,0 cm.</li>
      <li><strong>Rapport frontal</strong> : calculé par un modèle simple, Rf décroissant quand la polarité de l’espèce augmente et croissant quand celle de l’éluant augmente (fonction logistique). Ce n’est pas une loi exacte : seuls les ordres de grandeur et les tendances sont à retenir.</li>
      <li><strong>Éluants</strong> : heptane (très peu polaire), mélanges heptane et acétone (80 / 20 et 50 / 50), acétone ; polarités arrondies. Conditions supposées reproductibles : même température, cuve saturée.</li>
      <li><strong>Négligé</strong> : étalement des taches, traînées, quantité déposée, interaction entre espèces. Les taches sont figurées par un point.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec chaque éluant, quelles sont les valeurs de Rf de A, B et C ? Quel éluant sépare le mieux les trois espèces ?</li>
        <li>Pourquoi C monte-t-elle toujours moins haut que A ?</li>
        <li>Dans l’acétone, A et B sont-elles faciles à distinguer ? Et avec un autre éluant ?</li>
        <li>Pour l’échantillon « brut ne contenant que A », peut-on affirmer qu’il est pur ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>La CCM sépare les espèces : plus une espèce est polaire, plus la silice la retient, et plus elle monte peu. Un éluant plus polaire entraîne davantage les espèces.</li>
        <li>Rf, quotient de d par D, est sans unité et compris entre 0 et 1. Même plaque, même éluant : une même espèce a le même Rf.</li>
        <li>Plusieurs taches : mélange. Une tache unique : compatible avec un produit pur, sans le prouver. On change d’éluant pour confirmer.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cc-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .cc-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .cc-in { animation: cc-fondu-in 0.35s ease-out; } @keyframes cc-fondu-in { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>La CCM et la pureté d’un produit</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Séparer les espèces, mesurer un rapport frontal, commenter la pureté.</div>
      {!enExplore && <div className={`cc-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'eluant' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['eluant', 'Choisir l’éluant'], ['conclusion', 'Que conclure ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIOLET)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="cc-in" key={idE}><Panneau cfg={cfg} idE={idE}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
