import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, proche, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import { useHorloge, StyleForces } from "./Sti1ForcesScenes";
import { Ecoute } from "./Sti2dSonCommun";
import * as M from "./signalSonore2gtModele";
import { SceneStudio, SceneGuitare, SceneFrequences, StyleSignal } from "./SignalSonore2gtScenes";
import { CartePeriode, CarteFrequence, CarteHauteur, CarteTimbre, CarteDomaines, CarteMesure, FormuleF, FormuleT } from "./SignalSonore2gtFiches";

// ====================================================
//  SIM 190 — SIGNAL SONORE : PÉRIODE, FRÉQUENCE, HAUTEUR ET TIMBRE (2GT, « Émission et perception d'un son »).
//  Capacités visées (jamais affichées à l'élève) : définir et déterminer la période et la fréquence d'un signal sonore à partir de sa représentation temporelle ;
//  mesurer une période avec une chaîne de mesure ; relier la fréquence à la hauteur, la forme du signal au timbre ; citer les domaines de fréquences ;
//  produire un son avec un microcontrôleur (exploration). Notations, par ordre d'apparition : T (ms, s), f (Hz), Δt (ms), N (sans unité).
//  Pas de longueur d'onde, pas de niveau en dB. Modèle et hypothèses : signalSonore2gtModele.js.
// ====================================================
const { NB, nbf, nbLisible: nbl } = M, SIM = 190, CLE = 'signal-sonore-2gt-guide-v2';
declarerDefis(SIM, [['lire', 'Lire la période, puis calculer la fréquence'], ['regler', 'Régler un signal pour obtenir une fréquence donnée']]);
const TITRES = { lire: 'Lire T, calculer f', regler: 'Régler une fréquence' };
const reduitMouvement = () => !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} }, ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const champCss = { minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', display: 'block', marginTop: 3 };
const JAUNE = '#facc15', CYAN = '#67e8f9', DEPART = { frappe: {}, c1: null, c2: null, k: 1, f: 440, pose: false, inst: null, bougeF: false };
const OBJETS = { sinus: 'diapason', violon: 'violon', flute: 'flute', clarinette: 'clarinette', carre: 'hp', clap: 'clap' };
const ecoute = (forme, f, gain = 0.7) => [{ id: 'son', nom: 'Écouter ce son', comps: M.composantes(forme, f), gain }];

export function SimulationSignalSonore2gt() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(!enDefi, `${mode}-${guide.etape}`, 0.4);
  const [ouv, setOuv] = useState({}), [copie, setCopie] = useState('');

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });                      // ce que l'élève a fait à l'étape affichée
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f(base) }; });
  const frapper = k => agir(o => ({ frappe: { ...o.frappe, [k]: Math.max(0.001, t) } }));
  const fG = M.frequenceCorde(200, g.k), ecartC = g.c1 === null ? 0 : g.c2 - g.c1;
  const ETAPES = [
    { id: 'enregistrer', titre: 'Enregistrer deux sons',
      texte: <>Bienvenue au studio. Un <strong>micro</strong> transforme un son en <strong>signal</strong> électrique, et l’écran trace ce signal au cours du temps. Deux objets sont posés sur la table : un <strong>diapason</strong> et un clap de cinéma.</>,
      tache: { type: 'action', ok: enGuide && !!g.frappe.diapason && !!g.frappe.clap, label: '👆 Enregistrer pour moi', faire: () => agir(() => ({ frappe: { diapason: Math.max(0.001, t), clap: Math.max(0.001, t) } })), consigne: 'Touchez le diapason, puis le clap, et regardez les deux signaux.' } },
    { id: 'periodique', titre: 'Un signal qui se répète',
      texte: <>Un signal est <strong>périodique</strong> quand un même dessin, le <strong>motif</strong>, se répète à intervalles de temps réguliers.</>,
      tache: { type: 'qcm', q: 'Quel enregistrement est périodique ?', ordreFixe: true, bonne: 1,
        options: ['Les deux', 'Celui du diapason', 'Celui du clap, car il varie beaucoup'],
        expl: 'Le signal du diapason répète le même motif. Celui du clap s’agite, puis s’éteint : il n’est pas périodique.', indice: 'Cherchez un petit dessin qui revient, toujours identique, après la même durée.' } },
    { id: 'periode', titre: 'La période',
      texte: <>La durée d’un motif s’appelle la <strong>période</strong>, notée <strong>T</strong>. On la mesure entre deux <strong>sommets</strong> qui se suivent. Le temps est en <strong>millisecondes (ms)</strong>.</>,
      tache: { type: 'action', ok: enGuide && g.c1 !== null && Math.abs(ecartC - 4) <= 0.25 && Math.abs((g.c1 - 1) / 4 - Math.round((g.c1 - 1) / 4)) <= 0.08, label: '👆 Placer les repères pour moi', faire: () => agir(() => ({ c1: 1, c2: 5 })), consigne: 'Faites glisser les deux repères : un sur un sommet, l’autre sur le sommet suivant.' } },
    { id: 'conversion', titre: 'Des millisecondes aux secondes',
      retenirTitre: 'Signal périodique et période', retenir: <CartePeriode/>,
      texte: <>La période de ce son est <strong>T = 4{NB}ms</strong>. Dans les calculs, il faut la mettre en <strong>secondes (s)</strong>, avec 1{NB}ms = 0,001{NB}s.</>,
      tache: { type: 'num', carnet: false, q: 'Période T en secondes', unite: 's', vrai: 0.004, tol: 0.01, affiche: v => nbf(v, 3),
        calcul: () => ['1 ms = 0,001 s.', 'T = 4 × 0,001 = 0,004 s.'],
        pieges: [[4000, 'Une milliseconde est plus petite qu’une seconde : le résultat doit être plus petit que 1.'], [0.4, 'La virgule doit reculer de trois rangs, pas d’un seul.'], [0.04, 'La virgule doit reculer de trois rangs, pas de deux.'], [0.0004, 'La virgule doit reculer de trois rangs, pas de quatre.']],
        expl: 'T = 4 × 0,001 = 0,004 s.', indice: '1 ms = 0,001 s, donc 4 ms valent 4 fois plus.' } },
    { id: 'frequence', titre: 'La fréquence',
      texte: <>La <strong>fréquence</strong>, notée <strong>f</strong>, est le nombre de motifs en <strong>une seconde</strong>. Son unité est le <strong>hertz (Hz)</strong>. Pour pouvoir compter, voici une vibration très lente : celle d’une règle en plastique. L’écran dure exactement 1{NB}s.</>,
      tache: { type: 'num', carnet: false, q: 'Fréquence f de la règle', unite: 'Hz', vrai: 8, tol: 0.001, affiche: v => nbf(v, 0),
        calcul: () => ['On compte les sommets sur l’écran : 8 motifs en 1 s.', 'f = 8 Hz.'],
        pieges: [[9, 'Un motif de trop : comptez seulement les sommets.'], [7, 'Il manque un motif : recomptez les sommets un par un.'], [16, 'Un motif contient une bosse et un creux : ne comptez que les bosses.']],
        expl: '8 motifs en 1 s : f = 8 Hz.', indice: 'Chaque bosse correspond à un motif. Comptez les bosses sur toute la largeur de l’écran.' } },
    { id: 'relation', titre: 'De la période à la fréquence',
      texte: <>Le son du diapason vibre bien trop vite pour compter ses motifs en une seconde. On utilise sa période, en secondes :<FormuleF/>On a trouvé <strong>T = 0,004{NB}s</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Fréquence f du diapason', unite: 'Hz', vrai: 250, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['T = 0,004 s.', 'f = frac(1|T) = frac(1|0,004) = 250 Hz.'],
        pieges: [[0.25, 'Vous avez utilisé T en millisecondes. Il faut T en secondes : 0,004 s.'], [0.004, 'C’est la période. La fréquence est son inverse : f = frac(1|T).']],
        expl: 'f = frac(1|0,004) = 250 Hz : 250 motifs par seconde.', indice: 'À la calculatrice : 1, divisé par 0,004.' } },
    { id: 'corde', titre: 'Jouer plus aigu',
      retenirTitre: 'La fréquence', retenir: <CarteFrequence/>,
      texte: <>Prenons une guitare. En appuyant sur une corde, le doigt <strong>raccourcit</strong> la partie qui vibre. Vous pouvez écouter le son avant et après.</>,
      tache: { type: 'action', ok: enGuide && fG >= 400, label: '👆 Déplacer le doigt pour moi', faire: () => agir(() => ({ k: 0.5 })), consigne: 'Faites glisser le doigt vers la droite jusqu’à une fréquence d’au moins 400 Hz.' } },
    { id: 'hauteur', titre: 'Grave ou aigu',
      texte: <>La <strong>hauteur</strong> d’un son dit s’il est <strong>grave</strong> ou <strong>aigu</strong>. Déplacez encore le doigt : comparez les motifs sur l’écran et ce que l’on entend.</>,
      tache: { type: 'qcm', q: 'Quand un son devient plus aigu…', ordreFixe: true, bonne: 2,
        options: ['ses motifs sont plus longs', 'sa période ne change pas', 'sa fréquence augmente'],
        expl: 'Un son plus aigu répète son motif plus souvent : sa fréquence est plus grande et sa période plus courte.', indice: 'Faites glisser le doigt vers la droite : le son devient plus aigu. Que fait la fréquence affichée ?' } },
    { id: 'timbre', titre: 'La même note, trois instruments',
      retenirTitre: 'La hauteur', retenir: <CarteHauteur/>,
      texte: <>Un violon, une flûte et une clarinette jouent <strong>la même note</strong>. On les reconnaît pourtant très bien : chacun a son <strong>timbre</strong>. Touchez les trois noms.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui change d’un instrument à l’autre ?', ordreFixe: true, bonne: 0,
        options: ['La forme du motif', 'La période', 'Le nombre de motifs sur l’écran'],
        expl: 'La période reste de 4 ms : c’est la même note. Seule la forme du motif change, et c’est elle qui donne le timbre.', indice: 'Passez d’un instrument à l’autre et comptez les motifs : y en a-t-il toujours autant ?' } },
    { id: 'domaines', titre: 'Ce que l’oreille entend',
      retenirTitre: 'Le timbre', retenir: <CarteTimbre/>,
      texte: <>L’oreille humaine entend les sons de <strong>20{NB}Hz à 20{NB}kHz</strong> environ (1{NB}kHz = 1{'\u202f'}000{NB}Hz). En dessous, ce sont des <strong>infrasons</strong> ; au-dessus, des <strong>ultrasons</strong>.</>,
      tache: { type: 'qcm', q: 'Une chauve-souris crie à 50 kHz. Son cri est…', ordreFixe: true, bonne: 1,
        options: ['un infrason', 'un ultrason', 'un son audible, mais très aigu'],
        expl: '50 kHz = 50 000 Hz : c’est plus que 20 kHz. Nous n’entendons pas ce cri.', indice: 'Convertissez 50 kHz en hertz, puis amenez le curseur sur cette fréquence.' } },
    { id: 'mesure', titre: 'Mesurer sur plusieurs motifs',
      retenirTitre: 'Les domaines de fréquences', retenir: <CarteDomaines/>,
      texte: <>Une période très courte est difficile à lire. On mesure alors la durée <strong>Δt</strong> de plusieurs motifs, et on divise par leur nombre <strong>N</strong> :<FormuleT/>Placez les repères sur deux sommets <strong>éloignés</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Période T de ce son', unite: 'ms', vrai: 2.5, tol: 0.04, affiche: v => nbf(v, 1),
        calcul: () => ['Par exemple, avec les sommets de 1 ms et de 13,5 ms : Δt = 12,5 ms.', 'Entre ces deux sommets, il y a N = 5 motifs.', 'T = frac(Δt|N) = frac(12,5|5) = 2,5 ms.'],
        pieges: [[12.5, 'C’est la durée de tous les motifs. Il reste à diviser par leur nombre.'], [2.083, 'Vous avez compté les sommets. Entre 6 sommets, il n’y a que 5 motifs.']],
        expl: 'Par exemple : 5 motifs en 12,5 ms, donc T = frac(12,5|5) = 2,5 ms.', indice: 'Placez un repère sur le premier sommet et l’autre sur le sixième : il y a alors 5 motifs entre eux. Divisez Δt par 5.' } },
    { id: 'chaine', titre: 'De l’écran à la fréquence',
      texte: <>La période de ce son est donc <strong>T = 2,5{NB}ms</strong>. À vous de trouver sa fréquence, comme pour le diapason.</>,
      tache: { type: 'num', carnet: false, q: 'Fréquence f de ce son', unite: 'Hz', vrai: 400, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['T = 2,5 ms = 0,0025 s.', 'f = frac(1|T) = frac(1|0,0025) = 400 Hz.'],
        pieges: [[0.4, 'Vous avez utilisé T en millisecondes : convertissez-la d’abord en secondes.'], [0.0025, 'C’est la période en secondes. La fréquence est son inverse.'], [40, 'Vérifiez la conversion : 2,5 ms = 0,0025 s.']],
        expl: 'f = frac(1|0,0025) = 400 Hz.', indice: 'Deux temps : T en secondes (la virgule recule de trois rangs), puis f = frac(1|T).' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Mesurer une période', retenir: <CarteMesure/>,
      texte: <>Un son musical est un signal <strong>périodique</strong>. Sa <strong>période T</strong> se lit sur l’écran, et sa <strong>fréquence</strong> s’en déduit.<FormuleF/>La fréquence donne la <strong>hauteur</strong>, la forme du motif donne le <strong>timbre</strong>. À vous d’explorer le studio !</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div style={{ display: 'grid', gap: 10 }}>{l.map((x, k) => <div key={k}>{x}</div>)}</div>;
  const part = k => (g.frappe[k] ? (reduitMouvement() ? 1 : Math.min(1, (t - g.frappe[k]) / 1.2)) : reussie ? 1 : 0);
  const reperes = (d1, d2, base) => ({ c1: g.c1 ?? d1, c2: g.c2 ?? d2, base, on: (c1, c2) => agir(() => ({ c1, c2 })) });
  const DIAP = { forme: 'sinus', T: 4, A: 0.8 }, SON2 = { forme: 'violon', T: 2.5, A: 0.8, dec: 1 - 2.5 * M.phaseSommet('violon') };
  const scenes = () => {
    const com = { t, etroit };
    if (idE === 'enregistrer' || idE === 'periodique') { const p = k => (idE === 'periodique' ? (g.frappe[k] ? part(k) : 1) : part(k));
      return <SceneStudio {...com} objet="duo" base={1} sansEchelle frappe={g.frappe} on={{ diapason: () => frapper('diapason'), clap: () => frapper('clap') }} invite={idE === 'enregistrer' && !reussie} pistes={[{ forme: 'sinus', T: 2, A: 0.9, sens: 1, nom: 'diapason', p: p('diapason') }, { fonction: M.claquement, nom: 'clap', couleur: CYAN, p: p('clap') }]} aria="Au studio : un diapason et un clap devant un micro. L’écran montre leurs deux signaux au cours du temps."/>; }
    if (idE === 'periode') { const r = reperes(reussie ? 1 : 3, reussie ? 5 : 7.6); return <SceneStudio {...com} objet="diapason" base={1} pistes={[DIAP]} curs={r} invite={g.c1 === null && !reussie} aria={`Le signal du diapason, gradué de 0 à 10 millisecondes, 1 milliseconde par carreau. Deux repères sont écartés de ${nbl(r.c2 - r.c1)} millisecondes.`}/>; }
    if (idE === 'conversion' || idE === 'relation') return <SceneStudio {...com} objet="diapason" base={1} pistes={[DIAP]} curs={{ c1: 1, c2: 5, fixe: true, texte: idE === 'relation' ? `T = 0,004${NB}s` : reussie ? `T = 4${NB}ms = 0,004${NB}s` : `T = 4${NB}ms` }} aria="Le signal du diapason : une période, de sommet à sommet, dure 4 millisecondes."/>;
    if (idE === 'frequence') return <SceneStudio {...com} objet="reglet" base={0.1} uT="s" pistes={[{ forme: 'sinus', T: 0.125, A: 0.8 }]} serre={0.5} aria="Une règle en plastique qui vibre au bord d’une table. L’écran montre son signal pendant une seconde."/>;
    if (idE === 'corde' || idE === 'hauteur') { const k = g.k === 1 && (reussie || idE === 'hauteur') && !g.pose ? 0.5 : g.k; return pile(<SceneGuitare {...com} k={k} on={v => agir(() => ({ k: v, pose: true }))} invite={idE === 'corde' && !g.pose && !reussie}/>, <Ecoute sons={ecoute('corde', M.frequenceCorde(200, k))}/>); }
    if (idE === 'timbre') { const i = g.inst || 'violon'; return pile(<SceneStudio {...com} objet={i} base={1} pistes={[{ forme: i, T: 4, A: 0.8, nom: { violon: 'violon', flute: 'flûte', clarinette: 'clarinette' }[i] }]} choix={{ val: i, on: v => agir(() => ({ inst: v })) }} aria={`Le signal de la même note jouée par trois instruments. Instrument choisi : ${i}.`}/>, <Ecoute sons={ecoute(i, 250)}/>); }
    if (idE === 'domaines') return <SceneFrequences f={g.bougeF ? g.f : reussie ? 50000 : 440} on={f => agir(() => ({ f, bougeF: true }))} etroit={etroit} vus={reussie} invite={!g.bougeF && !reussie}/>;
    if (idE === 'mesure') { const r = reperes(reussie ? 1 : 5, reussie ? 13.5 : 9); return <SceneStudio {...com} objet="violon" base={2} pistes={[SON2]} curs={r} invite={g.c1 === null && !reussie} aria={`Le signal d’un violon, 2 millisecondes par carreau. Deux repères sont écartés de ${nbl(r.c2 - r.c1)} millisecondes.`}/>; }
    if (idE === 'chaine') return <SceneStudio {...com} objet="violon" base={1} pistes={[SON2]} curs={{ c1: 1, c2: 3.5, fixe: true, texte: `T = 2,5${NB}ms` }} aria="Le signal du violon : une période dure 2,5 millisecondes."/>;
    return <SceneStudio {...com} objet="diapason" base={1} pistes={[DIAP]} curs={{ c1: 1, c2: 5, fixe: true, texte: 'période T' }} aria="Le signal du diapason, avec sa période."/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'studio', forme: 'violon', f: 440, A: 0.8, base: 'auto', c1: 1.5, c2: 6, vrai: false, corde: 3, k: 1, fd: 440, touche: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...f }));
  const Tx = M.periodeMs(x.f), baseX = x.base === 'auto' ? M.baseAuto(Tx) : +x.base, estClap = x.forme === 'clap', f0 = M.CORDES[x.corde][1], fC = M.frequenceCorde(f0, x.k), baseC = M.baseAuto(1000 / f0);
  const select = (label, val, f, options) => <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{label}<select value={val} onChange={ev => f(ev.target.value)} style={champCss}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={!!ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const code = `void setup() {\n  tone(8, ${Math.round(x.f)});  // buzzer sur la broche 8, fréquence en Hz\n}\n\nvoid loop() {\n}`;
  const copier = async () => { try { await navigator.clipboard.writeText(code); setCopie('Copié.'); } catch { setCopie('Copie impossible ici : sélectionnez le texte à la main.'); } };
  const EXP = {
    studio: () => [<>
      <SceneStudio t={t} etroit={etroit} objet={OBJETS[x.forme]} base={estClap ? 1 : baseX} pistes={[estClap ? { fonction: M.claquement, A: 0.8 } : { forme: x.forme, T: Tx, A: x.A }]} serre={estClap ? 0.5 : Math.min(2, 0.5 + x.f / 800)} curs={{ c1: x.c1 * (estClap ? 1 : baseX), c2: x.c2 * (estClap ? 1 : baseX), on: (a, b) => { const u = estClap ? 1 : baseX; majX({ c1: a / u, c2: b / u }); } }} invite={!x.touche} aria={`Le studio : signal ${estClap ? 'd’un clap' : `de la source « ${M.forme(x.forme).court} »`}, ${nbl(estClap ? 1 : baseX)} millisecondes par carreau, avec deux repères de mesure.`}/>
      {phrase(estClap ? 'Cherchez un motif qui se répète : il n’y en a pas. Ce signal n’a pas de période.' : 'Mesurez la période avec les repères, calculez la fréquence, puis vérifiez.')}</>,
    <><div style={{ ...styleBoite, display: 'grid', gap: 12 }}>
      {select('Source du son', x.forme, v => majX({ forme: v }), [['violon', 'violon'], ['flute', 'flûte'], ['clarinette', 'clarinette'], ['sinus', 'diapason (son pur)'], ['carre', 'buzzer (signal carré)'], ['clap', 'clap de cinéma']])}
      {!estClap && <><Curseur nom="Hauteur de la note" val={x.f} min={100} max={2000} pas={10} set={v => majX({ f: v, vrai: false })} fmt={v => (v < 250 ? 'grave' : v < 800 ? 'moyenne' : 'aiguë')} unite="" d={0}/>
        <Curseur nom="Amplitude du signal" val={x.A} min={0.1} max={0.9} pas={0.1} set={v => majX({ A: v })} unite=" V" d={1}/>
        {select('Durée d’un carreau de l’écran', x.base, v => majX({ base: v }), [['auto', 'automatique'], ...[0.1, 0.2, 0.5, 1, 2, 5].map(b => [b, `${nbl(b)} ms`])])}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><button type="button" aria-pressed={x.vrai} onClick={() => majX({ vrai: !x.vrai })} style={{ ...styleBouton(x.vrai, '#0369a1'), minHeight: 44 }}>{x.vrai ? 'Cacher les valeurs' : 'Vérifier ma mesure'}</button>{x.vrai && <strong style={{ fontSize: 15, color: KIT.txt }}>T = {nbl(Tx)}{NB}ms et f = {nbl(x.f)}{NB}Hz</strong>}</div>
        <Ecoute sons={ecoute(x.forme, x.f, x.A)}/></>}</div>
      {!estClap && bloc('micro', 'Produire ce son avec une carte Arduino', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>Une carte à <strong>microcontrôleur</strong> peut faire vibrer un petit haut-parleur, le <strong>buzzer</strong>. L’instruction <code>tone</code> choisit la broche, puis la fréquence. Le signal obtenu est carré.<pre style={{ margin: '8px 0', padding: 8, background: '#f1f5f9', borderRadius: 6, fontSize: 12.5, overflowX: 'auto', lineHeight: 1.5 }}>{code}</pre><button type="button" onClick={copier} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="clipboard"/>Copier le programme</button> <span role="status">{copie}</span></div>)}</>],
    guitare: () => [<>
      <SceneGuitare t={t} etroit={etroit} k={x.k} f0={f0} corde={x.corde} base={baseC} on={v => majX({ k: v })} invite={!x.touche}/>
      {phrase('Faites glisser le doigt sur la corde, puis changez de corde.')}</>,
    <div key="g" style={{ ...styleBoite, display: 'grid', gap: 12 }}>
      {select('Corde jouée', x.corde, v => majX({ corde: +v }), M.CORDES.map(([n], i) => [i, `corde de ${n}`]))}
      <Curseur nom="Partie de la corde qui vibre" val={Math.round(100 * x.k)} min={35} max={100} pas={1} set={v => majX({ k: v / 100 })} unite=" %" d={0}/>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, lineHeight: 1.6 }}>f = {nbf(fC, 0)}{NB}Hz et T = {nbl(1000 / fC)}{NB}ms<br/><span style={{ fontWeight: 600 }}>Son {M.compareLa(fC)} du diapason (440{NB}Hz).</span></div>
      <Ecoute sons={ecoute('corde', fC)}/></div>],
    domaines: () => [<><SceneFrequences f={x.fd} on={f => majX({ fd: f })} etroit={etroit} invite={!x.touche}/>{phrase('Déplacez le curseur : jusqu’où entendez-vous ?')}</>,
    <div key="d" style={{ ...styleBoite, display: 'grid', gap: 12, fontSize: 15, color: KIT.txt, lineHeight: 1.6 }}><div>f = <strong>{nbl(x.fd)}{NB}Hz</strong>{x.fd >= 1000 && <> = {nbl(x.fd / 1000)}{NB}kHz</>} : <strong>{M.NOM_DOMAINE[M.domaine(x.fd)]}</strong></div>
      {M.jouable(x.fd) ? <Ecoute sons={ecoute('sinus', x.fd)}/> : <div style={{ fontSize: 14, color: KIT.txt2 }}>{M.domaine(x.fd) === 'audible' ? 'Le haut-parleur d’un téléphone ou d’un ordinateur ne joue pas bien cette fréquence. Essayez entre 100 Hz et 8 kHz.' : 'Rien à écouter : notre oreille n’entend pas ce son.'}</div>}</div>],
  };
  const exploration = () => { const [a, b] = EXP[x.exp](); return <>
    <div style={{ maxWidth: 1100, margin: '0 auto 12px' }}><Seg label="Expérience" valeur={x.exp} onChange={v => setX(o => ({ ...o, exp: v, touche: false }))} options={[['studio', 'le studio'], ['guitare', 'la guitare'], ['domaines', 'l’échelle des fréquences']]}/></div>
    <div className="ss3-ex"><div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{a}</div><div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{b}</div></div></>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(o => { const prec = o && o.type === type ? o.d : null, d = type === 'lire' ? M.tirerDefiLire(prec) : M.tirerDefiRegler(prec); return { type, d, Tc: M.T_DEPART, c1: type === 'lire' ? 3 * d.base : 0, c2: type === 'lire' ? 4.4 * d.base : 0, reps: {}, verifie: false, solution: false }; });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('lire'); };
  const evaluer = dd => { const { type, d, reps, Tc } = dd;
    if (type === 'lire') { const T = lireNombre(reps.T), f = lireNombre(reps.f), okT = Number.isFinite(T) && proche(T, d.T, 0.05), okF = Number.isFinite(f) && proche(f, d.f, 0.05), suit = Number.isFinite(T) && T > 0 && Number.isFinite(f) && proche(f, 1000 / T, 0.05);
      return { ok: okT && okF, lignes: [[okT, okT ? 'Période correcte.' : !Number.isFinite(T) ? 'Entrez la période T, en millisecondes.' : proche(T, d.T / 1000, 0.05) ? 'Cette valeur est en secondes : la période est demandée en ms.' : [2, 3, 4, 5, 6].some(n => proche(T, n * d.T, 0.03)) ? 'Vous avez mesuré plusieurs motifs : divisez par leur nombre.' : `Votre période est trop ${T < d.T ? 'courte' : 'longue'}. Placez les repères sur deux sommets qui se suivent.`],
        [okF, okF ? 'Fréquence correcte.' : !Number.isFinite(f) ? 'Entrez la fréquence f, en hertz.' : suit ? 'Votre calcul de f est juste, mais il part d’une période fausse.' : Number.isFinite(T) && proche(f, 1 / T, 0.05) ? 'La période doit être en secondes dans le calcul de f.' : 'Calculez f = frac(1|T), avec T en secondes.']] }; }
    const f = M.frequenceHz(Tc), e = M.ecartRelatif(f, d.f), ok = Math.abs(e) <= M.toleranceRegler;
    return { ok, lignes: [[ok, ok ? `T = ${nbl(Tc)} ms donne bien f ≈ ${nbl(f)} Hz.` : e > 0 ? 'Ce son est trop aigu : sa fréquence est trop grande. Allongez la période.' : 'Ce son est trop grave : sa fréquence est trop petite. Raccourcissez la période.']] }; };
  const enonce = ({ type, d, Tc }, { champ }) => type === 'lire' ? <>Voici le signal d’un son. Mesurez sa <strong>période T</strong> avec les repères, puis calculez sa <strong>fréquence f</strong>.
    <div style={{ display: 'grid', gap: 8, marginTop: 8 }}><div>Période T. {champ('T', 'ms')}</div><div>Fréquence f. {champ('f', 'Hz')}</div></div></>
    : <>Le haut-parleur doit émettre un son de fréquence <strong>f = {nbl(d.f)}{NB}Hz</strong>. Réglez la <strong>période T</strong> du signal (à 5{NB}% près).<div style={{ marginTop: 8 }}><Curseur nom="Période T" val={Tc} min={M.T_MIN} max={M.T_MAX} pas={M.T_PAS} set={v => setDefi(o => ({ ...o, Tc: Number(v.toFixed(2)), verifie: false }))} unite=" ms" d={2}/></div></>;
  const indiceDefi = ({ type }) => type === 'lire' ? <>Un repère sur un sommet, l’autre sur le sommet suivant : Δt est alors la période. Ensuite, {avecIndices('f = frac(1|T)')} avec T en secondes (1{NB}ms = 0,001{NB}s).</> : <>{avecIndices('T = frac(1|f)')} donne T en secondes. Multipliez par 1{'\u202f'}000 pour l’avoir en ms.</>;
  const solution = ({ type, d }) => type === 'lire' ? <>Un motif occupe {d.k} carreaux de {nbl(d.base)}{NB}ms : <strong>T = {nbl(d.T)}{NB}ms</strong> = {nbl(d.T / 1000)}{NB}s. {avecIndices(`f = frac(1|${nbl(d.T / 1000)})`)} = <strong>{nbl(d.f)}{NB}Hz</strong>.</>
    : <>{avecIndices(`T = frac(1|${nbl(d.f)})`)} = {nbl(d.Tvrai / 1000)}{NB}s = <strong>{nbl(d.Tvrai)}{NB}ms</strong>.</>;
  const sceneDefi = () => { if (!defi) return null; const { type, d } = defi;
    if (type === 'lire') return <SceneStudio t={0.4} etroit={etroit} objet={d.forme === 'sinus' ? 'diapason' : 'hp'} base={d.base} pistes={[{ forme: d.forme, T: d.T, A: d.A, dec: d.dec }]} curs={{ c1: defi.c1, c2: defi.c2, on: (c1, c2) => setDefi(o => ({ ...o, c1, c2 })) }} aria={`Le signal d’un son, ${nbl(d.base)} milliseconde par carreau, avec deux repères de mesure.`}/>;
    return <SceneStudio t={0.4} etroit={etroit} objet="hp" base={M.baseAuto(defi.Tc)} pistes={[{ forme: 'sinus', T: defi.Tc, A: 0.8 }]} aria={`Le signal du haut-parleur, de période ${nbl(defi.Tc)} millisecondes.`}/>; };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Signaux parfaitement périodiques</strong> : un vrai son change un peu d’un motif à l’autre, puis s’éteint.</li>
    <li><strong>Formes des instruments simplifiées</strong> : elles donnent une bonne idée du timbre, sans l’attaque de la note ni le vibrato.</li>
    <li><strong>Diapason à 250{NB}Hz</strong> : valeur choisie pour des calculs simples. Le diapason des musiciens donne le « la » à 440{NB}Hz.</li>
    <li><strong>Amplitude en volts</strong> : valeur choisie pour la simulation. Un vrai micro donne quelques millivolts.</li>
    <li><strong>Vibrations très ralenties</strong> : celles du diapason, de la règle et de la corde seraient trop rapides pour l’œil.</li>
    <li><strong>Corde de guitare</strong> : fréquence inversement proportionnelle à la longueur qui vibre, pour une même corde et une même tension.</li>
    <li><strong>20{NB}Hz et 20{NB}kHz</strong> : valeurs approchées. Elles changent d’une personne à l’autre, et les sons aigus se perdent avec l’âge.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleForces/><StyleSignal/>
      <style>{`
        .ss3-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ss3-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .ss3-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ss3-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .ss3-ex > *, .ss3-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Signal sonore : période, fréquence, hauteur et timbre</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Au studio, on enregistre des sons et on lit leur signal sur un écran.</div>
      {!enExplore && <div className="ss3-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Choisissez une note au hasard, mesurez T sur plusieurs motifs, calculez f, puis vérifiez.</li>
          <li>Gardez la même note et changez d’instrument : qu’est-ce qui change à l’écran ? À l’oreille ?</li>
          <li>Augmentez l’amplitude : la période change-t-elle ? Et la force du son ?</li>
          <li>Sur la guitare, où placer le doigt pour doubler la fréquence d’une corde ?</li>
          <li>Sur quelle corde peut-on jouer le « la » à 440{NB}Hz ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>La période T est la durée d’un motif, en secondes. La fréquence f est le nombre de motifs par seconde, en hertz.</li></ul><FormuleF/><ul style={ULS}><li>Plus la fréquence est grande, plus le son est aigu.</li><li>La forme du motif donne le timbre.</li><li>Sons audibles : de 20{NB}Hz à 20{NB}kHz environ.</li></ul></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
