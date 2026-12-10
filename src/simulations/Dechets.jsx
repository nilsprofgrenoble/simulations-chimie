import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./dechetsModele";
import { DechetsScene, EtiquetteD, Rubrique13 } from "./DechetsScene";
import { SvgEvierCarte, SvgConteneursCarte, SvgEliminerCarte } from "./DechetsSchemas";

// ====================================================
// SIM 363 — « Que faire d’un déchet ? » (première STL, SPCL, Chimie et développement durable : élimination des substances).
//  Idées : (1) un produit qui porte un pictogramme de danger ou P273 ne se rejette pas à l’évier ; (2) on trie selon la nature du produit : solvants non halogénés, halogénés, acides, bases, sels métalliques ;
//  (3) on ne mélange pas les filières (réaction vive, traitement plus lourd) ; (4) le mode d’élimination se lit dans la rubrique 13 de la FDS et le conseil P501 ; (5) le meilleur déchet est celui qu’on ne produit pas.
//  Capacité visée (jamais affichée à l’élève) : identifier et justifier le mode d’élimination d’une espèce chimique d’après les données de sécurité.
//  Modèle : dechetsModele.js. Scène animée : DechetsScene.jsx.
// ====================================================
const ROUGE = '#b91c1c';
const SIM_ID = 363, CLE_GUIDE = 'dechets-guide-v1';
declarerDefis(SIM_ID, [['bidon', 'Choisir le bon conteneur'], ['evier', 'À l’évier, ou pas ?']]);
const IDS = ['evier', 'evier2', 'ou', 'nonhalo', 'halo', 'acide', 'base', 'metaux', 'melange', 'reduire', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const DEF = {
  evier: { k: 'cyclohexane', choix: 'evier', demo: true, etiq: true, surligne: ['P273'], focus: ['evier'] },
  evier2: { k: 'nacl', choix: 'evier', demo: true, etiq: true, focus: ['evier'] },
  ou: { k: 'methanol', etiq: true },
  nonhalo: { k: 'acetone', etiq: true, focus: ['nonhalo', 'halo'] },
  halo: { k: 'dcm', etiq: true, focus: ['halo', 'nonhalo'] },
  acide: { k: 'hcl', etiq: true, focus: ['acides', 'bases'] },
  base: { k: 'soude', choix: 'acides', demo: true, focus: ['bases', 'acides'] },
  metaux: { k: 'kmno4', etiq: true, focus: ['metaux'] },
  melange: { k: 'dcm', choix: 'nonhalo', demo: true, focus: ['halo', 'nonhalo'] },
  reduire: { aucun: true },
};

// ---------- panneau du parcours : scène, étiquette, bouton « Verser » ----------
function PanneauDechet({ cfg }) {
  const [essai, setEssai] = useState(0);
  const r = essai > 0 && cfg.choix ? M.verser(cfg.k, cfg.choix) : null;
  return (
    <div>
      <DechetsScene k={cfg.k} choix={cfg.choix} essai={essai} focus={cfg.focus || []}/>
      {cfg.demo && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', margin: '8px 0' }}>
        <button type="button" id="dc-verser" onClick={() => setEssai(n => n + 1)} style={styleBouton(true, '#0369a1')}>▶ Verser le produit dans « {M.nomB(cfg.choix)} »</button>
        {r && <span role="status" aria-live="polite" style={{ fontSize: 14, fontWeight: 700, color: r.ok ? '#15803d' : '#b91c1c', lineHeight: 1.5 }}>{r.ok ? 'Rien d’anormal.' : r.msg.split('. Le bon')[0] + '.'}</span>}
      </div>}
      {cfg.etiq && <div style={{ marginTop: 8 }}><EtiquetteD k={cfg.k} surligne={cfg.surligne || []} compact/></div>}
    </div>);
}

// ---------- exploration : on trie soi-même ----------
function Exploration() {
  const [k, setK] = useState('hcl'), [choix, setChoix] = useState(null), [essai, setEssai] = useState(0), [journal, setJournal] = useState([]);
  const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
  const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
  const verse = b => { const r = M.verser(k, b); setChoix(b); setEssai(n => n + 1); setJournal(j => [{ k, b, ok: r.ok }, ...j].slice(0, 6)); };
  const r = choix && essai > 0 ? M.verser(k, choix) : null;
  return (
    <div>
      <style>{`.dc-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .dc-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>Choisissez un produit à éliminer, lisez son étiquette, puis cliquez sur le conteneur dans lequel vous le versez. La scène montre ce qui se passe, et la fiche indique ce que dit la rubrique 13.</div>
      <div className="dc-ex">
        <div>
          <DechetsScene k={k} choix={choix} essai={essai} onChoix={verse}/>
          <div role="status" aria-live="polite" style={{ minHeight: 44, margin: '8px 0', fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: r ? (r.ok ? '#15803d' : '#b91c1c') : KIT.txt2 }}>{r ? (r.ok ? '✓ ' : '✗ ') + r.msg : 'Cliquez sur un conteneur pour y verser le produit.'}</div>
          {r && <Rubrique13 k={k}/>}
        </div>
        <div>
          <div style={{ marginBottom: 8 }}><label htmlFor="dc-k" style={lab}>1. Quel produit à éliminer ?</label>
            <select id="dc-k" value={k} onChange={ev => { setK(ev.target.value); setChoix(null); setEssai(0); }} style={sty}>{M.DECHET_PRODUITS.map(x => <option key={x} value={x}>{M.nomD(x)}</option>)}</select></div>
          <div style={{ marginBottom: 8 }}><div style={lab}>2. Lisez l’étiquette du flacon</div><EtiquetteD k={k} compact/></div>
          {journal.length > 0 && <div style={{ ...styleBoite }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Vos derniers essais</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.6, color: KIT.txt }}>{journal.map((x, i) => <li key={i} style={{ color: x.ok ? '#15803d' : '#b91c1c' }}>{x.ok ? '✓' : '✗'} {M.nomD(x.k)} → {M.nomB(x.b)}</li>)}</ul>
            <button type="button" onClick={() => { setJournal([]); setChoix(null); setEssai(0); }} style={{ ...stylePetitBouton(false), marginTop: 6 }}><Pic n="refresh"/>Effacer</button>
          </div>}
        </div>
      </div>
    </div>);
}

export function SimulationDechets() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('bidon');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'evier', titre: 'Pas toujours à l’évier',
      texte: <>Un flacon de cyclohexane est presque vide. Il est tentant de le vider à l’évier. Appuyez sur « Verser le produit » pour voir ce que devient un tel rejet, puis lisez l’étiquette : une mention est surlignée.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne faut-il pas verser le cyclohexane à l’évier ?', options: ['son pictogramme flamme interdit tout contact du produit avec l’eau du réseau', 'pictogramme « environnement » et P273 : éviter le rejet dans l’environnement', 'il se mélange mal à l’eau, donc il finit par boucher les canalisations de l’évier', 'aucune raison : l’eau du réseau le dilue de toute façon, donc il ne pose pas de problème'], bonne: 1,
        expl: 'Le pictogramme « environnement » et le conseil P273 (« éviter le rejet dans l’environnement ») signalent un produit nocif pour la vie aquatique. Les eaux de l’évier rejoignent le réseau d’assainissement, puis le milieu naturel.', indice: 'Cherchez le pictogramme et le conseil qui parlent de l’environnement.' } },
    { id: 'evier2', titre: 'Quand l’évier est admis',
      texte: <>Voici maintenant une solution de chlorure de sodium à 9 g/L, très diluée. Appuyez sur « Verser le produit » et lisez son étiquette.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire du rejet de cette solution à l’évier ?', options: ['elle ne peut jamais y aller : toute solution de sel est polluante', 'toute solution aqueuse y va, quel que soit le pictogramme de son étiquette', 'elle doit aller dans le conteneur des acides, comme toute solution aqueuse', 'son étiquette ne porte aucun pictogramme : très diluée, elle peut y aller'], bonne: 3,
        expl: 'Aucun pictogramme de danger, aucune mention H ni P : cette solution très diluée peut être rejetée à l’évier, si le règlement du laboratoire l’autorise.', indice: 'Regardez ce que porte l’étiquette : y a-t-il un danger signalé ?' } },
    { id: 'ou', titre: 'Où lire le mode d’élimination ?', retenirTitre: 'À retenir : l’évier, ou pas ?', retenir: <><SvgEvierCarte/><ul style={ULS}><li>Le règlement du laboratoire décide en dernier.</li></ul></>,
      texte: <>Pour un produit qui ne va pas à l’évier, il faut savoir où l’envoyer. La <strong>fiche de données de sécurité (FDS)</strong> du fournisseur est découpée en 16 rubriques. Voici l’étiquette du méthanol : l’indication du mode d’élimination se trouve dans une de ces rubriques.</>,
      tache: { type: 'qcm', q: 'Dans quelle rubrique de la FDS trouve-t-on les considérations relatives à l’élimination ?', options: ['la rubrique 4, consacrée aux premiers secours', 'la rubrique 13, consacrée à l’élimination des déchets', 'la rubrique 2, consacrée à l’identification des dangers', 'la rubrique 8, consacrée au contrôle de l’exposition'], bonne: 1,
        expl: 'La rubrique 13 de la FDS donne les considérations relatives à l’élimination du produit et de son emballage. Sur l’étiquette, le conseil P501 renvoie aussi vers une installation agréée de traitement des déchets.', indice: 'Les rubriques sont numérotées de 1 à 16 ; l’élimination est l’une des dernières.' } },
    { id: 'nonhalo', titre: 'Les solvants non halogénés',
      texte: <>Un élève a utilisé de la propanone (CH₃COCH₃) pour rincer sa verrerie. Il doit maintenant l’éliminer. Un <strong>solvant halogéné</strong> est un solvant dont la molécule contient au moins un atome d’halogène : chlore, brome, fluor ou iode.</>,
      tache: { type: 'qcm', q: 'Dans quel conteneur verse-t-on la propanone usagée ?', options: ['solvants halogénés : c’est un solvant organique volatil', 'solvants non halogénés : aucun halogène dans sa molécule', 'évier : la propanone se mélange très bien à l’eau', 'acides : son étiquette porte un pictogramme de danger'], bonne: 1,
        expl: 'La formule CH₃COCH₃ ne contient que du carbone, de l’hydrogène et de l’oxygène : c’est un solvant non halogéné. Elle porte des pictogrammes de danger, donc pas d’évier, et ce n’est pas un acide.', indice: 'Relisez la formule : y a-t-il un atome de Cl, Br, F ou I ?' } },
    { id: 'halo', titre: 'Les solvants halogénés',
      texte: <>Voici maintenant du dichlorométhane (CH₂Cl₂), utilisé pour une extraction. Lisez sa formule.</>,
      tache: { type: 'qcm', q: 'Dans quel conteneur verse-t-on le dichlorométhane usagé ?', options: ['solvants non halogénés : c’est un liquide organique volatil', 'bases, car il contient du chlore comme les ions chlorure', 'solvants halogénés : sa molécule contient du chlore', 'évier : son étiquette ne porte qu’un petit pictogramme'], bonne: 2,
        expl: 'La formule CH₂Cl₂ contient deux atomes de chlore : c’est un solvant halogéné, à verser dans le conteneur prévu pour eux. Un pictogramme, même seul, interdit déjà l’évier.', indice: 'Un solvant halogéné est reconnaissable à sa formule.' } },
    { id: 'acide', titre: 'Acides et bases',
      texte: <>Voici de l’acide chlorhydrique concentré, devenu inutilisable (HCl en solution aqueuse). Son étiquette porte le pictogramme corrosion.</>,
      tache: { type: 'qcm', q: 'Dans quel conteneur verse-t-on cette solution d’acide chlorhydrique ?', options: ['solvants halogénés, car elle contient du chlore', 'évier : une dilution suffit à la rendre sans danger', 'bases, pour la neutraliser tout de suite dans le conteneur', 'acides : c’est une solution acide, sans solvant organique'], bonne: 3,
        expl: 'Une solution acide se verse dans le conteneur des acides. Verser un acide dans un conteneur de bases est une mauvaise idée, comme on va le voir.', indice: 'Pensez à la nature de la solution : acide, basique ou solvant ?' } },
    { id: 'base', titre: 'Ne pas mélanger acide et base',
      texte: <>Un élève a une solution d’hydroxyde de sodium à éliminer et verse par erreur dans le conteneur des acides. Appuyez sur « Verser le produit » et observez.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand on verse de la soude dans un conteneur d’acides ?', options: ['rien : les deux liquides se mélangent sans aucune réaction chimique', 'une réaction acide-base dégage de la chaleur et projette du liquide', 'le conteneur devient neutre, donc sans danger pour la suite du tri', 'la soude se transforme en un solvant organique, à traiter à part'], bonne: 1,
        expl: 'La réaction entre un acide et une base est exothermique : le mélange chauffe et peut projeter du liquide. On verse chaque produit dans son propre conteneur, jamais l’un dans l’autre.', indice: 'Rappelez-vous la réaction entre un acide et une base : est-elle exothermique ?' } },
    { id: 'metaux', titre: 'Les sels métalliques',
      texte: <>Voici une solution de permanganate de potassium (KMnO₄). Son étiquette porte le pictogramme « environnement » et le conseil P273, comme celle d’un autre sel, le nitrate d’argent.</>,
      tache: { type: 'qcm', q: 'Dans quel conteneur verse-t-on les solutions de permanganate de potassium ?', options: ['sels métalliques : ils polluent l’eau et se traitent à part', 'acides : le permanganate de potassium est un acide fort', 'solvants non halogénés : le permanganate est un oxydant organique', 'évier : les ions se dispersent dans l’eau du réseau'], bonne: 0,
        expl: 'Les ions de certains métaux (manganèse, argent…) polluent l’eau : le pictogramme environnement et P273 l’annoncent. On les collecte à part pour les traiter.', indice: 'Cherchez le pictogramme et le conseil qui parlent de l’environnement.' } },
    { id: 'melange', titre: 'Pourquoi trier ?', retenirTitre: 'À retenir : un produit, un conteneur', retenir: <><SvgConteneursCarte/></>,
      texte: <>Un élève verse du dichlorométhane dans le conteneur des solvants non halogénés. Appuyez sur « Verser le produit » : le contenu du conteneur ne peut plus suivre la même filière.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne mélange-t-on pas les solvants halogénés et non halogénés ?', options: ['ils réagissent violemment dès qu’on les met en contact l’un avec l’autre', 'ils se traitent différemment : le mélange suit la filière la plus lourde', 'ils n’ont aucune différence de traitement, mais le règlement l’impose', 'les non halogénés sont recyclés, les halogénés sont rejetés à l’évier'], bonne: 1,
        expl: 'Les deux types de solvants suivent des traitements différents ; le mélange doit être traité comme le plus contraignant, ce qui coûte plus cher et complique l’élimination. D’autres mélanges (acide et base, oxydant et solvant) sont en plus dangereux.', indice: 'Pensez au traitement de chaque filière par l’entreprise de collecte.' } },
    { id: 'reduire', titre: 'Le meilleur déchet',
      texte: <>Éliminer un déchet a un coût, pour l’environnement comme pour le laboratoire. Avant de choisir un conteneur, on peut se demander s’il fallait produire ce déchet.</>,
      tache: { type: 'qcm', q: 'Quelle pratique réduit le plus la quantité de déchets ?', options: ['préparer un grand volume de solution pour en avoir toujours en réserve', 'verser à l’évier les restes que l’on a dilués avec beaucoup d’eau', 'regrouper tous les restes dans un seul conteneur pour gagner de la place', 'préparer juste le volume de solution nécessaire à la manipulation'], bonne: 3,
        expl: 'Le déchet qui coûte le moins est celui qu’on ne produit pas : on prépare le juste volume, on réutilise un solvant propre quand c’est possible, puis on élimine ce qui reste par la bonne filière. Diluer pour jeter à l’évier ne supprime pas la pollution.', indice: 'Pensez à ce qui n’est pas utilisé et sera jeté.' } },
    { id: 'fin', titre: 'Le bilan', retenirTitre: 'À retenir : éliminer par la bonne filière', retenir: <><SvgEliminerCarte/></>,
      texte: <>Pour <strong>éliminer une espèce chimique</strong>, vous lisez son étiquette et sa formule : un pictogramme de danger ou P273 interdit l’évier ; la nature du produit (solvant halogéné ou non, acide, base, sel métallique) donne le conteneur ; la rubrique 13 de la FDS et P501 confirment. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'bidon' ? { genre: 'bidon', d: M.tirageBidon(), rep: null, verifie: false } : { genre: 'evier', d: M.tirageEvier(), rep: [], verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const basculer = id => setDefi(d => ({ ...d, rep: d.rep.includes(id) ? d.rep.filter(x => x !== id) : [...d.rep, id], verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'bidon' ? M.diagBidon(defi.d, defi.rep) : M.diagEvier(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'bidon' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="dc-verif" onClick={verifier} disabled={defi.genre === 'bidon' && !defi.rep} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ Bravo.' : '✗ Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'bidon') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir le bon conteneur</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Lisez l’étiquette, puis cliquez sur le conteneur dans lequel vous éliminez {M.nomD(d.k).toLowerCase()}.</div>
        <DechetsScene k={d.k} onChoix={b => setDefi(x => ({ ...x, rep: b, verifie: false, corr: false }))}/>
        <div style={{ margin: '8px 0' }}><EtiquetteD k={d.k} compact/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{defi.rep ? `Votre choix : ${M.nomB(defi.rep)}` : 'Cliquez sur un conteneur.'}</div>
        <IndiceDefi cache={false}>Pictogramme de danger ou P273 : pas d’évier. Sinon, lisez la formule : halogène (Cl, Br, F, I) ou non pour un solvant ; acide ou base pour une solution ; ion d’un métal polluant pour un sel.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagBidon(d, d.bonne).msg}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : à l’évier, ou pas ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Voici quatre flacons à éliminer. Cochez ceux dont le contenu <strong>peut être rejeté à l’évier</strong>. Il peut n’y en avoir aucun.</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 8 }}>
        {d.liste.map(k => { const a = defi.rep.includes(k); return (
          <div key={k}><EtiquetteD k={k} compact/>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 10px', marginTop: 4, borderRadius: 8, border: `1.5px solid ${a ? '#15803d' : KIT.bord}`, background: a ? '#f0fdf4' : '#fff', fontSize: 14, color: KIT.txt, cursor: 'pointer' }}>
              <input type="checkbox" checked={a} onChange={() => basculer(k)} style={{ width: 20, height: 20 }}/>Peut aller à l’évier</label></div>); })}
      </div>
      <IndiceDefi cache={false}>Cherchez un pictogramme de danger ou le conseil P273 sur chaque étiquette. Seule une étiquette sans aucun pictogramme laisse l’évier possible.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagEvier(d, d.bonnes).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Cinq conteneurs usuels</strong> : solvants non halogénés, solvants halogénés, acides, bases, sels métalliques, plus l’évier. Les filières réelles dépendent du règlement du laboratoire et de l’entreprise de collecte : toujours suivre les consignes de son établissement.</li>
      <li><strong>Évier</strong> : réservé ici aux solutions sans pictogramme, très diluées. En pratique, certaines solutions peu dangereuses sont aussi admises après neutralisation ; ce n’est pas traité ici.</li>
      <li><strong>Rubrique 13</strong> : les phrases affichées sont écrites pour la simulation, dans l’esprit des fiches usuelles ; une vraie FDS précise la filière et le code déchet.</li>
      <li><strong>Mélanges</strong> : les effets montrés (chaleur, projections, filière plus lourde) sont qualitatifs ; la réaction entre un acide et une base est exothermique, et un oxydant comme le permanganate peut réagir vivement avec un solvant organique.</li>
      <li><strong>Hors du sujet</strong> : la neutralisation avant rejet, le recyclage et le traitement des gaz ne sont pas traités. Les classements des produits sont des ordres de grandeur pédagogiques, à vérifier sur la fiche du fournisseur.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Quels produits peut-on verser à l’évier ? Qu’ont-ils de commun sur leur étiquette ?</li>
        <li>Versez de l’acide dans le conteneur des bases, puis la soude dans celui des acides : que se passe-t-il ?</li>
        <li>Quel produit change de conteneur selon qu’il contient du chlore ou non ?</li>
        <li>Pourquoi le permanganate de potassium ne va-t-il pas avec les solvants ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un pictogramme de danger ou P273 : pas d’évier.</li>
        <li>On trie selon la nature : solvants non halogénés, solvants halogénés (Cl, Br, F, I), acides, bases, sels métalliques.</li>
        <li>On ne mélange pas les filières.</li>
        <li>Mode d’élimination : rubrique 13 de la FDS, conseil P501. Le meilleur déchet est celui qu’on ne produit pas.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  const avecPanneau = enGuide && cfg && !cfg.aucun;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .dc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .dc-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .dc-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .dc-in { animation: dc-fondu 0.35s ease-out; } @keyframes dc-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Que faire d’un déchet ?</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Évier ou conteneur ? Lire l’étiquette et la formule d’un produit pour choisir comment l’éliminer.</div>
      {!enExplore && <div className={`dc-l1${avecPanneau || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'bidon' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['bidon', 'Choisir le conteneur'], ['evier', 'À l’évier, ou pas ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {avecPanneau && <div className="dc-in" key={idE}><PanneauDechet cfg={cfg}/></div>}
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
