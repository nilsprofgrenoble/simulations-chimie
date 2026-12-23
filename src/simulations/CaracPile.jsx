import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, proche, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import { useHorloge } from "./Sti1ForcesScenes";
import { fr } from "./elecModele";
import { alea } from "./elecOutils";
import * as M from "./caracPileModele";
import { StyleDebit } from "./DebitChargesScenes";
import { Flux } from "./PuissanceJouleScenes";
import { SceneMontage, GrapheCarac } from "./CaracPileScenes";
import { CarteCarac, CarteModele, CarteJoule, CarteUsee, FormuleU, FormuleI, FormuleP } from "./CaracPileFiches";

// ====================================================
//  SIM 72 — CARACTÉRISTIQUE D'UNE PILE : SOURCE RÉELLE DE TENSION (1G spécialité, « Aspects énergétiques des phénomènes électriques »).
//  Capacités visées (jamais affichées à l'élève) : modéliser une source réelle par une source idéale en série avec une résistance ;
//  déterminer sa caractéristique et l'utiliser ; quelques conséquences pratiques de la résistance interne.
//  Notations : U (V), U₀ (V, à vide), I (A), r et R (Ω), P (W). Modèle : caracPileModele.js.
// ====================================================
const NB = '\u00a0', SIM = 72, CLE = 'pile-guide-v2', arr = M.arr, { TP, DECADES, PILES } = M;
declarerDefis(SIM, [
  ['u0r', 'Déterminer U₀ et r'],
  ['tension', 'Tension sous charge'],
  ['courant', 'Courant débité'],
  ['joule', 'Perte dans la pile'],
]);
const TITRES = { u0r: 'Trouver r', tension: 'Tension U', courant: 'Courant I', joule: 'Effet Joule' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} }, ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const DEPART = { ferme: null, d: null, pts: null, modele: null, pile: null };
const droite = (U0, r, xmax) => [[0, U0], [xmax, U0 - r * xmax / 1000]];
const NOMS = { plate: 'pile plate', usee: 'pile usée', labo: 'alimentation' };

// ---------- défis ----------
function nouveauDefi(type) {
  const base = { type, reps: {}, verifie: false, solution: false };
  const U0 = alea([4.5, 6, 9]), r = alea([2, 5, 10, 20]);
  if (type === 'u0r') { const I2 = alea([100, 150, 200]), U2 = arr(U0 - r * I2 / 1000, 3); return { ...base, U0, I2, U2, r: (U0 - U2) / (I2 / 1000) }; }
  if (type === 'tension') { const I = alea([50, 100, 150, 200]); return { ...base, U0, r, I, U: U0 - r * I / 1000 }; }
  if (type === 'courant') { const R = alea([10, 22, 47, 100]); return { ...base, U0, r, R, I: U0 / (r + R) * 1000 }; }
  const I = alea([100, 200, 300]), dt = alea([60, 600, 3600]); return { ...base, r, I, dt, Q: r * (I / 1000) ** 2 * dt };
}
function evaluer(d) {
  const x = lireNombre(d.reps.v);
  if (d.type === 'u0r') { const ok = isFinite(x) && proche(x, d.r, 0.03); return { ok, lignes: [[ok, ok ? 'Résistance interne correcte.' : 'Revois : U = U₀ − r·I, donc r est la baisse de tension U₀ − U divisée par I, en ampères.']] }; }
  if (d.type === 'tension') { const ok = isFinite(x) && proche(x, d.U, 0.01); return { ok, lignes: [[ok, ok ? 'Tension correcte.' : 'Revois : U = U₀ − r × I, avec I en ampères (100 mA = 0,100 A).']] }; }
  if (d.type === 'courant') { const ok = isFinite(x) && proche(x, d.I, 0.02); return { ok, lignes: [[ok, ok ? 'Intensité correcte.' : 'Revois : la pile (U₀ en série avec r) alimente R : U₀ = (r + R) × I. Réponse en mA.']] }; }
  const ok = isFinite(x) && proche(x, d.Q, 0.02); return { ok, lignes: [[ok, ok ? 'Transfert thermique correct.' : 'Revois : Q = r × I² × Δt, avec I en ampères (I est au carré), Δt en secondes.']] };
}
const enonce = (d, { champ }) => {
  if (d.type === 'u0r') return <><Pic n="target"/>Une pile délivre à vide <strong>U₀ = {fr(d.U0, 3)} V</strong>. Lorsqu’elle débite <strong>I = {d.I2} mA</strong>, un voltmètre indique <strong>U = {fr(d.U2, 3)} V</strong> à ses bornes. Quelle est sa résistance interne r ?<div style={{ marginTop: 6 }}>{champ('v', 'Ω')}</div></>;
  if (d.type === 'tension') return <><Pic n="target"/>Une pile de tension à vide <strong>U₀ = {fr(d.U0, 1)} V</strong> et de résistance interne <strong>r = {d.r} Ω</strong> débite un courant <strong>I = {d.I} mA</strong>. Quelle est la tension U entre ses bornes ?<div style={{ marginTop: 6 }}>{champ('v', 'V')}</div></>;
  if (d.type === 'courant') return <><Pic n="target"/>Une pile de tension à vide <strong>U₀ = {fr(d.U0, 1)} V</strong> et de résistance interne <strong>r = {d.r} Ω</strong> alimente un conducteur ohmique de résistance <strong>R = {d.R} Ω</strong>. Quelle intensité I débite-t-elle ?<div style={{ marginTop: 6 }}>{champ('v', 'mA')}</div></>;
  return <><Pic n="target"/>Une pile de résistance interne <strong>r = {d.r} Ω</strong> débite <strong>I = {d.I} mA</strong> pendant <strong>Δt = {d.dt} s</strong>. Quel transfert thermique Q est produit par effet Joule <strong>dans la pile</strong> ?<div style={{ marginTop: 6 }}>{champ('v', 'J')}</div></>;
};
const indiceDefi = d => d.type === 'u0r' ? <>U = U₀ − r × I, donc {avecIndices('r = frac(U₀ − U|I)')}, avec I en ampères.</>
  : d.type === 'tension' ? <>U = U₀ − r × I, avec I en ampères.</>
  : d.type === 'courant' ? <>La pile débite dans le conducteur ohmique, en série : U₀ = (r + R) × I. Isole I, puis convertis-le en mA.</>
  : <>Effet Joule dans la pile : P = r × I² (I en ampères), et énergie = P × Δt.</>;
const solution = d => d.type === 'u0r' ? <>U = U₀ − r × I donc {avecIndices(`r = frac(U₀ − U|I) = frac(${fr(d.U0, 3)} − ${fr(d.U2, 3)}|${fr(d.I2 / 1000, 3)})`)} = <strong>{fr(d.r, 1)} Ω</strong>.</>
  : d.type === 'tension' ? <>U = U₀ − r × I = {fr(d.U0, 1)} − {d.r} × {fr(d.I / 1000, 3)} = <strong>{fr(d.U, 2)} V</strong>.</>
  : d.type === 'courant' ? <>Loi d’Ohm dans le circuit : U₀ = (r + R) × I donc {avecIndices(`I = frac(U₀|r + R) = frac(${fr(d.U0, 1)}|${d.r + d.R})`)} = {fr(d.I / 1000, 4)} A = <strong>{fr(d.I, 1)} mA</strong>.</>
  : <>Q = r × I² × Δt = {d.r} × {fr(d.I / 1000, 3)}² × {d.dt} = <strong>{fr(d.Q, d.Q < 100 ? 2 : 0)} J</strong>.</>;

// ====================================================
export function SimulationCaracPile() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(!enDefi, `${mode}-${guide.etape}`, 0.4);
  const [ouv, setOuv] = useState({});

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...(typeof f === 'function' ? f(base) : f) }; });
  const p = PILES.plate, reussieI = i => !!(guide.reussies && guide.reussies[i]);
  const mesures = g.pts ?? [];
  const six = [null, 2000, 100, 47, 22, 10].map(R => M.mesure(p.U0, p.r, R));
  const ETAPES = [
    { id: 'vide', titre: 'La tension à vide',
      texte: <>Une pile est branchée à une <strong>boîte à décades</strong>, une résistance réglable. L’interrupteur est <strong>ouvert</strong> : aucun courant. Le voltmètre mesure la tension U aux bornes de la pile, ici la <strong>tension à vide U₀</strong>. Fermez l’interrupteur et surveillez le voltmètre.</>,
      tache: { type: 'action', ok: enGuide && g.ferme === true, label: '👆 Fermer pour moi', faire: () => agir({ ferme: true }), consigne: 'Fermez l’interrupteur sur le montage.' } },
    { id: 'chute', titre: 'Quand la pile débite',
      texte: <>Ouvrez et fermez encore l’interrupteur si vous voulez.</>,
      tache: { type: 'qcm', q: 'Quand la pile débite un courant, la tension à ses bornes…', ordreFixe: true, bonne: 2,
        options: ['reste égale à U₀', 'est plus grande que U₀', 'est plus petite que U₀'], expl: 'La tension baisse un peu : la pile ne se comporte pas comme une source parfaite.', indice: 'Comparez l’affichage du voltmètre, interrupteur ouvert puis fermé.' } },
    { id: 'mesures', titre: 'La série de mesures',
      texte: <>Changez la résistance avec les boutons <strong>−</strong> et <strong>+</strong> puis touchez <strong>Noter</strong>. Faites au moins <strong>6 points</strong> avec des intensités différentes, dont un à vide (interrupteur ouvert).</>,
      tache: { type: 'action', ok: enGuide && mesures.length >= 6 && mesures.some(q => q[0] === 0), label: '👆 Faire les 6 mesures pour moi', faire: () => agir({ pts: six, ferme: true, d: 13 }), consigne: '6 points, dont un avec I = 0.' } },
    { id: 'carac', titre: 'La caractéristique',
      texte: <>Le graphe de U en fonction de I est la <strong>caractéristique</strong> de la pile.</>,
      tache: { type: 'qcm', q: 'Quelle est l’allure de la caractéristique de la pile ?', ordreFixe: true, bonne: 0,
        options: ['une droite qui descend', 'une droite qui monte', 'une droite horizontale'], expl: 'Les points sont alignés : U est une fonction affine de I, décroissante.', indice: 'Regardez comment les points se placent quand I augmente.' } },
    { id: 'u0', titre: 'L’équation de la droite',
      retenirTitre: 'La caractéristique d’une pile', retenir: <CarteCarac/>,
      texte: <>La droite tracée au mieux s’écrit <strong>U = a × I + b</strong>. Celle-ci part de l’axe vertical à <strong>4,43{NB}V</strong> et passe par le point <strong>I = 125,8{NB}mA ; U = 3,80{NB}V</strong>.</>,
      tache: { type: 'qcm', q: 'Que représente l’ordonnée à l’origine b ?', ordreFixe: true, bonne: 1,
        options: ['l’intensité maximale', 'la tension à vide U₀', 'la résistance de la boîte'], expl: 'b est la valeur de U quand I = 0 : c’est la tension à vide U₀.', indice: 'Que vaut I à l’endroit où la droite coupe l’axe vertical ?' } },
    { id: 'r', titre: 'La résistance interne',
      texte: <>La pente de la droite est négative. On pose <strong>a = −r</strong> : r est la <strong>résistance interne</strong> de la pile, en ohms. Donc :<FormuleU/>Ici : <strong>U₀ = 4,43{NB}V</strong>, et <strong>U = 3,80{NB}V</strong> pour <strong>I = 125,8{NB}mA</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Résistance interne r', unite: 'Ω', vrai: 5, tol: 0.03, affiche: v => fr(v, 1),
        calcul: () => ['r = frac(U₀ − U|I), avec I en ampères : 125,8 mA = 0,1258 A.', 'r = frac(4,43 − 3,80|0,1258) = frac(0,63|0,1258) ≈ 5,0 Ω.'],
        pieges: [[0.005, 'Convertissez l’intensité en ampères : 125,8 mA = 0,1258 A.'], [30.2, 'C’est U divisée par I. Il faut la baisse de tension U₀ − U.'], [0.63, 'C’est la baisse de tension, en volts. Il reste à la diviser par I.']],
        expl: 'r = frac(0,63|0,1258) ≈ 5,0 Ω.', indice: 'Calculez la baisse de tension U₀ − U, puis divisez par I en ampères.' } },
    { id: 'modele', titre: 'Dans la pile',
      texte: <>On modélise la pile par une <strong>source idéale de tension U₀</strong> en série avec une <strong>résistance r</strong>. Touchez la pile pour voir ce modèle.</>,
      tache: { type: 'action', ok: enGuide && g.modele === true, label: '👆 Ouvrir la pile pour moi', faire: () => agir({ modele: true }), consigne: 'Touchez la pile sur le montage.' } },
    { id: 'tension', titre: 'Prévoir la tension',
      retenirTitre: 'Le modèle d’une pile réelle', retenir: <CarteModele/>,
      texte: <>Une autre pile a <strong>U₀ = 4,5{NB}V</strong> et <strong>r = 5,0{NB}Ω</strong>. Elle débite <strong>I = 100{NB}mA</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Tension U aux bornes de la pile', unite: 'V', vrai: 4, tol: 0.015, affiche: v => fr(v, 2),
        calcul: () => ['U = U₀ − r × I, avec I = 0,100 A.', 'U = 4,5 − 5,0 × 0,100 = 4,0 V.'],
        pieges: [[0.5, 'C’est la baisse de tension r × I. Retirez-la de U₀.'], [5, 'La tension baisse : on retire r × I à U₀.'], [-495.5, 'Convertissez 100 mA en ampères.'], [4.5, 'C’est la tension à vide. La pile débite ici.']],
        expl: 'U = 4,5 − 0,50 = 4,0 V.', indice: 'Calculez d’abord r × I avec I en ampères.' } },
    { id: 'courant', titre: 'Le courant débité',
      texte: <>Cette pile (<strong>U₀ = 4,5{NB}V</strong> ; <strong>r = 5,0{NB}Ω</strong>) alimente maintenant une résistance <strong>R = 22{NB}Ω</strong>. Les deux résistances r et R sont en série :<FormuleI/></>,
      tache: { type: 'num', carnet: false, q: 'Intensité I débitée, en mA', unite: 'mA', vrai: 167, tol: 0.02, affiche: v => fr(v, 0),
        calcul: () => ['I = frac(U₀|r + R) = frac(4,5|5,0 + 22) = frac(4,5|27) ≈ 0,167 A.', 'Soit 167 mA.'],
        pieges: [[0.167, 'La réponse est demandée en mA.'], [205, 'La résistance interne r compte aussi : on divise par r + R.'], [900, 'On divise par r + R, pas par r seule.']],
        expl: 'I = frac(4,5|27) ≈ 0,167 A = 167 mA.', indice: 'Additionnez r et R avant de diviser U₀.' } },
    { id: 'ideale', titre: 'La source idéale',
      texte: <>L’<strong>alimentation</strong> du laboratoire est presque une <strong>source idéale</strong>. La voici à la place de la pile : faites varier R et observez le voltmètre.</>,
      tache: { type: 'qcm', q: 'La caractéristique d’une source idéale de tension est…', ordreFixe: true, bonne: 2,
        options: ['une droite qui descend', 'une droite qui monte', 'une droite horizontale'], expl: 'Sa résistance interne est nulle (r = 0) : U = U₀ quel que soit le courant.', indice: 'Changez R : le voltmètre bouge-t-il ?' } },
    { id: 'joule', titre: 'De l’énergie perdue dans la pile',
      texte: <>Le courant traverse la résistance interne : elle chauffe par <strong>effet Joule</strong>.<FormuleP/>Ici : <strong>r = 10{NB}Ω</strong> et <strong>I = 200{NB}mA</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Puissance dissipée dans la pile', unite: 'W', vrai: 0.4, tol: 0.02, affiche: v => fr(v, 2),
        calcul: () => ['I = 0,200 A, donc I² = 0,0400 A².', 'P = r × I² = 10 × 0,0400 = 0,40 W.'],
        pieges: [[2, 'L’intensité est au carré : 0,200² = 0,040.'], [400000, 'Convertissez les milliampères en ampères.'], [4, 'I² signifie I × I, pas 2 × I.']],
        expl: 'P = 10 × 0,200² = 0,40 W.', indice: 'Convertissez I en ampères, élevez au carré, puis multipliez par r.' } },
    { id: 'usee', titre: 'La pile usée',
      retenirTitre: 'L’effet Joule dans la pile', retenir: <CarteJoule/>,
      texte: <>Une pile <strong>usée</strong> affiche encore <strong>4,2{NB}V</strong> à vide. Fermez l’interrupteur sur la boîte à décades et comparez avec la pile plate.</>,
      tache: { type: 'qcm', q: 'Pourquoi la tension d’une pile usée s’effondre-t-elle quand elle débite ?', ordreFixe: true, bonne: 1,
        options: ['elle ne contient plus de charges', 'sa résistance interne est grande', 'sa tension à vide est nulle'], expl: 'U = U₀ − r × I : avec r grand, la chute r × I est grande. Pour tester une pile, il faut la faire débiter.', indice: 'Sa tension à vide est presque normale. Que reste-t-il dans U = U₀ − r × I ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'La pile usée', retenir: <CarteUsee/>,
      texte: <>Une pile réelle se comporte comme une source idéale U₀ en série avec une résistance r. Plus elle débite, plus la tension à ses bornes baisse, et plus r chauffe.</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = reussieI(idx);

  const scenes = () => {
    const com = { t, etroit };
    const pileG = idE === 'ideale' ? 'labo' : idE === 'usee' ? (g.pile ?? 'usee') : 'plate';
    const libre = { U0: PILES[pileG].U0, r: PILES[pileG].r };
    const fixe = { tension: { U0: 4.5, r: 5, R: 'I', I: 0.1 }, courant: { U0: 4.5, r: 5, R: 22 }, joule: { U0: 4.5, r: 10, R: 'I', I: 0.2 }, bilan: { U0: 4.43, r: 5, R: 22 } }[idE];
    if (fixe) {
      const R = fixe.R === 'I' ? Math.round(fixe.U0 / fixe.I - fixe.r) : fixe.R, e = M.etat(fixe.U0, fixe.r, R);
      return <SceneMontage {...com} U0={fixe.U0} r={fixe.r} R={R} ferme e={e} modele={true} cacherU={(idE === 'tension' || idE === 'courant') && !reussie} cacherR={idE === 'tension' && !reussie} cacherI={idE === 'courant' && !reussie}/>;
    }
    const d = g.d ?? 7, ferme = g.ferme ?? (idE === 'ideale' || idE === 'chute' || idE === 'modele' || idE === 'r' || (idE === 'vide' && reussie));
    const R = DECADES[d], e = M.etat(libre.U0, libre.r, ferme ? R : null);
    const reglable = ['mesures', 'ideale', 'usee'].includes(idE);
    const scene = <SceneMontage {...com} pile={pileG} U0={libre.U0} r={libre.r} R={R} ferme={ferme} e={e} modele={idE === 'r' ? false : idE === 'modele' && (g.modele ?? reussie)}
      on={{ inter: ['vide', 'chute', 'mesures', 'ideale', 'usee'].includes(idE) ? () => agir({ ferme: !ferme }) : undefined,
        moins: reglable ? () => agir({ d: Math.min(DECADES.length - 1, d + 1) }) : undefined, plus: reglable ? () => agir({ d: Math.max(0, d - 1) }) : undefined,
        pile: idE === 'modele' ? () => agir({ modele: !(g.modele ?? reussie) }) : undefined }}
      invite={idE === 'vide' && g.ferme === null && !reussie ? 'inter' : idE === 'mesures' && !mesures.length ? 'R' : idE === 'modele' && g.modele === null && !reussie ? 'pile' : null}/>;
    if (idE === 'mesures') {
      const pts = mesures.length || !reussie ? mesures : six;
      return <>{scene}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', margin: '8px 0' }}>
          <button onClick={() => agir(b => ({ pts: M.ajouter(b.pts ?? [], M.mesure(p.U0, p.r, (b.ferme ?? false) ? DECADES[b.d ?? 7] : null)) }))} style={styleBouton(true, '#15803d')}><Pic n="plus"/>Noter (I ; U)</button>
          <button onClick={() => agir({ pts: [] })} style={styleBouton(false)}><Pic n="trash"/>Effacer</button>
          <span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, alignSelf: 'center' }}>{pts.length} / 6 point{pts.length > 1 ? 's' : ''}</span>
        </div>
        <GrapheCarac etroit={etroit} pts={pts} xmax={300} ymin={3} ymax={4.6}/></>;
    }
    if (['carac', 'u0', 'r'].includes(idE)) {
      return <><GrapheCarac etroit={etroit} pts={TP} xmax={140} ymin={3.6} ymax={4.6} U0={idE === 'carac' ? undefined : p.U0}
        courbes={idE === 'carac' ? [] : [{ pts: droite(p.U0, p.r, 140), c: '#c2410c' }]} note={idE === 'r' && reussie ? 'r = 5,0 Ω' : null}/></>;
    }
    if (idE === 'ideale') return <>{scene}<GrapheCarac etroit={etroit} xmax={200} ymax={7} point={ferme ? [e.I * 1000, e.U] : null} courbes={reussie ? [{ pts: droite(6, 0, 200), c: '#15803d', nom: 'source idéale' }] : []}/></>;
    if (idE === 'usee') return <>{scene}
      <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}><Seg label="Pile" valeur={pileG} onChange={v => agir({ pile: v })} options={[['plate', 'pile plate'], ['usee', 'pile usée']]}/></div></>;
    return scene;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'montage', pile: 'plate', ferme: false, d: 7, pts: [], U0: 4.5, r: 5, R: 47, dip: 'res', U: 4, voir: false, touche: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...(typeof f === 'function' ? f(o) : f) }));
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={!!ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const boite = { ...styleBoite, display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }, lect = { fontSize: 14, color: KIT.txt, lineHeight: 1.65 };
  const EXP = {
    montage: () => { const P = PILES[x.pile], R = DECADES[x.d], e = M.etat(P.U0, P.r, x.ferme ? R : null), aj = M.ajustement(x.pts); return [<>
      <SceneMontage t={t} etroit={etroit} pile={x.pile} U0={P.U0} r={P.r} R={R} ferme={x.ferme} e={e} modele={x.voir}
        on={{ inter: () => majX({ ferme: !x.ferme }), moins: () => majX({ d: Math.min(DECADES.length - 1, x.d + 1) }), plus: () => majX({ d: Math.max(0, x.d - 1) }), pile: () => majX({ voir: !x.voir }) }} invite={!x.touche ? 'inter' : null}/>
      {phrase('Fermez l’interrupteur, réglez R, notez vos points. Touchez la pile pour l’ouvrir.')}</>,
    <div key="m" style={boite}>
      <Seg label="Source" valeur={x.pile} onChange={v => majX({ pile: v, pts: [] })} options={Object.keys(PILES).map(k => [k, NOMS[k]])}/>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => majX(o => ({ pts: M.ajouter(o.pts, M.mesure(P.U0, P.r, o.ferme ? DECADES[o.d] : null)) }))} style={styleBouton(true, '#15803d')}><Pic n="plus"/>Noter</button>
        <button onClick={() => majX({ pile: 'plate', pts: TP })} style={styleBouton(false)}><Pic n="folder"/> Mesures réelles du TP</button>
        <button onClick={() => majX({ pts: [] })} style={styleBouton(false)}><Pic n="trash"/>Effacer</button></div>
      <GrapheCarac etroit={etroit} pts={x.pts} xmax={300} ymax={7} courbes={aj ? [{ pts: droite(aj.U0, aj.r, 300), c: '#c2410c' }] : []}/>
      <div style={lect}>{aj ? <>Droite ajustée : U₀ = <strong>{fr(aj.U0, 2)}{NB}V</strong> ; r = <strong>{fr(Math.max(0, aj.r), 1)}{NB}Ω</strong>.</> : 'Notez au moins 2 points pour tracer la droite.'}</div></div>]; },
    pile: () => { const e = M.etat(x.U0, x.r, x.R), xmax = Math.max(100, Math.min(600, Math.ceil(e.I * 1000 / 100) * 100 + 100)); return [<>
      <SceneMontage t={t} etroit={etroit} U0={x.U0} r={x.r} R={x.R} ferme e={e} modele/>
      {phrase('Que se passe-t-il quand R devient petite ?')}</>,
    <div key="p" style={boite}>
      <Curseur nom="Tension à vide U₀" val={x.U0} min={1} max={12} pas={0.5} set={v => majX({ U0: v })} unite=" V"/>
      <Curseur nom="Résistance interne r" val={x.r} min={0} max={30} pas={1} set={v => majX({ r: v })} unite=" Ω"/>
      <Curseur nom="Résistance du circuit R" val={x.R} min={1} max={200} pas={1} set={v => majX({ R: v })} unite=" Ω"/>
      <Flux recu={e.Pgen} utile={e.Putile} nomR="source" nomP="chaleur" nomU="circuit" txtR={`${fr(e.Pgen, 2)}${NB}W`} txtU={`${fr(e.Putile, 2)}${NB}W`} txtP={`${fr(e.Pjoule, 2)}${NB}W`}/>
      <GrapheCarac etroit={etroit} xmax={xmax} ymax={Math.ceil(x.U0 * 1.15)} point={[e.I * 1000, e.U]} courbes={[{ pts: droite(x.U0, x.r, xmax), c: '#0f172a', nom: 'pile' }, { pts: [[0, 0], [xmax, x.R * xmax / 1000]], c: '#c2410c', tirets: true, nom: 'résistor R' }]}/></div>]; },
    lire: () => { const I = x.dip === 'res' ? x.U / 100 : M.lampeI(x.U), xmax = x.dip === 'res' ? 100 : 400;
      const courbe = Array.from({ length: 46 }, (_, k) => { const u = k * 0.2; return [1000 * (x.dip === 'res' ? u / 100 : M.lampeI(u)), u]; }); return [<>
      <GrapheCarac etroit={etroit} xmax={xmax} ymax={9} point={[I * 1000, x.U]} courbes={[{ pts: courbe, c: '#7b2d8e' }]}/>
      {phrase('Faites varier la tension : quel dipôle donne une droite qui passe par l’origine ?')}</>,
    <div key="l" style={boite}>
      <Seg label="Dipôle" valeur={x.dip} onChange={v => majX({ dip: v })} options={[['res', 'résistor 100 Ω'], ['lampe', 'lampe']]}/>
      <Curseur nom="Tension U" val={x.U} min={0} max={9} pas={0.5} set={v => majX({ U: v })} unite=" V"/>
      <div style={lect}>Pour U = <strong>{fr(x.U, 1)}{NB}V</strong>, on lit I ≈ <strong>{fr(I * 1000, 0)}{NB}mA</strong>.<br/>{x.dip === 'res' ? 'C’est une droite qui passe par l’origine : dipôle ohmique.' : 'La courbe n’est pas une droite : la lampe n’est pas un dipôle ohmique.'}</div></div>]; },
  };
  const exploration = () => { const [a, b] = EXP[x.exp](); return <>
    <div style={{ maxWidth: 1100, margin: '0 auto 12px' }}><Seg label="Expérience" valeur={x.exp} onChange={v => setX(o => ({ ...o, exp: v, touche: false }))} options={[['montage', 'mesurer'], ['pile', 'dans la pile'], ['lire', 'autres dipôles']]}/></div>
    <div className="cp2-ex"><div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{a}</div><div>{b}</div></div></>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(nouveauDefi(type));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('u0r'); };
  const sceneDefi = () => { if (!defi) return null; const d = defi;
    const U0 = d.U0 ?? 4.5, r = d.type === 'u0r' ? 5 : d.r, R = d.type === 'courant' ? d.R : Math.max(1, Math.round(U0 / ((d.type === 'u0r' ? d.I2 : d.I) / 1000) - r)), e = M.etat(U0, r, R);
    return <SceneMontage t={0} etroit={etroit} nom="pile" U0={U0} r={r} R={d.type === 'courant' ? R : '?'} ferme e={{ ...e, I: (d.I ?? d.I2 ?? 0) / 1000 || e.I, U: d.U2 ?? e.U }} cacherU={d.type !== 'u0r'} cacherI={d.type === 'courant'}/>; };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Modèle</strong> : U₀ et r sont supposées <strong>constantes</strong>. En réalité r change avec le courant, la température et surtout l’usure : les vraies mesures s’écartent un peu de la droite.</li>
    <li><strong>Pile plate « 4,5 V »</strong> : U₀ = 4,43{NB}V et r = 5,0{NB}Ω (proches des mesures du TP). <strong>Pile usée</strong> : U₀ = 4,2{NB}V et r = 25{NB}Ω, valeurs d’illustration.</li>
    <li><strong>Appareils</strong> : tension à 0,01{NB}V près, intensité à 0,1{NB}mA près, sans perturber le montage.</li>
    <li><strong>Lampe</strong> : caractéristique simplifiée d’une lampe 6{NB}V. Courant continu seulement.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleDebit/>
      <style>{`
        .cp2-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .cp2-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .cp2-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .cp2-ex { grid-template-columns: minmax(0, 1.3fr) minmax(320px, 1fr); } }
        .cp2-ex > *, .cp2-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Caractéristique d’une pile : source réelle de tension</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi la tension d’une pile baisse-t-elle quand elle alimente un appareil ?</div>
      {!enExplore && <div className="cp2-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Chargez les mesures réelles du TP : les points sont-ils parfaitement alignés ?</li>
          <li>Refaites la série avec la pile usée : qu’est-ce qui change sur la droite ?</li>
          <li>Mettez r = 0 : que devient la droite de la pile ?</li>
          <li>Pour quelle valeur de R la pile chauffe-t-elle le plus ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><FormuleU/><FormuleI/><FormuleP/></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
