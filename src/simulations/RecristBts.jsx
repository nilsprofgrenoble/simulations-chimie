import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./brecModele";
import { Erlen, GrapheSol, Kofler, SvgPrecipitation, SvgFiltrationChaud, SvgBuchner, SvgCristalliseur, SvgLentRapide, SvgBonSolvant, SvgVolumeMin, SvgRendement } from "./BrecScenes";

// ====================================================
// SIM 447 — « Recristallisation : choisir le solvant et purifier » (BTS Métiers de la chimie, Synthèse, chapitre « Protocoles »).
//  Référentiel (texte exact) — « Comment choisir un solvant ? » : notions « Miscibilité, solubilité, cristallisation » ; « Précipitation, influence de
//  différents facteurs » ; capacités « Recenser les données physicochimiques d’un solvant afin de choisir celui qui est le mieux adapté à : […]
//  - la purification d’une espèce chimique ; » ; « Choisir des conditions expérimentales pour isoler une espèce chimique par précipitation. » ;
//  « Adapter la nature et la quantité d’un solvant pour minimiser les impacts environnementaux. »
//  — « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? » : notions « Recristallisation » ;
//  « Cristallisation : contrôle du refroidissement et de l’agitation » ; capacités « En respectant les règles de sécurité, proposer et mettre en œuvre,
//  à l’aide de données physicochimiques, un protocole : […] - de recristallisation ; » ; « Adapter un protocole de purification d’un solide pour
//  proposer une opération de cristallisation à l’échelle industrielle. »
//  — « Comment choisir une technique d’analyse ? » : « contrôler la pureté du produit synthétisé. »
//  Plus poussée que la 1STL 367 (produit fictif) : acide benzoïque réel, courbe de solubilité tabulée, volume minimal, pertes, rendement, lavage,
//  vitesse de refroidissement, contrôle de pureté au banc Kofler, passage à l’échelle industrielle.
//  Notations : s (solubilité, g/L), T (°C), V (volume de solvant, mL), m (masse, g), η (rendement de recristallisation).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 447, CLE = 'brec-guide-v1';
declarerDefis(SIM_ID, [['volume', 'Volume minimal de solvant'], ['rendement', 'Masse de cristaux ou rendement']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const VMIN = M.parcV(), V0 = M.PARC_V, DISS = M.parcDissous(), ETA = 100 * M.parcRendement();
const td = { padding: '3px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' };
const FUS_BRUT = M.fusion(M.W_BRUT), FUS_PUR = M.fusion(M.purete({ V: V0 }).w);

// refroidissement animé (démo du parcours) : de 100 °C à Tf en DUREE s
function useRefroidir(Tf = 0, duree = 10, auto = true) {
  const [T, setT] = useState(100), [joue, setJoue] = useState(false);
  useEffect(() => {
    if (!auto || reduitMvt()) return undefined;
    const id = setTimeout(() => setJoue(true), 700); return () => clearTimeout(id);
  }, [auto]);
  useEffect(() => {
    if (!joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fini = false;
      setT(x => { const y = x - dt * (100 - Tf) / duree; if (y <= Tf) { fini = true; return Tf; } return y; });
      if (fini) setJoue(false); else raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [joue, Tf, duree]);
  return { T, joue, setJoue, rejouer: () => { setT(100); setJoue(true); } };
}
function DemoRefroidir({ etroit, rapide = false, Tf = 0, avecGraphe = true }) {
  const R = useRefroidir(Tf, rapide ? 5 : 11), T = Math.round(R.T);
  return (<div style={{ display: 'grid', gap: 8 }}>
    <Erlen T={T} V={V0} filtre rapide={rapide} bain={T >= 90 ? 'plaque' : rapide ? 'glace' : 'air'} etroit={etroit} ta={(100 - R.T) / 7}/>
    {avecGraphe && !etroit && <GrapheSol point={{ T: R.T, c: 1000 * M.M_ACIDE / V0 }} etroit={etroit}/>}
    <div style={{ display: 'flex', justifyContent: 'center' }}>{R.joue ? <button type="button" onClick={() => R.setJoue(false)} style={stylePetitBouton(false)}><Pic n="pause"/>Pause</button>
      : <button type="button" onClick={R.rejouer} style={stylePetitBouton(true, BLEU)}>↻ Refroidir depuis 100 °C</button>}</div>
  </div>);
}

// une étape du protocole dans l’exploration (n : numéro ; courante : étape en cours)
function Etape({ n, courante, titre, fait, children, aide }) {
  return (
    <div style={{ border: `1.5px solid ${n === courante ? '#f59e0b' : '#e2e8f0'}`, background: n === courante ? '#fffbeb' : '#fff', borderRadius: 10, padding: '8px 10px', opacity: n > courante ? 0.6 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 12, background: fait ? '#15803d' : n === courante ? '#f59e0b' : '#cbd5e1', color: '#fff', fontSize: 13 }}>{fait ? '✓' : n}</span>{titre}
      </div>
      {n <= courante && aide && <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '4px 0 0 32px', lineHeight: 1.45 }}>{aide}</div>}
      {n <= courante && children && <div style={{ margin: '6px 0 0 32px' }}>{children}</div>}
    </div>);
}

export function SimulationRecristBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviV, noterV] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'precipiter', titre: 'Isoler l’acide benzoïque par précipitation',
      texte: <>Une synthèse a donné une solution aqueuse d’ions benzoate C<sub>6</sub>H<sub>5</sub>COO<sup>−</sup> (forme basique, très soluble). L’acide benzoïque C<sub>6</sub>H<sub>5</sub>COOH (pK<sub>A</sub> = 4,2) est, lui, <strong>peu soluble dans l’eau froide</strong>. On veut le récupérer à l’état solide.</>,
      tache: { type: 'qcm', q: 'Quelles conditions choisir pour le faire précipiter le plus complètement ?', ordreFixe: true, bonne: 1,
        options: ['Ajouter de la soude jusqu’à pH 12, puis chauffer', 'Acidifier vers pH 2, puis refroidir dans la glace', 'Acidifier jusqu’à pH 5 exactement, en gardant le mélange à 80 °C', 'Ajouter beaucoup d’eau pour diluer les ions benzoate'],
        expl: 'À pH 2, bien en dessous du pKA (4,2), c’est la forme acide, peu soluble, qui prédomine : elle précipite. Le froid diminue encore sa solubilité (1,7 g/L à 0 °C contre 56 g/L à 100 °C). À pH 12, on garderait les ions benzoate dissous ; à pH 5, une partie resterait sous forme d’ions ; diluer redissout le solide.',
        indice: 'Quelle forme prédomine quand pH < pKA ? Et la solubilité augmente-t-elle ou diminue-t-elle quand on refroidit ?' } },
    { id: 'solvant', titre: 'Choisir le solvant de recristallisation',
      retenirTitre: 'Isoler par précipitation', retenir: <><SvgPrecipitation carte/><ul style={ULS}><li>On se place dans le domaine de la forme la moins soluble (ici pH &lt; pK<sub>A</sub>).</li><li>On refroidit pour diminuer la solubilité.</li></ul></>,
      texte: <>Le solide obtenu (le <strong>brut</strong>, 5,00{NB}g) contient 4,50{NB}g d’acide benzoïque, 0,30{NB}g d’une impureté très soluble dans l’eau et 0,20{NB}g de grains insolubles. Données (acide benzoïque) :
        <div style={{ overflowX: 'auto', marginTop: 6 }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, margin: '0 auto' }}><thead><tr><th style={td}>solvant</th><th style={td}>à froid</th><th style={td}>à chaud</th><th style={td}>remarques</th></tr></thead><tbody>
          <tr><td style={td}>eau</td><td style={td}>1,7 g/L (0 °C)</td><td style={td}>56 g/L (100 °C)</td><td style={td}>ininflammable, non toxique</td></tr>
          <tr><td style={td}>éthanol</td><td style={td}>≈ 400 g/L (20 °C)</td><td style={td}>encore plus</td><td style={td}>inflammable</td></tr>
          <tr><td style={td}>éthoxyéthane</td><td style={td}>≈ 300 g/L (20 °C)</td><td style={td}>bout à 35 °C</td><td style={td}>très inflammable</td></tr>
        </tbody></table></div></>,
      tache: { type: 'qcm', q: 'Quel solvant choisir pour recristalliser l’acide benzoïque ?', ordreFixe: true, bonne: 0,
        options: ['L’eau', 'L’éthanol, car il dissout beaucoup d’acide', 'L’éthoxyéthane, car il s’évapore vite', 'Un mélange d’éthanol et d’éthoxyéthane'],
        expl: 'Un bon solvant de recristallisation dissout beaucoup le produit à chaud et peu à froid : c’est le cas de l’eau (56 g/L à 100 °C, 1,7 g/L à 0 °C). L’éthanol et l’éthoxyéthane le dissolvent fortement même à froid : presque rien ne recristalliserait. L’eau est en plus ininflammable et sans danger pour l’environnement.',
        indice: 'Que doit faire le produit à chaud, puis à froid, pour qu’on récupère des cristaux ?' } },
    { id: 'volume', titre: 'Le volume minimal d’eau bouillante',
      retenirTitre: 'Choisir le solvant', retenir: <><SvgBonSolvant/><ul style={ULS}><li>Le produit : très soluble à chaud, peu soluble à froid.</li><li>Les impuretés : très solubles (restent dans l’eau mère) ou insolubles (filtrées à chaud).</li></ul></>,
      texte: <>La courbe donne la solubilité s de l’acide benzoïque dans l’eau (points : valeurs tabulées). On dissout les 4,50{NB}g d’acide dans le <strong>volume minimal</strong> d’eau à l’ébullition (100{NB}°C) :
        <Formule><mi>V</mi><mo>=</mo><mfrac><mi>m</mi><mrow><mi>s</mi><mo>(</mo><mn>100</mn><mo>°C</mo><mo>)</mo></mrow></mfrac></Formule></>,
      tache: { type: 'num', q: 'Quel volume minimal d’eau bouillante faut-il ? (en mL)', unite: 'mL', vrai: VMIN, tol: 0.06, affiche: v => nb(v, 0), cs: 2, carnet: 'V minimal',
        calcul: ['Lecture : s(100 °C) ≈ 56 g/L.', 'V = frac(m|s) = frac(4,50 g|56 g/L) ≈ 0,080 L = 80 mL.'],
        pieges: [[1000 * 5.0 / 56.31, 'Seul l’acide benzoïque doit être dissous (4,50 g) : l’impureté soluble se dissout de toute façon et les grains ne se dissolvent pas.', 0.02], [1000 * M.M_ACIDE / 1.7, 'C’est la solubilité à froid : on dissout à chaud.', 0.05], [M.M_ACIDE / 56.31, 'Le résultat est en litres : convertissez en mL.', 0.05]],
        expl: 'V = frac(4,50|56) ≈ 0,080 L = 80 mL d’eau bouillante. En pratique, on ajoute l’eau bouillante peu à peu jusqu’à dissolution.', indice: 'Lisez s à 100 °C sur la courbe, puis V = m / s ; le résultat est en litres.' } },
    { id: 'chaud', titre: 'Retirer les grains insolubles',
      retenirTitre: 'Volume minimal de solvant', retenir: <><SvgVolumeMin/><ul style={ULS}><li>Dissoudre à l’ébullition dans le moins de solvant possible.</li><li>Moins de solvant : moins de produit perdu et moins de déchets.</li></ul></>,
      texte: <>Dans 80{NB}mL d’eau bouillante, l’acide benzoïque et l’impureté soluble sont dissous ; les grains insolubles restent au fond. On les retire par filtration sur filtre plissé.</>,
      tache: { type: 'qcm', q: 'Pourquoi faut-il filtrer à chaud, avec un entonnoir préchauffé ?', ordreFixe: true, bonne: 2,
        options: ['Pour que l’impureté soluble reste sur le filtre', 'Pour stériliser le filtre et l’entonnoir avant usage', 'Sinon l’acide cristallise dans l’entonnoir', 'Pour évaporer l’eau'],
        expl: 'La solution est saturée ou presque à 100 °C : si elle refroidit dans l’entonnoir, l’acide benzoïque y cristallise et bouche le filtre, avec une perte de produit. L’impureté soluble passe dans le filtrat ; seuls les grains insolubles restent sur le filtre.',
        indice: 'Que se passe-t-il pour une solution presque saturée à chaud qui refroidit ?' } },
    { id: 'refroidir', titre: 'Refroidir : les cristaux apparaissent',
      texte: <>On laisse refroidir lentement le filtrat (80{NB}mL), puis on le place dans un bain d’eau glacée à 0{NB}°C. Des cristaux d’acide benzoïque se forment ; une partie de l’acide reste dissoute dans l’<strong>eau mère</strong> : sa concentration est la solubilité à 0{NB}°C, s(0{NB}°C) = 1,7{NB}g/L.</>,
      tache: { type: 'num', q: 'Quelle masse d’acide reste dissoute à 0 °C ? (en g)', unite: 'g', vrai: DISS, tol: 0.06, affiche: v => nb(v, 2), cs: 2, carnet: 'm dissoute à 0 °C',
        calcul: ['m = s(0 °C) × V = 1,7 g/L × 0,080 L.', '≈ 0,14 g d’acide benzoïque restent dans l’eau mère.'],
        pieges: [[1.7 * 80, 'Le volume doit être en litres : 80 mL = 0,080 L.', 0.02], [56.31 * 0.08, 'C’est la masse dissoute à 100 °C : à 0 °C, utilisez s(0 °C).', 0.03], [M.M_ACIDE - DISS, 'C’est la masse de cristaux : on demande la masse restée dissoute.', 0.03]],
        expl: 'm = 1,7 × 0,080 ≈ 0,14 g reste dissoute : cette masse est perdue avec l’eau mère.', indice: 'm = s × V, avec V en litres.' } },
    { id: 'rendement', titre: 'Le rendement de la recristallisation',
      texte: <>Masse d’acide au départ : 4,50{NB}g ; masse restée dissoute à 0{NB}°C : 0,14{NB}g. On suppose qu’on ne perd rien d’autre (filtration, lavage, transvasements).</>,
      tache: { type: 'num', q: 'Quel est le rendement de la recristallisation ? (en %)', unite: '%', vrai: ETA, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'η',
        calcul: ['m(cristaux) = 4,50 − 0,14 = 4,36 g.', 'η = frac(m(cristaux)|m(départ)) = frac(4,36|4,50) ≈ 0,97, soit 97 %.'],
        pieges: [[100 * DISS / M.M_ACIDE, 'C’est la part perdue : le rendement est la part récupérée.', 0.05], [100 * (M.M_ACIDE - DISS) / M.M_BRUT, 'Le rendement se calcule par rapport à l’acide benzoïque présent (4,50 g), pas au brut.', 0.01]],
        expl: 'η = frac(4,36|4,50) ≈ 97 % : un maximum théorique ; en pratique, les transvasements, la filtration et le lavage font perdre davantage.', indice: 'Masse de cristaux = masse de départ − masse dissoute ; η = masse de cristaux / masse de départ.' } },
    { id: 'trop', titre: 'Et avec trop d’eau ?',
      texte: <>Un élève dissout les 4,50{NB}g dans 150{NB}mL d’eau bouillante (au lieu de 80{NB}mL) et ne refroidit qu’à 20{NB}°C, où s ≈ 2,9{NB}g/L.</>,
      tache: { type: 'qcm', q: 'Que devient le rendement, et pourquoi ?', ordreFixe: true, bonne: 3,
        options: ['Il augmente : plus d’eau dissout mieux les impuretés', 'Il ne change pas : la masse d’acide est la même', 'Il augmente un peu', 'Il baisse : environ 0,4 g reste dissous'],
        expl: 'La masse perdue vaut s × V : 2,9 × 0,150 ≈ 0,43 g au lieu de 0,14 g, soit un rendement d’environ 90 % au lieu de 97 %. Trop de solvant et un refroidissement insuffisant diminuent le rendement, et le solvant en trop est un déchet de plus.',
        indice: 'La masse qui reste dissoute vaut s × V : que deviennent s et V ?' } },
    { id: 'lavage', titre: 'Essorer et laver les cristaux',
      retenirTitre: 'Rendement de recristallisation', retenir: <><SvgRendement/><ul style={ULS}><li>Masse perdue : ce qui reste dissous à froid.</li><li>Peu de solvant, bien refroidir : meilleur rendement.</li></ul></>,
      texte: <>On filtre sous vide sur büchner. Les cristaux restent imprégnés d’eau mère, qui contient l’impureté soluble (0,30{NB}g dans 80{NB}mL).</>,
      tache: { type: 'qcm', q: 'Comment les laver ?', ordreFixe: true, bonne: 0,
        options: ['Avec un peu d’eau glacée', 'Avec beaucoup d’eau à 80 °C pour bien rincer', 'À l’éthanol', 'On ne les lave pas, pour ne rien perdre'],
        expl: 'Un peu d’eau glacée chasse l’eau mère (et l’impureté soluble) sans redissoudre l’acide : 10 mL à 0 °C ne peuvent dissoudre que 0,02 g environ. À 80 °C, 10 mL en dissoudraient environ 0,26 g ; l’éthanol dissout beaucoup l’acide ; sans lavage, l’impureté reste sur les cristaux.',
        indice: 'Le lavage doit enlever l’eau mère sans dissoudre le produit : quelle température et quelle quantité ?' } },
    { id: 'vitesse', titre: 'Refroidir lentement ou vite ?',
      texte: <>On compare deux refroidissements du même filtrat : lentement à l’air puis dans la glace, ou en plongeant directement l’erlenmeyer bouillant dans la glace, en agitant.</>,
      tache: { type: 'qcm', q: 'Quel refroidissement donne les cristaux les plus purs ?', ordreFixe: true, bonne: 2,
        options: ['Le rapide : les impuretés n’ont pas le temps de cristalliser', 'Les deux : seule la température finale compte', 'Le lent : gros cristaux réguliers, peu d’eau mère piégée', 'Le rapide, car l’agitation chasse les impuretés'],
        expl: 'Refroidir lentement forme peu de germes qui grossissent régulièrement : de gros cristaux, purs, faciles à essorer. Un refroidissement brutal forme beaucoup de cristaux fins qui piègent de l’eau mère (inclusions) et retiennent plus d’impuretés. Le rendement, lui, dépend surtout de la température finale.',
        indice: 'Des cristaux qui se forment très vite ont-ils le temps de s’ordonner ? Que peuvent-ils emprisonner ?' } },
    { id: 'purete', titre: 'Contrôler la pureté : la température de fusion',
      retenirTitre: 'Refroidir lentement', retenir: <><SvgLentRapide carte/><ul style={ULS}><li>Lent : gros cristaux purs.</li><li>Rapide ou trop agité : cristaux fins, impuretés piégées.</li></ul></>,
      texte: <>On dépose sur un banc Kofler un peu de brut et un peu de cristaux secs. Température de fusion de l’acide benzoïque pur : 122{NB}°C.</>,
      tache: { type: 'qcm', q: 'Que conclure de ces mesures ?', ordreFixe: true, bonne: 1,
        options: ['Le brut est pur, puisqu’il finit de fondre près de 122 °C', 'La recristallisation a purifié le produit', 'Les cristaux sont moins purs que le brut', 'On ne peut rien conclure sans spectre infrarouge'],
        expl: `Le brut fond tôt et sur un large intervalle (de ${FUS_BRUT.debut} à ${FUS_BRUT.fin} °C) : les impuretés abaissent et étalent la fusion. Les cristaux fondent nettement, à ${FUS_PUR.fin} °C environ, comme l’acide benzoïque pur. On peut compléter par une CCM ou un spectre, mais la température de fusion suffit ici à conclure.`,
        indice: 'Comment une impureté modifie-t-elle la fusion d’un solide : température et netteté ?' } },
    { id: 'industrie', titre: 'Passer à l’échelle industrielle',
      retenirTitre: 'Pureté et température de fusion', retenir: <><Kofler carte ech={[{ nom: 'brut', ...FUS_BRUT }, { nom: 'recristallisé', ...FUS_PUR }]}/><ul style={ULS}><li>Impur : fusion plus basse et sur un intervalle large.</li><li>Pur : fusion nette, à la valeur des tables.</li></ul></>,
      texte: <>À l’échelle industrielle, on cristallise des centaines de litres dans une cuve agitée à double enveloppe : un fluide froid circule autour de la cuve. On veut des cristaux gros, purs et faciles à filtrer.</>,
      tache: { type: 'qcm', q: 'Quel réglage choisir ?', ordreFixe: true, bonne: 3,
        options: ['Refroidir d’un coup', 'Agiter le plus fort possible pendant toute l’opération', 'Ne pas agiter du tout, pour ne pas casser les cristaux', 'Rampe de refroidissement lente, agitation modérée'],
        expl: 'On contrôle la vitesse de refroidissement (rampe) et l’agitation : assez pour homogénéiser la température et garder les cristaux en suspension, sans les briser. Un refroidissement brutal ou une agitation trop forte donnent des cristaux fins, difficiles à filtrer, qui piègent des impuretés ; sans agitation, la cuve n’est pas homogène et des croûtes se forment sur les parois froides.',
        indice: 'Que demande-t-on aux cristaux, et quels sont les deux paramètres qu’on peut régler ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez isoler une espèce par précipitation, choisir un solvant de recristallisation à partir de ses données, calculer le volume minimal de solvant et le rendement, expliquer la filtration à chaud, le lavage à froid et le refroidissement lent, contrôler la pureté par la température de fusion et proposer les réglages d’une cristallisation industrielle. En exploration, faites glisser le thermomètre, changez le volume d’eau et comparez les cristaux.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ V: 80, T: 25, filtre: false, rapide: false, lavage: 'glacee', fini: false, chauffe: false }), [touche, setTouche] = useState(false);
  const [anim, setAnim] = useState(null);
  const { V, T, filtre, rapide, lavage, fini } = R;
  const regler = o => { setTouche(true); setAnim(null); setR(x => ({ ...x, fini: false, ...o })); };
  useEffect(() => {
    if (!anim) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fini2 = false;
      setR(x => { const y = Math.max(anim.cible, x.T - dt * anim.vitesse); if (y <= anim.cible) fini2 = true; return { ...x, T: y }; });
      if (fini2) setAnim(null); else raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [anim]);
  const refroidir = rap => { setTouche(true); setR(x => ({ ...x, rapide: rap, fini: false, T: x.T < 95 ? 100 : x.T })); if (reduitMvt()) setR(x => ({ ...x, T: rap ? 0 : 20 })); else setAnim({ cible: rap ? 0 : 20, vitesse: rap ? 25 : 8 }); };
  const Tr = Math.round(T), st = M.etat(M.M_ACIDE, V, Tr), c = 1000 * M.M_ACIDE / V, ts = M.tSat(c);
  const toutDissousChaud = M.etat(M.M_ACIDE, V, 100).cristaux < 1e-6;
  const perte = lavage === 'glacee' ? M.perteLavage(10, 0) : lavage === 'chaude' ? M.perteLavage(10, 80) : 0;
  const mSec = Math.max(0, st.cristaux - perte), eta = 100 * mSec / M.M_ACIDE;
  const pur = M.purete({ V, Tf: Tr, filtre, lave: lavage !== 'sans', rapide, cristaux: mSec });
  const fus = M.fusion(pur.w);
  const bain = anim ? (rapide ? 'glace' : 'air') : Tr >= 90 ? 'plaque' : (rapide && Tr <= 10 ? 'glace' : 'air');
  const filtrer = () => { if (Tr >= 90 && toutDissousChaud) { setTouche(true); setR(x => ({ ...x, filtre: true, fini: false })); } };
  const selectChamp = (titre, cle, opts) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('volume'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'volume' ? M.tirageVolume(r) : M.tirageRendement(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, x = lireNombre(defi.rep);
    if (defi.genre === 'volume') {
      const tol = 0.1, ok = accepte(x, defi.rep, d.vrai, tol);
      const pieges = [[d.vrai / 1000, 'Le résultat est en litres : convertissez en mL.'], [1000 * d.m / M.sol(0), 'C’est la solubilité à froid : on dissout à chaud.'], [d.m * M.sol(d.Th), 'Il faut diviser la masse par la solubilité, et non multiplier.']];
      const msg = ok ? `✓ Juste : environ ${nb(d.vrai, 0)} mL (lecture de la courbe comprise).` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterV(ok); return;
    }
    const tol = 0.03, ok = accepte(x, defi.rep, d.vrai, tol), perdue = d.s * d.V / 1000;
    const pieges = d.cible === 'm' ? [[perdue, 'C’est la masse restée dissoute : on demande la masse de cristaux.'], [d.m - d.s * d.V, 'Le volume doit être en litres.']]
      : [[100 * perdue / d.m, 'C’est la part perdue : le rendement est la part récupérée.'], [(d.m - perdue) / d.m, 'Exprimez le rendement en pourcentage.']];
    const msg = ok ? `✓ Juste : ${d.cible === 'm' ? `${nb(d.vrai, 2)} g` : `${nb(d.vrai, 0)} %`}.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterR(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['volume', 'Volume minimal'], ['rendement', 'Rendement']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'volume' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : préparer la dissolution à chaud</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On recristallise <strong>{nb(dc.m, 1)}{NB}g</strong> d’acide benzoïque dans l’eau, en le dissolvant à <strong>{dc.Th}{NB}°C</strong>. Lisez la solubilité sur la courbe et calculez le <strong>volume minimal d’eau</strong> (en mL, 2 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>V = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre volume en millilitres" style={{ ...champ, width: 110 }}/>{NB}mL</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>V = <Frac haut="m" bas={`s(${dc.Th} °C)`}/> ; s en g/L donne V en L.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : prévoir le résultat d’une recristallisation</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On dissout <strong>{nb(dc.m, 1)}{NB}g</strong> d’acide benzoïque dans <strong>{dc.V}{NB}mL</strong> d’eau bouillante, puis on refroidit à <strong>{dc.Tf}{NB}°C</strong>, où s = {nb(dc.s, dc.s < 10 ? 2 : 1)}{NB}g/L. Sans autre perte, quel{dc.cible === 'm' ? 'le est la masse de cristaux obtenue (en g' : ' est le rendement (en %'}, 2 chiffres significatifs) ?</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'm' ? 'm = ' : 'η = '}<input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={dc.cible === 'm' ? 'Votre masse en grammes' : 'Votre rendement en pourcentage'} style={{ ...champ, width: 110 }}/>{NB}{dc.cible === 'm' ? 'g' : '%'}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Masse restée dissoute = s × V (V en L) ; {dc.cible === 'm' ? 'masse de cristaux = masse de départ − masse dissoute.' : <>η = <Frac haut="m(cristaux)" bas="m(départ)"/>.</>}</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'volume' ? <>Lecture : s({dc.Th}{NB}°C) ≈ {nb(M.sol(dc.Th), 0)}{NB}g/L ; V = <Frac haut={`${nb(dc.m, 1)} g`} bas={`${nb(M.sol(dc.Th), 0)} g/L`}/> ≈ <strong>{nb(dc.vrai, 0)}{NB}mL</strong>.</>
        : <>Masse dissoute = {nb(dc.s, 2)} × {nb(dc.V / 1000, 3)} ≈ {nb(dc.s * dc.V / 1000, 2)}{NB}g ; cristaux : {nb(dc.m, 1)} − {nb(dc.s * dc.V / 1000, 2)} ≈ {nb(dc.m - dc.s * dc.V / 1000, 2)}{NB}g{dc.cible === 'eta' ? <> ; η = <Frac haut={nb(dc.m - dc.s * dc.V / 1000, 2)} bas={nb(dc.m, 1)}/> ≈ <strong>{nb(dc.vrai, 0)}{NB}%</strong></> : <> : <strong>{nb(dc.vrai, 2)}{NB}g</strong></>}.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'volume'
    ? <GrapheSol etroit={etroit} titre="Solubilité de l’acide benzoïque dans l’eau"/>
    : <DemoRefroidir key={`d${dc.V}`} etroit={etroit} Tf={dc.Tf} avecGraphe={false}/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Solubilité</strong> : valeurs tabulées de l’acide benzoïque dans l’eau (1,7 g/L à 0 °C ; 2,7 à 18 °C ; 3,44 à 25 °C ; 5,51 à 40 °C ; 21,45 à 75 °C ; 56,31 à 100 °C ; recueils de données usuels) ; entre ces points, interpolation (exponentielle par morceaux). Valeurs de l’éthanol et de l’éthoxyéthane : ordres de grandeur (environ 1 g dans 2 à 3 mL à froid).</li>
      <li><strong>Équilibre</strong> : à chaque température, l’eau mère est saturée dès que des cristaux sont présents (pas de sursaturation) ; la présence de l’impureté soluble ne change pas la solubilité de l’acide.</li>
      <li><strong>Rendement</strong> : seule la masse restée dissoute est perdue ; en réalité, transvasements, filtration et lavage en font perdre davantage. Lavage : 10 mL d’eau, au pire saturée en acide à sa température.</li>
      <li><strong>Brut</strong> : composition inventée (impureté soluble et grains insolubles fictifs). L’eau mère retenue par les cristaux, les inclusions d’un refroidissement rapide et la température de fusion du produit impur sont des modèles d’ordre de grandeur, pour comparer les situations, pas des valeurs mesurées.</li>
      <li><strong>Acide benzoïque</strong> : fusion à 122 °C, pKA = 4,2 (tables usuelles). Le banc Kofler est lu à 1 °C près environ.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec 60 mL, tout se dissout-il à 100 °C ? Quel est le plus petit volume qui convient ?</li>
        <li>À quelle température les premiers cristaux apparaissent-ils avec 80 mL ? Avec 150 mL ?</li>
        <li>Comparez le rendement final à 20 °C et à 0 °C, avec 80 et 150 mL.</li>
        <li>Sans filtration à chaud, ou avec un lavage à l’eau chaude : que deviennent la pureté et le rendement ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Bon solvant : produit très soluble à chaud, peu soluble à froid.</li>
        <li>V minimal = frac(m|s(à chaud)) ; masse perdue = s(à froid) × V.</li>
        <li>Filtrer à chaud, refroidir lentement, laver à l’eau glacée ; contrôler la pureté par la température de fusion.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'precipiter') return <SvgPrecipitation/>;
    if (idE === 'solvant') return <GrapheSol etroit={etroit} titre="Solubilité dans l’eau"/>;
    if (idE === 'volume') return <GrapheSol etroit={etroit} titre="Solubilité dans l’eau"/>;
    if (idE === 'chaud') return <SvgFiltrationChaud/>;
    if (idE === 'refroidir') return <DemoRefroidir key="g-r" etroit={etroit}/>;
    if (idE === 'rendement') return <Erlen T={0} V={V0} filtre bain="glace" etroit={etroit}/>;
    if (idE === 'trop') return <GrapheSol etroit={etroit} lignes={[1000 * M.M_ACIDE / 150]} point={{ T: 20, c: 1000 * M.M_ACIDE / 150 }} titre="150 mL : 30 g/L (pointillés)"/>;
    if (idE === 'lavage') return <SvgBuchner/>;
    if (idE === 'vitesse') return <SvgLentRapide/>;
    if (idE === 'purete') return <Kofler etroit={etroit} ech={[{ nom: 'brut', ...FUS_BRUT }, { nom: 'cristaux secs', ...FUS_PUR }]} titre="Banc Kofler"/>;
    return <SvgCristalliseur/>;
  };

  // étapes de l’exploration (dans l’ordre du protocole ; le thermomètre reste libre)
  const fait1 = toutDissousChaud && (R.chauffe || filtre), fait2 = filtre, fait3 = filtre && st.cristaux > 0.01 && Tr <= 25, fait4 = fini;
  const courante = !fait1 ? 1 : !fait2 ? 2 : !fait3 ? 3 : !fait4 ? 4 : 5;
  const exploration = (
    <div className="brec-ex">
      <div className="brec-duo">
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: etroit ? '0 4px 6px 48px' : '0 4px 6px' }}>Le mélange : faites glisser le thermomètre</div>
          <Erlen T={Tr} V={V} filtre={filtre} rapide={rapide} bain={bain} brut={!R.chauffe} onT={v => regler({ T: v, ...(v >= 99 ? { chauffe: true } : {}) })} invite={!touche} etroit={etroit} ta={T / 6}/>
        </div>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <Etape courante={courante} n={1} titre="Dissoudre à chaud" fait={fait1} aide={!toutDissousChaud ? <span style={{ color: '#b91c1c' }}>Avec {V} mL, tout l’acide ne se dissout pas, même à 100 °C : prenez plus d’eau.</span> : 'Choisissez le volume d’eau, puis portez à l’ébullition.'}>
            {selectChamp('Volume d’eau', 'V', M.LISTE_V.map(v => [v, `${v} mL`]))}
            <button type="button" onClick={() => regler({ T: 100, chauffe: true })} style={{ ...stylePetitBouton(courante === 1, '#b91c1c'), marginTop: 8 }}>Chauffer à 100 °C</button>
          </Etape>
          <Etape courante={courante} n={2} titre="Filtrer à chaud" fait={fait2} aide="Les grains insolubles restent sur le filtre ; l’impureté soluble passe avec l’acide dissous.">
            <button type="button" onClick={filtrer} disabled={filtre || Tr < 90 || !toutDissousChaud} style={stylePetitBouton(!filtre && Tr >= 90 && toutDissousChaud, '#57534e')}>{filtre ? 'Filtré à chaud ✓' : 'Filtrer à chaud'}</button>
            {!filtre && Tr < 90 && <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 4 }}>Réchauffez d’abord : à froid, l’acide cristalliserait dans le filtre.</div>}
          </Etape>
          <Etape courante={courante} n={3} titre="Refroidir : les cristaux se forment" fait={fait3} aide="Lentement à l’air puis dans la glace, ou directement dans la glace. Vous pouvez aussi faire glisser le thermomètre.">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => refroidir(false)} style={stylePetitBouton(courante === 3, BLEU)}>Refroidir lentement (20 °C)</button>
              <button type="button" onClick={() => refroidir(true)} style={stylePetitBouton(false, BLEU)}>Plonger dans la glace (0 °C)</button>
            </div>
          </Etape>
          <Etape courante={courante} n={4} titre="Essorer, laver, sécher" fait={fait4} aide="Filtration sous vide sur büchner : l’eau mère (et l’impureté soluble) part ; on rince les cristaux.">
            {selectChamp('Lavage des cristaux', 'lavage', [['glacee', '10 mL d’eau glacée'], ['chaude', '10 mL d’eau à 80 °C'], ['sans', 'sans lavage']])}
            <button type="button" onClick={() => { setTouche(true); setR(x => ({ ...x, fini: true })); }} disabled={st.cristaux < 0.01 || Tr > 60} style={{ ...styleBouton(st.cristaux >= 0.01 && Tr <= 60, '#15803d'), marginTop: 8 }}>Essorer, laver et peser</button>
            {Tr > 60 && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Refroidissez d’abord (60 °C au plus).</div>}
          </Etape>
          <Etape courante={courante} n={5} titre="Rendement et pureté" fait={false} aide={fini ? null : 'Le résultat s’affiche après l’essorage.'}>
            {fini && <div role="status" style={{ fontSize: 14, lineHeight: 1.7, color: KIT.txt }}>
              <div>Cristaux secs : <strong>{nb(mSec, 2)}{NB}g</strong> · rendement <strong style={{ color: '#ea580c' }}>{nb(eta, 0)}{NB}%</strong></div>
              <div>Impuretés dans les cristaux : <strong>{nb(100 * pur.w, pur.w < 0.01 ? 2 : 1)}{NB}%</strong></div>
              <button type="button" onClick={() => { setAnim(null); setR(x => ({ ...x, T: 25, filtre: false, rapide: false, fini: false, chauffe: false })); }} style={{ ...stylePetitBouton(false), marginTop: 6 }}>↻ Recommencer avec un nouveau brut</button>
            </div>}
          </Etape>
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Suivez les étapes numérotées, ou faites glisser le thermomètre pour voir les cristaux apparaître.</div>}
      {fini && <Kofler ech={[{ nom: 'brut', ...FUS_BRUT }, { nom: 'vos cristaux', ...fus }]} etroit={etroit} titre="Contrôle de pureté au banc Kofler"/>}
      <div className="brec-duo2">
        <GrapheSol point={{ T, c }} etroit={etroit} titre="Gros point : tout l’acide rapporté au volume d’eau"/>
        <div role="status" style={{ ...styleBoite, padding: '8px 12px', display: 'grid', gap: 2, alignSelf: 'start' }}>
          {[['acide dissous', `${nb(st.dissous, 2)} g`, BLEU], ['cristaux', `${nb(st.cristaux, 2)} g`, '#ea580c'], ['concentration si tout est dissous', `${nb(c, 0)} g/L`, KIT.txt], ['les cristaux apparaissent vers', ts === null ? '—' : ts >= 100 ? 'plus de 100 °C' : `${nb(ts, 0)} °C`, '#15803d']].map(([a, b, col]) =>
            <div key={a} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{a}</span><strong style={{ color: col, textAlign: 'right' }}>{b}</strong></div>)}
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .brec-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .brec-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .brec-duo, .brec-duo2 { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .brec-duo { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } .brec-duo2 { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } }
        .brec-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .brec-poignee { cursor: grab; touch-action: none; outline: none; } .brec-poignee:focus-visible .brec-anneau { stroke: #0f172a; stroke-width: 3; }
        @keyframes brecp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .brec-pulse { animation: brecp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .brec-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Recristallisation : choisir le solvant et purifier</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Purifier de l’acide benzoïque brut : précipiter, choisir le solvant, dissoudre à chaud, filtrer, refroidir, laver, contrôler la pureté.</div>
      {!enExplore && <div className={`brec-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'volume' ? suiviV : suiviR}/></div>}</div> : null}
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
