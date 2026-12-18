import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import * as M from "./adhModele";
import { Arrachement, Pelage, GraphePelage, Quadrillage, GrapheCuisson, SvgContact, SvgMecanismes, SvgRuptures, SvgTests } from "./AdhScenes";

// ====================================================
// SIM 448 — « Adhérence : mécanismes, tests et rupture adhésive ou cohésive » (BTS Métiers de la chimie, Formulation, chapitre « Adhérence et résistance mécanique »).
//  Référentiel, « Propriétés mécaniques — Adhérence : Pourquoi ça adhère ? » (texte exact) : notions « Mécanismes d’adhésion : ancrage mécanique, diffusion
//  interactions électrostatiques, adsorption » ; « Compétition entre les forces d’adhésion et de cohésion » ; capacités « Améliorer les propriétés d’adhésion
//  d’un produit en intervenant sur sa formulation et sa mise en œuvre (préparation, application, séchage). » ; « Mettre en œuvre différents tests d’adhérence :
//  quadrillage, arrachement, pelage… » ; « Distinguer expérimentalement une rupture cohésive et une rupture adhésive. » ; « Modifier le rapport cohésion/adhésion
//  en intervenant sur la formulation et la mise en œuvre. »
//  Lien avec le mouillage (234) sans le refaire. Notions du manuel de formulation (Antzoulatos, Éduscol), sans texte ni figure recopiés.
//  Notations : A (résistance d’adhésion), C (résistance de cohésion), σ (contrainte de rupture, MPa), F (force, N), S (surface du plot), d (diamètre du plot), γ (énergie ou tension de surface).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 448, CLE = 'adh-guide-v1';
declarerDefis(SIM_ID, [['arr', 'Comparer deux essais d’arrachement'], ['diag', 'Diagnostiquer un défaut d’adhérence']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pelagePts = (Fp, x) => Array.from({ length: Math.max(2, Math.round(x * 120)) }, (_, i) => { const u = i / 120; return { u, F: M.courbePelage(Fp, u) }; });

// démo du parcours : arrachement qui monte jusqu’à la rupture
function DemoArrachement({ cas, etroit, avecFaces = true }) {
  const r = M.rupture(M.resistances(cas)), Fr = M.forcePlot(r.sigma);
  const [t, setT] = useState(reduitMvt() ? 1.2 : 0);
  useEffect(() => {
    if (reduitMvt()) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false; setT(x => { const y = x + dt / 3; if (y >= 1.2) { fin = true; return 1.2; } return y; }); if (!fin) raf = requestAnimationFrame(pas); };
    const id = setTimeout(() => { raf = requestAnimationFrame(pas); }, 600);
    return () => { clearTimeout(id); cancelAnimationFrame(raf); };
  }, []);
  const etat = t >= 1 ? 'rompu' : t > 0 ? 'traction' : 'avant';
  return (<div style={{ display: 'grid', gap: 6 }}>
    <Arrachement sup={cas.sup} etat={etat} F={Math.min(1, t) * Fr} type={r.type} etroit={etroit} avecFaces={avecFaces}/>
    <div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" onClick={() => setT(reduitMvt() ? 1.2 : 0.001)} style={stylePetitBouton(true, BLEU)}>↻ Refaire l’essai</button></div>
  </div>);
}

export function SimulationAdherenceBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviD, noterD] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'contact', titre: 'L’adhésion : un contact intime',
      texte: <>L’<strong>adhésion</strong> est l’ensemble des forces attractives entre un produit (colle, peinture, vernis) et son support. Ces forces n’agissent qu’à très courte distance, moins de 1{NB}nm : le produit doit toucher le support sur toute sa surface. On applique la même peinture sur deux tôles d’acier : l’une propre, l’autre encore grasse et poussiéreuse.</>,
      tache: { type: 'qcm', q: 'Pourquoi la peinture adhère-t-elle mal sur la tôle grasse ?', ordreFixe: true, bonne: 2,
        options: ['La graisse attaque chimiquement la peinture', 'La graisse rend la surface de la tôle beaucoup trop rugueuse', 'Graisse et poussière empêchent le contact intime avec l’acier', 'La tôle grasse est plus froide que la tôle propre'],
        expl: 'Les forces d’adhésion ont une portée inférieure au nanomètre : une couche de graisse ou de poussière, même mince, éloigne la peinture de l’acier. On dégraisse et on dépoussière toujours avant d’appliquer.',
        indice: 'À quelle distance les forces d’adhésion agissent-elles ? Qu’est-ce qui s’intercale entre la peinture et l’acier ?' } },
    { id: 'mouillage', titre: 'Mouiller le support',
      retenirTitre: 'Un contact intime', retenir: <><SvgContact/><ul style={ULS}><li>Support propre, sec, dépoussiéré.</li><li>Le liquide doit mouiller le support pour l’épouser.</li></ul></>,
      texte: <>Le produit liquide a une tension superficielle de {M.GAMMA_COLLE}{NB}mN/m. Énergies de surface des supports : acier propre, au-dessus de 45{NB}mN/m ; polyéthylène (PE), environ 31{NB}mN/m. Un liquide s’étale sur un solide dont l’énergie de surface est supérieure à sa propre tension superficielle (voir la simulation « Mouillage »).</>,
      tache: { type: 'qcm', q: 'Sur le polyéthylène, que se passe-t-il, et que faire ?', ordreFixe: true, bonne: 1,
        options: ['Il s’étale très bien : rien à faire, l’adhésion sera excellente', 'Il perle : traiter la surface (corona, flammage, primaire)', 'Il s’étale, mais il faut le chauffer avant application', 'Il perle : il suffit d’en mettre une couche plus épaisse'],
        expl: 'L’énergie de surface du PE (≈ 31 mN/m) est inférieure à la tension superficielle du liquide (42 mN/m) : le liquide perle et ne touche le PE qu’en partie. Un traitement corona, un flammage ou un primaire augmente l’énergie de surface du PE, qui devient mouillable. Une couche plus épaisse ne change pas le contact à l’interface.',
        indice: 'Comparez l’énergie de surface du PE et la tension superficielle du liquide.' } },
    { id: 'mecanismes', titre: 'Pourquoi ça colle : les mécanismes',
      texte: <>Plusieurs mécanismes expliquent l’adhésion : l’<strong>ancrage mécanique</strong> (le produit durcit dans les aspérités), la <strong>diffusion</strong> (les chaînes de polymère s’interpénètrent), l’<strong>adsorption</strong> (liaisons hydrogène, van der Waals, ou liaisons covalentes avec un agent de couplage) et les <strong>interactions électrostatiques</strong> (rôle souvent mineur). On colle deux tubes en PVC avec une colle à solvant : le solvant ramollit la surface des deux tubes, puis s’évapore.</>,
      tache: { type: 'qcm', q: 'Quel mécanisme explique surtout ce collage ?', ordreFixe: true, bonne: 3,
        options: ['L’ancrage mécanique dans les aspérités du PVC', 'Les interactions électrostatiques entre les tubes', 'La formation de liaisons covalentes avec un silane', 'La diffusion des chaînes d’un tube dans l’autre'],
        expl: 'Le solvant gonfle les deux surfaces : les chaînes de PVC deviennent mobiles et s’interpénètrent, puis le solvant s’évapore et l’interface disparaît presque. C’est la diffusion. L’ancrage mécanique explique plutôt le collage du bois ou du papier, les silanes le collage du verre (adsorption avec liaisons covalentes).',
        indice: 'Que fait le solvant aux deux surfaces de PVC ?' } },
    { id: 'rupture', titre: 'Où l’assemblage a-t-il cédé ?',
      retenirTitre: 'Quatre mécanismes d’adhésion', retenir: <><SvgMecanismes/><ul style={ULS}><li>Ancrage : poncer pour créer une accroche.</li><li>Adsorption : support et produit polaires, agent de couplage.</li></ul></>,
      texte: <>Essai d’<strong>arrachement</strong> : un plot métallique est collé sur le revêtement, puis tiré perpendiculairement jusqu’à la rupture. On regarde ensuite le dessous du plot et le support. Le revêtement entier est parti avec le plot : l’acier est à nu.</>,
      tache: { type: 'qcm', q: 'Quelle est la nature de cette rupture ?', ordreFixe: true, bonne: 0,
        options: ['Adhésive : à l’interface', 'Cohésive : à l’intérieur du revêtement', 'Rupture du support', 'Impossible à dire sans mesurer la force'],
        expl: 'Le revêtement s’est séparé net de l’acier : c’est l’interface qui a cédé, la rupture est adhésive. Une rupture cohésive laisserait du revêtement sur les deux faces ; une rupture du support arracherait un morceau du support. La nature de la rupture s’observe, sans mesure.',
        indice: 'Où se trouve le revêtement après l’essai : sur le plot, sur le support, ou sur les deux ?' } },
    { id: 'arrachement', titre: 'La contrainte d’arrachement',
      retenirTitre: 'Rupture adhésive ou cohésive', retenir: <><SvgRuptures/><ul style={ULS}><li>Adhésive : l’interface cède, un côté reste nu.</li><li>Cohésive : le film cède, il en reste des deux côtés.</li></ul></>,
      texte: <>Pour comparer des essais d’arrachement, on ne retient pas la force seule mais la <strong>contrainte d’arrachement</strong>, la force rapportée à la surface collée du plot :
        <Formule><mi>σ</mi><mo>=</mo><mfrac><mi>F</mi><mi>S</mi></mfrac><mspace width="1em"/><mtext>avec</mtext><mspace width="0.6em"/><mi>S</mi><mo>=</mo><mfrac><mrow><mi>π</mi><mo>×</mo><msup><mi>d</mi><mn>2</mn></msup></mrow><mn>4</mn></mfrac></Formule>
        (1{NB}MPa = 1{NB}N/mm²). On a arraché un plot de 20{NB}mm de diamètre sur un panneau. On refait l’essai sur le même panneau avec un plot <strong>plus large</strong>. Le revêtement est le même : sa contrainte d’arrachement ne change pas.</>,
      tache: { type: 'qcm', q: 'Que devient la force indiquée à la rupture avec le plot plus large ?', ordreFixe: true, bonne: 2,
        options: ['Plus petite : un grand plot cède plus tôt', 'La même : le revêtement ne change pas', 'Plus grande : F croît avec la surface', 'Impossible à prévoir sans l’avoir mesurée'],
        expl: 'La contrainte σ = F / S est une propriété du revêtement collé. Si σ reste la même, F = σ × S augmente avec la surface collée, et la surface varie comme le carré du diamètre. C’est pourquoi on compare les essais par la contrainte (en MPa), jamais par la force seule.',
        indice: 'Si σ = F / S ne change pas et que S augmente, que fait F ?' } },
    { id: 'pelage', titre: 'L’essai de pelage',
      texte: <>Pour un support souple ou un ruban adhésif, on fait un essai de <strong>pelage</strong> : on décolle une bande de largeur connue à vitesse et angle fixés, en mesurant la force. La force se stabilise sur un plateau ; on exprime le résultat en newtons par centimètre de largeur (force du plateau divisée par la largeur). On pèle deux rubans collés de la même façon sur le même support : le ruban A fait 25{NB}mm de large, le ruban B 50{NB}mm. Le plateau de force est le même pour les deux, environ 11{NB}N.</>,
      tache: { type: 'qcm', q: 'Lequel adhère le mieux au support ?', ordreFixe: true, bonne: 0,
        options: ['Le ruban A, plus étroit pour la même force', 'Le ruban B, car il est plus large', 'Les deux pareils : la force mesurée est la même', 'On ne peut pas comparer ces deux rubans'],
        expl: 'Le résultat est la force par largeur de bande. Avec la même force, la bande la plus étroite a la plus grande résistance au pelage : le ruban A. Comparer deux rubans n’a de sens qu’au même angle, à la même vitesse et sur le même support, et en rapportant la force à la largeur.',
        indice: 'Le résultat s’exprime en newtons par centimètre : une même force sur une largeur plus petite donne-t-elle plus ou moins de N/cm ?' } },
    { id: 'quadrillage', titre: 'L’essai de quadrillage',
      retenirTitre: 'Trois tests d’adhérence', retenir: <><SvgTests/><ul style={ULS}><li>On note toujours la valeur et la nature de la rupture.</li><li>Mêmes conditions (angle, vitesse, épaisseur, séchage) pour comparer.</li></ul></>,
      texte: <>Sur une peinture sèche, on trace au cutter un quadrillage qui traverse le film jusqu’au support, on applique un ruban adhésif normalisé puis on l’arrache d’un coup sec. On classe le résultat de 0 (aucun carré détaché) à 5 (plus de 65{NB}% détachés) : plus la classe est élevée, plus il est parti de carrés. Le panneau représenté est de classe 3. Un second panneau, préparé autrement, est de classe 1.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 2,
        options: ['Les deux adhèrent pareil : c’est le même ruban', 'La classe ne dit rien sur l’adhérence', 'Le second adhère mieux : moins de carrés partis', 'Le second adhère moins bien : sa classe est la plus petite des deux'],
        expl: 'Une classe basse veut dire peu de carrés détachés : l’adhérence est meilleure. Le quadrillage est rapide et ne demande qu’un cutter et un ruban : un bon test de contrôle sur chantier ou en fabrication, mais il classe sans donner de valeur en MPa.',
        indice: 'La classe 0 correspond à aucun carré détaché : est-ce une bonne ou une mauvaise adhérence ?' } },
    { id: 'cuisson', titre: 'Cuire plus : plus de cohésion, moins d’adhésion',
      texte: <>Un vernis est cuit (réticulé) au four. Plus la cuisson est longue ou chaude, plus le film est réticulé : sa <strong>cohésion</strong> augmente. Mais ses chaînes, moins mobiles, s’accrochent moins au support : l’<strong>adhésion</strong> diminue. Un lot a été cuit deux fois trop longtemps.</>,
      tache: { type: 'qcm', q: 'À l’arrachement, quelle rupture attendre pour ce lot trop cuit ?', ordreFixe: true, bonne: 3,
        options: ['Cohésive, à une contrainte plus élevée qu’avant', 'Cohésive, car le film est devenu mou', 'Dans le support, car il a chauffé', 'Adhésive, sous une contrainte plus faible'],
        expl: 'La cohésion a encore augmenté, l’adhésion a baissé : l’interface devient le maillon faible. La rupture est adhésive, sous une contrainte plus faible. À l’inverse, une cuisson trop courte laisse un film mou : rupture cohésive.',
        indice: 'Après la sur-cuisson, lequel est le plus faible : l’adhésion ou la cohésion ?' } },
    { id: 'plastifiant', titre: 'Le plastifiant et la cohésion',
      retenirTitre: 'Adhésion contre cohésion', retenir: <><GrapheCuisson carte/><ul style={ULS}><li>Le maillon le plus faible cède : il fixe la nature de la rupture.</li><li>Cuisson, plastifiant, charges : changent le rapport cohésion / adhésion.</li></ul></>,
      texte: <>On a ajouté 25{NB}% de plastifiant à un mastic pour le rendre plus souple. À l’arrachement, il cède à 3{NB}MPa au lieu de 8{NB}MPa, avec du mastic sur le plot <strong>et</strong> sur le support.</>,
      tache: { type: 'qcm', q: 'Que conclure, et que faire ?', ordreFixe: true, bonne: 1,
        options: ['Rupture adhésive : dégraisser mieux le support', 'Cohésive : réduire le plastifiant', 'Rupture du support : changer de support', 'Rupture adhésive : poncer le support plus fort'],
        expl: 'Du mastic des deux côtés : la rupture est cohésive, c’est le film qui est trop faible. Le plastifiant diminue la cohésion : on en met moins, ou on renforce le film (réticulation, charges). Préparer davantage le support ne servirait à rien : l’interface n’a pas cédé.',
        indice: 'Où reste le mastic ? Qu’est-ce qui a donc cédé ?' } },
    { id: 'diagnostic', titre: 'Résoudre un problème de décollement',
      texte: <>Réclamation d’un client : une peinture se décolle d’une tôle d’acier par plaques entières, et le métal apparaît propre et brillant sous les écailles. Au laboratoire, l’arrachement donne 1,5{NB}MPa (au lieu de 8{NB}MPa habituellement), rupture adhésive.</>,
      tache: { type: 'qcm', q: 'Quelle action proposer en priorité ?', ordreFixe: true, bonne: 2,
        options: ['Ajouter du plastifiant pour rendre le film plus souple', 'Allonger la cuisson pour durcir le film', 'Dégraisser et poncer (ou sabler) la tôle', 'Augmenter fortement l’épaisseur de peinture'],
        expl: 'Rupture adhésive, métal propre sous les écailles, contrainte très basse : l’interface est en cause. On améliore la préparation : dégraissage, ponçage ou sablage (ancrage), éventuellement un primaire d’adhérence. Plastifiant et sur-cuisson diminueraient encore la tenue ; l’épaisseur ne change pas l’interface.',
        indice: 'La rupture est adhésive : faut-il agir sur le film ou sur l’interface ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez expliquer l’adhésion (contact intime, mouillage, ancrage, diffusion, adsorption, interactions électrostatiques), mettre en œuvre et exploiter les essais d’arrachement, de pelage et de quadrillage, distinguer une rupture adhésive d’une rupture cohésive et agir sur la préparation, la cuisson ou la formule pour modifier le rapport cohésion / adhésion. En exploration, changez le support et la formule, puis pelez, arrachez ou quadrillez.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ sup: 'acier', prep: 'poncé', cuisson: 'normale', plast: 0, test: 'pelage' });
  const [x, setX] = useState(0), [ptsMax, setPtsMax] = useState(0), [arr, setArr] = useState({ t: 0, joue: false }), [quad, setQuad] = useState('quadrille'), [touche, setTouche] = useState(false);
  const { sup, prep, cuisson, plast, test } = R;
  const res = M.resistances({ sup, prep, cuisson, plast }), rup = M.rupture(res), Fp = M.pelage(res) * 2.5, Fr = M.forcePlot(rup.sigma);
  const reinit = () => { setX(0); setPtsMax(0); setArr({ t: 0, joue: false }); setQuad('quadrille'); };
  const regler = o => { setTouche(true); setR(v => ({ ...v, ...o })); reinit(); };
  useEffect(() => {
    if (!arr.joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false; setArr(a => { const y = a.t + dt / 3; if (y >= 1) { fin = true; return { t: 1, joue: false }; } return { ...a, t: y }; }); if (!fin) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [arr.joue]);
  const tirer = () => { setTouche(true); if (reduitMvt()) setArr({ t: 1, joue: false }); else setArr({ t: 0.001, joue: true }); };
  const selectChamp = (titre, cle, opts) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;
  const Fpel = M.courbePelage(Fp, x);
  const barre = (nom, v, c, faible) => <div key={nom} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 70px', alignItems: 'center', gap: 6, fontSize: 13.5, color: KIT.txt }}>
    <span style={{ fontWeight: faible ? 700 : 500 }}>{nom}</span>
    <span style={{ height: 14, borderRadius: 7, background: '#f1f5f9', position: 'relative', overflow: 'hidden' }}><span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, v / 12 * 100)}%`, background: c, opacity: faible ? 1 : 0.55 }}/></span>
    <strong style={{ textAlign: 'right', color: faible ? '#b91c1c' : KIT.txt }}>{v > 50 ? '> 50 MPa' : `${nb(v, 1)} MPa`}</strong></div>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('arr'), [defi, setDefi] = useState(null);
  // défi « comparer deux essais » : même plot (la force décide) ou même force (la surface décide) ; réponse par comparaison, sans calcul
  const tirageEssais = r => {
    const choisir = t => t[Math.floor(r() * t.length) % t.length];
    const type = r() < 0.5 ? 'force' : 'plot';
    let A, B;
    if (type === 'force') { const Fa = choisir([900, 1200, 1500, 1800]), Fb = choisir([1200, 1500, 1800, 2100, 2400].filter(v => Math.abs(v - Fa) >= 300)); A = { d: 20, F: Fa }; B = { d: 20, F: Fb }; }
    else { const da = choisir([10, 15, 20, 25]), db = choisir([10, 15, 20, 25, 30].filter(v => v !== da)); A = { d: da, F: 1500 }; B = { d: db, F: 1500 }; }
    const bonne = type === 'force' ? (A.F > B.F ? 'A' : 'B') : (A.d < B.d ? 'A' : 'B');
    return { type, A, B, bonne };
  };
  const nouveauDefi = t => { const r = M.hasard(); const d = t === 'arr' ? tirageEssais(r) : M.tirageDiagnostic(r);
    let opts = null; if (t === 'diag') { const autres = Object.keys(M.REMEDES).filter(k => k !== d.bonne).sort((a, b) => Math.sin(a.length * 7 + r() * 9) - Math.sin(b.length * 7 + r() * 9)).slice(0, 3); opts = [d.bonne, ...autres].sort(() => r() - 0.5); }
    setDefi({ genre: t, d, opts, rep: '', choix: null, verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d;
    if (defi.genre === 'arr') {
      const ok = defi.choix === d.bonne;
      const regle = d.type === 'force' ? 'Même plot, donc même surface collée : la plus grande force à la rupture donne la plus grande contrainte σ = F / S.' : 'Même force à la rupture : σ = F / S est la plus grande sur la plus petite surface, donc avec le plus petit plot.';
      const msg = ok ? `✓ Juste : l’essai ${d.bonne} a la plus grande contrainte d’arrachement.` : defi.choix == null ? 'Choisissez un essai.' : regle;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterA(ok); return;
    }
    const ok = defi.choix === d.bonne;
    const r2 = M.rupture(M.resistances(d.cas));
    const msg = ok ? '✓ Bon diagnostic.' : defi.choix == null ? 'Choisissez une action.' : `Regardez la nature de la rupture (${M.NOM_RUPTURE[r2.type]}) et les conditions de fabrication : quel maillon a cédé ?`;
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterD(ok);
  };
  const dc = defi ? defi.d : null;
  const NOMS_CAS = c => `${M.SUPPORTS[c.sup].nom} ${M.PREPARATIONS[c.prep].nom} ; cuisson ${M.CUISSONS[c.cuisson].nom} ; plastifiant ${Math.round(100 * c.plast)} %`;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['arr', 'Arrachement'], ['diag', 'Diagnostic']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'arr' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : comparer deux essais d’arrachement</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On a arraché deux plots collés avec le même revêtement. Les valeurs sont dans le tableau. Quel essai donne la plus grande <strong>contrainte d’arrachement</strong> ? Comparez, sans chercher de valeur exacte.</div>
      <div role="radiogroup" style={{ display: 'grid', gap: 6 }}>{[['A', 'Essai A'], ['B', 'Essai B'], ['=', 'La même contrainte dans les deux essais']].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => majDefi({ choix: k })} style={{ ...stylePetitBouton(defi.choix === k, BLEU), textAlign: 'left', minHeight: 44, whiteSpace: 'normal' }}>{l}</button>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>σ = <Frac haut="F" bas="S"/> : regardez ce qui change entre les deux essais, la force F ou la surface S du plot (plus le diamètre est grand, plus la surface est grande).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : diagnostiquer un défaut</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Fabrication : {NOMS_CAS(dc.cas)}. L’essai d’arrachement donne <strong>{nb(M.rupture(M.resistances(dc.cas)).sigma, 1)}{NB}MPa</strong> (habituellement 8{NB}MPa sur acier) ; regardez les faces. Quelle action proposer ?</div>
      <div role="radiogroup" style={{ display: 'grid', gap: 6 }}>{defi.opts.map(k => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => majDefi({ choix: k })} style={{ ...stylePetitBouton(defi.choix === k, BLEU), textAlign: 'left', minHeight: 44, whiteSpace: 'normal' }}>{M.REMEDES[k]}</button>)}</div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Rupture adhésive : agir sur l’interface (préparation, mouillage, cuisson). Rupture cohésive : agir sur le film (cuisson, plastifiant). Rupture du support : le revêtement n’est pas en cause.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.choix != null} key={defi.msg}>
      {defi.genre === 'arr' ? <>{dc.type === 'force' ? 'Les deux plots ont le même diamètre : la surface collée est la même, la plus grande force à la rupture donne donc la plus grande contrainte' : 'La force à la rupture est la même : la contrainte σ = F / S est la plus grande sur la plus petite surface, donc avec le plus petit plot'} : <strong>essai {dc.bonne}</strong>.</>
        : <>Rupture {M.NOM_RUPTURE[M.rupture(M.resistances(dc.cas)).type]} : <strong>{M.REMEDES[dc.bonne]}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'arr'
    ? <div style={styleBoite}><table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 15, color: KIT.txt }}>
        <caption style={{ textAlign: 'left', fontWeight: 700, paddingBottom: 6 }}>Deux essais d’arrachement, même revêtement</caption>
        <thead><tr>{['', 'Diamètre du plot', 'Force à la rupture'].map(h => <th key={h} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: `2px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
        <tbody>{[['Essai A', dc.A], ['Essai B', dc.B]].map(([n, e]) => <tr key={n}><th scope="row" style={{ textAlign: 'left', padding: '8px', borderBottom: `1px solid ${KIT.bord}` }}>{n}</th><td style={{ padding: '8px', borderBottom: `1px solid ${KIT.bord}` }}>{e.d}{NB}mm</td><td style={{ padding: '8px', borderBottom: `1px solid ${KIT.bord}` }}>{e.F}{NB}N</td></tr>)}</tbody>
      </table></div>
    : <Arrachement key={dc.id} sup={dc.cas.sup} etat="rompu" F={M.forcePlot(M.rupture(M.resistances(dc.cas)).sigma)} type={M.rupture(M.resistances(dc.cas)).type} etroit={etroit} titre="Après l’essai d’arrachement"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle du maillon faible</strong> : l’assemblage est décrit par trois résistances (adhésion A, cohésion C, support S) ; le plus faible cède et fixe la nature de la rupture. C’est une simplification : en réalité, les ruptures sont souvent mixtes (en partie adhésives, en partie cohésives) et dépendent de la vitesse et de la température de l’essai.</li>
      <li><strong>Valeurs</strong> : toutes fictives (ordres de grandeur : quelques MPa pour une peinture à l’arrachement, quelques N/cm pour un ruban au pelage, 2 à 3 MPa pour la cohésion d’un béton). Énergies de surface : polyéthylène ≈ 31 mN/m, métaux propres et verre bien plus (valeurs usuelles).</li>
      <li><strong>Effets</strong> (qualitatifs, d’après le référentiel et le manuel de formulation) : propreté et contact intime, mouillage, ancrage par ponçage, primaire ou traitement corona ; cuisson qui renforce la cohésion et diminue l’adhésion au-delà d’un optimum ; plastifiant qui diminue la cohésion. Leurs coefficients dans la simulation sont choisis.</li>
      <li><strong>Essais</strong> : quadrillage classé de 0 à 5 comme l’échelle normalisée, avec des seuils fictifs ; pelage à 90° d’un ruban de 25 mm ; plot de 20 mm à l’arrachement ; dans le défi, plots de 10 à 30 mm.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Sur polyéthylène, passez de « dégraissé et poncé » à « primaire ou corona » : que deviennent le pelage et la classe de quadrillage ?</li>
        <li>Sur acier, augmentez le plastifiant : à partir de quand la rupture devient-elle cohésive ?</li>
        <li>Sur béton bien préparé, pourquoi l’arrachement ne dépasse-t-il pas 2,2 MPa ?</li>
        <li>Comparez les trois cuissons : nature de la rupture et contrainte.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Adhésion : contact intime, mouillage, puis ancrage, diffusion, adsorption, interactions électrostatiques.</li>
        <li>Rupture adhésive : agir sur l’interface ; rupture cohésive : agir sur le film.</li>
        <li>Arrachement : σ = frac(F|S) en MPa ; pelage : force par largeur ; quadrillage : classe 0 à 5.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'contact') return <SvgContact/>;
    if (idE === 'mouillage') return <DemoArrachement key="g-pe" cas={{ sup: 'pe', prep: 'poncé', cuisson: 'normale', plast: 0 }} etroit={etroit} avecFaces={false}/>;
    if (idE === 'mecanismes') return <SvgMecanismes/>;
    if (idE === 'rupture') return <DemoArrachement key="g-ad" cas={{ sup: 'acier', prep: 'degraisse', cuisson: 'sur', plast: 0 }} etroit={etroit}/>;
    if (idE === 'arrachement') return <Arrachement sup="acier" etat="traction" F={M.PARC_F} etroit={etroit} titre="Au moment de la rupture"/>;
    if (idE === 'pelage') return <div style={{ display: 'grid', gap: 8 }}><Pelage sup="acier" x={0.55} F={11} etroit={etroit}/><GraphePelage pts={pelagePts(11, 0.9)} etroit={etroit}/></div>;
    if (idE === 'quadrillage') return <Quadrillage classe={3} etroit={etroit}/>;
    if (idE === 'cuisson') return <GrapheCuisson cuisson="sur" etroit={etroit}/>;
    if (idE === 'plastifiant') return <DemoArrachement key="g-pl" cas={{ sup: 'acier', prep: 'poncé', cuisson: 'normale', plast: 0.25 }} etroit={etroit}/>;
    if (idE === 'diagnostic') return <DemoArrachement key="g-di" cas={{ sup: 'acier', prep: 'gras', cuisson: 'normale', plast: 0 }} etroit={etroit}/>;
    return <SvgRuptures/>;
  };

  const exploration = (
    <div className="adh-ex">
      <div className="adh-duo">
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 6px' }}>
            {[['pelage', 'Pelage'], ['arrachement', 'Arrachement'], ['quadrillage', 'Quadrillage']].map(([t, l]) => <button key={t} type="button" aria-pressed={test === t} onClick={() => { setR(v => ({ ...v, test: t })); reinit(); }} style={stylePetitBouton(test === t, BLEU)}>{l}</button>)}
          </div>
          {test === 'pelage' && <><Pelage sup={sup} x={x} F={Fpel} type={rup.type} etroit={etroit} invite={!touche} onX={v => { setTouche(true); setX(v); setPtsMax(m => Math.max(m, v)); }}/>
            <GraphePelage pts={pelagePts(Fp, ptsMax)} Fmax={Math.max(10, Math.ceil(Fp * 1.3 / 5) * 5)} etroit={etroit}/></>}
          {test === 'arrachement' && <><Arrachement sup={sup} etat={arr.t >= 1 ? 'rompu' : arr.t > 0 ? 'traction' : 'avant'} F={Math.min(1, arr.t) * Fr} type={rup.type} etroit={etroit}/>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6 }}><button type="button" onClick={tirer} style={styleBouton(true, BLEU)}>{arr.t >= 1 ? '↻ Nouveau plot' : '▶ Tirer sur le plot'}</button></div></>}
          {test === 'quadrillage' && <><Quadrillage classe={M.classeQuadrillage(res)} etape={quad} sup={sup} etroit={etroit}/>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 6, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => { setTouche(true); setQuad('ruban'); }} disabled={quad !== 'quadrille'} style={stylePetitBouton(quad === 'quadrille', BLEU)}>Appliquer le ruban</button>
              <button type="button" onClick={() => setQuad('arrache')} disabled={quad !== 'ruban'} style={stylePetitBouton(quad === 'ruban', BLEU)}>Arracher le ruban</button>
              <button type="button" onClick={() => setQuad('quadrille')} style={stylePetitBouton(false)}>Recommencer</button>
            </div></>}
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={styleBoite}>
            {selectChamp('Support', 'sup', M.ORDRE_SUPPORTS.map(k => [k, M.SUPPORTS[k].nom]))}
            {selectChamp('Préparation du support', 'prep', M.ORDRE_PREP.map(k => [k, M.PREPARATIONS[k].nom]))}
            {selectChamp('Cuisson (séchage)', 'cuisson', M.ORDRE_CUISSON.map(k => [k, M.CUISSONS[k].nom]))}
            {selectChamp('Plastifiant dans la formule', 'plast', [[0, 'aucun'], [0.1, '10 %'], [0.25, '25 %']])}
          </div>
          <div role="status" style={{ ...styleBoite, display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Le maillon le plus faible cède</div>
            {barre('adhésion', res.A, '#0369a1', rup.type === 'adhesive')}{barre('cohésion', res.C, '#ea580c', rup.type === 'cohesive')}{barre('support', res.S, '#78716c', rup.type === 'support')}
            <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Rupture prévue : <strong style={{ color: KIT.txt }}>{M.NOM_RUPTURE[rup.type]}</strong>, vers {nb(rup.sigma, 1)}{NB}MPa (valeurs fictives).</div>
          </div>
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Tirez la poignée orange du dynamomètre vers la droite pour peler le ruban.</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .adh-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .adh-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .adh-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .adh-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .adh-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .adh-poignee { cursor: grab; touch-action: none; outline: none; } .adh-poignee:focus-visible .adh-anneau { stroke: #0f172a; stroke-width: 3; }
        @keyframes adhp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .adh-pulse { animation: adhp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .adh-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Adhérence : mécanismes, tests et rupture adhésive ou cohésive</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comprendre pourquoi un produit adhère, le tester (quadrillage, arrachement, pelage), lire la rupture et corriger la formule ou la mise en œuvre.</div>
      {!enExplore && <div className={`adh-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'arr' ? suiviA : suiviD}/></div>}</div> : null}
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
