import { useEffect, useMemo, useRef, useState } from 'react';
import { KIT, styleBouton, avecIndices } from './commun';
import { CadreClasse, Barre } from './CadreClasse';
import { GrapheTp } from './TpRate';
import { DessinErreur } from './TpRateDessins';
import { BecherListe, Palette, Entites } from './DessineInvisible';
import * as T from './tpRateModele';
import * as M from './invisibleModele';
import * as D from './directModele';

// ====================================================
//  « LE TP RATÉ » et « DESSINE L'INVISIBLE » en direct (questions en direct) : l'écran de l'élève et celui à projeter.
//  Lancement et envoi : PariDirect.jsx. Activités et codage des réponses : directModele.js.
// ====================================================
const VERT = '#15803d', BLEU = '#0369a1', OR = '#c2410c';
const calme = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const eleves = n => `${n} élève${n > 1 ? 's' : ''}`;
const bloc = fond => ({ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: fond });
const choixBouton = actif => ({ ...styleBouton(actif, BLEU), minHeight: 44, textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', fontSize: 15, padding: '8px 12px' });
const titreDe = a => (a.type === 'rate' ? `${a.jeu.situation} Un groupe a obtenu la courbe en points orange. Quelle erreur a-t-il faite ?`
  : `${a.D.titrant[0].toUpperCase()}${a.D.titrant.slice(1)} est versée dans l’acide. ${a.moment.titre} : que contient le bécher ?`);
const liste = (Dn, c) => Object.keys(Dn.especes).reduce((l, k) => { let x = l; for (let i = 0; i < (c[k] || 0); i++) x = M.ajouter(x, k); return x; }, M.vide());

const Legende = ({ essai, correct }) => <div style={{ display: 'flex', gap: '4px 14px', flexWrap: 'wrap', justifyContent: 'center', fontSize: 14, margin: '6px 0' }}>
  <span><span style={{ color: '#ea8a0c' }}>●</span> le groupe</span><span style={{ color: '#64748b' }}>┄ les autres</span>{essai && <span style={{ color: BLEU, fontWeight: 700 }}>━ {correct ? 'avec la bonne erreur' : 'ton essai'}</span>}</div>;

// ---------- élève : TP raté ----------
function ChoixRate({ a, revele, rep, setRep }) {
  const { jeu, k } = a, err = rep && T.erreurDe(jeu, rep.id), [bonId, bonT] = jeu.dossiers[k], bon = T.erreurDe(jeu, bonId);
  const [part, setPart] = useState(1), anim = useRef(0);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const rejouer = id => {
    cancelAnimationFrame(anim.current);
    setRep({ id, i: rep?.id === id ? rep.i : Math.min(1, T.erreurDe(jeu, id).tailles.length - 1) });
    if (calme()) { setPart(1); return; }
    let t0 = null;
    const pas = t => { t0 ??= t; const p = Math.max(0, Math.min(1, (t - t0) / 1400)); setPart(p); if (p < 1) anim.current = requestAnimationFrame(pas); };
    setPart(0); anim.current = requestAnimationFrame(pas);
  };
  const courbe = revele ? T.courbeDe(jeu, bonId, bonT) : rep && T.courbeDe(jeu, rep.id, rep.i);
  return <>
    <GrapheTp jeu={jeu} k={k} essai={courbe || null} part={revele ? 1 : part} desc="Points mesurés par le groupe en orange, courbe des autres groupes en pointillés, essai en bleu."/>
    <Legende essai={!!courbe} correct={revele}/>
    {!revele && <>
      <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>{jeu.erreurs.map(e => <button key={e.id} type="button" data-erreur aria-pressed={rep?.id === e.id} onClick={() => rejouer(e.id)} style={choixBouton(rep?.id === e.id)}>{e.nom}</button>)}</div>
      {err && <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <div style={{ width: 130, flex: 'none' }}><DessinErreur err={err} i={rep.i}/></div>
        {err.reglage ? <label style={{ flex: '1 1 180px', fontWeight: 700, fontSize: 15 }}>{err.reglage} : <span style={{ color: BLEU, whiteSpace: 'nowrap' }}>{err.dire(err.tailles[rep.i])}</span>
          <input type="range" min="0" max={err.tailles.length - 1} step="1" value={rep.i} onChange={ev => { cancelAnimationFrame(anim.current); setPart(1); setRep({ id: rep.id, i: Number(ev.target.value) }); }} aria-valuetext={err.dire(err.tailles[rep.i])} style={{ width: '100%', height: 44, accentColor: BLEU, display: 'block' }}/></label>
          : <p style={{ flex: '1 1 180px', margin: 0, fontSize: 14.5 }}>{err.sansEffet || 'Compare la courbe bleue aux points orange.'}</p>}
      </div>}
    </>}
    {revele && <RetourRate a={a} rep={rep} bon={bon}/>}
  </>;
}
function RetourRate({ a, rep, bon }) {
  const j = rep && D.jugerRate(a, rep);
  return <div style={{ fontSize: 15.5, lineHeight: 1.5 }}>
    {j && <p style={bloc(j.erreur ? '#dcfce7' : '#ffedd5')}><b>{j.exact ? 'Bien vu, ta courbe passe par les points du groupe.' : j.erreur ? 'C’est la bonne erreur, mais pas la bonne taille.' : `Tu as choisi : ${T.erreurDe(a.jeu, rep.id).nom.toLowerCase()}. Ce n’est pas elle.`}</b></p>}
    <p style={{ margin: '0 0 8px' }}><b>{bon.nom}.</b> {avecIndices(bon.expl)}</p>
    <p style={{ ...bloc('#f0fdf4'), borderLeft: `4px solid ${VERT}` }}><b>Le bon geste : </b>{bon.geste}</p>
  </div>;
}

// ---------- élève : dessine l'invisible ----------
function ChoixInvisible({ a, revele, rep, setRep }) {
  const { D: Dn, moment } = a, mienne = rep || M.vide(), c = M.compter(mienne), juste = M.attendu(Dn, moment.ajouts);
  const depart = useMemo(() => liste(Dn, Dn.depart), [Dn]);
  const titre = { fontSize: 14, fontWeight: 700, textAlign: 'center', marginBottom: 2 };
  return <>
    <p style={{ fontSize: 15.5, margin: '0 0 8px', lineHeight: 1.5 }}>On a versé en tout <Entites D={Dn} c={M.verses(Dn, moment.ajouts)}/>.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
      <div><div style={titre}>Au départ</div><BecherListe D={Dn} liste={depart}/></div>
      <div><div style={{ ...titre, color: '#9a5a05' }}>Ton bécher</div><BecherListe D={Dn} liste={mienne} onRetirer={revele ? undefined : setRep}/></div>
    </div>
    {!revele && <><Palette D={Dn} liste={mienne} poser={setRep}/>
      <p style={{ fontSize: 13.5, color: KIT.txt2, margin: '0 0 4px' }}>Touche un ion de ton bécher pour l’enlever. L’eau n’est pas dessinée.</p></>}
    {revele && <div style={{ marginTop: 8 }}>
      {rep && <ul style={{ listStyle: 'none', margin: '0 0 8px', padding: 0, display: 'grid', gap: 6, fontSize: 15, lineHeight: 1.5 }}>
        {M.retours(Dn, moment.ajouts, c).map(r => <li key={r.cle} style={{ padding: '6px 10px', borderRadius: 8, borderLeft: `4px solid ${r.ok ? VERT : OR}`, background: r.ok ? '#f0fdf4' : '#fff7ed' }}><b>{r.titre} : </b>{r.txt}</li>)}</ul>}
      <div style={{ ...titre, color: VERT }}>Le bon bécher</div>
      <div style={{ maxWidth: 240, margin: '0 auto' }}><BecherListe D={Dn} liste={liste(Dn, juste)}/></div>
    </div>}
  </>;
}

// envoyer(point) : promesse (en direct) ; absent : essai, la correction s'affiche à la demande et rien n'est envoyé
export function SimEleve({ a, revele: reveleDirect = false, envoye, envoyer }) {
  const [rep, setRep] = useState(null), [parti, setParti] = useState(null), [envoi, setEnvoi] = useState(false), [msg, setMsg] = useState(''), [vu, setVu] = useState(false);
  const essai = !envoyer, revele = essai ? vu : reveleDirect;
  const pret = rep && (a.type === 'rate' || M.total(M.compter(rep)) > 0), change = pret && JSON.stringify(rep) !== JSON.stringify(parti);
  const retenue = revele && !essai ? parti : rep;
  const valider = async () => {
    setMsg(''); setEnvoi(true);
    try {
      const point = a.type === 'rate' ? D.coderRate(a, rep) : D.coderCompo(a.D, M.compter(rep));
      await envoyer(point.map(v => Math.round(v * 1e6) / 1e6)); setParti(rep); navigator.vibrate?.(25);
    } catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  const Choix = a.type === 'rate' ? ChoixRate : ChoixInvisible;
  return <div data-sim-direct={a.type}>
    <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{titreDe(a)}</p>
    <Choix a={a} revele={revele} rep={retenue} setRep={setRep}/>
    {essai ? <button type="button" data-corriger onClick={() => setVu(v => !v)} disabled={!vu && !pret} style={{ ...styleBouton(true, pret || vu ? VERT : '#64748b'), width: '100%', minHeight: 50, fontSize: 16, marginTop: 12 }}>{vu ? 'Recommencer' : pret ? 'Vérifier' : a.type === 'rate' ? 'Choisis une erreur' : 'Compose ton bécher'}</button>
      : !revele && <button type="button" data-envoyer onClick={valider} disabled={!change || envoi} style={{ ...styleBouton(true, change ? VERT : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>
        {envoi ? 'Envoi…' : !pret ? (parti || envoye ? 'Réponse envoyée' : a.type === 'rate' ? 'Choisis une erreur' : 'Compose ton bécher') : parti || envoye ? (change ? 'Changer ma réponse' : 'Réponse envoyée') : 'Envoyer ma réponse'}</button>}
    <div role="status" style={{ fontSize: 15, fontWeight: 700, margin: '8px 0', color: msg ? '#b91c1c' : VERT }}>{msg || (!essai && !revele && (parti || envoye) && !change ? 'Réponse envoyée. Regarde le tableau.' : '')}</div>
  </div>;
}

// ---------- professeur ----------
function ClasseRate({ a, ...p }) {
  const { jeu, k } = a, [bonId, bonT] = jeu.dossiers[k], bon = T.erreurDe(jeu, bonId);
  const fictifs = useMemo(() => D.exemplesRate(a), [a]), [suite, setSuite] = useState(false);
  return <CadreClasse {...p} titre={titreDe(a)} nomVoir="Montrer les choix de la classe" fictifs={fictifs}
    visuel={({ zone }) => <div style={{ minWidth: 0 }}><div style={{ maxWidth: 760, margin: '0 auto' }}><GrapheTpLarge><GrapheTp jeu={jeu} k={k} essai={zone ? T.courbeDe(jeu, bonId, bonT) : null} part={1} desc="Points du groupe, courbe des autres groupes, et après correction la courbe avec la bonne erreur."/></GrapheTpLarge><Legende essai={zone} correct/></div></div>}>
    {({ tous, points, zone }) => {
      const b = D.bilanRate(a, tous);
      return <div data-bilan-sim style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
        {points ? b.choix.map(c => <Barre key={c.id} titre={`${zone && c.id === bonId ? '✓ ' : ''}${c.nom}`} nb={c.nb} total={b.total} couleur={zone && c.id === bonId ? VERT : BLEU}/>)
          : <ul style={{ margin: 0, paddingLeft: 18 }}>{jeu.erreurs.map(e => <li key={e.id}>{e.nom}</li>)}</ul>}
        {zone && <>
          {b.total > 0 && <div><b>{eleves(b.exact)} sur {b.total}</b> {b.exact > 1 ? 'ont' : 'a'} aussi trouvé la bonne taille.</div>}
          <p style={{ margin: 0 }}><b>{bon.nom}{bon.reglage ? ` (${bon.dire(bon.tailles[bonT])})` : ''}.</b> {avecIndices(bon.expl)}</p>
          <p style={{ ...bloc('#f0fdf4'), margin: 0 }}><b>Le bon geste : </b>{bon.geste}</p>
          <div style={{ ...bloc('#eff6ff'), margin: 0 }}><b>À demander à la classe : </b>{bon.q}
            <ul style={{ margin: '6px 0', paddingLeft: 18 }}>{bon.options.map((o, i) => <li key={o} style={{ fontWeight: suite && i === bon.bonne ? 800 : 400, color: suite && i === bon.bonne ? VERT : KIT.txt }}>{suite && i === bon.bonne ? '✓ ' : ''}{o}</li>)}</ul>
            <button type="button" onClick={() => setSuite(s => !s)} style={{ ...styleBouton(false), minHeight: 44 }}>{suite ? 'Cacher' : 'Montrer la bonne réponse'}</button></div>
        </>}
      </div>;
    }}
  </CadreClasse>;
}
// sur le tableau, le graphique peut dépasser sa largeur habituelle (500 px)
const GrapheTpLarge = ({ children }) => <div className="ds-large"><style>{'.ds-large svg { max-width: 100% !important; max-height: calc(100vh - 190px); }'}</style>{children}</div>;

function ClasseInvisible({ a, ...p }) {
  const { D: Dn, moment } = a, fictifs = useMemo(() => D.exemplesInvisible(a), [a]), juste = M.attendu(Dn, moment.ajouts);
  const titre = { fontSize: 16, fontWeight: 800, textAlign: 'center' };
  return <CadreClasse {...p} titre={titreDe(a)} nomVoir="Montrer les béchers de la classe" fictifs={fictifs}
    visuel={({ tous, points, zone }) => {
      const b = D.bilanInvisible(a, tous);
      return <div style={{ minWidth: 0, display: 'grid', gap: 12, alignContent: 'start' }}>
        <p style={{ margin: 0, fontSize: 'clamp(16px, 1.5vw, 22px)' }}>On a versé en tout <Entites D={Dn} c={M.verses(Dn, moment.ajouts)}/>.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 45%), 1fr))', gap: 12 }}>
          <div><div style={titre}>Au départ</div><BecherListe D={Dn} liste={liste(Dn, Dn.depart)}/></div>
          {zone && <div><div style={{ ...titre, color: VERT }}>Le bon bécher</div><BecherListe D={Dn} liste={liste(Dn, juste)}/></div>}
          {points && b.beckers.slice(0, 6).map((g, i) => <div key={i} data-becher-classe><div style={{ ...titre, color: zone ? (g.ok ? VERT : OR) : KIT.txt }}>{eleves(g.nb)}{zone && g.ok ? ' ✓' : ''}</div><BecherListe D={Dn} liste={liste(Dn, g.c)}/></div>)}
        </div>
        {points && b.beckers.length > 6 && <p style={{ margin: 0, color: KIT.txt2 }}>Les 6 béchers les plus fréquents sont affichés.</p>}
      </div>;
    }}>
    {({ tous, zone }) => {
      const b = D.bilanInvisible(a, tous);
      return zone && <div data-bilan-sim style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
        {b.total > 0 && <><Barre titre="Bécher juste" nb={b.reussis} total={b.total}/>{b.criteres.map(c => <Barre key={c.cle} titre={c.titre} nb={c.nb} total={b.total} couleur={BLEU}/>)}</>}
        <p style={{ margin: 0 }}>{Dn.regle}</p>
      </div>;
    }}
  </CadreClasse>;
}
export function SimClasse({ a, ...p }) {
  return a.type === 'rate' ? <ClasseRate a={a} {...p}/> : <ClasseInvisible a={a} {...p}/>;
}
