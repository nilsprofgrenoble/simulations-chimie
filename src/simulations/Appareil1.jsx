import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./appareil1Modele";
import { Photo, Cote, Detail, Champ, Stenope, PLANS, CarteModele, CarteChamp, CarteOuverture, CartePixel, F_N, F_CHAMP, F_EXPO } from "./Appareil1Scene";

// ====================================================
// SIM 415 — « L'appareil photo numérique : mise au point, zoom, ouverture et capteur » (première STL, SPCL, Image : images photographiques).
//  Parcours 1 « Mise au point, zoom et angle de champ » : sténopé, modèle optique (lentille, diaphragme, capteur), mise au point à l'infini puis sur un objet proche,
//  tirage, zoom optique (focale), angle de champ, zoom numérique.
//  Parcours 2 « Ouverture, exposition et capteur » : nombre d'ouverture, éclairement, temps de pose, profondeur de champ, taille d'un photorécepteur,
//  netteté approchée, sensibilité et résolution.
//  Capacités visées (jamais affichées) : sténopé ; modèle de l'appareil ; éclairement et nombre d'ouverture, énergie et temps de pose ; zoom optique et numérique ;
//  profondeur de champ et photorécepteur, effet du nombre d'ouverture ; angle de champ, focale et capteur (visée à l'infini) ; pixel ; sensibilité et résolution.
//  Notions reprises du Moodle SPCL « Image » 1re, séquence 6 et ECE « capteur APN », sans leurs situations ni leurs valeurs (liste interdite : claude/suivi_voieB_1STL.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 415, CLES = ['app1-guide-p1', 'app1-guide-p2'];
declarerDefis(SIM_ID, [['point', 'Faire la mise au point sur un objet proche'], ['expo', 'Régler l’ouverture et le temps de pose']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const Puce = ({ n, v, c = KIT.txt }) => <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, background: '#f1f5f9', border: `1.5px solid ${KIT.bord}`, fontSize: 14, fontWeight: 700, color: c, margin: '0 6px 6px 0' }}>{n} : {v}</span>;
const OPT_N = M.SERIE_N.map(n => [String(n), `N = ${nb(n, n < 10 ? 1 : 0)}`]);
const OPT_T = M.SERIE_T.map(t => [String(t), M.tTexte(t)]);
const OPT_MAP = [['2000', '2 m (la fleur)'], ['6000', '6 m (la personne)'], ['25000', '25 m (l’arbre)'], [String(M.INF), 'l’infini (les montagnes)']];
const OPT_CAP = M.CAPTEURS.map(c => [c.id, c.nom]);
const tum = (L, f, N, s) => M.tache(L, f, N, s) * 1000;
const COUL = { fleur: '#db2777', personne: '#ea580c', arbre: '#15803d', montagne: '#7c3aed' };

// ---------- exploration ----------
function Exploration() {
  const [r, setR] = useState({ f: 50, N: 4, t: 1 / 500, map: 6000, cap: 'plein', zn: 1 });
  const [ouv, setOuv] = useState({ reg: true, cote: false });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const c = M.capteur(r.cap), pix = M.pixelUm(c), s = M.sImage(r.map, r.f), pdc = M.profondeur(r.map, r.f, r.N, pix), il = M.ecartIL(r.t, r.N);
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 980, margin: '0 auto' }}>
      <div style={{ fontSize: 14.5, color: KIT.txt }}>Changez la <strong>focale</strong> (zoom), le <strong>nombre d’ouverture</strong>, le <strong>temps de pose</strong> et la <strong>mise au point</strong> : la photo et les détails agrandis réagissent.</div>
      <div className="a1-ex">
        <div style={{ display: 'grid', gap: 8 }}>
          <Photo f={r.f} cap={r.cap} Lmap={r.map} N={r.N} t={r.t} zn={r.zn} onViser={L => set('map', L)} />
          <div style={{ fontSize: 13, color: KIT.txt2, textAlign: 'center' }}>Touchez un élément de la photo, ou le ciel, pour faire la mise au point dessus.</div>
          <div className="a1-trois">{[['fleur', 'fleur (2 m)'], ['personne', 'personne (6 m)'], ['arbre', 'arbre (25 m)']].map(([k, n]) => <Detail key={k} tacheUm={tum(PLANS[k], r.f, r.N, s)} pixUm={pix} titre={n} c={COUL[k]} />)}</div>
        </div>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <Curseur nom="Focale f′ (zoom optique)" valeur={r.f} onChange={v => set('f', v)} min={18} max={300} pas={1} unite={`${NB}mm`} decimales={0} couleur="#7c3aed" />
          <div className="a1-deux">
            <Choix nom="Ouverture" valeur={String(r.N)} onChange={v => set('N', Number(v))} options={OPT_N} />
            <Choix nom="Temps de pose" valeur={String(r.t)} onChange={v => set('t', Number(v))} options={OPT_T} />
          </div>
          <Choix nom="Mise au point sur" valeur={String(r.map)} onChange={v => set('map', Number(v))} options={OPT_MAP} />
          <div>
            <Puce n="angle de champ" v={`${nb(M.deg(M.angleChamp(c.l, r.f)), 0)}°`} />
            <Puce n="exposition" v={Math.abs(il) <= 0.5 ? 'correcte' : il < 0 ? `trop sombre (${nb(il, 1)} IL)` : `trop claire (+${nb(il, 1)} IL)`} c={Math.abs(il) <= 0.5 ? '#15803d' : '#b45309'} />
            <Puce n="zone nette" v={`${nb(pdc.proche / 1000, 2)} m → ${pdc.loin >= M.INF ? '∞' : `${nb(pdc.loin / 1000, 2)} m`}`} />
            <Puce n="capteur à" v={`${nb(s, 2)}${NB}mm`} />
          </div>
        </div>
      </div>
      <div style={styleBoite}><Section titre={`Capteur et zoom numérique · ${c.nom} · ×${r.zn}`} ouvert={ouv.reg} onBascule={() => setOuv(o => ({ ...o, reg: !o.reg }))}>
        <div className="a1-deux">
          <Choix nom="Capteur" valeur={r.cap} onChange={v => set('cap', v)} options={OPT_CAP} />
          <Choix nom="Zoom numérique" valeur={String(r.zn)} onChange={v => set('zn', Number(v))} options={[['1', 'aucun (×1)'], ['2', '×2 (recadrage)'], ['4', '×4 (recadrage)']]} />
        </div>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 6 }}>Photorécepteur : {nb(pix, 1)}{NB}µm de côté ({c.px} pixels sur la largeur).</div>
      </Section></div>
      <div style={styleBoite}><Section titre="Vue de côté : taches sur le capteur" ouvert={ouv.cote} onBascule={() => setOuv(o => ({ ...o, cote: !o.cote }))}>
        <Cote f={r.f} N={r.N} s={s} pixUm={pix} points={[{ L: PLANS.fleur, c: COUL.fleur }, { L: PLANS.arbre, c: COUL.arbre }]} />
      </Section></div>
    </div>);
}

export function SimulationAppareil1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('app1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [st, setSt] = useState({ trou: 1, sInf: 52, f: 18, N: 2.8 });
  const setS = (k, v) => setSt(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('point');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const PLEIN = M.capteur('plein'), PIX = M.pixelUm(PLEIN), C12 = M.capteur('plein12'), PIX12 = M.pixelUm(C12);
  const okInf = tum(M.INF, 50, 4, st.sInf) <= PIX;
  // image de la personne (1,75 m à 6 m) ≥ la moitié des 24 mm de hauteur, sans sortir du cadre : f′ entre 41 et 82 mm
  const okZoom = st.f * 1750 / 6000 >= 12 && st.f <= 82;
  const sP = M.sImage(PLANS.personne, 24), tArbre = tum(PLANS.arbre, 24, st.N, sP), okPdc = tArbre <= PIX12;
  const sProche = M.sImage(PLANS.personne, 50);

  const ETAPES1 = [
    { id: 'stenope', titre: 'Le sténopé : une boîte percée d’un trou',
      texte: <>Le plus simple des appareils photo est une boîte noire percée d’un petit trou, le <strong>sténopé</strong>. La lumière issue de chaque point de l’objet passe par le trou en ligne droite et forme une tache sur le fond. Faites varier le diamètre du trou.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand on agrandit le trou ?', ordreFixe: true, bonne: 1,
        options: ['L’image devient plus nette', 'L’image est plus lumineuse mais plus floue', 'L’image se redresse', 'L’image devient beaucoup plus petite'],
        expl: 'Chaque point de l’objet donne une tache de la taille du trou (environ) : grand trou, taches larges qui se chevauchent, image floue mais lumineuse. L’image reste renversée et garde la même taille.',
        indice: 'Regardez la largeur du faisceau qui arrive sur le fond quand le trou grandit.' } },
    { id: 'modele', titre: 'Le modèle optique de l’appareil photo',
      texte: <>Pour avoir une image à la fois <strong>nette et lumineuse</strong>, on remplace le trou par une lentille convergente : l’<strong>objectif</strong>. Un <strong>diaphragme</strong> règle l’ouverture, et le <strong>capteur</strong> reçoit l’image. Le modèle est le même que celui de l’œil réduit.</>,
      tache: { type: 'qcm', q: 'Dans ce modèle, que représente l’écran placé derrière la lentille ?', ordreFixe: true, bonne: 3,
        options: ['L’objectif de l’appareil', 'Le diaphragme', 'Le flash', 'Le capteur'],
        expl: 'L’objectif (plusieurs lentilles) est modélisé par une lentille convergente ; l’écran joue le rôle du capteur, qui enregistre l’image.',
        indice: 'Où se forme l’image enregistrée par l’appareil ?' } },
    { id: 'infini', titre: 'Mise au point sur des montagnes lointaines',
      texte: <>L’objectif a une distance focale <strong>f′ = 50{NB}mm</strong>. On photographie les montagnes, très lointaines (à « l’infini »). Réglez la distance objectif-capteur pour que les montagnes soient nettes (détail agrandi à droite).
        <div style={{ margin: '8px 0' }}><Curseur nom="Distance objectif-capteur" valeur={st.sInf} onChange={v => setS('sInf', v)} min={49} max={53} pas={0.05} unite={`${NB}mm`} decimales={2} couleur="#7c3aed" /></div></>,
      tache: { type: 'action', ok: okInf, consigne: okInf ? `✓ Montagnes nettes : le capteur est à ${nb(st.sInf, 2)}${NB}mm, c’est-à-dire dans le plan focal (s = f′).` : 'Réglez la distance objectif-capteur.', attente: okInf ? null : 'La tache est plus grande qu’un photorécepteur : approchez ou éloignez le capteur.' } },
    { id: 'proche', titre: 'Mise au point sur une personne proche',
      texte: <>On photographie maintenant une personne à <strong>6,0{NB}m</strong> de l’objectif (f′ = 50{NB}mm). Pour la mise au point, l’appareil déplace l’objectif.</>,
      tache: { type: 'num', q: 'À quelle distance de l’objectif doit être le capteur, en mm ?', unite: 'mm', vrai: sProche, tol: 0.0008, affiche: v => nb(v, 2), cs: 4, carnet: 'distance objectif-capteur (personne à 6 m)',
        calcul: () => ['OA = −6 000 mm ; frac(1|OA′) = frac(1|f′) + frac(1|OA) = frac(1|50) − frac(1|6 000)', `OA′ = ${nb(sProche, 2)} mm`],
        pieges: [[50, 'C’est la position pour un objet à l’infini : ici la personne est proche, l’image se forme un peu après F′.', 0.0008], [6000 * 50 / 6050, 'Signe : OA est négatif, frac(1|OA′) = frac(1|50) − frac(1|6 000).', 0.0008]],
        expl: `OA′ = ${nb(sProche, 2)} mm : le capteur doit être ${nb(sProche - 50, 2)} mm plus loin qu’à l’infini.`, indice: 'Relation de conjugaison avec OA = −6 000 mm et f′ = 50 mm, tout en millimètres.' } },
    { id: 'tirage', titre: 'Ce que fait l’autofocus',
      retenirTitre: 'Le modèle de l’appareil photo', retenir: <><CarteModele /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Objectif = lentille convergente ; diaphragme ; capteur = écran.</li><li>Mise au point : l’image doit se former sur le capteur.</li></ul></>,
      texte: <>À l’infini, le capteur est à 50,00{NB}mm ; pour la personne à 6{NB}m, à 50,42{NB}mm. Dans un appareil, le capteur est fixe : c’est l’objectif qui bouge.</>,
      tache: { type: 'qcm', q: 'Quand l’objet photographié se rapproche, l’objectif…', ordreFixe: true, bonne: 0,
        options: ['s’éloigne du capteur', 'se rapproche du capteur', 'ne bouge pas, il change de focale', 'se ferme pour garder la netteté'],
        expl: 'Plus l’objet est proche, plus l’image se forme loin de l’objectif : l’objectif avance (s’éloigne du capteur). Pour un téléphone, f′ ≈ 4 mm : le déplacement est minuscule, d’où une mise au point silencieuse.',
        indice: 'Comparez 50,00 mm et 50,42 mm.' } },
    { id: 'zoom', titre: 'Le zoom optique',
      texte: <>On garde l’appareil au même endroit et on change la <strong>focale</strong> (zoom optique). Réglez la focale pour que la <strong>personne</strong> (6{NB}m) occupe au moins la moitié de la hauteur de la photo.
        <div style={{ margin: '8px 0' }}><Curseur nom="Focale f′" valeur={st.f} onChange={v => setS('f', v)} min={18} max={300} pas={1} unite={`${NB}mm`} decimales={0} couleur="#7c3aed" /></div></>,
      tache: { type: 'action', ok: okZoom, consigne: okZoom ? `✓ Avec f′ = ${st.f}${NB}mm, la personne occupe au moins la moitié de la hauteur de la photo : plus la focale est longue, plus l’image est grande.` : 'Déplacez le curseur de la focale.', attente: okZoom ? null : st.f < 41 ? 'Augmentez encore la focale.' : 'Trop zoomé : la personne ne tient plus dans la photo, diminuez la focale.' } },
    { id: 'champ', titre: 'L’angle de champ',
      texte: <>L’<strong>angle de champ</strong> α est l’angle sous lequel l’appareil « voit » la scène. Pour un objet à l’infini, le capteur est à f′ de l’objectif, et la largeur ℓ du capteur donne :
        <div style={{ margin: '8px 0' }}>{F_CHAMP}</div>Capteur plein format : <strong>ℓ = 36{NB}mm</strong> ; <strong>f′ = 50{NB}mm</strong>.</>,
      tache: { type: 'num', q: 'Calculez l’angle de champ horizontal α, en degrés.', unite: '°', vrai: M.deg(M.angleChamp(36, 50)), tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'angle de champ (50 mm, plein format)',
        calcul: () => ['tan(frac(α|2)) = frac(36|2 × 50) = 0,36', 'frac(α|2) = arctan(0,36) = 19,8°', 'α = 39,6°'],
        pieges: [[M.deg(Math.atan(0.36)), 'C’est la moitié de l’angle : α = 2 × arctan(0,36).', 0.01], [M.deg(2 * Math.atan(0.72)), 'La formule porte sur la demi-largeur : tan(α/2) = ℓ divisé par 2 f′.', 0.01], [2 * Math.atan(0.36), 'Résultat en radians : la question demande des degrés (calculatrice en mode degrés).', 0.01]],
        expl: 'α ≈ 40° : c’est un objectif « standard ».', indice: 'Calculez frac(ℓ|2 f′), prenez l’arc tangente (calculatrice en degrés), puis doublez.' } },
    { id: 'champZoom', titre: 'Zoom et angle de champ',
      texte: <>Faites varier la focale et observez l’angle de champ (vue de dessus).
        <div style={{ margin: '8px 0' }}><Curseur nom="Focale f′" valeur={st.f} onChange={v => setS('f', v)} min={18} max={300} pas={1} unite={`${NB}mm`} decimales={0} couleur="#7c3aed" /></div></>,
      tache: { type: 'qcm', q: 'Quand la focale augmente (on zoome), l’angle de champ…', ordreFixe: true, bonne: 2,
        options: ['augmente : on voit une scène plus large', 'ne change pas, seule la netteté change', 'diminue : on voit une scène plus étroite', 'dépend seulement de la distance de l’objet'],
        expl: 'tan(α/2) = ℓ divisé par 2 f′ : f′ plus grand, α plus petit. Un téléobjectif (focale longue) a un champ étroit ; un grand-angle (focale courte) un champ large.',
        indice: 'Dans tan(α/2) = frac(ℓ|2 f′), f′ est au dénominateur.' } },
    { id: 'numerique', titre: 'Zoom optique ou zoom numérique',
      texte: <>Un téléphone propose souvent un « zoom ×4 » <strong>numérique</strong> : il garde le centre de la photo et l’agrandit, sans changer la focale. Comparez avec un zoom optique (ci-contre : zoom numérique ×4 sur une photo à 50{NB}mm).</>,
      tache: { type: 'qcm', q: 'Quelle est la différence entre zoom numérique et zoom optique ?', ordreFixe: true, bonne: 1,
        options: ['Le numérique change la focale, l’optique non', 'Le numérique recadre : pas de détail en plus', 'Les deux donnent exactement la même photo', 'L’optique ne marche que pour les objets proches'],
        expl: 'Le zoom numérique recadre l’image : chaque pixel gardé est agrandi, aucun détail nouveau n’apparaît. Le zoom optique change la focale : l’image sur le capteur est plus grande et utilise tous les pixels.',
        indice: 'Le zoom numérique fait-il bouger quelque chose dans l’objectif ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Focale, zoom et angle de champ', retenir: <><CarteChamp />{F_CHAMP}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Focale longue : image plus grande, champ étroit (zoom optique).</li><li>Zoom numérique : recadrage, sans détail en plus.</li></ul></>,
      texte: <>Vous savez modéliser l’appareil photo, calculer la position du capteur pour la mise au point, relier focale, taille de l’image et angle de champ, et distinguer zoom optique et numérique. Parcours suivant : ouverture, exposition et capteur.</> },
  ];

  const ETAPES2 = [
    { id: 'nombreN', titre: 'Le nombre d’ouverture',
      texte: <>L’ouverture du diaphragme est repérée par le <strong>nombre d’ouverture</strong> N (sans unité), inscrit « f/4 », « f/8 »… sur l’objectif :
        <div style={{ margin: '8px 0' }}>{F_N}</div>avec D le diamètre de l’ouverture. Objectif de <strong>f′ = 50{NB}mm</strong>, ouvert sur <strong>D = 12,5{NB}mm</strong>.</>,
      tache: { type: 'num', q: 'Calculez le nombre d’ouverture N.', unite: '', vrai: 4, tol: 0.01, affiche: v => nb(v, 1), cs: 2, carnet: 'N (50 mm, D = 12,5 mm)',
        calcul: () => ['N = frac(f′|D) = frac(50|12,5) = 4'],
        pieges: [[0.25, 'Rapport inversé : N = f′ divisé par D.', 0.01], [625, 'On divise f′ par D, on ne multiplie pas.', 0.01]],
        expl: 'N = 4 : on dit « ouvert à f/4 ».', indice: 'Divisez la focale par le diamètre, dans la même unité.' } },
    { id: 'eclairement', titre: 'Ouverture et éclairement du capteur',
      texte: <>La quantité de lumière qui entre est proportionnelle à l’<strong>aire</strong> de l’ouverture, donc à D². À focale fixe, l’<strong>éclairement</strong> du capteur (en lux) varie comme 1 divisé par N².</>,
      tache: { type: 'qcm', q: 'On passe de N = 4 à N = 8 (diaphragme plus fermé). L’éclairement du capteur est…', ordreFixe: true, bonne: 3,
        options: ['multiplié par 2', 'divisé par 2', 'inchangé', 'divisé par 4'],
        expl: 'N double, donc D est divisé par 2 et l’aire de l’ouverture par 4 : l’éclairement est divisé par 4 (il varie comme 1/N²).',
        indice: 'Si N double, que devient D ? et l’aire de l’ouverture ?' } },
    { id: 'tempsPose', titre: 'Ouverture et temps de pose',
      texte: <>L’énergie reçue par le capteur (l’« exposition » H) est proportionnelle à l’éclairement et au <strong>temps de pose</strong> t :
        <div style={{ margin: '8px 0' }}>{F_EXPO}</div>Une photo est bien exposée à <strong>N = 8</strong> avec <strong>t = 8{NB}ms</strong> (soit 1/125 s). On ouvre à <strong>N = 4</strong>.</>,
      tache: { type: 'num', q: 'Quel temps de pose, en ms, donne la même exposition à N = 4 ?', unite: 'ms', vrai: 2, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 't à N = 4',
        calcul: () => ['Même exposition : frac(t₁|N₁²) = frac(t₂|N₂²)', 't₂ = t₁ × frac(N₂²|N₁²) = 8 × frac(16|64) = 2 ms'],
        pieges: [[4, 'L’exposition varie comme 1/N² : N divisé par 2 laisse entrer 4 fois plus de lumière, il faut diviser t par 4.', 0.02], [32, 'C’est l’inverse : en ouvrant (N plus petit), il entre plus de lumière, le temps de pose doit diminuer.', 0.02]],
        expl: 't = 2 ms (1/500 s) : quatre fois plus de lumière, quatre fois moins longtemps.', indice: 'Gardez t divisé par N² constant.' } },
    { id: 'pdc', titre: 'La profondeur de champ',
      texte: <>Mise au point sur la <strong>personne</strong> (6{NB}m), objectif de <strong>24{NB}mm</strong>, capteur plein format de 12 millions de pixels (photorécepteurs de {nb(PIX12, 1)}{NB}µm). L’<strong>arbre</strong> (25{NB}m) est flou. Un point est jugé net si sa tache ne dépasse pas un photorécepteur. Fermez le diaphragme (augmentez N) jusqu’à ce que l’arbre soit net aussi.
        <div style={{ margin: '8px 0', maxWidth: 260 }}><Choix nom="Ouverture" valeur={String(st.N)} onChange={v => setS('N', Number(v))} options={OPT_N} /></div></>,
      tache: { type: 'action', ok: okPdc, consigne: okPdc ? `✓ À N = ${st.N}, la tache de l’arbre (${nb(tArbre, 1)} µm) tient dans un photorécepteur : la zone nette s’étend jusqu’à l’arbre.` : 'Choisissez une autre ouverture.', attente: okPdc ? null : `Tache de l’arbre : ${nb(tArbre, 1)} µm, plus grande qu’un photorécepteur (${nb(PIX12, 1)} µm).` } },
    { id: 'pdcQ', titre: 'Ce qui règle la profondeur de champ',
      texte: <>La <strong>profondeur de champ</strong> est l’étendue, devant et derrière l’objet visé, où la photo paraît nette.</>,
      tache: { type: 'qcm', q: 'Pour augmenter la profondeur de champ, il faut…', ordreFixe: true, bonne: 0,
        options: ['fermer le diaphragme (N plus grand)', 'ouvrir le diaphragme (N plus petit)', 'raccourcir le temps de pose', 'reculer seulement le capteur'],
        expl: 'Diaphragme fermé : les cônes de lumière sont plus fins, les taches des objets hors du plan de mise au point sont plus petites. Prix à payer : moins de lumière, donc un temps de pose plus long.',
        indice: 'Regardez la largeur des cônes de lumière dans la vue de côté quand N augmente.' } },
    { id: 'pixel', titre: 'La taille d’un photorécepteur',
      retenirTitre: 'Ouverture, lumière et profondeur de champ', retenir: <><CarteOuverture />{F_N}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Éclairement en frac(1|N²) ; exposition en frac(t|N²).</li><li>N grand : grande profondeur de champ, mais temps de pose plus long.</li></ul></>,
      texte: <>Le capteur est une mosaïque de <strong>photorécepteurs</strong>, un par pixel. Un capteur plein format mesure <strong>36{NB}mm</strong> de large et compte <strong>6 000 pixels</strong> sur sa largeur.</>,
      tache: { type: 'num', q: 'Quelle est la largeur d’un photorécepteur, en µm ?', unite: 'µm', vrai: 6, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'taille d’un photorécepteur',
        calcul: () => ['largeur = frac(36 mm|6 000) = 0,006 mm = 6 µm'],
        pieges: [[0.006, 'C’est en millimètres : 1 mm = 1 000 µm.', 0.02], [166.67, 'Rapport inversé : on divise la largeur du capteur par le nombre de pixels.', 0.02]],
        expl: 'Environ 6 µm, quelques fois moins que l’épaisseur d’un cheveu (≈ 70 µm). Sur un téléphone : environ 1 à 2 µm.', indice: 'Divisez la largeur du capteur par le nombre de pixels, puis convertissez en µm.' } },
    { id: 'pixelPdc', titre: 'Photorécepteurs et netteté',
      texte: <>Deux capteurs de même taille : l’un de 12 millions de pixels (photorécepteurs de 8,5{NB}µm), l’autre de 24 millions (6{NB}µm). Même objectif, même réglage.</>,
      tache: { type: 'qcm', q: 'Avec lequel la zone nette (profondeur de champ) est-elle la plus grande ?', ordreFixe: true, bonne: 2,
        options: ['Celui de 24 millions de pixels', 'Les deux : la taille ne compte pas', 'Celui de 12 millions de pixels', 'Aucun : seule la focale compte'],
        expl: 'Netteté approchée : une tache plus petite qu’un photorécepteur paraît nette. Avec des photorécepteurs plus grands (8,5 µm), des taches plus grandes restent « nettes » : la profondeur de champ est plus grande.',
        indice: 'Une tache de 8 µm est-elle nette pour des photorécepteurs de 6 µm ? de 8,5 µm ?' } },
    { id: 'sensibilite', titre: 'Sensibilité et résolution',
      texte: <>Un fabricant met 48 millions de pixels sur un petit capteur de téléphone, au lieu de 12 millions.</>,
      tache: { type: 'qcm', q: 'Que gagne-t-on, et que perd-on ?', ordreFixe: true, bonne: 1,
        options: ['Plus de lumière par pixel, moins de détails', 'Plus de détails, mais moins de lumière par pixel', 'Une plus grande focale', 'Rien ne change si le capteur est le même'],
        expl: 'Plus de pixels sur la même surface : photorécepteurs plus petits. La résolution augmente (plus de détails), mais chacun reçoit moins de lumière : la sensibilité baisse (photos de nuit plus « bruitées »). À résolution égale, un grand capteur est plus sensible.',
        indice: 'Si on divise la même surface en 4 fois plus de photorécepteurs, que devient la lumière reçue par chacun ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Le capteur : pixels et netteté', retenir: <><CartePixel /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Netteté approchée : la tache d’un point ne dépasse pas un photorécepteur.</li><li>Petits photorécepteurs : plus de détails, moins de lumière chacun, profondeur de champ plus faible.</li></ul></>,
      texte: <>Vous savez relier nombre d’ouverture, éclairement et temps de pose, expliquer la profondeur de champ (diaphragme, taille des photorécepteurs) et estimer la taille d’un pixel. En exploration, réglez librement l’appareil ; en défi, faites la mise au point et choisissez un réglage d’exposition.</> },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const resolu = !!((guide.reussies && guide.reussies[idx]) || (guide.reps && guide.reps[`vu${idx}`]));

  const nouveauDefi = t => setDefi(t === 'point' ? { ...M.tirageDefiPoint(), genre: 'point', verifie: false, corr: false } : { ...M.tirageDefiExpo(), genre: 'expo', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const box = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{ch}</div>;
  function sceneGuide() {
    if (idE === 'stenope') return box(<><Stenope d={st.trou} /><div style={{ margin: '0 8px' }}><Curseur nom="Diamètre du trou" valeur={st.trou} onChange={v => setS('trou', v)} min={0.2} max={4} pas={0.2} unite={`${NB}mm`} decimales={1} couleur="#ea580c" /></div></>);
    if (idE === 'modele') return box(<Cote f={50} N={4} s={sProche} pixUm={PIX} points={[{ L: PLANS.personne, c: COUL.personne }]} montrerTache={false} />);
    if (idE === 'infini') return box(<><Cote f={50} N={4} s={st.sInf} pixUm={PIX} points={[{ L: M.INF, c: COUL.montagne }]} /><div className="a1-deux"><Photo f={50} cap="plein" Lmap={M.lNet(Math.max(st.sInf, 50.0001), 50)} N={4} expo={false} titre="la photo" /><Detail tacheUm={tum(M.INF, 50, 4, st.sInf)} pixUm={PIX} titre="montagnes (détail)" c={COUL.montagne} /></div></>);
    if (idE === 'proche' || idE === 'tirage') return box(<><Cote f={50} N={4} s={resolu || idE === 'tirage' ? sProche : 50} pixUm={PIX} points={[{ L: PLANS.personne, c: COUL.personne }]} /><Photo f={50} cap="plein" Lmap={resolu || idE === 'tirage' ? PLANS.personne : M.INF} N={4} expo={false} /></>);
    if (idE === 'zoom') return box(<Photo f={st.f} cap="plein" Lmap={PLANS.personne} N={8} expo={false} titre={`la photo (f′ = ${st.f} mm)`} />);
    if (idE === 'champ') return box(<Champ f={50} l={36} />);
    if (idE === 'champZoom') return box(<><Champ f={st.f} l={36} /><div style={{ textAlign: 'center' }}><Puce n="angle de champ" v={resolu ? `${nb(M.deg(M.angleChamp(36, st.f)), 0)}°` : '?'} /></div></>);
    if (idE === 'numerique' || idE === 'bilan1') return box(<div className="a1-deux"><Photo f={50} cap="plein" Lmap={PLANS.personne} N={8} expo={false} titre="50 mm" /><Photo f={50} cap="plein" Lmap={PLANS.personne} N={8} zn={4} expo={false} titre="50 mm, zoom numérique ×4" /></div>);
    if (idE === 'nombreN') return box(<Cote f={50} N={4} s={50} pixUm={PIX} points={[{ L: M.INF, c: COUL.montagne }]} montrerTache={false} />);
    if (idE === 'eclairement' || idE === 'tempsPose') return box(<div className="a1-deux"><Photo f={50} cap="plein" Lmap={M.INF} N={4} t={1 / 500} titre="N = 4, 1/500 s" /><Photo f={50} cap="plein" Lmap={M.INF} N={8} t={1 / 500} titre="N = 8, 1/500 s" /></div>);
    if (idE === 'pdc' || idE === 'pdcQ') return box(<><Cote f={24} N={st.N} s={sP} pixUm={PIX12} points={[{ L: PLANS.personne, c: COUL.personne }, { L: PLANS.arbre, c: COUL.arbre }]} /><div className="a1-deux"><Detail tacheUm={tum(PLANS.personne, 24, st.N, sP)} pixUm={PIX12} titre="personne (6 m)" c={COUL.personne} /><Detail tacheUm={tArbre} pixUm={PIX12} titre="arbre (25 m)" c={COUL.arbre} /></div></>);
    if (idE === 'pixel' || idE === 'sensibilite' || idE === 'bilan2') return box(<CartePixel />);
    return box(<div className="a1-deux"><Detail tacheUm={tum(PLANS.arbre, 24, 11, sP)} pixUm={6} titre="24 Mpx (6 µm)" c={COUL.arbre} /><Detail tacheUm={tum(PLANS.arbre, 24, 11, sP)} pixUm={PIX12} titre="12 Mpx (8,5 µm)" c={COUL.arbre} /></div>);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'point') { const dq = M.diagDefiPoint(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiExpo(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['point', 'Mise au point'], ['expo', 'Ouverture et temps de pose']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'point' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : où placer le capteur ?</div>
      <div style={lbl}>Un objectif de focale <strong>f′ = {defi.f}{NB}mm</strong> photographie un objet à <strong>{nb(defi.L / 1000, 1)}{NB}m</strong>. À quelle distance de l’objectif doit être le capteur, en mm (à 0,1{NB}mm près) ?</div>
      <label style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>Distance objectif-capteur
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" style={{ ...sel, width: 130 }} />mm</span></label>
      <IndiceDefi>Tout en millimètres : OA = −{nb(defi.L, 0)} mm. Puis frac(1|OA′) = frac(1|f′) + frac(1|OA). Gardez au moins quatre chiffres.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : une photo nette et bien exposée</div>
      <div style={lbl}>Objectif de <strong>{defi.f}{NB}mm</strong>, capteur APS-C (photorécepteurs de {nb(M.pixelUm(M.capteur('apsc')), 1)}{NB}µm), mise au point à {nb(defi.map / 1000, 1)}{NB}m. Il faut que tout soit net de <strong>{nb(defi.proche / 1000, 0)}{NB}m</strong> à <strong>{nb(defi.loin / 1000, 0)}{NB}m</strong> (tache d’au plus deux photorécepteurs) et que la photo soit bien exposée.</div>
      <div className="a1-deux" style={{ marginTop: 6 }}>
        <Choix nom="Ouverture" valeur={String(defi.N)} onChange={v => maj({ N: Number(v) })} options={OPT_N} />
        <Choix nom="Temps de pose" valeur={String(defi.t)} onChange={v => maj({ t: Number(v) })} options={OPT_T} />
      </div>
      <IndiceDefi>Choisissez d’abord N pour la netteté (regardez les détails agrandis), puis le temps de pose : chaque cran de N (× 1,4) divise la lumière par 2.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'point' ? <>OA′ = {nb(M.sImage(defi.L, defi.f), 2)}{NB}mm (soit {nb(M.sImage(defi.L, defi.f) - defi.f, 2)}{NB}mm de plus qu’à l’infini).</>
        : (() => { let best = null; for (const N of M.SERIE_N) for (const t of M.SERIE_T) if (!best && M.diagDefiExpo({ ...defi, N, t }).ok) best = [N, t]; return best ? <>Un réglage qui convient : <strong>N = {best[0]}</strong> avec <strong>{M.tTexte(best[1])}</strong>.</> : null; })()}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'point'
    ? <Cote f={defi.f} N={4} s={defi.f} pixUm={PIX} points={[{ L: defi.L, c: COUL.personne }]} />
    : (() => { const s = M.sImage(defi.map, defi.f), px = M.pixelUm(M.capteur('apsc')); return <><Photo f={defi.f} cap="apsc" Lmap={defi.map} N={defi.N} t={defi.t} /><div className="a1-deux"><Detail tacheUm={tum(defi.proche, defi.f, defi.N, s)} pixUm={px} titre={`à ${nb(defi.proche / 1000, 0)} m`} c={COUL.personne} /><Detail tacheUm={tum(defi.loin, defi.f, defi.N, s)} pixUm={px} titre={`à ${nb(defi.loin / 1000, 0)} m`} c={COUL.arbre} /></div></>; })());

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Objectif</strong> : une seule lentille mince (en réalité plusieurs lentilles), conditions de Gauss, sans aberrations ; diaphragme accolé à la lentille.</li>
      <li><strong>Netteté approchée</strong> : un point est net si sa tache sur le capteur ne dépasse pas un photorécepteur (deux dans le défi) ; on ignore la diffraction ; en réalité, elle étale chaque point sur environ 1,3 × N µm et devient visible dès N ≈ 8 sur ces capteurs.</li>
      <li><strong>Photo affichée</strong> : flou dessiné à partir de la tache réelle, à l’échelle de la photo (souvent invisible à cette taille : regardez les détails agrandis). Scène : fleur à 2 m, personne à 6 m, arbre (8 m de haut) à 25 m, montagnes à l’infini ; appareil à 1,5 m du sol.</li>
      <li><strong>Exposition</strong> : H proportionnelle à t divisé par N² (ciel couvert, 100 ISO : « correcte » à N = 8 et 1/125 s, d’après la règle pratique des photographes ; en plein soleil ce serait N = 16) ; écart en « IL » (un IL = facteur 2).</li>
      <li><strong>Angle de champ</strong> : visée à l’infini (capteur à f′ de l’objectif).</li>
      <li><strong>Vue de côté</strong> : échelle très dilatée près du capteur ; longueurs non proportionnelles.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Mise au point sur la fleur : quelle ouverture rend aussi l’arbre net ?</li>
        <li>Passez du plein format au capteur de téléphone à focale égale : que devient l’angle de champ ?</li>
        <li>Trouvez trois couples (N, temps de pose) qui donnent la même exposition.</li>
        <li>Zoom numérique ×4 ou focale × 4 : quelle photo garde le plus de détails ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>{F_N}{F_CHAMP}{F_EXPO}
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Mise au point : l’image doit se former sur le capteur (relation de conjugaison).</li>
          <li>Focale longue : image grande, champ étroit. Zoom numérique : simple recadrage.</li>
          <li>N grand : moins de lumière, plus grande profondeur de champ.</li>
          <li>Photorécepteurs plus petits : plus de détails, moins de lumière chacun.</li>
        </ul></div>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .a1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .a1-l1.cote { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.4fr); }
        @media (max-width: 960px) { .a1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .a1-ex { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 820px) { .a1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        .a1-deux { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; }
        .a1-trois { display: grid; gap: 6px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>L’appareil photo numérique : mise au point, zoom, ouverture et capteur</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Du sténopé à l’appareil numérique : <strong>mise au point</strong>, <strong>zoom</strong> et angle de champ, <strong>ouverture</strong> et temps de pose, <strong>profondeur de champ</strong>, pixels du <strong>capteur</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Mise au point, zoom, champ'], [2, '2. Ouverture, exposition, capteur']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`a1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'point' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration />
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
