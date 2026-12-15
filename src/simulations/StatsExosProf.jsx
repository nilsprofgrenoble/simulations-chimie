import { useState, useMemo } from "react";
import { CHAPITRES } from "../chapitres";
import { exosDuChapitre, exosReaDuChapitre } from "../chapitre";
import { AvecPicto, Pic, sansEmoji } from "../Pictos";
import { formatDuree, formatDate } from "./Compte";
import { tempsParSimulation, MODES } from "../suivi";

// ═══════════════════════════════════════════════════════════════════════════
//  STATISTIQUES DES EXERCICES (suivi professeur) : chapitre → exercices du chapitre → élèves d'un exercice.
//
//  Règles (à discuter, modifiables ici) :
//   • un seul dénominateur : les élèves de la classe. Chaque élève est dans l'un de quatre états pour un exercice :
//     « réussi » (sans voir la correction), « a vu la correction », « a essayé » (pas encore réussi), « pas abordé » ;
//   • en dessous de SEUIL_DONNEES élèves qui l'ont travaillé, un exercice est rangé en bas : « pas assez de données » ;
//   • « à reprendre » reprend la règle de ../reprise.js (au moins 2 élèves et 25 % de ceux qui l'ont travaillé ont eu du mal),
//     mais seulement s'il y a assez de données ;
//   • les résultats viennent du navigateur des élèves : c'est une aide à la décision, pas une mesure exacte.
// ═══════════════════════════════════════════════════════════════════════════
const SEUIL_DONNEES = 4;
const ETATS = [
  ['ok', 'réussi', '#16a34a'],
  ['essai', 'a essayé', '#f5a31a'],
  ['corr', 'a vu la correction', '#a78bfa'],
  ['rien', 'pas abordé', '#dbe2ec'],
];
const COUL = Object.fromEntries(ETATS.map(([k, , c]) => [k, c]));
const NOM = Object.fromEntries(ETATS.map(([k, n]) => [k, n]));
const etatDe = a => (!a ? 'rien' : a.vues > 0 ? 'corr' : a.reussi ? 'ok' : 'essai');
const enMal = a => !!a && (a.vues > 0 || !a.reussi || a.essais >= 3);      // même sens que « À reprendre en classe » (../reprise.js)
const mediane = t => { if (!t.length) return 0; const s = [...t].sort((a, b) => a - b), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pluriel = (n, un, plus) => `${n} ${n > 1 ? plus : un}`;

const CSS = `
  .se { color: #0f172a; }
  .se-intro { margin: 0 2px 12px; font-size: 14px; line-height: 1.5; color: #4a5b73; }
  .se-liste { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
  .se-carte { background: #fff; border: 1px solid #e3eaf3; border-radius: 18px; padding: 14px 16px; text-align: left; font: inherit; color: inherit; }
  button.se-carte { cursor: pointer; display: block; width: 100%; min-height: 44px; }
  button.se-carte:hover, button.se-carte:focus-visible { border-color: #0b4f94; outline: none; box-shadow: 0 0 0 3px rgba(11,79,148,.15); }
  .se-carte.cours { border-color: #0b4f94; background: #f4f8fd; }
  .se-titre { display: flex; gap: 8px; align-items: baseline; justify-content: space-between; flex-wrap: wrap; font-weight: 800; font-size: 15.5px; line-height: 1.35; }
  .se-pastille { display: inline-block; font: 700 12px Inter, system-ui, sans-serif; border-radius: 999px; padding: 2px 9px; background: #e8eef6; color: #334155; white-space: nowrap; }
  .se-pastille.cours { background: #0b4f94; color: #fff; }
  .se-pastille.rep { background: #fee2e2; color: #991b1b; }
  .se-barre { display: flex; height: 10px; border-radius: 5px; overflow: hidden; background: #dbe2ec; margin: 10px 0 6px; }
  .se-barre i { display: block; height: 100%; }
  .se-petit { font-size: 13px; color: #4a5b73; line-height: 1.5; }
  .se-retour { background: none; border: 0; padding: 8px 0; min-height: 44px; font: 800 15px Inter, system-ui, sans-serif; color: #0b4f94; cursor: pointer; text-decoration: underline; }
  .se-legende { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0 0 12px; font-size: 13px; color: #4a5b73; }
  .se-legende span::before, .se-et::before { content: ''; display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; background: var(--c); }
  .se-cases { display: flex; flex-wrap: wrap; gap: 3px; margin: 10px 0 6px; }
  .se-cases i { width: 14px; height: 14px; border-radius: 3px; display: block; }
  .se-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .se-bouton { min-height: 44px; padding: 0 14px; border-radius: 999px; border: 2px solid #0b4f94; background: #fff; color: #0b4f94; font: 800 14px Inter, system-ui, sans-serif; cursor: pointer; }
  .se-bouton.plein { background: #0b4f94; color: #fff; }
  .se-eleves { margin: 10px 0 0; padding: 10px 12px; border-radius: 12px; background: #f4f8fd; font-size: 14px; line-height: 1.7; }
  .se-eleves div + div { margin-top: 4px; }
  .se-et { --c: #999; font-weight: 700; }
  .se-plus { margin-top: 8px; font-size: 13.5px; color: #4a5b73; }
  .se-plus > summary { cursor: pointer; min-height: 32px; display: flex; align-items: center; font-weight: 700; color: #0b4f94; }
  .se-bas { margin: 14px 2px 4px; font-size: 13.5px; color: #4a5b73; }
  .se-lien { background: none; border: 0; padding: 0; color: #0b4f94; font: inherit; font-weight: 800; cursor: pointer; text-decoration: underline; }
  .se-bascule { display: inline-flex; gap: 0; border: 2px solid #0b4f94; border-radius: 999px; overflow: hidden; margin: 0 0 12px; }
  .se-bascule button { min-height: 40px; padding: 0 16px; border: 0; background: #fff; color: #0b4f94; font: 800 14px Inter, system-ui, sans-serif; cursor: pointer; }
  .se-bascule button[aria-pressed="true"] { background: #0b4f94; color: #fff; }
  .se-defile { overflow-x: auto; background: #fff; border: 1px solid #e3eaf3; border-radius: 18px; padding: 8px; }
  .se-grille { border-collapse: separate; border-spacing: 3px; font-size: 12.5px; }
  .se-grille th { font-weight: 700; color: #4a5b73; vertical-align: bottom; max-width: 88px; min-width: 64px; line-height: 1.25; padding: 0 2px 4px; text-align: center; }
  .se-grille th.id, .se-grille td.id { position: sticky; left: 0; background: #fff; text-align: left; white-space: nowrap; font-weight: 800; color: #0f172a; z-index: 1; padding: 0 8px 0 4px; }
  .se-grille td button { display: block; width: 100%; min-width: 64px; height: 30px; border: 0; border-radius: 7px; cursor: pointer; }
  .se-grille td button:focus-visible { outline: 3px solid #0b4f94; }
  .se-sim { margin: 0; }
  .se-mini { display: flex; height: 8px; border-radius: 4px; overflow: hidden; background: #e8eef6; margin-top: 8px; }
  .se-mini i { display: block; height: 100%; }
  .se-seuil { margin: 16px 2px 6px; font: 800 13px Inter, system-ui, sans-serif; letter-spacing: .05em; text-transform: uppercase; color: #4a5b73; }
`;

// Barre à quatre couleurs : proportions de l'effectif de la classe (n = élèves × exercices concernés)
function Barre({ ok, essai, corr, rien, libelle }) {
  const t = ok + essai + corr + rien || 1;
  return (
    <div className="se-barre" role="img" aria-label={libelle}>
      {[['ok', ok], ['essai', essai], ['corr', corr]].map(([k, v]) => v > 0 && <i key={k} style={{ width: `${100 * v / t}%`, background: COUL[k] }} />)}
    </div>);
}

function Legende() {
  return <div className="se-legende" aria-label="Légende">{ETATS.map(([k, n, c]) => <span key={k} style={{ '--c': c }}>{n}</span>)}</div>;
}

// eleves : comptes de la classe ; parEleve : Map user_id → Map clé d'exercice → bilan (voir Compte.agreger)
// exos : catalogue des exercices ; chapitresEnCours : identifiants des chapitres en cours de la classe
// naviguer(atelier, exercice) : ouvre l'exercice (pour le reprendre en classe) ; onDevoir(preset) : ouvre le devoir pré-rempli
export function StatsExosProf({ eleves, parEleve, exos, chapitresEnCours = [], naviguer, onDevoir }) {
  const [chap, setChap] = useState(null), [ouvert, setOuvert] = useState(null), [tous, setTous] = useState(false), [vue, setVue] = useState('cartes');
  const N = eleves.length;

  const chapitres = useMemo(() => CHAPITRES.map(c => {
    const vus = new Set(), liste = [...exosDuChapitre(exos, c), ...exosReaDuChapitre(exos, c)].filter(e => !vus.has(e.cle) && vus.add(e.cle));
    const lignes = liste.map(x => {
      const par = eleves.map(e => { const a = parEleve.get(e.user_id)?.get(x.cle); return { uid: e.user_id, id: e.identifiant, a, s: etatDe(a) }; });
      const n = { ok: 0, essai: 0, corr: 0, rien: 0 }; par.forEach(p => { n[p.s]++; });
      const travailles = N - n.rien, mal = par.filter(p => enMal(p.a));
      const aReprendre = travailles >= SEUIL_DONNEES && mal.length >= 2 && mal.length / travailles >= 0.25;
      const faits = par.map(p => p.a).filter(Boolean);
      return { ...x, par, n, travailles, mal, aReprendre, assez: travailles >= SEUIL_DONNEES,
        reussite: travailles ? n.ok / travailles : 0,
        essaisMoy: faits.length ? faits.reduce((t, a) => t + a.essais, 0) / faits.length : 0, tempsMed: mediane(faits.map(a => a.duree)) };
    });
    const travaillesL = lignes.filter(l => l.travailles > 0);
    const tot = { ok: 0, essai: 0, corr: 0, rien: 0 }; travaillesL.forEach(l => ETATS.forEach(([k]) => { tot[k] += l.n[k]; }));
    const actifs = new Set(travaillesL.flatMap(l => l.par.filter(p => p.s !== 'rien').map(p => p.uid)));
    return { c, lignes, travaillesL, tot, nbActifs: actifs.size, aReprendre: travaillesL.some(l => l.aReprendre), enCours: chapitresEnCours.includes(c.id) };
  }).filter(x => x.lignes.length), [eleves, parEleve, exos, chapitresEnCours, N]);

  const actifs = chapitres.filter(x => x.travaillesL.length || x.enCours).sort((p, q) => (q.enCours - p.enCours) || (q.nbActifs - p.nbActifs));
  const sans = chapitres.length - actifs.length;
  // Grille élèves × chapitres : par élève et par chapitre, part de réussite sur les exercices qu'il a travaillés dans ce chapitre
  const caseGrille = (x, uid) => {
    const p = x.travaillesL.map(l => l.par.find(q => q.uid === uid)?.s).filter(s => s && s !== 'rien');
    if (!p.length) return ['rien', 'pas abordé'];
    const ok = p.filter(s => s === 'ok').length, corr = p.filter(s => s === 'corr').length;
    const e = ok / p.length >= 0.7 ? 'ok' : corr > p.length - ok - corr ? 'corr' : 'essai';
    return [e, `${ok} réussi${ok > 1 ? 's' : ''} sur ${p.length} exercice${p.length > 1 ? 's' : ''} travaillé${p.length > 1 ? 's' : ''}`];
  };

  if (!N) return <div className="se"><style>{CSS}</style><p className="se-intro">Cette classe n’a pas encore d’élèves : les résultats apparaîtront ici dès que des comptes auront travaillé.</p></div>;

  // ─── Niveau 2 : les exercices d'un chapitre ───
  const courant = chap && chapitres.find(x => x.c.id === chap);
  if (courant) {
    const { c, lignes } = courant;
    const assez = lignes.filter(l => l.assez).sort((p, q) => p.reussite - q.reussite || q.travailles - p.travailles);
    const peu = lignes.filter(l => l.travailles > 0 && !l.assez).sort((p, q) => q.travailles - p.travailles);
    const jamais = lignes.filter(l => !l.travailles);
    const carte = l => {
      const ouv = ouvert === l.cle, devoir = l.mal.map(p => p.uid);
      return (
        <div key={l.cle} className="se-carte" data-exo={l.cle}>
          <div className="se-titre"><span><b>{l.comp}</b> {l.titre}</span>
            {l.aReprendre ? <span className="se-pastille rep">À reprendre</span> : !l.assez && l.travailles > 0 ? <span className="se-pastille">Pas assez de données</span> : null}</div>
          <div className="se-cases" role="img" aria-label={`Un carré par élève de la classe : ${ETATS.map(([k, n]) => `${l.n[k]} ${n}`).join(', ')}`}>
            {[...l.par].sort((p, q) => ETATS.findIndex(e => e[0] === p.s) - ETATS.findIndex(e => e[0] === q.s)).map(p => <i key={p.uid} style={{ background: COUL[p.s] }} title={`${p.id} : ${NOM[p.s]}`} />)}
          </div>
          <div className="se-petit">{ETATS.filter(([k]) => l.n[k]).map(([k, n]) => `${l.n[k]} ${n}`).join(' · ')}</div>
          <div className="se-actions">
            <button type="button" className="se-bouton" aria-expanded={ouv} onClick={() => setOuvert(ouv ? null : l.cle)}>{ouv ? 'Masquer les élèves' : 'Voir les élèves'}</button>
            {naviguer && l.atelier && <button type="button" className="se-bouton" onClick={() => naviguer(l.atelier, l.ex)}>Reprendre en classe</button>}
            {onDevoir && devoir.length > 0 && <button type="button" className="se-bouton plein" onClick={() => onDevoir({ titre: `À retravailler : ${l.titre}`.slice(0, 80), cles: [l.cle], eleves: devoir })}>Donner à ces {devoir.length} élève{devoir.length > 1 ? 's' : ''}</button>}
          </div>
          {ouv && (
            <div className="se-eleves">
              {ETATS.filter(([k]) => l.par.some(p => p.s === k)).map(([k, n, col]) => (
                <div key={k}><span className="se-et" style={{ '--c': col }}>{n}</span> ({l.n[k]}) : {l.par.filter(p => p.s === k).map(p => p.id).join(', ')}</div>))}
            </div>)}
          {l.travailles > 0 && (
            <details className="se-plus"><summary>Plus de détails</summary>
              Essais par élève : {l.essaisMoy.toFixed(1).replace('.', ',')} en moyenne · temps passé : {formatDuree(l.tempsMed)} (valeur médiane, élèves ayant travaillé l’exercice).
            </details>)}
        </div>);
    };
    return (
      <div className="se" data-stats-chapitre={c.id}>
        <style>{CSS}</style>
        <button type="button" className="se-retour" onClick={() => { setChap(null); setOuvert(null); }}>← Tous les chapitres</button>
        <h3 style={{ margin: '0 0 4px', font: '800 19px Outfit, Inter, sans-serif' }}><AvecPicto texte={c.label} /></h3>
        <p className="se-intro">{pluriel(courant.travaillesL.length, 'exercice travaillé', 'exercices travaillés')} sur {lignes.length} · {pluriel(courant.nbActifs, 'élève actif', 'élèves actifs')} sur {N}. Du plus difficile au plus facile ; chaque carré est un élève de la classe.</p>
        <Legende />
        {assez.length === 0 && peu.length === 0 && <div className="se-carte se-petit">Aucun exercice de ce chapitre n’a encore été travaillé par la classe.</div>}
        <div className="se-liste">{assez.map(carte)}</div>
        {peu.length > 0 && (<>
          <div className="se-seuil">Pas assez de données (moins de {SEUIL_DONNEES} élèves)</div>
          <div className="se-liste">{peu.map(carte)}</div></>)}
        {jamais.length > 0 && (
          <p className="se-bas">{pluriel(jamais.length, 'exercice du chapitre pas encore abordé', 'exercices du chapitre pas encore abordés')} par la classe. <button type="button" className="se-lien" onClick={() => setTous(t => !t)}>{tous ? 'Masquer' : 'Les afficher'}</button>
            {tous && <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>{jamais.map(l => <li key={l.cle}><b>{l.comp}</b> {l.titre}</li>)}</ul>}</p>)}
      </div>);
  }

  // ─── Niveau 1 : les chapitres ───
  return (
    <div className="se" data-stats-chapitres>
      <style>{CSS}</style>
      <p className="se-intro">Où en est la classe, chapitre par chapitre ({pluriel(N, 'élève', 'élèves')}). Touchez un chapitre pour voir ses exercices, du plus difficile au plus facile.</p>
      <div className="se-bascule" role="group" aria-label="Présentation">
        <button type="button" aria-pressed={vue === 'cartes'} onClick={() => setVue('cartes')}>Par chapitre</button>
        <button type="button" aria-pressed={vue === 'grille'} onClick={() => setVue('grille')}>Carte de la classe</button>
      </div>
      {vue === 'grille' && actifs.length > 0 ? (<>
        <div className="se-legende" aria-label="Légende">{[['ok', 'maîtrisé'], ['essai', 'en difficulté'], ['corr', 'a vu la correction'], ['rien', 'pas abordé']].map(([k, n]) => <span key={k} style={{ '--c': COUL[k] }}>{n}</span>)}</div>
        <div className="se-defile">
          <table className="se-grille" data-carte-classe>
            <thead><tr><th className="id" scope="col"><span className="se-petit">Élève</span></th>{actifs.map(x => <th key={x.c.id} scope="col" title={sansEmoji(x.c.label)}>{sansEmoji(x.c.label).slice(0, 34)}{sansEmoji(x.c.label).length > 34 ? '…' : ''}</th>)}</tr></thead>
            <tbody>{eleves.map(e => (
              <tr key={e.user_id}><td className="id">{e.identifiant}</td>
                {actifs.map(x => { const [k, txt] = caseGrille(x, e.user_id); return <td key={x.c.id}><button type="button" style={{ background: COUL[k] }} aria-label={`${e.identifiant}, ${sansEmoji(x.c.label)} : ${NOM[k]}. ${txt}`} title={`${e.identifiant} : ${txt}`} onClick={() => { setVue('cartes'); setChap(x.c.id); }} /></td>; })}
              </tr>))}</tbody>
          </table>
        </div>
        <p className="se-bas">« Maîtrisé » : au moins 70 % des exercices travaillés du chapitre réussis sans voir la correction. Touchez une case pour ouvrir le chapitre.</p>
      </>) : (<>
      <Legende />
      {actifs.length === 0 && <div className="se-carte se-petit">Aucun exercice n’a encore été travaillé par cette classe. Les résultats apparaîtront ici dès que les élèves s’entraîneront.</div>}
      {(() => {
        // chapitre en cours et niveau de la classe d'abord ; les autres niveaux sont repliés
        const nivClasse = new Set(actifs.filter(x => x.enCours).map(x => x.c.niveau));
        const premiers = nivClasse.size ? actifs.filter(x => nivClasse.has(x.c.niveau)) : actifs;
        const autres = nivClasse.size ? actifs.filter(x => !nivClasse.has(x.c.niveau)) : [];
        const carte = x => (
          <button key={x.c.id} type="button" className={`se-carte${x.enCours ? ' cours' : ''}`} onClick={() => setChap(x.c.id)} data-chapitre={x.c.id}>
            <div className="se-titre"><span><AvecPicto texte={x.c.label} /></span>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{x.enCours && <span className="se-pastille cours">Chapitre en cours</span>}{x.aReprendre && <span className="se-pastille rep">À reprendre</span>}</span></div>
            <Barre {...x.tot} libelle={x.travaillesL.length ? `Réussi ${x.tot.ok}, a essayé ${x.tot.essai}, a vu la correction ${x.tot.corr}, pas abordé ${x.tot.rien}` : 'Aucun exercice travaillé'} />
            <div className="se-petit">{x.travaillesL.length
              ? <>{pluriel(x.travaillesL.length, 'exercice travaillé', 'exercices travaillés')} sur {x.lignes.length} · {pluriel(x.nbActifs, 'élève actif', 'élèves actifs')} sur {N} · <b>{Math.round(100 * x.tot.ok / ((x.tot.ok + x.tot.essai + x.tot.corr + x.tot.rien) || 1))} %</b> réussi</>
              : 'Pas encore travaillé par la classe'}</div>
          </button>);
        return (<>
          <div className="se-liste">{premiers.map(carte)}</div>
          {autres.length > 0 && <details className="se-plus" data-autres-niveaux><summary>Autres niveaux ({autres.length})</summary><div className="se-liste">{autres.map(carte)}</div></details>}
        </>);
      })()}
      </>)}
      {sans > 0 && <p className="se-bas">{pluriel(sans, 'autre chapitre', 'autres chapitres')} du catalogue sans activité de la classe.</p>}
      <p className="se-bas"><Pic n="info" /> Les résultats viennent du navigateur des élèves : c’est une aide à la décision, pas une mesure exacte. « % réussi » = part des élèves qui ont réussi, sur l’ensemble des exercices travaillés du chapitre (pas abordé compris).</p>
    </div>);
}

// ─── Temps passé sur les simulations : une carte par simulation, barre guidé / exploration / défi ───
// lignes : lignes de suivi de la classe ; eleves : comptes de la classe
const COUL_MODE = { guide: '#0b4f94', explore: '#2cc4ae', defi: '#f5a31a' };
export function StatsSimsProf({ eleves, lignes }) {
  const N = eleves.length;
  const t = useMemo(() => tempsParSimulation(lignes), [lignes]);
  const parEleve = useMemo(() => eleves.map(e => {
    const l = tempsParSimulation(lignes.filter(x => x.user_id === e.user_id)), som = k => l.reduce((s, a) => s + a[k], 0);
    return { id: e.identifiant, total: som('total'), ...Object.fromEntries(MODES.map(([k]) => [k, som(k)])) };
  }).sort((p, q) => q.total - p.total), [eleves, lignes]);
  const max = Math.max(1, ...t.map(a => a.total));
  const legende = <div className="se-legende" aria-label="Légende">{MODES.map(([k, l]) => <span key={k} style={{ '--c': COUL_MODE[k] }}>{l}</span>)}</div>;
  const barre = (a, ech) => (
    <div className="se-mini" style={{ width: `${Math.max(4, 100 * a.total / ech)}%` }} role="img" aria-label={MODES.map(([k, l]) => `${l} ${formatDuree(a[k])}`).join(', ')}>
      {MODES.map(([k]) => a[k] > 0 && <i key={k} style={{ width: `${100 * a[k] / (a.total || 1)}%`, background: COUL_MODE[k] }} />)}
    </div>);
  return (
    <div className="se" data-stats-sims>
      <style>{CSS}</style>
      <p className="se-intro">Temps actif de la classe ({pluriel(N, 'élève', 'élèves')}) sur chaque simulation, par mode. La longueur de la barre est proportionnelle au temps ; la plus longue est la simulation la plus utilisée.</p>
      {legende}
      {t.length === 0 ? <div className="se-carte se-petit">Aucun temps enregistré pour le moment.</div> : (
        <div className="se-liste">
          {t.map(a => {
            const eleveurs = new Set(lignes.filter(l => l.cle === `sim:${a.id}` || String(l.cle).startsWith(`sim:${a.id}:`)).map(l => l.user_id)).size;
            return (
              <div key={a.id} className="se-carte se-sim">
                <div className="se-titre"><span>{a.nom}</span><span className="se-petit"><b>{formatDuree(a.total)}</b> au total</span></div>
                {barre(a, max)}
                <div className="se-petit">{MODES.filter(([k]) => a[k] > 0).map(([k, l]) => `${l} ${formatDuree(a[k])}`).join(' · ')}{eleveurs ? ` · ${pluriel(eleveurs, 'élève', 'élèves')}` : ''}</div>
              </div>);
          })}
        </div>)}
      <div className="se-seuil">Par élève</div>
      <div className="se-liste">
        {parEleve.map(p => (
          <div key={p.id} className="se-carte se-sim">
            <div className="se-titre"><span>{p.id}</span><span className="se-petit"><b>{p.total ? formatDuree(p.total) : '—'}</b></span></div>
            {p.total > 0 && <>{barre(p, parEleve[0].total || 1)}<div className="se-petit">{MODES.filter(([k]) => p[k] > 0).map(([k, l]) => `${l} ${formatDuree(p[k])}`).join(' · ')}</div></>}
          </div>))}
      </div>
    </div>);
}

// ─── Défis des simulations : une carte par défi, un carré par élève ───
// defis : { cle, titre } ; parEleveDefis : Map user_id → Map clé de défi → bilan
export function StatsDefisProf({ eleves, parEleveDefis, defis }) {
  const [ouvert, setOuvert] = useState(null);
  const N = eleves.length;
  const L = useMemo(() => defis.map(d => {
    const par = eleves.map(e => { const a = parEleveDefis.get(e.user_id)?.get(d.cle); return { uid: e.user_id, id: e.identifiant, a, s: etatDe(a) }; });
    const n = { ok: 0, essai: 0, corr: 0, rien: 0 }; par.forEach(p => { n[p.s]++; });
    const faits = par.map(p => p.a).filter(Boolean);
    return { ...d, par, n, travailles: N - n.rien, essaisMoy: faits.length ? faits.reduce((t, a) => t + a.essais, 0) / faits.length : 0, tempsMed: mediane(faits.map(a => a.duree)) };
  }), [defis, eleves, parEleveDefis, N]);
  const actifs = L.filter(l => l.travailles).sort((p, q) => (p.n.ok / p.travailles) - (q.n.ok / q.travailles) || q.travailles - p.travailles);
  const jamais = L.length - actifs.length;
  const noms = { ok: 'réussi', essai: 'a essayé', corr: 'a vu la solution', rien: 'pas abordé' };
  return (
    <div className="se" data-stats-defis>
      <style>{CSS}</style>
      <p className="se-intro">Défis des simulations, du moins réussi au plus réussi. « A vu la solution » : l’élève a affiché la solution après un échec. Un carré par élève de la classe ({N}).</p>
      <div className="se-legende" aria-label="Légende">{ETATS.map(([k, , c]) => <span key={k} style={{ '--c': c }}>{noms[k]}</span>)}</div>
      {actifs.length === 0 && <div className="se-carte se-petit">Aucun défi n’a encore été tenté par cette classe.</div>}
      <div className="se-liste">
        {actifs.map(l => (
          <div key={l.cle} className="se-carte">
            <div className="se-titre"><span>{l.titre}</span></div>
            <div className="se-cases" role="img" aria-label={`Un carré par élève : ${ETATS.map(([k]) => `${l.n[k]} ${noms[k]}`).join(', ')}`}>
              {[...l.par].sort((p, q) => ETATS.findIndex(e => e[0] === p.s) - ETATS.findIndex(e => e[0] === q.s)).map(p => <i key={p.uid} style={{ background: COUL[p.s] }} title={`${p.id} : ${noms[p.s]}`} />)}
            </div>
            <div className="se-petit">{ETATS.filter(([k]) => l.n[k]).map(([k]) => `${l.n[k]} ${noms[k]}`).join(' · ')}</div>
            <div className="se-actions"><button type="button" className="se-bouton" aria-expanded={ouvert === l.cle} onClick={() => setOuvert(ouvert === l.cle ? null : l.cle)}>{ouvert === l.cle ? 'Masquer les élèves' : 'Voir les élèves'}</button></div>
            {ouvert === l.cle && (
              <div className="se-eleves">{l.par.filter(p => p.a).map(p => (
                <div key={p.uid}><b>{p.id}</b> · {noms[p.s]} · {pluriel(p.a.essais, 'essai', 'essais')} · {formatDuree(p.a.duree)} · {formatDate(p.a.derniere)}</div>))}</div>)}
          </div>))}
      </div>
      {jamais > 0 && <p className="se-bas">{pluriel(jamais, 'défi pas encore tenté', 'défis pas encore tentés')} par la classe.</p>}
    </div>);
}
