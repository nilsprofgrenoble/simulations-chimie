import { Papier, tirage } from '../papier';
import CodeExo from '../CodeExo';
import { useState, useMemo, useContext } from "react";
import { cardStyle, KIT, styleBouton, stylePetitBouton, styleBoite, ORANGE_GUIDE, ARetenir, ExempleResolu, avecIndices, venantDuDevoir, lireNombre, proche, attrTest, lireProgression, BandeauRetour, BandeauCompetence, Lettre, styleQuestion, styleCarteReponse } from "../commun";
import { CHAPITRES } from "../chapitres";
import { ParcoursCompetence, FilAriane } from "../ParcoursCompetence";
import { lireSelection, ecrireSelection, SEL_VIDE } from "../selectionParcours";
import { sanitiser, filtrer } from "../parcoursCommun";
import { TYPES_VAL, construireItemsVal } from "./validerParcours";
import { useSuivi } from "../suivi";
import { Pic } from "../Pictos";
import { FAMILLES, NIVEAUX, METHODE_PLAUSIBLE, METHODE_COMPAT, METHODE_DECISION } from "./AtelierValiderBanque";
import { FigureModeles } from "./FigureModeles";
import { Visuel, EnonceLisible } from "./SchemasC1";

// ====================================================
//  SIM 77 — ATELIER « VALIDER » (compétence VAL)
// ====================================================
// Deux entraînements : juger si un résultat est plausible (comparaison à des repères donnés à l'écran) et décider si une mesure
// est compatible avec une référence (écart ≤ 2·u). L'élève n'a besoin d'aucune connaissance du sujet : repères et règle sont affichés.

const COULEUR = '#b45a1f';
const NB = ' ';
const T = s => (typeof s === 'string'
  ? avecIndices(s.replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NB}`).replace(/(\d) (?=[A-Za-zµ°%€Ωθ²³]|h\b)/g, `$1${NB}`).replace(/ ([:;?!])/g, `${NB}$1`))
  : s);
const melange = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const VERT = '#15803d', ROUGE = '#b91c1c';
const Verdict = BandeauRetour;
const Expl = ({ ok, children }) => (
  <div style={{ fontSize: 13.5, marginTop: 3, marginLeft: 4, color: ok == null ? KIT.txt : ok ? '#166534' : '#991b1b', lineHeight: 1.5 }}>{children}</div>
);
const lien = { fontSize: 12.5, background: 'none', border: 'none', color: KIT.txt2, textDecoration: 'underline', cursor: 'pointer' };
const choix = (actif, etat) => ({
  ...styleBouton(actif, COULEUR), ...styleCarteReponse, fontWeight: 600,
  ...(etat === 'bon' ? { background: '#dcfce7', borderColor: VERT, color: '#14532d' } : {}),
  ...(etat === 'faux' ? { background: '#fee2e2', borderColor: ROUGE, color: '#7f1d1d' } : {}),
  ...(etat === 'manque' ? { background: 'white', border: `2px dashed ${ORANGE_GUIDE}`, color: KIT.txt } : {}),
});

function Qcm({ o, perm, val, set, chk, vu, cacher }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {perm.map((i, rang) => {
        const etat = (chk || vu) && val === i ? (o[i][1] ? 'bon' : 'faux') : vu && o[i][1] ? 'manque' : null;
        return (
          <div key={`${i}-${o[i][0]}`}>
            <button data-ok={attrTest(o[i][1] ? 'true' : 'false')} onClick={() => set(i)} style={{ ...choix(val === i && !etat, etat), width: '100%' }}><Lettre i={rang}/><span>{T(o[i][0])}</span></button>
            {!cacher && ((chk && val === i) || vu) && <Expl ok={o[i][1]}>{o[i][1] ? '✔ ' : '✘ '}{T(o[i][2])}</Expl>}
          </div>);
      })}
    </div>);
}

function Saisie({ e, val, set, chk, vu }) {
  const bon = chk && e.ok(val);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <input aria-label={e.titre} inputMode="decimal" value={val ?? ''} onChange={ev => set(ev.target.value)} placeholder="ta valeur"
          style={{ fontSize: 15, padding: '5px 8px', width: 120, borderRadius: 6, border: `1.5px solid ${chk ? (bon ? VERT : ROUGE) : KIT.bord}`, color: KIT.txt, background: 'white' }}/>
        <span style={{ fontSize: 14.5, color: KIT.txt }}>{T(e.unite)}</span>
      </div>
      {(vu) && <Expl ok={null}>Réponse attendue : <b>{T(String(e.attendu).replace('.', ','))} {T(e.unite)}</b>. {T(e.expl)}</Expl>}
    </div>);
}

// ── Étapes d'un exercice ──
function etapesDe(fam, it) {
  if (fam === 'decision') return it.etapes.map(e => e.type === 'num'
    ? { ...e, ok: v => { const x = lireNombre(v); return Number.isFinite(x) && proche(x, e.attendu, e.tol ?? 0.03); } } : { ...e, type: 'qcm' });
  // Nouveau déroulé (audit du 04/12/2026) : « Estimer et juger » remplace le verdict à 2 options. L'élève choisit l'ordre de grandeur attendu ;
  // le verdict (plausible ou non) s'en déduit. Champ facultatif « estimation » : { q, aide?, options: [[texte, bonne?, explication]] } ; sans lui, ancien déroulé.
  if (fam === 'plausible' && it.estimation) return [
    { id: 'estim', type: 'qcm', titre: 'Estimer et juger', q: it.estimation.q, o: it.estimation.options, aide: it.estimation.aide, conclusion: true },
    { id: 'pourquoi', type: 'qcm', titre: it.plausible ? 'Aller plus loin' : 'Trouver l’erreur', q: it.q2, o: it.options, aide: it.aide2 },
  ];
  if (fam === 'plausible') return [
    { id: 'verdict', type: 'qcm', fixe: true, titre: 'Ton verdict', q: 'Compare le résultat de l’élève aux repères. Est-il plausible ?', o: it.verdict,
      aide: 'Mets le résultat dans une unité qui te parle (km/h, bar, minutes…) puis compare-le à un repère : est-ce du même ordre de grandeur ?' },
    { id: 'pourquoi', type: 'qcm', titre: it.plausible ? 'Aller plus loin' : 'Trouver l’erreur', q: it.q2, o: it.options,
      aide: 'Refais mentalement le calcul avec des nombres ronds, ou cherche quelle erreur de puissance de 10 correspond à l’écart entre le résultat et ce que tu attendais.' },
  ];
  const ecart = { id: 'ecart', type: 'num', titre: 'Calculer l’écart', q: `Calcule l’écart |x − x_ref| entre la mesure et la référence (en ${it.uEcart}).`, attendu: it.ecart, unite: it.uEcart,
    ok: v => { const x = lireNombre(v); return Number.isFinite(x) && proche(x, it.ecart, 0.03); },
    msg: v => { const x = lireNombre(v); if (!Number.isFinite(x)) return 'Écris un nombre.'; if (x < 0 && proche(-x, it.ecart, 0.03)) return 'Un écart est positif : prends la valeur absolue de la différence.'; if (it.seuil != null && proche(x, it.seuil, 0.03)) return 'Tu as donné le seuil 2·u. Ici on demande seulement l’écart entre la mesure et la référence.'; if (it.seuil != null && proche(x, it.seuil / 2, 0.03)) return 'Tu as donné l’incertitude u. Ici on demande l’écart entre la mesure et la référence.'; return 'Refais la soustraction mesure − référence, avec la même unité pour les deux valeurs, puis ignore le signe.'; },
    expl: 'On soustrait les deux valeurs, sans tenir compte du signe.', aide: 'Soustrais la plus petite valeur de la plus grande, en gardant la même unité pour les deux.' };
  return [
    ecart,
    ...(it.uc != null ? [{ id: 'uc', type: 'num', titre: 'Composer les incertitudes', q: `Calcule l’incertitude composée u_c = √(u₁² + u₂²) (en ${it.uEcart}, arrondie à 2 chiffres).`, attendu: it.uc, unite: it.uEcart,
      ok: v => { const x = lireNombre(v); return Number.isFinite(x) && proche(x, it.uc, 0.03); },
      msg: () => 'Élève chaque incertitude au carré, additionne les carrés, puis prends la racine : ce n’est pas la somme simple u₁ + u₂.',
      expl: 'On additionne les carrés des deux incertitudes puis on prend la racine carrée.', aide: 'Élève u₁ et u₂ au carré, additionne, puis touche √ sur la calculatrice.' }] : []),
    { id: 'verdict', type: 'qcm', fixe: true, titre: 'Comparer à 2·u', q: it.uc != null ? 'Compare l’écart à 2·u_c. Les deux valeurs sont-elles compatibles ?' : 'Compare l’écart à 2·u. La mesure est-elle compatible avec la référence ?',
      o: [['Compatible', it.compatible, it.expl], ['Non compatible', !it.compatible, it.expl]],
      aide: 'Règle : écart ≤ 2·u ⇒ compatible ; écart > 2·u ⇒ non compatible. Calcule d’abord 2·u. (Même règle que le quotient |x − x_ref| / u comparé à 2, comme dans les sujets de bac.)' },
    { id: 'conclusion', type: 'qcm', titre: it.compatible ? 'Conclure' : 'Chercher une cause', q: it.q4, o: it.options,
      aide: it.compatible ? 'Compatible ne veut pas dire « identique » ni « démontré ».' : 'Regarde le sens de l’écart (mesure plus grande ou plus petite que la référence) : l’explication doit aller dans le même sens.' },
  ];
}
const permsDe = etapes => Object.fromEntries(etapes.map(e => [e.id, e.type === 'qcm' ? (e.fixe ? e.o.map((_, i) => i) : melange(e.o.length)) : null]));

const EXEMPLES = {
  plausible: (
    <ExempleResolu titre="Exemple résolu">
      Un élève calcule la masse d’un seau de 10 L d’eau et trouve m = 1,0×10⁴ kg. <b>Repère :</b> 1 L d’eau a une masse d’environ 1 kg. <b>Comparaison :</b> 10 L devraient peser environ 10 kg, or 1,0×10⁴ kg font 10 tonnes, soit 1 000 fois plus : le résultat n’est <b>pas plausible</b>. <b>Cause probable :</b> litres confondus avec millilitres (10 L = 1,0×10⁴ mL), puis 1 g par mL traité comme 1 kg.
    </ExempleResolu>),
  compat: (
    <ExempleResolu titre="Exemple résolu">
      Un élève mesure la masse volumique de l’éthanol : ρ = 0,795 g·cm⁻³ avec u = 0,006 g·cm⁻³. Référence : 0,789 g·cm⁻³. <b>Écart :</b> |0,795 − 0,789| = 0,006. <b>Seuil :</b> 2·u = 0,012. Comme 0,006 ≤ 0,012, la mesure est <b>compatible</b> avec la référence : l’écart s’explique par l’incertitude.
    </ExempleResolu>),
};

export function ExerciceVal({ fam, it, entete, navigation, naviguer, suivantExo }) {
  const [duDevoir] = useState(venantDuDevoir);
  const etapes = useMemo(() => etapesDe(fam, it), [fam, it]);
  const [graine] = useState(0);
  const papier = useContext(Papier);   // sur papier et à l’écran, les propositions sont dans le même ordre
  const perms = useMemo(() => tirage(`77:${fam}.${it.id}`, papier, () => permsDe(etapes)), [etapes, graine, papier]); // eslint-disable-line react-hooks/exhaustive-deps
  const [rep, setRep] = useState({});
  const [chk, setChk] = useState({});
  const [vu, setVu] = useState({});
  const [aide, setAide] = useState({});
  const [etp, setEtp] = useState(papier ? 99 : 0);

  const majRep = (id, v) => { setRep(r => ({ ...r, [id]: v })); setChk(c => ({ ...c, [id]: false })); };

  const resultat = e => {
    const r = rep[e.id];
    if (e.type === 'qcm') return { ok: r != null && e.o[r][1], msg: r == null ? 'Choisis une réponse.' : '' };
    return { ok: e.ok(r), msg: r == null || r === '' ? 'Écris une valeur.' : (e.msg ? e.msg(r) : 'Vérifie ton calcul et l’unité.') };
  };
  const fini = etapes.every(e => chk[e.id] && (resultat(e).ok || vu[e.id]));
  const reussi = etapes.every(e => chk[e.id] && resultat(e).ok);
  const suivi = useSuivi(`77:${fam}:${it.id}`, reussi);

  const carte = (e, k) => {
    const r = resultat(e), c = !!chk[e.id], v = !!vu[e.id];
    return (
      <div key={e.id} data-etape={e.id} style={styleBoite}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: COULEUR, letterSpacing: 0.3, textTransform: 'uppercase' }}>{`Étape ${k + 1} / ${etapes.length} — `}{e.titre}</div>
        <div style={styleQuestion(COULEUR)}>{T(e.q)}</div>
        {e.type === 'qcm' && <Qcm o={e.o} perm={perms[e.id]} val={rep[e.id]} set={i => majRep(e.id, i)} chk={c} vu={v} cacher={fam === 'plausible' && e.id === 'verdict' && !v && !fini}/>}
        {e.type === 'num' && <Saisie e={e} val={rep[e.id]} set={x => majRep(e.id, x)} chk={c} vu={v}/>}
        {aide[e.id] && <div data-aide style={{ fontSize: 13.5, color: '#92400e', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, padding: '4px 8px', marginTop: 6 }}><Pic n="bulb"/>{T(e.aide)}</div>}
        {e.conclusion && c && r.ok && <div data-conclusion style={{ fontSize: 14.5, color: KIT.txt, background: it.plausible ? '#f0fdf4' : '#fff7ed', border: `1px solid ${it.plausible ? '#bbf7d0' : '#fdba74'}`, borderRadius: 8, padding: '6px 10px', marginTop: 8, lineHeight: 1.5 }}><b>{avecIndices(it.estimation.conclusion) || (it.plausible ? 'Le résultat annoncé est du même ordre de grandeur : il est plausible.' : 'Le résultat annoncé est très éloigné de cet ordre de grandeur : il n’est pas plausible.')}</b></div>}
        {c && <Verdict ok={r.ok}>{r.ok ? 'Bravo !' : 'Pas encore.'}{!r.ok && r.msg ? <span style={{ fontWeight: 500, color: KIT.txt }}> {T(r.msg)}</span> : null}</Verdict>}
        <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
          {!(c && r.ok) && <button onClick={() => { suivi.etape(r.ok); setChk(x => ({ ...x, [e.id]: true })); }} style={styleBouton(true, '#16a34a')}>✓ Corriger</button>}
          {e.aide && !aide[e.id] && !(c && r.ok) && <button onClick={() => setAide(x => ({ ...x, [e.id]: true }))} style={stylePetitBouton(false)}><Pic n="bulb"/>Coup de pouce</button>}
          {c && !v && (r.ok || (e.type === 'qcm' ? rep[e.id] != null : !!rep[e.id])) && <button onClick={() => { if (!r.ok) suivi.vue(); setVu(x => ({ ...x, [e.id]: true })); }} style={lien}>{r.ok ? 'voir toutes les explications' : 'voir la correction'}</button>}
          {(r.ok || v) && c && k === etp && k < etapes.length - 1 && <button onClick={() => setEtp(x => x + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Étape suivante <Pic n="play"/></button>}
        </div>
      </div>);
  };

  const methode = fam === 'plausible' ? METHODE_PLAUSIBLE : fam === 'decision' ? METHODE_DECISION : METHODE_COMPAT;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      {entete}
      <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>{navigation}</div>
      <BandeauCompetence nom="Valider" aide={FAMILLES.find(f => f.id === fam).aide} couleur={COULEUR}/>
      <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <details data-methode style={{ ...styleBoite, fontSize: 13.5, color: KIT.txt }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>La démarche et un exemple résolu</summary>
          <ol style={{ margin: '6px 0 0', paddingLeft: 20, lineHeight: 1.55 }}>{methode.map((m, i) => <li key={i}>{T(m)}</li>)}</ol>
          {!it.estimation && EXEMPLES[fam]}
        </details>
        <div style={{ ...styleBoite, background: 'white' }}>
          <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{it.domaine} · {NIVEAUX[it.niveau]}</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: KIT.txt, margin: '2px 0 6px' }}>{it.titre}<CodeExo cle={`77:${fam}.${it.id}`}/></div>
          <EnonceLisible it={it} T={T}/>
          <Visuel schema={it.schema} revele={fini}/>
        </div>
        {it.figure && <FigureModeles fig={it.figure}/>}
        <details open data-reperes style={{ ...styleBoite, background: '#f8fafc', border: `1.5px dashed ${KIT.bord}`, padding: '10px 14px' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 13, color: KIT.txt2, letterSpacing: 0.3 }}><Pic n="book"/>Repères à ta disposition <span style={{ fontWeight: 500 }}>(inutile de les apprendre)</span></summary>
          <table style={{ borderCollapse: 'collapse', fontSize: 14, color: KIT.txt, width: '100%', marginTop: 6 }}>
            <tbody>{it.reperes.map(([a, b]) => <tr key={a}><td style={{ padding: '2px 10px 2px 0', color: KIT.txt2, verticalAlign: 'top' }}>{T(a)}</td><td style={{ padding: '2px 0', fontWeight: 700 }}>{T(b)}</td></tr>)}</tbody>
          </table>
        </details>
        {etapes.slice(0, etp + 1).map((e, k) => carte(e, k))}
        {fini && (
          <ARetenir titre="À RETENIR">
            <ol style={{ margin: 0, paddingLeft: 20 }}>{methode.map((m, i) => <li key={i}>{T(m)}</li>)}</ol>
            {fam === 'plausible' && <div style={{ marginTop: 4 }}>« Plausible » ne veut pas dire « exact » : le test de vraisemblance repère les grosses erreurs.</div>}
            {fam === 'compat' && <div style={{ marginTop: 4 }}>« Compatible » ne veut pas dire « identique » : l’écart est simplement du même ordre que l’incertitude.</div>}
          </ARetenir>)}
        {fini && (duDevoir && naviguer
          ? <button onClick={() => naviguer(39)} style={{ ...styleBouton(true, '#334155'), alignSelf: 'flex-start' }}>↩ Retour à mon devoir</button>
          : <button onClick={suivantExo} style={{ ...styleBouton(true, '#334155'), alignSelf: 'flex-start' }}>Exercice suivant <Pic n="play"/></button>)}
      </div>
    </div>
  );
}

// ── Page de l'atelier : types d'exercices → (niveau → chapitre → difficulté) → liste → exercice ──
const INTRO_VAL = 'Garder un regard critique sur un résultat. Tu n’as rien à apprendre par cœur : les repères sont donnés. Choisis d’abord ce que tu veux travailler.';
export function SimulationAtelierValider({ naviguer }) {
  const items = useMemo(() => construireItemsVal(FAMILLES), []);
  const [sel, setSelBrut] = useState(() => sanitiser(lireSelection(), items, TYPES_VAL));
  const setSel = x => {
    const net = { ...SEL_VIDE, ...x }; setSelBrut(net); ecrireSelection(net);
    try { document.getElementById('zone-simulation')?.scrollIntoView({ block: 'start' }); } catch { /* sans effet */ }
  };
  const ouvrir = (it, ctx) => setSel({ ...(ctx || sel), type: it.type, ex: it.id });
  const prog = lireProgression();
  if (!sel.ex) {
    return (
      <div style={{ ...cardStyle, textAlign: 'left' }}>
        <ParcoursCompetence code="VAL" titre="VAL : valider un résultat" intro={INTRO_VAL} couleur={COULEUR} types={TYPES_VAL} items={items} chapitres={CHAPITRES} prog={prog} sel={sel} setSel={setSel} ouvrir={ouvrir} />
      </div>);
  }
  const item = items.find(i => i.id === sel.ex);
  const liste = filtrer(items, { type: item.type, niv: sel.niv, ens: sel.ens, ch: sel.ch, st: sel.st, dif: sel.dif });
  const pos = liste.findIndex(i => i.id === item.id);
  const ctx = { type: item.type, niv: sel.niv, ens: sel.ens, ch: sel.ch, st: sel.st, dif: sel.dif };
  const aller = i => setSel({ ...ctx, ex: liste[i].id });
  const navigation = (
    <>
      <button onClick={() => setSel({ ...ctx, ex: '' })} aria-label="Retour à la liste" style={stylePetitBouton(false)}>☰ Liste</button>
      {pos > 0 && <button onClick={() => aller(pos - 1)} aria-label="Exercice précédent" style={stylePetitBouton(false)}>◀</button>}
      {pos >= 0 && pos < liste.length - 1 && <button onClick={() => aller(pos + 1)} aria-label="Exercice suivant" style={stylePetitBouton(false)}><Pic n="play"/></button>}
    </>);
  const exo = FAMILLES.find(f => f.id === item.fam).liste.find(x => x.id === item.brut);
  return (
    <ExerciceVal key={item.id} fam={item.fam} it={exo} naviguer={naviguer} navigation={navigation}
      suivantExo={() => aller(pos >= 0 ? (pos + 1) % liste.length : 0)}
      entete={<FilAriane code="VAL" couleur={COULEUR} types={TYPES_VAL} chapitres={CHAPITRES} sel={{ ...ctx, ch: ctx.ch || item.chapitres?.[0] || "" }} setSel={setSel} dansExercice />} />
  );
}
