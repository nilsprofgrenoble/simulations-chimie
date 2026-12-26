import { useEffect, useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton, styleBoite, IndiceDefi, Section, useEtatPersistant, avecIndices } from './commun';
import { Pic } from './Pictos';
import { PariPapier } from './PariPapier';
import { W, H, echelles } from './pariGeometrie';
import { DessinErreur } from './TpRateDessins';
import * as T from './tpRateModele';

// ====================================================
//  LE TP RATÉ : un groupe a obtenu une courbe étrange. L'élève rejoue la manipulation avec une erreur, règle sa taille,
//  et cherche celle qui passe par les points du groupe. Puis une question sur la conséquence, l'explication et le bon geste.
//  Brique réutilisable, posée comme un mode de la simulation (« rate ») : jeu = un des JEUX de tpRateModele.js.
// ====================================================
const OR = '#ea8a0c', BLEU = '#0369a1', GRIS = '#64748b', VERT = '#15803d', DUREE = 1600;
const calme = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lettre = k => 'ABCDEFGH'[k];

export function GrapheTp({ jeu, k, essai, part, desc }) {
  const { X, Y } = echelles(jeu.xMax, jeu.yMax), droite = jeu.type === 'points', fin = droite ? 100 : jeu.xMax, normale = jeu.calcul();
  const xs = droite ? jeu.xs : Array.from({ length: 401 }, (_, i) => i / 400 * fin);
  const chemin = (f, p = 1) => xs.filter(x => x <= p * fin + 1e-9).map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join('');
  const xF = part * fin;
  return (
    <svg className="sans-zoom" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} style={{ width: '100%', maxWidth: 500, margin: '0 auto', display: 'block', background: 'white', borderRadius: 10, border: `1px solid ${KIT.bord}` }}>
      <PariPapier {...jeu}/>
      <path d={chemin(normale)} fill="none" stroke={GRIS} strokeWidth="2.6" strokeDasharray="3 6" strokeLinecap="round"/>
      {essai && <path d={chemin(essai, part)} fill="none" stroke={BLEU} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round"/>}
      {T.mesures(jeu, k).map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r={droite ? 7 : 4.6} fill={OR} stroke="white" strokeWidth="1.4"/>)}
      {essai && droite && jeu.xs.filter(x => x <= xF + 1e-9).map(x => <circle key={x} cx={X(x)} cy={Y(essai(x))} r="3.6" fill={BLEU} stroke="white" strokeWidth="1"/>)}
      {essai && part < 1 && !droite && <circle cx={X(xF)} cy={Y(essai(xF))} r="7" fill={BLEU} stroke="white" strokeWidth="2.5"/>}
    </svg>);
}
const Cle = ({ c, tirets, rond, children }) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
  {rond ? <span style={{ width: 11, height: 11, borderRadius: 6, background: c }}/> : <span style={{ width: 22, borderTop: `4px ${tirets ? 'dotted' : 'solid'} ${c}` }}/>}{children}</span>;

export function TpRate({ jeu }) {
  const [etat, setEtat] = useEtatPersistant(jeu.cle, { k: 0, faits: [] });
  const total = jeu.dossiers.length, faits = Array.isArray(etat.faits) ? etat.faits : [], k = Number.isInteger(etat.k) && etat.k >= 0 && etat.k < total ? etat.k : 0;
  const [choix, setChoix] = useState(null);      // { id, i } : erreur rejouée et rang de sa taille
  const [part, setPart] = useState(1);           // avancement du tracé (0 à 1)
  const [rep, setRep] = useState(null), [hypo, setHypo] = useState(false);
  const anim = useRef(0), haut = useRef(null), panneau = useRef(null);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  // sur téléphone, le graphique reste collé en haut : on amène le réglage de l'erreur choisie à l'écran
  const idChoix = choix?.id;
  useEffect(() => { if (idChoix && window.innerWidth < 900) panneau.current?.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' }); }, [idChoix]);

  const err = choix && T.erreurDe(jeu, choix.id), essai = choix && T.courbeDe(jeu, choix.id, choix.i);
  const groupe = T.courbeDe(jeu, ...jeu.dossiers[k]), enCours = part < 1;
  const bilan = essai && !enCours ? T.comparer(jeu, essai, groupe) : null, trouve = !!bilan && bilan.every(r => r.ok);
  const compris = trouve && rep === err.bonne, fini = faits.length >= total;

  const rejouer = id => {
    cancelAnimationFrame(anim.current);
    setChoix({ id, i: choix?.id === id ? choix.i : Math.min(1, T.erreurDe(jeu, id).tailles.length - 1) }); setRep(null);
    if (calme()) { setPart(1); return; }
    let t0 = null;
    const pas = t => { t0 ??= t; const p = Math.max(0, Math.min(1, (t - t0) / DUREE)); setPart(p); if (p < 1) anim.current = requestAnimationFrame(pas); };
    setPart(0); anim.current = requestAnimationFrame(pas);
  };
  const regler = i => { cancelAnimationFrame(anim.current); setPart(1); setRep(null); setChoix(c => ({ ...c, i })); };
  const ouvrir = n => { cancelAnimationFrame(anim.current); setPart(1); setChoix(null); setRep(null); setEtat(e => ({ ...e, k: n })); };
  const suivant = () => { ouvrir((k + 1) % total); haut.current?.scrollIntoView({ block: 'start', behavior: calme() ? 'auto' : 'smooth' }); };
  const repondre = i => { setRep(i); if (i === err.bonne && !faits.includes(k)) setEtat(e => ({ ...e, faits: [...faits, k] })); };

  const desc = `Points mesurés par le groupe ${lettre(k)} en orange, courbe des autres groupes en pointillés gris${err ? `, votre essai en bleu : ${err.nom.toLowerCase()}` : ''}.${bilan ? ' ' + bilan.map(r => `${r.nom} : ${r.txt}`).join(' ') : ''}`;
  const lbl = { fontSize: 14.5, lineHeight: 1.5, color: KIT.txt };
  return (
    <div ref={haut} data-tp-rate="1" style={{ scrollMarginTop: 90 }}>
      <style>{`
        .tpr { display: grid; gap: 12px; align-items: start; grid-template-columns: minmax(0, 1fr); }
        .tpr-err { display: grid; gap: 6px; }
        .tpr-reg { display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(0, 1fr); }
        .tpr-g { position: sticky; top: 76px; z-index: 4; }
        .tpr-p { scroll-margin: 60px 0 56px; }
        @media (max-width: 899px) { .tpr-g { top: 54px; box-shadow: 0 6px 14px rgba(15, 23, 42, .12); } }
        @media (max-width: 899px) and (max-height: 700px) { .tpr-g { position: static; } }
        @media (min-width: 900px) { .tpr { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); } }
        @media (max-width: 559px) { .tpr-reg > svg { order: 2; } }
        @media (min-width: 560px) { .tpr-reg { grid-template-columns: 220px minmax(0, 1fr); } }
      `}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>{jeu.situation} <strong>Un groupe a obtenu un résultat étrange.</strong> Que s’est-il passé ?</div>
      <div role="group" aria-label="Choix du groupe" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {jeu.dossiers.map((_, n) => <button key={n} type="button" aria-pressed={n === k} onClick={() => ouvrir(n)} style={{ ...stylePetitBouton(n === k, '#9a3412'), minHeight: 40 }}>
          {faits.includes(n) && <Pic n="ok"/>}Groupe {lettre(n)}</button>)}
      </div>
      <div className="tpr">
        <div className="tpr-g" style={{ ...styleBoite, padding: 8 }}>
          <GrapheTp jeu={jeu} k={k} essai={essai} part={part} desc={desc}/>
          <div style={{ display: 'flex', gap: '4px 14px', flexWrap: 'wrap', justifyContent: 'center', fontSize: 14, color: KIT.txt, margin: '6px 0 2px' }}>
            <Cle c={OR} rond>groupe {lettre(k)}</Cle><Cle c={GRIS} tirets>les autres</Cle>{essai && <Cle c={BLEU}>votre essai</Cle>}
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
          {!trouve && <div style={styleBoite}>
            <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Rejouez la manipulation avec une erreur</div>
            <div className="tpr-err">
              {jeu.erreurs.map(e => <button key={e.id} type="button" aria-pressed={choix?.id === e.id} onClick={() => rejouer(e.id)}
                style={{ ...styleBouton(choix?.id === e.id, BLEU), minHeight: 44, textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', fontSize: 14.5, padding: '8px 12px' }}>{e.nom}</button>)}
            </div>
          </div>}
          {err && <div ref={panneau} className="tpr-p" style={styleBoite}>
            {trouve && <div role="status" style={{ fontSize: 16, fontWeight: 800, color: VERT, marginBottom: 8 }}><Pic n="ok"/>Trouvé : {err.nom.charAt(0).toLowerCase() + err.nom.slice(1)}{err.reglage ? ` (${err.dire(err.tailles[choix.i])})` : ''}.</div>}
            <div className="tpr-reg">
              <DessinErreur err={err} i={choix.i}/>
              {trouve ? <div style={lbl}>Votre courbe passe par tous les points du groupe {lettre(k)}.</div> : <div style={lbl}>
                {err.reglage && <label style={{ display: 'block', fontWeight: 700 }}>{err.reglage} : <span style={{ color: BLEU, whiteSpace: 'nowrap' }}>{err.dire(err.tailles[choix.i])}</span>
                  <input type="range" min="0" max={err.tailles.length - 1} step="1" value={choix.i} onChange={ev => regler(Number(ev.target.value))} aria-valuetext={err.dire(err.tailles[choix.i])} style={{ width: '100%', height: 44, accentColor: BLEU, display: 'block' }}/></label>}
                <div role="status">{enCours ? 'La courbe se trace…' : err.sansEffet || (choix.id === jeu.dossiers[k][0] ? 'Bonne piste ! Changez la taille de l’erreur pour passer par les points orange.'
                  : `La courbe bleue ne passe pas par les points orange. ${err.reglage ? 'Changez la taille de l’erreur, ou essayez-en une autre.' : 'Essayez une autre erreur.'}`)}</div>
              </div>}
            </div>
            {bilan && !trouve && <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'grid', gap: 4, ...lbl }}>
              {bilan.map(r => <li key={r.nom} style={{ padding: '4px 10px', borderRadius: 8, borderLeft: `4px solid ${r.ok ? VERT : OR}`, background: r.ok ? '#f0fdf4' : '#fff7ed' }}><strong>{r.nom} : </strong>{r.txt}</li>)}
            </ul>}
          </div>}
          {trouve && <div style={styleBoite}>
            <div style={{ fontSize: 15.5, fontWeight: 700, color: KIT.txt, marginBottom: 8, lineHeight: 1.45 }}>{err.q.replace(' ?', '\u00a0?')}</div>
            <div className="tpr-err">
              {err.options.map((o, i) => { const ici = rep === i, ok = i === err.bonne; return <button key={o} type="button" aria-pressed={ici} disabled={compris} onClick={() => repondre(i)}
                style={{ ...styleBouton(ici, ok ? VERT : '#b91c1c'), minHeight: 44, textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', fontSize: 14.5, padding: '8px 12px' }}>{o}</button>; })}
            </div>
            {rep !== null && !compris && <div role="status" style={{ ...lbl, marginTop: 8, color: '#b91c1c', fontWeight: 700 }}>Pas tout à fait. Regardez la courbe du groupe et essayez encore.</div>}
            <IndiceDefi cache={compris}>{err.aide}</IndiceDefi>
            {compris && <div role="status" style={{ ...lbl, marginTop: 10 }}>
              <p style={{ margin: '0 0 8px' }}>{avecIndices(err.expl)}</p>
              <p style={{ margin: '0 0 10px', padding: '6px 10px', borderRadius: 8, borderLeft: `4px solid ${VERT}`, background: '#f0fdf4' }}><strong>Le bon geste : </strong>{err.geste}</p>
              {total > 1 && <button type="button" onClick={suivant} style={{ ...styleBouton(true, '#9a3412'), minHeight: 44 }}>{fini ? 'Revoir le groupe suivant' : 'Groupe suivant'}</button>}
            </div>}
          </div>}
        </div>
      </div>
      {fini && <div style={{ ...styleBoite, marginTop: 12 }}>
        <div style={{ fontSize: 15.5, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="ok"/>Toutes les erreurs sont trouvées. Les bons gestes avant votre prochain TP :</div>
        <ul style={{ margin: 0, paddingLeft: 20, ...lbl, lineHeight: 1.6 }}>{jeu.dossiers.map(([id]) => <li key={id}>{T.erreurDe(jeu, id).geste}</li>)}</ul>
      </div>}
      <div style={{ ...styleBoite, marginTop: 12 }}><Section titre="Hypothèses de travail" ouvert={hypo} onBascule={() => setHypo(o => !o)}>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.5, color: KIT.txt }}>{['Les erreurs sont grossies pour bien se voir : en vrai, une bulle fait quelques dixièmes de millilitre.', ...jeu.hypotheses].slice(jeu.type === 'points' ? 1 : 0).map(h => <li key={h}>{avecIndices(h)}</li>)}
          {jeu.type === 'points' && <li>Les erreurs sont grossies pour bien se voir.</li>}</ul>
      </Section></div>
    </div>);
}
