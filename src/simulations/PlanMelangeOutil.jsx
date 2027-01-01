import { useEffect, useMemo, useRef, useState } from 'react';
import { Pic } from '../Pictos';
import { resumeReponse, lireMesures, nombre } from './planOutilModele.js';
import * as M from './planMelangeOutilModele.js';
import * as D from './planMelangeOutilDonnees.js';
import { Triangle, Situation, Relief, Profils, Paire, Verre, Equation } from './PlanMelangeGraphes';
import { PrevuMesure, DessinOrigine } from './PlanOutilGraphes';
import { Info, Guide } from './PlanOutilAide';
import { Accueil, Decouverte, Parts } from './PlanMelangeAide';
import { Rapport } from './PlanMelangeRapport';
import { fmt, signe, teinte } from './planOutilFormat.js';
import './PlanFactorielOutil.css';
import './PlanMelangeOutil.css';

// ============================================================
//  OUTIL « PLAN DE MÉLANGE » (sim 606) : exploiter un plan de mélange de trois constituants avec ses propres mesures.
//  Cinq étapes : le mélange, les mesures, le modèle, la carte, la formule. Tout reste sur l'appareil ; le partage passe par un
//  lien qui contient les données. Calculs : planMelangeOutilModele.js (testé sur un exemple publié par le NIST).
// ============================================================
const ETAPES = ['Le mélange', 'Les mesures', 'Le modèle', 'La carte', 'La formule'];
const VUES3 = [['choisir', 'Choisir', 'simple ou détaillé ?'], ['verifier', 'Vérifier', 'est-il fiable ?'], ['controle', 'Contrôler', 'un essai de plus']];
const VUES4 = [['carte', 'Le triangle', 'où est la réponse forte ?'], ['un', 'Un constituant', 'que fait-il ?'], ['deux', 'Deux à deux', 's’influencent-ils ?']];
const { COUL, L3, pc, masseTexte: masses } = M;
const NOMS = { lineaire: 'Linéaire', quadratique: 'Quadratique', cubique: 'Cubique spécial' };
const IDEES = { lineaire: 'Chaque constituant compte selon sa part, rien de plus.', quadratique: 'Ajoute un terme par paire : deux constituants peuvent s’influencer.', cubique: 'Ajoute un terme pour les trois ensemble, au centre du triangle.' };
const LIM = ['#b91c1c', '#1d4ed8', '#86198f', '#854d0e'];
const PAIRES = [[0, 1], [0, 2], [1, 2]];
const TYPES = z => (z.includes(1) ? 'sommet' : z.includes(0.5) && z.includes(0) ? 'milieu' : Math.max(...z) < 0.34 ? 'centre' : 'intérieur');
const nomR = (r, i) => r.nom || `Réponse ${i + 1}`;
const unite = r => (r.unite ? ` ${r.unite}` : '');
const CENTRE = [0.34, 0.33, 0.33];
const signer = (v, t) => (v > 0 && t !== '0' ? '+' : '') + t;

export function SimulationPlanMelangeOutil() {
  const [plan, setPlan] = useState(D.planVide);
  const [vue, setVue] = useState('accueil');   // 'accueil' | 'decouverte' | 'travail' | 'rapport'
  const [garde, setGarde] = useState(D.planGarde);
  const [etape, setEtape] = useState(0);
  const [idRep, setIdRep] = useState(null);
  const [vue3, setVue3] = useState('choisir');
  const [vue4, setVue4] = useState('carte');
  const [z, setZ] = useState(CENTRE);
  const [zControle, setZControle] = useState(null);   // null : un point que le plan n'a pas essayé
  const [relief, setRelief] = useState(false);
  const [un, setUn] = useState(0), [t, setT] = useState(0.34);
  const [paire, setPaire] = useState(null);   // null : la paire au plus fort écart
  const [aide, setAide] = useState(false);
  const [message, setMessage] = useState('');
  const lienLu = useRef(false);

  useEffect(() => {   // ni les exemples ni un plan vierge ne sont enregistrés
    if (plan.exemple || !D.aDuContenu(plan)) return;
    try { window.localStorage.setItem(D.CLE, JSON.stringify(plan)); } catch { /* stockage indisponible : on continue sans */ }
  }, [plan]);
  useEffect(() => {   // plan reçu par lien : #melange=…
    if (lienLu.current || !window.location.hash.startsWith('#melange=')) return;
    lienLu.current = true;
    const hash = window.location.hash.slice(9);
    setTimeout(() => {
      const recu = D.depuisLien(hash), ici = D.planGarde();
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      if (!recu) { setMessage('Le lien est incomplet ou abîmé : le plan n’a pas pu être lu.'); return; }
      if (!ici || !D.aDesMesures(ici) || JSON.stringify(recu) === JSON.stringify(ici) || window.confirm('Ouvrir le plan reçu par le lien ? Il remplacera les mesures gardées sur cet appareil.')) { setPlan({ ...recu, exemple: false }); setVue('travail'); setEtape(1); }
    }, 0);
  }, []);

  const noms = useMemo(() => plan.noms.map((n, i) => n.trim() || `constituant ${L3[i]}`), [plan.noms]);
  const lu = useMemo(() => M.domaine(plan.mins), [plan.mins]);
  const dom = lu || { L: [0, 0, 0], s: 1 };
  const E = useMemo(() => M.essais(plan.n), [plan.n]);
  // toutes les analyses : les trois modèles de chaque réponse, le conseil et le modèle retenu
  const tout = useMemo(() => Object.fromEntries(plan.reponses.map(r => {
    const res = resumeReponse(E.map(e => plan.cases[r.id]?.[e.n] ?? ''), plan.refait?.[r.id] !== true);
    if (!res.complet) return [r.id, { res, modeles: null, A: null }];
    const modeles = Object.fromEntries(M.DEGRES.map(d => [d, M.analyse(E.map(e => e.z), res, d)])), conseille = M.conseil(modeles);
    return [r.id, { res, modeles, conseille, A: modeles[plan.modele[r.id]] || modeles[conseille] }];
  })), [plan.reponses, plan.cases, plan.refait, plan.modele, E]);
  const rep = plan.reponses.find(r => r.id === idRep) || plan.reponses[0], iRep = plan.reponses.indexOf(rep);
  const { res, modeles, conseille } = tout[rep.id], A = lu ? tout[rep.id].A : null, u = unite(rep);
  // nombres écrits avec les décimales utiles de chaque réponse
  const ecrire = r => v => fmt(v, tout[r.id].res.complet ? M.decimales(tout[r.id].res.y) : undefined), F = ecrire(rep), S = v => signer(v, F(v));
  // cahier des charges
  const objectifs = useMemo(() => plan.reponses.map((r, i) => ({ r, i, A: tout[r.id].A, mini: nombre(r.mini), maxi: nombre(r.maxi) })).filter(o => o.A && (Number.isFinite(o.mini) || Number.isFinite(o.maxi))), [plan.reponses, tout]);
  const choix = useMemo(() => M.cahier(objectifs.map(o => ({ predire: o.A.predire, mini: o.mini, maxi: o.maxi }))), [objectifs]);

  const maj = f => setPlan(p => ({ ...p, ...f(p) }));
  const majListe = (cle, i, v) => maj(p => ({ [cle]: p[cle].map((q, j) => (j === i ? v : q)) }));
  const majRep = (id, champ, v) => maj(p => ({ reponses: p.reponses.map(r => (r.id === id ? { ...r, [champ]: v } : r)) }));
  const majDico = (cle, id, v) => maj(p => ({ [cle]: { ...p[cle], [id]: v } }));

  function ouvrir(nouveau, e = 0) {
    setPlan(nouveau); setIdRep(null); setVue3('choisir'); setVue4('carte'); setZ(CENTRE); setZControle(null); setPaire(null); setUn(0); setT(0.34); setRelief(false); setAide(false); setMessage('');
    setEtape(e); setVue('travail'); window.scrollTo({ top: 0 });
  }
  function creer() {
    const g = D.planGarde();
    if (g && D.aDesMesures(g) && !window.confirm('Commencer un nouveau plan ? Les mesures de votre travail gardé sur cet appareil seront remplacées.')) return;
    try { window.localStorage.removeItem(D.CLE); } catch { /* sans stockage */ }
    ouvrir(D.planVide());
  }
  const accueil = () => { setGarde(D.planGarde()); setVue('accueil'); window.scrollTo({ top: 0 }); };
  const aller = i => { setEtape(i); setAide(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const vues = A && (etape === 2 ? [VUES3, vue3, setVue3] : etape === 3 ? [VUES4, vue4, setVue4] : null);
  const rang = vues ? vues[0].findIndex(v => v[0] === vues[1]) : -1, suivante = vues?.[0][rang + 1];
  const avancer = d => {
    if (vues?.[0][rang + d]) { vues[2](vues[0][rang + d][0]); setAide(false); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const e = etape + d;
    if (e < 0) { accueil(); return; }
    if (e === 2) setVue3(d > 0 ? 'choisir' : 'controle');
    if (e === 3) setVue4(d > 0 ? 'carte' : 'deux');
    aller(e);
  };
  async function partager() {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#melange=${D.versLien({ ...plan, notes: {} })}`;
    try { await navigator.clipboard.writeText(url); setMessage('Lien copié : il contient le plan et les mesures. Envoyez-le à votre groupe ou à votre enseignant·e.'); }
    catch { window.prompt('Copiez ce lien :', url); }
  }
  function exporter() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([D.csv(plan)], { type: 'text/csv;charset=utf-8' }));
    a.download = 'plan-de-melange.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function coller(ev, ligne, col) {   // bloc copié d'un tableur
    const texte = ev.clipboardData.getData('text');
    if (!/[\t\n]/.test(texte.trim())) return;
    ev.preventDefault();
    const lignes = texte.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(l => l.split('\t'));
    maj(p => {
      const cases = { ...p.cases };
      lignes.forEach((l, i) => l.forEach((v, j) => { const r = p.reponses[col + j], e = E[ligne + i]; if (r && e) cases[r.id] = { ...cases[r.id], [e.n]: v.trim() }; }));
      return { cases };
    });
  }

  // ---------- guides ----------
  const complets = plan.reponses.filter(r => tout[r.id].res.complet).length;
  const remplies = plan.reponses.reduce((s, r) => s + E.filter(e => lireMesures(plan.cases[r.id]?.[e.n])).length, 0);
  const GUIDES = [
    { titre: 'Décrivez votre mélange', voir: 'Quels constituants dosez-vous, et que mesurez-vous ? La liste des essais se construit toute seule.',
      faire: [{ fait: plan.noms.every(n => n.trim()), texte: <>Nommez vos trois <b>constituants</b> <Info t="constituant" />.</> }, { fait: plan.reponses.every(r => r.nom.trim()), texte: <>Nommez chaque <b>réponse</b> <Info t="reponse" /> mesurée.</> }, { texte: <>En bas de page, le tableau donne les mélanges à préparer : imprimez-le pour la paillasse.</> }] },
    { titre: 'Saisissez vos mesures', voir: `Une ligne par essai, une colonne par réponse : ${remplies} case${remplies > 1 ? 's' : ''} remplie${remplies > 1 ? 's' : ''} sur ${plan.reponses.length * E.length}.`,
      faire: [{ fait: complets > 0, texte: <>Remplissez tous les essais d’au moins une réponse.</> }, { texte: <>Vous avez refait un essai ? Écrivez les deux résultats dans sa case : <b>45,5 ; 47</b>. C’est une <b>répétition</b> <Info t="repetition" />.</> }] },
    { choisir: { titre: 'Quel modèle pour vos mesures ?', voir: 'Le modèle est la formule qui relie les proportions à la réponse. C’est elle qui dessinera la carte : on la choisit donc avant de lire.', faire: [{ texte: <>Comparez les trois <b>modèles</b> <Info t="degmel" />. L’outil en conseille un, vous décidez.</> }] },
      verifier: { titre: 'Peut-on lui faire confiance ?', voir: 'Un bon modèle reproduit les essais sans avoir autant de coefficients que d’essais.', faire: [{ texte: <>Regardez les <b>degrés de liberté</b> <Info t="ddl" />, puis les trois <b>R²</b> <Info t="r2" />.</> }, { texte: <>Vérifiez que les points restent près de la diagonale.</> }] },
      controle: { titre: 'Mettez le modèle à l’épreuve', voir: 'Préparez un mélange qui n’est pas dans le plan, et comparez la mesure à la prévision. C’est la vérification la plus convaincante.', faire: [{ fait: Number.isFinite(nombre(plan.controle[rep.id]?.v ?? '')), texte: <>Choisissez un point du triangle, réalisez le mélange, saisissez la mesure.</> }] } }[vue3],
    { carte: { titre: 'Lisez la carte', voir: 'Chaque point du triangle est un mélange. Plus la couleur est foncée, plus la réponse prévue est grande.', faire: [{ texte: <>Déplacez le point : il donne les proportions et la réponse prévue.</> }, { texte: <>Suivez une <b>ligne</b> <Info t="isoreponse" /> : tous ses mélanges donnent la même réponse.</> }] },
      un: { titre: 'Que fait chaque constituant ?', voir: 'On augmente la part d’un seul constituant. Les deux autres se partagent le reste à parts égales.', faire: [{ texte: <>Choisissez un constituant, puis faites glisser le curseur : le point avance aussi dans le triangle.</> }] },
      deux: { titre: 'Deux constituants s’influencent-ils ?', voir: 'On passe d’un constituant à un autre, sans le troisième si possible. Sans interaction, la réponse suivrait la ligne en tirets : la moyenne des deux.', faire: [{ texte: <>Cherchez la paire qui s’écarte le plus des tirets : c’est la plus forte <b>interaction</b> <Info t="synergie" />.</> }] } }[vue4],
    { titre: 'Trouvez la bonne formule', voir: 'Fixez les limites à respecter. Les mélanges qui conviennent apparaissent en vert.',
      faire: [{ fait: objectifs.length > 0, texte: <>Écrivez au moins une limite de votre <b>cahier des charges</b> <Info t="cahier" />.</> }, { texte: <>Préparez la formule proposée pour confirmer la prévision.</> }] },
  ];
  const noteModele = A && (A.ajustement?.p < 0.05 ? 'Le test d’ajustement rejette ce modèle : la carte montre une tendance, ses valeurs ne sont pas sûres.'
    : A.ddl === 0 ? 'Ce modèle repasse par toutes les mesures : rien ne vérifie cette carte. Faites au moins un essai de contrôle.'
      : A.ddlModele === 0 ? 'Ce modèle a autant de coefficients que de mélanges différents : il repasse par toutes les moyennes. Seul un essai de contrôle peut le vérifier.'
        : A.r2aj != null && A.r2aj < 0.5 ? 'Ce modèle explique mal vos mesures (R² ajusté faible) : ne tirez pas de conclusion de cette carte.' : null);
  const alerteModele = noteModele && <p className="po-alerte">{noteModele}</p>;

  const choixReponse = plan.reponses.length > 1 && (
    <div className="po-reps-choix" role="group" aria-label="Réponse étudiée">{plan.reponses.map((r, i) => <button key={r.id} type="button" className={`po-btn${r.id === rep.id ? ' plein' : ''}`} aria-pressed={r.id === rep.id} onClick={() => setIdRep(r.id)}>{nomR(r, i)}{tout[r.id].res.complet ? '' : ' (incomplet)'}</button>)}</div>);
  const rappel = <ul className="po-rappel" aria-label="Les constituants">{noms.map((n, i) => <li key={i}><b style={{ background: COUL[i] }}>{L3[i]}</b><span>{n}<small>de {pc(dom.L[i])} à {pc(dom.L[i] + dom.s)} %</small></span></li>)}</ul>;
  const manque = (
    <div className="po-carte">
      <h2>{lu ? `Mesures incomplètes pour « ${nomR(rep, iRep)} »` : 'Parts minimales à corriger'}</h2>
      {lu && res.manquants?.length > 0 && <p>Il manque : essai{res.manquants.length > 1 ? 's' : ''} n°{res.manquants.join(', n°')}.</p>}
      {lu && res.illisibles?.length > 0 && <p>Valeur illisible : essai{res.illisibles.length > 1 ? 's' : ''} n°{res.illisibles.join(', n°')} (écrire seulement des nombres, sans unité).</p>}
      <button type="button" className="po-btn plein" onClick={() => aller(lu ? 1 : 0)}>{lu ? 'Saisir les mesures' : 'Revenir au mélange'}</button>
    </div>);
  const onglets = (V, actif, changer, nom) => <div className="po-sous" role="group" aria-label={nom}>{V.map(([c, a, q]) => <button key={c} type="button" aria-pressed={actif === c} onClick={() => { changer(c); setAide(false); }}><b>{a}</b><small>{q}</small></button>)}</div>;

  // ---------- 1. le mélange ----------
  const masse = nombre(plan.masse), pese = masse > 0;
  const vueMelange = (
    <>
      <div className="po-carte">
        <h2>Les constituants : ce que vous dosez <Info t="melange" /></h2>
        <p className="po-aide">Trois parts qui font toujours 100 %. Laissez la part minimale vide si un constituant peut être absent.</p>
        {plan.noms.map((n, i) => (
          <div className="pm-const" key={i}>
            <span className="po-lettre" style={{ background: COUL[i] }}>{L3[i]}</span>
            <label className="champ">Nom<input value={n} maxLength={60} placeholder={['ex. Cire', 'ex. Huile', 'ex. Beurre de karité'][i]} onChange={e => majListe('noms', i, e.target.value)} /></label>
            <label className="champ"><span>Part minimale (%)</span><input inputMode="decimal" value={plan.mins[i]} maxLength={10} placeholder="0" className={plan.mins[i].trim() && !(nombre(plan.mins[i]) >= 0 && nombre(plan.mins[i]) < 100) ? 'faux' : ''} onChange={e => majListe('mins', i, e.target.value)} /></label>
            <span className="po-plage" style={{ color: COUL[i] }}>{lu ? `${pc(lu.L[i])} à ${pc(lu.L[i] + lu.s)} %` : '…'}</span>
          </div>))}
        {!lu && <p className="po-alerte">Ces parts minimales ne conviennent pas : chacune est un nombre entre 0 et 100, et leur total doit rester inférieur à 100 %.</p>}
        {D.aDesMesures(plan) && !plan.exemple && <p className="po-aide">Vos mesures correspondent aux proportions du tableau ci-dessous. Si vous changez une part minimale, les mélanges changent : les mesures déjà faites ne conviennent plus.</p>}
      </div>
      <div className="po-carte">
        <h2>Les réponses : ce que vous mesurez <Info t="reponse" /></h2>
        {plan.reponses.map((r, i) => (
          <div className="po-rep" key={r.id}>
            <label className="champ">Grandeur<input value={r.nom} maxLength={60} placeholder={i === 0 ? 'ex. Dureté' : `Réponse ${i + 1}`} onChange={e => majRep(r.id, 'nom', e.target.value)} /></label>
            <label className="champ">Unité<input value={r.unite} maxLength={20} onChange={e => majRep(r.id, 'unite', e.target.value)} /></label>
            <button type="button" className="po-btn" style={{ padding: 0, justifyContent: 'center' }} aria-label={`Retirer ${nomR(r, i)}`} disabled={plan.reponses.length < 2}
              onClick={() => { if (!Object.values(plan.cases[r.id] || {}).some(v => v.trim()) || window.confirm('Retirer cette réponse et ses mesures ?')) maj(p => ({ reponses: p.reponses.filter(q => q.id !== r.id) })); }}><Pic n="x" t={18} /></button>
          </div>))}
        <button type="button" className="po-btn" disabled={plan.reponses.length >= 6} onClick={() => maj(p => ({ reponses: [...p.reponses, D.reponse()] }))}><Pic n="plus" />Ajouter une réponse</button>
      </div>
      <div className="po-carte">
        <h2>{plan.titre || 'Les mélanges à préparer'}</h2>
        <div className="pm-plans po-pas-imprimer" role="group" aria-label="Nombre d’essais">{[6, 7, 10].map(n => <button key={n} type="button" aria-pressed={plan.n === n} onClick={() => maj(() => ({ n }))}><b>{n} essais</b><small>{M.PLANS[n].texte}</small></button>)}</div>
        <p className="po-aide">{{ 6: 'Six essais suffisent pour calculer un modèle quadratique, mais pas pour le vérifier. Prévoyez un essai de contrôle, et refaites au moins deux essais.', 7: 'Le septième essai, au centre, aide à vérifier le modèle. Refaire un ou deux essais reste utile.', 10: 'Les trois essais intérieurs rendent la vérification plus solide.' }[plan.n]} Réalisez-les dans un ordre tiré au hasard.</p>
        <div className="po-cote">
          <div className="po-apercu"><Triangle noms={noms} dom={dom} essais={E} />{dom.s < 1 && <><Situation dom={dom} /><p className="po-aide">En orange : le triangle étudié, dans le triangle complet.</p></>}</div>
          <div>
            <div className="po-barre po-pas-imprimer"><label className="champ">Masse à préparer (g)<input inputMode="decimal" style={{ width: 130 }} value={plan.masse} maxLength={12} placeholder="ex. 50" onChange={e => maj(() => ({ masse: e.target.value }))} /></label><label className="champ" style={{ flex: '1 1 160px' }}>Nom du plan<input value={plan.titre} maxLength={100} onChange={e => maj(() => ({ titre: e.target.value }))} /></label></div>
            <div className="po-defile"><table>
              <thead><tr><th>essai</th><th>place</th>{L3.map((l, i) => <th key={l} style={{ color: COUL[i] }}>{l}{pese ? ' (% ; g)' : ' (%)'}</th>)}</tr></thead>
              <tbody>{E.map(e => <tr key={e.n}><td><b>{e.n}</b></td><td>{TYPES(e.z)}</td>{M.reel(e.z, dom).map((v, i) => <td key={i}>{pc(v)}{pese && <><br /><b>{masses(v * masse)} g</b></>}</td>)}</tr>)}</tbody>
            </table></div>
          </div>
        </div>
      </div>
    </>);

  // ---------- 2. les mesures ----------
  const multiples = plan.reponses.map((r, i) => ({ r, i })).filter(({ r }) => E.some(e => (lireMesures(plan.cases[r.id]?.[e.n]) || []).length > 1));
  const vueMesures = (
    <div className="po-carte">
      <h2>Vos mesures</h2>
      <p className="po-aide">Une valeur par case, ou plusieurs séparées par un point-virgule : <b>45,5 ; 47</b>. Un bloc copié depuis un tableur se colle d’un coup.</p>
      <div className="po-defile"><table>
        <thead><tr><th>essai</th>{L3.map((l, i) => <th key={l} style={{ color: COUL[i] }}>{l} (%)</th>)}{plan.reponses.map((r, i) => <th key={r.id}>{nomR(r, i)}{r.unite ? ` (${r.unite})` : ''}</th>)}</tr></thead>
        <tbody>{E.map((e, k) => <tr key={e.n}><td><b>{e.n}</b></td>{M.reel(e.z, dom).map((v, i) => <td key={i}>{pc(v)}</td>)}
          {plan.reponses.map((r, j) => { const v = plan.cases[r.id]?.[e.n] ?? ''; return <td key={r.id}><input value={v} maxLength={120} className={lireMesures(v) === undefined ? 'faux' : ''} aria-label={`${nomR(r, j)}, essai ${e.n}`} onChange={ev => maj(p => ({ cases: { ...p.cases, [r.id]: { ...p.cases[r.id], [e.n]: ev.target.value } } }))} onPaste={ev => coller(ev, k, j)} /></td>; })}</tr>)}</tbody>
      </table></div>
      {multiples.map(({ r, i }) => { const v = plan.refait?.[r.id]; return (
        <fieldset key={r.id} className={`po-origine${v == null ? ' attente' : ''}`}>
          <legend>{nomR(r, i)} : d’où viennent vos valeurs multiples ?</legend>
          <div>
            <button type="button" aria-pressed={v === true} onClick={() => majDico('refait', r.id, true)}><DessinOrigine refait /><b>L’essai a été refait</b><small>Nouvelles pesées, nouveau mélange, puis mesure.</small></button>
            <button type="button" aria-pressed={v === false} onClick={() => majDico('refait', r.id, false)}><DessinOrigine /><b>Le même échantillon</b><small>Un seul mélange, mesuré plusieurs fois.</small></button>
          </div>
          <p className={v == null ? 'po-alerte' : 'po-aide'}>{v == null ? 'Répondez pour que l’outil sache comment utiliser ces valeurs. En attendant, il garde seulement leur moyenne.'
            : v ? 'L’écart entre vos valeurs contient toute la dispersion, préparation comprise. Il sert à juger le modèle.'
              : 'L’écart entre vos valeurs ne montre que la dispersion de l’appareil. L’outil garde leur moyenne.'}</p>
        </fieldset>); })}
    </div>);

  // ---------- 3. le modèle ----------
  const ddlTexte = a => (a.ddl ? `${a.n} mesures, ${a.p} coefficients : ${a.ddl} degré${a.ddl > 1 ? 's' : ''} de liberté` : `${a.n} mesures, ${a.p} coefficients : aucun degré de liberté`);
  const choisir = () => {
    const L = M.DEGRES.map(d => modeles[d]).filter(Boolean);
    return (
      <div className="po-carte">
        <h3>Les modèles possibles pour « {nomR(rep, iRep)} »</h3>
        <div className="pm-modeles" role="group" aria-label="Choisir le modèle">{L.map(a => (
          <button key={a.degre} type="button" aria-pressed={a === A} onClick={() => majDico('modele', rep.id, a.degre)}>
            <b>{NOMS[a.degre]}</b>{a.degre === conseille && <span className="po-etat oui">conseillé ici</span>}<small>{IDEES[a.degre]}</small>
            {a.ddl > 0 ? <><dl><dt>R² ajusté</dt><dd>{a.r2aj == null ? '–' : fmt(a.r2aj, 3)}</dd><dt>Degrés de liberté</dt><dd>{a.ddl}</dd>{a.ajustement && <><dt>Test d’ajustement</dt><dd style={{ color: a.ajustement.p < 0.05 ? '#b91c1c' : '#166534' }}>{a.ajustement.p < 0.05 ? 'insuffisant' : 'convient'}</dd></>}</dl><div className="pm-jauge"><i style={{ width: `${Math.max(0, Math.min(1, a.r2aj ?? 0)) * 100}%` }} /></div></>
              : <small><b style={{ fontSize: 14, color: '#9a3412' }}>Aucun degré de liberté.</b> Il repasse par toutes les mesures : invérifiable.</small>}
          </button>))}</div>
        {plan.n === 6 && <p className="po-aide" style={{ marginTop: 8 }}>Le modèle cubique spécial demande au moins 7 essais.</p>}
        <p className="po-phrase">{modeles.lineaire.ajustement ? <>Le conseil retient le modèle le plus simple que vos essais refaits ne contredisent pas <Info t="ajustement" />.</> : <>Le conseil retient le meilleur R² ajusté <Info t="r2" /> parmi les modèles vérifiables et, à moins de 0,01 d’écart, le plus simple. Ce n’est qu’un indice : avec des essais refaits, l’outil ferait un vrai test.</>}</p>
        {alerteModele}
        {res.multiples > 0 && plan.refait?.[rep.id] == null && <p className="po-alerte">Vous avez plusieurs valeurs par essai. Dites d’abord d’où elles viennent, à l’étape « Les mesures ». <button type="button" className="po-lien" onClick={() => aller(1)}>Répondre</button></p>}
        <div className="po-calcul">
          <div style={{ fontSize: 17 }}><Equation A={A} dom={dom} /></div>
          <div className="po-aide">{dom.s < 1 ? <>Chaque <em>z</em> va de 0 (part minimale) à 1 (sommet). Exemple pour A : <em>z</em><sub>A</sub> = <span className="po-frac"><span><em>x</em><sub>A</sub> − {fmt(dom.L[0])}</span><span>{fmt(dom.s)}</span></span>.</> : <>Chaque <em>x</em> est une proportion entre 0 et 1.</>} Les trois premiers coefficients sont les réponses prévues aux sommets.</div>
        </div>
      </div>);
  };
  const verifier = () => (
    <div className="po-grille2">
      <div className="po-carte">
        <h3>Le modèle {NOMS[A.degre].toLowerCase()}</h3>
        <p className="po-phrase"><b>{ddlTexte(A)}.</b> <Info t="ddl" /></p>
        {A.ddl === 0 ? <p className="po-alerte">Le modèle repasse exactement par toutes les mesures : R² vaut 1, mais cela ne prouve rien. Choisissez un modèle plus simple, refaites des essais, ou faites un essai de contrôle.</p>
          : A.r2 == null ? <p className="po-alerte">Toutes vos mesures sont identiques : les R² ne se calculent pas.</p> : <>
          <div className="po-r2">{[['R²', A.r2, 'Ce que le modèle reproduit des essais.', 'Il monte toujours quand on ajoute un terme, même inutile.'], ['R² ajusté', A.r2aj, 'R² corrigé du nombre de termes.', 'À regarder pour comparer deux modèles.'], ['R² prévisionnel', A.r2pred, 'Ce que le modèle prévoit d’une mesure qu’il n’a pas vue.', A.r2pred == null ? 'Il faut au moins 2 degrés de liberté, et un modèle qui survit au retrait d’un essai.' : 'On retire une mesure, on recalcule, on la prévoit, chacune à son tour.']].map(([n, v, c, l]) => <div key={n}><small>{n}</small><b>{v == null ? '–' : fmt(v, 3)}</b><span>{c}</span><em>{l}</em></div>)}</div>
          {A.ddl === 1 && <p className="po-alerte">Un seul degré de liberté : la vérification reste très fragile, même avec un R² proche de 1.</p>}
          {A.r2pred != null && A.r2pred < 0 && <p className="po-alerte">R² prévisionnel négatif : pour un essai qu’il n’a pas vu, ce modèle prévoit moins bien que la simple moyenne.</p>}
        </>}
        {A.ajustement && <div className="po-calcul"><div><b>Test d’ajustement : {A.ajustement.p < 0.05 ? 'le modèle est insuffisant' : 'rien ne contredit le modèle'}</b> <Info t="ajustement" /></div>
          <div className="po-aide">Dispersion de vos essais refaits : écart-type {F(res.sPur)}{u}. {A.ajustement.p < 0.05 ? 'Les écarts au modèle sont trop grands pour s’expliquer par cette dispersion.' : 'Les écarts au modèle peuvent s’expliquer par cette dispersion.'} (F = {fmt(A.ajustement.F, 2)}, probabilité {A.ajustement.p < 0.001 ? 'inférieure à 0,001' : fmt(A.ajustement.p, 3)}, seuil 0,05.)</div></div>}
        {A.ddl > 0 && A.ddlModele === 0 && <p className="po-alerte">Ce modèle a autant de coefficients que de mélanges différents : il repasse par toutes les moyennes, et le test d’ajustement ne peut pas se faire. Seul un essai de contrôle peut le vérifier.</p>}
        {res.ddlPur > 0 && A.dispersion?.source !== 'refaits' && <p className="po-alerte">Vos essais refaits donnent la même valeur : ils ne mesurent aucune dispersion.</p>}
      </div>
      <div className="po-carte">
        <h3>Prévu et mesuré, essai par essai</h3>
        <PrevuMesure y={res.y} pred={A.pred} />
        <div className="po-defile"><table><thead><tr><th>essai</th><th>mesuré</th><th>prévu</th><th>écart</th></tr></thead>
          <tbody>{res.y.map((q, n) => <tr key={n}><td><b>{n + 1}</b></td><td>{F(q)}</td><td>{F(A.pred[n])}</td><td>{Math.abs(A.residus[n]) < 1e-9 * Math.max(1, Math.abs(q)) ? '0' : S(A.residus[n])}</td></tr>)}</tbody></table></div>
      </div>
    </div>);
  const ecritParts = q => M.reel(q, dom).map((v, i) => `${noms[i]} ${pc(v)} %`).join(' ; ');
  const ctl = plan.controle[rep.id], cy = nombre(ctl?.v ?? ''), cz = ctl?.z || zControle || (plan.n < 10 ? [2 / 3, 1 / 6, 1 / 6] : [0.5, 0.3, 0.2]), deja = q => E.find(e => Math.max(...e.z.map((v, i) => Math.abs(v - q[i]))) < 0.03);
  const verdict = (a, c) => { const y = nombre(c?.v ?? ''); if (!a || !Number.isFinite(y)) return null; const p = a.predire(c.z), m = a.margeEssai(c.z); return { y, p, m, ok: m == null ? null : Math.abs(y - p) <= m }; };
  const controle = () => {
    const v = verdict(A, ctl), q = cz, d = deja(q);
    const bouger = n => { setZControle(n); if (ctl) majDico('controle', rep.id, { ...ctl, z: n }); };
    return (
      <div className="po-grille2">
        <div className="po-carte"><Triangle noms={noms} dom={dom} essais={E} point={q} onPoint={bouger} /></div>
        <div className="po-carte">
          <h3>Le mélange de contrôle</h3>
          <Parts z={q} setZ={bouger} noms={noms} dom={dom} masse={masse} />
          <div className="po-barre">{M.essais(10).slice(7).map((e, i) => plan.n < 10 && <button key={e.n} type="button" className="po-btn" onClick={() => bouger(e.z)}>Point riche en {L3[i]}</button>)}</div>
          {d && <p className="po-alerte">Ce point est presque l’essai n°{d.n} : le modèle le connaît déjà. Choisissez-en un autre.</p>}
          <label className="champ">Valeur mesurée{u}<input inputMode="decimal" value={ctl?.v ?? ''} maxLength={20} onChange={e => majDico('controle', rep.id, { v: e.target.value, z: q })} /></label>
          {v ? <div className="po-calcul" aria-live="polite">
            <div>Mesuré {fmt(v.y)} ; prévu {F(v.p)} ; écart <b>{S(v.y - v.p)}{u}</b>.</div>
            <div>{v.ok == null ? 'Comparez cet écart à la dispersion de vos mesures. Avec des essais refaits, l’outil calcule la marge.'
              : v.ok ? <><b>Compatible avec le modèle</b> : l’écart reste sous ± {F(v.m)}{u}, la marge à 95 % pour un nouvel essai.{A.dispersion.ddl === 1 ? ' Cette marge est très large, faute de degrés de liberté : ce n’est pas une vraie confirmation.' : ''}</>
                : <><b>Le modèle est mis en défaut</b> : l’écart dépasse ± {F(v.m)}{u}, la marge à 95 % pour un nouvel essai.</>}</div>
          </div> : <p className="po-aide" style={{ marginTop: 8 }}>La prévision s’affiche après votre mesure, pour ne pas vous influencer.</p>}
        </div>
      </div>);
  };

  // ---------- 4. la carte ----------
  const ext = useMemo(() => (A ? M.etendue(A.predire) : null), [A]);
  const ecarts = A ? PAIRES.map(p => ({ p, v: A.coef.find(c => c.t.length === 2 && c.t[0] === p[0] && c.t[1] === p[1]) })).map(o => ({ ...o, e: o.v ? o.v.b / 4 : 0 })) : [];
  const [pi, pj] = paire || (ecarts.length ? ecarts.reduce((m, o) => (Math.abs(o.e) > Math.abs(m.e) ? o : m)).p : [0, 1]);
  const valeur = A?.predire(z), marge = A?.margeMoyenne(z);
  const lecture = () => {
    const ou = q => { const s = q.findIndex(v => v > 0.999); return s >= 0 ? `au sommet ${L3[s]} (${noms[s]} au maximum)` : `vers ${ecritParts(q)}`; };
    const f = ecarts.reduce((m, o) => (Math.abs(o.e) > Math.abs(m.e) ? o : m));
    return [`La réponse prévue est la plus grande ${ou(ext.zMax)} : ${F(ext.max)}${u}.`, `Elle est la plus petite ${ou(ext.zMin)} : ${F(ext.min)}${u}.`,
      A.degre === 'lineaire' ? 'Les lignes sont des droites parallèles : dans ce modèle, aucun constituant n’en influence un autre.'
        : `La paire qui s’écarte le plus de la moyenne est ${noms[f.p[0]]} et ${noms[f.p[1]]} : ${S(f.e)}${u} à mi-chemin.${f.v.significatif === false ? ' Mais cet écart ne se distingue pas de la dispersion.' : ''}`];
  };
  const carte = () => (
    <div className="po-grille2">
      <div className="po-carte">
        <div className="po-bascule" role="group" aria-label="Vue"><button type="button" aria-pressed={!relief} onClick={() => setRelief(false)}>Carte</button><button type="button" aria-pressed={relief} onClick={() => setRelief(true)}>En relief</button></div>
        {relief ? <Relief f={A.predire} noms={noms} essais={E} valeurs={res.y} unite={u} ecrit={F} />
          : <><Triangle noms={noms} dom={dom} f={A.predire} essais={E} point={z} onPoint={setZ} />
            <div className="pm-barre-couleur"><span>{F(ext.min)}</span><i style={{ background: `linear-gradient(90deg, ${[0, .33, .67, 1].map(teinte).join(',')})` }} /><span>{F(ext.max)}{u}</span></div></>}
      </div>
      <div className="po-carte pm-suit">
        <h3>Le mélange choisi</h3>
        <div aria-live="polite"><div className="po-grand">{F(valeur)}{u}{marge != null && A.dispersion.ddl > 1 && <span style={{ fontSize: 17, color: '#334155' }}> ± {F(marge)}</span>}</div>
          <div className="po-aide">{nomR(rep, iRep)}{marge != null && A.dispersion.ddl > 1 ? ' : valeur moyenne prévue, avec sa marge à 95 %.' : ' : valeur prévue par le modèle. Trop peu d’essais pour donner une marge utile.'}</div></div>
        <Parts z={z} setZ={setZ} noms={noms} dom={dom} masse={masse} />
        {alerteModele}
        <button type="button" className="po-btn" aria-expanded={aide} onClick={() => setAide(!aide)}><Pic n="bulb" />{aide ? 'Masquer l’aide à la lecture' : 'M’aider à lire la carte'}</button>
        {aide && <div className="po-lecture"><div><p><b>Essayez d’abord avec vos mots, puis comparez :</b></p><ul>{lecture().map(l => <li key={l}>{l}</li>)}</ul></div></div>}
      </div>
    </div>);
  const unSeul = () => (
    <>
      <div className="po-etudier pm-etude" role="group" aria-label="Constituant étudié"><p>J’augmente la part de :</p><div>{noms.map((n, i) => <button key={i} type="button" style={{ '--teinte': COUL[i] }} aria-pressed={un === i} onClick={() => setUn(i)}><b>{L3[i]}</b><span>{n}</span></button>)}</div></div>
      <div className="po-grille2">
        <div className="po-carte">
          <h3>{nomR(rep, iRep)} selon la part de {noms[un]}</h3>
          <Profils f={A.predire} noms={noms} i={un} t={t} unite={u} />
          <label className="champ">Part de {noms[un]} : {pc(dom.L[un] + dom.s * t)} %<input type="range" min="0" max="1" step="0.01" value={t} onChange={e => setT(Number(e.target.value))} /></label>
          <p className="po-phrase" aria-live="polite">Réponse prévue : <b>{F(A.predire(M.parcours(un, t)))}{u}</b>.</p>
          {alerteModele}
        </div>
        <div className="po-carte"><Triangle noms={noms} dom={dom} f={A.predire} point={M.parcours(un, t)} chemin={[M.parcours(un, 0), M.parcours(un, 1)]} /><p className="po-aide">Le trajet en pointillés : {noms[un]} augmente, les deux autres se partagent le reste à égalité{dom.s < 1 ? ' entre leurs minimums et leurs maximums' : ''}.</p></div>
      </div>
    </>);
  const deux = () => {
    const o = ecarts.find(q => q.p[0] === pi && q.p[1] === pj), k = 3 - pi - pj;
    const surLeCote = E.filter(e => e.z[k] === 0).map(e => ({ u: e.z[pj], v: res.y[E.indexOf(e)] }));
    return (
      <>
        <div className="po-etudier pm-etude" role="group" aria-label="Paire étudiée"><p>Je passe de l’un à l’autre :</p><div>{PAIRES.map(p => <button key={p.join()} type="button" aria-pressed={p[0] === pi && p[1] === pj} onClick={() => setPaire(p)}><b>{L3[p[0]]}{L3[p[1]]}</b><span>{noms[p[0]]} et {noms[p[1]]}</span></button>)}</div></div>
        <div className="po-grille2">
          <div className="po-carte">
            <h3>De {noms[pi]} à {noms[pj]}</h3>
            <Paire f={A.predire} i={pi} j={pj} noms={noms} unite={u} points={surLeCote} ecrit={F} />
            <p className="po-aide">Tirets : la moyenne attendue sans interaction. Trait plein : le modèle. Points orange : vos mesures. {noms[k][0].toUpperCase() + noms[k].slice(1)} reste à {pc(dom.L[k])} %.</p>
          </div>
          <div className="po-carte">
            {A.degre === 'lineaire' ? <><h3>Le modèle linéaire ne voit pas les interactions</h3><p>Il suppose que chaque mélange donne la moyenne des constituants. Regardez si le point orange du milieu s’écarte des tirets : si oui, essayez le modèle quadratique.</p><button type="button" className="po-btn" onClick={() => { setVue3('choisir'); aller(2); }}>Changer de modèle</button></>
              : <><h3>À mi-chemin : {S(o.e)}{u}</h3>
                <p className="po-phrase">Moitié-moitié, le modèle prévoit une réponse {o.e > 0 ? 'plus grande' : 'plus petite'} que la moyenne des deux bouts.</p>
                {o.v.significatif == null ? <p className="po-alerte">Rien ne mesure ici la dispersion : on ne peut pas dire si cet écart est réel. Refaites quelques essais.</p>
                  : o.v.significatif ? <p><span className="po-etat oui" style={{ marginLeft: 0 }}>interaction significative</span> L’écart dépasse sa marge de ± {F(o.v.demi / 4)}{u} (risque de 5 %).</p>
                    : <p><span className="po-etat" style={{ marginLeft: 0 }}>non démontrée</span> L’écart reste sous sa marge de ± {F(o.v.demi / 4)}{u} (risque de 5 %). Cela ne prouve pas qu’il est nul{A.dispersion.ddl === 1 ? ' : avec un seul degré de liberté, la marge est énorme. Refaites quelques essais' : ''}.</p>}
                <p className="po-aide">Cet écart est le quart du coefficient {signe(o.v.b)} du terme {L3[pi]}{L3[pj]} : au milieu, les deux parts valent <span className="po-frac"><span>1</span><span>2</span></span>, et leur produit <span className="po-frac"><span>1</span><span>4</span></span>.</p>
              </>}
            {alerteModele}
          </div>
        </div>
      </>);
  };

  // ---------- 5. la formule ----------
  const prevues = q => objectifs.map(o => `${nomR(o.r, o.i)} ${ecrire(o.r)(o.A.predire(q))}${unite(o.r)}`).join(' ; ');
  const fragiles = objectifs.filter(o => o.A.ddl === 0 || (o.A.r2aj ?? 1) < 0.5 || o.A.ajustement?.p < 0.05);
  const vueFormule = () => {
    const limites = objectifs.flatMap(o => [['mini', '≥'], ['maxi', '≤']].filter(([c]) => Number.isFinite(o[c])).map(([c, s]) => ({ f: o.A.predire, niveau: o[c], coul: LIM[o.i % LIM.length], texte: `${objectifs.length > 1 ? `${nomR(o.r, o.i).slice(0, 14)} ` : ''}${s} ${fmt(o[c])}` })));
    const x = choix?.possible ? M.reel(choix.meilleur, dom) : null, d = choix?.possible && deja(choix.meilleur);
    return (
      <>
        <div className="po-carte">
          <h3>Le cahier des charges</h3>
          {plan.reponses.map((r, i) => { const a = tout[r.id].A, e = a && M.etendue(a.predire); return (
            <div key={r.id} className="pm-limites"><b style={{ color: LIM[i % LIM.length] }}>{nomR(r, i)}{r.unite ? ` (${r.unite})` : ''}<small>{a ? `prévue entre ${ecrire(r)(e.min)} et ${ecrire(r)(e.max)}` : 'mesures incomplètes : non prise en compte'}</small></b>
              {[['mini', 'au moins'], ['maxi', 'au plus']].map(([c, l]) => <label key={c} className="champ">{l}<input inputMode="decimal" value={r[c]} maxLength={16} placeholder="pas de limite" aria-label={`${nomR(r, i)}, ${l}`} className={r[c].trim() && !Number.isFinite(nombre(r[c])) ? 'faux' : ''} onChange={ev => majRep(r.id, c, ev.target.value)} /></label>)}</div>); })}
          {objectifs.some(o => o.mini > o.maxi) && <p className="po-alerte">Une limite « au moins » dépasse la limite « au plus » : aucune formule ne peut convenir.</p>}
        </div>
        {choix && <>
          {choix.possible ? <section className="po-vedette">
            <div className="po-vedette-note"><Verre x={x} /></div>
            <div style={{ minWidth: 0 }}>
              <p className="po-surtitre">D’après vos modèles et vos limites</p><h3>La formule à retenir</h3>
              <ul>{x.map((v, i) => <li key={i}><b>{L3[i]}</b><span>{noms[i]}<strong>{pc(v)} %{pese ? `, soit ${masses(v * masse)} g` : ''}</strong></span></li>)}</ul>
              <p>Réponses prévues : <b>{prevues(choix.meilleur)}</b>.</p>
              <p>{d ? `C’est presque l’essai n°${d.n}, déjà réalisé dans votre plan.` : 'Vous ne l’avez pas encore réalisée : préparez-la pour confirmer la prévision.'} C’est, d’après vos modèles, l’un des mélanges les plus éloignés de vos limites, pour garder de la marge.</p>
              <button type="button" className="po-btn clair" onClick={() => { setZ(choix.meilleur); setVue4('carte'); setRelief(false); aller(3); }}>La voir sur la carte</button>
            </div>
          </section> : <p className="po-alerte"><b>Aucun mélange ne respecte toutes vos limites</b>, d’après vos modèles. Assouplissez une limite, ou étudiez d’autres proportions.</p>}
          {fragiles.length > 0 && <p className="po-alerte">Modèle à ne pas croire sur parole pour : {fragiles.map(o => nomR(o.r, o.i)).join(', ')}. Revoyez l’étape « Le modèle » et faites un essai de contrôle avant de conclure.</p>}
          <div className="po-grille2">
            <div className="po-carte"><Triangle noms={noms} dom={dom} zone={choix.respecte} limites={limites} point={z} onPoint={setZ} essais={E} alt="Triangle de mélange : zone verte où le cahier des charges est respecté" />
              <p className="pm-legende"><span><i style={{ background: '#8fdcaa' }} />respecte toutes les limites</span><span><i style={{ background: '#e6ebf2' }} />ne convient pas</span></p></div>
            <div className="po-carte pm-suit">
              <h3>Essayez un autre mélange</h3>
              <p className="po-phrase" aria-live="polite"><span className={`po-etat ${choix.respecte(z) ? 'oui' : ''}`} style={{ marginLeft: 0 }}>{choix.respecte(z) ? 'convient' : 'ne convient pas'}</span> {prevues(z)}</p>
              <Parts z={z} setZ={setZ} noms={noms} dom={dom} masse={masse} />
              <p className="po-aide">{choix.possible ? `La zone verte couvre ${fmt(100 * choix.part, 0)} % du triangle. ` : ''}Ce sont des prévisions : près du bord, un essai réel peut sortir des limites.</p>
            </div>
          </div>
        </>}
      </>);
  };

  if (vue === 'accueil' || vue === 'decouverte') {
    const ex = (p, e = 0) => () => ouvrir(p(), e);
    return (
      <div className="po sans-zoom">
        {message && <p className="po-alerte" role="status">{message}</p>}
        {vue === 'decouverte' ? <Decouverte fermer={accueil} voirExemple={ex(D.planCocktail, 3)} creer={creer} />
          : <Accueil reprise={garde} reprendre={() => { const g = D.planGarde(); ouvrir(g || D.planVide(), g && D.aDesMesures(g) ? 1 : 0); }} decouvrir={() => setVue('decouverte')} creer={creer} exemples={[
            { n: 7, niveau: 'Pour débuter · 7 essais', titre: 'Le cocktail de jus', texte: 'Trois jus, une note, des essais refaits. Valeurs inventées.', ouvrir: ex(D.planCocktail) },
            { n: 7, niveau: 'Niveau BTS · 7 essais', titre: 'Le rouge à lèvres', texte: 'Deux cires, une huile, des parts minimales. Données d’un TP.', ouvrir: ex(D.planRouge) },
            { n: 6, niveau: 'Aller plus loin · 6 essais refaits', titre: 'Le fil textile', texte: 'Trois polymères : lequel rend le fil plus extensible ? Données publiées.', ouvrir: ex(D.planFil) },
          ]} />}
      </div>);
  }
  if (vue === 'rapport') {
    const reponses = plan.reponses.map((r, i) => ({ id: r.id, code: `Y${plan.reponses.length > 1 ? i + 1 : ''}`, nom: nomR(r, i), unite: unite(r), A: lu ? tout[r.id].A : null, y: tout[r.id].res.y }));
    const v = verdict(A, ctl);
    return (
      <div className="po sans-zoom">
        <Rapport titre={plan.titre} noms={noms} dom={dom} essais={E} reponses={reponses} detail={reponses[iRep]}
          controle={v && `${ecritParts(ctl.z)}. Mesuré ${fmt(cy)}, prévu ${F(v.p)}${v.m != null ? ` ± ${F(v.m)}` : ''}${u}.`}
          formule={choix?.possible ? { parts: ecritParts(choix.meilleur), prevues: prevues(choix.meilleur) } : null}
          notes={plan.notes || {}} ecrire={(c, t2) => maj(p => ({ notes: { ...p.notes, [c]: t2 } }))} choisirReponse={c => setIdRep(reponses.find(r => r.code === c).id)} retour={() => { setVue('travail'); window.scrollTo({ top: 0 }); }} />
      </div>);
  }
  const rapport = () => { setVue('rapport'); window.scrollTo({ top: 0 }); };
  return (
    <div className="po sans-zoom">
      <div className="po-barre">
        <button type="button" className="po-btn" onClick={accueil}><Pic n="home" />Accueil</button><span style={{ flex: 1 }} />
        <button type="button" className="po-btn" onClick={partager}><Pic n="link" />Copier le lien</button>
        <button type="button" className="po-btn" onClick={exporter}><Pic n="download" />Tableur (CSV)</button>
        <button type="button" className="po-btn" onClick={() => window.print()}><Pic n="printer" />Imprimer</button>
        <button type="button" className="po-btn plein" onClick={rapport}><Pic n="pencil" />Compte rendu</button>
      </div>
      {plan.exemple && <div className="po-bandeau"><span><b>Exemple : {plan.titre}.</b> Vous pouvez tout essayer, votre travail n’est pas touché.</span><button type="button" className="po-btn" onClick={creer}>Créer mon plan</button></div>}
      {message && <p className="po-alerte" role="status">{message}</p>}
      <nav className="po-etapes" aria-label="Étapes">{ETAPES.map((e, i) => <button key={e} type="button" aria-current={etape === i ? 'step' : undefined} onClick={() => aller(i)}><span>{i + 1}</span><em>{e}</em></button>)}</nav>
      {etape === 2 && A && onglets(VUES3, vue3, setVue3, 'Les étapes du modèle')}
      {etape === 3 && A && onglets(VUES4, vue4, setVue4, 'Ce que vous regardez')}
      <Guide etape={etape + 1} {...GUIDES[etape]} />
      {etape === 0 && vueMelange}
      {etape === 1 && vueMesures}
      {(etape === 2 || etape === 3) && <>{choixReponse}{(etape === 2 || vue4 === 'carte') && rappel}{!A ? manque : etape === 2 ? { choisir, verifier, controle }[vue3]() : { carte, un: unSeul, deux }[vue4]()}</>}
      {etape === 4 && (lu && complets ? vueFormule() : manque)}
      <div className="po-barre" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="po-btn" onClick={() => avancer(-1)}>{etape ? 'Précédent' : 'Retour à l’accueil'}</button>
        {etape === 4 ? <button type="button" className="po-btn plein" onClick={rapport}>Faire mon compte rendu</button> : <button type="button" className="po-btn plein" onClick={() => avancer(1)}>{suivante ? `Suite : ${suivante[1].toLowerCase()}` : `Étape suivante : ${ETAPES[etape + 1].toLowerCase()}`}</button>}
      </div>
    </div>);
}
