import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, proche, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import { useHorloge } from "./Sti1ForcesScenes";
import * as M from "./debitChargesModele";
import { SceneFil, SceneSolution, SceneCompteur, SceneTelephone, GrapheCharge, StyleDebit } from "./DebitChargesScenes";
import { CarteMetal, CarteSolution, CarteDebit, CarteElectrons, CarteBatterie, FormuleI, FormuleN, FormuleT } from "./DebitChargesFiches";

// ====================================================
//  SIM 70 — COURANT ÉLECTRIQUE ET DÉBIT DE CHARGES (1G spécialité, « Aspects énergétiques des phénomènes électriques »).
//  Capacité visée (jamais affichée à l'élève) : relier intensité d'un courant continu et débit de charges.
//  Notations, par ordre d'apparition : I (A), Q (C, valeur absolue de la charge), Δt (s), N (sans unité), e (C). S (mm²) et v (mm/s) : exploration seulement.
//  Modèle et hypothèses : debitChargesModele.js.
// ====================================================
const NB = '\u00a0', SIM = 70, CLE = 'debit-guide-v2', nbf = M.nbf;
declarerDefis(SIM, [['charge', 'Calculer une charge'], ['electrons', 'Compter les électrons'], ['autonomie', 'Autonomie d’une batterie']]);
const TITRES = { charge: 'Charge et intensité', electrons: 'Nombre d’électrons', autonomie: 'Batterie' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} }, ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const champCss = { minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', display: 'block', marginTop: 3 };
const reduitMouvement = () => !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEPART = { ferme: null, sens: null, sel: null, t0: null, h0: null };
const DUREE_TEL = 5;                                                         // s d'animation pour vider la batterie
const txtE = <>1,60{NB}×{NB}10<sup>−19</sup>{NB}C</>;

export function SimulationDebitCharges() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(!enDefi, `${mode}-${guide.etape}`, 0.4), inst = Math.max(0.001, t);
  const [ouv, setOuv] = useState({});
  const depuis = (t0, D) => (t0 === null ? null : reduitMouvement() ? D : Math.min(D, t - t0));

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });                      // ce que l'élève a fait à l'étape affichée
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f }; });
  const ETAPES = [
    { id: 'fermer', titre: 'Regarder dans le fil',
      texte: <>Une pile, un interrupteur, une lampe. La loupe montre l’intérieur du fil de cuivre. Pour l’instant, l’interrupteur est ouvert : les petites billes bleues s’agitent sans avancer. Fermez-le et observez.</>,
      tache: { type: 'action', ok: enGuide && g.ferme === true, label: '👆 Fermer pour moi', faire: () => agir({ ferme: true }), consigne: 'Touchez l’interrupteur pour le fermer.' } },
    { id: 'porteurs', titre: 'Qui se déplace ?',
      texte: <>Les atomes de cuivre ont chacun libéré un électron : il reste des <strong>ions</strong> positifs, et des <strong>électrons libres</strong> négatifs. Un <strong>courant électrique</strong> est un déplacement d’ensemble de charges.</>,
      tache: { type: 'qcm', q: 'Dans le fil, quelles particules forment le courant ?', ordreFixe: true, bonne: 1,
        options: ['Les ions cuivre', 'Les électrons libres', 'Les ions et les électrons'],
        expl: 'Les ions restent à leur place. Les électrons libres avancent : ce sont les porteurs de charge du métal.', indice: 'Dans la loupe, suivez une bille bleue, puis une bille marron.' } },
    { id: 'inverser', titre: 'Deux sens opposés',
      texte: <>Par convention, le courant va de la borne <strong>+</strong> vers la borne <strong>−</strong> à l’extérieur de la pile (flèche orange). Les électrons, négatifs, sont attirés par la borne <strong>+</strong> : ils vont dans l’autre sens (flèche bleue).</>,
      tache: { type: 'action', ok: enGuide && g.sens === -1, label: '👆 Retourner la pile pour moi', faire: () => agir({ sens: -1 }), consigne: 'Touchez la pile pour la retourner, et regardez les deux flèches.' } },
    { id: 'saler', titre: 'Et dans l’eau ?',
      retenirTitre: 'Le courant dans un métal', retenir: <CarteMetal/>,
      texte: <>On remplace un morceau de fil par un bécher d’eau pure. La lampe est éteinte : presque rien ne peut transporter les charges. Le sel, lui, est formé d’ions sodium Na<sup>+</sup> et d’ions chlorure Cl<sup>−</sup>.</>,
      tache: { type: 'action', ok: enGuide && g.sel > 0, label: '👆 Saler pour moi', faire: () => agir({ sel: 2 }), consigne: 'Touchez la salière : que fait la lampe ?' } },
    { id: 'ions', titre: 'Les ions se croisent',
      texte: <>Dans une solution, les porteurs de charge sont les <strong>ions</strong>. Les positifs s’appellent des <strong>cations</strong>, les négatifs des <strong>anions</strong>. Dans les fils, ce sont toujours des électrons.</>,
      tache: { type: 'qcm', q: 'Vers quelle électrode vont les ions chlorure Cl⁻ ?', ordreFixe: true, bonne: 2,
        options: ['Celle de la borne −', 'Aucune : ils restent sur place', 'Celle de la borne +'],
        expl: 'Deux charges de signes opposés s’attirent : les anions vont vers la borne +, les cations vers la borne −.', indice: 'Un ion chlorure est négatif. Par quel signe est-il attiré ?' } },
    { id: 'compter', titre: 'Compter les charges',
      retenirTitre: 'Le courant dans une solution', retenir: <CarteSolution/>,
      texte: <>Un compteur mesure la <strong>charge Q</strong> qui traverse une <strong>section</strong> du fil, en <strong>coulombs</strong> (C). Sur ce dessin, chaque point représente un très grand nombre d’électrons, soit 0,5{NB}C en tout. L’interrupteur se ferme pendant 4{NB}s.</>,
      tache: { type: 'action', ok: enGuide && g.t0 !== null, label: '👆 Lancer le comptage pour moi', faire: () => agir({ t0: inst }), consigne: 'Touchez le bouton rouge et attendez la fin du comptage.' } },
    { id: 'intensite', titre: 'L’intensité, un débit',
      texte: <>Le compteur a mesuré <strong>Q = 6,0{NB}C</strong> pendant <strong>Δt = 4,0{NB}s</strong>. L’<strong>intensité I</strong>, en ampères (A), est la charge qui passe <strong>chaque seconde</strong> :<FormuleI/></>,
      tache: { type: 'num', carnet: false, q: 'Intensité I du courant', unite: 'A', vrai: 1.5, tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => ['Q = 6,0 C et Δt = 4,0 s.', 'I = frac(Q|Δt) = frac(6,0|4,0) = 1,5 A.'],
        pieges: [[24, 'Vous avez multiplié. La charge qui passe chaque seconde s’obtient en divisant Q par Δt.'], [4 / 6, 'La fraction est à l’envers : la charge est en haut, la durée en bas.']],
        expl: 'I = frac(6,0|4,0) = 1,5 A : il passe 1,5 C chaque seconde.', indice: 'En 4 secondes, il passe 6,0 C. Combien en une seule seconde ?' } },
    { id: 'charge', titre: 'Recharger un téléphone',
      retenirTitre: 'L’intensité, un débit de charges', retenir: <CarteDebit/>,
      texte: <>Un chargeur fournit un courant d’intensité <strong>I = 2,0{NB}A</strong> pendant <strong>Δt = 10{NB}min</strong>. On cherche la charge Q reçue par le téléphone. La relation devient <strong>Q = I × Δt</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Charge Q reçue', unite: 'C', vrai: 1200, tol: 0.02, affiche: v => M.entier(v),
        calcul: () => ['Conversion : Δt = 10 min = 10 × 60 = 600 s.', 'Q = I × Δt = 2,0 × 600 = 1 200 C.'],
        pieges: [[20, 'Vous avez utilisé la durée en minutes. Il faut des secondes : 10 min = 600 s.'], [300, 'Vous avez divisé la durée par l’intensité. Ici, on multiplie.'], [1 / 3, 'La durée doit être en secondes, pas en heures.']],
        expl: 'Q = 2,0 × 600 = 1 200 C.', indice: 'Commencez par convertir 10 min en secondes, puis multipliez par I.' } },
    { id: 'electrons', titre: 'Combien d’électrons ?',
      texte: <>Chaque électron porte la charge −e, avec <strong>e = {txtE}</strong> (charge élémentaire). Pour une charge Q, il en passe donc :<FormuleN/>Reprenons le comptage : <strong>Q = 6,0{NB}C</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Nombre N d’électrons (au clavier, 2×10¹⁸ s’écrit 2e18)', unite: '', vrai: 3.75e19, tol: 0.03, affiche: () => M.sci(3.75e19, 2),
        calcul: () => ['Q = 6,0 C et e = 1,60 × 10⁻¹⁹ C.', 'N = frac(Q|e) = frac(6,0|1,60 × 10⁻¹⁹) ≈ 3,8 × 10¹⁹.'],
        pieges: [[6 * 1.6e-19, 'Vous avez multiplié. On cherche combien de fois e est contenue dans Q : on divise.'], [1.6e-19 / 6, 'La fraction est à l’envers : Q est en haut, e en bas.'], [3.75e-19, 'Attention au signe de l’exposant : ce nombre d’électrons doit être immense.'], [3.75, 'Il manque la puissance de 10.']],
        expl: 'N = frac(6,0|1,60 × 10⁻¹⁹) ≈ 3,8 × 10¹⁹ électrons.', indice: 'À la calculatrice : 6,0 divisé par (1,60 × 10⁻¹⁹). Gardez les parenthèses.' } },
    { id: 'vitesse', titre: 'Des électrons très lents',
      retenirTitre: 'Compter les électrons', retenir: <CarteElectrons/>,
      texte: <>Suivez l’électron <strong>rose</strong>. En réalité, dans un fil de cuivre ordinaire parcouru par 1{NB}A, il avance de <strong>0,05{NB}mm par seconde</strong> environ : plus de cinq heures pour un mètre ! Pourtant, la lampe s’allume tout de suite.</>,
      tache: { type: 'qcm', q: 'Pourquoi la lampe s’allume-t-elle aussitôt ?', ordreFixe: true, bonne: 0,
        options: ['Les électrons du fil démarrent presque tous en même temps', 'Quelques électrons très rapides arrivent avant tous les autres', 'La lampe garde une réserve de courant qui sert au démarrage'],
        expl: 'Le circuit est déjà plein d’électrons libres. C’est la mise en mouvement qui se transmet très vite, pas chaque électron.', indice: 'Ouvrez et fermez l’interrupteur : les électrons étaient-ils déjà dans le fil avant ?' } },
    { id: 'capacite', titre: 'La réserve d’une batterie',
      texte: <>Sur une batterie, on lit <strong>4{'\u202f'}000{NB}mA·h</strong>. Cette <strong>capacité</strong> est une charge : celle qui passe avec un courant de 4{'\u202f'}000{NB}mA pendant 1{NB}h. Or 1{NB}mA·h, c’est 0,001{NB}A pendant 3{'\u202f'}600{NB}s, soit <strong>3,6{NB}C</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Charge Q de cette batterie, en coulombs', unite: 'C', vrai: 14400, tol: 0.02, affiche: v => M.entier(v),
        calcul: () => ['1 mA·h = 0,001 A × 3 600 s = 3,6 C.', 'Q = 4 000 × 3,6 = 14 400 C.'],
        pieges: [[4000 / 3.6, 'Vous avez divisé. Chaque mA·h apporte 3,6 C : on multiplie.'], [4000 * 3600, 'C’est 1 A·h qui vaut 3 600 C. Ici, l’unité est le mA·h.'], [4, 'Cette valeur est en A·h. Il reste à passer en coulombs.']],
        expl: 'Q = 4 000 × 3,6 = 14 400 C.', indice: 'Un mA·h vaut 3,6 C. Combien pour 4 000 mA·h ?' } },
    { id: 'autonomie', titre: 'Combien de temps tient-elle ?',
      texte: <>Le téléphone montre une vidéo : la batterie fournit <strong>I = 250{NB}mA</strong>. Elle contient toujours <strong>Q = 4{'\u202f'}000{NB}mA·h</strong>. Elle se vide pendant la durée :<FormuleT/>Avec Q en mA·h et I en mA, Δt est en heures.</>,
      tache: { type: 'num', carnet: false, q: 'Autonomie Δt', unite: 'h', vrai: 16, tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => ['Q = 4 000 mA·h et I = 250 mA.', 'Δt = frac(Q|I) = frac(4 000|250) = 16 h.'],
        pieges: [[0.0625, 'La fraction est à l’envers : la réserve Q est en haut, le courant I en bas.'], [57600, 'Cette durée est en secondes : la réponse est demandée en heures.'], [16000, 'Gardez I en milliampères, puisque Q est en milliampères-heures.']],
        expl: 'Δt = frac(4 000|250) = 16 h. Touchez l’horloge pour voir la batterie se vider.', indice: 'Si le courant était de 1 000 mA, la batterie tiendrait 4 h. Ici, il est plus faible.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'La capacité d’une batterie', retenir: <CarteBatterie/>,
      texte: <>Un courant est un déplacement d’ensemble de porteurs de charge : électrons dans un métal, ions dans une solution. Son <strong>intensité</strong> est la charge qui passe chaque seconde. À vous de faire vos propres mesures !</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const scenes = () => {
    const com = { t, etroit };
    if (idE === 'fermer') { const f = g.ferme ?? reussie; return <SceneFil {...com} ferme={f} on={{ inter: () => agir({ ferme: !f }) }} invite={f || reussie ? null : 'inter'}/>; }
    if (idE === 'porteurs') return <SceneFil {...com} ferme={g.ferme ?? true} on={{ inter: () => agir({ ferme: !(g.ferme ?? true) }) }}/>;
    if (idE === 'inverser') { const s = g.sens ?? (reussie ? -1 : 1); return <SceneFil {...com} ferme sens={s} sensVisibles on={{ pile: () => agir({ sens: -s }) }} invite={g.sens === null && !reussie ? 'pile' : null}/>; }
    if (idE === 'saler') { const n = g.sel ?? (reussie ? 2 : 0); return <SceneSolution {...com} pincees={n} on={{ sel: () => agir({ sel: Math.min(3, n + 1) }) }} invite={n ? null : 'sel'}/>; }
    if (idE === 'ions') return <SceneSolution {...com} pincees={2} noms={reussie}/>;
    if (idE === 'compter') return <SceneCompteur {...com} I={1.5} D={4} s={g.t0 === null ? (reussie ? 4 : null) : depuis(g.t0, 4)} lancer={() => agir({ t0: inst })} invite={g.t0 === null && !reussie}/>;
    if (idE === 'intensite' || idE === 'electrons') return <SceneCompteur {...com} I={1.5} D={4} s={4}/>;
    if (idE === 'charge') return <SceneCompteur {...com} I={1} D={1e6} s={t} comptes={false} txtT={`10${NB}min`} txtQ={reussie ? `1${'\u202f'}200${NB}C` : 'Q = ?'}/>;
    if (idE === 'vitesse') return <SceneFil {...com} ferme={g.ferme ?? true} repere on={{ inter: () => agir({ ferme: !(g.ferme ?? true) }) }} note={['mouvement', 'très accéléré']}/>;
    if (idE === 'capacite') return <SceneTelephone {...com} mAh={4000} use="veille"/>;
    const h = g.h0 === null ? 0 : 16 * (depuis(g.h0, DUREE_TEL) / DUREE_TEL);
    return <SceneTelephone {...com} mAh={4000} use="video" h={h} T={16} txtI={`${idE === 'autonomie' ? 'I = 250' : '250'}${NB}mA`} txtH={reussie || idE === 'bilan' ? `${nbf(h, 0)}${NB}h` : null} lancer={reussie || idE === 'bilan' ? () => agir({ h0: inst }) : null} invite={(reussie || idE === 'bilan') && g.h0 === null}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'compter', I: 1.5, D: 6, t0: null, runs: [], ferme: false, sens: 1, If: 1, S: 1.5, sel: 0, ss: 1, mAh: 4000, use: 'video', h0: null, touche: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...f }));
  const sX = depuis(x.t0, x.D), fini = sX !== null && sX >= x.D, u = M.usage(x.use), Tx = M.autonomie(x.mAh, u.mA), hx = x.h0 === null ? 0 : Tx * depuis(x.h0, DUREE_TEL) / DUREE_TEL, Qx = x.I * x.D;
  const lancerX = () => setX(o => { const der = o.runs[o.runs.length - 1], garde = o.runs.filter(r => r.I !== o.I).slice(-3); return { ...o, touche: true, t0: inst, runs: [...garde, { I: o.I, D: o.D, n: der ? der.n + 1 : 0 }] }; });
  const courbes = x.runs.map((r, i) => ({ ...r, t: i === x.runs.length - 1 && sX !== null ? sX : r.D }));
  const select = (label, val, f, options) => <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{label}<select value={val} onChange={ev => f(ev.target.value)} style={champCss}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={!!ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const boite = { ...styleBoite, display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }, lect = { fontSize: 14, color: KIT.txt, lineHeight: 1.65 };
  const v = M.vitesseMmS(x.If, x.S);
  const EXP = {
    compter: () => [<>
      <SceneCompteur t={t} etroit={etroit} I={x.I} D={x.D} s={sX} lancer={lancerX} invite={!x.touche}/>
      {phrase('Lancez un comptage, changez l’intensité, puis recommencez : les droites s’ajoutent.')}</>,
    <div key="c" style={boite}>
      <Curseur nom="Intensité I" val={x.I} min={0.5} max={3} pas={0.5} set={w => majX({ I: w, t0: null })} fmt={w => nbf(w, 1)} unite=" A"/>
      <Curseur nom="Durée Δt" val={x.D} min={2} max={10} pas={2} set={w => majX({ D: w, t0: null })} unite=" s"/>
      <div><GrapheCharge courbes={courbes} D={x.D}/></div>
      <div style={lect}>{fini ? <>En {x.D}{NB}s, il est passé <strong>{nbf(Qx, 1)}{NB}C</strong>, soit <strong>{M.sci(M.electrons(Qx))}</strong> électrons.</> : 'La pente de chaque droite est la charge qui passe chaque seconde : c’est l’intensité.'}</div>
      {x.runs.length > 0 && <button type="button" onClick={() => majX({ runs: [], t0: null })} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Effacer les droites</button>}</div>],
    fil: () => [<>
      <SceneFil t={t} etroit={etroit} ferme={x.ferme} sens={x.sens} I={x.If} S={x.S} sensVisibles on={{ inter: () => majX({ ferme: !x.ferme }), pile: () => majX({ sens: -x.sens }) }} invite={x.touche ? null : 'inter'}/>
      {phrase('Touchez l’interrupteur ou la pile. Changez ensuite la section du fil.')}</>,
    <div key="f" style={boite}>
      <Curseur nom="Intensité I" val={x.If} min={0.5} max={3} pas={0.5} set={w => majX({ If: w })} fmt={w => nbf(w, 1)} unite=" A"/>
      <Curseur nom="Section du fil S" val={x.S} min={0.5} max={2} pas={0.5} set={w => majX({ S: w })} fmt={w => nbf(w, 1)} unite=" mm²"/>
      <div style={lect}>{x.ferme ? <>Vitesse réelle des électrons : environ <strong>{M.nb(v, 2)}{NB}mm/s</strong>. Il leur faut <strong>{M.nb(1000 / v / 3600, 2)}{NB}h</strong> pour avancer d’un mètre.</> : 'Interrupteur ouvert : les électrons s’agitent, mais n’avancent pas.'}</div>
      <div style={{ ...lect, color: KIT.txt2 }}>Dans un fil plus fin, il y a moins d’électrons côte à côte : pour la même intensité, ils doivent avancer plus vite.</div></div>],
    solution: () => [<>
      <SceneSolution t={t} etroit={etroit} pincees={x.sel} sens={x.ss} noms on={{ sel: () => majX({ sel: Math.min(3, x.sel + 1) }) }} invite={x.touche ? null : 'sel'}/>
      {phrase('Touchez la salière plusieurs fois, puis inversez le générateur.')}</>,
    <div key="s" style={boite}>
      <button type="button" onClick={() => majX({ ss: -x.ss })} style={{ ...styleBouton(true, '#0369a1'), minHeight: 44 }}><Pic n="refresh"/>Inverser le générateur</button>
      <button type="button" disabled={!x.sel} onClick={() => majX({ sel: 0 })} style={{ ...styleBouton(false), minHeight: 44, opacity: x.sel ? 1 : 0.5 }}>Remettre de l’eau pure</button>
      <div style={lect}>{['L’eau pure contient très peu d’ions : la lampe reste éteinte.', 'Quelques ions transportent un courant faible.', 'Plus d’ions : le courant augmente.', 'Beaucoup d’ions : la lampe brille fort.'][x.sel]} {x.sel > 0 && 'Cations et anions vont en sens opposés, mais leurs effets s’ajoutent : tous participent au courant.'}</div></div>],
    batterie: () => [<>
      <SceneTelephone t={t} etroit={etroit} mAh={x.mAh} use={x.use} h={hx} T={Tx} txtI={`${u.mA}${NB}mA`} txtH={`${hx > 0 && Tx < 20 ? nbf(hx, 1) : nbf(hx, 0)}${NB}h`} lancer={() => majX({ h0: inst })} invite={!x.touche}/>
      {phrase('Choisissez une activité, prévoyez l’autonomie, puis touchez l’horloge.')}</>,
    <div key="b" style={boite}>
      {select('Activité', x.use, w => majX({ use: w, h0: null }), M.USAGES.map(q => [q.id, `${q.nom} (${q.mA} mA)`]))}
      <Curseur nom="Capacité de la batterie" val={x.mAh} min={1000} max={6000} pas={500} set={w => majX({ mAh: w, h0: null })} fmt={M.entier} unite=" mA·h"/>
      <div style={lect}>Réserve de charge : <strong>{M.entier(M.coulombs(x.mAh))}{NB}C</strong>.<br/>{x.h0 !== null && hx >= Tx * 0.999 ? <>Batterie vide au bout de <strong>{M.nb(Tx, 2)}{NB}h</strong>{Tx > 48 && <>, soit environ {M.nb(Tx / 24, 2)} jours</>}.</> : 'Combien d’heures tiendra-t-elle ?'}</div><FormuleT/></div>],
  };
  const exploration = () => { const [a, b] = EXP[x.exp](); return <>
    <div style={{ maxWidth: 1100, margin: '0 auto 12px' }}><Seg label="Expérience" valeur={x.exp} onChange={w => setX(o => ({ ...o, exp: w, touche: false }))} options={[['compter', 'compter les charges'], ['fil', 'dans un fil'], ['solution', 'dans une solution'], ['batterie', 'une batterie']]}/></div>
    <div className="dc2-ex"><div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{a}</div><div>{b}</div></div></>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(o => { const prec = o && o.type === type ? o.d : null, d = { charge: M.tirerCharge, electrons: M.tirerElectrons, autonomie: M.tirerAutonomie }[type](prec); return { type, d, reps: {}, verifie: false, solution: false }; });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('charge'); };
  const amp = I => `${M.nb(I, 2)}${NB}A`;
  const evaluer = ({ type, d, reps }) => { const r = lireNombre(reps.v), ok = Number.isFinite(r) && proche(r, d.vrai, 0.05), pr = q => proche(r, q, 0.05); let txt;
    if (ok) txt = 'Réponse correcte.'; else if (!Number.isFinite(r)) txt = 'Entrez un nombre.';
    else if (type === 'charge' && d.cas === 'Q') txt = pr(d.I * d.min) ? 'La durée doit être en secondes, pas en minutes.' : pr(d.min * 60 / d.I) || pr(d.I / d.min / 60) ? 'Pour une charge, on multiplie l’intensité par la durée.' : 'Reprenez Q = I × Δt, avec Δt en secondes.';
    else if (type === 'charge') txt = pr(d.Q / d.min) ? 'La durée doit être en secondes, pas en minutes.' : pr(d.min * 60 / d.Q) ? 'La fraction est à l’envers : la charge est en haut.' : pr(d.Q * d.min * 60) ? 'Pour une intensité, on divise la charge par la durée.' : 'Reprenez I = frac(Q|Δt), avec Δt en secondes.';
    else if (type === 'electrons') txt = pr(d.Q) ? 'C’est la charge Q en coulombs. Il reste à la diviser par e.' : pr(d.I / M.E) ? 'C’est le nombre d’électrons pour une seule seconde. Calculez d’abord Q.' : pr(d.Q * M.E) ? 'On cherche combien de fois e est contenue dans Q : on divise.' : 'Calculez Q = I × Δt, puis N = frac(Q|e).';
    else if (d.cas === 'C') txt = pr(d.mAh / 3.6) ? 'Chaque mA·h apporte 3,6 C : on multiplie.' : pr(d.mAh * 3600) ? 'C’est 1 A·h qui vaut 3 600 C, pas 1 mA·h.' : 'Reprenez : 1 mA·h = 3,6 C.';
    else txt = pr(d.mA / d.mAh) ? 'La fraction est à l’envers : la capacité est en haut.' : pr(d.mAh * d.mA) ? 'Pour une durée, on divise la capacité par le courant.' : pr(d.vrai * 3600) ? 'Cette durée est en secondes : la réponse est demandée en heures.' : 'Reprenez Δt = frac(Q|I), avec Q en mA·h et I en mA.';
    return { ok, lignes: [[ok, txt]] }; };
  const enonce = ({ type, d }, { champ }) => type === 'charge' && d.cas === 'Q' ? <>Un courant d’intensité <strong>I = {amp(d.I)}</strong> circule pendant <strong>Δt = {d.min}{NB}min</strong>. Quelle charge a traversé une section du fil ?<div style={{ marginTop: 8 }}>Charge Q. {champ('v', 'C')}</div></>
    : type === 'charge' ? <>Une charge <strong>Q = {M.entier(d.Q)}{NB}C</strong> traverse une section du fil en <strong>Δt = {d.min}{NB}min</strong>. Quelle est l’intensité du courant ?<div style={{ marginTop: 8 }}>Intensité I. {champ('v', 'A')}</div></>
      : type === 'electrons' ? <>Un courant d’intensité <strong>I = {amp(d.I)}</strong> circule pendant <strong>Δt = {d.dt}{NB}s</strong>. Combien d’électrons ont traversé une section du fil ? On donne e = {txtE}.<div style={{ marginTop: 8 }}>Nombre N (2 × 10<sup>18</sup> s’écrit 2e18). {champ('v', '')}</div></>
        : d.cas === 'C' ? <>Une batterie a une capacité de <strong>{M.entier(d.mAh)}{NB}mA·h</strong>. Quelle charge contient-elle, en coulombs ?<div style={{ marginTop: 8 }}>Charge Q. {champ('v', 'C')}</div></>
          : <>Une batterie de <strong>{M.entier(d.mAh)}{NB}mA·h</strong> fournit un courant constant <strong>I = {d.mA}{NB}mA</strong>. Combien de temps tient-elle ?<div style={{ marginTop: 8 }}>Autonomie Δt. {champ('v', 'h')}</div></>;
  const indiceDefi = ({ type, d }) => type === 'charge' ? (d.cas === 'Q' ? <>Q = I × Δt, avec Δt en secondes : 1{NB}min = 60{NB}s.</> : <>{avecIndices('I = frac(Q|Δt)')} avec Δt en secondes : 1{NB}min = 60{NB}s.</>)
    : type === 'electrons' ? <>Deux étapes : la charge Q = I × Δt, puis {avecIndices('N = frac(Q|e)')}.</> : d.cas === 'C' ? <>1{NB}mA·h = 0,001{NB}A × 3{'\u202f'}600{NB}s = 3,6{NB}C.</> : <>{avecIndices('Δt = frac(Q|I)')} avec Q en mA·h et I en mA : le résultat est en heures.</>;
  const solution = ({ type, d }) => type === 'charge' ? <>Δt = {d.min} × 60 = {M.entier(d.min * 60)}{NB}s. {d.cas === 'Q' ? <>Q = {M.nb(d.I, 2)} × {M.entier(d.min * 60)} = <strong>{M.entier(d.Q)}{NB}C</strong>.</> : <>{avecIndices(`I = frac(${M.entier(d.Q)}|${M.entier(d.min * 60)})`)} = <strong>{amp(d.I)}</strong>.</>}</>
    : type === 'electrons' ? <>Q = {M.nb(d.I, 2)} × {d.dt} = {M.nb(d.Q, 2)}{NB}C. {avecIndices(`N = frac(${M.nb(d.Q, 2)}|1,60 × 10⁻¹⁹)`)} ≈ <strong>{M.sci(d.vrai)}</strong> électrons ({M.saisie(d.vrai)} au clavier).</>
      : d.cas === 'C' ? <>Q = {M.entier(d.mAh)} × 3,6 = <strong>{M.entier(d.vrai)}{NB}C</strong>.</> : <>{avecIndices(`Δt = frac(${M.entier(d.mAh)}|${d.mA})`)} = <strong>{M.nb(d.vrai, d.vrai >= 100 ? 3 : 2)}{NB}h</strong>.</>;
  const sceneDefi = () => { if (!defi) return null; const { type, d } = defi;
    if (type === 'autonomie') return <SceneTelephone t={0} etroit={etroit} mAh={d.mAh} use="video" txtI={d.cas === 'h' ? `${d.mA}${NB}mA` : null}/>;
    return <SceneCompteur t={0} etroit={etroit} I={1} D={1e6} s={0.25} comptes={false} txtT={type === 'charge' ? `${d.min}${NB}min` : `${d.dt}${NB}s`} txtQ={type === 'charge' && d.cas === 'I' ? `${M.entier(d.Q)}${NB}C` : 'Q = ?'}/>; };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Courant continu</strong> : l’intensité ne varie pas dans le temps et elle est la même dans toute la boucle.</li>
    <li><strong>Électrons libres</strong> : on compte un électron libre par atome de cuivre, soit 8,5{NB}×{NB}10<sup>28</sup> par mètre cube.</li>
    <li><strong>Mouvements dessinés</strong> : particules grossies et peu nombreuses, agitation ralentie, déplacement d’ensemble très accéléré.</li>
    <li><strong>Solution</strong> : tous les ions ont ici la même vitesse. Les transformations chimiques aux électrodes ne sont pas montrées. L’eau pure contient en réalité quelques ions, trop peu pour allumer la lampe.</li>
    <li><strong>Batterie</strong> : elle fournit un courant constant et se vide entièrement. En pratique, l’autonomie est un peu plus courte.</li>
    <li><strong>Courants du téléphone</strong> : valeurs choisies pour l’exercice ; elles changent beaucoup d’un appareil à l’autre.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleDebit/>
      <style>{`
        .dc2-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .dc2-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .dc2-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .dc2-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .dc2-ex > *, .dc2-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Courant électrique et débit de charges</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Qu’est-ce qui circule dans un fil ou dans une solution, et que mesure un ampèremètre ?</div>
      {!enExplore && <div className="dc2-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Doublez l’intensité : que devient la pente de la droite ?</li>
          <li>Trouvez deux réglages différents qui font passer la même charge.</li>
          <li>Pour la même intensité, les électrons vont-ils plus vite dans un fil fin ou dans un fil épais ?</li>
          <li>Inversez le générateur du bécher : la lampe s’éteint-elle ? Que font les ions ?</li>
          <li>Quelle activité vide la batterie quatre fois plus vite qu’une autre ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Porteurs de charge : électrons libres dans un métal, ions dans une solution.</li><li>L’intensité est la charge qui traverse une section du circuit chaque seconde.</li><li>1{NB}mA·h = 3,6{NB}C.</li></ul><FormuleI/></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
