// Piloter la séance depuis le téléphone, pour ne pas retourner à l'ordinateur entre deux questions.
// Il faut le compte enseignant : seules les règles de la base (supabase/51) autorisent à ouvrir ou fermer une question.
import { useState, useEffect, useCallback } from 'react';
import { connexion, deconnexion, restaurer, useSession, estProf, rest } from '../serveur';
import { questionsDe, majQuestion } from '../simulations/direct';
import { prochaineAction } from './telecommande';

export function Telecommande({ code, onChange }) {
  const session = useSession();
  const [identifiant, setIdentifiant] = useState(''), [motDePasse, setMotDePasse] = useState(''), [rester, setRester] = useState(true);
  const [questions, setQuestions] = useState(null), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false);
  const prof = estProf(session);
  useEffect(() => { restaurer(); }, []);

  const lire = useCallback(async () => {
    const [s] = await rest(`direct_seances?select=id&code=eq.${code}&active=eq.true`);
    if (!s) { setQuestions([]); return []; }
    const qs = await questionsDe(s.id);
    setQuestions(qs); return qs;
  }, [code]);
  useEffect(() => {
    if (!prof) return undefined;
    let vivant = true, t = null;
    const tour = async () => {
      try { if (!document.hidden) await lire(); } catch (e) { if (vivant) setErreur(e.message); }
      if (vivant) t = setTimeout(tour, 3000);
    };
    tour();
    return () => { vivant = false; clearTimeout(t); };
  }, [prof, lire]);

  const faire = async ({ id, etat }) => {
    setOccupe(true); setErreur('');
    try {
      const fraiches = await lire();   // le tableau a pu avancer entre-temps
      if (etat === 'ouverte') for (const q of fraiches.filter(q => q.etat === 'ouverte' && q.id !== id)) await majQuestion(q.id, { etat: 'fermee' });
      await majQuestion(id, { etat });
      await lire(); onChange?.();
    } catch (e) { setErreur(e.message); }
    setOccupe(false);
  };
  const entrer = async e => {
    e.preventDefault(); setOccupe(true); setErreur('');
    try { await connexion(identifiant, motDePasse, rester); setMotDePasse(''); } catch (x) { setErreur(x.message); }
    setOccupe(false);
  };

  if (!prof) {
    return (
      <details className="pilote">
        <summary>Piloter les questions depuis ce téléphone</summary>
        <form onSubmit={entrer}>
          <p className="note">Connectez-vous avec votre compte enseignant. Sinon, pilotez depuis le tableau comme d’habitude.</p>
          <label>Identifiant ou adresse<input value={identifiant} onChange={e => setIdentifiant(e.target.value)} autoComplete="username" autoCapitalize="none" /></label>
          <label>Mot de passe<input type="password" value={motDePasse} onChange={e => setMotDePasse(e.target.value)} autoComplete="current-password" /></label>
          <label className="coche"><input type="checkbox" checked={rester} onChange={e => setRester(e.target.checked)} />Rester connecté sur ce téléphone</label>
          <button type="submit" className="plein" disabled={occupe || !identifiant || !motDePasse}>Se connecter</button>
          {session && <p className="erreur">Ce compte n’est pas un compte enseignant.</p>}
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
        </form>
      </details>);
  }
  const a = questions && prochaineAction(questions);
  return (
    <div className="pilote barre">
      {questions && !questions.length && <p className="note">Cette séance n’est pas à votre nom, ou elle n’a pas de question à piloter.</p>}
      {a && <>
        <b>Q. {a.rang} / {questions.length}</b>
        <div className="boutons">{a.etapes.map(e => <button key={e.lib} type="button" className={e.discret ? '' : 'plein'} disabled={occupe} onClick={() => faire(e)}>{e.lib}</button>)}</div>
        {!a.etapes.length && <p className="note">Dernière question corrigée : terminez la séance au tableau.</p>}
      </>}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <button type="button" className="lien" onClick={deconnexion}>Se déconnecter</button>
    </div>);
}
