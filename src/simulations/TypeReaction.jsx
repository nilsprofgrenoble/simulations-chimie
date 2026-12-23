import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./typeReactionModele";
import MolVivante from "./MolVivante";
import DeuxVues, { SchemaPapier } from "./DeuxVues";
import { SCENES } from "./typeReactionVivant";
import { SvgTypesCarte, SvgSitesCarte, SvgHydrogenationCarte } from "./TypeReactionSchemas";

// ====================================================
// SIM 354 — « Quel type de réaction, et où ça réagit ? » (première STL, SPCL, Chimie et développement durable : réactions de synthèse).
//  Idées : (1) le type d’une réaction se lit sur les structures (substitution, addition, élimination, acide-base) ; (2) un atome plus électronégatif polarise la liaison : δ+ sur le carbone, site électrophile ;
//  (3) le nucléophile (doublet non liant, charge négative) attaque le site électrophile : la flèche courbe part du doublet ; (4) hydrogénation = addition de H₂ avec un catalyseur.
//  Capacités visées (jamais affichées à l’élève) : déterminer le type d’une réaction ; identifier sites électrophiles et nucléophiles ; écrire l’équation d’une hydrogénation.
//  Modèle : typeReactionModele.js ; scènes : typeReactionVivant.js (molécules atome par atome, réactif à faire glisser). Mécanismes simplifiés (substitution en une étape).
// ====================================================
const VIO = '#6d28d9';
const SIM_ID = 354, CLE_GUIDE = 'type-reaction-guide-v1';
declarerDefis(SIM_ID, [['type', 'Déterminer le type d’une réaction'], ['sites', 'Repérer le nucléophile et le site électrophile']]);
const IDS = ['liaisons', 'sub', 'add', 'eli', 'ab', 'classer', 'polaire', 'nuc', 'fleche', 'hydrog', 'ecrire', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  liaisons: { r: 's1', liaisons: true }, sub: { r: 's2', liaisons: true }, add: { r: 'a1', liaisons: true }, eli: { r: 'e2', liaisons: true }, ab: { r: 'b1', liaisons: true }, classer: { r: 'e1' },
  polaire: { r: 's1', manip: false, lecture: false }, nuc: { r: 's1', sites: true, manip: false, lecture: false }, fleche: { r: 's1', sites: true, fleches: true, manip: false }, hydrog: { r: 'a3', liaisons: true }, ecrire: { r: 'a2', liaisons: true },
};
const TOUTES = M.IDR.map(r => [r, `${M.REACTIONS[r].reactifs.map(k => M.MOLS[k].sd).join(' + ')} → ${M.REACTIONS[r].produits.map(k => M.MOLS[k].sd).join(' + ')}`]);

function PanneauTR({ cfg, complet = false }) {
  const [r, setR] = useState(cfg.r), [liai, setLiai] = useState(complet ? true : !!cfg.liaisons), [sites, setSites] = useState(!!cfg.sites), [fl, setFl] = useState(!!cfg.fleches), [rep, setRep] = useState(null);
  const R = M.REACTIONS[r], def = SCENES[r], polaire = !!def.sites;
  const choisir = x => { setR(x); setRep(null); };
  return (
    <div style={{ overflowAnchor: 'none' }}>
      <DeuxVues mouvement={<MolVivante key={r} def={def} marquer={liai} sites={sites && polaire} fleches={fl && polaire} manipulable={complet || cfg.manip !== false} lecture={complet || cfg.lecture !== false} invite={cfg.invite}
        aria={`Réaction : ${M.equation(r)}. Réactifs dessinés atome par atome.`}/>}
        papier={<SchemaPapier reaction={r} liaisons={liai} sites={sites && polaire} fleches={fl && polaire} noms={complet || cfg.noms !== false} aria={`Réaction : ${M.equation(r)}.`} />} />
      <div style={{ textAlign: 'center', fontSize: 15, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>{M.equation(r)}</div>
      {complet && <div style={{ marginTop: 10 }}>
        <label htmlFor="tr-r" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Réaction étudiée</label>
        <select id="tr-r" value={r} onChange={e => choisir(e.target.value)} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
          {TOUTES.map(([x, e]) => <option key={x} value={x}>{e}</option>)}</select>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" aria-pressed={liai} onClick={() => setLiai(v => !v)} style={stylePetitBouton(liai, '#dc2626')}>Liaisons rompues et formées</button>
          {polaire && <button type="button" aria-pressed={sites} onClick={() => setSites(v => !v)} style={stylePetitBouton(sites, '#c2410c')}>Sites δ+ et δ−</button>}
          {polaire && <button type="button" aria-pressed={fl} onClick={() => setFl(v => !v)} style={stylePetitBouton(fl, VIO)}>Flèches de doublet</button>}</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginTop: 10 }}>Quel est le type de cette réaction ?</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{M.IDT.map(t => <button key={t} type="button" onClick={() => setRep(t)} aria-pressed={rep === t} style={{ ...stylePetitBouton(rep === t, '#334155'), minHeight: 44 }}>{M.TYPES[t]}</button>)}</div>
        {rep && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: rep === R.type ? '#15803d' : '#dc2626' }}>{rep === R.type ? `✓ Oui : ${M.TYPES[R.type]}. ` : `✗ Pas tout à fait. `}{rep === R.type ? R.bilan : M.REGLES[rep]}</div>}
      </div>}
    </div>);
}

export function SimulationTypeReaction() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('type');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const M_ETHANAL = Math.round(M.masseM('ethanal') * 100) / 100, N_H2 = 4.4 / M_ETHANAL;

  const ETAPES = [
    { id: 'liaisons', titre: 'Une réaction casse et forme des liaisons',
      texte: <>Dans une réaction de synthèse, des liaisons <strong>se cassent</strong> et d’autres <strong>se forment</strong>. Ici, l’ion hydroxyde HO⁻ réagit avec le 1-bromopropane : <strong>faites-le glisser</strong> jusqu’au carbone qui porte le brome, et regardez. La liaison qui se <strong>rompt</strong> est en rouge, celle qui se <strong>forme</strong> en vert. Les doublets non liants sont dessinés par un trait.</>,
      tache: { type: 'qcm', q: 'Quelle liaison est cassée dans le 1-bromopropane ?', options: ['la liaison carbone–brome', 'une liaison carbone–carbone', 'la liaison carbone–oxygène', 'toutes les liaisons de la molécule'], bonne: 0,
        expl: 'Seule la liaison C–Br se casse (en rouge). La liaison C–O qui se forme dans le propan-1-ol est en vert ; les liaisons C–C ne changent pas.', indice: 'Cherchez la liaison dessinée en rouge dans le réactif organique.' } },
    { id: 'sub', titre: 'La substitution',
      texte: <>Autre exemple : l’ion iodure I⁻ réagit avec le 1-bromopropane et donne le 1-iodopropane et l’ion bromure. L’atome d’iode <strong>remplace</strong> l’atome de brome : c’est une <strong>substitution</strong>. Elle a <strong>deux réactifs et deux produits</strong>.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui caractérise une substitution ?', options: ['un atome ou un groupe d’atomes est remplacé par un autre', 'deux réactifs donnent un seul produit', 'une liaison double apparaît', 'un ion H⁺ est transféré'], bonne: 0,
        expl: 'Dans une substitution, un groupe part et un autre prend sa place : ici I remplace Br. Un seul produit, c’est l’addition ; une liaison double qui apparaît, l’élimination ; un H⁺ transféré, l’acide-base.', indice: 'Regardez ce qui est devenu de l’atome de brome.' } },
    { id: 'add', titre: 'L’addition',
      texte: <>Le propène réagit avec le dihydrogène H₂ en présence de palladium sur charbon (Pd/C) : <strong>CH₃CH=CH₂ + H₂ → CH₃CH₂CH₃</strong>. Les deux réactifs s’<strong>additionnent</strong> en un seul produit. La liaison double C=C devient simple : <strong>amenez H₂</strong> dessus pour le voir.</>,
      tache: { type: 'qcm', q: 'Combien de produits donne une addition ?', options: ['un seul', 'deux', 'trois', 'autant que de réactifs'], bonne: 0,
        expl: 'Les atomes des deux réactifs se retrouvent tous dans le produit unique : c’est l’addition. Substitution et acide-base donnent deux produits, l’élimination en donne deux ou plus.', indice: 'Comptez les produits à droite de la flèche.' } },
    { id: 'eli', titre: 'L’élimination',
      texte: <>Chauffé en milieu acide (H⁺, catalyseur), le cyclohexanol donne le cyclohexène et de l’eau. Les atomes H et OH de deux carbones voisins <strong>partent</strong> : une petite molécule est <strong>éliminée</strong> et une liaison double C=C <strong>apparaît</strong> (en vert).</>,
      tache: { type: 'qcm', q: 'Quelle petite molécule est éliminée ?', options: ['l’eau H₂O', 'le dihydrogène H₂', 'le dioxygène O₂', 'le carbone C'], bonne: 0,
        expl: 'H et OH partent ensemble sous forme d’eau. Le cyclohexène a un H₂O de moins que le cyclohexanol, et une liaison double en plus.', indice: 'Comparez les formules C₆H₁₁OH et C₆H₁₀ : que manque-t-il ?' } },
    { id: 'ab', titre: 'La réaction acide-base',
      texte: <>L’acide éthanoïque CH₃COOH réagit avec l’ion hydroxyde HO⁻ : <strong>CH₃COOH + HO⁻ → CH₃COO⁻ + H₂O</strong>. On ne casse que la liaison O–H de l’acide : l’<strong>ion H⁺</strong> passe de l’acide à la base HO⁻.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui est transféré dans une réaction acide-base ?', options: ['un ion H⁺', 'un électron', 'un atome de carbone', 'un ion hydroxyde'], bonne: 0,
        expl: 'Le couple acide-base se définit par l’échange d’un ion H⁺ : l’acide le cède, la base le capte. Ici l’acide devient l’ion éthanoate et HO⁻ devient H₂O.', indice: 'Souvenez-vous de la définition d’un acide selon Brønsted.' } },
    { id: 'classer', titre: 'Classer une réaction', retenirTitre: 'À retenir : les 4 types de réaction', retenir: <><SvgTypesCarte/><ul style={ULS}><li>Compter <strong>réactifs et produits</strong>, repérer <strong>ce qui part</strong> et <strong>ce qui se forme</strong>.</li></ul></>,
      texte: <>La scène montre : <strong>CH₃CHBrCH₃ + HO⁻ → CH₃CH=CH₂ + H₂O + Br⁻</strong>. Deux réactifs, trois produits. Un alcène apparaît et les atomes H et Br ont quitté deux carbones voisins.</>,
      tache: { type: 'qcm', q: 'De quel type de réaction s’agit-il ?', options: ['une élimination', 'une substitution', 'une addition', 'une réaction acide-base'], bonne: 0,
        expl: 'Une liaison double C=C apparaît et H et Br sont éliminés (H est capté par HO⁻ qui forme H₂O). On ne remplace aucun groupe : ce n’est pas une substitution.', indice: 'Y a-t-il une liaison double dans un produit qui n’était pas dans le réactif organique ?' } },
    { id: 'polaire', titre: 'Pourquoi ça réagit ici ?',
      texte: <>Dans le 1-bromopropane, le brome est <strong>plus électronégatif</strong> que le carbone : il attire à lui les électrons de la liaison C–Br. Le brome porte une charge partielle <strong>négative</strong> (δ−) et le carbone une charge partielle <strong>positive</strong> (δ+).</>,
      tache: { type: 'qcm', q: 'Quel atome porte la charge partielle positive δ+ ?', options: ['le carbone lié au brome', 'l’atome de brome', 'l’oxygène de HO⁻', 'les trois atomes de carbone'], bonne: 0,
        expl: 'Le brome attire les électrons : il est δ−. Le carbone qui lui est lié, appauvri en électrons, est δ+. L’oxygène de HO⁻ n’est pas dans la molécule organique.', indice: 'L’atome le plus électronégatif attire les électrons et devient δ−.' } },
    { id: 'nuc', titre: 'Électrophile et nucléophile',
      texte: <>Le carbone δ+, pauvre en électrons, est un <strong>site électrophile</strong>. Face à lui, l’ion hydroxyde HO⁻ porte une <strong>charge négative</strong> et des <strong>doublets non liants</strong> : riche en électrons, c’est un <strong>nucléophile</strong>. Les deux sites sont indiqués sur la scène.</>,
      tache: { type: 'qcm', q: 'Quelle espèce est nucléophile ici ?', options: ['l’ion hydroxyde HO⁻', 'le 1-bromopropane', 'l’ion bromure Br⁻ formé', 'le carbone lié au brome'], bonne: 0,
        expl: 'HO⁻ est chargé négativement, avec des doublets non liants : il cède des électrons. Le carbone δ+ est électrophile : il en accepte. Br⁻ est le produit, pas le réactif attaquant.', indice: 'Le nucléophile est riche en électrons : cherchez la charge négative et les doublets.' } },
    { id: 'fleche', titre: 'La flèche courbe de doublet', retenirTitre: 'À retenir : nucléophile et électrophile', retenir: <><SvgSitesCarte/><ul style={ULS}><li><strong>Nucléophile</strong> : riche en électrons. <strong>Électrophile</strong> : pauvre en électrons (δ+).</li></ul></>,
      texte: <>Une <strong>flèche courbe</strong> représente le mouvement d’un doublet d’électrons. Première flèche : du doublet du nucléophile vers le site électrophile. Deuxième flèche : le doublet de la liaison C–Br passe sur le brome, qui part sous forme d’ion Br⁻.</>,
      tache: { type: 'qcm', q: 'D’où part la première flèche courbe ?', options: ['d’un doublet non liant de l’ion hydroxyde', 'du carbone δ+', 'de l’atome de brome', 'de la liaison C–C'], bonne: 0,
        expl: 'La flèche part de la source d’électrons : le doublet non liant de HO⁻ (nucléophile) et pointe vers le site électrophile, le carbone δ+.', indice: 'Une flèche de doublet part toujours d’une zone riche en électrons.' } },
    { id: 'hydrog', titre: 'L’hydrogénation',
      texte: <>La pentan-3-one, une <strong>cétone</strong>, est hydrogénée en présence de Pd/C. Le dihydrogène <strong>s’additionne</strong> sur la liaison double C=O (en rouge) : <strong>CH₃CH₂COCH₂CH₃ + H₂ → CH₃CH₂CH(OH)CH₂CH₃</strong>. Le catalyseur n’apparaît pas dans l’équation.</>,
      tache: { type: 'qcm', q: 'Quel produit obtient-on à partir d’une cétone ?', options: ['un alcool', 'un alcane', 'un acide carboxylique', 'un alcène'], bonne: 0,
        expl: 'Hydrogéner C=O donne C(H)–OH : un alcool. Un alcène donnerait un alcane, mais ici c’est une liaison C=O qui est hydrogénée.', indice: 'Regardez le groupe qui apparaît à la place de C=O dans le produit.' } },
    { id: 'ecrire', titre: 'Écrire l’équation et calculer', retenirTitre: 'À retenir : l’hydrogénation', retenir: <><SvgHydrogenationCarte/><ul style={ULS}><li>Une mole de H₂ s’ajoute par liaison double hydrogénée.</li></ul></>,
      texte: <>On hydrogène <strong>4,40 g d’éthanal</strong> CH₃CHO : <strong>CH₃CHO + H₂ → CH₃CH₂OH</strong>, avec un catalyseur Pd/C. Données : M(éthanal) = <strong>{nbs(M_ETHANAL, 2)} g/mol</strong>. Une mole de H₂ est consommée par mole d’éthanal.</>,
      tache: { type: 'num', q: 'Quelle quantité de dihydrogène faut-il pour hydrogéner tout l’éthanal, en mol (3 chiffres significatifs) ?', unite: 'mol', vrai: N_H2, tol: 0.03, affiche: v => nbs(v, 3), cs: 3, carnet: false,
        calcul: () => [`n(éthanal) = frac(4,40|${nbs(M_ETHANAL, 2)}) = ${nbs(N_H2, 3)} mol.`, 'D’après l’équation, n(H₂) = n(éthanal) : 0,100 mol.'],
        pieges: [[4.4 * M_ETHANAL, 'Vous avez multiplié : n = frac(m|M), et non m × M.'], [N_H2 * 2, 'Une seule mole de H₂ s’ajoute par mole d’éthanal (coefficient 1).']],
        expl: 'n = frac(m|M) = frac(4,40|44,06) ≈ 0,100 mol. Le coefficient de H₂ est 1 : même quantité de matière.', indice: 'n = frac(m|M), puis lisez le coefficient de H₂ dans l’équation.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez classer une réaction en <strong>substitution, addition, élimination ou acide-base</strong>, repérer le <strong>nucléophile</strong> et le <strong>site électrophile</strong>, et écrire l’équation d’une <strong>hydrogénation</strong>. Explorez maintenant les 8 réactions, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => { if (type === 'type') { const d = M.tirageType(); setDefi({ genre: 'type', d, choix: null, verifie: false }); } else { const d = M.tirageSites(); const uniques = [...new Set(d.autres)]; const opts = [d.elec, ...uniques.sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5); setDefi({ genre: 'sites', d, nuc: null, elec: null, opts, verifie: false }); } };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIO)}><Pic n="target"/>Défis</button>
    </span>);
  const verifier = () => {
    if (defi.genre === 'type') { const r = M.diagType(defi.d, defi.choix); setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); noterA(r.ok); }
    else { const mol = M.MOLS[M.REACTIONS[defi.d.r].nuc[0]].nom; const okN = defi.nuc === mol, okE = defi.elec === defi.d.elec, ok = okN && okE;
      setDefi(d => ({ ...d, verifie: true, ok, msg: ok ? 'Correct : le nucléophile est riche en électrons et attaque le site électrophile δ+.' : !okN ? 'Le nucléophile est l’espèce chargée négativement, avec des doublets non liants.' : 'Le site électrophile est l’atome pauvre en électrons : δ+ (lié à un atome plus électronégatif, ou H labile d’un acide).' })); noterB(ok); }
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="tr-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ ' : '✗ '}{defi.msg}</div>;
    if (defi.genre === 'type') {
      const d = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel est le type de cette réaction ?</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Équation : <strong>{M.equation(d.r)}</strong></div>
        <div style={{ display: 'grid', gap: 6 }}>{M.IDT.map(t => <button key={t} type="button" onClick={() => setDefi(x => ({ ...x, choix: t, verifie: false, corr: false }))} aria-pressed={defi.choix === t} style={{ ...stylePetitBouton(defi.choix === t, VIO), textAlign: 'left', minHeight: 44 }}>{M.TYPES[t]}</button>)}</div>
        <IndiceDefi cache={false}>Comptez les réactifs et les produits ; cherchez ce qui part (petite molécule, groupe, H⁺) et si une liaison double apparaît ou disparaît.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>C’est une <strong>{M.TYPES[d.type]}</strong> : {M.REGLES[d.type]} {M.REACTIONS[d.r].bilan}</div>}
      </div>);
    }
    const d = defi.d, reactifs = M.REACTIONS[d.r].reactifs.map(k => `${M.MOLS[k].nom}`);
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : nucléophile et site électrophile</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Réaction : <strong>{M.equation(d.r)}</strong></div>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Quel réactif est le nucléophile ?</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{reactifs.map(n => <button key={n} type="button" onClick={() => setDefi(x => ({ ...x, nuc: n, verifie: false, corr: false }))} aria-pressed={defi.nuc === n} style={{ ...stylePetitBouton(defi.nuc === n, VIO), minHeight: 44 }}>{n}</button>)}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '10px 0 4px' }}>Quel est le site électrophile ?</div>
      <div style={{ display: 'grid', gap: 6 }}>{defi.opts.map(o => <button key={o} type="button" onClick={() => setDefi(x => ({ ...x, elec: o, verifie: false, corr: false }))} aria-pressed={defi.elec === o} style={{ ...stylePetitBouton(defi.elec === o, VIO), textAlign: 'left', minHeight: 44 }}>{o}</button>)}</div>
      <IndiceDefi cache={false}>Le nucléophile est riche en électrons (charge négative, doublets non liants). Le site électrophile est pauvre en électrons : δ+.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Nucléophile : <strong>{d.nuc}</strong> ; site électrophile : <strong>{d.elec}</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Types</strong> : le type se lit sur les structures des réactifs et des produits ; les réactions de synthèse sont supposées totales (programme).</li>
      <li><strong>Dessins</strong> : tous les atomes sont représentés, à plat ; les angles et les longueurs ne sont pas ceux des molécules réelles. Les doublets non liants sont des traits.</li>
      <li><strong>Animation</strong> : elle montre quels atomes changent de partenaire, pas le trajet réel des molécules ; le catalyseur n’est pas dessiné.</li>
      <li><strong>Charges partielles</strong> : δ+ et δ− viennent de la différence d’électronégativité ; ce sont des charges partielles, pas des ions.</li>
      <li><strong>Mécanismes</strong> : la substitution est représentée en une seule étape avec deux flèches courbes ; l’élimination et l’hydrogénation ne sont pas détaillées (flèches seulement pour substitution et acide-base).</li>
      <li><strong>Choix du groupe partant</strong> : on suppose que le carbone lié au brome est attaqué par le nucléophile ; les autres sites possibles ne sont pas discutés.</li>
      <li><strong>Calculs</strong> : masses molaires arrondies à 0,01 g/mol ; hydrogénation supposée de stœchiométrie 1 pour 1 par liaison double ; rendements fictifs dans les exercices.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Quelle réaction n’a qu’un seul produit ? Quel est son type ?</li>
        <li>Dans la substitution du 1-bromopropane, que change l’iodure par rapport à l’hydroxyde ? Et le site électrophile ?</li>
        <li>Comparez le 2-bromopropane + HO⁻ et le 1-bromopropane + HO⁻ : l’un est une élimination, l’autre une substitution. Qu’est-ce qui change dans les produits ?</li>
        <li>Pour les trois hydrogénations, repérez la liaison double qui disparaît.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Substitution : un groupe en remplace un autre. Addition : deux réactifs, un seul produit. Élimination : une petite molécule part, C=C apparaît. Acide-base : H⁺ est transféré.</li>
        <li>Nucléophile : riche en électrons (doublet non liant, charge −). Électrophile : pauvre en électrons (δ+).</li>
        <li>La flèche courbe part du doublet du nucléophile vers le site électrophile.</li>
        <li>Hydrogénation : addition de H₂ sur C=C (alcane) ou C=O (alcool), avec un catalyseur.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .tr-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .tr-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .tr-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .tr-in { animation: tr-fondu 0.35s ease-out; } @keyframes tr-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Quel type de réaction, et où ça réagit ?</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Substitution, addition, élimination ou acide-base : lire une équation, puis voir qui attaque qui.</div>
      {!enExplore && <div className={`tr-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'type' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['type', 'Type de réaction'], ['sites', 'Nucléophile et électrophile']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIO)}>{l}</button>)}</div>}
          {enDefi && defi && <div style={{ marginTop: 10 }}><DeuxVues mouvement={<MolVivante key={defi.d.r} def={SCENES[defi.d.r]} manipulable={false} lecture={false} aria={`Réactifs de la réaction ${M.equation(defi.d.r)}.`}/>} papier={<SchemaPapier reaction={defi.d.r} noms={false} anim={false} aria={`Réaction : ${M.equation(defi.d.r)}.`} />} /></div>}
          {enGuide && cfg && <div className="tr-in" key="scene"><PanneauTR key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauTR cfg={{ r: 's1', liaisons: true }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
