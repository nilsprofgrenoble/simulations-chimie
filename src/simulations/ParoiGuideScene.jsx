// Scène vivante du parcours guidé de la simulation 31 « Paroi multicouche » : reprend la coupe de mur de la simulation 464
// (décor intérieur chaud / extérieur froid, thermomètres, flèche du flux dont l'épaisseur suit la puissance, paquets d'énergie animés).
// L'exploration libre (ParoiExplore) n'est pas touchée. Aucune valeur chiffrée n'est écrite sur la scène : P et R_th sont des réponses du parcours.
import { useRef } from "react";
import { useEtroit } from "./exploAnim";
import { SceneMur, StyleParois } from "./ParoisSti2dScenes";

// sol : résultat de modeleParoi (épaisseurs en mm) ; montrerFlux : la flèche n'apparaît qu'après la question sur le sens du transfert
// poignee : { iIso, eIso (cm), onE(cm), eMax (cm) } pour l'étape de dimensionnement de l'isolant
export function SceneParoiGuide({ sol, montrerFlux = true, poignee = null }) {
  const ref = useRef(null), etroit = useEtroit(ref, 600);
  const L = sol.L.filter(l => !l.film).map(l => ({ ...l, e: l.e / 10, fonce: '#1e293b' }));      // mm → cm, comme la scène de la 464
  const adapte = { L, Ti: sol.Ti, Te: sol.Te, phi: montrerFlux ? sol.P : NaN, R: sol.Rtot };
  return (
    <div ref={ref}>
      <StyleParois/>
      <SceneMur sol={adapte} etroit={etroit} afficherPhi={false} afficherR={false}
        {...(poignee ? { onE: poignee.onE, iIso: poignee.iIso, eIso: poignee.eIso, eMax: poignee.eMax } : {})}
        titre={`Coupe du mur : intérieur à ${sol.Ti} °C, extérieur à ${sol.Te} °C, ${L.length} couche${L.length > 1 ? 's' : ''}${montrerFlux ? ', l’énergie thermique traverse le mur de l’intérieur vers l’extérieur' : ''}.`}/>
    </div>);
}
