import { useEffect, useState } from 'react';
import { Pic } from './Pictos';
import { nomsSim } from './suivi';
import { getSession } from './serveur';
import { adresseDefi, adresseProfs, amiDeLAdresse, compterDefi, imageDefi, partager } from './defiAmi';

const bouton = plein => ({ flex: '1 1 160px', border: '2px solid #fff', borderRadius: 999, padding: '10px 14px', font: '800 14.5px Nunito, sans-serif', cursor: 'pointer', background: plein ? '#f5a31a' : 'transparent', color: plein ? '#3a2500' : '#fff', borderColor: plein ? '#f5a31a' : '#fff' });

// Sous la fenêtre « Défi relevé ! » : défier un ami ; et, pour qui est venu par le lien d'un ami sans compte, « montre ça à ton prof »
export function ActionsDefi({ sim, etoiles }) {
  const titre = nomsSim[sim] || 'Un défi';
  const [image, setImage] = useState(null), [copie, setCopie] = useState('');
  const invite = !!amiDeLAdresse() && !getSession()?.profil;
  useEffect(() => { let vivant = true; imageDefi(titre, etoiles).then(f => { if (vivant) setImage(f); }); return () => { vivant = false; }; }, [titre, etoiles]);
  useEffect(() => { if (amiDeLAdresse()) compterDefi('reussite_ami', sim); }, [sim]);
  const defier = async () => {
    const r = await partager({ texte: `J’ai eu ${etoiles} étoile${etoiles > 1 ? 's' : ''} sur « ${titre} ». À toi !`, url: adresseDefi(sim, etoiles), image });
    if (r) { compterDefi('partage', sim); setCopie(r === 'copie' ? 'defi' : ''); }
  };
  const auProf = async () => {
    const r = await partager({ texte: 'J’ai essayé un défi de physique-chimie sur la Paillasse virtuelle. Est-ce qu’on peut avoir des comptes pour la classe ? C’est gratuit, voici la page pour les enseignants :', url: adresseProfs() });
    if (r) { compterDefi('envoi_prof', sim); setCopie(r === 'copie' ? 'prof' : ''); }
  };
  return (
    <div data-actions-defi style={{ marginTop: 10 }}>
      {invite && <div data-montre-prof style={{ margin: '0 0 8px', fontSize: 13.5, lineHeight: 1.45 }}><b style={{ fontSize: 15 }}>Montre ça à ton prof.</b> Avec un compte de classe, tu retrouves tes étoiles sur tous tes appareils. Seul un professeur peut le créer, c’est gratuit.</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {invite && <button type="button" data-envoyer-prof onClick={auProf} style={bouton(true)}>{copie === 'prof' ? 'Message copié ✓' : 'Envoyer à mon prof'}</button>}
        <button type="button" data-defier-ami onClick={defier} style={bouton(!invite)}>{copie === 'defi' ? 'Lien copié ✓' : <><Pic n="link" />Défier un ami</>}</button>
      </div>
    </div>);
}

// En haut de la simulation ouverte par le lien d'un ami
export function BandeauAmi({ sim }) {
  const etoiles = amiDeLAdresse();
  useEffect(() => { if (etoiles) compterDefi('ouverture', sim); }, [sim, etoiles]);
  // on arrive directement sur le défi : la simulation est chargée à la demande, on attend son bouton « Défi » et on clique une fois
  useEffect(() => {
    if (!etoiles) return undefined;
    let essais = 0;
    const t = setInterval(() => {
      const b = [...document.querySelectorAll('#zone-simulation button')].find(x => x.textContent.trim() === 'Défi');
      if (b) { window.__clicAuto = true; try { b.click(); } finally { window.__clicAuto = false; } }
      if (b || ++essais > 40) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [sim, etoiles]);
  if (!etoiles) return null;
  return (
    <div data-bandeau-ami data-hors-projection style={{ maxWidth: 1100, margin: '0 auto 12px', boxSizing: 'border-box', background: '#fff', border: '2px solid #0b4f94', borderRadius: 16, padding: '12px 16px', fontSize: 15, lineHeight: 1.5, color: '#0c1a2e' }}>
      <b style={{ fontSize: 17 }}>Un ami te défie.</b> Il a eu {etoiles} étoile{etoiles > 1 ? 's' : ''} sur 3 à ce défi. À toi, sans compte !
    </div>);
}
