import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { SceneSelon } from '../VignettesSelon';
import { ACCROCHES } from '../accrochesSelon';
import { PRESENTATION } from '../selonModele';

// Une série « Selon vous » dans le menu des questions interactives : la même carte que sur les pages de chapitre.
const VERT = '#15803d';
export default function CarteSerie({ serie, liste, prof, choisies, basculer, essayer }) {
  const prise = liste.slice(0, 2).map(a => a.cle), choisie = prise.every(c => choisies.includes(c)), p = PRESENTATION[serie];
  return (
    <div data-ligne={serie} style={{ borderRadius: 18, overflow: 'hidden', background: '#fff', border: `${choisie ? 2.5 : 1}px solid ${choisie ? VERT : KIT.bord}`, display: 'flex', flexWrap: 'wrap', textAlign: 'left' }}>
      <div style={{ flex: '1 1 250px', minWidth: 0, background: '#f0f7ff', padding: '10px 10px 6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><SceneSelon serie={serie}/></div>
      <div style={{ flex: '1 1 260px', minWidth: 0, padding: '10px 14px 14px', display: 'grid', gap: 6, alignContent: 'center' }}>
        <b style={{ fontSize: 17, lineHeight: 1.35 }}>{ACCROCHES[serie]}</b>
        <span style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{p.titre} · {liste.length} situations{prof && <><br/>Idée testée : « {p.idee} »</>}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" data-essayer onClick={() => essayer(liste)} style={{ ...(prof ? stylePetitBouton(false) : styleBouton(true, VERT)), minHeight: 48, flex: '1 1 100px' }}>{prof ? 'Essayer' : 'Je réponds'}</button>
          {prof && <button type="button" data-choisir aria-pressed={choisie} onClick={() => basculer(prise, choisie)} style={{ ...styleBouton(true, VERT), minHeight: 48, flex: '2 1 160px' }}>{choisie ? '✓ Dans ma séance' : '+ Ajouter à ma séance'}</button>}
        </div>
      </div>
    </div>);
}
