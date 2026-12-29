// La séance en cours : le téléphone du professeur lit les cartes et répond à la question ouverte au tableau.
import { useState, useEffect, useRef, useCallback } from 'react';
import { LecteurCartes } from './LecteurCartes';
import { Barres, Grille } from './Tableaux';
import { ouvrirSeance } from './seanceCartes';
import { Telecommande } from './Telecommande';
import { LETTRES } from './lettres';

export function Seance({ code, nombre, onQuitter }) {
  const [seance] = useState(() => ouvrirSeance(code));
  const [installees, setInstallees] = useState(0), [etat, setEtat] = useState(undefined), [erreur, setErreur] = useState('');
  const [vues, setVues] = useState({ question: null, reponses: {} }), [envoyees, setEnvoyees] = useState({ question: null, reponses: {} });
  const envoi = useRef(false), relire = useRef(null);

  useEffect(() => {
    let vivant = true;
    seance.installer(nombre, n => vivant && setInstallees(n)).then(() => vivant && setInstallees(nombre)).catch(e => vivant && setErreur(e.message));
    return () => { vivant = false; };
  }, [seance, nombre]);

  useEffect(() => {
    let vivant = true, t = null;
    const tour = async () => {
      try { if (!document.hidden) { const e = await seance.etat(); if (vivant && e) { setEtat(e); setErreur(''); } } }
      catch (e) { if (vivant) setErreur(e.message); }
      if (vivant) { clearTimeout(t); t = setTimeout(tour, 2000); }
    };
    relire.current = tour;   // après une action depuis le téléphone, sans attendre le prochain tour
    tour();
    return () => { vivant = false; clearTimeout(t); };
  }, [seance]);

  const q = etat?.question;
  const ouverte = q?.etat === 'ouverte' && q.type === 'qcm';
  const nbChoix = q?.type === 'qcm' ? Math.min(4, q.choix.length) : 4;
  const idQ = q?.id ?? null;
  const reponses = vues.question === idQ ? vues.reponses : {};
  const parties = envoyees.question === idQ ? envoyees.reponses : {};

  // On ne lit que pendant que la question est ouverte : une carte levée avant ou après ne compte pas
  const lire = useCallback(cartes => {
    if (!ouverte) return;
    setVues(v => {
      const avant = v.question === idQ ? v.reponses : {};
      const utiles = cartes.filter(c => c.lettre < nbChoix && c.numero <= 80 && avant[c.numero] !== c.lettre);
      if (!utiles.length) return v;
      const n = { ...avant }; for (const c of utiles) n[c.numero] = c.lettre;
      return { question: idQ, reponses: n };
    });
  }, [ouverte, idQ, nbChoix]);

  // Envoi, une carte à la fois, de ce qui a changé ; un échec est retenté au tour suivant
  const [relance, setRelance] = useState(0);
  useEffect(() => {
    if (!ouverte || envoi.current) return;
    const n = Object.keys(vues.question === idQ ? vues.reponses : {}).find(k => vues.reponses[k] !== (envoyees.question === idQ ? envoyees.reponses[k] : undefined));
    if (!n) return;
    const lettre = vues.reponses[n];
    envoi.current = true;
    (async () => {
      try {
        if (!seance.places()[n]) await seance.installer(Number(n));
        await seance.envoyer(n, idQ, lettre);
        setEnvoyees(e => ({ question: idQ, reponses: { ...(e.question === idQ ? e.reponses : {}), [n]: lettre } }));
        setErreur('');
      } catch (e) {
        setErreur(e.message);
        if (/expiré/.test(e.message)) seance.oublier(n);
        await new Promise(r => setTimeout(r, 1500));
      }
      envoi.current = false; setRelance(x => x + 1);
    })();
  }, [seance, ouverte, idQ, vues, envoyees, relance]);

  const recues = Object.keys(parties).length;
  useEffect(() => { if (recues) navigator.vibrate?.(30); }, [recues]);
  const places = seance.places();
  const decalees = Object.entries(places).filter(([n, p]) => Number(n) !== p.numero);
  const attente = Object.fromEntries(Object.entries(reponses).filter(([n, l]) => parties[n] !== l).map(([n]) => [n, true]));
  const [titre, detail] = etat === undefined ? ['Connexion à la séance…', '']
    : etat.seance === false ? ['La séance est terminée', '']
    : !q ? ['En attente de la première question', 'Ouvrez-la ici ou depuis le tableau.']
    : q.type !== 'qcm' ? ['Question à réponse numérique', 'Les cartes ne servent que pour les QCM : passez à la question suivante.']
    : q.etat !== 'ouverte' ? ['Question fermée', 'Les cartes seront lues à la prochaine question.']
    : ['Question ouverte : balayez la classe', q.choix.length > 4 ? `Cette question a ${q.choix.length} propositions : les cartes ne vont que jusqu’à D.` : ''];

  return (
    <>
      <div className="entete"><h2>{titre}</h2><button type="button" onClick={onQuitter}>Quitter</button></div>
      {detail && <p className="note">{detail}</p>}
      {installees < nombre && !erreur && <p className="note" role="status">Installation des cartes : {installees} / {nombre}</p>}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      {decalees.length > 0 && <p className="note">Des élèves avaient déjà rejoint : au tableau, {decalees.slice(0, 3).map(([n, p]) => `la carte ${n} s’appelle « Élève ${p.numero} »`).join(', ')}{decalees.length > 3 ? '…' : '.'}</p>}
      <Telecommande code={code} onChange={() => relire.current?.()} />
      <LecteurCartes onLecture={lire} compteur={ouverte ? `${recues} / ${nombre}` : 'Question non ouverte'} />
      {q?.type === 'qcm' && (
        <>
          <h2>{recues} réponse{recues > 1 ? 's' : ''} envoyée{recues > 1 ? 's' : ''} sur {nombre}</h2>
          <Barres reponses={reponses} nb={nbChoix} />
          <Grille nombre={Math.max(nombre, ...Object.keys(reponses).map(Number))} reponses={reponses} attente={attente} />
          <details><summary>Relire la question</summary><p>{q.enonce}</p><ol type="A">{q.choix.map((c, i) => <li key={i}>{c}</li>)}</ol><p className="note">{LETTRES.slice(0, nbChoix).join(', ')} : la lettre tenue en haut.</p></details>
        </>)}
    </>);
}
