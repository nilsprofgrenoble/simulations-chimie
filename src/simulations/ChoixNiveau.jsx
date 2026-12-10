import { NIVEAUX_IMPOSABLES, niveauDeCle, avecNiveau } from "../devoirs";

// Niveau d'un exercice de montage dans un devoir : au choix de l'élève, ou imposé (facile, intermédiaire, expert). Il est porté par la clé (devoirs.js).
export const nomNiveau = cle => (NIVEAUX_IMPOSABLES.find(n => n[0] === niveauDeCle(cle)) || [])[1] || '';
export default function ChoixNiveau({ cle, onChange }) {
  return <select value={niveauDeCle(cle) || ''} onChange={e => onChange(avecNiveau(cle, e.target.value))} aria-label="Niveau de l’exercice de montage" data-niveau-impose={cle}
    style={{ marginLeft: 8, font: 'inherit', fontSize: 12.5, padding: '2px 4px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', maxWidth: 190 }}>
    <option value="">Niveau au choix de l’élève</option>
    {NIVEAUX_IMPOSABLES.map(([k, l]) => <option key={k} value={k}>Niveau imposé : {l}</option>)}
  </select>;
}
