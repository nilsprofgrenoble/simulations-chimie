import { KIT } from "../commun";
// Encadré « Faire la manip en vrai » : renvoie vers la page autonome « Mesures Arduino en direct » (public/arduino-direct.html),
// qui trace en direct les mesures d'une carte Arduino branchée en USB (Chrome ou Edge sur ordinateur). Ouverte dans un nouvel onglet.
// `tp` ouvre la fiche d'une expérience connectée (public/experiences/catalogue.js : programmes, montage, démonstration) ;
// sinon `titre` et `colonnes` règlent la page : ex. titre="Régulation de température".
export function LienArduino({ tp, titre, colonnes, texte }) {
  const q = new URLSearchParams(); if (tp) q.set('tp', tp); else { if (titre) q.set('titre', titre); if (colonnes) q.set('colonnes', colonnes); }
  const href = import.meta.env.BASE_URL + 'arduino-direct.html' + (q.toString() ? '?' + q : '');
  return (
    <p style={{ margin: '10px 0 0', padding: '8px 10px', borderRadius: 8, background: '#f1f5f9', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>
      <strong>Faire la manip en vrai.</strong> {texte} <a href={href} target="_blank" rel="noopener" style={{ fontWeight: 700 }}>Tracer les mesures d’une carte Arduino en direct ↗</a> <span style={{ fontSize: 12.5, color: KIT.txt2 || '#64748b' }}>(Chrome ou Edge, carte branchée en USB ; démonstration possible sans carte)</span>
    </p>);
}
