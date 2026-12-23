import { useState, useSyncExternalStore } from 'react';
import { lire, ecrire, abonner } from '../demarrageClasse';
import { Pic } from '../Pictos';
import { KIT, styleBouton } from '../commun';
import { useCarnet, prenomDe } from '../carnetEleves';
import CarnetPrenoms from './CarnetPrenoms';

// Encadré « Trois pas pour démarrer » (mémoire : ../demarrageClasse.js)
export function DemarrageClasse({ classe, eleves, directFait, onDirect, onEleves }) {
  const etat = useSyncExternalStore(abonner, lire)[classe.id];
  const carnet = useCarnet(), [noms, setNoms] = useState(false);
  if (!etat || etat.ferme) return null;
  const faitNoms = eleves.some(e => prenomDe(carnet, e.identifiant)), faitFiches = !!etat.fiches;
  if (faitNoms && faitFiches && directFait && !noms) return null;
  const pas = [
    { cle: 'noms', fait: faitNoms, titre: 'Mettre les prénoms sur les identifiants', aide: 'Vous retrouverez vos élèves par leur prénom. Les prénoms restent sur cet ordinateur.',
      actions: [[faitNoms ? 'Modifier' : 'Noter les prénoms', () => setNoms(true)]] },
    { cle: 'fiches', fait: faitFiches, titre: 'Distribuer les fiches de connexion', aide: faitFiches ? '' : 'Les mots de passe ne s’affichent qu’une fois. S’il en manque, l’onglet Élèves en donne un nouveau.',
      actions: faitFiches ? [] : [['Voir les élèves', onEleves], ['C’est fait', () => ecrire(classe.id, { fiches: true })]] },
    { cle: 'direct', fait: directFait, titre: 'Lancer une première séance en direct', aide: directFait ? '' : 'Une question au tableau, les élèves répondent sur leur téléphone.',
      actions: directFait ? [] : [['Préparer', onDirect]] },
  ];
  return (
    <div data-demarrage style={{ border: '2px solid #0b4f94', borderRadius: 18, background: '#fff', padding: '14px 18px 6px', marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <h3 style={{ margin: 0, flex: 1, font: '800 18px Outfit, Inter, sans-serif', color: '#0c1a2e' }}>Trois pas pour démarrer</h3>
        <button type="button" onClick={() => ecrire(classe.id, { ferme: true })} data-demarrage-fermer style={{ border: 0, background: 'none', cursor: 'pointer', color: KIT.txt2, font: '700 14px Inter, system-ui, sans-serif', padding: '6px 4px' }}>Fermer <span aria-hidden="true">×</span></button>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {pas.map((p, i) => <li key={p.cle} data-pas={p.cle} data-fait={p.fait ? '1' : '0'} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', padding: '10px 0', borderTop: i ? `1px solid ${KIT.bord}` : 'none' }}>
          <span role="img" aria-label={p.fait ? 'Fait' : 'À faire'} style={{ width: 24, height: 24, flex: 'none', borderRadius: 7, border: `2px solid ${p.fait ? '#15803d' : '#94a3b8'}`, background: p.fait ? '#15803d' : '#fff', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>{p.fait ? '✓' : ''}</span>
          <span style={{ flex: '1 1 240px', minWidth: 0 }}>
            <b style={{ color: p.fait ? KIT.txt2 : '#0c1a2e' }}>{p.titre}</b>
            {p.aide && !p.fait && <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2 }}>{p.aide}</span>}
          </span>
          {p.actions.map(([t, f]) => <button key={t} type="button" onClick={f} style={{ ...styleBouton(false, '#0b4f94'), margin: 0 }}>{t === 'Préparer' ? <><Pic n="projector" /> </> : null}{t}</button>)}
        </li>)}
      </ul>
      {noms && <CarnetPrenoms eleves={eleves} fermer={() => setNoms(false)} />}
    </div>);
}
