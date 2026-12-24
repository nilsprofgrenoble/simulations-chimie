// Coquille commune des TP virtuels de STI2D (TP pouvoir calorifique et suivants) : trois modes, parcours guidé, 4 défis, panneaux.
// Chaque TP fournit ses étapes, ses scènes, son exploration et ses défis.
import { useState, useRef } from "react";
import { useSignalerMode, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { StyleForces } from "./Sti1ForcesScenes";
import { VERT, BLEU } from "./Sti2dPileCommun";

const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };

export const Bouton = ({ actif, onClick, children, disabled }) => <button type="button" onClick={onClick} aria-pressed={actif} disabled={disabled} style={{ ...stylePetitBouton(actif, BLEU), ...(disabled ? { opacity: 0.45, cursor: 'default' } : null) }}>{children}</button>;
export const Rangee = ({ titre, children }) => <div>{titre && <div style={{ ...lbl, fontWeight: 700 }}>{titre}</div>}<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{children}</div></div>;
export const Puce = ({ nom, couleur, children }) => <div style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{nom}</div><div style={{ fontSize: 15, fontWeight: 700, color: couleur || KIT.txt }}>{children}</div></div>;
export const Grille = ({ children }) => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{children}</div>;
export const Reglage = ({ nom, valeur, affiche, min, max, pas = 1, onChange }) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {affiche}<input type="range" min={min} max={max} step={pas} value={valeur} onChange={ev => onChange(+ev.target.value)} style={{ display: 'block', width: '100%' }}/></label>;

export function TpCoquille({ simId, cle, titre, accroche, etapes, sceneGuide, exploration, defis, tirage, hypotheses, essayer, retenir }) {
  const [mode, setMode] = useState(() => modeOuverture(cle));
  useSignalerMode(mode);
  const [s0, n0] = useCompteurDefi(), [s1, n1] = useCompteurDefi(), [s2, n2] = useCompteurDefi(), [s3, n3] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(cle, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const [defi, setDefi] = useState(null), [genre, setGenre] = useState(defis[0].g);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = Math.min(guide.etape, etapes.length - 1), idE = etapes[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const nouveau = g => setDefi(o => ({ d: tirage(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setGenre(g); nouveau(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveau(genre); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok;
  const rang = d ? defis.findIndex(x => x.g === d.genre) : 0, def = defis[rang];
  const noter = [n0, n1, n2, n3][rang], suivi = [s0, s1, s2, s3][rang];
  const verifier = choix => {
    if (def.choix) { const ok = choix === d.vrai; setDefi(o => ({ ...o, n: choix, verifie: true, ok, msg: ok ? 'Juste.' : def.rate })); noter(ok); return; }
    const x = lireNombre(defi.n), valide = Number.isFinite(x) && x > 0;
    const ok = valide && Math.abs(x - d.vrai) <= 0.02 * d.vrai;
    setDefi(o => ({ ...o, verifie: true, ok, msg: !valide ? 'Écrivez un nombre positif.' : ok ? 'Juste.' : def.rate }));
    if (valide) noter(ok);
  };
  const volet = defi && (<div>
    <Rangee>{defis.map(x => <Bouton key={x.g} actif={genre === x.g} onClick={() => choisirDefi(x.g)}>{x.nom}</Bouton>)}</Rangee>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, margin: '8px 0 6px' }}><Pic n="target"/>Défi</div>
    <div style={lbl}>{def.enonce(d)}</div>
    {def.choix
      ? <Rangee>{def.choix.map(k => <Bouton key={k} actif={defi.n === k} onClick={() => verifier(k)}>{k}</Bouton>)}</Rangee>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{def.unite}</span></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{def.aide}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {!def.choix && <button type="button" onClick={() => verifier()} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveau(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.n !== ''} key={defi.msg}><div>{def.corrige(d)}</div></VoirCorrection>
  </div>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}><ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>{hypotheses}</ul></Section>;
  const panneau = (k, t, contenu) => <Section titre={t} ouvert={ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{contenu}</Section>;
  const fin = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .tp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .tp-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .tp-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .tp-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .tp-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .tp-ex > *, .tp-l1 > * { min-width: 0; }
        @media (max-width: 700px) { [data-scene-haut]:has(.tp-ps) { max-height: 46vh; } [data-scene-haut] .tp-ps svg { max-height: 40vh; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>{titre}</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>{accroche}</div>
      {!enExplore && <div className="tp-l1">
        {enGuide ? <div><CarteParcours etapes={etapes} etat={guide} setEtat={setGuide} fin={fin}/></div>
          : defi ? <div style={styleBoite}>{volet}<SuiviDefi cle={`${simId}:defi.${d.genre}`} etat={suivi}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && <div className="tp-ps">{sceneGuide(idE, reussi, etroit)}</div>}
          {enDefi && d && def.scene(d, gagne, etroit)}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration(etroit)}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {panneau('essayer', 'À essayer (questions pour explorer)', <ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6, fontSize: 14, color: KIT.txt }}>{essayer.map(q => <li key={q}>{q}</li>)}</ul>)}
          {panneau('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{retenir}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= etapes.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
