import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./psolModele";
import { VerrerieInEx, AtelierDilution, Etagere, Titrateur, SvgInExCarte, SvgEtalonCarte, SvgTitreCarte, SvgConservCarte, SvgNoticeCarte } from "./PsolScenes";

// ====================================================
// SIM 457 — « Préparer une solution au laboratoire : verrerie, produits, protocole, conservation » (BTS Métiers de la chimie, Analyse, « Doser »).
//  Référentiel (texte exact). « Comment mettre en œuvre le matériel à l’aide de notices et de procédures ? » : « Utiliser un ou des appareils de mesure
//  courants de laboratoire, munis ou non d’une interface d’acquisition, en s’appuyant sur une notice. » ; « Concevoir ou suivre une procédure de mise
//  en fonctionnement d’un appareil de mesure courant de laboratoire. » ; « Procéder à des réparations de premier niveau. » ; « Effectuer la programmation
//  d'un titrateur (pH-métrie et potentiométrie). » — « Quelles précautions prendre lors de la préparation de solutions ? » : « Choisir les méthodes, le
//  matériel et les produits adéquats pour préparer une solution de caractéristiques données (solution étalon, solution de concentration donnée respectant
//  le cahier des charges). » ; « Distinguer les instruments de verrerie In et Ex. » ; « Préparer une solution de concentration donnée par dissolution ou
//  dilution en consignant le protocole retenu dans un cahier de laboratoire. » ; « Modifier un protocole opératoire comprenant une dissolution ou une
//  dilution pour l’adapter à un cahier des charges. » ; « Déterminer la valeur d’une concentration molaire ou massique, le pourcentage massique ou
//  volumique d’une espèce chimique dissoute. » ; « Associer un écart significatif entre concentration mesurée et concentration affichée à l’altération
//  d’une solution ou du produit utilisé pour la préparer. » ; « Citer des solutions courantes de conservation limitée dans le temps (soude, permanganate,
//  eau de Javel, eau oxygénée…). »
//  Ne duplique pas : 61, 62 (2GT), 420 (1STL, gestes de la dissolution). Ici : In / Ex, étalon primaire, eau, balance, titre massique, adaptation d’un
//  protocole de dilution, cahier de laboratoire, altération et conservation, titrateur (programmation, réparation de premier niveau). Un seul calcul (c d’après w et d).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 457, CLE = 'psol-guide-v1';
declarerDefis(SIM_ID, [['dil', 'Adapter un protocole de dilution'], ['alt', 'Repérer la solution altérée']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pct = v => `${nb(100 * v, 2)}${NB}%`;
const SELP = M.PIPETTES.map(p => p[0]), SELF = M.FIOLES.map(p => p[0]);
const tolTxt = (v, t) => `${nb(v, 0)} mL ± ${String(t).replace('.', ',')} mL`;

export function SimulationPrepSolutionsBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviA, noterA] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, tol: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'inex', titre: 'Verrerie In et Ex',
      texte: <>Sur la verrerie jaugée sont gravés le volume, la classe (A, la plus précise, ou B), la tolérance, la température de référence et l’inscription <strong>In</strong> ou <strong>Ex</strong>.</>,
      tache: { type: 'qcm', q: 'Que signifie « Ex » sur la pipette jaugée ?', ordreFixe: true, bonne: 1,
        options: ['Elle contient le volume indiqué jusqu’au trait', 'Elle délivre le volume indiqué', 'Elle est de classe « extra », plus exacte', 'Elle sert à l’extérieur de la hotte'],
        expl: 'Ex (« pour délivrer ») : la pipette délivre le volume indiqué quand on la laisse s’écouler, pointe contre la paroi ; la petite goutte qui reste dans la pointe est prévue par l’étalonnage : on ne la souffle pas. In (« pour contenir ») : la fiole jaugée contient le volume indiqué quand le bas du ménisque est sur le trait.',
        indice: 'Ex comme « exit » : ce qui sort ; In comme « inside » : ce qui est dedans.' } },
    { id: 'materiel', titre: 'Choisir le matériel d’une solution étalon',
      retenirTitre: 'Verrerie In et Ex', retenir: <><SvgInExCarte/><ul style={ULS}><li>In : contient le volume (fiole jaugée).</li><li>Ex : délivre le volume (pipette jaugée) ; on ne souffle pas la dernière goutte.</li></ul></>,
      texte: <>Cahier des charges : préparer 100,0{NB}mL d’une <strong>solution étalon</strong> d’hydrogénophtalate de potassium (KHP) à 0,05000{NB}mol/L, soit environ 1,0211{NB}g de solide, avec quatre chiffres significatifs.</>,
      tache: { type: 'qcm', q: 'Quel matériel choisir ?', ordreFixe: true, bonne: 2,
        options: ['Balance au 0,01 g et éprouvette graduée de 100 mL', 'Balance au 0,1 mg et bécher gradué de 100 mL', 'Balance au 0,1 mg et fiole jaugée de 100 mL classe A', 'Balance au 0,01 g et fiole jaugée de 100 mL classe B'],
        expl: 'Quatre chiffres significatifs sur environ 1 g imposent une balance au 0,1 mg (1,0211 g) ; le volume doit être connu au mieux : fiole jaugée de classe A (± 0,10 mL sur 100 mL). Une éprouvette ou un bécher gradué donnent le volume à quelques % près seulement.',
        indice: 'Pour 1,0211 g, à combien près faut-il peser ? Quel récipient donne le volume le plus exact ?' } },
    { id: 'etalon', titre: 'Choisir le produit étalon',
      texte: <>Pour titrer une solution de soude, on prépare une solution étalon de KHP, solide pur, stable et non hygroscopique. On ne prépare pas une solution « étalon » de soude en pesant des pastilles.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne pas peser directement les pastilles de soude ?', ordreFixe: true, bonne: 3,
        options: ['La soude ne se dissout pas bien dans l’eau', 'La soude est trop dangereuse à peser', 'Sa masse molaire est trop grande', 'Elles absorbent l’eau et le CO₂ de l’air'],
        expl: 'Les pastilles d’hydroxyde de sodium sont hygroscopiques et se carbonatent à l’air : leur masse ne correspond pas à une quantité connue de NaOH. On prépare donc une soude de concentration approchée, qu’on titre avec un étalon primaire (KHP). Un étalon primaire est pur, stable, non hygroscopique, de grande masse molaire.',
        indice: 'Que se passe-t-il quand on laisse une pastille de soude à l’air ?' } },
    { id: 'eau', titre: 'Quelle eau utiliser ?',
      texte: <>On prépare une solution de nitrate d’argent AgNO₃ pour doser des ions chlorure. Au laboratoire : eau du robinet, eau distillée, eau permutée (déminéralisée sur résines échangeuses d’ions).</>,
      tache: { type: 'qcm', q: 'Quelle eau utiliser pour la préparer ?', ordreFixe: true, bonne: 1,
        options: ['L’eau du robinet, filtrée', 'L’eau distillée ou permutée', 'Une eau minérale en bouteille', 'N’importe laquelle : seuls les chlorures de l’échantillon comptent'],
        expl: 'L’eau du robinet et les eaux minérales contiennent des ions chlorure : ils précipiteraient une partie de l’argent (AgCl, blanc) avant le dosage, et la concentration en Ag⁺ serait fausse. Eau distillée et eau permutée sont presque dépourvues d’ions.',
        indice: 'Que donnent les ions Ag⁺ avec les ions chlorure ?' } },
    { id: 'balance', titre: 'Suivre la notice : mettre en route la balance',
      retenirTitre: 'Préparer une solution étalon', retenir: <><SvgEtalonCarte/><ul style={ULS}><li>Étalon primaire : pur, stable, non hygroscopique.</li><li>Balance au 0,1 mg, fiole jaugée classe A, eau distillée ou permutée.</li></ul></>,
      texte: <>Notice de la balance analytique : (1) mettre à niveau (bulle au centre du niveau) ; (2) laisser chauffer 30{NB}min ; (3) ajuster (calibrage interne ou masse étalon) ; (4) fermer les portes et tarer. On vient de déplacer la balance sur une autre paillasse.</>,
      tache: { type: 'qcm', q: 'Que faire avant la première pesée ?', ordreFixe: true, bonne: 0,
        options: ['Niveau, préchauffage, puis ajustage', 'La tarer, puis peser aussitôt l’échantillon', 'Nettoyer le plateau à l’eau distillée', 'Peser deux fois et faire la moyenne des deux'],
        expl: 'Un déplacement change l’horizontalité et, souvent, la gravité locale et la température : la notice impose de remettre à niveau, de laisser l’appareil se stabiliser, puis de l’ajuster avant de tarer. Tarer ne corrige pas un défaut de niveau ni de calibrage.',
        indice: 'Relisez la notice dans l’ordre : qu’est-ce qui a changé en déplaçant la balance ?' } },
    { id: 'titre', titre: 'Du flacon commercial à la concentration',
      texte: <>Étiquette de l’acide chlorhydrique du commerce : <strong>37{NB}% en masse</strong> (titre massique w = 0,37), densité <strong>d = 1,19</strong> ; M(HCl) = 36,46{NB}g/mol. Un litre de solution pèse d × 1{NB}000{NB}g, dont la fraction w est du chlorure d’hydrogène :
        <Formule><mi>c</mi><mo>=</mo><mfrac><mrow><mi>w</mi><mo>×</mo><mi>d</mi><mo>×</mo><mn>1000</mn></mrow><mi>M</mi></mfrac></Formule>
        avec w et d sans unité, 1{NB}000 en g/L, M en g/mol : c en mol/L.</>,
      tache: { type: 'num', q: 'Quelle est la concentration de l’acide commercial ? (en mol/L)', unite: 'mol/L', vrai: M.C_HCL, tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'c HCl',
        calcul: ['c = frac(w × d × 1000|M)', `c = frac(0,37 × 1,19 × 1000|36,46) = frac(440|36,46) ≈ ${nb(M.C_HCL, 1)} mol/L`],
        pieges: [[M.C_HCL / 1000, 'Un litre pèse d × 1 000 g : il manque le facteur 1 000.', 0.03], [M.C_HCL / 0.37, 'Il faut multiplier par le titre massique w = 0,37 : seulement 37 % de la masse est du chlorure d’hydrogène.', 0.03], [M.C_HCL * 100, 'w s’écrit 0,37, pas 37.', 0.03]],
        expl: `c ≈ ${nb(M.C_HCL, 1)} mol/L : environ 12 mol/L.`, indice: 'Masse d’un litre : 1,19 × 1 000 = 1 190 g ; masse de HCl : 0,37 × 1 190 ≈ 440 g ; divisez par 36,46.' } },
    { id: 'dilution', titre: 'Diluer un acide concentré',
      texte: <>On veut 500{NB}mL d’acide chlorhydrique à <strong>environ</strong> 0,1{NB}mol/L ; sa concentration exacte sera ensuite déterminée par titrage. Il faut prélever environ 4{NB}mL de l’acide à 12{NB}mol/L.</>,
      tache: { type: 'qcm', q: 'Quel protocole choisir ?', ordreFixe: true, bonne: 3,
        options: ['Verser l’eau sur les 4 mL d’acide, puis compléter à 500 mL', 'Utiliser obligatoirement une pipette jaugée et une fiole jaugée de classe A', 'Diluer au jugé dans un bécher, sans rien mesurer', 'Sous hotte, verser l’acide mesuré dans l’eau, puis compléter'],
        expl: 'On verse toujours l’acide concentré dans l’eau (jamais l’inverse : projections dues à la forte élévation de température), sous hotte, avec gants et lunettes. Comme la concentration sera déterminée par titrage, une pipette graduée ou une petite éprouvette suffit : la verrerie de classe A n’apporterait rien ici. Mesurer reste nécessaire pour viser environ 0,1 mol/L.',
        indice: 'Deux idées : la sécurité (ordre d’ajout) et la précision utile (la concentration sera titrée ensuite).' } },
    { id: 'adapter', titre: 'Adapter un protocole de dilution',
      retenirTitre: 'Concentration d’une solution commerciale', retenir: <><SvgTitreCarte/><ul style={ULS}><li>w : titre massique (sans unité) ; d : densité (sans unité).</li><li>c = w × d × 1 000 divisé par M, en mol/L.</li></ul></>,
      texte: <>Protocole actuel : diluer <strong>1{NB}000 fois</strong> une solution mère avec une pipette jaugée de 1{NB}mL et une fiole de 1{NB}000{NB}mL. Nouveau cahier des charges : écart maximal sur le facteur de dilution <strong>≤{NB}0,6{NB}%</strong>. Tolérances (classe A) : pipette 1{NB}mL ± 0,008{NB}mL (0,8{NB}%) ; pipette 10{NB}mL ± 0,02{NB}mL (0,2{NB}%) ; fiole 100{NB}mL ± 0,10{NB}mL (0,1{NB}%) ; fiole 1{NB}000{NB}mL ± 0,40{NB}mL (0,04{NB}%). Les écarts relatifs s’ajoutent.</>,
      tache: { type: 'qcm', q: 'Comment modifier le protocole ?', ordreFixe: true, bonne: 2,
        options: ['Garder la pipette de 1 mL en la rinçant deux fois', 'Prélever 10 mL et diluer dans la fiole de 1 000 mL', '10 mL dans 100 mL, puis 10 mL dans 1 000 mL', 'Mesurer 1 mL à l’éprouvette, plus simple'],
        expl: 'Avec la pipette de 1 mL : 0,8 + 0,04 ≈ 0,84 % > 0,6 %. Deux dilutions successives (facteur 10 puis 100, soit 1 000) : 0,2 + 0,1 + 0,2 + 0,04 = 0,54 % ≤ 0,6 %. 10 mL dans 1 000 mL ne donne qu’un facteur 100 ; l’éprouvette est bien moins précise qu’une pipette jaugée.',
        indice: 'Vérifiez pour chaque proposition : le facteur vaut-il 1 000 ? la somme des écarts relatifs reste-t-elle sous 0,6 % ?' } },
    { id: 'cahier', titre: 'Consigner dans le cahier de laboratoire',
      texte: <>Le protocole prévoyait 1,0211{NB}g de KHP pour 100,0{NB}mL. La balance affiche <strong>1,0236{NB}g</strong>.</>,
      tache: { type: 'qcm', q: 'Que faire ?', ordreFixe: true, bonne: 1,
        options: ['Retirer un peu de poudre pour revenir à 1,0211 g', 'Noter 1,0236 g et calculer c avec cette masse', 'Noter 1,0211 g, l’écart étant négligeable', 'Jeter et recommencer jusqu’à peser 1,0211 g'],
        expl: 'On n’a pas besoin de peser la masse prévue : on note la masse réellement pesée et on calcule la concentration avec elle (ici 0,05012 mol/L). Le cahier de laboratoire consigne aussi le produit et son lot, la balance, la verrerie et sa classe, la date, l’opérateur. Retirer de la poudre risque de contaminer le flacon ; noter une masse fausse est une faute.',
        indice: 'Qu’est-ce qui compte : la masse prévue ou la masse pesée ?' } },
    { id: 'alteration', titre: 'Un écart à l’étiquette',
      texte: <>Une soude étiquetée 0,100{NB}mol/L, préparée il y a trois mois et ouverte souvent, est titrée avec la solution étalon de KHP : on trouve <strong>0,093{NB}mol/L</strong>. Le titrage a été répété et vérifié.</>,
      tache: { type: 'qcm', q: 'Comment expliquer l’écart ?', ordreFixe: true, bonne: 0,
        options: ['La soude a réagi avec le CO₂ de l’air', 'L’eau s’est évaporée et a concentré la soude', 'La solution étalon de KHP s’est altérée', 'Le titrage est faux : on garde 0,100 mol/L'],
        expl: 'Un écart significatif et confirmé signale une altération : la soude fixe le CO₂ de l’air (carbonatation), sa concentration en ions hydroxyde baisse. Une évaporation augmenterait la concentration. Le KHP est un étalon stable. On retitre la soude avant chaque série, ou on la prépare à nouveau.',
        indice: 'L’écart est vers le bas : quel phénomène fait baisser la concentration de la soude ?' } },
    { id: 'conservation', titre: 'Solutions à conservation limitée',
      texte: <>Certaines solutions courantes se conservent mal : il faut les dater, les stocker correctement et les retitrer avant usage.</>,
      tache: { type: 'qcm', q: 'Laquelle peut être préparée longtemps à l’avance sans être retitrée ?', ordreFixe: true, bonne: 2,
        options: ['Le permanganate de potassium', 'L’eau de Javel', 'Le chlorure de sodium', 'L’eau oxygénée'],
        expl: 'Le chlorure de sodium est stable (flacon bouché). Le permanganate se décompose à la lumière (dépôt brun de MnO₂) ; l’eau de Javel perd son chlore actif, plus vite à la chaleur et à la lumière ; l’eau oxygénée se décompose en eau et dioxygène ; la soude se carbonate à l’air.',
        indice: 'Trois de ces solutions contiennent un oxydant qui se décompose.' } },
    { id: 'titrateur', titre: 'Programmer un titrateur',
      retenirTitre: 'Solutions à conservation limitée', retenir: <><SvgConservCarte/><ul style={ULS}><li>Soude, permanganate, eau de Javel, eau oxygénée : dater, bien stocker.</li><li>Écart significatif à l’étiquette : penser à l’altération, retitrer.</li></ul></>,
      texte: <>Pour un titrage pH-métrique automatique, on programme : le volume maximal à verser, le <strong>mode d’ajout</strong> (incréments fixes ou dynamiques), le <strong>critère de stabilité</strong> (dérive maximale du signal, en mV/min, avant l’ajout suivant) et la détection du saut.</>,
      tache: { type: 'qcm', q: 'Que fait le mode d’ajout dynamique ?', ordreFixe: true, bonne: 1,
        options: ['Il verse plus vite sans attendre la stabilité du signal', 'Petits ajouts près du saut, gros ajouts ailleurs', 'Il remplace l’étalonnage de l’électrode', 'Il rend le volume équivalent toujours entier'],
        expl: 'En mode dynamique, l’appareil adapte le volume ajouté à la variation du signal : petits ajouts là où le pH varie vite (près de l’équivalence), gros ajouts ailleurs. On obtient beaucoup de points près du saut sans allonger inutilement le titrage. Le critère de stabilité reste appliqué à chaque ajout ; l’électrode doit toujours être étalonnée.',
        indice: 'Où a-t-on besoin de beaucoup de points sur une courbe de titrage ?' } },
    { id: 'reparation', titre: 'Une réparation de premier niveau',
      texte: <>Au démarrage, les premiers volumes versés par le titrateur sont incohérents ; on voit une <strong>bulle d’air</strong> dans le tube de distribution.</>,
      tache: { type: 'qcm', q: 'Que faire ?', ordreFixe: true, bonne: 3,
        options: ['Démonter le moteur du piston', 'Ignorer la bulle : elle sortira pendant le titrage', 'Remplacer l’électrode de pH', 'Purger la burette jusqu’à chasser la bulle'],
        expl: 'Une bulle dans le tube fausse les volumes délivrés. La notice prévoit une purge (rinçage de la burette, plusieurs cycles) : c’est une réparation de premier niveau, que l’opérateur fait lui-même. Autres exemples : compléter l’électrolyte (KCl) d’une électrode, changer un fusible, nettoyer une cellule. Démonter le moteur relève du service technique.',
        indice: 'Que dit une notice pour chasser l’air d’une burette ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Notices et procédures', retenir: <><SvgNoticeCarte/><ul style={ULS}><li>Suivre la notice : mise en route, vérification, programmation.</li><li>Réparations de premier niveau : purger, compléter l’électrolyte ; sinon, le service technique.</li></ul></>,
      texte: <>Vous savez distinguer la verrerie In et Ex, choisir le matériel, le produit et l’eau d’une solution étalon, mettre en route un appareil d’après sa notice, calculer la concentration d’une solution commerciale, adapter un protocole de dilution, consigner la masse réellement pesée, reconnaître une solution altérée et programmer un titrateur. En exploration : préparez une dilution pas à pas et laissez vieillir une étagère de flacons.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration : atelier de dilution ----------
  const [onglet, setOnglet] = useState('dil');
  const [c0, setC0] = useState(0.5), [cible, setCible] = useState(100), [erMax, setErMax] = useState(0.006);
  const [p1, setP1] = useState(10), [f1, setF1] = useState(100), [deux, setDeux] = useState(false), [p2, setP2] = useState(10), [f2, setF2] = useState(100);
  const [anim, setAnim] = useState({ run: 0, temps: 0, enCours: false });
  const [touche, setTouche] = useState(false);
  useEffect(() => {
    if (!anim.enCours) return undefined;
    const id = setTimeout(() => setAnim(a => {
      if (a.temps < 5) return { ...a, temps: a.temps + 1 };
      if (a.run === 1 && deux) return { run: 2, temps: 1, enCours: true };
      return { ...a, enCours: false };
    }), anim.temps === 0 ? 300 : 1500);
    return () => clearTimeout(id);
  }, [anim, deux]);
  const preparer = () => { setTouche(true); if (reduitMvt()) { setAnim({ run: deux ? 2 : 1, temps: 5, enCours: false }); return; } setAnim({ run: 1, temps: 0, enCours: true }); };
  const etapes = deux ? [[p1, f1], [p2, f2]] : [[p1, f1]];
  const res = M.dilution(etapes), fini = !anim.enCours && anim.temps === 5 && anim.run === (deux ? 2 : 1);
  const okF = Math.abs(res.F - cible) < 1e-9, okE = res.er <= erMax + 1e-12;
  const ratioRun = anim.run === 2 ? M.dilution(etapes).F : M.dilution([[p1, f1]]).F;
  const regle = fn => v => { fn(v); setAnim({ run: 0, temps: 0, enCours: false }); setTouche(true); };

  // ---------- exploration : étagère ----------
  const [mois, setMois] = useState(0), [bon, setBon] = useState(false), [vieillit, setVieillit] = useState(false);
  useEffect(() => {
    if (!vieillit) return undefined;
    const id = setInterval(() => setMois(m => { if (m >= 12) { setVieillit(false); return 12; } return Math.min(12, m + 0.25); }), 120);
    return () => clearInterval(id);
  }, [vieillit]);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('dil'), [defi, setDefi] = useState(null);
  const nouveauDefi = ty => { const r = M.hasard(); setDefi(ty === 'dil' ? { genre: 'dil', d: M.tirageDil(r), p1: '', f1: '', deux: false, p2: '', f2: '', verifie: false } : { genre: 'alt', d: M.tirageAlt(r), choix: '', verifie: false }); };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majD = o => setDefi(x => ({ ...x, ...o, verifie: false }));
  const verifier = () => {
    if (defi.genre === 'dil') {
      const e = [[Number(defi.p1), Number(defi.f1)], ...(defi.deux ? [[Number(defi.p2), Number(defi.f2)]] : [])];
      if (e.some(([a, b]) => !a || !b)) { setDefi(x => ({ ...x, verifie: true, ok: false, msg: 'Choisissez une pipette et une fiole pour chaque dilution.' })); return; }
      const r = M.dilution(e);
      const okf = Math.abs(r.F - defi.d.F) < 1e-9, oke = r.er <= defi.d.er + 1e-12, ok = okf && oke;
      const msg = ok ? `✓ Facteur ${defi.d.F}, écart maximal ${pct(r.er)} : conforme.` : !Number.isFinite(r.F) ? 'La pipette doit être plus petite que la fiole.' : !okf ? `Votre facteur de dilution vaut ${nb(r.F, r.F < 10 ? 1 : 0)}, pas ${defi.d.F}. Facteur = volume de la fiole divisé par celui de la pipette (multipliés si deux dilutions).` : `Le facteur est juste, mais l’écart maximal (${pct(r.er)}) dépasse ${pct(defi.d.er)} : prenez une pipette plus grande ou faites deux dilutions.`;
      setDefi(x => ({ ...x, verifie: true, ok, msg })); noterD(ok); return;
    }
    if (!defi.choix) { setDefi(x => ({ ...x, verifie: true, ok: false, msg: 'Choisissez un flacon.' })); return; }
    const ok = defi.choix === defi.d.bad;
    setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? `✓ Oui : ${M.SOLUTIONS[defi.d.bad].nom} ${M.SOLUTIONS[defi.d.bad].cause}.` : 'Comparez chaque titre mesuré au titre affiché : un écart de quelques dixièmes de % est normal ; un écart de plusieurs % signale une altération.' })); noterA(ok);
  };
  const solsDefi = defi && defi.genre === 'dil' ? M.solutionsDil(defi.d.F, defi.d.er) : [];
  const meilleure = solsDefi.length ? [...solsDefi].sort((a, b) => a.length - b.length || M.dilution(a).er - M.dilution(b).er)[0] : null;
  const selV = (val, on, liste, lab) => <label style={{ ...lbl, fontWeight: 700 }}>{lab} <select value={val} onChange={ev => on(ev.target.value)} style={{ ...champ, minHeight: 38 }}><option value="">—</option>{liste.map(v => <option key={v} value={v}>{v} mL</option>)}</select></label>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['dil', 'Adapter une dilution'], ['alt', 'Solution altérée']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'dil' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : adapter un protocole de dilution</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Cahier des charges : diluer la solution mère <strong>{defi.d.F} fois</strong> ; écart maximal sur le facteur de dilution <strong>≤ {pct(defi.d.er)}</strong>. Verrerie jaugée de classe A disponible (tolérances ci-contre). Une ou deux dilutions successives.</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>{selV(defi.p1, v => majD({ p1: v }), SELP, 'Pipette')}{selV(defi.f1, v => majD({ f1: v }), SELF, 'Fiole')}</div>
      <label style={{ ...lbl, display: 'flex', gap: 6, alignItems: 'center', margin: '6px 0' }}><input type="checkbox" checked={defi.deux} onChange={ev => majD({ deux: ev.target.checked })} style={{ width: 20, height: 20 }}/>Deuxième dilution</label>
      {defi.deux && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>{selV(defi.p2, v => majD({ p2: v }), SELP, 'Pipette')}{selV(defi.f2, v => majD({ f2: v }), SELF, 'Fiole')}</div>}
      <IndiceDefi cache={defi.verifie && defi.ok}>Facteur d’une étape = volume de la fiole divisé par volume de la pipette ; deux étapes : on multiplie les facteurs. Écart maximal : somme des tolérances relatives (tolérance divisée par volume) de toute la verrerie utilisée.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : repérer la solution altérée</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Trois solutions préparées il y a plusieurs mois ont été retitrées. Le schéma donne le titre mesuré en % du titre écrit sur l’étiquette. Laquelle s’est altérée ?</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Solution altérée
        <select value={defi.choix} onChange={ev => majD({ choix: ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{defi.d.ids.map(k => <option key={k} value={k}>{M.SOLUTIONS[k].nom}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Un écart significatif est nettement plus grand que l’incertitude d’un titrage (quelques dixièmes de %).</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok} key={defi.msg}>
      {defi.genre === 'dil' ? (meilleure && <>Une solution : {meilleure.map(([a, b], i) => <span key={i}>{i ? ' puis ' : ''}pipette {a}{NB}mL dans fiole {b}{NB}mL</span>)} : facteur {defi.d.F}, écart maximal {pct(M.dilution(meilleure).er)} ≤ {pct(defi.d.er)}. ({solsDefi.length} combinaisons conviennent.)</>)
        : <>Solution altérée : <strong>{M.SOLUTIONS[defi.d.bad].nom}</strong> ({nb(100 * defi.d.mesures[defi.d.bad], 0)}{NB}% du titre affiché) : elle {M.SOLUTIONS[defi.d.bad].cause}.</>}
    </VoirCorrection>
  </div>);
  const tableTol = (<div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt }}>
    <thead><tr><th style={{ textAlign: 'left', padding: '3px 8px' }}>pipettes jaugées</th><th style={{ textAlign: 'left', padding: '3px 8px' }}>fioles jaugées</th></tr></thead>
    <tbody>{M.FIOLES.map((fi, i) => <tr key={fi[0]}><td style={{ padding: '2px 8px', whiteSpace: 'nowrap' }}>{M.PIPETTES[i] ? tolTxt(...M.PIPETTES[i]) : ''}</td><td style={{ padding: '2px 8px', whiteSpace: 'nowrap' }}>{tolTxt(...fi)}</td></tr>)}
      <tr><td style={{ padding: '2px 8px', whiteSpace: 'nowrap' }}>{tolTxt(...M.PIPETTES[6])}</td><td/></tr></tbody></table>
    <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Tolérances usuelles de la classe A (ISO 648 et ISO 1042).</div></div>);
  const sceneDefi = () => defi && (defi.genre === 'dil' ? <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Verrerie disponible</div>{tableTol}</div>
    : <Etagere ids={defi.d.ids} mesures={defi.d.mesures} etroit={etroit} titre="Titres mesurés"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Tolérances</strong> : valeurs usuelles de la verrerie jaugée de classe A (ISO 648, ISO 1042), à 20{NB}°C. L’écart maximal d’une dilution est pris comme la somme des tolérances relatives (pire cas) ; un calcul d’incertitude-type les composerait autrement et donnerait une valeur plus petite.</li>
      <li><strong>Acide chlorhydrique du commerce</strong> : 37{NB}% en masse et d = 1,19 (valeurs courantes des étiquettes) ; M(HCl) = 36,46{NB}g/mol ; M(KHP) = 204,22{NB}g/mol.</li>
      <li><strong>Conservation</strong> : vitesses d’altération illustratives (décroissance exponentielle du titre), qui dépendent beaucoup des conditions (lumière, température, ouverture du flacon, qualité de l’eau) ; elles ne remplacent pas les durées de conservation d’une procédure ou d’une fiche fournisseur.</li>
      <li><strong>Notices</strong> : étapes de mise en route d’une balance et paramètres d’un titrateur décrits de façon générale ; chaque appareil a sa notice.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Diluez 100 fois avec une seule étape, puis avec deux : laquelle est la plus précise ?</li>
        <li>Quelle pipette rend une dilution par 1{NB}000 imprécise ?</li>
        <li>Laissez vieillir l’étagère 12 mois, puis recommencez « dans de bonnes conditions » : quelles solutions en profitent ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>In : contient ; Ex : délivre. Solution étalon : étalon primaire, balance au 0,1 mg, fiole classe A.</li>
        <li>Une grande pipette est plus précise en relatif ; deux dilutions valent parfois mieux qu’une.</li>
        <li>Soude, permanganate, eau de Javel, eau oxygénée : à dater, bien stocker, retitrer.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'inex') return <VerrerieInEx etroit={etroit} titre="Fiole jaugée et pipette jaugée"/>;
    if (idE === 'materiel' || idE === 'cahier') return <AtelierDilution temps={0} etroit={etroit} titre="Paillasse"/>;
    if (idE === 'etalon') return <SvgEtalonCarte/>;
    if (idE === 'eau') return <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Trois eaux du laboratoire</div><ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, color: KIT.txt }}><li>Eau du robinet : ions calcium, magnésium, chlorure, hydrogénocarbonate…</li><li>Eau distillée : obtenue par distillation.</li><li>Eau permutée : ions retenus par des résines échangeuses d’ions.</li></ul></div>;
    if (idE === 'balance') return <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Extrait de notice : balance analytique (portée 220 g, lecture 0,1 mg)</div><ol style={{ margin: 0, paddingLeft: 22, lineHeight: 1.7, color: KIT.txt }}><li>Mettre à niveau : bulle au centre du niveau.</li><li>Laisser chauffer 30 min après mise sous tension.</li><li>Ajuster : calibrage interne ou masse étalon.</li><li>Fermer les portes, tarer, peser.</li></ol></div>;
    if (idE === 'titre') return <SvgTitreCarte/>;
    if (idE === 'dilution') return <AtelierDilution temps={3} Vp={5} Vf={500} ratio={0.2} ratioMere={1} libMere="HCl à 12 mol/L" etroit={etroit} titre="Diluer l’acide concentré"/>;
    if (idE === 'adapter') return <AtelierDilution temps={1} Vp={1} Vf={1000} etroit={etroit} titre="Protocole actuel : 1 mL dans 1 000 mL"/>;
    if (idE === 'alteration' || idE === 'conservation') return <Etagere mois={idE === 'alteration' ? 3 : 0} etroit={etroit} titre={idE === 'alteration' ? 'Après trois mois de stockage' : 'Solutions courantes du laboratoire'}/>;
    if (idE === 'titrateur') return <Titrateur etroit={etroit} titre="Titrateur automatique : paramètres programmés"/>;
    if (idE === 'reparation') return <Titrateur bulle etroit={etroit} titre="Une bulle dans le tube" ecran={['V : 0,412 mL', 'V : 0,207 mL ?', 'V : 0,598 mL']}/>;
    return <SvgNoticeCarte/>;
  };

  // ---------- exploration : rendu ----------
  const ongletDil = (<div className="psol-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <AtelierDilution temps={anim.temps} Vp={anim.run === 2 ? p2 : p1} Vf={anim.run === 2 ? f2 : f1} ratio={1 / ratioRun} ratioMere={anim.run === 2 ? 1 / M.dilution([[p1, f1]]).F : 1} libMere={anim.run === 2 ? 'solution intermédiaire' : `solution mère ${nb(c0, 2)} mol/L`} etroit={etroit}/>
      <ol style={{ margin: 0, paddingLeft: 26, fontSize: 14.5, color: KIT.txt, lineHeight: 1.6 }}>{M.TEMPS.map((t, i) => <li key={t} style={{ fontWeight: anim.temps === i + 1 ? 800 : 500, color: anim.temps === i + 1 ? '#c2410c' : anim.temps > i ? KIT.txt : KIT.txt2, border: anim.temps === i + 1 ? '2px solid #fdba74' : '2px solid transparent', borderRadius: 8, padding: '1px 6px' }}>{t}</li>)}</ol>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" onClick={preparer} disabled={anim.enCours} className={!touche ? 'psol-pulse-b' : undefined} style={styleBouton(true, BLEU)}>▶ Préparer la dilution</button>
        <button type="button" onClick={() => setAnim({ run: 0, temps: 0, enCours: false })} style={styleBouton(false)}><Pic n="refresh"/>Recommencer</button>
      </div>
      {anim.run === 2 && <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center' }}>Deuxième dilution : on prélève dans la solution intermédiaire.</div>}
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Choisissez le cahier des charges et la verrerie, puis lancez la préparation.</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ ...lbl, fontWeight: 700 }}>Solution mère <select value={c0} onChange={ev => regle(setC0)(Number(ev.target.value))} style={{ ...champ, minHeight: 38 }}>{[0.5, 0.1].map(v => <option key={v} value={v}>{nb(v, 2)} mol/L</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Diluer <select value={cible} onChange={ev => regle(setCible)(Number(ev.target.value))} style={{ ...champ, minHeight: 38 }}>{[10, 20, 50, 100, 250, 500, 1000].map(v => <option key={v} value={v}>{v} fois</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Écart max <select value={erMax} onChange={ev => regle(setErMax)(Number(ev.target.value))} style={{ ...champ, minHeight: 38 }}>{[0.004, 0.006, 0.01].map(v => <option key={v} value={v}>{nb(100 * v, 1)} %</option>)}</select></label>
        </div>
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Verrerie (classe A)</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>{selV(p1, v => regle(setP1)(Number(v) || 10), SELP, '1. Pipette')}{selV(f1, v => regle(setF1)(Number(v) || 100), SELF, 'Fiole')}</div>
        <label style={{ ...lbl, display: 'flex', gap: 6, alignItems: 'center', margin: '6px 0' }}><input type="checkbox" checked={deux} onChange={ev => regle(setDeux)(ev.target.checked)} style={{ width: 20, height: 20 }}/>Deuxième dilution</label>
        {deux && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>{selV(p2, v => regle(setP2)(Number(v) || 10), SELP, '2. Pipette')}{selV(f2, v => regle(setF2)(Number(v) || 100), SELF, 'Fiole')}</div>}
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Résultat {fini ? '' : '(après la préparation)'}</div>
        {!Number.isFinite(res.F) ? <div style={{ fontSize: 14, color: '#b91c1c' }}>La pipette doit être plus petite que la fiole.</div>
          : fini ? <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
            <div>Facteur de dilution : <strong>{nb(res.F, res.F < 10 ? 1 : 0)}</strong> {okF ? '✓' : `✗ (demandé : ${cible})`}</div>
            <div>Concentration obtenue : {nb(c0 / res.F, 5)}{NB}mol/L</div>
            <div>Écart maximal : <strong>{pct(res.er)}</strong> {okE ? '✓' : `✗ (> ${pct(erMax)})`}</div>
            <div style={{ fontWeight: 700, color: okF && okE ? '#15803d' : '#b91c1c', marginTop: 4 }}>{okF && okE ? 'Conforme au cahier des charges.' : 'Non conforme : changez la verrerie ou ajoutez une deuxième dilution.'}</div>
          </div> : <div style={{ fontSize: 14, color: KIT.txt2 }}>Lancez « Préparer la dilution ».</div>}
      </div>
      <div style={styleBoite}><Section titre="Tolérances de la verrerie" ouvert={ouv.tol} onBascule={() => setOuv(x => ({ ...x, tol: !x.tol }))}>{tableTol}</Section></div>
    </div>
  </div>);
  const ongletCons = (<div className="psol-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <Etagere mois={mois} bon={bon} etroit={etroit}/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        {vieillit ? <button type="button" onClick={() => setVieillit(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={() => { if (reduitMvt()) { setMois(12); return; } if (mois >= 12) setMois(0); setVieillit(true); }} style={styleBouton(true, BLEU)}>▶ Faire passer les mois</button>}
        <button type="button" onClick={() => { setVieillit(false); setMois(0); }} style={styleBouton(false)}><Pic n="refresh"/>Solutions neuves</button>
      </div>
      <label style={{ ...lbl, display: 'block' }}>Durée de stockage : {nb(mois, 0)} mois<input type="range" min="0" max="12" step="0.25" value={mois} onChange={ev => { setVieillit(false); setMois(Number(ev.target.value)); }} style={{ width: '100%' }} aria-label="Durée de stockage en mois"/></label>
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Conditions de stockage</div>
        {[[false, 'flacons ouverts souvent, à la lumière, à 25 °C'], [true, 'flacons bouchés, bruns, au frais']].map(([v, l]) => <button key={l} type="button" aria-pressed={bon === v} onClick={() => setBon(v)} style={{ ...stylePetitBouton(bon === v, BLEU), display: 'block', marginBottom: 6, textAlign: 'left' }}>{l}</button>)}
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Pourquoi ?</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{M.ORDRE_SOL.map(k => <li key={k}><strong>{M.SOLUTIONS[k].nom}</strong> : {M.SOLUTIONS[k].cause}.</li>)}</ul>
      </div>
    </div>
  </div>);
  const exploration = (
    <div className="psol-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['dil', 'Atelier de dilution'], ['cons', 'Étagère : conservation']].map(([k, l]) => <button key={k} type="button" aria-pressed={onglet === k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, BLEU)}>{l}</button>)}</div>
      {onglet === 'dil' ? ongletDil : ongletCons}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .psol-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .psol-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .psol-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .psol-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .psol-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes psolRet { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(-150deg); } 60% { transform: rotate(-150deg); } }
        @keyframes psolB { 0% { transform: translateY(0); opacity: .9; } 100% { transform: translateY(-60px); opacity: 0; } } .psol-bulle { animation: psolB 2.2s ease-in infinite; transform-box: fill-box; }
        @keyframes psolP { 0%, 100% { box-shadow: 0 0 0 0 rgba(234,88,12,.6); } 50% { box-shadow: 0 0 0 8px rgba(234,88,12,0); } } .psol-pulse-b { animation: psolP 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .psol-bulle, .psol-pulse-b { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Préparer une solution au laboratoire : verrerie, produits, protocole, conservation</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Choisir la verrerie, le produit et l’eau, adapter un protocole de dilution, consigner, conserver ; utiliser les appareils d’après leur notice.</div>
      {!enExplore && <div className={`psol-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'dil' ? suiviD : suiviA}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1000, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
