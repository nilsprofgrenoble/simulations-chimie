// Accueil de l’élève : où il en est dans la préparation de son prochain contrôle, et un seul bouton pour faire l’exercice suivant.
import { useEffect, useMemo, useState } from 'react';
import { toutLire } from '../serveur';
import { useRetourOnglet } from '../retourOnglet';
import { Pic } from '../Pictos';
import { catalogueDevoirs } from './catalogue';
import { useDevoirs } from './DevoirsEleve';
import { ouvrirExo } from './ParcoursDS';
import { avecPas } from '../pasParcours';
import { cleBase } from '../devoirs';
import { estParcours, etatParcours, preparation, seances, aRefaire, joursAvant } from '../parcoursDS';

const jourDit = j => j.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export function RappelControle({ naviguer, devoirsApercu, lignesApercu }) {
  const devoirs = useDevoirs(devoirsApercu);
  const [lignes, setLignes] = useState(lignesApercu ?? null);
  const lire = () => toutLire('activites?select=cle,reussi,essais,corrections_vues,debut,maj&order=debut.desc').then(setLignes).catch(() => {});
  useEffect(() => { if (!lignesApercu) lire(); }, [lignesApercu]);
  useRetourOnglet(lire, !lignesApercu);
  const par = useMemo(() => avecPas(new Map(catalogueDevoirs().map(i => [i.cle, i]))), []);
  const maintenant = new Date();
  const d = (devoirs || []).filter(x => estParcours(x) && x.echeance && joursAvant(x.echeance, maintenant) >= 0)
    .sort((a, b) => String(a.echeance).localeCompare(String(b.echeance)))[0];
  if (!d || !lignes) return null;

  const e = etatParcours(d, lignes), p = preparation(d, lignes), n = joursAvant(d.echeance, maintenant);
  const reperes = e.reperes.length > 0 && !e.conseille;
  const s = reperes ? [] : seances(e.listes[e.courant], d.echeance), k = s.findIndex(x => !x.finie);
  const suivant = reperes ? e.reperes.find(x => !x.essaye) : k < 0 ? null : s[k].exos.find(x => !x.fait);
  const avance = k >= 0 && s[k].jour && joursAvant(s[k].jour.toLocaleDateString('sv-SE'), maintenant) > 0;
  const refaire = aRefaire(d, lignes, maintenant).prets.length;
  const it = suivant && par.get(cleBase(suivant.cle));

  return (
    <section data-rappel-controle aria-label="Préparer le prochain contrôle" style={{ maxWidth: 640, margin: '0 auto 14px', background: '#fff', border: '2px solid #f5a31a', borderRadius: 18, padding: '14px 16px', textAlign: 'left', display: 'grid', gap: 8 }}>
      <div style={{ font: '800 20px Outfit, Inter, sans-serif', color: '#0c1a2e' }}><Pic n="target" />{n === 0 ? 'Contrôle aujourd’hui' : n === 1 ? 'Contrôle demain' : `Contrôle dans ${n} jours`}</div>
      <div style={{ fontSize: 13.5, color: '#475569', overflowWrap: 'anywhere' }}>{d.titre}</div>
      {p.total > 0 && <>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#0c1a2e' }}>{p.faites.length} question{p.faites.length > 1 ? 's' : ''} du contrôle préparée{p.faites.length > 1 ? 's' : ''} sur {p.total}</div>
        <div aria-hidden="true" style={{ display: 'flex', gap: 3 }}>{Array.from({ length: p.total }, (_, i) => <i key={i} style={{ flex: 1, height: 10, borderRadius: 3, background: i < p.faites.length ? '#16a34a' : '#dbe7df' }} />)}</div>
      </>}
      <div role="status" style={{ fontSize: 14.5, color: '#1e293b', lineHeight: 1.45 }}>
        {reperes ? <>Commence par les {e.reperes.length} exercices repères : ils disent quel parcours te convient.</>
          : k < 0 ? <><b>Parcours {e.courant.toUpperCase()} terminé, bravo !</b> Refais ceux qui t’ont résisté, avec ta feuille.</>
          : avance ? <>{k > 0 && <b style={{ color: '#166534' }}>Tu es à jour ! </b>}La séance {k + 1} sur {s.length} est prévue le {jourDit(s[k].jour)}. Tu peux {k > 0 ? 'prendre de l’avance' : 'commencer dès maintenant'}.</>
          : <><b>Séance {k + 1} sur {s.length}</b> : {s[k].exos.filter(x => !x.fait).length} exercice{s[k].exos.filter(x => !x.fait).length > 1 ? 's' : ''} à faire, feuille et stylo à côté.</>}
        {refaire > 0 && <> Et {refaire} à refaire sans la correction.</>}
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {it && <button type="button" data-rappel-commencer onClick={() => ouvrirExo(par, suivant.cle, naviguer)} style={{ minHeight: 44, border: 0, borderRadius: 12, padding: '10px 22px', background: '#f5a31a', color: '#3a2500', font: '800 15px Inter, system-ui, sans-serif', cursor: 'pointer' }}>{avance && k > 0 ? 'Prendre de l’avance' : 'Commencer'} <Pic n="play" /></button>}
        <button type="button" data-rappel-voir onClick={() => naviguer(39)} style={{ border: 0, background: 'none', color: '#0b4f94', font: '700 14px Inter, system-ui, sans-serif', textDecoration: 'underline', cursor: 'pointer', padding: '8px 0' }}>Voir toute ma préparation</button>
      </div>
    </section>
  );
}
