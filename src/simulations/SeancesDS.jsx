// Carte élève « préparer un contrôle » : jauge des questions préparées, séance du jour, exercices à refaire, DS blanc.
// La logique est dans parcoursDS.js (testée). Rien n’est ajouté en base ; le DS blanc en cours est gardé sur l’appareil.
import { useEffect, useState } from 'react';
import { Pic } from '../Pictos';
import { preparation, seances, aRefaire, joursAvant, choisirRepetition, reussisDepuis } from '../parcoursDS';

const boite = (bord, fond) => ({ border: `2px solid ${bord}`, background: fond, borderRadius: 14, padding: '10px 12px', display: 'grid', gap: 6, marginTop: 10, textAlign: 'left' });
const titre = { fontSize: 14, fontWeight: 800, color: '#0c1a2e' };
const petit = { fontSize: 13, color: '#475569', lineHeight: 1.45 };
const jourDit = j => j.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export function Jauge({ d, lignes }) {
  const p = preparation(d, lignes);
  if (!p.total) return null;
  return (
    <div data-jauge style={boite('#86efac', '#f0fdf4')}>
      <div style={titre}><Pic n="target"/> Questions du contrôle préparées : {p.faites.length} sur {p.total}</div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.faites.length} aria-label="Questions du contrôle préparées" style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: p.total }, (_, i) => <i key={i} style={{ flex: 1, height: 10, borderRadius: 3, background: i < p.faites.length ? '#16a34a' : '#dbe7df' }} />)}</div>
      <div style={petit}>Une question compte quand tu as réussi un de ses exercices sans regarder la correction.</div>
    </div>);
}

export function Seance({ liste, echeance, maintenant, ligne }) {
  const s = seances(liste, echeance), k = s.findIndex(x => !x.finie);
  if (k < 0) return null;
  const x = s[k], avance = x.jour && joursAvant(x.jour.toLocaleDateString('sv-SE'), maintenant) > 0;
  return (
    <div data-seance={k + 1} style={boite('#f5a31a', '#fff')}>
      <div style={titre}>Séance {k + 1} sur {s.length} · {x.exos.filter(e => !e.fait).length} exercice{x.exos.filter(e => !e.fait).length > 1 ? 's' : ''} à faire</div>
      {x.jour && <div style={petit}>{avance ? <>Prévue le {jourDit(x.jour)} : tu peux prendre de l’avance.</> : <>C’est le moment de la faire.</>}</div>}
      <div style={petit}><b>La méthode :</b> sur ta feuille, écris les données, la relation, le calcul et la conclusion. Réponds seulement ensuite à l’écran.</div>
      {x.exos.map(e => ligne(e))}
    </div>);
}

export function Refaire({ d, lignes, maintenant, ligne }) {
  const { prets, plusTard } = aRefaire(d, lignes, maintenant);
  if (!prets.length && !plusTard) return null;
  return (
    <div data-refaire style={boite('#93c5fd', '#f3f8fe')}>
      <div style={titre}><Pic n="refresh"/> À refaire sans regarder la correction</div>
      {prets.length > 0 ? <>
        <div style={petit}>Tu les avais réussis avec de l’aide. Refais-les : c’est là qu’on retient.</div>
        {prets.map(cle => ligne({ cle, fait: false }, cle))}
      </> : <div style={petit}>{plusTard} exercice{plusTard > 1 ? 's' : ''} à refaire dans deux jours. Reviens, c’est ce qui fait retenir.</div>}
    </div>);
}

const CLE = id => `paillasse-dsblanc-${id}`;
const lire = id => { try { const v = JSON.parse(window.localStorage.getItem(CLE(id))); return v && Array.isArray(v.cles) ? v : null; } catch { return null; } };
const ecrire = (id, v) => { try { if (v) window.localStorage.setItem(CLE(id), JSON.stringify(v)); else window.localStorage.removeItem(CLE(id)); } catch { /* stockage refusé */ } };

// Proposé les deux derniers jours, ou dès que toutes les séances sont faites.
export function Repetition({ d, lignes, liste, maintenant, ligne }) {
  const [essai, setEssai] = useState(() => lire(d.id));
  const [, battre] = useState(0);
  useEffect(() => { if (!essai) return undefined; const i = setInterval(() => battre(n => n + 1), 20000); return () => clearInterval(i); }, [essai]);
  const reste = d.echeance ? joursAvant(d.echeance, maintenant) : null;
  const propose = liste.length > 0 && ((reste !== null && reste <= 2 && reste >= 0) || liste.every(x => x.fait));
  if (!propose && !essai) return null;
  const lancer = () => { const v = { t: Date.now(), cles: choisirRepetition(d, lignes, liste) }; ecrire(d.id, v); setEssai(v); };
  const finir = () => { ecrire(d.id, null); setEssai(null); };
  const res = essai ? reussisDepuis(essai.cles, lignes, essai.t) : [];
  const minutes = essai ? Math.floor((Date.now() - essai.t) / 60000) : 0;
  const tous = res.length > 0 && res.every(x => x.fait), fini = essai && (tous || minutes >= 15);
  return (
    <div data-ds-blanc style={boite('#c4b5fd', '#f8f6ff')}>
      <div style={titre}><Pic n="stopwatch"/> DS blanc de 15 minutes</div>
      {!essai ? <>
        <div style={petit}>Quelques exercices mélangés, comme au contrôle : une feuille, un stylo, et pas de correction.</div>
        <div><button type="button" className="dv-btn" data-lancer-ds-blanc onClick={lancer}>Lancer le DS blanc</button></div>
      </> : <>
        <div role="status" style={petit}>{tous ? <b>Tout est réussi sans aide, bravo !</b> : fini ? <b>Temps écoulé : {res.filter(x => x.fait).length} sur {res.length}. Revois ceux qui restent avant le contrôle.</b> : <>Il te reste environ {15 - minutes} minute{15 - minutes > 1 ? 's' : ''} · {res.filter(x => x.fait).length} sur {res.length} réussis sans aide.</>}</div>
        {res.map(x => ligne({ cle: x.cle, fait: x.fait }))}
        <div><button type="button" className="dv-lien" data-finir-ds-blanc onClick={finir}>{fini ? 'Fermer ce DS blanc' : 'Abandonner'}</button></div>
      </>}
    </div>);
}
