import { Papier, tirage } from '../papier';
import CodeExo from '../CodeExo';
import { useState, useContext } from "react";
import { cardStyle, KIT, styleBouton, stylePetitBouton, styleBoite, ORANGE_GUIDE, lireNombre, proche, avecIndices, indicesProfond, attrTest, BandeauRetour, BandeauCompetence, Lettre, styleQuestion, styleCarteReponse } from "../commun";
import { useSuivi } from "../suivi";
import { ENONCES, nouvelEnonce, melange, nb, DOMAINES_NOUVEAU_DEROULE } from "./AtelierDonneesBanque";
import { SITUATIONS } from "./AtelierSituationsBanque";
import { SituationCarte } from "./AtelierSituations";
import { Pic } from "../Pictos";
import { Visuel } from "./SchemasC1";

// ====================================================
//  SIM 34 — S'APP : EXTRAIRE LES DONNÉES D'UN ÉNONCÉ (compétence S'approprier)
// ====================================================
// La formule à utiliser est donnée avec l'énoncé (choisir la formule relève d'un autre atelier). Démarche travaillée :
// 1. que cherche-t-on ?  2. quelles données de l'énoncé sont utiles ?  3. à quel symbole de la formule correspond chaque donnée,
// et dans quelle unité faut-il l'écrire ?  4. que faut-il calculer avant d'appliquer la formule ?  5. que faut-il chercher qui n'est pas dans l'énoncé ?

const TOL = 0.01, TOL_DER = 0.015;


const etiquette = t => (t.sym ? `${t.quoi} (${t.sym})` : t.quoi);
const jeuxQuoi = ex => {
  const m = new Map();
  Object.values(ex.b.tokens).forEach(t => m.set(t.quoi, etiquette(t)));
  return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1], 'fr'));
};
const lignes = ex => ex.b.utiles.filter(id => ex.b.tokens[id]);
const rowOk = (ex, rep, id) => {
  const r = (rep.tab || {})[id] || {}, t = ex.b.tokens[id], x = lireNombre(r.val);
  return r.quoi === t.quoi && isFinite(x) && proche(x, t.use.val, TOL);
};
const derOk = (rep, d) => { const x = lireNombre((rep.der || {})[d.id]); return isFinite(x) && proche(x, d.val, TOL_DER); };
const selBilan = (ex, sel) => {
  const u = new Set(ex.b.utiles), bons = sel.filter(i => u.has(i)), mauvais = sel.filter(i => !u.has(i)), manques = ex.b.utiles.filter(i => !sel.includes(i));
  return { bons, mauvais, manques, ok: !mauvais.length && !manques.length };
};
// derivees : objets {id, nom, expr, val, u} = grandeurs à calculer (champ de saisie) ; chaînes = simples pistes (affichées après la réussite)
const derCalc = ex => (ex.b.derivees || []).filter(d => d && typeof d === 'object');
const derPistes = ex => (ex.b.derivees || []).filter(d => typeof d === 'string');
const stagesDe = (ex, nouveau) => (nouveau
  ? ['cherche', 'sel', 'tab', ...(derCalc(ex).length ? ['der'] : [])]
  : ['cherche', 'sel', 'tab', ...(derCalc(ex).length ? ['der'] : []), ...(ex.b.manque ? ['manque'] : [])]);
const repVide = () => ({ cherche: null, sel: [], tab: {}, der: {}, manque: null });
const propositions = (o, graine) => melange([o.bonne, ...o.faux], graine);

// Le schéma de ces énoncés reprend toutes les valeurs du texte : montré d'emblée, il dispenserait de lire l'énoncé (et de le comprendre : c'est le but de la compétence S'APP).
// Il est donc proposé comme indice, à la demande de l'élève.
function SchemaEnIndice({ schema }) {
  const [vu, setVu] = useState(false);
  return (
    <div style={{ margin: '8px 0' }}>
      {vu ? <Visuel schema={schema}/>
        : <button type="button" data-indice-schema onClick={() => setVu(true)} style={stylePetitBouton(false)}><Pic n="bulb"/>Indice : voir un schéma de la situation</button>}
    </div>);
}

// ── Énoncé avec données cliquables ──
// « 10^9 » → « 10⁹ » : vrais exposants dans les valeurs des énoncés
const SUPX = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const expo = t => typeof t === 'string' ? t.replace(/10\^(-?\d+)/g, (_, e) => '10' + e.split('').map(c => SUPX[c]).join('')) : t;
function Texte({ ex, sel, onToggle, marque, enLigne }) {
  const style = id => {
    const m = marque ? marque(id) : null, choisi = sel.includes(id);
    let fond = '#e0f2fe', bord = '1.5px dotted #38bdf8';
    if (m === 'bon') { fond = '#bbf7d0'; bord = '1.5px solid #16a34a'; }
    else if (m === 'mauvais') { fond = '#fecaca'; bord = '1.5px solid #dc2626'; }
    else if (m === 'manque') { fond = 'white'; bord = `2px dashed ${ORANGE_GUIDE}`; }
    else if (choisi) { fond = '#fde68a'; bord = `1.5px solid ${ORANGE_GUIDE}`; }
    return { font: 'inherit', color: KIT.txt, padding: '1px 5px', borderRadius: 5, background: fond, border: bord, cursor: 'pointer' };
  };
  // La question (dernière phrase du texte, finissant par « ? ») est isolée dans un encadré pour qu'on la repère d'un coup d'œil.
  const morceaux = [...ex.b.texte];
  let question = null;
  const dernier = morceaux[morceaux.length - 1];
  if (!enLigne && typeof dernier === 'string' && dernier.trim().endsWith('?')) {
    const coupes = [...dernier.matchAll(/(?<=[.!])\s+(?=[A-ZÉÈÀÂÎÔ])/g)];
    const k = coupes.length ? coupes[coupes.length - 1] : null;
    if (k) { question = dernier.slice(k.index + k[0].length).trim(); morceaux[morceaux.length - 1] = dernier.slice(0, k.index).trimEnd(); }
    else { question = dernier.trim(); morceaux.pop(); }
  }
  // Les « \n\n » du texte séparent des paragraphes.
  const paragraphes = [[]];
  morceaux.forEach(m => { if (typeof m !== 'string') { paragraphes[paragraphes.length - 1].push(m); return; } m.split('\n\n').forEach((t, i) => { if (i > 0) paragraphes.push([]); if (t) paragraphes[paragraphes.length - 1].push(t); }); });
  return (
    <div>
      {paragraphes.map((par, n) => (
        <p key={n} style={{ fontSize: 16, lineHeight: 2, color: KIT.txt, margin: '0 0 8px' }}>
          {par.map((m, i) => typeof m === 'string' ? <span key={i}>{avecIndices(expo(m).replace(/ ([?!:;])/g, '\u202f$1'))}</span> : (
            <button key={i} data-id={m.t} data-utile={ex.b.utiles.includes(m.t) ? 'true' : 'false'} aria-pressed={sel.includes(m.t)}
              onClick={() => onToggle(m.t)} style={style(m.t)}>{avecIndices(expo(ex.b.tokens[m.t].aff))}</button>
          ))}
        </p>
      ))}
      {ex.b.schema && <SchemaEnIndice schema={ex.b.schema}/>}
      {question && <div data-question style={{ marginTop: 8, fontSize: 16, fontWeight: 700, lineHeight: 1.5, color: KIT.txt, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, padding: '8px 12px' }}>{avecIndices(question)}</div>}
    </div>
  );
}

const Verdict = ({ ok, children }) => <BandeauRetour ok={ok}>{indicesProfond(children)}</BandeauRetour>;
const Correction = ({ children }) => (
  <div style={{ fontSize: 13.5, marginTop: 6, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 6, padding: '6px 8px', color: KIT.txt }}>{indicesProfond(children)}</div>
);

// Les deux types d'exercices (énoncés à données cliquables, situations à étapes) partagent la même liste de choix
// Une situation à comprendre (S'APP) : entête et navigation fournis par le parcours (AtelierSapp.jsx)
// Retour diagnostique : nomme la grandeur choisie et compare son unité à celle que demande l'énoncé (sans donner la réponse).
const uniteDe = t => { const m = /\(([^()]*)\)\s*$/.exec(t || ''); return m ? m[1].trim().replace(/^en\s+/i, '') : ''; };
function messageCherche(choisie, bonne) {
  const nom = String(choisie || '').replace(/\s*\([^()]*\)\s*$/, '');
  const uc = uniteDe(choisie), ub = uniteDe(bonne);
  if (!nom) return 'Choisissez une proposition.';
  const suite = uc && ub && uc !== ub
    ? `Cette grandeur s’exprime en ${uc}, alors que la dernière phrase de l’énoncé demande une grandeur en ${ub}.`
    : 'Son unité est la même que celle de la grandeur demandée, mais ce n’est pas la même grandeur : relisez la dernière phrase de l’énoncé.';
  return `« ${nom} » n’est pas ce que demande l’énoncé. ${suite}`;
}
export function ExerciceSituation({ id, entete, navigation }) {
  const def = SITUATIONS.find(x => x.id === id);
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      {entete}
      <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>{navigation}</div>
      <BandeauCompetence nom="S’approprier" aide="Comprendre ce que fait le système, repérer l’événement important et choisir la bonne instruction ou la bonne explication." couleur="#0369a1"/>
      <SituationCarte key={id} def={def}/>
    </div>
  );
}

// Un énoncé et l'une de ses questions (S'APP) : entête et navigation fournis par le parcours (AtelierSapp.jsx)
export function ExerciceDonnees({ id, q, entete, navigation }) {
  const choix = { id, q };
  const papier = useContext(Papier);
  const [ex, setEx] = useState(() => tirage(`34:${id}.${q}`, papier, () => nouvelEnonce(id, q)));
  const [rep, setRep] = useState(repVide);
  const [chk, setChk] = useState({});             // étapes corrigées
  const [vu, setVu] = useState({});               // corrections demandées
  const [etp, setEtp] = useState(papier ? 99 : 0);  // dernière étape ouverte
  const [indice, setIndice] = useState({});
  const [essais, setEssais] = useState({});          // nombre de corrections demandées par étape (retour détaillé à partir du 2e essai)
  const [formuleVue, setFormuleVue] = useState(false);

  const charger = (id, q) => { try { document.activeElement?.blur?.(); } catch { /* sans effet */ } setEx(nouvelEnonce(id, q)); setRep(repVide()); setChk({}); setVu({}); setEtp(0); setIndice({}); setEssais({}); setFormuleVue(false); };
  const defCourant = ENONCES.find(e => e.id === ex.id);
  const nouveau = DOMAINES_NOUVEAU_DEROULE.has(defCourant.domaine);
  const stages = stagesDe(ex, nouveau);
  const requises = nouveau ? stages.filter(k => k !== 'der') : stages;

  const okEtape = {
    cherche: rep.cherche === ex.b.cherche.bonne,
    sel: selBilan(ex, rep.sel).ok,
    tab: lignes(ex).every(id => rowOk(ex, rep, id)) && (!nouveau || !ex.b.manque || rep.manque === ex.b.manque.bonne),
    der: derCalc(ex).every(d => derOk(rep, d)),
    manque: !!ex.b.manque && rep.manque === ex.b.manque.bonne,
  };
  const toggle = id => { setChk(c => ({ ...c, sel: false })); setRep(r => ({ ...r, sel: r.sel.includes(id) ? r.sel.filter(x => x !== id) : [...r.sel, id] })); };
  const sb = selBilan(ex, rep.sel);
  const reussi = requises.every(k => chk[k] && okEtape[k]);
  const suivi = useSuivi(`34:${choix.id}.${choix.q}`, reussi);
  const corriger = (k, vue = false) => { if (vue) suivi.vue(); else { suivi.etape(okEtape[k]); setEssais(e => ({ ...e, [k]: (e[k] || 0) + 1 })); } setChk(c => ({ ...c, [k]: true })); };
  const detail = k => (essais[k] || 0) >= 2 || !!vu[k];     // couleurs et décomptes : pas au premier essai
  // Une « tentative » = une vraie réponse donnée (corriger sans rien répondre n'ouvre pas la correction)
  const aRepondu = k => (k === 'cherche' ? rep.cherche != null : k === 'sel' ? rep.sel.length > 0 : k === 'tab' ? Object.values(rep.tab || {}).some(r => r && (r.quoi || r.val)) || (nouveau && rep.manque != null) : k === 'der' ? Object.values(rep.der || {}).some(v => v !== '' && v != null) : rep.manque != null);

  const barre = (k, i) => (
    <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
      <button onClick={() => corriger(k)} style={styleBouton(true, '#16a34a')}>✓ Corriger</button>
      {chk[k] && !okEtape[k] && aRepondu(k) && <button onClick={() => { corriger(k, true); setVu(v => ({ ...v, [k]: true })); }}
        style={{ fontSize: 12.5, background: 'none', border: 'none', color: KIT.txt2, textDecoration: 'underline', cursor: 'pointer' }}>voir la correction</button>}
      {(k === 'sel' || k === 'tab') && !indice[k] && <button onClick={() => setIndice(x => ({ ...x, [k]: true }))} style={stylePetitBouton(false)}><Pic n="bulb"/>Indice</button>}
      {(okEtape[k] || vu[k]) && chk[k] && i === etp && i < stages.length - 1 && <button onClick={() => setEtp(e => e + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Étape suivante <Pic n="play"/></button>}
    </div>
  );
  const titreEtape = (n, t) => <div style={styleQuestion('#0ea5e9')}>{n}. {t}</div>;

  const blocs = {
    cherche: i => (
      <div key="cherche" style={styleBoite}>
        {titreEtape(i + 1, nouveau ? 'Que cherche-t-on, et dans quelle unité ?' : 'Que demande l’énoncé ?')}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {propositions(ex.b.cherche, ex.graine).map((o, rang) => (
            <button key={o} data-ok={attrTest(o === ex.b.cherche.bonne ? 'true' : 'false')} onClick={() => { setRep(r => ({ ...r, cherche: o })); setChk(c => ({ ...c, cherche: false })); }}
              style={{ ...styleBouton(rep.cherche === o, '#0ea5e9'), ...styleCarteReponse, fontWeight: 600 }}><Lettre i={rang}/><span>{avecIndices(o)}</span></button>
          ))}
        </div>
        {chk.cherche && <Verdict ok={okEtape.cherche}>{okEtape.cherche ? 'Oui, c’est bien la grandeur cherchée.' : avecIndices(messageCherche(rep.cherche, ex.b.cherche.bonne))}</Verdict>}
        {vu.cherche && <Correction>Réponse : {avecIndices(ex.b.cherche.bonne)}</Correction>}
        {barre('cherche', stages.indexOf('cherche'))}
      </div>),
    sel: i => (
      <div key="sel" style={styleBoite}>
        {titreEtape(i + 1, nouveau ? 'Triez : cliquez sur les données utiles pour répondre à la question' : 'Cliquez sur les données utiles pour répondre à la question')}
        <div style={{ fontSize: 13, color: KIT.txt2 }}>Cliquez dans le texte de l’énoncé (en haut) : un deuxième clic annule la sélection. {rep.sel.length} donnée{rep.sel.length > 1 ? 's' : ''} sélectionnée{rep.sel.length > 1 ? 's' : ''}.</div>
        {indice.sel && <Correction>Il y a {ex.b.utiles.length} données utiles. {nouveau ? 'Relisez la question : de quelles grandeurs a-t-on besoin pour y répondre ? Cherchez-les dans l’énoncé.' : 'Repérez dans la formule chaque grandeur dont il faut connaître la valeur, puis cherchez-la dans l’énoncé.'}</Correction>}
        {chk.sel && (
          <div>
            <Verdict ok={sb.ok}>{sb.ok ? 'Toutes les données utiles, et seulement elles.' : !detail('sel') ? 'Il y a des erreurs dans votre sélection : relisez la question et ne gardez que ce dont on a besoin pour y répondre.' : `${sb.mauvais.length ? `${sb.mauvais.length} donnée(s) inutile(s) choisie(s). ` : ''}${sb.manques.length ? `${sb.manques.length} donnée(s) utile(s) oubliée(s).` : ''}`}</Verdict>
            {detail('sel') && sb.mauvais.map(id => <div key={id} style={{ fontSize: 13.5, color: '#9a3412', marginTop: 4 }}><Pic n="ko"/><b>{avecIndices(expo(ex.b.tokens[id].aff))}</b> ({avecIndices(ex.b.tokens[id].quoi)}) : {avecIndices((ex.b.raisons || {})[id] || 'cette donnée n’intervient pas dans le calcul demandé.')}</div>)}
            {vu.sel && sb.manques.map(id => <div key={id} style={{ fontSize: 13.5, color: '#9a3412', marginTop: 4 }}><Pic n="warn"/>À ne pas oublier : <b>{avecIndices(expo(ex.b.tokens[id].aff))}</b> ({avecIndices(ex.b.tokens[id].quoi)}).</div>)}
            {detail('sel') && !vu.sel && sb.manques.length > 0 && <div style={{ fontSize: 13.5, color: '#9a3412', marginTop: 4 }}><Pic n="warn"/>Il manque encore {sb.manques.length} donnée(s) utile(s).</div>}
          </div>)}
        {barre('sel', stages.indexOf('sel'))}
      </div>),
    tab: i => {
      const noms = jeuxQuoi(ex);
      return (
        <div key="tab" style={styleBoite}>
          {titreEtape(i + 1, nouveau ? 'Traduisez : associez chaque donnée utile à la grandeur de la formule, puis écrivez sa valeur dans l’unité demandée' : 'Associez chaque donnée utile à la grandeur de la formule, puis écrivez sa valeur dans l’unité demandée')}
          {nouveau && <div data-formule="1" style={{ margin: '4px 0 8px', background: '#f1f5f9', border: `1px solid ${KIT.bord}`, borderRadius: 8, padding: '6px 10px', fontSize: 15, color: KIT.txt }}><b>Formule à utiliser :</b> {avecIndices(ex.b.solution.txt)}</div>}
          {indice.tab && <Correction>Pensez aux conversions : cm → m, mL → L, kW → W, heures → secondes, selon l’unité imposée à droite.</Correction>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {lignes(ex).map(id => {
              const t = ex.b.tokens[id], r = (rep.tab || {})[id] || {}, ok = rowOk(ex, rep, id);
              return (
                <div key={id} data-ligne={id} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <b style={{ minWidth: 110, fontSize: 14 }}>{t.aff}</b>
                  <span>→</span>
                  <select aria-label={`Grandeur de ${t.aff}`} value={r.quoi || ''} onChange={x => { const v = x.target.value; setRep(q => ({ ...q, tab: { ...q.tab, [id]: { ...q.tab[id], quoi: v } } })); setChk(c => ({ ...c, tab: false })); }}
                    style={{ fontSize: 14, padding: '4px', borderRadius: 6, border: `1.5px solid ${KIT.bord}`, maxWidth: 300 }}>
                    <option value="">— grandeur —</option>
                    {noms.map(([q, lab]) => <option key={q} value={q}>{lab}</option>)}
                  </select>
                  <input aria-label={`Valeur de ${t.aff}`} placeholder="valeur" value={r.val ?? ''} onChange={x => { const v = x.target.value; setRep(q => ({ ...q, tab: { ...q.tab, [id]: { ...q.tab[id], val: v } } })); setChk(c => ({ ...c, tab: false })); }}
                    style={{ width: 90, fontSize: 14, padding: '4px 6px', borderRadius: 6, border: `1.5px solid ${KIT.bord}` }}/>
                  <span style={{ fontSize: 14, color: KIT.txt2 }}>{t.use.u}</span>
                  {chk.tab && (okEtape.tab || detail('tab')) && <span style={{ fontWeight: 700, color: ok ? '#15803d' : '#b91c1c' }}>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
                  {chk.tab && !ok && vu.tab && <span style={{ fontSize: 13, color: '#075985' }}>→ {etiquette(t)} = {nb(t.use.val)} {t.use.u}</span>}
                </div>);
            })}
          </div>
          {lignes(ex).some(id => { const v = Math.abs(ex.b.tokens[id].use.val); return v > 0 && (v < 1e-2 || v >= 1e5); }) && (
            <div data-aide-saisie style={{ marginTop: 6, fontSize: 13, color: KIT.txt2 }}>Pour une puissance de 10, écrivez par exemple <b>1e-10</b> ou <b>1×10^-10</b> ou <b>10^-10</b> (et non « 10e-10 », qui vaut 10 × 10⁻¹⁰). Vous pouvez aussi écrire le nombre en entier : 0,0000000001.</div>)}
                    {nouveau && ex.b.manque && (
            <div data-manque style={{ marginTop: 10 }}>
              <div style={{ ...styleQuestion('#0ea5e9'), fontSize: 14.5 }}>Que faut-il encore chercher ou calculer, qui n’est pas dans l’énoncé ?</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {propositions(ex.b.manque, ex.graine + 7).map((o, rang) => (
                  <button key={o} data-ok={attrTest(o === ex.b.manque.bonne ? 'true' : 'false')} onClick={() => { setRep(r => ({ ...r, manque: o })); setChk(c => ({ ...c, tab: false })); }}
                    style={{ ...styleBouton(rep.manque === o, '#0ea5e9'), ...styleCarteReponse, fontWeight: 600 }}><Lettre i={rang}/><span>{avecIndices(o)}</span></button>
                ))}
              </div>
              {vu.tab && <Correction>{avecIndices(ex.b.manque.bonne)}. {avecIndices(ex.b.manque.expl)}</Correction>}
            </div>)}
          {chk.tab && <Verdict ok={okEtape.tab}>{okEtape.tab ? 'Toutes les lignes sont justes.' : nouveau && ex.b.manque && lignes(ex).every(id => rowOk(ex, rep, id)) ? 'Les lignes sont justes, mais il manque encore quelque chose : relisez la question avec la formule sous les yeux.' : 'Au moins une ligne est à revoir (grandeur ou valeur/unité).'}</Verdict>}
          {barre('tab', stages.indexOf('tab'))}
        </div>);
    },
    der: i => (
      <div key="der" style={styleBoite}>
        {titreEtape(i + 1, 'Calculez les grandeurs intermédiaires dont vous avez besoin')}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {derCalc(ex).map(d => {
            const ok = derOk(rep, d);
            return (
              <div key={d.id} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 14, minWidth: 220 }}>{avecIndices(d.nom)}</span>
                <input aria-label={d.nom} placeholder="?" value={(rep.der || {})[d.id] ?? ''} onChange={x => { const v = x.target.value; setRep(q => ({ ...q, der: { ...q.der, [d.id]: v } })); setChk(c => ({ ...c, der: false })); }}
                  style={{ width: 100, fontSize: 14, padding: '4px 6px', borderRadius: 6, border: `1.5px solid ${KIT.bord}` }}/>
                <span style={{ fontSize: 14, color: KIT.txt2 }}>{d.u}</span>
                {chk.der && <span style={{ fontWeight: 700, color: ok ? '#15803d' : '#b91c1c' }}>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
                {chk.der && !ok && vu.der && <span style={{ fontSize: 13, color: '#075985' }}>→ {avecIndices(d.expr)} = {nb(d.val)} {d.u}</span>}
              </div>);
          })}
        </div>
        {chk.der && <Verdict ok={okEtape.der}>{okEtape.der ? 'Les grandeurs intermédiaires sont justes.' : 'Une valeur est à revoir : attention aux unités et aux signes (une température négative !).'}</Verdict>}
        {barre('der', stages.indexOf('der'))}
      </div>),
    manque: i => (
      <div key="manque" style={styleBoite}>
        {titreEtape(i + 1, 'Que faut-il encore chercher ou calculer, qui n’est pas dans l’énoncé ?')}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {propositions(ex.b.manque, ex.graine + 7).map((o, rang) => (
            <button key={o} data-ok={attrTest(o === ex.b.manque.bonne ? 'true' : 'false')} onClick={() => { setRep(r => ({ ...r, manque: o })); setChk(c => ({ ...c, manque: false })); }}
              style={{ ...styleBouton(rep.manque === o, '#0ea5e9'), ...styleCarteReponse, fontWeight: 600 }}><Lettre i={rang}/><span>{avecIndices(o)}</span></button>
          ))}
        </div>
        {chk.manque && <Verdict ok={okEtape.manque}>{okEtape.manque ? 'Exact.' : 'Pas encore : demandez-vous ce que la formule utilisée exige et que l’énoncé ne fournit pas.'}</Verdict>}
        {vu.manque && <Correction>{avecIndices(ex.b.manque.bonne)}. {avecIndices(ex.b.manque.expl)}</Correction>}
        {barre('manque', stages.indexOf('manque'))}
      </div>),
  };

  const marqueSel = id => {
    if (!chk.sel || !detail('sel')) return null;
    const u = ex.b.utiles.includes(id), c = rep.sel.includes(id);
    if (c && u) return 'bon'; if (c && !u) return 'mauvais';
    if (!c && u && vu.sel) return 'manque';
    return null;
  };

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      {entete}
      <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        {navigation}
        <button onClick={() => charger(choix.id, choix.q)} style={stylePetitBouton(false)}><Pic n="puzzle"/> Nouvelles valeurs</button>
      </div>
      <BandeauCompetence nom="S’approprier" aide="Comprendre la question, trier les données, associer chaque donnée à la grandeur de la formule, et choisir la bonne unité." couleur="#0369a1"/>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ ...styleBoite, background: 'white' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>{defCourant.domaine} — {defCourant.titre}<CodeExo cle={`34:${choix.id}.${choix.q}`}/></div>
          <Texte ex={ex} sel={rep.sel} onToggle={toggle} marque={marqueSel} enLigne={nouveau}/>
          {(!nouveau || (formuleVue && stages.indexOf('tab') > etp)) ? (
          <div data-formule="1" style={{ marginTop: 8, background: '#f1f5f9', border: `1px solid ${KIT.bord}`, borderRadius: 8, padding: '6px 10px', fontSize: 15, color: KIT.txt }}>
              <b>Formule à utiliser :</b> {avecIndices(ex.b.solution.txt)}
            </div>
          ) : (nouveau && stages.indexOf('tab') > etp) && (
            <button type="button" data-indice-formule onClick={() => setFormuleVue(true)} style={{ ...stylePetitBouton(false), marginTop: 8 }}><Pic n="bulb"/>Indice : voir la formule à utiliser</button>
          )}
        </div>
        {stages.filter((_, i) => i <= etp).map(k => blocs[k](stages.indexOf(k)))}
        {reussi && derPistes(ex).length > 0 && (
          <div data-pistes="1" style={{ ...styleBoite, background: '#f0f9ff' }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: KIT.txt, marginBottom: 4 }}>Pour la suite : avant d’appliquer la formule, il faudra calculer</div>
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt }}>{derPistes(ex).map(t => <li key={t}>{avecIndices(t)}</li>)}</ul>
          </div>)}
      </div>
    </div>
  );
}
