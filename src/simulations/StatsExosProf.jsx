import { useState, useMemo } from "react";
import { CHAPITRES } from "../chapitres";
import { exosDuChapitre, exosReaDuChapitre } from "../chapitre";
import { AvecPicto, Pic } from "../Pictos";
import { formatDuree } from "./Compte";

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
  const [chap, setChap] = useState(null), [ouvert, setOuvert] = useState(null), [tous, setTous] = useState(false);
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
      <Legende />
      {actifs.length === 0 && <div className="se-carte se-petit">Aucun exercice n’a encore été travaillé par cette classe. Les résultats apparaîtront ici dès que les élèves s’entraîneront.</div>}
      <div className="se-liste">
        {actifs.map(x => (
          <button key={x.c.id} type="button" className={`se-carte${x.enCours ? ' cours' : ''}`} onClick={() => setChap(x.c.id)} data-chapitre={x.c.id}>
            <div className="se-titre"><span><AvecPicto texte={x.c.label} /></span>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{x.enCours && <span className="se-pastille cours">Chapitre en cours</span>}{x.aReprendre && <span className="se-pastille rep">À reprendre</span>}</span></div>
            <Barre {...x.tot} libelle={x.travaillesL.length ? `Réussi ${x.tot.ok}, a essayé ${x.tot.essai}, a vu la correction ${x.tot.corr}, pas abordé ${x.tot.rien}` : 'Aucun exercice travaillé'} />
            <div className="se-petit">{x.travaillesL.length
              ? <>{pluriel(x.travaillesL.length, 'exercice travaillé', 'exercices travaillés')} sur {x.lignes.length} · {pluriel(x.nbActifs, 'élève actif', 'élèves actifs')} sur {N} · <b>{Math.round(100 * x.tot.ok / ((x.tot.ok + x.tot.essai + x.tot.corr + x.tot.rien) || 1))} %</b> réussi</>
              : 'Pas encore travaillé par la classe'}</div>
          </button>))}
      </div>
      {sans > 0 && <p className="se-bas">{pluriel(sans, 'autre chapitre', 'autres chapitres')} du catalogue sans activité de la classe.</p>}
      <p className="se-bas"><Pic n="info" /> Les résultats viennent du navigateur des élèves : c’est une aide à la décision, pas une mesure exacte. « % réussi » = part des élèves qui ont réussi, sur l’ensemble des exercices travaillés du chapitre (pas abordé compris).</p>
    </div>);
}
