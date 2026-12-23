import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, proche, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import { useHorloge } from "./Sti1ForcesScenes";
import * as M from "./puissanceJouleModele";
import { StyleDebit } from "./DebitChargesScenes";
import { SceneMaison, SceneBilan, SceneEau, SceneTreuil, SceneLigne, Flux } from "./PuissanceJouleScenes";
import { CarteEnergie, CarteBilan, CarteJoule, CarteRendement, CarteLigne, FormuleE, FormuleUI, FormuleJ, FormuleEta } from "./PuissanceJouleFiches";

// ====================================================
//  SIM 71 — PUISSANCE, EFFET JOULE ET RENDEMENT (1G spécialité, « Aspects énergétiques des phénomènes électriques »).
//  Capacités visées (jamais affichées à l'élève) : ordres de grandeur de puissances ; bilan de puissance dans un circuit ; effet Joule ;
//  définir le rendement d'un convertisseur et évaluer celui d'un dispositif.
//  Notations, par ordre d'apparition : P (W), E (J ou kWh), Δt, U (V), I (A), R (Ω), η (sans unité). Modèle : puissanceJouleModele.js.
// ====================================================
const NB = '\u00a0', SIM = 71, CLE = 'puissance-guide-v2', nbf = M.nbf;
declarerDefis(SIM, [['cout', 'Énergie et coût'], ['joule', 'Effet Joule'], ['ligne', 'Pertes en ligne'], ['rendement', 'Rendement']]);
const TITRES = { cout: 'Énergie et coût', joule: 'Effet Joule', ligne: 'Pertes en ligne', rendement: 'Rendement' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} }, ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const reduitMouvement = () => !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEPART = { app: null, I: null, t0: null };
const D_EAU = 6, D_TREUIL = 3;                                              // durées des animations (s)

export function SimulationPuissanceJoule() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(!enDefi, `${mode}-${guide.etape}`, 0.4), inst = Math.max(0.001, t);
  const [ouv, setOuv] = useState({});
  const depuis = (t0, D) => (t0 === null ? null : reduitMouvement() ? D : Math.min(D, t - t0));
  const tEau = t0 => (t0 === null ? null : depuis(t0, D_EAU) * 300 / D_EAU);
  const pTreuil = t0 => (t0 === null ? 0 : depuis(t0, D_TREUIL) / D_TREUIL);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f }; });
  const eau = M.etatEau(2, 300), treuil = M.treuil(0.4);
  const ETAPES = [
    { id: 'brancher', titre: 'La puissance d’un appareil',
      texte: <>Un <strong>wattmètre</strong> est placé entre la prise et l’appareil. Il affiche la <strong>puissance P</strong> reçue, en <strong>watts</strong> (W) : l’énergie reçue chaque seconde. Branchez plusieurs appareils et comparez.</>,
      tache: { type: 'action', ok: enGuide && g.app === 'bouilloire', label: '👆 Brancher la bouilloire pour moi', faire: () => agir({ app: 'bouilloire' }), consigne: 'Finissez par la bouilloire.' } },
    { id: 'ordre', titre: 'Des ordres de grandeur',
      texte: <>La bouilloire reçoit 2{'\u202f'}000{NB}W, c’est-à-dire 2{NB}kW. Les appareils qui chauffent sont de loin les plus puissants.</>,
      tache: { type: 'qcm', q: 'Quel est l’ordre de grandeur de la puissance d’un ordinateur portable ?', ordreFixe: true, bonne: 1,
        options: ['environ 1 W', 'environ 100 W', 'environ 10 000 W'],
        expl: 'Quelques dizaines de watts : de l’ordre de 100 W. Une lampe LED est vers 10 W, une bouilloire vers 1 000 W.', indice: 'Branchez l’ordinateur et lisez le wattmètre.' } },
    { id: 'energie', titre: 'De la puissance à l’énergie',
      texte: <>La bouilloire reçoit <strong>P = 2{'\u202f'}000{NB}W</strong> pendant <strong>Δt = 3{NB}min</strong>. L’<strong>énergie E</strong> reçue, en joules (J), est :<FormuleE/></>,
      tache: { type: 'num', carnet: false, q: 'Énergie E reçue', unite: 'J', vrai: 360000, tol: 0.02, affiche: v => M.entier(v),
        calcul: () => ['Δt = 3 min = 180 s.', 'E = P × Δt = 2 000 × 180 = 360 000 J.'],
        pieges: [[6000, 'La durée doit être en secondes : 3 min = 180 s.'], [2000 / 180, 'On multiplie la puissance par la durée.'], [100, 'Cette valeur est en W·h. On demande des joules.']],
        expl: 'E = 2 000 × 180 = 360 000 J.', indice: 'Convertissez 3 min en secondes, puis multipliez par la puissance en watts.' } },
    { id: 'kwh', titre: 'Le kilowattheure',
      retenirTitre: 'Puissance et énergie', retenir: <CarteEnergie/>,
      texte: <>Pour la maison, le joule est trop petit. La facture compte en <strong>kilowattheures</strong> : la même formule, avec P en <strong>kW</strong> et Δt en <strong>heures</strong>. Un radiateur de <strong>1{'\u202f'}500{NB}W</strong> fonctionne <strong>4{NB}h</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Énergie E en kWh', unite: 'kWh', vrai: 6, tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => ['P = 1 500 W = 1,5 kW et Δt = 4 h.', 'E = 1,5 × 4 = 6,0 kWh. À 0,20 € le kWh, cela coûte 1,20 €.'],
        pieges: [[6000, 'La puissance doit être en kilowatts : 1 500 W = 1,5 kW.'], [1.5 / 4, 'On multiplie la puissance par la durée.'], [1.2, 'C’est le prix en euros. On demande l’énergie.']],
        expl: 'E = 1,5 × 4 = 6,0 kWh, soit 1,20 € à 0,20 € le kWh.', indice: '1 500 W, c’est combien de kilowatts ?' } },
    { id: 'ui', titre: 'La puissance dans un circuit',
      texte: <>Dans un circuit, un dipôle soumis à la tension <strong>U</strong> et parcouru par le courant d’intensité <strong>I</strong> échange la puissance :<FormuleUI/>Ici : <strong>U = 12{NB}V</strong> et <strong>I = 2,0{NB}A</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Puissance P fournie par le générateur', unite: 'W', vrai: 24, tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => ['U = 12 V et I = 2,0 A.', 'P = U × I = 12 × 2,0 = 24 W.'],
        pieges: [[6, 'On multiplie la tension par l’intensité.'], [14, 'On multiplie, on n’additionne pas.']],
        expl: 'P = 12 × 2,0 = 24 W.', indice: 'Multipliez la tension, en volts, par l’intensité, en ampères.' } },
    { id: 'bilan-p', titre: 'Le bilan de puissance',
      texte: <>Le <strong>générateur</strong> fournit de l’énergie, les <strong>récepteurs</strong> (ici deux lampes) en reçoivent. On a remplacé la lampe par deux autres, qui reçoivent <strong>8{NB}W</strong> et <strong>16{NB}W</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle puissance le générateur fournit-il au circuit ?', ordreFixe: true, bonne: 2,
        options: ['8 W', '16 W', '24 W'],
        expl: 'La puissance fournie est la somme des puissances reçues : 8 + 16 = 24 W. L’énergie se conserve.', indice: 'Rien ne se perd : ce que le générateur fournit est partagé entre les deux lampes.' } },
    { id: 'chauffer', titre: 'L’effet Joule',
      retenirTitre: 'La puissance dans un circuit', retenir: <CarteBilan/>,
      texte: <>Une <strong>résistance</strong> (conducteur ohmique) est plongée dans l’eau. Traversée par un courant, elle chauffe : c’est l’<strong>effet Joule</strong>. Réglez l’intensité sur <strong>2,0{NB}A</strong>, puis chauffez.</>,
      tache: { type: 'action', ok: enGuide && g.t0 !== null && g.I === 2, label: '👆 Régler et chauffer pour moi', faire: () => agir({ I: 2, t0: inst }), consigne: 'Avec 2,0 A, touchez « chauffer » et suivez le thermomètre.' } },
    { id: 'ri2', titre: 'Intensité au carré',
      texte: <>Pour un conducteur ohmique, U = R × I. Avec P = U × I, on obtient :<FormuleJ/>Ici : <strong>R = 6,0{NB}Ω</strong> et <strong>I = 2,0{NB}A</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Puissance P reçue par la résistance', unite: 'W', vrai: 24, tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => ['R = 6,0 Ω et I = 2,0 A.', 'P = R × I² = 6,0 × 2,0² = 6,0 × 4,0 = 24 W.'],
        pieges: [[12, 'L’intensité est au carré : 2,0² = 4,0.'], [144, 'Le carré porte seulement sur I, pas sur R.'], [1.5, 'On multiplie R par I², on ne divise pas.']],
        expl: 'P = 6,0 × 2,0² = 24 W.', indice: 'Calculez d’abord I², puis multipliez par R.' } },
    { id: 'eta-eau', titre: 'Toute l’énergie va-t-elle dans l’eau ?',
      retenirTitre: 'L’effet Joule', retenir: <CarteJoule/>,
      texte: <>En 300{NB}s, la résistance a reçu <strong>{nbf(eau.W / 1000, 1)}{NB}kJ</strong>. D’après sa température, l’eau a reçu <strong>{nbf(eau.Q / 1000, 1)}{NB}kJ</strong>. Le reste chauffe le récipient et le thermomètre. Le <strong>rendement η</strong> (« êta ») est :<FormuleEta/></>,
      tache: { type: 'num', carnet: false, q: 'Rendement η du chauffage, en %', unite: '%', vrai: 100 * Math.round(eau.Q / 100) / Math.round(eau.W / 100), tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => [`Énergie utile : ${nbf(eau.Q / 1000, 1)} kJ. Énergie reçue : ${nbf(eau.W / 1000, 1)} kJ.`, `η = frac(${nbf(eau.Q / 1000, 1)}|${nbf(eau.W / 1000, 1)}) ≈ ${nbf(Math.round(eau.Q / 100) / Math.round(eau.W / 100), 2)}, soit ${Math.round(100 * eau.Q / eau.W)} %.`],
        pieges: [[Math.round(eau.Q / 100) / Math.round(eau.W / 100), 'Donnez le résultat en pourcentage : multipliez par 100.'], [100 * Math.round(eau.W / 100) / Math.round(eau.Q / 100), 'La fraction est à l’envers : un rendement ne dépasse pas 100 %.']],
        expl: 'Presque toute l’énergie va dans l’eau, mais pas la totalité.', indice: 'L’énergie utile est celle reçue par l’eau. Divisez-la par l’énergie reçue par la résistance, puis multipliez par 100.' } },
    { id: 'monter', titre: 'Un autre convertisseur',
      retenirTitre: 'Le rendement', retenir: <CarteRendement/>,
      texte: <>Un <strong>moteur</strong> convertit de l’énergie électrique en énergie mécanique. Celui-ci monte une masse de <strong>0,40{NB}kg</strong> de 1,0{NB}m. Faites-le tourner.</>,
      tache: { type: 'action', ok: enGuide && g.t0 !== null, label: '👆 Monter pour moi', faire: () => agir({ t0: inst }), consigne: 'Touchez « monter » et lisez les appareils.' } },
    { id: 'eta-moteur', titre: 'Le rendement du moteur',
      texte: <>Le moteur, sous <strong>U = 6,0{NB}V</strong> avec <strong>I = 0,50{NB}A</strong>, a tourné pendant <strong>{nbf(treuil.dt, 1)}{NB}s</strong>. La masse a reçu <strong>{nbf(treuil.utile, 1)}{NB}J</strong>. Calculez l’énergie reçue par le moteur, puis son rendement.</>,
      tache: { type: 'num', carnet: false, q: 'Rendement η du moteur, en %', unite: '%', vrai: 65, tol: 0.035, affiche: v => M.nb(v, 2),
        calcul: () => ['Puissance reçue : P = U × I = 6,0 × 0,50 = 3,0 W.', `Énergie reçue : E = P × Δt = 3,0 × ${nbf(treuil.dt, 1)} = ${nbf(3 * Number(treuil.dt.toFixed(1)), 1)} J.`, `η = frac(${nbf(treuil.utile, 1)}|${nbf(3 * Number(treuil.dt.toFixed(1)), 1)}) = 0,65, soit 65 %.`],
        pieges: [[0.65, 'Donnez le résultat en pourcentage.'], [154, 'Un rendement ne dépasse pas 100 % : l’énergie reçue est P × Δt.'], [131, 'Vous avez divisé par la puissance. Il faut l’énergie reçue : P × Δt.']],
        expl: 'Environ un tiers de l’énergie est perdu en chaleur dans le moteur.', indice: 'Trois calculs : P = U × I, puis E = P × Δt, puis le rapport entre énergie utile et énergie reçue.' } },
    { id: 'ligne', titre: 'Transporter l’énergie',
      texte: <>Les câbles d’une ligne ont une résistance : ils chauffent, c’est de l’énergie perdue. La même puissance, <strong>100{NB}MW</strong>, peut être transportée sous différentes tensions. Comparez.</>,
      tache: { type: 'qcm', q: 'Pourquoi transporte-t-on l’électricité sous 400 000 V ?', ordreFixe: true, bonne: 0,
        options: ['L’intensité est plus faible, donc moins de pertes', 'Le courant va plus vite, donc il chauffe moins', 'La résistance des câbles devient bien plus petite'],
        expl: 'P = U × I : à puissance égale, U plus grande donne I plus petite, et les pertes r × I² chutent.', indice: 'Regardez comment changent I et les pertes quand on change la tension.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Le transport à haute tension', retenir: <CarteLigne/>,
      texte: <>La puissance est l’énergie échangée par seconde. Dans un circuit, P = U × I, et dans une résistance P = R × I². Un convertisseur n’utilise qu’une partie de ce qu’il reçoit : c’est son rendement.</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const scenes = () => {
    const com = { t, etroit };
    if (idE === 'brancher' || idE === 'ordre') { const id = g.app ?? (idE === 'ordre' ? 'bouilloire' : reussie ? 'bouilloire' : null); return <SceneMaison {...com} id={id} choisir={p => agir({ app: p })} invite={!id}/>; }
    if (idE === 'energie') return <SceneMaison {...com} id="bouilloire" ligne1={`Δt = 3${NB}min`} ligne2={reussie ? `E = 360${NB}kJ` : 'E = ?'}/>;
    if (idE === 'kwh') return <SceneMaison {...com} id="radiateur" ligne1={`Δt = 4${NB}h`} ligne2={reussie ? `6,0${NB}kWh` : 'E = ?'}/>;
    if (idE === 'ui') return <SceneBilan etroit={etroit} P2={null} U={`12${NB}V`} I={`2,0${NB}A`} txtG={reussie ? `24${NB}W` : 'P = ?'}/>;
    if (idE === 'bilan-p') return <SceneBilan etroit={etroit} txtG={reussie ? `24${NB}W` : '?'}/>;
    if (idE === 'chauffer') { const I = g.I ?? (reussie ? 2 : 1); return <SceneEau {...com} I={I} temps={g.t0 === null ? (reussie ? 300 : null) : tEau(g.t0)} regler={v => agir({ I: v, t0: null })} lancer={() => agir({ I, t0: inst })} invite={g.t0 === null && !reussie}/>; }
    if (idE === 'ri2') return <SceneEau {...com} I={2} temps={300}/>;
    if (idE === 'eta-eau') return <><SceneEau {...com} I={2} temps={300}/><Flux recu={eau.W} utile={eau.Q} nomR="reçue" nomP="perdue" nomU="eau" txtR={`${nbf(eau.W / 1000, 1)}${NB}kJ`} txtU={`${nbf(eau.Q / 1000, 1)}${NB}kJ`} txtP={reussie ? `${nbf((eau.W - eau.Q) / 1000, 1)}${NB}kJ` : '?'}/></>;
    const p = g.t0 === null ? (reussie || idE !== 'monter' ? 1 : 0) : pTreuil(g.t0);
    if (idE === 'monter') return <SceneTreuil etroit={etroit} m={0.4} p={p} lancer={() => agir({ t0: inst })} invite={g.t0 === null && !reussie} txtT={`${nbf(p * treuil.dt, 1)}${NB}s`} txtE={p >= 1 ? `${nbf(treuil.utile, 1)}${NB}J` : null}/>;
    if (idE === 'eta-moteur') return <><SceneTreuil etroit={etroit} m={0.4} p={1} txtT={`${nbf(treuil.dt, 1)}${NB}s`} txtE={`${nbf(treuil.utile, 1)}${NB}J`}/>{reussie && <Flux recu={treuil.recu} utile={treuil.utile} nomR="reçue" nomP="perdue" nomU="masse" txtR={`${nbf(treuil.recu, 1)}${NB}J`} txtU={`${nbf(treuil.utile, 1)}${NB}J`} txtP={`${nbf(treuil.recu - treuil.utile, 1)}${NB}J`}/>}</>;
    return <SceneLigne {...com} U={g.I ?? (idE === 'bilan' ? 400 : 63)} choisir={v => agir({ I: v })} invite={idE === 'ligne' && g.I === null}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'maison', app: null, h: 2, I: 1.5, t0: null, m: 0.4, m0: null, U: 225, P: 100, L: 100, touche: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...f }));
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={!!ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const boite = { ...styleBoite, display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }, lect = { fontSize: 14, color: KIT.txt, lineHeight: 1.65 };
  const EXP = {
    maison: () => { const a = x.app ? M.appareil(x.app) : null, E = a ? M.kWh(a.P, x.h) : 0; return [<>
      <SceneMaison t={t} etroit={etroit} id={x.app} choisir={p => majX({ app: p })} invite={!x.app} ligne1={a ? `Δt = ${x.h}${NB}h` : null} ligne2={a ? `${M.nb(E, 2)}${NB}kWh` : null}/>
      {phrase('Choisissez un appareil et la durée d’utilisation.')}</>,
    <div key="a" style={boite}><Curseur nom="Durée Δt" val={x.h} min={1} max={24} pas={1} set={v => majX({ h: v })} unite=" h"/>
      {a ? <div style={lect}>Énergie : <strong>{M.nb(E, 2)}{NB}kWh</strong>, soit <strong>{M.nb(E * 3.6, 2)}{NB}MJ</strong>.<br/>Coût à 0,20{NB}€ le kWh : <strong>{nbf(M.cout(E), 2)}{NB}€</strong>.<br/>Intensité sous 230{NB}V : <strong>{M.nb(a.P / M.U_SECTEUR, 2)}{NB}A</strong>.</div> : <div style={lect}>Aucun appareil branché.</div>}<FormuleE/></div>]; },
    eau: () => { const tps = tEau(x.t0), e = tps === null ? null : M.etatEau(x.I, tps); return [<>
      <SceneEau t={t} etroit={etroit} I={x.I} temps={tps} regler={v => majX({ I: v, t0: null })} lancer={() => majX({ t0: inst })} invite={!x.touche}/>
      {phrase('Chauffez avec 1,0 A, puis avec 2,0 A : comparez les températures.')}</>,
    <div key="e" style={boite}>{e && e.W > 0 ? <><Flux recu={e.W} utile={e.Q} nomR="reçue" nomP="perdue" nomU="eau" txtR={`${nbf(e.W / 1000, 1)}${NB}kJ`} txtU={`${nbf(e.Q / 1000, 1)}${NB}kJ`} txtP={`${nbf((e.W - e.Q) / 1000, 1)}${NB}kJ`}/><div style={lect}>Rendement : <strong>{Math.round(100 * e.Q / e.W)}{NB}%</strong></div></> : <div style={lect}>Puissance reçue par la résistance : <strong>{M.nb(M.joule(M.R_PLONGEUR, x.I), 2)}{NB}W</strong>.</div>}<FormuleJ/></div>]; },
    moteur: () => { const tr = M.treuil(x.m), p = pTreuil(x.m0); return [<>
      <SceneTreuil etroit={etroit} m={x.m} p={p} lancer={() => majX({ m0: inst })} invite={!x.touche} txtT={`${nbf(p * tr.dt, 1)}${NB}s`} txtE={p >= 1 ? `${nbf(tr.utile, 1)}${NB}J` : null}/>
      {phrase('Changez la masse, puis faites-la monter.')}</>,
    <div key="t" style={boite}><Curseur nom="Masse" val={x.m} min={0.1} max={0.8} pas={0.1} set={v => majX({ m: v, m0: null })} fmt={v => nbf(v, 1)} unite=" kg"/>
      {p >= 1 ? <><Flux recu={tr.recu} utile={tr.utile} nomR="reçue" nomP="perdue" nomU="masse" txtR={`${nbf(tr.recu, 1)}${NB}J`} txtU={`${nbf(tr.utile, 1)}${NB}J`} txtP={`${nbf(tr.recu - tr.utile, 1)}${NB}J`}/><div style={lect}>Rendement : <strong>{Math.round(100 * tr.eta)}{NB}%</strong></div></> : <div style={lect}>Prévoyez : comment la durée de la montée change-t-elle avec la masse ?</div>}<FormuleEta/></div>]; },
    ligne: () => [<>
      <SceneLigne t={t} etroit={etroit} U={x.U} P={x.P} L={x.L} choisir={v => majX({ U: v })} invite={!x.touche}/>
      {phrase('Changez la tension, la puissance et la longueur de la ligne.')}</>,
    <div key="l" style={boite}><Curseur nom="Puissance transportée" val={x.P} min={20} max={200} pas={20} set={v => majX({ P: v })} unite=" MW"/><Curseur nom="Longueur de la ligne" val={x.L} min={50} max={500} pas={50} set={v => majX({ L: v })} unite=" km"/>
      <div style={lect}>Résistance de la ligne : <strong>{M.nb(0.1 * x.L, 2)}{NB}Ω</strong>.<br/>{avecIndices(`I = frac(P|U)`)} puis pertes = r × I².</div></div>],
  };
  const exploration = () => { const [a, b] = EXP[x.exp](); return <>
    <div style={{ maxWidth: 1100, margin: '0 auto 12px' }}><Seg label="Expérience" valeur={x.exp} onChange={v => setX(o => ({ ...o, exp: v, touche: false }))} options={[['maison', 'à la maison'], ['eau', 'chauffer de l’eau'], ['moteur', 'un moteur'], ['ligne', 'une ligne électrique']]}/></div>
    <div className="pj2-ex"><div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{a}</div><div>{b}</div></div></>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(o => { const prec = o && o.type === type ? o.d : null, d = { cout: M.tirerCout, joule: M.tirerJoule, ligne: M.tirerLigne, rendement: M.tirerRendement }[type](prec); return { type, d, reps: {}, verifie: false, solution: false }; });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('cout'); };
  const evaluer = ({ type, d, reps }) => { const r = lireNombre(reps.v), ok = Number.isFinite(r) && proche(r, d.vrai, type === 'cout' ? 0.03 : 0.05), pr = q => proche(r, q, 0.05); let txt;
    if (ok) txt = 'Réponse correcte.'; else if (!Number.isFinite(r)) txt = 'Entrez un nombre.';
    else if (type === 'cout') txt = pr(d.E) ? 'C’est l’énergie en kWh. Il reste à la multiplier par le prix du kWh.' : pr(d.vrai * 1000) ? 'La puissance doit être en kilowatts.' : 'Reprenez : énergie en kWh (kW × h), puis × 0,20 €.';
    else if (type === 'joule') txt = pr(d.R * d.I * d.s) ? 'L’intensité est au carré.' : pr(d.P) ? 'C’est la puissance en watts. Il reste à multiplier par la durée.' : 'Reprenez P = R × I², puis E = P × Δt.';
    else if (type === 'ligne') txt = pr(d.I) ? 'C’est l’intensité. Calculez maintenant r × I².' : pr(d.vrai * 1e6) ? 'Cette valeur est en watts : la réponse est demandée en mégawatts.' : 'Calculez I = frac(P|U), puis r × I², avec r = 0,1 Ω × longueur en km.';
    else if (d.cas === 'eta') txt = pr(d.eta) ? 'Donnez le résultat en pourcentage.' : pr(10000 / d.vrai) ? 'La fraction est à l’envers.' : 'Reprenez η = frac(utile|reçue), puis × 100.';
    else txt = pr(d.Pr / d.eta) ? 'La puissance utile est plus petite que la puissance reçue : multipliez par η.' : 'Reprenez : puissance utile = η × puissance reçue.';
    return { ok, lignes: [[ok, txt]] }; };
  const enonce = ({ type, d }, { champ }) => type === 'cout' ? <>Un appareil de puissance <strong>{M.entier(d.P)}{NB}W</strong> fonctionne pendant <strong>{d.h}{NB}h</strong>. Le kWh coûte 0,20{NB}€. Quel est le coût ?<div style={{ marginTop: 8 }}>Coût. {champ('v', '€')}</div></>
    : type === 'joule' ? <>Une résistance <strong>R = {d.R}{NB}Ω</strong> est parcourue par un courant <strong>I = {M.nb(d.I, 2)}{NB}A</strong> pendant <strong>Δt = {d.s}{NB}s</strong>. Quelle énergie cède-t-elle par effet Joule ?<div style={{ marginTop: 8 }}>Énergie E. {champ('v', 'J')}</div></>
      : type === 'ligne' ? <>Une ligne de <strong>{d.L}{NB}km</strong> (0,1{NB}Ω par km) transporte <strong>{d.P}{NB}MW</strong> sous <strong>{d.U}{NB}kV</strong>. Quelle puissance est perdue par effet Joule ?<div style={{ marginTop: 8 }}>Puissance perdue. {champ('v', 'MW')}</div></>
        : d.cas === 'eta' ? <>Un moteur reçoit <strong>{d.Pr}{NB}W</strong> et fournit <strong>{M.nb(d.Pu, 3)}{NB}W</strong> de puissance mécanique. Quel est son rendement ?<div style={{ marginTop: 8 }}>Rendement η. {champ('v', '%')}</div></>
          : <>Un moteur de rendement <strong>{Math.round(d.eta * 100)}{NB}%</strong> reçoit <strong>{d.Pr}{NB}W</strong>. Quelle puissance mécanique fournit-il ?<div style={{ marginTop: 8 }}>Puissance utile. {champ('v', 'W')}</div></>;
  const indiceDefi = ({ type }) => type === 'cout' ? <>Énergie en kWh = puissance en kW × durée en h.</> : type === 'joule' ? <>P = R × I², puis E = P × Δt.</> : type === 'ligne' ? <>{avecIndices('I = frac(P|U)')}, avec P en watts et U en volts, puis pertes = r × I².</> : <>Rendement = puissance utile divisée par puissance reçue.</>;
  const solution = ({ type, d }) => type === 'cout' ? <>E = {M.nb(d.P / 1000, 2)} × {d.h} = {M.nb(d.E, 3)}{NB}kWh ; coût = {M.nb(d.E, 3)} × 0,20 = <strong>{nbf(d.vrai, 2)}{NB}€</strong>.</>
    : type === 'joule' ? <>P = {d.R} × {M.nb(d.I, 2)}² = {M.nb(d.P, 3)}{NB}W ; E = {M.nb(d.P, 3)} × {d.s} = <strong>{M.nb(d.vrai, 3)}{NB}J</strong>.</>
      : type === 'ligne' ? <>I = {M.entier(d.I)}{NB}A ; r = {M.nb(d.r, 2)}{NB}Ω ; pertes = r × I² = <strong>{M.nb(d.vrai, 2)}{NB}MW</strong>.</>
        : d.cas === 'eta' ? <>{avecIndices(`η = frac(${M.nb(d.Pu, 3)}|${d.Pr})`)} = <strong>{Math.round(d.eta * 100)}{NB}%</strong>.</> : <>{M.nb(d.eta, 2)} × {d.Pr} = <strong>{M.nb(d.vrai, 3)}{NB}W</strong>.</>;
  const sceneDefi = () => { if (!defi) return null; const { type, d } = defi;
    if (type === 'cout') return <SceneMaison t={0} etroit={etroit} id={d.P >= 2000 ? 'bouilloire' : 'radiateur'} ligne1={`Δt = ${d.h}${NB}h`} ligne2="coût ?"/>;
    if (type === 'ligne') return <SceneLigne t={0} etroit={etroit} P={d.P} U={d.U} L={d.L} cacher/>;
    if (type === 'joule') return <SceneEau t={0} etroit={etroit} I={d.I} temps={null}/>;
    return <div style={styleBoite}><Flux recu={d.Pr} utile={d.Pu} nomR="reçue" nomP="perdue" txtR={`${d.Pr}${NB}W`} txtU={d.cas === 'eta' ? `${M.nb(d.Pu, 3)}${NB}W` : '?'} txtP="?"/></div>; };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Grandeurs</strong> : courant continu (au secteur, U et I sont des valeurs efficaces) ; les énergies et les puissances sont comptées positivement.</li>
    <li><strong>Appareils</strong> : puissances indicatives. <strong>Tarif</strong> : 0,20{NB}€ le kWh, sans abonnement.</li>
    <li><strong>Résistance</strong> : valeur constante, même quand elle chauffe.</li>
    <li><strong>Chauffage de l’eau</strong> : 0,20{NB}kg d’eau au départ à 20{NB}°C ; le récipient, la résistance et le thermomètre s’échauffent aussi, et un peu d’énergie part dans l’air.</li>
    <li><strong>Moteur</strong> : rendement supposé constant, égal à 65 % ; fils sans résistance.</li>
    <li><strong>Ligne</strong> : 0,1{NB}Ω par kilomètre, modèle très simplifié d’une ligne réelle.</li>
    <li><strong>Dessins</strong> non à l’échelle, mouvements accélérés.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleDebit/>
      <style>{`
        .pj2-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pj2-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .pj2-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .pj2-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .pj2-ex > *, .pj2-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Puissance, effet Joule et rendement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Combien d’énergie consomme un appareil, et où part celle qui est perdue ?</div>
      {!enExplore && <div className="pj2-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Quel appareil consomme en 1 h autant qu’une lampe LED en plusieurs jours ?</li>
          <li>Doublez l’intensité dans la résistance : la puissance double-t-elle ?</li>
          <li>Le rendement du moteur change-t-il avec la masse, dans ce modèle ? Et la durée ?</li>
          <li>Passez la ligne de 225 à 400 kV : par combien les pertes sont-elles divisées ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><FormuleE/><FormuleUI/><FormuleJ/><FormuleEta/></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
