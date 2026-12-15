// ═══════════════════════════════════════════════════════════════════════════
//  PARCOURS PAR COMPÉTENCE : la porte d'entrée commune des ateliers de remédiation (REA aujourd'hui ; S'APP, ANA, VAL ensuite).
//  Écran 1 : les TYPES d'exercices de la compétence. Écran 2 : (si le type est riche) le niveau, puis le chapitre. Puis la liste des exercices.
//  L'élève ne tombe plus directement sur un exercice. La sélection vit dans l'adresse (?type=…&niv=…&ch=…) : le bouton « Partager » donne au professeur
//  le lien de la sélection à envoyer à une classe.
// ═══════════════════════════════════════════════════════════════════════════
import { KIT } from './commun';
import { NIVEAUX_CHAPITRES, ouvrirChapitre } from './chapitres';
import { cheminMenu, itemsDuNoeud, itemsDuType, niveauxDuType, chapitresDuNiveauType, filtrer, difficultesDuType, enseignementsDuNiveauType, enseignementDe, ENSEIGNEMENTS, nomChapitre, contexteMemorise } from './parcoursCommun';
import { SEL_VIDE } from './selectionParcours';
import { sousThemesDe, dansSousTheme } from './sousThemes';
import { IllustrationType } from './IllustrationsTypes';
import Indices from './Indices';
import CodeExo from './CodeExo';
import { ETAPES, rangParcours } from './simulations/realiserParcours';

const niveauLabel = k => NIVEAUX_CHAPITRES.find(n => n.key === k)?.label || k;

// ── Fil d'Ariane : chaque étape ramène à l'écran correspondant ──
export function FilAriane({ code, couleur, types, chapitres, sel, setSel, dansExercice = false }) {
  const t = types.find(x => x.id === sel.type), ch = chapitres.find(c => c.id === sel.ch);
  // Dans un exercice dont on connaît le chapitre : « TSTL · SPCL › Transport des fluides › La pompe › Type d'exercice ».
  // Le chapitre (et son thème) ramènent à la PAGE DU CHAPITRE, le chemin principal ; le reste du fil n'est que du repère, sans lien.
  if (dansExercice && ch) {
    const nivCh = sel.niv || ch.niveau || '', ensCh = (ENSEIGNEMENTS[nivCh] || []).find(e => e.key === (sel.ens || enseignementDe(ch)));
    const stCh = sel.st ? (t && t.menu ? null : sousThemesDe(ch.id).find(x => x.id === sel.st)) : null;
    const repere = [niveauLabel(nivCh), ensCh?.label].filter(Boolean).join(' · ');
    const etapesCh = [
      repere && { l: repere },
      { l: nomChapitre(ch), chapitre: true },
      stCh && { l: stCh.nom, chapitre: true },
      t && { l: t.nom },
    ].filter(Boolean);
    return (
      <nav aria-label="Où je suis" data-fil-chapitre style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 6px', fontSize: 13.5, margin: '0 0 10px' }}>
        {etapesCh.map((e, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {e.chapitre
              ? <button type="button" onClick={() => { if (code === 'REA') { try { const f = JSON.parse(window.sessionStorage.getItem('chapitre-focus') || 'null'); if (!f || f.chap !== ch.id) window.sessionStorage.setItem('chapitre-focus', JSON.stringify({ chap: ch.id, rea: true })); } catch { /* sans mémorisation */ } } ouvrirChapitre(ch.id); }} style={{ background: 'none', border: 'none', padding: '8px 2px', minHeight: 36, cursor: 'pointer', color: couleur, fontWeight: 800, textDecoration: 'underline', fontFamily: 'inherit', fontSize: 13.5 }}>{e.l}</button>
              : <span aria-current={i === etapesCh.length - 1 ? 'page' : undefined} style={{ fontWeight: i === etapesCh.length - 1 ? 800 : 600, color: i === etapesCh.length - 1 ? KIT.txt : KIT.txt2, padding: '8px 2px' }}>{e.l}</span>}
            {i < etapesCh.length - 1 && <span aria-hidden="true" style={{ color: '#94a3b8' }}>›</span>}
          </span>))}
      </nav>);
  }
  const etapes = [{ l: code, v: { ...SEL_VIDE } }];
  if (t) etapes.push({ l: t.nom, v: { type: t.id, niv: '', ens: '', ch: '', st: '', ex: '' } });
  if (t && t.menu && sel.st) cheminMenu(t.menu, sel.st).forEach(n => etapes.push({ l: n.nom, v: { type: t.id, niv: '', ens: '', ch: '', st: n.id, ex: '' } }));
  const niv = sel.niv || ch?.niveau || '', ensCle = sel.ens || (ch ? enseignementDe(ch) : '');   // exercice ouvert sans passer par le menu : on retrouve la classe et l'enseignement d'après le chapitre
  const ens = (ENSEIGNEMENTS[niv] || []).find(e => e.key === ensCle);
  if (t && niv) etapes.push({ l: niveauLabel(niv), v: { type: t.id, niv, ens: '', ch: '', st: '', ex: '' } });
  if (t && ens) etapes.push({ l: ens.label, v: { type: t.id, niv, ens: ens.key, ch: '', st: '', ex: '' } });
  if (t && ch) etapes.push({ l: nomChapitre(ch), v: { type: t.id, niv, ens: ensCle, ch: ch.id, ex: '' } });
  const st = ch && sel.st && !(t && t.menu) ? sousThemesDe(ch.id).find(x => x.id === sel.st) : null;
  if (t && ch && st) etapes.push({ l: st.nom, v: { type: t.id, niv, ens: ensCle, ch: ch.id, st: st.id, ex: '' } });
  const dernier = dansExercice ? etapes.length : etapes.length - 1;   // dans un exercice, toutes les étapes sont cliquables
  return (
    <nav aria-label="Où je suis" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 6px', fontSize: 13.5, margin: '0 0 10px' }}>
      {etapes.map((e, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {i < dernier
            ? <button type="button" onClick={() => setSel(e.v)} style={{ background: 'none', border: 'none', padding: '8px 2px', minHeight: 36, cursor: 'pointer', color: couleur, fontWeight: 800, textDecoration: 'underline', fontFamily: 'inherit', fontSize: 13.5 }}>{e.l}</button>
            : <span aria-current="page" style={{ fontWeight: 800, color: KIT.txt, padding: '8px 2px' }}>{e.l}</span>}
          {i < etapes.length - 1 && <span aria-hidden="true" style={{ color: '#94a3b8' }}>›</span>}
        </span>))}
    </nav>);
}

const carte = (actif, couleur) => ({
  display: 'flex', alignItems: 'center', gap: 12, width: '100%', boxSizing: 'border-box', minHeight: 52, padding: '10px 14px', textAlign: 'left', borderRadius: 8,
  border: `1px solid ${actif ? couleur : KIT.bord}`, boxShadow: actif ? `inset 3px 0 0 ${couleur}` : 'none', background: actif ? '#f3f8f5' : '#fff', color: KIT.txt, fontFamily: 'inherit', cursor: 'pointer',
});
// Survol et focus des lignes (le style en ligne ne les gère pas)
export const CSS_LIGNES = '.pc-liste>.pc-ligne{border:none;border-top:1px solid #d5dfeb}.pc-liste>.pc-ligne:first-of-type{border-top:none}.pc-ligne[aria-pressed="true"]{background:#f3f8fd}.pc-ligne{transition:background .12s}.pc-ligne:hover{background:#f1f5f9 !important}.pc-ligne:focus-visible{outline:3px solid #0f172a;outline-offset:-3px}.pc-ill{width:150px;height:94px}.pc-ill-petit{width:120px;height:75px}@media (max-width:520px){.pc-ill{width:88px;height:55px}.pc-ill-petit{width:84px;height:52px}}';


// ── Composants communs de la « liste illustrée » (même présentation que l'écran des types : un cadre, des lignes séparées, une vignette à droite) ──
//  Utilisés par l'écran des types ci-dessous et par les pages de chapitre (thèmes, compétences) pour garder une seule direction artistique.
export function ListeIllustree({ children, ...reste }) {
  return (
    <div role="list" className="pc-liste" style={{ border: `1px solid ${KIT.bord}`, borderRadius: 8, background: '#fff', overflow: 'hidden', maxWidth: 760 }} {...reste}>
      <style>{CSS_LIGNES}</style>
      {children}
    </div>);
}
export function LigneIllustree({ titre, couleur, texte, pied, vignette, onClick, fait = false, ...donnees }) {
  return (
    <button type="button" role="listitem" className="pc-ligne" onClick={onClick} {...donnees}
      style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', boxSizing: 'border-box', padding: '14px 16px', minHeight: 100, textAlign: 'left', background: fait ? '#f1fbf8' : '#fff', color: KIT.txt, fontFamily: 'inherit', cursor: 'pointer' }}>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.3, color: couleur }}>{titre}</span>
        {texte && <span style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{texte}</span>}
        {pied && <span style={{ fontSize: 13, color: '#475569', fontWeight: 700, marginTop: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 8px' }}>{pied}</span>}
      </span>
      {vignette}
      <span aria-hidden="true" style={{ flex: 'none', color: '#64748b', fontSize: 22, lineHeight: 1 }}>›</span>
    </button>);
}
// Vignette d'avancement (anneau « faits / total ») : même cadre teinté que les illustrations des types
export function VignetteAvancement({ faits, total, couleur }) {
  const r = 26, c = 2 * Math.PI * r, part = total ? faits / total : 0;
  return (
    <span className="pc-ill" aria-hidden="true" style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, background: `${couleur}14`, border: `1px solid ${couleur}26` }}>
      <svg viewBox="0 0 64 64" width="56" height="56" focusable="false">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#fff" strokeWidth="8" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={couleur} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${c * part} ${c}`} transform="rotate(-90 32 32)" opacity={part ? 1 : 0} />
        <text x="32" y="37" textAnchor="middle" fontSize="15" fontWeight="800" fill="#334155" fontFamily="inherit">{faits}/{total}</text>
      </svg>
    </span>);
}

// ── Écran 1 : les types d'exercices (un sommaire : une ligne par type, sans décor) ──
function EcranTypes({ couleur, types, items, prog, choisir }) {
  // Le niveau et l'enseignement choisis dans « Je m'entraîne » limitent les types et les nombres affichés (un TSTL ne voit pas les exercices de 2GT)
  const m = contexteMemorise();
  const dansContexte = (t, its) => (m.niv && t.filtre === 'niveau' ? filtrer(its, { type: t.id, niv: m.niv, ens: m.ens }) : its);
  const brut = types.map(t => ({ t, its: itemsDuType(items, t.id) })).filter(x => x.its.length);
  const filtre = brut.map(x => ({ ...x, its: dansContexte(x.t, x.its) })).filter(x => x.its.length);   // les types sans « filtre » (conversions, calculatrice…) valent pour tous les niveaux
  const lignes = filtre.length ? filtre : brut;
  const nomCtx = m.niv && filtre.length ? [niveauLabel(m.niv), (ENSEIGNEMENTS[m.niv] || []).find(e => e.key === m.ens)?.label].filter(Boolean).join(' · ') : '';
  return (
    <div style={{ maxWidth: 760 }}>
      {nomCtx && <p data-contexte style={{ margin: '0 0 8px', fontSize: 13.5, color: KIT.txt2 }}>Exercices pour : <b style={{ color: KIT.txt }}>{nomCtx}</b> (tu peux changer à l’étape suivante).</p>}
    <div role="list" style={{ border: `1px solid ${KIT.bord}`, borderRadius: 8, background: '#fff', overflow: 'hidden' }}>
      <style>{CSS_LIGNES}</style>
      {lignes.map(({ t, its }, k) => {
        const faits = its.filter(i => prog[i.cle]).length;
        return (
          <button key={t.id} role="listitem" type="button" data-type={t.id} className="pc-ligne" onClick={() => choisir(t, its)}
            style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', boxSizing: 'border-box', padding: '14px 16px', minHeight: 100, textAlign: 'left', border: 'none', borderTop: k ? `1px solid ${KIT.bord}` : 'none', background: '#fff', color: KIT.txt, fontFamily: 'inherit', cursor: 'pointer' }}>
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.3, color: couleur }}>{t.nom}</span>
              <span style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{t.but}</span>
              <span style={{ fontSize: 13, color: '#475569', fontWeight: 700, marginTop: 2 }}>
                {its.length} exercice{its.length > 1 ? 's' : ''}{faits > 0 && <span style={{ fontWeight: 600 }}> · {faits} fait{faits > 1 ? 's' : ''}</span>}
              </span>
            </span>
            <IllustrationType id={t.id} couleur={couleur} />
            <span aria-hidden="true" style={{ flex: 'none', color: '#64748b', fontSize: 22, lineHeight: 1 }}>›</span>
          </button>);
      })}
    </div></div>);
}

// ── Liste d'exercices (éventuellement groupée par chapitre) ──
function LigneExo({ it, fait, ouvrir, couleur }) {
  return (
    <button type="button" data-exo={it.id} onClick={() => ouvrir(it)} className="pc-ligne" style={{ ...carte(false, couleur), minHeight: 52, border: `1px solid ${KIT.bord}`, background: fait ? '#f1fbf8' : '#fff' }}>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.35 }}>{it.titre}</span>
        {it.detail && <span style={{ fontSize: 12.5, color: KIT.txt2, lineHeight: 1.4 }}>{it.detail}</span>}
      </span>
      {fait && <span role="img" aria-label="Déjà travaillé" style={{ flex: 'none', color: '#1f9d6b', fontWeight: 800, fontSize: 18 }}>✓</span>}
    </button>);
}
// ── Parcours en étapes d'un chapitre (items portant etape 1, 2 ou 3) ──
function LigneEtape({ it, fait, ouvrir, couleur, debut }) {
  return (
    <button type="button" data-exo={it.id} onClick={() => ouvrir(it)} className="pc-ligne" style={{ ...carte(false, couleur), minHeight: 56, border: `1px solid ${debut ? couleur : KIT.bord}`, background: fait ? '#f1fbf8' : '#fff' }}>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {debut && <span data-commence-ici style={{ fontSize: 12, fontWeight: 800, color: couleur, textTransform: 'uppercase', letterSpacing: 0.4 }}>Commence ici</span>}
        <span style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.35 }}><Indices t={it.phrase || it.detail || it.titre} /></span>
        <span style={{ fontSize: 12.5, color: KIT.txt2 }}>{it.titre}<CodeExo cle={it.cle} /></span>
      </span>
      {fait && <span role="img" aria-label="Réussi" style={{ flex: 'none', color: '#1f9d6b', fontWeight: 800, fontSize: 18 }}>✓</span>}
    </button>);
}
function ParcoursEtapes({ liste, prog, ouvrir, couleur }) {
  const avec = liste.filter(i => i.etape).sort((a, b) => rangParcours(a.id) - rangParcours(b.id)), reste = liste.filter(i => !i.etape);
  const premier = avec.find(i => !prog[i.cle]);
  return (
    <div data-parcours-etapes style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {ETAPES.map(e => {
        const its = avec.filter(i => i.etape === e.n);
        if (!its.length) {
          // étape sans exercice dans ce chapitre : on le dit, pour que la numérotation ne paraisse pas sauter
          if (!avec.some(i => i.etape > e.n)) return null;
          return (
            <section key={e.n} aria-label={e.nom} data-etape-vide>
              <h3 style={{ margin: '14px 0 2px', fontSize: 16, fontWeight: 800, color: KIT.txt, display: 'flex', gap: 8, alignItems: 'baseline' }}><span style={{ color: couleur }}>Étape {e.n}</span><span>{e.nom}</span></h3>
              <p style={{ margin: '0 0 8px', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{e.n === 2 ? 'Pas d’exercice séparé dans ce chapitre : les conversions d’unités sont incluses dans l’étape suivante. Pour t’entraîner seulement sur les conversions, ouvre « Pour t’aider à calculer » plus bas.' : 'Pas d’exercice séparé pour cette étape dans ce chapitre.'}</p>
            </section>);
        }
        return (
          <section key={e.n} aria-label={e.nom}>
            <h3 style={{ margin: '14px 0 2px', fontSize: 16, fontWeight: 800, color: KIT.txt, display: 'flex', gap: 8, alignItems: 'baseline' }}><span style={{ color: couleur }}>Étape {e.n}</span><span>{e.nom}</span></h3>
            <p style={{ margin: '0 0 8px', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{e.sous}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{its.map(it => <LigneEtape key={it.id} it={it} fait={!!prog[it.cle]} ouvrir={ouvrir} couleur={couleur} debut={premier === it} />)}</div>
          </section>);
      })}
      {reste.length > 0 &&
        <details data-pour-sentrainer style={{ marginTop: 10 }}>
          <summary style={{ cursor: 'pointer', fontSize: 14.5, fontWeight: 800, color: KIT.txt, minHeight: 44, display: 'flex', alignItems: 'center' }}>Pour s’entraîner encore ({reste.length})</summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{reste.map(it => <LigneExo key={it.id} it={it} fait={!!prog[it.cle]} ouvrir={ouvrir} couleur={couleur} />)}</div>
        </details>}
    </div>);
}
function ListeExos({ liste, prog, ouvrir, couleur, groupes, chapChoisi }) {
  if (!liste.length) return <div style={{ fontSize: 14, color: KIT.txt2 }}>Aucun exercice de ce type pour cette sélection.</div>;
  // Un chapitre est choisi : ses exercices d'abord, les autres chapitres (rien n'est supprimé) sous un titre replié
  if (groupes && chapChoisi && groupes.some(g => g.cle === chapChoisi) && groupes.some(g => g.cle !== chapChoisi)) {
    const autres = groupes.filter(g => g.cle !== chapChoisi);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {groupes.find(g => g.cle === chapChoisi).items.some(i => i.etape)
          ? <ParcoursEtapes liste={groupes.find(g => g.cle === chapChoisi).items} prog={prog} ouvrir={ouvrir} couleur={couleur} />
          : <ListeExos liste={liste} prog={prog} ouvrir={ouvrir} couleur={couleur} groupes={groupes.filter(g => g.cle === chapChoisi)} />}
        <details data-autres-chapitres>
          <summary style={{ cursor: 'pointer', fontSize: 14.5, fontWeight: 800, color: KIT.txt, minHeight: 44, display: 'flex', alignItems: 'center' }}>Autres chapitres ({autres.length})</summary>
          <ListeExos liste={liste} prog={prog} ouvrir={ouvrir} couleur={couleur} groupes={autres} />
        </details>
      </div>);
  }
  if (chapChoisi && groupes && groupes.length === 1 && groupes[0].cle === chapChoisi && groupes[0].items.some(i => i.etape)) return <ParcoursEtapes liste={groupes[0].items} prog={prog} ouvrir={ouvrir} couleur={couleur} />;
  if (!groupes) return <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{liste.map(it => <LigneExo key={it.id} it={it} fait={!!prog[it.cle]} ouvrir={ouvrir} couleur={couleur} />)}</div>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {groupes.map(g => (
        <section key={g.cle} aria-label={g.titre}>
          <h3 style={{ margin: '0 0 6px', fontSize: 14.5, fontWeight: 800, color: KIT.txt }}>{g.titre}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{g.items.map(it => <LigneExo key={it.id} it={it} fait={!!prog[it.cle]} ouvrir={ouvrir} couleur={couleur} />)}</div>
        </section>))}
    </div>);
}

// Regroupement par chapitre : un exercice figure sous chacun de ses chapitres (dans le niveau et l'enseignement demandés s'il y en a)
function regrouper(liste, chapitres, niv, ens) {
  return chapitres.filter(c => (!niv || c.niveau === niv) && (!ens || enseignementDe(c) === ens)).map(c => ({
    cle: c.id, titre: niv ? nomChapitre(c) : `${niveauLabel(c.niveau)} · ${nomChapitre(c)}`, items: liste.filter(i => i.chapitres.includes(c.id)),
  })).filter(g => g.items.length);
}

// Titre d'une étape : bien visible, numéroté (« 1. Ton niveau »), avec une mention discrète « facultatif »
function Etape({ n, titre, facultatif, couleur }) {
  return (
    <h3 style={{ margin: '24px 0 10px', padding: '0 0 5px', fontSize: 17, fontWeight: 800, color: KIT.txt, borderBottom: `3px solid ${couleur}`, display: 'flex', alignItems: 'baseline', gap: 8 }}>
      {n != null && <span style={{ color: couleur }}>{n}.</span>}<span>{titre}</span>
      {facultatif && <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>(facultatif)</span>}
    </h3>);
}

// Un champ de choix : titre numéroté, puis une liste déroulante (plus compacte que des rangées de boutons, et native sur téléphone)
function ChampListe({ n, titre, facultatif, couleur, value, onChange, children, ...donnees }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, display: 'flex', alignItems: 'baseline', gap: 6, paddingBottom: 4, borderBottom: `3px solid ${couleur}` }}>
        {n != null && <span style={{ color: couleur }}>{n}.</span>}<span>{titre}</span>
        {facultatif && <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>(facultatif)</span>}
      </span>
      <select value={value || ''} onChange={e => onChange(e.target.value)} style={STYLE_SELECT} {...donnees}>{children}</select>
    </label>);
}

// ── Écran 2 bis : un type à menu déroulant (« Convertir des unités ») : type de conversion, puis grandeur, puis exercice ──
const STYLE_SELECT = { width: '100%', boxSizing: 'border-box', minHeight: 50, padding: '0 12px', fontSize: 15, fontWeight: 700, fontFamily: 'inherit', color: KIT.txt, background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 8 };
const libelle = n => (n.ex ? `${n.nom} (${n.ex})` : n.nom);
function EcranMenu({ couleur, type, items, chapitres, prog, sel, setSel, ouvrir }) {
  const chemin = cheminMenu(type.menu, sel.st), haut = chemin[0] || null, bas = chemin[1] || null;
  const liste = sel.st ? itemsDuNoeud(items, type.id, type.menu, sel.st) : [];
  const noeud = bas || haut, parChapitre = !!(noeud && noeud.parChapitre);   // rubrique dont les exercices sont rangés par niveau et chapitre
  const groupes = haut && haut.sous && !bas ? haut.sous.map(f => ({ cle: f.id, titre: f.nom, items: liste.filter(i => i.theme === f.id) })).filter(g => g.items.length)
    : parChapitre ? regrouper(liste, chapitres, '', '') : null;
  const choisir = st => setSel({ ...sel, st, ex: '' });
  return (
    <div style={{ maxWidth: 760 }}>
      <style>{CSS_LIGNES}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'space-between' }}>
        <p style={{ margin: '0 0 6px', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>{type.but}</p>
        <IllustrationType id={type.id} couleur={couleur} className="pc-ill-petit" />
      </div>
      <Etape n={1} titre="Quel type de conversion ?" couleur={couleur} />
      <select aria-label="Type de conversion" data-menu-type value={haut ? haut.id : ''} onChange={e => choisir(e.target.value)} style={STYLE_SELECT}>
        <option value="">Choisis un type de conversion…</option>
        {type.menu.map(n => <option key={n.id} value={n.id}>{libelle(n)}</option>)}
      </select>
      {haut && haut.sous && <>
        <Etape n={2} titre="Quelle grandeur ?" couleur={couleur} />
        <select aria-label="Grandeur" data-menu-grandeur value={bas ? bas.id : haut.id} onChange={e => choisir(e.target.value)} style={STYLE_SELECT}>
          <option value={haut.id}>Toutes les grandeurs</option>
          {haut.sous.map(n => <option key={n.id} value={n.id}>{libelle(n)}</option>)}
        </select></>}
      {haut && <>
        <Etape n={haut.sous ? 3 : 2} titre="Ton exercice" couleur={couleur} />
        {parChapitre && <p style={{ margin: '-4px 0 10px', fontSize: 13.5, color: KIT.txt2 }}>Ces calculs sont rangés par niveau et par chapitre : repère le tien.</p>}
        <ListeExos liste={liste} prog={prog} ouvrir={ouvrir} couleur={couleur} groupes={groupes} /></>}
    </div>);
}

// ── Écran 2 : un type choisi ──
function EcranType({ couleur, type, items, chapitres, prog, sel, setSel, ouvrir, listeDuChapitre }) {
  if (type.menu) return <EcranMenu couleur={couleur} type={type} items={items} chapitres={chapitres} prog={prog} sel={sel} setSel={setSel} ouvrir={ouvrir} />;
  const parNiveau = type.filtre === 'niveau';
  // listeDuChapitre (REA « Isoler une grandeur », « Effectuer un calcul ») : un chapitre choisi montre EXACTEMENT la liste des 3 étapes de la page du chapitre
  // (même exercices, même nombre, même « Commence ici »), et non les seuls exercices de ce type
  const parChapitreCommun = !!(listeDuChapitre && parNiveau);
  const chapExos = sel.ch ? (parChapitreCommun ? listeDuChapitre(sel.ch) : filtrer(items, { type: type.id, niv: sel.niv, ens: sel.ens, ch: sel.ch })) : [];
  const liste = parChapitreCommun && sel.ch ? chapExos : filtrer(items, sel);
  const niveaux = parNiveau ? niveauxDuType(items, type.id) : [];
  const enss = parNiveau && sel.niv ? enseignementsDuNiveauType(items, type.id, sel.niv) : [];
  const chs = parNiveau && sel.niv ? chapitresDuNiveauType(items, type.id, sel.niv, sel.ens).map(x => (parChapitreCommun ? { ...x, n: listeDuChapitre(x.chap.id).length } : x)) : [];
  const groupes = parChapitreCommun && sel.ch ? [{ cle: sel.ch, titre: nomChapitre(chapitres.find(c => c.id === sel.ch) || { label: '' }), items: chapExos }] : parNiveau ? regrouper(liste, chapitres, sel.niv, sel.ens) : null;
  const themes = sel.ch ? sousThemesDe(sel.ch).map(st => ({ st, its: chapExos.filter(i => dansSousTheme(i.cle, st)) })).filter(x => x.its.length) : [];
  const attendThemeChoix = themes.length > 0 && !sel.st && !chapExos.some(i => i.etape);   // chapitre rangé en thèmes : on fait choisir le thème avant d'afficher des exercices
  const attendSansTheme = chapExos.some(i => i.etape);   // chapitre au parcours en étapes : pas de choix de thème
  let k = 0;   // numéro d'étape : les étapes affichées se suivent (l'enseignement n'existe que pour certains niveaux)
  return (
    <div style={{ maxWidth: 760 }}>
      <style>{CSS_LIGNES}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'space-between' }}>
        <p style={{ margin: '0 0 6px', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>{type.but}</p>
        <IllustrationType id={type.id} couleur={couleur} className="pc-ill-petit" />
      </div>
      {parNiveau && <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px 20px', margin: '18px 0 6px' }}>
          <ChampListe n={++k} titre="Ton niveau" couleur={couleur} data-champ="niveau" value={sel.niv}
            onChange={v => setSel({ ...sel, niv: v, ens: '', ch: '', st: '', ex: '' })}>
            <option value="">Tous les niveaux</option>
            {niveaux.map(n => <option key={n.key} value={n.key}>{n.label} · {n.n}</option>)}
          </ChampListe>
          {sel.niv && enss.length > 1 &&
            <ChampListe n={++k} titre="Ton enseignement" facultatif couleur={couleur} data-champ="enseignement" value={sel.ens}
              onChange={v => setSel({ ...sel, ens: v, ch: '', st: '', ex: '' })}>
              <option value="">Tous</option>
              {enss.map(e => <option key={e.key} value={e.key}>{e.label} · {e.n}</option>)}
            </ChampListe>}
          {sel.niv &&
            <ChampListe n={++k} titre="Ton chapitre" facultatif couleur={couleur} data-champ="chapitre" value={sel.ch}
              onChange={v => { const chap = chs.find(x => x.chap.id === v)?.chap; setSel({ ...sel, ens: (chap && enseignementDe(chap)) || sel.ens, ch: v, st: '', ex: '' }); }}>
              <option value="">Tous les chapitres · {filtrer(items, { type: type.id, niv: sel.niv, ens: sel.ens }).length}</option>
              {chs.map(({ chap, n }) => <option key={chap.id} value={chap.id}>{nomChapitre(chap)} · {n}</option>)}
            </ChampListe>}
          {sel.ch && themes.length > 0 && !attendSansTheme &&
            <ChampListe n={++k} titre="Ton thème" couleur={couleur} data-champ="theme" value={sel.st}
              onChange={v => setSel({ ...sel, st: v, ex: '' })}>
              <option value="">Choisis un thème…</option>
              {themes.map(({ st, its }) => <option key={st.id} value={st.id}>{st.nom} · {its.length} exercice{its.length > 1 ? 's' : ''}</option>)}
              <option value="tous">Tous les thèmes · {chapExos.length}</option>
            </ChampListe>}
          {type.difficulte &&
            <ChampListe n={sel.niv ? ++k : null} titre="La difficulté" facultatif couleur={couleur} data-champ="difficulte" value={sel.dif}
              onChange={v => setSel({ ...sel, dif: v, ex: '' })}>
              <option value="">Toutes</option>
              {difficultesDuType(items, sel, type).filter(d => d.n > 0).map(d => <option key={d.dif} value={d.dif}>{'★'.repeat(Number(d.dif))} {type.difficulte[d.dif]} · {d.n}</option>)}
            </ChampListe>}
        </div>
        {sel.ch && sel.st && sel.st !== 'tous' && themes.find(x => x.st.id === sel.st) &&
          <p style={{ margin: '8px 0 0', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{themes.find(x => x.st.id === sel.st).st.capacite}</p>}
        {!attendThemeChoix && <>
          <Etape n={sel.niv ? ++k : null} titre={sel.niv ? 'Ton exercice' : 'Les exercices'} couleur={couleur} />
          <div style={{ margin: '-4px 0 10px', fontSize: 13.5, color: KIT.txt2 }}>{liste.length} exercice{liste.length > 1 ? 's' : ''}</div></>}
      </>}
      {!attendThemeChoix && <ListeExos liste={liste} prog={prog} ouvrir={ouvrir} couleur={couleur} groupes={groupes} chapChoisi={sel.ch} />}
    </div>);
}

// ── Composant public : tout l'avant-exercice ──
//  sel / setSel : sélection courante ; items : exercices rangés (realiserParcours.construireItems) ; ouvrir(it) : ouvre l'exercice
export function ParcoursCompetence({ code, titre, intro, couleur, types, items, chapitres, prog, sel, setSel, ouvrir, listeDuChapitre }) {
  const type = types.find(t => t.id === sel.type);
  const choisirType = (t, its) => {
    if (its.length === 1 && !t.filtre) ouvrir(its[0], { ...SEL_VIDE, type: t.id });      // un seul exercice : inutile de faire choisir
    else {
      // le niveau et l'enseignement choisis dans « Je m'entraîne » sont repris : l'élève n'a plus qu'à choisir son chapitre
      const m = contexteMemorise(), ok = t.filtre === 'niveau' && m.niv && niveauxDuType(items, t.id).some(n => n.key === m.niv);
      const ensOk = ok && m.ens && enseignementsDuNiveauType(items, t.id, m.niv).some(e => e.key === m.ens);
      setSel({ ...SEL_VIDE, type: t.id, niv: ok ? m.niv : '', ens: ensOk ? m.ens : '' });
    }
  };
  return (
    <div>
      {type && <FilAriane code={code} couleur={couleur} types={types} chapitres={chapitres} sel={sel} setSel={setSel} />}
      <h2 style={{ margin: '0 0 6px', fontSize: 20, color: KIT.txt, fontWeight: 800 }}>{type ? type.nom : titre}</h2>
      {!type && <p style={{ margin: '0 0 12px', fontSize: 14, color: KIT.txt2, lineHeight: 1.55 }}>{intro}</p>}
      {type
        ? <EcranType couleur={couleur} type={type} items={items} chapitres={chapitres} prog={prog} sel={sel} setSel={setSel} ouvrir={it => ouvrir(it, sel)} listeDuChapitre={listeDuChapitre} />
        : <EcranTypes couleur={couleur} types={types} items={items} prog={prog} choisir={choisirType} />}
    </div>);
}
