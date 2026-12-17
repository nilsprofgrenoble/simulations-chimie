import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./ctlModele";
import { Paillasse, VuDePres, LegendeVuDePres, GrapheO2, SvgProfil, SvgAutoclave, SvgEtapesSurface, SvgSurfaces, SvgSyn, SvgSiteActif, SvgActiviteT, SvgCycles, SvgRecyclage, SvgTypes } from "./CtlScenes";

// ====================================================
// SIM 443 — « Catalyse : homogène, hétérogène, enzymatique » (BTS Métiers de la chimie, Synthèse, chapitre « Cinétique et thermodynamique »).
//  Référentiel, module « Quels paramètres faire évoluer pour optimiser une transformation chimique ? », notion « Catalyse » (texte exact) :
//  « Identifier la nature de la catalyse mise en jeu dans une synthèse. » ; « Extraire et exploiter des informations sur les procédés industriels catalysés et biocatalysés. » ;
//  « Identifier une synthèse mettant en jeu une catalyse enzymatique et en citer les principales caractéristiques et les avantages. » ;
//  « Repérer, sur une représentation donnée, les interactions responsables de l’activité enzymatique. » ;
//  « Extraire d’un cycle catalytique donné les informations permettant d’expliquer la formation d’un produit principal et de sous-produits ainsi que la spécificité (syn, anti, régiosélectivité, …). » ;
//  « Relier l’efficacité d’un catalyseur au coût d’une production ». Notions : catalyse homogène (acido-basique, métaux de transition), hétérogène
//  (état de surface, adsorption/désorption, empoisonnement), enzymatique (conditions expérimentales, conformation, site actif), cycle catalytique, spécificité, efficacité.
//  Exploration : dismutation de H₂O₂ catalysée par Fe³⁺, par le platine, par la catalase (constantes de vitesse = valeurs illustratives, annoncées).
//  Notations : E_a (énergie d’activation), n (quantité de matière), TON (nombre de cycles), t½ (temps de demi-réaction), V(O₂).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 443, CLE = 'ctl-guide-v1', ECHELLE = 10, DUREE = 30;   // 30 s de lecture = 300 s simulées
declarerDefis(SIM_ID, [['nature', 'Nature de la catalyse d’un procédé'], ['cout', 'Nombre de cycles ou coût du catalyseur']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COULEUR = { sans: '#64748b', fe: '#c2410c', pt: '#334155', enz: '#16a34a' };
const nomEssai = r => r.type === 'sans' ? 'sans catalyseur' : r.type === 'fe' ? `Fe³⁺ ${r.fe} mL` : r.type === 'pt' ? `platine ${r.forme}${r.poison ? `, ${Math.round(r.poison * 100)} % empoisonné` : ''}` : `catalase pH ${r.pH}`;

// Expérience animée (vu de près + paillasse), lecture automatique, pour le parcours.
// Sur téléphone, le schéma du parcours est collé en bas de l'écran en taille réduite : on n'y garde que le « vu de près »
// (l'idée de l'étape) et une ligne de mesure, la paillasse restant visible en exploration.
function Experience({ reglages, titre, etroit }) {
  const L = useLecture(DUREE, true), k = M.constanteK(reglages), t = L.t * ECHELLE;
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {!etroit && <Paillasse k={k} t={t} reglages={reglages} etroit={etroit} titre={titre}/>}
      <div><VuDePres type={reglages.type} k={k} reste={Math.exp(-k * t)} actif={L.joue} forme={reglages.forme} poison={reglages.poison} T={reglages.T} pH={reglages.pH} etroit={etroit} titre={etroit ? titre : 'Vu de près'}/><LegendeVuDePres type={reglages.type}/></div>
      {etroit && <div style={{ fontSize: 14, textAlign: 'center', color: KIT.txt }}>Dioxygène recueilli : <strong>{Math.round(M.volumeO2(k, t))}{NB}mL</strong> au bout de {Math.round(t)}{NB}s</div>}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
        {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={stylePetitBouton(false)}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={L.demarrer} style={stylePetitBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer'}</button>}
      </div>
    </div>);
}

export function SimulationCatalyse() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviN, noterN] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'role', titre: 'Ce que fait un catalyseur',
      texte: <>Un <strong>catalyseur</strong> est une espèce qui accélère une transformation sans figurer dans son équation : on le retrouve intact à la fin. Le <strong>profil énergétique</strong> donne l’énergie E du système au cours de la réaction. La bosse à franchir est l’<strong>énergie d’activation</strong> E<sub>a</sub> : plus elle est haute, plus la réaction est lente.</>,
      tache: { type: 'qcm', q: 'D’après le profil, comment un catalyseur accélère-t-il la réaction ?', ordreFixe: true, bonne: 1,
        options: ['Il fournit l’énergie qui manque aux réactifs pour franchir la bosse', 'Il ouvre un autre chemin, à l’énergie d’activation plus faible', 'Il abaisse l’énergie des produits, ce qui rend la réaction totale', 'Il élève l’énergie des réactifs pour les rendre plus réactifs'],
        expl: 'Le catalyseur ne fournit pas d’énergie : il propose un autre mécanisme, en plusieurs étapes, dont les bosses sont plus basses. Réactifs et produits sont les mêmes : l’état final (et la constante d’équilibre K°) ne change pas.',
        indice: 'Comparez les deux courbes : partent-elles des mêmes réactifs ? Arrivent-elles aux mêmes produits ? Qu’est-ce qui diffère ?' } },
    { id: 'homogene', titre: 'Des ions fer(III) dans l’eau oxygénée',
      retenirTitre: 'Le rôle d’un catalyseur', retenir: <><SvgProfil carte/><ul style={ULS}><li>Autre chemin, d’énergie d’activation plus faible : la réaction est plus rapide.</li><li>Régénéré à la fin : il ne change ni l’état final ni K°.</li></ul></>,
      texte: <>On verse un peu de solution de chlorure de fer(III) dans 10{NB}mL d’eau oxygénée (solution de peroxyde d’hydrogène H<sub>2</sub>O<sub>2</sub>) : <strong>2 H<sub>2</sub>O<sub>2</sub>(aq) → 2 H<sub>2</sub>O(l) + O<sub>2</sub>(g)</strong>. Le dioxygène est recueilli dans une éprouvette retournée ; sans catalyseur, il ne s’en dégage presque pas. Vu de près, chaque ion Fe<sup>3+</sup> réagit, devient Fe<sup>2+</sup>, puis redevient Fe<sup>3+</sup>.</>,
      tache: { type: 'qcm', q: 'Les ions fer(III) accélèrent la décomposition de l’eau oxygénée. De quelle catalyse s’agit-il ?', ordreFixe: true, bonne: 2,
        options: ['Hétérogène : le fer est un métal', 'Enzymatique : la réaction a lieu dans l’eau', 'Homogène : même phase que le réactif', 'Aucune : le fer change de charge en route'],
        expl: 'Le catalyseur (Fe³⁺) est dans la même phase que le réactif (la solution aqueuse) : catalyse homogène. Il change de charge pendant le cycle (Fe³⁺ → Fe²⁺ → Fe³⁺) mais il est régénéré : c’est bien un catalyseur.',
        indice: 'Homogène ou hétérogène : comparez la phase du catalyseur et celle des réactifs.' } },
    { id: 'heterogene', titre: 'L’hydrogénation des huiles',
      texte: <>Pour fabriquer certaines margarines, on <strong>hydrogène</strong> une huile végétale : les doubles liaisons C=C de l’huile fixent du dihydrogène. L’huile liquide est agitée avec du <strong>nickel en grains</strong>, sous une pression de dihydrogène.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle du nickel, et de quelle catalyse s’agit-il ?', ordreFixe: true, bonne: 1,
        options: ['Réactif : il se fixe sur l’huile, en catalyse homogène', 'Catalyseur solide, dans une autre phase : hétérogène', 'Catalyseur dissous dans l’huile : catalyse homogène', 'Réducteur : il fournit l’hydrogène fixé par l’huile'],
        expl: 'Le dihydrogène est le réactif (le réducteur) ; le nickel, solide, est le catalyseur. Il est dans une autre phase que l’huile (liquide) et le dihydrogène (gaz) : catalyse hétérogène. On le sépare à la fin par filtration.',
        indice: 'Quelle espèce apporte les atomes H ? Le nickel est-il dans la même phase que l’huile ?' } },
    { id: 'etapes', titre: 'Ce qui se passe à la surface',
      texte: <>Revenons à l’eau oxygénée, cette fois avec de la <strong>mousse de platine</strong> (un solide). Vu de près, suivez une molécule de H<sub>2</sub>O<sub>2</sub> : elle se fixe sur un atome de la surface, réagit, puis les produits s’en vont et l’atome est à nouveau libre.</>,
      tache: { type: 'qcm', q: 'Dans quel ordre se déroule une catalyse hétérogène ?', ordreFixe: true, bonne: 3,
        options: ['Dissolution du solide, réaction, puis dépôt du métal', 'Réaction en solution, puis fixation des produits sur le métal', 'Désorption du métal, réaction, puis adsorption des produits', 'Adsorption des réactifs, réaction, puis désorption des produits'],
        expl: 'Les réactifs se fixent sur la surface (adsorption), réagissent sur la surface, puis les produits s’en détachent (désorption) : le site est libéré pour un nouveau cycle. Le solide ne se dissout pas.',
        indice: 'Adsorption : se fixer sur une surface. Désorption : s’en détacher. Qui se fixe en premier ?' } },
    { id: 'surface', titre: 'Un catalyseur très divisé',
      retenirTitre: 'Trois types de catalyse', retenir: <><SvgTypes/><ul style={ULS}><li>Homogène : catalyseur dans la même phase que les réactifs ; hétérogène : dans une autre phase, souvent un solide.</li><li>Enzymatique : le catalyseur est une enzyme, une protéine.</li></ul></>,
      texte: <>Dans l’usine d’oxyde d’éthylène, l’argent qui sert de catalyseur n’est pas utilisé en bloc : il est déposé en très petits grains dans une <strong>alumine poreuse</strong>, un solide parcouru de canaux. Le schéma compare la même masse de métal sous trois formes.</>,
      tache: { type: 'qcm', q: 'Pourquoi disperser le métal en petits grains sur un support poreux ?', ordreFixe: true, bonne: 0,
        options: ['Pour exposer plus d’atomes de métal aux réactifs', 'Pour que le métal se dissolve plus vite dans le milieu', 'Pour que l’argent entre dans le bilan de la réaction', 'Pour augmenter l’énergie d’activation de la réaction'],
        expl: 'La réaction a lieu à la surface : seuls les atomes de surface servent. Un métal très divisé, réparti dans un support poreux, offre beaucoup plus de sites pour la même masse de métal coûteux.',
        indice: 'Où se fait la réaction en catalyse hétérogène ? Quelle forme offre le plus de surface ?' } },
    { id: 'poison', titre: 'Un catalyseur empoisonné',
      texte: <>Dans l’hydrogénation des huiles, des traces de composés soufrés suffisent à ralentir fortement la réaction, et l’activité du nickel ne revient pas quand on change d’huile. Vu de près, avec la mousse de platine : les atomes de soufre apparaissent en jaune sur la surface.</>,
      tache: { type: 'qcm', q: 'Comment expliquer cette perte d’activité ?', ordreFixe: true, bonne: 2,
        options: ['Le soufre consomme le dihydrogène à la place de l’huile', 'Le soufre chauffe le milieu et détruit le catalyseur', 'Le soufre occupe durablement des sites de la surface', 'Le soufre dissout le nickel, qui disparaît du réacteur'],
        expl: 'Le soufre s’adsorbe très fortement et ne se désorbe pas : les sites qu’il occupe ne servent plus. C’est l’empoisonnement du catalyseur ; on purifie les réactifs avant la réaction pour l’éviter.',
        indice: 'Regardez les sites jaunes : peuvent-ils encore fixer une molécule de réactif ?' } },
    { id: 'syn', titre: 'L’hydrogénation d’un alcène sur le nickel',
      texte: <>Le schéma décompose l’hydrogénation d’un alcène sur le nickel. L’alcène est couché sur la surface, ses groupes R relevés ; les atomes d’hydrogène, fixés sur le métal, sont en dessous.</>,
      tache: { type: 'qcm', q: 'Que peut-on en déduire sur l’addition des deux atomes H ?', ordreFixe: true, bonne: 0,
        options: ['Ils arrivent par la même face : addition syn', 'Ils arrivent par des faces opposées : anti', 'Un seul H s’ajoute, l’autre reste sur le métal', 'Ils se fixent tous deux sur le même carbone'],
        expl: 'Les deux H viennent du métal, donc de la face de l’alcène tournée vers la surface : l’addition est syn. Par exemple, le 1,2-diméthylcyclohexène donne le cis-1,2-diméthylcyclohexane. Le cycle catalytique explique la spécificité du produit.',
        indice: 'D’où viennent les deux atomes H ? De quel côté de l’alcène se trouve la surface ?' } },
    { id: 'enzyme', titre: 'Le site actif d’une enzyme',
      retenirTitre: 'Catalyse hétérogène', retenir: <><SvgEtapesSurface carte ordre={false}/><ul style={ULS}><li>Adsorption, réaction en surface, désorption ; deux H apportés par la surface : addition syn.</li><li>Plus de surface, plus de sites ; un poison bloque des sites.</li></ul></>,
      texte: <>Une <strong>enzyme</strong> est une protéine qui catalyse une réaction précise. Le réactif, appelé <strong>substrat</strong>, entre dans une cavité de l’enzyme, le <strong>site actif</strong>, où il est transformé. Le schéma représente un substrat dans le site actif.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui maintient le substrat dans le site actif ?', ordreFixe: true, bonne: 3,
        options: ['Des liaisons covalentes définitives avec l’enzyme', 'Le pH de la solution, qui le colle à la protéine', 'Rien : n’importe quelle molécule y entre et en sort', 'Des liaisons hydrogène et des attractions + … −'],
        expl: 'Le substrat a une forme complémentaire de la cavité et y est retenu par des interactions faibles (liaisons hydrogène, interactions électrostatiques), qui se défont à la fin : l’enzyme est régénérée. Seul un substrat de la bonne forme y entre : c’est la spécificité de l’enzyme.',
        indice: 'Repérez les deux pointillés du schéma : entre quels atomes ou quelles charges sont-ils tracés ?' } },
    { id: 'temperature', titre: 'Une enzyme sensible à la température',
      texte: <>La <strong>catalase</strong>, enzyme présente dans le foie, dismute elle aussi le peroxyde d’hydrogène. Le graphique donne son activité selon la température, pour la même quantité d’enzyme et à pH 7. Vu de près : la catalase à 60{NB}°C.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’activité chute-t-elle au-delà de 45 °C environ ?', ordreFixe: true, bonne: 1,
        options: ['Le peroxyde d’hydrogène s’évapore avant de réagir', 'L’enzyme se déforme : son site actif est détruit', 'Les molécules vont trop vite pour réagir entre elles', 'L’enzyme est consommée par la réaction à chaud'],
        expl: 'Chauffer accélère d’abord la réaction, comme toujours. Mais au-delà d’une certaine température, la protéine perd sa forme (dénaturation) : le site actif n’accueille plus le substrat. Un pH trop éloigné de l’optimum déforme aussi l’enzyme.',
        indice: 'Une enzyme est une protéine. Que devient la forme d’une protéine qu’on chauffe trop (un blanc d’œuf cuit) ?' } },
    { id: 'avantages', titre: 'Choisir la catalyse enzymatique',
      retenirTitre: 'Enzyme et température', retenir: <><SvgActiviteT carte/><ul style={ULS}><li>L’activité augmente avec T jusqu’à un optimum.</li><li>Au-delà, la protéine se déforme (dénaturation) : l’activité chute.</li></ul></>,
      texte: <>Pour préparer un ester parfumé, on peut chauffer à reflux l’acide et l’alcool avec de l’acide sulfurique, ou utiliser une <strong>lipase</strong> (enzyme) vers 35{NB}°C. L’alcool existe sous deux formes énantiomères : la lipase n’en transforme qu’une.</>,
      tache: { type: 'qcm', q: 'Quels sont les avantages de la lipase ?', ordreFixe: true, bonne: 2,
        options: ['Elle supporte toutes les températures et tous les pH', 'Elle ne s’use jamais et coûte moins cher qu’un acide', 'Des conditions douces et une réaction très sélective', 'Elle déplace l’équilibre vers 100 % de rendement'],
        expl: 'La lipase travaille à température modérée (économie d’énergie, moins de sous-produits) et ne transforme qu’un énantiomère : grande sélectivité. Limites : elle se dénature si l’on chauffe trop ou si le pH ne convient pas, et elle coûte cher. Comme tout catalyseur, elle ne change pas l’état d’équilibre.',
        indice: 'Comparez les conditions (température, acide concentré) et le nombre de produits obtenus avec chaque méthode.' } },
    { id: 'ton', titre: 'Combien de cycles ?',
      retenirTitre: 'Catalyse enzymatique', retenir: <><SvgSiteActif carte/><ul style={ULS}><li>Site actif de forme complémentaire du substrat : grande spécificité.</li><li>Conditions douces ; enzyme dénaturée si trop chaud ou mauvais pH.</li></ul></>,
      texte: <>Un bon catalyseur fait un très grand nombre de cycles avant de s’user. On mesure son efficacité par le <strong>nombre de cycles</strong> TON (de l’anglais <em>turnover number</em>), sans unité, où n désigne une quantité de matière : <Formule><mi>TON</mi><mo>=</mo><mfrac><mrow><mi>n</mi><mo>(</mo><mtext>produit</mtext><mo>)</mo></mrow><mrow><mi>n</mi><mo>(</mo><mtext>catalyseur</mtext><mo>)</mo></mrow></mfrac></Formule> Dans une hydrogénation catalysée par un complexe de palladium, 0,20{NB}mmol de catalyseur donnent 0,90{NB}mol de produit.</>,
      tache: { type: 'num', q: 'Que vaut le nombre de cycles TON de ce catalyseur ?', unite: '', vrai: M.ton(900, 0.20), tol: 0.01, affiche: v => nb(v, 0), cs: 2, carnet: 'TON',
        calcul: ['n(produit) = 0,90 mol = 900 mmol (même unité que n(catalyseur)).', 'TON = frac(900|0,20) = 4 500 (sans unité).'],
        pieges: [[0.90 / 0.20, 'Les deux quantités doivent être dans la même unité : 0,90 mol = 900 mmol.', 0.01], [0.20 / 900, 'Le rapport est inversé : produit au numérateur.', 0.01], [0.20 / 0.90, 'Le rapport est inversé, et les unités diffèrent.', 0.01]],
        expl: 'TON = frac(900 mmol|0,20 mmol) = 4 500 : chaque « molécule » de catalyseur a fait en moyenne 4 500 cycles.', indice: 'Convertissez 0,90 mol en mmol, puis divisez par la quantité de catalyseur.' } },
    { id: 'cout', titre: 'Le coût du catalyseur',
      texte: <>Un catalyseur au palladium sur charbon coûte 60{NB}€ le gramme. On en utilise 20{NB}g par lot, et chaque lot donne 150{NB}kg de produit. Comme il est solide, on le récupère par filtration et on le réutilise : la même charge sert pour <strong>10 lots</strong> en tout.</>,
      tache: { type: 'num', q: 'Quel est le coût du catalyseur par kilogramme de produit, en €/kg ?', unite: '€/kg', vrai: M.coutParKg({ mCat: 20, prix: 60, mProduit: 150, usages: 10 }), tol: 0.02, affiche: v => nb(v, 2), cs: 2, carnet: 'coût par kg',
        calcul: ['Coût de la charge de catalyseur : 20 g × 60 €/g = 1 200 €.', 'Production totale avec cette charge : 10 lots × 150 kg = 1 500 kg.', 'Coût par kg : frac(1 200 €|1 500 kg) = 0,80 €/kg.'],
        pieges: [[8, 'C’est le coût sans réutilisation : la charge sert pour 10 lots.', 0.02], [80, 'Il faut diviser par le nombre de lots, pas multiplier.', 0.02], [1200 / 150, 'La charge sert pour 10 lots de 150 kg : 1 500 kg en tout.', 0.02]],
        expl: 'frac(20 × 60|10 × 150) = 0,80 €/kg ; sans le recyclage, ce serait 8,0 €/kg.', indice: 'Calculez le prix de la charge de catalyseur, puis la masse totale de produit qu’elle permet de fabriquer.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Efficacité et coût', retenir: <><SvgCycles carte/><ul style={ULS}><li>Plus le nombre de cycles est grand, moins le catalyseur coûte par kilogramme de produit.</li><li>Récupérer et réutiliser le catalyseur divise son coût par le nombre d’utilisations.</li></ul></>,
      texte: <>Vous savez identifier une catalyse homogène, hétérogène ou enzymatique, décrire les étapes d’une catalyse de surface et son empoisonnement, lire une spécificité dans un cycle catalytique, citer les caractéristiques d’une enzyme et relier l’efficacité d’un catalyseur au coût de production. En exploration, comparez les trois catalyseurs de l’eau oxygénée : quantité, forme, poison, température, pH.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ type: 'fe', fe: 2, forme: 'mousse', poison: 0, T: 20, pH: 7 }), [touche, setTouche] = useState(false);
  const [essais, setEssais] = useState([]);
  const L = useLecture(DUREE, enExplore);
  const k = M.constanteK(R), tS = L.t * ECHELLE, V = M.volumeO2(k, tS), t12 = M.demiReaction(k);
  const regler = o => {
    setTouche(true);
    if (tS > 20) setEssais(e => [{ k, nom: nomEssai(R), couleur: COULEUR[R.type] }, ...e.filter(x => x.nom !== nomEssai(R))].slice(0, 3));
    setR(x => ({ ...x, ...o }));
    if (!reduitMvt()) L.demarrer(); else L.reset();
  };
  const selectChamp = (titre, cle, opts) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;
  const resumeCat = R.type === 'sans' ? 'aucun' : R.type === 'fe' ? `${R.fe} mL de solution de Fe³⁺` : R.type === 'pt' ? `${R.forme === 'fil' ? 'fil' : 'mousse'} de platine${R.poison ? `, ${Math.round(R.poison * 100)} % des sites empoisonnés` : ''}` : `catalase, pH ${R.pH}`;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('nature'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi(d => ({ genre: t, d: t === 'nature' ? M.tirageNature(r, d && d.genre === 'nature' ? d.d.id : undefined) : M.tirageCout(r), rep: '', verifie: false })); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d;
    if (defi.genre === 'nature') {
      const ok = defi.rep === d.nature;
      const msg = ok ? `✓ Juste : catalyse ${M.NOMS_NATURE[d.nature]}. ${d.pourquoi}` : (defi.rep ? `Ce n’est pas une catalyse ${M.NOMS_NATURE[defi.rep]}. Regardez la nature du catalyseur (enzyme ou non) puis comparez sa phase à celle des réactifs.` : 'Choisissez une réponse.');
      setDefi(o => ({ ...o, verifie: true, ok, msg })); if (defi.rep) noterN(ok); return;
    }
    const tol = 0.03, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
    const pieges = d.cible === 'ton'
      ? [[d.pieges[0], 'Les deux quantités doivent être dans la même unité (mol ou mmol).'], [d.pieges[1], 'Le rapport est inversé : produit au numérateur.'], [d.pieges[2], 'Il faut diviser, pas multiplier.']]
      : [[d.pieges[0], 'C’est le coût sans réutilisation : divisez aussi par le nombre de lots.'], [d.pieges[1], 'Il faut diviser par le nombre de lots, pas multiplier.'], [d.pieges[2], 'Divisez aussi par la masse de produit d’un lot.']];
    const msg = ok ? `✓ Juste : ${d.cible === 'ton' ? `TON = ${nb(d.vrai, 0)}` : `${nb(d.vrai, d.vrai < 1 ? 2 : 1)} €/kg`}.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterC(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['nature', 'Nature de la catalyse'], ['cout', 'Cycles et coût']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'nature' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.nom}</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Réactifs : <strong>{dc.p}</strong>. Catalyseur : <strong>{dc.c}</strong>. Quelle est la nature de la catalyse ?</div>
      <div role="radiogroup" aria-label="Nature de la catalyse" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {['hom', 'het', 'enz'].map(n => <button key={n} role="radio" aria-checked={defi.rep === n} onClick={() => majDefi({ rep: n })} style={stylePetitBouton(defi.rep === n, BLEU)}>{M.NOMS_NATURE[n]}</button>)}
      </div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Le catalyseur est-il une enzyme (une protéine) ? Sinon, est-il dans la même phase que les réactifs (homogène) ou dans une autre phase (hétérogène) ?</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.cible === 'ton' ? 'nombre de cycles' : 'coût du catalyseur'}</div>
      <div style={{ ...lbl, marginBottom: 6 }}>{dc.cible === 'ton'
        ? <>Une hydrogénation catalysée par un complexe métallique : {nb(dc.nCat, 2)}{NB}mmol de catalyseur donnent {nb(dc.nP, dc.nP < 1 ? 2 : 1)}{NB}mol de produit. Calculez le <strong>nombre de cycles TON</strong> du catalyseur (2 chiffres significatifs).</>
        : <>Un catalyseur solide coûte {dc.prix}{NB}€ le gramme. On en charge {dc.mCat}{NB}g ; chaque lot donne {dc.mP}{NB}kg de produit et la même charge, filtrée et réutilisée, sert pour {dc.usages} lots en tout. Calculez le <strong>coût du catalyseur par kilogramme de produit</strong>, en €/kg (2 chiffres significatifs).</>}</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'ton' ? 'TON' : 'coût'} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre résultat" style={{ ...champ, width: 130 }}/>{dc.cible === 'ton' ? '' : `${NB}€/kg`}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>{dc.cible === 'ton' ? <>TON = <Frac haut="n(produit)" bas="n(catalyseur)"/>, les deux quantités dans la même unité.</> : <>Prix de la charge = masse × prix du gramme ; masse totale de produit = nombre de lots × masse d’un lot ; puis divisez.</>}</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'nature'
        ? <>Catalyse <strong>{M.NOMS_NATURE[dc.nature]}</strong>. {dc.pourquoi}</>
        : dc.cible === 'ton'
          ? <>n(produit) = {nb(dc.nP, 2)}{NB}mol = {nb(dc.nP * 1000, 0)}{NB}mmol ; TON = <Frac haut={nb(dc.nP * 1000, 0)} bas={nb(dc.nCat, 2)}/> = <strong>{nb(dc.vrai, 0)}</strong>.</>
          : <>Charge : {dc.mCat} × {dc.prix} = {dc.mCat * dc.prix}{NB}€ ; production : {dc.usages} × {dc.mP} = {dc.usages * dc.mP}{NB}kg ; coût = <Frac haut={`${dc.mCat * dc.prix} €`} bas={`${dc.usages * dc.mP} kg`}/> = <strong>{nb(dc.vrai, 2)}{NB}€/kg</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'nature' ? <SvgTypes/> : dc.cible === 'ton' ? <SvgCycles etroit={etroit}/> : <SvgRecyclage etroit={etroit}/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Profil énergétique</strong> schématique : formes et hauteurs des bosses choisies pour la lecture, sans valeurs. Le chemin catalysé à deux bosses représente un mécanisme en plusieurs étapes.</li>
      <li><strong>Dismutation de H₂O₂</strong> : 10 mL de solution à 0,50 mol/L, soit 2,5 mmol de O₂ au plus (60 mL à 20 °C sous 1 bar, V<sub>m</sub> = 24 L/mol). On suppose une loi d’ordre 1 : V(O₂) = V<sub>max</sub>·(1 − e<sup>−k·t</sup>). Les constantes k de chaque catalyseur sont des <strong>vitesses illustratives choisies pour la simulation</strong>, pas des mesures : la catalase y est nettement plus rapide que les ions fer(III) et que le platine, comme dans la réalité, mais seules les comparaisons (plus vite, moins vite) comptent.</li>
      <li><strong>Température</strong> : pour les catalyseurs chimiques, on applique la règle qualitative « environ deux fois plus vite tous les 10 °C ». Pour la catalase, une courbe d’activité modèle (optimum vers {M.T_OPTIMUM} °C, dénaturation progressive au-delà de 45 °C environ) ; la dénaturation réelle dépend aussi de la durée de chauffage, ignorée ici. Le pH n’agit que sur la catalase (courbe en cloche centrée sur pH 7).</li>
      <li><strong>Vu de près</strong> : quelques entités seulement ; le cycle du fer (Fe³⁺ → Fe²⁺ → Fe³⁺) est simplifié ; une réaction dessinée consomme 2 H₂O₂ et forme 1 O₂ et 2 H₂O. Le nombre de réactions par seconde suit k.</li>
      <li><strong>Empoisonnement</strong> : on suppose que chaque site bloqué est perdu et que la vitesse est proportionnelle au nombre de sites libres.</li>
      <li><strong>Parcours</strong> : procédés réels (hydrogénation des huiles sur nickel, oxyde d’éthylène sur argent déposé sur alumine, lipase) décrits de façon simplifiée ; les quantités des étapes 11 et 12 sont inventées.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec les ions fer(III), doublez la quantité de catalyseur : que devient le temps de demi-réaction ? Le volume final change-t-il ?</li>
        <li>Platine : comparez le fil et la mousse. Puis empoisonnez la moitié des sites de la mousse.</li>
        <li>Catalase : chauffez le bain de 20 à 70 °C. Comparez avec les ions fer(III) aux mêmes températures.</li>
        <li>Catalase à pH 3 : que se passe-t-il ? Pourquoi ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un catalyseur ouvre un chemin d’énergie d’activation plus faible ; il est régénéré et ne change pas l’état final.</li>
        <li>Homogène : même phase que les réactifs. Hétérogène : autre phase (adsorption, réaction, désorption ; empoisonnement). Enzymatique : protéine, site actif, conditions douces.</li>
        <li>TON = frac(n(produit)|n(catalyseur)) ; réutiliser un catalyseur divise son coût par kilogramme de produit.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'role') return <SvgProfil etroit={etroit}/>;
    if (idE === 'homogene') return <Experience key="g-fe" reglages={{ type: 'fe', fe: 2, T: 20 }} titre="Eau oxygénée et ions fer(III)" etroit={etroit}/>;
    if (idE === 'heterogene') return <SvgAutoclave etroit={etroit}/>;
    if (idE === 'etapes') return <Experience key="g-pt" reglages={{ type: 'pt', forme: 'mousse', poison: 0, T: 20 }} titre="Eau oxygénée et mousse de platine" etroit={etroit}/>;
    if (idE === 'surface') return <SvgSurfaces etroit={etroit}/>;
    if (idE === 'poison') return <div><VuDePres key="g-poison" type="pt" k={M.constanteK({ type: 'pt', forme: 'mousse', poison: 0.56 })} forme="mousse" poison={0.56} etroit={etroit} titre="Vu de près : platine empoisonné"/><LegendeVuDePres type="pt"/></div>;
    if (idE === 'syn') return <SvgSyn etroit={etroit}/>;
    if (idE === 'enzyme') return <SvgSiteActif etroit={etroit}/>;
    if (idE === 'temperature') return <div style={{ display: 'grid', gap: 8 }}><SvgActiviteT etroit={etroit} Tmarque={60}/><VuDePres key="g-enz60" type="enz" k={M.constanteK({ type: 'enz', T: 60 })} T={60} etroit={etroit} titre="Vu de près : catalase à 60 °C"/></div>;
    if (idE === 'avantages') return <Experience key="g-enz" reglages={{ type: 'enz', T: 37, pH: 7 }} titre="Une enzyme au travail : la catalase à 37 °C" etroit={etroit}/>;
    if (idE === 'ton') return <SvgCycles etroit={etroit}/>;
    if (idE === 'cout') return <SvgRecyclage etroit={etroit}/>;
    return <GrapheO2 essais={[{ k: M.constanteK({ type: 'fe', fe: 2 }), nom: 'Fe³⁺ 2 mL', couleur: COULEUR.fe }, { k: M.constanteK({ type: 'pt', forme: 'mousse' }), nom: 'mousse de platine', couleur: COULEUR.pt }, { k: M.constanteK({ type: 'enz', T: 37 }), nom: 'catalase à 37 °C', couleur: COULEUR.enz }]} titre="Trois catalyseurs de l’eau oxygénée (20 °C, sauf la catalase)" etroit={etroit}/>;
  };

  const exploration = (
    <div className="ctl-ex">
        <div className="ctl-duo">
          <Paillasse k={k} t={tS} reglages={R} etroit={etroit} invite={!touche} onT={T => regler({ T })} titre="Eau oxygénée : choisissez le catalyseur"/>
          <div><VuDePres type={R.type} k={k} reste={Math.exp(-k * tS)} actif={L.joue} forme={R.forme} poison={R.poison} T={R.T} pH={R.pH} etroit={etroit}/><LegendeVuDePres type={R.type}/></div>
        </div>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Changez de catalyseur ci-dessous, ou faites glisser le thermomètre du bain : la réaction repart et la courbe se trace.</div>}
        <div style={styleBoite} className="ctl-regl">
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Catalyseur : <strong>{resumeCat}</strong> ; bain à <strong>{R.T} °C</strong>.</div>
          {selectChamp('Catalyseur', 'type', M.TYPES.map(t => [t, M.NOM_TYPE[t]]))}
          {R.type === 'fe' && selectChamp('Quantité de solution de chlorure de fer(III)', 'fe', M.LISTE_FE.map(v => [v, `${v} mL`]))}
          {R.type === 'pt' && selectChamp('Forme du platine (même masse)', 'forme', [['fil', 'un fil'], ['mousse', 'une mousse (très divisée)']])}
          {R.type === 'pt' && selectChamp('Sites empoisonnés par du soufre', 'poison', [[0, 'aucun'], [0.25, 'un quart'], [0.5, 'la moitié'], [0.75, 'les trois quarts']])}
          {R.type === 'enz' && selectChamp('pH de la solution', 'pH', M.LISTE_PH.map(v => [v, `pH ${v}`]))}
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Chaque changement relance l’expérience ; l’essai précédent reste en pointillés sur le graphique.</div>
          <Section titre="Réglage précis de la température" ouvert={ouv.precis} onBascule={() => setOuv(o => ({ ...o, precis: !o.precis }))}>
            {selectChamp('Température du bain', 'T', M.LISTE_T.map(v => [v, `${v} °C`]))}
          </Section>
        </div>
        {essais.length > 0 && <button type="button" onClick={() => setEssais([])} style={stylePetitBouton(false)}>Effacer les essais précédents</button>}
        <div className="xa-ctrl lect" style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)', alignItems: 'end' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
              : <button type="button" onClick={L.demarrer} style={styleBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer'}</button>}
            <Seg label="Vitesse de lecture" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
          </div>
          <label style={{ display: 'block', minWidth: 0 }}>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Instant : {Math.round(tS)} s</span>
            <input type="range" min={0} max={DUREE} step={0.05} value={Math.min(L.t, DUREE)} aria-label="Instant de l’expérience" onChange={ev => { L.setJoue(false); L.setT(Number(ev.target.value)); }} style={{ width: '100%', minHeight: 32 }}/>
          </label>
        </div>
        <div role="status" style={{ ...styleBoite, padding: '8px 12px', display: 'grid', gap: 2 }}>
          {[['nature de la catalyse', M.NATURE[R.type], BLEU], ['V(O₂) recueilli', `${Math.round(V)} mL sur ${Math.round(M.VO2max())} mL`, '#c2410c'], ['temps de demi-réaction t½', Number.isFinite(t12) && t12 < 1e5 ? `${Math.round(t12)} s` : 'très long (plusieurs jours)', '#15803d']].map(([a, b, c]) =>
            <div key={a} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{a}</span><strong style={{ color: c }}>{b}</strong></div>)}
        </div>
        <GrapheO2 essais={essais} actuel={{ k, t: tS, nom: nomEssai(R), couleur: COULEUR[R.type] }} etroit={etroit}/>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ctl-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ctl-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .ctl-duo { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 620px) { .ctl-duo { grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); } }
        .ctl-ex { display: grid; gap: 10px; max-width: 920px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .ctl-poignee { cursor: grab; touch-action: none; outline: none; } .ctl-poignee:focus-visible .ctl-anneau { stroke: #0f172a; stroke-width: 3; }
        @keyframes ctlp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .ctl-pulse { animation: ctlp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ctl-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Catalyse : homogène, hétérogène, enzymatique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Reconnaître le type de catalyse, comprendre ce qui se passe au contact du catalyseur et relier son efficacité au coût de production.</div>
      {!enExplore && <div className={`ctl-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'nature' ? suiviN : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
