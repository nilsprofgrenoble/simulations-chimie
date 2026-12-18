-- Test du script 82. À lancer APRÈS le script 82. Tout est ANNULÉ (le message d'erreur final contient le bilan).
do $$
declare p uuid := gen_random_uuid(); c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid(); r text[]; rap text := ''; anon_refuse boolean := false;
begin
  insert into auth.users (id, aud, role, email) values (p, 'authenticated', 'authenticated', p::text || '@test.invalid');
  insert into public.professeurs (user_id, nom, invite) values (p, 'Prof test', false);
  insert into public.classes (id, prof_id, nom, prefixe, etablissement) values (c1, p, 'zz-a', 'zza', 'Lycée Zz Test'), (c2, p, 'zz-b', 'zzb', 'Lycée Zz Test');
  -- en tant que professeur : la liste contient l'établissement de test une seule fois
  perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.etablissements_connus();
  rap := rap || case when array_position(r, 'Lycée Zz Test') is not null and cardinality(array(select x from unnest(r) x where x = 'Lycée Zz Test')) = 1 then 'OK' else 'ÉCHEC' end || ' professeur : établissement listé une fois. ';
  reset role;
  -- en tant qu'élève ou inconnu : liste vide
  perform set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid(), 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.etablissements_connus();
  rap := rap || case when cardinality(r) = 0 then 'OK' else 'ÉCHEC' end || ' non-professeur : liste vide. ';
  reset role;
  -- anonyme : exécution refusée
  set local role anon;
  begin perform public.etablissements_connus(); exception when insufficient_privilege then anon_refuse := true; end;
  reset role;
  rap := rap || case when anon_refuse then 'OK' else 'ÉCHEC' end || ' anonyme refusé.';
  raise exception 'BILAN : %', rap;
end $$;
