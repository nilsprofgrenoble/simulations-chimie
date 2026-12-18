import { useId } from "react";
import { KIT } from "../commun";

// Champ « Établissement » avec la liste des établissements déjà utilisés sur le site (liste déroulante du navigateur).
// Un collègue qui ne trouve pas le sien le tape simplement : il rejoindra la liste pour les suivants.
export function ChampEtablissement({ id, valeur, onChange, connus, taille = 14, style }) {
  const liste = useId();
  return (
    <>
      <input id={id} value={valeur} maxLength={60} onChange={e => onChange(e.target.value)} placeholder="Lycée Argouges" list={liste} autoComplete="off"
        style={{ padding: '7px 9px', fontSize: taille, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box', minWidth: 220, ...style }} />
      <datalist id={liste}>{(connus || []).map(n => <option key={n} value={n} />)}</datalist>
    </>);
}
