import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { reduitMouvement, usePhase } from "./hookHorloge";
import * as M from "./polymerisationModele";
import { SvgReacteur, Equation } from "./PolymScenes";
import { SvgRetenirDeuxVoies, SvgRetenirDP, SvgRetenirMecanisme, SvgRetenirFonctions, SvgRetenirFonctionnalite, SvgRetenirChoisir } from "./PolymSchemas";
import { SvgDistribution, SvgEchantillon, SvgRetenirMn, SvgRetenirMw, SvgRetenirIp, SvgRetenirDPn } from "./PolymMasses";

// ====================================================
// SIM 439 — « Choisir sa polymérisation : polyaddition ou polycondensation » (BTS Métiers de la chimie, Synthèse, chapitre « Les polymères »).
//  Référentiel BTS MC, S6 Synthèse, « Les polymères » (texte exact) : notions « Réaction de polymérisation : polymérisation par étapes, polymérisation en chaîne » ;
//  capacité « Choisir le type de réaction de polymérisation et la nature du ou des monomère(s) mis en jeu afin d’obtenir les propriétés physico-chimiques
//  souhaitées dans le cahier des charges ». Le degré de polymérisation (DP = M / M₀) est repris du cours de Mme Bonnet (notions seulement).
//  Notations : M (masse molaire moyenne du polymère, g/mol), M₀ (masse molaire du motif, g/mol), DP (degré de polymérisation, sans unité), n (nombre de motifs dans l'équation).
//  Parcours 2 « Pour aller plus loin » (cours de Mme Bonnet, hors référentiel) : Nᵢ (nombre de chaînes de masse molaire Mᵢ), Mₙ (moyenne en nombre), M_w (moyenne en masse),
//  Ip = M_w / Mₙ (indice de polymolécularité, sans unité), DPₙ = Mₙ / M₀. L'indice n de Mₙ veut dire « en nombre », sans lien avec le n de −[motif]ₙ−.
// ====================================================
const SIM_ID = 439, CLE = 'polym-guide-v1', CLE2 = 'polym-guide-p2';
declarerDefis(SIM_ID, [['dp', 'Degré de polymérisation ou masse molaire'], ['cahier', 'Choisir les monomères pour un cahier des charges'], ['moyennes', 'Masses molaires moyennes et indice de polymolécularité (pour aller plus loin)']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const ANIM = { addition: M.animation('addition', M.mulberry32(11)), lineaire: M.animation('lineaire', M.mulberry32(12)), reseau: M.animation('reseau', M.mulberry32(13)) };
const DUREE = 11;
const kindDe = c => (!c || !c.ok ? null : c.type === 'addition' ? 'addition' : c.archi === 'reseau' ? 'reseau' : 'lineaire');
const sep = v => Math.round(v).toLocaleString('fr-FR').replace(/\u202f|\s/g, NB);
const r3 = v => { const k = 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2); return Math.round(v / k) * k; };

function useLecture() {
  const [u, setUs] = useState(0), [joue, setJoue] = useState(false), [pour, setPour] = useState(null), [vuPour, setVuPour] = useState(null), [vit, setVit] = useState(1);
  const uRef = useRef(0);
  const setU = v => { uRef.current = v; setUs(v); };
  useEffect(() => {
    if (!joue) return undefined;
    let id, prev = null;
    const pas = now => {
      const dt = prev == null ? 0 : Math.min(0.05, (now - prev) / 1000); prev = now;
      const y = Math.min(1, uRef.current + dt * vit / DUREE); uRef.current = y; setUs(y);
      if (y >= 1) { setJoue(false); setVuPour(pour); } else id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [joue, pour, vit]);
  return { u, setU, joue, setJoue, vuPour, vit, setVit, lancer: cle => { setPour(cle); if (uRef.current >= 1 - 1e-9) setU(0); setJoue(true); } };
}

export function SimulationPolymerisation() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLE, VIDE), [g2, setG2] = useEtatPersistant(CLE2, VIDE);
  const [parc, setParc] = useEtatPersistant('polym-parcours-choix', 1);
  const guide = parc === 2 ? g2 : g1, setGuide = parc === 2 ? setG2 : setG1;
  const [nL, setNL] = useState(0);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const temps = usePhase(1 / (2 * Math.PI), !reduitMouvement() && !enDefi, 0);
  const L = useLecture();
  const [m1, setM1] = useState('styrene'), [m2, setM2] = useState(null);
  const c = M.combinaison(m1, m2), kind = kindDe(c);
  const vu = cle => L.vuPour === cle;

  // ---------- parcours guidé ----------
  const ETAPES1 = [
    { id: 'voies', titre: 'Deux façons de fabriquer un polymère',
      texte: <>Un polymère se fabrique à partir de petites molécules, les <strong>monomères</strong>. Il y a deux grandes voies : la <strong>polyaddition</strong>, où les monomères s’ajoutent les uns aux autres sans rien perdre, et la <strong>polycondensation</strong>, où des monomères se lient par leurs fonctions chimiques. Comparez les deux réacteurs, en fin de réaction.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui distingue une polycondensation d’une polyaddition ?', ordreFixe: true, bonne: 2,
        options: ['La polycondensation ne se fait qu’à très haute pression, en phase gazeuse', 'La polycondensation donne toujours des chaînes plus longues', 'Une petite molécule, souvent l’eau, est éliminée à chaque liaison', 'La polycondensation n’utilise qu’un seul monomère, jamais deux'],
        expl: 'À chaque liaison formée par polycondensation, une petite molécule est libérée (H₂O, parfois HCl). En polyaddition, tous les atomes des monomères se retrouvent dans le polymère.',
        indice: 'Cherchez ce qui apparaît dans un réacteur et pas dans l’autre.' } },
    { id: 'styrene', titre: 'La polyaddition du styrène',
      retenirTitre: 'Deux voies', retenir: <><SvgRetenirDeuxVoies/><ul style={ULS}><li>Polyaddition : monomères à double liaison C=C, rien n’est éliminé.</li><li>Polycondensation : fonctions qui réagissent, une petite molécule part.</li></ul></>,
      texte: <>Le <strong>styrène</strong>, CH<sub>2</sub>=CH−C<sub>6</sub>H<sub>5</sub>, donne le polystyrène. Lancez la réaction et regardez comment les chaînes grandissent.</>,
      tache: { type: 'qcm', q: 'Quelle partie du styrène lui permet de polymériser par polyaddition ?', ordreFixe: true, bonne: 0, bloque: vu('styrene') ? undefined : 'Lancez la réaction et regardez-la jusqu’au bout.',
        options: ['Sa double liaison C=C, qui s’ouvre', 'Son cycle benzénique, qui se coupe pendant la réaction', 'Ses atomes d’hydrogène, qui partent sous forme de dihydrogène', 'Sa fonction acide carboxylique, qui réagit avec un alcool'],
        expl: 'La double liaison C=C s’ouvre : chaque monomère forme deux liaisons simples avec ses voisins. Le cycle benzénique reste intact, sur le côté de la chaîne.',
        indice: 'Tous les monomères de polyaddition de cette simulation ont le même motif : CH₂=C…' } },
    { id: 'mecanisme', titre: 'Une réaction en chaîne',
      texte: <>La polymérisation du styrène est <strong>radicalaire</strong>. Un <strong>initiateur</strong> (par exemple le peroxyde de benzoyle) forme des radicaux R• (un électron célibataire, noté •). C’est l’<strong>amorçage</strong>. Rejouez l’animation : les perles orange sont les centres actifs.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il pendant la propagation ?', ordreFixe: true, bonne: 3,
        options: ['Deux radicaux se combinent et la chaîne s’arrête de grandir', 'L’initiateur se casse en deux radicaux qui démarrent les chaînes', 'Tous les monomères se lient deux à deux en même temps', 'Le centre actif s’ajoute à un monomère, puis au suivant, un à un'],
        expl: 'Propagation : le radical en bout de chaîne s’ajoute à la double liaison d’un monomère et forme un nouveau radical, plus long, qui recommence. Terminaison : deux radicaux se combinent. Amorçage : l’initiateur forme les premiers radicaux.',
        indice: 'Regardez les perles orange pendant l’animation : que font-elles, l’une après l’autre ?' } },
    { id: 'motif', titre: 'Le motif du polystyrène',
      retenirTitre: 'Polymérisation radicalaire', retenir: <><SvgRetenirMecanisme/><ul style={ULS}><li>Amorçage, propagation, terminaison.</li><li>Les monomères s’ajoutent un à un au centre actif.</li></ul></>,
      texte: <>Le <strong>motif</strong> est le groupe d’atomes qui se répète le long de la chaîne. On écrit le polymère −[motif]<sub>n</sub>−, où n est le nombre de motifs. Rappel : styrène CH<sub>2</sub>=CH−C<sub>6</sub>H<sub>5</sub>.</>,
      tache: { type: 'qcm', q: 'Quel est le motif du polystyrène ?', ordreFixe: true, bonne: 1,
        options: ['CH₂=CH−C₆H₅, le monomère lui-même', '−CH₂−CH(C₆H₅)−, cycle sur le côté', '−CH=C(C₆H₅)−, avec sa double liaison', '−CH₂−CH₂−, sans le cycle'],
        expl: 'La double liaison s’est ouverte : il reste deux liaisons simples qui relient le motif à ses voisins. Le motif a la même formule brute que le monomère (C₈H₈) mais plus de double liaison C=C.',
        indice: 'Qu’est devenue la double liaison ? Le cycle C₆H₅ est-il touché ?' } },
    { id: 'dp', titre: 'Le degré de polymérisation',
      texte: <>Toutes les chaînes n’ont pas la même longueur. Le <strong>degré de polymérisation</strong> DP (sans unité) est le nombre moyen de motifs par chaîne : <span style={{ whiteSpace: 'nowrap' }}>DP = <Frac haut="M" bas={<>M<sub>0</sub></>}/></span>, avec M la masse molaire moyenne du polymère et M<sub>0</sub> celle du motif (en g/mol). Un polystyrène a pour masse molaire moyenne M = 156{NB}000{NB}g/mol. Données : M(C) = 12,0{NB}g/mol ; M(H) = 1,0{NB}g/mol ; motif C<sub>8</sub>H<sub>8</sub>.</>,
      tache: { type: 'num', q: 'Quel est le degré de polymérisation DP de ce polystyrène ?', unite: '', vrai: 1500, tol: 0.02, affiche: v => sep(v), cs: 2, carnet: 'DP (PS)',
        calcul: ['M₀ = 8 × 12,0 + 8 × 1,0 = 104 g/mol (motif C₈H₈).', 'DP = frac(M|M₀) = frac(156 000|104) = 1 500 (sans unité).'],
        pieges: [[1625, 'Vous avez oublié les hydrogènes : M₀ = 8 × 12,0 + 8 × 1,0 = 104 g/mol.', 0.01], [3000, 'Vous avez pris la moitié du motif : le motif entier est C₈H₈, M₀ = 104 g/mol.', 0.01], [156000 / 12, 'Il faut la masse molaire du motif entier, pas celle d’un carbone.', 0.01]],
        expl: 'M₀ = 104 g/mol ; DP = frac(156 000|104) = 1 500.', indice: 'Calculez d’abord M₀ du motif C₈H₈, puis divisez M par M₀.' } },
    { id: 'nylon', titre: 'Une polycondensation : le nylon 6,6',
      retenirTitre: 'Degré de polymérisation', retenir: <><SvgRetenirDP/><ul style={ULS}><li>DP : nombre moyen de motifs par chaîne, sans unité.</li><li>M et M<sub>0</sub> dans la même unité (g/mol).</li></ul></>,
      texte: <>Le <strong>nylon 6,6</strong> se fabrique à partir d’un <strong>diacide</strong>, l’acide adipique HOOC−(CH<sub>2</sub>)<sub>4</sub>−COOH, et d’une <strong>diamine</strong>, l’hexane-1,6-diamine H<sub>2</sub>N−(CH<sub>2</sub>)<sub>6</sub>−NH<sub>2</sub>. Lancez la réaction.</>,
      tache: { type: 'qcm', q: 'Quelle liaison se forme entre un diacide et une diamine, et que libère-t-elle ?', ordreFixe: true, bonne: 2, bloque: vu('nylon') ? undefined : 'Lancez la réaction et regardez-la jusqu’au bout.',
        options: ['Une liaison ester, en libérant du dihydrogène', 'Une liaison C=C, en libérant du dioxyde de carbone', 'Une liaison amide, en libérant une molécule d’eau', 'Une liaison amide, sans rien libérer du tout'],
        expl: 'Le groupe −COOH de l’acide et le groupe −NH₂ de l’amine forment une liaison amide −CO−NH− ; une molécule d’eau est éliminée. Le polymère obtenu est un polyamide.',
        indice: 'Regardez ce qui s’échappe à chaque liaison. Acide + amine : quelle fonction ?' } },
    { id: 'pet', titre: 'Un polyester : le PET',
      texte: <>On remplace la diamine par un <strong>diol</strong>, l’éthane-1,2-diol HO−CH<sub>2</sub>−CH<sub>2</sub>−OH, et l’acide adipique par l’<strong>acide téréphtalique</strong> HOOC−C<sub>6</sub>H<sub>4</sub>−COOH. On obtient le PET des bouteilles.</>,
      tache: { type: 'qcm', q: 'Quelle fonction relie les motifs du PET ?', ordreFixe: true, bonne: 1,
        options: ['La fonction amide, comme dans le nylon 6,6', 'La fonction ester, formée par un acide et un alcool', 'La fonction alcool, qui reste libre le long de la chaîne', 'La fonction acide carboxylique, qui reste libre aussi'],
        expl: 'Acide carboxylique + alcool → ester + eau. Le PET est un polyester : ses motifs sont reliés par des liaisons ester −CO−O−.',
        indice: 'Acide + amine donnait un amide. Et acide + alcool ?' } },
    { id: 'reseau', titre: 'Un monomère à trois fonctions',
      retenirTitre: 'Fonctions et liaisons', retenir: <><SvgRetenirFonctions/><ul style={ULS}><li>Acide + amine : amide (polyamide). Acide + alcool : ester (polyester).</li><li>Une molécule d’eau est éliminée à chaque liaison.</li></ul></>,
      texte: <>On garde l’acide téréphtalique, mais on remplace le glycol (deux fonctions alcool) par le <strong>glycérol</strong>, qui en porte <strong>trois</strong> : HO−CH<sub>2</sub>−CH(OH)−CH<sub>2</sub>−OH. Lancez la réaction (les perles bleues à point blanc ont trois fonctions).</>,
      tache: { type: 'qcm', q: 'Quelle structure obtient-on, et quelle famille de polymère ?', ordreFixe: true, bonne: 0, bloque: vu('reseau') ? undefined : 'Lancez la réaction et regardez-la jusqu’au bout.',
        options: ['Un réseau : un thermodurcissable', 'Des chaînes linéaires : un thermoplastique qu’on refond', 'Des chaînes ramifiées libres : un élastomère très souple', 'Aucun polymère : le glycérol ne réagit pas avec un acide'],
        expl: 'Chaque glycérol peut se lier à trois chaînes : les chaînes se relient entre elles par des liaisons covalentes et forment un réseau à trois dimensions. Le matériau obtenu ne fond plus : c’est un thermodurcissable (résine de type glycérophtalique, utilisée en vernis et peintures).',
        indice: 'Avec deux fonctions par monomère, on fait une chaîne. Avec trois ?' } },
    { id: 'cahier', titre: 'Choisir les monomères',
      retenirTitre: 'Deux ou trois fonctions', retenir: <><SvgRetenirFonctionnalite/><ul style={ULS}><li>Deux fonctions par monomère : chaînes linéaires, thermoplastique.</li><li>Un monomère à trois fonctions : réseau, thermodurcissable.</li></ul></>,
      texte: <>Un fabricant veut une <strong>fibre textile</strong> solide, mise en forme par <strong>filage à l’état fondu</strong>, avec des <strong>liaisons hydrogène</strong> entre les chaînes (groupes N−H et C=O).</>,
      tache: { type: 'qcm', q: 'Quels monomères choisir ?', ordreFixe: true, bonne: 3,
        options: ['De l’acide téréphtalique et du glycérol, pour former un réseau', 'Du styrène, polymérisé par polyaddition radicalaire', 'De l’acide téréphtalique et du glycol, pour un polyester', 'De l’acide adipique et de l’hexane-1,6-diamine'],
        expl: 'Un diacide et une diamine donnent un polyamide linéaire (nylon 6,6) : thermoplastique, on peut le filer à l’état fondu, et les groupes amide −CO−NH− forment des liaisons hydrogène entre les chaînes. Un réseau ne fondrait pas ; un polyester ou le PS n’ont pas de groupes N−H.',
        indice: 'Il faut des groupes N−H (une amine) et des chaînes qu’on peut faire fondre (deux fonctions par monomère).' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Choisir les monomères', retenir: <><SvgRetenirChoisir/><ul style={ULS}><li>Le type de monomère fixe la voie, la liaison formée et la structure du polymère.</li></ul></>,
      texte: <>Vous savez reconnaître une polyaddition (C=C, en chaîne : amorçage, propagation, terminaison) et une polycondensation (fonctions complémentaires, par étapes, petite molécule éliminée), écrire un motif, calculer un degré de polymérisation, et choisir les monomères pour obtenir un polymère linéaire ou un réseau. En exploration, essayez toutes les combinaisons de monomères. Pour aller plus loin : le parcours 2 explique les masses molaires moyennes et l’indice de polymolécularité.</> },
  ];
  const mL = M.moyennes(M.LOT), mLL = M.moyennes(M.avecLongues(M.LOT, nL));
  const ETAPES2 = [
    { id: 'pop', titre: 'Des chaînes de longueurs différentes',
      texte: <><em>Pour aller plus loin (hors référentiel).</em> Dans un lot de polymère, toutes les chaînes ne grandissent pas autant : elles n’ont pas la même longueur, donc pas la même masse molaire. On décrit le lot par sa <strong>courbe de distribution</strong> : le nombre de chaînes N<sub>i</sub> qui ont la masse molaire M<sub>i</sub>. Voici un lot inventé : 300 chaînes de 20{NB}kg/mol, 200 de 50{NB}kg/mol et 100 de 100{NB}kg/mol.</>,
      tache: { type: 'qcm', q: 'Pourquoi décrit-on un polymère par une masse molaire moyenne ?', ordreFixe: true, bonne: 1,
        options: ['Sa masse change à chaque pesée à cause des erreurs de mesure', 'Ses chaînes n’ont pas toutes la même longueur', 'Son motif n’a pas de masse molaire bien définie', 'Ses chaînes se cassent sans arrêt à température ambiante'],
        expl: 'Chaque chaîne a sa propre longueur, donc sa propre masse molaire. Une seule valeur ne suffit pas : on calcule des moyennes et on regarde la largeur de la distribution.',
        indice: 'Regardez l’échantillon : les chaînes ont-elles toutes le même nombre de perles ?' } },
    { id: 'mn', titre: 'La moyenne en nombre Mₙ',
      texte: <>La <strong>masse molaire moyenne en nombre</strong> M<sub>n</sub> (l’indice n veut dire « en nombre ») est la moyenne où <strong>chaque chaîne compte pour une</strong> : <span style={{ whiteSpace: 'nowrap' }}>M<sub>n</sub> = <Frac haut={<>Σ N<sub>i</sub>·M<sub>i</sub></>} bas={<>Σ N<sub>i</sub></>}/></span>. Rappel du lot : 300 chaînes de 20{NB}000{NB}g/mol, 200 de 50{NB}000{NB}g/mol, 100 de 100{NB}000{NB}g/mol.</>,
      tache: { type: 'num', q: 'Que vaut Mₙ pour ce lot, en g/mol ? (3 chiffres significatifs)', unite: 'g/mol', vrai: mL.Mn, tol: 0.02, affiche: v => sep(v), cs: 3, carnet: 'Mₙ (lot)',
        calcul: ['Σ Nᵢ·Mᵢ = 300 × 20 000 + 200 × 50 000 + 100 × 100 000 = 26 000 000 g/mol.', 'Σ Nᵢ = 300 + 200 + 100 = 600 chaînes.', 'Mₙ = frac(26 000 000|600) ≈ 43 300 g/mol.'],
        pieges: [[170000 / 3, 'C’est la moyenne des trois masses molaires sans tenir compte du nombre de chaînes : multipliez chaque Mᵢ par son Nᵢ.', 0.01], [26e6 / 3, 'Divisez par le nombre total de chaînes (600), pas par le nombre de populations.', 0.01], [mL.Mw, 'C’est la moyenne en masse M_w : ici chaque chaîne compte pour une.', 0.01]],
        expl: 'Mₙ = frac(26 000 000|600) ≈ 43 300 g/mol.', indice: 'Multipliez chaque masse molaire par son nombre de chaînes, additionnez, puis divisez par le nombre total de chaînes.' } },
    { id: 'mw', titre: 'La moyenne en masse M_w',
      retenirTitre: 'Moyenne en nombre', retenir: <><SvgRetenirMn/><ul style={ULS}><li>Chaque chaîne compte pour une, courte ou longue.</li><li>M<sub>n</sub> en g/mol, comme les M<sub>i</sub>.</li></ul></>,
      texte: <>Les chaînes courtes sont nombreuses, mais légères. Le graphique compare la <strong>part en nombre</strong> (bleu) et la <strong>part en masse</strong> (orange) de chaque population. La <strong>masse molaire moyenne en masse</strong> M<sub>w</sub> compte <strong>chaque chaîne selon sa masse</strong> : <span style={{ whiteSpace: 'nowrap' }}>M<sub>w</sub> = <Frac haut={<>Σ N<sub>i</sub>·M<sub>i</sub><sup>2</sup></>} bas={<>Σ N<sub>i</sub>·M<sub>i</sub></>}/></span>. Rappel : Σ N<sub>i</sub>·M<sub>i</sub> = 26{NB}000{NB}000{NB}g/mol ; M<sub>n</sub> ≈ 43{NB}300{NB}g/mol.</>,
      tache: { type: 'num', q: 'Que vaut M_w pour ce lot, en g/mol ? (3 chiffres significatifs)', unite: 'g/mol', vrai: mL.Mw, tol: 0.02, affiche: v => sep(v), cs: 3, carnet: 'M_w (lot)',
        calcul: ['Σ Nᵢ·Mᵢ² = 300 × 20 000² + 200 × 50 000² + 100 × 100 000² = 1,62 × 10¹² (g/mol)².', 'Σ Nᵢ·Mᵢ = 26 000 000 g/mol.', 'M_w = frac(1,62 × 10¹²|26 000 000) ≈ 62 300 g/mol.'],
        pieges: [[1.62e12 / 600, 'Le dénominateur est Σ Nᵢ·Mᵢ (26 000 000), pas le nombre de chaînes.', 0.01], [mL.Mn, 'C’est Mₙ : pour M_w, chaque Mᵢ est élevée au carré au numérateur.', 0.01], [170000 / 3, 'C’est la moyenne des trois masses molaires sans pondération.', 0.01]],
        expl: 'M_w = frac(1,62 × 10¹²|26 000 000) ≈ 62 300 g/mol.', indice: 'Numérateur : Nᵢ × Mᵢ × Mᵢ pour chaque population, additionnés. Dénominateur : Σ Nᵢ·Mᵢ, déjà calculé.' } },
    { id: 'lourdes', titre: 'Quelques chaînes très longues',
      texte: <>Rappel : M<sub>n</sub> ≈ 43{NB}300{NB}g/mol et M<sub>w</sub> ≈ 62{NB}300{NB}g/mol. On ajoute au lot quelques chaînes très longues, de 300{NB}kg/mol (en violet). Ajoutez-en avec les boutons sous le graphique et regardez les deux repères.</>,
      tache: { type: 'qcm', q: 'Quelle moyenne augmente le plus quand on ajoute des chaînes très longues ?', ordreFixe: true, bonne: 2, bloque: nL >= 20 ? undefined : 'Ajoutez au moins 20 chaînes longues avec les boutons sous le graphique.',
        options: ['Mₙ, car chaque chaîne y compte pour une', 'Les deux augmentent exactement de la même façon', 'M_w, car chaque chaîne y compte selon sa masse', 'Aucune : il y a trop peu de chaînes longues'],
        expl: 'Les chaînes longues sont peu nombreuses, donc Mₙ bouge peu ; mais elles sont lourdes et portent une grande part de la masse, donc M_w augmente beaucoup.',
        indice: 'Comparez de combien de kilogrammes par mole chaque repère s’est déplacé.' } },
    { id: 'ip', titre: 'L’indice de polymolécularité',
      retenirTitre: 'Moyenne en masse', retenir: <><SvgRetenirMw/><ul style={ULS}><li>Les chaînes lourdes comptent davantage.</li><li>M<sub>w</sub> ≥ M<sub>n</sub> ; égalité seulement si toutes les chaînes sont pareilles.</li></ul></>,
      texte: <>Pour décrire la <strong>largeur</strong> de la distribution, on calcule l’<strong>indice de polymolécularité</strong> (ou dispersité), sans unité : <span style={{ whiteSpace: 'nowrap' }}>Ip = <Frac haut={<>M<sub>w</sub></>} bas={<>M<sub>n</sub></>}/></span>. Rappel pour le lot de départ (sans chaînes ajoutées) : M<sub>n</sub> ≈ 43{NB}300{NB}g/mol ; M<sub>w</sub> ≈ 62{NB}300{NB}g/mol.</>,
      tache: { type: 'num', q: 'Que vaut Ip pour le lot de départ ? (3 chiffres significatifs)', unite: '', vrai: 62300 / 43300, tol: 0.02, affiche: v => nb(v, 2), cs: 3, carnet: 'Ip (lot)',
        calcul: ['Ip = frac(M_w|M_n) = frac(62 300|43 300) ≈ 1,44 (sans unité).'],
        pieges: [[43300 / 62300, 'Le rapport est inversé : M_w au numérateur, et Ip est toujours supérieur ou égal à 1.', 0.01], [62300 - 43300, 'Ip est un rapport, pas une différence.', 0.01]],
        expl: 'Ip = frac(62 300|43 300) ≈ 1,44.', indice: 'Divisez M_w par Mₙ ; le résultat est sans unité et au moins égal à 1.' } },
    { id: 'largeur', titre: 'Distribution étroite ou large',
      texte: <>Deux lots A et B (inventés) ont presque la même M<sub>n</sub>, voisine de 50{NB}kg/mol. Comparez leurs courbes de distribution et l’écart entre les repères M<sub>n</sub> et M<sub>w</sub>.</>,
      tache: { type: 'qcm', q: 'Quel lot a le plus grand indice de polymolécularité Ip ?', ordreFixe: true, bonne: 0,
        options: ['Le lot B, dont la distribution est la plus large', 'Le lot A, dont les chaînes sont presque toutes pareilles', 'Aucun des deux : même Mₙ veut dire même indice', 'On ne peut pas savoir sans la formule du motif'],
        expl: 'Plus la distribution est large, plus M_w s’écarte de Mₙ et plus Ip est grand. Le lot A a Ip ≈ 1,03 (presque monodispersé), le lot B Ip ≈ 1,9.',
        indice: 'Ip = frac(M_w|M_n) : dans quel lot les deux repères sont-ils les plus éloignés ?' } },
    { id: 'dpn', titre: 'Degrés de polymérisation moyens',
      retenirTitre: 'Indice de polymolécularité', retenir: <><SvgRetenirIp/><ul style={ULS}><li>Ip décrit la largeur de la distribution, sans unité.</li><li>Ip = 1 : chaînes toutes identiques (polymère monodispersé).</li></ul></>,
      texte: <>Comme pour DP, on définit des degrés de polymérisation moyens : <span style={{ whiteSpace: 'nowrap' }}>DP<sub>n</sub> = <Frac haut={<>M<sub>n</sub></>} bas={<>M<sub>0</sub></>}/></span> et <span style={{ whiteSpace: 'nowrap' }}>DP<sub>w</sub> = <Frac haut={<>M<sub>w</sub></>} bas={<>M<sub>0</sub></>}/></span>. Un lot de polystyrène (motif C<sub>8</sub>H<sub>8</sub>, M<sub>0</sub> = 104{NB}g/mol) a pour masse molaire moyenne en nombre M<sub>n</sub> = 83{NB}200{NB}g/mol.</>,
      tache: { type: 'num', q: 'Que vaut DPₙ pour ce polystyrène ?', unite: '', vrai: 800, tol: 0.02, affiche: v => sep(v), cs: 2, carnet: 'DPₙ (PS)',
        calcul: ['DPₙ = frac(Mₙ|M₀) = frac(83 200|104) = 800 (sans unité).'],
        pieges: [[83200 / 12, 'Il faut la masse molaire du motif entier (104 g/mol), pas celle d’un carbone.', 0.01], [83200 / 96, 'M₀ est faux : il manque les hydrogènes (M₀ = 104 g/mol).', 0.01], [104 / 83200, 'Le rapport est inversé : Mₙ au numérateur.', 0.01]],
        expl: 'DPₙ = frac(83 200|104) = 800.', indice: 'Divisez Mₙ par la masse molaire du motif M₀.' } },
    { id: 'bilan2', titre: 'Le bilan',
      retenirTitre: 'Degrés de polymérisation moyens', retenir: <><SvgRetenirDPn/><ul style={ULS}><li>DP<sub>n</sub> et DP<sub>w</sub> sont sans unité.</li></ul></>,
      texte: <>Un lot de polymère est une population de chaînes. M<sub>n</sub> compte chaque chaîne pour une, M<sub>w</sub> la compte selon sa masse (M<sub>w</sub> ≥ M<sub>n</sub>), et Ip = M<sub>w</sub> divisée par M<sub>n</sub> décrit la largeur de la distribution. Deux lots de même M<sub>n</sub> mais d’Ip différents n’ont pas forcément les mêmes propriétés. Ip dépend beaucoup de la méthode de synthèse. En exploration, faites varier la distribution.</> },
  ];
  const ETAPES = parc === 2 ? ETAPES2 : ETAPES1;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const CFG = { dpn: ['styrene', null], voies: ['styrene', null], styrene: ['styrene', null], mecanisme: ['styrene', null], motif: ['styrene', null], dp: ['styrene', null], nylon: ['adip', 'hmda'], pet: ['tere', 'glycol'], reseau: ['tere', 'glycerol'], cahier: ['adip', 'hmda'], bilan: ['tere', 'glycol'] };
  const [etapeVue, setEtapeVue] = useState(null);
  if (enGuide && etapeVue !== `${parc}:${idE}`) {
    setEtapeVue(`${parc}:${idE}`); if (idE === 'lourdes') setNL(0); const [a, b] = CFG[idE] || ['styrene', null]; setM1(a); setM2(b); L.setJoue(false);
    L.setU(['styrene', 'nylon', 'reseau'].includes(idE) ? 0 : 1);
  }

  // ---------- briques ----------
  const k = A => L.u * A.evts.length;
  const reacteur = (cl, cle, o = {}) => { const kd = kindDe(cl); if (!kd) return null; const A = ANIM[kd]; return <SvgReacteur A={A} kind={kd} k={k(A)} temps={temps} etroit={etroit} {...o}/>; };
  const lecture = cle => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', maxWidth: 420, margin: '6px auto 0' }}>
      {L.joue ? <button onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
        : <button onClick={() => L.lancer(cle)} style={styleBouton(true, BLEU)}>{L.u >= 1 - 1e-9 ? '↻ Rejouer la réaction' : <><Pic n="play"/>Lancer la réaction</>}</button>}
      <label style={{ flex: '1 1 140px' }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Avancement : {Math.round(L.u * 100)} %</span>
        <input type="range" min={0} max={1} step={0.002} value={L.u} aria-label="Avancement de la réaction" onChange={ev => { L.setJoue(false); L.setU(Number(ev.target.value)); }} style={{ width: '100%', minHeight: 32 }}/></label>
      <span style={{ display: 'flex', gap: 4 }}>{[[1, '×1'], [0.5, '×½']].map(([v, t]) => <button key={v} onClick={() => L.setVit(v)} aria-pressed={L.vit === v} style={stylePetitBouton(L.vit === v, '#334155')}>{t}</button>)}</span>
    </div>);
  const phaseTexte = () => {
    if (kind !== 'addition') return null;
    const A = ANIM.addition, e = A.evts[Math.min(A.evts.length - 1, Math.floor(k(A)))];
    const t = L.u <= 0 ? 'amorçage : l’initiateur forme deux radicaux' : L.u >= 1 - 1e-9 ? 'terminaison : les deux centres actifs se combinent' : e && e.phase === 'propagation' ? 'propagation : un monomère s’ajoute au centre actif' : 'amorçage';
    return <div style={{ textAlign: 'center', fontSize: 14, fontWeight: 700, color: '#c2410c' }}>{t}</div>;
  };

  const boutonsLongues = (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Chaînes de 300{NB}kg/mol ajoutées :</span>
      {[0, 10, 20, 40, 60].map(v => <button key={v} onClick={() => setNL(v)} aria-pressed={nL === v} style={{ ...stylePetitBouton(nL === v, '#7c3aed'), minWidth: 44, minHeight: 40 }}>{v}</button>)}
    </div>);
  const ecart = (a, b) => `${b >= a ? '+' : ''}${Math.round((b / a - 1) * 100)}${NB}%`;
  const sceneGuide2 = () => {
    if (idE === 'pop') return <div style={{ display: 'grid', gap: 8 }}><SvgEchantillon etroit={etroit}/><SvgDistribution pops={M.LOT} etroit={etroit}/></div>;
    if (idE === 'mn') return <SvgDistribution pops={M.LOT} etroit={etroit}/>;
    if (idE === 'mw') return <SvgDistribution pops={M.LOT} mode="deux" marques={{ Mn: true }} valeurs etroit={etroit}/>;
    if (idE === 'lourdes') return <div>
      <SvgDistribution pops={M.avecLongues(M.LOT, nL)} xmax={320} pas={50} largeur={14} marques={{ Mn: true, Mw: true }} valeurs etroit={etroit}/>
      {boutonsLongues}
      <div style={{ ...styleBoite, marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
        <div>M<sub>n</sub> : {sep(r3(mL.Mn))} → <strong>{sep(r3(mLL.Mn))}{NB}g/mol</strong> ({ecart(mL.Mn, mLL.Mn)})</div>
        <div>M<sub>w</sub> : {sep(r3(mL.Mw))} → <strong>{sep(r3(mLL.Mw))}{NB}g/mol</strong> ({ecart(mL.Mw, mLL.Mw)})</div>
      </div></div>;
    if (idE === 'ip') return <SvgDistribution pops={M.LOT} marques={{ Mn: true, Mw: true }} valeurs etroit={etroit}/>;
    if (idE === 'largeur') return <div style={{ display: 'grid', gap: 6 }}>
      <div><div style={{ textAlign: 'center', fontWeight: 700, fontSize: 14.5, color: KIT.txt }}>Lot A</div><SvgDistribution pops={M.distribution('etroite')} xmax={300} pas={50} largeur={10} marques={{ Mn: true, Mw: true }} etroit={etroit} aria="Lot A : distribution étroite, les repères Mₙ et M_w sont presque confondus."/></div>
      <div><div style={{ textAlign: 'center', fontWeight: 700, fontSize: 14.5, color: KIT.txt }}>Lot B</div><SvgDistribution pops={M.distribution('large')} xmax={300} pas={50} largeur={10} marques={{ Mn: true, Mw: true }} etroit={etroit} aria="Lot B : distribution large qui s’étale vers les grandes masses molaires, M_w est loin de Mₙ."/></div></div>;
    if (idE === 'dpn') return <Equation m1="styrene" m2={null} c={M.combinaison('styrene')} taille={etroit ? 15 : 17}/>;
    return <SvgDistribution pops={M.distribution('large')} xmax={300} pas={50} largeur={10} marques={{ Mn: true, Mw: true }} valeurs etroit={etroit}/>;
  };
  const sceneGuide = () => {
    if (parc === 2) return sceneGuide2();
    if (idE === 'voies') return <div className="pm-vues">
      <SvgReacteur A={ANIM.addition} kind="addition" k={ANIM.addition.evts.length} temps={temps} etroit={etroit} titre="Polyaddition (styrène)"/>
      <SvgReacteur A={ANIM.lineaire} kind="lineaire" k={ANIM.lineaire.evts.length} temps={temps} etroit={etroit} titre="Polycondensation (nylon 6,6)"/></div>;
    const eq = <Equation m1={m1} m2={m2} c={c} taille={etroit ? 15 : 17}/>;
    if (idE === 'motif' || idE === 'dp') return <div style={{ display: 'grid', gap: 8 }}>{eq}{reacteur(c, idE)}</div>;
    return <div style={{ display: 'grid', gap: 8 }}>{eq}{reacteur(c, idE)}{phaseTexte()}{['styrene', 'mecanisme', 'nylon', 'reseau', 'pet'].includes(idE) && lecture(idE)}</div>;
  };

  // ---------- exploration ----------
  const [Mexp, setMexp] = useState('100000');
  const choixM1 = v => { setM1(v); setM2(M.MONOMERES[v].classe === 'vinyle' ? null : (m2 || 'hmda')); L.setJoue(false); L.setU(0); };
  const choixM2 = v => { setM2(v === 'aucun' ? null : v); L.setJoue(false); L.setU(0); };
  const Mx = lireNombre(Mexp), dpx = c.ok && c.M0 && Number.isFinite(Mx) && Mx > 0 ? M.degre(Mx, c.M0) : null;
  const ligne = (t, v) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6, borderBottom: '1px dashed #e2e8f0' }}><span style={{ color: KIT.txt2 }}>{t}</span><strong style={{ textAlign: 'right' }}>{v}</strong></div>;
  const [ouvMasses, setOuvMasses] = useState(false), [distX, setDistX] = useState('lot'), [modeX, setModeX] = useState('nombre'), [nLX, setNLX] = useState(0);
  const popsX = M.avecLongues(distX === 'lot' ? M.LOT : M.distribution(distX), nLX), mX = M.moyennes(popsX);
  const massesExplo = (
    <div style={{ ...styleBoite, maxWidth: 1060, margin: '10px auto 0' }}>
      <Section titre={<>Pour aller plus loin : masses molaires moyennes (M<sub>n</sub>, M<sub>w</sub>, Ip)</>} ouvert={ouvMasses} onBascule={() => setOuvMasses(o => !o)}>
        <div className="pm-ex">
          <div className="pm-a"><SvgDistribution pops={popsX} mode={modeX} xmax={distX === 'lot' && nLX === 0 ? 110 : 320} pas={distX === 'lot' && nLX === 0 ? 20 : 50} largeur={distX === 'lot' ? (nLX ? 14 : 8) : 10} marques={{ Mn: true, Mw: true }} valeurs etroit={etroit}/></div>
          <div className="pm-c" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
            <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Distribution des chaînes
              <select value={distX} onChange={ev => setDistX(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>
                <option value="lot">lot à trois populations (parcours 2)</option><option value="etroite">étroite</option><option value="large">large</option><option value="deux">deux populations</option>
              </select></label>
            <div style={{ fontSize: 13.5, color: KIT.txt2, fontWeight: 700 }}>Chaînes de 300{NB}kg/mol ajoutées</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[0, 10, 20, 40, 60].map(v => <button key={v} onClick={() => setNLX(v)} aria-pressed={nLX === v} style={{ ...stylePetitBouton(nLX === v, '#7c3aed'), minWidth: 44, minHeight: 40 }}>{v}</button>)}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['nombre', 'Compter les chaînes'], ['deux', 'Nombre et masse']].map(([v, t]) => <button key={v} onClick={() => setModeX(v)} aria-pressed={modeX === v} style={stylePetitBouton(modeX === v, BLEU)}>{t}</button>)}</div>
            {mX && <div style={styleBoite}>
              {ligne(<>M<sub>n</sub></>, `${sep(r3(mX.Mn))}${NB}g/mol`)}
              {ligne(<>M<sub>w</sub></>, `${sep(r3(mX.Mw))}${NB}g/mol`)}
              {ligne('Ip', nb(mX.Ip, 2))}
              {c.ok && c.M0 && ligne(<>DP<sub>n</sub> si M<sub>0</sub> = {nb(c.M0, c.M0 % 1 ? 1 : 0)}{NB}g/mol</>, sep(r3(mX.Mn / c.M0)))}
            </div>}
          </div>
        </div>
      </Section>
    </div>);
  const exploration = (
    <div className="pm-ex">
      <div className="pm-a" style={{ display: 'grid', gap: 8 }}>
        <Equation m1={m1} m2={m2} c={c} taille={etroit ? 15 : 17}/>
        {kind && reacteur(c, 'explo')}
        {phaseTexte()}
        {kind && lecture('explo')}
        {kind && <div style={styleBoite}>
          {ligne('Voie', c.type === 'addition' ? 'polyaddition (en chaîne)' : 'polycondensation (par étapes)')}
          {ligne('Polymère obtenu', c.nom)}
          {c.motif && ligne('Motif', c.motif)}
          {ligne('Liaison formée entre motifs', c.liaison)}
          {ligne('Petite molécule éliminée', c.petite || 'aucune')}
          {ligne('Structure', c.archi === 'reseau' ? 'réseau à trois dimensions' : 'chaînes linéaires')}
          {ligne('Famille attendue', c.famille)}
          {c.M0 && ligne(<>Masse molaire du motif M<sub>0</sub></>, `${nb(c.M0, c.M0 % 1 ? 1 : 0)}${NB}g/mol`)}
        </div>}
      </div>
      <div className="pm-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Premier monomère
            <select value={m1} onChange={ev => choixM1(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>
              <optgroup label="À double liaison C=C">{M.VINYLES.map(id => <option key={id} value={id}>{M.MONOMERES[id].nom}</option>)}</optgroup>
              <optgroup label="Diacides">{M.DIACIDES.map(id => <option key={id} value={id}>{M.MONOMERES[id].nom}</option>)}</optgroup>
            </select></label>
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Second monomère
            <select value={m2 || 'aucun'} onChange={ev => choixM2(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>
              <option value="aucun">aucun</option>{M.PARTENAIRES.map(id => <option key={id} value={id}>{M.MONOMERES[id].nom}</option>)}
            </select></label>
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Essayez aussi des combinaisons impossibles (un monomère à C=C avec une diamine, un diacide seul) : le simulateur explique pourquoi.</div>
        </div>
        {c.ok && c.M0 && <div style={styleBoite}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: KIT.txt, marginBottom: 4 }}>Degré de polymérisation</div>
          <label style={{ ...lbl, display: 'block' }}>Masse molaire moyenne M du polymère (g/mol)
            <input inputMode="decimal" value={Mexp} onChange={ev => setMexp(ev.target.value)} aria-label="Masse molaire moyenne du polymère en g/mol" style={{ ...champ, display: 'block', width: '100%' }}/></label>
          <div style={{ fontSize: 14.5, marginTop: 6 }}>{dpx ? <>DP = <Frac haut={sep(Mx)} bas={nb(c.M0, c.M0 % 1 ? 1 : 0)}/> ≈ <strong>{sep(dpx)}</strong> motifs par chaîne en moyenne</> : <span style={{ color: '#dc2626' }}>Saisissez une masse molaire positive.</span>}</div>
        </div>}
      </div>
    </div>);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('dp'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => {
    const r = M.hasard();
    if (t === 'dp') setDefi({ genre: 'dp', d: M.tirageDP(r), rep: '', verifie: false });
    else if (t === 'moyennes') setDefi({ genre: 'moyennes', d: M.tirageMoyennes(r), rep: '', verifie: false });
    else { const d = M.tirageCahier(r), autres = M.OPTIONS_CAHIER.filter(o => o !== d.bonne).sort(() => r() - 0.5).slice(0, 3); const opts = [...autres, d.bonne].sort(() => r() - 0.5); setDefi({ genre: 'cahier', d, opts, rep: null, verifie: false }); }
  };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); L.setJoue(false); if (md === 'defi' && !defi) nouveauDefi(typeDefi); if (md === 'explore') L.setU(0); };
  const dc = defi ? defi.d : null;
  const verifierDP = () => {
    const d = defi.d, x = lireNombre(defi.rep), tol = 0.02, ok = accepte(x, defi.rep, d.vrai, tol);
    const brut = d.mono.brut, sansH = d.M0 - (brut.H || 0);
    const pieges = d.cible === 'DP' ? [[d.M / sansH, 'Vous avez oublié les hydrogènes dans M₀.'], [d.M * d.M0, 'Il faut diviser M par M₀, pas multiplier.'], [d.M0 / d.M, 'Le rapport est inversé : DP = M divisé par M₀.']]
      : [[d.DP / d.M0, 'Il faut multiplier DP par M₀.'], [d.DP * sansH, 'Vous avez oublié les hydrogènes dans M₀.']];
    const msg = ok ? `✓ Juste : ${d.cible === 'DP' ? `DP = ${sep(d.DP)}` : `M = ${sep(d.M)} g/mol`}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges.filter(p => Number.isFinite(p[0]) && Math.abs(p[0] - d.vrai) > 0.03 * d.vrai), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterD(ok);
  };
  const verifierMoy = () => {
    const d = defi.d, x = lireNombre(defi.rep), tol = 0.02, ok = accepte(x, defi.rep, d.vrai, tol);
    const pieges = d.cible === 'Mn' ? [[d.moyNaive, 'C’est la moyenne des trois masses molaires sans pondération : multipliez chaque Mᵢ par son Nᵢ.'], [d.Mw, 'C’est M_w : pour Mₙ, chaque chaîne compte pour une.'], [d.sNM / 3, 'Divisez par le nombre total de chaînes Σ Nᵢ, pas par 3.']]
      : d.cible === 'Mw' ? [[d.moyNaive, 'C’est la moyenne des trois masses molaires sans pondération.'], [d.Mn, 'C’est Mₙ : pour M_w, les Mᵢ sont au carré au numérateur.'], [d.sNM2 / d.sN, 'Le dénominateur de M_w est Σ Nᵢ·Mᵢ, pas Σ Nᵢ.']]
      : [[1 / d.Ip, 'Le rapport est inversé : M_w au numérateur, Ip ≥ 1.'], [d.moyNaive / d.Mn, 'Calculez d’abord M_w (pondérée par la masse), puis divisez par Mₙ.']];
    const msg = ok ? `✓ Juste : ${d.cible === 'Ip' ? `Ip ≈ ${nb(d.Ip, 2)}` : `${d.cible === 'Mn' ? 'M_n' : 'M_w'} ≈ ${sep(d.vrai)} g/mol`}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges.filter(p => Number.isFinite(p[0]) && Math.abs(p[0] - d.vrai) > 0.03 * d.vrai), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterM(ok);
  };
  const repondreCahier = o => { const ok = o === defi.d.bonne; setDefi(v => ({ ...v, rep: o, verifie: true, ok, msg: ok ? '✓ Juste.' : 'Non : relisez la voie de polymérisation et la structure demandées (chaînes linéaires ou réseau, liaisons formées).' })); noterC(ok); };
  const brutTexte = b => Object.entries(b).map(([e, n]) => <span key={e}>{e}{n > 1 && <sub>{n}</sub>}</span>);
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['dp', 'Degré de polymérisation'], ['cahier', 'Cahier des charges'], ['moyennes', 'Mₙ, M_w, Ip (pour aller plus loin)']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'moyennes' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.cible === 'Ip' ? 'quel indice de polymolécularité ?' : dc.cible === 'Mn' ? <>quelle masse molaire moyenne en nombre M<sub>n</sub> ?</> : <>quelle masse molaire moyenne en masse M<sub>w</sub> ?</>}</div>
      <div style={{ ...lbl, marginBottom: 6 }}><em>Pour aller plus loin.</em> Un lot de polymère (inventé) contient trois populations de chaînes. {dc.cible === 'Ip' ? <>Calculez son indice de polymolécularité Ip (3 chiffres significatifs).</> : <>Calculez M<sub>{dc.cible === 'Mn' ? 'n' : 'w'}</sub> en g/mol (3 chiffres significatifs).</>}</div>
      <table style={{ borderCollapse: 'collapse', fontSize: 14.5, marginBottom: 8 }}><thead><tr><th style={{ textAlign: 'left', padding: '2px 10px 2px 0' }}>Nombre de chaînes N<sub>i</sub></th><th style={{ textAlign: 'right', padding: '2px 0' }}>Masse molaire M<sub>i</sub> (g/mol)</th></tr></thead>
        <tbody>{dc.pops.map((p, i) => <tr key={i} style={{ borderTop: '1px solid #e2e8f0' }}><td style={{ padding: '3px 10px 3px 0' }}>{p.N}</td><td style={{ textAlign: 'right' }}>{sep(p.M)}</td></tr>)}</tbody></table>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'Ip' ? 'Ip' : <>M<sub>{dc.cible === 'Mn' ? 'n' : 'w'}</sub></>} = <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} aria-label={dc.cible === 'Ip' ? 'Indice de polymolécularité' : 'Masse molaire moyenne en g/mol'} style={{ ...champ, width: 130 }}/>{dc.cible === 'Ip' ? '' : `${NB}g/mol`}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>M<sub>n</sub> = <Frac haut={<>Σ N<sub>i</sub>·M<sub>i</sub></>} bas={<>Σ N<sub>i</sub></>}/> ; M<sub>w</sub> = <Frac haut={<>Σ N<sub>i</sub>·M<sub>i</sub><sup>2</sup></>} bas={<>Σ N<sub>i</sub>·M<sub>i</sub></>}/> ; Ip = <Frac haut={<>M<sub>w</sub></>} bas={<>M<sub>n</sub></>}/>. Gardez un chiffre de plus dans les calculs intermédiaires.</IndiceDefi>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <button onClick={verifierMoy} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi('moyennes')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(<>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</>)}</div>}
      <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
        Σ N<sub>i</sub> = {sep(dc.sN)} ; Σ N<sub>i</sub>·M<sub>i</sub> = {nb(dc.sNM / 1e6, 2)} × 10<sup>6</sup>{NB}g/mol ; Σ N<sub>i</sub>·M<sub>i</sub><sup>2</sup> = {nb(dc.sNM2 / 1e12, 3)} × 10<sup>12</sup>{NB}(g/mol)<sup>2</sup>.
        M<sub>n</sub> ≈ {sep(dc.Mn)}{NB}g/mol ; M<sub>w</sub> ≈ {sep(dc.Mw)}{NB}g/mol ; Ip ≈ <strong>{nb(dc.Ip, 2)}</strong>.
      </VoirCorrection>
    </> : defi.genre === 'dp' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.cible === 'DP' ? 'quel degré de polymérisation ?' : 'quelle masse molaire moyenne ?'}</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Un lot de {dc.poly.nom} est obtenu par polyaddition {M.du(dc.mono.nom)}, {dc.mono.formule} (motif {brutTexte(dc.mono.brut)}). {dc.cible === 'DP' ? <>Sa masse molaire moyenne est M = <strong>{sep(dc.M)}{NB}g/mol</strong>. Calculez son degré de polymérisation DP (3 chiffres significatifs).</> : <>Son degré de polymérisation est DP = <strong>{sep(dc.DP)}</strong>. Calculez sa masse molaire moyenne M, en g/mol (3 chiffres significatifs).</>} Données (g/mol) : C 12,0 ; H 1,0 ; O 16,0 ; Cl 35,5 ; F 19,0.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible} = <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} aria-label={dc.cible === 'DP' ? 'Degré de polymérisation' : 'Masse molaire moyenne en g/mol'} style={{ ...champ, width: 130 }}/>{dc.cible === 'M' ? `${NB}g/mol` : ''}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Calculez M<sub>0</sub>, la masse molaire du motif (même formule brute que le monomère), puis utilisez DP = <Frac haut="M" bas={<>M<sub>0</sub></>}/>.</IndiceDefi>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <button onClick={verifierDP} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi('dp')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(<>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</>)}</div>}
      <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
        M<sub>0</sub> = {nb(dc.M0, dc.M0 % 1 ? 1 : 0)}{NB}g/mol. {dc.cible === 'DP' ? <>DP = <Frac haut={sep(dc.M)} bas={nb(dc.M0, dc.M0 % 1 ? 1 : 0)}/> = <strong>{sep(dc.DP)}</strong>.</> : <>M = DP × M<sub>0</sub> = {sep(dc.DP)} × {nb(dc.M0, dc.M0 % 1 ? 1 : 0)} = <strong>{sep(dc.M)}{NB}g/mol</strong>.</>}
      </VoirCorrection>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quels monomères choisir ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{dc.texte}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {defi.opts.map(o => <button key={o} onClick={() => repondreCahier(o)} aria-pressed={defi.rep === o} style={{ ...stylePetitBouton(defi.rep === o, BLEU), textAlign: 'left', minHeight: 42 }}>{M.libelleChoix(o)}</button>)}
      </div>
      <IndiceDefi cache={defi.verifie && defi.ok}>C=C : polyaddition. Diacide + diamine : polyamide. Diacide + diol : polyester linéaire. Un monomère à trois fonctions : réseau.</IndiceDefi>
      <div style={{ marginTop: 10 }}><button onClick={() => nouveauDefi('cahier')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button></div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
      <VoirCorrection visible={defi.verifie && !defi.ok} key={`${defi.rep}`}>Réponse : <strong>{M.libelleChoix(dc.bonne)}</strong>. {dc.pourquoi}</VoirCorrection>
    </>}
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'moyennes') return <SvgDistribution pops={dc.pops} xmax={dc.pops[2].M >= 150000 ? 220 : 160} pas={20} largeur={8} etroit={etroit}/>;
    if (defi.genre === 'dp') return <div style={{ display: 'grid', gap: 8 }}><Equation m1={dc.id} m2={null} c={M.combinaison(dc.id)} taille={etroit ? 15 : 17}/></div>;
    return <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>Les monomères proposés :<ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{defi.opts.map(o => <li key={o}>{o.split('+').map(id => `${M.MONOMERES[id].nom} (${M.MONOMERES[id].formule})`).join(' + ')}</li>)}</ul></div>;
  };

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Animation schématique</strong> : chaque perle représente un monomère ; les chaînes réelles comptent des milliers de motifs. Elle montre la différence de déroulement, pas une vitesse réelle.</li>
      <li><strong>En chaîne</strong> : à chaque instant, quelques chaînes grandissent très vite au milieu de monomères qui n’ont pas encore réagi. <strong>Par étapes</strong> : toutes les molécules réagissent deux à deux ; on obtient d’abord des petites molécules (dimères, trimères), les longues chaînes n’apparaissent qu’en fin de réaction.</li>
      <li><strong>Polycondensation</strong> : l’équation écrite donne les bouts de chaîne (HO− et −H) et (2n − 1) molécules d’eau. Dans l’industrie, on utilise parfois un chlorure d’acide à la place de l’acide : la petite molécule éliminée est alors HCl.</li>
      <li><strong>Degré de polymérisation</strong> : DP = M divisé par M<sub>0</sub>, avec M la masse molaire moyenne du polymère. Les chaînes n’ont pas toutes la même longueur : DP est une moyenne.</li>
      <li><strong>Masses molaires moyennes (pour aller plus loin, hors référentiel)</strong> : les lots et les distributions sont inventés ; une distribution continue est découpée en classes de 10{NB}kg/mol. M<sub>n</sub> compte chaque chaîne pour une, M<sub>w</sub> selon sa masse ; Ip = M<sub>w</sub> divisée par M<sub>n</sub> (aussi appelé dispersité). Ordres de grandeur courants : Ip proche de 2 pour une polycondensation linéaire menée loin, de 1,5 à 2 et plus pour une polymérisation radicalaire, proche de 1,05 pour certaines polymérisations « vivantes ». Les propriétés dépendent à la fois des moyennes et de la largeur de la distribution.</li>
      <li><strong>Glycérol</strong> : la résine obtenue avec un diacide est de type glycérophtalique (dans l’industrie, avec l’anhydride phtalique) ; ici le réseau est schématique.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Arrêtez les deux réactions à 50 % : dans quel cas reste-t-il beaucoup de monomères libres ? Dans quel cas les molécules sont-elles toutes petites ?</li>
        <li>Choisissez l’acide adipique avec le glycol, puis avec l’hexane-1,6-diamine : quelle liaison change ?</li>
        <li>Remplacez le glycol par le glycérol : comment évolue « plus grande molécule » en fin de réaction ?</li>
        <li>Pour une même masse molaire M, quel polymère a le plus grand degré de polymérisation : PE ou PS ? Pourquoi ?</li>
        <li>Pour aller plus loin : passez d’une distribution étroite à une distribution large. Que devient Ip ? Ajoutez 10 chaînes de 300 kg/mol : quelle moyenne bouge le plus ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Polyaddition (en chaîne) : monomères à C=C, rien n’est éliminé ; amorçage, propagation, terminaison.</li>
        <li>Polycondensation (par étapes) : acide + amine → amide ; acide + alcool → ester ; H₂O éliminée.</li>
        <li>Deux fonctions par monomère : chaînes linéaires ; un monomère à trois fonctions : réseau.</li>
        <li>DP = frac(M|M₀).</li>
        <li>Pour aller plus loin : M_n = frac(Σ Nᵢ·Mᵢ|Σ Nᵢ) ; M_w = frac(Σ Nᵢ·Mᵢ²|Σ Nᵢ·Mᵢ) ; Ip = frac(M_w|M_n) ≥ 1.</li>
      </ul>)}
    </Section>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .pm-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pm-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .pm-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pm-ex { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); } .pm-ex > .pm-a { grid-column: 1; grid-row: 1; } .pm-ex > .pm-c { grid-column: 2; grid-row: 1; } }
        .pm-vues { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 620px) { .pm-vues { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Choisir sa polymérisation : polyaddition ou polycondensation</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Quels monomères, quelle réaction, quel polymère ? Regardez les chaînes se former, en chaîne ou par étapes.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Choisir sa polymérisation'], [2, '2. Pour aller plus loin : masses molaires moyennes']].map(([k2, n2]) => <button key={k2} onClick={() => setParc(k2)} style={styleBouton(parc === k2, ORANGE_GUIDE)}>{n2}{(k2 === 2 ? g2 : g1).etape > 0 ? ` (étape ${(k2 === 2 ? g2 : g1).etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`pm-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {parc === 1 && <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Pour aller plus loin ▶</button>}
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'dp' ? suiviD : defi.genre === 'moyennes' ? suiviM : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        {massesExplo}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
