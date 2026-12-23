import { useState, useEffect } from "react";
import { KIT, styleBoite, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { SvgPolymere } from "./polymeresSchemas";
import * as M from "./polymeresModele";

// Exploration : la chaîne s'allonge motif après motif.
export default function ChaineCroissante() {
  const [id, setId] = useState('pe'), [k, setK] = useState(1), [marche, setMarche] = useState(false);
  const p = M.polParId(id), MAX = 4;
  useEffect(() => {
    if (!marche) return undefined;
    const t = setTimeout(() => { if (k >= MAX - 1) setMarche(false); setK(Math.min(MAX, k + 1)); }, 900);
    return () => clearTimeout(t);
  }, [marche, k]);
  return (
    <div style={styleBoite}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>La chaîne s’allonge</div>
      <label style={{ display: 'block', fontSize: 14, color: KIT.txt2, marginBottom: 6 }}>Polymère
        <select value={id} onChange={e => { setId(e.target.value); setK(1); setMarche(false); }} style={{ display: 'block', width: '100%', minHeight: 42, fontSize: 15, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', marginTop: 2 }}>
          {M.POLYMERES.map(x => <option key={x.id} value={x.id}>{x.nom} ({x.abr})</option>)}</select></label>
      <SvgPolymere id={id} k={k} aria={`Chaîne de ${p.nom} : ${k} motif${k > 1 ? 's' : ''} dessiné${k > 1 ? 's' : ''}`}/>
      <div role="status" style={{ fontSize: 14, color: KIT.txt, textAlign: 'center', lineHeight: 1.6 }}>
        <strong>{k}</strong> motif{k > 1 ? 's' : ''} –{p.motif}– : <strong>{k * p.nC}</strong> atomes de carbone.{k === MAX && <><br/>Une vraie chaîne en compte des centaines ou des milliers (n).</>}
      </div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <button onClick={() => { if (marche) return setMarche(false); if (k >= MAX) setK(1); setMarche(true); }} style={styleBouton(true, '#7c3aed')}><Pic n="play"/>{marche ? 'Pause' : k >= MAX ? 'Rejouer' : 'Faire grandir'}</button>
        <button onClick={() => { setMarche(false); setK(Math.max(1, k - 1)); }} disabled={k <= 1} style={styleBouton(false)}>Retirer un motif</button>
      </div>
    </div>);
}
