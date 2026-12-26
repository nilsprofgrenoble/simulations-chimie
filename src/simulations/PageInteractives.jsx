import { useCallback, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { Essai } from '../CatalogueInteractif';
import { TYPES, ACTIVITES } from '../interactifListe';
import { useSession, estProf } from '../serveur';

// ====================================================
//  TOUTES les questions interactives du site, rangées par TYPE (pas par chapitre) : ?sim=601, menu « Mes outils ».
//  La liste vient d'interactifListe.js : une nouvelle activité apparaît ici sans rien ajouter.
// ====================================================
const NIVEAUX = ['2GT', '1G', 'TG', '1STL', 'TSTL', 'BTS'];
const GESTES = {
  doigt: 'Toucher le bon endroit sur un schéma ou une courbe.',
  pari: 'Dessiner la courbe attendue avant de voir la vraie.',
  invisible: 'Composer le contenu d’un bécher, ion par ion.',
  rate: 'Retrouver l’erreur de manipulation derrière une courbe étrange.',
};
const BLEU = '#0b4f94';
const adresse = () => new URLSearchParams(window.location.search);

export function SimulationInteractives() {
  const session = useSession();
  const [type, setType] = useState(() => (TYPES[adresse().get('type')] ? adresse().get('type') : ''));
  const [niveau, setNiveau] = useState(''), [essai, setEssai] = useState(null);
  const fermer = useCallback(() => setEssai(null), []), aller = useCallback(i => setEssai(e => ({ ...e, i })), []);
  const duNiveau = ACTIVITES.filter(a => !niveau || a.niveaux.includes(niveau));
  const groupes = Object.keys(TYPES).filter(k => !type || k === type).map(k => ({ k, liste: duNiveau.filter(a => a.type === k) })).filter(g => g.liste.length);
  const puce = (k, texte, n) => <button key={k} type="button" data-puce-type={k || 'tous'} aria-pressed={type === k} onClick={() => setType(k)}
    style={{ ...stylePetitBouton(type === k, BLEU), minHeight: 44, borderRadius: 999 }}>{texte} · {n}</button>;
  return (
    <div data-page-interactives style={{ maxWidth: 760, margin: '0 auto', textAlign: 'left', display: 'grid', gap: 12, color: KIT.txt }}>
      <p style={{ margin: 0, lineHeight: 1.5, color: KIT.txt2 }}>La correction s’affiche tout de suite, et rien n’est enregistré.</p>
      <div role="group" aria-label="Type de question" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {puce('', 'Tous les types', duNiveau.length)}
        {Object.entries(TYPES).map(([k, t]) => puce(k, t, duNiveau.filter(a => a.type === k).length))}
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, fontSize: 15 }}>Niveau
        <select data-filtre-niveau value={niveau} onChange={e => setNiveau(e.target.value)} style={{ minHeight: 44, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 8px' }}>
          <option value="">Tous les niveaux</option>
          {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      {groupes.map(({ k, liste }) => <section key={k} data-groupe={k} aria-label={TYPES[k]} style={{ display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <div style={{ flex: '1 1 220px', minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 18, color: BLEU }}>{TYPES[k]} ({liste.length})</h3>
            <span style={{ fontSize: 14, color: KIT.txt2 }}>{GESTES[k]}</span>
          </div>
          <button type="button" data-essayer-suite onClick={() => setEssai({ liste, i: 0 })} style={{ ...styleBouton(true, BLEU), minHeight: 44 }}>Essayer à la suite</button>
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
          {liste.map((a, i) => <li key={a.id} data-activite={a.type} style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '6px 10px', background: '#fff' }}>
            <span style={{ flex: 1, minWidth: 0, lineHeight: 1.4 }}><b style={{ fontSize: 15 }}>{a.nom}</b><br/><span style={{ fontSize: 13.5, color: KIT.txt2 }}>{a.niveaux.join(', ')}</span></span>
            <button type="button" data-essayer onClick={() => setEssai({ liste, i })} style={{ ...stylePetitBouton(false), minHeight: 44, flex: 'none' }}>Essayer</button>
          </li>)}
        </ul>
      </section>)}
      {!groupes.length && <p style={{ margin: 0, color: KIT.txt2 }}>Aucune question de ce type à ce niveau pour l’instant.</p>}
      {essai && <Essai liste={essai.liste} i={essai.i} setI={aller} onFermer={fermer} prof={estProf(session)}/>}
    </div>);
}
