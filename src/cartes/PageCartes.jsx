import { useState, useEffect } from 'react';
import { Essai } from './Essai';
import { Seance } from './Seance';
import { Planches, Carte } from './CarteImprimee';
import { NB_CARTES_MAX } from './detecter';

const memo = (cle, defaut) => { try { return Number(localStorage.getItem(cle)) || defaut; } catch { return defaut; } };

export function PageCartes() {
  const codeUrl = (new URLSearchParams(window.location.search).get('code') || '').replace(/\D/g, '').slice(0, 6);
  const [ecran, setEcran] = useState(() => (new URLSearchParams(window.location.search).has('imprimer') ? 'imprimer' : 'accueil')), [code, setCode] = useState(codeUrl), [nombre, setNombre] = useState(() => memo('cartes-nombre', 30));
  const [grandes, setGrandes] = useState(false);
  useEffect(() => { try { localStorage.setItem('cartes-nombre', nombre); } catch { /* sans mémoire */ } }, [nombre]);
  const choixNombre = (
    <label>Nombre de cartes distribuées
      <select value={nombre} onChange={e => setNombre(Number(e.target.value))}>{Array.from({ length: NB_CARTES_MAX }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
    </label>);
  if (ecran === 'imprimer') {
    return (
      <>
        <div className="barre-impression"><button type="button" onClick={() => setEcran('accueil')}>Retour</button>{choixNombre}<label>Taille<select value={grandes ? 'g' : 'n'} onChange={e => setGrandes(e.target.value === 'g')}><option value="n">2 cartes par feuille (salle ordinaire)</option><option value="g">1 carte par feuille (grande salle)</option></select></label><button type="button" className="plein" onClick={() => window.print()}>Imprimer</button></div>
        <div className="planches"><Planches nombre={nombre} grandes={grandes} /></div>
      </>);
  }
  return (
    <main>
      <h1>Voter avec des cartes</h1>
      {ecran === 'accueil' && (
        <>
          <p>Chaque élève tient une carte imprimée et place en haut la lettre de sa réponse. Vous balayez la classe avec ce téléphone. Les images restent sur le téléphone.</p>
          <div className="exemple"><Carte numero={1} /></div>
          <section>
            <h2>Pendant une séance de questions en direct</h2>
            {choixNombre}
            <label>Code de la séance<input inputMode="numeric" autoComplete="off" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6 chiffres" /></label>
            <button type="button" className="plein" disabled={code.length !== 6} onClick={() => setEcran('seance')}>Commencer</button>
          </section>
          <section>
            <h2>Avant la classe</h2>
            <div className="boutons"><button type="button" onClick={() => setEcran('imprimer')}>Imprimer les cartes</button><button type="button" onClick={() => setEcran('essai')}>Essayer sans séance</button></div>
          </section>
        </>)}
      {ecran === 'essai' && <><div className="entete"><h2>Essai : rien n’est envoyé</h2><button type="button" onClick={() => setEcran('accueil')}>Retour</button></div><Essai nombre={nombre} /></>}
      {ecran === 'seance' && <Seance code={code} nombre={nombre} onQuitter={() => setEcran('accueil')} />}
    </main>);
}
