import { useState, useMemo, useRef, useEffect } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { useSession } from "../serveur";
import { EtapesIllustrees, BandeauEssai } from "./EssaiParcours";
import { Comptes } from "./SuiviProf";
import { NOM_CLASSE_ESSAI, comptesEssai, prefixeDe, formulaireValide, adresseQr, NB_COMPTES_ESSAI, COLLEGUE_ESSAI } from "./classeEssai";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 359 — ESSAI PUBLIC « CRÉER SA CLASSE » (hors menu, ouverte à tous, sans compte).
//  Même principe que les autres essais : deux écrans côte à côte.
//   · « Votre écran » : la création de classe, la VRAIE fenêtre des mots de passe (SuiviProf › Comptes), puis la fiche à imprimer ;
//   · « Le téléphone d'un élève » : il scanne le QR code de sa fiche, tape son mot de passe, arrive dans « Mes devoirs » (écran de connexion redessiné).
//  Quatre temps : créer la classe → imprimer les fiches → l'élève se connecte → inviter un collègue (audit UX, rang 23).
//  Rien n'est créé : comptes, mots de passe et collègue sont fabriqués (classeEssai.js).
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d', ORANGE = '#f5a31a';
const titreStyle = { fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '-0.01em', color: '#0c1a2e', margin: 0, lineHeight: 1.2 };
const grosBouton = (couleur = ACCENT) => ({ ...styleBouton(true, couleur), fontSize: 17.5, padding: '14px 26px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 8 });
const lien = { background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 'inherit', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' };
const champ = { padding: '9px 10px', fontSize: 16, borderRadius: 10, border: `1px solid ${KIT.bord}`, background: '#fff', boxSizing: 'border-box', maxWidth: '100%' };
const g = t => `«\u00a0${t}\u00a0»`;

function useLargeur(ref) {
  const [l, setL] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const maj = () => setL(el.getBoundingClientRect().width);
    maj();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', maj); return () => window.removeEventListener('resize', maj); }
    const ro = new ResizeObserver(maj); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return l;
}

// QR code réel (même adresse que sur les vraies fiches : la page de connexion, identifiant rempli)
function Qr({ identifiant, taille = 84 }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let vivant = true;
    import('qrcode-generator').then(m => {
      const q = m.default(0, 'M'); q.addData(adresseQr(window.location.origin + import.meta.env.BASE_URL, identifiant)); q.make();
      if (vivant) setSvg(q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }));
    }).catch(() => { /* sans QR : la fiche reste lisible */ });
    return () => { vivant = false; };
  }, [identifiant]);
  return <div role="img" aria-label={`QR code de connexion de ${identifiant}`} data-qr style={{ width: taille, height: taille, flex: 'none' }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

// Une fiche élève, comme sur le papier (mise en page de SuiviProf › imprimerFiches)
function Fiche({ c, classe, petit = false }) {
  return (
    <div data-fiche={c.identifiant} style={{ border: '1.5px dashed #555', borderRadius: 4, padding: 10, display: 'flex', gap: 10, alignItems: 'center', background: '#fff', fontSize: 13, lineHeight: 1.55, breakInside: 'avoid' }}>
      <Qr identifiant={c.identifiant} taille={petit ? 64 : 84} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 12, color: '#333', marginBottom: 2 }}>Simulations de chimie — {classe}</div>
        <div>Identifiant : <b style={{ fontFamily: 'monospace', fontSize: 14 }}>{c.identifiant}</b></div>
        <div>Mot de passe : <b style={{ fontFamily: 'monospace', fontSize: 14 }}>{c.mot_de_passe}</b></div>
        <div style={{ fontSize: 10.5, color: '#444', marginTop: 3, lineHeight: 1.35 }}>Scanne le QR code (l’identifiant est déjà rempli) puis « Se connecter ». À garder pour toi.</div>
      </div>
    </div>);
}

// ── Le téléphone de l'élève ────────────────────────────────────────────────
function Telephone({ ecran, identifiant, mdp, onRecopier, onConnecter, hauteur = 520, profs = [] }) {
  return (
    <div data-telephone-classe={ecran} style={{ width: 300, maxWidth: '100%', height: hauteur, boxSizing: 'border-box', border: '9px solid #0f172a', borderRadius: 34, overflow: 'hidden', background: '#0f172a', display: 'flex', flexDirection: 'column', margin: '0 auto', boxShadow: '0 14px 30px rgba(15,23,42,.25)' }}>
      <div aria-hidden="true" style={{ height: 18, display: 'grid', placeItems: 'center' }}><span style={{ width: 70, height: 6, borderRadius: 4, background: '#334155' }} /></div>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: ['devoirs', 'classe'].includes(ecran) ? '#f1f5f9' : '#0b4f94' }}>
        {ecran === 'attente' && <div data-tel-attente style={{ padding: '110px 22px 0', textAlign: 'center', color: '#fff', fontSize: 15, lineHeight: 1.5 }}><Pic n="qr" t={44} /><div style={{ marginTop: 10, fontWeight: 700 }}>L’élève n’a pas encore sa fiche</div><div style={{ opacity: .85 }}>Il la recevra quand vous l’aurez imprimée.</div></div>}
        {ecran === 'fiche' && <div data-tel-fiche style={{ padding: '90px 22px 0', textAlign: 'center', color: '#fff', fontSize: 15, lineHeight: 1.5 }}><Pic n="qr" t={44} /><div style={{ marginTop: 10, fontWeight: 700 }}>L’élève 1 tient sa fiche</div><div style={{ opacity: .85 }}>Il scanne le QR code avec l’appareil photo de son téléphone.</div></div>}
        {ecran === 'connexion' && (
          <form data-tel-connexion onSubmit={e => { e.preventDefault(); if (mdp) onConnecter(); }} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 11 }}>
            <h3 style={{ margin: '8px 0 0', fontSize: 22, fontWeight: 800, color: '#fff', fontFamily: "'Outfit', sans-serif" }}>Me connecter</h3>
            <label style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>Identifiant <span style={{ fontWeight: 500, color: '#d3e3f6' }}>(déjà rempli par le QR code)</span>
              <input readOnly value={identifiant} aria-label="Identifiant" style={{ ...champ, marginTop: 4, width: '100%', fontFamily: 'monospace', background: '#eef4fb' }} /></label>
            <label style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>Mot de passe
              <input readOnly type={mdp ? 'text' : 'password'} value={mdp} aria-label="Mot de passe" style={{ ...champ, marginTop: 4, width: '100%', fontFamily: 'monospace' }} /></label>
            {!mdp && <button type="button" data-recopier-mdp onClick={onRecopier} className="ec-halo" style={{ ...styleBouton(false, '#fff'), color: '#0c1a2e', background: '#fff', fontSize: 14, padding: '9px 10px', borderRadius: 12 }}>Taper le mot de passe de la fiche</button>}
            <button type="submit" data-se-connecter disabled={!mdp} className={mdp ? 'ec-halo' : ''} style={{ padding: '13px 18px', borderRadius: 14, border: 'none', fontWeight: 800, fontSize: 16, fontFamily: 'inherit', color: mdp ? '#3a2500' : '#e3edf8', background: mdp ? ORANGE : '#5f88b5', cursor: mdp ? 'pointer' : 'default' }}>Me connecter</button>
          </form>)}
        {ecran === 'classe' && <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: '#fff', borderBottom: `1px solid ${KIT.bord}`, fontSize: 14 }}><Pic n="users" t={18} /><b style={{ flex: 1, color: '#0c1a2e' }}>Ma classe</b><span style={{ color: GRIS, fontSize: 12.5, fontWeight: 700 }}>{identifiant}</span></div>
          <div data-tel-profs style={{ margin: 12, padding: '12px 14px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 14, fontSize: 14.5, lineHeight: 1.5, color: KIT.txt }}>
            <b style={{ display: 'block', marginBottom: 6 }}>Tes professeurs sur la Paillasse</b>
            {profs.map(p => <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}><span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: '#fff4dd', color: '#8a4b00', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 12 }}>{p.split(' ').map(m => m[0]).join('').slice(0, 2).toUpperCase()}</span>{p}</div>)}
          </div>
          <div style={{ textAlign: 'center', color: GRIS, padding: '4px 16px', fontSize: 13.5, lineHeight: 1.45 }}>Toujours le même identifiant, quel que soit le professeur.</div>
        </>}
        {ecran === 'devoirs' && <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: '#fff', borderBottom: `1px solid ${KIT.bord}`, fontSize: 14 }}><Pic n="pin" t={18} /><b style={{ flex: 1, color: '#0c1a2e' }}>Mes devoirs</b><span style={{ color: GRIS, fontSize: 12.5, fontWeight: 700 }}>{identifiant}</span></div>
          <div data-tel-connecte style={{ textAlign: 'center', color: GRIS, padding: '60px 16px 0', fontSize: 15, lineHeight: 1.5 }}><Pic n="ok" t={34} /><div style={{ marginTop: 10, fontWeight: 700, color: KIT.txt }}>Tu es connecté·e</div><div>Rien à faire pour l’instant : les devoirs de ton professeur arriveront ici.</div></div>
        </>}
      </div>
    </div>);
}

function Fenetre({ titre, children, halo, data }) {
  return (
    <div {...data} className={halo} style={{ background: '#f6f9fc', border: `1px solid ${KIT.bord}`, borderRadius: 16, boxShadow: '0 10px 28px rgba(15,23,42,.10)', overflow: 'hidden' }}>
      <div aria-hidden="true" style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '8px 12px', background: '#fff', borderBottom: `1px solid ${KIT.bord}` }}>
        {['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
        <span style={{ marginLeft: 8, fontSize: 12.5, color: GRIS, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titre}</span>
      </div>
      {children}
    </div>);
}

function Titre({ icone, titre, sous, actif }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
      <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 40, borderRadius: 12, background: actif ? ACCENT : '#eaf2fb', color: actif ? '#fff' : ACCENT, display: 'grid', placeItems: 'center' }}><Pic n={icone} t={24} /></span>
      <span style={{ lineHeight: 1.3 }}><b style={{ display: 'block', fontSize: 16, color: '#0c1a2e' }}>{titre}{actif && <span style={{ marginLeft: 8, fontSize: 12, color: '#8a4b00', background: '#fff4dd', borderRadius: 999, padding: '1px 8px' }}>à vous</span>}</b><span style={{ fontSize: 13.5, color: GRIS }}>{sous}</span></span>
    </div>);
}

// ── Accueil ────────────────────────────────────────────────────────────────
function AccueilClasse({ onCommencer, autre }) {
  return (
    <section data-accueil-essai-classe style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #fef3c7 0%, #f8fafc 60%)', border: `1px solid ${KIT.bord}`, borderRadius: 22 }}>
      <div>
        <p style={{ margin: 0, fontSize: 16.5, color: KIT.txt, lineHeight: 1.6, maxWidth: 720 }}><b>Découvrir comment créer sa classe : 30 comptes élèves en un clic, sans gérer de mots de passe.</b> Vous créez une classe imaginaire, vous voyez les fiches de connexion à imprimer, vous jouez un élève qui scanne la sienne, puis vous invitez un collègue. Deux minutes, rien n’est créé pour de vrai.</p>
      </div>
      <EtapesIllustrees numerotees etapes={[
        { icone: 'users', titre: 'Vous créez la classe', texte: 'Un nom, un nombre d’élèves : le site fabrique les comptes.' },
        { icone: 'printer', titre: 'Vous imprimez les fiches', texte: 'Identifiant, mot de passe et QR code, à découper et distribuer.' },
        { icone: 'phone', titre: 'L’élève se connecte', texte: 'Il scanne son QR code, tape son mot de passe, et c’est tout.' },
        { icone: 'userplus', titre: 'Vous invitez vos collègues', texte: 'Toute l’équipe suit la même classe, avec les mêmes comptes élèves.' },
      ]} />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-commencer-essai-classe onClick={onCommencer} style={{ ...grosBouton(), flex: '1 1 240px', maxWidth: 340, justifyContent: 'center' }}><Pic n="play" style={{ '--ia': '#ffc857' }} />Commencer l’essai</button>
        {autre && <span style={{ fontSize: 14.5, color: GRIS }}>{autre.texte} <button type="button" onClick={autre.fn} style={lien}>{autre.lib}</button></span>}
      </div>
    </section>);
}

// ── Pendant l'essai ────────────────────────────────────────────────────────
const TEMPS = [['creer', 'Créer'], ['imprimer', 'Imprimer'], ['connecter', 'Se connecter'], ['partager', 'Partager']];
const tempsDe = etape => (etape === 'creer' ? 0 : ['comptes', 'fiches'].includes(etape) ? 1 : ['scan', 'connecte'].includes(etape) ? 2 : 3);

function Consigne({ etape, texte, action }) {
  const t = tempsDe(etape);
  return (
    <div data-consigne-classe aria-live="polite" style={{ display: 'grid', gap: 10, margin: '0 0 16px', padding: '12px 16px', background: '#eaf2fb', borderRadius: 16 }}>
      <ol aria-label="Les quatre temps de l’essai" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 13.5, fontWeight: 700 }}>
        {TEMPS.map(([cle, lib], i) => (
          <li key={cle} aria-current={i === t ? 'step' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 11px 3px 4px', borderRadius: 999, background: i === t ? ACCENT : i < t ? '#dcfce7' : '#fff', color: i === t ? '#fff' : i < t ? VERT : GRIS }}>
            <span style={{ width: 20, height: 20, lineHeight: 1, borderRadius: '50%', display: 'grid', placeItems: 'center', background: i === t ? '#fff' : 'transparent', color: i === t ? ACCENT : 'inherit', fontSize: 12 }}>{i < t || etape === 'partage' ? <Pic n="check" t={14} /> : i + 1}</span>{lib}
          </li>))}
      </ol>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <p style={{ flex: '1 1 320px', display: 'flex', gap: 10, alignItems: 'flex-start', margin: 0, fontSize: 15.5, lineHeight: 1.5, color: KIT.txt, fontWeight: 600 }}>
          <span style={{ color: ACCENT, flex: 'none', marginTop: 1 }}><Pic n="bulb" t={22} /></span><span>{texte}</span></p>
        {action && <button type="button" data-action-classe onClick={action.fn} style={{ ...grosBouton(action.couleur || ACCENT), fontSize: 16.5, padding: '11px 20px' }}>{action.lib}</button>}
      </div>
    </div>);
}

const STYLE = `
@keyframes ec-halo { 0%, 100% { box-shadow: 0 0 0 0 rgba(245,163,26,.0), 0 0 0 3px #f5a31a; } 50% { box-shadow: 0 0 0 9px rgba(245,163,26,.28), 0 0 0 3px #f5a31a; } }
.ec-halo, .ec-h-creer [data-creer-classe], .ec-h-imprimer [data-imprimer-fiches], .ec-h-inviter [data-inviter-essai] { animation: ec-halo 1.6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ec-scene * { animation: none !important; } }
`;

function SceneClasse({ onFin }) {
  const [etape, setEtape] = useState('creer');
  const [nc, setNc] = useState({ nom: NOM_CLASSE_ESSAI, prefixe: prefixeDe(NOM_CLASSE_ESSAI), nombre: NB_COMPTES_ESSAI }), [prefixeSaisi, setPrefixeSaisi] = useState(false);
  const [mdp, setMdp] = useState('');
  const [classe, setClasse] = useState(null);
  const [formInvite, setFormInvite] = useState(false);
  const ref = useRef(null), haut = useRef(null), l = useLargeur(ref);
  const large = l >= 900;
  useEffect(() => { try { haut.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* sans défilement */ } }, [etape]);
  const valide = formulaireValide(nc);
  const comptes = useMemo(() => (classe ? comptesEssai(classe.prefixe, classe.nombre) : []), [classe]);
  const premier = comptes[0];

  const creer = e => { e.preventDefault(); if (!valide) return; setClasse({ nom: nc.nom.trim(), prefixe: nc.prefixe, nombre: Math.round(Number(nc.nombre)) }); setEtape('comptes'); };
  const voirFiches = () => setEtape('fiches');
  const scanner = () => setEtape('scan');
  const inviter = e => { e.preventDefault(); setEtape('partage'); };

  const consignes = {
    creer: { texte: <>Donnez un nom à votre classe (déjà prérempli) et le nombre d’élèves, puis cliquez sur {g('Créer la classe et les comptes')}. Aucun nom d’élève n’est demandé : vous gardez vous-même la correspondance identifiant ↔ élève.</> },
    comptes: { texte: <>Voilà les {classe?.nombre} comptes, créés en une seconde. <b>Les mots de passe ne sont affichés qu’une seule fois</b> : cliquez sur {g('Imprimer les fiches')}.</> },
    fiches: { texte: <>C’est la feuille qui s’imprime : une fiche par élève, avec son QR code, à découper et distribuer. Les élèves n’ont rien à créer ni à retenir. Distribuez-en une, puis passez au téléphone.</>, action: { lib: <>Un élève scanne sa fiche <Pic n="next" /></>, fn: scanner } },
    scan: { texte: <>Le QR code a ouvert la page de connexion, avec l’identifiant déjà rempli. L’élève {premier ? premier.identifiant : ''} n’a plus que son mot de passe à taper : cliquez sur {g('Taper le mot de passe de la fiche')}, puis sur {g('Me connecter')}.</> },
    connecte: { texte: <>Il est connecté : voilà sa page {g('Mes devoirs')}, vide pour l’instant. Dernier temps : en STL ou en BTS, plusieurs professeurs ont la même classe.</>, action: { lib: <>Partager avec un collègue <Pic n="next" /></>, fn: () => setEtape('partager') } },
    partager: { texte: <>Cliquez sur {g('Inviter un collègue')}, à côté du nom de la classe. Son adresse est déjà tapée : cliquez sur {g('Inviter')}. S’il n’a pas encore de compte, le site lui envoie un mail d’invitation de votre part.</> },
    partage: { texte: <>{COLLEGUE_ESSAI.nom} voit maintenant la classe, ses élèves et leurs résultats ; elle donne ses devoirs et lance ses questions en direct. Les élèves gardent <b>un seul identifiant</b> et voient que vous utilisez tous les deux le site.</>, action: { lib: 'Terminer l’essai', fn: onFin, couleur: VERT } },
  };
  const ecranTel = etape === 'partage' ? 'classe' : ['connecte', 'partager'].includes(etape) ? 'devoirs' : etape === 'scan' ? 'connexion' : etape === 'fiches' ? 'fiche' : 'attente';
  const coteTel = ['scan', 'connecte'].includes(etape);
  const enPartage = ['partager', 'partage'].includes(etape);
  const profsTel = ['Votre nom', COLLEGUE_ESSAI.nom];

  const gauche = (
    <div style={{ minWidth: 0 }}>
      <Titre icone="laptop" titre="Votre écran" sous={etape === 'creer' ? 'Mes classes › Nouvelle classe' : etape === 'comptes' ? 'Mes classes › Mots de passe des élèves' : enPartage ? `Mes classes › ${classe?.nom || ''}` : 'Fiches à imprimer'} actif={!coteTel} />
      <Fenetre titre={enPartage ? 'Mes classes' : etape === 'fiches' || coteTel ? 'Fiches de connexion (aperçu de l’impression)' : 'Mes classes'} halo={etape === 'creer' ? 'ec-h-creer' : etape === 'comptes' ? 'ec-h-imprimer' : etape === 'partager' && !formInvite ? 'ec-h-inviter' : ''} data={{ 'data-ecran-prof-classe': etape }}>
        <div style={{ padding: large ? 16 : 10 }}>
          {etape === 'creer' && (
            <form onSubmit={creer} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Nom de la classe<br />
                <input value={nc.nom} onChange={e => setNc({ ...nc, nom: e.target.value, prefixe: prefixeSaisi ? nc.prefixe : prefixeDe(e.target.value) })} placeholder="TSTL 1" style={champ} aria-label="Nom de la classe" data-champ-nom-classe /></label>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Préfixe des identifiants<br />
                <input value={nc.prefixe} onChange={e => { setPrefixeSaisi(true); setNc({ ...nc, prefixe: e.target.value.toLowerCase() }); }} placeholder="tstl1" style={{ ...champ, width: 150 }} aria-label="Préfixe" /></label>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Nombre d’élèves<br />
                <input type="number" min={1} max={40} value={nc.nombre} onChange={e => setNc({ ...nc, nombre: e.target.value })} style={{ ...champ, width: 80 }} aria-label="Nombre d’élèves" /></label>
              <button type="submit" data-creer-classe disabled={!valide} style={{ ...styleBouton(true, '#16a34a'), opacity: valide ? 1 : 0.5 }}>Créer la classe et les comptes</button>
              <div style={{ fontSize: 12.5, color: KIT.txt2, flexBasis: '100%' }}>Les identifiants seront <b>{nc.prefixe || 'tstl1'}-01, {nc.prefixe || 'tstl1'}-02…</b> (préfixe : 2 à 12 lettres minuscules ou chiffres, sans espace ni accent).</div>
            </form>)}
          {etape === 'comptes' && <Comptes integre classe={classe.nom} comptes={comptes} onFermer={voirFiches} surImprimer={voirFiches} />}
          {enPartage && (
            <div data-partage-essai>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', paddingBottom: 10, borderBottom: `1px solid ${KIT.bord}` }}>
                <b style={{ fontSize: 17, color: '#0c1a2e' }}>{classe?.nom}</b>
                <span aria-label="Professeurs de la classe" style={{ display: 'inline-flex' }}>
                  {['VN', ...(etape === 'partage' ? [COLLEGUE_ESSAI.initiales] : [])].map((x, i) => <span key={x} title={i ? COLLEGUE_ESSAI.nom : 'Vous'} style={{ width: 30, height: 30, marginLeft: i ? -6 : 0, borderRadius: '50%', border: '2px solid #fff', background: i ? '#fff4dd' : '#dce9f7', color: i ? '#8a4b00' : ACCENT, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 12 }}>{x}</span>)}
                </span>
                <span style={{ flex: 1 }} />
                <button type="button" data-inviter-essai onClick={() => setFormInvite(true)} disabled={etape === 'partage'} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', alignItems: 'center', gap: 6, opacity: etape === 'partage' ? .6 : 1 }}><Pic n="userplus" />Inviter un collègue</button>
              </div>
              {etape === 'partager' && formInvite && (
                <form onSubmit={inviter} data-form-invite-essai style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
                  <input readOnly value={COLLEGUE_ESSAI.email} aria-label="Adresse du collègue" style={{ ...champ, flex: '1 1 240px' }} />
                  <button type="submit" className="ec-halo" data-envoyer-invite-essai style={styleBouton(true, '#16a34a')}>Inviter</button>
                </form>)}
              {etape === 'partage' && (
                <ul data-profs-essai style={{ margin: '12px 0 0', paddingLeft: 18, lineHeight: 1.8, fontSize: 14.5 }}>
                  <li><b>Vous</b> : propriétaire</li>
                  <li><b>{COLLEGUE_ESSAI.nom}</b> : co-professeur·e</li>
                </ul>)}
              <p style={{ margin: '12px 0 0', fontSize: 13.5, color: GRIS, lineHeight: 1.5 }}>Un co-professeur voit les élèves et leurs résultats, donne ses devoirs, choisit son chapitre en cours et invite à son tour. Il ne peut ni supprimer la classe, ni la renommer, ni retirer un collègue. <i>Collègue d’exemple : aucune invitation n’est envoyée.</i></p>
            </div>)}
          {!enPartage && (etape === 'fiches' || coteTel) && (
            <div data-apercu-fiches>
              <div style={{ display: 'grid', gap: 10, gridTemplateColumns: large ? '1fr 1fr' : '1fr' }}>
                {comptes.slice(0, 4).map(c => <Fiche key={c.identifiant} c={c} classe={classe.nom} petit />)}
              </div>
              <p style={{ margin: '10px 0 0', fontSize: 13.5, color: GRIS, lineHeight: 1.5 }}>… et {Math.max(0, comptes.length - 4)} autres, sur la même feuille. Dans la vraie classe, la fenêtre d’impression de votre navigateur s’ouvre. <i>Fiches d’exemple : ces comptes n’existent pas.</i></p>
            </div>)}
        </div>
      </Fenetre>
    </div>);
  const droite = (
    <div style={{ minWidth: 0, position: large ? 'sticky' : 'static', top: 16 }}>
      <Titre icone="phone" titre="Le téléphone d’un élève" sous={ecranTel === 'classe' ? 'Sa page « Ma classe »' : ecranTel === 'devoirs' ? 'Sa page « Mes devoirs »' : ecranTel === 'connexion' ? 'La page de connexion, après le scan' : 'Avant la connexion'} actif={etape === 'scan'} />
      <Telephone ecran={ecranTel} profs={profsTel} identifiant={premier?.identifiant || ''} mdp={mdp} onRecopier={() => setMdp(premier.mot_de_passe)} onConnecter={() => setEtape('connecte')} hauteur={large ? 540 : 480} />
    </div>);
  return (
    <div ref={ref} className="ec-scene">
      <style>{STYLE}</style>
      <div ref={haut} style={{ scrollMarginTop: 80 }}><Consigne etape={etape} {...consignes[etape]} /></div>
      <div data-scene-classe={large ? 'large' : 'etroite'} style={{ display: 'grid', gridTemplateColumns: large ? 'minmax(0, 1fr) 320px' : 'minmax(0, 1fr)', gap: large ? 28 : 22, alignItems: 'start' }}>
        {large || !coteTel ? <>{gauche}{droite}</> : <>{droite}{gauche}</>}
      </div>
    </div>);
}

// ── Fin ────────────────────────────────────────────────────────────────────
function FinClasse({ prof, onVraie, onRefaire, naviguer }) {
  useEffect(() => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* sans défilement */ } }, []);
  const suite = [
    ['direct', 'Poser des questions en direct', 'Les élèves répondent sur leur téléphone, au tableau vous voyez les réponses.', 349],
    ['pin', 'Donner un devoir', 'Une simulation et des exercices, avec une date limite : le suivi se fait tout seul.', 357],
    ['file', 'Donner un TP à rendre', 'Un tableur et un compte rendu, une copie par élève, corrigés à l’écran.', 358],
  ];
  return (
    <section data-bravo-essai-classe role="status" style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #f0fdf4 0%, #f8fafc 65%)', border: '2px solid #86efac', borderRadius: 22 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', background: VERT, color: '#fff', display: 'grid', placeItems: 'center' }}><Pic n="check" t={30} style={{ strokeWidth: 2.6 }} /></span>
        <div>
          <h2 style={{ ...titreStyle, fontSize: 'clamp(21px, 3vw, 28px)', color: '#14532d' }}>Bravo : classe créée, élève connecté, collègue invité</h2>
          <p style={{ margin: '4px 0 0', fontSize: 15.5, color: KIT.txt }}>Avec votre vraie classe, c’est exactement la même chose, en une minute.</p>
        </div>
      </div>
      <div data-rassurer-classe style={{ display: 'grid', gap: 8, padding: '14px 16px', background: '#fff', border: '1px solid #bbf7d0', borderRadius: 16 }}>
        <div style={{ ...titreStyle, fontSize: 17 }}>Ce qu’il faut savoir</div>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, fontSize: 14.5, color: KIT.txt, lineHeight: 1.5 }}>
          <li>Aucun nom d’élève n’est enregistré : les comptes s’appellent {g('tstl1-01')}, {g('tstl1-02')}… et vous gardez la correspondance, par exemple sur votre liste de classe.</li>
          <li>Les mots de passe ne sont affichés qu’une fois : imprimez les fiches tout de suite. Un mot de passe perdu se remplace en un clic.</li>
          <li>Partager la classe évite les doublons : en STL ou en BTS, un seul professeur la crée et invite les autres (bouton {g('Inviter un collègue')}, à côté du nom de la classe).</li>
          <li>Un élève sans compte peut aussi répondre à une séance de questions en direct avec un simple code.</li>
        </ul>
      </div>
      <div>
        <div style={{ ...titreStyle, fontSize: 17, marginBottom: 8 }}>Et ensuite, avec votre classe</div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}>
          {suite.map(([ic, titre, texte, page]) => (
            <button key={titre} type="button" data-suite-classe={page} onClick={() => naviguer(page)} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', padding: '12px 14px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 14, cursor: 'pointer', font: 'inherit' }}>
              <span aria-hidden="true" style={{ color: ACCENT, flex: 'none', marginTop: 2 }}><Pic n={ic} t={24} /></span>
              <span style={{ lineHeight: 1.4 }}><b style={{ display: 'block', color: KIT.txt, fontSize: 15 }}>{titre}</b><span style={{ fontSize: 13.5, color: GRIS }}>{texte}</span><span style={{ display: 'block', marginTop: 4, color: ACCENT, fontWeight: 700, fontSize: 13.5 }}>Essayer ›</span></span>
            </button>))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-vraie-classe-classe onClick={onVraie} style={{ ...grosBouton(VERT), flex: '1 1 260px', maxWidth: 440, justifyContent: 'center' }}><Pic n={prof ? 'users' : 'userplus'} style={{ '--ia': '#86efac' }} />{prof ? 'Créer ma vraie classe' : 'Créer mon compte enseignant'}</button>
        <button type="button" data-refaire-essai-classe onClick={onRefaire} style={lien}>Refaire l’essai</button>
      </div>
    </section>);
}

export function SimulationEssaiClasse({ naviguer }) {
  const sess = useSession();
  const prof = sess?.profil?.role === 'prof';
  const [phase, setPhase] = useState('accueil'), [partie, setPartie] = useState(0);
  const versVraie = () => naviguer(prof ? 40 : 39);
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto' }} data-essai-classe>
      {phase === 'accueil' && <AccueilClasse onCommencer={() => { setPartie(p => p + 1); setPhase('scene'); }}
        autre={prof ? { texte: 'Déjà prêt\u00a0?', lib: 'Mes classes', fn: versVraie } : { texte: 'Déjà convaincu\u00a0?', lib: 'Créer mon compte enseignant', fn: versVraie }} />}
      {phase === 'scene' && <>
        <BandeauEssai nbEleves={NB_COMPTES_ESSAI} onQuitter={() => naviguer(prof ? 40 : 105)} />
        <SceneClasse key={partie} onFin={() => setPhase('fin')} />
      </>}
      {phase === 'fin' && <FinClasse prof={prof} onVraie={versVraie} onRefaire={() => setPhase('accueil')} naviguer={naviguer} />}
    </div>);
}
