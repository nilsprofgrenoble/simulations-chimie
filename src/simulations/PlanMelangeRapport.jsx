// Compte rendu d'une page (A4) de l'outil « Plan de mélange » : l'outil remplit les résultats, l'élève écrit l'interprétation.
import { createPortal } from 'react-dom';
import { useEffect } from 'react';
import { Pic } from '../Pictos';
import { Triangle, Equation } from './PlanMelangeGraphes';
import { PrevuMesure } from './PlanOutilGraphes';
import { fmt } from './planOutilFormat.js';
import { COUL, L3, pc, reel } from './planMelangeOutilModele.js';

const QUESTIONS = [
  ['carte', 'Ce que montre la carte', 'Où la réponse est-elle la plus forte, la plus faible ? Deux constituants mélangés font-ils mieux ou moins bien que leur moyenne ?'],
  ['validite', 'La validité du modèle', 'Peut-on faire confiance à la carte ? Appuyez-vous sur les R², les degrés de liberté et l’essai de contrôle.'],
  ['conclusion', 'Ma formule et mes réserves', 'Quelle formule gardez-vous, et pourquoi ? Que faudrait-il vérifier par un essai de plus ?'],
];
const NOM = { lineaire: 'linéaire', quadratique: 'quadratique', cubique: 'cubique spécial' };

// reponses : [{ code, nom, unite, A, y }] ; controle : null ou texte ; formule : null ou { parts, prevues }
function Feuille({ titre, noms, dom, essais, reponses, detail, controle, formule, notes, ecrire }) {
  const A = detail.A;
  return (
    <article className={`po-feuille${Object.values(notes).join('').length > 600 ? ' po-f-long' : ''}`}>
      <header><h1>{titre || 'Plan de mélange'}</h1><p>Nom : <i /> Groupe : <i className="court" /> Date : <i className="court" /></p></header>
      <section className="po-f2">
        <div>
          <h2>1. Le plan : {essais.length} essais</h2>
          <table className="po-f-fact"><thead><tr><th /><th>constituant</th><th>minimum</th><th>maximum</th></tr></thead>
            <tbody>{noms.map((n, i) => <tr key={i}><td><b style={{ color: COUL[i] }}>{L3[i]}</b></td><td>{n}</td><td>{pc(dom.L[i])} %</td><td>{pc(dom.L[i] + dom.s)} %</td></tr>)}</tbody></table>
          <table className="po-f-fact"><thead><tr><th /><th>réponse</th><th>modèle</th><th>R² ajusté</th></tr></thead>
            <tbody>{reponses.map(r => <tr key={r.code}><td><b>{r.code}</b></td><td>{r.nom}{r.unite.trim() ? ` (${r.unite.trim()})` : ''}</td><td>{r.A ? NOM[r.A.degre] : 'mesures incomplètes'}</td><td>{r.A?.r2aj != null ? fmt(r.A.r2aj, 3) : '–'}</td></tr>)}</tbody></table>
        </div>
        <table>
          <thead><tr><th>n°</th>{L3.map((l, i) => <th key={l} style={{ color: COUL[i] }}>{l} (%)</th>)}{reponses.map(r => <th key={r.code}>{r.code}</th>)}</tr></thead>
          <tbody>{essais.map((e, k) => <tr key={e.n}><td><b>{e.n}</b></td>{reel(e.z, dom).map((v, i) => <td key={i}>{pc(v)}</td>)}{reponses.map(r => <td key={r.code}>{r.y ? fmt(r.y[k]) : ''}</td>)}</tr>)}</tbody>
        </table>
      </section>
      {A && <section className="po-f2">
        <div>
          <h2>2. La carte de {detail.code}, {detail.nom}</h2>
          <Triangle noms={noms} dom={dom} f={A.predire} essais={essais} />
          <p>Lignes : même réponse prévue{detail.unite.trim() ? `, en ${detail.unite.trim()}` : ''}. Plus c’est foncé, plus la réponse est grande.</p>
        </div>
        <div>
          <h2>3. Le modèle {NOM[A.degre]}</h2>
          <p className="po-f-eq"><Equation A={A} dom={dom} /></p>
          {A.ddl > 0 ? <p><b>R² = {fmt(A.r2, 3)}</b> ; ajusté {fmt(A.r2aj, 3)} ; prévisionnel {A.r2pred != null ? fmt(A.r2pred, 3) : 'non calculable'}. Degrés de liberté : {A.ddl}.{A.ajustement && ` Test d’ajustement : ${A.ajustement.p >= 0.05 ? 'modèle compatible avec les mesures' : 'modèle insuffisant'} (risque de 5 %).`}</p>
            : <p>Aucun degré de liberté : le modèle repasse par toutes les mesures, son R² de 1 ne prouve rien.</p>}
          <PrevuMesure y={detail.y} pred={A.pred} />
          <p>Essai de contrôle : {controle || 'non réalisé.'}</p>
        </div>
      </section>}
      <section className="po-f-formule"><h2>4. La formule proposée</h2>
        {formule ? <p>{formule.parts}. <b>Prévu :</b> {formule.prevues}.</p> : <p>Aucune formule retenue : cahier des charges vide, ou impossible à respecter avec ces modèles.</p>}
      </section>
      <section className="po-f-notes">{QUESTIONS.map(([c, t, q]) => (
        <div key={c}><h2>{t}</h2><p className="po-f-question">{q}</p>
          {ecrire ? <textarea aria-label={t} rows="4" maxLength={400} value={notes[c] || ''} onChange={e => ecrire(c, e.target.value)} placeholder="Écrivez ici, ou laissez vide pour écrire à la main." /> : <div className="po-f-lignes">{notes[c] || ''}</div>}
        </div>))}
      </section>
      <footer>paillasse-virtuelle.fr, outil Plan de mélange. Quand un essai a plusieurs valeurs, le tableau donne leur moyenne.</footer>
    </article>);
}

export function Rapport({ retour, choisirReponse, ...p }) {
  useEffect(() => { document.body.classList.add('impression-po'); return () => document.body.classList.remove('impression-po'); }, []);
  return (
    <div>
      <div className="po-barre">
        <button type="button" className="po-btn" onClick={retour}>Retour au plan</button>
        <span style={{ flex: 1 }} />
        {p.reponses.length > 1 && <label className="champ">Réponse détaillée<select value={p.detail.code} onChange={e => choisirReponse(e.target.value)}>{p.reponses.map(r => <option key={r.code} value={r.code}>{r.code} : {r.nom}</option>)}</select></label>}
        <button type="button" className="po-btn plein" onClick={() => window.print()}><Pic n="printer" />Imprimer ou enregistrer en PDF</button>
      </div>
      {!p.detail.A && <p className="po-alerte">Les mesures de cette réponse sont incomplètes : la carte et le modèle ne peuvent pas encore être calculés.</p>}
      <p className="po-aide">L’outil remplit les résultats. L’interprétation vous revient : trois zones en bas de page.</p>
      <Feuille {...p} />
      {createPortal(<div className="po po-papier" aria-hidden="true"><Feuille {...p} ecrire={null} /></div>, document.body)}
    </div>);
}
