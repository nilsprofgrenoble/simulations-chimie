import { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { cardStyle, KIT, styleBouton, stylePetitBouton } from "../commun";
import { useSession, estEleve, estProf } from "../serveur";
import { surSynchro } from "../etatsParcours";
import { listerFiches, surChangementFiches, recolterFiches, lireFigure, simsTerminees, lireConsult, garderConsult, oublierConsult } from "../fiches";
import { toutLire } from "../serveur";
import { tempsParSimulation, estSimulation, nomsSim, simsCachees } from "../suivi";
import { chapitresDeSim, chapitreDe, chapitresDuNiveau, NIVEAUX_CHAPITRES } from "../chapitres";
import { SIMS_AVEC_CARTES } from "../simsAvecCartes";
import { Pic } from "../Pictos";

// ═════════════════════════════════════════════════════════════════════════
//  « MES FICHES » (page cachée n° 103, ouverte depuis Mon compte et depuis les cartes) :
//  la collection des cartes « À retenir » débloquées, rangées par chapitre puis par simulation, à relire pour réviser
//  et à imprimer (sélection de cartes → feuille A4 sobre, deux colonnes). Les cartes viennent de src/fiches.js.
// ═════════════════════════════════════════════════════════════════════════
const COULEUR = { '2GT': '#2f8f5b', '1G': '#2563a8', '1STL': '#4d8f1f', '1STI2D': '#b45309', '1BB': '#0f766e', TSTL: '#c2761a', TSTI2D: '#c2410c', BTS: '#7c4bb0', autre: '#64748b' };
const TITRE_B = "'Outfit', 'Inter', sans-serif";

// Les cartes de la page, relues quand une carte est ajoutée ou qu'une synchronisation apporte celles du compte
function useFiches() {
  const [version, setVersion] = useState(0);
  useEffect(() => { const a = surChangementFiches(() => setVersion(v => v + 1)), b = surSynchro(() => setVersion(v => v + 1)); return () => { a(); b(); }; }, []);
  return useMemo(() => listerFiches(), [version]);   // eslint-disable-line react-hooks/exhaustive-deps
}

// Une fiche de révision = une simulation : bandeau titre, schéma de la simulation, puis les points à retenir dans l'ordre du parcours
function FicheSim({ g, couleur, coche, bascule, naviguer }) {
  const fig = lireFigure(g.sim);
  const [ouvert, setOuvert] = useState(false);   // repliée par défaut : titre, petit schéma et liste des points ; la fiche entière s'ouvre à la demande
  const corps = (
    <>
      {fig && <img className="fiche-figure" src={fig} alt={`Schéma de la simulation : ${g.nom}`} />}
      <ol className="fiche-points">
        {g.L.map(f => (
          <li key={f.cle}>
            <div className="fiche-point-titre">{f.etape || 'À retenir'}</div>
            <div className="fiche-corps" dangerouslySetInnerHTML={{ __html: f.html }} />
          </li>))}
      </ol>
    </>);
  return (
    <article data-fiche={g.sim} className="fiche-ecran" style={{ '--c': couleur, borderColor: coche ? couleur : '#d5dfeb', boxShadow: coche ? `0 0 0 2px ${couleur}44` : undefined }}>
      <label className="fiche-ecran-tete">
        <input type="checkbox" checked={coche} onChange={bascule} aria-label={`Sélectionner la fiche : ${g.nom}`} style={{ accentColor: couleur, width: 18, height: 18 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span className="fiche-ecran-chap">{g.libNiv} · {g.chapLabel}</span>
          <span className="fiche-ecran-nom">{g.nom}</span>
        </span>
        <span aria-hidden="true" style={{ fontSize: 18 }}><Pic n="heart"/></span>
      </label>
      {ouvert
        ? <div className="fiche-ecran-corps">{corps}</div>
        : <div className="fiche-ecran-resume" onClick={() => setOuvert(true)}>
            {fig && <img src={fig} alt="" />}
            <ol>{g.L.map(f => <li key={f.cle}>{f.etape || 'À retenir'}</li>)}</ol>
          </div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '0 14px 10px' }}>
        <button type="button" data-fiche-bascule aria-expanded={ouvert} onClick={() => setOuvert(o => !o)} style={{ background: 'none', border: 'none', color: '#0b4f94', fontWeight: 700, fontSize: 13, cursor: 'pointer', padding: 0 }}>{ouvert ? 'Replier ▲' : `Lire les ${g.L.length} points ▼`}</button>
        <button type="button" onClick={() => naviguer(g.sim)} style={{ background: 'none', border: 'none', color: couleur, fontWeight: 700, fontSize: 13, cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>Revoir la simulation <Pic n="play"/></button>
      </div>
    </article>);
}

// Tuile imprimée : une simulation, très compacte (tailles en « em » pour pouvoir réduire toute la feuille d'un coup)
function TuileImpression({ g, couleur, sansChapitre, de = 0, a, suite = false }) {
  const fig = suite ? null : lireFigure(g.sim);
  const points = g.L.slice(de, a === undefined ? g.L.length : a);
  return (
    <section className="fp-tuile" data-tuile style={{ '--c': couleur }}>
      {!sansChapitre && !suite && <div className="fp-chap">{g.libNiv} · {g.chapLabel}</div>}
      <h2 className={suite ? 'fp-suite' : undefined}>{g.nom}{suite ? ' (suite)' : ''}</h2>
      {fig && <img className="fp-fig" src={fig} alt="" />}
      <ol style={{ counterReset: `pt ${de}` }}>
        {points.map(f => (
          <li key={f.cle}>
            <div className="fp-pt-titre">{f.etape || 'À retenir'}</div>
            <div className="fp-corps" dangerouslySetInnerHTML={{ __html: f.html }} />
          </li>))}
      </ol>
    </section>);
}

// Feuille imprimée (visible seulement à l'impression, voir index.css) : les simulations sont mesurées hors écran, puis rangées en colonnes
// de deux colonnes par page A4, en réduisant la taille du texte au besoin pour que le tout tienne sur 2 pages (un recto-verso).
function ZoneImpression({ groupes, identifiant, livret }) {
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const mesRef = useRef(null);
  const [plan, setPlan] = useState(null);
  const [tick, setTick] = useState(0);
  const cle = groupes.map(g => `${g.sim}:${g.L.length}`).join('|') + (livret ? '#L' : '');
  useLayoutEffect(() => {
    const mes = mesRef.current;
    if (!mes || !groupes.length) { setPlan(null); return; }
    const mm = v => { const d = document.createElement('div'); d.style.cssText = `position:absolute;height:${v}mm;width:1px`; mes.appendChild(d); const h = d.getBoundingClientRect().height; d.remove(); return h; };
    const hCol = mm(263), ecart = mm(2.5);
    const tuiles = [...mes.querySelectorAll('[data-tuile]')];
    const tout = i => ({ i, de: 0, a: groupes[i].L.length, suite: false });
    const essai = (fz, nCols) => {   // tuiles entières, rangées au premier endroit où elles tiennent
      mes.style.setProperty('--fz', String(fz));
      const hs = tuiles.map(t => t.getBoundingClientRect().height + ecart);
      const bas = new Array(nCols).fill(0), cols = Array.from({ length: nCols }, () => []);
      for (let i = 0; i < hs.length; i++) {
        const k = bas.findIndex(b => b + hs[i] <= hCol + ecart + 0.5);
        if (k < 0) return null;
        bas[k] += hs[i]; cols[k].push(tout(i));
      }
      return cols;
    };
    const essaiCoupe = (fz, nCols) => {   // si une fiche est trop haute pour une colonne : on la coupe entre deux points, à la suite
      mes.style.setProperty('--fz', String(fz));
      const cols = Array.from({ length: nCols }, () => []);
      let col = 0, bas = 0;
      for (let i = 0; i < tuiles.length; i++) {
        const t = tuiles[i].getBoundingClientRect(), ol = tuiles[i].querySelector('ol'), lis = [...ol.children].map(li => li.getBoundingClientRect().height);
        const tete = ol.getBoundingClientRect().top - t.top, queue = t.bottom - ol.getBoundingClientRect().bottom, suiteTete = fz * 1.333 * 2.6;
        let j = 0, premier = true;
        while (j < lis.length) {
          let usage = (premier ? tete : suiteTete) + queue, k = j;
          while (k < lis.length && bas + usage + lis[k] <= hCol + 0.5) { usage += lis[k]; k++; }
          if (k === j) { if (bas === 0) return null; col++; bas = 0; if (col >= nCols) return null; continue; }
          cols[col].push({ i, de: j, a: k, suite: !premier });
          bas += usage + ecart; j = k; premier = false;
          if (j < lis.length) { col++; bas = 0; if (col >= nCols) return null; }
        }
      }
      return cols;
    };
    let res = null;
    for (let pages = 2; !res && pages <= 12; pages += 2)
      for (let fz = 9.5; fz >= 6.2 - 1e-9; fz -= 0.25) { const cols = essai(fz, pages * 2) || essaiCoupe(fz, pages * 2); if (cols) { res = { fz, cols, pages }; break; } }
    if (!res) res = { fz: 6.2, cols: essaiCoupe(6.2, 24) || [], pages: 12 };
    setPlan(res);
  }, [cle, tick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const couleurDe = g => COULEUR[g?.niv] || COULEUR.autre;
  const titre = livret ? `Livret de révision · ${livret.label.replace(/^[^\p{L}\p{N}]+/u, '')} (${livret.libNiv})` : 'Mes fiches de révision';
  const pages = plan ? Array.from({ length: plan.pages }, (_, p) => plan.cols.slice(2 * p, 2 * p + 2)).filter((cols, p) => p < 2 || cols.some(c => c.length)) : [];
  return createPortal(
    <div className="fiches-print" aria-hidden="true" onLoadCapture={() => setTick(t => t + 1)}>
      <div className="fp-mesure" ref={mesRef}>
        {groupes.map(g => <TuileImpression key={g.sim} g={g} couleur={couleurDe(g)} sansChapitre={!!livret} />)}
      </div>
      <div className="fp-pages" style={plan ? { '--fz': plan.fz } : undefined}>
        {pages.map((cols, p) => (
          <section className="fp-page" key={p}>
            <div className="fp-tete"><span><b>Paillasse virtuelle</b> · {titre}</span><span>{identifiant ? `${identifiant} · ` : ''}{date} · page {p + 1}/{pages.length}</span></div>
            <div className="fp-cols">
              {cols.map((col, k) => <div className="fp-col" key={k}>{col.filter(m => groupes[m.i]).map(m => <TuileImpression key={`${m.i}-${m.de}`} g={groupes[m.i]} couleur={couleurDe(groupes[m.i])} sansChapitre={!!livret} de={m.de} a={m.a} suite={m.suite} />)}</div>)}
            </div>
          </section>))}
      </div>
    </div>, document.body);
}

export function SimulationFiches({ naviguer }) {
  const sess = useSession();
  const fiches = useFiches();
  const [choisies, setChoisies] = useState(() => new Set());   // numéros de simulations
  const [niveau, setNiveau] = useState('tous');
  useEffect(() => { document.body.classList.add('impression-fiches'); return () => document.body.classList.remove('impression-fiches'); }, []);
  const [bilanRecolte, setBilanRecolte] = useState(null);   // après une récupération : pourquoi telle simulation n'a pas de fiche
  const [recolte, setRecolte] = useState(null);   // { i, n } pendant la récolte, 'fini' ensuite
  const eleve = estEleve(sess);
  const prof = estProf(sess);
  // Espace enseignant : les fiches de TOUTES les simulations, sans avoir fait les parcours (rendues en arrière-plan, gardées à part de la collection d'un élève)
  // Fiches de consultation de l'enseignant : lues une fois à l'ouverture ; une fois chargées ou oubliées par l'enseignant, c'est cette valeur qui compte ({ cartes, t } ou null)
  const [consultInitial] = useState(() => { try { return lireConsult(); } catch { return null; } });
  const [consultMaj, setConsult] = useState(undefined);
  const consult = consultMaj !== undefined ? consultMaj : (prof ? consultInitial : null);
  const [chargeConsult, setChargeConsult] = useState(null);   // { i, n } pendant le chargement
  const avecCartes = ids => [...new Set(ids)].filter(id => SIMS_AVEC_CARTES.has(id) && !simsCachees.has(id)).sort((x, y) => x - y);
  const simsDuNiveau = k => avecCartes(chapitresDuNiveau(k).flatMap(c => c.sims));
  const lancerConsult = async ids => {
    if (chargeConsult || !ids.length) return;
    const cartes = [];
    setChargeConsult({ i: 0, n: ids.length });
    try { await recolterFiches(ids, (i, n) => setChargeConsult({ i, n }), { consult: true, cartes, parallele: 3 }); } catch { /* hors ligne : on garde ce qui est arrivé */ }
    if (cartes.length) {
      const nouvelles = new Set(cartes.map(f => f.sim));
      const tout = [...(consult?.cartes || []).filter(f => !nouvelles.has(f.sim)), ...cartes];   // les simulations rechargées remplacent les anciennes, les autres sont gardées
      setConsult({ cartes: tout, t: garderConsult(tout) });
    }
    setChargeConsult(null);
  };
  const lancerRecolte = async () => {
    if (recolte && recolte !== 'fini') return;
    setRecolte({ i: 0, n: 0 });
    try {
      const lignes = await toutLire('activites?select=cle,duree_s&order=debut.desc');
      const ids = tempsParSimulation(lignes.filter(l => estSimulation(l.cle))).map(a => Number(a.id)).filter(id => Number.isFinite(id) && !simsCachees.has(id));
      const r = await recolterFiches(ids, (i, n) => setRecolte({ i, n }));
      setBilanRecolte(r.bilan);
    } catch { /* hors ligne : on garde ce qui est déjà rangé */ }
    try { window.localStorage.setItem('fiches-recolte-v2-' + (sess?.profil?.identifiant || ''), String(Date.now())); } catch { /* pas grave */ }
    setRecolte('fini');
  };
  // À chaque ouverture : les simulations débloquées (parcours terminé ou défi réussi) dont la fiche n'est pas encore rangée sont relues en arrière-plan
  const idsARelire = () => { const dejaLues = new Set(listerFiches().map(f => f.sim)); return simsTerminees().filter(id => !dejaLues.has(id) && !simsCachees.has(id)); };
  const [relecture, setRelecture] = useState(() => idsARelire().length > 0);
  useEffect(() => {
    const ids = idsARelire();
    if (!ids.length) return;
    let vivant = true;
    recolterFiches(ids).finally(() => { if (vivant) setRelecture(false); });
    return () => { vivant = false; };
  }, []);
  // Une première fois, à l'ouverture de la page : retrouver les fiches des parcours déjà terminés
  useEffect(() => {
    if (!eleve) return;
    let deja = null; try { deja = window.localStorage.getItem('fiches-recolte-v2-' + sess.profil.identifiant); } catch { /* ignoré */ }
    if (!deja) Promise.resolve().then(lancerRecolte);
  }, [eleve]);   // eslint-disable-line react-hooks/exhaustive-deps

  const libNiv = k => (k === 'tous' ? 'Tous' : k === 'autre' ? 'Autres' : NIVEAUX_CHAPITRES.find(n => n.key === k)?.label || k);
  // une fiche par simulation, ses points dans l'ordre des étapes du parcours (rang de l'étape ; à défaut, date de première vue)
  const fichesAff = useMemo(() => {
    if (!consult) return fiches;
    const simsConsult = new Set(consult.cartes.map(f => f.sim));
    return [...fiches.filter(f => !simsConsult.has(f.sim)), ...consult.cartes];
  }, [fiches, consult]);
  const groupes = useMemo(() => {
    const m = new Map();
    fichesAff.forEach(f => {
      if (!m.has(f.sim)) { const c = chapitresDeSim(f.sim)[0]; m.set(f.sim, { sim: f.sim, nom: f.nom || `Simulation ${f.sim}`, chap: c ? c.id : 'autre', chapLabel: c ? c.label : 'Autres simulations', niv: c ? c.niveau : 'autre', libNiv: libNiv(c ? c.niveau : 'autre'), L: [] }); }
      m.get(f.sim).L.push(f);
    });
    m.forEach(g => g.L.sort((a, b) => (Number.isFinite(a.ordre) ? a.ordre : 1e6) - (Number.isFinite(b.ordre) ? b.ordre : 1e6) || (a.t0 || 0) - (b.t0 || 0)));
    return [...m.values()];
  }, [fichesAff]);   // eslint-disable-line react-hooks/exhaustive-deps
  const visibles = groupes.filter(g => niveau === 'tous' || g.niv === niveau);
  const chapitres = useMemo(() => {
    const m = new Map();
    visibles.forEach(g => { if (!m.has(g.chap)) m.set(g.chap, { id: g.chap, label: g.chapLabel, niv: g.niv, L: [] }); m.get(g.chap).L.push(g); });
    return [...m.values()].sort((a, b) => NIVEAUX_CHAPITRES.findIndex(n => n.key === a.niv) - NIVEAUX_CHAPITRES.findIndex(n => n.key === b.niv) || a.label.localeCompare(b.label));
  }, [visibles]);
  const bascule = sim => setChoisies(s => { const n = new Set(s); if (n.has(sim)) n.delete(sim); else n.add(sim); return n; });
  const selection = groupes.filter(g => choisies.has(g.sim));
  // Livret d'un thème : toutes ses fiches, dans l'ordre des simulations du thème, avec une page de garde
  const [livret, setLivret] = useState(null);
  const ordreDuThème = c => { const def = chapitreDe(c.id); const rang = id => { const k = def ? def.sims.indexOf(id) : -1; return k < 0 ? 999 : k; }; return [...c.L].sort((a, b) => rang(a.sim) - rang(b.sim)); };
  useEffect(() => {
    if (!livret) return undefined;
    const fin = () => setLivret(null);
    window.addEventListener('afterprint', fin, { once: true });
    const t = setTimeout(() => window.print(), 300), secours = setTimeout(fin, 90000);
    return () => { clearTimeout(t); clearTimeout(secours); window.removeEventListener('afterprint', fin); };
  }, [livret]);
  const aImprimer = livret ? ordreDuThème(livret) : selection;
  const niveauxPresents = ['tous', ...NIVEAUX_CHAPITRES.map(n => n.key).filter(k => groupes.some(g => g.niv === k)), ...(groupes.some(g => g.niv === 'autre') ? ['autre'] : [])];

  return (
    <div style={{ ...cardStyle, maxWidth: 1040, margin: '0 auto' }} data-page-fiches>
      <div style={{ fontSize: 13, color: KIT.txt2 }}>
        <button onClick={() => naviguer(39)} style={{ background: 'none', border: 'none', padding: 0, color: '#0b4f94', textDecoration: 'underline', cursor: 'pointer', fontSize: 13 }}>Mon compte</button> › Mes fiches
      </div>
      <h2 style={{ margin: '4px 0 2px', color: '#0b4f94', fontFamily: TITRE_B, fontSize: 28 }}><Pic n="clipboard"/>Mes fiches de révision</h2>
      <p style={{ margin: '0 0 12px', color: KIT.txt2, fontSize: 14.5, lineHeight: 1.55 }}>
        Quand tu as <b>terminé le parcours guidé</b> d’une simulation (ou réussi son défi), sa fiche vient se ranger ici : le schéma de la simulation et les points « À retenir » de chaque étape, avec leurs formules.
        Relis-les pour réviser, et imprime celles que tu choisis.{eleve ? ' Elles te suivent d’un appareil à l’autre.' : ' Sans compte, elles restent sur cet appareil.'}
      </p>
      {prof && (
        <div data-consult-prof style={{ margin: '0 0 12px', padding: '10px 14px', borderRadius: 12, background: '#f1f6fb', border: '1px solid #9fb8d4', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>
          <b>Espace enseignant</b> : consultez et imprimez les fiches de toutes les simulations, sans refaire les parcours. Choisissez un niveau, un chapitre, ou tout : le chargement se fait en arrière-plan (quelques secondes par chapitre, quelques minutes pour tout) et reste sur cet appareil ; il n’a aucun effet sur le suivi des élèves.
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
            {chargeConsult
              ? <span><Pic n="search"/> Chargement des fiches… {chargeConsult.i} / {chargeConsult.n} simulations</span>
              : <>
                  <span style={{ fontWeight: 700 }}>Charger :</span>
                  {NIVEAUX_CHAPITRES.map(n => <button key={n.key} type="button" data-charger-niveau={n.key} onClick={() => lancerConsult(simsDuNiveau(n.key))} style={stylePetitBouton(false)}>{n.label}</button>)}
                  <select aria-label="Charger un chapitre" data-charger-chapitre value="" onChange={e => { const c = chapitreDe(e.target.value); if (c) lancerConsult(avecCartes(c.sims)); }} style={{ padding: '4px 8px', borderRadius: 8, border: '1px solid #9fb8d4', fontSize: 13.5 }}>
                    <option value="">Un chapitre…</option>
                    {NIVEAUX_CHAPITRES.map(n => <optgroup key={n.key} label={n.label}>{chapitresDuNiveau(n.key).filter(c => avecCartes(c.sims).length).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</optgroup>)}
                  </select>
                  <button type="button" data-charger-consult onClick={() => lancerConsult(avecCartes([...SIMS_AVEC_CARTES]))} style={styleBouton(true, '#0b4f94')}><Pic n="clipboard"/>Tout charger</button>
                </>}
            {consult && !chargeConsult && <span style={{ color: KIT.txt2, fontSize: 13 }}>{new Set(consult.cartes.map(f => f.sim)).size} simulations chargées le {new Date(consult.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>}
            {consult && !chargeConsult && <button type="button" onClick={() => { oublierConsult(); setConsult(null); }} style={{ background: 'none', border: 'none', color: '#0b4f94', textDecoration: 'underline', cursor: 'pointer', fontSize: 13, padding: 0 }}>Effacer</button>}
          </div>
        </div>)}
      {eleve && (
        <div data-recolte style={{ margin: '0 0 12px', fontSize: 13.5, color: KIT.txt2, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {recolte && recolte !== 'fini'
            ? <span><Pic n="search"/>Je retrouve tes fiches dans les simulations déjà faites… {recolte.n ? `(${Math.min(recolte.i + 1, recolte.n)} / ${recolte.n})` : ''}</span>
            : <><span>Il manque la fiche d’une simulation que tu as terminée ?</span>
              <button type="button" onClick={lancerRecolte} style={{ background: 'none', border: 'none', color: '#0b4f94', textDecoration: 'underline', cursor: 'pointer', fontSize: 13.5, padding: 0 }}>Retrouver mes fiches</button></>}
        </div>)}
      {relecture && !(recolte && recolte !== 'fini') && <div style={{ margin: '0 0 12px', fontSize: 13.5, color: KIT.txt2 }}><Pic n="search"/> Je prépare tes nouvelles fiches…</div>}
      {eleve && bilanRecolte && recolte === 'fini' && (() => {
        const sans = bilanRecolte.filter(b => !groupes.some(g => g.sim === b.sim));
        return sans.length ? (
          <details data-bilan-recolte style={{ margin: '0 0 12px', fontSize: 13.5, color: KIT.txt2 }}>
            <summary style={{ cursor: 'pointer' }}>{sans.length} simulation{sans.length > 1 ? 's' : ''} sans fiche : pourquoi ?</summary>
            <ul style={{ margin: '4px 0', paddingLeft: 18, lineHeight: 1.5 }}>
              {sans.map(b => <li key={b.sim}><b>{nomsSim[b.sim] || `Simulation ${b.sim}`}</b> : {b.termine ? 'parcours terminé, mais cette simulation n’a pas encore de carte « À retenir »' : (b.progres ? `parcours guidé non terminé : étape ${b.progres.e} sur ${b.progres.n} (il faut aller jusqu’au bilan)` : 'parcours guidé jamais ouvert sur cet appareil (ou simulation sans parcours guidé)')}</li>)}
            </ul>
          </details>) : null;
      })()}
      {groupes.length === 0 ? (
        <div style={{ padding: '22px 18px', borderRadius: 16, background: '#f1f6fb', border: '1px dashed #9fb8d4', textAlign: 'center', color: KIT.txt }}>
          <div style={{ fontSize: 34 }} aria-hidden="true"><Pic n="cards"/></div>
          <div style={{ fontWeight: 800, fontSize: 17, margin: '4px 0' }}>Ta collection est vide pour l’instant</div>
          <div style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Termine un parcours guidé jusqu’au bilan : la fiche de la simulation se range ici toute seule.</div>
        </div>) : (
        <>
          <div data-barre-fiches style={{ position: 'sticky', top: 0, zIndex: 5, background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(4px)', padding: '8px 0', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', borderBottom: '1px solid #e2e8f0', marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: KIT.txt }}>{groupes.length} fiche{groupes.length > 1 ? 's' : ''} · {selection.length} sélectionnée{selection.length > 1 ? 's' : ''}</span>
            <span style={{ flex: 1 }} />
            <button style={stylePetitBouton(false)} onClick={() => setChoisies(new Set(visibles.map(g => g.sim)))}>Tout sélectionner</button>
            <button style={stylePetitBouton(false)} onClick={() => setChoisies(new Set())} disabled={!selection.length}>Tout désélectionner</button>
            <button data-imprimer style={{ ...styleBouton(selection.length > 0, '#0b4f94'), opacity: selection.length ? 1 : 0.5 }} disabled={!selection.length} onClick={() => { setLivret(null); setTimeout(() => window.print(), 50); }}>
              <Pic n="clipboard"/>Imprimer la sélection{selection.length ? ` (${selection.length})` : ''}</button>
          </div>
          {niveauxPresents.length > 2 && (
            <div role="group" aria-label="Filtrer par niveau" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {niveauxPresents.map(k => <button key={k} onClick={() => setNiveau(k)} aria-pressed={niveau === k}
                style={{ ...styleBouton(niveau === k, COULEUR[k] || '#334155'), padding: '5px 14px', fontSize: 13.5, borderRadius: 999, boxShadow: 'none' }}>{libNiv(k)}</button>)}
            </div>)}
          {chapitres.map(c => {
            const def = chapitreDe(c.id);
            const possibles = def ? def.sims.filter(id => SIMS_AVEC_CARTES.has(id) && !simsCachees.has(id)) : c.L.map(g => g.sim);
            const aDebloquer = possibles.filter(id => !c.L.some(g => g.sim === id));
            const total = Math.max(possibles.length, c.L.length), part = Math.round(100 * c.L.length / total);
            return (
              <section key={c.id} data-chapitre-fiches={c.id} style={{ margin: '14px 0 22px' }}>
                <h3 style={{ margin: '0 0 6px', fontFamily: TITRE_B, fontSize: 19, color: KIT.txt, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ background: COULEUR[c.niv] || COULEUR.autre, color: '#fff', borderRadius: 999, fontSize: 12, padding: '2px 10px', fontWeight: 800 }}>{libNiv(c.niv)}</span>{c.label}
                </h3>
                <div data-avancement-theme style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', margin: '0 0 8px', fontSize: 13.5, color: KIT.txt2 }}>
                  <span style={{ fontWeight: 800, color: KIT.txt }}>{c.L.length} fiche{c.L.length > 1 ? 's' : ''} sur {total}</span>
                  <span aria-hidden="true" style={{ width: 110, height: 8, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden', display: 'inline-block' }}><span style={{ display: 'block', width: `${part}%`, height: '100%', background: COULEUR[c.niv] || COULEUR.autre }}/></span>
                  <button type="button" data-livret onClick={() => setLivret({ ...c, libNiv: libNiv(c.niv) })} style={{ ...stylePetitBouton(false), marginLeft: 'auto' }}><Pic n="book"/>Imprimer le livret du thème</button>
                </div>
                {aDebloquer.length > 0
                  ? <div data-a-debloquer style={{ margin: '0 0 10px', padding: '8px 12px', borderRadius: 12, background: '#fff8eb', border: '1px dashed #e0b25f', fontSize: 13.5, color: KIT.txt }}>
                      <b>Ton livret n’est pas complet.</b> Enchaîne ces simulations jusqu’au bilan (ou réussis leur défi) pour débloquer leurs fiches :
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                        {aDebloquer.map(id => <button key={id} type="button" onClick={() => naviguer(id)} style={{ ...stylePetitBouton(false), borderStyle: 'dashed', color: '#92400e' }}><Pic n="lock"/>{nomsSim[id] || `Simulation ${id}`} ▶</button>)}
                      </div>
                    </div>
                  : <div style={{ margin: '0 0 10px', fontSize: 13.5, color: '#166534' }}><Pic n="ok"/> Livret complet pour ce thème : tu peux l’imprimer.</div>}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 12, alignItems: 'start' }}>
                  {ordreDuThème(c).map(g => <FicheSim key={g.sim} g={g} couleur={COULEUR[g.niv] || COULEUR.autre} coche={choisies.has(g.sim)} bascule={() => bascule(g.sim)} naviguer={naviguer} />)}
                </div>
              </section>);
          })}
        </>)}
      <ZoneImpression groupes={aImprimer} livret={livret} identifiant={eleve ? sess.profil.identifiant : ''} />
    </div>);
}
