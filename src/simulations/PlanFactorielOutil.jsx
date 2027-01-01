import { useEffect, useRef, useState } from 'react';
import { Pic } from '../Pictos';
import * as M from './planOutilModele.js';
import * as D from './planOutilDonnees.js';
import { Cube, Pareto, Droites, PrevuMesure, Isoreponses, DessinOrigine } from './PlanOutilGraphes';
import { BLEU, ORANGE, fmt, signe } from './planOutilFormat.js';
import { Origine, Aretes, Contributions, Relief } from './PlanOutilVivant';
import { Rapport } from './PlanOutilRapport';
import { Info, Guide, Decouverte, Accueil } from './PlanOutilAide';
import { lecture } from './planOutilTextes.js';
import './PlanFactorielOutil.css';

// ============================================================
//  OUTIL « PLAN FACTORIEL » (sim 604) : exploiter un plan complet à deux niveaux avec ses propres mesures.
//  Cinq étapes : le plan, les mesures, les effets, le modèle, le compromis. Tout reste sur l'appareil ;
//  le partage passe par un lien qui contient les données. Modèle : planOutilModele.js (testé).
// ============================================================
const ETAPES = ['Le plan', 'Les mesures', 'Les effets', 'Le modèle', 'Le compromis'];
const METHODES = {
  repetitions: 'la dispersion de vos essais refaits',
  sigma: 'un écart-type de mesure que vous connaissez',
  lenth: 'la méthode de Lenth, sans essai refait',
  residus: 'les écarts au modèle réduit',
  aucun: 'aucun seuil',
};
const VUES3 = [['classement', 'Le classement', 'qui agit le plus ?'], ['facteurs', 'Facteur par facteur', 'dans quel sens ?'], ['interactions', 'Les interactions', 'qui dépend de qui ?']];
const VUES4 = [['termes', 'Choisir', 'quels termes garder ?'], ['verifier', 'Vérifier', 'est-il fiable ?'], ['prevoir', 'Prévoir', 'et une autre formule ?']];
const L = M.LETTRES;
const Frac = ({ h, b }) => <span className="po-frac"><span>{h}</span><span>{b}</span></span>;
const niveau = (f, v) => { const t = v > 0 ? f.haut : f.bas; return t ? `${t}${f.unite ? ' ' + f.unite : ''}` : (v > 0 ? '+1' : '−1'); };
const nomF = (f, i) => f.nom || `facteur ${L[i]}`;
const nomR = (r, i) => r.nom || `Réponse ${i + 1}`;
const unite = r => (r.unite ? ` ${r.unite}` : '');
const xT = t => t.map(i => <span key={i}>·<em>x</em><sub>{L[i]}</sub></span>);

export function SimulationPlanFactorielOutil() {
  const [plan, setPlan] = useState(D.planVide);
  const [vue, setVue] = useState('accueil');   // 'accueil' | 'decouverte' | 'travail' : la page s'ouvre toujours vierge
  const [garde, setGarde] = useState(D.planGarde);
  const [aide, setAide] = useState(false);
  const [sousVue, setSousVue] = useState('classement');
  const [etape, setEtape] = useState(0);
  const [idRep, setIdRep] = useState(null);
  const [choisi, setChoisi] = useState(null);   // null : le plus grand effet
  const [x, setX] = useState([0, 0, 0, 0, 0]);
  const [paire, setPaire] = useState(null);   // null : les deux premiers facteurs chiffrés
  const [vueModele4, setVueModele4] = useState('termes');
  const [arete, setArete] = useState(null);   // [facteur qui change, facteur qui trie] ; null : la plus forte interaction
  const [relief, setRelief] = useState(true);
  const [message, setMessage] = useState('');
  const lienLu = useRef(false), carteAretes = useRef(null);

  // seul le travail de l'élève est gardé : ni les exemples, ni un plan vierge
  useEffect(() => {
    if (plan.exemple || !D.aDuContenu(plan)) return;
    try { window.localStorage.setItem(D.CLE, JSON.stringify(plan)); } catch { /* stockage indisponible : on continue sans */ }
  }, [plan]);
  useEffect(() => {   // plan reçu par lien : #plan=…
    if (lienLu.current || !window.location.hash.startsWith('#plan=')) return;
    lienLu.current = true;
    const hash = window.location.hash.slice(6);
    setTimeout(() => {
      const recu = D.depuisLien(hash), ici = D.planGarde();
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      if (!recu) { setMessage('Le lien est incomplet ou abîmé : le plan n’a pas pu être lu.'); return; }
      if (!ici || !D.aDesMesures(ici) || JSON.stringify(recu) === JSON.stringify(ici) || window.confirm('Ouvrir le plan reçu par le lien ? Il remplacera les mesures gardées sur cet appareil.')) { setPlan({ ...recu, exemple: false }); setVue('travail'); setEtape(1); }
    }, 0);
  }, []);

  const k = plan.facteurs.length;
  const X = M.matrice(k, plan.ordre);
  const cles = X.map(D.cleEssai);
  const rep = plan.reponses.find(r => r.id === idRep) || plan.reponses[0];
  const iRep = plan.reponses.indexOf(rep);
  const casesDe = id => cles.map(c => plan.cases[id]?.[c] ?? '');
  const resumes = Object.fromEntries(plan.reponses.map(r => [r.id, M.resumeReponse(casesDe(r.id), plan.refait?.[r.id] !== true)]));
  const analyseDe = r => (resumes[r.id].complet ? M.analyse(X, resumes[r.id], plan.gardes[r.id] ?? null, { methode: plan.methode[r.id] || 'auto', sigma: plan.sigma[r.id] }) : null);
  const res = resumes[rep.id], A = analyseDe(rep);
  const xx = x.slice(0, k).map((v, i) => (M.estQuanti(plan.facteurs[i]) ? v : (v <= 0 ? -1 : 1)));

  const maj = f => setPlan(p => ({ ...p, ...f(p) }));
  const majFacteur = (i, champ, v) => maj(p => ({ facteurs: p.facteurs.map((f, j) => (j === i ? { ...f, [champ]: v } : f)) }));
  const majRep = (id, champ, v) => maj(p => ({ reponses: p.reponses.map(r => (r.id === id ? { ...r, [champ]: v } : r)) }));
  const majDico = (cle, id, v) => maj(p => ({ [cle]: { ...p[cle], [id]: v } }));
  const majCase = (id, essai, v) => maj(p => ({ cases: { ...p.cases, [id]: { ...p.cases[id], [essai]: v } } }));

  function nombreFacteurs(n) {
    if (n !== k && D.aDesMesures(plan) && !window.confirm('Changer le nombre de facteurs change la liste des essais : les mesures saisies seront effacées. Continuer ?')) return;
    maj(p => ({ facteurs: Array.from({ length: n }, (_, i) => p.facteurs[i] || { nom: '', unite: '', bas: '', haut: '' }), cases: {}, gardes: {}, verif: {} }));
    setPaire(null); setChoisi(null); setArete(null);
  }
  function ouvrir(nouveau, aLEtape = 0) {
    setPlan(nouveau); setArete(null); setIdRep(null); setChoisi(null); setPaire(null); setX([0, 0, 0, 0, 0]); setAide(false); setSousVue('classement'); setVueModele4('termes'); setMessage('');
    setEtape(aLEtape); setVue('travail'); window.scrollTo({ top: 0 });
  }
  // Un nouveau plan remplace le travail gardé sur l'appareil : on prévient s'il contient des mesures
  function creer(modele = D.planVide) {
    const g = D.planGarde();
    if (g && D.aDesMesures(g) && !window.confirm('Commencer un nouveau plan ? Les mesures de votre travail gardé sur cet appareil seront remplacées.')) return;
    try { window.localStorage.removeItem(D.CLE); window.localStorage.removeItem('plan-factoriel-outil-v1'); } catch { /* sans stockage */ }
    ouvrir(modele());
  }
  function accueil() { setGarde(D.planGarde()); setVue('accueil'); window.scrollTo({ top: 0 }); }
  // Suite et retour : on passe par chaque vue d'une étape avant de changer d'étape
  const vues = etape === 2 ? [VUES3, sousVue, setSousVue] : etape === 3 ? [VUES4, vueModele4, setVueModele4] : null;
  const avancer = d => {
    const n = vues ? vues[0].findIndex(v => v[0] === vues[1]) + d : -1;
    if (vues && analyseDe(rep) && vues[0][n]) { vues[2](vues[0][n][0]); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const e = etape + d;
    if (e < 0) { accueil(); return; }
    if (e === 2) setSousVue(d > 0 ? 'classement' : 'interactions');
    if (e === 3) setVueModele4(d > 0 ? 'termes' : 'prevoir');
    aller(e);
  };
  const suivante = vues && A ? vues[0][vues[0].findIndex(v => v[0] === vues[1]) + 1] : null;
  const aller = i => { setEtape(i); setAide(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  async function partager() {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#plan=${D.versLien({ ...plan, notes: {} })}`;
    try { await navigator.clipboard.writeText(url); setMessage('Lien copié : il contient le plan et les mesures. Envoyez-le à votre groupe ou à votre enseignant·e.'); }
    catch { window.prompt('Copiez ce lien :', url); }
  }
  function exporter() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([D.csv(plan)], { type: 'text/csv;charset=utf-8' }));
    a.download = 'plan-factoriel.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  // Coller un bloc copié d'un tableur : remplit vers le bas et vers la droite à partir de la case choisie
  function coller(ev, ligne, col) {
    const t = ev.clipboardData.getData('text');
    if (!/[\t\n]/.test(t.trim())) return;
    ev.preventDefault();
    const lignes = t.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(l => l.split('\t'));
    maj(p => {
      const cases = { ...p.cases };
      lignes.forEach((l, i) => l.forEach((v, j) => {
        const r = p.reponses[col + j], c = cles[ligne + i];
        if (r && c) cases[r.id] = { ...cases[r.id], [c]: v.trim() };
      }));
      return { cases };
    });
  }

  const choixReponse = plan.reponses.length > 1 && (
    <div className="po-reps-choix" role="group" aria-label="Réponse étudiée">
      {plan.reponses.map((r, i) => <button key={r.id} type="button" className={`po-btn${r.id === rep.id ? ' plein' : ''}`} aria-pressed={r.id === rep.id} onClick={() => setIdRep(r.id)}>{nomR(r, i)}{resumes[r.id].complet ? '' : ' (incomplet)'}</button>)}
    </div>);

  const manque = (
    <div className="po-carte">
      <h2>Mesures incomplètes pour « {nomR(rep, iRep)} »</h2>
      {res.manquants?.length > 0 && <p>Il manque : essai{res.manquants.length > 1 ? 's' : ''} n°{res.manquants.join(', n°')}.</p>}
      {res.illisibles?.length > 0 && <p>Valeur illisible : essai{res.illisibles.length > 1 ? 's' : ''} n°{res.illisibles.join(', n°')} (écrire seulement des nombres, sans unité).</p>}
      <p className="po-aide">Un plan complet se calcule avec tous ses essais : chaque effet compare deux moitiés du tableau.</p>
      <button type="button" className="po-btn plein" onClick={() => aller(1)}>Saisir les mesures</button>
    </div>);

  // ---------- guide de l'étape ----------
  const decrit = plan.facteurs.every(f => f.nom.trim() && f.bas.trim() && f.haut.trim() && f.bas.trim() !== f.haut.trim());
  const nomme = plan.reponses.every(r => r.nom.trim());
  const remplies = plan.reponses.reduce((s, r) => s + casesDe(r.id).filter(v => M.lireMesures(v)).length, 0);
  const attendues = plan.reponses.length * X.length;
  const complets = plan.reponses.filter(r => resumes[r.id].complet).length;
  const significatifs = A?.seuil ? A.effets.filter(e => e.significatif).length : null;
  const GUIDES = [
    { titre: 'Décrivez votre expérience', voir: 'Que faites-vous varier, et que mesurez-vous ? Le reste se construit tout seul.',
      faire: [{ fait: decrit, texte: <>Pour chaque <b>facteur</b> <Info t="facteur" /> : un nom et deux <b>niveaux</b> <Info t="niveau" /> différents.</> },
        { fait: nomme, texte: <>Nommez chaque <b>réponse</b> <Info t="reponse" /> mesurée.</> },
        { texte: <>En bas de page, la liste des <b>essais</b> <Info t="essai" /> à réaliser s’écrit : imprimez-la pour la paillasse.</> }] },
    { titre: 'Saisissez vos mesures', voir: `Une ligne par essai, une colonne par réponse : ${remplies} case${remplies > 1 ? 's' : ''} remplie${remplies > 1 ? 's' : ''} sur ${attendues}.`,
      faire: [{ fait: complets > 0, texte: <>Remplissez tous les essais d’au moins une réponse ({complets} réponse{complets > 1 ? 's' : ''} complète{complets > 1 ? 's' : ''}).</> },
        { texte: <>Vous avez refait un essai ? Écrivez les deux résultats dans sa case : <b>45,5 ; 47</b>. C’est une <b>répétition</b> <Info t="repetition" />.</> }] },
    {
      classement: { titre: 'Qu’est-ce qui agit ?', voir: 'Tous les effets, du plus grand au plus petit. On les regarde avant de choisir un modèle : avec un plan complet, la valeur d’un effet ne dépend pas des autres termes.',
        faire: [{ texte: <>Touchez une barre : le schéma montre d’où vient cet <b>effet</b> <Info t="effet" />.</> },
          { texte: <>Repérez les barres qui dépassent le <b>seuil</b> <Info t="seuil" />{significatifs != null ? ` (${significatifs} ici)` : ''}.</> }] },
      facteurs: { titre: 'Dans quel sens agit chaque facteur ?', voir: 'Chaque droite relie la réponse moyenne au niveau −1 et au niveau +1.',
        faire: [{ texte: <>Cherchez la droite la plus inclinée : ce facteur agit le plus, en moyenne.</> }] },
      interactions: { titre: 'Un facteur en influence-t-il un autre ?', voir: 'On refait la même expérience, changer un seul facteur, à plusieurs endroits du plan. Si le résultat change d’un endroit à l’autre, un autre facteur s’en mêle.',
        faire: [{ texte: <>Comparez les flèches bleues aux flèches orange : se ressemblent-elles ?</> }, { texte: <>Si elles diffèrent nettement, il y a une <b>interaction</b> <Info t="interaction" />.</> }] },
    }[sousVue],
    {
      termes: { titre: 'Quels termes garder ?', voir: 'Le modèle est une formule qui prévoit la réponse. On garde les termes utiles, on retire ceux qui n’apportent presque rien.',
        faire: [{ fait: A ? A.gardes.length < A.effets.length : false, texte: <>Retirez des termes du <b>modèle</b> <Info t="modele" /> et regardez la barre changer.</> }] },
      verifier: { titre: 'Le modèle est-il fiable ?', voir: 'Un bon modèle reproduit les essais, et prévoit aussi ceux qu’il n’a pas vus.',
        faire: [{ texte: <>Comparez les trois <b>R²</b> <Info t="r2" /> : ils doivent être proches de 1, et proches entre eux.</> }, { texte: <>Vérifiez que les points restent près de la diagonale.</> }] },
      prevoir: { titre: 'Que donnerait une autre formule ?', voir: 'Le modèle calcule la réponse pour tous les réglages entre vos niveaux, même ceux que vous n’avez pas essayés.',
        faire: [{ texte: <>Déplacez les curseurs et suivez le point.</> }, { fait: Number.isFinite(M.nombre(plan.verif[rep.id]?.y ?? '')), texte: <>Réalisez cette formule, puis comparez avec la prévision.</> }] },
    }[vueModele4],
    { titre: 'Choisissez la meilleure formule', voir: 'Dites ce que vous attendez de chaque réponse : les essais sont alors classés.',
      faire: [{ fait: plan.reponses.some(r => r.but !== 'aucun' && resumes[r.id].complet), texte: <>Choisissez au moins un objectif pour un <b>compromis</b> <Info t="compromis" />.</> },
        { texte: <>Regardez le détail des notes avant de conclure.</> }] },
  ];

  // rappel permanent : qui est A, B, C… et entre quelles valeurs
  const rappel = (
    <ul className="po-rappel" aria-label="Les facteurs du plan">
      {plan.facteurs.map((f, i) => <li key={i}><b>{L[i]}</b><span>{nomF(f, i)}<small><span className="po-moins">{niveau(f, -1)}</span> → <span className="po-plus">{niveau(f, 1)}</span></small></span></li>)}
    </ul>);
  const pourCube = plan.facteurs.map((f, i) => ({ nom: nomF(f, i), bas: niveau(f, -1), haut: niveau(f, 1) }));

  // ---------- 1. le plan ----------
  const vuePlan = (
    <>
      <div className="po-carte">
        <h2>Les facteurs : ce que vous faites varier <Info t="facteur" /></h2>
        <p className="po-aide">Chaque facteur prend deux niveaux, codés <span className="po-moins">−1</span> et <span className="po-plus">+1</span>.</p>
        <div className="po-barre">
          <label className="champ">Nombre de facteurs
            <select value={k} onChange={e => nombreFacteurs(Number(e.target.value))}>{[2, 3, 4, 5].map(n => <option key={n} value={n}>{n} facteurs : {2 ** n} essais</option>)}</select>
          </label>
          <label className="champ" style={{ flex: '1 1 220px' }}>Nom du plan
            <input value={plan.titre} maxLength={120} onChange={e => maj(() => ({ titre: e.target.value }))} />
          </label>
        </div>
        {plan.facteurs.map((f, i) => (
          <div className="po-fact" key={i}>
            <span className="po-lettre">{L[i]}</span>
            <label className="champ">Nom<input value={f.nom} maxLength={80} placeholder={['ex. Température de l’eau', 'ex. Agitation', 'ex. Type d’épaississant', 'ex. Durée de mélange', 'ex. Masse de sel'][i]} onChange={e => majFacteur(i, 'nom', e.target.value)} /></label>
            <label className="champ">Unité<input value={f.unite} maxLength={20} placeholder={i === 0 ? 'ex. °C' : ''} onChange={e => majFacteur(i, 'unite', e.target.value)} /></label>
            <label className="champ"><span className="po-moins">Niveau −1</span><input value={f.bas} maxLength={40} placeholder={['ex. 20', 'ex. sans'][i] || ''} onChange={e => majFacteur(i, 'bas', e.target.value)} /></label>
            <label className="champ"><span className="po-plus">Niveau +1</span><input value={f.haut} maxLength={40} placeholder={['ex. 40', 'ex. avec'][i] || ''} onChange={e => majFacteur(i, 'haut', e.target.value)} /></label>
          </div>))}
      </div>
      <div className="po-carte">
        <h2>Les réponses : ce que vous mesurez <Info t="reponse" /></h2>
        {plan.reponses.map((r, i) => (
          <div className="po-rep" key={r.id}>
            <label className="champ">Grandeur<input value={r.nom} maxLength={80} placeholder={i === 0 ? 'ex. Temps de dissolution' : `Réponse ${i + 1}`} onChange={e => majRep(r.id, 'nom', e.target.value)} /></label>
            <label className="champ">Unité<input value={r.unite} maxLength={20} onChange={e => majRep(r.id, 'unite', e.target.value)} /></label>
            <button type="button" className="po-btn" style={{ padding: 0, justifyContent: 'center' }} aria-label={`Retirer ${nomR(r, i)}`} disabled={plan.reponses.length < 2}
              onClick={() => { if (!casesDe(r.id).some(v => v.trim()) || window.confirm('Retirer cette réponse et ses mesures ?')) maj(p => ({ reponses: p.reponses.filter(q => q.id !== r.id) })); }}><Pic n="x" t={18} /></button>
          </div>))}
        <button type="button" className="po-btn" disabled={plan.reponses.length >= 12} onClick={() => maj(p => ({ reponses: [...p.reponses, D.reponse()] }))}><Pic n="plus" />Ajouter une réponse</button>
      </div>
      <div className="po-carte">
        <h2>{plan.titre || 'Les essais à réaliser'}</h2>
        <p className="po-aide">Toutes les combinaisons des niveaux, soit 2<sup>{k}</sup> = {X.length} essais. Réalisez-les si possible dans un ordre tiré au hasard, pour qu’une dérive (température de la salle, vieillissement d’un produit) ne se confonde pas avec un effet.</p>
        <label className="champ po-pas-imprimer" style={{ maxWidth: 340, marginBottom: 8 }}>Numérotation des essais
          <select value={plan.ordre} onChange={e => maj(() => ({ ordre: e.target.value }))}>
            <option value="AC">A change le moins souvent ({L.slice(0, k).join(', ')})</option>
            <option value="CA">A change à chaque essai (ordre de Yates)</option>
          </select>
        </label>
        <div className={k <= 3 ? 'po-cote' : ''}>
        {k <= 3 && <div className="po-apercu"><Cube X={X} y={X.map((_, n) => n + 1)} facteurs={pourCube} numeros /><p className="po-aide">Chaque sommet est un essai : le chiffre est son numéro.</p></div>}
        <div className="po-defile"><table>
          <thead><tr><th>essai</th>{plan.facteurs.map((f, i) => <th key={i}>{L[i]}</th>)}{plan.facteurs.map((f, i) => <th key={i}>{nomF(f, i)}{f.unite ? ` (${f.unite})` : ''}</th>)}</tr></thead>
          <tbody>{X.map((r, n) => <tr key={n}><td><b>{n + 1}</b></td>{r.map((v, i) => <td key={i} className={v > 0 ? 'po-plus' : 'po-moins'}>{v > 0 ? '+1' : '−1'}</td>)}{r.map((v, i) => <td key={i}>{(v > 0 ? plan.facteurs[i].haut : plan.facteurs[i].bas) || '…'}</td>)}</tr>)}</tbody>
        </table></div></div>
      </div>
    </>);

  // ---------- 2. les mesures ----------
  const multiples = plan.reponses.map((r, i) => ({ r, i })).filter(({ r }) => casesDe(r.id).some(c => (M.lireMesures(c) || []).length > 1));
  const vueMesures = (
    <div className="po-carte">
      <h2>Vos mesures</h2>
      <p className="po-aide">Une valeur par case, ou plusieurs séparées par un point-virgule : <b>45,5 ; 47</b> (les calculs utilisent la moyenne). Un bloc copié depuis un tableur se colle d’un coup.</p>
      <div className="po-defile"><table>
        <thead><tr><th>essai</th>{L.slice(0, k).map(l => <th key={l}>{l}</th>)}{plan.reponses.map((r, i) => <th key={r.id}>{nomR(r, i)}{r.unite ? ` (${r.unite})` : ''}</th>)}</tr></thead>
        <tbody>{X.map((r, n) => (
          <tr key={cles[n]}><td><b>{n + 1}</b></td>{r.map((v, i) => <td key={i} className={v > 0 ? 'po-plus' : 'po-moins'} title={`${nomF(plan.facteurs[i], i)} : ${niveau(plan.facteurs[i], v)}`}>{v > 0 ? '+' : '−'}</td>)}
            {plan.reponses.map((q, j) => { const v = plan.cases[q.id]?.[cles[n]] ?? ''; return (
              <td key={q.id}><input inputMode="text" value={v} maxLength={120} className={M.lireMesures(v) === undefined ? 'faux' : ''} aria-label={`${nomR(q, j)}, essai ${n + 1}`} onChange={e => majCase(q.id, cles[n], e.target.value)} onPaste={e => coller(e, n, j)} /></td>); })}
          </tr>))}</tbody>
      </table></div>
      {multiples.map(({ r, i }) => {
        const v = plan.refait?.[r.id];
        return (
          <fieldset key={r.id} className={`po-origine${v == null ? ' attente' : ''}`}>
            <legend>{nomR(r, i)} : d’où viennent vos valeurs multiples ?</legend>
            <div>
              <button type="button" aria-pressed={v === true} onClick={() => majDico('refait', r.id, true)}><DessinOrigine refait /><b>L’essai a été refait</b><small>Nouvelles pesées, nouvel échantillon, puis mesure.</small></button>
              <button type="button" aria-pressed={v === false} onClick={() => majDico('refait', r.id, false)}><DessinOrigine /><b>Le même échantillon</b><small>Un seul échantillon, mesuré plusieurs fois.</small></button>
            </div>
            <p className={v == null ? 'po-alerte' : 'po-aide'}>{v == null ? 'Répondez pour que l’outil sache comment utiliser ces valeurs. En attendant, il garde seulement leur moyenne.'
              : v ? 'L’écart entre vos valeurs contient toute la dispersion, fabrication comprise. Il sert à calculer le seuil. Si vous avez aussi mesuré plusieurs fois chaque échantillon, écrivez d’abord sa moyenne.'
                : 'L’écart entre vos valeurs ne montre que la dispersion de l’appareil. L’outil garde leur moyenne, sans en tirer de seuil. Pour savoir si un effet est réel, refaites quelques essais.'}</p>
          </fieldset>);
      })}
    </div>);

  // ---------- 3. les effets ----------
  const onglets = (vues, actif, changer, nom) => (
    <div className="po-sous" role="group" aria-label={nom}>
      {vues.map(([c, t, q]) => <button key={c} type="button" aria-pressed={actif === c} onClick={() => changer(c)}><b>{t}</b><small>{q}</small></button>)}
    </div>);
  function vueEffets() {
    const e = A.effets.find(q => q.cle === choisi) || A.effets.reduce((m, q) => (Math.abs(q.a) > Math.abs(m.a) ? q : m));
    const col = M.colonne(X, e.t);
    const liste = s => col.map((v, i) => (v === s ? fmt(res.y[i]) : null)).filter(v => v !== null).join(' + ');
    const principal = e.t.length === 1, f = plan.facteurs[e.t[0]];
    const s = A.seuil;
    const yMin = Math.min(...res.y), yMax = Math.max(...res.y);
    const moy = cond => M.moyenne(res.y.filter((_, i) => cond(X[i])));
    const paires = [];
    // sous le seuil : visible, mais à part, pour qu'on n'interprète pas ce qui peut n'être que de la dispersion
    const ecartes = (L0, un, plusieurs, larges) => L0.length > 0 && (
      <details className="po-plus-loin po-ecartes"><summary>{L0.length} {L0.length > 1 ? plusieurs : un} sous le seuil : à ne pas interpréter</summary>
        <p className="po-aide">Ces écarts peuvent venir de la seule dispersion des mesures. Cela ne prouve pas qu’ils sont nuls.</p>
        <div className={`po-minis${larges ? ' po-larges' : ''}`}>{L0}</div></details>);
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) paires.push([i, j]);
    return (
      <>
        <div className="po-lecture">
          <button type="button" className="po-btn" aria-expanded={aide} onClick={() => setAide(!aide)}><Pic n="bulb" />{aide ? 'Masquer l’aide à la lecture' : 'Je suis perdu·e : m’aider à lire'}</button>
          {aide && <div><p><b>Essayez d’abord de le dire avec vos mots, puis comparez :</b></p><ul>{lecture(A, plan.facteurs.map(nomF), plan.facteurs.map(q => [niveau(q, -1), niveau(q, 1)]), fmt, unite(rep)).map(t => <li key={t}>{t}</li>)}</ul></div>}
        </div>
        {sousVue === 'classement' && <div className={`po-grille2${k > 3 ? ' po-large-droite' : ''}`}>
          <div className="po-carte po-suit">
            <h3>Quels effets sont les plus grands ? <Info t="effet" /></h3>
            <p className="po-aide">Touchez une barre pour voir d’où elle vient. <span style={{ color: ORANGE, fontWeight: 800 }}>Orange</span> : la réponse monte quand on passe à +1. <span style={{ color: BLEU, fontWeight: 800 }}>Bleu</span> : elle baisse.</p>
            <Pareto effets={A.effets} seuil={s} choisi={e.cle} choisir={setChoisi} noms={plan.facteurs.map(nomF)} />
            <p className="po-phrase">{s ? <>Une barre qui dépasse le trait est <b>significative</b>. Une barre plus courte ne prouve pas l’absence d’effet : on ne peut pas le distinguer de la dispersion.</> : 'Sans seuil, on classe les effets par taille, sans dire lesquels sont réels.'}</p>
            {!s && <div className="po-alerte">Pas de seuil pour l’instant : rien ne mesure ici la dispersion. Refaites quelques essais, indiquez un écart-type connu, ou retirez un terme négligeable à l’étape « Le modèle ».</div>}
            {plan.methode[rep.id] === 'sigma' && !A.possibles.sigma && <p className="po-alerte">Indiquez l’écart-type ci-dessous : en attendant, le seuil affiché est celui de {METHODES[A.methode]}.</p>}
            {res.multiples > 0 && plan.refait?.[rep.id] == null && <p className="po-alerte">Vous avez plusieurs valeurs par essai. Dites d’abord d’où elles viennent, à l’étape « Les mesures ». <button type="button" className="po-lien" onClick={() => setEtape(1)}>Répondre</button></p>}
            {res.ddlPur > 0 && !A.possibles.repetitions && <p className="po-alerte">Vos essais refaits donnent tous la même valeur : ils ne mesurent aucune dispersion (résolution de l’appareil, par exemple). Ils ne servent donc pas au seuil.</p>}
            <details className="po-plus-loin" open={plan.methode[rep.id] === 'sigma' || undefined}><summary>D’où vient le seuil ? Le changer</summary>
            <label className="champ" style={{ marginTop: 10 }}>Un effet se compare à
              <select value={plan.methode[rep.id] || 'auto'} onChange={ev => majDico('methode', rep.id, ev.target.value)}>
                <option value="auto">choix automatique ({METHODES[A.methode]})</option>
                {Object.entries(METHODES).map(([m, t]) => <option key={m} value={m} disabled={!A.possibles[m] && m !== 'sigma'}>{t}</option>)}
              </select>
            </label>
            {(plan.methode[rep.id] === 'sigma' || (!A.possibles.repetitions && plan.sigma[rep.id] !== undefined)) && (
              <label className="champ" style={{ marginTop: 6 }}>Écart-type entre deux essais refaits{unite(rep)}, connu par une série antérieure (celui de la notice ne compte que l’appareil)
                <input inputMode="decimal" value={plan.sigma[rep.id] ?? ''} maxLength={20} onChange={ev => majDico('sigma', rep.id, ev.target.value)} />
              </label>)}
            {s && <div className="po-calcul">
              <div><b>Seuil = {fmt(s.demi)}{unite(rep)}</b> (risque 5 %)</div>
              <div>{s.ddl === Infinity ? '1,96' : `t (${fmt(s.ddl)} degrés de liberté) = ${fmt(s.t)}`}{s.ddl === Infinity ? '' : ''} × erreur-type d’un coefficient {fmt(s.se)}</div>
              <div className="po-aide">{A.methode === 'repetitions' && `Écart-type de vos essais refaits : ${fmt(s.s)}${unite(rep)}.`}
                {A.methode === 'sigma' && 'Avec l’écart-type que vous avez indiqué.'}
                {A.methode === 'lenth' && 'Aucun essai n’a été refait : la dispersion est estimée à partir des petits effets, en supposant que la plupart des effets sont négligeables. Ce seuil est approximatif.'}
                {A.methode === 'residus' && 'La dispersion vient des écarts au modèle réduit. Si vous avez retiré les termes après avoir vu les résultats, ce seuil est trop bas : il fait passer du hasard pour un effet. Préférez des essais refaits.'}</div>
            </div>}
            </details>
          </div>
          <div className="po-carte">
            <h3>{principal ? `Effet du facteur ${e.nom} : ${nomF(f, e.t[0])}` : `Interaction ${e.t.map(i => L[i]).join('×')} : ${e.t.map(i => nomF(plan.facteurs[i], i)).join(' × ')}`}</h3>
            <Cube X={X} y={res.y} colonneEffet={col} terme={e.t} facteurs={pourCube} choisir={j => setChoisi(String(j))} />
            {!principal && <p className="po-aide">{e.t.length === 2
              ? <><span className="po-plus">Orange</span> : {L[e.t[0]]} et {L[e.t[1]]} sont au même niveau (tous deux bas, ou tous deux hauts). <span className="po-moins">Bleu</span> : ils sont à des niveaux opposés.</>
              : <>La couleur est le produit des signes de {e.t.map(i => L[i]).join(', ')} : <span className="po-plus">orange</span> s’il vaut +1, <span className="po-moins">bleu</span> s’il vaut −1.</>}</p>}
            <div className="po-etudier">
              <p><b>Effet étudié</b>{k === 3 ? ' : chaque facteur compare deux faces du cube. Touchez-en un, ou une face.' : ' : touchez un facteur pour comparer ses deux niveaux.'}</p>
              <div role="group" aria-label="Effet étudié">
                {plan.facteurs.map((q, i) => <button key={i} type="button" aria-pressed={e.cle === String(i)} onClick={() => setChoisi(String(i))}><b>{L[i]}</b><span>{nomF(q, i)}</span></button>)}
                <select aria-label="Ou une interaction" className={principal ? '' : 'actif'} value={principal ? '' : e.cle} onChange={ev => setChoisi(ev.target.value)}>
                  <option value="" disabled>interactions…</option>
                  {A.effets.filter(q => q.t.length > 1).map(q => <option key={q.cle} value={q.cle}>interaction {q.t.map(i => L[i]).join('×')}</option>)}
                </select>
              </div>
            </div>
            <Origine key={rep.id} y={res.y} col={col} effet={e} unite={unite(rep)}
              bas={principal ? niveau(f, -1) : e.t.length === 2 ? 'niveaux opposés' : 'produit −1'} haut={principal ? niveau(f, 1) : e.t.length === 2 ? 'même niveau' : 'produit +1'} />
            <p className="po-phrase">{principal
              ? <>Passer de {niveau(f, -1)} à {niveau(f, 1)} fait {e.a >= 0 ? 'monter' : 'baisser'} la réponse de <b>{fmt(Math.abs(2 * e.a))}{unite(rep)}</b> en moyenne.</>
              : e.significatif === false ? <>Rien ne montre que l’effet de l’un dépend {e.t.length > 2 ? 'des autres' : 'de l’autre'}.</>
              : <>L’effet d’un de ces facteurs dépend du niveau {e.t.length > 2 ? 'des autres' : 'de l’autre : voir l’onglet « Les interactions »'}.</>}
              {e.significatif != null && <span className={`po-etat ${e.significatif ? 'oui' : ''}`}>{e.significatif ? 'significatif' : 'sous le seuil'}</span>}</p>
            <details className="po-plus-loin"><summary>Voir le calcul</summary><div className="po-calcul">
              <div><span className="po-plus">Moyenne (+)</span> = <Frac h={liste(1)} b={X.length / 2} /> = <b>{fmt(e.plus)}</b></div>
              <div><span className="po-moins">Moyenne (−)</span> = <Frac h={liste(-1)} b={X.length / 2} /> = <b>{fmt(e.moins)}</b></div>
              <div>a<sub>{e.nom}</sub> = <Frac h={`${fmt(e.plus)} − ${fmt(e.moins)}`} b="2" /> = <b>{signe(e.a)}{unite(rep)}</b></div>
            </div></details>
          </div>
        </div>}
        {sousVue !== 'classement' && !s && <p className="po-alerte"><b>Description seulement.</b> Rien ne mesure ici la dispersion : on peut dire ce que montrent ces essais, pas si les effets sont réels. Il faudrait répéter des essais.</p>}
        {sousVue === 'facteurs' && <div className="po-carte">
          <h3>Effets principaux</h3>
          <p className="po-aide">Réponse moyenne à chaque niveau. Plus la droite est inclinée, plus le facteur agit.</p>
          {(() => {
            const vignette = i => {
              const q = plan.facteurs[i], ef = A.effets.find(z => z.cle === String(i));
              return (
                <figure className="po-vignette" key={i}>
                  <figcaption><b>{L[i]}</b> {nomF(q, i)}</figcaption>
                  <Droites alt={`Effet principal de ${nomF(q, i)}`} yMin={yMin} yMax={yMax} gauche={niveau(q, -1)} droite={niveau(q, 1)}
                    series={[{ couleur: '#0f172a', bouts: true, pts: [[-1, moy(r => r[i] < 0)], [1, moy(r => r[i] > 0)]] }]} />
                  <p>{niveau(q, -1)} → {niveau(q, 1)} : <b>{signe(2 * ef.a)}{unite(rep)}</b> en moyenne</p>
                  <p>effet {signe(ef.a)}{unite(rep)}{ef.significatif != null && <span className={`po-etat ${ef.significatif ? 'oui' : ''}`}>{ef.significatif ? 'significatif' : 'sous le seuil'}</span>}</p>
                </figure>);
            };
            // un facteur sous le seuil reste à lire s'il prend part à une interaction au-dessus du seuil
            const aLire = i => A.effets.some(z => z.significatif !== false && z.t.includes(i) && z.t.length <= 2);
            const tous = plan.facteurs.map((_, i) => i), bas = tous.filter(i => !aLire(i));
            return <>{bas.length < k ? <div className="po-minis">{tous.filter(aLire).map(vignette)}</div> : <p className="po-phrase">Aucun facteur ne se distingue de la dispersion.</p>}{ecartes(bas.map(vignette), 'facteur', 'facteurs')}</>;
          })()}
        </div>}
        {sousVue === 'interactions' && <div className="po-carte" ref={carteAretes}>
          <h3>L’effet d’un facteur, arête par arête</h3>
          {(() => {
            const forte = A.effets.filter(q => q.t.length === 2).reduce((m, q) => (Math.abs(q.a) > Math.abs(m.a) ? q : m));
            const [u, v] = arete && arete.every(n => n < k) ? arete : forte.t;
            const avec = n => paires.filter(p => p.includes(n)).map(p => A.effets.find(z => z.cle === p.join(''))).reduce((m, q) => (Math.abs(q.a) > Math.abs(m.a) ? q : m)).t.find(w => w !== n);
            return <Aretes X={X} y={res.y} facteurs={pourCube} f={u} g={v} unite={unite(rep)} effet={A.effets.find(z => z.cle === [u, v].sort().join(''))}
              choisirF={n => { if (n !== u) setArete([n, avec(n)]); }} choisirG={n => setArete([u, n])} />;
          })()}
        </div>}
        {sousVue === 'interactions' && <div className="po-carte">
          <h3>Toutes les interactions entre deux facteurs <Info t="interaction" /></h3>
          <p className="po-aide">Des droites <b>parallèles</b> : pas d’interaction. Des droites d’inclinaisons <b>différentes</b> : l’effet du premier facteur dépend du second. Les plus fortes sont en tête.</p>
          {(() => { const toutes = paires.map(([i, j]) => ({ i, j, ef: A.effets.find(z => z.cle === `${i}${j}`) })).sort((u, v) => Math.abs(v.ef.a) - Math.abs(u.ef.a)); const vignette = ({ i, j, ef }) => (
            <figure className="po-vignette" key={`${i}${j}`}>
              <figcaption><b>{L[i]}×{L[j]}</b> {nomF(plan.facteurs[i], i)} × {nomF(plan.facteurs[j], j)}</figcaption>
              <Droites alt={`Interaction entre ${nomF(plan.facteurs[i], i)} et ${nomF(plan.facteurs[j], j)}`} yMin={yMin} yMax={yMax} gauche={niveau(plan.facteurs[i], -1)} droite={niveau(plan.facteurs[i], 1)}
                series={[-1, 1].map(v => ({ couleur: v < 0 ? BLEU : ORANGE, tirets: v < 0, bouts: true, pts: [-1, 1].map(u => [u, moy(r => r[i] === u && r[j] === v)]) }))} />
              <p className="po-axe">de gauche à droite : {nomF(plan.facteurs[i], i)}</p>
              <p>Passer de {niveau(plan.facteurs[i], -1)} à {niveau(plan.facteurs[i], 1)} change la réponse de :</p>
              {[-1, 1].map(v => <p key={v} className={v < 0 ? 'po-moins' : 'po-plus'}>{v < 0 ? '┅' : '━'} {signe(moy(r => r[i] > 0 && r[j] === v) - moy(r => r[i] < 0 && r[j] === v))}{unite(rep)} si {nomF(plan.facteurs[j], j)} = {niveau(plan.facteurs[j], v)}</p>)}
              <p>interaction {signe(ef.a)}{unite(rep)}{ef.significatif != null && <span className={`po-etat ${ef.significatif ? 'oui' : ''}`}>{ef.significatif ? 'significative' : 'sous le seuil'}</span>}</p>
              <button type="button" className="po-lien" onClick={() => { setArete([i, j]); carteAretes.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>Voir sur le cube</button>
            </figure>);
            const lues = toutes.filter(z => z.ef.significatif !== false), bas = toutes.filter(z => z.ef.significatif === false);
            return <>{lues.length ? <div className="po-minis po-larges">{lues.map(vignette)}</div> : <p className="po-phrase">Aucune interaction entre deux facteurs ne se distingue de la dispersion.</p>}{ecartes(bas.map(vignette), 'interaction', 'interactions', true)}</>;
          })()}
        </div>}
      </>);
  }

  // ---------- 4. le modèle ----------
  const curseurs = (
    <div className="po-curseurs">
      {plan.facteurs.map((f, i) => (
        <label className="champ" key={i}>{L[i]} : {nomF(f, i)} = {M.estQuanti(f) ? `${fmt(M.reel(f, xx[i]))} ${f.unite}` : niveau(f, xx[i])}
          <input type="range" min="-1" max="1" step={M.estQuanti(f) ? 0.05 : 2} value={xx[i]} onChange={e => setX(v => v.map((q, j) => (j === i ? Number(e.target.value) : q)))} />
          <span className="po-aide">x<sub>{L[i]}</sub> = {fmt(xx[i])}</span>
        </label>))}
    </div>);

  function vueModele() {
    const garde = A.gardes.map(M.cleTerme);
    const bascule = c => majDico('gardes', rep.id, garde.includes(c) ? garde.filter(g => g !== c) : [...garde, c]);
    const orphelins = M.hierarchie(k, garde).filter(c => !garde.includes(c));
    const yx = A.predire(xx);
    const sigmaOk = A.seuil && A.methode !== 'lenth';
    const poids = A.methode === 'residus' ? X.map(() => 1) : res.r;   // écarts au modèle : s est déjà l'écart-type d'une moyenne
    const ic = sigmaOk ? A.seuil.t * A.seuil.s * Math.sqrt(M.variancePred(X, A.gardes, poids, xx)) : null;
    const v = plan.verif[rep.id], vy = v ? M.nombre(v.y) : NaN, vx = v?.x || xx;
    const vPred = A.predire(vx);
    const vTol = sigmaOk ? A.seuil.t * A.seuil.s * Math.sqrt(1 + M.variancePred(X, A.gardes, poids, vx)) : null;
    const chiffres = plan.facteurs.map((f, n) => (M.estQuanti(f) ? n : -1)).filter(n => n >= 0);
    // paire proposée : les deux facteurs chiffrés dont les effets et l'interaction gardés pèsent le plus
    const poidsTerme = c => A.effets.reduce((s, e) => (e.cle === c && e.garde ? s + e.a * e.a : s), 0);
    const couples = chiffres.flatMap((u, n) => chiffres.slice(n + 1).map(w => ({ c: [u, w], p: poidsTerme(`${u}`) + poidsTerme(`${w}`) + poidsTerme(`${u}${w}`) }))).sort((u, w) => w.p - u.p);
    const [i, j] = paire && paire.every(p => p < k) ? paire : couples[0]?.c ?? [0, 1];
    const isoOk = M.estQuanti(plan.facteurs[i]) && M.estQuanti(plan.facteurs[j]);
    const et = f => [f.bas, f.haut];
    return (
      <>
        {vueModele4 === 'termes' && <div className="po-carte">
          <h3>Le modèle de « {nomR(rep, iRep)} »</h3>
          <div className="po-calcul">
            <div style={{ fontSize: 17 }}>Ŷ = {fmt(A.a0)}{A.gardes.map((t, n) => <span key={M.cleTerme(t)}> {A.coefs[n + 1] < 0 ? '−' : '+'} {fmt(Math.abs(A.coefs[n + 1]))}{xT(t)}</span>)}</div>
            <div className="po-aide">Les variables x sont codées : −1 au niveau bas, +1 au niveau haut. La constante {fmt(A.a0)} est la moyenne de tous les essais.</div>
          </div>
          <h3 style={{ marginTop: 14 }}>Ce que chaque terme apporte</h3>
          <Contributions A={A} noms={plan.facteurs.map(nomF)} basculer={bascule} />
          <div className="po-barre">
            <button type="button" className="po-btn" disabled={!A.seuil} onClick={() => { majDico('methode', rep.id, A.methode); majDico('gardes', rep.id, M.hierarchie(k, A.effets.filter(e => e.significatif).map(e => e.cle))); }}><Pic n="target" />Ne garder que les effets significatifs</button>
            <button type="button" className="po-btn" onClick={() => majDico('gardes', rep.id, null)}><Pic n="refresh" />Tous les termes</button>
          </div>
          {orphelins.length > 0 && <p className="po-alerte">Une interaction est gardée sans {orphelins.map(c => M.nomTermeL(c.split('').map(Number))).join(', ')}. L’usage est de garder aussi les effets qu’elle contient.</p>}
        </div>}
        {vueModele4 === 'verifier' && <div className="po-grille2">
          <div className="po-carte">
            <h3>Le modèle colle-t-il aux mesures ? <Info t="r2" /></h3>
            {A.ddlRes === 0
              ? <p className="po-alerte">Avec tous les termes, le modèle a autant de coefficients que d’essais : il repasse exactement par les mesures, donc R² = 1 ne prouve rien. R² ajusté et R² prévisionnel ne se calculent pas. Retirez au moins un terme.</p>
              : <>
                <div className="po-r2">
                  {[['R²', A.r2, 'Ce que le modèle reproduit des essais.', 'Il monte toujours quand on ajoute un terme, même inutile.'],
                    ['R² ajusté', A.r2aj, 'R² corrigé du nombre de termes.', 'Il baisse si un terme ajouté n’apporte presque rien : utile pour comparer deux modèles.'],
                    ['R² prévisionnel', A.r2pred, 'Ce que le modèle prévoit d’un essai qu’il n’a pas vu.', 'On retire un essai, on recalcule, on le prévoit, chacun à son tour.']].map(([n, v, court, long]) => (
                    <div key={n}><small>{n}</small><b>{fmt(v, 3)}</b><span>{court}</span><em>{long}</em></div>))}
                </div>
                <p className="po-aide">{res.ddlPur > 0 ? 'Calculés sur les moyennes des essais. ' : ''}Écart-type des écarts : {fmt(A.sRes)}{unite(rep)}. Un R² prévisionnel très inférieur au R² signale un modèle trop chargé ; négatif, il prévoit moins bien que la simple moyenne. Si vous avez choisi les termes après avoir vu les résultats, il reste optimiste.</p>
              </>}
            <PrevuMesure y={res.y} pred={A.pred} />
            <p className="po-aide">Plus les points sont proches de la diagonale, mieux le modèle reproduit les essais.</p>
          </div>
          <div className="po-carte">
            <h3>Essai par essai</h3>
            <div className="po-defile"><table>
              <thead><tr><th>essai</th><th>mesuré</th><th>prévu</th><th>écart</th></tr></thead>
              <tbody>{res.y.map((q, n) => <tr key={n}><td><b>{n + 1}</b></td><td>{fmt(q)}</td><td>{fmt(A.pred[n])}</td><td>{Math.abs(A.residus[n]) < 1e-9 ? '0' : signe(A.residus[n])}</td></tr>)}</tbody>
            </table></div>
          </div>
        </div>}
        {vueModele4 === 'prevoir' && <>
        <div className="po-grille2">
        <div>
        <div className="po-carte">
          <h3>Prévoir une formule</h3>
          {curseurs}
          <div style={{ margin: '10px 0' }} aria-live="polite">
            <div className="po-grand">{fmt(yx)}{unite(rep)}{ic != null && <span style={{ fontSize: 17, color: '#334155' }}> ± {fmt(ic)}</span>}</div>
            <div className="po-aide">{ic != null ? 'Valeur moyenne prévue et son intervalle de confiance à 95 %.' : 'Valeur prévue par le modèle.'}</div>
          </div>
        </div>
          <div className="po-carte">
            <h3>Vérifier avec un essai en plus</h3>
            <p className="po-aide">Placez les curseurs sur une formule qui n’est pas dans le plan (le centre, par exemple), réalisez-la, puis saisissez la mesure.</p>
            <label className="champ">Valeur mesurée{unite(rep)}
              <input inputMode="decimal" value={v?.y ?? ''} maxLength={20} onChange={e => majDico('verif', rep.id, { y: e.target.value, x: v?.y ? vx : xx })} />
            </label>
            {v?.y && <button type="button" className="po-btn" style={{ marginTop: 8 }} onClick={() => majDico('verif', rep.id, { y: v.y, x: xx })}>Prendre la position des curseurs</button>}
            {Number.isFinite(vy) && <div className="po-calcul" aria-live="polite">
              <div>Formule : {plan.facteurs.map((f, n) => `${L[n]} = ${M.estQuanti(f) ? `${fmt(M.reel(f, vx[n]))} ${f.unite}` : niveau(f, vx[n])}`).join(' ; ')}</div>
              <div>Mesuré {fmt(vy)} ; prévu {fmt(vPred)} ; écart <b>{signe(vy - vPred)}{unite(rep)}</b>.</div>
              <div>{vTol != null
                ? (Math.abs(vy - vPred) <= vTol ? <><b>Compatible avec le modèle</b> : l’écart reste sous ± {fmt(vTol)}, la marge à 95 % pour une nouvelle mesure.</> : <><b>Le modèle est mis en défaut</b> : l’écart dépasse ± {fmt(vTol)}, la marge à 95 % pour une nouvelle mesure.</>)
                : 'Comparez cet écart à la dispersion de vos mesures. Avec des essais refaits ou un écart-type connu, l’outil calcule la marge.'}</div>
            </div>}
          </div>
        </div>
          <div className="po-carte">
            <h3>{isoOk && relief ? 'La surface de réponse' : 'Courbes d’isoréponse'} <Info t="isoreponse" /></h3>
            <div className="po-barre">
              {[0, 1].map(n => <label className="champ" key={n}>{n ? 'en ordonnée' : 'en abscisse'}
                <select value={[i, j][n]} onChange={e => { const val = Number(e.target.value); setPaire(n ? [val === i ? j : i, val] : [val, val === j ? i : j]); }}>{plan.facteurs.map((f, m) => <option key={m} value={m}>{L[m]} : {nomF(f, m)}</option>)}</select>
              </label>)}
            </div>
            {isoOk
              ? <><div className="po-bascule" role="group" aria-label="Vue"><button type="button" aria-pressed={relief} onClick={() => setRelief(true)}>En relief</button><button type="button" aria-pressed={!relief} onClick={() => setRelief(false)}>Carte (isoréponses)</button></div>
                {(() => { const P = { coefs: A.coefs, termes: A.gardes, x: xx, i, j, etiquettes: { x: et(plan.facteurs[i]), y: et(plan.facteurs[j]), nx: nomF(plan.facteurs[i], i), ny: nomF(plan.facteurs[j], j) } }; return relief ? <Relief {...P} unite={unite(rep)} /> : <Isoreponses {...P} />; })()}
                <p className="po-aide">{relief ? 'La hauteur est la réponse prévue, du plus faible (clair) au plus fort (foncé).' : 'Le long d’une courbe, la réponse prévue ne change pas.'} Le point suit vos curseurs{k > 2 ? ' ; les autres facteurs restent à leur valeur' : ''}.</p></>
              : <p className="po-aide">Ces graphiques demandent deux facteurs dont les niveaux sont des nombres. Regardez plutôt les profils ci-dessous.</p>}
          </div>
        </div>
        <div className="po-carte">
          <h3>Et si on ne changeait qu’un facteur ?</h3>
          <p className="po-aide">Chaque profil part de votre réglage actuel (le point blanc) et fait varier un seul facteur.</p>
          <div className="po-minis">{plan.facteurs.map((f, n) => (
            <Droites key={n} titre={`${L[n]} · ${nomF(f, n)}`} alt={`Réponse prévue selon ${nomF(f, n)}`} gauche={niveau(f, -1)} droite={niveau(f, 1)}
              yMin={Math.min(...res.y, ...A.pred)} yMax={Math.max(...res.y, ...A.pred)} repere={[xx[n], yx]}
              series={[{ couleur: '#0b4f94', tirets: !M.estQuanti(f), bouts: !M.estQuanti(f), pts: [-1, 1].map(u => [u, A.predire(xx.map((q, m) => (m === n ? u : q)))]) }]} />))}</div>
          <p className="po-aide" style={{ marginTop: 8 }}>Entre les deux niveaux, le modèle suppose une variation régulière (droite pour chaque facteur) : seul un essai au milieu du domaine permet de le vérifier. En dehors, il ne dit rien.</p>
        </div>
        </>}
      </>);
  }

  // ---------- 5. le compromis ----------
  function choixFormule() {
    const prets = plan.reponses.map((r, i) => ({ r, i, a: analyseDe(r), res: resumes[r.id] })).filter(o => o.a);
    const objectifs = prets.filter(o => o.r.but !== 'aucun' && (o.r.but !== 'cible' || Number.isFinite(M.nombre(o.r.cible))))
      .map(o => ({ ...o, but: o.r.but, poids: o.r.poids || 1, cible: M.nombre(o.r.cible), mini: Math.min(...o.res.y), maxi: Math.max(...o.res.y) }));
    const essais = objectifs.length ? X.map((r, n) => ({ n, ...M.notesDe(r, objectifs.map(o => ({ ...o, predire: () => o.res.y[n] }))) })).sort((a, b) => b.total - a.total) : [];
    const points = objectifs.length ? M.grille(plan.facteurs.map(M.estQuanti)).map(p => M.notesDe(p, objectifs.map(o => ({ ...o, predire: o.a.predire })))) : [];
    const libres = plan.facteurs.map((_, i) => !objectifs.some(o => o.a.gardes.some(t => t.includes(i))));   // facteurs absents de tous les modèles utilisés
    const meilleur = points.reduce((m, p) => (!m || p.total > m.total + 1e-9 ? p : m), null);
    return { prets, objectifs, essais, libres, meilleur };
  }
  function vueCompromis() {
    const { prets, objectifs, essais, libres, meilleur } = choixFormule();
    return (
      <>
        <div className="po-carte">
          <h3>Qu’attendez-vous de chaque réponse ?</h3>
          {prets.length < plan.reponses.length && <p className="po-alerte">Les réponses incomplètes ne comptent pas.</p>}
          {prets.map(o => (
            <div key={o.r.id} className="po-barre">
              <b style={{ flex: '1 1 160px' }}>{nomR(o.r, o.i)}</b>
              <select aria-label={`Objectif pour ${nomR(o.r, o.i)}`} value={o.r.but} onChange={e => majRep(o.r.id, 'but', e.target.value)}>
                <option value="aucun">ne pas en tenir compte</option><option value="max">la plus grande possible</option><option value="min">la plus petite possible</option><option value="cible">proche d’une cible</option>
              </select>
              {o.r.but === 'cible' && <input aria-label="Valeur cible" placeholder="cible" inputMode="decimal" style={{ width: 90 }} value={o.r.cible || ''} onChange={e => majRep(o.r.id, 'cible', e.target.value)} />}
              {o.r.but !== 'aucun' && <select aria-label={`Importance de ${nomR(o.r, o.i)}`} value={o.r.poids || 1} onChange={e => majRep(o.r.id, 'poids', Number(e.target.value))}><option value={1}>importance 1</option><option value={2}>importance 2</option><option value={3}>importance 3</option></select>}
            </div>))}
          <p className="po-aide">Chaque réponse reçoit une note de 0 à 100, entre votre plus mauvais et votre meilleur résultat. La note d’une formule est la moyenne de ces notes, selon l’importance choisie. C’est une aide au choix, qui dépend de vos objectifs : regardez aussi le détail, une bonne moyenne peut cacher un point faible.</p>
        </div>
        {objectifs.length > 0 && <>
          <section className="po-vedette">
            <div className="po-vedette-note"><svg viewBox="0 0 120 120" role="img" aria-label={`Note prévue : ${fmt(meilleur.total, 0)} sur 100`}><circle cx="60" cy="60" r="50" fill="none" stroke="#1e4470" strokeWidth="11" /><circle cx="60" cy="60" r="50" fill="none" stroke="#fdba74" strokeWidth="11" strokeLinecap="round" pathLength="100" strokeDasharray={`${Math.max(0.01, meilleur.total)} 100`} transform="rotate(-90 60 60)" /><text x="60" y="66" textAnchor="middle" fontSize="32" fontWeight="800" fill="#fff">{fmt(meilleur.total, 0)}</text><text x="60" y="84" textAnchor="middle" fontSize="13" fill="#cbd5e1">sur 100</text></svg></div>
            <div style={{ minWidth: 0 }}>
              <p className="po-surtitre">D’après vos modèles et vos objectifs</p>
              <h3>La formule à retenir</h3>
              <ul>{plan.facteurs.map((f, i) => <li key={i}><b>{L[i]}</b><span>{nomF(f, i)}<strong>{libres[i] ? 'au choix' : M.estQuanti(f) ? `${fmt(M.reel(f, meilleur.x[i]))} ${f.unite}` : niveau(f, meilleur.x[i])}</strong></span></li>)}</ul>
              <p>Réponses prévues : {objectifs.map((o, m) => <span key={o.r.id}>{m ? ' ; ' : ''}{nomR(o.r, o.i)} <b>{fmt(meilleur.notes[m].v)}{unite(o.r)}</b></span>)}.</p>
              <p>{meilleur.x.every((v, i) => libres[i] || Math.abs(v) === 1) ? `Déjà réalisée dans votre plan : essai n°${X.map((r, n) => (r.every((v, i) => libres[i] || v === meilleur.x[i]) ? n + 1 : 0)).filter(Boolean).join(', n°')}.${libres.some(Boolean) ? ' « Au choix » : ce facteur n’est dans aucun de vos modèles.' : ''}` : 'Vous ne l’avez pas encore réalisée : préparez-la pour confirmer la prévision.'}</p>
              <button type="button" className="po-btn clair" onClick={() => { setX([0, 1, 2, 3, 4].map(i => meilleur.x[i] ?? 0)); setVueModele4('prevoir'); aller(3); }}>L’explorer dans le modèle</button>
            </div>
          </section>
          <div className="po-carte">
            <h3>Vos essais, classés</h3>
            <div className="po-defile"><table>
              <thead><tr><th>essai</th>{plan.facteurs.map((f, i) => <th key={i}>{L[i]} · {nomF(f, i)}</th>)}{objectifs.map(o => <th key={o.r.id}>{nomR(o.r, o.i)}</th>)}<th>note</th></tr></thead>
              <tbody>{essais.map((e, rang) => <tr key={e.n} className={rang === 0 ? 'mieux' : ''}><td><b>n°{e.n + 1}</b></td>{X[e.n].map((v, i) => <td key={i} className={v > 0 ? 'po-plus' : 'po-moins'}>{niveau(plan.facteurs[i], v)}</td>)}
                {e.notes.map((q, m) => <td key={m}>{fmt(q.v)}<br /><span className="po-note" style={{ width: Math.max(2, q.n * 0.6) }} title={`note ${fmt(q.n, 0)}`} /></td>)}
                <td><b>{fmt(e.total, 0)}</b></td></tr>)}</tbody>
            </table></div>
            <p className="po-aide" style={{ marginTop: 8 }}>La formule à retenir est cherchée parmi vos niveaux et les valeurs intermédiaires (pas de 0,5 en variable codée), sans sortir du domaine étudié.</p>
          </div>
        </>}
      </>);
  }

  if (vue !== 'travail' && vue !== 'rapport') {
    const exemple = (p, et) => () => ouvrir(p(), et);
    return (
      <div className="po sans-zoom">
        {message && <p className="po-alerte" role="status">{message}</p>}
        {vue === 'decouverte'
          ? <Decouverte fermer={accueil} voirExemple={exemple(D.planComprime, 2)} creer={() => creer()} />
          : <Accueil reprise={garde} reprendre={() => ouvrir(D.planGarde() || D.planVide(), D.planGarde() && D.aDesMesures(D.planGarde()) ? 1 : 0)} decouvrir={() => setVue('decouverte')} creer={() => creer()}
            exemples={[
              { k: 2, niveau: 'Pour débuter · 4 essais', titre: 'Le comprimé effervescent', texte: 'Deux facteurs, des essais refaits, une interaction. Valeurs inventées.', ouvrir: exemple(D.planComprime, 0) },
              { k: 3, niveau: 'Niveau BTS · 8 essais', titre: 'Le flan au chocolat', texte: 'Trois facteurs, deux réponses. Données d’un TP.', ouvrir: exemple(D.planFlan, 0) },
              { k: 3, niveau: 'Aller plus loin · 16 essais', titre: 'La vinaigrette allégée', texte: 'Quatre facteurs : quels épaississants comptent ?', ouvrir: exemple(D.planVinaigrette, 0) },
              { k: 3, niveau: 'Modèle à remplir · 8 essais', titre: 'TP lasure alkyde', texte: 'Facteurs et réponses prêts, sans aucune mesure.', ouvrir: () => creer(D.planLasure) },
            ]} />}
      </div>);
  }

  const ouvrirRapport = () => { setVue('rapport'); window.scrollTo({ top: 0 }); };
  if (vue === 'rapport') {
    const { objectifs, libres, meilleur } = choixFormule();
    const reponses = plan.reponses.map((r, i) => ({ id: r.id, code: `Y${plan.reponses.length > 1 ? i + 1 : ''}`, nom: nomR(r, i), unite: unite(r), A: analyseDe(r), y: resumes[r.id].complet ? resumes[r.id].y : null, repetee: resumes[r.id].complet && resumes[r.id].multiples > 0 }));
    return (
      <div className="po sans-zoom">
        <Rapport titre={plan.titre} X={X} facteurs={plan.facteurs.map((f, i) => ({ ...f, nom: nomF(f, i) }))} reponses={reponses} detail={reponses[iRep]}
          formule={meilleur && { reglages: plan.facteurs.map((f, i) => `${nomF(f, i)} : ${libres[i] ? 'au choix' : M.estQuanti(f) ? `${fmt(M.reel(f, meilleur.x[i]))} ${f.unite}`.trim() : niveau(f, meilleur.x[i])}`), prevues: objectifs.map((o, m) => `${nomR(o.r, o.i)} ${fmt(meilleur.notes[m].v)}${unite(o.r)}`) }}
          notes={plan.notes || {}} ecrire={(c, v) => maj(p => ({ notes: { ...p.notes, [c]: v } }))}
          choisirReponse={c => setIdRep(reponses.find(r => r.code === c).id)} retour={() => { setVue('travail'); window.scrollTo({ top: 0 }); }} />
      </div>);
  }

  return (
    <div className="po sans-zoom">
      <div className="po-barre">
        <button type="button" className="po-btn" onClick={accueil}><Pic n="home" />Accueil</button>
        <span style={{ flex: 1 }} />
        <button type="button" className="po-btn" onClick={partager}><Pic n="link" />Copier le lien</button>
        <button type="button" className="po-btn" onClick={exporter}><Pic n="download" />Tableur (CSV)</button>
        <button type="button" className="po-btn" onClick={() => window.print()}><Pic n="printer" />Imprimer</button>
        <button type="button" className="po-btn plein" onClick={ouvrirRapport}><Pic n="pencil" />Compte rendu</button>
      </div>
      {plan.exemple && <div className="po-bandeau"><span><b>Exemple : {plan.titre}.</b> Vous pouvez tout essayer, votre travail n’est pas touché.</span><button type="button" className="po-btn" onClick={() => creer()}>Créer mon plan</button></div>}
      {message && <p className="po-alerte" role="status">{message}</p>}
      <nav className="po-etapes" aria-label="Étapes">
        {ETAPES.map((t, i) => <button key={t} type="button" aria-current={etape === i ? 'step' : undefined} onClick={() => aller(i)}><span>{i + 1}</span><em>{t}</em></button>)}
      </nav>
      {etape === 2 && A && onglets(VUES3, sousVue, setSousVue, 'Ce que vous regardez')}
      {etape === 3 && A && onglets(VUES4, vueModele4, setVueModele4, 'Les étapes du modèle')}
      <Guide etape={etape + 1} {...GUIDES[etape]} />
      {etape === 0 && vuePlan}
      {etape === 1 && vueMesures}
      {etape >= 2 && etape <= 3 && choixReponse}
      {etape >= 2 && etape <= 3 && rappel}
      {etape >= 2 && etape <= 3 && <h2 className="po-impression">{plan.titre} : {nomR(rep, iRep)}</h2>}
      {etape === 2 && (A ? vueEffets() : manque)}
      {etape === 3 && (A ? vueModele() : manque)}
      {etape === 4 && vueCompromis()}
      <div className="po-barre" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="po-btn" onClick={() => avancer(-1)}>{etape ? 'Précédent' : 'Retour à l’accueil'}</button>
        {etape === 4 && <button type="button" className="po-btn plein" onClick={ouvrirRapport}>Faire mon compte rendu</button>}
        {etape < 4 && <button type="button" className="po-btn plein" onClick={() => avancer(1)}>{suivante ? `Suite : ${suivante[1].toLowerCase()}` : `Étape suivante : ${ETAPES[etape + 1].toLowerCase()}`}</button>}
      </div>
    </div>
  );
}
