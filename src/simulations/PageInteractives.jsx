import { useCallback, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { Essai } from '../CatalogueInteractif';
import { TYPES, ACTIVITES } from '../interactifListe';
import { useSession, estProf } from '../serveur';
import InteractivesParChapitre from './InteractivesParChapitre';
import InteractivesParType from './InteractivesParType';
import { lireSeanceInteractive, ecrireSeanceInteractive } from '../seanceInteractive';

// ====================================================
//  TOUTES les questions interactives du site, rangées par TYPE (pas par chapitre) : ?sim=601, menu « Mes outils ».
//  La liste vient d'interactifListe.js : une nouvelle activité apparaît ici sans rien ajouter.
// ====================================================
const NIVEAUX = ['2GT', '1G', 'TG', '1STL', 'TSTL', '1STI2D', 'TSTI2D', 'BTS'];
const BLEU = '#0b4f94';
const adresse = () => new URLSearchParams(window.location.search);

export function SimulationInteractives() {
  const session = useSession();
  const [type, setType] = useState(() => (TYPES[adresse().get('type')] ? adresse().get('type') : ''));
  const [niveau, setNiveau] = useState(() => { try { const v = window.localStorage.getItem('pv-interactives-niveau'); return NIVEAUX.includes(v) ? v : ''; } catch { return ''; } });
  const choisirNiveau = n => { setNiveau(n); try { window.localStorage.setItem('pv-interactives-niveau', n); } catch { /* sans mémoire */ } };
  // par chapitre (le rangement du professeur) ou par type d'activité (« ?type=… » y mène directement)
  const [parType, setParType] = useState(() => !!TYPES[adresse().get('type')]);
  const [essai, setEssai] = useState(null);
  const prof = estProf(session);
  const [choisies, setChoisies] = useState(() => lireSeanceInteractive().cles);
  const garder = cles => { setChoisies(cles); ecrireSeanceInteractive({ cles, faites: [] }); };
  const basculer = cle => garder(choisies.includes(cle) ? choisies.filter(c => c !== cle) : [...choisies, cle]);
  const basculerGroupe = (cles, dedans) => garder(dedans ? choisies.filter(c => !cles.includes(c)) : [...new Set([...choisies, ...cles])]);
  // vers le suivi de classe, onglet « Questions en direct » (SuiviProf.jsx lit « direct-preset »)
  const preparer = () => {
    try { window.sessionStorage.setItem('direct-preset', 'interactives'); } catch { /* on arrive sur la vue d’ensemble */ }
    window.location.assign(`${import.meta.env.BASE_URL}?sim=40`);
  };
  const fermer = useCallback(() => setEssai(null), []), aller = useCallback(i => setEssai(e => ({ ...e, i })), []);
  const duNiveau = ACTIVITES.filter(a => !niveau || a.niveaux.includes(niveau));
  return (
    <div data-page-interactives style={{ maxWidth: 760, margin: '0 auto', textAlign: 'left', display: 'grid', gap: 12, color: KIT.txt }}>
      <p data-aide-seance-interactive style={{ margin: 0, lineHeight: 1.5 }}>{prof ? <>Touchez une activité pour l’essayer, <b>+</b> pour la mettre dans votre séance.</> : 'Touchez une activité pour l’essayer. Enseignants : connectez-vous pour préparer une séance.'}</p>
      <div role="group" aria-label="Rangement" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: 4, background: '#e2e8f0', borderRadius: 14 }}>
        {[[false, 'Par chapitre'], [true, 'Par type d’activité']].map(([v, t]) => <button key={t} type="button" {...(v ? { 'data-par-type': true } : { 'data-par-chapitre-onglet': true })} aria-pressed={parType === v} onClick={() => { setParType(v); setType(''); }}
          style={{ minHeight: 44, border: 'none', borderRadius: 11, font: 'inherit', fontWeight: 800, fontSize: 14.5, cursor: 'pointer', background: parType === v ? '#fff' : 'transparent', color: parType === v ? BLEU : KIT.txt2, boxShadow: parType === v ? '0 1px 4px rgba(15,23,42,.15)' : 'none' }}>{t}</button>)}
      </div>
      {!parType && <>
        <div role="group" aria-label="Votre classe" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
          {NIVEAUX.map(n => <button key={n} type="button" data-niveau={n} aria-pressed={niveau === n} onClick={() => choisirNiveau(n)} style={{ ...stylePetitBouton(niveau === n, BLEU), minHeight: 48, padding: '4px 2px', fontSize: 15 }}>{n}</button>)}
        </div>
        {!niveau && <p style={{ margin: 0, color: KIT.txt2 }}>Choisissez votre classe : les activités s’affichent par chapitre, dans l’ordre du programme.</p>}
        {niveau && <InteractivesParChapitre key={niveau} niveau={niveau} prof={prof} choisies={choisies} basculer={basculerGroupe} essayer={liste => setEssai({ liste, i: 0 })}/>}
      </>}
      {parType && <>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 14.5 }}>Classe
          <select data-type-niveau value={niveau} onChange={e => choisirNiveau(e.target.value)} style={{ flex: 1, minHeight: 44, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', font: 'inherit', fontSize: 15, padding: '0 10px', color: KIT.txt }}>
            <option value="">Toutes les classes</option>
            {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <InteractivesParType type={type} setType={setType} liste={duNiveau} niveau={niveau} prof={prof} choisies={choisies} basculer={basculer} basculerGroupe={basculerGroupe} essayer={(liste, i) => setEssai({ liste, i })}/>
      </>}
      {prof && choisies.length > 0 && <div data-barre-seance style={{ position: 'sticky', bottom: 64, zIndex: 20, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: 10, borderRadius: 14, background: '#f0fdf4', border: '2px solid #15803d' }}>
        <b style={{ flex: '1 1 120px' }}>{choisies.length} question{choisies.length > 1 ? 's' : ''} choisie{choisies.length > 1 ? 's' : ''}</b>
        <button type="button" data-vider onClick={() => garder([])} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Tout retirer</button>
        <button type="button" data-preparer-seance onClick={preparer} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}>Préparer la séance</button>
      </div>}
      {essai && <Essai liste={essai.liste} i={essai.i} setI={aller} onFermer={fermer} prof={prof}/>}
    </div>);
}
