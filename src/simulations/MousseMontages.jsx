// Lecteurs animés de la simulation 226 « Mousses » : ils font vivre les dessins de MousseMontagesDessin.jsx avec le temps de l'expérience (minutes) calculé par mousseModele.js.
import { useEffect, useRef } from "react";
import { useLecture, Seg } from "./exploAnim";
import { styleBouton, KIT } from "../commun";
import { SvgCourbeMousse } from "./MousseSchemas";
import { MontageRM, MontageBik } from "./MousseMontagesDessin";
import { RM, RM_TOTAL, BK, minRM, minBK, fr, clamp } from "./mousseMontagesTemps";

import { Pic } from "../Pictos";
// ---------- commandes communes : lancer, pause, rejouer, vitesse ----------
function Commandes({ L, libelle, aide, enfant }) {
  return (
    <div style={{ maxWidth: 420, margin: '8px auto 0' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        {L.joue
          ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={L.demarrer} style={styleBouton(true, '#0f766e')}>{L.fin ? '↻ Rejouer' : libelle}</button>}
        <Seg label="Vitesse" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [0.5, '×½']]}/>
      </div>
      {enfant}
      {aide && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>{aide}</div>}
    </div>);
}

// ---------- lecteur Ross-Miles : verse (3 s), puis fait vieillir la mousse (30 min en 9 s). Le temps est rendu à la page (curseur et courbe existants). ----------
export function LectureRM({ e, tps, setTps, auto = true }) {
  const L = useLecture(RM_TOTAL, auto);
  const actif = L.joue || L.t > 0;
  const rendre = useRef(setTps);
  useEffect(() => { rendre.current = setTps; });
  useEffect(() => { if (actif) rendre.current(minRM(L.t)); }, [L.t, actif]);          // la page suit l'animation ; elle reste libre quand l'animation est arrêtée
  const pour = actif ? clamp(L.t / RM.verse) : 1;
  return (
    <div>
      <MontageRM e={e} tps={tps} pour={pour} verse={L.joue}/>
      <Commandes L={L} libelle="▶ Verser la solution" aide="On verse 200 mL depuis 90 cm : la chute fait mousser. La hauteur au bout de quelques secondes mesure la moussabilité ; on suit ensuite sa décroissance (30 min en 9 s)."/>
    </div>);
}

// ---------- lecteur Bikerman : 15 min en 12 s, gaz coupé à 10 min ----------
export function LectureBik({ e, tMin, setTMin, avecCourbe = false, auto = true }) {
  const L = useLecture(BK.total, auto);
  const rendre = useRef(setTMin);
  useEffect(() => { rendre.current = setTMin; });
  useEffect(() => { if (rendre.current) rendre.current(minBK(L.t)); }, [L.t]);
  const t = setTMin ? tMin : minBK(L.t);
  const curseur = (
    <label style={{ display: 'block', marginTop: 8 }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Temps écoulé : {fr(t, 1)} min</span>
      <input type="range" min={0} max={BK.minutes} step={0.25} value={t} aria-label="Temps écoulé dans l’expérience de Bikerman" style={{ width: '100%', accentColor: '#7c3aed', minHeight: 32 }}
        onChange={ev => { L.setJoue(false); L.setT(parseFloat(ev.target.value) / BK.minutes * BK.total); }}/>
    </label>);
  return (
    <div>
      <MontageBik e={e} tMin={t} joue={L.joue}/>
      <Commandes L={L} libelle="▶ Lancer le gaz" enfant={curseur}
        aide="En bas, le gaz fabrique la mousse à vitesse constante ; en haut, les bulles les plus âgées éclatent. Quand les deux vitesses sont égales, la hauteur ne change plus : c’est le plateau. À 10 min on coupe le gaz."/>
      {avecCourbe && <div style={{ marginTop: 8 }}><SvgCourbeMousse mode="bik" e={e} tNow={t}/></div>}
    </div>);
}
