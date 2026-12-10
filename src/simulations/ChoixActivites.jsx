import { useMemo, useState } from "react";
import { Pic } from "../Pictos";
import { cleBase } from "../devoirs";
import ChoixNiveau from "./ChoixNiveau";
import { catalogueDevoirs } from "./catalogue";
import { CODES } from "../codes";
import { NIVEAUX_CHAPITRES, CHAPITRES, chapitresDeSim, chapitresDuDomaine } from "../chapitres";

// ═════════════════════════════════════════════════════════════════
//  Choix des activités d'un devoir (simulations, défis, exercices) : recherche tolérante (accents, majuscules, code type VAL181)
//  + filtres type / niveau / chapitre, sans rien taper. Les éléments viennent de catalogueDevoirs (clé « sim:<id> » ou « atelier:exercice »).
// ═════════════════════════════════════════════════════════════════

const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const PAR_ATELIER = Object.fromEntries(Object.entries(CODES).map(([code, [atelier, ex]]) => [`${atelier}:${ex}`, code]));
const NOM_TYPE = i => (i.comp === 'DÉFI' ? 'Défi' : i.comp === 'SIM' ? 'Simulation' : i.comp);
const TYPES = [['tout', 'Tout'], ['sim', 'Simulations'], ['defi', 'Défis'], ['exo', 'Exercices']];
const typeDe = i => (i.comp === 'SIM' ? 'sim' : i.comp === 'DÉFI' ? 'defi' : 'exo');

let CACHE = null;
function elements() {
  if (CACHE) return CACHE;
  CACHE = catalogueDevoirs().map(i => {
    const code = i.atelier ? PAR_ATELIER[`${i.atelier}:${i.ex}`] || '' : '';
    const chaps = i.sim != null ? chapitresDeSim(Number(i.sim)) : i.domaine ? chapitresDuDomaine(i.domaine) : [];
    return { ...i, code, type: typeDe(i), chaps: chaps.map(c => c.id), niveaux: [...new Set(chaps.map(c => c.niveau))], texte: norm(`${i.titre} ${i.comp} ${code} ${i.domaine || ''}`) };
  });
  return CACHE;
}

export default function ChoixActivites({ cles, setCles, max }) {
  const items = elements();
  const par = useMemo(() => new Map(items.map(i => [i.cle, i])), [items]);
  const [q, setQ] = useState(''), [type, setType] = useState('tout'), [niveau, setNiveau] = useState(''), [chap, setChap] = useState(''), [nb, setNb] = useState(12);
  const chapitres = niveau ? CHAPITRES.filter(c => c.niveau === niveau) : [];
  const mots = norm(q).split(' ').filter(Boolean);
  const actif = mots.length > 0 || type !== 'tout' || niveau !== '' || chap !== '';
  const trouves = useMemo(() => {
    if (!actif) return [];
    const compact = norm(q).replace(/\s/g, '');
    const bases = cles.map(cleBase);
    const l = items.filter(i => !bases.includes(i.cle)
      && (type === 'tout' || i.type === type)
      && (!niveau || i.niveaux.includes(niveau))
      && (!chap || i.chaps.includes(chap))
      && (!mots.length || mots.every(m => i.texte.includes(m)) || (compact.length >= 3 && i.code && norm(i.code).startsWith(compact))));
    const rang = i => { const t = norm(i.titre); return mots.length && i.code && norm(i.code) === compact ? 0 : mots.length && t.startsWith(mots[0]) ? 1 : mots.length && t.includes(mots[0]) ? 2 : 3; };
    const ordreType = { sim: 0, defi: 1, exo: 2 };
    return l.map((i, k) => ({ i, k })).sort((a, b) => rang(a.i) - rang(b.i) || ordreType[a.i.type] - ordreType[b.i.type] || a.k - b.k).map(x => x.i);
  }, [items, cles, q, type, niveau, chap, actif]);   // eslint-disable-line react-hooks/exhaustive-deps
  const choisir = i => { setCles([...cles, i.cle]); };
  return <div className="mc-activites" data-activites="1">
    <h4 className="mc-sous-titre">Activités de simulation <span className="gr-note">({cles.length}/{max}, facultatif)</span></h4>
    <p className="gr-note">Parcours guidé d’une simulation, défi ou exercices à faire en plus (ou à la place) des documents. Ils sont corrigés automatiquement et comptés après la création du devoir.</p>
    {cles.length > 0 && <ul className="mc-cles">{cles.map(c => { const it = par.get(cleBase(c)); return <li key={c} data-activite={c}><span><b>{it ? NOM_TYPE(it) : 'Activité'}</b> · {it?.titre || c}{it?.code && <span className="mc-code">{it.code}</span>}{it?.montage && <ChoixNiveau cle={c} onChange={k => setCles(cles.map(x => (x === c ? k : x)))}/>}</span>
      <button onClick={() => setCles(cles.filter(x => x !== c))} className="mc-lien mc-rouge" aria-label={`Retirer ${it?.titre || c}`}>Retirer</button></li>; })}</ul>}
    {cles.length < max && <>
      <input value={q} onChange={e => { setQ(e.target.value); setNb(12); }} className="mc-champ" placeholder="Un mot du titre ou un code (VAL181)" aria-label="Chercher une activité" data-chercher-activite="1"/>
      <div className="mc-filtres" data-filtres-activite>
        <div className="mc-puces" role="group" aria-label="Type d’activité">{TYPES.map(([k, l]) => <button key={k} type="button" className={'mc-puce' + (type === k ? ' mc-puce-on' : '')} aria-pressed={type === k} onClick={() => { setType(k); setNb(12); }}>{l}</button>)}</div>
        <select className="mc-champ mc-select" value={niveau} onChange={e => { setNiveau(e.target.value); setChap(''); setNb(12); }} aria-label="Niveau" data-filtre-niveau>
          <option value="">Tous les niveaux</option>{NIVEAUX_CHAPITRES.map(n => <option key={n.key} value={n.key}>{n.label}</option>)}</select>
        {niveau && <select className="mc-champ mc-select" value={chap} onChange={e => { setChap(e.target.value); setNb(12); }} aria-label="Chapitre" data-filtre-chapitre>
          <option value="">Tous les chapitres</option>{chapitres.map(c => <option key={c.id} value={c.id}>{c.label.replace(/^\S+\s/, '')}</option>)}</select>}
        {actif && <button type="button" className="mc-lien" onClick={() => { setQ(''); setType('tout'); setNiveau(''); setChap(''); }}>Tout effacer</button>}
      </div>
      {!actif && <p className="gr-note">Tape un mot, ou choisis un type, un niveau, un chapitre pour parcourir.</p>}
      {actif && <p className="gr-note" data-nb-trouves>{trouves.length === 0 ? 'Aucun résultat : essaie un autre mot, ou élargis les filtres.' : `${trouves.length} résultat${trouves.length > 1 ? 's' : ''}`}</p>}
    </>}
    {trouves.length > 0 && cles.length < max && <ul className="mc-cles mc-trouves">{trouves.slice(0, nb).map(i => <li key={i.cle}><span><b>{NOM_TYPE(i)}</b> · {i.titre}{i.code && <span className="mc-code">{i.code}</span>}</span>
      <button onClick={() => choisir(i)} className="mc-lien" data-ajouter-activite={i.cle}><Pic n="plus"/>Ajouter</button></li>)}
      {trouves.length > nb && <li><button className="mc-lien" onClick={() => setNb(n => n + 12)} data-plus-resultats>Afficher plus ({trouves.length - nb} autres)</button></li>}</ul>}
  </div>;
}
