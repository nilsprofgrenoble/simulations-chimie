// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — CHOIX D'UNE ESPÈCE DANS LA BIBLIOTHÈQUE
//  Bouton qui ouvre la bibliothèque : réactifs courants, récents, onglets (acides et bases, ions métalliques,
//  oxydants et réducteurs, complexants et précipitants), rayons, une ligne par couple ou par métal avec ses formes.
//  Recherche par nom (sans accents), formule (H2PO4) ou mot du laboratoire (soude, eau oxygénée…).
//  Téléphone : plein écran.
// ════════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { KIT } from "../commun";
import { trouver } from "./simTitrageCatalogue";
import { REACTIFS, reactif } from "./simChimie";
import { ONGLETS, COURANTS, NOMS_COURTS, SYNONYMES, lireRecents, noterRecent } from "./simTitrageRayons";

const ACCENT = '#0369a1';
const LISTE_RECHERCHE = REACTIFS.map(r => ({ ...r, nom: r.nom + (SYNONYMES[r.id] ? ' ' + SYNONYMES[r.id] : ''), vraiNom: r.nom }));
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080)).toLowerCase();
const ongletDe = id => (ONGLETS.find(o => o.rayons.some(r => r.groupes.some(g => g.ids.includes(id)))) || ONGLETS[0]).id;

function Forme({ id, actif, onChoix, compact }) {
  const r = reactif(id); if (!r) return null;
  return <button type="button" data-espece={id} title={r.nom} aria-label={`${r.formule}, ${r.nom}`} aria-pressed={actif} onClick={() => onChoix(id)}
    style={{ border: `1.5px solid ${actif ? ACCENT : KIT.bord}`, background: actif ? '#e0f2fe' : '#fff', borderRadius: 10, padding: compact ? '5px 9px' : '5px 9px 6px', cursor: 'pointer', textAlign: 'left', maxWidth: 230, color: KIT.txt }}>
    <b style={{ display: 'block', fontSize: 14.5 }}>{r.formule}</b>
    {(!compact || NOMS_COURTS[id]) && <span style={{ display: 'block', fontSize: 12, color: KIT.txt2, lineHeight: 1.25 }}>{compact ? NOMS_COURTS[id] : r.nom}</span>}
  </button>;
}

export default function ChoixEspece({ valeur, onChoix, etiquette }) {
  const [ouvert, setOuvert] = useState(false), [q, setQ] = useState(''), [onglet, setOnglet] = useState('ab'), [recents, setRecents] = useState([]);
  const [plein, setPlein] = useState(false);
  const e = reactif(valeur), champ = useRef(null), corps = useRef(null);
  const ouvrir = () => { setOnglet(ongletDe(valeur)); setRecents(lireRecents()); setPlein(window.innerWidth < 640); setQ(''); setOuvert(true); };
  const fermer = () => { setOuvert(false); setQ(''); };
  const choisir = id => { noterRecent(id); onChoix(id); fermer(); };
  useEffect(() => { if (ouvert && champ.current && !plein) champ.current.focus(); }, [ouvert, plein]);
  useEffect(() => { if (!ouvert) return undefined; const k = ev => { if (ev.key === 'Escape') fermer(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [ouvert]);
  const resultats = useMemo(() => {   // les correspondances exactes (formule, début du nom) d'abord
    const t = q.trim(); if (!t) return [];
    const p = plat(t), score = x => (plat(x.formule) === p ? 0 : plat(x.vraiNom).startsWith(p) || plat(x.formule).startsWith(p) ? 1 : 2);
    return trouver(t, LISTE_RECHERCHE).map((x, i) => [score(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(z => z[2]);
  }, [q]);
  const ong = ONGLETS.find(o => o.id === onglet) || ONGLETS[0];
  const allerAuRayon = i => { const el = corps.current && corps.current.querySelector(`[data-rayon="${i}"]`); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <button type="button" data-choix-espece={etiquette} aria-haspopup="dialog" aria-expanded={ouvert} onClick={ouvrir}
        style={{ width: '100%', textAlign: 'left', border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 10, padding: '8px 10px', cursor: 'pointer', fontSize: 15, color: KIT.txt, lineHeight: 1.3 }}>
        <b>{e ? e.formule : '?'}</b> <span style={{ color: KIT.txt2 }}>{e ? e.nom : 'choisir'}</span> <span aria-hidden="true" style={{ float: 'right', color: '#94a3b8' }}>▾</span>
      </button>
      {ouvert && <div data-bibliotheque="1" onClick={ev => { if (ev.target === ev.currentTarget) fermer(); }}
        style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: plein ? 'stretch' : 'center', justifyContent: 'center' }}>
        <div role="dialog" aria-modal="true" aria-label={`Bibliothèque : choisir ${etiquette}`}
          style={{ background: '#fff', width: plein ? '100%' : 'min(780px, 94vw)', height: plein ? '100%' : 'min(84vh, 760px)', borderRadius: plein ? 0 : 16, boxShadow: '0 20px 50px rgba(15,23,42,.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* en-tête */}
          <div style={{ padding: '12px 14px 8px', borderBottom: `1px solid ${KIT.bord}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <h3 style={{ margin: 0, flex: 1, fontSize: 17, color: KIT.txt }}>Bibliothèque : {etiquette}</h3>
              <button type="button" onClick={fermer} aria-label="Fermer la bibliothèque" style={{ border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 10, padding: '6px 12px', cursor: 'pointer', fontSize: 15 }}>✕ Fermer</button>
            </div>
            <input ref={champ} value={q} onChange={ev => setQ(ev.target.value)} placeholder="Chercher : soude, phosphate, H2PO4, EDTA, sel de Mohr…" aria-label="Chercher une espèce" data-recherche="1"
              onKeyDown={ev => { if (ev.key === 'Enter' && resultats[0]) choisir(resultats[0].id); }}
              style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: 10, border: `1.5px solid ${KIT.bord}`, fontSize: 16 }}/>
            {!q.trim() && <div role="tablist" aria-label="Rayons de la bibliothèque" style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', paddingBottom: 2 }}>
              {ONGLETS.map(o => <button key={o.id} type="button" role="tab" aria-selected={onglet === o.id} data-onglet={o.id} onClick={() => { setOnglet(o.id); if (corps.current) corps.current.scrollTop = 0; }}
                style={{ flex: '0 0 auto', border: `1.5px solid ${onglet === o.id ? ACCENT : KIT.bord}`, background: onglet === o.id ? ACCENT : '#fff', color: onglet === o.id ? '#fff' : KIT.txt, borderRadius: 999, padding: '6px 12px', cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>{o.titre}</button>)}
            </div>}
          </div>
          {/* corps */}
          <div ref={corps} style={{ flex: 1, overflowY: 'auto', padding: '10px 14px 16px' }}>
            {q.trim() ? <>
              <p style={{ margin: '0 0 6px', fontSize: 13, color: KIT.txt2 }}>{resultats.length ? `${resultats.length} résultat${resultats.length > 1 ? 's' : ''}${resultats.length > 1 ? ' (Entrée choisit le premier)' : ''}` : 'Rien trouvé. Essayez le nom sans accents, la formule (H2PO4) ou un mot du labo (soude, javel…).'}</p>
              {resultats.slice(0, 80).map(x => <button key={x.id} type="button" data-espece={x.id} onClick={() => choisir(x.id)}
                style={{ display: 'block', width: '100%', textAlign: 'left', border: 0, borderBottom: `1px solid #f1f5f9`, background: x.id === valeur ? '#e0f2fe' : 'transparent', padding: '8px 6px', cursor: 'pointer', fontSize: 15, color: KIT.txt }}>
                <b>{x.formule}</b> — {x.vraiNom} <span style={{ fontSize: 12, color: '#94a3b8' }}>· {ONGLETS.find(o => o.id === ongletDe(x.id)).titre}</span></button>)}
            </> : <>
              {onglet === 'ab' && <>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em', margin: '2px 0 6px' }}>Réactifs courants</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>{COURANTS.map(id => <Forme key={id} id={id} actif={id === valeur} onChoix={choisir} compact/>)}</div>
                {recents.length > 0 && <>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em', margin: '2px 0 6px' }}>Utilisés récemment</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>{recents.map(id => <Forme key={id} id={id} actif={id === valeur} onChoix={choisir} compact/>)}</div>
                </>}
              </>}
              {ong.rayons.length > 2 && <nav aria-label="Aller au rayon" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '0 0 8px' }}>
                {ong.rayons.map((r, i) => <button key={r.titre} type="button" onClick={() => allerAuRayon(i)} style={{ border: 0, background: '#f1f5f9', color: '#334155', borderRadius: 8, padding: '4px 9px', cursor: 'pointer', fontSize: 13 }}>{r.titre}</button>)}
              </nav>}
              {ong.rayons.map((r, i) => <section key={r.titre} data-rayon={i} style={{ marginBottom: 6 }}>
                <h4 style={{ position: 'sticky', top: -10, background: '#fff', margin: 0, padding: '8px 0 6px', fontSize: 13, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.04em', borderBottom: `1px solid ${KIT.bord}`, zIndex: 1 }}>{r.titre}</h4>
                {r.groupes.map(g => <div key={g.titre} data-groupe={g.titre} style={{ display: 'flex', flexWrap: plein ? 'wrap' : 'nowrap', gap: plein ? 4 : 10, padding: '7px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ flex: plein ? '1 1 100%' : '0 0 170px', fontSize: 14, fontWeight: 600, color: KIT.txt, paddingTop: plein ? 0 : 6 }}>{g.titre.charAt(0).toUpperCase() + g.titre.slice(1)}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1, minWidth: 0 }}>{g.ids.map(id => <Forme key={id} id={id} actif={id === valeur} onChoix={choisir}/>)}</div>
                </div>)}
              </section>)}
            </>}
          </div>
        </div>
      </div>}
    </div>);
}
