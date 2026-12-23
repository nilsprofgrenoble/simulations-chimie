import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as A from "./aciditeModele";
import MolVivante from "./MolVivante";
import DeuxVues, { SchemaPapier } from "./DeuxVues";
import { SCENES } from "./aciditeVivant";
import { SvgLabileCarte, SvgMesomerieCarte, SvgFlechesAcideCarte } from "./AciditeSchemas";

// ====================================================
// SIM 356 — « Hydrogène labile et acidité » (première STL, SPCL, Chimie et développement durable : réactions de synthèse).
//  Idées : (1) l’H labile est celui du groupe O–H (liaison polarisée) des alcools et des acides carboxyliques ; (2) en le cédant sous forme H⁺, l’espèce donne sa base conjuguée ;
//  (3) la base conjuguée d’un acide carboxylique est stabilisée par mésomérie (deux formes, charge sur deux O), pas celle d’un alcool : l’acide carboxylique est plus acide ;
//  (4) mécanisme d’un acide carboxylique avec HO⁻ ou un ion alcoolate : deux flèches courbes (doublet de la base vers H, liaison O–H vers O).
//  Capacités visées (jamais affichées à l’élève) : identifier l’H labile ; comparer les acidités par la mésomérie ; représenter par des flèches courbes la réaction d’un acide carboxylique avec HO⁻ ou un alcoolate.
//  Modèle : aciditeModele.js ; scènes : aciditeVivant.js (molécules atome par atome). pKa : ordres de grandeur annoncés dans les hypothèses.
// ====================================================
const VIO = '#6d28d9';
const SIM_ID = 356, CLE_GUIDE = 'acidite-guide-v1';
declarerDefis(SIM_ID, [['labile', 'Identifier l’hydrogène labile'], ['acidite', 'Comparer deux acidités']]);
const IDS = ['labile', 'acide', 'cede', 'carbox', 'meso', 'compare', 'pourquoi', 'base', 'fleche1', 'fleche2', 'alcoolate', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const DEF = {
  labile: { r: 'v_ethanol' }, acide: { r: 'v_propac' }, cede: { r: 'dis1', lia: true }, carbox: { r: 'dis2', lia: true }, meso: { r: 'm1', fleches: true }, compare: { r: 'c1' }, pourquoi: { r: 'c4' },
  base: { r: 'b1', lia: true }, fleche1: { r: 'b1', fleches: true, manip: false }, fleche2: { r: 'b1', fleches: true }, alcoolate: { r: 'b2', fleches: true },
};
const OPTIONS = [
  ['Perdre H⁺ : la base conjuguée', [['dis1', 'éthanol → éthanolate + H⁺'], ['dis2', 'acide propanoïque → propanoate + H⁺']]],
  ['Mésomérie de l’ion propanoate', [['m1', 'deux formes mésomères']]],
  ['Acide carboxylique + base', [['b1', 'avec l’ion hydroxyde HO⁻'], ['b2', 'avec l’ion éthanolate']]],
  ['Comparer deux acidités', [['c1', 'éthanol ou acide propanoïque'], ['c2', 'propan-2-ol ou acide éthanoïque'], ['c3', 'éthanol ou acide éthanoïque'], ['c4', 'les deux bases conjuguées']]],
  ['Une molécule : le H labile', [['v_ethanol', 'éthanol'], ['v_propanol', 'propan-2-ol'], ['v_propac', 'acide propanoïque'], ['v_ethac', 'acide éthanoïque']]],
];
const nomR = r => A.REACTIONS[r].titre || A.REACTIONS[r].reactifs.map(k => A.MOLS[k].nom).join(' ou ');

function PanneauAC({ cfg, complet = false }) {
  const [r, setR] = useState(cfg.r), [fl, setFl] = useState(cfg.fleches !== false), [lia, setLia] = useState(!!cfg.lia);
  const R = A.REACTIONS[r], pk = [...new Set([...R.reactifs, ...R.produits])].filter(k => A.MOLS[k].pka);
  const choisir = x => setR(x);
  const vue = r[0] === 'v' || r[0] === 'c';
  return (
    <div style={{ overflowAnchor: 'none' }}>
      <DeuxVues mouvement={<MolVivante key={r} def={SCENES[r]} fleches={fl && !!SCENES[r].fleches} marquer={lia && (!!R.cassees || r === 'm1')} lecture={!vue} manipulable={!vue && cfg.manip !== false}
        invite={r[0] === 'b' ? 'À vous : faites glisser la base entourée jusqu’à l’atome qu’elle capte.' : undefined}
        aria={`Schéma : ${nomR(r)}. Molécules dessinées atome par atome.`}/>}
        papier={<SchemaPapier modele={A} reaction={r} fleches={fl && !!R.fleches} liaisons={lia && !!R.cassees} noms={complet || cfg.noms !== false} aria={`Schéma : ${nomR(r)}. ${R.bilan || ''}`} />} />
      {R.titre && <div style={{ ...lbl, fontWeight: 700, marginTop: 6, textAlign: 'center' }}>{R.titre}</div>}
      {complet && <div style={{ marginTop: 10 }}>
        <label htmlFor="ac-r" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Que voulez-vous observer ?</label>
        <select id="ac-r" value={r} onChange={e => choisir(e.target.value)} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
          {OPTIONS.map(([g, l]) => <optgroup key={g} label={g}>{l.map(([x, e]) => <option key={x} value={x}>{e}</option>)}</optgroup>)}</select>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          {R.cassees && <button type="button" aria-pressed={lia} onClick={() => setLia(v => !v)} style={stylePetitBouton(lia, '#c2410c')}>Liaison O–H du H labile</button>}
          {R.fleches && <button type="button" aria-pressed={fl} onClick={() => setFl(v => !v)} style={stylePetitBouton(fl, VIO)}>Flèches courbes</button>}</div>
        <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>La liaison O–H marquée est celle du H labile ; les flèches courbes existent pour la mésomérie et pour les réactions acide + base.</div>
        {R.bilan && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: '#334155' }}>{R.bilan}</div>}
        {pk.length > 0 && <div style={{ ...styleBoite, marginTop: 8 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt, marginBottom: 2 }}>pKa (ordres de grandeur) : plus il est petit, plus l’acide est fort</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>{pk.map(k => <li key={k}>{A.MOLS[k].nom} : pKa voisin de {String(A.MOLS[k].pka).replace('.', ',')}</li>)}</ul></div>}
      </div>}
    </div>);
}

export function SimulationAcidite() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('labile');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'labile', titre: 'Un hydrogène qui peut partir',
      texte: <>Un atome d’hydrogène est dit <strong>labile</strong> quand il peut être cédé sous forme d’ion H⁺. C’est le cas d’un H lié à un atome très électronégatif comme l’oxygène. Dans le groupe O–H de l’éthanol CH₃CH₂OH, l’oxygène attire les électrons de la liaison : elle est <strong>polarisée</strong> (O porte une charge partielle δ−, H une charge partielle δ+). Les H liés à un carbone ne sont pas labiles : la liaison C–H est presque non polarisée.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’atome H du groupe O–H de l’éthanol est-il labile ?', options: ['la liaison O–H est polarisée : O est plus électronégatif que H', 'il est lié à un atome de carbone de la chaîne carbonée', 'la liaison O–H est une liaison double, donc plus fragile', 'l’oxygène porte une charge négative qui chasse l’atome H'], bonne: 0,
        expl: 'O est plus électronégatif que H : le doublet de la liaison est attiré vers O, H porte une charge partielle δ+ et peut partir sous forme H⁺.', indice: 'Comparez l’électronégativité de O et de H : où est attiré le doublet de la liaison ?' } },
    { id: 'acide', titre: 'Dans un acide carboxylique',
      texte: <>Un <strong>acide carboxylique</strong> R–COOH possède lui aussi un groupe O–H : l’atome H de ce groupe est son seul H labile. Voici l’acide propanoïque CH₃CH₂COOH, dont la molécule contient 6 atomes H.</>,
      tache: { type: 'qcm', q: 'Combien d’atomes H labiles l’acide propanoïque possède-t-il ?', options: ['un seul, celui du groupe O–H', 'six, tous les H de la molécule', 'cinq, ceux des groupes CH₂ et CH₃', 'deux, ceux du groupe CH₂'], bonne: 0,
        expl: 'Seul le H du groupe O–H est labile. Les 5 autres H sont liés à des carbones (CH₃ et CH₂) : leurs liaisons C–H ne sont pas polarisées.', indice: 'Cherchez les H liés à l’oxygène.' } },
    { id: 'cede', titre: 'Perdre H⁺ : la base conjuguée', retenirTitre: 'À retenir : l’hydrogène labile', retenir: <><SvgLabileCarte/><ul style={ULS}><li>H labile : H du groupe O–H, lié à O très électronégatif.</li></ul></>,
      texte: <>Quand l’éthanol cède son H labile sous forme de H⁺, le doublet de la liaison O–H <strong>reste sur l’oxygène</strong>. Il reste l’ion <strong>éthanolate</strong>, chargé négativement : c’est la <strong>base conjuguée</strong> de l’éthanol.</>,
      tache: { type: 'qcm', q: 'Quelle est la base conjuguée de l’éthanol CH₃CH₂OH ?', options: ['CH₃CH₂O⁻', 'CH₃CH₂OH₂⁺', 'CH₃CH₂⁻', 'CH₃CHO'], bonne: 0,
        expl: 'Base conjuguée = l’acide moins H⁺ : CH₃CH₂OH − H⁺ = CH₃CH₂O⁻.', indice: 'Retirez H⁺ à la formule : que devient la charge ?' } },
    { id: 'carbox', titre: 'La base conjuguée d’un acide carboxylique',
      texte: <>L’acide propanoïque fait de même : il cède son H labile et il reste l’ion <strong>propanoate</strong> CH₃CH₂COO⁻, sa base conjuguée. La liaison O–H qui se rompt est marquée sur le schéma.</>,
      tache: { type: 'qcm', q: 'Quelle équation traduit la perte de H⁺ par l’acide propanoïque ?', options: ['CH₃CH₂COOH → CH₃CH₂COO⁻ + H⁺', 'CH₃CH₂COOH → CH₃CH₂COO⁻ + H⁻', 'CH₃CH₂COOH + H⁺ → CH₃CH₂COO⁻', 'CH₃CH₂COOH → CH₃CH₂CO⁺ + HO⁻'], bonne: 0,
        expl: 'Les atomes et les charges sont conservés : 0 = (−1) + (+1).', indice: 'Vérifiez que la somme des charges est la même de chaque côté.' } },
    { id: 'meso', titre: 'La charge de l’ion propanoate',
      texte: <>Dans l’ion propanoate, la charge – n’est pas figée sur un seul oxygène. Le doublet de l’oxygène chargé peut former une liaison C=O pendant que le doublet de l’autre liaison C=O se place sur l’autre oxygène. On écrit <strong>deux formes mésomères</strong>, reliées par une double flèche ↔. L’ion réel est intermédiaire entre les deux : sa charge est <strong>répartie</strong> sur deux atomes d’oxygène.</>,
      tache: { type: 'qcm', q: 'Que représente la double flèche ↔ entre les deux formes ?', options: ['deux écritures d’une même espèce (mésomérie)', 'un équilibre entre deux espèces différentes', 'une réaction qui consomme l’ion', 'un passage de l’état liquide à l’état gazeux'], bonne: 0,
        expl: 'Les deux formes sont deux façons d’écrire un même ion, dont la charge est répartie sur les deux O. Ce n’est pas une réaction.', indice: 'Les deux formes ont la même formule et la même charge totale.' } },
    { id: 'compare', titre: 'Comparer deux acidités',
      texte: <>Plus un acide cède facilement H⁺, plus il est <strong>acide</strong> : le pKa de son couple est <strong>petit</strong>. Ordres de grandeur : un alcool R–OH a un pKa voisin de <strong>16</strong> ; un acide carboxylique R–COOH a un pKa voisin de <strong>5</strong>.</>,
      tache: { type: 'qcm', q: 'Lequel est le plus acide : l’éthanol ou l’acide propanoïque ?', options: ['l’acide propanoïque', 'l’éthanol', 'ils sont aussi acides l’un que l’autre', 'on ne peut pas les comparer'], bonne: 0,
        expl: 'Son pKa (≈ 5) est bien plus petit que celui de l’éthanol (≈ 16) : il cède beaucoup plus facilement H⁺.', indice: 'Le plus acide est celui dont le pKa est le plus petit.' } },
    { id: 'pourquoi', titre: 'Pourquoi cette différence ?',
      texte: <>Un acide est d’autant plus fort que sa <strong>base conjuguée est stable</strong> : si elle est stable, la perte de H⁺ est favorisée. La scène compare les deux bases conjuguées : l’ion éthanolate, dont la charge reste sur un seul oxygène, et l’ion propanoate, qui a deux formes mésomères.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’acide propanoïque est-il plus acide que l’éthanol ?', options: ['son ion propanoate est stabilisé par mésomérie (charge sur deux O)', 'sa molécule contient plus d’atomes de carbone, ce qui renforce l’acidité', 'sa masse molaire est plus grande, ce qui le rend plus acide', 'l’éthanol ne possède aucun atome d’oxygène dans sa molécule'], bonne: 0,
        expl: 'La charge de l’ion propanoate est répartie sur deux oxygènes : il est plus stable que l’ion éthanolate, dont la charge reste sur un seul O.', indice: 'Comparez le nombre d’oxygènes qui se partagent la charge dans chaque base conjuguée.' } },
    { id: 'base', titre: 'Avec quelle base réagit-il ?', retenirTitre: 'À retenir : acidité et mésomérie', retenir: <><SvgMesomerieCarte/><ul style={ULS}><li>Base conjuguée stabilisée par mésomérie : acide plus fort (pKa plus petit).</li></ul></>,
      texte: <>Un acide réagit presque totalement avec une base si l’acide conjugué de cette base a un pKa nettement <strong>plus grand</strong> que le sien. L’ion hydroxyde HO⁻ est la base du couple H₂O / HO⁻ (pKa voisin de <strong>14</strong>). On étudie sa réaction avec l’acide propanoïque (pKa voisin de <strong>5</strong>).</>,
      tache: { type: 'qcm', q: 'Pourquoi l’acide propanoïque réagit-il presque totalement avec HO⁻ ?', options: ['le pKa de H₂O (≈ 14) est bien plus grand que celui de l’acide (≈ 5)', 'HO⁻ est un acide plus fort que l’acide propanoïque : il lui cède H⁺', 'le pKa de H₂O est plus petit que celui de l’acide propanoïque', 'l’eau est le solvant de la réaction et se trouve en excès'], bonne: 0,
        expl: 'HO⁻ capte H⁺ bien mieux que ne le fait l’ion propanoate : l’équilibre est très déplacé vers H₂O et l’ion propanoate.', indice: 'Comparez les pKa : 14 et 5.' } },
    { id: 'fleche1', titre: 'Le mécanisme : première flèche',
      texte: <>Le mécanisme se représente avec deux <strong>flèches courbes</strong>, chacune montrant le déplacement d’un <strong>doublet d’électrons</strong>. <strong>Flèche 1</strong> : un doublet non liant de l’oxygène de HO⁻ forme une liaison avec un atome de l’acide.</>,
      tache: { type: 'qcm', q: 'Sur quel atome arrive la flèche 1 ?', options: ['sur l’atome H du groupe O–H', 'sur l’atome de carbone du groupe CH₃', 'sur l’atome O du groupe C=O', 'sur l’atome de carbone du groupe CH₂'], bonne: 0,
        expl: 'HO⁻ est riche en électrons : il attaque le site pauvre en électrons, l’atome H labile (δ+).', indice: 'Quel atome de l’acide porte la charge partielle δ+ ?' } },
    { id: 'fleche2', titre: 'Deuxième flèche',
      texte: <><strong>Flèche 2</strong> : la liaison O–H de l’acide se rompt. Son doublet reste sur l’oxygène de l’acide, qui devient O⁻. HO⁻ a capté H : il s’est formé de l’eau et l’ion propanoate.</>,
      tache: { type: 'qcm', q: 'Que représente la flèche 2 ?', options: ['le doublet de la liaison O–H qui passe sur l’atome O', 'le doublet de la liaison C=O qui part vers l’atome H', 'un électron seul qui quitte l’acide pour aller sur HO⁻', 'un atome H qui se déplace sans emporter de doublet'], bonne: 0,
        expl: 'La flèche part du milieu de la liaison O–H (un doublet) et arrive sur l’oxygène : c’est lui qui porte la charge – dans l’ion propanoate.', indice: 'Une flèche courbe représente le déplacement d’un doublet, de son départ à son arrivée.' } },
    { id: 'alcoolate', titre: 'Avec un ion alcoolate',
      texte: <>Avec un <strong>ion alcoolate</strong> comme l’ion éthanolate CH₃CH₂O⁻ (base du couple éthanol / éthanolate, pKa voisin de <strong>16</strong>), le mécanisme est identique : la flèche 1 part d’un doublet non liant de l’oxygène de l’alcoolate, la flèche 2 va de la liaison O–H de l’acide vers son oxygène.</>,
      tache: { type: 'qcm', q: 'Quels sont les produits de cette réaction ?', options: ['l’ion propanoate et l’éthanol', 'l’ion propanoate et l’eau', 'l’acide propanoïque et l’éthanolate', 'le propanoate d’éthyle et l’eau'], bonne: 0,
        expl: 'L’alcoolate capte H⁺ : il devient l’éthanol, et l’acide devient l’ion propanoate. Il n’y a pas de formation d’ester ici.', indice: 'La base capte H⁺ ; l’acide devient sa base conjuguée.' } },
    { id: 'fin', titre: 'Le bilan', retenirTitre: 'À retenir : acide + base', retenir: <><SvgFlechesAcideCarte/><ul style={ULS}><li>Flèche 1 : doublet de la base vers H. Flèche 2 : liaison O–H vers O.</li></ul></>,
      texte: <>Vous savez repérer l’<strong>hydrogène labile</strong> d’un alcool et d’un acide carboxylique, comparer leurs <strong>acidités</strong> grâce à la mésomérie de la base conjuguée, et écrire le mécanisme avec <strong>deux flèches courbes</strong>. Explorez maintenant, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'labile') { const d = A.tirageLabile(); setDefi({ genre: 'labile', d, rep: null, verifie: false }); }
    else { const d = A.tirageAcidite(); setDefi({ genre: 'acidite', d, acide: null, raison: '', verifie: false }); }
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIO)}><Pic n="target"/>Défis</button>
    </span>);
  const verifier = () => {
    if (defi.genre === 'labile') { const r = A.diagLabile(defi.d, defi.rep); setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); noterA(r.ok); }
    else { if (!defi.acide || !defi.raison) { setDefi(d => ({ ...d, verifie: true, ok: false, msg: 'Choisissez l’acide le plus fort et la raison.' })); return; }
      const r = A.diagAcidite(defi.d, { acide: defi.acide, raison: defi.raison }); setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); noterB(r.ok); }
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const pret = defi.genre === 'labile' ? !!defi.rep : true;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="ac-verif" onClick={verifier} disabled={!pret} style={{ ...styleBouton(true, '#15803d'), opacity: pret ? 1 : 0.5 }}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ ' : '✗ '}{defi.msg}</div>;
    if (defi.genre === 'labile') {
      const d = defi.d, [, nom] = A.LABILE[d.k];
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : l’hydrogène labile</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Molécule : <strong>{nom}</strong>. Un seul type d’atome H peut être cédé sous forme H⁺.</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Quel est l’atome d’hydrogène labile ?</div>
        <div style={{ display: 'grid', gap: 6 }}>{d.opts.map(o => <button key={o} type="button" onClick={() => setDefi(x => ({ ...x, rep: o, verifie: false, corr: false }))} aria-pressed={defi.rep === o} style={{ ...stylePetitBouton(defi.rep === o, VIO), minHeight: 44, textAlign: 'left', justifyContent: 'flex-start' }}>{o}</button>)}</div>
        <IndiceDefi cache={false}>Cherchez l’atome H lié à l’atome très électronégatif (l’oxygène) : sa liaison est polarisée.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Le H labile est celui du groupe O–H (liaison marquée sur le schéma). Les H liés à C ne sont pas labiles.</div>}
      </div>);
    }
    const d = defi.d, P = A.PAIRES[d.p], ordre = d.inverse ? [P.faible, P.fort] : [P.fort, P.faible];
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : comparer deux acidités</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On compare deux espèces (schéma ci-dessous). Dans chacune, c’est le H du groupe O–H qui est labile.</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Quelle espèce est la plus acide ?</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{ordre.map(k => <button key={k} type="button" onClick={() => setDefi(x => ({ ...x, acide: A.nomAcide(k), verifie: false, corr: false }))} aria-pressed={defi.acide === A.nomAcide(k)} style={{ ...stylePetitBouton(defi.acide === A.nomAcide(k), VIO), minHeight: 44 }}>{A.nomAcide(k)}</button>)}</div>
      <label htmlFor="ac-raison" style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '10px 0 4px' }}>Pourquoi ?</label>
      <select id="ac-raison" value={defi.raison} onChange={e => setDefi(x => ({ ...x, raison: e.target.value, verifie: false, corr: false }))} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
        <option value="">Choisir la raison…</option>{d.raisons.map(r => <option key={r} value={r}>{r}</option>)}</select>
      <IndiceDefi cache={false}>Écrivez la base conjuguée de chaque espèce : laquelle est stabilisée par mésomérie, avec une charge répartie sur deux oxygènes ?</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Plus acide : <strong>{A.nomAcide(P.fort)}</strong> (pKa ≈ {String(A.MOLS[P.fort].pka).replace('.', ',')}) contre {A.nomAcide(P.faible)} (pKa ≈ {A.MOLS[P.faible].pka}). Raison : {A.RAISONS[0]}.</div>}
    </div>);
  })();
  const scDefi = defi && (defi.genre === 'labile'
    ? (defi.verifie && !defi.ok && defi.corr ? <DeuxVues key={defi.d.k} mouvement={<MolVivante key={defi.d.k} def={SCENES[A.LABILE[defi.d.k][0]]} marquer lecture={false} manipulable={false} aria={`Schéma : ${A.LABILE[defi.d.k][1]}, liaison O–H marquée.`}/>} papier={<SchemaPapier modele={A} reaction={A.LABILE[defi.d.k][0]} liaisons noms={false} aria={`Schéma : ${A.LABILE[defi.d.k][1]}.`} />} /> : null)
    : <DeuxVues mouvement={<MolVivante key={`${defi.d.p}${defi.d.inverse}`} def={SCENES[`${defi.d.p}${defi.d.inverse ? 'r' : ''}`]} lecture={false} manipulable={false} aria={`Schéma : ${nomR(`${defi.d.p}${defi.d.inverse ? 'r' : ''}`)}.`}/>} papier={<SchemaPapier modele={A} reaction={`${defi.d.p}${defi.d.inverse ? 'r' : ''}`} noms={false} anim={false} aria={`Schéma : ${nomR(`${defi.d.p}${defi.d.inverse ? 'r' : ''}`)}.`} />} />);

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>pKa</strong> : ordres de grandeur, à 25 °C dans l’eau : alcool ≈ 16, acide carboxylique ≈ 5, eau (couple H₂O / HO⁻) ≈ 14. Les valeurs exactes varient d’une molécule à l’autre.</li>
      <li><strong>Transfert de H⁺</strong> : le mécanisme est écrit en une seule étape (la base capte H⁺ pendant que la liaison O–H se rompt), sans le solvant.</li>
      <li><strong>Mésomérie</strong> : les deux formes de l’ion propanoate sont deux écritures d’une même espèce, qui n’est ni l’une ni l’autre.</li>
      <li><strong>Stabilité et acidité</strong> : la mésomérie est l’argument retenu ici ; d’autres effets (effets inductifs, solvant) interviennent aussi dans la réalité.</li>
      <li><strong>Alcool et HO⁻</strong> : un alcool (pKa ≈ 16) ne réagit que très peu avec HO⁻ (pKa de H₂O ≈ 14) ; ce cas n’est pas étudié.</li>
      <li><strong>Dessins</strong> : tous les atomes sont représentés, à plat ; les angles et les longueurs ne sont pas ceux des molécules réelles. Les doublets non liants sont des traits. L’animation montre quels atomes changent de partenaire, pas le trajet réel des molécules.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Choisissez une molécule et affichez la liaison O–H : combien d’atomes H labiles voyez-vous ?</li>
        <li>Comparez les bases conjuguées de l’éthanol et de l’acide propanoïque : dans laquelle la charge est-elle répartie ?</li>
        <li>Comparez les trois couples d’acidités : qui est toujours le plus acide, un alcool ou un acide carboxylique ?</li>
        <li>Affichez les flèches de la réaction avec HO⁻ puis avec l’éthanolate : qu’est-ce qui change, qu’est-ce qui est identique ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>L’atome H labile d’un alcool ou d’un acide carboxylique est celui du groupe O–H : sa liaison est polarisée.</li>
        <li>En cédant H⁺, l’espèce donne sa base conjuguée (alcoolate, carboxylate).</li>
        <li>Un carboxylate est stabilisé par mésomérie (charge répartie sur deux O) : un acide carboxylique est plus acide qu’un alcool.</li>
        <li>Acide + base : flèche 1 du doublet de la base vers H, flèche 2 de la liaison O–H vers O.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ac-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ac-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .ac-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ac-in { animation: ac-fondu 0.35s ease-out; } @keyframes ac-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Hydrogène labile et acidité</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Alcools et acides carboxyliques : quel H part, pourquoi, et comment une base le capte.</div>
      {!enExplore && <div className={`ac-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'labile' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['labile', 'Hydrogène labile'], ['acidite', 'Comparer les acidités']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIO)}>{l}</button>)}</div>}
          {enDefi && defi && scDefi && <div style={{ marginTop: 10 }}>{scDefi}</div>}
          {enGuide && cfg && <div className="ac-in" key="scene"><PanneauAC key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauAC cfg={{ r: 'dis2', fleches: true, lia: true }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
