import { useState } from "react";
import { createPortal } from "react-dom";
import { styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { Calculatrice } from "../Calculatrice";
import { Panneau } from "./BandeauDirect";
import { ouvrirRejeu, corrigerRejeu } from "./directRejouer";

// ═══════════════════════════════════════════════════════════════════════════
//  REJOUER DES QUESTIONS sur son téléphone, après une séance avec code : « mes questions ratées » ou « encore quelques questions ».
//  On réutilise l'écran de la question en direct (Panneau) : même présentation, même correction, même calculatrice.
//  Tout se passe sur le téléphone : aucune réponse n'est envoyée à qui que ce soit.
//  `fiches` : { id, type, enonce, donnee, figure, choix, unite, bonne | attendue, explication, tol_rel? } (voir directRejouer.js)
// ═══════════════════════════════════════════════════════════════════════════
const FOND = 'linear-gradient(165deg,#0b3a6e 0%,#0b1f3a 100%)';

function Resume({ nbJustes, total, libelle, onFermer }) {
  const parfait = nbJustes === total;
  return (
    <section data-rejeu-resume data-direct-immersif role="dialog" aria-label="Bilan des questions refaites"
      style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2650, background: FOND, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 'calc(24px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div aria-hidden="true" style={{ fontSize: 56, lineHeight: 1 }}><Pic n={parfait ? 'party' : 'dumbbell'} /></div>
      <div style={{ fontSize: 26, fontWeight: 800, margin: '14px 0 6px' }}>{nbJustes} sur {total}</div>
      <div style={{ fontSize: 17, opacity: .92, maxWidth: 320, lineHeight: 1.45 }}>{parfait ? 'Tout juste cette fois, bravo !' : 'Tu as relu les corrections : c’est comme ça qu’on progresse.'}</div>
      <button type="button" onClick={onFermer} style={{ ...styleBouton(true, '#fff'), color: '#0b3a6e', marginTop: 26, minHeight: 54, minWidth: 220, fontSize: 18, fontWeight: 800 }}>{libelle}</button>
    </section>);
}

// onTerminer(resultats) : resultats = { id: true | false } pour chaque question jouée (le bilan peut ainsi retirer celles désormais réussies)
export function RejeuDirect({ fiches, etiquette, onTerminer }) {
  const [i, setI] = useState(0), [rep, setRep] = useState(null), [res, setRes] = useState({}), [fini, setFini] = useState(false);
  const total = fiches.length;
  if (!total) return null;
  const fiche = fiches[Math.min(i, total - 1)];
  const q = rep ? corrigerRejeu(fiche, rep, fiche.tol_rel) : ouvrirRejeu(fiche);
  const repondreFn = async (_id, r) => { setRep({ choix: r.choix ?? null, valeur: r.valeur ?? null }); };
  const suivant = () => {
    const juste = !!q.juste, r = { ...res, [fiche.id]: juste };
    setRes(r); setRep(null);
    if (i + 1 >= total) setFini(true); else setI(i + 1);
  };
  const nbJustes = Object.values(res).filter(Boolean).length;
  return createPortal(fini
    ? <Resume nbJustes={nbJustes} total={total} libelle="Retour à mon bilan" onFermer={() => onTerminer(res)} />
    : <>
      <Panneau key={fiche.id} q={q} rafraichir={() => {}} onFermer={suivant} repondreFn={repondreFn}
        etiquette={`${etiquette} · ${i + 1} / ${total}`} libContinuer={i + 1 >= total ? 'Terminer' : 'Question suivante'} />
      <button type="button" onClick={() => onTerminer(res)}
        style={{ position: 'fixed', top: 'calc(8px + env(safe-area-inset-top))', right: 10, zIndex: 2700, background: 'transparent', color: 'rgba(255,255,255,.75)', border: 'none', fontSize: 13, padding: '6px 8px', cursor: 'pointer' }}>Revenir au bilan ✕</button>
      <Calculatrice activeId={1} placement="haut" />
    </>, document.body);
}
