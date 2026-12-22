import "./AccueilBlocs.css";
import { BoutonMail } from "./contact";
import { lazy, Suspense, useState, useEffect, useRef, useCallback } from "react";
const SimulationClassement = lazy(() => import("./simulations/Classement").then(m => ({ default: m.SimulationClassement })));
import { ACCENT } from "./theme";
import { useDefisProf } from "./defisProfServeur";
import { prochainDefi, ESSAI_DEFI } from "./defisProfModele";
import { Pic } from "./Pictos";
import { CHAPITRES as TOUS_CHAPITRES, NIVEAUX_CHAPITRES, SIMS_HORS_MENU } from "./chapitres";
import { BarresCouverture, ResteACouvrir } from "./Couverture";
import { RubriquesBTS } from "./RubriquesBTS";
const CHAPITRES = TOUS_CHAPITRES.map(c => ({ ...c, sims: c.sims.filter(id => !SIMS_HORS_MENU.has(id)) })).filter(c => c.sims.length > 0);

// ============================================================
//  PAGE D'ACCUEIL : texte de présentation, récapitulatif des niveaux et de leurs chapitres,
//  simulation mise en avant, Energy@School, contact et rappel discret du compte.
//  (Les simulations se trouvent dans les menus de l'en-tête.)
// ============================================================
const lien = { all: 'unset', cursor: 'pointer', color: ACCENT, fontWeight: 700, textDecoration: 'underline' };

import { SaisieCode } from "./SaisieCode";
import simGif from "./assets/accueil/sim.gif";
import simJpg from "./assets/accueil/sim.jpg";
import outilGif from "./assets/accueil/outil.gif";
import outilJpg from "./assets/accueil/outil.jpg";
import classeGif from "./assets/accueil/classe.gif";
import classeJpg from "./assets/accueil/classe.jpg";
import directAnim from "./assets/direct-en-une-minute.webp";
import directFixe from "./assets/direct-en-une-minute-fixe.webp";
import { InstallerAppli } from "./InstallerAppli";

// Niveau mémorisé sur l'appareil : celui déjà consulté sur l'accueil, sinon celui choisi dans « Je m'entraîne »
function niveauMemorise(cles) {
  try {
    for (const k of ['accueil-niveau-v1', 'entrainement-niveau-v1']) {
      const v = JSON.parse(window.localStorage.getItem(k) || 'null');
      if (cles.includes(v)) return v;
    }
  } catch { /* stockage indisponible : on part du premier niveau */ }
  return cles[0];
}

// Les niveaux : grille de blocs sur grand écran ; sur téléphone, une seule « lame » par niveau,
// qu'on fait glisser sur le côté ou qu'on choisit avec les pastilles (la carte suivante dépasse un peu).
function NiveauxParNiveau({ onStart, niveaux, classes, sansEmoji }) {
  const cles = NIVEAUX_CHAPITRES.map(n => n.key);
  const [actif, setActif] = useState(() => niveauMemorise(cles));
  const piste = useRef(null);
  const minuteur = useRef(null);
  const calme = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const defiler = useCallback((cle, doux) => {
    const p = piste.current, carte = p?.querySelector(`[data-niv="${cle}"]`);
    if (!p || !carte || p.scrollWidth <= p.clientWidth + 1) return;   // grille de grand écran : rien à faire glisser
    p.scrollTo({ left: carte.offsetLeft, behavior: doux && !calme() ? 'smooth' : 'auto' });
  }, []);

  // Au premier affichage : se placer sur le niveau mémorisé, sans animation
  const actifInitial = useRef(actif);
  useEffect(() => { defiler(actifInitial.current, false); }, [defiler]);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  // Sur téléphone, la lame prend la hauteur du niveau affiché (les niveaux n'ont pas tous autant de chapitres)
  useEffect(() => {
    const p = piste.current, carte = p?.querySelector(`[data-niv="${actif}"]`);
    if (!p || !carte) return undefined;
    const mesurer = () => p.style.setProperty('--ab-h', `${carte.offsetHeight}px`);
    mesurer();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(mesurer);
    ro.observe(carte);
    return () => ro.disconnect();
  }, [actif]);

  const choisir = cle => {
    setActif(cle);
    try { window.localStorage.setItem('accueil-niveau-v1', JSON.stringify(cle)); } catch { /* sans importance */ }
  };
  // Pendant le balayage, la pastille suit la carte la plus proche
  const surDefilement = () => {
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => {
      const p = piste.current;
      if (!p || p.scrollWidth <= p.clientWidth + 1) return;
      let meilleur = actif, ecart = Infinity;
      p.querySelectorAll('[data-niv]').forEach(c => {
        const e = Math.abs(c.offsetLeft - p.scrollLeft);
        if (e < ecart) { ecart = e; meilleur = c.dataset.niv; }
      });
      if (meilleur !== actif) choisir(meilleur);
    }, 80);
  };
  const toucher = cle => { choisir(cle); defiler(cle, true); };

  return (
    <div className="ab-niveaux">
      <div className="ab-ongl" role="group" aria-label="Choisir un niveau">
        {NIVEAUX_CHAPITRES.map(n => (
          <button key={n.key} type="button" className={`ab-ong ${classes[n.key]}`} aria-current={actif === n.key ? 'true' : undefined} onClick={() => toucher(n.key)}>{n.key === 'BTS' ? 'Post-bac' : n.key}</button>
        ))}
      </div>
      <div className="ab-piste" ref={piste} onScroll={surDefilement}>
        {NIVEAUX_CHAPITRES.map(n => {
          const chaps = CHAPITRES.filter(c => c.niveau === n.key);
          const nb = chaps.reduce((t, c) => t + c.sims.length, 0);
          return (
            <section key={n.key} data-niv={n.key} className={`ab-niv ${classes[n.key]}`} aria-label={niveaux[n.key]}>
              <span className="ab-abbr" aria-hidden="true">{n.key === 'BTS' ? 'Post-bac' : n.key}</span>
              <h3>{n.key === 'BTS' ? 'BTS MDC / IUT' : niveaux[n.key]}</h3>
              {n.key === 'BTS' && <p className="ab-precis">Référentiel du BTS Métiers de la chimie ; utilisable en IUT selon vos programmes locaux.</p>}
              <p className="ab-nb">{nb} simulation{nb > 1 ? 's' : ''} · {chaps.length} chapitre{chaps.length > 1 ? 's' : ''}</p>
              <BarresCouverture niveau={n.key} />
              <details className="ab-chaps">
                <summary>Voir les {chaps.length} chapitre{chaps.length > 1 ? 's' : ''}</summary>
                {n.key === 'BTS'
                  ? <RubriquesBTS chaps={chaps} sansEmoji={sansEmoji} onStart={onStart} />
                  : (
                    <ul className="ab-puces">
                      {chaps.map(c => <li key={c.id}><button type="button" onClick={() => onStart(c.sims[0])}>{sansEmoji(c.label)}</button></li>)}
                    </ul>)}
              </details>
              <ResteACouvrir niveau={n.key} />
            </section>
          );
        })}
      </div>
    </div>
  );
}


// Les trois « pièces » du site : simuler, exploiter ses mesures, travailler en classe. Les captures sont animées (image fixe si l'appareil réduit les animations).
function Pieces({ onStart, profil }) {
  const eleve = profil?.role === 'eleve', prof = profil?.role === 'prof';
  const compte = () => onStart(39);
  const cartes = [
    { cle: 'sim', titre: 'Simuler', sous: 'Comprendre en manipulant', gif: simGif, jpg: simJpg, alt: 'Animation : une simulation de titrage, parcours guidé puis exploration libre et défi',
      texte: 'Manipuler, se tromper, recommencer : simulations, exercices et fiches de la seconde au post-bac.', ouvert: true,
      actions: [{ t: 'Choisir mon niveau', f: () => document.getElementById('titre-niveaux')?.scrollIntoView({ behavior: 'smooth' }) }] },
    { cle: 'outil', titre: 'Exploiter ses mesures', sous: 'Tableur · texte', gif: outilGif, jpg: outilJpg, alt: 'Animation : des données dans le tableur, le graphique, puis deux modèles et leur intersection',
      texte: 'Saisir ses mesures, tracer et modéliser, rédiger son compte rendu avec ses graphiques.', ouvert: !!profil,
      actions: profil ? [{ t: 'Tableur', f: () => onStart(324) }, { t: 'Texte', f: () => onStart(325) }] : [{ t: 'Créer un compte pour l’essayer', f: compte }] },
    { cle: 'classe', titre: 'Travailler en classe', sous: 'Devoirs, parcours et retours', gif: classeGif, jpg: classeJpg, alt: 'Animation : un devoir dans Ma classe, suivi des travaux puis formation des groupes',
      texte: 'Recevoir ses devoirs (TP à compléter, parcours guidés, exercices), les faire seul ou en binôme, lire le retour de l’enseignant.', ouvert: !!profil,
      actions: eleve ? [{ t: 'Mes devoirs', f: () => onStart(39) }] : prof ? [{ t: 'Mon espace enseignant', f: () => onStart(40) }] : [{ t: 'Créer un compte pour l’essayer', f: compte }] },
    { cle: 'direct', titre: 'Questions en direct', sous: 'Toute la classe répond, en une minute', gif: directAnim, jpg: directFixe, alt: 'Animation : une question projetée au tableau, les réponses des élèves sur leur téléphone, puis le classement',
      texte: 'Une question au tableau, les élèves répondent sur leur téléphone avec un code, sans compte. Les réponses et le classement s’affichent en direct. Questions courtes, rattachées aux capacités du programme, de la Seconde au post-bac.', ouvert: true, pastille: prof ? 'Disponible' : 'Essai sans compte',
      actions: prof ? [{ t: 'Essayer une séance', f: () => onStart(349) }, { t: 'Mes classes', f: () => onStart(40) }] : [{ t: 'Essayer sans compte', f: () => onStart(349) }, { t: 'Rejoindre avec un code', f: () => onStart(352) }] },
  ];
  // Sur téléphone, les cartes forment un carrousel (une carte à la fois, la suivante dépasse) ; les points suivent la carte affichée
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
    <div className="ab-pieces-zone">
    <section className="ab-pieces" ref={piste} onScroll={surDefilement} aria-label="Ce que permet le site">
      {cartes.map(c => (
        <div key={c.cle} className={`ab-piece${c.ouvert ? '' : ' ab-piece-compte'}`} data-piece={c.cle}>
          <div className="ab-cap"><img className="ab-anim" src={c.gif} alt={c.alt} loading="lazy"/><img className="ab-fixe" src={c.jpg} alt={c.alt} loading="lazy"/></div>
          <span className={c.cle === 'sim' ? 'ab-pill' : 'ab-pill ab-pill-clair'}>{c.pastille || (c.cle === 'sim' ? 'Ouvert à tous' : profil ? 'Disponible' : 'Avec un compte')}</span>
          <h2>{c.titre}</h2>
          <div className="ab-piece-sous">{c.sous}</div>
          <p>{c.texte}</p>
          <span className="ab-piece-actions">{c.actions.map(a => <button key={a.t} type="button" className="ab-bouton" onClick={a.f}>{a.t}</button>)}</span>
        </div>
      ))}
    </section>
    <div className="ab-points" role="group" aria-label="Choisir une carte">
      {cartes.map((c, i) => <button key={c.cle} type="button" className="ab-point" aria-current={courante === i ? 'true' : undefined} aria-label={`${c.titre} (${i + 1} sur ${cartes.length})`} onClick={() => aller(i)} />)}
    </div>
    </div>
  );
}

// Enseignant·e connecté·e : sa prochaine action (prochain défi) et l'essai qui la montre
function EntreeProfConnecte({ onStart }) {
  const { etat } = useDefisProf(true);
  const suivant = etat ? prochainDefi(etat.faits) : null, essai = suivant ? ESSAI_DEFI[suivant.cle] : null;
  return (
    <div className="ab-entree ab-entree-prof" data-entree-prof-connecte>
      <span className="ab-entree-etiquette">Mon espace enseignant</span>
      <h2>{suivant ? `Prochain défi : ${suivant.titre}` : 'Vos classes vous attendent'}</h2>
      <p>{suivant ? suivant.aide : 'Devoirs, suivi de la classe, questions en direct : tout est dans votre espace.'}</p>
      <span className="ab-compte-actions">
        <button type="button" className="ab-bouton" onClick={() => onStart(40)}>Ouvrir mes classes</button>
        {essai && <button type="button" className="ab-bouton ab-bouton-clair" onClick={() => onStart(essai)} data-defi-essai-accueil>Voir comment ça marche</button>}
      </span>
    </div>);
}

export function AccueilSite({ onStart, onCode, session, simulations, energyUrl }) {
  const profil = session?.profil;
  const niveaux = { '2GT': 'Seconde', '1G': 'Première spé PC', '1STL': 'Première STL', '1STI2D': 'Première STI2D', TG: 'Terminale spé PC', TSTL: 'Terminale STL', TSTI2D: 'Terminale STI2D', BTS: 'Post-bac (BTS MDC / IUT)' };
  const classes = { '2GT': 'ab-t2gt', '1G': 'ab-t1g', '1STL': 'ab-t1stl', '1STI2D': 'ab-t1sti2d', TG: 'ab-ttg', TSTL: 'ab-ttstl', TSTI2D: 'ab-ttsti2d', BTS: 'ab-tbts' };
  const sansEmoji = s => s.replace(/^[^\p{L}\d]+/u, '');
  const totalSims = CHAPITRES.reduce((t, c) => t + c.sims.length, 0);
  return (
    <div className="ab">

      {/* Présentation + code d'un exercice */}
      <section className="ab-hero" aria-label="Présentation">
        <div>
          <h1><span className="ab-etiquette">Paillasse virtuelle</span>Simuler, exploiter, <mark>partager.</mark></h1>
          <p className="ab-lead">La paillasse du labo, sans la verrerie : des simulations pour comprendre, des outils pour exploiter ses mesures, une classe pour recevoir et rendre ses devoirs, des questions en direct pour sonder toute la classe en une minute. De la Seconde au post-bac (BTS Métiers de la chimie, IUT).</p>
        </div>
      </section>

      {/* Premiers pas : deux entrées bien visibles, pour l'enseignant·e qui découvre le site et pour l'élève dont le professeur affiche un code */}
      {(
        <section className="ab-entrees" aria-label="Premiers pas">
          <div className="ab-code"><SaisieCode onCode={onCode} simulations={simulations} sombre court /></div>
          {profil?.role === 'prof' && <EntreeProfConnecte onStart={onStart} />}
          {!profil && (
            <div className="ab-entree ab-entree-prof" data-entree-prof>
              <span className="ab-entree-etiquette">Enseignant·e · première visite</span>
              <h2>Essayez sans compte, en 2 minutes</h2>
              <p>Une classe imaginaire, rien n’est enregistré : vous voyez ce que verront vos élèves.</p>
              <span className="ab-compte-actions">
                <button type="button" className="ab-bouton" onClick={() => onStart(349)} data-essai-direct-accueil>Questions en direct</button>
                <button type="button" className="ab-bouton" onClick={() => onStart(357)} data-essai-devoirs-accueil>Donner un devoir</button>
                <button type="button" className="ab-bouton ab-bouton-clair" onClick={() => onStart(105)} data-pour-enseignants-accueil>En savoir plus</button>
              </span>
            </div>
          )}
          {profil?.role !== 'prof' && <div className="ab-entree ab-entree-eleve" data-entree-eleve>
            <span className="ab-entree-etiquette">Élève</span>
            <h2>Ton professeur affiche un code ?</h2>
            <p>Entre-le sur ton téléphone : tu rejoins la séance sans créer de compte.</p>
            <span className="ab-compte-actions">
              <button type="button" className="ab-bouton" onClick={() => onStart(352)} data-rejoindre-accueil>Rejoindre la séance</button>
            </span>
          </div>}
        </section>
      )}

      <Pieces onStart={onStart} profil={profil} />

      {/* Compte : visible d'emblée tant qu'on n'est pas connecté, pour qu'on comprenne vite qu'il existe et à quoi il sert (il reste facultatif) */}
      {!profil && (
        <section className="ab-comptes" aria-labelledby="titre-comptes">
          <h2 id="titre-comptes">Un compte ? Facultatif, mais pratique</h2>
          <div className="ab-comptes-cartes">
            <div className="ab-compte-carte">
              <div className="ab-pic" style={{ background: '#fdeccb' }} aria-hidden="true"><Pic n="star" t={28}/></div>
              <div>
                <h3>Élèves</h3>
                <p>Ton professeur t’a donné un identifiant ? Connecte-toi : ta progression te suit d’un appareil à l’autre, avec étoiles, niveaux, badges et classement. Sans compte, tu peux t’entraîner quand même.</p>
                <button type="button" className="ab-bouton" onClick={() => onStart(39)}>Me connecter</button>
              </div>
            </div>
            <div className="ab-compte-carte">
              <div className="ab-pic" style={{ background: '#dce9f7' }} aria-hidden="true"><Pic n="users" t={28}/></div>
              <div>
                <h3>Enseignant·es</h3>
                <p>Créez gratuitement votre compte avec votre adresse académique : classes et comptes élèves en quelques clics, devoirs, suivi de la progression et des exercices ratés.</p>
                <span className="ab-compte-actions">
                  <button type="button" className="ab-bouton" onClick={() => onStart(349)}>Essayer les questions en direct</button>
                  <button type="button" className="ab-bouton ab-bouton-clair" onClick={() => onStart(39)}>Créer mon compte enseignant</button>
                  <button type="button" className="ab-bouton ab-bouton-clair" onClick={() => onStart(105)}>Voir ce que ça permet</button>
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Les niveaux et leurs chapitres : chaque chapitre ouvre sa première simulation */}
      <div className="ab-titre-section"><h2 id="titre-niveaux">Les simulations, par niveau</h2><span>{totalSims} simulations · {CHAPITRES.length} chapitres</span></div>
      <NiveauxParNiveau onStart={onStart} niveaux={niveaux} classes={classes} sansEmoji={sansEmoji} />

      <div className="ab-bento">
        {/* Classement public : les 5 premiers de chaque lame */}
        <section className="ab-classement" aria-labelledby="titre-classement">
          <span className="ab-pill">Nouveau</span>
          <h3 id="titre-classement">Le classement de la paillasse</h3>
          <p>Fais glisser pour changer de classement. Pour y apparaître : connecte-toi, puis dans l’onglet « Ma classe » choisis un pseudo et coche la case.</p>
          <Suspense fallback={null}><SimulationClassement naviguer={onStart} accueil /></Suspense>
        </section>

        <section className="ab-carte" aria-labelledby="titre-energy">
          <div className="ab-pic" style={{ background: '#f5a31a' }} aria-hidden="true"><Pic n="bolt" t={28}/></div>
          <h3 id="titre-energy">Energy@School</h3>
          <p>Production, transport, stockage de l’énergie et hydrogène : les simulations pour préparer la journée à Grenoble INP – Ense³.</p>
          <a href={energyUrl} className="ab-bouton">Découvrir le site ↗</a>
        </section>

        <section className="ab-carte" aria-label="Installer l’application"><InstallerAppli /></section>

        <section className="ab-carte" aria-labelledby="titre-contact">
          <div className="ab-pic" style={{ background: '#dce9f7', color: '#0b4f94', '--ia': '#f5a31a' }} aria-hidden="true"><Pic n="users" t={28}/></div>
          <h3 id="titre-contact">Un coup de main pour vos classes ?</h3>
          <p>Prise en main du site, simulation à adapter à votre séquence, idée de nouvelle simulation : n’hésitez pas à me contacter via mon adresse mail académique !</p>
          <span style={{ display: 'inline-flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="ab-bouton" onClick={() => onStart(105)}>Pour les enseignants</button>
            <BoutonMail libelle={<><Pic n="mail"/>Me contacter</>} sujet="Besoin d'un coup de main pour ma classe — Paillasse virtuelle" couleur={ACCENT} plein/>
          </span>
        </section>
      </div>

      {/* Compte : discret, facultatif */}
      <p className="ab-compte">
        {profil
          ? <>Bon retour, <b>{profil.identifiant || profil.nom}</b>. <button onClick={() => onStart(profil.role === 'prof' ? 40 : 39)} style={lien}>Mon espace</button></>
          : <>Un compte est facultatif : il sert à garder sa progression d’un appareil à l’autre. <button onClick={() => onStart(39)} style={lien}>Me connecter ou créer un compte enseignant</button></>}
      </p>
    </div>
  );
}
