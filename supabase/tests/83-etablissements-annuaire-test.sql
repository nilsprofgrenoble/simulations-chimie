-- Test du script 83 (+ données). À lancer APRÈS. Lecture seule, rien n'est modifié ; le message d'erreur final contient le bilan.
do $$
declare n int; rap text := ''; ok boolean;
begin
  select count(*) into n from public.etablissements;
  rap := rap || case when n between 4500 and 5500 then 'OK' else 'ECHEC' end || ' ' || n || ' établissements. ';
  select count(*) = 1 into ok from public.etablissements where uai = '0381603L' and nom ilike '%Argouges%' and commune = 'Grenoble';
  rap := rap || case when ok then 'OK' else 'ECHEC' end || ' Argouges/Grenoble. ';
  select count(*) = 0 into ok from public.etablissements where latitude not between 41 and 52 and departement ~ '^[0-9]{3}$' and departement < '976';
  rap := rap || case when ok then 'OK' else 'ECHEC' end || ' positions en métropole plausibles. ';
  select (not has_table_privilege('anon','public.etablissements','select')) and has_table_privilege('authenticated','public.etablissements','select') and not has_table_privilege('authenticated','public.etablissements','insert') into ok;
  rap := rap || case when ok then 'OK' else 'ECHEC' end || ' droits (anonyme refusé, professeurs en lecture seule).';
  raise exception 'BILAN : %', rap;
end $$;
