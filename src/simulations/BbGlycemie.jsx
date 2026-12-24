import { cloneElement, useMemo, useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, VoirCorrection } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, StyleAnim, BarreLecture } from "./exploAnim";
import * as M from "./bbGlycemieModele";
import { VERT, ORANGE, BLEU, VIOLET, ROUGE } from "./Sti2dPileCommun";
import { SceneCorps, SceneIlot, SceneBoucle, CourbeTemps, SchemaBbGlycemie, CarteGlycemie, CarteHormones, CarteBoucle, CarteDiabete, SANG, INS, GLU } from "./BbGlycemieScenes";

// ====================================================
// SIM 511 — « La régulation de la glycémie » (première STL, biochimie-biologie, « Nutrition »).
//  Capacités, modèle et sources des nombres : en-tête de bbGlycemieModele.js.
//  Niveau en préparation (src/niveauxBrouillon.js) : visible de l’administrateur et du lien de relecture seuls.
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 511, CLE = 'bb-glycemie-p1';
declarerDefis(SIM_ID, [['patient', 'Quel patient ?'], ['panne', 'La boucle en panne']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const choixStyle = { display: 'block', width: '100%', minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, marginTop: 3 };
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.bg-sc) { max-height: 52vh; } [data-scene-haut] .bg-sc svg { max-height: 48vh; } }';
const DUREE_VUE = 10;                                        // secondes à l’écran pour un scénario entier
const lire = (im, t) => im[Math.min(im.length - 1, Math.max(0, Math.round(t)))];
const PIECES_MELEES = [['capteur', M.PIECES.capteur], ['message', M.PIECES.message], ['effecteurs', M.PIECES.effecteurs], ['reponse', M.PIECES.reponse]];
const NOM_PANNE = { beta: 'cellules β', cible: 'organes', alpha: 'cellules α', foie: 'foie' };

export function SimulationGlycemie() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviPa, noterPa] = useCompteurDefi(), [suiviPn, noterPn] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bouton = (k, f, n, off) => <button key={k} type="button" onClick={f} disabled={off} style={{ ...styleBouton(true, BLEU), minHeight: 44, opacity: off ? 0.5 : 1 }}>{n}</button>;
  const rangee = x => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{x}</div>;
  const choix = (nom, v, set, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom}<select value={v} onChange={ev => set(ev.target.value)} style={choixStyle}>{options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const J = useMemo(() => M.journee(), []);
  const testSain = useMemo(() => M.simuler({ repas: M.TEST75, duree: 180 }), []);
  const jeune = useMemo(() => M.simuler({ duree: 1440 }), []);
  const [tJ, setTJ] = useState(0), [tR, setTR] = useState(0), [tJe, setTJe] = useState(0), [tT, setTT] = useState(0);
  const [cases, setCases] = useState({}), [place, setPlace] = useState(null);
  const idx = Math.min(guide.etape, 13);
  const picJ = useMemo(() => { const r = J.slice(90, 240); return r[r.findIndex(p => p.G === Math.max(...r.map(q => q.G)))]; }, [J]);
  const boucleFaite = PIECES_MELEES.every(([k]) => cases[k] === M.PIECES[k]);
  const poser = piece => { if (place) setCases(c => ({ ...c, [place]: piece })); setPlace(null); };
  const ETAPES = [
    { id: 'journee', titre: 'Une journée de glycémie',
      texte: <>La <strong>glycémie</strong> est la concentration de glucose dans le sang, en grammes par litre. Voici celle d’une personne en bonne santé, mesurée en continu du lever au lendemain matin. Faites glisser le trait pour la lire heure par heure.</>,
      tache: { type: 'qcm', q: 'Que remarque-t-on sur toute la journée ?', ordreFixe: true, bonne: 1, options: ['elle augmente régulièrement du matin au soir', 'elle reste proche de 1 g/L, avec des bosses', 'elle ne change jamais'],
        expl: 'Elle varie, mais elle revient toujours vers la même valeur : c’est une grandeur maintenue à peu près constante, une homéostasie.', indice: 'Comparez la valeur du matin, celle de l’après-midi et celle de la nuit.' } },
    { id: 'pic', titre: 'Après le petit déjeuner',
      texte: <>Amenez le trait sur la <strong>plus haute valeur</strong> qui suit le petit déjeuner (repère vert).</>,
      tache: { type: 'action', ok: Math.abs(tJ - picJ.t) <= 12, consigne: Math.abs(tJ - picJ.t) <= 12 ? `Le sommet est à ${nbf(picJ.G, 2)}${NB}g/L, environ ${nbf(picJ.t - 90, 0)}${NB}min après le repas. La glycémie monte, puis redescend en deux à trois heures : elle ne dépasse pas 1,40${NB}g/L.` : 'Cherchez le sommet de la première bosse.' } },
    { id: 'apport', titre: 'D’où vient ce glucose ?',
      retenirTitre: 'La glycémie d’une journée', retenir: <CarteGlycemie/>,
      texte: <>Voici le sang de cette personne, 1{NB}heure après le début du repas, et les organes qui échangent du glucose avec lui. Les flèches sont d’autant plus larges que le flux est grand.</>,
      tache: { type: 'qcm', q: 'D’où vient le glucose qui fait monter la glycémie ?', ordreFixe: true, bonne: 2, options: ['du foie, qui en fabrique pendant le repas', 'des muscles, qui en rejettent', 'de l’intestin, qui absorbe celui du repas'],
        expl: 'Les glucides du repas sont digérés en glucose, absorbé par l’intestin grêle et versé dans le sang.', indice: 'Regardez la flèche qui entre dans le sang.' } },
    { id: 'conso', titre: 'Qui consomme ce glucose ?',
      texte: <>Les organes prélèvent en permanence du glucose dans le sang. Le <strong>cerveau</strong> en consomme environ 5{NB}g par heure, jour et nuit, même à jeun.</>,
      tache: { type: 'qcm', q: 'Pendant le repas, que font le foie, les muscles et le tissu adipeux ?', ordreFixe: true, bonne: 0, options: ['ils prélèvent le glucose et le mettent en réserve', 'ils libèrent dans le sang le glucose de leurs propres réserves', 'ils n’agissent pas'],
        expl: 'Le foie et les muscles fabriquent du glycogène, c’est la glycogénogenèse ; les adipocytes du tissu adipeux fabriquent des lipides, c’est la lipogenèse. Le glucose en trop est mis en réserve.', indice: 'Suivez le sens des flèches et la réserve du foie.' } },
    { id: 'capteur', titre: 'Le pancréas détecte',
      texte: <>Le <strong>pancréas</strong> contient des amas de cellules, les <strong>îlots de Langerhans</strong>. Les <strong>cellules β</strong> (bleues) et les <strong>cellules α</strong> (orange) mesurent en permanence la glycémie du sang qui les traverse. Ici, 1{NB}heure après le repas.</>,
      tache: { type: 'qcm', q: 'Que font les cellules β quand la glycémie monte ?', ordreFixe: true, bonne: 1, options: ['elles absorbent le glucose en trop et le détruisent', 'elles libèrent de l’insuline dans le sang', 'elles arrêtent la digestion'],
        expl: 'Elles libèrent de l’insuline dans le sang : c’est un message chimique, une hormone, transportée vers tout le corps.', indice: 'Regardez d’où partent les bâtonnets bleus et où ils vont : dans le sang, ou dans un canal ?' } },
    { id: 'insuline', titre: 'Ce que fait l’insuline',
      texte: <>On suit ici la glycémie (rose), l’insuline (bleu) et le glucagon (orange) après une boisson très sucrée. L’insuline est donnée en{NB}% de son maximum, le glucagon en{NB}% de sa valeur au repos{NB}: sur l’axe, 100{NB}% d’hormone correspond à la hauteur 1,0.</>,
      tache: { type: 'qcm', q: 'Quel est l’effet de l’insuline ?', ordreFixe: true, bonne: 2, options: ['elle fait fabriquer du glucose par le foie et par le rein', 'elle bloque l’absorption du glucose', 'elle fait stocker le glucose par les organes'],
        expl: 'L’insuline fait entrer le glucose dans les muscles et le tissu adipeux et fait stocker le foie : la glycémie baisse. Elle monte avant que la glycémie ne redescende.', indice: 'Regardez à quel moment l’insuline est la plus forte, et ce que fait la glycémie juste après.' } },
    { id: 'jeune', titre: 'Pendant un jeûne',
      texte: <>Cette personne ne mange rien pendant 24{NB}heures. Le cerveau, lui, continue de consommer. Faites glisser le trait sur la courbe.</>,
      tache: { type: 'qcm', q: 'Pourquoi la glycémie ne s’effondre-t-elle pas ?', ordreFixe: true, bonne: 0, options: ['le foie libère du glucose dans le sang', 'le cerveau cesse d’en consommer', 'les reins en fabriquent à partir de l’urine'],
        expl: 'Les hépatocytes du foie redécoupent leur glycogène en glucose, c’est la glycogénolyse. Pour aller plus loin : quand la réserve s’épuise, le foie fabrique du glucose à partir d’autres molécules. La réserve diminue au fil des heures.', indice: 'Regardez la réserve du foie au début et à la fin du jeûne.' } },
    { id: 'glucagon', titre: 'Le glucagon',
      texte: <>Quand la glycémie baisse, ce sont les <strong>cellules α</strong> qui réagissent : elles libèrent du <strong>glucagon</strong>, qui fait libérer du glucose par le foie. Sous 0,70{NB}g/L on parle d’<strong>hypoglycémie</strong>, au-dessus de 1,40{NB}g/L d’<strong>hyperglycémie</strong> : la seconde boucle, celle du glucagon, évite la première.</>,
      tache: { type: 'qcm', q: 'Comment agissent l’insuline et le glucagon l’une par rapport à l’autre ?', ordreFixe: true, bonne: 1, options: ['elles font toutes deux baisser la glycémie', 'elles ont des effets opposés', 'le glucagon détruit l’insuline'],
        expl: 'L’insuline fait baisser la glycémie, le glucagon la fait monter : leurs effets sont opposés, on dit antagonistes. Le pancréas libère les deux, en proportions qui dépendent de la glycémie.', indice: 'Que fait chacune des deux hormones à la réserve du foie ?' } },
    { id: 'boucle', titre: 'Construire la boucle',
      retenirTitre: 'Deux hormones du pancréas', retenir: <CarteHormones/>,
      texte: <>Choisissez une case du schéma, puis l’étiquette qui lui convient. Le départ est donné : la glycémie monte après un repas.
        <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{PIECES_MELEES.map(([k, n]) => <button key={k} type="button" disabled={Object.values(cases).includes(n)} onClick={() => poser(n)} style={{ ...stylePetitBouton(false, ORANGE), minHeight: 44, textAlign: 'left', opacity: Object.values(cases).includes(n) ? 0.45 : 1 }}>{n}</button>)}</div>
        {rangee([bouton('raz', () => { setCases({}); setPlace(null); }, 'Tout effacer')])}</>,
      tache: { type: 'action', ok: boucleFaite, consigne: boucleFaite ? 'La boucle est complète : la glycémie monte, les cellules β la détectent, l’insuline porte le message, les organes stockent le glucose, et la glycémie revient vers sa valeur de consigne.' : place ? 'Choisissez maintenant l’étiquette de cette case.' : 'Cliquez d’abord sur une case du schéma.' } },
    { id: 'retroaction', titre: 'Une rétroaction négative',
      texte: <>La <strong>grandeur régulée</strong> est la glycémie{NB}; sa <strong>valeur de consigne</strong> est proche de 0,9{NB}g/L, soit environ 1{NB}g/L. Le capteur, le message et les effecteurs forment une <strong>boucle de régulation</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi dit-on que la rétroaction est négative ?', ordreFixe: true, bonne: 2, options: ['parce que la glycémie devient négative', 'parce que la réponse arrive un peu après l’écart', 'parce que la réponse diminue l’écart qui l’a déclenchée'],
        expl: 'La réponse s’oppose à l’écart qui l’a déclenchée : c’est ce qui maintient l’homéostasie. Quand la glycémie baisse trop, la deuxième boucle, celle du glucagon, la fait remonter.', indice: 'Comparez l’écart au départ de la boucle et à son arrivée.' } },
    { id: 'test', titre: 'Le test d’hyperglycémie provoquée',
      retenirTitre: 'La boucle de régulation', retenir: <CarteBoucle/>,
      texte: <>À jeun, on fait boire 75{NB}g de glucose, puis on mesure la glycémie pendant 3{NB}heures. Lisez la courbe de ce sujet sain à 2{NB}h avec le trait.</>,
      tache: { type: 'qcm', q: 'Chez ce sujet sain, deux heures après la boisson :', ordreFixe: true, bonne: 0, options: ['la glycémie est redescendue sous 1,40 g/L', 'la glycémie est restée au-dessus de 2,00 g/L', 'la glycémie n’a jamais bougé'],
        expl: `Le test est normal quand la glycémie reste sous 1,40${NB}g/L deux heures après la prise. Le sommet est passé, la régulation a fait son travail.`, indice: 'Placez le trait sur 2 h et lisez la valeur.' } },
    { id: 'diabete', titre: 'Deux autres personnes',
      texte: <>Voici le même test chez deux personnes diabétiques. On parle de <strong>diabète</strong> quand la glycémie dépasse 1,26{NB}g/L à jeun, ou 2,00{NB}g/L deux heures après la prise.</>,
      tache: { type: 'qcm', q: 'Que montrent ces deux courbes ?', ordreFixe: true, bonne: 1, options: ['la glycémie revient à la normale, mais beaucoup plus lentement', 'la glycémie reste au-dessus de 2,00 g/L', 'la glycémie descend sous 0,70 g/L'],
        expl: 'La glycémie reste trop haute : c’est une hyperglycémie durable. Au-delà de 1,80 g/L, le rein ne retient plus tout le glucose et il en passe dans l’urine.', indice: 'Comparez chaque courbe au trait des 2,00 g/L.' } },
    { id: 'types', titre: 'Deux diabètes différents',
      texte: <>Dans le <strong>diabète de type 1</strong>, les cellules β ont été détruites par le système immunitaire de la personne, sans rapport avec son alimentation : il n’y a presque plus d’insuline, et elle est apportée par des injections ou une pompe. Dans le <strong>diabète de type 2</strong>, l’insuline est présente, plus élevée que la normale à jeun, mais insuffisante au regard de la glycémie, car les organes y répondent mal (<em>pour aller plus loin</em> : on parle d’insulinorésistance){NB}; les traitements aident les organes à y répondre de nouveau.</>,
      tache: { type: 'qcm', q: 'Quelle mesure permet de distinguer les deux ?', ordreFixe: true, bonne: 0, options: ['doser l’insuline du sang', 'mesurer la glycémie à jeun, deux matins de suite', 'peser le glucose avalé'],
        expl: 'La glycémie seule ne suffit pas : les deux sont hautes. L’insuline est presque absente dans le type 1 ; dans le type 2 elle est présente, souvent plus élevée que la normale à jeun, mais insuffisante au regard de la glycémie.', indice: 'Dans quel cas la boucle est-elle coupée au capteur, et dans quel cas aux effecteurs ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Quand la régulation est en panne', retenir: <CarteDiabete/>,
      texte: <><ul style={ULS}><li>la glycémie est maintenue proche de 1{NB}g/L : c’est une homéostasie{NB};</li><li>les cellules β libèrent l’insuline quand elle monte, les cellules α le glucagon quand elle baisse{NB};</li><li>capteur, message hormonal, effecteurs et réponse forment une boucle de régulation à rétroaction négative{NB};</li><li>si la boucle est coupée, la glycémie reste trop haute : c’est le diabète.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : choisissez une personne et un événement de la journée.</div></>,
      tache: null },
  ];
  const idE = ETAPES[idx].id;
  const sceneGuide = () => {
    const boite = x => <div className="bg-sc"><style>{STYLE_ETROIT}</style>{cloneElement(x, { marge: etroit ? 50 : 0 })}</div>;
    const repas = M.REPAS_JOUR.map(r => ({ t: r.t, nom: r.nom }));
    if (idE === 'journee' || idE === 'pic') return boite(<CourbeTemps duree={1440} horaire courbes={[{ cle: 'G', im: J, c: SANG }]} repas={repas} ymax={1.8} t={tJ} onT={setTJ} touche={tJ !== 0}/>);
    if (idE === 'apport') return boite(<SceneCorps im={lire(J, 150)} montre={1}/>);
    if (idE === 'conso') return boite(<SceneCorps im={lire(J, 150)} montre={2}/>);
    if (idE === 'capteur' || idE === 'glucagon') return boite(<SceneIlot im={lire(idE === 'capteur' ? J : jeune, idE === 'capteur' ? 150 : 900)}/>);
    if (idE === 'insuline') return boite(<CourbeTemps duree={180} ymax={2.6} unite="g/L et hormones en %" t={tR} onT={setTR} touche={tR !== 0}
      courbes={[{ cle: 'G', im: testSain, c: SANG, nom: 'glycémie' }, { cle: 'I', im: testSain, c: INS, nom: 'insuline' }, { cle: 'Q', im: testSain, c: GLU, nom: 'glucagon' }]}/>);
    if (idE === 'jeune') return boite(<CourbeTemps duree={1440} ymax={1.8} courbes={[{ cle: 'G', im: jeune, c: SANG }]} t={tJe} onT={setTJe} touche={tJe !== 0} alt="Glycémie pendant un jeûne de 24 heures : elle descend lentement de 0,86 à 0,76 gramme par litre."/>);
    if (idE === 'boucle') return boite(<SceneBoucle cases={cases} choisie={place} onCase={setPlace}/>);
    if (idE === 'retroaction') return boite(<SceneBoucle cases={M.PIECES}/>);
    if (idE === 'test') return boite(<CourbeTemps duree={180} ymax={4.4} courbes={[{ cle: 'G', im: testSain, c: SANG, nom: 'sujet sain' }]} t={tT} onT={setTT} touche={tT !== 0}/>);
    if (idE === 'diabete' || idE === 'types') return boite(<CourbeTemps duree={180} ymax={4.4} t={tT} onT={setTT} touche
      courbes={['sain', 'type2', 'type1'].map(s => ({ cle: 'G', im: M.simuler({ sujet: M.SUJETS[s], repas: M.TEST75, duree: 180 }), c: { sain: SANG, type2: ROUGE, type1: VIOLET }[s], nom: { sain: 'sujet sain', type2: 'type 2', type1: 'type 1' }[s] }))}/>);
    return boite(<SceneBoucle cases={M.PIECES}/>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [qui, setQui] = useState('sain'), [ev, setEv] = useState('repas'), [vue, setVue] = useState('corps'), [touche, setTouche] = useState(false);
  const im = useMemo(() => M.scenario(ev, M.SUJETS[qui]), [ev, qui]);
  const duree = im.length - 1;
  const L = useLecture(DUREE_VUE, false);
  const tX = Math.round(L.t / DUREE_VUE * duree);
  const [tMain, setTMain] = useState(null);
  const t = tMain === null ? tX : tMain;
  const etat = lire(im, t);
  const changer = f => v => { f(v); setTMain(null); L.reset(); setTouche(true); };
  const regler = v => { setTMain(v); setTouche(true); L.setJoue(false); };
  const message = `${M.etatG(etat.G)} : ${nbf(etat.G, 2)}${NB}g/L${etat.G > M.SEUIL.renal ? ', du glucose part dans l’urine' : ''}`;
  const exploration = (
    <div className="bg-ex sans-zoom">
      <div className="bg-col">
        {vue === 'corps' ? <SceneCorps im={etat} sujet={M.SUJETS[qui]}/>
          : vue === 'ilot' ? <SceneIlot im={etat} sujet={M.SUJETS[qui]}/>
            : <CourbeTemps duree={duree} ymax={ev === 'jeune' ? 1.8 : 4.4} unite="g/L et hormones en %" t={t} onT={regler} touche={touche}
              courbes={[{ cle: 'G', im, c: SANG, nom: 'glycémie' }, { cle: 'I', im, c: INS, nom: 'insuline' }, { cle: 'Q', im, c: GLU, nom: 'glucagon' }]}/>}
        <div style={{ ...lbl, fontWeight: 700, textAlign: 'center' }} role="status">{message}</div>
        <BarreLecture L={L} tFin={DUREE_VUE} libelle="Lancer le temps"/>
      </div>
      <div className="bg-col">
        <div style={{ ...lbl, color: KIT.txt2 }}>Lancez le temps, ou tirez le trait de la courbe : le corps, l’îlot et les hormones suivent.</div>
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          {choix('La personne', qui, changer(setQui), Object.entries(M.nomSujet))}
          {choix('Ce qui arrive', ev, changer(setEv), Object.entries(M.EVENEMENTS))}
          {choix('Ce que l’on regarde', vue, setVue, [['corps', 'le corps et ses organes'], ['ilot', 'l’îlot de Langerhans'], ['courbe', 'les courbes du temps']])}
        </div>
        <div style={{ ...styleBoite, display: 'grid', gap: 4 }}>
          <div style={{ ...lbl, fontWeight: 700 }}>À {ev === 'jeune' ? M.heure(t) : `${nbf(t, 0)}${NB}min`}</div>
          <div style={lbl}>glycémie : <strong>{nbf(etat.G, 2)}{NB}g/L</strong></div>
          <div style={{ ...lbl, color: INS }}>insuline : <strong>{nbf(M.insulinePct(etat.I), 0)}{NB}%</strong> du maximum</div>
          <div style={{ ...lbl, color: GLU }}>glucagon : <strong>{nbf(100 * etat.Q, 0)}{NB}%</strong> de la valeur au repos</div>
          <div style={{ ...lbl, color: KIT.txt2 }}>réserve de glycogène du foie : <strong>{nbf(etat.R, 0)}{NB}g</strong></div>
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('patient');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d.genre === g ? o.d : null), faits: [], choix: '', dose: false, verifie: false, ok: false, msg: '', t: 0 }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const sujetDefi = useMemo(() => (d && d.genre === 'patient' ? M.patient(d) : null), [d]);
  const imDefi = useMemo(() => (sujetDefi ? M.simuler({ sujet: sujetDefi, repas: M.TEST75, duree: 180 }) : null), [sujetDefi]);
  const verifier = () => {
    if (!defi.choix) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Choisissez d’abord une réponse.' })); return; }
    if (d.genre === 'patient') {
      const ok = defi.choix === d.type, g0 = imDefi[0].G, g2 = lire(imDefi, 120).G;
      const msg = ok ? `Juste : ${nbf(g0, 2)}${NB}g/L à jeun et ${nbf(g2, 2)}${NB}g/L à 2${NB}h.` : 'Ce n’est pas ce patient. Relisez la glycémie à jeun, puis celle de 2 h, et comparez-les aux seuils.';
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterPa(ok); return;
    }
    const reste = M.possibles(defi.faits, d.panne), bon = defi.choix === d.panne, ok = bon && reste.length === 1;
    const msg = ok ? `Juste, et prouvé : ${M.PANNES[d.panne]}.` : !defi.faits.length ? 'La courbe seule ne suffit pas : faites au moins un examen.' : reste.length > 1 && reste.includes(defi.choix) ? `Possible, mais pas encore prouvé : vos examens laissent ${reste.length} pannes possibles. Faites-en un autre.` : (M.sens(defi.choix) !== M.sens(d.panne) ? `Cette panne ferait ${M.sens(defi.choix) === 'haut' ? 'monter' : 'baisser'} la glycémie, or celle de ce patient est trop ${M.sens(d.panne) === 'haut' ? 'haute' : 'basse'} à jeun. Relisez le début de la courbe.` : 'Un de vos examens contredit cette panne. Relisez les résultats.');
    setDefi(o => ({ ...o, verifie: true, ok, msg }));
    if (ok || !reste.includes(defi.choix)) noterPn(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['patient', 'Quel patient ?'], ['panne', 'La boucle en panne']].map(([g, n]) => <button key={g} type="button" aria-pressed={typeDefi === g} onClick={() => { setTypeDefi(g); nouveauDefi(g); }} style={{ ...stylePetitBouton(typeDefi === g, BLEU), minHeight: 44 }}>{n}</button>)}
    </div>
    {d.genre === 'patient' ? <><div style={lbl}>Une personne passe le test{NB}: 75{NB}g de glucose à jeun, puis 3{NB}heures de mesures. Lisez sa courbe, puis dites de qui il s’agit. Rappel{NB}: diabète au-delà de 1,26{NB}g/L à jeun ou de 2,00{NB}g/L à 2{NB}h.</div>
      {rangee([bouton('dos', () => setDefi(o => ({ ...o, dose: true })), 'Doser aussi son insuline', defi.dose)])}</>
      : <><div style={lbl}>Chez cette personne, la glycémie <strong>à jeun</strong> n’est pas à sa valeur de consigne : lisez-la au tout début de la courbe. Un maillon de la boucle est en panne. Faites des examens, puis dites lequel, et <strong>prouvez-le</strong>.</div>
        <div style={{ ...lbl, fontWeight: 700, marginTop: 8 }}>Vos examens</div>
        <div style={{ display: 'grid', gap: 6, marginTop: 4 }}>{Object.entries(M.ESSAIS).map(([k, n]) => <button key={k} type="button" disabled={defi.faits.includes(k) || gagne} onClick={() => setDefi(o => ({ ...o, faits: [...o.faits, k], verifie: false }))} style={{ ...stylePetitBouton(defi.faits.includes(k), BLEU), minHeight: 44, textAlign: 'left' }}>{n}{defi.faits.includes(k) && <> : <strong>{M.lireEssai(k, d.panne)}</strong></>}</button>)}</div></>}
    <div role="group" aria-label="Votre réponse" style={{ display: 'grid', gap: 6, marginTop: 10 }}>
      <div style={{ ...lbl, fontWeight: 700 }}>{d.genre === 'patient' ? 'Cette personne est :' : 'Le maillon en panne'}</div>
      {(d.genre === 'patient' ? Object.entries(M.nomSujet) : Object.entries(M.PANNES)).map(([k, n]) => <button key={k} type="button" aria-pressed={defi.choix === k} onClick={() => setDefi(o => ({ ...o, choix: k, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === k, ORANGE), minHeight: 44, textAlign: 'left' }}>{n}</button>)}
    </div>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{d.genre === 'patient' ? 'Lisez d’abord la valeur à jeun, au tout début, puis celle de 2 h. Si les deux diabètes sont possibles, le dosage d’insuline les sépare : presque rien dans le type 1.' : 'Demandez-vous d’abord si la glycémie est trop haute ou trop basse : cela désigne déjà la moitié des maillons. Ensuite, injecter une hormone montre si les organes y répondent encore.'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#b91c1c' }}>{defi.ok ? '✓' : '✗'} {defi.msg}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.choix} key={defi.msg}><div>{d.genre === 'patient'
      ? `${M.nomSujet[d.type]} : ${nbf(imDefi[0].G, 2)}${NB}g/L à jeun (seuil 1,26) et ${nbf(lire(imDefi, 120).G, 2)}${NB}g/L à 2${NB}h (seuil 2,00). ${d.type === 'type1' ? 'L’insuline est presque absente : les cellules β ne la libèrent plus.' : d.type === 'type2' ? 'L’insuline est présente, mais les organes y répondent mal.' : 'Les deux valeurs sont sous les seuils.'}`
      : `${M.PANNES[d.panne]} (${NOM_PANNE[d.panne]}). La glycémie est trop ${M.sens(d.panne) === 'haut' ? 'haute' : 'basse'}.`}</div></VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'patient') return <CourbeTemps duree={180} ymax={4.4} t={defi.t} onT={v => setDefi(o => ({ ...o, t: v }))} touche={defi.t !== 0} marge={etroit ? 50 : 0}
      unite={defi.dose ? 'g/L et insuline en %' : 'glycémie (g/L)'} alt="Courbe du test à 75 grammes de glucose du patient à identifier."
      courbes={[{ cle: 'G', im: imDefi, c: SANG, nom: 'glycémie' }, ...(defi.dose ? [{ cle: 'I', im: imDefi, c: INS, nom: 'insuline' }] : [])]}/>;
    const imP = M.simuler({ sujet: M.SUJET_PANNE[d.panne], repas: M.TEST75, duree: 180 });
    return <CourbeTemps duree={180} ymax={4.4} marge={etroit ? 50 : 0} courbes={[{ cle: 'G', im: imP, c: SANG, nom: 'ce patient' }, { cle: 'G', im: testSain, c: '#94a3b8', nom: 'sujet sain', tirets: '9 5' }]}
      alt="Courbe de ce patient comparée à celle d’un sujet sain." t={defi.t} onT={v => setDefi(o => ({ ...o, t: v }))} touche={defi.t !== 0}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Un modèle, pas un diagnostic.</strong> Les courbes sont calculées par un modèle simplifié (glucose du sang, insuline, action retardée de l’insuline, réserve du foie) pour un adulte de 70{NB}kg. Il sert à comprendre la régulation, jamais à juger un résultat d’analyse.</li>
      <li><strong>Valeurs qui l’encadrent</strong> : journée d’un sujet sain, pics de 1,18 à 1,32{NB}g/L 46 à 50{NB}min après les repas (Freckmann, 2007){NB}; moyenne de 0,98{NB}g/L et 96{NB}% du temps entre 0,70 et 1,40{NB}g/L (Shah, 2019){NB}; test à 75{NB}g, 0,92 à jeun et 1,15{NB}g/L à 2{NB}h sans diabète, 1,62 et 2,89{NB}g/L dans un diabète de type 2 (Chen, 2021, cohorte de personnes obèses). Les deux premières études mesurent en continu le glucose du liquide qui baigne les cellules, très proche de la glycémie.</li>
      <li><strong>Seuils</strong> du diabète (1,26{NB}g/L à jeun, 2,00{NB}g/L à 2{NB}h) et de l’hypoglycémie (0,70{NB}g/L) : Manuel MSD. Ils servent de repères de lecture, pas de règle de diagnostic.</li>
      <li><strong>Insuline et glucagon</strong> sont donnés en pourcentages, pas en unités de laboratoire{NB}: 100{NB}% d’insuline est le pic du sujet sain pendant le test, 100{NB}% de glucagon sa valeur au repos. Les hormones sont dessinées en grains, dont le nombre n’a pas de sens quantitatif.</li>
      <li><strong>À jeun</strong>, le foie libère du glucose de son glycogène, mais en fabrique aussi à partir d’autres molécules (64{NB}% du total sur 22{NB}h, Rothman, 1991){NB}: le modèle réunit les deux dans une seule flèche.</li>
      <li><strong>Diabètes</strong> : le type 1 est modélisé par des cellules β qui ne libèrent plus rien, le type 2 par des cellules β moins actives et des organes qui répondent mal à l’insuline. Les vraies personnes diabétiques sont très différentes les unes des autres, et la plupart sont traitées.</li>
      <li><strong>Glucagon</strong> : le modèle le fait dépendre de la seule glycémie. Chez une personne atteinte d’un diabète de type 1, le glucagon est en réalité normal ou élevé, car l’insuline ne freine plus les cellules α.</li>
      <li><strong>Seuil rénal</strong> : au-delà d’environ 1,80{NB}g/L, le rein ne récupère plus tout le glucose filtré et il en passe dans l’urine. C’est un ordre de grandeur, variable d’une personne à l’autre.</li>
      <li><strong>Dessins</strong> hors échelle : un îlot de Langerhans contient environ un millier de cellules, et le pancréas humain un million d’îlots.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/>
      <style>{`
        .bg-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .bg-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .bg-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .bg-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        .bg-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .bg-ex > *, .bg-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>La régulation de la glycémie</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi la glycémie reste-t-elle proche de 1 g/L, que l’on mange ou que l’on jeûne ?</div>
      {!enExplore && <div className="bg-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={d.genre === 'patient' ? suiviPa : suiviPn}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Après le même repas, que devient la réserve de glycogène du foie chez un sujet sain, puis dans un diabète de type 1 ?</li>
            <li>Pendant un effort, la glycémie baisse-t-elle autant que l’insuline ? Qui prend le relais ?</li>
            <li>Au bout de 24{NB}heures de jeûne, que reste-t-il dans le foie ? Et la glycémie, où en est-elle ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>L’insuline fait baisser la glycémie, le glucagon la fait monter : leurs effets sont opposés.</li>
            <li>Capteur, message, effecteurs, réponse : la boucle ramène la glycémie vers sa valeur de consigne.</li>
          </ul>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
      {enDefi && panneauHypo}
    </div>
  );
}
export { SchemaBbGlycemie };
