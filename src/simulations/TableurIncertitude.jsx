// ====================================================
// Encart « Où se cache mon incertitude ? » de l'éditeur de graphique du tableur (onglet Modéliser, sous une droite d'étalonnage).
// Les données viennent de la droite de l'élève (pente, ordonnée, dispersion, étalons) ; il ajoute les mesures de son échantillon.
// Calcul : budgetDosageTableur.js (même calcul que la simulation 401, vérifié par test). Aucune donnée n'est envoyée nulle part.
// Saisies rangées dans le graphique (g.inc[cle]) : elles suivent le classeur.
// ====================================================
import { useId } from 'react';
import { COUL } from './budgetEtalonnageModele.js';
import { budgetDosage, NOMS, decision, ecrire as ecrireU, lireListe, lirePourcent, lireFacteur, moyenne } from './budgetDosageTableur.js';
import { ecrire as chiffres, lireNombre } from './grapheurModele';

const NBSP = ' ';
const pct = v => `${Math.round(v * 100)}${NBSP}%`;
const VERDICT = {
  conforme: { couleur: '#15803d', fond: '#dcfce7', texte: 'Conforme : toute la zone d’incertitude est dans la fourchette.' },
  nonConforme: { couleur: '#b91c1c', fond: '#fee2e2', texte: 'Non conforme : toute la zone d’incertitude est hors de la fourchette.' },
  indecis: { couleur: '#b45309', fond: '#fef3c7', texte: 'On ne peut pas trancher : la zone d’incertitude déborde de la fourchette. Pour conclure, il faut réduire l’incertitude.' },
};

function BarreSources({ B }) {
  return (
    <div data-inc-budget="1">
      <div role="img" aria-label={`Part de chaque source dans l’incertitude : ${B.comps.map(c => `${NOMS[c.id]} ${pct(c.part)}`).join(', ')}`}
        style={{ display: 'flex', height: 30, borderRadius: 8, overflow: 'hidden', marginBottom: 6 }}>
        {B.comps.map(c => <div key={c.id} style={{ width: `${c.part * 100}%`, background: COUL[c.id], color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'width .3s' }}>{c.part >= 0.1 ? pct(c.part) : ''}</div>)}
      </div>
      <div style={{ display: 'grid', gap: 2 }}>
        {B.comps.map(c => <div key={c.id} style={{ fontSize: 13.5, display: 'flex', gap: 6, alignItems: 'baseline' }}>
          <span aria-hidden="true" style={{ flex: '0 0 auto', width: 12, height: 12, borderRadius: 3, background: COUL[c.id], transform: 'translateY(1px)' }}/>
          <span>{NOMS[c.id][0].toUpperCase() + NOMS[c.id].slice(1)} : <strong>{pct(c.part)}</strong></span></div>)}
      </div>
    </div>);
}

// Zone d'incertitude du résultat face à une fourchette
function ZoneFourchette({ R, U, spec, unite }) {
  const W = 240, g = 10, lo0 = Math.min(spec.min, R - U), hi0 = Math.max(spec.max, R + U), marge = (hi0 - lo0) * 0.12 || 1, lo = lo0 - marge, hi = hi0 + marge;
  const X = v => g + (v - lo) / (hi - lo) * (W - 2 * g), dec = decision(R, U, spec), c = VERDICT[dec].couleur;
  const milieu = Math.min(W - 44, Math.max(44, (X(spec.min) + X(spec.max)) / 2)), res = Math.min(W - 52, Math.max(52, X(R)));
  return (
    <svg viewBox={`0 0 ${W} 104`} width="100%" style={{ maxWidth: 400, display: 'block' }} role="img"
      aria-label={`Fourchette de ${chiffres(spec.min, 4)} à ${chiffres(spec.max, 4)} ${unite}, résultat ${chiffres(R, 4)} ± ${chiffres(U, 2)} ${unite} : ${VERDICT[dec].texte}`}>
      <text x={milieu} y="14" fontSize="12.5" textAnchor="middle" fill="#15803d" fontWeight="700">fourchette</text>
      <rect x={X(spec.min)} y="20" width={Math.max(2, X(spec.max) - X(spec.min))} height="26" fill="#dcfce7" stroke="#16a34a" strokeDasharray="5 4"/>
      <line x1={X(R - U)} y1="68" x2={X(R + U)} y2="68" stroke={c} strokeWidth="5" strokeLinecap="round"/>
      <line x1={X(R - U)} y1="60" x2={X(R - U)} y2="76" stroke={c} strokeWidth="3"/><line x1={X(R + U)} y1="60" x2={X(R + U)} y2="76" stroke={c} strokeWidth="3"/>
      <circle cx={X(R)} cy="68" r="6.5" fill={c} stroke="#fff" strokeWidth="2"/>
      <text x={res} y="98" fontSize="12.5" textAnchor="middle" fill="#334155" fontWeight="700">{chiffres(R, 4)} ± {chiffres(U, 2)}</text>
    </svg>);
}

// t : modèle « affine » calculé (a, b, sr, n, xb, sxx, ddl) ; sous : points utilisés ; cx, cy : colonnes ; cle : « série:modèle »
export function EncartIncertitude({ g, t, sous, cx, cy, cle, maj }) {
  const id = useId(), e = (g.inc || {})[cle] || {};
  const m = t.m, fixe = p => maj(s => ({ inc: { ...(s.inc || {}), [cle]: { ...((s.inc || {})[cle] || {}), ...p } } }));
  const L = lireListe(e.mes), F = lireFacteur(e.F), PM = lirePourcent(e.mere), PD = lirePourcent(e.dil);
  const prep = e.prep === 'lect' ? 'lect' : 'ind', p = prep === 'ind' ? Math.max(1, L.valeurs.length) : 1;
  const xmin = Math.min(...sous.x), xmax = Math.max(...sous.x), unite = cx.unite ? NBSP + cx.unite : '';
  const k = e.k === 'student' ? 'student' : 'deux';
  const base = L.valeurs.length ? { a: m.a, b: m.b, sr: m.sr, n: m.n, xb: m.xb, sxx: m.sxx, xmin, xmax, A: moyenne(L.valeurs), p, F: F.v, urMere: PM.v, urDil: PD.v, k } : null;
  const B = base && budgetDosage(base);
  const lo = lireNombre(e.min), hi = lireNombre(e.max), spec = Number.isFinite(lo) && Number.isFinite(hi) && hi > lo ? { min: lo, max: hi } : null;
  // « Et si… ? »
  const nOpts = [...new Set([4, 5, 6, 8, 10, 12, m.n])].sort((x, y) => x - y), nAlt = Number(e.nAlt) || m.n, pAlt = Number(e.pAlt) || p;
  const BA = B && (nAlt !== m.n || pAlt !== p) ? budgetDosage({ ...base, p: pAlt, nAlt }) : null;
  const erreurs = [L.erreur, F.erreur, PM.erreur, PD.erreur].filter(Boolean);
  const ecr = B && ecrireU(B.R, B.U), ecrA = BA && ecrireU(BA.R, BA.U);
  const lecture = B && F.v !== 1 ? `valeur lue sur la droite : ${chiffres(B.c0, 3)}${unite}, multipliée par ${chiffres(F.v, 4)}` : '';

  return (
    <details className="tb-ge-details tb-inc" data-incertitude={cle} open={!!e.vis} onToggle={ev => { if (ev.currentTarget.open !== !!e.vis) fixe({ vis: ev.currentTarget.open }); }}>
      <summary><span aria-hidden="true">🎯</span> Où se cache mon incertitude ? <span className="gr-note">(si cette droite sert à doser un échantillon)</span></summary>
      <div className="tb-inc-corps">
        <p className="gr-note tb-inc-intro">Entrez les mesures de votre échantillon : le tableur lit la concentration sur votre droite et montre <b>d’où vient le doute</b> sur le résultat.</p>

        <label className="tb-inc-champ" htmlFor={`${id}-mes`}><span>Mesures de l’échantillon <span className="gr-note">({cy.nom}{cy.unite ? `, en ${cy.unite}` : ''}, séparées par des « ; »)</span></span>
          <input id={`${id}-mes`} className="gr-in" inputMode="decimal" autoComplete="off" value={e.mes || ''} placeholder="0,537 ; 0,540 ; 0,533" onChange={ev => fixe({ mes: ev.target.value.slice(0, 120) })}/></label>

        {L.valeurs.length >= 2 && <fieldset className="tb-inc-radios" data-inc-prep><legend>Ces mesures sont…</legend>
          <label><input type="radio" name={`${id}-prep`} checked={prep === 'ind'} onChange={() => fixe({ prep: 'ind' })}/> des préparations différentes <span className="gr-note">(nouvelle prise d’essai, nouvelle dilution)</span></label>
          <label><input type="radio" name={`${id}-prep`} checked={prep === 'lect'} onChange={() => fixe({ prep: 'lect' })}/> la même solution lue plusieurs fois <span className="gr-note">(ne compte que pour une préparation)</span></label>
        </fieldset>}

        <label className="tb-inc-champ tb-inc-court" htmlFor={`${id}-F`}><span>Facteur de dilution <span className="gr-note">(facultatif : 1 si aucune dilution)</span></span>
          <input id={`${id}-F`} className="gr-in" inputMode="decimal" autoComplete="off" value={e.F || ''} placeholder="1" onChange={ev => fixe({ F: ev.target.value.slice(0, 12) })}/></label>

        <details className="tb-inc-plus"><summary>Autres sources d’incertitude que vous connaissez <span className="gr-note">(facultatif)</span></summary>
          <div className="tb-inc-grille">
            <label htmlFor={`${id}-mere`}><span>Solution mère des étalons, en % <span className="gr-note">(pureté, pesée, verrerie utilisées pour la préparer)</span></span>
              <input id={`${id}-mere`} className="gr-in" inputMode="decimal" autoComplete="off" value={e.mere || ''} placeholder="0,6" onChange={ev => fixe({ mere: ev.target.value.slice(0, 8) })}/></label>
            <label htmlFor={`${id}-dil`}><span>Verrerie de dilution de l’échantillon, en % <span className="gr-note">(pipette, fioles)</span></span>
              <input id={`${id}-dil`} className="gr-in" inputMode="decimal" autoComplete="off" value={e.dil || ''} placeholder="0,4" onChange={ev => fixe({ dil: ev.target.value.slice(0, 8) })}/></label>
          </div>
          <p className="gr-note">Une source laissée vide n’est <b>pas comptée</b> (le doute réel est alors plus grand que celui calculé).</p>
        </details>

        <details className="tb-inc-plus"><summary>Comparer à une fourchette <span className="gr-note">(facultatif : spécification, valeur de référence…)</span></summary>
          <div className="tb-inc-grille tb-inc-deux">
            <label htmlFor={`${id}-min`}><span>de {cx.unite ? `(${cx.unite})` : ''}</span><input id={`${id}-min`} className="gr-in" inputMode="decimal" autoComplete="off" value={e.min || ''} onChange={ev => fixe({ min: ev.target.value.slice(0, 12) })}/></label>
            <label htmlFor={`${id}-max`}><span>à {cx.unite ? `(${cx.unite})` : ''}</span><input id={`${id}-max`} className="gr-in" inputMode="decimal" autoComplete="off" value={e.max || ''} onChange={ev => fixe({ max: ev.target.value.slice(0, 12) })}/></label>
          </div>
        </details>

        {erreurs.map((x, i) => <p key={i} className="gr-avert" role="alert">{x}</p>)}
        {m.ddl < 1 && <p className="gr-avert">Il faut au moins 3 étalons pour estimer l’incertitude de la droite.</p>}
        {m.ddl >= 1 && L.valeurs.length > 0 && !B && !erreurs.length && <p className="gr-avert" data-inc-impossible>Le calcul est impossible : la concentration lue sur la droite doit être positive et la pente aussi. Vérifiez vos mesures et le modèle choisi (droite affine sur les bons points).</p>}

        {B && <div className="tb-inc-res" data-inc-resultat>
          <div className="tb-inc-titre">Résultat</div>
          <div className="tb-inc-valeur" data-inc-valeur><b>{ecr ? ecr.texte : '—'}</b>{unite}</div>
          <div className="gr-note">{`k = ${k === 'student' ? `${chiffres(B.k, 3)} (Student, ${B.nuEff} degrés de liberté)` : '2'}${lecture ? ` · ${lecture}` : ''}`}</div>
          {B.hors && <p className="gr-avert" data-inc-hors>La concentration lue est en dehors de la gamme des étalons : c’est une extrapolation, l’incertitude calculée est sous-estimée. Mieux vaut diluer l’échantillon ou ajouter un étalon.</p>}
          <div className="tb-ge-seg" role="radiogroup" aria-label="Facteur d’élargissement">
            {[['deux', 'k = 2'], ['student', 'Student']].map(([v, tx]) => <button key={v} type="button" role="radio" aria-checked={k === v} className={k === v ? 'tb-actif' : ''} onClick={() => fixe({ k: v })}>{tx}</button>)}
          </div>
          <div className="tb-inc-titre">D’où vient le doute ?</div>
          <BarreSources B={B}/>
          <p className="tb-inc-phrase" data-inc-phrase>La plus grosse source est <b style={{ color: COUL[B.dominante.id] }}>{NOMS[B.dominante.id]}</b> ({pct(B.dominante.part)}). Les sources s’additionnent par leurs <b>carrés</b> : réduire une petite source ne change presque rien, c’est la plus grosse qu’il faut améliorer.</p>

          <div className="tb-inc-titre">Et si… ?</div>
          <div className="tb-inc-grille tb-inc-deux" data-inc-etsi>
            <label htmlFor={`${id}-n`}><span>j’avais</span><select id={`${id}-n`} className="gr-select" value={nAlt} onChange={ev => fixe({ nAlt: Number(ev.target.value) })}>{nOpts.map(n => <option key={n} value={n}>{n} étalons{n === m.n ? ' (actuel)' : ''}</option>)}</select></label>
            <label htmlFor={`${id}-p`}><span>et</span><select id={`${id}-p`} className="gr-select" value={pAlt} onChange={ev => fixe({ pAlt: Number(ev.target.value) })}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} prépa.{n === p ? ' (actuel)' : ''}</option>)}</select></label>
          </div>
          {BA ? <div className="tb-inc-etsi" data-inc-etsi-res>Avec {nAlt} étalons et {pAlt} préparation{pAlt > 1 ? 's' : ''} : <b>{ecrA ? ecrA.texte : '—'}{unite}</b>, soit une incertitude <b>{BA.U < B.U ? 'réduite' : 'augmentée'} de {pct(Math.abs(1 - BA.U / B.U))}</b>.
            {spec && ecrA && <> {VERDICT[decision(ecrA.m, ecrA.U, spec)].texte}</>}</div>
            : <p className="gr-note">Choisissez un autre nombre d’étalons ou de préparations pour voir ce que cela changerait.</p>}
          <p className="gr-note">Prévision statistique, pas la prochaine mesure : une seule nouvelle série peut sortir plus loin ou plus près.</p>

          {spec && ecr && <><div className="tb-inc-titre">Face à la fourchette</div>
            <ZoneFourchette R={ecr.m} U={ecr.U} spec={spec} unite={cx.unite || ''}/>
            <p className="tb-inc-verdict" data-inc-verdict={decision(ecr.m, ecr.U, spec)} style={{ background: VERDICT[decision(ecr.m, ecr.U, spec)].fond, color: VERDICT[decision(ecr.m, ecr.U, spec)].couleur }}>{VERDICT[decision(ecr.m, ecr.U, spec)].texte}</p></>}

          <details className="tb-inc-plus" data-inc-hypotheses><summary>Hypothèses de ce calcul</summary>
            <ul className="tb-inc-hyp">
              <li>La droite est <b>le bon modèle</b> sur la gamme des étalons (regardez les écarts) et l’échantillon se lit <b>dans</b> cette gamme.</li>
              <li>Les points se dispersent autour de la droite de la même façon partout (même écart-type s = {chiffres(m.sr, 2)}{cy.unite ? NBSP + cy.unite : ''}), avec des écarts de loi normale.</li>
              <li>Une préparation de l’échantillon se disperse <b>comme un étalon</b> (même s). Seules des préparations <b>indépendantes</b> comptent : relire la même cuve ne fait que lire plus souvent l’affichage.</li>
              <li>Les concentrations des étalons sont supposées exactes, sauf l’incertitude de la solution mère que vous avez saisie (erreur commune à tous les étalons, elle ne se voit pas dans la dispersion des points).</li>
              <li>Les sources sont <b>indépendantes</b> et combinées par la racine de la somme des carrés ; la corrélation entre pente et ordonnée est incluse.</li>
              <li>« Et si… ? » : les étalons supplémentaires sont répartis régulièrement sur la même gamme, avec la même dispersion s.</li>
              <li>Non comptés, à examiner vous-même : l’échantillon lui-même (matrice, dissolution incomplète), la dérive de l’appareil, les sources que vous n’avez pas saisies.</li>
              <li>k = 2 vaut environ 95 % si les degrés de liberté sont nombreux ; avec peu d’étalons, « Student » est plus honnête.</li>
            </ul>
          </details>
        </div>}
      </div>
    </details>);
}
