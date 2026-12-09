import { useState, useEffect, useCallback, useRef } from "react";
import { Pic } from "../Pictos";
import { API, COURS } from "../grapheurClasse";
import { ouvrirOnglet, ouvrirCopie } from "../ouvertureFenetre";
import { IconeFichier } from "../IconeFichier";
import { typeDe } from "../typesFichier";
import { etatEleve, LIBELLE_ETAT, COULEUR_ETAT } from "../coursDevoirs";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { compter, docValide } from "./texteDoc";
import { normaliser } from "./tableurClasseur";
import "./MaClasse.css";

// ====================================================
//  VUE DE SALLE (professeur, pendant la séance) : une vignette par groupe (ou par élève), rafraîchie toutes les 20 s.
//  Le devoir ouvert et ses « frères » (mêmes titre, « · groupe A », « · groupe B »… créés par « Former plusieurs groupes ») sont réunis.
//  Pour chaque document : dernière modification, et un indice d'avancement (tableur : cases remplies et graphiques ; texte : mots et figures).
//  Hypothèse : « inactif » = aucune modification depuis 10 minutes (signal pour aller voir le groupe, pas un jugement).
// ====================================================
const PERIODE = 20000, INACTIF_MIN = 10;
const titreBase = t => String(t || '').replace(/\s*·\s*groupe\s+[A-Z]\s*$/i, '').trim();

function depuis(iso, maintenant) {
  if (!iso) return null;
  const m = Math.max(0, Math.round((maintenant - new Date(iso).getTime()) / 60000));
  return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : `il y a ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}
function indice(outil, etat) {
  if (!etat) return '';
  if (outil === 'texte') {
    if (!docValide(etat)) return 'vide';
    const figs = etat.ordre.filter(id => etat.b[id] && etat.b[id].t === 'fig').length, { mots } = compter(etat);
    return `${mots} mot${mots > 1 ? 's' : ''}${figs ? ` · ${figs} figure${figs > 1 ? 's' : ''}` : ''}`;
  }
  const cl = normaliser(etat), o = cl.ordre.map(id => cl.o[id]);
  const cases = o.reduce((s, x) => s + Object.values(x.c || {}).filter(v => v !== '' && v != null).length, 0);
  const graphes = o.reduce((s, x) => s + ((x.gx && x.gx.length) || 0), 0);
  return `${cases} case${cases > 1 ? 's' : ''} remplie${cases > 1 ? 's' : ''}${graphes ? ` · ${graphes} graphique${graphes > 1 ? 's' : ''}` : ' · pas de graphique'}`;
}

// Unités affichées : un groupe (copie partagée) ou un élève seul, pour chaque devoir
function unites(d) {
  const groupes = new Map(), seuls = [];
  for (const e of d.eleves || []) { if (e.groupe) { if (!groupes.has(e.groupe)) groupes.set(e.groupe, []); groupes.get(e.groupe).push(e); } else seuls.push([e]); }
  const tous = [...groupes.values(), ...seuls];
  // un document « modifiable par tous » est commun à tout le devoir : il n'est propre à une vignette que si le devoir n'en a qu'une
  const docs = (d.docs || []).filter(x => x.mode === 'copie' || (x.mode === 'commun' && tous.length === 1));
  const lettre = /·\s*groupe\s+([A-Z])\s*$/i.exec(d.titre || '');
  return tous.map((m, i, t) => ({
    cle: `${d.id}:${m[0].eleve}`, devoir: d, membres: m,
    nom: lettre && t.length === 1 ? `Groupe ${lettre[1].toUpperCase()}` : m.length > 1 ? `Groupe ${String.fromCharCode(65 + i)}` : null,
    docs: docs.map(x => {
      if (x.mode === 'commun') return { x, id: x.commun, commun: true };
      const e = m.find(y => y.copies && y.copies[x.id]);
      return { x, id: e ? e.copies[x.id].id : null, commun: false };
    }),
  }));
}

export default function VueSalle({ classe, devoir, fermer }) {
  const carnet = useCarnet();
  const [liste, setListe] = useState(null), [communs, setCommuns] = useState([]), [infos, setInfos] = useState({}), [maintenant, setMaintenant] = useState(() => Date.now()), [erreur, setErreur] = useState('');
  const vivant = useRef(true);
  const charger = useCallback(async () => {
    try {
      const tous = await COURS.devoirs(classe.id), base = titreBase(devoir.titre);
      const freres = (tous || []).filter(d => d.publie_le && titreBase(d.titre) === base);
      const ids = freres.length ? freres.map(d => d.id) : [devoir.id];
      const details = (await Promise.all(ids.map(id => COURS.detail(id).catch(() => null)))).filter(Boolean)
        .sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
      const u = details.flatMap(unites);
      const communs = details.flatMap(d => { const n = unites(d).length; return n > 1 ? (d.docs || []).filter(x => x.mode === 'commun' && x.commun).map(x => ({ x, id: x.commun, commun: true, devoir: d })) : []; });
      const lus = {};
      await Promise.all([...new Set([...u.flatMap(x => x.docs.map(y => y.id)), ...communs.map(y => y.id)].filter(Boolean))].map(async id => {
        try { const r = await API.lire(id); if (r) lus[id] = { maj: r.maj, etat: r.etat }; } catch { /* document illisible : vignette sans indice */ }
      }));
      if (!vivant.current) return;
      setListe(u); setCommuns(communs); setInfos(lus); setMaintenant(Date.now()); setErreur('');
    } catch (e) { if (vivant.current) setErreur((e && e.message) || 'Lecture impossible pour le moment.'); }
  }, [classe.id, devoir.id, devoir.titre]);
  useEffect(() => {
    vivant.current = true;
    const t0 = setTimeout(charger, 0), t = setInterval(() => { if (!document.hidden) charger(); }, PERIODE);
    return () => { vivant.current = false; clearTimeout(t0); clearInterval(t); };
  }, [charger]);

  const derniere = u => Math.max(0, ...u.docs.map(y => (infos[y.id] && infos[y.id].maj ? new Date(infos[y.id].maj).getTime() : 0)));
  return <div className="vs" data-vue-salle>
    <div className="vs-haut">
      <b><Pic n="eye"/> Vue de salle · {titreBase(devoir.titre)}</b>
      <span className="gr-note">Actualisée toutes les 20 s · {liste ? `${liste.length} groupe${liste.length > 1 ? 's' : ''} ou élève${liste.length > 1 ? 's' : ''}` : 'chargement…'}</span>
      <span style={{ flex: 1 }}/>
      <button type="button" className="mc-lien" onClick={charger}><Pic n="refresh"/>Actualiser</button>
      {fermer && <button type="button" className="mc-bouton" onClick={fermer} data-fermer-salle>Fermer</button>}
    </div>
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/>{erreur}</div>}
    {communs.map(y => { const i = infos[y.id]; return <div key={y.id} className="vs-commun" data-commun-salle>
      <IconeFichier type={typeDe(y.x.outil, false)} t={18}/><span><b>{y.x.titre}</b> · commun à tous les élèves · modifié {i ? depuis(i.maj, maintenant) : '…'}{i ? ` · ${indice(y.x.outil, i.etat)}` : ''}</span>
      <button type="button" className="mc-lien" onClick={() => ouvrirOnglet(y.x.outil, y.id)} aria-label={`Voir ${y.x.titre}`}><Pic n="external"/></button></div>; })}
    <div className="vs-grille">{(liste || []).map(u => {
      const st = u.membres.map(etatEleve).sort((a, b) => ['rendu', 'corrige', 'en_cours', 'renvoye', 'ouvert', 'afaire'].indexOf(a) - ['rendu', 'corrige', 'en_cours', 'renvoye', 'ouvert', 'afaire'].indexOf(b))[0];
      const der = derniere(u), inactif = der && st !== 'rendu' && st !== 'corrige' && maintenant - der > INACTIF_MIN * 60000;
      return <section key={u.cle} className={'vs-carte' + (inactif ? ' vs-inactif' : '') + (st === 'rendu' || st === 'corrige' ? ' vs-rendu' : '')} data-vignette={u.membres.map(m => m.identifiant).join(',')}>
        <div className="vs-carte-haut">
          <b>{u.nom || nomAffiche(carnet, u.membres[0].identifiant)}</b>
          <span className="mc-pastille" style={{ color: COULEUR_ETAT[st], borderColor: COULEUR_ETAT[st] }}>{LIBELLE_ETAT[st]}</span>
        </div>
        {u.nom && <div className="vs-membres">{u.membres.map(m => nomAffiche(carnet, m.identifiant)).join(', ')}</div>}
        <div className="vs-derniere">{der ? <>Dernière modification <b>{depuis(new Date(der).toISOString(), maintenant)}</b>{inactif && <span className="vs-alerte"> · rien depuis {INACTIF_MIN} min</span>}</> : <span className="gr-note">Aucun document ouvert pour l’instant</span>}</div>
        <ul className="vs-docs">{u.docs.map(y => {
          const i = y.id && infos[y.id];
          return <li key={y.x.id}>
            <IconeFichier type={typeDe(y.x.outil, y.x.outil === 'texte')} t={18}/>
            <span className="vs-doc-nom" title={y.x.titre}>{y.x.titre}</span>
            <span className="gr-note vs-indice">{!y.id ? 'pas encore ouvert' : i ? indice(y.x.outil, i.etat) : '…'}</span>
            {y.id && <button type="button" className="mc-lien" onClick={() => (y.commun ? ouvrirOnglet(y.x.outil, y.id) : ouvrirCopie(y.x.outil, y.id))} title="Voir dans un nouvel onglet" aria-label={`Voir ${y.x.titre}`}><Pic n="external"/></button>}
          </li>;
        })}</ul>
      </section>;
    })}</div>
  </div>;
}
