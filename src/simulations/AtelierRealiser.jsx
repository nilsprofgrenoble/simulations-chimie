import { Papier, tirage } from '../papier';
import CodeExo from '../CodeExo';
import { FormuleNotee } from "../FormulePliee";
import { PLIEES } from "../formuleExos";
import { useState, useMemo, useContext } from "react";
import { CHAPITRES } from "../chapitres";
import { cardStyle, KIT, styleBouton, stylePetitBouton, styleBoite, ORANGE_GUIDE, ARetenir, avecIndices, indicesProfond, attrTest, lireProgression, BandeauRetour, BandeauCompetence, Lettre, styleQuestion, styleCarteReponse } from "../commun";
import { ParcoursCompetence, FilAriane } from "../ParcoursCompetence";
import { SEL_VIDE, lireSelection, ecrireSelection } from "../selectionParcours";
import { sanitiser, itemsDuNoeud } from "../parcoursCommun";
import { TYPES_REA, construireItems, filtrer, rangParcours } from "./realiserParcours";
import { exosReaDuChapitre } from "../chapitre";
import { useSuivi } from "../suivi";
import { txtVec } from "./FigureVecteurs";
import { FAMILLES, verifier, reponseAttendue } from "./AtelierRealiserBanque";
import { Pic } from "../Pictos";
import { TraceCourbe, verifierTrace } from "./RealiserC1";

// ====================================================
//  SIM 36 — ATELIER « RÉALISER » (compétence S'APP : réaliser)
// ====================================================
// Démarche travaillée : mettre en œuvre un calcul sans erreur : unités et conversions, manipulation d'une relation,
// chiffres significatifs, fonctions usuelles, saisie à la calculatrice. Exploration seule, énoncés tirés au hasard.

const Verdict = BandeauRetour;
const Correction = ({ children }) => (
  <div style={{ fontSize: 13.5, marginTop: 6, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 6, padding: '6px 8px', color: KIT.txt, lineHeight: 1.7 }}>{children}</div>
);

export function ExerciceRea({ id, titre, detail, entete, navigation, ch }) {
  const choix = id;
  const papier = useContext(Papier);
  const [exo, setExo] = useState(() => tirage(`36:${id}`, papier, () => FAMILLES.find(f => f.id === id).gen(ch)));
  const [rep, setRep] = useState({});
  const [chk, setChk] = useState({});
  const [vu, setVu] = useState({});
  const [etp, setEtp] = useState(papier ? 99 : 0);
  const [indice, setIndice] = useState({});
  const Q = exo.questions;

  const charger = id => { try { document.activeElement?.blur?.(); } catch { /* sans effet */ } setExo(FAMILLES.find(f => f.id === id).gen(ch)); setRep({}); setChk({}); setVu({}); setEtp(0); setIndice({}); };
  const resultat = q => (q.type === 'qcm' ? { ok: rep[q.id] === q.bonne, msg: '' } : q.type === 'trace' ? verifierTrace(q, rep[q.id]) : verifier(q, rep[q.id] ?? ''));
  const corriger = (id, vue = false) => { if (vue) suivi.vue(); else suivi.etape(resultat(Q.find(q => q.id === id)).ok); setChk(c => ({ ...c, [id]: true })); };
  const fini = Q.every(q => (chk[q.id] && resultat(q).ok) || vu[q.id]) && Q.every(q => chk[q.id]);
  const reussi = Q.every(q => chk[q.id] && resultat(q).ok);
  const suivi = useSuivi(`36:${choix}`, reussi);

  const carte = (q, i) => {
    const affichee = !!chk[q.id], r = resultat(q), bon = r.ok;
    return (
      <div key={q.id} data-q={q.id} style={styleBoite}>
        <div style={styleQuestion('#0ea5e9')}>{i + 1}. {indicesProfond(q.q)}</div>
        {q.type === 'trace' ? (
          <TraceCourbe q={q} val={rep[q.id]} resultat={affichee && !bon ? r : null} solution={!!vu[q.id] && !bon}
            onChange={v => { setRep(x => ({ ...x, [q.id]: v })); setChk(c => ({ ...c, [q.id]: false })); }}/>
        ) : q.type === 'qcm' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {q.options.map((o, k) => (
              <button key={k} data-ok={attrTest(k === q.bonne ? 'true' : 'false')} onClick={() => { setRep(x => ({ ...x, [q.id]: k })); setChk(c => ({ ...c, [q.id]: false })); }}
                style={{ ...styleBouton(rep[q.id] === k, '#0ea5e9'), ...styleCarteReponse, fontWeight: 600 }}><Lettre i={k}/><span>{txtVec(avecIndices(o))}</span></button>))}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input aria-label={`Réponse ${q.id}`} data-vrai={attrTest(q.vrai)} placeholder="?" value={rep[q.id] ?? ''}
              onChange={e => { setRep(x => ({ ...x, [q.id]: e.target.value })); setChk(c => ({ ...c, [q.id]: false })); }}
              onKeyDown={e => { if (e.key === 'Enter') corriger(q.id); }}
              style={{ fontSize: 15, padding: '4px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6, width: 150, color: KIT.txt, background: 'white' }}/>
            <span style={{ fontSize: 14, color: KIT.txt2 }}>{avecIndices(q.unite || '')}</span>
          </div>)}
        {indice[q.id] && q.aide && <Correction><Pic n="bulb"/>{txtVec(avecIndices(q.aide))}</Correction>}
        {affichee && <Verdict ok={bon}>{bon ? 'Bravo !' : 'Pas encore.'}</Verdict>}
        {affichee && bon && r.note && <div style={{ fontSize: 13.5, color: '#9a3412', marginTop: 4 }}>{r.note}</div>}
        {affichee && !bon && !r.msg && !vu[q.id] && <div style={{ fontSize: 13.5, color: '#9a3412', marginTop: 4 }}>Pour trouver où ça coince, clique sur « voir le calcul pas à pas ».</div>}
        {affichee && !bon && r.msg && <div style={{ fontSize: 13.5, color: '#9a3412', background: '#fff7ed', border: '1px solid #fdba74', borderRadius: 6, padding: '4px 8px', marginTop: 4 }}>{txtVec(avecIndices(r.msg))}</div>}
        {((vu[q.id] && !bon) || (affichee && bon)) && <Correction>{q.type === 'num' && !bon ? <>Réponse attendue : <b>{reponseAttendue(q)}</b>. </> : null}{indicesProfond(q.expl)}</Correction>}
        <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
          <button onClick={() => corriger(q.id)} style={styleBouton(true, '#16a34a')}>✓ Corriger</button>
          {affichee && !bon && (rep[q.id] != null && rep[q.id] !== '') && <button onClick={() => { corriger(q.id, true); setVu(x => ({ ...x, [q.id]: true })); }}
            style={{ fontSize: 12.5, background: 'none', border: 'none', color: KIT.txt2, textDecoration: 'underline', cursor: 'pointer' }}>{q.type === 'trace' ? 'voir la correction' : 'voir le calcul pas à pas'}</button>}
          {q.aide && !indice[q.id] && <button onClick={() => setIndice(x => ({ ...x, [q.id]: true }))} style={stylePetitBouton(false)}><Pic n="bulb"/>Indice</button>}
          {(bon || vu[q.id]) && chk[q.id] && i === etp && i < Q.length - 1 && <button onClick={() => setEtp(e => e + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Question suivante <Pic n="play"/></button>}
        </div>
      </div>);
  };

  // Formulaire : à l'épreuve les relations sont fournies ; on reprend les relations des indices (segments « symbole = … », sans consigne ni résultat), sans doublon.
  const formulaire = exo.formulaire || (() => {
    const RELATION = /[A-Za-zµλτΔσρθφωΩ][A-Za-z0-9_₀-₉′']*\s*=\s*\S/, VERBE = /\b(est|sont|donc|puis|passe|reste|devient|divis|multipli|convert|calcul|d’abord|obtenez|vaut|garde|élev)/i, NUM = /=\s*-?\d+[,.]?\d*\s*[A-Za-zµΩ°%]|\d\s*[×x]\s*10|\d\s*=\s*\w+\s*[+−-]\s*\d/;
    const seg = Q.map(q => (typeof q.aide === 'string' ? q.aide : '')).flatMap(a => a.split(/\s*[:;]\s*|\.\s+/));
    return [...new Set(seg.map(x => x.trim().replace(/\.$/, '')).filter(x => x.length < 90 && RELATION.test(x) && !VERBE.test(x) && !NUM.test(x)))];
  })();

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      {entete}
      <h2 style={{ margin: '0 0 4px', fontSize: 19, color: KIT.txt, fontWeight: 800 }}>{titre}<CodeExo cle={`36:${id}`} /></h2>
      {detail && <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10 }}>Tu calcules : {avecIndices(detail)}.</div>}
      <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
        {navigation}
        <button onClick={() => charger(choix)} style={stylePetitBouton(false)}><Pic n="puzzle"/> Autres valeurs</button>
      </div>
      <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ ...styleBoite, fontSize: 14.5, color: KIT.txt, lineHeight: 1.65 }}>{txtVec(avecIndices(exo.intro))}</div>
        {formulaire.length > 0 && (
          <div data-formulaire style={{ ...styleBoite, background: '#f8fafc', fontSize: 14, lineHeight: 1.7 }}>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: KIT.txt2, letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 2 }}>Formulaire (fourni, comme à l’épreuve)</div>
            {formulaire.map((f, i) => <div key={i}>{txtVec(avecIndices(f))}</div>)}
          </div>)}
        {exo.figure}
        {Q.slice(0, etp + 1).map((q, i) => carte(q, i))}
        {fini && exo.retenir && <ARetenir titre="À RETENIR"><ul style={{ margin: 0, paddingLeft: 18 }}>{exo.retenir.map((t, i) => <li key={i}>{txtVec(avecIndices(t))}</li>)}</ul></ARetenir>}
      </div>
    </div>
  );
}

// ── Page de l'atelier : types d'exercices → (niveau → chapitre) → liste → exercice ──
const COULEUR_REA = '#357f54';
const INTRO_REA = 'Mener un calcul sans se tromper. Choisis d’abord le type d’exercice dont tu as besoin.';
export function SimulationAtelierRealiser() {
  const items = useMemo(() => construireItems([...FAMILLES, ...PLIEES]), []);
  // Calculs d'un chapitre : la MÊME fonction que la page du chapitre (exosReaDuChapitre), dans l'ordre des 3 étapes → mêmes exercices, même nombre, quelle que soit la porte
  const listeDuChapitre = useMemo(() => {
    const exos = [...FAMILLES, ...PLIEES].map(f => ({ cle: `36:${f.id}`, comp: 'REA', domaine: f.domaine || 'Tous thèmes (transversal)', ...(f.chapitres ? { chapitres: f.chapitres } : {}) }));
    const parChap = new Map(CHAPITRES.map(c => {
      const cles = new Set(exosReaDuChapitre(exos, c).map(e => e.cle));
      return [c.id, items.filter(i => cles.has(i.cle)).sort((a, b) => (a.etape || 9) - (b.etape || 9) || rangParcours(a.id) - rangParcours(b.id))];
    }));
    return ch => parChap.get(ch) || [];
  }, [items]);
  const [sel, setSelBrut] = useState(() => sanitiser(lireSelection(), items, TYPES_REA));
  const setSel = s => {
    const net = { ...SEL_VIDE, ...s }; setSelBrut(net); ecrireSelection(net);
    try { document.getElementById('zone-simulation')?.scrollIntoView({ block: 'start' }); } catch { /* sans effet */ }
  };
  const ouvrir = (it, ctx) => setSel({ ...(ctx || sel), type: it.type, ex: it.id });
  const prog = lireProgression();
  if (!sel.ex) {
    return (
      <div style={{ ...cardStyle, textAlign: 'left' }}>
        <ParcoursCompetence code="REA" titre="REA : réaliser" intro={INTRO_REA} couleur={COULEUR_REA} types={TYPES_REA} items={items} chapitres={CHAPITRES} prog={prog} sel={sel} setSel={setSel} ouvrir={ouvrir} listeDuChapitre={listeDuChapitre} />
      </div>);
  }
  const it = items.find(i => i.id === sel.ex);
  const defType = TYPES_REA.find(t => t.id === it.type);
  const listeCh = sel.ch ? listeDuChapitre(sel.ch) : [];   // exercice d'un chapitre : précédent / suivant suivent les 3 étapes du chapitre
  const liste = listeCh.some(i => i.id === it.id) ? listeCh : defType.menu && sel.st ? itemsDuNoeud(items, it.type, defType.menu, sel.st) : filtrer(items, { type: it.type, niv: sel.niv, ens: sel.ens, ch: sel.ch, st: sel.st });
  const pos = liste.findIndex(i => i.id === it.id);
  const dansChapitre = liste === listeCh;
  const aller = i => setSel({ type: liste[i].type, niv: sel.niv, ens: sel.ens, ch: sel.ch, st: dansChapitre ? '' : sel.st, ex: liste[i].id });
  const navigation = (
    <>
      <button onClick={() => setSel(dansChapitre ? { type: 'calcul', niv: sel.niv || CHAPITRES.find(c => c.id === sel.ch)?.niveau || '', ens: sel.ens, ch: sel.ch, st: '', ex: '' } : { type: it.type, niv: sel.niv, ens: sel.ens, ch: sel.ch, st: sel.st, ex: '' })} aria-label="Retour à la liste" style={stylePetitBouton(false)}>☰ Liste</button>
      {pos > 0 && <button onClick={() => aller(pos - 1)} aria-label="Exercice précédent" style={stylePetitBouton(false)}>◀</button>}
      {pos >= 0 && pos < liste.length - 1 && <button onClick={() => aller(pos + 1)} aria-label="Exercice suivant" style={stylePetitBouton(false)}><Pic n="play"/></button>}
    </>);
  const entete = <FilAriane code="REA" couleur={COULEUR_REA} types={TYPES_REA} chapitres={CHAPITRES} sel={{ type: it.type, niv: sel.niv, ens: sel.ens, ch: sel.ch || it.chapitres?.[0] || "", st: sel.st }} setSel={setSel} dansExercice />;
  if (it.id.startsWith('plie-')) return (
    <div key={it.id} style={{ ...cardStyle, textAlign: 'left' }}>
      {entete}
      <h2 style={{ margin: '0 0 8px', fontSize: 19, color: KIT.txt, fontWeight: 800 }}>{it.titre}<CodeExo cle={it.cle} /></h2>
      <div className="hors-papier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>{navigation}</div>
      <div style={{ maxWidth: 640 }}><FormuleNotee chap={it.chapitres[0]} /></div>
    </div>);
  return (
    <ExerciceRea key={`${it.id}:${sel.ch || ''}`} ch={sel.ch || it.chapitres?.[0] || ''} id={it.id} titre={it.titre} detail={it.detail} navigation={navigation}
      entete={entete} />
  );
}
