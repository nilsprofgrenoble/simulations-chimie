/* eslint-disable react-refresh/only-export-components */
// Une réaction, deux représentations : l’écriture 2D classique (celle de la copie) et les molécules en mouvement.
import { useRef, useState } from "react";
import { stylePetitBouton } from "../commun";
import { Pic } from "../Pictos";
import { SceneReaction } from "./TypeReactionScene";
import { useEtroit } from "./exploAnim";

export const VUES = [['papier', 'Écriture sur papier'], ['mol', 'Molécules en mouvement']];
let memoire = 'papier'; // le choix de l’élève suit d’une étape et d’une réaction à l’autre
export function useVueReaction() {
  const [vue, setVue] = useState(memoire);
  return [vue, v => { memoire = v; setVue(v); }];
}

export default function DeuxVues({ papier, mouvement }) {
  const [vue, setVue] = useVueReaction();
  return (
    <div>
      <div role="tablist" aria-label="Représentation de la réaction" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 8 }}>
        {VUES.map(([k, nom]) => <button key={k} type="button" role="tab" aria-selected={vue === k} onClick={() => setVue(k)} style={{ ...stylePetitBouton(vue === k, '#0f172a'), minHeight: 40, fontSize: 14 }}>{nom}</button>)}
      </div>
      {vue === 'papier' ? papier : mouvement}
    </div>);
}

/** Formules topologiques et flèches courbes, comme sur une copie (schémas d’origine), avec « Rejouer ». */
export function SchemaPapier({ rejouer = true, anim = true, ...props }) {
  const racine = useRef(null), etroit = useEtroit(racine, 760), [n, setN] = useState(0);
  return (
    <div ref={racine}>
      <SceneReaction key={`${props.reaction}-${n}-${props.fleches}-${props.liaisons}`} etroit={etroit} anim={anim} {...props} />
      {rejouer && anim && <div style={{ textAlign: 'center', marginTop: 4 }}><button type="button" onClick={() => setN(v => v + 1)} style={stylePetitBouton(false)}><Pic n="refresh" />Rejouer</button></div>}
    </div>);
}
