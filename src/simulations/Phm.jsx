import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./phmModele";
import { ScenePhotometrie } from "./PhmScene";
import { SvgSensibiliteCarte, SvgFluxLumineuxCarte, SvgGrandeursCarte } from "./PhmSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim, nbf } from "./exploAnim";

// ====================================================
// SIM 331 — « Grandeurs photométriques : l’œil, le lumen et le lux » (terminale STL, SPCL, Ondes, séquence 6 : produire des ondes électromagnétiques).
//  Une idée : l’œil ne perçoit pas toutes les longueurs d’onde de la même façon ; les grandeurs photométriques (lm, lux) tiennent compte de cette sensibilité V(λ), pas les grandeurs énergétiques (W, W/m²).
//  Capacités visées (jamais affichées à l’élève) : distinguer grandeurs énergétiques et photométriques ; associer les grandeurs photométriques à la sensibilité de l’œil. Modèle : phmModele.js.
// ====================================================
const BLEU = '#a16207';
const SIM_ID = 331, CLE_GUIDE = 'phm-guide-v1';
declarerDefis(SIM_ID, [['egaler', 'Égaler l’éclairement lumineux de deux lampes de couleurs différentes'], ['flux', 'Lire V(λ) et calculer un flux lumineux']]);
const IDS = ['energ', 'energcalc', 'meme', 'sensib', 'ir', 'lecture', 'flux', 'lux', 'nuit', 'bilan', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => nbf(v, d);
const NB = ' ';
const L1 = { nm: 555, phi: 1 };
// Configuration de la scène par étape
const DEF = {
  energ: { A: { nm: 555, phi: 2 }, S: 0.5, ctl: { S: true } },
  energcalc: { A: { nm: 555, phi: 3 }, S: 0.4 },
  meme: { A: { nm: 450, phi: 1 }, B: { nm: 555, phi: 1 }, S: 0.5 },
  sensib: { A: { nm: 500, phi: 1 }, S: 0.5, ctl: { nmA: true } },
  ir: { A: { nm: 900, phi: 5 }, S: 0.5, ctl: { nmA: true } },
  lecture: { A: { nm: 600, phi: 1 }, S: 0.5, grille: true, sansV: true },
  flux: { A: { nm: 600, phi: 2 }, S: 0.5, grille: true },
  lux: { A: { nm: 555, phi: 0.351 }, S: 0.3 },
  nuit: { A: { nm: 650, phi: 1 }, B: { nm: 507, phi: 1 }, S: 0.5, vision: 'nocturne' },
  bilan: { A: { nm: 555, phi: 1 }, B: { nm: 620, phi: 1 }, S: 0.5, ctl: { phiB: true } },
  fin: { A: { nm: 555, phi: 1 }, B: { nm: 450, phi: 1 }, S: 0.5, chips: ['EE', 'EL'], ctl: { nmB: true, phiB: true } },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: BLEU }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: BLEU, touchAction: 'pan-y' }}/>
    </div>);
}
const nomDom = nm => (nm < 380 ? 'ultraviolet' : nm > 780 ? 'infrarouge' : 'visible');
const lux = v => (v >= 1000 ? nbs(v, 0) : v >= 10 ? nbs(v, 0) : nbs(v, 1));
function phrase(A, B, S, vision) {
  const l = [A, ...(B ? [B] : [])].map(x => M.eclairementLum(x.phi, x.nm, S, vision));
  if (l[0] < 0.01 && (!B || l[1] < 0.01)) return 'Aucune surface n’est perçue : à cette longueur d’onde, l’œil ne voit rien, bien que le rayonnement apporte de l’énergie.';
  if (B) return Math.abs(l[0] / l[1] - 1) < 0.08 ? 'Les deux surfaces paraissent aussi lumineuses l’une que l’autre.' : l[0] > l[1] ? 'La surface A paraît plus lumineuse que la surface B.' : 'La surface B paraît plus lumineuse que la surface A.';
  return 'Faites varier la longueur d’onde : à puissance égale, l’éclairement lumineux change.';
}

// ---------- scène et commandes ----------
function PanneauPhm({ cfg, complet = false, onVals }) {
  const [A, setA] = useState(cfg.A), [B, setB] = useState(cfg.B || { nm: 620, phi: 1 }), [S, setS] = useState(cfg.S ?? 0.5);
  const [deux, setDeux] = useState(!!cfg.B), [vision, setVision] = useState(cfg.vision || 'diurne');
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ctl = complet ? { nmA: true, phiA: true, nmB: true, phiB: true, S: true } : (cfg.ctl || {});
  const chips = complet ? ['EE', 'EL', 'PHI', 'msg'] : (cfg.chips || []);
  const Bu = deux ? B : null;
  const chA = p => { const n = { ...A, ...p }; setA(n); onVals && onVals({ A: n }); }, chB = p => { const n = { ...B, ...p }; setB(n); onVals && onVals({ B: n }); };
  const aria = `Une lampe A de longueur d’onde ${nbs(A.nm)} nanomètres${Bu ? ` et une lampe B de ${nbs(B.nm)} nanomètres` : ''} éclairent une surface de ${nbs(S, 2)} mètre carré ; la courbe donne la sensibilité de l’œil V de lambda en vision ${vision === 'diurne' ? 'de jour' : 'de nuit'}.`;
  const items = [];
  const lampes = Bu ? [['A', A], ['B', Bu]] : [['A', A]];
  if (chips.includes('EE')) lampes.forEach(([n, l]) => items.push([`Éclairement énergétique ${n}`, `${nbs(M.eclairementEn(l.phi, S), 2)}${NB}W/m²`, '#c2410c']));
  if (chips.includes('PHI')) lampes.forEach(([n, l]) => items.push([`Flux lumineux ${n}`, `${lux(M.phiLum(l.phi, l.nm, vision))}${NB}lm`, '#a16207']));
  if (chips.includes('EL')) lampes.forEach(([n, l]) => items.push([`Éclairement lumineux ${n}`, `${lux(M.eclairementLum(l.phi, l.nm, S, vision))}${NB}lux`, '#15803d']));
  const unit = [450, 510, 555, 620, 700, 900];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <ScenePhotometrie A={A} B={Bu} S={S} vision={vision} t={lec.t} etroit={etroit} grille={!!cfg.grille} marqueurSansV={!!cfg.sansV} aria={aria}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
        <Seg label="Vision" valeur={vision} onChange={setVision} options={[['diurne', 'De jour (cônes)'], ['nocturne', 'De nuit (bâtonnets)']]}/>
        <Seg label="Lampes" valeur={deux ? 2 : 1} onChange={x => setDeux(x === 2)} options={[[1, 'Une lampe'], [2, 'Deux lampes']]}/>
      </div>}
      {complet && <div style={{ marginTop: 10 }}><Seg label="Longueur d’onde de la lampe A" valeur={unit.includes(A.nm) ? A.nm : 0} onChange={x => chA({ nm: x })} options={[[450, 'Bleu 450 nm'], [510, 'Vert 510 nm'], [555, 'Jaune-vert 555 nm'], [620, 'Rouge 620 nm'], [700, 'Rouge profond 700 nm'], [900, 'Infrarouge 900 nm']]}/></div>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        {ctl.nmA && <Curseur id="phm-nmA" label={Bu || complet ? 'λ de la lampe A' : 'Longueur d’onde de la lampe'} min={M.LAM_MIN} max={M.LAM_MAX} step={5} val={A.nm} onChange={x => chA({ nm: x })} fmt={x => `${nbs(x)} nm (${nomDom(x)})`}/>}
        {ctl.phiA && <Curseur id="phm-phiA" label="Flux énergétique de A" min={0.1} max={6} step={0.1} val={A.phi} onChange={x => chA({ phi: x })} fmt={x => `${nbs(x, 1)} W`}/>}
        {Bu && ctl.nmB && <Curseur id="phm-nmB" label="λ de la lampe B" min={M.LAM_MIN} max={M.LAM_MAX} step={5} val={B.nm} onChange={x => chB({ nm: x })} fmt={x => `${nbs(x)} nm (${nomDom(x)})`}/>}
        {Bu && ctl.phiB && <Curseur id="phm-phiB" label="Flux énergétique de B" min={0.1} max={6} step={0.1} val={B.phi} onChange={x => chB({ phi: x })} fmt={x => `${nbs(x, 1)} W`}/>}
        {ctl.S && <Curseur id="phm-S" label="Surface éclairée S" min={0.1} max={2} step={0.1} val={S} onChange={setS} fmt={x => `${nbs(x, 1)} m²`}/>}
      </div>
      {items.length > 0 && <Chips items={items}/>}
      {chips.includes('msg') && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{phrase(A, Bu, S, vision)}</div>}
    </div>);
}

// ---------- défi 1 : égaler les éclairements lumineux ----------
function DefiEgaler({ d, onVals }) {
  const [p, setP] = useState(1), racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <ScenePhotometrie A={{ nm: d.lA, phi: d.pA }} B={{ nm: d.lB, phi: p }} S={0.5} t={lec.t} etroit={etroit} grille aria={`Lampe A à ${d.lA} nanomètres, ${nbs(d.pA, 1)} watt ; lampe B à ${d.lB} nanomètres, puissance réglable ; courbe de sensibilité de l’œil.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="phm-pB" label="Flux énergétique de B" min={M.P_MIN} max={M.P_MAX} step={0.05} val={p} onChange={x => { setP(x); onVals(x); }} fmt={x => `${nbs(x, 2)} W`}/></div>
    </div>);
}
function DefiFlux({ d }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <ScenePhotometrie A={{ nm: d.lam, phi: d.phi }} S={0.5} t={lec.t} etroit={etroit} grille marqueurSansV aria={`Lampe de ${d.lam} nanomètres et de flux énergétique ${nbs(d.phi, 1)} watt ; courbe de sensibilité de l’œil avec un repère à ${d.lam} nanomètres.`}/>
    </div>);
}

export function SimulationPhm() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviF, noterF] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('egaler');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'energ', titre: 'Flux et éclairement énergétiques',
      texte: <>Une lampe envoie un <strong>flux énergétique φén</strong> (la puissance qu’elle apporte), en <strong>watts</strong>, sur une surface d’aire S. L’<strong>éclairement énergétique</strong> est la puissance reçue par mètre carré : <strong>Eén = {avecIndices('frac(φén|S)')}</strong>, en W·m⁻². Le curseur règle la surface.</>,
      tache: { type: 'qcm', q: 'Le flux énergétique reste le même, mais la surface éclairée double. Que devient l’éclairement énergétique ?', options: ['il double', 'il est divisé par 2', 'il ne change pas', 'il est multiplié par 4'], bonne: 1,
        expl: 'Eén = frac(φén|S) : à flux constant, une surface deux fois plus grande reçoit deux fois moins de puissance par mètre carré.', indice: 'Eén = frac(φén|S) : que devient une fraction quand son dénominateur double ?' } },
    { id: 'energcalc', titre: 'Calculer un éclairement énergétique',
      texte: <>Une lampe verte envoie un flux énergétique <strong>φén = 3,0 W</strong> sur une surface <strong>S = 0,40 m²</strong>, perpendiculaire au faisceau.</>,
      tache: { type: 'num', q: 'Quel est l’éclairement énergétique Eén, en W·m⁻² ?', unite: 'W/m²', vrai: 3 / 0.4, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['Eén = frac(φén|S).', 'Eén = frac(3,0 W|0,40 m²) = 7,5 W·m⁻².'],
        pieges: [[3 * 0.4, 'Vous avez multiplié φén par S : l’éclairement est le flux divisé par la surface.'], [0.4 / 3, 'Vous avez inversé le rapport : c’est φén divisé par S, pas S divisé par φén.']],
        expl: 'Eén = frac(φén|S) = frac(3,0 W|0,40 m²) = 7,5 W·m⁻².', indice: 'Divisez le flux énergétique (en W) par la surface (en m²).' } },
    { id: 'meme', titre: 'Même puissance, même éclairement ?',
      texte: <>Deux lampes monochromatiques, l’une <strong>bleue</strong> (450 nm), l’autre <strong>verte</strong> (555 nm), envoient <strong>la même puissance</strong> (1 W) sur deux surfaces identiques. Les éclairements <em>énergétiques</em> sont donc égaux. Regardez la luminosité des deux surfaces.</>,
      tache: { type: 'qcm', q: 'Quelle surface l’œil voit-il la plus lumineuse ?', options: ['la A, éclairée en bleu clair', 'elles sont identiques', 'on ne peut pas savoir', 'la B, éclairée en vert'], bonne: 3,
        expl: 'À puissance égale, l’œil perçoit nettement mieux le vert que le bleu : l’éclairement énergétique est le même, pas l’éclairement lumineux.', indice: 'Les deux surfaces reçoivent la même puissance, mais l’œil n’est pas aussi sensible aux deux couleurs. Regardez la luminosité des surfaces.' } },
    { id: 'sensib', titre: 'La sensibilité de l’œil',
      texte: <>La courbe orange est l’<strong>efficacité lumineuse relative V(λ)</strong> de l’œil <strong>de jour</strong> : elle vaut 1 à la longueur d’onde où l’œil est le plus sensible et diminue ailleurs. Déplacez la longueur d’onde de la lampe (curseur) et regardez le point sur la courbe.</>,
      tache: { type: 'qcm', q: 'De jour, vers quelle longueur d’onde l’œil est-il le plus sensible ?', options: ['450 nm (bleu)', '650 nm (rouge)', '555 nm (jaune-vert)', '700 nm (rouge profond)'], bonne: 2,
        expl: 'La courbe V(λ) de jour passe par son maximum vers 555 nm, dans le jaune-vert. Elle devient presque nulle vers 400 nm et vers 700 nm.', indice: 'Cherchez le sommet de la courbe orange et lisez sa longueur d’onde sur l’axe horizontal.' } },
    { id: 'ir', titre: 'Un rayonnement invisible',
      retenirTitre: 'À retenir : la sensibilité de l’œil', retenir: <><SvgSensibiliteCarte/><ul style={ULS}>
        <li>La sensibilité de l’œil dépend de la <strong>longueur d’onde</strong> : V(λ) est maximale vers 555 nm de jour.</li>
        <li>De nuit, le maximum se décale vers 507 nm et les couleurs disparaissent.</li></ul></>,
      texte: <>Une lampe émet un rayonnement infrarouge de <strong>900 nm</strong>, avec un flux énergétique de <strong>5 W</strong>. La surface éclairée reste noire. Essayez d’autres longueurs d’onde avec le curseur.</>,
      tache: { type: 'qcm', q: 'Que vaut le flux lumineux de cette lampe ?', options: ['nul : l’œil ne voit pas l’infrarouge', 'grand, car la puissance reçue est grande', 'égal à 683 lm quelle que soit la puissance', 'impossible à dire sans connaître S'], bonne: 0,
        expl: 'À 900 nm, V(λ) est nulle : le flux lumineux est nul, même si le flux énergétique de 5 W est élevé (et que cette énergie peut chauffer la surface).', indice: 'Lisez V(λ) à 900 nm sur la courbe : que vaut-elle ?' } },
    { id: 'lecture', titre: 'Lire V(λ) sur la courbe',
      texte: <>La lampe émet maintenant à <strong>600 nm</strong> (trait vertical). Lisez sur la courbe orange l’<strong>efficacité lumineuse relative V(λ)</strong> : un nombre <strong>entre 0 et 1</strong> (l’axe est gradué en pourcentage).</>,
      tache: { type: 'num', q: 'Quelle est la valeur de V(λ) à 600 nm ?', unite: '', vrai: M.V(600), tol: 0.1, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['On lit la courbe de vision de jour au niveau de 600 nm.', 'V(600 nm) ≈ 0,63 (soit 63 % sur l’axe).'],
        pieges: [[M.V(600) * 100, 'Vous avez donné le pourcentage lu sur l’axe : V(λ) est un nombre entre 0 et 1 (63 % = 0,63).']],
        expl: 'Sur la courbe, à 600 nm, on lit V(λ) ≈ 0,63 : l’axe vertical donne 63 %, soit 0,63.', indice: 'Placez le repère à 600 nm et lisez la hauteur de la courbe sur l’axe de gauche, en pourcentage ; divisez par 100.' } },
    { id: 'flux', titre: 'Calculer un flux lumineux',
      texte: <>Le <strong>flux lumineux</strong> (en <strong>lumens</strong>) tient compte de l’œil : <strong>φlum = φén × K × V(λ)</strong>, avec <strong>K = 683 lm/W</strong> en vision de jour. La lampe de 600 nm a un flux énergétique <strong>φén = 2,0 W</strong>. On prend <strong>V(600 nm) = 0,63</strong>.</>,
      tache: { type: 'num', q: 'Quel est le flux lumineux φlum de la lampe, en lm ?', unite: 'lm', vrai: 2 * 683 * 0.63, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['φlum = φén × K × V(λ).', 'φlum = 2,0 W × 683 lm/W × 0,63 ≈ 8,6×10² lm.'],
        pieges: [[2 * 683, 'Vous avez oublié V(λ) : le flux lumineux est φén × K × V(λ), pas φén × K.'], [2 * 0.63, 'Vous avez oublié K = 683 lm/W : sans lui, on ne passe pas des watts aux lumens.'], [2 * 1700 * 0.63, 'K = 1 700 lm/W vaut pour la vision de nuit : ici, on est de jour (683 lm/W).']],
        expl: 'φlum = φén × K × V(λ) = 2,0 W × 683 lm/W × 0,63 ≈ 8,6×10² lm.', indice: 'Multipliez les trois facteurs : φén en W, K en lm/W et V(λ) sans unité.' } },
    { id: 'lux', titre: 'L’éclairement lumineux',
      retenirTitre: 'À retenir : le flux lumineux', retenir: <><SvgFluxLumineuxCarte/><ul style={ULS}>
        <li>Le flux lumineux <strong>φlum = φén × K × V(λ)</strong> s’exprime en lumens.</li>
        <li>K = 683 lm/W de jour, 1 700 lm/W de nuit ; V(λ) se lit sur la courbe.</li></ul></>,
      texte: <>L’<strong>éclairement lumineux</strong> est le flux lumineux reçu par mètre carré : <strong>Elum = {avecIndices('frac(φlum|S)')}</strong>, en <strong>lux</strong> (1 lux = 1 lm·m⁻²). Une lampe envoie un flux lumineux <strong>φlum = 240 lm</strong> sur une surface <strong>S = 0,30 m²</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’éclairement lumineux Elum, en lux ?', unite: 'lux', vrai: 240 / 0.3, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Elum = frac(φlum|S).', 'Elum = frac(240 lm|0,30 m²) = 8,0×10² lx.'],
        pieges: [[240 * 0.3, 'Vous avez multiplié le flux par la surface : l’éclairement est le flux divisé par la surface.'], [240 / 683 / 0.3, 'Vous avez divisé par K : φlum est déjà un flux lumineux en lumens, K n’intervient plus.']],
        expl: 'Elum = frac(φlum|S) = frac(240 lm|0,30 m²) = 8,0×10² lux.', indice: 'Divisez le flux lumineux (en lm) par la surface (en m²).' } },
    { id: 'nuit', titre: 'La vision de nuit',
      texte: <>De nuit, l’œil utilise d’autres cellules, les <strong>bâtonnets</strong> : la courbe V′(λ) (bleue) est décalée, avec un maximum vers <strong>507 nm</strong>, et <strong>K = 1 700 lm/W</strong>. Deux lampes de même puissance éclairent deux surfaces : la A est rouge (650 nm), la B est bleu-vert (507 nm).</>,
      tache: { type: 'qcm', q: 'De nuit, quelle surface paraît la plus lumineuse ?', options: ['la A, éclairée en rouge', 'elles sont identiques', 'la B, éclairée en bleu-vert', 'aucune : il fait nuit'], bonne: 2,
        expl: 'De nuit, V′(λ) est maximale vers 507 nm (bleu-vert) et presque nulle dans le rouge : à puissance égale, la lampe B est vue beaucoup mieux que la A.', indice: 'Comparez la hauteur de la courbe bleue (vision de nuit) à 650 nm et à 507 nm.' } },
    { id: 'bilan', titre: 'Égaler deux éclairements',
      texte: <>Deux lampes de couleurs différentes (A à 555 nm, B à 620 nm) éclairent chacune une surface identique. À puissance égale, la B paraît plus sombre. Vous pouvez augmenter la puissance de B avec le curseur.</>,
      tache: { type: 'qcm', q: 'Pour que les deux surfaces aient le même éclairement lumineux, que faut-il que les lampes aient en commun ?', options: ['la même puissance émise', 'la même longueur d’onde', 'le même flux lumineux', 'la même couleur'], bonne: 2,
        expl: 'Le même flux lumineux (même φlum), donc la lampe la moins bien vue par l’œil, ici B, doit avoir un flux énergétique plus grand.', indice: 'L’éclairement lumineux est Elum = frac(φlum|S) : de quelle grandeur doivent-elles être égales pour une même surface S ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : énergétique ou photométrique', retenir: <><SvgGrandeursCarte/><ul style={ULS}>
        <li><strong>Énergétiques</strong> (W, W·m⁻²) : sans l’œil ; <strong>photométriques</strong> (lm, lux) : avec la sensibilité de l’œil.</li>
        <li>Dans les deux cas, l’éclairement est le flux divisé par la surface.</li></ul></>,
      texte: <>Vous savez distinguer grandeurs énergétiques et photométriques et expliquer pourquoi deux lampes de même puissance n’éclairent pas pareil. La suite : explorez librement (puces des éclairements, deux lampes, vision de nuit), ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'egaler') setDefi({ genre: 'egaler', d: M.tirageEgaler(), pB: 1, verifie: false, corr: false });
    else setDefi({ genre: 'flux', d: M.tirageFlux(), saisie: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierE = () => { const r = M.diagEgaler(defi.d, defi.pB); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterE(r.ok); };
  const verifierF = () => { const r = M.diagFlux(defi.d, defi.saisie); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterF(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const voletDefi = defi && (() => {
    if (defi.genre === 'egaler') {
      const { lA, pA, lB, pB } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : égaler l’éclairement lumineux de deux lampes</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La lampe A ({nbs(lA)} nm) a un flux énergétique de <strong>{nbs(pA, 1)} W</strong>. Réglez le <strong>flux énergétique de la lampe B</strong> ({nbs(lB)} nm) pour que les deux surfaces aient le <strong>même éclairement lumineux</strong> (de jour), puis cliquez sur « Vérifier ». Lisez V(λ) pour les deux longueurs d’onde sur la courbe.</div>
        <DefiEgaler key={defi.d.cle} d={defi.d} onVals={x => modifie({ pB: x })}/>
        <IndiceDefi cache={false}>Les deux flux lumineux doivent être égaux : φén,A × K × V(λA) = φén,B × K × V(λB). K se simplifie : φén,B = φén,A × {avecIndices('frac(V(λA)|V(λB))')}.</IndiceDefi>
        {boutons(verifierE, 'egaler')}
        {retour(defi.ok, `✓ Correct : avec ${nbs(defi.pB, 2)} W, les deux surfaces ont le même éclairement lumineux.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`On veut φlum,A = φlum,B, donc φén,B = φén,A × frac(V(${nbs(lA)} nm)|V(${nbs(lB)} nm)) = ${nbs(pA, 1)} × frac(${nbs(M.V(lA), 2)}|${nbs(M.V(lB), 2)}) = `}<strong>{nbs(pB, 2)} W</strong>. Votre réglage est {nbs(defi.pB, 2)} W.</div>}
      </div>);
    }
    const { lam, phi, phlum } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : lire V(λ) et calculer un flux lumineux</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une lampe émet à <strong>{nbs(lam)} nm</strong> avec un flux énergétique <strong>φén = {nbs(phi, 1)} W</strong>. Lisez V(λ) sur la courbe de vision de jour (trait vertical), puis calculez le <strong>flux lumineux</strong> en lumens (K = 683 lm/W).</div>
      <DefiFlux key={defi.d.cle} d={defi.d}/>
      <div style={{ marginTop: 8, maxWidth: 260 }}>
        <label htmlFor="phm-saisie" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Flux lumineux (lm)</label>
        <input id="phm-saisie" type="text" inputMode="decimal" value={defi.saisie} onChange={e => modifie({ saisie: e.target.value })} placeholder="ex. 500" style={{ font: 'inherit', fontSize: 16, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, width: '100%', boxSizing: 'border-box' }}/>
      </div>
      <IndiceDefi cache={false}>Lisez la hauteur de la courbe au niveau du trait (en %, divisez par 100), puis φlum = φén × K × V(λ).</IndiceDefi>
      {boutons(verifierF, 'flux')}
      {retour(defi.ok, `✓ Correct : φlum ≈ ${nbs(phlum, 0)} lm.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`À ${nbs(lam)} nm, V(λ) ≈ ${nbs(M.V(lam), 2)}, donc φlum = φén × K × V(λ) = ${nbs(phi, 1)} × 683 × ${nbs(M.V(lam), 2)} ≈ `}<strong>{nbs(phlum, 0)} lm</strong>.</div>}
    </div>);
  })();

  // ---------- hypothèses, pistes, rappels ----------
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Sources</strong> : les lampes sont monochromatiques (une seule longueur d’onde) ; la surface est perpendiculaire au faisceau et uniformément éclairée, sans pertes entre la lampe et la surface. Les points qui voyagent sont une image symbolique du flux.</li>
      <li><strong>Courbes V(λ) et V′(λ)</strong> : ce sont les courbes normalisées de la CIE (vision de jour, cônes ; vision de nuit, bâtonnets), tabulées tous les 10 nm environ et interpolées. Elles correspondent à un observateur moyen : elles varient d’une personne à l’autre et avec l’âge. Lire une valeur sur la courbe est précis à quelques pour cent.</li>
      <li><strong>Constantes</strong> : K = 683 lm/W à 555 nm en vision de jour ; K′ = 1 700 lm/W à 507 nm en vision de nuit (valeurs arrondies). Le flux lumineux d’un rayonnement non monochromatique (lumière blanche) se calcule en additionnant les contributions de chaque longueur d’onde : ce n’est pas fait ici.</li>
      <li><strong>Luminosité affichée</strong> : la sensation de luminosité de la surface suit une échelle logarithmique (la perception est compressive) ; la couleur à l’écran est approchée et dépend de l’écran. De nuit, la surface est affichée en tons de gris : les bâtonnets ne distinguent pas les couleurs.</li>
      <li><strong>Plage</strong> : de 350 nm à 1 000 nm ; l’ultraviolet et l’infrarouge sont dessinés « noirs » car invisibles, mais ils apportent bien un flux énergétique non nul.</li>
      <li><strong>Vision intermédiaire (crépuscule)</strong> : cônes et bâtonnets agissent ensemble ; elle n’est pas modélisée.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Réglez la lampe A à 450 nm, puis à 555 nm, puis à 700 nm sans toucher à sa puissance : comment varient le flux lumineux et l’éclairement lumineux ? Et l’éclairement énergétique ?</li>
        <li>Passez à l’infrarouge (900 nm) : que valent les grandeurs énergétiques ? et les grandeurs photométriques ?</li>
        <li>Mettez deux lampes (555 nm et 620 nm) de même puissance, puis ajustez B pour que les deux surfaces paraissent égales.</li>
        <li>Passez en vision de nuit avec une lampe rouge de 650 nm : voyez-vous encore la surface ?</li>
        <li>Doublez la surface éclairée : que deviennent les éclairements ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Grandeurs énergétiques : flux en W, éclairement en W·m⁻² ; elles ne dépendent pas de l’œil.</li>
        <li>Grandeurs photométriques : flux en lm, éclairement en lux ; elles tiennent compte de la sensibilité de l’œil.</li>
        <li>φlum = φén × K × V(λ), avec K = 683 lm/W de jour et 1 700 lm/W de nuit.</li>
        <li>L’éclairement est le flux divisé par la surface : Elum = {avecIndices('frac(φlum|S)')}, Eén = φé{avecIndices('frac(n|S)')}.</li>
        <li>Un rayonnement invisible peut apporter beaucoup d’énergie mais avoir un flux lumineux nul.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .phm-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .phm-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .phm-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .phm-in { animation: phm-fondu 0.35s ease-out; } @keyframes phm-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Grandeurs photométriques : l’œil, le lumen et le lux</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi deux lampes de même puissance n’éclairent-elles pas pareil ? Que mesure un luxmètre, et que ne voit pas l’œil ?</div>
      {!enExplore && <div className={`phm-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'egaler' ? suiviE : suiviF}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['egaler', 'Égaler deux éclairements'], ['flux', 'Calculer un flux lumineux']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="phm-in" key="scene"><PanneauPhm key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauPhm cfg={{ A: L1, S: 0.5 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
