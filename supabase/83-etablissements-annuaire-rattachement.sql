-- Rattachement des établissements déjà saisis, quand il n'y a AUCUNE ambiguïté (un seul lycée de ce nom en France) : seul l'identifiant est ajouté, le nom saisi ne change pas.
-- « Lycée d'Arsonval » (3 lycées) et « Lycée Galilée » (plusieurs) restent à choisir par leurs professeurs, dans le champ Établissement.
update public.classes set etablissement_uai = '0381603L' where etablissement_uai is null and btrim(etablissement) = 'Lycée Argouges';
update public.classes set etablissement_uai = '0740006E' where etablissement_uai is null and btrim(etablissement) = 'Lycée Lachenal';
