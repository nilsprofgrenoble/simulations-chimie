import { useEffect, useState } from "react";
import { COURS } from "../grapheurClasse";
import { aller } from "../ouvertureFenetre";
import { Pic } from "../Pictos";

// ═════════════════════════════════════════════════════════════════
//  Aides à la prise en main du compte rendu :
//  - BandeauMesures : dans le compte rendu (traitement de texte), rappelle que tableaux et graphiques viennent des mesures ;
// ═════════════════════════════════════════════════════════════════

import { lire, ecrire } from "./compteRenduEssai";
const CLE_BANDEAU = 'cr-bandeau-v1';

// Élève, dans la copie du compte rendu d'un TP : « Tes tableaux et graphiques s'ajoutent depuis tes mesures »
export function BandeauMesures({ meta }) {
  const c = meta && meta.cours, devoir = c && c.mode === 'copie' && !c.rendu_le ? c.devoir : null;
  const [cible, setCible] = useState(null);
  const [masque, setMasque] = useState(() => !!(devoir && lire(CLE_BANDEAU, {})[devoir]));
  const [occupe, setOccupe] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    if (!devoir || masque) return undefined;
    let vivant = true;
    Promise.resolve(COURS.mesDevoirs()).then(l => {
      const d = (Array.isArray(l) ? l : []).find(x => x.id === devoir);
      const m = d && (d.docs || []).find(x => (x.outil === 'tableur' || x.outil === 'grapheur') && x.mode !== 'lecture');
      if (vivant && m) setCible(m);
    }).catch(() => { /* pas de bandeau si on ne sait pas */ });
    return () => { vivant = false; };
  }, [devoir, masque]);
  if (!devoir || masque || !cible) return null;
  const fermer = () => { const m = lire(CLE_BANDEAU, {}); m[devoir] = true; ecrire(CLE_BANDEAU, m); setMasque(true); };
  const ouvrir = async () => {
    setErr(''); setOccupe(true);
    try {
      const esp = cible.copie || (await COURS.ouvrir(cible.id))?.espace;
      if (esp) { aller(cible.outil, esp); return; }
      setErr('Ce document n’est plus disponible.');
    } catch (e) { setErr(e.message || 'Impossible d’ouvrir tes mesures pour le moment.'); }
    setOccupe(false);
  };
  return <div className="cra-bandeau" role="note" data-cr-bandeau>
    <style>{CSS}</style>
    <span className="cra-texte"><Pic n="bulb"/><span><b>Tes tableaux et graphiques s’ajoutent depuis tes mesures.</b> Ouvre « {cible.titre} », sélectionne tes cases, puis clique sur « Au compte rendu » : tout arrive ici, rangé dans la bonne partie.</span></span>
    <span className="cra-actions">
      <button type="button" className="cra-principal" onClick={ouvrir} disabled={occupe} data-cr-ouvrir-mesures><Pic n={cible.outil === 'grapheur' ? 'chartup' : 'calc'}/>Ouvrir mes mesures</button>
      <button type="button" className="cra-lien" onClick={fermer} data-cr-bandeau-ok>J’ai compris</button>
    </span>
    {err && <span className="cra-err" role="alert">{err}</span>}
  </div>;
}

const CSS = `
  .cra-bandeau { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin: 0 0 10px; padding: 10px 14px; border-radius: 14px; background: #fff4dd; border: 1px solid #f5d9a0; color: #5c3300; font: 14px/1.45 Inter, system-ui, sans-serif; text-align: left; }
  .cra-texte { display: flex; gap: 6px; flex: 1 1 320px; align-items: flex-start; }
  .cra-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .cra-principal { border: 0; border-radius: 10px; padding: 8px 14px; font: 800 14px Inter, sans-serif; background: #f5a31a; color: #3a2500; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; min-height: 38px; }
  .cra-principal:disabled { opacity: .6; cursor: default; }
  .cra-lien { border: 0; background: transparent; font: 700 13px Inter, sans-serif; color: #5c3300; cursor: pointer; text-decoration: underline; padding: 6px 2px; }
  .cra-err { flex-basis: 100%; color: #b91c1c; font-weight: 600; }
  @media print { .cra-bandeau { display: none !important; } }
`;
