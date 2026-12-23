import { useState } from "react";
import { KIT, styleBouton, styleBoite } from "../commun";
import { ChampEtablissement } from "./ChampEtablissement";
import { etabCanonique } from "./etablissements";

// ═══════════════════════════════════════════════════════════════════════════
//  « ÉTABLISSEMENT » d'une classe (réglages de classe du suivi professeur).
//  Ce nom s'affiche dans le CLASSEMENT PUBLIC, à côté du pseudo et du nom de la classe, pour les seuls élèves qui ont choisi d'y apparaître.
//  Tant qu'il n'est pas renseigné, aucun élève de la classe n'apparaît dans le classement.
//  dispo : false si supabase/13-classement.sql n'a pas encore été exécuté.
// ═══════════════════════════════════════════════════════════════════════════
export function EtablissementClasse({ classe, dispo, occupe, onEnregistrer, connus, miennes }) {
  const actuel = (classe.etablissement || '').trim();
  const [saisie, setSaisie] = useState(actuel), [uai, setUai] = useState(classe.etablissement_uai || '');      // le parent donne une « key » (classe + établissement) : la saisie repart de la valeur enregistrée
  if (!dispo) {
    return (
      <div style={{ ...styleBoite, margin: '6px 0 8px', fontSize: 13.5 }}>
        <b>Établissement</b> (pour le classement public) : disponible après avoir exécuté <code>supabase/13-classement.sql</code> dans Supabase (SQL Editor → Run).
      </div>);
  }
  const propre = etabCanonique(saisie, connus);
  const valide = propre.length === 0 || (propre.length >= 2 && propre.length <= 60);
  return (
    <div style={{ ...styleBoite, margin: '6px 0 8px', fontSize: 13.5 }} data-etablissement>
      <form onSubmit={e => { e.preventDefault(); if (valide && (propre !== actuel || uai !== (classe.etablissement_uai || ''))) onEnregistrer(propre, uai); }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ fontWeight: 700 }} htmlFor="etab-classe">Établissement</label>
        <ChampEtablissement id="etab-classe" valeur={saisie} uai={uai} onChange={(t, u) => { setSaisie(t); setUai(u); }} connus={connus} miennes={miennes} />
        <button type="submit" style={styleBouton(false, '#475569')} disabled={occupe || !valide || (propre === actuel && uai === (classe.etablissement_uai || ''))}>Enregistrer</button>
      </form>
      <div style={{ color: KIT.txt2, marginTop: 4 }}>
        Affiché dans le <b>classement public</b> (avec le pseudo et le nom de la classe) pour les élèves de « {classe.nom} » qui ont choisi d’y apparaître ; chaque élève décide pour lui-même.
        {' '}Choisissez votre établissement dans la liste ; s’il n’y figure pas, tapez-le : il sera proposé aux collègues suivants.
        {actuel ? '' : ' Tant que ce champ est vide, aucun élève de cette classe n’apparaît dans le classement.'}
      </div>
    </div>);
}
