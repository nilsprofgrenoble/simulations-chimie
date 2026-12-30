// Voter avec des cartes à « Avant », « Après » et « Selon vous » : le professeur avance d'étape en étape, balaie à chaque fois,
// et la réponse d'une carte part quand toutes ses étapes sont lues.
import { useState, useEffect, useRef, useCallback } from 'react';
import { LecteurCartes } from './LecteurCartes';
import { Barres, Grille } from './Tableaux';
import { complet } from './activitesCartes';
import { LETTRES, COULEURS } from './lettres';

export function SeanceActivite({ seance, pari, act }) {
  const cle = `cartes-votes-${pari.id}`;   // les votes survivent à un rechargement de la page
  const [etape, setEtape] = useState(0), [votes, setVotes] = useState(() => { try { return JSON.parse(localStorage.getItem(cle)) || {}; } catch { return {}; } }), [parties, setParties] = useState({}), [erreur, setErreur] = useState(''), [relance, setRelance] = useState(0);
  const [balaie, setBalaie] = useState(true);   // à chaque changement d'étape, la lecture s'arrête : les cartes montrent encore l'ancienne lettre
  const envoi = useRef(false);
  useEffect(() => { try { localStorage.setItem(cle, JSON.stringify(votes)); } catch { /* sans mémoire */ } }, [cle, votes]);
  const aller = k => { setEtape(k); setBalaie(false); };
  const ouverte = pari.etat === 'ouvert', e = act.etapes[etape], nb = e.choix.length;

  const lire = useCallback(cartes => {
    if (!ouverte) return;
    setVotes(v => {
      const utiles = cartes.filter(c => c.lettre < nb && v[c.numero]?.[etape] !== c.lettre);
      if (!utiles.length) return v;
      const n = { ...v };
      for (const c of utiles) { const l = [...(n[c.numero] || [])]; l[etape] = c.lettre; n[c.numero] = l; }
      return n;
    });
  }, [ouverte, etape, nb]);

  useEffect(() => {
    if (!ouverte || envoi.current) return;
    const n = Object.keys(votes).find(k => complet(act, votes[k]) && parties[k] !== votes[k].join());
    if (!n) return;
    const lettres = votes[n];
    envoi.current = true;
    (async () => {
      try {
        if (!seance.places()[n]) await seance.ajouter(n);
        await seance.envoyerActivite(n, pari.id, act.coder(lettres));
        setParties(p => ({ ...p, [n]: lettres.join() })); setErreur(''); navigator.vibrate?.(30);
      } catch (x) {
        setErreur(x.message);
        if (/expiré/.test(x.message)) seance.oublier(n);
        await new Promise(r => setTimeout(r, 1500));
      }
      envoi.current = false; setRelance(x => x + 1);
    })();
  }, [seance, pari.id, act, ouverte, votes, parties, relance]);

  const reponses = Object.fromEntries(Object.entries(votes).filter(([, l]) => l[etape] != null).map(([n, l]) => [n, l[etape]]));
  const lues = Object.keys(reponses).length, envoyees = Object.keys(parties).length;
  const numeros = [...new Set([...Object.keys(seance.places()), ...Object.keys(votes)].map(Number))].sort((a, b) => a - b);
  return (
    <div data-activite-cartes>
      {!ouverte && <p className="note">La question est fermée au tableau.</p>}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <section className="etape">
        <p className="note">{act.nom} · étape {etape + 1} sur {act.etapes.length}</p>
        <h2>{e.titre}</h2>
        <p>{e.texte}</p>
        <ul>{e.choix.map((c, i) => <li key={i}><b style={{ background: COULEURS[i] }}>{LETTRES[i]}</b>{c}</li>)}</ul>
        <div className="boutons">
          <button type="button" disabled={!etape} onClick={() => aller(etape - 1)}>Étape précédente</button>
          <button type="button" data-etape-suivante className="plein" disabled={etape === act.etapes.length - 1} onClick={() => aller(etape + 1)}>Étape suivante</button>
        </div>
      </section>
      {balaie ? <LecteurCartes demarrer onLecture={lire} compteur={ouverte ? `${lues} carte${lues > 1 ? 's' : ''}` : 'Question fermée'} />
        : <div className="pause" data-pause><p><b>Demandez aux élèves de tourner leur carte pour cette étape.</b></p><button type="button" data-balayer className="plein" onClick={() => setBalaie(true)}>Les cartes sont prêtes : balayer</button></div>}
      <h2>{envoyees} réponse{envoyees > 1 ? 's' : ''} complète{envoyees > 1 ? 's' : ''} envoyée{envoyees > 1 ? 's' : ''}</h2>
      {numeros.length > envoyees && <p className="note" data-manquantes>Une carte compte quand elle a voté à toutes les étapes. À cette étape, il manque : {numeros.filter(n => votes[n]?.[etape] == null).join(', ') || 'personne'}.</p>}
      <Barres reponses={reponses} nb={nb} />
      <Grille numeros={numeros} reponses={reponses} />
    </div>);
}
