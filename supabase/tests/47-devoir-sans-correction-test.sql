-- Test du script 47. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare P uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); C uuid := gen_random_uuid(); D uuid; r jsonb; rap text := ''; n int;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, E1]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01');
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  D := public.cours_devoir_creer(C, 'Support', 'x', null, null);
  select count(*) into n from public.cours_devoirs_prof(C) where not sans_correction;
  rap := rap || case when n = 1 then 'OK par défaut : avec correction' else 'FAIL défaut' end || E'\n';
  perform public.cours_devoir_sans_correction(D, true);
  select count(*) into n from public.cours_devoirs_prof(C) where sans_correction;
  rap := rap || case when n = 1 then 'OK liste prof : sans correction' else 'FAIL liste' end || E'\n';
  r := public.cours_devoir_detail(D);
  rap := rap || case when (r->>'sans_correction')::boolean then 'OK détail' else 'FAIL détail' end || E'\n';
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  begin perform public.cours_devoir_sans_correction(D, false); rap := rap || 'FAIL élève a modifié' || E'\n';
  exception when others then rap := rap || 'OK élève refusé' || E'\n'; end;
  raise exception E'BILAN\n%', rap;
end $$;
