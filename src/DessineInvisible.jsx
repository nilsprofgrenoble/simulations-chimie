import { useEffect, useMemo, useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton, IndiceDefi } from './commun';
import { Pic } from './Pictos';
import * as M from './invisibleModele';

// ====================================================
//  DESSINE L'INVISIBLE : l'élève compose ce que contient vraiment le bécher, à l'échelle des ions, avant, à et après l'équivalence.
//  Brique réutilisable : la simulation fournit la situation D (voir invisibleModele.js) ; critères, phrases et film s'en déduisent.
//  etat = { m: moment affiché, l: { cle: cases }, vu: { cle: comparé }, fini: { cle: réussi, ou réaction regardée } }, gardé par la simulation (useEtatPersistant).
//  L'étape du parcours est faite quand invisibleFini(D, etat) est vrai : l'élève n'est jamais bloqué, il peut toujours regarder la réaction.
//  [data-pari] : le schéma n'est pas collé en bas de l'écran sur téléphone (SceneGuide.jsx), il faut pouvoir y toucher les ions.
// ====================================================
const OR = '#ea8a0c', VERT = '#15803d', BLEU = '#0369a1', VERRE = '#4b6b88';
const calme = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const INVISIBLE_VIDE = { m: 0, l: {}, vu: {}, fini: {} };   // eslint-disable-line react-refresh/only-export-components
export const invisibleFini = (D, etat) => D.moments.every(m => etat.fini?.[m.cle]);   // eslint-disable-line react-refresh/only-export-components

export function Entite({ e }) {
  const petit = e.f.length > 3, long = e.f.length > 4;   // formules longues : HCOOH, S₂O₃²⁻
  return <>
    {e.molecule ? <rect x={long ? -23 : -20} y="-13" width={long ? 46 : 40} height="26" rx="7" fill={e.couleur} stroke="white" strokeWidth="1.5"/> : <ellipse rx={long ? 21.5 : petit ? 19.6 : 17.5} ry="17.5" fill={e.couleur} stroke="white" strokeWidth="1.5"/>}
    <text y="5.2" textAnchor="middle" fontSize={long ? 11.5 : petit ? 13 : 16} fontWeight="800" fill="white" style={{ pointerEvents: 'none' }}>{e.f}</text></>;
}
export function Becher({ label, children }) {
  return (
    <svg className="sans-zoom" viewBox="0 0 220 226" role="img" aria-label={label} style={{ width: '100%', maxWidth: 290, display: 'block', margin: '0 auto', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <path d="M8 50H212V198Q212 216 194 216H26Q8 216 8 198Z" fill="#e6f2fb"/><path d="M8 50H212" stroke="#9cc3e0" strokeWidth="2"/>
      {children}
      <path d="M3 14Q8 16 8 24V198Q8 216 26 216H194Q212 216 212 198V24Q212 16 217 14" fill="none" stroke={VERRE} strokeWidth="3.5" strokeLinecap="round"/>
    </svg>);
}
const lister = (D, c) => Object.keys(D.especes).filter(k => c[k]).map(k => `${c[k]} ${M.nomEspece(D, k, c[k])}`).join(', ') || 'aucun ion';
const Ion = ({ D, k }) => <strong style={{ color: D.especes[k].couleur, whiteSpace: 'nowrap' }}>{D.especes[k].f}</strong>;
export const Entites = ({ D, c }) => Object.keys(c).map((k, i, t) => <span key={k}>{i ? (i === t.length - 1 ? ' et ' : ', ') : ''}<strong>{c[k]}{'\u00a0'}mol</strong>{/^[AEIOU]/.test(D.especes[k].f) ? '\u00a0d’' : '\u00a0de\u00a0'}<Ion D={D} k={k}/></span>);
export const UNE_PASTILLE = 'Chaque pastille représente 1 mol.';

// Un bécher d'après sa liste de cases ; onRetirer : on peut toucher un ion pour l'enlever
export function BecherListe({ D, liste, label, onRetirer, children }) {
  return (
    <Becher label={label || `Bécher : ${lister(D, M.compter(liste))}.`}>
      {children}
      {liste.map((k, i) => k && <g key={`${i}${k}`} transform={`translate(${M.PLACES[i][0].toFixed(1)} ${M.PLACES[i][1].toFixed(1)})`} onClick={onRetirer && (() => onRetirer(liste.map((x, j) => (j === i ? null : x))))} style={{ cursor: onRetirer ? 'pointer' : 'default' }}><g className="iv-ion"><Entite e={D.especes[k]}/></g></g>)}
    </Becher>);
}
// Les boutons − / + de chaque espèce
export function Palette({ D, liste, poser }) {
  const c = M.compter(liste), plein = M.total(c) >= M.NB_PLACES;
  return (
    <div className="iv-pal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(128px, 1fr))', gap: 8, margin: '8px 0' }}>
      {Object.keys(D.especes).map(k => {
        const e = D.especes[k], nom = M.nomEspece(D, k, 1), b = { minHeight: 44, border: 0, cursor: 'pointer', fontWeight: 800, fontSize: 20, fontFamily: 'inherit' };
        return <div key={k} style={{ display: 'grid', gridTemplateColumns: '44px 1fr', borderRadius: 12, overflow: 'hidden', border: `2px solid ${e.couleur}`, background: '#fff' }}>
          <button type="button" onClick={() => poser(M.enlever(liste, k))} disabled={!c[k]} aria-label={`Enlever : ${nom}`} style={{ ...b, background: '#fff', color: c[k] ? e.couleur : '#94a3b8', cursor: c[k] ? 'pointer' : 'default' }}>−</button>
          <button type="button" onClick={() => poser(M.ajouter(liste, k))} disabled={plein} aria-label={`Ajouter : ${nom}`} style={{ ...b, background: e.couleur, color: '#fff', fontSize: 16.5, opacity: plein ? 0.5 : 1, whiteSpace: 'nowrap' }}>+{'\u00a0'}{e.f}</button>
        </div>;
      })}
    </div>);
}

// Ce qui se passe à chaque ajout, image par image (M.film)
function Film({ D, moment }) {
  const images = useMemo(() => M.film(D, moment.ajouts).images, [D, moment]);
  const [i, setI] = useState(() => (calme() ? images.length - 1 : 0));
  const fin = i >= images.length - 1, im = images[i];
  useEffect(() => {
    if (fin) return undefined;
    const t = setTimeout(() => setI(x => x + 1), i === 0 ? 900 : images[i].eau ? 800 : 560);
    return () => clearTimeout(t);
  }, [i, fin, images]);
  return <>
    <Becher label={`La réaction en images. ${im.ajouts} ajouts. Dans le bécher : ${lister(D, M.compositionImage(im))}.`}>
      {im.ents.map(e => <g key={e.id} className="iv-film" style={{ transform: `translate(${e.x.toFixed(1)}px, ${e.y.toFixed(1)}px)`, opacity: e.vu ? 1 : 0 }}><Entite e={D.especes[e.k]}/></g>)}
      {im.eau && <text x={Math.max(40, Math.min(180, im.eau[0]))} y={im.eau[1] + 6} textAnchor="middle" fontSize="19" fontWeight="800" fill={BLEU} stroke="#e6f2fb" strokeWidth="5" paintOrder="stroke">{D.eau}</text>}
    </Becher>
    <div style={{ fontSize: 13.5, textAlign: 'center', color: KIT.txt, minHeight: 40, lineHeight: 1.45 }}>
      {im.ajouts ? <>Versés : <Entites D={D} c={M.verses(D, im.ajouts)}/></> : 'Au départ'}
      {fin && !calme() && <div><button onClick={() => setI(0)} style={{ ...stylePetitBouton(false), marginTop: 4 }}><Pic n="refresh"/>Revoir</button></div>}
    </div></>;
}

export function DessineInvisible({ D, etat, setEtat, indice, conclusion }) {
  const [film, setFilm] = useState(null);                                    // moment dont on regarde la réaction
  const haut = useRef(null), remonter = () => requestAnimationFrame(() => haut.current?.scrollIntoView({ block: 'start', behavior: calme() ? 'auto' : 'smooth' }));   // au téléphone, les béchers sont au-dessus des boutons
  const im = Math.max(0, Math.min(D.moments.length - 1, Math.trunc(etat.m) || 0)), mo = D.moments[im], prec = D.moments[im - 1];
  const lire = cle => (M.listeValide(D, etat.l?.[cle]) ? etat.l[cle] : M.vide());
  const liste = lire(mo.cle), c = M.compter(liste), nb = M.total(c), plein = nb >= M.NB_PLACES;
  const vu = !!etat.vu?.[mo.cle], res = vu ? M.retours(D, mo.ajouts, c) : null, bon = !!res && M.reussi(res), enFilm = film === mo.cle;
  const depart = useMemo(() => M.film(D, 0).images[0].ents, [D]);
  const poser = (l, plus) => { setEtat({ ...etat, l: { ...etat.l, [mo.cle]: l }, vu: { ...etat.vu, [mo.cle]: false }, ...plus }); setFilm(null); };
  const aller = i => { setEtat({ ...etat, m: i }); setFilm(null); };
  const finir = plus => setEtat({ ...etat, ...plus, fini: { ...etat.fini, [mo.cle]: true } });
  const comparer = () => { if (M.reussi(M.juger(D, mo.ajouts, c))) finir({ vu: { ...etat.vu, [mo.cle]: true } }); else setEtat({ ...etat, vu: { ...etat.vu, [mo.cle]: true } }); };
  const regarder = () => { setFilm(mo.cle); finir(); remonter(); };
  const reprise = prec && !nb && M.total(M.compter(lire(prec.cle))) > 0;
  const legende = { fontSize: 14, fontWeight: 700, textAlign: 'center', color: KIT.txt, marginBottom: 2 };
  const suivant = D.moments[im + 1];

  return (
    <div data-pari="invisible">
      <style>{`
        .iv-film { transition: transform .5s ease-in-out, opacity .35s ease; }
        .iv-ion { animation: iv-pose .25s ease-out; } @keyframes iv-pose { from { opacity: 0; } to { opacity: 1; } }
        .iv-deux { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; align-items: start; }
        @media (max-width: 480px) { .iv-deux { gap: 2px; margin: 0 -10px; } }
        @media (prefers-reduced-motion: reduce) { .iv-film { transition: none; } .iv-ion { animation: none; } }
      `}</style>
      <div ref={haut} role="group" aria-label="Moment du titrage" style={{ scrollMarginTop: 100, display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {D.moments.map((m, i) => <button key={m.cle} onClick={() => aller(i)} aria-pressed={i === im} style={{ ...stylePetitBouton(i === im, BLEU), minHeight: 40 }}>{etat.fini?.[m.cle] && <Pic n="ok"/>}{m.titre}</button>)}
      </div>
      <div style={{ fontSize: 15, color: KIT.txt, lineHeight: 1.5, marginBottom: 8 }}>On a versé en tout <Entites D={D} c={M.verses(D, mo.ajouts)}/>. {UNE_PASTILLE} Que contient le bécher ?</div>
      <div className="iv-deux">
        <div>
          <div style={legende}>{enFilm ? 'La réaction' : 'Au départ'}</div>
          {enFilm ? <Film D={D} moment={mo} key={mo.cle}/> : <Becher label={`Bécher au départ : ${lister(D, D.depart)}.`}>
            {depart.map(e => <g key={e.id} transform={`translate(${e.x.toFixed(1)} ${e.y.toFixed(1)})`}><Entite e={D.especes[e.k]}/></g>)}
          </Becher>}
        </div>
        <div>
          <div style={{ ...legende, color: '#9a5a05' }}>Votre bécher</div>
          <BecherListe D={D} liste={liste} label={`Votre bécher : ${lister(D, c)}.`} onRetirer={poser}>
            {!nb && <text x="110" y="138" textAnchor="middle" fontSize="17" fontWeight="700" fill="#9a5a05">à vous de composer</text>}
          </BecherListe>
        </div>
      </div>
      <Palette D={D} liste={liste} poser={poser}/>
      <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginBottom: 8 }}>{plein ? 'Le bécher est plein : enlevez des ions pour en ajouter d’autres.' : 'Touchez un ion de votre bécher pour l’enlever. L’eau n’est pas dessinée.'}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {!vu && <button onClick={comparer} style={{ ...styleBouton(true, VERT), minHeight: 44 }}>Vérifier mon bécher</button>}
        {reprise && <button onClick={() => poser(lire(prec.cle))} style={{ ...styleBouton(false), minHeight: 44 }}>Repartir de mon bécher précédent</button>}
        {nb > 0 && <button onClick={() => poser(M.vide())} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Vider</button>}
      </div>
      {indice && !bon && <IndiceDefi>{indice}</IndiceDefi>}
      {res && <div role="status" style={{ marginTop: 10 }}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6, fontSize: 14.5, lineHeight: 1.5, color: KIT.txt }}>
          {res.map(r => <li key={r.cle} style={{ padding: '6px 10px', borderRadius: 8, borderLeft: `4px solid ${r.ok ? VERT : OR}`, background: r.ok ? '#f0fdf4' : '#fff7ed' }}><strong>{r.titre} : {r.code === 'juste' ? 'bien vu. ' : r.ok ? 'l’idée est juste, ' : ''}</strong>{r.txt}</li>)}
        </ul>
        {!bon && <div style={{ fontSize: 14, color: KIT.txt, margin: '8px 0 0', lineHeight: 1.5 }}>Corrigez votre bécher, ou regardez la réaction se faire ion par ion.</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          {!enFilm && <button onClick={regarder} style={{ ...styleBouton(!bon, BLEU), minHeight: 44 }}>Voir la réaction en images</button>}
          {(bon || etat.fini?.[mo.cle]) && suivant && <button onClick={() => { aller(im + 1); remonter(); }} style={{ ...styleBouton(true, VERT), minHeight: 44 }}>Bécher suivant : {suivant.titre[0].toLowerCase() + suivant.titre.slice(1)}</button>}
        </div>
      </div>}
      {conclusion && invisibleFini(D, etat) && <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.5, marginTop: 10, padding: '8px 10px', borderRadius: 8, background: '#eff6ff' }}>{conclusion}</div>}
    </div>);
}
