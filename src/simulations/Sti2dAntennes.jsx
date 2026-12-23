import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dAntennesModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { StyleAntennes, SceneMaison, SceneOndes, Echelle, SceneAntenne, CourbeAccord, SceneTailles, SceneTransposition, SceneSupports, SceneCanaux, CarteLambda, CarteDomaines, CarteAntennes, CarteTransposition, CarteSupports } from "./Sti2dAntennesScenes";

// ====================================================
// SIM 482 — « Ondes électromagnétiques : longueur d'onde, domaines et taille d'une antenne » (Tle STI2D, « Ondes électromagnétiques »).
//  Capacités, modèle et sources : en-tête de sti2dAntennesModele.js. Fil : la sonde sans fil d'une station météo.
//  Notations (ordre d'apparition) : f (fréquence, Hz), λ (longueur d'onde, m), c (célérité dans le vide, m/s), ℓ (longueur de l'antenne, m).
// ====================================================
const { NB, nbf, SERVICES } = M;
const SIM_ID = 482, CLE = 'sti2-antennes-p1';
declarerDefis(SIM_ID, [['antenne', 'Calculer la longueur d’une antenne'], ['service', 'Retrouver un service radio'], ['canal', 'Placer une station de radio']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const fq = f => (f % 1e9 === 0 ? `${f / 1e9}${NB}GHz` : f >= 1e9 ? `${nbf(f / 1e9, f % 1e8 ? 3 : 1)}${NB}GHz` : `${nbf(f / 1e6, 0)}${NB}MHz`);
const F_LAMBDA = <Formule><mi>λ</mi><mo>=</mo><mfrac><mi>c</mi><mi>f</mi></mfrac></Formule>;
const F_QUART = <Formule><mi>ℓ</mi><mo>=</mo><mfrac><mi>λ</mi><mn>4</mn></mfrac></Formule>;
const pasDe = f => (f < 3e8 ? 0.01 : f < 1e9 ? 0.005 : 0.001);
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-ant) { max-height: 46vh; } [data-scene-haut] .sp-ant svg { max-height: 40vh; } }';

export function SimulationAntennesSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviS, noterS] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [curG, setCurG] = useState(1.5e8), [lG, setLG] = useState(0.3), [radioG, setRadioG] = useState('fm'), [casG, setCasG] = useState('sans');
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 1.9), lamG = M.lambda(curG);
  const okCur = Math.abs(lamG / 0.125 - 1) < 0.04, okFm = M.etatAntenne(lG, 100e6).n >= 0.97;
  const ETAPES = [
    { id: 'maison', titre: 'Une température sans fil',
      texte: <>Une station météo a deux parties. La <strong>sonde</strong>, dans le jardin, mesure la température de l’air. L’<strong>écran</strong>, dans la maison, l’affiche. Aucun fil ne les relie.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui transporte la température jusqu’à l’écran ?', ordreFixe: true, bonne: 1,
        options: ['Un son trop aigu pour l’oreille, qui fait vibrer l’air puis le mur', 'Une onde électromagnétique, émise par l’antenne de la sonde', 'Un courant électrique, qui passe dans l’air du jardin'],
        expl: 'La sonde émet une onde radio : c’est une onde électromagnétique, comme la lumière. Elle n’a pas besoin de matière pour se propager. Elle va aussi dans l’air, et traverse les murs en s’affaiblissant.',
        indice: 'Regardez la petite tige noire au sommet de la sonde : qu’est-ce qui en part ?' } },
    { id: 'relation', titre: 'Fréquence et longueur d’onde',
      texte: <>Voici deux ondes radio au-dessus d’une règle graduée en mètres. La <strong>fréquence</strong> f est le nombre de vibrations par seconde. La <strong>longueur d’onde</strong> λ est la distance entre deux crêtes voisines. Les deux ondes avancent à la même vitesse, très ralentie ici.</>,
      tache: { type: 'qcm', q: 'Quand la fréquence est doublée, que devient la longueur d’onde ?', ordreFixe: true, bonne: 2,
        options: ['Elle est multipliée par deux', 'Elle ne change pas, car la vitesse est la même', 'Elle est divisée par deux'],
        expl: 'À 100 MHz, λ = 3 m. À 200 MHz, λ = 1,5 m. Plus la fréquence est grande, plus la longueur d’onde est petite.',
        indice: 'Mesurez avec la règle la double flèche orange de chaque onde.' } },
    { id: 'lambda', titre: 'La longueur d’onde de la sonde',
      texte: <>Dans le vide, toutes les ondes électromagnétiques ont la même <strong>célérité</strong> c = 3,00 × 10⁸{NB}m/s. Dans l’air, on prend la même valeur. La longueur d’onde se calcule par :{F_LAMBDA}La sonde émet à la fréquence f = <strong>434{NB}MHz</strong>, soit 434 × 10⁶{NB}Hz.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ de la sonde', unite: 'm', vrai: M.lambda(434e6), tol: 0.02, cs: 3, affiche: v => nbf(v, 3),
        calcul: () => ['λ = frac(c|f)', 'λ = frac(3,00 × 10⁸|434 × 10⁶) = 0,691 m'],
        pieges: [[1.4467, 'La fraction est inversée : c est au numérateur, f au dénominateur.'], [691244, 'La fréquence doit être en hertz : 434 MHz = 434 × 10⁶ Hz.'], [69.12, 'C’est la valeur en centimètres : la réponse est demandée en mètres.'], [691.2, 'Vérifiez les puissances de 10 : 1 MHz = 10⁶ Hz.']],
        expl: 'Environ 69 cm entre deux crêtes.', indice: 'Remplacez c et f par leurs valeurs, avec f en hertz, puis divisez.' } },
    { id: 'domaines', titre: 'La grande famille des ondes',
      retenirTitre: 'Longueur d’onde', retenir: <CarteLambda/>,
      texte: <>Les ondes électromagnétiques sont rangées sur une échelle, par fréquence. Chaque graduation est 1000 fois plus grande que la précédente. En bas, une loupe montre les ondes radio utilisées pour communiquer. La <strong>sonde météo</strong> y a sa place.</>,
      tache: { type: 'qcm', q: 'Quel classement va de la plus grande à la plus petite longueur d’onde ?', ordreFixe: true, bonne: 0,
        options: ['Radio FM, Wi-Fi, télécommande infrarouge', 'Télécommande infrarouge, Wi-Fi, radio FM', 'Wi-Fi, radio FM, télécommande infrarouge'],
        expl: 'Vers la droite, la fréquence augmente et la longueur d’onde diminue : environ 3 m pour la radio FM, 12,5 cm pour le Wi-Fi, 1 µm pour l’infrarouge d’une télécommande.',
        indice: 'Lisez les nombres orange : dans quel sens diminuent-ils ?' } },
    { id: 'placer', titre: 'Placer une onde sur l’échelle',
      texte: <>Un appareil du salon utilise une onde de longueur d’onde λ = <strong>12,5{NB}cm</strong>. Déplacez le curseur blanc jusqu’à cette longueur d’onde. Quel service radio trouvez-vous ?</>,
      tache: { type: 'action', ok: okCur, consigne: okCur ? `C’est le Wi-Fi, à 2,4${NB}GHz : 12,5${NB}cm d’une crête à la suivante.` : lamG > 0.125 ? 'La longueur d’onde est encore trop grande : allez vers les fréquences plus grandes.' : 'La longueur d’onde est maintenant trop petite : revenez vers la gauche.' } },
    { id: 'fm', titre: 'Régler une antenne',
      retenirTitre: 'Domaines des ondes électromagnétiques', retenir: <CarteDomaines/>,
      texte: <>Pour capter une onde, il faut une <strong>antenne</strong> : ici, une simple tige métallique. L’onde y fait osciller des électrons, en vert. L’onde et la tige sont dessinées à la même échelle. Commençons par une radio FM : λ = 3,00{NB}m. Tirez le bout de la tige.</>,
      tache: { type: 'action', ok: okFm, consigne: okFm ? `Signal maximal pour une tige de ${M.enCm(lG)}. Trop courte ou trop longue, elle capte beaucoup moins bien.` : `Cherchez la longueur ℓ qui donne le signal le plus fort. Ici : ${M.enCm(lG)}.` } },
    { id: 'quart', titre: 'Une règle pour toutes les tiges',
      texte: <>Le meilleur signal en FM demande une tige de <strong>75{NB}cm</strong>, pour λ = 3,00{NB}m. Comparez avec la radio numérique DAB+, à une autre fréquence. L’antenne y est aussi réglée au mieux.
        <div style={{ marginTop: 8 }}><Seg label="Radio reçue" valeur={radioG} onChange={setRadioG} options={[['fm', 'FM, 100 MHz'], ['dab', 'DAB+, 200 MHz']]}/></div></>,
      tache: { type: 'qcm', q: 'Quel lien y a-t-il entre la meilleure longueur ℓ et λ ?', ordreFixe: true, bonne: 1,
        options: ['ℓ est la moitié de λ', 'ℓ est le quart de λ', 'ℓ est égale à λ'],
        expl: 'ℓ = frac(λ|4) dans les deux cas : 75 cm pour 3,00 m, et 37,5 cm pour 1,50 m. On parle d’antenne quart d’onde.',
        indice: 'Combien de fois faut-il mettre la tige bout à bout pour couvrir une longueur d’onde ?' } },
    { id: 'demi', titre: 'Deux brins au lieu d’un',
      texte: <>Une antenne de télévision n’est pas une simple tige. Son élément principal est fait de <strong>deux brins</strong> identiques, avec le câble au milieu. Ici, λ = 50{NB}cm et chaque brin mesure un quart d’onde.</>,
      tache: { type: 'qcm', q: 'Quelle est la longueur totale ℓ de cette antenne ?', ordreFixe: true, bonne: 2,
        options: [`12,5${NB}cm, un quart de la longueur d’onde`, `50${NB}cm, une longueur d’onde entière`, `25${NB}cm, la moitié de la longueur d’onde`],
        expl: 'Deux brins d’un quart d’onde font une demi-onde : ℓ = frac(λ|2) = 25 cm. C’est une antenne demi-onde, ou dipôle.',
        indice: 'Calculez la longueur d’un brin, puis ajoutez le second.' } },
    { id: 'sonde', titre: 'L’antenne de la sonde',
      texte: <>Revenons au jardin. La longueur d’onde de la sonde vaut λ = <strong>0,691{NB}m</strong>. Son antenne est une tige quart d’onde :{F_QUART}</>,
      tache: { type: 'num', q: 'Longueur ℓ de l’antenne de la sonde', unite: 'cm', vrai: M.quart(434e6) * 100, tol: 0.03, cs: 3, affiche: v => nbf(v, 1),
        calcul: () => ['ℓ = frac(λ|4)', 'ℓ = frac(0,691|4) = 0,173 m = 17,3 cm'],
        pieges: [[0.1728, 'C’est la valeur en mètres : convertissez-la en centimètres.'], [34.55, 'C’est la moitié de λ. Une tige simple mesure un quart de λ.'], [276.4, 'Il faut diviser par 4, pas multiplier.'], [69.1, 'C’est toute la longueur d’onde : prenez-en le quart.']],
        expl: 'Une tige de 17 cm : c’est bien la taille de l’antenne au sommet de la sonde.', indice: 'Divisez λ par 4, puis passez des mètres aux centimètres.' } },
    { id: 'tailles', titre: 'Des kilomètres aux centimètres',
      retenirTitre: 'Taille d’une antenne', retenir: <CarteAntennes/>,
      texte: <>Voici quatre appareils, chacun dessiné à sa propre échelle. Les fréquences sont en bleu. En vert, la longueur d’un quart d’onde.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’antenne Wi-Fi d’un téléphone est-elle invisible ?', ordreFixe: true, bonne: 0,
        options: ['Sa fréquence est élevée : l’antenne est assez petite pour tenir dans le boîtier', 'Un téléphone n’a pas d’antenne : c’est son écran tactile qui capte les ondes Wi-Fi', 'Sa fréquence est faible : une antenne très courte suffit pour capter le signal'],
        expl: 'À 2,4 GHz, un quart d’onde mesure 3,1 cm. À 162 kHz, il mesure 463 m ! Le pylône d’Allouis, dans le Cher, en fait 350 : plus court qu’un quart d’onde, il faut des circuits pour compenser.',
        indice: 'Comparez les nombres bleus et les nombres verts, de gauche à droite.' } },
    { id: 'message', titre: 'Et si l’on émettait la voix directement ?',
      texte: <>Une voix ou une musique contient des fréquences assez basses, par exemple <strong>1{NB}kHz</strong>. Imaginons une onde électromagnétique à cette fréquence, sans rien changer. Sa longueur d’onde serait λ = 300{NB}km.</>,
      tache: { type: 'qcm', q: 'Quelle antenne quart d’onde faudrait-il ?', ordreFixe: true, bonne: 2,
        options: [`Une tige de 75${NB}cm`, `Un pylône de 75${NB}m`, `Une tige de 75${NB}km`],
        expl: 'frac(300 km|4) = 75 km : impossible à construire. On déplace donc l’information vers les hautes fréquences, autour d’une onde appelée porteuse. C’est une transposition de fréquence.',
        indice: 'Divisez 300 km par 4. Gardez l’unité.' } },
    { id: 'transposition', titre: 'Deux radios dans le même air',
      texte: <>Deux radios émettent en même temps. Chaque bosse montre les fréquences occupées par un programme. Essayez les trois cas, et regardez ce qui se passe dans l’air.
        <div style={{ marginTop: 8 }}><Seg label="Les radios émettent" valeur={casG} onChange={setCasG} options={[['sans', 'sans porteuse'], ['meme', 'même porteuse'], ['deux', 'deux porteuses']]}/></div></>,
      tache: { type: 'qcm', q: 'Comment recevoir un seul des deux programmes ?', ordreFixe: true, bonne: 1,
        options: ['Il faut que les deux radios partagent la même porteuse', 'Il faut une porteuse différente pour chaque radio', 'Il faut que les deux radios émettent sans porteuse'],
        expl: 'Avec 98 et 102 MHz, les programmes occupent des fréquences différentes. Le récepteur garde celles qui l’intéressent : c’est ce que l’on fait en choisissant une station.',
        indice: 'Dans quel cas les deux bosses ne se recouvrent-elles pas ?' } },
    { id: 'supports', titre: 'Radio, infrarouge ou fibre ?',
      retenirTitre: 'Transposer pour transmettre', retenir: <CarteTransposition/>,
      texte: <>Trois façons de transmettre une information, avec le même mur au milieu. Toutes utilisent une onde électromagnétique.</>,
      tache: { type: 'qcm', q: 'Que montre cette comparaison ?', ordreFixe: true, bonne: 0,
        options: ['L’onde radio traverse le mur, l’infrarouge est arrêté', 'L’infrarouge traverse le mur, l’onde radio est arrêtée', 'La lumière traverse le mur sans l’aide de la fibre'],
        expl: 'La radio convient à la sonde du jardin. L’infrarouge suffit dans une seule pièce. La fibre guide la lumière : il faut la poser, mais elle porte beaucoup d’informations sur de longues distances.',
        indice: 'Pour chaque ligne, regardez ce qui arrive à droite du mur.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Trois supports', retenir: <CarteSupports/>,
      texte: <>La fréquence choisie décide de tout :
    <ul style={ULS}><li>elle fixe la longueur d’onde : 0,691{NB}m pour la sonde ;</li><li>elle fixe la taille de l’antenne : 17{NB}cm pour une tige quart d’onde ;</li><li>elle évite les mélanges : à chaque émetteur sa porteuse.</li></ul>
    <div style={{ marginTop: 6 }}>À vous d’explorer : une seule antenne, sept appareils à recevoir.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const sceneGuide = () => {
    const boite = x => <div className="sp-ant"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'maison') return <SceneMaison t={tg} etroit={etroit}/>;
    if (idE === 'relation') return boite(<SceneOndes rangs={[100e6, 200e6]} t={tg} etroit={etroit}/>);
    if (idE === 'lambda') return <SceneMaison t={tg} etroit={etroit}/>;
    if (idE === 'domaines') return boite(<Echelle etroit={etroit}/>);
    if (idE === 'placer') return boite(<Echelle etroit={etroit} grand={!etroit} curseur={curG} onCurseur={setCurG}/>);
    if (idE === 'fm') return boite(<SceneAntenne l={lG} f={100e6} t={tg} etroit={etroit} onL={setLG} invite={Math.abs(lG - 0.3) < 1e-9} nom="radio FM"/>);
    if (idE === 'quart') return boite(<SceneAntenne l={M.quart(SERVICES[radioG].f)} f={SERVICES[radioG].f} t={tg} etroit={etroit} nom={SERVICES[radioG].nom}/>);
    if (idE === 'demi') return boite(<SceneAntenne dipole l={0.125} f={600e6} t={tg} etroit={etroit} coteL={!!(guide.reussies && guide.reussies[idx])} nom="télévision"/>);
    if (idE === 'sonde') return boite(<SceneAntenne l={M.quart(434e6)} f={434e6} t={tg} etroit={etroit} coteL={!!(guide.reussies && guide.reussies[idx])} nom="sonde"/>);
    if (idE === 'tailles') return boite(<SceneTailles etroit={etroit}/>);
    if (idE === 'message') return boite(<SceneTailles etroit={etroit}/>);
    if (idE === 'transposition') return boite(<SceneTransposition cas={casG} t={tg} etroit={etroit}/>);
    if (idE === 'supports') return boite(<SceneSupports t={tg} etroit={etroit}/>);
    return <SceneMaison t={tg} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [sv, setSv] = useState('fm'), [lX, setLX] = useState(0.4), [touche, setTouche] = useState(false);
  const tx = useHorloge(enExplore, 'explore', 1.2), S = SERVICES[sv], E = M.etatAntenne(lX, S.f);
  const regler = v => { setLX(v); setTouche(true); }, choisir = k => { setSv(k); setTouche(true); };
  const message = E.etat === 'accord' ? `Antenne bien réglée pour ${S.objet} : elle mesure environ un quart d’onde.`
    : E.etat === 'courte' ? 'Antenne trop courte pour cette onde : allongez-la.'
      : E.etat === 'longue' ? 'Antenne trop longue pour cette onde : raccourcissez-la.'
        : 'Antenne plus longue qu’une demi-onde : la réception devient irrégulière et n’est pas calculée ici. Raccourcissez-la.';
  const accueil = !touche ? 'Tirez le bout de la tige, ou touchez un point de couleur du graphique.' : E.etat === 'accord' ? 'Gardez cette longueur et choisissez un autre appareil.' : 'Cherchez le signal maximal.';
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const exploration = (
    <div className="an-ex">
      <div className="an-col">
        <div><SceneAntenne l={lX} f={S.f} t={tx} etroit={etroit} onL={regler} pas={pasDe(S.f)} invite={!touche} nom={S.nom}/></div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 45 }}>{message}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('longueur d’onde λ', M.longueur(M.lambda(S.f)), ORANGE)}{puce('antenne ℓ', M.enCm(lX), VERT)}{puce('ℓ comparée à λ', `${nbf(100 * E.x, 0)}${NB}% de λ`)}</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{accueil}</div>
      </div>
      <div className="an-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <label style={{ ...lbl, fontWeight: 700 }}>L’appareil à recevoir<select value={sv} onChange={ev => choisir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{M.ORDRE.map(k => <option key={k} value={k}>{SERVICES[k].nom}, {fq(SERVICES[k].f)}</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Longueur de l’antenne : {M.enCm(lX)}<input type="range" min={0} max={1} step={0.002} value={M.logPos(lX, 0.01, 1.5)} aria-label="Longueur de l’antenne" aria-valuetext={M.enCm(lX)} onChange={ev => { const v = M.logInv(Number(ev.target.value), 0.01, 1.5), p = v < 0.1 ? 0.001 : v < 0.4 ? 0.005 : 0.01; regler(Math.round(v / p) * p); }} style={{ width: '100%', minHeight: 34 }}/></label>
        </div>
        <div><CourbeAccord l={lX} choisi={sv} onService={choisir} etroit={etroit}/></div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('antenne');
  const nouveauDefi = g => setDefi(o => { const n = M.tirageDefi(g, o && o.d); return { d: n, rep: g === 'canal' ? n.dep : '', verifie: false, ok: false, msg: '' }; });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, td = useHorloge(enDefi, d ? d.genre : '', 1.2), gagne = !!defi && defi.verifie && defi.ok;
  const repondre = v => setDefi(o => ({ ...o, rep: v, verifie: false }));
  const lamD = d && d.genre === 'antenne' ? M.lambda(d.f) : 0, complet = d && (d.genre === 'canal' || defi.rep !== '');
  const verifier = () => {
    let ok = false, msg = '';
    if (d.genre === 'antenne') {
      const x = lireNombre(defi.rep), pr = v => Math.abs(x - v) <= 0.04 * v, v = d.vrai, autre = d.type === 'quart' ? 2 * v : v / 2;
      if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif, en centimètres.' })); return; }
      ok = pr(v); msg = ok ? 'Juste.' : pr(100 * lamD) ? 'C’est la longueur d’onde entière. Il reste à en prendre la bonne part.' : pr(autre) ? (d.type === 'quart' ? 'C’est la moitié de λ. Une tige quart d’onde mesure le quart de λ.' : 'C’est le quart de λ : un seul brin. L’antenne demi-onde en a deux.') : pr(v / 100) ? 'C’est la valeur en mètres : la réponse est demandée en centimètres.' : 'Calculez d’abord λ avec f en hertz, puis prenez-en la bonne part, et convertissez en centimètres.';
    } else if (d.genre === 'service') {
      if (!defi.rep) msg = 'Choisissez un service avant de vérifier.';
      else { ok = defi.rep === d.id; msg = ok ? 'Juste.' : `${M.SERVICES[defi.rep].f < SERVICES[d.id].f ? 'La fréquence cherchée est plus grande' : 'La fréquence cherchée est plus petite'}. Calculez f à partir de λ, puis placez-la sur l’échelle.`; }
    } else { const g = d.occ.find(o => M.melange(o, defi.rep)); ok = g === undefined; msg = ok ? 'Juste : la nouvelle station ne recouvre aucune autre.' : `La nouvelle station recouvre celle de ${nbf(g, 1)} MHz : les deux programmes se mélangent.`; }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) ({ antenne: noterA, service: noterS, canal: noterC })[d.genre](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['antenne', 'Longueur'], ['service', 'Quel service ?'], ['canal', 'Placer une station']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ antenne: 'la longueur d’une antenne', service: 'retrouver un service radio', canal: 'placer une station de radio' }[d.genre]}</div>
    {d.genre === 'antenne' && <><div style={lbl}>On fabrique l’antenne {d.le.replace(/^une? /, m => (m === 'un ' ? 'd’un ' : 'd’une '))}, qui fonctionne à f = <strong>{fq(d.f)}</strong>. C’est {d.type === 'quart' ? <>une tige <strong>quart d’onde</strong></> : <>une antenne <strong>demi-onde</strong>, à deux brins</>}. Donnée : c = 3,00 × 10⁸{NB}m/s.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Longueur totale ℓ de l’antenne<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.rep} onChange={ev => repondre(ev.target.value)} inputMode="decimal" aria-label="Longueur de l’antenne, en centimètres" style={{ ...champ, width: 120 }}/>cm</span></label></>}
    {d.genre === 'service' && <><div style={lbl}>Un appareil reçoit une onde de longueur d’onde λ = <strong>{M.longueur(d.lam)}</strong>. Donnée : c = 3,00 × 10⁸{NB}m/s. L’échelle donne les fréquences des services.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Service reçu<select value={defi.rep} onChange={ev => repondre(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">choisir…</option>{['fm', 'dab', 'tnt', 'wifi', '5g'].map(k => <option key={k} value={k}>{SERVICES[k].nom}</option>)}</select></label></>}
    {d.genre === 'canal' && <div style={lbl}>Quatre stations émettent déjà. Une cinquième ouvre : sa porteuse est sur une fréquence occupée. Déplacez-la jusqu’à une place libre. Chaque station occupe 0,2{NB}MHz.</div>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ antenne: <>La longueur d’onde vaut {F_LAMBDA} avec f en hertz (1{NB}MHz = 10⁶{NB}Hz ; 1{NB}GHz = 10⁹{NB}Hz). Une tige quart d’onde en mesure le quart, une antenne demi-onde la moitié.</>, service: <>Calculez la fréquence : <Formule><mi>f</mi><mo>=</mo><mfrac><mi>c</mi><mi>λ</mi></mfrac></Formule> avec λ en mètres. Cherchez ensuite cette fréquence sur l’échelle.</>, canal: 'Cherchez un trou entre deux bosses bleues, assez large pour la bosse orange.' }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'antenne' && <div>{indicesProfond(`λ = frac(3,00 × 10⁸|${d.f / 1e6} × 10⁶) = ${M.longueur(lamD)}. Antenne ${d.type === 'quart' ? 'quart d’onde : ℓ = frac(λ|4)' : 'demi-onde : ℓ = frac(λ|2)'} = ${M.sig(d.vrai, 3)} cm.`)}</div>}
      {d.genre === 'service' && <div>{indicesProfond(`f = frac(c|λ) = ${M.freq(M.lambda(d.lam), 3)} : c’est le domaine « ${SERVICES[d.id].nom} ».`)}</div>}
      {d.genre === 'canal' && <div>Une place libre : {nbf(d.libres[Math.floor(d.libres.length / 2)], 1)}{NB}MHz.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'antenne') return <SceneAntenne dipole={d.type === 'demi'} l={lamD / 4} f={d.f} t={td} etroit={etroit} muet={!gagne}/>;
    if (d.genre === 'service') return <Echelle grand={false} lam={false} services={['fm', 'dab', 'tnt', 'wifi', '5g']} etroit={etroit} curseur={gagne ? M.lambda(d.lam) : null} choisi={gagne ? d.id : undefined}/>;
    return <SceneCanaux base={d.base} occ={d.occ} fp={defi.rep} onF={repondre} verdict={defi.verifie} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Célérité</strong> : c = 3,00 × 10⁸{NB}m/s, dans le vide comme dans l’air (l’écart est inférieur à 0,1{NB}%).</li>
      <li><strong>Dessin de l’onde</strong> : une courbe qui avance représente l’onde, sans dire ce qui vibre. La vitesse et le mouvement des électrons sont énormément ralentis et agrandis.</li>
      <li><strong>Signal reçu</strong> : calculé pour une tige très fine, dressée sur une base métallique et reliée à un récepteur adapté. Le maximum tombe alors juste au quart d’onde. Une vraie tige, plus épaisse, se coupe quelques pour cent plus court.</li>
      <li><strong>Antenne plus longue qu’une demi-onde</strong> : elle peut encore bien capter, par exemple à trois quarts d’onde, mais pas de la même façon dans toutes les directions. Ce cas n’est pas calculé.</li>
      <li><strong>Antenne plus courte qu’un quart d’onde</strong> : elle fonctionne si l’émetteur est proche ou puissant. Beaucoup d’appareils utilisent aussi une tige enroulée, moins haute.</li>
      <li><strong>Transposition</strong> : les bosses sont schématiques. Une station FM occupe en réalité plus de place autour de sa porteuse que la musique seule : environ 0,2{NB}MHz.</li>
      <li><strong>Murs</strong> : une onde radio s’affaiblit plus ou moins selon le mur. Un métal l’arrête. En général, plus la fréquence est grande, plus elle s’affaiblit.</li>
      <li><strong>Limites des domaines</strong> : elles sont conventionnelles et varient un peu d’un document à l’autre.</li>
      <li><strong>Fréquences</strong> : appareils de faible portée (sonde, alarme, Wi-Fi), table de l’Agence nationale des fréquences ; FM 87,5 à 108{NB}MHz, DAB+ 174 à 230{NB}MHz, télévision 470 à 694{NB}MHz, 5G vers 3,5{NB}GHz, valeurs usuelles en France. Pylône d’Allouis : article de Wikipédia. La station météo et les deux radios sont inventées.</li>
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
      <StyleForces/><StyleAntennes/>
      <style>{`
        .an-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .an-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .an-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .an-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .an-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .an-ex > *, .an-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Ondes électromagnétiques : longueur d’onde, domaines et taille d’une antenne</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi l’antenne d’une radio est-elle longue, et celle d’un téléphone invisible ?</div>
      {!enExplore && <div className="an-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ antenne: suiviA, service: suiviS, canal: suiviC }[d.genre]}/></div> : <div/>}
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
            <li>Réglez l’antenne pour la radio FM, puis choisissez la 5G sans rien changer. Que constatez-vous ?</li>
            <li>Une seule longueur peut-elle bien capter à la fois la sonde météo et l’alarme ?</li>
            <li>Raccourcissez l’antenne de moitié : où se déplace le maximum du graphique ?</li>
            <li>Quel appareil accepte la plus petite erreur de longueur, en centimètres ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Plus la fréquence est grande, plus la longueur d’onde est petite :{F_LAMBDA}</li><li>Une tige quart d’onde mesure le quart de λ ; une antenne demi-onde, à deux brins, la moitié.</li><li>Fréquence élevée : antenne courte.</li><li>Transposer chaque programme autour de sa porteuse évite les mélanges et permet des antennes de taille raisonnable.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
