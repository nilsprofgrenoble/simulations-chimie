import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./rmatModele";
import { PariDessine } from "../PariDessine";
import { analyserPariTraction } from "../pariModele";
import { MachineTraction, GrapheTraction, Durometre, SvgDeformations, SvgContrainte, SvgCourbeAnnotee, SvgProprietes, SvgTg, SvgDurete, SvgCrayon } from "./RmatScenes";

// ====================================================
// SIM 449 — « Résistance mécanique : courbe de traction, module élastique et dureté » (BTS Métiers de la chimie, Formulation, chapitre « Matériaux »).
//  Référentiel, « Résistance mécanique : Comment améliorer la résistance mécanique d’un matériau ? » (texte exact) : notions « Déformation des matériaux :
//  traction, cisaillement, torsion, pliage » ; « Essais de traction ; module élastique, loi de Hooke » ; « Dureté d’un matériau ; échelles de dureté » ;
//  « Résistance mécanique » ; capacités « Exploiter une courbe de traction : domaine élastique, domaine plastique, point de rupture, striction. » ;
//  « Établir un lien entre les grandeurs lues sur la courbe de traction et les propriétés mécaniques d’un matériau : souplesse, ductilité, résistance. » ;
//  « Mettre en œuvre une méthode de mesure de la dureté. » ; « Établir un lien entre les propriétés mécaniques d’un matériau et sa température de transition vitreuse. »
//  Transition vitreuse, loi de Fox et DSC : simulation 437 (polymères), on y renvoie sans la refaire.
//  Notions du manuel de formulation (Antzoulatos, Éduscol, chap. 12), sans texte ni figure recopiés.
//  Notations : F (force, N), S₀ (section initiale, mm²), L₀ (longueur utile, mm), ΔL (allongement, mm), σ (contrainte, MPa), ε (déformation, sans unité ou en %),
//  E (module d’élasticité, MPa ou GPa), σE (limite d’élasticité), σm (résistance à la traction, maximum), εR (allongement à la rupture), Tg (transition vitreuse), H (dureté Shore).
// ====================================================
const NB = M.NB, nb = M.nbf, nbs = M.nbs;
const SIM_ID = 449, CLE = 'rmat-guide-v1';
declarerDefis(SIM_ID, [['module', 'Rigide ou souple : comparer deux éprouvettes'], ['lire', 'Comparer deux courbes de traction']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q_PVC = M.etat('pvc', 20), Q_PS = M.etat('ps', 20), Q_PVCP = M.etat('pvcp', 20), Q_ACIER = M.etat('acier', 20);
const ptsJusqua = (q, e) => M.courbe(q, e);
const eAxe = q => q.eR * 1.15;
const niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), r = v / p; return (r <= 1.2 ? 1.2 : r <= 1.5 ? 1.5 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 3 ? 3 : r <= 4 ? 4 : r <= 5 ? 5 : r <= 6 ? 6 : r <= 8 ? 8 : 10) * p; };

// ---------- pari dessiné : traction du PVC rigide, contrainte (MPa) selon l'allongement (%) ----------
const sigmaPari = x => M.sigma(Q_PVC, x / 100);
const TXT_PARI = {
  depart: ['Le départ', { juste: 'Sans allongement, la contrainte est nulle.', haut: 'sans allongement, on ne tire pas encore : la courbe part de zéro.' }],
  montee: ['Le début', { juste: 'La contrainte monte très vite dès les premiers pour cent.', lente: 'le PVC rigide résiste tout de suite : la contrainte monte très vite, presque à la verticale sur ce graphique.' }],
  apres: ['La suite', { juste: 'La contrainte passe par un maximum, puis redescend avant la rupture.', monte: 'la contrainte ne monte pas jusqu’à la rupture : elle passe par un maximum, puis redescend.', plat: 'après le maximum, la contrainte redescend nettement avant la rupture.' }],
};
const retoursPari = t => analyserPariTraction(t, { xMax: 40 }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT_PARI[c.cle][0], txt: TXT_PARI[c.cle][1][c.code] }));

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: CLE + '-pari',
  xMax: 40,
  yMax: 60,
  pasX: 10,
  pasY: 20,
  unX: '%',
  nomY: 'σ',
  unY: 'MPa',
  nomX: 'allongement (%)',
  reference: sigmaPari,
  retours: retoursPari,
  libelleLancer: 'Lancer l’essai',
  nomReference: 'la courbe de traction',
  lecture: (x, y) => `${nb(x, 0)}${NB}% · ${nb(y, 0)}${NB}MPa`,
  conclusion: 'Chaque partie de cette courbe renseigne sur une propriété du matériau : c’est la suite du parcours.',
  indice: <>Que vaut la force avant de tirer ? Un PVC rigide s’étire-t-il facilement au début ? Que voit-on sur une éprouvette juste avant qu’elle casse ?</>,
};

export function SimulationResistanceMecaBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviM, noterM] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [pari, setPari] = useEtatPersistant(CLE + '-pari', { t: null, revele: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, options: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'deformations', titre: 'Quatre façons de déformer un matériau',
      texte: <>Un matériau peut être sollicité en <strong>traction</strong> (on l’étire), en <strong>cisaillement</strong> (deux faces glissent l’une par rapport à l’autre), en <strong>torsion</strong> (on le tord autour de son axe) ou en <strong>pliage</strong> (on le fléchit). Son comportement peut être très différent d’une sollicitation à l’autre. On colle deux plaques qui se recouvrent sur 2{NB}cm, puis on tire chaque plaque dans son propre plan, en sens opposés.</>,
      tache: { type: 'qcm', q: 'Quelle déformation subit le joint de colle ?', ordreFixe: true, bonne: 1,
        options: ['La traction : le joint est étiré dans son épaisseur', 'Le cisaillement : ses faces glissent l’une sur l’autre', 'La torsion : le joint tourne sur lui-même autour de son axe', 'Le pliage : le joint est fléchi en son milieu, comme une poutre'],
        expl: 'Les deux plaques glissent parallèlement au plan du joint : la colle est cisaillée. C’est l’essai de cisaillement d’un assemblage collé à simple recouvrement. Un plot tiré perpendiculairement (sim 448) sollicite au contraire la colle en traction.',
        indice: 'Dans quelle direction chaque face du joint se déplace-t-elle : perpendiculairement au joint, ou dans son plan ?' } },
    { id: 'contrainte', titre: 'L’essai de traction : la contrainte',
      retenirTitre: 'Quatre déformations', retenir: <><SvgDeformations/><ul style={ULS}><li>Le comportement dépend de la sollicitation.</li><li>Béton : résiste bien en compression, mal en flexion.</li></ul></>,
      texte: <>On étire à vitesse constante une éprouvette haltère de PVC rigide ; sa partie utile mesure L₀{NB}={NB}{M.L0}{NB}mm de long, pour une section S₀ de 10{NB}mm{NB}×{NB}4{NB}mm. La machine mesure la force F. Pour comparer des éprouvettes de tailles différentes, on calcule la <strong>contrainte</strong> :
        <Formule><mi>σ</mi><mo>=</mo><mfrac><mi>F</mi><msub><mi>S</mi><mn>0</mn></msub></mfrac></Formule>
        avec F en N et S₀ en mm² : σ est en N/mm², c’est-à-dire en MPa. On essaie maintenant une seconde éprouvette du même PVC, dont la section est <strong>deux fois plus grande</strong>.</>,
      tache: { type: 'qcm', q: 'Pour atteindre la même contrainte σ, quelle force faut-il exercer sur la seconde éprouvette ?', ordreFixe: true, bonne: 3,
        options: ['La même force : σ ne dépend pas de la section', 'Une force plus petite, car la section est plus grande', 'Aucune force : la contrainte ne dépend pas de F', 'Une force plus grande : F est proportionnelle à S₀'],
        expl: 'σ = frac(F|S₀) : pour une même contrainte, F = σ × S₀ est proportionnelle à la section. Une éprouvette de section deux fois plus grande demande une force deux fois plus grande. C’est pour cela qu’on compare des matériaux par leur contrainte, et non par la force mesurée.',
        indice: 'Si σ = F / S₀ reste la même et que S₀ double, que doit faire F ?' } },
    { id: 'pari', titre: 'Votre pari sur la courbe',
      texte: <>On étire l’éprouvette de <strong>PVC rigide</strong> jusqu’à ce qu’elle casse, à 40{NB}% d’allongement (sa longueur a augmenté de 40{NB}%). <strong>Dessinez</strong> la contrainte σ que vous prévoyez pendant tout l’essai.</>,
      tache: { type: 'action', ok: !!pari.revele, consigne: pari.revele ? '✓ Votre pari est comparé à l’essai.' : 'Tracez votre pari sur le graphique, puis lancez l’essai' } },
    { id: 'hooke', titre: 'Le domaine élastique : loi de Hooke',
      texte: <>On définit la <strong>déformation</strong> ε, sans unité (souvent donnée en %) :
        <Formule><mi>ε</mi><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>L</mi></mrow><msub><mi>L</mi><mn>0</mn></msub></mfrac></Formule>
        Au début de l’essai, la courbe σ{NB}={NB}f(ε) est une droite : c’est la <strong>loi de Hooke</strong>, σ{NB}={NB}E{NB}×{NB}ε. Le <strong>module d’élasticité</strong> E (module d’Young) est la pente de cette droite ; il s’exprime en MPa, ou en GPa pour les matériaux rigides (1{NB}GPa{NB}={NB}1{NB}000{NB}MPa). Deux éprouvettes A et B, de mêmes dimensions, sont soumises à la même contrainte dans leur domaine élastique : A s’allonge deux fois plus que B.</>,
      tache: { type: 'qcm', q: 'Laquelle a le plus grand module d’élasticité E ?', ordreFixe: true, bonne: 0,
        options: ['B : elle s’allonge moins, sous la même contrainte', 'A : c’est elle qui s’allonge le plus des deux', 'Les deux ont le même module, car σ est la même', 'On ne peut pas comparer sans connaître la valeur de σ'],
        expl: 'Avec σ = E × ε, à contrainte égale la déformation ε est d’autant plus petite que E est grand. B se déforme moins : elle est la plus rigide, son module est le plus grand. Pour les plastiques rigides, E est de l’ordre du GPa ; pour l’acier, il est de l’ordre de 200 GPa.',
        indice: 'À σ fixée, σ = E × ε : si ε est petite, E est-il grand ou petit ?' } },
    { id: 'domaines', titre: 'Au-delà de la limite d’élasticité',
      retenirTitre: 'Contrainte, déformation, module', retenir: <><SvgContrainte/><ul style={ULS}><li>σ en MPa (N/mm²) ; ε sans unité.</li><li>E : pente de la droite du début de la courbe.</li></ul></>,
      texte: <>On continue d’étirer. Tant que σ reste sous la <strong>limite d’élasticité</strong> σE (environ {Q_PVC.sE}{NB}MPa pour ce PVC), la courbe reste une droite : c’est le <strong>domaine élastique</strong>, où l’éprouvette reprend sa longueur dès qu’on relâche. Au-delà, la courbe s’infléchit : c’est le <strong>domaine plastique</strong>. On étire l’éprouvette jusqu’à ε{NB}={NB}10{NB}%, puis on relâche complètement.</>,
      tache: { type: 'qcm', q: 'Que devient l’éprouvette une fois relâchée ?', ordreFixe: true, bonne: 2,
        options: ['Elle reprend exactement sa longueur initiale L₀ au repos', 'Elle continue de s’allonger toute seule, lentement', 'Elle reste plus longue : une déformation permanente', 'Elle se rompt dès qu’on relâche la force'],
        expl: 'Le domaine plastique a été atteint : une partie de la déformation est irréversible. Au relâchement, la contrainte redescend suivant une droite parallèle à la droite élastique, et l’éprouvette garde un allongement permanent (ici environ 8 %). Dans le domaine élastique, elle aurait repris sa longueur.',
        indice: 'Ce retour à la longueur initiale n’est garanti que dans un domaine : lequel ? Où est-on à ε = 10 % ?' } },
    { id: 'striction', titre: 'Le maximum, puis la striction',
      texte: <>La contrainte passe par un maximum σm (la <strong>résistance à la traction</strong>), ici {Q_PVC.sm}{NB}MPa vers ε{NB}={NB}4{NB}%. Ensuite, alors qu’on étire toujours, la force mesurée diminue, jusqu’à la rupture. On voit l’éprouvette s’amincir en un endroit précis.</>,
      tache: { type: 'qcm', q: 'Pourquoi la force mesurée diminue-t-elle après le maximum ?', ordreFixe: true, bonne: 0,
        options: ['La section rétrécit localement : c’est la striction', 'Le matériau redevient élastique et se raccourcit un peu', 'La machine ralentit d’elle-même à l’approche de la rupture', 'Le matériau devient plus rigide en s’étirant'],
        expl: 'C’est la striction : la déformation se concentre dans une zone qui s’amincit. La section réelle diminue, donc la force nécessaire baisse. Comme on calcule σ = frac(F|S₀) avec la section initiale (contrainte conventionnelle), σ baisse aussi. La rupture se produit dans la zone de striction.',
        indice: 'Regardez la largeur de l’éprouvette au milieu : la force s’exerce sur quelle section ?' } },
    { id: 'lecture', titre: 'Lire la courbe : ductilité',
      retenirTitre: 'Lire une courbe de traction', retenir: <><SvgCourbeAnnotee/><ul style={ULS}><li>Élastique : réversible ; plastique : permanent.</li><li>Striction après σm, puis rupture à εR.</li></ul></>,
      texte: <>Deux plastiques A et B sont essayés à 20{NB}°C. A : σm{NB}={NB}52{NB}MPa, rupture à εR{NB}={NB}40{NB}%. B : σm{NB}={NB}60{NB}MPa, rupture à εR{NB}={NB}5{NB}%. La <strong>ductilité</strong> est la capacité à se déformer de façon permanente sans se rompre.</>,
      tache: { type: 'qcm', q: 'Lequel est le plus ductile, et que lit-on pour le dire ?', ordreFixe: true, bonne: 3,
        options: ['B, car sa contrainte maximale σm est nettement la plus élevée', 'A, car sa contrainte maximale σm est la plus faible des deux', 'B, car il casse plus tôt, sans se déformer', 'A, car son allongement à la rupture εR est le plus grand'],
        expl: 'La ductilité se lit sur l’allongement à la rupture εR : A s’allonge de 40 % avant de casser, B de 5 % seulement. B est plus résistant (σm plus grand) mais moins ductile. Résistance et ductilité sont deux propriétés différentes.',
        indice: 'Ductilité : se déformer sans casser. Quelle grandeur mesure jusqu’où le matériau s’allonge ?' } },
    { id: 'fragile', titre: 'Fragile ou ductile',
      texte: <>On compare à 20{NB}°C le PS (polystyrène « cristal », celui des boîtiers de CD) et le PVC rigide. Le PS casse net à ε{NB}≈{NB}1,4{NB}%, sous {Q_PS.sR}{NB}MPa : sa courbe est une droite jusqu’à la rupture, et les deux morceaux se recollent exactement.</>,
      tache: { type: 'qcm', q: 'Comment qualifier le comportement du PS ?', ordreFixe: true, bonne: 1,
        options: ['Ductile : il se déforme beaucoup avant de rompre', 'Fragile : il rompt dans le domaine élastique', 'Élastomère : sa déformation est réversible jusqu’à 600 %', 'Plastique : il n’a pas de domaine élastique'],
        expl: 'Pas de domaine plastique, rupture au bout de la droite élastique, à faible allongement : c’est un comportement fragile, comme une craie. Le PVC rigide, au contraire, passe par un domaine plastique et une striction : il est ductile.',
        indice: 'Y a-t-il un domaine plastique sur la courbe du PS ?' } },
    { id: 'souplesse', titre: 'Rigide ou souple : le module',
      texte: <>On ajoute un plastifiant au PVC. À 20{NB}°C : PVC rigide, E{NB}≈{NB}3{NB}GPa ; PVC plastifié (gaine de câble, tuyau d’arrosage), E{NB}≈{NB}{Q_PVCP.E}{NB}MPa. La <strong>rigidité</strong> est la résistance à la déformation élastique ; son contraire est la <strong>souplesse</strong>.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 2,
        options: ['Le PVC rigide est beaucoup plus souple', 'Les deux sont aussi souples : même polymère', 'Le PVC plastifié est beaucoup plus souple', 'On ne peut rien dire sans la contrainte à la rupture'],
        expl: 'Le module du PVC plastifié (quelques MPa) est bien plus petit que celui du PVC rigide (3 GPa, soit 3 000 MPa) : pour une même contrainte, il se déforme beaucoup plus. Il est bien plus souple. La souplesse se lit sur la pente du début de la courbe, pas sur la rupture.',
        indice: 'Comparez les pentes : un petit E veut dire que le matériau est rigide ou souple ?' } },
    { id: 'tg', titre: 'Le froid et la transition vitreuse',
      retenirTitre: 'Courbe et propriétés', retenir: <><SvgProprietes/><ul style={ULS}><li>E petit : souple ; εR petit : peu ductile.</li><li>Fragile : rupture dans le domaine élastique.</li></ul></>,
      texte: <>Le plastifiant abaisse la température de transition vitreuse Tg du PVC (loi de Fox, voir la simulation « Polymères ») : ici, Tg{NB}≈{NB}{M.MATERIAUX.pvcp.Tg}{NB}°C. À 20{NB}°C, au-dessus de Tg, le PVC plastifié est souple. Un tuyau d’arrosage dans ce PVC est resté dehors par une nuit à −40{NB}°C.</>,
      tache: { type: 'qcm', q: 'Comment se comporte le tuyau à −40 °C ?', ordreFixe: true, bonne: 0,
        options: ['Rigide et peu ductile : sous Tg, il est vitreux', 'Encore plus souple qu’à 20 °C, car le froid l’assouplit', 'Exactement comme à 20 °C : Tg ne change rien', 'Il devient un liquide visqueux qui coule du tuyau'],
        expl: 'À −40 °C, on est bien en dessous de Tg : les chaînes de polymère sont figées, le PVC est vitreux. Son module remonte vers celui du PVC rigide (environ 2 GPa ici) et il casse après une dizaine de % d’allongement au lieu de 300 % : le tuyau devient raide et peut se fendre si on le plie. Pour qu’un objet reste souple, sa Tg doit être nettement sous sa température d’usage.',
        indice: 'Situez −40 °C par rapport à Tg ≈ −10 °C : état vitreux ou caoutchoutique ?' } },
    { id: 'durete', titre: 'Mesurer la dureté au duromètre',
      retenirTitre: 'Tg et propriétés mécaniques', retenir: <><SvgTg/><ul style={ULS}><li>Sous Tg : vitreux, rigide, souvent fragile.</li><li>Au-dessus : caoutchoutique, souple.</li></ul></>,
      texte: <>La <strong>dureté</strong> est la résistance d’une surface à la pénétration d’une pointe. Le duromètre Shore porte une pointe qui dépasse de 2,5{NB}mm ; on le pose à plat sur l’échantillon : la lecture va de 100 (la pointe ne s’enfonce pas) à 0 (elle s’enfonce de 2,5{NB}mm). L’échelle Shore A, à pointe tronquée, sert pour les matériaux souples ; la Shore D, à pointe fine, pour les rigides. Une lecture n’est fiable qu’entre 20 et 90. Sur un joint en caoutchouc, un duromètre Shore D indique 15.</>,
      tache: { type: 'qcm', q: 'Que faire de cette mesure ?', ordreFixe: true, bonne: 3,
        options: ['Noter 15 Shore D : la mesure est bonne', 'Appuyer plus fort pour faire monter la lecture', 'Passer au duromètre Vickers des métaux', 'Refaire la mesure au duromètre Shore A'],
        expl: 'Une lecture inférieure à 20 en Shore D veut dire que le matériau est trop mou pour cette échelle : on mesure en Shore A (ici environ 60 Shore A). À l’inverse, au-dessus de 90 en Shore A, on passe en Shore D. On appuie toujours de la même façon, à plat, et on lit au bout d’un temps fixé.',
        indice: 'Entre quelles valeurs une lecture est-elle fiable ? Quelle échelle convient aux matériaux souples ?' } },
    { id: 'crayon', titre: 'La dureté d’un vernis : le crayon',
      texte: <>Pour un vernis ou une peinture, on utilise souvent la <strong>dureté crayon</strong> : on pousse à 45° et sous une charge fixée des mines de dureté croissante (6B, la plus tendre, … HB, F, H, 2H, … 6H, la plus dure). La dureté du film est celle du crayon le plus dur qui ne le raye pas. Un vernis n’est pas rayé par F ni par H, mais il est rayé par 2H.</>,
      tache: { type: 'qcm', q: 'Quelle est la dureté crayon de ce vernis ?', ordreFixe: true, bonne: 1,
        options: ['F', 'H', '2H', 'HB'],
        expl: 'Le crayon le plus dur qui ne raye pas le film est H : dureté crayon H. Un vernis plus réticulé, ou chargé de particules dures (silice), serait plus dur ; un vernis plastifié, plus tendre. Comme l’échelle de Mohs des minéraux, c’est une échelle de rayure : elle classe sans donner de grandeur physique.',
        indice: 'Cherchez le crayon le plus dur qui ne raye pas : H raye-t-il ? Et 2H ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Mesurer la dureté', retenir: <><SvgDurete/><ul style={ULS}><li>Shore A : souples ; Shore D : rigides ; lecture fiable entre 20 et 90.</li><li>Rayure : crayon pour les vernis, Mohs pour les charges.</li></ul></>,
      texte: <>Vous savez exploiter une courbe de traction (contrainte, déformation, loi de Hooke, domaines élastique et plastique, striction, rupture), relier E, σm et εR à la souplesse, à la résistance et à la ductilité, mesurer une dureté (duromètre Shore, crayon) et prévoir l’effet de la température par rapport à Tg. En exploration, étirez vous-même des éprouvettes de cinq matériaux à trois températures, relâchez-les avant la rupture, puis mesurez leur dureté.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration : traction ----------
  const [R, setR] = useState({ mat: 'pvc', T: 20, onglet: 'traction', echelle: 'D' });
  const [tr, setTr] = useState({ e: 0, eMax: 0, phase: 'charge', auto: false });
  const [gardees, setGardees] = useState([]), [touche, setTouche] = useState(false), [zoom, setZoom] = useState(false);
  const { mat, T, onglet, echelle } = R;
  const q = M.etat(mat, T), mt = M.MATERIAUX[mat], ax = eAxe(q);
  const eRes = M.residuelle(q, tr.eMax);
  const sigmaCourant = e => (tr.phase === 'rompue' ? 0 : e >= tr.eMax - 1e-12 ? M.sigma(q, e) : q.type === 'ductile' ? Math.max(0, q.E * (e - eRes)) : M.sigma(q, e));
  const eAff = tr.phase === 'relache' ? eRes : tr.phase === 'rompue' ? tr.eMax : Math.max(tr.e, eRes);
  const sAff = tr.phase === 'relache' ? 0 : sigmaCourant(tr.e);
  const Faff = sAff * M.S0;
  const dom = tr.phase === 'rompue' ? 'rupture' : M.domaine(q, tr.eMax);
  const vStr = q.type === 'ductile' && tr.eMax > q.em ? Math.min(1, (tr.eMax - q.em) / (q.eR - q.em)) : 0;
  const nomCourbe = `${mt.court}${mt.Tg == null ? '' : ` ${T}${NB}°C`}`;
  const nouvelle = () => {
    setGardees(g => (tr.phase === 'rompue' ? [{ nom: nomCourbe, mat, T, couleur: mt.couleur, q, pts: ptsJusqua(q, q.eR) }, ...g.filter(c => c.nom !== nomCourbe)].slice(0, 8) : g));
    setTr({ e: 0, eMax: 0, phase: 'charge', auto: false });
  };
  const regler = o => { setTouche(true); nouvelle(); setR(v => ({ ...v, ...o })); };
  const allerA = e => setTr(t => {
    if (t.phase === 'rompue') return t;
    if (e >= q.eR) return { ...t, e: q.eR, eMax: q.eR, phase: 'rompue', auto: false };
    return { ...t, e, eMax: Math.max(t.eMax, e), phase: 'charge' };
  });
  const surU = u => { setTouche(true); allerA(Math.max(0, u) * ax); };
  const lacher = () => setTr(t => (t.phase === 'charge' && t.eMax > 0 ? { ...t, phase: 'relache', e: 0, auto: false } : t));
  useEffect(() => {
    if (!tr.auto) return undefined;
    let raf = 0, der = performance.now();
    const pasA = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false;
      setTr(t => { if (!t.auto || t.phase === 'rompue') { fin = true; return t; } const u = t.e / ax + dt / 3.2; const e = u * ax; if (e >= q.eR) { fin = true; return { e: q.eR, eMax: q.eR, phase: 'rompue', auto: false }; } return { ...t, e, eMax: Math.max(t.eMax, e) }; });
      if (!fin) raf = requestAnimationFrame(pasA); };
    raf = requestAnimationFrame(pasA); return () => cancelAnimationFrame(raf);
  }, [tr.auto, ax, q.eR]);
  const jusquaRupture = () => { setTouche(true); if (reduitMvt()) setTr({ e: q.eR, eMax: q.eR, phase: 'rompue', auto: false }); else setTr(t => ({ ...t, phase: t.phase === 'rompue' ? t.phase : 'charge', e: Math.max(t.e, t.phase === 'relache' ? eRes : t.e), auto: true })); };
  // courbe en cours : charge jusqu’à eMax, puis décharge / recharge
  const ptsCourants = tr.eMax > 0 ? ptsJusqua(q, tr.eMax) : [];
  const zoomMax = q.type === 'ductile' ? Math.min(q.eR, Math.max(3 * q.eE, q.eE * 2.5)) : q.type === 'fragile' ? q.eR * 1.1 : 0.5;
  // courbes gardées affichées : même matériau, autres températures (échelles comparables)
  const memes = gardees.filter(c => c.mat === mat && (c.T !== T || tr.phase === 'rompue'));
  const xmax = zoom ? zoomMax : Math.max(ax, ...memes.map(c => c.q.eR * 1.12));
  const ymax = niceMax((zoom ? Math.max(5, M.sigma(q, Math.min(zoomMax, q.eR))) : Math.max(q.sm, ...memes.map(c => c.q.sm))) * 1.12);
  const essais = [...(tr.phase === 'rompue' ? [{ nom: nomCourbe, q }] : []), ...gardees.filter(c => !(tr.phase === 'rompue' && c.nom === nomCourbe))];
  const fmtE = v => (v >= 1000 ? `${nbs(v / 1000)} GPa` : `${nbs(v)} MPa`);
  const decharge = tr.phase === 'relache' && q.type === 'ductile' && eRes > 0 ? { e: tr.eMax, s: M.sigma(q, tr.eMax), eRes } : null;
  const recharge = tr.phase === 'charge' && q.type === 'ductile' && tr.e < tr.eMax - 1e-9 && eRes > 0 ? { e: tr.eMax, s: M.sigma(q, tr.eMax), eRes } : null;
  const selectChamp = (titre, cle, opts, desac) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} disabled={desac} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;
  const puce = (t, v, c = KIT.txt) => <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '4px 8px', fontSize: 13.5, color: KIT.txt2 }}>{t}<br/><strong style={{ fontSize: 15.5, color: c }}>{v}</strong></div>;

  // ---------- exploration : dureté ----------
  const [du, setDu] = useState({ appui: 0, auto: false }), [mesures, setMesures] = useState([]);
  const sh = M.shore(mat, T, echelle), Hmat = sh.H == null ? 100 : Math.min(100, sh.H);
  const noterMesure = () => { if (sh.metal) return; setMesures(m => [{ id: Date.now(), nom: nomCourbe, echelle, H: sh.H, hors: sh.hors }, ...m].slice(0, 6)); };
  const finAppui = () => { if (du.appui >= 0.98) noterMesure(); };
  useEffect(() => {
    if (!du.auto) return undefined;
    let raf = 0, der = performance.now();
    const pasD = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false;
      setDu(d => { const a = d.appui + dt / 1.4; if (a >= 1) { fin = true; return { appui: 1, auto: false }; } return { ...d, appui: a }; });
      if (!fin) raf = requestAnimationFrame(pasD); else noterMesure(); };
    raf = requestAnimationFrame(pasD); return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [du.auto]);
  const appuyer = () => { setTouche(true); if (reduitMvt()) { setDu({ appui: 1, auto: false }); noterMesure(); } else setDu({ appui: 0, auto: true }); };
  const msgDurete = sh.metal ? `Trop dur pour un duromètre Shore : la dureté d’un métal se mesure par l’empreinte d’une pointe en diamant (Vickers). Acier doux : environ ${mt.vickers}${NB}HV.`
    : du.appui < 1 ? null
    : sh.hors ? (echelle === 'A' ? `Lecture ${Math.round(sh.H)} : au-dessus de 90, trop dur pour la Shore A. Passez en Shore D.` : `Lecture ${Math.round(sh.H)} : en dessous de 20, trop mou pour la Shore D. Passez en Shore A.`)
    : `Lecture fiable : ${Math.round(sh.H)} Shore ${echelle}.`;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('module'), [defi, setDefi] = useState(null);
  // défis par comparaison, sans calcul : deux éprouvettes sous la même force (rigidité) ; deux courbes de traction à lire (résistance, ductilité)
  const tirageDefi = (t, r) => {
    const pick = tab => tab[Math.floor(r() * tab.length) % tab.length];
    if (t === 'module') {
      const F = pick([1000, 1200, 1500, 1800]), dA = pick([0.2, 0.3, 0.4, 0.5]), dB = pick([0.2, 0.3, 0.4, 0.5, 0.8, 1.0].filter(v => Math.abs(v - dA) >= 0.2 && Math.max(v, dA) / Math.min(v, dA) >= 1.5));
      const quest = r() < 0.5 ? 'rigide' : 'souple';
      const bonne = (quest === 'rigide') === (dA < dB) ? 'A' : 'B';
      return { F, dA, dB, quest, bonne };
    }
    let A = M.tirageLecture(r), B = M.tirageLecture(r);
    for (let i = 0; i < 60 && !(Math.abs(A.vraiSm - B.vraiSm) >= 10 && Math.max(A.vraiER, B.vraiER) / Math.min(A.vraiER, B.vraiER) >= 1.5); i++) B = M.tirageLecture(r);
    const quest = r() < 0.5 ? 'resistant' : 'ductile';
    const bonne = quest === 'resistant' ? (A.vraiSm > B.vraiSm ? 'A' : 'B') : (A.vraiER > B.vraiER ? 'A' : 'B');
    return { A: A.q, B: B.q, quest, bonne };
  };
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: tirageDefi(t, r), choix: null, verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, ok = defi.choix === d.bonne;
    const regles = { rigide: 'À force égale, l’éprouvette qui s’allonge le moins est la plus rigide : son module E est le plus grand.', souple: 'À force égale, l’éprouvette qui s’allonge le plus est la plus souple : son module E est le plus petit.', resistant: 'La résistance à la traction σm se lit à la hauteur du point le plus haut de la courbe.', ductile: 'La ductilité se lit sur l’allongement à la rupture εR : l’abscisse de la croix, le point de rupture.' };
    const msg = ok ? `✓ Juste : c’est l’éprouvette ${d.bonne}.` : defi.choix == null ? 'Choisissez A ou B.' : regles[d.quest];
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (defi.genre === 'module' ? noterM : noterL)(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['module', 'Module d’élasticité'], ['lire', 'Lire une courbe']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'module' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : rigide ou souple ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Deux éprouvettes de mêmes dimensions sont soumises à la même force <strong>F{NB}={NB}{nbs(dc.F)}{NB}N</strong>, dans leur domaine élastique. L’éprouvette A s’allonge de <strong>{nb(dc.dA, 1)}{NB}mm</strong>, la B de <strong>{nb(dc.dB, 1)}{NB}mm</strong>. Laquelle est la plus <strong>{dc.quest === 'rigide' ? 'rigide' : 'souple'}</strong> ?</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>σ = E × ε : sous la même contrainte, la déformation est d’autant plus petite que le module E est grand. Rigide : E grand ; souple : E petit.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : comparer deux courbes de traction</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Deux plastiques, A (violet) et B (bleu), sont essayés dans les mêmes conditions. Lequel est le plus <strong>{dc.quest === 'resistant' ? 'résistant (σm la plus grande)' : 'ductile (εR la plus grande)'}</strong> ?</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>σm : hauteur du point le plus haut de la courbe. εR : abscisse du point de rupture (la croix).</IndiceDefi>
    </>}
    <div role="radiogroup" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{['A', 'B'].map(k => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => majDefi({ choix: k })} style={{ ...stylePetitBouton(defi.choix === k, BLEU), minHeight: 44, minWidth: 110 }}>Éprouvette {k}</button>)}</div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.choix != null} key={defi.msg}>
      {{ rigide: <>À force égale, la plus rigide est celle qui s’allonge le moins : <strong>{dc.bonne}</strong>.</>, souple: <>À force égale, la plus souple est celle qui s’allonge le plus : <strong>{dc.bonne}</strong>.</>,
        resistant: <>La plus résistante est celle dont le maximum de la courbe est le plus haut : <strong>{dc.bonne}</strong>.</>, ductile: <>La plus ductile est celle dont l’allongement à la rupture est le plus grand : <strong>{dc.bonne}</strong>.</> }[dc.quest]}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'module'
    ? <MachineTraction u={0.06} F={dc.F} domaine="élastique" etroit={etroit} nom="éprouvettes A et B" titre="Même force sur A et sur B"/>
    : <GrapheTraction key={`${dc.A.sm}-${dc.A.eR}-${dc.B.sm}-${dc.B.eR}`} courbes={[{ pts: M.courbe(dc.A, dc.A.eR), couleur: '#7c3aed', rompue: true, nom: 'A', etiquette: { e: dc.A.em, s: dc.A.sm } }, { pts: M.courbe(dc.B, dc.B.eR), couleur: '#0369a1', rompue: true, nom: 'B', etiquette: { e: dc.B.em, s: dc.B.sm } }]} xmax={Math.ceil(Math.max(dc.A.eR, dc.B.eR) * 10 + 0.5) / 10} ymax={70} etroit={etroit} titre="Courbes de traction de deux plastiques" aria="Courbes de traction de deux plastiques A et B, à comparer"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Contrainte conventionnelle</strong> : σ = frac(F|S₀) avec la section initiale, et ε = frac(ΔL|L₀) avec la longueur utile initiale (L₀ = 50 mm, S₀ = 40 mm²). Pendant la striction, la vraie section diminue : la contrainte vraie continue de monter alors que σ baisse.</li>
      <li><strong>Courbes simplifiées</strong> : droite élastique, domaine plastique jusqu’au maximum, striction puis rupture ; valeurs arrondies, ordres de grandeur usuels (acier doux E ≈ 210 GPa, σm ≈ 400 MPa ; PS E ≈ 3 GPa, rupture vers 45 MPa et 1 à 2 % ; PVC rigide E ≈ 3 GPa, σm ≈ 50 MPa ; caoutchouc E de quelques MPa, plusieurs centaines de %). Une vraie courbe dépend de la vitesse d’essai, de la mise en œuvre et de la formulation exacte.</li>
      <li><strong>Température</strong> : trois états selon l’écart à Tg (vitreux sous Tg − 15 °C, caoutchoutique au-dessus de Tg + 15 °C, transition entre les deux) : seuils choisis pour simplifier. Tg indicatives : PS 100 °C, PVC rigide 80 °C, PVC plastifié −10 °C, caoutchouc −60 °C. L’acier n’a pas de transition vitreuse (son comportement en traction lente varie peu de −40 à 100 °C).</li>
      <li><strong>Élastomère</strong> : déformation entièrement réversible, hystérésis négligée. Au relâchement d’un matériau ductile, la décharge suit une droite parallèle à la droite élastique.</li>
      <li><strong>Dureté Shore</strong> : lecture H = 100 − frac(p|0,025 mm) (p : enfoncement de la pointe, 0 à 2,5 mm) ; lecture instantanée (en pratique on lit après 1 s ou 15 s, la valeur baisse un peu). Valeurs Shore indicatives ; lecture fiable entre 20 et 90.</li>
      <li><strong>Dessin</strong> : l’allongement de l’éprouvette et la course de la traverse ne sont pas à l’échelle (ils sont rapportés à l’allongement à la rupture de chaque matériau).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>PVC rigide : étirez jusqu’à 2 % puis relâchez, puis jusqu’à 10 % : que reste-t-il de la déformation ?</li>
        <li>Comparez le PVC plastifié à 20 °C et à −40 °C : pente, allongement à la rupture, dureté.</li>
        <li>Relâchez le caoutchouc à 300 % : que devient l’éprouvette ?</li>
        <li>Mesurez la dureté du PVC rigide en Shore A, puis en Shore D : quelle lecture garder ?</li>
        <li>Activez le zoom : comparez la pente de l’acier à celle du PVC rigide.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>σ = frac(F|S₀) en MPa ; ε = frac(ΔL|L₀) ; domaine élastique : σ = E × ε (loi de Hooke).</li>
        <li>Rigidité ↔ E ; résistance ↔ σm ; ductilité ↔ εR ; striction après σm.</li>
        <li>Sous Tg : vitreux, rigide ; au-dessus : caoutchoutique, souple.</li>
        <li>Dureté : Shore A (souples), Shore D (rigides), crayon pour les vernis.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'pari') return (<div style={styleBoite}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Comment la contrainte va-t-elle évoluer ?</div>
      <PariDessine {...PARI} etat={pari} setEtat={setPari}/></div>);
    if (idE === 'deformations') return <SvgDeformations/>;
    if (idE === 'contrainte') return <MachineTraction u={0.03} F={1200} domaine="élastique" etroit={etroit} nom="PVC rigide" titre="PVC rigide sous charge"/>;
    if (idE === 'hooke') { const mk = E => ({ type: 'ductile', E, sE: 45, sm: 52, em: 0.04, eR: 0.4, sR: 40, eE: 45 / E });
      const A = mk(1500), B = mk(3000);
      return <GrapheTraction courbes={[{ pts: M.courbe(A, 0.03), couleur: '#7c3aed', nom: 'A', etiquette: { e: 0.026, s: M.sigma(A, 0.026) } }, { pts: M.courbe(B, 0.015), couleur: '#0369a1', nom: 'B', etiquette: { e: 0.0135, s: M.sigma(B, 0.0135) } }]} xmax={0.03} ymax={50} etroit={etroit} titre="Début des courbes de A et de B"/>; }
    if (idE === 'domaines') return <GrapheTraction courbes={[{ pts: M.courbe(Q_PVC, 0.10), couleur: M.MATERIAUX.pvc.couleur }]} xmax={0.12} ymax={60} point={{ e: 0.10, s: M.sigma(Q_PVC, 0.10) }} etroit={etroit} titre="PVC rigide étiré jusqu’à 10 %"/>;
    if (idE === 'striction') return <div style={{ display: 'grid', gap: 8 }}><MachineTraction u={0.3 / eAxe(Q_PVC)} F={M.sigma(Q_PVC, 0.3) * M.S0} domaine="striction" v={(0.3 - Q_PVC.em) / (Q_PVC.eR - Q_PVC.em)} etroit={etroit} nom="PVC rigide"/>
      <GrapheTraction courbes={[{ pts: M.courbe(Q_PVC, 0.30), couleur: M.MATERIAUX.pvc.couleur }]} xmax={0.45} ymax={60} point={{ e: 0.3, s: M.sigma(Q_PVC, 0.3) }} etroit={etroit}/></div>;
    if (idE === 'lecture') { const A = { type: 'ductile', E: 3000, sE: 45, sm: 52, em: 0.04, eR: 0.40, sR: 40, eE: 0.015 }, B = { type: 'ductile', E: 3500, sE: 55, sm: 60, em: 0.025, eR: 0.05, sR: 58, eE: 55 / 3500 };
      return <GrapheTraction courbes={[{ pts: M.courbe(A), couleur: '#7c3aed', rompue: true, nom: 'A', etiquette: { e: 0.3, s: M.sigma(A, 0.3) } }, { pts: M.courbe(B), couleur: '#0369a1', rompue: true, nom: 'B', etiquette: { e: 0.025, s: 60 } }]} xmax={0.45} ymax={70} etroit={etroit} titre="Plastiques A et B à 20 °C"/>; }
    if (idE === 'fragile') return <GrapheTraction courbes={[{ pts: M.courbe(Q_PS), couleur: M.MATERIAUX.ps.couleur, rompue: true, nom: 'PS', etiquette: { e: 0.014, s: 45 } }, { pts: M.courbe(Q_PVC, 0.10), couleur: M.MATERIAUX.pvc.couleur, nom: 'PVC rigide', etiquette: { e: 0.07, s: M.sigma(Q_PVC, 0.07) } }]} xmax={0.10} ymax={60} etroit={etroit} titre="PS et PVC rigide à 20 °C (jusqu’à 10 %)"/>;
    if (idE === 'souplesse') return <GrapheTraction courbes={[{ pts: M.courbe(Q_PVC, 0.1), couleur: M.MATERIAUX.pvc.couleur, nom: 'PVC rigide', etiquette: { e: 0.06, s: M.sigma(Q_PVC, 0.06) } }, { pts: M.courbe(Q_PVCP, 0.1), couleur: M.MATERIAUX.pvcp.couleur, nom: 'PVC plastifié', etiquette: { e: 0.07, s: 3 } }]} xmax={0.1} ymax={60} etroit={etroit} titre="Début des courbes à 20 °C (jusqu’à 10 %)"/>;
    if (idE === 'tg') return <GrapheTraction courbes={[{ pts: M.courbe(Q_PVCP), couleur: M.MATERIAUX.pvcp.couleur, rompue: true }]} xmax={3.3} ymax={20} etroit={etroit} titre="PVC plastifié à 20 °C"/>;
    if (idE === 'durete') return <Durometre appui={1} H={15} echelle="D" couleur={M.MATERIAUX.caou.couleur} nom="joint en caoutchouc" etroit={etroit}/>;
    if (idE === 'crayon') return <SvgCrayon/>;
    return <SvgDurete/>;
  };

  const exploration = (
    <div className="rmat-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['traction', 'Essai de traction'], ['durete', 'Dureté Shore']].map(([t, l]) => <button key={t} type="button" aria-pressed={onglet === t} onClick={() => setR(v => ({ ...v, onglet: t }))} style={stylePetitBouton(onglet === t, BLEU)}>{l}</button>)}
      </div>
      <div className="rmat-duo">
        <div>
          {onglet === 'traction' ? <>
            <MachineTraction u={eAff / ax} F={Faff} etat={tr.phase} domaine={dom === 'rupture' ? 'striction' : dom} v={vStr} type={q.type} couleur={mt.couleur} nom={mt.nom} etroit={etroit} invite={!touche}
              onU={tr.phase === 'rompue' ? undefined : surU} onFin={lacher}/>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', margin: '6px 0', flexWrap: 'wrap' }}>
              {tr.phase !== 'rompue' && <button type="button" onClick={jusquaRupture} style={styleBouton(true, BLEU)}>▶ Tirer jusqu’à la rupture</button>}
              {tr.phase === 'charge' && tr.eMax > 0 && <button type="button" onClick={lacher} style={stylePetitBouton(false)}>Relâcher</button>}
              <button type="button" onClick={nouvelle} style={stylePetitBouton(tr.phase === 'rompue', BLEU)}>↻ Nouvelle éprouvette</button>
            </div>
            <GrapheTraction courbes={[...memes.filter(c => c.nom !== nomCourbe).map(c => ({ pts: c.pts, couleur: c.couleur, fin: true, rompue: true, nom: c.nom, etiquette: zoom ? null : { e: c.q.eR * 0.98, s: M.sigma(c.q, c.q.eR) } })), { pts: ptsCourants, couleur: mt.couleur, rompue: tr.phase === 'rompue' }]}
              xmax={xmax} ymax={ymax} point={tr.phase === 'charge' && tr.eMax > 0 ? { e: tr.e, s: sAff } : null} decharge={decharge || recharge} etroit={etroit} titre={zoom ? 'Courbe de traction (début, zoom)' : 'Courbe de traction'}
              aria={`Courbe de traction du ${mt.nom}${mt.Tg == null ? '' : ` à ${T} °C`} : ${tr.eMax > 0 ? `déformation atteinte ${nbs(tr.eMax * 100)} %` : 'essai non commencé'}${memes.length ? `, ${memes.length} courbe(s) du même matériau à d’autres températures` : ''}`}/>
          </> : <>
            <Durometre appui={du.appui} H={Hmat} echelle={echelle} couleur={mt.couleur} nom={mt.court} etroit={etroit} invite={!touche}
              onAppui={a => { setTouche(true); setDu({ appui: a, auto: false }); }} onFin={finAppui}/>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', margin: '6px 0', flexWrap: 'wrap' }}>
              <button type="button" onClick={appuyer} style={styleBouton(true, BLEU)}>▼ Poser le duromètre</button>
              <button type="button" onClick={() => setDu({ appui: 0, auto: false })} style={stylePetitBouton(false)}>▲ Relever</button>
            </div>
            {msgDurete && <div role="status" style={{ ...styleBoite, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: sh.metal || sh.hors ? '#b91c1c' : '#15803d' }}>{msgDurete}</div>}
          </>}
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={styleBoite}>
            {selectChamp('Matériau', 'mat', M.ORDRE_MAT.map(k => [k, M.MATERIAUX[k].nom]))}
            {selectChamp('Température de l’essai', 'T', M.TEMPERATURES.map(t => [t, `${t}${NB}°C`]), mt.Tg == null)}
            <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>{mt.Tg == null ? 'Un métal n’a pas de transition vitreuse.' : <>Tg ≈ {mt.Tg}{NB}°C : à {T}{NB}°C, état <strong style={{ color: KIT.txt }}>{M.NOM_ETAT[q.etat]}</strong>.</>}</div>
            {onglet === 'durete' && selectChamp('Échelle du duromètre', 'echelle', [['A', 'Shore A (pointe tronquée)'], ['D', 'Shore D (pointe fine)']])}
          </div>
          {onglet === 'traction' && <div role="status" style={{ ...styleBoite, display: 'grid', gap: 6 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
              {puce('Force F', `${nbs(Faff)} N`)}{puce('Allongement ΔL', `${nbs(eAff * M.L0)} mm`)}
              {puce('Contrainte σ', `${nbs(sAff)} MPa`, '#c2410c')}{puce('Déformation ε', `${nbs(eAff * 100)} %`, BLEU)}
            </div>
            <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{tr.phase === 'rompue' ? <>Éprouvette <strong>rompue</strong>{q.type === 'fragile' ? ', sans domaine plastique : comportement fragile' : q.type === 'elasto' ? ' : les morceaux reprennent leur longueur (élastomère)' : ', après striction : comportement ductile'}.</>
              : tr.phase === 'relache' ? (eRes > 0 ? <>Relâchée : il reste une <strong>déformation permanente</strong> de {nbs(eRes * 100)}{NB}% (domaine plastique atteint).</> : <>Relâchée : l’éprouvette a repris sa longueur (domaine élastique).</>)
              : tr.eMax > 0 ? <>Domaine <strong>{dom}</strong>.</> : <>Montez la traverse pour étirer l’éprouvette.</>}</div>
            {tr.phase === 'rompue' && <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.55, borderTop: '1px solid #e2e8f0', paddingTop: 6 }}>
              Lu sur la courbe : E ≈ <strong style={{ color: KIT.txt }}>{q.E >= 1000 ? `${nbs(q.E / 1000)} GPa` : `${nbs(q.E)} MPa`}</strong>{q.sE != null && <> ; σE ≈ <strong style={{ color: KIT.txt }}>{nbs(q.sE)}{NB}MPa</strong></>} ; σm ≈ <strong style={{ color: KIT.txt }}>{nbs(q.sm)}{NB}MPa</strong> ; εR ≈ <strong style={{ color: KIT.txt }}>{nbs(q.eR * 100)}{NB}%</strong>.</div>}
          </div>}
          {onglet === 'traction' && <div style={styleBoite}><Section titre="Plus d’options" ouvert={ouv.options} onBascule={() => setOuv(o => ({ ...o, options: !o.options }))}>
            <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={zoom} onChange={ev => setZoom(ev.target.checked)} style={{ width: 20, height: 20 }}/>Zoom sur le début de la courbe (pente E)</label>
            <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 6 }}>Les courbes d’un même matériau rompu à d’autres températures restent affichées pour comparer ; les autres matériaux sont dans le tableau « Mes essais ».</div>
            {gardees.length > 0 && <button type="button" onClick={() => setGardees([])} style={{ ...stylePetitBouton(false), marginTop: 6 }}>Effacer mes essais</button>}
          </Section></div>}
          {onglet === 'traction' && essais.length > 0 && <div style={{ ...styleBoite, overflowX: 'auto' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Mes essais (éprouvettes rompues)</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead><tr style={{ color: KIT.txt2, textAlign: 'left' }}><th style={{ padding: '2px 4px' }}>matériau</th><th style={{ padding: '2px 4px' }}>E</th><th style={{ padding: '2px 4px' }}>σm</th><th style={{ padding: '2px 4px' }}>εR</th></tr></thead>
              <tbody>{essais.map(c => <tr key={c.nom} style={{ borderTop: '1px solid #e2e8f0' }}>
                <td style={{ padding: '3px 4px' }}>{c.nom}</td><td style={{ padding: '3px 4px', whiteSpace: 'nowrap' }}>{fmtE(c.q.E)}</td>
                <td style={{ padding: '3px 4px', whiteSpace: 'nowrap' }}>{nbs(c.q.sm)}{NB}MPa</td><td style={{ padding: '3px 4px', whiteSpace: 'nowrap' }}>{nbs(c.q.eR * 100)}{NB}%</td></tr>)}</tbody>
            </table>
          </div>}
          {onglet === 'durete' && mesures.length > 0 && <div style={styleBoite}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Mes mesures</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}><tbody>{mesures.map(m => <tr key={m.id} style={{ borderTop: '1px solid #e2e8f0' }}>
              <td style={{ padding: '3px 4px' }}>{m.nom}</td><td style={{ padding: '3px 4px', whiteSpace: 'nowrap', fontWeight: 700, color: m.hors ? '#b91c1c' : KIT.txt }}>{Math.round(m.H)} Shore {m.echelle}{m.hors ? ' ✗' : ''}</td></tr>)}</tbody></table>
          </div>}
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>{onglet === 'traction' ? 'Faites glisser la poignée orange de la traverse vers le haut pour étirer l’éprouvette ; lâchez pour la relâcher.' : 'Faites descendre le duromètre avec la poignée orange jusqu’à le poser sur l’échantillon.'}</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rmat-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .rmat-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .rmat-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .rmat-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .rmat-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .rmat-poignee { cursor: grab; touch-action: none; outline: none; }
        @keyframes rmatp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .rmat-pulse { animation: rmatp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rmat-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Résistance mécanique : courbe de traction, module élastique et dureté</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Étirer une éprouvette jusqu’à la rupture, lire la courbe de traction (module, résistance, ductilité), relier ces propriétés à la transition vitreuse et mesurer une dureté.</div>
      {!enExplore && <div className={`rmat-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'module' ? suiviM : suiviL}/></div>}</div> : null}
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
