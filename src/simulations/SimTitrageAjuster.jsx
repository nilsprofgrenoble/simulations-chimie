// Panneau « Ajuster le modèle à mes mesures » du simulateur de titrages (calcul : simTitrageAjustement.js).
import { useState } from "react";
import { KIT } from "../commun";
import { reactif } from "./simChimie";
import { ajuster, MIN_POINTS } from "./simTitrageAjustement";

const fr = (x, d) => x.toFixed(d).replace('.', ',');
const conc = x => x.toPrecision(3).replace('.', ',');

export default function AjusterModele({ p, mesures, grandeur, electrode, refE, exclus, ajust, onAjuste, onAnnuler, accent }) {
  // par défaut : seule la première espèce du bécher est cherchée ; le décalage aussi en potentiométrie (référence, milieu), pas en pH (sonde étalonnée)
  const [bloques, setBloques] = useState({});
  const [calcul, setCalcul] = useState(false);
  const bloque = cle => (cle in bloques ? bloques[cle] : cle === 'decalage' ? grandeur === 'pH' : cle !== 'c0');
  const libres = p.becher.map((_, i) => i).filter(i => !bloque('c' + i));
  const decaler = !bloque('decalage');
  const assez = mesures.length >= MIN_POINTS, rien = !libres.length && !decaler;
  const lancer = () => {
    setCalcul(true);
    setTimeout(() => {   // laisse le bouton afficher « Calcul… » avant les quelques secondes de calcul
      const r = ajuster(p, mesures, { grandeur, electrode, ref: refE, exclus, libres, decaler });
      setCalcul(false);
      if (Number.isFinite(r.ecart)) onAjuste({ ...r, libres, decaler, grandeur });
    }, 30);
  };
  const nom = i => reactif(p.becher[i].id)?.formule || p.becher[i].id;
  const coche = (cle, texte) => <label key={cle} style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
    <input type="checkbox" data-bloquer={cle} checked={bloque(cle)} onChange={ev => setBloques(b => ({ ...b, [cle]: ev.target.checked }))}/>{texte}</label>;
  const ecart = v => (grandeur === 'E' ? `${fr(v * 1000, 0)} mV` : `${fr(v, 2)} unité de pH`);
  const signe = v => (v >= 0 ? '+' : '−') + (grandeur === 'E' ? `${fr(Math.abs(v) * 1000, 0)} mV` : fr(Math.abs(v), 2));
  return <div data-ajuster="1" style={{ margin: '0 0 8px', padding: '10px 12px', borderRadius: 10, border: '2px solid #f5a623', background: '#fff8ea', fontSize: 14.5, lineHeight: 1.5 }}>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <button type="button" data-ajuster-lancer="1" disabled={!assez || rien || calcul} onClick={lancer}
        style={{ border: 0, borderRadius: 10, padding: '10px 14px', fontWeight: 800, fontSize: 15.5, color: '#fff', background: !assez || rien || calcul ? '#94a3b8' : accent, cursor: !assez || rien || calcul ? 'default' : 'pointer' }}>
        {calcul ? 'Calcul…' : 'Ajuster le modèle à mes mesures'}</button>
      <span style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><b>Bloquer :</b>
        {p.becher.map((x, i) => coche('c' + i, `concentration de ${nom(i)}`))}
        {coche('decalage', 'décalage de la mesure')}
      </span>
    </div>
    {!assez && <p style={{ margin: '6px 0 0', color: KIT.txt2 }}>Il faut au moins {MIN_POINTS} points mesurés ({mesures.length} pour l’instant).</p>}
    {assez && rien && <p style={{ margin: '6px 0 0', color: KIT.txt2 }}>Tout est bloqué : libérez au moins un réglage.</p>}
    {ajust && <div data-ajuste="1" style={{ marginTop: 8 }}>
      {ajust.libres.map(i => p.becher[i] && <div key={i}>Concentration de {nom(i)} trouvée : <b>{conc(ajust.c[i])} mol/L</b> (avant : {conc(ajust.avant[i])} mol/L)</div>)}
      {ajust.decaler && <div>Décalage appliqué au modèle : <b>{signe(ajust.decalage)}</b> {ajust.grandeur === 'E' ? '(électrode de référence, milieu)' : '(étalonnage de la sonde)'}</div>}
      <div>Écart moyen entre mesures et modèle : <b>{ecart(ajust.ecart)}</b> (avant : {ecart(ajust.ecartAvant)})</div>
      {(ajust.incertaines.length > 0 || ajust.bords.length > 0) && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>
        Valeur peu fiable pour {[...new Set([...ajust.incertaines, ...ajust.bords])].map(nom).join(', ')} : vos mesures ne permettent pas de la déterminer (équivalence non atteinte, mauvaise espèce ou mauvaise solution titrante ?).</div>}
      <button type="button" data-ajuster-annuler="1" onClick={onAnnuler} style={{ marginTop: 6, border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 9, padding: '5px 10px', fontWeight: 700, fontSize: 13.5, color: KIT.txt, cursor: 'pointer' }}>Revenir aux réglages d’avant</button>
    </div>}
  </div>;
}
