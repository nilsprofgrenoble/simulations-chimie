import { useTitresClasse } from "../directEleve";
import { ClassementDirect } from "./ClassementDirect";
import { BandeauTitres } from "./TitresDirect";

// Le top 5 d'une séance de direct, suivi des titres que la séance vient de donner (laurier, lièvre, tortue ; script 70).
//  classeId : la classe de la séance (rien de plus à montrer sans classe) ; seanceId : change à chaque séance, pour relire les titres.
//  Les titres n'apparaissent que pour les élèves avec compte qui montrent leur pseudo dans leur classe ; sans script 70 : le top 5 seul.
export function ClassementDirectTitres({ lignes, classeId, seanceId, gros = false, ...reste }) {
  const titres = useTitresClasse(classeId, seanceId || 0);
  return (
    <>
      <ClassementDirect lignes={lignes} gros={gros} titres={titres} {...reste} />
      <BandeauTitres titres={titres} gros={gros} entete="Titres de la séance" />
    </>);
}
