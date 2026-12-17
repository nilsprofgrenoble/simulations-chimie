import { useState, useEffect, useRef, useCallback } from "react";
import { API, NOM_OUTIL, relire, formeEtat, NOM_CONTENU } from "../grapheurClasse";
import { useIconeOnglet, typeDocument } from "../iconeOnglet";
import { TableurCorps } from "./Tableur";
import { TexteCorps } from "./Texte";
import { stylePetitBouton } from "../commun";
import { RetourProf } from "./DevoirsClasse";
import { Pic } from '../Pictos';

// ====================================================
//  VUE PROFESSEUR : la fenêtre de calcul d'un élève (lecture seule).
//  Hypothèses de travail (explicites) :
//   • on voit le dernier état enregistré par l'élève (enregistrement automatique quelques secondes après sa dernière modification) ;
//   • la fenêtre est actualisée toutes les 5 s tant que « suivi en direct » est actif ;
//   • ce que le professeur manipule (réticule, tangente, bornes, tableau…) est une copie locale : rien n'est écrit chez l'élève (le serveur ne l'accepte pas) ;
//     dès qu'il manipule, le suivi en direct s'arrête pour ne pas écraser sa copie ; un bouton le reprend.
// ====================================================
const depuis = iso => {
  if (!iso) return '';
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  return s < 60 ? `il y a ${s} s` : s < 3600 ? `il y a ${Math.round(s / 60)} min` : s < 86400 ? `il y a ${Math.round(s / 3600)} h` : `il y a ${Math.round(s / 86400)} j`;
};

export function Visionneuse({ id, identifiant, outil, surRetour }) {
  const Corps = outil === 'texte' ? TexteCorps : TableurCorps, nom = NOM_OUTIL[outil] || outil;
  const [etat, setEtat] = useState(null), [meta, setMeta] = useState(null), [suivre, setSuivre] = useState(true), [erreur, setErreur] = useState(false), [, forcer] = useState(0);
  const suivreRef = useRef(true), versionRef = useRef(-1);
  const cleMeta = useRef('');
  const lire = useCallback(async (force = false) => {
    try {
      // relecture légère : le contenu n'est retéléchargé que si l'élève l'a modifié (supabase/78)
      const rep = await (force || versionRef.current < 0 ? API.lire(id) : relire(id, versionRef.current));
      if (!rep) { setErreur(true); return; }
      const { etat: _e, inchange: _i, ...m } = rep; void _e; void _i;
      const cle = JSON.stringify(m);
      setErreur(false); if (cle !== cleMeta.current) { cleMeta.current = cle; setMeta(m); }   // nouvel affichage seulement si quelque chose a changé
      if (rep.inchange) return;
      if ((suivreRef.current || force || versionRef.current < 0) && rep.version !== versionRef.current) { versionRef.current = rep.version; setEtat(rep.etat); }
    } catch { setErreur(true); }
  }, [id]);
  useEffect(() => {
    const t0 = setTimeout(() => lire(), 0), t = setInterval(() => { if (!document.hidden) lire(); forcer(n => n + 1); }, 5000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [lire]);
  const manipuler = f => { suivreRef.current = false; setSuivre(false); setEtat(f); };
  const reprendre = () => { suivreRef.current = true; setSuivre(true); versionRef.current = -1; lire(true); };
  if (!etat) return <div className="gr-vide">{erreur ? 'Fenêtre indisponible.' : 'Chargement de la fenêtre de l’élève…'}</div>;
  const forme = formeEtat(etat);   // contenu d'un autre outil (document écrasé par erreur) : message au lieu d'une page vide ou d'un plantage
  if (forme && forme !== outil) return <div className="gr-avert" role="alert" data-doc-etranger>Ce document contient {NOM_CONTENU[forme] || 'le contenu d’un autre outil'} au lieu de son contenu habituel : il a sans doute été écrasé par erreur. L’élève peut le restaurer avec « Versions précédentes » (chronomètre, en haut de son document).</div>;
  return (
    <Corps etat={etat} setEtat={manipuler} vueProf infoImpression={outil === 'texte' ? { titre: meta?.titre, devoir: meta?.devoir_titre || meta?.cours?.titre, eleve: meta?.proprietaire } : undefined} entete={<>
      {meta?.devoir && <RetourProf key={id} copie={id} devoir={meta.devoir} surChangement={() => { lire(); surRetour && surRetour(); }}/>}
      <div className="gr-suivi" data-suivi-prof="1">
        <span><Pic n="eye"/> <b>{meta?.principal ? `Mon ${nom}` : meta?.titre}</b> de {meta?.proprietaire}{meta?.membres?.length ? ` (avec ${meta.membres.join(', ')})` : ''} · modifiée {depuis(meta?.maj)} · lecture seule</span>
        {suivre
          ? <span><Pic n="refresh"/> suivi en direct (toutes les 5 s)</span>
          : <button onClick={reprendre} style={stylePetitBouton(true, '#1f7a72')}><Pic n="refresh"/> Revenir à la fenêtre de l’élève</button>}
        {!suivre && <span>Vous manipulez une copie : rien n’est enregistré chez l’élève.</span>}
        {erreur && <span role="alert"><Pic n="warn"/> connexion perdue</span>}
        <span className="gr-note">{identifiant}</span>
      </div></>}/>
  );
}

// Même vue, seule dans un nouvel onglet (« Voir » dans les travaux des élèves) ; le titre de l'onglet nomme l'élève et le document
export function CopieEleveOnglet({ id, outil }) {
  const [type, setType] = useState(outil);
  useIconeOnglet(type);
  useEffect(() => { let vivant = true; API.lire(id).then(r => { if (vivant && r) { document.title = `${r.proprietaire || 'Élève'} · ${r.titre || NOM_OUTIL[outil] || ''}`; setType(typeDocument(outil, r)); } }).catch(() => {}); return () => { vivant = false; }; }, [id, outil]);
  return <div className="gr-racine" data-copie-onglet={id} style={{ textAlign: 'left' }}><Visionneuse id={id} identifiant="" outil={outil}/></div>;
}

export default function GrapheurEleveProf({ eleve, identifiant, outil = 'grapheur' }) {
  const [liste, setListe] = useState(undefined), [choix, setChoix] = useState(null);
  useEffect(() => {
    let vivant = true;
    API.listeEleve(eleve, outil).then(l => { if (vivant) { setListe(l); setChoix(l[0]?.id || null); } }).catch(() => { if (vivant) setListe(null); });
    return () => { vivant = false; };
  }, [eleve, outil]);
  if (liste === undefined) return <div className="gr-vide">Chargement…</div>;
  if (liste === null) return <div className="gr-avert">Le suivi du {NOM_OUTIL[outil] || outil} n’est pas disponible : les scripts SQL 34 et 35 ont-ils été exécutés dans Supabase ?</div>;
  if (liste.length === 0) return <div className="gr-note">{identifiant} n’a pas encore utilisé le {NOM_OUTIL[outil] || outil} (rien n’est enregistré).</div>;
  return (
    <div data-grapheur-eleve="1">
      {liste.length > 1 && <label className="gr-courbe-champ" style={{ marginBottom: 8 }}>Fenêtre
        <select value={choix || ''} onChange={ev => setChoix(ev.target.value)} className="gr-select" aria-label="Choisir la fenêtre de l’élève">
          {liste.map(x => <option key={x.id} value={x.id}>{x.principal ? `Mon ${NOM_OUTIL[outil] || outil}` : x.titre}{x.partagee && !x.principal ? ' (partagée)' : ''} — {depuis(x.maj)}</option>)}
        </select></label>}
      {choix && <Visionneuse key={choix} id={choix} identifiant={identifiant} outil={outil}/>}
    </div>
  );
}
