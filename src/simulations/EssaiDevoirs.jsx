import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { useSession } from "../serveur";
import { NIVEAUX_CHAPITRES, chapitresDuNiveau, chapitreDe } from "../chapitres";
import { suiviClasse, defisDeSim } from "../devoirs";
import { catalogueDevoirs } from "./catalogue";
import { DevoirsProf } from "./DevoirsProf";
import { DevoirsEleve } from "./DevoirsEleve";
import { AReprendreProf } from "./AReprendreProf";
import { EtapesIllustrees, BandeauEssai } from "./EssaiParcours";
import { lireMemo, ecrireMemo } from "./directEtapes";
import {
  ELEVES_ESSAI_DEVOIRS, NB_ELEVES_ESSAI_DEVOIRS, ELEVE_SUIVI, CHAPITRE_ESSAI_DEVOIRS, EN_DIFFICULTE,
  activitesEssai, creerApiDevoirsEssai, resultatsEssai, dansNJours,
} from "./devoirsEssai";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 357 — ESSAI PUBLIC DES DEVOIRS (hors menu, ouverte à tous, sans compte).
//  Même principe que l'essai des questions en direct : deux écrans côte à côte.
//   · « Votre écran » : la VRAIE page Mes classes › Devoirs (et « À reprendre »), branchée sur un faux serveur ;
//   · « Le téléphone de l'élève 7 » : son vrai écran « Mes devoirs ».
//  Trois temps : donner le devoir → deux jours plus tard, qui a fait quoi → ce qui coince, devoir de rattrapage ciblé.
//  Classe imaginaire de 30 élèves, résultats fabriqués (devoirsEssai.js), rien n'est enregistré ni envoyé.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d';
const titreStyle = { fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '-0.01em', color: '#0c1a2e', margin: 0, lineHeight: 1.2 };
const grosBouton = (couleur = ACCENT) => ({ ...styleBouton(true, couleur), fontSize: 17.5, padding: '14px 26px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 8 });
const lien = { background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 'inherit', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' };
const g = t => `«\u00a0${t}\u00a0»`;
const MEMO_CHAPITRE = 'direct-chapitre';      // même mémoire que l'essai des questions en direct : « votre chapitre »
const sansPicto = t => String(t).replace(/^[^\p{L}\p{N}]+/u, '');
const NUM_SUIVI = ELEVE_SUIVI.split('-')[1];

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

// ── Accueil ────────────────────────────────────────────────────────────────
function ChoixChapitre({ valeur, onChoisir, items }) {
  return (
    <select value={valeur} onChange={e => onChoisir(e.target.value)} aria-label="Votre chapitre" data-choix-chapitre-devoirs
      style={{ padding: '11px 12px', fontSize: 16, borderRadius: 12, border: `1px solid ${KIT.bord}`, background: '#fff', maxWidth: '100%' }}>
      {NIVEAUX_CHAPITRES.map(n => {
        const chaps = chapitresDuNiveau(n.key).filter(c => activitesEssai(c.id, items).length === 3);
        return chaps.length ? <optgroup key={n.key} label={n.label}>{chaps.map(c => <option key={c.id} value={c.id}>{sansPicto(c.label)}</option>)}</optgroup> : null;
      })}
    </select>);
}

function AccueilDevoirs({ choix, onCommencer, autre }) {
  return (
    <section data-accueil-essai-devoirs style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #eaf2fb 0%, #f8fafc 60%)', border: `1px solid ${KIT.bord}`, borderRadius: 22 }}>
      <div>
        <h2 style={{ ...titreStyle, fontSize: 'clamp(22px, 3.2vw, 30px)' }}>Donner un devoir, voir qui l’a fait</h2>
        <p style={{ margin: '8px 0 0', fontSize: 16, color: KIT.txt, lineHeight: 1.55, maxWidth: 680 }}>Vous êtes le professeur d’une classe imaginaire de {NB_ELEVES_ESSAI_DEVOIRS} élèves. Vous donnez un devoir sur votre chapitre, vous voyez qui l’a fait, puis vous relancez ceux qui ont eu du mal. Deux minutes, rien n’est enregistré.</p>
      </div>
      <EtapesIllustrees numerotees etapes={[
        { icone: 'pin', titre: 'Vous donnez le devoir', texte: 'Une simulation et des exercices, avec une date limite.' },
        { icone: 'bars', titre: 'Vous voyez qui l’a fait', texte: 'Tout se corrige seul : rien à ramasser.' },
        { icone: 'refresh', titre: 'Vous relancez', texte: 'Le site repère ce qui coince, et pour qui.' },
      ]} />
      <div style={{ display: 'grid', gap: 6, maxWidth: 680 }}>
        <b style={{ fontSize: 15.5, color: KIT.txt }}>Votre chapitre</b>
        {choix}
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-commencer-essai-devoirs onClick={onCommencer} style={{ ...grosBouton(), flex: '1 1 240px', maxWidth: 340, justifyContent: 'center' }}><Pic n="play" style={{ '--ia': '#ffc857' }} />Commencer l’essai</button>
        {autre && <span style={{ fontSize: 14.5, color: GRIS }}>{autre.texte} <button type="button" onClick={autre.fn} style={lien}>{autre.lib}</button></span>}
      </div>
    </section>);
}

// ── Pendant l'essai : où on en est, quoi faire ─────────────────────────────
const TEMPS = [['donner', 'Donner'], ['suivre', 'Suivre'], ['relancer', 'Relancer']];
const tempsDe = etape => (['donner', 'donne'].includes(etape) ? 0 : etape === 'suivi' ? 1 : 2);

function Consigne({ etape, texte, action }) {
  const t = tempsDe(etape);
  return (
    <div data-consigne-devoirs aria-live="polite" style={{ display: 'grid', gap: 10, margin: '0 0 16px', padding: '12px 16px', background: '#eaf2fb', borderRadius: 16 }}>
      <ol aria-label="Les trois temps de l’essai" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 13.5, fontWeight: 700 }}>
        {TEMPS.map(([cle, lib], i) => (
          <li key={cle} aria-current={i === t ? 'step' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 11px 3px 4px', borderRadius: 999, background: i === t ? ACCENT : i < t ? '#dcfce7' : '#fff', color: i === t ? '#fff' : i < t ? VERT : GRIS }}>
            <span style={{ width: 20, height: 20, lineHeight: 1, borderRadius: '50%', display: 'grid', placeItems: 'center', background: i === t ? '#fff' : 'transparent', color: i === t ? ACCENT : 'inherit', fontSize: 12 }}>{i < t ? <Pic n="check" t={14} /> : i + 1}</span>{lib}
          </li>))}
      </ol>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <p style={{ flex: '1 1 320px', display: 'flex', gap: 10, alignItems: 'flex-start', margin: 0, fontSize: 15.5, lineHeight: 1.5, color: KIT.txt, fontWeight: 600 }}>
          <span style={{ color: ACCENT, flex: 'none', marginTop: 1 }}><Pic n="bulb" t={22} /></span><span>{texte}</span></p>
        {action && <button type="button" data-action-devoirs onClick={action.fn} style={{ ...grosBouton(action.couleur || ACCENT), fontSize: 16.5, padding: '11px 20px' }}>{action.lib}</button>}
      </div>
    </div>);
}

function Titre({ icone, titre, sous }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
      <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 40, borderRadius: 12, background: '#eaf2fb', color: ACCENT, display: 'grid', placeItems: 'center' }}><Pic n={icone} t={24} /></span>
      <span style={{ lineHeight: 1.3 }}><b style={{ display: 'block', fontSize: 16, color: '#0c1a2e' }}>{titre}</b><span style={{ fontSize: 13.5, color: GRIS }}>{sous}</span></span>
    </div>);
}

// Le téléphone dessiné : le vrai écran « Mes devoirs » de l'élève suivi
function Telephone({ devoirs, lignes, notif, onToucher, message, hauteur = 560 }) {
  return (
    <div data-telephone-devoirs style={{ width: 300, maxWidth: '100%', height: hauteur, boxSizing: 'border-box', border: '9px solid #0f172a', borderRadius: 34, overflow: 'hidden', background: '#0f172a', display: 'flex', flexDirection: 'column', margin: '0 auto', boxShadow: '0 14px 30px rgba(15,23,42,.25)' }}>
      <div aria-hidden="true" style={{ height: 18, display: 'grid', placeItems: 'center' }}><span style={{ width: 70, height: 6, borderRadius: 4, background: '#334155' }} /></div>
      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: '#f1f5f9' }}>
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: '#fff', borderBottom: `1px solid ${KIT.bord}`, fontSize: 14 }}>
          <Pic n="pin" t={18} /><b style={{ flex: 1, color: '#0c1a2e' }}>Mes devoirs</b><span style={{ color: GRIS, fontSize: 12.5, fontWeight: 700 }}>Élève {NUM_SUIVI}</span>
        </div>
        <div className="ed-tel" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '2px 10px 10px' }}>
          {devoirs.length
            ? <DevoirsEleve lignes={lignes} naviguer={onToucher} devoirsListe={devoirs} tp={[]} />
            : <div data-tel-vide style={{ textAlign: 'center', color: GRIS, padding: '70px 16px 0', fontSize: 15, lineHeight: 1.5 }}><Pic n="ok" t={34} /><div style={{ marginTop: 10, fontWeight: 700, color: KIT.txt }}>Rien à faire pour l’instant</div><div>Les devoirs de ton professeur arriveront ici.</div></div>}
        </div>
        {notif && <div role="status" data-notif-tel className="ed-notif" style={{ position: 'absolute', left: 8, right: 8, top: 8, background: '#0c1a2e', color: '#fff', borderRadius: 14, padding: '10px 12px', fontSize: 13.5, lineHeight: 1.35, boxShadow: '0 10px 24px rgba(15,23,42,.35)' }}><b style={{ display: 'block', fontSize: 12, opacity: .8 }}>Paillasse virtuelle · maintenant</b>{notif}</div>}
        {message && <div role="status" style={{ position: 'absolute', left: 8, right: 8, bottom: 8, background: '#fef3c7', color: '#78350f', border: '1px solid #fcd34d', borderRadius: 12, padding: '8px 10px', fontSize: 13, lineHeight: 1.4 }}>{message}</div>}
      </div>
    </div>);
}

// Halo sur l'élément à cliquer ; tailles des cartes ajustées au petit écran du téléphone
const STYLE = `
@keyframes ed-halo { 0%, 100% { box-shadow: 0 0 0 0 rgba(245,163,26,.0), 0 0 0 3px #f5a31a; } 50% { box-shadow: 0 0 0 9px rgba(245,163,26,.28), 0 0 0 3px #f5a31a; } }
.ed-halo-creer [data-creer-devoir], .ed-halo-reprise [data-donner-reprise] { animation: ed-halo 1.6s ease-in-out infinite; }
.ed-halo-suivi [data-suivi-devoir]:not([open]) > summary { animation: ed-halo 1.6s ease-in-out infinite; border-radius: 8px; padding: 2px 6px; display: inline-block; }
@keyframes ed-notif { from { transform: translateY(-120%); opacity: 0; } 12% { transform: none; opacity: 1; } 88% { transform: none; opacity: 1; } to { transform: translateY(-120%); opacity: 0; } }
.ed-notif { animation: ed-notif 4s ease-in-out both; }
.ed-tel .dv-carte { padding: 12px 12px; border-radius: 14px; }
.ed-tel .dv h3 { font-size: 16px !important; }
@media (prefers-reduced-motion: reduce) { .ed-halo-creer [data-creer-devoir], .ed-halo-reprise [data-donner-reprise], .ed-halo-suivi summary, .ed-notif { animation: none !important; } }
`;

function SceneDevoirs({ chapitre, items, onFin }) {
  const [srv] = useState(() => creerApiDevoirsEssai());
  const [etape, setEtape] = useState('donner');
  const [liste, setListe] = useState([]), [lignes, setLignes] = useState([]);
  const [presetRattrapage, setPresetRattrapage] = useState(null), [vue, setVue] = useState(0);
  const [notif, setNotif] = useState(''), [message, setMessage] = useState('');
  const ref = useRef(null), haut = useRef(null), l = useLargeur(ref);
  const large = l >= 860;
  const titreChap = sansPicto(chapitreDe(chapitre)?.label || '');
  const classe = useMemo(() => ({ id: 'essai', nom: 'Classe d’essai', chapitres: [chapitre] }), [chapitre]);
  const preset = useMemo(() => ({ titre: `Révisions : ${titreChap}`.slice(0, 80), cles: activitesEssai(chapitre, items), echeance: dansNJours(3), theme: `chap:${chapitre}` }), [chapitre, items, titreChap]);

  // Le faux serveur prévient la scène à chaque devoir créé : le téléphone le reçoit (s'il est pour l'élève suivi)
  const apiVue = useMemo(() => ({
    lire: srv.lire, supprimer: async id => { await srv.supprimer(id); setListe(srv.tous()); },
    creer: async corps => {
      const d = await srv.creer(corps);
      setListe(srv.tous());
      if (!d.eleves || d.eleves.includes(ELEVE_SUIVI)) setNotif(`Nouveau devoir : ${d.titre}`);
      setEtape(e => (e === 'donner' ? 'donne' : e === 'rattrapage' ? 'termine' : e));
      return d;
    },
  }), [srv]);
  useEffect(() => { if (!notif) return undefined; const t = setTimeout(() => setNotif(''), 4000); return () => clearTimeout(t); }, [notif]);
  useEffect(() => { if (!message) return undefined; const t = setTimeout(() => setMessage(''), 3500); return () => clearTimeout(t); }, [message]);
  // À chaque temps, on remonte à la consigne
  useEffect(() => { try { haut.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* sans défilement */ } }, [etape]);

  const deuxJours = () => {
    srv.avancer(2);
    const tous = srv.tous(), d = tous[tous.length - 1];
    setLignes(resultatsEssai(d, ELEVES_ESSAI_DEVOIRS, { defisDe: defisDeSim }));
    setListe(tous); setVue(v => v + 1); setEtape('suivi');
  };
  const premier = liste[liste.length - 1];
  const suivi = premier && lignes.length ? suiviClasse(premier, ELEVES_ESSAI_DEVOIRS, lignes) : null;
  const pourEleve = liste.filter(d => !Array.isArray(d.eleves) || d.eleves.includes(ELEVE_SUIVI));
  const lignesEleve = useMemo(() => lignes.filter(x => x.user_id === ELEVE_SUIVI), [lignes]);
  const rienNeSOuvre = () => setMessage('Dans l’essai, les activités ne s’ouvrent pas : les élèves imaginaires font le travail pour vous.');
  const nbDiff = EN_DIFFICULTE.length;

  const consignes = {
    donner: { texte: <>Le devoir est déjà prérempli : 3 activités de {g(titreChap)}, à rendre dans 3 jours. Changez ce que vous voulez, puis cliquez sur {g('Créer le devoir')} en bas du formulaire.</> },
    donne: { texte: <>C’est fait : le devoir est arrivé dans {g('Mes devoirs')} de chaque élève (à droite, le téléphone de l’élève {NUM_SUIVI}). Ils le feront chez eux ou en classe.</>, action: { lib: <>Deux jours plus tard <Pic n="next" /></>, fn: deuxJours } },
    suivi: { texte: <>Deux jours ont passé : <b>{suivi?.termines} élèves sur {suivi?.effectif}</b> ont tout fait. Dépliez {g('Voir qui a fait quoi')} : une ligne par élève, une colonne par activité. Rien n’est à ramasser, tout se corrige seul.</>, action: { lib: <>Voir ce qui coince <Pic n="next" /></>, fn: () => setEtape('reprendre') } },
    reprendre: { texte: <>Le site a repéré l’exercice qui a posé problème à plusieurs élèves, et lesquels. Cliquez sur {g(`Donner cet exercice en devoir à ces ${nbDiff} élèves`)}.</> },
    rattrapage: { texte: <>Seuls les {nbDiff} élèves concernés recevront ce devoir (ils sont déjà cochés). Cliquez sur {g('Créer le devoir')}.</> },
    termine: { texte: <>L’élève {NUM_SUIVI} a reçu son devoir de rattrapage ; les {NB_ELEVES_ESSAI_DEVOIRS - nbDiff} élèves qui avaient réussi ne voient rien de nouveau.</>, action: { lib: 'Terminer l’essai', fn: onFin, couleur: VERT } },
  };
  const halo = etape === 'donner' || etape === 'rattrapage' ? 'ed-halo-creer' : etape === 'suivi' ? 'ed-halo-suivi' : etape === 'reprendre' ? 'ed-halo-reprise' : '';
  const sousTitre = etape === 'reprendre' ? 'Mes classes › Classe d’essai › Accueil › À reprendre' : 'Mes classes › Classe d’essai › Devoirs';

  const gauche = (
    <div style={{ minWidth: 0 }}>
      <Titre icone="laptop" titre="Votre écran" sous={sousTitre} />
      <div data-ecran-prof className={halo} style={{ background: '#f6f9fc', border: `1px solid ${KIT.bord}`, borderRadius: 16, boxShadow: '0 10px 28px rgba(15,23,42,.10)', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '8px 12px', background: '#fff', borderBottom: `1px solid ${KIT.bord}` }}>
          {['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
          <span style={{ marginLeft: 8, fontSize: 12.5, color: GRIS, fontWeight: 600 }}>{sousTitre}</span>
        </div>
        <div style={{ padding: large ? 16 : 10 }}>
          {etape === 'reprendre'
            ? <AReprendreProf eleves={ELEVES_ESSAI_DEVOIRS} lignes={lignes} naviguer={rienNeSOuvre} onDevoir={p => { setPresetRattrapage({ ...p, echeance: dansNJours(1), theme: `chap:${chapitre}` }); setVue(v => v + 1); setEtape('rattrapage'); }} />
            : <DevoirsProf key={vue} classe={classe} eleves={ELEVES_ESSAI_DEVOIRS} lignes={lignes} api={apiVue}
                preset={etape === 'donner' ? preset : etape === 'rattrapage' ? presetRattrapage : undefined} suiviOuvert={false} />}
        </div>
      </div>
    </div>);
  const droite = (
    <div style={{ minWidth: 0, position: large ? 'sticky' : 'static', top: 16 }}>
      <Titre icone="phone" titre={`Le téléphone de l’élève ${NUM_SUIVI}`} sous="Ce qu’il voit dans « Mes devoirs »" />
      <Telephone devoirs={pourEleve} lignes={lignesEleve} notif={notif} onToucher={rienNeSOuvre} message={message} hauteur={large ? 560 : 480} />
    </div>);
  return (
    <div ref={ref}>
      <style>{STYLE}</style>
      <div ref={haut} style={{ scrollMarginTop: 80 }}><Consigne etape={etape} {...consignes[etape]} /></div>
      <div data-scene-devoirs={large ? 'large' : 'etroite'} style={{ display: 'grid', gridTemplateColumns: large ? 'minmax(0, 1fr) 300px' : 'minmax(0, 1fr)', gap: large ? 28 : 22, alignItems: 'start' }}>
        {/* Téléphone de la classe étroite : on montre d'abord l'écran où il faut agir, le téléphone d'abord quand c'est lui qui change */}
        {large || !['donne', 'termine'].includes(etape) ? <>{gauche}{droite}</> : <>{droite}{gauche}</>}
      </div>
    </div>);
}

// ── Fin : bravo, ce qu'il y a à donner, et comment le faire avec sa classe ──
function FinDevoirs({ prof, items, onVraie, onRefaire, onDirect }) {
  useEffect(() => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* sans défilement */ } }, []);
  const n = comp => items.filter(i => i.comp === comp).length;
  const exos = n("S'APP") + n('ANA') + n('REA') + n('VAL');
  const nombre = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const chiffres = [[n('SIM'), 'simulations', 'à faire en classe ou à la maison'], [exos, 'exercices', 'S’approprier, Analyser, Réaliser, Valider'], [n('DÉFI'), 'défis', 'pour vérifier qu’on a compris']];
  return (
    <section data-bravo-essai-devoirs role="status" style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #f0fdf4 0%, #f8fafc 65%)', border: '2px solid #86efac', borderRadius: 22 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', background: VERT, color: '#fff', display: 'grid', placeItems: 'center' }}><Pic n="check" t={30} style={{ strokeWidth: 2.6 }} /></span>
        <div>
          <h2 style={{ ...titreStyle, fontSize: 'clamp(21px, 3vw, 28px)', color: '#14532d' }}>Bravo : devoir donné, suivi et rattrapage ciblé</h2>
          <p style={{ margin: '4px 0 0', fontSize: 15.5, color: KIT.txt }}>Avec votre classe, c’est exactement la même chose, sans rien à ramasser ni à corriger.</p>
        </div>
      </div>
      <div data-apercu-catalogue style={{ display: 'grid', gap: 10, padding: '14px 16px', background: '#fff', border: '1px solid #bbf7d0', borderRadius: 16 }}>
        <div style={{ ...titreStyle, fontSize: 17 }}>Ce que vous pouvez donner</div>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
          {chiffres.map(([x, lib, sous]) => (
            <div key={lib} style={{ padding: '8px 10px', background: '#f8fafc', borderRadius: 12 }}>
              <b style={{ fontSize: 24, color: ACCENT, fontFamily: "'Outfit', sans-serif" }}>{nombre(x)}</b> <b style={{ color: KIT.txt }}>{lib}</b>
              <div style={{ fontSize: 13.5, color: GRIS }}>{sous}</div>
            </div>))}
        </div>
        <p style={{ margin: 0, fontSize: 14, color: GRIS, lineHeight: 1.5 }}>Tout est rangé par chapitre, de la seconde au BTS. Un exercice compte comme fait s’il est réussi après la création du devoir ; une simulation, après son parcours guidé et un défi réussi.</p>
      </div>
      <EtapesIllustrees numerotees etapes={[
        { icone: 'userplus', titre: prof ? 'Votre compte est prêt' : 'Créez votre compte', texte: prof ? 'Vous êtes connecté comme enseignant.' : 'Deux minutes, avec votre adresse académique. Gratuit.', fait: prof },
        { icone: 'users', titre: 'Créez votre classe', texte: 'Le site fabrique les comptes élèves ; vous imprimez les fiches de connexion (identifiant et QR code).' },
        { icone: 'pin', titre: 'Donnez un devoir', texte: 'Depuis « Mes classes », ou le bouton « Donner en devoir » en haut de chaque simulation.' },
      ]} />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-vraie-classe onClick={onVraie} style={{ ...grosBouton(VERT), flex: '1 1 260px', maxWidth: 440, justifyContent: 'center' }}><Pic n={prof ? 'users' : 'userplus'} style={{ '--ia': '#86efac' }} />{prof ? 'Ouvrir mes classes' : 'Créer mon compte enseignant'}</button>
        <button type="button" data-refaire-essai-devoirs onClick={onRefaire} style={lien}>Refaire l’essai</button>
        <button type="button" onClick={onDirect} style={lien}>Essayer aussi les questions en direct</button>
      </div>
    </section>);
}

export function SimulationEssaiDevoirs({ naviguer }) {
  const sess = useSession();
  const prof = sess?.profil?.role === 'prof';
  const items = useMemo(() => catalogueDevoirs(), []);
  const [chapitre, setChapitre] = useState(() => {
    const m = lireMemo(MEMO_CHAPITRE);
    return m && chapitreDe(m) && activitesEssai(m, items).length === 3 ? m : CHAPITRE_ESSAI_DEVOIRS;
  });
  const [phase, setPhase] = useState('accueil'), [partie, setPartie] = useState(0);
  const choisir = useCallback(id => { setChapitre(id); ecrireMemo(MEMO_CHAPITRE, id); }, []);
  const versVraie = () => naviguer(prof ? 40 : 39);
  const quitter = () => naviguer(105);
  return (
    <div style={{ maxWidth: 1120, margin: '0 auto' }} data-essai-devoirs>
      {phase === 'accueil' && <AccueilDevoirs choix={<ChoixChapitre valeur={chapitre} onChoisir={choisir} items={items} />} onCommencer={() => { setPartie(p => p + 1); setPhase('scene'); }}
        autre={prof ? { texte: 'Déjà prêt\u00a0?', lib: 'Ouvrir mes classes', fn: versVraie } : { texte: 'Déjà convaincu\u00a0?', lib: 'Créer mon compte enseignant', fn: versVraie }} />}
      {phase === 'scene' && <>
        <BandeauEssai nbEleves={NB_ELEVES_ESSAI_DEVOIRS} onQuitter={quitter} />
        <SceneDevoirs key={partie} chapitre={chapitre} items={items} onFin={() => setPhase('fin')} />
      </>}
      {phase === 'fin' && <FinDevoirs prof={prof} items={items} onVraie={versVraie} onRefaire={() => setPhase('accueil')} onDirect={() => naviguer(349)} />}
    </div>);
}
