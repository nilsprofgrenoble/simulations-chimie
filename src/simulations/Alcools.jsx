import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as A from "./alcoolsModele";
import { SceneReaction } from "./TypeReactionScene";
import { SvgDeshydratationCarte, SvgRolesCarte, SvgEquationCarte } from "./AlcoolsSchemas";
import { useEtroit } from "./exploAnim";

// ====================================================
// SIM 355 — « Réactivité des alcools » (première STL, SPCL, Chimie et développement durable : réactions de synthèse).
//  Idées : (1) un alcool chauffé en milieu acide perd H₂O (déshydratation) : alcène = alcool − H₂O ; (2) plusieurs carbones voisins différents donnent plusieurs alcènes ;
//  (3) un mécanisme fourni (protonation, départ de l’eau, perte de H⁺) se lit avec les flèches courbes et donne l’équation en additionnant les étapes ; (4) catalyseur : consommé puis régénéré ; intermédiaire : formé puis consommé.
//  Capacités visées (jamais affichées à l’élève) : déterminer la formule des produits de la déshydratation d’un alcool ; interpréter un mécanisme fourni et écrire l’équation ; repérer un catalyseur.
//  Modèle : alcoolsModele.js (réutilise le moteur de dessin de la 354). Mécanisme simplifié d’un alcool tertiaire (carbocation).
// ====================================================
const VIO = '#6d28d9';
const SIM_ID = 355, CLE_GUIDE = 'alcools-guide-v1';
declarerDefis(SIM_ID, [['formule', 'Formule des alcènes d’une déshydratation'], ['roles', 'Rôle des espèces dans un mécanisme']]);
const IDS = ['desh', 'formule', 'cbeta', 'cat', 'meca1', 'meca2', 'meca3', 'roles', 'ecrire', 'subst', 'masse', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  desh: { r: 'g1' }, formule: { r: 'g2' }, cbeta: { r: 'g4' }, cat: { r: 'g1' }, meca1: { r: 'd1', fleches: true }, meca2: { r: 'd2', fleches: true }, meca3: { r: 'd3', fleches: true },
  roles: { r: 'd2' }, ecrire: { r: 'g4' }, subst: { r: 's3', fleches: true }, masse: { r: 'g4' },
};
const VUE = { propan2ol: 'v_propan2ol', pentanol: 'v_pentanol', cyclohexanol: 'v_cyclohexanol', mbuoh: 'v_mbuoh' };
const OPTIONS = [
  ['Bilans de déshydratation', [['g1', A.equation('g1')], ['g2', A.equation('g2')], ['g3', A.equation('g3')], ['g4', A.equation('g4')], ['g5', A.equation('g5')]].map(([x, e]) => [`g|${x}`, e])],
  ['Bilan de substitution', [['g|g6', A.equation('g6')]]],
  ['Mécanisme de la déshydratation', [['desh|d1', '1. protonation'], ['desh|d2', '2. départ de l’eau'], ['desh|d3', '3. perte de H⁺']]],
  ['Mécanisme de la substitution par HBr', [['subst|s1', '1. protonation par HBr'], ['subst|d2', '2. départ de l’eau'], ['subst|s3', '3. attaque de Br⁻']]],
];
const valDe = r => `${r[0] === 'g' ? 'g' : r === 's1' || r === 's3' ? 'subst' : 'desh'}|${r}`;
const nomR = r => A.REACTIONS[r].titre || A.equation(r);

function SceneAuto({ reaction, fleches = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 760);
  return <div ref={racine}><SceneReaction key={reaction + fleches} modele={A} reaction={reaction} etroit={etroit} fleches={fleches} noms={false} anim={fleches} aria={`Réaction : ${nomR(reaction)}.`}/></div>;
}
function PanneauAL({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, complet ? 560 : 760);
  const [v, setV] = useState(valDe(cfg.r)), [fl, setFl] = useState(cfg.fleches !== false), [rejeu, setRejeu] = useState(0), [roles, setRoles] = useState(false), [rep, setRep] = useState(null);
  const [grp, r] = v.split('|'), R = A.REACTIONS[r], meca = R.type === 'meca';
  const choisir = x => { setV(x); setRep(null); setRoles(false); setRejeu(n => n + 1); };
  const suivant = () => { const e = A.MECAS[grp].etapes, i = e.indexOf(r); choisir(`${grp}|${e[(i + 1) % e.length]}`); };
  const esp = grp === 'g' ? null : A.ESPECES[grp];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <SceneReaction key={`${r}-${rejeu}-${fl}`} modele={A} reaction={r} etroit={etroit} fleches={fl && !!R.fleches} noms={complet || cfg.noms !== false}
        aria={`Réaction : ${nomR(r)}. ${R.bilan}`}/>
      {R.titre && <div style={{ ...lbl, fontWeight: 700, marginTop: 6, textAlign: 'center' }}>{R.titre}</div>}
      {complet && <div style={{ marginTop: 10 }}>
        <label htmlFor="al-r" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Réaction ou étape à observer</label>
        <select id="al-r" value={v} onChange={e => choisir(e.target.value)} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
          {OPTIONS.map(([g, l]) => <optgroup key={g} label={g}>{l.map(([x, e]) => <option key={x} value={x}>{e}</option>)}</optgroup>)}</select>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" aria-pressed={fl} disabled={!R.fleches} onClick={() => { setFl(v => !v); setRejeu(n => n + 1); }} style={{ ...stylePetitBouton(fl, VIO), opacity: R.fleches ? 1 : 0.45 }}>Flèches courbes</button>
          <button type="button" onClick={() => setRejeu(n => n + 1)} style={stylePetitBouton(false)}><Pic n="refresh"/>Rejouer</button>
          {meca && <button type="button" onClick={suivant} style={stylePetitBouton(false, '#334155')}>Étape suivante</button>}
          {esp && <button type="button" aria-pressed={roles} onClick={() => setRoles(v => !v)} style={stylePetitBouton(roles, '#b45309')}>Rôle des espèces</button>}</div>
        <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Les flèches courbes existent pour les étapes du mécanisme ; « Étape suivante » les enchaîne.</div>
        <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: '#334155' }}>{R.bilan}</div>
        {roles && esp && <div style={{ ...styleBoite, marginTop: 8 }}><ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.7, color: KIT.txt }}>{esp.map(([k, ro]) => <li key={k}><strong>{A.MOLS[k].nom}</strong> ({A.MOLS[k].sd}) : {ro}</li>)}</ul>
          <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Catalyseur : consommé puis régénéré. Intermédiaire : formé puis consommé.</div></div>}
        {meca && esp && <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Touchez une espèce : quel est son rôle dans ce mécanisme ?</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{[...new Set([...R.reactifs, ...R.produits])].map(k => <button key={k} type="button" onClick={() => setRep(k)} aria-pressed={rep === k} style={{ ...stylePetitBouton(rep === k, '#334155'), minHeight: 44 }}>{A.MOLS[k].nom}</button>)}</div>
          {rep && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: '#334155' }}>{A.MOLS[rep].nom} : {(esp.find(([k]) => k === rep) || [])[1] || 'espèce de cette étape'}.</div>}
        </div>}
      </div>}
    </div>);
}

export function SimulationAlcools() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('formule');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const Ma = Math.round(A.masseM('mbuoh') * 100) / 100, Mb = Math.round(A.masseM('mbut2ene') * 100) / 100, M0 = 8.82, MTH = M0 / Ma * Mb;

  const ETAPES = [
    { id: 'desh', titre: 'Un alcool qui perd de l’eau',
      texte: <>Un <strong>alcool</strong> porte un groupe hydroxyle –OH sur un atome de carbone. Chauffé en milieu acide, il peut perdre une molécule d’eau : c’est une <strong>déshydratation</strong>. Ici, le propan-2-ol CH₃CH(OH)CH₃ donne le propène CH₃CH=CH₂ et de l’eau : un atome H et le groupe OH de deux carbones voisins sont éliminés.</>,
      tache: { type: 'qcm', q: 'Quelle molécule l’alcool perd-il lors de la déshydratation ?', options: ['une molécule d’eau H₂O', 'une molécule de dihydrogène H₂', 'un ion hydroxyde HO⁻ seul', 'un atome de carbone'], bonne: 0,
        expl: 'H et OH partent ensemble sous la forme d’une molécule d’eau. Le propène a un H₂O de moins que le propan-2-ol, et une liaison double C=C en plus.', indice: 'Comparez les formules C₃H₈O et C₃H₆ : que manque-t-il ?' } },
    { id: 'formule', titre: 'La formule de l’alcène',
      texte: <>Pour trouver la formule du produit organique, on retire <strong>H₂O</strong> à la formule de l’alcool. La scène montre la déshydratation du <strong>pentan-3-ol</strong> C₅H₁₂O, qui donne un alcène.</>,
      tache: { type: 'qcm', q: 'Quelle est la formule brute de l’alcène formé à partir du pentan-3-ol C₅H₁₂O ?', options: ['C₅H₁₀', 'C₅H₁₂', 'C₅H₈', 'C₅H₁₀O'], bonne: 0,
        expl: 'On retire H₂O : C₅H₁₂O − H₂O = C₅H₁₀. L’alcène a une liaison double ; C₅H₁₂ serait un alcane, sans liaison double.', indice: 'Alcène = alcool − H₂O : soustrayez 2 H et 1 O.' } },
    { id: 'cbeta', titre: 'Plusieurs carbones voisins',
      texte: <>Le carbone qui porte –OH est le carbone <strong>α</strong> ; ses voisins sont des carbones <strong>β</strong>. L’atome H éliminé est pris sur un carbone β. Le <strong>2-méthylbutan-2-ol</strong> a deux sortes de carbones β : un CH₂ et des CH₃. Si H part du CH₂, on obtient le 2-méthylbut-2-ène (scène) ; s’il part d’un CH₃, le 2-méthylbut-1-ène. Les deux alcènes ont la même formule brute, C₅H₁₀.</>,
      tache: { type: 'qcm', q: 'Combien d’alcènes de constitutions différentes peut donner le 2-méthylbutan-2-ol ?', options: ['deux', 'un seul', 'trois', 'aucun'], bonne: 0,
        expl: 'Il y a deux sortes de carbones β (CH₂ et CH₃) : H peut partir de l’un ou de l’autre, d’où deux alcènes, isomères de formule C₅H₁₀.', indice: 'Comptez les sortes de carbones voisins du carbone qui porte OH.' } },
    { id: 'cat', titre: 'Un catalyseur dans l’équation', retenirTitre: 'À retenir : la déshydratation', retenir: <><SvgDeshydratationCarte/><ul style={ULS}><li>Alcène = alcool − H₂O ; H est pris sur un carbone voisin de C–OH.</li></ul></>,
      texte: <>Au-dessus de la flèche, on lit <strong>H⁺</strong> (apporté par un acide comme H₂SO₄). L’équation de bilan, elle, ne contient pas H⁺ : <strong>alcool → alcène + H₂O</strong>.</>,
      tache: { type: 'qcm', q: 'Que signifie H⁺ écrit au-dessus de la flèche ?', options: ['H⁺ est un catalyseur, absent du bilan', 'H⁺ est un produit formé par la réaction', 'H⁺ est un réactif consommé', 'H⁺ est le solvant du milieu réactionnel'], bonne: 0,
        expl: 'Un catalyseur accélère la réaction sans figurer dans l’équation de bilan : on l’écrit au-dessus de la flèche. Le détail du mécanisme montre pourquoi.', indice: 'Cherchez H⁺ dans l’équation de bilan : y est-il ?' } },
    { id: 'meca1', titre: 'Mécanisme, étape 1 : la protonation',
      texte: <>Le <strong>mécanisme</strong> détaille la réaction à l’échelle des molécules, avec des flèches courbes. Étape 1 : un doublet non liant de l’atome d’oxygène <strong>capte H⁺</strong>. L’alcool devient un <strong>alcool protoné</strong> (OH₂⁺), chargé positivement.</>,
      tache: { type: 'qcm', q: 'D’où part la flèche courbe de l’étape 1 ?', options: ['d’un doublet non liant de l’atome d’oxygène', 'de l’ion H⁺ vers l’atome d’oxygène', 'de la liaison C–C voisine du carbone portant OH', 'd’un atome d’hydrogène d’un groupe CH₃'], bonne: 0,
        expl: 'La flèche part d’une zone riche en électrons : le doublet non liant de l’oxygène. Elle pointe vers H⁺, pauvre en électrons.', indice: 'Une flèche de doublet part toujours d’une zone riche en électrons.' } },
    { id: 'meca2', titre: 'Étape 2 : l’eau part',
      texte: <>Étape 2 : le doublet de la liaison C–O passe sur l’oxygène. Le groupe OH₂⁺ <strong>part sous forme d’eau</strong> et il reste un carbone qui a perdu un doublet : un <strong>carbocation</strong>, chargé positivement (ici sur le carbone α).</>,
      tache: { type: 'qcm', q: 'Quelle espèce se forme avec l’eau à l’étape 2 ?', options: ['un carbocation', 'un alcène', 'un ion bromure', 'un alcool protoné'], bonne: 0,
        expl: 'Le carbone α a perdu son doublet de liaison avec l’oxygène : il porte une charge + et il lui manque un doublet. C’est un carbocation.', indice: 'Regardez le carbone qui portait OH₂⁺ : que lui manque-t-il ?' } },
    { id: 'meca3', titre: 'Étape 3 : H⁺ est libéré',
      texte: <>Étape 3 : le doublet de la liaison C–H d’un carbone β forme la <strong>liaison double C=C</strong>. L’atome H part sous forme de <strong>H⁺</strong>. On obtient l’alcène : le 2-méthylbut-2-ène.</>,
      tache: { type: 'qcm', q: 'Que devient H⁺ à l’étape 3 ?', options: ['il est libéré et peut servir de nouveau', 'il reste fixé sur l’alcène obtenu', 'il se réduit en dihydrogène H₂ gazeux', 'il est détruit au cours de cette dernière étape'], bonne: 0,
        expl: 'H⁺ consommé à l’étape 1 est régénéré à l’étape 3 : c’est la signature d’un catalyseur.', indice: 'Comparez H⁺ au début de l’étape 1 et à la fin de l’étape 3.' } },
    { id: 'roles', titre: 'Catalyseur ou intermédiaire ?',
      texte: <>Un <strong>catalyseur</strong> est consommé puis régénéré. Un <strong>intermédiaire</strong> est formé dans une étape puis consommé dans la suivante : il n’apparaît ni au début ni à la fin. La scène montre l’étape 2.</>,
      tache: { type: 'qcm', q: 'Quelle espèce est un intermédiaire du mécanisme ?', options: ['le carbocation', 'l’ion H⁺', 'le 2-méthylbut-2-ène', 'l’eau'], bonne: 0,
        expl: 'Le carbocation est formé à l’étape 2 et consommé à l’étape 3. H⁺ est le catalyseur ; l’alcène et l’eau sont des produits.', indice: 'Cherchez l’espèce qui n’est ni dans l’alcool de départ ni dans les produits.' } },
    { id: 'ecrire', titre: 'Écrire l’équation à partir du mécanisme', retenirTitre: 'À retenir : catalyseur ou intermédiaire', retenir: <><SvgRolesCarte/><ul style={ULS}><li>Catalyseur : au début et à la fin. Intermédiaire : ni au début, ni à la fin.</li></ul></>,
      texte: <>Pour écrire l’équation, on <strong>additionne les trois étapes</strong> et on supprime les espèces qui apparaissent des deux côtés : H⁺, l’alcool protoné et le carbocation. Il ne reste que l’alcool, l’alcène et l’eau.</>,
      tache: { type: 'qcm', q: 'Quelle est l’équation de la déshydratation du 2-méthylbutan-2-ol en 2-méthylbut-2-ène ?', options: ['C₅H₁₂O → C₅H₁₀ + H₂O', 'C₅H₁₂O + H⁺ → C₅H₁₀ + H₂O', 'C₅H₁₂O → C₅H₁₁⁺ + HO⁻', 'C₅H₁₂O → C₅H₁₀ + 2 H₂O'], bonne: 0,
        expl: 'Les trois étapes s’ajoutent en : alcool → alcène + H₂O, avec H⁺ en catalyseur au-dessus de la flèche. Les autres équations ne sont pas équilibrées (charges ou atomes) ou gardent un intermédiaire.', indice: 'Vérifiez que les atomes et les charges sont les mêmes des deux côtés.' } },
    { id: 'subst', titre: 'Avec HBr : une substitution', retenirTitre: 'À retenir : de l’étape à l’équation', retenir: <><SvgEquationCarte/><ul style={ULS}><li>On additionne les étapes, puis on barre catalyseur et intermédiaires.</li></ul></>,
      texte: <>Avec <strong>HBr</strong>, le même alcool donne un bromoalcane. Les étapes 1 et 2 sont semblables : HBr cède H⁺, l’eau part. À l’étape 3, l’ion <strong>Br⁻</strong> (nucléophile) attaque le carbocation (site électrophile) : le groupe OH est <strong>remplacé</strong> par Br. Bilan : <strong>C₅H₁₂O + HBr → C₅H₁₁Br + H₂O</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi HBr n’est-il pas un catalyseur dans cette synthèse ?', options: ['H part dans l’eau, Br dans le produit : il est consommé', 'parce qu’il est un acide fort, donc trop réactif', 'parce qu’il est un gaz dissous qui s’échappe du milieu réactionnel', 'parce qu’il est en solution aqueuse et non pas pur'], bonne: 0,
        expl: 'Un catalyseur est régénéré. Ici H se retrouve dans l’eau et Br dans le bromoalcane : HBr est un réactif. Dans la déshydratation, au contraire, H⁺ est régénéré.', indice: 'Cherchez où se retrouvent H et Br à la fin du mécanisme.' } },
    { id: 'masse', titre: 'Quelle masse d’alcène ?',
      texte: <>On déshydrate <strong>{nbs(M0, 2)} g de 2-méthylbutan-2-ol</strong> (M = <strong>{nbs(Ma, 2)} g/mol</strong>) en 2-méthylbut-2-ène (M = <strong>{nbs(Mb, 2)} g/mol</strong>) : alcool → alcène + H₂O. La transformation est supposée totale ; les coefficients sont égaux à 1.</>,
      tache: { type: 'num', q: 'Quelle masse maximale d’alcène obtient-on, en g (3 chiffres significatifs) ?', unite: 'g', vrai: MTH, tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => [`n(alcool) = frac(${nbs(M0, 2)}|${nbs(Ma, 2)}) = ${nbs(M0 / Ma, 3)} mol.`, `n(alcène) = n(alcool) : m = ${nbs(M0 / Ma, 3)} × ${nbs(Mb, 2)} = ${nbs(MTH, 2)} g.`],
        pieges: [[M0 * Ma / Mb, 'Le rapport est inversé : M(alcène) au numérateur.'], [M0 / Ma, 'C’est la quantité de matière en mol : multipliez par M(alcène).']],
        expl: 'n = frac(m|M) = frac(8,82|88,17) = 0,100 mol ; m(alcène) = 0,100 × 70,15 ≈ 7,02 g.', indice: 'n(alcool) = frac(m|M), puis m(alcène) = n × M(alcène) (coefficients égaux à 1).' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez écrire la <strong>formule des alcènes</strong> d’une déshydratation, lire un <strong>mécanisme</strong> pour en tirer l’équation, et distinguer <strong>catalyseur</strong> et <strong>intermédiaire</strong>. Explorez maintenant les bilans et les mécanismes, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'formule') { const d = A.tirageFormule(); setDefi({ genre: 'formule', d, f: null, n: null, verifie: false }); }
    else { const d = A.tirageRoles(); setDefi({ genre: 'roles', d, etape: 0, verifie: false }); }
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, VIO)}><Pic n="target"/>Défis</button>
    </span>);
  const verifier = () => {
    if (defi.genre === 'formule') { const r = A.diagFormule(defi.d, { f: defi.f, n: defi.n }); setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); noterA(r.ok); }
    else { const r = A.diagRoles(defi.d); setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); if (r.msg !== 'Choisissez un rôle pour chaque espèce.') noterB(r.ok); }
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="al-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ ' : '✗ '}{defi.msg}</div>;
    if (defi.genre === 'formule') {
      const d = defi.d, opts = d.opts, cor = A.ALCOOLS[d.a];
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : déshydratation d’un alcool</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Alcool : <strong>{A.MOLS[d.a].nom}</strong> ({A.brute(A.MOLS[d.a].f)}). Il est déshydraté en milieu acide. On ne distingue pas les stéréoisomères Z et E.</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Quelle est la formule brute de l’alcène ?</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{opts.map(o => <button key={o} type="button" onClick={() => setDefi(x => ({ ...x, f: o, verifie: false, corr: false }))} aria-pressed={defi.f === o} style={{ ...stylePetitBouton(defi.f === o, VIO), minHeight: 44 }}>{o}</button>)}</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '10px 0 4px' }}>Combien d’alcènes de constitutions différentes ?</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[1, 2, 3].map(o => <button key={o} type="button" onClick={() => setDefi(x => ({ ...x, n: o, verifie: false, corr: false }))} aria-pressed={defi.n === o} style={{ ...stylePetitBouton(defi.n === o, VIO), minHeight: 44, minWidth: 56 }}>{o}</button>)}</div>
        <IndiceDefi cache={false}>Formule : celle de l’alcool moins H₂O. Nombre : comptez les sortes de carbones voisins de celui qui porte OH (leur H peut partir).</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Alcène : <strong>{A.brute(A.formuleAlcene(d.a))}</strong> ; <strong>{cor.n}</strong> alcène{cor.n > 1 ? 's' : ''} possible{cor.n > 1 ? 's' : ''} : {cor.why} ({cor.alcenes.map(k => A.MOLS[k].nom).join(', ')}).</div>}
      </div>);
    }
    const d = defi.d, mec = A.MECAS[d.m];
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : rôle des espèces du mécanisme</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Mécanisme de la <strong>{mec.nom}</strong> du 2-méthylbutan-2-ol, en trois étapes. Parcourez les étapes, puis donnez le rôle de chaque espèce.</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>{mec.etapes.map((e, i) => <button key={e + i} type="button" onClick={() => setDefi(x => ({ ...x, etape: i }))} aria-pressed={defi.etape === i} style={{ ...stylePetitBouton(defi.etape === i, '#334155'), minHeight: 44 }}>Étape {i + 1}</button>)}</div>
      <div style={{ display: 'grid', gap: 8 }}>{d.esp.map(k => <div key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <label htmlFor={`al-ro-${k}`} style={{ flex: '1 1 170px', fontSize: 14, color: KIT.txt }}><strong>{A.MOLS[k].nom}</strong> ({A.MOLS[k].sd})</label>
        <select id={`al-ro-${k}`} value={d.rep[k] || ''} onChange={e => setDefi(x => ({ ...x, d: { ...x.d, rep: { ...x.d.rep, [k]: e.target.value } }, verifie: false, corr: false }))} style={{ flex: '0 0 160px', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
          <option value="">Rôle ?</option>{A.ROLES.map(r => <option key={r} value={r}>{r}</option>)}</select></div>)}</div>
      <IndiceDefi cache={false}>Réactif : au début, disparaît. Catalyseur : au début et à la fin (consommé puis régénéré). Intermédiaire : formé puis consommé. Produit : apparaît dans le bilan.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{A.ESPECES[d.m].map(([k, ro]) => <div key={k}><strong>{A.MOLS[k].nom}</strong> : {ro}</div>)}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Alcool tertiaire</strong> : le mécanisme proposé (protonation, départ de l’eau, carbocation, puis perte de H⁺ ou attaque de Br⁻) est celui d’un alcool tertiaire en milieu acide ; d’autres alcools suivent d’autres mécanismes, non étudiés ici.</li>
      <li><strong>Plusieurs alcènes</strong> : on indique tous les alcènes possibles sans prévoir le majoritaire ; les stéréoisomères Z et E ne sont pas distingués.</li>
      <li><strong>Déshydratation ou substitution</strong> : le même carbocation peut conduire aux deux ; ici on les relie au réactif (acide dont l’anion est peu nucléophile, ou HBr).</li>
      <li><strong>Formules topologiques</strong> : les C et les H liés aux C ne sont pas écrits (sauf le H éliminé à l’étape 3) ; les doublets non liants sont des traits.</li>
      <li><strong>Calculs</strong> : masses molaires arrondies à 0,01 g/mol, transformation supposée totale (rendements fictifs dans les exercices), coefficients tous égaux à 1.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Quel alcool donne deux alcènes ? Combien de sortes de carbones voisins a-t-il ?</li>
        <li>Parcourez les trois étapes de la déshydratation : à quelle étape H⁺ disparaît-il, à quelle étape revient-il ?</li>
        <li>Comparez la déshydratation et la substitution par HBr : à partir de quelle espèce les deux chemins se séparent-ils ?</li>
        <li>Affichez le rôle des espèces : pourquoi Br⁻ est-il un intermédiaire et non un produit ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Déshydratation : alcool → alcène + H₂O ; H est pris sur un carbone voisin de celui qui porte OH, d’où parfois plusieurs alcènes.</li>
        <li>Mécanisme : protonation de l’alcool, départ de l’eau (carbocation), perte de H⁺ ; on l’additionne pour obtenir l’équation.</li>
        <li>Catalyseur : consommé puis régénéré (H⁺). Intermédiaire : formé puis consommé (alcool protoné, carbocation).</li>
        <li>Avec HBr, Br⁻ attaque le carbocation : substitution de OH par Br ; HBr est un réactif.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  const scDefi = defi && (defi.genre === 'formule' ? <SceneAuto reaction={VUE[defi.d.a]}/> : <SceneAuto reaction={A.MECAS[defi.d.m].etapes[defi.etape || 0]} fleches/>);
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .al-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .al-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .al-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .al-in { animation: al-fondu 0.35s ease-out; } @keyframes al-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Réactivité des alcools</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Déshydratation, substitution, catalyseur ou intermédiaire : suivre un alcool, étape par étape.</div>
      {!enExplore && <div className={`al-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'formule' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['formule', 'Formule des alcènes'], ['roles', 'Rôle des espèces']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, VIO)}>{l}</button>)}</div>}
          {enDefi && defi && <div style={{ marginTop: 10 }}>{scDefi}</div>}
          {enGuide && cfg && <div className="al-in" key="scene"><PanneauAL key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauAL cfg={{ r: 'd1', fleches: true }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
