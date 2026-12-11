import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./oeil1Modele";
import { SceneOeil1, Persistance, SceneMaquette, CarteModele, CarteAccommodation, CarteDefauts, CartePersistance } from "./Oeil1Scene";
import { Chips } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 416 — « L'œil : voir net, accommoder, corriger » (première STL, SPCL, Image : image, couleur et vision).
//  Parcours 1 « Voir net » : œil réduit, vision nette, foyer au repos, objet proche, accommodation, punctum proximum et remotum, iris, persistance rétinienne.
//  Parcours 2 « Les défauts de la vision » : myopie, hypermétropie, leurs points de vision nette, correction par une lentille, maquette d'œil réduit.
//  Capacités visées (jamais affichées) : décrire et exploiter un modèle optique simplifié de l'œil ; expliquer la myopie et l'hypermétropie ; citer des applications
//  de la persistance rétinienne et l'ordre de grandeur de sa durée ; protocole pour expliquer l'accommodation, la myopie et l'hypermétropie (maquette).
//  Notions reprises du Moodle SPCL « Image » 1re, séquence 3, sans ses situations ni ses valeurs (liste interdite : claude/plan_1STL_image.md).
// ====================================================
const BLEU = '#0369a1', VIOLET = '#7c3aed', NB = M.NB, nb = M.nbf, INF = M.INFINI;
const SIM_ID = 416, CLE_P1 = 'oeil1-guide-p1', CLE_P2 = 'oeil1-guide-p2';
declarerDefis(SIM_ID, [['oeil', 'Reconnaître un défaut de la vision et sa correction'], ['acc', 'Accommoder, ou dire que c’est impossible']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);
const LM = M.YEUX.myope.L, LH = M.YEUX.hyper.L;
const VM = M.verreCorrecteur(LM), VH = M.verreCorrecteur(LH);
const PR_M = M.puncta(LM).pr / 10, PP_H = M.puncta(LH).pp / 10, PP_N = M.puncta(M.L0).pp / 10;
const vergenceVerre = (choix, mag) => (choix === 'divergente' ? -mag : choix === 'convergente' ? mag : 0);
const OPT_VERRE = [['aucune', 'aucune lentille'], ['convergente', 'lentille convergente'], ['divergente', 'lentille divergente']];
const etatImage = (D, L, C) => { if (M.nette(D, L, C)) return ['image nette sur la rétine', '#15803d']; return M.ecartDelta(D, L, C) > 0 ? ['image devant la rétine : floue', '#b91c1c'] : ['image derrière la rétine : floue', '#b91c1c']; };

// valeur qui rejoint sa cible en douceur (le cristallin se bombe visiblement)
function useLisse(cible) {
  const [v, setV] = useState(cible);
  useEffect(() => {
    const direct = reduitMouvement();
    let raf = 0, fini = false;
    const pas = () => {
      setV(x => { const n = direct ? cible : x + (cible - x) * 0.18; if (Math.abs(n - cible) < 0.005) { fini = true; return cible; } return n; });
      if (!fini) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [cible]);
  return v;
}

// ---------- exploration ----------
function Exploration() {
  const [D, setD] = useState(400), [oeil, setOeil] = useState('normal'), [auto, setAuto] = useState(true), [x, setX] = useState(0), [verre, setVerre] = useState('aucune'), [dp, setDp] = useState(4), [fps, setFps] = useState(12), [touche, setTouche] = useState(false);
  const [ouv, setOuv] = useState({ oeil: true, acc: false, verre: false, pers: false });
  const L = M.YEUX[oeil].L, cv = verre === 'adaptee' ? M.verreCorrecteur(L) : verre === 'convergente' ? 2 : verre === 'divergente' ? -2 : 0;
  const cibleC = auto ? M.cAuto(D, L, cv) - cv : M.cAccommode(x);
  const Cc = useLisse(cibleC), Ctot = Cc + cv, [txt, coul] = etatImage(D, L, Ctot), p = M.puncta(L, cv);
  const effort = (Cc - M.C0) / M.AMP;
  return (
    <div className="o1-ex">
      <div className="o1-a" style={{ ...styleBoite, padding: 6 }}>
        <SceneOeil1 D={D} L={L} Cc={Cc} cv={cv} dp={dp} etiq={{ F: true, iris: true }} setD={v => { setD(v); setTouche(true); }} touche={touche}/>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '4px 8px' }}>
          <span style={{ fontSize: 13.5, color: KIT.txt2, flex: '1 1 220px' }}>Faites glisser le point A pour rapprocher ou éloigner l’objet : l’œil accommode tout seul.</span>
          <button onClick={() => { setD(INF); setTouche(true); }} style={stylePetitBouton(D >= INF, BLEU)}>Objet à l’infini</button>
        </div>
        <Chips items={[['Objet', D >= INF ? 'à l’infini' : M.distTexte(D), '#0f172a'], ['f′ du cristallin', `${nb(M.fDeC(Cc), 2)}${NB}mm`, BLEU], ['Effort d’accommodation', `${nb(Math.max(0, effort) * 100, 0)}${NB}%`, '#b45309'], ['Résultat', txt, coul]]}/>
      </div>
      <div className="o1-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', alignSelf: 'start' }}>
        <Section titre={`Œil · ${M.YEUX[oeil].nom} · pupille ${dp}${NB}mm`} ouvert={ouv.oeil} onBascule={() => setOuv(o => ({ ...o, oeil: !o.oeil }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Type d’œil" valeur={oeil} onChange={setOeil} options={Object.values(M.YEUX).map(y => [y.id, `${y.nom} : rétine à ${nb(y.L, 1)} mm`])}/>
            <Choix nom="Diamètre de la pupille" valeur={dp} onChange={v => setDp(Number(v))} options={[[2, '2 mm (forte lumière)'], [4, '4 mm'], [6, '6 mm (pénombre)']]} aide="L’iris règle la quantité de lumière qui entre."/>
            <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Vision nette de <strong>{p.pp === null ? '—' : M.distTexte(p.pp)}</strong> (punctum proximum) à <strong>{p.pr >= INF ? 'l’infini' : M.distTexte(p.pr)}</strong> (punctum remotum){p.prVirtuel ? ', avec un effort même pour voir loin' : ''}.</div>
          </div>
        </Section>
        <Section titre={`Accommodation · ${auto ? 'automatique' : 'réglée à la main'}`} ouvert={ouv.acc} onBascule={() => setOuv(o => ({ ...o, acc: !o.acc }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Mode" valeur={auto ? 'auto' : 'main'} onChange={v => { setAuto(v === 'auto'); setX(Math.max(0, Math.min(1, effort))); }} options={[['auto', 'automatique (comme un vrai œil)'], ['main', 'à la main']]}/>
            {!auto && <Curseur nom="Effort d’accommodation" valeur={Math.round(x * 100)} onChange={v => setX(v / 100)} min={0} max={100} pas={1} unite={`${NB}%`} decimales={0} couleur="#b45309"/>}
            <div style={{ fontSize: 13, color: KIT.txt2 }}>0 % : cristallin au repos (f′ = 17,0 mm) ; 100 % : cristallin le plus bombé (f′ = {nb(M.fDeC(M.C0 + M.AMP), 2)} mm).</div>
          </div>
        </Section>
        <Section titre={`Lentille de contact · ${verre === 'adaptee' ? `adaptée (${nb(cv, 2)} δ)` : verre === 'aucune' ? 'aucune' : verre}`} ouvert={ouv.verre} onBascule={() => setOuv(o => ({ ...o, verre: !o.verre }))}>
          <Choix nom="Lentille posée sur l’œil" valeur={verre} onChange={setVerre} options={[['aucune', 'aucune'], ['adaptee', 'adaptée à cet œil'], ['convergente', 'convergente (+2 δ)'], ['divergente', 'divergente (−2 δ)']]} aide="δ (dioptrie) : unité de la vergence, C = 1 / f′ avec f′ en mètres. Positive : convergente ; négative : divergente."/>
        </Section>
        <Section titre={`Persistance rétinienne · ${fps} images par seconde`} ouvert={ouv.pers} onBascule={() => setOuv(o => ({ ...o, pers: !o.pers }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Curseur nom="Images (éclairs) par seconde" valeur={fps} onChange={setFps} min={5} max={60} pas={1} unite="" decimales={0} couleur="#f59e0b"/>
            <Persistance f={fps}/>
          </div>
        </Section>
      </div>
    </div>);
}

export function SimulationOeil1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('oeil1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [r, setR] = useState({ x: 0, xM: 0, xH: 0, dPP: 600, dPR: 2000, dHP: 1000, verreM: 'aucune', verreH: 'aucune', dp: 6, fps: 10 });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('oeil');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const C40 = M.cNecessaire(400, M.L0), okAcc = M.nette(400, M.L0, M.cAccommode(r.x));
  const okVM = r.verreM === 'divergente', okVH = r.verreH === 'convergente';

  const ETAPES1 = [
    { id: 'modele', titre: 'Un modèle optique de l’œil',
      texte: <>Pour étudier la vision, on remplace l’œil par un modèle simple, l’<strong>œil réduit</strong> : un <strong>diaphragme</strong> (l’iris, percé de la pupille), une <strong>lentille convergente</strong> (l’ensemble cornée et cristallin) et un <strong>écran</strong> placé à 17{NB}mm derrière la lentille. Sur le schéma, l’œil est à l’échelle ; la distance de l’objet, elle, ne l’est pas.</>,
      tache: { type: 'qcm', q: 'Dans ce modèle, que représente l’écran ?', ordreFixe: true, bonne: 2,
        options: ['Le cristallin, qui dévie la lumière', 'La pupille, l’ouverture de l’iris', 'La rétine, au fond de l’œil', 'La cornée'],
        expl: 'L’écran joue le rôle de la rétine : c’est là que l’image doit se former pour être vue. La lentille remplace la cornée et le cristallin, le diaphragme remplace l’iris.',
        indice: 'Au fond de l’œil, quelle couche reçoit la lumière et contient les cellules qui la détectent ?' } },
    { id: 'net', titre: 'Quand voit-on net ?',
      texte: <>Un point objet très éloigné envoie un faisceau de rayons parallèles. L’œil est au <strong>repos</strong> (aucun effort). Regardez où se rejoignent les rayons qui ont traversé la lentille.</>,
      tache: { type: 'qcm', q: 'Pourquoi ce point est-il vu net ?', ordreFixe: true, bonne: 1,
        options: ['La pupille est grande ouverte, la lumière entre bien', 'Ses rayons se rejoignent en un point de la rétine', 'Ses rayons éclairent toute la surface de la rétine', 'Le cristallin est bombé au maximum'],
        expl: 'Un point est vu net quand son image (le point où se rejoignent les rayons) se forme exactement sur la rétine. Sinon, la lumière d’un seul point s’étale en une tache : c’est flou.',
        indice: 'Un point net donne un point sur la rétine ; un point flou donne une tache.' } },
    { id: 'foyer', titre: 'Le foyer de l’œil au repos',
      retenirTitre: 'L’œil réduit', retenir: <><CarteModele/><ul style={ULS}><li>Œil réduit : diaphragme (iris), lentille convergente (cornée et cristallin), écran (rétine).</li><li>Un objet est vu net si son image se forme sur la rétine.</li></ul></>,
      texte: <>Le <strong>foyer image F′</strong> d’une lentille convergente est le point où convergent les rayons arrivant parallèles à l’axe ; la <strong>distance focale f′</strong> est la distance entre la lentille et F′. Pour l’œil au repos, les rayons parallèles convergent sur la rétine, située à <strong>17{NB}mm</strong> du cristallin.</>,
      tache: { type: 'num', q: 'Quelle est la distance focale f′ du cristallin au repos (en mm) ?', unite: 'mm', vrai: 17, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'f′ au repos',
        calcul: () => ['Au repos, l’image d’un objet à l’infini se forme sur la rétine, donc F′ est sur la rétine.', 'f′ = distance cristallin-rétine = 17 mm.'],
        pieges: [[1.7, 'Vérifiez l’unité : la réponse est demandée en millimètres.', 0.02]],
        expl: 'Les rayons parallèles convergent en F′, et ils convergent sur la rétine : F′ est sur la rétine, f′ = 17 mm.', indice: 'Où convergent les rayons parallèles ? Sur le schéma, c’est aussi la position de F′.' } },
    { id: 'proche', titre: 'Un objet proche, l’œil au repos',
      texte: <>On approche maintenant le point objet à <strong>40{NB}cm</strong> de l’œil (distance de lecture), sans changer le cristallin : il reste au repos.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il ?', ordreFixe: true, bonne: 3,
        options: ['Rien : l’image reste nette sur la rétine', 'L’image se forme devant la rétine : flou', 'La pupille se ferme et l’image reste nette', 'Image derrière la rétine : tache floue'],
        expl: 'Les rayons d’un point proche arrivent en s’écartant : le cristallin au repos ne les fait pas converger assez vite. Leur point de rencontre est derrière la rétine, qui reçoit une tache.',
        indice: 'Regardez les pointillés : où les rayons se rejoindraient-ils ?' } },
    { id: 'accommoder', titre: 'Accommoder',
      texte: <>Pour voir net de près, l’œil fait un effort : le cristallin se <strong>bombe</strong>. C’est l’<strong>accommodation</strong>. Augmentez l’effort d’accommodation jusqu’à ce que l’image du point situé à 40{NB}cm soit nette.</>,
      tache: { type: 'action', ok: okAcc, consigne: okAcc ? '✓ Image nette : le cristallin s’est bombé.' : 'Déplacez le curseur « effort d’accommodation ».', attente: okAcc ? null : M.ecartDelta(400, M.L0, M.cAccommode(r.x)) > 0 ? 'Trop d’effort : l’image passe devant la rétine.' : 'Pas assez d’effort : l’image est encore derrière la rétine.' } },
    { id: 'sens', titre: 'Ce que change l’accommodation',
      texte: <>Comparez : au repos, f′ = <strong>17,0{NB}mm</strong> ; pour voir net le point à 40{NB}cm, f′ = <strong>{nb(M.fDeC(C40), 1)}{NB}mm</strong>. Une lentille plus bombée fait converger les rayons plus près d’elle.</>,
      tache: { type: 'qcm', q: 'Lors de l’accommodation, que devient le cristallin ?', ordreFixe: true, bonne: 0,
        options: ['Plus bombé : sa distance focale diminue', 'Plus plat : sa distance focale augmente', 'Il se rapproche un peu de la rétine', 'Il ne change pas : c’est la rétine qui avance'],
        expl: 'Le cristallin se déforme (il se bombe) ; il devient plus convergent et sa distance focale f′ diminue. La distance cristallin-rétine, elle, ne change pas.',
        indice: 'Comparez les deux valeurs de f′ données dans l’énoncé.' } },
    { id: 'pp', titre: 'Le point le plus proche vu net',
      retenirTitre: 'Accommoder', retenir: <><CarteAccommodation/><ul style={ULS}><li>Au repos, F′ est sur la rétine : l’œil voit net à l’infini sans effort.</li><li>Pour voir de près, le cristallin se bombe : f′ diminue (accommodation).</li></ul></>,
      texte: <>L’accommodation a une limite. L’œil accommode maintenant tout seul. Rapprochez le point objet avec le curseur jusqu’à ce que l’image devienne floue : le point le plus proche vu net s’appelle le <strong>punctum proximum</strong>.</>,
      tache: { type: 'num', q: 'À quelle distance de l’œil se trouve le punctum proximum de cet œil (en cm) ?', unite: 'cm', vrai: PP_N, tol: 0.1, affiche: v => nb(v, 0), cs: 2, carnet: 'punctum proximum, œil sans défaut',
        calcul: () => ['On rapproche le point : l’image reste nette jusqu’à 25 cm environ, puis devient floue (effort d’accommodation de 100 %).'],
        pieges: [[PP_N / 100, 'Vérifiez l’unité : la réponse est demandée en centimètres.', 0.1]],
        expl: 'L’image reste nette jusqu’à environ 25 cm : c’est le punctum proximum conventionnel d’un œil sans défaut (chez un adolescent, il est en réalité plus proche, vers 10 cm).', indice: 'Regardez l’effort d’accommodation : quand il atteint 100 %, l’œil ne peut plus faire mieux.' } },
    { id: 'pr', titre: 'Le point le plus éloigné vu net',
      texte: <>Le point le plus éloigné qu’un œil voit net, <strong>au repos</strong>, s’appelle le <strong>punctum remotum</strong>. On a vu à la deuxième étape que l’œil sans défaut au repos voit net un objet très éloigné.</>,
      tache: { type: 'qcm', q: 'Où est le punctum remotum d’un œil sans défaut ?', ordreFixe: true, bonne: 2,
        options: ['À 25 cm devant l’œil', 'À 17 mm, sur la rétine', 'À l’infini (très loin)', 'À 40 cm devant l’œil'],
        expl: 'Au repos, le foyer de l’œil sans défaut est sur la rétine : un objet à l’infini est vu net sans effort. Un œil sans défaut voit donc net de 25 cm environ jusqu’à l’infini.',
        indice: 'L’œil au repos voit net les objets très éloignés.' } },
    { id: 'iris', titre: 'Le rôle de l’iris',
      texte: <>Le point objet est à 15{NB}cm et le cristallin reste au repos : l’image est floue. Changez le diamètre de la pupille (l’ouverture de l’iris) et regardez la tache sur la rétine.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand la pupille se ferme ?', ordreFixe: true, bonne: 1,
        options: ['La tache devient plus grande et plus lumineuse', 'La tache floue rétrécit (moins de lumière)', 'L’image devient nette à toute distance', 'Le foyer F′ se rapproche du cristallin'],
        expl: 'Une pupille plus petite laisse entrer moins de lumière et resserre le faisceau : la tache floue rétrécit. C’est pourquoi on voit un peu plus net en forte lumière. La distance focale, elle, ne change pas.',
        indice: 'Regardez la largeur de la tache rouge et celle du faisceau pour 6 mm puis 2 mm.' } },
    { id: 'persist', titre: 'La persistance rétinienne',
      texte: <>Quand la lumière cesse d’arriver sur la rétine, la sensation ne s’éteint pas tout de suite : elle persiste pendant environ <strong>τ = 50{NB}ms</strong>. C’est la <strong>persistance rétinienne</strong>. Une animation est une suite d’images fixes. Réglez le nombre d’images par seconde et regardez la sensation.</>,
      tache: { type: 'num', q: 'Combien d’images par seconde faut-il au minimum pour que la sensation soit continue ?', unite: 'images/s', vrai: M.fMin(), tol: 0.05, affiche: v => nb(v, 0), cs: 2, carnet: 'images par seconde minimales',
        calcul: () => ['Il faut une nouvelle image au moins toutes les 50 ms = 0,050 s.', 'f = frac(1|0,050) = 20 images par seconde.'],
        pieges: [[50, 'C’est la durée de la persistance en ms : la fréquence est son inverse, en secondes.', 0.02], [0.05, 'C’est la durée en secondes : prenez son inverse.', 0.02]],
        expl: 'La sensation est continue si l’intervalle entre deux images ne dépasse pas 50 ms : f ≥ frac(1|0,050 s) = 20 images par seconde.', indice: 'f = frac(1|T) avec T en secondes ; il faut T ≤ 0,050 s.' } },
    { id: 'appli', titre: 'Des applications',
      texte: <>La persistance rétinienne explique que l’on voie un mouvement fluide là où il n’y a qu’une suite d’images fixes.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces applications repose sur la persistance rétinienne ?', ordreFixe: true, bonne: 3,
        options: ['Une loupe qui grossit un texte', 'Des lunettes de soleil', 'Un microscope de laboratoire', 'Un film de dessin animé'],
        expl: 'Un film ou un dessin animé affiche des images fixes successives, assez rapprochées dans le temps (plus de 20 par seconde) : la persistance rétinienne les fond en un mouvement continu. Les autres exemples relèvent de l’optique géométrique, pas de la durée de la sensation.',
        indice: 'Cherchez l’application où des images fixes se succèdent dans le temps.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'La persistance rétinienne', retenir: <><CartePersistance/><ul style={ULS}><li>La sensation dure environ 50 ms après la lumière.</li><li>Au moins 20 images par seconde pour un mouvement fluide (cinéma, écrans, dessin animé).</li></ul></>,
      texte: <>Vous savez modéliser l’œil, dire quand un objet est vu net, expliquer l’accommodation, situer les points de vision nette d’un œil sans défaut, et citer la persistance rétinienne. Parcours suivant : « 2. Les défauts de la vision ».</>, tache: null },
  ];

  const ETAPES2 = [
    { id: 'myope', titre: 'Un œil myope',
      texte: <>Un œil <strong>myope</strong> est <strong>trop long</strong> : sa rétine est à {nb(LM, 1)}{NB}mm du cristallin, au lieu de 17{NB}mm. Son cristallin est le même (f′ = 17,0{NB}mm au repos). Il regarde un objet très éloigné, au repos.</>,
      tache: { type: 'qcm', q: 'Où se forme l’image de l’objet lointain ?', ordreFixe: true, bonne: 0,
        options: ['Devant la rétine : l’œil voit flou de loin', 'Sur la rétine : l’œil voit net de loin', 'Derrière la rétine : l’œil voit flou de loin', 'Nulle part : il n’y a pas d’image'],
        expl: 'Les rayons parallèles convergent en F′, à 17 mm du cristallin, donc avant la rétine (à 17,5 mm). La rétine reçoit une tache : l’œil myope voit flou de loin.',
        indice: 'F′ est à 17 mm du cristallin ; la rétine est à 17,5 mm.' } },
    { id: 'myopeAcc', titre: 'Accommoder aide-t-il le myope ?',
      texte: <>L’œil myope regarde toujours l’objet lointain. Faites varier l’effort d’accommodation et regardez la tache.</>,
      tache: { type: 'qcm', q: 'L’accommodation permet-elle au myope de voir net de loin ?', ordreFixe: true, bonne: 2,
        options: ['Oui : en accommodant, l’image recule jusqu’à la rétine', 'Oui, mais seulement si la pupille est grande', 'Non : l’image avance encore plus', 'Non, car l’œil myope ne peut pas accommoder'],
        expl: 'L’œil myope est déjà trop convergent pour sa longueur. Accommoder augmente la convergence : l’image avance encore. Un œil ne peut pas se rendre moins convergent qu’au repos.',
        indice: 'Accommoder rend le cristallin plus convergent : l’image se rapproche-t-elle ou s’éloigne-t-elle du cristallin ?' } },
    { id: 'myopePR', titre: 'Jusqu’où le myope voit-il net ?',
      texte: <>Rapprochez le point objet (l’œil accommode tout seul) et cherchez la distance <strong>la plus grande</strong> à laquelle l’image est nette : c’est le punctum remotum de cet œil myope.</>,
      tache: { type: 'num', q: 'À quelle distance se trouve le punctum remotum de cet œil myope (en cm) ?', unite: 'cm', vrai: PR_M, tol: 0.1, affiche: v => nb(v, 0), cs: 2, carnet: 'punctum remotum de l’œil myope',
        calcul: () => [`En rapprochant le point depuis l’infini, l’image devient nette vers ${nb(PR_M, 0)} cm, avec un effort nul : c’est le punctum remotum.`],
        pieges: [[PP_N, 'C’est le punctum proximum d’un œil normal : cherchez la distance la plus grande vue net par l’œil myope.', 0.1]],
        expl: `Au-delà de ${nb(PR_M, 0)} cm environ, l’image reste devant la rétine, même au repos : l’œil myope ne voit net que les objets assez proches.`, indice: 'Partez de loin et rapprochez lentement : notez la première distance où l’image devient nette (effort 0 %).' } },
    { id: 'myopeCorr', titre: 'Corriger la myopie',
      texte: <>L’œil myope est <strong>trop convergent</strong> pour sa longueur. On pose sur l’œil une <strong>lentille de contact</strong>. La <strong>vergence</strong> C = 1 divisé par f′ (en dioptries δ, f′ en mètres) mesure le pouvoir convergent d’une lentille : positive pour une lentille convergente, négative pour une divergente. Sa vergence s’ajoute à celle du cristallin. Choisissez la lentille qui permet de voir net l’objet très éloigné, au repos.</>,
      tache: { type: 'action', ok: okVM, consigne: okVM ? '✓ Avec une lentille divergente, l’image revient sur la rétine.' : 'Choisissez une lentille dans la liste.', attente: okVM ? null : r.verreM === 'convergente' ? 'Une lentille convergente rend l’ensemble encore plus convergent : l’image avance davantage.' : 'Sans lentille, l’image reste devant la rétine.' } },
    { id: 'hyper', titre: 'Un œil hypermétrope',
      texte: <>Un œil <strong>hypermétrope</strong> est <strong>trop court</strong> : sa rétine est à {nb(LH, 1)}{NB}mm du cristallin. Il regarde un objet très éloigné. Partez du repos, puis faites varier l’effort d’accommodation.</>,
      tache: { type: 'qcm', q: 'Que doit faire cet œil pour voir net l’objet lointain ?', ordreFixe: true, bonne: 1,
        options: ['Rien : au repos, l’image est déjà sur la rétine', 'Accommoder, même pour voir loin', 'Fermer la pupille pour que l’image avance', 'Rien ne permet de voir net de loin'],
        expl: 'Au repos, F′ est à 17 mm, au-delà de la rétine (16,5 mm) : l’image est derrière. L’œil hypermétrope doit accommoder même pour voir loin. Il lui reste moins d’accommodation pour voir de près.',
        indice: 'F′ est à 17 mm du cristallin ; la rétine est à 16,5 mm.' } },
    { id: 'hyperPP', titre: 'Le punctum proximum de l’hypermétrope',
      texte: <>L’œil hypermétrope accommode tout seul. Rapprochez le point objet jusqu’à ce que l’image devienne floue.</>,
      tache: { type: 'num', q: 'À quelle distance se trouve le punctum proximum de cet œil hypermétrope (en cm) ?', unite: 'cm', vrai: PP_H, tol: 0.1, affiche: v => nb(v, 0), cs: 2, carnet: 'punctum proximum de l’œil hypermétrope',
        calcul: () => [`L’image reste nette jusqu’à ${nb(PP_H, 0)} cm environ (effort 100 %), puis devient floue.`],
        pieges: [[PP_N, 'C’est la valeur d’un œil sans défaut : l’œil hypermétrope ne voit pas net aussi près.', 0.1]],
        expl: `Le punctum proximum est vers ${nb(PP_H, 0)} cm, bien plus loin que les 25 cm d’un œil sans défaut : l’hypermétrope voit mal de près.`, indice: 'Rapprochez le point jusqu’à ce que l’effort atteigne 100 % et que la tache apparaisse.' } },
    { id: 'hyperCorr', titre: 'Corriger l’hypermétropie',
      texte: <>L’œil hypermétrope veut lire à <strong>25{NB}cm</strong>. Il n’est <strong>pas assez convergent</strong> pour sa longueur. Choisissez la lentille de contact qui lui permet de voir net à cette distance.</>,
      tache: { type: 'action', ok: okVH, consigne: okVH ? '✓ Avec une lentille convergente, l’image revient sur la rétine.' : 'Choisissez une lentille dans la liste.', attente: okVH ? null : r.verreH === 'divergente' ? 'Une lentille divergente diminue la convergence : l’image recule encore.' : 'Sans lentille, l’image reste derrière la rétine malgré l’effort maximal.' } },
    { id: 'maquette', titre: 'Une maquette au laboratoire',
      texte: <>Au laboratoire, on représente l’œil par une maquette : un diaphragme, une lentille convergente et un écran blanc. L’écran est d’abord placé dans le plan focal de la lentille : la maquette représente un œil sans défaut, au repos.</>,
      tache: { type: 'qcm', q: 'Pour que la maquette représente un œil myope, comment déplacer l’écran ?', ordreFixe: true, bonne: 2,
        options: ['Le rapprocher', 'Le laisser en place et ouvrir le diaphragme', 'L’éloigner de la lentille', 'Le remplacer par une lentille divergente'],
        expl: 'L’œil myope est trop long : la rétine est au-delà du foyer. On éloigne donc l’écran de la lentille ; l’image d’un objet lointain se forme alors devant l’écran. Pour un œil hypermétrope, on rapprocherait l’écran.',
        indice: 'Myope = œil trop long : la rétine est plus loin du cristallin que le foyer.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Défauts de la vision', retenir: <><CarteDefauts/><ul style={ULS}><li>Myope : image devant la rétine, flou de loin ; lentille divergente.</li><li>Hypermétrope : image derrière la rétine, flou de près ; lentille convergente.</li></ul></>,
      texte: <>Vous savez expliquer la myopie et l’hypermétropie avec le modèle de l’œil réduit, situer leurs zones de vision nette, choisir la lentille qui les corrige et les représenter sur une maquette. En exploration, réglez l’œil et l’objet ; en défi, reconnaissez un défaut ou accommodez.</>, tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'oeil' ? { ...M.tirageDefiOeil(), genre: 'oeil', verifie: false, corr: false } : { ...M.tirageDefiAcc(), genre: 'acc', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- scènes du parcours ----------
  const curEffort = (k, coul = '#b45309') => <div style={{ margin: '4px 8px' }}><Curseur nom="Effort d’accommodation" valeur={Math.round(r[k] * 100)} onChange={v => set(k, v / 100)} min={0} max={100} pas={1} unite={`${NB}%`} decimales={0} couleur={coul}/></div>;
  const curDist = (k, min, max) => <div style={{ margin: '4px 8px' }}><Curseur nom="Distance du point objet" valeur={Math.round(r[k] / 10)} onChange={v => set(k, v * 10)} min={min} max={max} pas={1} unite={`${NB}cm`} decimales={0} couleur="#ea580c"/></div>;
  const puces = (D, L, C, avecF = true) => { const [t, c] = etatImage(D, L, C); return <Chips items={[...(avecF ? [['f′ du cristallin', `${nb(M.fDeC(C), 2)}${NB}mm`, BLEU]] : []), ['Effort', `${nb(Math.max(0, (C - M.C0) / M.AMP) * 100, 0)}${NB}%`, '#b45309'], ['Résultat', t, c]]}/>; };
  function sceneGuide() {
    const L0 = M.L0, b = (ch) => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
    if (parc === 1) {
      if (idE === 'modele') return b(<SceneOeil1 D={INF} etiq={{ iris: true, image: false }}/>);
      if (idE === 'net') return b(<SceneOeil1 D={INF} etiq={{ iris: true }}/>);
      if (idE === 'foyer') return b(<SceneOeil1 D={INF} etiq={{ iris: true, F: true }}/>);
      if (idE === 'proche') return b(<SceneOeil1 D={400} etiq={{ F: true }}/>);
      if (idE === 'accommoder') { const C = M.cAccommode(r.x); return b(<><SceneOeil1 D={400} Cc={C} etiq={{ F: true }}/>{curEffort('x')}{puces(400, L0, C)}</>); }
      if (idE === 'sens') return b(<><SceneOeil1 D={400} Cc={C40} etiq={{ F: true }}/>{puces(400, L0, C40)}</>);
      if (idE === 'pp') { const C = M.cAuto(r.dPP, L0); return b(<><SceneOeil1 D={r.dPP} Cc={C}/>{curDist('dPP', 10, 60)}{puces(r.dPP, L0, C, false)}</>); }
      if (idE === 'pr') return b(<SceneOeil1 D={INF}/>);
      if (idE === 'iris') return b(<><SceneOeil1 D={150} dp={r.dp} etiq={{ iris: true }}/><div style={{ margin: '6px 8px' }}><Choix nom="Diamètre de la pupille" valeur={r.dp} onChange={v => set('dp', Number(v))} options={[[6, '6 mm'], [4, '4 mm'], [2, '2 mm']]}/></div><Chips items={[['Largeur de la tache', `${nb(M.tache(150, L0, M.C0, r.dp) * 1000, 0)}${NB}µm`, '#b91c1c']]}/></>);
      if (idE === 'persist' || idE === 'appli') return b(<><Persistance f={r.fps}/><div style={{ margin: '4px 8px' }}><Curseur nom="Images par seconde" valeur={r.fps} onChange={v => set('fps', v)} min={5} max={40} pas={1} unite="" decimales={0} couleur="#f59e0b"/></div></>);
      return b(<SceneOeil1 D={400} Cc={C40} etiq={{ F: true }}/>);
    }
    if (idE === 'myope') return b(<SceneOeil1 D={INF} L={LM} etiq={{ F: true }}/>);
    if (idE === 'myopeAcc') { const C = M.cAccommode(r.xM); return b(<><SceneOeil1 D={INF} L={LM} Cc={C} etiq={{ F: true }}/>{curEffort('xM')}{puces(INF, LM, C)}</>); }
    if (idE === 'myopePR') { const C = M.cAuto(r.dPR, LM); return b(<><SceneOeil1 D={r.dPR} L={LM} Cc={C}/>{curDist('dPR', 20, 300)}{puces(r.dPR, LM, C, false)}</>); }
    if (idE === 'myopeCorr') { const cv = vergenceVerre(r.verreM, Math.abs(VM)); return b(<><SceneOeil1 D={INF} L={LM} cv={cv}/><div style={{ margin: '6px 8px' }}><Choix nom="Lentille de contact" valeur={r.verreM} onChange={v => set('verreM', v)} options={OPT_VERRE}/></div>{puces(INF, LM, M.C0 + cv, false)}</>); }
    if (idE === 'hyper') { const C = M.cAccommode(r.xH); return b(<><SceneOeil1 D={INF} L={LH} Cc={C} etiq={{ F: true }}/>{curEffort('xH')}{puces(INF, LH, C)}</>); }
    if (idE === 'hyperPP') { const C = M.cAuto(r.dHP, LH); return b(<><SceneOeil1 D={r.dHP} L={LH} Cc={C}/>{curDist('dHP', 20, 150)}{puces(r.dHP, LH, C, false)}</>); }
    if (idE === 'hyperCorr') { const cv = vergenceVerre(r.verreH, Math.abs(VH)), C = M.cAuto(250, LH, cv); return b(<><SceneOeil1 D={250} L={LH} Cc={C - cv} cv={cv}/><div style={{ margin: '6px 8px' }}><Choix nom="Lentille de contact" valeur={r.verreH} onChange={v => set('verreH', v)} options={OPT_VERRE}/></div>{puces(250, LH, C, false)}</>); }
    if (idE === 'maquette') return b(<SceneMaquette/>);
    return b(<SceneOeil1 D={INF} L={LM} cv={VM}/>);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'oeil') { const dq = M.diagDefiOeil(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiAcc(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['oeil', 'Quel œil ?'], ['acc', 'Accommoder']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'oeil' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel œil, quelle correction ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une personne passe un examen de la vue. Sans lunettes ni lentilles, son point le plus proche vu net est à <strong>{defi.pp}{NB}cm</strong> ; {defi.effortInfini ? <>elle voit net un objet très éloigné, mais <strong>seulement en faisant un effort d’accommodation</strong>.</> : defi.pr === null ? <>elle voit net un objet très éloigné <strong>sans effort</strong>.</> : <>elle ne voit net <strong>que jusqu’à {defi.pr}{NB}cm</strong> environ ; au-delà, tout est flou.</>}</div>
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <Choix nom="Son œil est" valeur={defi.repType} onChange={v => maj({ repType: v })} options={[['', 'choisir…'], ['normal', 'sans défaut'], ['myope', 'myope'], ['hyper', 'hypermétrope']]}/>
        <Choix nom="Lentille correctrice" valeur={defi.repVerre} onChange={v => maj({ repVerre: v })} options={[['', 'choisir…'], ['aucune', 'aucune'], ['convergente', 'convergente'], ['divergente', 'divergente']]}/>
      </div>
      <IndiceDefi>Œil sans défaut : net de 25 cm environ à l’infini, sans effort au loin. Myope : ne voit pas net au loin (trop convergent). Hypermétrope : doit accommoder même au loin et voit mal de près (pas assez convergent).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : accommoder, ou dire que c’est impossible</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un <strong>{M.YEUX[defi.oeil].nom.replace(/ \((.*)\)$/, ', $1')}</strong> (rétine à {nb(defi.L, 1)}{NB}mm) regarde un point {defi.D >= INF ? <strong>très éloigné</strong> : <>situé à <strong>{M.distTexte(defi.D)}</strong></>}, sans lunettes. Réglez l’effort d’accommodation pour que l’image soit nette, ou cochez « Impossible de voir net ».</div>
      <Curseur nom="Effort d’accommodation" valeur={Math.round(defi.x * 100)} onChange={v => maj({ x: v / 100, impossible: false })} min={0} max={100} pas={1} unite={`${NB}%`} decimales={0} couleur="#b45309"/>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', marginTop: 6, fontWeight: 700 }}><input type="checkbox" checked={defi.impossible} onChange={ev => maj({ impossible: ev.target.checked })} style={{ width: 22, height: 22 }}/>Impossible de voir net</label>
      <IndiceDefi>L’effort d’accommodation ne peut que rendre le cristallin plus convergent. Si l’image est devant la rétine même au repos, ou derrière même à 100 %, c’est impossible.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'oeil'
        ? <>Réponse : œil <strong>{defi.type === 'normal' ? 'sans défaut' : defi.type === 'myope' ? 'myope' : 'hypermétrope'}</strong>, lentille <strong>{defi.verre}</strong>. {defi.type === 'myope' ? 'Il ne voit pas net au loin : trop convergent, on diminue la vergence.' : defi.type === 'hyper' ? 'Il accommode même au loin et son point proche est loin : pas assez convergent, on ajoute de la vergence.' : 'Il voit net de 25 cm à l’infini, sans effort au loin.'}</>
        : defi.possible ? <>Un effort d’environ <strong>{nb(Math.min(1, Math.max(0, M.effortAuto(defi.D, defi.L))) * 100, 0)} %</strong> place l’image sur la rétine.</> : <>Réponse : <strong>impossible</strong>. {M.cNecessaire(defi.D, defi.L) < M.C0 ? 'Même au repos, l’image se forme devant la rétine (œil trop convergent pour cette distance).' : 'Même avec l’effort maximal, l’image reste derrière la rétine (objet plus proche que le punctum proximum).'}</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'acc'
    ? <SceneOeil1 D={defi.D} L={defi.L} Cc={defi.impossible ? M.C0 : M.cAccommode(defi.x)}/>
    : <SceneOeil1 D={INF} etiq={{ image: false }} label="Œil réduit sans défaut regardant un objet très éloigné, pour rappel du modèle."/>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Œil réduit</strong> : lentille mince convergente (cornée et cristallin) et écran plan (rétine) à 17 mm ; valeurs arrondies d’un œil moyen (l’œil réel est rempli de liquide ; on le remplace par une lentille dans l’air de même vergence, environ 60 δ). Lumière d’une seule couleur, rayons peu inclinés sur l’axe ; la distance de l’objet n’est pas à l’échelle sur le schéma.</li>
      <li><strong>Accommodation</strong> : seule la distance focale du cristallin change, de 17,0 mm (repos) à {nb(M.fDeC(M.C0 + M.AMP), 2)} mm (effort maximal) ; amplitude de 4 δ, choisie pour un punctum proximum de 25 cm, valeur conventionnelle (un adolescent accommode beaucoup plus : punctum proximum vers 7 à 10 cm). Elle diminue avec l’âge (presbytie, non traitée ici).</li>
      <li><strong>Défauts</strong> : on les modélise par la seule longueur de l’œil (myope : 17,5 mm ; hypermétrope : 16,5 mm), le cristallin étant le même. Dans la réalité, la forme de la cornée et du cristallin intervient aussi.</li>
      <li><strong>Image nette</strong> : jugée nette si l’écart de vergence est au plus de 0,1 δ (critère de la simulation, plus strict que la tolérance réelle de l’œil). Les valeurs de punctum lues sur le schéma sont donc des valeurs approchées.</li>
      <li><strong>Lentille de contact</strong> : accolée au cristallin, sa vergence s’ajoute (C = frac(1|f′), en dioptries avec f′ en mètres). Valeurs arrondies au quart de dioptrie, comme chez l’opticien.</li>
      <li><strong>Persistance rétinienne</strong> : durée prise égale à 50 ms (ordre de grandeur : quelques dizaines de millisecondes, elle dépend de la luminosité). Éclairs supposés très brefs.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Œil sans défaut : rapprochez le point objet depuis l’infini. À partir de quelle distance l’effort d’accommodation atteint-il 100 % ?</li>
        <li>Œil myope : sans lentille, jusqu’où voit-il net ? Et avec la lentille adaptée ?</li>
        <li>Œil hypermétrope : regardez l’effort pour un objet à l’infini. Que reste-t-il pour voir de près ?</li>
        <li>Mettez une lentille convergente sur un œil sans défaut : que devient la vision de loin ?</li>
        <li>Passez l’accommodation à la main, laissez-la à 0 % et réduisez la pupille : la tache change-t-elle ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Œil réduit : diaphragme, lentille convergente, écran ; vu net = image sur la rétine.</li>
        <li>Au repos, F′ est sur la rétine (œil sans défaut) ; accommoder = bomber le cristallin, f′ diminue.</li>
        <li>Œil sans défaut : net de 25 cm environ (punctum proximum) à l’infini (punctum remotum).</li>
        <li>Myope : flou de loin, lentille divergente. Hypermétrope : flou de près, lentille convergente.</li>
        <li>Persistance rétinienne ≈ 50 ms : au moins 20 images par seconde pour une animation fluide.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .o1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .o1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .o1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .o1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .o1-ex { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); } }
        @keyframes o1p { 0% { opacity: .9; } 70% { opacity: .1; } 100% { opacity: .9; } }
        .o1-pulse { animation: o1p 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .o1-pulse { animation: none; opacity: .5; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>L’œil : voir net, accommoder, corriger</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un <strong>modèle optique</strong> de l’œil pour comprendre quand on voit net, comment l’œil <strong>accommode</strong>, ce que sont la <strong>myopie</strong> et l’<strong>hypermétropie</strong>, et pourquoi un film paraît fluide.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Voir net'], [2, '2. Les défauts de la vision']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`o1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'oeil' ? suiviA : suiviB}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
