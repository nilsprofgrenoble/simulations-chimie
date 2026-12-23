/* eslint-disable react-refresh/only-export-components */
// Habillage commun aux simulations 486 et 487 « Mesure et incertitudes » (STI2D) : titre, trois modes, carte du parcours, volet des défis, panneaux repliés.
import { useState } from "react";
import { SuiviDefi } from "../suivi";
import { cardStyle, CarteParcours, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import { StyleForces } from "./Sti1ForcesScenes";
import { VERT, BLEU } from "./Sti2dPileCommun";

const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: 130 };
export const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
export const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
export const Curseur = ({ nom, texte, v, min, max, pas, f }) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" min={min} max={max} step={pas} value={v} aria-label={nom} aria-valuetext={String(texte)} onChange={ev => f(Number(ev.target.value))} style={{ width: '100%', minHeight: 34 }}/></label>;
export const Puces = ({ l }) => <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{l.map(([n, v, c]) => <div key={n} style={{ ...styleBoite, padding: 6, textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>)}</div>;
export const Bouton = ({ on = true, c = BLEU, clic, children }) => <button type="button" onClick={clic} style={{ ...styleBouton(on, c), minHeight: 44 }}>{children}</button>;

// Volet d'un défi : d = { genre, titre, enonce, unite, choix (liste) ou saisie libre, juger(réponse) → [ok, message], indice, correction }
function VoletDefi({ d, genres, genre, setGenre, nouveau, noter }) {
  const [etat, setEtat] = useState({ n: '', verifie: false, ok: false, msg: '' });
  const verifier = () => {
    const x = d.choix ? etat.n : lireNombre(etat.n);
    if (d.choix ? x === '' : !Number.isFinite(x)) { setEtat(o => ({ ...o, verifie: true, ok: false, msg: d.choix ? 'Choisissez une réponse.' : 'Écrivez un nombre.' })); return; }
    const [ok, msg] = d.juger(x); setEtat(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  return (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>{genres.map(([g, l]) => <button key={g} type="button" onClick={() => setGenre(g)} aria-pressed={genre === g} style={stylePetitBouton(genre === g, BLEU)}>{l}</button>)}</div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {d.titre}</div>
    <div style={lbl}>{d.enonce}</div>
    {d.choix ? <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{d.choix.map(([v, l]) => <button key={v} type="button" aria-pressed={etat.n === v} onClick={() => setEtat({ n: v, verifie: false, ok: false, msg: '' })} style={{ ...stylePetitBouton(etat.n === v, BLEU), minHeight: 44, textAlign: 'left' }}>{l}</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Votre réponse<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={etat.n} onChange={ev => setEtat(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode="decimal" aria-label="Votre réponse" style={champ}/>{d.unite}</span></label>}
    <IndiceDefi cache={etat.verifie && etat.ok}>{d.indice}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={nouveau} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {etat.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: etat.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${etat.ok ? '✓' : '✗'} ${etat.msg}`)}</div>}
    <VoirCorrection visible={etat.verifie && !etat.ok && etat.n !== ''} key={etat.msg}><div>{indicesProfond(d.correction)}</div></VoirCorrection>
  </div>);
}

export function CadreMesure({ titre, accroche, simId, mode, changerMode, etapes, guide, setGuide, sceneGuide, exploration, defi, essayer, retenir, hypotheses, etroit, refe }) {
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi';
  const panneauHypo = <Section titre="Hypothèses" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}><ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>{hypotheses}</ul></Section>;
  const bloc = (cle, t, contenu) => <Section titre={t} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const fin = (<span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
    <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
    <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>);
  return (
    <div ref={refe} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ms-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ms-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ms-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ms-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ms-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ms-ex > *, .ms-l1 > * { min-width: 0; }
        @media (max-width: 700px) { [data-scene-haut]:has(.sp-ms) { max-height: 48vh; } [data-scene-haut] .sp-ms svg { max-height: 43vh; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>{titre}</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>{accroche}</div>
      {mode !== 'explore' && <div className="ms-l1">
        {enGuide ? <div><CarteParcours etapes={etapes} etat={guide} setEtat={setGuide} fin={fin}/></div>
          : defi.d ? <div style={styleBoite}><VoletDefi key={defi.cle} {...defi}/><SuiviDefi cle={`${simId}:defi.${defi.genre}`} etat={defi.suivi}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && <div className="sp-ms">{sceneGuide}</div>}
          {enDefi && defi.scene}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {mode === 'explore' && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{essayer}</ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{retenir}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && guide.etape >= etapes.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
