import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { styleBouton, stylePetitBouton } from "../commun";
import { nomInvite, ADRESSE_REJOINDRE, codeLisible } from "./direct";

// ═══════════════════════════════════════════════════════════════════════════
//  SÉANCE AVEC CODE (supabase/51) : affichage du code pour la classe.
//  CarteCode : sur l'écran de l'enseignant (code, adresse, QR code, élèves sans compte arrivés, « Afficher en grand »).
//  BadgeCode : rappel discret en haut à gauche de la projection, pour les retardataires.
//  Le QR code mène à paillasse-virtuelle.fr/direct/?code=…, le code est alors déjà rempli.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', GRIS = '#475569';

const lienQr = code => `${window.location.origin}${import.meta.env.BASE_URL}direct/?code=${code}`;

const lienCartes = code => `${window.location.origin}${import.meta.env.BASE_URL}cartes/?code=${code}`;
export const LIEN_IMPRIMER_CARTES = `${import.meta.env.BASE_URL}cartes/?imprimer`;

export function CartesDepliant({ code }) {
  return (
    <details data-code-cartes style={{ flexBasis: '100%' }}>
      <summary style={{ cursor: 'pointer', color: ACCENT, fontWeight: 700, fontSize: 14, minHeight: 32 }}>Des élèves avec des cartes : lire les cartes avec votre téléphone</summary>
      <div style={{ marginTop: 8 }}><LecteurQr code={code} /></div>
    </details>);
}

// Le QR code qui ouvre le lecteur de cartes sur le téléphone de l'enseignant
export function LecteurQr({ code }) {
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
      <QrCode lien={lienCartes(code)} libelle="QR code pour lire les cartes avec votre téléphone" taille={120} />
      <p style={{ flex: '1 1 240px', margin: 0, fontSize: 14, color: GRIS }}>Visez ce QR code avec <b>votre</b> téléphone : il lit les cartes (les téléphones des élèves comptent en même temps) et peut aussi piloter les questions. <a href={lienCartes(code)} target="_blank" rel="noreferrer" style={{ color: ACCENT, fontWeight: 700 }}>Ouvrir la page</a> · <a href={LIEN_IMPRIMER_CARTES} target="_blank" rel="noreferrer" style={{ color: ACCENT, fontWeight: 700 }}>Imprimer les cartes</a></p>
    </div>);
}

function QrCode({ lien, libelle = 'QR code pour rejoindre la séance', taille }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let vivant = true;
    import('qrcode-generator').then(m => {
      const q = m.default(0, 'M'); q.addData(lien); q.make();
      if (vivant) setSvg(q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }));
    }).catch(() => {});
    return () => { vivant = false; };
  }, [lien]);
  if (!svg) return null;
  // SVG produit par la bibliothèque à partir de l'adresse du site (aucun texte saisi par un utilisateur)
  return <div aria-label={libelle} role="img" style={{ width: taille, height: taille, flex: 'none', background: '#fff' }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

// Le code en très grand (adresse, code, QR code, élèves arrivés) : premier écran de la projection, ou plein écran seul
export function CodeContenu({ code, nb }) {
  return (
    <div data-code-grand-contenu style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 'clamp(12px, 3vh, 36px)', flex: 1 }}>
      <div style={{ fontSize: 'clamp(22px, 3vw, 44px)', fontWeight: 700, color: GRIS }}>Sur ton téléphone, va sur</div>
      <div style={{ fontSize: 'clamp(30px, 5vw, 76px)', fontWeight: 900, color: ACCENT }}>{ADRESSE_REJOINDRE}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(20px, 5vw, 80px)', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div>
          <div style={{ fontSize: 'clamp(20px, 2.4vw, 36px)', fontWeight: 700, color: GRIS }}>et tape le code</div>
          <div data-code style={{ fontSize: 'clamp(64px, 13vw, 210px)', fontWeight: 900, letterSpacing: '0.06em', lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>{codeLisible(code)}</div>
        </div>
        <QrCode lien={lienQr(code)} taille="clamp(180px, 26vh, 320px)" />
      </div>
      <div style={{ fontSize: 'clamp(18px, 2vw, 30px)', color: GRIS }}>{nb === 0 ? 'En attente des élèves…' : `${nb} élève${nb > 1 ? 's' : ''} sans compte connecté${nb > 1 ? 's' : ''}`}</div>
    </div>);
}

// Plein écran à projeter : le code en très grand
function CodeEnGrand({ code, nb, onFermer }) {
  useEffect(() => { const f = e => { if (e.key === 'Escape') onFermer(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [onFermer]);
  return createPortal(
    <div data-code-grand role="dialog" aria-modal="true" aria-label="Code de la séance" style={{ position: 'fixed', inset: 0, zIndex: 100002, background: '#fff', color: '#0f172a', display: 'flex', flexDirection: 'column', padding: 24, boxSizing: 'border-box' }}>
      <CodeContenu code={code} nb={nb} />
      <button type="button" onClick={onFermer} style={{ position: 'fixed', right: 14, bottom: 14, ...styleBouton(true, ACCENT), fontSize: 18, padding: '10px 22px' }}>Fermer (Échap)</button>
    </div>, document.body);
}

export function CarteCode({ code, invites, onRetirer, occupe }) {
  const [grand, setGrand] = useState(false), [liste, setListe] = useState(false);
  const nb = invites.length;
  return (
    <div data-carte-code style={{ margin: '10px 0 0', padding: '12px 14px', background: '#eef4fb', border: `2px solid ${ACCENT}`, borderRadius: 14, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
      <QrCode lien={lienQr(code)} taille={96} />
      <div style={{ flex: '1 1 240px', minWidth: 0 }}>
        <div style={{ fontSize: 14, color: GRIS, fontWeight: 700 }}>Élèves sans compte : <b style={{ color: ACCENT }}>{ADRESSE_REJOINDRE}</b>, puis le code</div>
        <div data-code style={{ color: '#0f172a', fontSize: 34, fontWeight: 900, letterSpacing: '0.06em', fontVariantNumeric: 'tabular-nums', lineHeight: 1.15 }}>{codeLisible(code)}</div>
        <div style={{ fontSize: 14, color: GRIS }}>
          {nb === 0 ? 'Personne n’a encore rejoint avec le code.' : `${nb} élève${nb > 1 ? 's' : ''} sans compte (« Élève 1 », « Élève 2 »…).`}
          {nb > 0 && <button type="button" onClick={() => setListe(v => !v)} aria-expanded={liste} style={{ marginLeft: 8, background: 'none', border: 'none', color: ACCENT, fontWeight: 700, cursor: 'pointer', padding: 0, font: 'inherit', textDecoration: 'underline' }}>{liste ? 'Masquer' : 'Voir la liste'}</button>}
        </div>
      </div>
      <button type="button" data-code-afficher onClick={() => setGrand(true)} style={styleBouton(true, ACCENT)}>Afficher le code en grand</button>
      <CartesDepliant code={code} />
      {liste && nb > 0 && (
        <div style={{ flexBasis: '100%', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {invites.map(i => (
            <span key={i.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 99, padding: '2px 4px 2px 10px', fontSize: 13.5 }}>
              {nomInvite(i.numero)}
              <button type="button" onClick={() => onRetirer(i.id)} disabled={occupe} aria-label={`Retirer ${nomInvite(i.numero)}`} title="Retirer de la séance" style={{ ...stylePetitBouton(false, '#b91c1c'), padding: '0 8px', minHeight: 24 }}>✕</button>
            </span>))}
        </div>)}
      {grand && <CodeEnGrand code={code} nb={nb} onFermer={() => setGrand(false)} />}
    </div>);
}

export function BadgeCode({ code }) {
  return (
    <div data-badge-code aria-label={`Rejoindre : ${ADRESSE_REJOINDRE}, code ${codeLisible(code)}`} style={{ position: 'fixed', top: 10, left: 16, zIndex: 3001, background: '#eef4fb', border: `3px solid ${ACCENT}`, borderRadius: 14, padding: '6px 16px', fontSize: 'clamp(16px, 1.7vw, 28px)', color: GRIS, fontWeight: 700 }}>
      {ADRESSE_REJOINDRE} · code <b style={{ color: '#0f172a', fontSize: '1.5em', letterSpacing: '0.05em' }}>{codeLisible(code)}</b>
    </div>);
}
