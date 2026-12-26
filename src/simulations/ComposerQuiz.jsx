import { useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { ACTIVITES, TYPES } from '../interactifListe';
import { lieuxDe } from '../interactifChapitres';
import { BANQUE_DIRECT } from './directBanque';
import { TexteDirect } from './TexteDirect';
import { FigureDirect } from './DirectFigures';

// ====================================================
//  COMPOSER UN QUIZ : un seul écran pour choisir dans TOUTE la banque (tous niveaux, tous chapitres) et les questions interactives,
//  puis lancer la séance. Tout compte au classement, sauf les paris dessinés ; les interactives se lancent une par une.
// ====================================================
const NIVEAUX = ['2GT', '1G', 'TG', '1STL', 'TSTL', 'STI2D', '1STI2D', 'TSTI2D', 'BTS'];
const PAS = 30;
const BANQUE = Object.entries(BANQUE_DIRECT).flatMap(([chap, B]) => B.questions.map(q => ({ id: `${chap}:${q.id}`, chaps: [chap], niveaux: [B.niveau], genre: q.type === 'num' ? 'calcul' : 'quali', texte: q.enonce, q })));
const GESTES = ACTIVITES.map(a => ({ id: `i:${a.cle}`, chaps: lieuxDe(a.cle).map(l => l.chap), niveaux: a.niveaux, genre: 'geste', texte: a.nom, a }));
const TOUT = [...BANQUE, ...GESTES];
const GENRES = [['', 'Toutes'], ['quali', 'QCM sans calcul'], ['calcul', 'Avec calcul'], ['geste', 'Interactives']];
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VERT = '#15803d', BLEU = '#0b4f94';
const champ = { minHeight: 44, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 8px', minWidth: 0, width: '100%', boxSizing: 'border-box' };

export default function ComposerQuiz({ interactivesInitiales = [], occupe, erreur, onLancer, onFermer, entete }) {
  const [niveau, setNiveau] = useState(''), [chap, setChap] = useState(''), [genre, setGenre] = useState(''), [mot, setMot] = useState(''), [n, setN] = useState(PAS), [voirListe, setVoirListe] = useState(false);
  const [choisies, setChoisies] = useState(() => interactivesInitiales.map(cle => `i:${cle}`).filter(id => TOUT.some(x => x.id === id)));
  const filtrer = f => { f(); setN(PAS); };
  const basculer = id => setChoisies(l => (l.includes(id) ? l.filter(x => x !== id) : [...l, id]));
  const niveaux = NIVEAUX.filter(v => TOUT.some(x => x.niveaux.includes(v)));
  const chapitres = Object.entries(BANQUE_DIRECT).filter(([, B]) => !niveau || B.niveau === niveau);
  const trouvees = TOUT.filter(x => (!niveau || x.niveaux.includes(niveau)) && (!chap || x.chaps.includes(chap)) && (!genre || x.genre === genre) && (!mot.trim() || plat(x.texte).includes(plat(mot.trim()))));
  const liste = voirListe ? choisies.map(id => TOUT.find(x => x.id === id)) : trouvees.slice(0, n);
  const lancer = () => {
    const prises = choisies.map(id => TOUT.find(x => x.id === id));
    onLancer(prises.filter(x => x.q).map(x => x.q), prises.filter(x => x.a).map(x => x.a.cle));
  };
  const nbGestes = choisies.filter(id => id.startsWith('i:')).length;
  return (
    <div data-composer-quiz style={{ display: 'grid', gap: 10, maxWidth: 760, textAlign: 'left', color: KIT.txt }}>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0, fontSize: 21 }}>Composer un quiz</h3>
        <button type="button" onClick={onFermer} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Fermer</button>
      </div>
      {entete}
      {!voirListe && <>
        <input type="search" data-quiz-mot aria-label="Chercher un mot" placeholder="Chercher un mot : titrage, lentille…" value={mot} onChange={e => filtrer(() => setMot(e.target.value))} style={champ}/>
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)' }}>
          <select data-quiz-niveau aria-label="Niveau" value={niveau} onChange={e => filtrer(() => { setNiveau(e.target.value); setChap(''); })} style={champ}>
            <option value="">Niveaux</option>{niveaux.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
          <select data-quiz-chapitre aria-label="Chapitre" value={chap} onChange={e => filtrer(() => setChap(e.target.value))} style={champ}>
            <option value="">Tous les chapitres</option>{chapitres.map(([k, B]) => <option key={k} value={k}>{B.niveau} · {B.titre}</option>)}
          </select>
        </div>
        <div role="group" aria-label="Type de question" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {GENRES.map(([k, t]) => <button key={k} type="button" data-quiz-genre={k || 'tous'} aria-pressed={genre === k} onClick={() => filtrer(() => setGenre(k))} style={{ ...stylePetitBouton(genre === k, BLEU), minHeight: 44, borderRadius: 999 }}>{t}</button>)}
        </div>
        <span style={{ fontSize: 14, color: KIT.txt2 }}>{trouvees.length} question{trouvees.length > 1 ? 's' : ''}. Touchez une question pour la choisir.</span>
      </>}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {liste.map(x => {
          const pris = choisies.includes(x.id);
          return <li key={x.id}>
            <button type="button" data-quiz-question={x.genre} aria-pressed={pris} onClick={() => basculer(x.id)} style={{ width: '100%', textAlign: 'left', font: 'inherit', color: KIT.txt, cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 10px', minHeight: 44, borderRadius: 10, border: `${pris ? 2 : 1}px solid ${pris ? VERT : KIT.bord}`, background: pris ? '#f0fdf4' : '#fff' }}>
              <b aria-hidden="true" style={{ flex: 'none', width: 24, color: VERT, fontSize: 18 }}>{pris ? '✓' : '+'}</b>
              <span style={{ minWidth: 0, lineHeight: 1.4 }}>
                <span style={{ fontSize: 14.5 }}>{x.q ? <TexteDirect t={x.texte}/> : <b>{x.texte}</b>}</span>
                {x.q?.figure && pris && <FigureDirect cle={x.q.figure} largeurMax={280} style={{ margin: '6px 0' }}/>}
                <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2 }}>{x.niveaux.join(', ')} · {x.a ? `${TYPES[x.a.type]}${x.a.type === 'pari' ? ' · hors classement' : ''}` : `${BANQUE_DIRECT[x.chaps[0]].titre}${x.q.type === 'num' ? ' · calcul' : ''}${x.q.figure ? ' · avec schéma' : ''}`}</span>
              </span>
            </button>
          </li>;
        })}
      </ul>
      {!voirListe && trouvees.length > n && <button type="button" data-quiz-plus onClick={() => setN(n + PAS)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Afficher la suite ({trouvees.length - n})</button>}
      <div data-quiz-barre style={{ position: 'sticky', bottom: 64, zIndex: 20, display: 'grid', gap: 6, padding: 10, borderRadius: 14, background: '#f0fdf4', border: `2px solid ${VERT}` }}>
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <b style={{ flex: '1 1 130px' }}>{choisies.length} choisie{choisies.length > 1 ? 's' : ''}{nbGestes > 0 ? ` (dont ${nbGestes} interactive${nbGestes > 1 ? 's' : ''})` : ''}</b>
          <button type="button" data-quiz-voir onClick={() => setVoirListe(v => !v)} disabled={!voirListe && !choisies.length} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{voirListe ? 'Retour aux questions' : 'Ma liste'}</button>
          <button type="button" data-quiz-lancer onClick={lancer} disabled={occupe || !choisies.length} style={{ ...styleBouton(!!choisies.length, VERT), minHeight: 44 }}>Lancer le quiz</button>
        </div>
      </div>
    </div>);
}
