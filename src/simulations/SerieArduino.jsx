// Fil de la série « Apprendre Arduino sans carte » (462, 463, 465, 466) : ligne discrète en tête de chaque simulation
// et bouton « Suite » en fin de parcours. Un seul endroit pour les numéros : si la série change, on ne modifie que ce fichier.
import { KIT, styleBouton } from '../commun';

const BLEU = '#0369a1';
const SERIE_ARDUINO = [
  { sim: 462, nom: 'Le montage' },
  { sim: 463, nom: 'Brancher et téléverser' },
  { sim: 465, nom: 'Lire et modifier le programme' },
  { sim: 466, nom: 'Piloter la carte depuis l’ordinateur' },
];

const adresse = sim => `${typeof window === 'undefined' ? '' : window.location.origin + import.meta.env.BASE_URL}?sim=${sim}`;

// « Apprendre Arduino sans carte : 1/4 · 2/4 · 3/4 · 4/4 », la simulation en cours n'est pas cliquable
export function LigneSerieArduino({ courant }) {
  return (
    <nav aria-label="Série Apprendre Arduino sans carte" style={{ fontSize: 12.5, color: KIT.txt2, marginBottom: 6, display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'baseline' }}>
      <span>Apprendre Arduino sans carte :</span>
      {SERIE_ARDUINO.map((e, i) => {
        const txt = `${i + 1}/${SERIE_ARDUINO.length}`;
        return (
          <span key={e.sim} style={{ display: 'inline-flex', gap: 4 }}>
            {i > 0 && <span aria-hidden="true">·</span>}
            {e.sim === courant
              ? <strong aria-current="page" title={e.nom} style={{ color: KIT.txt }}>{txt}</strong>
              : <a href={adresse(e.sim)} title={e.nom} aria-label={`Simulation ${txt} : ${e.nom}`} style={{ color: BLEU, textDecoration: 'underline', padding: '6px 2px' }}>{txt}</a>}
          </span>);
      })}
    </nav>);
}

// bouton « Suite : … » vers la simulation suivante de la série
export function BoutonSuiteArduino({ vers, libelle }) {
  return <button onClick={() => { window.location.assign(adresse(vers)); }} style={{ ...styleBouton(true, BLEU), minHeight: 44 }}>{libelle}</button>;
}
