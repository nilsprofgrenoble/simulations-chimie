import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./spc1Modele";
import { Spectrophotometre, SpectreUV, DroiteEtalonnage, SpectreIR, CarteRayonnement, CarteCouleur, CarteIR, CarteBeer, COUL } from "./Spc1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 412 — « Spectroscopies UV-visible et IR, dosage par étalonnage » (première STL, SPCL, Chimie et développement durable, Analyses physico-chimiques).
//  Parcours 1 « Quel rayonnement, quelle couleur ? » : domaines UV, visible, IR ; structure et absorption dans le visible ; spectrophotomètre et A = log(I₀/I) ; couleur perçue et couleur absorbée ; spectres IR et table de données ; confirmer une structure.
//  Parcours 2 « Doser par étalonnage » : choix de λ, blanc, gamme d'étalonnage, loi de Beer-Lambert (k dépend de l'espèce, du solvant, de λ et de la cuve), concentration inconnue, limites.
//  Capacités visées (jamais affichées) : « Interaction rayonnement-matière, spectroscopies UV-visible et IR » et « Dosages par étalonnage spectrophotométrique » du programme de SPCL de 1STL (annexe 4).
//  Notions des séquences 4 et 5 du Moodle « CDD 1ère » de Montpellier, sans leurs situations, espèces ni valeurs (liste interdite : claude/suivi_voieB_1STL.md).
//  Corrections de Nils appliquées : IR = infrarouge moyen (4000 à 400–600 cm⁻¹) ; k dépend aussi de λ ; A = log(I₀/I) ; pas de RMN (hors programme de 1STL).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 412, CLES = ['spc1-guide-p1', 'spc1-guide-p2'];
declarerDefis(SIM_ID, [['inconnu', 'Identifier un colorant et le doser']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const r3 = v => Math.round(v * 1000) / 1000;

// Parcours 2 : boisson bleue au bleu brillant E133, gamme 1 à 8 µmol/L, cuve de 1 cm, λ = 630 nm
const GAMME = M.mesureGamme('e133', 630).map(([c, a]) => [c, r3(a)]);
const PENTE = Math.round(M.penteOrigine(GAMME) * 1000) / 1000; // affichée par le tableur
const CX_VRAI = 5.5e-6, AX = r3(M.absorbanceLue(M.absorbanceVraie('e133', CX_VRAI, 630)));
const A_SIROP = r3(M.absorbanceLue(M.absorbanceVraie('e133', 25e-6, 630)));
const TABLE_COLORANTS = M.COLORANTS.map(c => [c.nom, M.lambdaMax(c)]);

function TableIR() {
  const td = { padding: '4px 6px', borderTop: `1px solid ${KIT.bord}`, fontSize: 13.5, lineHeight: 1.35 };
  return <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 480, margin: '6px auto', background: '#fff' }}>
    <caption style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, padding: 4 }}>Table de données infrarouge</caption>
    <thead><tr style={{ background: '#f1f5f9' }}><th style={td}>liaison</th><th style={td}>σ (cm⁻¹)</th><th style={td}>bande</th></tr></thead>
    <tbody>{M.TABLE_IR.map(r => <tr key={r.l}><td style={{ ...td, fontWeight: 700 }}>{r.l}</td><td style={{ ...td, whiteSpace: 'nowrap' }}>{r.a} – {r.b}</td><td style={td}>{r.allure}</td></tr>)}</tbody>
  </table></div>;
}
function TableGamme({ pts, n = pts.length }) {
  const td = { padding: '4px 6px', borderTop: `1px solid ${KIT.bord}`, fontSize: 14, textAlign: 'center' };
  return <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 460, margin: '6px auto', background: '#fff' }}>
    <tbody>
      <tr><th style={{ ...td, textAlign: 'left' }}>C (µmol/L)</th>{pts.map(([c]) => <td key={c} style={td}>{nb(c, 1)}</td>)}</tr>
      <tr><th style={{ ...td, textAlign: 'left' }}>A</th>{pts.map(([c, a], i) => <td key={c} style={{ ...td, fontWeight: 700, color: BLEU }}>{i < n ? nb(a, 3) : '…'}</td>)}</tr>
    </tbody></table></div>;
}

// ---------- exploration ----------
function Exploration() {
  const [id, setId] = useState('e133'), [Cmu, setCmu] = useState(5), [ell, setEll] = useState(1), [lam, setLam] = useState(500), [touche, setTouche] = useState(false);
  const [mol, setMol] = useState('ethanol'), [ouv, setOuv] = useState({ sol: true, ir: false });
  const c = M.colorant(id), C = Cmu * 1e-6, Av = M.absorbanceVraie(c, C, lam, ell), A = M.absorbanceLue(Av), cmax = c.id === 'e133' ? 20 : 100;
  const act = f => { f(); setTouche(true); };
  return (
    <div className="spc1-ex">
      <div style={{ ...styleBoite, padding: 6 }}>
        <Spectrophotometre lam={lam} A={A} coul={M.couleurPercue(c, C, ell)} cuve={`${c.court} · ${nb(Cmu, 1)} µmol/L · ${nb(ell, 1)} cm`} />
        <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '6px 8px' }}>{touche ? 'Le spectre, la couleur de la solution et l’absorbance suivent vos réglages.' : <><span className="spc1-pulse" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#ea580c', marginRight: 6 }} />Faites glisser la longueur d’onde : où l’absorbance est-elle la plus grande ?</>}</div>
        <div style={{ margin: '0 8px' }}><Curseur nom="Longueur d’onde λ (nm)" valeur={lam} onChange={v => act(() => setLam(v))} min={M.LMIN} max={M.LMAX} pas={2} couleur="#ea580c" /></div>
        <SpectreUV courbes={[{ c, C, ell, coul: BLEU }]} lam={lam} domaines Amax={Math.max(0.3, M.absorbanceLue(M.absorbanceVraie(c, cmax * 1e-6, M.lambdaMax(c), ell)) * 1.05)} />
        <Chips items={[['λ', `${lam}${NB}nm`, '#0f172a'], ['A', nb(A, 3), BLEU], ['I/I₀', `${nb(100 * M.transmis(A), A > 2 ? 1 : 0)}${NB}%`, '#475569'], ['couleur perçue', M.complementaire(M.lambdaMax(c))?.percue || '—', '#be185d']]} />
        <DroiteEtalonnage pts={[]} pente={M.epsilon(c, lam) * ell * 1e-6} points2={[[Cmu, A]]} cmax={cmax} amax={2.6} label={`Absorbance mesurée (cercle rouge) et droite de Beer-Lambert à ${lam} nm.`} />
        <div style={{ fontSize: 13, color: KIT.txt2, margin: '0 8px 6px' }}>Droite bleue : la loi de Beer-Lambert. Cercle rouge : ce que mesure l’appareil. Au-delà de A ≈ 1,5, la mesure s’écarte de la droite.</div>
      </div>
      <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
        <Section titre={`Solution · ${c.court} · ${nb(Cmu, 1)} µmol/L`} ouvert={ouv.sol} onBascule={() => setOuv(o => ({ ...o, sol: !o.sol }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Colorant" valeur={id} onChange={v => act(() => { setId(v); setCmu(v === 'e133' ? 5 : 25); })} options={M.COLORANTS.map(x => [x.id, x.nom])} />
            <Curseur nom="Concentration C (µmol/L)" valeur={Cmu} onChange={v => act(() => setCmu(v))} min={0} max={cmax} pas={cmax > 50 ? 1 : 0.5} decimales={1} couleur={BLEU} />
            <Choix nom="Longueur de la cuve" valeur={ell} onChange={v => act(() => setEll(Number(v)))} options={[[0.5, '0,5 cm'], [1, '1 cm'], [2, '2 cm']]} />
          </div>
        </Section>
        <Section titre={`Spectres infrarouges · ${M.moleculeIR(mol).nom}`} ouvert={ouv.ir} onBascule={() => setOuv(o => ({ ...o, ir: !o.ir }))}>
          <Choix nom="Molécule" valeur={mol} onChange={setMol} options={M.MOLECULES_IR.map(x => [x.id, `${x.nom} (${x.f})`])} />
          <SpectreIR m={mol} />
          <TableIR />
        </Section>
      </div>
    </div>);
}

export function SimulationSpc1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suivi, noter] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('spc1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [r, setR] = useState({ lam: 500, nMes: 0, mesX: false, ir: 'acide' });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okLam = Math.abs(r.lam - 630) <= 10;

  const ETAPES1 = [
    { id: 'domaines', titre: 'UV, visible, infrarouge',
      texte: <>Une molécule absorbe certaines radiations. Dans l’<strong>ultraviolet</strong> (UV, environ 190 à 400{NB}nm) et le <strong>visible</strong> (400 à 800{NB}nm), l’énergie absorbée modifie l’état des <strong>électrons</strong> (l’UV lointain, sous 190 nm, existe aussi : l’éthène y absorbe vers 170 nm). Dans l’<strong>infrarouge moyen</strong> (longueurs d’onde de 2,5 à 25{NB}µm environ), elle fait <strong>vibrer les liaisons</strong>.</>,
      tache: { type: 'qcm', q: 'Quel rayonnement fait vibrer les liaisons d’une molécule ?', ordreFixe: true, bonne: 2,
        options: ['Les rayons UV, de longueur d’onde inférieure à 400 nm', 'La lumière visible, de 400 à 800 nm', 'L’infrarouge moyen', 'Les ondes radio de la bande FM, vers 100 MHz'],
        expl: 'L’infrarouge moyen fait vibrer les liaisons : chaque type de liaison absorbe à des nombres d’onde caractéristiques. UV et visible agissent sur les électrons.',
        indice: 'Relisez le texte : quel domaine agit sur les liaisons, et non sur les électrons ?' } },
    { id: 'conjug', titre: 'Pourquoi certaines molécules sont colorées',
      texte: <>L’éthène (une seule double liaison C=C) absorbe vers 170{NB}nm. Le β-carotène, pigment de la carotte, possède <strong>11 doubles liaisons conjuguées</strong> (en alternance avec des liaisons simples) et absorbe vers 450{NB}nm. Plus le système de doubles liaisons conjuguées est étendu, plus la longueur d’onde absorbée est grande.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces deux espèces est colorée ?', ordreFixe: true, bonne: 1,
        options: ['L’éthène, car il absorbe un rayonnement', 'Le β-carotène, qui absorbe dans le visible', 'Les deux, puisque les deux molécules absorbent', 'Aucune : seuls les ions métalliques sont colorés'],
        expl: 'Une espèce est colorée si elle absorbe dans le visible (400 à 800 nm). L’éthène n’absorbe que dans l’UV : il est incolore. Le β-carotène absorbe le bleu : il paraît orangé.',
        indice: 'Où se situent 170 nm et 450 nm : UV ou visible ?' } },
    { id: 'spectro', titre: 'Le spectrophotomètre et l’absorbance',
      texte: <>Le spectrophotomètre sélectionne une radiation de longueur d’onde λ, qui traverse la cuve. Il compare l’intensité I<sub>0</sub> qui entre dans la cuve et l’intensité I qui en sort : l’<strong>absorbance</strong> vaut <strong>A = log(<Frac haut={<>I<sub>0</sub></>} bas="I" />)</strong> (sans unité). Une solution ne laisse passer que <strong>20{NB}%</strong> de la lumière : I = 0,20 × I<sub>0</sub>.</>,
      tache: { type: 'num', q: 'Quelle est son absorbance ?', unite: '', vrai: Math.log10(5), tol: 0.02, cs: 2, carnet: 'A quand 20 % de la lumière passe',
        calcul: () => ['frac(I₀|I) = frac(1|0,20) = 5,0', 'A = log(5,0) = 0,70'],
        pieges: [[-Math.log10(5), 'A est positive : c’est log(frac(I₀|I)), pas log(frac(I|I₀)).'], [5, 'Il faut le logarithme du rapport.'], [0.2, 'C’est la fraction transmise : prenez log(frac(I₀|I)).']],
        expl: 'A = log(frac(1|0,20)) = log 5,0 ≈ 0,70.', indice: 'Calculez d’abord le rapport I₀ divisé par I, puis son logarithme (touche log).' } },
    { id: 'couleur', titre: 'Couleur absorbée, couleur perçue',
      retenirTitre: 'Rayonnement et structure', retenir: <><CarteRayonnement /><ul style={ULS}><li>UV et visible : électrons ; infrarouge : vibrations des liaisons.</li><li>Beaucoup de doubles liaisons conjuguées : absorption dans le visible, espèce colorée.</li></ul></>,
      texte: <>Voici le spectre d’une boisson colorée par le <strong>bleu brillant E133</strong>. Une solution éclairée en lumière blanche paraît de la <strong>couleur complémentaire</strong> de celle qu’elle absorbe le plus (opposée sur le cercle chromatique : violet et jaune, bleu et orange, vert et rouge).</>,
      tache: { type: 'qcm', q: 'Vers quelle longueur d’onde l’absorption est-elle maximale, et quelle couleur perçoit-on ?', ordreFixe: true, bonne: 3,
        options: ['Vers 410 nm : le violet est absorbé, la boisson paraît jaune', 'Vers 630 nm : l’orange-rouge est absorbé, la boisson paraît orange', 'Vers 310 nm : l’UV est absorbé, la boisson paraît incolore', 'Vers 630 nm : la boisson paraît bleue'],
        expl: 'Le maximum est vers 630 nm (orange-rouge). On perçoit la couleur complémentaire, le bleu. Les bandes vers 310 et 410 nm sont faibles devant celle de 630 nm.',
        indice: 'Repérez le sommet le plus haut, puis la couleur opposée sur le cercle chromatique.' } },
    { id: 'jaune', titre: 'Retrouver une boisson jaune',
      texte: <>Deux spectres, A et B, ont été enregistrés pour deux colorants, l’un jaune, l’autre rouge.</>,
      tache: { type: 'qcm', q: 'Quel spectre est celui du colorant jaune ?', ordreFixe: true, bonne: 0,
        options: ['Le spectre A, maximal vers 430 nm', 'Le spectre B, maximal vers 500 nm', 'Celui qui absorbe le plus le jaune, vers 580 nm', 'Impossible à dire sans connaître les concentrations'],
        expl: 'Une solution jaune absorbe le violet-bleu (vers 430 nm), complémentaire du jaune : c’est le spectre A (tartrazine E102). Le spectre B absorbe le vert : la solution paraît rouge.',
        indice: 'Quelle couleur est opposée au jaune sur le cercle chromatique ?' } },
    { id: 'ir', titre: 'Un spectre infrarouge',
      retenirTitre: 'Couleur perçue', retenir: <><CarteCouleur /><ul style={ULS}><li>Couleur perçue = couleur complémentaire de la couleur la plus absorbée.</li><li>Une espèce incolore n’absorbe pas dans le visible.</li></ul></>,
      texte: <>En infrarouge, on trace la <strong>transmittance</strong> (pourcentage de lumière transmise) en fonction du <strong>nombre d’onde</strong> σ, inverse de la longueur d’onde, en cm⁻¹. Les spectromètres usuels couvrent l’infrarouge moyen, de <strong>4000 à 400–600{NB}cm⁻¹</strong>. Une <strong>bande</strong> (creux) signale une liaison. Comparez le spectre de l’éthanol à la table.</>,
      tache: { type: 'qcm', q: 'Quelle liaison est responsable de la bande large vers 3350 cm⁻¹ ?', ordreFixe: true, bonne: 1,
        options: ['C–H', 'O–H d’un alcool', 'C=O', 'O–H d’un acide carboxylique'],
        expl: 'La table donne O–H (alcool) entre 3200 et 3400 cm⁻¹, bande forte et large : c’est le groupe hydroxyle de l’éthanol. Les bandes vers 2900 cm⁻¹ sont dues aux liaisons C–H.',
        indice: 'Cherchez dans la table la liaison dont l’intervalle contient 3350 cm⁻¹ et dont la bande est large.' } },
    { id: 'famille', titre: 'Identifier une famille',
      texte: <>Voici le spectre infrarouge d’un liquide de formule brute C₃H₆O, à analyser avec la table.</>,
      tache: { type: 'qcm', q: 'À quelle famille appartient-il ?', ordreFixe: true, bonne: 2,
        options: ['Un alcool : il y a une bande vers 3000 cm⁻¹', 'Un acide carboxylique : il y a une bande C=O', 'Carbonylée sans O–H : cétone possible', 'Une amine : la bande vers 1715 cm⁻¹ est due à N–H'],
        expl: 'Bande forte et fine vers 1715 cm⁻¹ : C=O. Pas de bande large entre 2500 et 3400 cm⁻¹ : pas de O–H. Avec la formule brute C₃H₆O, c’est compatible avec une cétone (ici la propanone). Les bandes de l’empreinte, comme celle vers 1220 cm⁻¹, ne sont pas à interpréter ici. Un acide carboxylique aurait aussi une très large bande O–H.',
        indice: 'Repérez d’abord la bande la plus forte, puis vérifiez s’il y a une bande large au-dessus de 2500 cm⁻¹.' } },
    { id: 'synthese', titre: 'Confirmer un produit de synthèse',
      texte: <>On fait réagir l’acide propanoïque avec le méthanol pour obtenir un <strong>ester</strong>, le propanoate de méthyle CH₃–CH₂–COO–CH₃. Comparez le spectre du réactif et celui du produit obtenu.</>,
      tache: { type: 'qcm', q: 'Le spectre du produit est-il compatible avec la formation de l’ester ?', ordreFixe: true, bonne: 1,
        options: ['Non : il y a toujours une bande C=O, donc l’acide reste', 'Oui : la très large bande O–H a disparu, la bande C=O est là', 'Non : un ester n’absorbe pas du tout en infrarouge', 'Oui : le produit absorbe dans le visible, il est coloré'],
        expl: 'L’ester garde la liaison C=O (vers 1740 cm⁻¹) et présente une forte bande C–O vers 1200 cm⁻¹, mais il n’a plus de groupe O–H : la très large bande de l’acide entre 2500 et 3200 cm⁻¹ a disparu. Le spectre est compatible avec la formation de l’ester ; avec la table, il la rend très probable.',
        indice: 'Quelle liaison possède l’acide carboxylique et pas l’ester ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Spectre infrarouge', retenir: <><CarteIR /><ul style={ULS}><li>Infrarouge moyen : transmittance en fonction du nombre d’onde, de 4000 à 400–600 cm⁻¹.</li><li>O–H large, C–H vers 2900, C=O forte et fine vers 1700 : comparer à une table.</li></ul></>,
      texte: <>Vous savez relier le type de rayonnement absorbé à la structure, définir l’absorbance, relier couleur perçue et longueur d’onde absorbée, et utiliser une table de données pour identifier ou confirmer une structure à partir d’un spectre. Parcours suivant : « 2. Doser par étalonnage ».</>, tache: null },
  ];

  const ETAPES2 = [
    { id: 'lmax', titre: 'Choisir la longueur d’onde',
      texte: <>On veut doser le bleu brillant E133 d’une boisson. Pour une meilleure sensibilité, on règle le spectrophotomètre à la longueur d’onde où l’absorbance est <strong>maximale</strong>, notée λ<sub>max</sub>. Réglez λ avec le curseur.</>,
      tache: { type: 'action', ok: okLam, consigne: okLam ? `✓ λ = ${r.lam} nm : vous êtes au maximum d’absorption.` : 'Déplacez le curseur de la longueur d’onde.', attente: okLam ? null : 'L’absorbance n’est pas encore à son maximum.' } },
    { id: 'blanc', titre: 'Faire le blanc',
      texte: <>Avant les mesures, on fait le <strong>« blanc »</strong> (zéro d’absorbance) : l’appareil retranche ainsi ce qu’absorbent la cuve et le solvant.</>,
      tache: { type: 'qcm', q: 'Que place-t-on dans la cuve pour faire le blanc ?', ordreFixe: true, bonne: 2,
        options: ['La solution la plus concentrée de la gamme', 'Rien : une cuve vide suffit toujours pour le zéro', 'Le solvant seul, ici l’eau distillée', 'La boisson à doser, sans la diluer'],
        expl: 'Le blanc se fait avec une cuve contenant tout sauf l’espèce dosée, ici l’eau : l’absorbance mesurée ensuite est due au seul colorant.',
        indice: 'On veut que l’absorbance affichée soit due uniquement au colorant.' } },
    { id: 'gamme', titre: 'Mesurer la gamme d’étalonnage',
      texte: <>On a préparé une <strong>gamme</strong> de 5 solutions étalons par dilution d’une solution mère de E133 à 10,0{NB}µmol/L (5,0 ; 10,0 ; 20,0 ; 30,0 et 40,0{NB}mL complétés à 50,0{NB}mL en fiole jaugée) : de 1,0 à 8,0{NB}µmol/L. Mesurez leur absorbance à 630{NB}nm.</>,
      tache: { type: 'action', ok: r.nMes >= 5, consigne: r.nMes >= 5 ? '✓ Les 5 étalons sont mesurés.' : `Étalons mesurés : ${r.nMes} sur 5.`, attente: null } },
    { id: 'loi', titre: 'La loi de Beer-Lambert',
      texte: <>Le tableur trace A en fonction de C et propose la modélisation <strong>A = {nb(PENTE, 3)} × C</strong> (C en µmol/L), une droite qui passe par l’origine et très près de tous les points.</>,
      tache: { type: 'qcm', q: 'Que montre cette courbe d’étalonnage ?', ordreFixe: true, bonne: 0,
        options: ['A est proportionnelle à C : la loi de Beer-Lambert est vérifiée', 'A diminue quand C augmente : la solution devient plus claire', 'A ne dépend pas de C, seulement de la longueur d’onde λ', 'A est proportionnelle à λ : la droite donne la couleur perçue'],
        expl: `Une droite passant par l’origine traduit la proportionnalité : A = k × C, loi de Beer-Lambert. Ici k = ${nb(PENTE, 3)} L/µmol, soit ${nb(PENTE * 10, 2)} × 10⁵ L/mol.`,
        indice: 'Une droite qui passe par l’origine traduit quelle relation entre A et C ?' } },
    { id: 'k', titre: 'De quoi dépend k ?',
      texte: <>Dans A = k × C, le coefficient k s’exprime en L/mol (ou L/µmol). On a mesuré k avec une cuve de 1{NB}cm, à 630{NB}nm, dans l’eau.</>,
      tache: { type: 'qcm', q: 'De quoi dépend le coefficient k ?', ordreFixe: true, bonne: 2,
        options: ['Uniquement de la concentration de la solution étudiée', 'Uniquement de l’espèce chimique qui est dissoute', 'De l’espèce, du solvant, de λ et de la cuve', 'De la couleur de la cuve et de l’éclairage de la salle'],
        expl: 'k dépend de l’espèce, du solvant, de la longueur d’onde et de la longueur de cuve traversée (k double si la cuve est deux fois plus longue). Il ne dépend pas de C : c’est le coefficient de proportionnalité.',
        indice: 'Changez λ ou la cuve en exploration : la pente de la droite change-t-elle ?' } },
    { id: 'cx', titre: 'Doser la boisson',
      retenirTitre: 'Loi de Beer-Lambert', retenir: <><CarteBeer /><ul style={ULS}><li>A = log(frac(I₀|I)) = k × C, pour une solution limpide et diluée.</li><li>k dépend de l’espèce, du solvant, de λ et de la longueur de la cuve.</li></ul></>,
      texte: <>Mesurez l’absorbance de la boisson (même cuve, λ = 630{NB}nm), puis utilisez la droite d’étalonnage A = {nb(PENTE, 3)} × C (C en µmol/L).</>,
      tache: { type: 'num', q: 'Quelle est la concentration en E133 de la boisson (en µmol/L) ?', unite: 'µmol/L', vrai: AX / PENTE, tol: 0.10, cs: 2, carnet: 'C de E133 dans la boisson',
        bloque: r.mesX ? null : 'Mesurez d’abord l’absorbance de la boisson.',
        calcul: () => [`Aₓ = ${nb(AX, 3)}`, `Cₓ = frac(Aₓ|k) = frac(${nb(AX, 3)}|${nb(PENTE, 3)})`, `Cₓ = ${nb(AX / PENTE, 2)} µmol/L`],
        pieges: [[AX * PENTE, 'On divise A par k (et non l’inverse).'], [PENTE / AX, 'Fraction renversée : C = A divisé par k.']],
        expl: `Cₓ = frac(${nb(AX, 3)}|${nb(PENTE, 3)}) ≈ ${nb(AX / PENTE, 1)} µmol/L, bien dans la gamme (1,0 à 8,0 µmol/L). On peut aussi lire Cₓ sur la droite.`,
        indice: 'Isolez C dans A = k × C, ou lisez l’abscisse du point de la droite d’ordonnée Aₓ.' } },
    { id: 'limite', titre: 'Une solution trop concentrée',
      texte: <>On mesure maintenant un <strong>sirop</strong> bleu non dilué : l’appareil affiche <strong>A = {nb(A_SIROP, 2)}</strong>, bien au-dessus de l’étalon le plus concentré (A ≈ 1,03).</>,
      tache: { type: 'qcm', q: 'Que faire pour le doser ?', ordreFixe: true, bonne: 3,
        options: ['Prolonger la droite et lire la concentration', 'Changer de longueur d’onde pour lire une absorbance plus grande', 'Prendre une cuve plus longue', 'Le diluer pour que A soit dans la gamme'],
        expl: 'Hors de la gamme, rien ne garantit la proportionnalité : aux grandes absorbances, l’appareil ne reçoit presque plus de lumière (la mesure s’écarte de la droite). On dilue précisément le sirop (par exemple 10 fois), on le mesure, puis on multiplie par le facteur de dilution.',
        indice: 'La droite d’étalonnage n’est vérifiée qu’entre les étalons extrêmes.' } },
    { id: 'trouble', titre: 'Les limites de la loi',
      texte: <>La loi de Beer-Lambert suppose que la lumière n’est perdue que par absorption.</>,
      tache: { type: 'qcm', q: 'Dans quel cas ne peut-on pas l’utiliser ?', ordreFixe: true, bonne: 0,
        options: ['Solution trouble ou trop concentrée', 'Solution diluée et limpide, mesurée à λmax', 'Solution colorée en bleu', 'Mesure faite dans une cuve de 1 cm'],
        expl: 'Un trouble (particules, précipité) diffuse la lumière : I diminue sans absorption, A est faussée. Trop concentrée, la solution sort du domaine de proportionnalité.',
        indice: 'Que fait un précipité à la lumière qui traverse la cuve ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez choisir λ, faire le blanc, mesurer une gamme d’étalonnage, utiliser la loi de Beer-Lambert et ses limites, et déterminer une concentration inconnue. En exploration, changez de colorant, de cuve et de concentration ; en défi, identifiez un colorant par son spectre et dosez-le.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = () => setDefi({ ...M.tirageDefi(), lam: 500, rep: '', col: '', verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défi</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  const E133 = { c: 'e133', C: 6e-6, coul: BLEU };
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'domaines') return b(<><SpectreUV courbes={[E133]} domaines label="Spectre d’absorption d’un colorant, de 250 à 800 nm : zone UV à gauche de 400 nm." />
        <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '4px 8px' }}>L’infrarouge commence au-delà de 800 nm : un autre appareil est nécessaire.</div></>);
      if (idE === 'conjug') return b(<div style={{ padding: '8px 10px', fontSize: 15, lineHeight: 1.7, color: KIT.txt }}>
        <div><strong>Éthène</strong> : H₂C=CH₂ (une double liaison) → absorbe vers 170{NB}nm</div>
        <div><strong>β-carotène</strong> : C₄₀H₅₆, chaîne de 11 doubles liaisons C=C conjuguées → absorbe vers 450{NB}nm</div>
        <div style={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden', margin: '8px 0' }}>{[['#7c3aed', 'UV', 2], ['#3b82f6', '', 1], ['#22c55e', '', 1], ['#facc15', '', 1], ['#f97316', '', 1], ['#ef4444', '', 1]].map(([c, t, f], i) => <div key={i} style={{ flex: f, background: c, color: '#fff', fontSize: 13, fontWeight: 700, textAlign: 'center' }}>{t}</div>)}</div>
        <div style={{ fontSize: 13.5, color: KIT.txt2 }}>UV : 190 à 400 nm · visible : 400 à 800 nm</div></div>);
      if (idE === 'spectro') return b(<Spectrophotometre lam={630} A={null} coul="#bfdbfe" />);
      if (idE === 'couleur') return b(<SpectreUV courbes={[E133]} label="Spectre d’absorption de la boisson bleue, de 250 à 800 nm." />);
      if (idE === 'jaune') return b(<SpectreUV courbes={[{ c: 'e102', C: 30e-6, coul: '#ca8a04', nom: 'A' }, { c: 'e129', C: 30e-6, coul: '#be123c', nom: 'B' }]} label="Deux spectres d’absorption, A et B, de 250 à 800 nm." />);
      if (idE === 'ir') return b(<><SpectreIR m="ethanol" /><TableIR /></>);
      if (idE === 'famille') return b(<><SpectreIR m="propanone" titre={false} label="Spectre infrarouge d’un liquide inconnu." /><TableIR /></>);
      if (idE === 'synthese') return b(<><div style={{ display: 'flex', gap: 6, margin: '4px 8px' }}>{[['acide', 'Réactif : acide propanoïque'], ['ester', 'Produit obtenu']].map(([k, t]) => <button key={k} onClick={() => set('ir', k)} aria-pressed={r.ir === k} style={stylePetitBouton(r.ir === k, BLEU)}>{t}</button>)}</div>
        <SpectreIR m={r.ir === 'acide' ? 'propanoique' : 'propanoate'} titre={false} label={r.ir === 'acide' ? 'Spectre infrarouge de l’acide propanoïque.' : 'Spectre infrarouge du produit obtenu.'} /><TableIR /></>);
      return b(<><SpectreIR m="propanoate" /><TableIR /></>);
    }
    if (idE === 'lmax') { const A = M.absorbanceLue(M.absorbanceVraie('e133', 6e-6, r.lam));
      return b(<><Spectrophotometre lam={r.lam} A={A} coul={M.couleurPercue('e133', 6e-6)} cuve="solution de E133" />
        <div style={{ margin: '4px 8px' }}><Curseur nom="Longueur d’onde λ (nm)" valeur={r.lam} onChange={v => set('lam', v)} min={400} max={800} pas={2} couleur="#ea580c" /></div>
        <SpectreUV courbes={[E133]} lam={r.lam} /></>); }
    if (idE === 'blanc') return b(<Spectrophotometre lam={630} A={0} coul="#f8fafc" cuve="blanc" />);
    if (idE === 'gamme') { const n = r.nMes;
      return b(<><Spectrophotometre lam={630} A={n ? GAMME[n - 1][1] : null} coul={n ? M.couleurPercue('e133', GAMME[n - 1][0] * 1e-6) : '#f8fafc'} cuve={n ? `étalon S${n}` : 'cuve'} />
        <div style={{ display: 'flex', gap: 6, margin: '4px 8px', flexWrap: 'wrap' }}><button onClick={() => set('nMes', Math.min(5, n + 1))} disabled={n >= 5} style={stylePetitBouton(false, BLEU)}>{n >= 5 ? 'Gamme mesurée' : `Mesurer l’étalon S${n + 1}`}</button>
          <button onClick={() => set('nMes', 0)} style={stylePetitBouton(false, '#334155')}>Recommencer</button></div>
        <TableGamme pts={GAMME} n={n} /><DroiteEtalonnage pts={GAMME.slice(0, n)} /></>); }
    if (idE === 'loi' || idE === 'k') return b(<><TableGamme pts={GAMME} /><DroiteEtalonnage pts={GAMME} pente={PENTE} /></>);
    if (idE === 'cx') return b(<>
      <Spectrophotometre lam={630} A={r.mesX ? AX : null} coul={M.couleurPercue('e133', CX_VRAI)} cuve="boisson" />
      <div style={{ margin: '4px 8px' }}><button onClick={() => set('mesX', true)} disabled={r.mesX} style={stylePetitBouton(r.mesX, BLEU)}>{r.mesX ? 'Boisson mesurée' : 'Mesurer la boisson'}</button></div>
      <DroiteEtalonnage pts={GAMME} pente={PENTE} Ax={r.mesX ? AX : null} /></>);
    if (idE === 'limite') return b(<DroiteEtalonnage pts={GAMME} pente={PENTE} ligneA={A_SIROP} amax={2.6} cmax={10} label={`Courbe d’étalonnage et absorbance du sirop, ${nb(A_SIROP, 2)}, au-dessus de la gamme (cercle rouge à droite).`} />);
    return b(<DroiteEtalonnage pts={GAMME} pente={PENTE} Ax={AX} Cx={AX / PENTE} />);
  }

  // ---------- défi ----------
  const dc = defi && M.colorant(defi.c);
  const gD = defi && defi.gamme.map(C => [C, r3(M.absorbanceLue(M.absorbanceVraie(dc, C * 1e-6, defi.lam)))]);
  const pD = defi && M.penteOrigine(gD), AxD = defi && r3(M.absorbanceLue(M.absorbanceVraie(dc, defi.Cmu * 1e-6, defi.lam)));
  const vraiD = defi && (pD > 0 ? AxD / pD : NaN);
  const xD = defi ? lireNombre(defi.rep) : NaN;
  const okC = defi && Number.isFinite(vraiD) && (accepte(xD, defi.rep, defi.Cmu, 0.10) || accepte(xD, defi.rep, vraiD, 0.10));
  const okCol = defi && defi.col === defi.c;
  const toutOk = okC && okCol;
  const assezA = defi && AxD >= 0.1;
  const majD = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => { setDefi(d => ({ ...d, verifie: true })); noter(toutOk); };
  const diagC = defi && diagnostiquer(defi.rep, vraiD, { tol: 0.05, pieges: [[AxD * pD, 'On divise A par la pente (et non l’inverse).'], [vraiD * 1000, 'Le résultat est demandé en µmol/L.']] });
  const voletDefi = defi && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : identifier un colorant et le doser</div>
    <div style={{ ...lbl, marginBottom: 6 }}>Une boisson contient un seul colorant. Réglez la longueur d’onde, identifiez le colorant à l’aide de la table, puis déterminez sa concentration grâce à la gamme d’étalonnage de ce colorant (mesurée automatiquement à la longueur d’onde choisie).</div>
    <div style={{ fontSize: 14, margin: '4px 0 8px' }}>Table : {TABLE_COLORANTS.map(([n, l]) => <span key={n} style={{ display: 'inline-block', marginRight: 10 }}>{n} : λ<sub>max</sub> = {l}{NB}nm</span>)}</div>
    <Choix nom="Colorant" valeur={defi.col} onChange={v => majD({ col: v })} options={[['', 'choisir…'], ...M.COLORANTS.map(c => [c.id, c.nom])]} />
    <label style={{ display: 'block', fontSize: 14.5, color: KIT.txt, margin: '8px 0' }}>Concentration de la boisson
      <span style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 3 }}><input inputMode="decimal" value={defi.rep} onChange={ev => majD({ rep: ev.target.value })} style={{ ...sel, width: 140 }} />µmol/L</span></label>
    <IndiceDefi cache={toutOk && defi.verifie}>Le colorant : la longueur d’onde du maximum du spectre. La concentration : C<sub>x</sub> = <Frac haut={<>A<sub>x</sub></>} bas="pente de la droite" />, avec une absorbance mesurée de préférence à λ<sub>max</sub>.</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: toutOk ? '#15803d' : '#dc2626' }}>
      {toutOk ? `✓ Bravo : ${dc.nom}, ${nb(defi.Cmu, 1)} µmol/L.` : <ul style={{ margin: 0, paddingLeft: 18 }}>
        {!okCol && <li>Colorant : {defi.col ? 'ce n’est pas lui : comparez la position du maximum du spectre à la table.' : 'choisissez un colorant.'}</li>}
        {!okC && <li>Concentration : {diagC}{!assezA ? ' Votre absorbance est très faible : mesurez plutôt au maximum du spectre.' : ''}</li>}</ul>}</div>}
    {defi.verifie && !toutOk && <VoirCorrection>Maximum du spectre vers {M.lambdaMax(dc)}{NB}nm : {dc.nom}. À {defi.lam}{NB}nm, pente de la droite ≈ {nb(pD, 4)} L/µmol et A<sub>x</sub> = {nb(AxD, 3)}, donc C<sub>x</sub> = <Frac haut={nb(AxD, 3)} bas={nb(pD, 4)} /> ≈ {nb(vraiD, 1)}{NB}µmol/L.</VoirCorrection>}
  </div>);
  const sceneDefi = defi && (<>
    <Spectrophotometre lam={defi.lam} A={AxD} coul={M.couleurPercue(dc, defi.Cmu * 1e-6)} cuve="boisson inconnue" />
    <div style={{ margin: '4px 8px' }}><Curseur nom="Longueur d’onde λ (nm)" valeur={defi.lam} onChange={v => setDefi(d => ({ ...d, lam: v, verifie: false }))} min={400} max={800} pas={2} couleur="#ea580c" /></div>
    <SpectreUV courbes={[{ c: dc, C: defi.Cmu * 1e-6, coul: '#334155' }]} lam={defi.lam} label="Spectre d’absorption de la boisson inconnue." />
    <TableGamme pts={gD} />
    <DroiteEtalonnage pts={gD} pente={pD} Ax={AxD} cmax={defi.gamme[4] * 1.25} amax={Math.max(0.4, Math.ceil(Math.max(gD[4][1], AxD) * 1.15 * 5) / 5)} label={`Gamme d’étalonnage mesurée à ${defi.lam} nm et absorbance de la boisson.`} />
  </>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Spectres UV-visible</strong> : somme de bandes en cloche ; coefficients d’absorption molaire et λ<sub>max</sub> approchés (ordres de grandeur des tables : E133 environ 1,3 × 10⁵ L·mol⁻¹·cm⁻¹ à 630 nm ; E102 environ 2,7 × 10⁴ à 427 nm ; E129 environ 2,5 × 10⁴ à 504 nm). Les spectres réels ont d’autres détails.</li>
      <li><strong>Loi de Beer-Lambert</strong> : A = k × C avec k = ε × ℓ (ε dépend de l’espèce, du solvant et de λ ; ℓ longueur de cuve). Valable pour une solution limpide et diluée, lumière monochromatique.</li>
      <li><strong>Écart aux grandes absorbances</strong> : l’appareil simulé reçoit 0,3 % de lumière parasite ; au-delà de A ≈ 1,5, l’absorbance lue est plus faible que celle de la loi. Ce seuil dépend de l’appareil : il n’y a pas de limite de concentration universelle.</li>
      <li><strong>Gamme du parcours</strong> : petites erreurs de préparation et de mesure (moins de 1 %), toujours les mêmes ; la droite du tableur passe par l’origine (méthode des moindres carrés).</li>
      <li><strong>Couleur perçue</strong> : modèle simplifié à trois bandes (rouge, vert, bleu) et cercle chromatique à six couleurs ; les limites entre couleurs sont arrondies.</li>
      <li><strong>Infrarouge</strong> : spectres schématiques (positions des bandes réalistes, formes simplifiées) ; spectromètres de l’infrarouge moyen, 4000 à 400–600 cm⁻¹ ; σ = frac(1|λ). Table de données : intervalles usuels.</li>
      <li><strong>Boisson et sirop</strong> : situations inventées ; un seul colorant, pas d’autre espèce absorbante à la longueur d’onde choisie.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Doublez la longueur de la cuve : que devient l’absorbance ? et la pente de la droite ?</li>
        <li>Réglez λ loin du maximum : la droite reste-t-elle une droite ? Pourquoi préfère-t-on λ<sub>max</sub> ?</li>
        <li>Augmentez beaucoup la concentration de E133 : à partir de quelle absorbance la mesure quitte-t-elle la droite ?</li>
        <li>Spectres infrarouges : quelle bande distingue l’acide propanoïque de son ester ? et l’amine des autres molécules ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>UV et visible : électrons ; infrarouge moyen : vibrations des liaisons.</li>
        <li>Couleur perçue = complémentaire de la couleur la plus absorbée.</li>
        <li>A = log(frac(I₀|I)) = k × C ; k dépend de l’espèce, du solvant, de λ et de la cuve.</li>
        <li>Dosage par étalonnage : λ<sub>max</sub>, blanc, gamme, droite, A<sub>x</sub> dans la gamme.</li>
        <li>Infrarouge : O–H large, C–H vers 2900 cm⁻¹, C=O vers 1700 cm⁻¹ (table de données).</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .spc1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .spc1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .spc1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .spc1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .spc1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        @keyframes spc1p { 0% { opacity: .9; } 70% { opacity: .1; } 100% { opacity: .9; } }
        .spc1-pulse { animation: spc1p 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .spc1-pulse { animation: none; opacity: .5; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Spectroscopies UV-visible et IR, dosage par étalonnage</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Relier la <strong>structure</strong> d’une molécule au rayonnement qu’elle absorbe, expliquer sa <strong>couleur</strong>, lire un <strong>spectre infrarouge</strong> avec une table, puis <strong>doser</strong> une espèce colorée avec une gamme d’étalonnage et la <strong>loi de Beer-Lambert</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Quel rayonnement, quelle couleur ?'], [2, '2. Doser par étalonnage']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`spc1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.inconnu`} etat={suivi} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration />
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
