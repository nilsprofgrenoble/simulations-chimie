import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { analyser, iconeNiveau, titreNiveau } from "../carnet";
import { tousLesExercices } from "./Entrainement";
import { etiquettesDefis, nomsSim } from "../suivi";
import { trierPourEleve } from "../devoirs";
import { PROFIL_PAR_ETAPES, etapeEleve, badgesVisibles, prochaineSimulation, prochainesSimulations } from "../profil";
import { Carnet, Anneau } from "./Carnet";
import { imageNiveau } from "../imagesNiveaux";
import { IllustrationAnimee } from "../IllustrationAnimee";
import { DevoirsEleve, useDevoirs } from "./DevoirsEleve";
import { useDevoirsTP } from "./DevoirsTP";
import { MonPseudo } from "./MonPseudo";
import { ClassementClasse } from "./ClassementClasse";
import { CarteClassement } from "./CarteClassement";
import { FOND_BLOC, TEXTE2, BORDURE } from "../theme";
import { Pic, Emo } from "../Pictos";
import { useStatsDirect } from "../directEleve";
import { useMesProfesseurs } from "../equipeClasse";
import { useChapitreEnCours } from "../niveauEleve";
import { allerChapitre } from "../chapitres";

// « Tes professeurs sur la Paillasse » (onglet Ma classe) : les professeurs de la classe qui l'utilisent (audit UX, rang 25)
function MesProfesseurs({ actif }) {
  const profs = useMesProfesseurs(actif);
  if (!profs.length) return null;
  const ini = n => String(n).trim().split(/[\s-]+/).filter(Boolean).map(m => m[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section data-mes-professeurs style={{ background: '#fff', border: '1px solid #e3eaf3', borderRadius: 18, padding: '14px 18px', margin: '0 0 14px' }}>
      <h3 style={{ margin: '0 0 8px', font: '800 17px Outfit, Inter, sans-serif', color: '#0c1a2e' }}>{profs.length > 1 ? 'Tes professeurs sur la Paillasse' : 'Ton professeur sur la Paillasse'}</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
        {profs.map(p => <span key={p.prof_id} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 15, color: '#1e293b' }}>
          <span aria-hidden="true" style={{ width: 30, height: 30, borderRadius: '50%', background: '#fff4dd', color: '#8a4b00', display: 'grid', placeItems: 'center', font: '800 12.5px Inter, sans-serif' }}>{ini(p.nom)}</span>{p.nom}</span>)}
      </div>
      {profs.length > 1 && <p style={{ margin: '8px 0 0', fontSize: 13.5, color: '#475569', lineHeight: 1.45 }}>Un seul identifiant pour tous : chacun te donne ses devoirs et ses questions en direct ici.</p>}
    </section>);
}

// ═══════════════════════════════════════════════════════════════════════════
//  L'ESPACE ÉLÈVE (« Mon profil »), par étapes : voir ../profil.js pour les règles.
//  apercu : { devoirs, classe } = données fictives (aperçu élève du professeur) : rien n'est lu ni écrit sur le serveur.
//  pied : fonction (étape) → contenu ajouté en bas de l'onglet « Mes progrès » (détail des résultats) ;
//  fiches : tuile « Mes fiches de révision » (onglet « Aujourd'hui ») ; reglages : contenu de l'onglet « Mon compte » (identité, mot de passe, déconnexion).
//  Quatre onglets : Aujourd'hui · Mes progrès · Ma classe · Mon compte.
// ═══════════════════════════════════════════════════════════════════════════
const css = `
  .ee-profil { border-radius: 18px; padding: 18px 22px; background: #fff; border: 1px solid #e3eaf3; color: #0c1a2e; display: flex; gap: 20px; align-items: center; flex-wrap: wrap; text-align: left; }
  .ee-profil .ee-etiq { font: 700 12px Inter, system-ui, sans-serif; letter-spacing: .09em; text-transform: uppercase; color: #64748b; }
  .ee-profil .ee-nom { font: 800 clamp(22px, 4.5vw, 28px)/1.15 Outfit, Inter, sans-serif; letter-spacing: -.01em; margin: 2px 0 8px; color: #0c1a2e; }
  .ee-barre { height: 10px; border-radius: 8px; background: #e8eef5; overflow: hidden; max-width: 420px; }
  .ee-barre > i { display: block; height: 100%; border-radius: 8px; background: #f5a31a; transition: width 1.1s cubic-bezier(.2,.8,.2,1); }
  .ee-cta { border: none; border-radius: 12px; padding: 11px 20px; font: inherit; font-weight: 800; font-size: 15px; cursor: pointer; color: #3a2500; background: #f5a31a; }
  .ee-cta:hover { background: #ffb83d; }
  .ee-lien { border: 1px solid #d5dfeb; border-radius: 12px; padding: 9px 16px; font: inherit; font-weight: 700; font-size: 14.5px; cursor: pointer; color: #0c1a2e; background: #fff; }
  .ee-lien:hover { border-color: #0b4f94; }
  .ee-tuile { flex: 1 1 120px; border-radius: 18px; padding: 14px 16px; text-align: left; background: #fff; border: 1px solid #e3eaf3; color: #4a5b73; }
  .ee-tuile b { display: block; font: 800 34px/1 Outfit, Inter, sans-serif; letter-spacing: -.02em; margin-top: 4px; color: #0b4f94; }
  .ee-tuile span { font-size: 14px; font-weight: 700; }
  .ee-h { margin: 22px 0 8px; font: 800 20px Outfit, Inter, sans-serif; letter-spacing: -.01em; color: #0c1a2e; text-align: left; }
  .ee-ruban { margin-bottom: 12px; padding: 12px 16px; border-radius: 16px; background: #fff4dd; border: 1px solid #f5d9a0; color: #5c3300; font-weight: 700; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; text-align: left; }
  .ee-repli { background: #fff; border: 1px solid #e3eaf3; border-radius: 18px; padding: 0 20px; text-align: left; }
  .ee-repli > summary { list-style: none; cursor: pointer; padding: 14px 0; font: 800 17px Outfit, Inter, sans-serif; color: #0c1a2e; display: flex; align-items: center; gap: 10px; }
  .ee-repli > summary::-webkit-details-marker { display: none; }
  .ee-repli > summary::after { content: '▾'; margin-left: auto; color: ${TEXTE2}; transition: transform .2s; }
  .ee-repli[open] > summary::after { transform: rotate(180deg); }
  .ee-repli[open] { padding-bottom: 16px; }
  .ee-onglets { display: flex; gap: 4px 26px; flex-wrap: wrap; margin: 14px 0 4px; border-bottom: 1px solid #d5dfeb; }
  .ee-onglet { border: 0; background: transparent; color: #4a5b73; padding: 10px 2px 12px; margin-bottom: -1px; border-bottom: 3px solid transparent; font: 700 15.5px Inter, system-ui, sans-serif; cursor: pointer; }
  .ee-onglet:hover { color: #0c1a2e; }
  .ee-onglet[aria-selected="true"] { color: #0c1a2e; border-bottom-color: #0b4f94; font-weight: 800; }
  .ee-onglet:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; border-radius: 6px; }
  .ee-panneau { margin-top: 14px; display: flex; flex-direction: column; gap: 16px; text-align: left; }
  .ee-panneau > section, .ee-panneau > div { margin-top: 0; }
  @media (max-width: 480px) { .ee-onglets { gap: 2px 18px; } .ee-onglet { font-size: 14.5px; } }
  @media (prefers-reduced-motion: reduce) { .ee-barre > i { transition: none; } }
`;

// Petit ruban « nouveau palier » : affiché une fois quand le niveau a augmenté depuis la dernière visite (mémorisé sur l'appareil)
function useNouveauPalier(etiquette, actif) {
  const cle = 'profil-palier-vu';
  const [vu, setVu] = useState(() => { try { return window.localStorage.getItem(cle); } catch { return null; } });
  const nouveau = actif && vu !== null && vu !== etiquette;
  useEffect(() => {
    if (!actif) return;
    if (vu === null) { try { window.localStorage.setItem(cle, etiquette); } catch { /* mémorisation indisponible */ } }
  }, [actif, vu, etiquette]);
  const fermer = () => { try { window.localStorage.setItem(cle, etiquette); } catch { /* mémorisation indisponible */ } setVu(etiquette); };
  return [nouveau, fermer];
}

function BlocProfil({ A, etape, naviguer, prochaine, prochaines = [], apercu }) {
  const [mont, setMont] = useState(false);
  const chapEnCours = useChapitreEnCours(!apercu);   // classe avec un chapitre en cours : « Commencer à m'entraîner » devient « Continuer : … »
  useEffect(() => { const t = setTimeout(() => setMont(true), 80); return () => clearTimeout(t); }, []);
  const { niveau } = A;
  const nom = etape === 0 ? 'Bienvenue' : niveau.titre, icone = etape === 0 ? <><Pic n="star"/></> : iconeNiveau(niveau.n);
  const suivant = titreNiveau(niveau.n + 1);
  const [ruban, fermerRuban] = useNouveauPalier(`${niveau.n}`, etape > 0 && !apercu);
  const titreSim = prochaine ? (nomsSim[prochaine.sim] || `Simulation ${prochaine.sim}`) : null;
  const frac = etape === 0 ? 0 : Math.max(0.04, niveau.frac);   // jamais « vide » une fois le parcours guidé terminé
  const texte = etape === 0
    ? (prochaines.length > 1 ? <>Tes professeurs te proposent de commencer par ces {prochaines.length} simulations : suis leurs parcours guidés.</> : prochaine ? <>Ton professeur te propose de commencer par <b>{titreSim}</b> : suis son parcours guidé.</> : <>Réussis ton premier exercice pour gagner ta première étoile ★</>)
    : A.stat.reussis === 0 ? <>Parcours guidé terminé, bravo ! Réussis un exercice ou un défi pour faire monter la jauge.</>
      : <>Encore <b>{niveau.reste} ★</b> pour devenir <b>{suivant}</b>.</>;     // un seul compteur : les étoiles (audit UX, rang 22)
  return (
    <section data-profil data-etape={etape} aria-label="Mon profil">
      {ruban && (
        <div className="ee-ruban" role="status" data-ruban-palier>
          {imageNiveau(niveau.n)
            ? <IllustrationAnimee cle={`niveau-${niveau.n}`} url={imageNiveau(niveau.n)} taille="104" aria-hidden="true" className="ee-illu" />
            : <Pic n="party" t={24}/>}
          <span style={{ flex: 1 }}>Nouveau palier : tu es maintenant <b>{niveau.titre}</b> !</span>
          <button className="ee-lien" onClick={fermerRuban}>Super</button></div>)}
      <div className="ee-profil">
        {etape === 0
          ? <div aria-hidden="true" style={{ width: 84, height: 84, borderRadius: '50%', background: '#eef4fb', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <Pic n="star" t={30}/><span style={{ fontSize: 12, fontWeight: 800, color: '#0b4f94' }}>Bienvenue</span></div>
          : <Anneau frac={niveau.frac} n={niveau.n} mont={mont} neutre />}
        <div style={{ flex: 1, minWidth: 230 }}>
          <div className="ee-etiq">Mon niveau</div>
          {etape > 0 && <div data-nom-niveau className="ee-nom"><Emo e={icone}/> {nom}</div>}
          {etape === 0 && <div className="ee-nom" style={{ fontSize: 26 }}>Réalise tes exercices, franchis les paliers et augmente ton niveau !</div>}
          <div className="ee-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(frac * 100)} aria-label="Progression vers le niveau suivant">
            <i style={{ width: mont ? `${frac ? Math.max(4, frac * 100) : 0}%` : '0%' }} /></div>
          <div style={{ fontSize: 15, color: '#4a5b73', margin: '10px 0 0', lineHeight: 1.5 }}>{texte}</div>
          {etape === 0 && (
            <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {prochaines.length > 1
                ? prochaines.map(p => (
                    <button key={p.sim} className="ee-cta" data-cta-premiere onClick={() => naviguer(Number(p.sim))}>
                      {nomsSim[p.sim] || `Simulation ${p.sim}`} ▶</button>))
                : <button className="ee-cta" data-cta-premiere data-continuer={!prochaine && chapEnCours ? chapEnCours.id : undefined}
                    onClick={() => (prochaine ? naviguer(Number(prochaine.sim)) : chapEnCours ? allerChapitre(naviguer, chapEnCours.id) : naviguer(38))}>
                    {prochaine ? 'Faire la 1ʳᵉ simulation ▶' : chapEnCours ? `Continuer : ${chapEnCours.label.replace(/^[^\p{L}\p{N}]+/u, '')} ▶` : 'Commencer à m’entraîner ▶'}</button>}
            </div>)}
        </div>
      </div>
    </section>);
}

const CarteCristal = lazy(() => import('../Cristal').then(m => ({ default: m.CarteCristal })));

function Tuiles({ A, lignes }) {
  const nbBadges = A.badges.filter(b => b.ok).length, montrerBadges = badgesVisibles(A, lignes);
  return (
    <div data-tuiles style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '12px 0 0' }}>
      <div className="ee-tuile"><span>Exercices</span><b>{A.stat.reussisExo}</b></div>
      <div className="ee-tuile"><span>Défis</span><b>{A.stat.reussisDefi}</b></div>
      {montrerBadges && <div className="ee-tuile" data-tuile-badges><span>Badges</span><b>{nbBadges} / {A.badges.length}</b></div>}
    </div>);
}

import { SeancesDirectEleve } from './SeancesDirectEleve';
import { estParcours } from '../parcoursDS';
import { CarteProjetEleve } from './CahierProjet';

export function EspaceEleve({ lignes, naviguer, apercu, pied, fiches, reglages }) {
  const items = useMemo(() => [...tousLesExercices(), ...etiquettesDefis().map(d => ({ cle: d.cle, comp: 'DÉFI', titre: d.titre, sim: d.sim }))], []);
  const direct = useStatsDirect(!!apercu);
  const A = useMemo(() => analyser(items, lignes, undefined, direct), [items, lignes, direct]);
  const devoirs = useDevoirs(apercu?.devoirs);
  const devoirsTP = useDevoirsTP(apercu ? [] : undefined);
  const etape = etapeEleve(A, lignes);
  const [onglet, setOnglet] = useState(() => { try { const v = window.sessionStorage.getItem('ee-onglet'); window.sessionStorage.removeItem('ee-onglet'); return v || 'aujourdhui'; } catch { return 'aujourdhui'; } });
  const [vPseudo, setVPseudo] = useState(0);
  const prochaine = useMemo(() => prochaineSimulation(devoirs, lignes, trierPourEleve), [devoirs, lignes]);
  const prochaines = useMemo(() => prochainesSimulations(devoirs, lignes, trierPourEleve), [devoirs, lignes]);

  // Ancien affichage (PROFIL_PAR_ETAPES = false dans src/profil.js)
  if (!PROFIL_PAR_ETAPES) {
    return (<>
      {!apercu && <CarteProjetEleve naviguer={naviguer} />}
      <DevoirsEleve lignes={lignes} naviguer={naviguer} devoirsListe={devoirs ?? []} tp={devoirsTP ?? []} />
      <SeancesDirectEleve lignes={lignes} naviguer={naviguer} />
      <Carnet lignes={lignes} naviguer={naviguer} />
      <MonPseudo naviguer={naviguer} apercu={apercu ? { moi: apercu.classe?.moi ?? null } : false} onChange={() => setVPseudo(v => v + 1)} />
      <ClassementClasse apercu={!!apercu} rafraichir={vPseudo} />
      {pied?.(2)}{reglages}
    </>);
  }
  const avecBadges = badgesVisibles(A, lignes);
  const aDesDevoirs = (devoirs || []).some(d => !estParcours(d));
  const tpListe = devoirsTP ?? [];
  const onglets = [
    { id: 'aujourdhui', label: 'Aujourd’hui', icone: '🏠' },
    ...(etape > 0 ? [{ id: 'progres', label: 'Mes progrès', icone: '📈' }] : []),
    { id: 'classe', label: 'Ma classe', icone: '👥' },
    ...(reglages ? [{ id: 'reglages', label: 'Mon compte', icone: '⚙️' }] : []),
  ];
  const actif = onglets.some(o => o.id === onglet) ? onglet : 'aujourdhui';
  const clavier = e => {
    const k = onglets.findIndex(o => o.id === actif), pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const suivant = onglets[(k + pas + onglets.length) % onglets.length];
    setOnglet(suivant.id);
    document.getElementById(`ee-onglet-${suivant.id}`)?.focus();
  };
  return (
    <div data-espace-eleve data-etape={etape}>
      <style>{css}</style>
      <BlocProfil A={A} etape={etape} naviguer={naviguer} prochaine={prochaine} prochaines={prochaines} apercu={!!apercu} />

      <div className="ee-onglets" role="tablist" aria-label="Mon espace" onKeyDown={clavier}>
        {onglets.map(o => (
          <button key={o.id} id={`ee-onglet-${o.id}`} type="button" role="tab" className="ee-onglet" aria-selected={actif === o.id} aria-controls={`ee-panneau-${o.id}`}
            tabIndex={actif === o.id ? 0 : -1} onClick={() => setOnglet(o.id)}>{o.label}</button>))}
      </div>

      <div className="ee-panneau" id={`ee-panneau-${actif}`} role="tabpanel" aria-labelledby={`ee-onglet-${actif}`}>
        {actif === 'aujourdhui' && (
          <>
            {/* cahier de projet du groupe (TSTL), en tête : rien si l'élève n'a pas de groupe */}
            {!apercu && <CarteProjetEleve naviguer={naviguer} />}
            {/* Ma classe : étape 0, une simple invitation ; ensuite, les devoirs pas à pas (2 au plus, les autres repliés) */}
            {etape === 0
              ? (<>
                <DevoirsEleve lignes={lignes} naviguer={naviguer} devoirsListe={devoirs ?? []} tp={tpListe} sansSim pasAPas />
                {aDesDevoirs && (
                <section data-ma-classe-attente style={{ textAlign: 'left' }}>
                  <h3 className="ee-h" style={{ margin: '0 0 8px' }}><Pic n="pin"/>Ma classe</h3>
                  <div style={{ border: `1px dashed ${BORDURE}`, borderRadius: 14, padding: '12px 14px', color: TEXTE2, fontSize: 14.5 }}>
                    Ton professeur a préparé des activités pour toi. Elles apparaîtront ici, une étape après l’autre, dès que tu auras terminé ta première simulation.
                  </div>
                </section>)}
              </>)
              : <DevoirsEleve lignes={lignes} naviguer={naviguer} devoirsListe={devoirs ?? []} tp={tpListe} pasAPas max={2} />}
            {/* séances en direct : après les devoirs (le travail à faire passe en premier), repliées en une ligne */}
            <SeancesDirectEleve lignes={lignes} naviguer={naviguer} />
            {!apercu && <Suspense fallback={null}><CarteCristal /></Suspense>}
            {etape > 0 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="ee-lien" onClick={() => naviguer(prochaine ? Number(prochaine.sim) : 0)}>Simulations →</button>
                <button className="ee-lien" onClick={() => naviguer(38)}>Compétences →</button>
              </div>)}
            {fiches}
            {etape > 0 && <CarteClassement apercu={!!apercu} version={vPseudo} onChange={() => setVPseudo(v => v + 1)} allerChoisir={() => { setOnglet('classe'); window.scrollTo?.({ top: 0 }); }} />}
            <Carnet lignes={lignes} naviguer={naviguer} parties={{ hero: false, vide: false, revoir: true, revoirToujours: etape === 0, revoirMax: 2, objectifs: false, competences: false, badges: false, regularite: false }} />
          </>)}

        {actif === 'progres' && (
          <>
            <Tuiles A={A} lignes={lignes} />
            {etape >= 2 && (
              <details className="ee-repli" data-repli="objectifs" open><summary><Pic n="target"/>Objectifs et compétences</summary>
                <Carnet lignes={lignes} naviguer={naviguer} parties={{ hero: false, vide: false, revoir: false, objectifs: true, competences: true, badges: false, regularite: false }} /></details>)}
            {avecBadges && (
              <details className="ee-repli" data-repli="badges-regularite" open><summary><Pic n="medal"/>Badges et régularité</summary>
                <Carnet lignes={lignes} naviguer={naviguer} parties={{ hero: false, vide: false, revoir: false, objectifs: false, competences: false, badges: true, regularite: true }} /></details>)}
            {pied?.(etape)}
          </>)}

        {actif === 'classe' && (
          <>
            <MesProfesseurs actif={!apercu} />
            <MonPseudo naviguer={naviguer} expliquerSiFerme apercu={apercu ? { moi: apercu.classe?.moi ?? null } : false} onChange={() => setVPseudo(v => v + 1)} />
            <ClassementClasse apercu={!!apercu} rafraichir={vPseudo} />
          </>)}

        {actif === 'reglages' && reglages}
      </div>
    </div>
  );
}
