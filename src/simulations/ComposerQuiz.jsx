import { ecrireSeanceInteractive } from '../seanceInteractive';
import { useState, useCallback } from 'react';
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { ACTIVITES, TYPES } from '../interactifListe';
import { lieuxDe } from '../interactifChapitres';
import { CHAPITRES } from '../chapitres';
import { Pic } from '../Pictos';
import { Essai } from '../CatalogueInteractif';
import { BANQUE_DIRECT, versQuestion } from './directBanque';
import { selectionExpress, NB_EXPRESS } from './directExpress';
import { basculerPoint, dansLesPoints, nbParPoint } from './directPoints';
import { jjmm } from './directDerniere';
import { ApercuEleveDirect } from './ApercuEleveDirect';
import { TexteDirect } from './TexteDirect';
import { FigureDirect } from './DirectFigures';
import ChoixChapitreQuiz from './ChoixChapitreQuiz';

// ====================================================
//  CHOISIR SES QUESTIONS : l'écran de préparation d'une séance en direct (onglet « Questions en direct »).
//  Un seul parcours : toute la banque et les interactives d'abord, puis on resserre (niveau, type, chapitre), on touche, on lance.
//  Tout compte au classement ; les interactives se lancent une par une pendant la séance.
// ====================================================
const NIVEAUX = ['2GT', '1G', 'TG', '1STL', 'TSTL', 'STI2D', '1STI2D', 'TSTI2D', 'BTS'];
const PAS = 30;
const BANQUE = Object.entries(BANQUE_DIRECT).flatMap(([chap, B]) => B.questions.map(q => ({ id: `${chap}:${q.id}`, chaps: [chap], niveaux: [B.niveau], genre: q.type === 'num' ? 'calcul' : 'quali', texte: q.enonce, q })));
const GESTES = ACTIVITES.map(a => ({ id: `i:${a.cle}`, chaps: lieuxDe(a.cle).map(l => l.chap), niveaux: a.niveaux, genre: 'geste', texte: a.nom, a }));
const TOUT = [...BANQUE, ...GESTES];
const PAR_ID = new Map(TOUT.map(x => [x.id, x]));
const GENRES = [['', 'Tout'], ['geste', 'Interactives'], ['quali', 'QCM'], ['calcul', 'Calcul']];
// Le type de chaque question se lit d'un coup d'œil : étiquette et liseré de couleur (un calcul casse le rythme, il doit se repérer)
const ETIQUETTES = { quali: ['chat', 'Qualitative', '#dbeafe', '#1e40af', '#60a5fa'], calcul: ['abacus', 'Calcul', '#fef3c7', '#92400e', '#f59e0b'], geste: ['hand', 'Interactive', '#dcfce7', '#14532d', '#15803d'] };
const nomChapitre = id => BANQUE_DIRECT[id]?.titre || CHAPITRES.find(c => c.id === id)?.label || id;
// Chapitres qui ont au moins une question, dans l'ordre du menu du site
const TOUS_CHAPITRES = [...new Set([...CHAPITRES.map(c => c.id), ...Object.keys(BANQUE_DIRECT)])].filter(id => TOUT.some(x => x.chaps.includes(id)));
const niveauDe = id => BANQUE_DIRECT[id]?.niveau || CHAPITRES.find(c => c.id === id)?.niveau;
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VERT = '#15803d', BLEU = '#0b4f94';
const champ = { minHeight: 48, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 10px', minWidth: 0, width: '100%', boxSizing: 'border-box' };
const puce = actif => ({ ...stylePetitBouton(actif, BLEU), minHeight: 44, borderRadius: 999 });

// Le type de question : quatre cases sur une seule ligne, même au téléphone
function Segments({ valeur, onChange }) {
  return (
    <div role="group" aria-label="Type de question" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, auto))', gap: 2, background: '#e8eef6', borderRadius: 12, padding: 3 }}>
      {GENRES.map(([k, t]) => <button key={k} type="button" data-quiz-genre={k || 'tous'} aria-pressed={valeur === k} onClick={() => onChange(k)}
        style={{ minHeight: 44, border: 0, borderRadius: 10, padding: '0 4px', font: 'inherit', fontSize: 14, fontWeight: 800, cursor: 'pointer', background: valeur === k ? '#fff' : 'transparent', color: valeur === k ? BLEU : KIT.txt2, boxShadow: valeur === k ? '0 1px 4px rgba(15,23,42,.18)' : 'none' }}>{t}</button>)}
    </div>);
}

const estAvant = id => { const a = PAR_ID.get(id)?.a; return a?.type === 'bilan' && a.sim?.moment === 'avant'; };
const avantEnTete = l => [...l.filter(estAvant), ...l.filter(x => !estAvant(x))];

export default function ComposerQuiz({ interactivesInitiales = [], chapitreInitial, occupe, erreur, onLancer, onPreparer, entete, onChapitre, points, onPoints, histo, ratees = [], dejaClasse, optionLancement, onRepeter }) {
  const depart = TOUS_CHAPITRES.includes(chapitreInitial) ? chapitreInitial : '';
  const [niveau, setNiveau] = useState(() => (depart ? niveauDe(depart) || '' : '')), [chap, setChap] = useState(depart), [genre, setGenre] = useState(''), [sorte, setSorte] = useState(''), [mot, setMot] = useState(''), [n, setN] = useState(PAS), [voirListe, setVoirListe] = useState(false);
  const [choisies, setChoisies] = useState(() => avantEnTete(interactivesInitiales.map(cle => `i:${cle}`).filter(id => PAR_ID.has(id))));
  const [express, setExpress] = useState(false), [apercu, setApercu] = useState(null), [essai, setEssai] = useState(null);
  const fermerEssai = useCallback(() => setEssai(null), []), allerEssai = useCallback(i => setEssai(e => ({ ...e, i })), []);
  const filtrer = f => { f(); setN(PAS); };
  const choisirChapitre = id => filtrer(() => { setChap(id); if (BANQUE_DIRECT[id]) onChapitre(id); });
  const basculer = id => setChoisies(l => (l.includes(id) ? l.filter(x => x !== id) : avantEnTete([...l, id])));
  const monter = (id, sens) => setChoisies(l => {
    const inter = l.filter(x => PAR_ID.get(x)?.a), i = inter.indexOf(id), autre = inter[i + sens];
    if (i < 0 || !autre) return l;
    return l.map(x => (x === id ? autre : x === autre ? id : x));
  });
  const niveaux = NIVEAUX.filter(v => TOUT.some(x => x.niveaux.includes(v)));
  const B = BANQUE_DIRECT[chap];
  const pts = B && points?.size ? points : null;
  const garde = x => (!niveau || x.niveaux.includes(niveau)) && (!genre || x.genre === genre) && (!sorte || x.a?.type === sorte) && (!mot.trim() || plat(x.texte).includes(plat(mot.trim())));
  const trouvees = TOUT.filter(x => garde(x) && (!chap || x.chaps.includes(chap)) && (!pts || !x.q || dansLesPoints(B, pts, x.q)));
  const chapitres = TOUS_CHAPITRES.filter(id => !niveau || niveauDe(id) === niveau).map(id => [id, TOUT.filter(x => x.chaps.includes(id) && garde(x)).length]).filter(([id, nb]) => nb || id === chap);
  const rangInter = choisies.filter(id => PAR_ID.get(id)?.a);   // ordre de passage des interactives, après les QCM et les calculs
  const liste = voirListe ? [...choisies.filter(id => PAR_ID.get(id)?.q), ...rangInter].map(id => PAR_ID.get(id)) : trouvees.slice(0, n);
  const prises = choisies.map(id => PAR_ID.get(id));
  const banque = prises.filter(x => x.q), cles = prises.filter(x => x.a).map(x => x.a.cle);
  const chapsPris = [...new Set(banque.map(x => x.chaps[0]))];
  const titre = !banque.length && cles.length ? 'Questions interactives' : chapsPris.length === 1 && !cles.length ? nomChapitre(chapsPris[0]) : '';
  const envoi = () => ({ questions: banque.map(x => x.q), cles, titre, chapitre: chapsPris.length === 1 ? chapsPris[0] : '', express });
  const auHasard = () => {
    const tirees = selectionExpress(B, { deja: dejaClasse?.deja, vues: dejaClasse?.vues, points }).map(q => `${chap}:${q.id}`);
    setChoisies(l => [...l, ...tirees.filter(id => !l.includes(id))]); setExpress(true);
  };
  const ajouterRatees = () => setChoisies(l => [...l, ...ratees.map(r => `${chap}:${r.bq.id}`).filter(id => PAR_ID.has(id) && !l.includes(id))]);
  const voir = x => {
    if (x.a) { const gestes = liste.filter(y => y.a).map(y => y.a); setEssai({ liste: gestes, i: gestes.indexOf(x.a) }); return; }
    const qs = liste.filter(y => y.q); setApercu({ liste: qs.map(y => versQuestion(y.q)), i: qs.indexOf(x) });
  };
  const parPoint = B ? nbParPoint(B) : {};
  return (
    <div data-composer-quiz style={{ display: 'grid', gap: 12, maxWidth: 760, textAlign: 'left', color: KIT.txt }}>
      <div style={{ display: 'grid', gap: 4 }}>
        <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 22, color: '#0c1a2e' }}>{voirListe ? 'Ma liste' : 'Choisissez vos questions'}</h3>
        {entete}
      </div>
      {!voirListe && <>
        <div style={{ display: 'grid', gridTemplateColumns: '112px minmax(0, 1fr)', gap: 6 }}>
          <select data-quiz-niveau aria-label="Classe" value={niveau} onChange={e => { const v = e.target.value; setNiveau(v); if (chap && v && niveauDe(chap) !== v) choisirChapitre(''); else setN(PAS); }} style={{ ...champ, fontWeight: 800, borderColor: niveau ? BLEU : KIT.bord, color: niveau ? BLEU : KIT.txt }}>
            <option value="">Classe</option>
            {niveaux.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
          <ChoixChapitreQuiz valeur={chap} nomValeur={chap ? nomChapitre(chap) : ''} chapitres={chapitres.map(([id, nb]) => ({ id, nb, nom: nomChapitre(id), niveau: niveauDe(id) }))} niveaux={niveaux} grouper={!niveau} onChoisir={choisirChapitre}/>
        </div>
        <Segments valeur={genre} onChange={v => filtrer(() => { setGenre(v); setSorte(''); })}/>
        {genre === 'geste' && <select data-quiz-sorte aria-label="Quelle interactive" value={sorte} onChange={e => filtrer(() => setSorte(e.target.value))} style={champ}>
          <option value="">Toutes les interactives</option>
          {Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select>}
        <input type="search" data-quiz-mot aria-label="Chercher un mot" placeholder="Chercher un mot : titrage…" value={mot} onChange={e => filtrer(() => setMot(e.target.value))} style={champ}/>
        {B && <details data-quiz-chapitre-outils>
          <summary style={{ cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center', fontSize: 14, fontWeight: 800, color: BLEU }}>{pts ? `Options : ${pts.size} point${pts.size > 1 ? 's' : ''} déjà vu${pts.size > 1 ? 's' : ''} sur ${B.themes.length} ▾` : 'Tirage au hasard, points déjà vus ▾'}</summary>
          <div style={{ display: 'grid', gap: 8, padding: '4px 0 6px' }}>
            <button type="button" data-quiz-hasard onClick={auHasard} style={{ ...stylePetitBouton(false, BLEU), minHeight: 44 }}>Prendre {NB_EXPRESS} au hasard</button>
            {ratees.length > 0 && histo && <button type="button" data-ratees onClick={ajouterRatees} style={{ ...stylePetitBouton(false, '#c2410c'), minHeight: 44 }}>Reprendre {ratees.length > 1 ? `les ${ratees.length} moins réussies` : 'la moins réussie'} du {jjmm(histo.t)}</button>}
            {B.themes.length > 1 && <div data-quiz-points role="group" aria-label="Points déjà vus en classe" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ flex: '1 1 100%', fontSize: 14, color: KIT.txt2 }}>Seulement les points déjà vus :</span>
              <button type="button" data-point-tout aria-pressed={!pts} onClick={() => filtrer(() => onPoints(new Set()))} style={puce(!pts)}>Tout</button>
              {B.themes.map(([k, t]) => <button key={k} type="button" data-point={k} aria-pressed={!!pts?.has(k)} onClick={() => filtrer(() => onPoints(basculerPoint(points, k)))} style={puce(!!pts?.has(k))}>{t} ({parPoint[k] || 0})</button>)}
            </div>}
          </div>
        </details>}
        <span style={{ fontSize: 14, color: KIT.txt2 }}>{trouvees.length} question{trouvees.length > 1 ? 's' : ''}. Touchez une question pour la choisir.</span>
      </>}
      {voirListe && liste.length > 1 && <p data-quiz-ordre style={{ margin: 0, fontSize: 14, color: KIT.txt2, lineHeight: 1.45 }}>Ordre de passage : les QCM et les calculs d’abord, puis les questions interactives. Les flèches changent l’ordre des interactives.</p>}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {liste.map(x => {
          const pris = choisies.includes(x.id);
          const [picto, genreNom, fond, encre, lisere] = ETIQUETTES[x.genre];
          return <li key={x.id} data-genre={x.genre} style={{ borderLeft: `6px solid ${lisere}`, display: 'flex', alignItems: 'stretch', borderRadius: 10, borderTop: `1px solid ${pris ? VERT : KIT.bord}`, borderRight: `1px solid ${pris ? VERT : KIT.bord}`, borderBottom: `1px solid ${pris ? VERT : KIT.bord}`, boxShadow: pris ? `0 0 0 1px ${VERT}` : 'none', background: pris ? '#f0fdf4' : '#fff', overflow: 'hidden' }}>
            <button type="button" data-quiz-question={x.genre} aria-pressed={pris} onClick={() => basculer(x.id)} style={{ flex: 1, minWidth: 0, textAlign: 'left', font: 'inherit', color: KIT.txt, cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 10px', minHeight: 48, border: 0, background: 'transparent' }}>
              <b aria-hidden="true" style={{ flex: 'none', width: 24, color: VERT, fontSize: 18 }}>{pris ? '✓' : '+'}</b>
              <span style={{ minWidth: 0, lineHeight: 1.4 }}>
                <span style={{ fontSize: 14.5 }}>{x.q ? <TexteDirect t={x.texte}/> : <b>{x.texte}</b>}</span>
                {x.q?.figure && pris && <FigureDirect cle={x.q.figure} largeurMax={280} style={{ margin: '6px 0' }}/>}
                <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2, marginTop: 3 }}>
                  <span data-etiquette style={{ display: 'inline-block', fontWeight: 800, borderRadius: 8, padding: '1px 8px', marginRight: 6, background: fond, color: encre }}><Pic n={picto}/>{genreNom}</span>
                  {[!niveau && x.niveaux.join(', '), x.a ? TYPES[x.a.type] : !chap && nomChapitre(x.chaps[0]), x.q?.figure && 'avec schéma'].filter(Boolean).join(' · ')}
                </span>
              </span>
            </button>
            {voirListe && x.a && rangInter.length > 1 && <span style={{ flex: 'none', display: 'grid', borderLeft: `1px solid ${KIT.bord}` }}>
              {[[-1, '↑', 'Passer avant'], [1, '↓', 'Passer après']].map(([sens, f, lib]) => <button key={sens} type="button" data-quiz-ordre-bouton={sens} onClick={() => monter(x.id, sens)} disabled={!rangInter[rangInter.indexOf(x.id) + sens]} aria-label={lib} title={lib}
                style={{ width: 44, minHeight: 36, font: 'inherit', fontSize: 17, fontWeight: 800, border: 0, background: 'transparent', color: rangInter[rangInter.indexOf(x.id) + sens] ? BLEU : '#cbd5e1', cursor: 'pointer' }}>{f}</button>)}
            </span>}
            <button type="button" data-quiz-apercu onClick={() => voir(x)} aria-label={x.a ? 'Essayer la question' : 'Voir la question et son corrigé'} style={{ flex: 'none', width: 56, font: 'inherit', fontSize: 13.5, fontWeight: 800, color: BLEU, cursor: 'pointer', border: 0, borderLeft: `1px solid ${KIT.bord}`, background: 'transparent' }}>Voir</button>
          </li>;
        })}
      </ul>
      {!voirListe && trouvees.length > n && <button type="button" data-quiz-plus onClick={() => setN(n + PAS)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Afficher la suite ({trouvees.length - n})</button>}
      <button type="button" data-preparer onClick={() => onPreparer(envoi())} disabled={occupe} style={{ ...stylePetitBouton(false), minHeight: 44, justifySelf: 'start' }}>{choisies.length ? 'Enregistrer pour plus tard (ou ajouter mes questions)' : 'Écrire mes propres questions'}</button>
      {(choisies.length > 0 || voirListe || erreur) && <div data-quiz-barre style={{ position: 'sticky', bottom: 64, zIndex: 20, display: 'grid', gap: 6, padding: 10, borderRadius: 14, background: '#f0fdf4', border: `2px solid ${VERT}` }}>
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
        {optionLancement}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <b style={{ flex: 1, minWidth: 0 }}>{choisies.length} choisie{choisies.length > 1 ? 's' : ''}</b>
          {choisies.length > 0 && <button type="button" data-quiz-vider onClick={() => { setChoisies([]); setVoirListe(false); ecrireSeanceInteractive({ cles: [], faites: [] }); }} style={{ ...stylePetitBouton(false), minHeight: 44 }}>✕ Tout retirer</button>}
          <button type="button" data-quiz-voir onClick={() => setVoirListe(v => !v)} disabled={!voirListe && !choisies.length} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{voirListe ? 'Retour' : 'Ma liste'}</button>
          {onRepeter && <button type="button" data-quiz-repeter onClick={() => onRepeter(envoi())} disabled={!choisies.length} style={{ ...stylePetitBouton(false, BLEU), minHeight: 48 }}>Répéter (élèves fictifs)</button>}
          <button type="button" data-quiz-lancer onClick={() => onLancer(envoi())} disabled={occupe || !choisies.length} style={{ ...styleBouton(!!choisies.length, VERT), minHeight: 48, fontSize: 17 }}>Lancer</button>
        </div>
      </div>}
      {apercu && <ApercuEleveDirect liste={apercu.liste} debut={apercu.i} onFermer={() => setApercu(null)} note="L’ordre des propositions d’un QCM est mélangé quand la séance est créée."/>}
      {essai && <Essai liste={essai.liste} i={essai.i} setI={allerEssai} onFermer={fermerEssai}/>}
    </div>);
}
