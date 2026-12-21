// Fil de la série « Apprendre Arduino sans carte » (462, 463, 465, 466) : bandeau bien visible en tête de chaque simulation,
// choix « parcours élèves / parcours enseignant » et bouton « Suite » en fin de parcours.
// Un seul endroit pour les numéros : si la série change, on ne modifie que ce fichier.
import { KIT, styleBouton, ORANGE_GUIDE } from '../commun';

const BLEU = '#0369a1';
const SERIE_ARDUINO = [
  { sim: 462, nom: 'Le montage' },
  { sim: 463, nom: 'Brancher et téléverser' },
  { sim: 465, nom: 'Lire et modifier le programme' },
  { sim: 466, nom: 'Piloter la carte depuis l’ordinateur' },
];

const adresse = sim => `${typeof window === 'undefined' ? '' : window.location.origin + import.meta.env.BASE_URL}?sim=${sim}`;

const CSS = `
  .sa-grille { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  @media (max-width: 760px) { .sa-grille { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .sa-carte { display: flex; align-items: center; gap: 10px; min-height: 56px; box-sizing: border-box; padding: 8px 12px; border-radius: 14px; text-decoration: none; line-height: 1.25; width: 100%; }
  .sa-num { flex: none; width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; }
  .sa-choix { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @media (max-width: 560px) { .sa-choix { grid-template-columns: minmax(0, 1fr); } }
`;

// Bandeau « Apprendre Arduino sans carte » : les 4 simulations en 4 cartes numérotées ; celle en cours est en bleu plein
export function LigneSerieArduino({ courant }) {
  const rang = SERIE_ARDUINO.findIndex(e => e.sim === courant) + 1;
  return (
    <nav aria-label="Série Apprendre Arduino sans carte" style={{ background: '#f0f9ff', border: '1.5px solid #bae6fd', borderRadius: 18, padding: '10px 12px 12px', marginBottom: 12, textAlign: 'left' }}>
      <style>{CSS}</style>
      <div style={{ fontSize: 14.5, fontWeight: 700, color: '#075985', marginBottom: 8, lineHeight: 1.35 }}>
        Apprendre Arduino sans carte : 4 simulations à suivre dans l’ordre
        {rang > 0 && <span style={{ fontWeight: 600, color: KIT.txt2 }}> (vous êtes à la simulation {rang} sur 4)</span>}
      </div>
      <ol className="sa-grille">
        {SERIE_ARDUINO.map((e, i) => {
          const n = i + 1;
          const ici = e.sim === courant;
          const contenu = (<>
            <span className="sa-num" aria-hidden="true" style={ici ? { background: 'white', color: BLEU } : { background: BLEU, color: 'white' }}>{n}</span>
            <span style={{ display: 'grid', gap: 1, minWidth: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{e.nom}</span>
              {ici && <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.95 }}>Vous êtes ici</span>}
            </span></>);
          return (
            <li key={e.sim} style={{ display: 'flex' }}>
              {ici
                ? <div className="sa-carte" aria-current="page" style={{ background: BLEU, color: 'white', border: `2px solid ${BLEU}` }}>{contenu}</div>
                : <a className="sa-carte" href={adresse(e.sim)} aria-label={`Aller à la simulation ${n} sur ${SERIE_ARDUINO.length} : ${e.nom}`} style={{ background: 'white', color: BLEU, border: `2px solid ${BLEU}` }}>{contenu}</a>}
            </li>);
        })}
      </ol>
      <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 8, lineHeight: 1.45 }}>Chacune des 4 simulations propose <strong>deux parcours guidés</strong> : un <strong>parcours élèves</strong> et un <strong>parcours enseignant</strong>.</div>
    </nav>);
}

// Choix du parcours guidé dans la simulation en cours : « parcours élèves » ou « parcours enseignant », deux grosses cartes.
//  parc : 1 (élèves) ou 2 (enseignant) ; setParc : change de parcours ;
//  nbEleves, nbProf : nombre d'étapes de chaque parcours ; etapeEleves, etapeProf : étape atteinte (0 si jamais commencé).
export function ChoixParcoursArduino({ parc, setParc, nbEleves, nbProf, etapeEleves = 0, etapeProf = 0 }) {
  const choix = [
    { k: 1, titre: 'Parcours élèves', n: nbEleves, etape: etapeEleves, sous: 'On fait soi-même, étape par étape. À suivre aussi si vous découvrez Arduino.' },
    { k: 2, titre: 'Parcours enseignant', n: nbProf, etape: etapeProf, sous: 'Préparer la séance : ce qu’on dit aux élèves, les pannes à prévoir.' },
  ];
  return (
    <div role="group" aria-label="Choisir le parcours guidé" style={{ marginBottom: 12 }}>
      <style>{CSS}</style>
      <div style={{ fontSize: 14, fontWeight: 800, color: KIT.txt, marginBottom: 6 }}>Cette simulation a 2 parcours guidés : choisissez le vôtre</div>
      <div className="sa-choix">
        {choix.map(c => {
          const actif = parc === c.k;
          return (
            <button key={c.k} type="button" aria-pressed={actif} onClick={() => setParc(c.k)}
              style={{ ...styleBouton(actif, ORANGE_GUIDE), display: 'grid', gap: 2, textAlign: 'left', minHeight: 60, padding: '9px 14px', borderRadius: 14, color: actif ? '#1f1300' : KIT.txt, borderWidth: 2, borderColor: actif ? '#b45309' : '#f5a31a' }}>
              <span style={{ fontSize: 15, fontWeight: 800 }}>{actif ? '● ' : '○ '}{c.titre} <span style={{ fontWeight: 600 }}>· {c.n} étapes</span>{c.etape > 0 && <span style={{ fontWeight: 600 }}> · reprise à l’étape {c.etape + 1}</span>}</span>
              <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35 }}>{c.sous}</span>
            </button>);
        })}
      </div>
    </div>);
}

// bouton « Suite : … » vers la simulation suivante de la série
export function BoutonSuiteArduino({ vers, libelle }) {
  return <button onClick={() => { window.location.assign(adresse(vers)); }} style={{ ...styleBouton(true, BLEU), minHeight: 44 }}>{libelle}</button>;
}
