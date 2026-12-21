// Entrée « Par thème » : accueil des 16 thèmes et page d'un thème (?sim=600&theme=ANA&carte=431).
// Conception : claude/suivi_themes_prerequis.md (maquette 2 = page d'un thème au téléphone). Données : src/themes.js.
// Une page, une seule façon de faire : sur ordinateur, les 4 marches passent en colonnes et la liste des thèmes à gauche, avec la MÊME carte dépliante.
import { useState, useEffect, useMemo } from "react";
import { nomsSim } from "../suivi";
import { niveauxSim } from "../lectureSonore";
import { DESCRIPTIONS } from "../descriptions";
import { chapitresDeSim } from "../chapitres";
import { Pic } from "../Pictos";
import {
  ID_PAGE_THEME, FAMILLES, THEMES, themeDe, MARCHES, NOM_NIVEAU, VOIE, AU_DELA, FICHES,
  simsDuTheme, prerequisDe, ensuiteDe, ordreMarche, lireJeSais, ecrireJeSais,  nbAVerifier,
} from "../themes";

const param = k => { try { return new URLSearchParams(window.location.search).get(k); } catch { return null; } };
const majAdresse = (k, v) => { try { const u = new URL(window.location.href); if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); window.history.replaceState(null, '', u.toString()); } catch { /* adresse non modifiable */ } };
const titreSim = id => nomsSim[id] || `Simulation ${id}`;
const descriptionSim = id => DESCRIPTIONS[titreSim(id)] || (chapitresDeSim(id)[0]?.label || '').replace(/^[^\p{L}\p{N}]+/u, '');
const indexMarche = id => MARCHES.findIndex(m => m.niveaux.includes(niveauxSim[id]));
const etendue = theme => {
  const idx = simsDuTheme(theme).map(indexMarche).filter(i => i >= 0);
  if (!idx.length) return '';
  const a = Math.min(...idx), b = Math.max(...idx);
  return a === b ? MARCHES[a].court : `${MARCHES[a].court} → ${MARCHES[b].court}`;
};

// Marches (2de, 1re, Tle, BTS) où le thème a au moins une simulation
const marchesDuTheme = theme => { const s = new Set(simsDuTheme(theme).map(indexMarche)); return MARCHES.map((m, i) => s.has(i)); };
const familleDe = t => FAMILLES.find(f => f.id === t.famille);
// Pictogramme du thème dans un carré teinté de la couleur de sa famille
function Icone({ t, taille = 44 }) {
  return <span className="th-ico" style={{ '--th-c': familleDe(t).couleur, width: taille, height: taille, borderRadius: Math.round(taille * 0.28) }} aria-hidden="true"><Pic n={t.pic} t={Math.round(taille * 0.6)} /></span>;
}
// Échelle des niveaux : 2de · 1re · Tle · BTS, en couleur là où le thème a des simulations (lue par le lecteur d'écran sous la forme « de la 2de au BTS »)
function Echelle({ theme }) {
  const p = marchesDuTheme(theme);
  return (<>
    <span className="th-echelle" aria-hidden="true">{MARCHES.map((m, i) => <span key={m.id} className={p[i] ? 'on' : ''}>{m.court}</span>)}</span>
    <span className="th-sr">Niveaux : {etendue(theme)}.</span>
  </>);
}

const CSS = `
.th { max-width: 1180px; margin: 0 auto; width: 100%; box-sizing: border-box; text-align: left; font-family: Inter, system-ui, Arial, sans-serif; color: #0c1a2e; }
.th *, .th *::before, .th *::after { box-sizing: border-box; }
.th h2 { font: 800 clamp(22px, 3vw, 28px)/1.15 Outfit, sans-serif; letter-spacing: -.01em; margin: 0; color: #0c1a2e; }
.th h3 { font: 800 18px/1.2 Outfit, sans-serif; margin: 0; color: #0c1a2e; }
.th p { margin: 0; }
.th button, .th a, .th input { font-family: inherit; }
.th :focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; border-radius: 8px; }
.th-fil { font-size: 14px; color: #3d4d63; margin-bottom: 8px; }
.th-lien { all: unset; cursor: pointer; color: #0b4f94; text-decoration: underline; font: 700 14px Inter, system-ui, sans-serif; min-height: 44px; display: inline-flex; align-items: center; }
.th-lien:focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; }
.th-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.th-ico { display: inline-grid; place-items: center; flex: none; background: #eef2f7; background: color-mix(in srgb, var(--th-c) 13%, white); color: var(--th-c); }
.th-echelle { display: inline-flex; gap: 3px; }
.th-echelle span { font: 700 11.5px/1 Inter, system-ui, sans-serif; padding: 4px 6px; border-radius: 6px; color: #5b6b80; background: #f1f5f9; }
.th-echelle span.on { background: var(--th-c); color: #fff; }
.th-fam { margin-top: 22px; }
.th-fam > h3 { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: var(--th-c); font-size: 15px; text-transform: uppercase; letter-spacing: .06em; }
.th-fam > h3::after { content: ""; flex: 1; height: 2px; border-radius: 2px; background: var(--th-c); opacity: .25; }
.th-tuiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; }
.th-tuile { all: unset; box-sizing: border-box; cursor: pointer; position: relative; display: grid; grid-template-columns: auto 1fr; column-gap: 12px; row-gap: 6px; align-content: start; padding: 14px; border-radius: 18px; background: #fff; border: 1.5px solid #d5dfeb; box-shadow: 0 1px 2px rgba(12,26,46,.06); overflow: hidden; transition: transform .15s, box-shadow .15s, border-color .15s; }
.th-tuile::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 4px; background: var(--th-c); }
.th-tuile:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(12,26,46,.12); border-color: var(--th-c); }
.th-tuile:focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; }
.th-tuile b { font: 800 16.5px/1.2 Outfit, sans-serif; color: #0c1a2e; align-self: center; }
.th-tuile .d { grid-column: 1 / -1; font-size: 13.5px; color: #3d4d63; line-height: 1.4; }
.th-tuile .pied { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 2px; }
.th-tuile .n { font: 700 13px Inter, system-ui, sans-serif; color: #3d4d63; }
.th-tuile.compacte { grid-template-columns: auto 1fr auto; align-items: center; padding: 10px 12px; border-radius: 14px; row-gap: 4px; }
.th-tuile.compacte::before { inset: 0 auto 0 0; width: 4px; height: auto; }
.th-tuile.compacte b { font-size: 15px; }
.th-tuile.compacte .pied { grid-column: 2 / 3; margin: 0; }
.th-tuile.compacte .n { grid-row: 1 / 3; grid-column: 3; align-self: center; font-size: 15px; color: var(--th-c); font-weight: 800; }
.th-hero { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 20px; background: linear-gradient(135deg, #e8f0fa, #eaf6f4 55%, #fbf1e6); margin-bottom: 4px; }
.th-hero p { color: #24364d; font-size: 14.5px; line-height: 1.4; }
@media (prefers-reduced-motion: reduce) { .th-tuile { transition: none; } .th-tuile:hover { transform: none; } }
.th-page { display: grid; gap: 14px; }
.th-entete { border-radius: 20px; background: #fff; border: 1px solid #d5dfeb; padding: 14px 16px; display: grid; gap: 6px; }
.th-famille { justify-self: start; font: 800 12px Inter, system-ui, sans-serif; letter-spacing: .04em; text-transform: uppercase; padding: 3px 10px; border-radius: 999px; color: #fff; background: var(--th-c); }
.th-def { color: #3d4d63; font-size: 15px; line-height: 1.4; }
.th-ordre { color: #3d4d63; font-size: 13.5px; }
.th-niveau { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 4px; }
.th-niveau > span { font: 800 14px Inter, system-ui, sans-serif; }
.th-niveau button { all: unset; cursor: pointer; min-height: 44px; min-width: 52px; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; padding: 6px 14px; border-radius: 999px; border: 2px solid #b8c7da; background: #fff; font: 800 14.5px Inter, system-ui, sans-serif; color: #0c1a2e; }
.th-niveau button[aria-pressed="true"] { background: #0b4f94; border-color: #0b4f94; color: #fff; }
@media (max-width: 520px) { .th-niveau > span { flex-basis: 100%; } .th-niveau button { flex: 1; } }
.th-niveau button:focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; }
.th-marches { display: grid; gap: 12px; align-items: start; }   /* une marche par ligne, pleine largeur : ses simulations se rangent en grille */
.th-marche { border-radius: 18px; background: #f4f8fd; border: 1px solid #d5dfeb; padding: 6px; }
.th-marche-tete { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 8px; width: 100%; min-height: 48px; padding: 6px 10px; border-radius: 12px; }
.th-marche-tete:focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; }
.th-marche-tete b { font: 800 17px/1.2 Outfit, sans-serif; color: #0c1a2e; }
.th-marche-tete small { font: 700 12.5px Inter, system-ui, sans-serif; color: #3d4d63; }
.th-marche-tete .th-etiq { margin-left: auto; font: 800 12px Inter, system-ui, sans-serif; padding: 2px 9px; border-radius: 999px; background: #0b4f94; color: #fff; white-space: nowrap; }
.th-marche-tete .th-etiq.discret { background: #dce6f2; color: #1e3a5f; }
.th-marche-tete .th-fleche { font-size: 14px; color: #3d4d63; }
.th-liste { list-style: none; margin: 4px 0 6px; padding: 0 4px; display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); align-items: start; }
.th-plus { all: unset; cursor: pointer; box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-height: 44px; margin: 2px 4px 8px; padding: 8px 16px; border-radius: 999px; border: 2px solid #0b4f94; background: #fff; color: #0b4f94; font: 800 14px Inter, system-ui, sans-serif; }
.th-plus:hover { background: #e8f0fa; }
.th-plus:focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; }
.th-vide { padding: 4px 10px 10px; color: #3d4d63; font-size: 14px; }
.th-carte { background: #fff; border: 2px solid #d5dfeb; border-radius: 16px; overflow: hidden; }
.th-carte[data-ouverte="true"] { border-color: #0b4f94; }
.th-carte-main { all: unset; box-sizing: border-box; cursor: pointer; display: grid; gap: 4px; width: 100%; padding: 11px 13px 9px; min-height: 44px; }
.th-carte-main:hover { background: #f4f8fd; }
.th-carte-main:focus-visible { outline: 3px solid #0c1a2e; outline-offset: -3px; border-radius: 12px; }
.th-carte-main strong { font: 800 15.5px/1.25 Outfit, sans-serif; color: #0c1a2e; }
.th-carte-main span.d { font-size: 13.5px; line-height: 1.35; color: #3d4d63; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.th-pastilles { display: flex; flex-wrap: wrap; gap: 5px; }
.th-pastille { font: 800 11.5px Inter, system-ui, sans-serif; padding: 2px 8px; border-radius: 999px; background: #e3ebf6; color: #1e3a5f; }
.th-pastille.loin { background: #fff1d6; color: #7a3e00; }
.th-pastille.aussi { background: #ede9fe; color: #3b1d8f; }
.th-barre { all: unset; cursor: pointer; display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; padding: 8px 13px; border-top: 1px solid #d5dfeb; background: #f4f8fd; font: 800 13.5px Inter, system-ui, sans-serif; color: #0b4f94; }
.th-barre.pret { background: #e6f6ec; color: #14532d; }
.th-barre:focus-visible { outline: 3px solid #0c1a2e; outline-offset: -3px; border-radius: 12px; }
.th-barre .th-fleche { margin-left: auto; font-size: 13px; }
.th-detail { padding: 8px 13px 12px; border-top: 1px solid #d5dfeb; display: grid; gap: 10px; }
.th-notions { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.th-sais { display: flex; align-items: flex-start; gap: 10px; min-height: 44px; cursor: pointer; }
.th-sais input { width: 22px; height: 22px; margin: 2px 0 0; flex: none; accent-color: #0b4f94; }
.th-sais span { display: grid; gap: 1px; }
.th-sais b { font: 700 14px/1.3 Inter, system-ui, sans-serif; color: #0c1a2e; }
.th-sais small { font-size: 12.5px; color: #3d4d63; }
.th-revoir { list-style: none; margin: 2px 0 0 32px; padding: 0; display: grid; gap: 4px; }
.th-revoir li { display: grid; }
.th-revoir a { color: #0b4f94; font: 700 14px/1.3 Inter, system-ui, sans-serif; text-decoration: underline; min-height: 32px; display: inline-flex; align-items: center; }
.th-revoir small { font-size: 12.5px; color: #3d4d63; }
.th-ensuite h4 { font: 800 13.5px Inter, system-ui, sans-serif; margin: 0 0 4px; color: #0c1a2e; }
.th-ensuite ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
.th-ensuite a { color: #0b4f94; font: 700 14px/1.3 Inter, system-ui, sans-serif; text-decoration: underline; min-height: 36px; display: inline-flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.th-ensuite a small { font: 700 12.5px Inter, system-ui, sans-serif; color: #3d4d63; text-decoration: none; }
@media (prefers-reduced-motion: reduce) { .th * { transition: none !important; animation: none !important; } }
`;

// Adresse d'une simulation (lien « vrai » : clic droit, nouvel onglet), la navigation passe par le routeur du site
const versSim = (id, naviguer) => ({ href: `?sim=${id}`, onClick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); naviguer(id); window.scrollTo({ top: 0 }); } });

// ─── Une carte ─────────────────────────────────────────────────────────────
function Carte({ id, theme, ouverte, basculer, naviguer, jeSais, cocher }) {
  const f = FICHES[id];
  const prerequis = useMemo(() => prerequisDe(id, niveauxSim), [id]);
  const ensuite = useMemo(() => ensuiteDe(id, niveauxSim), [id]);
  const aVerifier = nbAVerifier(id, niveauxSim, jeSais);
  const aPre = prerequis.length > 0;
  const aBarre = aPre || ensuite.length > 0;
  const principal = f.theme !== theme ? themeDe(f.theme) : null;
  const texteBarre = aPre ? (aVerifier > 0 ? `Avant de commencer · ${aVerifier} à vérifier` : 'Prêt pour cette simulation ✓') : 'Et ensuite ?';
  const idDetail = `th-detail-${id}`;
  return (
    <li className="th-carte" data-carte={id} data-ouverte={ouverte ? 'true' : 'false'}>
      {/* un vrai lien (et non un bouton) : à son arrivée, une simulation clique d'elle-même le premier « bouton » qui contient « Parcours guidé »
          (src/ModeParDefaut.jsx) ; une carte dont la description contient ces mots serait cliquée par erreur pendant que la page du thème est encore affichée */}
      <a className="th-carte-main" {...versSim(id, naviguer)}>
        <span className="th-pastilles">
          <span className="th-pastille">{NOM_NIVEAU[niveauxSim[id]] || niveauxSim[id]}</span>
          {AU_DELA.has(id) && <span className="th-pastille loin">Pour aller plus loin</span>}
          {principal && <span className="th-pastille aussi">aussi dans « {principal.nom} »</span>}
        </span>
        <strong>{titreSim(id)}</strong>
        {descriptionSim(id) && <span className="d">{descriptionSim(id)}</span>}
      </a>
      {aBarre && <button type="button" className={`th-barre${aPre && aVerifier === 0 ? ' pret' : ''}`} aria-expanded={ouverte} aria-controls={idDetail} onClick={() => basculer(id)}>
        <span>{texteBarre}</span><span className="th-fleche" aria-hidden="true">{ouverte ? '▲' : '▼'}</span>
      </button>}
      {aBarre && ouverte && <div className="th-detail" id={idDetail}>
        {aPre && <ul className="th-notions">
          {prerequis.map(p => (
            <li key={p.cle}>
              <label className="th-sais">
                <input type="checkbox" checked={!!jeSais[p.cle]} onChange={e => cocher(p.cle, e.target.checked)} />
                <span><b>{p.label}</b><small>Je sais le faire</small></span>
              </label>
              {!jeSais[p.cle] && p.liens.length > 0 && <ul className="th-revoir">
                {p.liens.map(l => (
                  <li key={l.id}>
                    <a {...versSim(l.id, naviguer)}>Revoir : {titreSim(l.id)}</a>
                    <small>{VOIE[niveauxSim[l.id]] || niveauxSim[l.id]}{l.repere ? ` · ${l.repere}` : ''}</small>
                  </li>))}
              </ul>}
            </li>))}
        </ul>}
        {ensuite.length > 0 && <div className="th-ensuite">
          <h4>Et ensuite ?</h4>
          <ul>{ensuite.map(e => <li key={e}><a {...versSim(e, naviguer)}>{titreSim(e)} <small>· {NOM_NIVEAU[niveauxSim[e]] || niveauxSim[e]}</small></a></li>)}</ul>
        </div>}
      </div>}
    </li>);
}

const LIMITE = 6;   // simulations montrées d'abord dans une marche qui en a plus de 8 (deux rangées sur ordinateur)

// ─── Page d'un thème ───────────────────────────────────────────────────────
function PageTheme({ theme, naviguer }) {
  const t = themeDe(theme);
  const fam = FAMILLES.find(x => x.id === t.famille);
  // Niveau choisi : rien d'avance (demande de Nils, 19 déc.) ; gardé seulement dans l'adresse (?niveau=bts) pour le retour arrière, pas sur l'appareil
  const [marche, setMarche] = useState(() => (MARCHES.some(m => m.id === param('niveau')) ? param('niveau') : ''));
  const [jeSais, setJeSais] = useState(lireJeSais);
  const [carte, setCarte] = useState(() => Number(param('carte')) || null);
  const [plus, setPlus] = useState({});   // marche → true quand l'élève a demandé « Voir les autres »
  const [repli, setRepli] = useState({});   // marche → true (repliée) ou false (dépliée) quand l'élève a décidé lui-même
  const parMarche = useMemo(() => {
    const ids = simsDuTheme(theme);
    return MARCHES.map(m => ({ m, ids: ordreMarche(ids.filter(id => m.niveaux.includes(niveauxSim[id])), niveauxSim) }));
  }, [theme]);
  const idxChoisi = MARCHES.findIndex(m => m.id === marche);
  const estOuverte = (m, i) => {
    if (repli[m.id] !== undefined) return !repli[m.id];
    if (carte && parMarche[i].ids.includes(carte)) return true;
    return i === idxChoisi;   // sans choix : tout replié ; avec un choix : seulement ce niveau (les autres restent à un toucher)
  };
  const etiquette = i => (i === idxChoisi ? ['Mon niveau', false] : null);
  const choisir = id => { const v = marche === id ? '' : id; setMarche(v); majAdresse('niveau', v); setRepli({}); };
  const cocher = (cle, v) => { const n = { ...jeSais }; if (v) n[cle] = true; else delete n[cle]; setJeSais(n); ecrireJeSais(n); };
  const basculer = id => { const v = carte === id ? null : id; setCarte(v); majAdresse('carte', v ? String(v) : ''); };
  // Retour depuis une simulation : la carte ouverte est visible
  useEffect(() => {
    const c = Number(param('carte'));
    if (!c) return undefined;
    const tm = setTimeout(() => { try { document.querySelector(`[data-carte="${c}"]`)?.scrollIntoView({ block: 'center' }); } catch { /* ignoré */ } }, 60);
    return () => clearTimeout(tm);
  }, []);
  const total = parMarche.reduce((n, p) => n + p.ids.length, 0);
  const marcheVide = idxChoisi >= 0 && parMarche[idxChoisi].ids.length === 0;
  return (
    <div className="th-page" style={{ '--th-c': fam.couleur }} data-page-theme={theme}>
      <div>
        <p className="th-fil"><button type="button" className="th-lien" onClick={() => naviguer(ID_PAGE_THEME)}>‹ Tous les thèmes</button></p>
        <header className="th-entete">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Icone t={t} taille={52} />
            <div style={{ display: 'grid', gap: 6 }}>
              <span className="th-famille">{fam.nom}</span>
              <Echelle theme={theme} />
            </div>
          </div>
          <p className="th-def">{t.def}</p>
          <p className="th-ordre">{total} simulations, rangées du plus simple au plus avancé (de gauche à droite, puis vers le bas).</p>
          <div className="th-niveau" role="group" aria-label="Mon niveau">
            <span>Je suis en :</span>
            {MARCHES.map(m => <button key={m.id} type="button" aria-pressed={marche === m.id} onClick={() => choisir(m.id)}>{m.court}</button>)}
          </div>
        </header>
        {marcheVide && <p className="th-vide" style={{ marginTop: 10 }}>Ce thème n’a pas de simulation pour ce niveau. Les autres marches restent à ta disposition.</p>}
        <div className="th-marches" style={{ marginTop: 12 }}>
          {parMarche.map(({ m, ids }, i) => {
            if (!ids.length) return null;
            const ouverte = estOuverte(m, i), et = etiquette(i);
            return (
              <section key={m.id} className="th-marche" data-marche={m.id}>
                <button type="button" className="th-marche-tete" aria-expanded={ouverte} onClick={() => setRepli(r => ({ ...r, [m.id]: ouverte }))}>
                  <span className="th-fleche" aria-hidden="true">{ouverte ? '▼' : '▶'}</span>
                  <b>{m.nom}</b><small>{ids.length} simulation{ids.length > 1 ? 's' : ''}</small>
                  {et && <span className={`th-etiq${et[1] ? ' discret' : ''}`}>{et[0]}</span>}
                </button>
                {ouverte && (() => {
                  // beaucoup de simulations : on montre les premières (les plus simples) et un bouton pour les autres ; une carte ouverte reste toujours visible
                  const longue = ids.length > LIMITE + 2, cachee = longue && !plus[m.id] && !(carte && ids.indexOf(carte) >= LIMITE);
                  const vues = cachee ? ids.slice(0, LIMITE) : ids;
                  return (<>
                    <ul className="th-liste">
                      {vues.map(id => <Carte key={id} id={id} theme={theme} ouverte={carte === id} basculer={basculer} naviguer={naviguer} jeSais={jeSais} cocher={cocher} />)}
                    </ul>
                    {cachee && <button type="button" className="th-plus" onClick={() => setPlus(v => ({ ...v, [m.id]: true }))}>Voir les {ids.length - LIMITE} autres simulations</button>}
                  </>);
                })()}
              </section>);
          })}
        </div>
      </div>
    </div>);
}

// ─── Accueil des thèmes ────────────────────────────────────────────────────
export function AccueilThemes({ naviguer }) {
  return (
    <div>
      <div className="th-hero">
        <span className="th-ico" style={{ '--th-c': '#0b4f94', width: 44, height: 44, borderRadius: 12, background: '#fff' }} aria-hidden="true"><Pic n="compass" t={28} /></span>
        <p>Une même notion suivie <b>de la 2de au BTS</b>. Choisis un thème, puis ton niveau : tu verras aussi ce qu’il faut savoir avant de commencer.</p>
      </div>
      {FAMILLES.map(f => (
        <section key={f.id} className="th-fam" style={{ '--th-c': f.couleur }}>
          <h3>{f.nom}</h3>
          <div className="th-tuiles">
            {THEMES.filter(t => t.famille === f.id).map(t => (
              <button key={t.id} type="button" className="th-tuile" onClick={() => naviguer(ID_PAGE_THEME, undefined, false, false, { theme: t.id })}>
                <Icone t={t} />
                <b>{t.nom}</b>
                <span className="d">{t.def}</span>
                <span className="pied"><Echelle theme={t.id} /><span className="n">{simsDuTheme(t.id).length} simulations</span></span>
              </button>))}
          </div>
        </section>))}
    </div>);
}

// ─── Pseudo-simulation 600 ─────────────────────────────────────────────────
export function SimulationTheme({ naviguer }) {
  const theme = param('theme');
  const t = themeDe(theme);
  return (
    <div className="th" data-page-themes={t ? theme : 'index'}>
      <style>{CSS}</style>
      {t ? <PageTheme key={theme} theme={theme} naviguer={naviguer} /> : <AccueilThemes naviguer={naviguer} />}
    </div>);
}

// Sélecteur de l'accueil : liste compacte des thèmes (même page, ouverte au thème choisi)
export function ThemesAccueil({ onStart }) {
  return (
    <div className="th" style={{ marginTop: 4 }}>
      <style>{CSS}</style>
      {FAMILLES.map(f => (
        <section key={f.id} className="th-fam" style={{ '--th-c': f.couleur, marginTop: 14 }}>
          <h3 style={{ fontSize: 13.5, marginBottom: 8 }}>{f.nom}</h3>
          <div className="th-tuiles" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
            {THEMES.filter(t => t.famille === f.id).map(t => (
              <button key={t.id} type="button" className="th-tuile compacte" onClick={() => onStart(ID_PAGE_THEME, { theme: t.id })}>
                <Icone t={t} taille={40} />
                <b>{t.nom}</b>
                <span className="n" aria-label={`${simsDuTheme(t.id).length} simulations`}>{simsDuTheme(t.id).length}</span>
                <span className="pied"><Echelle theme={t.id} /></span>
              </button>))}
          </div>
        </section>))}
    </div>);
}

// Contenu de l'entrée « Par thème » du menu de l'en-tête (grand menu Simulations) : les 16 thèmes par famille
export function MenuThemes({ aller }) {
  return (
    <div className="th th-menu-grille" data-themes-menu>
      <style>{CSS + MENU_CSS}</style>
      <button type="button" className="th-menu-tous" onClick={() => aller(ID_PAGE_THEME)}>Voir les 16 thèmes en grand ›</button>
      {FAMILLES.map(f => (
        <div key={f.id} style={{ '--th-c': f.couleur }}>
          <div className="th-menu-fam">{f.nom}</div>
          {THEMES.filter(t => t.famille === f.id).map(t => (
            <button key={t.id} type="button" className="th-menu-ligne" onClick={() => aller(ID_PAGE_THEME, { theme: t.id })}>
              <Icone t={t} taille={32} /><span>{t.nom}</span><small>{simsDuTheme(t.id).length}</small>
            </button>))}
        </div>))}
    </div>);
}
const MENU_CSS = `
.th-menu-tous { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 6px 10px; border-radius: 10px; color: #0b4f94; font: 800 14.5px Inter, system-ui, sans-serif; text-decoration: underline; grid-column: 1 / -1; justify-self: start; }
.th-menu-tous:hover { background: #f1f5f9; }
.th-menu-grille { display: grid; gap: 4px 22px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); column-span: all; }
.th-menu-tous:focus-visible, .th-menu-ligne:focus-visible { outline: 3px solid #0c1a2e; outline-offset: 2px; }
.th-menu-fam { display: flex; align-items: center; gap: 8px; font: 800 12px Inter, system-ui, sans-serif; text-transform: uppercase; letter-spacing: .06em; color: var(--th-c); padding: 4px 6px; }
.th-menu-fam::after { content: ""; flex: 1; height: 2px; background: var(--th-c); opacity: .2; border-radius: 2px; }
.th-menu-ligne { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 5px 8px; border-radius: 10px; font: 600 14.5px/1.25 Inter, system-ui, sans-serif; color: #0c1a2e; }
.th-menu-ligne:hover { background: #f1f5f9; }
.th-menu-ligne small { font: 800 13px Inter, system-ui, sans-serif; color: #3d4d63; }
`;
