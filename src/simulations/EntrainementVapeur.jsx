import { useState, useRef, useMemo } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./vapModele";
import { GraphePsat, Diagramme, Montage, LegendeMontage, GrapheT, SvgTebP, SvgDistillat } from "./VapScenes";

// ====================================================
// SIM 445 — « Entraînement à la vapeur et distillation sous pression réduite » (BTS Métiers de la chimie, Synthèse, chapitre « Protocoles »).
//  Référentiel, « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? » (texte exact) :
//   notions « Distillations simple et fractionnée ; influence de la pression » ; « Diagrammes liquide-vapeur avec miscibilité totale, partielle ou nulle à l’état liquide » ;
//   « Valorisation des agroressources » ; capacités « En respectant les règles de sécurité, proposer et mettre en œuvre, à l’aide de données physicochimiques, un protocole :
//   - de distillation à pression normale ou réduite ; » ; « Choisir la méthode de purification la plus adaptée pour une espèce chimique donnée. » ;
//   « Proposer, à l’aide de données physicochimiques, un protocole d’extraction d’une espèce chimique issue de la nature […] ».
//  La TSTL 42 traite la miscibilité totale : ici, miscibilité NULLE et influence de la pression.
//  Notations : P (pression), P* (pression de vapeur saturante), T_éb (température d'ébullition), T_H (température de l'hétéroazéotrope), x, n, m, M.
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 445, CLE = 'vap-guide-v1', DUREE = 16;
declarerDefis(SIM_ID, [['teb', 'Température d’ébullition sous pression réduite'], ['entr', 'Masses entraînées par la vapeur d’eau']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const R_TOL = (450 * 92.1) / (563 * 18.0);

function DemoMontage({ org, contenu = 'mel', P = 1013, etroit, avecT = false }) {
  const L = useLecture(DUREE, true);
  const sim = useMemo(() => M.distiller({ org, P: P / 1000, contenu }), [org, P, contenu]);
  const t = L.t / DUREE * sim.tFin;
  return (<div style={{ display: 'grid', gap: 8 }}>
    {!(etroit && avecT) && <div><Montage sim={sim} t={t} ta={L.t} org={org} P={P} etroit={etroit}/><LegendeMontage org={org}/></div>}
    {avecT && <GrapheT sim={sim} t={t} etroit={etroit}/>}
    <div style={{ display: 'flex', justifyContent: 'center' }}>{L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={stylePetitBouton(false)}><Pic n="pause"/>Pause</button>
      : <button type="button" onClick={L.demarrer} style={stylePetitBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer la distillation'}</button>}</div>
  </div>);
}

export function SimulationEntrainementVapeur() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviT, noterT] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'pression', titre: 'Bouillir : une affaire de pression',
      texte: <>Au-dessus d’un liquide, ses molécules passées en vapeur exercent une pression, la <strong>pression de vapeur saturante P*</strong>, qui augmente vite avec la température. Le liquide <strong>bout</strong> quand P* atteint la pression P qui règne au-dessus de lui. La courbe donne P* de l’eau ; les deux droites sont deux pressions possibles dans un montage.</>,
      tache: { type: 'qcm', q: 'Sous 74 mbar (pression obtenue avec une pompe), à quelle température l’eau bout-elle ?', ordreFixe: true, bonne: 1,
        options: ['À 100 °C, comme toujours', 'Vers 40 °C, où P* vaut 74 mbar', 'Elle ne peut plus bouillir', 'Vers 140 °C, car il faut compenser'],
        expl: 'Sur la courbe, P*(eau) atteint 74 mbar vers 40 °C : sous cette pression, l’eau bout à 40 °C. La température d’ébullition dépend de la pression : 100 °C n’est vraie que sous 1 013 mbar.',
        indice: 'Cherchez sur la courbe la température où P* vaut 74 mbar (droite du bas).' } },
    { id: 'lecture', titre: 'Lire une température d’ébullition sous pression réduite',
      texte: <>Voici la pression de vapeur saturante du <strong>toluène</strong>, qui bout à 111{NB}°C sous la pression atmosphérique. On le distille dans un montage où règne une pression de 100{NB}mbar.</>,
      tache: { type: 'num', q: 'À quelle température le toluène bout-il sous 100 mbar ? (lecture sur la courbe, en °C)', unite: '°C', vrai: M.teb('toluene', 0.1), tol: 0.10, affiche: v => nb(v, 0), cs: 2, carnet: 'T éb. toluène (100 mbar)',
        calcul: ['On cherche la température où la courbe P*(toluène) coupe la droite P = 100 mbar.', 'Lecture : environ 45 °C (lecture à quelques degrés près).'],
        pieges: [[111, 'C’est sa température d’ébullition sous 1 013 mbar ; ici la pression est de 100 mbar.', 0.02], [100, '100 est la pression en mbar, pas la température.', 0.02]],
        expl: 'P*(toluène) vaut 100 mbar vers 45 °C : sous 100 mbar, le toluène bout vers 45 °C au lieu de 111 °C.', indice: 'Suivez la droite P = 100 mbar jusqu’à la courbe orange, puis descendez vers l’axe des températures.' } },
    { id: 'interet', titre: 'Pourquoi réduire la pression ?',
      retenirTitre: 'Ébullition et pression', retenir: <><GraphePsat carte ids={['eau']} lignes={[1013, 74]}/><ul style={ULS}><li>Un liquide bout quand sa pression de vapeur saturante P* atteint la pression P.</li><li>P plus faible : température d’ébullition plus basse.</li></ul></>,
      texte: <>Un ester parfumé bout vers 280{NB}°C sous la pression atmosphérique, mais il se décompose dès 200{NB}°C environ. Il est très soluble dans l’eau comme dans de nombreux solvants organiques, et il faut le purifier par distillation.</>,
      tache: { type: 'qcm', q: 'Quel protocole de distillation proposer ?', ordreFixe: true, bonne: 3,
        options: ['Le chauffer plus fort pour qu’il bouille avant de se décomposer', 'Le distiller sous pression atmosphérique, mais lentement', 'Ajouter de l’eau : il bouillira à 100 °C', 'Distiller sous pression réduite pour qu’il bouille sous 200 °C'],
        expl: 'Sous pression réduite, sa température d’ébullition baisse nettement : on le distille sans le décomposer. Chauffer plus fort ou plus lentement ne change pas sa température d’ébullition.',
        indice: 'Que faut-il changer pour qu’un liquide bouille à plus basse température ?' } },
    { id: 'securite', titre: 'Distiller sous vide en sécurité',
      texte: <>Le montage est relié à une pompe à vide par l’allonge ; un manomètre indique la pression. La verrerie supporte alors une forte différence de pression entre l’intérieur et l’extérieur.</>,
      tache: { type: 'qcm', q: 'Quelle précaution est indispensable avant de faire le vide ?', ordreFixe: true, bonne: 0,
        options: ['Vérifier que la verrerie n’est ni fêlée ni étoilée', 'Remplir le ballon à ras bord pour aller plus vite ensuite', 'Boucher l’allonge pour que rien ne sorte', 'Retirer le thermomètre de la tête de colonne'],
        expl: 'Une pièce fêlée peut imploser sous l’effet de la pression extérieure : on vérifie la verrerie et on se protège (écran, lunettes). On assure aussi une ébullition régulière (agitation), et on ne casse le vide qu’une fois le montage refroidi. Le thermomètre reste en place : il donne la température d’ébullition.',
        indice: 'Que risque un ballon fêlé quand l’air extérieur appuie fortement sur ses parois ?' } },
    { id: 'immiscibles', titre: 'Deux liquides qui ne se mélangent pas',
      retenirTitre: 'Distiller sous pression réduite', retenir: <><SvgTebP/><ul style={ULS}><li>Pour une espèce qui se décompose avant d’atteindre sa température d’ébullition.</li><li>Verrerie vérifiée, ébullition régulière, vide cassé à froid.</li></ul></>,
      texte: <>On chauffe dans un ballon de l’eau et du toluène, qui <strong>ne sont pas miscibles</strong> : deux couches. Chacun s’évapore comme s’il était seul : la pression de vapeur au-dessus du mélange est la <strong>somme</strong> P*(eau) + P*(toluène) (courbe noire). Le mélange bout quand cette somme atteint la pression P.</>,
      tache: { type: 'qcm', q: 'Que prévoir pour la température d’ébullition du mélange sous 1 013 mbar ?', ordreFixe: true, bonne: 2,
        options: ['Elle vaut 100 °C, celle du plus volatil des deux', 'Elle est entre 100 °C et 111 °C', 'Elle est plus basse que 100 °C et que 111 °C', 'Elle est plus haute que 111 °C'],
        expl: 'La somme des deux pressions de vapeur atteint 1 013 mbar avant chacune des deux courbes : le mélange bout plus bas que l’eau et que le toluène.',
        indice: 'La courbe noire (la somme) est au-dessus des deux autres : coupe-t-elle la droite de 1 013 mbar avant ou après elles ?' } },
    { id: 'temperature', titre: 'La température d’ébullition du mélange',
      texte: <>Lisez sur le graphique la température où la somme P*(eau) + P*(toluène) atteint 1 013{NB}mbar.</>,
      tache: { type: 'num', q: 'À quelle température bout le mélange eau + toluène sous 1 013 mbar ? (en °C)', unite: '°C', vrai: M.tHetero('toluene'), tol: 0.05, affiche: v => nb(v, 0), cs: 2, carnet: 'T ébullition eau + toluène',
        calcul: ['Point de la courbe noire à 1 013 mbar : environ 84 °C.', 'Vérification : P*(eau) ≈ 563 mbar et P*(toluène) ≈ 450 mbar à 84 °C ; 563 + 450 ≈ 1 013 mbar.'],
        pieges: [[100, 'C’est la température d’ébullition de l’eau seule.', 0.02], [111, 'C’est celle du toluène seul.', 0.02]],
        expl: 'Le mélange bout vers 84 °C : moins que l’eau (100 °C) et que le toluène (111 °C).', indice: 'Suivez la droite de 1 013 mbar jusqu’à la courbe noire.' } },
    { id: 'diagramme', titre: 'Le diagramme isobare à miscibilité nulle',
      retenirTitre: 'Deux liquides non miscibles', retenir: <><GraphePsat carte ids={['eau', 'toluene']} somme="toluene" lignes={[1013]}/><ul style={ULS}><li>Chacun exerce sa pression de vapeur : P = P*(eau) + P*(org) à l’ébullition.</li><li>Le mélange bout plus bas que chacun des deux liquides purs.</li></ul></>,
      texte: <>Le diagramme isobare eau – toluène (sous 1 013{NB}mbar) donne la température en fonction de la fraction molaire du toluène. Le <strong>palier</strong> horizontal est à 84{NB}°C ; le point H donne la composition de la vapeur sur le palier. Les deux courbes sont les courbes de rosée.</>,
      tache: { type: 'qcm', q: 'Un mélange de fraction molaire 0,5 en toluène est à 70 °C. Dans quel état est-il ?', ordreFixe: true, bonne: 1,
        options: ['Entièrement en vapeur', 'Deux liquides séparés, eau et toluène', 'Un seul liquide homogène, eau et toluène mélangés', 'Vapeur et toluène liquide'],
        expl: 'Sous le palier, il n’y a que les deux liquides, non miscibles : deux couches. Il n’existe pas de liquide homogène dans ce diagramme, puisque les liquides ne se mélangent pas.',
        indice: 'Placez le point (0,5 ; 70 °C) : est-il au-dessus ou au-dessous du palier ?' } },
    { id: 'palier', titre: 'Un palier pendant la distillation',
      texte: <>On distille le mélange eau + toluène. Le thermomètre en tête de colonne mesure la température de la vapeur ; le graphique la suit au cours du temps.</>,
      tache: { type: 'qcm', q: 'Pourquoi la température reste-t-elle fixe, puis monte brusquement ?', ordreFixe: true, bonne: 3,
        options: ['Le chauffage s’arrête puis repart plus fort', 'Le toluène se mélange d’abord à l’eau, puis il s’en sépare', 'La pression monte pendant la distillation', 'Elle reste à 84 °C tant que les deux liquides sont là'],
        expl: 'Tant que les deux liquides sont dans le ballon, la vapeur a la composition du point H et la température reste celle du palier, quelles que soient les quantités. Quand le toluène est épuisé, il ne reste que de l’eau : la température monte à 100 °C.',
        indice: 'Que contient le ballon pendant le palier ? Et après ?' } },
    { id: 'distillat', titre: 'La composition du distillat',
      retenirTitre: 'Diagramme à miscibilité nulle', retenir: <><Diagramme carte org="toluene"/><ul style={ULS}><li>Palier à T<sub>H</sub>, plus basse que les deux températures d’ébullition ; vapeur de composition H.</li><li>Sous le palier : deux liquides non miscibles.</li></ul></>,
      texte: <>Sur le palier, chaque constituant passe en vapeur en proportion de sa pression de vapeur :
        <Formule><mfrac><mrow><mi>n</mi><mo>(</mo><mtext>org</mtext><mo>)</mo></mrow><mrow><mi>n</mi><mo>(</mo><mtext>eau</mtext><mo>)</mo></mrow></mfrac><mo>=</mo><mfrac><mrow><msup><mi>P</mi><mo>*</mo></msup><mo>(</mo><mtext>org</mtext><mo>)</mo></mrow><mrow><msup><mi>P</mi><mo>*</mo></msup><mo>(</mo><mtext>eau</mtext><mo>)</mo></mrow></mfrac></Formule>
        donc, avec n = <Frac haut="m" bas="M"/> :
        <Formule><mfrac><mrow><mi>m</mi><mo>(</mo><mtext>org</mtext><mo>)</mo></mrow><mrow><mi>m</mi><mo>(</mo><mtext>eau</mtext><mo>)</mo></mrow></mfrac><mo>=</mo><mfrac><mrow><msup><mi>P</mi><mo>*</mo></msup><mo>(</mo><mtext>org</mtext><mo>)</mo><mo>×</mo><mi>M</mi><mo>(</mo><mtext>org</mtext><mo>)</mo></mrow><mrow><msup><mi>P</mi><mo>*</mo></msup><mo>(</mo><mtext>eau</mtext><mo>)</mo><mo>×</mo><mi>M</mi><mo>(</mo><mtext>eau</mtext><mo>)</mo></mrow></mfrac></Formule>
        À 84{NB}°C : P*(toluène) = 450{NB}mbar ; P*(eau) = 563{NB}mbar ; M(toluène) = 92,1{NB}g/mol ; M(eau) = 18,0{NB}g/mol.</>,
      tache: { type: 'num', q: 'Combien de grammes de toluène le distillat contient-il par gramme d’eau ?', unite: '', vrai: R_TOL, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'm(toluène) / m(eau)',
        calcul: ['frac(m(toluène)|m(eau)) = frac(P*(toluène) × M(toluène)|P*(eau) × M(eau)).', '= frac(450 × 92,1|563 × 18,0) ≈ 4,1 (les mbar et les g/mol se simplifient).'],
        pieges: [[450 / 563, 'C’est le rapport des quantités de matière ; pour les masses, multipliez aussi par le rapport des masses molaires.', 0.02], [(563 * 18.0) / (450 * 92.1), 'Le rapport est inversé : toluène au numérateur.', 0.02]],
        expl: 'frac(450 × 92,1|563 × 18,0) ≈ 4,1 g de toluène par gramme d’eau : le distillat contient environ 80 % de toluène en masse, bien que la vapeur contienne plus de molécules d’eau.', indice: 'Multipliez le rapport des pressions par le rapport des masses molaires.' } },
    { id: 'huile', titre: 'Extraire une huile essentielle',
      retenirTitre: 'Composition du distillat', retenir: <><SvgDistillat/><ul style={ULS}><li>Sur le palier, la vapeur a une composition fixe.</li><li>Une espèce lourde (grande masse molaire) est entraînée en masse importante.</li></ul></>,
      texte: <>Les parfums de la lavande sont des espèces organiques qui bouillent au-dessus de 200{NB}°C, peu solubles dans l’eau et fragiles à haute température. On place les fleurs dans de l’eau et on chauffe : c’est l’<strong>hydrodistillation</strong> (ou l’on fait passer de la vapeur d’eau dans les fleurs : l’<strong>entraînement à la vapeur</strong>).</>,
      tache: { type: 'qcm', q: 'Pourquoi cette méthode permet-elle de les recueillir sans les abîmer ?', ordreFixe: true, bonne: 2,
        options: ['L’eau dissout les parfums et les protège', 'La vapeur d’eau réagit avec eux et les rend beaucoup plus volatils', 'Non miscibles à l’eau, ils sont entraînés vers 100 °C au plus', 'L’eau abaisse la pression dans le montage'],
        expl: 'Avec de l’eau non miscible, le mélange bout à une température inférieure à 100 °C sous la pression atmosphérique : les espèces odorantes passent avec la vapeur d’eau, loin de leur température de décomposition. Elles ne réagissent pas avec l’eau et la pression reste la pression atmosphérique.',
        indice: 'Reprenez l’eau et le toluène : à quelle température bout un mélange de deux liquides non miscibles ?' } },
    { id: 'decanter', titre: 'Séparer le distillat',
      texte: <>On entraîne maintenant à la vapeur du <strong>chlorobenzène</strong> (densité 1,11, non miscible à l’eau). Le distillat recueilli forme deux couches dans l’éprouvette.</>,
      tache: { type: 'qcm', q: 'Où se trouve le chlorobenzène, et comment le récupérer ?', ordreFixe: true, bonne: 0,
        options: ['En bas ; on le soutire à l’ampoule à décanter', 'En haut ; on le prélève simplement à la pipette graduée', 'Mélangé à l’eau ; on redistille', 'En haut ; il est plus léger que l’eau'],
        expl: 'Plus dense que l’eau, le chlorobenzène forme la couche du bas : on le sépare par décantation (ampoule à décanter), puis on le sèche. Une huile essentielle, souvent moins dense que l’eau, flotte au contraire au-dessus.',
        indice: 'Comparez sa densité à celle de l’eau.' } },
    { id: 'choisir', titre: 'Choisir sa méthode de purification',
      texte: <>Trois espèces à purifier : (1) un liquide organique qui bout à 250{NB}°C, se décompose vers 200{NB}°C et se mélange à l’eau en toutes proportions ; (2) une huile essentielle dans des écorces d’orange ; (3) un mélange de deux liquides miscibles dont les températures d’ébullition diffèrent de 15{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quelle méthode convient au liquide (1) ?', ordreFixe: true, bonne: 3,
        options: ['L’entraînement à la vapeur, comme pour les écorces', 'Une distillation fractionnée sous pression atmosphérique', 'Une distillation simple, en chauffant à 250 °C', 'Une distillation sous pression réduite, plus douce'],
        expl: 'Le liquide (1) est miscible à l’eau : l’entraînement à la vapeur ne marche pas (il faut deux liquides non miscibles). À 250 °C il serait décomposé : on le distille sous pression réduite. Pour (2), entraînement à la vapeur ou hydrodistillation ; pour (3), distillation fractionnée.',
        indice: 'L’entraînement à la vapeur exige un liquide non miscible à l’eau. Que reste-t-il pour abaisser la température d’ébullition ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez relier la température d’ébullition à la pression, lire une température d’ébullition sous pression réduite, distiller sous vide en sécurité, exploiter le diagramme isobare de deux liquides non miscibles (palier, point H, composition du distillat) et choisir entre distillation sous pression réduite, entraînement à la vapeur et distillation fractionnée. En exploration, tournez l’aiguille du manomètre et changez le contenu du ballon.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ org: 'toluene', contenu: 'mel', P: 1013, chauffe: true }), [touche, setTouche] = useState(false);
  const L = useLecture(DUREE, enExplore);
  const { org, contenu, P, chauffe } = R;
  const sim = useMemo(() => M.distiller({ org, P: P / 1000, contenu }), [org, P, contenu]);
  const tS = chauffe ? L.t / DUREE * sim.tFin : 0, im = M.imageA(sim, tS);
  const regler = o => { setTouche(true); setR(x => ({ ...x, ...o })); if (!reduitMvt()) L.demarrer(); else L.reset(); };
  const selectChamp = (titre, cle, opts) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;
  const deux = im.me > 1e-6 && im.mo > 1e-6;
  const zPoint = deux ? sim.H.y : im.mo > 1e-6 ? 1 : 0;
  const wDist = im.de + im.dO > 0 ? im.dO / (im.de + im.dO) : null;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('teb'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'teb' ? M.tirageTeb(r) : M.tirageEntr(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, x = lireNombre(defi.rep);
    if (defi.genre === 'teb') {
      const ok = Number.isFinite(x) && Math.abs(x - d.vrai) <= 4;
      const msg = ok ? `✓ Juste : environ ${nb(d.vrai, 0)} °C (lecture à 4 °C près).` : !Number.isFinite(x) ? 'Ce n’est pas un nombre : écrivez une température en °C.'
        : Math.abs(x - M.teb(d.id)) <= 4 ? 'C’est la température d’ébullition sous 1 013 mbar : lisez à la pression demandée.' : `${x > d.vrai ? 'Trop haut' : 'Trop bas'} : suivez la droite de ${d.P} mbar jusqu’à la courbe, puis descendez vers l’axe des températures.`;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterT(ok); return;
    }
    const tol = 0.03, ok = accepte(x, defi.rep, d.vrai, tol), r = M.rapportMasse(d.po, d.pe, d.Mo);
    const pieges = d.cible === 'org' ? [[d.m * d.po / d.pe, 'C’est le rapport des quantités de matière : multipliez aussi par le rapport des masses molaires.'], [d.m / r, 'Le rapport est inversé.']]
      : [[d.m * r, 'Le rapport est inversé : on cherche la masse d’eau.'], [d.m * d.pe / d.po, 'Pensez aux masses molaires.']];
    const msg = ok ? `✓ Juste : ${nb(d.vrai, 0)} g.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterE(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['teb', 'Pression réduite'], ['entr', 'Entraînement à la vapeur']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'teb' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : distiller {dc.nom === 'eau' ? 'de l’eau' : `du ${dc.nom}`} sous {dc.P}{NB}mbar</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Lisez sur la courbe la <strong>température d’ébullition</strong> sous {dc.P}{NB}mbar, en °C.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>T<sub>éb</sub> = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre température" style={{ ...champ, width: 110 }}/>{NB}°C</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Le liquide bout quand P* = P : cherchez le point de la courbe à la hauteur de {dc.P}{NB}mbar.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : entraîner du {dc.nom} à la vapeur</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Le mélange eau + {dc.nom} bout vers {dc.T}{NB}°C sous 1 013{NB}mbar. À cette température : P*({dc.nom}) = {nb(dc.po, 0)}{NB}mbar ; P*(eau) = {nb(dc.pe, 0)}{NB}mbar. M({dc.nom}) = {nb(dc.Mo, 1)}{NB}g/mol ; M(eau) = 18,0{NB}g/mol. {dc.cible === 'org'
        ? <>Quelle masse de {dc.nom} est entraînée avec <strong>{dc.m}{NB}g d’eau</strong> ?</> : <>Quelle masse d’eau faut-il distiller pour entraîner <strong>{dc.m}{NB}g de {dc.nom}</strong> ?</>} (2 chiffres significatifs)</div>
      <label style={{ ...lbl, fontWeight: 700 }}>m = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre masse" style={{ ...champ, width: 120 }}/>{NB}g</label>
      <IndiceDefi cache={defi.verifie && defi.ok}><Frac haut="m(org)" bas="m(eau)"/> = <Frac haut="P*(org) × M(org)" bas="P*(eau) × M(eau)"/>.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'teb' ? <>La courbe coupe P = {dc.P}{NB}mbar vers <strong>{nb(dc.vrai, 0)}{NB}°C</strong>.</>
        : <>Rapport des masses : <Frac haut={`${nb(dc.po, 0)} × ${nb(dc.Mo, 1)}`} bas={`${nb(dc.pe, 0)} × 18,0`}/> ≈ {nb(M.rapportMasse(dc.po, dc.pe, dc.Mo), 2)} g de {dc.nom} par gramme d’eau ; {dc.cible === 'org' ? <>m = {dc.m} × {nb(M.rapportMasse(dc.po, dc.pe, dc.Mo), 2)}</> : <>m(eau) = <Frac haut={`${dc.m}`} bas={nb(M.rapportMasse(dc.po, dc.pe, dc.Mo), 2)}/></>} ≈ <strong>{nb(dc.vrai, 0)}{NB}g</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'teb'
    ? <GraphePsat ids={[dc.id]} lignes={[dc.P]} Tmin={20} Tmax={140} Pmax={dc.P < 300 ? 400 : 800} etroit={etroit}/>
    : <Diagramme org={dc.org} etroit={etroit}/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Pressions de vapeur saturante</strong> : relation d’Antoine avec des constantes publiées (NIST Chemistry WebBook pour le toluène, le chlorobenzène, l’octane et l’éthanol ; constantes usuelles de l’eau entre 1 et 100 °C). Elles redonnent les températures d’ébullition à 1 °C près ; aux plus basses pressions (moins de 100 mbar), elles sont un peu extrapolées.</li>
      <li><strong>Miscibilité nulle</strong> : on suppose l’eau et le liquide organique totalement non miscibles ; chacun garde sa pression de vapeur, quelle que soit la quantité de l’autre. En réalité, une très faible solubilité mutuelle existe. Températures obtenues : 84 °C (toluène, littérature 84,1 °C), 91 °C (chlorobenzène, littérature 90,2 °C), 89 °C (octane, littérature 89,6 °C).</li>
      <li><strong>Vapeur</strong> : gaz parfaits ; fractions molaires de la vapeur égales aux rapports des pressions partielles.</li>
      <li><strong>Distillation de l’exploration</strong> : débit de distillat constant (ordre de grandeur choisi) ; la température affichée est celle de la vapeur en tête ; pas de colonne de fractionnement ni de pertes.</li>
      <li><strong>Parcours</strong> : l’ester parfumé et les trois espèces de l’étape 12 sont des situations inventées ; la lavande est décrite de façon simplifiée.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Ballon d’eau seule : tournez l’aiguille de 1 013 à 100 mbar. Que devient la température d’ébullition ?</li>
        <li>Eau + toluène : la température du palier dépend-elle des quantités ? De la pression ?</li>
        <li>Comparez la composition du distillat pour le toluène, le chlorobenzène et l’octane.</li>
        <li>Avec le chlorobenzène, quelle couche est en bas dans l’éprouvette ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un liquide bout quand P* = P : sous pression réduite, il bout plus bas.</li>
        <li>Deux liquides non miscibles : P = P*(eau) + P*(org) ; ébullition plus basse que chacun ; palier tant que les deux sont présents.</li>
        <li>frac(m(org)|m(eau)) = frac(P*(org) × M(org)|P*(eau) × M(eau)).</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'pression') return <GraphePsat ids={['eau']} lignes={[1013, 74]} etroit={etroit}/>;
    if (idE === 'lecture') return <GraphePsat ids={['toluene']} lignes={[100]} Tmin={20} Tmax={120} Pmax={400} etroit={etroit}/>;
    if (idE === 'interet') return <GraphePsat ids={['eau', 'toluene']} lignes={[1013, 100]} Tmin={20} Tmax={120} etroit={etroit}/>;
    if (idE === 'securite') return <DemoMontage key="g-vide" org="toluene" contenu="org" P={100} etroit={etroit}/>;
    if (idE === 'immiscibles' || idE === 'temperature') return <GraphePsat ids={['eau', 'toluene']} somme="toluene" lignes={[1013]} Tmin={50} Tmax={115} etroit={etroit}/>;
    if (idE === 'diagramme') return <Diagramme org="toluene" point={{ z: 0.5, T: 70 }} noms={false} etroit={etroit}/>;
    if (idE === 'palier') return <DemoMontage key="g-pal" org="toluene" avecT etroit={etroit}/>;
    if (idE === 'distillat') return <Diagramme org="toluene" etroit={etroit}/>;
    if (idE === 'huile') return <GraphePsat ids={['eau', 'octane']} somme="octane" lignes={[1013]} Tmin={50} Tmax={130} etroit={etroit} titre="Exemple : eau et octane, non miscibles"/>;
    if (idE === 'decanter') return <DemoMontage key="g-clb" org="chlorobenzene" etroit={etroit}/>;
    return <GraphePsat ids={['eau', 'toluene']} somme="toluene" lignes={[1013, 100]} Tmin={20} Tmax={120} etroit={etroit}/>;
  };

  const exploration = (
    <div className="vap-ex">
      <div className="vap-duo">
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: etroit ? '0 4px 6px 48px' : '0 4px 6px' }}>Distillation : tournez l’aiguille du manomètre</div>
          <div><Montage sim={sim} t={tS} ta={L.t} org={org} P={P} chauffe={chauffe} etroit={etroit} invite={!touche} onP={v => regler({ P: v })}/></div>
          <LegendeMontage org={org}/>
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div role="status" style={{ ...styleBoite, padding: '8px 12px', display: 'grid', gap: 2 }}>
            {[['pression', `${nb(P, 0)} mbar`, '#dc2626'], ['ébullition en tête', chauffe && Number.isFinite(im.T) && !im.vide ? `${nb(im.T, 1)} °C` : '—', BLEU],
              ['dans le ballon', deux ? 'deux liquides : palier' : im.vide ? 'vide' : im.mo > 0 ? `${M.CORPS[org].nom} seul` : 'eau seule', KIT.txt],
              ['distillat', wDist === null ? 'rien encore' : `${nb(100 * wDist)} % de ${M.CORPS[org].nom} en masse`, '#ea580c']].map(([a, b, c]) =>
              <div key={a} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{a}</span><strong style={{ color: c, textAlign: 'right' }}>{b}</strong></div>)}
          </div>
          <div style={styleBoite}>
            {selectChamp('Liquide organique (non miscible à l’eau)', 'org', M.ORGANIQUES.map(id => [id, `${M.CORPS[id].nom} (bout à ${nb(M.teb(id))} °C)`]))}
            {selectChamp('Contenu du ballon', 'contenu', [['mel', `eau + ${M.CORPS[org].nom}`], ['eau', 'eau seule'], ['org', `${M.CORPS[org].nom} seul`]])}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
              <button type="button" onClick={() => regler({ chauffe: !chauffe })} style={stylePetitBouton(chauffe, '#b91c1c')}>{chauffe ? 'Arrêter le chauffage' : 'Chauffer'}</button>
              <button type="button" onClick={() => regler({ P: 1013 })} style={stylePetitBouton(false)}>Pression atmosphérique</button>
            </div>
            <Section titre="Réglage précis de la pression" ouvert={ouv.precis} onBascule={() => setOuv(o => ({ ...o, precis: !o.precis }))}>
              {selectChamp('Pression (mbar)', 'P', [70, 100, 150, 200, 300, 500, 700, 1013].map(v => [v, `${v} mbar`]))}
            </Section>
          </div>
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites tourner l’aiguille du manomètre pour faire le vide : la distillation repart à la nouvelle pression.</div>}
      <div className="xa-ctrl lect" style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)', alignItems: 'end' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={L.demarrer} style={styleBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer la distillation'}</button>}
          <Seg label="Vitesse de lecture" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
        </div>
      </div>
      <div className="vap-duo2">
        <Diagramme org={org} P={P / 1000} point={chauffe && Number.isFinite(im.T) && !im.vide ? { z: zPoint, T: im.T } : null} etroit={etroit} titre={`Diagramme isobare sous ${nb(P, 0)} mbar (point orange : la vapeur)`}/>
        <div><div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>Température en tête</div><GrapheT sim={sim} t={tS} etroit={etroit}/></div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .vap-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .vap-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .vap-duo, .vap-duo2 { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .vap-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } .vap-duo2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        .vap-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .vap-poignee { cursor: grab; touch-action: none; outline: none; } .vap-poignee:focus-visible .vap-anneau { stroke: #0f172a; stroke-width: 3; }
        @keyframes vapp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .vap-pulse { animation: vapp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .vap-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Entraînement à la vapeur et distillation sous pression réduite</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Abaisser la température d’ébullition pour purifier sans décomposer : en faisant le vide, ou en distillant avec de l’eau un liquide qui ne s’y mélange pas.</div>
      {!enExplore && <div className={`vap-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'teb' ? suiviT : suiviE}/></div>}</div> : null}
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
