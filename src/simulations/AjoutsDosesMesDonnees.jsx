import { useState, useEffect, useRef } from "react";
import { KIT, styleBouton, styleBoite, useEtatPersistant, lireNombre } from "../commun";
import { estProf, useSession } from "../serveur";
import { Pic } from "../Pictos";
import * as M from "./ajoutsDosesModele";
import { SvgProtocole, Relation } from "./AjoutsDosesProtocole";
import { SceneDroite, SceneResidus } from "./AjoutsDosesScenes";
import { ExportAjouts } from "./AjoutsDosesExport";

// « Mes données » de la sim 399 : l’élève décrit sa manipulation dans l’ordre du TP (fiole, bécher, électrode), saisit ses mesures (Vet, E),
// le site calcule ΔE, x, y, trace la droite et les résidus, vérifie les critères pratiques (fiche Metrohm) ; l’élève termine l’analyse
// (C₀, masse de F⁻, teneur) et conclut. Un compte enseignant voit en plus le corrigé complet.
const NB = M.NB, nb = M.nbf, nbs = M.nbs, C = M.COUL;
const num = s => { const x = lireNombre(String(s ?? '')); return Number.isFinite(x) ? x : NaN; };
const LIGNES0 = [['0', ''], ['', ''], ['', ''], ['', ''], ['', '']];
const VIDE = { ref: '', annonce: '', m: '', Vfiole: '100', Vech: '10', Cet: '1000', Vtampon: '10', Veau: '0', modeS: 'pente', S: '', T: '20', lignes: LIGNES0, rep: { C0: '', mF: '', ten: '' } };
const EXEMPLE = { ref: 'Fluocaril bifluoré, après hydrolyse (TP 2025-26)', annonce: '2500', m: '0,4184', Vfiole: '100', Vech: '10', Cet: '1000', Vtampon: '10', Veau: '0', modeS: 'pente', S: '-57,71', T: '20',
  lignes: [['0', '72'], ['0,1', '55'], ['0,35', '35'], ['0,65', '23'], ['1,3', '7']], rep: { C0: '', mF: '', ten: '' } };

const champ = { minHeight: 40, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, boxSizing: 'border-box' };
const TH = { border: '1px solid #94a3b8', padding: '4px 6px', background: '#e2e8f0', fontSize: 13.5, textAlign: 'center' };
const TD = { border: '1px solid #94a3b8', padding: '3px 6px', textAlign: 'right', fontSize: 14.5 };
const Sub = ({ children }) => <sub style={{ fontSize: '0.72em' }}>{children}</sub>;

function Etape({ n, titre, aide, children, actif = true }) {
  return (
    <div style={{ ...styleBoite, opacity: actif ? 1 : 0.55 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 13, background: '#0f766e', color: '#fff', fontWeight: 800, fontSize: 14 }}>{n}</span>
        <span style={{ fontSize: 15.5, fontWeight: 700, color: KIT.txt }}>{titre}</span>
      </div>
      {aide && <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginBottom: 8 }}>{aide}</div>}
      {children}
    </div>);
}
function Champ({ lab, unite, valeur, set, onFocus, coul, large = 110, mode = 'decimal', aria }) {
  return (
    <label style={{ display: 'grid', gap: 2, fontSize: 14, color: KIT.txt }}>
      <span style={{ fontWeight: 700, color: coul || KIT.txt }}>{lab}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <input inputMode={mode} value={valeur} onChange={ev => set(ev.target.value)} onFocus={onFocus} aria-label={aria || (typeof lab === 'string' ? lab : undefined)} style={{ ...champ, width: large }}/>
        {unite && <span style={{ color: KIT.txt2 }}>{unite}</span>}
      </span>
    </label>);
}

export default function MesDonneesAjouts() {
  const refDroite = useRef(null);
  const [d, setD] = useEtatPersistant('ajd-mes-donnees', VIDE);
  const [focus, setFocus] = useState(null), [coller, setColler] = useState(''), [ouvCol, setOuvCol] = useState(false), [verif, setVerif] = useState({});
  const prof = estProf(useSession());
  const [etroit, setEtroit] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700);
  useEffect(() => { const f = () => setEtroit(window.innerWidth < 700); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const maj = (k, x) => { setD(o => ({ ...o, [k]: x })); setVerif({}); };
  const majRep = (k, x) => { setD(o => ({ ...o, rep: { ...o.rep, [k]: x } })); setVerif(v => ({ ...v, [k]: undefined })); };
  const majLigne = (i, j, x) => { setD(o => ({ ...o, lignes: o.lignes.map((l, k) => (k === i ? (j === 0 ? [x, l[1]] : [l[0], x]) : l)) })); setVerif({}); };

  // ---------- lecture des réglages ----------
  const m = num(d.m), Vfiole = num(d.Vfiole), Vech = num(d.Vech), Cet = num(d.Cet), Vtampon = num(d.Vtampon), Veau = d.Veau === '' ? 0 : num(d.Veau);
  const Sp = num(d.S), T = num(d.T), annonce = num(d.annonce);
  const S = d.modeS === 'pente' ? Sp : (Number.isFinite(T) && T > -10 && T < 80 ? M.penteNernst(T) : NaN);
  const ok1 = m > 0 && Vfiole > 0, ok2 = Vech > 0 && Cet > 0 && Vtampon >= 0 && Veau >= 0, ok3 = S < 0 && S > -80;
  const p = { Vech, Vtampon, Cet, Veau: Veau || 0, Vfiole };
  const Vt = ok2 ? M.vtot0(p) : NaN;
  const lignes = d.lignes.map(([a, b]) => [num(a), num(b)]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
  const vets = lignes.map(l => l[0]), Es = lignes.map(l => l[1]);
  const diag = (() => {
    if (lignes.length < 3) return 'Saisissez au moins 3 points (Vet ; E), en commençant par Vet = 0.';
    if (vets[0] !== 0) return 'Le premier point doit être Vet = 0 : le potentiel E₀ de l’échantillon avant tout ajout.';
    for (let i = 1; i < vets.length; i++) if (!(vets[i] > vets[i - 1])) return 'Vet est un volume CUMULÉ : il doit augmenter d’une ligne à l’autre.';
    if (!(Es[Es.length - 1] < Es[0])) return 'E doit diminuer quand on ajoute du fluorure (S est négative pour un anion). Vérifiez la colonne E.';
    return null;
  })();
  const an = ok1 && ok2 && ok3 && !diag ? M.analyseAjouts(vets, Es, { S, p }) : null;
  const crit = M.criteresAjouts(an);
  // résultats attendus (corrigé) : C₀ = 1/a (mg/L) ; masse de F⁻ dans la fiole = C₀ × Vfiole (mg) ; teneur = masse ÷ m (mg/kg)
  const C0 = an ? an.C0 : NaN, mF = C0 * Vfiole / 1000, ten = mF / (m / 1000);
  const juste = (k, vrai) => { const x = num(d.rep[k]); return Number.isFinite(x) && Math.abs(x / vrai - 1) <= 0.02; };
  const verifier = k => setVerif(v => ({ ...v, [k]: juste(k, { C0, mF, ten }[k]) }));

  const txt = (x, bon) => (bon ? String(x).trim() : '');
  const val = { Cet: txt(d.Cet, Cet > 0), Vech: txt(d.Vech, Vech > 0), Vtampon: txt(d.Vtampon, Vtampon >= 0), Veau: Veau > 0 ? txt(d.Veau, true) : '', Vt: ok2 ? Vt : NaN, m: txt(d.m, m > 0), Vfiole: txt(d.Vfiole, Vfiole > 0), Vet: vets.length ? vets[vets.length - 1] : NaN, E: Es.length ? Es[Es.length - 1] : NaN };
  const importer = () => {
    const l = M.lireBloc(coller);
    if (l.vets.length < 1) return;
    setD(o => ({ ...o, lignes: l.vets.map((x, i) => [String(x).replace('.', ','), String(l.Es[i]).replace('.', ',')]),
      ...(l.param.Vech !== undefined ? { Vech: String(l.param.Vech).replace('.', ',') } : {}), ...(l.param.Vtampon !== undefined ? { Vtampon: String(l.param.Vtampon).replace('.', ',') } : {}),
      ...(l.param.Cet !== undefined ? { Cet: String(l.param.Cet).replace('.', ',') } : {}), ...(l.param.S !== undefined ? { S: String(l.param.S).replace('.', ','), modeS: 'pente' } : {}),
      ...(l.param.m !== undefined ? { m: String(l.param.m).replace('.', ',') } : {}), ...(l.param.Vfiole !== undefined ? { Vfiole: String(l.param.Vfiole).replace('.', ',') } : {}) }));
    setColler(''); setOuvCol(false); setVerif({});
  };

  const etape1 = (
    <Etape n="1" titre="La solution échantillon (fiole jaugée)" aide="Le dentifrice pesé est dissous (et hydrolysé si besoin) puis complété dans une fiole jaugée : c’est la solution de concentration C₀ à déterminer.">
      <div style={{ display: 'grid', gap: 8 }}>
        <label style={{ display: 'grid', gap: 2, fontSize: 14, fontWeight: 700, color: KIT.txt }}>Dentifrice (référence)
          <input value={d.ref} onChange={ev => maj('ref', ev.target.value)} onFocus={() => setFocus('fiole')} style={{ ...champ, width: '100%' }} placeholder="ex. Fluocaril bifluoré"/></label>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Champ lab="Teneur annoncée" unite="ppm (mg/kg)" valeur={d.annonce} set={x => maj('annonce', x)} onFocus={() => setFocus('fiole')}/>
          <Champ lab={<>Masse pesée m</>} aria="Masse de dentifrice pesée en g" unite="g" valeur={d.m} set={x => maj('m', x)} onFocus={() => setFocus('fiole')} coul={C.ech}/>
          <Champ lab={<>V<Sub>fiole</Sub></>} aria="Volume de la fiole en mL" unite="mL" valeur={d.Vfiole} set={x => maj('Vfiole', x)} onFocus={() => setFocus('fiole')} coul={C.ech}/>
        </div>
      </div>
    </Etape>);
  const etape2 = (
    <Etape n="2" titre="Le bécher de mesure" aide="On prélève Vech de solution échantillon, on ajoute le tampon TISAB (et éventuellement de l’eau) : c’est le volume initial Vtot,i, avant tout ajout d’étalon.">
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Champ lab={<>V<Sub>ech</Sub> prélevé</>} aria="Volume prélevé Vech en mL" unite="mL" valeur={d.Vech} set={x => maj('Vech', x)} onFocus={() => setFocus('becher')} coul={C.ech}/>
        <Champ lab={<>V<Sub>tampon</Sub></>} aria="Volume de tampon en mL" unite="mL" valeur={d.Vtampon} set={x => maj('Vtampon', x)} onFocus={() => setFocus('becher')} coul={C.vt}/>
        <Champ lab={<>V<Sub>eau</Sub> ajoutée</>} aria="Volume d’eau ajoutée en mL" unite="mL" valeur={d.Veau} set={x => maj('Veau', x)} onFocus={() => setFocus('becher')} coul={C.vt}/>
        <Champ lab={<>C<Sub>et</Sub> de l’étalon</>} aria="Concentration de l’étalon en mg/L" unite="mg/L" valeur={d.Cet} set={x => maj('Cet', x)} onFocus={() => setFocus('mesures')} coul={C.et}/>
      </div>
      <div style={{ marginTop: 8, fontSize: 14.5, color: C.vt, fontWeight: 700 }}>V<Sub>tot,i</Sub> = V<Sub>ech</Sub> + V<Sub>tampon</Sub>{Veau > 0 ? <> + V<Sub>eau</Sub></> : null} = {ok2 ? <>{nb(Vt, 2)}{NB}mL</> : '…'}</div>
      {ok2 && <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 2 }}>Facteur de dilution de l’échantillon dans le bécher : F = V<Sub>tot,i</Sub> / V<Sub>ech</Sub> = {nbs(Vt / Vech, 3)}</div>}
    </Etape>);
  const etape3 = (
    <Etape n="3" titre="L’électrode : la pente S" aide="La pente S de E = K + S × log[F⁻] doit venir de votre droite d’étalonnage (électrode et température du jour). À défaut, la valeur théorique de Nernst dépend de la température.">
      <div role="radiogroup" aria-label="Origine de la pente" style={{ display: 'grid', gap: 6 }}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14.5 }}><input type="radio" checked={d.modeS === 'pente'} onChange={() => maj('modeS', 'pente')} style={{ width: 18, height: 18 }}/>Pente de mon étalonnage</label>
        {d.modeS === 'pente' && <div style={{ paddingLeft: 26 }}><Champ lab="S" unite="mV par décade" valeur={d.S} set={x => maj('S', x)} onFocus={() => setFocus('electrode')} coul={C.el} aria="Pente S en mV par décade"/></div>}
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14.5 }}><input type="radio" checked={d.modeS === 'temp'} onChange={() => maj('modeS', 'temp')} style={{ width: 18, height: 18 }}/>Pente théorique (loi de Nernst) à la température de la solution</label>
        {d.modeS === 'temp' && <div style={{ paddingLeft: 26 }}><Champ lab="Température" unite="°C" valeur={d.T} set={x => maj('T', x)} onFocus={() => setFocus('electrode')} aria="Température en degrés Celsius"/>
          {ok3 && <div style={{ fontSize: 14, color: C.el, fontWeight: 700, marginTop: 4 }}>S = −(R·T·ln 10) / F = {nb(S, 2)}{NB}mV par décade</div>}</div>}
      </div>
      {d.modeS === 'pente' && Number.isFinite(Sp) && !ok3 && <div role="alert" style={{ marginTop: 6, color: '#b45309', fontWeight: 700, fontSize: 14 }}>S doit être négative (anion F⁻), de l’ordre de −55 à −60 mV par décade.</div>}
    </Etape>);

  const pts = an ? an.pts : null;
  const etape4 = (
    <Etape n="4" titre="Les mesures" actif={ok1 && ok2 && ok3}
      aide={ok1 && ok2 && ok3 ? 'Saisissez Vet (volume CUMULÉ d’étalon ajouté depuis le début) et E. Le site calcule ΔE, x et y avec la relation ci-dessus.' : 'Complétez d’abord les étapes 1 à 3.'}>
      {ok1 && ok2 && ok3 && <>
        <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', margin: '0 auto' }}>
          <thead><tr>
            <th style={{ ...TH, color: C.et }}>V<Sub>et</Sub> (mL)</th><th style={{ ...TH, color: C.el }}>E (mV)</th><th style={{ ...TH, color: C.el }}>ΔE (mV)</th><th style={TH}>x (µg)</th><th style={TH}>y (mL)</th><th style={TH} aria-label="Supprimer"/></tr></thead>
          <tbody>{d.lignes.map((l, i) => {
            const q = pts && Number.isFinite(num(l[0])) && Number.isFinite(num(l[1])) ? pts.find(z => z.Vet === num(l[0]) && z.E === num(l[1])) : null;
            return <tr key={i}>
              <td style={TD}><input inputMode="decimal" value={l[0]} onChange={ev => majLigne(i, 0, ev.target.value)} onFocus={() => setFocus('mesures')} aria-label={`Vet, ligne ${i + 1}`} style={{ ...champ, width: 64, minHeight: 34 }}/></td>
              <td style={TD}><input inputMode="decimal" value={l[1]} onChange={ev => majLigne(i, 1, ev.target.value)} onFocus={() => setFocus('electrode')} aria-label={`E, ligne ${i + 1}`} style={{ ...champ, width: 64, minHeight: 34 }}/></td>
              <td style={TD}>{q ? nb(q.dE, 1) : ''}</td><td style={TD}>{q ? nbs(q.x, 4) : ''}</td><td style={TD}>{q ? nbs(q.y, 4) : ''}</td>
              <td style={{ ...TD, textAlign: 'center' }}>{d.lignes.length > 3 && <button onClick={() => { setD(o => ({ ...o, lignes: o.lignes.filter((_, k) => k !== i) })); setVerif({}); }} aria-label={`Supprimer la ligne ${i + 1}`} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: '#b91c1c', minWidth: 32, minHeight: 32 }}>×</button>}</td>
            </tr>; })}</tbody>
        </table></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          {d.lignes.length < 15 && <button onClick={() => setD(o => ({ ...o, lignes: [...o.lignes, ['', '']] }))} style={styleBouton(false)}>+ Ajouter une ligne</button>}
          <button onClick={() => setOuvCol(o => !o)} aria-expanded={ouvCol} style={styleBouton(false, '#334155')}>Coller depuis le tableur</button>
        </div>
        {ouvCol && <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 4 }}>Sélectionnez dans le tableur les deux colonnes Vet et E (titres compris ou non), copiez (Ctrl+C), collez ici (Ctrl+V).</div>
          <textarea value={coller} onChange={ev => setColler(ev.target.value)} rows={6} aria-label="Colonnes Vet et E collées depuis le tableur" style={{ ...champ, width: '100%', fontFamily: 'ui-monospace, monospace', fontSize: 14 }}/>
          <button onClick={importer} disabled={!coller.trim()} style={{ ...styleBouton(true, '#0f766e'), marginTop: 6 }}>Remplir le tableau</button>
        </div>}
        {diag && <div role="status" style={{ marginTop: 8, color: '#b45309', fontWeight: 700, fontSize: 14, lineHeight: 1.5 }}>{diag}</div>}
      </>}
    </Etape>);

  const etape5 = an && (
    <Etape n="5" titre="La droite y = f(x) et sa validité" aide="Le site trace y en fonction de x et calcule la droite de régression. Regardez aussi les résidus et les critères pratiques avant d’exploiter la pente.">
      <div className="ad-md-g">
        <div><div ref={refDroite}><SceneDroite an={an}/></div>
          <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.7, marginTop: 6 }}>
            Pente <strong>a = {nbs(an.a, 4)}{NB}mL/µg</strong> · ordonnée à l’origine <strong>b = {nbs(an.b, 4)}{NB}mL</strong> · r² = {nb(an.r2, 5)}</div></div>
        <div><SceneResidus an={an}/>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 6 }}>Résidu = y mesuré − y de la droite. Des résidus répartis sans tendance autour de 0 sont compatibles avec une droite ; une forme en arc signale une courbure. Avec 5 points, ce n’est qu’un indice : r² proche de 1 ne prouve pas la linéarité.</div></div>
      </div>
      <div style={{ marginTop: 10, fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>Critères pratiques (fiche Metrohm sur les ajouts dosés)</div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0', display: 'grid', gap: 4 }}>
        {crit.map(c => <li key={c.id} style={{ fontSize: 14, lineHeight: 1.5, color: c.ok ? '#166534' : '#b45309' }}><strong>{c.ok ? '✓' : '⚠'}</strong> {c.txt}</li>)}
        <li style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>À vérifier au laboratoire : potentiel stable avant chaque lecture (dérive ≤ 0,5 mV/min), même température pour l’étalon et l’échantillon, agitation constante.</li>
      </ul>
      <ExportAjouts an={an} nom="mes données de TP" refGraphe={refDroite}/>
    </Etape>);

  const reponse = (k, lab, unite, aide) => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      <Champ lab={lab} aria={typeof lab === 'string' ? lab : 'Concentration C0 de la fiole'} unite={unite} valeur={d.rep[k]} set={x => majRep(k, x)}/>
      <button onClick={() => verifier(k)} disabled={!d.rep[k]} style={styleBouton(true, '#15803d')}>Vérifier</button>
      {verif[k] !== undefined && <span role="status" style={{ fontWeight: 700, color: verif[k] ? '#15803d' : '#dc2626', minHeight: 40, display: 'inline-flex', alignItems: 'center' }}>{verif[k] ? '✓ juste (à 2 % près)' : `✗ à revoir${aide ? ' : ' + aide : ''}`}</span>}
    </div>);
  const etape6 = an && (
    <Etape n="6" titre="À vous : finir l’analyse et conclure" aide="Le site ne donne pas ces résultats : calculez-les à partir de la pente a et de vos réglages, puis vérifiez chaque valeur.">
      <div style={{ display: 'grid', gap: 10 }}>
        {reponse('C0', <>Concentration C<Sub>0</Sub> de la fiole</>, 'mg/L', 'C₀ est liée à la pente de la droite')}
        {reponse('mF', 'Masse de F⁻ dans la fiole', 'mg', 'C₀ (mg/L) × Vfiole (en L)')}
        {reponse('ten', 'Teneur du dentifrice', 'mg/kg (ppm)', 'masse de F⁻ (mg) ÷ masse de pâte (en kg)')}
        <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>Puis concluez dans votre compte rendu : votre teneur est-elle compatible avec la teneur annoncée{Number.isFinite(annonce) ? <> ({nb(annonce, 0)}{NB}ppm)</> : null}, compte tenu de votre incertitude ? Si non : produit non conforme, ou méthode qui ne voit pas tout le fluor (sel non détecté par l’électrode) ?</div>
      </div>
    </Etape>);
  const corrige = an && prof && (
    <div style={{ ...styleBoite, border: '2px dashed #7c3aed', background: '#faf5ff' }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: '#6d28d9', marginBottom: 4 }}><Pic n="lock"/>Corrigé (visible seulement avec un compte enseignant)</div>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, lineHeight: 1.7, color: KIT.txt }}>
        <li>C<Sub>0</Sub> = 1 / a = 1 / {nbs(an.a, 4)} = <strong>{nbs(C0, 4)}{NB}mg/L</strong></li>
        <li>masse de F⁻ dans la fiole = C<Sub>0</Sub> × V<Sub>fiole</Sub> = {nbs(C0, 4)} × {nbs(Vfiole / 1000, 3)} = <strong>{nbs(mF, 4)}{NB}mg</strong></li>
        <li>teneur = {nbs(mF, 4)} / ({nbs(m, 4)} × 10⁻³) = <strong>{nbs(ten, 4)}{NB}mg/kg</strong>{Number.isFinite(annonce) && annonce > 0 ? <> ; écart à la teneur annoncée : {nb((ten / annonce - 1) * 100, 1)}{NB}%</> : null}</li>
        <li>Contrôles : b / V<Sub>tot,i</Sub> = {nb(an.rapportB, 2)} ; {crit.filter(c => !c.ok).length ? `${crit.filter(c => !c.ok).length} critère(s) pratique(s) non respecté(s)` : 'tous les critères pratiques sont respectés'}.</li>
      </ul>
    </div>);

  return (
    <div>
      <style>{`
        .ad-md { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); max-width: 1040px; margin: 0 auto; }
        .ad-md-g { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ad-md { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); } .ad-md-schema { position: sticky; top: 76px; align-self: start; } .ad-md-plein { grid-column: 1 / -1; } .ad-md-g { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 13.5, color: KIT.txt2, flex: '1 1 260px' }}>Décrivez votre manipulation dans l’ordre (1 → 3), saisissez vos mesures (4), puis exploitez (5 et 6). Vos saisies restent enregistrées sur cet appareil.</span>
        <button onClick={() => { setD(EXEMPLE); setVerif({}); }} style={styleBouton(false)}>Charger un exemple</button>
        <button onClick={() => { setD(VIDE); setVerif({}); }} style={styleBouton(false, '#b45309')}>Tout effacer</button>
      </div>
      <div style={{ display: 'grid', gap: 10, maxWidth: 1040, margin: '0 auto', gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <div className="ad-md">
          <div className="ad-md-schema" style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)', minWidth: 0 }}>
            <div style={styleBoite}><SvgProtocole val={val} focus={focus} compact={etroit}/></div>
            <Relation x y a b/>
          </div>
          <div style={{ display: 'grid', gap: 10, alignContent: 'start', gridTemplateColumns: 'minmax(0, 1fr)', minWidth: 0 }}>{etape1}{etape2}{etape3}{etape4}</div>
        </div>
        {etape5}{etape6}{corrige}
      </div>
    </div>);
}
