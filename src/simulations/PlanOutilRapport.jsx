// Compte rendu d'une page (A4) de l'outil « Plan factoriel » : l'outil remplit les résultats, l'élève écrit l'interprétation.
import { createPortal } from 'react-dom';
import { useEffect } from 'react';
import { LETTRES } from './planOutilModele.js';
import { Pareto, PrevuMesure } from './PlanOutilGraphes';
import { fmt } from './planOutilFormat.js';
import { Pic } from '../Pictos';

const QUESTIONS = [
  ['effets', 'Ce qui agit', 'Quels facteurs comptent, et dans quel sens ? Ne commentez que les effets au-dessus du seuil.'],
  ['interaction', 'Les interactions', 'Un facteur change-t-il l’effet d’un autre ? Si oui, commentez ces deux facteurs ensemble, jamais séparément.'],
  ['conclusion', 'Ma formule et mes réserves', 'Quelle formule gardez-vous, et pourquoi ? Que faudrait-il vérifier par un essai de plus ?'],
];
const DISPERSION = {
  repetitions: 'd’après les essais refaits', sigma: 'd’après l’écart-type de mesure indiqué', lenth: 'estimé par la méthode de Lenth, faute d’essais refaits : seuil approché',
  residus: 'd’après les écarts au modèle réduit : seuil optimiste si les termes ont été choisis au vu des résultats',
};

function Essais({ X, facteurs, colonnes, de, a }) {
  return (
    <table>
      <thead><tr><th>n°</th>{facteurs.map((_, i) => <th key={i}>{LETTRES[i]}</th>)}{colonnes.map(c => <th key={c.code}>{c.code}</th>)}</tr></thead>
      <tbody>{X.slice(de, a).map((r, n) => <tr key={n}><td><b>{de + n + 1}</b></td>{r.map((v, i) => <td key={i} className={v > 0 ? 'po-plus' : 'po-moins'}>{(v > 0 ? facteurs[i].haut : facteurs[i].bas) || (v > 0 ? '+1' : '−1')}</td>)}{colonnes.map(c => <td key={c.code}>{c.y ? fmt(c.y[de + n]) : ''}</td>)}</tr>)}</tbody>
    </table>);
}

// reponses : [{ code, nom, unite, A, y, repetee }] ; detail : l'une d'elles ; formule : null ou { reglages: [texte], prevues: [texte], note }
function Feuille({ titre, X, facteurs, reponses, detail, formule, notes, ecrire }) {
  const A = detail?.A, n = X.length, moitie = n > 8 ? n / 2 : n;
  const noms = facteurs.map(f => f.nom), nom = t => t.map(i => LETTRES[i]).join('×');
  const grands = A ? [...A.effets].sort((a, b) => Math.abs(b.a) - Math.abs(a.a)).slice(0, 10) : [];
  const nets = a => a.effets.filter(e => e.significatif).sort((u, v) => Math.abs(v.a) - Math.abs(u.a));
  return (
    <article className={`po-feuille${n > 16 ? ' po-f-serre' : ''}${Object.values(notes).join('').length > 600 ? ' po-f-long' : ''}`}>
      <header><h1>{titre || 'Plan d’expériences'}</h1><p>Nom : <i /> Groupe : <i className="court" /> Date : <i className="court" /></p></header>
      <section className="po-f2">
        <div>
          <h2>1. Le plan : 2<sup>{facteurs.length}</sup> = {n} essais</h2>
          <table className="po-f-fact"><thead><tr><th /><th>facteur</th><th className="po-moins">niveau −1</th><th className="po-plus">niveau +1</th></tr></thead>
            <tbody>{facteurs.map((f, i) => <tr key={i}><td><b>{LETTRES[i]}</b></td><td>{f.nom}{f.unite ? ` (${f.unite})` : ''}</td><td>{f.bas}</td><td>{f.haut}</td></tr>)}</tbody></table>
          <table className="po-f-fact"><thead><tr><th /><th>réponse</th><th>effets au-dessus du seuil</th><th>R² ajusté</th></tr></thead>
            <tbody>{reponses.map(r => <tr key={r.code}><td><b>{r.code}</b></td><td>{r.nom}{r.unite.trim() ? ` (${r.unite.trim()})` : ''}</td><td>{!r.A ? 'mesures incomplètes' : !r.A.seuil ? 'pas de seuil' : nets(r.A).map(e => `${nom(e.t)} (${e.a > 0 ? '+' : '−'})`).join(', ') || 'aucun'}</td><td>{r.A?.r2aj != null ? fmt(r.A.r2aj, 3) : '–'}</td></tr>)}</tbody></table>
        </div>
        <div className={n > 8 ? 'po-f-deux' : ''}>
          <Essais X={X} facteurs={facteurs} colonnes={reponses} de={0} a={moitie} />
          {n > 8 && <Essais X={X} facteurs={facteurs} colonnes={reponses} de={moitie} a={n} />}
        </div>
      </section>
      {A && <>
        <section className="po-f2">
          <div>
            <h2>2. Les effets sur {detail.code}, {detail.nom}</h2>
            <Pareto effets={grands} seuil={A.seuil} choisir={() => {}} noms={noms} />
            <p>{A.effets.length > grands.length ? `Les ${grands.length} plus grands sur ${A.effets.length}. ` : ''}{A.seuil ? <>Seuil : <b>{fmt(A.seuil.demi)}{detail.unite}</b> (risque de 5 % par effet), {DISPERSION[A.methode]}.</> : 'Aucune mesure de la dispersion : on ne peut pas dire quels effets sont réels.'}</p>
          </div>
          <div>
            <h2>3. Le modèle</h2>
            <p className="po-f-eq">Ŷ = {fmt(A.a0)}{A.gardes.map((t, i) => <span key={i}> {A.coefs[i + 1] < 0 ? '−' : '+'} {fmt(Math.abs(A.coefs[i + 1]))}{t.map(q => <span key={q}>·<em>x</em><sub>{LETTRES[q]}</sub></span>)}</span>)}</p>
            {A.ddlRes > 0
              ? <p><b>R² = {fmt(A.r2, 3)}</b> ; ajusté {fmt(A.r2aj, 3)} ; prévisionnel {fmt(A.r2pred, 3)}. Plus grand écart entre mesure et modèle : {fmt(Math.max(...A.residus.map(Math.abs)))}{detail.unite}.</p>
              : <p>Modèle complet : il repasse par toutes les mesures, son R² de 1 ne prouve rien.</p>}
            <PrevuMesure y={detail.y} pred={A.pred} />
          </div>
        </section>
        <section className="po-f-formule"><h2>4. La formule proposée</h2>
          {formule ? <p>{formule.reglages.join(' ; ')}. <b>Prévu :</b> {formule.prevues.join(' ; ')}.</p> : <p>Aucun objectif choisi à l’étape « Le compromis ».</p>}
        </section>
      </>}
      <section className="po-f-notes">
        {QUESTIONS.map(([c, t, q]) => (
          <div key={c}><h2>{t}</h2><p className="po-f-question">{c === 'effets' && A && !A.seuil ? 'Sans mesure de la dispersion, décrivez ce que montrent vos essais, sans affirmer que les effets sont réels.' : q}</p>
            {ecrire ? <textarea aria-label={t} rows="4" maxLength={400} value={notes[c] || ''} onChange={e => ecrire(c, e.target.value)} placeholder="Écrivez ici, ou laissez vide pour écrire à la main." /> : <div className="po-f-lignes">{notes[c] || ''}</div>}
          </div>))}
      </section>
      <footer>paillasse-virtuelle.fr, outil Plan factoriel. Les variables x sont codées : −1 au niveau bas, +1 au niveau haut. {reponses.some(r => r.repetee) ? 'Quand un essai a plusieurs valeurs, le tableau donne leur moyenne.' : ''}</footer>
    </article>);
}

export function Rapport({ retour, choisirReponse, ...p }) {
  useEffect(() => { document.body.classList.add('impression-po'); return () => document.body.classList.remove('impression-po'); }, []);
  const A = p.detail?.A;
  return (
    <div>
      <div className="po-barre">
        <button type="button" className="po-btn" onClick={retour}>Retour au plan</button>
        <span style={{ flex: 1 }} />
        {p.reponses.length > 1 && <label className="champ">Réponse détaillée<select value={p.detail.code} onChange={e => choisirReponse(e.target.value)}>{p.reponses.map(r => <option key={r.code} value={r.code}>{r.code} : {r.nom}</option>)}</select></label>}
        <button type="button" className="po-btn plein" onClick={() => window.print()}><Pic n="printer" />Imprimer ou enregistrer en PDF</button>
      </div>
      {!A && <p className="po-alerte">Les mesures de cette réponse sont incomplètes : les effets et le modèle ne peuvent pas encore être calculés.</p>}
      {A && A.ddlRes === 0 && <p className="po-alerte">Vous n’avez pas encore choisi votre modèle : il contient tous les termes. Passez d’abord par l’étape 4, « Choisir ».</p>}
      <p className="po-aide">L’outil remplit les résultats. L’interprétation vous revient : trois zones en bas de page.</p>
      <Feuille {...p} />
      {createPortal(<div className="po po-papier" aria-hidden="true"><Feuille {...p} ecrire={null} /></div>, document.body)}
    </div>);
}
