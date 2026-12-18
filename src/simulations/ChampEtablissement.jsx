import { useId } from "react";
import { KIT } from "../commun";
import { cleEtab } from "./etablissements";

// Champ « Établissement » avec, dessous, les établissements déjà utilisés sur le site, à cliquer (un clic remplit le champ).
// Un collègue qui ne trouve pas le sien le tape simplement : il rejoindra la liste pour les suivants.
// (La liste déroulante native du navigateur reste disponible, mais elle se filtre sur ce qui est déjà écrit : les boutons ne dépendent pas de cela.)
export function ChampEtablissement({ id, valeur, onChange, connus, taille = 14, style }) {
  const liste = useId();
  const autres = (connus || []).filter(n => cleEtab(n) !== cleEtab(valeur)).slice(0, 12);
  return (
    <>
      <input id={id} value={valeur} maxLength={60} onChange={e => onChange(e.target.value)} placeholder="Lycée Argouges" list={liste} autoComplete="off"
        style={{ padding: '7px 9px', fontSize: taille, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box', minWidth: 220, ...style }} />
      <datalist id={liste}>{(connus || []).map(n => <option key={n} value={n} />)}</datalist>
      {autres.length > 0 && (
        <span data-etab-propositions style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 6, fontWeight: 400, fontSize: 12.5, color: KIT.txt2 }}>
          Déjà utilisés sur le site :
          {autres.map(n => (
            <button key={n} type="button" onClick={() => onChange(n)}
              style={{ padding: '3px 10px', fontSize: 12.5, borderRadius: 999, border: `1px solid ${KIT.bord}`, background: '#fff', color: '#0b4f94', cursor: 'pointer' }}>{n}</button>))}
        </span>)}
    </>);
}
