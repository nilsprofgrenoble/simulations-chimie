import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./solcolModele";
import { Etapes } from "./EmecScenes";
import { SoxhletScene, GrapheExtraction, ColonneScene, CcmFractions, SvgSoxhletCarte, SvgSolvantCarte, SvgBilanCarte, SvgColonneCarte, SvgMethodeCarte } from "./SolcolScenes";

// ====================================================
// SIM 455 — « Extraction solide-liquide et chromatographie sur colonne » (BTS Métiers de la chimie, Synthèse, chapitre « Protocoles »).
//  Référentiel, « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? » (texte exact) :
//  notions « Extraction solide-liquide » ; « Valorisation des agroressources » ; « Chromatographie sur colonne » ;
//  capacités « Proposer, à l’aide de données physicochimiques, un protocole d’extraction d’une espèce chimique issue de la nature ou présente dans un mélange obtenu au laboratoire. » ;
//  « Mettre en œuvre une extraction au laboratoire en respectant les règles de sécurité. » ; « Réaliser le bilan de matière d’un procédé d’extraction. » ;
//  « Choisir la nature et la quantité d’un solvant d’extraction en minimisant les impacts environnementaux. » ;
//  « En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole : […] de séparation par chromatographie sur colonne. » ;
//  « Choisir la méthode de purification la plus adaptée pour une espèce chimique donnée. »
//  Extraction liquide-liquide : sim 440 ; recristallisation : sim 447 ; entraînement à la vapeur, pression réduite : sim 445 (on y renvoie).
//  Notations : m (masse, g), w (teneur en huile, fraction massique ou %), f (part de l’huile restante extraite à chaque cycle), n (nombre de cycles) ;
//  Rf (rapport frontal en CCM), V (volume d’éluant écoulé, mL).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 455, CLE = 'solcol-guide-v1';
declarerDefis(SIM_ID, [['bilan', 'Teneur en huile'], ['eluant', 'Choisir l’éluant']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const GRAD = [{ V: 0, x: 0 }, { V: 40, x: 0.3 }];
const PARC = { vide: 112.35, plein: 120.75, m: 20.0 };
const tab = { borderCollapse: 'collapse', fontSize: 14, margin: '6px 0' }, td = { padding: '3px 8px', borderTop: '1px solid #e2e8f0' };
const SOLV_PARC = ['eau', 'ethanol', 'dcm', 'heptane'];

export function SimulationSolcolBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviB, noterB] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'agro', titre: 'Valoriser une agroressource : l’huile des graines',
      texte: <>Les graines de tournesol contiennent environ 44{NB}% d’huile (des triglycérides), insoluble dans l’eau. Pour l’en tirer au laboratoire, on réalise une <strong>extraction solide-liquide</strong> : on met les graines au contact d’un solvant. Ici, c’est l’espèce à extraire qui est dans un solide, pas dans une solution comme pour l’extraction liquide-liquide (simulation « Extraction liquide-liquide »).</>,
      tache: { type: 'qcm', q: 'Quel est le rôle du solvant ?', ordreFixe: true, bonne: 2,
        options: ['Dissoudre entièrement les graines, coques et fibres comprises', 'Réagir avec l’huile pour la transformer en savon', 'Dissoudre l’huile ; le reste du solide n’y est pas soluble', 'Faire précipiter l’huile hors des graines'],
        expl: 'Le solvant pénètre dans le solide, dissout l’espèce à extraire (l’huile) et la transporte hors du solide ; les fibres, les protéines et l’amidon restent dans le solide. On sépare ensuite le solvant de l’huile en l’évaporant.',
        indice: 'Que doit-on récupérer à la fin : l’huile seule, ou toute la graine ?' } },
    { id: 'solvant', titre: 'Choisir le solvant d’extraction',
      texte: <>Données (l’huile est apolaire) :
        <table style={tab}><thead><tr style={{ textAlign: 'left', color: KIT.txt2 }}><th style={{ padding: '3px 8px' }}>solvant</th><th style={{ padding: '3px 8px' }}>huile</th><th style={{ padding: '3px 8px' }}>T<sub>éb</sub></th><th style={{ padding: '3px 8px' }}>dangers</th></tr></thead>
          <tbody>{SOLV_PARC.map(k => { const S = M.SOLVANTS[k]; return <tr key={k}><td style={td}>{S.nom}</td><td style={td}>{S.s >= 1 ? 'très soluble' : S.s > 0 ? 'peu soluble' : 'insoluble'}</td><td style={{ ...td, whiteSpace: 'nowrap' }}>{S.Teb}{NB}°C</td><td style={td}>{S.dangers}</td></tr>; })}</tbody></table></>,
      tache: { type: 'qcm', q: 'Quel solvant choisir ?', ordreFixe: true, bonne: 3,
        options: ['L’eau, sans danger', 'L’éthanol, peu dangereux et d’origine végétale', 'Le dichlorométhane, qui s’évapore le plus facilement', 'L’heptane'],
        expl: 'L’heptane dissout très bien l’huile et s’évapore assez facilement (98 °C) ; il est inflammable et nocif, ce qui impose chauffe-ballon et hotte. Le dichlorométhane dissout aussi l’huile, mais il est suspecté d’être cancérogène : on l’évite. L’eau ne dissout pas l’huile, et l’éthanol froid en dissout peu. L’industrie utilise des alcanes de ce type et recycle le solvant ; on cherche aussi des solvants moins dangereux (CO₂ supercritique, solvants « verts »).',
        indice: 'Il faut à la fois dissoudre l’huile et limiter les dangers les plus graves.' } },
    { id: 'broyer', titre: 'Préparer le solide',
      retenirTitre: 'Choisir un solvant d’extraction', retenir: <><SvgSolvantCarte/><ul style={ULS}><li>L’espèce y est très soluble ; T<sub>éb</sub> assez basse pour l’évaporer.</li><li>Le moins dangereux possible, en quantité minimale.</li></ul></>,
      texte: <>On pèse 20,0{NB}g de graines décortiquées qu’on place dans une <strong>cartouche</strong> de cellulose (un « filtre » épais qui retient le solide). Avant, on peut les écraser au mortier ou au moulin.</>,
      tache: { type: 'qcm', q: 'Pourquoi broyer les graines ?', ordreFixe: true, bonne: 0,
        options: ['Le solvant atteint plus vite l’huile : plus de surface de contact', 'Pour que les graines se dissolvent entièrement dans le solvant chaud', 'Pour rendre l’huile plus volatile', 'Pour que la cartouche se remplisse moins vite'],
        expl: 'L’huile est enfermée dans les cellules de la graine. Broyer augmente la surface de contact avec le solvant et raccourcit le chemin que l’huile doit parcourir pour en sortir : l’extraction est plus rapide et plus complète.',
        indice: 'Pensez à un morceau de sucre entier et à du sucre en poudre dans l’eau.' } },
    { id: 'soxhlet', titre: 'L’extracteur de Soxhlet',
      texte: <>Le ballon contient l’heptane, chauffé par un chauffe-ballon. Ses vapeurs montent par le tube latéral, se condensent dans le réfrigérant et le solvant liquide retombe dans la chambre où se trouve la cartouche. Quand la chambre est pleine, le <strong>siphon</strong> la vide d’un coup dans le ballon : c’est un <strong>cycle</strong>. Le solvant qui coule dans le ballon est jaune, chargé d’huile ; pourtant, le solvant qui retombe sur les graines au cycle suivant est incolore.</>,
      tache: { type: 'qcm', q: 'Pourquoi le solvant qui retombe sur les graines est-il pur ?', ordreFixe: true, bonne: 1,
        options: ['L’huile est filtrée par la cartouche avant de remonter', 'Seul le solvant s’évapore : l’huile, non volatile, reste dans le ballon', 'Le réfrigérant retient toute l’huile au passage en la refroidissant fortement', 'L’huile se dépose au fond de la chambre'],
        expl: 'L’huile bout bien au-dessus de 300 °C : quand on chauffe vers 98 °C, seul l’heptane s’évapore. À chaque cycle, du solvant pur redissout l’huile restante, et toute l’huile extraite s’accumule dans le ballon. Une petite quantité de solvant suffit donc pour une extraction très complète.',
        indice: 'Que se passe-t-il pour l’huile quand on chauffe le ballon vers 98 °C ?' } },
    { id: 'cycles', titre: 'Combien de cycles ?',
      retenirTitre: 'L’extracteur de Soxhlet', retenir: <><SvgSoxhletCarte/><ul style={ULS}><li>Solvant pur à chaque cycle : extraction presque complète.</li><li>L’espèce extraite, peu volatile, reste dans le ballon.</li></ul></>,
      texte: <>Avec des graines broyées, chaque cycle extrait environ 60{NB}% de l’huile qui reste dans les graines (f{NB}={NB}0,60, valeur du modèle). Il en reste donc 40{NB}% après un cycle, 40{NB}% de 40{NB}% après deux cycles, etc.</>,
      tache: { type: 'num', q: 'Quel pourcentage de l’huile reste dans les graines après 3 cycles ? (en %)', unite: '%', vrai: 100 * M.restantApres(3, 0.6), tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 'huile restante (3 cycles)',
        calcul: ['Après un cycle, il reste 1 − 0,60 = 0,40 de l’huile.', 'Après 3 cycles : 0,40 × 0,40 × 0,40 = 0,064, soit 6,4 %.'],
        pieges: [[40, 'C’est ce qui reste après un seul cycle : il reste ensuite 40 % de ce reste.'], [100 * 0.6 ** 3, '0,60³ est la part extraite au 3e cycle seul… Ce qui reste, c’est 0,40³.'], [100 * (1 - 0.4 ** 3), 'C’est la part extraite : la question demande ce qui reste.']],
        expl: 'Il reste 0,40³ = 0,064, soit 6,4 % ; on a extrait 93,6 % de l’huile. Les derniers cycles extraient de moins en moins : on arrête quand le solvant de la chambre reste incolore.', indice: 'Multipliez la part restante (0,40) par elle-même autant de fois qu’il y a de cycles.' } },
    { id: 'maceration', titre: 'Soxhlet ou macération ?',
      texte: <>Autre méthode : la <strong>macération</strong>, où l’on laisse les graines broyées dans 250{NB}mL d’heptane en agitant, puis on filtre. Même après plusieurs heures, on n’extrait qu’environ 70{NB}% de l’huile (valeur du modèle). Le Soxhlet n’utilise qu’environ 150{NB}mL d’heptane et dépasse 99{NB}% après quelques heures.</>,
      tache: { type: 'qcm', q: 'Pourquoi la macération plafonne-t-elle ?', ordreFixe: true, bonne: 2,
        options: ['Parce que l’heptane froid ne dissout pas du tout l’huile des graines', 'Parce qu’on agite trop fort le mélange de graines et de solvant', 'Le même solvant, déjà chargé d’huile, reste au contact des graines', 'Parce que la cartouche retient l’huile'],
        expl: 'En macération, un équilibre s’établit entre l’huile restée dans les graines et l’huile du solvant : le solvant chargé extrait de moins en moins. Il faudrait recommencer avec du solvant neuf, donc plus de solvant. Le Soxhlet renouvelle le solvant pur à chaque cycle avec le même petit volume : moins de solvant pour une extraction plus complète.',
        indice: 'Au bout d’un moment, le solvant contient déjà beaucoup d’huile : peut-il encore en prendre autant ?' } },
    { id: 'securite', titre: 'Mettre en œuvre en sécurité',
      texte: <>L’heptane est inflammable (point d’éclair vers −4{NB}°C) et ses vapeurs sont nocives. Le montage est chauffé pendant plusieurs heures.</>,
      tache: { type: 'qcm', q: 'Quelle consigne est indispensable ?', ordreFixe: true, bonne: 0,
        options: ['Chauffer au chauffe-ballon, sous la hotte, eau du réfrigérant ouverte', 'Boucher le haut du réfrigérant pour ne pas perdre de vapeurs', 'Chauffer à la flamme pour aller plus vite', 'Remplir le ballon à ras bord pour pouvoir faire beaucoup plus de cycles'],
        expl: 'Pas de flamme près d’un solvant inflammable : chauffe-ballon, sous la hotte. L’eau doit circuler dans le réfrigérant avant de chauffer, sinon les vapeurs s’échappent. Le montage ne doit jamais être fermé (surpression). On remplit le ballon au plus aux deux tiers, avec de la pierre ponce, et on ne chauffe jamais le ballon à sec.',
        indice: 'Un solvant inflammable, chauffé longtemps : quelles sources de danger faut-il supprimer ?' } },
    { id: 'bilan', titre: 'Le bilan de matière',
      texte: <>Après 6 cycles, on évapore l’heptane du ballon à l’évaporateur rotatif (le solvant est récupéré et réutilisé). Pesées : ballon vide (avec la pierre ponce) {nb(PARC.vide, 2)}{NB}g ; ballon avec l’huile {nb(PARC.plein, 2)}{NB}g. On avait placé {nb(PARC.m, 1)}{NB}g de graines dans la cartouche. La <strong>teneur en huile</strong> des graines est :
        <Formule><mi>w</mi><mo>=</mo><mfrac><msub><mi>m</mi><mtext>huile</mtext></msub><msub><mi>m</mi><mtext>graines</mtext></msub></mfrac></Formule></>,
      tache: { type: 'num', q: 'Quelle teneur en huile trouve-t-on ? (en %)', unite: '%', vrai: 100 * (PARC.plein - PARC.vide) / PARC.m, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'teneur en huile',
        calcul: ['m huile = 120,75 g − 112,35 g = 8,40 g.', 'w = frac(8,40 g|20,0 g) = 0,420, soit 42 %.'],
        pieges: [[100 * PARC.plein / PARC.m, 'Il faut d’abord soustraire la masse du ballon vide.'], [100 * PARC.m / (PARC.plein - PARC.vide), 'w = m huile divisée par m graines, pas l’inverse.'], [(PARC.plein - PARC.vide) / PARC.m, 'Le résultat est demandé en % : multipliez par 100.']],
        expl: 'm huile = 8,40 g et w = 42 %. C’est un peu moins que la teneur réelle (environ 44 %) : l’extraction n’est pas totale et un peu d’huile reste sur la verrerie. Il faut aussi bien évaporer tout le solvant, sinon on surestime la masse d’huile.', indice: 'Masse d’huile = ballon avec l’huile − ballon vide ; puis divisez par la masse de graines.' } },
    { id: 'colonne', titre: 'La chromatographie sur colonne',
      retenirTitre: 'Bilan de l’extraction', retenir: <><SvgBilanCarte/><Formule><mi>w</mi><mo>=</mo><mfrac><msub><mi>m</mi><mtext>huile</mtext></msub><msub><mi>m</mi><mtext>graines</mtext></msub></mfrac></Formule><ul style={ULS}><li>Peser le ballon vide, puis avec l’espèce, solvant bien évaporé.</li></ul></>,
      texte: <>Autre purification : un mélange de 200{NB}mg de <strong>ferrocène</strong> (orange, peu polaire) et d’<strong>acétylferrocène</strong> (rouge, plus polaire, il porte un groupe C=O) doit être séparé. On le dépose en haut d’une colonne de <strong>silice</strong>, très polaire (phase stationnaire), puis on fait couler l’heptane (l’éluant) et on recueille des fractions.</>,
      tache: { type: 'qcm', q: 'Avec l’heptane, quel composé sort en premier ?', ordreFixe: true, bonne: 1,
        options: ['L’acétylferrocène, le plus polaire', 'Le ferrocène, le moins polaire', 'Les deux en même temps', 'Aucun : l’heptane ne fait rien descendre'],
        expl: 'Le composé polaire est retenu plus fortement par la silice polaire : il descend lentement. Le ferrocène, peu polaire, est peu retenu et entraîné par l’heptane : il sort en premier. C’est le même classement qu’en CCM : le plus grand Rf sort le premier.',
        indice: 'Lequel des deux s’accroche le plus à une phase stationnaire polaire ?' } },
    { id: 'eluant', titre: 'Choisir l’éluant avec la CCM',
      texte: <>Rf mesurés en CCM sur silice :
        <table style={tab}><thead><tr style={{ textAlign: 'left', color: KIT.txt2 }}><th style={{ padding: '3px 8px' }}>éluant (heptane / acétate d’éthyle)</th><th style={{ padding: '3px 8px' }}>ferrocène</th><th style={{ padding: '3px 8px' }}>acétylferrocène</th></tr></thead>
          <tbody>{M.ELUANTS.map(e => <tr key={e.x}><td style={td}>{e.nom.replace('heptane / acétate d’éthyle ', '')}</td><td style={td}>{nb(M.rf('fc', e.x), 2)}</td><td style={td}>{nb(M.rf('afc', e.x), 2)}</td></tr>)}</tbody></table>
        Le ferrocène est sorti avec l’heptane pur. On change alors d’éluant pour faire sortir l’acétylferrocène ; on vise en général un Rf de 0,20 à 0,35 pour le composé à éluer : assez pour qu’il avance, pas trop pour qu’il reste bien séparé.</>,
      tache: { type: 'qcm', q: 'Quel éluant choisir pour l’acétylferrocène ?', ordreFixe: true, bonne: 2,
        options: ['L’heptane pur, en continuant', 'Le mélange 90 : 10', 'Le mélange 70 : 30', 'Le mélange 50 : 50'],
        expl: 'Avec 70 : 30, l’acétylferrocène a un Rf de 0,31 : il descend à une vitesse raisonnable. Avec l’heptane pur (Rf 0,04) ou 90 : 10 (Rf 0,13), il faudrait énormément d’éluant ; avec 50 : 50, il irait vite mais en bande plus étalée. Plus l’éluant contient d’acétate d’éthyle (plus polaire), plus les composés descendent vite.',
        indice: 'Cherchez le Rf de l’acétylferrocène compris entre 0,20 et 0,35.' } },
    { id: 'trop-fort', titre: 'Trop vite, mal séparé',
      texte: <>Un élève pressé élue tout de suite avec le mélange 50 : 50 et dépose deux fois plus de mélange. Les deux composés sortent en moins de 40{NB}mL, mais plusieurs tubes contiennent les deux.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui explique ce mélange ?', ordreFixe: true, bonne: 3,
        options: ['La silice était beaucoup trop polaire pour séparer ces deux composés', 'Les fractions étaient trop petites', 'L’éluant était trop peu polaire', 'Éluant trop fort et colonne surchargée : bandes larges et proches'],
        expl: 'Avec un éluant trop polaire, les deux Rf sont grands et se rapprochent : les bandes sortent l’une juste après l’autre. Une charge trop forte élargit chaque bande. On dépose peu de mélange (en général 1 g de mélange pour 30 à 100 g de silice) et on commence avec un éluant peu polaire.',
        indice: 'Regardez les Rf avec 50 : 50 : sont-ils éloignés ? Et que fait une bande deux fois plus chargée ?' } },
    { id: 'fractions', titre: 'Contrôler les fractions par CCM',
      texte: <>On a élué avec l’heptane, puis avec le mélange 70 : 30 à partir de 40{NB}mL, en recueillant des tubes de 5{NB}mL. Chaque fraction est déposée sur une plaque de CCM, éluée avec le mélange 70 : 30.</>,
      tache: { type: 'qcm', q: 'Quels tubes réunir pour obtenir l’acétylferrocène pur ?', ordreFixe: true, bonne: 1,
        options: ['Les tubes 4 à 7', 'Les tubes 15 à 20', 'Tous les tubes colorés, pour ne rien perdre', 'Les tubes 1 à 20'],
        expl: 'Les tubes 15 à 20 ne montrent qu’une tache, au Rf de l’acétylferrocène (0,31) : on les réunit et on évapore l’éluant. Les tubes 4 à 7 contiennent le ferrocène pur. On ne réunit jamais une fraction qui montre deux taches.',
        indice: 'Cherchez les tubes qui ne montrent que la tache rouge, la plus basse.' } },
    { id: 'methode', titre: 'Choisir la méthode de purification',
      retenirTitre: 'Chromatographie sur colonne', retenir: <><SvgColonneCarte/><ul style={ULS}><li>Éluant choisi par CCM ; commencer peu polaire, puis augmenter.</li><li>Fractions contrôlées par CCM ; on réunit les fractions pures.</li></ul></>,
      texte: <>On dispose de quatre méthodes : distillation, recristallisation (simulation « Recristallisation »), chromatographie sur colonne, extraction. On doit purifier 300{NB}mg d’un solide brut qui contient un sous-produit solide de solubilités très proches dans tous les solvants essayés, mais de polarité différente (Rf de 0,25 et 0,55 en CCM).</>,
      tache: { type: 'qcm', q: 'Quelle méthode choisir ?', ordreFixe: true, bonne: 0,
        options: ['La chromatographie sur colonne', 'La recristallisation dans l’éthanol chaud', 'La distillation sous pression réduite', 'L’extraction solide-liquide au Soxhlet'],
        expl: 'La recristallisation suppose des solubilités différentes ; la distillation, des liquides (ou des solides fondus) de températures d’ébullition éloignées. Ici, seule la polarité diffère, sur une petite quantité : la colonne convient. Elle consomme beaucoup de solvant : on la réserve aux cas où les autres méthodes échouent.',
        indice: 'Quelle propriété diffère entre les deux solides ? Quelle méthode l’exploite ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Choisir la méthode de purification', retenir: <><SvgMethodeCarte/><ul style={ULS}><li>On choisit d’après les données physicochimiques : état, T<sub>éb</sub>, solubilités, polarité.</li></ul></>,
      texte: <>Vous savez proposer et mettre en œuvre une extraction solide-liquide (choix du solvant, broyage, Soxhlet, sécurité, bilan de matière) et une chromatographie sur colonne (éluant choisi par CCM, fractions contrôlées), et choisir une méthode de purification. En exploration, faites tourner le Soxhlet avec différents solvants et des graines entières ou broyées, puis menez vous-même la séparation sur colonne en changeant d’éluant au bon moment.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration : Soxhlet ----------
  const [onglet, setOnglet] = useState('soxhlet');
  const [sx, setSx] = useState({ broye: true, solv: 'heptane', n: 0, phase: 0, enCours: false, evapore: false, touche: false });
  useEffect(() => {
    if (!sx.enCours) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false;
      setSx(o => { if (!o.enCours) { fin = true; return o; } let p = o.phase + dt / 2.6, n = o.n; if (p >= 1) { p = 0; n += 1; } if (n >= M.MAX_CYCLES) { fin = true; return { ...o, n, phase: 0, enCours: false }; } return { ...o, n, phase: p }; });
      if (!fin) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [sx.enCours]);
  const fC = M.fCycle(sx.broye, sx.solv);
  const concCh = sx.enCours ? 1.6 * fC * (1 - fC) ** sx.n : 0, concBal = 0.85 * M.extraitApres(sx.n, sx.broye, sx.solv);
  const mH = M.masseHuile(sx.n, sx.broye, sx.solv);
  const lancerSx = () => setSx(o => (reduitMvt() ? { ...o, n: Math.min(M.MAX_CYCLES, o.n + 1), touche: true, evapore: false } : { ...o, enCours: true, evapore: false, touche: true }));
  const regSx = o => setSx(v => ({ ...v, ...o, n: 0, phase: 0, enCours: false, evapore: false, touche: true }));
  const curSx = !sx.touche ? 0 : sx.enCours ? 2 : sx.evapore ? 4 : sx.n > 0 ? 3 : 1;

  // ---------- exploration : colonne ----------
  const [co, setCo] = useState({ V: 0, plan: [{ V: 0, x: 0 }], charge: 'normale', run: false, touche: false });
  useEffect(() => {
    if (!co.run) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false;
      setCo(o => { if (!o.run) { fin = true; return o; } const V = Math.min(M.V_MAX, o.V + dt * 6); if (V >= M.V_MAX) { fin = true; return { ...o, V, run: false }; } return { ...o, V }; });
      if (!fin) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [co.run]);
  const xCour = M.xA(co.plan, co.V);
  const changerEluant = x => setCo(o => ({ ...o, touche: true, plan: [...o.plan.filter(p => p.V < o.V - 1e-9), { V: o.V, x }] }));
  const recommencer = (plan = [{ V: 0, x: 0 }], charge = co.charge) => setCo({ V: 0, plan, charge, run: false, touche: true });
  const bonneSep = () => { setCo({ V: reduitMvt() ? M.V_MAX : 0, plan: GRAD, charge: 'normale', run: !reduitMvt(), touche: true }); };
  const nRemplis = Math.ceil(co.V / M.V_TUBE - 1e-9);
  const fini = co.V >= M.V_MAX - 1e-9;
  const bil = M.bilanTubes(co.plan, co.charge);
  const tubesPurs = c => bil.purs(c).filter(k => k < nRemplis);
  const plage = ks => (ks.length ? (ks.length === 1 ? `tube ${ks[0] + 1}` : `tubes ${ks[0] + 1} à ${ks[ks.length - 1] + 1}`) : 'aucun');
  const enColonne = c => M.position(c, co.plan, co.V) < 1;
  const curCo = !co.touche ? 1 : co.V === 0 ? 1 : co.run ? (co.plan.length > 1 && co.V >= co.plan[co.plan.length - 1].V ? 3 : 2) : fini ? 4 : 2;

  const selectBloc = (titre, value, onChange, opts, aide, desac) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={value} disabled={desac} onChange={ev => onChange(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontWeight: 400, fontSize: 13.5, color: KIT.txt2, marginTop: 3 }}>{aide}</span>}</label>;
  const puce = (t, v, c = KIT.txt) => <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '4px 8px', fontSize: 13.5, color: KIT.txt2 }}>{t}<br/><strong style={{ fontSize: 15.5, color: c }}>{v}</strong></div>;

  const exploration = (
    <div className="solcol-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['soxhlet', 'Extraction solide-liquide (Soxhlet)'], ['colonne', 'Chromatographie sur colonne']].map(([t, l]) => <button key={t} type="button" aria-pressed={onglet === t} onClick={() => setOnglet(t)} style={stylePetitBouton(onglet === t, BLEU)}>{l}</button>)}
      </div>
      {onglet === 'soxhlet' ? <div className="solcol-duo">
        <div>
          <SoxhletScene phase={sx.phase} enCours={sx.enCours} conc={concCh} ballon={concBal} broye={sx.broye} n={sx.n} etroit={etroit}/>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', margin: '6px 0', flexWrap: 'wrap' }}>
            {!sx.enCours ? <button type="button" onClick={lancerSx} disabled={sx.n >= M.MAX_CYCLES} style={styleBouton(true, BLEU)}>▶ Chauffer : lancer les cycles</button>
              : <button type="button" onClick={() => setSx(o => ({ ...o, enCours: false, phase: 0 }))} style={styleBouton(true, '#b45309')}>■ Arrêter le chauffage</button>}
            {!sx.enCours && sx.n > 0 && !sx.evapore && <button type="button" onClick={() => setSx(o => ({ ...o, evapore: true }))} style={stylePetitBouton(false, BLEU)}>Évaporer le solvant et peser</button>}
            <button type="button" onClick={() => regSx({})} style={stylePetitBouton(false)}>↻ Recommencer</button>
          </div>
          <GrapheExtraction points={Array.from({ length: sx.n + 1 }, (_, k) => [k, M.extraitApres(k, sx.broye, sx.solv)])} mac={M.fMaceration(sx.broye, sx.solv)} etroit={etroit}/>
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <Etapes liste={['Broyer les graines, en peser 20,0 g dans la cartouche', 'Verser le solvant et de la pierre ponce dans le ballon ; ouvrir l’eau du réfrigérant', 'Chauffer au chauffe-ballon : le solvant fait des cycles', 'Arrêter, évaporer le solvant (évaporateur rotatif)', 'Peser l’huile et calculer la teneur']} cur={curSx}/>
          <div style={styleBoite}>
            {selectBloc('Solvant', sx.solv, v => regSx({ solv: v }), M.ORDRE_SOLV.map(k => [k, M.SOLVANTS[k].nom]), `T éb ${M.SOLVANTS[sx.solv].Teb} °C ; dangers : ${M.SOLVANTS[sx.solv].dangers}.`, sx.enCours)}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{[[true, 'Graines broyées'], [false, 'Graines entières']].map(([v, l]) => <button key={l} type="button" disabled={sx.enCours} aria-pressed={sx.broye === v} onClick={() => regSx({ broye: v })} style={stylePetitBouton(sx.broye === v, BLEU)}>{l}</button>)}</div>
          </div>
          <div role="status" style={{ ...styleBoite, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
            {puce('Cycles', `${sx.n}`)}{puce('Huile extraite', `${nb(100 * M.extraitApres(sx.n, sx.broye, sx.solv), 0)} %`, BLEU)}
            {puce('Masse d’huile', sx.evapore ? `${nb(mH, 2)} g` : '—', '#a16207')}{puce('Teneur trouvée', sx.evapore ? `${nb(100 * mH / M.M_GRAINES, 0)} %` : '—', '#c2410c')}
          </div>
          {sx.solv === 'eau' && <div style={{ ...styleBoite, fontSize: 14, color: '#b91c1c', fontWeight: 700 }}>L’huile est insoluble dans l’eau : rien n’est extrait.</div>}
          {sx.solv === 'dcm' && <div style={{ ...styleBoite, fontSize: 14, color: '#b91c1c', fontWeight: 700 }}>Extraction efficace, mais solvant suspecté d’être cancérogène : à éviter.</div>}
        </div>
      </div> : <div className="solcol-duo">
        <div>
          <ColonneScene V={co.V} plan={co.plan} charge={co.charge} etroit={etroit}/>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', margin: '6px 0', flexWrap: 'wrap' }}>
            {!co.run ? <button type="button" disabled={fini} onClick={() => setCo(o => (reduitMvt() ? { ...o, V: Math.min(M.V_MAX, o.V + 20), touche: true } : { ...o, run: true, touche: true }))} style={styleBouton(true, BLEU)}>▶ Éluer</button>
              : <button type="button" onClick={() => setCo(o => ({ ...o, run: false }))} style={styleBouton(true, '#b45309')}>❚❚ Pause</button>}
            <button type="button" onClick={bonneSep} style={stylePetitBouton(false, BLEU)}>Voir une bonne séparation</button>
            <button type="button" onClick={() => recommencer()} style={stylePetitBouton(false)}>↻ Recommencer</button>
          </div>
          {co.V > 0 && <CcmFractions plan={co.plan} charge={co.charge} nTubes={Math.max(1, nRemplis)} etroit={etroit}/>}
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <Etapes liste={['Préparer la colonne : coton, sable, silice dans l’éluant, sable', 'Déposer le mélange en haut de la silice', 'Éluer et recueillir des fractions de 5 mL', 'Changer d’éluant quand le premier composé est sorti', 'Contrôler les fractions par CCM ; réunir les fractions pures']} cur={curCo}/>
          <div style={styleBoite}>
            {selectBloc('Éluant qui coule maintenant', String(xCour), v => changerEluant(Number(v)), M.ELUANTS.map(e => [String(e.x), e.nom]), 'On peut changer d’éluant pendant l’élution.', fini)}
            {selectBloc('Masse de mélange déposée', co.charge, v => recommencer([{ V: 0, x: co.plan[0].x }], v), [['normale', '200 mg (charge normale)'], ['forte', '400 mg (colonne surchargée)']], null, co.run)}
          </div>
          <div role="status" style={{ ...styleBoite, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
            {puce('Éluant écoulé', `${nb(co.V, 0)} mL`)}{puce('Rf (CCM, cet éluant)', `${nb(M.rf('fc', xCour), 2)} et ${nb(M.rf('afc', xCour), 2)}`, BLEU)}
            {puce('Ferrocène pur', enColonne('fc') && !tubesPurs('fc').length ? 'encore dans la colonne' : plage(tubesPurs('fc')), '#b45309')}
            {puce('Acétylferrocène pur', enColonne('afc') && !tubesPurs('afc').length ? 'encore dans la colonne' : plage(tubesPurs('afc')), '#b91c1c')}
          </div>
          {fini && <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.5 }}>Part récupérée pure : ferrocène <strong>{nb(100 * bil.recupere('fc'), 0)}{NB}%</strong>, acétylferrocène <strong>{nb(100 * bil.recupere('afc'), 0)}{NB}%</strong>. Éluant consommé : {M.V_MAX}{NB}mL.{!Number.isFinite(M.volumeElution('afc', co.plan)) || M.volumeElution('afc', co.plan) > M.V_MAX ? ' L’acétylferrocène n’est pas encore sorti : il fallait un éluant plus polaire.' : ''}</div>}
        </div>
      </div>}
      {!sx.touche && onglet === 'soxhlet' && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Lancez le chauffage et regardez la chambre se remplir puis siphonner. La colonne est dans le second onglet.</div>}
    </div>);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('bilan'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'bilan' ? M.tirageBilan(r) : M.tirageEluant(r), rep: '', choix: null, verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    const d = defi.d;
    if (defi.genre === 'bilan') {
      const tol = 0.02, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
      const pieges = [[100 * d.plein / d.m, 'Soustrayez d’abord la masse du ballon vide.'], [d.vrai / 100, 'Le résultat est demandé en % : multipliez par 100.'], [100 * d.m / d.mH, 'w = m huile divisée par m graines, pas l’inverse.']];
      const msg = ok ? `✓ Juste : w ≈ ${nb(d.vrai, 1)} %.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterB(ok); return;
    }
    const ok = defi.choix === d.bonne, w = defi.choix == null ? null : d.rows[defi.choix];
    const msg = ok ? '✓ Bon choix : Rf de B entre 0,20 et 0,35, et bien séparé de A.' : w == null ? 'Choisissez un éluant.' : w.B < 0.2 ? 'Rf de B trop petit : il faudrait beaucoup d’éluant pour le faire sortir.' : w.B > 0.35 ? 'Rf de B trop grand : B descendrait trop vite, mal séparé.' : 'Rf de B convenable, mais A et B sont trop proches (écart inférieur à 0,15).';
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterE(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['bilan', 'Teneur en huile'], ['eluant', 'Choisir l’éluant']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'bilan' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : teneur en huile</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Extraction au Soxhlet de <strong>{nb(dc.m, 1)}{NB}g</strong> de {dc.nom}. Après évaporation du solvant : ballon vide <strong>{nb(dc.vide, 2)}{NB}g</strong>, ballon avec l’huile <strong>{nb(dc.plein, 2)}{NB}g</strong>. Calculez la teneur en huile w (en %, 3 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>w = <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} aria-label="Votre teneur en pourcentage" style={{ ...champ, width: 110 }}/>{NB}%</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>m huile = ballon avec l’huile − ballon vide ; w = <Frac haut="m huile" bas="m graines"/>, puis × 100.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir l’éluant de la colonne</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Le composé A (le moins polaire) est sorti. Choisissez l’éluant pour faire sortir B : Rf de B entre 0,20 et 0,35 et au moins 0,15 d’écart avec A. Rf en CCM sur silice :</div>
      <div role="radiogroup" aria-label="Éluants" style={{ display: 'grid', gap: 6 }}>{dc.rows.map((w, i) => <label key={i} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', border: `1.5px solid ${defi.choix === i ? BLEU : KIT.bord}`, borderRadius: 10, padding: '6px 10px', background: '#fff' }}>
        <input type="radio" name="eluant" checked={defi.choix === i} onChange={() => setDefi(o => ({ ...o, choix: i, verifie: false }))} style={{ width: 20, height: 20 }}/>
        <span style={{ flex: 1 }}>{w.nom}</span><span style={{ whiteSpace: 'nowrap' }}>A : {nb(w.A, 2)} ; B : {nb(w.B, 2)}</span></label>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Cherchez la ligne où Rf(B) est entre 0,20 et 0,35, puis vérifiez l’écart Rf(A) − Rf(B).</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && (defi.genre === 'eluant' ? defi.choix != null : !!String(defi.rep).trim())} key={defi.msg}>
      {defi.genre === 'bilan' ? <>m huile = {nb(dc.plein, 2)} − {nb(dc.vide, 2)} = {nb(dc.mH, 2)}{NB}g ; w = <Frac haut={`${nb(dc.mH, 2)} g`} bas={`${nb(dc.m, 1)} g`}/> × 100 ≈ <strong>{nb(dc.vrai, 1)}{NB}%</strong>.</>
        : <>Le bon éluant est <strong>{dc.rows[dc.bonne].nom}</strong> (Rf de B : {nb(dc.rows[dc.bonne].B, 2)}).</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'bilan' ? <SoxhletScene n={6} ballon={0.8} montrerCycles={false} etroit={etroit}/> : <ColonneScene V={0} depose etroit={etroit} tubes={false} aria="Colonne de silice prête, mélange déposé en haut"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Soxhlet (modèle)</strong> : à chaque cycle, une part f fixe de l’huile restante passe dans le solvant (f = 0,60 pour des graines broyées, 0,20 pour des graines entières, avec l’heptane ; f plus petit si le solvant dissout mal l’huile). En réalité, f diminue au fil des cycles (l’huile la plus accessible sort d’abord) et un cycle dure 10 à 20 minutes.</li>
      <li><strong>Macération</strong> : un seul contact ; l’extraction plafonne à l’équilibre (70 % au plus dans le modèle). Valeurs choisies.</li>
      <li><strong>Graines</strong> : teneur en huile 44 % (graines de tournesol décortiquées : 40 à 50 %) ; l’huile est non volatile ; le solvant est entièrement évaporé avant la pesée.</li>
      <li><strong>Solvants</strong> : températures d’ébullition et dangers des fiches de données de sécurité (résumés) ; pouvoir dissolvant de l’éthanol pour l’huile simplifié (« peu soluble » à froid).</li>
      <li><strong>Colonne</strong> : un composé sort après environ frac(V₀|Rf) de volume d’éluant (V₀ = 15 mL, volume mort) ; bandes de largeur croissante avec le trajet, doublée si la colonne est surchargée. Rf du ferrocène et de l’acétylferrocène : valeurs choisies, cohérentes avec leur ordre réel d’élution sur silice.</li>
      <li>La CCM des fractions est éluée avec le mélange 70 : 30 ; une tache n’est visible qu’au-dessus de 2 % du composé.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Combien de cycles faut-il pour dépasser 99 % avec des graines broyées ? Et entières ?</li>
        <li>À partir de combien de cycles le Soxhlet fait-il mieux que la macération ?</li>
        <li>Colonne : éluez avec l’heptane jusqu’à la sortie du ferrocène, puis passez au 70 : 30.</li>
        <li>Éluez tout avec le 50 : 50 et une colonne surchargée : combien de tubes sont purs ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Solvant : dissout l’espèce, s’évapore facilement, le moins dangereux possible.</li>
        <li>Soxhlet : solvant pur à chaque cycle ; teneur w = frac(m huile|m graines).</li>
        <li>Colonne de silice : le moins polaire sort le premier ; éluant choisi par CCM (Rf ≈ 0,2 à 0,35).</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (['agro', 'solvant', 'broyer'].includes(idE)) return <SoxhletScene broye={idE !== 'agro'} montrerCycles={false} etroit={etroit}/>;
    if (idE === 'soxhlet') return <SoxhletScene phase={0.9} enCours conc={0.5} ballon={0.5} n={1} montrerCycles={false} etroit={etroit}/>;
    if (idE === 'cycles') return <SoxhletScene phase={0.5} enCours conc={0.3} ballon={0.6} n={2} montrerCycles={false} etroit={etroit}/>;
    if (idE === 'maceration') return <GrapheExtraction points={Array.from({ length: 7 }, (_, k) => [k, M.extraitApres(k, true, 'heptane')])} mac={M.fMaceration(true, 'heptane')} etroit={etroit}/>;
    if (idE === 'securite') return <SoxhletScene phase={0.4} enCours conc={0.3} ballon={0.6} n={3} montrerCycles={false} etroit={etroit}/>;
    if (idE === 'bilan') return <SoxhletScene n={6} ballon={0.8} montrerCycles={false} etroit={etroit}/>;
    if (idE === 'colonne') return <ColonneScene V={0} plan={[{ V: 0, x: 0 }]} tubes={false} etroit={etroit}/>;
    if (idE === 'eluant') return <ColonneScene V={32} plan={[{ V: 0, x: 0 }]} etroit={etroit}/>;
    if (idE === 'trop-fort') return <ColonneScene V={40} plan={[{ V: 0, x: 0.5 }]} charge="forte" etroit={etroit}/>;
    if (idE === 'fractions') return <div style={{ display: 'grid', gap: 8 }}><ColonneScene V={M.V_MAX} plan={GRAD} etroit={etroit}/><CcmFractions plan={GRAD} etroit={etroit}/></div>;
    return <SvgMethodeCarte/>;
  };

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .solcol-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .solcol-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .solcol-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .solcol-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .solcol-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Extraction solide-liquide et chromatographie sur colonne</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Extraire l’huile de graines au Soxhlet (solvant, broyage, sécurité, bilan de matière), séparer deux composés sur une colonne de silice et choisir une méthode de purification.</div>
      {!enExplore && <div className={`solcol-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'bilan' ? suiviB : suiviE}/></div>}</div> : null}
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
