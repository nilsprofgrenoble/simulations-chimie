import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./rfcModele";
import { SceneRfc } from "./RfcScene";
import { SvgAbbeCarte, SvgEtalonnageCarte, SvgIncertitudeCCarte } from "./RfcSchemas";
import { SvgCompatibiliteCarte } from "./IndSchemas";
import { Chips, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 336 — « Réfractométrie : indice et concentration » (terminale STL, SPCL, Ondes, séquence 7 : des ondes pour mesurer).
//  Une idée : doser une solution de chlorure de sodium avec un réfractomètre d’Abbe : la limite clair / sombre repère l’angle limite (donc l’indice), la droite d’étalonnage n = a·c + b donne c,
//  et l’incertitude de lecture (type B) et de répétabilité (type A) se propage à la concentration : u(c) = u(n) / a ; comparaison à une valeur de référence par le score z.
//  Capacités visées (jamais affichées à l’élève) : mesurer un indice avec un réfractomètre ; étalonner et déterminer une concentration ; évaluer et propager des incertitudes de type A et B ; comparer à une valeur de référence.
//  Modèle : rfcModele.js (réutilise zScore de indModele.js, sans le modifier). Suite des sims 334 et 335.
// ====================================================
const ROUGE = '#be123c';
const SIM_ID = 336, CLE_GUIDE = 'rfc-guide-v1';
declarerDefis(SIM_ID, [['dosage', 'Doser un échantillon de concentration inconnue au réfractomètre, avec son incertitude'], ['conforme', 'Une solution est-elle conforme à son étiquette ?']]);
const IDS = ['principe', 'lecture', 'pente', 'conc', 'typeb', 'uc', 'repet', 'combine', 'ref', 'domaine', 'temp', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const sg2 = x => Number(x.toPrecision(2)).toString().replace('.', ',');
const N_ECH = 1.3400;                              // indice de l’échantillon des étapes guidées (lecture exacte sur une graduation)
const C_ECH = M.concentration(N_ECH), UB = M.uB(), UC_B = M.uConc(UB);
const SERIE = [1.3400, 1.3405, 1.3395, 1.3400, 1.3400];
const MOY = SERIE.reduce((a, b) => a + b, 0) / SERIE.length, S = Math.sqrt(SERIE.reduce((a, x) => a + (x - MOY) ** 2, 0) / (SERIE.length - 1)), UA = M.uA(S, SERIE.length);
const U_N = M.uComb(UA, UB), UC_TOT = M.uConc(U_N);
const C_REF = 50.0, U_REF = 0.5, Z_REF = M.zScore(C_ECH, UC_TOT, C_REF, U_REF);
const A4 = M.A * 1e4;
const DEF = {
  principe: { abbe: true, bouton: true },
  lecture: { abbe: true, bouton: true },
  pente: { graphe: true },
  conc: { graphe: true, marq: true },
  typeb: { abbe: true },
  uc: { graphe: true, marq: true },
  repet: { abbe: true },
  combine: { abbe: true },
  ref: { abbe: true },
  domaine: { graphe: true, ext: true },
  temp: { abbe: true, tempo: true },
  fin: { graphe: true, marq: true },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

// Graphique d’étalonnage : indice n en fonction de la concentration c
function GrapheEtalon({ marq = null, ext = false, etroit = false, aria }) {
  const W = etroit ? 420 : 560, H = etroit ? 300 : 340, x0 = 66, x1 = W - 22, y0 = H - 48, y1 = 24, cMax = 120, nMin = 1.3300, nMax = 1.3540;
  const X = c => x0 + (c / cMax) * (x1 - x0), Y = n => y0 - ((n - nMin) / (nMax - nMin)) * (y0 - y1), fs = etroit ? 12.5 : 13;
  const cs = [0, 20, 40, 60, 80, 100], ns = [1.330, 1.334, 1.338, 1.342, 1.346, 1.350, 1.354];
  return (
    <svg role="img" aria-label={aria} viewBox={`0 0 ${W} ${H}`} className="xa-svg" style={{ maxWidth: etroit ? 460 : 620, background: '#f8fafc', borderRadius: 12 }}>
      <rect x={X(0)} y={y1} width={X(100) - X(0)} height={y0 - y1} fill="#16a34a" opacity="0.07"/>
      <text x={X(50)} y={y1 + 14} textAnchor="middle" fontSize={fs} fontWeight="800" fill="#15803d">domaine étalonné</text>
      {ns.map(n => <g key={n}><line x1={x0} x2={x1} y1={Y(n)} y2={Y(n)} stroke="#e2e8f0"/><text x={x0 - 8} y={Y(n) + 4} textAnchor="end" fontSize={fs - 1} fill="#475569">{n.toFixed(3).replace('.', ',')}</text></g>)}
      {cs.map(c => <g key={c}><line x1={X(c)} x2={X(c)} y1={y0} y2={y0 + 5} stroke="#334155"/><text x={X(c)} y={y0 + 20} textAnchor="middle" fontSize={fs} fill="#475569">{c}</text></g>)}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke="#334155" strokeWidth="1.8"/><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#334155" strokeWidth="1.8"/>
      <text x={(x0 + x1) / 2} y={H - 8} textAnchor="middle" fontSize={fs + 1} fontWeight="800" fill="#334155">concentration c (g/L)</text>
      <text x={14} y={y1 + 4} fontSize={fs + 1} fontWeight="800" fill="#334155">n</text>
      <line x1={X(0)} y1={Y(M.nSol(0))} x2={X(100)} y2={Y(M.nSol(100))} stroke="#1d4ed8" strokeWidth="2.4"/>
      {ext && <line x1={X(100)} y1={Y(M.nSol(100))} x2={X(120)} y2={Y(M.nSol(120))} stroke="#1d4ed8" strokeWidth="2" strokeDasharray="5 5"/>}
      {M.ETALONS.map(e => <circle key={e.c} cx={X(e.c)} cy={Y(e.n)} r={etroit ? 5 : 5.5} fill="#c2410c" stroke="#fff" strokeWidth="1.5"/>)}
      {marq && <g>
        <line x1={x0} x2={X(marq[0])} y1={Y(marq[1])} y2={Y(marq[1])} stroke="#be123c" strokeWidth="1.6" strokeDasharray="5 4"/><line x1={X(marq[0])} x2={X(marq[0])} y1={Y(marq[1])} y2={y0} stroke="#be123c" strokeWidth="1.6" strokeDasharray="5 4"/>
        <circle cx={X(marq[0])} cy={Y(marq[1])} r="7" fill="#be123c" stroke="#fff" strokeWidth="2"/>
      </g>}
    </svg>);
}

// Panneau de scène partagé par le parcours guidé et l’exploration
function PanneauRfc({ cfg, complet = false }) {
  const [nb, setNb] = useState(complet ? N_ECH : (cfg.bouton ? N_ECH + 0.0016 : N_ECH)), [cEch, setCEch] = useState(Math.round(C_ECH)), [T, setT] = useState(cfg.tempo ? 25 : 20);
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const nVrai = complet ? M.nSol(cEch, T) : (cfg.tempo ? M.nSol(C_ECH, T) : N_ECH);
  const libre = complet || cfg.bouton, nBout = libre ? nb : M.lireN(nVrai, 1e-4);
  const nLu = M.lireN(nBout), cDed = M.concentration(nLu), cVrai = complet ? cEch : C_ECH, aligne = Math.abs(nBout - nVrai) < 0.00012;
  const items = [];
  if (complet || cfg.tempo) { items.push(['Indice lu', nLu.toFixed(4).replace('.', ','), '#0f172a']); items.push(['Concentration déduite (étalonnage à 20 °C)', `${nbs(cDed, 1)}${NB}g/L`, aligne ? '#0369a1' : '#94a3b8']); items.push(['Concentration réelle', `${nbs(cVrai, 1)}${NB}g/L`, '#475569']); if (complet) items.push(['Incertitude u(c) de lecture', `${nbs(M.uConc(M.uB()), 1)}${NB}g/L`, ROUGE]); }
  const aria = `Champ de vision d’un réfractomètre : une zone claire en haut et une zone sombre en bas, séparées par une limite. L’échelle de lecture indique n = ${nbs(nLu, 4)}. ${aligne ? 'La limite est sur le réticule.' : 'La limite n’est pas sur le réticule.'}`;
  const marqPt = (cfg.marq || cfg.ext) ? (cfg.ext ? [115, M.nSol(115)] : [cDed, nLu]) : null;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {cfg.abbe && <SceneRfc nVrai={nVrai} nBouton={nBout} onBouton={libre ? setNb : null} etroit={etroit} T={T} aria={aria}/>}
      {cfg.graphe && <div style={{ marginTop: cfg.abbe ? 10 : 0 }}><GrapheEtalon marq={marqPt} ext={cfg.ext} etroit={etroit} aria={`Courbe d’étalonnage : indice n en fonction de la concentration c, six points alignés de 0 à 100 g/L${cfg.ext ? ', droite prolongée en pointillés au-delà de 100 g/L' : ''}.`}/></div>}
      {libre && cfg.abbe && <div style={{ marginTop: 10, maxWidth: 520 }}><Curseur id="rfc-b" label="Bouton de réglage : indice lu" min={Math.round((nVrai - 0.0038) * 1e4) / 1e4} max={Math.round((nVrai + 0.0038) * 1e4) / 1e4} step={0.0001} val={nb} onChange={setNb} fmt={x => x.toFixed(4).replace('.', ',')}/></div>}
      {complet && <div style={{ marginTop: 6, maxWidth: 520 }}><Curseur id="rfc-c" label="Concentration de l’échantillon" min={0} max={100} step={1} val={cEch} onChange={x => { setCEch(x); setNb(Math.round(M.nSol(x, T) * 1e4) / 1e4); }} fmt={x => `${x} g/L`}/></div>}
      {(complet || cfg.tempo) && <div style={{ marginTop: 6, maxWidth: 520 }}><Curseur id="rfc-t" label="Température du prisme (étalonnage à 20 °C)" min={15} max={30} step={1} val={T} onChange={x => { setT(x); if (complet) setNb(Math.round(M.nSol(cEch, x) * 1e4) / 1e4); }} fmt={x => `${x} °C`}/></div>}
      {libre && cfg.abbe && <div style={{ marginTop: 8 }}><button type="button" onClick={() => setNb(Math.round(nVrai * 1e4) / 1e4)} style={styleBouton(false)}><Pic n="target"/>Régler automatiquement</button></div>}
      {items.length > 0 && <Chips items={items}/>}
      {complet && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{aligne ? `Limite sur le réticule : n = ${nbs(nLu, 4)}, soit c ≈ ${nbs(cDed, 1)} g/L.${T !== 20 ? ` La température du prisme (${T} °C) décale l’indice : la concentration déduite est ${T > 20 ? 'sous-estimée' : 'surestimée'} (erreur systématique).` : ''}` : 'Faites glisser le champ (ou le curseur) jusqu’à amener la limite clair / sombre sur le réticule rouge.'}</div>}
    </div>);
}

// ---------- défis ----------
function ScenesDefi({ n, nb, setNb, aria }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneRfc nVrai={n} nBouton={nb} onBouton={setNb} etroit={etroit} aria={aria} pointe={false}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="rfc-bd" label="Bouton de réglage : indice lu" min={1.32} max={1.38} step={0.0001} val={nb} onChange={setNb} fmt={x => x.toFixed(4).replace('.', ',')}/></div>
    </div>);
}

export function SimulationRfc() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('dosage');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const tabEt = M.ETALONS.map(e => `${e.c}${NB}g/L : ${nbs(e.n, 4)}`).join(' ; ');

  const ETAPES = [
    { id: 'principe', titre: 'La limite entre zone claire et zone sombre',
      texte: <>Un <strong>réfractomètre</strong> mesure l’indice d’une goutte déposée sur un prisme. La lumière arrive sur l’échantillon <strong>en incidence rasante</strong> : elle ne peut entrer dans le prisme que sous un angle inférieur à un <strong>angle limite</strong>. Dans l’oculaire, on voit donc une <strong>zone claire</strong> et une <strong>zone sombre</strong>. <strong>Faites glisser le champ</strong> (ou le curseur) : la limite se déplace.</>,
      tache: { type: 'qcm', q: 'À quoi correspond la limite entre la zone claire et la zone sombre ?', options: ['au rayon réfracté le plus incliné : l’angle limite de réfraction', 'au centre du faisceau lumineux envoyé par la source', 'à la frontière entre l’échantillon et le prisme', 'à la zone où la lumière est totalement absorbée'], bonne: 0,
        expl: 'Aucun rayon ne pénètre dans le prisme au-delà de l’angle limite : la limite clair / sombre repère cet angle, qui dépend de l’indice de l’échantillon. C’est la même idée que la réflexion totale vue avec l’hémicylindre.', indice: 'Pensez à l’angle limite du rayon réfracté : au-delà, aucun rayon n’entre dans le prisme.' } },
    { id: 'lecture', titre: 'Lire l’indice sur l’échelle',
      texte: <>L’angle limite dépend de l’indice n de l’échantillon, et l’échelle de l’appareil est <strong>graduée directement en indice</strong>. On tourne le bouton jusqu’à ce que la <strong>limite clair / sombre passe par le centre du réticule</strong> (croix rouge) : on lit alors n en face du trait rouge, au pas de <strong>0,0005</strong>.</>,
      tache: { type: 'num', q: 'Réglez la limite sur le réticule, puis donnez l’indice n lu. (4 chiffres après la virgule)', unite: '', vrai: N_ECH, tol: 0.0005, affiche: v => nbs(v, 4), cs: 5, carnet: false,
        calcul: () => ['On amène la limite sur le réticule avec le bouton (ou « Régler automatiquement »).', `On lit alors n = ${nbs(N_ECH, 4)}.`],
        pieges: [[N_ECH + 0.0016, 'La limite n’est pas encore sur le réticule : réglez d’abord la lecture.']],
        expl: `Avec la limite sur le réticule, l’échelle indique n = ${nbs(N_ECH, 4)}.`, indice: 'Faites glisser le champ vers le haut ou le bas jusqu’à ce que la limite passe par la croix rouge, puis lisez l’échelle.' } },
    { id: 'pente', titre: 'Étalonner : la pente de la droite',
      retenirTitre: 'À retenir : le réfractomètre', retenir: <><SvgAbbeCarte/><ul style={ULS}>
        <li>La limite <strong>clair / sombre</strong> repère l’angle limite : sa position donne l’indice de l’échantillon.</li>
        <li>On la ramène sur le <strong>réticule</strong> avec le bouton, puis on lit n sur l’échelle.</li></ul></>,
      texte: <>On mesure l’indice de solutions de chlorure de sodium de concentration connue, à 20 °C : <strong>{tabEt}</strong>. Les points s’alignent sur une droite <strong>n = a·c + b</strong>, où b = <strong>{nbs(M.B, 4)}</strong> est l’indice de l’eau pure. La pente a se calcule avec deux points éloignés : <strong>20 g/L</strong> et <strong>100 g/L</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la pente a de la droite d’étalonnage, en 10⁻⁴ L/g ? (3 chiffres significatifs)', unite: '10⁻⁴ L/g', vrai: A4, tol: 0.02, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['a = frac(n₂ − n₁|c₂ − c₁) avec les deux points choisis.', `a = frac(${nbs(M.ETALONS[5].n, 4)} − ${nbs(M.ETALONS[1].n, 4)}|100 − 20) = ${nbs(A4, 2)} × 10⁻⁴ L/g.`],
        pieges: [[1 / A4, 'Vous avez inversé le quotient : la pente est frac(Δn|Δc), pas frac(Δc|Δn).'], [(M.ETALONS[5].n - M.ETALONS[1].n) / 100 * 1e4, 'Vous avez divisé par 100 au lieu de l’écart de concentration, 100 − 20 = 80.']],
        expl: `a = frac(${nbs(M.ETALONS[5].n, 4)} − ${nbs(M.ETALONS[1].n, 4)}|100 − 20) = ${nbs(A4, 2)} × 10⁻⁴ L/g.`, indice: 'a = frac(Δn|Δc) : écart d’indice entre les deux étalons divisé par l’écart de concentration.' } },
    { id: 'conc', titre: 'Déduire la concentration',
      texte: <>Un échantillon de concentration inconnue donne, avec la limite sur le réticule, <strong>n = {nbs(N_ECH, 4)}</strong>. Il suffit d’inverser la droite d’étalonnage : <strong>c = {avecIndices('frac(n − b|a)')}</strong>, avec b = {nbs(M.B, 4)} et a = {nbs(A4, 2)} × 10⁻⁴ L/g.</>,
      tache: { type: 'num', q: 'Quelle est la concentration c de l’échantillon, en g/L ? (3 chiffres significatifs)', unite: 'g/L', vrai: C_ECH, tol: 0.02, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['c = frac(n − b|a).', `c = frac(${nbs(N_ECH, 4)} − ${nbs(M.B, 4)}|${nbs(A4, 2)} × 10⁻⁴) = ${nbs(C_ECH, 1)} g/L.`],
        pieges: [[N_ECH / M.A, 'Vous avez oublié de retrancher b : la droite ne passe pas par l’origine.'], [(N_ECH - M.B) * M.A, 'Vous avez multiplié par la pente : il faut diviser n − b par a.']],
        expl: `c = frac(${nbs(N_ECH, 4)} − ${nbs(M.B, 4)}|${nbs(A4, 2)} × 10⁻⁴) = ${nbs(C_ECH, 1)} g/L.`, indice: 'Retranchez l’indice de l’eau pure, puis divisez par la pente (en L/g).' } },
    { id: 'typeb', titre: 'Incertitude de lecture sur n',
      retenirTitre: 'À retenir : étalonnage et dosage', retenir: <><SvgEtalonnageCarte/><ul style={ULS}>
        <li>Les solutions étalons donnent une droite <strong>n = a·c + b</strong> ; on en déduit <strong>c = {avecIndices('frac(n − b|a)')}</strong>.</li>
        <li>La relation n’est <strong>validée que dans la gamme étalonnée</strong>.</li></ul></>,
      texte: <>L’échelle est graduée tous les <strong>0,0005</strong>. On lit n à une <strong>demi-graduation</strong> près : a_lecture = <strong>0,00025</strong> (loi rectangulaire, incertitude de <strong>type B</strong>) : <strong>u(n) = {avecIndices('frac(a_lecture|√3)')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(n) sur la lecture, en 10⁻⁴ ? (2 chiffres significatifs)', unite: '10⁻⁴', vrai: UB * 1e4, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['u(n) = frac(demi-graduation|√3) avec demi-graduation = 0,00025.', `u(n) = frac(0,00025|1,732) = ${nbs(UB * 1e4, 2)} × 10⁻⁴.`],
        pieges: [[2.5, 'C’est la demi-graduation seule (2,5 × 10⁻⁴) : il faut la diviser par √3.'], [5 / Math.sqrt(3), 'Vous avez pris la graduation entière 0,0005 : la demi-graduation vaut 0,00025.']],
        expl: `u(n) = frac(0,00025|√3) = ${nbs(UB * 1e4, 2)} × 10⁻⁴.`, indice: 'La demi-graduation vaut 0,00025 ; on la divise par √3 (loi rectangulaire).' } },
    { id: 'uc', titre: 'Propager jusqu’à la concentration',
      texte: <>La concentration se déduit de n par <strong>c = {avecIndices('frac(n − b|a)')}</strong> : une erreur sur n se transmet divisée par la pente. Donc <strong>u(c) = {avecIndices('frac(u(n)|a)')}</strong>, avec u(n) = {nbs(UB * 1e4, 2)} × 10⁻⁴ et a = {nbs(A4, 2)} × 10⁻⁴ L/g.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(c), en g/L ? (2 chiffres significatifs)', unite: 'g/L', vrai: UC_B, tol: 0.04, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['u(c) = frac(u(n)|a).', `u(c) = frac(${nbs(UB * 1e4, 2)} × 10⁻⁴|${nbs(A4, 2)} × 10⁻⁴) = ${nbs(UC_B, 2)} g/L.`],
        pieges: [[UB * M.A, 'Vous avez multiplié u(n) par a : l’incertitude sur c est u(n) divisée par a.'], [UB * 1e4, 'Vous avez gardé le nombre 1,44 (en 10⁻⁴) sans diviser par la pente.']],
        expl: `u(c) = frac(${nbs(UB * 1e4, 2)} × 10⁻⁴|${nbs(A4, 2)} × 10⁻⁴) = ${nbs(UC_B, 2)} g/L.`, indice: 'Les deux nombres sont en 10⁻⁴ : leur quotient donne directement u(c) en g/L.' } },
    { id: 'repet', titre: 'Répéter la mesure : type A',
      texte: <>On dépose cinq fois le même échantillon et on lit n : <strong>{SERIE.map(x => nbs(x, 4)).join(' ; ')}</strong>. La moyenne est <strong>{nbs(MOY, 4)}</strong>, l’écart-type expérimental <strong>s = {nbs(S * 1e4, 2)} × 10⁻⁴</strong>. L’incertitude-type de la moyenne (<strong>type A</strong>) est <strong>u_A = {avecIndices('frac(s|√N)')}</strong>, avec N = 5.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u_A sur la moyenne, en 10⁻⁴ ? (2 chiffres significatifs)', unite: '10⁻⁴', vrai: UA * 1e4, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['u_A = frac(s|√N) avec N = 5.', `u_A = frac(${nbs(S * 1e4, 2)} × 10⁻⁴|2,236) = ${nbs(UA * 1e4, 2)} × 10⁻⁴.`],
        pieges: [[S * 1e4, 'C’est l’écart-type s : il faut le diviser par √N pour obtenir l’incertitude sur la moyenne.'], [S * 1e4 / 5, 'Vous avez divisé par N au lieu de √N.']],
        expl: `u_A = frac(${nbs(S * 1e4, 2)} × 10⁻⁴|√5) = ${nbs(UA * 1e4, 2)} × 10⁻⁴.`, indice: 'u_A = s divisé par la racine carrée de N, N étant le nombre de dépôts.' } },
    { id: 'combine', titre: 'Combiner les deux incertitudes',
      texte: <>Les deux composantes sont indépendantes : <strong>u(n) = √(u_A² + u_B²)</strong> avec u_A = {nbs(UA * 1e4, 2)} × 10⁻⁴ et u_B = {nbs(UB * 1e4, 2)} × 10⁻⁴. Puis <strong>u(c) = {avecIndices('frac(u(n)|a)')}</strong> avec a = {nbs(A4, 2)} × 10⁻⁴ L/g.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(c) sur la concentration, en g/L ? (2 chiffres significatifs)', unite: 'g/L', vrai: UC_TOT, tol: 0.04, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => [`u(n) = √(${nbs(UA * 1e4, 2)}² + ${nbs(UB * 1e4, 2)}²) × 10⁻⁴ = ${nbs(U_N * 1e4, 2)} × 10⁻⁴.`, `u(c) = frac(${nbs(U_N * 1e4, 2)} × 10⁻⁴|${nbs(A4, 2)} × 10⁻⁴) = ${nbs(UC_TOT, 2)} g/L.`],
        pieges: [[(UA + UB) / M.A, 'Vous avez additionné les incertitudes : on additionne leurs carrés, puis on prend la racine.'], [U_N * 1e4, 'Vous avez oublié de diviser par la pente.']],
        expl: `u(n) = ${nbs(U_N * 1e4, 2)} × 10⁻⁴, donc u(c) = ${nbs(UC_TOT, 2)} g/L. Résultat : c = ${nbs(C_ECH, 1)} ± ${sg2(UC_TOT)} g/L.`, indice: 'Combinez d’abord u_A et u_B en racine de somme de carrés, puis divisez par a.' } },
    { id: 'ref', titre: 'Comparer à la valeur de l’étiquette',
      retenirTitre: 'À retenir : composer les incertitudes', retenir: <><SvgIncertitudeCCarte/><ul style={ULS}>
        <li>Lecture : type B, <strong>u = {avecIndices('frac(a|√3)')}</strong> ; répétabilité : type A, <strong>u = {avecIndices('frac(s|√N)')}</strong>.</li>
        <li>Elles se composent en <strong>somme quadratique</strong>, puis <strong>u(c) = {avecIndices('frac(u(n)|a)')}</strong>.</li></ul></>,
      texte: <>Le flacon porte l’étiquette <strong>c_réf = {nbs(C_REF, 1)} ± {nbs(U_REF, 1)} g/L</strong>. Votre mesure : <strong>c = {nbs(C_ECH, 1)} ± {sg2(UC_TOT)} g/L</strong>. On calcule le score <strong>z = {avecIndices('frac(∣c − c_réf∣|√(u(c)² + u_réf²))')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la valeur du score z ? (2 chiffres significatifs)', unite: '', vrai: M.zScore(Number(nbs(C_ECH, 1).replace(',', '.')), Number(sg2(UC_TOT).replace(',', '.')), C_REF, U_REF), tol: 0.06, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => [`z = frac(∣${nbs(C_ECH, 1)} − ${nbs(C_REF, 1)}∣|√(${sg2(UC_TOT)}² + ${nbs(U_REF, 1)}²)).`, `z = ${nbs(M.zScore(Number(nbs(C_ECH, 1).replace(',', '.')), Number(sg2(UC_TOT).replace(',', '.')), C_REF, U_REF), 2)}.`],
        pieges: [[Math.abs(C_ECH - C_REF), 'C’est l’écart seul : il faut le diviser par √(u(c)² + u_réf²).'], [Math.abs(C_ECH - C_REF) / (UC_TOT + U_REF), 'Vous avez additionné les incertitudes : on additionne leurs carrés, puis on prend la racine.']],
        expl: `z = ${nbs(M.zScore(Number(nbs(C_ECH, 1).replace(',', '.')), Number(sg2(UC_TOT).replace(',', '.')), C_REF, U_REF), 2)}.`, indice: 'Écart ∣c − c_réf∣, puis √(u(c)² + u_réf²), puis le quotient.' } },
    { id: 'domaine', titre: 'Compatible ? Et hors de la gamme ?',
      retenirTitre: 'À retenir : comparer à une référence', retenir: <><SvgCompatibiliteCarte/><ul style={ULS}>
        <li>Deux résultats sont <strong>compatibles</strong> si <strong>z ≤ 2</strong> (convention, niveau de confiance voisin de 95 %).</li>
        <li>Ce critère suppose des incertitudes-types correctes et une loi à peu près normale.</li></ul></>,
      texte: <>Le résultat est compatible avec l’étiquette (z ≤ 2). On dose maintenant un autre échantillon dont l’indice dépasse celui de la solution étalon la plus concentrée : le point rouge est <strong>au-delà de 100 g/L</strong>, sur le prolongement pointillé de la droite.</>,
      tache: { type: 'qcm', q: 'Peut-on déduire sa concentration avec la droite d’étalonnage ?', options: ['oui : la droite se prolonge, le calcul reste valable', 'non : la linéarité n’est vérifiée que dans la gamme étalonnée', 'oui, mais seulement en doublant l’incertitude', 'non : un indice plus grand que celui de l’eau est impossible'], bonne: 1,
        expl: 'La relation n = a·c + b n’est validée qu’entre les étalons extrêmes. Hors de cette gamme, rien ne garantit la linéarité : il faut diluer l’échantillon pour le ramener dans la gamme, ou ajouter un étalon plus concentré.', indice: 'Où sont les points de mesure qui ont servi à tracer la droite ?' } },
    { id: 'temp', titre: 'La température compte',
      texte: <>L’indice d’une solution aqueuse <strong>diminue légèrement quand la température augmente</strong> (modèle : −1 × 10⁻⁴ par kelvin). L’étalonnage a été fait à 20 °C. <strong>Faites varier la température du prisme</strong> et observez la concentration déduite pour le même échantillon.</>,
      tache: { type: 'qcm', q: 'Avec un prisme à 25 °C et un étalonnage à 20 °C, la concentration déduite est…', options: ['sous-estimée à chaque mesure : erreur systématique', 'surestimée, car la solution est plus chaude donc plus dense', 'exacte, car l’étalonnage compense la température', 'tantôt trop forte, tantôt trop faible, comme une erreur aléatoire'], bonne: 0,
        expl: 'À 25 °C, n lu est plus petit qu’à 20 °C pour la même solution : la droite d’étalonnage (établie à 20 °C) donne une concentration trop faible, à chaque mesure. Répéter et moyenner ne corrige pas ce biais : il faut thermostater le prisme à la température de l’étalonnage.', indice: 'Comparez la concentration déduite et la concentration réelle quand la température monte.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez lire un indice au réfractomètre, étalonner, déduire une concentration, lui associer une incertitude (type B, type A, propagation), la comparer à une référence avec le score z, et rester dans la gamme d’étalonnage et à la bonne température. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'dosage') setDefi({ genre: 'dosage', d: M.tirageDefiDosage(), nb: 1.3450, reps: { c: '', u: '' }, verifie: false, corr: false });
    else setDefi({ genre: 'conforme', d: M.tirageDefiConforme(), rep: null, verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierD = () => {
    const cS = lireNombre(defi.reps.c), uS = lireNombre(defi.reps.u);
    const r = M.diagDefiDosage(defi.d, defi.nb, cS, uS, (x, v, tol) => accepte(x, defi.reps.c, v, tol), (x, v, tol) => accepte(x, defi.reps.u, v, tol));
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterD(r.ok);
  };
  const verifierC = () => { if (!defi.rep) return; const r = M.diagDefiConforme(defi.d, defi.rep); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterC(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const champ = (cle, aria, bon) => (
    <input value={defi.reps[cle]} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('rfc-verif')?.click()}
      onChange={e => setDefi(d => ({ ...d, reps: { ...d.reps, [cle]: e.target.value }, verifie: false, corr: false }))}
      style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (bon ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/>);
  const voletDefi = defi && (() => {
    if (defi.genre === 'dosage') {
      const nVrai = M.nSol(defi.d.c), nLu = M.lireN(defi.nb), cCorr = M.concentration(nLu), aligne = Math.abs(defi.nb - nVrai) <= M.TOL_POINTE;
      const bonC = defi.verifie && defi.r.etape !== 'c' && defi.r.etape !== 'pointe', bonU = defi.verifie && defi.ok;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : doser un échantillon au réfractomètre</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un échantillon de chlorure de sodium, de <strong>concentration inconnue</strong>, est déposé sur le prisme. <strong>Réglez</strong> la limite clair / sombre sur le réticule, lisez l’indice, puis donnez la <strong>concentration c</strong> et son <strong>incertitude-type u(c)</strong> (graduation 0,0005 lue à la demi-graduation, loi rectangulaire). Droite d’étalonnage : <strong>n = a·c + b</strong>, avec b = 1,3330 et a = 1,45 × 10⁻⁴ L/g.</div>
        <ScenesDefi key={defi.d.cle} n={nVrai} nb={defi.nb} setNb={x => modifie({ nb: Math.max(1.32, Math.min(1.38, Math.round(x * 1e4) / 1e4)) })} aria="Champ de vision d’un réfractomètre avec une zone claire et une zone sombre ; une échelle indique l’indice lu."/>
        <div style={{ ...lbl, margin: '8px 0 4px' }}>Indice lu : <strong>n = {nbs(nLu, 4)}</strong>{aligne ? ' (limite sur le réticule)' : ''}.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14 }}>
          <label>c = {champ('c', 'Concentration c en g/L', bonC)} g/L</label><label>u(c) = {champ('u', 'Incertitude u(c) en g/L', bonU)} g/L</label>
        </div>
        <IndiceDefi cache={false}>c = {avecIndices('frac(n − b|a)')} ; u(n) = {avecIndices('frac(demi-graduation|√3)')} puis u(c) = {avecIndices('frac(u(n)|a)')}.</IndiceDefi>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <button id="rfc-verif" onClick={verifierD} style={styleBouton(true, '#15803d')}>Vérifier</button>
          <button onClick={() => nouveauDefi('dosage')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
          {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
        </div>
        {retour(defi.ok, `✓ Correct : c = ${nbs(cCorr, 1)} ± ${sg2(M.uConc(M.uB()))} g/L.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`c = frac(${nbs(nLu, 4)} − 1,3330|1,45 × 10⁻⁴) = `}<strong>{nbs(cCorr, 1)}{NB}g/L</strong> ; <strong>u(c) = {sg2(M.uConc(M.uB()))}{NB}g/L</strong>. {aligne ? '' : 'La limite n’était pas encore sur le réticule.'}</div>}
      </div>);
    }
    const d = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : conforme à l’étiquette ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un flacon porte la valeur de référence ci-dessous. Une mesure au réfractomètre donne l’autre résultat (incertitudes-types). Calculez le <strong>score z</strong> = |c − c<sub>réf</sub>| / √(u(c)² + u<sub>réf</sub>²) et dites si la solution est <strong>conforme</strong> (<strong>z ≤ 2</strong>).</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <div style={{ ...styleBoite, flex: '1 1 180px', padding: '8px 12px' }}><div style={{ fontSize: 13, color: KIT.txt2 }}>Étiquette</div><div style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>{nbs(d.cRef, 1)} ± {nbs(d.uRef, 1)}{NB}g/L</div></div>
        <div style={{ ...styleBoite, flex: '1 1 180px', padding: '8px 12px' }}><div style={{ fontSize: 13, color: KIT.txt2 }}>Mesure</div><div style={{ fontSize: 17, fontWeight: 800, color: '#0369a1' }}>{nbs(d.c, 1)} ± {nbs(d.u, 1)}{NB}g/L</div></div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['oui', 'Conforme (z ≤ 2)'], ['non', 'Non conforme (z > 2)']].map(([k, l]) => <button key={k} onClick={() => modifie({ rep: k })} aria-pressed={defi.rep === k} style={stylePetitBouton(defi.rep === k, ROUGE)}>{l}</button>)}
      </div>
      <IndiceDefi cache={false}>z = {avecIndices('frac(∣c − c_réf∣|√(u(c)² + u_réf²))')} : calculez l’écart, puis la racine de la somme des carrés des incertitudes.</IndiceDefi>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button onClick={verifierC} disabled={!defi.rep} style={{ ...styleBouton(true, '#15803d'), opacity: defi.rep ? 1 : 0.5 }}>Vérifier</button>
        <button onClick={() => nouveauDefi('conforme')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
        {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
      </div>
      {retour(defi.ok, `✓ Correct : z = ${nbs(d.z, 2)}, ${d.z <= 2 ? 'la solution est conforme' : 'la solution n’est pas conforme'}.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`z = frac(∣${nbs(d.c, 1)} − ${nbs(d.cRef, 1)}∣|√(${nbs(d.u, 1)}² + ${nbs(d.uRef, 1)}²)) = `}<strong>{nbs(d.z, 2)}</strong>. {d.z <= 2 ? 'z ≤ 2 : conforme.' : 'z > 2 : écart significatif, à chercher du côté d’une erreur de préparation ou d’une erreur systématique.'}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle de l’échantillon</strong> : solution aqueuse de chlorure de sodium, indice à 589 nm (raie D du sodium) et à 20 °C : n = 1,3330 + 1,45 × 10⁻⁴ × c, avec c en g/L, entre 0 et 100 g/L. Ces valeurs sont choisies pour la simulation (ordre de grandeur réaliste) ; une vraie solution s’écarte un peu de la droite.</li>
      <li><strong>Réfractomètre d’Abbe</strong> : la limite clair / sombre repère exactement l’angle limite ; la lecture est ramenée sur le réticule sans erreur de pointé, puis lue sur une échelle graduée tous les 0,0005, à une demi-graduation près.</li>
      <li><strong>Lecture (type B)</strong> : a = 0,00025, loi <strong>rectangulaire</strong> : u(n) = a / √3 ≈ 1,4 × 10⁻⁴ ; on suppose cette loi et ce pas de lecture.</li>
      <li><strong>Répétabilité (type A)</strong> : lectures indépendantes d’un même échantillon (re-dépôts), loi à peu près normale ; u_A = s / √N. Quand la dispersion des lectures vient surtout du pas de l’échelle, u_A et u_B décrivent en partie le même effet : on les compose ici par prudence.</li>
      <li><strong>Propagation</strong> : c = {avecIndices('frac(n − b|a)')}, donc u(c) = u{avecIndices('frac(n|a)')} ; on néglige l’incertitude sur a et sur b (étalonnage supposé très bien connu), ce qui est optimiste.</li>
      <li><strong>Température</strong> : l’indice varie de −1,0 × 10⁻⁴ par kelvin (modèle) ; l’étalonnage est fait à 20 °C et le prisme est supposé à cette température, sauf dans l’étape et le curseur qui font varier T.</li>
      <li><strong>Score z</strong> : conforme / compatible si z ≤ 2, ce qui suppose des incertitudes-types bien évaluées et une loi à peu près normale (niveau de confiance voisin de 95 %) ; c’est une convention, pas une preuve.</li>
      <li><strong>Défis</strong> : on accepte la concentration à 3 % près (calculée à partir de votre lecture) et u(c) à 12 % près ; la limite doit être à moins de 0,0008 du réticule.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Ramenez la limite sur le réticule pour 20, 50 puis 90 g/L : de combien l’indice varie-t-il pour 10 g/L ?</li>
        <li>Le prisme passe de 20 à 27 °C : de combien la concentration déduite s’écarte-t-elle de la concentration réelle ?</li>
        <li>Comparez l’incertitude u(c) de lecture à la graduation de l’appareil : combien de g/L vaut un pas de 0,0005 ?</li>
        <li>Pourquoi ne doit-on pas déduire une concentration de 120 g/L avec cette droite ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>La limite clair / sombre repère l’angle limite, donc l’indice ; la droite d’étalonnage n = a·c + b donne c = {avecIndices('frac(n − b|a)')}, dans la gamme étalonnée seulement.</li>
        <li>u(n) vient de la lecture (type B, a / √3) et de la répétabilité (type A, s / √N), composées en somme quadratique ; u(c) = u{avecIndices('frac(n|a)')}.</li>
        <li>Un écart de température est une erreur systématique : la moyenne ne la corrige pas.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rfc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .rfc-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .rfc-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .rfc-in { animation: rfc-fondu 0.35s ease-out; } @keyframes rfc-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Réfractométrie : indice et concentration</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment doser une solution avec un réfractomètre, et avec quelle incertitude ?</div>
      {!enExplore && <div className={`rfc-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'dosage' ? suiviD : suiviC}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['dosage', 'Doser un échantillon'], ['conforme', 'Conforme ou non ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="rfc-in" key="scene"><PanneauRfc key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauRfc cfg={{ abbe: true, graphe: true, marq: true, bouton: true }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
