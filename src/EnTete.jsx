import { useState, useEffect, useRef } from "react";
import { LogoPaillasse } from "./Logo";
import { teinteNiveau } from "./couleursNiveaux";
import { ACCENT, ACCENT_CLAIR, TEXTE, TEXTE2, BORDURE } from "./theme";
import { Pic, Emo, AvecPicto } from "./Pictos";
import { allerChapitre } from "./chapitres";
import { aAdressePropre, cheminSimulation } from "./slugs";
import { clicInterne } from "./liens";
import { contexteMemorise } from "./parcoursCommun";
import { jeuOuvert } from "./simulations/jeuxVisibles";
import { JEUX_CATALOGUE } from "./simulations/jeuxCatalogue";
import { SaisieCode } from "./SaisieCode";
import { useSimsValidees, PastilleFaite } from "./simsValidees";
import { EspaceOutils, BoutonEspace } from "./EspaceOutils";
import { estEleve } from "./serveur";
import { OUTILS_COMPTES } from "./brouillons";

// ============================================================
//  EN-TÊTE DU SITE : toujours visible, même quand on fait défiler la page.
//  Logo (retour à l'accueil) · Simulations (par niveau) · S'entraîner · mon compte.
//  Sur écran étroit, les menus se regroupent derrière un bouton « Menu ».
// ============================================================
export const HAUTEUR_ENTETE = 60;
const TXT = TEXTE, TXT2 = TEXTE2, BORD = BORDURE, VERT = ACCENT;

// Disposition des niveaux dans le grand menu « Simulations » : une ligne par année (2GT seule, puis Première, puis Terminale, avec la TSTI2D sous la TSTL, puis Post-bac),
// voie technologique à gauche et générale à droite. Un niveau absent de cette liste s'ajoute en bas, sur toute la largeur.
const LIGNES_NIVEAUX = [['2GT'], ['1STL', '1STI2D', '1G'], ['TSTL', 'TSTI2D', 'TG'], ['BTS']];   // TSTI2D : voie technologique, donc à gauche, sous TSTL
function disposerNiveaux(menus) {
  const parCle = Object.fromEntries(menus.map(m => [m.key, m])), places = new Set();
  const cases = [];
  LIGNES_NIVEAUX.forEach(ligne => {
    const presents = ligne.filter(k => parCle[k]);
    if (ligne[0] === '1STL' && presents.includes('1G')) cases.push({ intitules: true });   // « Voie technologique » / « Voie générale » au-dessus des deux colonnes
    presents.forEach(k => { places.add(k); cases.push({ m: parCle[k], large: presents.length === 1 }); });
  });
  menus.filter(m => !places.has(m.key)).forEach(m => cases.push({ m, large: true }));
  return cases;
}

// menus : [{ key, label, groupes: [{ label?, sims: [{ id, icon, label, desc? }] }] }]
export function EnTete({ menus, simulations, activeId, niveauActif, naviguer, session }) {
  const [ouvert, setOuvert] = useState(null);        // clé du menu déroulé (grand écran) ou 'mobile'
  const [accordeon, setAccordeon] = useState(null);  // niveau déplié dans le menu mobile
  const [niveauMobile, setNiveauMobile] = useState(null);   // niveau déplié dans « Simulations » (menu mobile)
  const [selSims, setSelSimsBrut] = useState(() => { try { return window.localStorage.getItem('menu-niveau-v1') || null; } catch { return null; } });   // niveau du menu : le dernier choisi (ou, à défaut, celui de « Je m'entraîne »)
  const setSelSims = k => { setSelSimsBrut(k); try { window.localStorage.setItem('menu-niveau-v1', k); } catch { /* non mémorisé */ } };       // niveau choisi dans le grand menu « Simulations » (null : celui de la page affichée)
  const [rubriquesOuvertes, setRubriquesOuvertes] = useState({});  // « niveau|rubrique » → true/false (choix de l'utilisateur) ; sinon dépliée seulement si elle contient la simulation affichée
  const [large, setLarge] = useState(() => window.innerWidth >= 1000);
  const ref = useRef(null);
  const [cache, setCache] = useState(false);   // l'en-tête se range quand on descend dans la page et revient quand on remonte
  const dernierY = useRef(0);
  useEffect(() => {
    const defile = () => {
      const y = window.scrollY, dy = y - dernierY.current;
      if (Math.abs(dy) < 8) return;
      dernierY.current = y;
      setCache(dy > 0 && y > HAUTEUR_ENTETE);
    };
    window.addEventListener('scroll', defile, { passive: true });
    return () => window.removeEventListener('scroll', defile);
  }, []);
  const masque = cache && !ouvert;
  useEffect(() => {
    // les panneaux « collants » des simulations se calent sous l'en-tête, ou tout en haut s'il est rangé
    ref.current?.parentElement?.style.setProperty('--entete-h', masque ? '0px' : `${HAUTEUR_ENTETE}px`);
  }, [masque]);

  useEffect(() => {
    const f = () => setLarge(window.innerWidth >= 1000);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  useEffect(() => {
    if (!ouvert) return undefined;
    const dehors = e => { if (ref.current && !ref.current.contains(e.target)) setOuvert(null); };
    const echap = e => { if (e.key === 'Escape') setOuvert(null); };
    document.addEventListener('mousedown', dehors);
    document.addEventListener('touchstart', dehors);
    document.addEventListener('keydown', echap);
    return () => { document.removeEventListener('mousedown', dehors); document.removeEventListener('touchstart', dehors); document.removeEventListener('keydown', echap); };
  }, [ouvert]);

  const validees = useSimsValidees(`${activeId}|${ouvert}`);
  const profil = session?.profil;
  const espace = !!profil?.admin;   // « Mon espace » : réservé à l'administrateur pour l'instant (à ouvrir ensuite aux comptes connectés)
  const aller = (id, extra) => { setOuvert(null); naviguer(id, undefined, false, false, extra); };   // extra : paramètres d'adresse de la page (ex. { theme } de la page d'un thème)
  const allerChap = id => { setOuvert(null); allerChapitre(naviguer, id); };
  const allerCompte = () => aller(profil?.role === 'prof' ? 40 : 39);
  const lienSim = (s, retrait = 0) => (
    <a key={s.id} href={aAdressePropre(s.id) ? cheminSimulation(s.id, s.label, import.meta.env.BASE_URL) : `${import.meta.env.BASE_URL}?sim=${s.id}`} onClick={clicInterne(() => aller(s.id))} title={s.desc || undefined} aria-current={s.id === activeId ? 'page' : undefined}
      style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', boxSizing: 'border-box', textDecoration: 'none', textAlign: 'left', padding: '7px 10px', marginLeft: retrait,
        border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, color: TXT, fontFamily: 'inherit',
        background: s.id === activeId ? ACCENT_CLAIR : 'transparent', fontWeight: s.id === activeId ? 800 : 500 }}
      onMouseEnter={e => { if (s.id !== activeId) e.currentTarget.style.background = '#f1f5f9'; }}
      onMouseLeave={e => { if (s.id !== activeId) e.currentTarget.style.background = 'transparent'; }}>
      <span style={{ fontSize: 17, flexShrink: 0 }} aria-hidden="true"><Emo e={s.icon} t={18}/></span>
      <span style={{ flex: 1 }}>{s.label}</span>
      {OUTILS_COMPTES.includes(s.id) && !profil && <span data-outil-cadenas={s.id} style={{ fontSize: 12.5, fontWeight: 700, color: TXT2, whiteSpace: 'nowrap' }}><span aria-hidden="true">🔒 </span>avec un compte</span>}
      {s.id === activeId && <span aria-hidden="true">●</span>}
      {validees.has(String(s.id)) && <PastilleFaite />}
    </a>
  );
  // Parties du programme sans simulation (ou couvertes en partie) : en grisé, non cliquables, avec l'état écrit en toutes lettres
  const avenirListe = g => {
    let theme = null;
    return (
      <ul style={{ listStyle: 'none', margin: g.label ? '0 0 0 8px' : 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {g.avenirItems.map((x, i) => {
          const entete = x.th !== theme; theme = x.th;
          return (
            <li key={i}>
              {entete && <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 0.4, textTransform: 'uppercase', color: TXT2, margin: '6px 0 2px' }}>{x.th}</div>}
              <div style={{ padding: '5px 9px', border: `1.5px ${x.e === 'partiel' ? 'solid' : 'dashed'} #94a3b8`, borderRadius: 10, fontSize: 13, lineHeight: 1.35, color: '#64748b', background: '#f8fafc' }}>
                <span style={{ display: 'inline-block', marginRight: 6, padding: '0 6px', border: '1.5px solid #64748b', borderRadius: 999, fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.3,
                  ...(x.e === 'partiel' ? { background: '#64748b', color: 'white' } : {}) }}>{x.e === 'partiel' ? 'en partie' : 'à venir'}</span>
                {x.t}
                {x.e === 'partiel' && x.reste && <span style={{ display: 'block', marginTop: 2, fontSize: 12 }}>Manque : {x.reste}</span>}
                {x.e === 'partiel' && x.chap && <button onClick={() => allerChap(x.chap)} style={{ display: 'block', marginTop: 3, padding: 0, border: 'none', background: 'none', cursor: 'pointer', color: VERT, fontWeight: 800, fontSize: 12, fontFamily: 'inherit', textDecoration: 'underline' }}>Voir ce qui existe <span aria-hidden="true">▶</span></button>}
              </div>
            </li>
          );
        })}
      </ul>
    );
  };
  const groupe = (g, k) => g.sousEntete ? (
    <div key={k} role="heading" aria-level={4} style={{ breakAfter: 'avoid', breakInside: 'avoid', fontSize: 12.5, fontWeight: 800, color: VERT, paddingLeft: 2, marginTop: 4, marginBottom: 2 }}>{g.sousEntete}</div>
  ) : (
    <div key={k} style={{ minWidth: 0, breakInside: 'avoid', paddingBottom: 12 }}>
      {g.label && <div style={{ fontSize: 14.5, fontWeight: 800, color: TXT, background: ACCENT_CLAIR, borderLeft: `4px solid ${VERT}`, borderRadius: 6, padding: '5px 10px', margin: '6px 0 4px', lineHeight: 1.3 }}><AvecPicto texte={g.label}/>{g.chap && <button data-page-chapitre-lien={g.chap} onClick={() => allerChap(g.chap)} title="Simulations et exercices d’entraînement de ce chapitre" style={{ display: 'block', marginTop: 3, padding: 0, border: 'none', background: 'none', cursor: 'pointer', color: VERT, fontWeight: 800, fontSize: 12.5, fontFamily: 'inherit', textDecoration: 'underline' }}><span aria-hidden="true">📚</span> {g.sims.length || (g.plusLoin || []).length ? 'Page du chapitre : simulations + exercices' : 'Page du chapitre : exercices'} <span aria-hidden="true">▶</span></button>}</div>}
      {g.avenirItems ? avenirListe(g) : g.contenu ? <div style={{ marginLeft: g.label ? 8 : 0 }}>{g.contenu({ aller })}</div> : <div style={{ display: 'flex', flexDirection: 'column', marginLeft: g.label ? 8 : 0 }}>{g.sims.map(s => lienSim(s))}{(g.liens || []).map(l => <a key={l.href} href={l.href} {...(l.interne ? {} : { target: "_blank", rel: "noopener" })} title={l.desc} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 8, fontSize: 14, color: TXT, textDecoration: 'none', fontFamily: 'inherit', fontWeight: 500 }} onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}><span style={{ fontSize: 17, flexShrink: 0 }} aria-hidden="true"><Pic n={l.icone}/></span><span style={{ flex: 1 }}>{l.label}</span><span aria-hidden="true" style={{ fontSize: 12, color: TXT2 }}>{l.interne ? "›" : "↗"}</span></a>)}{(g.outils || []).length > 0 && <div data-menu-outils-chapitre><div style={{ fontSize: 12.5, fontWeight: 800, color: TXT2, padding: '6px 10px 0' }}>Outils pour vos mesures</div>{g.outils.map(s => lienSim(s, 8))}</div>}{(g.plusLoin || []).length > 0 && <details data-plus-loin open={g.plusLoin.some(x => x.id === activeId) || undefined} style={{ marginTop: 2 }}><summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: TXT2, padding: '6px 10px', minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center' }}>▸ 🚀 Pour aller plus loin ({g.plusLoin.length})</summary>{g.plusLoin.map(s => lienSim(s))}</details>}{(g.jeux || []).filter(id => jeuOuvert(id, !!profil?.admin) && JEUX_CATALOGUE[id]).map(id => lienSim({ id, icon: JEUX_CATALOGUE[id].icone, label: `${JEUX_CATALOGUE[id].nom} (jeu)`, desc: JEUX_CATALOGUE[id].accroche }))}</div>}
    </div>
  );
  // Les rubriques (intitulés « entete ») se replient : on découpe la liste à plat en sections « intitulé + chapitres qui suivent »
  const groupesRepliables = m => {
    const sections = [];
    m.groupes.forEach(g => {
      if (g.entete) sections.push({ entete: g.entete, groupes: [] });
      else if (sections.length) sections[sections.length - 1].groupes.push(g);
      else sections.push({ entete: null, groupes: [g] });
    });
    return sections.flatMap((sec, i) => {
      if (!sec.entete) return sec.groupes.map((g, k) => groupe(g, `${m.key}-${i}-${k}`));
      const cle = `${m.key}|${sec.entete}`;
      const nbSims = sec.groupes.reduce((n, g) => n + (g.sims?.length || 0) + (g.avenirItems?.length || 0), 0);
      const avenir = sec.groupes.some(g => g.avenirItems);
      const contientActif = sec.groupes.some(g => g.sims?.some(x => x.id === activeId) || g.outils?.some(x => x.id === activeId) || g.plusLoin?.some(x => x.id === activeId));
      const deplie = rubriquesOuvertes[cle] ?? contientActif;
      return [
        <div key={`${cle}-t`} role="heading" aria-level={3} style={{ columnSpan: 'all', borderBottom: `2px solid ${BORD}`, marginTop: i ? 8 : 0 }}>
          <button onClick={() => setRubriquesOuvertes(o => ({ ...o, [cle]: !deplie }))} aria-expanded={deplie}
            style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '4px 2px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
              fontSize: 13, fontWeight: 800, letterSpacing: 0.6, textTransform: 'uppercase', color: TXT2 }}>
            <span aria-hidden="true" style={{ fontSize: 10, width: 12 }}>{deplie ? '▼' : '▶'}</span>
            <span style={{ flex: 1 }}>{sec.entete}</span>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0, textTransform: 'none' }}>{avenir ? `${nbSims} partie${nbSims > 1 ? 's' : ''} du programme` : `${nbSims} simulation${nbSims > 1 ? 's' : ''}`}</span>
          </button>
        </div>,
        ...(deplie ? sec.groupes.map((g, k) => groupe(g, `${cle}-${k}`)) : []),
      ];
    });
  };

  // Boutons des niveaux disposés en pyramide (grand menu et menu du téléphone) : sel = niveau surligné, choisir(clé) au clic
  const boutonsNiveaux = (sel, choisir) => (
  disposerNiveaux(menusSims).map(({ m, large: pleine, intitules, vide }) => vide ? <span key="vide" aria-hidden="true"/> : m && m.key === 'THEMES' ? [
                // « Par thème » n'est pas un niveau : séparé par « ou » et dessiné autrement (autre façon de chercher)
                <div key="ou-themes" aria-hidden="true" style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0 2px', color: TXT2, fontSize: 12, fontWeight: 700 }}>
                  <span style={{ flex: 1, height: 1, background: BORD }} />ou<span style={{ flex: 1, height: 1, background: BORD }} />
                </div>,
                <button key={m.key} role="tab" aria-selected={m.key === sel} onClick={() => choisir(m.key)} data-niveau-menu={m.key}
                  style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', padding: '9px 12px', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit',
                    background: m.key === sel ? ACCENT : 'linear-gradient(135deg, #e8f0fa, #eaf6f4 60%, #fbf1e6)', color: m.key === sel ? '#fff' : TXT,
                    border: `2px solid ${m.key === sel ? ACCENT : '#b9cde4'}` }}>
                  <span aria-hidden="true" style={{ display: 'inline-grid', placeItems: 'center', width: 34, height: 34, borderRadius: 10, background: m.key === sel ? 'rgba(255,255,255,.15)' : '#fff', color: m.key === sel ? '#fff' : ACCENT, flex: 'none' }}><Pic n="compass" t={22}/></span>
                  <span style={{ display: 'grid', lineHeight: 1.2 }}>
                    <span style={{ fontSize: 15, fontWeight: 800 }}>Par thème</span>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: m.key === sel ? '#dce9f7' : TXT2 }}>16 thèmes, de la 2de au BTS</span>
                  </span>
                </button>,
              ] : intitules ? ['Voie technologique', 'Voie générale'].map((t, i) => (
                <div key={t} aria-hidden="true" style={{ gridColumn: i ? 'auto' : 'span 2', textAlign: 'center', fontSize: 11.5, fontWeight: 700, color: TXT2, marginTop: 6, marginBottom: -2, whiteSpace: 'nowrap' }}>{t}</div>
              )) : (
                <button key={m.key} role="tab" aria-selected={m.key === sel} onClick={() => choisir(m.key)} data-niveau-menu={m.key}
                  style={{ gridColumn: pleine ? '1 / -1' : 'auto', justifySelf: pleine ? 'center' : 'stretch', width: pleine ? 'calc(50% - 3px)' : '100%', minWidth: pleine ? 96 : 0,
                    textAlign: 'center', padding: '10px 2px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14.5, fontWeight: m.key === sel ? 800 : 600, whiteSpace: 'nowrap',
                    background: teinteNiveau(m.key)[m.key === sel ? 1 : 0], color: TXT, border: `2px solid ${m.key === sel ? TXT : teinteNiveau(m.key)[1]}` }}
                  onMouseEnter={e => { e.currentTarget.style.background = teinteNiveau(m.key)[1]; }}
                  onMouseLeave={e => { e.currentTarget.style.background = teinteNiveau(m.key)[m.key === sel ? 1 : 0]; }}>
                  <AvecPicto texte={m.label}/>
                </button>
              ))
  );

  const bouton = (actif, ouvertM) => ({
    display: 'inline-flex', alignItems: 'center', gap: 5, padding: '8px 12px', border: 'none', background: ouvertM ? '#f1f5f9' : 'transparent',
    borderBottom: `4px solid ${actif ? VERT : 'transparent'}`, borderRadius: '8px 8px 0 0', cursor: 'pointer', fontFamily: 'inherit',
    fontSize: 15, fontWeight: actif ? 800 : 600, color: TXT, whiteSpace: 'nowrap', height: HAUTEUR_ENTETE - 8,
  });

  // Déconnecté : bouton plein, avec un mot (« Se connecter »), pour qu'on comprenne tout de suite qu'un compte existe. Connecté : pastille discrète avec l'identifiant.
  const iconeCompte = (
    <button onClick={allerCompte} data-bouton-compte aria-label={profil ? `Mon compte (${profil.identifiant || profil.nom})` : 'Se connecter ou créer un compte'}
      title={profil ? `Mon compte : ${profil.identifiant || profil.nom}` : 'Se connecter ou créer un compte'}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: profil ? '6px 10px' : '7px 14px 7px 11px', borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit',
        border: `2px solid ${profil ? VERT : ACCENT}`, background: profil ? ACCENT_CLAIR : ACCENT, color: profil ? TXT : '#ffffff', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={profil ? TXT : '#ffffff'} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.500 4-6.500 8-6.500s7 2 8 6.500"/>
      </svg>
      {!profil && <span>{large ? 'Se connecter' : 'Connexion'}</span>}
      {profil && <span aria-hidden="true">✓</span>}
      {profil && large && <span style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis' }}>{profil.identifiant || profil.nom}</span>}
    </button>
  );

  // Quatre entrées : « Simulations » (les niveaux), « S'entraîner » (exercices par compétence et jeux), « Mes outils » (comptes connectés), « Mes devoirs » (élèves)
  const menusSims = menus.filter(m => !['OUTILS', 'COMP', 'JEUX'].includes(m.key));
  const menuOutils = menus.find(m => m.key === 'OUTILS');
  // « S'entraîner » : « Je m'entraîne ! » (niveau → chapitre → la page du chapitre) et les jeux. Ce ne sont pas des simulations : menu à part.
  const menuComp = menus.find(m => m.key === 'COMP'), menuJeux = menus.find(m => m.key === 'JEUX');
  const simsComp = menuComp?.groupes.flatMap(g => g.sims || []) || [];
  const menuEntrainer = (menuComp || menuJeux) ? { key: 'ENTR', label: "S'entraîner", groupes: [
    ...(simsComp.some(x => x.id === 38) ? [{ label: 'Réviser un chapitre', sims: simsComp.filter(x => x.id === 38) }] : []),
    // Les pages S'APP, ANA, REA et VAL ne sont plus au menu (décision du 15 déc.) : elles restent ouvertes par lien, par code et depuis le bas de « Je m'entraîne »
    ...(menuJeux ? menuJeux.groupes.map(g => ({ ...g, label: 'Jouer' })) : []),
  ] } : null;
  const entrainerActif = niveauActif === 'COMP' || [81, 113, 290, 291].includes(activeId);   // les jeux (liste JEUX_IDS d'App.jsx) sont rangés dans « S'entraîner »
  const simActif = menusSims.some(m => m.key === niveauActif);
  const nivMemo = contexteMemorise().niv;
  const cleSims = menusSims.some(m => m.key === selSims) ? selSims : (menusSims.some(m => m.key === niveauActif) ? niveauActif : (menusSims.some(m => m.key === nivMemo) ? nivMemo : menusSims[0]?.key));
  const menuSimsChoisi = menusSims.find(m => m.key === cleSims);
  const eleve = estEleve(session);
  const menuOuvert = ouvert === 'SIMS' ? null : [...menus, menuEntrainer].find(m => m && m.key === ouvert);
  const panneau = { position: 'absolute', left: 0, right: 0, top: '100%', background: 'white', borderBottom: `1px solid ${BORD}`,
    maxHeight: `calc(100vh - ${HAUTEUR_ENTETE}px)`, overflowY: 'auto', textAlign: 'left' };

  return (
    <header ref={ref} style={{ position: 'sticky', top: 0, zIndex: 30, height: HAUTEUR_ENTETE, transform: masque ? 'translateY(-110%)' : 'none', transition: 'transform 0.25s ease', background: 'white', borderBottom: `1px solid ${BORD}`,
      fontFamily: "'Nunito', 'Segoe UI', sans-serif" }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: '100%', padding: '0 clamp(16px, 2.5vw, 32px)', maxWidth: 1920, margin: '0 auto', boxSizing: 'border-box' }}>
        <a href="?" onClick={e => { e.preventDefault(); aller(0); }} aria-label="Paillasse virtuelle : retour à l'accueil" title="Retour à l'accueil"
          style={{ alignSelf: 'center', textDecoration: 'none', marginRight: large ? 14 : 0, flexShrink: 0 }}>
          <LogoPaillasse taille={38} avecTexte={large || window.innerWidth >= 380}/>
        </a>

        {large && <nav aria-label="Navigation principale" style={{ display: 'flex', alignItems: 'flex-end', gap: 2, flex: 1, minWidth: 0 }}>
          {menusSims.length > 0 && <button onClick={() => setOuvert(o => o === 'SIMS' ? null : 'SIMS')} aria-expanded={ouvert === 'SIMS'} aria-haspopup="true" data-menu-simulations
            style={bouton(simActif, ouvert === 'SIMS')}>
            Simulations<span aria-hidden="true" style={{ fontSize: 10 }}>{ouvert === 'SIMS' ? '▲' : '▼'}</span>
          </button>}
          {menuEntrainer && <button onClick={() => setOuvert(o => o === 'ENTR' ? null : 'ENTR')} aria-expanded={ouvert === 'ENTR'} aria-haspopup="true" data-menu-entrainer
            style={bouton(entrainerActif, ouvert === 'ENTR')}>
            S’entraîner<span aria-hidden="true" style={{ fontSize: 10 }}>{ouvert === 'ENTR' ? '▲' : '▼'}</span>
          </button>}
          {menuOutils && <button onClick={() => setOuvert(o => o === 'OUTILS' ? null : 'OUTILS')} aria-expanded={ouvert === 'OUTILS'} aria-haspopup="true" data-menu-outils
            style={bouton(niveauActif === 'OUTILS', ouvert === 'OUTILS')}>
            Mes outils<span aria-hidden="true" style={{ fontSize: 10 }}>{ouvert === 'OUTILS' ? '▲' : '▼'}</span>
          </button>}
          {eleve && <button onClick={() => aller(39)} data-menu-devoirs style={bouton(activeId === 39, false)}>Mes devoirs</button>}
        </nav>}
        {!large && <span style={{ flex: 1 }}/>}

        <span style={{ alignSelf: 'center', display: 'flex', gap: 8, alignItems: 'center' }}>
          {profil?.role === 'prof' && !espace && <button onClick={() => naviguer(40)} aria-label="Mes classes : devoirs et travaux des élèves" title="Mes classes : devoirs et travaux des élèves" data-bouton-classe
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: large ? '6px 13px' : '6px 9px', minHeight: 36, borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, border: `2px solid ${activeId === 40 ? ACCENT : BORD}`, background: activeId === 40 ? ACCENT_CLAIR : 'white', color: TXT, flexShrink: 0 }}><span aria-hidden="true">🏫</span>{large && 'Mes classes'}</button>}
          {espace && <BoutonEspace ouvert={ouvert === 'espace'} surOutil={[324, 325, 326].includes(activeId)} large={large} onClick={() => setOuvert(o => o === 'espace' ? null : 'espace')} />}
          {large && <button onClick={() => setOuvert(o => o === 'code' ? null : 'code')} aria-expanded={ouvert === 'code'} title="Retrouver un exercice avec son code"
            style={{ padding: '6px 12px', borderRadius: 999, border: `2px solid ${BORD}`, background: ouvert === 'code' ? '#f1f5f9' : 'white', cursor: 'pointer', fontSize: 14, fontWeight: 700, color: TXT, fontFamily: 'inherit' }}>Code</button>}
          {iconeCompte}
          {!large && (
            <button onClick={() => setOuvert(o => o === 'mobile' ? null : 'mobile')} aria-expanded={ouvert === 'mobile'} aria-label="Menu"
              style={{ padding: '6px 11px', borderRadius: 10, border: `2px solid ${BORD}`, background: ouvert === 'mobile' ? '#f1f5f9' : 'white', cursor: 'pointer',
                fontSize: 15, fontWeight: 700, color: TXT, fontFamily: 'inherit' }}>
              <span aria-hidden="true">☰</span> Menu
            </button>
          )}
        </span>
      </div>

      {large && ouvert === 'SIMS' && menuSimsChoisi && (
        <div style={panneau} role="region" aria-label="Simulations" data-panneau-simulations>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px 16px 18px', boxSizing: 'border-box', display: 'flex', gap: 22, alignItems: 'flex-start' }}>
            {/* Niveaux disposés en « pyramide » (grand écran) : 2GT, puis 1STL | 1G, puis TSTL | TG, puis Post-bac — la voie technologique à gauche, la générale à droite */}
            <div role="tablist" aria-label="Niveau" data-niveaux-pyramide style={{ flex: '0 0 264px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, borderRight: `1px solid ${BORD}`, paddingRight: 14, alignContent: 'start' }}>
              {boutonsNiveaux(cleSims, k => setSelSims(k))}
            </div>
            <div style={{ flex: 1, minWidth: 0, columnWidth: 260, columnGap: 22 }}>
              {groupesRepliables(menuSimsChoisi)}
            </div>
          </div>
        </div>
      )}

      {large && menuOuvert && (
        <div style={panneau} role="region" aria-label={menuOuvert.label.replace(/^[^\p{L}\p{N}]+/u, '')}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px 16px 18px', boxSizing: 'border-box' }}>
            <div style={{ columnWidth: 260, columnGap: 22 }}>
              {groupesRepliables(menuOuvert)}
            </div>
          </div>
        </div>
      )}

      {espace && ouvert === 'espace' && <EspaceOutils naviguer={naviguer} fermer={() => setOuvert(null)} />}

      {large && ouvert === 'code' && (
        <div style={panneau} role="region" aria-label="Code d’un exercice">
          <div style={{ maxWidth: 420, margin: '0 auto', padding: '14px 16px 18px' }}>
            <SaisieCode simulations={simulations} onCode={(id, ex) => { setOuvert(null); naviguer(id, ex, false, true); }} />
          </div>
        </div>
      )}

      {!large && ouvert === 'mobile' && (
        <div style={panneau} role="region" aria-label="Menu">
          <div style={{ padding: '8px 12px 14px' }}>
            <div style={{ padding: '6px 10px 12px' }}><SaisieCode compact simulations={simulations} onCode={(id, ex) => { setOuvert(null); naviguer(id, ex, false, true); }} /></div>
            <button onClick={() => aller(0)} style={{ display: 'flex', width: '100%', padding: '10px', border: 'none', background: activeId === 0 ? ACCENT_CLAIR : 'transparent',
              borderRadius: 8, fontSize: 15, fontWeight: 700, color: TXT, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}><Pic n="home"/>Accueil</button>
            {eleve && <button onClick={() => aller(39)} data-menu-devoirs style={{ display: 'flex', width: '100%', padding: '11px 10px', border: 'none', borderTop: `1px solid ${BORD}`, background: activeId === 39 ? ACCENT_CLAIR : 'transparent',
              fontSize: 15.5, fontWeight: 700, color: TXT, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>Mes devoirs</button>}
            {menusSims.length > 0 && (
              <div style={{ borderTop: `1px solid ${BORD}` }}>
                <button onClick={() => setAccordeon(a => a === 'SIMS' ? null : 'SIMS')} aria-expanded={accordeon === 'SIMS'} data-menu-simulations
                  style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', padding: '11px 10px', border: 'none', background: 'transparent',
                    fontSize: 15.5, fontWeight: simActif ? 800 : 700, color: TXT, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                  <span>Simulations</span><span aria-hidden="true">{accordeon === 'SIMS' ? '▲' : '▼'}</span>
                </button>
                {accordeon === 'SIMS' && <div style={{ padding: '4px 4px 8px' }}>
                  {/* même pyramide que sur grand écran ; les chapitres du niveau touché s'affichent en dessous (toucher à nouveau pour refermer) */}
                  <div role="tablist" aria-label="Niveau" data-niveaux-pyramide style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, maxWidth: 320, margin: '0 auto 8px' }}>
                    {boutonsNiveaux(niveauMobile, k => setNiveauMobile(a => a === k ? null : k))}
                  </div>
                  {menusSims.filter(m => m.key === niveauMobile).map(m => <div key={m.key} style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6, borderTop: `1px solid ${BORD}` }}>{groupesRepliables(m)}</div>)}
                </div>}
              </div>
            )}
            {menuEntrainer && (
              <div style={{ borderTop: `1px solid ${BORD}` }}>
                <button onClick={() => setAccordeon(a => a === 'ENTR' ? null : 'ENTR')} aria-expanded={accordeon === 'ENTR'} data-menu-entrainer
                  style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', padding: '11px 10px', border: 'none', background: 'transparent',
                    fontSize: 15.5, fontWeight: entrainerActif ? 800 : 700, color: TXT, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                  <span>S’entraîner</span><span aria-hidden="true">{accordeon === 'ENTR' ? '▲' : '▼'}</span>
                </button>
                {accordeon === 'ENTR' && <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 8 }}>{groupesRepliables(menuEntrainer)}</div>}
              </div>
            )}
            {menuOutils && (
              <div style={{ borderTop: `1px solid ${BORD}` }}>
                <button onClick={() => setAccordeon(a => a === 'OUTILS' ? null : 'OUTILS')} aria-expanded={accordeon === 'OUTILS'} data-menu-outils
                  style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', padding: '11px 10px', border: 'none', background: 'transparent',
                    fontSize: 15.5, fontWeight: niveauActif === 'OUTILS' ? 800 : 700, color: TXT, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                  <span>Mes outils</span><span aria-hidden="true">{accordeon === 'OUTILS' ? '▲' : '▼'}</span>
                </button>
                {accordeon === 'OUTILS' && <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 8 }}>{groupesRepliables(menuOutils)}</div>}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
