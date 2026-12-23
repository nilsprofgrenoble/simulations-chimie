import { useState, useEffect, useRef } from "react";
import { styleBouton, KIT } from "../commun";
import { Pic } from "../Pictos";
import { Panneau, STYLE_ANIM_DIRECT } from "./BandeauDirect";
import { ClassementDirect } from "./ClassementDirect";
import { estJuste } from "./directCalculs";

// ═══════════════════════════════════════════════════════════════════════════
//  Scène de l'essai des Questions en direct : deux écrans côte à côte.
//  · « Au tableau » : la VRAIE projection (mêmes boutons), ramenée à l'échelle d'un écran de 1 024 × 640.
//    En classe, l'écran de l'ordinateur est souvent recopié au vidéoprojecteur : c'est donc depuis cet écran-là qu'on pilote.
//  · « Le téléphone de l'élève 1 » : le vrai écran d'un élève ; l'enseignant y répond lui-même.
//  Sur un téléphone (scène étroite), le tableau passe en haut, les boutons dessous en grand, puis le téléphone de l'élève.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', GRIS = '#475569';
const TEL_L = 300, TEL_H = 560, ETIQUETTE_H = 52;
export const ECRAN_L = 1024, ECRAN_H = 640;

function useLargeur(ref) {
  const [l, setL] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const maj = () => setL(el.getBoundingClientRect().width);
    maj();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', maj); return () => window.removeEventListener('resize', maj); }
    const ro = new ResizeObserver(maj); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return l;
}

// Un écran de vidéoprojecteur (1 024 × 640) dessiné à la largeur disponible. Les tailles de la projection, écrites en
// « vw / vh », sont recalculées pour cet écran grâce aux variables --pw / --ph (1 % de la largeur / de la hauteur).
// Sur un téléphone, l'écran dessiné est plus petit (720 × 450) : le texte de la projection y reste lisible.
function EcranVirtuel({ children, petit }) {
  const ref = useRef(null), l = useLargeur(ref);
  const L = petit ? 720 : ECRAN_L, H = petit ? 450 : ECRAN_H;
  const k = l ? l / L : 0;
  return (
    <div ref={ref} data-ecran-tableau style={{ position: 'relative', width: '100%', height: k ? H * k : 'auto', aspectRatio: k ? undefined : `${L} / ${H}`, borderRadius: 10, overflow: 'hidden', background: '#fff', boxShadow: '0 0 0 6px #1e293b, 0 14px 34px rgba(15,23,42,.28)' }}>
      {k > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: L, height: H, transform: `scale(${k})`, transformOrigin: '0 0', '--pw': `${L / 100}px`, '--ph': `${H / 100}px` }}>
          {children}
        </div>)}
    </div>);
}

// Ordinateur : hauteur laissée aux deux écrans pour que tableau (avec ses réponses) et téléphone tiennent ensemble sous le
// bouton, une fois la séance ramenée en haut de la fenêtre.
function useHauteurEcrans(scene, colonnes, large) {
  const [h, setH] = useState(TEL_H);
  useEffect(() => {
    if (!large) return undefined;
    const maj = () => {
      const s = scene.current, c = colonnes.current; if (!s || !c) return;
      const haut = c.getBoundingClientRect().top - (s.closest('[data-direct]') || s).getBoundingClientRect().top;
      setH(Math.max(300, Math.min(TEL_H, Math.floor(window.innerHeight - haut - ETIQUETTE_H - 24))));
    };
    maj();
    window.addEventListener('resize', maj);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(maj);
    if (ro && scene.current?.closest('[data-direct]')) ro.observe(scene.current.closest('[data-direct]'));
    return () => { window.removeEventListener('resize', maj); ro?.disconnect(); };
  }, [scene, colonnes, large]);
  return h;
}

function Etiquette({ icone, titre, sous }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
      <span aria-hidden="true" style={{ flex: 'none', width: 40, height: 40, borderRadius: 12, background: '#eaf2fb', color: ACCENT, display: 'grid', placeItems: 'center' }}><Pic n={icone} t={24} /></span>
      <span style={{ lineHeight: 1.3 }}><b style={{ display: 'block', fontSize: 16, color: '#0c1a2e' }}>{titre}</b><span style={{ fontSize: 13.5, color: GRIS }}>{sous}</span></span>
    </div>);
}

// Écran d'attente du téléphone (entre deux questions), comme celui d'un élève qui a tapé le code
function AttenteTel({ titre }) {
  return (
    <section data-direct-immersif data-tel-attente style={{ flex: 1, background: 'linear-gradient(165deg,#0b3a6e 0%,#0b1f3a 100%)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 18 }}>
      <style>{STYLE_ANIM_DIRECT}</style>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.14)', borderRadius: 999, padding: '5px 12px', fontWeight: 800, fontSize: 12.5, letterSpacing: .6 }}>
        <span className="dir-pouls" style={{ width: 9, height: 9, borderRadius: 99, background: '#f87171', display: 'inline-block' }} />EN DIRECT
      </div>
      <div style={{ fontSize: 21, fontWeight: 800, margin: '18px 0 6px', lineHeight: 1.25 }}>{titre}</div>
      <div style={{ fontSize: 16, opacity: .9 }}>La prochaine question arrive</div>
      <div aria-hidden="true" style={{ display: 'flex', gap: 9, marginTop: 18 }}>
        {[0, 1, 2].map(k => <span key={k} className="dir-point" style={{ width: 11, height: 11, borderRadius: 99, background: '#fff', animationDelay: `${k * 0.2}s` }} />)}
      </div>
      <div style={{ marginTop: 22, background: 'rgba(255,255,255,.14)', borderRadius: 14, padding: '8px 16px', fontSize: 15.5 }}>Tu es <b style={{ fontSize: 19 }}>l’élève 1</b></div>
    </section>);
}

function BilanTel({ bilan, titre }) {
  return (
    <section data-tel-bilan style={{ flex: 1, background: '#f1f5f9', overflowY: 'auto' }}>
      <div style={{ background: 'linear-gradient(165deg,#15803d 0%,#14532d 100%)', color: '#fff', padding: '16px 14px 18px' }}>
        <b style={{ fontSize: 12.5, opacity: .9 }}>Séance terminée · {titre}</b>
        <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10 }}><Pic n="party" /> Merci, élève 1&nbsp;!</div>
        <div style={{ fontSize: 14.5, opacity: .95, marginTop: 2 }}>Tu as répondu à {bilan.nb_repondues} question{bilan.nb_repondues > 1 ? 's' : ''} sur {bilan.nb_questions} et réussi {bilan.nb_justes}.</div>
      </div>
      <div style={{ margin: 12, background: '#fff', borderRadius: 14, padding: '10px 12px', fontSize: 13.5, color: '#334155', lineHeight: 1.45 }}>Chaque élève voit son propre bilan sur son téléphone. Le classement, lui, est au tableau.</div>
    </section>);
}

// Le téléphone dessiné : le vrai écran de l'élève, en mode simulé (la réponse part dans l'essai, rien n'est envoyé)
function Telephone({ q, reponses, ma, onRepondre, vu, onContinuer, bilan, titre }) {
  let contenu;
  if (bilan) contenu = <BilanTel bilan={bilan} titre={titre} />;
  else if (!q || q.etat === 'prete' || vu) contenu = <AttenteTel titre={titre} />;
  else {
    const corrigee = q.etat === 'corrigee';
    const repartition = {};
    if (corrigee && q.type === 'qcm') for (const r of reponses) if (r.choix !== null && r.choix !== undefined) repartition[String(r.choix)] = (repartition[String(r.choix)] || 0) + 1;
    const pourEleve = { ...q, donnee: q.donnee_visible || corrigee ? q.donnee : null, ma_reponse: ma || null, juste: corrigee ? (ma ? estJuste(q, ma) : null) : undefined, repartition, nb_reponses: reponses.length };
    contenu = <Panneau key={q.id} q={pourEleve} simule={rep => onRepondre(q, rep)} rafraichir={async () => {}} onFermer={onContinuer} />;
  }
  return (
    <div data-telephone-eleve style={{ width: 300, maxWidth: '100%', height: 560, boxSizing: 'border-box', border: '9px solid #0f172a', borderRadius: 34, overflow: 'hidden', background: '#0f172a', display: 'flex', flexDirection: 'column', margin: '0 auto', boxShadow: '0 14px 30px rgba(15,23,42,.25)' }}>
      <div aria-hidden="true" style={{ height: 18, display: 'grid', placeItems: 'center' }}><span style={{ width: 70, height: 6, borderRadius: 4, background: '#334155' }} /></div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: '#fff' }}>{contenu}</div>
    </div>);
}

export function SceneEssai({ tableau, q, avancer, secondaire, occupe, reponses, ma, onRepondre, vu, onContinuerTel, final, bilan, onFinir, titre }) {
  const ref = useRef(null), l = useLargeur(ref);
  const large = l >= 820;
  const colonnes = useRef(null), hEcrans = useHauteurEcrans(ref, colonnes, large);
  const zoomTel = large ? hEcrans / TEL_H : 1;
  // au début de l'essai, la séance vient en haut de la fenêtre (le titre de la page sort de l'écran)
  useEffect(() => { if (large) ref.current?.closest('[data-direct]')?.scrollIntoView({ block: 'start' }); }, [large]);
  const ecranFinal = final && (
    <div data-classement-essai style={{ height: '100%', boxSizing: 'border-box', padding: large ? '40px 56px' : '18px 26px', overflowY: 'auto', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontSize: large ? 26 : 20, fontWeight: 800, color: GRIS, marginBottom: large ? 14 : 6 }}>Séance terminée&nbsp;: bravo à toute la classe&nbsp;!</div>
      {final.lignes.length > 0 ? <ClassementDirect lignes={final.lignes} gros /> : <p style={{ fontSize: 28, color: GRIS }}>Aucun classement à afficher&nbsp;: aucun élève n’a répondu.</p>}
    </div>);
  const boutons = final
    ? <button type="button" data-essai-continuer onClick={onFinir} style={{ ...styleBouton(true, ACCENT), fontSize: 18, padding: '13px 26px', borderRadius: 14 }}>Continuer</button>
    : avancer && (
      <>
        <button type="button" data-action-principale onClick={avancer.fn || undefined} disabled={occupe || !avancer.fn} style={{ ...styleBouton(true, avancer.couleur), fontSize: 18, padding: '13px 26px', borderRadius: 14, flex: large ? '0 1 460px' : '1 1 auto' }}>{avancer.lib}</button>
        {secondaire && <button type="button" onClick={secondaire.fn} disabled={occupe} style={styleBouton(false, GRIS)}>{secondaire.lib}</button>}
      </>);
  const colTableau = (
    <div ref={colonnes} style={{ minWidth: 0, width: '100%' }}>
      <Etiquette icone="projector" titre="Au tableau" sous="Ce que voit toute la classe si vous vidéoprojetez l’écran, sans aucun nom d’élève" />
      <EcranVirtuel petit={!large}>{final ? ecranFinal : tableau(true)}</EcranVirtuel>
      {/* « Continuer » de fin reste sous la projection */}
      {large && final && <div data-commandes-essai style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 18, }}>{boutons}</div>}
      {large && !final && <p style={{ margin: '16px 0 0', fontSize: 14, color: GRIS, lineHeight: 1.5, display: 'flex', gap: 8 }}><span style={{ color: ACCENT, flex: 'none' }}><Pic n="bulb" t={20} /></span><span>En classe, l’écran de votre ordinateur est souvent recopié sur le vidéoprojecteur&nbsp;: la classe voit exactement ceci. Vous pilotez la séance avec le gros bouton au-dessus des deux écrans.</span></p>}
    </div>);
  const colTel = (
    <div style={{ minWidth: 0 }}>
      <Etiquette icone="phone" titre="Le téléphone de l’élève 1" sous={bilan ? 'Son bilan personnel' : 'C’est vous : touchez une réponse'} />
      <div style={{ zoom: zoomTel }}>
        <Telephone q={q} reponses={reponses} ma={ma} onRepondre={onRepondre} vu={vu} onContinuer={onContinuerTel} bilan={bilan} titre={titre} />
      </div>
    </div>);
  return (
    <div ref={ref} data-scene-essai={large ? 'large' : 'etroite'} style={{ boxSizing: 'border-box', width: 'min(1120px, calc(100vw - 24px))', marginLeft: 'calc(50% - min(560px, 50vw - 12px))', display: 'grid', gridTemplateColumns: large ? `minmax(0, ${Math.floor(hEcrans * ECRAN_L / ECRAN_H)}px) ${Math.max(250, Math.ceil(TEL_L * zoomTel))}px` : 'minmax(0, 1fr)', justifyContent: 'center', gap: large ? 28 : 26, alignItems: 'start', padding: large ? '20px 22px 24px' : '14px 4px 18px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 20 }}>
      {/* Ordinateur : le bouton de l'étape est AU-DESSUS des deux écrans (collé en bas, il cachait les réponses au tableau) */}
      {large && !final && <div data-commandes-essai style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>{boutons}</div>}
      {colTableau}{colTel}
      {/* Téléphone : les boutons restent collés en bas de l'écran, qu'on regarde le tableau ou le téléphone de l'élève */}
      {!large && <div data-commandes-essai style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', position: 'sticky', bottom: 0, zIndex: 5, background: '#fff', padding: '10px 4px 12px', borderTop: `1px solid ${KIT.bord}` }}>{boutons}</div>}
    </div>);
}
