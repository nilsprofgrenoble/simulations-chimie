import { Papier, tirage } from '../papier';
import CodeExo from '../CodeExo';
import { TrousEtape, ChronoEtape, trousOk, chronoOk } from './EtapesDsReg';
import { useMemo, useState, useContext } from "react";
import { KIT, styleBouton, stylePetitBouton, styleBoite, ORANGE_GUIDE, ARetenir, avecIndices, attrTest } from "../commun";
import { useSuivi } from "../suivi";
import { Pic } from "../Pictos";
import { mel, champOk, diagChamp } from "./AtelierSituationsBanque";
import { Visuel, EnonceLisible } from "./SchemasC1";
import LegendeHorizontale from "./LegendeHorizontale";
import { MontageEtape, LegendeMontageEtape } from "./MontageExo";
import { verifier as verifierMontage, referenceMontage, bilanLegende, NIVEAUX, NIVEAU_DEFAUT } from "./montageExo";

const CLE_NIVEAU = 'paillasse-niveau-montage';
// niveau imposé par un devoir : lien d'un devoir de TP (?nivm=) ou bouton « Y aller » d'un devoir (mémorisé pour l'onglet), pour CET exercice seulement
const lireImpose = id => {
  try {
    const u = new URLSearchParams(window.location.search);
    if (u.get('ex') !== id) return null;
    const n = u.get('nivm'); if (NIVEAUX.some(x => x[0] === n)) return n;
    const m = JSON.parse(window.sessionStorage.getItem('paillasse-niveau-impose') || 'null');
    return u.get('devoir') === '1' && m && m.ex === id && Date.now() - m.t < 12 * 3600e3 && NIVEAUX.some(x => x[0] === m.niveau) ? m.niveau : null;
  } catch { return null; }
};
const lireNiveau = () => { try { const v = window.localStorage.getItem(CLE_NIVEAU); return NIVEAUX.some(n => n[0] === v) ? v : NIVEAU_DEFAUT; } catch { return NIVEAU_DEFAUT; } };

// ====================================================
//  « COMPRENDRE UNE SITUATION » : exercices à étapes (QCM et saisies), affichés dans l'atelier S'APP (sim 34)
// ====================================================
// La banque est dans AtelierSituationsBanque.js. Une étape corrigée juste (ou dont la correction a été demandée) ouvre la suivante.

const VERT = '#15803d', ROUGE = '#b91c1c';
const NB = ' ';
const T = s => (typeof s === 'string'
  ? avecIndices(s.replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NB}`).replace(/(\d) (?=[A-Za-zµ°%€Ωθ²³]|h\b)/g, `$1${NB}`).replace(/ ([:;?!])/g, `${NB}$1`))
  : s);
const Verdict = ({ ok, children }) => <div role="status" style={{ fontSize: 14, marginTop: 8, fontWeight: 700, color: ok ? VERT : ROUGE }}>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}{children}</div>;
const Expl = ({ ok, children }) => <div style={{ fontSize: 13.5, marginTop: 3, marginLeft: 4, color: ok == null ? KIT.txt : ok ? '#166534' : '#991b1b', lineHeight: 1.5 }}>{children}</div>;
const choix = etat => ({
  ...styleBouton(etat === 'sel', '#0ea5e9'), textAlign: 'left', padding: '6px 10px', fontWeight: 600, lineHeight: 1.45,
  ...(etat === 'bon' ? { background: '#dcfce7', borderColor: VERT, color: '#14532d' } : {}),
  ...(etat === 'faux' ? { background: '#fee2e2', borderColor: ROUGE, color: '#7f1d1d' } : {}),
  ...(etat === 'manque' ? { background: 'white', border: `2px dashed ${ORANGE_GUIDE}`, color: KIT.txt } : {}),
});

// S’APP : le schéma reprend les données, il ne s’affiche qu’à la demande
function SchemaIndice({ schema }) {
  const [vu, setVu] = useState(false);
  return (
    <div style={{ margin: '8px 0' }}>
      {vu ? <Visuel schema={schema}/>
        : <button type="button" data-indice-schema onClick={() => setVu(true)} style={stylePetitBouton(false)}><Pic n="bulb"/>Indice : voir un schéma de la situation</button>}
    </div>);
}

export function SituationCarte({ def }) {
  const [graine, setGraine] = useState(0);
  const papier = useContext(Papier);
  const [impose] = useState(() => (def.montage ? lireImpose(def.id) : null));
  const [niveauLibre, setNiveau] = useState(lireNiveau);
  const niveau = impose || niveauLibre;
  const exBase = useMemo(() => {
    const tirer = () => {
      const c = def.construire();
      return { ...c, perms: c.etapes.map(e => (e.type === 'saisie' || e.type === 'montage' || e.type === 'legendeMontage' || e.type === 'trous' || e.type === 'chrono' ? null : e.type === 'legende' ? mel(e.termes.map((_, i) => i)) : mel(e.o.map((_, i) => i)))) };
    };
    return graine ? tirer() : tirage(`34:${def.id}`, papier, tirer);   // mêmes valeurs et même ordre sur papier et à l’écran
  }, [def, graine, papier]);       // eslint-disable-line react-hooks/exhaustive-deps
  // niveau de difficulté : réserve et règles de chaque étape « montage » (facile, intermédiaire ou expert)
  const ex = useMemo(() => ({ ...exBase, etapes: exBase.etapes.map(st => (st.type === 'montage' && st.niveaux ? { ...st, ...st.niveaux[niveau] } : st)) }), [exBase, niveau]);
  const [rep, setRep] = useState({});       // QCM : indice de l'option choisie ; saisie : { champ: texte }
  const [chk, setChk] = useState({});       // étapes corrigées
  const [vu, setVu] = useState({});         // corrections demandées
  const [etp, setEtp] = useState(papier ? 99 : 0);
  const [indice, setIndice] = useState({});
  const [dernier, setDernier] = useState({});   // montages : dernier retour de vérification { ok, n, id, niveau, cibles }
  const [paliers, setPaliers] = useState({});
  const [enRoute, setEnRoute] = useState({});   // montages : animation de mise en route en cours   // montages : niveau d'indice atteint par règle
  const nouveau = () => { try { document.activeElement?.blur?.(); } catch { /* sans effet */ } setGraine(g => g + 1); setRep({}); setChk({}); setVu({}); setEtp(0); setIndice({}); setDernier({}); setPaliers({}); };
  // montage sur lequel porte une étape de légende : celui de l'élève s'il est juste, sinon le montage de référence
  const montageDe = e => { const src = ex.etapes.find(x => x.id === e.source), pcs = (rep[src.id] || {}).pieces; return pcs && verifierMontage(src.regles, pcs).ok ? pcs : referenceMontage(src); };

  const tous = Object.assign({}, ...Object.values(rep).filter(v => v && typeof v === 'object'));   // toutes les saisies (une étape peut s'appuyer sur la précédente)
  const ok = (e) => (e.type === 'montage' ? verifierMontage(e.regles, (rep[e.id] || {}).pieces).ok
    : e.type === 'legendeMontage' ? bilanLegende(e, montageDe(e), rep[e.id]).ok
    : e.type === 'trous' ? trousOk(e, rep[e.id])
    : e.type === 'chrono' ? chronoOk(e, rep[e.id])
    : e.type === 'saisie'
    ? e.champs.every(c => champOk(c, tous))
    : e.type === 'legende'
      ? e.zones.every(z => (rep[e.id] || {})[z.id] === z.bonne)
      : rep[e.id] != null && e.o[rep[e.id]][1]);
  const reussi = ex.etapes.every((e, i) => chk[e.id] && ok(e, i));
  const suivi = useSuivi(`34:${def.id}`, reussi);
  const corriger = (e, i, vue = false) => {
    if (vue) suivi.vue(); else suivi.etape(ok(e, i));
    if (e.type === 'montage' && !vue) {
      const r = verifierMontage(e.regles, (rep[e.id] || {}).pieces);
      const t = ((dernier[e.id] || {}).t || 0) + 1;   // numéro de l'essai : relance l'animation de mise en route
      if (r.ok) setDernier(d => ({ ...d, [e.id]: { ok: true, t } }));
      else if (r.premier) {
        const niv = Math.min(2, ((paliers[e.id] || {})[r.premier.id] ?? -1) + 1);
        setPaliers(p => ({ ...p, [e.id]: { ...(p[e.id] || {}), [r.premier.id]: niv } }));
        setDernier(d => ({ ...d, [e.id]: { ok: false, n: r.echecs.length, id: r.premier.id, niveau: niv, cibles: r.premier.cibles, t } }));
      } else setDernier(d => ({ ...d, [e.id]: { ok: false, n: 0, id: null, niveau: 0, t } }));
    }
    setChk(c => ({ ...c, [e.id]: true }));
  };
  const changerNiveau = (e, n) => {
    if (n === niveau) return;
    if ((rep[e.id] || {}).pieces?.length && !window.confirm('Changer de niveau vide la paillasse. Continuer ?')) return;
    try { window.localStorage.setItem(CLE_NIVEAU, n); } catch { /* sans effet */ }
    setNiveau(n);
    setRep(r => ({ ...r, [e.id]: undefined })); setChk(k => ({ ...k, [e.id]: false })); setDernier(d => ({ ...d, [e.id]: undefined })); setPaliers(p => ({ ...p, [e.id]: undefined }));
  };
  const majRep = (e, v) => { setRep(r => ({ ...r, [e.id]: v })); setChk(k => ({ ...k, [e.id]: false })); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ ...styleBoite, background: 'white' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>{def.domaine} — {T(def.titre)}<CodeExo cle={`34:${def.id}`}/></div>
        <EnonceLisible it={ex} T={T}/>
        {ex.tableau && (
          <div style={{ overflowX: 'auto', marginTop: 8 }}>
            <table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
              <tbody>
                <tr>{ex.tableau.entetes.map((h, i) => <th key={i} style={{ border: `1px solid ${KIT.bord}`, padding: '3px 8px', background: '#f1f5f9' }}>{T(h)}</th>)}</tr>
                {ex.tableau.lignes.map((l, j) => <tr key={j}>{l.map((c, i) => <td key={i} style={{ border: `1px solid ${KIT.bord}`, padding: '3px 8px', textAlign: 'center', whiteSpace: i === 0 ? 'normal' : 'nowrap', fontWeight: i === 0 ? 700 : 400 }}>{T(c)}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        )}
        {ex.schemaEnIndice ? <SchemaIndice key={graine} schema={{ ...ex.schema, sansReperes: true }}/>
          : <Visuel schema={ex.schema} revele={reussi || ex.etapes.every(e => chk[e.id] && (ok(e) || vu[e.id]))}/>}
        {!def.montage && <div className="hors-papier" style={{ marginTop: 8 }}><button onClick={nouveau} style={stylePetitBouton(false)}><Pic n="puzzle"/> Nouvelle version</button></div>}
      </div>
      {ex.etapes.filter((_, i) => i <= etp).map((e, i) => {
        const bon = ok(e, i), corrigee = chk[e.id], voir = vu[e.id];
        return (
          <div key={e.id} data-etape={e.id} style={styleBoite}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Étape {i + 1} · {T(e.titre)}</div>
            <div style={{ fontSize: 14.5, marginBottom: 6 }}>{T(e.q)}</div>
            {indice[e.id] && <div style={{ fontSize: 13.5, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 6, padding: '6px 8px', marginBottom: 6 }}>{T(e.aide)}</div>}
            {e.type === 'montage' ? (
              <MontageEtape e={e} val={rep[e.id]} onChange={v => majRep(e, v)} dernier={dernier[e.id]} corrige={corrigee} voir={voir} onVerifier={() => corriger(e, i)}
                niveau={niveau} onNiveau={n => changerNiveau(e, n)} niveauBloque={!!impose || (corrigee && bon)} niveauImpose={!!impose} onCalque={() => suivi.vue()} onMarche={b => setEnRoute(x => ({ ...x, [e.id]: b }))}/>
            ) : e.type === 'legendeMontage' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <LegendeMontageEtape e={e} montage={montageDe(e)} val={rep[e.id]} onChange={v => majRep(e, v)} corrige={corrigee} voir={voir} onVerifier={() => corriger(e, i)}/>
                {corrigee && (() => { const b = bilanLegende(e, montageDe(e), rep[e.id]); return <Verdict ok={bon}>{bon ? 'Toutes les légendes sont justes.' : `${b.justes} étiquette${b.justes > 1 ? 's' : ''} sur ${b.total} bien traitée${b.justes > 1 ? 's' : ''} : les étiquettes en rouge sont à revoir (une intruse doit rester dans la liste).`}</Verdict>; })()}
                {corrigee && (bon || voir) && <Expl>{T(e.expl)}</Expl>}
              </div>
            ) : e.type === 'legende' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <LegendeHorizontale zones={e.zones} termes={e.termes} nomProcede={e.nomProcede} schema={e.schema} signaux={e.signaux} valeur={rep[e.id] || {}} corrige={corrigee} voir={voir}
                  onChange={v => { setRep(r => ({ ...r, [e.id]: v })); setChk(k => ({ ...k, [e.id]: false })); }}/>
                {corrigee && <Verdict ok={bon}>{bon ? 'Toutes les étiquettes sont à la bonne place.' : 'Au moins une étiquette est mal placée : suivez le sens des flèches.'}</Verdict>}
                {corrigee && (bon || voir) && <Expl>{T(e.expl)}</Expl>}
              </div>
            ) : e.type === 'trous' || e.type === 'chrono' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {e.type === 'trous' ? <TrousEtape e={e} val={rep[e.id]} onChange={v => majRep(e, v)} corrige={corrigee} voir={voir}/> : <ChronoEtape e={e} val={rep[e.id]} onChange={v => majRep(e, v)} corrige={corrigee} voir={voir}/>}
                {corrigee && <Verdict ok={bon}>{bon ? (e.type === 'trous' ? 'Les quatre cases sont justes.' : 'La commande est bien tracée.') : e.type === 'trous' ? 'Au moins une case est à revoir (en rouge).' : 'La commande n’est pas encore juste (en rouge : les minutes en trop). Repérez les instants où T franchit un seuil.'}</Verdict>}
                {corrigee && (bon || voir) && <Expl>{T(e.expl)}</Expl>}
              </div>
            ) : e.type === 'saisie' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {e.champs.map(c => {
                  const bonChamp = champOk(c, tous);
                  return (
                    <div key={c.id} data-champ={c.id} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14, minWidth: 200 }}>{T(c.lib)}</span>
                      <input aria-label={c.lib} inputMode="decimal" placeholder="?" value={(rep[e.id] || {})[c.id] ?? ''}
                        onChange={x => { const v = x.target.value; setRep(r => ({ ...r, [e.id]: { ...(r[e.id] || {}), [c.id]: v } })); setChk(k => ({ ...k, [e.id]: false })); }}
                        style={{ width: 90, fontSize: 14, padding: '4px 6px', borderRadius: 6, border: `1.5px solid ${KIT.bord}` }}/>
                      {c.unites
                        ? <select aria-label={`Unité : ${c.lib}`} data-unite={c.id} value={(rep[e.id] || {})[`${c.id}_u`] ?? ''}
                          onChange={x => { const v = x.target.value; setRep(r => ({ ...r, [e.id]: { ...(r[e.id] || {}), [`${c.id}_u`]: v } })); setChk(k => ({ ...k, [e.id]: false })); }}
                          style={{ fontSize: 14, padding: '4px 4px', borderRadius: 6, border: `1.5px solid ${KIT.bord}`, background: 'white' }}>
                          <option value="">unité ?</option>
                          {c.unites.map(([n]) => <option key={n} value={n}>{n}</option>)}
                        </select>
                        : <span style={{ fontSize: 14, color: KIT.txt2 }}>{T(c.u)}</span>}
                      {corrigee && <span style={{ fontWeight: 700, color: bonChamp ? VERT : ROUGE }}>{bonChamp ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
                      {corrigee && !bonChamp && voir && <span style={{ fontSize: 13, color: '#075985' }}>→ {Number(c.vrai).toLocaleString('fr-FR', { maximumFractionDigits: c.u === '' ? 0 : 2 })} {c.unites ? c.unites[0][0] : c.u}</span>}
                      {corrigee && !bonChamp && !voir && diagChamp(c, tous) && <div data-diag={c.id} style={{ flexBasis: '100%', fontSize: 13.5, color: '#991b1b', lineHeight: 1.45 }}>{T(diagChamp(c, tous))}</div>}
                    </div>);
                })}
                {corrigee && <Verdict ok={bon}>{bon ? 'Toutes les valeurs sont justes.' : 'Au moins une valeur est à revoir (relation utilisée, unité, arrondi).'}</Verdict>}
                {corrigee && (bon || voir) && <Expl>{T(e.expl)}</Expl>}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ex.perms[i].map(k => {
                  const sel = rep[e.id] === k;
                  const etat = (corrigee || voir) && sel ? (e.o[k][1] ? 'bon' : 'faux') : voir && e.o[k][1] ? 'manque' : sel ? 'sel' : null;
                  return (
                    <div key={k}>
                      <button data-ok={attrTest(e.o[k][1] ? 'true' : 'false')} onClick={() => { setRep(r => ({ ...r, [e.id]: k })); setChk(c => ({ ...c, [e.id]: false })); }} style={choix(etat)}>{T(e.o[k][0])}</button>
                      {(corrigee || voir) && (sel || (voir && e.o[k][1])) && <Expl ok={e.o[k][1]}>{T(e.o[k][2])}</Expl>}
                    </div>);
                })}
                {corrigee && <Verdict ok={bon}>{bon ? 'Exact.' : 'Pas encore : relisez l’énoncé ou demandez un indice.'}</Verdict>}
              </div>
            )}
            <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
              <button onClick={() => corriger(e, i)} disabled={!!enRoute[e.id]} style={styleBouton(true, '#16a34a')} data-corriger={e.id}>{e.type === 'montage' ? <><Pic n="play"/> Mettre en route le montage</> : '✓ Corriger'}</button>
              {corrigee && !bon && !enRoute[e.id] && (e.type === 'montage' ? true : e.type === 'legendeMontage' ? Object.keys((rep[e.id] || {}).poses || {}).length > 0 : e.type === 'saisie' || e.type === 'legende' ? Object.values(rep[e.id] || {}).some(v => v !== '' && v != null) : e.type === 'trous' || e.type === 'chrono' ? Object.values(rep[e.id] || {}).some(Boolean) : rep[e.id] != null) && <button data-voir={e.id} onClick={() => { corriger(e, i, true); setVu(v => ({ ...v, [e.id]: true })); }}
                style={{ fontSize: 12.5, background: 'none', border: 'none', color: KIT.txt2, textDecoration: 'underline', cursor: 'pointer' }}>{e.type === 'montage' ? 'voir un montage correct' : 'voir la correction'}</button>}
              {!indice[e.id] && <button onClick={() => setIndice(x => ({ ...x, [e.id]: true }))} style={stylePetitBouton(false)}><Pic n="bulb"/>Indice</button>}
              {corrigee && (bon || voir) && !enRoute[e.id] && i === etp && i < ex.etapes.length - 1 && <button onClick={() => setEtp(x => x + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Étape suivante <Pic n="play"/></button>}
            </div>
          </div>);
      })}
      {reussi && ex.retenir && <ARetenir>{ex.retenir.map((r, k) => <div key={k}>{T(r)}</div>)}</ARetenir>}
    </div>
  );
}
