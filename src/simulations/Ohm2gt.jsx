import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, accepte, diagnostiquer, Formule, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import * as M from "./ohm2gtModele";
import { StyleCircuit, ROUGE, BLEU, VERT, VIOLET } from "./Circuits2gtScenes";
import { SceneBanc, SceneCapteur, GrapheU, StyleOhm, nomDip } from "./Ohm2gtScenes";
import { CarteResistor, CarteCaract, CarteOhm, CarteLampe, CarteFonct, CarteEtalon } from "./Ohm2gtFiches";

// ====================================================
// SIM 69 — « Loi d'Ohm, caractéristique et capteur résistif » (2GT, « Signaux et capteurs »).
//  Capacités : représenter et exploiter la caractéristique d'un dipôle, la modéliser (langage de programmation), utiliser la loi d'Ohm, point de fonctionnement,
//  identifier une proportionnalité, produire et utiliser une courbe d'étalonnage, dispositif avec microcontrôleur et capteur.
//  Notations (ordre d'apparition) : U (V), I (mA), R (Ω), k (pente, Ω), U_G (V), θ (°C). Modèle et hypothèses : ohm2gtModele.js.
// ====================================================
const { NB, nbf } = M;
const reduitMouvement = () => !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SIM = 69, CLE = 'ohm-guide-v2';
declarerDefis(SIM, [['res', 'Calculer une résistance'], ['courant', 'Calculer une intensité'], ['capteur', 'Température avec un capteur'], ['fonct', 'Point de fonctionnement']]);
const TITRES = { res: 'Calculer R', courant: 'Calculer I', capteur: 'Capteur de température', fonct: 'Point de fonctionnement' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const champ = { minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', display: 'block', marginTop: 3 };
const UG = <>U<sub>G</sub></>, ug = <msub><mi>U</mi><mi>G</mi></msub>;
const F_OHM = <Formule><mi>U</mi><mo>=</mo><mi>R</mi><mo>×</mo><mi>I</mi></Formule>;
const F_RESTE = <Formule><mi>U</mi><mo>=</mo>{ug}<mo>−</mo><mi>R</mi><mo>×</mo><mi>I</mi></Formule>;
const COUL = { 47: '#0f766e', 100: BLEU, 150: '#7c2d12', 220: VIOLET, 330: '#be185d', 470: '#4d7c0f', 680: '#334155', 1000: '#a16207', '?': '#6d28d9', lampe: ROUGE };

const AX = { xmax: 120, dx: 20, sx: 10, ymax: 7, dy: 1, sy: 0.5, xlab: 'I (mA)', ylab: 'U (V)' };
const axI = m => ({ ...AX, ...(m <= 10 ? { xmax: 10, dx: 2, sx: 1 } : m <= 30 ? { xmax: 30, dx: 5, sx: 2.5 } : m <= 60 ? { xmax: 70, dx: 10, sx: 5 } : { xmax: 140, dx: 20, sx: 10 }) });
const AX_CTN = { xmax: 80, dx: 10, sx: 5, ymax: 20, dy: 5, sy: 1, xlab: 'température θ (°C)', ylab: 'R (kΩ)' };
const AX_LDR = { xmax: 1000, dx: 200, sx: 100, ymax: 6, dy: 1, sy: 0.5, xlab: 'éclairement (lux)', ylab: 'R (kΩ)' };
const pt = (d, U) => [M.intensite(d, U), U];
const DEF_R = [1, 2, 3, 4, 5].map(u => pt(100, u)), DEF_L = [1, 2, 4, 6].map(u => pt('lampe', u)), DEF_C = [10, 25, 40, 55, 70].map(t => [t, M.rCtn(t)]);
const ajoute = (l, p) => l.some(q => q[0] === p[0] && q[1] === p[1]) ? l : [...l, p].sort((a, b) => a[0] - b[0]);
const droite = (R, xmax) => [[0, 0], [xmax, R * xmax / 1000]];
const FO = { ug: 6, R: 47 }, F0 = M.fonctionnement(FO.ug, FO.R, 'lampe');
const DEPART = { u: null, d: null, k: 260, i: 10, th: null, lec: 10, pose: false };
const Bouton = ({ onClick, children, c = '#16a34a', off }) => <button type="button" onClick={onClick} disabled={off} style={{ ...styleBouton(true, c), minHeight: 44, opacity: off ? 0.5 : 1 }}>{children}</button>;

export function SimulationLoiOhm() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const [ouv, setOuv] = useState({ mesures: false, essayer: false, retenir: false, hypo: false, python: false });
  const [copie, setCopie] = useState('');

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });                      // ce que l'élève a fait à l'étape affichée
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f(base) }; });
  const [notes, setNotes] = useState({ r: [], l: [], c: [] });                // points notés, gardés d'une étape à l'autre
  const noter = (k, p) => setNotes(o => ({ ...o, [k]: ajoute(o[k], p) }));
  const nPos = k => notes[k].filter(p => p[1] > 0).length;
  const suivantU = (k, d) => { const u = [1, 2, 3, 4, 5, 6].find(v => !notes[k].some(p => p[1] === v)) || 6; agir(() => ({ u })); noter(k, pt(d, u)); };
  const suivantT = () => { const t = [10, 25, 40, 55, 70].find(v => !notes.c.some(p => p[0] === v)) || 70; agir(() => ({ th: t })); noter('c', [t, M.rCtn(t)]); };
  const okFonct = Math.abs(g.i - F0.I) <= 1.5;
  const ETAPES = [
    { id: 'bouton', titre: 'Pousser le courant',
      texte: <>Un <strong>générateur réglable</strong> fait passer un courant dans un <strong>résistor</strong>. L’<strong>ampèremètre</strong> (orange) mesure l’intensité <strong>I</strong> du courant ; le <strong>voltmètre</strong> (bleu) mesure la tension <strong>U</strong> aux bornes du résistor.</>,
      tache: { type: 'action', ok: enGuide && g.u === 6, label: '👆 Régler 6 V pour moi', faire: () => agir(() => ({ u: 6 })), consigne: 'Tournez le bouton du générateur jusqu’à 6,0 V, et regardez l’ampèremètre.' } },
    { id: 'changer', titre: 'Changer de résistor',
      texte: <>Plus la tension est grande, plus l’intensité est grande. Un résistor est caractérisé par sa <strong>résistance R</strong>, en <strong>ohms (Ω)</strong>. La réserve contient un résistor de 100{NB}Ω et un autre de 220{NB}Ω : touchez-les pour les échanger, sans changer la tension.</>,
      tache: { type: 'qcm', q: 'Que fait l’intensité quand on remplace 100 Ω par 220 Ω ?', ordreFixe: true, bonne: 1,
        options: ['Elle augmente, car la résistance est plus grande', 'Elle diminue, car le courant passe moins bien', 'Elle ne change pas'],
        expl: 'À 6 V, l’intensité passe de 60 mA à 27 mA : une grande résistance limite davantage le courant.', indice: 'Touchez le résistor de 220 Ω dans la réserve et lisez l’ampèremètre orange.' } },
    { id: 'mesures', titre: 'Noter une série de mesures',
      retenirTitre: 'Le résistor', retenir: <CarteResistor/>,
      texte: <>On garde le résistor de 100{NB}Ω. Réglez une tension, puis touchez « Noter » : un point se place sur le graphique, avec I à l’horizontale et U à la verticale.</>,
      tache: { type: 'action', ok: enGuide && nPos('r') >= 5, label: '👆 Noter une mesure pour moi', faire: () => suivantU('r', 100), consigne: `Notez 5 mesures à des tensions différentes. Mesures notées : ${Math.min(5, nPos('r'))} sur 5.` } },
    { id: 'droite', titre: 'Trouver un modèle',
      texte: <>Les points sont alignés avec l’origine du graphique. On cherche donc une droite d’équation <strong>U = k × I</strong>, où <strong>k</strong> est sa pente. La courbe de U en fonction de I s’appelle la <strong>caractéristique</strong> du résistor.</>,
      tache: { type: 'action', ok: enGuide && Math.abs(g.k - 100) <= 5, label: '👆 Placer la droite pour moi', faire: () => agir(() => ({ k: 100 })), consigne: 'Faites glisser la poignée verte pour que la droite passe par tous les points.' } },
    { id: 'propor', titre: 'Ce que dit la droite',
      texte: <>La bonne droite a pour pente k = 100{NB}Ω : c’est la <strong>résistance R</strong> du résistor ! La relation U = R × I s’appelle la <strong>loi d’Ohm</strong>.</>,
      tache: { type: 'qcm', q: 'Pour ce résistor, on passe de U = 2 V à U = 4 V. Que fait l’intensité ?', ordreFixe: true, bonne: 0,
        options: ['Elle est multipliée par 2', 'Elle augmente aussi de 2, donc de 2 mA', 'Elle ne change pas'],
        expl: 'U et I sont proportionnelles : si l’une double, l’autre double. Ici, I passe de 20 mA à 40 mA.', indice: 'Lisez I sur le graphique pour U = 2 V, puis pour U = 4 V, et comparez.' } },
    { id: 'loi', titre: 'Mesurer une résistance inconnue',
      retenirTitre: 'La caractéristique d’un résistor', retenir: <CarteCaract/>,
      texte: <>On a effacé les anneaux de couleur de ce résistor. La loi d’Ohm permet de retrouver sa résistance :{F_OHM}avec U en volts, R en ohms et I en <strong>ampères</strong>. On lit U = 6,00{NB}V et I = 40,0{NB}mA, soit 0,0400{NB}A.</>,
      tache: { type: 'num', carnet: false, q: 'Résistance R', unite: 'Ω', vrai: 150, tol: 0.02, affiche: v => nbf(v, 0),
        pieges: [[0.15, 'L’intensité est restée en mA : la loi d’Ohm demande des ampères (0,0400 A).'], [240, 'Tu as multiplié U et I. Il faut isoler R : R = frac(U|I).'], [0.24, 'Tu as multiplié U et I. Il faut isoler R : R = frac(U|I).'], [0.00667, 'Le quotient est à l’envers : R = frac(U|I).']],
        calcul: () => ['Loi d’Ohm : U = R × I.', 'On isole R : R = frac(U|I).', 'R = frac(6,00|0,0400) = 150 Ω.'],
        expl: 'R = frac(6,00|0,0400) = 150 Ω.', indice: 'Isolez R dans U = R × I, puis utilisez I en ampères (0,0400 A).' } },
    { id: 'calcul', titre: 'Prévoir une intensité',
      retenirTitre: 'La loi d’Ohm', retenir: <CarteOhm/>,
      texte: <>La loi d’Ohm sert aussi à prévoir. On va brancher un résistor de <strong>330{NB}Ω</strong> sous une tension de <strong>6,00{NB}V</strong>. Avant de mesurer, calculez l’intensité.</>,
      tache: { type: 'num', carnet: false, q: 'Intensité I', unite: 'mA', vrai: 18.2, tol: 0.03, affiche: v => nbf(v, 1),
        pieges: [[0.0182, 'C’est la valeur en ampères : multiplie par 1 000 pour l’avoir en mA.'], [1980, 'Tu as multiplié U et R. Il faut isoler I : I = frac(U|R).'], [55, 'Le quotient est à l’envers : I = frac(U|R).']],
        calcul: () => ['Loi d’Ohm : U = R × I.', 'On isole I : I = frac(U|R).', 'I = frac(6,00|330) = 0,0182 A.', '1 A = 1 000 mA, donc I = 18,2 mA.'],
        expl: 'I = frac(6,00|330) = 0,0182 A = 18,2 mA. L’ampèremètre le confirme.', indice: 'Isolez I dans U = R × I. Le résultat est en ampères : il reste à le convertir en mA.' } },
    { id: 'lampe', titre: 'Et avec une lampe ?',
      texte: <>On remplace le résistor par une <strong>lampe</strong> et on recommence les mesures. La droite bleue rappelle la caractéristique du résistor de 100{NB}Ω.</>,
      tache: { type: 'action', ok: enGuide && nPos('l') >= 4, label: '👆 Noter une mesure pour moi', faire: () => suivantU('l', 'lampe'), consigne: `Notez 4 mesures, de la plus petite tension à la plus grande. Mesures notées : ${Math.min(4, nPos('l'))} sur 4.` } },
    { id: 'courbe', titre: 'Tous les dipôles ne se ressemblent pas',
      texte: <>Voici la caractéristique complète de la lampe. À 1{NB}V, l’intensité est de 35{NB}mA. À 6{NB}V, elle est de 100{NB}mA.</>,
      tache: { type: 'qcm', q: 'La loi d’Ohm est-elle valable pour cette lampe ?', ordreFixe: true, bonne: 2,
        options: ['Oui, car l’intensité augmente quand la tension augmente', 'Oui, mais seulement si on convertit I en ampères', 'Non, car la courbe n’est pas une droite'],
        expl: 'La tension est multipliée par 6, l’intensité par moins de 3 : U et I ne sont pas proportionnelles. Le filament chauffe et sa résistance augmente.', indice: 'La loi d’Ohm traduit une proportionnalité. Quelle forme aurait alors la caractéristique ?' } },
    { id: 'fonct', titre: 'Le point de fonctionnement',
      retenirTitre: 'La lampe n’est pas un résistor', retenir: <CarteLampe/>,
      texte: <>La lampe est maintenant en série avec un résistor de 47{NB}Ω, et le générateur impose {UG} = 6{NB}V. Quelle intensité s’établit ? La loi des mailles donne la tension qui <strong>reste</strong> pour la lampe (droite bleue) :{F_RESTE}La courbe orange donne la tension que la lampe <strong>demande</strong>. Les deux doivent être égales.</>,
      tache: { type: 'action', ok: enGuide && okFonct, label: '👆 Trouver le point pour moi', faire: () => agir(() => ({ i: Math.round(F0.I) })), consigne: 'Faites glisser la barre verticale jusqu’à l’intensité où les deux courbes se croisent.' } },
    { id: 'capteur', titre: 'Un résistor qui sent la température',
      retenirTitre: 'Le point de fonctionnement', retenir: <CarteFonct/>,
      texte: <>Ce <strong>capteur</strong> est un résistor particulier, une <strong>thermistance</strong> : sa résistance dépend de la température <strong>θ</strong>. Un <strong>ohmmètre</strong> affiche directement R, en kilo-ohms (1{NB}kΩ = 1{'\u202f'}000{NB}Ω). On fait son <strong>étalonnage</strong> : on mesure R à plusieurs températures connues.</>,
      tache: { type: 'action', ok: enGuide && notes.c.length >= 5, label: '👆 Noter une mesure pour moi', faire: suivantT, consigne: `Changez la température avec la poignée du thermomètre, puis touchez « Noter ». Mesures notées : ${Math.min(5, notes.c.length)} sur 5.` } },
    { id: 'etalon', titre: 'Se servir du capteur',
      texte: <>La courbe d’étalonnage est tracée. On plonge maintenant le capteur dans une eau dont on ignore la température : l’ohmmètre indique <strong>3,6{NB}kΩ</strong>. La poignée orange aide à lire le graphique.</>,
      tache: { type: 'num', carnet: false, q: 'Température θ de l’eau', unite: '°C', vrai: 50, tol: 0.07, affiche: v => nbf(v, 0),
        pieges: [[3.6, 'C’est la résistance, en kΩ. La température se lit sur l’axe horizontal.']],
        calcul: () => ['On repère R = 3,6 kΩ sur l’axe vertical.', 'On suit l’horizontale jusqu’à la courbe.', 'On descend jusqu’à l’axe horizontal : θ ≈ 50 °C.'],
        expl: 'Pour R = 3,6 kΩ, on lit θ ≈ 50 °C.', indice: 'Faites glisser la poignée jusqu’à 3,6 kΩ, puis suivez les pointillés. Une petite graduation horizontale vaut 5 °C ; une lecture à 3 °C près suffit.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Étalonner un capteur', retenir: <CarteEtalon/>,
      texte: <>Un <strong>résistor</strong> suit la loi d’Ohm : sa caractéristique est une droite qui passe par l’origine.{F_OHM}Une <strong>lampe</strong> ne la suit pas. Un <strong>capteur résistif</strong> transforme une température ou une lumière en une résistance facile à mesurer. À vous d’explorer !</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const G = p => <GrapheU etroit={etroit} {...p}/>;
  const pile = (...l) => <div style={{ display: 'grid', gap: 10 }}>{l.map((x, k) => <div key={k}>{x}</div>)}</div>;
  const ptsR = nPos('r') >= 5 ? notes.r : DEF_R, ptsL = nPos('l') >= 4 ? notes.l : DEF_L, ptsC = notes.c.length >= 5 ? notes.c : DEF_C;
  const scenes = () => {
    const banc = p => { const d = p.dip ?? 100, u = p.u; return <SceneBanc key="b" etroit={etroit} {...p} dip={p.cache ? '?' : d} i={p.i ?? M.intensite(d, u)}/>; };
    const tourne = { ug: v => agir(() => ({ u: v })) };
    if (idE === 'bouton') return banc({ u: g.u ?? (reussie ? 6 : 1), on: tourne, invite: g.u === null && !reussie ? 'ug' : null });
    if (idE === 'changer') return banc({ u: 6, dip: g.d ?? 100, bac: [100, 220], on: { dip: d => agir(() => ({ d })) }, invite: g.d ? null : 'dip' });
    if (idE === 'mesures') { const u = g.u ?? 0; return pile(banc({ u, on: { ...tourne, noter: () => noter('r', pt(100, u)) }, invite: g.u === null && !reussie ? 'ug' : null }), G({ ax: axI(60), nuages: [{ pts: notes.r, c: BLEU }], courant: pt(100, u), label: 'Mesures de U en fonction de I pour le résistor de 100 ohms' })); }
    if (idE === 'droite' || idE === 'propor') { const k = idE === 'propor' ? 100 : g.k === 260 && reussie ? 100 : g.k;
      return G({ ax: axI(60), nuages: [{ pts: ptsR, c: BLEU }], ...(idE === 'propor' ? { courbes: [{ pts: droite(100, 70), c: VERT }] } : { pivot: { k, on: v => agir(() => ({ k: v })) }, invite: g.k === 260 && !reussie ? 'pivot' : null }), textes: [{ x: 68, y: 0.5, a: 'end', t: `k = ${k}${NB}Ω`, c: VERT }], label: 'Caractéristique du résistor : les points mesurés et une droite passant par l’origine' }); }
    if (idE === 'loi') return pile(banc({ u: 6, dip: 150, cache: !reussie }), banc({ u: 6, dip: 150, cache: !reussie, vue: 'schema', fleche: true }));
    if (idE === 'calcul') return pile(banc({ u: 6, dip: 330, ...(reussie ? {} : { texteA: `?${NB}mA` }) }));
    if (idE === 'lampe') { const u = g.u ?? 0; return pile(banc({ u, dip: 'lampe', on: { ...tourne, noter: () => noter('l', pt('lampe', u)) }, invite: g.u === null && !reussie ? 'ug' : null }), G({ ax: AX, courbes: [{ pts: droite(100, 70), c: BLEU, e: 2.6 }], nuages: [{ pts: notes.l, c: ROUGE }], courant: pt('lampe', u), textes: [{ x: 58, y: 6.2, a: 'end', t: 'résistor', c: BLEU }], label: 'Mesures pour la lampe, comparées à la droite du résistor' })); }
    if (idE === 'courbe') return G({ ax: AX, courbes: [{ pts: droite(100, 70), c: BLEU }, { pts: M.courbeLampe, c: ROUGE }], nuages: [{ pts: ptsL, c: ROUGE }], textes: [{ x: 58, y: 6.2, a: 'end', t: 'résistor', c: BLEU }, { x: 84, y: 3.6, t: 'lampe', c: ROUGE }], label: 'Caractéristiques du résistor (droite) et de la lampe (courbe)' });
    if (idE === 'fonct') { const i = g.i === 10 && reussie ? Math.round(F0.I) : g.i, ok = Math.abs(i - F0.I) <= 1.5, demande = M.uDip('lampe', i), reste = M.uDispo(6, 47, i);
      const l = [<SceneBanc key="f" etroit={etroit} vue="schema" fleche dip="lampe" rp={47} ug={6} u={F0.U} i={ok ? F0.I : 0} {...(ok ? {} : { texteA: '?', texteV: '?' })}/>,
        <div key="g">{graphFonct({ ug: 6, R: 47, dip: 'lampe', i, on: v => agir(() => ({ i: v })), invite: g.i === 10 && !reussie, ok })}
          <div role="status" style={{ textAlign: 'center', fontSize: 14.5, fontWeight: 700, marginTop: 6, lineHeight: 1.5 }}><span style={{ color: '#0f172a' }}>Pour I = {i}{NB}mA : </span><span style={{ color: ROUGE }}>la lampe demande {nbf(demande, 1)}{NB}V</span>, <span style={{ color: BLEU }}>il reste {nbf(reste, 1)}{NB}V</span>{ok && <span style={{ color: VERT }}><br/>Point de fonctionnement : I ≈ {nbf(F0.I, 0)}{NB}mA et U ≈ {nbf(F0.U, 1)}{NB}V</span>}</div></div>]; return pile(...(etroit ? l.reverse() : l)); }
    if (idE === 'capteur') { const th = g.th ?? 25; return pile(<SceneCapteur cap="ctn" th={th} h={20} etroit={etroit} on={v => agir(() => ({ th: v }))} noter={() => noter('c', [th, M.rCtn(th)])} invite={g.th === null && !reussie}/>, G({ ax: AX_CTN, courbes: reussie || notes.c.length >= 5 ? [{ pts: M.COURBE_CTN, c: BLEU }] : [], nuages: [{ pts: notes.c, c: BLEU }], courant: [th, M.rCtn(th)], label: 'Étalonnage : résistance du capteur en fonction de la température' })); }
    if (idE === 'etalon') return G({ ax: AX_CTN, courbes: [{ pts: M.COURBE_CTN, c: BLEU }], nuages: [{ pts: ptsC, c: BLEU, r: 5 }], lecture: { y: g.lec, x: M.thDe(g.lec), min: 1.7, max: 19, on: v => agir(() => ({ lec: v, pose: true })) }, invite: g.pose || reussie ? null : 'lecture', label: 'Courbe d’étalonnage du capteur, avec une ligne de lecture à déplacer' });
    return pile(banc({ u: 6, vue: 'schema', fleche: true }), G({ ax: AX, courbes: [{ pts: droite(100, 70), c: BLEU }, { pts: M.courbeLampe, c: ROUGE }], textes: [{ x: 58, y: 6.2, a: 'end', t: 'résistor', c: BLEU }, { x: 84, y: 3.6, t: 'lampe', c: ROUGE }], label: 'Caractéristiques du résistor et de la lampe' }));
  };
  function graphFonct({ ug: u0, R, dip, i, on, invite, ok, muet }) {
    const imax = 1000 * u0 / R, ax = axI(imax > 60 ? 140 : 60);
    return G({ ax, courbes: [{ pts: [[0, u0], [imax, 0]], c: BLEU }, { pts: dip === 'lampe' ? M.courbeLampe : droite(dip, ax.xmax), c: ROUGE }], barre: { i, max: Math.min(ax.xmax, Math.floor(imax)), on, ok, ys: [[M.uDip(dip, i), ROUGE], [M.uDispo(u0, R, i), BLEU]] }, invite: invite ? 'barre' : null,
      textes: [{ x: ax.xmax * 0.03, y: u0 + 0.35, t: 'générateur et résistor', c: BLEU }, dip === 'lampe' ? { x: ax.xmax > 100 ? 96 : 66, y: ax.xmax > 100 ? 4.4 : 3.9, a: ax.xmax > 100 ? 'start' : 'end', t: 'lampe', c: ROUGE } : { x: ax.xmax * 0.97, y: Math.min(6.3, dip * ax.xmax / 1000 - 0.9), a: 'end', t: nomDip(dip), c: ROUGE }], label: muet ? 'Deux courbes : celle de la lampe et la droite du reste du circuit' : 'Recherche du point de fonctionnement : deux courbes et une barre verticale à déplacer' });
  }

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'caract', dip: 100, ug: 2, vue: 'montage', pts: [], modele: 'non', inc: 270, revele: false, cap: 'ctn', th: 25, h: 24, ptsK: [], courbeK: false, micro: false, seuil: 50, fu: 6, fr: 47, fd: 'lampe', fi: 10, touche: false, balaye: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...f }));
  const dipX = x.dip === '?' ? x.inc : x.dip, iX = M.intensite(dipX, x.ug);
  const noteX = (o, u) => { const d = o.dip === '?' ? o.inc : o.dip, p = { d: o.dip, i: M.intensite(d, u), u }; return o.pts.some(q => q.d === p.d && q.u === u) ? o.pts : [...o.pts, p].slice(-60); };
  // Balayage : le bouton du générateur tourne tout seul et chaque point se pose
  useEffect(() => {
    if (!x.balaye) return undefined;
    const id = setTimeout(() => setX(o => { const u = M.borneU(o.ug + M.U_PAS); return { ...o, ug: u, pts: noteX(o, u), balaye: u < M.U_MAX }; }), reduitMouvement() ? 0 : 260);
    return () => clearTimeout(id);
  }, [x.balaye, x.ug]);
  const seriesX = [...new Set(x.pts.map(p => p.d))].map(d => ({ d, pts: x.pts.filter(p => p.d === d).map(p => [p.i, p.u]) }));
  const mienne = (seriesX.find(s => s.d === x.dip) || { pts: [] }).pts, modele = x.modele !== 'non' && mienne.length > 1 ? M.modeliser(mienne, x.modele) : null;
  const axX = axI(Math.max(iX, ...x.pts.map(p => p.i), 5));
  const ctn = x.cap === 'ctn', eK = M.lux(x.h), xK = ctn ? x.th : eK, rK = ctn ? M.rCtn(x.th) : M.rLdr(eK);
  const fX = M.fonctionnement(x.fu, x.fr, x.fd), okX = Math.abs(x.fi - fX.I) <= 1.5;
  const select = (label, val, f, options) => <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{label}<select value={val} onChange={ev => f(ev.target.value)} style={champ}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const lireDip = v => v === 'lampe' || v === '?' ? v : +v;
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const tableau = (tetes, lignes) => lignes.length ? <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}><thead><tr>{tetes.map(t => <th key={t} style={{ textAlign: 'right', padding: '3px 6px', borderBottom: `1.5px solid ${KIT.bord}`, color: KIT.txt2 }}>{avecIndices(t)}</th>)}</tr></thead><tbody>{lignes.map((l, k) => <tr key={k}>{l.map((c, j) => <td key={j} style={{ textAlign: 'right', padding: '3px 6px' }}>{c}</td>)}</tr>)}</tbody></table> : <div style={{ fontSize: 14, color: KIT.txt2 }}>Aucune mesure notée pour l’instant.</div>;
  const copier = async t => { try { await navigator.clipboard.writeText(t); setCopie('Copié.'); } catch { setCopie('Copie impossible ici : sélectionnez le texte à la main.'); } };
  const py = M.codePython(mienne, x.modele === 'aff' ? 'aff' : 'lin');
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: ROUGE, textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const vueX = <Seg label="Voir" valeur={x.vue} onChange={v => majX({ vue: v })} options={[['montage', 'le montage'], ['schema', 'le schéma']]}/>;
  const EXP = {
    caract: () => ({
      gauche: <><SceneBanc dip={x.dip === '?' && x.revele ? x.inc : x.dip} u={x.ug} i={iX} vue={x.vue} fleche={x.vue === 'schema'} bac={x.vue === 'montage' && !etroit ? [100, 220, 470, 'lampe'] : null} on={{ ug: v => majX({ ug: v, balaye: false }), dip: d => majX({ dip: d, balaye: false }) }} invite={x.touche ? null : 'ug'}/>
        {phrase('Tournez le bouton du générateur, changez de dipôle, et notez les mesures.')}
        <GrapheU ax={axX} nuages={seriesX.map(s => ({ pts: s.pts, c: COUL[s.d], r: 5.5 }))} courbes={modele ? [{ pts: [[0, modele.b], [axX.xmax, modele.b + modele.a * axX.xmax / 1000]], c: COUL[x.dip], tirets: true, e: 2.6 }] : []} courant={[iX, x.ug]} label="Caractéristiques mesurées : U en fonction de I"/>
        {seriesX.length > 0 && <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', fontSize: 14, fontWeight: 700 }}>{seriesX.map(s => <span key={s.d} style={{ color: COUL[s.d] }}>● {s.d === '?' ? 'inconnu' : nomDip(s.d)}</span>)}</div>}</>,
      droite: <><div style={{ ...styleBoite, display: 'grid', gap: 12 }}>
        {vueX}
        {select('Dipôle étudié', x.dip, v => majX({ dip: lireDip(v), balaye: false }), [...M.VALEURS.map(v => [v, `résistor de ${v} Ω`]), ['lampe', 'lampe (6 V ; 100 mA)'], ['?', 'résistor inconnu']])}
        <Curseur nom="Tension du générateur" val={x.ug} min={0} max={M.U_MAX} pas={M.U_PAS} set={v => majX({ ug: v, balaye: false })} unite=" V" d={1}/>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Bouton onClick={() => majX({ pts: noteX(x, x.ug) })}><Pic n="plus"/>Noter</Bouton><Bouton c="#4338ca" onClick={() => majX({ ug: 0, pts: noteX(x, 0), balaye: true })}><Pic n="play"/>Balayer de 0 à 6{NB}V</Bouton>{x.pts.length > 0 && <button type="button" onClick={() => majX({ pts: [], modele: 'non', balaye: false })} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="trash"/>Effacer</button>}</div>
        {x.dip === '?' && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 14, color: KIT.txt }}>{x.revele ? <strong style={{ color: VIOLET }}>R = {x.inc}{NB}Ω</strong> : <button type="button" onClick={() => majX({ revele: true })} style={{ ...styleBouton(false), minHeight: 44 }}>Vérifier ma valeur de R</button>}<button type="button" onClick={() => majX({ inc: M.INCONNUS[(M.INCONNUS.indexOf(x.inc) + 1) % M.INCONNUS.length], revele: false, pts: x.pts.filter(p => p.d !== '?') })} style={{ ...styleBouton(false), minHeight: 44 }}>Un autre</button></div>}
        {select('Modèle pour les points du dipôle', x.modele, v => majX({ modele: v }), [['non', 'aucun'], ['lin', 'proportionnel : U = k × I'], ['aff', 'affine : U = a × I + b']])}
        {x.modele !== 'non' && <div style={{ fontSize: 14.5, fontWeight: 700, color: COUL[x.dip], lineHeight: 1.5 }}>{!modele ? 'Notez au moins deux mesures avec ce dipôle.' : x.modele === 'lin' ? <>U = k × I avec k = {nbf(modele.a, 0)}{NB}Ω</> : <>U = a × I + b avec a = {nbf(modele.a, 0)}{NB}Ω et b = {nbf(Math.abs(modele.b) < 0.005 ? 0 : modele.b, 2)}{NB}V</>}</div>}</div>
        {bloc('mesures', `Tableau de mesures (${mienne.length})`, <>{tableau(['U (V)', 'I (mA)', 'frac(U|I) (Ω)'], mienne.map(p => [nbf(p[1], 1), nbf(p[0], 1), p[0] > 0 ? nbf(1000 * p[1] / p[0], 0) : '—']))}</>)}
        {bloc('python', 'Le même travail en Python', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>Vos mesures sont déjà dans le programme. Copiez-le dans un éditeur Python : il place les points et calcule la pente.<pre style={{ margin: '8px 0', padding: 8, background: '#f1f5f9', borderRadius: 6, fontSize: 12.5, overflowX: 'auto', lineHeight: 1.5 }}>{py}</pre><button type="button" onClick={() => copier(py)} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="clipboard"/>Copier le programme</button> <span role="status">{copie}</span></div>)}</>,
    }),
    capteur: () => ({
      gauche: <><SceneCapteur key={x.cap} cap={x.cap} th={x.th} h={x.h} micro={ctn && x.micro ? { seuil: x.seuil } : null} on={v => majX(ctn ? { th: v } : { h: v })} invite={!x.touche}/>
        {phrase(ctn ? 'Faites glisser la poignée du thermomètre : que fait la résistance ?' : 'Montez et descendez la lampe : que fait la résistance ?')}
        <GrapheU ax={ctn ? AX_CTN : AX_LDR} courbes={x.courbeK ? [{ pts: ctn ? M.COURBE_CTN : M.COURBE_LDR, c: BLEU }] : []} nuages={[{ pts: x.ptsK.filter(p => p.c === x.cap).map(p => p.p), c: BLEU }]} courant={[xK, rK]} label={ctn ? 'Résistance de la thermistance en fonction de la température' : 'Résistance de la photorésistance en fonction de l’éclairement'}/></>,
      droite: <><div style={{ ...styleBoite, display: 'grid', gap: 12 }}>
        <Seg label="Capteur" valeur={x.cap} onChange={v => majX({ cap: v })} options={[['ctn', 'de température'], ['ldr', 'de lumière']]}/>
        {ctn ? <Curseur nom="Température de l’eau" val={x.th} min={M.TH_MIN} max={M.TH_MAX} pas={5} set={v => majX({ th: v })} unite=" °C" d={0}/> : <Curseur nom="Hauteur de la lampe" val={x.h} min={M.H_MIN} max={M.H_MAX} pas={2} set={v => majX({ h: v })} unite=" cm" d={0}/>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Bouton onClick={() => majX({ ptsK: x.ptsK.some(p => p.c === x.cap && p.p[0] === xK) ? x.ptsK : [...x.ptsK, { c: x.cap, p: [xK, rK] }] })}><Pic n="plus"/>Noter</Bouton><button type="button" onClick={() => majX({ courbeK: !x.courbeK })} style={{ ...styleBouton(false), minHeight: 44 }}>{x.courbeK ? 'Cacher' : 'Tracer'} la courbe</button>{x.ptsK.length > 0 && <button type="button" onClick={() => majX({ ptsK: [] })} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="trash"/>Effacer</button>}</div>
        {ctn && <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 14.5, fontWeight: 700, color: KIT.txt }}><input type="checkbox" checked={x.micro} onChange={ev => majX({ micro: ev.target.checked })} style={{ width: 22, height: 22 }}/>Brancher un microcontrôleur</label>}
        {ctn && x.micro && <><Curseur nom="Seuil de l’alarme" val={x.seuil} min={20} max={70} pas={5} set={v => majX({ seuil: v })} unite=" °C" d={0}/><div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>La carte mesure la résistance, utilise la courbe d’étalonnage enregistrée dans son programme, affiche la température et allume l’alarme à partir du seuil.</div></>}</div>
        {bloc('mesures', 'Tableau de mesures', tableau([ctn ? 'θ (°C)' : 'éclairement (lux)', 'R (kΩ)'], x.ptsK.filter(p => p.c === x.cap).sort((a, b) => a.p[0] - b.p[0]).map(p => [p.p[0], nbf(p.p[1], 2)])))}</>,
    }),
    fonct: () => ({
      gauche: <><SceneBanc dip={x.fd} rp={x.fr} ug={x.fu} u={fX.U} i={fX.I} vue={x.vue} fleche={x.vue === 'schema'} on={{ ug: v => majX({ fu: Math.max(1, v) }) }} {...(okX ? {} : { texteA: '?', texteV: '?' })}/>
        {phrase(okX ? <span style={{ color: VERT }}>Point de fonctionnement : I ≈ {nbf(fX.I, 0)}{NB}mA et U ≈ {nbf(fX.U, 1)}{NB}V. Les appareils le confirment.</span> : 'Faites glisser la barre verticale jusqu’au croisement : les appareils s’allumeront.')}
        {graphFonct({ ug: x.fu, R: x.fr, dip: x.fd, i: Math.min(x.fi, Math.floor(1000 * x.fu / x.fr)), on: v => majX({ fi: v }), invite: !x.touche, ok: okX })}</>,
      droite: <div style={{ ...styleBoite, display: 'grid', gap: 12 }}>{vueX}
        <Curseur nom="Tension du générateur" val={x.fu} min={1} max={M.U_MAX} pas={M.U_PAS} set={v => majX({ fu: v })} unite=" V" d={1}/>
        {select('Résistor en série', x.fr, v => majX({ fr: +v }), [47, 68, 100, 150].map(v => [v, `${v} Ω`]))}
        {select('Dipôle étudié', x.fd, v => majX({ fd: lireDip(v) }), [['lampe', 'lampe (6 V ; 100 mA)'], [47, 'résistor de 47 Ω'], [100, 'résistor de 100 Ω'], [220, 'résistor de 220 Ω']])}
        <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Droite bleue, d’après la loi des mailles :{F_RESTE}</div></div>,
    }),
  };
  const exploration = () => { const e = EXP[x.exp](); return <div className="oh2-ex">
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, alignContent: 'start' }}>{e.gauche}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, alignContent: 'start' }}>
      <div style={styleBoite}>{select('Expérience', x.exp, v => setX(o => ({ ...o, exp: v, balaye: false, touche: false })), [['caract', 'Tracer la caractéristique d’un dipôle'], ['capteur', 'Étalonner et utiliser un capteur'], ['fonct', 'Chercher un point de fonctionnement']])}</div>{e.droite}</div></div>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi({ type, d: M.tirageDefi(type), reps: {}, verifie: false, solution: false, i: 10, lec: 10 });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('res'); };
  const evaluer = ({ type, d, reps }) => {
    const v = lireNombre(reps.v);
    if (type === 'capteur') { const ok = Number.isFinite(v) && Math.abs(v - d.vrai) <= d.tolAbs; return { ok, lignes: [[ok, ok ? 'Température correcte.' : !Number.isFinite(v) ? 'Entrez un nombre : la température en °C.' : Math.abs(v - d.r) < 0.3 ? 'C’est la résistance en kΩ. Il reste à lire la température sur la courbe.' : `Vérifiez d’abord R = frac(U|I) (vous devez trouver environ ${nbf(d.r, 1)} kΩ), puis relisez la courbe avec la poignée.`]] }; }
    const ok = accepte(v, reps.v, d.vrai, d.tol);
    const pieges = type === 'res' ? [[d.vrai / 1000, 'L’intensité est restée en mA : convertissez-la en ampères.'], [d.U * d.I, 'Vous avez multiplié U et I : il faut R = frac(U|I).'], [d.U * d.I / 1000, 'Vous avez multiplié U et I : il faut R = frac(U|I).'], [d.I / d.U, 'Le quotient est à l’envers : R = frac(U|I).']]
      : type === 'courant' ? [[d.vrai / 1000, 'C’est la valeur en ampères : la réponse est demandée en mA.'], [d.R * d.U, 'Vous avez multiplié U et R : il faut I = frac(U|R).'], [d.R / d.U, 'Le quotient est à l’envers : I = frac(U|R).']]
        : [[1000 * d.ug / d.R, 'C’est l’intensité si la lampe était remplacée par un fil. Cherchez le croisement des deux courbes.'], [d.U, 'C’est la tension de la lampe, en volts. L’intensité se lit sur l’axe horizontal.']];
    return { ok, lignes: [[ok, ok ? { res: 'Résistance correcte.', courant: 'Intensité correcte.', fonct: 'Point de fonctionnement correct.' }[type] : type === 'fonct' && Number.isFinite(v) && Math.abs(v - d.U) > 0.2 && v < 120 ? `Votre valeur est trop ${v < d.vrai ? 'petite' : 'grande'}. Placez la barre exactement au croisement des deux courbes, puis lisez l’axe horizontal.` : diagnostiquer(reps.v || '', d.vrai, { pieges, tol: d.tol })]] };
  };
  const enonce = ({ type, d }, { champ: ch }) => <>{type === 'res' ? <>Le voltmètre indique <strong>U = {nbf(d.U, 2)}{NB}V</strong> et l’ampèremètre <strong>I = {nbf(d.I, 1)}{NB}mA</strong>. Quelle est la résistance R de ce résistor ?</>
    : type === 'courant' ? <>On applique une tension <strong>U = {nbf(d.U, 2)}{NB}V</strong> à un résistor de <strong>R = {d.R}{NB}Ω</strong>. Quelle intensité I l’ampèremètre va-t-il afficher ?</>
      : type === 'fonct' ? <>La lampe est en série avec un résistor de <strong>{d.R}{NB}Ω</strong>, et le générateur est réglé sur <strong>{UG} = {nbf(d.ug, 1)}{NB}V</strong>. Quelle est l’intensité I dans le circuit ? Aidez-vous de la barre verticale.</>
        : <>La thermistance est branchée sous une tension <strong>U = 5,00{NB}V</strong>. L’ampèremètre indique <strong>I = {nbf(d.I, 2)}{NB}mA</strong>. Quelle est la température θ ?</>}<div style={{ marginTop: 8 }}>{ch('v', { res: 'Ω', courant: 'mA', fonct: 'mA', capteur: '°C' }[type])}</div></>;
  const indiceDefi = ({ type }) => ({ res: <>Loi d’Ohm : U = R × I, donc R = {avecIndices('frac(U|I)')}, avec I en ampères (1{NB}mA = 0,001{NB}A).</>, courant: <>Loi d’Ohm : U = R × I, donc I = {avecIndices('frac(U|R)')}. Le résultat est en ampères : convertissez-le en mA.</>,
    fonct: <>Placez la barre là où les deux courbes se croisent, puis lisez l’axe horizontal. Une petite graduation vaut {defi && 1000 * defi.d.ug / defi.d.R > 60 ? 10 : 5}{NB}mA.</>, capteur: <>Deux temps : R = {avecIndices('frac(U|I)')} avec I en ampères, à convertir en kΩ ; puis lecture sur la courbe d’étalonnage.</> })[type];
  const solution = ({ type, d }) => type === 'res' ? <>I = {nbf(d.I, 1)}{NB}mA = {nbf(d.I / 1000, 4)}{NB}A. R = {avecIndices(`frac(${nbf(d.U, 2)}|${nbf(d.I / 1000, 4)})`)} ≈ <strong>{nbf(d.R, 0)}{NB}Ω</strong>.</>
    : type === 'courant' ? <>I = {avecIndices(`frac(${nbf(d.U, 2)}|${d.R})`)} = {nbf(d.I / 1000, 4)}{NB}A = <strong>{nbf(d.I, 1)}{NB}mA</strong>.</>
      : type === 'fonct' ? <>Les courbes se croisent pour I ≈ <strong>{nbf(d.I, 0)}{NB}mA</strong> et U ≈ {nbf(d.U, 1)}{NB}V.</>
        : <>I = {nbf(d.I / 1000, 5)}{NB}A. R = {avecIndices(`frac(5,00|${nbf(d.I / 1000, 5)})`)} ≈ {nbf(d.r * 1000, 0)}{NB}Ω, soit {nbf(d.r, 1)}{NB}kΩ. Sur la courbe : θ ≈ <strong>{nbf(d.vrai, 0)}{NB}°C</strong>.</>;
  const sceneDefi = () => {
    if (!defi) return null; const { type, d } = defi, vu = (defi.verifie && evaluer(defi).ok) || defi.solution, maj = f => setDefi(o => ({ ...o, ...f }));
    if (type === 'res') return <SceneBanc dip={vu ? d.R : '?'} u={d.U} i={d.I} etroit={etroit}/>;
    if (type === 'courant') return <SceneBanc dip={d.R} u={d.U} i={vu ? d.I : 0} etroit={etroit} {...(vu ? {} : { texteA: `?${NB}mA` })}/>;
    if (type === 'fonct') return graphFonct({ ug: d.ug, R: d.R, dip: 'lampe', i: vu ? Math.round(d.I) : defi.i, on: v => maj({ i: v }), ok: vu, muet: true });
    return G({ ax: AX_CTN, courbes: [{ pts: M.COURBE_CTN, c: BLEU }], lecture: { y: vu ? d.r : defi.lec, x: M.thDe(vu ? d.r : defi.lec), min: 1.7, max: 19, on: v => maj({ lec: v }) }, label: 'Courbe d’étalonnage du capteur, avec une ligne de lecture à déplacer' });
  };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Générateur et appareils de mesure parfaits</strong> : ils ne modifient pas le circuit.</li>
    <li><strong>Mesures sans incertitude</strong> : en classe, les points ne sont jamais parfaitement alignés.</li>
    <li><strong>Résistor</strong> : sa résistance reste constante, même quand il chauffe un peu.</li>
    <li><strong>Lampe à filament</strong> marquée 6{NB}V ; 100{NB}mA : courbe réaliste, choisie pour la simulation. Aucune formule n’est à connaître.</li>
    <li><strong>Thermistance</strong> de 10{NB}kΩ à 25{NB}°C (modèle usuel, coefficient B = 3950{NB}K) ; <strong>photorésistance</strong> : allure réaliste, valeurs choisies pour la simulation. Seules les courbes sont à exploiter.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleCircuit/><StyleOhm/>
      <style>{`
        .oh2-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .oh2-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .oh2-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .oh2-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .oh2-ex > *, .oh2-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Loi d’Ohm, caractéristique et capteur résistif</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Réglez, mesurez, tracez : un résistor, une lampe, puis un capteur de température.</div>
      {!enExplore && <div className="oh2-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Balayez avec 100{NB}Ω, puis avec 220{NB}Ω : laquelle des deux droites est la plus raide ?</li>
          <li>Dans le tableau de mesures, le quotient {avecIndices('frac(U|I)')} reste-t-il le même pour un résistor ? Et pour la lampe ?</li>
          <li>Trouvez la résistance du résistor inconnu avec une seule mesure, puis avec la pente de la droite.</li>
          <li>Essayez le modèle affine sur un résistor : que vaut b ? Et sur la lampe, le modèle convient-il ?</li>
          <li>De combien de degrés faut-il chauffer la thermistance pour que sa résistance soit divisée par 2 ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Résistor : la caractéristique est une droite qui passe par l’origine, et sa pente est R.</li></ul>{F_OHM}<ul style={ULS}><li>Lampe : la caractéristique est une courbe, la loi d’Ohm ne s’applique pas.</li><li>Point de fonctionnement : intersection de la caractéristique du dipôle et de la droite du reste du circuit.</li><li>Capteur résistif : on mesure R, puis on lit la grandeur sur la courbe d’étalonnage.</li></ul></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
