import { useEffect, useMemo, useState } from 'react';
import { KIT, styleBouton } from './commun';
import { CadreClasse, Barre } from './CadreClasse';
import * as E from './encoreModele';
import { historiqueClasse } from './simulations/direct';

// ====================================================
//  « ÇA MARCHE ENCORE ? » et « AVANT / APRÈS LE CHAPITRE » : écran de l'élève et écran à projeter. Textes et codage : encoreModele.js.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', OR = '#c2410c';
const bloc = fond => ({ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: fond });
const carte = bord => ({ border: `1.5px solid ${bord}`, borderRadius: 12, padding: '10px 12px', display: 'grid', gap: 8 });
const choix = actif => ({ ...styleBouton(actif, BLEU), minHeight: 46, textAlign: 'center', whiteSpace: 'normal', fontSize: 15, padding: '8px 10px' });
const IdeeSuivie = ({ idee, grand }) => <p style={{ ...bloc('#fff7ed'), border: '1px solid #fed7aa', fontSize: grand ? 'clamp(17px, 1.7vw, 24px)' : 16, lineHeight: 1.45 }}>Beaucoup pensent : <b>« {idee} »</b></p>;

function useEnvoi(envoyer, valeur, envoye) {
  const [parti, setParti] = useState(null), [envoi, setEnvoi] = useState(false), [msg, setMsg] = useState('');
  const valider = async point => {
    setMsg(''); setEnvoi(true);
    try { await envoyer(point); setParti(valeur); navigator.vibrate?.(25); }
    catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  return { parti, envoi, msg, change: valeur !== null && valeur !== parti, deja: !!(parti || envoye), valider };
}
function Envoi({ env, pret, vide, point }) {
  const actif = pret && env.change;
  return <>
    <button type="button" data-envoyer onClick={() => env.valider(point())} disabled={!actif || env.envoi} style={{ ...styleBouton(true, actif ? VERT : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>
      {env.envoi ? 'Envoi…' : !pret ? (env.deja ? 'Réponse envoyée' : vide) : env.deja ? (env.change ? 'Changer ma réponse' : 'Réponse envoyée') : 'Envoyer ma réponse'}</button>
    <div role="status" style={{ fontSize: 15, fontWeight: 700, margin: '8px 0', color: env.msg ? '#b91c1c' : VERT }}>{env.msg || (env.deja && !env.change ? 'Réponse envoyée. Regarde le tableau.' : '')}</div>
  </>;
}

// ---------- élève : « Ça marche encore ? » ----------
export function EleveEncore({ a, revele: reveleDirect, envoye, envoyer }) {
  const essai = !envoyer;
  const [rep, setRep] = useState(() => a.items.map(() => null)), [vu, setVu] = useState(false);
  const revele = essai ? vu : reveleDirect, pret = rep.every(v => v !== null);
  const env = useEnvoi(envoyer, pret ? JSON.stringify(rep) : null, envoye);
  const miens = revele && !essai ? (env.parti ? JSON.parse(env.parti) : null) : rep;
  const noter = (i, v) => setRep(r => r.map((x, k) => (k === i ? v : x)));
  return <div data-sim-direct="encore">
    <div style={{ marginTop: 10 }}><IdeeSuivie idee={a.idee}/></div>
    <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, margin: '0 0 4px' }}>{a.consigne}</p>
    <p style={{ fontSize: 14, color: KIT.txt2, margin: '0 0 8px' }}>Attention : l’idée n’est pas toujours fausse.</p>
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
      {a.items.map((x, i) => {
        const juste = revele && miens && miens[i] === x.v;
        return <li key={i} data-situation style={carte(revele && miens ? (juste ? VERT : OR) : KIT.bord)}>
          <span style={{ fontSize: 15.5, lineHeight: 1.45 }}><b>{i + 1}.</b> {x.t}</span>
          {!revele ? <div role="group" aria-label={`Situation ${i + 1}`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[true, false].map((v, k) => [v, a.reponses[k]]).map(([v, t]) => <button key={t} type="button" data-v={v ? 1 : 0} aria-pressed={rep[i] === v} onClick={() => noter(i, v)} style={choix(rep[i] === v)}>{t}</button>)}
          </div> : <span style={{ fontSize: 14.5, lineHeight: 1.45 }}><b style={{ color: miens ? (juste ? VERT : OR) : KIT.txt }}>{miens ? (juste ? 'Juste. ' : 'Pas cette fois. ') : ''}La réponse est {x.v ? 'oui' : 'non'}.</b> {x.p}</span>}
        </li>;
      })}
    </ol>
    {revele && <p style={{ ...bloc('#f0fdf4'), borderLeft: `4px solid ${VERT}`, marginTop: 10, fontSize: 15.5, lineHeight: 1.5 }}><b>À retenir : </b>{a.garder}</p>}
    {essai ? <button type="button" data-corriger onClick={() => { if (vu) setRep(a.items.map(() => null)); setVu(!vu); }} disabled={!vu && !pret} style={{ ...styleBouton(true, pret || vu ? VERT : '#64748b'), width: '100%', minHeight: 50, fontSize: 16, marginTop: 12 }}>{vu ? 'Recommencer' : pret ? 'Voir la correction' : 'Réponds aux 8 situations'}</button>
      : !revele && <Envoi env={env} pret={pret} vide="Réponds aux 8 situations" point={() => E.coderEncore(a, rep)}/>}
  </div>;
}

// ---------- élève : avant / après le chapitre ----------
export function EleveBilan({ a, revele: reveleDirect, envoye, envoyer }) {
  const essai = !envoyer, avant = a.moment === 'avant';
  const [rep, setRep] = useState(() => a.sujets.map(() => null)), [vu, setVu] = useState(false);
  const revele = essai ? vu : reveleDirect, pret = rep.every(v => v !== null);
  const env = useEnvoi(envoyer, pret ? JSON.stringify(rep) : null, envoye);
  const miens = revele && !essai ? (env.parti ? JSON.parse(env.parti) : null) : rep;
  // au début du chapitre, aucune correction : elle soufflerait les réponses de la fin
  if (avant && revele) return <div data-sim-direct="bilan"><p style={{ ...bloc('#eff6ff'), marginTop: 12, fontSize: 16.5, lineHeight: 1.5 }}>Merci. Pas de correction aujourd’hui : on reprend ces idées à la fin du chapitre.</p>
    {essai && <button type="button" onClick={() => { setRep(a.sujets.map(() => null)); setVu(false); }} style={{ ...styleBouton(true, VERT), width: '100%', minHeight: 50, fontSize: 16 }}>Recommencer</button>}</div>;
  return <div data-sim-direct="bilan">
    <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{avant ? 'Avant de commencer le chapitre : que pensez-vous ? Ce n’est pas noté.' : 'Le chapitre est fini : où en êtes-vous ?'}</p>
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
      {a.sujets.map((s, i) => {
        const x = s[a.moment], textes = [x.ok, x.idee, 'Je ne sais pas'];
        return <li key={i} data-situation style={carte(revele && miens ? (miens[i] === 0 ? VERT : OR) : KIT.bord)}>
          <span style={{ fontSize: 15.5, lineHeight: 1.45 }}><b>{i + 1}.</b> {x.q}</span>
          {!revele ? <div role="group" aria-label={`Question ${i + 1}`} style={{ display: 'grid', gap: 6 }}>
            {E.ordreChoix(a, i).map(c => <button key={c} type="button" data-c={c} aria-pressed={rep[i] === c} onClick={() => setRep(r => r.map((v, k) => (k === i ? c : v)))} style={choix(rep[i] === c)}>{textes[c]}</button>)}
          </div> : <span style={{ fontSize: 14.5, lineHeight: 1.5 }}>{miens && <b style={{ color: miens[i] === 0 ? VERT : OR }}>{miens[i] === 0 ? 'Juste. ' : `Tu as répondu « ${textes[miens[i]]} ». `}</b>}La réponse : <b>{x.ok}</b>.</span>}
        </li>;
      })}
    </ol>
    {essai ? <button type="button" data-corriger onClick={() => { if (vu) setRep(a.sujets.map(() => null)); setVu(!vu); }} disabled={!vu && !pret} style={{ ...styleBouton(true, pret || vu ? VERT : '#64748b'), width: '100%', minHeight: 50, fontSize: 16, marginTop: 12 }}>{vu ? 'Recommencer' : pret ? (avant ? 'Terminer' : 'Voir la correction') : 'Réponds aux 5 questions'}</button>
      : !revele && <Envoi env={env} pret={pret} vide="Réponds aux 5 questions" point={() => E.coderBilan(a, rep)}/>}
  </div>;
}

// ---------- professeur : « Ça marche encore ? » ----------
export function ClasseEncore({ a, ...p }) {
  const fictifs = useMemo(() => E.exemplesEncore(a), [a]);
  return <CadreClasse {...p} debat titre={a.consigne} nomVoir="Montrer le tri de la classe" fictifs={fictifs}
    visuel={({ tous, points, zone }) => {
      const b = E.bilanEncore(a, tous);
      return <div style={{ minWidth: 0 }}>
        <IdeeSuivie idee={a.idee} grand/>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))' }}>
          {b.items.map((x, i) => <li key={i} style={carte(zone ? (x.v ? VERT : OR) : KIT.bord)}>
            <span style={{ fontSize: 'clamp(15px, 1.3vw, 20px)', lineHeight: 1.4 }}><b>{i + 1}.</b> {x.t}</span>
            {points && <Barre titre="Ont répondu oui" nb={x.marche} total={b.total} couleur={BLEU}/>}
            {zone && <span style={{ fontSize: 14.5, lineHeight: 1.45 }}><b style={{ color: x.v ? VERT : OR }}>{x.v ? 'Oui : l’idée marche.' : 'Non : l’idée trompe.'}</b> {x.p}</span>}
          </li>)}
        </ol>
      </div>;
    }}>
    {({ tous, zone }) => {
      const b = E.bilanEncore(a, tous);
      return zone ? <div data-bilan-sim style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
        {b.total > 0 && <Barre titre="Les 8 situations justes" nb={b.sansFaute} total={b.total}/>}
        <p style={{ margin: 0 }}>{a.garder}</p>
        <p style={{ ...bloc('#eff6ff'), margin: 0 }}><b>À demander à la classe : </b>qu’ont en commun les situations où l’idée marche ?</p>
      </div> : <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45 }}>Chacun trie les huit situations. L’idée n’est pas fausse partout : reste à savoir quand elle marche.</p>;
    }}
  </CadreClasse>;
}

// ---------- professeur : avant / après ----------
const n = (k, total) => `${k} élève${k > 1 ? 's' : ''} sur ${total}`;
function Phrases({ a, b, memo, classeNom, classeId, seance, exemple, passe }) {
  const avant = a.moment === 'avant';
  const idees = b.sujets.map(s => s.idee).join(',');
  useEffect(() => {
    if (avant && !exemple && !passe && b.total > 0) E.garderBilan({ memo, chap: a.chap, classe: classeNom, total: b.total, idees: idees.split(',').map(Number), date: Date.now() });
  }, [avant, exemple, passe, memo, a.chap, classeNom, b.total, idees]);
  // Avec une classe, le « avant » vient des séances gardées par le site (n'importe quel ordinateur) ; sinon, de celui-ci.
  const [duSite, setDuSite] = useState([]);
  useEffect(() => {
    if (avant || exemple || !classeId) return;
    let vivant = true;
    historiqueClasse(classeId).then(h => {
      const cle = `bilan-${a.chap}-avant-doigt`, x = E.BILANS.find(y => y.cle === cle);
      if (vivant) setDuSite(h.filter(y => y.cle === cle && y.seance !== seance && y.traces.length).map(y => ({ date: new Date(y.date).getTime(), total: y.traces.length, idees: E.bilanBilan(x, y.traces).sujets.map(s => s.idee) })).sort((u, v) => u.date - v.date));
    }).catch(() => {});   // sans réseau : ce que garde cet ordinateur
    return () => { vivant = false; };
  }, [avant, exemple, classeId, seance, a.chap]);
  const locaux = useMemo(() => (avant || exemple ? [] : E.avantsDe(a.chap, classeNom)), [avant, exemple, a.chap, classeNom]);
  const anciens = duSite.length ? duSite : locaux;
  const [choisi, setChoisi] = useState(null);   // demi-groupes : on choisit à quel « avant » se comparer
  const ancien = anciens.find(x => x.date === choisi) || anciens[anciens.length - 1] || null;
  return <div data-bilan-sim style={{ display: 'grid', gap: 8, fontSize: 'clamp(16px, 1.4vw, 21px)', lineHeight: 1.45 }}>
    {anciens.length > 1 && <label style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontWeight: 700 }}>Comparer avec le « avant » du
      <select data-choix-avant value={ancien.date} onChange={ev => setChoisi(Number(ev.target.value))} style={{ font: 'inherit', minHeight: 44, borderRadius: 10, border: `2px solid ${BLEU}`, padding: '4px 8px', background: '#fff', color: KIT.txt }}>
        {anciens.map(x => <option key={x.date} value={x.date}>{new Date(x.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à {new Date(x.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} ({x.total} élèves)</option>)}
      </select></label>}
    {b.sujets.map((s, i) => <p key={i} data-phrase-idee style={{ ...bloc('#f8fafc'), margin: 0, border: `1px solid ${KIT.bord}` }}>
      <b>« {s.nom} »</b><br/>{ancien ? <>{n(ancien.idees[i], ancien.total)} avant, <b style={{ color: BLEU }}>{n(s.idee, b.total)} après</b>.</> : <>{n(s.idee, b.total)}{avant ? ' avant le chapitre.' : ' après le chapitre.'}</>}
    </p>)}
    <p style={{ margin: 0, fontSize: 14, color: KIT.txt2, lineHeight: 1.45 }}>{exemple ? 'Exemple avec des élèves fictifs.'
      : passe && avant ? '' : avant ? (classeId ? 'Ces totaux, sans aucun nom, restent avec votre classe quand vous terminez la séance. Retrouvez-les dans Résultats, « Idées des élèves ».' : 'Ces totaux, sans aucun nom, sont gardés sur cet ordinateur. Ils seront comparés au « après » lancé depuis ce même ordinateur.')
        : ancien ? `« Avant » relevé le ${new Date(ancien.date).toLocaleDateString('fr-FR')}.` : 'Aucun « avant » gardé pour cette classe : seuls les chiffres d’aujourd’hui sont affichés.'}</p>
  </div>;
}
export function ClasseBilan({ a, memo, classeNom, classeId, ...p }) {
  const fictifs = useMemo(() => E.exemplesBilan(a), [a]), avant = a.moment === 'avant';
  return <CadreClasse {...p} memo={memo} titre={a.nom} nomVoir="Montrer les idées de la classe" fictifs={fictifs} sansReponse={avant}
    visuel={({ tous, points, zone }) => <div style={{ minWidth: 0 }}>
      {points ? <Phrases a={a} b={E.bilanBilan(a, tous)} memo={memo} classeNom={classeNom} classeId={classeId} seance={p.seance} exemple={p.exemple} passe={p.passe}/>
        : <ol style={{ margin: 0, paddingLeft: 24, display: 'grid', gap: 10, fontSize: 'clamp(16px, 1.4vw, 21px)', lineHeight: 1.45 }}>{a.sujets.map((s, i) => <li key={i}>{s[a.moment].q}
          {p.avecCartes && <span data-lettres style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 18px', fontSize: '.85em' }}>{E.ordreChoix(a, i).map((c, k) => <span key={k}><b style={{ color: BLEU }}>{'ABC'[k]}</b> {[s[a.moment].ok, s[a.moment].idee, 'Je ne sais pas'][c]}</span>)}</span>}</li>)}</ol>}
      {zone && !avant && <ol data-reponses style={{ paddingLeft: 24, fontSize: 16, lineHeight: 1.5 }}>{a.sujets.map((s, i) => <li key={i}>{s.apres.q} <b style={{ color: VERT }}>{s.apres.ok}</b></li>)}</ol>}
    </div>}>
    {() => <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45 }}>{avant ? 'Pas de correction aujourd’hui : ne donnez pas les réponses.' : 'Chaque phrase compte les élèves qui suivent encore l’idée.'}</p>}
  </CadreClasse>;
}
