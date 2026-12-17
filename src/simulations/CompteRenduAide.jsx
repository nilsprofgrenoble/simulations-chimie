import { useEffect, useMemo, useState } from "react";
import { API, COURS, NOM_OUTIL } from "../grapheurClasse";
import { aller } from "../ouvertureFenetre";
import { Pic } from "../Pictos";
import { IconeFichier } from "../IconeFichier";
import { typeDe, nomType } from "../typesFichier";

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
  .cra-alerte { margin: 6px 0 8px; font: 14px/1.4 Inter, system-ui, sans-serif; }
  .cra-alerte-l { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 10px 14px; border-radius: 14px; background: #fff7e6; border: 1.5px solid #f5a31a; color: #3a2500; }
  .cra-alerte-l > span { flex: 1; min-width: 220px; }
  .cra-alerte-l button { border: 0; border-radius: 10px; padding: 8px 14px; font: 800 14px Inter, sans-serif; background: #f5a31a; color: #3a2500; cursor: pointer; min-height: 38px; }
  .cra-alerte-l .cra-alerte-plus { background: transparent; color: #475569; border: 1px solid #cbd5e1; }
  @media print { .cra-alerte { display: none !important; } }
  .cra-nav { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin: 6px 0 4px; font: 14px/1.4 Inter, system-ui, sans-serif; }
  .cra-nav-titre { font-weight: 800; color: #475569; margin-right: 4px; }
  .cra-nav-doc { display: inline-flex; align-items: center; gap: 5px; border: 1px solid #b8d3f1; background: #fff; color: #0c1a2e; border-radius: 12px; padding: 6px 12px; font: 700 13.5px Inter, sans-serif; cursor: pointer; min-height: 38px; }
  .cra-nav-doc:disabled { cursor: default; }
  .cra-nav-doc:not(:disabled):hover { background: #eef4fb; }
  .cra-nav-ici { background: #0b4f94; border-color: #0b4f94; color: #fff; }
  .cra-nav-n { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: #e6f0fb; color: #0b4f94; font: 800 12px Inter, sans-serif; }
  .cra-nav-ici .cra-nav-n { background: #fff; }
  .cra-nav-outil { font-weight: 500; font-size: 12px; opacity: .8; }
  .cra-nav-ici-txt { font-weight: 700; font-size: 11.5px; background: rgba(255,255,255,.22); border-radius: 99px; padding: 1px 8px; }
  @media print { .cra-nav { display: none !important; } }
  .cra-bandeau { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin: 0 0 10px; padding: 10px 14px; border-radius: 14px; background: #fff4dd; border: 1px solid #f5d9a0; color: #5c3300; font: 14px/1.45 Inter, system-ui, sans-serif; text-align: left; }
  .cra-texte { display: flex; gap: 6px; flex: 1 1 320px; align-items: flex-start; }
  .cra-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .cra-principal { border: 0; border-radius: 10px; padding: 8px 14px; font: 800 14px Inter, sans-serif; background: #f5a31a; color: #3a2500; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; min-height: 38px; }
  .cra-principal:disabled { opacity: .6; cursor: default; }
  .cra-lien { border: 0; background: transparent; font: 700 13px Inter, sans-serif; color: #5c3300; cursor: pointer; text-decoration: underline; padding: 6px 2px; }
  .cra-err { flex-basis: 100%; color: #b91c1c; font-weight: 600; }
  @media print { .cra-bandeau { display: none !important; } }
`;

// Élève : les documents du TP, toujours visibles en haut de chaque document, pour passer de l'un à l'autre (mesures ↔ compte rendu)
const RANG = { lecture: 0, tableur: 1, grapheur: 1, texte: 2 };
const ICONE = { grapheur: 'chartup', tableur: 'calc', texte: 'pencil' };
export function NavigationTP({ meta }) {
  const c = meta && meta.cours, devoir = c ? c.devoir : null;
  const [docs, setDocs] = useState(null), [occupe, setOccupe] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    if (!devoir) return undefined;
    let vivant = true;
    Promise.resolve(COURS.mesDevoirs()).then(l => { const d = (Array.isArray(l) ? l : []).find(x => x.id === devoir); if (vivant && d) setDocs(d.docs || []); }).catch(() => { /* pas de navigation si on ne sait pas */ });
    return () => { vivant = false; };
  }, [devoir]);
  if (!docs || docs.length < 2) return null;
  const tri = docs.map((x, k) => ({ x, k })).sort((a, b) => (RANG[a.x.mode === 'lecture' ? 'lecture' : a.x.outil] ?? 3) - (RANG[b.x.mode === 'lecture' ? 'lecture' : b.x.outil] ?? 3) || a.k - b.k).map(o => o.x);
  const courant = x => x.copie === meta.id || x.commun === meta.id;
  const aller_ = async x => {
    setErr(''); setOccupe(true);
    try { const esp = x.copie || x.commun || (await COURS.ouvrir(x.id))?.espace; if (esp) { aller(x.outil, esp); return; } setErr('Ce document n’est plus disponible.'); }
    catch (e) { setErr(e.message || 'Impossible d’ouvrir ce document pour le moment.'); }
    setOccupe(false);
  };
  return <nav className="cra-nav" aria-label="Documents du TP" data-nav-tp>
    <style>{CSS}</style>
    <span className="cra-nav-titre">Documents du TP</span>
    {tri.map((x, i) => <button key={x.id} type="button" className={'cra-nav-doc' + (courant(x) ? ' cra-nav-ici' : '')} aria-current={courant(x) ? 'page' : undefined} disabled={occupe || courant(x)} onClick={() => aller_(x)} data-nav-doc={x.id}>
      <span className="cra-nav-n">{i + 1}</span><IconeFichier type={typeDe(x.outil, x.outil === 'texte' && x.mode !== 'lecture')} t={22}/>{x.titre}<span className="cra-nav-outil">{nomType(x.outil, x.outil === 'texte' && x.mode !== 'lecture').toLowerCase() === String(x.titre).trim().toLowerCase() ? '' : nomType(x.outil, x.outil === 'texte' && x.mode !== 'lecture')}{x.mode === 'lecture' ? ' · lecture' : ''}</span>{courant(x) && <span className="cra-nav-ici-txt">vous êtes ici</span>}</button>)}
    {err && <span className="cra-err" role="alert">{err}</span>}
  </nav>;
}

// Compte rendu : signale que les données d'où viennent des figures ont changé depuis leur ajout (un camarade a modifié le tableur, par exemple)
const maintenant = () => Date.now();
export function AlerteDonnees({ etat, titreCR, docId }) {
  const [maj, setMaj] = useState({}), [vus, setVus] = useState({});
  const sources = useMemo(() => {
    const m = new Map();
    for (const id of (etat && etat.ordre) || []) {
      const bl = etat.b && etat.b[id], s = bl && bl.t === 'fig' && bl.f && bl.f.src;   // contenu inattendu (pas de « b ») : rien à vérifier, sans planter
      if (!s || !s.d || !s.t) continue;
      const e = m.get(s.d) || { d: s.d, o: s.o, t: Infinity, n: 0 };
      e.t = Math.min(e.t, Number(s.t)); e.n += 1; m.set(s.d, e);
    }
    return [...m.values()];
  }, [etat]);
  const outils = sources.map(x => x.o).sort().join(',');
  useEffect(() => {
    if (!outils) return undefined;
    let vivant = true;
    const lire = () => { if (document.hidden) return; Promise.all(outils.split(',').filter((o, i, a) => a.indexOf(o) === i).map(o => Promise.resolve(API.documents(o)).then(l => l || []).catch(() => []))).then(t => {
      if (!vivant) return; const m = {}; for (const l of t) for (const d of l) m[d.id] = { maj: Date.parse(d.maj), titre: d.titre }; setMaj(m); }); };
    // données d'origine des figures : relues toutes les 30 s et au retour sur l'onglet (avant : toutes les 12 s)
    lire(); const t = setInterval(lire, 30000);
    document.addEventListener('visibilitychange', lire);
    return () => { vivant = false; clearInterval(t); document.removeEventListener('visibilitychange', lire); };
  }, [outils]);
  const touches = sources.filter(x => maj[x.d] && maj[x.d].maj > x.t + 20000 && vus[x.d] !== maj[x.d].maj);
  if (!touches.length) return null;
  const ouvrir = x => {
    try { window.localStorage.setItem('retour-rapport-v1', JSON.stringify({ id: docId, titre: titreCR || '', t: maintenant() })); const o = JSON.parse(window.localStorage.getItem('cr-ouvert-v2') || '{}') || {}; o[x.d] = true; window.localStorage.setItem('cr-ouvert-v2', JSON.stringify(o)); } catch { /* sans retour proposé */ }
    aller(x.o, x.d);
  };
  return <div className="cra-alerte" role="status" data-alerte-donnees>
    <style>{CSS}</style>
    {touches.map(x => <div key={x.d} className="cra-alerte-l">
      <span><Pic n="refresh"/><b>Les données de « {maj[x.d].titre} » ont changé</b> depuis l’ajout de {x.n > 1 ? `vos ${x.n} figures` : 'votre figure'} : elles ne sont peut-être plus à jour.</span>
      <button type="button" onClick={() => ouvrir(x)} data-alerte-ouvrir>Vérifier et mettre à jour</button>
      <button type="button" className="cra-alerte-plus" onClick={() => setVus(v => ({ ...v, [x.d]: maj[x.d].maj }))}>Plus tard</button>
    </div>)}
  </div>;
}
