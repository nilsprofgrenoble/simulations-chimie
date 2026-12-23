import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2RadioModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneService, SceneRayons, SceneCompteur, SceneDecroissance, CarteOrigine, CarteRayons, CarteActivite, CarteDemiVie, CarteComparer } from "./Sti2RadioScenes";

// ====================================================
// SIM 488 — « Radioactivité : rayonnements, activité et demi-vie » (Tle STI2D, chapitre « Propriétés des matériaux et organisation de la matière »).
//  Capacités et modèle : en-tête de sti2RadioModele.js. Fil : un colis de fluor 18 livré dans un service de médecine nucléaire inventé.
//  Notations (ordre d'apparition) : A (activité, Bq), N (nombre de désintégrations), Δt (durée de comptage, s), t½ (demi-vie).
// ====================================================
const { NB, nbf, SOURCES, SERINGUE, CONTROLE } = M;
const SIM_ID = 488, CLE = 'sti2-radio-p1';
declarerDefis(SIM_ID, [['comptage', 'Activité à partir d’un comptage'], ['restante', 'Activité après plusieurs demi-vies'], ['demivie', 'Retrouver une demi-vie']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_A = <Formule><mi>A</mi><mo>=</mo><mfrac><mi>N</mi><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-rad) { max-height: 46vh; } [data-scene-haut] .sp-rad svg { max-height: 40vh; } }';
const Ecrans = ({ v, set, aucun = true }) => <div role="group" aria-label="Écran placé devant la source" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{[...(aucun ? [[null, 'aucun']] : []), ['papier', 'papier'], ['alu', 'aluminium'], ['plomb', 'plomb']].map(([k, n]) => <button key={n} type="button" onClick={() => set(k)} aria-pressed={v === k} style={{ ...stylePetitBouton(v === k, BLEU), minHeight: 40 }}>{n}</button>)}</div>;
const dureeTxt = (t, u) => `${nbf(t, Math.abs(t - Math.round(t)) < 1e-9 ? 0 : 1)}${NB}${u}`;

export function SimulationRadioSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi(), [suiviD, noterD] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [ecran, setEcran] = useState(null), [ecranG, setEcranG] = useState(null), [tG, setTG] = useState(0), [compte, setCompte] = useState(0);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 5);
  const DC = 4, tc = useHorloge(enGuide && compte > 0, `compte${compte}`, DC), uC = compte ? Math.min(1, tc / DC) : 0;
  const AG = M.activite(SERINGUE.A0, tG, SERINGUE.th), okT = tG === 110;
  const ETAPES = [
    { id: 'colis', titre: 'Un colis très surveillé',
      texte: <>Ce matin, un service d’imagerie médicale reçoit une seringue de <strong>fluor 18</strong>, fabriqué quelques heures plus tôt dans un accélérateur de particules. Ses noyaux sont instables : un à un, ils se transforment en émettant un rayonnement. On dit qu’ils sont <strong>radioactifs</strong>.</>,
      tache: { type: 'qcm', q: 'De quelle radioactivité s’agit-il ?', ordreFixe: true, bonne: 1,
        options: ['Naturelle, car le rayonnement sort tout seul de chacun des noyaux', 'Artificielle, car ces noyaux ont été créés par l’humain', 'Naturelle, car l’élément fluor existe dans la nature'],
        expl: 'La radioactivité est artificielle quand l’être humain a fabriqué les noyaux. Elle est naturelle pour les noyaux présents dans la nature, comme le radon qui sort de certains sols.',
        indice: 'D’où vient ce fluor 18 : du sol, ou d’une machine ?' } },
    { id: 'ecrans', titre: 'Arrêter un rayonnement',
      retenirTitre: 'Naturelle ou artificielle', retenir: <CarteOrigine/>,
      texte: <>Il existe trois grands types de rayonnement : <strong>α</strong> (alpha), <strong>β</strong> (bêta) et <strong>γ</strong> (gamma). Ils ne traversent pas la matière de la même façon. Placez un écran entre la source et le détecteur.<Ecrans v={ecran} set={setEcran}/></>,
      tache: { type: 'action', ok: ecran === 'alu', consigne: ecran === 'alu' ? 'Quelques millimètres d’aluminium arrêtent β. Une feuille de papier suffisait pour α, mais γ passe encore.' : ecran === 'plomb' ? 'Le plomb arrête β, mais il est très lourd. Cherchez un écran plus léger.' : ecran === 'papier' ? 'Le papier arrête α, mais β passe. Essayez un autre écran.' : 'Cherchez l’écran le plus léger qui arrête le rayonnement β.' } },
    { id: 'beta', titre: 'Que sort-il des noyaux ?',
      texte: <>Le fluor 18 émet un rayonnement <strong>β⁺</strong>, l’une des deux sortes de rayonnement β.</>,
      tache: { type: 'qcm', q: 'Quelle particule le noyau de fluor 18 émet-il ?', ordreFixe: true, bonne: 2,
        options: ['Un noyau d’hélium 4, formé de quatre particules', 'Un photon, c’est-à-dire un grain de lumière', 'Un positon, un électron chargé positivement'],
        expl: 'β⁻ : un électron. β⁺ : un positon. α : un noyau d’hélium 4.', indice: 'β désigne une particule très légère. Le signe + donne sa charge.' } },
    { id: 'gamma', titre: 'Ce que voit la caméra',
      texte: <>Dans le corps du patient, chaque positon disparaît très vite en donnant deux rayons <strong>γ</strong>. Ce sont eux qui sortent du corps et que la caméra détecte.</>,
      tache: { type: 'qcm', q: 'De quoi est formé un rayonnement γ ?', ordreFixe: true, bonne: 0,
        options: ['De photons : c’est une onde électromagnétique', 'D’électrons lancés à très grande vitesse par le noyau', 'De noyaux d’hélium qui traversent facilement le corps'],
        expl: 'Le rayonnement γ est de même nature que la lumière, mais chaque photon transporte beaucoup plus d’énergie. Il traverse le corps.', indice: 'Les électrons correspondent à β⁻, les noyaux d’hélium à α.' } },
    { id: 'compter', titre: 'Compter les désintégrations',
      retenirTitre: 'Trois rayonnements', retenir: <CarteRayons/>,
      texte: <>Chaque transformation d’un noyau s’appelle une <strong>désintégration</strong>. Avant de piquer le patient, on contrôle la préparation : on place une goutte devant un compteur.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setCompte(n => n + 1)} style={styleBouton(true, ORANGE)}>{compte ? 'Recommencer' : 'Lancer le comptage'}</button></div></>,
      tache: { type: 'action', ok: uC >= 1, consigne: uC >= 1 ? `${nbf(CONTROLE.N)} désintégrations en ${CONTROLE.duree}${NB}s. Ici, le compteur les voit toutes.` : 'Lancez le comptage et attendez la fin.' } },
    { id: 'activite', titre: 'L’activité de la goutte',
      texte: <>L’<strong>activité</strong> A d’une source est le nombre de désintégrations qui ont lieu chaque seconde. Elle se mesure en <strong>becquerels</strong> (Bq). On compte N désintégrations pendant une durée Δt :{F_A}La goutte a donné <strong>{nbf(CONTROLE.N)}</strong> désintégrations en <strong>{CONTROLE.duree}{NB}s</strong>.</>,
      tache: { type: 'num', q: 'Activité A de la goutte', unite: 'Bq', vrai: 1500, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['A = frac(N|Δt)', 'A = frac(30000|20) = 1500 Bq'],
        pieges: [[600000, 'Il faut diviser par la durée, pas multiplier.'], [30000, 'C’est le nombre compté en 20 s. L’activité est le nombre par seconde.'], [1.5, 'C’est la valeur en kilobecquerels : la réponse est demandée en becquerels.']],
        expl: '1500 désintégrations chaque seconde.', indice: 'Combien de désintégrations en une seule seconde ?' } },
    { id: 'seringue', titre: 'La seringue entière',
      texte: <>La seringue porte l’étiquette « <strong>800{NB}MBq</strong> à 8{NB}h ». Le préfixe M (méga) veut dire un million.</>,
      tache: { type: 'qcm', q: 'Que signifie cette indication ?', ordreFixe: true, bonne: 3,
        options: ['La seringue contient 800 millions de noyaux radioactifs', 'La seringue émettra 800 millions de rayons en tout', 'Le rayonnement parcourt 800 millions de mètres', 'À 8 h, 800 millions de désintégrations par seconde'],
        expl: 'Un becquerel est une désintégration par seconde. C’est un débit, pas un stock de noyaux.', indice: 'Reprenez la définition de l’activité.' } },
    { id: 'attendre', titre: 'L’activité baisse',
      retenirTitre: 'Activité', retenir: <CarteActivite/>,
      texte: <>Un noyau désintégré ne recommence pas : il reste de moins en moins de noyaux radioactifs, donc l’activité diminue. Faites passer le temps jusqu’à ce que l’activité ait été <strong>divisée par deux</strong>.</>,
      tache: { type: 'action', ok: okT, consigne: okT ? 'Il a fallu 110 minutes. La moitié des noyaux de départ se sont désintégrés.' : AG > 400 ? 'Tirez le rond blanc vers la droite, jusqu’à la ligne bleue.' : 'Vous avez dépassé la moitié : revenez un peu en arrière.' } },
    { id: 'encore', titre: 'Et 110 minutes de plus ?',
      texte: <>La durée au bout de laquelle la moitié des noyaux se sont désintégrés s’appelle la <strong>demi-vie</strong>, notée <strong>t½</strong>. Pour le fluor 18, t½{NB}={NB}110{NB}min. L’activité est alors passée de 800 à 400{NB}MBq.</>,
      tache: { type: 'qcm', q: 'Que vaut-elle 110 minutes plus tard, soit 220 min après 8 h ?', ordreFixe: true, bonne: 1,
        options: ['0 MBq : tout est parti', '200 MBq, encore la moitié', '400 MBq, elle reste ensuite stable'],
        expl: 'Chaque demi-vie divise par deux ce qui reste. Après deux demi-vies, il reste un quart, pas rien.', indice: 'Au bout d’une demi-vie de plus, que devient ce qui restait ?' } },
    { id: 'duree', titre: 'Combien de temps pour 100 MBq ?',
      retenirTitre: 'Demi-vie', retenir: <CarteDemiVie/>,
      texte: <>La seringue avait une activité de <strong>800{NB}MBq</strong> à 8{NB}h, et t½{NB}={NB}110{NB}min. Comptez les divisions par deux.</>,
      tache: { type: 'num', q: 'Durée pour passer de 800 à 100 MBq', unite: 'min', vrai: 330, tol: 0.01, affiche: v => nbf(v, 0),
        calcul: () => ['800 → 400 → 200 → 100 : trois demi-vies', 'durée = 3 × 110 = 330 min'],
        pieges: [[3, 'C’est le nombre de demi-vies. Chacune dure 110 min.'], [880, 'On ne divise pas l’activité de départ par celle d’arrivée pour compter les demi-vies.'], [440, 'Cela fait quatre demi-vies : vous seriez à 50 MBq.'], [220, 'Cela fait deux demi-vies : il reste 200 MBq.']],
        expl: 'Soit 5 h 30. La préparation doit donc être utilisée rapidement.', indice: 'Combien de fois faut-il diviser 800 par 2 pour obtenir 100 ?' } },
    { id: 'comparer', titre: 'Deux sources, une journée plus tard',
      texte: <>Le service utilise aussi de l’<strong>iode 131</strong>, dont la demi-vie est de <strong>8 jours</strong>. Imaginez une seringue de fluor 18 et une gélule d’iode 131 de même activité ce matin.</>,
      tache: { type: 'qcm', q: 'Demain matin, laquelle a la plus grande activité ?', ordreFixe: true, bonne: 2,
        options: ['La seringue de fluor, qui se désintègre le plus vite', 'Les deux pareil : départ égal', 'La gélule d’iode, sa demi-vie est plus longue'],
        expl: 'En 24 h, le fluor 18 a vu passer 13 demi-vies : il ne reste presque rien. L’iode 131 n’a pas encore atteint une demi-vie.', indice: 'Combien de demi-vies chacune a-t-elle vécues en 24 h ?' } },
    { id: 'choisir', titre: 'Pourquoi une demi-vie courte ?',
      texte: <>Pour un examen, on choisit une source dont la demi-vie est <strong>courte</strong>, comme le fluor 18 (110{NB}min).</>,
      tache: { type: 'qcm', q: 'Quel est l’intérêt pour le patient ?', ordreFixe: true, bonne: 0,
        options: ['L’activité dans son corps devient vite très faible', 'Le rayonnement γ ne peut plus le traverser du tout', 'Une source à demi-vie courte n’émet qu’un rayonnement inoffensif pour lui'],
        expl: 'La demi-vie ne dit rien du type de rayonnement : elle dit à quelle vitesse l’activité baisse.', indice: 'Que dit la demi-vie sur l’évolution de l’activité ?' } },
    { id: 'proteger', titre: 'Protéger la manipulatrice',
      retenirTitre: 'Comparer deux sources', retenir: <CarteComparer/>,
      texte: <>La manipulatrice prépare des injections toute la journée. Elle doit surtout se protéger des rayons <strong>γ</strong>. Quel écran autour de la seringue&nbsp;?<Ecrans v={ecranG} set={setEcranG}/></>,
      tache: { type: 'action', ok: ecranG === 'plomb', consigne: ecranG === 'plomb' ? 'Le plomb arrête une grande partie des γ, sans les arrêter tous. On s’éloigne aussi et on reste peu de temps près de la source.' : ecranG ? 'Les γ traversent presque entièrement cet écran.' : 'Essayez les écrans et regardez les rayons γ.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>Fluor 18 : radioactivité artificielle, rayonnement β⁺, puis rayons γ{NB};</li><li>goutte de contrôle : 30{'\u202f'}000 désintégrations en 20{NB}s, soit 1500{NB}Bq{NB};</li><li>demi-vie de 110{NB}min : 800, puis 400, 200, 100{NB}MBq{NB};</li><li>demi-vie courte : l’activité disparaît vite. Contre les γ : du plomb.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : comparez d’autres sources, et essayez les écrans.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const HG = 24, thI = SOURCES.i131.th * 24;
  const sceneGuide = () => {
    const boite = x => <div className="sp-rad"><style>{STYLE_ETROIT}</style>{x}</div>;
    const seringue = props => <SceneDecroissance th={SERINGUE.th} A0={SERINGUE.A0} u="min" tMax={440} pas={2} nom="fluor 18" etroit={etroit} {...props}/>;
    if (idE === 'ecrans') return boite(<SceneRayons ecran={ecran} t={tg} etroit={etroit}/>);
    if (idE === 'beta') return boite(<SceneRayons noms={reussi} t={tg} etroit={etroit}/>);
    if (idE === 'gamma') return boite(<SceneRayons seul="g" noms={reussi} t={tg} etroit={etroit}/>);
    if (idE === 'compter' || idE === 'activite') return boite(<SceneCompteur u={idE === 'activite' ? 1 : uC} t={compte ? tc : 0} etroit={etroit}/>);
    if (idE === 'attendre') return boite(seringue({ t: tG, onT: setTG, pas: 5, vise: 400, heure: M.horloge(tG), invite: tG === 0 }));
    if (idE === 'encore') return boite(seringue({ t: reussi ? 220 : 110, reperes: reussi ? 2 : 1, heure: M.horloge(reussi ? 220 : 110) }));
    if (idE === 'duree') return boite(seringue({ t: reussi ? 330 : 0, reperes: reussi ? 3 : 0 }));
    if (idE === 'comparer') return boite(!reussi ? <SceneService t={tg} etroit={etroit}/> : <SceneDecroissance th={SERINGUE.th / 60} A0={SERINGUE.A0} u="h" tMax={HG} pas={0.5} t={HG} nom="fluor 18" autre={{ th: thI, nom: 'iode 131' }} cache noyaux={false} etroit={etroit}/>);
    if (idE === 'choisir') return boite(<SceneService t={tg} etroit={etroit}/>);
    if (idE === 'proteger') return boite(<SceneRayons seul="g" ecran={ecranG} t={tg} etroit={etroit}/>);
    return <SceneService t={tg} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('temps'), [src, setSrc] = useState('tc99m'), [autre, setAutre] = useState(''), [nX, setNX] = useState(0), [passe, setPasse] = useState(0), [touche, setTouche] = useState(false), [ecranX, setEcranX] = useState(null);
  const S = SOURCES[src], tMax = 6 * S.th, DUREE = 9, tx = useHorloge(enExplore, `ex${vue}${passe}`, passe ? DUREE : 0);
  const enCours = passe > 0 && tx < DUREE, tX = passe ? tMax * Math.min(1, tx / DUREE) : nX * S.th, nb = tX / S.th, AX = M.activite(SERINGUE.A0, tX, S.th);
  const thAutre = autre ? M.dureeH(autre, SOURCES[autre].th) / M.HEURES[S.u] : null;
  const poserT = v => { setNX(v / S.th); setPasse(0); setTouche(true); };
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const message = enCours ? 'Les noyaux disparaissent, la courbe se trace.' : !touche ? 'Tirez le rond blanc, ou laissez passer le temps.' : nb < 0.5 ? 'Presque tous les noyaux sont encore là.' : nb < 1.5 ? 'Autour d’une demi-vie : la moitié environ a disparu.' : nb < 4 ? 'Ce qui reste est encore divisé par deux à chaque demi-vie.' : 'Il reste très peu de noyaux, mais pas tout à fait zéro.';
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['temps', 'La demi-vie'], ['ecrans', 'Les écrans']]} onChange={v => { setVue(v); setPasse(0); }}/></div>
      {vue === 'temps' ? <div className="ra-ex">
        <div className="ra-col">
          <div><SceneDecroissance th={S.th} A0={SERINGUE.A0} u={S.u} tMax={tMax} pas={S.th / 20} t={tX} onT={poserT} nom={S.nom} autre={thAutre ? { th: thAutre, nom: SOURCES[autre].nom } : undefined} invite={!touche} etroit={etroit}/></div>
          <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 24 }}>{message}</div>
          <button type="button" onClick={() => { if (enCours) { setNX(nb); setPasse(0); } else setPasse(n => n + 1); setTouche(true); }} style={{ ...styleBouton(true, ORANGE), justifySelf: 'center' }}>{enCours ? 'Arrêter' : 'Laisser passer le temps'}</button>
        </div>
        <div className="ra-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
            <label style={{ ...lbl, fontWeight: 700 }}>Source<select value={src} onChange={ev => { setSrc(ev.target.value); setAutre(''); setNX(0); setPasse(0); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(SOURCES).map(([k, s]) => <option key={k} value={k}>{s.nom}, demi-vie {dureeTxt(s.th, s.u)}</option>)}</select></label>
            <label style={{ ...lbl, fontWeight: 700 }}>Comparer avec<select value={autre} onChange={ev => { setAutre(ev.target.value); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">aucune autre source</option>{Object.entries(SOURCES).filter(([k]) => k !== src).map(([k, s]) => <option key={k} value={k}>{s.nom}, demi-vie {dureeTxt(s.th, s.u)}</option>)}</select></label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('temps écoulé', dureeTxt(tX, S.u))}{puce('demi-vies', nbf(nb, 1))}{puce('activité', `${nbf(AX, AX < 10 ? 1 : 0)}${NB}MBq`, ORANGE)}</div>
          <div style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Radioactivité {S.origine}, {S.usage}. Rayonnement principal : {{ a: 'α', 'b-': 'β⁻', 'b+': 'β⁺', g: 'γ' }[S.ray]}.</div>
        </div>
      </div> : <div style={{ maxWidth: 620, margin: '0 auto' }}>
        <SceneRayons ecran={ecranX} noms t={tx} etroit={etroit}/>
        <Ecrans v={ecranX} set={setEcranX}/>
        <div role="status" style={{ ...lbl, fontWeight: 700, marginTop: 8, minHeight: 44 }}>{{ null: 'Sans écran, les trois rayonnements arrivent au détecteur.', papier: 'Le papier arrête les α.', alu: 'L’aluminium arrête les α et les β.', plomb: 'Le plomb épais arrête α et β, et une grande partie des γ.' }[ecranX]}</div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('comptage');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok, td = useHorloge(enDefi, d ? d.genre : '', 1.2);
  const Sd = d && d.s ? SOURCES[d.s] : null, complet = d && defi.n !== '';
  const nf = v => nbf(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1);
  const verifier = () => {
    const x = lireNombre(defi.n), pr = (y, t = 0.02) => Math.abs(x - y) <= t * Math.abs(y); let ok, msg;
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    ok = pr(d.vrai);
    if (d.genre === 'comptage') msg = ok ? 'Juste.' : pr(d.N * d.duree) ? 'Il faut diviser par la durée, pas multiplier.' : pr(d.N) ? 'C’est le nombre compté. L’activité est le nombre par seconde.' : 'Cherchez le nombre de désintégrations en une seconde.';
    else if (d.genre === 'restante') msg = ok ? 'Juste.' : pr(d.A0 / d.n) ? 'On ne divise pas par le nombre de demi-vies : chaque demi-vie divise par deux ce qui reste.' : pr(d.A0 / 2) ? 'Ce serait après une seule demi-vie.' : pr(d.n) ? 'C’est le nombre de demi-vies. Cherchez maintenant l’activité.' : 'Comptez les demi-vies écoulées, puis divisez par deux autant de fois.';
    else msg = ok ? 'Juste.' : pr(d.t) ? 'C’est la durée totale : elle contient plusieurs demi-vies.' : pr(d.n) ? 'C’est le nombre de demi-vies. Cherchez la durée d’une seule.' : pr(d.t / (d.A0 / d.A)) ? 'Le nombre de demi-vies n’est pas le quotient des activités : comptez les divisions par deux.' : 'Comptez d’abord les divisions par deux, puis partagez la durée.';
    setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ comptage: noterC, restante: noterR, demivie: noterD })[d.genre](ok);
  };
  const UNITE = d && { comptage: 'Bq', restante: 'MBq', demivie: Sd && Sd.u }[d.genre];
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['comptage', 'Activité'], ['restante', 'Après attente'], ['demivie', 'Demi-vie']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ comptage: 'l’activité d’une source', restante: 'ce qui reste après attente', demivie: 'retrouver une demi-vie' }[d.genre]}</div>
    {d.genre === 'comptage' && <div style={lbl}>Un compteur enregistre <strong>{nbf(d.N)}</strong> désintégrations en <strong>{d.duree}{NB}s</strong>. Il les voit toutes. Quelle est l’activité de la source ?</div>}
    {d.genre === 'restante' && <div style={lbl}>Une source de {Sd.nom} (demi-vie <strong>{dureeTxt(Sd.th, Sd.u)}</strong>) a une activité de <strong>{nbf(d.A0)}{NB}MBq</strong>. Quelle est son activité <strong>{dureeTxt(d.t, Sd.u)}</strong> plus tard ?</div>}
    {d.genre === 'demivie' && <div style={lbl}>L’activité d’une source passe de <strong>{nbf(d.A0)}{NB}MBq</strong> à <strong>{nf(d.A)}{NB}MBq</strong> en <strong>{dureeTxt(d.t, Sd.u)}</strong>. Quelle est sa demi-vie ?</div>}
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{{ comptage: 'Activité', restante: 'Activité', demivie: 'Demi-vie' }[d.genre]}<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{UNITE}</span></label>
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ comptage: <>L’activité vaut {F_A} avec Δt en secondes.</>, restante: <>Combien de demi-vies se sont écoulées ? Chacune divise l’activité par deux.</>, demivie: <>Comptez combien de fois il faut diviser par deux pour passer de la première activité à la seconde.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'comptage' && <div>{indicesProfond(`A = frac(${nbf(d.N)}|${d.duree}) = ${nbf(d.vrai)} Bq.`)}</div>}
      {d.genre === 'restante' && <div>{nf(d.t)} {Sd.u} représentent {d.n} demi-vies. Il faut diviser {d.n} fois par deux : {Array.from({ length: d.n + 1 }, (_, i) => nf(d.A0 / 2 ** i)).join(' → ')}{NB}MBq.</div>}
      {d.genre === 'demivie' && <div>{Array.from({ length: d.n + 1 }, (_, i) => nf(d.A0 / 2 ** i)).join(' → ')}{NB}MBq : {d.n} demi-vies en {dureeTxt(d.t, Sd.u)}, donc une demi-vie dure {dureeTxt(d.vrai, Sd.u)}.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'comptage') return <SceneCompteur u={1} N={d.N} duree={d.duree} etroit={etroit}/>;
    if (gagne) return <SceneDecroissance th={Sd.th} A0={d.A0} u={Sd.u} tMax={6 * Sd.th} t={d.t} reperes={d.n} nom={Sd.nom} etroit={etroit}/>;
    return <SceneService t={td} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Le service</strong> est inventé, ainsi que les activités (800{NB}MBq, goutte de 1500{NB}Bq).</li>
      <li><strong>Demi-vies</strong> : valeurs usuelles arrondies.</li>
      <li><strong>Courbes</strong> : elles donnent l’évolution moyenne. Chaque noyau se désintègre au hasard ; avec très peu de noyaux, le comptage fluctue.</li>
      <li><strong>Comptage</strong> : on suppose que le compteur détecte toutes les désintégrations. Un vrai compteur n’en voit qu’une partie.</li>
      <li><strong>Écrans</strong> : ordres de grandeur. Ce qu’un écran arrête dépend de l’énergie du rayonnement et de l’épaisseur. Aucun écran n’arrête tous les rayons γ. Les β⁺ sont arrêtés comme les β⁻, mais donnent alors des rayons γ.</li>
      <li><strong>Dessins</strong> : les particules ne sont pas à l’échelle. La plupart des sources émettent aussi des rayons γ, en plus du rayonnement principal indiqué.</li>
      <li><strong>Dans le corps</strong>, la source est aussi éliminée par le patient : son activité baisse encore plus vite que ne le dit la demi-vie seule.</li>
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
        .ra-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ra-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ra-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ra-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ra-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ra-ex > *, .ra-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Radioactivité : rayonnements, activité et demi-vie</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi une source radioactive utilisée le matin à l’hôpital ne sert-elle plus le soir ?</div>
      {!enExplore && <div className="ra-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ comptage: suiviC, restante: suiviR, demivie: suiviD }[d.genre]}/></div> : <div/>}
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
            <li>Au bout de combien de demi-vies reste-t-il moins du centième de l’activité de départ ?</li>
            <li>Comparez le technétium 99m et le radon 222 : lequel baisse le plus vite ?</li>
            <li>Que devient une source de césium 137 pendant la vie d’un être humain ?</li>
            <li>Quel écran choisir pour une source qui n’émet que des α ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Radioactivité naturelle : noyaux présents dans la nature ; artificielle : noyaux fabriqués.</li><li>α : noyau d’hélium 4 ; β : électron ou positon ; γ : photon.</li><li>Activité : nombre de désintégrations par seconde, en becquerels.{F_A}</li><li>Demi-vie t½ : durée au bout de laquelle la moitié des noyaux se sont désintégrés.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
