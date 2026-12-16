import { useState } from "react";
import { styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { Calculatrice } from "../Calculatrice";
import { Panneau } from "./BandeauDirect";
import { estJuste } from "./directCalculs";

// ═══════════════════════════════════════════════════════════════════════════
//  REJEU après une séance avec code (P1 du 16 déc. 2026) : « Rejouer mes questions ratées » et « Encore quelques questions ».
//  Même écran que la question en direct (Panneau), mais la correction est locale et immédiate : rien n'est envoyé au serveur,
//  rien n'est compté, aucune étoile ni badge. La vérification des réponses est celle des questions en direct (estJuste, lireNombre).
//  Données : liste de questions { id, type, enonce, donnee, choix, bonne | attendue, tol_rel, unite, figure, explication } (voir rejeuDirect.js).
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94';

export function RejeuDirect({ questions, etiquette, onTerminer }) {
  const [i, setI] = useState(0), [reps, setReps] = useState({}), [fini, setFini] = useState(false);
  const base = questions[i], rep = reps[i];
  if (fini || !base) {
    const nb = questions.length, ok = questions.filter((q, k) => reps[k] && estJuste(q, reps[k])).length;
    return (
      <section data-rejeu-fin role="dialog" aria-label="Fin des questions" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: 'linear-gradient(180deg,#14532d 0,#15803d 190px,#f1f5f9 190px)', overflow: 'auto', padding: 'calc(18px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 12 }}>
          <b style={{ color: '#fff', fontSize: 15 }}>{etiquette}</b>
          <div style={{ color: '#fff', marginBottom: 14 }}>
            <div style={{ fontSize: 22, fontWeight: 800 }}><Pic n="party" /> {ok === nb ? 'Tout juste, bravo !' : 'Bien joué, tu as persévéré !'}</div>
            <div style={{ fontSize: 15.5, opacity: .95 }}>Tu as réussi {ok} question{ok > 1 ? 's' : ''} sur {nb}.</div>
          </div>
          <div style={{ background: '#fff', borderRadius: 16, padding: '12px 14px', color: '#334155', fontSize: 14.5, lineHeight: 1.5 }}>
            Ces réponses ne sont envoyées à personne et ne sont pas comptées : c’est pour toi, pour t’entraîner.
          </div>
          <div><button type="button" data-retour-bilan onClick={onTerminer} style={{ ...styleBouton(true, ACCENT), minHeight: 52, fontSize: 16, width: '100%' }}>Retour au bilan</button></div>
        </div>
      </section>);
  }
  const q = { ...base, etat: rep ? 'corrigee' : 'ouverte', ma_reponse: rep || null, juste: rep ? estJuste(base, rep) : null };
  const suivante = () => { if (i + 1 < questions.length) setI(i + 1); else setFini(true); };
  return <>
    <Panneau key={base.id} q={q} etiquette={`${etiquette} · ${i + 1}/${questions.length}`} libSortie="Quitter" onMasquer={onTerminer}
      repondreFn={async (id, r) => { setReps(x => ({ ...x, [i]: r })); }} rafraichir={() => {}} onFermer={suivante} />
    <Calculatrice activeId={1} placement="haut" />
  </>;
}
