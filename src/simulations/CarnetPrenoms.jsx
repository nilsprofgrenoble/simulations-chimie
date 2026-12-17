import { useState } from "react";
import { Pic } from '../Pictos';
import { useCarnet, ecrireCarnet, analyserListe, exporterListe, prenomDe, pseudoDe } from "../carnetEleves";
import "./MaClasse.css";

// Fenêtre « Carnet de prénoms » : le professeur note un prénom à côté de chaque pseudo.
// Le carnet reste dans ce navigateur ; rien n'est envoyé au site (voir carnetEleves.js).
export default function CarnetPrenoms({ eleves, fermer }) {
  const carnet = useCarnet();
  const ids = (eleves || []).map(e => e.identifiant);
  const [val, setVal] = useState(() => Object.fromEntries(ids.map(i => [i, prenomDe(carnet, i)])));
  const [liste, setListe] = useState(''), [info, setInfo] = useState('');
  const remplir = () => {
    const { lus, ignorees } = analyserListe(liste, ids);
    const n = Object.keys(lus).length;
    if (!n) { setInfo('Aucune ligne reconnue : écrivez le pseudo d’abord, puis le prénom (par exemple « bts-03 Camille »).'); return; }
    setVal(v => { const x = { ...v }; for (const i of ids) { const p = lus[i.toLowerCase()]; if (p) x[i] = p; } return x; });
    setInfo(`${n} prénom${n > 1 ? 's' : ''} repris${ignorees ? ` · ${ignorees} ligne${ignorees > 1 ? 's' : ''} ignorée${ignorees > 1 ? 's' : ''} (pseudo inconnu dans cette classe)` : ''}. Pensez à enregistrer.`);
    setListe('');
  };
  const enregistrer = () => {
    const suite = { ...carnet };
    for (const i of ids) { const k = i.toLowerCase(), v = (val[i] || '').trim(); if (v) suite[k] = v; else delete suite[k]; }
    ecrireCarnet(suite); fermer();
  };
  const copier = async () => {
    const t = exporterListe(Object.fromEntries(ids.map(i => [i.toLowerCase(), val[i] || ''])), ids);
    try { await navigator.clipboard.writeText(t); setInfo('Carnet copié : collez-le dans un fichier à vous, ou dans « Coller une liste » sur un autre ordinateur.'); }
    catch { setInfo('Copie impossible depuis ce navigateur.'); }
  };
  return <div className="cp-fenetre" role="dialog" aria-label="Carnet de prénoms" data-carnet>
    <div className="cp-haut"><b><Pic n="users"/> Carnet de prénoms</b><button onClick={fermer} className="mc-x" aria-label="Fermer">×</button></div>
    <p className="gr-note cp-conf" data-carnet-conf><Pic n="lock"/>Ces prénoms restent <b>sur cet ordinateur seulement</b> : ils ne sont jamais envoyés au site, qui ne connaît que les identifiants des élèves. Sur un autre ordinateur, le carnet est à refaire (ou à coller depuis une liste).</p>
    <div className="cp-liste" role="group" aria-label="Prénoms">
      {ids.map(i => <label key={i} className="cp-ligne"><span className="cp-pseudo">{i}{pseudoDe(carnet, i) && <small data-carnet-pseudo style={{ display: 'block', fontWeight: 600, opacity: .8 }}>{pseudoDe(carnet, i)}</small>}</span>
        <input value={val[i] || ''} onChange={e => setVal(v => ({ ...v, [i]: e.target.value }))} maxLength={40} className="mc-champ" placeholder="Prénom (et nom si vous voulez)" data-carnet-prenom={i}/></label>)}
      {ids.length === 0 && <p className="gr-note">Aucun élève dans cette classe.</p>}
    </div>
    <details className="cp-coller">
      <summary>Coller une liste (depuis un tableur ou une feuille de classe)</summary>
      <p className="gr-note">Une ligne par élève : le pseudo, puis le prénom. Par exemple <code>bts-03 Camille</code> ou <code>bts-03;Camille</code>.</p>
      <textarea value={liste} onChange={e => setListe(e.target.value)} rows={4} className="mc-champ" aria-label="Liste à coller" data-carnet-liste/>
      <button onClick={remplir} disabled={!liste.trim()} className="mc-bouton" data-carnet-remplir>Remplir depuis cette liste</button>
    </details>
    {info && <div className="gr-statut" role="status" data-carnet-info><Pic n="ok"/>{info}</div>}
    <div className="gr-ligne-btn">
      <button onClick={enregistrer} className="mc-bouton-principal" data-carnet-enregistrer>Enregistrer</button>
      <button onClick={copier} className="mc-bouton" data-carnet-copier>Copier le carnet</button>
      <button onClick={fermer} className="mc-lien">Annuler</button>
    </div>
  </div>;
}
