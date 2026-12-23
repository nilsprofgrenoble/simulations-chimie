import { cheminSimulation } from "./slugs";
import { nomsSim } from "./suivi";
import { clicInterne } from "./liens";
import "./AccueilBlocs.css";
import { couleurCarte } from "./couleursNiveaux";
import "./AccueilPortes.css";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Pic } from "./Pictos";
import { IconeFichier } from "./IconeFichier";
import { interpreterCode, adresseSeance } from "./interpreterCode";
import { InstallerAppli } from "./InstallerAppli";
import { BoutonMail } from "./contact";
import { bilan, couverturesDuNiveau } from "./couverture";
import simGif from "./assets/accueil/sim.gif";
import simJpg from "./assets/accueil/sim.jpg";
import mesuresAnim from "./assets/mesures-tableur-grapheur.webp";
import mesuresFixe from "./assets/mesures-tableur-grapheur-fixe.webp";
import directAnim from "./assets/direct-question-reponses.webp";
import directFixe from "./assets/direct-question-reponses-fixe.webp";
import { CHAPITRES as TOUS_CHAPITRES, NIVEAUX_CHAPITRES, SIMS_HORS_MENU, simsDe } from "./chapitres";
import { themesOuverts } from "./simulations/themesVisibles";
// Entrée « Par thème » : liste des 16 thèmes (chargée seulement quand on la choisit)
const ThemesAccueil = lazy(() => import("./simulations/ThemePage").then(m => ({ default: m.ThemesAccueil })));

// ============================================================
//  ACCUEIL « TROIS PORTES » : le contenu de l'accueil rangé autour de trois visiteurs :
//  l'élève avec un code au tableau, le collègue (ou l'élève) qui découvre les simulations par niveau, la personne qui a un compte.
//  Puis un carrousel de trois cartes animées, et « Aussi sur le site ».
// ============================================================
const CHAPITRES = TOUS_CHAPITRES.map(c => ({ ...c, sims: c.sims.filter(id => !SIMS_HORS_MENU.has(id)) })).filter(c => c.sims.length > 0);
const sansEmoji = s => s.replace(/^[^\p{L}\d]+/u, '');
const NOMS = { '2GT': 'Seconde', '1G': 'Première spé', '1STL': 'Première STL', '1STI2D': 'Première STI2D', TG: 'Terminale spé', TSTL: 'Terminale STL', TSTI2D: 'Terminale STI2D', BTS: 'Post-bac' };
const ORDRE = ['2GT', '1STL', '1STI2D', '1G', 'TSTL', 'TSTI2D', 'TG', 'BTS'];   // une année par ligne, comme dans le menu
const abrege = k => (k === 'BTS' ? 'Post-bac' : k);
const nbSims = k => simsDe(CHAPITRES.filter(c => c.niveau === k)).length;   // une simulation rangée dans deux chapitres compte une fois
const MAX_PUCES = 8;
// Pourcentage de programme couvert, par programme (la Terminale STL en a deux ; le BTS n'a pas de barre)
// Au-delà de deux programmes (BTS : Analyse, Synthèse, Formulation), la tuile, étroite sur téléphone, montre un seul pourcentage global
const couvertures = k => {
  const progs = couverturesDuNiveau(k);
  if (progs.length > 2) return [{ id: k, label: k, pct: bilan(progs.flatMap(p => p.parties)).pourcent }];
  return progs.map(p => ({ id: p.id, label: p.label, pct: bilan(p.parties).pourcent }));
};
// Page de connexion avec le bon choix déjà fait (?profil=prof pour les enseignants)
function versCompte(onStart, role) {
  try { const u = new URL(window.location.href); u.search = ''; u.searchParams.set('sim', '39'); if (role === 'prof') u.searchParams.set('profil', 'prof'); window.history.replaceState(null, '', u.toString()); } catch { /* sans adresse : le choix se fait sur la page */ }
  onStart(39);
}

// Une seule case pour tous les codes : 6 chiffres = séance en direct (page « Rejoindre une séance », code déjà rempli) ;
// lettres + numéro (SIM132, ANA23, VAL181…) = simulation ou exercice.
function CodeUnique({ onStart, onCode, simulations }) {
  const [v, setV] = useState('');
  const [msg, setMsg] = useState('');
  const envoyer = e => {
    e.preventDefault();
    const r = interpreterCode(v, simulations);
    if (r.erreur) { setMsg(r.erreur); return; }
    if (r.seance) { adresseSeance(r.seance); onStart(352); return; }
    onCode(r.sim, r.ex);
  };
  return (
    <form className="am-code" onSubmit={envoyer}>
      <label htmlFor="am-code-seance">Ouvrir avec un code</label>
      <div className="am-code-ligne">
        <input id="am-code-seance" value={v} onChange={e => { setV(e.target.value.slice(0, 12)); setMsg(''); }} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="go" placeholder="123 456 ou SIM132" aria-describedby={msg ? 'am-code-msg' : undefined} />
        <button type="submit" className="am-bouton am-bouton-or">Ouvrir</button>
      </div>
      {msg ? <div role="alert" id="am-code-msg" className="am-erreur">{msg}</div> : <p className="am-aide-code"><span className="am-aide-longue">Au tableau, sur une fiche ou dans un devoir : 6 chiffres pour une séance en direct, lettres et numéro pour une simulation ou un exercice.</span><span className="am-aide-courte">6 chiffres : séance en direct · lettres + numéro : simulation ou exercice</span></p>}
    </form>
  );
}

function Chapitres({ niveau, onStart }) {
  const [tous, setTous] = useState(false);
  const chaps = CHAPITRES.filter(c => c.niveau === niveau);
  const vus = tous ? chaps : chaps.slice(0, MAX_PUCES);
  const [fond, encre] = couleurCarte(niveau);
  return (
    <div className="am-chaps" style={{ '--am-fond': fond, '--am-ink': encre, '--am-puce': encre === '#ffffff' ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.28)' }} data-niveau-ouvert={niveau}>
      <p className="am-chaps-titre"><b>{NOMS[niveau]}</b> · {nbSims(niveau)} simulation{nbSims(niveau) > 1 ? 's' : ''}, {chaps.length} chapitre{chaps.length > 1 ? 's' : ''}</p>
      <ul className="am-puces">
        {vus.map(c => <li key={c.id}><a href={cheminSimulation(c.sims[0], nomsSim[c.sims[0]] || '', import.meta.env.BASE_URL)} onClick={clicInterne(() => onStart(c.sims[0]))}>{sansEmoji(c.label)}</a></li>)}
      </ul>
      {chaps.length > MAX_PUCES && <button type="button" className="am-plus" onClick={() => setTous(t => !t)}>{tous ? 'Réduire la liste' : `Voir les ${chaps.length} chapitres`}</button>}
    </div>
  );
}

function Connecte({ profil, onStart }) {
  if (profil?.role === 'prof') return <button type="button" className="am-bouton" onClick={() => onStart(40)} data-classes>Mes classes</button>;
  if (profil) return <button type="button" className="am-bouton" onClick={() => onStart(39)}>Mes devoirs et mon profil</button>;
  return null;
}

function Outils({ onStart, energyUrl }) {
  return (
    <section className="am-plus-site" aria-label="Aussi sur le site">
      <h2>Aussi sur le site</h2>
      <ul className="am-outils">
        <li><button type="button" onClick={() => onStart(324)}><IconeFichier type="tableur" t={30}/><span>Tableur</span></button></li>
        <li><button type="button" onClick={() => onStart(325)}><IconeFichier type="texte" t={30}/><span>Texte</span></button></li>
        <li><button type="button" onClick={() => onStart(104)}><Pic n="trophy" t={28}/><span>Classement</span></button></li>
        <li><a href={energyUrl}><Pic n="bolt" t={28}/><span>Energy@School</span></a></li>
        <li><button type="button" onClick={() => onStart(105)}><Pic n="users" t={28}/><span>Pour les enseignants</span></button></li>
      </ul>
      <details className="am-details"><summary>Installer l’application, contacter l’auteur</summary>
        <div className="am-details-corps"><InstallerAppli />
          <BoutonMail libelle={<><Pic n="mail"/>Me contacter</>} sujet="Besoin d'un coup de main pour ma classe — Paillasse virtuelle" couleur="#0b4f94" plein/>
        </div>
      </details>
    </section>
  );
}


// Image fixe légère affichée tout de suite (plus de cadre gris) ; l'animation prend sa place quand elle est chargée et que la carte est visible.
// Sur un appareil qui réduit les animations, l'image fixe reste.
function ImageParesseuse({ gif, fixe, alt }) {
  const ref = useRef(null);
  const [vue, setVue] = useState(() => typeof IntersectionObserver === 'undefined');   // sans observateur : on charge tout de suite
  const [animPrete, setAnimPrete] = useState(false);
  const calme = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setVue(true); io.disconnect(); } }, { rootMargin: '150px 150px 150px 150px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vue || calme) return undefined;
    let annule = false;
    const im = new Image();
    im.onload = () => { if (!annule) setAnimPrete(true); };
    im.src = gif;
    return () => { annule = true; };
  }, [vue, calme, gif]);
  return <div className="ab-cap" ref={ref}><img src={animPrete && !calme ? gif : fixe} alt={alt} width="720" height="326" style={{ display: 'block' }} /></div>;
}

// Trois cartes animées : ce qu'on fait avec la Paillasse. Sur téléphone, une carte à la fois (la suivante dépasse) ; points de navigation.
function Carrousel({ onStart, profil }) {
  const eleve = profil?.role === 'eleve', prof = profil?.role === 'prof';
  const cartes = [
    { cle: 'sim', titre: 'Simuler', sous: 'Comprendre en manipulant', gif: simGif, jpg: simJpg, alt: 'Animation : une simulation de titrage, parcours guidé puis exploration libre et défi',
      texte: 'Manipuler, se tromper, recommencer : simulations, exercices et fiches de la seconde au post-bac.', pastille: 'Ouvert à tous',
      actions: [{ t: 'Choisir mon niveau', f: () => { const e = document.getElementById('titre-niveaux'); if (e) { e.scrollIntoView({ behavior: 'smooth', block: 'start' }); } } }] },
    { cle: 'direct', titre: 'Questions en direct', sous: 'Toute la classe répond, en une minute', gif: directAnim, jpg: directFixe, alt: 'Animation : au tableau, une question et le nombre d’élèves qui ont répondu ; sur le téléphone de l’élève, sa réponse ; puis la correction (« Bravo, c’est juste ! ») et le top 5 de la séance',
      texte: prof || eleve
        ? 'Une question au tableau, les élèves répondent sur leur téléphone avec un code, sans compte. Réponses et classement s’affichent en direct.'
        : 'Une question au tableau ; les élèves répondent sur leur téléphone, sans compte. Vous : compte enseignant gratuit, créé en 2 min.',
      pastille: prof || eleve ? 'Disponible' : 'Élèves sans compte',
      actions: prof ? [{ t: 'Essayer une séance', f: () => onStart(349) }, { t: 'Mes classes', f: () => onStart(40) }]
        : eleve ? [{ t: 'Rejoindre avec un code', f: () => onStart(352) }]
        : [{ t: 'Essayer (2 min)', f: () => onStart(349) }, { t: 'Rejoindre avec un code', f: () => onStart(352) }] },
    { cle: 'classe', titre: 'Exploiter ses mesures en classe', sous: 'TP, tableur et devoirs rendus', gif: mesuresAnim, jpg: mesuresFixe, alt: 'Animation : des mesures de tension et d’intensité saisies dans le tableur, les points qui apparaissent dans le graphique, puis la droite de modélisation avec son coefficient k = 0,22',
      texte: 'Recevoir un TP à compléter, saisir et tracer ses mesures dans le tableur, rédiger son compte rendu, le rendre et lire le retour de l’enseignant.', pastille: profil ? 'Disponible' : 'Avec un compte',
      actions: profil
        ? [{ t: eleve ? 'Mes devoirs' : 'Mes classes', f: () => onStart(eleve ? 39 : 40) }, { t: 'Tableur', f: () => onStart(324) }]
        : [{ t: 'Donner un devoir (essai)', f: () => onStart(357) }, { t: 'Voir ce que ça permet', f: () => onStart(105) }] },
  ];
  const piste = useRef(null);
  const [courante, setCourante] = useState(0);
  const surDefilement = () => {
    const p = piste.current;
    if (!p) return;
    let meilleur = 0, ecart = Infinity;
    Array.from(p.children).forEach((c, i) => { const e = Math.abs(c.offsetLeft - p.scrollLeft); if (e < ecart) { ecart = e; meilleur = i; } });
    setCourante(meilleur);
  };
  const aller = i => {
    const p = piste.current, c = p?.children[i];
    if (!c) return;
    const doux = !(typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    p.scrollTo({ left: c.offsetLeft, behavior: doux ? 'smooth' : 'auto' });
  };
  return (
    <section className="am-carrousel" aria-labelledby="titre-carrousel">
      <h2 id="titre-carrousel">Ce qu’on fait avec la Paillasse</h2>
      <div className="ab-pieces-zone">
        <div className="ab-pieces am-pieces" ref={piste} onScroll={surDefilement} role="group" aria-label="Trois façons de s’en servir">
          {cartes.map(c => (
            <div key={c.cle} className={`ab-piece${c.cle === 'classe' && !profil ? ' ab-piece-compte' : ''}`} data-piece={c.cle}>
              <ImageParesseuse gif={c.gif} fixe={c.jpg} alt={c.alt} />
              <span className={c.cle === 'sim' ? 'ab-pill' : 'ab-pill ab-pill-clair'}>{c.pastille}</span>
              <h3>{c.titre}</h3>
              <div className="ab-piece-sous">{c.sous}</div>
              <p>{c.texte}</p>
              <span className="ab-piece-actions">{c.actions.map(a => <button key={a.t} type="button" className="ab-bouton" onClick={a.f}>{a.t}</button>)}</span>
            </div>
          ))}
        </div>
        <div className="ab-points" role="group" aria-label="Choisir une carte">
          {cartes.map((c, i) => <button key={c.cle} type="button" className="ab-point" aria-current={courante === i ? 'true' : undefined} aria-label={`${c.titre} (${i + 1} sur ${cartes.length})`} onClick={() => aller(i)} />)}
        </div>
      </div>
    </section>
  );
}

// ---------------- Les trois portes ----------------
function MaquetteA({ onStart, onCode, session, simulations, energyUrl }) {
  const profil = session?.profil;
  const [niv, setNiv] = useState(null);
  const [mode, setMode] = useState('niveau');   // « Par niveau » (d'office) | « Par thème » (administrateur seulement tant que THEMES_VISIBLES est false)
  const parTheme = themesOuverts(!!profil?.admin) && mode === 'theme';
  return (
    <div className={`am am-a${profil ? ' am-connecte' : ''}`}>
      <header className="am-titre"><h1>Paillasse virtuelle</h1><p>Simulations et exercices, devoirs, questions en direct et outils de mesure, de la Seconde au post-bac.</p></header>
      <section className="am-porte am-porte-code" aria-label="Élève : rejoindre une séance" style={{ gridArea: 'code' }}>
        <span className="am-etiquette">Élève</span>
        <CodeUnique onStart={onStart} onCode={onCode} simulations={simulations} />
      </section>
      <section className="am-porte am-porte-niveaux" aria-label="Découvrir les simulations par niveau" style={{ gridArea: 'niv' }}>
        <h2 id="titre-niveaux">{parTheme ? 'Les simulations, par thème' : 'Les simulations, par niveau'}</h2>
        {themesOuverts(!!profil?.admin) && <div className="am-mode" role="group" aria-label="Ranger les simulations">
          <button type="button" aria-pressed={!parTheme} onClick={() => setMode('niveau')} data-mode="niveau">Par niveau</button>
          <button type="button" aria-pressed={parTheme} onClick={() => setMode('theme')} data-mode="theme">Par thème</button>
        </div>}
        {parTheme ? <Suspense fallback={<p className="am-aide">Chargement…</p>}><ThemesAccueil onStart={onStart} /></Suspense> : <>
        <div className="am-tuiles am-annees" role="group" aria-label="Choisir un niveau">
          {[...NIVEAUX_CHAPITRES].sort((a, b) => ORDRE.indexOf(a.key) - ORDRE.indexOf(b.key)).map(n => {
            const [fond, encre] = couleurCarte(n.key);
            const cv = couvertures(n.key);
            return (
              <button key={n.key} type="button" className="am-tuile" aria-pressed={niv === n.key} style={{ '--am-fond': fond, '--am-ink': encre }} onClick={() => setNiv(niv === n.key ? null : n.key)} data-niveau={n.key}>
                <b>{abrege(n.key)}</b>
                <span>{NOMS[n.key]}</span>
                <small>{nbSims(n.key)} simulation{nbSims(n.key) > 1 ? 's' : ''}</small>
                {cv.length > 0
                  ? <span className="am-couv" data-couverture={n.key} title="Part du programme officiel couverte par les simulations (estimation)">{cv.map(c => <span key={c.id}><i aria-hidden="true"><em style={{ width: `${c.pct}%` }} /></i>{cv.length > 1 ? `${c.label} ` : ''}<b>{c.pct} %</b>{cv.length > 1 ? '' : ' couvert'}</span>)}</span>
                  : <span className="am-couv am-couv-bts">Référentiel BTS MDC / IUT</span>}
              </button>);
          })}
        </div>
        {niv ? <Chapitres niveau={niv} onStart={onStart} /> : <p className="am-aide">Touchez votre niveau pour voir ses chapitres, puis un chapitre pour ouvrir sa première simulation.</p>}
        </>}
      </section>
      <section className="am-porte am-porte-compte" aria-label="J’ai un compte" style={{ gridArea: 'compte' }}>
        <h2>J’ai un compte</h2>
        {profil ? <Connecte profil={profil} onStart={onStart} /> : (<>
          <p className="am-phrase-prof">Enseignant·e : classes, devoirs et questions en direct avec un compte gratuit.</p>
          <div className="am-cartes-compte" role="group" aria-label="Se connecter">
            <button type="button" className="am-carte-compte" onClick={() => versCompte(onStart, 'eleve')} data-connexion-eleve>
              <span aria-hidden="true" className="am-carte-icone" style={{ background: '#fdeccb' }}><Pic n="user" t={24}/></span>
              <span><b>Je suis élève</b><small>Me connecter</small></span>
            </button>
            <button type="button" className="am-carte-compte" onClick={() => versCompte(onStart, 'prof')} data-connexion-prof>
              <span aria-hidden="true" className="am-carte-icone" style={{ background: '#dce9f7' }}><Pic n="users" t={24}/></span>
              <span><b>Je suis enseignant·e</b><small>Mes classes, créer un compte</small></span>
            </button>
          </div></>)}
      </section>
      <div style={{ gridArea: 'carr' }}><Carrousel onStart={onStart} profil={profil} /></div>
      <div style={{ gridArea: 'plus' }}><Outils onStart={onStart} energyUrl={energyUrl} /></div>
    </div>
  );
}

export const AccueilPortes = MaquetteA;
