import { useState } from "react";
import { KIT, styleBoite, styleBouton, stylePetitBouton } from "../commun";
import * as M from "./nombreOxydationModele";
import { EchelleNO, BilanNO, Transfert, PAR_ELEMENT, deEl, C } from "./NombreOxydationSchemas";
import { useLecture, StyleAnim, Seg } from "./exploAnim";

// ====================================================
//  Exploration de la simulation 378 : deux vues.
//  « Nombre d'oxydation » : l'élève choisit un élément, touche une espèce sur l'échelle des n.o ; le bilan se construit pas à pas
//  (jetons des éléments connus, somme, n.o cherché).
//  « Transfert d'électrons » : deux demi-équations ; l'élève choisit les multiplicateurs ; quand les électrons cédés égalent les électrons
//  captés, les électrons passent du réducteur à l'oxydant et l'équation simplifiée apparaît, avec le bilan des éléments et des charges.
// ====================================================
const ELS = [['N', 'N'], ['S', 'S'], ['Cl', 'Cl'], ['I', 'I'], ['C', 'C'], ['Fe', 'Fe']];

function VueNo() {
  const [el, setEl] = useState('N'), [sel, setSel] = useState('NO3');
  const L = useLecture(2.6, true);
  const etape = !L.touche && L.t === 0 ? 3 : L.t < 0.5 ? 0 : L.t < 1.3 ? 1 : L.t < 2.0 ? 2 : 3;
  const choisir = id => { setSel(id); L.demarrer(); };
  const sp = M.ESPECES[sel], autres = Object.keys(sp.el).filter(e => e !== sp.x);
  return (
    <div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px' }}><Seg label="Élément étudié" valeur={el} onChange={v => { setEl(v); choisir(PAR_ELEMENT[v][PAR_ELEMENT[v].length - 1]); }} options={ELS}/></div>
      <div style={{ fontSize: 14.5, color: KIT.txt2, maxWidth: 920, margin: '0 auto 8px' }}>Touche une espèce sur l’échelle : son n.o se calcule sous tes yeux.</div>
      <div className="nox-ex">
        <div style={styleBoite}><EchelleNO el={el} especes={PAR_ELEMENT[el]} marque={sel} onChoisir={choisir} aria={`Échelle des nombres d’oxydation ${deEl(el)} : chaque espèce est placée à la hauteur de son n.o ; ${sp.f} est sélectionnée.`}/></div>
        <div style={styleBoite}>
          <BilanNO key={sel} id={sel} etape={etape} aria={`Bilan des n.o de ${sp.f} : la somme des n.o des atomes est égale à la charge ${sp.q}.`}/>
          <div style={{ textAlign: 'center', margin: '4px 0' }}><button type="button" onClick={() => L.demarrer()} style={stylePetitBouton(false)}>↻ Rejouer le calcul</button></div>
          <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.5, marginTop: 6 }}>
            {autres.length === 0
              ? (sp.q === 0 ? 'Corps simple : les atomes sont identiques, aucun n’attire plus les électrons que l’autre, donc n.o = 0.' : 'Ion monoatomique : le n.o est la charge réelle de l’ion.')
              : <>Les électrons de chaque liaison sont attribués à l’atome le plus électronégatif ({autres.map(e => `${e} : ${String(M.CHI[e]).replace('.', ',')}`).join(' ; ')} ; {sp.x} : {String(M.CHI[sp.x]).replace('.', ',')}). {autres.includes('O') && 'L’oxygène prend donc un n.o négatif, −II. '}{autres.includes('H') && 'L’hydrogène, moins électronégatif, est à +I. '}La somme des n.o vaut la charge de l’espèce.</>}
          </div>
        </div>
      </div>
    </div>);
}

function VueTransfert() {
  const [rid, setRid] = useState('nitrate'), [k1, setK1] = useState(1), [k2, setK2] = useState(1), [bilan, setBilan] = useState(false);
  const r = M.REAC[rid], m = M.multiplicateurs(r), egal = k1 * M.DEMI[r.d1].e === k2 * M.DEMI[r.d2].e;
  const eq = egal ? M.combiner(r, k1, k2) : null, b = eq ? M.bilan(eq) : null;
  const opts = [1, 2, 3, 4, 5, 6].map(v => [v, `× ${v}`]);
  const msg = egal ? (k1 === m.k1 ? 'Les électrons cédés égalent les électrons captés : l’équation est écrite, les électrons ont disparu.' : 'Électrons égaux, mais les coefficients ne sont pas les plus petits possibles : l’équation se simplifie.')
    : `Il faut autant d’électrons cédés que captés : ${k2 * M.DEMI[r.d2].e} cédés pour ${k1 * M.DEMI[r.d1].e} captés. Change les multiplicateurs.`;
  return (
    <div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px' }}>
        <label htmlFor="nox-reac" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Réaction</label>
        <select id="nox-reac" value={rid} onChange={e => { setRid(e.target.value); setK1(1); setK2(1); setBilan(false); }} style={{ width: '100%', maxWidth: 480, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
          {M.REACTIONS.map(x => <option key={x.id} value={x.id}>{x.titre}</option>)}
        </select>
      </div>
      <div className="xa-ctrl" style={{ maxWidth: 920, margin: '0 auto 8px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <Seg label="Multiplicateur de la réduction" valeur={k1} onChange={v => { setK1(v); setBilan(false); }} options={opts}/>
        <Seg label="Multiplicateur de l’oxydation" valeur={k2} onChange={v => { setK2(v); setBilan(false); }} options={opts}/>
      </div>
      <div style={{ maxWidth: 560, margin: '0 auto' }}><Transfert r={r} k1={k1} k2={k2} aria={`Demi-équations de la réaction entre ${r.titre}, multipliées par ${k1} et ${k2} ; ${egal ? 'les électrons sont égaux' : 'les électrons ne sont pas égaux'}.`}/></div>
      <div role="status" aria-live="polite" style={{ maxWidth: 560, margin: '8px auto 0', fontSize: 15, lineHeight: 1.5, color: egal ? C.vert : KIT.txt2 }}>{msg}</div>
      {egal && <div style={{ maxWidth: 560, margin: '8px auto 0' }}>
        <button type="button" onClick={() => setBilan(x => !x)} style={styleBouton(bilan, C.vert)}>{bilan ? 'Masquer le bilan' : 'Vérifier la conservation'}</button>
        {bilan && b && <div style={{ ...styleBoite, marginTop: 6, fontSize: 14.5, color: KIT.txt }}>
          {Object.keys({ ...b.g.el, ...b.d.el }).map(e => <div key={e}>{e} : {b.g.el[e] || 0} à gauche, {b.d.el[e] || 0} à droite ✓</div>)}
          <div>charge : {b.g.q} à gauche, {b.d.q} à droite ✓</div>
        </div>}
      </div>}
    </div>);
}

export function NombreOxydationExplore() {
  const [vue, setVue] = useState('no');
  return (
    <div>
      <StyleAnim/>
      <style>{`.nox-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); max-width: 920px; margin: 0 auto; } @media (min-width: 760px) { .nox-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; } }
        @media (prefers-reduced-motion: no-preference) { .nox-jeton { animation: nox-pop 0.45s ease-out both; transform-box: fill-box; transform-origin: center; } @keyframes nox-pop { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: scale(1); } } }`}</style>
      <div style={{ maxWidth: 920, margin: '0 auto 12px' }}><Seg label="Que veux-tu explorer ?" valeur={vue} onChange={setVue} options={[['no', 'Nombre d’oxydation'], ['tr', 'Transfert d’électrons']]}/></div>
      {vue === 'no' ? <VueNo/> : <VueTransfert/>}
    </div>);
}
