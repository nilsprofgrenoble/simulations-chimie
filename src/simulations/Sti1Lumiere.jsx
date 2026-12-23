import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1LumiereModele";
import { VERT, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import { SceneAtelier, ScenePyrano, irradianceEn, ScenePanneau, CourbeInclinaison, SceneBilan, SceneFaisceaux, SceneLaser, EchelleIrradiance, SceneUsages, SceneOeil, SceneLunettes, CarteIrradiance, CartePuissance, CarteRendement, CarteLaser, CarteTache, CarteProtection } from "./Sti1LumiereScenes";

// ====================================================
// SIM 484 — « Énergie de la lumière : irradiance, panneau solaire et laser » (1re STI2D, chapitre « Énergie transportée par la lumière »).
//  Capacités, modèle et sources : en-tête de sti1LumiereModele.js. Fil : un atelier de métallerie inventé, avec des panneaux solaires sur le toit et une découpeuse laser.
//  Notations (ordre d'apparition) : E (irradiance, W/m²), P (puissance reçue ou puissance du laser, W), S (aire éclairée, m²), η (rendement, sans unité).
// ====================================================
const { NB, nbf, sci, puissance10, LASERS, CIELS, DECOUPE, PANNEAU } = M;
const SIM_ID = 484, CLE = 'sti1-lumiere-p1';
declarerDefis(SIM_ID, [['puissance', 'Puissance reçue par une surface'], ['rendement', 'Rendement d’un panneau'], ['laser', 'Irradiance d’un laser et choix des lunettes']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_P = <Formule><mi>P</mi><mo>=</mo><mi>E</mi><mo>×</mo><mi>S</mi></Formule>;
const F_E = <Formule><mi>E</mi><mo>=</mo><mfrac><mi>P</mi><mi>S</mi></mfrac></Formule>;
const F_R = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>P</mi><mtext>électrique</mtext></msub><msub><mi>P</mi><mtext>reçue</mtext></msub></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-lum) { max-height: 46vh; } [data-scene-haut] .sp-lum svg { max-height: 40vh; } }';
const ECHELONS = [4, 5, 6, 7, 8], X0 = 90, B0 = 10, H_SOL = 40, L0 = 70, REFLET = 1e7;
const Echelons = ({ v, set }) => <div role="group" aria-label="Échelon des lunettes" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{ECHELONS.map(n => <button key={n} type="button" onClick={() => set(n)} aria-pressed={v === n} style={{ ...stylePetitBouton(v === n, BLEU), minHeight: 40, minWidth: 48 }}>LB{n}</button>)}</div>;

export function SimulationLumiereSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviP, noterP] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [xP, setXP] = useState(X0), [bG, setBG] = useState(B0), [LG, setLG] = useState(L0), [lun, setLun] = useState(null);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 5);
  const Emes = irradianceEn(xP), okSoleil = Emes > 780, kG = M.incidence(H_SOL, bG), okB = kG >= 0.998, EG = M.irradiance(DECOUPE.P, M.aire(M.diametre(LG))), perce = EG >= M.SEUIL_COUPE;
  const ETAPES = [
    { id: 'atelier', titre: 'Un atelier qui vit de lumière',
      texte: <>Sur le toit de cet atelier de métallerie, des panneaux solaires produisent de l’électricité. À l’intérieur, une découpeuse perce des tôles d’acier sans les toucher, avec un faisceau laser.</>,
      tache: { type: 'qcm', q: 'Où la lumière transporte-t-elle de l’énergie ?', ordreFixe: true, bonne: 1,
        options: ['Seulement entre le Soleil et les panneaux du toit', 'Du Soleil aux panneaux, et du laser à la tôle', 'Seulement entre le laser et la tôle d’acier'],
        expl: 'Toute lumière transporte de l’énergie. Celle du Soleil devient en partie de l’électricité. Celle du laser fait fondre l’acier.',
        indice: 'Qu’est-ce qui arrive sur les panneaux ? Et qu’est-ce qui arrive sur la tôle ?' } },
    { id: 'mesurer', titre: 'Mesurer la lumière reçue',
      texte: <>Avant de poser des panneaux, il faut savoir combien d’énergie apporte le Soleil. L’appareil posé dans l’herbe est un <strong>pyranomètre</strong>. Il mesure l’<strong>irradiance</strong>, aussi appelée éclairement énergétique, en <strong>watts par mètre carré</strong> (W/m²).</>,
      tache: { type: 'action', ok: okSoleil, consigne: okSoleil ? 'En plein soleil, l’irradiance est presque neuf fois plus grande qu’à l’ombre de l’arbre.' : 'Tirez le rond blanc pour sortir l’appareil de l’ombre, et regardez l’écran.' } },
    { id: 'sens', titre: 'Que veut dire 800 W/m² ?',
      texte: <>Au soleil, l’appareil affiche <strong>800{NB}W/m²</strong>. L’irradiance se note <strong>E</strong>.</>,
      tache: { type: 'qcm', q: 'Que signifie cette mesure ?', ordreFixe: true, bonne: 2,
        options: ['L’appareil reçoit 800 W à lui tout seul', 'Toute la pelouse reçoit 800 W au total', 'Chaque mètre carré au soleil reçoit 800 W'],
        expl: 'L’irradiance est une puissance reçue par mètre carré. Le capteur est petit : il reçoit beaucoup moins que 800 W, mais l’appareil ramène sa mesure à 1 m².',
        indice: 'Lisez l’unité à voix haute : watts par mètre carré.' } },
    { id: 'puissance', titre: 'La puissance reçue par un panneau',
      retenirTitre: 'Irradiance', retenir: <CarteIrradiance/>,
      texte: <>Le panneau de l’atelier a une surface <strong>S{NB}={NB}2,0{NB}m²</strong>. Il est placé face au Soleil. Fixé à côté, dans la même position, le pyranomètre indique <strong>E{NB}={NB}800{NB}W/m²</strong>. La puissance P reçue par le panneau se calcule par :{F_P}</>,
      tache: { type: 'num', q: 'Puissance P reçue par le panneau', unite: 'W', vrai: 1600, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['P = E × S', 'P = 800 × 2,0 = 1600 W'],
        pieges: [[400, 'Il faut multiplier par la surface, pas diviser.'], [800, 'C’est la puissance reçue par 1 m². Le panneau en a 2.'], [802, 'On multiplie, on n’ajoute pas.'], [1.6, 'C’est la valeur en kilowatts : la réponse est demandée en watts.']],
        expl: 'C’est à peu près la puissance d’un radiateur électrique.', indice: 'Chaque mètre carré reçoit 800 W, et il y en a 2.' } },
    { id: 'incliner', titre: 'Bien incliner le panneau',
      texte: <>Les 1600{NB}W ne sont reçus que si le panneau est bien placé. Ici, le Soleil est à {H_SOL}° au-dessus de l’horizon et le panneau est presque à plat. Tirez son bord pour l’incliner.</>,
      tache: { type: 'action', ok: okB, consigne: okB ? 'Le panneau est face aux rayons : il en intercepte le plus possible.' : kG < 0.9 ? 'Des rayons passent à côté : la puissance reçue est plus petite que 1600 W.' : 'Vous y êtes presque. Comment le panneau doit-il être placé par rapport aux rayons ?' } },
    { id: 'reste', titre: 'Où passe le reste ?',
      retenirTitre: 'Puissance reçue', retenir: <CartePuissance/>,
      texte: <>Le panneau reçoit <strong>1600{NB}W</strong> de lumière. À sa sortie, le voltmètre et l’ampèremètre permettent de calculer la puissance électrique : <strong>320{NB}W</strong>. Il manque 1280{NB}W.</>,
      tache: { type: 'qcm', q: 'Que devient la puissance qui manque ?', ordreFixe: true, bonne: 0,
        options: ['Elle chauffe le panneau ou repart en reflets', 'Elle est détruite à l’intérieur du panneau', 'Elle est stockée pour servir pendant la nuit'],
        expl: 'L’énergie n’est jamais détruite. Le panneau s’échauffe, et une petite partie de la lumière est réfléchie. Un panneau ne stocke rien : il faut une batterie pour cela.',
        indice: 'Touchez une surface sombre laissée au soleil : que remarquez-vous ?' } },
    { id: 'rendement', titre: 'Le rendement du panneau',
      texte: <>Pour comparer deux panneaux, on calcule leur <strong>rendement</strong>, noté η (lettre grecque « êta »){NB}:{F_R}Rappel : le panneau reçoit <strong>1600{NB}W</strong> et fournit <strong>320{NB}W</strong> d’électricité.</>,
      tache: { type: 'num', q: 'Rendement η, en nombre décimal', unite: '(sans unité)', vrai: 0.2, tol: 0.02, affiche: v => nbf(v, 2),
        calcul: () => ['η = frac(P_électrique|P_reçue)', 'η = frac(320|1600) = 0,20'],
        pieges: [[5, 'Le quotient est inversé : un rendement est toujours plus petit que 1.'], [20, 'C’est la valeur en pourcentage. En nombre décimal, 20 % s’écrit 0,20.'], [0.8, 'C’est la part perdue. Le rendement concerne l’électricité fournie.'], [1280, 'C’est la puissance perdue, en watts.']],
        expl: 'Un rendement de 0,20 se dit aussi 20\u00a0%. Les panneaux vendus aujourd’hui ont un rendement de 17 à 23\u00a0%.', indice: 'La puissance utile, l’électricité, se place au numérateur.' } },
    { id: 'faisceaux', titre: 'Lampe ou laser ?',
      retenirTitre: 'Rendement d’un panneau', retenir: <CarteRendement/>,
      texte: <>Entrons dans l’atelier. Pourquoi découper avec un laser, et pas avec une lampe très puissante ? Comparez les deux faisceaux, et les couleurs qu’ils contiennent.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui caractérise la lumière du laser ?', ordreFixe: true, bonne: 3,
        options: ['Un faisceau large qui contient toutes les couleurs', 'Un faisceau étroit qui contient toutes les couleurs', 'Un faisceau large qui contient une seule couleur', 'Un faisceau étroit qui contient une seule couleur'],
        expl: 'La lumière d’un laser est directive : son faisceau s’étale très peu. Elle est monochromatique : elle ne contient qu’une seule longueur d’onde.',
        indice: 'Regardez la tache sur l’écran, puis les bandes de couleur à droite.' } },
    { id: 'concentrer', titre: 'Percer l’acier',
      retenirTitre: 'Lumière d’un laser', retenir: <CarteLaser/>,
      texte: <>La découpeuse a une puissance de <strong>1000{NB}W</strong>, comme un grille-pain. Une lentille concentre son faisceau. Déplacez-la vers le haut ou vers le bas, jusqu’à percer la tôle.</>,
      tache: { type: 'action', ok: perce, consigne: perce ? 'La tôle est percée. La puissance n’a pas changé, mais toute l’énergie arrive sur une tache minuscule.' : LG < 80 ? 'La tache est bien trop large : l’acier ne fond pas. Observez la tache agrandie.' : LG > 100 ? 'Vous avez dépassé la bonne hauteur : la tache s’élargit de nouveau.' : 'La tache rétrécit. Continuez doucement.' } },
    { id: 'irradiance', titre: 'L’irradiance du laser',
      texte: <>La tache la plus fine a une aire de 0,020{NB}mm², soit <strong>S{NB}={NB}2,0{NB}×{NB}10⁻⁸{NB}m²</strong>. La puissance est <strong>P{NB}={NB}1000{NB}W</strong>. On retrouve la même grandeur que pour le Soleil :{F_E}</>,
      tache: { type: 'num', q: 'Irradiance E sur la tôle', unite: 'W/m²', vrai: 5e10, tol: 0.03, affiche: v => sci(v), aide: 'Avec la calculatrice du site ou la vôtre. Pour écrire 3\u00a0×\u00a010⁹, tapez 3e9.',
        calcul: () => ['E = frac(P|S)', 'E = frac(1000|2,0 × 10⁻⁸) = 5,0 × 10¹⁰ W/m²'],
        pieges: [[5e4, 'Vous avez gardé l’aire en mm². Il faut la prendre en m².'], [2e-5, 'Il faut diviser la puissance par l’aire, pas multiplier.'], [2e-11, 'Le quotient est inversé : la puissance est au numérateur.'], [5e-6, 'Le signe de l’exposant de S a été oublié, ou mal tapé.'], [5e10 / 1000, 'La puissance est de 1000 W, pas de 1 W.']],
        expl: 'C’est 50 milliards de watts par mètre carré.', indice: 'La puissance se place au numérateur, l’aire en m² au dénominateur. La tache est minuscule : le résultat est énorme.' } },
    { id: 'chirurgie', titre: 'Du métal à la peau',
      retenirTitre: 'Irradiance d’un laser', retenir: <CarteTache/>,
      texte: <>Un chirurgien coupe aussi avec un laser : le <strong>bistouri laser</strong>. Sa puissance est de 20{NB}W et sa tache mesure 0,2{NB}mm² : son irradiance vaut {puissance10(8)}{NB}W/m². Sur l’échelle, chaque trait multiplie l’irradiance par 10.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne pas opérer avec la découpeuse ?', ordreFixe: true, bonne: 1,
        options: ['Son irradiance serait bien trop faible pour couper', 'Son irradiance est 500 fois trop grande', 'Sa lumière contient des couleurs dangereuses', 'Son faisceau n’est pas assez étroit pour la peau'],
        expl: 'Elle traverserait la peau, et bien plus. L’irradiance décide de l’usage : environ 1000 W/m² pour le Soleil, 10⁸ W/m² pour couper la peau, plus de 10¹⁰ W/m² pour percer l’acier.',
        indice: 'Comparez la place des deux ronds sur l’échelle.' } },
    { id: 'oeil', titre: 'Un petit laser, un grand danger',
      texte: <>Pour montrer un plan au mur, le chef d’atelier utilise un pointeur de <strong>1{NB}mW</strong> seulement. Sa tache fait 1{NB}mm² : l’irradiance vaut 1000{NB}W/m², comme celle du Soleil en été. Pourtant, il ne faut jamais regarder dans le faisceau.</>,
      tache: { type: 'qcm', q: 'Pourquoi est-ce dangereux pour l’œil ?', ordreFixe: true, bonne: 2,
        options: ['L’œil reflète le faisceau vers les autres personnes', 'Le faisceau est trop froid pour l’œil', 'L’œil concentre le faisceau sur la rétine', 'Le faisceau contient des rayons X'],
        expl: 'L’œil agit comme la lentille de la découpeuse. Sur la rétine, la tache est minuscule et l’irradiance devient très grande. Regarder le Soleil en face est dangereux pour la même raison.',
        indice: 'Quelle pièce de la découpeuse ressemble au cristallin de l’œil ?' } },
    { id: 'lunettes', titre: 'Choisir les bonnes lunettes',
      texte: <>La découpeuse est de <strong>classe 4</strong>, la plus dangereuse : un simple reflet peut blesser les yeux et la peau, ou mettre le feu. Elle travaille donc dans un caisson fermé. Pour la réparer, la technicienne doit l’ouvrir. Un reflet pourrait atteindre <strong>{puissance10(7)}{NB}W/m²</strong>. Quel est le plus petit échelon qui la protège ?<Echelons v={lun} set={setLun}/></>,
      tache: { type: 'action', ok: lun === 6, consigne: lun === 6 ? 'LB6 supporte jusqu’à 10⁷ W/m², pour cette longueur d’onde. Des lunettes de soleil, elles, ne protégeraient de rien.' : lun > 6 ? 'Ces lunettes protègent aussi, mais elles sont plus sombres et gênent le travail. Un échelon plus petit suffit.' : lun ? 'L’irradiance du reflet dépasse la valeur maximale de ces lunettes. Choisissez un échelon plus grand.' : 'Comparez l’irradiance du reflet à la dernière colonne du tableau.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Se protéger d’un laser', retenir: <CarteProtection/>,
      texte: <>Une seule grandeur, l’irradiance, a servi du toit jusqu’à la découpeuse :
        <ul style={ULS}><li>800{NB}W/m² sur 2,0{NB}m² : le panneau reçoit 1600{NB}W{NB};</li><li>il fournit 320{NB}W d’électricité : son rendement vaut 0,20{NB};</li><li>1000{NB}W sur 0,020{NB}mm² : 5,0{NB}×{NB}10¹⁰{NB}W/m², l’acier est percé{NB};</li><li>plus l’irradiance est grande, plus la protection doit être forte.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : orientez le panneau, puis essayez quatre lasers.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-lum"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'mesurer') return boite(<ScenePyrano x={xP} onX={setXP} t={tg} etroit={etroit} invite={xP === X0}/>);
    if (idE === 'sens') return boite(<ScenePyrano x={270} t={tg} etroit={etroit}/>);
    if (idE === 'puissance') return boite(<ScenePanneau h={H_SOL} b={50} afficher={reussi ? 'E P' : 'E'} t={tg} etroit={etroit}/>);
    if (idE === 'incliner') return boite(<ScenePanneau h={H_SOL} b={bG} onB={setBG} afficher="E P" t={tg} etroit={etroit} invite={bG === B0}/>);
    if (idE === 'reste') return boite(<SceneBilan Pr={PANNEAU.P} Pe={PANNEAU.Pelec} revele={reussi} t={tg} etroit={etroit}/>);
    if (idE === 'rendement') return boite(<SceneBilan Pr={PANNEAU.P} Pe={PANNEAU.Pelec} revele t={tg} etroit={etroit}/>);
    if (idE === 'faisceaux') return boite(<SceneFaisceaux t={tg} etroit={etroit}/>);
    if (idE === 'concentrer') return boite(<SceneLaser L={LG} onL={setLG} t={tg} etroit={etroit} invite={LG === L0} cacheE/>);
    if (idE === 'irradiance') return boite(<SceneLaser L={100} t={tg} etroit={etroit} cacheE={!reussi}/>);
    if (idE === 'chirurgie') return boite(<SceneUsages t={tg} etroit={etroit}/>);
    if (idE === 'oeil') return boite(<SceneOeil revele={reussi} t={tg} etroit={etroit}/>);
    if (idE === 'lunettes') return boite(<SceneLunettes choix={lun} E={REFLET} etroit={etroit}/>);
    return <SceneAtelier t={tg} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('panneau'), [bX, setBX] = useState(25), [hX, setHX] = useState(35), [ciel, setCiel] = useState('clair'), [SX, setSX] = useState(2), [etaX, setEtaX] = useState(20), [jour, setJour] = useState(0), [toucheP, setToucheP] = useState(false);
  const [LX, setLX] = useState(75), [laser, setLaser] = useState('decoupe'), [toucheL, setToucheL] = useState(false);
  const DUREE = 9, tx = useHorloge(enExplore, `ex${vue}${jour}`, jour ? DUREE : 0), uJ = jour ? Math.min(1, tx / DUREE) : 1, enJour = jour > 0 && uJ < 1, hV = enJour ? Math.round(15 + 50 * Math.sin(Math.PI * uJ)) : hX;
  const kX = M.incidence(hV, bX), EX = CIELS[ciel].E, PX = M.recue(EX, SX, kX), las = LASERS[laser], ELX = M.irradiance(las.P, M.aire(M.diametre(LX))), ech = M.echelon(ELX);
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const regle = (nom, texte, v, min, max, pas, f, dire) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {texte}<input type="range" min={min} max={max} step={pas} value={v} aria-label={nom} aria-valuetext={dire || texte} onChange={ev => f(Number(ev.target.value))} style={{ width: '100%', minHeight: 34 }}/></label>;
  const bougeB = v => { setBX(v); setToucheP(true); }, bougeH = v => { setHX(v); setJour(0); setToucheP(true); };
  const messageP = enJour ? 'La journée passe : regardez la puissance monter, puis redescendre.' : !toucheP ? 'Tirez le bord du panneau, ou le Soleil.' : kX > 0.995 ? 'Face au Soleil : le panneau reçoit le maximum.' : kX > 0.85 ? 'Presque face au Soleil : la perte est faible.' : 'Le panneau est de biais : il intercepte moins de rayons.';
  const messageL = !toucheL ? 'Tirez la lentille pour concentrer le faisceau.' : ELX >= M.SEUIL_COUPE ? 'Assez concentré pour percer l’acier.' : ELX >= 1e8 ? 'L’acier chauffe, mais ne perce pas.' : 'Pas assez concentré pour marquer l’acier.';
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['panneau', 'Le panneau solaire'], ['laser', 'Le laser']]} onChange={v => { setVue(v); setJour(0); }}/></div>
      {vue === 'panneau' ? <div className="lu-ex">
        <div className="lu-col">
          <div><ScenePanneau h={hV} b={bX} onB={bougeB} onH={bougeH} E={EX} S={SX} eta={etaX / 100} afficher="E P Pe" t={tx} etroit={etroit} invite={!toucheP} voile={{ clair: 0, voile: 0.45, couvert: 1 }[ciel]}/></div>
          <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 24 }}>{messageP}</div>
          <button type="button" onClick={() => { setJour(enJour ? 0 : n => n + 1); setToucheP(true); }} style={{ ...styleBouton(true, ORANGE), justifySelf: 'center' }}>{enJour ? 'Arrêter' : 'Faire passer la journée'}</button>
        </div>
        <div className="lu-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
            <label style={{ ...lbl, fontWeight: 700 }}>Ciel<select value={ciel} onChange={ev => { setCiel(ev.target.value); setToucheP(true); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(CIELS).map(([k, c]) => <option key={k} value={k}>{c.nom}, {nbf(c.E)}{NB}W/m²</option>)}</select></label>
            {regle('Surface du panneau', `${nbf(SX, 1)}${NB}m²`, SX, 0.5, 4, 0.1, setSX, `${nbf(SX, 1)} mètres carrés`)}
            {regle('Rendement', `${etaX}${NB}%`, etaX, 10, 25, 1, setEtaX)}
            {regle('Hauteur du Soleil', `${hV}°`, hV, 15, 75, 1, bougeH)}
            {regle('Inclinaison du panneau', `${bX}°`, bX, 0, 90, 1, bougeB)}
          </div>
          <div><CourbeInclinaison h={hV} b={bX} E={EX} S={SX} etroit={etroit}/></div>
        </div>
      </div> : <div className="lu-ex">
        <div className="lu-col">
          <div><SceneLaser L={LX} onL={v => { setLX(v); setToucheL(true); }} P={las.P} nomP={las.txt} t={tx} etroit={etroit} invite={!toucheL}/></div>
          <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 24 }}>{messageL}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('puissance', las.txt)}{puce('classe du laser', las.classe, las.classe === '4' ? ROUGE : undefined)}{puce('lunettes', ech ? `LB${ech}` : 'aucune', BLEU)}</div>
        </div>
        <div className="lu-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
            <label style={{ ...lbl, fontWeight: 700 }}>Laser<select value={laser} onChange={ev => { setLaser(ev.target.value); setToucheL(true); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(LASERS).map(([k, l]) => <option key={k} value={k}>{l.nom}, {l.txt}</option>)}</select></label>
            {regle('Hauteur de la lentille', `${LX}${NB}mm`, LX, 60, 110, 1, v => { setLX(v); setToucheL(true); }, `${LX} millimètres`)}
          </div>
          <div><EchelleIrradiance E={ELX} nom={las.nom} etroit={etroit}/></div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Lunettes : plus petit échelon capable d’arrêter ce faisceau à l’endroit de la tache, pour un laser continu entre 315 et 1400{NB}nm.</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('puissance');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', lb: null, verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok, td = useHorloge(enDefi, d ? d.genre : '', 1.2);
  const modifier = x => setDefi(o => ({ ...o, ...x, verifie: false }));
  const complet = d && defi.n !== '' && (d.genre !== 'laser' || !!defi.lb);
  const chiffres = d && (d.genre === 'laser' ? sci(d.E) : d.genre === 'rendement' ? nbf(d.vrai, 1) : nbf(d.vrai, d.vrai < 10 ? 1 : 0));
  const verifier = () => {
    const x = lireNombre(defi.n), pr = (y, t = 0.03) => Math.abs(x - y) <= t * Math.abs(y); let ok, msg;
    const refuse = m => setDefi(o => ({ ...o, verifie: true, ok: false, msg: m }));
    if (!Number.isFinite(x) || x <= 0) { refuse('Écrivez un nombre positif.'); return; }
    if (d.genre === 'puissance') { ok = pr(d.vrai); msg = ok ? 'Juste.' : pr(d.E / d.S) ? 'Il faut multiplier l’irradiance par la surface, pas diviser.' : pr(d.vrai / 1000) ? 'C’est la valeur en kilowatts : la réponse est demandée en watts.' : 'Partez de la puissance reçue par 1 m², puis tenez compte de la surface.'; }
    else if (d.genre === 'rendement') { ok = pr(d.vrai, 0.04); const Pr = d.E * d.S; msg = ok ? 'Juste.' : pr(d.vrai / 100, 0.04) ? 'Le calcul est bon. Il reste à l’écrire en pourcentage.' : pr(100 * d.Pe / d.E, 0.04) ? 'Vous avez oublié la surface du panneau dans la puissance reçue.' : pr(Pr / d.Pe, 0.04) || pr(100 * Pr / d.Pe, 0.04) ? 'Le quotient est inversé.' : pr(100 - d.vrai) ? 'C’est la part perdue.' : 'Calculez d’abord la puissance reçue, puis comparez-lui la puissance électrique.'; }
    else {
      const okE = pr(d.E, 0.05); if (okE && !defi.lb) { refuse('L’irradiance est juste. Choisissez maintenant les lunettes.'); return; }
      ok = okE && defi.lb === d.vrai; msg = ok ? 'Juste : c’est le plus petit échelon qui protège.' : !okE ? (pr(d.P * d.S) ? 'Il faut diviser la puissance par l’aire, pas multiplier.' : pr(d.S / d.P) ? 'Le quotient est inversé.' : 'Reprenez l’irradiance : attention aux puissances de 10.') : defi.lb > d.vrai ? 'L’irradiance est juste. Ces lunettes protègent, mais un échelon plus petit suffit.' : 'L’irradiance est juste. Mais ces lunettes ne la supportent pas.';
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) ({ puissance: noterP, rendement: noterR, laser: noterL })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['puissance', 'Puissance reçue'], ['rendement', 'Rendement'], ['laser', 'Laser et lunettes']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ puissance: 'la puissance reçue', rendement: 'le rendement d’un panneau', laser: 'un laser et ses lunettes' }[d.genre]}</div>
    {d.genre === 'puissance' && <div style={lbl}>Face au Soleil, {d.txt} a une surface de <strong>{nbf(d.S, d.S < 0.1 ? 3 : 1)}{NB}m²</strong>. L’irradiance mesurée vaut <strong>{nbf(d.E)}{NB}W/m²</strong>. Quelle puissance reçoit cette surface ?</div>}
    {d.genre === 'rendement' && <div style={lbl}>Un panneau de <strong>{nbf(d.S, 1)}{NB}m²</strong> est face au Soleil. L’irradiance vaut <strong>{nbf(d.E)}{NB}W/m²</strong>. Le panneau fournit <strong>{nbf(d.Pe)}{NB}W</strong> d’électricité. Quel est son rendement ?</div>}
    {d.genre === 'laser' && <div style={lbl}>Le faisceau d’{d.txt} a une puissance de <strong>{nbf(d.P, d.P < 1 ? 1 : 0)}{NB}W</strong>. Il éclaire une tache d’aire <strong>{puissance10(Math.round(Math.log10(d.S)))}{NB}m²</strong>. Calculez l’irradiance, puis choisissez le plus petit échelon qui protège.</div>}
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{{ puissance: 'Puissance reçue', rendement: 'Rendement', laser: 'Irradiance' }[d.genre]}<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => modifier({ n: ev.target.value })} inputMode={d.genre === 'laser' ? 'text' : 'decimal'} aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{{ puissance: 'W', rendement: '%', laser: 'W/m²' }[d.genre]}</span></label>
    {d.genre === 'laser' && <><div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Pour écrire 3 × 10⁹, tapez 3e9.</div><Echelons v={defi.lb} set={v => modifier({ lb: v })}/></>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ puissance: <>La puissance reçue vaut {F_P} avec E en W/m² et S en m².</>, rendement: <>Commencez par la puissance reçue : {F_P} Le rendement vaut ensuite {F_R}</>, laser: <>L’irradiance vaut {F_E} avec S en m². Les lunettes conviennent si leur irradiance maximale est au moins égale à cette valeur.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'puissance' && <div>P = E × S = {nbf(d.E)} × {nbf(d.S, d.S < 0.1 ? 3 : 1)} = {chiffres}{NB}W.</div>}
      {d.genre === 'rendement' && <div>{indicesProfond(`Puissance reçue : ${nbf(d.E)} × ${nbf(d.S, 1)} = ${nbf(d.E * d.S)} W. Rendement : η = frac(${nbf(d.Pe)}|${nbf(d.E * d.S)}) = ${nbf(d.vrai / 100, 3)}, soit ${chiffres} %.`)}</div>}
      {d.genre === 'laser' && <div>{indicesProfond(`E = frac(${nbf(d.P, d.P < 1 ? 1 : 0)}|${puissance10(Math.round(Math.log10(d.S)))}) = ${chiffres} W/m². Le plus petit échelon qui supporte cette irradiance est LB${d.vrai}, prévu jusqu’à ${sci(M.limiteLB(d.vrai), 0, true)} W/m².`)}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'laser') return <SceneLunettes choix={defi.lb} E={d.E} neutre={!gagne} cacheE={!gagne} source="faisceau" etroit={etroit}/>;
    return <ScenePanneau h={H_SOL} b={50} E={d.E} S={d.S} eta={d.genre === 'rendement' ? d.vrai / 100 : 0.2} afficher={d.genre === 'rendement' ? (gagne ? 'E P Pe' : 'E Pe') : gagne ? 'E P' : 'E'} t={td} etroit={etroit} legende={d.genre === 'puissance' ? 'surface face au Soleil, vue de côté' : undefined}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>L’atelier</strong> est inventé, ainsi que les valeurs mesurées (800{NB}W/m² au soleil, 90{NB}W/m² à l’ombre, 320{NB}W d’électricité, aire des taches, irradiance du reflet).</li>
      <li><strong>Soleil</strong> : ses rayons sont dessinés parallèles. Le modèle ne compte que la lumière qui vient directement du Soleil ; en réalité, le ciel et le sol en renvoient aussi. Dans l’exploration, la valeur du ciel est l’irradiance d’une surface face au Soleil ; elle ne change pas avec l’heure, alors qu’en vrai elle est plus faible matin et soir.</li>
      <li><strong>Ciel</strong> : 1000{NB}W/m² par ciel clair est la valeur utilisée pour tester les panneaux (photovoltaique.info). Ciel voilé et ciel couvert : ordres de grandeur.</li>
      <li><strong>Panneau</strong> : rendement supposé constant. En réalité, il baisse quand le panneau chauffe. Rendements courants de 17 à 23{NB}% (photovoltaique.info).</li>
      <li><strong>Laser</strong> : la puissance est supposée répartie de façon égale sur une tache ronde. La lentille ne peut pas réduire la tache à un point : ici, le plus petit diamètre est de 0,16{NB}mm. Le faisceau est dessiné en rouge ; celui d’une découpeuse est invisible.</li>
      <li><strong>Percer l’acier</strong> : le seuil de {puissance10(10)}{NB}W/m² est un ordre de grandeur. Il dépend du métal, de son épaisseur et de la vitesse de découpe.</li>
      <li><strong>Bistouri laser</strong> : 20{NB}W fait partie des puissances utilisées en chirurgie (INRS). L’aire de sa tache est une valeur plausible.</li>
      <li><strong>Lunettes</strong> : tableau de la norme EN 207 pour un faisceau continu, entre 315 et 1400{NB}nm. Le vrai choix se fait avec le fabricant et la personne chargée de la sécurité laser.</li>
      <li><strong>Classes et prévention</strong> : INRS, « Rayonnement laser ». Dans l’exploration, l’appareil entier peut avoir une classe plus basse que son laser si le faisceau est totalement enfermé.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc_(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .lu-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .lu-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .lu-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .lu-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .lu-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .lu-ex > *, .lu-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Énergie de la lumière : irradiance, panneau solaire et laser</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment la lumière peut-elle alimenter un atelier, et percer une tôle d’acier ?</div>
      {!enExplore && <div className="lu-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ puissance: suiviP, rendement: suiviR, laser: suiviL }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc_('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>En hiver, le Soleil est bas : quelle inclinaison choisir quand il est à 20° ?</li>
            <li>Quelle surface faut-il pour obtenir 500{NB}W d’électricité par ciel clair ? Et par ciel couvert ?</li>
            <li>Le panneau doit rester fixe toute la journée : quelle inclinaison garder ?</li>
            <li>Le bistouri laser peut-il percer l’acier ? Et le graveur de bureau ?</li>
            <li>À quelle hauteur de lentille la découpeuse cesse-t-elle de percer ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>L’irradiance, en W/m², est la puissance reçue par chaque mètre carré. Un pyranomètre la mesure.</li><li>Puissance reçue par une surface face aux rayons :{F_P}</li><li>Rendement d’un panneau :{F_R}</li><li>Lumière laser : une seule longueur d’onde, un faisceau étroit, facile à concentrer.</li><li>Plus la tache est petite, plus l’irradiance est grande, et plus il faut se protéger.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
