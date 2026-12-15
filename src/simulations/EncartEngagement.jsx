import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { rest } from "../serveur";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { ADRESSE_SITE } from "../referencement";

// ═══════════════════════════════════════════════════════════════════════════
//  « DES ÉLÈVES QUI COLLECTIONNENT LES ÉTOILES » (suivi professeur, onglet Accueil) : message calculé sur les données de la classe
//  (supabase/70, fonction engagement_classe) quand plusieurs élèves ont déjà au moins 6 étoiles mais n'apparaissent pas dans le
//  classement de la classe (pas de pseudo, ou pseudo caché). Le bouton fait tout : rouvre le classement s'il était fermé, puis ouvre
//  une fiche à projeter (adresse + QR code + trois gestes). Rien n'est choisi à la place des élèves : c'est eux qui choisissent leur
//  pseudo et acceptent d'être vus. Message masquable 30 jours (mémorisé sur l'appareil) ; rien ne s'affiche sans le script 70.
//    classe        : la classe affichée { id, nom, classement_classe, site }
//    onOuvrir      : () => Promise : rouvre le classement de la classe s'il était fermé
// ═══════════════════════════════════════════════════════════════════════════
const SEUIL_MESSAGE = 5;                                  // élèves « engagés » absents du classement, à partir desquels on prévient
const JOURS_MASQUE = 30;
const cleMasque = id => `engagement-masque|${id}`;
const masqueEncore = id => { try { const t = Number(window.localStorage.getItem(cleMasque(id))); return !!t && Date.now() - t < JOURS_MASQUE * 86400000; } catch { return false; } };

function QrLien({ lien, taille }) {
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
  return <div aria-label="QR code vers le site" role="img" style={{ width: taille, height: taille, flex: 'none', background: '#fff' }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function FichePseudo({ lien, onFermer }) {
  useEffect(() => { const f = e => { if (e.key === 'Escape') onFermer(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [onFermer]);
  const etape = (n, t) => <li style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 'clamp(20px, calc(2.6 * var(--pw, 1vw)), 36px)' }}><b style={{ flex: 'none', width: '1.7em', height: '1.7em', borderRadius: '50%', background: '#fdba74', display: 'grid', placeItems: 'center' }}>{n}</b><span>{t}</span></li>;
  return createPortal(
    <div data-fiche-pseudo role="dialog" aria-modal="true" aria-label="Fiche à projeter : choisir son pseudo" style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#fff', color: '#0f172a', fontFamily: 'Inter, system-ui, sans-serif', overflow: 'auto', padding: 'clamp(24px, 5vh, 72px) clamp(24px, 5vw, 80px)', textAlign: 'left' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gap: 28 }}>
        <h2 style={{ margin: 0, font: '800 clamp(34px, calc(5 * var(--pw, 1vw)), 64px) Outfit, Inter, sans-serif' }}><Pic n="medal"/>Choisis ton pseudo en 10 secondes</h2>
        <div style={{ display: 'flex', gap: 'clamp(24px, 4vw, 60px)', alignItems: 'center', flexWrap: 'wrap' }}>
          <QrLien lien={lien} taille={'clamp(220px, 30vw, 380px)'} />
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 22, flex: '1 1 380px' }}>
            {etape(1, <>Connecte-toi sur <b>{ADRESSE_SITE.replace(/^https?:\/\//, '').replace(/\/$/, '')}</b> avec ton identifiant.</>)}
            {etape(2, <>Sur la carte orange « Choisis ton pseudo », <b>clique sur un pseudo</b>.</>)}
            {etape(3, <>Tes réussites comptent dans le <b>classement de la classe</b>. Ton nom n’apparaît jamais.</>)}
          </ol>
        </div>
        <p style={{ margin: 0, fontSize: 'clamp(16px, calc(1.8 * var(--pw, 1vw)), 26px)', color: '#475569' }}>Seuls les élèves de la classe et le professeur voient ton pseudo. Tu peux te retirer quand tu veux, dans l’onglet « Ma classe ».</p>
      </div>
      <button type="button" onClick={onFermer} style={{ position: 'fixed', right: 14, bottom: 14, ...styleBouton(true, '#0b4f94'), fontSize: 18, padding: '10px 22px' }}>Fermer</button>
    </div>, document.body);
}

export function EncartEngagement({ classe, onOuvrir, occupe = false }) {
  const id = classe?.id, ferme = classe?.classement_classe === false;
  const [d, setD] = useState(null), [masque, setMasque] = useState(() => masqueEncore(id)), [fiche, setFiche] = useState(false);       // le composant est remonté à chaque changement de classe (key)
  useEffect(() => {
    if (!id || classe?.site === 'energy') return undefined;            // classe Energy@School : ses élèves n'utilisent pas ce classement
    let vivant = true;
    rest('rpc/engagement_classe', { method: 'POST', corps: { c: id } }).then(v => { if (vivant && v && typeof v === 'object') setD(v); }).catch(() => {});   // script 70 absent : rien à montrer
    return () => { vivant = false; };
  }, [id, classe?.site]);
  if (!d || masque) return null;
  const absents = (d.sans_pseudo || 0) + (d.pseudo_cache || 0);
  if (absents < SEUIL_MESSAGE) return null;
  const lien = `${window.location.origin}${import.meta.env.BASE_URL}`;
  const agir = async () => { if (ferme) await onOuvrir?.(); setFiche(true); };
  const cacher = () => { try { window.localStorage.setItem(cleMasque(id), String(Date.now())); } catch { /* stockage indisponible : masqué pour cette visite */ } setMasque(true); };
  return (
    <section data-encart-engagement aria-label="Élèves qui collectionnent les étoiles" style={{ background: '#fff7ed', border: '1.5px solid #fdba74', borderLeft: '6px solid #f97316', borderRadius: 18, padding: '14px 18px', margin: '0 0 12px', textAlign: 'left' }}>
      <h3 style={{ margin: '0 0 4px', font: '800 17px Outfit, Inter, sans-serif', color: '#7c2d12' }}><Pic n="star"/>Vos élèves de « {classe.nom} » collectionnent les étoiles !</h3>
      <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.5, color: '#1e293b' }}>
        <b>{d.engages} élève{d.engages > 1 ? 's' : ''}</b> de la classe {d.engages > 1 ? 'ont' : 'a'} déjà gagné 6 étoiles ou plus{d.forts > 0 ? ` (dont ${d.forts} avec plus de 30)` : ''}, mais <b>{absents}</b> n’apparaiss{absents > 1 ? 'ent' : 'ait'} pas dans le classement de la classe{d.sans_pseudo > 0 ? ` : ${d.sans_pseudo} n’${d.sans_pseudo > 1 ? 'ont' : 'a'} pas encore choisi de pseudo` : ''}{d.pseudo_cache > 0 ? `${d.sans_pseudo > 0 ? ' et ' : ' : '}${d.pseudo_cache} ${d.pseudo_cache > 1 ? 'ont' : 'a'} un pseudo caché` : ''}. Ils pourraient y figurer en bonnes positions !
        {ferme ? ' Le classement de la classe est fermé : le bouton le rouvre.' : ''}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={agir} disabled={occupe} style={styleBouton(true, '#c2410c')}>{ferme ? 'Rouvrir le classement et inviter mes élèves' : 'Inviter mes élèves à choisir leur pseudo'} ▶</button>
        <button type="button" onClick={cacher} style={{ border: 'none', background: 'none', padding: '8px 4px', font: 'inherit', fontWeight: 700, fontSize: 14, color: KIT.txt2, textDecoration: 'underline', cursor: 'pointer' }}>Plus tard</button>
      </div>
      {fiche && <FichePseudo lien={lien} onFermer={() => setFiche(false)} />}
    </section>);
}
