import { useState } from 'react';
import { KIT, Etoiles } from '../commun';
import { useCarnet, nomAffiche } from '../carnetEleves';
import { CHAPITRES_AIDE } from '../aideChapitres';
import { SERIES_AIDE } from '../aideSeries';
import { CHAPITRES } from '../chapitres';
import { tableauPasAPas } from '../aideSuivi';
import { etoilesSeance } from '../carnet';

// Suivi professeur > Résultats > Pas à pas : les étoiles de « l'aide qui s'efface », élève par élève et type par type.
const nomChapitre = id => { const c = CHAPITRES.find(x => x.id === id); return c ? `${c.niveau} · ${c.label.replace(/^[^\p{L}\d]+/u, '')}` : id; };   // sans le pictogramme du libellé

export function PasAPasProf({ eleves, lignes, chapitresEnCours = [] }) {
  const carnet = useCarnet();
  const [chap, setChap] = useState(() => {
    const ids = Object.keys(CHAPITRES_AIDE);
    const travailles = ids.filter(id => lignes.some(l => String(l.cle).startsWith(`0:aide.${id}.`)));
    return travailles.find(id => chapitresEnCours.includes(id)) || travailles[0] || ids.find(id => chapitresEnCours.includes(id)) || 'tstl-regulation';
  });
  const familles = SERIES_AIDE[chap].familles;
  const rangs = tableauPasAPas(eleves, lignes, chap, familles.map(f => f.id), etoilesSeance);
  const commences = rangs.filter(r => r.cases.some(c => c !== null)).length;
  const cellule = { padding: '8px 10px', borderBottom: '1px solid #e3eaf3', textAlign: 'center', whiteSpace: 'nowrap' };
  const premiere = { ...cellule, textAlign: 'left', position: 'sticky', left: 0, background: '#fff', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' };
  return (
    <div data-pas-a-pas>
      <label style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8, fontSize: 14, color: KIT.txt2 }}>
        Chapitre
        <select className="sp-select" value={chap} onChange={e => setChap(e.target.value)} style={{ maxWidth: '100%' }}>
          {Object.keys(CHAPITRES_AIDE).map(id => <option key={id} value={id}>{nomChapitre(id)}</option>)}
        </select>
      </label>
      <p style={{ margin: '0 0 10px', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>
        <b>{commences}</b> élève{commences > 1 ? 's' : ''} sur {eleves.length} {commences > 1 ? 'ont' : 'a'} commencé. 1 étoile : trois lignes faites ; 2 : tout fait ; 3 : un exercice entier sans aide.
      </p>
      <div style={{ overflowX: 'auto', background: '#fff', border: '1px solid #d5dfeb', borderRadius: 14 }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}>
          <thead><tr><th style={premiere}>Élève</th>{familles.map(f => <th key={f.id} style={cellule}>{f.court}</th>)}</tr></thead>
          <tbody>
            {rangs.map(r => (
              <tr key={r.identifiant} data-eleve={r.identifiant}>
                <th scope="row" style={{ ...premiere, fontWeight: 600 }} title={nomAffiche(carnet, r.identifiant)}>{nomAffiche(carnet, r.identifiant)}</th>
                {r.cases.map((n, i) => <td key={familles[i].id} style={cellule}>
                  {n === null ? <span style={{ color: '#94a3b8' }} aria-label="pas commencé">–</span> : n === 0 ? <span style={{ color: KIT.txt2, fontSize: 12.5 }}>commencé</span> : <Etoiles n={n} />}
                </td>)}
              </tr>))}
          </tbody>
        </table>
      </div>
      <p style={{ margin: '8px 2px 0', fontSize: 13, color: KIT.txt2 }}>« – » : rien d’enregistré. Un élève apparaît « commencé » dès qu’il a terminé un exercice avec au moins une ligne à faire.</p>
    </div>);
}
