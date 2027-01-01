// Accueil et découverte de l'outil « Plan de mélange »
import { useEffect, useRef, useState } from 'react';
import { Pic } from '../Pictos';
import { Triangle, Paire, Verre } from './PlanMelangeGraphes';
import { versXY } from './planMelangeModele.js';
import { COUL, L3, pc, essais, cellules, regler, masseTexte } from './planMelangeOutilModele.js';

const PUR = { L: [0, 0, 0], s: 1 }, JUS = ['Mangue', 'Kiwi', 'Myrtille'];
const cote = z => 5.6 * z[0] + 4.4 * z[2] + 11.4 * z[0] * z[2];   // passe par 5,6 ; 7,85 ; 4,4

export function Parts({ z, setZ, noms, dom, masse }) {
  return (
    <div className="pm-parts">{[0, 1, 2].map(i => { const x = dom.L[i] + dom.s * z[i]; return (
      <label key={i} style={{ '--teinte': COUL[i] }}><span><b>{L3[i]}</b>{noms[i]}</span><strong>{pc(x)} %{masse > 0 && <small>{masseTexte(masse * x)} g</small>}</strong>
        <input type="range" min="0" max="1" step="0.01" value={z[i]} aria-valuetext={`${pc(x)} %`} onChange={e => setZ(regler(z, i, Number(e.target.value)))} /></label>); })}
    </div>);
}

const ECRANS = [
  { titre: 'Trois jus dans un verre', texte: <>Un cocktail contient de la <b style={{ color: COUL[0] }}>mangue</b>, du <b style={{ color: COUL[1] }}>kiwi</b> et de la <b style={{ color: COUL[2] }}>myrtille</b>. Montez la mangue : les deux autres baissent. Le total fait toujours <b>100 %</b>, donc on ne peut pas régler les trois séparément.</> },
  { titre: 'Un triangle pour tous les mélanges', texte: <>Chaque point du triangle est un cocktail. <b>Déplacez le point</b> et regardez le verre. Au sommet A : 100 % de mangue. Plus on s’en éloigne, moins il y en a. Au centre : un tiers de chaque.</> },
  { titre: 'Quelques essais bien placés', texte: <>Inutile de goûter tous les cocktails. On en prépare <b>7</b> : les 3 jus purs (sommets), les 3 mélanges moitié-moitié (milieux des côtés) et le mélange à parts égales (centre). C’est un <b>plan de mélange</b>.</> },
  { titre: 'Le mélange réserve des surprises', texte: <>Mangue pure : <b>5,6</b> sur 10. Myrtille pure : <b>4,4</b>. Moitié-moitié, on attend la moyenne, 5. Le jury donne <b>7,85</b> ! Ces deux jus vont bien ensemble : c’est une <b>interaction</b>, que seul un essai de mélange peut montrer.</> },
];

export function Decouverte({ fermer, voirExemple, creer }) {
  const [n, setN] = useState(0), [z, setZ] = useState([0.34, 0.33, 0.33]), haut = useRef(null);
  useEffect(() => { haut.current?.focus({ preventScroll: true }); }, [n]);
  return (
    <section className="po-decouverte" aria-label="Comprendre un plan de mélange en une minute">
      <div className="po-scene">
        {n === 0 && <div className="pm-scene-verre"><Verre x={z} /><Parts z={z} setZ={setZ} noms={JUS} dom={PUR} /></div>}
        {n === 1 && <div className="pm-scene-triangle"><Triangle noms={JUS} dom={PUR} point={z} onPoint={setZ} /><Verre x={z} /></div>}
        {n === 2 && <Triangle noms={JUS} dom={PUR} essais={essais(7)} />}
        {n === 3 && <Paire f={cote} i={0} j={2} noms={JUS} unite="" points={[{ u: 0, v: 5.6 }, { u: .5, v: 7.85 }, { u: 1, v: 4.4 }]} />}
      </div>
      <div className="po-recit" aria-live="polite">
        <div className="po-points" aria-hidden="true">{ECRANS.map((e, i) => <span key={e.titre} className={i <= n ? 'plein' : ''} />)}</div>
        <h2 tabIndex="-1" ref={haut}>{n + 1}. {ECRANS[n].titre}</h2>
        <p>{ECRANS[n].texte}</p>
        {n === 3 && <p className="po-aide">Tirets : la moyenne attendue. Trait plein : la note prévue. Points : les notes du jury, inventées pour l’explication.</p>}
        <div className="po-barre">
          <button type="button" className="po-btn" onClick={() => (n ? setN(n - 1) : fermer())}>{n ? 'Retour' : 'Fermer'}</button>
          {n < ECRANS.length - 1
            ? <button type="button" className="po-btn plein" onClick={() => setN(n + 1)}>Continuer</button>
            : <><button type="button" className="po-btn plein" onClick={voirExemple}>Voir la carte de ce cocktail</button><button type="button" className="po-btn" onClick={creer}>Créer mon plan</button></>}
        </div>
      </div>
    </section>);
}

const HEROS = cellules(12), RVB = [[251, 146, 60], [45, 212, 191], [167, 139, 250]];
const place = (z, l, x, y) => { const p = versXY(z); return [x + l * p.px, y - l * p.py]; };
function TriangleHero() {
  return (
    <svg viewBox="0 0 320 290" className="po-hero-cube" aria-hidden="true">
      {HEROS.map((c, i) => <polygon key={i} points={c.t.map(z => place(z, 270, 25, 262).map(v => v.toFixed(1)).join(',')).join(' ')} fill={`rgb(${[0, 1, 2].map(k => Math.round(c.c.reduce((s, v, j) => s + v * RVB[j][k], 0))).join(',')})`} stroke="#0b2e55" strokeWidth="1.2" />)}
      {essais(7).map((e, i) => { const [x, y] = place(e.z, 270, 25, 262); return <g key={e.n} className="po-sommet" style={{ animationDelay: `${i * 0.3}s` }}><circle cx={x} cy={y} r="13" fill="#fff" stroke="#0b2e55" strokeWidth="3" /></g>; })}
    </svg>);
}
const Coins = ({ n }) => (
  <svg viewBox="0 0 60 60" width="52" height="52" aria-hidden="true">
    <polygon points={[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(z => place(z, 46, 7, 49).join(',')).join(' ')} fill="#eef4fb" stroke="#94a3b8" strokeWidth="2" />
    {essais(n).map(e => { const [x, y] = place(e.z, 46, 7, 49), i = e.z.indexOf(1); return <circle key={e.n} cx={x} cy={y} r="4.6" fill={i < 0 ? '#0b4f94' : COUL[i]} />; })}
  </svg>);

export function Accueil({ reprise, reprendre, decouvrir, creer, exemples }) {
  return (
    <div className="po-accueil">
      <section className="po-hero">
        <div>
          <p className="po-surtitre">Plans de mélange</p>
          <h2>Trouvez les bonnes proportions, en quelques essais.</h2>
          <p>Trois constituants, un triangle, quelques mesures : vous voyez ce que donnerait n’importe quel mélange, et lequel respecte votre cahier des charges.</p>
          <div className="po-barre">
            <button type="button" className="po-btn clair" onClick={decouvrir}><Pic n="play" />Je découvre en 1 minute</button>
            <button type="button" className="po-btn contour" onClick={creer}><Pic n="plus" />Créer mon plan</button>
          </div>
        </div>
        <TriangleHero />
      </section>
      {reprise && <button type="button" className="po-reprise" onClick={reprendre}><Pic n="folder" t={26} /><span><b>Reprendre mon travail</b><br />{reprise.titre || reprise.noms.filter(Boolean).join(', ') || 'Plan sans nom'} · {reprise.n} essais</span><span aria-hidden="true">›</span></button>}
      <ol className="po-parcours">
        {[['Le mélange', 'vos trois constituants'], ['Les mesures', 'une ligne par essai'], ['Le modèle', 'choisir, puis vérifier'], ['La carte', 'lire le triangle'], ['La formule', 'respecter le cahier des charges']].map(([t, d], i) => <li key={t}><span>{i + 1}</span><b>{t}</b><small>{d}</small></li>)}
      </ol>
      <h2 className="po-titre-section">S’entraîner sur un exemple</h2>
      <p className="po-aide">Un exemple s’ouvre sans toucher à votre travail.</p>
      <div className="po-exemples">{exemples.map(e => (
        <button type="button" key={e.titre} onClick={e.ouvrir}><Coins n={e.n} /><span><small>{e.niveau}</small><b>{e.titre}</b><span>{e.texte}</span></span></button>))}
      </div>
    </div>);
}
